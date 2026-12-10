# Über den Tellerrand (Uni-Math) — GeoGebra-Quellen & Erweiterungskonzept für Analysis

Diese Übersicht bündelt und strukturiert die kuratierten GeoGebra-Simulationen aus den vier Quellensammlungen von **Andreas Lindner** (Analysis I & II), **Georg Wengler** (Analysis) und **Jürgen Roth** (Didaktik der Analysis).  
Fokus: **visuell besonders ansprechende Ausblicke über den Schul-Leistungskurs hinaus („Uni-Math“)** für den Unterrichtseinsatz sowie eine **konkrete Empfehlung**, welche Simulationen sich am besten als neue interaktive Finger-Pinch-/iPad-Module in unserer `HandsOn`-Software eignen.

---

## 1. Überblick der vier Quellensammlungen

| Quelle | Sammlung | Schwerpunkt | Besonderer Mehrwert für den LK & Ausblick |
| :--- | :--- | :--- | :--- |
| **Andreas Lindner** | [Analysis I](https://www.geogebra.org/m/hJCe3vDp) | Übergang Schule → Uni (Folgen, Reihen, Stetigkeit, Differential-/Integralrechnung) | Komplexe Zahlen (Moivre), Taylorpolynome, Newton-Verfahren, Lupe & Tangente, Mantelflächen, Integralkriterium |
| **Andreas Lindner** | [Analysis II](https://www.geogebra.org/m/Cvn52Hg6) | Multivariate Analysis ($\mathbb{R}^2 \to \mathbb{R}$, $\mathbb{R}^3$, Vektoranalysis) | 3D-Funktionsgebirge, Höhenlinien, Tangentialebenen, Gradientenfelder, Lagrange-Multiplikatoren, Fubini-Doppelintegrale, Metriken |
| **Georg Wengler** | [Analysis](https://www.geogebra.org/m/YBkqQstf) | Enorme Breite von Folgen bis Chaos-Theorie & Vektorfeldern | **Visuelle Highlights:** Fourier-Epizykel (Kreise), Weierstraß-Funktion, Schmiegkreise & Einhüllende, Aizawa-Attraktor, Hopf-Bifurkation, Monte-Carlo-Integration |
| **Jürgen Roth** | [Didaktik der Analysis](https://www.geogebra.org/m/ezw2nesu) | Grundvorstellungen der Schul-Analysis | Wasserhahn-Modell (Rate ↔ Bestand), See-Fläche (Ober-/Untersumme), Gepard-Kinematik, Krümmungskreis am Wendepunkt, $e$ über Steigung $1$ in $(0\|1)$ |

---

## 2. Empfehlung: Welche Simulationen eignen sich am besten für unsere HandsOn-Software?

Für eine neue Unterkategorie **„Über den Tellerrand (Uni-Math)“** sind Simulationen ideal, die:
1. **sofort visuell faszinieren** (starke „Wow!“-Optik am Smartboard und iPad ohne langes Formel-Vorwissen),
2. **direkt an LK-Wissen anknüpfen** (Tangente → Tangentialebene/Taylor; DGL → 3D-Chaos; Integral → 3D-Volumen/Monte-Carlo),
3. **nativ von Finger-Pinch & Touch profitieren** (3D-Drehen, Punkte über Gebirge ziehen, Regler live aufziehen, Kurven zeichnen).

### Priorisierte Top-6-Kandidaten (nach visuellem Reiz & Pinch-Eignung)

| Rang | Vorgeschlagenes HandsOn-Modul | GeoGebra-Inspiration | Visueller Reiz | Pinch- / Touch-Interaktion | Brücke zum LK |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **1** | **3D-Gebirge, Tangentialebene & Gradient** | Lindner II ([Fläche](https://www.geogebra.org/m/Cvn52Hg6#material/ptfcypHB), [Tangentialebene](https://www.geogebra.org/m/Cvn52Hg6#material/MDnFaDdT), [Gradient & Höhenlinien](https://www.geogebra.org/m/Cvn52Hg6#material/EhxYnn5B), [Extrema](https://www.geogebra.org/m/Cvn52Hg6#material/rVmxKNSE)) | ★★★★★ | 1× Pinch dreht das 3D-Gebirge, 2× Pinch zoomt; Punkt $(x_0, y_0)$ auf der Höhenlinien-Karte verschieben → Tangentialebene & Gradientenpfeil $\nabla f$ wandern live mit; **„Kugel rollen lassen“** (Gradientenabstieg wie bei KI!) | Verallgemeinerung von Tangente, Extrem- & Sattelpunkt auf 2 Variablen |
| **2** | **Fourier-Epizykel (Kreise zeichnen Funktionen)** | Wengler ([Fourier-Reihen mit Kreisen](https://www.geogebra.org/m/YBkqQstf#material/ywkur3ag)) | ★★★★★ | Anzahl der Kreise $N$ per Pinch von $1 \to 30$ aufziehen (Rechteck, Sägezahn, Dreieck, Herz); **Highlight:** Schüler zeichnen per Pinch/Finger eine eigene Form, die live in rotierende Kreise zerlegt wird! | Periodische Funktionen, $\sin/\cos$-Überlagerung, MP3/JPEG-Kompression |
| **3** | **3D-Chaos & Vektorfelder (Aizawa / Lorenz)** | Wengler ([Aizawa-Attraktor](https://www.geogebra.org/m/YBkqQstf#material/qshpjhpp), [Vektorfeld 2D/3D](https://www.geogebra.org/m/YBkqQstf#material/gahxmdzc), [Hopf-Bifurkation](https://www.geogebra.org/m/YBkqQstf#material/JT7RkfEw)) | ★★★★★ | 3D-Attraktor per 1×/2× Pinch im Raum drehen; per Pinch zwei fast identische Startpunkte aussetzen und live zusehen, wie sie auseinanderreißen (**Schmetterlingseffekt**); in 2D Partikel in Strömungsfelder setzen | Weiterführung unseres DGL-Moduls (`growth-ode.js`) zu gekoppelten Systemen |
| **4** | **Taylor-Polynome & Konvergenzradius** | Lindner I ([Taylorpolynome](https://www.geogebra.org/m/hJCe3vDp#material/CARd6jnt)), Lindner II ([Konvergenzradius](https://www.geogebra.org/m/Cvn52Hg6#material/djtsc85n)) | ★★★★★ | Entwicklungspunkt $x_0$ per Pinch auf $\sin(x), e^x, \ln(1+x), \frac{1}{1+x^2}$ ziehen; Grad $n$ hochziehen → das Polynom „schmiegt“ sich Schritt für Schritt an die Kurve an und explodiert eindrucksvoll am Konvergenzradius! | *„Wie berechnet der Taschenrechner $\sin(x)$?“* — direkte Erweiterung der Tangente ($n=1$) |
| **5** | **Fraktal-Lupe (Weierstraß) & Schmiegkreis** | Wengler ([Weierstraß-Funktion](https://www.geogebra.org/m/YBkqQstf#material/kf7z4hyz), [Schmiegkreise](https://www.geogebra.org/m/YBkqQstf#material/uhme4tj8)), Lindner I ([Lupe & Tangente](https://www.geogebra.org/m/hJCe3vDp#material/iierR9hp)), Roth ([Krümmung](https://www.geogebra.org/m/ezw2nesu#material/rjrej9ss)) | ★★★★☆ | 2-Hand-Zoom-Lupe zeigt: glatte Kurven werden mikroskopisch gerade, die **Weierstraß-Kurve** bleibt unendlich zackig (überall stetig, nirgends differenzierbar!). Zweiter Tab: Schmiegkreis rollt entlang $f(x)$ und „springt“ am Wendepunkt auf die Gegenseite | Differenzierbarkeit, lokale Linearität, anschauliche Bedeutung von $f''(x)$ |
| **6** | **Komplexe Spirale (Moivre / Euler) & Monte-Carlo / Fubini** | Lindner I ([Potenzen in $\mathbb{C}$](https://www.geogebra.org/m/hJCe3vDp#material/jj6s6tbh)), Wengler ([Euler-Formel](https://www.geogebra.org/m/YBkqQstf#material/j9apyqfp), [Monte-Carlo](https://www.geogebra.org/m/YBkqQstf#material/avRRKNjV)), Lindner II ([Fubini](https://www.geogebra.org/m/Cvn52Hg6#material/MUYgWMTY)) | ★★★★☆ | Punkt $z \in \mathbb{C}$ per Pinch bewegen → Potenzspirale $z^n$ dreht/strudelt/explodiert in Echtzeit; alternativ **Monte-Carlo-Regen** (Zufallspunkte bestimmen $\pi$ & $\int e^{-x^2}\,\mathrm{d}x$) oder 3D-Säulengebirge (Doppelintegral) | Verbindung von $e$, $\pi$, $i$ und $\sin/\cos$; stochastische & 3D-Integration |

> **Empfohlenes Startpaket für die morgige Stunde (4 Module — maximaler Wow-Effekt, schnell umsetzbar):**
> 1. **3D-Gebirge & Gradient** *(Multivariate Analysis + KI-Gradientenabstieg)*
> 2. **Fourier-Epizykel** *(Rotierende Kreise zeichnen Wellen & eigene Hand-Zeichnungen)*
> 3. **Taylor-Polynome & Konvergenzmauer** *(Direkte Brücke zur Tangente + Taschenrechner-Geheimnis)*
> 4. **3D-Chaos (Aizawa / Lorenz-Attraktor)** *(Spektakuläres 3D-Objekt + Schmetterlingseffekt)*
>
> *(Optional als schneller 5. Blickfang: **Fraktal-Lupe Weierstraß & Schmiegkreis** oder **Komplexe Potenzspirale**.)*

---

## 3. Übersichtlich sortierter Katalog aller relevanten GeoGebra-Simulationen

Die folgenden Tabellen fassen die interessantesten Simulationen aus allen vier Sammlungen nach Themenfeldern zusammen — direkt klickbar für die Unterrichtsvorbereitung oder als Link-Sammlung.

### A. Multivariate Analysis & 3D-Flächen *(Uni-Math · Analysis II)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Graph einer Funktion in zwei Variablen](https://www.geogebra.org/m/Cvn52Hg6#material/ptfcypHB) | Lindner II | $z = f(x,y)$ als drehbares 3D-Funktionsgebirge | **Sehr hoch** (3D-Pinch) |
| [Höhenlinien (Niveaulinien)](https://www.geogebra.org/m/Cvn52Hg6#material/XyBKr28X) | Lindner II | 2D-Landkarten-Darstellung eines 3D-Gebirges | **Sehr hoch** (Split-Screen) |
| [Partielle Ableitungen](https://www.geogebra.org/m/Cvn52Hg6#material/vkk8qtky) | Lindner II | Schnittebenen in $x$- und $y$-Richtung erzeugen zwei Tangenten | **Sehr hoch** |
| [Tangentialebene an eine Fläche](https://www.geogebra.org/m/Cvn52Hg6#material/mvqk8TXv) / [Animation](https://www.geogebra.org/m/Cvn52Hg6#material/MDnFaDdT) | Lindner II | Tangentialebene statt Tangente — aufgespannt durch $f_x$ und $f_y$ | **Sehr hoch** |
| [Gradient](https://www.geogebra.org/m/Cvn52Hg6#material/ANaWJE7H) / [Richtung des steilsten Anstiegs](https://www.geogebra.org/m/Cvn52Hg6#material/ece6BjQz) | Lindner II | Der Gradient zeigt immer in Richtung des steilsten Wegs bergauf | **Sehr hoch** |
| [Gradientenfeld mit Niveaulinie](https://www.geogebra.org/m/Cvn52Hg6#material/EhxYnn5B) | Lindner II | Gradientenpfeile stehen überall senkrecht auf den Höhenlinien | **Sehr hoch** |
| [Richtungsableitung (Definition)](https://www.geogebra.org/m/Cvn52Hg6#material/akc2bvq2) / [Beliebige Funktion](https://www.geogebra.org/m/Cvn52Hg6#material/aqb9k8vs) | Lindner II | Steigung in frei drehbarer Himmelsrichtung | Hoch |
| [Totales Differential](https://www.geogebra.org/m/Cvn52Hg6#material/P2PBqnpZ) | Lindner II | Vollständige lineare Approximation im Raum | Mittel |
| [Lokale Extrema in 3D](https://www.geogebra.org/m/Cvn52Hg6#material/rVmxKNSE) / [Extremwert $f(x,y)$](https://www.geogebra.org/m/YBkqQstf#material/zyy3yzn3) | Lindner II / Wengler | Gipfel, Täler und Sattelpunkte auf 3D-Flächen | **Sehr hoch** |
| [Lagrange-Formalismus Einführung](https://www.geogebra.org/m/Cvn52Hg6#material/KzxcwVmX) / [Beispiel 1](https://www.geogebra.org/m/Cvn52Hg6#material/ujpujcnv) / [Balken-Optimierung](https://www.geogebra.org/m/Cvn52Hg6#material/Kzu6ckmN) | Lindner II | Optimierung entlang einer Nebenbedingungskurve (Berührpunkt der Höhenlinien) | Hoch |
| [Regressionsgerade per partieller Ableitung](https://www.geogebra.org/m/Cvn52Hg6#material/pBg6VzKy) | Lindner II | Methode der kleinsten Quadrate als 2D-Minimum | Hoch |
| [Heiße Herdplatte](https://www.geogebra.org/m/Cvn52Hg6#material/x6frfpru) | Lindner II | Wärmeverteilung als anschauliches Anwendungsbeispiel | Hoch |
| [Archimedische Spirale](https://www.geogebra.org/m/Cvn52Hg6#material/m7m9uE93) / [3D-Spirallinie](https://www.geogebra.org/m/Cvn52Hg6#material/WXb4VrTg) / [Wendeltreppe](https://www.geogebra.org/m/Cvn52Hg6#material/vvAv2KGq) | Lindner II | Raumkurven & Parameterdarstellungen | Mittel |

---

### B. Fourier-Reihen, Taylorpolynome, Potenzreihen & „Monsterfunktionen“ *(Uni-Math · Wow-Effekte)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Fourier-Reihen mit Kreisen](https://www.geogebra.org/m/YBkqQstf#material/ywkur3ag) | Wengler | Rotierende Kreise (Epizykel) zeichnen periodische Kurven | **Sehr hoch (Top-Highlight)** |
| [Taylorpolynome](https://www.geogebra.org/m/hJCe3vDp#material/CARd6jnt) / [Satz von Taylor](https://www.geogebra.org/m/Cvn52Hg6#material/Md3wrsRB) | Lindner I & II | Polynome höheren Grades schmiegen sich immer enger an eine Funktion an | **Sehr hoch** |
| Konvergenzradius von Potenzreihen: [Bsp. 1](https://www.geogebra.org/m/Cvn52Hg6#material/djtsc85n) · [Bsp. 2](https://www.geogebra.org/m/Cvn52Hg6#material/qk8nt8j9) · [Bsp. 3](https://www.geogebra.org/m/Cvn52Hg6#material/nqzautcd) · [Bsp. 4](https://www.geogebra.org/m/Cvn52Hg6#material/ks9yeatm) | Lindner II | Sichtbare Grenze, ab der eine Potenzreihe plötzlich divergiert | **Sehr hoch** |
| [Weierstraß-Funktion](https://www.geogebra.org/m/YBkqQstf#material/kf7z4hyz) | Wengler | Überall stetig, aber nirgends differenzierbar (fraktaler Funktionsgraph) | **Sehr hoch (Zoom-Lupe)** |
| [Lupe und Tangente](https://www.geogebra.org/m/hJCe3vDp#material/iierR9hp) | Lindner I | Kontrast zur Weierstraß-Kurve: Differenzierbare Kurven werden beim Zoomen gerade | **Sehr hoch** |
| [Krümmung und Schmiegkreise](https://www.geogebra.org/m/YBkqQstf#material/uhme4tj8) / [Krümmungskreis](https://www.geogebra.org/m/YBkqQstf#material/mkxabbjw) | Wengler | Der Krümmungskreis schmiegt sich dynamisch an und kippt am Wendepunkt | **Sehr hoch** |
| [Die „Einhüllende“ (Envelope)](https://www.geogebra.org/m/YBkqQstf#material/t2wdzyef) / [Envelope von $x^2/2$](https://www.geogebra.org/m/YBkqQstf#material/hgbxvhpn) | Wengler | Schar aus Geraden formt optisch eine geschwungene Kurve (Kaustik-Effekt) | Hoch |
| [Punktweise Konvergenz](https://www.geogebra.org/m/Cvn52Hg6#material/uaWPPz8A) / [Gleichmäßige Konvergenz](https://www.geogebra.org/m/Cvn52Hg6#material/vUUAmbTQ) | Lindner II | Funktionenfolgen im $\varepsilon$-Schlauch | Mittel |
| [Stetigkeit & Differenzierbarkeit in $(0,0)$](https://www.geogebra.org/m/Cvn52Hg6#material/cqmqkaes) / [Separat stetige Funktionen](https://www.geogebra.org/m/Cvn52Hg6#material/dSYmExNC) | Lindner II | Überraschende Singularitäten im Ursprung in 3D | Mittel |

---

### C. Dynamische Systeme, Vektorfelder & Chaos *(Uni-Math · DGL)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Aizawa Diff-Gleichungssystem](https://www.geogebra.org/m/YBkqQstf#material/qshpjhpp) | Wengler | Leuchtender 3D-Seltsamer-Attraktor (deterministisches Chaos) | **Sehr hoch (3D-Highlight)** |
| [Hopf-Bifurkation](https://www.geogebra.org/m/YBkqQstf#material/JT7RkfEw) | Wengler | Übergang von stabilem Punkt zu schwingendem Grenzzyklus im Phasenraum | **Sehr hoch** |
| [Vektorfeld 2D](https://www.geogebra.org/m/YBkqQstf#material/gahxmdzc) / [Vektorfeld im $\mathbb{R}^2$](https://www.geogebra.org/m/Cvn52Hg6#material/GsxSTgrE) | Wengler / Lindner II | Strömungen, Wirbel, Quellen und Senken mit Feldlinien | **Sehr hoch** |
| [Vektorfeld 3D](https://www.geogebra.org/m/YBkqQstf#material/ws37ta94) / [Vektorfeld im $\mathbb{R}^3$](https://www.geogebra.org/m/Cvn52Hg6#material/M9SEYXSy) | Wengler / Lindner II | Dreidimensionale Kraft- und Strömungsfelder | Hoch |
| [Richtungsfeld (Slope Field)](https://www.geogebra.org/m/YBkqQstf#material/H4TrddDb) / [Richtungsfeld $y'=k\cdot y$](https://www.geogebra.org/m/hJCe3vDp#material/kEBfU7AR) | Wengler / Lindner I | Grafische Deutung gewöhnlicher DGLs *(Basis bereits in `growth-ode.js`)* | Bereits teilw. integriert |
| [Geschwindigkeitsfeld – Potential](https://www.geogebra.org/m/YBkqQstf#material/mpcnrm2b) / [DGL $x'(t), y'(t)$](https://www.geogebra.org/m/YBkqQstf#material/rb4uqgeb) | Wengler | Gekoppelte Systeme (z.B. Räuber-Beute / Pendel im Phasenraum) | Hoch |
| [Laplace-Transformation](https://www.geogebra.org/m/YBkqQstf#material/VjT2DnPT) | Wengler | Transformation von Zeit- in Frequenzbereich (Ingenieurmathematik) | Mittel |

---

### D. Komplexe Zahlen, Metrische Räume & Topologie *(Uni-Math · Strukturen)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Potenzen von komplexen Zahlen](https://www.geogebra.org/m/hJCe3vDp#material/jj6s6tbh) | Lindner I | Satz von Moivre: Drehstreckung erzeugt Spiralen & $n$-Ecke in $\mathbb{C}$ | **Sehr hoch** |
| [Algebraische Form & Polarkoordinaten in $\mathbb{C}$](https://www.geogebra.org/m/hJCe3vDp#material/et4dbhmy) / [Rechnen in $\mathbb{C}$](https://www.geogebra.org/m/hJCe3vDp#material/EF7c9AQK) | Lindner I | Geometrische Addition (Parallelogramm) & Multiplikation (Drehstreckung) | **Sehr hoch** |
| [Die schönste Formel von Euler](https://www.geogebra.org/m/YBkqQstf#material/j9apyqfp) / [Iteration komplexer Potenz](https://www.geogebra.org/m/YBkqQstf#material/JPJyrfy8) | Wengler | Zusammenhang $e^{i\pi} + 1 = 0$ und komplexe Iterationen | **Sehr hoch** |
| [Grenzwert einer komplexen Folge](https://www.geogebra.org/m/hJCe3vDp#material/p27hhtgy) / [Konvergenz in $\mathbb{C}$](https://www.geogebra.org/m/hJCe3vDp#material/mKzHkKun) | Lindner I | Spiralförmige Folgenkonvergenz im $\mathbb{R}^2$ | Hoch |
| [Metriken in $\mathbb{R}^2$ und $\mathbb{R}^3$](https://www.geogebra.org/m/Cvn52Hg6#material/JNU9s8Zs) | Lindner II | Wie sieht ein „Kreis“ in der Manhattan- oder Maximums-Metrik aus? (Raute / Quadrat!) | **Sehr hoch (Aha-Effekt!)** |
| [Banachscher Fixpunktsatz](https://www.geogebra.org/m/Cvn52Hg6#material/B9TxbyZm) | Lindner II | Kontraktive Abbildung zieht jeden Startpunkt wie ein Magnet zum Fixpunkt | Hoch |
| [Gleichmächtigkeit Einheitsquadrat & -strecke](https://www.geogebra.org/m/hJCe3vDp#material/ReR7uMrK) / [$\mathbb{N}$ und $\mathbb{Z}$](https://www.geogebra.org/m/hJCe3vDp#material/kre7kuyk) | Lindner I | Raumfüllende Kurven & Cantors Abzählung (Unendlichkeiten!) | Mittel–Hoch |
| [Offene Menge im $\mathbb{R}^2$](https://www.geogebra.org/m/Cvn52Hg6#material/ccmu5wr2) | Lindner II | $\varepsilon$-Umgebungen als Einstieg in die Topologie | Mittel |

---

### E. Höhere Integralrechnung *(Uni-Math · 3D & Stochastik)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Monte-Carlo-Approximation](https://www.geogebra.org/m/YBkqQstf#material/avRRKNjV) / [Monte-Carlo-Integration](https://www.geogebra.org/m/YBkqQstf#material/j74d5xwj) | Wengler | Zufallspunkte „beregnen“ eine Fläche und bestimmen $\pi$ oder Integrale | **Sehr hoch (Live-Animation)** |
| [Satz von Fubini 1](https://www.geogebra.org/m/Cvn52Hg6#material/MUYgWMTY) / [Fubini 2](https://www.geogebra.org/m/Cvn52Hg6#material/pnufYgVE) / [Doppelintegral](https://www.geogebra.org/m/YBkqQstf#material/tkQW0ybs) | Lindner II / Wengler | Volumen unter $z = f(x,y)$ durch doppeltes Integrieren / 3D-Quader-Säulen | **Sehr hoch (3D-Pinch)** |
| [Kurvenintegral Skalarfelder](https://www.geogebra.org/m/Cvn52Hg6#material/cmr24fMz) / [1. Art im $\mathbb{R}^3$](https://www.geogebra.org/m/Cvn52Hg6#material/FmsEZz2f) / [2. Art im $\mathbb{R}^2$](https://www.geogebra.org/m/Cvn52Hg6#material/fabB2mU7) | Lindner II / Wengler | „Zaunfläche“ entlang einer krummen Kurve bzw. Arbeit im Kraftfeld | Hoch |
| [Cavalieri-Prinzip](https://www.geogebra.org/m/Cvn52Hg6#material/DZQ9WMCm) / [Schnittkörper zweier Zylinder](https://www.geogebra.org/m/YBkqQstf#material/wqv5kc45) | Lindner II / Wengler | Verschieben konstanter Querschnitte & Steinmetz-Körper in 3D | Hoch |
| [Gauß-Integral $\int e^{-x^2}\,\mathrm{d}x$](https://www.geogebra.org/m/YBkqQstf#material/vgtwqshf) | Wengler | Warum taucht $\sqrt{\pi}$ bei der Normalverteilung auf? (3D-Rotation!) | Hoch |
| [Mantelfläche von Rotationskörpern](https://www.geogebra.org/m/hJCe3vDp#material/zS6raea6) / [Parametrisierte Fläche](https://www.geogebra.org/m/Cvn52Hg6#material/GCdCJHuV) | Lindner I & II | Oberfläche statt Volumen (z.B. *Gabriels Horn*: endliches Volumen, unendliche Farbe!) | Hoch (ergänzt `rotation3d.js`) |
| [Länge einer Kurve 2D](https://www.geogebra.org/m/Cvn52Hg6#material/UG4EprSv) / [3D](https://www.geogebra.org/m/Cvn52Hg6#material/ncbstpz3) | Lindner II | Polygonzug-Approximation der Bogenlänge | Mittel |
| [Kugelvolumen: Dreifach-Integral](https://www.geogebra.org/m/YBkqQstf#material/c7u5jswq) | Wengler | Integration in Kugelkoordinaten | Mittel |

---

### F. Folgen, Reihen, Paradoxien & Numerik *(Brücke LK ↔ Uni)*

| Simulation | Quelle | Kurze visuelle Beschreibung | Eignung für HandsOn |
| :--- | :--- | :--- | :--- |
| [Das Newtonsche Näherungsverfahren](https://www.geogebra.org/m/hJCe3vDp#material/uN22nP6P) | Lindner I | Tangenten-Zickzack rast in wenigen Schritten zur Nullstelle | **Sehr hoch** |
| [Achill und die Schildkröte](https://www.geogebra.org/m/hJCe3vDp#material/xakz7hbu) / [Geometrische Reihe](https://www.geogebra.org/m/YBkqQstf#material/gyc6hZAp) | Lindner I / Wengler | Zenos Paradoxon anschaulich als konvergente Reihe | Hoch |
| [Stapel von Hölzern](https://www.geogebra.org/m/hJCe3vDp#material/gqwutpy8) | Lindner I | Harmonische Reihe divergiert: Bauklötze können beliebig weit überhängen! | **Sehr hoch (Aha-Effekt!)** |
| [Fibonacci & Goldener Schnitt](https://www.geogebra.org/m/YBkqQstf#material/xxsbyumf) / [Collatz-Folge](https://www.geogebra.org/m/YBkqQstf#material/uyzebs4y) | Wengler | Spiralen, Quotienten-Konvergenz & offenes $3n+1$-Problem | Hoch |
| [Heronsches Wurzelziehen](https://www.geogebra.org/m/hJCe3vDp#material/wNf7jNX4) / [Quadratwurzel 2](https://www.geogebra.org/m/YBkqQstf#material/vh7pcehv) | Lindner I / Wengler | Geometrische Rechteck-Verwandlung zum Quadrat | Mittel–Hoch |
| [Supremum & Infimum](https://www.geogebra.org/m/hJCe3vDp#material/bKZSca5A) / [Limes superior/inferior](https://www.geogebra.org/m/hJCe3vDp#material/tzfq73tv) / [Cauchy-Folgen](https://www.geogebra.org/m/hJCe3vDp#material/kQvJDghE) | Lindner I | Klassische Analysis-I-Grundbegriffe visuell | Mittel |
| [Zur Begründung des Integralkriteriums](https://www.geogebra.org/m/hJCe3vDp#material/xymhmdx4) | Lindner I | Brücke zwischen uneigentlichem Integral $\int_1^\infty \frac{1}{x^p}\mathrm{d}x$ und $\sum \frac{1}{n^p}$ | Hoch (ergänzt `integral-apps.js`) |

---

### G. Didaktische Perlen für die Schul-Analysis *(LK / E-Phase — Roth, Wengler, Lindner)*

Viele Schul-Themen sind bereits in unseren 10 Modulen abgedeckt (`analysis/KONZEPT.md`). Die folgenden Simulationen bieten besonders starke **didaktische Ergänzungen** für bestehende oder optionale Schul-Module:

| Simulation | Quelle | Didaktischer Mehrwert | Bezug zu vorhandenen Modulen |
| :--- | :--- | :--- | :--- |
| **Wasserhahn-Modell:** [Wasserpistole](https://www.geogebra.org/m/ezw2nesu#material/jfaungum) · [Öffnen & Schließen](https://www.geogebra.org/m/ezw2nesu#material/tut9dwga) · [Applet 1](https://www.geogebra.org/m/ezw2nesu#material/f7tarqzm) · [Applet 2](https://www.geogebra.org/m/ezw2nesu#material/ec77p5by) | Roth | Verknüpft Zuflussrate $f(t)$ unmittelbar mit der Wassermenge im Becken (Bestandsrekonstruktion) | Ideale kontextuelle Ergänzung zu `integral-hdi.js` |
| [Fläche eines Sees messen](https://www.geogebra.org/m/ezw2nesu#material/xecthz6m) / [See Ober-/Untersumme](https://www.geogebra.org/m/ezw2nesu#material/ap2whuv7) | Roth | Motiviert Unter- & Obersummen über „Kästchenzählen“ an einer realen Fläche | Ergänzung zu `integral-hdi.js` |
| [Lokale Änderungsrate – Gepard](https://www.geogebra.org/m/ezw2nesu#material/xtsx9wnv) | Roth | Kinematischer Einstieg: Momentangeschwindigkeit als Tangentensteigung | Ergänzung zu `diff-basics.js` |
| [Ableitung $f(x)=x^2$ inhaltlich](https://www.geogebra.org/m/ezw2nesu#material/rtqcnjrr) / [Kreisfläche → Umfang](https://www.geogebra.org/m/YBkqQstf#material/jdxz6zmq) / [Kugelvolumen → Oberfläche](https://www.geogebra.org/m/YBkqQstf#material/neggeepg) | Roth / Wengler | Geometrisches Wachsen eines Quadrats / Kreises / einer Kugel erklärt die Ableitung ohne Formel-Tricks | Toller Einstieg in Jg. 11 |
| [Which is $f, f', f''$?](https://www.geogebra.org/m/YBkqQstf#material/gm7mpzzp) | Wengler | Interaktives Zuordnungs-Quiz (gamifizierter Modus für `curve-sketch.js`!) | Ergänzung zu `curve-sketch.js` |
| [Exponentialfunktionen: Steigung im Punkt $(0\|1)$](https://www.geogebra.org/m/ezw2nesu#material/n9pfaddu) | Roth | Herleitung von $e$ über $f'(0)=1$ | Bereits in `exp-log.js` umgesetzt |
| [Quadratur der Parabel (Archimedes)](https://www.geogebra.org/m/YBkqQstf#material/SxtPpXRf) | Wengler | Historische Dreiecks-Ausschöpfung als Vorläufer der Integralrechnung | Schöner historischer Einschub |
| [Satz von Rolle](https://www.geogebra.org/m/hJCe3vDp#material/t2cWRvTR) / [Mittelwertsatz](https://www.geogebra.org/m/hJCe3vDp#material/vmf6bTRg) | Lindner I | Parallele Tangente zur Sekante — visuell sofort klar | Ergänzung zu `diff-basics.js` |

---

## 4. Vorschlag zur Einbindung in die HandsOn-Oberfläche (iPad-freundlich!)

Da die Topbar in `analysis/` auf dem iPad mit den **5 Schul-Themengebieten** (`Grundlagen`, `e & Scharen`, `Integral`, `Rot. & Opt.`, `Wachstum`) genau optimal ausgenutzt ist, gibt es zwei saubere Möglichkeiten, **„Über den Tellerrand (Uni-Math)“** ohne Platzverlust einzubinden:

1. **Option A — 6. Themenpunkt im bestehenden `analysis/`-Menü + kompakter Tab `Uni-Math ✦`:**
   - Ein 6. Themengebiet `Uni-Math` (`Über den Tellerrand`) mit 3–4 hochvisuellen Modulen (inkl. Erläuterungs-Drop-Down mit leicht verständlicher *„Wozu braucht man das später?“*-Einordnung).
   - Im iPad-Querformat passen 6 kompakte Tabs weiterhin gut in die Leiste (durch den reduzierten 1-/2-Punkte-Handindikator ist links genug Platz!), und über **`Themen`** + Startbildschirm ist es sofort prominent erreichbar.
2. **Option B — Eigener Unterordner `uni-math/` (4. Karte im Hauptportal `index.html`) + direkter Querverweis aus `analysis/`:**
   - Vollständig eigenständiger Direktlink `/uni-math/` (z.B. für Begabtenförderung, letzte Stunde vor Ferien oder Hochschul-Schnuppertag) — die `analysis/`-Leiste bleibt 100 % schulisch-abiturorientiert.

**Empfehlung für morgen:** **Option A** (als 6. Themengebiet `Uni-Math` direkt in `analysis/`), damit du in der laufenden Analysis-Stunde **ohne Seitenwechsel** mit einem einzigen Tipp/Pinch von der Schul-Analysis direkt „über den Tellerrand“ springen kannst — und die Schüler über denselben `/analysis/`-Link auf dem iPad direkt mitstöbern können!

---

## 5. Umsetzungsstand in der HandsOn-App (`Uni-Math 1` & `Uni-Math 2`)

Inzwischen wurden **alle Top-6-Kandidaten sowie zwei zusätzliche visuelle Highlights** in zwei eigenen Hochschul-Kapiteln direkt in `analysis/` umgesetzt:

### Themenblock 7: `Uni-Math` (4 Module)
1. `uni-surface.js` — **3D-Gebirge, Tangentialebene & Gradient** *(Lindner II)*
2. `uni-fourier.js` — **Fourier-Epizykel inkl. eigener Freihand-DFT** *(Wengler)*
3. `uni-taylor.js` — **Taylor-Polynome & Konvergenzradius** *(Lindner I & II)*
4. `uni-chaos.js` — **3D-Chaos (Lorenz, Aizawa) & Hopf-Bifurkation** *(Wengler & Lindner II)*

### Themenblock 8: `Uni-Math 2` (5 Module)
1. `uni2-complex.js` — **Komplexe Zahlen (Moivre-Spirale, Euler $e^{i\pi}+1=0$, 5. Wurzeln) & Live-Mandelbrot ↔ Julia** *(Lindner I, Wengler + Erweiterung)*
2. `uni2-fractal.js` — **Weierstraß-Zoom-Lupe (bis 316×), Schmiegkreis & Evolute sowie Kaffeetassen-Kaustik (Einhüllende)** *(Wengler, Lindner I, Roth)*
3. `uni2-integral3d.js` — **3D-Doppelintegral (Säulengebirge & Fubini-Schnittscheibe) + Monte-Carlo-Regen ($\pi$, Gauß $e^{-x^2}$, Herz)** *(Lindner II, Wengler)*
4. `uni2-newton.js` — **Newton-Verfahren 1D, 3-/4-farbiges Newton-Fraktal in $\mathbb{C}$ & Banach-Fixpunkt (Spinnennetz / logistisches Chaos)** *(Lindner I & II + Erweiterung)*
5. `uni2-metrics.js` — **Nicht-Euklidische $L_p$-Metriken (Manhattan, Euklid, Maximum, Quasinorm) & Echtzeit-$L_p$-Voronoi-Landkarte** *(Lindner II + Erweiterung)*
