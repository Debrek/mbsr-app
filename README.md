# Achtsamkeit – MBSR-Übungen als Web-App

Angeleitete Meditationen eines MBSR-Kurses zum Anhören – auf iPhone und Android, auch offline.

**App:** https://debrek.github.io/mbsr-app/

## Entwicklung

```sh
npm install      # einmalig
npm run dev      # lokal starten: http://localhost:5173
npm run check    # Typprüfung
npm run build    # Produktionsbuild nach dist/
```

Jeder Push auf `main` wird automatisch geprüft, gebaut und auf GitHub Pages veröffentlicht
(siehe `.github/workflows/deploy.yml`).

Namen der Kursleiterin und des Kurses: `src/config.ts`.

Eine ausführliche Anleitung zum Betrieb folgt.
