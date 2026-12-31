import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Só o que o aplicativo usa: nenhum script de fora roda, mesmo que alguém consiga injetar um. */
const POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob: https:",
  "connect-src 'self' data: blob: https://images.unsplash.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ');

// Fica fora do modo de desenvolvimento, que precisa de scripts embutidos na página
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: POLICY }, injectTo: 'head-prepend' },
    { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
  ],
});

export default defineConfig({
  plugins: [react(), contentSecurityPolicy()],
  server: {
    port: 4000,
    strictPort: true,
  },
});
