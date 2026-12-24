# Design Spec: `5LEEPY // AETHER` — Astro OS-Inspired Redesign for `5leepy.github.io`

- **Date:** 2026-12-24
- **Author:** Nadir Nahdi (`@5leepy`) + Antigravity
- **Target Repo:** `5leepy/5leepy.github.io` (GitHub Pages)
- **Status:** Approved (Config-Driven Template-Ready)

---

## 1. Intent & Core Mandate

Redesign `5leepy.github.io` from stock Jekyll + Chirpy into a **distinctive, original OS-inspired personal logbook (`5LEEPY // AETHER`)** built on **Astro**, while keeping **reading comfort as the non-negotiable #1 priority**.

### Goals
1. **Unmistakable identity ("out-of-this-world OS"):** Feels like waking up a brand-new fictional personal OS—no macOS traffic lights, no Windows 95 clichés, no generic blog template.
2. **Readability first (Wajib):** Every design decision in the article reader optimizes for calm, fatigue-free 10-minute technical reading on both desktop and mobile.
3. **Zero broken heritage:** All 8 existing posts, all images (including `media_subpath`), all ~40 Chirpy callouts, all 4 Mermaid diagrams, all internal links (`/posts/<slug>/`, `/homelab/`, `/about/`, `/tags/`, `/categories/`), Giscus comments, GoatCounter, GA4, and GitHub Pages deployment continue working seamlessly.
4. **Effortless local DX on Windows:** Pure Node.js/pnpm (`v26` / `pnpm 12`) workflow with instant HMR, zero Ruby/Bundler dependency.

### Non-Goals & Anti-Goals
- **Anti-goal: Gimmick over readability.** No forced 4-second boot screens, no mandatory CLI typing to read posts, no cramped floating draggable windows that break on small screens, no neon-green-on-pure-black eye strain.
- **Non-goal: Live home server telemetry.** The ThinkPad E14 homelab intentionally sits behind Tailscale with no public ports; `/homelab` stays declarative from repo data.
- **Non-goal: Heavy JS SPA.** 90%+ of every page ships zero client JS; React Islands hydrate only on interactive touchpoints (`⌘K`, Homelab interactive map, Mini Terminal, Control Center).

---

## 2. Approaches Considered

| Approach | Summary | Trade-off | Verdict |
| :--- | :--- | :--- | :--- |
| **1. Jekyll + Chirpy Re-skin** | Override Chirpy CSS/fonts only | Zero migration effort, but still looks like Chirpy and keeps Ruby DX friction on Windows | Rejected |
| **2. Classic macOS / Hyprland OS Clone** | Traffic lights + bottom dock or strict tiling panes | Fun, but visually familiar ("seen before") | Rejected |
| **3. `5LEEPY // AETHER` Hybrid (Astro + Tailwind v4)** | Original **Spatial Ribbon OS** (80% AETHER + 10% SOLIS ambient topic aura + 10% KINETIC-01 tactile precision) | Custom design system upfront, but timeless, unmistakable, fast, and readability-first | **Selected** |

---

## 3. Design System (`5LEEPY // AETHER`)

### 3.1 Color Tokens (WCAG AA+ Verified Contrast)
Avoid pure `#000000` or harsh `#FFFFFF` glare. Every surface and ink pair targets **>= 7:1** for body prose and **>= 4.5:1** for metadata/UI labels.

| Token | Dark Mode (Default) | Light Mode ("Ceramic Paper") | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#090C12` | `#F3F2EE` | Outer OS workspace canvas |
| `--bg-slab` | `#111622` | `#FAF9F6` | Primary content slabs & reader surface |
| `--bg-slab-elevated` | `#182030` | `#ECEAE3` | Code headers, active pills, elevated bars |
| `--border-hairline` | `#232E42` | `#D7D4CA` | 1px structural dividers & slab borders |
| `--text-primary` | `#E8EDF5` | `#17181A` | Headings & primary reading prose |
| `--text-secondary` | `#9BA8BD` | `#545963` | Excerpts, captions, secondary labels |
| `--text-muted` | `#6B7A94` | `#6E737D` | Monospace telemetry, timestamps |
| `--accent-primary` | `#38BDF8` | `#0369A1` | Default optical signal & active links |

### 3.2 Dynamic Topic Aura (10% `SOLIS` Touch)
A subtle, low-opacity (`6%–10%`) ambient radial gradient behind the top telemetry header shifts smoothly by active category—giving the OS a living pulse without hurting text contrast:
- **Windows & WSL:** Cyan (`#38BDF8`)
- **Homelab & Self-Hosting:** Emerald (`#10B981`)
- **Networking & Internet:** Indigo (`#818CF8`)
- **AI & Workflow:** Amber (`#F59E0B`)

### 3.3 Typography System (Readability-First Hybrid)
- **Display & Body Prose (Sans):** `Plus Jakarta Sans` (self-hosted via `@fontsource/plus-jakarta-sans` for zero CLS and offline reliability).
  - Body prose size: **`17px` (`1.0625rem`)** on desktop, **`16px`** on mobile.
  - Line height: **`1.78`** for paragraphs (calm, effortless scanning).
  - Measure (column width): **`66ch`–`70ch`** max width in the Reader Slab—never stretching edge-to-edge on ultrawide monitors.
  - Paragraph rhythm: `1.25rem` vertical gap, generous heading top margins (`2.25rem` for `h2`, `1.75rem` for `h3`).
- **UI Chrome, Telemetry, Metadata & Code (Mono):** `JetBrains Mono` (self-hosted via `@fontsource/jetbrains-mono`).
  - Used strictly for OS shell chrome (`01 LOGS`, `LOG.08`, timestamps, reading time, tags, tables, inline code, and code blocks)—never forced on long paragraphs unless the reader explicitly opts in via Control Center.

### 3.4 Signature Visual Language (No Clichés)
- **Chamfered Data Slabs:** Subtle `10px–12px` cut corners (`clip-path` / SVG hairline border) on hero slabs and OS modules; article reader uses clean soft geometry so focus stays on text.
- **Orbital Rail (Left Navigation on Desktop / Bottom Compact Bar on Mobile):**
  - `01 LOGS` — Homepage & full article index
  - `02 NOTES` — Quick Logs / TIL short snippets
  - `03 NODE` — Interactive `/homelab` ThinkPad E14 system monitor & topology
  - `04 SHELL` — Optional interactive client-side Terminal
  - `05 ENTITY` — `/about` profile & links (`nadir.my.id`, `tech.nadir.my.id`, GitHub, LinkedIn, X)
- **Telemetry Top Strip (36px–40px):** Brand mark (`5LEEPY // AETHER`), live breadcrumb path, `⌘K` search trigger, Focus Mode toggle (on article pages), and Control Center trigger.
- **Motion & Accessibility:**
  - Respects `prefers-reduced-motion: reduce` (disables wake-up animation, scan lines, and beam motion automatically).
  - Full keyboard accessibility (`Tab` focus rings, `Esc` to close overlays, `⌘K` search, `F` Focus Mode, `T` theme toggle).

### 3.5 Design System as Code (Single Source of Truth)
- Rather than designing in an external tool (e.g., Stitch/Figma) and translating back, the design system lives directly in Tailwind v4 CSS tokens (`src/styles/tokens.css` + `src/styles/prose.css`) so there is zero drift between spec and production.
- Include a clean **Design System Kitchen Sink** route (`/design-system`, excluded from sitemap/Pagefind) to inspect every surface, typography scale, chamfered slab, callout variant, code block, and Dark/Light contrast live in the browser.

### 3.6 Template-Ready Config-Driven Architecture (2-Stage Strategy)
- **Stage 1 (This Repo — `5leepy.github.io`):** Zero personal data hardcoded in components. All branding, author profile, analytics, Giscus, category auras, Homelab topology, UI labels (`id`/`en`), and module feature flags (`enabled: true/false` for `wakeup`, `homelab`, `notes`, `shell`, `giscus`, `sound`) live in:
  - `src/config/site.ts`
  - `src/config/homelab.ts`
  - `src/config/labels.ts`
- **Stage 2 (Post-Launch):** Extract cleanly into a public GitHub Template repository (e.g., `5leepy/aether-blog`) with 2–3 demo posts and a "Use this template" workflow so others can launch their own AETHER OS blog by editing `src/config/site.ts`.

---

## 4. Feature Scope (v1)

### Core OS & Reading Experience
1. **Smart Wake-Up Sequence (`~0.9s`):**
   - Runs **once per browser session** (`sessionStorage`) on homepage `/` only.
   - Instant `Skip` button + `Esc` key + auto-disabled under `prefers-reduced-motion`.
   - **Never runs on direct article URLs** (`/posts/<slug>/`) so visitors from Google/WhatsApp land straight on the content with zero delay.
   - Replayable anytime via Control Center ("Reboot OS").
2. **Focus Reader Mode (`Maximize` / key `F`):**
   - Collapses the Orbital Rail and Telemetry distractions into a calm centered reading column (`68ch`) with a subtle vertical reading progress bar + sticky TOC.
   - On mobile (`< 768px`), articles open directly in clean full-width reading mode.
3. **Expressive Code (`astro-expressive-code`):**
   - Editor/terminal window frames, file/language labels, one-click Copy button, line highlighting, and `+`/`-` diff styling.
4. **Command Palette (`⌘K` / `Ctrl+K`) + Pagefind:**
   - Built with accessible `cmdk` / shadcn-style dialog + **Pagefind** static full-text search indexing all posts and quick notes, plus instant OS actions (jump to module, toggle Dark/Light, Focus Mode, open `nadir.my.id`).

### Signature OS Modules
5. **`03 NODE` (`/homelab`) — Interactive ThinkPad E14 Monitor:**
   - Hardware spec strip (`i5-10210U · 15W · 16GB · 512G NVMe + 1T HDD · Internal Battery UPS`).
   - Interactive architecture diagram with animated SVG signal beams connecting **ThinkPad Win11 Host ↔ `D:\Media` ↔ WSL2 Debian 12 ↔ Docker Stack (`Dockge`, `Pi-hole`, `Tailscale`, `Jellyfin`, `*arr`)**.
   - Clicking any node shows its role, port, unified-mount/hardlink notes, and links directly to the relevant homelab blog posts.
6. **`02 NOTES` (`/notes`) — Quick Logs / TIL:**
   - Dedicated Astro Content Collection (`src/content/notes/`) for short, low-friction technical notes (1 command, 1 Docker snippet, 1 AI tip) seeded with 2–3 starter notes.
7. **`04 SHELL` (`/shell`) — Optional Client-Side Terminal:**
   - Playful power-user shell supporting `help`, `whoami`, `ls`, `cat <slug>`, `fastfetch`, `homelab`, `theme dark|light`, `open portfolio`, `open agency`, `clear`, and 1–2 harmless easter eggs.
8. **Control Center Popover (Top-Right Telemetry Strip):**
   - Theme (`Dark` / `Light` / `System`), Reading Font (`Sans Editorial` default vs `Monospace`), Ambient Aura (`On` / `Off`), Micro Tactile Sound (`Off` by default, pure Web Audio API 0 KB), and `Reboot OS`.
9. **Auto-Generated OG Images (`Satori` + `@resvg/resvg-js`):**
   - Build-time `/og/<slug>.png` cards styled as AETHER data slabs (used automatically when a post doesn't specify a custom cover image, or as a unified social preview option).

---

## 5. Legacy Content, URL & Integration Migration Plan

We audited all 8 posts in `_posts/`, `_tabs/`, `_config.yml`, and `.github/workflows/pages-deploy.yml`. Every legacy detail is accounted for:

### 5.1 URL Preservation Map (Zero 404s)
| Legacy Jekyll URL | New Astro Route | Notes |
| :--- | :--- | :--- |
| `/` | `/` | Homepage (`01 LOGS`) |
| `/posts/<slug>/` (all 8 posts) | `/posts/[slug]/` | Strip `YYYY-MM-DD-` filename prefix to match exact Jekyll `:title` slugs |
| `/homelab/` | `/homelab/` | Interactive `03 NODE` page + full narrative from `_tabs/homelab.md` |
| `/about/` | `/about/` | `05 ENTITY` page from `_tabs/about.md` |
| `/tags/` & `/tags/<tag>/` | `/tags/` & `/tags/[tag]/` | Generated dynamically from post tags |
| `/categories/` & `/categories/<cat>/` | `/categories/` & `/categories/[category]/` | Generated dynamically from post categories |
| `/archives/` | `/archives/` | Chronological log index |
| `/feed.xml` | `/feed.xml` | RSS feed kept at exact `/feed.xml` path for existing subscribers |

### 5.2 Markdown & Chirpy Syntax Compatibility
1. **Chirpy Callouts (~40 occurrences across all 8 posts):**
   - Legacy syntax: blockquote followed by `{: .prompt-info }`, `{: .prompt-tip }`, `{: .prompt-warning }`, or `{: .prompt-danger }`.
   - **Solution:** Custom Remark plugin `src/plugins/remark-chirpy-prompts.mjs` that transforms both legacy `{: .prompt-* }` syntax AND modern GitHub-style `> [!INFO]` / `> [!TIP]` / `> [!WARNING]` / `> [!DANGER]` into semantic AETHER callout boxes with distinct left borders & icons.
2. **`media_subpath` in 3 Older 2025 Posts:**
   - `2025-07-24-windows-terminal-cli.md`, `2025-07-27-wsl-di-windows.md`, `2025-07-27-setelah-install-wsl-apa-selanjutnya.md` rely on Chirpy's `media_subpath` frontmatter to prefix relative image paths.
   - **Solution:** Resolve all image paths cleanly to absolute `/assets/img/posts/...` during content migration (and copy `assets/` into `public/assets/`) so images work identically with standard Markdown and zero magic.
3. **Mermaid Diagrams (`mermaid: true` in 4 Posts):**
   - `homelab-thinkpad-hybrid`, `troubleshooting-homelab-hybrid`, `optimasi-ont-zte-f670l`, `berhenti-koleksi-template-prompt`.
   - **Solution:** Remark plugin preserves ` ```mermaid ` blocks as `<div class="mermaid">` (bypassing Expressive Code), and a tiny lazy-loaded client script loads `mermaid` **only on pages containing a diagram**, re-rendering cleanly when toggling Dark/Light mode.
4. **Existing Integrations Preserved:**
   - **Giscus:** `repo: 5leepy/5leepy.github.io`, `repo_id: R_kgDOPTssUw`, `category: General`, `category_id: DIC_kwDOPTssU84CteLQ`, `mapping: pathname` — auto-syncs `dark`/`light` theme via `postMessage`.
   - **Analytics:** Google Analytics (`G-NSE633J61V`) + GoatCounter (`5leepy`) + Google Search Console verification meta (`P3Vu0i1-6tdSYEtJ-pq6LwFAZsULU375WTmPJi0KIME`).
   - **GitHub Actions Deploy:** Replace Ruby/Jekyll workflow in `.github/workflows/pages-deploy.yml` with official Astro + pnpm + Pagefind build → `actions/upload-pages-artifact` → `actions/deploy-pages`.

### 5.3 Safe Migration Strategy (Git)
- Perform the entire Astro build & migration on a dedicated feature branch (e.g., `redesign/aether-astro`), keeping `main` untouched until local preview, link verification, and visual checks pass 100%.

---

## 6. Tech Stack, Tools & Skills Readiness

### Local Environment (Verified Ready)
- Node.js `v26.13.1`, npm `11.20.0`, pnpm `12.18.0`, Git, GitHub CLI (`gh`, logged in as `5leepy`).

### Project Dependencies (To Install During Execution)
- **Core:** `astro`, `@astrojs/react`, `@astrojs/mdx`, `@astrojs/sitemap`, `@astrojs/rss`, `react`, `react-dom`
- **Styling & Fonts:** `tailwindcss` v4 (`@tailwindcss/vite`), `@tailwindcss/typography`, `@fontsource/plus-jakarta-sans`, `@fontsource/jetbrains-mono`
- **Content & Code:** `astro-expressive-code`, `mermaid`, `unist-util-visit` (for custom Remark plugins)
- **Search & UI Islands:** `pagefind`, `lucide-react`, `cmdk`
- **OG Images:** `satori`, `@resvg/resvg-js`

### Agent Skills & MCP Tools to Use During Execution
- `superpowers:writing-plans` — break this spec into small, verifiable implementation tasks.
- `modern-web-guidance` — verify modern CSS/View Transitions/accessibility best practices before building layouts.
- `react-best-practices` — keep React Islands minimal and zero-waterfall.
- `context7_context7` MCP — verify latest Astro 5 / Tailwind v4 / Expressive Code APIs before coding.
- `chrome-devtools` + `a11y-debugging` + `verification-before-completion` — live browser inspection (desktop + mobile 375px), contrast/keyboard audit, zero-404 internal link check, and Lighthouse/CWV check before merging.

---

## 7. Verification Criteria (Definition of Done)

Before declaring complete or merging to `main`:
1. `pnpm build` succeeds with zero TypeScript or Astro errors, followed by `npx pagefind --site dist`.
2. Automated link/asset check confirms **all 8 legacy `/posts/<slug>/` routes**, `/homelab/`, `/about/`, `/notes/`, `/shell/`, `/tags/`, `/categories/`, `/archives/`, `/feed.xml`, and **all images under `/assets/img/`** exist in `dist/` with zero broken internal links.
3. Visual & functional verification in Chrome (desktop `1440px` + mobile `390px`, Dark + Light mode):
   - Wake-up runs once on `/` and does NOT block direct `/posts/<slug>/` visits.
   - All 4 Mermaid posts render sharp diagrams in both Dark and Light mode.
   - All Chirpy callouts (`info`, `tip`, `warning`, `danger`) render styled properly.
   - `⌘K` Pagefind search finds Indonesian prose inside posts.
   - Focus Mode (`F` / button) collapses chrome cleanly for distraction-free reading.
   - Giscus loads and syncs theme.
   - Keyboard navigation & WCAG AA contrast pass audit.
