import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  define: {
    'process.env': {},
    'process': {},
    'global': 'globalThis',
    // Remove console logs in production for security
    'import.meta.env.VITE_REMOVE_LOGS': process.env.NODE_ENV === 'production',
  },
  
  optimizeDeps: {
    include: ['axios', 'react-hot-toast', 'dompurify', 'xss'],
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
  
  server: {
    port: 5173,
    host: true,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
        // Add timeout to prevent hanging requests
        timeout: 30000,
        // Configure proxy for WebSocket if needed
        ws: true,
      },
    },
    // Security headers for development server
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
  
  build: {
    outDir: 'dist',
    // Disable source maps in production for security
    sourcemap: process.env.NODE_ENV !== 'production',
    // Enable minification
    minify: 'terser',
    // Terser options for better security and performance
    terserOptions: {
      compress: {
        // Remove console logs in production
        drop_console: process.env.NODE_ENV === 'production',
        drop_debugger: process.env.NODE_ENV === 'production',
        pure_funcs: process.env.NODE_ENV === 'production' ? ['console.log', 'console.info', 'console.debug'] : [],
      },
      mangle: {
        // Mangle property names for better obfuscation
        properties: {
          regex: /^_/,
        },
      },
      format: {
        comments: false, // Remove comments in production
      },
    },
    // Rollup options for better chunk splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for better loading
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['lucide-react'],
          'api-vendor': ['axios'],
          'utils-vendor': ['react-hot-toast', 'dompurify', 'xss'],
        },
        // Generate chunk names
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/css/[name]-[hash].[ext]',
      },
    },
    // Target modern browsers
    target: 'es2020',
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Set chunk size warning limit
    chunkSizeWarningLimit: 1000,
  },
  
  // Preview server configuration
  preview: {
    port: 4173,
    host: true,
    strictPort: true,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
  
  // ESBuild configuration
  esbuild: {
    // Drop console logs in production
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
    // Target modern browsers
    target: 'es2020',
  },
  
  // Resolve configuration
  resolve: {
    alias: {
      // Add aliases for cleaner imports
      '@': '/src',
      '@components': '/src/components',
      '@services': '/src/services',
      '@utils': '/src/utils',
      '@context': '/src/context',
      '@hooks': '/src/hooks',
    },
  },
  
  // CSS configuration
  css: {
    devSourcemap: process.env.NODE_ENV !== 'production',
    modules: {
      // CSS modules configuration
      localsConvention: 'camelCase',
      generateScopedName: process.env.NODE_ENV === 'production' 
        ? '[hash:base64:8]' 
        : '[name]__[local]__[hash:base64:5]',
    },
  },
})