import { computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { heute, kinowocheVon, Tag } from '../../../shared/zeit';

/** Die Kinowoche steht als Tag in der Adresse, damit Zurück und Lesezeichen funktionieren. Ohne Angabe gilt heute. */
export function kinowocheAusAdresse(): { ersterTag: Signal<Tag>; waehlen: (tag: Tag) => void } {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const parameter = toSignal(route.queryParamMap, { requireSync: true });
  return {
    ersterTag: computed(() => {
      const tag = parameter().get('tag') ?? '';
      return kinowocheVon(Number.isNaN(Date.parse(tag)) || tag.length !== 10 ? heute() : tag);
    }),
    waehlen: (tag) => void router.navigate([], { relativeTo: route, queryParams: { tag } }),
  };
}
