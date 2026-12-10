/* ============================================================================
 * Analysis-Gestenlabor — Ausführliches Schüler-Nachschlagewerk (Pinch-Drop-Down)
 * Kerncurriculum Mathematik Niedersachsen: E-Phase (Jg. 11), Q-Phase (eA/LK)
 * sowie Über den Tellerrand (Uni-Math).
 * Saubere HTML/CSS-Formeldarstellung (Brüche, Integrale, Summen, Wurzeln, Vektoren).
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});

  // Typografische Formel-Bausteine (100 % offline, gestochen scharf auf iPad & Smartboard)
  const m = (s) => `<span class="math-i">${s}</span>`;
  const frac = (n, d) =>
    `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const lim = (sub) =>
    `<span class="lim-op"><span>lim</span><span class="lim-sub">${sub}</span></span>`;
  const intOp = (lo, hi) =>
    `<span class="int-op"><span class="int-glyph">∫</span><span class="int-bounds"><span>${hi}</span><span>${lo}</span></span></span>`;
  const sumOp = (lo, hi) =>
    `<span class="sum-op"><span class="sum-top">${hi}</span><span class="sum-glyph">∑</span><span class="sum-bot">${lo}</span></span>`;
  const sqrtOp = (rad) =>
    `<span class="sqrt-op"><span class="sqrt-sym">√</span><span class="sqrt-rad">${rad}</span></span>`;
  const evalBar = (body, lo, hi) =>
    `<span class="eval-bar"><span class="eval-body">${body}</span><span class="eval-bounds"><span>${hi}</span><span>${lo}</span></span></span>`;
  const vec2 = (a, b) =>
    `<span class="col-vec"><span class="vec-paren">(</span><span class="vec-rows"><span>${a}</span><span>${b}</span></span><span class="vec-paren">)</span></span>`;
  const block = (...rows) =>
    `<div class="math-block">${rows.map((r) => `<div class="math-row">${r}</div>`).join("")}</div>`;
  const merksatz = (title, body) =>
    `<div class="explain-merksatz"><strong>${title}:</strong> ${body}</div>`;
  const example = (title, body) =>
    `<div class="explain-example-box"><div class="explain-example-title">${title}</div>${body}</div>`;
  const warn = (title, body) =>
    `<div class="explain-warn-box"><strong>${title}:</strong> ${body}</div>`;

  ML.EXPLANATIONS = {
    // ========================================================================
    // 0.1 Jahrgang 10: Quadratische Funktionen (Parabeln, 3 Formen & pq-Formel)
    // ========================================================================
    "jg10-quad": {
      title: "Quadratische Funktionen (Parabeln & pq-Formel)",
      phase: "Jahrgang 10 (Sek I) · Parabeln",
      sections: [
        {
          title: "Die 3 Darstellungsformen einer Parabel",
          html: `
            <p>Jede quadratische Funktion beschreibt eine <strong>Parabel</strong> — und je nach Aufgabe nutzt man eine von <strong>drei Darstellungsformen</strong>, aus denen man jeweils andere Eigenschaften sofort ablesen kann:</p>
            <table class="explain-table">
              <thead><tr><th>Form</th><th>Gleichung</th><th>Sofort ablesbar</th></tr></thead>
              <tbody>
                <tr><td><strong>Scheitelpunktform</strong></td><td>${m("a · (x − d)<sup>2</sup> + e")}</td><td>Scheitel ${m("S(d | e)")}, Öffnung &amp; Streckung ${m("a")}</td></tr>
                <tr><td><strong>Normalform</strong></td><td>${m("a·x<sup>2</sup> + b·x + c")}</td><td>y-Achsenabschnitt ${m("c = f(0)")}</td></tr>
                <tr><td><strong>Faktorform</strong></td><td>${m("a · (x − x<sub>1</sub>)(x − x<sub>2</sub>)")}</td><td>Nullstellen ${m("x<sub>1</sub>")} und ${m("x<sub>2</sub>")}</td></tr>
              </tbody>
            </table>
            ${merksatz("Verschieben, Strecken & Spiegeln", `Ausgehend von der Normalparabel ${m("x<sup>2</sup>")} schiebt ${m("d")} nach rechts/links, ${m("e")} nach oben/unten; ${m("|a| &gt; 1")} streckt (schmaler), ${m("0 &lt; |a| &lt; 1")} staucht (breiter) und ${m("a &lt; 0")} spiegelt die Parabel nach unten!`)}
          `
        },
        {
          title: "Formelsammlung: pq-Formel, Diskriminante & Quadratische Ergänzung",
          html: `
            <div class="explain-subhead">Nullstellen mit der pq-Formel (für ${m("x<sup>2</sup> + px + q = 0")})</div>
            ${block(
              `<span>x<sub>1,2</sub> = −${frac("p", "2")} ± ${sqrtOp("(" + frac("p", "2") + ")<sup>2</sup> − q")} &nbsp;&nbsp;mit Diskriminante&nbsp; D = (${frac("p", "2")})<sup>2</sup> − q</span>`,
              `<span>Scheitelpunkt direkt aus Normalform: &nbsp; x<sub>S</sub> = −${frac("p", "2")} = −${frac("b", "2a")} &nbsp;&nbsp;(Symmetrieachse!)</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Diskriminante ${m("D")}</th><th>Anzahl Nullstellen</th><th>Lage der Parabel zur x-Achse</th></tr></thead>
              <tbody>
                <tr><td><strong>${m("D &gt; 0")}</strong></td><td><strong>2</strong> verschiedene NST</td><td>Parabel <strong>schneidet</strong> die x-Achse zweimal (symmetrisch zu ${m("−p/2")})</td></tr>
                <tr><td><strong>${m("D = 0")}</strong></td><td><strong>1</strong> doppelte NST</td><td>Scheitelpunkt <strong>berührt</strong> die x-Achse genau in ${m("x = −p/2")}</td></tr>
                <tr><td><strong>${m("D &lt; 0")}</strong></td><td><strong>0</strong> reelle NST</td><td>Parabel liegt komplett ober- oder unterhalb der x-Achse</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnete Beispiele (Umwandeln & pq-Formel)",
          html: `
            ${example(
              "Beispiel A: Normalform → Scheitelpunktform (Quadratische Ergänzung)",
              `
                <p><strong>Gegeben:</strong> ${m("f(x) = 2x<sup>2</sup> − 8x + 6")}.</p>
                ${block(
                  `<span>1. Faktor 2 ausklammern: &nbsp; f(x) = 2 · (x<sup>2</sup> − 4x) + 6</span>`,
                  `<span>2. Quadratisch ergänzen (+2² − 2²): &nbsp; 2 · [ (x − 2)<sup>2</sup> − 4 ] + 6</span>`,
                  `<span>3. Ausmultiplizieren: &nbsp; <strong>f(x) = 2(x − 2)<sup>2</sup> − 2</strong> &nbsp;⇒&nbsp; <strong>S(2 | −2)</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Nullstellen mit der pq-Formel",
              `
                <p><strong>Ansatz:</strong> ${m("2x<sup>2</sup> − 8x + 6 = 0")} zuerst durch ${m("2")} teilen ⇒ ${m("x<sup>2</sup> − 4x + 3 = 0")} (${m("p = −4, q = 3")}):</p>
                ${block(
                  `<span>x<sub>1,2</sub> = −(${frac("−4", "2")}) ± ${sqrtOp("2<sup>2</sup> − 3")} = 2 ± ${sqrtOp("1")} &nbsp;⇒&nbsp; <strong>x<sub>1</sub> = 1, &nbsp; x<sub>2</sub> = 3</strong></span>`
                )}
                <p>Beachte: Der Scheitel ${m("x<sub>S</sub> = 2")} liegt exakt in der Mitte zwischen ${m("1")} und ${m("3")}!</p>
              `
            )}
          `
        },
        {
          title: "Rechenschema: Welche Strategie wann?",
          html: `
            <ol class="explain-list">
              <li><strong>Scheitelpunktform gegeben (${m("a(x−d)<sup>2</sup> + e = 0")}):</strong> Keine pq-Formel nötig! Einfach nach ${m("(x − d)<sup>2</sup>")} umstellen und direkt ${m("±" + sqrtOp("…"))} ziehen!</li>
              <li><strong>Normalform ${m("ax<sup>2</sup> + bx + c = 0")}:</strong> Erst durch ${m("a")} teilen (Normieren!), dann pq-Formel (oder wenn ${m("c = 0")}: einfach ${m("x")} ausklammern!).</li>
              <li><strong>Scheitel aus zwei Nullstellen:</strong> ${m("x<sub>S</sub> = " + frac("x<sub>1</sub> + x<sub>2</sub>", "2"))} und ${m("y<sub>S</sub> = f(x<sub>S</sub>)")}!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Tipps für Klassenarbeiten",
          html: `
            ${warn(
              "Die 3 häufigsten Parabel-Fehler!",
              `1. <strong>pq-Formel ohne Normieren:</strong> Vor ${m("x<sup>2</sup>")} muss zwingend eine <strong>1</strong> stehen — bei ${m("2x<sup>2</sup> − 8x + 6 = 0")} zuerst durch 2 teilen!<br>2. <strong>Doppelte Wurzel vergessen:</strong> ${m("(x − 1)<sup>2</sup> = 9")} hat <em>zwei</em> Lösungen: ${m("x − 1 = +3")} <strong>und</strong> ${m("x − 1 = −3")}!<br>3. <strong>Vorzeichen in ${m("(x − d)<sup>2</sup>")}:</strong> ${m("(x + 2)<sup>2</sup>")} bedeutet Verschiebung nach <strong>links</strong> (${m("d = −2")})!`
            )}
          `
        }
      ],
      related: [
        { id: "jg10-poly", label: "Weiter Jg. 10: Höhere Potenzfunktionen (x³, x⁴) →" },
        { id: "diff-basics", label: "Ausblick Jg. 11: Tangenten & Ableitung →" }
      ]
    },

    // ========================================================================
    // 0.2 Jahrgang 10: Potenzfunktionen, Transformationen & Nullstellen
    // ========================================================================
    "jg10-poly": {
      title: "Potenzfunktionen & Nullstellen (Grad 2–4)",
      phase: "Jahrgang 10 (Sek I) · Einstieg Analysis",
      sections: [
        {
          title: "Grundidee: Verschieben, Strecken & Spiegeln",
          html: `
            <p>Alle einfachen Potenzfunktionen ${m("x<sup>2</sup>")}, ${m("x<sup>3</sup>")} und ${m("x<sup>4</sup>")} lassen sich mit nur drei Parametern beliebig im Koordinatensystem platzieren und verformen:</p>
            ${block(`<span>f(x) = a · (x − d)<sup>n</sup> + e</span>`)}
            <ul class="explain-list">
              <li><strong>${m("d")} (waagerecht verschieben):</strong> ${m("d &gt; 0")} schiebt nach <strong>rechts</strong>, ${m("d &lt; 0")} nach <strong>links</strong>!</li>
              <li><strong>${m("e")} (senkrecht verschieben):</strong> ${m("e &gt; 0")} schiebt nach <strong>oben</strong>, ${m("e &lt; 0")} nach <strong>unten</strong>!</li>
              <li><strong>${m("a")} (strecken, stauchen &amp; spiegeln):</strong> ${m("|a| &gt; 1")} macht die Kurve schmaler (steiler), ${m("0 &lt; |a| &lt; 1")} breiter (flacher) und ${m("a &lt; 0")} spiegelt sie an der x-Achse!</li>
            </ul>
            ${merksatz("Warum steht in (x − d) ein Minus?", `Der Scheitel- bzw. Zentrumspunkt liegt dort, wo die Klammer Null wird: ${m("x − d = 0 ⇔ x = +d")}! Deshalb bedeutet ${m("(x − 2)<sup>2</sup>")} eine Verschiebung um 2 nach <strong>rechts</strong> und ${m("(x + 2)<sup>2</sup>")} um 2 nach <strong>links</strong>.`)}
          `
        },
        {
          title: "Symmetrie, Globalverhalten & Vielfachheit von Nullstellen",
          html: `
            <div class="explain-subhead">Globalverhalten (x → ±∞) &amp; Symmetrie</div>
            <table class="explain-table">
              <thead><tr><th>Typ</th><th>Symmetrie (ohne Verschiebung)</th><th>Verhalten für ${m("x → −∞ / +∞")} (${m("a &gt; 0")})</th></tr></thead>
              <tbody>
                <tr><td><strong>Gerader Grad</strong> (${m("x<sup>2</sup>, x<sup>4</sup>")})</td><td>Achsensymmetrisch zur y-Achse (${m("f(−x) = f(x)")})</td><td>kommt von ${m("+∞")}, geht nach ${m("+∞")}</td></tr>
                <tr><td><strong>Ungerader Grad</strong> (${m("x<sup>3</sup>, x<sup>5</sup>")})</td><td>Punktsymmetrisch zu ${m("(0 | 0)")} (${m("f(−x) = −f(x)")})</td><td>kommt von ${m("−∞")}, geht nach ${m("+∞")}</td></tr>
              </tbody>
            </table>
            <div class="explain-subhead">Linearfaktorform &amp; Vielfachheit von Nullstellen</div>
            ${block(`<span>f(x) = a · (x − x<sub>1</sub>) · (x − x<sub>2</sub>) · (x − x<sub>3</sub>)</span>`)}
            <table class="explain-table">
              <thead><tr><th>Vielfachheit</th><th>Faktor in ${m("f(x)")}</th><th>Aussehen am Graphen</th></tr></thead>
              <tbody>
                <tr><td><strong>1-fach (einfach)</strong></td><td>${m("(x − x<sub>0</sub>)")}</td><td>Graph <strong>schneidet</strong> die x-Achse (Vorzeichenwechsel)</td></tr>
                <tr><td><strong>2-fach (doppelt)</strong></td><td>${m("(x − x<sub>0</sub>)<sup>2</sup>")}</td><td>Graph <strong>berührt</strong> die x-Achse (kein Vorzeichenwechsel!)</td></tr>
                <tr><td><strong>3-fach (dreifach)</strong></td><td>${m("(x − x<sub>0</sub>)<sup>3</sup>")}</td><td>Graph schneidet waagerecht (<strong>Sattelstelle</strong>)</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnete Beispiele (Scheitelpunkt & Nullstellen)",
          html: `
            ${example(
              "Beispiel A: Parabelgleichung aus Scheitelpunkt & Punkt ablesen",
              `
                <p><strong>Gegeben:</strong> Scheitelpunkt ${m("S(2 | −3)")} und ein weiterer Punkt ${m("P(4 | 5)")}.</p>
                ${block(
                  `<span>Ansatz: &nbsp; f(x) = a · (x − 2)<sup>2</sup> − 3</span>`,
                  `<span>P(4 | 5) einsetzen: &nbsp; 5 = a · (4 − 2)<sup>2</sup> − 3 &nbsp;⇒&nbsp; 8 = 4a &nbsp;⇒&nbsp; <strong>a = 2</strong></span>`,
                  `<span>Ergebnis: &nbsp; <strong>f(x) = 2(x − 2)<sup>2</sup> − 3 = 2x<sup>2</sup> − 8x + 5</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Nullstellen durch Ausklammern & pq-Formel",
              `
                <p><strong>Gegeben:</strong> ${m("f(x) = x<sup>3</sup> − 4x<sup>2</sup> + 4x = 0")}.</p>
                ${block(
                  `<span>x ausklammern: &nbsp; x · (x<sup>2</sup> − 4x + 4) = 0</span>`,
                  `<span>Binomische Formel: &nbsp; x · (x − 2)<sup>2</sup> = 0</span>`
                )}
                <p>Satz vom Nullprodukt: <strong>${m("x<sub>1</sub> = 0")}</strong> (einfache Nullstelle → Schnitt) und <strong>${m("x<sub>2,3</sub> = 2")}</strong> (doppelte Nullstelle → <em>Berührpunkt</em> auf der x-Achse!).</p>
              `
            )}
          `
        },
        {
          title: "Werkzeugkasten: Nullstellen sicher berechnen",
          html: `
            <ol class="explain-list">
              <li><strong>Satz vom Nullprodukt:</strong> Liegt bereits ein Produkt vor (z.B. ${m("(x − 3)(x + 1)<sup>2</sup> = 0")}), einfach jeden Faktor einzeln gleich 0 setzen!</li>
              <li><strong>Ausklammern:</strong> Fehlt das konstante Glied (alle Summanden enthalten ${m("x")}), zuerst die kleinste Potenz von ${m("x")} ausklammern!</li>
              <li><strong>pq-Formel:</strong> Bei ${m("x<sup>2</sup> + px + q = 0")} (vor ${m("x<sup>2</sup>")} muss eine <strong>1</strong> stehen!): ${m("x<sub>1,2</sub> = −" + frac("p", "2") + " ± " + sqrtOp("(" + frac("p", "2") + ")<sup>2</sup> − q"))}.</li>
              <li><strong>Substitution (Biquadratisch):</strong> Bei ${m("x<sup>4</sup> − 5x<sup>2</sup> + 4 = 0")} ersetze ${m("z = x<sup>2</sup>")}, löse nach ${m("z")} und ziehe am Ende ${m("x = ±" + sqrtOp("z"))}!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Brücke zur Oberstufe",
          html: `
            ${warn(
              "Vorzeichen-Falle bei (x − d) und beim Ausklammern!",
              `1. Bei ${m("f(x) = (x + 3)<sup>2</sup> − 1")} liegt der Scheitelpunkt bei <strong>S(−3 | −1)</strong> (nicht bei +3!).<br>2. Beim Lösen von ${m("x<sup>3</sup> = 4x")} <strong>niemals durch x teilen</strong> — sonst verliert man die Lösung ${m("x = 0")}! Immer auf eine Seite bringen und ausklammern.`
            )}
            <ul class="explain-list">
              <li><strong>So geht es in Jahrgang 11 weiter:</strong> Mit der Ableitung ${m("f′(x)")} kannst du bald nicht nur Nullstellen, sondern auch die exakten Hoch-, Tief- und Wendepunkte jeder beliebigen Kurve berechnen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "jg10-quad", label: "← Zurück Jg. 10: Quadratische Funktionen" },
        { id: "jg10-trig", label: "Weiter Jg. 10: Einheitskreis & Sinus →" }
      ]
    },

    // ========================================================================
    // 0.3 Jahrgang 10: Einheitskreis & Allgemeine Sinusfunktion
    // ========================================================================
    "jg10-trig": {
      title: "Einheitskreis & Allgemeine Sinusfunktion",
      phase: "Jahrgang 10 (Sek I) · Trigonometrie",
      sections: [
        {
          title: "Grundidee: Vom Einheitskreis zur periodischen Sinuswelle",
          html: `
            <p>Im rechtwinkligen Dreieck gelten Sinus und Cosinus zunächst nur für Winkel zwischen ${m("0°")} und ${m("90°")}. Der <strong>Einheitskreis</strong> (Kreis mit Radius ${m("r = 1")} um den Ursprung) erweitert sie genial auf <em>alle</em> Winkel — sogar über ${m("360°")} hinaus!</p>
            <ul class="explain-list">
              <li><strong>${m("sin(α)")} (grüner Balken):</strong> y-Koordinate (Höhe) des Punktes ${m("P")} auf dem Einheitskreis.</li>
              <li><strong>${m("cos(α)")} (oranger Balken):</strong> x-Koordinate (waagerechter Abstand) von ${m("P")}.</li>
              <li><strong>Periodizität:</strong> Nach jeder vollen Umdrehung (${m("360° = 2π")}) wiederholen sich alle Werte exakt — rollt man die Bewegung nach rechts ab, entsteht die <strong>Sinuswelle</strong>!</li>
            </ul>
            ${merksatz("Trigonometrischer Pythagoras", `Da der Radius immer ${m("r = 1")} ist, liefert das rechtwinklige Dreieck im Einheitskreis für jeden Winkel: ${m("sin<sup>2</sup>(α) + cos<sup>2</sup>(α) = 1")}!`)}
          `
        },
        {
          title: "Formelsammlung: Bogenmaß & Alle 4 Parameter (a, b, c, d)",
          html: `
            ${block(
              `<span><strong>Allgemeine Sinusfunktion:</strong> &nbsp; f(x) = a · sin( b · (x − c) ) + d</span>`,
              `<span><strong>Bogenmaß ↔ Gradmaß:</strong> &nbsp; x = ${frac("α", "180°")} · π &nbsp;&nbsp;⇔&nbsp;&nbsp; α = ${frac("x", "π")} · 180°</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Parameter</th><th>Bedeutung am Graphen</th><th>Formel / Merkhilfe</th></tr></thead>
              <tbody>
                <tr><td><strong>Amplitude ${m("a")}</strong></td><td>Streckung in y-Richtung (Spiegelung bei ${m("a &lt; 0")})</td><td>Ausschlag ${m("|a| = " + frac("y<sub>max</sub> − y<sub>min</sub>", "2"))}</td></tr>
                <tr><td><strong>Frequenz ${m("b")}</strong></td><td>Stauchung/Streckung in x-Richtung</td><td>Periode ${m("p = " + frac("2π", "|b|"))} &nbsp;⇔&nbsp; ${m("b = " + frac("2π", "p"))}</td></tr>
                <tr><td><strong>Phase ${m("c")}</strong></td><td>Verschiebung nach rechts (${m("c &gt; 0")}) / links (${m("c &lt; 0")})</td><td>Startpunkt der Welle auf Mittellinie: ${m("(c | d)")}</td></tr>
                <tr><td><strong>Mittellinie ${m("d")}</strong></td><td>Verschiebung nach oben/unten</td><td>${m("d = " + frac("y<sub>max</sub> + y<sub>min</sub>", "2"))}</td></tr>
              </tbody>
            </table>
            <div class="explain-subhead">Wichtige exakte Werte (auswendig wissen!)</div>
            <table class="explain-table">
              <thead><tr><th>Winkel</th><th>${m("0° (0)")}</th><th>${m("90° (" + frac("π", "2") + ")")}</th><th>${m("180° (π)")}</th><th>${m("270° (" + frac("3π", "2") + ")")}</th><th>${m("360° (2π)")}</th></tr></thead>
              <tbody>
                <tr><td><strong>${m("sin(x)")}</strong></td><td>${m("0")}</td><td>${m("1")}</td><td>${m("0")}</td><td>${m("−1")}</td><td>${m("0")}</td></tr>
                <tr><td><strong>${m("cos(x)")}</strong></td><td>${m("1")}</td><td>${m("0")}</td><td>${m("−1")}</td><td>${m("0")}</td><td>${m("1")}</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Riesenrad & Gezeiten modellieren",
          html: `
            ${example(
              "Beispiel: Ein Riesenrad mit Radius 20 m, Einstieg in 2 m Höhe, Umlaufzeit 60 s",
              `
                <p><strong>1. Tiefster &amp; höchster Punkt:</strong> ${m("y<sub>min</sub> = 2 m")}, &nbsp; ${m("y<sub>max</sub> = 2 + 2·20 = 42 m")}.</p>
                <p><strong>2. Parameter bestimmen:</strong></p>
                <ul class="explain-list">
                  <li>Amplitude: ${m("a = " + frac("42 − 2", "2") + " = <strong>20</strong>")}</li>
                  <li>Mittellinie: ${m("d = " + frac("42 + 2", "2") + " = <strong>22</strong>")}</li>
                  <li>Frequenz aus Periode ${m("p = 60 s")}: ${m("b = " + frac("2π", "60") + " = <strong>" + frac("π", "30") + "</strong>")}</li>
                  <li>Start ganz unten bei ${m("t = 0")} ⇒ nach einer Viertelperiode (${m("c = 15 s")}) passiert man die Mittellinie steigend!</li>
                </ul>
                ${block(`<span>h(t) = 20 · sin(${frac("π", "30")} · (t − 15)) + 22 &nbsp;&nbsp;= &nbsp;−20 · cos(${frac("π", "30")} · t) + 22</span>`)}
              `
            )}
          `
        },
        {
          title: "Rechenschema: Gleichung aus einem Graphen ablesen",
          html: `
            <ol class="explain-list">
              <li><strong>${m("y<sub>max</sub>")} und ${m("y<sub>min</sub>")} ablesen:</strong> Daraus sofort ${m("d = " + frac("y<sub>max</sub> + y<sub>min</sub>", "2"))} und ${m("a = " + frac("y<sub>max</sub> − y<sub>min</sub>", "2"))} berechnen.</li>
              <li><strong>Periode ${m("p")} ablesen:</strong> Abstand zwischen zwei benachbarten Hochpunkten (oder zwei aufsteigenden Mittellinien-Durchgängen) ⇒ ${m("b = " + frac("2π", "p"))}.</li>
              <li><strong>Phase ${m("c")} ablesen:</strong> x-Wert eines Punktes auf der Mittellinie ${m("y = d")}, an dem der Graph <em>nach oben</em> steigt!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Cosinus-Zusammenhang",
          html: `
            ${warn(
              "Gradmaß (DEG) vs. Bogenmaß (RAD) & Klammer bei b·(x − c)!",
              `1. Für Funktionsgraphen ${m("sin(x)")} muss der Rechner zwingend auf <strong>RAD</strong> stehen!<br>2. Bei ${m("sin(2x − π)")} ist die Phasenverschiebung <em>nicht</em> ${m("π")}, sondern erst nach Ausklammern von ${m("b = 2")}: ${m("sin(2·(x − " + frac("π", "2") + "))")} ⇒ ${m("c = " + frac("π", "2"))}!`
            )}
            <ul class="explain-list">
              <li><strong>Cosinus ist nur ein verschobener Sinus:</strong> ${m("cos(x) = sin(x + " + frac("π", "2") + ")")} — teste im Dock den Button <em>cos(x) = sin(x + π/2)</em>!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "jg10-exp", label: "Weiter Jg. 10: Exponentialfunktionen & Wachstum →" },
        { id: "uni-fourier", label: "Ausblick Uni-Math: Kreise zeichnen Figuren (Fourier) →" }
      ]
    },

    // ========================================================================
    // 0.4 Jahrgang 10: Exponentialfunktionen, Wachstum & Logarithmus
    // ========================================================================
    "jg10-exp": {
      title: "Exponentialfunktionen, Wachstum & Logarithmus",
      phase: "Jahrgang 10 (Sek I) · Wachstum & Logarithmus",
      sections: [
        {
          title: "Grundidee: Multiplizieren statt Addieren!",
          html: `
            <p>Der entscheidende Unterschied zwischen <strong>linearem</strong> und <strong>exponentiellem Wachstum</strong> steckt in der Rechenoperation pro Zeitschritt:</p>
            <ul class="explain-list">
              <li><strong>Lineares Wachstum ${m("g(x) = c + m·x")}:</strong> In jedem Schritt wird derselbe Betrag ${m("m")} <em>addiert</em> (z.B. jeden Monat +50 € ins Sparschwein).</li>
              <li><strong>Exponentielles Wachstum ${m("f(x) = c · a<sup>x</sup>")}:</strong> In jedem Schritt wird mit demselben <strong>Wachstumsfaktor ${m("a")}</strong> <em>multipliziert</em> (z.B. jedes Jahr +5 % Zinseszins ⇒ ${m("· 1,05")}).</li>
            </ul>
            ${merksatz("Die Macht der Verdopplungs- & Halbwertszeit", "Bei jedem exponentiellen Prozess verdoppelt (a > 1) bzw. halbiert (0 < a < 1) sich der Bestand stets in exakt derselben Zeitspanne — egal wie groß oder klein der Bestand gerade ist! Deshalb überholt exponentielles Wachstum langfristig JEDES lineare Wachstum.")}
          `
        },
        {
          title: "Formelsammlung: Wachstumsfaktor, Logarithmus & Umkehrfunktion",
          html: `
            ${block(
              `<span>f(x) = c · a<sup>x</sup> &nbsp;&nbsp;(c = Anfangswert f(0), &nbsp; a = Wachstumsfaktor &gt; 0)</span>`,
              `<span>Prozentrate p %: &nbsp; a = 1 + ${frac("p", "100")} &nbsp;(Zunahme: a &gt; 1 &nbsp;|&nbsp; Abnahme: 0 &lt; a &lt; 1)</span>`,
              `<span><strong>Logarithmus:</strong> &nbsp; a<sup>x</sup> = k &nbsp;⇔&nbsp; x = log<sub>a</sub>(k) = ${frac("ln(k)", "ln(a)")}</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Gesuchte Größe</th><th>Formel</th><th>Hinweis</th></tr></thead>
              <tbody>
                <tr><td><strong>Faktor ${m("a")}</strong> aus 2 Punkten</td><td>${m("a = (" + frac("f(x<sub>2</sub>)", "f(x<sub>1</sub>)") + ")<sup>1/(x<sub>2</sub> − x<sub>1</sub>)</sup>")}</td><td>Wurzel aus dem Quotienten</td></tr>
                <tr><td><strong>Verdopplungszeit ${m("T<sub>2</sub>")}</strong></td><td>${m("T<sub>2</sub> = log<sub>a</sub>(2) = " + frac("ln(2)", "ln(a)"))}</td><td>nur für ${m("a &gt; 1")} (unabhängig von ${m("c")}!)</td></tr>
                <tr><td><strong>Halbwertszeit ${m("T<sub>1/2</sub>")}</strong></td><td>${m("T<sub>1/2</sub> = log<sub>a</sub>(0,5) = " + frac("ln(0,5)", "ln(a)"))}</td><td>nur für ${m("0 &lt; a &lt; 1")}</td></tr>
                <tr><td><strong>Umkehrfunktion</strong></td><td>${m("f(x) = a<sup>x</sup> ↔ g(x) = log<sub>a</sub>(x)")}</td><td>Spiegelung an ${m("y = x")} (${m("x &gt; 0")})</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnete Beispiele (Zinseszins & Radioaktiver Zerfall)",
          html: `
            ${example(
              "Beispiel A: Zinseszins — Wann verdoppelt sich Kapital bei +6 % pro Jahr?",
              `
                <p><strong>Faktor:</strong> ${m("a = 1 + 0,06 = 1,06")}. Ansatz ${m("c · 1,06<sup>x</sup> = 2·c")} durch ${m("c")} teilen:</p>
                ${block(
                  `<span>1,06<sup>x</sup> = 2 &nbsp;⇒&nbsp; x = log<sub>1,06</sub>(2) = ${frac("ln(2)", "ln(1,06)")} ≈ <strong>11,9 Jahre</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Medikamentenabbau (−20 % pro Stunde, Start 400 mg)",
              `
                <p><strong>Funktionsgleichung:</strong> „−20 %“ ⇒ ${m("a = 1 − 0,20 = 0,80")} ⇒ ${m("f(t) = 400 · 0,8<sup>t</sup>")}.</p>
                <p><strong>Wann sind nur noch 50 mg im Blut?</strong></p>
                ${block(
                  `<span>400 · 0,8<sup>t</sup> = 50 &nbsp;⇒&nbsp; 0,8<sup>t</sup> = ${frac("50", "400")} = 0,125</span>`,
                  `<span>t = log<sub>0,8</sub>(0,125) = ${frac("ln(0,125)", "ln(0,8)")} ≈ <strong>9,32 Stunden</strong></span>`
                )}
              `
            )}
          `
        },
        {
          title: "Rechenschema: Exponentialgleichungen & Logarithmusgesetze",
          html: `
            <ol class="explain-list">
              <li><strong>Potenz allein stellen:</strong> Bei ${m("c · a<sup>x</sup> = y")} immer zuerst durch ${m("c")} teilen ⇒ ${m("a<sup>x</sup> = " + frac("y", "c"))}.</li>
              <li><strong>Logarithmus ziehen:</strong> ${m("x = log<sub>a</sub>(" + frac("y", "c") + ") = " + frac("ln(y/c)", "ln(a)"))} (oder mit ${m("lg")} zur Basis 10).</li>
              <li><strong>Wichtige Logarithmus-Werte:</strong> ${m("log<sub>a</sub>(1) = 0")} (weil ${m("a<sup>0</sup> = 1")}), &nbsp; ${m("log<sub>a</sub>(a) = 1")} (weil ${m("a<sup>1</sup> = a")}).</li>
              <li><strong>Rechengesetze:</strong> ${m("log<sub>a</sub>(u·v) = log<sub>a</sub> u + log<sub>a</sub> v")}, &nbsp; ${m("log<sub>a</sub>(u<sup>r</sup>) = r · log<sub>a</sub> u")}.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Brücke zur Oberstufe (Basis e)",
          html: `
            ${warn(
              "Zerfalls-Falle & negative Logarithmen!",
              `1. „Nimmt um 25 % ab“ bedeutet <strong>${m("a = 1 − 0,25 = 0,75")}</strong> — niemals ${m("a = 0,25")}!<br>2. ${m("log<sub>a</sub>(x)")} ist nur für <strong>${m("x &gt; 0")}</strong> definiert — weil ${m("a<sup>x</sup>")} für ${m("a &gt; 0")} niemals Null oder negativ wird (die x-Achse ist Asymptote!).`
            )}
            <ul class="explain-list">
              <li><strong>Ausblick Q-Phase:</strong> In der Oberstufe schreibt man jede Exponentialfunktion mit der Eulerschen Zahl ${m("e ≈ 2,718")} als ${m("c · e<sup>k·x</sup>")} (mit ${m("k = ln(a)")}), weil sich ${m("e<sup>x</sup>")} perfekt ableiten lässt!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "jg10-trig", label: "← Zurück Jg. 10: Einheitskreis & Sinus" },
        { id: "exp-log", label: "Ausblick Oberstufe: Die Eulersche Zahl e →" }
      ]
    },

    // ========================================================================
    // 1.1 Grundlagen Differentialrechnung (E-Phase, Jg. 11)
    // ========================================================================
    "diff-basics": {
      title: "Sekante, Tangente & Ableitungsbegriff",
      phase: "E-Phase (Jg. 11) · Grundlagen",
      sections: [
        {
          title: "Grundvorstellung: Mittlere vs. lokale Änderungsrate",
          html: `
            <p>Die <strong>Differentialrechnung</strong> beantwortet eine der zentralen Fragen der Mathematik und Naturwissenschaften: <em>Wie stark ändert sich eine Größe in einem einzigen Augenblick?</em></p>
            <p>Bei einer Geraden ist die Steigung überall gleich. Bei einer gekrümmten Kurve ${m("f(x)")} ändert sie sich jedoch von Punkt zu Punkt. Deshalb geht man in zwei Schritten vor:</p>
            <ul class="explain-list">
              <li><strong>1. Mittlere Änderungsrate (Sekante):</strong> Verbinde zwei Punkte ${m("P(x<sub>0</sub> | f(x<sub>0</sub>))")} und ${m("Q(x<sub>0</sub> + h | f(x<sub>0</sub> + h))")}. Die Steigung dieser Sekante beschreibt die <em>durchschnittliche</em> Änderung im Intervall ${m("[x<sub>0</sub>; x<sub>0</sub> + h]")}.</li>
              <li><strong>2. Lokale Änderungsrate (Tangente):</strong> Schiebe ${m("Q")} per Pinch immer näher an ${m("P")} heran (${m("h → 0")}). Die Sekante dreht sich in eine eindeutige Grenzgerade — die <strong>Tangente</strong>. Ihre Steigung heißt <strong>Ableitung ${m("f′(x<sub>0</sub>)")}</strong>.</li>
            </ul>
            ${merksatz("Sachkontexte erkennen", `Weg ${m("s(t)")} → Durchschnittsgeschwindigkeit (Sekante) vs. Momentangeschwindigkeit ${m("v(t) = s′(t)")} (Tangente). Füllmenge ${m("V(t)")} → mittlere Zuflussrate vs. momentane Zuflussrate ${m("V′(t)")}.`)}
          `
        },
        {
          title: "Definitionen & Kompakte Ableitungstabelle",
          html: `
            ${block(
              `<span>m<sub>Sek</sub> = ${frac("f(x<sub>0</sub> + h) − f(x<sub>0</sub>)", "h")} = ${frac("f(x) − f(x<sub>0</sub>)", "x − x<sub>0</sub>")}</span>`,
              `<span>f′(x<sub>0</sub>) = ${lim("h → 0")} ${frac("f(x<sub>0</sub> + h) − f(x<sub>0</sub>)", "h")} = ${lim("x → x<sub>0</sub>")} ${frac("f(x) − f(x<sub>0</sub>)", "x − x<sub>0</sub>")}</span>`
            )}
            <div class="explain-subhead">Tangente, Normale &amp; Steigungswinkel</div>
            ${block(
              `<span>t(x) = f′(x<sub>0</sub>) · (x − x<sub>0</sub>) + f(x<sub>0</sub>)</span>`,
              `<span>n(x) = −${frac("1", "f′(x<sub>0</sub>)")} · (x − x<sub>0</sub>) + f(x<sub>0</sub>) &nbsp;(f′(x<sub>0</sub>) ≠ 0)</span>`,
              `<span>tan(α) = f′(x<sub>0</sub>) &nbsp;⇒&nbsp; α = arctan(f′(x<sub>0</sub>))</span>`
            )}
            <div class="explain-subhead">Wichtige Ableitungsregeln auf einen Blick</div>
            <table class="explain-table">
              <thead><tr><th>Funktion ${m("f(x)")}</th><th>Ableitung ${m("f′(x)")}</th><th>Regel / Hinweis</th></tr></thead>
              <tbody>
                <tr><td>${m("c")} (Konstante)</td><td>${m("0")}</td><td>Konstantenregel</td></tr>
                <tr><td>${m("x<sup>n</sup>")}</td><td>${m("n · x<sup>n−1</sup>")}</td><td>Potenzregel (${m("n ∈ ℝ")})</td></tr>
                <tr><td>${m("c · g(x)")}</td><td>${m("c · g′(x)")}</td><td>Faktorregel</td></tr>
                <tr><td>${m("g(x) ± h(x)")}</td><td>${m("g′(x) ± h′(x)")}</td><td>Summenregel</td></tr>
                <tr><td>${m(sqrtOp("x") + " = x<sup>1/2</sup>")}</td><td>${m(frac("1", "2" + sqrtOp("x")))}</td><td>für ${m("x &gt; 0")}</td></tr>
                <tr><td>${m(frac("1", "x") + " = x<sup>−1</sup>")}</td><td>${m("−" + frac("1", "x<sup>2</sup>"))}</td><td>für ${m("x ≠ 0")}</td></tr>
                <tr><td>${m("sin(x)")} / ${m("cos(x)")}</td><td>${m("cos(x)")} / ${m("−sin(x)")}</td><td>Bogenmaß!</td></tr>
                <tr><td>${m("e<sup>x</sup>")} / ${m("ln(x)")}</td><td>${m("e<sup>x</sup>")} / ${m(frac("1", "x"))}</td><td>Q-Phase (eA)</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel (h-Methode & Tangente)",
          html: `
            ${example(
              "Beispiel: f(x) = x² an der Stelle x₀ = 2",
              `
                <p><strong>Aufgabe:</strong> Bestimme ${m("f′(2)")} mithilfe der ${m("h")}-Methode sowie die Gleichung der Tangente und Normale im Punkt ${m("P(2 | 4)")}.</p>
                <p><strong>1. Differenzenquotient aufstellen &amp; vereinfachen:</strong></p>
                ${block(
                  `<span>${frac("f(2 + h) − f(2)", "h")} = ${frac("(2 + h)<sup>2</sup> − 2<sup>2</sup>", "h")} = ${frac("4 + 4h + h<sup>2</sup> − 4", "h")}</span>`,
                  `<span>= ${frac("h · (4 + h)", "h")} = 4 + h &nbsp;&nbsp;(für h ≠ 0)</span>`
                )}
                <p><strong>2. Grenzwert ${m("h → 0")} bilden:</strong></p>
                ${block(`<span>f′(2) = ${lim("h → 0")} (4 + h) = <strong>4</strong></span>`)}
                <p><strong>3. Tangentengleichung in ${m("P(2 | 4)")}:</strong></p>
                ${block(`<span>t(x) = 4 · (x − 2) + 4 = <strong>4x − 4</strong></span>`)}
                <p><strong>4. Normalengleichung (senkrecht zur Tangente, ${m("m<sub>n</sub> = −1/4")}):</strong></p>
                ${block(`<span>n(x) = −${frac("1", "4")} · (x − 2) + 4 = <strong>−${frac("1", "4")}x + 4,5</strong></span>`)}
              `
            )}
          `
        },
        {
          title: "Rechenschema & Grafisches Ableiten",
          html: `
            <ol class="explain-list">
              <li><strong>Punkt bestimmen:</strong> Falls nur ${m("x<sub>0</sub>")} gegeben ist, zuerst ${m("y<sub>0</sub> = f(x<sub>0</sub>)")} berechnen.</li>
              <li><strong>Steigung bestimmen:</strong> ${m("f′(x)")} bilden und ${m("x<sub>0</sub>")} einsetzen ⇒ ${m("m = f′(x<sub>0</sub>)")}.</li>
              <li><strong>Geradengleichung aufstellen:</strong> Punkt-Steigungsform ${m("t(x) = m(x − x<sub>0</sub>) + y<sub>0</sub>")} ausmultiplizieren.</li>
              <li><strong>Tangente von außen (Punkt liegt <em>nicht</em> auf ${m("f")}):</strong> Berührstelle ${m("u")} als Unbekannte ansetzen, Punkt in ${m("t(x) = f′(u)(x − u) + f(u)")} einsetzen und nach ${m("u")} lösen!</li>
            </ol>
            <div class="explain-subhead">Regeln für das grafische Ableiten</div>
            <ul class="explain-list">
              <li>Wo ${m("f")} <strong>steigt</strong> ⇒ ${m("f′")} verläuft <strong>oberhalb</strong> der x-Achse (${m("f′ &gt; 0")}).</li>
              <li>Wo ${m("f")} <strong>fällt</strong> ⇒ ${m("f′")} verläuft <strong>unterhalb</strong> der x-Achse (${m("f′ &lt; 0")}).</li>
              <li>An <strong>Hoch- oder Tiefpunkten</strong> von ${m("f")} hat ${m("f′")} eine <strong>Nullstelle</strong> mit Vorzeichenwechsel.</li>
              <li>An <strong>Wendepunkten</strong> von ${m("f")} (steilste Stelle!) hat ${m("f′")} einen <strong>Hoch- oder Tiefpunkt</strong>.</li>
            </ul>
          `
        },
        {
          title: "Differenzierbarkeit, Knickstelle & Klausur-Fallen",
          html: `
            ${warn(
              "Stetig heißt nicht automatisch differenzierbar!",
              `Schalte oben auf <strong>f(x) = |x|</strong> und ziehe P auf ${m("x<sub>0</sub> = 0")}: Der Graph ist dort zwar zusammenhängend (stetig), hat aber einen <strong>Knick</strong>. Der rechtsseitige Grenzwert des Differenzenquotienten ist ${m("+1")}, der linksseitige ${m("−1")}. Weil beide Grenzwerte nicht übereinstimmen, existiert ${m("f′(0)")} <em>nicht</em>!`
            )}
            <ul class="explain-list">
              <li><strong>Differenzierbar ⇒ stetig:</strong> Jede in ${m("x<sub>0</sub>")} differenzierbare Funktion ist dort zwingend stetig — die Umkehrung gilt aber nicht!</li>
              <li><strong>Operatoren im Abitur:</strong> „Im Zeitraum ${m("[t<sub>1</sub>; t<sub>2</sub>]")}" / „durchschnittlich“ ⇒ <strong>Differenzenquotient</strong>. „Zum Zeitpunkt ${m("t<sub>0</sub>")}" / „momentan“ ⇒ <strong>Ableitung ${m("f′(t<sub>0</sub>)")}</strong>.</li>
              <li><strong>Bogenmaß (RAD) beim GTR:</strong> Bei ${m("sin(x)")} und ${m("cos(x)")} gelten die Ableitungsregeln ausschließlich im Bogenmaß!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Weiter: Kurvendiskussion (f, f′, f″) →" },
        { id: "uni-taylor", label: "Ausblick: Von der Tangente zu Taylor →" }
      ]
    },

    // ========================================================================
    // 1.2 Kurvendiskussion & f, f', f'' (E-Phase / Q-Phase)
    // ========================================================================
    "curve-sketch": {
      title: "Kurvendiskussion & Zusammenhang f, f′, f″",
      phase: "E-Phase (Jg. 11) & Q-Phase · Kernthema",
      sections: [
        {
          title: "Grundidee: Bestand, Steigung, Krümmung & NEW-Regel",
          html: `
            <p>Bei einer <strong>Funktionsuntersuchung (Kurvendiskussion)</strong> übersetzt man sichtbare geometrische Eigenschaften eines Graphen in exakte algebraische Bedingungen für ${m("f")}, ${m("f′")} und ${m("f″")}:</p>
            <ul class="explain-list">
              <li><strong>${m("f(x)")}</strong> beschreibt die <strong>Höhe / den Bestand</strong> (Nullstellen, y-Achsenabschnitt, Randverhalten).</li>
              <li><strong>${m("f′(x)")}</strong> beschreibt die <strong>Steigung / Monotonie</strong> (steigen, fallen, waagerechte Tangenten).</li>
              <li><strong>${m("f″(x)")}</strong> beschreibt die <strong>Krümmung</strong> (Linkskurve vs. Rechtskurve aus der Vogelperspektive entlang der Kurve nach rechts).</li>
            </ul>
            ${merksatz(
              "Die NEW-Regel (senkrecht untereinander lesen!)",
              `<strong>f</strong>: <u>E</u>xtremstelle → <u>W</u>endestelle &nbsp;|&nbsp; <strong>f′</strong>: <u>N</u>ullstelle → <u>E</u>xtremstelle &nbsp;|&nbsp; <strong>f″</strong>: Vorzeichen → <u>N</u>ullstelle. Ziehe den Scanner ${m("x<sub>0</sub>")} per Pinch über alle drei Graphen!`
            )}
          `
        },
        {
          title: "Nachschlage-Tabelle aller Kriterien",
          html: `
            <table class="explain-table">
              <thead><tr><th>Eigenschaft von ${m("f")}</th><th>Notwendig</th><th>Hinreichend</th></tr></thead>
              <tbody>
                <tr><td><strong>Achsensymmetrie</strong> (y-Achse)</td><td colspan="2">${m("f(−x) = f(x)")} (Polynom: nur gerade Exponenten)</td></tr>
                <tr><td><strong>Punktsymmetrie</strong> (0 | 0)</td><td colspan="2">${m("f(−x) = −f(x)")} (Polynom: nur ungerade Exponenten)</td></tr>
                <tr><td><strong>Streng mon. steigend / fallend</strong></td><td colspan="2">${m("f′(x) &gt; 0")} (steigend) &nbsp;/&nbsp; ${m("f′(x) &lt; 0")} (fallend)</td></tr>
                <tr><td><strong>Hochpunkt H</strong></td><td>${m("f′(x<sub>E</sub>) = 0")}</td><td>VZW von ${m("f′")}: <strong>+ → −</strong> oder ${m("f″(x<sub>E</sub>) &lt; 0")}</td></tr>
                <tr><td><strong>Tiefpunkt T</strong></td><td>${m("f′(x<sub>E</sub>) = 0")}</td><td>VZW von ${m("f′")}: <strong>− → +</strong> oder ${m("f″(x<sub>E</sub>) &gt; 0")}</td></tr>
                <tr><td><strong>Links- / Rechtskrümmung</strong></td><td colspan="2">${m("f″(x) &gt; 0")} (konvex/links) &nbsp;/&nbsp; ${m("f″(x) &lt; 0")} (konkav/rechts)</td></tr>
                <tr><td><strong>Wendepunkt W</strong></td><td>${m("f″(x<sub>W</sub>) = 0")}</td><td>VZW von ${m("f″")} oder ${m("f‴(x<sub>W</sub>) ≠ 0")}</td></tr>
                <tr><td><strong>Sattelpunkt S</strong></td><td>${m("f′ = 0")} &amp; ${m("f″ = 0")}</td><td>Wendepunkt mit waagerechter Tangente (<strong>kein</strong> VZW bei ${m("f′")}!)</td></tr>
              </tbody>
            </table>
            ${block(
              `<span><strong>Wendetangente in W:</strong> &nbsp; t<sub>W</sub>(x) = f′(x<sub>W</sub>) · (x − x<sub>W</sub>) + f(x<sub>W</sub>)</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel (Extrema & Wendepunkt)",
          html: `
            ${example(
              "Beispiel: f(x) = (1/3)x³ − x",
              `
                <p><strong>1. Ableitungen:</strong> ${m("f′(x) = x<sup>2</sup> − 1")}, &nbsp; ${m("f″(x) = 2x")}, &nbsp; ${m("f‴(x) = 2")}.</p>
                <p><strong>2. Extrempunkte:</strong></p>
                ${block(
                  `<span>Notwendig: f′(x) = x<sup>2</sup> − 1 = 0 &nbsp;⇒&nbsp; x<sub>1</sub> = −1, &nbsp; x<sub>2</sub> = 1</span>`,
                  `<span>Hinreichend: f″(−1) = −2 &lt; 0 ⇒ <strong>HP</strong> &nbsp;|&nbsp; f″(1) = +2 &gt; 0 ⇒ <strong>TP</strong></span>`
                )}
                <p><strong>y-Werte in ${m("f")} einsetzen:</strong> ${m("f(−1) = " + frac("2", "3"))} ⇒ <strong>${m("H(−1 | " + frac("2", "3") + ")")}</strong>; &nbsp; ${m("f(1) = −" + frac("2", "3"))} ⇒ <strong>${m("T(1 | −" + frac("2", "3") + ")")}</strong>.</p>
                <p><strong>3. Wendepunkt &amp; Wendetangente:</strong></p>
                ${block(
                  `<span>f″(x) = 2x = 0 ⇒ x<sub>W</sub> = 0; &nbsp; f‴(0) = 2 ≠ 0 ⇒ <strong>W(0 | 0)</strong></span>`,
                  `<span>Steigung in W: f′(0) = −1 &nbsp;⇒&nbsp; Wendetangente <strong>t<sub>W</sub>(x) = −x</strong></span>`
                )}
              `
            )}
          `
        },
        {
          title: "7-Schritte-Prüfschema für Klausur & Abitur",
          html: `
            <ol class="explain-list">
              <li><strong>Definitionsbereich &amp; Symmetrie:</strong> Prüfe ${m("f(−x)")} auf Achsen- oder Punktsymmetrie (halbiert oft die Rechenarbeit!).</li>
              <li><strong>Globalverhalten:</strong> Bestimme ${m(lim("x → +∞") + " f(x)")} und ${m(lim("x → −∞") + " f(x)")} (bei Polynomen entscheidet der Summand mit höchstem Exponenten!).</li>
              <li><strong>Achsenschnittpunkte:</strong> y-Achse ${m("f(0)")}; Nullstellen ${m("f(x) = 0")} (Ausklammern, pq-Formel, Substitution oder GTR).</li>
              <li><strong>Ableitungen:</strong> ${m("f′(x)")}, ${m("f″(x)")}, ${m("f‴(x)")} sauber und vereinfacht aufschreiben.</li>
              <li><strong>Extrempunkte:</strong> Notwendig (${m("f′=0")}) → Hinreichend (${m("f″ ≠ 0")} oder VZW) → y-Wert in ${m("f(x)")}!</li>
              <li><strong>Wendepunkte:</strong> Notwendig (${m("f″=0")}) → Hinreichend (${m("f‴ ≠ 0")} oder VZW) → y-Wert in ${m("f(x)")}!</li>
              <li><strong>Globale Extrema auf ${m("[a; b]")}:</strong> Vergleiche alle lokalen Extremwerte <strong>mit den Randwerten ${m("f(a)")} und ${m("f(b)")}</strong>!</li>
            </ol>
          `
        },
        {
          title: "Sonderfälle & Typische Prüfungsfehler",
          html: `
            ${warn(
              "Falle f″(x₀) = 0 — NICHT automatisch ein Sattelpunkt!",
              `Vergleiche ${m("f(x) = x<sup>3</sup>")} (Sattelpunkt bei ${m("x=0")}, kein VZW von ${m("f′")}) mit ${m("g(x) = x<sup>4</sup>")} (<strong>Tiefpunkt</strong> bei ${m("x=0")}, obwohl ${m("g″(0) = 0")}!). Wenn die zweite Ableitung 0 ergibt, hilft das <strong>Vorzeichenwechsel-Kriterium (VZW)</strong> von ${m("f′")} immer zuverlässig weiter!`
            )}
            <ul class="explain-list">
              <li><strong>Stelle vs. Punkt:</strong> „Extrem<em>stelle</em>“ verlangt nur ${m("x<sub>E</sub>")}; „Extrem<em>punkt</em>“ verlangt beide Koordinaten ${m("(x<sub>E</sub> | y<sub>E</sub>)")}.</li>
              <li><strong>Stärkste Zu-/Abnahme im Sachkontext:</strong> Das Stichwort „Wann wächst/sinkt der Bestand am schnellsten?“ fragt nach dem <strong>Wendepunkt von ${m("f")}</strong> (= Extremstelle von ${m("f′")}) — und auch hier Randwerte von ${m("f′")} prüfen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "← Zurück: Sekante & Tangente (Jg. 11)" },
        { id: "param-family", label: "Weiter: Funktionsscharen (eA) →" }
      ]
    },

    // ========================================================================
    // 2.1 e-, ln- & Verknüpfte Funktionen (Q-Phase eA / LK)
    // ========================================================================
    "exp-log": {
      title: "e-, ln- & verknüpfte Funktionen",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Das Wesen der Eulerschen Zahl e & von ln(x)",
          html: `
            <p>Betrachtet man Exponentialfunktionen ${m("f(x) = b<sup>x</sup>")}, ist ihre Ableitung immer proportional zur Funktion selbst: ${m("f′(x) = f′(0) · b<sup>x</sup> = ln(b) · b<sup>x</sup>")}.</p>
            <p>Die <strong>Eulersche Zahl ${m("e ≈ 2,7182818")}</strong> ist genau jene eindeutige Basis, bei der die Tangente im Punkt ${m("(0 | 1)")} die Steigung <strong>${m("1")}</strong> hat — sodass ${m("f(x) = e<sup>x</sup>")} exakt <strong>seine eigene Ableitung</strong> ist!</p>
            ${block(
              `<span>e = ${lim("n → ∞")} (1 + ${frac("1", "n")})<sup>n</sup> ≈ 2,71828</span>`,
              `<span>(e<sup>x</sup>)′ = e<sup>x</sup> &nbsp;&nbsp;⇔&nbsp;&nbsp; ln(e<sup>x</sup>) = x &nbsp;&nbsp;und&nbsp;&nbsp; e<sup>ln(x)</sup> = x &nbsp;(x &gt; 0)</span>`
            )}
            <p>Der <strong>natürliche Logarithmus ${m("ln(x)")}</strong> entsteht durch Spiegelung von ${m("e<sup>x</sup>")} an der Winkelhalbierenden ${m("y = x")}. Er existiert nur für ${m("x &gt; 0")} und besitzt bei ${m("x = 0")} eine senkrechte Asymptote.</p>
          `
        },
        {
          title: "Rechengesetze, Ableitungsregeln & Dominanz",
          html: `
            <div class="explain-subhead">Produkt-, Ketten- &amp; Quotientenregel</div>
            ${block(
              `<span>(u · v)′ = u′ · v + u · v′</span>`,
              `<span>(u(v(x)))′ = u′(v(x)) · v′(x)</span>`,
              `<span>(${frac("u", "v")})′ = ${frac("u′ · v − u · v′", "v<sup>2</sup>")}</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Funktion ${m("f(x)")}</th><th>Ableitung ${m("f′(x)")}</th><th>Stammfunktion ${m("F(x)")}</th></tr></thead>
              <tbody>
                <tr><td>${m("e<sup>k·x</sup>")}</td><td>${m("k · e<sup>k·x</sup>")}</td><td>${m(frac("1", "k") + " · e<sup>k·x</sup>")}</td></tr>
                <tr><td>${m("e<sup>g(x)</sup>")}</td><td>${m("g′(x) · e<sup>g(x)</sup>")}</td><td>— (allg. nicht elementar)</td></tr>
                <tr><td>${m("b<sup>x</sup> = e<sup>ln(b)·x</sup>")}</td><td>${m("ln(b) · b<sup>x</sup>")}</td><td>${m(frac("1", "ln(b)") + " · b<sup>x</sup>")}</td></tr>
                <tr><td>${m("ln(x)")}</td><td>${m(frac("1", "x"))}</td><td>${m("x · ln(x) − x")}</td></tr>
                <tr><td>${m("ln(g(x))")}</td><td>${m(frac("g′(x)", "g(x)"))}</td><td>—</td></tr>
              </tbody>
            </table>
            <div class="explain-subhead">Dominanz der e-Funktion (Abitur-Standard!)</div>
            ${block(
              `<span>${lim("x → +∞")} x<sup>n</sup> · e<sup>−k·x</sup> = 0 &nbsp;&nbsp;(k &gt; 0, n ∈ ℝ)</span>`,
              `<span>${lim("x → +∞")} ${frac("ln(x)", "x<sup>n</sup>")} = 0 &nbsp;&nbsp;und&nbsp;&nbsp; ${lim("x → 0⁺")} x · ln(x) = 0</span>`
            )}
            <p><strong>Merkfolge des Wachstums:</strong> ${m("ln(x) ≪ x<sup>n</sup> ≪ e<sup>k·x</sup>")} — die Exponentialfunktion „gewinnt“ für ${m("x → +∞")} immer gegen jedes Polynom, und jedes Polynom gewinnt gegen ${m("ln(x)")}!</p>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: f(x) = (x − 1) · e⁻ˣ",
          html: `
            ${example(
              "LK-Klassiker: f(x) = (x − 1) · e⁻ˣ",
              `
                <p><strong>1. Ableiten (Produkt- &amp; Kettenregel + Ausklammern!):</strong></p>
                ${block(
                  `<span>f′(x) = 1 · e<sup>−x</sup> + (x − 1) · (−e<sup>−x</sup>) = (2 − x) · e<sup>−x</sup></span>`,
                  `<span>f″(x) = −1 · e<sup>−x</sup> + (2 − x) · (−e<sup>−x</sup>) = (x − 3) · e<sup>−x</sup></span>`
                )}
                <p><strong>2. Null-, Extrem- &amp; Wendepunkt (da ${m("e<sup>−x</sup> &gt; 0")} immer!):</strong></p>
                <ul class="explain-list">
                  <li>Nullstelle: ${m("x − 1 = 0 ⇒ N(1 | 0)")}</li>
                  <li>Extrempunkt: ${m("2 − x = 0 ⇒ x = 2")}; ${m("f″(2) = −e<sup>−2</sup> &lt; 0 ⇒ H(2 | e<sup>−2</sup>)")}</li>
                  <li>Wendepunkt: ${m("x − 3 = 0 ⇒ x = 3")}; VZW ${m("− → + ⇒ W(3 | 2e<sup>−3</sup>)")}</li>
                </ul>
                <p><strong>3. Stammfunktion per Produktansatz ${m("F(x) = (Ax + B)·e<sup>−x</sup>")}:</strong></p>
                ${block(
                  `<span>F′(x) = (−Ax + A − B) · e<sup>−x</sup> = (x − 1) · e<sup>−x</sup></span>`,
                  `<span>Koeffizientenvergleich: −A = 1 ⇒ A = −1; &nbsp; A − B = −1 ⇒ B = 0</span>`,
                  `<span>⇒ &nbsp;<strong>F(x) = −x · e<sup>−x</sup></strong></span>`
                )}
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema & Logarithmusgesetze",
          html: `
            <ol class="explain-list">
              <li><strong>Sofort ausklammern:</strong> Nach jeder Produktregel-Anwendung den gemeinsamen Faktor ${m("e<sup>g(x)</sup>")} ausklammern und den Polynomteil zusammenfassen!</li>
              <li><strong>Gleichungen mit ${m("e")} lösen:</strong> Nach ${m("e<sup>…</sup>")} umstellen und auf beiden Seiten ${m("ln(…)")} anwenden. Bei ${m("p(x)·e<sup>g(x)</sup> = 0")} den <strong>Satz vom Nullprodukt</strong> nutzen (${m("e<sup>g(x)</sup> &gt; 0")}).</li>
              <li><strong>Asymptoten getrennt prüfen:</strong> Verhalten für ${m("x → +∞")} und ${m("x → −∞")} immer getrennt untersuchen!</li>
              <li><strong>Logarithmusgesetze:</strong> ${m("ln(a·b) = ln a + ln b")}, &nbsp; ${m("ln(" + frac("a", "b") + ") = ln a − ln b")}, &nbsp; ${m("ln(a<sup>r</sup>) = r · ln a")}.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Häufigster LK-Fehler: Innere Ableitung vergessen!",
              `Bei ${m("(e<sup>−kx</sup>)′ = <strong>−k</strong> · e<sup>−kx</sup>")} und ${m("(e<sup>−x²</sup>)′ = <strong>−2x</strong> · e<sup>−x²</sup>")} fehlt im Stress oft das Minuszeichen oder der Vorfaktor aus der Kettenregel!`
            )}
            <ul class="explain-list">
              <li><strong>Achtung ${m("ln(a + b)")}:</strong> Es gilt <em>nicht</em> ${m("ln(a + b) = ln a + ln b")}! Summen im Logarithmus lassen sich nicht aufteilen.</li>
              <li><strong>„Zeigen Sie, dass F Stammfunktion ist“:</strong> Im Abitur niemals umständlich integrieren — einfach ${m("F′(x)")} ableiten und zeigen, dass ${m("F′(x) = f(x)")} herauskommt!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "param-family", label: "Weiter: e-Funktionsscharen & Ortskurven →" },
        { id: "growth-ode", label: "Anwendung: Wachstumsmodelle (eA) →" }
      ]
    },

    // ========================================================================
    // 2.2 Funktionsscharen & Ortskurven (Q-Phase eA / LK)
    // ========================================================================
    "param-family": {
      title: "Funktionsscharen & Ortskurven",
      phase: "Q-Phase (eA / LK) · Kernthema Abitur",
      sections: [
        {
          title: "Anschauliche Idee: Scharfächer, Ortskurve & Fixpunkte",
          html: `
            <p>Eine <strong>Funktionsschar ${m("f<sub>a</sub>(x)")}</strong> beschreibt eine ganze Familie von Funktionen, die sich durch einen reellen Parameter ${m("a")} (oft ${m("a &gt; 0")} oder ${m("a ≠ 0")}) unterscheiden. Jeder feste Wert von ${m("a")} liefert eine konkrete Kurve im <strong>Scharfächer</strong>.</p>
            <ul class="explain-list">
              <li><strong>Charakteristische Punkte in Abhängigkeit von ${m("a")}:</strong> Null-, Extrem- und Wendepunkte verschieben sich mit ${m("a")} — ihre Koordinaten sind Terme in ${m("a")}, z.B. ${m("H<sub>a</sub>(x(a) | y(a))")}.</li>
              <li><strong>Ortskurve:</strong> Die geometrische Bahn, auf der <em>alle</em> Hoch-, Tief- oder Wendepunkte der gesamten Schar liegen.</li>
              <li><strong>Gemeinsame Punkte (Fixpunkte):</strong> Punkte ${m("P(x<sub>0</sub> | y<sub>0</sub>)")}, durch die sämtliche Graphen der Schar unabhängig vom Wert ${m("a")} verlaufen.</li>
            </ul>
            ${merksatz("Pinch-Tipp", "Ziehe den Punkt Hₐ direkt entlang der gestrichelten Ortskurve — der Parameter a passt sich automatisch live an!")}
          `
        },
        {
          title: "Die 4 Standard-Aufgabentypen bei Scharen",
          html: `
            <table class="explain-table">
              <thead><tr><th>Aufgabentyp</th><th>Mathematischer Ansatz</th></tr></thead>
              <tbody>
                <tr><td><strong>1. Extrem-/Wendepunkt in Abh. von ${m("a")}</strong></td><td>${m("f<sub>a</sub>′(x) = 0")} nach ${m("x")} lösen (${m("a")} wie feste Zahl behandeln!), ${m("f<sub>a</sub>″")} mit Fallunterscheidung prüfen</td></tr>
                <tr><td><strong>2. Ortskurve bestimmen</strong></td><td>${m("x = x(a)")} nach ${m("a")} umstellen → in ${m("y = y(a)")} einsetzen ⇒ ${m("y<sub>Ort</sub>(x)")}</td></tr>
                <tr><td><strong>3. Gemeinsame Punkte (Fixpunkte)</strong></td><td>${m("f<sub>a</sub>(x) = f<sub>b</sub>(x)")} mit ${m("a ≠ b")} lösen (Faktor ${m("(a − b)")} ausklammern &amp; teilen!)</td></tr>
                <tr><td><strong>4. Schar-Graph zu gegebener Eigenschaft</strong></td><td>z.B. „Wann hat ${m("f<sub>a</sub>")} bei ${m("x=2")} Steigung ${m("0")}?“ ⇒ ${m("f<sub>a</sub>′(2) = 0")} nach ${m("a")} lösen</td></tr>
              </tbody>
            </table>
            ${block(
              `<span>H<sub>a</sub>(x(a) | y(a)) &nbsp;⇒&nbsp; a = a(x) &nbsp;⇒&nbsp; y<sub>Ort</sub>(x) = y(a(x))</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: fₐ(x) = x · e⁻ᵃˣ (a > 0)",
          html: `
            ${example(
              "Abitur-Klassiker: fₐ(x) = x · e⁻ᵃˣ  (a > 0)",
              `
                <p><strong>1. Ableitungen nach ${m("x")} (${m("a")} bleibt konstant!):</strong></p>
                ${block(
                  `<span>f<sub>a</sub>′(x) = (1 − ax) · e<sup>−ax</sup> &nbsp;&nbsp;|&nbsp;&nbsp; f<sub>a</sub>″(x) = (a<sup>2</sup>x − 2a) · e<sup>−ax</sup></span>`
                )}
                <p><strong>2. Hochpunkt ${m("H<sub>a</sub>")}:</strong></p>
                ${block(
                  `<span>1 − ax = 0 ⇒ x<sub>H</sub> = ${frac("1", "a")}; &nbsp; f<sub>a</sub>″(${frac("1", "a")}) = −a · e<sup>−1</sup> &lt; 0 (da a &gt; 0) ⇒ HP!</span>`,
                  `<span>y<sub>H</sub> = f<sub>a</sub>(${frac("1", "a")}) = ${frac("1", "a·e")} &nbsp;⇒&nbsp; <strong>H<sub>a</sub>(${frac("1", "a")} | ${frac("1", "a·e")})</strong></span>`
                )}
                <p><strong>3. Ortskurve aller Hochpunkte:</strong></p>
                ${block(
                  `<span>Aus x = ${frac("1", "a")} folgt a = ${frac("1", "x")} &nbsp;(mit x &gt; 0, da a &gt; 0)</span>`,
                  `<span>Einsetzen in y: &nbsp; y<sub>Ort</sub>(x) = ${frac("1", frac("1", "x") + " · e")} = <strong>${frac("1", "e")} · x</strong> &nbsp;(Ursprungsgerade!)</span>`
                )}
                <p><strong>4. Gemeinsamer Punkt:</strong> ${m("x · e<sup>−ax</sup> = x · e<sup>−bx</sup> ⇒ x = 0 ⇒ P(0 | 0)")}.</p>
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema & Fallunterscheidung",
          html: `
            <ol class="explain-list">
              <li><strong>Vorzeichen von ${m("a")} beachten:</strong> Prüfe bei jedem Wurzelziehen (z.B. ${m("x<sup>2</sup> = a")}) und jeder Ungleichung (${m("f<sub>a</sub>″ &lt; 0")}), ob eine <strong>Fallunterscheidung</strong> (${m("a &gt; 0, a = 0, a &lt; 0")}) nötig ist!</li>
              <li><strong>Ortskurve mit Definitionsbereich:</strong> Notiere immer, welche ${m("x")}-Werte überhaupt angenommen werden (z.B. ${m("a &gt; 0 ⇒ x = 1/a &gt; 0")}).</li>
              <li><strong>Probe für gemeinsame Punkte:</strong> Setze das gefundene ${m("x<sub>0</sub>")} in ${m("f<sub>a</sub>(x<sub>0</sub>)")} ein — der Parameter ${m("a")} muss sich vollständig wegkürzen!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Niemals nach dem Parameter a ableiten!",
              `Gesucht ist fast immer ${m("f<sub>a</sub>′(x)")} — also die Ableitung nach <strong>x</strong>! Reine Parameter-Summanden wie ${m("+a<sup>2</sup>")} fallen beim Ableiten weg (${m("0")}), und bei ${m("(a·x<sup>3</sup>)′ = 3a·x<sup>2</sup>")} bleibt ${m("a")} einfach als Faktor stehen.`
            )}
            <ul class="explain-list">
              <li><strong>Achtung Division durch ${m("a")}:</strong> Nur erlaubt, wenn ${m("a ≠ 0")} vorausgesetzt oder der Fall ${m("a = 0")} separat untersucht wurde (vgl. kubische Schar ${m("x<sup>3</sup> − ax")}!).</li>
              <li><strong>Schnittwinkel im gemeinsamen Punkt:</strong> Die Steigung in ${m("(0 | 0)")} hängt oft von ${m("a")} ab — zwei Graphen schneiden sich orthogonal, wenn ${m("f<sub>a</sub>′(0) · f<sub>b</sub>′(0) = −1")} gilt.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "exp-log", label: "← Zurück: e- & ln-Funktionen" },
        { id: "curve-sketch", label: "Grundlagen: Kurvendiskussion (Jg. 11) →" }
      ]
    },

    // ========================================================================
    // 3.1 Riemann-Summen & Hauptsatz (HDI) (Q-Phase eA / LK)
    // ========================================================================
    "integral-hdi": {
      title: "Ober-/Untersumme & Hauptsatz (HDI)",
      phase: "Q-Phase (eA / LK) · Integralrechnung",
      sections: [
        {
          title: "Grundvorstellungen: Bestand rekonstruieren & Fläche messen",
          html: `
            <p>Die Integralrechnung dreht das Ableiten um: Kennt man die <strong>Änderungsrate ${m("f(x)")}</strong> (z.B. Geschwindigkeit oder Zuflussrate in L/min), liefert das Integral die <strong>Gesamtänderung des Bestands</strong> im Intervall ${m("[a; b]")}.</p>
            <p>Geometrisch zerlegt man ${m("[a; b]")} in ${m("n")} gleich breite Streifen der Breite ${m("Δx = " + frac("b − a", "n"))}:</p>
            <ul class="explain-list">
              <li><strong>Untersumme ${m("U<sub>n</sub>")}:</strong> Jeder Streifen nutzt den <em>kleinsten</em> Funktionswert in seinem Teilintervall (liegt bei ${m("f ≥ 0")} komplett unter der Kurve).</li>
              <li><strong>Obersumme ${m("O<sub>n</sub>")}:</strong> Jeder Streifen nutzt den <em>größten</em> Funktionswert (überdeckt die Kurve von oben).</li>
            </ul>
            ${merksatz("Einschließungsprinzip", `Stets gilt ${m("U<sub>n</sub> ≤ " + intOp("a", "b") + " f(x) dx ≤ O<sub>n</sub>")}. Für stetige Funktionen streben beide Summen für ${m("n → ∞")} gegen denselben exakten Grenzwert!`)}
          `
        },
        {
          title: "Hauptsatz (HDI), Rechenregeln & Stammfunktions-Tabelle",
          html: `
            ${block(
              `<span>${intOp("a", "b")} f(x) dx = ${lim("n → ∞")} U<sub>n</sub> = ${lim("n → ∞")} O<sub>n</sub> = ${evalBar("F(x)", "a", "b")} = F(b) − F(a)</span>`,
              `<span>I<sub>a</sub>(x) = ${intOp("a", "x")} f(t) dt &nbsp;⇒&nbsp; <strong>I<sub>a</sub>′(x) = f(x)</strong> &nbsp;und&nbsp; I<sub>a</sub>(a) = 0</span>`
            )}
            <div class="explain-subhead">Wichtige Stammfunktionen (auf einen Blick)</div>
            <table class="explain-table">
              <thead><tr><th>Funktion ${m("f(x)")}</th><th>Stammfunktion ${m("F(x)")}</th><th>Hinweis</th></tr></thead>
              <tbody>
                <tr><td>${m("x<sup>n</sup>")}</td><td>${m(frac("1", "n + 1") + " · x<sup>n+1</sup>")}</td><td>für ${m("n ≠ −1")}</td></tr>
                <tr><td>${m(frac("1", "x"))}</td><td>${m("ln|x|")}</td><td>für ${m("x ≠ 0")}</td></tr>
                <tr><td>${m("e<sup>x</sup>")} / ${m("e<sup>kx+c</sup>")}</td><td>${m("e<sup>x</sup>")} / ${m(frac("1", "k") + " · e<sup>kx+c</sup>")}</td><td>lin. Substitution</td></tr>
                <tr><td>${m("sin(x)")} / ${m("cos(x)")}</td><td>${m("−cos(x)")} / ${m("sin(x)")}</td><td>Vorzeichen beachten!</td></tr>
                <tr><td>${m("g(m·x + c)")}</td><td>${m(frac("1", "m") + " · G(m·x + c)")}</td><td>lineare Substitution</td></tr>
                <tr><td>${m(frac("g′(x)", "g(x)"))}</td><td>${m("ln|g(x)|")}</td><td>logarithmische Integration</td></tr>
              </tbody>
            </table>
            <div class="explain-subhead">Integral-Rechenregeln</div>
            <ul class="explain-list">
              <li><strong>Linearität:</strong> ${m(intOp("a", "b") + " (c·f + g) dx = c·" + intOp("a", "b") + " f dx + " + intOp("a", "b") + " g dx")}.</li>
              <li><strong>Intervalladditivität:</strong> ${m(intOp("a", "c") + " f dx + " + intOp("c", "b") + " f dx = " + intOp("a", "b") + " f dx")}.</li>
              <li><strong>Grenzen tauschen:</strong> ${m(intOp("b", "a") + " f dx = −" + intOp("a", "b") + " f dx")}.</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Integral vs. Fläche",
          html: `
            ${example(
              "Beispiel: f(x) = x² − 1 auf [0; 2]",
              `
                <p><strong>1. Stammfunktion:</strong> ${m("F(x) = " + frac("1", "3") + "x<sup>3</sup> − x")} &nbsp;(Probe: ${m("F′(x) = x<sup>2</sup> − 1 ✓")}).</p>
                <p><strong>2. Orientiertes Integral (Netto-Bilanz):</strong></p>
                ${block(
                  `<span>${intOp("0", "2")} (x<sup>2</sup> − 1) dx = ${evalBar(frac("1", "3") + "x<sup>3</sup> − x", "0", "2")} = (${frac("8", "3")} − 2) − 0 = <strong>${frac("2", "3")}</strong></span>`
                )}
                <p><strong>3. Geometrischer Flächeninhalt (Nullstelle bei ${m("x<sub>0</sub> = 1")} trennen!):</strong></p>
                ${block(
                  `<span>A<sub>1</sub> = |${intOp("0", "1")} (x<sup>2</sup> − 1) dx| = |${frac("1", "3")} − 1| = ${frac("2", "3")}</span>`,
                  `<span>A<sub>2</sub> = |${intOp("1", "2")} (x<sup>2</sup> − 1) dx| = |(${frac("8", "3")} − 2) − (−${frac("2", "3")})| = ${frac("4", "3")}</span>`,
                  `<span>Gesamtfläche: &nbsp; A = ${frac("2", "3")} + ${frac("4", "3")} = <strong>2 FE</strong> &nbsp;(≠ ${frac("2", "3")}!)</span>`
                )}
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema: Integral, Fläche & Bestand",
          html: `
            <ol class="explain-list">
              <li><strong>Fragestellung klären:</strong> Ist nach der <em>Nettoänderung / dem Integral</em> gefragt (direkt integrieren) oder nach dem <em>Flächeninhalt / der Gesamtstrecke</em> (Nullstellen trennen &amp; Beträge addieren)?</li>
              <li><strong>Bestand zum Zeitpunkt ${m("t")}:</strong> Anfangsbestand ${m("B(a)")} nicht vergessen: ${m("B(b) = B(a) + " + intOp("a", "b") + " f(t) dt")}!</li>
              <li><strong>Stammfunktion prüfen:</strong> Immer im Kopf ${m("F′(x)")} ableiten — dauert 5 Sekunden und verhindert Folgefehler.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Stammfunktion vs. Integralfunktion!",
              `Jede Integralfunktion ${m("I<sub>a</sub>(x) = " + intOp("a", "x") + " f(t) dt")} hat <strong>zwingend mindestens eine Nullstelle</strong> (nämlich bei ${m("x = a")}: ${m("I<sub>a</sub>(a) = 0")}). Eine allgemeine Stammfunktion wie ${m("F(x) = x<sup>2</sup> + 5")} hat gar keine Nullstelle und ist daher <em>keine</em> Integralfunktion!`
            )}
            <ul class="explain-list">
              <li><strong>Vorzeichen für ${m("x &lt; a")}:</strong> Läuft man von ${m("a")} nach <em>links</em>, dreht sich das Vorzeichen von ${m("I<sub>a</sub>(x)")} um!</li>
              <li><strong>Symmetrie spart Rechenzeit:</strong> Bei punktsymmetrischem ${m("f")} gilt ${m(intOp("−a", "a") + " f(x) dx = 0")}; bei achsensymmetrischem ${m("f")} gilt ${m(intOp("−a", "a") + " f(x) dx = 2 · " + intOp("0", "a") + " f(x) dx")}.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-apps", label: "Weiter: Flächen & Uneigentliche Integrale →" },
        { id: "diff-basics", label: "Grundlagen: Ableitungsbegriff (Jg. 11) →" }
      ]
    },

    // ========================================================================
    // 3.2 Flächen zwischen Graphen & Uneigentliche Integrale (eA)
    // ========================================================================
    "integral-apps": {
      title: "Flächen, Mittelwert & Uneigentliche Integrale",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Grundidee: Differenzfunktion, Mittelwert & Unendliche Flächen",
          html: `
            <p><strong>1. Fläche zwischen zwei Graphen ${m("f")} und ${m("g")}:</strong> Die vertikale Höhe jedes schmalen Streifens beträgt ${m("|f(x) − g(x)|")}. Verschiebt man beide Kurven gemeinsam nach oben oder unten, ändert sich ihr Abstand nicht — daher spielt die Lage zur x-Achse keine Rolle, <strong>nur Schnittstellen von ${m("f")} und ${m("g")}</strong> müssen getrennt werden!</p>
            <p><strong>2. Integraler Mittelwert:</strong> Welche konstante Höhe ${m("m̄")} hat ein Rechteck über ${m("[a; b]")}, das genau denselben orientierten Flächeninhalt einschließt wie ${m("f")}?</p>
            <p><strong>3. Uneigentliche Integrale (eA):</strong> Streckt sich eine Fläche ins Unendliche (${m("z → ∞")}) oder schießt an einer Polstelle nach oben (${m("ε → 0⁺")}), entscheidet der Grenzwert von ${m("A(z)")}, ob die Fläche trotzdem <strong>endlich (konvergent)</strong> bleibt!</p>
          `
        },
        {
          title: "Formelsammlung & Konvergenz-Tabelle (eA)",
          html: `
            ${block(
              `<span>A = ${intOp("a", "b")} |f(x) − g(x)| dx &nbsp;&nbsp;|&nbsp;&nbsp; ȳ = ${frac("1", "b − a")} · ${intOp("a", "b")} f(x) dx</span>`,
              `<span>${intOp("1", "∞")} ${frac("1", "x<sup>p</sup>")} dx = ${lim("z → ∞")} ${intOp("1", "z")} x<sup>−p</sup> dx = ${frac("1", "p − 1")} &nbsp;(für p &gt; 1)</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Uneigentliches Integral</th><th>Parameter</th><th>Verhalten &amp; Wert</th></tr></thead>
              <tbody>
                <tr><td>${m(intOp("1", "∞") + " " + frac("1", "x<sup>p</sup>") + " dx")}</td><td>${m("p &gt; 1")}</td><td><strong>konvergent</strong> → ${m(frac("1", "p − 1"))}</td></tr>
                <tr><td>${m(intOp("1", "∞") + " " + frac("1", "x") + " dx")}</td><td>${m("p = 1")}</td><td><strong>divergent</strong> (${m("ln(z) → +∞")})</td></tr>
                <tr><td>${m(intOp("1", "∞") + " " + frac("1", "x<sup>p</sup>") + " dx")}</td><td>${m("p &lt; 1")}</td><td><strong>divergent</strong> (${m("z<sup>1−p</sup> → +∞")})</td></tr>
                <tr><td>${m(intOp("0", "1") + " " + frac("1", "x<sup>p</sup>") + " dx")}</td><td>${m("p &lt; 1")}</td><td><strong>konvergent</strong> → ${m(frac("1", "1 − p"))} (z.B. ${m(frac("1", sqrtOp("x")) + " → 2")})</td></tr>
                <tr><td>${m(intOp("0", "∞") + " e<sup>−kx</sup> dx")}</td><td>${m("k &gt; 0")}</td><td><strong>konvergent</strong> → ${m(frac("1", "k"))}</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnete Beispiele (Graphenfläche & Konvergenz)",
          html: `
            ${example(
              "Beispiel A: Fläche zwischen f(x) = 2x und g(x) = x²",
              `
                <p><strong>1. Schnittstellen:</strong> ${m("2x = x<sup>2</sup> ⇒ x(2 − x) = 0 ⇒ x<sub>1</sub> = 0, x<sub>2</sub> = 2")}.</p>
                <p><strong>2. Differenzfunktion integrieren:</strong></p>
                ${block(
                  `<span>A = |${intOp("0", "2")} (2x − x<sup>2</sup>) dx| = |${evalBar("x<sup>2</sup> − " + frac("1", "3") + "x<sup>3</sup>", "0", "2")}| = |4 − ${frac("8", "3")}| = <strong>${frac("4", "3")} FE</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Uneigentliches Integral für 1/x² vs. 1/x",
              `
                ${block(
                  `<span>A(z) = ${intOp("1", "z")} x<sup>−2</sup> dx = ${evalBar("−" + frac("1", "x"), "1", "z")} = −${frac("1", "z")} + 1 &nbsp;${lim("z → ∞")}→&nbsp; <strong>1</strong> (konvergent!)</span>`,
                  `<span>B(z) = ${intOp("1", "z")} ${frac("1", "x")} dx = ${evalBar("ln(x)", "1", "z")} = ln(z) − 0 &nbsp;${lim("z → ∞")}→&nbsp; <strong>+∞</strong> (divergent!)</span>`
                )}
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema (Beide Typen)",
          html: `
            <div class="explain-subhead">Fläche zwischen ${m("f")} und ${m("g")} auf ${m("[a; b]")}</div>
            <ol class="explain-list">
              <li><strong>Schnittstellen bestimmen:</strong> ${m("f(x) = g(x)")} lösen und nur jene Lösungen behalten, die <em>innerhalb</em> von ${m("(a; b)")} liegen.</li>
              <li><strong>Abschnittsweise integrieren:</strong> Für jedes Teilintervall ${m("|" + intOp("x<sub>i</sub>", "x<sub>i+1</sub>") + " (f(x) − g(x)) dx|")} berechnen und addieren.</li>
            </ol>
            <div class="explain-subhead">Uneigentliches Integral (Typ 1 &amp; Typ 2)</div>
            <ol class="explain-list">
              <li><strong>Variable Grenze einführen:</strong> ${m("A(z) = " + intOp("a", "z") + " f(x) dx")} bzw. ${m("A(ε) = " + intOp("ε", "b") + " f(x) dx")}.</li>
              <li><strong>Exakt auswerten:</strong> ${m("A(z) = F(z) − F(a)")} als Term in ${m("z")} (bzw. ${m("ε")}) notieren.</li>
              <li><strong>Grenzwert bilden &amp; benennen:</strong> Endlich ⇒ <em>konvergent</em>; unbeschränkt ⇒ <em>divergent</em>.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Niemals „∞“ direkt einsetzen!",
              `Ausdrücke wie „${m("F(∞) − F(1)")}“ sind formal falsch und kosten im Abitur Punkte. Immer sauber über eine Ersatzvariable ${m("z")} (oder ${m("t, u")}) integrieren und dann explizit ${m(lim("z → ∞") + " A(z)")} schreiben!`
            )}
            <ul class="explain-list">
              <li><strong>Nullstellen von ${m("f")} sind egal — Schnittstellen zählen!</strong> Beim Integral zwischen ${m("f")} und ${m("g")} nur an den Stellen aufteilen, an denen ${m("f(x) = g(x)")} gilt.</li>
              <li><strong>Gegenläufiges Verhalten an ${m("0")} und ${m("∞")}:</strong> Bei ${m("x → ∞")} braucht ${m("1/x<sup>p</sup>")} ein <strong>großes</strong> ${m("p &gt; 1")} (fällt schnell genug ab); an der Polstelle ${m("x → 0⁺")} ein <strong>kleines</strong> ${m("p &lt; 1")} (wächst langsam genug)! Bei ${m("p = 1")} divergieren <em>beide</em>!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-hdi", label: "← Zurück: Riemann-Summen & HDI" },
        { id: "rotation3d", label: "Weiter: 3D-Rotationskörper & Gabriels Horn →" }
      ]
    },

    // ========================================================================
    // 4.1 3D-Rotationskörper um die x-Achse (Q-Phase eA / LK)
    // ========================================================================
    "rotation3d": {
      title: "3D-Rotationskörper um die x-Achse",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Grundidee: Zylinderscheiben-Zerlegung im Raum",
          html: `
            <p>Dreht man die Fläche zwischen dem Graphen von ${m("f")} und der x-Achse im Intervall ${m("[a; b]")} um 360° um die x-Achse, entsteht ein drehsymmetrischer <strong>Rotationskörper</strong> (z.B. Vase, Kegel, Kugel oder Paraboloid).</p>
            <p>Um sein Volumen zu berechnen, zerschneidet man den Körper senkrecht zur x-Achse in ${m("n")} dünne <strong>Zylinderscheiben</strong> der Dicke ${m("Δx")}. Jede Scheibe an der Stelle ${m("x<sub>i</sub>")} besitzt den Radius ${m("r = f(x<sub>i</sub>)")} und damit das Scheibenvolumen:</p>
            ${block(
              `<span>ΔV<sub>i</sub> = π · r<sup>2</sup> · Δx = π · (f(x<sub>i</sub>))<sup>2</sup> · Δx</span>`,
              `<span>V = ${lim("n → ∞")} ${sumOp("i = 1", "n")} π · (f(x<sub>i</sub>))<sup>2</sup> · Δx = <strong>π · ${intOp("a", "b")} (f(x))<sup>2</sup> dx</strong></span>`
            )}
            ${merksatz("Pinch-Tipp", "Ziehe den Schieberegler φ von 0° auf 360° und erhöhe n — man sieht unmittelbar, wie die Zylinderscheiben die glatte 3D-Oberfläche formen!")}
          `
        },
        {
          title: "Formelsammlung: Vollkörper, Hohlkörper & Klassiker",
          html: `
            ${block(
              `<span><strong>Vollkörper:</strong> &nbsp; V = π · ${intOp("a", "b")} (f(x))<sup>2</sup> dx</span>`,
              `<span><strong>Hohlkörper (f ≥ g ≥ 0):</strong> &nbsp; V = π · ${intOp("a", "b")} [ (f(x))<sup>2</sup> − (g(x))<sup>2</sup> ] dx</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Körper</th><th>Profilfunktion ${m("f(x)")}</th><th>Intervall</th><th>Exaktes Volumen</th></tr></thead>
              <tbody>
                <tr><td><strong>Kegel</strong></td><td>${m(frac("R", "h") + " · x")}</td><td>${m("[0; h]")}</td><td>${m(frac("1", "3") + " π R<sup>2</sup> h")}</td></tr>
                <tr><td><strong>Kugel</strong></td><td>${m(sqrtOp("R<sup>2</sup> − x<sup>2</sup>"))}</td><td>${m("[−R; R]")}</td><td>${m(frac("4", "3") + " π R<sup>3</sup>")}</td></tr>
                <tr><td><strong>Paraboloid</strong></td><td>${m(sqrtOp("x"))}</td><td>${m("[0; b]")}</td><td>${m(frac("1", "2") + " π b<sup>2</sup>")}</td></tr>
                <tr><td><strong>Gabriels Horn</strong></td><td>${m(frac("1", "x"))}</td><td>${m("[1; ∞)")}</td><td>${m("V = π")} (endlich!)</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnete Beispiele (Kegel & Gabriels Horn)",
          html: `
            ${example(
              "Beispiel A: Herleitung der Kegelformel",
              `
                <p>Die Ursprungsgerade ${m("f(x) = " + frac("R", "h") + " · x")} rotiert auf ${m("[0; h]")} um die x-Achse:</p>
                ${block(
                  `<span>V = π · ${intOp("0", "h")} (${frac("R", "h")} x)<sup>2</sup> dx = π · ${frac("R<sup>2</sup>", "h<sup>2</sup>")} · ${evalBar(frac("1", "3") + "x<sup>3</sup>", "0", "h")}</span>`,
                  `<span>= π · ${frac("R<sup>2</sup>", "h<sup>2</sup>")} · ${frac("h<sup>3</sup>", "3")} = <strong>${frac("1", "3")} π R<sup>2</sup> h</strong> ✓</span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Gabriels Horn — endliches Volumen, unendliche Farbe!",
              `
                <p>Für ${m("f(x) = " + frac("1", "x"))} auf ${m("[1; b]")} gilt:</p>
                ${block(
                  `<span>V(b) = π · ${intOp("1", "b")} ${frac("1", "x<sup>2</sup>")} dx = π · ${evalBar("−" + frac("1", "x"), "1", "b")} = π · (1 − ${frac("1", "b")}) &nbsp;${lim("b → ∞")}→&nbsp; <strong>π ≈ 3,14 VE</strong></span>`
                )}
                <p>Obwohl der Querschnitt ${m(intOp("1", "∞") + " " + frac("1", "x") + " dx = ∞")} und auch die Mantelfläche <strong>unendlich groß</strong> sind, fasst die unendlich lange Trompete nur genau ${m("π")} Liter Farbe!</p>
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema (Schritt für Schritt)",
          html: `
            <ol class="explain-list">
              <li><strong>Integrationsgrenzen ${m("a, b")} klären:</strong> Oft durch Nullstellen oder vorgegebene Länge/Höhe im Sachkontext festgelegt.</li>
              <li><strong>Erst quadrieren, dann integrieren!</strong> Berechne zuerst ${m("(f(x))<sup>2</sup>")} (bei Summen <em>binomische Formel</em> anwenden, z.B. ${m("(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup>")}).</li>
              <li><strong>Stammfunktion bilden &amp; Grenzen einsetzen:</strong> Faktor ${m("π")} am besten vor das Integral ziehen und erst ganz am Ende multiplizieren!</li>
              <li><strong>Einheiten beachten:</strong> Im Sachkontext (z.B. ${m("1 LE = 1 cm")}) Ergebnis in ${m("cm<sup>3</sup> = mL")} oder Liter (${m("1 L = 1000 cm<sup>3</sup>")}) umrechnen.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Hohlkörper-Falle: (f − g)² ≠ f² − g²!",
              `Beim Volumen zwischen äußerer Kurve ${m("f")} und innerer Kurve ${m("g")} subtrahiert man die beiden <strong>Volumina</strong>: ${m("V = π · " + intOp("a", "b") + " (f(x)<sup>2</sup> − g(x)<sup>2</sup>) dx")} — niemals die Differenz zuerst quadrieren!`
            )}
            <ul class="explain-list">
              <li><strong>Nicht „Integral quadrieren“:</strong> ${m(intOp("a", "b") + " (f(x))<sup>2</sup> dx")} ist etwas völlig anderes als ${m("(" + intOp("a", "b") + " f(x) dx)<sup>2</sup>")}!</li>
              <li><strong>Faktor ${m("π")} vergessen:</strong> Vor allem beim Ablesen aus dem GTR-Integral-Befehl wird das abschließende „${m("· π")}“ häufig vergessen.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-apps", label: "← Zurück: Uneigentliche Integrale" },
        { id: "optimization", label: "Weiter: Extremwertprobleme →" }
      ]
    },

    // ========================================================================
    // 4.2 Extremwertprobleme mit Nebenbedingungen (Q-Phase eA / LK)
    // ========================================================================
    "optimization": {
      title: "Extremwertprobleme mit Nebenbedingungen",
      phase: "Q-Phase (eA / LK) · Optimierung",
      sections: [
        {
          title: "Grundidee: Hauptbedingung, Nebenbedingung & Zielfunktion",
          html: `
            <p>Bei einer <strong>Optimierungsaufgabe</strong> soll eine geometrische oder wirtschaftliche Größe (Fläche, Volumen, Materialverbrauch, Kosten oder Abstand) möglichst <strong>groß (Maximum)</strong> oder möglichst <strong>klein (Minimum)</strong> werden.</p>
            <p>Meist hängt die gesuchte Größe zunächst von <em>zwei</em> Variablen ab (z.B. Breite und Höhe oder Radius ${m("r")} und Höhe ${m("h")}). Durch eine <strong>Nebenbedingung</strong> (z.B. festes Volumen ${m("V = 1 L")} oder Punkt liegt auf dem Graphen ${m("y = f(u)")}) ersetzt man eine Variable — übrig bleibt die <strong>Zielfunktion ${m("Z(u)")}</strong> mit nur noch einer Variablen!</p>
            ${merksatz("Split-Screen-Prinzip", "Ziehe die Figur links per Pinch und beobachte rechts gleichzeitig, wie der rote Punkt auf der Zielfunktion Z(u) exakt ins Maximum/Minimum wandert, wo Z′(u) = 0 wird!")}
          `
        },
        {
          title: "Die 3 klassischen Abitur-Typen auf einen Blick",
          html: `
            <table class="explain-table">
              <thead><tr><th>Problemtyp</th><th>Hauptbedingung</th><th>Typische Nebenbedingung</th></tr></thead>
              <tbody>
                <tr><td><strong>Figur unter Graph</strong> (Rechteck / Dreieck)</td><td>${m("A(u, v) = 2u · v")} bzw. ${m("u · v")}</td><td>Eckpunkt liegt auf Graph: ${m("v = f(u)")}</td></tr>
                <tr><td><strong>Verpackung / 3D-Körper</strong> (Dose, Schachtel)</td><td>Oberfläche ${m("O(r, h) = 2πr<sup>2</sup> + 2πrh")} minimieren</td><td>Festes Volumen: ${m("V = πr<sup>2</sup>h ⇒ h = " + frac("V", "πr<sup>2</sup>"))}</td></tr>
                <tr><td><strong>Minimaler Abstand</strong> Punkt ${m("P")} zu Graph ${m("f")}</td><td>${m("d(u) = " + sqrtOp("(u − x<sub>P</sub>)<sup>2</sup> + (f(u) − y<sub>P</sub>)<sup>2</sup>"))}</td><td><strong>Trick:</strong> Optimiere ${m("Z(u) = d<sup>2</sup>(u)")} ohne Wurzel!</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Optimale 1-Liter-Konservendose",
          html: `
            ${example(
              "Klassiker: Minimaler Blechverbrauch bei festem Volumen V",
              `
                <p><strong>1. Hauptbedingung (Oberfläche minimieren):</strong> ${m("O(r, h) = 2πr<sup>2</sup> + 2πrh")}.</p>
                <p><strong>2. Nebenbedingung (Volumen fest):</strong> ${m("V = πr<sup>2</sup>h ⇒ h = " + frac("V", "πr<sup>2</sup>"))}.</p>
                <p><strong>3. Zielfunktion ${m("O(r)")} (für ${m("r &gt; 0")}):</strong></p>
                ${block(
                  `<span>O(r) = 2πr<sup>2</sup> + 2πr · ${frac("V", "πr<sup>2</sup>")} = <strong>2πr<sup>2</sup> + ${frac("2V", "r")}</strong></span>`
                )}
                <p><strong>4. Ableiten &amp; Minimum finden:</strong></p>
                ${block(
                  `<span>O′(r) = 4πr − ${frac("2V", "r<sup>2</sup>")} = 0 &nbsp;⇒&nbsp; 4πr<sup>3</sup> = 2V &nbsp;⇒&nbsp; r<sup>3</sup> = ${frac("V", "2π")}</span>`,
                  `<span>O″(r) = 4π + ${frac("4V", "r<sup>3</sup>")} &gt; 0 &nbsp;(für alle r &gt; 0 ⇒ <strong>globales Minimum!</strong>)</span>`
                )}
                <p><strong>5. Überraschendes Ergebnis für ${m("h")}:</strong></p>
                ${block(
                  `<span>h = ${frac("V", "πr<sup>2</sup>")} = ${frac("2πr<sup>3</sup>", "πr<sup>2</sup>")} = <strong>2r = d</strong> &nbsp;(Höhe = Durchmesser!)</span>`
                )}
                <p>Für ${m("V = 1000 cm<sup>3</sup>")} ergibt sich ${m("r ≈ 5,42 cm")} und ${m("h ≈ 10,84 cm")}.</p>
              `
            )}
          `
        },
        {
          title: "6-Schritte-Abitur-Rechenschema",
          html: `
            <ol class="explain-list">
              <li><strong>Skizze &amp; Variablen benennen:</strong> Skizziere die Situation und lege sprechende Variablen (z.B. ${m("u, r, h")}) fest.</li>
              <li><strong>Hauptbedingung (HB):</strong> Formel für die zu optimierende Größe notieren.</li>
              <li><strong>Nebenbedingung (NB):</strong> Zusammenhang zwischen den Variablen formulieren und nach einer Variablen umstellen.</li>
              <li><strong>Zielfunktion ${m("Z(u)")} + Definitionsbereich ${m("D<sub>Z</sub>")}:</strong> NB in HB einsetzen; sinnvolle Grenzen (z.B. ${m("0 &lt; u &lt; 3")}) angeben!</li>
              <li><strong>Lokale Extrema von ${m("Z")} bestimmen:</strong> ${m("Z′(u) = 0")} lösen und mit ${m("Z″")} oder VZW prüfen.</li>
              <li><strong>Randwerte vergleichen &amp; Antwortsatz:</strong> Prüfe ${m("Z")} an den Rändern von ${m("D<sub>Z</sub>")}, berechne alle gefragten Größen (z.B. auch ${m("h")} und ${m("O<sub>min</sub>")}) und formuliere einen Antwortsatz mit Einheiten!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            ${warn(
              "Randwertprüfung nicht vergessen!",
              `Ein lokales Extremum im Inneren ist nicht automatisch das <strong>globale</strong> Optimum auf ${m("[a; b]")}. Im Abitur gibt die explizite Kontrolle von ${m("Z(a)")} und ${m("Z(b)")} (bzw. Grenzwertverhalten für ${m("r → 0⁺")} und ${m("r → ∞")}) fast immer eigene Bewertungseinheiten!`
            )}
            <ul class="explain-list">
              <li><strong>Abstands-Trick:</strong> Da die Wurzelfunktion streng monoton wächst, hat ${m("d(u) = " + sqrtOp("g(u)"))} exakt dieselbe Minimalstelle wie ${m("Z(u) = d<sup>2</sup>(u) = g(u)")} — das spart aufwendige Kettenregeln!</li>
              <li><strong>Antwort vollständig?</strong> Lies am Ende nochmals die Frage: War nur nach ${m("u")} gefragt, oder nach den kompletten Abmessungen und dem maximalen Flächeninhalt?</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Grundlagen: Extremwertkriterien →" },
        { id: "uni-surface", label: "Ausblick: Optimierung in 3D (Gradient) →" }
      ]
    },

    // ========================================================================
    // 5.1 Wachstumsmodelle & Differentialgleichungen (Q-Phase eA / LK)
    // ========================================================================
    "growth-ode": {
      title: "Wachstumsmodelle & Differentialgleichungen",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Grundidee: Was ist eine Differentialgleichung (DGL)?",
          html: `
            <p>Bei einer normalen Gleichung ist eine <em>Zahl</em> ${m("x")} gesucht. Bei einer <strong>Differentialgleichung (DGL)</strong> ist eine gesamte <strong>Funktion ${m("f(t)")}</strong> gesucht, für die ein Zusammenhang zwischen Bestand ${m("f(t)")} und seiner momentanen Änderungsrate ${m("f′(t)")} gilt.</p>
            <p>Das eingeblendete <strong>Richtungsfeld</strong> zeichnet an jedem Punkt ${m("(t | y)")} die dort vorgeschriebene Steigung ${m("f′(t)")} als kleinen Strich ein — jede Lösungskurve „schwimmt“ exakt tangential durch dieses Strömungsfeld. Der Anfangswert ${m("f(0) = f<sub>0</sub>")} legt eindeutig fest, welche Kurve durchlaufen wird!</p>
            ${merksatz("Warum es drei Modelle gibt", "Ungebremste Vermehrung → exponentiell; feste Obergrenze mit maximalem Starttempo (z.B. Erwärmung eines Kaffees) → beschränkt; begrenzte Ressourcen & Ansteckung (z.B. Epidemie, Population) → logistisch (S-Kurve)!")}
          `
        },
        {
          title: "Große Vergleichstabelle der 3 Wachstumsmodelle (eA)",
          html: `
            <table class="explain-table">
              <thead><tr><th>Modell</th><th>DGL (Wachstumsgesetz)</th><th>Explizite Lösung ${m("f(t)")}</th><th>Besonderheit</th></tr></thead>
              <tbody>
                <tr>
                  <td><strong>Exponentiell</strong></td>
                  <td>${m("f′(t) = k · f(t)")}</td>
                  <td>${m("f<sub>0</sub> · e<sup>k·t</sup>")}</td>
                  <td>Konstante Verdopplungs-/Halbwertszeit ${m("T = " + frac("ln(2)", "|k|"))}</td>
                </tr>
                <tr>
                  <td><strong>Beschränkt</strong></td>
                  <td>${m("f′(t) = k · (S − f(t))")}</td>
                  <td>${m("S − (S − f<sub>0</sub>) · e<sup>−k·t</sup>")}</td>
                  <td>Grenze ${m("S")}; steilst am Anfang (${m("t = 0")}); kein WP!</td>
                </tr>
                <tr>
                  <td><strong>Logistisch</strong></td>
                  <td>${m("f′(t) = k · f(t) · (S − f(t))")}</td>
                  <td>${m(frac("S", "1 + (" + frac("S", "f<sub>0</sub>") + " − 1) · e<sup>−k·S·t</sup>"))}</td>
                  <td>S-Kurve; <strong>Wendepunkt</strong> bei ${m("f(t<sub>W</sub>) = " + frac("S", "2"))}!</td>
                </tr>
              </tbody>
            </table>
            ${block(
              `<span>Für alle k &gt; 0 bei beschränktem &amp; logistischem Wachstum: &nbsp; ${lim("t → ∞")} f(t) = <strong>S</strong></span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Wendepunkt bei logistischem Wachstum",
          html: `
            ${example(
              "eA-Beweis: Warum liegt die maximale Rate exakt bei f = S/2?",
              `
                <p>Die Änderungsrate beim logistischen Wachstum hängt als Parabel von ${m("f")} ab:</p>
                ${block(`<span>f′(t) = k · f(t) · (S − f(t)) = k·S·f(t) − k·(f(t))<sup>2</sup></span>`)}
                <p>Leite beide Seiten nach ${m("t")} ab (Kettenregel beachten!):</p>
                ${block(
                  `<span>f″(t) = k · f′(t) · (S − 2·f(t))</span>`,
                  `<span>f″(t<sub>W</sub>) = 0 &nbsp;⇔&nbsp; S − 2·f(t<sub>W</sub>) = 0 &nbsp;(da k &gt; 0, f′ &gt; 0)</span>`,
                  `<span>⇒ &nbsp; <strong>f(t<sub>W</sub>) = ${frac("S", "2")}</strong> &nbsp;&nbsp;(exakt halbe Sättigungsgrenze!)</span>`
                )}
                <p>Die maximale Wachstumsgeschwindigkeit beträgt dann genau ${m("f′<sub>max</sub> = k · " + frac("S", "2") + " · " + frac("S", "2") + " = " + frac("k·S<sup>2</sup>", "4"))}.</p>
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema (Modellwahl, Probe & Parameter)",
          html: `
            <ol class="explain-list">
              <li><strong>DGL-Probe („Weisen Sie nach, dass f Lösung der DGL ist“):</strong> Berechne getrennt die <strong>linke Seite</strong> ${m("f′(t)")} (ableiten!) und die <strong>rechte Seite</strong> (z.B. ${m("k·(S − f(t))")}) und zeige algebraisch, dass beide Terme identisch sind!</li>
              <li><strong>Wachstumskonstante ${m("k")} bestimmen:</strong> Gegebenen zweiten Messpunkt ${m("(t<sub>1</sub> | y<sub>1</sub>)")} in ${m("f(t)")} einsetzen, nach ${m("e<sup>…</sup>")} isolieren und logarithmieren (${m("ln")}).</li>
              <li><strong>Prognose &amp; Zeitpunkt:</strong> Bestand nach Zeit ${m("t")} ⇒ ${m("f(t)")} berechnen; „Wann erreicht Bestand Wert ${m("y")}?“ ⇒ ${m("f(t) = y")} lösen.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Sonderfall f₀ > S",
          html: `
            ${warn(
              "Was passiert, wenn der Startwert f₀ größer als die Grenze S ist?",
              `Ziehe im Modul den grünen Punkt ${m("f<sub>0</sub>")} per Pinch über die gestrichelte Linie ${m("S")}! Dann wird ${m("(S − f(t)) &lt; 0")} ⇒ ${m("f′(t) &lt; 0")} — der Bestand <strong>sinkt</strong> von oben gegen die Sättigungsgrenze ${m("S")} (z.B. heißer Tee kühlt auf Raumtemperatur ${m("S")} ab oder überfüllte Population schrumpft auf Tragfähigkeit ${m("S")})!`
            )}
            <ul class="explain-list">
              <li><strong>Exponentieller Zerfall vs. beschränkte Abnahme:</strong> Exponentieller Zerfall ${m("f<sub>0</sub>·e<sup>−kt</sup>")} strebt gegen ${m("0")}; beschränkte Abnahme gegen ${m("S &gt; 0")}!</li>
              <li><strong>Schreibweise im logistischen Exponenten:</strong> Manche Bücher schreiben ${m("e<sup>−k·S·t</sup>")} (DGL ${m("f′ = k·f·(S−f)")}), andere ${m("e<sup>−r·t</sup>")} (mit ${m("r = k·S")}) — lies immer genau die vorgegebene DGL in der Aufgabenstellung!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "exp-log", label: "← Zurück: e- & ln-Funktionen" },
        { id: "uni-chaos", label: "Ausblick: Von 1D-DGL zu 3D-Chaos →" }
      ]
    },

    // ========================================================================
    // 5.2 Trassierung & Steckbriefaufgaben / LGS (Q-Phase eA / LK)
    // ========================================================================
    "reconstruction": {
      title: "Trassierung (C⁰/C¹/C²) & Steckbriefaufgaben",
      phase: "Q-Phase (eA / LK) · Funktionsanpassung",
      sections: [
        {
          title: "Grundidee: Übergangsqualitäten C⁰, C¹ und C²",
          html: `
            <p>Bei einer <strong>Trassierung</strong> sollen zwei bestehende Wege, Bahngleise oder Achterbahnschienen möglichst sanft durch ein Übergangspolynom ${m("f(x)")} verbunden werden. Je nach Komfort- und Sicherheitsanforderung unterscheidet man drei Stufen:</p>
            <ul class="explain-list">
              <li><strong>${m("C<sup>0</sup>")} (stetig / Sprungfrei):</strong> Nur die Funktionswerte stimmen an den Anschlusspunkten überein — es bleibt ein harter <strong>Knick</strong> (Sprung in ${m("f′")}).</li>
              <li><strong>${m("C<sup>1</sup>")} (knickfrei / differenzierbar):</strong> Auch die Steigungen ${m("f′")} passen nahtlos zusammen — allerdings springt die <strong>Krümmung ${m("f″")}</strong> (beim Autofahren ein abrupter Ruck am Lenkrad!).</li>
              <li><strong>${m("C<sup>2</sup>")} (krümmungsruckfrei):</strong> Zusätzlich stimmen die Krümmungen ${m("f″")} an den Übergängen überein — absolut sanftes Fahren (bei 2 geraden Anschlüssen: 6 Bedingungen ⇒ Polynom Grad 5!).</li>
            </ul>
            ${merksatz("Grundregel für den Polynomgrad", `Ein allgemeines Polynom vom Grad ${m("n")} hat genau <strong>${m("n + 1")}</strong> unbekannte Koeffizienten — man benötigt daher stets <strong>${m("n + 1")} unabhängige Gleichungen</strong>!`)}
          `
        },
        {
          title: "Vollständiges Steckbrief-Wörterbuch (Nachschlage-Tabelle)",
          html: `
            <table class="explain-table">
              <thead><tr><th>Textformulierung in der Aufgabe</th><th>Gleichung(en)</th></tr></thead>
              <tbody>
                <tr><td>„Graph verläuft durch ${m("P(x<sub>0</sub> | y<sub>0</sub>)")}“</td><td>${m("f(x<sub>0</sub>) = y<sub>0</sub>")}</td></tr>
                <tr><td>„schneidet die y-Achse bei ${m("c")}“</td><td>${m("f(0) = c")}</td></tr>
                <tr><td>„Nullstelle bei ${m("x<sub>0</sub>")}“</td><td>${m("f(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„berührt die x-Achse bei ${m("x<sub>0</sub>")}“</td><td>${m("f(x<sub>0</sub>) = 0")} <strong>und</strong> ${m("f′(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„knickfrei an Gerade mit Steigung ${m("m")}“</td><td>${m("f′(x<sub>0</sub>) = m")}</td></tr>
                <tr><td>„Extrempunkt ${m("E(x<sub>0</sub> | y<sub>0</sub>)")}“</td><td>${m("f(x<sub>0</sub>) = y<sub>0</sub>")} <strong>und</strong> ${m("f′(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„Wendepunkt ${m("W(x<sub>0</sub> | y<sub>0</sub>)")}“</td><td>${m("f(x<sub>0</sub>) = y<sub>0</sub>")} <strong>und</strong> ${m("f″(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„Sattelpunkt ${m("S(x<sub>0</sub> | y<sub>0</sub>)")}“</td><td>${m("f(x<sub>0</sub>) = y<sub>0</sub>")}, ${m("f′(x<sub>0</sub>) = 0")} <strong>und</strong> ${m("f″(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„krümmungsruckfrei an Gerade bei ${m("x<sub>0</sub>")}“</td><td>${m("f″(x<sub>0</sub>) = 0")}</td></tr>
                <tr><td>„achsensymmetrisch zur y-Achse“</td><td>nur gerade Exponenten (${m("ax<sup>4</sup> + bx<sup>2</sup> + c")})</td></tr>
                <tr><td>„punktsymmetrisch zu ${m("(0 | 0)")}“</td><td>nur ungerade Exponenten (${m("ax<sup>5</sup> + bx<sup>3</sup> + cx")})</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Knickfreie C¹-Trassierung (Grad 3)",
          html: `
            ${example(
              "Beispiel: Waagerechter Anschluss in A(0|0) und B(2|2)",
              `
                <p><strong>Ansatz (4 Bedingungen ⇒ Grad 3):</strong> ${m("f(x) = ax<sup>3</sup> + bx<sup>2</sup> + cx + d")}, &nbsp; ${m("f′(x) = 3ax<sup>2</sup> + 2bx + c")}.</p>
                <p><strong>Bedingungen übersetzen:</strong></p>
                <ul class="explain-list">
                  <li>(I) ${m("f(0) = 0 ⇒ <strong>d = 0</strong>")}</li>
                  <li>(II) ${m("f′(0) = 0 ⇒ <strong>c = 0</strong>")}</li>
                  <li>(III) ${m("f(2) = 2 ⇒ 8a + 4b = 2")}</li>
                  <li>(IV) ${m("f′(2) = 0 ⇒ 12a + 4b = 0")}</li>
                </ul>
                <p><strong>LGS lösen:</strong> (IV) − (III) ergibt ${m("4a = −2 ⇒ <strong>a = −0,5</strong>")}. Einsetzen in (IV): ${m("−6 + 4b = 0 ⇒ <strong>b = 1,5</strong>")}.</p>
                ${block(`<span>Ergebnis: &nbsp; <strong>f(x) = −${frac("1", "2")}x<sup>3</sup> + ${frac("3", "2")}x<sup>2</sup></strong></span>`)}
              `
            )}
          `
        },
        {
          title: "Abitur-Rechenschema (LGS & Plausibilität)",
          html: `
            <ol class="explain-list">
              <li><strong>Symmetrie zuerst prüfen!</strong> Punktsymmetrie bei einer ${m("C<sup>2</sup>")}-Trassierung reduziert ein 6×6-LGS sofort auf ein leichtes 3×3-LGS (${m("ax<sup>5</sup> + bx<sup>3</sup> + cx")})!</li>
              <li><strong>Allgemeines Polynom &amp; Ableitungen notieren:</strong> ${m("f(x)")}, ${m("f′(x)")}, ${m("f″(x)")} sauber aufschreiben.</li>
              <li><strong>Bedingungen sammeln &amp; einsetzen:</strong> Jede Eigenschaft als Gleichung formulieren, Matrix/LGS mit Gauß oder GTR/CAS lösen.</li>
              <li><strong>Sachkontext-Kontrolle:</strong> Prüfe am Ende, ob zwischen A und B ungewollte „Schlenker“ oder Extrempunkte außerhalb des Zielbereichs entstehen!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & eA-Feinheit zur Krümmung κ(x)",
          html: `
            ${warn(
              "Exakte geometrische Krümmung κ(x) vs. f″(x)!",
              `Die echte geometrische Krümmung (Kehrwert des Krümmungskreis-Radius ${m("1/R")}) lautet:`
            )}
            ${block(`<span>κ(x) = ${frac("f″(x)", "(1 + (f′(x))<sup>2</sup>)<sup>3/2</sup>")}</span>`)}
            <p>Wenn eine Trassierung bereits <strong>knickfrei</strong> ist (${m("f′<sub>links</sub> = f′<sub>rechts</sub>")}), ist der Nenner auf beiden Seiten identisch — daher genügt im Abitur tatsächlich die einfachere Bedingung <strong>${m("f″<sub>links</sub> = f″<sub>rechts</sub>")}</strong> (bzw. ${m("f″ = 0")} beim Anschluss an eine Gerade)!</p>
            <ul class="explain-list">
              <li><strong>Wendetangente hat 3 Infos:</strong> „Wendetangente in ${m("x<sub>0</sub>")} ist ${m("y = mx + n")}“ liefert ${m("f(x<sub>0</sub>) = mx<sub>0</sub> + n")}, ${m("f′(x<sub>0</sub>) = m")} <em>und</em> ${m("f″(x<sub>0</sub>) = 0")}!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Grundlagen: f, f′, f″ & Wendepunkte →" },
        { id: "growth-ode", label: "← Zurück: Wachstumsmodelle & DGL" }
      ]
    },

    // ========================================================================
    // 6.1 Uni-Math: 3D-Gebirge, Tangentialebene & Gradient
    // ========================================================================
    "uni-surface": {
      title: "3D-Gebirge, Tangentialebene & Gradient",
      phase: "Über den Tellerrand · Analysis II (Uni)",
      sections: [
        {
          title: "Von 2D-Kurven zu 3D-Gebirgen & Höhenlinien",
          html: `
            <p>In der Schul-Analysis hängt eine Funktion von <em>einer</em> Variablen ab (${m("y = f(x)")}). In Physik, Meteorologie, Wirtschaft und Künstlicher Intelligenz hängen Größen jedoch von <strong>mehreren Variablen</strong> ab: ${m("z = f(x, y)")} ordnet jedem Punkt ${m("(x | y)")} der Ebene eine Höhe ${m("z")} zu — grafisch entsteht ein <strong>3D-Funktionsgebirge</strong>.</p>
            <p>Links oben siehst du dieselbe Fläche als <strong>Höhenlinien-Landkarte (Niveaulinien)</strong>: Alle Punkte entlang derselben Linie haben exakt die gleiche Höhe ${m("f(x, y) = c")}. Liegen die Linien dicht beieinander, ist der Hang besonders steil!</p>
            ${merksatz("Pinch-Tipp", "Drehe das 3D-Gebirge mit 1× Pinch, zoome mit 2× Pinch und schiebe den grünen Punkt P auf der Höhenlinien-Karte — Tangentialebene und Gradientenpfeil wandern in Echtzeit mit!")}
          `
        },
        {
          title: "Formelsammlung: Partielle Ableitung, Gradient & Tangentialebene",
          html: `
            <p>Um in 3D abzuleiten, hält man jeweils eine Variable fest und leitet wie gewohnt nach der anderen ab (<strong>partielle Ableitungen</strong> ${m(frac("∂f", "∂x"))} und ${m(frac("∂f", "∂y"))}). Zusammen bilden sie den <strong>Gradienten ${m("∇f")}</strong>:</p>
            ${block(
              `<span>∇f(x<sub>0</sub>, y<sub>0</sub>) = ${vec2(frac("∂f", "∂x") + "(x<sub>0</sub>, y<sub>0</sub>)", frac("∂f", "∂y") + "(x<sub>0</sub>, y<sub>0</sub>)")} = ${vec2("f<sub>x</sub>", "f<sub>y</sub>")}</span>`,
              `<span><strong>Tangentialebene:</strong> &nbsp; T(x, y) = f(x<sub>0</sub>, y<sub>0</sub>) + f<sub>x</sub>·(x − x<sub>0</sub>) + f<sub>y</sub>·(y − y<sub>0</sub>)</span>`,
              `<span><strong>Richtungsableitung</strong> in Richtung u⃗ (|u⃗| = 1): &nbsp; D<sub>u⃗</sub> f = ∇f · u⃗</span>`
            )}
            <ul class="explain-list">
              <li><strong>Geometrie des Gradienten:</strong> ${m("∇f")} zeigt stets in Richtung des <strong>steilsten Anstiegs</strong> und steht überall <strong>senkrecht auf den Höhenlinien</strong>!</li>
              <li><strong>Stationäre Punkte:</strong> Notwendig für ein Extremum ist ${m("∇f = " + vec2("0", "0"))} (waagerechte Tangentialebene) — das kann aber ein <strong>Gipfel (Max)</strong>, ein <strong>Tal (Min)</strong> oder ein <strong>Sattelpunkt</strong> sein!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Sattelfläche f(x, y) = x² − y²",
          html: `
            ${example(
              "Beispiel: f(x, y) = x² − y² im Punkt P(1 | 2) und in (0 | 0)",
              `
                <p><strong>1. Partielle Ableitungen bilden:</strong></p>
                <ul class="explain-list">
                  <li>Nach ${m("x")} ableiten (${m("y")} wie eine feste Zahl!): ${m("f<sub>x</sub>(x, y) = 2x")}</li>
                  <li>Nach ${m("y")} ableiten (${m("x")} wie eine feste Zahl!): ${m("f<sub>y</sub>(x, y) = −2y")}</li>
                </ul>
                <p><strong>2. Gradient &amp; Tangentialebene in ${m("P(1 | 2)")} mit ${m("f(1, 2) = 1 − 4 = −3")}:</strong></p>
                ${block(
                  `<span>∇f(1, 2) = ${vec2("2", "−4")} &nbsp;&nbsp;(Steilheit |∇f| = ${sqrtOp("2<sup>2</sup> + (−4)<sup>2</sup>")} = ${sqrtOp("20")} ≈ 4,47)</span>`,
                  `<span>T(x, y) = −3 + 2(x − 1) − 4(y − 2) = <strong>2x − 4y + 3</strong></span>`
                )}
                <p><strong>3. Im Ursprung ${m("(0 | 0)")}:</strong> ${m("∇f(0, 0) = " + vec2("0", "0"))} ⇒ waagerechte Tangentialebene! In x-Richtung geht es bergauf (${m("+x<sup>2</sup>")}), in y-Richtung bergab (${m("−y<sup>2</sup>")}) ⇒ <strong>Sattelpunkt!</strong></p>
              `
            )}
          `
        },
        {
          title: "Praxisbrücke: Wie Künstliche Intelligenz mit −∇f lernt",
          html: `
            <p>Moderne <strong>Neuronale Netze (KI / Deep Learning)</strong> besitzen Millionen bis Milliarden einstellbarer Gewichte ${m("w<sub>1</sub>, w<sub>2</sub>, …")}. Eine <em>Fehlerfunktion (Loss)</em> misst, wie schlecht die KI gerade vorhersagt — sie bildet ein gigantisches hochdimensionales Gebirge.</p>
            ${block(
              `<span><strong>Gradient Descent (Lernregel):</strong> &nbsp; w<sub>neu</sub> = w<sub>alt</sub> − η · ∇L(w<sub>alt</sub>)</span>`
            )}
            <p>Die KI berechnet den Gradienten und geht Schritt für Schritt in Gegenrichtung <strong>${m("−∇L")}</strong> (steilster Abstieg) ins Tal — exakt das, was die <strong>Murmel (KI −∇f)</strong> im Modul auf unserem 3D-Gebirge vorführt!</p>
          `
        },
        {
          title: "Zum Ausprobieren & Weiterdenken",
          html: `
            <ul class="explain-list">
              <li><strong>Lokale Täler als KI-Problem:</strong> Starte die Murmel auf <em>Gipfel &amp; Täler</em> an zwei verschiedenen Stellen — je nach Startpunkt landet sie in unterschiedlichen Tälern!</li>
              <li><strong>Vulkan / Krater:</strong> Startest du die Murmel innerhalb des Kraterrands, rollt sie ins innere Minimum; außerhalb rollt sie nach außen weg — der Kraterrand ist eine „Wasserscheide“!</li>
              <li><strong>Ausblick Optimierung mit Nebenbedingung:</strong> Im <em>Lagrange-Formalismus</em> berührt eine Höhenlinie exakt die Nebenbedingungskurve — dort zeigen beide Gradienten in dieselbe Richtung (${m("∇f = λ·∇g")})!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Tangente in 2D (Jg. 11) →" },
        { id: "uni-fourier", label: "Weiter Uni-Math: Fourier-Kreise →" }
      ]
    },

    // ========================================================================
    // 6.2 Uni-Math: Fourier-Epizykel
    // ========================================================================
    "uni-fourier": {
      title: "Fourier-Epizykel: Kreise zeichnen jede Figur",
      phase: "Über den Tellerrand · Fourier-Analysis (Uni)",
      sections: [
        {
          title: "Fouriers revolutionäre Idee (1822)",
          html: `
            <p>Als Joseph Fourier 1822 die Ausbreitung von Wärme untersuchte, formulierte er eine Idee, die selbst berühmte Mathematiker zunächst für unmöglich hielten:</p>
            ${merksatz("Hauptsatz der Fourier-Analysis", "Jede periodische Welle — selbst eine mit harten Ecken und Sprüngen wie eine Rechteckwelle — und sogar jede beliebige geschlossene 2D-Zeichnung lässt sich als Summe perfekt runder Kreisbewegungen (Sinus- & Cosinus-Schwingungen) darstellen!")}
            <p>Hängt man rotierende Zeiger (Kreise / <strong>Epizykel</strong>) mit ganzzahligen Vielfachen der Grundfrequenz (${m("1ω, 2ω, 3ω, …")}) aneinander, zeichnet die letzte Spitze wie durch Magie Rechtecke, Herzen oder deine eigene Skizze!</p>
          `
        },
        {
          title: "Formelsammlung: Reelle, Komplexe & Diskrete Fourier-Transformation",
          html: `
            <div class="explain-subhead">Reelle Fourier-Reihe (1D-Wellen)</div>
            ${block(
              `<span>f(t) = ${frac("a<sub>0</sub>", "2")} + ${sumOp("k = 1", "∞")} ( a<sub>k</sub> · cos(kt) + b<sub>k</sub> · sin(kt) )</span>`
            )}
            <div class="explain-subhead">Komplexe Form (2D-Epizykel in der Ebene ℂ)</div>
            ${block(
              `<span>z(t) = ${sumOp("k = −N", "N")} c<sub>k</sub> · e<sup>i·k·t</sup> &nbsp;&nbsp;mit&nbsp;&nbsp; c<sub>k</sub> = ${frac("1", "M")} ${sumOp("m = 0", "M−1")} z<sub>m</sub> · e<sup>−i·2πkm/M</sup></span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Kurvenform</th><th>Frequenzen ${m("k")}</th><th>Amplituden-Abfall</th><th>Konvergenz</th></tr></thead>
              <tbody>
                <tr><td><strong>Rechteck</strong></td><td>ungerade (${m("1, 3, 5, …")})</td><td>${m("∼ " + frac("1", "k"))}</td><td>langsam + Gibbs-Ohren</td></tr>
                <tr><td><strong>Sägezahn</strong></td><td>alle (${m("1, 2, 3, …")})</td><td>${m("∼ " + frac("1", "k"))}</td><td>langsam + Sprungstelle</td></tr>
                <tr><td><strong>Dreieck</strong></td><td>ungerade (${m("1, 3, 5, …")})</td><td>${m("∼ " + frac("1", "k<sup>2</sup>"))}</td><td>sehr schnell (stetig!)</td></tr>
                <tr><td><strong>★ Eigene Form</strong></td><td>beliebig (${m("±k")})</td><td>per DFT berechnet</td><td>je glatter, desto weniger Kreise</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Aufbau der Rechteckwelle",
          html: `
            ${example(
              "Die ersten 3 Epizykel der Rechteckwelle (Amplitude ±1)",
              `
                ${block(
                  `<span>f<sub>3</sub>(t) = ${frac("4", "π")} · ( sin(t) + ${frac("1", "3")}sin(3t) + ${frac("1", "5")}sin(5t) )</span>`
                )}
                <ul class="explain-list">
                  <li><strong>Kreis 1 (${m("k = 1")}):</strong> Großer Grundkreis mit Radius ${m(frac("4", "π") + " ≈ 1,273")} — liefert eine reine Sinuskurve.</li>
                  <li><strong>Kreis 2 (${m("k = 3")}):</strong> Dreht 3× so schnell mit Radius ${m(frac("4", "3π") + " ≈ 0,424")} — drückt die Kuppe flach und macht die Flanken steiler!</li>
                  <li><strong>Kreis 3 (${m("k = 5")}):</strong> Dreht 5× so schnell mit Radius ${m(frac("4", "5π") + " ≈ 0,255")} — schärft die Ecken weiter aus.</li>
                </ul>
                <p><strong>Prüf-Bonus (Leibniz-Reihe für ${m("π")}!):</strong> Setzt man ${m("t = " + frac("π", "2"))} (Mitte des Plateaus, ${m("f = 1")}) ein, folgt sofort ${m("1 = " + frac("4", "π") + "(1 − " + frac("1", "3") + " + " + frac("1", "5") + " − " + frac("1", "7") + " + …)")} ⇒ <strong>${m(frac("π", "4") + " = 1 − " + frac("1", "3") + " + " + frac("1", "5") + " − …")}</strong>!</p>
              `
            )}
          `
        },
        {
          title: "Wozu braucht man das? (MP3, JPEG, WLAN & MRT)",
          html: `
            <ul class="explain-list">
              <li><strong>MP3-Audio &amp; Shazam:</strong> Die schnelle Fourier-Transformation (FFT) zerlegt Musik in Einzelfrequenzen. Unhörbare Mini-Kreise werden gestrichen → 90 % weniger Speicher!</li>
              <li><strong>JPEG-Bilder:</strong> Zerlegt Bildblöcke in 2D-Wellen — probiere das im Modus <em>★ Eigene Form</em> aus, indem du ${m("N")} von 35 auf 5 herunterziehst!</li>
              <li><strong>Mobilfunk (5G/WLAN) &amp; Kopfhörer:</strong> Trennt Funkkanäle nach Frequenzen und erzeugt bei Noise-Cancelling exakt die gegenphasigen Schwingungen.</li>
              <li><strong>Medizin (MRT):</strong> Ein Kernspintomograph misst direkt Fourier-Daten des Körpers und berechnet erst per inverser FFT das Schnittbild!</li>
            </ul>
          `
        },
        {
          title: "Gibbs-Phänomen & Entdeckungs-Aufträge",
          html: `
            ${warn(
              "Das Gibbs-Phänomen an Sprungstellen",
              `Erhöhe bei der <strong>Rechteckwelle</strong> den Regler ${m("N")} bis auf 30: Direkt neben jedem Sprung bleiben kleine „Überschwinger-Ohren“ von rund <strong>9 %</strong> der Sprunghöhe erhalten — sie werden immer schmaler, verschwinden aber niemals ganz!`
            )}
            <ul class="explain-list">
              <li><strong>Eigene Initialen / Formen zeichnen:</strong> Wähle <strong>★ Eigene Form</strong>, halte Finger oder Pinch gedrückt und zeichne einen Buchstaben, ein Haus oder ein Gesicht — der Browser berechnet in Millisekunden die echte komplexe DFT!</li>
              <li><strong>Vergleich Rechteck vs. Dreieck:</strong> Bei ${m("N = 3")} ist das Dreieck schon fast exakt, während das Rechteck noch stark wellig ist — Grund ist der quadratische Amplitudenabfall ${m("1/k<sup>2</sup>")}!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "uni-taylor", label: "Weiter Uni-Math: Taylor-Polynome →" },
        { id: "uni-surface", label: "← Zurück: 3D-Gebirge & Gradient" }
      ]
    },

    // ========================================================================
    // 6.3 Uni-Math: Taylor-Polynome & Konvergenzradius
    // ========================================================================
    "uni-taylor": {
      title: "Taylor-Polynome & Konvergenzradius",
      phase: "Über den Tellerrand · Analysis I & II (Uni)",
      sections: [
        {
          title: "Wie rechnet dein Taschenrechner sin(1,2) oder e^0,5?",
          html: `
            <p>Ein Mikroprozessor beherrscht im Kern nur <strong>Addition und Multiplikation</strong> — er kann also direkt nur <strong>Polynome</strong> auswerten! Woher kennt ein Taschenrechner dann 10 Nachkommastellen von ${m("sin(1,2)")} oder ${m("ln(1,5)")}?</p>
            <p>Die Antwort ist das <strong>Taylor-Polynom ${m("T<sub>n</sub>(x)")}</strong>: Man konstruiert um einen Entwicklungspunkt ${m("x<sub>0</sub>")} jenes Polynom vom Grad ${m("n")}, dessen Funktionswert und erste ${m("n")} Ableitungen in ${m("x<sub>0</sub>")} exakt mit ${m("f")} übereinstimmen:</p>
            <ul class="explain-list">
              <li><strong>Grad 0:</strong> Konstante ${m("T<sub>0</sub>(x) = f(x<sub>0</sub>)")} (gleiche Höhe).</li>
              <li><strong>Grad 1:</strong> <strong>Tangente</strong> ${m("T<sub>1</sub>(x) = f(x<sub>0</sub>) + f′(x<sub>0</sub>)(x − x<sub>0</sub>)")} (gleiche Steigung — bekannt aus Klasse 11!).</li>
              <li><strong>Grad 2:</strong> Schmiegeparabel (zusätzlich gleiche Krümmung ${m("f″")}).</li>
              <li><strong>Grad ${m("n")}:</strong> Immer präzisere Anschmiegung über immer breitere Intervalle!</li>
            </ul>
          `
        },
        {
          title: "Taylor-Formel & Tabelle berühmter Reihen (x₀ = 0)",
          html: `
            ${block(
              `<span>T<sub>n</sub>(x) = ${sumOp("k = 0", "n")} ${frac("f<sup>(k)</sup>(x<sub>0</sub>)", "k!")} · (x − x<sub>0</sub>)<sup>k</sup></span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Funktion ${m("f(x)")}</th><th>Taylor-Reihe um ${m("x<sub>0</sub> = 0")}</th><th>Radius ${m("R")}</th></tr></thead>
              <tbody>
                <tr><td>${m("e<sup>x</sup>")}</td><td>${m("1 + x + " + frac("x<sup>2</sup>", "2!") + " + " + frac("x<sup>3</sup>", "3!") + " + …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("sin(x)")}</td><td>${m("x − " + frac("x<sup>3</sup>", "3!") + " + " + frac("x<sup>5</sup>", "5!") + " − …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("cos(x)")}</td><td>${m("1 − " + frac("x<sup>2</sup>", "2!") + " + " + frac("x<sup>4</sup>", "4!") + " − …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("ln(1 + x)")}</td><td>${m("x − " + frac("x<sup>2</sup>", "2") + " + " + frac("x<sup>3</sup>", "3") + " − " + frac("x<sup>4</sup>", "4") + " + …")}</td><td>${m("1")}</td></tr>
                <tr><td>${m(frac("1", "1 − x"))}</td><td>${m("1 + x + x<sup>2</sup> + x<sup>3</sup> + …")} (geom. Reihe!)</td><td>${m("1")}</td></tr>
                <tr><td>${m(frac("1", "1 + x<sup>2</sup>"))}</td><td>${m("1 − x<sup>2</sup> + x<sup>4</sup> − x<sup>6</sup> + …")}</td><td>${m("1")}</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: sin(1) von Hand berechnen!",
          html: `
            ${example(
              "Beispiel: Taylor-Polynom T₅(x) für f(x) = sin(x) um x₀ = 0",
              `
                <p><strong>1. Ableitungen an der Stelle ${m("x<sub>0</sub> = 0")}:</strong></p>
                <p>${m("f(0) = 0")}, &nbsp; ${m("f′(0) = cos(0) = 1")}, &nbsp; ${m("f″(0) = 0")}, &nbsp; ${m("f‴(0) = −1")}, &nbsp; ${m("f<sup>(4)</sup>(0) = 0")}, &nbsp; ${m("f<sup>(5)</sup>(0) = +1")}.</p>
                <p><strong>2. Einsetzen in die Taylor-Formel (${m("3! = 6")}, ${m("5! = 120")}):</strong></p>
                ${block(`<span>T<sub>5</sub>(x) = x − ${frac("x<sup>3</sup>", "6")} + ${frac("x<sup>5</sup>", "120")}</span>`)}
                <p><strong>3. Probe für ${m("x = 1")} (im Bogenmaß):</strong></p>
                ${block(
                  `<span>T<sub>5</sub>(1) = 1 − ${frac("1", "6")} + ${frac("1", "120")} = ${frac("101", "120")} ≈ <strong>0,84167</strong></span>`,
                  `<span>Exakter Wert: &nbsp; sin(1) ≈ <strong>0,84147</strong> &nbsp;(Fehler nur 0,0002 — mit 3 Brüchen!)</span>`
                )}
              `
            )}
          `
        },
        {
          title: "Das Geheimnis des Konvergenzradius — Komplexe Polstellen!",
          html: `
            <p>Manche Taylor-Reihen konvergieren nur innerhalb eines symmetrischen <strong>Konvergenzintervalls ${m("(x<sub>0</sub> − R ; x<sub>0</sub> + R)")}</strong> — außerhalb der roten Mauern explodiert ${m("T<sub>n</sub>(x)")} bei wachsendem ${m("n")}!</p>
            <ul class="explain-list">
              <li><strong>Bei ${m("ln(1 + x)")}:</strong> Bei ${m("x = −1")} liegt eine echte Definitionslücke (Polstelle). Der Abstand von ${m("x<sub>0</sub>")} dorthin ist ${m("R = 1 + x<sub>0</sub>")} — deshalb explodiert die Reihe symmetrisch auch rechts bei ${m("x<sub>0</sub> + R")}!</li>
              <li><strong>Das Rätsel von ${m(frac("1", "1 + x<sup>2</sup>"))}:</strong> Auf ganz ${m("ℝ")} gibt es <em>keine einzige Polstelle</em> — die Kurve ist überall glatt! Trotzdem divergiert die Taylor-Reihe exakt ab ${m("|x − x<sub>0</sub>| &gt; R = " + sqrtOp("1 + x<sub>0</sub><sup>2</sup>"))}!</li>
            </ul>
            ${merksatz("Blick in die komplexen Zahlen ℂ", `Setzt man die imaginäre Einheit ${m("i")} (mit ${m("i<sup>2</sup> = −1")}) ein, wird der Nenner ${m("1 + (±i)<sup>2</sup> = 0")}! Der Satz des Pythagoras liefert genau den Abstand von ${m("x<sub>0</sub>")} auf der reellen Achse zu den unsichtbaren Polstellen ${m("±i")}: ${m("R = " + sqrtOp("x<sub>0</sub><sup>2</sup> + 1<sup>2</sup>"))}!`)}
          `
        },
        {
          title: "Physik-Näherungen & Entdeckungs-Aufträge",
          html: `
            <ul class="explain-list">
              <li><strong>Kleinwinkelnäherung (Physik-Pendel!):</strong> Stelle bei ${m("sin(x)")} Grad ${m("n = 1")} ein ⇒ ${m("sin(x) ≈ x")}. Genau diese Tangenten-Näherung macht die Pendel-DGL in der Physik überhaupt erst geschlossen lösbar!</li>
              <li><strong>Eulersche Identität ${m("e<sup>iπ</sup> + 1 = 0")}:</strong> Setzt man ${m("i·x")} in die Taylor-Reihe von ${m("e<sup>x</sup>")} ein, zerfällt sie auf wundersame Weise exakt in ${m("cos(x) + i·sin(x)")}!</li>
              <li><strong>Mauer verschieben:</strong> Ziehe bei ${m("ln(1+x)")} oder ${m("1/(1+x²)")} den grünen Punkt ${m("x<sub>0</sub>")} nach rechts und sieh zu, wie der Konvergenzradius ${m("R")} mitwächst!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Tangente & Ableitung →" },
        { id: "uni-chaos", label: "Weiter Uni-Math: 3D-Chaos & Hopf →" }
      ]
    },

    // ========================================================================
    // 6.4 Uni-Math: 3D-Chaos & Hopf-Bifurkation
    // ========================================================================
    "uni-chaos": {
      title: "3D-Chaos (Attraktoren) & Hopf-Bifurkation",
      phase: "Über den Tellerrand · Dynamische Systeme (Uni)",
      sections: [
        {
          title: "Vom Schul-Wachstum zum deterministischen Chaos",
          html: `
            <p>In der Schule beschreiben Differentialgleichungen wie ${m("f′ = k·f")} einfache, vorhersagbare Entwicklungen einer einzelnen Größe. Koppelt man jedoch <strong>drei nichtlineare Differentialgleichungen</strong>, kann etwas völlig Überraschendes entstehen: <strong>Deterministisches Chaos</strong>!</p>
            ${merksatz("Kein Zufall, sondern extreme Empfindlichkeit!", "Die Gleichungen des Lorenz- oder Aizawa-Systems enthalten keinerlei Zufallsgenerator — jeder Zustand ist eindeutig bestimmt. Dennoch verdoppelt sich eine winzige Messungenauigkeit (hier Δ₀ = 0,002) immer wieder exponentiell, bis zwei Zwillingspunkte auf völlig verschiedenen Bahnen landen (Schmetterlingseffekt)!")}
          `
        },
        {
          title: "Formelsammlung: Lorenz, Aizawa, Lyapunov & Hopf",
          html: `
            <div class="explain-subhead">Lorenz-System (1963 · Wetter-Konvektion)</div>
            ${block(
              `<span>x′ = σ(y − x), &nbsp;&nbsp; y′ = x(ρ − z) − y, &nbsp;&nbsp; z′ = xy − βz</span>`,
              `<span>Klassische Parameter: &nbsp; σ = 10, &nbsp; ρ = 28, &nbsp; β = ${frac("8", "3")}</span>`
            )}
            <div class="explain-subhead">Exponentielles Auseinanderlaufen (Lyapunov-Exponent λ)</div>
            ${block(
              `<span>Δ(t) ≈ Δ<sub>0</sub> · e<sup>λ·t</sup> &nbsp;&nbsp;(λ &gt; 0 ⇒ chaotisches System!)</span>`
            )}
            <div class="explain-subhead">Hopf-Bifurkation (2D-Normalform)</div>
            ${block(
              `<span>x′ = μx − y − x(x<sup>2</sup> + y<sup>2</sup>), &nbsp;&nbsp; y′ = x + μy − y(x<sup>2</sup> + y<sup>2</sup>)</span>`,
              `<span>In Polarkoordinaten (r, φ): &nbsp; <strong>r′ = r · (μ − r<sup>2</sup>)</strong>, &nbsp;&nbsp; φ′ = 1</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Warum entsteht bei μ > 0 ein Kreis?",
          html: `
            ${example(
              "Analyse der Hopf-Bifurkation über Polarkoordinaten r′ = r(μ − r²)",
              `
                <p>Da ${m("φ′ = 1")} ist, dreht sich jeder Punkt mit konstanter Winkelgeschwindigkeit gegen den Uhrzeigersinn. Der Abstand ${m("r(t) ≥ 0")} zum Ursprung folgt der 1D-DGL ${m("r′ = r · (μ − r<sup>2</sup>)")}:</p>
                <ul class="explain-list">
                  <li><strong>Fall 1 (${m("μ ≤ 0")}):</strong> Für jedes ${m("r &gt; 0")} gilt ${m("μ − r<sup>2</sup> &lt; 0 ⇒ r′ &lt; 0")}. Der Radius schrumpft immer gegen ${m("0")} ⇒ <strong>stabile Spiralsenke</strong> in ${m("(0 | 0)")}!</li>
                  <li><strong>Fall 2 (${m("μ &gt; 0")}):</strong> ${m("r′ = 0")} liefert neben ${m("r = 0")} die neue Lösung <strong>${m("r* = " + sqrtOp("μ"))}</strong>!
                    <br>• Innen (${m("0 &lt; r &lt; " + sqrtOp("μ"))}): ${m("r′ &gt; 0")} → Spirale läuft <em>nach außen</em> zum Kreis!
                    <br>• Außen (${m("r &gt; " + sqrtOp("μ"))}): ${m("r′ &lt; 0")} → Spirale läuft <em>nach innen</em> zum Kreis!</li>
                </ul>
                <p>Bei <strong>${m("μ = 0")}</strong> kippt das System qualitativ um — aus einem stillen Ruhezustand wird ein <strong>stabiler Grenzzyklus</strong> mit Radius ${m("r = " + sqrtOp("μ"))}!</p>
              `
            )}
          `
        },
        {
          title: "Bedeutung in Wetter, Biologie & Technik",
          html: `
            <ul class="explain-list">
              <li><strong>Wettervorhersage-Horizont:</strong> Da Messstationen Temperatur &amp; Druck nie exakt bis auf unendlich viele Nachkommastellen kennen, ist detailliertes Wetter wegen ${m("λ &gt; 0")} prinzipiell nur ca. 10–14 Tage vorhersagbar (Klima als <em>Statistik des Attraktors</em> dagegen schon!).</li>
              <li><strong>Hopf-Bifurkationen in Natur &amp; Technik:</strong> Entstehung von Herzschlägen, periodischem Feuern von Nervenzellen, Räuber-Beute-Zyklen, dem Klang einer gestrichenen Geigensaite oder gefährlichem Flügelflattern bei Flugzeugen.</li>
              <li><strong>Seltsame Attraktoren:</strong> Die Bahnen bleiben in einem endlichen 3D-Raum gefangen, wiederholen sich aber niemals und besitzen eine <em>fraktale Dimension</em> (beim Lorenz-Attraktor ≈ 2,06!).</li>
            </ul>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Schmetterlingseffekt stoppen &amp; starten:</strong> Tippe auf <strong>Neu starten (Δ₀ = 0,002)</strong> und schaue rechts auf die Kennzahl „Verstärkung Δ / Δ₀“ — sekundenlang kleben A und B aufeinander, dann schnellt der Abstand explosionsartig auf über 10.000× hoch!</li>
              <li><strong>Aizawa-Tunnel erkunden:</strong> Schalte auf <em>Aizawa (3D-Torus)</em> und drehe ihn per Pinch so, dass du von oben direkt in den Wirbelkanal schaust.</li>
              <li><strong>Kipppunkt live erleben:</strong> Im Modus <em>Hopf-Bifurkation</em> erst ${m("μ = −0,4")} wählen, Partikel per Pinch aussetzen (alle verschwinden in der Mitte) — dann ${m("μ")} langsam über ${m("0")} ins Positive ziehen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "growth-ode", label: "Schul-Brücke: Wachstums-DGL & Richtungsfeld →" },
        { id: "uni2-complex", label: "Weiter Uni-Math 2: Komplexe Ebene & Julia →" }
      ]
    },

    // ========================================================================
    // 8.1 Uni-Math 2: Komplexe Zahlen, Euler & Mandelbrot/Julia-Fraktal
    // ========================================================================
    "uni2-complex": {
      title: "Komplexe Zahlen, Euler & Mandelbrot/Julia-Fraktal",
      phase: "Über den Tellerrand II · Komplexe Analysis (Uni)",
      sections: [
        {
          title: "Die Gaußsche Zahlenebene — Zahlen können drehen!",
          html: `
            <p>Auf der reellen Zahlengeraden hat die Gleichung ${m("x<sup>2</sup> = −1")} keine Lösung. Erweitert man die Gerade durch die imaginäre Einheit ${m("i")} mit <strong>${m("i<sup>2</sup> = −1")}</strong> zu einer 2D-Ebene, entsteht der Körper der <strong>komplexen Zahlen ${m("ℂ")}</strong>: Jeder Punkt ${m("z = a + b·i")} hat einen Abstand ${m("r = |z|")} zum Ursprung und einen Winkel ${m("φ")}.</p>
            ${merksatz("Multiplikation ist Drehstreckung!", `Multipliziert man zwei komplexe Zahlen, so <strong>multiplizieren sich ihre Beträge</strong> und <strong>addieren sich ihre Winkel</strong>! Darum erzeugt wiederholtes Potenzieren ${m("z, z<sup>2</sup>, z<sup>3</sup>, …")} perfekte Spiralen oder Stern-Polygone.`)}
          `
        },
        {
          title: "Formelsammlung: Eulersche Formel, Moivre & Mandelbrot/Julia",
          html: `
            <div class="explain-subhead">Polarform, Euler-Formel &amp; Satz von de Moivre</div>
            ${block(
              `<span>z = a + b·i = r · (cos φ + i·sin φ) = <strong>r · e<sup>i·φ</sup></strong> &nbsp;&nbsp;mit&nbsp; r = ${sqrtOp("a<sup>2</sup> + b<sup>2</sup>")}</span>`,
              `<span>z<sup>n</sup> = r<sup>n</sup> · e<sup>i·n·φ</sup> = r<sup>n</sup> · (cos(nφ) + i·sin(nφ)) &nbsp;&nbsp;(Satz von Moivre)</span>`,
              `<span><strong>Eulersche Identität (φ = π):</strong> &nbsp;&nbsp; e<sup>i·π</sup> + 1 = 0</span>`
            )}
            <div class="explain-subhead">Quadratische Iteration (Mandelbrot &amp; Julia)</div>
            ${block(
              `<span>z<sub>k+1</sub> = z<sub>k</sub><sup>2</sup> + c</span>`,
              `<span>Mandelbrot-Menge 𝓜: alle c ∈ ℂ, für die der Orbit von z<sub>0</sub> = 0 beschränkt bleibt (|z<sub>k</sub>| ≤ 2).</span>`,
              `<span>Julia-Menge J<sub>c</sub>: alle Startwerte z<sub>0</sub> ∈ ℂ, deren Orbit für <em>festes</em> c beschränkt bleibt.</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Potenzen & Mandelbrot-Test",
          html: `
            ${example(
              "Beispiel A: Warum gilt (1 + i)⁸ = 16?",
              `
                <p>Statt achtmal Klammern auszumultiplizieren, schreibt man ${m("z = 1 + i")} in Polarform:</p>
                ${block(
                  `<span>r = ${sqrtOp("1<sup>2</sup> + 1<sup>2</sup>")} = ${sqrtOp("2")}, &nbsp;&nbsp; φ = 45° = ${frac("π", "4")}</span>`,
                  `<span>z<sup>8</sup> = (${sqrtOp("2")})<sup>8</sup> · e<sup>i · 8 · π/4</sup> = 2<sup>4</sup> · e<sup>i·2π</sup> = 16 · 1 = <strong>16</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Liegt c = i in der Mandelbrot-Menge?",
              `
                <p>Wir starten bei ${m("z<sub>0</sub> = 0")} und rechnen ${m("z<sub>k+1</sub> = z<sub>k</sub><sup>2</sup> + i")}:</p>
                ${block(
                  `<span>z<sub>0</sub> = 0 &nbsp;→&nbsp; z<sub>1</sub> = i &nbsp;→&nbsp; z<sub>2</sub> = −1 + i &nbsp;→&nbsp; z<sub>3</sub> = −i &nbsp;→&nbsp; z<sub>4</sub> = −1 + i &nbsp;→&nbsp; …</span>`
                )}
                <p>Der Orbit pendelt für immer zwischen ${m("−1 + i")} und ${m("−i")} hin und her — er flieht nie ins Unendliche! Also gilt <strong>${m("i ∈ 𝓜")}</strong> (der bekannte <em>Dendrit</em>!).</p>
              `
            )}
          `
        },
        {
          title: "Der Satz von Fatou & Julia — Das Inhaltsverzeichnis",
          html: `
            <table class="explain-table">
              <thead><tr><th>Lage von ${m("c")}</th><th>Orbit von ${m("z<sub>0</sub> = 0")}</th><th>Gestalt der Julia-Menge ${m("J<sub>c</sub>")}</th></tr></thead>
              <tbody>
                <tr><td><strong>${m("c")} im Inneren von ${m("𝓜")}</strong></td><td>Strebt zu Fixpunkt / Zyklus</td><td><strong>Zusammenhängend</strong> (ein Stück, z.B. Kaninchen)</td></tr>
                <tr><td><strong>${m("c")} exakt auf dem Rand ${m("∂𝓜")}</strong></td><td>Komplex / periodisch</td><td>Filigrane <strong>Seepferdchen, Drachen &amp; Dendriten</strong></td></tr>
                <tr><td><strong>${m("c")} außerhalb von ${m("𝓜")}</strong></td><td>Flieht nach ${m("∞")}</td><td><strong>Cantor-Staub</strong>: zerfällt in unendlich viele isolierte Punkte!</td></tr>
              </tbody>
            </table>
            ${merksatz("Eulersche Identität", `In ${m("e<sup>iπ</sup> + 1 = 0")} treffen sich die fünf berühmtesten Konstanten der gesamten Mathematik: ${m("e")} (Analysis), ${m("π")} (Geometrie), ${m("i")} (Algebra), ${m("1")} und ${m("0")} (Arithmetik).`)}
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Einheitskreis-Grenze spüren:</strong> Ziehe im Modus <em>Potenzspirale</em> den Punkt ${m("z")} ganz knapp innerhalb (${m("|z| = 0,92")}) vs. knapp außerhalb (${m("|z| = 1,08")}) des grünen Kreises — schon wenige Prozent entscheiden zwischen Implosion und Explosion!</li>
              <li><strong>5. komplexe Wurzeln:</strong> Aktiviere <strong>5. Wurzeln</strong> und drücke <strong>Drehen</strong>: Alle fünf Lösungen von ${m("w<sup>5</sup> = z")} bilden ein perfektes rotierendes Fünfeck!</li>
              <li><strong>Julia-Morphing live:</strong> Schalte auf <em>Mandelbrot ↔ Julia</em> und fahre mit dem Finger langsam über den Rand der schwarzen Mandelbrot-Menge — genau beim Überschreiten der Grenze „zerstäubt“ das Fraktal rechts!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "uni-fourier", label: "Verwandt: Fourier-Kreise c_k·e^(ikt) →" },
        { id: "uni2-newton", label: "Weiter: Komplexes Newton-Fraktal →" }
      ]
    },

    // ========================================================================
    // 8.2 Uni-Math 2: Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik
    // ========================================================================
    "uni2-fractal": {
      title: "Weierstraß-Lupe, Schmiegkreis & Licht-Kaustik",
      phase: "Über den Tellerrand II · Differentialgeometrie (Uni)",
      sections: [
        {
          title: "Stetig heißt nicht glatt — Das Weierstraß-Monster (1872)",
          html: `
            <p>Über 200 Jahre lang glaubten selbst berühmte Mathematiker: <em>„Jede stetige Kurve, die man ohne Absetzen zeichnen kann, muss fast überall eine Tangente haben.“</em> 1872 bewies <strong>Karl Weierstraß</strong> das Gegenteil: Eine unendliche Summe immer feinerer Kosinus-Wellen ist überall stetig, aber <strong>an keinem einzigen Punkt differenzierbar</strong>!</p>
            ${merksatz("Das Lupen-Kriterium", "Eine Funktion ist genau dann in x₀ differenzierbar, wenn ihr Graph unter einer unendlich starken Lupe wie eine <strong>gerade Linie</strong> (die Tangente) aussieht. Die Weierstraß-Kurve bleibt selbst bei 300× oder 1.000.000× Zoom immer genauso zackig — sie ist ein frühes Fraktal!")}
          `
        },
        {
          title: "Formelsammlung: Weierstraß, Krümmung κ & Einhüllende",
          html: `
            <div class="explain-subhead">Weierstraß-Funktion (mit ${m("0 &lt; a &lt; 1")}, ${m("b")} ungerade)</div>
            ${block(
              `<span>W(x) = ${sumOp("n = 0", "∞")} a<sup>n</sup> · cos(b<sup>n</sup> · π · x) &nbsp;&nbsp;(nirgends diff'bar für a·b &gt; 1 + ${frac("3π", "2")} bzw. a·b ≥ 1)</span>`
            )}
            <div class="explain-subhead">Krümmung ${m("κ")}, Schmiegkreis-Radius ${m("R")} &amp; Evolute ${m("M")}</div>
            ${block(
              `<span>κ(x) = ${frac("f″(x)", "(1 + (f′(x))<sup>2</sup>)<sup>3/2</sup>")}, &nbsp;&nbsp;&nbsp; R(x) = ${frac("1", "|κ(x)|")}</span>`,
              `<span>Krümmungsmittelpunkt: &nbsp; x<sub>M</sub> = x − ${frac("f′·(1+(f′)<sup>2</sup>)", "f″")}, &nbsp;&nbsp; y<sub>M</sub> = f(x) + ${frac("1+(f′)<sup>2</sup>", "f″")}</span>`
            )}
            <div class="explain-subhead">Einhüllende (Envelope) einer Geraden-Schar ${m("F(x, y, t) = 0")}</div>
            ${block(
              `<span>F(x, y, t) = 0 &nbsp;&nbsp;∧&nbsp;&nbsp; ${frac("∂F", "∂t")}(x, y, t) = 0 &nbsp;&nbsp;⇒&nbsp;&nbsp; Licht-Kaustik (Nephroide / Kardioide)</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Schmiegkreis der Parabel f(x) = ½x²",
          html: `
            ${example(
              "Wie groß ist der Schmiegkreis im Scheitelpunkt S(0 | 0) vs. bei x = 1?",
              `
                <p>Für ${m("f(x) = " + frac("1", "2") + "x<sup>2</sup>")} gilt ${m("f′(x) = x")} und ${m("f″(x) = 1")}:</p>
                <ul class="explain-list">
                  <li><strong>Im Scheitel ${m("x = 0")}:</strong> ${m("f′(0) = 0, f″(0) = 1 ⇒ κ(0) = 1 ⇒ <strong>R = 1</strong>")}. Der Mittelpunkt liegt bei ${m("M(0 | 1)")}!</li>
                  <li><strong>Bei ${m("x = 1")}:</strong> Obwohl ${m("f″(1) = 1")} gleich bleibt, ist die Kurve schräger (${m("f′(1) = 1")}), also: ${m("κ(1) = " + frac("1", "(1 + 1)<sup>3/2</sup>") + " = " + frac("1", "2" + sqrtOp("2")) + " ≈ 0,354 ⇒ <strong>R ≈ 2,83</strong>")}!</li>
                </ul>
                <p>Die Formel zeigt: Die wahre geometrische Krümmung hängt nicht nur von ${m("f″")}, sondern auch von der Steigung ${m("f′")} ab — nur an Extrempunkten (${m("f′ = 0")}) gilt einfach ${m("κ = f″")}!</p>
              `
            )}
          `
        },
        {
          title: "Wendepunkt, Straßenbau & Kaffeetassen-Optik",
          html: `
            <ul class="explain-list">
              <li><strong>Autobahn- &amp; Achterbahnbau:</strong> Am Wendepunkt gilt ${m("f″ = 0 ⇒ κ = 0 ⇒ R = ∞")} (gerade Fahrt!). Weil die Zentrifugalkraft proportional zu ${m("κ = 1/R")} ist, darf ${m("κ")} auf Straßen nicht springen — sonst reißt man am Lenkrad (Übergangsbogen <em>Klothoide</em>, vgl. Trassierung ${m("C<sup>2</sup>")}).</li>
              <li><strong>Evolute = Kaustik der Normalen:</strong> Alle Normalen (Radien) einer Kurve hüllen die <strong>Evolute</strong> ein — die Bahn der Schmiegkreis-Mittelpunkte.</li>
              <li><strong>Kaffeetassen-Kaustik (Nephroide):</strong> Schaut man bei schrägem Sonnenlicht in eine glänzende Tasse oder einen goldenen Ring, sieht man ein helles leuchtendes Herz mit scharfer Spitze (<em>Cusp</em>): genau die Einhüllende der geraden reflektierten Lichtstrahlen!</li>
            </ul>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>2-Hand-Lupe aufziehen:</strong> Ziehe im Modus <em>Lupe: Weierstraß</em> per 2-Hand-Pinch oder Regler auf <strong>250×</strong>: Links verschmelzen Kurve und Tangente zu einer Geraden, rechts wimmelt es weiterhin von Zacken!</li>
              <li><strong>Kreis-Sprung am Wendepunkt:</strong> Schalte auf <em>Schmiegkreis</em> und drücke <strong>Fahren</strong> — genau beim Durchgang durch ${m("x = 0")} schießt der Kreismittelpunkt nach ${m("+∞")} und taucht von ${m("−∞")} auf der anderen Seite wieder auf!</li>
              <li><strong>Kaustik aus Geraden:</strong> Ziehe im Modus <em>Licht-Kaustik</em> die Strahlenzahl ${m("N")} langsam von 14 auf 140 hoch und drehe das Licht einmal um die Tasse.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Differenzierbarkeit & Knick →" },
        { id: "reconstruction", label: "Schul-Brücke: C²-Krümmung bei Trassierung →" }
      ]
    },

    // ========================================================================
    // 8.3 Uni-Math 2: 3D-Doppelintegral (Fubini) & Monte-Carlo-Regen
    // ========================================================================
    "uni2-integral3d": {
      title: "3D-Doppelintegral (Fubini) & Monte-Carlo-Regen",
      phase: "Über den Tellerrand II · Mehrdimensionale & Stochastische Integration",
      sections: [
        {
          title: "Vom Flächenstreifen zur 3D-Säulenlandschaft",
          html: `
            <p>In der Schul-Analysis summieren wir schmale Rechtecke unter einer Kurve ${m("f(x)")} zu einer <strong>Fläche</strong>. Bei einer 3D-Fläche ${m("z = f(x, y)")} über einem Rechteck ${m("R = [a, b] × [c, d]")} summieren wir stattdessen schmale <strong>3D-Quadersäulen</strong> mit Grundfläche ${m("Δx · Δy")} und Höhe ${m("f(x<sub>i</sub>, y<sub>j</sub>)")} — im Grenzwert entsteht das <strong>Volumen</strong> unter dem Gebirge!</p>
            ${merksatz("Satz von Fubini (Brotscheiben-Prinzip)", "Ein 2D-Volumenintegral lässt sich in zwei gewöhnliche 1D-Schulintegrale zerlegen: Erst schneidet man bei festem x₀ eine dünne Scheibe mit Fläche A(x₀) = ∫ f(x₀, y) dy aus — dann integriert man alle Scheiben längs x auf!")}
          `
        },
        {
          title: "Formelsammlung: Doppelintegral, Fubini & Monte-Carlo",
          html: `
            <div class="explain-subhead">2D-Riemann-Summe &amp; Satz von Fubini</div>
            ${block(
              `<span>V = ${intOp("", "")}${intOp("R", "")} f(x, y) dx dy = ${intOp("a", "b")} [ ${intOp("c", "d")} f(x, y) dy ] dx = ${intOp("c", "d")} [ ${intOp("a", "b")} f(x, y) dx ] dy</span>`
            )}
            <div class="explain-subhead">Das berühmte Gauß-Integral (über 2D-Trick!)</div>
            ${block(
              `<span>I = ${intOp("−∞", "∞")} e<sup>−x²</sup> dx &nbsp;⇒&nbsp; I<sup>2</sup> = ${intOp("", "")}${intOp("ℝ²", "")} e<sup>−(x²+y²)</sup> dx dy = π &nbsp;⇒&nbsp; <strong>I = ${sqrtOp("π")}</strong></span>`
            )}
            <div class="explain-subhead">Monte-Carlo-Integration (Zufallsstichprobe)</div>
            ${block(
              `<span>Â<sub>N</sub> = A<sub>Box</sub> · ${frac("Treffer k", "Gesamt N")}, &nbsp;&nbsp;&nbsp; typischer Fehler: &nbsp; Δ ≈ ${frac("σ", sqrtOp("N"))}</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Ein Doppelintegral in 2 Schritten",
          html: `
            ${example(
              "Berechne das Volumen unter f(x, y) = 2 − ½x² über [0, 2] × [0, 3]",
              `
                <p>Wir wenden den Satz von Fubini an — erst das innere Integral nach ${m("y")} (dabei ist ${m("x")} wie eine Konstante!), dann nach ${m("x")}:</p>
                ${block(
                  `<span>1. Innen (y): &nbsp; A(x) = ${intOp("0", "3")} (2 − ${frac("1", "2")}x<sup>2</sup>) dy = ${evalBar("(2 − ½x²) · y", "0", "3")} = 6 − ${frac("3", "2")}x<sup>2</sup></span>`,
                  `<span>2. Außen (x): &nbsp; V = ${intOp("0", "2")} (6 − ${frac("3", "2")}x<sup>2</sup>) dx = ${evalBar("6x − ½x³", "0", "2")} = 12 − 4 = <strong>8 VE</strong></span>`
                )}
              `
            )}
          `
        },
        {
          title: "Warum würfeln Supercomputer Integrale? (Fluch der Dimension)",
          html: `
            <p>Auf den ersten Blick wirkt Monte-Carlo-Integration langsam: Wegen des Fehlers ${m("∼ 1/" + sqrtOp("N"))} braucht man für <strong>eine zusätzliche Dezimalstelle 100-mal so viele Zufallspunkte</strong>! Warum ist Monte-Carlo trotzdem eine der wichtigsten Methoden der modernen Wissenschaft?</p>
            <table class="explain-table">
              <thead><tr><th>Dimension ${m("d")}</th><th>Gitter-Quader (10 pro Achse)</th><th>Monte-Carlo (10.000 Punkte)</th></tr></thead>
              <tbody>
                <tr><td>1D (Schule)</td><td>10 Rechtecke (extrem genau!)</td><td>10.000 Punkte (langsamer)</td></tr>
                <tr><td>2D (Fubini)</td><td>${m("10<sup>2</sup> = 100")} Quader</td><td>10.000 Punkte</td></tr>
                <tr><td><strong>20D (KI / Physik / Finanzen)</strong></td><td><strong>${m("10<sup>20</sup>")} Quader — unmöglich!</strong></td><td><strong>Immer noch nur 10.000 Punkte!</strong></td></tr>
              </tbody>
            </table>
            ${merksatz("Unabhängig von der Dimension", "Die Monte-Carlo-Genauigkeit 1/√N hängt NICHT von der Dimension d ab — deshalb steckt sie in 3D-Filmgrafik (Raytracing), Quantenphysik, Klimamodellen und modernen KI-Systemen!")}
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Säulen verfeinern:</strong> Ziehe das Quader-Raster von ${m("3×3")} auf ${m("14×14")} hoch und beobachte, wie die relative Abweichung unter 0,5 % fällt!</li>
              <li><strong>Fubini-Scheibe fahren lassen:</strong> Tippe im Dock auf <strong>Schnittscheibe</strong> und <strong>Scan x₀</strong> — die leuchtende gelbe Scheibe fährt quer durch die 2D-Gauß-Glocke!</li>
              <li><strong>π &amp; Herz würfeln:</strong> Schalte auf <em>Monte-Carlo-Regen</em>, wähle <em>Herz-Fläche</em> (wo man kaum eine Stammfunktion finden kann!) und klicke mehrfach auf <strong>+500</strong> — schaue rechts, wie die Kurve in den gelben ${m("1/" + sqrtOp("N"))}-Trichter einläuft.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-hdi", label: "Schul-Brücke: Ober-/Untersumme & HDI →" },
        { id: "uni-surface", label: "Verwandt: 3D-Gebirge & Gradient →" }
      ]
    },

    // ========================================================================
    // 8.4 Uni-Math 2: Newton-Verfahren, Newton-Fraktal & Banach-Fixpunkt
    // ========================================================================
    "uni2-newton": {
      title: "Newton-Verfahren, Newton-Fraktal & Banach-Fixpunkt",
      phase: "Über den Tellerrand II · Numerik & Fraktale Iteration (Uni)",
      sections: [
        {
          title: "Wie löst ein Computer Gleichungen ohne pq-Formel?",
          html: `
            <p>Für ${m("x<sup>3</sup> − x − 1 = 0")} oder ${m("cos(x) = x")} hilft keine Schul-Lösungsformel. <strong>Isaac Newtons Idee</strong> ist genial einfach und nutzt direkt die <strong>Tangente aus Jahrgang 11</strong>: Statt die gekrümmte Kurve ${m("f(x)")} zu schneiden, ersetzt man sie lokal durch ihre Tangente und berechnet deren Nullstelle — und wiederholt diesen Schritt!</p>
            ${merksatz("Quadratische Konvergenz (Turbo!)", "In der Nähe einer einfachen Nullstelle <strong>verdoppelt</strong> sich mit jedem einzigen Newton-Schritt die Zahl der korrekten Nachkommastellen: 1 → 2 → 4 → 8 → 16 exakte Stellen in nur 5 Schritten!")}
          `
        },
        {
          title: "Formelsammlung: Newton-Iteration & Banachscher Fixpunktsatz",
          html: `
            <div class="explain-subhead">Newton-Verfahren (Nullstelle der Tangente)</div>
            ${block(
              `<span>t(x) = f(x<sub>k</sub>) + f′(x<sub>k</sub>)·(x − x<sub>k</sub>) = 0 &nbsp;&nbsp;⇒&nbsp;&nbsp; <strong>x<sub>k+1</sub> = x<sub>k</sub> − ${frac("f(x<sub>k</sub>)", "f′(x<sub>k</sub>)")}</strong></span>`
            )}
            <div class="explain-subhead">Banachscher Fixpunktsatz (Kontraktionsprinzip)</div>
            ${block(
              `<span>x<sub>n+1</sub> = g(x<sub>n</sub>) &nbsp;konvergiert gegen den eindeutigen Fixpunkt x* = g(x*),</span>`,
              `<span>sobald |g(x) − g(y)| ≤ q · |x − y| &nbsp;mit&nbsp; q &lt; 1 &nbsp;&nbsp;(bzw. |g′(x)| ≤ q &lt; 1).</span>`
            )}
          `
        },
        {
          title: "Durchgerechnetes Beispiel: √2 mit Newton in 3 Schritten",
          html: `
            ${example(
              "Berechne √2 als Nullstelle von f(x) = x² − 2 (Startwert x₀ = 2)",
              `
                <p>Mit ${m("f′(x) = 2x")} wird die Newton-Formel genau zum antiken <strong>Heron-Verfahren</strong> ${m("x<sub>k+1</sub> = " + frac("1", "2") + "(x<sub>k</sub> + " + frac("2", "x<sub>k</sub>") + ")")}:</p>
                <table class="explain-table">
                  <thead><tr><th>Schritt ${m("k")}</th><th>Rechnung</th><th>Wert</th><th>Fehler zu ${m(sqrtOp("2"))}</th></tr></thead>
                  <tbody>
                    <tr><td>${m("x<sub>0</sub>")}</td><td>Startwert</td><td>2,000000</td><td>0,586</td></tr>
                    <tr><td>${m("x<sub>1</sub>")}</td><td>${m("½ · (2 + 2/2)")}</td><td><strong>1,500000</strong></td><td>0,086</td></tr>
                    <tr><td>${m("x<sub>2</sub>")}</td><td>${m("½ · (1,5 + 2/1,5)")}</td><td><strong>1,416667</strong></td><td>0,00245</td></tr>
                    <tr><td>${m("x<sub>3</sub>")}</td><td>${m("½ · (1,4167 + …)")}</td><td><strong>1,414216</strong></td><td><strong>0,000002!</strong></td></tr>
                  </tbody>
                </table>
              `
            )}
          `
        },
        {
          title: "Das Wunder des Newton-Fraktals (Wada-Eigenschaft)",
          html: `
            <p>Wendet man dasselbe Newton-Verfahren in der komplexen Ebene ${m("ℂ")} auf ${m("z<sup>3</sup> − 1 = 0")} an, gibt es <strong>drei Lösungen</strong> (Einheitswurzeln ${m("w<sub>1</sub>, w<sub>2</sub>, w<sub>3</sub>")}). Färbt man jeden Startpunkt ${m("z<sub>0</sub>")} nach der Wurzel, die er am Ende erreicht, erwartet man drei saubere Kuchenstücke — doch stattdessen entsteht ein <strong>unendlich filigranes Fraktal</strong>!</p>
            ${warn("Die unmögliche Dreier-Grenze (Wada-Seen)", "An jedem einzelnen Grenzpunkt zwischen Blau und Pink liegt unmittelbar auch Grün! Es gibt keinen einzigen Grenzpunkt, an dem nur zwei Farben aneinanderstoßen — jede Grenze gehört zu ALLEN drei (bzw. vier) Einzugsgebieten gleichzeitig.")}
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Newton-Falle testen:</strong> Wechsle im Modus <em>Newton 1D</em> auf <em>Falle: x³−2x+2</em> und schiebe ${m("x<sub>0</sub>")} auf ${m("0")} — die Tangenten springen endlos zwischen ${m("0")} und ${m("1")} hin und her statt zur Nullstelle ${m("−1,77")}!</li>
              <li><strong>Fraktal-Grenze kitzeln:</strong> Ziehe im Modus <em>Newton-Fraktal (ℂ)</em> den weißen Punkt ${m("z<sub>0</sub>")} mitten in eine der filigranen „Blüten“ — schon Millimeter ändern das Ziel von ${m("w<sub>1</sub>")} zu ${m("w<sub>2</sub>")} zu ${m("w<sub>3</sub>")}!</li>
              <li><strong>Weg ins Chaos (Feigenbaum):</strong> Im Modus <em>Banach-Fixpunkt</em> auf <em>Logistisch r·x(1−x)</em> schalten und ${m("r")} langsam von 2,5 (Fixpunkt) über 3,2 (2er-Zyklus) auf 3,9 (Chaos-Spinnennetz) ziehen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Tangente & Ableitung →" },
        { id: "uni2-complex", label: "Verwandt: Komplexe Ebene & Mandelbrot →" }
      ]
    },

    // ========================================================================
    // 8.5 Uni-Math 2: Nicht-Euklidische L_p-Metriken & Voronoi-Welten
    // ========================================================================
    "uni2-metrics": {
      title: "Nicht-Euklidische Lₚ-Metriken & Voronoi-Welten",
      phase: "Über den Tellerrand II · Metrische Räume & Topologie (Uni)",
      sections: [
        {
          title: "Muss ein Kreis eigentlich rund sein?",
          html: `
            <p>In der Schule messen wir Abstände fast immer nach dem Satz des Pythagoras (<strong>Luftlinie</strong>). Doch ein Taxi in New York kann nicht quer durch Hochhäuser fliegen, und ein Schachkönig darf diagonal genauso weit wie geradeaus ziehen! In der Universitätsmathematik (<em>Metrische Räume</em>) wird „Abstand“ allgemein axiomatisch definiert — und plötzlich kann ein <strong>Einheitskreis</strong> (alle Punkte mit Abstand 1 zum Ursprung) eine <strong>Raute</strong> oder ein <strong>Quadrat</strong> sein!</p>
            ${merksatz("Die 3 Axiome jeder Metrik d(A, B)", "Jede gültige Abstandsfunktion erfüllt: (1) d(A, B) = 0 ⇔ A = B (Definitheit), (2) d(A, B) = d(B, A) (Symmetrie) und (3) d(A, C) ≤ d(A, B) + d(B, C) (Dreiecksungleichung: kein Umweg ist kürzer!).")}
          `
        },
        {
          title: "Formelsammlung: Die Familie der Lₚ-Normen & Abstände",
          html: `
            ${block(
              `<span>d<sub>p</sub>(A, B) = ( |x<sub>B</sub> − x<sub>A</sub>|<sup>p</sup> + |y<sub>B</sub> − y<sub>A</sub>|<sup>p</sup> )<sup>1/p</sup> &nbsp;&nbsp;(echte Metrik für alle p ≥ 1!)</span>`
            )}
            <table class="explain-table">
              <thead><tr><th>Exponent ${m("p")}</th><th>Name &amp; Formel</th><th>Form des „Einheitskreises“</th><th>Alltags-Bild</th></tr></thead>
              <tbody>
                <tr><td><strong>${m("p = 1")}</strong></td><td><strong>Manhattan (${m("L<sub>1</sub>")}):</strong> ${m("|Δx| + |Δy|")}</td><td><strong>Raute</strong> (45° gedrehtes Quadrat)</td><td>Taxi im Schachbrett-Straßennetz</td></tr>
                <tr><td><strong>${m("p = 2")}</strong></td><td><strong>Euklid (${m("L<sub>2</sub>")}):</strong> ${m(sqrtOp("Δx<sup>2</sup> + Δy<sup>2</sup>"))}</td><td>Klassischer <strong>Kreis</strong></td><td>Luftlinie / Vogel / GPS</td></tr>
                <tr><td><strong>${m("p = ∞")}</strong></td><td><strong>Maximum (${m("L<sub>∞</sub>")}):</strong> ${m("max(|Δx|, |Δy|)")}</td><td>Achsenparalleles <strong>Quadrat</strong></td><td>Schachkönig / CNC-Portal-Fräse</td></tr>
                <tr><td><strong>${m("0 &lt; p &lt; 1")}</strong></td><td>Quasinorm (z.B. ${m("p = 0,5")})</td><td><strong>Stern / Astroide</strong> (eingedellt!)</td><td>Verletzt Dreiecksungleichung!</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Ein Weg, drei Abstände — und π = 4?",
          html: `
            ${example(
              "Abstand zwischen A(0 | 0) und B(3 | 4) in L₁, L₂ und L∞",
              `
                ${block(
                  `<span>Manhattan (L<sub>1</sub>): &nbsp; d<sub>1</sub> = |3| + |4| = <strong>7</strong></span>`,
                  `<span>Euklid (L<sub>2</sub>): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; d<sub>2</sub> = ${sqrtOp("3<sup>2</sup> + 4<sup>2</sup>")} = <strong>5</strong></span>`,
                  `<span>Maximum (L<sub>∞</sub>): &nbsp;&nbsp; d<sub>∞</sub> = max(3, 4) = <strong>4</strong></span>`
                )}
                <p>Es gilt immer die geordnete Ungleichungskette <strong>${m("d<sub>∞</sub> ≤ d<sub>2</sub> ≤ d<sub>1</sub>")}</strong>! Kurioser Nebeneffekt: Misst man den Umfang des Manhattan-Einheitskreises in der Manhattan-Metrik, so hat jede der 4 Rauten-Seiten die Länge ${m("1 + 1 = 2")}, Gesamtumfang ${m("8")}, Durchmesser ${m("2")} ⇒ in Manhattan gilt <strong>${m("π<sub>1</sub> = U / d = 4")}</strong>!</p>
              `
            )}
          `
        },
        {
          title: "Voronoi-Diagramme & Bedeutung in KI & Datenanalyse",
          html: `
            <ul class="explain-list">
              <li><strong>Voronoi-Einzugsgebiete:</strong> Jeder Punkt der Karte wird dem nächstgelegenen Zentrum (A–E) zugeordnet — z.B. dem nächsten Krankenhaus, Mobilfunkmast oder Feuerwehrhaus. In ${m("L<sub>2</sub>")} sind alle Grenzen gerade Mittelsenkrechten; in ${m("L<sub>1</sub>")} (Stadtverkehr!) knicken die Grenzen plötzlich ab!</li>
              <li><strong>Warum braucht KI ${m("L<sub>1</sub>")} und ${m("L<sub>2</sub>")}?</strong> Beim Trainieren von KI-Modellen misst man den Fehler mit ${m("L<sub>2</sub>")} (bestraft große Ausreißer quadratisch) oder ${m("L<sub>1</sub>")} (<em>LASSO-Regularisierung</em>: setzt unwichtige Parameter exakt auf 0 — genau wegen der spitzen Ecken der ${m("L<sub>1</sub>")}-Raute!).</li>
              <li><strong>Warum ist ${m("p &lt; 1")} keine Metrik?</strong> Für ${m("p = 0,5")} ist der Weg von ${m("(0|0)")} nach ${m("(1|1)")} direkt ${m("(1<sup>0,5</sup> + 1<sup>0,5</sup>)<sup>2</sup> = 4")}, über ${m("(1|0)")} jedoch nur ${m("1 + 1 = 2")} — der Umweg ist kürzer als der direkte Weg!</li>
            </ul>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Kreis-Morphing live:</strong> Ziehe im Modus <em>Lₚ-Einheitskreis</em> den Exponenten ${m("p")} langsam von ${m("0,4")} über ${m("1")} und ${m("2")} bis ${m("∞")} — beobachte die lückenlose Verwandlung Stern → Raute → Kreis → Quadrat!</li>
              <li><strong>Stadt vs. Luftlinie (Voronoi):</strong> Schalte auf <em>Voronoi-Welt (Lₚ)</em>, ziehe das Zentrum <strong>C</strong> herum und wechsele per Knopfdruck zwischen <strong>L₁ Taxi</strong>, <strong>L₂ Euklid</strong> und <strong>L∞ Max</strong> — alle Grenzen biegen und knicken sich in Echtzeit!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "uni-surface", label: "Verwandt: 3D-Gebirge & KI-Gradientenabstieg →" },
        { id: "uni2-complex", label: "← Zurück: Komplexe Ebene & Julia" }
      ]
    }
  };
})(window);
