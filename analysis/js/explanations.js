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
  const compass = (items) =>
    `<div class="explain-compass">${items
      .map(
        (it) =>
          `<div class="explain-compass-row"><span class="explain-compass-dot" style="background:${it.dot}"></span><div><strong>${it.label}:</strong> ${it.desc}</div></div>`
      )
      .join("")}</div>`;
  const mission = (lvl, badge, title, task, question, reveal) =>
    `<div class="explain-mission lvl-${lvl}">` +
      `<div class="explain-mission-head"><span class="explain-mission-badge">${badge}</span><span class="explain-mission-title">${title}</span></div>` +
      `<div class="explain-mission-task"><strong>Auftrag:</strong> ${task}</div>` +
      `<div class="explain-mission-q"><strong>Forscherfrage:</strong> ${question}</div>` +
      `<button type="button" class="explain-reveal-btn" aria-expanded="false"><span class="reveal-label">Aha!-Auflösung zeigen</span><span class="reveal-arrow">▾</span></button>` +
      `<div class="explain-reveal-body">${reveal}</div>` +
    `</div>`;
  const challenge = (title, body) =>
    `<div class="explain-challenge"><div class="explain-challenge-title">${title}</div>${body}</div>`;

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
      phase: "Über den Tellerrand · Analysis II (Uni) · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Was kannst du schon aus der Schule?",
          html: `
            <p>In der Schule hängt eine Funktion nur von <em>einer</em> Zahl ab (${m("y = f(x)")}) — wie ein Wanderweg vor und zurück. In der echten Welt (Wetterkarte, Temperatur im Raum, KI-Fehlerlandschaft) hängt ein Ergebnis fast immer von <strong>zwei oder mehr Größen</strong> ab: ${m("z = f(x, y)")} ordnet jedem Kartenpunkt ${m("(x | y)")} eine Höhe ${m("z")} zu. Daraus entsteht ein <strong>3D-Funktionsgebirge</strong>!</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Analysis (${m("y = f(x)")})</th><th>Uni-Math (${m("z = f(x, y)")})</th></tr></thead>
              <tbody>
                <tr><td>Ableitung ${m("f′(x<sub>0</sub>)")} (eine Steigung)</td><td><strong>Gradient ${m("∇f")}</strong> = Pfeil aus 2 Steigungen (${m("f<sub>x</sub>")}, ${m("f<sub>y</sub>")})</td></tr>
                <tr><td>Tangente (gerade Linie an Kurve)</td><td><strong>Tangentialebene</strong> (flaches Brett auf dem Hang)</td></tr>
                <tr><td>Hoch-/Tiefpunkt (${m("f′ = 0")})</td><td>Gipfel, Tal — <em>und neu:</em> der <strong>Sattelpunkt!</strong></td></tr>
              </tbody>
            </table>
            ${merksatz("Ohne Angst vor neuen Zeichen", `Das geschwungene ${m("∂")} („del“) und das Dreieck ${m("∇")} („Nabla“) sind keine geheimen Rechentricks — du leitest ganz normal ab wie in Klasse 11, hältst dabei einfach die andere Variable wie eine feste Zahl fest!`)}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            <p>Bevor du loslegst, orientiere dich mit dem Blick-Kompass in der Visualisierung links:</p>
            ${compass([
              { dot: "#38bdf8", label: "3D-Gebirge (Mitte)", desc: "Farbig nach Höhe z eingefärbt (tief = blau/violett, hoch = gelb/warm). 1× Pinch dreht den Raum frei, 2× Pinch zoomt." },
              { dot: "#34d399", label: "2D-Höhenlinien-Karte (oben links)", desc: "Dasselbe Gebirge von oben wie auf einer Wanderkarte! Alle Punkte auf einer weißen Höhenlinie haben exakt dieselbe Höhe z. Zieh den grünen Punkt P direkt über die Karte!" },
              { dot: "#fbbf24", label: "Gelber Pfeil ∇f (Gradient)", desc: "Zeigt im Punkt P immer bergauf — genau in die Richtung des steilsten Anstiegs. Je länger der Pfeil, desto steiler der Hang!" },
              { dot: "#a78bfa", label: "Tangentialebene (flache Scheibe)", desc: "Liegt im Punkt P genau auf dem 3D-Hang auf. Dort, wo sie waagerecht liegt, gilt ∇f = (0 | 0)!" },
              { dot: "#fb7185", label: "Murmel (KI −∇f)", desc: "Rollt von P aus exakt gegen den Gradienten (−∇f) ins nächste Tal — so trainiert eine Künstliche Intelligenz!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Probiere die Missionen direkt im Graphen links aus — vermute erst selbst und tippe/pinche dann auf <strong>Aha!-Auflösung zeigen</strong>:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Der 90°-Trick der Wanderkarte",
              `Wähle im Dock <strong>Gauß-Glocke</strong>. Ziehe den grünen Punkt ${m("P")} auf der 2D-Höhenlinien-Karte links einmal rund um den Gipfel und achte auf den Winkel zwischen dem gelben Pfeil ${m("∇f")} und den weißen Höhenlinien.`,
              `In welchem Winkel steht der Gradientenpfeil ${m("∇f")} an <em>jeder</em> Stelle zu den Höhenlinien — und warum ist das logisch?`,
              `Der Gradient ${m("∇f")} steht überall exakt <strong>senkrecht (90°)</strong> auf den Höhenlinien! <strong>Warum?</strong> Entlang einer Höhenlinie ändert sich die Höhe gar nicht (Steigung 0). Der schnellste Weg bergauf muss genau quer dazu verlaufen — wie beim Bergsteigen senkrecht zu den Höhenlinien!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Das Geheimnis des Sattelpunkts",
              `Schalte auf <strong>Sattelpunkt</strong> (${m("0,42(x²−y²)")}). Ziehe ${m("P")} genau in die Mitte ${m("(0 | 0)")} und drehe das 3D-Gebirge per Pinch einmal von allen Seiten. Starte dann <strong>Murmel (KI −∇f)</strong> erst knapp links/rechts, dann knapp vor/hinter der Mitte!`,
              `Die Tangentialebene liegt in ${m("(0 | 0)")} völlig waagerecht (${m("∇f = (0|0)")}) — aber warum ist das weder ein Hoch- noch ein Tiefpunkt?`,
              `In x-Richtung bildet die Fläche ein <strong>Tal</strong> (es geht bergauf), in y-Richtung gleichzeitig einen <strong>Gipfel</strong> (es geht bergab) — genau wie ein Pferdesattel oder Gebirgspass! Deshalb reicht ${m("∇f = 0")} in 3D <em>nicht</em> für ein Extremum (man braucht die 2. Ableitungen / Hesse-Matrix).`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Warum steckt eine KI manchmal fest?",
              `Wähle <strong>Vulkan / Krater</strong>. Setze ${m("P")} einmal <em>knapp innerhalb</em> des hellen Kraterrings und starte die <strong>Murmel (KI −∇f)</strong>. Setze ${m("P")} danach <em>knapp außerhalb</em> des Rings und starte erneut!`,
              `Zwei fast identische Startpunkte führen zu völlig verschiedenen Zielen — was bedeutet das für das Training einer KI?`,
              `Der Kraterrand wirkt wie eine <strong>Wasserscheide</strong>! Innen rollt die Murmel ins sichere lokale Tal in der Mitte; außen rollt sie nach außen weg. Bei echten KI-Modellen (<em>Deep Learning</em>) hängt es vom Startwert ab, ob der Gradientenabstieg im optimalen tiefsten Tal oder in einem schlechten Nebental landet!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <p>So liest du die Formeln der multivariaten Analysis ohne Rätselraten:</p>
            ${block(
              `<span>∇f(x<sub>0</sub>, y<sub>0</sub>) = ${vec2(frac("∂f", "∂x") + "(x<sub>0</sub>, y<sub>0</sub>)", frac("∂f", "∂y") + "(x<sub>0</sub>, y<sub>0</sub>)")} = ${vec2("f<sub>x</sub>", "f<sub>y</sub>")}</span>`,
              `<span><strong>Tangentialebene:</strong> &nbsp; T(x, y) = f(x<sub>0</sub>, y<sub>0</sub>) + f<sub>x</sub>·(x − x<sub>0</sub>) + f<sub>y</sub>·(y − y<sub>0</sub>)</span>`,
              `<span><strong>Richtungsableitung</strong> in Richtung u⃗ (|u⃗| = 1): &nbsp; D<sub>u⃗</sub> f = ∇f · u⃗</span>`
            )}
            <ul class="explain-list">
              <li><strong>${m(frac("∂f", "∂x"))} (partielle Ableitung nach x):</strong> Steigung, wenn du nur nach Osten/Westen gehst (${m("y")} bleibt eingefroren!).</li>
              <li><strong>${m(frac("∂f", "∂y"))} (partielle Ableitung nach y):</strong> Steigung, wenn du nur nach Norden/Süden gehst (${m("x")} bleibt eingefroren!).</li>
              <li><strong>${m("|∇f| = " + sqrtOp("f<sub>x</sub><sup>2</sup> + f<sub>y</sub><sup>2</sup>"))}:</strong> Die maximale Steilheit am Hang (Länge des gelben Pfeils).</li>
              <li><strong>${m("T(x, y)")}:</strong> Exakte 3D-Verallgemeinerung der Schul-Tangente ${m("t(x) = f(x<sub>0</sub>) + f′(x<sub>0</sub>)(x − x<sub>0</sub>)")} — nur mit dem ${m("y")}-Term hintendran!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Sattelfläche f(x, y) = x² − y²",
          html: `
            ${example(
              "Rechnung Schritt für Schritt — direkt im Modus „Sattelpunkt“ nachprüfbar!",
              `
                <p><strong>1. Partielle Ableitungen bilden:</strong></p>
                <ul class="explain-list">
                  <li>Nach ${m("x")} ableiten (${m("y<sup>2</sup>")} zählt wie eine Konstante → Ableitung 0!): &nbsp;${m("f<sub>x</sub>(x, y) = 2x")}</li>
                  <li>Nach ${m("y")} ableiten (${m("x<sup>2</sup>")} zählt wie eine Konstante → Ableitung 0!): &nbsp;${m("f<sub>y</sub>(x, y) = −2y")}</li>
                </ul>
                <p><strong>2. Gradient &amp; Tangentialebene im Punkt ${m("P(1 | 2)")} mit Höhe ${m("f(1, 2) = 1 − 4 = −3")}:</strong></p>
                ${block(
                  `<span>∇f(1, 2) = ${vec2("2", "−4")} &nbsp;&nbsp;⇒&nbsp;&nbsp; maximale Steilheit |∇f| = ${sqrtOp("2<sup>2</sup> + (−4)<sup>2</sup>")} = ${sqrtOp("20")} ≈ 4,47</span>`,
                  `<span>T(x, y) = −3 + 2(x − 1) − 4(y − 2) = <strong>2x − 4y + 3</strong></span>`
                )}
                <p><strong>3. Probe im Ursprung ${m("(0 | 0)")}:</strong> ${m("∇f(0, 0) = " + vec2("0", "0"))} ⇒ waagerechte Ebene ${m("T(x, y) = 0")}. Wegen ${m("f(x, 0) = +x<sup>2</sup> ≥ 0")} und ${m("f(0, y) = −y<sup>2</sup> ≤ 0")} liegt ein <strong>Sattelpunkt</strong> vor!</p>
              `
            )}
          `
        },
        {
          title: "Typische Irrtümer & Aha-Effekte",
          html: `
            ${warn(
              "Irrtum 1: „∇f = 0 bedeutet immer Extrempunkt!“",
              `Falsch! Wie der Sattelpunkt beweist, garantiert ${m("∇f = (0|0)")} nur eine waagerechte Tangentialebene — erst die Krümmung in alle Richtungen (Hesse-Determinante ${m("f<sub>xx</sub>f<sub>yy</sub> − f<sub>xy</sub><sup>2</sup>")}) unterscheidet Gipfel/Tal (${m("&gt; 0")}) vom Sattel (${m("&lt; 0")})!`
            )}
            ${warn(
              "Irrtum 2: „Der Gradient zeigt in den 3D-Raum schräg nach oben!“",
              `Ein klassischer Denkfehler! Der Gradient ${m("∇f = (f<sub>x</sub>, f<sub>y</sub>)")} ist ein <strong>2D-Kompasspfeil auf der Landkarte</strong> — er zeigt dir die Himmelsrichtung (z.B. Nord-Ost), in die du laufen musst, um am schnellsten Höhe zu gewinnen.`
            )}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Künstliche Intelligenz (ChatGPT, Bilderkennung):</strong> Beim Training minimiert ein Computer eine Fehlerlandschaft ${m("L(w)")} in Milliarden Dimensionen per <strong>Gradient Descent</strong>: ${m("w<sub>neu</sub> = w<sub>alt</sub> − η·∇L(w<sub>alt</sub>)")} — exakt unsere rollende Murmel!</li>
              <li><strong>Wetterkarten &amp; Physik:</strong> Wind weht quer zu Isobaren (Linien gleichen Luftdrucks), und die elektrische Kraft zeigt stets entgegen dem Potential-Gradienten (${m("E⃗ = −∇φ")}).</li>
              <li><strong>Optimierung mit Nebenbedingung (Lagrange):</strong> Willst du auf einer festen Wanderroute den höchsten Punkt finden, liegt er exakt dort, wo die Route eine Höhenlinie <em>berührt</em> (${m("∇f = λ·∇g")})!</li>
            </ul>
            ${challenge(
              "Mini-Challenge zum Weiterforschen",
              `Suche auf der Fläche <strong>Gipfel &amp; Täler</strong> alle drei Typen von Punkten mit ${m("∇f ≈ 0")}: einen Gipfel, ein Tal und einen Sattelpunkt! Woran erkennst du sie sofort in der 2D-Höhenlinien-Karte, <em>ohne</em> überhaupt auf das 3D-Bild zu schauen?`
            )}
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
      phase: "Über den Tellerrand · Fourier-Analysis (Uni) · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Warum Kreise Ecken malen können",
          html: `
            <p>Kann man ein scharfkantiges <strong>Rechteck</strong>, ein <strong>Herz</strong> oder sogar deine eigene Unterschrift nur aus <strong>perfekt runden Drehbewegungen</strong> (Sinus &amp; Cosinus) zusammenbauen? Als Joseph Fourier das 1822 behauptete, hielten seine Kollegen ihn zunächst für verrückt — heute steckt diese Idee in jedem Handy, MP3-Song und MRT-Scanner!</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Analysis (Jg. 10/11)</th><th>Uni-Math (Fourier-Analysis)</th></tr></thead>
              <tbody>
                <tr><td>Einzelne Sinuswelle ${m("a·sin(b·t + φ)")}</td><td><strong>Überlagerung</strong> vieler Wellen (1ω, 2ω, 3ω, …)</td></tr>
                <tr><td>Einheitskreis dreht 1 Zeiger</td><td><strong>Epizykel-Kette:</strong> Zeiger auf Zeiger auf Zeiger!</td></tr>
                <tr><td>Zeit-Graph ${m("f(t)")}</td><td><strong>Frequenz-Spektrum:</strong> Welche Kreise (Radien) stecken drin?</td></tr>
              </tbody>
            </table>
            ${merksatz("Klang-Metapher (Musik!)", "Genau wie ein einzelner Akkord am Klavier eine komplizierte Schallwelle formt, zerlegt die Fourier-Analyse jede Kurve in ihre reinen ‚Töne‘ (Kreisfrequenzen k) und deren ‚Lautstärken‘ (Kreisradien |c_k|)!")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#38bdf8", label: "Rotierende Kreise (Epizykel)", desc: "Jeder Kreis sitzt mit seinem Mittelpunkt exakt an der Spitze des vorherigen Zeigers! Große Kreise drehen langsam (Grundform), winzige Kreise rasen schnell (feine Ecken & Details)." },
              { dot: "#fbbf24", label: "Leuchtende Zeichenspitze", desc: "Die Spitze des allerletzten Zeigers malt die eigentliche Kurve — links als 1D-Welle nach rechts abgerollt, bei Herz & Eigener Form direkt als 2D-Zeichnung!" },
              { dot: "#34d399", label: "Soll-Kurve (dezent gestrichelt)", desc: "Die exakte Zielform (z.B. Rechteck oder deine Freihand-Skizze) zum direkten Vergleich mit der Kreis-Approximation." },
              { dot: "#f472b6", label: "Regler N (Kreis-Anzahl) & ω", desc: "Mit N steuerst du, wie viele Kreise (Frequenzen) mitmachen — wie die Bitrate bei MP3 oder Qualitätsstufe bei JPEG!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Experimentiere direkt links in der Simulation — vermute erst selbst und prüfe dann mit <strong>Aha!-Auflösung zeigen</strong>:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Rechteck vs. Dreieck: Wer braucht weniger Kreise?",
              `Wähle im Dock <strong>Rechteck</strong> und stelle den Regler auf ${m("N = 3")} Kreise. Schalte danach bei demselben ${m("N = 3")} auf <strong>Dreieck</strong> um und vergleiche die Genauigkeit!`,
              `Warum sieht das Dreieck schon mit nur 3 Kreisen fast perfekt aus, während das Rechteck noch stark wellig bleibt?`,
              `Das Dreieck ist <strong>stetig</strong> (keine Sprünge!) — seine Kreisradien schrumpfen quadratisch mit ${m("1/k<sup>2</sup>")} (der 3. Kreis hat nur noch ${m("1/25")} Radius!). Das Rechteck hat harte <strong>Sprungstellen</strong>, deshalb schrumpfen seine Radien nur langsam wie ${m("1/k")} — für scharfe Kanten braucht Fourier viele schnelle Mini-Kreise!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Die mysteriösen „Gibbs-Ohren“",
              `Gehe zurück zu <strong>Rechteck</strong> und ziehe ${m("N")} langsam bis ganz nach oben (${m("N = 30")}). Zoome mit den Augen genau auf die oberen und unteren Ecken direkt neben jedem Sprung!`,
              `Verschwinden die kleinen Überschwinger-Zacken an den Ecken, wenn man immer mehr Kreise hinzufügt?`,
              `<strong>Nein!</strong> Das ist das berühmte <strong>Gibbs-Phänomen</strong>: Die kleinen „Ohren“ werden zwar immer schmaler, aber ihre Höhe bleibt für immer bei rund <strong>9 % der Sprunghöhe</strong> (exakt ca. 8,95 %)! Eine endliche Summe glatter Sinuskurven kann einen plötzlichen Sprung nie ohne Überschwingen erzwingen.`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Kompression mit deiner eigenen Handschrift!",
              `Wähle <strong>★ Eigene Form</strong>, halte Finger/Pinch gedrückt und zeichne in einem Zug einen Buchstaben, einen Stern oder ein Haus! Ziehe danach den Regler ${m("N")} schrittweise von 35 herunter auf 12, dann auf 5, dann auf 2.`,
              `Was erkennst du bei ${m("N = 2")} und ab wie vielen Kreisen ist deine Zeichnung schon klar lesbar? Was hat das mit JPEG &amp; MP3 zu tun?`,
              `Bei ${m("N = 1..2")} siehst du nur die grobe Grund-Ellipse! Schon bei ${m("N ≈ 8..15")} Kreisen ist fast jede Figur perfekt erkennbar — alle 80 winzigen Hochfrequenz-Kreise kann man einfach weglassen! <strong>Genau so komprimieren MP3 und JPEG Dateien auf 10 % ihrer Größe</strong>, indem sie kleine Fourier-Koeffizienten streichen.`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Reelle Fourier-Reihe (1D-Wellen)</div>
            ${block(
              `<span>f(t) = ${frac("a<sub>0</sub>", "2")} + ${sumOp("k = 1", "∞")} ( a<sub>k</sub> · cos(kt) + b<sub>k</sub> · sin(kt) )</span>`
            )}
            <div class="explain-subhead">Komplexe 2D-Epizykel &amp; Diskrete Fourier-Transformation (DFT)</div>
            ${block(
              `<span>z(t) = ${sumOp("k = −N", "N")} c<sub>k</sub> · e<sup>i·k·t</sup> &nbsp;&nbsp;mit&nbsp;&nbsp; c<sub>k</sub> = ${frac("1", "M")} ${sumOp("m = 0", "M−1")} z<sub>m</sub> · e<sup>−i·2πkm/M</sup></span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("e<sup>i·k·t</sup>")}:</strong> Ein Zeiger der Länge 1, der sich mit Geschwindigkeit ${m("k")} dreht (${m("k &gt; 0")} gegen, ${m("k &lt; 0")} im Uhrzeigersinn!).</li>
              <li><strong>${m("|c<sub>k</sub>|")} &amp; ${m("arg(c<sub>k</sub>)")}:</strong> Der Radius des k-ten Kreises und sein Startwinkel zur Zeit ${m("t = 0")}.</li>
              <li><strong>DFT-Formel für ${m("c<sub>k</sub>")}:</strong> Wickelt deine ${m("M")} gezeichneten Punkte mit Frequenz ${m("−k")} um den Ursprung und berechnet ihren Schwerpunkt — dieser Schwerpunkt IST der gesuchte Kreis!</li>
            </ul>
            <table class="explain-table">
              <thead><tr><th>Kurvenform</th><th>Frequenzen ${m("k")}</th><th>Abfall der Radien</th><th>Eigenschaft</th></tr></thead>
              <tbody>
                <tr><td><strong>Rechteck</strong></td><td>ungerade (${m("1, 3, 5, …")})</td><td>${m("∼ 1/k")}</td><td>Sprungstelle → Gibbs-Ohren</td></tr>
                <tr><td><strong>Sägezahn</strong></td><td>alle (${m("1, 2, 3, …")})</td><td>${m("∼ 1/k")}</td><td>asymmetrisch (alle Obertöne!)</td></tr>
                <tr><td><strong>Dreieck</strong></td><td>ungerade (${m("1, 3, 5, …")})</td><td>${m("∼ 1/k<sup>2</sup>")}</td><td>stetig → extrem schnelle Konvergenz</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Rechteckwelle & ein π-Wunder!",
          html: `
            ${example(
              "Die ersten 3 Epizykel der Rechteckwelle (Amplitude ±1)",
              `
                ${block(
                  `<span>f<sub>3</sub>(t) = ${frac("4", "π")} · ( sin(t) + ${frac("1", "3")}sin(3t) + ${frac("1", "5")}sin(5t) )</span>`
                )}
                <ul class="explain-list">
                  <li><strong>Kreis 1 (${m("k = 1")}):</strong> Radius ${m(frac("4", "π") + " ≈ 1,273")} — malt die Grund-Sinuswelle.</li>
                  <li><strong>Kreis 2 (${m("k = 3")}):</strong> Dreht 3× so schnell, Radius ${m(frac("4", "3π") + " ≈ 0,424")} — drückt die runde Kuppe platt und macht die Flanken steil!</li>
                  <li><strong>Kreis 3 (${m("k = 5")}):</strong> Dreht 5× so schnell, Radius ${m(frac("4", "5π") + " ≈ 0,255")} — schärft die 90°-Ecken weiter aus.</li>
                </ul>
                <p><strong>Magischer Bonus (Leibniz-Formel für ${m("π")}!):</strong> Setze ${m("t = " + frac("π", "2"))} ein (dort hat das Rechteck exakt die Höhe ${m("1")}, und ${m("sin(π/2)=1, sin(3π/2)=−1, sin(5π/2)=+1")}): Sofort folgt ${m("1 = " + frac("4", "π") + "(1 − " + frac("1", "3") + " + " + frac("1", "5") + " − " + frac("1", "7") + " + …)")} ⇒ <strong>${m(frac("π", "4") + " = 1 − " + frac("1", "3") + " + " + frac("1", "5") + " − …")}</strong>!</p>
              `
            )}
          `
        },
        {
          title: "Paradoxien & typische Irrtümer",
          html: `
            ${warn(
              "Irrtum: „Für 2D-Formen reichen nur positive Frequenzen k > 0!“",
              `Probiere es gedanklich aus: Zwei gegenläufige Zeiger (${m("k = +1")} und ${m("k = −1")}) mit gleichem Radius ergeben eine perfekte <em>gerade Strecke</em>! Erst positive UND negative Drehzahlen (${m("±k")}) erlauben beliebige 2D-Kurven ohne Symmetriezwang.`
            )}
            ${merksatz("Warum klingen Geige und Flöte beim selben Ton verschieden?", "Beide schwingen mit derselben Grundfrequenz (z.B. 440 Hz = Kammerton A), haben aber völlig unterschiedliche Amplituden |c_k| bei den Obertönen 2k, 3k, 4k — die Klangfarbe ist direkt das Fourier-Spektrum!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>MP3, Spotify &amp; Shazam:</strong> Die schnelle Fourier-Transformation (FFT) berechnet tausendmal pro Sekunde das Frequenzspektrum; Shazam erkennt Songs an den stärksten Spektral-Gipfeln („akustischer Fingerabdruck“).</li>
              <li><strong>Active Noise Cancelling (Kopfhörer):</strong> Zerlegt Umgebungsgeräusche in Frequenzen und sendet exakt phasengedrehte Gegen-Sinuswellen.</li>
              <li><strong>Medizin (MRT / Kernspintomograph):</strong> Ein MRT fotografiert gar nicht direkt das Gehirn — es misst das 2D-Fourier-Spektrum (<em>k-Raum</em>) und rechnet erst per inverser FFT das Bild aus!</li>
            </ul>
            ${challenge(
              "Mini-Challenge für Entdecker",
              `Zeichne in <strong>★ Eigene Form</strong> einmal einen möglichst glatten <em>Kreis</em> und einmal einen scharfen <em>Blitz / Zickzack</em>. Beobachte, wie stark sich die Größenverteilung der Kreise unterscheidet — und teste danach im Modus <em>Herz</em>, ab welchem ${m("N")} die Spitze unten scharf wird!`
            )}
          `
        }
      ],
      related: [
        { id: "uni-taylor", label: "Weiter Uni-Math: Taylor-Polynome →" },
        { id: "uni2-complex", label: "Vertiefung: Komplexe Zahlen e^(iφ) →" }
      ]
    },

    // ========================================================================
    // 6.3 Uni-Math: Taylor-Polynome & Konvergenzradius
    // ========================================================================
    "uni-taylor": {
      title: "Taylor-Polynome & Konvergenzradius",
      phase: "Über den Tellerrand · Analysis I & II (Uni) · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Das Geheimnis deines Taschenrechners",
          html: `
            <p>Ein Computer-Chip kann im Innersten eigentlich nur <strong>addieren und multiplizieren</strong> — also nur ganzrationale Funktionen (Polynome) ausrechnen! Wie schafft es dein Taschenrechner dann, in Millisekunden ${m("sin(1,2)")}, ${m("e<sup>0,7</sup>")} oder ${m("ln(1,5)")} auf 12 Stellen genau anzuzeigen?</p>
            <p>Er schummelt genial mit dem <strong>Taylor-Polynom ${m("T<sub>n</sub>(x)")}</strong>: Du kennst aus Klasse 11 die <strong>Tangente ${m("T<sub>1</sub>(x)")}</strong> — sie übernimmt im Punkt ${m("x<sub>0</sub>")} Höhe und 1. Ableitung. Brook Taylor (1715) fragte: <em>Was passiert, wenn wir ein Polynom bauen, das auch die 2., 3., 4., …, n-te Ableitung kopiert?</em></p>
            <table class="explain-table">
              <thead><tr><th>Grad ${m("n")}</th><th>Name &amp; Schul-Brücke</th><th>Was stimmt in ${m("x<sub>0</sub>")} überein?</th></tr></thead>
              <tbody>
                <tr><td>${m("n = 0")}</td><td>Waagerechte Gerade</td><td>Nur der Funktionswert ${m("f(x<sub>0</sub>)")}</td></tr>
                <tr><td><strong>${m("n = 1")}</strong></td><td><strong>Tangente (Jg. 11!)</strong></td><td>Wert + Steigung ${m("f′(x<sub>0</sub>)")}</td></tr>
                <tr><td>${m("n = 2")}</td><td>Schmiegeparabel</td><td>Wert + Steigung + Krümmung ${m("f″(x<sub>0</sub>)")}</td></tr>
                <tr><td>${m("n → ∞")}</td><td><strong>Taylor-Reihe (Uni)</strong></td><td>Alle Ableitungen — schmiegt sich extrem weit an!</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#38bdf8", label: "Blaue Kurve f(x)", desc: "Die exakte Zielfunktion (sin(x), eˣ, ln(1+x) oder 1/(1+x²))." },
              { dot: "#f472b6", label: "Pinke Kurve Tₙ(x)", desc: "Das aktuelle Taylor-Polynom vom Grad n — je höher n, desto länger schmiegt es sich exakt an f(x) an!" },
              { dot: "#34d399", label: "Grüner Punkt x₀ (Entwicklungspunkt)", desc: "Ziehbar auf f(x)! Hier berühren sich f und Tₙ perfekt (Fehler = 0) — von hier breitet sich die Näherung nach links und rechts aus." },
              { dot: "#fbbf24", label: "Gelber Prüfpunkt x & Fehlerbalken", desc: "Ziehbar! Misst live die vertikale Abweichung |f(x) − Tₙ(x)| als farbige Strecke." },
              { dot: "#fb7185", label: "Rote Konvergenzmauern (x₀ ± R)", desc: "Tauchen bei ln(1+x) und 1/(1+x²) auf! Außerhalb dieser unsichtbaren Wände explodiert das Taylor-Polynom unaufhaltsam!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Starte deine Experimente direkt im Graphen — vermute erst, dann öffne die <strong>Aha!-Auflösung</strong>:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Die „Überspring-Treppe“ beim Sinus",
              `Wähle im Dock <strong>sin(x)</strong> mit ${m("x<sub>0</sub> = 0")}. Ziehe den Regler <strong>Grad n</strong> einzeln von ${m("n = 1")} auf ${m("2, 3, 4, 5, 6, 7")} hoch und schaue genau hin, bei welchen Schritten sich die pinke Kurve bewegt — und bei welchen <em>gar nichts</em> passiert!`,
              `Warum ändert sich das Taylor-Polynom von ${m("sin(x)")} bei jedem geraden Grad (${m("n = 2, 4, 6, …")}) überhaupt nicht?`,
              `Weil ${m("sin(x)")} <strong>punktsymmetrisch zum Ursprung</strong> ist! Alle geraden Ableitungen (${m("sin(0)=0, −sin(0)=0, …")}) sind an ${m("x<sub>0</sub> = 0")} genau 0 — daher verschwinden alle geraden Potenzen (${m("x<sup>2</sup>, x<sup>4</sup>, …")}). Schiebst du ${m("x<sub>0</sub>")} weg von 0, verschwindet diese Symmetrie und jeder Grad bewegt die Kurve!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Die unsichtbare Wand bei 1/(1+x²)",
              `Wähle <strong>1/(1+x²)</strong> bei ${m("x<sub>0</sub> = 0")} und ziehe den Grad ${m("n")} hoch bis auf ${m("16")}. Beobachte genau, was bei ${m("x = −1")} und ${m("x = +1")} passiert!`,
              `Die blaue Kurve ${m("1/(1+x²)")} hat auf ganz ${m("ℝ")} weder Polstelle noch Knick — warum explodiert ihr Taylor-Polynom trotzdem genau bei ${m("x = ±1")}?`,
              `Der Grund liegt in den <strong>komplexen Zahlen ${m("ℂ")}</strong>! Für ${m("x = ±i")} (mit ${m("i<sup>2</sup> = −1")}) wird der Nenner ${m("1 + i<sup>2</sup> = 0")}! Der Abstand von ${m("x<sub>0</sub> = 0")} zu dieser unsichtbaren Polstelle in der komplexen Ebene beträgt genau ${m("R = 1")} — Taylor-Reihen „spüren“ komplexe Polstellen!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Lässt sich die rote Mauer verschieben?",
              `Bleibe bei <strong>1/(1+x²)</strong> (oder wechsle zu <strong>ln(1+x)</strong>) und ziehe den grünen Punkt ${m("x<sub>0</sub>")} weit nach rechts (z.B. auf ${m("x<sub>0</sub> = 1,5")}). Achte im HUD auf den Wert des Konvergenzradius ${m("R")}!`,
              `Warum wächst der Konvergenzradius ${m("R")} nach dem Satz des Pythagoras mit ${m("x<sub>0</sub>")} mit?`,
              `Bei ${m("1/(1+x²)")} sitzen die Polstellen fest bei ${m("(0 | ±1)")} in der komplexen Ebene. Rückst du mit ${m("x<sub>0</sub>")} auf der reellen Achse weiter weg, wächst dein Abstand zu ${m("±i")} genau nach Pythagoras auf <strong>${m("R = " + sqrtOp("x<sub>0</sub><sup>2</sup> + 1"))}</strong>! Bei ${m("ln(1+x)")} ist die Polstelle bei ${m("x = −1")}, also wächst ${m("R = x<sub>0</sub> + 1")} linear mit.`
            )}
          `
        },
        {
          title: "Formelsammlung, Symbol-Dekoder & berühmte Reihen",
          html: `
            ${block(
              `<span>T<sub>n</sub>(x) = ${sumOp("k = 0", "n")} ${frac("f<sup>(k)</sup>(x<sub>0</sub>)", "k!")} · (x − x<sub>0</sub>)<sup>k</sup></span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("f<sup>(k)</sup>(x<sub>0</sub>)")}:</strong> Die k-te Ableitung an der Stelle ${m("x<sub>0</sub>")} (z.B. ${m("f<sup>(0)</sup> = f")}, ${m("f<sup>(2)</sup> = f″")}).</li>
              <li><strong>${m("k!")} („k Fakultät“):</strong> ${m("1 · 2 · 3 · … · k")} (z.B. ${m("3! = 6, 4! = 24, 5! = 120")}). Warum teilt man durch ${m("k!")}? Weil beim k-maligen Ableiten von ${m("(x − x<sub>0</sub>)<sup>k</sup>")} genau der Faktor ${m("k!")} herunterfällt und sich wegkürzt!</li>
            </ul>
            <table class="explain-table">
              <thead><tr><th>Funktion ${m("f(x)")}</th><th>Taylor-Reihe um ${m("x<sub>0</sub> = 0")}</th><th>Radius ${m("R")}</th></tr></thead>
              <tbody>
                <tr><td>${m("e<sup>x</sup>")}</td><td>${m("1 + x + " + frac("x<sup>2</sup>", "2!") + " + " + frac("x<sup>3</sup>", "3!") + " + …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("sin(x)")}</td><td>${m("x − " + frac("x<sup>3</sup>", "3!") + " + " + frac("x<sup>5</sup>", "5!") + " − …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("cos(x)")}</td><td>${m("1 − " + frac("x<sup>2</sup>", "2!") + " + " + frac("x<sup>4</sup>", "4!") + " − …")}</td><td>${m("∞")}</td></tr>
                <tr><td>${m("ln(1 + x)")}</td><td>${m("x − " + frac("x<sup>2</sup>", "2") + " + " + frac("x<sup>3</sup>", "3") + " − " + frac("x<sup>4</sup>", "4") + " + …")}</td><td>${m("1")}</td></tr>
                <tr><td>${m(frac("1", "1 + x<sup>2</sup>"))}</td><td>${m("1 − x<sup>2</sup> + x<sup>4</sup> − x<sup>6</sup> + …")}</td><td>${m("1")}</td></tr>
              </tbody>
            </table>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: sin(1) im Kopf auf 4 Stellen!",
          html: `
            ${example(
              "Beispiel: Taylor-Polynom T₅(x) für f(x) = sin(x) um x₀ = 0",
              `
                <p><strong>1. Ableitungen an ${m("x<sub>0</sub> = 0")} (Zyklus sin → cos → −sin → −cos):</strong></p>
                <p>${m("f(0) = 0")}, &nbsp; ${m("f′(0) = 1")}, &nbsp; ${m("f″(0) = 0")}, &nbsp; ${m("f‴(0) = −1")}, &nbsp; ${m("f<sup>(4)</sup>(0) = 0")}, &nbsp; ${m("f<sup>(5)</sup>(0) = +1")}.</p>
                <p><strong>2. Einsetzen (${m("3! = 6")}, ${m("5! = 120")}):</strong></p>
                ${block(`<span>T<sub>5</sub>(x) = x − ${frac("x<sup>3</sup>", "6")} + ${frac("x<sup>5</sup>", "120")}</span>`)}
                <p><strong>3. Probe am Prüfpunkt ${m("x = 1")} (im Modul direkt nachprüfbar!):</strong></p>
                ${block(
                  `<span>T<sub>5</sub>(1) = 1 − ${frac("1", "6")} + ${frac("1", "120")} = ${frac("101", "120")} ≈ <strong>0,84167</strong></span>`,
                  `<span>Exakt: &nbsp; sin(1) ≈ <strong>0,84147</strong> &nbsp;⇒&nbsp; Fehler nur 0,0002 mit 3 simplen Brüchen!</span>`
                )}
              `
            )}
          `
        },
        {
          title: "Paradoxien & Aha-Effekte (Euler & unendliche Glätte)",
          html: `
            ${merksatz("Beweis der Eulerschen Formel in 2 Zeilen!", `Setzt man ${m("i·x")} in die Taylor-Reihe von ${m("e<sup>x</sup>")} ein und nutzt ${m("i<sup>2</sup> = −1, i<sup>3</sup> = −i, i<sup>4</sup> = +1")}, spaltet sich die Reihe exakt in die geraden (reellen) Terme von ${m("cos(x)")} und die ungeraden (imaginären) Terme von ${m("i·sin(x)")} auf: <strong>${m("e<sup>ix</sup> = cos(x) + i·sin(x)")}</strong>!`)}
            ${warn(
              "Achtung Uni-Falle: Glatt heißt nicht immer analytisch!",
              `Die Funktion ${m("f(x) = e<sup>−1/x²</sup>")} (mit ${m("f(0) = 0")}) ist unendlich oft differenzierbar, aber <em>alle</em> ihre Ableitungen bei ${m("x = 0")} sind 0! Ihre Taylor-Reihe ist identisch 0 und trifft die Funktion nirgends außer in 0!`
            )}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Physik-Pendel (Kleinwinkelnäherung):</strong> Für kleine Winkel ersetzt man ${m("sin(φ)")} durch die Tangente ${m("T<sub>1</sub>(φ) = φ")} — nur so lässt sich die Pendelformel ${m("T = 2π" + sqrtOp("l/g"))} herleiten!</li>
              <li><strong>Relativitätstheorie:</strong> Einsteins Formel ${m("E = m c<sup>2</sup> / " + sqrtOp("1 − v<sup>2</sup>/c<sup>2</sup>"))} liefert als Taylor-Polynom 2. Grades um ${m("v = 0")} genau ${m("E ≈ m c<sup>2</sup> + " + frac("1", "2") + "m v<sup>2</sup>")} — die klassische Bewegungsenergie aus der Schule!</li>
              <li><strong>Computerspiele &amp; Taschenrechner:</strong> Nutzen Polynom-Approximationen (Taylor / Chebyshev / CORDIC), um Millionen Sinus- und Wurzelwerte pro Sekunde zu berechnen.</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Fehler-Jagd!",
              `Stelle bei <strong>eˣ</strong> den gelben Prüfpunkt auf ${m("x = 2")} und ${m("x<sub>0</sub> = 0")}. Welchen kleinsten Grad ${m("n")} brauchst du, damit der Fehler unter ${m("0,01")} sinkt? Und wie wenige Schritte brauchst du, wenn du ${m("x<sub>0</sub>")} auf ${m("1,5")} verschiebst?`
            )}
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
      phase: "Über den Tellerrand · Dynamische Systeme (Uni) · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Wenn perfekte Regeln unvorhersagbar werden",
          html: `
            <p>In der Schul-Analysis lösen wir einzelne Differentialgleichungen wie ${m("f′ = k·f")} (exponentielles oder logistisches Wachstum) — die Zukunft verläuft dort ordentlich und vorhersagbar. Als der Meteorologe <strong>Edward Lorenz</strong> 1963 nur <strong>drei</strong> einfache Gleichungen für Wetterströmungen koppelte, machte er eine schockierende Entdeckung: <strong>Deterministisches Chaos!</strong></p>
            <table class="explain-table">
              <thead><tr><th>Schul-Analysis (1D-DGL)</th><th>Uni-Math (Gekoppelte DGL-Systeme)</th></tr></thead>
              <tbody>
                <tr><td>1 Größe ${m("y(t)")} (Bestand)</td><td>Zustandsvektor ${m("(x(t), y(t), z(t))")} im <strong>Phasenraum</strong></td></tr>
                <tr><td>Stabile Sättigungsgrenze ${m("S")}</td><td><strong>Seltsamer Attraktor</strong> oder <strong>Grenzzyklus</strong></td></tr>
                <tr><td>Kleine Änderung → kleiner Effekt</td><td><strong>Schmetterlingseffekt:</strong> Winziger Unterschied explodiert!</td></tr>
              </tbody>
            </table>
            ${merksatz("Chaos ist KEIN Zufall!", "In den Gleichungen steckt kein einziger Würfel! Trotzdem wächst eine mikroskopische Messungenauigkeit (hier Δ₀ = 0,002) exponentiell an — exakt wie ein Bleistift, der auf seiner Spitze balanciert.")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#38bdf8", label: "Leuchtendes 3D-Skelett (Attraktor)", desc: "Die Gesamtheit aller möglichen Zustände, auf die das System von allein zuläuft — beim Lorenz-System die berühmten zwei Schmetterlingsflügel, beim Aizawa-System ein gewirbelter 3D-Torus." },
              { dot: "#34d399", label: "Zwillingspunkt A (Smaragd) & B (Pink)", desc: "Beide starten im 3D-Modus nahezu am selben Ort (Abstand Δ₀ = 0,002) — beobachte live, wie lange sie zusammenbleiben und wann sie auseinanderreißen!" },
              { dot: "#fbbf24", label: "Kennzahl „Verstärkung Δ / Δ₀“ (rechts)", desc: "Zeigt live, wie viele tausend Mal größer der Abstand geworden ist als beim Start!" },
              { dot: "#a78bfa", label: "2D-Vektorfeld & μ-Regler (Hopf-Modus)", desc: "Jeder Pfeil zeigt die Strömungsrichtung im Phasenraum. Per Pinch ins Feld setzt du neue Test-Partikel aus; der Regler μ steuert den Kipppunkt!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Erkunde den Übergang von Ordnung zu Chaos live in der Simulation:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Der Schmetterlingseffekt in Echtzeit",
              `Bleibe im Modus <strong>Lorenz (3D-Chaos)</strong>, tippe im Dock auf <strong>Neu (Δ₀)</strong> und zähle laut mit, während du die beiden Zwillingspunkte (Grün &amp; Pink) und den Wert <em>Verstärkung Δ / Δ₀</em> beobachtest.`,
              `Warum fliegen beide Punkte erst sekundenlang scheinbar deckungsgleich — und trennen sich dann plötzlich auf verschiedene Flügel?`,
              `Das Wachstum des Fehlers ist <strong>exponentiell</strong> (${m("Δ(t) ≈ Δ<sub>0</sub>·e<sup>λt</sup>")})! Solange ${m("Δ(t)")} noch winzig ist (0,002 → 0,01 → 0,05), sieht man mit bloßem Auge kaum einen Unterschied — doch sobald sie das nächste Mal nahe am Sattelpunkt zwischen beiden Flügeln ankommen, biegt A links und B rechts ab!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Einen Herzschlag anschalten (Hopf-Bifurkation)",
              `Schalte im Dock auf <strong>Hopf-Bifurkation (2D)</strong>. Stelle zuerst ${m("μ = −0,4")} ein und setze per Pinch/Tipp mehrere Partikel ins Feld. Ziehe danach ${m("μ")} langsam über <strong>${m("0")}</strong> ins Positive (z.B. ${m("μ = +0,6")}) und setze Partikel einmal ganz nah am Zentrum und einmal ganz außen ab!`,
              `Was ändert sich schlagartig beim Überschreiten von ${m("μ = 0")} — und wo landen alle Partikel am Ende?`,
              `Bei ${m("μ ≤ 0")} ist der Ursprung eine <strong>stabile Senke</strong> — jede Bewegung stirbt ab. Sobald ${m("μ &gt; 0")} wird, kippt der Ursprung um (wird abstoßend!) und gebiert einen leuchtenden grünen <strong>Grenzzyklus</strong> mit Radius ${m("r = " + sqrtOp("μ"))}! Sowohl innere als auch äußere Partikel werden magnetisch auf diesen Takt gezogen!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Unendliche Bahn in endlichem Raum (Aizawa)",
              `Wechsle auf <strong>Aizawa (3D-Torus)</strong> und drehe das 3D-Gebilde per 1× Pinch so, dass du einmal von der Seite (Apfel/Pilz-Form) und einmal exakt von oben in den inneren Wirbelkanal schaust.`,
              `Die Bahn bleibt für immer in einer kleinen 3D-Kugel gefangen — warum kreuzt sie sich trotzdem niemals selbst und wiederholt sich nie?`,
              `Würde sich eine Bahn in einem deterministischen System an einem Punkt selbst schneiden, müsste sie ab dort für immer exakt dieselbe Schleife wiederholen (periodisch, kein Chaos!). Um das zu verhindern, faltet und streckt der Attraktor die Bahnen unendlich fein wie Blätterteig — deshalb hat ein seltsamer Attraktor eine <strong>gebrochene (fraktale) Dimension</strong> (beim Lorenz-Attraktor ca. 2,06)!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Lorenz-System (1963 · Atmosphären-Konvektion)</div>
            ${block(
              `<span>x′ = σ(y − x), &nbsp;&nbsp; y′ = x(ρ − z) − y, &nbsp;&nbsp; z′ = xy − βz</span>`,
              `<span>Standard-Parameter: &nbsp; σ = 10, &nbsp; ρ = 28, &nbsp; β = ${frac("8", "3")}</span>`
            )}
            <div class="explain-subhead">Lyapunov-Exponent ${m("λ")} (Maß für Chaos)</div>
            ${block(
              `<span>Δ(t) ≈ Δ<sub>0</sub> · e<sup>λ·t</sup> &nbsp;&nbsp;⇒&nbsp;&nbsp; λ &gt; 0 bedeutet Chaos! (beim Lorenz-System λ ≈ 0,906)</span>`
            )}
            <div class="explain-subhead">Hopf-Bifurkation (2D-Normalform)</div>
            ${block(
              `<span>x′ = μx − y − x(x<sup>2</sup> + y<sup>2</sup>), &nbsp;&nbsp; y′ = x + μy − y(x<sup>2</sup> + y<sup>2</sup>)</span>`,
              `<span>In Polarkoordinaten: &nbsp; <strong>r′ = r · (μ − r<sup>2</sup>)</strong>, &nbsp;&nbsp; φ′ = 1</span>`
            )}
            <ul class="explain-list">
              <li><strong>Phasenraum:</strong> Kein normaler Funktionsgraph ${m("(t | y)")}, sondern eine 3D-Zustandskarte ${m("(x | y | z)")}, durch die das System im Laufe der Zeit fliegt.</li>
              <li><strong>Bifurkation („Verzweigung“):</strong> Ein kritischer Parameterwert (hier ${m("μ = 0")}), bei dem das System schlagartig sein qualitatives Verhalten wechselt.</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Warum entsteht bei μ > 0 ein Kreis?",
          html: `
            ${example(
              "Vorzeichen-Analyse von r′ = r · (μ − r²) (reine Schul-Algebra!)",
              `
                <p>Da ${m("φ′ = 1")} ist, dreht sich jeder Punkt konstant gegen den Uhrzeigersinn. Für den Abstand ${m("r ≥ 0")} gilt ${m("r′ = r · (μ − r<sup>2</sup>)")}:</p>
                <ul class="explain-list">
                  <li><strong>Fall 1 (${m("μ ≤ 0")}):</strong> Für alle ${m("r &gt; 0")} ist ${m("μ − r<sup>2</sup> &lt; 0 ⇒ r′ &lt; 0")} → der Radius schrumpft immer auf 0 (<strong>Spiralsenke</strong>)!</li>
                  <li><strong>Fall 2 (${m("μ &gt; 0")}):</strong> Nullstellen von ${m("r′ = 0")} sind ${m("r = 0")} und <strong>${m("r* = " + sqrtOp("μ"))}</strong>!
                    <br>• Innen (${m("0 &lt; r &lt; " + sqrtOp("μ"))}): ${m("r′ &gt; 0")} → Spirale dehnt sich <em>nach außen</em> zum Kreis!
                    <br>• Außen (${m("r &gt; " + sqrtOp("μ"))}): ${m("r′ &lt; 0")} → Spirale zieht sich <em>nach innen</em> zum Kreis!</li>
                </ul>
                <p><strong>Probe im Modul:</strong> Stelle ${m("μ = 1,00")} ein → der grüne Grenzzyklus hat exakt Radius ${m("r = " + sqrtOp("1") + " = 1,00")}!</p>
              `
            )}
          `
        },
        {
          title: "Paradoxien & typische Irrtümer",
          html: `
            ${warn(
              "Irrtum: „Wenn Wetter chaotisch ist, kann man auch das Klima nicht vorhersagen!“",
              `Genau das Gegenteil zeigt unser 3D-Lorenz-Modell! Du kannst nach 15 Sekunden zwar nicht mehr sagen, <em>wo genau</em> auf dem Schmetterling Punkt A gerade ist (= <strong>Wetter</strong>). Aber du weißt mit 100 % Sicherheit, dass er auf dem Schmetterling bleibt, welche Durchschnittswerte und Extrembereiche vorkommen (= <strong>Klima / Statistik des Attraktors</strong>)!`
            )}
            ${merksatz("Warum braucht Chaos mindestens 3 Dimensionen?", "In einer glatten 2D-Ebene können sich Bahnen nicht überkreuzen, ohne sich zu treffen (Satz von Poincaré-Bendixson). Erst in 3D gibt es genug Platz zum Strecken und Falten ohne Kreuzung!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Wettervorhersage:</strong> Darum rechnen Wetterdienste heute <em>Ensemble-Prognosen</em> (50 leicht variierte Startwerte gleichzeitig — wie unsere Zwillingspunkte A &amp; B!), um die Regenwahrscheinlichkeit abzuschätzen.</li>
              <li><strong>Biologie &amp; Medizin:</strong> Herzschrittmacher-Zellen, Nervenimpulse und Räuber-Beute-Zyklen entstehen über Hopf-Bifurkationen; gefährliches Herzkammerflimmern ist ein Übergang ins Chaos!</li>
              <li><strong>Ingenieurwesen:</strong> Das gefürchtete Flattern von Flugzeugtragflächen oder Hängebrücken (Tacoma-Brücke) entsteht, wenn Windgeschwindigkeit einen Hopf-Kipppunkt überschreitet.</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Vorhersage-Horizont stoppen",
              `Drücke im Lorenz-Modus dreimal hintereinander auf <strong>Neu (Δ₀)</strong> und vergleiche, ob die Verstärkung schneller wächst als beim <strong>Aizawa-Torus</strong> — welches der beiden 3D-Systeme hat wohl den größeren Lyapunov-Exponenten ${m("λ")}?`
            )}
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
      phase: "Über den Tellerrand II · Komplexe Analysis · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Zahlen verlassen die Gerade!",
          html: `
            <p>In der Schule leben alle Zahlen auf einer eindimensionalen Zahlengeraden — und Gleichungen wie ${m("x<sup>2</sup> + 1 = 0")} heißen schlicht „unlösbar“. Führt man die imaginäre Einheit ${m("i")} mit <strong>${m("i<sup>2</sup> = −1")}</strong> als zweite Achse nach oben/unten ein, wird aus der Gerade die <strong>Gaußsche Zahlenebene ${m("ℂ")}</strong>: Jede komplexe Zahl ${m("z = a + b·i")} ist ein Punkt (oder Pfeil) im 2D-Raum!</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Mathematik (${m("ℝ")})</th><th>Uni-Math (${m("ℂ")})</th></tr></thead>
              <tbody>
                <tr><td>Zahlen auf einer Linie</td><td>Punkte ${m("z = a + b·i = r·e<sup>iφ</sup>")} in der 2D-Ebene</td></tr>
                <tr><td>Multiplizieren = Strecken / Spiegeln</td><td><strong>Drehstreckung:</strong> Radien ×, Winkel +!</td></tr>
                <tr><td>${m("x<sup>5</sup> = 1")} hat nur 1 Lösung (${m("x = 1")})</td><td>Genau <strong>5 Lösungen</strong> als reguläres Fünfeck!</td></tr>
                <tr><td>Einfache Parabel ${m("x<sup>2</sup> + c")}</td><td>Unendlich detaillierte <strong>Mandelbrot- &amp; Julia-Fraktale</strong></td></tr>
              </tbody>
            </table>
            ${merksatz("Das Geheimnis von i", "Geometrisch ist die Multiplikation mit i nichts Mystisches — sie ist einfach eine <strong>90°-Drehung gegen den Uhrzeigersinn</strong>! Zweimal um 90° drehen ergibt 180° (= Mal −1), genau deshalb gilt i² = −1!")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#34d399", label: "Grüner Einheitskreis (|z| = 1)", desc: "Die magische Grenze im Modus Potenzspirale! Ziehe den blauen Punkt z nah heran — er rastet magnetisch darauf ein." },
              { dot: "#38bdf8", label: "Blauer Griff z & bunte Potenzspirale", desc: "Die Linie verbindet z¹, z², z³, … bis zⁿ (Regler n unten). Verfolge, ob sie nach innen strudelt, kreist oder nach außen explodiert!" },
              { dot: "#fbbf24", label: "5. Wurzeln (gelbes Fünfeck) & Marker c", desc: "In Modus 1 zeigt das gelbe Fünfeck alle 5 Lösungen von w⁵ = z. In Modus 2 (Mandelbrot ↔ Julia) ziehst du den gelben Punkt c über die linke Karte!" },
              { dot: "#f472b6", label: "Split-Screen: Mandelbrot (links) ↔ Julia (rechts)", desc: "Links wählst du einen einzigen Parameter c (inkl. Orbit von 0). Rechts entsteht sofort das ganze Julia-Fraktal J_c für genau dieses c!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Gehe auf Entdeckungsreise in der komplexen Ebene — vermute erst selbst, dann prüfe per Pinch/Tipp:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Die 3 Schicksale der Potenzspirale",
              `Ziehe im Modus <strong>Potenzspirale &amp; Euler</strong> den blauen Punkt ${m("z")} erst leicht <em>innerhalb</em> des grünen Einheitskreises (${m("|z| ≈ 0,90")}), dann genau <em>auf</em> den Kreis (${m("|z| = 1,00")}) und dann knapp <em>außerhalb</em> (${m("|z| ≈ 1,10")}).`,
              `Warum trennt der grüne Kreis ${m("|z| = 1")} so messerscharf drei völlig verschiedene Welten?`,
              `Nach dem Satz von Moivre gilt <strong>${m("|z<sup>n</sup>| = r<sup>n</sup>")}</strong>! Ist ${m("r &lt; 1")}, schrumpft ${m("r<sup>n</sup> → 0")} (Spirale strudelt in den Ursprung). Ist ${m("r = 1")}, bleibt ${m("1<sup>n</sup> = 1")} (reine Rotation auf dem Kreis!). Ist ${m("r &gt; 1")}, explodiert ${m("r<sup>n</sup> → ∞")} nach außen!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Eulers berühmteste Gleichung & 5 Lösungen für eine Wurzel",
              `Tippe im Dock auf <strong>Euler e^(iπ)</strong> und schalte dann <strong>5. Wurzeln</strong> ein. Ziehe danach ${m("z")} im Kreis herum (oder drücke <strong>Drehen</strong>) und beobachte, wie schnell sich das gelbe Fünfeck mitdreht!`,
              `Drehst du ${m("z")} einmal um volle 360° herum — um wie viel Grad dreht sich das gelbe Fünfeck der 5. Wurzeln?`,
              `Um genau <strong>${m("360° / 5 = 72°")}</strong> — also exakt um eine Ecke weiter! Jede 5. Wurzel übernimmt den Platz ihres Nachbarn, und erst nach <em>fünf</em> vollen Umdrehungen kehrt jeder Punkt an seinen Startplatz zurück (das Phänomen der <em>Riemannschen Flächen</em>!).`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Die Explosion der Julia-Menge am Mandelbrot-Rand!",
              `Schalte auf <strong>Mandelbrot ↔ Julia</strong>. Ziehe den gelben Punkt ${m("c")} langsam aus dem schwarzen Inneren der Mandelbrot-Menge (links) heraus über den feinen farbigen Rand ins Helle — beobachte dabei gleichzeitig den Orbit (grün/rot) links UND das Julia-Fraktal rechts!`,
              `Was passiert exakt in dem Moment, in dem der Orbit links rot wird (flieht) — wie verändert sich das Fraktal rechts?`,
              `Das ist der berühmte <strong>Satz von Fatou &amp; Julia</strong>: Solange ${m("c ∈ 𝓜")} (Orbit bleibt gefangen), hängt die Julia-Menge rechts als <em>ein einziges</em> Stück zusammen. Sobald ${m("c")} die Mandelbrot-Grenze verlässt, zerbricht das ganze Fraktal augenblicklich in unendlich viele isolierte Staubkörner (<em>Cantor-Staub</em>)!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Polarform, Euler-Formel &amp; Satz von de Moivre</div>
            ${block(
              `<span>z = a + b·i = r · (cos φ + i·sin φ) = <strong>r · e<sup>i·φ</sup></strong> &nbsp;&nbsp;mit&nbsp; r = ${sqrtOp("a<sup>2</sup> + b<sup>2</sup>")}</span>`,
              `<span>z<sup>n</sup> = r<sup>n</sup> · e<sup>i·n·φ</sup> = r<sup>n</sup> · (cos(nφ) + i·sin(nφ))</span>`,
              `<span><strong>Eulersche Identität (φ = π):</strong> &nbsp;&nbsp; e<sup>i·π</sup> + 1 = 0</span>`
            )}
            <div class="explain-subhead">Mandelbrot- &amp; Julia-Iteration</div>
            ${block(
              `<span>z<sub>k+1</sub> = z<sub>k</sub><sup>2</sup> + c</span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("Re(z) = a")} &amp; ${m("Im(z) = b")}:</strong> Waagerechte (reelle) und senkrechte (imaginäre) Koordinate.</li>
              <li><strong>Betrag ${m("|z| = r")} &amp; Argument ${m("φ")}:</strong> Abstand zum Ursprung und Drehwinkel gegen die positive Re-Achse.</li>
              <li><strong>Unterschied ${m("𝓜")} vs. ${m("J<sub>c</sub>")}:</strong> Bei Mandelbrot ist der Start fest (${m("z<sub>0</sub> = 0")}) und man testet jedes ${m("c")}; bei Julia ist ${m("c")} fest und man testet jeden Startpunkt ${m("z<sub>0</sub>")}!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Potenzen & Mandelbrot-Check",
          html: `
            ${example(
              "Beispiel A: Warum ist (1 + i)⁸ = 16 — ganz ohne 8 Klammern?",
              `
                <p>Schreibe ${m("z = 1 + i")} in Polarform (Abstand und Winkel im rechtwinkligen Dreieck):</p>
                ${block(
                  `<span>r = ${sqrtOp("1<sup>2</sup> + 1<sup>2</sup>")} = ${sqrtOp("2")}, &nbsp;&nbsp; φ = 45° = ${frac("π", "4")}</span>`,
                  `<span>z<sup>8</sup> = (${sqrtOp("2")})<sup>8</sup> · e<sup>i · 8 · π/4</sup> = 2<sup>4</sup> · e<sup>i·2π</sup> = 16 · 1 = <strong>16</strong></span>`
                )}
              `
            )}
            ${example(
              "Beispiel B: Prüfe von Hand, ob c = i zur Mandelbrot-Menge gehört!",
              `
                <p>Start ${m("z<sub>0</sub> = 0")}, Regel ${m("z<sub>k+1</sub> = z<sub>k</sub><sup>2</sup> + i")}:</p>
                ${block(
                  `<span>z<sub>0</sub> = 0 &nbsp;→&nbsp; z<sub>1</sub> = i &nbsp;→&nbsp; z<sub>2</sub> = −1 + i &nbsp;→&nbsp; z<sub>3</sub> = −i &nbsp;→&nbsp; z<sub>4</sub> = −1 + i &nbsp;→&nbsp; …</span>`
                )}
                <p>Ab ${m("z<sub>2</sub>")} wiederholt sich der 2er-Zyklus ewig! Der Orbit bleibt gefangen ⇒ <strong>${m("c = i ∈ 𝓜")}</strong> (teste im Dock <em>Form: Dendrit</em>!). Prüfe als Kontrast ${m("c = 1")}: ${m("0 → 1 → 2 → 5 → 26 → ∞ ⇒ 1 ∉ 𝓜")}!</p>
              `
            )}
          `
        },
        {
          title: "Paradoxien & Aha-Effekte",
          html: `
            ${merksatz("Die schönste Formel der Mathematik", `In ${m("e<sup>iπ</sup> + 1 = 0")} verknüpft Euler die fünf Grundpfeiler der gesamten Mathematik — Analysis (${m("e")}), Geometrie (${m("π")}), Algebra (${m("i")}) und Arithmetik (${m("1, 0")}) — in einer einzigen Gleichung!`)}
            ${warn(
              "Unendliche Komplexität aus 4 Zeichen!",
              `Die ganze Mandelbrot-Menge entsteht aus der winzigen Formel ${m("z<sup>2</sup> + c")}. Dennoch ist ihr Rand so kompliziert, dass selbst bei milliardenfacher Vergrößerung immer neue Spiralen, Seepferdchen und Mini-Mandelbrot-Kopien auftauchen — die Grenze hat die <strong>fraktale Dimension 2</strong>!`
            )}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Elektrotechnik &amp; Wechselstrom:</strong> Spannung und Strom schwingen phasenverschoben — mit komplexen Zeigern ${m("r·e<sup>iωt</sup>")} werden komplizierte Sinus-Rechnungen zu simplen Multiplikationen!</li>
              <li><strong>Quantenphysik:</strong> Die Schrödinger-Gleichung enthält die Zahl ${m("i")} fundamental — ohne komplexe Zahlen lassen sich Atome, Laser und Halbleiter-Chips gar nicht beschreiben.</li>
              <li><strong>Computergrafik &amp; Antennenbau:</strong> Fraktale Geometrie erzeugt realistische Berge/Wolken in Filmen und kompakte Fraktal-Antennen in Smartphones.</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Finde den 3er-Zyklus!",
              `Tippe im Modus <em>Mandelbrot ↔ Julia</em> auf <strong>Form: Kaninchen</strong> (die große Beule ganz oben an der Mandelbrot-Kardioide) und zähle in der linken Karte die Ecken des grünen Orbits! Wie viele Punkte springt der Orbit im Kreis? Suche dann die linke Haupt-Kugel (bei ${m("c = −1")}) — welche Periodenzahl steckt dort?`
            )}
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
      phase: "Über den Tellerrand II · Differentialgeometrie · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Wenn unsere Intuition täuscht!",
          html: `
            <p>In der Schul-Analysis wirken Stetigkeit, Tangente und Krümmung ganz vertraut: Stetige Kurven haben höchstens mal einen Knick (wie ${m("|x|")}), und ${m("f″(x)")} zeigt die Krümmung an. Dieses Modul zeigt drei verblüffende Uni-Entdeckungen, die deine geometrische Intuition auf das nächste Level heben:</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Vorstellung (Jg. 11/12)</th><th>Uni-Math (Tieferer Blick)</th></tr></thead>
              <tbody>
                <tr><td>Knick nur an einzelnen Punkten (${m("|x|")})</td><td><strong>Weierstraß-Monster:</strong> Knicke an <em>jedem einzelnen</em> Punkt!</td></tr>
                <tr><td>„Krümmung ≈ ${m("f″(x)")}“</td><td><strong>Schmiegkreis:</strong> Exakte Krümmung ${m("κ")} hängt auch von ${m("f′")} ab!</td></tr>
                <tr><td>Kurve aus Funktionsgleichung ${m("y=f(x)")}</td><td><strong>Einhüllende (Kaustik):</strong> Gerade Lichtstrahlen formen ein leuchtendes Herz!</td></tr>
              </tbody>
            </table>
            ${merksatz("Das Lupen-Prinzip", "Differenzierbarkeit bedeutet anschaulich: Unter einer unendlich starken Lupe sieht jede glatte Kurve aus wie eine gerade Linie (ihre Tangente). Genau daran scheitert die Weierstraß-Kurve überall!")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#38bdf8", label: "Modus 1 links: Glatte Kurve + grüne Tangente", desc: "Steht im direkten Vergleich zur pinken Weierstraß-Kurve rechts — beide teilen sich exakt dieselbe Zoom-Stufe (1× bis 316×)!" },
              { dot: "#f472b6", label: "Modus 1 rechts: Weierstraß-Monster W(x)", desc: "Überlagerung von 14 immer feineren Kosinus-Wellen. Der Regler Rauheit a bestimmt, wie stark die Mini-Zacken hervorstechen." },
              { dot: "#34d399", label: "Modus 2: Schmiegkreis (grün / pink)", desc: "Der beste Kreis, der sich an f(x) im ziehbaren Punkt P anschmiegt! Grün = Linkskurve (f″ > 0), Pink = Rechtskurve (f″ < 0)." },
              { dot: "#fbbf24", label: "Modus 2 Evolute & Modus 3 Lichtstrahlen", desc: "In Modus 2 ist die gelbe gestrichelte Spur (Evolute) die Bahn aller Kreismittelpunkte M. In Modus 3 bündeln N gerade Lichtstrahlen eine leuchtende Kaustik!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Starte alle drei Untermodi und stelle deine Vermutungen auf die Probe:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Die 250×-Lupen-Probe",
              `Bleibe im Modus <strong>Lupe: Weierstraß</strong> und tippe nacheinander auf <strong>1×</strong>, <strong>30×</strong> und <strong>250×</strong> (oder zoome per 2-Hand-Pinch!). Vergleiche das linke und das rechte Fenster.`,
              `Warum verschwindet links jede Krümmung, während rechts bei 250× genauso viele Zacken zu sehen sind wie bei 1×?`,
              `Bei einer differenzierbaren Kurve werden Abweichungen von der Tangente quadratisch kleiner (${m("∼ Δx<sup>2</sup>")}), sodass beim Zoomen nur die Gerade bleibt. Bei Weierstraß kommen mit jeder Zoom-Stufe neue Kosinus-Wellen der Frequenz ${m("5<sup>n</sup>")} ans Licht, deren Steilheit ${m("(a·5)<sup>n</sup> → ∞")} immer weiter wächst — <strong>Selbstähnlichkeit ohne Ende</strong>!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Der unendliche Sprung am Wendepunkt",
              `Schalte auf <strong>Schmiegkreis</strong>, wähle <em>Sinus-Welle</em> oder <em>Kubisch</em> und ziehe den Punkt ${m("P")} langsam durch den Ursprung ${m("x<sub>0</sub> = 0")} (oder drücke <strong>Fahren</strong>)! Beobachte dabei den gelben Mittelpunkt ${m("M")} und den Radius ${m("R")} im HUD!`,
              `Was passiert mit dem Schmiegkreis und seinem Radius ${m("R")}, wenn ${m("P")} exakt den Wendepunkt erreicht?`,
              `Am Wendepunkt gilt ${m("f″ = 0 ⇒ κ = 0")} — die Kurve ist für einen Augenblick schnurgerade! Ein „Kreis“, der gerade ist, hat den <strong>Radius ${m("R = ∞")}</strong>: Der Kreis bläht sich zur Tangente auf, der Mittelpunkt ${m("M")} flieht nach ${m("+∞")} und kommt auf der <strong>gegenüberliegenden Kurvenseite</strong> aus ${m("−∞")} wieder herein!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Warum bündelt eine runde Kaffeetasse das Licht falsch?",
              `Wechsle auf <strong>Licht-Kaustik</strong>. Vergleiche die <em>Kaffeetasse (Kreisspiegel)</em> mit dem <em>Parabel-Brennpunkt</em> (Button rechts im Dock) und ziehe die Strahlenzahl ${m("N")} auf 120! Drehe bei der Parabel auch einmal leicht den Lichtwinkel!`,
              `Warum treffen bei der Parabel alle senkrechten Strahlen denselben Punkt ${m("F")}, während der Kreisspiegel eine Herzspitze (Nephroide) bildet?`,
              `Nur die <strong>Parabel</strong> erfüllt die geometrische Brennpunkt-Eigenschaft für paralleles Licht (deshalb sind Satellitenschüsseln und Auto-Scheinwerfer Parabeln!). Ein runder Spiegel hat <em>sphärische Aberration</em>: Randstrahlen werden stärker abgelenkt als Mittelstrahlen — ihre Schnittpunkte formen die helle <strong>Kaustik-Kurve (Einhüllende)</strong>!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Weierstraß-Funktion (${m("0 &lt; a &lt; 1")}, hier ${m("b = 5")})</div>
            ${block(
              `<span>W(x) = ${sumOp("n = 0", "∞")} a<sup>n</sup> · cos(b<sup>n</sup> · π · x) &nbsp;&nbsp;(nirgends diff'bar sobald a·b ≥ 1!)</span>`
            )}
            <div class="explain-subhead">Exakte Krümmung ${m("κ")}, Radius ${m("R")} &amp; Evolute ${m("M")}</div>
            ${block(
              `<span>κ(x) = ${frac("f″(x)", "(1 + (f′(x))<sup>2</sup>)<sup>3/2</sup>")}, &nbsp;&nbsp;&nbsp; R(x) = ${frac("1", "|κ(x)|")}</span>`,
              `<span>Mittelpunkt: &nbsp; x<sub>M</sub> = x − ${frac("f′·(1+(f′)<sup>2</sup>)", "f″")}, &nbsp;&nbsp; y<sub>M</sub> = f(x) + ${frac("1+(f′)<sup>2</sup>", "f″")}</span>`
            )}
            <div class="explain-subhead">Einhüllende (Envelope) einer Geraden-Schar ${m("F(x, y, t) = 0")}</div>
            ${block(
              `<span>F(x, y, t) = 0 &nbsp;&nbsp;∧&nbsp;&nbsp; ${frac("∂F", "∂t")}(x, y, t) = 0</span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("κ")} („Kappa“):</strong> Echte geometrische Krümmung (Kehrwert des Kurvenradius — wie stark du am Lenkrad drehen musst!).</li>
              <li><strong>Evolute:</strong> Die Menge aller Schmiegkreis-Mittelpunkte — sie ist gleichzeitig die Einhüllende aller Kurven-Normalen!</li>
              <li><strong>Cusp (Spitze):</strong> Die extrem helle Spitze der Kaustik — dort treffen benachbarte Lichtstrahlen fast parallel aufeinander.</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Warum ist die Parabel außen flacher?",
          html: `
            ${example(
              "Schmiegkreis von f(x) = ½x² im Scheitel S(0|0) vs. bei x = 1",
              `
                <p>Hier gilt überall <strong>${m("f″(x) = 1")}</strong> (konstant!) — trotzdem ändert sich der Schmiegkreis gewaltig! Warum?</p>
                <ul class="explain-list">
                  <li><strong>Im Scheitel ${m("x = 0")}:</strong> ${m("f′(0) = 0 ⇒ κ(0) = " + frac("1", "(1 + 0)<sup>3/2</sup>") + " = 1 ⇒ <strong>R = 1</strong>")}, Mittelpunkt ${m("M(0 | 1)")}.</li>
                  <li><strong>Bei ${m("x = 1")}:</strong> Die Kurve steigt mit ${m("f′(1) = 1")} ⇒ ${m("κ(1) = " + frac("1", "(1 + 1)<sup>3/2</sup>") + " = " + frac("1", "2" + sqrtOp("2")) + " ≈ 0,354 ⇒ <strong>R ≈ 2,83</strong>")}!</li>
                </ul>
                <p><strong>Prüfe es im Modul:</strong> Wähle in <em>Schmiegkreis</em> die Parabel und ziehe ${m("P")} vom Scheitel nach außen — obwohl ${m("f″")} gleich bleibt, wächst der Kreis immer weiter an!</p>
              `
            )}
          `
        },
        {
          title: "Paradoxien & typische Irrtümer",
          html: `
            ${warn(
              "Irrtum: „Konstante 2. Ableitung f″ = const bedeutet konstante Krümmung!“",
              `Das Parabel-Beispiel widerlegt diesen häufigen Schul-Mythos sofort! Nur ein <strong>Kreis</strong> hat konstante Krümmung ${m("κ")}. Bei einer Parabel macht der Faktor ${m("(1 + (f′)<sup>2</sup>)<sup>3/2</sup>")} im Nenner die Flügel außen immer flacher!`
            )}
            ${merksatz("Monster wurden zur Realität!", "1872 nannte Henri Poincaré die Weierstraß-Kurve ein ‚abscheuliches Monster ohne Nutzen‘. Heute weiß man: Aktienkurse, Küstenlinien, Blitze und die Brownsche Bewegung von Molekülen sind genau solche überall stetigen, nirgends differenzierbaren Pfade!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Autobahnen &amp; Achterbahnen:</strong> Die Fliehkraft in einer Kurve ist proportional zu ${m("κ = 1/R")}. Damit du bei der Einfahrt nicht ruckartig zur Seite fliegst, bauen Ingenieure Übergangskurven (<em>Klothoiden</em>), bei denen ${m("κ")} linear von 0 anwächst!</li>
              <li><strong>Regenbogen &amp; Schwimmbad-Muster:</strong> Auch der Regenbogen am Himmel und die hellen tanzenden Lichtnetze am Boden eines Pools sind optische <strong>Kaustiken</strong> (Einhüllende gebrochener Lichtstrahlen)!</li>
              <li><strong>Finanzmathematik:</strong> Weil Börsenkurse wie Weierstraß-Funktionen nirgends differenzierbar sind, braucht man dafür eine ganz eigene Ableitungstheorie (<em>Stochastische Analysis / Itō-Kalkül</em>).</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Die „Verwandel-Grenze“ bei Weierstraß",
              `Ziehe im Modus <em>Lupe: Weierstraß</em> bei <strong>30× Zoom</strong> den Regler <strong>Rauheit a</strong> langsam herunter bis auf ${m("0,25")} — ab wann wird die Kurve plötzlich sichtbar glatter? Vergleiche dabei den Wert ${m("a · b")} im HUD mit der Grenze ${m("1")}!`
            )}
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
      phase: "Über den Tellerrand II · Höhere Integration · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Volumen berechnen — exakt oder mit Zufall!",
          html: `
            <p>In der Schule misst das Integral ${m("∫ f(x) dx")} die <strong>Fläche</strong> unter einer 2D-Kurve, indem man schmale Rechteck-Streifen aufsummiert. Doch wie berechnet man das <strong>Volumen</strong> unter einem 3D-Gebirge — oder die Fläche einer verrückten Figur (wie eines Herzens), für die niemand eine Stammfunktion kennt?</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Analysis (1D)</th><th>Uni-Math (2D / Stochastik)</th></tr></thead>
              <tbody>
                <tr><td>Rechteckstreifen Breite ${m("Δx")}</td><td><strong>3D-Quadersäulen</strong> mit Boden ${m("Δx · Δy")}</td></tr>
                <tr><td>1 Integral ${m("∫ f(x) dx")}</td><td><strong>Satz von Fubini:</strong> 2 verschachtelte Integrale!</td></tr>
                <tr><td>Exakte Stammfunktion ${m("F(x)")}</td><td><strong>Monte-Carlo:</strong> Zufallstropfen statt Stammfunktion!</td></tr>
              </tbody>
            </table>
            ${merksatz("Das Brotscheiben-Prinzip (Fubini)", "Schneide ein 3D-Brot bei jeder Stelle x₀ in dünne Scheiben! Kennst du die 2D-Fläche A(x₀) jeder einzelnen Scheibe, musst du nur alle Scheiben längs x aufsummieren — schon hast du das 3D-Volumen mit reinem Schulwissen!")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#38bdf8", label: "3D-Säulengebirge (Modus 1 · Säulen)", desc: "N × N farbige Quader unter der 3D-Fläche z = f(x,y) (blau = niedrig, gelb = hoch). 1× Pinch dreht frei, 2× Pinch zoomt; der Regler unten verfeinert N." },
              { dot: "#fbbf24", label: "Gelbe Fubini-Schnittscheibe (Modus 1 · Schnittscheibe)", desc: "Zeigt die 2D-Querschnittsfläche A(x₀) = ∫ f(x₀, y) dy bei festem x₀ — mit „Scan x₀“ wandert sie automatisch durch das ganze Volumen!" },
              { dot: "#34d399", label: "Grüne Treffer vs. rote Fehlschläge (Modus 2 links)", desc: "Zufällige Regentropfen fallen gleichmäßig auf das Rechteck. Das Verhältnis Treffer/Gesamt verrät die unbekannte Fläche!" },
              { dot: "#818cf8", label: "Konvergenzgraph & gelber Trichter (Modus 2 rechts)", desc: "Zeigt, wie die blaue Schätzlinie bei wachsendem N immer enger in den gelben 1/√N-Trichter rund um die grüne exakte Linie einläuft!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Entdecke die Geheimnisse von 3D-Volumen und Zufalls-Integration direkt im Modul:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Vom groben Klötzchen-Berg zum glatten Volumen",
              `Bleibe im Modus <strong>3D-Fubini</strong> auf <em>2D-Gauß-Glocke</em>. Ziehe den Regler <strong>Quader-Raster N × N</strong> von ${m("3×3")} schrittweise hoch auf ${m("14×14")} und beobachte die <em>Rel. Abweichung</em> im HUD rechts!`,
              `Bei ${m("3×3")} sind es 9 Quader, bei ${m("14×14")} schon 196 Quader — wie stark sinkt der Fehler und warum wird die Mittelpunkts-Quadersumme so schnell genau?`,
              `Der Fehler fällt von mehreren Prozent auf <strong>unter 0,3 %</strong>! Weil jeder Quader die Höhe exakt in der <em>Mitte</em> seines Bodenquadrats abliest, gleichen sich zu hohe und zu niedrige Ecken gegenseitig fast aus — die 2D-Mittelpunktsregel konvergiert quadratisch (${m("∼ 1/N<sup>2</sup>")})!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Die Gauß-Glocke in Scheiben schneiden (Fubini)",
              `Tippe im Dock auf <strong>Schnittscheibe</strong> und dann auf <strong>Scan x₀</strong>. Beobachte die gelbe Fläche ${m("A(x<sub>0</sub>)")} beim Durchfahren der <em>2D-Gauß-Glocke</em> und vergleiche danach mit dem <em>Wellen-Gebirge</em>!`,
              `An welcher Stelle ${m("x<sub>0</sub>")} ist die Scheibenfläche ${m("A(x<sub>0</sub>)")} bei der Gauß-Glocke am größten — und welche bekannte Kurve bildet der obere Rand jeder einzelnen Scheibe?`,
              `Genau bei ${m("x<sub>0</sub> = 0")} ist die Scheibe maximal! Und ihr oberer Rand ist wieder eine <strong>1D-Gauß-Glockenkurve</strong> ${m("c · e<sup>−0,55 y²</sup>")}! Genau diese Zerlegbarkeit ${m("e<sup>−(x²+y²)</sup> = e<sup>−x²</sup>·e<sup>−y²</sup>")} nutzt man an der Uni, um das legendäre Gauß-Integral ${m("∫ e<sup>−x²</sup> dx = " + sqrtOp("π"))} zu beweisen!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Die 100×-Regel des Zufalls (Monte-Carlo)",
              `Schalte auf <strong>Monte-Carlo-Regen</strong>, wähle <em>π (Viertelkreis)</em> und schaue dir rechts den gelben Trichter an. Klicke erst bei ${m("N ≈ 200")}, dann drücke mehrfach <strong>+500</strong> bis ${m("N ≈ 5000")} und lies jeweils den <em>Fehler |Δ|</em> ab.`,
              `Warum wird der gelbe Trichter rechts am Anfang rasend schnell enger — und danach immer langsamer? Wie viele Tropfen bräuchte man für 10× höhere Genauigkeit?`,
              `Der Zufallsfehler schrumpft nur wie <strong>${m("1 / " + sqrtOp("N"))}</strong>! Um den Fehler zu <em>halbieren</em>, braucht man ${m("4×")} so viele Tropfen — für <strong>10×</strong> höhere Genauigkeit (eine weitere Nachkommastelle von ${m("π")}) braucht man <strong>100× so viele Tropfen</strong>!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Doppelintegral &amp; Satz von Fubini</div>
            ${block(
              `<span>V = ${intOp("", "")}${intOp("R", "")} f(x, y) dx dy = ${intOp("a", "b")} [ ${intOp("c", "d")} f(x, y) dy ] dx = ${intOp("c", "d")} [ ${intOp("a", "b")} f(x, y) dx ] dy</span>`
            )}
            <div class="explain-subhead">Der berühmte 2D-Trick für das Gauß-Integral (Normalverteilung!)</div>
            ${block(
              `<span>I = ${intOp("−∞", "∞")} e<sup>−x²</sup> dx &nbsp;⇒&nbsp; I<sup>2</sup> = ${intOp("", "")}${intOp("ℝ²", "")} e<sup>−(x²+y²)</sup> dx dy = π &nbsp;⇒&nbsp; <strong>I = ${sqrtOp("π")}</strong></span>`
            )}
            <div class="explain-subhead">Monte-Carlo-Schätzer</div>
            ${block(
              `<span>Â<sub>N</sub> = A<sub>Box</sub> · ${frac("Treffer k", "Tropfen N")}, &nbsp;&nbsp;&nbsp; typischer Fehler: &nbsp; Δ ≈ ${frac("σ", sqrtOp("N"))}</span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("∬<sub>R</sub>")}:</strong> Doppelintegral über die Grundfläche ${m("R")} — das 2D-Geschwisterchen von ${m("∫<sub>a</sub><sup>b</sup>")}.</li>
              <li><strong>Fubinis Kern-Aussage:</strong> Du darfst die Integrationsreihenfolge (erst ${m("y")}, dann ${m("x")} — oder umgekehrt!) bei stetigen Funktionen beliebig vertauschen!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Ein Doppelintegral per Hand in 2 Schritten",
          html: `
            ${example(
              "Volumen unter f(x, y) = 2 − ½x² über dem Rechteck [0, 2] × [0, 3]",
              `
                <p>Wir rechnen einfach zwei gewöhnliche Schul-Integrale nacheinander:</p>
                ${block(
                  `<span>1. Innen nach y (x ist eine feste Zahl!): &nbsp; A(x) = ${intOp("0", "3")} (2 − ${frac("1", "2")}x<sup>2</sup>) dy = ${evalBar("(2 − ½x²) · y", "0", "3")} = 6 − ${frac("3", "2")}x<sup>2</sup></span>`,
                  `<span>2. Außen nach x (Scheiben summieren): &nbsp; V = ${intOp("0", "2")} (6 − ${frac("3", "2")}x<sup>2</sup>) dx = ${evalBar("6x − ½x³", "0", "2")} = 12 − 4 = <strong>8 VE</strong></span>`
                )}
              `
            )}
          `
        },
        {
          title: "Paradoxien & Der „Fluch der Dimension“",
          html: `
            <p>Wenn Monte-Carlo so langsam konvergiert (${m("1/" + sqrtOp("N"))}), warum ist es in Forschung und Technik unverzichtbar? Vergleiche ein klassisches Gitter (nur 10 Schritte pro Achse) mit Monte-Carlo:</p>
            <table class="explain-table">
              <thead><tr><th>Dimension ${m("d")}</th><th>Gitter-Quader (${m("10<sup>d</sup>")})</th><th>Monte-Carlo (10.000 Punkte)</th></tr></thead>
              <tbody>
                <tr><td>1D (Schule)</td><td>10 Rechtecke (haushoch überlegen!)</td><td>10.000 Punkte (träge)</td></tr>
                <tr><td>2D (Fubini)</td><td>100 Quader (sehr genau)</td><td>10.000 Punkte</td></tr>
                <tr><td><strong>20D (KI / Physik / Finanzen)</strong></td><td><strong>${m("10<sup>20</sup>")} Quader — selbst 1 Mio. Jahre zu lang!</strong></td><td><strong>Immer noch 10.000 Punkte!</strong></td></tr>
              </tbody>
            </table>
            ${merksatz("Dimensionsegal!", "Die Konvergenzrate 1/√N von Monte-Carlo ist <strong>völlig unabhängig von der Dimension d</strong> — genau das bricht den Fluch der Dimension!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Hollywood &amp; Games (Raytracing / Path-Tracing):</strong> Fotorealistische Beleuchtung in Pixar-Filmen ist ein riesiges mehrdimensionales Licht-Integral — Grafikkarten lösen es per Monte-Carlo mit tausenden Zufalls-Lichtstrahlen pro Pixel!</li>
              <li><strong>Quantenphysik &amp; Teilchenbeschleuniger (CERN):</strong> Berechnen Kollisionswahrscheinlichkeiten über hochdimensionale Monte-Carlo-Simulationen.</li>
              <li><strong>KI-Brettspiele (AlphaGo):</strong> <em>Monte-Carlo Tree Search</em> spielt tausende Zufallspartien durch, um die besten Züge zu bewerten!</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Herz-Fläche ohne Stammfunktion",
              `Wähle in <em>Monte-Carlo-Regen</em> das Ziel <strong>Herz-Fläche</strong> (die Gleichung ${m("(x²+y²−1)³ ≤ x²y³")} lässt sich kaum elementar integrieren!). Schätze allein über Zufallstropfen (mehrfach <strong>+500</strong>) die Fläche auf 2 Nachkommastellen genau!`
            )}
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
      phase: "Über den Tellerrand II · Numerik & Fraktale · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Wenn keine pq-Formel mehr hilft!",
          html: `
            <p>Für quadratische Gleichungen gibt es die pq-Formel — aber für Gleichungen wie ${m("x<sup>5</sup> − x − 1 = 0")} oder ${m("cos(x) = x")} lässt sich <strong>beweisen</strong>, dass gar keine allgemeine Lösungsformel mit Wurzeln existiert! Wie lösen Taschenrechner und Computer solche Gleichungen dennoch blitzschnell auf 15 Stellen genau?</p>
            <table class="explain-table">
              <thead><tr><th>Schul-Analysis (Jg. 11)</th><th>Uni-Math (Numerik &amp; Fixpunktsätze)</th></tr></thead>
              <tbody>
                <tr><td>Tangente ${m("t(x)")} an einer Stelle ${m("x<sub>0</sub>")}</td><td><strong>Newton-Verfahren:</strong> Nullstelle der Tangente = neuer Startwert!</td></tr>
                <tr><td>Schnittpunkt ${m("g(x) = x")}</td><td><strong>Banach-Fixpunkt:</strong> Immer wieder ${m("g")} anwenden → Magnet-Effekt!</td></tr>
                <tr><td>Nullstellen auf der x-Achse</td><td><strong>Newton-Fraktal in ${m("ℂ")}:</strong> Welche Wurzel gewinnt für Startpunkt ${m("z<sub>0</sub>")}?</td></tr>
              </tbody>
            </table>
            ${merksatz("Quadratischer Turbo", "In der Nähe einer einfachen Nullstelle <strong>verdoppelt</strong> jeder einzige Newton-Schritt die Anzahl exakter Nachkommastellen: 1 → 2 → 4 → 8 → 16 richtige Stellen in nur 5 Schritten!")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#fbbf24", label: "Gelber Startpunkt x₀ & Tangenten-Treppe (Modus 1)", desc: "Ziehe x₀ auf der x-Achse! Gestrichelte Linien laufen hoch zur Kurve, farbige Tangenten schießen zurück auf die x-Achse (x₁, x₂, x₃, …)." },
              { dot: "#38bdf8", label: "Farbige Gebiete im Newton-Fraktal (Modus 2)", desc: "Jede Farbe (Cyan, Pink, Grün, Gelb) zeigt alle Startpunkte z₀ in ℂ, die am Ende bei derselben komplexen Wurzel w₁, w₂, w₃ (oder w₄) landen! Helle Zonen = schnell, dunkle Blüten = viele Umwege." },
              { dot: "#ffffff", label: "Weißer Griff z₀ & Live-Sprungpfad (Modus 2)", desc: "Ziehe z₀ quer durch die Ebene und verfolge den weißen Zickzack-Weg, den das Newton-Verfahren bis zur Gewinner-Wurzel zurücklegt!" },
              { dot: "#34d399", label: "Spinnennetz zwischen y = g(x) und y = x (Modus 3)", desc: "Jeder vertikale Sprung berechnet g(x_n), jeder horizontale Sprung zur gestrichelten Diagonalen y = x macht das Ergebnis zum nächsten Eingabewert!" }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Entdecke Tempo, Fallen und verborgene Fraktale der Iterationsverfahren:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Die fiese Newton-Falle (Endlosschleife!)",
              `Wähle im Modus <strong>Newton 1D</strong> über den Dock-Button <strong>f: Falle:</strong> (${m("x<sup>3</sup> − 2x + 2")}). Ziehe den gelben Startpunkt ${m("x<sub>0</sub>")} vorsichtig auf ${m("x<sub>0</sub> = 0")} und danach leicht nach links (z.B. ${m("x<sub>0</sub> = −1,2")}).`,
              `Warum findet Newton von ${m("x<sub>0</sub> = 0")} aus die Nullstelle ${m("−1,77")} selbst nach 1.000.000 Schritten niemals?`,
              `Rechne kurz nach: Bei ${m("x<sub>0</sub> = 0")} ist ${m("f(0) = 2, f′(0) = −2 ⇒ x<sub>1</sub> = 0 − 2/(−2) = 1")}. Bei ${m("x<sub>1</sub> = 1")} ist ${m("f(1) = 1, f′(1) = 1 ⇒ x<sub>2</sub> = 1 − 1/1 = 0")}! Das Verfahren ist in einem <strong>perfekten 2-Zyklus ${m("0 ↔ 1")} gefangen</strong>! Deshalb ist ein guter Startwert (oder ein Sicherheitscheck) in der Numerik lebenswichtig.`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Die unmögliche 3-Farben-Grenze (Wada-Seen)",
              `Schalte auf <strong>Newton-Fraktal (ℂ)</strong> (${m("z<sup>3</sup> − 1 = 0")}). Ziehe den weißen Punkt ${m("z<sub>0</sub>")} mitten in eine der filigranen Blütenketten, die Cyan (${m("w<sub>1</sub>")}) und Pink (${m("w<sub>2</sub>")}) trennen — und schaue ganz genau hin, welche Farben dort noch auftauchen!`,
              `Welche dritte Farbe taucht <em>immer</em> genau zwischen Cyan und Pink auf — und was passiert mit dem weißen Sprungpfad von ${m("z<sub>0</sub>")}?`,
              `Zwischen Cyan und Pink tauchen immer wieder <strong>grüne</strong> Blüten auf — und an deren Rändern wieder Cyan und Pink, bis ins Unendliche! Jeder einzelne Grenzpunkt berührt <strong>alle drei Farben gleichzeitig</strong> (<em>Wada-Eigenschaft</em>). Der weiße Pfad springt dort chaotisch weit weg, bevor er zufällig in eines der drei Becken fällt!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Der Weg ins Chaos über ein Spinnennetz!",
              `Wechsle auf <strong>Banach-Fixpunkt</strong> und klicke im Dock auf <strong>g:</strong> bis <strong>Logistisch r·x(1−x)</strong> erscheint. Ziehe den Regler <strong>r</strong> langsam von ${m("2,4")} → ${m("3,2")} → ${m("3,5")} → ${m("3,85")} hoch und beobachte die Form des gelben Spinnennetzes!`,
              `Welche Phasen durchläuft das Spinnennetz — und warum hört der Banachsche Fixpunktsatz bei ${m("r = 3")} plötzlich auf zu wirken?`,
              `Solange ${m("r &lt; 3")}, ist die Steigung ${m("|g′(x*)| &lt; 1")} (Kontraktion!) ⇒ alle Pfade spiralförmig in <em>einen</em> Fixpunkt. Exakt bei ${m("r = 3")} wird ${m("|g′| = 1")}: Der Fixpunkt wird instabil und spaltet sich in ein <strong>Quadrat (2-Zyklus)</strong>, bei ${m("r ≈ 3,45")} in einen <strong>4-Zyklus</strong>, und ab ${m("r ≈ 3,57")} füllt das Spinnennetz die ganze Box chaotisch aus (<em>Feigenbaum-Kaskade</em>)!`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            <div class="explain-subhead">Newton-Verfahren (Nullstelle der Tangente)</div>
            ${block(
              `<span>t(x) = f(x<sub>k</sub>) + f′(x<sub>k</sub>)·(x − x<sub>k</sub>) = 0 &nbsp;&nbsp;⇒&nbsp;&nbsp; <strong>x<sub>k+1</sub> = x<sub>k</sub> − ${frac("f(x<sub>k</sub>)", "f′(x<sub>k</sub>)")}</strong></span>`
            )}
            <div class="explain-subhead">Banachscher Fixpunktsatz (Kontraktionsprinzip)</div>
            ${block(
              `<span>x<sub>n+1</sub> = g(x<sub>n</sub>) &nbsp;→&nbsp; eindeutiger Fixpunkt x* = g(x*)</span>`,
              `<span>Voraussetzung (Kontraktion): &nbsp; |g(x) − g(y)| ≤ q · |x − y| &nbsp;mit&nbsp; q &lt; 1 &nbsp;&nbsp;(bzw. |g′(x)| ≤ q &lt; 1)</span>`
            )}
            <ul class="explain-list">
              <li><strong>Kontraktion („Zusammenziehung“):</strong> ${m("g")} rückt je zwei Punkte bei jedem Schritt mindestens um den Faktor ${m("q &lt; 1")} näher zusammen — wie eine schrumpfende Landkarte auf sich selbst!</li>
              <li><strong>Dottie-Zahl (bei ${m("g(x) = cos(x)")}):</strong> Drücke auf deinem Taschenrechner (im Bogenmaß!) zwanzigmal hintereinander auf <code>cos</code> — egal bei welcher Zahl du startest, das Display landet immer bei <strong>${m("0,739085…")}</strong>!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: √2 mit Newton in 3 Schritten",
          html: `
            ${example(
              "Nullstelle von f(x) = x² − 2 ab Startwert x₀ = 2 (identisch zum Heron-Verfahren!)",
              `
                <p>Mit ${m("f′(x) = 2x")} vereinfacht sich die Newton-Formel zu ${m("x<sub>k+1</sub> = x<sub>k</sub> − " + frac("x<sub>k</sub><sup>2</sup> − 2", "2x<sub>k</sub>") + " = " + frac("1", "2") + "(x<sub>k</sub> + " + frac("2", "x<sub>k</sub>") + ")")}:</p>
                <table class="explain-table">
                  <thead><tr><th>Schritt ${m("k")}</th><th>Rechnung</th><th>Wert</th><th>Fehler zu ${m(sqrtOp("2"))}</th></tr></thead>
                  <tbody>
                    <tr><td>${m("x<sub>0</sub>")}</td><td>Startwert</td><td>2,000000</td><td>0,586</td></tr>
                    <tr><td>${m("x<sub>1</sub>")}</td><td>${m("½ · (2 + 1)")}</td><td><strong>1,500000</strong></td><td>0,086</td></tr>
                    <tr><td>${m("x<sub>2</sub>")}</td><td>${m("½ · (1,5 + 4/3)")}</td><td><strong>1,416667</strong></td><td>0,00245</td></tr>
                    <tr><td>${m("x<sub>3</sub>")}</td><td>${m("½ · (1,4167 + …)")}</td><td><strong>1,414216</strong></td><td><strong>0,000002!</strong></td></tr>
                  </tbody>
                </table>
              `
            )}
          `
        },
        {
          title: "Paradoxien & typische Irrtümer",
          html: `
            ${warn(
              "Irrtum: „Newton konvergiert immer zur nächstgelegenen Nullstelle!“",
              `Ein Blick auf das Newton-Fraktal (Modus 2) zerschmettert diese Vermutung sofort: Ein Punkt ${m("z<sub>0</sub>")} direkt neben der grünen Wurzel kann — wenn er auf einer schmalen pinken Blüte landet — quer über das ganze Bild zur weit entfernten pinken Wurzel katapultiert werden!`
            )}
            ${merksatz("Das Landkarten-Paradoxon (Banach)", "Legst du eine Stadt-Landkarte von deiner Heimatstadt flach irgendwo auf den Boden <em>innerhalb</em> dieser Stadt, gibt es nach dem Banachschen Fixpunktsatz garantiert <strong>genau einen Punkt</strong> auf der Karte, der exakt über dem echten Ort liegt, den er abbildet!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Google PageRank:</strong> Der ursprüngliche Algorithmus, der Google groß machte, berechnet die Wichtigkeit aller Webseiten als Fixpunkt einer gigantischen Kontraktions-Abbildung (Banach)!</li>
              <li><strong>Taschenrechner, CAD &amp; Raumfahrt:</strong> Ob Wurzelziehen, Schnittpunkte von 3D-Bauteilen oder Satelliten-Bahnberechnung (Kepler-Gleichung) — überall arbeitet das Newton-Verfahren im Hintergrund.</li>
              <li><strong>Existenzbeweise für DGLs:</strong> An der Uni beweist man mit dem Banachschen Fixpunktsatz (<em>Picard-Lindelöf</em>), dass physikalische Differentialgleichungen überhaupt eine eindeutige Lösung besitzen!</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Extrempunkt-Katastrophe auslösen",
              `Wähle im Modus <em>Newton 1D</em> die Kurve <strong>x³ − x − 1</strong> und ziehe ${m("x<sub>0</sub>")} ganz langsam in die Nähe des Tiefpunkts bei ${m("x ≈ 0,58")} (wo die Tangente fast waagerecht ist!). Wohin schießt ${m("x<sub>1</sub>")} — und schafft Newton trotzdem noch die Rettung zur Nullstelle?`
            )}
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
      phase: "Über den Tellerrand II · Metrische Räume · Entdeckungsreise",
      sections: [
        {
          title: "Die Grundidee & Brücke: Muss ein Kreis eigentlich rund sein?",
          html: `
            <p>In der Schule gibt es scheinbar nur eine Art, Abstände zu messen: den Satz des Pythagoras (<strong>Luftlinie</strong>). Doch ein Taxi in einer Schachbrett-Stadt wie Manhattan kann nicht quer durch Wolkenkratzer fahren, und ein König beim Schach braucht für einen Diagonalschritt genauso einen Zug wie für einen geraden Schritt! In der Universitätsmathematik (<em>Metrische Räume</em>) wird „Abstand“ allgemein definiert — und ein <strong>Kreis</strong> ist schlicht die Menge aller Punkte mit Abstand 1 zum Mittelpunkt!</p>
            <table class="explain-table">
              <thead><tr><th>Alltags-Welt</th><th>Abstandsregel (Metrik)</th><th>Form des „Einheitskreises“</th></tr></thead>
              <tbody>
                <tr><td>Vogel / GPS (Schule)</td><td><strong>Euklid ${m("L<sub>2</sub>")}:</strong> ${m(sqrtOp("Δx<sup>2</sup> + Δy<sup>2</sup>"))}</td><td>Runder <strong>Kreis</strong></td></tr>
                <tr><td>Taxi in New York</td><td><strong>Manhattan ${m("L<sub>1</sub>")}:</strong> ${m("|Δx| + |Δy|")}</td><td><strong>Raute</strong> (45°-Quadrat!)</td></tr>
                <tr><td>Schachkönig / Fräse</td><td><strong>Maximum ${m("L<sub>∞</sub>")}:</strong> ${m("max(|Δx|, |Δy|)")}</td><td>Achsenparalleles <strong>Quadrat!</strong></td></tr>
              </tbody>
            </table>
            ${merksatz("Was macht einen Abstand zur echten Metrik?", "Jede gültige Metrik d(A, B) muss 3 Spielregeln erfüllen: (1) d(A, B) = 0 ⇔ A = B, (2) d(A, B) = d(B, A) (Symmetrie) und (3) <strong>d(A, C) ≤ d(A, B) + d(B, C)</strong> (Dreiecksungleichung: Ein Umweg darf niemals kürzer sein!)")}
          `
        },
        {
          title: "So liest du das Bild (Blick-Kompass)",
          html: `
            ${compass([
              { dot: "#fbbf24", label: "Farbige geschlossene Form (Modus 1)", desc: "Der Lₚ-Einheitskreis: Alle Punkte mit Abstand exakt 1 zum Ursprung in der aktuell gewählten Metrik! Der gestrichelte graue Kreis ist immer der gewohnte Euklid-Kreis zum Vergleich." },
              { dot: "#34d399", label: "Ziehbare Punkte A (Grün) & B (Rot) + Weg-Linie", desc: "Ziehe A und B beliebig herum! Bei L₁ siehst du den gelben Treppen-Taxiweg, bei L₂ die blaue Luftlinie, bei L∞ den pinken Schachkönig-Weg (erst 45° diagonal, dann gerade!)." },
              { dot: "#a78bfa", label: "Metrik-Regler p (unten)", desc: "Fährt stufenlos von p = 0,4 (Stern) über 1 (Manhattan), 2 (Euklid), 4 (Superellipse) bis p = ∞ (Maximums-Quadrat)!" },
              { dot: "#38bdf8", label: "Voronoi-Reviere A–E (Modus 2)", desc: "Jeder Punkt der Landkarte erhält die Farbe des Zentrums (A–E), das in der AKTUELLEN Lₚ-Metrik am nächsten liegt! Alle 5 Zentren sind frei ziehbar." }
            ])}
          `
        },
        {
          title: "Entdeckungsreise: 3 Forscher-Missionen (mit Auflösung)",
          html: `
            <p>Verbiege die Geometrie des Raums direkt vor deinen Augen — vermute erst, dann öffne die <strong>Aha!-Auflösung</strong>:</p>
            ${mission(
              1,
              "Stufe 1 · Entdecken",
              "Die Kreis-Verwandlung & die feste Rangfolge",
              `Bleibe im Modus <strong>Lₚ-Einheitskreis</strong>. Ziehe den Regler <strong>p</strong> langsam von ${m("p = 1")} über ${m("p = 2")} bis ganz nach rechts auf ${m("p = ∞")} — und achte rechts im HUD auf die drei Zahlen ${m("L<sub>1</sub>")}, ${m("L<sub>2</sub>")} und ${m("L<sub>∞</sub>")}! Ziehe danach ${m("A")} und ${m("B")} so, dass alle drei Werte <em>genau gleich</em> werden!`,
              `Wann sind Manhattan-, Euklid- und Maximums-Abstand zwischen ${m("A")} und ${m("B")} exakt identisch — und welche Ungleichung gilt immer?`,
              `Es gilt <strong>immer ${m("d<sub>∞</sub> ≤ d<sub>2</sub> ≤ d<sub>1</sub>")}</strong>! Exakt gleich sind alle drei genau dann, wenn ${m("A")} und ${m("B")} <strong>waagerecht oder senkrecht</strong> auf einer Linie liegen (${m("Δx = 0")} oder ${m("Δy = 0")}) — denn dann fallen Taxiweg, Luftlinie und Schachkönig zusammen!`
            )}
            ${mission(
              2,
              "Stufe 2 · Experimentieren",
              "Warum ist der Stern (p = 0,5) verboten?",
              `Tippe im Dock auf <strong>p = 0,5</strong> und schau dir die nach innen eingedellte Stern-Form (<em>Astroide</em>) an. Setze gedanklich ${m("A = (0|0)")}, ${m("B = (1|0)")} und ${m("C = (1|1)")}.`,
              `Berechne ${m("d<sub>0,5</sub>(A, C)")} direkt vs. über den Umweg ${m("B")}: Warum ist ${m("p &lt; 1")} keine echte Metrik mehr?`,
              `Direkt: ${m("d<sub>0,5</sub>(A, C) = (1<sup>0,5</sup> + 1<sup>0,5</sup>)<sup>2</sup> = (2)<sup>2</sup> = <strong>4</strong>")}. Über den Umweg ${m("B(1|0)")}: ${m("d(A, B) + d(B, C) = 1 + 1 = <strong>2</strong>")}! Der Umweg (2) ist <em>kürzer</em> als der direkte Weg (4) — die <strong>Dreiecksungleichung ist verletzt</strong>! Geometrisch siehst du das sofort daran, dass der Stern nach innen gewölbt (nicht konvex) ist!`
            )}
            ${mission(
              3,
              "Stufe 3 · Profi-Rätsel",
              "Wie verformen sich Stadtbezirke bei p = 1 vs. p = 2?",
              `Schalte auf <strong>Voronoi-Welt (Lₚ)</strong>. Tippe abwechselnd auf <strong>L₂ Euklid</strong>, <strong>L₁ Taxi</strong> und <strong>L∞ Max</strong> und ziehe das mittlere Zentrum <strong>C</strong> herum!`,
              `In ${m("L<sub>2</sub>")} sind alle Reviergrenzen schnurgerade Linien — warum bekommen die Grenzen in ${m("L<sub>1</sub>")} und ${m("L<sub>∞</sub>")} plötzlich scharfe 45°- und 90°-Knicke?`,
              `In der Euklid-Welt bilden alle Punkte mit gleichem Abstand zu zwei Zentren eine gerade Mittelsenkrechte. In der Manhattan-Welt gibt es ab dem Punkt, wo ${m("|Δx| = |Δy|")} kippt, plötzliche Richtungswechsel — deshalb knicken Taxi-Zuständigkeitsgrenzen in genau 45°- und 90°-Stücken ab! (Bei exakt diagonaler Lage zweier Zentren kann sogar ein ganzes 2D-Gebiet denselben Abstand zu beiden haben!)`
            )}
          `
        },
        {
          title: "Formelsammlung & Symbol-Dekoder",
          html: `
            ${block(
              `<span>d<sub>p</sub>(A, B) = ( |x<sub>B</sub> − x<sub>A</sub>|<sup>p</sup> + |y<sub>B</sub> − y<sub>A</sub>|<sup>p</sup> )<sup>1/p</sup> &nbsp;&nbsp;(echte Metrik für alle p ≥ 1)</span>`,
              `<span>Grenzwert p → ∞: &nbsp; d<sub>∞</sub>(A, B) = max( |x<sub>B</sub> − x<sub>A</sub>|, |y<sub>B</sub> − y<sub>A</sub>| )</span>`
            )}
            <ul class="explain-list">
              <li><strong>${m("‖v‖<sub>p</sub>")} („p-Norm“):</strong> Der Abstand eines Vektors ${m("v")} zum Ursprung — die Formel für den Einheitskreis lautet schlicht ${m("|x|<sup>p</sup> + |y|<sup>p</sup> = 1")}.</li>
              <li><strong>Voronoi-Zelle ${m("V<sub>i</sub>")}:</strong> ${m("V<sub>i</sub> = { x ∈ ℝ² : d<sub>p</sub>(x, S<sub>i</sub>) ≤ d<sub>p</sub>(x, S<sub>j</sub>) für alle j }")} — das Einzugsgebiet von Zentrum ${m("S<sub>i</sub>")}.</li>
              <li><strong>Superellipse (${m("p ≈ 2,5..4")}):</strong> Genau diese harmonische Zwischenform aus Kreis und Quadrat nutzt Apple für sämtliche <strong>iPhone- &amp; iPad-App-Icons</strong> („Squircle“)!</li>
            </ul>
          `
        },
        {
          title: "Durchgerechnetes Beispiel: Ein Weg, drei Zahlen — und π = 4?!",
          html: `
            ${example(
              "Abstand von A(0 | 0) nach B(3 | 4) in L₁, L₂ und L∞",
              `
                ${block(
                  `<span>Manhattan (L<sub>1</sub>): &nbsp; d<sub>1</sub> = |3| + |4| = <strong>7</strong></span>`,
                  `<span>Euklid (L<sub>2</sub>): &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; d<sub>2</sub> = ${sqrtOp("3<sup>2</sup> + 4<sup>2</sup>")} = <strong>5</strong></span>`,
                  `<span>Maximum (L<sub>∞</sub>): &nbsp;&nbsp; d<sub>∞</sub> = max(3, 4) = <strong>4</strong></span>`
                )}
                <p><strong>Der verblüffende π-Test in Manhattan:</strong> Jede der 4 Kanten der Einheits-Raute läuft von ${m("(1|0)")} nach ${m("(0|1)")} und hat in der Manhattan-Metrik die Länge ${m("|−1| + |1| = 2")}. Gesamtumfang ${m("U = 4 · 2 = 8")}, Durchmesser ${m("d = 2")} ⇒ in der Manhattan-Geometrie gilt <strong>${m("π<sub>1</sub> = U / d = 4")}</strong> (und auch in ${m("L<sub>∞</sub>")} gilt ${m("π<sub>∞</sub> = 4")}!).</p>
              `
            )}
          `
        },
        {
          title: "Paradoxien & typische Irrtümer",
          html: `
            ${warn(
              "Überraschung: In der Analysis II sind alle Lₚ-Normen im ℝⁿ „äquivalent“!",
              `Obwohl Raute, Kreis und Quadrat optisch völlig anders aussehen, passt jede Form verkleinert in jede andere hinein (${m("d<sub>∞</sub> ≤ d<sub>2</sub> ≤ d<sub>1</sub> ≤ 2·d<sub>∞</sub>")}). Deshalb hat eine Folge im ${m("ℝ<sup>2</sup>")} in allen ${m("L<sub>p</sub>")}-Metriken <em>exakt denselben Grenzwert</em> — in unendlichdimensionalen Funktionsräumen (Funktionalanalysis!) bricht das jedoch zusammen!`
            )}
            ${merksatz("Konvexität ↔ Dreiecksungleichung", "Ein Einheitskreis gehört genau dann zu einer echten Norm/Metrik, wenn seine Fläche <strong>konvex</strong> ist (keine Dellen nach innen!) — schau dir p = 1 als exakten Übergang zwischen Delle (p < 1) und Ausbeulung (p > 1) an!")}
          `
        },
        {
          title: "Wo steckt das in der Welt? & Mini-Challenges",
          html: `
            <ul class="explain-list">
              <li><strong>Künstliche Intelligenz (L₁- vs. L₂-Regularisierung):</strong> Warum bevorzugen Data Scientists oft die ${m("L<sub>1</sub>")}-Metrik (<em>LASSO</em>)? Genau wegen der spitzen Ecken der Raute auf den Achsen werden unwichtige Merkmale automatisch exakt auf <strong>0</strong> gesetzt!</li>
              <li><strong>Stadtplanung, Mobilfunk &amp; Natur:</strong> Voronoi-Diagramme bestimmen optimale Standorte für Krankenhäuser, Schulen und 5G-Masten — und bilden das natürliche Muster auf Giraffenfell, Libellenflügeln und getrocknetem Lehm!</li>
              <li><strong>Produktdesign (Squircle):</strong> Stelle den Regler auf ${m("p ≈ 3,5")} — du siehst die exakte Silhouette eines iPad-App-Icons!</li>
            </ul>
            ${challenge(
              "Mini-Challenge: Das Gleichstands-Paradoxon",
              `Ziehe im Modus <em>Voronoi-Welt (Lₚ)</em> bei <strong>L₁ Taxi</strong> zwei benachbarte Zentren genau im 45°-Winkel zueinander (z.B. ${m("(−1|−1)")} und ${m("(1|1)")})! Beobachte, was mit der weißen Grenzlinie dazwischen passiert — warum entsteht plötzlich eine scharfe Ecke?`
            )}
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
