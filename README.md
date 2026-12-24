# Kino

Kinosystem für Programmplanung und Sitzplatzreservierung, gebaut mit der KI-Fabrik `ai-fabric`.

| Ordner | Inhalt |
|---|---|
| `fabric.yaml` | Methodik und Stack (Backend java-spring, Frontend angular) |
| `domain/` | Fachlichkeit: Glossar, Context Map, Modelle je Bounded Context |
| `contracts/openapi/` | API-Verträge, aus den Modellen abgeleitet |
| `backend/` | Spring-Boot-Anwendung (modularer Monolith) |
| `frontend/` | Angular-Anwendung |
| `docs/decisions/` | Architekturentscheidungen |

## Arbeiten mit der Fabrik

```
/discover                                          # Domäne schärfen (Entwurf liegt vor)
/design-context Reservierung                       # Modell ausarbeiten, API-Vertrag erzeugen
/implement-slice Reservierung SitzplaetzeReservieren
/verify
```

Voraussetzung: Die Fabrik liegt unter dem Pfad aus `.claude/settings.json` und die Plugins sind aktiviert (`/plugin`).
