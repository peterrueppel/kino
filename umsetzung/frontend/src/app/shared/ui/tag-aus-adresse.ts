import { computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { heute, Tag } from '../zeit';

/** Der Tag steht in der Adresse, damit Zurück und Lesezeichen funktionieren. Ohne gültige Angabe gilt heute. */
export function tagAusAdresse(): { tag: Signal<Tag>; waehlen: (tag: Tag) => void } {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const parameter = toSignal(route.queryParamMap, { requireSync: true });
  return {
    tag: computed(() => {
      const tag = parameter().get('tag') ?? '';
      return Number.isNaN(Date.parse(tag)) || tag.length !== 10 ? heute() : tag;
    }),
    waehlen: (tag) => void router.navigate([], { relativeTo: route, queryParams: { tag } }),
  };
}
