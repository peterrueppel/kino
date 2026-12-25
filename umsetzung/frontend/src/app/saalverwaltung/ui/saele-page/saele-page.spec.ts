import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { SaeleVerwaltenPort } from '../../application/saele-verwalten.port';
import { SaalUebersicht } from '../../domain/saal';
import { SaelePage } from './saele-page';

const saal: SaalUebersicht = {
  saalId: 's-1',
  name: 'Saal 1',
  bestuhlungen: [
    {
      gueltigAb: '2027-01-01',
      saalplan: { reihen: [{ bezeichnung: '5', anzahlPlaetze: 12 }] },
    },
  ],
};

describe('Seite Säle', () => {
  const port = {
    saeleAnzeigen: vi.fn<SaeleVerwaltenPort['saeleAnzeigen']>(),
    saalEinrichten: vi.fn<SaeleVerwaltenPort['saalEinrichten']>(),
    saalUmbauen: vi.fn<SaeleVerwaltenPort['saalUmbauen']>(),
  };
  const oeffne = () => Seite.oeffne(SaelePage, [{ provide: SaeleVerwaltenPort, useValue: port }]);

  beforeEach(() => {
    port.saeleAnzeigen.mockReset().mockResolvedValue([saal]);
    port.saalEinrichten.mockReset().mockResolvedValue('s-2');
    port.saalUmbauen.mockReset().mockResolvedValue();
  });

  it('richtet einen Saal ein, weitere Reihen zählen weiter', async () => {
    port.saeleAnzeigen.mockResolvedValue([]);
    const seite = await oeffne();
    expect(seite.text).toContain('Noch keine Säle eingerichtet.');
    await seite.klicke('Neuer Saal');
    await seite.fuelle('Name', 'Saal 2');
    await seite.fuelle('Erster Tag', '2027-01-01');
    await seite.klicke('Saal einrichten');
    expect(seite.text).toContain('Prüfe deine Angaben');

    await seite.fuelle('Plätze', '10');
    await seite.klicke('Reihe hinzufügen');
    port.saalEinrichten.mockRejectedValueOnce(problem('saalverwaltung:saalname-bereits-vergeben'));
    await seite.klicke('Saal einrichten');
    expect(seite.text).toContain('Es gibt schon einen Saal mit diesem Namen.');

    await seite.klicke('Saal einrichten');
    expect(port.saalEinrichten).toHaveBeenLastCalledWith({
      name: 'Saal 2',
      gueltigAb: '2027-01-01',
      saalplan: {
        reihen: [
          { bezeichnung: '1', anzahlPlaetze: 10 },
          { bezeichnung: '2', anzahlPlaetze: 10 },
        ],
      },
    });
    expect(seite.text).toContain('Saal „Saal 2“ wurde eingerichtet.');
  });

  it('ein Umbau beginnt mit der letzten Bestuhlung und behält bei Fehlern die Eingaben', async () => {
    const seite = await oeffne();
    expect(seite.text).toContain('ab 01.01.2027: 1 Reihen, 12 Plätze');
    port.saalUmbauen.mockRejectedValueOnce(problem('saalverwaltung:umbau-am-selben-tag-vorhanden'));
    await seite.klicke('Saal 1 umbauen');
    await seite.fuelle('Erster Tag', '2027-01-01');
    await seite.klicke('Umbau speichern');
    expect(seite.text).toContain('Für diesen Tag gibt es schon eine Bestuhlung.');

    await seite.fuelle('Erster Tag', '2027-07-01');
    await seite.klicke('Umbau speichern');
    expect(port.saalUmbauen).toHaveBeenLastCalledWith('s-1', {
      gueltigAb: '2027-07-01',
      saalplan: saal.bestuhlungen[0].saalplan,
    });
  });

  it('technischer Fehler beim Laden', async () => {
    port.saeleAnzeigen.mockRejectedValueOnce(new Error());
    const seite = await oeffne();
    expect(seite.text).toContain('Die Säle konnten nicht geladen werden.');
    await seite.klicke('Erneut versuchen');
    expect(seite.text).toContain('Saal 1');
  });
});
