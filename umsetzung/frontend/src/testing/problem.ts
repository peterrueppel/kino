import { HttpErrorResponse } from '@angular/common/http';

/** Fachlicher Fehler, wie ihn das Backend laut Vertrag meldet. */
export const problem = (type: string, status = 409) =>
  new HttpErrorResponse({ status, error: { type: `urn:problem:${type}` } });
