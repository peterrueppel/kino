import { inject, Injectable } from '@angular/core';

import { Api } from '../../../shared/api';
import { Tag } from '../../../shared/zeit';
import { WochenplanAnsehenPort } from '../../application/wochenplan-ansehen.port';
import { FilmId } from '../../domain/film';
import { WochenplanAnsicht } from '../../domain/wochenplan';
import type { components, paths } from './api';

const WOCHENPLAN_ANZEIGEN = '/api/programm/wochenplan-anzeigen' satisfies keyof paths;

@Injectable()
export class WochenplanAnsehenHttpAdapter extends WochenplanAnsehenPort {
  private readonly api = inject(Api);

  async wochenplanAnzeigen(tag: Tag): Promise<WochenplanAnsicht> {
    const antwort = await this.api.hole<components['schemas']['WochenplanAnsicht']>(
      WOCHENPLAN_ANZEIGEN,
      { tag },
    );
    return {
      ...antwort,
      eintraege: antwort.eintraege.map((e) => ({ ...e, filmId: e.filmId as FilmId | undefined })),
    };
  }
}
