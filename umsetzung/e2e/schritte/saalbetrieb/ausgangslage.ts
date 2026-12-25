import { MITTAGS_VOR_DER_KINOWOCHE, type Kino } from '../kino';

type Aktion = () => Promise<unknown>;

/**
 * Sammelt Vorstellungen eines Szenarios. Erst vor dem Wenn-Schritt werden sie geplant und zusammen freigegeben, denn
 * nach der Freigabe lässt sich nichts mehr planen. Danach folgen Verkauf und Rückgabe. Das alles geschieht vor der
 * Kinowoche, erst die Entwertung zur Uhrzeit des Szenarios.
 */
export class SaalbetriebAusgangslage {
  private readonly saele = new Set<string>();
  private readonly planen: Aktion[] = [];
  private readonly danach: Aktion[] = [];
  private readonly beimEinlass: Aktion[] = [];
  tag = '';

  constructor(private readonly kino: Kino) {}

  film(saal: string, titel: string, beginn: string, werbung: number, minuten: number): void {
    this.saal(saal);
    this.tag = beginn;
    this.planen.push(async () => {
      await this.kino.filmAnlegen(titel, minuten, 'FSK16');
      await this.kino.werbungZuordnen(titel, 'Limonade', werbung);
      this.kino.vorstellungId = await this.kino.filmPlanen(titel, beginn, saal);
    });
  }

  konzert(saal: string, titel: string, beginn: string, minuten: number): void {
    this.saal(saal);
    this.planen.push(() => this.kino.konzertPlanen(titel, minuten, beginn, saal));
  }

  nachDerFreigabe(aktion: Aktion): void {
    this.danach.push(aktion);
  }

  waehrendDesEinlasses(aktion: Aktion): void {
    this.beimEinlass.push(aktion);
  }

  async herstellen(): Promise<void> {
    const { jetzt } = this.kino;
    await this.kino.stelleUhr(MITTAGS_VOR_DER_KINOWOCHE);
    for (const aktion of this.planen) await aktion();
    await this.kino.wochenplanFreigeben(this.tag);
    for (const aktion of this.danach) await aktion();
    await this.kino.stelleUhr(jetzt);
    for (const aktion of this.beimEinlass) await aktion();
  }

  private saal(name: string): void {
    if (!this.saele.has(name)) {
      this.saele.add(name);
      this.planen.push(() => this.kino.saalEinrichten(name, 3, 5, '01.01.2027'));
    }
  }
}
