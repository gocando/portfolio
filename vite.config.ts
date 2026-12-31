// vite.config.ts
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { createHash } from 'node:crypto'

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

/**
 * Content Security Policy for the production build. GitHub Pages can't send custom headers,
 * so the policy goes in a <meta> tag. Inline scripts are allowed only by their exact SHA-256
 * hash, computed here from the final HTML. Skipped for the dev server and the preview build.
 */
function contentSecurityPolicy(): Plugin {
  return {
    name: 'csp-meta',
    enforce: 'post',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (process.env.VITE_MEMORY_ROUTER) return html
        const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
          (m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`,
        )
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')}`.trim(),
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data:",
          "font-src 'self'",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'self'",
          "form-action 'none'",
          'upgrade-insecure-requests',
        ].join('; ')
        return html.replace(
          /<meta charset="UTF-8" \/>/i,
          (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
        )
      },
    },
  }
}

export default defineConfig({
  base: '/', // <-- important
  plugins: [react(), tailwind(), preloadFonts(), contentSecurityPolicy()],
})
