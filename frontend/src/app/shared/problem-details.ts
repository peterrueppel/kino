import { HttpErrorResponse } from '@angular/common/http';

export interface ProblemDetails {
  readonly type: string;
  readonly title?: string;
  readonly detail?: string;
}

/** Liest die Problem Details (RFC 9457) eines gescheiterten Aufrufs, sofern er welche geliefert hat. */
export function leseProblemDetails(fehler: unknown): ProblemDetails | undefined {
  if (!(fehler instanceof HttpErrorResponse)) {
    return undefined;
  }
  const inhalt: unknown = fehler.error;
  if (typeof inhalt !== 'object' || inhalt === null || !('type' in inhalt)) {
    return undefined;
  }
  return typeof inhalt.type === 'string' ? (inhalt as ProblemDetails) : undefined;
}
