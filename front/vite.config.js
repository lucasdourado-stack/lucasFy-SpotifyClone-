import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      proxy: {
        '/mock/audio': {
          target: new URL(
            env.VITE_API_URL || env.LUCASFY_API_URL || 'http://127.0.0.1:8000/api',
          ).origin,
          changeOrigin: true,
          rewrite: (path) => path.replace('/mock/audio', '/api/media/seed/audio'),
        },
      },
    },
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.LUCASFY_API_URL': JSON.stringify(env.LUCASFY_API_URL || ''),
    },
  };
});
