import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'portfolio',
    entrypoint: '@tanstack/react-start/server-entry',
    compatibilityDate: '2026-11-30',
    compatibilityFlags: ['nodejs_compat'],
    env: {
      MICROCMS_API_KEY: bindings.secret(),
      MICROCMS_SERVICE_DOMAIN: bindings.secret(),
      FORM_API_URL: bindings.secret(),
    },
  },
})
