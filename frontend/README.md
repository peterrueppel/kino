# Kino: Oberfläche

Angular-Oberfläche (Binding `angular`). Braucht Node.js ab 22.12.

```bash
npx npm@11 ci                 # Pakete (npm 9 scheitert beim Neuauflösen der Abhängigkeiten)
npm start                     # http://localhost:4200, /api geht an http://localhost:8080
npm run build
npm test -- --watch=false
npx eslint src/app            # Schichtenprüfung
npm run api                   # Typen aus dem API-Vertrag neu erzeugen
```
