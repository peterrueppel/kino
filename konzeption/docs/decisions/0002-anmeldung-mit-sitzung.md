# ADR 0002: Anmeldung mit Sitzung und festen Benutzern

- **Status:** angenommen, 2026-12-25 (`protokolle/2026-12-25.md`, E88)
- **Betrifft:** `de.kino.shared.adapter.anmeldung`, `src/app/shared/anmeldung`, `src/app/anmeldung`, `anmeldung.yaml`

## Ausgangslage
Jede Seite und jede Operation war für alle aufrufbar, auch Kasse und Wochenabrechnung. Vorgegeben sind feste Benutzer, die ein Anmeldedienst später ersetzen kann. Kinobesucher kaufen ohne Anmeldung.

## Entscheidung
1. **Außerhalb der Kontexte:** Die Anmeldung ist keine Fachlichkeit des Kinos. Modell und Verträge der Kontexte kennen sie nicht, der Vertrag `anmeldung.yaml` ist als einziger von Hand geschrieben.
2. **Zugang am Controller:** Jeder Controller trägt `@ErlaubtFuer(Rolle…)` oder `@Oeffentlich`. Fehlt beides, ist der Aufruf gesperrt. Ein Test vergleicht die Rollen mit den Akteuren der Driving Ports im Modell.
3. **Sitzung im Cookie** mit Spring Security, für Skripte im Browser nicht lesbar, `SameSite=Strict`, 8 Stunden ohne Aktivität. Jeder POST braucht zusätzlich ein Token, auch der von Kinobesuchern.
4. **Feste Benutzer** stehen unter `kino.anmeldung.benutzer`, das Passwort mit Verfahren davor, z. B. `{bcrypt}…`. Ohne diese Angabe kann sich niemand anmelden. Benutzer mit bekanntem Passwort gibt es nur in den Profilen `lokal` und `e2e`, dort auch `admin` mit allen Rollen. Eine eigene Rolle ist das nicht.
5. **Sperre:** Nach 5 Fehlversuchen eine Minute Pause, je Benutzername und Adresse des Aufrufers.
6. **Die Oberfläche blendet nur aus.** Sie zeigt Navigation und Seiten nach Rolle, geschützt ist das Backend.

## Alternativen
- **Token im Browser (JWT):** ließe sich nicht einfach widerrufen und wäre für Skripte lesbar.
- **Gleich ein Anmeldedienst, z. B. Keycloak:** ein weiteres System im Betrieb, noch nicht gewünscht.
- **Regeln zentral nach Adresse:** Eine neue Operation könnte unbemerkt offen bleiben.

## Folgen
- Für einen Anmeldedienst (OpenID Connect) ändern sich `AnmeldungKonfiguration`, `FesteBenutzer`, `Anmeldesperre` und die Anmeldeseite. Rollen, Zugang am Controller und Navigation bleiben.
- Sitzungen und Sperren liegen im Speicher: Ein Neustart meldet alle ab, mehrere Prozesse bräuchten einen gemeinsamen Speicher.
- Hinter einem Proxy sieht das Backend dessen Adresse, solange `server.forward-headers-strategy` nicht gesetzt ist. Dann könnten Fremde einen Benutzernamen für eine Minute sperren.
- Für den Betrieb ist HTTPS nötig, sonst sind Passwort und Cookie mitlesbar.
