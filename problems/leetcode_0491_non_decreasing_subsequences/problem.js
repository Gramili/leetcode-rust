// Non-decreasing Subsequences: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const subs = (n) => `${n} ${plural(n, "podniz", "podniza", "podnizova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const list = (c) => `[${c.join(", ")}]`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const MAX = 5;

  // ---------- račun ----------
  const fits = (c) => c.every((x, i) => !i || c[i - 1] <= x);
  const at = (mask, n) => range(n).filter((i) => (mask >> i) & 1);
  /** Svi izbori bar dva mesta, redom maski, sa podnizom koji daju. */
  const picks = (nums) => range(2 ** nums.length).map((m) => at(m, nums.length)).filter((p) => p.length > 1).map((p) => ({ p, c: p.map((i) => nums[i]) }));
  /** Različiti ispravni podnizovi, redom kojim ih daju maske. */
  const answers = (nums) => { const seen = new Set(); return picks(nums).map((q) => q.c).filter((c) => fits(c) && !seen.has(String(c)) && seen.add(String(c))); };

  // ---------- crtanje ----------
  const X0 = 24;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (nums, y, look, sub = () => undefined, key = "n") => nums.map((x, i) => mark.cell(key + i, X0 + i * 66, y, 58, 40, x, { size: 20, state: look(i), sub: sub(i) }));
  const GW = 136;
  /** Nađeni podnizovi, po pet u redu. */
  const grid = (items, y, look) => items.map((c, j) => mark.cell("g" + j, X0 + (j % 5) * (GW + 8), y + Math.floor(j / 5) * 34, GW, 28, c.join(" "), { size: c.length > 4 ? 14 : 16, state: look(j) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Izbaci neke brojeve, a ostatak ne sme da opada", height: 390,
    lead: "Iz niza se izbace neki brojevi, a ostali zadrže redosled. Treba vratiti sve <b>različite</b> ostatke od bar dva broja u kojima nijedan broj nije manji od prethodnog.",
    frames({ nums }) {
      const all = picks(nums), good = answers(nums), f = [], s = [...nums].sort((a, b) => a - b);
      f.push({ on: [], say: `Niz je ${code(list(nums))}. Bira se koji brojevi ostaju. Redosled se ne bira: ko je bio levo, ostaje levo.` });
      const down = all.find((q) => q.p.length === 2 && !fits(q.c)), up = all.find((q) => fits(q.c));
      if (up) f.push({ on: up.p, mood: "found", say: `Na primer, ostanu mesta ${up.p.join(" i ")}: ${code(list(up.c))}. ${up.c[0] === up.c[1] ? "Jednaki brojevi smeju jedan za drugim, jer niz tada ne opada" : "Drugi broj nije manji od prvog"}, pa ovo ulazi u odgovor.` });
      if (down) f.push({ on: down.p, mood: "compare", say: `Mesta ${down.p.join(" i ")} daju ${code(list(down.c))}. Tu niz opada, pa izbor otpada. Da se okrene u ${code(list([down.c[1], down.c[0]]))}, ne sme: to više nije podniz.` });
      const same = all.flatMap((q, j) => { const i = all.slice(0, j).find((o) => fits(o.c) && String(o.c) === String(q.c)); return i ? [[i, q]] : []; })[0];
      if (same) f.push({ on: same[0].p, other: same[1].p, mood: "found", say: `Ista vrednost sa drugog mesta: ${code(list(same[0].c))} može da se sastavi i od mesta ${same[0].p.join(", ")} i od mesta ${same[1].p.join(", ")}. Vraća se <b>jednom</b>. Glavni posao u ovom zadatku je baš to: dva izbora mesta, jedan podniz.` });
      if (String(s) !== String(nums)) {
        const fake = answers(s).filter((c) => !good.some((g) => String(g) === String(c)));
        f.push({ on: [], sorted: s, fake, say: `Kod zadatka Subsets II bi se niz prvo uredio, da jednaki stanu jedan do drugog. Ovde bi to <b>pokvarilo odgovor</b>: iz uređenog niza se dobija i ${code(list(fake[0]))}${fake.length > 1 ? `, ukupno ${fake.length} ${plural(fake.length, "podniz", "podniza", "podnizova")} viška` : ""}, a iz pravog niza to ne može.` });
      } else f.push({ on: [], sorted: s, fake: [], say: "Ovaj niz je već uređen, pa bi uređivanje bilo bezopasno. Za bilo koji drugi raspored istih brojeva to ne važi: početni primer pokazuje šta se tada pokvari." });
      f.push({ on: [], done: true, answer: good, say: good.length ? `Odgovor ima ${subs(good.length)}. Redosled spiska nije propisan.` : `Nijedna dva broja ne stoje kako treba, pa je odgovor <b>prazan spisak</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const m = [label("t", X0, 24, "nums"), ...row(nums, 36, (i) => (f.on.includes(i) ? f.mood : f.on.length ? "dim" : "idle"), (i) => i)];
      if (f.other) m.push(label("o", X0, 132, "ista vrednost, druga mesta"), ...row(nums, 144, (i) => (f.other.includes(i) ? "found" : "dim"), undefined, "o"));
      if (f.sorted) m.push(label("o", X0, 132, "kad bi se uredilo"), ...row(f.sorted, 144, () => (f.fake.length ? "compare" : "seen"), undefined, "o"), label("k", X0, 220, f.fake.length ? `nastalo bi, a ne postoji: ${f.fake.length}` : "niz je isti, pa nema viška"), ...grid(f.fake.slice(0, 20), 232, () => "compare"));
      if (f.done) m.push(label("k", X0, 132, f.answer.length ? `odgovor: ${subs(f.answer.length)}` : "odgovor: prazan spisak"), ...grid(f.answer, 144, () => "found"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red ljudi sa brojevima na leđima. Nekoliko njih izađe iz reda, a ostali se ne pomeraju. Koji sve redovi brojeva mogu da ostanu, a da brojevi sleva nadesno nigde ne opadnu? Važni su samo brojevi: dva ista reda od različitih ljudi se broje jednom.</p>
        <pre>[4, 6, 7, 7]     ->  [4,6] [4,6,7] [4,6,7,7] [4,7] [4,7,7] [6,7] [6,7,7] [7,7]
[4, 4, 3, 2, 1]  ->  [4,4]</pre>`],
      ["Dva zahteva, različite težine", `
        <p><b>Da ne opada</b> je lako: svaki nov broj se uporedi samo sa poslednjim uzetim. Čim jedan pokvari red, ne vredi nastavljati.</p>
        <p><b>Da se ne ponavlja</b> je teže. Podniz je niz vrednosti, a biraju se mesta. Kad se ista vrednost javlja više puta, više izbora mesta daje isti ${concept("podniz", "podniz")}. Rešenja se razlikuju po tome kada primete da je to već viđeno.</p>`],
      ["Zašto niz ne sme da se uredi", `
        <p>U zadatku ${problem("0090", "subsets_2", "", "Subsets II")} se traže podskupovi. Podskup nema redosled, pa se uređivanjem ništa ne menja, a jednaki brojevi postanu susedi. Isto važi i za ${problem("0040", "combination_sum_2", "", "Combination Sum II")}, jer zbir ne zavisi od redosleda.</p>
        <p>Podniz ima redosled, i to onaj iz ulaza. Za ${code("[3, 1]")} je odgovor prazan. Posle uređivanja bi niz bio ${code("[1, 3]")}, a odgovor ${code("[[1, 3]]")}. Pošto traženi podnizovi ne opadaju, svaki pravi podniz preživi uređivanje, ali uz njega nastanu i lažni. Greška je zato podmukla: spisak sadrži sve što treba, i još nešto.</p>`],
      ["Koliko ih može biti", `
        <p>Niz ima najviše 15 brojeva. Kad svi rastu, svaki izbor od bar dva mesta je ispravan i drugačiji: 2<sup>15</sup> − 15 − 1 = 32.752. Kad je svih 15 jednako, ima ih 14, po jedan za svaku dužinu od 2 do 15. Kad svi opadaju, nema nijednog. Dobro rešenje radi onoliko koliko ima odgovora, a ne uvek 2<sup>15</sup> koraka.</p>`],
      ["Zamke", `
        <ul><li>Podniz od jednog broja se ne vraća, iako je ispravan. On ipak mora da se napravi usput, jer iz njega nastaju duži.</li>
        <li>Jednaki brojevi zaredom su dozvoljeni: traži se da niz ne opada, a ne da raste.</li>
        <li>Jednaki brojevi ne moraju da budu susedi, pa poređenje sa levim susedom ne hvata sva ponavljanja.</li></ul>`],
    ],
  };

  // ---------- 1. svi izbori ----------
  const masks = {
    id: "svi_izbori", tab: "1. Svi izbori", name: "Svi izbori i skup", file: "all_masks", technique: ["Bitmask", "Brute force"], title: "Probaj svaki izbor mesta, a duplikate prepusti skupu", height: 390,
    time: "O(n · 2ⁿ)", space: "O(n · K)",
    lead: "Svaki izbor mesta je jedan broj u binarnom zapisu. Izbor koji opada se baci, a ostali idu u <b>skup</b>, koji isti podniz primi samo jednom.",
    pro: "Tačnost se vidi odmah: ništa se ne preskače, pa nema pravila koje bi moglo da pogreši", con: "Uvek svih 2ⁿ izbora, i kad je odgovor prazan",
    why: [["Prednost", "Dobar je kao provera drugih rešenja, jer ne zavisi ni od kakvog dokaza."], ["Mana", "Višak se prvo napravi, pa se tek onda prepozna."]],
    frames({ nums }) {
      const n = nums.length, all = picks(nums), found = [], f = [], first = tick(), small = 2 ** n - all.length;
      let bad = 0, twice = 0;
      const snap = (o) => f.push({ found: [...found], bad, twice, ...o });
      snap({ on: [], hl: ["for mask in 0_u32..1 << nums.len() {"], say: `Mesta ima ${n}, pa je izbora 2 na ${n}, dakle ${2 ** n}. Od toga ${plural(small, `${small} ima`, `${small} imaju`, `${small} ima`)} manje od dva broja i odmah ${plural(small, "otpada", "otpadaju", "otpada")}. Ostaje ${all.length}.` });
      for (const { p, c } of all) {
        const old = found.findIndex((g) => String(g) === String(c));
        if (!fits(c)) {
          bad++;
          const k = c.findIndex((x, i) => i && c[i - 1] > x);
          snap({ on: p, mood: "compare", c, hl: ["if chosen.is_sorted() {"], say: `Mesta ${p.join(", ")}: ${code(list(c))}. Posle ${c[k - 1]} ide ${c[k]}, dakle opada.${first("bad") ? " Izbor se baca, ali je pre toga ceo bio prepisan." : ""}` });
        } else if (old >= 0) {
          twice++;
          snap({ on: p, mood: "active", c, hit: old, hl: ["found.insert(chosen);"], say: `Mesta ${p.join(", ")}: ${code(list(c))}, a to je <b>već u skupu</b>.${first("twice") ? " Skup poredi vrednosti, a ne mesta, pa ne dodaje ništa." : ""}` });
        } else {
          found.push(c);
          snap({ on: p, mood: "found", c, hit: found.length - 1, hl: ["found.insert(chosen);"], say: `Mesta ${p.join(", ")}: ${code(list(c))}. ${first("ok") ? "Ne opada, i u skupu ga nema, pa se upisuje." : "Nov je, i upisuje se."}` });
        }
      }
      snap({ on: [], done: true, answer: found.map((c) => [...c]), hl: ["found.into_iter().collect()"], say: `Pregledano je svih ${all.length}: ${found.length} upisano, ${bad} opada, a ${twice} se ponavlja. ${bad + twice > found.length ? "Više posla je bačeno nego iskorišćeno." : bad + twice ? "Sve što nije upisano je posao uzalud." : "Ovde uzaludnog posla nema, jer niz raste."}` });
      return f;
    },
    draw(f, { nums }) {
      return [label("t", X0, 24, "nums"), ...row(nums, 36, (i) => (f.on.includes(i) ? f.mood : f.on.length ? "dim" : "idle"), (i) => (f.on.length ? (f.on.includes(i) ? "1" : "0") : i)),
        label("b", 420, 44, `upisano: ${f.found.length}`), label("b2", 420, 66, `opada: ${f.bad}`), label("b3", 560, 44, `ponovljeno: ${f.twice}`), ...(f.c ? [mark.text("c", 420, 100, list(f.c), { cls: "strong", size: 16 })] : []),
        label("k", X0, 132, "skup found"), ...(f.found.length ? grid(f.found, 144, (j) => (f.done ? "found" : j === f.hit ? (f.mood === "found" ? "found" : "compare") : "seen")) : [mark.cell("none", X0, 144, GW, 28, "prazan", { size: 14, state: "ghost" })])];
    },
    article: [
      ["Ideja", `
        <p>${concept("bitmaska", "Bitmaska")} od n bitova kaže za svako mesto da li se broj uzima. Brojanjem od 0 do 2<sup>n</sup> − 1 prođu se svi izbori, svaki tačno jednom. To je isti postupak kao u zadatku ${problem("0078", "subsets", "bitmaske", "Subsets")}, uz dve provere: da li niz opada, i da li je već viđen.</p>`],
      ["Zašto je tačno", `
        <p>Svaki podniz odgovara bar jednoj maski, pa ništa ne može da bude propušteno. Skup poredi cele spiskove, pa se isti ne upiše dvaput. Redosled u spisku je uvek redosled iz niza, jer se mesta čitaju sleva nadesno.</p>`],
      ["Šta se baca", `
        <p>Za niz koji opada od 15 brojeva odgovor je prazan, a ipak se napravi i odbaci preko 32.000 spiskova. Za 15 jednakih se upiše 14, a sve ostalo je ponavljanje. Druga dva rešenja u tim slučajevima urade stotinak koraka.</p>`],
      ["Može li provera pre prepisivanja", `
        <p>Može: maska može da se proveri nad nizom, bez pravljenja spiska, pa se prepisuje samo ono što ne opada. To smanji cenu jednog izbora, ali njihov broj ostaje 2<sup>n</sup>. Pravi dobitak je prekinuti čim red pukne, a tada nastaje drugo rešenje sa ove stranice.</p>`],
      ["Složenost", `
        <p>Neka je n dužina niza, a K broj različitih neopadajućih podnizova; računaju se i prazan i jednočlani, da bi isti broj važio za sva rešenja. <b>Vreme, O(n · 2ⁿ)</b>: svaki izbor se prepiše i proveri. <b>Memorija, O(n · K)</b>: skup drži sve nađeno dok se ne prebaci u spisak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mask >> i & 1")} čita bit i. ${concept("pomeranje-bitova", "Pomeranje")} ima prednost nad ${code("&")}, pa zagrade nisu potrebne.</li>
        <li>${code("is_sorted")} dozvoljava jednake susede, baš kao i zadatak.</li>
        <li>${code("Vec<i32>")} sme da bude ključ u ${concept("hashset", "HashSet")}-u, jer se poredi i hešira po sadržaju. Redosled u skupu je slučajan, pa se i odgovor pri svakom pokretanju vraća drugim redom.</li></ul>`],
    ],
  };

  // ---------- 2. probano na mestu ----------
  /** Stablo poziva: deca su svi ponuđeni brojevi, i oni koji se odbiju. */
  function callTree(nums) {
    const nodes = [], order = [];
    let leaves = 0;
    const visit = (path) => {
      const node = { key: "t" + path.join("_"), path, kids: [], depth: path.length }, from = path.length ? path.at(-1) + 1 : 0, tried = [];
      nodes.push(node); order.push({ node, kind: "in" });
      for (let i = from; i < nums.length; i++) {
        const small = path.length && nums[i] < nums[path.at(-1)], twin = tried.includes(nums[i]);
        if (small || twin) {
          const kid = { key: "t" + [...path, i].join("_"), path: [...path, i], kids: [], depth: path.length + 1, cut: true, x: leaves++ };
          nodes.push(kid); node.kids.push(kid); order.push({ node, kid, kind: small ? "small" : "twin", i, tried: [...tried] });
        } else { tried.push(nums[i]); node.kids.push(visit([...path, i])); }
      }
      node.x = node.kids.length ? (node.kids[0].x + node.kids.at(-1).x) / 2 : leaves++;
      return node;
    };
    visit([]);
    return { nodes, order, leaves };
  }
  const level = {
    id: "probano_na_mestu", tab: "2. Probano na mestu", name: "Skup probanih na svakom mestu", file: "tried_per_level", best: true, technique: ["Backtracking", "Skipping duplicates", "Bitmask"], title: "Na isto mesto ista vrednost ide samo jednom", height: 420,
    time: "O(n · K)", space: "O(n)",
    lead: "Podniz se gradi broj po broj. Za sledeće mesto se redom nude brojevi desno od poslednjeg uzetog. Manji od njega otpadaju, a otpada i svaka vrednost koja je na <b>ovom mestu</b> već probana.",
    pro: "Ne napravi nijedan duplikat, i radi samo onoliko koliko ima podnizova", con: "Svaki poziv mora da ima svoj skup probanih vrednosti; zajednički bi izgubio rešenja",
    why: [["Zašto je izabrano", "Posao prati veličinu odgovora, a dodatna memorija je samo otvoren niz poziva."], ["Ključ", "Pamti se šta je probano na jednom mestu, a ne šta je ikad viđeno."]],
    frames({ nums }) {
      const { order } = callTree(nums), f = [], done = [], cuts = [], found = [], first = tick();
      for (const e of order) {
        const c = e.node.path.map((i) => nums[i]), last = c.at(-1);
        if (e.kind === "in") {
          done.push(e.node.key);
          if (c.length > 1) found.push(c);
          const again = c.length > 1 && last === c.at(-2);
          f.push({ now: e.node.path, done: [...done], cuts: [...cuts], found: found.length, hl: !c.length ? ["extend(&nums, &mut chosen, &mut found);"] : c.length > 1 ? ["tried[word] |= bit;", "found.push(chosen.clone());"] : ["tried[word] |= bit;"],
            say: !c.length ? "Prvi poziv: još ništa nije uzeto, pa se nude svi brojevi. Svaki čvor stabla je jedan podniz, a u čvoru piše samo broj koji je poslednji dodat."
              : c.length === 1 ? `Na prvo mesto ide ${last}, i upisuje se kao probano.${first("one") ? " Podniz od jednog broja se ne beleži, ali se iz njega gradi dalje. Nude se samo brojevi desno od njega." : ""}`
                : again && first("again") ? `Dodaje se još jedno ${last}: ${code(list(c))}. Ovo se <b>ne preskače</b>, jer je ${last} probano na prethodnom mestu, a ovo mesto ima svoj, prazan skup.`
                  : `Dodaje se ${last}: ${code(list(c))}. ${first("two") ? "Dva broja su dovoljna, pa se beleži." : "Beleži se."}` });
        } else {
          cuts.push(e.kid.key);
          const x = nums[e.i];
          f.push({ now: e.node.path, cut: e.kid.key, i: e.i, why: e.kind, tried: e.tried, done: [...done], cuts: [...cuts], found: found.length, hl: ["if x < last || tried[word] & bit != 0 {"],
            say: e.kind === "small" ? `Posle ${code(list(c))} je ponuđeno ${x}, a ono je manje od ${last}.${first("small") ? " Niz bi opao, i nijedan nastavak to ne može da popravi. Cela grana otpada." : " Otpada."}`
              : `Ponuđeno je ${x} sa mesta ${e.i}, ali je ${x} ${c.length ? `posle ${code(list(c))}` : "na prvom mestu"} <b>već probano</b>.${first("twin") ? " Ranije je desno od sebe imalo sve što ima i ovo, pa bi odavde nastalo samo već viđeno. Od levog suseda se to ne vidi: jednaki brojevi mogu da stoje daleko jedan od drugog." : " Preskače se."}` });
        }
      }
      const small = order.filter((e) => e.kind === "small").length, twin = order.filter((e) => e.kind === "twin").length;
      f.push({ now: [], all: true, done: [...done], cuts: [...cuts], found: found.length, answer: found, hl: ["let mut found = Vec::new();"], say: `Gotovo: ${subs(found.length)}, i nijedan nije napravljen dvaput. Poziva je bilo ${done.length}, a pre poziva je odbijeno ${small} ${plural(small, "manji", "manja", "manjih")} i ${twin} ${plural(twin, "ponovljen", "ponovljena", "ponovljenih")}.` });
      return f;
    },
    draw(f, { nums }) {
      const { nodes, leaves } = callTree(nums), w = 40, gap = Math.min(76, (W - 24 - w) / Math.max(1, leaves - 1)), x0 = W / 2 - ((leaves - 1) * gap) / 2;
      const pos = (t) => ({ x: x0 + t.x * gap, y: 126 + t.depth * 50 }), done = new Set(f.done), cuts = new Set(f.cuts), now = "t" + f.now.join("_"), onPath = (t) => t.path.every((v, i) => f.now[i] === v);
      const m = [label("t", X0, 24, "nums"), ...row(nums, 32, (i) => (i === f.i ? "compare" : f.now.includes(i) ? "active" : f.now.length && i < f.now.at(-1) ? "dim" : "idle"), (i) => i),
        mark.text("c", 400, 46, f.all ? "sve je pregledano" : f.now.length ? list(f.now.map((i) => nums[i])) : "ništa nije uzeto", { cls: "strong", size: 17 }), label("d", 400, 72, `nađeno: ${f.found}`)];
      if (f.cut) m.push(label("p", 520, 72, f.why === "twin" ? `probano ovde: ${f.tried.join(", ")}` : `manje od ${nums[f.now.at(-1)]}`));
      for (const t of nodes) for (const k of t.kids) { const a = pos(t), b = pos(k); m.push(mark.link("e" + k.key, a.x, a.y + 30, b.x, b.y, { state: !done.has(k.key) ? "dim" : !f.all && onPath(k) ? "active" : "idle" })); }
      for (const t of nodes) {
        const p = pos(t), cut = cuts.has(t.key), seen = done.has(t.key), v = t.path.length ? nums[t.path.at(-1)] : "[ ]";
        m.push(mark.cell(t.key, p.x - w / 2, p.y, w, 30, seen || cut ? v : "", { size: 15, state: cut ? (f.cut === t.key ? "compare" : "dim") : !seen ? "ghost" : f.all ? (t.path.length > 1 ? "found" : "seen") : t.key === now ? (f.cut ? "active" : t.path.length > 1 ? "found" : "active") : onPath(t) ? "active" : "seen" }));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>To je ${concept("vracanje-unazad", "vraćanje unazad")}: dodaj broj, istraži sve što odatle može, pa ga skloni i probaj sledeći. Kostur je isti kao u zadatku ${problem("0078", "subsets", "vracanje", "Subsets")}. Dodate su dve zabrane, i obe seku celu granu, pre nego što se u nju uđe.</p>`],
      ["Zašto se svaki podniz dobije tačno jednom", `
        <p>Uzmi neki podniz v<sub>1</sub>, v<sub>2</sub>, …, v<sub>m</sub>. Za prvo mesto se od svih brojeva jednakih v<sub>1</sub> uzima samo <b>prvi sleva</b>, jer su ostali odbijeni kao probani. Zatim se desno od njega, od svih jednakih v<sub>2</sub>, opet uzima prvi, i tako do kraja. Put kroz stablo je potpuno određen, pa postoji <b>najviše jedan</b>.</p>
        <p>I postoji <b>bar jedan</b>. Neka podniz stoji na nekim mestima. Prvi broj jednak v<sub>1</sub> je na tom ili na ranijem mestu, pa mu je desno sve što i ranije, a možda i više. Zato v<sub>2</sub> i dalje postoji desno, i njegov prvi primerak opet nije kasnije nego što je bio. Isto važi za svaki sledeći, pa se put nikad ne prekine.</p>
        <p>Ukratko: od svih izbora mesta ostaje samo onaj <b>najlevlji</b>. Nigde nije korišćeno da je niz uređen.</p>`],
      ["Skup po mestu, a ne jedan za sve", `
        <p>Kad bi sve grane delile isti skup, posle prvog ${code("[4, 7]")} se sedmica više nikad ne bi uzela, pa bi ${code("[6, 7]")} nestalo. Zabrana važi samo dok je sve pre ovog mesta isto, a to je baš jedan poziv funkcije. Zato je skup lokalna promenljiva: svaki poziv ima svoj, i nestane kad se poziv završi.</p>`],
      ["Razlika prema uređenom nizu", `
        <p>U zadacima ${problem("0090", "subsets_2", "vracanje", "Subsets II")} i ${problem("0040", "combination_sum_2", "vracanje", "Combination Sum II")} je bilo dovoljno pogledati levog suseda, jer su jednaki brojevi jedan do drugog. To je ${concept("preskakanje-duplikata", "preskakanje duplikata")} u najjeftinijem obliku. Ovde između dve sedmice stoji šestica, i sused ne govori ništa. Pravilo je isto, „ista vrednost na isto mesto samo jednom“, ali odgovor daje skup, a ne sused.</p>`],
      ["Složenost", `
        <p>Neka je n dužina niza, a K broj različitih neopadajućih podnizova, sa praznim i jednočlanim. <b>Vreme, O(n · K)</b>: poziva ima tačno K, a svaki pređe najviše n ponuđenih brojeva i prepiše najviše n uzetih. <b>Memorija, O(n)</b> bez rezultata: najviše 16 otvorenih poziva, svaki sa skupom od 32 bajta.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Vrednosti od −100 do 100 staju u 201 bit, dakle u četiri broja od po 64 bita. Isti skup kao ${concept("hashset", "HashSet")} bi radio jednako tačno, a za svaki poziv bi zauzimao memoriju. Koliko to košta piše u poređenju.</li>
        <li>${code("unwrap_or(-100)")} daje najmanju dozvoljenu vrednost kad još ništa nije uzeto, pa prvi broj uvek prođe.</li>
        <li>${code("&rest[i + 1..]")} je ${concept("isecak", "isečak")}: ponuda za sledeće mesto, bez prepisivanja.</li></ul>`],
    ],
  };

  // ---------- 3. uzmi ili preskoči ----------
  const take = {
    id: "uzmi_ili_preskoci", tab: "3. Uzmi ili preskoči", name: "Uzmi ili preskoči", file: "take_or_skip", technique: ["Recursion", "Skipping duplicates"], title: "Od dva jednaka izbora dozvoli samo jedan", height: 420,
    time: "O(n · K)", space: "O(n)",
    lead: "Za svaki broj redom postoje najviše dve odluke: uzmi ili preskoči. Broj jednak poslednjem uzetom <b>ne sme da se preskoči</b>, i to je jedino pravilo protiv duplikata.",
    pro: "Bez skupa i bez petlje: dva uslova, po jedan za svaku odluku", con: "Podniz se beleži tek kad se odluči o svim brojevima, pa ima više poziva",
    why: [["Prednost", "Pravilo protiv duplikata je jedno poređenje, i ne zavisi od opsega vrednosti."], ["Mana", "Zašto je pravilo tačno se ne vidi iz koda; bez dokaza deluje kao trik."]],
    frames({ nums }) {
      const n = nums.length, f = [], found = [], dec = nums.map(() => null), first = tick();
      let calls = 0;
      const snap = (o) => f.push({ dec: [...dec], found: found.map((c) => [...c]), calls, ...o });
      const go = (i, how) => {
        calls++;
        const c = nums.filter((_, k) => dec[k] === "uzet"), last = c.at(-1), prev = nums[i - 1];
        const did = how === "take" ? `Uzima se ${prev}: ${code(list(c))}.` : how === "skip" ? `Isto, ali bez ${prev === last ? "ovog " : ""}${prev}: ${c.length ? code(list(c)) : "još ništa nije uzeto"}.` : how === "low" ? `${prev} je manje od ${last}, pa može samo da se preskoči.` : "Kreće se od prvog broja, i ništa nije uzeto.";
        const hl = how === "take" ? ["chosen.push(x);"] : how === "start" ? ["go(&nums, &mut chosen, &mut found);"] : ["if last != Some(x) {"];
        if (i === n) {
          const ok = c.length > 1;
          if (ok) found.push(c);
          return snap({ i, end: true, ok, hl: ok ? [...hl, "found.push(chosen.clone());"] : hl, say: `${did} O svim brojevima je odlučeno${ok ? ", pa se beleži." : `. ${c.length ? "Jedan broj je" : "Nijedan broj nije uzet, a to je"} premalo, pa se ne beleži.`}` });
        }
        const x = nums[i], forced = last === x;
        snap({ i, forced, hl, say: `${did} Sledeći je ${x}${forced ? `, jednak poslednjem uzetom, pa <b>mora</b> da se uzme.${first("force") ? ` Podniz bez njega se dobija i drugačije: preskoči ranije ${x}, a uzmi ovo. Taj put je dozvoljen, pa je ovaj zabranjen.` : ""}` : "."}` });
        if (!c.length || last <= x) { dec[i] = "uzet"; go(i + 1, "take"); }
        if (!forced) { dec[i] = "ne"; go(i + 1, c.length && last > x ? "low" : "skip"); }
        dec[i] = null;
      };
      go(0, "start");
      f.push({ dec: nums.map(() => null), found: found.map((c) => [...c]), calls, done: true, answer: found, i: -1, hl: ["let mut found = Vec::new();"], say: `Gotovo: ${subs(found.length)}, posle ${calls} poziva. Zabeleženo je tek na kraju svakog puta, zato je poziva više nego kod prethodnog rešenja.` });
      return f;
    },
    draw(f, { nums }) {
      const got = nums.filter((_, i) => f.dec[i] === "uzet");
      return [label("t", X0, 24, "nums, i odluka o svakom"), ...row(nums, 36, (i) => (f.done ? "seen" : i === f.i ? (f.forced ? "compare" : "active") : f.dec[i] === "uzet" ? "found" : f.dec[i] ? "dim" : "idle"), (i) => (i === f.i && f.forced ? "mora" : f.dec[i] ?? undefined)),
        mark.text("c", 420, 52, f.done ? "sve je pregledano" : `uzeto: ${got.length ? list(got) : "ništa"}`, { cls: "strong", size: 17 }), label("n", 420, 82, `poziva: ${f.calls}`), label("e", 540, 82, f.end ? (f.ok ? "beleži se" : "prekratko") : ""),
        label("k", X0, 132, `nađeno: ${f.found.length}`), ...(f.found.length ? grid(f.found, 144, (j) => (f.done || (f.ok && j === f.found.length - 1) ? "found" : "seen")) : [mark.cell("none", X0, 144, GW, 28, "još ništa", { size: 14, state: "ghost" })])];
    },
    article: [
      ["Ideja", `
        <p>Umesto pitanja „koji broj ide na sledeće mesto“, pita se „šta sa ovim brojem“. Uzmi ga ako nije manji od poslednjeg uzetog, ili ga preskoči. Kad se odluči o svima, jedan put je gotov. Bez dodatnog pravila bi ${code("[4, 7]")} iz niza ${code("[4, 7, 6, 7]")} nastalo dvaput, po jednom sa svakom sedmicom.</p>`],
      ["Odakle pravilo", `
        <p>Dva jednaka broja, prvi i drugi, daju četiri mogućnosti: oba, nijedan, samo prvi, samo drugi. Poslednje dve daju istu vrednost na istom mestu u podnizu, pa jednu treba zabraniti. „Samo prvi“ znači: poslednji uzet je x, a sledeći x se preskače. Baš to zabranjuje uslov ${code("last != Some(x)")}. Ostaju oba, nijedan i samo drugi.</p>`],
      ["Zašto se svaki podniz dobije tačno jednom", `
        <p>Dozvoljen put nikad ne preskoči broj jednak poslednjem uzetom. Zato između dva uzastopna uzeta broja ne stoji nijedan jednak prvom od njih, a ni posle poslednjeg nema jednakog njemu. Drugim rečima, svaki uzet broj je <b>poslednji</b> svoje vrednosti pre sledećeg uzetog.</p>
        <p>Takvih mesta za dati podniz ima tačno jedno. Kreni od kraja: poslednji član mora da bude na poslednjem mestu gde se ta vrednost javlja, pretposlednji na poslednjem takvom mestu levo od njega, i tako redom. Svaki korak je određen, i uvek uspe: ako podniz stoji na nekim mestima, ovako izabrana su ista ili desnija, pa levo od njih ima bar onoliko mesta koliko i ranije.</p>
        <p>Dakle ostaje samo <b>najdesniji</b> izbor mesta. Prethodno rešenje je zadržavalo najlevlji.</p>`],
      ["Zašto ne sme obrnuto", `
        <p>Zašto se ne zabrani „samo drugi“? Tada bi pravilo glasilo: ne uzimaj x ako je neko x već preskočeno, a posle poslednjeg uzetog. Tačno je i ono, ali traži da se pamti šta je preskočeno, dakle opet skup. Ovako je dovoljan poslednji uzet broj, a on se već zna.</p>`],
      ["Složenost", `
        <p>Neka je n dužina niza, a K broj različitih neopadajućih podnizova, sa praznim i jednočlanim. <b>Vreme, O(n · K)</b>: do svakog od K krajeva vodi put od n odluka, a nijedan put ne propadne na pola, jer je bar jedna od dve odluke uvek dozvoljena. <b>Memorija, O(n)</b> bez rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("last <= Some(x)")} poredi dva ${code("Option")}-a. ${code("None")} je manje od svakog ${code("Some")}, pa prvi broj prolazi bez posebnog uslova.</li>
        <li>${concept("split-first", "split_first")} vraća prvi broj i ostatak, a ${concept("let-else", "let else")} odmah obradi prazan ostatak.</li>
        <li>Ime ${code("rest")} se u toj liniji daje novoj, kraćoj vrednosti; stara više nije potrebna.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 491, title: "Non-decreasing Subsequences", difficulty: "Srednje", url: "https://leetcode.com/problems/non-decreasing-subsequences/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: spisak svih neopadajućih podnizova raste eksponencijalno i u programima se ne traži; traži se jedan najduži (zadatak 300) ili samo njihov broj",
      summary: "Svi različiti podnizovi od bar dva broja koji nigde ne opadaju.",
      topics: ["Array", "Recursion", "Subsequence and subarray"],
      techniques: ["Backtracking", "Bitmask", "Brute force", "Recursion", "Skipping duplicates"],
      structures: ["HashSet", "Vec"],
      rust: ["Bit shifts", "Slice", "clone", "enumerate", "let else", "push and pop", "split_first and split_last", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 18 }],
      presets: [
        { label: "Jednaki na razmaku", values: { nums: "4, 7, 6, 7" } },
        { label: "LeetCode 1", values: { nums: "4, 6, 7, 7" } },
        { label: "LeetCode 2: skoro sve opada", values: { nums: "4, 4, 3, 2, 1" } },
        { label: "Tri jednaka oko drugih", values: { nums: "2, 5, 2, 3, 2" } },
        { label: "Svi jednaki", values: { nums: "3, 3, 3, 3" } },
        { label: "Svi rastu", values: { nums: "-2, 0, 1, 5" } },
        { label: "Prazan odgovor", values: { nums: "9, 5, 1" } },
      ],
      parse(v) {
        const t = v.nums.replace(/−/g, "-").replace(/[[\]]/g, "").split(/[\s,;]+/).filter(Boolean);
        if (t.some((x) => !/^-?\d+$/.test(x))) throw new Error("nums: brojevi moraju da budu celi, razdvojeni zarezom.");
        if (t.length < 2 || t.length > MAX) throw new Error(`nums: za prikaz treba od 2 do ${MAX} brojeva (zadatak dozvoljava od 1 do 15).`);
        const nums = t.map((x) => +x || 0);
        if (nums.some((x) => x < -9 || x > 99)) throw new Error("nums: za prikaz su brojevi od -9 do 99.");
        return { nums };
      },
      random(rnd) {
        const kinds = 1 + Math.floor(rnd() * 6), low = Math.floor(rnd() * 90) - 9;
        return { nums: range(2 + Math.floor(rnd() * (MAX - 1))).map(() => low + Math.floor(rnd() * kinds)) };
      },
      /** Nezavisno od scena: broj podnizova iz tabele po poslednjoj vrednosti, a svaki se u nizu pronađe pokazivačem. */
      valid({ nums }, ans) {
        const ends = new Map();
        for (const x of nums) ends.set(x, 1 + [...ends].reduce((s, [v, k]) => s + (v <= x ? k : 0), 0));
        const total = [...ends.values()].reduce((a, b) => a + b, 0) - ends.size;
        const inside = (c) => { let k = 0; for (const x of nums) if (x === c[k]) k++; return k === c.length; };
        return ans.length === total && new Set(ans.map(String)).size === total && ans.every((c) => c.length > 1 && fits(c) && inside(c));
      },
    },
    scenes: [task, masks, level, take],
    compare: {
      nLabel: "dužina niza",
      race: [5, 10, 15],
      layouts: [["growing", "svi rastu"], ["random", "slučajni brojevi"], ["few", "samo tri vrednosti"], ["falling", "svi opadaju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u zasebnom procesu. Svaki poziv dobija drugi niz. Pravljenje rezultata se meri, a njegovo oslobađanje ne. Kad svi rastu, svaki izbor od bar dva broja je odgovor; kad svi opadaju, odgovor je prazan. Najveća dužina, 15, je i granica iz zadatka.",
      verdictTitle: "Izabrano: skup probanih na svakom mestu",
      verdict(bench, num) {
        const cell = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { growing: "svi rastu", random: "slučajni", few: "tri vrednosti", falling: "svi opadaju" }, ls = Object.keys(kinds), N = 15;
        const g = cell("growing", N), r = cell("random", N), d = cell("falling", N);
        const lost = (key, by) => ls.flatMap((l) => bench[l].filter((q) => q[key] < q.tried_per_level * by).map((q) => `${kinds[l]}, n = ${q.n}: ${t(q[key])} prema ${t(q.tried_per_level)}`));
        const span = (key) => { const v = ls.flatMap((l) => bench[l].map((q) => q[key] / q.tried_per_level)); return `od ${x(Math.min(...v), 1)} do ${x(Math.max(...v), 1)}`; };
        const a = lost("take_or_skip", 0.9), b = lost("all_masks", 0.9);
        return `<p>Posao prati broj podnizova, a ne 2<sup>n</sup>. Za 15 brojeva traje ${t(g.tried_per_level)} kad svi rastu i odgovora ima 32.752, ${t(r.tried_per_level)} kad su slučajni, a ${t(d.tried_per_level)} kad svi opadaju.</p>
        <ul><li><b>Zašto ne svi izbori:</b> za 15 brojeva su sporiji ${x(g.all_masks, g.tried_per_level)} puta kad svi rastu, ${x(r.all_masks, r.tried_per_level)} puta na slučajnim, a ${x(d.all_masks, d.tried_per_level)} puta kad svi opadaju.</li>
        <li><b>Zašto ne uzmi ili preskoči:</b> složenost je ista, a u merenju su blizu: vreme mu je ${span("take_or_skip")} puta izabranog, zavisno od niza. Izabrano ima manje poziva i pravilo koje se lakše proverava, a drugo je kraće i ne zavisi od opsega vrednosti.</li>
        <li><b>Zašto skup u bitovima:</b> isti postupak sa <code>HashSet</code>-om za 15 brojeva traje ${t(g.tried_set)} kad svi rastu i ${t(r.tried_set)} na slučajnim, dakle ${x(g.tried_set, g.tried_per_level)} i ${x(r.tried_set, r.tried_per_level)} puta duže.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${a.length + b.length ? [...a.map((s) => `uzmi ili preskoči, ${s}`), ...b.map((s) => `svi izbori, ${s}`)].join("; ") : "od rešenja sa stranice ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Najlevlji i najdesniji izbor mesta", `
          <p>Dva brza rešenja daju isti spisak, a za isti podniz uzimaju različita mesta. U nizu ${code("[4, 7, 6, 7]")} podniz ${code("[4, 7]")} može da stoji na mestima 0 i 1, ili 0 i 3:</p>
          <table><thead><tr><th>rešenje</th><th>zabrana</th><th>koja mesta ostanu</th><th>za [4, 7]</th></tr></thead><tbody>
          <tr><td>svi izbori</td><td>nema je; skup odbije gotov duplikat</td><td>oba, pa jedno otpadne</td><td>0, 1 i 0, 3</td></tr>
          <tr><td>probano na mestu</td><td>ista vrednost na isto mesto drugi put</td><td>najlevlja</td><td>0, 1</td></tr>
          <tr><td>uzmi ili preskoči</td><td>preskakanje broja jednakog poslednjem uzetom</td><td>najdesnija</td><td>0, 3</td></tr></tbody></table>
          <p>To je opšti način da se izbegnu duplikati: među svim zapisima iste stvari izaberi jedan po jasnom pravilu, i pravi samo njega. Srodna ideja je ${concept("kanonski-oblik", "kanonski oblik")}.</p>`],
        ["Uređivanje: gde sme, a gde ne", `
          <table><thead><tr><th>zadatak</th><th>šta se traži</th><th>sme li da se uredi</th><th>kako se prepoznaje ponovljen broj</th></tr></thead><tbody>
          <tr><td>${problem("0078", "subsets", "", "78. Subsets")}</td><td>podskupovi različitih brojeva</td><td>nije potrebno</td><td>nema ih</td></tr>
          <tr><td>${problem("0090", "subsets_2", "", "90. Subsets II")}</td><td>podskupovi, brojevi se ponavljaju</td><td>da</td><td>jednak levom susedu u ponudi</td></tr>
          <tr><td>${problem("0040", "combination_sum_2", "", "40. Combination Sum II")}</td><td>izbori sa zadatim zbirom</td><td>da</td><td>isto</td></tr>
          <tr><td>491, ovaj</td><td>podnizovi koji ne opadaju</td><td><b>ne</b></td><td>skup probanih, ili poslednji uzet broj</td></tr></tbody></table>`],
        ["Ako je dovoljan samo broj", `
          <p>Tada podnizove ne treba praviti. Za svaku vrednost v pamti se koliko različitih neopadajućih podnizova završava baš njom. Kad stigne x, novi broj za x je 1 plus zbir za sve vrednosti do x, zajedno sa samim x. Upisuje se <b>umesto</b> starog, jer stari ostaju obuhvaćeni. Na kraju se sve sabere i oduzmu jednočlani. Tako stranica proverava animaciju: broj odgovora dolazi iz te tabele, nezavisno od rešenja.</p>`],
        ["Ako se traži samo najduži", `
          <p>Onda je to zadatak ${problem("0300", "longest_increasing_subsequence", "", "Longest Increasing Subsequence")}, uz dozvoljene jednake susede, i rešava se u O(n log n). Nabrajanje svih da bi se našao najduži bi bilo eksponencijalno.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak koji raste, bez rekurzije.</b> Svaki broj produži podnizove iz spiska, ali samo one nastale posle prethodnog pojavljivanja iste vrednosti. To je ${problem("0090", "subsets_2", "udvostrucavanje", "udvostručavanje")} sa posebnom granicom za svaku vrednost. Složenost je ista, a merenje ga ima kao dodatni oblik. Tabela granica se popunjava i za kratak niz, pa je za tri broja bio sporiji od izabranog, a kad svi opadaju i za svaku merenu dužinu.</li>
          <li><b>Traženje u pređenom delu ponude.</b> Vrednost je probana ako se javlja levo u istoj ponudi, pa skup i nije potreban. Za svaki broj se tada ponovo prelazi ponuda, što je O(n² · K).</li>
          <li><b>Vraćanje unazad bez pravila, uz skup rezultata.</b> Napušta grane koje opadaju, ali jednake podnizove i dalje pravi više puta. Za 15 jednakih brojeva bi opet napravilo svih 2<sup>15</sup>.</li></ul>`],
      ],
    },
  });
})();
