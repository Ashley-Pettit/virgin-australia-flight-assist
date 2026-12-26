import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import paths from 'vite-tsconfig-paths';
import { kit } from './kit/vite';
import { start } from './start';

export default defineConfig({
  css: { transformer: 'lightningcss' },
  resolve: { alias: { '@': `${process.cwd()}/src` }, dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', '@tanstack/react-query', '@tanstack/query-core'] },
  plugins: [tailwindcss(), paths({ projects: ['./tsconfig.json'] }), tanstackStart({ server: { entry: 'server' }, ...start }), react(), kit()],
});
