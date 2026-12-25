import { Provider, Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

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
    TestBed.configureTestingModule({ providers: [provideRouter(routes), ...providers] });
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

  /** Füllt das n-te Feld mit dieser Beschriftung. */
  async fuelle(beschriftung: string, wert: string, n = 0): Promise<void> {
    const label = Array.from(this.element.querySelectorAll('label')).filter(
      (l) => l.textContent?.trim() === beschriftung,
    )[n];
    const feld = document.getElementById(label?.htmlFor ?? '') as HTMLInputElement | null;
    if (!feld) {
      throw new Error(`Feld „${beschriftung}“ fehlt`);
    }
    feld.value = wert;
    feld.dispatchEvent(new Event('input'));
    feld.dispatchEvent(new Event('change'));
    await this.ruhe();
  }
}
