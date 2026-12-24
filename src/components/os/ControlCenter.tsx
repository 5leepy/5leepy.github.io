import { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal, Sun, Moon, Monitor, RotateCcw, Volume2, VolumeX, Sparkles, Type, X } from 'lucide-react';
import { playMicroTick } from '../../lib/sound';
import { getLabels } from '../../config/labels';

type ThemePref = 'dark' | 'light' | 'system';
type FontPref = 'sans' | 'mono';
type TogglePref = 'on' | 'off';

interface ControlCenterProps {
  lang?: 'id' | 'en';
  soundFeatureEnabled?: boolean;
  wakeupFeatureEnabled?: boolean;
}

function resolveTheme(pref: ThemePref): 'dark' | 'light' {
  if (pref === 'system' && typeof window !== 'undefined') {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return pref === 'light' ? 'light' : 'dark';
}

export default function ControlCenter({
  lang = 'id',
  soundFeatureEnabled = true,
  wakeupFeatureEnabled = true,
}: ControlCenterProps) {
  const labels = getLabels(lang).controlCenter;
  const [open, setOpen] = useState(false);
  const [themePref, setThemePref] = useState<ThemePref>('dark');
  const [fontPref, setFontPref] = useState<FontPref>('sans');
  const [auraPref, setAuraPref] = useState<TogglePref>('on');
  const [soundPref, setSoundPref] = useState<TogglePref>('off');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const savedTheme = (localStorage.getItem('aether_theme') as ThemePref) || 'dark';
      const savedFont = (localStorage.getItem('aether_font') as FontPref) || 'sans';
      const savedAura = (localStorage.getItem('aether_aura') as TogglePref) || 'on';
      const savedSound = (localStorage.getItem('aether_sound') as TogglePref) || 'off';
      setThemePref(savedTheme);
      setFontPref(savedFont);
      setAuraPref(savedAura);
      setSoundPref(savedSound);
    } catch {
      // ignore storage failures
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const onExternalThemeSync = (e: Event) => {
      const custom = e as CustomEvent<{ pref?: ThemePref }>;
      if (custom.detail?.pref) setThemePref(custom.detail.pref);
    };
    window.addEventListener('aether:theme-sync', onExternalThemeSync);
    return () => window.removeEventListener('aether:theme-sync', onExternalThemeSync);
  }, []);

  const applyTheme = (pref: ThemePref) => {
    setThemePref(pref);
    const resolved = resolveTheme(pref);
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem('aether_theme', pref);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('aether:theme-change', { detail: { theme: resolved, pref } }));
    playMicroTick(resolved === 'dark' ? 520 : 740);
  };

  const applyFont = (pref: FontPref) => {
    setFontPref(pref);
    document.documentElement.setAttribute('data-font', pref);
    try {
      localStorage.setItem('aether_font', pref);
    } catch {
      // ignore
    }
    playMicroTick(600);
  };

  const applyAura = (pref: TogglePref) => {
    setAuraPref(pref);
    document.documentElement.setAttribute('data-aura', pref);
    try {
      localStorage.setItem('aether_aura', pref);
    } catch {
      // ignore
    }
    playMicroTick(pref === 'on' ? 700 : 480);
  };

  const applySound = (pref: TogglePref) => {
    setSoundPref(pref);
    try {
      localStorage.setItem('aether_sound', pref);
    } catch {
      // ignore
    }
    if (pref === 'on') {
      setTimeout(() => playMicroTick(820, 28), 10);
    }
  };

  const triggerReboot = () => {
    setOpen(false);
    playMicroTick(440, 40);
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

  const btnClass = (active: boolean) =>
    `flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-mono border rounded transition-colors cursor-pointer ${
      active
        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]'
        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
    }`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          playMicroTick(660);
        }}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={labels.title}
        className="flex items-center gap-1.5 px-2 py-1 text-xs font-mono rounded border border-[var(--border-hairline)] bg-[var(--bg-slab)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">CTL</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label={labels.title}
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] p-4 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-slab)] shadow-2xl z-50 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-hairline)]">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              {labels.title}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
              {labels.theme}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button type="button" onClick={() => applyTheme('dark')} className={btnClass(themePref === 'dark')}>
                <Moon className="w-3 h-3" aria-hidden="true" />
                {labels.themeDark}
              </button>
              <button type="button" onClick={() => applyTheme('light')} className={btnClass(themePref === 'light')}>
                <Sun className="w-3 h-3" aria-hidden="true" />
                {labels.themeLight}
              </button>
              <button type="button" onClick={() => applyTheme('system')} className={btnClass(themePref === 'system')}>
                <Monitor className="w-3 h-3" aria-hidden="true" />
                {labels.themeSystem}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Type className="w-3 h-3" aria-hidden="true" />
              {labels.readingFont}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => applyFont('sans')} className={btnClass(fontPref === 'sans')}>
                {labels.fontSans}
              </button>
              <button type="button" onClick={() => applyFont('mono')} className={btnClass(fontPref === 'mono')}>
                {labels.fontMono}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => applyAura(auraPref === 'on' ? 'off' : 'on')}
              className={btnClass(auraPref === 'on')}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Aura: {auraPref === 'on' ? labels.on : labels.off}</span>
            </button>

            {soundFeatureEnabled ? (
              <button
                type="button"
                onClick={() => applySound(soundPref === 'on' ? 'off' : 'on')}
                className={btnClass(soundPref === 'on')}
              >
                {soundPref === 'on' ? (
                  <Volume2 className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3 h-3" aria-hidden="true" />
                )}
                <span>SFX: {soundPref === 'on' ? labels.on : labels.off}</span>
              </button>
            ) : null}
          </div>

          {wakeupFeatureEnabled ? (
            <button
              type="button"
              onClick={triggerReboot}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-mono rounded border border-[var(--border-hairline)] bg-[var(--bg-slab-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary-ink)] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {labels.reboot}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
