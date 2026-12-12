import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base: './' agar hasil build tetap jalan di GitHub Pages / subfolder mana pun
// tanpa perlu diatur ulang (aset dirujuk relatif, bukan dari root domain).
export default defineConfig({
    plugins: [react()],
    base: './',
    build: {
        outDir: 'dist',
        sourcemap: false,
        target: 'es2019'
    },
    server: {
        host: '0.0.0.0',
        port: 5173
    }
});
