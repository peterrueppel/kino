import type { Kino } from '../kino';

type Aktion = () => Promise<unknown>;

/**
 * Sammelt Vorstellungen eines Szenarios. Erst vor dem Wenn-Schritt werden sie geplant und zusammen freigegeben, denn
 * nach der Freigabe lässt sich nichts mehr planen. Danach folgen Verkauf, Entwertung und Rückgabe.
 */
export class SaalbetriebAusgangslage {
  private readonly saele = new Set<string>();
  private readonly planen: Aktion[] = [];
  private readonly danach: Aktion[] = [];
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

  async herstellen(): Promise<void> {
    for (const aktion of this.planen) await aktion();
    await this.kino.wochenplanFreigeben(this.tag);
    for (const aktion of this.danach) await aktion();
  }

  private saal(name: string): void {
    if (!this.saele.has(name)) {
      this.saele.add(name);
      this.planen.push(() => this.kino.saalEinrichten(name, 3, 5, '01.01.2027'));
    }
  }
}
