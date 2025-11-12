import { defineConfig } from 'tsup'

export default defineConfig({
  // Entry points
  entry: {
    index: 'src/index.ts',
  },

  // Output formats: CommonJS and ESM
  format: ['cjs', 'esm'],

  // Generate TypeScript declarations
  dts: true,

  // Code splitting and tree-shaking
  splitting: false,
  treeshake: true,

  // Clean dist before build
  clean: true,

  // Source maps for debugging
  sourcemap: true,

  // Minification
  minify: true,

  // Mark external dependencies (don't bundle)
  external: ['react', 'react-dom'],

  // Shims for compatibility
  shims: true,

  // Additional esbuild options
  esbuildOptions(options) {
    options.loader = {
      '.css': 'css',
      '.svg': 'file',
    }
  },

  // Watch mode for development
  watch: process.env.WATCH === 'true',
})
