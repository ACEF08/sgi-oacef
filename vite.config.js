import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@assets': path.resolve(__dirname, './src/assets'),
      },
    },
    esbuild: {
      // Suprime warnings de MUI X Pro en dev (mockea licencia como válida)
      define: mode === 'development' ? {
        'process.env.MUI_X_LICENSE_KEY': JSON.stringify('dev-trial-mock'), // Mock para dev
      } : {},
    },
    server: {
      hmr: {
        overlay: false, // Desactiva overlay de errores para menos interrupciones en dev
      },
    },
    build: {
      // Optimizaciones para prod (minify, etc.)
      sourcemap: false,
    },
    // Define modo para entornos (dev/prod)
    define: {
      'process.env.API_URL': JSON.stringify(env.API_URL),
      global: 'globalThis',
    },
  };
});

// Este comentario es para forzar el reinicio del servidor de Vite y limpiar la caché.
// Borra node_modules/.vite si persisten issues: rm -rf node_modules/.vite
