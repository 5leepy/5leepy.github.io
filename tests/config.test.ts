import { describe, it, expect } from 'vitest';
import { SITE_CONFIG, getEnabledModules } from '../src/config/site';
import { HOMELAB_CONFIG } from '../src/config/homelab';
import { getLabels } from '../src/config/labels';

describe('SITE_CONFIG & feature flags', () => {
  it('preserves legacy site metadata, analytics, and Giscus IDs', () => {
    expect(SITE_CONFIG.url).toBe('https://blog.nadir.my.id');
    expect(SITE_CONFIG.giscus.repo).toBe('5leepy/5leepy.github.io');
    expect(SITE_CONFIG.giscus.repoId).toBe('R_kgDOPTssUw');
    expect(SITE_CONFIG.giscus.category).toBe('General');
    expect(SITE_CONFIG.giscus.categoryId).toBe('DIC_kwDOPTssU84CteLQ');
    expect(SITE_CONFIG.analytics.ga4).toBe('G-NSE633J61V');
    expect(SITE_CONFIG.analytics.goatcounter).toBe('5leepy');
    expect(SITE_CONFIG.webmaster.google).toBe('P3Vu0i1-6tdSYEtJ-pq6LwFAZsULU375WTmPJi0KIME');
  });

  it('omits disabled modules cleanly when feature flags are false', () => {
    const customConfig = {
      ...SITE_CONFIG,
      features: {
        ...SITE_CONFIG.features,
        homelab: false,
        shell: false,
      },
    };
    const enabled = getEnabledModules(customConfig).map((m) => m.id);
    expect(enabled).toContain('logs');
    expect(enabled).toContain('notes');
    expect(enabled).toContain('about');
    expect(enabled).not.toContain('homelab');
    expect(enabled).not.toContain('shell');
  });

  it('defines all four category auras', () => {
    expect(SITE_CONFIG.categoryAuras['Windows & WSL']?.color).toBe('#38BDF8');
    expect(SITE_CONFIG.categoryAuras['Homelab & Self-Hosting']?.color).toBe('#10B981');
    expect(SITE_CONFIG.categoryAuras['Networking & Internet']?.color).toBe('#818CF8');
    expect(SITE_CONFIG.categoryAuras['AI & Workflow']?.color).toBe('#F59E0B');
  });

  it('provides valid homelab topology edges referencing known nodes', () => {
    const nodeIds = new Set(HOMELAB_CONFIG.nodes.map((n) => n.id));
    for (const edge of HOMELAB_CONFIG.edges) {
      expect(nodeIds.has(edge.from)).toBe(true);
      expect(nodeIds.has(edge.to)).toBe(true);
    }
  });

  it('returns Indonesian and English label bundles', () => {
    expect(getLabels('id').modules.logs).toBe('LOGS');
    expect(getLabels('en').controlCenter.reboot).toBe('Reboot OS');
  });
});
