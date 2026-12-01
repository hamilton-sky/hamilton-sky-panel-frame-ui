---
"panel-frame-ui": minor
---

Add named color palettes. `PaletteProvider` keeps a preferred dark and light palette and shows the one for the current theme; `PalettePicker` renders them as swatches; `getPaletteBootstrapScript` applies the saved one before paint. Ten palettes ship in `styles/palettes.css` (Nord, Mocha, Solarized, Dracula, Rosé Pine, Solarized Light, Latte, Paper, Rosé Pine Dawn, Mint), and an app's own look can be offered first as its default.
