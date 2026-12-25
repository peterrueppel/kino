import { Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { niemandAngemeldet } from './anmeldung';
import { ergaenzeDialog } from './dialog';

/** Bedient eine geroutete Seite so, wie es ein Mensch tut: über Beschriftungen und sichtbare Texte. */
export class Seite {
  private constructor(
    private readonly fixture: ComponentFixture<unknown>,
    readonly element: HTMLElement,
  ) {}

  static async oeffne(page: Type<unknown>, providers: Provider[], data = {}, adresse = '/seite/1') {
    ergaenzeDialog();
    document.body.replaceChildren();
    const routes: Routes = [{ path: 'seite/:id', component: page, data }];
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), niemandAngemeldet, ...providers],
    });
    const harness = await RouterTestingHarness.create(adresse);
    const seite = new Seite(harness.fixture, harness.fixture.nativeElement);
    document.body.appendChild(seite.element);
    await seite.ruhe();
    return seite;
  }

  async ruhe(): Promise<void> {
    await this.fixture.whenStable();
    this.fixture.detectChanges();
    await this.fixture.whenStable();
  }

  /** Text der Seite ohne geschlossene Dialoge. */
  get text(): string {
    const kopie = this.element.cloneNode(true) as HTMLElement;
    kopie.querySelectorAll('dialog:not([open])').forEach((dialog) => dialog.remove());
    return (kopie.textContent ?? '').replace(/\s+/g, ' ');
  }

  knopf(name: string): HTMLButtonElement {
    const treffer = Array.from(this.element.querySelectorAll('button')).find(
      (k) => (k.getAttribute('aria-label') ?? k.textContent?.trim()) === name,
    );
    if (!treffer) {
      throw new Error(`Knopf „${name}“ fehlt`);
    }
    return treffer;
  }

  async klicke(name: string): Promise<void> {
    this.knopf(name).click();
    await this.ruhe();
  }

  /** Text, der mit dem n-ten Feld als Fehler verknüpft ist, undefined ohne Fehler. */
  fehlerAm(beschriftung: string, n = 0): string | undefined {
    const beschreibungen = this.feld(beschriftung, n).getAttribute('aria-describedby') ?? '';
    return beschreibungen
      .split(' ')
      .map((id) => document.getElementById(id))
      .find((e) => e?.tagName === 'MAT-ERROR')
      ?.textContent?.trim();
  }

  /** Beschriftung des Feldes, das den Fokus hat. */
  get fokus(): string | undefined {
    const id = document.activeElement?.id;
    const label = Array.from(this.element.querySelectorAll('label')).find((l) => l.htmlFor === id);
    return label?.textContent?.trim();
  }

  /** Zeilenüberschriften der hervorgehobenen Zeilen. */
  get hervorgehoben(): (string | undefined)[] {
    return Array.from(this.element.querySelectorAll('tr.neu > th')).map((th) =>
      th.textContent?.trim(),
    );
  }

  private feld(beschriftung: string, n: number): HTMLInputElement {
    const label = Array.from(this.element.querySelectorAll('label')).filter(
      (l) => l.textContent?.trim() === beschriftung,
    )[n];
    const feld = document.getElementById(label?.htmlFor ?? '') as HTMLInputElement | null;
    if (!feld) {
      throw new Error(`Feld „${beschriftung}“ fehlt`);
    }
    return feld;
  }

  /** Füllt das n-te Feld mit dieser Beschriftung. */
  async fuelle(beschriftung: string, wert: string, n = 0): Promise<void> {
    const feld = this.feld(beschriftung, n);
    feld.value = wert;
    feld.dispatchEvent(new Event('input'));
    feld.dispatchEvent(new Event('change'));
    await this.ruhe();
  }
}
