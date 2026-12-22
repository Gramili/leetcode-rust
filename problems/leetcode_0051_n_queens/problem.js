// N-Queens: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  const H = 436;
  const ways = (n) => times(n, "tabla", "table", "tabli");
  const fact = (n) => range(n).reduce((a, i) => a * (i + 1), 1);
  /** Nađene table, dve po redu: kolone dama, red po red. */
  const foundList = (found, hot = 0, total = null) => [mark.text("foundl", PX, 291, `nađeno: ${found.length}${total == null ? "" : ` od ${total}`}`, { cls: "label", size: 14 }),
    ...found.map((q, i) => mark.cell("f" + i, PX + (i % 2) * 160, 299 + Math.floor(i / 2) * 27, 152, 23, q.join(" "), { size: 14, state: i >= found.length - hot ? "found" : "seen" }))];
  const answerOf = (n) => solve(n);
  const endSay = (f, n, more) => `Isprobano je sve. ${f.found.length ? `Za n = ${n} postoji ${ways(f.found.length)}.` : `Za n = ${n} ne postoji nijedan raspored, pa se vraća prazan spisak.`} ${more}`;
  const moved = (e) => (e.last == null ? "" : `Sa damom u koloni ${e.last} je u redu ${e.row} sve isprobano, pa se ona sklanja. `);
  const wins = "Svaki red ima damu i nijedne dve se ne gledaju. Tabla ide u rezultat.";

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Postavi n dama koje se ne gledaju", height: H, fromLeft: true,
    lead: "Na tablu n × n treba postaviti <b>n</b> šahovskih dama tako da nijedna ne napada drugu. Vrati <b>sve</b> takve table, bilo kojim redom. Tabla je spisak redova: <code>Q</code> je dama, a tačka prazno polje.",
    frames({ n }) {
      const sol = answerOf(n), r = Math.floor((n - 1) / 2), c = Math.min(1, n - 1), f = [];
      f.push({ q: [], list: [], say: `Tabla ima ${n} × ${n} ${plural(n * n, "polje", "polja", "polja")}, a dama treba da bude ${n}. U jednom redu ne mogu da budu dve, jer bi se gledale. Zato svaki red mora da dobije <b>tačno jednu</b>.` });
      if (n > 1) {
        const one = Array(r).fill(-99); one[r] = c;
        f.push({ q: one, only: [r, c], list: [], say: `Dama gleda vodoravno, uspravno i po obe dijagonale, koliko god polja ima. Ova na polju ${pos(r, c)} zauzima sva polja označena sa ×.` });
      }
      if (sol.length) {
        f.push({ q: sol[0], list: sol.slice(0, 1), hot: 1, say: `Ovo je ispravna tabla. Dovoljno je zapisati kolonu dame za svaki red: ${sol[0].join(", ")}. U rezultatu je to spisak redova sa tačkama i slovom Q.` });
        if (sol.length > 1) f.push({ q: flip(sol[0]), list: [sol[0], flip(sol[0])], hot: 1, say: "Kad se tabla pogleda u ogledalu, levo i desno zamene mesta. Dame se ni tada ne gledaju, pa je i to ispravna tabla. Zadatak ih broji kao dve." });
        f.push({ q: [], answer: sol, list: sol, say: `Za n = ${n} ${plural(sol.length, "postoji", "postoje", "postoji")} ukupno ${ways(sol.length)}. Svaka je desno zapisana kolonama, red po red.` });
      } else f.push({ q: [], answer: [], list: [], say: `Za n = ${n} takvog rasporeda nema. Rezultat je tada prazan spisak, a ne greška.` });
      return f;
    },
    draw: (f, { n }) => [...(f.only ? grid(n, f.q, (r, c) => { const [a, b] = f.only; return r === a && c === b ? null : r === a || c === b || Math.abs(r - a) === Math.abs(c - b) ? { text: "×", state: "compare" } : { text: "", state: "idle" }; }) : grid(n, f.q)), ...lines([`n = ${n}`, "× je polje koje neka dama gleda"]), ...foundList(f.list, f.hot)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Dama u šahu se kreće vodoravno, uspravno i dijagonalno, koliko god polja hoće. Na tabli 8 × 8 treba postaviti osam dama tako da nijedna ne može da uzme drugu. To je zagonetka stara više od 170 godina, a ovde je tabla bilo koje veličine.</p>
        <p>Traže se svi rasporedi, a ne samo jedan. Za n = 8 ih ima 92, a za n = 9 ima 352.</p>`],
      ["Šta se odmah vidi", `
        <ul><li><b>Svaki red ima tačno jednu damu.</b> Dama je n, redova je n, a dve ne mogu u isti red. Isto važi i za kolone.</li>
        <li>Zato se raspored zapisuje kao n brojeva: kolona dame za red 0, red 1, i tako dalje. Svi ti brojevi su različiti.</li>
        <li><b>Dijagonalu</b> dele dve dame kod kojih je razmak redova jednak razmaku kolona.</li></ul>
        <p>Ove tri činjenice, i zadaci istog oblika, objašnjeni su na stranici ${concept("n-dama", "N dama")}.</p>`],
      ["Pravila i ograničenja", `
        <ul><li>n je od 1 do 9. Najviše je dakle 81 polje.</li>
        <li>Za n = 2 i n = 3 rešenja nema, i tada se vraća prazan spisak.</li>
        <li>Za n = 1 rešenje je tabla sa jednim poljem i damom na njemu.</li>
        <li>Table mogu da se vrate bilo kojim redom. To je sloboda koju najbrže rešenje koristi.</li>
        <li>Slike u ogledalu i okrenute table broje se kao različite.</li></ul>`],
      ["Koliko toga ima da se isproba", `
        <p>Bez ikakvog razmišljanja, 9 dama na 81 polje može da se stavi na oko 260 milijardi načina. Po jedna u svakom redu daje 9⁹, oko 387 miliona. Kad su i kolone različite, ostaje 9! = 362.880.</p>
        <p>Pretraga koja staje čim se dve dame vide postavi ih ukupno samo 8.393. Svaka pametna odluka skida po nekoliko nula.</p>`],
      ["Pet rešenja", `
        <ol><li>Svi redosledi kolona, pa provera dijagonala na kraju.</li>
        <li>Dama po dama, uz pregled table pre svakog postavljanja.</li>
        <li>Isto, ali se pamti koje su kolone i dijagonale zauzete.</li>
        <li>Isto, ali su zauzeta mesta bitovi tri broja.</li>
        <li>Pretražuje se samo pola table, a druga polovina se dobije iz ogledala.</li></ol>`],
    ],
  };

  // ---------- 1. svi redosledi ----------
  const orders = {
    id: "svi_redosledi", tab: "1. Svi redosledi", name: "Svi redosledi", file: "all_orders", title: "Rasporedi sve, pa proveri", height: H, fromLeft: true,
    time: "O(n² · n!)", space: "O(n)",
    lead: "Svaki red dobije drugu kolonu, pa se proverava samo da li se neke dame gledaju po dijagonali. Isprobaju se svi redosledi kolona.",
    pro: "Pretraga i pravilo su odvojeni, pa je lako uveriti se da je tačno", con: "Grešku iz prva dva reda vidi tek kad popuni celu tablu, i to iznova svaki put",
    why: [["Prednost", "Provera je na jednom mestu, i može da se zameni bilo kojim drugim pravilom."], ["Mana", "Za n = 9 pravi 362.880 tabli, a ispravnih je 352."]],
    frames({ n }) {
      const ev = [], q = range(n), found = [];
      (function arrange(row) {
        if (row === n) {
          let bad = null;
          for (let low = 0; low < n && !bad; low++) for (let top = 0; top < low && !bad; top++) if (Math.abs(q[low] - q[top]) === low - top) bad = [top, low];
          if (!bad) found.push([...q]);
          ev.push({ kind: bad ? "clash" : "found", q: [...q], bad, made: ev.length + 1, found: [...found] });
          return;
        }
        for (let o = row; o < n; o++) { [q[row], q[o]] = [q[o], q[row]]; arrange(row + 1); [q[row], q[o]] = [q[o], q[row]]; }
      })(0);
      const f = pick(ev, (e, k) => {
        if (e.kind === "found") return { hl: ["found.push(queens.iter().map(line).collect());"], say: k === 1 ? "Nijedan par nema jednak razmak redova i kolona, pa se dame ne gledaju ni po dijagonali. Tabla ide u rezultat." : wins };
        const [a, b] = e.bad, gap = b - a;
        return { hl: ["if peaceful(queens) {"], say: k === 1 ? `Kolone su različite, pa se uspravno niko ne gleda. Ali dame u redovima ${a} i ${b} su na istoj dijagonali: razmak redova je ${gap}, a razmak kolona |${e.q[a]} − ${e.q[b]}| je isto ${gap}. Cela tabla otpada.` : `Redovi ${a} i ${b}: razmak redova je ${gap}, i razmak kolona je ${gap}. Otpada.` };
      }, { head: 20, mid: 8, tail: 3 });
      f.unshift({ q: range(n), made: 0, found: [], start: true, hl: ["let mut queens: Vec<usize> = (0..n as usize).collect();"], say: `Na početku red r ima kolonu r. Zamenama će nastati svih ${num(fact(n))} redosleda. Pošto je svaka kolona u nizu tačno jednom, dve dame nikad nisu u istoj koloni.` });
      f.push({ q: [], made: ev.length, found, answer: found, hl: ["arrange(&mut queens, 0, &mut found);"], say: endSay({ found }, n, `Napravljeno je ${num(ev.length)} ${plural(ev.length, "potpuna tabla", "potpune table", "potpunih tabli")}, a proveravanje je počinjalo tek od pune.`) });
      return f;
    },
    draw: (f, { n }) => [...grid(n, f.q, (r, c) => (f.q[r] !== c ? { text: "", state: "idle" } : { state: f.bad?.includes(r) ? "compare" : f.kind === "found" ? "found" : "active" }), true), ...(f.bad ? [between(n, f.bad[0], f.q[f.bad[0]], f.bad[1], f.q[f.bad[1]])] : []),
      ...lines([`napravljeno tabli: ${num(f.made)} od ${num(fact(n))}`, "narandžasto: par koji se gleda"]), ...(f.q.length ? strip("q", 100, "queens: kolona dame za svaki red", n, (i) => (f.bad?.includes(i) ? "compare" : "idle"), (i) => f.q[i]) : []), ...foundList(f.found, f.kind === "found" ? 1 : 0)],
    article: [
      ["Ideja", `
        <p>Raspored sa jednom damom u svakom redu i svakoj koloni je isto što i ${concept("permutacije", "permutacija")} brojeva od 0 do n − 1: na mestu r stoji kolona dame u redu r. Nabrajanje svih permutacija je već rešeno u zadatku <a href="../leetcode_0046_permutations/index.html#zamene">46</a>, i ovde je isti kod, sa zamenama u mestu.</p>
        <p>Ostaje samo da se iz svih izdvoje one kod kojih se dame ne gledaju po dijagonali.</p>`],
      ["Kako se prepoznaje dijagonala", `
        <p>Po dijagonali se pri svakom koraku menjaju i red i kolona, oba za jedan. Zato su dve dame na istoj dijagonali tačno onda kad je razmak redova jednak razmaku kolona:</p>
        <pre>red 1, kolona 3  i  red 3, kolona 1
|1 - 3| = 2      i  |3 - 1| = 2      gledaju se</pre>
        <p>Jedno poređenje pokriva obe dijagonale, jer apsolutna vrednost zaboravi na koju stranu se ide.</p>`],
      ["Zašto je tačno", `
        <p>U svakoj ispravnoj tabli su kolone različite, pa je ona jedna od permutacija i neće biti propuštena. Obrnuto, permutacija kod koje nijedan par nije na dijagonali ispunjava sva pravila. Svaka permutacija nastane jednom, pa nema ni ponovljenih tabli.</p>`],
      ["Gde se gubi vreme", `
        <p>Neka prve dve dame stoje na poljima (0, 0) i (1, 1). Već se gledaju, i ma šta bilo ispod, tabla ne valja. Ovo rešenje ipak napravi svih (n − 2)! nastavaka i svaki odbaci posebno. Za n = 9 to je 5.040 uzaludnih tabli zbog samo jedne greške na vrhu.</p>
        <p>Sledeća četiri rešenja proveravaju pre nego što krenu dublje. To je ${concept("odsecanje", "odsecanje")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · n!).</b> Permutacija ima n!, a provera gleda najviše n · (n − 1) / 2 parova. U praksi stane ranije, jer se neki par brzo nađe.</p>
        <p><b>Memorija, O(n)</b>, za niz kolona i rekurziju. Rezultat se ne računa.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..low).any(...)</code> staje čim nađe par koji se gleda. O tome je stranica ${concept("any-i-all", "any i all")}.</li>
        <li><code>abs_diff</code> daje razmak dva broja tipa <code>usize</code> bez opasnosti od negativnog međurezultata.</li>
        <li><code>".".repeat(k)</code> pravi tekst od k tačaka. Za k = 0 je to prazan tekst, pa ivice table ne traže poseban slučaj. Više na stranici ${concept("repeat", "repeat")}.</li></ul>`],
    ],
  };

  // ---------- 2. pregled table ----------
  const scan = {
    id: "pregled_table", tab: "2. Pregled table", name: "Pregled table", file: "scan_board", title: "Pre postavljanja pogledaj ko gleda to polje", height: H, fromLeft: true,
    time: "O(n² · n!)", space: "O(n²)",
    lead: "Dame se postavljaju red po red. Za svako polje se pogledaju polja iznad njega, u tri pravca. Ako neka dama gleda ovamo, polje se preskače.",
    pro: "Najbliže načinu na koji bi se radilo rukom, i bez ijedne pomoćne tabele", con: "Isti pravci se pretražuju iznova za svako polje",
    why: [["Prednost", "Greška se vidi čim nastane, pa se ispod nje ništa ne gradi."], ["Mana", "Sama provera jednog polja traje do 3n čitanja."]],
    frames({ n }) {
      const ev = [], q = [], found = [], s = { read: 0, placed: 0 };
      const tell = (kind, more) => ev.push({ kind, q: [...q], ...s, found: [...found], ...more });
      (function place(row) {
        if (row === n) { found.push([...q]); tell("found"); return; }
        let any = false;
        for (let col = 0; col < n; col++) {
          const looked = [];
          let by = null;
          for (let up = 1; up <= row && by == null; up++) for (const c of [col, col - up, col + up]) if (by == null && c >= 0 && c < n) { looked.push([row - up, c]); s.read++; if (q[row - up] === c) by = row - up; }
          if (by != null) { tell("blocked", { row, col, by, looked }); continue; }
          any = true; s.placed++; q.push(col); tell("put", { row, col, looked }); place(row + 1); q.pop();
          tell("back", { row, col });
        }
        if (!any) ev.at(-1).stuck = true;
      })(0);
      const f = pick(ev, (e, k) => {
        const { row, col, by } = e, stuck = e.stuck ? ` Time u redu ${row} nema nijednog slobodnog polja, i sve ovo ne vodi nikud.` : "";
        if (e.kind === "found") return { hl: ["found.push(board.iter().map(text).collect());"], say: wins };
        if (e.kind === "back") return { hl: ["board[row][col] = '.'; // skloni damu"], say: k === 1 ? `Sa damom na ${pos(row, col)} je isprobano sve, pa se ona sklanja. Tabla je opet ista kao pre nje, i može da se proba sledeća kolona.` : `Dama sa ${pos(row, col)} se sklanja.` };
        if (e.kind === "blocked") return { hl: ["if attacked(board, row, col) {"], say: (k === 1 ? `Da li ${pos(row, col)} može? Gleda se naviše: pravo gore i po obe dijagonale, red po red. Dama na ${pos(by, e.q[by])} je ${how(e.q, by, row, col)}, pa polje otpada.` : `${pos(row, col)}: dama na ${pos(by, e.q[by])} je ${how(e.q, by, row, col)}.`) + stuck };
        return { hl: ["board[row][col] = 'Q';"], say: row === 0 && k === 1 ? "Iznad prvog reda nema ničega, pa dama može na prvo polje. Sada se ide red niže." : `${pos(row, col)}: ${e.looked.length ? `pregledanih polja iznad ima ${e.looked.length}, i ni na jednom nema dame` : "iznad nema ničega"}. Dama ostaje tu${row + 1 < n ? `, i ide se u red ${row + 1}` : ""}.` };
      }, { head: 26, mid: 8, tail: 4 });
      f.push({ q: [], ...s, found, answer: found, hl: ["place(&mut vec![vec!['.'; n]; n], 0, &mut found);"], say: endSay({ found }, n, `Dama je postavljana ${times(s.placed, "put", "puta", "puta")}, a polja je pročitano ${num(s.read)}.`) });
      return f;
    },
    draw: (f, { n }) => {
      const on = (r, c) => f.looked?.some(([a, b]) => a === r && b === c);
      return [...grid(n, f.q, (r, c) => {
        if (r === f.row && c === f.col) return f.kind === "blocked" ? { text: "?", state: "compare" } : f.kind === "back" ? { text: "", state: "compare" } : { state: "active" };
        if (f.kind === "found") return f.q[r] === c ? { state: "found" } : null;
        if (r === f.by && c === f.q[r]) return { state: "compare" };
        return on(r, c) ? { text: "", state: "seen" } : f.q[r] === c ? null : { text: "", state: "idle" };
      }, true), ...(f.kind === "blocked" ? [between(n, f.by, f.q[f.by], f.row, f.col)] : []),
        ...lines([`postavljeno dama: ${num(f.placed)}`, `pročitano polja: ${num(f.read)}`, "popunjena siva polja su upravo pregledana"]), ...foundList(f.found, f.kind === "found" ? 1 : 0)];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se prvo popuni cela tabla, svaka dama se proveri <b>pre</b> nego što se postavi. Ako polje gleda neka od dama iznad, nema svrhe ići dalje. Ako ne gleda, dama ostaje i rešava se sledeći red.</p>
        <p>Kad se red potroši, poslednja dama se skloni i proba se njena sledeća kolona. To je ${concept("vracanje-unazad", "vraćanje unazad")} u najčistijem obliku: izaberi, reši ostatak, povuci izbor.</p>`],
      ["Zašto se gleda samo naviše", `
        <p>Dame se postavljaju odozgo nadole, pa je ispod tekućeg reda tabla prazna. U istom redu takođe nema nikog, jer svaki red dobija jednu. Od osam pravaca u kojima dama gleda ostaju tri: pravo gore, gore levo i gore desno.</p>`],
      ["Koliko se štedi", `
        <p>Za n = 9 prethodno rešenje napravi 362.880 potpunih tabli. Ovo postavi ukupno 8.393 dame, na svim dubinama zajedno. Kad se neki red zaglavi, ništa ispod njega se i ne napravi.</p>`],
      ["Zamke", `
        <ul><li><b>Ivice table.</b> Levo od kolone 0 nema polja, a indeks tipa <code>usize</code> ne može da bude negativan. <code>checked_sub</code> tada vraća <code>None</code>, umesto da program stane.</li>
        <li><b>Sklanjanje dame.</b> Ako se zaboravi <code>board[row][col] = '.'</code>, stara dama ostane i zabranjuje polja u svim kasnijim granama.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n² · n!).</b> Broj postavljanja je ograničen sa nekoliko puta n!. U svakom redu se proba n kolona, a provera jedne čita do 3n polja. Granica je ista kao kod prethodnog rešenja, a stvarni broj koraka je mnogo manji. Zato ovde više govori merenje.</p>
        <p><b>Memorija, O(n²)</b>, za tablu na kojoj se radi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>is_some_and</code> spaja dva pitanja: da li mesto postoji, i da li na njemu stoji dama.</li>
        <li><code>line.get(col + up) == Some(&amp;'Q')</code> radi isto za desnu ivicu: van reda je <code>None</code>.</li>
        <li><code>any</code> staje kod prve dame koju nađe, pa se ostatak ne čita.</li></ul>`],
    ],
  };

  // ---------- 3. oznake ----------
  const inputRow = (f) => (f.kind === "put" || f.kind === "dead" ? f.row : null);
  const blockedText = (e) => {
    const q = e.q.slice(0, e.row), out = range(sizeOf(e)).filter((c) => !e.free.includes(c));
    return out.map((c) => { const by = sees(q, e.row, c); return `${c} (dama u redu ${by}${q[by] === c ? ", kolona" : ", dijagonala"})`; });
  };
  const sizeOf = (e) => e.size;
  const withSize = (ev, n) => ev.map((e) => ({ ...e, size: n }));
  const marks = {
    id: "oznake", tab: "3. Oznake", name: "Oznake", file: "marks", title: "Zapamti koje su kolone i dijagonale zauzete", height: H, fromLeft: true,
    time: "O(n · n!)", space: "O(n)",
    lead: "Svako polje je na jednoj koloni i dve dijagonale. Kad dama stane na polje, te tri linije se označe kao zauzete. Provera polja su onda samo tri čitanja.",
    pro: "Provera ne zavisi od veličine table; lako se menja i objašnjava", con: "Pri svakom postavljanju i sklanjanju menja se po tri oznake",
    why: [["Prednost", "Ista pretraga kao prethodna, a pregled table je nestao."], ["Ključ", "Na jednoj vrsti dijagonala je red − kolona stalno, a na drugoj red + kolona."]],
    frames({ n }) {
      const ev = withSize(search(n), n);
      const f = pick(ev, (e, k) => {
        if (e.kind === "found") return { hl: ["self.found.push(self.queens.iter().map(line).collect());"], say: wins };
        if (e.kind === "end") return { answer: e.found, hl: ["search.found"], say: endSay(e, n, `Postavljanja je bilo ${num(e.placed)}, isto kao kod pregleda table. Jeftinija je samo provera.`) };
        if (e.kind === "dead") return { hl: ["if self.cols[col] || falling || self.rising[row + col] {"], say: `U redu ${e.row} je zauzeto sve: ${e.row ? blockedText(e).join("; ") : ""}. Dalje se ne može, pa se vraćamo u red iznad.` };
        const { row, col } = e;
        return { hl: ["self.mark(row, col, true);", ...(e.last == null ? [] : ["self.mark(row, col, false); // skloni damu i oznake"])], say: moved(e) + (k === 1 ? `Dama dolazi na ${pos(row, col)} i označava tri linije: kolonu ${col}, padajuću dijagonalu ${row} + ${n} − ${col} = ${row + n - col} i rastuću ${row} + ${col} = ${row + col}.` : `Prva slobodna kolona u redu ${row} je ${col}. Označavaju se kolona ${col} i dijagonale ${row + n - col} i ${row + col}.`) };
      });
      return f;
    },
    draw: (f, { n }) => {
      const own = f.kind === "put" ? [f.col, f.row + n - f.col, f.row + f.col] : [], q = f.q;
      const set = (fn) => new Set(q.map(fn)), cols = set((c) => c), fall = set((c, r) => r + n - c), rise = set((c, r) => r + c);
      const st = (taken, k) => (i) => (i === own[k] ? "active" : taken.has(i) ? "compare" : "ghost");
      return [...grid(n, q, (r, c) => (f.kind === "found" && q[r] === c ? { state: "found" } : f.kind === "dead" && r === f.row ? { state: "compare" } : null)), ...lines([`postavljeno dama: ${num(f.placed)}`], 24),
        ...strip("c", 66, "cols: zauzete kolone", n, st(cols, 0), (i) => i), ...strip("d", 122, "falling: dijagonale \\, broj je red + n − kolona", 2 * n, st(fall, 1), (i) => i), ...strip("u", 178, "rising: dijagonale /, broj je red + kolona", 2 * n, st(rise, 2), (i) => i), ...foundList(f.found, f.kind === "found" ? 1 : 0)];
    },
    article: [
      ["Ideja", `
        <p>Pregled table stalno odgovara na isto pitanje: ima li dame na ovoj koloni, ili na ove dve dijagonale? Odgovor se menja samo kad se dama postavi ili skloni. Zato ga je jeftinije pamtiti nego svaki put tražiti.</p>
        <p>Pomaže to što dijagonale imaju brojeve:</p>
        <pre>red - kolona            red + kolona
 0 -1 -2 -3              0  1  2  3
 1  0 -1 -2              1  2  3  4
 2  1  0 -1              2  3  4  5
 3  2  1  0              3  4  5  6</pre>
        <p>U levoj tabeli su isti brojevi duž linija koje padaju udesno, a u desnoj duž linija koje rastu udesno. Razlika ume da bude negativna, a indeks ne sme. Zato se na nju dodaje n.</p>`],
      ["Zašto je tačno", `
        <p>Dve dame se gledaju tačno onda kad dele kolonu ili jednu od dijagonala, jer red nikad ne dele. Dve dame na istoj dijagonali imaju isti zbir, ili istu razliku. Tri čitanja zato odgovaraju na isto pitanje kao ceo pregled table.</p>
        <p>Oznaka se briše kad se dama skloni. To je bezbedno, jer na jednoj liniji nikad nema dve dame, pa se briše oznaka baš te.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno brisanje.</b> Oznaka koja ostane tiho smanjuje broj rešenja. Zato postavljanje i sklanjanje zovu istu funkciju <code>mark</code>, sa <code>true</code> i <code>false</code>.</li>
        <li><b>Redosled u izrazu.</b> Piše <code>row + n - col</code>, a ne <code>row - col + n</code>. Iz drugog zapisa bi međurezultat bio negativan, i program bi stao.</li>
        <li><b>Dužina tabele.</b> Dijagonala jedne vrste ima 2n − 1, a brojevi idu do 2n − 1, pa je 2n mesta dovoljno.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n · n!).</b> Broj postavljanja je isti kao kod prethodnog rešenja, a za svaki red se proba n kolona, svaka uz tri čitanja. Ceo jedan množilac n je nestao.</p>
        <p><b>Memorija, O(n)</b>, za 5n oznaka i niz kolona. Prava tabla više nije potrebna; tekst se pravi tek za nađeni raspored.</p>`],
      ["Detalji u Rustu", `
        <p>Pretraga ima šest delova stanja. Da ih rekurzivna funkcija ne bi nosila kao šest parametara, spakovani su u strukturu <code>Search</code>, a <code>place</code> je njena metoda. Struktura je unutar glavne funkcije, pa se kod kopira u LeetCode u jednom komadu.</p>`],
    ],
  };

  // ---------- 4. bitmaske ----------
  const maskSay = (e, n) => `Kolone: ${e.m.cols.length ? join(e.m.cols) : "nijedna"}; udesno: ${e.m.right.length ? join(e.m.right) : "nijedna"}; ulevo: ${e.m.left.length ? join(e.m.left) : "nijedna"}.`;
  const maskStrips = (f, n) => (f.m ? [...bits("c", 66, "cols: kolone koje su zauzete", n, f.m.cols), ...bits("d", 122, "right: dijagonale koje idu udesno (<< 1)", n, f.m.right), ...bits("u", 178, "left: dijagonale koje idu ulevo (>> 1)", n, f.m.left), ...bits("z", 234, "free: slobodno u redu " + f.row, n, f.free, (i) => (i === f.col ? "found" : "active"))] : []);
  const bitGrid = (f, n, more = () => null) => grid(n, f.q, (r, c) => more(r, c) ?? (f.kind === "found" && f.q[r] === c ? { state: "found" } : f.kind === "dead" && r === f.row ? { state: "compare" } : null));
  const bitmask = {
    id: "bitmaske", tab: "4. Bitmaske", name: "Bitmaske", file: "bitmask", title: "Ceo red odjednom, u tri broja", height: H, fromLeft: true,
    time: "O(n!)", space: "O(n)",
    lead: "Zauzete kolone tekućeg reda su bitovi tri broja. Slobodna polja se dobiju jednom operacijom, a dijagonale se za sledeći red pomere za po jedno mesto.",
    pro: "Zauzeta polja se ne obilaze uopšte, i nema oznaka koje treba brisati", con: "Treba se navići na bitove; radi dok kolone staju u jedan broj",
    why: [["Prednost", "Petlja ide samo po slobodnim poljima, a ne po svima."], ["Ključ", "Dijagonala je u sledećem redu za jednu kolonu dalje, a to je pomeranje za jedan bit."]],
    frames({ n }) {
      const ev = withSize(search(n), n);
      return pick(ev, (e, k) => {
        if (e.kind === "found") return { hl: ["found.push(queens.iter().map(line).collect());"], say: wins };
        if (e.kind === "end") return { answer: e.found, hl: ["place(&lines, Taken::default(), &mut queens, &mut found);"], say: endSay(e, n, `Dama je postavljana ${times(e.placed, "put", "puta", "puta")}, a nijedno zauzeto polje nije ni pogledano.`) };
        if (e.kind === "dead") return { hl: ["let mut free = all & !(taken.cols | taken.right | taken.left);"], say: `${maskSay(e, n)} Zajedno pokrivaju ceo red ${e.row}, pa je free nula. Petlja se ne izvrši nijednom i poziv se odmah vraća.` };
        const { row, col } = e;
        return { hl: ["let queen = free & free.wrapping_neg(); // najniža jedinica", ...(k === 1 ? [] : ["right: (taken.right | queen) << 1,", "left: (taken.left | queen) >> 1,"])], say: moved(e) + (k === 1 ? `Na početku nije zauzeto ništa, pa su slobodne sve kolone. Uzima se najniža jedinica, kolona ${col}. Na slici je kolona 0 levo, kao na tabli, iako se u zapisu broja najniži bit piše desno.` : k === 2 ? `Dama iz reda iznad je zauzela svoju kolonu, a njene dijagonale su u ovom redu za jednu kolonu dalje. ${maskSay(e, n)} Slobodno je ostalo ${join(e.free)}, i uzima se ${col}.` : `Red ${row}. ${e.last == null ? maskSay(e, n) : ""} Slobodno: ${join(e.free)}. Dama ide na ${col}.`) };
      });
    },
    draw: (f, { n }) => [...bitGrid(f, n), ...lines([`postavljeno dama: ${num(f.placed)}`], 24), ...maskStrips(f, n), ...foundList(f.found, f.kind === "found" ? 1 : 0)],
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svaki red pita n puta: da li je ova kolona slobodna? Ako se zauzeta polja jednog reda zapišu kao bitovi broja, odgovor za svih n kolona stiže odjednom:</p>
        <pre>free = all & !(cols | right | left)</pre>
        <p>Petlja zatim ide samo po jedinicama tog broja. Kako radi skup u jednom broju, piše na stranici ${concept("bitmaska", "Bitmaska")}.</p>`],
      ["Zašto se dijagonale pomeraju", `
        <p>Dama na koloni 2 po dijagonali gleda kolonu 3 u prvom redu ispod, kolonu 4 u drugom, i tako dalje. Svakim redom se zauzeto mesto pomeri za jednu kolonu udesno, dakle za jedan bit naviše: <code>&lt;&lt; 1</code>. Druga dijagonala ide ulevo, pa je tu <code>&gt;&gt; 1</code>.</p>
        <p>Jedan broj nosi sve dijagonale istog smera, jer se sve pomeraju zajedno. One koje izađu iz table levo nestanu same, a one koje izađu desno odbaci maska <code>all</code>.</p>`],
      ["Zašto nema sklanjanja", `
        <p>Maske za sledeći red su <b>novi</b> brojevi, a stare ostaju netaknute u pozivu koji ih je dobio. Kad se poziv vrati, sve je kako je bilo. Vraća se samo <code>queens</code>, spisak kolona iz kog se na kraju pravi tabla.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!).</b> Nema više prolaza kroz kolone: posao je srazmeran broju postavljenih dama, a to je ograničeno sa nekoliko puta n!. Stvarni brojevi su mnogo manji: za n = 9 je 8.393 postavljanja, a 9! je 362.880.</p>
        <p>Pravljenje rezultata traži još n · n znakova po nađenoj tabli. Za n = 9 ih je 352, pa je to oko 28.500 znakova.</p>
        <p><b>Memorija, O(n)</b>: rekurzija je duboka n, a svaki poziv pamti nekoliko brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>free &amp; free.wrapping_neg()</code> ostavlja samo najnižu jedinicu, a <code>trailing_zeros</code> kaže koja je to kolona. Više na stranici ${concept("trailing-zeros-i-count-ones", "trailing_zeros i count_ones")}.</li>
        <li>Različitih redova table ima samo n. Naprave se jednom, u <code>lines</code>, a u rezultat idu njihove kopije. Tako se tekst ne sastavlja iznova od delova.</li>
        <li><code>#[derive(Default)]</code> daje praznu strukturu <code>Taken::default()</code>, sa tri nule.</li></ul>`],
    ],
  };

  // ---------- 5. ogledalo ----------
  const half = (n) => Math.floor(n / 2);
  const halfRows = (n) => (q) => (q.length === 0 ? range(half(n) + (n % 2)) : n % 2 && q.length === 1 && q[0] === half(n) ? range(half(n)) : range(n));
  const mirror = {
    id: "ogledalo", tab: "5. Ogledalo", name: "Ogledalo", file: "mirror", title: "Nađi polovinu, a drugu prepiši iz ogledala", height: H, fromLeft: true, best: true, technique: ["Backtracking", "Bitmask", "Symmetry"],
    time: "O(n!)", space: "O(n)",
    lead: "Slika ispravne table u ogledalu je opet ispravna tabla. Zato prva dama ide samo u levu polovinu, a svako nađeno rešenje odmah daje i drugo.",
    pro: "Skoro upola manje pretrage od prethodnog, i najbrže u svakom merenju", con: "Neparno n ima srednju kolonu, a za nju treba poseban korak",
    why: [["Zašto je izabrano", "Najbolja složenost, a u merenju najbrže za svako n."], ["Ključ", "Dama u koloni c se u ogledalu vidi u koloni n − 1 − c."]],
    frames({ n }) {
      if (n === 1) return [{ q: [0], placed: 0, found: [[0]], answer: [[0]], kind: "found", hl: ["return vec![vec![String::from(\"Q\")]]; // sama sebi je ogledalo"], say: "Tabla sa jednim poljem je ista i u ogledalu. Da se i ona udvoji, u rezultatu bi bila dvaput. Zato je to poseban slučaj." }];
      const ev = withSize(search(n, { rows: halfRows(n), mirror: true }), n), h = half(n);
      return pick(ev, (e, k) => {
        if (e.kind === "found") return { hl: ["found.push(queens.iter().map(line).collect());", "found.push(queens.iter().map(mirrored).collect());"], say: k === 1 ? `Nađena je tabla sa kolonama ${e.q.join(", ")}. Njena slika u ogledalu ima kolone ${flip(e.q).join(", ")} (svaka je ${n - 1} − c), a na tabli je označena sivim slovom Q. U rezultat idu obe, a tražena je samo jedna.` : `Jedna nađena tabla, i njeno ogledalo: ${e.q.join(", ")} i ${flip(e.q).join(", ")}.` };
        if (e.kind === "end") return { answer: e.found, hl: ["place(&lines, &empty, half, &mut queens, &mut found);"], say: endSay(e, n, `Dama je postavljana samo ${times(e.placed, "put", "puta", "puta")}, a bez ogledala bi bila ${num(search(n).at(-1).placed)}.`) };
        if (e.kind === "dead") return { hl: ["all & !(self.cols | self.right | self.left)"], say: `${maskSay(e, n)} ${e.allowed.length < n ? `Među dozvoljenim kolonama reda ${e.row} nema nijedne slobodne.` : `U redu ${e.row} nema nijedne slobodne kolone.`} Vraćamo se naviše.` };
        const { row, col } = e;
        if (n % 2 && row === 0 && col === h) return { hl: ["let next = empty.with(1 << (n / 2));"], say: `${moved(e)}Ostala je srednja kolona, ${h}. Ogledalo je ne pomera, pa ovaj slučaj mora da se obradi posebno: polovi se izbor u <b>drugom</b> redu.` };
        if (n % 2 && row === 1 && e.q[0] === h) return { hl: ["place(&lines, &next, next.free(half), &mut queens, &mut found);"], say: `${moved(e)}Prva dama je u sredini, pa druga ne može da bude u istoj koloni. Dovoljno je probati kolone levo od sredine. Dama ide na ${col}, a desne će dati ogledalo.` };
        return { hl: row === 0 ? ["let half = (1 << (n / 2)) - 1;"] : ["let queen = free & free.wrapping_neg(); // najniža jedinica"], say: moved(e) + (row === 0 ? `Prva dama ide na kolonu ${col}. U prvom redu se gledaju samo kolone ${join(range(h))}: ${k === 1 ? "svaka tabla koja počinje u desnoj polovini je ogledalo neke koja počinje u levoj" : "desnu polovinu daje ogledalo"}.` : `Red ${row}. Slobodno: ${join(e.free)}. Dama ide na ${col}.`) };
      });
    },
    draw: (f, { n }) => {
      const allowed = f.allowed && f.allowed.length < n ? f.allowed : null, twin = f.kind === "found" && n > 1 ? flip(f.q) : [];
      return [...bitGrid(f, n, (r, c) => (twin[r] === c ? { text: "Q", state: "seen" } : allowed && r === f.row && !allowed.includes(c) ? { text: "", state: "dim" } : null)), ...lines([`postavljeno dama: ${num(f.placed)}`], 24), ...maskStrips(f, n), ...foundList(f.found, f.kind === "found" ? (n > 1 ? 2 : 1) : 0)];
    },
    article: [
      ["Ideja", `
        <p>Tabla i njena slika u ogledalu imaju iste odnose među damama: ko se gledao, gleda se i dalje, a ko nije, nije ni sada. Zato rešenja dolaze u <b>parovima</b>.</p>
        <p>Ako prva dama stoji u levoj polovini, u ogledalu je u desnoj, i obrnuto. Iz svakog para dakle tačno jedna tabla počinje levo. Dovoljno je naći te, a ostale prepisati. Ista ideja je opisana i šire, na stranici ${concept("simetrija", "Simetrija")}.</p>`],
      ["Srednja kolona", `
        <p>Kad je n neparno, postoji kolona koju ogledalo ne pomera. Tabla koja počinje u njoj ima par koji takođe počinje u njoj, pa podela po prvom redu ne pomaže.</p>
        <p>Tada se deli drugi red. U njemu dama ne može da bude u sredini, jer je ta kolona već zauzeta. Mora da bude ili levo ili desno, i opet je tačno jedna tabla iz para levo.</p>
        <p>U kodu se ovo vidi kao dva poziva funkcije <code>place</code>. Razlikuju se samo po tome gde kreću i koje su kolone u tom redu dozvoljene.</p>`],
      ["Zašto ništa nije ni propušteno ni ponovljeno", `
        <p>Za n &gt; 1 nijedna ispravna tabla nije jednaka svom ogledalu. Da jeste, svaka dama bi bila u srednjoj koloni, a to može samo jedna. Zato svaki par ima tačno dve različite table, jedna se nađe pretragom, a druga prepiše.</p>
        <p>Jedini izuzetak je n = 1, i zato se on rešava na početku.</p>`],
      ["Zašto vreme nije tačno upola", `
        <p>Pretraga je upola kraća, ali rezultat nije: svaka tabla mora da se upiše, i prepisana i nađena. Što je table više u odnosu na pretragu, to je dobitak manji. Za n = 5 je 45 od 53 postavljanja deo nekog rešenja, pa je razlika mala. Za n = 9 je to samo oko četvrtina, 2.223 od 8.393, i pretraga preovlada.</p>
        <p>U sledećem zadatku, <a href="../leetcode_0052_n_queens_2/index.html#ogledalo">N-Queens II</a>, table se ne prave, nego samo broje. Tamo je dobitak pun.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!).</b> Polovina nečega je u toj oznaci i dalje isto. Ogledalo zato ne menja red veličine, nego samo množilac ispred njega.</p>
        <p><b>Memorija, O(n)</b>, isto kao kod bitmaski.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>place</code> dobija <code>free</code> spolja. Zato i prvi i drugi red mogu da se ograniče na pola table, bez ijednog dodatnog uslova u petlji.</li>
        <li><code>with</code> vraća novu strukturu, a staru ne dira. Zato se ista <code>empty</code> koristi za oba poziva.</li>
        <li><code>mirrored</code> i <code>line</code> su dva zatvaranja koja čitaju isti <code>lines</code>. Ogledalo je samo drugi indeks: <code>n - 1 - col</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 51, title: "N-Queens", difficulty: "Teško", url: "https://leetcode.com/problems/n-queens/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: zagonetka; raspoređivanje ide uz zadatak 37",
      summary: "Postavi n dama na tablu n × n da se nijedne dve ne gledaju, i vrati sve takve table.",
      topics: ["N-Queens", "Bit manipulation", "Permutations", "Recursion"],
      techniques: ["Bitmask", "Brute force", "Pruning", "Symmetry", "Backtracking"],
      structures: ["Matrix", "Vec", "String"],
      rust: ["abs_diff", "any and all", "clone", "Bit shifts", "push and pop", "repeat", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "LeetCode 1: n = 4", values: { n: "4" } },
        { label: "Neparno, sa srednjom kolonom", values: { n: "5" } },
        { label: "Rešenja su retka", values: { n: "6" } },
        { label: "Bez rešenja", values: { n: "3" } },
        { label: "LeetCode 2: n = 1", values: { n: "1" } },
      ],
      parse(v) {
        if (!/^\s*\d+\s*$/.test(v.n)) throw new Error("n: potreban je ceo broj.");
        const n = +v.n;
        if (n < 1 || n > 6) throw new Error("n: za prikaz treba od 1 do 6. Zadatak dozvoljava do 9.");
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * 6) }),
      valid({ n }, ans) { const want = new Set(solve(n).map(String)), got = new Set(ans.map(String)); return got.size === ans.length && got.size === want.size && [...got].every((k) => want.has(k)); },
    },
    scenes: [task, orders, scan, marks, bitmask, mirror],
    compare: {
      nLabel: "veličina table n",
      race: [4, 5, 6, 7, 8, 9],
      layouts: [["all", "tabla n × n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje teče u zasebnom procesu. Ulaz je samo n, pa se isti poziv ponavlja. Pravljenje rezultata se meri, a oslobađanje ne. Zadatak dozvoljava n do 9; 10 i 11 su tu da se vidi kako vreme raste. Svi redosledi su mereni do 9.",
      verdictTitle: "Izabrano: ogledalo",
      verdict(bench, num) {
        const at = (n) => bench.all.find((r) => r.n === n), us = (v) => `${num(v < 1e4 ? Math.round(v / 100) / 10 : Math.round(v / 1000))} µs`, x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const s = at(9), b = at(11), names = { all_orders: "svi redosledi", scan_board: "pregled table", marks: "oznake", bitmask: "bitmaske" };
        const lost = bench.all.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.mirror * 0.97).map((k) => `za n = ${r.n} su brže ${names[k]} (${us(r[k])} prema ${us(r.mirror)})`));
        return `<p>Za n = 9, najviše što zadatak dozvoljava, sve 352 table nastanu za ${us(s.mirror)}. Od toga je polovina nađena, a polovina prepisana iz ogledala.</p>
        <ul><li><b>Zašto ne same bitmaske:</b> to je ista pretraga, samo dvostruko duža. Za n = 9 je sporija ${x(s.bitmask, s.mirror)} puta, a ne dva, jer obe moraju da upišu isti broj tabli. Ako ti je važnije da kod bude kratak, bitmaske su sasvim dobar izbor.</li>
        <li><b>Zašto ne oznake:</b> za svaki red ispituju svih n kolona i stalno upisuju i brišu oznake. Za n = 9 su sporije ${x(s.marks, s.mirror)} puta. Na razgovoru za posao su ipak najlakše za objašnjavanje.</li>
        <li><b>Zašto ne pregled table:</b> isti broj postavljanja, ali se za svako polje ponovo traži dama u tri pravca. Za n = 9 je ${x(s.scan_board, s.mirror)} puta sporije, a kod n = 11 razlika poraste na ${x(b.scan_board, b.mirror)} puta.</li>
        <li><b>Zašto ne svi redosledi:</b> popunjavaju i table koje su propale već u drugom redu. Za n = 9 traju ${num(Math.round(s.all_orders / 1e5) / 10)} ms, dakle ${x(s.all_orders, s.mirror)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde. Plaća se samo dužim kodom i posebnim slučajem za neparno n."}</li></ul>`;
      },
      article: [
        ["Odakle dolazi ubrzanje", `
          <p>Postoje dva različita načina da pretraga bude brža, i ovde se vide oba:</p>
          <ul><li><b>Manje koraka.</b> Od svih redosleda ka pregledu table broj postavljanja padne sa stotina hiljada na nekoliko hiljada, jer se loša grana odseče čim se vidi. Ogledalo ga još jednom prepolovi.</li>
          <li><b>Jeftiniji korak.</b> Pregled table, oznake i bitmaske postavljaju dame potpuno istim redom. Razlikuje se samo koliko košta pitanje „da li je polje slobodno“: do 3n čitanja, tri čitanja, ili deo jedne operacije.</li></ul>
          <p>Prvi način obično donese više, i vredi ga tražiti prvo.</p>`],
        ["Zašto O oznaka ovde malo govori", `
          <p>Gornja granica se dobija kao da u red k može da se stavi dama na bilo koju od preostalih n − k kolona. Dijagonale odbace većinu njih, ali to niko ne ume da izrazi jednostavnom formulom. Zato sva rešenja imaju faktorijel u oznaci, iako stvarni broj postavljanja raste sporije: sa n = 8 na n = 9 oko četiri puta, a ne devet.</p>`],
        ["Kako čitati grafikon", `
          <p>Osa n je kratka, a vreme ipak poraste hiljadama puta. Linije četiri rešenja sa odsecanjem su skoro paralelne: to je isto stablo pretrage sa različitom cenom koraka. Svi redosledi rastu strmije, i razmak se stalno širi.</p>
          <p>Između n = 5 i n = 6 linije bitmaski i ogledala su skoro vodoravne. Za n = 5 ima 10 tabli, a za n = 6 samo 4. Pretraga je duža, ali se manje vremena potroši na pravljenje rezultata.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Pišeš napamet:</b> oznake. Tri niza i dve formule za dijagonale lako se izvedu.</li>
          <li><b>Bitno je vreme:</b> bitmaske, a uz njih i ogledalo.</li>
          <li><b>Pravilo se menja</b>, na primer neka polja su zabranjena: bitmaske bez ogledala. Zabranjena polja su još jedna maska po redu, ali tabla više nije simetrična, pa ogledalo ne važi.</li>
          <li><b>Treba samo jedan raspored za ogromno n:</b> postoji formula koja ga daje direktno, bez pretrage. Za sve rasporede takve formule nema.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dama na bilo koje od n² polja</b>, bez pravila o redovima. Isto je kao svi redosledi, samo mnogo sporije, i ne pokazuje ništa novo.</li>
          <li><b>Sve simetrije table.</b> Kvadrat može i da se okrene, pa rešenja dolaze u grupama do osam. Dobitak bi bio veći, ali treba paziti na table koje su iste i kad se okrenu. Za n do 9 se ne isplati.</li>
          <li><b>${concept("algoritam-x", "Algoritam X")}.</b> Redovi i kolone moraju da budu pokriveni tačno jednom, a dijagonale najviše jednom. Radi, ali traži pripremu cele tabele mogućnosti, a ovde tri broja rade isti posao. Nije mereno. Na delu je u zadatku <a href="../leetcode_0037_sudoku_solver/index.html#tacno_pokrivanje">37</a>.</li>
          <li><b>Red sa najmanje slobodnih polja prvo</b>, kao kod sudokua. Pomaže na velikim tablama kad se traži samo jedno rešenje. Ovde se traže sva, pa bi svaki korak dobio i traženje najboljeg reda. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
