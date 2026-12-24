import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Cpu, HardDrive, Network, Server, ArrowUpRight, Layers } from 'lucide-react';
import type { HomelabEdge, HomelabNode } from '../../config/homelab';
import { playMicroTick } from '../../lib/sound';

export interface RelatedPostSummary {
  slug: string;
  title: string;
  date: string;
  category?: string;
}

interface HomelabMapProps {
  nodes: HomelabNode[];
  edges: HomelabEdge[];
  relatedPosts: Record<string, RelatedPostSummary>;
}

interface BeamPath {
  key: string;
  from: string;
  to: string;
  label: string;
  d: string;
  labelX: number;
  labelY: number;
  active: boolean;
}

const STATUS_META: Record<
  HomelabNode['status'],
  { label: string; dotColor: string; badgeClass: string }
> = {
  online: {
    label: 'ONLINE',
    dotColor: 'var(--status-online)',
    badgeClass:
      'border-[var(--status-online-border)] bg-[var(--status-online-bg)] text-[var(--status-online)]',
  },
  native: {
    label: 'NATIVE',
    dotColor: 'var(--accent-primary)',
    badgeClass:
      'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--accent-primary-ink)]',
  },
  container: {
    label: 'DOCKER',
    dotColor: 'var(--status-container)',
    badgeClass:
      'border-[var(--status-container-border)] bg-[var(--status-container-bg)] text-[var(--status-container)]',
  },
};

function NodeIcon({ column, id }: { column: HomelabNode['column']; id: string }) {
  if (id === 'storage') return <HardDrive className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (id === 'ingress' || id === 'tailscale') return <Network className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (column === 'host') return <Cpu className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (column === 'bridge') return <Layers className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <Server className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

export default function HomelabMap({ nodes, edges, relatedPosts }: HomelabMapProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? 'host');
  const [beamPaths, setBeamPaths] = useState<BeamPath[]>([]);
  const [svgSize, setSvgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) ?? nodes[0],
    [nodes, selectedId]
  );

  const columns = useMemo(
    () => [
      { key: 'host' as const, code: '01', title: 'Host & Storage' },
      { key: 'bridge' as const, code: '02', title: 'Network & Ingress' },
      { key: 'service' as const, code: '03', title: 'Docker Stacks' },
    ],
    []
  );

  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>();
    if (!selectedNode) return set;
    set.add(selectedNode.id);
    for (const edge of edges) {
      if (edge.from === selectedNode.id) set.add(edge.to);
      if (edge.to === selectedNode.id) set.add(edge.from);
    }
    return set;
  }, [edges, selectedNode]);

  const computeBeams = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const isDesktop = window.innerWidth >= 768;
    const nextPaths: BeamPath[] = [];

    for (const edge of edges) {
      const fromEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.from}"]`);
      const toEl = container.querySelector<HTMLElement>(`[data-node-id="${edge.to}"]`);
      if (!fromEl || !toEl) continue;

      const r1 = fromEl.getBoundingClientRect();
      const r2 = toEl.getBoundingClientRect();

      let x1: number;
      let y1: number;
      let x2: number;
      let y2: number;
      let d: string;

      if (isDesktop) {
        x1 = r1.right - rect.left;
        y1 = r1.top + r1.height / 2 - rect.top;
        x2 = r2.left - rect.left;
        y2 = r2.top + r2.height / 2 - rect.top;
        const dx = Math.max(40, (x2 - x1) * 0.52);
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + dx).toFixed(1)} ${y1.toFixed(1)}, ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        x1 = r1.left + r1.width / 2 - rect.left;
        y1 = r1.bottom - rect.top;
        x2 = r2.left + r2.width / 2 - rect.left;
        y2 = r2.top - rect.top;
        const dy = Math.max(24, Math.abs(y2 - y1) * 0.45);
        d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }

      const active = edge.from === selectedId || edge.to === selectedId;
      nextPaths.push({
        key: `${edge.from}->${edge.to}`,
        from: edge.from,
        to: edge.to,
        label: edge.label,
        d,
        labelX: (x1 + x2) / 2,
        labelY: (y1 + y2) / 2,
        active,
      });
    }

    setSvgSize({ width: rect.width, height: rect.height });
    setBeamPaths(nextPaths);
  }, [edges, selectedId]);

  useLayoutEffect(() => {
    computeBeams();
  }, [computeBeams]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => computeBeams());
    ro.observe(container);
    window.addEventListener('resize', computeBeams);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeBeams);
    };
  }, [computeBeams]);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    playMicroTick(700, 22);
  };

  const activeEdges = useMemo(
    () => edges.filter((e) => e.from === selectedId || e.to === selectedId),
    [edges, selectedId]
  );

  return (
    <div className="space-y-6">
      {/* Interactive Topology Matrix */}
      <div className="aether-slab-framed p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[var(--border-hairline)]">
          <div className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
            Architecture Topology · Klik node untuk inspeksi
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#38BDF8]" aria-hidden="true" />
              Native
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" aria-hidden="true" />
              Online
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#818CF8]" aria-hidden="true" />
              Docker
            </span>
          </div>
        </div>

        <div ref={containerRef} className="relative">
          {/* Animated SVG Signal Beams */}
          {svgSize.width > 0 && svgSize.height > 0 ? (
            <svg
              aria-hidden="true"
              width={svgSize.width}
              height={svgSize.height}
              viewBox={`0 0 ${svgSize.width} ${svgSize.height}`}
              className="pointer-events-none absolute inset-0 z-0 hidden md:block overflow-visible"
            >
              {beamPaths.map((beam) => (
                <g key={beam.key}>
                  <path
                    d={beam.d}
                    fill="none"
                    stroke={beam.active ? 'var(--accent-primary)' : 'var(--border-hairline)'}
                    strokeWidth={beam.active ? 1.75 : 1}
                    strokeOpacity={beam.active ? 0.35 : 0.65}
                  />
                  <path
                    d={beam.d}
                    fill="none"
                    className="aether-beam"
                    stroke={beam.active ? '#10B981' : 'var(--border-strong)'}
                    strokeWidth={beam.active ? 2.25 : 1.25}
                    strokeOpacity={beam.active ? 0.95 : 0.55}
                    strokeLinecap="round"
                  />
                </g>
              ))}
            </svg>
          ) : null}

          {/* 3-Column Topology Grid (Desktop) / Stacked (Mobile) */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-10 items-start">
            {columns.map((col, colIdx) => {
              const colNodes = nodes.filter((n) => n.column === col.key);
              return (
                <div key={col.key} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                      {col.code} // {col.title}
                    </span>
                    {colIdx < columns.length - 1 ? (
                      <span className="md:hidden font-mono text-[10px] text-[var(--text-muted)]">↓</span>
                    ) : null}
                  </div>

                  <div className="space-y-3">
                    {colNodes.map((node) => {
                      const isSelected = node.id === selectedId;
                      const isConnected = connectedNodeIds.has(node.id);
                      const status = STATUS_META[node.status];
                      return (
                        <button
                          key={node.id}
                          type="button"
                          data-node-id={node.id}
                          aria-pressed={isSelected}
                          onClick={() => handleSelect(node.id)}
                          className={`w-full text-left p-3.5 rounded-md border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--bg-slab-elevated)] border-[#10B981] shadow-[0_0_0_1px_rgba(16,185,129,0.28)]'
                              : isConnected
                                ? 'bg-[var(--bg-slab)] border-[var(--border-strong)] hover:border-[var(--accent-primary)]'
                                : 'bg-[var(--bg-canvas)]/80 border-[var(--border-hairline)] opacity-85 hover:opacity-100 hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="p-1.5 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
                                style={isSelected ? { borderColor: '#10B981', color: '#10B981' } : undefined}
                              >
                                <NodeIcon column={node.column} id={node.id} />
                              </span>
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                  {node.name}
                                </div>
                                <div className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                                  {node.subtitle}
                                </div>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-mono text-[10px] tracking-wider ${status.badgeClass}`}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: status.dotColor }}
                                aria-hidden="true"
                              />
                              {status.label}
                            </span>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                            <span>{node.group}</span>
                            {node.port ? (
                              <span className="text-[var(--accent-primary-ink)]">{node.port}</span>
                            ) : (
                              <span>node://{node.id}</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Node Inspector Panel */}
      {selectedNode ? (
        <section
          aria-live="polite"
          aria-label={`Inspektor node ${selectedNode.name}`}
          className="aether-slab p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="text-[var(--status-online)] uppercase tracking-wider">{selectedNode.group}</span>
                {selectedNode.port ? (
                  <>
                    <span className="text-[var(--border-strong)]">/</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-slab-elevated)] border border-[var(--border-hairline)] text-[var(--accent-primary-ink)]">
                      PORT {selectedNode.port}
                    </span>
                  </>
                ) : null}
                <span className="text-[var(--border-strong)]">/</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] ${STATUS_META[selectedNode.status].badgeClass}`}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: STATUS_META[selectedNode.status].dotColor }}
                    aria-hidden="true"
                  />
                  {STATUS_META[selectedNode.status].label}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {selectedNode.name}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                {selectedNode.description}
              </p>
            </div>

            {selectedNode.url ? (
              <a
                href={selectedNode.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-slab-elevated)] text-xs font-mono text-[var(--text-primary)] hover:border-[var(--status-online)] hover:text-[var(--status-online)] transition-colors"
              >
                <span>Upstream Docs</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Operational Details + Signal Connections */}
            <div className="space-y-4">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                  Konfigurasi &amp; Catatan Operasional
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                  {selectedNode.details.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="font-mono text-[var(--status-online)] mt-0.5" aria-hidden="true">
                        ›
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {activeEdges.length > 0 ? (
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                    Jalur Sinyal Terhubung
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {activeEdges.map((edge) => {
                      const peerId = edge.from === selectedNode.id ? edge.to : edge.from;
                      const peer = nodes.find((n) => n.id === peerId);
                      const direction = edge.from === selectedNode.id ? '→' : '←';
                      return (
                        <button
                          key={`${edge.from}-${edge.to}`}
                          type="button"
                          onClick={() => handleSelect(peerId)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-mono text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                        >
                          <span className="text-[var(--status-online)]">{direction}</span>
                          <span>{peer?.name ?? peerId}</span>
                          <span className="text-[var(--text-muted)]">({edge.label})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Related Logbook Posts */}
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-2">
                Logbook Terkait
              </h3>
              {selectedNode.relatedPostSlugs.length > 0 ? (
                <div className="space-y-2">
                  {selectedNode.relatedPostSlugs.map((slug) => {
                    const post = relatedPosts[slug];
                    return (
                      <a
                        key={slug}
                        href={`/posts/${slug}/`}
                        className="group block p-3 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--status-online)] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--status-online)] transition-colors">
                            {post ? post.title : slug}
                          </span>
                          <ArrowUpRight
                            className="w-4 h-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--status-online)] transition-colors"
                            aria-hidden="true"
                          />
                        </div>
                        {post ? (
                          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                            <span>{post.date}</span>
                            {post.category ? (
                              <>
                                <span>·</span>
                                <span>{post.category}</span>
                              </>
                            ) : null}
                          </div>
                        ) : null}
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs font-mono text-[var(--text-muted)]">
                  Belum ada logbook terkait node ini.
                </p>
              )}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
