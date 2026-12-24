import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import expressiveCode from 'astro-expressive-code';
import { remarkChirpyPrompts } from './src/plugins/remark-chirpy-prompts.mjs';
import { remarkMermaidBlock } from './src/plugins/remark-mermaid-block.mjs';

export default defineConfig({
  site: 'https://5leepy.github.io',
  trailingSlash: 'always',
  output: 'static',
  integrations: [
    expressiveCode({
      themes: ['github-dark-default', 'github-light-default'],
      themeCssSelector: (theme) =>
        theme.type === 'dark' ? ':root:not([data-theme="light"])' : ':root[data-theme="light"]',
      useDarkModeMediaQuery: false,
      defaultProps: {
        wrap: false,
        showLineNumbers: false,
      },
      styleOverrides: {
        borderRadius: '0.5rem',
        borderColor: 'var(--border-hairline)',
        codeFontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
        codeFontSize: '0.84rem',
        codeLineHeight: '1.65',
        frames: {
          frameBoxShadowCssValue: 'none',
          editorTabBarBackground: 'var(--bg-slab-elevated)',
          terminalTitlebarBackground: 'var(--bg-slab-elevated)',
        },
      },
    }),
    react(),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/design-system/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkChirpyPrompts, remarkMermaidBlock],
  },
});
