import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

import { FilmAuswahl, FilmId, formatiereAltersfreigabe, formatiereDauer } from '../../domain/film';
import { FilmplakatBild } from './filmplakat-bild';

/** Tabelle der Filme für die Operation FilmeZurPlanungAnzeigen, in der gelieferten Reihenfolge. */
@Component({
  selector: 'app-filmliste',
  imports: [FilmplakatBild, MatButton, MatIcon],
  templateUrl: './filmliste.html',
  styleUrl: './filmliste.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Filmliste {
  readonly filme = input.required<readonly FilmAuswahl[]>();
  /** Gerade angelegter Film, wird hervorgehoben. */
  readonly angelegterFilm = input<FilmId | undefined>(undefined);
  readonly bearbeiten = output<FilmAuswahl>();

  /** Nach jedem Laden sind alle Einzelheiten zugeklappt. */
  protected readonly aufgeklappt = linkedSignal<readonly FilmAuswahl[], ReadonlySet<FilmId>>({
    source: this.filme,
    computation: () => new Set<FilmId>(),
  });

  protected readonly dauer = formatiereDauer;
  protected readonly altersfreigabe = formatiereAltersfreigabe;

  protected umschalten(filmId: FilmId): void {
    this.aufgeklappt.update((bisher) => {
      const neu = new Set(bisher);
      if (!neu.delete(filmId)) {
        neu.add(filmId);
      }
      return neu;
    });
  }

  /** „2 Verleihvorgaben, 1 Werbespot“. Was es nicht gibt, entfällt. */
  protected anzahl({ verleihvorgaben, werbung }: FilmAuswahl): string {
    return [
      zaehle(verleihvorgaben.length, 'Verleihvorgabe', 'Verleihvorgaben'),
      zaehle(werbung.length, 'Werbespot', 'Werbespots'),
    ]
      .filter((text) => text !== '')
      .join(', ');
  }
}

function zaehle(anzahl: number, einzahl: string, mehrzahl: string): string {
  return anzahl === 0 ? '' : `${anzahl} ${anzahl === 1 ? einzahl : mehrzahl}`;
}
