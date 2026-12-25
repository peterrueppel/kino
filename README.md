# Kino

Kinosystem für Programmplanung und Sitzplatzreservierung, gebaut mit der KI-Fabrik `ai-fabric`.

| Ordner | Inhalt |
|---|---|
| `fabric.yaml` | Methodik und Stack (Backend java-spring, Frontend angular) |
| `konzeption/domain/` | Fachlichkeit: Glossar, Context Map, Modelle je Bounded Context |
| `umsetzung/contracts/openapi/` | API-Verträge, aus den Modellen abgeleitet |
| `umsetzung/backend/` | Spring-Boot-Anwendung (modularer Monolith) |
| `umsetzung/frontend/` | Angular-Anwendung |
| `umsetzung/e2e/` | Systemtests im Browser |
| `konzeption/stories/` | User Stories mit Akzeptanztests |
| `konzeption/ux/` | Abgestimmte Bedienung: Seiten, Spezifikationen, Entwürfe |
| `konzeption/docs/architektur/` | Architekturdokumentation, aus den Modellen erzeugt |
| `konzeption/docs/decisions/` | Architekturentscheidungen |

## Lokal ausprobieren mit Testdaten

```bash
cd umsetzung/backend && ./mvnw spring-boot:run      # http://localhost:8080
cd umsetzung/frontend && npm start                  # http://localhost:4200
cd umsetzung/e2e && npm run testdaten               # füllt das leere Backend
```

Der Testdatenstand steht in `umsetzung/e2e/testdaten/programm.mjs`: 12 Filme aus den Kinos im Dezember 2026 mit Filmplakat, 4 Säle und das Programm der aktuellen und der beiden folgenden Kinowochen (die dritte als Entwurf), dazu verkaufte Kinokarten. Die Datenbank liegt im Speicher: Ein Neustart des Backends leert sie, danach die Testdaten neu laden.

- Kinobesucher: <http://localhost:4200>, ohne Anmeldung
- Personal: <http://localhost:4200/anmelden> als `kinomanager`, `kinoadmin`, `kasse` oder `einlass`, Passwort jeweils `kino-test`. Diese Benutzer gibt es nur im Profil `lokal`, das `spring-boot:run` einstellt
- Die Filmplakate lädt der Browser von kino.de, filmstarts.de und themoviedb.org, dafür braucht er Internet. Sie sind urheberrechtlich geschützt und nur für lokale Tests verlinkt.

## Einlass auf dem Handy erproben

Browser geben die Kamera nur über HTTPS frei. Backend und Testdaten wie oben, dazu mit der IPv4-Adresse des Rechners im WLAN:

```bash
cd umsetzung/frontend && npm run start:https -- 192.168.178.61
```

Unter WSL muss Windows den Port einmalig ins WLAN durchreichen, in einer PowerShell als Administrator:

```powershell
netsh interface portproxy add v4tov4 listenaddress=192.168.178.61 listenport=4300 connectaddress=127.0.0.1 connectport=4300
New-NetFirewallRule -DisplayName "Kino Probe" -Direction Inbound -Protocol TCP -LocalPort 4300 -RemoteAddress LocalSubnet -Action Allow
```

Auf dem Handy im selben WLAN `https://192.168.178.61:4300/anmelden` öffnen und die Warnung zum selbst ausgestellten Zertifikat bestätigen. Nach der Probe wieder schließen, denn die Passwörter sind öffentlich bekannt:

```powershell
netsh interface portproxy delete v4tov4 listenaddress=192.168.178.61 listenport=4300
Remove-NetFirewallRule -DisplayName "Kino Probe"
```

## Arbeiten mit der Fabrik

```
/discover                                          # Domäne schärfen (abgeschlossen)
/design-context Programm                           # Modell ausarbeiten, API-Vertrag erzeugen
/implement-slice Programm FilmAnlegen
/verify
```

Voraussetzung: Die Fabrik liegt unter dem Pfad aus `.claude/settings.json` und die Plugins sind aktiviert (`/plugin`).
