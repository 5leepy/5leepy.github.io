# `5LEEPY // AETHER` Astro Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `5leepy.github.io` as `5LEEPY // AETHER` — an original, readability-first, config-driven OS-inspired Astro blog preserving 100% of legacy posts, URLs, assets, Mermaid diagrams, Chirpy callouts, Giscus, and analytics.

**Architecture:** Astro 5 static site with Tailwind CSS v4 design tokens (`tokens.css`, `prose.css`) as the single source of truth, Content Collections (`posts` and `notes`) with custom Remark plugins for Chirpy callouts and Mermaid, and minimal React Islands strictly for interactive modules (`CommandPalette`, `ControlCenter`, `HomelabMap`, `TerminalShell`). All personal data and feature flags (`enabled: true/false`) live in `src/config/` so the repo is cleanly template-ready.

**Tech Stack:** Astro 5, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`, `@tailwindcss/typography`), React 19 Islands, `astro-expressive-code`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`, `pagefind`, `cmdk`, `lucide-react`, `mermaid`, `satori`, `@resvg/resvg-js`, `@astrojs/sitemap`, `@astrojs/rss`, Vitest.

**Spec:** [docs/superpowers/specs/2026-12-24-5leepyos-astro-redesign-design.md](../../specs/2026-12-24-5leepyos-astro-redesign-design.md)

## Global Constraints
- Work exclusively on feature branch `redesign/aether-astro`; keep `main` untouched until final verification passes.
- Readability is #1: `Plus Jakarta Sans` at `17px` desktop / `16px` mobile, `line-height: 1.78`, `66ch–70ch` max column width; `JetBrains Mono` strictly for OS chrome, telemetry, metadata, tables, and code (unless user switches font in Control Center).
- Contrast targets: `>= 7:1` for body prose, `>= 4.5:1` for UI/metadata in both Dark (`#090C12`/`#111622`) and Light (`#F3F2EE`/`#FAF9F6`).
- Zero personal data hardcoded in components; all branding, analytics (`G-NSE633J61V`, GoatCounter `5leepy`, GSC verification), Giscus IDs, category auras, Homelab nodes, and module feature flags live in `src/config/`.
- Preserve exact legacy URLs: `/posts/<slug>/` (all 8 posts), `/homelab/`, `/about/`, `/tags/`, `/categories/`, `/archives/`, `/feed.xml`.
- Wake-up animation (~0.9s) runs once per session on `/` only, has instant `Skip`/`Esc`, respects `prefers-reduced-motion`, and NEVER blocks direct `/posts/<slug>/` visits.
- Load `modern-web-guidance` and `react-best-practices` skills before authoring UI/Island code; verify latest Astro 5 / Tailwind v4 / Expressive Code APIs via `context7` MCP when needed.

## Review Focus
1. **Direct deep-link entry (`/posts/<slug>/` from Google/WhatsApp):** Wake-up overlay must never mount or flash; article must render immediately with zero CLS.
2. **Legacy `media_subpath` images (3 posts from 2025):** Every inline image and cover image must resolve to an existing file in `public/assets/img/...` with zero 404s.
3. **Chirpy callouts (~40 instances) + Mermaid diagrams (4 posts):** Callouts must never leak raw `{: .prompt-* }` text; Mermaid blocks must render as diagrams (not raw Expressive Code blocks) and re-theme cleanly on Dark/Light toggle.
4. **Feature flag toggle (`enabled: false` in `site.ts`):** Disabling `homelab`, `notes`, `shell`, or `wakeup` must cleanly hide the corresponding Orbital Rail item and Command Palette action without broken links or layout gaps.
5. **Mobile (`390px`) & Keyboard/Reduced-Motion users:** No horizontal overflow on code blocks/tables/diagrams, full-width reading mode on mobile, visible focus rings, and animations disabled under `prefers-reduced-motion: reduce`.

---

## File Structure Overview

- `src/config/site.ts`, `src/config/homelab.ts`, `src/config/labels.ts` — Single source of truth for branding, feature flags, analytics, Giscus, category auras, Homelab nodes, and UI copy.
- `src/styles/tokens.css`, `src/styles/prose.css` — Design system tokens (Dark/Light, chamfer utilities, aura variables, motion guards) and editorial reading typography.
- `src/plugins/remark-chirpy-prompts.mjs`, `src/plugins/remark-mermaid-block.mjs` — Build-time Markdown transforms with Vitest coverage.
- `src/content.config.ts`, `src/content/posts/*.md`, `src/content/notes/*.md` — Typed Astro Content Collections.
- `src/layouts/OsShell.astro` — Core OS frame (Telemetry Strip, Orbital Rail, Ambient Aura, Wake-Up Overlay, mobile bottom bar, analytics/GSC meta).
- `src/components/os/` — `OrbitalRail.astro`, `TelemetryStrip.astro`, `WakeUpOverlay.astro`, `ControlCenter.tsx`, `CommandPalette.tsx`, `TerminalShell.tsx`.
- `src/components/reader/` — `TableOfContents.astro`, `ReadingProgress.astro`, `GiscusComments.astro`, `MermaidInit.astro`.
- `src/components/homelab/HomelabMap.tsx` — Interactive ThinkPad E14 architecture diagram with animated SVG beams.
- `src/pages/` — `index.astro`, `posts/[slug].astro`, `homelab.astro`, `notes/index.astro`, `notes/[slug].astro`, `shell.astro`, `about.astro`, `archives.astro`, `tags/*`, `categories/*`, `design-system.astro`, `feed.xml.ts`, `og/[slug].png.ts`.
- `scripts/verify-dist.mjs` — Post-build static audit verifying all legacy URLs, images, and internal links.

---

### Task 1: Branch Setup, Astro 5 + Tailwind v4 Scaffold & Config Foundation

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`
- Create: `src/config/site.ts`, `src/config/homelab.ts`, `src/config/labels.ts`
- Test: `tests/config.test.ts`

**Interfaces:**
- Produces:
  - `SITE_CONFIG` (`SiteConfig` type) from `src/config/site.ts` containing `osName`, `title`, `tagline`, `description`, `url`, `author`, `social`, `analytics`, `giscus`, `features: { wakeup, homelab, notes, shell, giscus, sound }`, `categoryAuras: Record<string, { color: string; slug: string }>`, and `getEnabledModules(config)`.
  - `HOMELAB_CONFIG` from `src/config/homelab.ts` (`hardware[]`, `nodes[]`, `edges[]`).
  - `LABELS` from `src/config/labels.ts` (`id` / `en` UI strings).

- [ ] **Step 1: Create feature branch `redesign/aether-astro` from current `main`**
  Run: `git checkout -b redesign/aether-astro`
  Expected: Switched to a new branch `'redesign/aether-astro'`.

- [ ] **Step 2: Initialize Astro 5 + Tailwind v4 + React + Expressive Code + Vitest dependencies**
  Create `package.json` with scripts (`dev`, `build`, `preview`, `test`, `verify:dist`), `tsconfig.json` (strict + `@/*` path alias), `vitest.config.ts`, and `astro.config.mjs` (configured for `site: "https://5leepy.github.io"`, `trailingSlash: "always"`, `@tailwindcss/vite`, `@astrojs/react`, `@astrojs/mdx`, `@astrojs/sitemap`, `astro-expressive-code`).
  Run: `pnpm install`
  Expected: Clean install with `pnpm-lock.yaml` generated and zero peer errors.

- [ ] **Step 3: Write failing config & feature-flag test in `tests/config.test.ts`**
  Assert `SITE_CONFIG.url === "https://5leepy.github.io"`, `SITE_CONFIG.giscus.repo === "5leepy/5leepy.github.io"`, `SITE_CONFIG.analytics.ga4 === "G-NSE633J61V"`, `SITE_CONFIG.analytics.goatcounter === "5leepy"`, and `getEnabledModules({ ...SITE_CONFIG, features: { ...SITE_CONFIG.features, homelab: false, shell: false } })` omits `homelab` and `shell` cleanly.

- [ ] **Step 4: Run test to verify it fails**
  Run: `pnpm test tests/config.test.ts`
  Expected: FAIL (modules not found).

- [ ] **Step 5: Implement `src/config/site.ts`, `src/config/homelab.ts`, and `src/config/labels.ts`**
  Populate with Nadir's exact metadata from `_config.yml`, `_tabs/about.md`, and `_tabs/homelab.md`. Export typed `getEnabledModules(config: SiteConfig)`.

- [ ] **Step 6: Run test to verify it passes and commit**
  Run: `pnpm test tests/config.test.ts`
  Expected: PASS.
  Commit: `feat: scaffold Astro 5 + Tailwind v4 and config-driven foundation`

---

### Task 2: Design System as Code (`tokens.css`, `prose.css`) & `/design-system` Kitchen Sink

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/prose.css`, `src/styles/global.css`
- Create: `src/components/os/ThemeScript.astro`
- Create: `src/pages/design-system.astro`

**Interfaces:**
- Consumes: `SITE_CONFIG` (`categoryAuras`).
- Produces:
  - CSS custom properties on `:root` (Dark default) and `:root[data-theme="light"]`: `--bg-canvas`, `--bg-slab`, `--bg-slab-elevated`, `--border-hairline`, `--text-primary`, `--text-secondary`, `--text-muted`, `--accent-primary`, `--aura-color`.
  - Utility classes `.aether-slab` (chamfered corners), `.aether-prose` (`17px`/`1.78`, `68ch` max width, styled callouts `.aether-callout--info|tip|warning|danger`, responsive tables, figures).
  - `<ThemeScript />` inline head script preventing Dark/Light FOUC and restoring `fontMode` (`sans`|`mono`) and `auraEnabled` from `localStorage`.

- [ ] **Step 1: Implement `src/styles/tokens.css`, `src/styles/prose.css`, and `src/styles/global.css`**
  Import `@fontsource/plus-jakarta-sans` (400, 500, 600, 700) and `@fontsource/jetbrains-mono` (400, 500, 600). Pin exact Dark (`#090C12`/`#111622`/`#E8EDF5`) and Light (`#F3F2EE`/`#FAF9F6`/`#17181A`) tokens, callout styles, and `@media (prefers-reduced-motion: reduce)` guards.

- [ ] **Step 2: Implement `src/components/os/ThemeScript.astro`**
  Synchronously apply `data-theme`, `data-font`, and `data-aura` on `<html>` before first paint.

- [ ] **Step 3: Create `src/pages/design-system.astro` (`robots: noindex`, `data-pagefind-ignore`)**
  Display color swatches, typography scale, `.aether-slab` variants, all 4 callout types, sample `.aether-prose` paragraph, and interactive Dark/Light toggle.

- [ ] **Step 4: Verify build passes and commit**
  Run: `pnpm astro check; pnpm build`
  Expected: 0 errors; `dist/design-system/index.html` generated.
  Commit: `feat: implement AETHER design system tokens, prose typography, and kitchen sink`

---

### Task 3: Custom Remark Plugins & Legacy Content Migration (8 Posts + Quick Notes)

**Files:**
- Create: `src/plugins/remark-chirpy-prompts.mjs`, `src/plugins/remark-mermaid-block.mjs`
- Create: `src/content.config.ts`, `src/lib/posts.ts`
- Create: `src/content/posts/*.md` (8 migrated posts), `src/content/notes/*.md` (3 starter TIL notes)
- Create: `public/assets/...` (copied from legacy `assets/`)
- Modify: `astro.config.mjs` (register both Remark plugins)
- Test: `tests/remark-plugins.test.ts`

**Interfaces:**
- Produces:
  - `remarkChirpyPrompts()` transforming blockquote + `{: .prompt-info|tip|warning|danger }` AND `> [!INFO|TIP|WARNING|DANGER]` into `<aside class="aether-callout aether-callout--<type>">`.
  - `remarkMermaidBlock()` converting ` ```mermaid ` code blocks into `<div class="mermaid-block"><pre class="mermaid">...</pre></div>` before Expressive Code processes them.
  - Typed `posts` and `notes` collections in `src/content.config.ts`.
  - `getPublishedPosts()`, `getPostSlug(id)` (strips `YYYY-MM-DD-` prefix), `getReadingTime(body)`, `getCategoryAura(category)` from `src/lib/posts.ts`.

- [ ] **Step 1: Write failing unit tests in `tests/remark-plugins.test.ts`**
  Test:
  1. Legacy Chirpy blockquote followed by `{: .prompt-tip }` renders `<aside class="aether-callout aether-callout--tip">` and contains zero `{: .prompt-tip }` text.
  2. GitHub-style `> [!WARNING]` renders `<aside class="aether-callout aether-callout--warning">`.
  3. ` ```mermaid ` fenced block renders `<div class="mermaid-block"><pre class="mermaid">` rather than a regular code block.
  4. `getPostSlug("2025-07-24-windows-terminal-cli.md")` returns `"windows-terminal-cli"`.

- [ ] **Step 2: Run tests to verify failure**
  Run: `pnpm test tests/remark-plugins.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `remark-chirpy-prompts.mjs`, `remark-mermaid-block.mjs`, `src/content.config.ts`, and `src/lib/posts.ts`**
  Wire both Remark plugins into `astro.config.mjs`.

- [ ] **Step 4: Migrate all 8 posts from `_posts/` to `src/content/posts/` and copy `assets/` to `public/assets/`**
  Resolve `media_subpath` in the 3 posts from July 2025 (`windows-terminal-cli`, `wsl-di-windows`, `setelah-install-wsl-apa-selanjutnya`) so both `image.path` and every inline markdown image use explicit `/assets/img/posts/...` paths. Create 3 starter Quick Notes in `src/content/notes/`.

- [ ] **Step 5: Run unit tests + Astro content sync check and commit**
  Run: `pnpm test tests/remark-plugins.test.ts; pnpm astro sync`
  Expected: All tests PASS and `astro sync` validates all 8 posts + 3 notes against Zod schema with 0 errors.
  Commit: `feat: add Chirpy/Mermaid remark plugins and migrate all 8 legacy posts`

---

### Task 4: AETHER OS Shell, Orbital Rail, Telemetry Strip, Smart Wake-Up & Control Center

**Files:**
- Create: `src/layouts/OsShell.astro`
- Create: `src/components/os/OrbitalRail.astro`, `src/components/os/TelemetryStrip.astro`, `src/components/os/WakeUpOverlay.astro`
- Create: `src/components/os/ControlCenter.tsx`
- Create: `src/lib/sound.ts` (pure Web Audio API subtle micro-click, opt-in)

**Interfaces:**
- Consumes: `SITE_CONFIG`, `getEnabledModules`, `LABELS`, `<ThemeScript />`.
- Produces:
  - `<OsShell title description ogImage activeModule auraColor showWakeup? focusable? />`
  - Custom DOM events: `aether:theme-change`, `aether:toggle-focus`, `aether:open-cmdk`, `aether:reboot`.

- [ ] **Step 1: Implement `src/lib/sound.ts` and `src/components/os/ControlCenter.tsx`**
  Control Center popover toggles Theme (`dark`|`light`|`system`), Reading Font (`sans`|`mono`), Ambient Aura (`on`|`off`), Micro Sound (`off` default), and `Reboot OS` button.

- [ ] **Step 2: Implement `OrbitalRail.astro`, `TelemetryStrip.astro`, and `WakeUpOverlay.astro`**
  - `OrbitalRail`: left vertical rail on `md:+`, compact bottom nav on `< md`, dynamically rendered from `getEnabledModules(SITE_CONFIG)`.
  - `WakeUpOverlay`: mounts ONLY when `showWakeup={true}` (homepage `/` only), checks `sessionStorage.getItem('aether_booted')` & `prefers-reduced-motion`, auto-dismisses in `900ms`, supports `Skip` button and `Esc`.

- [ ] **Step 3: Implement `src/layouts/OsShell.astro`**
  Include SEO/OG tags, GSC verification meta, GA4 (`G-NSE633J61V`), GoatCounter (`5leepy`), Astro `<ClientRouter />` View Transitions, keyboard shortcuts (`⌘K`, `F`, `T`), and dynamic `--aura-color`.

- [ ] **Step 4: Verify `pnpm astro check` passes and commit**
  Run: `pnpm astro check`
  Expected: 0 errors.
  Commit: `feat: build AETHER OS shell, orbital rail, wake-up overlay, and control center`

---

### Task 5: Homepage (`01 LOGS`), Instant Topic Filter, Archives, Tags & Categories

**Files:**
- Create: `src/pages/index.astro`, `src/pages/archives.astro`
- Create: `src/pages/tags/index.astro`, `src/pages/tags/[tag].astro`
- Create: `src/pages/categories/index.astro`, `src/pages/categories/[category].astro`
- Create: `src/components/logs/PostCard.astro`

**Interfaces:**
- Consumes: `OsShell`, `getPublishedPosts`, `getCategoryAura`, `SITE_CONFIG`.

- [ ] **Step 1: Build `PostCard.astro` and `src/pages/index.astro` (`showWakeup={true}`)**
  Hero chamfered data slab (concise intro + quick ecosystem links to `nadir.my.id`, `tech.nadir.my.id`, ThinkPad Homelab card), instant client-side category filter pills (`Semua`, `Windows & WSL`, `Homelab & Self-Hosting`, `Networking & Internet`, `AI & Workflow`) that also shift the subtle ambient aura, and numbered log index (`LOG.08` → `LOG.01`).

- [ ] **Step 2: Build `/archives/`, `/tags/`, `/tags/[tag]/`, `/categories/`, and `/categories/[category]/`**
  Ensure slug normalization matches legacy Chirpy lowercase hyphenated tag/category routes.

- [ ] **Step 3: Verify build generates all taxonomy pages and commit**
  Run: `pnpm build`
  Expected: `dist/index.html`, `dist/archives/index.html`, `dist/tags/`, `dist/categories/` built cleanly.
  Commit: `feat: implement homepage logbook index, instant topic filter, and taxonomy pages`

---

### Task 6: Readability-First Article Reader (`/posts/[slug]/`), Focus Mode, Mermaid & Giscus

**Files:**
- Create: `src/pages/posts/[slug].astro`
- Create: `src/components/reader/TableOfContents.astro`, `src/components/reader/ReadingProgress.astro`
- Create: `src/components/reader/GiscusComments.astro`, `src/components/reader/MermaidInit.astro`

**Interfaces:**
- Consumes: `OsShell` (`showWakeup={false}`, `focusable={true}`), `getPublishedPosts`, `getPostSlug`, `SITE_CONFIG.giscus`.

- [ ] **Step 1: Build `ReadingProgress.astro`, `TableOfContents.astro`, `MermaidInit.astro`, and `GiscusComments.astro`**
  - `MermaidInit`: runs only when `.mermaid` exists on the page; lazy-imports `mermaid`, renders with AETHER Dark/Light variables, and re-renders cleanly on `aether:theme-change`.
  - `GiscusComments`: mounts Giscus for `5leepy/5leepy.github.io` and posts `setConfig({ theme })` on theme switch.

- [ ] **Step 2: Build `src/pages/posts/[slug].astro`**
  - Renders inside `.aether-prose` (`68ch`, `17px / 1.78`) with cover image, metadata header, sticky TOC on desktop, Focus Mode toggle (`F` or Maximize button), prev/next log navigation, and Giscus.
  - `showWakeup={false}` guarantees direct visitors never see boot animation.

- [ ] **Step 3: Verify all 8 legacy `/posts/<slug>/` routes build cleanly and commit**
  Run: `pnpm build`
  Expected: All 8 folders under `dist/posts/` exist with zero raw `{: .prompt-` strings in generated HTML.
  Commit: `feat: build readability-first article reader with focus mode, Mermaid, and Giscus`

---

### Task 7: Signature OS Modules (`/homelab`, `/notes`, `/shell`, `/about`)

**Files:**
- Create: `src/components/homelab/HomelabMap.tsx`
- Create: `src/pages/homelab.astro`
- Create: `src/pages/notes/index.astro`, `src/pages/notes/[slug].astro`
- Create: `src/components/os/TerminalShell.tsx`, `src/pages/shell.astro`
- Create: `src/pages/about.astro`

**Interfaces:**
- Consumes: `OsShell`, `HOMELAB_CONFIG`, `SITE_CONFIG`, `getPublishedPosts`.

- [ ] **Step 1: Build `HomelabMap.tsx` and `src/pages/homelab.astro` (`03 NODE`)**
  Hardware spec strip + interactive node topology with animated SVG beams (`ThinkPad E14` ↔ `D:\Media` ↔ `WSL2 Debian` ↔ `Dockge` / `Pi-hole` / `Tailscale` / `Jellyfin` / `*arr`) + clickable node inspector linking to related homelab posts + full narrative from `_tabs/homelab.md`.

- [ ] **Step 2: Build `/notes/` (`02 NOTES`) and `/notes/[slug]/`**
  Compact Quick Logs / TIL feed for short commands, Docker snippets, and AI tips.

- [ ] **Step 3: Build `TerminalShell.tsx` and `/shell/` (`04 SHELL`)**
  Client-side shell supporting `help`, `whoami`, `ls`, `cat <slug>`, `fastfetch`, `homelab`, `theme dark|light`, `open portfolio`, `open agency`, `clear`, and `sudo rm -rf /` easter egg.

- [ ] **Step 4: Build `/about/` (`05 ENTITY`)**
  Profile slab using `SITE_CONFIG` + full narrative from `_tabs/about.md` and ecosystem cards (`nadir.my.id`, `tech.nadir.my.id`, GitHub, LinkedIn, X).

- [ ] **Step 5: Verify build and commit**
  Run: `pnpm astro check; pnpm build`
  Expected: 0 errors; all module pages generated.
  Commit: `feat: add Homelab interactive map, Quick Notes, Terminal shell, and About pages`

---

### Task 8: Command Palette (`⌘K`) + Pagefind Search, `/feed.xml` & Auto OG Images

**Files:**
- Create: `src/components/os/CommandPalette.tsx`
- Create: `src/pages/feed.xml.ts`
- Create: `src/pages/og/[slug].png.ts`
- Modify: `src/layouts/OsShell.astro` (mount `<CommandPalette client:idle />`)
- Modify: `package.json` (`build` runs `astro build && npx pagefind --site dist`)

**Interfaces:**
- Consumes: `SITE_CONFIG`, `getEnabledModules`, `getPublishedPosts`, Pagefind runtime (`/pagefind/pagefind.js`).

- [ ] **Step 1: Implement `src/components/os/CommandPalette.tsx`**
  Accessible `cmdk` dialog triggered by `⌘K`/`Ctrl+K` or `aether:open-cmdk`. Supports instant Pagefind full-text search across posts & notes, plus OS navigation and theme/focus commands.

- [ ] **Step 2: Implement `src/pages/feed.xml.ts` and `src/pages/og/[slug].png.ts`**
  - `/feed.xml`: valid RSS 2.0 feed of all published posts.
  - `/og/[slug].png`: Satori + `@resvg/resvg-js` build-time AETHER-styled social preview card (`1200x630`).

- [ ] **Step 3: Run full build + Pagefind indexing and commit**
  Run: `pnpm build`
  Expected: `dist/pagefind/` created, `dist/feed.xml` valid, `dist/og/*.png` generated for all 8 posts.
  Commit: `feat: add Cmd+K Pagefind search, RSS feed, and auto-generated OG images`

---

### Task 9: GitHub Actions Deploy, Automated Zero-404 Audit & Live Browser/A11y Verification

**Files:**
- Modify: `.github/workflows/pages-deploy.yml` (switch from Ruby/Jekyll to pnpm + Astro + Pagefind + `verify:dist`)
- Create: `scripts/verify-dist.mjs`
- Remove legacy Jekyll-only root files (`Gemfile`, `Gemfile.lock`, `_config.yml`, `index.html`, `_posts/`, `_tabs/`, `_data/`, `_plugins/`, `tools/`) once `verify-dist.mjs` passes (only on branch `redesign/aether-astro`).

- [ ] **Step 1: Create `scripts/verify-dist.mjs`**
  Audit `dist/` to assert:
  1. All 8 exact legacy `/posts/<slug>/index.html` routes exist.
  2. `/homelab/`, `/about/`, `/notes/`, `/shell/`, `/tags/`, `/categories/`, `/archives/`, `/feed.xml`, `/pagefind/pagefind.js` exist.
  3. Zero broken internal `<a href="/...">` or `<img src="/...">` links across all HTML files in `dist/`.
  4. Zero leaked `{: .prompt-` strings in any built post HTML.

- [ ] **Step 2: Update `.github/workflows/pages-deploy.yml` for Astro + pnpm + Pagefind**
  Keep `permissions` (`contents: read`, `pages: write`, `id-token: write`) and `actions/deploy-pages` unchanged; run `pnpm install --frozen-lockfile`, `pnpm build`, and `pnpm verify:dist` before uploading `dist`.

- [ ] **Step 3: Run `pnpm build; pnpm verify:dist; pnpm test`**
  Expected: 100% PASS, 0 broken links, 0 leaked Chirpy syntax.

- [ ] **Step 4: Live Browser & Accessibility Audit (`chrome-devtools` + `a11y-debugging`)**
  Start `pnpm preview`, inspect in Chrome at desktop (`1440px`) and mobile (`390px`) in both Dark & Light modes:
  - Verify wake-up runs once on `/` and does NOT appear on direct `/posts/berhenti-koleksi-template-prompt-perbanyak-konteks-siapkan-rem-darurat/`.
  - Verify Mermaid renders cleanly in both themes on a Mermaid post.
  - Verify `⌘K` search returns Indonesian prose matches.
  - Verify Focus Mode (`F`) and Control Center toggles work with zero console errors.
  - Verify WCAG AA contrast & keyboard navigation.

- [ ] **Step 5: Clean up legacy Jekyll files on the feature branch, re-run full verification, and commit**
  Run: `pnpm build; pnpm verify:dist; pnpm test`
  Expected: Clean pass, ready for user review & merge into `main`.
  Commit: `chore: update GitHub Pages workflow for Astro and remove legacy Jekyll files`
