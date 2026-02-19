import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Browser polyfills for Node.js core modules used by algosdk, @perawallet/connect
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      stream: 'stream-browserify',
      crypto: 'crypto-browserify',
      buffer: 'buffer',
      util: 'util',
      events: 'events',
      assert: 'assert',
      os: 'os-browserify/browser',
      path: 'path-browserify',
      process: 'process/browser',
      vm: 'vm-browserify',
    },
  },

  define: {
    global: 'globalThis',
    'process.env': '{}',
    'process.browser': 'true',
  },

  optimizeDeps: {
    include: ['buffer', 'process', 'util', 'events', 'stream-browserify'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },

  build: {
    outDir: 'dist',
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          crypto: ['algosdk', '@algorandfoundation/algokit-utils', '@perawallet/connect'],
        },
      },
      onwarn(warning) {
        if (warning.code === 'CIRCULAR_DEPENDENCY') return
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return
        console.warn(warning.message)
      },
    },
    chunkSizeWarningLimit: 1500,
  },
})
