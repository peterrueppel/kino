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

## Arbeiten mit der Fabrik

```
/discover                                          # Domäne schärfen (abgeschlossen)
/design-context Programm                           # Modell ausarbeiten, API-Vertrag erzeugen
/implement-slice Programm FilmAnlegen
/verify
```

Voraussetzung: Die Fabrik liegt unter dem Pfad aus `.claude/settings.json` und die Plugins sind aktiviert (`/plugin`).
