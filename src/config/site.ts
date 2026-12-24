export interface ModuleFeatureFlags {
  wakeup: boolean;
  homelab: boolean;
  notes: boolean;
  shell: boolean;
  giscus: boolean;
  sound: boolean;
}

export interface OsModuleDefinition {
  id: 'logs' | 'notes' | 'homelab' | 'shell' | 'about';
  code: string;
  labelKey: 'logs' | 'notes' | 'homelab' | 'shell' | 'about';
  href: string;
  featureKey?: keyof ModuleFeatureFlags;
}

export interface CategoryAura {
  color: string;
  slug: string;
  label: string;
}

export interface SocialLink {
  label: string;
  href: string;
  handle: string;
  kind: 'github' | 'twitter' | 'linkedin' | 'portfolio' | 'agency' | 'email';
}

export interface SiteConfig {
  osName: string;
  osShortName: string;
  osVersion: string;
  lang: 'id' | 'en';
  htmlLang: string;
  timezone: string;
  title: string;
  tagline: string;
  description: string;
  url: string;
  location: string;
  author: {
    name: string;
    handle: string;
    bio: string;
    email: string;
    avatar: string;
  };
  social: SocialLink[];
  webmaster: {
    google: string;
  };
  analytics: {
    ga4: string;
    goatcounter: string;
  };
  giscus: {
    repo: string;
    repoId: string;
    category: string;
    categoryId: string;
    mapping: string;
    strict: string;
    reactionsEnabled: string;
    emitMetadata: string;
    inputPosition: string;
    lang: string;
  };
  defaultOgImage: string;
  defaultAura: string;
  features: ModuleFeatureFlags;
  categoryAuras: Record<string, CategoryAura>;
  modules: OsModuleDefinition[];
}

export const SITE_CONFIG: SiteConfig = {
  osName: '5LEEPY // AETHER',
  osShortName: 'AETHER',
  osVersion: 'v2.6',
  lang: 'id',
  htmlLang: 'id-ID',
  timezone: 'Asia/Jakarta',
  title: 'Nadir Nahdi',
  tagline: 'Logbook Ngoprek, Homelab, dan AI',
  description:
    'Logbook teknis seputar Windows & WSL, home lab Docker di laptop bekas, dan eksperimen workflow bersama AI coding agent.',
  url: 'https://5leepy.github.io',
  location: 'Surabaya, ID',
  author: {
    name: 'Nadir Nahdi',
    handle: '5leepy',
    bio: 'Homelab tinkerer, AI-assisted builder, and lifelong learner.',
    email: 'n4deer@gmail.com',
    avatar: '/assets/img/avatar.jpg',
  },
  social: [
    {
      label: 'Portfolio',
      href: 'https://nadir.my.id',
      handle: 'nadir.my.id',
      kind: 'portfolio',
    },
    {
      label: 'Nahdi Tech',
      href: 'https://tech.nadir.my.id',
      handle: 'tech.nadir.my.id',
      kind: 'agency',
    },
    {
      label: 'GitHub',
      href: 'https://github.com/5leepy',
      handle: '@5leepy',
      kind: 'github',
    },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/nadirnahdi/',
      handle: 'in/nadirnahdi',
      kind: 'linkedin',
    },
    {
      label: 'Twitter/X',
      href: 'https://twitter.com/nadirnahdi',
      handle: '@nadirnahdi',
      kind: 'twitter',
    },
    {
      label: 'Email',
      href: 'mailto:n4deer@gmail.com',
      handle: 'n4deer@gmail.com',
      kind: 'email',
    },
  ],
  webmaster: {
    google: 'P3Vu0i1-6tdSYEtJ-pq6LwFAZsULU375WTmPJi0KIME',
  },
  analytics: {
    ga4: 'G-NSE633J61V',
    goatcounter: '5leepy',
  },
  giscus: {
    repo: '5leepy/5leepy.github.io',
    repoId: 'R_kgDOPTssUw',
    category: 'General',
    categoryId: 'DIC_kwDOPTssU84CteLQ',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '1',
    emitMetadata: '1',
    inputPosition: 'bottom',
    lang: 'id',
  },
  defaultOgImage: '/assets/img/social-preview-blog.png',
  defaultAura: '#38BDF8',
  features: {
    wakeup: true,
    homelab: true,
    notes: true,
    shell: true,
    giscus: true,
    sound: true,
  },
  categoryAuras: {
    'Windows & WSL': {
      color: '#38BDF8',
      slug: 'windows-wsl',
      label: 'Windows & WSL',
    },
    'Homelab & Self-Hosting': {
      color: '#10B981',
      slug: 'homelab-self-hosting',
      label: 'Homelab & Self-Hosting',
    },
    'Networking & Internet': {
      color: '#818CF8',
      slug: 'networking-internet',
      label: 'Networking & Internet',
    },
    'AI & Workflow': {
      color: '#F59E0B',
      slug: 'ai-workflow',
      label: 'AI & Workflow',
    },
  },
  modules: [
    { id: 'logs', code: '01', labelKey: 'logs', href: '/' },
    { id: 'notes', code: '02', labelKey: 'notes', href: '/notes/', featureKey: 'notes' },
    { id: 'homelab', code: '03', labelKey: 'homelab', href: '/homelab/', featureKey: 'homelab' },
    { id: 'shell', code: '04', labelKey: 'shell', href: '/shell/', featureKey: 'shell' },
    { id: 'about', code: '05', labelKey: 'about', href: '/about/' },
  ],
};

export function getEnabledModules(config: SiteConfig = SITE_CONFIG): OsModuleDefinition[] {
  return config.modules.filter((mod) => {
    if (!mod.featureKey) return true;
    return Boolean(config.features[mod.featureKey]);
  });
}
