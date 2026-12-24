import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react';
import { Terminal, ArrowUpRight } from 'lucide-react';
import type { HardwareSpec } from '../../config/homelab';
import type { SocialLink } from '../../config/site';
import { playMicroTick } from '../../lib/sound';

export interface ShellPostItem {
  slug: string;
  title: string;
  category?: string;
  date: string;
  description: string;
}

export interface ShellSiteMeta {
  osName: string;
  osVersion: string;
  title: string;
  tagline: string;
  location: string;
  authorName: string;
  authorHandle: string;
  authorBio: string;
  authorEmail: string;
}

export interface ShellHomelabMeta {
  hostname: string;
  architectureSummary: string;
  powerProfile: string;
  hardware: HardwareSpec[];
}

interface TerminalShellProps {
  posts: ShellPostItem[];
  siteMeta: ShellSiteMeta;
  homelabMeta: ShellHomelabMeta;
  socialLinks: SocialLink[];
}

interface HistoryEntry {
  id: number;
  command?: string;
  output: ReactNode;
}

const KNOWN_COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cat',
  'fastfetch',
  'homelab',
  'notes',
  'about',
  'theme dark',
  'theme light',
  'open portfolio',
  'open agency',
  'clear',
];

const QUICK_CHIPS = [
  'help',
  'fastfetch',
  'ls',
  'whoami',
  'homelab',
  'notes',
  'about',
  'theme dark',
  'theme light',
  'open portfolio',
  'clear',
];

export default function TerminalShell({
  posts,
  siteMeta,
  homelabMeta,
  socialLinks,
}: TerminalShellProps) {
  const promptLabel = `${siteMeta.authorHandle}@${homelabMeta.hostname}:~$`;
  const nextIdRef = useRef(2);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [entries, setEntries] = useState<HistoryEntry[]>([
    {
      id: 1,
      output: (
        <div className="space-y-1 text-xs sm:text-sm">
          <div className="text-[var(--accent-primary-ink)] font-semibold">
            {siteMeta.osName} {siteMeta.osVersion} — Interactive Shell
          </div>
          <div className="text-[var(--text-secondary)]">
            Ketik <code className="text-[var(--text-primary)]">help</code> untuk daftar perintah, atau klik chip di bawah.
          </div>
        </div>
      ),
    },
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const appendOutput = (command: string, output: ReactNode) => {
    const id = nextIdRef.current++;
    setEntries((prev) => [...prev, { id, command, output }]);
  };

  const applyTheme = (mode: 'dark' | 'light') => {
    document.documentElement.setAttribute('data-theme', mode);
    try {
      localStorage.setItem('aether_theme', mode);
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new CustomEvent('aether:theme-change', { detail: { theme: mode, pref: mode } }));
    window.dispatchEvent(new CustomEvent('aether:theme-sync', { detail: { pref: mode } }));
  };

  const findSocial = (kind: SocialLink['kind']) =>
    socialLinks.find((link) => link.kind === kind);

  const runCommand = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    playMicroTick(660, 20);
    setCmdHistory((prev) => (prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed]));
    setHistoryIndex(-1);
    setInput('');

    const normalized = trimmed.toLowerCase();
    const parts = trimmed.split(/\s+/);
    const cmd = parts[0]?.toLowerCase() ?? '';
    const arg = parts.slice(1).join(' ').trim();

    if (normalized === 'clear' || normalized === 'cls') {
      setEntries([]);
      return;
    }

    if (normalized === 'help' || normalized === '?') {
      appendOutput(
        trimmed,
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
          <div><span className="text-[var(--accent-primary-ink)]">whoami</span> — profil pemilik workspace</div>
          <div><span className="text-[var(--accent-primary-ink)]">ls</span> — daftar seluruh entri logbook</div>
          <div><span className="text-[var(--accent-primary-ink)]">cat &lt;slug&gt;</span> — ringkasan &amp; tautan artikel</div>
          <div><span className="text-[var(--accent-primary-ink)]">fastfetch</span> — spesifikasi OS &amp; homelab</div>
          <div><span className="text-[var(--accent-primary-ink)]">homelab / notes / about</span> — pindah modul OS</div>
          <div><span className="text-[var(--accent-primary-ink)]">theme dark | light</span> — ubah tema tampilan</div>
          <div><span className="text-[var(--accent-primary-ink)]">open portfolio | agency</span> — buka situs terkait</div>
          <div><span className="text-[var(--accent-primary-ink)]">clear</span> — bersihkan layar terminal</div>
        </div>
      );
      return;
    }

    if (normalized === 'whoami') {
      appendOutput(
        trimmed,
        <div className="space-y-1 text-xs">
          <div>
            <span className="text-[var(--accent-primary-ink)] font-semibold">{siteMeta.authorName}</span>{' '}
            <span className="text-[var(--text-muted)]">(@{siteMeta.authorHandle})</span>
          </div>
          <div className="text-[var(--text-secondary)]">{siteMeta.authorBio}</div>
          <div className="text-[var(--text-muted)]">
            Lokasi: {siteMeta.location} · Email: {siteMeta.authorEmail}
          </div>
        </div>
      );
      return;
    }

    if (cmd === 'ls' || cmd === 'dir') {
      appendOutput(
        trimmed,
        posts.length === 0 ? (
          <div className="text-xs text-[var(--text-muted)]">Direktori /posts kosong.</div>
        ) : (
          <div className="space-y-1.5 text-xs">
            <div className="text-[var(--text-muted)]">total {posts.length} entri di /posts/</div>
            {posts.map((post) => (
              <div key={post.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="text-[var(--text-muted)] shrink-0">{post.date}</span>
                <a
                  href={`/posts/${post.slug}/`}
                  className="text-[var(--accent-primary-ink)] hover:underline"
                >
                  {post.slug}
                </a>
                {post.category ? (
                  <span className="text-[var(--text-muted)]">[{post.category}]</span>
                ) : null}
              </div>
            ))}
            <div className="pt-1 text-[var(--text-muted)]">
              Tips: ketik <code className="text-[var(--text-primary)]">cat &lt;slug&gt;</code> untuk membaca ringkasan.
            </div>
          </div>
        )
      );
      return;
    }

    if (cmd === 'cat') {
      if (!arg) {
        appendOutput(
          trimmed,
          <div className="text-xs text-[var(--callout-warning)]">
            Penggunaan: <code>cat &lt;slug&gt;</code>. Jalankan <code>ls</code> untuk melihat daftar slug.
          </div>
        );
        return;
      }
      const query = arg.toLowerCase();
      const match =
        posts.find((p) => p.slug.toLowerCase() === query) ??
        posts.find((p) => p.slug.toLowerCase().includes(query));

      if (!match) {
        appendOutput(
          trimmed,
          <div className="text-xs text-[var(--callout-danger)]">
            cat: {arg}: berkas logbook tidak ditemukan. Ketik <code>ls</code> untuk daftar slug.
          </div>
        );
        return;
      }

      appendOutput(
        trimmed,
        <div className="p-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
            <span>{match.date}</span>
            {match.category ? (
              <>
                <span>·</span>
                <span className="text-[var(--accent-primary-ink)]">{match.category}</span>
              </>
            ) : null}
          </div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">{match.title}</div>
          <p className="text-[var(--text-secondary)] leading-relaxed">{match.description}</p>
          <div>
            <a
              href={`/posts/${match.slug}/`}
              className="inline-flex items-center gap-1 text-[var(--accent-primary-ink)] hover:underline"
            >
              <span>Baca artikel lengkap (/posts/{match.slug}/)</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      );
      return;
    }

    if (normalized === 'fastfetch' || normalized === 'neofetch') {
      appendOutput(
        trimmed,
        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 text-xs py-1">
          <pre className="text-[var(--accent-primary-ink)] leading-tight select-none" aria-hidden="true">
{`   /\\
  /  \\   AETHER
 / /\\ \\  ${siteMeta.osVersion}
/_/  \\_\\ NODE`}
          </pre>
          <div className="space-y-1">
            <div>
              <span className="text-[var(--accent-primary-ink)]">{siteMeta.authorHandle}</span>
              <span className="text-[var(--text-muted)]">@</span>
              <span className="text-[var(--accent-primary-ink)]">{homelabMeta.hostname}</span>
            </div>
            <div className="text-[var(--border-strong)]">----------------------------</div>
            <div><span className="text-[var(--text-muted)]">OS:</span> {siteMeta.osName} {siteMeta.osVersion}</div>
            <div><span className="text-[var(--text-muted)]">Stack:</span> {homelabMeta.architectureSummary}</div>
            <div><span className="text-[var(--text-muted)]">Power:</span> {homelabMeta.powerProfile}</div>
            {homelabMeta.hardware.map((hw) => (
              <div key={hw.key}>
                <span className="text-[var(--text-muted)]">{hw.label}:</span> {hw.value}
              </div>
            ))}
          </div>
        </div>
      );
      return;
    }

    if (normalized === 'homelab' || normalized === 'cd ~/homelab') {
      appendOutput(trimmed, <div className="text-xs text-[var(--status-online)]">Navigating to /homelab/ ...</div>);
      window.location.href = '/homelab/';
      return;
    }

    if (normalized === 'notes' || normalized === 'cd ~/notes') {
      appendOutput(trimmed, <div className="text-xs text-[var(--accent-primary-ink)]">Navigating to /notes/ ...</div>);
      window.location.href = '/notes/';
      return;
    }

    if (normalized === 'about' || normalized === 'cd ~/entity') {
      appendOutput(trimmed, <div className="text-xs text-[var(--accent-primary-ink)]">Navigating to /about/ ...</div>);
      window.location.href = '/about/';
      return;
    }

    if (cmd === 'theme') {
      if (arg.toLowerCase() === 'dark' || arg.toLowerCase() === 'light') {
        const nextMode = arg.toLowerCase() as 'dark' | 'light';
        applyTheme(nextMode);
        appendOutput(
          trimmed,
          <div className="text-xs text-[var(--status-online)]">Tema diperbarui ke mode {nextMode}.</div>
        );
      } else {
        appendOutput(
          trimmed,
          <div className="text-xs text-[var(--callout-warning)]">
            Penggunaan: <code>theme dark</code> atau <code>theme light</code>.
          </div>
        );
      }
      return;
    }

    if (normalized === 'open portfolio' || normalized === 'open agency') {
      const targetKind = normalized === 'open portfolio' ? 'portfolio' : 'agency';
      const target = findSocial(targetKind);
      if (!target) {
        appendOutput(
          trimmed,
          <div className="text-xs text-[var(--callout-danger)]">Link {targetKind} tidak dikonfigurasi.</div>
        );
        return;
      }
      window.open(target.href, '_blank', 'noopener,noreferrer');
      appendOutput(
        trimmed,
        <div className="text-xs text-[var(--text-secondary)]">
          Membuka <span className="text-[var(--accent-primary-ink)]">{target.label}</span> ({target.href}) di tab baru...
        </div>
      );
      return;
    }

    if (normalized.startsWith('sudo rm -rf /')) {
      appendOutput(
        trimmed,
        <div className="space-y-1 text-xs">
          <div className="text-[var(--callout-danger)] font-semibold">
            [PERMISSION DENIED] Nice try, operator.
          </div>
          <div className="text-[var(--text-secondary)]">
            Filesystem statis {siteMeta.osName} bersifat read-only — dan node {homelabMeta.hostname} di rumah tetap aman berjalan.
          </div>
        </div>
      );
      return;
    }

    appendOutput(
      trimmed,
      <div className="text-xs text-[var(--callout-danger)]">
        shell: perintah <code>{trimmed}</code> tidak dikenali. Ketik <code>help</code> untuk melihat daftar perintah.
      </div>
    );
  };

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIndex === -1 ? cmdHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(cmdHistory[nextIdx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= cmdHistory.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const lower = input.toLowerCase();
      if (!lower) return;
      if (lower.startsWith('cat ')) {
        const partial = lower.slice(4);
        const match = posts.find((p) => p.slug.toLowerCase().startsWith(partial));
        if (match) setInput(`cat ${match.slug}`);
        return;
      }
      const cmdMatch = KNOWN_COMMANDS.find((c) => c.startsWith(lower));
      if (cmdMatch) setInput(cmdMatch);
    }
  };

  return (
    <div className="space-y-4">
      <div
        className="aether-slab-framed overflow-hidden"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Crisp AETHER Frame Header (Zero macOS traffic-light dots) */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[var(--bg-slab-elevated)] border-b border-[var(--border-hairline)] font-mono text-xs">
          <div className="flex items-center gap-2 text-[var(--text-primary)] min-w-0">
            <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
            <span className="truncate">
              SHELL // {siteMeta.authorHandle}@{homelabMeta.hostname}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[11px] text-[var(--text-muted)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
            <span>READY</span>
          </div>
        </div>

        {/* Scrollable Terminal Buffer */}
        <div
          ref={scrollRef}
          className="p-4 sm:p-5 h-[22rem] sm:h-[26rem] overflow-y-auto font-mono space-y-4 bg-[var(--bg-canvas)]/55"
        >
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1.5">
              {entry.command ? (
                <div className="flex items-center gap-2 text-xs sm:text-sm">
                  <span className="text-[var(--accent-primary-ink)] shrink-0">{promptLabel}</span>
                  <span className="text-[var(--text-primary)] break-all">{entry.command}</span>
                </div>
              ) : null}
              <div className="pl-0 sm:pl-2 text-[var(--text-secondary)]">{entry.output}</div>
            </div>
          ))}

          {/* Interactive Prompt Line */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 text-xs sm:text-sm pt-1">
            <label htmlFor="aether-shell-input" className="text-[var(--accent-primary-ink)] shrink-0">
              {promptLabel}
            </label>
            <input
              ref={inputRef}
              id="aether-shell-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="ketik perintah (mis. help, ls, fastfetch)..."
              className="w-full bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none font-mono"
            />
          </form>
        </div>
      </div>

      {/* Quick Command Hint Chips */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Pintasan perintah shell">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mr-1">
          Quick Commands:
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              runCommand(chip);
              inputRef.current?.focus();
            }}
            className="px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-slab)] font-mono text-xs text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary-ink)] transition-colors cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
