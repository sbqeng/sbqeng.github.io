import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    // On GitHub the results also go into the test report (see the "report" job in tests.yml).
    setupFiles: process.env.CI ? ['allure-vitest/setup'] : [],
    reporters: process.env.CI ? ['default', 'allure-vitest/reporter'] : ['default'],
  },
});
