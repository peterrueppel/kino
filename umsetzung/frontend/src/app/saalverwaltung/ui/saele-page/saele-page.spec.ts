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
    await seite.klicke('Saal einrichten');
    expect(seite.fehlerAm('Name')).toBe('Gib den Namen des Saals ein.');
    expect(seite.fehlerAm('Erster Tag')).toBe('Wähle den ersten Tag.');
    expect(seite.fokus).toBe('Name');

    await seite.fuelle('Name', 'Saal 2');
    await seite.fuelle('Erster Tag', '2027-01-01');
    await seite.klicke('Saal einrichten');
    expect(seite.fehlerAm('Name')).toBeUndefined();
    expect(seite.fehlerAm('Plätze')).toBe('Mindestens 1 Platz.');
    expect(seite.fokus).toBe('Plätze');

    await seite.fuelle('Plätze', '10');
    await seite.klicke('Reihe hinzufügen');
    await seite.fuelle('Reihe', '1', 1);
    await seite.klicke('Saal einrichten');
    expect(seite.fehlerAm('Reihe', 1)).toBe('Diese Bezeichnung gibt es schon.');
    await seite.fuelle('Reihe', '2', 1);
    port.saalEinrichten.mockRejectedValueOnce(problem('saalverwaltung:saalname-bereits-vergeben'));
    await seite.klicke('Saal einrichten');
    expect(seite.fehlerAm('Name')).toContain('Es gibt schon einen Saal mit diesem Namen.');
    expect(seite.fokus).toBe('Name');
    port.saeleAnzeigen.mockResolvedValue([saal, { ...saal, saalId: 's-2', name: 'Saal 2' }]);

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
    expect(seite.hervorgehoben).toEqual(['Saal 2']);
  });

  it('ein Umbau beginnt mit der letzten Bestuhlung und behält bei Fehlern die Eingaben', async () => {
    const seite = await oeffne();
    expect(seite.text).toContain('ab 01.01.2027: 1 Reihe, 12 Plätze');
    expect(seite.text).not.toContain('Das lässt sich nicht rückgängig machen.');
    port.saalUmbauen.mockRejectedValueOnce(problem('saalverwaltung:umbau-am-selben-tag-vorhanden'));
    await seite.klicke('Saal 1 umbauen');
    expect(seite.text).toContain('Vorstellungen in diesem Saal werden ab dem ersten Tag abgesetzt');
    await seite.fuelle('Erster Tag', '2027-01-01');
    await seite.klicke('Umbau speichern');
    expect(seite.fehlerAm('Erster Tag')).toContain('Für diesen Tag gibt es schon eine Bestuhlung.');

    await seite.fuelle('Erster Tag', '2027-07-01');
    await seite.klicke('Umbau speichern');
    expect(port.saalUmbauen).toHaveBeenLastCalledWith('s-1', {
      gueltigAb: '2027-07-01',
      saalplan: saal.bestuhlungen[0].saalplan,
    });
    expect(seite.hervorgehoben).toEqual(['Saal 1']);
  });

  it('technischer Fehler beim Laden', async () => {
    port.saeleAnzeigen.mockRejectedValueOnce(new Error());
    const seite = await oeffne();
    expect(seite.text).toContain('Die Säle konnten nicht geladen werden.');
    await seite.klicke('Erneut versuchen');
    expect(seite.text).toContain('Saal 1');
  });
});
