import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';

/** Stories der umgesetzten Operationen. Jeder Slice ergänzt seine. */
const stories = ['programm/film-anlegen'];

const testDir = defineBddConfig({
  featuresRoot: '../../konzeption/stories',
  features: stories.map((story) => `../../konzeption/stories/${story}/acceptance-tests/*.feature`),
  steps: 'schritte/**/*.ts',
});

export default defineConfig({
  testDir,
  workers: 1, // alle Szenarien teilen sich eine Datenbank
  forbidOnly: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:14200', locale: 'de-DE', trace: 'retain-on-failure' },
  webServer: [
    {
      command: './mvnw -q spring-boot:run -Dspring-boot.run.profiles=e2e -Dspring-boot.run.arguments=--server.port=18080',
      cwd: '../backend',
      port: 18080,
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: 'npx ng serve --port 14200 --proxy-config proxy.e2e.conf.json',
      cwd: '../frontend',
      port: 14200,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
