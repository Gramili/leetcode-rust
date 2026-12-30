// Ones and Zeroes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const nulls = (n) => `${n} ${plural(n, "nula", "nule", "nula")}`;
  const ones = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  /** Akuzativ: „troši 1 nulu i 2 jedinice“. */
  const spend = ({ z, o }) => `${z} ${plural(z, "nulu", "nule", "nula")} i ${o} ${plural(o, "jedinicu", "jedinice", "jedinica")}`;
  const texts = (n) => `${n} ${plural(n, "tekst", "teksta", "tekstova")}`;
  const MAX_COUNT = 5, MAX_LEN = 6, MAX_M = 5, MAX_N = 5;

  // ---------- račun ----------
  const size = (s) => { const o = [...s].filter((c) => c === "1").length; return { z: s.length - o, o }; };
  const cost = (list) => list.reduce((a, s) => ({ z: a.z + size(s).z, o: a.o + size(s).o }), { z: 0, o: 0 });
  const fits = (list, m, n) => { const c = cost(list); return c.z <= m && c.o <= n; };
  /** Nezavisno od scena: svaki podskup. Vraća mesta najvećeg izbora koji staje. */
  function bestChoice({ strs, m, n }) {
    let best = [];
    for (let mask = 0; mask < 1 << strs.length; mask++) {
      const at = range(strs.length).filter((i) => (mask >> i) & 1);
      if (at.length > best.length && fits(at.map((i) => strs[i]), m, n)) best = at;
    }
    return best;
  }
  /** Najkraći prvo, dok staje. */
  function shortest({ strs, m, n }) {
    const got = [];
    for (const i of range(strs.length).sort((a, b) => strs[a].length - strs[b].length)) if (fits([...got, i].map((k) => strs[k]), m, n)) got.push(i);
    return got;
  }
  /** Slojevi tabele: layers[t][z][o]. */
  function layersOf({ strs, m, n }) {
    const out = [range(m + 1).map(() => Array(n + 1).fill(0))];
    for (const s of strs) {
      const { z: zs, o: os } = size(s), old = out.at(-1);
      out.push(old.map((r, z) => r.map((v, o) => (z >= zs && o >= os ? Math.max(v, old[z - zs][o - os] + 1) : v))));
    }
    return out;
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, big = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: big });
  /** Tekstovi u redu, ispod svakog koliko ima nula i jedinica. */
  const row = (strs, look, under = (i) => { const { z, o } = size(strs[i]); return `${z} i ${o}`; }) => strs.map((s, i) => mark.cell("s" + i, (W - strs.length * 126 + 14) / 2 + i * 126, 14, 112, 34, s, { size: 18, state: look(i), sub: under(i) }));
  /** Potrošene nule i jedinice: jedno polje za svaku dozvoljenu, sa rednim brojem teksta koji je troši. */
  function budget(y, { strs, m, n }, taken, state = "seen") {
    const line = (key, top, name, limit, part) => {
      const used = taken.flatMap((i) => Array(size(strs[i])[part]).fill(i + 1));
      return [label(key + "l", 150, top + 21, name, { size: 15 }), ...range(limit).map((k) => mark.cell(key + k, 290 + k * 44, top, 40, 30, used[k] ?? "", { size: 15, state: used[k] ? state : "ghost" })), label(key + "c", 290 + limit * 44 + 14, top + 21, `${used.length} od ${limit}`)];
    };
    return [...line("bz", y, "nule", m, "z"), ...line("bo", y + 42, "jedinice", n, "o")];
  }
  /** Tabela: red je broj nula, kolona broj jedinica. */
  const CW = 46, CH = 30;
  const grid = (key, x, y, table, look, title) => [
    label(key + "t", x, y - 26, title),
    ...table[0].map((_, o) => label(`${key}o${o}`, x + 26 + o * CW + (CW - 4) / 2, y - 6, o, { anchor: "middle", size: 12 })),
    ...table.flatMap((r, z) => [label(`${key}z${z}`, x + 8, y + z * CH + 18, z, { size: 12 }), ...r.map((v, o) => mark.cell(`${key}${z}_${o}`, x + 26 + o * CW, y + z * CH, CW - 4, CH - 4, v, { size: 15, state: look(z, o) }))]),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Što više tekstova, uz dve granice", height: 300,
    lead: "Dati su kratki tekstovi od nula i jedinica. Treba izabrati <b>što više</b> njih, ali izabrani zajedno smeju da imaju najviše <b>m</b> nula i najviše <b>n</b> jedinica. Svaki tekst postoji u jednom primerku.",
    frames(input) {
      const { strs, m, n } = input, f = [], best = bestChoice(input), greedy = shortest(input);
      f.push({ taken: [], say: `${plural(strs.length, "Dat je", "Data su", "Dato je")} ${texts(strs.length)}. Dozvoljeno je ukupno ${nulls(m)} i ${ones(n)}.` });
      f.push({ taken: [], sizes: true, say: `Raspored znakova nije važan, nego samo koliko tekst troši. Ispod svakog su dva broja: nule i jedinice. ${code(strs[0])} troši ${spend(size(strs[0]))}.` });
      if (greedy.length < best.length) f.push({ taken: greedy, sizes: true, bad: true, say: `Prva pomisao: uzimaj najkraće, jer najmanje troše. Tako ${plural(greedy.length, "staje", "staju", "staje")} ${greedy.length}: ${greedy.map((i) => code(strs[i])).join(", ")}. Neiskorišćeno ostaje ${spend({ z: m - cost(greedy.map((i) => strs[i])).z, o: n - cost(greedy.map((i) => strs[i])).o })}, a nijedan preostali tekst u to ne staje.` });
      if (best.length) f.push({ taken: best, sizes: true, say: `${greedy.length < best.length ? `Bolje je ${best.map((i) => code(strs[i])).join(", ")}.` : `Najviše što može: ${best.map((i) => code(strs[i])).join(", ")}.`} Zajedno troše ${spend(cost(best.map((i) => strs[i])))}, i nijedna granica nije pređena.` });
      f.push({ taken: best, sizes: true, done: true, answer: best.length, say: best.length ? `Odgovor je <b>${best.length}</b>. Traži se samo broj, a ne i koji su tekstovi izabrani.` : "Nijedan tekst ne staje ni sam, pa je odgovor <b>0</b>." });
      return f;
    },
    draw(f, input) {
      return [
        ...row(input.strs, (i) => (f.taken.includes(i) ? (f.bad ? "compare" : "found") : f.done ? "dim" : "idle"), f.sizes ? undefined : (i) => `${i + 1}.`),
        ...budget(110, input, f.taken, f.bad ? "compare" : "found"),
        center("d", 262, f.done ? `odgovor: ${f.answer}` : f.taken.length ? `izabrano: ${f.taken.length}` : `granice: ${nulls(input.m)}, ${ones(input.n)}`, f.done ? 22 : 18),
      ];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Uz tekstove ${code("10")}, ${code("0001")}, ${code("111001")}, ${code("1")} i ${code("0")}, pet nula i tri jedinice, odgovor je 4: svi osim ${code("111001")}, koji sam ima četiri jedinice. Tekstova je od 1 do 600, svaki ima od 1 do 100 znakova, a obe granice su od 1 do 100.</p>`],
      ["Ovo je ranac sa dva ograničenja", `
        <p>${concept("problem-ranca", "Problem ranca")} obično ima jedno ograničenje, težinu. Ovde ih je dva: kao da ranac ima i nosivost i zapreminu, a svaki predmet troši od oba. Vrednost svakog predmeta je 1, jer se tekstovi samo broje. Najopštiji oblik sa jednim ograničenjem je u algoritmu <a href="../../algorithms/knapsack/index.html">Knapsack</a>.</p>`],
      ["Brojanje jednim prolazom", `
        <p>Dovoljno je prebrojati jedinice. Tekst nema drugih znakova, pa je nula koliko i preostalih: ${code("dužina - jedinice")}. Posle toga sam tekst više nije potreban.</p>`],
      ["Zašto najkraći prvo greši", `
        <p>Sa jednim ograničenjem bi ovo pravilo bilo tačno: kad svi vrede isto, uzimaj najlakše. Sa dva više ne postoji jedno „najlakše“. Tekst ${code("01")} je kraći od ${code("000")}, ali troši i jedinicu. U početnom primeru ostanu po dve nule i dve jedinice, a ni ${code("000")} ni ${code("111")} ne staje. ${concept("pohlepni-izbor", "Pohlepni izbor")} zato ne pomaže, ni po dužini ni po samo jednom od dva broja.</p>`],
      ["Šta ostaje kao podatak", `
        <p>Izbora ima 2 na broj tekstova, ali za nastavak je važno samo koliko je nula i jedinica ostalo. Različitih parova ima najviše 101 · 101 = 10.201. Na tome se zasnivaju oba brza rešenja.</p>`],
    ],
  };

  // ---------- 1. sve odluke ----------
  function walk({ strs, m, n }) {
    const out = [], dec = strs.map(() => null), k = strs.length;
    let best = 0, calls = 0;
    const go = (i, z, o, taken, how) => {
      calls++;
      const better = taken > best;
      best = Math.max(best, taken);
      const cut = taken + k - i <= best;
      out.push({ i, z, o, taken, how, better, best, calls, cut, dec: [...dec] });
      if (cut) return;
      const s = size(strs[i]), ok = s.z <= z && s.o <= o;
      if (ok) { dec[i] = true; go(i + 1, z - s.z, o - s.o, taken + 1, "take"); }
      dec[i] = false;
      go(i + 1, z, o, taken, ok ? "skip" : "big");
      dec[i] = null;
    };
    go(0, m, n, 0, "start");
    return { out, best };
  }
  const search = {
    id: "odluke", tab: "1. Uzmi ili preskoči", name: "Uzmi ili preskoči", file: "search", technique: ["Backtracking", "Pruning"], title: "Za svaki tekst obe odluke, uz pamćenje najboljeg", height: 300,
    time: "O(2ᵏ)", space: "O(k)",
    lead: "Za svaki tekst se prvo proba izbor <b>sa</b> njim, ako staje, pa izbor <b>bez</b> njega. Pamti se najviše uzetih dosad. Grana se napušta kad ni svi preostali tekstovi ne bi doneli bolji rezultat.",
    pro: "Kad svi tekstovi staju, gotovo je posle jednog prolaza, bez ikakve tabele", con: "Kad ne staju, svaki novi tekst može da udvostruči posao, a dozvoljeno ih je 600",
    why: [["Prednost", "Granice mogu da budu ogromne: vreme zavisi samo od broja tekstova."], ["Mana", "Do istog ostatka se stiže mnogo puta, i svaki put se sve računa iznova."]],
    frames(input) {
      const { strs } = input, { out, best } = walk(input), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      f.push({ dec: strs.map(() => null), i: -1, best: 0, calls: 0, z: input.m, o: input.n, taken: 0, hl: ["let mut best = 0;"], say: `Tekstovi se obilaze redom, a na raspolaganju su ${nulls(input.m)} i ${ones(input.n)}. Najbolji izbor dosad je prazan.` });
      out.forEach((e) => {
        const p = strs[e.i - 1], left = strs.length - e.i;
        const how = e.how === "take" ? `${code(p)} je uzet, ${plural(e.z, "ostaje", "ostaju", "ostaje")} ${nulls(e.z)} i ${ones(e.o)}.` : e.how === "skip" ? `Povratak na ${code(p)}: sada bez njega.` : e.how === "big" ? `${code(p)} ne staje, pa postoji samo grana bez njega.` : "Počinje od prvog teksta.";
        const rec = e.better ? ` Novo najbolje: ${e.best}.` : "";
        const cut = !e.cut ? "" : left ? ` Uzeto je ${e.taken}, a preostalo ${left}: više od ${e.best} ne može.${once("cut", " Dalje se ne ide.")}` : " Tekstova više nema.";
        f.push({ ...e, hl: [e.cut ? "if taken + sizes.len() as i32 <= *best {" : e.how === "take" ? "choose(&sizes[1..], zeros - z, ones - o, taken + 1, best);" : e.how === "start" ? "choose(&sizes, m, n, 0, &mut best);" : "choose(&sizes[1..], zeros, ones, taken, best);"], say: how + rec + cut });
      });
      f.push({ ...out.at(-1), dec: strs.map(() => null), i: -1, done: true, answer: best, hl: ["*best = taken.max(*best);"], say: `Sve grane su obiđene ili odsečene, posle ${out.length} poziva. Odgovor je <b>${best}</b>.` });
      return f;
    },
    draw(f, input) {
      const taken = range(input.strs.length).filter((i) => f.dec[i]);
      return [
        ...row(input.strs, (i) => (f.dec[i] ? "seen" : f.dec[i] === false ? "dim" : i === f.i && !f.cut ? "active" : "idle")),
        ...budget(100, input, taken, f.better ? "found" : "seen"),
        label("k1", 150, 210, `najbolje dosad: ${f.best}`, { size: 16 }), label("k2", 470, 210, `poziva: ${f.calls}`, { size: 16 }),
        center("d", 264, f.done ? `odgovor: ${f.answer}` : f.better ? "nov najbolji izbor" : f.cut ? "nema boljeg, nazad" : f.i < 0 ? "ništa nije izabrano" : `odluka o tekstu ${input.strs[f.i]}`, f.done ? 22 : 18),
      ];
    },
    article: [
      ["Ideja", `
        <p>Svaki tekst je ili u izboru ili nije. To su dve grane, a u svakoj ostaje isti zadatak sa jednim tekstom manje i, možda, manjim granicama. Postupak je ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Zašto je tačno", `
        <p>Bez odsecanja bi se prošli svi podskupovi koji poštuju granice. Odseca se samo grana u kojoj je uzetih i preostalih zajedno najviše koliko i najbolje dosad. U njoj boljeg izbora sigurno nema, pa se ništa ne gubi. Više o tome: ${concept("odsecanje", "Pruning")}.</p>`],
      ["Zašto prvo grana sa tekstom", `
        <p>Tako se rano dođe do dobrog izbora, a što je najbolje dosad veće, to se više grana odseče. Kad svi tekstovi staju, prva grana ih uzme sve, i nijedna druga ne može bolje. Tada ima samo 2k + 1 poziv.</p>`],
      ["Kada eksplodira", `
        <p>Kad staje tek mali deo tekstova. Preostalih je tada stalno mnogo, pa uslov „ni svi preostali ne bi pomogli“ dugo ne važi. U merenju se to vidi na dugim tekstovima, i na kratkim sa malim granicama.</p>`],
      ["Složenost", `
        <p>Neka je k broj tekstova. <b>Vreme, O(2ᵏ)</b> u najgorem slučaju. <b>Memorija, O(k)</b> za parove brojeva i dubinu rekurzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&sizes[1..]")} je pogled na ostatak niza, bez kopiranja; vidi ${concept("isecak", "Slice")}.</li>
        <li>${code("best")} je ${code("&mut i32")}, jer ga menjaju sve grane. Unutrašnja funkcija ne vidi promenljive spolja, pa ide kao parametar.</li>
        <li>Pristup ${code("sizes[0]")} ne može da prekine program: za prazan ostatak je prethodni uslov uvek ispunjen, jer je ${code("taken")} najviše ${code("best")}.</li></ul>`],
    ],
  };

  // ---------- 2. slojevi ----------
  const layers = {
    id: "slojevi", tab: "2. Tri dimenzije", name: "Sloj za svaki tekst", file: "layers", technique: ["Dynamic programming", "Knapsack"], title: "Nov sloj tabele za svaki tekst", height: 370,
    time: "O(k · m · n)", space: "O(k · m · n)",
    lead: "Polje (z, o) u sloju t kaže koliko najviše tekstova može od <b>prvih t</b>, uz najviše z nula i o jedinica. Svako polje ima dva kandidata iz prethodnog sloja: isto polje, ili polje sa manje nula i jedinica, uvećano za 1.",
    pro: "Svi slojevi ostaju, pa se na kraju može pročitati i koji su tekstovi izabrani", con: "Za najveći ulaz oko 6 miliona brojeva, 24 MB, a za odgovor je potreban samo poslednji",
    why: [["Prednost", "Red obilaska polja nije važan: čita se samo prethodni sloj, a on je gotov."], ["Mana", "Većina vremena ode na zauzimanje i upis memorije koja se više ne čita."]],
    frames(input) {
      const { strs, m, n } = input, all = layersOf(input), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t)), k = strs.length;
      f.push({ t: 0, start: true, hl: ["let mut best = vec![vec![vec![0; n + 1]; m + 1]; strs.len() + 1];"], say: "Sloj 0: bez ijednog teksta se ne može izabrati ništa, ma kolike bile granice. Red je broj dozvoljenih nula, a kolona broj dozvoljenih jedinica." });
      strs.forEach((s, t) => {
        const { z, o } = size(s), out = z > m || o > n, up = range(m + 1).flatMap((a) => range(n + 1).filter((b) => all[t + 1][a][b] > all[t][a][b])).length;
        f.push({ t, step: true, hl: out ? ["let mut most = best[t][z][o];"] : ["most = most.max(best[t][z - zeros][o - ones] + 1);"], say: out ? `${code(s)} troši ${spend({ z, o })}, i ne staje ni sam. Sloj se samo prepiše.` : `${code(s)} troši ${spend({ z, o })}. ${once("how", "Polje gleda isto polje levo, i polje koje je za toliko redova iznad i za toliko kolona levo od njega. To drugo znači: ovaj tekst je uzet, a ostalima je ostalo manje. ")}${up ? `Bolje je u ${up} ${plural(up, "polju", "polja", "polja")}.` : "Nigde nije bolje nego bez njega."}` });
      });
      let z = m, o = n;
      const got = [];
      for (let t = k - 1; t >= 0; t--) {
        const v = all[t + 1][z][o], take = v !== all[t][z][o], s = size(strs[t]), from = take ? [z - s.z, o - s.o] : [z, o];
        if (take) got.push(t);
        f.push({ t, back: [z, o], from, got: [...got], take, hl: ["best[strs.len()][m][n]"], say: `${once("back", "Odgovor je u poslednjem sloju, dole desno. Pošto su svi slojevi sačuvani, može se pročitati i sam izbor, od poslednjeg teksta ka prvom. ")}${take ? `Vrednost ${v} se razlikuje od ${all[t][z][o]} u prethodnom sloju: ${code(strs[t])} je uzet, pa se ide na polje (${from.join(", ")}).` : `U prethodnom sloju je na istom polju takođe ${v}: ${code(strs[t])} nije potreban.`}` });
        [z, o] = from;
      }
      f.push({ t: k - 1, got, done: true, answer: all[k][m][n], hl: ["best[strs.len()][m][n]"], say: `Odgovor je <b>${all[k][m][n]}</b>${got.length ? `, a izbor je ${[...got].reverse().map((i) => code(strs[i])).join(", ")}` : ""}. Za sam broj bi bio dovoljan poslednji sloj.` });
      return f;
    },
    draw(f, input) {
      const { strs, m, n } = input, all = layersOf(input), t = f.t, s = size(strs[t]), last = (z, o) => z === m && o === n;
      const marks = row(strs, (i) => (f.got ? (f.got.includes(i) ? "found" : i === t && !f.done ? "active" : "idle") : f.step && i === t ? "active" : f.step && i < t ? "seen" : "idle"));
      if (f.start) return [...marks, ...grid("p", 40, 130, all[0], () => "idle", "sloj 0: nijedan tekst"), center("d", 340, "bez tekstova je svuda 0")];
      const src = (z, o) => f.step && z + s.z <= m && o + s.o <= n, up = (z, o) => all[t + 1][z][o] > all[t][z][o];
      const is = (p, z, o) => p && p[0] === z && p[1] === o;
      marks.push(...grid("p", 40, 130, all[t], (z, o) => (f.back ? (is(f.from, z, o) ? "active" : "dim") : src(z, o) ? "compare" : "idle"), t ? `sloj ${t}: ${t === 1 ? "prvi tekst" : `prvih ${t}`}` : "sloj 0: nijedan tekst"));
      marks.push(...grid("q", 410, 130, all[t + 1], (z, o) => (f.done ? (last(z, o) ? "found" : "dim") : f.back ? (is(f.back, z, o) ? "found" : "dim") : up(z, o) ? "found" : "idle"), `sloj ${t + 1}: ${t ? `prvih ${t + 1}` : "prvi tekst"}`));
      marks.push(center("d", 340, f.done ? `odgovor: ${f.answer}` : f.back ? (f.take ? `${strs[t]}: uzet` : `${strs[t]}: nije uzet`) : `${strs[t]} troši ${s.z} i ${s.o}`, f.done ? 22 : 18));
      return marks;
    },
    article: [
      ["Ideja", `
        <p>Isto pitanje iz prethodnog rešenja, „koliko još može sa ovoliko nula i jedinica“, reši se jednom za svaki mogući ostatak i zapiše. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}, sa tri broja koji određuju pitanje: koliko tekstova je u igri, koliko je nula i koliko jedinica dozvoljeno.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi najbolji izbor od prvih t + 1 tekstova, uz granice z i o. Ako poslednji tekst nije u njemu, to je izbor od prvih t, uz iste granice. Ako jeste, ostali staju u z manje njegove nule i o manje njegove jedinice, i među takvima moraju da budu najbolji mogući: inače bi zamena dala više. Trećeg slučaja nema, pa je veći od ta dva broja tačan odgovor.</p>`],
      ["Kako se čita izbor", `
        <p>Kreni od poslednjeg polja u poslednjem sloju. Ako je vrednost ista kao u sloju pre, tekst nije potreban. Ako je veća, tekst je uzet, i pomera se na polje sa manje nula i jedinica. To može samo zato što su svi slojevi tu.</p>`],
      ["Granice su „najviše“, a ne „tačno“", `
        <p>Početni sloj ima svuda nulu. Zato polje znači „uz najviše toliko“, i odgovor je u samom uglu. Da je nula samo u polju (0, 0), a ostala označena kao nemoguća, polja bi značila „tačno toliko“, i na kraju bi trebalo potražiti najveće.</p>`],
      ["Složenost", `
        <p>Neka je k broj tekstova. <b>Vreme, O(k · m · n)</b>: najviše 600 · 101 · 101, oko 6,1 milion polja. Uz to se svaki tekst jednom pročita, ukupno najviše 60.000 znakova. <b>Memorija, O(k · m · n)</b>: isto toliko brojeva od četiri bajta, oko 24 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Vektor u vektoru u vektoru znači posebno zauzimanje memorije za svaki red, preko 60.000 njih za najveći ulaz. Vidi ${concept("vec", "Vec")}.</li>
        <li>Sloj t se čita dok se sloj t + 1 piše. Pošto se svako polje pročita kao kopija broja pre upisa, pozajmice se ne sudaraju.</li></ul>`],
    ],
  };

  // ---------- 3. u mestu ----------
  /** Pogrešan smer: redovi i kolone naviše, u istoj tabeli, za jedan tekst. */
  function upward(old, s) {
    const t = old.map((r) => [...r]);
    for (let z = s.z; z < t.length; z++) for (let o = s.o; o < t[0].length; o++) t[z][o] = Math.max(t[z][o], t[z - s.z][o - s.o] + 1);
    return t;
  }
  const inPlace = {
    id: "unazad", tab: "3. Jedna tabela", name: "Jedna tabela, unazad", file: "in_place", best: true, technique: ["Dynamic programming", "Knapsack", "Rolling array"], title: "Ista tabela, od poslednjeg reda ka prvom", height: 370,
    time: "O(k · m · n)", space: "O(m · n)",
    lead: "Sloj čita samo prethodni sloj, pa je dovoljna jedna tabela koja se menja u mestu. Redovi se obilaze <b>od poslednjeg ka prvom</b>: red iz kog se čita tada još nije promenjen, i ne sadrži tekst o kome se odlučuje.",
    pro: "Isti račun u 10 KB umesto 24 MB, i red se obrađuje mnogo polja odjednom", con: "Zna se samo koliko tekstova, a ne i koji; pogrešan smer daje uverljiv, a netačan broj",
    why: [["Zašto je izabrano", "Broj koraka je ograničen za svaki ulaz, a memorije je najmanje od rešenja sa tabelom."], ["Kada gubi", "Kad je tekstova malo, a granice velike, obilazak odluka je brži: tabela se prelazi cela i za deset tekstova."]],
    frames(input) {
      const { strs, m, n } = input, all = layersOf(input), f = [], told = {}, once = (key, t) => (told[key] ? "" : ((told[key] = true), t));
      f.push({ t: -1, table: all[0], hl: ["let mut best = vec![0_u8; (m + 1) * width];"], say: "Jedna tabela, na početku same nule. Red je broj dozvoljenih nula, a kolona broj dozvoljenih jedinica." });
      let detailed = false;
      strs.forEach((s, t) => {
        const { z: zs, o: os } = size(s), old = all[t], next = all[t + 1];
        if (zs > m || os > n) { f.push({ t, table: old, hl: ["if zeros > m || ones > n {"], say: `${code(s)} troši ${spend({ z: zs, o: os })}, i ne staje ni sam. Tabela se ne menja.` }); return; }
        if (!detailed) {
          detailed = true;
          for (let z = m; z >= zs; z--) {
            const table = old.map((r, i) => (i >= z ? next[i] : r));
            f.push({ t, table, z, from: z - zs, copy: old[z - zs], os, hl: ["for z in (zeros..=m).rev() {", "old.copy_from_slice(&best[from..from + width]);"], say: `${z === m ? `${code(s)} troši ${spend({ z: zs, o: os })}. Prvi na redu je <b>poslednji</b> red, ${z}. ` : `Red ${z}. `}${zs ? `Čita se red ${z - zs}, koji još nije menjan.` : "Tekst nema nula, pa se čita isti taj red. Zato se prvo napravi kopija."} ${z === m ? `Polje gleda ${os ? `za ${os} ${plural(os, "mesto", "mesta", "mesta")} ulevo u kopiji` : "isto mesto u kopiji"}, i doda 1.` : z === zs ? zs === 0 ? "Time je ovaj tekst obrađen." : "Redovi iznad se ne diraju, jer u njih ovaj tekst ne staje." : "Isti račun, jedan red više."}` });
          }
        } else {
          const up = range(m + 1).flatMap((a) => range(n + 1).filter((b) => next[a][b] > old[a][b])).length;
          f.push({ t, table: next, before: old, hl: ["*most = (*most).max(rest + 1);"], say: `${code(s)} troši ${spend({ z: zs, o: os })}. ${zs ? "Redovi opet idu odozdo naviše." : `Nema nula, pa svaki red čita samog sebe. ${once("self", "Tu smer redova ne pomaže, i zato se čita kopija reda. ")}`} ${up ? `Bolje je u ${up} ${plural(up, "polju", "polja", "polja")}.` : "Nijedno polje se ne menja."}` });
        }
        const wrong = upward(old, { z: zs, o: os }), off = range(m + 1).flatMap((a) => range(n + 1).filter((b) => wrong[a][b] !== next[a][b]).map((b) => [a, b]));
        if (off.length) f.push({ t, table: next, wrong, hl: ["for z in (zeros..=m).rev() {"], say: `${once("dir", "Desno je ista tabela kad bi se redovi i polja obilazili <b>naviše</b>. Polje iz kog se čita bi već sadržalo ovaj tekst, pa bi on ušao još jednom. ")}Pogrešno bi bilo u ${off.length} ${plural(off.length, "polju", "polja", "polja")}${wrong[m][n] === next[m][n] ? ", a poslednje je slučajno tačno" : `: u poslednjem bi pisalo ${wrong[m][n]} umesto ${next[m][n]}, kao da ${code(s)} postoji u više primeraka`}.` });
      });
      const ans = all.at(-1)[m][n];
      f.push({ t: strs.length, table: all.at(-1), done: true, answer: ans, hl: ["i32::from(best[m * width + n])"], say: `Odgovor je u poslednjem polju: uz najviše ${spend({ z: m, o: n })} ${plural(ans, "može", "mogu", "može")} najviše <b>${ans}</b>.` });
      return f;
    },
    draw(f, input) {
      const { strs, m, n } = input, last = (z, o) => z === m && o === n;
      const marks = row(strs, (i) => (i === f.t ? "active" : i < f.t ? "seen" : "idle"));
      const look = (z, o) => (f.done ? (last(z, o) ? "found" : "dim") : f.z === z ? (o >= f.os ? "found" : "active") : f.from === z ? "compare" : f.before && f.table[z][o] > f.before[z][o] ? "found" : "idle");
      marks.push(...grid("p", 40, 130, f.table, look, "best"));
      if (f.copy) marks.push(label("cl", 410, 130, `old: kopija reda ${f.from}, pre izmene`), ...f.copy.map((v, o) => mark.cell("c" + o, 436 + o * CW, 142, CW - 4, CH - 4, v, { size: 15, state: o + f.os <= n ? "compare" : "dim" })), label("rl", 410, 208, `red ${f.z}, posle izmene`), ...f.table[f.z].map((v, o) => mark.cell("r" + o, 436 + o * CW, 220, CW - 4, CH - 4, v, { size: 15, state: o >= f.os ? "found" : "idle" })));
      if (f.wrong) marks.push(...grid("w", 410, 130, f.wrong, (z, o) => (f.wrong[z][o] !== f.table[z][o] ? "compare" : "dim"), "pogrešno, naviše"));
      const s = strs[f.t] && size(strs[f.t]);
      marks.push(center("d", 340, f.done ? `odgovor: ${f.answer}` : f.t < 0 ? "bez tekstova je svuda 0" : f.wrong ? "isti tekst bi ušao više puta" : `${strs[f.t]} troši ${s.z} i ${s.o}`, f.done ? 22 : 18));
      return marks;
    },
    article: [
      ["Ideja", `
        <p>U prethodnom rešenju se svaki sloj pročita samo jednom, i to za sledeći. Zato je dovoljna jedna tabela, ako se pazi da se ništa ne prepiše pre nego što se pročita. O tome govori ${concept("jedan-red-tabele", "Rolling array")}.</p>`],
      ["Zašto unazad", `
        <p>Polje (z, o) čita polje sa manje ili jednako nula i jedinica. Pri obilasku od većih ka manjim, sva polja koja su već promenjena su iza njega, a ono koje se čita je još staro. Staro znači: bez ovog teksta.</p>
        <p>Naviše bi pročitano polje već moglo da sadrži isti tekst. Najmanji primer je tekst ${code("1")} uz granicu od pet jedinica: umesto 1 bi se dobilo 5. To je tačan odgovor na <b>drugi</b> zadatak, u kome svaki tekst ima neograničen broj primeraka, kao u zadatku ${problem("0322", "coin_change", "tabela", "Coin Change")}.</p>`],
      ["Šta smer redova pokriva, a šta kopija", `
        <p>Kad tekst ima bar jednu nulu, čita se drugi red, i dovoljno je da redovi idu unazad. Unutar reda je tada svejedno kojim se redom ide. Kad tekst nema nula, čita se isti red koji se piše. Tu bi pomoglo da i polja idu unazad, a u rešenju pomaže kopija reda.</p>
        <p>Kopija ima i drugu korist. Prevodilac vidi da se čita jedno a piše drugo, pa obrađuje po šesnaest polja odjednom. Ista petlja polje po polje, sa oba smera unazad, je izmerena posebno; brojke su u poređenju.</p>`],
      ["Zašto je dovoljan jedan bajt", `
        <p>Svaki tekst ima bar jedan znak, pa izabranih ne može biti više od m + n, dakle najviše 200. To staje u ${code("u8")}, čija je najveća vrednost 255. Bajtova u istom registru stane četiri puta više nego brojeva od 32 bita. Za veće granice bi trebao ${code("u16")}.</p>`],
      ["Složenost", `
        <p>Neka je k broj tekstova. <b>Vreme, O(k · m · n)</b>, najviše 6,1 milion polja, uz jedno čitanje svakog teksta. <b>Memorija, O(m · n)</b>: 10.201 bajt za tabelu i 101 za kopiju reda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("zip")} sam nađe kraj: deo reda od kolone ${code("ones")} je kraći od kopije, pa se višak ne čita. Vidi ${concept("zip", "zip")}.</li>
        <li>Bez kopije Rust ne bi dozvolio da se isti niz istovremeno čita i piše kroz dva isečka. Za različite redove bi pomogao i ${concept("split-at-mut", "split_at_mut")}, ali ne i kad je to isti red.</li>
        <li>${code("(zeros..=m).rev()")} bi za tekst koji ne staje bilo prazno, ali bi ${code("row[ones..]")} prekinulo program kad je jedinica previše. Zato uslov na početku.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 474, title: "Ones and Zeroes", difficulty: "Srednje", url: "https://leetcode.com/problems/ones-and-zeroes/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Najviše tekstova koji zajedno ne prelaze zadat broj nula i zadat broj jedinica.",
      topics: ["Array", "Dynamic programming", "Strings"],
      techniques: ["Backtracking", "Dynamic programming", "Knapsack", "Pruning", "Rolling array"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice", "copy_from_slice", "rev", "zip"],
    },
    input: {
      fields: [{ id: "strs", label: "strs", size: 34 }, { id: "m", label: "m (nule)", size: 3 }, { id: "n", label: "n (jedinice)", size: 3 }],
      presets: [
        { label: "Najkraći prvo greši", values: { strs: "01, 000, 111, 1", m: "3", n: "4" } },
        { label: "LeetCode 1", values: { strs: "10, 0001, 111001, 1, 0", m: "5", n: "3" } },
        { label: "LeetCode 2", values: { strs: "10, 0, 1", m: "1", n: "1" } },
        { label: "Naviše bi bilo pogrešno", values: { strs: "1", m: "1", n: "5" } },
        { label: "Svi staju", values: { strs: "0, 1, 01", m: "2", n: "2" } },
        { label: "Nijedan ne staje", values: { strs: "0000, 111", m: "3", n: "2" } },
        { label: "Jednaki tekstovi", values: { strs: "01, 01, 01, 01", m: "3", n: "2" } },
      ],
      parse(v) {
        const strs = v.strs.split(/[\s,"]+/).filter(Boolean), m = Number(v.m), n = Number(v.n);
        if (!strs.length || strs.length > MAX_COUNT || strs.some((s) => !/^[01]+$/.test(s) || s.length > MAX_LEN)) throw new Error(`strs: za prikaz treba od 1 do ${MAX_COUNT} tekstova od nula i jedinica, do ${MAX_LEN} znakova.`);
        if (!/^\d+$/.test(v.m.trim()) || m < 1 || m > MAX_M) throw new Error(`m: za prikaz treba broj od 1 do ${MAX_M}.`);
        if (!/^\d+$/.test(v.n.trim()) || n < 1 || n > MAX_N) throw new Error(`n: za prikaz treba broj od 1 do ${MAX_N}.`);
        return { strs, m, n };
      },
      random(rnd) {
        const longest = 1 + Math.floor(rnd() * MAX_LEN), text = () => range(1 + Math.floor(rnd() * longest)).map(() => (rnd() < 0.5 ? "0" : "1")).join("");
        return { strs: range(1 + Math.floor(rnd() * MAX_COUNT)).map(text), m: 1 + Math.floor(rnd() * MAX_M), n: 1 + Math.floor(rnd() * MAX_N) };
      },
      valid: (input, ans) => ans === bestChoice(input).length,
    },
    scenes: [task, search, layers, inPlace],
    compare: {
      nLabel: "tekstova",
      race: [10, 20],
      layouts: [["short", "do 10 znakova"], ["long", "do 100 znakova"], ["tight", "do 10 znakova, male granice"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija druge tekstove, a sat se čita oko cele serije. Dužine su slučajne, od jednog znaka do navedene najveće. Granice su m = n = 100, a u trećem rasporedu m = n = 10. Uzmi ili preskoči za više od 20 tekstova nije mereno.",
      verdictTitle: "Izabrano: jedna tabela, unazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const s = at("short", 600), g = at("tight", 600), names = { search: "uzmi ili preskoči", layers: "sloj za svaki tekst" }, where = { short: "do 10 znakova", long: "do 100 znakova", tight: "male granice" };
        const loses = Object.keys(where).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.in_place * 0.9).map((k) => `${names[k]}, ${where[l]}, ${r.n} tekstova: ${t(r[k])} prema ${t(r.in_place)}`)));
        return `<p>Isti broj koraka kao tabela sa tri dimenzije, ali bez sloja za svaki tekst, i brže od nje na svakom merenom ulazu. Za 600 kratkih tekstova i granice 100 i 100 traje ${t(s.in_place)}.</p>
        <ul><li><b>Zašto ne uzmi ili preskoči:</b> kad svi tekstovi staju, završi odmah. Uz male granice za 10 tekstova traje ${t(at("tight", 10).search)}, a za 20 već ${t(at("tight", 20).search)}, prema ${t(at("tight", 20).in_place)} za jednu tabelu. Kad staje tek deo tekstova, posao raste eksponencijalno, a dozvoljeno ih je 600.</li>
        <li><b>Zašto ne sloj za svaki tekst:</b> za istih 600 tekstova traje ${t(s.layers)}, ${x(s.layers, s.in_place)} puta duže. Vredi samo kad treba i spisak izabranih.</li>
        <li><b>Koliko donosi kopija reda:</b> ista jedna tabela, polje po polje i sa brojevima od 32 bita, traje ${t(s.cells)}. Sa kopijom reda, ali i dalje od 32 bita, ${t(s.wide)}. Sa bajtovima ${t(s.in_place)}. Uz male granice je razlika manja: ${t(g.cells)}, ${t(g.wide)} i ${t(g.in_place)}, jer red ima samo 11 polja.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>teško je kad</th><th>lako je kad</th></tr></thead><tbody>
          <tr><td>uzmi ili preskoči</td><td>tekstova je mnogo, a staje tek deo</td><td>staju svi, ili ih je samo nekoliko</td></tr>
          <tr><td>sloj za svaki tekst</td><td>veliko je bilo šta od k, m i n</td><td>sve troje je malo</td></tr>
          <tr><td>jedna tabela</td><td>isto, ali bez memorije po tekstu</td><td>granice su male, ma koliko bilo tekstova</td></tr></tbody></table>`],
        ["Gde se ovo sreće", `
          <p>Što više pošiljki u vozilo koje ima i nosivost i zapreminu. Što više poslova na računar sa zadatom memorijom i brojem procesora. Kad pošiljke nemaju istu vrednost, umesto ${code("+ 1")} se dodaje vrednost, i ništa drugo se ne menja, osim što bajt više nije dovoljan.</p>
          <p>Tabela raste sa <b>vrednošću</b> obe granice, i to njihovim proizvodom. Težine u gramima i zapremina u mililitrima bi dale ogromnu tabelu; tada se zaokružuje naviše na krupnije jedinice, ili se traži samo dobar, a ne najbolji izbor. Treće ograničenje doda još jednu dimenziju.</p>`],
        ["Srodni zadaci", `
          <p>${problem("0416", "partition_equal_subset_sum", "tabela", "Partition Equal Subset Sum")} ima jedno ograničenje i pita samo da li može, pa mu je dovoljan bit po polju. U ${problem("0322", "coin_change", "tabela", "Coin Change")} se svaka kovanica sme uzeti više puta, i tamo je smer naviše ispravan.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Ista tri broja kao kod slojeva, i ista memorija, uz poziv funkcije za svako polje.</li>
          <li><b>Dva sloja umesto svih.</b> Čitaš iz starog, pišeš u novi, pa ih zameniš. Tačno je bez obzira na smer, a memorije je dvostruko više nego u mestu.</li>
          <li><b>Okrenuta tabela:</b> za svaki broj izabranih i svaki broj nula, sa koliko najmanje jedinica to može. Ima najviše 201 · 101 polje, dakle dvostruko više, a bolja je kad je granica za jedinice ogromna. U testovima služi kao nezavisan uzor.</li>
          <li><b>Polje po polje, oba smera unazad.</b> Isti postupak bez kopije reda. Izmeren je, a brojke su gore.</li></ul>`],
      ],
    },
  });
})();
