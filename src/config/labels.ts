export interface UiLabels {
  modules: {
    logs: string;
    notes: string;
    homelab: string;
    shell: string;
    about: string;
  };
  common: {
    searchPlaceholder: string;
    searchTrigger: string;
    skipBoot: string;
    focusMode: string;
    exitFocus: string;
    readingTime: (minutes: number) => string;
    allTopics: string;
    notesCount: (count: number) => string;
    postsCount: (count: number) => string;
    backToLogs: string;
    previousLog: string;
    nextLog: string;
    tableOfContents: string;
    commentsTitle: string;
    noResults: string;
    loadingSearch: string;
    builtWith: string;
  };
  controlCenter: {
    title: string;
    theme: string;
    themeDark: string;
    themeLight: string;
    themeSystem: string;
    readingFont: string;
    fontSans: string;
    fontMono: string;
    aura: string;
    sound: string;
    on: string;
    off: string;
    reboot: string;
  };
  wakeup: {
    tag: string;
    lines: string[];
    footer: string;
  };
  callouts: {
    info: string;
    tip: string;
    warning: string;
    danger: string;
  };
}

const ID_LABELS: UiLabels = {
  modules: {
    logs: 'LOGS',
    notes: 'NOTES',
    homelab: 'NODE',
    shell: 'SHELL',
    about: 'ENTITY',
  },
  common: {
    searchPlaceholder: 'Cari artikel, catatan, atau jalankan perintah...',
    searchTrigger: 'Cari',
    skipBoot: 'Lewati [ESC]',
    focusMode: 'Fokus',
    exitFocus: 'Keluar Fokus',
    readingTime: (m) => `${m} mnt`,
    allTopics: 'Semua',
    notesCount: (n) => `${n} catatan kilat`,
    postsCount: (n) => `${n} entri`,
    backToLogs: 'Kembali ke Logbook',
    previousLog: 'Log Sebelumnya',
    nextLog: 'Log Berikutnya',
    tableOfContents: 'Daftar Isi',
    commentsTitle: 'Diskusi',
    noResults: 'Tidak ada hasil yang cocok.',
    loadingSearch: 'Memuat indeks Pagefind...',
    builtWith: 'Dibangun dengan Astro & Tailwind CSS.',
  },
  controlCenter: {
    title: 'Control Center',
    theme: 'Tema',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeSystem: 'Sistem',
    readingFont: 'Font Bacaan',
    fontSans: 'Sans',
    fontMono: 'Mono',
    aura: 'Ambient Aura',
    sound: 'Suara Mikro',
    on: 'Aktif',
    off: 'Mati',
    reboot: 'Reboot OS',
  },
  wakeup: {
    tag: 'OPTICAL INIT // SESSION BOOT',
    lines: [
      'Mounting static Astro kernel...',
      'Syncing ThinkPad E14 declarative node...',
      'Indexing field logs & reading surface...',
      'AETHER ready.',
    ],
    footer: 'Boot sekali per sesi · Link artikel langsung bypass',
  },
  callouts: {
    info: 'Catatan',
    tip: 'Tips',
    warning: 'Perhatian',
    danger: 'Penting',
  },
};

const EN_LABELS: UiLabels = {
  modules: {
    logs: 'LOGS',
    notes: 'NOTES',
    homelab: 'NODE',
    shell: 'SHELL',
    about: 'ENTITY',
  },
  common: {
    searchPlaceholder: 'Search posts, notes, or run an action...',
    searchTrigger: 'Search',
    skipBoot: 'Skip [ESC]',
    focusMode: 'Focus',
    exitFocus: 'Exit Focus',
    readingTime: (m) => `${m} min`,
    allTopics: 'All',
    notesCount: (n) => `${n} quick notes`,
    postsCount: (n) => `${n} entries`,
    backToLogs: 'Back to Logbook',
    previousLog: 'Previous Log',
    nextLog: 'Next Log',
    tableOfContents: 'Contents',
    commentsTitle: 'Discussion',
    noResults: 'No matching entries found.',
    loadingSearch: 'Loading Pagefind index...',
    builtWith: 'Built with Astro & Tailwind CSS.',
  },
  controlCenter: {
    title: 'Control Center',
    theme: 'Theme',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeSystem: 'System',
    readingFont: 'Reading Font',
    fontSans: 'Sans',
    fontMono: 'Mono',
    aura: 'Ambient Aura',
    sound: 'Micro Sound',
    on: 'On',
    off: 'Off',
    reboot: 'Reboot OS',
  },
  wakeup: {
    tag: 'OPTICAL INIT // SESSION BOOT',
    lines: [
      'Mounting static Astro kernel...',
      'Syncing declarative homelab node...',
      'Indexing field logs & reading surface...',
      'AETHER ready.',
    ],
    footer: 'Once per session · Direct post links bypass boot',
  },
  callouts: {
    info: 'Note',
    tip: 'Tip',
    warning: 'Warning',
    danger: 'Important',
  },
};

export function getLabels(lang: 'id' | 'en' = 'id'): UiLabels {
  return lang === 'en' ? EN_LABELS : ID_LABELS;
}

export const LABELS = ID_LABELS;
