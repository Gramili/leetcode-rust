// Coin Change: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const pieces = (n) => `${n} ${plural(n, "kovanica", "kovanice", "kovanica")}`;
  /** Uz „sa“: sa jednom kovanicom, sa 2 kovanice, sa 5 kovanica. */
  const withPieces = (n) => (n === 1 ? "jednom kovanicom" : pieces(n));
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const list = (a) => (a.length < 2 ? String(a[0]) : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const MAX_AMOUNT = 20, MAX_COINS = 4;

  // ---------- račun ----------
  /** Najmanji broj za svaki iznos do traženog; Infinity kad ne može. */
  function fewestAll(coins, amount) { const t = [0]; for (let s = 1; s <= amount; s++) t.push(1 + Math.min(Infinity, ...coins.filter((c) => c <= s).map((c) => t[s - c]))); return t; }
  const answerOf = (t, amount) => (t[amount] === Infinity ? -1 : t[amount]);
  /** Jedan najkraći izbor, od krupnijih ka sitnijim. */
  function bestSum(coins, amount) { const t = fewestAll(coins, amount), out = []; for (let s = amount; s > 0;) { const c = coins.find((q) => q <= s && t[s - q] === t[s] - 1); out.push(c); s -= c; } return out.sort((a, b) => b - a); }
  function greedySum(coins, amount) { const out = []; let left = amount; for (const c of [...coins].sort((a, b) => b - a)) while (c <= left) { out.push(c); left -= c; } return { parts: out, left }; }

  /** Zbir kao tekst; kad je delova mnogo, jednaki su spojeni. */
  const sumText = (parts) => (parts.length < 8 ? parts.join(" + ") : [...new Set(parts)].map((c) => `${parts.filter((x) => x === c).length} × ${c}`).join(" + "));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Kovanice u jednom redu; `look` kaže stanje svake. */
  const purse = (coins, y, look, x = 110) => [label("pl", 20, y + 22, "kovanice"), ...coins.map((c, i) => mark.cell("p" + i, x + i * 52, y, 44, 32, c, { size: 17, state: look(i) }))];
  /** Iznos kao traka: širina kovanice je baš njena vrednost. */
  function bar(y, amount, parts, state) {
    const u = Math.min(40, 700 / amount), x0 = (W - amount * u) / 2, m = [];
    let at = 0;
    parts.forEach((c, i) => { m.push(mark.cell("b" + i, x0 + at * u, y, c * u - 2, 40, c, { size: c * u < 26 ? 13 : 18, state })); at += c; });
    if (at < amount) m.push(mark.cell("rest", x0 + at * u, y, (amount - at) * u - 2, 40, amount - at, { size: (amount - at) * u < 26 ? 13 : 18, state: "ghost" }));
    return m;
  }
  /** Polje za svaki iznos od 0 do traženog; broj iznad polja je iznos. */
  const SX = (s, amount) => (W - (amount + 1) * 35 + 3) / 2 + s * 35;
  const sums = (key, y, amount, look) => range(amount + 1).map((s) => { const o = look(s); return mark.cell(key + s, SX(s, amount), y, 32, 32, o.text ?? "", { size: 16, state: o.state }); });
  const ruler = (y, amount) => range(amount + 1).map((s) => label("r" + s, SX(s, amount) + 16, y, s, { anchor: "middle", size: 12 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najkrupnija prvo ume da zapadne u ćorsokak", height: 310,
    lead: "Date su vrednosti kovanica i <b>iznos</b>. Od koliko <b>najmanje</b> kovanica se iznos može sastaviti tačno? Svake kovanice ima koliko god treba. Kad ne može nikako, odgovor je −1.",
    frames({ coins, amount }) {
      const f = [], t = fewestAll(coins, amount), ans = answerOf(t, amount);
      if (!amount) {
        f.push({ parts: [], note: "iznos je 0", say: "Iznos je nula. Nema šta da se plati." });
        f.push({ parts: [], note: "odgovor: 0", done: true, answer: 0, say: "Odgovor je <b>0</b>: nijedna kovanica. To nije isto što i −1, jer se iznos 0 može platiti." });
        return f;
      }
      const g = greedySum(coins, amount), b = ans > 0 ? bestSum(coins, amount) : null;
      f.push({ parts: [], note: `treba sastaviti ${amount}`, say: `Treba platiti ${amount}. Traka je dugačka koliko i iznos, a kovanica koliko i njena vrednost. Cilj je da se traka popuni tačno, sa što manje delova.` });
      f.push({ parts: g.parts, state: g.left || (b && b.length < g.parts.length) ? "compare" : "seen", note: g.left ? `ostaje ${g.left}, a tako mala kovanica ne postoji` : pieces(g.parts.length), say: `Prva pomisao: uzmi najkrupniju koja staje, pa isto sa ostatkom. ${g.parts.length ? `To daje ${sumText(g.parts)}.` : "Ovde ne staje nijedna."} ${g.left ? `Ostaje ${g.left}, i to se više ne može platiti. Da li to znači da odgovora nema?` : b.length < g.parts.length ? `Iznos je plaćen sa ${withPieces(g.parts.length)}. Da li može sa manje?` : "Ovde je to i najmanje moguće, ali nije pravilo: probaj početni primer."}` });
      if (b && (g.left || b.length < g.parts.length)) f.push({ parts: b, state: "found", note: pieces(b.length), say: `${g.left ? "Ne znači." : "Može."} Izbor ${sumText(b)} plaća ${amount} sa ${withPieces(b.length)}. ${b[0] < g.parts[0] ? `Najkrupnija kovanica, ${g.parts[0]}, u njemu uopšte ne učestvuje.` : "Početak je isti, ali se ostatak deli drugačije."} Zato pohlepni izbor nije tačan.` });
      const rows = coins.map((c, i) => ({ c, i, left: amount - c })), can = rows.filter((r) => r.left >= 0);
      f.push({ parts: [], rows, best: t[amount] - 1, t, say: `${b ? "Zato krenimo" : g.left ? "Ne mora da znači, pa krenimo" : "Krenimo"} sa kraja. Neka kovanica mora da bude poslednja stavljena. Pre nje je plaćen manji iznos: ${can.length ? `${list([...new Set(can.map((r) => r.left))])}.` : "ali ovde je svaka kovanica veća od celog iznosa."} ${can.length ? "Kad bismo za svaki od tih iznosa već znali najmanji broj, ostalo bi samo da se izabere najbolji i doda jedna kovanica." : ""}` });
      f.push({ parts: b ?? [], state: "found", done: true, answer: ans, note: `odgovor: ${ans}`, say: b ? `Odgovor je <b>${ans}</b>. Traži se samo broj kovanica, a ne i koje su.` : `Odgovor je <b>−1</b>. ${can.length ? "Nijedan od manjih iznosa ne može da se plati, pa ne može ni ovaj." : "Nijedna kovanica ne staje."}` });
      return f;
    },
    draw(f, { coins, amount }) {
      const m = purse(coins, 20, () => "idle");
      if (f.rows) {
        m.push(center("t", 90, `poslednja kovanica, i šta je plaćeno pre nje`, 16));
        f.rows.forEach((r, j) => {
          const w = 160, x = (W - f.rows.length * w + 16) / 2 + j * w, v = r.left < 0 ? null : f.t[r.left], ok = v != null && v < Infinity;
          m.push(label("rl" + j, x + 72, 122, r.left < 0 ? `${r.c} ne staje` : `${amount} − ${r.c} = ${r.left}`, { anchor: "middle" }), mark.cell("r" + j, x, 134, 144, 42, ok ? `${v} + 1 = ${v + 1}` : "ne može", { size: 17, state: ok ? (v === f.best ? "found" : "compare") : "dim" }));
        });
        m.push(label("rn", W / 2, 210, "u polju: najmanji broj za taj ostatak, i još jedna", { anchor: "middle" }));
        return m;
      }
      if (amount) m.push(...bar(100, amount, f.parts, f.state));
      m.push(center("c", 190, f.note, f.done ? 22 : 17));
      if (f.done && f.parts.length) m.push(center("e", 230, `${amount} = ${sumText(f.parts)}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Uz kovanice 1, 2 i 5 iznos 11 se plaća sa tri: 5 + 5 + 1. Uz samu kovanicu od 2 iznos 3 ne može da se plati, pa je odgovor −1. Vrednosti ima najviše 12, a iznos je najviše 10.000. Vrednost pojedine kovanice sme da bude i mnogo veća od iznosa, sve do 2.147.483.647.</p>`],
      ["Zašto pohlepni izbor greši", `
        <p>Kod pravog novca „najkrupnija prvo“ obično radi, jer su vrednosti tako birane. Zadatak to ne obećava. Greška ima dva oblika:</p>
        <ul><li><b>Previše kovanica.</b> Uz 1, 4 i 5 za iznos 8 uzme 5 + 1 + 1 + 1, a dovoljno je 4 + 4.</li>
        <li><b>Ne nađe ništa.</b> Uz 4, 5 i 7 za iznos 13 uzme 7 + 5 i ostane 1. A 5 + 4 + 4 postoji.</li></ul>
        <p>Više o tome kad takav izbor sme: ${concept("pohlepni-izbor", "Pohlepni izbor")}.</p>`],
      ["Ključno zapažanje", `
        <p>Kad se iz najkraćeg izbora skine bilo koja kovanica c, ono što ostane je najkraći izbor za iznos − c. Da nije, zamenili bismo ga kraćim, i ceo izbor bi bio kraći. Zato je odgovor za iznos za jedan veći od najboljeg odgovora među iznosima manjim za jednu kovanicu. To koriste sva rešenja osim prvog.</p>`],
      ["Veza sa zadatkom o kvadratima", `
        <p>U zadatku <a href="../leetcode_0279_perfect_squares/index.html">Perfect Squares</a> je pitanje isto, samo su vrednosti baš svi kvadrati. Tamo postoji teorema koja daje odgovor bez traženja. Ovde su vrednosti proizvoljne, pa takve prečice nema.</p>`],
      ["Zamke", `
        <ul><li><b>Iznos 0.</b> Odgovor je 0, a ne −1.</li>
        <li><b>„Ne može“ mora da ima svoju oznaku.</b> Ako se ona sabira sa 1, ne sme da izađe iz tipa: <code>i32::MAX + 1</code> prekida program u razvojnoj verziji, a u konačnoj postane negativan broj i pobedi u svakom poređenju.</li>
        <li><b>Ogromna kovanica.</b> Zbir iznosa i kovanice može da ne stane u <code>i32</code>. Oduzimanje posle provere da kovanica staje nema taj problem.</li></ul>`],
    ],
  };

  // ---------- 1. isprobavanje ----------
  function explore(coins, amount) {
    const cs = [...coins].sort((a, b) => b - a), out = [], take = cs.map(() => null);
    let best = amount + 1;
    const push = (o) => out.push({ take: [...take], best, ...o });
    (function pay(i, rest, used) {
      if (!rest) { best = used; push({ kind: "found", used, rest }); return; }
      if (i === cs.length) { push({ kind: "dead", used, rest }); return; }
      for (let q = Math.floor(rest / cs[i]); q >= 0; q--) {
        const left = rest - q * cs[i];
        take[i] = q;
        if (used + q + (left > 0 ? 1 : 0) >= best) { push({ kind: "cut", used: used + q, rest: left, at: i }); break; }
        pay(i + 1, left, used + q);
      }
      take[i] = null;
    })(0, amount, 0);
    return { cs, out, best };
  }
  const search = {
    id: "isprobavanje", tab: "1. Isprobavanje", name: "Isprobavanje sa odsecanjem", file: "search", technique: ["Backtracking", "Pruning"], title: "Najkrupnija prvo, ali uz povratak nazad", height: 340,
    time: "O(nᵏ)", space: "O(k)",
    lead: "Za svaku kovanicu, od najkrupnije, proba se svaki mogući broj komada, od najvećeg naniže. Tako se dobar izbor nađe rano, a posle se napušta svaka grana koja ne može da bude bolja od njega.",
    pro: "Na uobičajenim vrednostima gotovo odmah stigne do odgovora; bez tabele, pa memorija ne zavisi od iznosa", con: "Kad odgovora nema, ili su vrednosti bliske, posao raste eksponencijalno sa brojem kovanica",
    why: [["Prednost", "Kod pravog novca je najbrže od svih, i to mnogo."], ["Mana", "Bez nađenog izbora nema čime da odseca, pa isproba sve."]],
    frames({ coins, amount }) {
      const { cs, out, best } = explore(coins, amount), f = [];
      f.push({ take: cs.map(() => null), rest: amount, used: 0, best: amount + 1, tried: 0, hl: ["coins.sort_unstable_by(|a, b| b.cmp(a));", "let mut best = amount + 1;"], say: `Kovanice se urede od najkrupnije: ${cs.join(", ")}. Kao „još ništa nije nađeno“ služi ${amount + 1}, jer toliko kovanica nikad ne treba.` });
      const text = (e) => cs.map((c, i) => [e.take[i], c]).filter(([q]) => q).map(([q, c]) => `${q} × ${c}`).join(" + ") || "ništa";
      out.forEach((e, j) => {
        const first = out.findIndex((o) => o.kind === e.kind) === j;
        f.push({ ...e, tried: j + 1, hl: e.kind === "found" ? ["*best = used;"] : e.kind === "dead" ? ["let Some((&coin, smaller)) = coins.split_first() else {"] : ["if used + take + i32::from(left > 0) >= *best {"],
          say: e.kind === "found" ? `${text(e) === "ništa" ? "Iznos je nula, pa ne treba ništa" : `${text(e)} plaća tačno ${amount}`}. Ukupno: ${pieces(e.used)}, ${j && out.slice(0, j).some((o) => o.kind === "found") ? "manje nego dosad" : "i to je prvi nađen izbor"}. ${first ? "Od sada sve što ne može ispod tog broja otpada." : ""}`
            : e.kind === "dead" ? `${text(e)[0].toUpperCase()}${text(e).slice(1)}: ostaje ${e.rest}, a kovanica više nema. ${first ? "Vraćamo se na poslednju odluku i uzimamo jednu manje." : "Nazad."}`
            : `${text(e)[0].toUpperCase()}${text(e).slice(1)}: ${e.rest ? `već ${pieces(e.used)}, a za ostatak ${e.rest} treba bar još jedna. Bolje od ${e.best} ne može` : `to je ${pieces(e.used)}, a toliko već imamo`}. ${first ? `Ko uzme manje kovanica vrednosti ${cs[e.at]}, mora da doda bar toliko sitnijih, pa se i te mogućnosti preskaču.` : "Grana se napušta."}` });
      });
      const ans = best > amount ? -1 : best, last = f.at(-1);
      f.push({ ...last, done: true, answer: ans, hl: ["if best > amount { -1 } else { best }"], say: ans < 0 ? `Isprobano je sve, a ništa nije nađeno. Odgovor je <b>−1</b>. Pošto prvog izbora nema, nijedna grana nije mogla da se odseče.` : `Više nema šta da se proba. Odgovor je <b>${ans}</b>, posle ${out.length} ${plural(out.length, "završene grane", "završene grane", "završenih grana")}.` });
      return f;
    },
    draw(f, { coins, amount }) {
      const cs = [...coins].sort((a, b) => b - a), m = [label("h1", 20, 24, "kovanica"), label("h2", 110, 24, "komada")];
      cs.forEach((c, i) => m.push(mark.cell("c" + i, 20, 34 + i * 46, 60, 36, c, { size: 18, state: f.at === i ? "active" : "idle" }), mark.cell("q" + i, 110, 34 + i * 46, 60, 36, f.take[i] ?? "", { size: 18, state: f.done ? "dim" : f.take[i] == null ? "ghost" : f.kind === "found" ? "found" : f.kind ? "compare" : "seen" })));
      m.push(label("k1", 260, 56, `završenih grana: ${f.tried}`, { size: 16 }), label("k2", 260, 88, `najbolje dosad: ${f.best > amount ? "još ništa" : f.best}`, { size: 16 }));
      if (f.done) m.push(center("d", 260, `odgovor: ${f.answer}`, 22));
      else {
        m.push(label("k3", 260, 120, f.kind === "found" ? "popunjeno tačno" : f.kind === "dead" ? "ostatak ne može da se plati" : f.kind === "cut" ? "ne može bolje, napušta se" : "traka je iznos koji treba platiti", { size: 16 }));
        if (amount) m.push(...bar(240, amount, f.take.flatMap((q, i) => Array(q ?? 0).fill(cs[i])), f.kind === "found" ? "found" : "compare"));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pohlepni izbor nije tačan, ali je dobar <b>prvi pokušaj</b>. Ovo rešenje kreće od njega, pa se posle vraća i menja odluke, od poslednje ka prvoj. To je ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Kada se grana napušta", `
        <p>Ako je uzeto <code>used + take</code> kovanica i nešto je ostalo, treba bar još jedna. Kad je to već jednako najboljem nađenom broju, grana ne može da ga popravi. To je ${concept("odsecanje", "odsecanje")}.</p>
        <p>Petlja se tada prekida, a ne prelazi samo na sledeći broj. Razlog: ko uzme jednu krupnu manje, mora njenu vrednost da nadoknadi kovanicama koje nisu krupnije, dakle bar jednom. Ukupan broj zato ne može da padne.</p>`],
      ["Zašto je tačno", `
        <p>Bez odsecanja bi se prošli svi izbori. Odseca se samo ono što ne može da bude <b>manje</b> od najboljeg nađenog. Najmanji mogući broj se dakle nikad ne preskoči.</p>`],
      ["Gde se raspada", `
        <ul><li><b>Odgovora nema.</b> Uz same parne kovanice i neparan iznos se isproba svaki izbor, a nijedan ne uspe.</li>
        <li><b>Vrednosti su bliske.</b> Uz dvanaest kovanica od 411 do 422 i iznos 9.864 svaki izbor ima oko 24 komada, pa granica ništa ne odseca. Na računaru na kom je mereno, taj jedan ulaz je trajao skoro sedam sekundi, a tabeli je trebalo manje od desetog dela milisekunde.</li></ul>`],
      ["Složenost", `
        <p>Neka je n iznos, a k broj vrednosti. <b>Vreme, O(nᵏ)</b> u najgorem slučaju: za svaku vrednost postoji do n + 1 mogućnosti. <b>Memorija, O(k)</b>, za dubinu rekurzije, najviše 13 poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>split_first</code> uz ${concept("let-else", "let else")} razdvaja sledeću vrednost od ostalih, i ujedno obradi slučaj kad ih više nema. Vidi ${concept("split-first", "split_first")}.</li>
        <li>Najbolji broj je <code>&amp;mut i32</code> koji ide kroz sve pozive. Funkcija unutar funkcije ne vidi promenljive spolja, pa mora da ga dobije kao parametar.</li>
        <li><code>take * coin</code> ne može da izađe iz tipa, jer je <code>take</code> najviše <code>rest / coin</code>.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela po iznosu", file: "table", best: true, technique: ["Dynamic programming", "Knapsack"], title: "Kovanica po kovanica, najmanji broj za svaki iznos", height: 320,
    time: "O(k · n)", space: "O(n)",
    lead: "Polje s čuva najmanji broj kovanica za iznos s. Svaka nova vrednost ponudi drugi put: najbolje za s − vrednost, i još jedna. Čita se i piše deo po deo, a svaki deo je dugačak koliko i vrednost.",
    pro: "Isti posao za svaki ulaz iste veličine, bez iznenađenja; procesor obrađuje osam iznosa odjednom", con: "Popuni celu tabelu i kad je odgovor očigledan; kod sitnih kovanica dobit od osam odjednom nestane",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju, a među rešenjima sa tom složenošću i najbrže za najveće iznose."], ["Kada ne", "Za ogroman iznos i nekoliko krupnih vrednosti tabela je prevelika. Tada je bolje isprobavanje."]],
    frames({ coins, amount }) {
      const f = [], t = Array(amount + 1).fill(Infinity), SET = "*now = (*now).min(old + 1);", LOOP = "for start in (coin..=amount).step_by(coin) {";
      t[0] = 0;
      f.push({ t: [...t], hl: ["fewest[0] = 0;"], say: `Za iznos 0 ne treba nijedna kovanica. ${amount ? "Za ostale se još ne zna, pa su polja prazna. U kodu tu stoji broj <code>never</code>, veći od svakog mogućeg odgovora." : ""}` });
      let blocks = 0;
      coins.forEach((c, i) => {
        if (c > amount) { f.push({ t: [...t], coin: i, skip: true, hl: [LOOP], say: `Kovanica ${c} je veća od iznosa. Opseg od ${c} do ${amount} je prazan, pa se petlja ne izvrši nijednom.` }); return; }
        for (let start = c; start <= amount; start += c) {
          const end = Math.min(start + c - 1, amount), cand = range(end - start + 1).map((d) => t[start - c + d] + 1), better = cand.map((v, d) => v < t[start + d]);
          cand.forEach((v, d) => { if (v < t[start + d]) t[start + d] = v; });
          const won = range(cand.length).filter((d) => better[d]).map((d) => start + d), span = (a, b) => (a === b ? `polje ${a}` : `polja od ${a} do ${b}`);
          blocks++;
          f.push({ t: [...t], coin: i, start, end, cand, better, hl: start === c ? [LOOP, SET] : [SET],
            say: `${start === c ? `Kovanica ${c}. ` : ""}${blocks === 1 ? `Za ${span(start, end)} se čita deo tik ispred, ${span(start - c, end - c)}, i svakom broju se doda jedna kovanica.` : `Za ${span(start, end)} ${start === end ? "čita se" : "čitaju se"} ${span(start - c, end - c)}.`} ${won.length ? `${won.length === cand.length && won.length > 1 ? "Sva se popravljaju" : `Bolje je za ${won.length > 1 ? "iznose" : "iznos"} ${list(won)}`}.` : cand.every((v) => v === Infinity) ? "Tamo je sve prazno, pa nema šta da se doda." : "Ništa se ne popravlja: raniji brojevi su isti ili manji."}${start === 2 * c && won.length && i === 0 ? ` Pročitani deo već sadrži kovanicu ${c}, pa se ovako uzima i druga ista.` : ""}` });
        }
      });
      const ans = answerOf(t, amount);
      f.push({ t: [...t], done: true, answer: ans, hl: ["if fewest[amount] == never {"], say: ans < 0 ? `Polje ${amount} je ostalo prazno. Nijedan izbor ne daje taj iznos, pa je odgovor <b>−1</b>.` : `U polju ${amount} piše <b>${ans}</b>.${amount ? " Usput su rešeni i svi manji iznosi." : ""}` });
      return f;
    },
    draw(f, { coins, amount }) {
      const on = (s, a, b) => f.start != null && s >= a && s <= b, c = coins[f.coin];
      const m = [...purse(coins, 20, (i) => (i === f.coin ? "active" : f.done || i < (f.coin ?? 0) ? "seen" : "idle")), ...ruler(92, amount),
        ...sums("f", 100, amount, (s) => ({ text: f.t[s] === Infinity ? "" : f.t[s], state: f.done && s === amount ? (f.answer < 0 ? "compare" : "found") : on(s, f.start, f.end) ? "active" : on(s, f.start - c, f.end - c) ? "compare" : f.t[s] === Infinity ? "ghost" : "seen" }))];
      if (f.start != null) {
        m.push(...f.cand.map((v, d) => mark.cell("n" + (f.start + d), SX(f.start + d, amount), 184, 32, 32, v === Infinity ? "" : v, { size: 16, state: f.better[d] ? "found" : v === Infinity ? "ghost" : "dim" })));
        m.push(label("nl", W / 2, 168, `ponuda sa kovanicom ${c}: pročitani broj + 1`, { anchor: "middle" }), center("c", 256, f.start === f.end ? `čita ${f.start - c}, piše ${f.start}` : `čita ${f.start - c}–${f.end - c}, piše ${f.start}–${f.end}`, 17));
      } else m.push(center("c", 216, f.done ? `odgovor: ${f.answer}` : f.skip ? `${c} > ${amount}: nema šta da se menja` : "iznos 0: nijedna kovanica", f.done ? 22 : 17));
      m.push(label("lg", W / 2, 304, "iznad polja je iznos; prazno polje znači da zasad ne može", { anchor: "middle", size: 13 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je neograničeni ${concept("problem-ranca", "ranac")}: predmeti su kovanice, svake ima koliko god treba, a ranac mora da se popuni tačno. Pravilo je <code>fewest[s] = min(fewest[s], fewest[s − coin] + 1)</code>, a ide se od manjih iznosa ka većim.</p>`],
      ["Zašto je tačno", `
        <p>Posle obrade nekoliko vrednosti polje s čuva najmanji broj kovanica za s kad su dozvoljene samo te vrednosti. Nova vrednost c dodaje dve mogućnosti. Ili se c ne koristi, pa važi stari broj. Ili se koristi bar jednom, pa ispred poslednje c stoji najbolji izbor za s − c, u kom c opet sme da se pojavi. Zato se čita polje koje je <b>već promenjeno</b> u istom krugu.</p>`],
      ["Zašto deo po deo", `
        <p>Obična petlja ide iznos po iznos. Prevodilac tada mora da pretpostavi da sledeći iznos zavisi od prethodnog, i da radi jedan po jedan. Za kovanicu od 7 to nije istina: polja od 14 do 20 čitaju samo polja od 7 do 13, a ne jedno drugo.</p>
        <p>Kad se niz podeli na delove dužine <code>coin</code>, ta nezavisnost se vidi iz koda. Prevodilac onda koristi naredbe koje sabiraju i porede osam brojeva od po 16 bita odjednom. Posao je isti, a za slučajne vrednosti do 2.500 i iznose oko 10.000 je u merenju bio više od deset puta brži. Kod kovanica od 1 do 7 deo je kraći od osam, pa tu dobiti nema.</p>`],
      ["Broj za „ne može“", `
        <p>Koristi se iznos + 1. Najsitnija moguća kovanica je 1, pa nijedan iznos ne traži više kovanica nego što iznosi. Sa <code>never + 1</code> se još uvek ne izlazi iz <code>i16</code>, jer je iznos najviše 10.000. A polje u kom je <code>never</code> ne može da postane manje od njega dodavanjem jedinice, pa „ne može“ ostaje „ne može“.</p>`],
      ["Složenost", `
        <p>Neka je n iznos, a k broj vrednosti. <b>Vreme, O(k · n)</b>: za 12 vrednosti i iznos 10.000 najviše 120.000 poređenja, ma kakve bile vrednosti. <b>Memorija, O(n)</b>: 10.001 broj po 2 bajta, oko 20 KB.</p>
        <p>Vreme raste sa <b>veličinom broja</b> n, a ne sa brojem njegovih cifara. Za iznos od milijardu bi tabela imala milijardu polja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-at-mut", "split_at_mut")} od jednog niza napravi dva dela koji se ne preklapaju, pa jedan može da se čita dok se drugi menja.</li>
        <li><code>zip</code> stane kod kraćeg. <code>done</code> od mesta <code>start − coin</code> ima tačno <code>coin</code> članova, pa granicu dela ne treba računati, a poslednji, kraći deo radi sam od sebe.</li>
        <li>Za kovanicu veću od iznosa je opseg <code>coin..=amount</code> prazan, i ${concept("step-by", "step_by")} ne da nijedan početak. Poseban uslov ne treba.</li>
        <li><code>amount as i16</code> je bezbedno samo zbog granice iz zadatka. Bez nje bi trebalo uzeti <code>u32</code>.</li></ul>`],
    ],
  };

  // ---------- 3. slojevi ----------
  const layers = {
    id: "slojevi", tab: "3. Slojevi", name: "Pretraga u širinu", file: "layers", technique: ["Breadth-first search"], title: "Od iznosa ka nuli, po jedna kovanica u koraku", height: 320,
    time: "O(k · n)", space: "O(n)",
    lead: "Prvo se nađu svi ostaci posle jedne plaćene kovanice, pa svi posle dve. Sloj u kom se pojavi nula je odgovor.",
    pro: "Staje čim nađe odgovor, i gleda samo ostatke do kojih se stvarno stiže", con: "Skače po memoriji i na svakom koraku proverava uslove, pa ne može da radi više iznosa odjednom",
    why: [["Prednost", "Iste složenosti kao tabela, a kod malog odgovora obiđe samo deo iznosa."], ["Mana", "Po ostatku radi više nego tabela po polju."]],
    frames({ coins, amount }) {
      const f = [];
      if (!amount) {
        f.push({ depth: { 0: 0 }, layer: [], next: [], hl: ["if amount == 0 {"], say: "Iznos je nula, dakle cilj je dostignut pre prvog koraka." });
        f.push({ depth: { 0: 0 }, layer: [], next: [], done: true, answer: 0, hl: ["return 0;"], say: "Odgovor je <b>0</b>. Bez ove provere bi se tražio ostatak nula posle bar jedne kovanice." });
        return f;
      }
      const depth = { [amount]: 0 };
      let layer = [amount], count = 0;
      f.push({ depth: { ...depth }, layer, next: [], count: 1, hl: ["let mut layer = vec![amount];"], say: `Polazi se od ${amount}. Korak je plaćanje jednom kovanicom, a cilj je ostatak 0. Najmanji broj koraka je i najmanji broj kovanica.` });
      while (layer.length) {
        count++;
        const next = [];
        for (let i = 0; i < layer.length; i++) {
          const from = layer[i], fresh = [], old = [], big = [];
          let zero = false;
          for (const c of coins) {
            if (c > from) { big.push(c); continue; }
            const rest = from - c;
            if (!rest) { zero = true; break; }
            if (rest in depth) old.push(rest); else { depth[rest] = count; next.push(rest); fresh.push(rest); }
          }
          const opens = i === 0 && count > 1 ? `Sloj ${count - 1} je gotov, a nule nema. ` : "", base = { layer, i, from, fresh, count, next: [...next] };
          if (zero) {
            depth[0] = count;
            f.push({ ...base, depth: { ...depth }, zero, hl: ["return count;"], say: `${opens}Od ${from} se jednom kovanicom stiže tačno do 0. Šta je još ostalo u sloju nije važno: kraći put bi već bio nađen.` });
            f.push({ ...base, depth: { ...depth }, zero, done: true, answer: count, hl: ["pub fn coin_change"], say: `Nula je u sloju ${count}, pa je odgovor <b>${count}</b>.` });
            return f;
          }
          f.push({ ...base, depth: { ...depth }, hl: fresh.length ? ["seen[rest as usize] = true;", "next.push(rest);"] : old.length ? ["if !seen[rest as usize] {"] : ["if coin > from {"],
            say: `${opens}${fresh.length ? `Od ${from} se stiže do ${list(fresh)}.` : old.length ? `Od ${from} nema ničeg novog.` : `U ${from} ne staje nijedna kovanica, pa odatle nema dalje.`}${old.length ? ` ${old.length > 1 ? "Ostaci" : "Ostatak"} ${list([...new Set(old)])} ${old.length > 1 ? "su već viđeni" : "je već viđen"}, i ne ${old.length > 1 ? "dodaju" : "dodaje"} se ponovo.` : ""}${big.length && (fresh.length || old.length) ? ` ${big.length > 1 ? "Kovanice" : "Kovanica"} ${list(big)} ne ${big.length > 1 ? "staju" : "staje"}.` : ""}` });
        }
        layer = next;
      }
      f.push({ depth: { ...depth }, layer: [], next: [], count, done: true, answer: -1, hl: ["while !layer.is_empty() {"], say: "Novi sloj je prazan: sve do čega se može stići je viđeno, a nule među tim nema. Odgovor je <b>−1</b>." });
      return f;
    },
    draw(f, { coins, amount }) {
      const m = [...purse(coins, 20, () => "idle"), ...ruler(92, amount),
        ...sums("f", 100, amount, (s) => ({ text: f.depth[s] ?? "", state: s === 0 && f.depth[0] != null ? "found" : f.done ? (f.depth[s] == null ? "ghost" : "seen") : s === f.from ? "active" : f.fresh?.includes(s) ? "compare" : f.depth[s] == null ? "ghost" : "seen" })),
        label("lg", W / 2, 152, "iznad polja je ostatak, a u polju sloj u kom je prvi put viđen", { anchor: "middle", size: 13 })];
      const row = (key, y, name, items, look) => { m.push(label(key + "l", 20, y - 8, name)); if (items.length) items.forEach((v, i) => m.push(mark.cell(key + i, 20 + i * 35, y, 32, 32, v, { size: 16, state: look(i) }))); else m.push(label(key + "e", 20, y + 20, "prazno")); };
      if (f.done) { m.push(center("d", 226, `odgovor: ${f.answer}`, 22)); return m; }
      if (!amount) { m.push(center("d", 226, "iznos je 0")); return m; }
      row("a", 190, `sloj ${f.count - 1}, obrađuje se redom`, f.layer, (i) => (i === f.i ? "active" : f.i != null && i < f.i ? "dim" : "idle"));
      row("n", 262, `sloj ${f.count}, zasad`, f.zero ? [...f.next, 0] : f.next, (i) => (f.zero && i === f.next.length ? "found" : i >= f.next.length - (f.fresh?.length ?? 0) ? "compare" : "seen"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Iznosi od 0 do n su čvorovi, a veza postoji kad se razlikuju za jednu kovanicu. Najmanje kovanica je onda najkraći put od iznosa do nule. Kad svi koraci vrede isto, najkraći put daje ${concept("pretraga-u-sirinu", "pretraga u širinu")}.</p>`],
      ["Zašto je tačno", `
        <p>Sloj c sadrži baš one ostatke do kojih se stiže sa c kovanica, a ne može sa manje. Zato prvi dolazak do nule ne može da se popravi. Već viđen ostatak se ne dodaje ponovo: sve što se iz njega može, može i iz ranijeg sloja, bar jednako brzo.</p>`],
      ["Kako zna da ne može", `
        <p>Svaki ostatak uđe u neki sloj najviše jednom, a ostataka je konačno. Kad novi sloj ostane prazan, viđeno je sve do čega se može stići. Ako nule tu nema, nema ni odgovora. Posebna oznaka za „ne može“ ovde ne treba.</p>`],
      ["Složenost", `
        <p>Neka je n iznos, a k broj vrednosti. <b>Vreme, O(k · n)</b> u najgorem slučaju: svaki ostatak se obradi jednom, a iz njega vodi najviše k veza. <b>Memorija, O(n)</b> za spisak viđenih i dva sloja. Kad je odgovor mali, veliki deo iznosa se uopšte ne obradi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Umesto jednog reda postoje dva niza, sadašnji i sledeći sloj. Broj koraka je tada redni broj kruga, i ne mora da se pamti uz svaki ostatak.</li>
        <li><code>coin &gt; from</code> se proverava pre oduzimanja. Za <code>i32</code> bi i negativan ostatak bio ispravan broj, ali njime ne sme da se indeksira niz.</li>
        <li><code>for &amp;from in &amp;layer</code> samo čita sloj, a <code>next</code> je poseban niz, pa se u njega sme dodavati.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Bitovi", name: "Slojevi u bitovima", file: "bits", technique: ["Bitmask", "Breadth-first search"], title: "Ceo sloj odjednom, jednim pomeranjem", height: 340,
    time: "O(k · n² / 64)", space: "O(n)",
    lead: "Sloj je skup iznosa, a skup može da bude niz bitova. Dodavanje kovanice svakom iznosu u skupu je tada pomeranje celog niza, po 64 iznosa odjednom.",
    pro: "Kad je odgovor mali, najbrže od svih rešenja koja ne isprobavaju; tabela staje u 157 reči", con: "Svaki sloj prelazi ceo niz, pa kod sitnih kovanica i velikog iznosa posao naraste",
    why: [["Prednost", "Za iznos do 10.000 ceo sloj staje u 1.256 bajtova."], ["Mana", "Slojeva ima koliko i kovanica u odgovoru, a to može da bude 10.000."]],
    frames({ coins, amount }) {
      const f = [], base = (o) => ({ ...o });
      if (!amount) {
        f.push({ layer: [0], next: [], seen: [0], hl: ["if amount == 0 {"], say: "Iznos je nula, dakle ne treba nijedna kovanica." });
        f.push({ layer: [0], next: [], seen: [0], done: true, answer: 0, hl: ["return 0;"], say: "Odgovor je <b>0</b>." });
        return f;
      }
      let layer = [0], seen = [0];
      const lead = coins.findIndex((c) => c <= amount);
      f.push({ layer, next: [], seen, count: 1, hl: ["seen[0] = 1;", "layer[0] = 1;"], say: "Ovde se ide od nule naviše. Bit s je 1 kad se iznos s može platiti. Sa nula kovanica se plaća samo iznos 0. Na slici je bit 0 levo, pa se sabiranje vidi kao pomeranje udesno." });
      for (let count = 1; ; count++) {
        let next = [];
        coins.forEach((c, i) => {
          if (c > amount) { if (count === 1) f.push(base({ layer, next, seen, count, coin: i, moved: [], big: true, hl: ["for &coin in coins.iter().filter(|&&c| c <= amount) {"], say: `Kovanica ${c} je veća od iznosa, pa se preskače, sada i u svim sledećim slojevima.` })); return; }
          const moved = layer.map((s) => s + c).filter((s) => s <= amount), out = layer.length - moved.length;
          next = [...new Set([...next, ...moved])].sort((a, b) => a - b);
          f.push(base({ layer, next, seen, count, coin: i, moved, hl: ["*to |= from << shift;"], say: `${i === lead && count > 1 ? `Sloj ${count - 1} je gotov, a ${amount} još nije plaćen. ` : ""}Sloj pomeren za ${c}${moved.length ? ` daje ${plural(moved.length, "iznos", "iznose", "iznose")} ${list(moved)}` : " ceo ispadne"}.${out && moved.length ? " Ono što pređe traženi iznos ispadne." : ""}${count === 1 && i === lead ? " Pomeranje je isto što i sabiranje, samo za ceo skup odjednom." : ""}` }));
        });
        const fresh = next.filter((s) => !seen.includes(s)), old = next.filter((s) => seen.includes(s));
        seen = [...seen, ...fresh];
        const hit = seen.includes(amount);
        f.push(base({ layer, next, seen, count, fresh, filter: true, hl: ["*new &= !*old;", "*old |= *new;"], say: `${old.length ? `${old.length > 1 ? "Iznosi" : "Iznos"} ${list(old)} ${old.length > 1 ? "su se mogli" : "se mogao"} platiti i sa manje, pa ${old.length > 1 ? "se brišu" : "se briše"}.` : next.length ? "Sve je novo." : "Ništa nije ostalo."} ${fresh.length ? `Sa tačno ${withPieces(count)} prvi put ${fresh.length > 1 ? "se plaćaju" : "se plaća"} ${list(fresh)}.` : "Nijedan nov iznos nije nastao."}` }));
        if (hit || !fresh.length) {
          f.push(base({ layer, next, seen, count, fresh, filter: true, done: true, answer: hit ? count : -1, hl: [hit ? "return count;" : "return -1;"], say: hit ? `Bit ${amount} je upaljen u sloju ${count}, pa je odgovor <b>${count}</b>.` : `Bez novih iznosa nema ni sledećeg sloja. Bit ${amount} nikad neće biti upaljen, i odgovor je <b>−1</b>.` }));
          return f;
        }
        layer = fresh;
      }
    },
    draw(f, { coins, amount }) {
      const m = [...purse(coins, 14, (i) => (i === f.coin ? "active" : "idle")), ...ruler(72, amount)];
      const row = (key, y, name, set, look) => m.push(...sums(key, y, amount, (s) => ({ text: set.includes(s) ? 1 : 0, state: look(s, set.includes(s)) })), label(key + "l", SX(0, amount), y + 50, name));
      row("l", 80, `sloj: plaćeno sa ${amount ? f.count - 1 : 0}`, f.layer, (s, on) => (on ? (f.filter ? "seen" : "active") : "idle"));
      if (amount) row("n", 154, f.filter ? "novi sloj, bez već viđenih" : "novi sloj, pomeranjem", f.filter ? f.fresh : f.next, (s, on) => (f.done && s === amount && on ? "found" : on ? (f.filter || f.moved?.includes(s) ? "compare" : "seen") : f.filter && f.next.includes(s) ? "dim" : "idle"));
      row("s", 228, "viđeno: plaća se nekako", f.seen, (s, on) => (on ? (f.filter && f.fresh.includes(s) ? "compare" : "seen") : "idle"));
      m.push(center("d", 322, f.done ? `odgovor: ${f.answer}` : f.big ? "ne staje" : f.coin != null ? `pomeranje za ${coins[f.coin]}` : f.filter ? "novi = novi bez viđenih" : amount ? `traži se bit ${amount}` : "iznos je 0", f.done ? 22 : 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isti slojevi kao kod prethodnog rešenja, samo u suprotnom smeru i drugačije zapisani. Skup iznosa je ${concept("bitmaska", "bitmaska")} duža od jedne reči. „Dodaj kovanicu od 5 svakom iznosu“ je tada ${concept("pomeranje-bitova", "pomeranje")} za 5 mesta, a unija po kovanicama je <code>|</code>.</p>`],
      ["Zašto je tačno", `
        <p>U novom sloju su svi zbirovi iznosa iz prošlog sloja i jedne kovanice. Kad se iz njega izbrišu već viđeni, ostaju baš oni kojima treba tačno toliko kovanica, a ne manje. Prvi sloj u kom se upali traženi bit je zato odgovor.</p>`],
      ["Pomeranje preko granice reči", `
        <p>Reč ima 64 bita, a kovanica može da bude 100. Tada se preskoči jedna cela reč, a unutar reči se pomeri za 36. Bitovi koji ispadnu gore prelaze u sledeću reč. Zato petlja ima dva prolaza: <code>from &lt;&lt; shift</code> i <code>from &gt;&gt; (64 − shift)</code>.</p>
        <p>Za <code>shift</code> nula drugi prolaz mora da se preskoči. Pomeranje za 64 mesta u Rustu nije dozvoljeno, i prekida program u razvojnoj verziji.</p>`],
      ["Kada je dobro, a kada nije", `
        <p>Jedan sloj košta oko k · n / 64 koraka. Uz odgovor od nekoliko kovanica to je mnogo manje od tabele. Uz jednu kovanicu od 1 i iznos 10.000 slojeva ima 10.000, a svaki doda samo jedan bit. Tada je posao veći nego kod tabele, i to se vidi u merenju sa sitnim kovanicama.</p>`],
      ["Složenost", `
        <p>Neka je n iznos, a k broj vrednosti. <b>Vreme, O(k · n² / 64)</b> u najgorem slučaju: do n slojeva, svaki za k kovanica prelazi n / 64 reči. <b>Memorija, O(n)</b> bitova: tri niza od po 157 reči za iznos 10.000.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>next[jump..]</code> i <code>zip</code> zajedno odrede kraj petlje, pa ništa ne može da se upiše van niza. Za kovanicu veću od iznosa bi <code>jump</code> bio veći od dužine i isečak bi prekinuo program, zato je tu <code>filter</code>.</li>
        <li>U poslednjoj reči mogu da se upale i bitovi za iznose veće od traženog. Ne smetaju, jer se gleda samo jedan bit, a naviše iz niza ne mogu.</li>
        <li><code>any</code> je unija svih reči novog sloja. Ako je nula, sloj je prazan, i dalje ne može ništa da nastane.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 322, title: "Coin Change", difficulty: "Srednje", url: "https://leetcode.com/problems/coin-change/",
    meta: {
      date: "2026-12-25",
      card: "izbor-do-zbira",
      summary: "Najmanji broj kovanica čiji je zbir tačno zadat iznos, ili −1.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Backtracking", "Bitmask", "Breadth-first search", "Dynamic programming", "Knapsack", "Pruning"],
      structures: ["Vec"],
      rust: ["split_at_mut", "split_first and split_last", "step_by", "zip"],
    },
    input: {
      fields: [{ id: "coins", label: "coins", size: 16 }, { id: "amount", label: "amount", size: 6 }],
      presets: [
        { label: "Zamka: najkrupnija prvo", values: { coins: "4, 5, 7", amount: "13" } },
        { label: "LeetCode 1", values: { coins: "1, 2, 5", amount: "11" } },
        { label: "LeetCode 2: ne može", values: { coins: "2", amount: "3" } },
        { label: "LeetCode 3: iznos 0", values: { coins: "1", amount: "0" } },
        { label: "Pohlepno uzme previše", values: { coins: "1, 4, 5", amount: "8" } },
        { label: "Ne može, a dugo se traži", values: { coins: "4, 6, 8", amount: "19" } },
        { label: "Kovanica veća od iznosa", values: { coins: "25, 3, 8", amount: "17" } },
      ],
      parse(v) {
        const t = v.coins.split(/[\s,]+/).filter(Boolean), a = v.amount.trim();
        if (!t.length || t.length > MAX_COINS || t.some((x) => !/^\d{1,2}$/.test(x) || +x < 1)) throw new Error(`coins: za prikaz treba od 1 do ${MAX_COINS} brojeva, svaki od 1 do 99.`);
        if (!/^\d+$/.test(a) || +a > MAX_AMOUNT) throw new Error(`amount: za prikaz treba ceo broj od 0 do ${MAX_AMOUNT}.`);
        return { coins: t.map(Number), amount: Number(a) };
      },
      random: (rnd) => ({ coins: range(1 + Math.floor(rnd() * MAX_COINS)).map(() => 1 + Math.floor(rnd() * 12)), amount: Math.floor(rnd() * (MAX_AMOUNT + 1)) }),
      /** Nezavisno od scena: skup svih zbirova od tačno 0, 1, 2... kovanica. */
      valid({ coins, amount }, ans) {
        let now = new Set([0]);
        for (let c = 0; c <= amount; c++) {
          if (now.has(amount)) return ans === c;
          now = new Set([...now].flatMap((s) => coins.map((x) => s + x)).filter((s) => s <= amount));
        }
        return ans === -1;
      },
    },
    scenes: [task, search, table, layers, bits],
    compare: {
      nLabel: "iznos",
      race: [30, 100],
      layouts: [["any", "slučajne vrednosti"], ["money", "kao pravi novac"], ["small", "kovanice od 1 do 12"], ["none", "odgovora nema"]],
      benchNote: "Vrednosti ima uvek 12, koliko zadatak najviše dozvoljava, a n je najveći iznos; stvarni su od 4n / 5 do n. Slučajne vrednosti su od 1 do n / 4. Pravi novac je 1, 2, 5, 10, 20… do 5.000. Kad odgovora nema, sve kovanice su parne, a iznos neparan. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija drugi ulaz. Isprobavanje bez odgovora za n preko 100 nije mereno, jer predugo traje. Zato trka ima samo dve najmanje veličine.",
      verdictTitle: "Izabrano: tabela po iznosu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, a = at("any", N), m = at("money", N), s = at("small", N), z = at("none", N), bad = at("none", 100);
        const pair = (r, k) => `${t(r[k])} prema ${t(r.table)}`;
        return `<p>O(k · n) za svaki ulaz, bez obzira na vrednosti. Za iznose do ${num(N)} traje od ${t(Math.min(a.table, m.table, s.table, z.table))} do ${t(Math.max(a.table, m.table, s.table, z.table))}, zavisno od toga koliko je sitnih kovanica.</p>
        <ul><li><b>Zašto ne isprobavanje:</b> kad odgovora nema, već za iznos do 100 traje ${t(bad.search)}, a tabela ${t(bad.table)}. Na ostalim ulazima ume da bude mnogo brže, i to je glavno mesto gde izabrano gubi: kod pravog novca i iznosa do ${num(N)} je ${pair(m, "search")}, a kod kovanica od 1 do 12 ${pair(s, "search")}.</li>
        <li><b>Zašto ne pretraga u širinu:</b> ista složenost, a za iznose do ${num(N)} su vremena, redom kao na dugmadima: ${["any", "money", "small", "none"].map((l) => pair(at(l, N), "layers")).join("; ")}.</li>
        <li><b>Zašto ne bitovi:</b> u najgorem slučaju su lošiji: uz kovanice od 1 do 12 ${pair(s, "bits")}. Kad je odgovor mali, izabrano gubi i od njih: kod slučajnih vrednosti ${pair(a, "bits")}, a kod pravog novca ${pair(m, "bits")}.</li>
        <li><b>Mali iznosi:</b> tabela tu ne stigne da nadoknadi svoje pravljenje. Za slučajne vrednosti i iznose do 100 traje ${t(at("any", 100).table)}, isprobavanje ${t(at("any", 100).search)}, a bitovi ${t(at("any", 100).bits)}.</li>
        <li><b>Koliko donosi rad deo po deo:</b> ista tabela iznos po iznos traje ${t(a.simple)} umesto ${t(a.table)} za slučajne vrednosti, ${x(a.simple, a.table)} puta duže, a za kovanice od 1 do 12 ${t(s.simple)} umesto ${t(s.table)}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>teško je kad</th><th>lako je kad</th></tr></thead><tbody>
          <tr><td>isprobavanje</td><td>odgovora nema, ili su vrednosti bliske</td><td>krupna kovanica prvo skoro uvek uspe</td></tr>
          <tr><td>tabela</td><td>iznos je veliki</td><td>iznos je mali</td></tr>
          <tr><td>pretraga u širinu</td><td>iznos je veliki, a odgovor ima mnogo kovanica</td><td>odgovor je mali</td></tr>
          <tr><td>bitovi</td><td>odgovor ima mnogo kovanica</td><td>odgovor je mali</td></tr></tbody></table>
          <p>Kod tabele broj koraka ne može da naraste zbog nezgodnih vrednosti. Od njih zavisi samo koliko se koraka radi odjednom, pa nema ulaza koji iznenadi.</p>`],
        ["Ako je iznos ogroman", `
          <p>Za iznos od milijardu tabela, slojevi i bitovi traže previše memorije ili vremena. Isprobavanje ne traži ništa, a uz nekoliko dobro raspoređenih vrednosti brzo završi. Garancije, međutim, nema: ovaj problem je u opštem slučaju težak, i ne zna se postupak koji bi bio brz za svaki veliki iznos i svaki spisak vrednosti.</p>`],
        ["Ako trebaju i same kovanice", `
          <p>Zadatak traži samo broj, ali tabela zna i izbor. Kreni od traženog iznosa i nađi kovanicu c za koju je <code>fewest[s − c]</code> za jedan manje. Uzmi je, pređi na s − c, i ponovi. Dodatna memorija nije potrebna.</p>`],
        ["Kojim redom idu petlje", `
          <p>Ovde su spolja kovanice, a unutra iznosi. Može i obrnuto, i rezultat je isti, jer najmanji broj ne zavisi od redosleda plaćanja. Tada za svaki iznos treba proći sve kovanice i proveriti koja staje, pa rad deo po deo nije moguć. Izmereno je i to: za iznose od 100 naviše je sporije na svim rasporedima osim kod kovanica od 1 do 12, gde je malo brže.</p>
          <p>Kad se broji <b>na koliko načina</b> može da se plati, redosled petlji nije svejedno. O tome govori stranica ${concept("problem-ranca", "Problem ranca")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pohlepni izbor sam.</b> Nije tačan; prva scena pokazuje zašto.</li>
          <li><b>Rekurzija sa pamćenjem.</b> Isti iznosi kao u tabeli, ali uz kovanicu od 1 ide i do 10.000 poziva u dubinu.</li>
          <li><b>Tabela sa redom za svaku kovanicu.</b> Isti račun, a k puta više memorije. Prošli red ne treba kad se piše preko njega.</li>
          <li><b>Pretraga u širinu sa oba kraja.</b> Prepolovi broj slojeva, ali slojevi su ovde ionako ograničeni iznosom, pa složenost ostaje ista.</li></ul>`],
      ],
    },
  });
})();
