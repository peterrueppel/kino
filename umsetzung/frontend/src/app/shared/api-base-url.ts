import { InjectionToken } from '@angular/core';

/** Präfix für alle API-Aufrufe (stack.frontend.options.apiBaseUrl). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
