/* ============================================================================
 * Analysis-Gestenlabor — Strukturierte Erläuterungen für das Pinch-Drop-Down
 * Kerncurriculum Mathematik Niedersachsen: E-Phase (Jg. 11) & Q-Phase (eA/LK)
 * ========================================================================== */
(function (global) {
  "use strict";

  const ML = (global.MathLab = global.MathLab || {});

  const frac = (n, d) =>
    `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const lim = (sub) =>
    `<span class="lim-op"><span>lim</span><span class="lim-sub">${sub}</span></span>`;
  const intOp = (lo, hi) =>
    `<span class="int-op"><span class="int-glyph">∫</span><span class="int-bounds"><span>${hi}</span><span>${lo}</span></span></span>`;

  ML.EXPLANATIONS = {
    // ------------------------------------------------------------------------
    // 1.1 Grundlagen Differentialrechnung (E-Phase, Jg. 11)
    // ------------------------------------------------------------------------
    "diff-basics": {
      title: "Sekante, Tangente & Ableitungsbegriff",
      phase: "E-Phase (Jg. 11) · Grundlagen",
      sections: [
        {
          title: "Anschauliche Idee & Visualisierung",
          html: `
            <p>Die <strong>Differentialrechnung aus Jahrgang 11</strong> beantwortet eine zentrale Frage: <em>Wie steil ist eine gekrümmte Kurve in einem einzelnen Punkt P(x<sub>0</sub> | f(x<sub>0</sub>))?</em></p>
            <p>Dazu verbindet man zunächst zwei Kurvenpunkte <strong>P</strong> und <strong>Q(x<sub>0</sub> + h | f(x<sub>0</sub> + h))</strong> durch eine <strong>Sekante</strong>. Ihre Steigung ist die <strong>mittlere Änderungsrate</strong> im Intervall [x<sub>0</sub>; x<sub>0</sub> + h].</p>
            <p>Schiebt man <strong>Q</strong> per Pinch immer näher an <strong>P</strong> heran (<strong>h → 0</strong>), dreht sich die Sekante in die <strong>Tangente</strong> im Punkt P. Deren Steigung ist die <strong>lokale (momentane) Änderungsrate f′(x<sub>0</sub>)</strong>.</p>
          `
        },
        {
          title: "Definitionen, Sätze & Ableitungsregeln",
          html: `
            <div class="math-block">
              <span>m<sub>Sek</sub> = ${frac("f(x<sub>0</sub> + h) − f(x<sub>0</sub>)", "h")}</span>
              <span>&nbsp;→&nbsp;</span>
              <span>f′(x<sub>0</sub>) = ${lim("h → 0")} ${frac("f(x<sub>0</sub> + h) − f(x<sub>0</sub>)", "h")}</span>
            </div>
            <ul class="explain-list">
              <li><strong>Tangente in P:</strong> t(x) = f′(x<sub>0</sub>) · (x − x<sub>0</sub>) + f(x<sub>0</sub>)</li>
              <li><strong>Normale in P:</strong> n(x) = −${frac("1", "f′(x<sub>0</sub>)")} · (x − x<sub>0</sub>) + f(x<sub>0</sub>) &nbsp;(für f′(x<sub>0</sub>) ≠ 0)</li>
              <li><strong>Grundregeln (Jg. 11):</strong> Potenzregel (x<sup>n</sup>)′ = n·x<sup>n−1</sup>, Faktorregel (c·f)′ = c·f′, Summenregel (f + g)′ = f′ + g′.</li>
              <li><strong>Differenzierbarkeit:</strong> Existiert der Grenzwert von links und rechts und stimmt überein, heißt f in x<sub>0</sub> differenzierbar (Gegenbeispiel: Knick bei f(x) = |x| in x<sub>0</sub> = 0!).</li>
            </ul>
          `
        },
        {
          title: "Rechenschema (h-Methode & Tangente)",
          html: `
            <ol class="explain-list">
              <li><strong>Differenzenquotient aufstellen:</strong> ${frac("f(x<sub>0</sub> + h) − f(x<sub>0</sub>)", "h")} für konkretes x<sub>0</sub> (oder allgemein für x) einsetzen.</li>
              <li><strong>Zähler ausmultiplizieren &amp; h kürzen:</strong> Alle Terme ohne h heben sich weg; danach ein h ausklammern und mit dem Nenner kürzen.</li>
              <li><strong>Grenzwert h → 0 bilden:</strong> Verbleibende Summanden mit h fallen weg → exakte Steigung m = f′(x<sub>0</sub>).</li>
              <li><strong>Tangentengleichung:</strong> m = f′(x<sub>0</sub>) und P(x<sub>0</sub> | f(x<sub>0</sub>)) in y = m·x + n einsetzen, um n zu bestimmen.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Achtung „Knickstelle“:</strong> Schalte oben auf <strong>f(x) = |x|</strong> und schiebe P auf x<sub>0</sub> = 0! Für h &gt; 0 gilt m<sub>Sek</sub> = +1, für h &lt; 0 gilt m<sub>Sek</sub> = −1. Links- und rechtsseitiger Grenzwert stimmen nicht überein → in x<sub>0</sub> = 0 ist |x| stetig, aber <em>nicht differenzierbar</em>.
            </div>
            <ul class="explain-list">
              <li><strong>Mittlere vs. lokale Rate:</strong> „Im Zeitraum von t<sub>1</sub> bis t<sub>2</sub>“ → Differenzenquotient; „Zum Zeitpunkt t<sub>0</sub>“ → Ableitung f′(t<sub>0</sub>).</li>
              <li><strong>Grafisches Differenzieren:</strong> Wo f steigt, verläuft f′ oberhalb der x-Achse; an Extrempunkten von f hat f′ eine Nullstelle!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Weiter: Kurvendiskussion (f, f′, f″) →" },
        { id: "integral-hdi", label: "Verbindung: Hauptsatz (HDI) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 1.2 Kurvendiskussion & f, f', f'' (E-Phase / Q-Phase)
    // ------------------------------------------------------------------------
    "curve-sketch": {
      title: "Kurvendiskussion & Zusammenhang f, f′, f″",
      phase: "E-Phase (Jg. 11) & Q-Phase · Grundlagen",
      sections: [
        {
          title: "Anschauliche Idee & NEW-Regel",
          html: `
            <p>Die drei Graphen <strong>f(x)</strong>, <strong>f′(x)</strong> und <strong>f″(x)</strong> beschreiben verschiedene Eigenschaften derselben Kurve: Bestand (Höhe), Steigung (Monotonie) und Krümmung.</p>
            <p>Mit der <strong>NEW-Regel</strong> liest man Zusammenhänge senkrecht untereinander ab (ziehe den Scanner x<sub>0</sub> per Pinch!):</p>
            <div class="math-block">
              <span><strong>f:</strong> &nbsp;Extremstelle (E) → Wendestelle (W)</span><br>
              <span><strong>f′:</strong> &nbsp;Nullstelle (N) → Extremstelle (E)</span><br>
              <span><strong>f″:</strong> &nbsp;Vorzeichen → Nullstelle (N)</span>
            </div>
          `
        },
        {
          title: "Notwendige & hinreichende Kriterien",
          html: `
            <ul class="explain-list">
              <li><strong>Monotonie:</strong> f′(x) &gt; 0 ⇒ f streng monoton steigend; f′(x) &lt; 0 ⇒ streng monoton fallend.</li>
              <li><strong>Lokale Extremstelle x<sub>E</sub>:</strong><br>
                Notwendig: <strong>f′(x<sub>E</sub>) = 0</strong>.<br>
                Hinreichend: <strong>VZW</strong> von f′ bei x<sub>E</sub> (+ nach − ⇒ Hochpunkt H; − nach + ⇒ Tiefpunkt T) <em>oder</em> f″(x<sub>E</sub>) &lt; 0 (H) / f″(x<sub>E</sub>) &gt; 0 (T).</li>
              <li><strong>Krümmung:</strong> f″(x) &gt; 0 ⇒ linksgekrümmt (konvex); f″(x) &lt; 0 ⇒ rechtsgekrümmt (konkav).</li>
              <li><strong>Wendestelle x<sub>W</sub>:</strong> Notwendig <strong>f″(x<sub>W</sub>) = 0</strong>; hinreichend VZW von f″ oder f‴(x<sub>W</sub>) ≠ 0. Gilt zusätzlich f′(x<sub>W</sub>) = 0, liegt ein <strong>Sattelpunkt</strong> vor!</li>
            </ul>
          `
        },
        {
          title: "Rechenschema (Vollständige Untersuchung)",
          html: `
            <ol class="explain-list">
              <li><strong>Symmetrie &amp; Globalverhalten:</strong> Gerade Exponenten ⇒ achsensymmetrisch zur y-Achse; ungerade ⇒ punktsymmetrisch zu (0 | 0). Höchste Potenz bestimmt lim<sub>x → ±∞</sub> f(x).</li>
              <li><strong>Ableitungen bilden:</strong> f′(x), f″(x), f‴(x) sauber notieren.</li>
              <li><strong>Nullstellen:</strong> f(x) = 0 (Ausklammern, pq-Formel, Substitution oder GTR/CAS).</li>
              <li><strong>Extrem- &amp; Wendepunkte:</strong> Erst notwendige Bedingung lösen, dann hinreichende prüfen, zuletzt <strong>y-Koordinate in f(x)</strong> berechnen!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Klassiker Sattelpunkt!</strong> Wähle oben das Preset <strong>„Sattelpunkt“</strong> (f(x) = 0,25x<sup>3</sup>): Bei x = 0 ist f′(0) = 0 <em>und</em> f″(0) = 0, aber f′ wechselt das Vorzeichen nicht (+ → 0 → +). Es liegt <strong>kein Extrempunkt</strong>, sondern ein Sattelpunkt vor!
            </div>
            <ul class="explain-list">
              <li><strong>Stelle vs. Punkt:</strong> „Extremstelle“ ist nur x<sub>E</sub>; „Extrempunkt“ erfordert beide Koordinaten H(x<sub>E</sub> | f(x<sub>E</sub>))!</li>
              <li><strong>Globale Extrema:</strong> Auf einem abgeschlossenen Intervall [a; b] immer auch die <strong>Randwerte f(a) und f(b)</strong> vergleichen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "← Zurück: Sekante & Tangente (Jg. 11)" },
        { id: "param-family", label: "Weiter: Funktionsscharen (eA) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 2.1 e-, ln- & Verknüpfte Funktionen (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "exp-log": {
      title: "e-, ln- & verknüpfte Funktionen",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Warum die Eulersche Zahl e so besonders ist",
          html: `
            <p>Betrachte im Modus <strong>Basis b<sup>x</sup></strong> die Funktion f(x) = b<sup>x</sup> und ihre Ableitung f′(x) = ln(b) · b<sup>x</sup>: Die Ableitung ist stets ein konstantes Vielfaches von f(x) selbst.</p>
            <p>Schiebe den Regler für <strong>b</strong> per Pinch genau auf <strong>e ≈ 2,71828</strong>: Dort ist ln(e) = 1 und die Graphen von <strong>f(x)</strong> und <strong>f′(x)</strong> fallen <strong>exakt aufeinander</strong> — e<sup>x</sup> ist seine eigene Ableitung!</p>
            <p>Der <strong>natürliche Logarithmus ln(x)</strong> ist die Umkehrfunktion (Spiegelung an y = x) mit (ln x)′ = 1/x für x &gt; 0.</p>
          `
        },
        {
          title: "Produkt-, Kettenregel & Grenzwertverhalten",
          html: `
            <div class="math-block">
              <span>(u · v)′ = u′ · v + u · v′</span>
              <span>&nbsp;·&nbsp;</span>
              <span>(u(v(x)))′ = u′(v(x)) · v′(x)</span>
            </div>
            <ul class="explain-list">
              <li><strong>e-Kettenregel:</strong> (e<sup>g(x)</sup>)′ = g′(x) · e<sup>g(x)</sup>, insbesondere (e<sup>−kx</sup>)′ = −k · e<sup>−kx</sup>.</li>
              <li><strong>Nullstellen-Vorteil:</strong> Da stets <strong>e<sup>z</sup> &gt; 0</strong> für alle z ∈ ℝ gilt, bestimmt beim Ausklammern von e<sup>−kx</sup> allein der Polynomfaktor die Nullstellen!</li>
              <li><strong>Dominanz der e-Funktion (eA):</strong> Für jedes k &gt; 0 und n ∈ ℕ gilt:<br>
                <strong>${lim("x → +∞")} x<sup>n</sup> · e<sup>−kx</sup> = 0</strong> &nbsp;und&nbsp; <strong>${lim("x → +∞")} ${frac("ln(x)", "x<sup>n</sup>")} = 0</strong>.</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (Verknüpfte e-Funktion)",
          html: `
            <ol class="explain-list">
              <li><strong>Ableiten mit Produkt- &amp; Kettenregel:</strong> Bei f(x) = (a·x + b) · e<sup>−kx</sup> sofort <strong>e<sup>−kx</sup> ausklammern</strong>:<br>
                f′(x) = [a − k(a·x + b)] · e<sup>−kx</sup>.</li>
              <li><strong>Satz vom Nullprodukt:</strong> f′(x) = 0 ⇔ Polynomklammer = 0 (da e<sup>−kx</sup> ≠ 0).</li>
              <li><strong>Asymptoten prüfen:</strong> Verhalten für x → +∞ und x → −∞ getrennt untersuchen (waagerechte Asymptote y = 0 für x → +∞ bei k &gt; 0).</li>
              <li><strong>Stammfunktion (eA):</strong> Bei Bedarf Produktansatz F(x) = (A·x + B)·e<sup>−kx</sup> ableiten und Koeffizienten vergleichen!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Vergessene innere Ableitung!</strong> Häufigster Fehler im LK-Abitur: (e<sup>−kx</sup>)′ = <strong>−k</strong> · e<sup>−kx</sup> — das Minuszeichen und der Faktor k aus der Kettenregel werden beim schnellen Ableiten oft vergessen.
            </div>
            <ul class="explain-list">
              <li><strong>Immer ausklammern:</strong> Wer e<sup>−kx</sup> vor der zweiten Ableitung nicht ausklammert, verdoppelt den Rechenaufwand und Fehleranfälligkeit.</li>
              <li><strong>Definitionsbereich von ln(x):</strong> Nur für Argumente &gt; 0 definiert; senkrechte Asymptote bei Argument = 0.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "param-family", label: "Weiter: e-Funktionsscharen & Ortskurven →" },
        { id: "growth-ode", label: "Anwendung: Wachstumsmodelle (eA) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 2.2 Funktionsscharen & Ortskurven (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "param-family": {
      title: "Funktionsscharen & Ortskurven",
      phase: "Q-Phase (eA / LK) · Kernthema Abitur",
      sections: [
        {
          title: "Anschauliche Idee & Schar-Fächer",
          html: `
            <p>Eine <strong>Funktionsschar f<sub>a</sub>(x)</strong> enthält neben der Variablen x einen freien <strong>Parameter a</strong>. Für jeden Wert von a entsteht ein eigener Funktionsgraph — zusammen bilden sie den sichtbaren <strong>Schar-Fächer</strong>.</p>
            <p>Verändere <strong>a</strong> per Pinch: Beobachte, wie die charakteristischen Punkte (z.B. Hochpunkt H<sub>a</sub>, Tiefpunkt T<sub>a</sub>, Wendepunkt W<sub>a</sub>) wandern. Die Kurve, auf der <strong>alle</strong> diese Punkte für sämtliche Parameterwerte liegen, heißt <strong>Ortskurve</strong>!</p>
            <p>Punkte, durch die <em>alle</em> Graphen der Schar unabhängig von a verlaufen, heißen <strong>gemeinsame Punkte (Fixpunkte)</strong>.</p>
          `
        },
        {
          title: "Ortskurve & Gemeinsame Punkte",
          html: `
            <div class="math-block">
              <span>H<sub>a</sub>(x(a) | y(a)) &nbsp;⇒&nbsp; x = x(a) nach a auflösen &nbsp;⇒&nbsp; y<sub>Ort</sub>(x) = y(a(x))</span>
            </div>
            <ul class="explain-list">
              <li><strong>Beispiel e-Schar f<sub>a</sub>(x) = x · e<sup>−ax</sup> (a &gt; 0):</strong><br>
                Hochpunkt H<sub>a</sub>(${frac("1", "a")} | ${frac("1", "a·e")}) ⇒ a = ${frac("1", "x")} ⇒ Ortskurve <strong>y = ${frac("1", "e")} · x</strong>!<br>
                Wendepunkt W<sub>a</sub>(${frac("2", "a")} | ${frac("2", "a·e²")}) ⇒ Ortskurve <strong>y = ${frac("1", "e²")} · x</strong>!</li>
              <li><strong>Gemeinsame Punkte bestimmen:</strong> Ansatz <strong>f<sub>a</sub>(x) = f<sub>b</sub>(x)</strong> für a ≠ b führt auf eine Gleichung, aus der sich (a − b) ausklammern lässt.</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (eA-Pflicht)",
          html: `
            <ol class="explain-list">
              <li><strong>Parameter wie eine feste Zahl behandeln:</strong> Beim Ableiten nach x bleibt a konstant! (z.B. (a·x<sup>2</sup>)′ = 2a·x).</li>
              <li><strong>Fallunterscheidung prüfen:</strong> Ändert das Vorzeichen von a (a &gt; 0, a = 0, a &lt; 0) die Art der Extrema oder die Anzahl der Nullstellen?</li>
              <li><strong>Ortskurve herleiten:</strong> x-Koordinate des Extrem-/Wendepunkts nach a umstellen und in die y-Koordinate einsetzen.</li>
              <li><strong>Definitionsbereich der Ortskurve:</strong> Aus den Einschränkungen für a (z.B. a &gt; 0) folgt der gültige x-Bereich der Ortskurve (z.B. x &gt; 0)!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Parameter-Falle beim Ableiten:</strong> Leite niemals nach a ab, wenn f<sub>a</sub>′(x) gesucht ist! Ein reiner Parameterterm wie +a<sup>2</sup> fällt beim Ableiten nach x komplett weg.
            </div>
            <ul class="explain-list">
              <li><strong>Probe für Fixpunkte:</strong> Prüfe immer, ob im Ergebnis von f<sub>a</sub>(x<sub>0</sub>) der Parameter a tatsächlich herausfällt.</li>
              <li><strong>Geometrische Deutung:</strong> Schalte zwischen kubischer Schar x<sup>3</sup> − ax (Verzweigung bei a = 0!) und e-Schar x·e<sup>−ax</sup> um, um den Unterschied zwischen gekrümmter und gerader Ortskurve zu sehen.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "exp-log", label: "← Zurück: e- & ln-Funktionen" },
        { id: "curve-sketch", label: "Grundlagen: Kurvendiskussion (Jg. 11) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 3.1 Riemann-Summen & Hauptsatz (HDI) (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "integral-hdi": {
      title: "Ober-/Untersumme & Hauptsatz (HDI)",
      phase: "Q-Phase (eA / LK) · Integralrechnung",
      sections: [
        {
          title: "Anschauliche Idee & Bestandsrekonstruktion",
          html: `
            <p>Die Integralrechnung löst zwei eng verwandte Probleme: die <strong>Flächenberechnung</strong> unter gekrümmten Graphen und die <strong>Rekonstruktion eines Bestands</strong> aus einer gegebenen Änderungsrate f(x).</p>
            <p>Man zerlegt das Intervall [a; b] in <strong>n</strong> gleich breite Teilintervalle Δx = (b − a)/n und nähert die Fläche durch Rechtecke an: <strong>Untersumme U<sub>n</sub></strong> (kleinster Wert je Streifen) und <strong>Obersumme O<sub>n</sub></strong> (größter Wert).</p>
            <p>Erhöhe <strong>n</strong> per Pinch-Regler: U<sub>n</sub> und O<sub>n</sub> rücken immer enger zusammen und schließen den exakten Integralwert ein!</p>
          `
        },
        {
          title: "Riemann-Grenzwert & Hauptsatz (HDI)",
          html: `
            <div class="math-block">
              <span>${intOp("a", "b")} f(x) dx = ${lim("n → ∞")} U<sub>n</sub> = ${lim("n → ∞")} O<sub>n</sub> = F(b) − F(a)</span>
            </div>
            <ul class="explain-list">
              <li><strong>Integralfunktion:</strong> I<sub>a</sub>(x) = ${intOp("a", "x")} f(t) dt ordnet jeder oberen Grenze x den orientierten Flächeninhalt ab a zu.</li>
              <li><strong>Hauptsatz (Teil 1):</strong> Die Ableitung der Integralfunktion ist wieder der Integrand: <strong>I<sub>a</sub>′(x) = f(x)</strong>! (Differenzieren und Integrieren sind Umkehroperationen.)</li>
              <li><strong>Stammfunktion F(x) + C:</strong> Jede Funktion F mit F′(x) = f(x) unterscheidet sich von I<sub>a</sub>(x) nur durch eine additive Konstante C — verschiebe C per Pinch!</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (Integral vs. Fläche)",
          html: `
            <ol class="explain-list">
              <li><strong>Stammfunktion F(x) finden:</strong> Potenzregel rückwärts: x<sup>n</sup> → ${frac("1", "n+1")} x<sup>n+1</sup>; lineare Substitution: f(mx+b) → ${frac("1", "m")} F(mx+b).</li>
              <li><strong>Bestimmtes Integral (orientiert):</strong> [F(x)]<sub>a</sub><sup>b</sup> = F(b) − F(a) direkt auswerten (z.B. Netto-Bestandsänderung!).</li>
              <li><strong>Flächeninhalt (geometrisch):</strong> Zuerst <strong>Nullstellen</strong> von f in [a; b] bestimmen, dann abschnittsweise integrieren und Beträge addieren: A = |∫<sub>a</sub><sup>x₁</sup>| + |∫<sub>x₁</sub><sup>b</sup>|.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Integral ≠ Flächeninhalt!</strong> Flächen unterhalb der x-Achse (rot) zählen im Integral <strong>negativ</strong>. Wähle f(x) = sin(x) und setze a = −π, b = +π: Das Integral ist 0, die eingeschlossene Fläche aber 4!
            </div>
            <ul class="explain-list">
              <li><strong>Integralfunktion hat immer Nullstelle bei a:</strong> I<sub>a</sub>(a) = 0 gilt stets — damit lassen sich Stammfunktionen und Integralfunktionen im Abitur schnell unterscheiden!</li>
              <li><strong>Kontrolle durch Ableiten:</strong> Immer kurz F′(x) bilden, um die Stammfunktion zu überprüfen.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-apps", label: "Weiter: Flächen & Uneigentliche Integrale →" },
        { id: "diff-basics", label: "Grundlagen: Ableitungsbegriff (Jg. 11) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 3.2 Flächen zwischen Graphen & Uneigentliche Integrale (eA)
    // ------------------------------------------------------------------------
    "integral-apps": {
      title: "Flächen & Uneigentliche Integrale",
      phase: "Q-Phase (eA / LK) · Niedersachsen",
      sections: [
        {
          title: "Anschauliche Idee der beiden Anwendungen",
          html: `
            <p><strong>1. Fläche zwischen zwei Graphen:</strong> Die Höhe jedes Streifens ist die Differenz |f(x) − g(x)|. Ob die Fläche ober- oder unterhalb der x-Achse liegt, spielt dabei keine Rolle — nur <strong>Schnittstellen</strong> müssen getrennt werden.</p>
            <p><strong>2. Uneigentliche Integrale (eA):</strong> Kann eine <em>unendlich lange</em> (oder an einer Polstelle unendlich hohe) Fläche trotzdem einen <strong>endlichen Flächeninhalt</strong> besitzen? Ziehe z → ∞ (bzw. ε → 0) per Pinch!</p>
          `
        },
        {
          title: "Formeln & Konvergenzkriterium (eA)",
          html: `
            <div class="math-block">
              <span>A = ${intOp("a", "b")} |f(x) − g(x)| dx</span>
            </div>
            <div class="math-block">
              <span>${intOp("1", "∞")} ${frac("1", "x<sup>p</sup>")} dx = ${lim("z → ∞")} ${intOp("1", "z")} x<sup>−p</sup> dx = ${frac("1", "p − 1")} &nbsp;(konvergent genau für <strong>p &gt; 1</strong>!)</span>
            </div>
            <ul class="explain-list">
              <li><strong>Typ 1 (unbeschränktes Intervall):</strong> Obere Grenze durch Parameter z ersetzen, integrieren, dann lim<sub>z → ∞</sub> untersuchen (z.B. ∫<sub>0</sub><sup>∞</sup> e<sup>−kx</sup> dx = 1/k).</li>
              <li><strong>Typ 2 (Polstelle bei x = 0):</strong> ∫<sub>0</sub><sup>1</sup> 1/√x dx = lim<sub>ε → 0⁺</sub> [2√x]<sub>ε</sub><sup>1</sup> = 2 (konvergiert!). Dagegen divergiert ∫<sub>0</sub><sup>1</sup> 1/x dx!</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (Uneigentliches Integral)",
          html: `
            <ol class="explain-list">
              <li><strong>Variable Grenze einführen:</strong> Niemals „∞“ direkt in F(x) einsetzen! Stattdessen A(z) = ∫<sub>a</sub><sup>z</sup> f(x) dx schreiben.</li>
              <li><strong>Stammfunktion auswerten:</strong> A(z) = F(z) − F(a) exakt als Term in Abhängigkeit von z notieren.</li>
              <li><strong>Grenzwert bilden:</strong> lim<sub>z → ∞</sub> A(z) (bzw. lim<sub>ε → 0⁺</sub> A(ε)) sauber begründen.</li>
              <li><strong>Antwortsatz:</strong> Existiert ein endlicher Grenzwert, heißt das Integral <em>konvergent</em>; wächst es über alle Grenzen, heißt es <em>divergent</em>.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Vergleich 1/x vs. 1/x<sup>2</sup>:</strong> Beide Funktionen fallen gegen 0 für x → ∞! Trotzdem divergiert ∫<sub>1</sub><sup>∞</sup> 1/x dx = lim ln(z) = ∞, während ∫<sub>1</sub><sup>∞</sup> 1/x<sup>2</sup> dx = 1 endlich bleibt. Teste den Regler <strong>p</strong> rund um p = 1!
            </div>
            <ul class="explain-list">
              <li><strong>Zwischen zwei Graphen:</strong> Schneiden sich f und g innerhalb von [a; b], führt Integrieren ohne Betragstriche zur falschen gegenseitigen Aufhebung!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-hdi", label: "← Zurück: Riemann & Hauptsatz (HDI)" },
        { id: "rotation3d", label: "Weiter: 3D-Rotationskörper (eA) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 4.1 3D-Rotationskörper (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "rotation3d": {
      title: "Rotationskörper um die x-Achse",
      phase: "Q-Phase (eA / LK) · Volumenintegral",
      sections: [
        {
          title: "Anschauliche Idee & Zylinderscheiben",
          html: `
            <p>Lässt man das Flächenstück unter dem Graphen von f über [a; b] um <strong>360° um die x-Achse</strong> rotieren, entsteht ein dreidimensionaler <strong>Rotationskörper</strong> (z.B. Kegel, Paraboloid, Kugel, Vase).</p>
            <p>Drehe den Körper per <strong>1× Pinch</strong> im Raum und schalte die <strong>Zylinderscheiben</strong> ein: Jeder schmale Streifen der Breite Δx erzeugt eine dünne kreisförmige Scheibe mit dem Radius <strong>r = f(x<sub>i</sub>)</strong> und dem Volumen ΔV<sub>i</sub> = π · (f(x<sub>i</sub>))<sup>2</sup> · Δx.</p>
            <p>Im Grenzwert n → ∞ entsteht aus der Summe dieser Scheiben das exakte <strong>Rotationsvolumen</strong>!</p>
          `
        },
        {
          title: "Volumenformel & klassische Herleitungen",
          html: `
            <div class="math-block">
              <span>V = π · ${intOp("a", "b")} (f(x))<sup>2</sup> dx</span>
            </div>
            <ul class="explain-list">
              <li><strong>Kegel:</strong> f(x) = ${frac("r", "h")}·x auf [0; h] ⇒ V = π·${frac("r²", "h²")}·[${frac("1", "3")}x<sup>3</sup>]<sub>0</sub><sup>h</sup> = <strong>${frac("1", "3")} π r<sup>2</sup> h</strong>.</li>
              <li><strong>Kugel:</strong> f(x) = √(R<sup>2</sup> − x<sup>2</sup>) auf [−R; R] ⇒ V = π·[R<sup>2</sup>x − ${frac("1", "3")}x<sup>3</sup>]<sub>−R</sub><sup>R</sup> = <strong>${frac("4", "3")} π R<sup>3</sup></strong>.</li>
              <li><strong>Gabriels Horn (eA-Highlight!):</strong> f(x) = 1/x auf [1; ∞) hat <em>unendliche</em> Querschnittsfläche, aber <strong>endliches Volumen V = π</strong>!</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (eA)",
          html: `
            <ol class="explain-list">
              <li><strong>Funktion zuerst quadrieren:</strong> (f(x))<sup>2</sup> vollständig ausmultiplizieren (binomische Formel nicht vergessen!), <em>bevor</em> die Stammfunktion gebildet wird!</li>
              <li><strong>Stammfunktion G(x) zu (f(x))<sup>2</sup> finden:</strong> G′(x) = (f(x))<sup>2</sup>.</li>
              <li><strong>Grenzen einsetzen &amp; mit π multiplizieren:</strong> V = π · (G(b) − G(a)).</li>
              <li><strong>Hohlkörper / Kelch mit Wandstärke:</strong> V = π · ∫<sub>a</sub><sup>b</sup> ((f<sub>außen</sub>(x))<sup>2</sup> − (f<sub>innen</sub>(x))<sup>2</sup>) dx (Differenz der Quadrate, <em>nicht</em> Quadrat der Differenz!).</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Die häufigsten 2 Abiturfehler:</strong><br>
              1) Das <strong>Quadrat (f(x))<sup>2</sup></strong> oder der Faktor <strong>π</strong> wird vergessen.<br>
              2) Bei Hohlkörpern wird fälschlich (f − g)<sup>2</sup> statt <strong>f<sup>2</sup> − g<sup>2</sup></strong> integriert!
            </div>
            <ul class="explain-list">
              <li><strong>Vorzeichen egal:</strong> Da f(x) quadriert wird, tragen auch Bereiche mit f(x) &lt; 0 positiv zum Volumen bei — es gibt keine „negativen Volumina“.</li>
              <li><strong>Einheiten prüfen:</strong> Sind x und f(x) in cm gegeben, erhält man V in cm<sup>3</sup> (1000 cm<sup>3</sup> = 1 Liter).</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "integral-apps", label: "← Zurück: Uneigentliche Integrale" },
        { id: "optimization", label: "Weiter: Extremwertprobleme (eA) →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 4.2 Extremwertprobleme mit Nebenbedingungen (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "optimization": {
      title: "Extremwertprobleme mit Nebenbedingungen",
      phase: "Q-Phase (eA / LK) · Optimierung",
      sections: [
        {
          title: "Anschauliche Idee & Split-Screen-Kopplung",
          html: `
            <p>Bei einem <strong>Extremwertproblem</strong> soll eine geometrische oder wirtschaftliche Größe (Fläche, Volumen, Oberfläche, Materialverbrauch) <strong>maximal oder minimal</strong> werden — unter Einhaltung einer geometrischen <strong>Nebenbedingung</strong>.</p>
            <p>Ziehe links per Pinch den freien Parameter (z.B. Eckpunkt u, Radius r oder Ausschnitt x) und beobachte gleichzeitig rechts die <strong>Zielfunktion Z(u)</strong>: Genau dort, wo die optimale Figur entsteht, erreicht Z(u) ein lokales Extremum mit <strong>Z′(u) = 0</strong>!</p>
          `
        },
        {
          title: "Die 3 klassischen Abitur-Modelle",
          html: `
            <ul class="explain-list">
              <li><strong>Rechteck unter Parabel f(x) = 4 − x<sup>2</sup>:</strong><br>
                HB: A(u, v) = 2u · v; NB: v = 4 − u<sup>2</sup> ⇒ <strong>Z(u) = 8u − 2u<sup>3</sup></strong> auf (0; 2) ⇒ Max bei u = √(4/3) ≈ 1,155.</li>
              <li><strong>Materialsparende Dose (V = 1000 cm<sup>3</sup>):</strong><br>
                HB: O(r, h) = 2πr<sup>2</sup> + 2πrh; NB: h = ${frac("V", "πr²")} ⇒ <strong>O(r) = 2πr<sup>2</sup> + ${frac("2V", "r")}</strong> ⇒ Min bei <strong>h = 2r</strong> (quadratischer Querschnitt!).</li>
              <li><strong>Schachtel aus Blech (s = 24 cm):</strong><br>
                NB: Grundfläche (s − 2x)<sup>2</sup>, Höhe x ⇒ <strong>V(x) = x·(s − 2x)<sup>2</sup></strong> auf (0; s/2) ⇒ Max bei <strong>x = s/6 = 4 cm</strong>.</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (6-Schritte-Methode)",
          html: `
            <ol class="explain-list">
              <li><strong>Hauptbedingung (HB):</strong> Formel für die zu optimierende Größe aufstellen (meist mit 2 Variablen).</li>
              <li><strong>Nebenbedingung (NB):</strong> Beziehung zwischen den Variablen aus Skizze / Text formulieren und nach einer Variable umstellen.</li>
              <li><strong>Zielfunktion Z(x) &amp; Definitionsbereich:</strong> NB in HB einsetzen; sinnvolles Intervall I festlegen!</li>
              <li><strong>Lokale Extrema:</strong> Z′(x) = 0 lösen und mit Z″(x) bzw. VZW überprüfen.</li>
              <li><strong>Randwertbetrachtung!</strong> Funktionswerte an den Intervallrändern prüfen — globales Extremum kann am Rand liegen!</li>
              <li><strong>Antwort im Sachkontext:</strong> Alle gesuchten Maße (auch die eliminierte Variable) mit Einheiten angeben.</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Vergessene Randwertprüfung!</strong> Im Niedersachsen-Abitur gibt die Prüfung des Definitionsbereichs und der Randwerte fast immer eigene Bewertungseinheiten — auch wenn das globale Optimum im Inneren liegt.
            </div>
            <ul class="explain-list">
              <li><strong>Symmetrie nutzen:</strong> Beim Rechteck unter einer geraden Funktion f(x) = f(−x) ist die Breite <strong>2u</strong> (nicht nur u!).</li>
              <li><strong>Probe durch Plausibilität:</strong> Bei der Konservendose ist das ideale Verhältnis immer Höhe = Durchmesser (h = 2r).</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Grundlagen: Extrema & f′, f″ (Jg. 11) →" },
        { id: "rotation3d", label: "← Zurück: 3D-Rotationskörper" }
      ]
    },

    // ------------------------------------------------------------------------
    // 5.1 Wachstumsmodelle & Differentialgleichungen (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "growth-ode": {
      title: "Wachstumsmodelle & Differentialgleichungen",
      phase: "Q-Phase (eA / LK) · Modellierung & DGL",
      sections: [
        {
          title: "Anschauliche Idee & Richtungsfeld",
          html: `
            <p>Eine <strong>Differentialgleichung (DGL)</strong> verknüpft einen Bestand f(t) direkt mit seiner momentanen Wachstumsrate f′(t).</p>
            <p>Die feinen schrägen Striche im Hintergrund bilden das <strong>Richtungsfeld</strong>: Jeder Strich zeigt in Punkt (t | y) genau die durch die DGL vorgeschriebene Steigung f′(t) an. Jede Lösungskurve schmiegt sich überall tangential an dieses Feld an!</p>
            <p>Ziehe den <strong>Anfangswert f<sub>0</sub></strong> auf der y-Achse oder die <strong>Sättigungsgrenze S</strong> direkt per Pinch und vergleiche exponentielles, beschränktes und <strong>logistisches Wachstum</strong>.</p>
          `
        },
        {
          title: "Die drei eA-Wachstumsmodelle im Vergleich",
          html: `
            <ul class="explain-list">
              <li><strong>Exponentiell:</strong> DGL <strong>f′(t) = k · f(t)</strong><br>
                Lösung: f(t) = f<sub>0</sub> · e<sup>kt</sup> &nbsp;(unbegrenzt; konstante Verdopplungszeit T<sub>2</sub> = ln(2)/k).</li>
              <li><strong>Beschränkt (Sättigung S):</strong> DGL <strong>f′(t) = k · (S − f(t))</strong><br>
                Lösung: f(t) = S − (S − f<sub>0</sub>) · e<sup>−kt</sup> &nbsp;(stärkstes Wachstum direkt am Anfang t = 0!).</li>
              <li><strong>Logistisch (eA-Schwerpunkt!):</strong> DGL <strong>f′(t) = k · f(t) · (S − f(t))</strong><br>
                Lösung: f(t) = ${frac("S · f<sub>0</sub>", "f<sub>0</sub> + (S − f<sub>0</sub>)·e<sup>−k·S·t</sup>")}<br>
                <strong>Wendepunkt exakt bei f(t<sub>W</sub>) = S / 2</strong> (maximale Wachstumsrate)!</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (DGL nachweisen & anwenden)",
          html: `
            <ol class="explain-list">
              <li><strong>Nachweis einer DGL-Lösung (eA-Standard!):</strong> Gegebene Funktion f(t) ableiten → linke Seite f′(t); f(t) in rechte Seite einsetzen → beide Terme algebraisch als identisch zeigen!</li>
              <li><strong>Parameter bestimmen:</strong> f(0) = f<sub>0</sub>, Asymptote lim<sub>t → ∞</sub> f(t) = S, und einen weiteren Messpunkt (t<sub>1</sub> | y<sub>1</sub>) einsetzen, um k mittels ln zu berechnen.</li>
              <li><strong>Maximale Wachstumsgeschwindigkeit:</strong> Beim logistischen Wachstum liegt diese stets auf halber Sättigungshöhe y = S/2 mit f′<sub>max</sub> = ${frac("1", "4")} k S<sup>2</sup>!</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Start oberhalb der Grenze (f<sub>0</sub> &gt; S):</strong> Ziehe f<sub>0</sub> einmal <em>über</em> die Sättigungsgrenze S! Sowohl beim beschränkten als auch beim logistischen Modell wird f′(t) negativ — der Bestand fällt monoton von oben gegen S (z.B. Abkühlung oder Überpopulation).
            </div>
            <ul class="explain-list">
              <li><strong>Bestand vs. Änderungsrate:</strong> Schalte oben <strong>„Rate f′(t)“</strong> ein: Bei logistischem Wachstum ist f′(t) eine symmetrische Glockenkurve mit Maximum bei t<sub>W</sub>!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "exp-log", label: "← Zurück: e- & ln-Funktionen" },
        { id: "reconstruction", label: "Weiter: Trassierung & Steckbrief →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 5.2 Trassierung & Steckbriefaufgaben (Q-Phase eA / LK)
    // ------------------------------------------------------------------------
    "reconstruction": {
      title: "Trassierung & Steckbriefaufgaben",
      phase: "Q-Phase (eA / LK) · Funktionsanpassung",
      sections: [
        {
          title: "Anschauliche Idee: C⁰, C¹ und C²-Übergänge",
          html: `
            <p>Bei einer <strong>Trassierung</strong> sollen zwei vorhandene Straßen, Gleise oder Achterbahnschienen möglichst sanft durch ein Übergangspolynom f(x) verbunden werden:</p>
            <ul class="explain-list">
              <li><strong>C⁰ (stetig / Grad 1):</strong> Die Kurven treffen sich in A und B — aber es entsteht ein <strong>Knick</strong> (Sprung in f′)!</li>
              <li><strong>C¹ (knickfrei / Grad 3):</strong> Auch die Steigungen f′ stimmen in A und B überein — aber die <strong>Krümmung f″ springt</strong> (abrupter Lenkradruck beim Fahren!).</li>
              <li><strong>C² (krümmungsruckfrei / Grad 5):</strong> Zusätzlich stimmen die Krümmungen f″ = 0 an den Geradenanschlüssen überein — absolut ruckfreier Übergang!</li>
            </ul>
          `
        },
        {
          title: "Bedingungs-Wörterbuch für Steckbriefaufgaben",
          html: `
            <div class="math-block">
              <span>Polynom Grad n hat <strong>n + 1</strong> Unbekannte ⇒ braucht <strong>n + 1</strong> Bedingungen!</span>
            </div>
            <ul class="explain-list">
              <li>„Graph geht durch P(x<sub>0</sub> | y<sub>0</sub>)“ ⇒ <strong>f(x<sub>0</sub>) = y<sub>0</sub></strong></li>
              <li>„knickfrei / Steigung m in x<sub>0</sub>“ ⇒ <strong>f′(x<sub>0</sub>) = m</strong></li>
              <li>„Hoch-/Tiefpunkt in E(x<sub>0</sub> | y<sub>0</sub>)“ ⇒ <strong>f(x<sub>0</sub>) = y<sub>0</sub></strong> und <strong>f′(x<sub>0</sub>) = 0</strong></li>
              <li>„krümmungsruckfrei an Gerade / Wendepunkt in x<sub>0</sub>“ ⇒ <strong>f″(x<sub>0</sub>) = 0</strong></li>
              <li>„achsensymmetrisch zur y-Achse“ ⇒ nur gerade Exponenten (a·x<sup>4</sup> + b·x<sup>2</sup> + c)!</li>
            </ul>
          `
        },
        {
          title: "Abitur-Rechenschema (LGS aufstellen & lösen)",
          html: `
            <ol class="explain-list">
              <li><strong>Grad bestimmen &amp; Ansatz notieren:</strong> Zähle alle unabhängigen Bedingungen (bei C²-Trassierung: 2 Punkte + 2 Steigungen + 2 Krümmungen = 6 Bedingungen ⇒ Grad 5!).</li>
              <li><strong>Ableitungen allgemein bilden:</strong> f(x), f′(x), f″(x) mit Koeffizienten a, b, c, … aufschreiben.</li>
              <li><strong>Gleichungen einsetzen:</strong> Jede Bedingung liefert eine lineare Gleichung des LGS.</li>
              <li><strong>LGS lösen &amp; Kontrolle:</strong> Mit Gauß-Verfahren (oder GTR/CAS) lösen, Funktionsterm angeben und im Sachkontext prüfen (z.B. keine unerwünschten Schlenker!).</li>
            </ol>
          `
        },
        {
          title: "Typische Fehler & Prüfungs-Tipps",
          html: `
            <div class="explain-warn-box">
              <strong>Krümmung ≠ nur f″(x) (eA-Feinheit!):</strong> Die exakte geometrische Krümmung ist κ(x) = f″(x) / (1 + (f′(x))<sup>2</sup>)<sup>3/2</sup>. Schließt man jedoch an eine <em>Gerade</em> (f″ = 0) an oder sind f′ bereits gleich, ist <strong>f″<sub>links</sub> = f″<sub>rechts</sub></strong> exakt äquivalent zu κ<sub>links</sub> = κ<sub>rechts</sub>!
            </div>
            <ul class="explain-list">
              <li><strong>Symmetrie spart Arbeit:</strong> Liegt ein Übergang punktsymmetrisch zum Ursprung, entfallen alle geraden Potenzen — statt 6 sind nur noch 3 Unbekannte zu lösen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "curve-sketch", label: "Grundlagen: f, f′, f″ & Wendepunkte →" },
        { id: "growth-ode", label: "← Zurück: Wachstumsmodelle & DGL" }
      ]
    },

    // ------------------------------------------------------------------------
    // 6.1 Uni-Math: 3D-Gebirge, Tangentialebene & Gradient
    // ------------------------------------------------------------------------
    "uni-surface": {
      title: "3D-Gebirge, Tangentialebene & Gradient",
      phase: "Über den Tellerrand · Analysis II (Uni)",
      sections: [
        {
          title: "Was sieht man hier? (Von 2D zu 3D)",
          html: `
            <p>In der Schule hängen Funktionen meist nur von <em>einer</em> Variable x ab (Kurve in 2D). An der Universität und in Naturwissenschaft/KI hängen Größen wie Temperatur, Luftdruck oder Kosten von <strong>zwei oder mehr Variablen</strong> ab: <strong>z = f(x, y)</strong> formt ein <strong>3D-Gebirge</strong>!</p>
            <p>Links oben siehst du dasselbe Gebirge von oben als <strong>Höhenlinien-Landkarte</strong> (wie beim Wandern). Schiebe den grünen Punkt P per Pinch über die Karte und drehe das 3D-Gebirge frei im Raum!</p>
          `
        },
        {
          title: "Brücke zum LK: Tangentialebene & Gradient ∇f",
          html: `
            <div class="math-block">
              <span>∇f(x<sub>0</sub>, y<sub>0</sub>) = ( ${frac("∂f", "∂x")} , ${frac("∂f", "∂y")} )</span>
            </div>
            <ul class="explain-list">
              <li><strong>Partielle Ableitungen f<sub>x</sub> und f<sub>y</sub>:</strong> Halte y fest und leite wie gewohnt nach x ab (blauer Pfeil) — und umgekehrt (violetter Pfeil).</li>
              <li><strong>Tangentialebene statt Tangente:</strong> Die beiden Tangenten spannen die grüne Ebene auf, die das Gebirge in P perfekt berührt.</li>
              <li><strong>Gradient ∇f (goldener Pfeil):</strong> Zeigt immer exakt <strong>senkrecht zu den Höhenlinien</strong> in Richtung des <strong>steilsten Anstiegs</strong>!</li>
              <li><strong>Sattelpunkt:</strong> Im Modus <em>Sattelpunkt</em> gilt im Ursprung f<sub>x</sub> = 0 und f<sub>y</sub> = 0 (waagerechte Ebene) — trotzdem geht es in x-Richtung bergauf und in y-Richtung bergab!</li>
            </ul>
          `
        },
        {
          title: "Wozu braucht man das? (KI & Maschinelles Lernen)",
          html: `
            <p>Wenn eine moderne <strong>Künstliche Intelligenz (Neuronales Netz)</strong> trainiert wird, sucht sie das tiefste Tal einer gigantischen „Fehler-Gebirgslandschaft“ mit Millionen von Variablen.</p>
            <p>Dabei nutzt sie exakt den <strong>Gradientenabstieg (Gradient Descent)</strong>: Sie geht Schritt für Schritt in Richtung <strong>−∇f</strong> (steilster Abstieg) bergab — genau wie die <strong>Murmel (KI −∇f)</strong> im Dock oben!</p>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Sattelpunkt-Falle:</strong> Wähle <em>Sattelpunkt</em>, stelle P nahe an (0 | 0) und starte die Murmel — sie rutscht seitlich vom Pass herunter!</li>
              <li><strong>Lokale vs. globale Täler:</strong> Starte die Murmel auf <em>Gipfel &amp; Täler</em> an zwei verschiedenen Stellen — je nach Startpunkt landet sie in unterschiedlichen Tälern.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Tangente in 2D (Jg. 11) →" },
        { id: "uni-fourier", label: "Weiter Uni-Math: Fourier-Kreise →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 6.2 Uni-Math: Fourier-Epizykel
    // ------------------------------------------------------------------------
    "uni-fourier": {
      title: "Fourier-Epizykel: Kreise zeichnen jede Figur",
      phase: "Über den Tellerrand · Fourier-Analysis (Uni)",
      sections: [
        {
          title: "Die faszinierende Idee von Joseph Fourier",
          html: `
            <p>Joseph Fourier entdeckte 1822 etwas scheinbar Unmögliches: <strong>Jede periodische Welle — ja sogar jede beliebige geschlossene Zeichnung — lässt sich als Summe perfekt runder Kreisbewegungen (Sinus &amp; Cosinus) darstellen!</strong></p>
            <p>Jeder Kreis dreht sich mit einem ganzzahligen Vielfachen der Grundfrequenz (1ω, 2ω, 3ω, …) und hängt an der Spitze des vorherigen Kreises (<strong>Epizykel</strong>). Gemeinsam zeichnet die letzte Spitze wie durch Magie Rechtecke, Herzen oder deine eigene Skizze!</p>
          `
        },
        {
          title: "Formel & Gibbs-Phänomen",
          html: `
            <div class="math-block">
              <span>f(t) = a<sub>0</sub> + Σ (a<sub>k</sub>·cos(kt) + b<sub>k</sub>·sin(kt)) &nbsp;≈&nbsp; Σ c<sub>k</sub>·e<sup>i·k·t</sup></span>
            </div>
            <ul class="explain-list">
              <li><strong>Rechteckwelle:</strong> Braucht nur ungerade Frequenzen (1, 3, 5, …) mit abnehmenden Radien 1/1, 1/3, 1/5, …</li>
              <li><strong>Gibbs-Phänomen:</strong> An harten Sprungstellen (Rechteck, Sägezahn) verschwinden kleine „Überschwinger-Ohren“ (~9 %) selbst bei vielen Kreisen nie vollständig!</li>
              <li><strong>Dreieckswelle:</strong> Da es keine Sprünge gibt, fallen die Radien mit 1/k² extrem schnell ab — schon N = 3 sieht fast perfekt aus!</li>
            </ul>
          `
        },
        {
          title: "Wozu braucht man das? (MP3, JPEG, WLAN & MRT)",
          html: `
            <ul class="explain-list">
              <li><strong>MP3-Musik &amp; Audio-Equalizer:</strong> Zerlegt Schallwellen per schneller Fourier-Transformation (FFT) in Frequenzen und lässt unhörbare kleine Kreise einfach weg.</li>
              <li><strong>JPEG-Bilder:</strong> Speichert statt einzelner Pixel nur die wichtigsten 2D-Wellen-Koeffizienten — senke im Modus <em>★ Eigene Form</em> den Regler N auf 5, um Datenkompression live zu sehen!</li>
              <li><strong>Medizin &amp; Technik:</strong> Ohne Fourier-Analysis gäbe es weder MRT-Aufnahmen noch 5G/WLAN oder Rauschunterdrückung (ANC-Kopfhörer).</li>
            </ul>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Eigene Handschrift zerlegen:</strong> Tippe oben auf <strong>★ Eigene Form</strong>, halte den Finger/Pinch gedrückt und male einen Buchstaben, Stern oder Blitz — sofort berechnet der Browser live die echte Diskrete Fourier-Transformation (DFT)!</li>
              <li><strong>Kompressions-Test:</strong> Ziehe N danach von 30 langsam herunter auf 4 und beobachte, wie Details verschwinden.</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "uni-taylor", label: "Weiter Uni-Math: Taylor-Polynome →" },
        { id: "uni-surface", label: "← Zurück: 3D-Gebirge & Gradient" }
      ]
    },

    // ------------------------------------------------------------------------
    // 6.3 Uni-Math: Taylor-Polynome & Konvergenzradius
    // ------------------------------------------------------------------------
    "uni-taylor": {
      title: "Taylor-Polynome & Konvergenzradius",
      phase: "Über den Tellerrand · Analysis I & II (Uni)",
      sections: [
        {
          title: "Wie rechnet dein Taschenrechner sin(1,2) oder e^0,5?",
          html: `
            <p>Ein Computerchip kann im Kern nur <strong>addieren und multiplizieren</strong> — er kennt also eigentlich nur <strong>Polynome</strong>! Die geniale Lösung stammt von Brook Taylor: Man baut ein Polynom T<sub>n</sub>(x), das in einem Punkt x<sub>0</sub> denselben Funktionswert, dieselbe Steigung, dieselbe Krümmung und dieselben höheren Ableitungen besitzt wie f(x).</p>
            <p>Für <strong>n = 1</strong> ist T<sub>1</sub>(x) exakt die aus Klasse 11 bekannte <strong>Tangente</strong>! Mit jedem weiteren Grad schmiegt sich T<sub>n</sub>(x) weiter an die Kurve an.</p>
          `
        },
        {
          title: "Taylor-Formel & Konvergenzradius R",
          html: `
            <div class="math-block">
              <span>T<sub>n</sub>(x) = f(x<sub>0</sub>) + f′(x<sub>0</sub>)(x−x<sub>0</sub>) + ${frac("f″(x<sub>0</sub>)", "2!")}(x−x<sub>0</sub>)<sup>2</sup> + … + ${frac("f<sup>(n)</sup>(x<sub>0</sub>)", "n!")}(x−x<sub>0</sub>)<sup>n</sup></span>
            </div>
            <ul class="explain-list">
              <li><strong>Überall konvergent (R = ∞):</strong> Bei <strong>sin(x)</strong> und <strong>e<sup>x</sup></strong> lässt sich jeder beliebige x-Wert beliebig genau treffen, wenn n groß genug ist.</li>
              <li><strong>Endlicher Konvergenzradius R:</strong> Bei <strong>ln(1 + x)</strong> liegt eine Polstelle bei x = −1 → das Polynom konvergiert nur im symmetrischen Intervall (x<sub>0</sub> − R ; x<sub>0</sub> + R) mit R = 1 + x<sub>0</sub>!</li>
            </ul>
          `
        },
        {
          title: "Das Geheimnis von 1 / (1 + x²) — Komplexe Zahlen!",
          html: `
            <div class="explain-warn-box">
              <strong>Echter Uni-Aha-Moment:</strong> Schalte auf <strong>1 / (1 + x²)</strong> und ziehe n auf 16! Die blaue Kurve ist auf ganz ℝ völlig glatt und ohne Polstelle — trotzdem explodiert das Polynom ab <strong>|x − x<sub>0</sub>| &gt; R = √(1 + x<sub>0</sub>²)</strong>!
            </div>
            <p>Der Grund liegt in den <strong>komplexen Zahlen ℂ</strong>: Setzt man x = ±i ein, wird der Nenner 1 + i² = 0! Der Konvergenzradius ist exakt der Abstand von x<sub>0</sub> zu diesen unsichtbaren Polstellen in der komplexen Ebene!</p>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Tangenten-Brücke:</strong> Stelle bei <strong>sin(x)</strong> Grad n = 1 ein (das ist die bekannte Kleinwinkelnäherung sin(x) ≈ x aus der Physik!), dann erhöhe Schritt für Schritt auf n = 3, 5, 7, 11.</li>
              <li><strong>Konvergenzmauer verschieben:</strong> Ziehe bei <strong>ln(1 + x)</strong> oder <strong>1/(1 + x²)</strong> den grünen Punkt x<sub>0</sub> nach rechts — beobachte, wie der Konvergenzradius R mitwächst!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "diff-basics", label: "Schul-Brücke: Tangente & Ableitung →" },
        { id: "uni-chaos", label: "Weiter Uni-Math: 3D-Chaos & Hopf →" }
      ]
    },

    // ------------------------------------------------------------------------
    // 6.4 Uni-Math: 3D-Chaos & Hopf-Bifurkation
    // ------------------------------------------------------------------------
    "uni-chaos": {
      title: "3D-Chaos (Attraktoren) & Hopf-Bifurkation",
      phase: "Über den Tellerrand · Dynamische Systeme (Uni)",
      sections: [
        {
          title: "Vom Schul-Wachstum zum Schmetterlingseffekt",
          html: `
            <p>Im LK beschreiben Differentialgleichungen wie y′ = k·y einfaches Wachstum (1 Variable). Koppelt man jedoch <strong>drei nichtlineare Differentialgleichungen</strong> — wie der Meteorologe Edward Lorenz 1963 für Luftströmungen in der Atmosphäre — entsteht etwas völlig Neues: <strong>Deterministisches Chaos</strong>!</p>
            <p>Obwohl jede Bahn zu 100 % eindeutig durch die Gleichungen festgelegt ist, führt schon eine winzige Änderung am Start (<strong>Δ<sub>0</sub> = 0,002</strong> zwischen Punkt A und B) nach kurzer Zeit zu völlig verschiedenen Zukünften.</p>
          `
        },
        {
          title: "Seltsame Attraktoren (Lorenz & Aizawa)",
          html: `
            <ul class="explain-list">
              <li><strong>Lorenz-Schmetterling:</strong> Die Trajektorie verlässt den begrenzten 3D-Bereich nie, schneidet sich aber auch nie selbst und wechselt unvorhersagbar zwischen beiden „Flügeln“.</li>
              <li><strong>Aizawa-Attraktor:</strong> Ein geometrisch faszinierender 3D-Torus mit zentralem Wirbelkanal — drehe das Modell per 1× Pinch und schaue direkt in den Tunnel hinein!</li>
              <li><strong>Wettervorhersage:</strong> Genau deshalb sind Wetterberichte über ~10–14 Tage hinaus prinzipiell begrenzt — selbst mit beliebig schnellen Supercomputern.</li>
            </ul>
          `
        },
        {
          title: "2D-Vektorfeld & Hopf-Bifurkation",
          html: `
            <p>Im 3. Tab siehst du ein 2D-Strömungsfeld mit dem Kipppunkt-Parameter <strong>μ</strong>:</p>
            <ul class="explain-list">
              <li><strong>μ ≤ 0 (Stabile Senke):</strong> Alle Partikel strudeln in den Ruhezustand (0 | 0) — Schwingungen sterben aus.</li>
              <li><strong>μ &gt; 0 (Hopf-Bifurkation!):</strong> Der Ursprung wird instabil und es entsteht schlagartig ein <strong>stabiler Grenzzyklus</strong> (grüner Kreis r = √μ) — ein Modell für Herzschlag, Neuronenfeuer, Geigensaiten oder Flügelflattern!</li>
            </ul>
          `
        },
        {
          title: "Zum Ausprobieren im Unterricht",
          html: `
            <ul class="explain-list">
              <li><strong>Schmetterlingseffekt live:</strong> Tippe auf <em>Neu starten (Δ₀ = 0,002)</em> — erst fliegen der grüne Punkt A und der rote Punkt B exakt aufeinander, plötzlich springt einer auf den anderen Flügel!</li>
              <li><strong>Kipppunkt auslösen:</strong> Im Modus <em>Hopf-Bifurkation</em> den Regler μ von −0,5 langsam über 0 ziehen und per Pinch neue Partikel ins Feld setzen!</li>
            </ul>
          `
        }
      ],
      related: [
        { id: "growth-ode", label: "Schul-Brücke: Wachstums-DGL & Richtungsfeld →" },
        { id: "uni-surface", label: "← Zurück: 3D-Gebirge & Gradient" }
      ]
    }
  };
})(window);
