// N-Queens II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const X0 = 36, Y0 = 36, SIDE = 344, PX = 432, W2 = 316; // tabla, pa desni deo
  const num = (n) => n.toLocaleString("sr-Latn-RS");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const times = (n, one, few, many) => `${num(n)} ${plural(n, one, few, many)}`;
  const boards = (n) => times(n, "raspored", "rasporeda", "rasporeda");
  const pos = (r, c) => `(${r}, ${c})`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const join = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} i ${l.at(-1)}`);

  // q[red] je kolona dame u tom redu.
  const sees = (q, r, c) => q.findIndex((col, row) => col === c || Math.abs(col - c) === Math.abs(row - r));
  const how = (q, row, r, c) => (q[row] === c ? "u istoj koloni" : "na istoj dijagonali");
  const flip = (q) => q.map((c) => q.length - 1 - c);
  /** Nezavisno od scena: svi redosledi kolona, pa provera svih parova. */
  function solve(n) {
    const out = [];
    (function go(q) {
      if (q.length === n) { if (q.every((c, r) => q.every((d, s) => r === s || (c !== d && Math.abs(c - d) !== Math.abs(r - s))))) out.push(q); return; }
      for (let c = 0; c < n; c++) if (!q.includes(c)) go([...q, c]);
    })([]);
    return out;
  }

  // ---------- pretraga red po red; javlja svaki korak ----------
  /** `first` daje kolone za prvi red; `known` uključuje pamćenje stanja. */
  function search(n, { rows = () => range(n), known = null, mirror = false } = {}) {
    const ev = [], s = { placed: 0, found: [], total: 0 };
    const tell = (kind, q, more = {}) => ev.push({ kind, q: [...q], placed: s.placed, found: [...s.found], total: s.total, states: known?.size ?? 0, ...more });
    const masks = (q) => { const r = q.length, all = range(n), on = (f) => all.filter((c) => q.some((col, row) => f(col, row, c))); return { cols: on((col, _, c) => col === c), right: on((col, row, c) => col + (r - row) === c), left: on((col, row, c) => col - (r - row) === c) }; };
    const go = (q) => {
      if (q.length === n) { s.found.push([...q]); if (mirror) s.found.push(flip(q)); s.total++; tell("found", q); return 1; }
      const m = masks(q), key = known && [m.cols, m.right, m.left].map(String).join("|");
      if (known?.has(key)) { const old = known.get(key); s.total += old.total; tell("hit", q, { m, old }); return old.total; }
      const allowed = rows(q), free = allowed.filter((c) => sees(q, q.length, c) < 0);
      let total = 0, last = null;
      for (const c of free) {
        s.placed++;
        tell("put", [...q, c], { m, free, allowed, last, row: q.length, col: c });
        total += go([...q, c]);
        last = c;
      }
      if (!free.length) tell("dead", q, { m, free, allowed, row: q.length });
      if (known) known.set(key, { total, q: [...q] });
      return total;
    };
    go([]);
    tell("end", []);
    return ev;
  }
  /** Dugačku pretragu skrati: početak, kraj, i iz sredine najvažniji koraci. */
  function pick(ev, frame, { head = 26, mid = 8, tail = 5, keep = ["found"] } = {}) {
    let idx = range(ev.length);
    if (ev.length > head + mid + tail) {
      const inside = idx.slice(head, -tail), good = inside.filter((i) => keep.includes(ev[i].kind)), pool = good.length ? good : inside;
      const some = pool.length <= mid ? pool : range(mid).map((k) => pool[Math.floor(((k + 0.5) * pool.length) / mid)]);
      idx = [...idx.slice(0, head), ...some, ...idx.slice(-tail)];
    }
    const seen = {};
    return idx.map((i, k) => {
      const gap = k ? i - idx[k - 1] - 1 : 0, e = ev[i], f = frame(e, (seen[e.kind] = (seen[e.kind] ?? 0) + 1));
      return { ...e, ...f, say: (gap > 0 ? `(Preskočeno sličnih koraka: ${num(gap)}. Brojači su tačni.) ` : "") + f.say };
    });
  }

  // ---------- crtanje ----------
  const step = (n) => Math.min(66, Math.floor(SIDE / n));
  const mid = (n, k) => k * step(n) + (step(n) - 3) / 2;
  /** Tabla; `look(r, c)` po potrebi menja polje. × je polje koje neka dama gleda. */
  function grid(n, q, look = () => null, hide = false) {
    const s = step(n), m = [], big = Math.min(24, s * 0.5);
    for (const i of range(n)) m.push(mark.text("ch" + i, X0 + mid(n, i), Y0 - 12, i, { anchor: "middle", cls: "label", size: 13 }), mark.text("rh" + i, X0 - 12, Y0 + mid(n, i) + 5, i, { anchor: "end", cls: "label", size: 13 }));
    for (const r of range(n)) for (const c of range(n)) {
      const queen = q[r] === c, by = !queen && !hide && sees(q, r, c) >= 0, o = look(r, c) ?? {};
      m.push(mark.cell(`b${r}_${c}`, X0 + c * s, Y0 + r * s, s - 3, s - 3, o.text ?? (queen ? "Q" : by ? "×" : ""), { size: queen || o.text === "Q" ? big : big * 0.7, state: o.state ?? (queen ? "active" : by ? "ghost" : "idle") }));
    }
    return m;
  }
  const between = (n, r1, c1, r2, c2) => mark.link("sight", X0 + mid(n, c1), Y0 + mid(n, r1), X0 + mid(n, c2), Y0 + mid(n, r2), { state: "compare" });
  const lines = (list, y = 24) => list.map((t, i) => mark.text("line" + i, PX, y + i * 23, t, { cls: "label", size: 15 }));
  /** Traka bitova; levo je kolona 0, da se poklapa sa tablom. */
  const strip = (key, y, label, n, state, text) => { const w = Math.min(34, Math.floor(W2 / n)); return [mark.text(key + "l", PX, y - 7, label, { cls: "label", size: 14 }), ...range(n).map((i) => mark.cell(key + i, PX + i * w, y, w - 3, 26, text(i), { size: 14, state: state(i) }))]; };
  const bits = (key, y, label, n, on, state = () => "compare") => strip(key, y, label, n, (i) => (on.includes(i) ? state(i) : "ghost"), (i) => (on.includes(i) ? 1 : 0));
  const H = 420;
  const KNOWN = [1, 0, 0, 2, 10, 4, 40, 92, 352];
  const ways = (n) => times(n, "način", "načina", "načina");
  const moved = (e) => (e.last == null ? "" : `Dama iz kolone ${e.last} u redu ${e.row} se sklanja. `);
  const full = "U svakom redu je dama, i nijedne dve se ne gledaju. To je jedan raspored, pa se vraća 1.";
  const maskSay = (e) => `Zauzeto: kolone ${e.m.cols.length ? join(e.m.cols) : "nijedna"}; udesno ${e.m.right.length ? join(e.m.right) : "ništa"}; ulevo ${e.m.left.length ? join(e.m.left) : "ništa"}.`;
  const maskStrips = (f, n) => (f.m ? [...bits("c", 90, "cols: kolone koje su zauzete", n, f.m.cols), ...bits("d", 146, "right: dijagonale koje idu udesno (<< 1)", n, f.m.right), ...bits("u", 202, "left: dijagonale koje idu ulevo (>> 1)", n, f.m.left), ...(f.free ? bits("z", 258, "free: slobodno u redu " + f.row, n, f.free, (i) => (i === f.col ? "found" : "active")) : [])] : []);
  const bitGrid = (f, n, more = () => null) => grid(n, f.q, (r, c) => more(r, c) ?? (f.kind === "found" && f.q[r] === c ? { state: "found" } : f.kind === "dead" && r === f.row ? { state: "compare" } : null));
  const formula = (t) => (t ? [mark.text("formula", PX + W2 / 2, 336, t, { anchor: "middle", cls: "strong", size: 18 })] : []);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko takvih tabli ima?", height: H, fromLeft: true,
    lead: "Isto pravilo kao u prethodnom zadatku: n dama na tabli n × n, i nijedna ne sme da napada drugu. Ovoga puta se vraća samo <b>broj</b> rasporeda, a ne i same table.",
    frames({ n }) {
      const sol = solve(n), f = [];
      f.push({ q: [], say: `Na tablu ${n} × ${n} treba postaviti ${times(n, "damu", "dame", "dama")}, po jednu u svaki red i svaku kolonu, da nikoja dijagonala nema dve.` });
      if (sol.length) {
        f.push({ q: sol[0], won: true, say: `Jedan takav raspored ima dame na kolonama ${sol[0].join(", ")}. U prethodnom zadatku bi ova tabla išla u rezultat. Ovde je dovoljno da se broj poveća za jedan.` });
        if (n > 1) f.push({ q: flip(sol[0]), won: true, say: "Slika iste table u ogledalu je takođe ispravna, i broji se posebno. To će uštedeti polovinu posla." });
      }
      f.push({ q: [], answer: KNOWN[n - 1], text: `n = ${n}: ${KNOWN[n - 1]}`, hot: n - 1, say: `Za n = ${n} je odgovor ${KNOWN[n - 1]}. Niz desno ne raste uredno: za 6 ih je manje nego za 5. Formula koja bi ga dala nije poznata, pa mora da se broji.` });
      return f;
    },
    draw: (f, { n }) => [...grid(n, f.q, (r, c) => (f.won && f.q[r] === c ? { state: "found" } : null)), ...lines([`n = ${n}`, "× je polje koje neka dama gleda"]),
      mark.text("tl", PX, 104, "odgovori za n od 1 do 9", { cls: "label", size: 14 }), ...KNOWN.map((v, i) => mark.cell("k" + i, PX + (i % 5) * 62, 114 + Math.floor(i / 5) * 62, 56, 34, v, { size: 16, sub: i + 1, state: i === f.hot ? "found" : "idle" })), ...formula(f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>U zadatku <a href="../leetcode_0051_n_queens/index.html">N-Queens</a> je trebalo vratiti sve ispravne table. Ovde se traži samo koliko ih ima. Ako pravila nisu jasna, kreni odande: tamo je prikazano kako dama gleda i kako se prepoznaje dijagonala.</p>`],
      ["Šta se time menja", `
        <ul><li><b>Ne mora da se pamti gde su dame.</b> Dovoljno je znati koja polja su zauzeta u sledećem redu.</li>
        <li><b>Rezultat ne košta ništa.</b> U prethodnom zadatku je pisanje tabli trajalo dobar deo vremena. Ovde ostaje samo pretraga, pa se vidi čist odnos između rešenja.</li>
        <li><b>Delovi mogu da se broje odjednom.</b> Ako se zna da neki deo ima 5 rešenja, dodaje se 5, bez ponovnog prolaska.</li></ul>`],
      ["Pravila i ograničenja", `
        <ul><li>n je od 1 do 9.</li>
        <li>Rezultat staje u <code>i32</code>: za n = 9 je 352.</li>
        <li>Za n = 2 i n = 3 odgovor je 0.</li></ul>`],
      ["Zašto nema formule", `
        <p>Brojevi idu 1, 0, 0, 2, 10, 4, 40, 92, 352, 724, 2.680, 14.200... Za njih nije poznata formula niti kratak račun. I najveći poznati član, za n = 27, dobijen je brojanjem: godinu dana rada posebno napravljenog hardvera, uz korišćenje svih simetrija table.</p>`],
      ["Četiri rešenja", `
        <ol><li>Svaka nova dama se poredi sa svim prethodnim.</li>
        <li>Zauzeta polja su bitovi tri broja.</li>
        <li>Isto, uz pamćenje odgovora za stanja koja su već viđena.</li>
        <li>Broji se samo pola table, pa se rezultat udvostruči.</li></ol>`],
    ],
  };

  // ---------- 1. poređenje dama ----------
  const compare = {
    id: "poredjenje_dama", tab: "1. Poređenje dama", name: "Poređenje dama", file: "compare_queens", title: "Nova dama se meri sa svakom ranijom", height: H, fromLeft: true,
    time: "O(n² · n!)", space: "O(n)",
    lead: "Pamti se samo kolona dame za svaki popunjen red. Nova dama sme da stane ako nijedna ranija nije u istoj koloni niti na istoj dijagonali.",
    pro: "Najmanje koda, i pravilo se čita kao rečenica", con: "Za svako polje se prolazi kroz sve ranije dame",
    why: [["Prednost", "Cela provera su dva poređenja po dami."], ["Mana", "Što je tabla punija, to provera duže traje."]],
    frames({ n }) {
      const ev = [], q = [], s = { compared: 0, placed: 0, total: 0 };
      const tell = (kind, more) => ev.push({ kind, q: [...q], ...s, ...more });
      (function count(row) {
        if (row === n) { s.total++; tell("found"); return; }
        for (let col = 0; col < n; col++) {
          let by = null;
          for (let r = 0; r < row && by == null; r++) { s.compared++; if (q[r] === col || Math.abs(q[r] - col) === row - r) by = r; }
          if (by != null) { tell("blocked", { row, col, by }); continue; }
          s.placed++; q.push(col); tell("put", { row, col }); count(row + 1); q.pop();
          tell("back", { row, col });
        }
      })(0);
      const f = pick(ev, (e, k) => {
        const { row, col, by } = e;
        if (e.kind === "found") return { hl: ["return 1; // sve dame su postavljene: jedan raspored"], say: full };
        if (e.kind === "back") return { hl: ["queens.pop(); // skloni damu"], say: k === 1 ? `Sa damom na ${pos(row, col)} je sve prebrojano. Ona se sklanja, a broj ostaje u total.` : `Dama sa ${pos(row, col)} se sklanja.` };
        if (e.kind === "blocked") { const gap = Math.abs(e.q[by] - col); return { hl: ["gap != 0 && gap != row - up"], say: gap === 0 ? `${pos(row, col)}: dama u redu ${by} je već u koloni ${col}. Razmak kolona je nula, pa polje otpada.` : `${pos(row, col)}: dama u redu ${by} je na koloni ${e.q[by]}. Razmak kolona je ${gap}, i razmak redova je ${row - by}. ${k < 3 ? "Jednaki su, dakle to je dijagonala, i polje otpada." : "Dijagonala."}` }; }
        return { hl: ["queens.push(col);"], say: row ? `${pos(row, col)}: ${row === 1 ? "jedina ranija dama ne gleda" : `nijedna od ranijih dama (ima ih ${row}) ne gleda`} ovamo. Polje je dobro.` : `${k === 1 ? "Prvi red je prazan i nema ko da smeta, pa dama ide na prvo polje." : `Prva dama prelazi na kolonu ${col}.`}` };
      }, { head: 24, mid: 8, tail: 4 });
      f.push({ q: [], ...s, answer: s.total, text: `ukupno ${s.total}`, hl: ["count(n as usize, &mut Vec::new())"], say: `Isprobano je sve. Za n = ${n} postoji ${ways(s.total)}. Dama je postavljana ${times(s.placed, "put", "puta", "puta")}, a poređenja je bilo ${num(s.compared)}.` });
      return f;
    },
    draw: (f, { n }) => [...grid(n, f.q, (r, c) => (f.kind === "found" && f.q[r] === c ? { state: "found" } : r === f.row && c === f.col ? (f.kind === "blocked" ? { text: "?", state: "compare" } : f.kind === "back" ? { text: "", state: "compare" } : { state: "active" }) : r === f.by && c === f.q[r] ? { state: "compare" } : f.q[r] === c ? null : { text: "", state: "idle" }), true),
      ...(f.kind === "blocked" ? [between(n, f.by, f.q[f.by], f.row, f.col)] : []), ...lines([`postavljeno dama: ${num(f.placed)}`, `poređenja: ${num(f.compared)}`, `nađeno rasporeda: ${num(f.total)}`]),
      ...strip("q", 126, "queens: kolona dame za svaki popunjen red", n, (i) => (i === f.by ? "compare" : i < f.q.length ? "idle" : "ghost"), (i) => f.q[i] ?? ""), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Dame se postavljaju red po red. Za svaku novu kolonu se pita da li smeta nekoj od dama koje su već tu. Ako ne smeta, dama ostaje i broje se načini da se popuni ostatak. Zatim se skloni i proba se sledeća kolona.</p>
        <p>Funkcija vraća <b>broj</b> načina za ostatak table, a pozivalac ih sabira. Nikakav zajednički brojač nije potreban.</p>`],
      ["Provera jedne dame", `
        <p>Neka je <code>gap</code> razmak kolona između nove i neke ranije dame, a <code>row - up</code> razmak njihovih redova:</p>
        <ul><li><code>gap == 0</code> znači ista kolona;</li>
        <li><code>gap == row - up</code> znači ista dijagonala, svejedno koja od dve.</li></ul>
        <p>Razmak redova nikad nije nula, jer su ranije dame iznad. Zato uslovi ne mogu da se pomešaju.</p>`],
      ["Zašto je tačno", `
        <p>Svaki raspored ima tačno jednu damu po redu, pa je potpuno određen kolonama redom od vrha. Pretraga do svakog takvog niza dolazi jednim jedinim putem, i zato ga broji tačno jednom. Put se prekida samo kad se dve dame već gledaju, a takav niz ne može da postane ispravan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · n!).</b> Postavljanja je najviše nekoliko puta n!, za svaki red se proba n kolona, a provera prolazi kroz najviše n dama. Stvaran broj je mnogo manji: za n = 9 je postavljanja 8.393.</p>
        <p><b>Memorija, O(n)</b>, za spisak kolona i rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>all</code> staje čim naiđe na prvu damu koja smeta. O tome je stranica ${concept("any-i-all", "any i all")}.</li>
        <li><code>enumerate</code> uz svaku kolonu daje i red u kome dama stoji, jer je to njeno mesto u nizu.</li>
        <li><code>abs_diff</code> radi i kad je druga dama desno, bez negativnih brojeva.</li></ul>`],
    ],
  };

  // ---------- 2. bitmaske ----------
  const bitmask = {
    id: "bitmaske", tab: "2. Bitmaske", name: "Bitmaske", file: "bitmask", title: "Zapamti samo šta je zauzeto u sledećem redu", height: H, fromLeft: true,
    time: "O(n!)", space: "O(n)",
    lead: "Same dame nisu važne, nego samo koja su polja zauzeta. To su tri broja: kolone, i dijagonale u dva smera. Svaki poziv dobije svoja tri.",
    pro: "Nema nijednog niza ni sklanjanja, i radi po slobodnim poljima", con: "I dalje broji oba člana svakog para iz ogledala",
    why: [["Prednost", "Kratko, a provera ne zavisi od broja dama."], ["Ključ", "Kad su sve kolone zauzete, popunjeni su i svi redovi."]],
    frames({ n }) {
      return pick(search(n), (e, k) => {
        if (e.kind === "found") return { hl: ["return 1; // u svakoj koloni je dama, pa su i redovi puni"], say: full };
        if (e.kind === "end") return { answer: e.total, text: `ukupno ${e.total}`, hl: ["count((1 << n) - 1, 0, 0, 0)"], say: `Isprobano je sve. Za n = ${n} postoji ${ways(e.total)}, uz ${times(e.placed, "postavljenu damu", "postavljene dame", "postavljenih dama")}.` };
        if (e.kind === "dead") return { hl: ["let mut free = all & !(cols | right | left);"], say: `${maskSay(e)} Zajedno je to ceo red ${e.row}. Maska free je nula, pa poziv vraća 0.` };
        const { row, col } = e;
        return { hl: ["let queen = free & free.wrapping_neg(); // najniža jedinica", ...(k > 1 && row ? ["let right = (right | queen) << 1;", "let left = (left | queen) >> 1;"] : [])], say: moved(e) + (k === 1 ? `Ništa nije zauzeto, pa je slobodan ceo red. Uzima se najniža jedinica, kolona ${col}. Bit za kolonu 0 je na slici levo, da se poklapa sa tablom.` : k === 2 ? `Dama iz reda iznad drži svoju kolonu, a dijagonale su se pomerile za jedno mesto. ${maskSay(e)} Od slobodnih (${join(e.free)}) uzima se ${col}.` : `${e.last == null ? maskSay(e) + " " : ""}Slobodno: ${join(e.free)}. Dama ide na ${col}.`) };
      });
    },
    draw: (f, { n }) => [...bitGrid(f, n), ...lines([`postavljeno dama: ${num(f.placed)}`, `nađeno rasporeda: ${num(f.total)}`]), ...maskStrips(f, n), ...formula(f.text)],
    article: [
      ["Ideja", `
        <p>Za nastavak pretrage nije važno <b>gde</b> su dame, nego samo koja polja narednog reda one zauzimaju. Razlozi su tri: kolona, dijagonala koja se spušta udesno i dijagonala koja se spušta ulevo. Svaki razlog je jedan broj, u kom bit k govori o koloni k.</p>
        <p>Slobodna polja su tada jedna operacija: <code>all &amp; !(cols | right | left)</code>. Kako se skup zapisuje u broj, piše na stranici ${concept("bitmaska", "Bitmaska")}.</p>`],
      ["Od reda do reda", `
        <p>Kad dama stane na bit <code>queen</code>, za red ispod važi:</p>
        <pre>cols  | queen            kolona ostaje gde je
(right | queen) << 1     dijagonala je jedno mesto desno
(left  | queen) >> 1     dijagonala je jedno mesto levo</pre>
        <p>Maska <code>right</code> skuplja i bitove van table. Ne smetaju, jer ih <code>all &amp;</code> odbaci, a pošto redova ima najviše 9, ne mogu ni da izađu iz 32 bita.</p>`],
      ["Kako zna da je kraj", `
        <p>Broj reda se ne prosleđuje. Svaki red zauzme tačno jednu kolonu, pa kad su zauzete sve kolone, popunjeni su i svi redovi. Zato je dovoljno <code>cols == all</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!).</b> Po postavljenoj dami se uradi nekoliko operacija nad bitovima, bez prolaza kroz kolone ili dame. Za n = 9 je to 8.393 postavljanja.</p>
        <p><b>Memorija, O(n)</b>, samo za rekurziju. Na hipu se ne zauzima ništa.</p>`],
      ["Razlika prema prethodnom zadatku", `
        <p>Tamo je uz maske išao i spisak <code>queens</code>, jer je na kraju trebalo nacrtati tablu. Ovde ga nema, pa nema ni <code>pop</code>: funkcija ne menja ništa van sebe, i samo vraća broj.</p>`],
    ],
  };

  // ---------- 3. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "3. Pamćenje stanja", name: "Pamćenje stanja", file: "memo", title: "Da li smo ovde već bili?", height: H, fromLeft: true,
    time: "O(8ⁿ)", space: "O(8ⁿ)",
    lead: "Broj načina za ostatak table zavisi samo od tri maske. Ako dva različita rasporeda iznad daju iste maske, ostatak se broji jednom, a drugi put pročita iz mape.",
    pro: "Jedino ima granicu manju od faktorijela", con: "Na malim tablama se stanja skoro ne ponavljaju, a mapa je skupa",
    why: [["Prednost", "Za ogromno n je 8ⁿ mnogo manje od n!."], ["Mana", "Za n = 9 je od 8.394 poziva samo 545 pročitano iz mape."]],
    frames({ n }) {
      return pick(search(n, { known: new Map() }), (e, k) => {
        const row = e.q.length;
        if (e.kind === "found") return { hl: ["if cols == all {"], say: full };
        if (e.kind === "end") return { answer: e.total, text: `ukupno ${e.total}`, hl: ["count((1 << n) - 1, (0, 0, 0), &mut HashMap::new())"], say: `Ukupno ${ways(e.total)}. Mapa na kraju pamti ${times(e.states, "stanje", "stanja", "stanja")}, a dama je postavljana ${times(e.placed, "put", "puta", "puta")}. Bez mape bi bilo ${num(search(n).at(-1).placed)}.` };
        if (e.kind === "hit") return { prev: e.old.q, hl: ["return total; // drugim putem se već stiglo dovde"], say: `Dame su na kolonama ${e.q.join(", ")}, a ranije su bile na ${e.old.q.join(", ")}. Rasporedi su različiti, ali su u redu ${row} zauzeta <b>potpuno ista polja</b>, iz istih razloga. Zato i ostatak table ima isti broj načina: ${e.old.total}. Čita se iz mape, bez ijednog novog postavljanja.` };
        if (e.kind === "dead") return { hl: ["known.insert(state, total);"], say: `${maskSay(e)} Slobodnog polja nema. Za ovo stanje se pamti 0.` };
        return { hl: ["let queen = free & free.wrapping_neg(); // najniža jedinica"], say: moved(e) + (k === 1 ? `Stanje bez ijedne dame još nije u mapi, pa se računa kao i ranije. Dama ide na kolonu ${e.col}.` : `Ovo stanje ${e.last == null ? "nije u mapi" : "je i dalje u obradi"}. Slobodno: ${join(e.free)}. Dama ide na ${e.col}.`) };
      }, { head: 22, mid: 10, tail: 5, keep: ["hit"] });
    },
    draw: (f, { n }) => {
      const prev = f.prev ? f.prev : null;
      return [...bitGrid(f, n, (r, c) => (f.kind === "hit" && r === f.q.length ? { state: f.m.cols.includes(c) || f.m.right.includes(c) || f.m.left.includes(c) ? "compare" : "found" } : null)), ...lines([`postavljeno dama: ${num(f.placed)}`, `stanja u mapi: ${num(f.states)}, nađeno: ${num(f.total)}`]), ...maskStrips(f, n),
        ...(prev ? [...strip("now", 262, "dame sada", n, (i) => (i < f.q.length ? "active" : "ghost"), (i) => f.q[i] ?? ""), ...strip("old", 318, "dame kad je stanje prvi put viđeno", n, (i) => (i < prev.length ? "seen" : "ghost"), (i) => prev[i] ?? ""), mark.text("formula", PX + W2 / 2, 384, `iz mape: ${f.old.total}`, { anchor: "middle", cls: "strong", size: 18 })] : formula(f.text))];
    },
    article: [
      ["Ideja", `
        <p>Funkcija iz prethodnog rešenja zavisi samo od svoja tri broja. Ako se dvaput pozove sa istim, oba puta vrati isto. Zato se odgovor može zapamtiti u mapi i drugi put samo pročitati. To je ${concept("memoizacija", "memoizacija")}.</p>
        <p>Da se to zaista dešava, vidi se za n = 5. Dame na kolonama 1, 3, 0, 2 i dame na kolonama 2, 0, 3, 1 su različiti rasporedi, a u poslednjem redu zauzimaju potpuno ista polja. Scena staje na svakom takvom mestu i prikaže oba.</p>`],
      ["Šta mora da uđe u ključ", `
        <p>Nije dovoljno zapamtiti koja su polja slobodna u tekućem redu. Polje zauzeto kolonom ostaje zauzeto zauvek, a polje zauzeto dijagonalom je redom niže slobodno. Dva stanja sa istim <code>free</code> mogu zato da imaju različit broj rešenja. Ključ su sve tri maske posebno.</p>
        <p>Broj reda ne mora da uđe, jer se vidi iz <code>cols</code>: popunjeno je onoliko redova koliko ima zauzetih kolona.</p>`],
      ["Zamka: bitovi van table", `
        <p>U prethodnom rešenju <code>right</code> skuplja i bitove desno od table, i to ne smeta. Ovde smeta: dva stanja koja se razlikuju samo po njima su za igru ista, a za mapu različita. Zato se <code>right</code> posle pomeranja seče sa <code>all</code>. Bez toga je rezultat i dalje tačan, ali se pogodaka propusti još više.</p>`],
      ["Složenost: bolja na papiru", `
        <p><b>Vreme, O(8ⁿ).</b> Svaka maska ima najviše 2ⁿ vrednosti, pa različitih trojki nema više od 2ⁿ · 2ⁿ · 2ⁿ = 8ⁿ. Svako stanje se računa jednom, uz nekoliko operacija po slobodnom polju.</p>
        <p>Faktorijel raste brže od svakog stepena, pa je od nekog n ovo manje. Ali to n je veliko: tek za n = 20 je 20! veće od 8²⁰. Za n = 9 je 8⁹ oko 134 miliona, a 9! samo 362.880. Granica tu ne govori ništa.</p>
        <p>Stvarni brojevi: za n = 9 ima 7.218 različitih stanja, a poziva bez mape je 8.394. Ušteda je dakle oko 14 %, a svaki poziv sada računa heš i pristupa mapi.</p>
        <p><b>Memorija, O(8ⁿ)</b> u najgorem slučaju, jer se svako stanje čuva.</p>`],
      ["Šta poneti", `
        <p>Memoizacija vredi kad se stanja <b>često</b> ponavljaju. Pre nego što se doda, vredi izbrojati poziva i različitih stanja. Ako su ta dva broja blizu, mapa samo troši vreme.</p>`],
    ],
  };

  // ---------- 4. ogledalo ----------
  const half = (n) => Math.floor(n / 2);
  const halfRows = (n) => (q) => (q.length === 0 ? range(half(n) + (n % 2)) : n % 2 && q.length === 1 && q[0] === half(n) ? range(half(n)) : range(n));
  const mirror = {
    id: "ogledalo", tab: "4. Ogledalo", name: "Ogledalo", file: "mirror", title: "Prebroj polovinu i pomnoži sa dva", height: H, fromLeft: true, best: true, technique: ["Backtracking", "Bitmask", "Symmetry"],
    time: "O(n!)", space: "O(n)",
    lead: "Rasporedi dolaze u parovima: tabla i njena slika u ogledalu. Zato se broje samo oni kod kojih prva dama stoji levo, a rezultat se udvostruči.",
    pro: "Upola manje pretrage, bez ijedne dodatne strukture", con: "Srednja kolona kod neparnog n traži poseban poziv",
    why: [["Zašto je izabrano", "Od rešenja bez dodatne memorije ima najmanje posla, i najbrže je za svako n."], ["Ključ", "Za n veće od 1 nijedna ispravna tabla nije jednaka svom ogledalu."]],
    frames({ n }) {
      if (n === 1) return [{ q: [0], placed: 0, total: 1, kind: "found", answer: 1, text: "ukupno 1", hl: ["return 1; // jedina tabla koja je sama sebi ogledalo"], say: "Tabla sa jednim poljem je ista i u ogledalu, pa udvostručavanje ne bi valjalo. Zato se taj slučaj rešava odmah." }];
      const h = half(n);
      return pick(search(n, { rows: halfRows(n) }), (e, k) => {
        if (e.kind === "found") return { hl: ["return 1; // poslednji red ima najviše jedno mesto"], say: k === 1 ? `Dama je stala i u poslednji red: to je jedan raspored, sa kolonama ${e.q.join(", ")}. Njegovo ogledalo, ${flip(e.q).join(", ")}, na tabli je označeno sivim slovom Q. Ono se ne traži, nego će ga na kraju dodati množenje sa dva.` : `Još jedan raspored: ${e.q.join(", ")}. Ogledalo: ${flip(e.q).join(", ")}.` };
        if (e.kind === "end") return { answer: 2 * e.total, text: `2 · ${e.total} = ${2 * e.total}`, hl: ["2 * total // svaki raspored ima i svoju sliku u ogledalu"], say: `Sa prvom damom levo ${n % 2 ? "(ili u sredini, a drugom levo) " : ""}${plural(e.total, "postoji", "postoje", "postoji")} ${times(e.total, "raspored", "rasporeda", "rasporeda")}, pa ih ukupno ima 2 · ${e.total} = ${2 * e.total}. Dama je postavljana ${times(e.placed, "put", "puta", "puta")}, umesto ${num(search(n).at(-1).placed)}.` };
        if (e.kind === "dead") return { hl: ["let next = all & !(cols | right | left);"], say: `${maskSay(e)} ${e.allowed.length < n ? `Među dozvoljenim kolonama reda ${e.row} nema slobodne.` : `U redu ${e.row} nema slobodnog polja.`} Ova grana daje 0.` };
        const { row, col } = e;
        if (n % 2 && row === 0 && col === h) return { hl: ["let queen = 1 << (n / 2);"], say: `${moved(e)}Ostala je srednja kolona, ${h}. Ogledalo je ostavlja na mestu, pa ove table imaju par koji takođe počinje u sredini. Njih će podeliti drugi red.` };
        if (n % 2 && row === 1 && e.q[0] === h) return { hl: ["let free = half & !(queen >> 1);"], say: `${moved(e)}Druga dama ne može u srednju kolonu, pa je levo ili desno od nje. Broje se samo leve. Od njih otpada kolona ${h - 1}, jer je na dijagonali prve dame. Dama ide na ${col}.` };
        return { hl: row === 0 ? ["let mut total = count(all, half, 0, 0, 0);"] : ["let queen = free & free.wrapping_neg(); // najniža jedinica"], say: moved(e) + (row === 0 ? `Prva dama ide na kolonu ${col}. ${k === 1 ? `Maska half pušta samo ${h === 1 ? "kolonu" : "kolone"} ${join(range(h))}. Raspored koji počinje desno je ogledalo nekog koji počinje levo, pa ga ne treba tražiti.` : "Desna polovina se i dalje ne gleda."}` : `Slobodno: ${join(e.free)}. Dama ide na ${col}.`) };
      });
    },
    draw: (f, { n }) => {
      const allowed = f.allowed && f.allowed.length < n ? f.allowed : null, twin = f.kind === "found" && n > 1 ? flip(f.q) : [];
      return [...bitGrid(f, n, (r, c) => (twin[r] === c ? { text: "Q", state: "seen" } : allowed && r === f.row && !allowed.includes(c) ? { text: "", state: "dim" } : null)), ...lines([`postavljeno dama: ${num(f.placed)}`, `nađeno u polovini: ${num(f.total)}`]), ...maskStrips(f, n), ...formula(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad se tabla okrene levo-desno, nijedan par dama ne počne niti prestane da se gleda. Zato svaki ispravan raspored ima i svoj par u ogledalu. Iz svakog para tačno jedan ima prvu damu u levoj polovini. Dovoljno je prebrojati te.</p>
        <p>U prethodnom zadatku je ogledalo moralo i da se napiše. Ovde je to samo množenje sa dva. Opšti oblik ideje je na stranici ${concept("simetrija", "Simetrija")}.</p>`],
      ["Zašto sme da se pomnoži sa dva", `
        <p>Množenje je tačno samo ako nijedan raspored nije sam sebi par. Raspored jednak svom ogledalu bi svaku damu imao u srednjoj koloni. U jednoj koloni sme da bude samo jedna, pa je to moguće jedino za n = 1. Taj slučaj je izdvojen na početku.</p>
        <p>Iz istog razloga je odgovor za svako n veće od 1 paran broj: 0, 0, 2, 10, 4, 40, 92, 352.</p>`],
      ["Srednja kolona", `
        <p>Za neparno n prva dama može da bude u sredini, a ogledalo je tu i ostavi. Parovi se onda razlikuju tek u drugom redu. U njemu srednja kolona više nije slobodna, pa je druga dama levo ili desno, i opet se broje samo leve.</p>
        <p>U kodu je to drugi poziv funkcije <code>count</code>. Maska <code>half &amp; !(queen &gt;&gt; 1)</code> su leve kolone bez one koju prva dama gleda po dijagonali.</p>`],
      ["Sitno ubrzanje u poslednjem redu", `
        <p>Uslov <code>cols == all</code> se ispituje odmah posle postavljanja, a ne na početku sledećeg poziva. Time se za svaki nađeni raspored uštedi jedan poziv. Sme odmah da se vrati 1, jer je pred poslednji red slobodna samo jedna kolona, pa drugog mesta i ne može da bude.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!).</b> Posla je upola manje, ali oznaka to ne vidi. Za n = 9 se dama postavi 4.197 puta, umesto 8.393.</p>
        <p><b>Memorija, O(n)</b>, samo za rekurziju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>count</code> dobija slobodne kolone kao parametar. Zato isti kod radi i za prvi red, gde je dozvoljena samo polovina, i za sve ostale.</li>
        <li><code>let cols = cols | queen;</code> unutar petlje pravi novo ime sa istim slovima. Staro <code>cols</code> ostaje netaknuto i opet važi u sledećem krugu.</li></ul>`],
    ],
  };

  LC.start({
    number: 52, title: "N-Queens II", difficulty: "Teško", url: "https://leetcode.com/problems/n-queens-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: zagonetka; raspoređivanje ide uz zadatak 37",
      summary: "Na koliko načina n dama može da stane na tablu n × n, a da se nijedne dve ne gledaju.",
      topics: ["N-Queens", "Bit manipulation", "Recursion"],
      techniques: ["Bitmask", "Memoization", "Pruning", "Symmetry", "Backtracking"],
      structures: ["HashMap", "Vec"],
      rust: ["abs_diff", "any and all", "enumerate", "if let", "Bit shifts", "push and pop"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Neparno, stanja se ponavljaju", values: { n: "5" } },
        { label: "LeetCode 1: n = 4", values: { n: "4" } },
        { label: "Manje rešenja nego za 5", values: { n: "6" } },
        { label: "Obična šahovska tabla", values: { n: "8" } },
        { label: "Bez rešenja", values: { n: "3" } },
        { label: "LeetCode 2: n = 1", values: { n: "1" } },
      ],
      parse(v) {
        if (!/^\s*\d+\s*$/.test(v.n)) throw new Error("n: potreban je ceo broj.");
        const n = +v.n;
        if (n < 1 || n > 8) throw new Error("n: za prikaz treba od 1 do 8. Zadatak dozvoljava do 9.");
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid: ({ n }, ans) => ans === solve(n).length,
    },
    scenes: [task, compare, bitmask, memo, mirror],
    compare: {
      nLabel: "veličina table n",
      race: [4, 5, 6, 7, 8, 9],
      layouts: [["all", "tabla n × n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje teče u zasebnom procesu. Ulaz je samo n, pa se isti poziv ponavlja. Procesor zato malu pretragu može da nauči napamet, i prvi poziv je u stvarnosti nešto sporiji. Zadatak dozvoljava n do 9; veći su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: ogledalo",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : `${num(v < 1e4 ? Math.round(v / 100) / 10 : Math.round(v / 1000))} µs`), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const s = at(9), b = at(12), names = { compare_queens: "poređenje dama", bitmask: "bitmaske", memo: "pamćenje stanja" };
        const lost = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.mirror * 0.97).map((k) => `za n = ${r.n} je brže ${names[k]} (${us(r[k])} prema ${us(r.mirror)})`));
        return `<p>Za n = 9, najviše što zadatak dozvoljava, traje ${us(s.mirror)}. Ne zauzima nikakvu memoriju osim rekurzije, a pretražuje samo polovinu table.</p>
        <ul><li><b>Zašto ne same bitmaske:</b> isti postupak bez ogledala, ${x(s.bitmask, s.mirror)} puta sporiji za n = 9. Kod je kraći za desetak redova, pa je to dobar prvi korak, na koji se ogledalo lako doda.</li>
        <li><b>Zašto ne pamćenje stanja, kad ima manju granicu:</b> zato što ulaz ima granicu. Za n = 9 traje ${us(s.memo)}, dakle ${x(s.memo, s.mirror)} puta duže, jer se stanja retko ponavljaju, a svako mora u mapu. I za n = 12 je ${x(b.memo, b.mirror)} puta sporije.</li>
        <li><b>Zašto ne poređenje dama:</b> svaku proveru radi iznova. Za n = 9 traje ${us(s.compare_queens)}, dakle ${x(s.compare_queens, s.mirror)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Manji red veličine nije uvek brži", `
          <p>Pamćenje stanja ima granicu O(8ⁿ), a ostala tri rešenja faktorijel. Za dovoljno veliko n 8ⁿ je manje. Ipak je izabrano rešenje sa faktorijelom, iz tri razloga:</p>
          <ul><li>Zadatak dozvoljava n do 9. Dotle je i sama granica n! manja od 8ⁿ, a izjednače se tek oko n = 20.</li>
          <li>Obe granice su daleko iznad stvarnosti. Poziva za n = 9 ima 8.394, a različitih stanja 7.218. To je prava razlika, i ona je mala.</li>
          <li>Posao po pozivu nije isti: nekoliko operacija nad bitovima prema hešu i pristupu mapi.</li></ul>
          <p>Da je n veliko, odluka bi bila teža, jer bi stanja bilo previše i za memoriju.</p>`],
        ["Kako čitati grafikon", `
          <p>Sve četiri linije rastu približno istim nagibom, jer obilaze skoro isto stablo. Razmak između njih je cena jednog koraka, i vidi se jasnije nego u prethodnom zadatku, gde je dobar deo vremena odlazio na pravljenje tabli.</p>
          <p>Pamćenje stanja na malim tablama stoji iznad svih, čak i iznad poređenja dama. Kako n raste, provera svih dama postaje sve duža, a heš košta isto, pa se linije ukrste.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ovaj zadatak:</b> ogledalo.</li>
          <li><b>Pišeš napamet:</b> poređenje dama, jer se pravilo lako izvede. Za n do 9 traje manje od milisekunde ili oko nje.</li>
          <li><b>Neka polja su zabranjena:</b> bitmaske bez ogledala, jer takva tabla više nije simetrična.</li>
          <li><b>Treba odgovor za samo nekoliko malih n, i to milione puta:</b> izračunaj jednom i zapamti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gotova tabela odgovora.</b> Pošto je n od 1 do 9, funkcija može da bude samo niz od devet brojeva i jedno čitanje. To bi bilo najbrže i prošlo bi na LeetCode-u, ali ništa ne računa: brojevi bi morali da se dobiju jednim od ova četiri rešenja. Zato nije scena, nego je pomenuto ovde.</li>
          <li><b>Rešenje prethodnog zadatka, pa dužina spiska.</b> Tačno je, ali pravi sve table da bi ih bacilo.</li>
          <li><b>Oznake u tri niza.</b> Prikazane su u <a href="../leetcode_0051_n_queens/index.html#oznake">zadatku 51</a>, i ovde bi bile iste.</li>
          <li><b>Sve simetrije kvadrata.</b> Uz okretanja se broji još manje, ali table koje su iste posle okretanja moraju da se izdvoje. Koristi se kad se računaju rekordi za veliko n.</li>
          <li><b>Bez rekurzije, sa sopstvenim stekom.</b> Isti postupak, samo duže napisan.</li></ul>`],
      ],
    },
  });
})();
