import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { remarkChirpyPrompts } from '../src/plugins/remark-chirpy-prompts.mjs';
import { remarkMermaidBlock } from '../src/plugins/remark-mermaid-block.mjs';

async function renderMarkdown(md: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkChirpyPrompts)
    .use(remarkMermaidBlock)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(md);

  return String(file);
}

describe('remarkChirpyPrompts', () => {
  it('transforms all four legacy Chirpy prompt types with Indonesian labels and removes markers', async () => {
    const cases = [
      { prompt: 'info', label: 'Catatan' },
      { prompt: 'tip', label: 'Tips' },
      { prompt: 'warning', label: 'Perhatian' },
      { prompt: 'danger', label: 'Penting' },
    ] as const;

    for (const { prompt, label } of cases) {
      const md = `> Isi pesan untuk **${prompt}**.\n{: .prompt-${prompt} }\n`;
      const html = await renderMarkdown(md);

      expect(html).toContain(`<aside class="aether-callout aether-callout--${prompt}">`);
      expect(html).toContain(`<div class="aether-callout__label">${label}</div>`);
      expect(html).toContain(`<div class="aether-callout__body"><p>Isi pesan untuk <strong>${prompt}</strong>.</p></div>`);
      expect(html).not.toContain('.prompt-');
    }
  });

  it('handles sibling {: .prompt-* } separated by blank line or following a fenced code block', async () => {
    const md = [
      '> **Solusi:** Jalankan perintah ini:',
      '> ```powershell',
      '> net stop winnat',
      '> ```',
      '> Lalu cek port.',
      '{: .prompt-tip }',
      '',
      '> Paragraf terpisah baris kosong.',
      '',
      '{: .prompt-warning }',
    ].join('\n');

    const html = await renderMarkdown(md);
    expect(html).toContain('aether-callout--tip');
    expect(html).toContain('aether-callout--warning');
    expect(html).toContain('<pre><code class="language-powershell">net stop winnat');
    expect(html).not.toContain('.prompt-');
  });

  it('handles blockquotes ending with a list followed by {: .prompt-info }', async () => {
    const md = [
      '> **Seri Panduan:**',
      '> 1. **Bagian 1**',
      '> 2. [Bagian 2](/posts/wsl-di-windows/)',
      '{: .prompt-info }',
    ].join('\n');

    const html = await renderMarkdown(md);
    expect(html).toContain('aether-callout--info');
    expect(html).toContain('<ol>');
    expect(html).toContain('<a href="/posts/wsl-di-windows/">Bagian 2</a>');
    expect(html).not.toContain('.prompt-');
  });

  it('preserves inner bold, links, and inline code inside callouts', async () => {
    const md = `> Baca **panduan** di [halaman ini](/posts/wsl-di-windows/) lalu jalankan \`wsl --shutdown\`.\n{: .prompt-info }`;
    const html = await renderMarkdown(md);

    expect(html).toContain('<strong>panduan</strong>');
    expect(html).toContain('<a href="/posts/wsl-di-windows/">halaman ini</a>');
    expect(html).toContain('<code>wsl --shutdown</code>');
  });

  it('transforms GitHub-style alerts and maps NOTE->info and CAUTION->warning', async () => {
    const md = [
      '> [!NOTE]',
      '> Catatan dengan **tebal** dan `kode`.',
      '',
      '> [!caution] Hati-hati dengan [link](/about/).',
      '',
      '> [!TIP]',
      '>',
      '> Tips multi-paragraf.',
      '',
      '> [!DANGER]',
      '> Jangan jalankan `rm -rf`.',
    ].join('\n');

    const html = await renderMarkdown(md);
    expect(html).toContain('aether-callout--info');
    expect(html).toContain('<div class="aether-callout__label">Catatan</div>');
    expect(html).toContain('<strong>tebal</strong>');
    expect(html).toContain('aether-callout--warning');
    expect(html).toContain('<div class="aether-callout__label">Perhatian</div>');
    expect(html).toContain('<a href="/about/">link</a>');
    expect(html).toContain('aether-callout--tip');
    expect(html).toContain('<div class="aether-callout__label">Tips</div>');
    expect(html).toContain('aether-callout--danger');
    expect(html).toContain('<div class="aether-callout__label">Penting</div>');
    expect(html).not.toMatch(/\[!(NOTE|CAUTION|TIP|DANGER)\]/i);
  });

  it('leaves ordinary blockquotes untouched', async () => {
    const md = '> Ini kutipan biasa tanpa penanda prompt.';
    const html = await renderMarkdown(md);

    expect(html).toContain('<blockquote>');
    expect(html).not.toContain('aether-callout');
  });
});

describe('remarkMermaidBlock', () => {
  it('converts mermaid fenced code blocks into raw .mermaid-block HTML and escapes <, >, &', async () => {
    const md = [
      '```mermaid',
      'flowchart LR',
      '    A["Node A & B<br/>Detail"] --> B["Node > 0"]',
      '```',
      '',
      '```ts',
      'const x = 1 < 2;',
      '```',
    ].join('\n');

    const html = await renderMarkdown(md);
    expect(html).toContain('<div class="mermaid-block"><pre class="mermaid">');
    expect(html).toContain('A["Node A &amp; B&lt;br/&gt;Detail"] --&gt; B["Node &gt; 0"]');
    expect(html).not.toContain('language-mermaid');
    expect(html).toContain('<code class="language-ts">');
  });
});

describe('migrated posts integrity', () => {
  it('migrates all 8 posts cleanly without media_subpath, leaked prompts, or unrendered mermaid blocks', async () => {
    const postsDir = path.resolve(process.cwd(), 'src/content/posts');
    const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.md'));
    expect(files).toHaveLength(8);

    for (const file of files) {
      const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      expect(match, `Frontmatter missing in ${file}`).not.toBeNull();

      const [, frontmatter, body] = match!;
      expect(frontmatter).not.toMatch(/^media_subpath:/m);

      const html = await renderMarkdown(body);
      expect(html, `Leaked prompt marker in ${file}`).not.toContain('.prompt-');
      expect(html, `Unconverted mermaid block in ${file}`).not.toContain('language-mermaid');
    }
  });
});
