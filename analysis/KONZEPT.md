# Konzept: Analysis-Gestenlabor — Gymnasiale Oberstufe Niedersachsen (Jg. 11 & eA / LK)

## 1. Leitidee & Zielsetzung

Das **Analysis-Gestenlabor** (`analysis/index.html`, direkt bereit für GitHub Pages unter `/analysis/`) überträgt das datenschutzkonforme 21-Punkt-Hand-Tracking- und Smartboard-Konzept des Physik-Gestenlabors auf den Inhaltsbereich **Analysis der gymnasialen Oberstufe in Niedersachsen** — von den **Grundlagen der Differentialrechnung aus der Einführungsphase (Jahrgang 11)** bis zu allen zentralen Kompetenzen des **erhöhten Anforderungsniveaus (eA / LK)**.

Jedes der 10 interaktiven Module bietet neben der direkten Kurven- und Parametersteuerung ein **per Finger-Pinch bedienbares Erläuterungs-Drop-Down-Menü (`Erläuterungen ▾`)**, das rechts neben dem laufenden Graphen ausklappt und Live-Diagnose, anschauliche Erklärung, Definitionen/Sätze, Abitur-Rechenschema sowie typische Fehlerquellen liefert.

---

## 2. Smartboard-, Pinch- & Datenschutzprinzipien

1. **Kein sichtbares Kamerabild (Privacy-by-Design):** MediaPipe läuft vollständig lokal im Browser auf einem unsichtbaren `<video>`-Sensor; sichtbar sind nur die mathematische Visualisierung und die transparente Hand-Darstellung.
2. **Reine Finger-Pinch-Steuerung:** Offene Hände lösen nichts versehentlich aus. Erst der gezielte Pinch (Daumen + Zeigefinger) greift Kurvenpunkte ($P, Q, a, b, H, T, f_0, S$), Regler, das 3D-Rotationsmodell oder UI-Schaltflächen.
3. **Finger-Pinch Drop-Down für Erläuterungen (`E`):**
   - Über den Button **`Erläuterungen ▾`** in der oberen Leiste (oder direkt an der Formel-Karte) klappt rechts das Erläuterungs-Menü auf.
   - **Auto-Akkordeon:** 4 klar gegliederte Abschnitte sind ohne mühsames Scrollen per Air-Pinch auf- und zuklappbar; der Graph links daneben bleibt dabei live interaktiv!
   - **Live-Bezug:** Das grüne Diagnose-Banner im Drop-Down passt sich in Echtzeit an den aktuellen Zustand im Graphen an (z.B. Knickstelle, Sattelpunkt, Konvergenz/Divergenz, Optimum).
   - **Direktlinks für Schüler:** Über URL-Anker wie `analysis/#rotation3d` oder `analysis/?modul=diff-basics` lässt sich gezielt ein bestimmtes Thema vorauswählen.

---

## 3. Zuordnung zum Kerncurriculum Mathematik Niedersachsen (GOST — Jg. 11 & eA)

### 0. Einstieg Analysis *(Sek I — Jahrgang 10)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Quadratische Funktionen (Parabeln & pq-Formel)** | `js/modules/jg10-quad.js` | Scheitelpunktform $a(x-d)^2+e$ (Scheitel $S$ & Streckpunkt $a$ ziehen, Verschieben/Strecken/Spiegeln), Faktorform mit 2 ziehbaren Nullstellen (inkl. doppelter NST) sowie $pq$-Formel ($x^2+px+q$) mit visueller Symmetrieachse $-p/2$ und Diskriminante $D$. |
| **Potenzfunktionen & Nullstellen (Grad 2–4)** | `js/modules/jg10-poly.js` | Transformationen $f(x)=a(x-d)^n+e$ ($n\in\{2,3,4\}$), Symmetrie, Globalverhalten sowie 3 ziehbare Nullstellen (einfach, doppelt = Berührpunkt, dreifach = Sattelstelle). |
| **Einheitskreis & Allgemeine Sinusfunktion** | `js/modules/jg10-trig.js` | Split-Screen Einheitskreis ↔ Sinus-/Cosinuswelle (Grad-/Bogenmaß, $\sin^2+\cos^2=1$) sowie allgemeine Sinusfunktion $a\sin(b(x-c))+d$ mit allen 4 Parametern, Periodenklammer & $\cos(x)=\sin(x+\frac{\pi}{2})$. |
| **Exponentialfunktionen, Wachstum & Logarithmus** | `js/modules/jg10-exp.js` | $c\cdot a^x$ (Bakterien, Zinseszins, Zerfall) mit visuellen Verdopplungs-/Halbwerts-Stufen ($T_2/T_{1/2}$), Linear-Vergleich, Zielwert-Logarithmus sowie Umkehrfunktion $a^x \leftrightarrow \log_a(x)$ gespiegelt an $y=x$. |

### 1. Grundlagen Differentialrechnung *(Einführungsphase — Jg. 11)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Sekante, Tangente & Ableitungsbegriff** | `js/modules/diff-basics.js` | Mittlere vs. lokale Änderungsrate, Differenzen- und Differentialquotient ($h \to 0$), Steigungsdreieck, Tangente, Normale, grafisches Ableiten $f'(x)$ sowie Nicht-Differenzierbarkeit am Knick ($f(x)=\|x\|$). **Pinch:** $P$ & $Q$ direkt ziehen. |
| **Kurvendiskussion & NEW-Regel** | `js/modules/curve-sketch.js` | 3-fach synchronisierte Graphen $f, f', f''$, Monotonie- & Krümmungsintervalle, notwendige & hinreichende Kriterien (VZW), Null-, Extrem-, Wende- & Sattelpunkte. **Pinch:** Synchron-Scanner $x_0$ & Parameter $b, c$. |

### 2. e-/ln-Funktionen & Funktionsscharen *(Q-Phase — eA / LK)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **e-, ln- & Verknüpfte Funktionen** | `js/modules/exp-log.js` | Herleitung der Eulerschen Zahl $e$ über $f(x)=b^x$ vs. $f'(x)=\ln(b)b^x$, Umkehrfunktion $\ln(x)$ (Spiegelung an $y=x$), Produkt-/Kettenregel bei $(x+b)e^{-kx}$, Dominanz der $e$-Funktion & Gaußsche Glockenkurve. |
| **Funktionsscharen & Ortskurven** | `js/modules/param-family.js` | Scharfächer für $x e^{-ax}$, $x^3 - ax$ (Fallunterscheidung $a \gtrless 0$), $(x-a)e^{-x}$ und Parabelschar mit Fixpunkten & exakten Ortskurven der Extrem- und Wendepunkte. **Pinch:** Parameter $a$ oder direkt $H_a$ entlang der Ortskurve ziehen. |

### 3. Integralrechnung & Hauptsatz *(Q-Phase — eA / LK)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Ober-, Untersumme & Hauptsatz (HDI)** | `js/modules/integral-hdi.js` | Eigenständige Darstellung für Untersumme $U_n$, Obersumme $O_n$, Mittelwertsumme $M_n$ und Exakt; orientierter Flächeninhalt vs. $\int_a^b \|f(x)\|\,\mathrm{d}x$ sowie synchroner Graph der Integralfunktion $I_a(x) = \int_a^x f(t)\,\mathrm{d}t$ und Stammfunktionen $F(x)+C$. |
| **Flächen & Uneigentliche Integrale** | `js/modules/integral-apps.js` | Fläche zwischen zwei Graphen (mit Schnittpunkten) und **uneigentliche Integrale** (Typ 1 $z\to\infty$ & Typ 2 Polstelle $\varepsilon\to 0^+$) mit Live-Konvergenz-Diagramm $A(z)$ rund um $p=1$. |

### 4. Rotationskörper & Optimierung *(Q-Phase — eA / LK)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **3D-Rotationskörper um die x-Achse** | `js/modules/rotation3d.js` | $V = \pi\int_a^b (f(x))^2\,\mathrm{d}x$ als frei drehbares 3D-Modell (Paraboloid, Kegel, Kugel, Vase, Gabriels Horn $1/x$), Rotationswinkel $\varphi \in [0^\circ; 360^\circ]$ und Zylinderscheiben-Approximation. **Pinch:** 1× Drehen, 2× Zoomen. |
| **Extremwertprobleme mit Nebenbedingungen** | `js/modules/optimization.js` | Live-Split-Screen aus geometrischer Figur und Zielfunktion $Z(u)$ inkl. $Z'(u)$: Rechteck unter Parabel, materialsparende Konservendose ($V=1\,\text{L} \Rightarrow h=2r$) und Blechschachtel. |

### 5. Wachstums-DGL & Funktionsanpassung *(Q-Phase — eA / LK)*
| Modul | Datei | Lehrplanbezug & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Wachstumsmodelle & Differentialgleichungen** | `js/modules/growth-ode.js` | Exponentielles, beschränktes & **logistisches Wachstum** mit interaktivem **Richtungsfeld**, verschiebbarem $f_0$ (auch $f_0 > S$) und Sättigungsgrenze $S$, Wendepunkt bei $S/2$ und Rate $f'(t)$. |
| **Trassierung (C⁰/C¹/C²) & Steckbrief** | `js/modules/reconstruction.js` | Vergleich $C^0$ (Knick), $C^1$ (knickfrei, Krümmungssprung) und $C^2$ (krümmungsruckfrei, Grad 5) mit synchronem $f'/f''$-Monitor sowie interaktive 4×4-LGS-Steckbriefaufgabe (Grad 3). |

### 6. Über den Tellerrand — Uni-Math *(Ausblick · Hochschule)*
| Modul | Datei | Inhalt & Pinch-Steuerung |
| :--- | :--- | :--- |
| **3D-Gebirge, Tangentialebene & Gradient** | `js/modules/uni-surface.js` | 4 drehbare 3D-Flächen $z=f(x,y)$ (Gipfel/Täler, Sattelpunkt, Gauß-Glocke, Krater), interaktive 2D-Höhenlinienkarte, Tangentialebene, Gradient $\nabla f$ & KI-Gradientenabstieg („Murmel −∇f“). |
| **Fourier-Epizykel (Kreise zeichnen Formen)** | `js/modules/uni-fourier.js` | Rechteck (Gibbs-Phänomen), Sägezahn, Dreieck, Herz & **★ Eigene Form** (frei zeichnen → echte komplexe DFT in rotierende Kreise!). |
| **Taylor-Polynome & Konvergenzradius** | `js/modules/uni-taylor.js` | Exakte Taylor-Polynome $T_0 \dots T_{17}$ für $\sin(x)$, $e^x$, $\ln(1+x)$ und $\frac{1}{1+x^2}$ (komplexe Polstellen $\pm i$) mit sichtbaren Konvergenzmauern & Fehlerbalken. |
| **3D-Chaos (Attraktoren) & Hopf-Bifurkation** | `js/modules/uni-chaos.js` | Lorenz-Schmetterling & Aizawa-Torus frei drehbar mit Live-Schmetterlingseffekt ($\Delta_0 = 0{,}002$) sowie 2D-Hopf-Vektorfeld mit Grenzzyklus bei $\mu > 0$. |

### 7. Über den Tellerrand II — Uni-Math 2 *(Ausblick II · Hochschule)*
| Modul | Datei | Inhalt & Pinch-Steuerung |
| :--- | :--- | :--- |
| **Komplexe Zahlen, Euler & Mandelbrot/Julia** | `js/modules/uni2-complex.js` | Gaußsche Zahlenebene mit ziehbarem $z$, Potenzspirale $z^n$ (Satz von Moivre), Eulerscher Identität $e^{i\pi}+1=0$, 5. Wurzeln sowie Echtzeit-Split-Screen **Mandelbrot ↔ Julia** ($z_{k+1}=z_k^2+c$). |
| **Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik** | `js/modules/uni2-fractal.js` | 2-Hand-Zoom-Lupe bis $316\times$ (glatte Kurve vs. nirgends differenzierbare Weierstraß-Funktion), dynamischer Schmiegkreis samt Evolute am Wendepunkt sowie Kaffeetassen-Kaustik (Einhüllende / Nephroide & Kardioide). |
| **3D-Doppelintegral (Fubini) & Monte-Carlo** | `js/modules/uni2-integral3d.js` | Drehbares 3D-Riemann-Säulengebirge ($3\times 3$ bis $14\times 14$) & gleitende Fubini-Schnittscheibe $A(x_0)$ (inkl. 2D-Gauß-Glocke) sowie Live-Monte-Carlo-Regen für $\pi$, $\int e^{-x^2}\,\mathrm{d}x$ und Herz-Fläche mit $1/\sqrt{N}$-Konvergenzgraph. |
| **Newton-Verfahren, Newton-Fraktal & Banach-Fixpunkt** | `js/modules/uni2-newton.js` | Newton-Tangenten-Sprint (inkl. 2-Zyklus-Falle bei $x^3-2x+2$), 3-/4-farbiges komplexes Newton-Fraktal ($z^3-1=0, z^4-1=0$) mit ziehbarem Orbit an der Wada-Grenze sowie Banach-Spinnennetz (inkl. logistischem Chaos). |
| **Nicht-Euklidische $L_p$-Metriken & Voronoi-Welten** | `js/modules/uni2-metrics.js` | Stufenloses Morphing des $L_p$-Einheitskreises (Stern $p=0{,}5$ → Manhattan-Raute $p=1$ → Kreis $p=2$ → Maximums-Quadrat $p=\infty$) mit Wegvergleich sowie Echtzeit-$L_p$-Voronoi-Landkarte mit 5 ziehbaren Zentren. |
