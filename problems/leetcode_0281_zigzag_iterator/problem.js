// Zigzag Iterator: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const listsOf = (n) => `${n} ${plural(n, "niz", "niza", "nizova")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const show = (v) => String(v).replace("-", "−");
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const MAX_K = 6, MAX_C = 6, MAX_N = 12;

  // ---------- račun ----------
  /** Traženi redosled: prvo svi sa mesta 0, pa svi sa mesta 1, i tako dalje. r je niz, c mesto u njemu. */
  const cellsOf = (lists) => { const out = []; for (let c = 0; c < MAX_C; c++) lists.forEach((l, r) => { if (c < l.length) out.push({ r, c, v: l[c] }); }); return out; };
  const answerOf = (lists, k) => cellsOf(lists).slice(0, k).map((x) => x.v);

  // ---------- crtanje ----------
  const X0 = 76, CW = 44, RH = 38, TOP = 30, SIDE = 420, STRIP = 50, HEIGHT = 384, OUT = 320;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Nizovi iz ulaza, svaki u svom redu. look(r, c) je stanje polja. */
  const grid = (lists, look) => lists.flatMap((l, r) => [label("rl" + r, 20, TOP + r * RH + 20, `niz ${r}`, { size: 13 }),
    ...(l.length ? l.map((v, c) => mark.cell(`g${r}_${c}`, X0 + c * CW, TOP + r * RH, CW - 4, 30, show(v), { size: String(v).length > 3 ? 13 : 16, state: look(r, c) })) : [mark.cell(`e${r}`, X0, TOP + r * RH, 84, 30, "prazan", { size: 13, state: "ghost" })])]);
  const call = (f) => (f.call ? [mark.text("call", SIDE, 44, f.call, { size: 15, cls: "strong" }), mark.text("ret", SIDE, 68, f.ret != null ? `→ ${show(f.ret)}` : "…", { size: 15 })] : []);
  /** Vraćeni brojevi, a ispod svakog posao tog poziva. `slots` drži red na istom mestu dok raste. */
  function given(f, work) {
    const left = (W - f.slots * STRIP + 4) / 2;
    return [label("ol", W / 2, OUT - 10, `vraćeno; ispod je posao tog poziva: ${work}`, { anchor: "middle" }),
      mark.cell("o_new", left, OUT, 46, 34, "new", { size: 14, sub: f.work[0], state: f.call?.startsWith("new") ? "active" : "idle" }),
      ...f.out.map((v, i) => mark.cell("o" + i, left + (i + 1) * STRIP, OUT, 46, 34, show(v), { size: 15, sub: f.work[i + 1], state: f.done ? "found" : i === f.out.length - 1 && f.call === "next()" ? "active" : "seen" }))];
  }
  const box = (key, x, y, w, name, v, state = "idle") => [label(key + "_n", x, y - 8, name, { size: 13 }), mark.cell(key, x, y, w, 30, v, { size: 15, state })];
  /** Nizovi redom kojim dolaze na red, po dva u redu slike. Isti niz ima isti key, pa se vidi kako putuje. */
  const line = (y, name, ids, left, state) => [label("ln", SIDE, y - 8, ids.length ? name : `${name}: prazno`, { size: 13 }),
    ...ids.map((id, i) => mark.cell("q" + id, SIDE + (i % 2) * 150, y + Math.floor(i / 2) * 32, 142, 26, left[id] ? `niz ${id}, još ${left[id]}` : `niz ${id}, potrošen`, { size: 13, state: state(id, i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan pa jedan, dok se neko ne potroši", height: HEIGHT,
    lead: "Data su dva niza. <code>next()</code> vraća brojeve naizmenično, po jedan iz svakog, a <code>has_next()</code> kaže da li ih još ima. Kad se jedan niz potroši, drugi nastavlja sam. Dodatno pitanje: šta ako nizova nema dva, nego k?",
    frames({ lists, k }) {
      const cells = cellsOf(lists), n = cells.length, K = lists.length, f = [], longest = Math.max(...lists.map((l) => l.length));
      f.push({ say: `Ovde ${plural(K, "je", "su", "je")} ${listsOf(K)}, sa ukupno ${numbers(n)}. ${K === 2 ? "Tako glasi osnovni zadatak." : "Osnovni zadatak ima dva niza; ovo je oblik iz dodatnog pitanja."} Dužine ne moraju da budu iste, a niz sme da bude i prazan.` });
      for (let c = 0; c < longest; c++) {
        const here = cells.filter((x) => x.c === c), miss = lists.map((l, r) => (c < l.length ? -1 : r)).filter((r) => r >= 0), upto = cells.filter((x) => x.c <= c).length;
        f.push({ col: c, upto, say: `${c === 0 ? "<b>Krug je jedna kolona na slici.</b> U prvom krugu svaki niz da svoj prvi broj" : `Krug ${c + 1}`}: ${join(here.map((x) => show(x.v)))}. ${miss.length ? `Bez broja ${miss.length === 1 ? `je niz ${miss[0]}` : `su nizovi ${join(miss)}`}, i red ide dalje bez čekanja.` : c === 0 ? "Ovaj krug je pun." : "I ovaj krug je pun."}` });
      }
      const last = lists.filter((l) => l.length === longest).length;
      f.push({ done: true, answer: answerOf(lists, k), say: `${k ? `Posle ${k} ${plural(k, "poziva", "poziva", "poziva")} ${code("next()")} vraćeno je <b>${answerOf(lists, k).map(show).join(", ")}</b>` : "Nijedan broj nije tražen"}, a ${code("has_next()")} je ${code(String(k < n))}. ${last === 1 && K > 1 && k === n ? "Na kraju je ostao samo najduži niz, i tu se rešenja najviše razlikuju: ko i dalje obilazi potrošene, radi uzalud." : "Između dva poziva mora da se zna ko je na redu i dokle se u kom nizu stiglo."}` });
      return f;
    },
    draw(f, { lists, k }) {
      const cells = cellsOf(lists), at = (r, c) => cells.findIndex((x) => x.r === r && x.c === c);
      const m = grid(lists, (r, c) => (f.done ? (at(r, c) < k ? "found" : "idle") : f.col == null ? "idle" : c === f.col ? "active" : c < f.col ? "seen" : "idle"));
      if (f.col != null) m.push(mark.text("col", SIDE, 50, `krug ${f.col + 1}: mesto ${f.col}`, { size: 15, cls: "strong" }), mark.text("cnt", SIDE, 78, `ukupno: ${numbers(f.upto)}`, { size: 15 }));
      if (f.done) m.push(mark.text("col", SIDE, 50, `has_next() → ${k < cells.length}`, { size: 15, cls: "strong" }));
      const out = f.done ? cells.slice(0, k) : cells.slice(0, f.upto ?? 0);
      if (out.length) { const left = (W - cells.length * STRIP + 4) / 2; m.push(label("ol", W / 2, OUT - 10, f.done ? "vraćeno" : "traženi redosled", { anchor: "middle" }), ...out.map((x, i) => mark.cell("o" + i, left + i * STRIP, OUT, 46, 34, show(x.v), { size: 15, state: f.done ? "found" : x.c === f.col ? "active" : "seen" }))); }
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("ZigzagIterator")} sa tri funkcije: ${code("new(v1, v2)")} dobije nizove, ${code("next()")} vrati sledeći broj, a ${code("has_next()")} kaže da li ga ima.</p>
        <pre>v1 = [1, 2], v2 = [3, 4, 5, 6]   ->  1, 3, 2, 4, 5, 6
v1 = [1],    v2 = []             ->  1
v1 = [],     v2 = [1]            ->  1</pre>
        <p>Uz dodatno pitanje stoji primer sa tri niza: [1, 2, 3], [4, 5, 6, 7] i [8, 9] daju 1, 4, 8, 2, 5, 9, 3, 6, 7. Reč „cikcak“ tada više ne opisuje kretanje. Tačnije je reći <b>ukrug</b>: posle poslednjeg niza na redu je opet prvi.</p>`],
      ["Ključno zapažanje", `
        <p>Kad se nizovi napišu jedan ispod drugog, traženi redosled je čitanje <b>po kolonama</b>, odozgo nadole. ${problem("0251", "flatten_2d_vector", "", "Flatten 2D Vector")} čita iste podatke po redovima. Razlika deluje sitno, ali tamo je potrošen red gotov zauvek, a ovde se kraći nizovi sreću u svakom sledećem krugu, sve dok ih neko ne izbaci.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki od dva niza ima od 0 do 1.000 brojeva, a zajedno imaju bar jedan.</li>
        <li>Brojevi su bilo koji ${code("i32")}, pa nijedan ne može da služi kao znak za kraj.</li>
        <li>${code("next()")} se zove samo kad sledeći broj postoji.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Prazan prvi niz.</b> Red mora da se popravi još u konstruktoru, a ne tek posle prvog broja.</li>
        <li><b>Kad se niz potroši, red se ne gubi.</b> Ko izbaci potrošen niz pa pomeri red za jedan, preskoči onog koji je došao na njegovo mesto.</li>
        <li><b>Broj koji se zove „na redu je drugi“.</b> Rešenje sa jednim ${code("bool")} radi za dva niza, a dodatno pitanje traži da se napiše iznova.</li>
        <li><b>${code("has_next()")} po parnosti ili po dužini kraćeg.</b> Brojeva ima i kad je jedan niz odavno prazan.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>${concept("kruzni-raspored", "Kružni raspored")} je način da se posao pravedno podeli: štampač uzima po jednu stranu od svakog korisnika, server po jedan zahtev od svakog klijenta. Onaj ko je poslao hiljadu zahteva tako ne blokira onog ko je poslao jedan.</p>`],
    ],
  };

  // ---------- 1. sve unapred ----------
  const all = {
    id: "unapred", tab: "1. Sve unapred", name: "Sve unapred", file: "all_first", technique: ["Auxiliary array"], title: "Složi ceo redosled, pa samo čitaj", height: HEIGHT,
    time: "O(k · n)", space: "O(n)",
    lead: "Konstruktor prođe kolone jednu po jednu i upiše sve brojeve u jedan niz. Posle toga više nema ni nizova ni reda: <code>next()</code> čita sledeće mesto.",
    pro: "Najkraće i najlakše za proveru; radi za bilo koliko nizova", con: "Uradi sav posao unapred, i pri tom u svakom krugu zagleda i potrošene nizove",
    why: [["Prednost", "Dve petlje, i nema stanja o kom treba misliti."], ["Mana", "Jedan dugačak niz među mnogo kratkih košta k · L pogleda, a brojeva ima mnogo manje."]],
    frames({ lists, k }) {
      const f = [], cells = cellsOf(lists), n = cells.length, K = lists.length, out = [], work = [0], longest = Math.max(...lists.map((l) => l.length));
      const PUT = "values.extend(list.get(round));";
      let filled = 0;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, filled, taken: out.length, ...o });
      snap({ call: "new(lists)", hl: ["let rounds = lists.iter().map(Vec::len).max().unwrap_or(0);", "let mut values = Vec::with_capacity(total);"], say: `Krugova ima koliko i najduži niz ima brojeva: ${longest}. Mesta se odmah zauzme za svih ${n}.` });
      for (let c = 0; c < longest; c++) {
        const here = cells.filter((x) => x.c === c); filled += here.length; work[0] += K;
        snap({ call: "new(lists)", col: c, hl: ["for round in 0..rounds {", PUT], say: `Krug ${c + 1}: ${code(`get(${c})`)} se pozove na ${K === 1 ? "jedinom nizu" : plural(K, `svakom od ${K} niza`, `sva ${K} niza`, `svih ${K} nizova`)}, a broj ${here.length === 1 ? `ima samo niz ${here[0].r}` : `${plural(here.length, "daje", "daju", "daje")} njih ${here.length}`}. ${here.length < K && c > 0 ? "Potrošeni se i dalje pitaju." : here.length < K ? `Za prazan niz ${code("get")} vrati ${code("None")}, a ${code("extend")} tada ne doda ništa.` : ""}` });
      }
      for (let i = 0; i < k; i++) { out.push(cells[i].v); work.push(0); snap({ call: "next()", ret: cells[i].v, read: i, hl: ["let value = self.values[self.next];", "self.next += 1;"], say: i === 0 ? `Prvi ${code("next()")} pročita mesto 0. Ko je na redu se više ne pita, jer je redosled već zapisan.` : `Mesto ${i}: ${show(cells[i].v)}.` }); }
      snap({ call: "has_next()", ret: String(k < n), hl: ["self.next < self.values.len()"], say: `Pročitano je ${k} od ${n}, dakle ${code(String(k < n))}.` });
      snap({ done: true, answer: [...out], hl: ["ZigzagIterator { values, next: 0 }"], say: `Pogleda u nizove je bilo ${work[0]}, a brojeva ima ${n}. ${work[0] > n ? `Uzaludnih je ${work[0] - n}: toliko puta je pitan niz koji nema šta da da.` : "Ovde su svi nizovi iste dužine, pa uzaludnih nema."}${k < n ? " A i ono što nije traženo je već složeno." : ""}` });
      return f;
    },
    draw(f, { lists }) {
      const vals = cellsOf(lists);
      return [...grid(lists, (r, c) => (f.done || f.col == null && f.filled ? "dim" : c === f.col ? "active" : f.col != null && c < f.col ? "dim" : "idle")), ...call(f),
        label("vl", SIDE, 108, f.filled ? `values: ${numbers(f.filled)}` : "values: prazno"), ...vals.slice(0, f.filled).map((x, i) => mark.cell("v" + i, SIDE + (i % 6) * 48, 118 + Math.floor(i / 6) * 36, 44, 30, show(x.v), { size: 15, state: i === f.read ? "active" : i < f.taken ? "seen" : "idle" })),
        ...given(f, "pogleda u nizove")];
    },
    article: [
      ["Ideja", `<p>Redosled zavisi samo od dužina, a one su poznate čim nizovi stignu. Zato sve može da se složi odmah, u ${concept("pomocni-niz", "pomoćni niz")}. Spoljna petlja ide po mestima, unutrašnja po nizovima, i to je tačno čitanje po kolonama.</p>`],
      ["Zašto je tačno", `<p>Broj sa mesta c u nizu r dolazi na red u krugu c, posle svih nizova sa manjim r. Dve petlje nabrajaju parove (c, r) baš tim redom, a ${code("get")} propusti samo one koji postoje. Svaki broj se zato upiše tačno jednom.</p>`],
      ["Složenost", `<p><b>Vreme</b>: k pogleda po krugu, a krugova ima L, koliko brojeva ima najduži niz. To je k · L, dakle najviše O(k · n). Za dva niza je to 2 · L, najviše dvostruko više od broja brojeva, i ne vidi se. Ali 5.000 nizova od po jednog broja i jedan od 5.000 daju 25 miliona pogleda za 10.000 brojeva.</p><p><b>Memorija, O(n)</b>: za najveći ulaz iz zadatka, 2.000 brojeva, to je 8 KB pored samog ulaza.</p>`],
      ["Kada je ovo dobar izbor", `<p>Kad se brojevi sigurno uzimaju svi, i kad ih treba proći više puta. Nije dobar kad nizovi nisu stvarno nizovi nego izvori koji još stižu: tada nema šta da se složi unapred.</p>`],
      ["Zamka", `<p>Ako se unutrašnja petlja prekine čim neki niz nema broj, izgubi se sve iza njega. Prazno mesto se preskače, a petlja ide do kraja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("get", "get")} vraća ${code("Option<&i32>")}, a ${concept("extend", "extend")} prima sve što može da se obiđe, pa i ${code("Option")}. Zajedno zamenjuju ceo ${code("if")}.</li>
        <li>${concept("with-capacity", "with_capacity")} zauzme tačno potrebno mesto, pa se niz usput ne premešta.</li></ul>`],
    ],
  };

  // ---------- 2. krug i niz ----------
  const cursor = {
    id: "dva_broja", tab: "2. Krug i niz", name: "Krug i niz na redu", file: "cursor", technique: ["Simulation"], title: "Pamti samo kolonu i red", height: HEIGHT,
    time: "O(k · n)", space: "O(1)",
    lead: "Ništa se ne prepisuje. Pamte se dva broja: u kom smo krugu i koji je niz na redu. Posle svakog broja red se pomera, preko svih koji u ovom krugu nemaju ništa.",
    pro: "Ne zauzima nikakvu dodatnu memoriju, i ne radi ništa pre nego što zatreba", con: "Potrošene nizove preskače iznova u svakom krugu",
    why: [["Prednost", "O(1) memorije, i za sasvim kratke nizove najbrže u merenju."], ["Mana", "Kad ostane samo jedan od k nizova, svaki broj košta k koraka."]],
    frames({ lists, k }) {
      const f = [], K = lists.length, n = cellsOf(lists).length, out = [], work = [0]; let turn = 0, round = 0, left = n, told = false;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, turn, round, left, ...o });
      const pass = () => { if (++turn === K) { turn = 0; round++; } };
      const skip = () => { const gone = []; while (left > 0 && round >= lists[turn].length) { gone.push(turn); pass(); } work[work.length - 1] += gone.length; return gone; };
      const where = () => `niz ${turn}, mesto ${round}`;
      snap({ call: "new(lists)", hl: ["let left = lists.iter().map(Vec::len).sum();"], say: `Prebroje se svi brojevi: ${left}. Taj brojač zna kad je kraj, i bez njega bi preskakanje na kraju išlo ukrug zauvek. Kreće se od niza 0, mesto 0.` });
      { const gone = skip(); if (gone.length) snap({ call: "new(lists)", hop: true, hl: ["iterator.skip_finished();"], say: `Na samom početku ${gone.length === 1 ? `je prazan niz ${gone[0]}` : `su prazni nizovi ${join(gone)}`}. Red se popravi odmah, pre prvog poziva: ${where()}.` }); }
      for (let i = 0; i < k; i++) {
        const v = lists[turn][round], r = turn, was = round; out.push(v); work.push(0); left--; pass(); const wrapped = round > was, gone = skip();
        const again = gone.filter((g) => lists[g].length <= was);
        const tail = !left ? "To je bio poslednji, pa se dalje ne traži." : gone.length ? `${gone.length === 1 ? `Niz ${gone[0]} nema broj na svom mestu` : `Nizovi ${join(gone)} nemaju broj na svom mestu`}, pa se ${gone.length === 1 ? "preskače" : "preskaču"}${!told ? ". To je jedno poređenje po nizu, ali se plaća <b>u svakom krugu ponovo</b>" : again.length ? ", ne prvi put" : ""}. Na redu je ${where()}.` : wrapped ? `Posle poslednjeg niza počinje krug ${round + 1}: ${where()}.` : `Na redu je ${where()}.`;
        if (gone.length) told = true;
        snap({ call: "next()", ret: v, from: { r, c: was }, hl: ["let value = self.lists[self.turn][self.round];", ...(gone.length ? ["while self.left > 0 && self.round >= self.lists[self.turn].len() {"] : ["self.turn += 1;"])], say: `${i === 0 ? `${code("next()")} uzme broj na kom stoji, ${show(v)}, i preda red dalje.` : `Vraća se ${show(v)}.`} ${tail}` });
      }
      snap({ call: "has_next()", ret: String(left > 0), hl: ["pub fn has_next(&self) -> bool {"], say: left ? `Ostalo je još ${left}, dakle ${code("true")}. Brojač odgovara bez gledanja u nizove.` : `Brojač je na nuli, dakle ${code("false")}.` });
      const total = work.reduce((a, b) => a + b, 0);
      snap({ done: true, answer: [...out], hl: ["fn skip_finished(&mut self) {"], say: `Preskakanja je bilo ukupno ${total}, za ${numbers(k)}. ${total ? `Na ovako malom ulazu je to ništa. Ali da je najduži niz deset puta duži, i preskakanja bi bilo oko deset puta više, a potrošenih nizova isto.` : "Dok su svi nizovi jednako dugački, nema šta da se preskače."}` });
      return f;
    },
    draw(f, { lists }) {
      const here = f.left > 0, taken = (r, c) => c < f.round || (c === f.round && r < f.turn);
      return [...grid(lists, (r, c) => (f.from && r === f.from.r && c === f.from.c ? "active" : here && !f.done && r === f.turn && c === f.round ? "compare" : !here || taken(r, c) ? (f.done ? "found" : "seen") : "idle")), ...call(f),
        ...box("turn", SIDE, 112, 80, "turn", f.turn, f.hop ? "active" : "idle"), ...box("round", SIDE + 100, 112, 80, "round", f.round), ...box("left", SIDE + 200, 112, 80, "left", f.left),
        label("means", SIDE, 174, !here ? "sve je vraćeno" : lists[f.turn].length > f.round ? `sledeći je ${show(lists[f.turn][f.round])}: niz ${f.turn}, mesto ${f.round}` : `niz ${f.turn} ovde nema broj`), ...given(f, "koliko je nizova preskočio")];
    },
    article: [
      ["Ideja", `<p>Dve petlje iz prethodnog rešenja imaju dve promenljive. Ako one postanu polja strukture, petlja može da stane posle svakog broja i da kasnije nastavi. Isti potez je u zadatku ${problem("0251", "flatten_2d_vector", "dva_indeksa", "Flatten 2D Vector")}, samo su uloge kolone i reda zamenjene.</p>`],
      ["Pravilo koje se čuva", `<p>Između dva poziva važi: ili je ${code("left")} nula, ili je ${code("lists[turn][round]")} sledeći broj. Konstruktor i ${code("next()")} to pravilo popravljaju čim ga pokvare, pa ${code("has_next()")} ništa ne traži.</p>`],
      ["Zašto se preskakanje završava", `<p>Dok je ${code("left")} veće od nule, negde postoji broj koji nije vraćen. Svi brojevi pre tekućeg položaja su vraćeni, pa je taj negde ispred, i petlja mora da ga sretne. Kad je ${code("left")} nula, takvog nema, i petlja ne sme ni da počne.</p>`],
      ["Složenost", `<p><b>Vreme</b>: jedan ${code("next()")} preskoči najviše k nizova, a ukupno ima najviše k · L prelazaka. Za dva niza je to najviše jedno preskakanje po broju. Za mnogo kratkih i jedan dugačak je O(k · n), isto kao kod slaganja unapred. <b>Memorija, O(1)</b>: tri broja.</p>`],
      ["Zamke", `
        <ul><li><b>Provera kraja preko ${code("round")}.</b> Može i da se pamti najveća dužina, ali tada ${code("has_next()")} mora da zna da li iza tekućeg mesta u toj koloni ima još nekog. Brojač preostalih je prostiji.</li>
        <li><b>Prazan spisak nizova.</b> ${code("lists[turn]")} bi izašlo iz niza. Uslov ${code("left > 0")} stoji prvi, pa se do toga ne stigne.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum()")} zna tip rezultata po polju ${code("left: usize")}, u koje ide. Vidi ${concept("sum-i-product", "sum")}.</li>
        <li>Nizovi se ne troše, pa potrošeni zauzimaju memoriju do kraja. Preostala dva rešenja ih oslobađaju usput.</li></ul>`],
    ],
  };

  // ---------- 3. red ----------
  const queue = {
    id: "red", tab: "3. Red nizova", name: "Red nizova", file: "queue", technique: ["Round robin"], title: "Uzmi jedan, pa na kraj reda", height: HEIGHT,
    time: "O(n)", space: "O(k)",
    lead: "Nizovi stoje u redu kao ljudi pred šalterom. Prvi da jedan broj i ode na kraj reda. Ko više nema šta da da, ne vraća se, pa ga niko više ne sreće.",
    pro: "Svaki <code>next()</code> je O(1), ma koliko nizova bilo, i nema nijednog brojača", con: "Svaki broj seli po jedan niz sa čela na kraj; to je sporije od pomeranja jednog broja",
    why: [["Prednost", "Pravilo iz zadatka je prepisano skoro doslovno, i odmah važi za k nizova."], ["Mana", "Premeštanje se plaća i kad su nizovi samo dva."]],
    frames({ lists, k }) {
      const f = [], cells = cellsOf(lists), n = cells.length, left = lists.map((l) => l.length), out = [], work = [0]; let wait = lists.map((_, r) => r).filter((r) => left[r]), gone = 0;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, wait: [...wait], left: [...left], ...o });
      const empty = lists.map((_, r) => r).filter((r) => !left[r]);
      const first = wait; wait = [];
      snap({ call: "new(lists)", hl: [".map(Vec::into_iter)"], say: "Od svakog niza se napravi iterator koji sam pamti dokle je stigao. Red je još prazan." });
      wait = first; work[0] = wait.length;
      snap({ call: "new(lists)", hl: [".filter(|list| list.len() > 0)"], say: `U red ${plural(wait.length, "ulazi", "ulaze", "ulazi")} ${listsOf(wait.length)}, redom kojim su dati. ${empty.length ? `${empty.length === 1 ? `Niz ${empty[0]} je prazan i ne ulazi` : `Nizovi ${join(empty)} su prazni i ne ulaze`}. ` : ""}Pravilo je: <b>ko je u redu, taj ima bar jedan broj.</b>` });
      for (let i = 0; i < k; i++) {
        const r = wait.shift(), v = lists[r][lists[r].length - left[r]]; left[r]--; out.push(v); work.push(1);
        if (left[r]) wait.push(r); else gone++;
        snap({ call: "next()", ret: v, at: r, hl: ["let mut list = self.waiting.pop_front().expect(\"ima još brojeva\");", ...(left[r] ? ["self.waiting.push_back(list);"] : ["if list.len() > 0 {"])], say: `${i === 0 ? "Sa čela se skida" : "Na čelu je"} niz ${r} i daje ${show(v)}. ${left[r] ? (wait.length === 1 ? "U redu nema nikog drugog, pa je odmah opet na čelu." : i === 0 ? "Ima još, pa staje na kraj. Svi ostali su se time pomerili za jedno mesto napred, a da ih niko nije dirao." : "Ima još, pa ide na kraj.") : gone === 1 ? "To mu je bio poslednji. <b>Ne vraća se u red</b>, i od sada ne košta ništa." : "I on je potrošen, pa izlazi iz reda."}` });
      }
      snap({ call: "has_next()", ret: String(wait.length > 0), hl: ["!self.waiting.is_empty()"], say: wait.length ? `Red nije prazan, a u njemu nema potrošenih. Dakle ${code("true")}.` : `Red je prazan, dakle ${code("false")}.` });
      snap({ done: true, answer: [...out], hl: ["waiting: VecDeque<IntoIter<i32>>,"], say: `Svaki poziv je dirao tačno jedan niz, bez obzira na to što ih je na početku bilo ${lists.length}. ${gone ? "Potrošeni su oslobođeni odmah, zajedno sa svojom memorijom." : "Nijedan ovde nije potrošen do kraja."} Ukupno je to O(n).` });
      return f;
    },
    draw(f, { lists }) {
      const got = (r) => lists[r].length - f.left[r];
      return [...grid(lists, (r, c) => (f.at === r && c === got(r) - 1 ? "active" : c < got(r) ? (f.done ? "found" : "seen") : "idle")), ...call(f),
        ...line(118, "waiting, čelo je gore levo", f.wait, f.left, (id, i) => (id === f.at ? "active" : i === 0 && !f.done ? "compare" : "idle")), ...given(f, "koliko je nizova dirao")];
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("kruzni-raspored", "kružni raspored")} u osnovnom obliku. ${concept("red", "Red")} čuva i ko učestvuje i kojim redosledom, pa nema ni brojača kruga ni broja niza. Kad se neko potroši, jednostavno ga više nema.</p>`],
      ["Zašto je tačno", `<p>Posle svakog punog kruga redosled u redu je isti kao na početku, samo bez potrošenih: svako je otišao na kraj istim redom kojim je bio na čelu. Zato krug c daje brojeve sa mesta c, redom po nizovima, a to je tačno ono što se traži.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno skidanje i najviše jedno dodavanje po broju. Od k zavisi samo konstruktor. <b>Memorija, O(k)</b>: po 32 bajta za svaki niz u redu, a sami brojevi se ne kopiraju.</p>`],
      ["Kad izvori nisu nizovi", `<p>Red ne zna šta je u njemu, pa isto radi i za iteratore nad fajlovima ili nad stranicama sa servera. Tada se dužina ne zna unapred, pa se iterator vrati u red i kad možda nema više ništa, a izbaci se tek kad vrati ${code("None")}. Alternativa je ${concept("peekable", "peekable")}, koji ume da pogleda unapred.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje potrošenog niza u red.</b> Tada ${code("has_next()")} kaže ${code("true")}, a broja nema.</li>
        <li><b>${code("Vec")} umesto ${code("VecDeque")}.</b> Skidanje sa početka običnog niza pomeri sve ostale, pa bi i ovo bilo O(k) po broju.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("into-iter", "into_iter")} daje iterator koji poseduje niz. ${code("IntoIter")} iz ${code("Vec")}-a zna tačno koliko mu je ostalo, i to je ${code("len()")}.</li>
        <li>${concept("vecdeque", "VecDeque")} skida sa čela bez pomeranja ostalih.</li>
        <li>Potrošen ${code("list")} se na kraju funkcije oslobodi sam, jer nije premešten u red.</li></ul>`],
    ],
  };

  // ---------- 4. krug po krug ----------
  const rounds = {
    id: "krugovi", tab: "4. Čišćenje posle kruga", name: "Čišćenje posle kruga", file: "rounds", best: true, technique: ["Round robin"], title: "Niko se ne seli, a potrošeni odlaze zajedno", height: HEIGHT,
    time: "O(n)", space: "O(k)",
    lead: "Pomera se samo broj onog ko je na redu, a nizovi stoje. Potrošen niz ostaje na mestu do kraja kruga, i tek tada se svi potrošeni izbace jednim prolazom.",
    pro: "Ukupno O(n) kao i red, a bez seljenja, pa je u merenju i brže od njega", con: "Poziv kojim se krug završava može da traje O(k); tek u proseku je O(1)",
    why: [["Zašto ovo", "Ista složenost kao red, a kraće vreme u merenju."], ["Ključ", "Čišćenje pregleda onoliko nizova koliko je brojeva taj krug upravo dao."]],
    frames({ lists, k }) {
      const f = [], n = cellsOf(lists).length, left = lists.map((l) => l.length), out = [], work = [0]; let live = lists.map((_, r) => r), turn = 0, spent = false, told = false, cleaned = 0, calm = false;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, live: [...live], left: [...left], turn, spent, ...o });
      snap({ call: "new(lists)", hl: ["lists: lists.collect(),"], say: `Svi nizovi ulaze u ${code("lists")}, i tu ostaju na svojim mestima. ${left.includes(0) ? "Zasad su tu i prazni." : ""}` });
      { const bad = live.filter((r) => !left[r]); work[0] = live.length; live = live.filter((r) => left[r]); snap({ call: "new(lists)", clean: true, hl: ["iterator.drop_spent();"], say: `Pre prvog kruga se izbaci sve što je prazno${bad.length ? `: ${bad.length === 1 ? `niz ${bad[0]}` : `nizovi ${join(bad)}`}` : ". Ovde takvih nema"}. Važi pravilo: <b>na početku kruga niko nije prazan</b>, pa svako sigurno daje jedan broj.` }); }
      for (let i = 0; i < k; i++) {
        const r = live[turn], v = lists[r][lists[r].length - left[r]]; left[r]--; out.push(v); work.push(0);
        if (!left[r]) spent = true;
        turn++;
        const end = turn === live.length;
        snap({ call: "next()", ret: v, at: r, hl: ["let value = list.next().expect(\"next samo kad ima još\");", left[r] ? "self.turn += 1;" : "self.spent = true;"], say: `Niz ${r} daje ${show(v)}. ${!left[r] ? (told ? "Potrošen je, i čeka kraj kruga." : `To mu je bio poslednji, ali se <b>ne izbacuje odmah</b>: ostali bi morali da se pomere. Samo se upiše ${code("spent")}.`) : i === 0 ? `Ima još, i ostaje gde jeste. Menja se samo ${code("turn")}.` : "Ima još."}${end ? (spent ? "" : " Time je krug gotov.") : ""}` });
        if (!left[r]) told = true;
        if (end) {
          if (spent) {
            const bad = live.filter((x) => !left[x]), seen = live.length; work[work.length - 1] = seen; cleaned += seen; live = live.filter((x) => left[x]); spent = false; turn = 0;
            snap({ call: "next()", ret: v, clean: true, hl: ["self.drop_spent();", "self.spent = false;"], say: `Kraj kruga, i neko je potrošen. Jedan prolaz kroz ${listsOf(seen)} izbaci ${bad.length === 1 ? `niz ${bad[0]}` : `nizove ${join(bad)}`}${live.length ? `, a ostali se primaknu, istim redom. Taj krug je i dao baš ${numbers(seen)}, pa je čišćenje već plaćeno.` : ". Nije ostao niko."}` });
          } else {
            turn = 0;
            snap({ call: "next()", ret: v, wrap: true, hl: ["if self.spent {", "self.turn = 0;"], say: `Kraj kruga, a niko se nije potrošio. ${calm ? "Red se vraća na početak." : `Zato čišćenja nema: provera je jedan ${code("bool")}. Red se vraća na početak spiska.`}` }); calm = true;
          }
        }
      }
      snap({ call: "has_next()", ret: String(live.length > 0), hl: ["!self.lists.is_empty()"], say: live.length ? `Spisak nije prazan, pa broja sigurno ima: ko je u ovom krugu na redu, ili ko je posle njega, još nije dao svoj. Dakle ${code("true")}.` : `Poslednje čišćenje je ispraznilo spisak, dakle ${code("false")}.` });
      snap({ done: true, answer: [...out], hl: ["self.lists.retain(|list| list.len() > 0);"], say: `Pri čišćenjima je pregledano ukupno ${listsOf(cleaned)}, a vraćenih brojeva je ${k}. ${cleaned === k && k ? "Više od toga ne može: krug koji pregleda m nizova je pre toga dao m brojeva." : "Prvi broj nikad ne može da pređe drugi: krug koji pregleda m nizova je pre toga dao m brojeva."} Zato je ukupno O(n).` });
      return f;
    },
    draw(f, { lists }) {
      const got = (r) => lists[r].length - f.left[r];
      return [...grid(lists, (r, c) => (f.at === r && c === got(r) - 1 ? "active" : c < got(r) ? (f.done ? "found" : "seen") : "idle")), ...call(f),
        ...box("turn", SIDE, 112, 80, "turn", f.turn, f.wrap || f.clean ? "active" : "idle"), ...box("spent", SIDE + 100, 112, 100, "spent", f.spent, f.spent ? "compare" : "idle"),
        ...line(176, "lists", f.live, f.left, (id, i) => (!f.left[id] ? "compare" : id === f.at ? "active" : i === f.turn && !f.done ? "found" : "idle")), ...given(f, "koliko je nizova pregledao pri čišćenju")];
    },
    article: [
      ["Ideja", `<p>Red iz prethodnog rešenja za svaki broj preseli jedan niz, a da se redosled na kraju kruga ne promeni. To seljenje može da se izostavi: dovoljan je broj ${code("turn")} koji ide preko nizova. Ostaje pitanje šta sa potrošenima, a odgovor je: ništa, do kraja kruga.</p>`],
      ["Zašto se ne izbacuje odmah", `<p>Izbacivanje iz sredine niza pomera sve iza njega. Kad u jednom krugu nestane hiljadu nizova, to je hiljadu pomeranja, svako do hiljadu mesta. Jedan prolaz na kraju kruga sve ih izbaci odjednom, i svakog preživelog pomeri najviše jednom. U merenju je oblik sa trenutnim izbacivanjem uzet kao dodatak, i brojke su u poređenju.</p>`],
      ["Zašto je tačno", `<p>Na početku kruga niko nije prazan. U krugu svaki niz bude na redu tačno jednom, pa se na praznog ne može naići: ko se potroši, na red bi došao tek u sledećem krugu, a do tada je izbačen. ${concept("retain", "retain")} čuva redosled, pa sledeći krug ide istim redom.</p>`],
      ["Zašto je ukupno O(n)", `<p>Čišćenje posle kruga pregleda m nizova, a taj krug je upravo vratio m brojeva. Zato svih čišćenja zajedno ima najviše n pregleda. Pojedinačan ${code("next()")} može da bude O(k), ali se to desi najviše jednom u k poziva. <b>Memorija, O(k)</b>: iterator za svaki niz.</p>`],
      ["Kada je red ipak bolji", `<p>Kad mora da bude kratak <b>svaki</b> poziv, a ne samo prosečan. Isto važi i kad novi učesnici stižu usput: u red se samo doda na kraj, a ovde bi trebalo odlučiti da li ulaze u tekući ili u sledeći krug.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje ${code("turn")} na nulu bez čišćenja.</b> Potrošen niz bi u sledećem krugu bio pitan za broj koji nema.</li>
        <li><b>Čišćenje usred kruga.</b> Promeni mesta nizova, pa ${code("turn")} pokazuje na pogrešnog.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Pozajmica ${code("list")} se poslednji put koristi u ${code("list.len()")}, pa posle nje sme da se menja ${code("self.spent")}.</li>
        <li>${code("retain")} oslobodi izbačene iteratore, a sa njima i memoriju njihovih nizova.</li>
        <li>Konstruktor koristi istu funkciju ${code("drop_spent")}, pa pravilo o praznima stoji na jednom mestu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 281, title: "Zigzag Iterator", difficulty: "Srednje", url: "https://leetcode.com/problems/zigzag-iterator/",
    meta: {
      date: "2026-12-22",
      card: "naizmenicno-opsluzivanje",
      summary: "Iterator koji naizmenično uzima po jedan broj iz dva niza, a uz dodatno pitanje iz k nizova ukrug.",
      topics: ["Array", "Interleaving", "Queue"],
      techniques: ["Auxiliary array", "Round robin", "Simulation"],
      structures: ["Vec", "VecDeque"],
      rust: ["extend", "get", "impl and methods", "into_iter", "retain", "sum and product", "with_capacity"],
    },
    input: {
      fields: [{ id: "v", label: "nizovi (dva ili više)", size: 44 }, { id: "k", label: "koliko uzeti (prazno: sve)", size: 4 }],
      presets: [
        { label: "Četiri niza, jedan prazan", values: { v: "[[1, 2, 3, 4], [5], [], [6, 7]]", k: "" } },
        { label: "LeetCode primer", values: { v: "[[1, 2], [3, 4, 5, 6]]", k: "" } },
        { label: "Drugi niz prazan", values: { v: "[[1], []]", k: "" } },
        { label: "Prvi niz prazan", values: { v: "[[], [1]]", k: "" } },
        { label: "Dodatno pitanje: tri niza", values: { v: "[[1, 2, 3], [4, 5, 6, 7], [8, 9]]", k: "" } },
        { label: "Jedan dugačak među kratkima", values: { v: "[[1], [2], [3, 4, 5, 6, 7, 8], [9], [10]]", k: "" } },
        { label: "Samo prva tri broja", values: { v: "[[1, 2, 3, 4], [5], [], [6, 7]]", k: "3" } },
      ],
      parse(q) {
        let lists;
        try { lists = JSON.parse(q.v.replace(/−/g, "-")); } catch { throw new Error("nizovi: piši ih kao [[1, 2], [3, 4, 5]]."); }
        if (!Array.isArray(lists) || lists.some((l) => !Array.isArray(l) || l.some((v) => !Number.isInteger(v)))) throw new Error("nizovi: treba spisak nizova sa celim brojevima, na primer [[1, 2], [3, 4, 5]].");
        const n = lists.flat().length;
        if (lists.length < 2 || !n) throw new Error("nizovi: trebaju bar dva niza, i u njima bar jedan broj.");
        if (lists.length > MAX_K || lists.some((l) => l.length > MAX_C) || n > MAX_N) throw new Error(`nizovi: za prikaz najviše ${MAX_K} nizova, ${MAX_C} brojeva u svakom i ${MAX_N} ukupno.`);
        if (lists.flat().some((v) => v > 9999 || v < -999)) throw new Error("nizovi: za prikaz su brojevi od −999 do 9999.");
        const t = q.k.trim(), k = t === "" ? n : /^\d+$/.test(t) ? Number(t) : -1;
        if (k < 0 || k > n) throw new Error(`koliko uzeti: broj od 0 do ${n}, ili prazno.`);
        return { lists: lists.map((l) => l.map((v) => v || 0)), k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), K = r(2) ? 2 : 2 + r(MAX_K - 1), lists = Array.from({ length: K }, () => []), n = 1 + r(MAX_N);
        for (let i = 0; i < n; i++) { const l = lists[r(3) ? r(K) : K - 1]; if (l.length < MAX_C) l.push(r(1999) - 999 || 0); }
        if (!lists.flat().length) lists[0].push(1);
        const total = lists.flat().length;
        return { lists, k: r(2) ? total : r(total + 1) };
      },
      /** Nezavisno od scena: iz svakog niza se skida prvi, ukrug, dok ih ima. */
      valid({ lists, k }, ans) {
        const rest = lists.map((l) => [...l]), want = [];
        while (rest.some((l) => l.length)) for (const l of rest) if (l.length) want.push(l.shift());
        return JSON.stringify(ans) === JSON.stringify(want.slice(0, k));
      },
    },
    scenes: [task, all, cursor, queue, rounds],
    compare: {
      nLabel: "ukupno brojeva",
      layouts: [["two", "dva niza, kao u zadatku"], ["many", "oko √n nizova slične dužine"], ["one_long", "jedan dugačak i n/2 nizova od po jednog broja"]],
      benchNote: "Vreme je za ceo život jednog iteratora: pravljenje, svi brojevi, pre svakog <code>next()</code> jedan <code>has_next()</code>, pa odbacivanje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge nizove. Zadatak ima samo dva niza i do 2.000 brojeva; ostalo je mereno zbog dodatnog pitanja.",
      verdictTitle: "Izabrano: čišćenje posle kruga",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { all_first: "sve unapred", cursor: "krug i niz", queue: "red" }, kinds = { two: "dva niza", many: "√n nizova", one_long: "jedan dugačak" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.rounds * 0.9).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.rounds)}`)));
        const two = at("two", 1000), o = at("one_long", 10000), o1 = at("one_long", 1000), m = at("many", 10000);
        return `<p>Red i čišćenje posle kruga su jedina dva rešenja kojima ukupno vreme ne zavisi od broja nizova. Od njih je brže čišćenje posle kruga: za dva niza i 1.000 brojeva ${t(two.rounds)} prema ${t(two.queue)}.</p>
        <ul><li><b>Zašto ne krug i niz ili sve unapred:</b> za dva niza su sasvim dobri, ${t(two.cursor)} i ${t(two.all_first)}. Ali kad je jedan niz dugačak, a ostalih 5.000 kratki, treba im ${t(o.cursor)} i ${t(o.all_first)}, a izabranom ${t(o.rounds)}. To je ${x(o.cursor, o.rounds)} odnosno ${x(o.all_first, o.rounds)} puta više, i sve je potrošeno na nizove u kojima odavno nema ničega.</li>
        <li><b>Zašto ne red:</b> ista složenost, a svaki broj seli po jedan niz. Za √n nizova i 10.000 brojeva je ${t(m.queue)} prema ${t(m.rounds)}. U svom programu je red često ipak bolji izbor, jer je kraći i lako prima nove učesnike.</li>
        <li><b>Potrošen niz izbačen odmah</b>, umesto na kraju kruga, meren je kao dodatak: za dva niza je brži (${t(two.ring_vec)}), a na 500 nizova koji nestaju u istom krugu sporiji, ${t(o1.ring_vec)} prema ${t(o1.rounds)}. Uz to mu je najgori slučaj kvadratan po broju nizova.</li>
        <li><b>Dva iteratora koji menjaju mesta</b>, oblik samo za dva niza, takođe je dodatak: ${t(two.swap_two)} za 1.000 brojeva.</li>
        <li><b>Gde izabrano gubi od rešenja sa stranice:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}. Na kratkim ulazima preskakanja ima malo, a krug i niz se pravi od tri broja i ne zauzima ništa` : "ni na jednom merenom ulazu za više od 10 %"}.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje radi sa potrošenim nizom", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>potrošen niz</th><th>najduži next</th></tr></thead><tbody>
          <tr><td>sve unapred</td><td>gotov redosled</td><td>pita ga u svakom krugu, u konstruktoru</td><td>O(1)</td></tr>
          <tr><td>krug i niz</td><td>tri broja</td><td>preskače ga u svakom krugu</td><td>O(k)</td></tr>
          <tr><td>red</td><td>nizove redom</td><td>ne vrati ga u red</td><td>O(1)</td></tr>
          <tr><td>čišćenje posle kruga</td><td>nizove i mesto</td><td>izbaci ga na kraju kruga</td><td>O(k), u proseku O(1)</td></tr></tbody></table>`],
        ["Dva niza ili k", `
          <p>Za dva niza su sva četiri rešenja O(n) i razlike su male. Dodatno pitanje je ono što ih razdvaja, jer tada k postaje deo cene. Zato je izabrano rešenje koje dobro radi i za dva i za pet hiljada, umesto posebnog oblika za svaki slučaj.</p>`],
        ["U svom programu", `
          <ul><li>Za tačno dva izvora i bez pravila za ostatak dovoljan je ${concept("zip", "zip")} sa ${code("flat_map")}, ali on stane čim se kraći potroši.</li>
          <li>Paket ${code("itertools")} ima ${code("interleave")}, koji posle kraćeg nastavi duži (nije meren ovde).</li>
          <li>Za poslove koji stalno stižu uzmi red: po jedan red za svakog korisnika, i jedan red korisnika koji nešto čekaju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva iteratora i ${concept("mem-swap", "mem::swap")}.</b> Posle svakog broja zamene mesta, osim ako je drugi prazan. Kratko i brzo, ali samo za dva niza, pa ne odgovara na dodatno pitanje.</li>
          <li><b>${code("bool")} „na redu je drugi“</b> sa dva indeksa. Isto to, uz više uslova.</li>
          <li><b>Krug od veza</b>, gde svaki niz pamti ko je posle njega. Izbacivanje je O(1) u najgorem slučaju, ali je u probnom merenju bio blizu reda, a teži je za pisanje.</li>
          <li><b>Uređivanje parova (mesto, niz).</b> Daje isti redosled za O(n log n). U testu služi kao nezavisna provera.</li></ul>`],
      ],
    },
  });
})();
