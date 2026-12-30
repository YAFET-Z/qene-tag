import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

const CRITICAL_CSS = [
  '*,*::before,*::after{box-sizing:border-box}',
  'html,body{margin:0}',
  ':root{--paper-light:#F6F5F2;--paper-dark:#191714;--ink-light:#141414;--ink-dark:#F2EBE0;--muted-light:#5C5954;--muted-dark:#BEB4A6;--line-light:#D6D1C7;--line-dark:#4B443C;--clay-light:#A43820;--clay-dark:#E08A6D;--color-paper:var(--paper-light);--color-ink:var(--ink-light);--color-muted:var(--muted-light);--color-line:var(--line-light);--color-clay:var(--clay-light);--font-sans:"IBM Plex Sans","Noto Sans Ethiopic",sans-serif;--font-display:"Instrument Serif","Noto Serif Ethiopic",serif;color-scheme:light dark}',
  '@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){--color-paper:var(--paper-dark);--color-ink:var(--ink-dark);--color-muted:var(--muted-dark);--color-line:var(--line-dark);--color-clay:var(--clay-dark)}}',
  'html[data-theme="dark"]{color-scheme:dark;--color-paper:var(--paper-dark);--color-ink:var(--ink-dark);--color-muted:var(--muted-dark);--color-line:var(--line-dark);--color-clay:var(--clay-dark)}',
  'html[data-theme="light"]{color-scheme:light}',
  '@supports(color:light-dark(white,black)){:root{--color-paper:light-dark(var(--paper-light),var(--paper-dark));--color-ink:light-dark(var(--ink-light),var(--ink-dark));--color-muted:light-dark(var(--muted-light),var(--muted-dark));--color-line:light-dark(var(--line-light),var(--line-dark));--color-clay:light-dark(var(--clay-light),var(--clay-dark))}}',
  'body{background:var(--color-paper);color:var(--color-ink);font-family:var(--font-sans);font-variant-numeric:tabular-nums;font-size-adjust:from-font;-webkit-font-smoothing:antialiased}',
  '.font-display{font-family:var(--font-display);font-size-adjust:from-font}',
  '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border-width:0}',
  '.hidden{display:none}',
  '.bg-paper{background-color:var(--color-paper)}.text-ink{color:var(--color-ink)}.text-clay{color:var(--color-clay)}.text-muted{color:var(--color-muted)}',
  '.artifact-view{position:fixed;inset:0;width:100%;height:100dvh;overflow-y:auto;overflow-x:hidden;color:#FAF7F2;background-color:#3F1E08}',
  '@media(max-width:767px){.artifact-topbar[data-mobile-hidden="true"]{transform:translateY(-100%);opacity:0;visibility:hidden;pointer-events:none}}',
  '.artifact-intro{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:var(--color-paper);color:var(--color-ink)}',
  '.artifact-intro.is-exiting{animation:artifact-curtain 700ms cubic-bezier(.77,0,.175,1) both}',
  '.artifact-intro-plaque{padding:0;background:transparent;border:none}',
  '.artifact-intro-stack{position:relative;width:170px}',
  '.artifact-intro-logo{display:block;width:170px;height:170px;aspect-ratio:1;object-fit:contain}',
  '.artifact-logo-ghost{opacity:.14}.artifact-logo-fill{position:absolute;inset:0}',
  '.artifact-intro-status{position:absolute;left:32px;bottom:36px;width:min(48%,23rem);font-size:11px;letter-spacing:.14em;text-align:left;text-transform:uppercase;color:var(--color-muted);animation:artifact-rise 280ms cubic-bezier(.22,1,.36,1) both}',
  '.artifact-intro-percentage{position:absolute;right:32px;bottom:32px;color:var(--color-muted);font-family:var(--font-display);font-size:clamp(56px,9vw,96px);font-variant-numeric:tabular-nums;line-height:.85;letter-spacing:-.035em}',
  '.artifact-intro-bar{position:absolute;bottom:0;left:0;width:100%;height:1px;background:var(--color-line)}',
  '.artifact-intro-bar>span{display:block;height:100%;background:var(--color-clay)}',
  '@keyframes artifact-curtain{to{transform:translateY(-100%)}}',
  '@keyframes artifact-rise{from{transform:translateY(.65rem);opacity:0}}',
].join('')

function qinePerformanceHtml(): Plugin {
  return {
    name: 'qine-performance-html',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        let out = html
        const bundleEntries = Object.values(ctx.bundle ?? {})
        const lightLogo = bundleEntries.find(
          item => item.type === 'asset' && /^assets\/ette-logo-(?!dark-)[^.]+\.png$/.test(item.fileName),
        )
        const darkLogo = bundleEntries.find(
          item => item.type === 'asset' && /^assets\/ette-logo-dark-[^.]+\.png$/.test(item.fileName),
        )

        const preloads: string[] = []
        if (lightLogo) {
          preloads.push(
            `<link rel="preload" as="image" href="/${lightLogo.fileName}" fetchpriority="high" media="(prefers-color-scheme: light)" />`,
          )
        }
        if (darkLogo) {
          preloads.push(
            `<link rel="preload" as="image" href="/${darkLogo.fileName}" fetchpriority="high" media="(prefers-color-scheme: dark)" />`,
          )
        }

        // Convert Vite's emitted stylesheet to non-render-blocking while keeping a noscript fallback.
        out = out.replace(
          /<link rel="stylesheet"([^>]*)href="([^"]+\.css)"([^>]*)>/g,
          (_match, before, href, after) =>
            `<link rel="preload" as="style"${before}href="${href}"${after} onload="this.onload=null;this.rel='stylesheet'">\n    <noscript><link rel="stylesheet"${before}href="${href}"${after}></noscript>`,
        )

        // Inline critical above-the-fold styles and preload hero images early in <head> before module scripts.
        const headInject = `${preloads.join('\n    ')}\n    <style>${CRITICAL_CSS}</style>`
        const moduleScriptIdx = out.indexOf('<script type="module"')
        if (moduleScriptIdx !== -1) {
          out = `${out.slice(0, moduleScriptIdx)}${headInject}\n    ${out.slice(moduleScriptIdx)}`
        } else {
          out = out.replace('</head>', `    ${headInject}\n  </head>`)
        }

        return out
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), qinePerformanceHtml()],
  assetsInclude: ['**/*.glb'],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 35,
            },
            {
              name: 'three-core',
              test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.core/,
              priority: 30,
            },
            {
              name: 'three-renderer',
              test: /[\\/]node_modules[\\/]three[\\/]build[\\/]three\.module/,
              priority: 25,
            },
            {
              name: 'three-loaders',
              test: /[\\/]node_modules[\\/]three[\\/]examples[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  server: {
    port: Number(process.env.PORT) || 5173,
  },
  preview: {
    port: Number(process.env.PORT) || 4173,
  },
})
