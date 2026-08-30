import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

import { playwright } from '@vitest/browser-playwright';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  test: {
    projects: [
      {
        extends: true,
        plugins: [
          // The plugin will run tests for the stories defined in your Storybook config
          // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
    ],
    // Escopo de medição e exclusões: ADR-002 (SquadVirtual/docs/arquitetura/adr-002-escopo-de-medicao-da-cobertura.md).
    // Alterar esta lista é alterar a métrica: exige PR próprio e passa pelo líder.
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'lcov'],
      include: ['src/**'],
      exclude: [
        'next.config.ts',
        'postcss.config.mjs',
        'eslint.config.mjs',
        'vitest.config.ts',
        'src/**/*.stories.tsx',
        'src/lib/api/types.ts',
        'src/app/layout.tsx',
        'src/app/globals.css',
        // Não é código do projeto: pasta de estado local do Visual Studio
        // (folder-based project), criada fora do controle do time.
        '**/.vs/**',
      ],
      // Valor inicial = cobertura real medida nesta tarefa (T-07), com a suíte
      // de testes ainda a ser escrita em T-09. Sobe para o degrau de 60%
      // (ADR-001) ao fim de T-09. Ver justificativa no corpo do PR.
      thresholds: {
        lines: 0.1,
        branches: 0,
        functions: 0.2,
        statements: 0.1,
      },
    },
  },
});
