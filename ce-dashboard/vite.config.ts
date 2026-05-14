import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/proxy': {
        target: 'https://cartelempire.online',
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URL(path, 'http://localhost');
          const endpoint = url.searchParams.get('endpoint');
          const newPath = '/api/' + (endpoint || '').replace(/^\//, '');
          const newParams = new URLSearchParams(url.searchParams);
          newParams.delete('endpoint');
          return newPath + '?' + newParams.toString();
        }
      }
    }
  }
})
