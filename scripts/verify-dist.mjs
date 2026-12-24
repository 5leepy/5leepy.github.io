import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const EXPECTED_ROUTES = [
  'index.html',
  'homelab/index.html',
  'about/index.html',
  'notes/index.html',
  'shell/index.html',
  'tags/index.html',
  'categories/index.html',
  'archives/index.html',
  'feed.xml',
  'pagefind/pagefind.js',
  'posts/windows-terminal-cli/index.html',
  'posts/wsl-di-windows/index.html',
  'posts/setelah-install-wsl-apa-selanjutnya/index.html',
  'posts/dari-wsl-ke-homelab-docker-dan-era-ai/index.html',
  'posts/homelab-thinkpad-hybrid-windows-wsl2-docker-tailscale/index.html',
  'posts/troubleshooting-homelab-hybrid-windows-wsl2-docker/index.html',
  'posts/optimasi-ont-zte-f670l-router-tambahan-ipv6-tanpa-bridge-mode/index.html',
  'posts/berhenti-koleksi-template-prompt-perbanyak-konteks-siapkan-rem-darurat/index.html',
];

function collectHtmlFiles(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

function resolveDistTarget(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!clean || clean === '/') return path.join(distDir, 'index.html');
  const relative = clean.replace(/^\/+/, '');
  const exact = path.join(distDir, relative);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return exact;
  const withIndex = path.join(distDir, relative, 'index.html');
  if (fs.existsSync(withIndex) && fs.statSync(withIndex).isFile()) return withIndex;
  return null;
}

function main() {
  if (!fs.existsSync(distDir)) {
    console.error('FAIL: dist/ directory does not exist. Run pnpm build first.');
    process.exit(1);
  }

  const errors = [];

  // 1. Verify expected routes and key build artifacts
  for (const route of EXPECTED_ROUTES) {
    const target = path.join(distDir, route);
    if (!fs.existsSync(target)) {
      errors.push(`Missing expected route/artifact: dist/${route}`);
    }
  }

  // 2. Verify OG images exist for default + all 8 posts
  const ogDir = path.join(distDir, 'og');
  if (!fs.existsSync(ogDir)) {
    errors.push('Missing dist/og/ directory');
  } else {
    if (!fs.existsSync(path.join(ogDir, 'default.png'))) {
      errors.push('Missing dist/og/default.png');
    }
    const pngs = fs.readdirSync(ogDir).filter((f) => f.endsWith('.png'));
    if (pngs.length < 9) {
      errors.push(`Expected at least 9 OG PNGs in dist/og/ (8 posts + default), found ${pngs.length}`);
    }
  }

  // 3. Scan every HTML file for broken internal href/src and leaked Chirpy syntax
  const htmlFiles = collectHtmlFiles(distDir);
  const attrRegex = /\b(?:href|src)=["'](\/[^"']*)["']/g;
  const leakRegex = /\{\:\s*\.prompt-(?:info|tip|warning|danger)\s*\}/i;
  const checkedLinks = new Set();

  for (const file of htmlFiles) {
    const relFile = path.relative(distDir, file);
    const html = fs.readFileSync(file, 'utf8');

    if (leakRegex.test(html)) {
      errors.push(`Leaked Chirpy prompt syntax in ${relFile}`);
    }

    // Check Mermaid blocks did not get swallowed into expressive-code
    if (relFile.startsWith(`posts${path.sep}`)) {
      if (html.includes('data-language="mermaid"')) {
        errors.push(`Mermaid block mistakenly captured by Expressive Code in ${relFile}`);
      }
    }

    // Check internal links (skip protocol-relative //)
    let match;
    while ((match = attrRegex.exec(html)) !== null) {
      const targetUrl = match[1];
      if (targetUrl.startsWith('//')) continue;
      if (targetUrl.startsWith('/_astro/')) {
        const assetPath = path.join(distDir, targetUrl.replace(/^\/+/, ''));
        if (!fs.existsSync(assetPath)) {
          errors.push(`Broken Astro asset ${targetUrl} referenced in ${relFile}`);
        }
        continue;
      }
      if (targetUrl.startsWith('/pagefind/')) {
        // pagefind is verified explicitly above
        continue;
      }
      if (!resolveDistTarget(targetUrl)) {
        errors.push(`Broken internal link/image "${targetUrl}" referenced in ${relFile}`);
      }
      checkedLinks.add(targetUrl);
    }
  }

  // 4. Verify direct post pages do NOT mount WakeUpOverlay
  const postHtmlFiles = htmlFiles.filter((f) =>
    path.relative(distDir, f).startsWith(`posts${path.sep}`)
  );
  for (const postFile of postHtmlFiles) {
    const postHtml = fs.readFileSync(postFile, 'utf8');
    if (postHtml.includes('id="aether-wakeup"')) {
      errors.push(`WakeUpOverlay must NOT mount on direct post page: ${path.relative(distDir, postFile)}`);
    }
  }

  // 5. Verify homepage DOES mount WakeUpOverlay
  const homePath = path.join(distDir, 'index.html');
  if (fs.existsSync(homePath)) {
    const homeHtml = fs.readFileSync(homePath, 'utf8');
    if (!homeHtml.includes('id="aether-wakeup"')) {
      errors.push('WakeUpOverlay missing on homepage /');
    }
  }

  if (errors.length > 0) {
    console.error(`VERIFY DIST FAILED (${errors.length} issue(s)):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `VERIFY DIST PASSED: ${htmlFiles.length} HTML pages, ${EXPECTED_ROUTES.length} required routes, ${checkedLinks.size} unique internal links/assets checked, 0 errors.`
  );
}

main();
