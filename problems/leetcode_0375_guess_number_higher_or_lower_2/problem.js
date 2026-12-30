// Guess Number Higher or Lower II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const from1 = (n) => range(n).map((i) => i + 1);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 10;

  // ---------- račun ----------
  /** cost[l][h] je dovoljan novac za deo, pick[l][h] najmanji među najboljim prvim pokušajima. */
  function solve(n) {
    const cost = range(n + 2).map(() => Array(n + 2).fill(0)), pick = range(n + 2).map(() => Array(n + 2).fill(0));
    for (let l = n - 1; l >= 1; l--) for (let h = l + 1; h <= n; h++) {
      let best = Infinity;
      for (let x = l; x <= h; x++) { const v = x + Math.max(cost[l][x - 1], cost[x + 1][h]); if (v < best) { best = v; pick[l][h] = x; } }
      cost[l][h] = best;
    }
    return { cost, pick };
  }
  const span = (l, h) => (l > h ? "prazno" : l === h ? `samo ${l}` : `${l}–${h}`);
  /** Koliko puta rekurzija bez pamćenja pozove samu sebe za deo od m brojeva. */
  const callsFor = (m) => (m <= 1 ? 1 : 1 + 2 * range(m).reduce((s, i) => s + callsFor(i), 0));

  // ---------- stablo pokušaja ----------
  /** Čvor je pitani broj; levo se ide kad je zamišljeni manji. `paid` je zbir svih promašaja iznad njega. */
  function plan(n, choose) {
    const paid = new Map(), up = new Map();
    const go = (l, h, sum, parent) => { if (l > h) return null; const x = l === h ? l : choose(l, h); paid.set(x, sum); up.set(x, parent); return { id: x, val: x, left: go(l, x - 1, sum + x, x), right: go(x + 1, h, sum + x, x) }; };
    const root = go(1, n, 0, null), worst = Math.max(...paid.values()), last = [...paid.keys()].find((x) => paid.get(x) === worst), path = [];
    for (let x = last; x != null; x = up.get(x)) path.unshift(x);
    return { root, paid, worst, last, path };
  }
  const middle = (l, h) => l + Math.floor((h - l) / 2);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Po jedna kolona za svaki prvi pokušaj: levo, desno, ukupno. `upto` je koliko ih je već izračunato. */
  const TW = 58, TX = (x) => 128 + (x - 1) * TW;
  function options(y, n, cost, { upto = n, now, best, done } = {}) {
    const m = [label("oh", 16, y + 20, "prvi pokušaj"), label("ol", 16, y + 62, "manji od njega"), label("or", 16, y + 102, "veći od njega"), label("ot", 16, y + 146, "u najgorem")];
    for (const x of from1(n)) {
      const L = cost[1][x - 1], R = cost[x + 1][n], ready = x <= upto, worse = L >= R ? "l" : "r";
      m.push(mark.cell("oh" + x, TX(x), y, TW - 8, 30, x, { size: 15, round: true, state: x === now ? "active" : done && x === best ? "found" : ready ? "idle" : "dim" }));
      m.push(mark.cell("ol" + x, TX(x), y + 42, TW - 8, 30, ready ? L : "", { size: 15, state: !ready ? "ghost" : worse === "l" ? "compare" : "dim" }));
      m.push(mark.cell("or" + x, TX(x), y + 82, TW - 8, 30, ready ? R : "", { size: 15, state: !ready ? "ghost" : worse === "r" ? "compare" : "dim" }));
      m.push(mark.cell("ot" + x, TX(x), y + 124, TW - 8, 34, ready ? x + Math.max(L, R) : "", { size: 16, state: !ready ? "ghost" : x === best ? "found" : x === now ? "active" : "seen" }));
    }
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Plaća se vrednost promašaja, a ne njihov broj", height: 400,
    lead: "Pogađa se zamišljen broj od 1 do n. Promašaj košta onoliko koliki je pitani broj, a pogodak ne košta ništa. Koliko novca treba da se <b>sigurno</b> pogodi, ma koji broj bio zamišljen?",
    frames({ n }) {
      const { cost, pick } = solve(n), f = [], ans = cost[1][n];
      f.push({ line: true, say: n === 1 ? "Moguć je samo jedan broj. On se zna i pre prvog pitanja." : `Zamišljen je jedan od ${n} ${plural(n, "broja", "broja", "brojeva")}. Posle promašaja se kaže da li je zamišljeni manji ili veći. Mali promašaj je jeftin, a veliki skup.` });
      if (n > 1) {
        const A = plan(n, middle), B = plan(n, (l, h) => pick[l][h]), bestPath = B.path.slice(0, -1);
        const sum = (p) => `${p.slice(0, -1).join(" + ")} = ${p.slice(0, -1).reduce((a, b) => a + b, 0)}`;
        f.push({ tree: "a", say: `Plan „uvek sredina“ nacrtan je kao stablo. Prvo se pita ${A.root.val}; ako je zamišljeni manji ide se levo, inače desno. Ispod svakog broja piše koliko je plaćeno ako je zamišljen <b>baš on</b>: to je zbir svih brojeva iznad njega.` });
        f.push({ tree: "a", worst: true, say: `Najgore prolazi zamišljen broj ${A.last}: ${A.path.length > 2 ? `plaća se ${sum(A.path)}` : `plaća se ${A.worst}`}. Sredina deli na jednak <b>broj</b> mogućnosti, ali desna polovina ima veće brojeve, pa je skuplja.` });
        f.push({ tree: "b", say: `Drugi plan počinje sa ${B.root.val}.${B.root.val > A.root.val ? " Prvo pitanje je pomereno udesno: sam promašaj je skuplji, ali iza njega ostaje kraća skupa strana." : B.worst < A.worst ? " Prvo pitanje je isto, ali su sledeća bolja." : " Za ovako kratak opseg ni sredina nije lošija."}` });
        f.push({ tree: "b", worst: true, say: `Najgori slučaj ovog plana je ${bestPath.length > 1 ? sum(B.path) : B.worst}${B.worst < A.worst ? `, umesto ${A.worst}` : ""}. Svaki plan ima svoj najgori slučaj. Traži se plan kod kog je <b>taj najgori slučaj najmanji</b>.` });
        f.push({ table: true, say: `Isto bez crtanja svih stabala. Za svaki prvi pokušaj važi: plaća se on, i još <b>skuplja</b> od dve strane, jer se računa na najgore. Kod pokušaja 1 je to ${`1 + ${Math.max(cost[1][0], cost[2][n])} = ${1 + Math.max(cost[1][0], cost[2][n])}`}.` });
      }
      f.push({ table: n > 1, single: n === 1, done: true, answer: ans, say: n === 1 ? "Odgovor je <b>0</b>: nema promašaja koji bi se platio." : `U svakoj koloni se uzima <b>veće</b> od dva, a među kolonama <b>najmanje</b>: ${ans}. Taj obrazac, najmanji od najgorih, zove se minimaks.` });
      return f;
    },
    draw(f, { n }) {
      const { cost, pick } = solve(n), ans = cost[1][n];
      if (f.line || f.single) return [...from1(n).map((x) => mark.cell("n" + x, (W - n * 60) / 2 + (x - 1) * 60 + 4, 120, 52, 52, x, { round: true, size: 20, state: f.done ? "found" : "idle" })), center("t", 230, f.done ? "potrebno je: 0" : n === 1 ? "promašaj nije moguć" : "promašaj sa brojem x košta x"), label("s", W / 2, 262, f.done ? "jedini broj je poznat i bez pitanja" : "pogodak ne košta ništa", { anchor: "middle" })];
      if (f.table) return [center("t", 44, f.done ? `najmanji od najgorih: ${ans}` : "prvi pokušaj + skuplja strana", 18), ...options(90, n, cost, { best: f.done ? pick[1][n] : null, done: f.done }), label("s", W / 2, 292, "narandžasto je skuplja strana, i samo se ona dodaje", { anchor: "middle" }), label("s2", W / 2, 318, f.done ? `prvi pokušaj ${pick[1][n]} ima najmanji zbir` : "donji red: koliko novca treba ako se počne tim brojem", { anchor: "middle" })];
      const p = f.tree === "a" ? plan(n, middle) : plan(n, (l, h) => pick[l][h]), on = new Set(p.path);
      return [center("t", 30, f.tree === "a" ? "plan: uvek sredina" : "plan sa najmanjim najgorim slučajem", 17),
        ...LC.tree.marks(p.root, { y: 78, dy: 66, look: (v) => ({ sub: String(p.paid.get(v.val)), state: !f.worst ? "idle" : v.val === p.last ? "compare" : on.has(v.val) ? "active" : "dim" }) }),
        label("s", W / 2, 388, f.worst ? `najskuplje: zamišljen je ${p.last}, plaća se ${p.worst}` : "ispod broja: koliko se plati ako je zamišljen baš on", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Pravila su kao u zadatku <a href="../leetcode_0374_guess_number_higher_or_lower/index.html#zadatak">Guess Number Higher or Lower</a>, uz jednu razliku: svaki promašaj se plaća. Pitanje 7 koje promaši košta 7. Traži se najmanji iznos sa kojim onaj ko pogađa <b>sigurno</b> stigne do broja, ako igra najbolje moguće. Za n = 10 je to 16, za n = 2 je 1, a za n = 1 je 0.</p>`],
      ["Šta tačno znači „sigurno“", `
        <p>Ne traži se prosek, ni cena ako se ima sreće. Zamisli da protivnik broj uopšte nije izabrao, nego na svako pitanje odgovara onako kako je za tebe skuplje, a da pri tome ne protivreči ranijim odgovorima. Novca mora da bude dovoljno i tada.</p>`],
      ["Najmanji od najgorih", `
        <p>Smenjuju se dva izbora. Pitanje bira onaj ko pogađa, pa se tu uzima <b>najmanje</b>. Stranu bira protivnik, pa se tu uzima <b>najveće</b>:</p>
        <pre>cena(low, high) = najmanje po x od:
    x + veće(cena(low, x − 1), cena(x + 1, high))</pre>
        <p>To je ${concept("minimaks", "minimaks")}, a ova igra je njegov čist primer.</p>`],
      ["Zašto sredina nije najbolja", `
        <p>Sredina je najbolja kad svako pitanje košta isto. Ovde su desno veći brojevi, pa je desna strana skuplja od leve i kad ih je jednako mnogo. Zato se prvi pokušaj pomera udesno, dok se cene dve strane ne približe. Za n = 8 sredina traži 17, a najbolji plan 12. Za n = 200 je 1.203 prema 952.</p>`],
      ["Zamka: poslednji broj se ne plaća", `
        <p>Kad ostane jedan broj, on se zna, a pogodak je besplatan. Zato deo od jednog broja košta 0, a ne koliko taj broj. Za n = 2 se pita 1: ako promaši, zamišljen je 2, i plaćeno je samo 1.</p>`],
      ["Šta zadatak garantuje", `
        <p>n je od 1 do 200. Odgovor za 200 je 952, pa o prekoračenju ne treba brinuti. Ograničenje je zadato tako da rešenje sa O(n³) prođe, a isprobavanje svega ne.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const naive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", technique: ["Minimax", "Recursion"], title: "Definicija prepisana u kod", height: 350,
    time: "O(3ⁿ)", space: "O(n)",
    lead: "Za svaki prvi pokušaj se reše obe strane, uzme skuplja i doda cena pokušaja. Od svih pokušaja ostaje najjeftiniji. Ništa se ne pamti.",
    pro: "Četiri reda koja kažu isto što i pravilo; dobro za proveru bržih rešenja", con: "Svaki sledeći broj utrostruči posao",
    why: [["Prednost", "Nema redosleda popunjavanja u kom bi moglo da se pogreši."], ["Mana", "Isti deo opsega se rešava iznova svaki put kad se do njega dođe drugim putem."]],
    frames({ n }) {
      const { cost } = solve(n), f = [], REST = "let rest = worst(low, x - 1).max(worst(x + 1, high));", BEST = "best = best.min(x + rest);";
      let calls = 1, best = Infinity, at = 0;
      f.push({ upto: 0, calls, hl: ["worst(1, n)"], say: `Prvi poziv je za ceo opseg, ${span(1, n)}.${n > 1 ? " Svaki broj iz njega će redom biti prvi pokušaj." : ""}` });
      if (n > 1) for (const x of from1(n)) {
        const L = cost[1][x - 1], R = cost[x + 1][n], v = x + Math.max(L, R), better = v < best;
        calls += callsFor(x - 1) + callsFor(n - x);
        if (better) { best = v; at = x; }
        f.push({ upto: x, now: x, best: at, calls, hl: [REST, BEST], say: x === 1 ? `Pokušaj 1: levo nema ničega, a desno je ${span(2, n)} i traži ${R}. Ukupno ${v}. Da bi se saznalo to ${R}, ceo deo ${span(2, n)} je rešen istim ovim postupkom, do dna.` : `Pokušaj ${x}: levo ${span(1, x - 1)} traži ${L}, desno ${x === n ? "nema ničega, 0" : `${span(x + 1, n)} traži ${R}`}. ${L === R ? "Strane su jednake" : `Skuplja je ${L > R ? "leva" : "desna"}`}, pa je to ${x} + ${Math.max(L, R)} = ${v}.${better ? " To je zasad najbolje." : v === best ? " Isto kao najbolje dosad." : ""}` });
      }
      const parts = (n * (n - 1)) / 2;
      f.push({ upto: n, best: at, calls, done: true, answer: cost[1][n], hl: n === 1 ? ["if low >= high {"] : [BEST], say: n === 1 ? "U opsegu je jedan broj. On je poznat, pa je odgovor <b>0</b>." : `Najmanji zbir je <b>${cost[1][n]}</b>. Funkcija je pozvana ${fmt(callsFor(n))} ${plural(callsFor(n), "put", "puta", "puta")}, a različitih delova sa bar dva broja ima samo ${parts}.` });
      return f;
    },
    draw(f, { n }) {
      const { cost } = solve(n);
      if (n === 1) return [mark.cell("n1", W / 2 - 26, 120, 52, 52, 1, { round: true, size: 20, state: f.done ? "found" : "active" }), center("t", 220, f.done ? "cena: 0" : "deo od jednog broja")];
      const m = [label("nl", 16, 52, "opseg")];
      for (const x of from1(n)) m.push(mark.cell("n" + x, TX(x), 30, TW - 8, 34, x, { size: 16, state: f.done ? "seen" : f.now == null ? "idle" : x === f.now ? "active" : (x < f.now) === (cost[1][f.now - 1] >= cost[f.now + 1][n]) ? "compare" : "dim" }));
      return [...m, ...options(100, n, cost, { upto: f.upto, now: f.done ? null : f.now, best: f.best, done: f.done }), center("c", 306, f.done ? `odgovor: ${cost[1][n]}` : f.now == null ? "još nijedan pokušaj nije isproban" : `${f.now} + veće od ${cost[1][f.now - 1]} i ${cost[f.now + 1][n]}`), label("k", W / 2, 336, `poziva funkcije do sada: ${fmt(f.calls)}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Funkcija <code>worst(low, high)</code> odgovara na pitanje: koliko novca je dovoljno ako se zna da je broj između low i high? Isproba svaki prvi pokušaj, a ono što posle njega ostane je isto pitanje, samo za kraći deo.</p>`],
      ["Zašto je tačno", `
        <p>Svaki plan ima neki prvi pokušaj, i svi su isprobani. Pokušaj x stoji x, osim ako je pogodak, a tada je besplatan. Posle promašaja ostaje jedna od dve strane. Koja, zavisi od zamišljenog broja, a novca mora da bude dovoljno za obe. Zato <code>max</code> između strana, a <code>min</code> između pokušaja.</p>`],
      ["Zašto se pogodak ne računa posebno", `
        <p>Ako je x pogođen, plaća se 0. To je uvek manje od onoga što se plaća kad nije, pa ne može da bude najgori slučaj čim deo ima bar dva broja. Za jedan broj je jedini slučaj, i zato je tu nula.</p>`],
      ["Zašto baš tri na n", `
        <p>Za deo od m brojeva pokušaji redom ostavljaju 0, 1, …, m − 1 brojeva levo, i isto toliko desno. Broj poziva je zato jedan plus dvostruki zbir svih kraćih. Kad se od toga oduzme isti izraz za m − 1, ostane da je svaki tri puta veći od prethodnog. Za m ≥ 2 je to tačno 5 · 3<sup>m − 2</sup>: za 8 brojeva 3.645, za 15 skoro osam miliona, a za 200 broj od 96 cifara.</p>`],
      ["Šta se ponavlja", `
        <p>Deo 3–5 se dobije posle pokušaja 2 pa 6, ali i posle 6 pa 2. Cena mu ne zavisi od toga kako se do njega stiglo. Različitih delova je samo n · (n − 1) / 2, pa skoro sav posao odlazi na ponavljanje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>low</code> i <code>high</code> su <code>i32</code>, jer za x = 1 poziv dobije <code>high = 0</code>, a prazan deo se prepozna po <code>low &gt;= high</code>.</li>
        <li><code>i32::MAX</code> je početna vrednost za najmanje. Ništa joj se ne dodaje, pa ne može da se prelije.</li></ul>`],
    ],
  };

  // ---------- tabela, zajednička za dva rešenja ----------
  const CX = (h) => 44 + (h - 1) * 46, CY = (l) => 58 + (l - 1) * 27;
  function grid(n, cost, { has, l, h, source = [], fin }) {
    const m = [label("gh", 44, 22, "cost: red je početak dela, kolona kraj")];
    for (const c of from1(n)) m.push(label("gc" + c, CX(c) + 21, 48, c, { anchor: "middle", size: 12 }));
    for (const r of from1(n)) {
      m.push(label("gr" + r, 34, CY(r) + 17, r, { anchor: "end", size: 12 }));
      for (let c = r; c <= n; c++) {
        const cur = r === l && c === h, full = r === c || has(r, c);
        m.push(mark.cell(`g${r}_${c}`, CX(c), CY(r), 42, 24, full ? cost[r][c] : "", { size: 13, state: fin && r === 1 && c === n ? "found" : cur ? "active" : source.some(([a, b]) => a === r && b === c) ? "compare" : !full ? "ghost" : r === c ? "dim" : "seen" }));
      }
    }
    return m;
  }
  const PX = 520;
  const lines = (list) => list.map((t, i) => (i ? label("pl" + i, PX, 74 + i * 25, t, { size: 15 }) : mark.text("pl0", PX, 72, t, { cls: "strong", size: 16 })));

  // ---------- 2. tabela po delovima ----------
  const table = {
    id: "tabela", tab: "2. Tabela po delovima", name: "Tabela po delovima", file: "interval_dp", technique: ["Interval DP", "Minimax"], title: "Svaki deo opsega jednom, od kraćih ka dužim", height: 430,
    time: "O(n³)", space: "O(n²)",
    lead: "Polje (početak, kraj) čuva cenu tog dela opsega. Za svako polje se isprobaju svi prvi pokušaji, a cene strana se samo pročitaju.",
    pro: "Kratko, i za n do 200 dovoljno brzo; pravilo iz zadatka se u kodu odmah prepoznaje", con: "Za svako polje pregleda sve pokušaje, iako se najbolji može naći bez toga",
    why: [["Prednost", "Umesto eksponencijalno mnogo poziva, 19.900 polja za n = 200."], ["Mana", "Za 200 brojeva je to i dalje preko milion i trista hiljada pokušaja."]],
    frames({ n }) {
      const { cost, pick } = solve(n), f = [], done = [];
      f.push({ done: [], hl: ["let mut cost = vec![vec![0; n + 2]; n + 2];"], say: "Na dijagonali su delovi od jednog broja. Njihova cena je 0, i ona je već upisana. Prazni delovi su takođe 0. Ostala polja čekaju." });
      let told = 0;
      for (let l = n - 1; l >= 1; l--) for (let h = l + 1; h <= n; h++) {
        done.push([l, h]);
        const x = pick[l][h], L = cost[l][x - 1], R = cost[x + 1][h], mid = middle(l, h);
        f.push({ done: [...done], l, h, x, hl: ["let rest = cost[low][x - 1].max(cost[x + 1][high]);", "cost[low][high] = best;"],
          say: told++ === 0 ? `Ide se od poslednjeg reda. Deo ${l}–${h} ima dva pokušaja: ${l} košta ${l + cost[l + 1][h]}, a ${h} košta ${h + cost[l][h - 1]}. Upisuje se manje, ${cost[l][h]}. Kod dva broja se uvek pita manji.` : h === l + 1 ? `Deo ${l}–${h}: pita se manji, ${l}, i to je cela cena.` : `Deo ${l}–${h}: najbolji prvi pokušaj je ${x}. Levo ${span(l, x - 1)} košta ${L}, desno ${span(x + 1, h)} košta ${R}, pa je to ${x} + ${Math.max(L, R)} = ${cost[l][h]}.${x > mid ? ` Sredina, ${mid}, bi koštala ${mid + Math.max(cost[l][mid - 1], cost[mid + 1][h])}.` : ""}` });
      }
      f.push({ done, fin: true, answer: cost[1][n], hl: ["    cost[1][n]"], say: `Polje (1, ${n}) je ceo opseg, i odgovor je <b>${cost[1][n]}</b>.${n > 1 ? ` Popunjeno je ${done.length} ${plural(done.length, "polje", "polja", "polja")}.` : " Petlja nije imala šta da popuni."}` });
      return f;
    },
    draw(f, { n }) {
      const { cost, pick } = solve(n), { l, h, x } = f, m = grid(n, cost, { has: (r, c) => f.done.some(([a, b]) => a === r && b === c), l, h, fin: f.fin, source: x ? [[l, x - 1], [x + 1, h]].filter(([a, b]) => a <= b) : [] });
      if (!x) return [...m, ...lines(f.fin ? [`odgovor: ${cost[1][n]}`] : ["jedan broj: cena 0"])];
      m.push(...lines([`deo ${l}–${h}`, `prvi pokušaj: ${x}`, `levo, ${span(l, x - 1)}: ${cost[l][x - 1]}`, `desno, ${span(x + 1, h)}: ${cost[x + 1][h]}`, `${x} + ${Math.max(cost[l][x - 1], cost[x + 1][h])} = ${cost[l][h]}`]));
      m.push(label("ch", 44, 356, "svi pokušaji za ovaj deo; ispod cene je broj koji se pita"));
      for (let y = l; y <= h; y++) m.push(mark.cell("c" + y, CX(y) + (y - 1) * 14, 368, 50, 30, y + Math.max(cost[l][y - 1], cost[y + 1][h]), { size: 15, sub: String(y), state: y === pick[l][h] ? "found" : "seen" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Cena dela zavisi samo od njegovog početka i kraja, pa je dovoljno izračunati je jednom. To je ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}, kao kod zadatka <a href="../leetcode_0312_burst_balloons/index.html#poslednji">Burst Balloons</a>. Ovde pokušaj ne ostaje ni u jednoj od dve strane, pa su to delovi (low, x − 1) i (x + 1, high).</p>`],
      ["Zašto je tačno", `
        <p>Račun je isti kao u rekurziji, samo su cene kraćih delova već u tabeli. Obe strane su kraće od celine, bez obzira na x, pa se cena nikad ne poziva na samu sebe.</p>`],
      ["Redosled popunjavanja", `
        <p>Polje (l, h) čita polja levo od sebe u istom redu, i polja ispod sebe u istoj koloni. Zato početak ide <b>unazad</b>, od n − 1 do 1, a kraj unapred. Drugi ispravan redosled je po dužini dela.</p>`],
      ["Zamka: ivice", `
        <p>Pokušaj na samom početku ostavlja prazan deo (low, low − 1), a na samom kraju (high + 1, high). Tabela ima dve kolone i dva reda više nego što treba za brojeve, pa takva čitanja nađu nulu, i nijedan poseban slučaj nije potreban.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³)</b>: za n = 200 ima 19.900 polja i 1.353.200 pokušaja. <b>Memorija, O(n²)</b>: tabela 202 × 202 od po četiri bajta, oko 160 KB, a koristi se samo gornja polovina.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Indeksi su <code>usize</code>, a cene <code>i32</code>, pa se pokušaj pretvara sa <code>x as i32</code>.</li>
        <li><code>(1..n).rev()</code> je za n = 1 prazan opseg, i tada se vraća nula sa dijagonale. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 3. monotoni red ----------
  /** Isti koraci kao u Rustu, sa stanjem posle svakog polja. */
  function trace(n) {
    const { cost } = solve(n), out = [];
    for (let h = 2; h <= n; h++) {
      let queue = [], split = h;
      for (let l = h - 1; l >= 1; l--) {
        const before = split, dropped = [], expired = [];
        while (split > l && cost[l][split - 2] >= cost[split][h]) split--;
        const price = l + cost[l + 1][h];
        while (queue.length && queue.at(-1)[0] >= price) dropped.push(queue.pop()[1]);
        queue.push([price, l]);
        while (queue.length && queue[0][1] >= split) expired.push(queue.shift()[1]);
        out.push({ l, h, split, moved: before - split, price, dropped, expired, queue: queue.map((q) => [...q]), own: split + cost[l][split - 1], best: cost[l][h] });
      }
    }
    return out;
  }
  const queueScene = {
    id: "monotoni_red", tab: "3. Monotoni red", name: "Granica i monotoni red", file: "monotonic_queue", best: true, technique: ["Interval DP", "Minimax", "Monotonic queue"], title: "Dva kandidata umesto celog dela", height: 430,
    time: "O(n²)", space: "O(n²)",
    lead: "Postoji granica: od nje nadesno je skuplja leva strana, a pre nje desna. Desno od granice je najbolja ona sama. Levo od nje najbolji pokušaj pamti red, u kom su cene uređene.",
    pro: "Broj koraka raste sa n², a ne sa n³; najbrže od petnaestak brojeva naviše", con: "Uz isti odgovor traži dva dokaza više, a za sasvim mali opseg je nešto sporije od obične tabele",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju, i za najveće n višestruko najkraće vreme."], ["Ključ", "Kad se deo proširi ulevo, granica sme da ide samo ulevo, pa se nijedan pokušaj ne razmatra ponovo."]],
    frames({ n }) {
      const { cost } = solve(n), f = [], done = [], T = trace(n);
      f.push({ done: [], hl: ["let mut queue: VecDeque<(i32, usize)> = VecDeque::new();"], say: "Ista tabela i iste cene. Popunjava se kolona po kolona: kraj dela stoji, a početak ide ulevo. Zbog tog redosleda se posao iz prethodnog polja može nastaviti." });
      let toldMove = false, toldQueue = false, toldDrop = false;
      T.forEach((q, i) => {
        done.push([q.l, q.h]);
        const L = cost[q.l][q.split - 1], R = cost[q.split + 1][q.h], front = q.queue[0], parts = [], hl = [];
        if (q.l === q.h - 1) parts.push(`Nova kolona, kraj je ${q.h}.`);
        if (q.moved) { hl.push("split -= 1;"); parts.push(`Granica se pomera na ${q.split}${toldMove ? "" : `: tu leva strana košta ${L}, a desna ${R}, dakle leva nije jeftinija`}.`); toldMove = true; } else parts.push(`Granica ostaje ${q.split}.`);
        if (q.dropped.length) { hl.push("queue.pop_back();"); parts.push(`Pokušaj ${q.l} košta ${q.price}, pa iz reda ${q.dropped.length > 1 ? "ispadaju" : "ispada"} ${q.dropped.join(", ")}${toldDrop ? "" : ": nije jeftiniji, a granica bi ga pre izbacila"}.`); toldDrop = true; }
        if (q.expired.length) { hl.push("queue.pop_front();"); parts.push(`${q.expired.length > 1 ? "Pokušaji" : "Pokušaj"} ${q.expired.join(", ")} više ${q.expired.length > 1 ? "nisu" : "nije"} levo od granice.`); }
        parts.push(front ? `Kandidati su ${q.split} za ${q.own} i ${front[1]} za ${front[0]}${toldQueue ? "" : ", prvi iz reda"}. Upisuje se ${q.best}.` : `Levo od granice nema nikog, pa ostaje ${q.split} za ${q.own}.`);
        if (front) toldQueue = true;
        hl.push(front && front[0] < q.own ? "best = best.min(price);" : "let mut best = split as i32 + cost[low][split - 1];");
        f.push({ done: [...done], i, hl, say: parts.join(" ") });
      });
      const c = done.length;
      f.push({ done, fin: true, answer: cost[1][n], hl: ["    cost[1][n]"], say: `Odgovor je <b>${cost[1][n]}</b>.${n > 2 ? ` Za svako od ${c} polja su upoređena najviše dva kandidata. Običnoj tabeli bi trebalo ukupno ${range(n + 1).slice(2).reduce((s, len) => s + (n - len + 1) * len, 0)} pokušaja.` : n === 1 ? " Za jedan broj petlja nema šta da radi." : ""}` });
      return f;
    },
    draw(f, { n }) {
      const { cost } = solve(n), q = f.i == null ? null : trace(n)[f.i], has = (r, c) => f.done.some(([a, b]) => a === r && b === c);
      if (!q) return [...grid(n, cost, { has, fin: f.fin }), ...lines(f.fin ? [`odgovor: ${cost[1][n]}`] : ["jedan broj: cena 0"])];
      const { l, h, split } = q, m = grid(n, cost, { has, l, h, source: [[l, split - 1], [split + 1, h]].filter(([a, b]) => a <= b) }), front = q.queue[0];
      m.push(...lines([`deo ${l}–${h}`, `granica: ${split}`, `levo od nje: ${cost[l][split - 1]}`, `desno od nje: ${cost[split + 1][h]}`, `cena granice: ${q.own}`, front ? `prvi u redu: ${front[1]} za ${front[0]}` : "red je prazan", `upisuje se: ${q.best}`]));
      const inQueue = new Map(q.queue.map(([p, x]) => [x, p]));
      m.push(label("ch", 44, 356, "pokušaji; cena je ispod onih koji su još u igri, a plavo je granica"));
      for (let x = l; x <= h; x++) m.push(mark.cell("c" + x, CX(x) + (x - 1) * 14, 368, 50, 30, x, { size: 15, sub: x === split ? String(q.own) : inQueue.has(x) ? String(inQueue.get(x)) : "", state: x === split ? "active" : inQueue.has(x) ? (x === front[1] ? "compare" : "seen") : "ghost" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Za deo (low, high) uporedi cene strana dok pokušaj x raste. Leva strana je sve duža i ne pojeftinjuje, a desna sve kraća i ne poskupljuje. Negde se zato zamene: od nekog x nadalje leva više nije jeftinija od desne. To mesto je <b>granica</b>, i deli pokušaje na dve grupe sa dva različita pravila.</p>`],
      ["Desno od granice", `
        <p>Skuplja je leva strana, pa je cena x + cost[low][x − 1]. Oba sabirka sa x rastu ili ostaju ista, pa je najjeftiniji prvi u toj grupi, dakle sama granica. Jedan kandidat.</p>`],
      ["Levo od granice", `
        <p>Skuplja je desna strana, pa je cena x + cost[x + 1][high]. Tu prvi sabirak raste a drugi opada, pa najbolji može da bude bilo gde. Ali ta cena <b>ne zavisi od početka dela</b>. Kad se low pomeri ulevo, stare cene i dalje važe, i samo se doda jedna nova.</p>`],
      ["Zašto je red dovoljan", `
        <p>Kad se deo proširi ulevo, leva strana svakog pokušaja poskupi ili ostane ista, pa granica ide samo ulevo. Pokušaji zato ispadaju zdesna, a novi stižu sleva. Noviji ostaje duže. Ako uz to nije skuplji, stariji više nikad ne može da bude izabran, i sme da se zaboravi. To je ${concept("monotoni-red", "monotoni red")}, isti kao u <a href="../leetcode_0239_sliding_window_maximum/index.html#monotoni">Sliding Window Maximum</a>, samo za najmanje.</p>`],
      ["Zašto cena dela ne opada kad se deo proširi", `
        <p>Na tome počiva sve gore. Plan za duži deo radi i za kraći: pitanja van kraćeg dela se preskoče, jer im se odgovor zna unapred, i ništa se ne plati. Kraći deo zato nikad nije skuplji.</p>`],
      ["Da li je red zaista potreban", `
        <p>Izgleda kao da bi bilo dovoljno uporediti granicu i njenog levog suseda. Nije: za brojeve od 1 do 6 je granica 5, sa cenom 9, a isto toliko košta i sused 4. Najbolji je 3, sa cenom 8. Ovaj primer je i u testovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> U jednoj koloni granica se pomeri najviše n puta, a svaki pokušaj jednom uđe u red i najviše jednom izađe. Za n = 200 je to 19.900 polja sa nekoliko koraka po polju, umesto 1.353.200 pokušaja. <b>Memorija, O(n²)</b> za tabelu; red ima najviše n mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vecdeque", "VecDeque")} se pravi jednom, a <code>clear</code> ga između kolona isprazni bez vraćanja memorije.</li>
        <li><code>is_some_and</code> u uslovu petlje spaja „red nije prazan“ i „cena nije manja“. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>Izraz <code>split - 2</code> je bezbedan: <code>split</code> je tu veći od <code>low</code>, a <code>low</code> je bar 1.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 375, title: "Guess Number Higher or Lower II", difficulty: "Srednje", url: "https://leetcode.com/problems/guess-number-higher-or-lower-ii/",
    meta: {
      date: "2026-12-30",
      card: "prva-promena-odgovora",
      summary: "Najmanje novca sa kojim se broj sigurno pogađa, kad promašaj košta koliko i pitani broj.",
      topics: ["Dynamic programming", "Game theory", "Math"],
      techniques: ["Interval DP", "Minimax", "Monotonic queue", "Recursion"],
      structures: ["Matrix", "VecDeque"],
      rust: ["is_some_and and is_none_or", "rev"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }],
      presets: [
        { label: "Osam brojeva: sredina gubi", values: { n: "8" } },
        { label: "LeetCode 1", values: { n: "10" } },
        { label: "LeetCode 2: jedan broj", values: { n: "1" } },
        { label: "LeetCode 3: dva broja", values: { n: "2" } },
        { label: "Šest: sused granice nije dovoljan", values: { n: "6" } },
      ],
      parse(v) {
        const n = /^\s*\d+\s*$/.test(v.n) ? Number(v.n) : NaN;
        if (!(n >= 1 && n <= MAX_N)) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}; zadatak dozvoljava do 200.`);
        return { n };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: može li se sigurno pogoditi sa zadatim novcem. */
      valid({ n }, ans) {
        const wins = (l, h, money) => l >= h || range(h - l + 1).some((i) => { const x = l + i; return x <= money && wins(l, x - 1, money - x) && wins(x + 1, h, money - x); });
        return wins(1, n, ans) && (ans === 0 || !wins(1, n, ans - 1));
      },
    },
    scenes: [task, naive, table, queueScene],
    compare: {
      nLabel: "najveći mogući broj",
      race: [5, 8, 12, 15],
      layouts: [["n", "opseg od 1 do n"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ulaz je samo jedan broj, pa svi pozivi iste veličine rade isto. Rekurzija je merena do n = 15, jer svaki sledeći broj utrostruči vreme.",
      verdictTitle: "Izabrano: granica i monotoni red",
      verdict(bench, num) {
        const at = (n) => bench.n.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "monotonic_queue", names = { recursion: "rekurzija", interval_dp: "tabela" }, top = at(200), mid = at(15);
        const loses = bench.n.flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r[k] * 0.97).map((s) => `${names[s]}, n = ${r.n}: ${t(r[s])} prema ${t(r[k])}`));
        return `<p>Jedino rešenje sa O(n²). Za najveće dozvoljeno n = 200 mu treba ${t(top[k])}.</p>
        <ul><li><b>Zašto ne rekurzija:</b> već za 15 brojeva traje ${t(mid.recursion)}, a izabrano ${t(mid[k])}.</li>
        <li><b>Zašto ne obična tabela:</b> za n = 200 traje ${t(top.interval_dp)}, ${x(top.interval_dp, top[k])} puta duže, a za n = 100 ${x(at(100).interval_dp, at(100)[k])} puta. Razlika raste sa n. Za ograničenje iz zadatka je i ona dovoljno brza, i mnogo je lakše napisati je bez greške.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Za tako kratak opseg nema šta da se uštedi, a red mora da se napravi.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Rekurzija sa pamćenjem</b>, koja nije na stranici, za n = 200 traje ${t(top.memo)}, ${x(top.memo, top.interval_dp)} puta duže od obične tabele.</li></ul>`;
      },
      article: [
        ["Koliko puta se nešto pokuša", `
          <table><thead><tr><th>rešenje</th><th>šta se broji</th><th>n = 8</th><th>n = 200</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>pozivi funkcije</td><td>3.645</td><td>broj od 96 cifara</td></tr>
          <tr><td>tabela po delovima</td><td>pokušaji u svim poljima</td><td>112</td><td>1.353.200</td></tr>
          <tr><td>granica i monotoni red</td><td>polja, sa najviše dva kandidata</td><td>28</td><td>19.900</td></tr></tbody></table>
          <p>Prvi skok donosi pamćenje: isti deo se ne rešava dvaput. Drugi donosi zapažanje o tome kako se cene menjaju dok deo raste.</p>`],
        ["Sredina, i koliko se njome gubi", `
          <table><thead><tr><th>n</th><th>uvek sredina</th><th>najbolji plan</th><th>najbolji prvi pokušaj</th></tr></thead><tbody>
          <tr><td>7</td><td>10</td><td>10</td><td>4</td></tr>
          <tr><td>8</td><td>17</td><td>12</td><td>5</td></tr>
          <tr><td>10</td><td>22</td><td>16</td><td>7</td></tr>
          <tr><td>20</td><td>62</td><td>49</td><td>13</td></tr>
          <tr><td>200</td><td>1.203</td><td>952</td><td>169</td></tr></tbody></table>
          <p>Prvi pokušaj za 200 je 169, daleko od sredine. Greška je to vidljivija što se primer uzme veći, a za n = 7 se uopšte ne vidi. Zato sedam nije dobar primer za proveru.</p>`],
        ["Prečica koja nije sasvim tačna", `
          <p>Često se sreće ista tabela, ali se pokušaji levo od sredine preskaču, uz obrazloženje da su sigurno lošiji. Za deo od 8 do 20 to nije tačno: najbolji je pokušaj 13, sa cenom 49, a sredina je 14. Tabela sa prečicom tu upiše 50. Za ceo opseg od 1 do n odgovor je ipak ispravan za svako n do 200. To je provereno računanjem, a ne dokazano, pa ovde nije iskorišćeno.</p>`],
        ["Gde se ovo sreće", `
          <p>Kad provera većih vrednosti košta više. Traži se, na primer, koliko istovremenih zahteva sistem izdrži, a test sa hiljadu traje deset puta duže nego sa sto. Polovljenje tada štedi broj testova, a ne vreme. Pravilo iz ovog zadatka, uz pravu cenu umesto x, daje najbolji raspored za najgori slučaj. Kad provera ima samo dva ishoda, „prolazi“ i „ne prolazi“, pogodak se ne izdvaja: ispitana vrednost ostaje moguća, pa je leva strana (low, x) umesto (low, x − 1).</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Ista polja kao u tabeli, uz poziv funkcije za svako čitanje. Izmerena je i navedena gore. Vidi ${concept("memoizacija", "Memoization")}.</li>
          <li><b>Tabela popunjena po dužini.</b> Isti broj koraka, drugi dozvoljen redosled.</li>
          <li><b>Najmanji prosek.</b> Drugo pitanje, sa drugim odgovorom: strane se ne porede, nego sabiraju, svaka sa svojom verovatnoćom. Tako se pravi najbolje stablo pretrage za poznate učestalosti.</li></ul>`],
      ],
    },
  });
})();
