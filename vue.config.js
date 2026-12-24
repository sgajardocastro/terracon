const { defineConfig } = require('@vue/cli-service')

function resolvePublicPath() {
  if (process.env.NODE_ENV === 'development') {
    return '/'
  }
  const rawBaseUrl = process.env.VUE_APP_BASE_URL || process.env.VITE_APP_BASE_URL || '/'

  try {
    const parsedUrl = new URL(rawBaseUrl)
    const path = parsedUrl.pathname || '/'
    return path.endsWith('/') ? path : `${path}/`
  } catch (error) {
    const normalized = rawBaseUrl.startsWith('/') ? rawBaseUrl : `/${rawBaseUrl}`
    return normalized.endsWith('/') ? normalized : `${normalized}/`
  }
}

const publicPath = resolvePublicPath()

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath,

  /* ==========================
   * DEV SERVER (FIX ResizeObserver)
   * ========================== */
  devServer: {
    client: {
      overlay: {
        warnings: false,
        runtimeErrors: (error) => {
          const msg = String(error?.message || '')
          if (msg.includes('ResizeObserver') || msg.includes('undelivered notifications')) {
            return false
          }
          return true
        }
      }
    }
  },

  /* ==========================
   * PWA CONFIG
   * ========================== */
  pwa: {
    name: 'LeanSurvey Terracon',
    themeColor: '#2A3C67',
    msTileColor: '#000000',

    // Sigue usando GenerateSW
    workboxPluginMode: 'GenerateSW',
    workboxOptions: {
      skipWaiting: true,
      clientsClaim: true,

      // Asegura que las rutas SPA sigan funcionando offline
      navigateFallback: `${publicPath}index.html`,

      // 👇 MAGIA OFFLINE
      runtimeCaching: [
        // 1) API principal (GET) -> NetworkFirst
        {
          urlPattern: /^https:\/\/servidor\.leanglobal\.cl\/lean-services\/api\/.*$/i,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-lean-cache',
            networkTimeoutSeconds: 10,
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },

        // 2) Imágenes
        {
          urlPattern: /^https:\/\/servidor\.leanglobal\.cl\/storage\/.*$/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'imagenes-lean-cache',
            expiration: {
              maxEntries: 100,
              maxAgeSeconds: 30 * 24 * 60 * 60,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },

        // 3) Fuentes Google
        {
          urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'fonts-cache',
            expiration: {
              maxEntries: 20,
              maxAgeSeconds: 365 * 24 * 60 * 60,
            },
            cacheableResponse: {
              statuses: [0, 200],
            },
          },
        },
      ],
    },
  },
})
