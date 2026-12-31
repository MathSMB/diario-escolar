// Configuração do Stryker (testes de mutação). Roda no CI, nos arquivos de lógica alterados no PR.
// O caminho do plugin do test runner é resolvido a partir desta pasta: com pnpm (e em monorepos),
// o Stryker não encontra sozinho os plugins instalados no pacote.
// A exportação tem nome para não gerar aviso de lint (import/no-anonymous-default-export).
// Arquivo protegido: mudanças passam por revisão humana.
import { fileURLToPath } from 'node:url';

const config = {
  testRunner: 'vitest',
  plugins: [fileURLToPath(import.meta.resolve('@stryker-mutator/vitest-runner'))],
  coverageAnalysis: 'perTest',
  ignoreStatic: true, // constantes de módulo: 10% dos mutantes e 68% do tempo
  reporters: ['clear-text', 'progress'],
  thresholds: { high: 80, low: 60, break: 60 },
};

export default config;
