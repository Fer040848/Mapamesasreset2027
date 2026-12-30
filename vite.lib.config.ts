import { defineConfig } from 'vite';
/** Paquete para páginas sin compilador (como iluminal.art): un módulo, una hoja de estilos y los recursos, en entrega/mapa-mesas/. */
export default defineConfig({
  base: './',
  build: {
    target: 'es2022', outDir: 'entrega/mapa-mesas', emptyOutDir: true, cssCodeSplit: false, chunkSizeWarningLimit: 900,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'mapa-mesas.js', cssFileName: 'mapa-mesas' },
  },
});
