import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { zuschauen } from './zuschauen';

const testDir = defineBddConfig({
  featuresRoot: '../../konzeption/stories',
  features: '../../konzeption/stories/*/*/acceptance-tests/*.feature',
  // Diese Szenarien lässt die Oberfläche gar nicht zu, oder kein Mensch löst sie aus. Sie laufen im Backend.
  tags: 'not @nur-fachlich',
  steps: 'schritte/**/*.ts',
});

export default defineConfig({
  projects: [
    { name: 'stories', testDir },
    // Die Anmeldung steht in keinem Modell und hat deshalb keine Story.
    { name: 'anmeldung', testDir: 'anmeldung' },
    // Die Kamera ist eine zweite Bedienung derselben Story.
    { name: 'einlass', testDir: 'einlass' },
  ],
  workers: 1, // alle Szenarien teilen sich eine Datenbank
  forbidOnly: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:14200',
    locale: 'de-DE',
    trace: 'retain-on-failure',
    ...(zuschauen && { headless: false, launchOptions: { slowMo: 700 } }),
  },
  ...(zuschauen && { timeout: 120_000, expect: { timeout: 20_000 } }),
  webServer: [
    {
      command:
        './mvnw -q spring-boot:run -Dspring-boot.run.profiles=e2e -Dspring-boot.run.arguments=--server.port=18080',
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
