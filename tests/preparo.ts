import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// O teste do banco roda sem navegador
const inBrowser = typeof document !== 'undefined';

beforeEach(() => {
  if (inBrowser) localStorage.clear();
});
afterEach(() => {
  if (inBrowser) cleanup();
});
