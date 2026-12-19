# UNO UNIVERSE — The Ultimate UNO Collection

Ein modernes, umfangreiches digitales Kartenspiel mit **11 UNO-Varianten**, eigenem Regel-Editor, Multiplayer-Lobbys, Bots in 4 Schwierigkeitsgraden, Fortschrittssystem und kosmetischer Sammlung.

## Spielmodi

### Klassische Varianten
- **Classic UNO** — Das traditionelle UNO mit Farben, Zahlen, Aussetzen, Richtungswechsel, +2, +4 und Farbwahl.
- **UNO Flip** — Doppelseitige Karten mit heller und dunkler Seite.
- **UNO No Mercy** — Hohe Strafkarten (+6, +10), Discard All, Wild Roulette, 7-0-Regel, Stapeln und Eliminierung ab 25 Karten.
- **UNO All Wild** — 100% Wild-Aktionskarten (gezieltes +2, Reverse +4, Doppel-Skip, Handtausch).
- **UNO Teams** — 2v2 / 3v3 Teamspiel mit Bot-Synergien.

### Erweiterte Varianten
- **UNO Chaos** — Zufällige Chaos-Ereignisse und Sonderkarten.
- **UNO Speed** — Rasantes Spiel mit 8s Zug-Timer und Jump-In.
- **UNO Reverse** — Extra viele Richtungswechsel; Reverse kontert Strafstapel.
- **UNO Survival** — Eliminierung ab 15 Karten, Last Standing.
- **UNO Stack** — Alle Strafkarten beliebig stapelbar.
- **UNO Challenge** — Laufende Missionen mit Gratis-Abwurf als Belohnung.

### Custom Game Editor
Erstelle eigene Regelwerke, speichere Presets lokal und teile sie per Share-Code (`UNO-...`).

## Lokal starten

**Voraussetzung:** Node.js (oder Bun)

```bash
npm install
npm run dev
```

Danach im Browser unter `http://localhost:3000` öffnen.

## Build & Typcheck

```bash
npm run lint
npm run build
```

## GitHub Pages Deployment

Das Projekt enthält einen fertigen GitHub-Actions-Workflow (`.github/workflows/deploy.yml`).
1. In GitHub unter **Settings → Pages → Build and deployment → Source** auf **GitHub Actions** stellen.
2. Nach jedem Push auf `main` wird UNO UNIVERSE automatisch gebaut und unter `https://niemand-nxs.github.io/UNO-UNIVERSE/` veröffentlicht.
