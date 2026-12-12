// vite.config.ts
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

/** Preload the fonts used above the fold so headings don't wait for the CSS to be parsed. */
function preloadFonts(): Plugin {
  const wanted = [/barlow-condensed-latin-700-normal/, /barlow-condensed-latin-600-normal/, /inter-latin-400-normal/, /jetbrains-mono-latin-400-normal/]
  return {
    name: 'preload-fonts',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const fonts = Object.keys(ctx.bundle).filter((f) => f.endsWith('.woff2') && wanted.some((w) => w.test(f)))
        const base = ctx.server ? '/' : (ctx.bundle && (globalThis as { __viteBase?: string }).__viteBase) || '/'
        const tags = fonts
          .map((f) => `<link rel="preload" href="${base}${f}" as="font" type="font/woff2" crossorigin>`)
          .join('\n    ')
        return html.replace('</head>', `    ${tags}\n  </head>`)
      },
    },
    configResolved(c) {
      ;(globalThis as { __viteBase?: string }).__viteBase = c.base
    },
  }
}

export default defineConfig({
  base: '/', // <-- important
  plugins: [react(), tailwind(), preloadFonts()],
})
