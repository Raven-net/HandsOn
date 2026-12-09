# Konzept: Physik-Gestenlabor — Gymnasiale Oberstufe Niedersachsen

## 1. Leitidee & Zielsetzung

Das **Physik-Gestenlabor** (`index.html`, direkt bereit für GitHub Pages) überführt das 21-Punkt-Hand-Tracking aus dem ursprünglichen Prototyp (`prototyp/index.html`) in eine systematisch auf das **Kerncurriculum Physik für die gymnasiale Oberstufe in Niedersachsen (Stand 2022 — E-Phase & Q-Phase, gA/eA)** abgestimmte Smartboard-Plattform.

Schlüsselexperimente und abstrakte Modelle aller fünf zentralen Inhaltsbereiche lassen sich gezielt per **Pinch** (Daumen + Zeigefinger zusammendrücken) oder per **Smartboard-Touch / Maus** steuern — auf einem ruhigen, neutralen Hintergrund und **vollständig ohne sichtbares Kamerabild**.

---

## 2. Smartboard-, Ergonomie- & Datenschutzprinzipien

1. **Privacy-by-Design (Kein Kamerabild sichtbar):** Die Webcam arbeitet ausschließlich lokal im Browser als Sensor für MediaPipe (`<video>` ist unsichtbar). Auf der Bühne erscheinen nur das physikalische Modell und eine halbtransparente, handähnliche 21-Punkt-Darstellung mit klar erkennbaren Fingergliedern und Gelenken.
2. **Reine Pinch-Steuerung:** Offene Hände beim Erklären vor der Klasse lösen keinerlei Objektbewegungen aus (nur dezente Hover-Markierungen). Erst der bewusste **Pinch** rastet an Objekten, Labor-Schiebereglern oder oberen Schaltflächen ein.
3. **Obere 2-Ebenen-Navigation & Air-Pinch-Klick:**
   - **Zeile 1 (`#topbar`):** Die **5 Themengebiete der Oberstufe** plus ein Themen-Übersichts-Button (`Themen` / Taste `M`) und Smartboard-Werkzeuge (`Pause`, `Raster`, `Formeln`, `Ton`, `Hell/Dunkel`, `Vollbild`, `?`).
   - **Zeile 2 (`#module-dock`):** Direkte Modul-Auswahl innerhalb des gewählten Themengebiets sowie die Presets & Parameter-Buttons des aktiven Experiments.
   - Das transparente Hand-Overlay (`#hand-canvas`) liegt **über** den oberen Leisten, sodass die Fingerspitzen beim Air-Pinch-Klick auf alle Buttons und im Themen-Drawer jederzeit frei sichtbar sind.
4. **Neutraler Hintergrund & Tafelbild-Modus:** Umschaltbar zwischen **Neutral Dunkel** (Standard) und **Neutral Hell** (`T`) inkl. optionalem Messraster (`G`). Mit der `Leertaste` wird jede Simulation als Tafelbild eingefroren, während die getrackten Hände als leuchtender Zeiger aktiv bleiben.

---

## 3. Zuordnung zum Kerncurriculum Physik Niedersachsen (GOST 2022)

### 1. Mechanik & Schwingungen *(E-Phase / Übergang Q1)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Harmonische Schwingungen** | `js/modules/oscillation.js` | Federpendel ($T=2\pi\sqrt{m/D}$) & Fadenpendel ($T=2\pi\sqrt{l/g}$), Dämpfung, synchrones Zeigermodell, Live-$y(t)/v(t)/a(t)$-Oszilloskop & Energiebalken ($E_{\text{pot}}, E_{\text{kin}}, E_{\text{ges}}$). **Pinch:** Masse direkt auslenken, Regler für $D/l$ und $m$. |
| **Gravitation & Kepler-Bahnen** | `js/modules/gravity.js` | Zentralkraftbewegung, 1.–3. Keplersches Gesetz (Flächensatz-Sektoren), kosmische Geschwindigkeiten ($v_1, v_2$). **Pinch:** Slingshot-Abwurf mit $\vec{v}_0$, `2× Pinch` für Zentralmasse $M$. |

### 2. Elektrische & Magnetische Felder, Induktion *(Q-Phase — gA/eA)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Elektrische Felder & Kondensator** | `js/modules/efield.js` | Homogenes/inhomogenes E-Feld, RK4-Feldlinien, Äquipotentiallinien, Vektorraster, Dipol/Quadrupol/Plattenkondensator, Probeladung $q_0$. **Pinch:** Ladungen & $q_0$ greifen, Polung `±` oben schalten. |
| **3D-Lorentzkraft, Spule & Atom** | `js/modules/magnet3d.js` | 3D-Lorentzkraft ($\vec{F}_L = q(\vec{v}\times\vec{B})$, Drei-Finger-Regel auf Kreis-/Helixbahn), Spule (Solenoid), Bohrsches Atommodell & NaCl-Kristall. **Pinch:** 1× 3D-Drehen, 2× Zoom/Neigen, Explosion oben schalten. |
| **Induktion & Lenzsche Regel** | `js/modules/induction.js` | Induktionsgesetz ($U_{\text{ind}} = -N\dot{\Phi}$), Lenzsche Gegenkraft, Zeiger-Voltmeter, Glühlampe, Dual-Oszilloskop $\Phi(t)$ & $U_{\text{ind}}(t)$, Generator-Leiterschleife. **Pinch:** Stabmagnet schnell/langsam durch Spule führen oder Leiterschleife drehen. |
| **Millikan & Elektronenstrahl** | `js/modules/millikan.js` | **Millikan-Schwebemethode** ($q=mgd/U=n\cdot e$) mit Kraftvektoren und Live-Quantelungs-Diagramm; **Elektronenstrahl im Querfeld** (Braunsche Röhre, Parabelbahn). **Pinch:** Regler für $U$, $U_B$ und $U_A$. |

### 3. Schwingungen, Wellen & Wellenoptik *(Q-Phase / E-Phase)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **2D-Wellenwanne & Stehende Welle** | `js/modules/waves.js` | Zwei-Quellen-Interferenz mit Hyperbeln & Gangunterschieds-Sonde $\Delta s/\lambda$, Gegenphase $\Delta\varphi=\pi$, 1D-Eigenmoden ($n=1\dots 6$, Teilwellen, optionaler Oberton-Sinus). **Pinch:** $E_1, E_2$, Sonde greifen; `2× Pinch` für $\lambda$. |
| **Doppelspalt, Einzelspalt & Gitter** | `js/modules/slit.js` | Exakte Fraunhofer-Beugung & Interferenz ($N=1, 2, 4, 12$), Echtfarben-Beobachtungsschirm, Einzelspalt-Einhüllende, Ordnungen $k$. **Pinch:** Laser-Spektralregler $\lambda$ (380–740 nm), Spaltabstand $g$ & Mess-Fadenkreuz. |
| **Geometrische Optik & Brechung** | `js/modules/optics.js` | Sammellinse (inkl. Lupe $g<f$), Zerstreuungslinse, Hohlspiegel (3 Hauptstrahlen), Snellius-Brechung & Totalreflexion ($\alpha_G$). **Pinch:** Gegenstand $G$, Brennpunkt $F$ (`2× Pinch`) & Laserwinkel $\alpha$. |

### 4. Quantenobjekte & Atomhülle *(Q-Phase — gA/eA)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Photoeffekt (Gegenfeldmethode)** | `js/modules/photoeffect.js` | Vakuum-Photozelle (Cs, Na, K, Zn), Photonen bis in den UV-Bereich, im Gegenfeld umkehrende Elektronen, Strommesser $I$, Live-**Einstein-Gerade** $E_{\text{kin,max}}(f) = hf - W_A$ mit Messpunkt-Speicher. **Pinch:** Regler für $\lambda$, $U_G$ und Intensität. |

### 5. Atomkern & Radioaktivität *(Q-Phase — gA/eA)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Kernzerfall & Strahlungsablenkung** | `js/modules/nuclear.js` | **Zerfallsgesetz** (400 stochastisch zerfallende Kerne, $N(t)$-Kurve linear & halblogarithmisch $\ln N$, Halbwertszeit-Stufen, optionaler Geiger-Klick) sowie **$\alpha/\beta^-/\gamma$-Strahlung im B-Feld** mit verschiebbaren Papier-/Alu-/Blei-Absorbern. **Pinch:** $T_{1/2}$-/$B$-Regler & Absorberplatten direkt in den Strahl schieben. |

---

## 4. Projektstruktur (GitHub Pages)

```text
Hand-Tracking/
├── index.html                    # Hauptseite (GitHub Pages Einstieg)
├── KONZEPT.md                    # Curriculum- & Technik-Konzept (dieses Dokument)
├── prototyp/
│   └── index.html                # Ursprünglicher Hand-Tracking-Prototyp
├── css/
│   └── physik.css                # Neutrales Smartboard-UI (Dunkel/Hell, obere Leisten, Drawer)
└── js/
    ├── core.js                   # Themes, 3D-Mathe, Spektralfarben, Pinch-Slider, One-Euro, Audio
    ├── hand-tracker.js           # Privacy-Tracking, handähnliche Darstellung & Air-Pinch-UI
    ├── app.js                    # Curriculum-Navigation (5 Gebiete / 11 Module), HUD & Loop
    └── modules/
        ├── oscillation.js        # Harmonische Schwingungen (Feder-/Fadenpendel)
        ├── gravity.js            # Gravitation & Kepler-Bahnen
        ├── efield.js             # Elektrische Felder & Plattenkondensator
        ├── magnet3d.js           # 3D-Lorentzkraft, Spule, Bohr-Atom & Kristallgitter
        ├── induction.js          # Induktion & Lenzsche Regel (+ Generator)
        ├── millikan.js           # Millikan-Versuch & Elektronenstrahl im Querfeld
        ├── waves.js              # 2D-Wellenwanne & 1D-Stehende Welle
        ├── slit.js               # Doppelspalt, Einzelspalt & Optisches Gitter
        ├── optics.js             # Geometrische Optik & Snellius-Brechung
        ├── photoeffect.js        # Photoeffekt (Gegenfeldmethode & Einstein-Gerade)
        └── nuclear.js            # Radioaktiver Zerfall & α/β⁻/γ-Strahlungsablenkung
```
