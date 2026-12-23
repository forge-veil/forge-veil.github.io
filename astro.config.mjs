// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeExternalLinks from 'rehype-external-links';

export default defineConfig({
  site: 'https://vatsalbakshi.com',
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: 'local-resume-preview',
        apply: 'serve',
        configureServer(server) {
          // Preview a private draft at the normal PDF URL without copying it into public/.
          const { RESUME_PREVIEW_PDF } = loadEnv(server.config.mode, server.config.envDir, 'RESUME_');
          if (!RESUME_PREVIEW_PDF) return;
          server.middlewares.use((req, _res, next) => {
            if (req.url?.split('?')[0] === '/vatsal-bakshi-resume.pdf') {
              req.url = RESUME_PREVIEW_PDF;
            }
            next();
          });
        },
      },
    ],
    build: {
      modulePreload: {
        polyfill: true,
        resolveDependencies: (_url, deps) =>
          deps.filter(dep => !dep.includes('three')),
      },
    },
  },
  // Astro 7 defaults to the Satteri processor, which ignores remark/rehype
  // plugins. Use unified so remark-math and KaTeX run; MDX inherits these.
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'], properties: { className: ['external-link'] } }],
      ],
    }),
  },
  integrations: [
    sitemap(),
    mdx(),
  ],
});
