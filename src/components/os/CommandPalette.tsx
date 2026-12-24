import { useEffect, useMemo, useRef, useState } from 'react';
import { Command } from 'cmdk';
import {
  Search,
  Compass,
  FileText,
  StickyNote,
  SunMoon,
  Maximize2,
  RotateCcw,
  ExternalLink,
  X,
  CornerDownLeft,
} from 'lucide-react';
import type { OsModuleDefinition, SocialLink } from '../../config/site';
import { getLabels } from '../../config/labels';
import { playMicroTick } from '../../lib/sound';

export interface CommandPalettePost {
  slug: string;
  title: string;
  category?: string;
  date: string;
}

export interface CommandPaletteNote {
  slug: string;
  title: string;
}

export interface CommandPaletteProps {
  modules: OsModuleDefinition[];
  posts: CommandPalettePost[];
  notes: CommandPaletteNote[];
  socialLinks: SocialLink[];
  lang?: 'id' | 'en';
  wakeupEnabled?: boolean;
}

interface PagefindResultItem {
  id: string;
  url: string;
  title: string;
  excerpt: string;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (query: string) => Promise<{
    results: Array<{
      id: string;
      data: () => Promise<{
        url: string;
        excerpt?: string;
        meta?: { title?: string };
      }>;
    }>;
  }>;
}

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function CommandPalette({
  modules,
  posts,
  notes,
  socialLinks,
  lang = 'id',
  wakeupEnabled = true,
}: CommandPaletteProps) {
  const labels = getLabels(lang);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hasFocusTarget, setHasFocusTarget] = useState(false);
  const [loadingPagefind, setLoadingPagefind] = useState(false);
  const [pagefindUnavailable, setPagefindUnavailable] = useState(false);
  const [pagefindResults, setPagefindResults] = useState<PagefindResultItem[]>([]);
  const pagefindRef = useRef<PagefindModule | null>(null);

  useEffect(() => {
    const syncContext = () => {
      setHasFocusTarget(Boolean(document.getElementById('aether-focus-btn')));
    };

    const onOpenCmdk = () => {
      syncContext();
      setOpen((prev) => !prev);
      playMicroTick(720, 20);
    };

    window.addEventListener('aether:open-cmdk', onOpenCmdk);
    document.addEventListener('astro:page-load', syncContext);
    syncContext();

    return () => {
      window.removeEventListener('aether:open-cmdk', onOpenCmdk);
      document.removeEventListener('astro:page-load', syncContext);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setPagefindResults([]);
      setLoadingPagefind(false);
    }
  }, [open]);

  // Lazy-load Pagefind and run full-text search when query >= 2 chars
  useEffect(() => {
    const trimmed = query.trim();
    if (!open || trimmed.length < 2) {
      setPagefindResults([]);
      setLoadingPagefind(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setLoadingPagefind(true);
      try {
        if (!pagefindRef.current) {
          const dynamicImport = new Function('p', 'return import(p)') as (
            p: string
          ) => Promise<PagefindModule>;
          const mod = await dynamicImport('/pagefind/pagefind.js');
          if (mod.init) await mod.init();
          pagefindRef.current = mod;
          setPagefindUnavailable(false);
        }

        const searchRes = await pagefindRef.current.search(trimmed);
        const top = searchRes.results.slice(0, 6);
        const resolved = await Promise.all(
          top.map(async (item) => {
            const data = await item.data();
            return {
              id: item.id,
              url: data.url,
              title: data.meta?.title || data.url,
              excerpt: stripHtmlTags(data.excerpt || ''),
            };
          })
        );

        if (!cancelled) {
          setPagefindResults(resolved);
          setLoadingPagefind(false);
        }
      } catch {
        if (!cancelled) {
          setPagefindUnavailable(true);
          setPagefindResults([]);
          setLoadingPagefind(false);
        }
      }
    }, 140);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [open, query]);

  const navigate = (href: string, external = false) => {
    setOpen(false);
    playMicroTick(640, 20);
    if (external) {
      window.open(href, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = href;
    }
  };

  const toggleTheme = () => {
    setOpen(false);
    const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', cur);
    try {
      localStorage.setItem('aether_theme', cur);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('aether:theme-change', { detail: { theme: cur, pref: cur } }));
    window.dispatchEvent(new CustomEvent('aether:theme-sync', { detail: { pref: cur } }));
    playMicroTick(cur === 'dark' ? 520 : 740);
  };

  const toggleFocus = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent('aether:toggle-focus'));
    playMicroTick(600);
  };

  const triggerReboot = () => {
    setOpen(false);
    playMicroTick(440, 35);
    try {
      sessionStorage.removeItem('aether_booted');
    } catch {
      // ignore
    }
    if (window.location.pathname === '/') {
      window.dispatchEvent(new CustomEvent('aether:reboot'));
    } else {
      window.location.href = '/';
    }
  };

  const q = query.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    if (!q) return modules;
    return modules.filter((m) => {
      const label = labels.modules[m.labelKey].toLowerCase();
      return label.includes(q) || m.href.toLowerCase().includes(q) || m.code.includes(q);
    });
  }, [modules, labels.modules, q]);

  const actions = useMemo(() => {
    const list: Array<{
      id: string;
      label: string;
      hint: string;
      keywords: string;
      onSelect: () => void;
      icon: 'theme' | 'focus' | 'reboot';
    }> = [
      {
        id: 'action-theme',
        label: lang === 'en' ? 'Toggle Dark / Light Theme' : 'Ubah Tema Dark / Light',
        hint: 'T',
        keywords: 'theme dark light mode appearance',
        onSelect: toggleTheme,
        icon: 'theme',
      },
    ];

    if (hasFocusTarget) {
      list.push({
        id: 'action-focus',
        label: lang === 'en' ? 'Toggle Focus Reading Mode' : 'Toggle Mode Fokus Bacaan',
        hint: 'F',
        keywords: 'focus reading zen mode',
        onSelect: toggleFocus,
        icon: 'focus',
      });
    }

    if (wakeupEnabled) {
      list.push({
        id: 'action-reboot',
        label: labels.controlCenter.reboot,
        hint: 'BOOT',
        keywords: 'reboot restart wakeup os boot',
        onSelect: triggerReboot,
        icon: 'reboot',
      });
    }

    if (!q) return list;
    return list.filter(
      (a) => a.label.toLowerCase().includes(q) || a.keywords.includes(q)
    );
  }, [hasFocusTarget, wakeupEnabled, labels.controlCenter.reboot, lang, q]);

  const filteredPosts = useMemo(() => {
    if (!q) return posts.slice(0, 8);
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.category ?? '').toLowerCase().includes(q)
    );
  }, [posts, q]);

  const filteredNotes = useMemo(() => {
    if (!q) return notes.slice(0, 5);
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.slug.toLowerCase().includes(q)
    );
  }, [notes, q]);

  const filteredSocials = useMemo(() => {
    if (!q) return [];
    return socialLinks.filter(
      (s) =>
        s.label.toLowerCase().includes(q) ||
        s.handle.toLowerCase().includes(q) ||
        s.kind.toLowerCase().includes(q)
    );
  }, [socialLinks, q]);

  const hasAnyMatches =
    pagefindResults.length > 0 ||
    filteredModules.length > 0 ||
    actions.length > 0 ||
    filteredPosts.length > 0 ||
    filteredNotes.length > 0 ||
    filteredSocials.length > 0;

  const groupClass =
    'py-1.5 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-widest [&_[cmdk-group-heading]]:text-[var(--text-muted)]';

  const itemClass =
    'flex items-center justify-between gap-3 px-3 py-2 mx-1.5 rounded-md text-sm text-[var(--text-secondary)] cursor-pointer transition-colors border border-transparent data-[selected=true]:bg-[var(--accent-primary-soft)] data-[selected=true]:text-[var(--text-primary)] data-[selected=true]:border-[var(--accent-primary)]/35';

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="5LEEPY // AETHER Command Palette"
      shouldFilter={false}
      loop={true}
      overlayClassName="fixed inset-0 z-[90] bg-[var(--bg-canvas)]/75 backdrop-blur-sm"
      contentClassName="fixed left-1/2 top-[10vh] sm:top-[14vh] -translate-x-1/2 z-[95] w-[calc(100vw-1.5rem)] max-w-xl rounded-lg border border-[var(--border-strong)] bg-[var(--bg-slab)] shadow-2xl overflow-hidden outline-none"
    >
      {/* Search Input Bar */}
      <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-slab-elevated)]">
        <Search className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder={labels.common.searchPlaceholder}
          className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close command palette"
          className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-slab)] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Results List */}
      <Command.List className="max-h-[60vh] overflow-y-auto py-1.5">
        {loadingPagefind ? (
          <div className="px-4 py-2 font-mono text-[11px] text-[var(--text-muted)]">
            {labels.common.loadingSearch}
          </div>
        ) : null}

        {!hasAnyMatches && !loadingPagefind ? (
          <div className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
            {labels.common.noResults}
          </div>
        ) : null}

        {/* Pagefind Full-Text Hits */}
        {pagefindResults.length > 0 ? (
          <Command.Group heading="Full-Text Search (Pagefind)" className={groupClass}>
            {pagefindResults.map((hit) => (
              <Command.Item
                key={`pf-${hit.id}`}
                value={`pf-${hit.id}-${hit.title}`}
                onSelect={() => navigate(hit.url)}
                className={itemClass}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                    <span className="font-medium text-[var(--text-primary)] truncate">{hit.title}</span>
                  </div>
                  {hit.excerpt ? (
                    <p className="text-xs text-[var(--text-muted)] line-clamp-1 pl-5.5">
                      {hit.excerpt}
                    </p>
                  ) : null}
                </div>
                <CornerDownLeft className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {/* OS Module Navigation */}
        {filteredModules.length > 0 ? (
          <Command.Group heading="OS Modules" className={groupClass}>
            {filteredModules.map((mod) => (
              <Command.Item
                key={`mod-${mod.id}`}
                value={`mod-${mod.id}-${labels.modules[mod.labelKey]}`}
                onSelect={() => navigate(mod.href)}
                className={itemClass}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Compass className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  <span className="font-mono text-xs text-[var(--text-muted)]">{mod.code}</span>
                  <span className="font-medium text-[var(--text-primary)] truncate">
                    {labels.modules[mod.labelKey]}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">{mod.href}</span>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {/* Quick Actions */}
        {actions.length > 0 ? (
          <Command.Group heading="Quick Actions" className={groupClass}>
            {actions.map((act) => (
              <Command.Item
                key={act.id}
                value={act.id}
                onSelect={act.onSelect}
                className={itemClass}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {act.icon === 'theme' ? (
                    <SunMoon className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  ) : act.icon === 'focus' ? (
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  ) : (
                    <RotateCcw className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-[var(--text-primary)] truncate">{act.label}</span>
                </div>
                <kbd className="px-1.5 py-0.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                  {act.hint}
                </kbd>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {/* Posts List */}
        {filteredPosts.length > 0 ? (
          <Command.Group heading={q ? 'Matching Logs' : 'Recent Logs'} className={groupClass}>
            {filteredPosts.map((post) => (
              <Command.Item
                key={`post-${post.slug}`}
                value={`post-${post.slug}`}
                onSelect={() => navigate(`/posts/${post.slug}/`)}
                className={itemClass}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                  <span className="text-[var(--text-primary)] truncate">{post.title}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                  {post.category ? <span className="hidden sm:inline">{post.category}</span> : null}
                  <span>{post.date}</span>
                </div>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {/* Quick Notes */}
        {filteredNotes.length > 0 ? (
          <Command.Group heading="Quick Notes" className={groupClass}>
            {filteredNotes.map((note) => (
              <Command.Item
                key={`note-${note.slug}`}
                value={`note-${note.slug}`}
                onSelect={() => navigate(`/notes/${note.slug}/`)}
                className={itemClass}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <StickyNote className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                  <span className="text-[var(--text-primary)] truncate">{note.title}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">~/notes</span>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {/* Social Links when searching */}
        {filteredSocials.length > 0 ? (
          <Command.Group heading="External Links" className={groupClass}>
            {filteredSocials.map((s) => (
              <Command.Item
                key={`social-${s.kind}`}
                value={`social-${s.kind}`}
                onSelect={() => navigate(s.href, !s.href.startsWith('mailto:'))}
                className={itemClass}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                  <span className="text-[var(--text-primary)] truncate">{s.label}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">{s.handle}</span>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}
      </Command.List>

      {/* Footer Hints */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-slab-elevated)] font-mono text-[10px] text-[var(--text-muted)]">
        <div className="flex items-center gap-3">
          <span>↑↓ Navigasi</span>
          <span>↵ Buka</span>
          <span>ESC Tutup</span>
        </div>
        <span>
          {pagefindUnavailable
            ? 'Local index active (Pagefind indexed on build)'
            : 'Ctrl+K · Pagefind + Quick Actions'}
        </span>
      </div>
    </Command.Dialog>
  );
}
