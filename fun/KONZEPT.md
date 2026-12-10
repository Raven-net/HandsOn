# Fun — Spatial Hand Lab (Modulare Architektur)

Dieser Ordner enthält die eigenständige, modular aufgebaute **Fun**-Webseite (entstanden aus dem ursprünglichen Single-File-Prototyp). Sie bündelt spielerische und kreative Hand-Tracking-Module mit einheitlicher Smartboard- & iPad-Oberfläche.

## Enthaltenen Module (`fun/js/modules/`)

| Datei | Modul | Beschreibung |
| :--- | :--- | :--- |
| `strings.js` | **Air Strings** | Luft-Saiten-Instrument (Karplus-Strong-Synthesizer, 5 Stimmen, 3 Tonleitern, 2-Hand-Spannen, Zupfen, Wegwerfen & Funken) |
| `hologram.js` | **3D Hologram** | 6 prozedurale Neon-3D-Objekte (Core, Torus, DNA, Atom, Saturn, Koffein) mit Trackball-Rotation, Zoom & Exploded View |
| `field.js` | **Force Field** | 1.400 Partikel mit Handfeldern (Schutzschild, Schwarzes Loch, Galaxie-Wirbel), 2-Hand-Plasma-Lichtbogen & Supernova-Pulse |
| `draw.js` | **Air Draw** | 3D-Luft-Kalligrafie auf Zeichenblatt (Blanko/Kariert/Liniert), 5 Tinten inkl. Prism-Neigungsfarbe, Tiefen-Strichbreite & Spiegel-Symmetrie |

## Neues Fun-Modul hinzufügen (Plug-in-Prinzip)

Das Framework erzeugt **Start-Karten**, **Topbar-Tabs**, **Dock-Buttons** und **Gesten-Legenden** vollständig dynamisch aus allen registrierten Modulen. Um ein neues Modul hinzuzufügen, reichen **2 Schritte**:

1. Neue Datei unter `fun/js/modules/mein-modul.js` anlegen und `FunLab.registerModule({ ... })` aufrufen:

```js
(function (global) {
  "use strict";
  const FL = (global.FunLab = global.FunLab || {});

  FL.registerModule({
    id: "mein-modul",
    name: "Mein Modul",
    short: "Mein Modul",
    tag: "Spiel",
    accent: "#f472b6",
    desc: "Kurze Beschreibung für die Start-Übersicht.",

    init(w, h) {},
    resize(w, h, prevW, prevH) {},
    reset(w, h) {},
    getGestures() {
      return [{ key: "Pinch", val: "Aktion auslösen" }];
    },
    getDockItems() {
      return [{ id: "mm-reset", label: "Reset", active: false, action: (w, h) => {} }];
    },
    onSnap(origin) {},
    update(dt, nowMs, hands, w, h) {},
    render(ctx, nowMs, hands) {},
    onPointerDown(x, y) {},
    onPointerMove(x, y) {},
    onPointerUp() {}
  });
})(window);
```

2. In `fun/index.html` vor `js/app.js` eine einzige `<script>`-Zeile einfügen:

```html
<script src="js/modules/mein-modul.js"></script>
```

## URL-Parameter (Direktlinks & Portal-Integration)

- `fun/` → Startbildschirm mit Modul-Übersicht und Wahl zwischen **Fingergesten (Kamera)** und **Touch / Maus**
- `fun/?mode=camera` → Startet direkt im Hand-Tracking-Modus (überspringt den Startbildschirm)
- `fun/?mode=touch` → Startet direkt im Touch-/Maus-Modus
- `fun/?modul=hologram&mode=camera` → Öffnet gezielt ein Modul im gewählten Modus
