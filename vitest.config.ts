import path from 'path';
import { defineConfig } from 'vitest/config';

// Configuração do Vitest com suporte ao alias @/ usado no código da aplicação
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
