// Top K Frequent Elements: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const puta = (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "put" : "puta"}`;
  const sg = (v) => (v < 0 ? `−${-v}` : String(v));
  const list = (a) => `[${a.map(sg).join(", ")}]`;

  // ---------- račun ----------
  const MAX_N = 11;
  /** Različiti brojevi po redu prvog pojavljivanja, svaki sa brojem pojavljivanja: { v, n }. */
  const counted = (nums) => { const m = new Map(); for (const v of nums) m.set(v, (m.get(v) ?? 0) + 1); return [...m].map(([v, n]) => ({ v, n })); };
  const byCount = (p) => [...p].sort((x, y) => y.n - x.n || y.v - x.v);
  /** Odgovor je jedinstven kad je k-ti strogo češći od sledećeg. */
  const clear = (nums, k) => { const p = byCount(counted(nums)); return k <= p.length && (k === p.length || p[k - 1].n > p[k].n); };

  // ---------- crtanje ----------
  const CW = 54, LX = 130, X = (i) => LX + i * CW, mid = (i) => X(i) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (key, y, name, a, look, o = {}) => [label(key + "_", 16, y + 24, name), ...a.map((x, i) => mark.cell(key + (x.id ?? i), X(i), y, CW - 6, 36, sg(x.v ?? x), { size: 16, state: look(i, x.v ?? x), ...o }))];
  /** Par: broj, a ispod njega koliko se puta javlja. Isti broj je isti predmet, pa se vidi kad se premesti. */
  const pairs = (y, name, p, look) => [label("p_", 16, y + 24, name), label("pn", 16, y + 57, "pojavljivanja"), ...p.flatMap(({ v, n }, i) => [mark.cell("pv" + v, X(i), y, CW - 6, 36, sg(v), { size: 16, state: look(v, i) }), mark.cell("pc" + v, X(i) + 6, y + 40, CW - 18, 24, n, { size: 13, round: true, state: look(v, i) })])];
  const result = (y, a) => row("r", y, "odgovor", a, () => "found");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najčešći, a ne najveći", height: 320,
    lead: "Dat je niz i broj <code>k</code>. Treba vratiti k brojeva koji se u nizu javljaju najviše puta, bilo kojim redom.",
    frames({ nums, k }) {
      const f = [], p = counted(nums), s = byCount(p), n = nums.length, d = p.length, best = s.slice(0, k);
      f.push({ say: `Niz ima ${numbers(n)}, a k je ${k}. Sama veličina broja ne znači ništa, važno je samo koliko se puta javlja.` });
      f.push({ on: s[0].v, say: `Na primer, ${sg(s[0].v)} se javlja ${puta(s[0].n)}. ${d === n ? "Isto važi i za sve ostale, jer su svi brojevi različiti." : `Primerci mogu da budu bilo gde u nizu, pa se iz jednog mesta ne vidi ništa.${Math.max(...nums) !== s[0].v ? ` Najveći broj, ${sg(Math.max(...nums))}, nema nikakvu prednost.` : ""}`}` });
      f.push({ p, say: `Kad se svi prebroje, niz više nije potreban. ${plural(d, "Ostaje", "Ostaju", "Ostaje")} ${d} ${plural(d, "par", "para", "parova")} „broj i koliko ga ima“, i pitanje je samo <b>kome je drugi deo para najveći</b>.` });
      f.push({ p: s, cut: true, say: k === d ? `Poređani su od najčešćeg, čisto da se vidi. Ovde je k jednako broju različitih, pa u odgovor ulaze <b>svi</b>. Ništa ne mora ni da se bira.` : `Poređani su od najčešćeg, čisto da se vidi. Granica je između ${puta(s[k - 1].n)} i ${puta(s[k].n)}. Zadatak garantuje da je odgovor jedinstven, dakle da na granici nikad nije nerešeno.` });
      f.push({ p: s, cut: true, done: true, answer: best.map((x) => x.v), say: `Odgovor je <b>${list(best.map((x) => x.v))}</b>${k > 1 ? ", i ispravan je u svakom redosledu" : ""}.${k < d ? " Na ovoj slici su uređeni svi parovi, a to je više nego što se traži: dovoljno je razdvojiti prvih k od ostalih." : ""}` });
      return f;
    },
    draw: (f, { nums, k }) => [...row("a", 30, "nums", nums, (_, v) => (v === f.on ? "active" : f.p ? "seen" : "idle")),
      ...(f.p ? pairs(110, f.cut ? "od najčešćeg" : "različiti", f.p, (_, i) => (f.cut ? (i < k ? "found" : "dim") : "idle")) : []),
      ...(f.done ? result(212, f.p.slice(0, k).map((x) => x.v)) : []), strong(300, f.cut ? `k = ${k}, različitih: ${f.p.length}` : f.p ? `različitih: ${f.p.length}` : `k = ${k}`)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Na spisku su odgovori iz ankete, jedan po redu. Koja su k najčešća? Primeri:</p>
        <pre>[1, 1, 1, 2, 2, 3],              k = 2   ->   [1, 2]
[1],                             k = 1   ->   [1]
[1, 2, 1, 2, 1, 2, 3, 1, 3, 2],  k = 2   ->   [1, 2]</pre>`],
      ["Dva odvojena posla", `
        <p>Prvi je <b>brojanje</b>: od niza se napravi spisak parova. Drugi je <b>izbor</b>: iz spiska se uzme k parova sa najvećim brojem. Drugi posao je zadatak ${problem("0215", "kth_largest_element_in_an_array", "", "Kth Largest Element")}, samo nad parovima. Rešenja na ovoj stranici se razlikuju po tome kako rade jedan ili drugi deo.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 100.000 brojeva, svaki od −10.000 do 10.000. Različitih je dakle najviše 20.001.</li>
        <li>${code("k")} je od 1 do broja različitih, pa uvek ima dovoljno kandidata.</li>
        <li><b>Odgovor je jedinstven.</b> k-ti je strogo češći od sledećeg.</li>
        <li>Dodatno pitanje traži vreme bolje od O(n log n).</li></ul>`],
      ["Kad su svi brojevi različiti", `
        <p>Tada se svaki javlja jednom, i nijedan nije češći od drugog. Pošto odgovor mora da bude jedinstven, k tada može da bude samo broj svih, i vraća se ceo niz. Za ${code("[1, 2, 3]")} i k = 2 bi bila tri jednako dobra odgovora, pa takav ulaz nije dozvoljen. U stvarnom programu jeste moguć, i tada mora da se dogovori ko ima prednost.</p>`],
      ["Kad je k jednako broju različitih", `
        <p>Odgovor su svi različiti brojevi. Za kod je to krajnji slučaj: gomila se napuni i nikog ne izbaci, a mesto k u spisku od d parova ne postoji. Zato se gleda mesto k − 1.</p>`],
    ],
  };

  // ---------- 1. uređivanje ----------
  const sorting = {
    id: "uredjivanje", tab: "1. Uređivanje", name: "Uređivanje", file: "sorting", technique: ["Sorting", "Counting"], title: "Jednaki stanu jedan do drugog", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "Kad se niz uredi, isti brojevi čine grupu. Svaka grupa postane par, a parovi se urede po dužini grupe.",
    pro: "Bez heša i bez ijedne pretpostavke o vrednostima; na kratkom nizu među najbržima", con: "Uređuje dvaput, a nijedan od ta dva redosleda niko nije tražio",
    why: [["Prednost", "Kad je niz već uređen ili ima malo različitih, uređivanje je skoro besplatno."], ["Mana", "Dodatno pitanje traži bolje od O(n log n), a ovo to nije."]],
    frames({ nums, k }) {
      const f = [], base = nums.map((v, id) => ({ v, id })), s = [...base].sort((x, y) => x.v - y.v || x.id - y.id), groups = [];
      f.push({ a: base, p: [], note: "ulaz", hl: ["pub fn top_k_frequent(mut nums: Vec<i32>, k: i32) -> Vec<i32> {"], say: "Primerci istog broja mogu da budu rasuti po nizu, pa bi brojanje samo jednog tražilo ceo prolaz." });
      f.push({ a: s, p: [], note: "uređeno po vrednosti", hl: ["nums.sort_unstable();"], say: "Posle uređivanja su isti brojevi susedni. Sada je dovoljan jedan prolaz za sve." });
      for (let i = 0; i < s.length;) {
        let j = i; while (j < s.length && s[j].v === s[i].v) j++;
        groups.push({ v: s[i].v, n: j - i });
        f.push({ a: s, p: [...groups], from: i, to: j, note: `${sg(s[i].v)}: ${puta(j - i)}`, hl: [".chunk_by(|a, b| a == b)", ".map(|group| (group.len(), group[0]))"], say: groups.length === 1 ? `${code("chunk_by")} seče niz tamo gde se susedi razlikuju. Prva grupa ima ${j - i} ${plural(j - i, "član", "člana", "članova")}, i od nje ostaje par (${j - i}, ${sg(s[i].v)}).` : `Sledeća grupa: ${sg(s[i].v)}, ${puta(j - i)}.` });
        i = j;
      }
      const best = byCount(groups);
      f.push({ a: s, p: best, sorted: true, note: "uređeno po broju pojavljivanja", hl: ["groups.sort_unstable_by(|a, b| b.cmp(a));"], say: `Parovi se urede od najčešćeg. Porede se prvo po prvom delu, pa je zato broj pojavljivanja napisan <b>ispred</b> samog broja.` });
      f.push({ a: s, p: best, sorted: true, done: true, answer: best.slice(0, k).map((x) => x.v), note: `prvih ${k}`, hl: ["groups.iter().take(k as usize).map(|&(_, x)| x).collect()"], say: `Uzima se prvih ${k}: <b>${list(best.slice(0, k).map((x) => x.v))}</b>. ${k === best.length ? "To su svi parovi, pa je drugo uređivanje bilo potpuno uzaludno." : "I ostatak je uređen, a za odgovor je bilo dovoljno znati da je iza."}` });
      return f;
    },
    draw: (f, { k }) => [...row("a", 30, "nums", f.a, (i) => (f.from == null ? (f.sorted ? "seen" : "idle") : i >= f.from && i < f.to ? "active" : i < f.from ? "seen" : "idle")),
      ...pairs(110, "grupe", f.p, (_, i) => (f.done ? (i < k ? "found" : "dim") : f.from != null && i === f.p.length - 1 ? "active" : "idle")), ...(f.done ? result(214, f.answer) : []), strong(306, f.note)],
    article: [
      ["Ideja", `<p>Uređivanje pretvara pitanje „koliko puta se ovaj broj javlja“ u pitanje „koliko je dugačka ova grupa“. Vidi ${concept("sortiranje", "Sortiranje")} i ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}.</p>`],
      ["Zašto je tačno", `<p>U uređenom nizu između dva ista broja ne može da stoji drugačiji. Zato je svaka vrednost tačno jedna grupa, a dužina grupe je njen broj pojavljivanja. Drugo uređivanje stavlja najduže grupe napred.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>, od prvog uređivanja. Drugo radi samo nad različitim brojevima. <b>Memorija, O(n)</b> u najgorem slučaju, kad su svi različiti; inače po jedan par za svaki različit broj.</p>`],
      ["Kad je bolje nego što izgleda", `
        <p>${code("sort_unstable")} ume da iskoristi mnogo jednakih brojeva, i niz koji je već uređen. Kad je ceo niz jedan isti broj, uređivanja praktično nema. To je u merenju slučaj u kom pobeđuje sva ostala rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("chunk-by", "chunk_by")} dobija pravilo za dva <b>susedna</b> člana i vraća isečke, bez kopiranja.</li>
        <li>${code("b.cmp(a)")}, a ne ${code("a.cmp(b)")}, okreće redosled. Vidi ${concept("sort-by", "sort_by")}.</li>
        <li>Torka se poredi član po član, pa je redosled članova u njoj deo rešenja.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const weaker = (x, y) => x.n - y.n || x.v - y.v;
  const down = (h, i) => { for (let c = 2 * i + 1; c < h.length; c = 2 * i + 1) { if (c + 1 < h.length && weaker(h[c + 1], h[c]) < 0) c++; if (weaker(h[i], h[c]) <= 0) return; [h[i], h[c]] = [h[c], h[i]]; i = c; } };
  const rise = (h, i) => { while (i) { const p = (i - 1) >> 1; if (weaker(h[p], h[i]) <= 0) return; [h[i], h[p]] = [h[p], h[i]]; i = p; } };
  const asTree = (h, i = 0) => (i < h.length ? { id: h[i].v, val: `${h[i].n}×${sg(h[i].v)}`, left: asTree(h, 2 * i + 1), right: asTree(h, 2 * i + 2) } : null);
  const heapScene = {
    id: "gomila", tab: "2. Gomila od k", name: "Gomila od k najčešćih", file: "min_heap", technique: ["Counting", "Hash table"], title: "Na vrhu je najređi među najčešćima", height: 480,
    time: "O(n log k)", space: "O(n)",
    lead: "Brojevi se prebroje u mapi, pa parovi redom ulaze u gomilu koja pamti samo k najčešćih. Nov par se poredi samo sa vrhom.",
    pro: "Za malo k gomila je sićušna, i parovi mogu da stižu jedan po jedan", con: "Skoro sve vreme ipak ode na brojanje u mapi",
    why: [["Prednost", "Najbolji oblik kad su parovi tok, a ne spisak u memoriji."], ["Mana", "Kad je k blizu broja različitih, gomila radi isto što i uređivanje."]],
    frames({ nums, k }) {
      const f = [], p = counted(nums), seen = [], h = [], ADD = "*count.entry(x).or_default() += 1;";
      const snap = (o) => f.push({ p: seen.map((x) => ({ ...x })), h: h.map((x) => ({ ...x })), ...o });
      snap({ i: -1, note: "mapa je prazna", hl: ["let mut count: HashMap<i32, u32> = HashMap::new();"], say: "Prvi deo je brojanje. Mapa za svaki broj pamti koliko je puta viđen. Crta se po redu prvog pojavljivanja, a prava mapa nema nikakav red." });
      nums.forEach((v, i) => {
        const e = seen.find((x) => x.v === v);
        if (e) e.n++; else seen.push({ v, n: 1 });
        const n = e?.n ?? 1;
        snap({ i, on: v, note: `${sg(v)}: ${puta(n)}`, hl: [ADD], say: n === 1 ? `${sg(v)} se vidi prvi put.${i === 0 ? ` ${code("entry")} mu napravi mesto sa nulom, i odmah se doda jedan.` : ""}` : `${sg(v)} već postoji u mapi, sada je na ${n}.` });
      });
      snap({ i: nums.length, note: `različitih: ${p.length}`, hl: ["let mut heap = BinaryHeap::with_capacity(k);"], say: `Drugi deo je izbor. Gomila će imati najviše ${k} ${plural(k, "član", "člana", "članova")}. U čvoru piše „koliko puta × koji broj“.` });
      let told = false;
      p.forEach((x, at) => {
        if (h.length < k) {
          h.push({ ...x }); rise(h, h.length - 1);
          snap({ i: nums.length, at, note: `u gomili: ${h.length} od ${k}`, hl: ["heap.push(Reverse((times, x)));"], say: `Ima mesta, pa ${sg(x.v)} ulazi. ${h.length === k ? `Gomila je puna. Na vrhu je najređi od njih, ${sg(h[0].v)} (${puta(h[0].n)}).` : ""}` });
          return;
        }
        const top = h[0];
        if (x.n > top.n) {
          h[0] = { ...x }; down(h, 0);
          snap({ i: nums.length, at, out: top.v, note: `${x.n} > ${top.n}`, hl: ["if times > weakest.0.0 {", "*weakest = Reverse((times, x));"], say: `${sg(x.v)} se javlja ${puta(x.n)}, a vrh, ${sg(top.v)}, samo ${puta(top.n)}. ${told ? "Vrh ispada." : `Vrh ispada zauvek: već ${k === 1 ? "postoji neko češći od njega" : `ima ${k} drugih koji su bar toliko česti`}.`} Nov zauzima njegovo mesto, pa se gomila popravi.` });
          told = true;
        } else snap({ i: nums.length, at, skip: true, note: `${x.n} ≤ ${top.n}`, hl: ["if times > weakest.0.0 {"], say: `${sg(x.v)} se javlja ${puta(x.n)}, a najslabiji u gomili ${puta(top.n)}. Ne ulazi, i ostatak gomile ne mora ni da se pogleda.` });
      });
      const ans = h.map((x) => x.v);
      snap({ i: nums.length, done: true, answer: ans, note: "gotovo", hl: ["heap.into_iter().map(|Reverse((_, x))| x).collect()"], say: `U gomili je ostalo tačno ${k}: <b>${list(ans)}</b>. Čita se redom kojim stoji u memoriji, a on nije uređen, ali to zadatak i ne traži.${k === p.length ? " Pošto je k jednako broju različitih, niko nikad nije ni izbačen." : ""}` });
      return f;
    },
    draw(f, { nums }) {
      const inside = new Set(f.h.map((x) => x.v));
      return [...row("a", 24, "nums", nums, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
        ...pairs(80, "count", f.p, (v, i) => (f.at != null ? (i === f.at ? (f.skip ? "compare" : "active") : v === f.out ? "compare" : i < f.at ? (inside.has(v) ? "found" : "dim") : "idle") : f.done ? (inside.has(v) ? "found" : "dim") : v === f.on ? "active" : "idle")),
        ...LC.tree.marks(asTree(f.h), { key: "h", y: 200, dy: 64, dx: 62, size: 48, look: (n) => ({ size: 13, state: f.done ? "found" : f.at != null && n.id === f.p[f.at].v ? "active" : n.id === f.h[0].v ? "compare" : "idle" }) }), strong(466, f.note)];
    },
    article: [
      ["Ideja", `<p>Da bi se znalo ko je među k najčešćih, dovoljno je u svakom trenutku držati k najboljih do sada i paziti na <b>najslabijeg</b> od njih. Jedino on može da ispadne. Isti oblik, nad običnim brojevima, je u zadatku ${problem("0215", "kth_largest_element_in_an_array", "gomila", "Kth Largest Element")}.</p>`],
      ["Zašto je na vrhu najređi", `<p>${concept("binaryheap", "BinaryHeap")} u Rustu na vrhu drži najveći član. Ovde treba obrnuto, jer se sa vrhom poredi onaj ko bi da uđe. ${concept("reverse", "Reverse")} okreće poređenje. Bez njega bi se izbacivao <b>najčešći</b>, i ostalo bi k najređih.</p>`],
      ["Zašto je tačno", `
        <p>Par koji ne uđe ili ispadne ima k drugih koji su bar toliko česti. Oni ga ne puštaju ni kasnije, jer vrh gomile samo raste. Pošto je odgovor jedinstven, među izbačenima nema nijednog koji mu pripada.</p>`],
      ["Složenost", `
        <p><b>Vreme:</b> O(n) za brojanje, i O(d log k) za gomilu, gde je d broj različitih. Pošto je d najviše n, to je najviše O(n log k). <b>Memorija:</b> O(n) za mapu u najgorem slučaju, i O(k) za gomilu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek_mut")} daje vezu ka vrhu. Kad se vrednost promeni, gomila se sama popravi čim ta veza nestane. To je jedno popravljanje umesto dva, kao kod ${code("pop")} pa ${code("push")}.</li>
        <li>${code("weakest.0.0")}: prvo ${code(".0")} otvara ${code("Reverse")}, a drugo uzima broj pojavljivanja iz torke.</li>
        <li>${concept("entry", "entry")} i ${concept("or-default", "or_default")} zajedno nalaze brojač ili ga prave.</li></ul>`],
    ],
  };

  // ---------- 3. kante ----------
  const buckets = {
    id: "kante", tab: "3. Kante", name: "Kante po broju pojavljivanja", file: "buckets", technique: ["Value buckets", "Counting", "Hash table"], title: "Broj pojavljivanja je i broj kante", height: 490,
    time: "O(n)", space: "O(n)",
    lead: "Nijedan broj se ne javlja više od n puta, pa broj pojavljivanja može da bude mesto u nizu. Kante se zatim čitaju od poslednje.",
    pro: "Linearno i bez ijednog poređenja među parovima", con: "Svaka kanta je poseban niz, pa ima mnogo sitnih zauzimanja memorije",
    why: [["Prednost", "Odgovara na dodatno pitanje bez gotove metode iz biblioteke, i lako se objasni."], ["Mana", "U merenju nije brže od gomile, jer skoro sve vreme ode na mapu."]],
    frames({ nums, k }) {
      const f = [], p = counted(nums), most = Math.max(...p.map((x) => x.n)), b = Array.from({ length: most + 1 }, () => []), got = [];
      const snap = (o) => f.push({ b: b.map((x) => [...x]), got: [...got], ...o });
      snap({ p: null, note: "ulaz", hl: ["let mut count: HashMap<i32, usize> = HashMap::new();"], say: "Brojanje je isto kao kod gomile, pa je ovde prikazano u jednom koraku." });
      snap({ p, note: `najviše pojavljivanja: ${most}`, hl: ["let most = count.values().copied().max().unwrap_or(0);"], say: `Prebrojano. Najčešći se javlja ${puta(most)}, pa treba ${most + 1} ${plural(most + 1, "kanta", "kante", "kanti")}, od 0 do ${most}. Kanta 0 ostaje prazna: broj koji se ne javlja nije ni u mapi.` });
      p.forEach((x, at) => { b[x.n].push(x.v); snap({ p, at, on: x.n, note: `${sg(x.v)} → kanta ${x.n}`, hl: ["buckets[times].push(x);"], say: at === 0 ? `${sg(x.v)} se javlja ${puta(x.n)}, pa ide u kantu ${x.n}. Ne poredi se ni sa kim: broj pojavljivanja <b>jeste</b> adresa.` : `${sg(x.v)} ide u kantu ${x.n}.${b[x.n].length > 1 ? " Tu već ima neko sa istim brojem pojavljivanja." : ""}` }); });
      for (let c = most; got.length < k; c--) {
        const had = got.length;
        got.push(...b[c]);
        snap({ p, on: c, read: c, note: `skupljeno: ${got.length} od ${k}`, hl: ["let by_count = buckets.into_iter().rev().flatten();"], say: b[c].length ? `Kanta ${c}: ${b[c].map(sg).join(", ")}. ${had === 0 ? "Čita se od poslednje, jer su tamo najčešći." : ""} Skupljeno je ${got.length} od ${k}.` : `Kanta ${c} je prazna, ide se dalje.` });
      }
      snap({ p, read: 0, done: true, answer: [...got], note: "gotovo", hl: ["by_count.take(k as usize).collect()"], say: `Skupljeno je ${k}, pa se staje. Odgovor je <b>${list(got)}</b>. ${got.length < p.length ? `Kante sa ređim brojevima nisu ni otvorene.` : "Otvorene su sve pune kante, jer je k jednako broju različitih."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = f.b.length, BX = (c) => LX + c * 50, taken = new Set(f.got);
      return [...row("a", 24, "nums", nums, () => (f.p ? "seen" : "idle")), ...(f.p ? pairs(80, "count", f.p, (v, i) => (i === f.at ? "active" : taken.has(v) ? "found" : f.done ? "dim" : "idle")) : []),
        ...(f.p ? [label("b_", 16, 183, "kanta"), ...f.b.flatMap((x, c) => [mark.cell("b" + c, BX(c), 166, 44, 24, c, { size: 13, round: true, state: c === f.on ? "active" : x.length ? "idle" : "ghost" }), ...x.map((v, i) => mark.cell("i" + v, BX(c), 196 + i * 22, 44, 20, sg(v), { size: 12, state: taken.has(v) ? "found" : c === f.on && i === x.length - 1 ? "active" : "compare" }))])] : []), strong(474, f.note)];
    },
    article: [
      ["Ideja", `<p>Uređivanje parova po broju pojavljivanja ne mora da ide poređenjem. Ključ je ceo broj od 1 do n, pa može da posluži kao indeks. To su ${concept("kante-po-vrednosti", "kante po vrednosti")} širine jedan. Isti zahvat, „odgovor ne može da pređe n“, rešava i ${problem("0274", "h_index", "", "H-Index")}.</p>`],
      ["Zašto je tačno", `<p>U kanti c su tačno oni brojevi koji se javljaju c puta. Kad se kante čitaju od poslednje, svaki pročitan je bar toliko čest kao svi posle njega. Prvih k pročitanih su zato k najčešćih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: brojanje, raspoređivanje i čitanje su po jedan prolaz. Kanti ima najviše n + 1. <b>Memorija, O(n)</b>. Zbir svih brojeva pojavljivanja je n, pa ne mogu sve kante da budu pune.</p>`],
      ["Zašto kanti nema uvek n + 1", `
        <p>Uobičajeno je da se odmah napravi n + 1 kanta. Za 100.000 brojeva je to 2,4 MB praznih nizova, i to i kad se nijedan broj ne javlja više od desetak puta. Zato se prvo nađe najveći broj pojavljivanja, a to je jedan kratak prolaz kroz mapu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![Vec::new(); most + 1]")} pravi prazne nizove, a prazan ${code("Vec")} ne zauzima memoriju na heap-u dok nešto ne uđe.</li>
        <li>${code("into_iter().rev().flatten()")} čita kante otpozadi i spaja ih u jedan niz brojeva. Sve je lenjo: ${code("take(k)")} stane, i ostale kante se ne čitaju. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 4. podela ----------
  const quick = {
    id: "podela", tab: "4. Podela oko mesta k", name: "Podela oko k-tog mesta", file: "quickselect", technique: ["Quickselect", "Counting", "Hash table"], title: "Razdvoji prvih k, a ne uređuj ih", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Parovi se podele tako da na mesto k − 1 dođe k-ti najčešći, a ispred njega svi češći. Unutar ta dva dela reda nema.",
    pro: "Izbor je linearan i u najgorem slučaju; radi za ključeve bilo koje vrste", con: "Brojanje u mapi ostaje, a ono je najskuplji deo",
    why: [["Prednost", "Opšti oblik za stvaran program: ključ može da bude i tekst."], ["Mana", "Mali opseg vrednosti ne koristi ničemu."]],
    frames({ nums, k }) {
      const f = [];
      let p = counted(nums), lo = 0, hi = p.length, first = true;
      const target = k - 1, SEL = "pairs.select_nth_unstable_by_key(k - 1, |&(_, times)| Reverse(times));";
      const snap = (o) => f.push({ p: [...p], lo, hi, ...o });
      f.push({ p: null, note: "ulaz", hl: ["let mut count: HashMap<i32, u32> = HashMap::new();"], say: "Brojanje je isto kao kod gomile, pa je ovde prikazano u jednom koraku." });
      snap({ note: `traži se mesto ${target}`, hl: ["let mut pairs: Vec<(i32, u32)> = count.into_iter().collect();"], say: `Iz mape se napravi niz parova, jer mapa nema mesta koja bi se delila. Kad bi bili uređeni od najčešćeg, k-ti bi bio na mestu k − 1 = ${target}. ${k === p.length ? "To je <b>poslednje</b> mesto. Mesto k bi već bilo van niza." : "Samo to mesto treba popuniti ispravno."}` });
      while (hi - lo > 1) {
        const pivot = p[(lo + hi - 1) >> 1], part = p.slice(lo, hi), more = part.filter((x) => x.n > pivot.n), same = part.filter((x) => x.n === pivot.n), less = part.filter((x) => x.n < pivot.n);
        snap({ pivot: pivot.v, note: `deli se oko ${puta(pivot.n)}`, hl: [SEL], say: first ? `Izabere se jedan par, ${sg(pivot.v)} (${puta(pivot.n)}), i ostali se porede sa njim. Biblioteka bira pažljivije, a za kratke nizove ima i prečicu. Ovde je prikazana sama ideja.` : `Ostalo ih je ${hi - lo}. Opet se izabere jedan, ${sg(pivot.v)} (${puta(pivot.n)}).` });
        p = [...p.slice(0, lo), ...more, ...same, ...less, ...p.slice(hi)];
        const a = lo + more.length, b = a + same.length, where = target < a ? "more" : target < b ? "same" : "less";
        snap({ pivot: pivot.v, cut: [a, b], note: `češćih ${more.length}, jednako ${same.length}, ređih ${less.length}`, hl: [SEL], say: `Češći idu levo, ređi desno. ${where === "same" ? `Mesto ${target} je među jednakima, pa je granica nađena: <b>sve ispred je bar toliko često</b>.` : `Mesto ${target} je među ${where === "more" ? "češćima" : "ređima"}, pa se dalje deli samo taj deo.`}` });
        if (where === "more") hi = a; else if (where === "less") lo = b; else { lo = a; hi = b; break; }
        first = false;
      }
      const all = p.length;
      p = p.slice(0, k); lo = hi = 0;
      const ans = p.map((x) => x.v);
      snap({ done: true, answer: ans, note: `prvih ${k}`, hl: ["pairs.truncate(k);", "pairs.into_iter().map(|(x, _)| x).collect()"], say: `Ostaje prvih ${k}: <b>${list(ans)}</b>. ${all > k ? `Odsečeno je ${all - k}, a da nijednom nije utvrđeno tačno mesto.` : "Nije odsečen nijedan, jer je k jednako broju različitih."}` });
      return f;
    },
    draw(f, { nums, k }) {
      const n = f.p?.length ?? 0;
      return [...row("a", 30, "nums", nums, () => (f.p ? "seen" : "idle")),
        ...(f.p ? [...pairs(110, "pairs", f.p, (v, i) => (f.done ? "found" : i < f.lo || i >= f.hi ? "dim" : f.cut ? (i < f.cut[0] ? "active" : i < f.cut[1] ? "found" : "compare") : v === f.pivot ? "active" : "idle")), ...f.p.map((_, i) => mark.text("ix" + i, mid(i), 194, i, { anchor: "middle", size: 12, cls: i === k - 1 ? "strong" : "label" })), ...(!f.done && k <= n ? [mark.pointer("k", mid(k - 1), 206, "k − 1", { state: "active" })] : [])] : []),
        ...(f.done ? result(230, f.answer) : []), strong(326, f.note)];
    },
    article: [
      ["Ideja", `<p>Odgovor traži samo da se prvih k razdvoji od ostalih. To je tačno ono što radi ${concept("izbor-k-tog-elementa", "Quickselect")}: podeli niz oko jednog člana i nastavi samo u delu u kom je traženo mesto. Ručno napisana podela, korak po korak, je u zadatku ${problem("0215", "kth_largest_element_in_an_array", "podela", "Kth Largest Element")}.</p>`],
      ["Zašto je tačno", `<p>Posle poziva je na mestu k − 1 par koji bi tu bio i u uređenom nizu, a ispred njega nema nijednog ređeg. Prvih k mesta su zato k najčešćih. Kojim redom stoje, zadatak ne pita.</p>`],
      ["Krajnji slučaj: k = d", `
        <p>Kad je k jednako broju različitih, mesto k − 1 je poslednje u nizu, i poziv je ispravan. Da je tražen indeks k, program bi se baš tu prekinuo, i to samo na ovakvom ulazu. Uređeni primeri to lako promaše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: brojanje je O(n) u proseku, a izbor O(d) i u najgorem slučaju. <b>Memorija, O(n)</b> u najgorem slučaju, za mapu i niz parova.</p>`],
      ["Zašto ovo nije mnogo brže od uređivanja", `
        <p>Složenost je bolja, ali se za svaki broj računa heš i skače po memoriji. Kad se meri, brojanje u mapi je skoro celo vreme, i razlika između gomile, kanti i podele je mala. Ko želi brže, mora da ubrza <b>brojanje</b>, a ne izbor. To radi sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("select_nth_unstable_by_key")} dobija mesto i ključ po kom se poredi. ${concept("reverse", "Reverse")} okreće red, pa najčešći idu napred.</li>
        <li>${concept("truncate", "truncate")} odseca sve iza k.</li></ul>`],
    ],
  };

  // ---------- 5. dvostruko brojanje ----------
  const twice = {
    id: "dvostruko_brojanje", tab: "5. Dvostruko brojanje", name: "Dvostruko brojanje", file: "count_twice", best: true, technique: ["Counting", "Direct addressing"], title: "Prebroj brojeve, pa prebroj brojače", height: 460,
    time: "O(n + R)", space: "O(n + R)",
    lead: "Vrednosti su od −10.000 do 10.000, pa umesto mape služi niz brojača. Zatim se prebroji koliko brojeva ima koji broj pojavljivanja, i iz toga pročita granica.",
    pro: "Bez heša, bez uređivanja i bez ijednog poređenja među parovima", con: "Tabela raste sa rasponom vrednosti; na sasvim kratkom nizu njena priprema košta više od svega ostalog",
    why: [["Zašto je izabrano", "Linearno bez „u proseku“, i na dugom nizu višestruko najbrže."], ["Uslov", "Raspon vrednosti je mali: ovde najviše 20.001. Za proizvoljne ključeve se uzima podela oko k-tog mesta."]],
    frames({ nums, k }) {
      const f = [], low = Math.min(...nums), high = Math.max(...nums), seen = [], full = counted(nums), most = Math.max(...full.map((x) => x.n)), having = Array(most + 1).fill(0);
      const snap = (o) => f.push({ p: seen.map((x) => ({ ...x })), having: null, ...o });
      snap({ i: -1, note: `raspon: ${high - low + 1}`, hl: ["let mut count = vec![0_u32; (high - low) as usize + 1];"], say: `Najmanji broj je ${sg(low)}, a najveći ${sg(high)}, pa tabela ima ${high - low + 1} ${plural(high - low + 1, "mesto", "mesta", "mesta")}. Broj x ima brojač na mestu ${low < 0 ? `x + ${-low}` : low ? `x − ${low}` : "x"}. Crtaju se samo brojevi koji su viđeni.` });
      nums.forEach((v, i) => {
        const e = seen.find((x) => x.v === v);
        if (e) e.n++; else seen.push({ v, n: 1 });
        const n = e?.n ?? 1;
        snap({ i, on: v, note: `count[${v - low}] = ${n}`, hl: n === 1 ? ["different.push(x);", "*times += 1;"] : ["*times += 1;"], say: n === 1 ? `${sg(v)} ima brojač na mestu ${v - low}, i on je nula. ${i === 0 ? `Zato je ovo prvi primerak, pa se broj zapiše i u spisak ${code("different")}. Kasnije se prolazi samo kroz taj spisak, a ne kroz celu tabelu.` : "Nov je, pa ide i u spisak."}` : `${sg(v)} opet: brojač je ${n}.` });
      });
      snap({ i: nums.length, having: [...having], note: `najviše pojavljivanja: ${most}`, hl: ["let mut having = vec![0_usize; most + 1];"], say: `Sada druga tabela. Na mestu c će pisati <b>koliko različitih brojeva</b> se javlja tačno c puta. Najviše je ${most}, pa ima ${most + 1} ${plural(most + 1, "mesto", "mesta", "mesta")}.` });
      full.forEach((x, at) => { having[x.n]++; snap({ i: nums.length, at, having: [...having], c: x.n, note: `having[${x.n}] = ${having[x.n]}`, hl: ["having[times(x)] += 1;"], say: `${sg(x.v)} se javlja ${puta(x.n)}, pa mesto ${x.n} raste na ${having[x.n]}.${at === 0 ? " Koji je to broj, više se ne pamti. Bitno je samo koliko takvih ima." : ""}` }); });
      let border = most, taken = having[most];
      snap({ i: nums.length, having: [...having], border, taken, note: `granica ${border}, skupljeno ${taken} od ${k}`, hl: ["let (mut border, mut taken) = (most, having[most]);"], say: `Granica kreće od najčešćih. Sa bar ${puta(border)} ${taken === 1 ? "je jedan broj" : `ima ih ${taken}`}, a treba ${k}.` });
      while (taken < k) {
        border--; taken += having[border];
        snap({ i: nums.length, having: [...having], border, taken, note: `granica ${border}, skupljeno ${taken} od ${k}`, hl: ["border -= 1;", "taken += having[border];"], say: `Nije dovoljno, pa se granica spušta na ${border}. ${having[border] ? `Tu ih je još ${having[border]}, ukupno ${taken}.` : "Tu nema nikoga."}` });
      }
      const ans = full.filter((x) => x.n >= border).map((x) => x.v);
      snap({ i: nums.length, having: [...having], border, taken, done: true, answer: ans, note: `ostaju sa bar ${puta(border)}`, hl: ["different.retain(|&x| times(x) >= border);"], say: `Skupljeno je tačno ${k}. Iz spiska različitih ostaju samo oni koji se javljaju bar ${puta(border)}: <b>${list(ans)}</b>. ${k === full.length ? "To su svi, jer je k jednako broju različitih." : `Nijedan broj nije upoređen sa drugim brojem, samo sa granicom.`}` });
      return f;
    },
    draw(f, { nums }) {
      const HX = (c) => LX + c * 50;
      return [...row("a", 24, "nums", nums, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")),
        ...pairs(86, "different", f.p, (v, i) => { const n = f.p[i].n; return f.done ? (n >= f.border ? "found" : "dim") : f.border != null ? (n >= f.border ? "active" : "idle") : i === f.at || v === f.on ? "active" : "idle"; }),
        ...(f.having ? [label("h0", 16, 200, "puta"), label("h1", 16, 230, "having"), ...f.having.flatMap((n, c) => [mark.text("hc" + c, HX(c) + 22, 200, c, { anchor: "middle", size: 13, cls: c === f.border || c === f.c ? "strong" : "label" }), mark.cell("h" + c, HX(c), 210, 44, 32, n, { size: 15, round: true, state: c === f.c || c === f.border ? "active" : f.border != null && c > f.border ? "seen" : n ? "idle" : "ghost" })])] : []),
        ...(f.border != null ? [mark.pointer("border", HX(f.border) + 22, 248, "border", { state: "active" })] : []),
        ...(f.done ? result(320, f.answer) : []), strong(430, f.note)];
    },
    article: [
      ["Ideja", `
        <p>Ako se unapred zna <b>koliko puta</b> broj mora da se javi da bi ušao, odgovor je jedan prolaz: propusti sve koji to imaju. Ta granica je broj pojavljivanja k-tog najčešćeg. Da bi se našla, ne treba znati ko je k-ti, nego samo koliko ih na kom nivou ima.</p>
        <p>Isto radi nastavnik koji zna da petica ima mesta za desetoro. Ne ređa radove, nego prebroji koliko ih ima 100 poena, koliko 99, i spušta granicu dok se mesta ne popune.</p>`],
      ["Zašto je tačno", `
        <p>${code("taken")} je broj različitih brojeva sa bar ${code("border")} pojavljivanja. Granica se spušta dok ih nije bar k. Zadatak garantuje da je k-ti strogo češći od sledećeg, pa se na k stiže tačno, bez viška. Ispod granice 1 se ne ide, jer je sa bar jednim pojavljivanjem svih d različitih, a k nije veće od d.</p>
        <p>Kad jedinstvenost ne bi bila garantovana, na granici bi moglo da ih bude više od k. Tada se posle propuštanja uzme samo prvih k, uz dogovor ko ima prednost.</p>`],
      ["Zašto postoji spisak različitih", `
        <p>Može i bez njega: posle brojanja se prođe cela tabela, a nule se preskoče. Tada i niz od deset brojeva plaća nekoliko prolaza kroz 20.001 mesto. Sa spiskom se plaća samo pražnjenje tabele. Na najdužem nizu je oblik bez spiska brži, jer se tabela čita redom i nema provere „da li je nov“. Obe brojke su u poređenju.</p>`],
      ["Zašto se oduzima najmanji", `
        <p>Vrednosti su i negativne, a mesto u nizu ne može da bude. Uz to tabela tako ima samo onoliko mesta koliki je raspon u <b>ovom</b> nizu. Kad su svi brojevi između 500 i 600, to je 101 mesto, a ne 20.001. Vidi ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + R)</b>, gde je R raspon vrednosti. Zadatak ga ograničava na 20.001, dakle na stalan broj, pa je po n linearno, i to u svakom slučaju. Kod mape je linearno samo u proseku. <b>Memorija, O(n + R)</b>: tabela od najviše 80 KB, i ${code("having")}, koji je dugačak koliko i najveći broj pojavljivanja.</p>`],
      ["Kada ne može", `
        <p>Kad su ključevi tekst, ili brojevi iz celog opsega ${code("i32")}, tabela ne može da se napravi. Brojanje onda ide u ${concept("hashmap", "mapu")}. Drugi deo, granica iz tabele ${code("having")}, radi i tada, jer zavisi samo od brojeva pojavljivanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("times")} se prvo koristi kao ime za vezu ka brojaču u petlji, a posle nje kao zatvorenje koje čita brojač. Prvo ime ne živi van petlje.</li>
        <li>${concept("retain", "retain")} zadržava one koji zadovoljavaju uslov, u istom nizu, pa se za odgovor ne pravi nov.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 347, title: "Top K Frequent Elements", difficulty: "Srednje", url: "https://leetcode.com/problems/top-k-frequent-elements/",
    meta: {
      date: "2026-12-29",
      card: "najveci-k",
      summary: "k brojeva koji se u nizu najčešće javljaju, brže od uređivanja celog niza.",
      topics: ["Array", "Hash table", "Sorting"],
      techniques: ["Counting", "Direct addressing", "Hash table", "Quickselect", "Sorting", "Value buckets"],
      structures: ["BinaryHeap", "HashMap", "Vec"],
      rust: ["BinaryHeap", "chunk_by", "entry", "or_default", "retain", "rev", "Reverse", "sort_by", "truncate"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Najčešći nije najveći", values: { nums: "8 5 3 8 5 1 3 5 3 -2 3", k: "2" } },
        { label: "LeetCode 1", values: { nums: "1 1 1 2 2 3", k: "2" } },
        { label: "LeetCode 2", values: { nums: "1", k: "1" } },
        { label: "Svi različiti, k = n", values: { nums: "4 -7 9 0 2", k: "5" } },
        { label: "k = broj različitih", values: { nums: "6 6 6 1 1 9", k: "3" } },
        { label: "Prazne kante između", values: { nums: "5 5 5 5 5 5 5 2 2 9 4", k: "2" } },
      ],
      parse(q) {
        const nums = q.nums.replace(/[[\]]/g, "").replace(/−/g, "-").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d{1,2}$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od -99 do 99.`); return +t || 0; });
        if (!nums.length || nums.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        const d = new Set(nums).size, k = +q.k;
        if (!/^\d{1,2}$/.test(q.k.trim()) || k < 1 || k > d) throw new Error(`k: ceo broj od 1 do ${d}, koliko ima različitih.`);
        if (!clear(nums, k)) throw new Error(`k: za k = ${k} odgovor nije jedinstven, a zadatak garantuje da jeste.`);
        return { nums, k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), spread = [3, 6, 199][r(3)], nums = Array.from({ length: 1 + r(MAX_N) }, () => r(spread) - (spread >> 1));
        const allowed = Array.from({ length: new Set(nums).size }, (_, i) => i + 1).filter((k) => clear(nums, k));
        return { nums, k: allowed[r(allowed.length)] };
      },
      /** Nezavisno od scena: k različitih brojeva, i nijedan izostavljen nije čest kao neki izabran. */
      valid({ nums, k }, ans) {
        const times = (v) => nums.filter((x) => x === v).length;
        return ans.length === k && new Set(ans).size === k && nums.every((x) => ans.includes(x) || ans.every((y) => times(y) > times(x)));
      },
    },
    scenes: [task, sorting, heapScene, buckets, quick, twice],
    compare: {
      nLabel: "dužina niza",
      layouts: [["wide", "ceo opseg, malo k"], ["few", "100 mogućih vrednosti, malo k"], ["all", "ceo opseg, k = svi različiti"], ["one", "samo jedan broj"]],
      benchNote: "Medijana 9 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Malo k znači 10, ili prvo veće za koje je odgovor jedinstven. U vreme ulazi i oslobađanje memorije.",
      verdictTitle: "Izabrano: dvostruko brojanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : r < 1e6 ? `${num(Math.round(r / 100) / 10)} µs` : `${num(Math.round(r / 1e5) / 10)} ms`);
        const N = 100000, w = at("wide", N), few = at("few", N), ten = at("wide", 10), one = at("one", N);
        const names = { sorting: "uređivanje", min_heap: "gomila", buckets: "kante", quickselect: "podela" }, kinds = { wide: "ceo opseg", few: "100 vrednosti", all: "traže se svi različiti", one: "samo jedan broj" };
        // Za svaki ulaz i veličinu samo najbrži od ostalih, ako je brži od izabranog.
        const loses = Object.keys(kinds).map((l) => {
          const worse = bench[l].map((r) => [r, Object.keys(names).reduce((p, q) => (r[q] < r[p] ? q : p))]).filter(([r, key]) => r.count_twice > r[key] * 1.03);
          return worse.length ? `${kinds[l]}: ${worse.map(([r, key]) => `n = ${num(r.n)}, ${names[key]} ${t(r[key])} prema ${t(r.count_twice)}`).join("; ")}` : null;
        }).filter(Boolean);
        return `<p>Linearno u svakom slučaju, bez heša. Niz od ${num(N)} brojeva iz celog opsega reši za ${t(w.count_twice)}, a kad je mogućih vrednosti samo 100, za ${t(few.count_twice)}.</p>
        <ul><li><b>Zašto ne uređivanje:</b> ${t(w.sorting)} za isti niz, ${x(w.sorting, w.count_twice)} puta duže.</li>
        <li><b>Zašto ne gomila, kante ili podela:</b> ${t(w.min_heap)}, ${t(w.buckets)} i ${t(w.quickselect)}. Sve tri broje u mapi, i to je skoro celo njihovo vreme. Kad ključevi nisu mali celi brojevi, od njih se uzima podela.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `naveden je najbrži od ostalih. ${loses.map((s) => s[0].toUpperCase() + s.slice(1)).join(". ")}.` : "ni na jednoj merenoj veličini."} Na kratkom nizu iz celog opsega plaća se pražnjenje tabele od 20.001 brojača: ${t(ten.count_twice)} za deset brojeva. Kad je ceo niz isti broj, uređivanje nema šta da radi: ${t(one.sorting)} prema ${t(one.count_twice)} za ${num(N)}.</li>
        <li><b>Bez spiska različitih:</b> isto rešenje koje svaki put prelazi celu tabelu traje ${t(w.full_scan)} za ${num(N)} brojeva, ali ${t(ten.full_scan)} za deset. Izabran je oblik koji ni na kratkom nizu nije mnogo skup.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje radi u dva dela posla", `
          <table><thead><tr><th>rešenje</th><th>brojanje</th><th>izbor</th></tr></thead><tbody>
          <tr><td>uređivanje</td><td>dužine grupa u uređenom nizu</td><td>uređivanje svih parova</td></tr>
          <tr><td>gomila od k</td><td>mapa</td><td>poređenje sa najslabijim od k</td></tr>
          <tr><td>kante</td><td>mapa</td><td>broj pojavljivanja kao adresa</td></tr>
          <tr><td>podela</td><td>mapa</td><td>podela oko mesta k − 1</td></tr>
          <tr><td>dvostruko brojanje</td><td>tabela po vrednosti</td><td>granica iz tabele brojača</td></tr></tbody></table>
          <p>Bolji izbor sam po sebi malo donosi. Vidi se po srednja tri reda: tri različita izbora iza istog brojanja imaju slična vremena.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Mali celi brojevi:</b> dvostruko brojanje.</li>
          <li><b>Tekst, adrese, šifre:</b> mapa, pa podela oko k-tog mesta.</li>
          <li><b>Parovi stižu redom</b>, na primer iz baze ili sa više servera: gomila od k.</li>
          <li><b>Treba i redosled</b> među prvih k: podela, pa uredi samo tih k.</li>
          <li><b>Kratak niz:</b> uređivanje.</li></ul>`],
        ["Kad ni brojači ne staju u memoriju", `
          <p>Na toku sa milionima različitih ključeva tačan odgovor traži brojač za svaki. Ako je dovoljan približan, pamti se nekoliko puta k kandidata (Misra-Gris, vidi ${problem("0229", "majority_element_2", "", "Majority Element II")}), ili se broji u maloj tabeli u kojoj više ključeva deli isto mesto: <a href="../../data_structures/count_min_sketch/index.html">Count-Min Sketch</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gomila od svih d parova, pa k skidanja.</b> O(n + k log n). Ista struktura kao drugo rešenje, samo drži sve umesto najboljih k.</li>
          <li><b>Uređivanje parova posle mape.</b> O(n + d log d). Dobar i kratak oblik za svakodnevni kod. Od podele se razlikuje samo po tome što uredi i ono što se odseca.</li>
          <li><b>Brojanje, a izbor kantama ili podelom.</b> Tabela po vrednosti radi i ispred njih. Granica je zadržana jer ne pravi ni parove ni kante.</li></ul>`],
      ],
    },
  });
})();
