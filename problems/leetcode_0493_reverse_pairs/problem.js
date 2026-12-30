// Reverse Pairs: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const pairs = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const twice = (v) => `2 · ${v < 0 ? `(${show(v)})` : v} = ${show(2 * v)}`;
  /** Već udvostručeni brojevi, u rečenici posle „veći od“. */
  const doubled = (a) => `${a.length === 1 ? "dvostruke vrednosti" : "dvostrukih vrednosti"} ${a.map((v) => show(2 * v)).join(", ")}`;
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX_N = 8, TOP = 499;

  // ---------- račun ----------
  const total = (a) => a.reduce((s, v) => s + v, 0);
  /** Svi parovi [i, j] po tekstu zadatka. */
  const goodPairs = (a) => a.flatMap((x, i) => range(a.length).filter((j) => j > i && x > 2 * a[j]).map((j) => [i, j]));
  const low = (i) => i & -i;

  // ---------- crtanje ----------
  const P = 86, S = 62;
  const X = (i, n) => (W - n * P) / 2 + i * P + (P - S) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Red polja; null je prazno mesto. */
  const row = (key, y, name, values, look, o = {}) => [label(key + "l", 24, y - 10, name), ...values.map((v, i) => mark.cell(key + i, X(i, values.length), y, S, 36, v == null ? "" : show(v), { size: 17, state: v == null ? "ghost" : look(i), ...(o.sub ? { sub: i } : {}) }))];
  const counter = (y, count) => center("cnt", y, `parova: ${count}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Raniji broj, veći od dvostrukog kasnijeg", height: 330,
    lead: "Prebroj parove mesta u kojima je raniji broj veći od <b>dvostrukog</b> kasnijeg. To liči na obične inverzije, ali nije isto, i to u oba smera.",
    frames({ a }) {
      const n = a.length, good = goodPairs(a), f = [], all = range(n).flatMap((i) => range(n - i - 1).map((d) => [i, i + d + 1]));
      const per = range(n).map((j) => good.filter((p) => p[1] === j).length);
      f.push({ say: `Niz ima ${numbers(n)}. Ispod svakog je njegova dvostruka vrednost, jer se raniji broj poredi baš sa njom.` });
      const plain = good.find(([i, j]) => a[i] > a[j]);
      if (plain) f.push({ pair: plain, ok: true, text: `${show(a[plain[0]])} > ${show(2 * a[plain[1]])}: par`, say: `Mesta ${plain[0]} i ${plain[1]}: ${show(a[plain[0]])} je veće od ${twice(a[plain[1]])}. Ovo je jedan traženi par.` });
      const near = all.find(([i, j]) => a[i] > a[j] && a[i] <= 2 * a[j]);
      if (near) f.push({ pair: near, text: `${show(a[near[0]])} nije veće od ${show(2 * a[near[1]])}: nije par`, say: `Mesta ${near[0]} i ${near[1]}: ${show(a[near[0]])} jeste veće od ${show(a[near[1]])}, dakle ovo je inverzija. Ali nije veće od ${twice(a[near[1]])}, pa se <b>ne računa</b>.` });
      const odd = good.find(([i, j]) => a[i] <= a[j]);
      if (odd) f.push({ pair: odd, ok: true, text: `${show(a[odd[0]])} > ${show(2 * a[odd[1]])}: par`, say: `Mesta ${odd[0]} i ${odd[1]}: levi broj je ${a[odd[0]] === a[odd[1]] ? "jednak desnom" : "<b>manji</b> od desnog"}, a par ipak postoji. Dvostruki negativan broj je manji od njega samog: ${twice(a[odd[1]])}, a ${show(a[odd[0]])} je veće od toga.` });
      f.push({ per, text: `${per.length > 1 ? `${per.join(" + ")} = ` : ""}${total(per)}`, say: `Za svako mesto je upisano koliko <b>ranijih</b> brojeva prelazi njegovu dvostruku vrednost. Zbir tih brojeva je odgovor.` });
      f.push({ per, done: true, answer: good.length, text: "gotovo", say: `Odgovor je <b>${good.length}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, [i, j] = f.pair ?? [], state = f.ok ? "found" : "compare";
      const m = [...row("a", 40, "nums", a, (k) => (f.pair ? (k === i ? state : "dim") : f.done ? "seen" : "idle"), { sub: true }), ...row("d", 130, "dvostruko", a.map((v) => 2 * v), (k) => (f.pair ? (k === j ? state : "dim") : f.done ? "seen" : "idle")),
        ...row("r", 212, "koliko ranijih je veće od dvostrukog", f.per ?? Array(n).fill(null), () => (f.done ? "found" : "active"))];
      if (f.text) m.push(center("t", 300, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 3, 2, 3, 1]")} odgovor je 2: obe trojke su veće od dvostruke poslednje jedinice. Dvojka nije, jer 2 nije veće od 2. Uslov je strog.</p>`],
      ["Kako stoji prema inverzijama", `
        <p>${concept("inverzije", "Inverzija")} je par u kom je raniji broj veći od kasnijeg. Ovde se kasniji prvo udvostruči, i odnos zavisi od njegovog znaka:</p>
        <table><thead><tr><th>kasniji broj</th><th>dvostruki je</th><th>posledica</th><th>primer</th></tr></thead><tbody>
        <tr><td>pozitivan</td><td>veći od njega</td><td>neke inverzije ispadaju</td><td>5 pa 3: 5 nije veće od 6</td></tr>
        <tr><td>nula</td><td>isti</td><td>obična inverzija</td><td>1 pa 0 je par, 0 pa 0 nije</td></tr>
        <tr><td>negativan</td><td>manji od njega</td><td>par postoji i kad levi nije veći</td><td>−5 pa −4: −5 je veće od −8</td></tr></tbody></table>
        <p>Zato su i dva jednaka negativna broja par. Rastući niz ${code("[-8, -7, -6, -5]")} nema nijednu inverziju, a svih šest parova se računa.</p>`],
      ["Dva uslova odjednom", `
        <p>Broj mora da bude i <b>raniji</b> i <b>dovoljno veliki</b>. Kao u zadacima ${problem("0315", "count_of_smaller_numbers_after_self", "zadatak", "315")} i ${problem("0327", "count_of_range_sum", "zadatak", "327")}, jedan uslov se potroši redosledom obrade, a drugi se onda broji grupno.</p>`],
      ["Granice iz zadatka", `
        <ul><li>Od 1 do 50.000 brojeva, svaki bilo koji 32-bitni.</li>
        <li>Parova je najviše 50.000 · 49.999 / 2 = 1.249.975.000, pa odgovor staje u ${code("i32")}. Toliko ih ima, na primer, kad su svi brojevi −1.</li></ul>`],
      ["Zamka: dvostruki broj ne staje u 32 bita", `
        <p>${code("2 * y")} se za velike brojeve prelije: u debug izdanju program stane, a u release izdanju dobije pogrešan znak. Tada bi 1 bilo „veće“ od dvostruke milijarde i nešto. Zato se računa u ${code("i64")}.</p>
        <p>Ni dve prečice ne rade. ${code("saturating_mul")} za ${code("i32::MIN")} stane na ${code("i32::MIN")}, pa dva takva broja ne prepozna kao par, a jesu. ${code("x / 2 > y")} odseca ka nuli, pa za 3 i 1 dobije da 1 nije veće od 1, iako 3 jeste veće od 2.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaki broj sa svakim kasnijim", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako mesto se prođe sve što je desno od njega. Svaki kasniji broj se udvostruči i uporedi.",
    pro: "Prepisan tekst zadatka, bez dodatne memorije; za desetak brojeva najbrže", con: "Za 50.000 brojeva je to milijardu i četvrt poređenja",
    why: [["Prednost", "Ne može da se pogreši u tome ko je raniji. U testovima služi kao provera."], ["Mana", "Posao raste sa kvadratom dužine, ma kakav bio ulaz."]],
    frames({ a }) {
      const n = a.length, f = [];
      let count = 0, steps = 0;
      f.push({ count, steps, hl: ["let mut count = 0;"], say: "Broji se od nule. Gornji red su brojevi, a donji njihove dvostruke vrednosti." });
      for (let i = 0; i < n; i++) {
        const before = count, hits = [];
        for (let j = i + 1; j < n; j++) {
          const ok = a[i] > 2 * a[j]; steps++;
          if (ok) { count++; hits.push(j); }
          if (i === 0) f.push({ count, steps, at: 0, js: [j], ok, hl: ["count += i32::from(x > 2 * i64::from(y));"], say: `${show(a[0])} ${ok ? "je veće" : "nije veće"} od ${twice(a[j])}. ${ok ? `Par, do sada ${count}.` : `Broj ostaje ${count}.${a[0] > a[j] ? " Da se ne množi sa 2, ovo bi bio par." : ""}`}` });
        }
        if (i > 0) f.push({ count, steps, at: i, js: hits, ok: true, hl: ["for &y in &nums[i + 1..] {"], say: i === n - 1 ? "Desno od poslednjeg mesta nema ničega, pa nema ni parova. Za to ne treba poseban uslov." : `Mesto ${i}, broj ${show(a[i])}, a desno ih je još ${n - 1 - i}. ${hits.length ? `Veći je od ${doubled(hits.map((j) => a[j]))}: ${before} + ${hits.length} = ${count}.` : "Nije veći ni od jedne dvostruke vrednosti."}` });
      }
      f.push({ count, steps, done: true, answer: count, hl: ["pub fn reverse_pairs"], say: `Odgovor je <b>${count}</b>, posle ${n} · ${n - 1} / 2 = ${steps} poređenja.` });
      return f;
    },
    draw(f, { a }) {
      const on = (k) => f.js?.includes(k);
      return [...row("a", 40, "nums", a, (k) => (f.done ? "seen" : f.at == null ? "idle" : k === f.at ? "active" : k < f.at ? "dim" : "idle"), { sub: true }),
        ...row("d", 130, "dvostruko", a.map((v) => 2 * v), (k) => (f.done ? "seen" : f.at == null ? "idle" : on(k) ? (f.ok ? "found" : "compare") : k <= f.at ? "dim" : "seen")),
        counter(214, f.count), label("c", W / 2, 246, `poređenja: ${f.steps}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Dve petlje: spoljna bira raniji broj, unutrašnja sve kasnije. Svaki par mesta se pogleda tačno jednom.</p>`],
      ["Šta se ovde baca", `
        <p>Susedna mesta gledaju skoro isti ostatak niza, a ništa se ne pamti. Kad bi ostatak bio uređen, brojevi koji ispunjavaju uslov bili bi svi na njegovom početku, i ne bi morali da se broje jedan po jedan. Na tome počivaju ostala tri rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 poređenja. Za 10.000 brojeva 50 miliona, za 50.000 milijardu i 250 miliona. <b>Memorija, O(1).</b></p>`],
      ["Može li brže, a da ostane gruba sila", `
        <p>Umesto da se desni množi, levi može da se prepolovi: 2y &lt; x važi tačno kad je y manje od polovine x <b>zaokružene naviše</b>, ${code("(x >> 1) + (x & 1)")}. Tada nema 64-bitnih brojeva, pa procesor poredi više njih odjednom. Koliko to donosi, izmereno je uz poređenje; kvadrat ostaje kvadrat.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("i64-from", "i64::from")} proširuje broj <b>pre</b> množenja. ${code("i64::from(2 * y)")} bi bilo prekasno: preliven rezultat se samo prepiše u veći tip.</li>
        <li>${code("i32::from(bool)")} daje 0 ili 1, pa se sabira bez grananja.</li></ul>`],
    ],
  };

  // ---------- 2. uređen spisak ----------
  const sorted = {
    id: "uredjen_spisak", tab: "2. Uređen spisak", name: "Uređen spisak", file: "sorted_list", technique: ["Binary search"], title: "Dovoljno veliki su na kraju spiska", height: 330,
    time: "O(n²)", space: "O(n)",
    lead: "Raniji brojevi se drže uređeni. Oni veći od dvostrukog trenutnog tada stoje na kraju, pa je dovoljno naći gde počinju.",
    pro: "Kratko, i radi dok brojevi stižu jedan po jedan; na slučajnom nizu od 100 brojeva brže od izabranog", con: "Ubacivanje pomera sve iza sebe, pa je najgori slučaj i dalje kvadratan",
    why: [["Prednost", "Na rastućem nizu svaki broj ide na kraj i ništa se ne pomera."], ["Mana", "Na opadajućem nizu svaki broj ide na početak, i pomera ceo spisak."]],
    frames({ a }) {
      const f = [];
      let seen = [], count = 0, moved = 0, told = false, warned = false;
      f.push({ seen, count, moved, hl: ["Vec::with_capacity(nums.len());"], say: "Spisak ranijih brojeva je prazan. Ide se sleva, pa su u njemu uvek tačno oni koji su već prošli." });
      a.forEach((x, i) => {
        const small = seen.filter((j) => a[j] <= 2 * x).length, k = seen.length - small;
        count += k;
        f.push({ seen, count, moved, at: i, small, hl: ["count += seen.len() - small;"], say: `Mesto ${i}, broj ${show(x)}. Granica je ${twice(x)}. ${!seen.length ? "Ranijih nema, pa nema ni parova." : k ? (small ? `${small === 1 ? "Prvi u spisku" : `Prvih ${small} u spisku`} ne prelazi granicu, pa ostaje ${seen.length} − ${small} = ${k}.` : `Ništa u spisku nije ispod granice, pa se broje svi raniji: ${k}.`) : `Veći od toga nije nijedan raniji.`}` });
        const at = seen.filter((j) => a[j] <= x).length, push = seen.length - at;
        moved += push;
        seen = [...seen.slice(0, at), i, ...seen.slice(at)];
        const other = at !== small && !warned; warned ||= other;
        f.push({ seen, count, moved, at: i, put: at, hl: ["seen.insert(at, x);"], say: `${push ? `${show(x)} se ubacuje na mesto ${at}, a ${push} iza njega ${plural(push, "se pomera", "se pomeraju", "se pomera")} udesno.${told ? "" : " To je skupi deo ovog rešenja."}` : `${show(x)} ide na kraj spiska, pa se ništa ne pomera.`}${other ? ` Ubacuje se po <b>svojoj</b> vrednosti, a ne na mesto granice ${show(2 * x)}; inače spisak više ne bi bio uređen.` : ""}` });
        told ||= push > 0;
      });
      f.push({ seen, count, moved, done: true, answer: count, hl: ["pub fn reverse_pairs"], say: `Odgovor je <b>${count}</b>. Ukupno pomeranja: ${moved}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = row("a", 40, "nums", a, (i) => (i === f.at ? "active" : f.done || i < f.at ? "seen" : "idle"), { sub: true });
      m.push(label("vl", 24, 132, "seen: raniji brojevi, uređeno"));
      for (const p of range(n)) if (p >= f.seen.length) m.push(mark.cell("e" + p, X(p, n), 142, S, 36, "", { state: "ghost" }));
      f.seen.forEach((j, p) => m.push(mark.cell("v" + j, X(p, n), 142, S, 36, show(a[j]), { size: 17, state: f.small != null ? (p >= f.small ? "found" : "seen") : f.put === p ? "active" : f.put != null && p > f.put ? "compare" : "seen" })));
      m.push(label("g", W / 2, 214, f.small != null ? `granica je ${show(2 * a[f.at])}, većih je ${f.seen.length - f.small}` : f.put != null ? `ubačen na mesto ${f.put}` : f.done ? "gotovo" : "spisak je prazan", { anchor: "middle", size: 15 }));
      return [...m, counter(264, f.count), label("c", W / 2, 298, `pomeranja: ${f.moved}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Obilazak sleva potroši uslov „raniji“. Ostaje pitanje koliko je u spisku brojeva većih od 2x. Spisak je uređen, pa su svi oni na njegovom kraju: ukupno manje oni koji ne prelaze granicu. Mesto granice nalazi ${concept("binarna-pretraga", "binarna pretraga")}.</p>`],
      ["Dve pretrage, a ne jedna", `
        <p>Kod običnih inverzija ista pretraga da i broj i mesto za ubacivanje, jer se poredi sam x. Ovde granica 2x i broj x stoje na različitim mestima. Ko ubaci x na mesto granice, pokvari red, i sledeća pretraga vrati bilo šta.</p>`],
      ["Znak na granici", `
        <p>Raniji broj jednak 2x nije par, pa među one koji ne prelaze ulazi i jednakost: ${code("<= limit")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju: pretrage su O(log n), ali ubacivanje pomera sve iza sebe. Pomeranje je kopiranje celog bloka memorije, 4 bajta po broju, pa je po broju mnogo jeftinije od poređenja u gruboj sili. Zato je u praksi brzo do hiljadu brojeva, a za 50.000 više nije. <b>Memorija, O(n).</b></p>`],
      ["Može li uređen skup iz biblioteke", `
        <p>${concept("btreeset", "BTreeSet")} ubacuje u O(log n), ali ne ume da kaže koliko je elemenata iza zadatog, osim da ih izbroji. Uz to ne čuva ponovljene vrednosti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("partition-point", "partition_point")} prima proizvoljan uslov, pa brojevi u spisku mogu da ostanu ${code("i32")}, a poređenje sa granicom da bude u ${code("i64")}. Granica često i ne staje u ${code("i32")}.</li>
        <li>${concept("vec-insert", "Vec::insert")} na mesto jednako dužini je isto što i ${code("push")}.</li></ul>`],
    ],
  };

  // ---------- 3. Fenvikovo stablo ----------
  const fenwick = {
    id: "fenwick", tab: "3. Fenvikovo stablo", name: "Fenvikovo stablo", file: "fenwick", technique: ["Fenwick tree", "Coordinate compression"], title: "Prebroj viđene, bez pomeranja", height: 420,
    time: "O(n log n)", space: "O(n)",
    lead: "Sve vrednosti su poznate unapred, pa svaka dobije redni broj po veličini. Stablo pamti koliko je kojih viđeno, i zbir bilo kog početka daje u nekoliko čitanja.",
    pro: "O(n log n) za svaki ulaz, a posle svakog broja odmah zna koliko je parova do tada", con: "Sortiranje, pa po dve pretrage i dva prolaza kroz stablo za svaki broj; u merenju sporije od spajanja",
    why: [["Prednost", "Beleženje menja nekoliko brojača, umesto da pomera pola spiska."], ["Mana", "Čita po razbacanim mestima, a spajanje redom."]],
    frames({ a }) {
      const known = [...new Set(a)].sort((x, y) => x - y), m = known.length, tree = Array(m + 1).fill(0), f = [];
      const snap = (o) => f.push({ known, tree: [...tree], ...o });
      let count = 0, told = false;
      snap({ from: 0, count, bare: true, hl: ["known.dedup();"], say: `Vrednosti se urede i ponovljene izbace. ${m === 1 ? "Ostaje samo jedna" : `Ostaje ih ${m}`}: ${list(known)}. Redni broj u tom spisku zamenjuje samu vrednost.` });
      snap({ from: 0, count, hl: ["let mut tree = vec![0; known.len() + 1];"], say: "Stablo ima po jedno polje za svaku različitu vrednost. Svako broji viđene brojeve iz opsega iznad kog stoji. Još ništa nije viđeno." });
      a.forEach((x, i) => {
        const k = known.filter((v) => v <= 2 * x).length, path = [];
        for (let q = k; q > 0; q &= q - 1) path.push(q);
        const small = total(path.map((q) => tree[q]));
        count += i - small;
        snap({ from: i, at: i, count, path, upto: k, hl: ["count += seen;", "count -= tree[i];"], say: `Mesto ${i}, broj ${show(x)}, granica ${twice(x)}. ${i === 0 ? "Ranijih nema, pa se ništa ne dodaje." : `Ranijih je ${i}, a ${path.length ? `granicu ne prelazi ${small}${path.length > 1 ? ` (${path.map((q) => tree[q]).join(" + ")})` : ""}` : "nijedna vrednost nije ispod granice"}. Dodaje se ${i} − ${small} = ${i - small}.`}` });
        const put = []; for (let q = known.indexOf(x) + 1; q <= m; q += low(q)) put.push(q);
        for (const q of put) tree[q]++;
        snap({ from: i + 1, at: i, count, put, hl: ["tree[i] += 1;", "i += i & i.wrapping_neg();"], say: told ? `Beleži se ${show(x)}: ${plural(put.length, "uvećava", "uvećavaju", "uvećava")} se ${put.length} ${plural(put.length, "polje", "polja", "polja")}.` : `Tek posle pitanja se beleži i ${show(x)}. ${put.length > 1 ? "Uvećavaju se sva polja" : "Uvećava se polje"} čiji opseg sadrži tu vrednost.` });
        told = true;
      });
      snap({ from: a.length, count, done: true, answer: count, hl: ["pub fn reverse_pairs"], say: `Odgovor je <b>${count}</b>. Nijedan broj nije pomeren, samo su uvećavani brojači.` });
      return f;
    },
    draw(f, { a }) {
      const m = f.known.length, cw = 84, x0 = (W - m * cw) / 2;
      const out = row("a", 40, "nums", a, (i) => (i === f.at ? "active" : i < f.from ? "seen" : "idle"), { sub: true });
      out.push(label("tl", 24, 130, "tree: svako polje pokriva vrednosti ispod sebe"));
      for (let i = 1; i <= m; i++) out.push(mark.cell("t" + i, x0 + (i - low(i)) * cw + 2, 252 - Math.log2(low(i)) * 36, low(i) * cw - 4, 32, f.bare ? "" : f.tree[i], { size: 15, state: f.bare ? "ghost" : f.path?.includes(i) ? "compare" : f.put?.includes(i) ? "active" : f.tree[i] ? "seen" : "idle" }));
      f.known.forEach((v, r) => out.push(mark.cell("k" + r, x0 + r * cw + 12, 298, cw - 24, 30, show(v), { size: 15, state: f.upto != null ? (r >= f.upto ? "found" : "compare") : f.put && v === a[f.at] ? "active" : "idle" })));
      out.push(label("kl", W / 2, 350, "known: različite vrednosti, uređeno", { anchor: "middle", size: 13 }), counter(396, f.count));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Isto pitanje kao kod uređenog spiska, ali se viđeni brojevi ne ređaju, nego broje. ${concept("fenvikovo-stablo", "Fenvikovo stablo")} i beleženje i zbir početka radi u O(log n). Većih od granice je onoliko koliko je ukupno viđeno, manje oni do granice.</p>`],
      ["Zašto redni brojevi", `
        <p>Vrednosti su bilo koji 32-bitni brojevi, pa ne mogu da budu mesta u nizu. Različitih ima najviše n. ${concept("sazimanje-koordinata", "Sažimanje koordinata")} čuva samo redosled, a to je jedino što poređenje traži. Granica 2x se obično ne nalazi među vrednostima, pa se i ona prevede pretragom: koliko njih ne prelazi 2x.</p>`],
      ["Zašto prvo pitanje, pa beleženje", `
        <p>Negativan x je veći od 2x. Da je već zabeležen, brojao bi par sa samim sobom. Kod pozitivnih se ta greška ne vidi.</p>`],
      ["Na slici", `
        <p>Narandžasta polja se sabiraju: zajedno pokrivaju tačno vrednosti do granice. Zelene vrednosti u donjem redu su preko nje. Kako struktura radi iznutra, korak po korak je na stranici <a href="../../data_structures/fenwick_tree/index.html">Fenwick tree</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: sortiranje, pa za svaki broj dve pretrage i dva prolaza kroz stablo, svaki do 16 koraka. <b>Memorija, O(n)</b>: uređena kopija i stablo, za 50.000 brojeva 400 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(0..).zip(&nums)")} broji ranije uz sam obilazak, i tip brojača se slaže sa ${code("count")}. Sa ${code("enumerate")} bi bio ${code("usize")}. Vidi ${concept("zip", "zip")}.</li>
        <li>${code("count")} usput može da se smanji, ali najviše za ono što je upravo dodato, pa nikad ne padne ispod nule.</li>
        <li>${concept("dedup", "dedup")} izbacuje samo susedne iste, zato ide posle sortiranja.</li>
        <li>${code("i & i.wrapping_neg()")} je najniža jedinica rednog broja; vidi ${concept("wrapping-neg", "wrapping_neg")}.</li></ul>`],
    ],
  };

  // ---------- 4. sortiranje spajanjem ----------
  const merge = {
    id: "spajanje", tab: "4. Sortiranje spajanjem", name: "Sortiranje spajanjem", file: "merge_sort", best: true, technique: ["Merge sort", "Two pointers"], title: "Prebroj između polovina, pa ih spoji", height: 280,
    time: "O(n log n)", space: "O(n)",
    lead: "Pre svakog spajanja su obe polovine uređene, a cela leva je iz ranijih mesta. Parovi između njih se zato prebroje jednim prolazom sa dva pokazivača, a tek onda se polovine spoje.",
    pro: "O(n log n) za svaki ulaz, i najbrže od četiri rešenja od 1.000 brojeva naviše, u sva tri merena rasporeda", con: "Mora da ima ceo niz unapred; na slučajnom nizu od 10 i od 100 brojeva brži su i gruba sila i uređen spisak",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju i najkraće vreme na dugačkim nizovima."], ["Ključ", "Brojanje ima svoj prolaz. U samom spajanju se poredi x sa y, a ovde treba x sa 2y."]],
    frames({ a }) {
      let now = a.map((v, id) => ({ v, id })), half = 1, count = 0;
      const n = a.length, f = [], told = {};
      const snap = (o) => f.push({ list: now, half, count, ...o });
      snap({ hl: ["let mut count = 0;"], say: `Ispod svakog broja je njegovo mesto u ulazu. Brojevi će se premeštati, ali mesta ne moraju da se pamte: traži se samo ukupan broj parova.` });
      while (half < n) {
        snap({ open: true, hl: ["while half < nums.len() {"], say: half === 1 ? "Delovi od po jednog broja su sami po sebi uređeni. Uzimaju se dva po dva: levi i desni." : `Uređeni su delovi od po ${half}. Uzimaju se dva po dva. Unutar delova je sve već prebrojano, ostaju samo parovi <b>između</b> levog i desnog.` });
        for (let start = 0; start < n; start += 2 * half) {
          const L = now.slice(start, start + half), R = now.slice(start + half, start + 2 * half), block = [start, start + L.length, start + L.length + R.length];
          if (!R.length) { snap({ block, alone: true, hl: ["block.split_at(half.min(block.len()));"], say: `Ostatak nema desnu polovinu, pa nema ni parova za brojanje.` }); continue; }
          let small = 0;
          L.forEach((l, q) => {
            const old = small;
            while (small < R.length && l.v > 2 * R[small].v) small++;
            count += small;
            const stop = R[small];
            let extra = "";
            if (stop && l.v > stop.v && !told.inv) { told.inv = true; extra = ` Sam ${show(stop.v)} jeste manji od ${show(l.v)} i u spajanju će otići pre njega, ali par nije. Zato se <b>ne broji tokom spajanja</b>.`; }
            else if (small && l.v <= R[small - 1].v && !told.neg) { told.neg = true; extra = ` Levi ${show(l.v)} nije veći od desnog ${show(R[small - 1].v)}, i u spajanju ga ništa ne bi preteklo, a par ipak postoji.`; }
            else if (q > 0 && !told.move) { told.move = true; extra = ` Granica je nastavila odatle gde je stala (${old}), jer je ${show(l.v)} ${l.v > L[q - 1].v ? "veće od" : "jednako kao"} ${show(L[q - 1].v)}.`; }
            snap({ block, left: q, small, hl: ["count += small;"], say: `Levi ${show(l.v)}: ${small ? `veći je od ${doubled(R.slice(0, small).map((e) => e.v))}, pa se dodaje ${small}.` : `nije veći ni od najmanje dvostruke vrednosti, ${show(2 * R[0].v)}.`}${extra}` });
          });
          const merged = [...L, ...R].sort((x, y) => x.v - y.v);
          now = [...now.slice(0, start), ...merged, ...now.slice(start + merged.length)];
          snap({ block, sorted: true, hl: ["block.sort();"], say: told.sort ? `Dve polovine se spoje: ${list(merged.map((e) => e.v))}.` : `Kad su parovi prebrojani, polovine se spoje u jedan uređen deo: ${list(merged.map((e) => e.v))}. Obrnut red ne bi valjao: posle spajanja se više ne zna ko je bio levo.` });
          told.sort = true;
        }
        half *= 2;
      }
      const rounds = Math.ceil(Math.log2(n));
      snap({ done: true, answer: count, hl: ["pub fn reverse_pairs"], say: n === 1 ? "Jedan broj nema sa kim da čini par. Odgovor je <b>0</b>." : `Svi brojevi su u jednom uređenom delu. Odgovor je <b>${count}</b>, posle ${rounds} ${plural(rounds, "prolaza", "prolaza", "prolaza")}. Svaki par mesta je bio na proveri tačno jednom.` });
      return f;
    },
    draw(f) {
      const n = f.list.length, [s, mid, e] = f.block ?? [-1, -1, -1], m = [label("l", 24, 30, "nums: ispod je mesto iz ulaza")];
      f.list.forEach(({ v, id }, p) => {
        const inside = p >= s && p < e, state = f.done ? "found" : f.open ? (Math.floor(p / f.half) % 2 ? "compare" : "active") : !f.block ? "idle" : !inside ? "dim" : f.sorted || f.alone ? "seen" : p < mid ? (p - s === f.left ? "active" : "seen") : p - mid < f.small ? "found" : "compare";
        m.push(mark.cell("v" + id, X(p, n), 46, S, 40, show(v), { size: 17, sub: `m. ${id}`, state }));
      });
      if (f.block) {
        const line = (key, p, q, t) => [mark.link(key, X(p, n) + 2, 122, X(q - 1, n) + S - 2, 122), label(key + "t", (X(p, n) + X(q - 1, n) + S) / 2, 142, t, { anchor: "middle", size: 13 })];
        m.push(...(f.sorted ? line("lw", s, e, "spojeno") : f.alone ? line("lw", s, e, "sam") : [...line("lw", s, mid, "levi"), ...line("rw", mid, e, "desni")]));
      }
      if (f.block && f.left != null) f.list.slice(mid, e).forEach((r, q) => m.push(mark.cell("d" + r.id, X(mid + q, n), 156, S, 28, show(2 * r.v), { size: 15, state: q < f.small ? "found" : "compare" })));
      const l = f.left != null ? f.list[s + f.left].v : null;
      m.push(center("w", 216, l != null ? `dvostrukih manjih od ${show(l)}: ${f.small}` : f.done ? "gotovo" : f.open ? `spajaju se delovi dužine ${f.half}` : f.block ? "bez brojanja" : "redosled iz ulaza"), label("b", W / 2, 254, `parova: ${f.count}`, { anchor: "middle", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje-spajanjem", "Sortiranje spajanjem")} u svakom prolazu ima dva uređena dela, a sve iz levog je u ulazu bilo ispred svega iz desnog. Uslov „raniji“ je time ispunjen za ceo deo odjednom. Za svaki levi broj ostaje da se prebroji koliko je desnih dovoljno malih, a oni su na početku desnog dela.</p>`],
      ["Zašto ne može u samom spajanju", `
        <p>Kod ${concept("inverzije", "inverzija")} je dovoljno gledati ko koga pretekne: desni ode pre levog tačno kad je manji, a to je i traženi uslov. Ovde su to dva različita pitanja, i greši se na obe strane:</p>
        <ul><li>levi 3, desni 2: dvojka u spajanju ode prva, a par <b>nije</b>, jer 3 nije veće od 4;</li>
        <li>levi −5, desni −4: ništa ne pretekne, a par <b>jeste</b>, jer je −5 veće od −8.</li></ul>
        <p>Može se brojati u istoj petlji, ali samo sa trećim, zasebnim pokazivačem za granicu. To je isti posao, samo upleten u spajanje. Ne može ni da se sortira po 2y umesto po y: redosled je isti, a uslov poredi običan broj sa dvostrukim.</p>`],
      ["Zašto se granica nikad ne vraća", `
        <p>Levi brojevi rastu. Desni koji je dovoljno mali za jedan levi, dovoljno je mali i za svaki sledeći. Zato ${code("small")} u celom spajanju napravi najviše onoliko koraka koliko ima desnih, a ne za svaki levi iznova.</p>`],
      ["Zašto se svaki par broji tačno jednom", `
        <p>Dva mesta su na početku u različitim delovima, a na kraju u istom. Postoji tačno jedno spajanje u kom je jedno u levom, a drugo u desnom. Tada se par proveri, i nikad više. Uređivanje pre toga ne smeta, jer menja redosled samo unutar delova.</p>`],
      ["Spajanje preko sort", `
        <p>Umesto ručnog spajanja stoji ${code("block.sort()")}. Stabilno sortiranje iz biblioteke traži delove koji su već uređeni, i njih samo spoji. Ovde su to baš dve polovine, pa je posao linearan.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: za 50.000 brojeva 16 prolaza, a u svakom se svaki broj pogleda nekoliko puta. <b>Memorija, O(n)</b>: pomoćni prostor za spajanje, koji zauzima biblioteka. Sam niz se uređuje na mestu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut nums")} u potpisu ne menja tip funkcije: vlasnik niza je već ova funkcija, pa sme da ga menja.</li>
        <li>${concept("chunks", "chunks_mut")} daje delove koji smeju da se menjaju, a poslednji ume da bude kraći. Bez ${code("half.min(block.len())")} bi ${concept("split-at", "split_at")} na njemu prekinuo program.</li>
        <li>${code("left")} i ${code("right")} su pozajmice iz ${code("block")}. Poslednji put se koriste u petlji, pa je ${code("block.sort()")} posle nje dozvoljen.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 493, title: "Reverse Pairs", difficulty: "Teško", url: "https://leetcode.com/problems/reverse-pairs/",
    meta: {
      date: "2026-12-30",
      card: "neslaganje-redosleda",
      summary: "Prebroj parove u kojima je raniji broj veći od dvostrukog kasnijeg.",
      topics: ["Array", "Inversions", "Sorting"],
      techniques: ["Binary search", "Brute force", "Coordinate compression", "Fenwick tree", "Merge sort", "Two pointers"],
      structures: ["Fenwick tree", "Vec"],
      rust: ["chunks", "dedup", "i64::from", "partition_point", "split_at", "Vec::insert", "wrapping_neg", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Pozitivni i negativni", values: { a: "5, 2, 3, 1, -4, -3, 6, 2" } },
        { label: "LeetCode 1", values: { a: "1, 3, 2, 3, 1" } },
        { label: "LeetCode 2", values: { a: "2, 4, 3, 5, 1" } },
        { label: "Rastući negativni: svi parovi", values: { a: "-8, -7, -6, -5" } },
        { label: "Opadajući, a samo dva para", values: { a: "9, 8, 7, 6, 5, 4" } },
        { label: "Tačno dvostruki: nijedan", values: { a: "8, 4, 2, 1, 0, 0" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`niz: za prikaz celi brojevi od −${TOP} do ${TOP}. Rust kod prima sve 32-bitne.`);
        return { a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = [2, 6, 40, TOP][Math.floor(rnd() * 4)], shift = rnd() < 0.3 ? top : 0;
        return { a: range(n).map(() => Math.max(-TOP, Math.floor(rnd() * (2 * top + 1)) - top - shift)) };
      },
      /** Nezavisno od scena: pravo po tekstu zadatka. */
      valid: ({ a }, ans) => ans === goodPairs(a).length,
    },
    scenes: [task, brute, sorted, fenwick, merge],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajno"], ["rising", "rastuće"], ["falling", "opadajuće"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja (za spora rešenja 3), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz bilo kojih 32-bitnih brojeva. U vreme ulazi i oslobađanje ulaznog niza.",
      verdictTitle: "Izabrano: sortiranje spajanjem",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), r1 = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (a, b) => r1(a / b);
        const t = (v) => (v < 1e3 ? `${r1(v)} ns` : v < 1e6 ? `${r1(v / 1e3)} µs` : v < 1e9 ? `${r1(v / 1e6)} ms` : `${r1(v / 1e9)} s`);
        const N = 50000, r = at("random", N), up = at("rising", N), down = at("falling", N), k = at("random", 100), q = at("random", 1000), names = { brute_force: "gruba sila", sorted_list: "uređen spisak", fenwick: "Fenvikovo stablo" }, kinds = { random: "slučajan niz", rising: "rastući", falling: "opadajući" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((s) => row[s] < row.merge_sort * 0.95).map((s) => `<li>${names[s]}, ${kinds[l]}, n = ${num(row.n)}: ${t(row[s])} prema ${t(row.merge_sort)}</li>`)));
        return `<p>Za ${num(N)} slučajnih brojeva traje ${t(r.merge_sort)}, za rastuće ${t(up.merge_sort)}, a za opadajuće ${t(down.merge_sort)}.</p>
        <ul><li><b>Zašto ne Fenvikovo stablo:</b> ista složenost, ali na istim nizovima traje ${t(r.fenwick)}, ${t(up.fenwick)} i ${t(down.fenwick)}, dakle ${x(r.fenwick, r.merge_sort)}, ${x(up.fenwick, up.merge_sort)} i ${x(down.fenwick, down.merge_sort)} puta duže.</li>
        <li><b>Zašto ne uređen spisak:</b> za ${num(N)} slučajnih brojeva ${t(r.sorted_list)}, a za opadajuće ${t(down.sorted_list)}, jer svaki novi broj pomera ceo spisak. Za 1.000 slučajnih je ${t(q.sorted_list)} prema ${t(q.merge_sort)}.</li>
        <li><b>Zašto ne gruba sila:</b> za ${num(N)} slučajnih brojeva ${t(r.brute_force)}, ${x(r.brute_force, r.merge_sort)} puta duže.</li>
        <li><b>Gde izabrano gubi</b> (više od 5 %):${loses.length ? `<ul>${loses.join("")}</ul>` : " ni na jednoj merenoj veličini i rasporedu."}</li>
        <li><b>Gruba sila sa polovinom levog broja</b>, bez 64-bitnog računa: ${t(k.half_limit)} za 100 slučajnih brojeva i ${t(q.half_limit)} za 1.000, prema ${t(k.merge_sort)} i ${t(q.merge_sort)} za spajanje. Za ${num(N)} je ${t(r.half_limit)}.</li>
        <li><b>Spajanje koje kreće od delova od po 16 brojeva</b>, rešenih grubom silom: za ${num(N)} slučajnih brojeva ${t(r.blocks)} umesto ${t(r.merge_sort)}.</li></ul>`;
      },
      article: [
        ["Kako se troše dva uslova", `
          <table><thead><tr><th>rešenje</th><th>„raniji“</th><th>„veći od dvostrukog“</th><th>najskuplji korak</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>deo niza iza mesta</td><td>poređenje sa svakim</td><td>n · (n − 1) / 2 poređenja</td></tr>
          <tr><td>uređen spisak</td><td>obilazak sleva</td><td>binarna pretraga granice</td><td>pomeranje pri ubacivanju</td></tr>
          <tr><td>Fenvikovo stablo</td><td>obilazak sleva</td><td>svi viđeni manje oni do granice</td><td>pretrage i čitanja po razbacanim mestima</td></tr>
          <tr><td>sortiranje spajanjem</td><td>leva polovina je ranija</td><td>dva pokazivača</td><td>spajanje, log₂ n puta</td></tr></tbody></table>`],
        ["Tri srodna zadatka", `
          <p>Razlikuju se samo u uslovu, i po njemu se vidi šta može da se uradi usput:</p>
          <ul><li>${problem("0315", "count_of_smaller_numbers_after_self", "spajanje", "315")}: desni manji od levog. To je i redosled spajanja, pa se broji u samom spajanju.</li>
          <li>${problem("0327", "count_of_range_sum", "spajanje", "327")}: razlika u opsegu. Poseban prolaz, sa dve granice.</li>
          <li>Ovaj: levi veći od dvostrukog desnog. Poseban prolaz, sa jednom granicom.</li></ul>
          <p>Zajedničko pravilo: kad levi raste, granica u desnom delu sme da se pomera samo u jednom smeru. Kad god to važi, brojanje između dve polovine je jedan prolaz. Važi za svaki uslov oblika ${code("x > f(y)")} gde f ne opada, pa i za „veći bar za 10“ ili „bar triput veći“.</p>`],
        ["Gde se ovo sreće", `
          <p>Koliko je puta neka kasnija cena bila manja od polovine neke ranije, ili koliko parova merenja pokazuje pad veći od zadatog. Kad se traži samo da li takav par <b>postoji</b>, dovoljan je jedan prolaz koji pamti najveći raniji broj.</p>`],
        ["Kad brojevi stižu jedan po jedan", `
          <p>Spajanje traži ceo niz. Ako odgovor treba posle svakog broja, uređen spisak radi odmah, a Fenvikovo stablo kad su moguće vrednosti unapred poznate.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Početak od delova od po 16</b> i <b>gruba sila sa polovinom</b>. Oba su varijante postojećih rešenja; izmerena su iznad.</li>
          <li><b>Stablo pretrage sa veličinama podstabala.</b> Bez uravnotežavanja je na uređenom nizu lanac i O(n²). Sa njim je O(n log n), uz mnogo više koda i čvorove razbacane po memoriji.</li>
          <li><b>Rekurzivno spajanje.</b> Isti posao, samo odozgo nadole. Oblik odozdo nema dubinu poziva i kraći je.</li></ul>`],
      ],
    },
  });
})();
