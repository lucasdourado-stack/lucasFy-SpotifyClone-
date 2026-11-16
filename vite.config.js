import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'LUCASFY_API_URL');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'import.meta.env.LUCASFY_API_URL': JSON.stringify(env.LUCASFY_API_URL || ''),
    },
  };
});
