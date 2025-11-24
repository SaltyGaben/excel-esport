import { dark } from "@clerk/themes";
import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@nuxt/ui', 'convex-nuxt', '@clerk/nuxt'],
  css: ['~/assets/css/main.css'],
  convex: {
    url: process.env.CONVEX_URL
  },
  clerk: {
    appearance: {
      baseTheme: dark,
    },
  },
  devtools: { enabled: true }
})