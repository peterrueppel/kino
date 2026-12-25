import { computed, Signal } from '@angular/core';

import { tagAusAdresse } from '../../../shared/ui/tag-aus-adresse';
import { kinowocheVon, Tag } from '../../../shared/zeit';

/** Die Kinowoche steht als Tag in der Adresse. */
export function kinowocheAusAdresse(): { ersterTag: Signal<Tag>; waehlen: (tag: Tag) => void } {
  const { tag, waehlen } = tagAusAdresse();
  return { ersterTag: computed(() => kinowocheVon(tag())), waehlen };
}
