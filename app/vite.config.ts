import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Môi trường xem trước của sandbox dùng host động; cho phép mọi host ở chế độ dev/preview.
  // Bản triển khai chạy trên Cloudflare, không đi qua cấu hình này.
  server: { host: '0.0.0.0', allowedHosts: true },
  preview: { host: '0.0.0.0', allowedHosts: true },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
  },
});
