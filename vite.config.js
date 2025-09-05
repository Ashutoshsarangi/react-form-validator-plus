import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  
  build: {
    lib: {
      // Entry point for the library
      entry: resolve(__dirname, 'src/index.js'),
      name: 'ReactFormValidatorPlus',
      // File name for output files
      fileName: (format) => `index.${format}.js`,
      // Supported formats
      formats: ['es', 'cjs', 'umd']
    },
    
    rollupOptions: {
      // Make sure to externalize deps that shouldn't be bundled
      // into your library
      external: ['react', 'react-dom'],
      output: {
        // Global variables for UMD build
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    },
    
    // Generate source maps
    sourcemap: true,
    
    // Target modern browsers for ES modules, but ensure compatibility
    target: 'es2015',
    
    // Minify the output
    minify: 'terser',
    
    // Output directory
    outDir: 'dist',
    
    // Clean output directory before build
    emptyOutDir: true
  },
  
  // Configure for development
  server: {
    port: 3001,
    open: true
  },
  
  // Resolve configuration
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  
  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom']
  },
  
  // Define environment variables
  define: {
    __LIB_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0')
  }
});
