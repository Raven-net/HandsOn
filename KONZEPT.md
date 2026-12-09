# Konzept: Physik-Gestenlabor für das Smartboard

## 1. Leitidee & Zielsetzung

Das **Physik-Gestenlabor** (`index.html`, direkt bereit für GitHub Pages) baut auf dem ursprünglichen Hand-Tracking-Prototyp (`prototyp/index.html`) auf und überführt die kamerabasierte 21-Punkt-Handerkennung in ein fokussiertes, unterrichtstaugliches Demonstrations- und Experimentierwerkzeug für den **Physikunterricht (Sekundarstufe I & II am Gymnasium)**.

Abstrakte physikalische Konzepte — wie elektrische Felder, Welleninterferenz, Strahlengänge, Orbitalmechanik oder dreidimensionale Magnetkräfte — werden durch gezielte **Pinch-Interaktion** unmittelbar steuerbar, ohne dass das Kamerabild ablenkt oder versehentliche Handbewegungen die Modelle verstellen.

---

## 2. Smartboard-, Ergonomie- & Datenschutzkonzept

1. **Kein Kamerabild sichtbar (Privacy-by-Design)**
   - Die Webcam arbeitet ausschließlich im Hintergrund als Eingabesensor für MediaPipe (`<video>` ist unsichtbar).
   - Auf der Präsentationsfläche erscheinen ausschließlich das physikalische Modell und die getrackten Hände in einer **halbtransparenten, handähnlichen 21-Punkt-Darstellung** (weiche Handflächen-Silhouette, verjüngende Fingerglied-Kapseln und klar erkennbare innere Knochen-Glieder & Gelenke).

2. **Neutraler Hintergrund (Dunkel & Hell)**
   - **Neutral Dunkel (Standard):** Tiefes Schiefergrau (`#12161e`) für maximalen Kontrast bei Feldlinien, Lichtstrahlen und Wellen.
   - **Neutral Hell (`T`):** Blendfreies Studio-Hellgrau (`#f2f4f7`) für helle Tageslicht-Smartboards.
   - Optionales neutrales Koordinatenraster (`G`).

3. **Obere Bedienleisten & Air-Pinch-Klick**
   - Sowohl die Modul-Navigation (`#topbar`) als auch die kontextbezogene Modul-Werkzeugleiste (`#module-dock`) sitzen **im oberen Bildbereich**.
   - Dadurch bleibt beim Ansteuern der Schaltflächen die gesamte Handfläche zuverlässig im Erfassungsbereich der Kamera, während Daumen und Zeigefinger oben den **Pinch-Klick** ausführen.
   - Ein eigenes transparentes Hand-Overlay-Canvas (`#hand-canvas`) liegt **über** den oberen Leisten, sodass die Fingerspitzen und der Pinch-Cursor beim Zielen und Klicken jederzeit frei sichtbar sind (inkl. Hover-Hervorhebung und Klick-Ripple).

4. **Tafelbild-Einfrieren & Dual-Steuerung**
   - **Pause / Einfrieren (`Leertaste`):** Hält die Simulation exakt an; die getrackten Hände dienen weiter als leuchtender Zeiger.
   - **Dual-Input:** Vollständige Bedienung sowohl per **Air-Pinch** vor der Kamera als auch per **Smartboard-Touch / Maus**.

---

## 3. Einheitliche Pinch-Gestensprache (keine versehentlichen Bewegungen)

Offene Hände oder geschlossene Fäuste beim Erklären vor der Klasse bewegen **niemals** versehentlich Objekte. Jede Interaktion erfolgt bewusst über den **Pinch** (Daumen- & Zeigefingerspitze zusammendrücken):

| Aktion | Verhalten |
| :--- | :--- |
| **Offene Hand bewegen** | Frei über das Smartboard zeigen; über greifbaren Objekten oder oberen Buttons erscheint ein dezenter Hover-Hinweis. |
| **1× Pinch auf oberen Button** | Klickt Modul-Tabs, Presets, Polung, Phase, Explosion, Pause oder Theme per Air-Pinch an (ohne das Modell dahinter auszulösen). |
| **1× Pinch auf Modell-Objekt** | Rastet gezielt an Ladungen (`+q`/`−q`), Probeladung (`q₀`), Wellenerregern (`E₁`/`E₂`), Messsonde, Gegenstand (`G`), Brennpunkt (`F`) oder 3D-Modell ein und bewegt/dreht es bis zum Loslassen. |
| **2× Pinch (beide Hände)** | Skaliert kontinuierliche Parameter: Wellenlänge $\lambda$, Brennweite $f$, Zentralmasse $M$ oder 3D-Zoom & Neigung. |

---

## 4. Die 5 Physik-Module

1. **Elektrische Felder (`efield` · EF/Q1):** RK4-Feldlinien mit Pfeilen, Echtzeit-Äquipotentiallinien, Vektorraster, Dipol / Gleichnamig / Quadrupol / Plattenkondensator, Probeladung $q_0$ mit $\vec{F}=q_0\vec{E}$. Ladungen & $q_0$ gezielt per Pinch greifen; Polung `±` oben per Pinch schalten.
2. **Wellen & Interferenz (`waves` · Q1):** 2D-Wellenwanne (Echtzeit-Superposition, Interferenz-Hyperbeln, Gangunterschieds-Messsonde $\Delta s/\lambda$, 2× Pinch für $\lambda$, Gegenphase $\pi$ oben) & 1D-Stehende Welle ($n=1\dots 6$, Teilwellen, optionaler Oberton-Sinus per `A`).
3. **Geometrische Optik (`optics` · Sek I/II):** Sammellinse (inkl. Lupe für $g<f$), Zerstreuungslinse, Hohlspiegel (3 Hauptstrahlen) sowie Snellius-Brechung inkl. Grenzwinkel $\alpha_G$ und Totalreflexion. Gegenstand $G$, Brennpunkt $F$ und Laserwinkel $\alpha$ präzise per Pinch verstellen.
4. **Gravitation & Kepler (`gravity` · EF/Q1):** Velocity-Verlet-Integrator, Keplerscher Flächensatz (farbige Sektoren gleicher Zeit), 3-Bahnen-System, kosmische Geschwindigkeiten ($v_1, v_2$), Kraft-/Geschwindigkeitsvektoren & Raumzeitgitter. Planeten per Pinch-Slingshot abwerfen, Masse $M$ per 2× Pinch skalieren.
5. **3D-Magnetfeld & Modelle (`magnet3d` · Q1/Q2):** 3D-Lorentzkraft-Helix & Kreisbahn ($\vec{v}, \vec{B}, \vec{F}_L$ Drei-Finger-Regel), Spule (Solenoid), Bohrsches Atommodell mit Photonenübergängen und NaCl-Kristallgitter. 1× Pinch dreht frei im 3D-Raum, 2× Pinch zoomt/neigt, Explosionsansicht & Ladungsvorzeichen oben per Pinch umschaltbar.

---

## 5. Projektstruktur (GitHub-Pages-ready)

```text
Hand-Tracking/
├── index.html              # Hauptseite: Physik-Gestenlabor (GitHub Pages Einstieg)
├── KONZEPT.md              # Didaktisches & technisches Konzept
├── prototyp/
│   └── index.html          # Ursprünglicher Hand-Tracking-Prototyp (unverändert archiviert)
├── css/
│   └── physik.css          # Neutrales Smartboard-UI (Dunkel & Hell, obere Leisten, Air-Pinch Hover)
└── js/
    ├── core.js             # Themes, Mathe/3D-Utilities, One-Euro-Filter, Didaktik-Audio
    ├── hand-tracker.js     # MediaPipe ohne Kamerabild, handähnliche Darstellung & Air-Pinch-UI
    ├── app.js              # Hauptsteuerung, HUD, Shortcuts, Dual-Input
    └── modules/
        ├── efield.js       # Modul 1: Elektrische Felder
        ├── waves.js        # Modul 2: Wellen & Interferenz
        ├── optics.js       # Modul 3: Geometrische Optik & Brechung
        ├── gravity.js      # Modul 4: Gravitation & Kepler-Bahnen
        └── magnet3d.js     # Modul 5: 3D-Lorentzkraft, Spule, Atom & Kristall
```
