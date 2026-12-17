import { defineConfig } from 'vite'
import { page } from './src/render'
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.endsWith('/three/build/three.module.js')) return 'three-renderer'
          if (id.includes('/three/examples/jsm/')) return 'three-gltf'
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5196,
    strictPort: true,
    fs: {
      deny: [
        '.env',
        '.env.*',
        '*.{crt,pem}',
        '**/.git/**',
        '**/reports/**',
        '**/qa/**',
        '**/screenshots/**',
        '**/photos/Photo_*.jpg',
        '**/audio/*.mp3.original',
      ],
    },
  },
  preview: { host: '127.0.0.1', port: 4196, strictPort: true },
  plugins: [
    {
      name: 'static-letter',
      transformIndexHtml: {
        order: 'pre',
        handler(source) {
          return source.replace('<!--LOVE-->', page())
        },
      },
    },
  ],
})
