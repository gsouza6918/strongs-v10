import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  server: {
    hmr: false,
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-helmet-async',
      'lucide-react',
      'firebase/app',
      'firebase/auth',
      'firebase/database',
      'dompurify',
      'recharts',
      'react-quill-new',
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
