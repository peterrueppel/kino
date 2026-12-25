import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { GemerkteAuftragsnummerPort } from '../../application/gemerkte-auftragsnummer.port';
import { KinokartenKaufenPort } from '../../application/kinokarten-kaufen.port';
import { Belegungsplan, PlatzBelegung, PlatzStatus, Sitzplatz } from '../../domain/verkauf';
import { KaufPage } from './kauf-page';

const platz = (reihe: string, nummer: number, status: PlatzStatus = 'FREI'): PlatzBelegung => ({
  sitzplatz: { reihe, nummer },
  status,
});
const plan: Belegungsplan = {
  vorstellungId: '1',
  titel: 'Pulp Fiction',
  beginn: '2027-01-08T19:00:00Z',
  buchbar: true,
  kartenpreis: { betrag: '11.00', waehrung: 'EUR' },
  plaetze: [platz('1', 1, 'VERKAUFT'), platz('2', 1), platz('2', 2)],
};

describe('Seite Kinokarten kaufen', () => {
  const port = {
    belegungsplanAnzeigen: vi.fn<KinokartenKaufenPort['belegungsplanAnzeigen']>(),
    plaetzeVorschlagen: vi.fn<KinokartenKaufenPort['plaetzeVorschlagen']>(),
    sitzplaetzeReservieren: vi.fn<KinokartenKaufenPort['sitzplaetzeReservieren']>(),
    kaufAbschliessen: vi.fn<KinokartenKaufenPort['kaufAbschliessen']>(),
    kaufAbbrechen: vi.fn<KinokartenKaufenPort['kaufAbbrechen']>(),
    kinokartenAnzeigen: vi.fn<KinokartenKaufenPort['kinokartenAnzeigen']>(),
    kinokartenZurueckgeben: vi.fn<KinokartenKaufenPort['kinokartenZurueckgeben']>(),
  };
  const gemerkt = { lesen: vi.fn(), merken: vi.fn(), vergessen: vi.fn() };
  const oeffne = (vertriebsweg: string) =>
    Seite.oeffne(
      KaufPage,
      [
        { provide: KinokartenKaufenPort, useValue: port },
        { provide: GemerkteAuftragsnummerPort, useValue: gemerkt },
      ],
      { vertriebsweg },
    );

  // Fehlt in jsdom
  const insBild = vi.fn();
  beforeEach(() => {
    insBild.mockReset();
    Element.prototype.scrollIntoView = insBild;
    [...Object.values(port), gemerkt.merken].forEach((m) => m.mockReset());
    port.belegungsplanAnzeigen.mockResolvedValue(plan);
    port.sitzplaetzeReservieren.mockResolvedValue({
      reservierungId: 'r-1',
      gueltigBis: '2027-01-04T11:10:00Z',
    });
    port.kaufAbschliessen.mockResolvedValue('a-1');
    port.kaufAbbrechen.mockResolvedValue();
    port.kinokartenAnzeigen.mockResolvedValue([
      {
        kartennummer: 'k-1',
        vorstellungId: '1',
        titel: 'Pulp Fiction',
        beginn: plan.beginn,
        sitzplatz: { reihe: '2', nummer: 1 },
        status: 'GUELTIG',
      },
    ]);
  });

  it('online: wählen, bezahlen, Kinokarten erhalten', async () => {
    const seite = await oeffne('ONLINE');
    expect(seite.text).toContain('Freitag, 08.01.2027, 20:00 Uhr');
    expect(seite.knopf('Reihe 1, Platz 1, verkauft').disabled).toBe(true);
    expect(seite.knopf('Weiter zum Bezahlen').disabled).toBe(true);

    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Reihe 2, Platz 2, frei');
    expect(seite.text).toContain('2 ausgewählt: Reihe 2, Platz 1 und 2, 22,00 €');
    await seite.klicke('Weiter zum Bezahlen');
    expect(document.activeElement?.textContent).toBe('Bezahlen');
    // Die Uhrzeit nennt das Backend, gleich was die Uhr des Browsers zeigt.
    expect(seite.text).toContain('bis 12:10 Uhr reserviert');
    expect(seite.text).not.toContain('Zahlungsart');

    await seite.klicke('Jetzt bezahlen');
    expect(seite.fehlerAm('E-Mail-Adresse')).toBe('Gib deine E-Mail-Adresse ein.');
    expect(seite.fokus).toBe('E-Mail-Adresse');
    expect(port.kaufAbschliessen).not.toHaveBeenCalled();

    await seite.fuelle('E-Mail-Adresse', 'b@example.org');
    await seite.klicke('Jetzt bezahlen');
    expect(port.kaufAbschliessen).toHaveBeenCalledWith('1', {
      reservierungId: 'r-1',
      vertriebsweg: 'ONLINE',
      zahlungsart: 'UNBAR',
      email: 'b@example.org',
    });
    expect(seite.text).toContain('Gesamtpreis 22,00 €. Deine Auftragsnummer lautet a-1');
    expect(document.activeElement?.textContent).toContain('Der Kauf ist abgeschlossen');
    expect(seite.text).not.toContain('Nächster Verkauf');
    expect(gemerkt.merken).toHaveBeenCalledWith('a-1');
    expect(seite.element.querySelector('app-qr-code path')?.getAttribute('d')).not.toBe('');
  });

  it('Kasse: bar und ohne E-Mail-Adresse', async () => {
    const seite = await oeffne('KASSE');
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Weiter zum Bezahlen');
    await seite.fuelle('Zahlungsart', 'BAR');
    await seite.klicke('Kauf abschließen');
    expect(port.kaufAbschliessen.mock.lastCall?.[1]).toMatchObject({
      vertriebsweg: 'KASSE',
      zahlungsart: 'BAR',
      email: undefined,
    });
    expect(gemerkt.merken).not.toHaveBeenCalled();
    const weiter = Array.from(seite.element.querySelectorAll('a')).find(
      (a) => a.textContent?.trim() === 'Nächster Verkauf',
    );
    expect(weiter?.getAttribute('href')).toBe('/kartenverkauf/kasse?tag=2027-01-08');
  });

  it('übernimmt den Vorschlag oder meldet, dass es keinen gibt', async () => {
    const seite = await oeffne('ONLINE');
    port.plaetzeVorschlagen
      .mockResolvedValueOnce([plan.plaetze[1].sitzplatz])
      .mockResolvedValueOnce([]);
    await seite.klicke('Plätze vorschlagen');
    expect(seite.text).toContain('1 ausgewählt');
    expect(insBild.mock.contexts).toEqual([seite.knopf('Reihe 2, Platz 1, frei')]);
    await seite.klicke('Plätze vorschlagen');
    expect(seite.text).toContain('Es gibt keine 2 freien Plätze nebeneinander.');
  });

  it('scheitert der Vorschlag, bleibt die Auswahl und ein neuer Versuch ist möglich', async () => {
    const seite = await oeffne('ONLINE');
    port.plaetzeVorschlagen
      .mockRejectedValueOnce(new Error('kein Netz'))
      .mockResolvedValueOnce([plan.plaetze[2].sitzplatz]);
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Plätze vorschlagen');
    expect(seite.text).toContain('Es konnten keine Plätze vorgeschlagen werden.');
    expect(seite.text).toContain('1 ausgewählt');
    await seite.klicke('Plätze vorschlagen');
    expect(seite.text).not.toContain('Es konnten keine Plätze vorgeschlagen werden.');
  });

  it('während ein Vorschlag lädt, geht es nicht weiter', async () => {
    const seite = await oeffne('ONLINE');
    let antworte: (plaetze: readonly Sitzplatz[]) => void = () => undefined;
    port.plaetzeVorschlagen.mockReturnValueOnce(new Promise((fertig) => (antworte = fertig)));
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Plätze vorschlagen');
    expect(seite.knopf('Weiter zum Bezahlen').disabled).toBe(true);
    expect(seite.knopf('Reihe 2, Platz 2, frei').disabled).toBe(true);

    antworte([plan.plaetze[2].sitzplatz]);
    await seite.ruhe();
    await seite.klicke('Weiter zum Bezahlen');
    expect(port.sitzplaetzeReservieren).toHaveBeenCalledWith('1', [plan.plaetze[2].sitzplatz]);
    expect(seite.text).toContain('Reihe 2, Platz 2');
    expect(seite.text).toContain('Gesamtpreis 11,00 €');
  });

  it('ist ein Platz schon vergeben, wird der Plan neu geladen', async () => {
    const seite = await oeffne('ONLINE');
    port.sitzplaetzeReservieren.mockRejectedValue(
      problem('kartenverkauf:sitzplatz-bereits-vergeben'),
    );
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Weiter zum Bezahlen');
    expect(seite.text).toContain('Mindestens ein Platz ist inzwischen vergeben.');
    expect(seite.text).toContain('0 ausgewählt');
    expect(port.belegungsplanAnzeigen).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['zahlung-abgelehnt', 'Die Zahlung wurde abgelehnt.', true],
    ['reservierung-abgelaufen', 'Die Reservierung ist abgelaufen.', false],
  ])('%s', async (type, text, nochReserviert) => {
    const seite = await oeffne('ONLINE');
    port.kaufAbschliessen.mockRejectedValue(problem(`kartenverkauf:${type}`));
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Weiter zum Bezahlen');
    await seite.fuelle('E-Mail-Adresse', 'b@example.org');
    await seite.klicke('Jetzt bezahlen');
    expect(seite.text).toContain(text);
    expect(seite.text.includes('Kauf abbrechen')).toBe(nochReserviert);
  });

  it('eine ungültige E-Mail-Adresse steht am Feld', async () => {
    const seite = await oeffne('ONLINE');
    port.kaufAbschliessen.mockRejectedValueOnce(problem('validation', 400));
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Weiter zum Bezahlen');
    await seite.fuelle('E-Mail-Adresse', 'b');
    await seite.klicke('Jetzt bezahlen');
    expect(seite.fehlerAm('E-Mail-Adresse')).toBe('Die E-Mail-Adresse ist ungültig.');
    expect(seite.element.querySelector('[role=alert]')).toBeNull();
  });

  it('Abbrechen gibt die Plätze frei', async () => {
    const seite = await oeffne('ONLINE');
    await seite.klicke('Reihe 2, Platz 1, frei');
    await seite.klicke('Weiter zum Bezahlen');
    await seite.klicke('Kauf abbrechen');
    expect(port.kaufAbbrechen).toHaveBeenCalledWith('1', 'r-1');
    expect(document.activeElement?.textContent).toBe('Pulp Fiction');
    expect(seite.text).toContain('0 ausgewählt');
  });

  it('nicht mehr buchbar', async () => {
    port.belegungsplanAnzeigen.mockResolvedValueOnce({ ...plan, buchbar: false });
    expect((await oeffne('ONLINE')).text).toContain('werden keine Kinokarten mehr verkauft');
  });

  it('eine unbekannte Vorstellung', async () => {
    port.belegungsplanAnzeigen.mockRejectedValueOnce(
      problem('kartenverkauf:vorstellung-unbekannt'),
    );
    expect((await oeffne('ONLINE')).text).toContain('Diese Vorstellung gibt es nicht.');
  });
});
