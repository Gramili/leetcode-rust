// Subsets II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const subsetsN = (n) => `${n} ${plural(n, "podskup", "podskupa", "podskupova")}`;
  const list = (c) => `[${c.join(", ")}]`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const bits = (m, n) => m.toString(2).padStart(n, "0");

  // ---------- zajedničko crtanje ----------
  const X0 = 24, CW = 172, RH = 44;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const sort = (nums) => [...nums].sort((a, b) => a - b);
  const timesN = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  /** Koliko različitih podskupova ima: proizvod (broj pojavljivanja + 1). */
  const countOf = (nums) => [...new Set(nums)].reduce((p, x) => p * (nums.filter((y) => y === x).length + 1), 1);
  /** Oznaka ispod broja koji je jednak svom levom susedu. */
  const twin = (nums) => (i) => (i > 0 && nums[i] === nums[i - 1] ? "isti" : undefined);
  const small = (text) => (text.length > 17 ? 12 : text.length > 12 ? 14 : 16);
  const row = (nums, y, state, sub = () => undefined) => nums.map((x, i) => mark.cell("n" + i, X0 + i * 64, y, 56, 42, x, { size: 20, state: state(i), sub: sub(i) }));
  /** Podskupovi redom, po četiri u redu; mesta koja tek dolaze su prazna. */
  const grid = (items, total, y, state) => range(total).map((j) => mark.cell("g" + j, X0 + (j % 4) * (CW + 8), y + Math.floor(j / 4) * RH, CW, 36, items[j] ?? "", { size: small(items[j] ?? ""), state: j < items.length ? state(j) : "ghost" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 312, fromLeft: true,
    lead: "Dat je niz <code>nums</code> u kome brojevi mogu da se <b>ponavljaju</b>. Vrati sve različite podskupove, i prazan i ceo, svaki tačno jednom. Redosled nije bitan.",
    frames({ nums }) {
      const s = sort(nums), n = s.length, total = 2 ** n, values = [...new Set(s)], counts = values.map((v) => s.filter((x) => x === v).length), K = countOf(s);
      const all = range(total).map((m) => range(n).filter((i) => (m >> i) & 1)), text = all.map((c) => list(c.map((i) => s[i]))), unique = [...new Set(text)];
      const f = [{ row: nums, items: [], total, say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. ${values.length < n ? "Neki su jednaki, a u nizu ne moraju da stoje jedan do drugog." : "Ovde su svi različiti, pa se zadatak ne razlikuje od običnog Subsets."}` }];
      f.push({ row: s, items: [], total, sorted: true, say: `Redosled u podskupu nije bitan, pa niz sme da se uredi. ${values.length < n ? "Jednaki brojevi su sada susedni, i to je osnova svih brzih rešenja." : ""}` });
      f.push({ row: s, items: text, total, sorted: true, hot: [], say: `Kad se za svako mesto odluči „uzeti ili ne“, nastaje ${total} izbora. U zadatku sa različitim brojevima bi to bio i odgovor.` });
      const twinAt = text.findIndex((t, j) => text.indexOf(t) < j);
      if (twinAt > 0) {
        const a = text.indexOf(text[twinAt]);
        f.push({ row: s, items: text, total, sorted: true, pair: [a, twinAt], at: all[twinAt], say: `Ovde se ${code(text[twinAt])} javlja više puta. Jednom je uzet broj sa ${all[a].length === 1 ? `mesta ${all[a][0]}` : `mesta ${all[a].join(", ")}`}, a drugi put sa ${all[twinAt].length === 1 ? `mesta ${all[twinAt][0]}` : `mesta ${all[twinAt].join(", ")}`}. Različiti izbori mesta daju <b>isti podskup</b>, a on sme da se vrati samo jednom.` });
        f.push({ row: s, items: text, total, sorted: true, dup: text.map((t, j) => text.indexOf(t) < j), say: `Suvišnih je ${total - unique.length} od ${total}. Dva jednaka broja u podskupu ipak nisu greška: ${code(list(s.filter((x, i) => twin(s)(i) || twin(s)(i + 1))))} je ispravan, jer niz ima toliko tih brojeva.` });
      }
      const ans = unique.map((t) => JSON.parse(t));
      f.push({ row: s, items: unique, total: K, sorted: true, all: true, answer: ans, say: `Ostaje ${subsetsN(K)}. Broj se zna i unapred: ${values.map((v, i) => `${v} može da se uzme od 0 do ${timesN(counts[i])}`).join(", ")}, pa ih je ${counts.map((c) => c + 1).join(" · ")} = ${K}.` });
      return f;
    },
    draw: (f) => [label("t", X0, 24, f.sorted ? "nums, uređen" : "nums"), ...row(f.row, 36, (i) => (f.at?.includes(i) ? "active" : "idle"), f.sorted ? twin(f.row) : undefined), label("c", X0, 122, f.items.length ? (f.all ? `različitih podskupova: ${f.items.length}` : `izbora mesta: ${f.items.length}`) : "podskupovi"),
      ...grid(f.items, f.total, 134, (j) => (f.all ? "found" : f.pair?.includes(j) ? "compare" : f.dup?.[j] ? "dim" : "seen"))],
    article: [
      ["Zadatak svojim rečima", `
        <p>U korpi su jedna jabuka i dve iste kruške. Šta sve može da se iznese? Ništa, jabuka, kruška, dve kruške, i svaka od te dve mogućnosti sa kruškama uz jabuku. <b>Koja</b> od dve kruške je uzeta nema značaja, samo koliko ih je.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [1,2,2]  ->  [[],[1],[1,2],[1,2,2],[2],[2,2]]
nums = [0]      ->  [[],[0]]</pre>`],
      ["Razlika u odnosu na Subsets", `
        <p>U zadatku <a href="../leetcode_0078_subsets/index.html">Subsets</a> su brojevi različiti, pa dva izbora mesta uvek daju dva različita podskupa. Ovde ta veza puca. Sve tri metode odande i dalje nalaze svaki podskup, ali neke više puta. Pitanje je kako da se višak ne napravi, umesto da se posle briše.</p>`],
      ["Koliko ih ima", `
        <p>Za svaku <b>vrednost</b> se bira koliko njenih primeraka ide u podskup: od nijednog do svih. Vrednost koja se javlja c puta daje c + 1 mogućnost, a izbori za različite vrednosti su nezavisni. Broj podskupova, na ovoj stranici K, zato je proizvod svih (c + 1).</p>
        <p>Za 10 različitih brojeva K je 1.024. Za pet parova je 3<sup>5</sup> = 243, a za 10 jednakih samo 11. Rešenje koje uvek pregleda svih 1.024 tada radi skoro sve uzalud.</p>`],
      ["Gde se greši", `
        <ul><li><b>Zaboravi se uređivanje.</b> Pravila „isti kao prethodni“ važe samo kad jednaki stoje jedan do drugog. Za <code>[2, 1, 2]</code> bez uređivanja ništa se ne preskoči.</li>
        <li><b>Preskoči se previše.</b> Ako se zabrani svaki broj jednak prethodnom, nestane i <code>[2, 2]</code>, a on je ispravan.</li>
        <li><b>Porede se podskupovi u različitom redosledu.</b> <code>[1, 2]</code> i <code>[2, 1]</code> su isti podskup, ali kao nizovi nisu jednaki.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 10, a vrednosti od −10 do 10. Najviše je dakle 1.024 podskupa.</li>
        <li>Redosled podskupova i brojeva u njima je slobodan. Zato niz sme da se uredi.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>napravi sve, a skup odbaci ponovljene;</li>
        <li>od svih maski zadrži samo jednu za svaki podskup;</li>
        <li>vraćanje unazad koje na isto mesto ne stavlja istu vrednost dvaput;</li>
        <li>udvostručavanje u kome ponovljen broj proširuje samo najnovije.</li></ol>`],
    ],
  };

  // ---------- zajedničko za maske ----------
  const maskRow = (s, f) => {
    const n = s.length, x = (i) => X0 + (n - 1 - i) * 64, on = (i) => (f.mask >> i) & 1;
    return [...s.map((v, i) => mark.cell("n" + i, x(i), 14, 56, 38, v, { size: 19, state: on(i) ? "active" : "idle" })),
      ...s.map((_, i) => mark.cell("b" + i, x(i), 60, 56, 32, on(i), { size: 17, state: f.broken?.includes(i) ? "compare" : on(i) ? "active" : "ghost", sub: f.same && twin(s)(i) ? `${i} isti` : i })),
      mark.text("m", X0 + n * 64 + 24, 82, `maska = ${f.mask}`, { cls: "strong", size: 17 })];
  };
  const at = (m, n) => range(n).filter((i) => (m >> i) & 1);

  // ---------- 1. skup viđenih ----------
  const hashSet = {
    id: "skup", tab: "1. Skup viđenih", name: "Skup viđenih", file: "hash_set", title: "Napravi sve, pa odbaci ponovljene", height: 330, fromLeft: true,
    time: "O(n · 2ⁿ)", space: "O(n · K)",
    lead: "Svaki izbor mesta je jedna maska. Od svake se napravi podskup, a <code>HashSet</code> zadrži samo prvi od jednakih.",
    pro: "Pravilo o duplikatima ne mora ni da se smišlja", con: "Pravi i hešira svaki ponovljen podskup, pa ga tek onda baci",
    why: [["Prednost", "Tačno je skoro bez razmišljanja, pa je dobra provera za ostala rešenja."], ["Zamka", "Bez uređivanja isti podskup može da stigne u dva redosleda, a skup ih tada broji kao dva."]],
    frames({ nums }) {
      const s = sort(nums), n = s.length, total = 2 ** n, f = [], items = [], first = tick();
      const snap = (o) => f.push({ items: [...items], mask: 0, ...o });
      snap({ hl: ["nums.sort_unstable();"], say: `Niz se prvo uredi. Skup poredi podskupove kao nizove, pa isti brojevi moraju uvek da dođu istim redom. Mesto 0 je krajnje desno, iznad najnižeg bita.` });
      for (let m = 0; m < total; m++) {
        const c = at(m, n).map((i) => s[i]), t = list(c), old = items.indexOf(t);
        if (old < 0) items.push(t);
        snap({ mask: m, hit: old < 0 ? items.length - 1 : old, again: old >= 0, hl: ["seen.insert(subset);"], say: old >= 0 ? (first("dup") ? `Maska ${m} daje ${code(t)}, a on je <b>već u skupu</b>. <code>insert</code> ga ne dodaje. Podskup je ipak morao da se napravi i da mu se izračuna heš, pa je taj posao bačen.` : `Maska ${m}: ${code(t)} je već tu.`) : !m ? `Maska 0 nema nijednu jedinicu: prazan podskup.` : first("new") ? `Maska ${m} uzima ${code(t)}. Takvog u skupu nema, pa se dodaje.` : `Maska ${m}: ${code(t)} je nov.` });
      }
      snap({ mask: total - 1, all: true, answer: items.map((t) => JSON.parse(t)), hl: ["seen.into_iter().collect()"], say: `Napravljeno je ${subsetsN(total)}, a zadržano ${items.length}${total > items.length ? `, dakle ${total - items.length} uzalud.` : ". Ponavljanja nema, pa skup ničemu nije poslužio."}` });
      return f;
    },
    draw: (f, { nums }) => [...maskRow(sort(nums), f), ...grid(f.items, countOf(nums), 136, (j) => (f.all ? "found" : j === f.hit ? (f.again ? "compare" : "found") : "seen"))],
    article: [
      ["Ideja", `
        <p>Maske iz zadatka <a href="../leetcode_0078_subsets/index.html#bitmaske">Subsets</a> daju svaki izbor mesta. Kad ima jednakih brojeva, nekoliko maski daje isti podskup. Najkraći put do ispravnog odgovora je da se ponovljeni odbace, a to ${concept("hashset", "<code>HashSet</code>")} radi sam.</p>`],
      ["Zašto je tačno", `
        <p>Svaki podskup nastaje bar iz jedne maske, pa ništa ne nedostaje. Skup ne čuva dva jednaka člana, pa se ništa ne ponavlja. Jedino treba obezbediti da isti podskup uvek bude i isti niz, a to radi uređivanje na početku.</p>`],
      ["Zamka koju je lako prevideti", `
        <p>Za <code>[2, 1, 2]</code> bez uređivanja maske daju i <code>[2, 1]</code> i <code>[1, 2]</code>. Za skup su to dva različita vektora, i oba ostanu. Na primeru <code>[1, 2, 2]</code>, koji je već uređen, greška se ne vidi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>)</b>, koliko god da je odgovor kratak. Za deset jednakih brojeva napravi 1.024 podskupa, a vrati 11.</p>
        <p><b>Memorija, O(n · K).</b> Skup drži sve različite podskupove. Na kraju se oni premeštaju u rezultat, ne kopiraju se.</p>`],
      ["Zašto je sporo i kad duplikata nema", `
        <p>Heš mora da pročita svaki broj u podskupu, a tabela povremeno da se proširi i sve premesti. Podrazumevani heš u Rustu je uz to namerno oprezan, da zlonamerni ulazi ne bi mogli da ga uspore. Zato je ovo rešenje nekoliko puta sporije i na različitim brojevima.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>Vec&lt;i32&gt;</code> može da bude član skupa jer ume i da se poredi i da se hešira, preko svojih članova.</li>
        <li><code>into_iter()</code> troši skup, pa vektori prelaze u rezultat bez kopiranja.</li>
        <li>Redosled u skupu je nasumičan i menja se od pokretanja do pokretanja. Zadatak to dozvoljava, a testovi rezultat moraju prvo da urede.</li></ul>`],
    ],
  };

  // ---------- 2. jedna maska po podskupu ----------
  const canonical = {
    id: "maske", tab: "2. Izabrane maske", name: "Izabrane maske", file: "canonical_masks", title: "Od jednakih se uzimaju uvek prvi", height: 330, fromLeft: true,
    time: "O(2ⁿ + n · K)", space: "O(1)",
    lead: "Isti podskup daje više maski. Dogovor da se od jednakih brojeva uvek uzimaju prvi bira tačno jednu od njih, a proverava se jednim izrazom nad bitovima.",
    pro: "Bez skupa, bez rekurzije i bez ijednog ponovljenog podskupa", con: "Pregleda svih 2ⁿ maski i kad je različitih podskupova samo nekoliko",
    why: [["Prednost", "Odluka o maski ne zavisi od ostalih, pa posao može da se podeli na više niti."], ["Mana", "Maska se odbaci brzo, ali ipak mora da se pogleda."]],
    frames({ nums }) {
      const s = sort(nums), n = s.length, total = 2 ** n, f = [], items = [], first = tick(), same = range(n).filter((i) => twin(s)(i));
      const snap = (o) => f.push({ items: [...items], mask: 0, same: true, ...o });
      let bad = 0;
      snap({ hl: ["same |= u32::from(nums[i] == nums[i - 1]) << i;"], say: `Posle uređivanja se jednom zapiše koja mesta imaju istog prethodnika. ${same.length ? `To su mesta ${same.join(", ")}, označena sa „isti“.` : "Ovde takvih nema, pa će svaka maska proći."}` });
      for (let m = 0; m < total; m++) {
        const c = at(m, n), broken = same.filter((i) => (m >> i) & 1 && !((m >> (i - 1)) & 1));
        if (broken.length) {
          bad++;
          const want = c.map((i) => s[i]);
          snap({ mask: m, broken, hl: [".filter(|mask| mask & same & !(mask << 1) == 0)"], say: first("bad") ? `Maska ${m} uzima broj ${s[broken[0]]} sa mesta ${broken[0]}, a preskače isti takav na mestu ${broken[0] - 1}. Dogovor je prekršen, pa maska otpada <b>pre nego što se podskup napravi</b>. ${code(list(want))} daje druga maska, ona koja uzima prvi.` : `Maska ${m}: mesto ${broken[0]} je uzeto, a isti broj pre njega nije. Otpada.` });
          continue;
        }
        items.push(list(c.map((i) => s[i])));
        const both = c.some((i) => same.includes(i));
        snap({ mask: m, hit: items.length - 1, hl: ["subset.push(nums[rest.trailing_zeros() as usize]);"], say: !m ? `Maska 0 je prazan podskup, i uvek poštuje dogovor.` : both && first("both") ? `Maska ${m} uzima i drugi od jednakih, ali i onaj pre njega. To je u redu: ${code(items.at(-1))} zaista ima dva ista broja.` : first("ok") ? `Maska ${m} poštuje dogovor, pa se pravi ${code(items.at(-1))}.` : `Maska ${m}: ${code(items.at(-1))}.` });
      }
      snap({ mask: total - 1, all: true, answer: items.map((t) => JSON.parse(t)), hl: [".collect()"], say: `Pregledano je ${total} maski, a ${bad} je otpalo. Ostalo je ${subsetsN(items.length)}, svaki iz tačno jedne maske.` });
      return f;
    },
    draw: (f, { nums }) => [...maskRow(sort(nums), f), ...grid(f.items, countOf(nums), 136, (j) => (f.all || j === f.hit ? "found" : "seen"))],
    article: [
      ["Ideja", `
        <p>Ako niz ima tri ista broja, podskup sa jednim od njih daju tri maske. Umesto da se sve tri naprave pa dve obrišu, unapred se odredi koja važi: ona koja uzima <b>prvi</b>. Za dva od tri važi ona koja uzima prva dva.</p>
        <p>Takav dogovor bira po jednog predstavnika iz svake grupe jednakih rezultata. Isti je onaj iz zadatka <a href="../leetcode_0047_permutations_2/index.html#oznake">Permutations II</a>, gde jednaki brojevi moraju da se troše redom.</p>`],
      ["Zašto je dovoljno gledati susede", `
        <p>„Uzeti su uvek prvi“ znači da posle preskočenog broja nema uzetog jednakog. Ako negde ima, onda između ta dva mesta postoji bar jedan par suseda u kome je levi preskočen, a desni uzet. Zato provera suseda hvata svako kršenje.</p>`],
      ["Izraz sa bitovima", `
        <pre>mask & same & !(mask << 1) == 0</pre>
        <ul><li><code>mask</code>: ovo mesto je uzeto;</li>
        <li><code>same</code>: na njemu je broj jednak prethodnom;</li>
        <li><code>mask << 1</code>: na mestu i stoji bit prethodnika, pa <code>!</code> znači da prethodnik <b>nije</b> uzet.</li></ul>
        <p>Jedinica u rezultatu je mesto na kome je dogovor prekršen. Nula znači da takvog mesta nema. Sva mesta se proveravaju odjednom, bez petlje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2<sup>n</sup> + n · K).</b> Svaka maska se pogleda, uz nekoliko operacija, a podskup se pravi samo za onih K koje prođu.</p>
        <p><b>Memorija, O(1)</b> bez rezultata: dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U Rustu <code>&</code> ima viši prioritet od <code>==</code>, pa zagrade oko celog izraza nisu potrebne. U C-u bi bez njih izraz značio nešto drugo.</li>
        <li><code>!</code> nad celim brojem okreće sve bitove. Posebnog znaka <code>~</code> nema.</li>
        <li><code>filter</code> briše podatak o broju članova, pa <code>collect</code> ne zna koliko mesta da zauzme i vektor usput raste.</li></ul>`],
    ],
  };

  // ---------- 3. vraćanje unazad ----------
  /** Stablo izbora mesta; `skip` je čvor koji se preskače, i ispod njega se ne ide. */
  function tree(s) {
    const n = s.length, nodes = []; let leaf = 0;
    const walk = (c, skip) => {
      const node = { at: c, key: "t" + c.join("_"), depth: c.length, skip }; nodes.push(node);
      const from = (c.at(-1) ?? -1) + 1, kids = skip ? [] : range(n).filter((i) => i >= from).map((i) => walk([...c, i], i > from && s[i] === s[i - 1]));
      node.x = kids.length ? (kids[0].x + kids.at(-1).x) / 2 : leaf++;
      node.kids = kids.map((k) => k.key);
      return node;
    };
    walk([], false);
    return { nodes, leaves: leaf };
  }
  const back = {
    id: "vracanje", tab: "3. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Na isto mesto ista vrednost ide samo jednom", height: 330,
    time: "O(n · K)", space: "O(n)",
    lead: "Podskup se proširuje brojevima desno od poslednjeg. Ako je ponuđeni broj jednak onom koji je na istom mestu upravo isproban, preskače se zajedno sa celom granom.",
    pro: "Ponovljene grane se ne otvaraju, a kostur prima i druga pravila", con: "Po jedan poziv funkcije za svaki podskup",
    why: [["Prednost", "Isti red koda rešava i Combination Sum II i svako nabrajanje sa jednakim brojevima."], ["Zamka", "Uslov je i > 0, gde se i broji od početka ponude, a ne od početka niza."]],
    frames({ nums }) {
      const s = sort(nums), n = s.length, f = [], done = [], skipped = [], chosen = [], first = tick();
      const snap = (o) => f.push({ chosen: [...chosen], done: [...done], skipped: [...skipped], ...o });
      const extend = (from) => {
        done.push([...chosen]);
        const i0 = chosen.at(-1), v = list(chosen.map((i) => s[i]));
        snap({ hit: true, hl: chosen.length ? ["chosen.push(x);", "found.push(chosen.clone());"] : ["found.push(chosen.clone());"], say: !chosen.length ? `Niz je uređen: ${code(list(s))}. Prvi poziv beleži prazan podskup, jer je svaki čvor stabla gotov podskup.` : i0 > 0 && s[i0] === s[i0 - 1] && first("twin") ? `Dodaje se još jedno ${s[i0]}, jednako prethodnom, i nastaje ${code(v)}. Ovo se <b>ne preskače</b>: broj je prvi u ponudi (i = 0), pa na ovom mestu još nije isproban.` : first("push") ? `Dodaje se ${s[i0]} i beleži se ${code(v)}. Dalje se nude samo brojevi desno od njega.` : `Dodaje se ${s[i0]}: ${code(v)}.` });
        for (let i = from; i < n; i++) {
          if (i > from && s[i] === s[i - 1]) {
            const key = "t" + [...chosen, i].join("_"); skipped.push(key);
            snap({ skip: key, hl: ["if i > 0 && x == rest[i - 1] {"], say: first("skip") ? `Sledeći je ${s[i]}, ali je ${s[i]} na ovom mestu <b>upravo isproban</b>. Sve što bi odavde nastalo već je nađeno, jer je prethodni imao bar isto toliko brojeva desno od sebe. Cela grana se preskače.` : `${s[i]} je i ovde već isproban, pa se preskače.` });
            continue;
          }
          chosen.push(i); extend(i + 1); chosen.pop();
          if (first("pop") && i + 1 < n) snap({ hl: ["chosen.pop();"], say: `Sve što počinje ovako je nađeno. Skida se ${s[i]}, pa na isto mesto dolazi sledeći iz ponude.` });
        }
      };
      extend(0);
      const ans = done.map((c) => c.map((i) => s[i]));
      snap({ all: true, answer: ans, hl: ["extend(&nums, &mut chosen, &mut found);"], say: `Nađeno je ${subsetsN(ans.length)}, iz isto toliko poziva. ${skipped.length ? `Preskočeno je ${skipped.length} ${plural(skipped.length, "grana", "grane", "grana")}, i nijedan podskup nije napravljen dvaput.` : "Jednakih brojeva nema, pa ništa nije preskočeno."}` });
      return f;
    },
    draw(f, { nums }) {
      const s = sort(nums), { nodes, leaves } = tree(s), w = 80, gap = Math.min(94, (W - 24 - w) / Math.max(1, leaves - 1)), x0 = W / 2 - ((leaves - 1) * gap) / 2;
      const pos = new Map(nodes.map((t) => [t.key, { x: x0 + t.x * gap, y: 46 + t.depth * 60 }])), done = new Set(f.done.map((c) => "t" + c.join("_"))), now = "t" + f.chosen.join("_");
      const onPath = (t) => !t.skip && t.at.every((v, i) => f.chosen[i] === v), out = [label("c", X0, 24, `chosen = ${list(f.chosen.map((i) => s[i]))}`), label("d", W - X0, 24, `nađeno: ${f.done.length} od ${countOf(s)}`, "end")];
      for (const t of nodes) for (const k of t.kids) { const a = pos.get(t.key), b = pos.get(k); out.push(mark.link("e" + k, a.x, a.y + 34, b.x, b.y, { state: !done.has(k) ? "dim" : !f.all && onPath(nodes.find((z) => z.key === k)) ? "active" : "idle" })); }
      for (const t of nodes) {
        const text = t.at.length ? t.at.map((i) => s[i]).join(" ") : "[ ]", p = pos.get(t.key), seen = done.has(t.key), cut = f.skipped.includes(t.key);
        out.push(mark.cell(t.key, p.x - w / 2, p.y, w, 34, cut ? `✕ ${s[t.at.at(-1)]}` : seen ? text : "", { size: text.length > 9 ? 10 : text.length > 7 ? 13 : 15, state: cut ? (f.skip === t.key ? "compare" : "dim") : !seen ? "ghost" : f.all ? "found" : t.key === now ? (f.hit ? "found" : "active") : onPath(t) ? "active" : "seen" }));
      }
      return out;
    },
    article: [
      ["Ideja", `
        <p>Kostur je isti kao u zadatku <a href="../leetcode_0078_subsets/index.html#vracanje">Subsets</a>: svaki čvor stabla je podskup, a deca ga proširuju brojevima desno od poslednjeg. Dodat je jedan uslov, opisan na stranici ${concept("preskakanje-duplikata", "Preskakanje duplikata")}.</p>
        <p>Braća u stablu su različiti izbori za <b>isto mesto</b> u podskupu. Dva brata sa istom vrednošću vode u iste podskupove, pa je dovoljan prvi.</p>`],
      ["Zašto se ništa ne izgubi", `
        <p>Neka su na mestima 1 i 2 jednaki brojevi. Grana koja kreće od mesta 1 za nastavak ima sve što i ona od mesta 2, i još sam broj sa mesta 2. Zato je sve iz druge grane već nađeno u prvoj.</p>`],
      ["Zašto uslov nije samo „isti kao prethodni“", `
        <p>Za <code>[1, 2, 2]</code> posle izbora prve dvojke u ponudi ostaje druga. Ona jeste jednaka izabranoj, ali je u ponudi <b>prva</b>, sa i = 0. Na tom mestu još ništa nije isprobano, i tako nastaje <code>[2, 2]</code>.</p>
        <p>Preskače se samo kad je jednaka vrednost bila u istoj petlji, jedan korak ranije. To je cela razlika između ispravnog rešenja i onog koje izgubi podskupove sa ponovljenim brojevima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K).</b> Poziva je tačno koliko i podskupova, a svaki kopira najviše n brojeva i prođe kroz najviše n ponuđenih. Uređivanje je zanemarljivo.</p>
        <p><b>Memorija, O(n)</b> bez rezultata: spisak u izradi i najviše n otvorenih poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pošto poziv dobija ${concept("isecak", "isečak")} <code>&rest[i + 1..]</code>, mesto i se u svakom pozivu broji od nule. Zato je uslov <code>i > 0</code>, bez poređenja sa početnim mestom koje se obično piše u drugim jezicima.</li>
        <li>Redosled u uslovu je bitan: <code>i > 0</code> mora prvo, jer bi <code>rest[i - 1]</code> za i = 0 prekinulo program.</li>
        <li><code>push</code>, rekurzija, <code>pop</code>: posle svakog povratka je <code>chosen</code> isti kao pre poziva.</li></ul>`],
      ["Gde se isti red koda već pojavio", `
        <p>U zadatku <a href="../leetcode_0040_combination_sum_2/index.html#vracanje">Combination Sum II</a>, gde se uz njega gleda i zbir. Kad se jednom razume, rešava celu porodicu zadataka u kojima se brojevi ponavljaju, a rezultat ne sme.</p>`],
    ],
  };

  // ---------- 4. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "4. Udvostručavanje", name: "Udvostručavanje", file: "doubling", best: true, technique: ["Doubling", "Skipping duplicates", "Sorting"], title: "Ponovljen broj proširuje samo najnovije", height: 330, fromLeft: true,
    time: "O(n · K)", space: "O(1)",
    lead: "Svaki broj kopira dosadašnje podskupove i dodaje im se na kraj. Ako je jednak prethodnom, kopiraju se samo oni koji su nastali u prethodnom krugu.",
    pro: "Dve petlje, bez rekurzije, i svaki podskup se napravi tačno jednom", con: "Svi podskupovi moraju da budu u memoriji da bi se pravili novi",
    why: [["Zašto je izabrano", "Najmanja složenost i vremena i dodatne memorije, a za duže nizove i najbrže."], ["Zamka", "Granica najnovijih se pamti pre petlje, jer spisak u njoj raste."]],
    frames({ nums }) {
      const s = sort(nums), n = s.length, f = [], found = [[]], first = tick(); let newest = 0;
      const snap = (o) => f.push({ items: found.map(list), ...o });
      snap({ now: -1, hl: ["= vec![Vec::new()];"], say: `Niz je uređen: ${code(list(s))}. U spisku je na početku samo prazan podskup.` });
      s.forEach((x, k) => {
        const rep = k > 0 && x === s[k - 1], from = rep ? newest : 0, old = found.length, step = old - from > 4 ? 2 : 1;
        newest = old;
        snap({ now: k, from, old, base: true, hl: rep ? ["let from = if repeated { newest } else { 0 };"] : ["let repeated = i > 0 && x == nums[i - 1];"], say: rep ? (first("rep") ? `Na redu je opet ${x}. Kad bi se proširili svi, od prvih ${from} bi ponovo nastalo ono što je već napravljeno u prethodnom krugu. Zato se kreće od mesta ${from}: proširuju se samo <b>najnoviji</b>, oni koji već imaju prethodno ${x}.` : `Opet ${x}, pa se proširuju samo najnoviji, od mesta ${from}.`) : first("new") ? `Na redu je ${x}. Pre njega nema istog broja, pa se proširuju svi podskupovi, od mesta 0.` : `${x} je nov broj, pa se proširuju svi: ${old}.` });
        for (let j = from; j < old; j += step) {
          const last = Math.min(old, j + step) - 1, made = [];
          for (let q = j; q <= last; q++) { found.push([...found[q], x]); made.push(found.length - 1); }
          snap({ now: k, from, old, src: range(last - j + 1).map((q) => j + q), made, hl: ["longer.extend_from_slice(old);", "longer.push(x);"], say: first("copy") ? `Kopira se ${code(list(found[j]))} i dodaje se ${x}: nastaje ${code(list(found[made[0]]))}. Original ostaje, kao podskup bez ovog broja.` : `Nastaje ${made.map((q) => code(list(found[q]))).join(" i ")}.` });
        }
      });
      snap({ now: n, all: true, answer: found.map((c) => [...c]), hl: ["for (i, &x) in nums.iter().enumerate()"], say: `Brojevi su potrošeni. U spisku je ${subsetsN(found.length)}, a nijedan nije ni pravljen dvaput ni brisan.` });
      return f;
    },
    draw: (f, { nums }) => { const s = sort(nums); return [label("t", X0, 24, "nums, uređen"), ...row(s, 36, (i) => (i === f.now ? "active" : i < f.now ? "seen" : "idle"), twin(s)),
      ...(f.src ? [mark.text("s", X0 + s.length * 64 + 24, 64, `${f.items[f.src[0]]} + ${s[f.now]} → ${f.items[f.made[0]]}`, { cls: "strong", size: 16 })] : []),
      label("c", X0, 122, `podskupova: ${f.items.length}`), ...grid(f.items, countOf(s), 134, (j) => (f.all ? "found" : f.src?.includes(j) ? "compare" : f.made?.includes(j) ? "found" : f.old == null ? "seen" : j >= f.old ? "active" : j < f.from ? "dim" : f.base ? "compare" : "seen"))]; },
    article: [
      ["Ideja", `
        <p>U zadatku <a href="../leetcode_0078_subsets/index.html#udvostrucavanje">Subsets</a> svaki broj udvostruči spisak: stari podskupovi ostanu, a uz njih dođu kopije sa novim brojem. Ako je broj jednak prethodnom, deo tih kopija već postoji. Dovoljno je kopirati samo podskupove iz prethodnog kruga.</p>`],
      ["Zašto baš najnoviji", `
        <p>Pred drugo x, spisak ima dva dela. Stariji su nastali pre prvog x i nemaju nijedno. Najnoviji su nastali sa prvim x.</p>
        <p>Kad bi se drugo x dodalo starijima, dobilo bi se „stariji uz jedno x“, a to su upravo najnoviji. Kad se doda najnovijima, dobije se „stariji uz dva x“, čega još nema. Zato se prvi preskaču, a drugi proširuju. Za treće x važi isto, samo su najnoviji oni sa dva.</p>`],
      ["Veza sa brojem podskupova", `
        <p>Vrednost koja se javlja c puta doda spisku c delova, svaki dug koliko i spisak pre nje. Spisak se dakle množi sa c + 1, i tako se dobija proizvod iz teksta zadatka. Kad su svi različiti, svako množenje je sa 2, i ${concept("udvostrucavanje", "udvostručavanje")} je doslovno.</p>`],
      ["Zamka: kada se pamti granica", `
        <p><code>newest</code> se prvo pročita (odakle početi u ovom krugu), pa tek onda promeni (odakle početi u sledećem). Obrnutim redom bi petlja za ponovljen broj bila prazna, i podskupovi sa dva ista broja ne bi nikad nastali.</p>
        <p><code>newest</code> mora da se postavi i za broj koji nije ponovljen. Inače bi prvi ponovljen broj posle njega krenuo od pogrešnog mesta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K).</b> Svaki od K podskupova se napravi jednom, kopiranjem najviše n brojeva. Bolje ne može, jer toliko traje i samo ispisivanje.</p>
        <p><b>Memorija, O(1)</b> bez rezultata: jedan broj za granicu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for j in from..newest</code> izračuna granice jednom, pa dodavanje u <code>found</code> ne produžava petlju.</li>
        <li><code>old</code> je pozajmica iz <code>found</code>, ali se poslednji put koristi pre <code>found.push</code>, pa je to dozvoljeno.</li>
        <li>${concept("with-capacity", "<code>with_capacity(old.len() + 1)</code>")} zauzme tačno koliko treba. Sa <code>clone</code>, pa <code>push</code>, svaka kopija bi se odmah selila u veći blok.</li></ul>`],
    ],
  };

  LC.start({
    number: 90, title: "Subsets II", difficulty: "Srednje", url: "https://leetcode.com/problems/subsets-ii/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Svi različiti podskupovi niza u kome brojevi mogu da se ponavljaju",
      topics: ["Array", "Bit manipulation", "Subsets", "Recursion"],
      techniques: ["Bitmask", "Skipping duplicates", "Recursion", "Sorting", "Doubling", "Backtracking"],
      structures: ["HashSet", "Vec"],
      rust: ["clone", "enumerate", "extend", "Slice", "Bit shifts", "push and pop", "trailing_zeros and count_ones", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 18 }],
      presets: [
        { label: "Tri ista, bez reda", values: { nums: "2, 1, 2, 2" } },
        { label: "LeetCode 1: dva ista", values: { nums: "1, 2, 2" } },
        { label: "LeetCode 2: jedan broj", values: { nums: "0" } },
        { label: "Dva para", values: { nums: "5, -3, 5, -3" } },
        { label: "Svi isti", values: { nums: "4, 4, 4, 4" } },
        { label: "Svi različiti", values: { nums: "4, 1, 7, 3" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); return +t || 0; });
        if (nums.length < 1 || nums.length > 4) throw new Error("Za prikaz treba od 1 do 4 broja (zadatak dozvoljava do 10).");
        if (nums.some((x) => Math.abs(x) > 10)) throw new Error("Brojevi su između -10 i 10.");
        return { nums };
      },
      random(rnd) {
        const pool = range(1 + Math.floor(rnd() * 4)).map(() => Math.floor(rnd() * 21) - 10);
        return { nums: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pool[Math.floor(rnd() * pool.length)]) };
      },
      /** Nezavisno od scena: broj je proizvod (c + 1), svi su različiti, i nijedan ne troši više nego što niz ima. */
      valid({ nums }, ans) {
        const times = (c, x) => c.filter((y) => y === x).length;
        return ans.length === countOf(nums) && new Set(ans.map((c) => String(sort(c)))).size === ans.length && ans.every((c) => c.every((x) => times(c, x) <= times(nums, x)));
      },
    },
    scenes: [task, hashSet, canonical, back, doubling],
    compare: {
      nLabel: "dužina niza",
      race: [4, 8, 10],
      layouts: [["distinct", "različiti brojevi"], ["pairs", "svaki dvaput"], ["equal", "svi jednaki"]],
      benchNote: "Medijana 21 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u zasebnom procesu. Pravljenje rezultata se meri, a njegovo oslobađanje ne. Zadatak dozvoljava do 10 brojeva, a 14 je tu samo da se vidi dalji rast.",
      verdictTitle: "Izabrano: udvostručavanje",
      verdict(bench, num) {
        const cell = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : v < 1e6 ? `${round(v / 1e3)} µs` : `${round(v / 1e6)} ms`), x = (p, r) => num(p / r < 10 ? Math.round((p / r) * 10) / 10 : Math.round(p / r)), pct = (p, r) => Math.round((p / r - 1) * 100);
        const diff = (p, r) => (Math.abs(pct(p, r)) < 3 ? "izjednačeno" : pct(p, r) > 0 ? `${pct(p, r)} % sporije` : `${-pct(p, r)} % brže`);
        const d = cell("distinct", 10), p = cell("pairs", 10), e = cell("equal", 10), names = { distinct: "različiti", pairs: "svaki dvaput", equal: "svi jednaki" };
        // Porazi veći od 5 %: za svako rešenje koliko ih je i koji je najveći.
        const lost = [["canonical_masks", "izabranih maski"], ["backtracking", "vraćanja unazad"]].flatMap(([key, name]) => {
          const all = Object.keys(names).flatMap((l) => bench[l].filter((r) => r.n <= 10 && r.doubling > r[key] * 1.05).map((r) => ({ l, r, by: r.doubling / r[key] })));
          if (!all.length) return [];
          const worst = all.sort((a, b) => b.by - a.by)[0], sizes = [...new Set(all.map((a) => a.r.n))].sort((a, b) => a - b);
          return [`od ${name} za n = ${sizes.join(", ")}, najviše ${pct(worst.r.doubling, worst.r[key])} % (${names[worst.l]}, n = ${worst.r.n}: ${time(worst.r[key])} prema ${time(worst.r.doubling)})`];
        });
        return `<p>Za 10 brojeva, najviše koliko zadatak dozvoljava, udvostručavanje traži ${time(d.doubling)} kad su svi različiti, ${time(p.doubling)} kad se svaki javlja dvaput, a ${time(e.doubling)} kad su svi jednaki. Vreme prati veličinu odgovora, a ne 2<sup>n</sup>. Vraćanje unazad ima istu složenost, ali traži dodatnu memoriju za pozive.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> za 10 brojeva je ${diff(d.backtracking, d.doubling)} na različitim, ${diff(p.backtracking, p.doubling)} na parovima i ${diff(e.backtracking, e.doubling)} na jednakim. Pravi je izbor čim zadatak doda još neko pravilo.</li>
        <li><b>Zašto ne izabrane maske:</b> na različitim brojevima su ${diff(d.canonical_masks, d.doubling)}, ali na jednakim ${x(e.canonical_masks, e.doubling)} puta sporije, jer i tada pregledaju svih 1.024.</li>
        <li><b>Zašto ne skup viđenih:</b> ${x(d.hash_set, d.doubling)} puta sporije na različitim, a ${x(e.hash_set, e.doubling)} puta na jednakim brojevima.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "u ovom merenju nigde za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Obriši ili nemoj ni da napraviš", `
          <p>Sva četiri rešenja polaze od načina iz zadatka <a href="../leetcode_0078_subsets/index.html">Subsets</a>. Razlikuju se po tome <b>kada</b> primete da se podskup ponavlja:</p>
          <table><thead><tr><th>Rešenje</th><th>Kada se višak primeti</th><th>Deset jednakih brojeva</th></tr></thead><tbody>
          <tr><td>Skup viđenih</td><td>kad je podskup gotov</td><td>1.024 podskupa napravljeno</td></tr>
          <tr><td>Izabrane maske</td><td>pre pravljenja podskupa</td><td>1.024 maske, 11 podskupova</td></tr>
          <tr><td>Vraćanje unazad</td><td>pre ulaska u granu</td><td>11 poziva</td></tr>
          <tr><td>Udvostručavanje</td><td>pre petlje, za ceo krug</td><td>11 podskupova</td></tr></tbody></table>
          <p>Što se ranije primeti, manje se posla baci.</p>`],
        ["Isto pravilo u tri oblika", `
          <p>Izabrane maske, vraćanje unazad i udvostručavanje koriste isti dogovor: od jednakih brojeva uzimaju se uvek prvi. U maskama je to izraz nad bitovima, u rekurziji preskakanje jednakog brata, a u udvostručavanju početak petlje. Sva tri traže da jednaki brojevi stoje jedan do drugog, pa sva tri počinju uređivanjem.</p>`],
        ["Kako čitati grafikon", `
          <p>Na <b>različitim brojevima</b> su tri brza rešenja skoro zalepljena, jer duplikata nema i sva prave isto. Na <b>jednakim brojevima</b> se razdvoje: skup i maske i dalje rastu kao 2<sup>n</sup>, a druga dva skoro da i ne rastu, jer podskupova ima samo n + 1.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju svi podskupovi, u memoriji:</b> udvostručavanje.</li>
          <li><b>Postoji još neko pravilo</b>, zbir ili najveća dužina: vraćanje unazad, jer jedino ono može da preskoči i granu koja ne vodi nikud.</li>
          <li><b>Podskupovi se obrađuju jedan po jedan, možda na više niti:</b> izabrane maske.</li>
          <li><b>Treba brza provera drugog rešenja:</b> skup viđenih.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje vrednosti.</b> Prvo se prebroji koliko puta se koja javlja, pa se za svaku bira od 0 do c primeraka. To je udvostručavanje sa drugačije napisanom petljom: umesto granice najnovijih, unutrašnja petlja po broju primeraka.</li>
          <li><b>Uzmi ili preskoči.</b> Dva poziva za svaki broj, a posle preskakanja se preskaču i svi jednaki. Isto stablo kao kod vraćanja unazad, sa više poziva.</li>
          <li><b>Uređivanje rezultata i <code>dedup</code>.</b> Umesto skupa, svi podskupovi se poređaju i susedni jednaki se izbace. Ista ideja kao skup viđenih: prvo se sve napravi.</li></ul>`],
      ],
    },
  });
})();
