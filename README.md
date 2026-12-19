# CinUI (Cinematic UI Manager)

Ein Foundry VTT Modul (v13/v14), das die Benutzeroberfläche auf Story-Szenen komplett ausblendet (Opacity 0) und auf Battlemaps ([BM]) oder im Kampf automatisch wieder einblendet.

## Features
- **Szenen-Tag-Erkennung:** Blendet das UI automatisch ein, wenn ein konfigurierbarer Tag (Standard: [BM]) im Szenen- oder Navigationsnamen steht.
- **Automatische Kampf-Erkennung:** Blendet das UI bei einem aktiven Combat Encounter automatisch ein.
- **Individuelle Steuerung pro Spieler:** Jeder Spieler kann pro UI-Bereich wählen zwischen *Immer sichtbar*, *Nur auf [BM] & im Kampf* oder *Immer auf 0 ausblenden*.
- **DM-Ausnahme & Hover:** Der Spielleiter kann die Ausblendung für sich deaktivieren; ausgeblendete Elemente lassen sich optional per Maus-Hover einblenden.

## Installation über Manifest-URL
```text
https://github.com/Tobga-cloud/CinUI/releases/latest/download/module.json
```