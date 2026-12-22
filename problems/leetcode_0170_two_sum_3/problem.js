// Two Sum III - Data structure design: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je spisak naredbi, a svaka scena ih izvršava
// redom nad svojom strukturom.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;

  // ---------- zajedničko ----------
  const OW = 58, OG = 4, SY = 14, SH = 32;
  const opX = (i, n) => (W - (n * (OW + OG) - OG)) / 2 + i * (OW + OG);
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const opShort = (o) => `${o.op} ${show(o.val)}`;
  const opCode = (o) => `${o.op}(${show(o.val)})`;
  const yes = (b) => (b ? "true" : "false");
  const CW = 52, CG = 8, ROW = 150;

  /** Traka sa naredbama na vrhu: tekuća je aktivna, a ispod izvršenih find stoji odgovor. */
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, opX(i, ops.length), SY, OW, SH, opShort(o), {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? ops.length) ? "seen" : "idle",
    sub: f.out?.[i] != null ? `→ ${yes(f.out[i])}` : "",
  }));
  /** Najviše brojeva koliko ih spisak doda, da mesta budu stalna kroz sve kadrove. */
  const adds = (ops) => Math.max(2, ops.filter((o) => o.op === "add").length);
  const cellX = (k, d) => (W - (d * (CW + CG) - CG)) / 2 + k * (CW + CG);
  const cellMid = (k, d) => cellX(k, d) + CW / 2;
  /** Red polja sa stalnim mestima; svaki broj ima ključ po rednom broju svog add. */
  function cells(items, d, look, prefix = "e") {
    const m = [];
    for (let k = 0; k < d; k++) m.push(mark.cell("slot" + prefix + k, cellX(k, d), ROW, CW, 44, "", { state: "ghost" }));
    items.forEach((it, k) => m.push(mark.cell(prefix + it.id, cellX(k, d), ROW, CW, 44, it.text, { size: 17, sub: it.sub ?? "", ...look(it, k) })));
    return m;
  }
  const label = (key, text, d, y = ROW - 56) => mark.text(key, Math.max(24, Math.min(cellX(0, d), W / 2 - 150)), y, text, { cls: "label", size: 14 });
  const formula = (t, y = 290) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const under = (key, k, d, text, state = "active") => mark.pointer(key, cellMid(k, d), ROW + 70, text, { state });

  /** Nezavisan uzor: broj primeraka svakog broja; vraća LeetCode izlaz bez konstruktora. */
  function reference(ops) {
    const count = new Map(), out = [];
    for (const o of ops) {
      if (o.op === "add") { count.set(o.val, (count.get(o.val) ?? 0) + 1); out.push(null); continue; }
      out.push([...count].some(([a, c]) => (o.val - a === a ? c >= 2 : count.has(o.val - a))));
    }
    return out;
  }
  const answerText = (out) => `[null, ${out.map((v) => (v == null ? "null" : yes(v))).join(", ")}]`;
  const done = (out) => out.map((v) => v ?? null);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Napravi strukturu sa dve naredbe: <code>add(number)</code> dodaje broj, a <code>find(value)</code> kaže da li dva dodata broja, na različitim mestima, daju zbir <code>value</code>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je ${`<a href="../leetcode_0001_two_sum/index.html">Two Sum</a>`} kao struktura koja živi duže: brojevi stižu jedan po jedan, a pitanja o zbiru dolaze između njih, i svako se odnosi na brojeve dodate do tog trenutka. Ne traže se indeksi, nego samo da ili ne.</p>
        <p>LeetCode daje kostur strukture <code>TwoSum</code> i redom poziva njene metode:</p>
        <pre>["TwoSum", "add", "add", "add", "find", "find"]
[[],       [1],   [3],   [5],   [4],    [7]]
izlaz: [null, null, null, null, true, false]</pre>
        <p><code>null</code> stoji za konstruktor i za svaki <code>add</code>, jer ne vraćaju ništa. 4 = 1 + 3, a 7 se ne može dobiti: 2 + 5 bi radilo, ali 2 nije dodat.</p>
        <p>Zadatak je na LeetCode-u zaključan (premium), pa su tekst i ograničenja ovde po sećanju.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojevi su od −10<sup>5</sup> do 10<sup>5</sup></b>, pa je svaki zbir dva broja između −2 · 10<sup>5</sup> i 2 · 10<sup>5</sup>. Na ovome počiva četvrto rešenje.</li>
        <li><b><code>value</code> je ceo opseg <code>i32</code>.</b> Račun <code>value − x</code> zato može da izađe iz <code>i32</code>: za <code>value = 2.147.483.647</code> i <code>x = −5</code>.</li>
        <li><b>Najviše 10<sup>4</sup> poziva</b> ukupno, i <code>add</code> i <code>find</code>.</li>
        <li><b>Isti broj se može dodati više puta.</b></li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Polovina se traži dvaput.</b> Posle jednog <code>add(3)</code>, <code>find(6)</code> je <code>false</code>: 3 bi morao da se upari sam sa sobom. Posle drugog <code>add(3)</code> postaje <code>true</code>. Zato nije dovoljan skup brojeva, nego treba znati i koliko puta je koji dodat. Početni primer to proverava.</li>
        <li><b>Prelivanje</b> u <code>value − x</code>.</li>
        <li><b>Šta je češće.</b> Svako rešenje jednu naredbu čini jeftinom, a drugu skupom. Bez znanja koliko će biti kojih poziva, nijedno nije najbolje u svemu.</li></ul>`],
      ["Četiri načina", `
        <ol><li><b>Svi parovi:</b> brojevi u <code>Vec</code>, <code>find</code> proba svaki par. <code>add</code> O(1), <code>find</code> O(n²).</li>
        <li><b>Uređen niz:</b> <code>add</code> umeće na pravo mesto, <code>find</code> steže sa oba kraja. Oba O(n).</li>
        <li><b>Mapa broj → koliko puta:</b> <code>add</code> O(1), <code>find</code> za svaki različit broj traži dopunu, O(n).</li>
        <li><b>Svi zbirovi unapred:</b> <code>add</code> upiše zbir novog broja sa svakim ranijim, O(n), a <code>find</code> samo pročita jedan bit, O(1).</li></ol>`],
    ],
    frames({ ops }) {
      const out = [], f = [], nums = [];
      let id = 0;
      f.push({ nums: [], out: [], say: "Struktura je prazna. Na vrhu su naredbe koje LeetCode poziva redom; ispod izvršenih <code>find</code> piše šta su vratile." });
      ops.forEach((o, i) => {
        if (o.op === "add") { nums.push({ id: id++, val: o.val }); out[i] = null; f.push({ at: i, nums: [...nums], out: [...out], hit: [nums.at(-1).id], say: `<code>${opCode(o)}</code> dodaje ${show(o.val)}.${nums.filter((e) => e.val === o.val).length === 2 ? ` Broj ${show(o.val)} je sada dodat dvaput, pa od sada postoji i zbir ${show(2 * o.val)}.` : ""}` }); return; }
        const r = reference(ops.slice(0, i + 1)).at(-1); out[i] = r;
        let pair = null;
        for (let a = 0; a < nums.length && !pair; a++) for (let b = a + 1; b < nums.length; b++) if (nums[a].val + nums[b].val === o.val) { pair = [nums[a].id, nums[b].id]; break; }
        const self = !r && nums.some((e) => 2 * e.val === o.val) ? nums.find((e) => 2 * e.val === o.val) : null;
        f.push({ at: i, nums: [...nums], out: [...out], hit: pair ?? (self ? [self.id] : []), ok: r, self: !!self, say: r ? `<code>${opCode(o)}</code>: ${show(nums.find((e) => e.id === pair[0]).val)} + ${show(nums.find((e) => e.id === pair[1]).val)} = ${show(o.val)}, pa je odgovor <code>true</code>.` : self ? `<code>${opCode(o)}</code>: zamka. ${show(self.val)} + ${show(self.val)} = ${show(o.val)}, ali ${show(self.val)} je dodat samo jednom, a isti broj ne može da se upari sam sa sobom. Odgovor je <code>false</code>.` : `<code>${opCode(o)}</code>: nijedan par dodatih brojeva ne daje ${show(o.val)}. Odgovor je <code>false</code>.` });
      });
      f.push({ nums: [...nums], out: [...out], answer: done(out), say: `LeetCode izlaz je <code>${answerText(out)}</code>. Pitanje je koliko posla ide u <code>add</code>, a koliko u <code>find</code>: rešenja tu cenu dele različito.` });
      return f;
    },
    draw(f, { ops }) {
      const d = adds(ops), m = [...strip(f, ops), label("l1", "dodati brojevi, redom", d)];
      m.push(...cells(f.nums.map((e) => ({ id: e.id, text: show(e.val) })), d, (e) => ({ state: f.hit?.includes(e.id) ? (f.ok ? "found" : f.self ? "compare" : "active") : "idle" })));
      if (f.self) m.push(mark.text("self", W / 2, ROW + 90, "2 × isti broj", { anchor: "middle", cls: "strong", size: 16 }));
      return m;
    },
  };

  // ---------- 1. svi parovi ----------
  const allPairs = {
    id: "svi_parovi", tab: "1. Svi parovi", name: "Svi parovi", file: "all_pairs", title: "Pamti sve; pri find probaj svaki par", height: 330,
    time: "O(n²)", space: "O(n)",
    lead: "Brojevi idu u običan <code>Vec</code>. <code>find</code> radi grubu silu iz Two Sum: svaki par, dok ne nađe zbir. Ovde je n broj dodatih brojeva, a vreme je za jedan <code>find</code>.",
    pro: "add je samo push; nema zamke sa istim brojem", con: "find je O(n²): za 5.000 brojeva 12,5 miliona parova",
    why: [["Prednost", "Najjednostavnije, i očigledno tačno: služi kao merilo."], ["Mana", "Svaki find iznova prolazi sve parove i ništa ne pamti."]],
    article: [
      ["Ideja", `
        <p>Struktura samo pamti brojeve. Kad stigne pitanje, ${concept("gruba-sila", "gruba sila")}: svaki broj se sabira sa svakim posle njega.</p>`],
      ["Zašto je tačno", `
        <p>Proverava se svaki par mesta <code>(i, j)</code> sa <code>i &lt; j</code>, pa se pokrije svaki par različitih elemenata. Isti broj dodat dvaput je na dva mesta, pa se njegov zbir sa samim sobom pravilno pronalazi; dodat jednom, ne uparuje se sa sobom, jer <code>j</code> kreće od <code>i + 1</code>.</p>`],
      ["Složenost", `
        <p><b><code>add</code>, O(1).</b> <b><code>find</code>, O(n²):</b> n·(n − 1)/2 parova kad odgovor nije nađen. Za 10<sup>4</sup> poziva, pola <code>add</code> i pola <code>find</code>, to je u najgorem slučaju desetine milijardi sabiranja: na LeetCode-u ne prolazi.</p>
        <p><b>Memorija, O(n):</b> 4 bajta po broju.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad brojeva ima desetak. Tada je ovo jednako brzo kao sve ostalo, a kraće od svega. U merenju je do 30 poziva najbrže ili izjednačeno sa uređenim nizom.</p>`],
      ["Zamke", `
        <ul><li><b>Zbir ne može da se prelije</b>: oba broja su u [−10<sup>5</sup>, 10<sup>5</sup>]. Ali poređenje sa <code>value</code> je u redu samo zato što je i <code>value</code> <code>i32</code>; nema oduzimanja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>find</code> prima <code>&amp;self</code>, jer ne menja strukturu; tako ga piše i LeetCode kostur.</li>
        <li><code>impl Default</code> je zbog Clippy-ja: javna struktura sa <code>new()</code> bez argumenata treba i ${concept("default", "Default")}.</li></ul>`],
    ],
    frames({ ops }) {
      const out = [], nums = [], f = [{ nums: [], out: [], hl: ["numbers: Vec::new()"], say: "Prazan <code>Vec</code>. Ovde se brojevi samo pamte, redom kojim stižu." }];
      let id = 0;
      ops.forEach((o, i) => {
        if (o.op === "add") { nums.push({ id: id++, val: o.val }); out[i] = null; f.push({ at: i, nums: [...nums], out: [...out], fresh: nums.at(-1).id, hl: ["self.numbers.push(number)"], say: `<code>${opCode(o)}</code>: samo <code>push</code> na kraj. Nikakav drugi posao.` }); return; }
        let c = 0, hit = null;
        const n = nums.length;
        for (let a = 0; a < n && !hit; a++) {
          const js = [];
          for (let b = a + 1; b < n; b++) { c++; js.push(b); if (nums[a].val + nums[b].val === o.val) { hit = [a, b]; break; } }
          if (js.length && !hit) f.push({ at: i, nums: [...nums], out: [...out], a, js, c, hl: ["self.numbers[i] + self.numbers[j] == value"], say: `<code>${opCode(o)}</code>: ${show(nums[a].val)} se sabira sa svima desno od sebe (${js.map((b) => show(nums[b].val)).join(", ")}). Nijedan zbir nije ${show(o.val)}.${c === js.length && n > 2 ? " Tako za svaki broj, pa je jedan find O(n²)." : ""}` });
        }
        out[i] = !!hit;
        if (hit) f.push({ at: i, nums: [...nums], out: [...out], a: hit[0], js: [hit[1]], ok: true, c, hl: ["return true"], say: `<code>${opCode(o)}</code>: ${show(nums[hit[0]].val)} + ${show(nums[hit[1]].val)} = ${show(o.val)}, posle ${c} ${c === 1 ? "para" : "parova"}. Vraća <code>true</code>.` });
        else f.push({ at: i, nums: [...nums], out: [...out], c, hl: ["false"], say: `<code>${opCode(o)}</code>: proverenih ${c} parova, nijedan nema zbir ${show(o.val)}. Vraća <code>false</code>. Netačan odgovor je najskuplji: mora se proveriti baš svaki par.` });
      });
      f.push({ nums: [...nums], out: [...out], answer: done(out), hl: ["numbers: Vec::new()"], say: `Gotovo: <code>${answerText(out)}</code>. Svaki <code>add</code> je bio jedan upis, a svaki <code>find</code> je počinjao ispočetka.` });
      return f;
    },
    draw(f, { ops }) {
      const d = adds(ops), m = [...strip(f, ops), label("l1", "numbers: Vec<i32>", d)];
      m.push(...cells(f.nums.map((e, k) => ({ id: e.id, text: show(e.val), k })), d, (e) => ({ state: e.k === f.a ? (f.ok ? "found" : "active") : f.js?.includes(e.k) ? (f.ok ? "found" : "compare") : e.id === f.fresh ? "active" : "idle" })));
      if (f.a != null) { m.push(under("i", f.a, d, "i", f.ok ? "found" : "active")); f.js.forEach((b) => m.push(mark.arc("p" + b, cellMid(f.a, d), cellMid(b, d), ROW - 4, { state: f.ok ? "found" : "compare", lift: 24 }))); }
      if (f.c != null) m.push(...formula(`provereno parova: ${f.c}`));
      return m;
    },
  };

  // ---------- 2. uređen niz ----------
  const sorted = {
    id: "uredjen_niz", tab: "2. Uređen niz", name: "Uređen niz", file: "sorted_vec", title: "Drži niz uređen; pri find steži sa oba kraja", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "<code>add</code> polovljenjem nađe mesto i umetne broj, pa je niz uvek uređen. <code>find</code> je onda zadatak 167: dva pokazivača sa krajeva, O(n).",
    pro: "Oba poziva O(n), uz najmanje memorije; umetanje je jedno kopiranje bloka", con: "I add i find su O(n): ni jedan nije jeftin",
    why: [["Prednost", "Brojevi su gusto jedan do drugog, pa je i pomeranje pri umetanju i prolaz pri find vrlo brz."], ["Mana", "add pomera u proseku pola niza."]],
    article: [
      ["Ideja", `
        <p>Find nad uređenim nizom je rešen problem: ${`<a href="../leetcode_0167_two_sum_sorted/index.html#dva_pokazivaca">dva pokazivača iz zadatka 167</a>`}. Zato se niz drži uređenim sve vreme: svaki novi broj ide pravo na svoje mesto.</p>
        <p>Mesto se nađe polovljenjem (${concept("partition-point", "partition_point")}), a ${concept("vec-insert", "Vec::insert")} pomeri sve desno od njega za jedno mesto.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog <code>add</code> niz je uređen: novi broj ide iza svih manjih ili jednakih, a ispred svih većih. Nad uređenim nizom dva pokazivača ne preskaču par (dokaz je u zadatku 167). <code>l &lt; r</code> čuva da se broj ne upari sam sa sobom, a isti broj dodat dvaput stoji na dva mesta.</p>`],
      ["Složenost", `
        <p><b><code>add</code>, O(n):</b> polovljenje je O(log n), ali umetanje pomera sve iza mesta. <b><code>find</code>, O(n):</b> najviše n − 1 koraka.</p>
        <p><b>Memorija, O(n):</b> 4 bajta po broju, najmanje od svih rešenja osim prvog.</p>`],
      ["Zašto je brže nego što O(n) zvuči", `
        <p>Pomeranje pri umetanju je jedno kopiranje susednih bajtova (<code>memmove</code>), koje procesor radi po 32 bajta odjednom. I dva pokazivača čitaju niz po redu, što je najbrži mogući pristup memoriji. Zato je ovo u merenju, kad je <code>add</code> mnogo više nego <code>find</code>, od 100 poziva naviše najbrže rešenje, brže i od mape, iako je <code>add</code> ovde O(n), a tamo O(1).</p>`],
      ["Zamke", `
        <ul><li><b><code>partition_point(|&amp;x| x &lt;= number)</code></b> daje mesto iza svih jednakih; i <code>&lt;</code> bi radilo, samo bi novi broj stao ispred jednakih.</li>
        <li><b>Manje od dva broja:</b> <code>len() - 1</code> nad praznim nizom bi se prelio, pa se taj slučaj vraća odmah.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>self.sorted.insert(at, number)</code> pomera rep niza i upisuje broj; ako nema mesta, <code>Vec</code> se prvo poveća.</li>
        <li><code>add</code> menja strukturu, pa prima <code>&amp;mut self</code>; <code>find</code> samo čita.</li></ul>`],
    ],
    frames({ ops }) {
      const out = [], f = [];
      let st = [], id = 0;
      f.push({ st, out: [], hl: ["sorted: Vec::new()"], say: "Prazan niz, koji će uvek biti uređen od najmanjeg." });
      ops.forEach((o, i) => {
        if (o.op === "add") {
          const at = st.filter((e) => e.val <= o.val).length;
          f.push({ at: i, st, out: [...out], place: at, hl: ["partition_point"], say: `<code>${opCode(o)}</code>: polovljenjem se traži prvo mesto sa brojem većim od ${show(o.val)}. To je mesto ${at}${at === st.length ? ", na kraju" : ""}.` });
          st = [...st.slice(0, at), { id: id++, val: o.val }, ...st.slice(at)]; out[i] = null;
          f.push({ at: i, st, out: [...out], fresh: st[at].id, hl: ["self.sorted.insert(at, number)"], say: `${show(o.val)} ulazi na mesto ${at}${at < st.length - 1 ? `, a ${st.length - 1 - at} ${st.length - 1 - at === 1 ? "broj desno se pomera" : "brojeva desno se pomeraju"} za jedno mesto. To pomeranje je cena ovog rešenja` : "; ništa ne mora da se pomera"}.` });
          return;
        }
        if (st.length < 2) { out[i] = false; f.push({ at: i, st, out: [...out], hl: ["self.sorted.len() < 2"], say: `<code>${opCode(o)}</code>: manje od dva broja, pa para nema. <code>false</code>.` }); return; }
        let l = 0, r = st.length - 1, ok = false;
        while (l < r) {
          const sum = st[l].val + st[r].val;
          if (sum === o.val) { ok = true; out[i] = true; f.push({ at: i, st, out: [...out], l, r, ok, hl: ["return true"], say: `<code>${opCode(o)}</code>: ${show(st[l].val)} + ${show(st[r].val)} = ${show(o.val)}. <code>true</code>.` }); break; }
          f.push({ at: i, st, out: [...out], l, r, hl: [sum < o.val ? "l += 1" : "r -= 1"], say: `<code>${opCode(o)}</code>: ${show(st[l].val)} + ${show(st[r].val)} = ${show(sum)}, ${sum < o.val ? "premalo, pa levi ide udesno" : "previše, pa desni ide ulevo"}.` });
          if (sum < o.val) l++; else r--;
        }
        if (!ok) { out[i] = false; f.push({ at: i, st, out: [...out], l, r, hl: ["while l < r"], say: `<code>${opCode(o)}</code>: pokazivači su se sreli bez para. <code>false</code>.${st.some((e) => 2 * e.val === o.val) ? ` ${show(o.val / 2)} + ${show(o.val / 2)} bi dalo cilj, ali je taj broj dodat samo jednom, a uslov <code>l &lt; r</code> ne dozvoljava isti element dvaput.` : ""}` }); }
      });
      f.push({ st, out: [...out], answer: done(out), hl: ["sorted: Vec::new()"], say: `Gotovo: <code>${answerText(out)}</code>. Svaki <code>add</code> je čuvao uređenost, pa je svaki <code>find</code> bio jedan prolaz.` });
      return f;
    },
    draw(f, { ops }) {
      const d = adds(ops), m = [...strip(f, ops), label("l1", "sorted: Vec<i32>, uvek uređen", d)];
      m.push(...cells(f.st.map((e, k) => ({ id: e.id, text: show(e.val), k })), d, (e) => ({ state: f.l != null ? (e.k === f.l || e.k === f.r ? (f.ok ? "found" : e.k === f.l ? "active" : "compare") : e.k < f.l || e.k > f.r ? "dim" : "idle") : e.id === f.fresh ? "active" : f.place != null && e.k >= f.place ? "compare" : "idle" })));
      if (f.l != null) { m.push(under("L", f.l, d, "L", f.ok ? "found" : "active")); if (f.r !== f.l) m.push(under("R", f.r, d, "R", f.ok ? "found" : "compare")); }
      if (f.place != null) m.push(mark.pointer("place", cellX(f.place, d) - CG / 2, ROW + 70, "mesto", { state: "active" }));
      return m;
    },
  };

  // ---------- 3. mapa broj → koliko puta ----------
  const countMap = {
    id: "mapa", tab: "3. Mapa broj → koliko puta", name: "Mapa broj → koliko puta", file: "count_map", title: "add je upis u mapu; find traži dopunu za svaki broj", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "<code>HashMap</code> pamti koliko je puta koji broj dodat. <code>find</code> prolazi kroz različite brojeve i za svaki pita mapu za dopunu. Ovde je n broj različitih dodatih brojeva.",
    pro: "add je O(1); uobičajeno rešenje", con: "Netačan find prolazi kroz celu mapu; iteracija kroz HashMap je spora",
    why: [["Prednost", "Najjeftiniji add: jedan upis u mapu."], ["Mana", "find je O(n), sa pretragom mape za svaki broj."]],
    article: [
      ["Ideja", `
        <p>Iz Two Sum dolazi ${concept("trazenje-dopune", "traženje dopune")}: za svaki broj <code>x</code>, da li postoji <code>value − x</code>? Ovde je pitanje obrnuto u vremenu: brojevi su već svi u mapi, a za svaki se proveri da li mu je dopuna tu.</p>
        <p>Mapa pamti i <b>broj primeraka</b>, jer kad je dopuna isti broj (<code>x + x = value</code>), on mora da bude dodat bar dvaput.</p>`],
      ["Zašto je tačno", `
        <p>Ako postoje dva dodata broja <code>a</code> i <code>b</code> sa zbirom <code>value</code>, petlja će naići na <code>a</code> i naći <code>b</code> u mapi. Ako je <code>a = b</code>, broj primeraka je bar 2, i to se proverava. Obratno, odgovor <code>true</code> se daje samo kad su dopuna i broj stvarno dodati, i to na različitim mestima.</p>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> <code>value − x</code> se računa u <code>i64</code>: <code>i32::MAX − (−5)</code> ne staje u <code>i32</code>. Dopuna van opsega <code>i32</code> sigurno nije dodata, pa se preskače.</li>
        <li><b>Isti broj jednom.</b> Bez brojanja primeraka, posle jednog <code>add(3)</code> bi <code>find(6)</code> vratilo <code>true</code>.</li>
        <li><b>Redosled kroz mapu</b> nije redosled dodavanja; na slici je redom radi preglednosti.</li></ul>`],
      ["Složenost", `
        <p><b><code>add</code>, O(1)</b> u proseku. <b><code>find</code>, O(n)</b>, gde je n broj različitih brojeva; za netačan odgovor uvek tačno n pretraga mape.</p>
        <p><b>Memorija, O(n).</b></p>`],
      ["Kada je ovo dobar izbor", `
        <p>To je uobičajen odgovor na ovaj zadatak, i na pitanje „šta ako je <code>add</code> mnogo češći?“ obično se kaže baš mapa, jer joj je <code>add</code> O(1). Merenje to ne potvrđuje: i sa 90 % <code>add</code> poziva uređen niz je brži, jer je pomeranje niza od nekoliko hiljada brojeva jeftinije od n pretraga heš tabele u svakom netačnom <code>find</code>. Da li mapa pobeđuje kad je <code>find</code> zaista redak, a brojeva mnogo više od 10<sup>4</sup>, ovde nije mereno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>*self.counts.entry(number).or_insert(0) += 1</code>: jedan pristup mapi i za nov i za postojeći broj. Vidi ${concept("entry", "entry")}.</li>
        <li><code>for (&amp;x, &amp;count) in &amp;self.counts</code> obilazi parove ključ, vrednost i odmah ih raspakuje.</li>
        <li><code>let Ok(need) = i32::try_from(need) else { continue; };</code> je ${concept("let-else", "let else")} sa ${concept("try-from", "try_from")}: dopuna van <code>i32</code> se preskače.</li></ul>`],
    ],
    frames({ ops }) {
      const out = [], f = [], map = [];
      let id = 0;
      f.push({ map: [], out: [], hl: ["counts: HashMap::new()"], say: "Prazna mapa broj → koliko puta je dodat." });
      ops.forEach((o, i) => {
        if (o.op === "add") {
          const e = map.find((q) => q.val === o.val);
          if (e) e.c++; else map.push({ id: id++, val: o.val, c: 1 });
          out[i] = null;
          f.push({ at: i, map: map.map((q) => ({ ...q })), out: [...out], fresh: (e ?? map.at(-1)).id, hl: ["*self.counts.entry(number).or_insert(0) += 1"], say: `<code>${opCode(o)}</code>: ${e ? `${show(o.val)} je već u mapi, broj primeraka raste na ${e.c}.` : `nov ključ ${show(o.val)} sa brojem 1.`}` });
          return;
        }
        let ok = false;
        for (const q of map) {
          const need = o.val - q.val, other = map.find((z) => z.val === need);
          const same = need === q.val, hit = same ? q.c >= 2 : !!other;
          f.push({ at: i, map: map.map((z) => ({ ...z })), out: [...out], cur: q.id, look: other?.id, ok: hit, hl: [same ? "count >= 2" : "self.counts.contains_key(&need)"], say: `<code>${opCode(o)}</code>: za ${show(q.val)} dopuna je ${show(o.val)} − ${q.val < 0 ? `(${show(q.val)})` : q.val} = ${show(need)}. ${same ? (hit ? `To je isti broj, a dodat je ${q.c} puta: par postoji.` : "To je isti broj, a dodat je samo jednom: ne može sa sobom.") : hit ? "Ima je u mapi." : "Nema je u mapi."}` });
          if (hit) { ok = true; break; }
        }
        out[i] = ok;
        f.push({ at: i, map: map.map((z) => ({ ...z })), out: [...out], ok, hl: [ok ? "return true" : "false"], say: ok ? `Vraća <code>true</code>.` : `Prošli su svi ${map.length} različitih brojeva, nijednom nije nađena dopuna. <code>false</code>. Netačan odgovor uvek košta ceo prolaz.` });
      });
      f.push({ map: map.map((z) => ({ ...z })), out: [...out], answer: done(out), hl: ["counts: HashMap::new()"], say: `Gotovo: <code>${answerText(out)}</code>.` });
      return f;
    },
    draw(f, { ops }) {
      const d = adds(ops), m = [...strip(f, ops), label("l1", "counts: broj → koliko puta", d)];
      m.push(...cells(f.map.map((e) => ({ id: e.id, text: show(e.val), sub: `×${e.c}` })), d, (e) => ({ state: e.id === f.cur ? (f.ok ? "found" : "active") : e.id === f.look ? (f.ok ? "found" : "compare") : e.id === f.fresh ? "active" : "idle" })));
      const k = f.map.findIndex((e) => e.id === f.cur);
      if (k >= 0) m.push(under("x", k, d, "x", f.ok ? "found" : "active"));
      return m;
    },
  };

  // ---------- 4. svi zbirovi unapred ----------
  const pairSums = {
    id: "zbirovi", tab: "4. Svi zbirovi unapred", name: "Svi zbirovi unapred", file: "pair_sums", best: true, technique: ["Direct addressing", "Complement lookup"], title: "add zapiše sve nove zbirove; find čita jedan bit", height: 446,
    time: "O(n)", space: "O(n + R)",
    lead: "Svaki mogući zbir ima svoj bit: od −2 · 10<sup>5</sup> do 2 · 10<sup>5</sup>, ukupno 400.001 bit. Nov broj upiše zbir sa svakim ranijim, a <code>find</code> pročita jedan bit. Ovde je n broj različitih dodatih brojeva, a R opseg vrednosti.",
    pro: "find je O(1), jedno čitanje", con: "Nov broj u add košta O(n); unapred zauzima oko 100 KB",
    why: [["Prednost", "Pitanje je jedno čitanje bita, koliko god brojeva da je dodato."], ["Mana", "add novog broja prolazi kroz sve različite brojeve; i prazna struktura zauzima 100 KB."]],
    article: [
      ["Ideja", `
        <p>Umesto da se posao radi pri pitanju, radi se pri dodavanju: kad stigne nov broj, zapišu se svi zbirovi koje on pravi sa ranijim brojevima. Pitanje je onda samo „da li je ovaj zbir zapisan?“.</p>
        <p>Skup zbirova bi mogao da bude <code>HashSet</code>, ali opseg je mali i poznat: zbir je između −2 · 10<sup>5</sup> i 2 · 10<sup>5</sup>. Zato je dovoljan niz od 400.001 bita, gde je bit k za zbir k − 2 · 10<sup>5</sup>. To je ${concept("direktno-adresiranje", "direktno adresiranje")}: mesto se računa iz vrednosti, bez heša.</p>`],
      ["Šta se pamti", `
        <ul><li><code>sums</code>: bit po zbiru, 6.251 reč od 64 bita, oko 50 KB.</li>
        <li><code>once</code> i <code>twice</code>: bit po broju, da li je dodat bar jednom i bar dvaput, po oko 25 KB.</li>
        <li><code>distinct</code>: različiti dodati brojevi, da nov broj zna sa kim pravi zbirove.</li></ul>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: bit zbira s je upaljen tačno kad postoje dva dodata broja, na različitim mestima, sa zbirom s. Nov broj pali zbirove sa svim ranijim <i>različitim</i> brojevima; drugi primerak istog broja pali samo zbir sa samim sobom, jer su zbirovi sa ostalima već upaljeni prvim primerkom; treći i dalji ne donose ništa nov. Bit se nikad ne gasi, jer se brojevi nikad ne brišu.</p>`],
      ["Složenost", `
        <p><b><code>add</code>, O(n)</b> za nov broj, O(1) za ponovljen. <b><code>find</code>, O(1).</b></p>
        <p><b>Memorija, O(n + R):</b> oko 100 KB odmah, bez obzira na broj poziva, plus 4 bajta po različitom broju. Ovih 100 KB mora da se obriše pri pravljenju strukture, i baš to je ono što na malom broju poziva odnese sve vreme.</p>`],
      ["Kada ovo ne radi", `
        <p>Kad opseg brojeva nije mali. Za brojeve iz celog <code>i32</code> bi niz bitova imao 2<sup>33</sup> mesta, oko 1 GB. Tada se zbirovi pamte u <code>HashSet</code>, ali on raste sa brojem parova, do n²/2 zbirova. Ovde je skup zbirova ograničen opsegom, pa je i memorija ograničena.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>bits[k / 64] &gt;&gt; (k % 64) &amp; 1</code> čita bit k; ${concept("operacije-nad-bitovima", "operacije nad bitovima")}. <code>&gt;&gt;</code> ima prednost nad <code>&amp;</code>, pa zagrade nisu potrebne.</li>
        <li><code>SUMS.div_ceil(64)</code> zaokružuje deljenje naviše: 400.001 bit traži 6.251 reč.</li>
        <li>Pomoćne funkcije <code>get</code> i <code>set</code> su van <code>impl</code>, ali u istom fajlu, pa ih „Kopiraj za LeetCode“ nosi zajedno sa strukturom.</li></ul>`],
    ],
    frames({ ops }) {
      const out = [], f = [], distinct = [], sums = new Map(), cnt = new Map();
      let id = 0;
      const snap = (o) => ({ distinct: [...distinct], sums: [...sums].map(([s, by]) => ({ s, by })), out: [...out], ...o });
      f.push(snap({ hl: ["sums: vec![0; SUMS.div_ceil(64)]"], say: "Na početku se zauzme i obriše niz od 400.001 bita, po jedan za svaki mogući zbir. Ispod su prikazani samo upaljeni bitovi, po zbiru." }));
      ops.forEach((o, i) => {
        if (o.op === "add") {
          const c = cnt.get(o.val) ?? 0; cnt.set(o.val, c + 1); out[i] = null;
          if (c === 0) {
            const fresh = [];
            for (const e of distinct) { const s = o.val + e.val; if (!sums.has(s)) { sums.set(s, `${show(e.val)} + ${show(o.val)}`); fresh.push(s); } }
            distinct.push({ id: id++, val: o.val });
            f.push(snap({ at: i, fresh, cur: distinct.at(-1).id, hl: ["for &other in &self.distinct"], say: `<code>${opCode(o)}</code>: nov broj. Sabira se sa ${distinct.length - 1 ? `svih ${distinct.length - 1} ranijih različitih` : "nijednim, jer ranijih nema"}${fresh.length ? `, i pale se zbirovi ${fresh.map(show).join(", ")}` : distinct.length > 1 ? "; svi ti zbirovi su već bili upaljeni" : ""}. Ovo je skupi deo: O(n) po novom broju.` }));
          } else if (c === 1) {
            const s = 2 * o.val, was = sums.has(s);
            if (!was) sums.set(s, `${show(o.val)} + ${show(o.val)}`);
            f.push(snap({ at: i, fresh: was ? [] : [s], hl: ["set(&mut self.sums, at(number))"], say: `<code>${opCode(o)}</code>: drugi primerak. Zbirovi sa ostalima su već upaljeni prvim, a tek sada postoji ${show(o.val)} + ${show(o.val)} = ${show(s)}${was ? ", koji je već bio upaljen drugim parom" : ""}.` }));
          } else f.push(snap({ at: i, hl: ["if !get(&self.once, slot)", "else if !get(&self.twice, slot)"], say: `<code>${opCode(o)}</code>: treći ili dalji primerak ne donosi nov zbir. Ništa se ne radi.` }));
          return;
        }
        const ok = sums.has(o.val); out[i] = ok;
        f.push(snap({ at: i, ask: o.val, ok, hl: ["get(&self.sums, (value + 2 * LIMIT) as usize)"], say: `<code>${opCode(o)}</code>: čita se bit zbira ${show(o.val)}: ${ok ? `upaljen je (${sums.get(o.val)}), pa <code>true</code>.` : `ugašen, pa <code>false</code>.${[...cnt].some(([v, c]) => 2 * v === o.val && c === 1) ? ` Zbir ${show(o.val / 2)} + ${show(o.val / 2)} se ne pali dok taj broj nije dodat dvaput.` : ""}`} Jedno čitanje, bez obzira na to koliko je brojeva dodato.` }));
      });
      f.push(snap({ answer: done(out), hl: ["sums: vec![0; SUMS.div_ceil(64)]"], say: `Gotovo: <code>${answerText(out)}</code>. Sav posao je urađen u <code>add</code>, a svaki <code>find</code> je bio jedno čitanje.` }));
      return f;
    },
    draw(f, { ops }) {
      const d = adds(ops), m = [...strip(f, ops), label("l1", "distinct: različiti dodati brojevi", d)];
      m.push(...cells(f.distinct.map((e) => ({ id: e.id, text: show(e.val) })), d, (e) => ({ state: e.id === f.cur ? "active" : f.fresh?.length && f.cur != null ? "compare" : "idle" })));
      // Upaljeni zbirovi, po vrednosti, u redovima od po 12.
      const list = [...f.sums].sort((a, b) => a.s - b.s), per = 12, w = 54, g = 6, cols = Math.max(4, Math.min(per, list.length)), x0 = (W - (cols * (w + g) - g)) / 2, y0 = 252;
      m.push(mark.text("l2", x0, y0 - 12, "upaljeni bitovi u sums (zbir)", { cls: "label", size: 14 }));
      list.forEach((e, k) => m.push(mark.cell("s" + e.s, x0 + (k % per) * (w + g), y0 + Math.floor(k / per) * 36, w, 30, show(e.s), { size: 14, state: e.s === f.ask ? "found" : f.fresh?.includes(e.s) ? "active" : "idle" })));
      if (f.ask != null && !f.ok) m.push(mark.text("miss", W / 2, 432, `bit zbira ${show(f.ask)} je ugašen`, { anchor: "middle", cls: "strong", size: 16 }));
      return m;
    },
  };

  LC.start({
    number: 170, title: "Two Sum III - Data structure design", difficulty: "Lako", url: "https://leetcode.com/problems/two-sum-iii-data-structure-design/",
    meta: {
      date: "2026-12-17",
      card: "uparivanje-po-kljucu",
      summary: "Struktura sa add(broj) i find(zbir): da li dva dodata broja daju zadati zbir.",
      topics: ["Hash table", "Array"],
      techniques: ["Direct addressing", "Two pointers", "Brute force", "Complement lookup"],
      structures: ["HashMap", "Vec"],
      rust: ["Default", "entry", "impl and methods", "let else", "partition_point", "try_from", "Vec::insert"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe", size: 60 }],
      presets: [
        { label: "Isti broj dvaput", values: { ops: "add(1) add(3) add(5) find(4) find(7) find(6) add(3) find(6) add(-2) find(3)" } },
        { label: "LeetCode 1", values: { ops: "add(1) add(3) add(5) find(4) find(7)" } },
        { label: "LeetCode 2", values: { ops: "add(3) add(1) add(2) find(3) find(6)" } },
        { label: "Mnogo pitanja", values: { ops: "add(4) add(-1) add(7) find(3) find(11) find(6) find(8) find(14) find(0)" } },
        { label: "Nula", values: { ops: "add(0) find(0) add(0) find(0)" } },
      ],
      parse({ ops }) {
        const list = [], re = /(add|find)\s*\(\s*(-?\d+)\s*\)/gi;
        const rest = ops.replaceAll("−", "-").replace(re, (_, op, val) => {
          op = op.toLowerCase();
          const lim = op === "add" ? 99 : 999;
          if (Math.abs(+val) > lim) throw new Error(`Za prikaz ${op} prima broj od −${lim} do ${lim}.`);
          list.push({ op, val: +val || 0 });
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: oblik je add(x) ili find(x), odvojeni razmakom.");
        if (!list.length || list.length > 12) throw new Error("naredbe: za prikaz od 1 do 12 naredbi.");
        return { ops: list };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 12), spread = 2 + Math.floor(rnd() * 12), ops = [], added = [];
        while (ops.length < n) {
          const v = Math.floor(rnd() * spread) - Math.floor(spread / 2);
          if (!added.length || rnd() < 0.55) { ops.push({ op: "add", val: v }); added.push(v); } else ops.push({ op: "find", val: rnd() < 0.5 ? added[Math.floor(rnd() * added.length)] * 2 : v + added[Math.floor(rnd() * added.length)] });
        }
        return { ops };
      },
      /** Nezavisno od scena: broj primeraka svakog broja. */
      valid: (input, ans) => JSON.stringify(ans) === JSON.stringify(reference(input.ops)),
    },
    scenes: [task, allPairs, sorted, countMap, pairSums],
    compare: {
      nLabel: "ukupan broj poziva", race: [10, 100, 1000],
      layouts: [["many_adds", "90 % add"], ["half", "pola add, pola find"], ["many_finds", "90 % find"]],
      benchNote: "Vreme po jednoj naredbi, uz pravljenje strukture. Dodaju se nasumični parni brojevi; <code>find</code> pola puta pita za zbir dva dodata broja (<code>true</code>), a pola za neparan broj (<code>false</code>, najgori slučaj, jer niko ne može da stane ranije). Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svi parovi nisu mereni preko 1.000 poziva.",
      verdictTitle: "Izabrano: svi zbirovi unapred",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const names = { all_pairs: "svi parovi", sorted_vec: "uređen niz", count_map: "mapa" }, gen = { all_pairs: "svih parova", sorted_vec: "uređenog niza", count_map: "mape" };
        const lost = ["many_adds", "half", "many_finds"].flatMap((l) => {
          const rows = bench[l].map((r) => { const best = Object.keys(names).filter((k) => r[k] != null).sort((a, b) => r[a] - r[b])[0]; return { n: r.n, best, ratio: r.pair_sums / r[best] }; }).filter((q) => q.ratio > 1.03);
          if (!rows.length) return [];
          const worst = rows.reduce((a, b) => (b.ratio > a.ratio ? b : a));
          return [`${l === "many_adds" ? "90 % add" : l === "half" ? "pola-pola" : "90 % find"}, za n = ${rows.map((q) => num(q.n)).join(", ")} (najviše ${x(worst.ratio, 1)} puta, od ${gen[worst.best]} kod n = ${num(worst.n)})`];
        });
        const h = at("half", 10000), mf = at("many_finds", 10000), ma = at("many_adds", 10000);
        return `<p>Pola <code>add</code>, pola <code>find</code>, 10<sup>4</sup> poziva: ${ns(h.pair_sums)} po naredbi, prema ${ns(h.count_map)} za mapu i ${ns(h.sorted_vec)} za uređen niz. Sa 90 % <code>find</code> razlika je ${x(mf.count_map, mf.pair_sums)} puta prema mapi.</p>
        <ul><li><b>Zašto ne mapa:</b> ista složenost u najgorem slučaju, O(n) po pozivu, ali svaki netačan <code>find</code> prolazi kroz celu mapu; za 10<sup>4</sup> poziva pola-pola ${x(h.count_map, h.pair_sums)} puta sporije.</li>
        <li><b>Zašto ne uređen niz:</b> i <code>add</code> i <code>find</code> su O(n); pola-pola ${x(h.sorted_vec, h.pair_sums)} puta sporije.</li>
        <li><b>Zašto ne svi parovi:</b> <code>find</code> je O(n²).</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "nigde u ovom merenju."} Na malom broju poziva vreme odnese brisanje 100 KB pri pravljenju strukture, a sa 90 % <code>add</code> svaki nov broj prolazi kroz sve ranije: za 10<sup>4</sup> poziva ${ns(ma.pair_sums)} prema ${ns(ma.sorted_vec)} za uređen niz, ${x(ma.pair_sums, ma.sorted_vec)} puta sporije. Ako se zna da je <code>add</code> mnogo češći, bolji je uređen niz.</li></ul>`;
      },
      article: [
        ["Ko plaća posao", `
          <table><thead><tr><th>rešenje</th><th>add</th><th>find</th><th>memorija</th></tr></thead><tbody>
          <tr><td>svi parovi</td><td>O(1)</td><td>O(n²)</td><td>4 B po broju</td></tr>
          <tr><td>uređen niz</td><td>O(n)</td><td>O(n)</td><td>4 B po broju</td></tr>
          <tr><td>mapa</td><td>O(1)</td><td>O(n)</td><td>heš tabela</td></tr>
          <tr><td>svi zbirovi</td><td>O(n) za nov broj</td><td>O(1)</td><td>100 KB + 4 B po broju</td></tr></tbody></table>
          <p>Mapa i svi zbirovi su ogledalo jedno drugom: jedno radi posao pri pitanju, drugo pri dodavanju. Koje je bolje zavisi od toga čega ima više.</p>`],
        ["Zašto izbor nije isti za sve rasporede", `
          <p>Po složenosti u najgorem slučaju mapa i svi zbirovi su izjednačeni: O(n) po pozivu, O(n²) za ceo niz poziva. Odlučuje merenje, a ono zavisi od rasporeda. Kad su pozivi pola-pola ili je pitanja više, svi zbirovi su brži od 300 poziva naviše (do 100 poziva je brži uređen niz), jer jedan <code>find</code> mape pravi n pretraga heš tabele, a jedan <code>add</code> zbirova n upisa bitova u nizu od 50 KB, što je mnogo jeftinije. Kad je <code>add</code> poziva 90 %, od 100 poziva naviše najbrži je uređen niz: tada svi zbirovi plaćaju O(n) za skoro svaki poziv, a uređen niz samo kopira blok memorije.</p>
          <p>Mapa, koja se obično navodi kao rešenje ovog zadatka, u ovom merenju nije najbrža ni u jednom rasporedu za 100 i više poziva.</p>`],
        ["Kada je drugačije bolje", `
          <ul><li><b>Mnogo više add nego find:</b> uređen niz; mapa tek kad je brojeva mnogo više od 10<sup>4</sup>, jer joj je <code>add</code> O(1) (nije mereno ovde).</li>
          <li><b>Opseg brojeva nije mali:</b> svi zbirovi bi tražili ogroman niz bitova; tada mapa.</li>
          <li><b>Malo poziva ukupno:</b> uređen niz ili čak svi parovi; struktura od 100 KB se ne isplati.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbirovi u <code>HashSet</code>.</b> Ista ideja kao četvrto rešenje, ali do n²/2 zapisa i heš za svaki; niz bitova je ovde i manji i brži.</li>
          <li><b>Mapa sa posebnim <code>Vec</code> ključeva</b>, da se ne iterira kroz heš tabelu. Varijanta trećeg rešenja.</li>
          <li><b>Lenjo uređivanje:</b> <code>add</code> samo dopiše, a <code>find</code> uredi niz ako je bilo dodavanja. Varijanta drugog rešenja, a <code>find</code> tada traži <code>&amp;mut self</code>, što LeetCode kostur ne dozvoljava.</li></ul>`],
      ],
    },
  });
})();
