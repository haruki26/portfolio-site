import { fileURLToPath, URL } from 'node:url'
import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const htmlDomParserServer = 'html-dom-parser/lib/server/html-to-dom'

const config = defineConfig({
  resolve: {
    alias: [
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url)),
      },
    ],
    tsconfigPaths: true,
  },
  environments: {
    ssr: {
      optimizeDeps: {
        include: ['html-react-parser'],
        rolldownOptions: {
          plugins: [
            {
              name: 'html-dom-parser-server:optimize-deps',
              resolveId(source, importer) {
                if (source !== 'html-dom-parser') return null

                // The prebundler bypasses Vite's resolve hook. Use the ESM export
                // here because the server CJS export lacks an __esModule marker.
                return this.resolve(htmlDomParserServer, importer, {
                  kind: 'import-statement',
                  skipSelf: true,
                })
              },
            },
          ],
        },
      },
    },
  },
  plugins: [
    devtools(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    {
      name: 'html-dom-parser-server',
      enforce: 'pre',
      resolveId(source, importer) {
        if (source !== 'html-dom-parser' || this.environment.name !== 'ssr') {
          return null
        }

        // The Worker's browser condition selects a parser that requires a DOM.
        return this.resolve(htmlDomParserServer, importer, { skipSelf: true })
      },
    },
    // this is the plugin that enables path aliases
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
      },
      sitemap: {
        enabled: true,
        host: 'https://about.yosei-82s.fun',
      },
    }),
    viteReact(),
  ],
})

export default config
