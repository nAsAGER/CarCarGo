import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: env.VITE_BASE_URL_TRIP_CARD,
          changeOrigin: true,
          secure: false,
        },
        '/socket.io': {
          target: env.VITE_BASE_URL_TRIP_CARD,
          changeOrigin: true,
          secure: false,
          ws: true
        }
      }
    },
    resolve: {
      alias: {
        'socket.io-client': 'socket.io-client/dist/socket.io.js'
      }
    },  
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.jsx'],
      css: false,
      deps: {
        inline: ['react', 'react-dom', 'react-router-dom']
      }
    }
  }
})