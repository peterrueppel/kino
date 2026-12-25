import { expect, type Page } from '@playwright/test';
import { test } from '../schritte/test';
import { oeffneAls } from '../seiten/anmeldung';

/**
 * Einlass mit der Handykamera laut konzeption/ux/saalbetrieb/kinokarte-entwerten.md. Die Regeln prüfen die Szenarien
 * der Story mit dem Scanner, hier geht es um den Weg von der angezeigten Kinokarte durch die Kamera.
 */
declare global {
  interface Window {
    zeigeDerKamera(bild: string | undefined): Promise<void>;
    kameraSpur: MediaStreamTrack | undefined;
  }
}

/** Ersetzt die Kamera durch eine Leinwand im Hochformat, auf der eine Kinokarte liegen kann. */
async function kameraNachstellen(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const leinwand = document.createElement('canvas');
    leinwand.width = 720;
    leinwand.height = 1280;
    const stift = leinwand.getContext('2d')!;
    let karton: ImageBitmap | undefined;
    const malen = () => {
      stift.resetTransform();
      stift.fillStyle = '#665f58';
      stift.fillRect(0, 0, 720, 1280);
      if (karton) {
        stift.translate(360, 640);
        stift.rotate(0.2);
        stift.filter = 'blur(1px)';
        stift.drawImage(karton, -170, -170, 340, 340);
        stift.filter = 'none';
      }
    };
    setInterval(malen, 50);
    window.zeigeDerKamera = async (bild) => {
      karton = bild ? await createImageBitmap(await (await fetch(bild)).blob()) : undefined;
    };
    navigator.mediaDevices.getUserMedia = async () => {
      const aufnahme = leinwand.captureStream(20);
      window.kameraSpur = aufnahme.getVideoTracks()[0];
      return aufnahme;
    };
  });
}

test.use({ viewport: { width: 390, height: 844 } });

test('Die angezeigte Kinokarte kommt durch die Kamera genau einmal hinein', async ({
  page,
  kino,
}) => {
  await kameraNachstellen(page);
  await kino.inDenVerkauf('Pulp Fiction', '08.01.2027 20:00', 5, 5, '11.00');
  await kino.kaufen([{ reihe: '2', nummer: 1 }]);
  const [kartennummer] = await kino.kartennummern();

  await page.goto('/kartenverkauf/kinokarten');
  await page.getByLabel('Auftragsnummer').fill(kino.auftragsnummer);
  await page.getByRole('button', { name: 'Anzeigen' }).click();
  const qrCode = await page.getByRole('img', { name: `QR-Code ${kartennummer}` }).screenshot();
  const bild = `data:image/png;base64,${qrCode.toString('base64')}`;

  await oeffneAls(page, 'einlass', '/saalbetrieb/einlass');
  await page.getByLabel('Tag', { exact: true }).fill('2027-01-08');
  const vorstellung = page.getByLabel('Vorstellung');
  const id = await vorstellung.locator('option', { hasText: 'Pulp Fiction' }).getAttribute('value');
  await vorstellung.selectOption(id);
  await page.getByRole('button', { name: 'Mit Kamera scannen' }).click();
  await expect(page.getByText('QR-Code der Kinokarte in den Rahmen halten')).toBeVisible();

  const ergebnis = page.getByRole('alert');
  await page.evaluate((b) => window.zeigeDerKamera(b), bild);
  await expect(ergebnis).toHaveText(`ZutrittKinokarte ${kartennummer}`);
  // Sie bleibt im Bild liegen: Das Ergebnis verschwindet, geprüft wird sie nicht noch einmal.
  await expect(ergebnis).toHaveText('');

  // Weggenommen und später wieder vorgezeigt
  await page.evaluate(() => window.zeigeDerKamera(undefined));
  await page.waitForTimeout(3_200); // die 3 Sekunden sind selbst die Regel
  await page.evaluate((b) => window.zeigeDerKamera(b), bild);
  await expect(ergebnis).toContainText('Kein ZutrittDiese Kinokarte wurde schon gescannt.');
  await expect(page.getByRole('button', { name: 'Weiter scannen' })).toBeFocused();

  await page.getByRole('button', { name: 'Beenden' }).click();
  await expect(page.getByRole('button', { name: 'Mit Kamera scannen' })).toBeFocused();
  expect(await page.evaluate(() => window.kameraSpur?.readyState)).toBe('ended');
});
