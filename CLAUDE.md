# Kino

Dieses Projekt wird mit der KI-Fabrik (`ai-fabric`) gebaut. Stack und Methodik stehen in `fabric.yaml`.

- Prozess und Phasen: Skill `fabric-process:delivery-process`; Commands `/discover`, `/design-context`, `/implement-slice`, `/verify`
- Quelle der Wahrheit ist `konzeption/domain/`. Erst das Modell ändern, dann den Code.
- API-Verträge in `umsetzung/contracts/openapi/` werden aus dem Modell abgeleitet, nie zuerst im Code geändert.
