// Strong Password Checker: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const steps = (n) => count(n, "potez", "poteza", "poteza");
  const erased = (n) => count(n, "brisanje", "brisanja", "brisanja");
  const swaps = (n) => count(n, "zamena", "zamene", "zamena");
  const signs = (n) => count(n, "znak", "znaka", "znakova");
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const MAX_N = 26;

  // ---------- račun ----------
  const KINDS = [["malo slovo", /[a-z]/], ["veliko slovo", /[A-Z]/], ["cifra", /[0-9]/]];
  const lacks = (t) => KINDS.filter(([, re]) => !re.test(t)).map(([name]) => name);
  /** Nizovi istog znaka: { id, sign, from, len }. */
  const runsOf = (t) => { const out = []; [...t].forEach((c, i) => { if (out.length && out.at(-1).sign === c) out.at(-1).len++; else out.push({ id: i, sign: c, from: i, len: 1 }); }); return out; };
  const longRuns = (t) => runsOf(t).filter((r) => r.len >= 3);
  const strong = (t) => t.length >= 6 && t.length <= 20 && !lacks(t).length && !longRuns(t).length;
  const need = (runs) => sum(runs.map((r) => Math.floor(r.len / 3)));
  const byRest = (a, b) => a.len % 3 - b.len % 3 || a.len - b.len || a.id - b.id;
  /** Stvarno popravi lozinku, znak po znak, i broji poteze. Gornja granica koja ne zavisi od računa u scenama. */
  const repair = (text) => {
    let t = [...text], done = 0;
    const now = () => t.join(""), drop = (i) => t.filter((_, j) => j !== i).join("");
    while (t.length > 20) {
      const run = longRuns(now()).sort(byRest)[0], before = lacks(now()).length;
      const at = run ? run.from : range(t.length).findLast((i) => !longRuns(drop(i)).length && lacks(drop(i)).length === before);
      t.splice(at, 1); done++;
    }
    while (!strong(now())) {
      const run = longRuns(now())[0], miss = lacks(now())[0], add = t.length < 6;
      const spare = (i) => lacks(drop(i)).length === lacks(now()).length;
      const at = run ? run.from + 2 : add ? t.length : range(t.length).findLast(spare);
      const near = [t[at - 1], t[at], t[at + 1]], pool = { "malo slovo": "kmn", "veliko slovo": "KMN", cifra: "789" }[miss] ?? "kmnp";
      t.splice(at, add ? 0 : 1, [...pool].find((c) => !near.includes(c))); done++;
    }
    return { text: now(), done };
  };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const CW = 28;
  /** Red znakova; `look(i)` daje stanje. */
  const row = (key, y, text, look) => (text ? [...text].map((c, i) => mark.cell(key + i, 16 + i * CW, y, CW - 3, 32, c, { size: 16, state: look(i) })) : [mark.cell(key + "e", 16, y, 160, 32, "prazna", { size: 15, state: "ghost" })]);
  const inLong = (text) => { const on = new Set(longRuns(text).flatMap((r) => range(r.len).map((i) => r.from + i))); return (i) => (on.has(i) ? "compare" : "idle"); };
  const top = (text) => [label("pl", 16, 24, `lozinka, ${signs(text.length)}; istaknuti su nizovi od bar tri ista`), ...row("p", 34, text, inLong(text))];
  /** Brojači u jednom redu: [natpis, vrednost, stanje]. */
  const counters = (y, items) => items.flatMap(([t, v, state], i) => [label("cl" + i, 16 + i * 184, y, t, { size: 13 }), mark.cell("c" + i, 16 + i * 184, y + 8, 172, 36, v == null ? "" : String(v), { size: 18, state: v == null ? "ghost" : state ?? "idle" })]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko poteza do jake lozinke", height: 290,
    lead: "Jaka lozinka ima od 6 do 20 znakova, bar jedno malo slovo, veliko slovo i cifru, i nigde <b>tri ista znaka zaredom</b>. Jedan potez ubacuje, briše ili menja jedan znak. Traži se najmanji broj poteza.",
    frames({ text }) {
      const f = [], n = text.length, miss = lacks(text), runs = longRuns(text), end = repair(text);
      f.push({ say: `Lozinka ima ${signs(n)}. ${n > 20 ? `Najviše sme 20, pa ${count(n - 20, "znak mora", "znaka moraju", "znakova mora")} napolje.` : n < 6 ? `Najmanje mora 6, pa ${plural(6 - n, "nedostaje", "nedostaju", "nedostaje")} bar ${6 - n}.` : "To je dozvoljeno: između 6 i 20."}` });
      f.push({ kinds: true, say: miss.length ? `Od vrsta znakova ${plural(miss.length, "nedostaje", "nedostaju", "nedostaju")}: ${miss.join(", ")}. Svaka traži bar jedan nov znak, ubačen ili zamenjen.` : "Sve tri vrste znakova postoje: malo slovo, veliko slovo i cifra." });
      if (runs.length) {
        const r = [...runs].sort((a, b) => b.len - a.len)[0], k = Math.floor(r.len / 3);
        f.push({ kinds: true, run: r, say: `Niz ${code(r.sign.repeat(r.len))} ima ${r.len} istih. ${swaps(k)[0].toUpperCase() + swaps(k).slice(1)} ${plural(k, "je dovoljna", "su dovoljne", "je dovoljno")}: menja se svaki treći znak. Manje ne može, jer svaka trojka mora da se prekine. Zato niz dužine L traži L / 3 zamena, zaokruženo naniže.` });
      }
      const joined = miss.length && (n < 6 || runs.length || miss.length > 1 || n > 20);
      if (joined) f.push({ kinds: true, join: true, say: n < 6 ? "Zamka: potezi se ne sabiraju. Ubačen znak istovremeno produžava lozinku, donosi vrstu koja nedostaje i prekida niz. Računa se zato <b>veći</b> od brojeva, a ne zbir." : `Zamka: zamene se ne sabiraju. Kad se u nizu menja znak, novi može odmah da bude ${miss[0]}. Zato se za zamene i vrste uzima <b>veći</b> broj, a ne zbir.${n > 20 ? " Brisanje je drugo: ono ne donosi nov znak, pa se uvek dodaje." : ""}` });
      f.push({ kinds: true, result: end.text, done: true, answer: end.done, say: end.done ? `${plural(end.done, "Dovoljan je", "Dovoljna su", "Dovoljno je")} <b>${steps(end.done)}</b>. Ispod je jedna jaka lozinka koja se tako dobije; ima ih mnogo. Da manje ne može, pokazuju rešenja.` : `Sva pravila su već ispunjena, pa je odgovor <b>0</b>.` });
      return f;
    },
    draw(f, { text }) {
      const miss = lacks(text), m = top(text);
      if (f.kinds) KINDS.forEach(([name], i) => m.push(mark.cell("k" + i, 16 + i * 184, 92, 172, 34, name, { size: 15, state: miss.includes(name) ? "compare" : "found" })));
      if (f.kinds) m.push(label("kl", 576, 114, miss.length ? `nedostaje: ${miss.length}` : "ima sve tri"));
      if (f.run) m.push(label("rl", 16, 164, "menja se svaki treći znak"), ...row("r", 174, f.run.sign.repeat(f.run.len), (i) => (i % 3 === 2 ? "found" : "seen")));
      if (f.join) m.push(center("j", 190, text.length > 20 ? "brisanja + veći od (vrste, zamene)" : text.length < 6 ? "veći od (vrste, koliko nedostaje do 6)" : "veći od (vrste, zamene)"));
      if (f.done) m.push(label("ol", 16, 164, f.answer ? `jedna jaka lozinka posle ${f.answer} ${plural(f.answer, "poteza", "poteza", "poteza")}` : "ništa ne mora da se menja"), ...row("o", 174, f.result, () => "found"), center("a", 262, `odgovor: ${f.answer}`, 20));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("a")} je odgovor 5: treba još pet znakova, a među njima lako stanu i veliko slovo i cifra. Za ${code("aA1")} je 3. Za ${code("1337C0d3")} je 0, jer su sva pravila ispunjena.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Lozinka ima od 1 do 50 znakova: slova, cifre, tačku i uzvičnik.</li>
        <li>Tačka i uzvičnik nisu nijedna od tri vrste, ali broje se u dužinu i mogu da budu u nizu istih.</li>
        <li>Prazna lozinka po tekstu zadatka ne dolazi. Rešenja i za nju daju tačan odgovor, 6.</li></ul>`],
      ["Šta koji potez može da popravi", `
        <table><thead><tr><th>potez</th><th>dužina</th><th>vrsta</th><th>niz istih dužine L</th></tr></thead><tbody>
        <tr><td>ubaci</td><td>+1</td><td>jedna</td><td>ostaje L − 2</td></tr>
        <tr><td>zameni</td><td>ista</td><td>jedna</td><td>ostaje L − 3</td></tr>
        <tr><td>obriši</td><td>−1</td><td>nijedna</td><td>ostaje L − 1</td></tr></tbody></table>
        <p>Prva dva reda se dobiju kad se pogodi treće mesto u nizu: ispred ostanu dva ista znaka, i oni više ne smetaju.</p>`],
      ["Tri slučaja po dužini", `
        <ul><li><b>Manje od 6:</b> ubacuje se. Ubačeni znakovi usput donose vrste i prekidaju niz.</li>
        <li><b>Od 6 do 20:</b> menja se. Zamena radi sve što i ubacivanje, a niz skrati više.</li>
        <li><b>Preko 20:</b> višak se mora obrisati, a pitanje je samo <b>odakle</b>. To je jedini težak deo zadatka.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Sabiranje umesto većeg.</b> Jedan nov znak rešava i vrstu i niz.</li>
        <li><b>Brisanje iz najdužeg niza.</b> Zvuči razumno, ali na početnom primeru daje 5 umesto 4.</li>
        <li><b>Preklapanje trojki.</b> ${code("aaaa")} ima dve trojke zaredom, a dovoljna je jedna zamena. Trojke zato ne treba brojati, nego dužinu deliti sa 3.</li></ul>`],
    ],
  };

  // ---------- 1. pretraga stanja ----------
  const show = (s) => `${s.len} · ${s.runs.join(" ") || "–"} · ${s.miss}`;
  /** Slojevi pretrage, istim redom kao u Rustu, i najkraći put do cilja. */
  const layersOf = (text) => {
    const hit = (s, by) => [s.runs, ...s.runs.map((_, i) => s.runs.map((v, j) => (i === j ? v - by : v)).filter((v) => v >= 3).sort((a, b) => a - b))];
    const start = { len: text.length, miss: lacks(text).length, runs: longRuns(text).map((r) => r.len).sort((a, b) => a - b), from: null, how: "početak" };
    const seen = new Set([show(start)]), layers = [[start]];
    for (;;) {
      const layer = layers.at(-1), goal = layer.find((s) => s.len >= 6 && s.len <= 20 && !s.miss && !s.runs.length);
      if (goal) { const path = []; for (let s = goal; s; s = s.from) path.unshift(s); return { layers, path, seen: seen.size }; }
      const next = [];
      for (const s of layer) {
        const filled = Math.max(0, s.miss - 1), moves = [];
        if (s.len > 6) hit(s, 1).forEach((runs) => moves.push({ len: s.len - 1, miss: s.miss, runs, how: "obriši" }));
        if (s.len >= 1 && s.len <= 20) hit(s, 3).forEach((runs) => moves.push({ len: s.len, miss: filled, runs, how: "zameni" }));
        if (s.len < 20) hit(s, 2).forEach((runs) => moves.push({ len: s.len + 1, miss: filled, runs, how: "ubaci" }));
        for (const m of moves) if (!seen.has(show(m))) { seen.add(show(m)); next.push({ ...m, from: s }); }
      }
      layers.push(next);
    }
  };
  const bfs = {
    id: "stanja", tab: "1. Pretraga stanja", name: "Pretraga stanja", file: "state_search", technique: ["Breadth-first search"], title: "Svi potezi odjednom, sloj po sloj", height: 350,
    time: "O(2ⁿ)", space: "O(2ⁿ)",
    lead: "Ne pogađa se koji je potez dobar, nego se probaju svi. Od lozinke se pamti samo ono što je važno: dužina, dužine dugih nizova i koliko vrsta nedostaje.",
    pro: "Ne traži nijedan zaključak o tome odakle se briše, pa služi kao provera ostala dva", con: "Za dugačku lozinku sa mnogo nizova ima mnogo hiljada stanja",
    why: [["Prednost", "Prvi sloj u kom se pojavi jaka lozinka je sigurno najmanji broj poteza."], ["Mana", "Izbor niza se grana u svakom koraku, pa broj stanja brzo raste."]],
    frames({ text }) {
      const { layers, path, seen } = layersOf(text), f = [], n = text.length;
      f.push({ k: 0, hl: ["let start = State {"], say: `Lozinka se svodi na tri podatka: dužina ${n}, dugi nizovi ${longRuns(text).length ? longRuns(text).map((r) => r.len).sort((a, b) => a - b).join(", ") : "ne postoje"}, vrsta nedostaje ${lacks(text).length}. Koji su znakovi u pitanju više nije važno.` });
      let shorter = false, other = false;
      layers.slice(1).forEach((layer, i) => {
        const k = i + 1, over = layers[i][0].len > 20, lastLayer = k === layers.length - 1;
        const why = over ? (shorter ? "" : " Dok je predugačka, samo se briše: višak mora napolje, a redosled poteza ne menja njihov broj. Proba se svaki niz posebno, i mesto van nizova.") : other ? "" : " Lozinka nije predugačka, pa su dozvoljena sva tri poteza: zamena uvek, a brisanje i ubacivanje dok dužina to dopušta.";
        if (over) shorter = true; else other = true;
        f.push({ k, hl: over ? ["for next in state.hit(1) {"] : ["for next in state.hit(3) {"], say: `Sloj ${k}: ${count(layer.length, "novo stanje", "nova stanja", "novih stanja")}.${why}${lastLayer ? " Među njima je i jaka lozinka." : ""}` });
      });
      f.push({ k: layers.length - 1, path: true, done: true, answer: layers.length - 1, hl: ["return steps;"], say: `Odgovor je <b>${layers.length - 1}</b>. ${layers.length > 1 ? `Prikazan je jedan najkraći put, a pretraga je za njega zapamtila ${count(seen, "stanje", "stanja", "stanja")}. Pošto se ide sloj po sloj, u ranijem sloju jake lozinke nema.` : "Već početno stanje je jaka lozinka."}` });
      f.at(-1).states = path; f.slice(0, -1).forEach((v) => { v.states = layers[v.k]; });
      return f;
    },
    draw(f, { text }) {
      const m = [...top(text), label("h", 16, 98, f.path ? "najkraći put: potez, pa stanje posle njega" : `sloj ${f.k}: dužina · dugi nizovi · koliko vrsta nedostaje`)];
      const goal = (s) => !s.miss && !s.runs.length && s.len >= 6 && s.len <= 20;
      // jaka lozinka ide na početak, da je „i još“ ne sakrije
      const LIMIT = 24, all = f.path ? f.states : [...f.states.filter(goal), ...f.states.filter((s) => !goal(s))], list = all.length > LIMIT ? all.slice(0, LIMIT - 1) : all;
      const chip = (i, t, state) => mark.cell("s" + i, 16 + (i % 4) * 183, 110 + Math.floor(i / 4) * 38, 177, 31, t, { size: Math.min(14, Math.floor(170 / (t.length * 0.6))), state });
      list.forEach((s, i) => m.push(chip(i, f.path && i ? `${s.how}: ${show(s)}` : show(s), goal(s) ? "found" : f.path ? "active" : "idle")));
      if (list.length < f.states.length) m.push(chip(LIMIT - 1, `i još ${f.states.length - LIMIT + 1}`, "ghost"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najmanji broj poteza je najkraći put, a najkraći put sa jednakim koracima nalazi ${concept("pretraga-u-sirinu", "pretraga u širinu")}. Čvorovi bi mogli da budu same lozinke, ali lozinka od 20 znakova ima preko 2.600 suseda: na svako mesto može da dođe bilo koji od 64 znaka. Već posle tri poteza ih je previše.</p>`],
      ["Šta je od lozinke važno", `
        <p>Pravila ne pitaju koji je znak gde. Pitaju za dužinu, za vrste koje nedostaju, i za nizove od bar tri ista. Dve lozinke koje se u to troje slažu imaju isti odgovor, pa mogu da budu jedan čvor. Uređen spisak dužina je ${concept("kanonski-oblik", "kanonski oblik")}: nizovi 5 i 3 su isto što i 3 i 5.</p>`],
      ["Šta je ipak pretpostavljeno", `
        <ul><li>Nov znak se u nizu stavlja na treće mesto. Ako se stavi drugde, iza ili ispred ostane duži niz, dakle gore stanje.</li>
        <li>Nov znak je odmah i jedna od vrsta koje nedostaju, i drugačiji je od suseda. Takav uvek postoji.</li>
        <li>Predugačka lozinka prvo samo briše.</li></ul>
        <p>Da to ništa ne kvari, proveravaju testovi, na dva načina. Prvi je prava pretraga nad samim tekstovima: svih 87.381 do osam znakova, nad azbukom ${code("a, b, A, 0")}. Drugi je tabela kao kod rastojanja između dva teksta (edit distance), koja ne pretpostavlja ništa o nizovima, i radi do 50 znakova.</p>`],
      ["Zašto je prvi nađeni najmanji", `
        <p>Sloj k sadrži stanja do kojih se stiže sa k poteza, a ne sa manje. Ako je jaka lozinka prvi put viđena u sloju k, kraćeg puta nema.</p>`],
      ["Složenost", `
        <p><b>Vreme i memorija, O(2ⁿ)</b>, ali to je gruba gornja granica. Stanje je skup dužina čiji je zbir najviše n, a takvih je mnogo manje od 2ⁿ. Ipak rastu brže od svakog stepena, i to se vidi u merenju na lozinkama sa mnogo različitih nizova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} deli bajtove na nizove istih znakova.</li>
        <li><code>State { len: len - 1, ..next }</code> uzima sva polja iz <code>next</code> osim navedenog.</li>
        <li><code>derive(Hash, Eq)</code> dozvoljava da stanje bude u ${concept("hashset", "HashSet")}-u, zajedno sa vektorom u sebi.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const heap = {
    id: "gomila", tab: "2. Red iz gomile", name: "Red iz gomile", file: "run_heap", technique: ["Greedy", "Grouping consecutive runs"], title: "Briši tamo gde do uštede fali najmanje", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Višak se briše znak po znak. Gomila uvek daje niz sa najmanjim ostatkom pri deljenju sa 3, jer je kod njega sledeća ušteđena zamena najbliža.",
    pro: "Pravilo je zapisano kao jedan ključ, i svako brisanje se vidi", con: "Za svako brisanje se gomila preuređuje, a nije potrebna",
    why: [["Prednost", "Ne traži račun unapred: posle svakog brisanja se samo pogleda ko je sada na vrhu."], ["Mana", "Radi korak po korak ono što prebrojavanje reši sa tri oduzimanja."]],
    frames({ text }) {
      const n = text.length, miss = lacks(text), f = [];
      f.push({ stage: 0, miss: miss.length, hl: ["let missing = kinds.iter().filter(|found| !**found).count();"], say: miss.length ? `Nedostaje ${miss.length} od tri vrste: ${miss.join(", ")}.` : "Sve tri vrste postoje." });
      if (n < 6) {
        const ans = Math.max(miss.length, 6 - n);
        f.push({ stage: 0, miss: miss.length, short: 6 - n, done: true, answer: ans, hl: ["return missing.max(6 - bytes.len()) as i32;"], say: `Lozinka je kraća od 6. Do 6 ${plural(6 - n, "nedostaje", "nedostaju", "nedostaje")} ${signs(6 - n)}, a vrsta ${miss.length}. Isti nov znak rešava oboje, pa je odgovor veći od ta dva broja: <b>${ans}</b>.` });
        return f;
      }
      let runs = longRuns(text).sort(byRest), left = Math.max(0, n - 20);
      const excess = left, snap = (o) => f.push({ stage: 1, miss: miss.length, left, excess, runs: runs.map((r) => ({ ...r })), ...o });
      snap({ hl: ["let mut runs: BinaryHeap<_> = long.map(|run| Reverse((run % 3, run))).collect();"], say: runs.length ? `U gomilu ${plural(runs.length, "ide", "idu", "ide")} ${count(runs.length, "dug niz", "duga niza", "dugih nizova")}, a ispred je onaj sa najmanjim ostatkom pri deljenju sa 3. Za sada ${plural(need(runs), "je potrebna", "su potrebne", "je potrebno")} ${swaps(need(runs))}.` : "Dugih nizova nema, pa je gomila prazna." });
      let taught = false;
      while (left && runs.length) {
        const r = { ...runs[0] }, rest = r.len % 3, was = Math.floor(r.len / 3), nowLen = r.len - 1, saved = was > Math.floor(nowLen / 3);
        left--; r.len = nowLen; runs = [...runs.slice(1), ...(nowLen >= 3 ? [r] : [])].sort(byRest);
        snap({ hot: r.id, gone: nowLen >= 3 ? null : r, hl: nowLen >= 3 ? ["let left = run - 1;", "runs.push(Reverse((left % 3, left)));"] : ["let left = run - 1;"], say: `Na vrhu je ${code(r.sign.repeat(nowLen + 1))}, sa ostatkom ${rest}. Posle brisanja ima ${nowLen}. ${saved ? `To je jedna zamena manje${taught ? "." : ": dužina podeljena sa 3 je pala za jedan."}` : `Broj zamena je još isti, ali do uštede ${plural(rest, "nedostaje još", "nedostaju još", "nedostaje još")} ${erased(rest)}, najmanje od svih.`}${nowLen < 3 ? " Niz više nije dug, pa se u gomilu ne vraća." : ""}` });
        if (saved) taught = true;
      }
      if (left) { const k = left; left = 0; snap({ hl: ["let Some(Reverse((_, run))) = runs.pop() else {"], say: `Dugih nizova ${excess > k ? "više " : ""}nema, a treba još ${erased(k)}. ${plural(k, "Znak se briše", "Brišu se", "Briše se")} bilo gde van nizova. ${plural(k, "Taj potez se računa", "Ti potezi se računaju", "Ti potezi se računaju")}, ali više ništa ne ${plural(k, "štedi", "štede", "štede")}.` }); }
      const rep = need(runs), ans = excess + Math.max(miss.length, rep);
      snap({ total: rep, hl: ["let replace: usize = runs.iter().map(|Reverse((_, run))| run / 3).sum();"], say: runs.length ? `U ${plural(runs.length, "preostalom nizu", "preostalim nizovima", "preostalim nizovima")} se menja svaki treći znak: ${runs.map((r) => `${r.len} / 3 = ${Math.floor(r.len / 3)}`).join(", ")}. Ukupno ${swaps(rep)}.` : "Dugih nizova nema, pa zbog njih nijedna zamena nije potrebna." });
      snap({ total: rep, done: true, answer: ans, hl: ["(excess + missing.max(replace)) as i32"], say: `Brisanja ${excess}, plus veći od brojeva ${miss.length} (vrste) i ${rep} (zamene). Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { text }) {
      const m = top(text);
      if (f.stage === 0) return [...m, ...counters(110, [["vrsta nedostaje", f.miss, "compare"], ...(f.short ? [["do 6 nedostaje", f.short, "compare"], ["odgovor: veći broj", f.answer, "found"]] : [])])];
      m.push(label("hl", 16, 98, f.runs.length ? "gomila, od vrha: niz, a ispod ostatak pri deljenju sa 3" : "gomila je prazna"));
      f.runs.forEach((r, i) => m.push(mark.cell("r" + r.id, 16 + i * 91, 112, 83, 40, `${r.sign}×${r.len}`, { size: 18, sub: `ost. ${r.len % 3}`, state: r.id === f.hot ? "active" : "idle" })));
      if (f.gone) m.push(label("gn", 16, 200, `ispao iz gomile: ${f.gone.sign}×${f.gone.len}`));
      return [...m, ...counters(236, [["vrsta nedostaje", f.miss], ["još da se obriše", f.left, f.left ? "compare" : "seen"], ["zamena zbog nizova", need(f.runs), f.total == null ? "idle" : "active"], ["odgovor", f.done ? f.answer : null, "found"]])];
    },
    article: [
      ["Ideja", `
        <p>Obrisati se mora tačno onoliko koliko je višak. Broj brisanja je zato poznat unapred, a bira se samo mesto. Dobro brisanje je ono koje usput skine jednu zamenu.</p>`],
      ["Koliko brisanja košta jedna ušteda", `
        <p>Niz dužine L traži ⌊L / 3⌋ zamena. Taj broj padne za jedan tek kad dužina padne ispod deljive sa 3:</p>
        <table><thead><tr><th>ostatak L pri deljenju sa 3</th><th>primer</th><th>brisanja do prve uštede</th><th>do svake sledeće</th></tr></thead><tbody>
        <tr><td>0</td><td>3 → 2</td><td>1</td><td>3</td></tr>
        <tr><td>1</td><td>4 → 2</td><td>2</td><td>3</td></tr>
        <tr><td>2</td><td>5 → 2</td><td>3</td><td>3</td></tr></tbody></table>
        <p>Ključ u gomili je zato baš ostatak: manji ostatak znači bližu uštedu.</p>`],
      ["Zašto brisanje prvo ide u nizove deljive sa 3", `
        <p>Uštede su kao roba sa cenom 1, 2 ili 3 brisanja, a novac je višak. Jedan niz daje cene 1, 3, 3… ili 2, 3, 3… ili 3, 3, 3… U svakom nizu cene ne opadaju, pa se do skuplje stavke dolazi tek posle jeftinije.</p>
        <p>Neka neki plan kupi k ušteda. One koštaju bar onoliko koliko i k najjeftinijih među svim nizovima zajedno. A k najjeftinijih uvek može da se kupi, baš zato što je u svakom nizu jeftinija prva. Kupovina od najjeftinije zato za isti novac daje najviše ušteda. To je ${concept("pohlepni-izbor", "pohlepni izbor")} koji ima dokaz.</p>`],
      ["Šta posle jednog brisanja", `
        <p>Niz sa ostatkom 1 posle brisanja ima ostatak 0, pa je odmah ponovo na vrhu i drugo brisanje ide u njega. Započeta ušteda se tako uvek i završi, ako ima dovoljno viška. Niz sa ostatkom 0 posle brisanja dobija ostatak 2, i ide na kraj reda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: brisanja ima manje od n, a svako je jedno vađenje i jedno vraćanje. <b>Memorija, O(n)</b>: u gomili je najviše n / 3 nizova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "BinaryHeap")} na vrhu drži najveći element. ${concept("reverse", "Reverse")} obrće poređenje, pa je na vrhu najmanji ostatak.</li>
        <li>Par <code>(run % 3, run)</code> se poredi redom. Drugi deo samo nosi dužinu, a izbor među jednakim ostacima ne utiče na odgovor.</li>
        <li>${concept("is-ascii-alphanumeric", "is_ascii_lowercase")} i srodne metode se prosleđuju kao obične funkcije, pa provera tri vrste nema tri petlje u kodu.</li></ul>`],
    ],
  };

  // ---------- 3. ostaci ----------
  const rests = {
    id: "ostaci", tab: "3. Brojanje ostataka", name: "Brojanje ostataka", file: "remainders", best: true, technique: ["Counting", "Greedy", "Grouping consecutive runs"], title: "Tri kante i tri oduzimanja", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Nizovi se samo prebroje po ostatku pri deljenju sa 3. Brisanja se zatim raspodele odjednom: prvo ona koja štede za jedan, pa za dva, pa za tri.",
    pro: "Jedan prolaz i nekoliko oduzimanja, bez ijedne pomoćne strukture", con: "Tri oduzimanja deluju proizvoljno dok se ne zna dokaz",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, a od 20 znakova sa dugim nizovima i osetno najbrže."], ["Ključ", "Nije važno koji je niz u kanti, nego samo koliko ih ima."]],
    frames({ text }) {
      const n = text.length, miss = lacks(text).length, f = [], runs = longRuns(text);
      let rep = 0, inn = 0, left = null;
      const cut = [0, 0, 0], snap = (o) => f.push({ miss, rep, inn, left, cut: [...cut], ...o });
      snap({ hl: ["let missing = kinds.iter().filter(|found| !**found).count();"], say: `Kao i ranije: ${miss ? `od tri vrste nedostaje ${miss}` : "sve tri vrste postoje"}. Dužina je ${n}, dakle ${n < 6 ? "prekratka" : n > 20 ? "predugačka" : "dozvoljena"}.` });
      if (n < 6) { snap({ short: 6 - n, done: true, answer: Math.max(miss, 6 - n), hl: ["return missing.max(6 - bytes.len()) as i32;"], say: `Do 6 ${plural(6 - n, "nedostaje", "nedostaju", "nedostaje")} ${signs(6 - n)}, a vrsta ${miss}. Odgovor je veći broj, <b>${Math.max(miss, 6 - n)}</b>.` }); return f; }
      runs.forEach((r, i) => { rep += Math.floor(r.len / 3); inn++; snap({ hot: r.id, hl: ["replace += same.len() / 3;", "with_remainder[same.len() % 3] += 1;"], say: `${code(r.sign.repeat(r.len))}: ${r.len} / 3 je ${Math.floor(r.len / 3)}, i toliko zamena traži, a ostatak je ${r.len % 3}.${i === 0 ? ` Zato ide u kantu ${r.len % 3}, a prva ušteda u njemu košta ${erased((r.len % 3) + 1)}.` : ""}` }); });
      const excess = Math.max(0, n - 20), have = [0, 1, 2].map((k) => runs.filter((r) => r.len % 3 === k).length);
      left = excess;
      snap({ hl: ["let excess = bytes.len().saturating_sub(20);"], say: excess ? `Preko 20 ${plural(excess, "je", "su", "je")} ${signs(excess)}. Toliko brisanja je obavezno, i sada se dele po kantama.` : `Višak je 0, pa brisanja nema${runs.length ? ", i kante ovde ne menjaju ništa" : ""}.` });
      if (excess) {
        const one = Math.min(have[0], left); left -= one; rep -= one; cut[0] = one;
        snap({ kanta: 0, hl: ["let by_one = with_remainder[0].min(excess);"], say: one ? `Kanta 0: ${count(one, "niz gubi", "niza gube", "nizova gubi")} po jedan znak, i svaki od njih štedi jednu zamenu. Ostalo ih je ${rep}, a viška ${left}.` : "Kanta 0 je prazna, pa jeftine uštede nema." });
        const two = Math.min(have[1], Math.floor(left / 2)); left -= 2 * two; rep -= two; cut[1] = two;
        snap({ kanta: 1, hl: ["let by_two = with_remainder[1].min(left / 2);"], say: two ? `Kanta 1: ${count(two, "niz gubi", "niza gube", "nizova gubi")} po dva znaka, za po jednu zamenu manje. Ostalo ih je ${rep}, a viška ${left}.` : !have[1] ? "Kanta 1 je prazna." : `U kanti 1 ušteda košta dva brisanja, a viška je ostalo ${left}. Ništa.` });
        const three = Math.floor(left / 3), before = rep; rep = Math.max(0, rep - three); cut[2] = before - rep;
        snap({ kanta: 2, hl: ["let replace = (replace - by_one - by_two).saturating_sub(left / 3);"], say: !three ? `Od sada svaka ušteda, u bilo kom nizu, košta tri brisanja. Viška je ostalo ${left}, pa je nema.` : before === 0 ? `Nijedna zamena više nije potrebna. ${plural(left, "Preostalo brisanje se svejedno plaća", "Preostala brisanja se svejedno plaćaju", "Preostala brisanja se svejedno plaćaju")}, a ${code("saturating_sub")} čuva da broj zamena ne ode ispod nule.` : `Od sada svaka ušteda, u bilo kom nizu, košta tri brisanja. Od ${left} se dobije ${three}${three > before ? `, a potrebno je samo ${before}` : ""}. Zamena ostaje ${rep}.` });
      }
      const ans = excess + Math.max(miss, rep);
      snap({ done: true, answer: ans, hl: ["(excess + missing.max(replace)) as i32"], say: `Brisanja ${excess}, plus veći od brojeva ${miss} (vrste) i ${rep} (zamene). Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { text }) {
      const m = top(text), all = longRuns(text).slice(0, f.inn);
      if (f.short) return [...m, ...counters(110, [["vrsta nedostaje", f.miss, "compare"], ["do 6 nedostaje", f.short, "compare"], ["odgovor: veći broj", f.answer, "found"]])];
      [0, 1, 2].forEach((k) => {
        const x = 16 + k * 246, mine = all.filter((r) => r.len % 3 === k);
        m.push(label("bl" + k, x, 98, `ostatak ${k}: prva ušteda za ${k + 1}`), mark.cell("b" + k, x, 108, 234, 118, "", { state: f.kanta === k ? "active" : "idle" }));
        mine.forEach((r, i) => m.push(mark.cell("r" + r.id, x + 9 + (i % 4) * 55, 118 + Math.floor(i / 4) * 34, 51, 28, `${r.sign}×${r.len}`, { size: 14, state: r.id === f.hot ? "active" : "seen" })));
        if (f.left != null && text.length > 20 && (f.kanta >= k || f.done)) m.push(label("bs" + k, x + 9, 216, `ušteđeno zamena: ${f.cut[k]}`));
      });
      return [...m, ...counters(262, [["vrsta nedostaje", f.miss], ["viška još", f.left, f.left ? "compare" : "seen"], ["zamena zbog nizova", f.rep, f.hot != null || f.kanta != null ? "active" : "idle"], ["odgovor", f.done ? f.answer : null, "found"]]),
        center("e", 356, f.done ? `${Math.max(0, text.length - 20)} + veći od (${f.miss}, ${f.rep}) = ${f.answer}` : "brisanja + veći od (vrste, zamene)", 17)];
    },
    article: [
      ["Ideja", `
        <p>Gomila iz prethodnog rešenja uvek radi isto: prvo potroši sve nizove sa ostatkom 0, pa sa ostatkom 1, pa ostalo. Taj redosled se zna unapred, pa nema šta da se bira. Dovoljno je znati koliko nizova ima svaki ostatak.</p>`],
      ["Zašto je raspodela tačna", `
        <p>Prva ušteda u nizu košta ostatak + 1 brisanje, a svaka sledeća 3. Uštede po ceni 1 ima tačno koliko i nizova sa ostatkom 0, po ceni 2 koliko i nizova sa ostatkom 1. Sve ostale koštaju 3, bez obzira iz kog su niza. Kupuje se od najjeftinije, i to je najviše što višak može da da; dokaz je u prethodnom rešenju.</p>
        <p>Na početnom primeru višak je 3. Jedno brisanje u ${code("bbb")} i dva u ${code("1111")} skinu dve zamene, pa ostane samo ona u ${code("aaaaa")}: 3 + 1 = 4. Da su sva tri otišla u najduži niz, ostale bi dve zamene, i odgovor bi bio 5.</p>`],
      ["Zašto ne može sa manje poteza", `
        <ul><li><b>Preko 20:</b> brisanja mora da bude bar koliko je višak. Svako ubacivanje traži još jedno brisanje, dakle dva poteza za ono što zamena uradi jednim. Svako brisanje preko viška skida najviše jednu zamenu, pa ne donosi ništa.</li>
        <li><b>Od 6 do 20:</b> brisanje i zamena koštaju isto, a zamena niz skrati više i još donosi vrstu. Ubacivanje niz skrati manje nego zamena.</li>
        <li><b>Zamene i vrste:</b> svaka zamena donosi najviše jednu vrstu i skida najviše jednu trojku, pa ih je potrebno bar koliko i veći od ta dva broja. Toliko je i dovoljno, jer se u nizu menja znak čija vrsta i dalje postoji pored njega.</li></ul>`],
      ["Zašto je kratka lozinka jednostavna", `
        <p>U lozinki od najviše pet znakova dug niz može da bude samo jedan. Prvo ubacivanje ga prekine. Jedini izuzetak je pet istih znakova: posle ${code("aaBaaa")} ostaju tri ista. Ali tada nedostaju bar dve vrste, pa sledi još jedna zamena, i ona prekida ostatak. Zato se nizovi ovde ni ne gledaju.</p>`],
      ["Zamka: više brisanja nego ušteda", `
        <p>Lozinka od 50 znakova bez dugih nizova ima 30 brisanja, a nijednu zamenu da uštedi. Obično oduzimanje bi otišlo ispod nule, a <code>usize</code> to ne ume da zapiše: u razvojnoj verziji program stane, a u objavljenoj dobije ogroman broj. <code>saturating_sub</code> staje na nuli.</p>`],
      ["Složenost i detalji u Rustu", `
        <p><b>Vreme, O(n)</b>: tri provere vrsta i jedan prolaz kroz nizove. <b>Memorija, O(1)</b>: tri brojača.</p>
        <ul><li>${concept("chunk-by", "chunk_by")} daje isečke lozinke, pa se ništa ne kopira.</li>
        <li>Prva dva oduzimanja ne mogu ispod nule: svaki niz u kanti 0 ili 1 ima bar jednu zamenu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 420, title: "Strong Password Checker", difficulty: "Teško", url: "https://leetcode.com/problems/strong-password-checker/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: program lozinku samo proverava i ispisuje koje pravilo nije ispunjeno, a najmanji broj poteza do ispravne nikome ne treba; razlika između dva teksta je na kartici slican-tekst",
      summary: "Najmanji broj ubacivanja, brisanja i zamena do lozinke koja ispunjava sva pravila.",
      topics: ["Greedy", "Modular arithmetic", "Strings"],
      techniques: ["Breadth-first search", "Canonical form", "Counting", "Greedy", "Grouping consecutive runs"],
      structures: ["BinaryHeap", "HashSet", "String", "Vec"],
      rust: ["any and all", "BinaryHeap", "chunk_by", "is_ascii_alphanumeric", "let else", "retain", "Reverse"],
    },
    input: {
      fields: [{ id: "text", label: "lozinka", size: 32 }],
      presets: [
        { label: "Zamka: ne iz najdužeg", values: { text: "aaaaa1111bbbxyzxyzxyzxy" } },
        { label: "LeetCode 1", values: { text: "a" } },
        { label: "LeetCode 2", values: { text: "aA1" } },
        { label: "LeetCode 3: već jaka", values: { text: "1337C0d3" } },
        { label: "Prazna", values: { text: "" } },
        { label: "Pet istih", values: { text: "aaaaa" } },
        { label: "Tačno 20 istih", values: { text: "aaaaaaaaaaaaaaaaaaaa" } },
        { label: "Višak bez dugih nizova", values: { text: "aB3aB3aB3aB3aB3aB3aB3aB3a" } },
      ],
      parse(q) {
        const text = q.text.trim();
        if (text.length > MAX_N) throw new Error(`lozinka: za prikaz najviše ${MAX_N} znakova.`);
        if (!/^[A-Za-z0-9.!]*$/.test(text)) throw new Error("lozinka: dozvoljena su slova engleske abecede, cifre, tačka i uzvičnik.");
        return { text };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), n = pick(MAX_N + 1), top = 1 + pick(9), abc = ["a", "aB", "ab1", "aB1.", "aBcD12.!"][pick(5)];
        let text = "";
        while (text.length < n) text += abc[pick(abc.length)].repeat(Math.min(n - text.length, 1 + pick(top)));
        return { text };
      },
      /** Nezavisno od računa u scenama: lozinka se stvarno popravi, i to sa tačno toliko poteza. */
      valid({ text }, ans) { const { text: end, done } = repair(text); return strong(end) && done === ans; },
    },
    scenes: [task, bfs, heap, rests],
    compare: {
      nLabel: "dužina lozinke",
      layouts: [["runs", "nizovi od 1 do 9 istih"], ["mixed", "nasumični znakovi"], ["same", "jedan isti znak"]],
      race: [5, 10, 20, 30, 40, 50],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiju lozinku, a u vreme ulazi i pravljenje njene kopije, jednako za sva rešenja.",
      verdictTitle: "Izabrano: brojanje ostataka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { runs: "nizovi do 9 istih", mixed: "nasumični znakovi", same: "jedan isti znak" }, names = { state_search: "pretraga stanja", run_heap: "red iz gomile" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.remainders * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.remainders)}`)));
        const top = at("runs", 50), mid = at("runs", 20), rnd = at("mixed", 50), one = at("same", 50);
        return `<p>O(n) vremena i O(1) memorije. Za 50 znakova sa mnogo dugih nizova traje ${t(top.remainders)}.</p>
        <ul><li><b>Zašto ne gomila:</b> isti ulaz traje ${t(top.run_heap)}, ${x(top.run_heap, top.remainders)} puta duže, jer se gomila menja pri brisanju, a brisanja je tada 30. Kad je znak svuda isti, u gomili je samo jedan niz, i razlika je ${x(one.run_heap, one.remainders)} puta.</li>
        <li><b>Zašto ne pretraga stanja:</b> ${t(top.state_search)} za 50 znakova, a ${t(mid.state_search)} već za 20. Radi za sve što zadatak dozvoljava, ali vreme skače sa brojem različitih nizova. Vredna je kao provera.</li>
        <li><b>Kad je svejedno:</b> lozinka od nasumičnih znakova skoro nikad nema dug niz. Tada je gomila prazna, i za 50 znakova je ${t(rnd.run_heap)} prema ${t(rnd.remainders)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "u ovom merenju ni na jednoj veličini za više od 3 %."} Za najviše 5 znakova gomila i brojanje rade potpuno isto, jer se vraćaju pre prvog niza.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje pretpostavlja", `
          <table><thead><tr><th>rešenje</th><th>odakle se briše</th><th>šta mora da se dokaže</th></tr></thead><tbody>
          <tr><td>pretraga stanja</td><td>probaju se svi nizovi</td><td>samo da su dužine i vrste dovoljan opis</td></tr>
          <tr><td>red iz gomile</td><td>najmanji ostatak, jedno po jedno</td><td>da je najbliža ušteda uvek dobar izbor</td></tr>
          <tr><td>brojanje ostataka</td><td>isto, ali odjednom</td><td>još i da se redosled zna unapred</td></tr></tbody></table>`],
        ["Kako je provereno", `
          <p>Kod ovog zadatka se lako napiše formula koja radi na primerima, a greši na retkom ulazu. Zato testovi imaju dva merila koja ne znaju ništa o ostacima.</p>
          <ul><li>Pretraga nad samim tekstovima, od svih jakih lozinki unazad. Pokriva svaki tekst do osam znakova nad četiri znaka, dakle slučajeve kratke i dozvoljene dužine.</li>
          <li>Tabela najmanje cene pretvaranja u bilo koju jaku lozinku, po istom principu kao ${concept("rastojanje-izmene", "Edit distance")}. Pokriva sve dužine od 0 do 50, pa i brisanje viška.</li></ul>`],
        ["Isti oblik na drugom mestu", `
          <p>Izvan lozinki ostaje korisna slika: nešto se plaća u paketima po tri, a na raspolaganju je ograničen broj sitnih umanjenja. Najviše vredi umanjiti tamo gde je paket tek započet. Isto pravilo važi za svaku veličinu paketa, i uvek je ključ ostatak pri deljenju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela po znakovima</b>, ona iz testova. Tačna je bez ijednog dokaza i polinomske je složenosti, ali pamti dužinu, vrste, poslednji znak i da li je ponovljen, pa je mnogo duža od rešenja koje proverava.</li>
          <li><b>Pretraga nad samim lozinkama.</b> Sa 64 moguća znaka na svakom mestu radi samo za ulaz kome fali poneki potez.</li>
          <li><b>Tri prolaza kroz spisak nizova</b>, po jedan za svaki ostatak, uz skraćivanje na licu mesta. Ista raspodela kao u izabranom rešenju, samo se umesto brojača menja niz dužina.</li></ul>`],
      ],
    },
  });
})();
