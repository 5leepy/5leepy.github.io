import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE_CONFIG } from '../../config/site';
import {
  formatLogDate,
  getCategoryAura,
  getPostSlug,
  getPublishedPosts,
} from '../../lib/posts';

interface OgCardProps {
  title: string;
  description: string;
  category: string;
  auraColor: string;
  dateLabel: string;
  pathLabel: string;
}

let cachedFonts:
  | Array<{
      name: string;
      data: Buffer;
      weight: 400 | 700;
      style: 'normal';
    }>
  | null = null;

function loadFonts() {
  if (cachedFonts) return cachedFonts;

  const root = process.cwd();
  const readFont = (relPath: string) =>
    fs.readFileSync(path.resolve(root, relPath));

  cachedFonts = [
    {
      name: 'Plus Jakarta Sans',
      data: readFont(
        'node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff'
      ),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Plus Jakarta Sans',
      data: readFont(
        'node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff'
      ),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'JetBrains Mono',
      data: readFont(
        'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff'
      ),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'JetBrains Mono',
      data: readFont(
        'node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff'
      ),
      weight: 700,
      style: 'normal',
    },
  ];

  return cachedFonts;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function formatFooterUrl(host: string, pathLabel: string, maxLen = 46): string {
  const full = `${host}${pathLabel}`;
  if (full.length <= maxLen) return full;
  return `${full.slice(0, maxLen - 1)}…`;
}

function buildOgTree(props: OgCardProps): Parameters<typeof satori>[0] {
  const titleFontSize =
    props.title.length > 72 ? 40 : props.title.length > 48 ? 46 : 52;
  const host = SITE_CONFIG.url.replace(/^https?:\/\//, '');
  const footerUrl = formatFooterUrl(host, props.pathLabel, 44);

  return {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        width: '1200px',
        height: '630px',
        boxSizing: 'border-box',
        backgroundColor: '#090C12',
        padding: '44px',
        fontFamily: 'Plus Jakarta Sans',
        color: '#E8EDF5',
      },
      children: {
        type: 'div',
        props: {
          style: {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            backgroundColor: '#111622',
            border: '1px solid #232E42',
            borderRadius: '10px',
            overflow: 'hidden',
          },
          children: [
            // Top Category Aura Bar
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  width: '100%',
                  height: '6px',
                  backgroundColor: props.auraColor,
                },
              },
            },

            // Main Slab Content
            {
              type: 'div',
              props: {
                style: {
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flex: 1,
                  padding: '42px 50px 38px 50px',
                },
                children: [
                  // Header Row: OS Name + Category Pill
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '14px',
                              fontFamily: 'JetBrains Mono',
                              fontSize: '18px',
                              fontWeight: 700,
                              letterSpacing: '0.12em',
                              color: '#E8EDF5',
                            },
                            children: [
                              {
                                type: 'div',
                                props: {
                                  style: {
                                    display: 'flex',
                                    width: '12px',
                                    height: '12px',
                                    backgroundColor: props.auraColor,
                                    transform: 'rotate(45deg)',
                                  },
                                },
                              },
                              {
                                type: 'span',
                                props: {
                                  children: SITE_CONFIG.osName,
                                },
                              },
                            ],
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '7px 14px',
                              borderRadius: '6px',
                              border: '1px solid #31405B',
                              backgroundColor: '#182030',
                              fontFamily: 'JetBrains Mono',
                              fontSize: '16px',
                              fontWeight: 700,
                              color: props.auraColor,
                            },
                            children: props.category.toUpperCase(),
                          },
                        },
                      ],
                    },
                  },

                  // Center: Title + Description
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '18px',
                        marginTop: '12px',
                        marginBottom: '12px',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              fontSize: `${titleFontSize}px`,
                              fontWeight: 700,
                              lineHeight: 1.18,
                              letterSpacing: '-0.025em',
                              color: '#E8EDF5',
                            },
                            children: props.title,
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              fontSize: '23px',
                              fontWeight: 400,
                              lineHeight: 1.45,
                              color: '#9BA8BD',
                            },
                            children: truncateText(props.description, 145),
                          },
                        },
                      ],
                    },
                  },

                  // Footer Row: Author & URL
                  {
                    type: 'div',
                    props: {
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        gap: '20px',
                        paddingTop: '20px',
                        borderTop: '1px solid #232E42',
                        fontFamily: 'JetBrains Mono',
                        fontSize: '15px',
                        color: '#7C8CA6',
                      },
                      children: [
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              flexShrink: 0,
                              color: '#E8EDF5',
                            },
                            children: [
                              {
                                type: 'span',
                                props: {
                                  children: `${SITE_CONFIG.author.name} (@${SITE_CONFIG.author.handle})`,
                                },
                              },
                              {
                                type: 'span',
                                props: {
                                  style: { color: '#31405B' },
                                  children: '·',
                                },
                              },
                              {
                                type: 'span',
                                props: {
                                  style: { color: '#7C8CA6' },
                                  children: props.dateLabel,
                                },
                              },
                            ],
                          },
                        },
                        {
                          type: 'div',
                          props: {
                            style: {
                              display: 'flex',
                              color: props.auraColor,
                            },
                            children: footerUrl,
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    },
  } as Parameters<typeof satori>[0];
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPublishedPosts();

  const postPaths = posts.map((post) => {
    const slug = getPostSlug(post.id);
    const category = post.data.categories[0] ?? 'Logbook';
    return {
      params: { slug },
      props: {
        title: post.data.title,
        description: post.data.description,
        category,
        auraColor: getCategoryAura(category),
        dateLabel: formatLogDate(post.data.date, 'iso'),
        pathLabel: `/posts/${slug}/`,
      } satisfies OgCardProps,
    };
  });

  return [
    ...postPaths,
    {
      params: { slug: 'default' },
      props: {
        title: `${SITE_CONFIG.title} · ${SITE_CONFIG.tagline}`,
        description: SITE_CONFIG.description,
        category: 'Logbook',
        auraColor: SITE_CONFIG.defaultAura,
        dateLabel: SITE_CONFIG.osVersion,
        pathLabel: '/',
      } satisfies OgCardProps,
    },
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const card = props as OgCardProps;
  const svg = await satori(buildOgTree(card), {
    width: 1200,
    height: 630,
    fonts: loadFonts(),
  });

  const png = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
