import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/preparo.ts'],
    env: { TZ: 'America/Sao_Paulo' },
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      // Só onde há lógica: as telas são cobertas pelos testes de ponta a ponta
      include: ['src/services/**', 'src/utils/**', 'src/context/**'],
      // photo e imagePackService dependem de canvas e de baixar imagens: ficam com os de tela
      exclude: ['src/services/mockData.ts', 'src/services/imagePackService.ts', 'src/utils/photo.ts'],
    },
  },
});
