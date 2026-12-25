import { problem } from '../../../../testing/problem';
import { Seite } from '../../../../testing/seite';
import { WochenplanErstellenPort } from '../../application/wochenplan-erstellen.port';
import { FilmId } from '../../domain/film';
import { FilmePage } from './filme-page';

describe('Seite Filme: Film bearbeiten', () => {
  const port = {
    filmeZurPlanungAnzeigen: vi.fn<WochenplanErstellenPort['filmeZurPlanungAnzeigen']>(),
    filmKorrigieren: vi.fn<WochenplanErstellenPort['filmKorrigieren']>(),
    verleihvorgabeErfassen: vi.fn<WochenplanErstellenPort['verleihvorgabeErfassen']>(),
    werbungZuordnen: vi.fn<WochenplanErstellenPort['werbungZuordnen']>(),
    filmplakatZuordnen: vi.fn<WochenplanErstellenPort['filmplakatZuordnen']>(),
  };
  let seite: Seite;

  beforeEach(async () => {
    Object.values(port).forEach((m) => m.mockReset());
    port.filmeZurPlanungAnzeigen.mockResolvedValue([
      {
        filmId: 'f-1' as FilmId,
        titel: 'Pulp Fictoin',
        laufzeit: 'PT2H25M',
        altersfreigabe: 'FSK12',
        verleihvorgaben: [],
        werbung: [{ titel: 'Limonade', dauer: 'PT1M30S' }],
        dauerAlsFilmvorstellung: 'PT2H36M30S',
      },
    ]);
    seite = await Seite.oeffne(FilmePage, [{ provide: WochenplanErstellenPort, useValue: port }]);
    await seite.klicke('Pulp Fictoin bearbeiten');
  });

  // Titel und Laufzeit gibt es auch im Dialog „Neuer Film“, der zuerst kommt.
  it('korrigiert die Angaben', async () => {
    port.filmKorrigieren.mockRejectedValueOnce(problem('programm:filmtitel-fehlt'));
    await seite.fuelle('Titel', '', 1);
    await seite.klicke('Angaben speichern');
    expect(seite.fehlerAm('Titel', 1)).toContain('Der Titel fehlt.');
    expect(seite.fokus).toBe('Titel');

    await seite.fuelle('Titel', 'Pulp Fiction', 1);
    await seite.fuelle('Laufzeit in Minuten', '154', 1);
    await seite.klicke('Angaben speichern');
    expect(port.filmKorrigieren).toHaveBeenLastCalledWith('f-1', {
      titel: 'Pulp Fiction',
      laufzeit: 'PT154M',
      altersfreigabe: 'FSK12',
    });
    expect(seite.text).toContain('Die Angaben sind gespeichert.');
    expect(seite.hervorgehoben).toHaveLength(1);
  });

  it('ordnet ein Filmplakat zu und entfernt es', async () => {
    const adresse = 'https://filmplakate.example/a.jpg';
    await seite.fuelle('Adresse des Filmplakats', 'http://filmplakate.example/a.jpg');
    await seite.klicke('Filmplakat speichern');
    expect(seite.fehlerAm('Adresse des Filmplakats')).toContain('mit https:// beginnen');
    expect(port.filmplakatZuordnen).not.toHaveBeenCalled();

    port.filmplakatZuordnen.mockRejectedValueOnce(problem('validation'));
    await seite.fuelle('Adresse des Filmplakats', adresse);
    await seite.klicke('Filmplakat speichern');
    expect(seite.text).toContain('mit https:// beginnen');

    await seite.klicke('Filmplakat speichern');
    expect(port.filmplakatZuordnen).toHaveBeenLastCalledWith('f-1', { adresse });
    expect(seite.text).toContain('Das Filmplakat ist gespeichert.');

    await seite.fuelle('Adresse des Filmplakats', '');
    await seite.klicke('Filmplakat speichern');
    expect(port.filmplakatZuordnen).toHaveBeenLastCalledWith('f-1', undefined);
  });

  it('ergänzt eine Verleihvorgabe', async () => {
    await seite.klicke('Verleihvorgabe ergänzen');
    expect(seite.fehlerAm('Verleihvorgabe')).toBe('Gib die Verleihvorgabe ein.');
    await seite.fuelle('Verleihvorgabe', 'mindestens zwei Wochen');
    await seite.klicke('Verleihvorgabe ergänzen');
    expect(port.verleihvorgabeErfassen).toHaveBeenCalledExactlyOnceWith(
      'f-1',
      'mindestens zwei Wochen',
    );
  });

  it('bleibt nach dem Speichern offen und behält Eingaben in anderen Abschnitten', async () => {
    await seite.fuelle('Verleihvorgabe', 'mindestens zwei Wochen');
    await seite.fuelle('Titel', 'Pulp Fiction', 1);
    seite.knopf('Angaben speichern').focus();
    await seite.klicke('Angaben speichern');
    const dialog = seite.element.querySelector('dialog[open]');
    expect(dialog?.textContent).toContain('Pulp Fiction bearbeiten');
    expect(dialog?.querySelector('[role=status] p')?.textContent).toBe(
      'Die Angaben sind gespeichert.',
    );
    expect(document.activeElement).toBe(seite.knopf('Angaben speichern'));

    await seite.klicke('Verleihvorgabe ergänzen');
    expect(port.verleihvorgabeErfassen).toHaveBeenLastCalledWith('f-1', 'mindestens zwei Wochen');
    expect(dialog?.textContent).toContain('Die Verleihvorgabe ist ergänzt.');
    expect(dialog?.textContent).not.toContain('Die Angaben sind gespeichert.');
    expect(dialog?.querySelector('textarea')?.value).toBe('');
    await seite.klicke('Schließen');
    expect(seite.text).toContain('Die Verleihvorgabe ist ergänzt.');
  });

  it('ordnet Werbung zu und behält die vorhandene', async () => {
    await seite.klicke('Werbespot hinzufügen');
    await seite.fuelle('Werbespot', 'Popcorn', 1);
    await seite.klicke('Werbung speichern');
    expect(seite.fehlerAm('Werbespot', 1)).toBeUndefined();
    expect(seite.fehlerAm('Minuten', 1)).toBe('Mindestens 1 Sekunde.');
    await seite.fuelle('Sekunden', '45', 1);
    await seite.klicke('Werbung speichern');
    expect(port.werbungZuordnen).toHaveBeenCalledExactlyOnceWith('f-1', [
      { titel: 'Limonade', dauer: 'PT90S' },
      { titel: 'Popcorn', dauer: 'PT45S' },
    ]);
  });
});
