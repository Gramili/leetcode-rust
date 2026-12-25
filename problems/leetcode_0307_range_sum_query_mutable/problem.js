// Range Sum Query - Mutable: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const page = (path, t) => `<a href="../../${path}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const reads = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;
  const MAX_N = 10, MAX_CALLS = 5;
  const total = (a, from = 0, to = a.length) => a.slice(from, to).reduce((x, y) => x + y, 0);
  const show = (v) => (v < 0 ? `−${-v}` : String(v));
  const signed = (d) => (d < 0 ? `−${-d}` : `+${d}`);
  /** Sabirci u jednom redu; negativni idu u zagradu. */
  const plus = (list) => list.map((v, i) => (i && v < 0 ? `(${show(v)})` : show(v))).join(" + ");
  const nameOf = (c) => (c.sum ? `sum_range(${c.left}, ${c.right})` : `update(${c.at}, ${c.val})`);
  const answersOf = ({ nums, calls }) => { const a = [...nums], out = []; for (const c of calls) if (c.sum) out.push(total(a, c.left, c.right + 1)); else a[c.at] = c.val; return out; };

  // ---------- strukture ----------
  const low = (i) => i & -i;
  const bin = (i, w = 0) => i.toString(2).padStart(w, "0");
  const prefixOf = (a) => a.reduce((p, v) => [...p, p.at(-1) + v], [0]);
  const fenwickOf = (a) => { const t = [0, ...a]; for (let i = 1; i < t.length; i++) if (i + low(i) < t.length) t[i + low(i)] += t[i]; return t; };
  const climb = (at, n) => { const p = []; for (let i = at + 1; i <= n; i += low(i)) p.push(i); return p; };
  /** Polja koja zbir pročita: prvo ona koja se dodaju, pa ona koja se oduzimaju, i mesto susreta. */
  const paths = (lo, hi) => { const add = [], sub = []; while (hi > lo) { add.push(hi); hi &= hi - 1; } while (lo > hi) { sub.push(lo); lo &= lo - 1; } return { add, sub, meet: lo }; };
  const sizeOf = (n) => Math.ceil(Math.sqrt(n));
  const segmentOf = (a) => { const n = a.length, t = [...Array(n).fill(0), ...a]; for (let k = n - 1; k >= 1; k--) t[k] = t[2 * k] + t[2 * k + 1]; return t; };
  /** Koliko polja dira jedan poziv, po rešenju. */
  const costs = {
    plain: (n, c) => (c.sum ? c.right - c.left + 1 : 1),
    prefix: (n, c) => (c.sum ? 2 : n - c.at),
    blocks: (n, c) => { if (!c.sum) return 2; const s = sizeOf(n), lo = c.left, hi = c.right + 1, f = Math.ceil(lo / s), l = Math.floor(hi / s); return f >= l ? hi - lo : f * s - lo + (l - f) + hi - l * s; },
    segment: (n, c) => { let k = 0; if (!c.sum) { for (let i = c.at + n; i >= 1; i = i >> 1) k++; return k; } for (let lo = c.left + n, hi = c.right + 1 + n; lo < hi; lo >>= 1, hi >>= 1) { if (lo & 1) { k++; lo++; } if (hi & 1) { k++; hi--; } } return k; },
    fenwick: (n, c) => { if (!c.sum) return climb(c.at, n).length; const p = paths(c.left, c.right + 1); return p.add.length + p.sub.length; },
  };

  // ---------- crtanje ----------
  const COL = 66;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const x0 = (n) => (W - n * COL) / 2;
  const top = (f) => [...(f.top ? [strong("top", 8, 22, f.top)] : []), ...(f.right ? [label("cnt", W - 8, 22, f.right, { anchor: "end" })] : [])];
  const items = (a, y, look = () => "idle") => a.map((v, i) => mark.cell("a" + i, x0(a.length) + i * COL + 3, y, COL - 6, 34, show(v), { size: 16, sub: String(i), state: look(i) }));
  const drawSums = (f, y) => [label("ol", 8, y + 20, "zbirovi"), ...(f.out.length ? f.out.map((v, i) => mark.cell("o" + i, 80 + i * 76, y, 70, 30, show(v), { size: 15, state: f.done ? "found" : f.fresh && i === f.out.length - 1 ? "active" : "seen" })) : [mark.text("oe", 80, y + 20, "još nijedan", { size: 14 })])];

  // ---------- 0. zadatak ----------
  const BIG = [["samo brojevi", "30.000", "1"], ["svi zbirovi od početka", "2", "30.000"], ["blokovi od po 174", "516", "2"], ["stablo zbirova", "27", "16"], ["Fenwick tree", "28", "15"]];
  const ORDER = ["plain", "prefix", "blocks", "segment", "fenwick"];
  const table = (rows, upto, heads) => {
    const X = [30, 420, 620], out = [label("th0", X[0], 62, "šta se čuva"), label("th1", X[1], 62, heads[0], { anchor: "middle" }), label("th2", X[2], 62, heads[1], { anchor: "middle" })];
    rows.slice(0, upto).forEach((row, r) => { const y = 78 + r * 46; out.push(mark.text("tn" + r, X[0], y + 23, row[0], { size: 15 }), ...[1, 2].map((k) => mark.cell(`tc${r}_${k}`, X[k] - 60, y, 120, 36, String(row[k]), { size: 16, state: row[2 + k] ?? "idle" }))); });
    return out;
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gotov zbir pomaže pitanju, a smeta izmeni", height: 330,
    lead: "Niz se stalno menja, a između izmena se traže zbirovi njegovih delova. Koliko gotovih zbirova treba čuvati? Slika prvo izvrši pozive, a zatim za svaku mogućnost prebroji koliko polja bi oni dirali.",
    frames(input) {
      const { nums, calls } = input, n = nums.length, a = [...nums], out = [], f = []; let changed = false, asked = 0;
      f.push({ kind: "items", a: [...a], out: [], top: "nums", say: `Niz ima ${numbers(n)}. Pozivi stižu jedan po jedan, i ne zna se unapred kojih će biti više: izmena ili pitanja.` });
      for (const [i, c] of calls.entries()) {
        const name = `${i + 1}. ${nameOf(c)}`;
        if (c.sum) {
          const s = total(a, c.left, c.right + 1); out.push(s); asked++;
          f.push({ kind: "items", a: [...a], out: [...out], fresh: true, top: name, look: { from: c.left, to: c.right, state: "compare" }, say: `Zbir od mesta ${c.left} do mesta ${c.right}, ${asked === 1 ? "sa <b>oba</b> kraja" : "opet sa oba kraja"}: ${c.right > c.left ? `${plus(a.slice(c.left, c.right + 1))} = ` : ""}<b>${show(s)}</b>.${changed && asked > 1 ? " Računa se sa novim vrednostima." : ""}` });
        } else {
          const was = a[c.at]; a[c.at] = c.val;
          f.push({ kind: "items", a: [...a], out: [...out], top: name, look: { from: c.at, to: c.at, state: "active" }, say: `Na mestu ${c.at} je bilo ${show(was)}, a sada je ${show(c.val)}. ${changed ? "" : `${code("update")} <b>upisuje</b> vrednost, a ne dodaje je.`}${was === c.val ? " Ovde se ništa nije promenilo, i to je dozvoljeno." : ""}` });
          changed = true;
        }
      }
      const q = calls.find((c) => c.sum), u = calls.find((c) => !c.sum) ?? { at: 0, val: a[0] };
      const rows = ORDER.map((k, i) => [BIG[i][0].replace("174", String(sizeOf(n))), costs[k](n, q), costs[k](n, u)]);
      const heads = [`zbir ${q.left}..=${q.right} pročita`, `izmena mesta ${u.at} promeni`];
      f.push({ kind: "table", rows, upto: 1, heads, out: [], say: `Koliko polja dira jedan poziv? Ako se čuvaju samo brojevi, izmena je jedan upis, a zbir ${q.left}..=${q.right} čita ${costs.plain(n, q)}. Svaki sledeći zbir kreće iz početka, i kad je skoro isti.` });
      f.push({ kind: "table", rows, upto: 2, heads, out: [], say: `Druga krajnost: spreman je zbir od početka do svakog mesta. Pitanje je tada oduzimanje dva broja. Ali broj sa mesta ${u.at} je u svim zbirovima iza njega, ovde ih je ${costs.prefix(n, u)}, i <b>svaki treba ispraviti</b>.` });
      f.push({ kind: "table", rows, upto: 5, heads, out: [], say: `Između su tri rešenja koja čuvaju manje: svaki broj ulazi u <b>malo</b> gotovih zbirova, a svaki deo se od njih sastavi u <b>malo</b> koraka. Na ovako kratkom nizu razlika nije velika.` });
      f.push({ kind: "table", rows: BIG.map(([name, s, w], i) => [name, s, w, ...(i < 2 ? [i ? "idle" : "compare", i ? "compare" : "idle"] : i === 4 ? ["found", "found"] : [])]), upto: 5, heads: ["zbir, najviše", "izmena, najviše"], out: [], answer: answersOf(input), say: `Najveći dozvoljen niz ima 30.000 brojeva, i tu se vidi. Prva dva rešenja imaju po jednu operaciju od 30.000 koraka, a kad se pozivi smenjuju, ona se stalno plaća. Kod poslednja dva su <b>obe</b> ispod 30.` });
      return f;
    },
    draw: (f) => (f.kind === "table" ? table(f.rows, f.upto, f.heads) : [...top(f), ...items(f.a, 110, (i) => (f.look && i >= f.look.from && i <= f.look.to ? f.look.state : f.look ? "dim" : "idle")), ...drawSums(f, 240)]),
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("NumArray")} koja dobije niz, i zatim odgovara na dve vrste poziva, izmešane bilo kojim redom:</p>
        <pre>NumArray([1, 3, 5])
sum_range(0, 2) -> 9
update(1, 2)          niz je sada 1 2 5
sum_range(0, 2) -> 8</pre>
        <p>U polju za unos ${code("1..=8")} traži zbir od mesta 1 do mesta 8, a ${code("2=1")} na mesto 2 upisuje 1.</p>`],
      ["Razlika prema zadatku 303", `
        <p>U zadatku 303 je isto pitanje, ali se niz nikad ne menja. Tada je dovoljno jednom napraviti ${concept("prefiksni-zbirovi", "prefiksne zbirove")}, i svako pitanje je jedno oduzimanje. Funkcija ${code("update")} je jedina razlika, i ona to rešenje obara: jedna izmena pokvari sve zbirove iza sebe.</p>`],
      ["Ključno zapažanje", `
        <p>Svaki gotov zbir skraćuje neko pitanje, a produžava svaku izmenu broja koji je u njemu. Zato se gledaju <b>dva broja odjednom</b>: u koliko gotovih zbirova ulazi jedan broj, i od koliko gotovih zbirova se sastavi jedan deo niza.</p>
        <p>Kad je jedno od ta dva 1, drugo je n. Cilj je da oba budu mala, i to se postiže zbirovima različitih dužina: kratkim za ivice dela, dugačkim za sredinu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 30.000, vrednosti od −100 do 100.</li>
        <li>Poziva je najviše 30.000, računajući obe funkcije. Najviše 30.000 · 30.000 = 900 miliona sabiranja za prosto rešenje, u najgorem slučaju.</li>
        <li>Najveći zbir je 3 miliona, pa ${code("i32")} ima dovoljno mesta.</li></ul>`],
      ["Zamke", `
        <ul><li><b>${code("update")} postavlja, ne dodaje.</b> Strukture koje pamte zbirove traže razliku, pa stara vrednost mora da bude poznata.</li>
        <li><b>Desni kraj pripada delu.</b> Rešenja iznutra računaju bez njega, sa ${code("right + 1")}. To treba uraditi jednom, na ulazu u funkciju.</li>
        <li><b>Isto mesto više puta.</b> Važi poslednja vrednost, pa se razlika računa prema njoj, a ne prema početnom nizu.</li></ul>`],
    ],
  };

  /** Zajednički okvir scena: niz, izvršeni zbirovi i brojač dodirnutih polja. */
  function player({ nums, calls }, extra) {
    const a = [...nums], out = [], f = []; let touched = 0;
    const snap = (o) => f.push({ a: [...a], out: [...out], right: `dodirnutih polja: ${touched}`, ...extra(), ...o });
    return { a, out, f, snap, calls, touch: (k) => (touched += k), count: () => touched };
  }
  const inside = (c) => (i) => i >= c.left && i <= c.right;

  // ---------- 1. samo brojevi ----------
  const plain = {
    id: "niz", tab: "1. Samo brojevi", name: "Samo brojevi", file: "plain", technique: ["Brute force"], title: "Ništa se ne pamti, pa ništa ne zastari", height: 240,
    time: "O(n)", space: "O(n)",
    lead: "Izmena je jedan upis u niz. Svaki zbir se računa iz početka, onog trenutka kad neko pita.",
    pro: "Dva reda koda; izmena je najbrža moguća, a na nizu od desetak brojeva je i pitanje među najbržima", con: "Svako pitanje čita ceo traženi deo",
    why: [["Prednost", "Do stotinak brojeva se složenija struktura ne isplati."], ["Mana", "Za 30.000 brojeva jedno pitanje može da znači 30.000 sabiranja."]],
    frames(input) {
      const p = player(input, () => ({})); let told = false;
      p.snap({ top: "new(nums)", hl: ["NumArray { nums }"], say: "Konstruktor samo preuzme niz. Nijedan zbir se ne računa unapred." });
      for (const c of p.calls) {
        if (!c.sum) { const was = p.a[c.at]; p.a[c.at] = c.val; p.touch(1); p.snap({ top: nameOf(c), look: { from: c.at, to: c.at, state: "active" }, hl: ["self.nums[index as usize] = val;"], say: `Umesto ${show(was)} upiše se ${show(c.val)}. Jedan upis, i nijedan drugi podatak od njega ne zavisi.` }); continue; }
        const part = p.a.slice(c.left, c.right + 1), s = total(part); p.out.push(s); p.touch(part.length);
        p.snap({ top: nameOf(c), fresh: true, look: { from: c.left, to: c.right, state: "compare" }, hl: ["self.nums[left as usize..=right as usize].iter().sum()"], say: `${part.length > 1 ? `${plus(part)} = ` : "Deo je samo jedan broj, "}<b>${show(s)}</b>. ${told ? `Opet iz početka, ${reads(part.length)}.` : `Pročitano je svako polje dela, njih ${part.length}. Posle toga se zbir zaboravi.`}` }); told = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["nums: Vec<i32>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Skoro sve su čitanja u zbirovima, a delovi koji se preklapaju sabirani su svaki put iznova.` });
      return p.f;
    },
    draw: (f) => [...top(f), ...items(f.a, 74, (i) => (f.done ? "seen" : f.look ? (i >= f.look.from && i <= f.look.to ? f.look.state : "dim") : "idle")), ...drawSums(f, 180)],
    article: [
      ["Ideja", `<p>To je ${concept("gruba-sila", "gruba sila")}: uradi tačno ono što piše u zadatku. Nema ničega što bi moglo da se ne slaže sa nizom, pa u testovima ovakav oblik služi kao merilo za ostale.</p>`],
      ["Zašto je brže nego što izgleda", `<p>Brojevi stoje u memoriji jedan do drugog, a sabiranje celih brojeva sme da se obavi bilo kojim redom. Prevodilac zato jednom naredbom sabira po nekoliko njih. Koliko dugo to nadoknađuje linearnu složenost, piše u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme</b>: izmena O(1), zbir O(n). Za najveći niz i pitanja preko celog niza to je 30.000 sabiranja po pozivu. <b>Memorija, O(n)</b>: sam niz, 120 KB za 30.000 brojeva.</p>`],
      ["Kad je ovo dovoljno", `<ul><li>Niz je kratak.</li><li>Izmena je mnogo, a pitanje stiže tek ponekad.</li><li>Traženi delovi su kratki: cena zavisi od dela, a ne od niza.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("left as usize..=right as usize")} je opseg sa oba kraja, tačno kako zadatak traži. Ako je desni kraj van niza, program se prekida, umesto da pročita tuđu memoriju.</li>
        <li>${code("update")} traži ${code("&mut self")}. LeetCode-ov šablon ume da ponudi ${code("&self")}; potpis sme da se promeni.</li>
        <li>${concept("sum-i-product", "sum")} ovde zna tip iz povratne vrednosti funkcije, pa ga ne treba pisati.</li></ul>`],
    ],
  };

  // ---------- 2. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksi", tab: "2. Zbirovi od početka", name: "Zbirovi od početka", file: "prefix", technique: ["Prefix sums"], title: "Pitanje je oduzimanje, a izmena ispravlja sve iza sebe", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Za svako mesto je spreman zbir svega pre njega. To je najbolje rešenje dok se niz ne menja. Ovde se menja.",
    pro: "Zbir su dva čitanja, ma koliko deo bio dugačak; kad su izmene retke, najbrže do desetak hiljada brojeva", con: "Izmena na početku niza ispravlja skoro sve zbirove",
    why: [["Prednost", "Kad izmena skoro da nema, ništa nije brže od jednog oduzimanja."], ["Mana", "Izmena prvog broja u nizu od 30.000 znači 30.000 upisa."]],
    frames(input) {
      let sums = prefixOf(input.nums); const p = player(input, () => ({ sums: [...sums] })), n = input.nums.length, told = {};
      p.snap({ top: "new(nums)", hl: ["total += x;"], say: `Jedan prolaz napravi sve zbirove. Na mestu k stoji zbir prvih k brojeva, pa je na mestu 0 nula, a na mestu ${n} zbir celog niza, ${show(sums[n])}.` });
      for (const c of p.calls) {
        if (c.sum) {
          const [hi, lo] = [sums[c.right + 1], sums[c.left]]; p.out.push(hi - lo); p.touch(2);
          p.snap({ top: nameOf(c), fresh: true, two: [c.left, c.right + 1], part: c, hl: ["self.sums[right as usize + 1] - self.sums[left as usize]"], say: `${show(hi)} − ${lo < 0 ? `(${show(lo)})` : lo} = <b>${show(hi - lo)}</b>. ${told.sum ? "Opet samo dva čitanja." : `Od svega do mesta ${c.right} oduzme se ${c.left ? `sve ispred mesta ${c.left}` : "nula, jer ispred nema ničega"}, i ostane baš traženi deo.`}` }); told.sum = true; continue;
        }
        const was = p.a[c.at], d = c.val - was;
        p.snap({ top: nameOf(c), two: [c.at, c.at + 1], part: { left: c.at, right: c.at }, hl: ["let delta = val - (self.sums[at + 1] - self.sums[at]);"], say: `Sam niz se ne čuva, ali se stara vrednost vidi iz dva susedna zbira: ${show(sums[c.at + 1])} − ${sums[c.at] < 0 ? `(${show(sums[c.at])})` : sums[c.at]} = ${show(was)}. Nova je ${show(c.val)}, pa je razlika ${d ? signed(d) : "nula"}.` });
        p.a[c.at] = c.val; sums = prefixOf(p.a); p.touch(n - c.at);
        p.snap({ top: nameOf(c), from: c.at + 1, part: { left: c.at, right: c.at }, hl: ["for sum in &mut self.sums[at + 1..] {", "*sum += delta;"], say: `Broj sa mesta ${c.at} ulazi u svaki duži zbir. ${told.update ? "" : "<b>Svi oni sada nisu tačni.</b> "}Dodaje im se ${d ? signed(d) : "nula"}: ${fields(n - c.at)} zbog jedne izmene.` }); told.update = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["sums: Vec<i32>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Pitanja su skoro besplatna, pa cenu određuje koliko ima izmena i koliko su blizu početka.` });
      return p.f;
    },
    draw(f) {
      const m = f.sums.length, w = Math.min(66, (W - 16) / m), x = (W - w * m) / 2;
      return [...top(f), label("pl", 8, 56, "sums: zbir prvih k brojeva"), ...f.sums.map((v, i) => mark.cell("p" + i, x + i * w + 3, 66, w - 6, 34, show(v), { size: 15, sub: String(i), state: f.done ? "seen" : f.two?.[1] === i ? "active" : f.two?.[0] === i ? "compare" : f.from != null && i >= f.from ? "active" : "idle" })),
        label("al", 8, 158, "niz (ne čuva se, samo za sliku)"), ...items(f.a, 168, (i) => (f.part && inside(f.part)(i) ? "seen" : f.part ? "dim" : "idle")), ...drawSums(f, 270)];
    },
    article: [
      ["Ideja", `<p>Zbir dela je razlika dva zbira od početka. Zašto nula na početku niza zbirova, i šta se sve još na taj način računa, opisano je na stranici ${concept("prefiksni-zbirovi", "Prefix sums")}, a korak po korak u ${page("algorithms/prefix_sums", "istoimenom algoritmu")}.</p>`],
      ["Gde puca", `<p>Zbirovi iza izmenjenog mesta sadrže staru vrednost. Mogu ili da se isprave odmah, svaki, ili da se naprave ponovo. I jedno i drugo je O(n). Za nasumično mesto je to u proseku pola niza.</p>`],
      ["Zašto je tačno", `<p>Zbir prvih k brojeva sadrži broj sa mesta i tačno kad je k veće od i. Zato petlja kreće od ${code("at + 1")}, ni ranije ni kasnije, i svima doda istu razliku.</p>`],
      ["Složenost", `<p><b>Vreme</b>: zbir O(1), izmena O(n), pravljenje O(n). <b>Memorija, O(n)</b>: jedan niz od n + 1 brojeva. Sam niz nije potreban.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad se menja retko, a pita stalno. Ispravka ide redom kroz memoriju i prevodilac je ubrza, pa je sa jednom izmenom na 99 pitanja ovo najbrže do 10.000 brojeva, a na 30.000 je blizu izabranog; brojke su u poređenju. Kad izmene stižu u grupama, primeni ih sve, pa jednom napravi zbirove.</p>`],
      ["Zamka", `<p>Ako se uz zbirove čuva i niz, oba moraju da se menjaju zajedno. Ovde je izostavljen, pa ne mogu da se raziđu.</p>`],
    ],
  };

  // ---------- 3. blokovi ----------
  const blocks = {
    id: "blokovi", tab: "3. Blokovi", name: "Blokovi od √n", file: "blocks", technique: ["Square root decomposition"], title: "Celi blokovi iz tabele, ivice broj po broj", height: 300,
    time: "O(√n)", space: "O(n)",
    lead: "Niz se podeli na blokove od oko √n brojeva, i uz svaki se čuva samo njegov zbir. Izmena dira jedan blok, a pitanje uzme cele blokove i dva ostatka.",
    pro: "Izmena su dva upisa, najbrže od svih struktura koje imaju gotove zbirove; kod se lako prilagodi i za druge operacije", con: "Zbir raste sa √n, i ima tri petlje čije se dužine teško predviđaju",
    why: [["Prednost", "Kad izmena ima mnogo više nego pitanja, brže je od oba stabla."], ["Mana", "Kad se pozivi smenjuju, zaostaje za Fenwick tree-om na svakoj merenoj veličini."]],
    frames(input) {
      const n = input.nums.length, size = sizeOf(n), sums = []; for (let i = 0; i < n; i += size) sums.push(total(input.nums, i, i + size));
      const p = player(input, () => ({ sums: [...sums], size })), told = {};
      p.snap({ top: "new(nums)", hl: ["let size = (nums.len() as f64).sqrt().ceil() as usize;", "let sums = nums.chunks(size).map(|block| block.iter().sum()).collect();"], say: `√${n} zaokruženo naviše je ${size}, pa ${size === 1 ? "je svaki broj svoj blok" : `blok ima ${numbers(size)}${n % size ? `, a poslednji samo ${n % size}` : ""}`}. Iznad niza su zbirovi blokova, ${sums.length === 1 ? "ovde jedan" : `njih ${sums.length}`}.` });
      for (const c of p.calls) {
        if (!c.sum) {
          const was = p.a[c.at], b = Math.floor(c.at / size), before = sums[b]; sums[b] += c.val - was; p.a[c.at] = c.val; p.touch(2);
          p.snap({ top: nameOf(c), blocks: [b], items: [c.at, c.at + 1], act: true, hl: ["self.sums[at / self.size] += val - self.nums[at];", "self.nums[at] = val;"], say: `Mesto ${c.at} je u bloku ${c.at} / ${size} = ${b}. Njegov zbir ${before === sums[b] ? `ostaje ${show(before)}` : `se sa ${show(before)} menja na ${show(sums[b])}`}, i upiše se nova vrednost. ${told.update ? "Opet dva upisa." : "<b>Dva upisa</b>, ma koliko niz bio dugačak, jer broj pripada samo jednom bloku."}` }); told.update = true; continue;
        }
        const lo = c.left, hi = c.right + 1, first = Math.ceil(lo / size), last = Math.floor(hi / size), s = total(p.a, lo, hi);
        if (first >= last) { p.touch(hi - lo); p.out.push(s); p.snap({ top: nameOf(c), fresh: true, items: [lo, hi], hl: ["if first >= last {", "return self.nums[from..to].iter().sum();"], say: `Između ${lo} i ${c.right} ne staje nijedan ceo blok. Gotovi zbirovi tu ne pomažu, pa se saberu brojevi: ${hi - lo > 1 ? `${plus(p.a.slice(lo, hi))} = ` : ""}<b>${show(s)}</b>.` }); continue; }
        const head = p.a.slice(lo, first * size), mid = sums.slice(first, last), tail = p.a.slice(last * size, hi);
        p.touch(mid.length);
        p.snap({ top: nameOf(c), blocks: Array.from({ length: last - first }, (_, k) => first + k), hl: ["let middle: i32 = self.sums[first..last].iter().sum();"], say: `Ceo u delu ${mid.length === 1 ? `je blok ${first}` : `su blokovi ${first} do ${last - 1}`}. ${mid.length === 1 ? "Njegov zbir je gotov" : "Njihovi zbirovi su gotovi"}: ${plus(mid)}${mid.length > 1 ? ` = ${show(total(mid))}` : ""}. ${told.sum ? "" : `Pokrivenih brojeva: ${(last - first) * size}, čitanja: ${mid.length}.`}` });
        p.touch(head.length + tail.length); p.out.push(s);
        if (head.length || tail.length) p.snap({ top: nameOf(c), fresh: true, blocks: Array.from({ length: last - first }, (_, k) => first + k), used: true, items: [lo, first * size], items2: [last * size, hi], hl: ["let head: i32 = self.nums[from..first * self.size].iter().sum();", "let tail: i32 = self.nums[last * self.size..to].iter().sum();", "head + middle + tail"], say: `Ostaju ivice, broj po broj: ${[head.length ? `levo ${plus(head)}` : "levo ništa", tail.length ? `desno ${plus(tail)}` : "desno ništa"].join(", ")}. Sve zajedno je <b>${show(s)}</b>. ${told.sum ? "" : "Svaka ivica je kraća od jednog bloka."}` });
        else p.snap({ top: nameOf(c), fresh: true, done2: true, blocks: Array.from({ length: last - first }, (_, k) => first + k), used: true, hl: ["head + middle + tail"], say: `Deo počinje i završava se tačno na granici bloka, pa ivica nema. Zbir je <b>${show(s)}</b>.` });
        told.sum = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["size: usize,"], say: `Ukupno dodirnutih polja: ${p.count()}. Za 30.000 brojeva blok ima 174, pa jedan zbir pročita najviše 516 polja, umesto 30.000.` });
      return p.f;
    },
    draw(f) {
      const n = f.a.length, x = x0(n), hit = (i) => (f.items && i >= f.items[0] && i < f.items[1]) || (f.items2 && i >= f.items2[0] && i < f.items2[1]);
      return [...top(f), label("bl", 8, 54, "zbirovi blokova"), ...f.sums.map((v, b) => mark.cell("b" + b, x + b * f.size * COL + 3, 64, (Math.min(n, (b + 1) * f.size) - b * f.size) * COL - 6, 36, show(v), { size: 16, state: f.done ? "seen" : f.blocks?.includes(b) ? (f.act ? "active" : f.used ? "found" : "compare") : "idle" })),
        ...items(f.a, 116, (i) => (f.done ? "seen" : hit(i) ? (f.act ? "active" : "compare") : "idle")), ...drawSums(f, 220)];
    },
    article: [
      ["Ideja", `<p>Umesto svih mogućih zbirova čuva se samo oko √n njih, i to takvih da se ne preklapaju. Zato svaki broj ulazi u tačno jedan. Opšti postupak, i za šta se sve još koristi, na stranici je ${concept("podela-na-blokove", "Square root decomposition")}.</p>`],
      ["Zašto baš koren", `<p>Pitanje u najgorem slučaju pročita dva nepotpuna bloka i zbirove svih ostalih. Dugački blokovi daju dugačke ivice, a kratki mnogo zbirova. Sa blokom dužine s to je oko 2s + n/s. Koren daje isti red veličine za oba dela, O(√n). Tačan najmanji zbir je kod s = √(n/2), ali to menja samo stalan činilac.</p>`],
      ["Zašto je tačno", `<p>${code("first")} je prvi blok koji počinje na početku dela ili posle njega, a ${code("last")} blok u kom je kraj. Blokovi od ${code("first")} do ${code("last")}, bez poslednjeg, celi su u delu. Levo od njih ostaje manje od jednog bloka, desno takođe. Tri komada se ne preklapaju i pokrivaju ceo deo.</p>`],
      ["Kad nema nijednog celog bloka", `<p>Deo može da stane u jedan blok, ili da zahvati po komad dva susedna. Tada je ${code("first >= last")}, i ivice bi se preklopile ili izašle iz dela. Zato se sabira direktno. To je jedini poseban slučaj, i najčešća greška u ovoj tehnici.</p>`],
      ["Složenost", `<p><b>Vreme</b>: izmena O(1), zbir O(√n). Za 30.000 brojeva najviše 516 polja; test uz kod proverava da se taj broj zaista dostigne. <b>Memorija</b>: niz i još 173 zbira.</p>`],
      ["Zašto nije sporije nego što 516 nagoveštava", `<p>Sva tri komada se čitaju redom i sabiraju po nekoliko brojeva odjednom, isto kao u prvom rešenju. Stablo ima dvadesetak koraka, ali svaki skače na drugo mesto u memoriji i sledeći čeka prethodni.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("chunks", "chunks(size)")} deli niz na blokove, a poslednji sme da bude kraći. Zato niz ne mora da se dopunjava.</li>
        <li>${code("div_ceil")} je deljenje zaokruženo naviše. Isto je što i ${code("(from + size - 1) / size")}.</li>
        <li>Koren se računa preko ${concept("f64", "f64")}. Ovde ni greška za jedan ne bi smetala: svaka dužina bloka daje tačan zbir, samo je neka sporija.</li></ul>`],
    ],
  };

  // ---------- 4. stablo ----------
  const SLOT = 47, LEVEL = 50;
  const place = (k) => { const d = Math.floor(Math.log2(k)), slots = 2 ** d, w = (16 * SLOT) / slots; return { x: 4 + (k - slots) * w + w / 2, y: 58 + d * LEVEL }; };
  function drawTree(tree, n, look) {
    const out = [];
    for (let k = 2; k < 2 * n; k++) { const a = place(k >> 1), b = place(k); out.push(mark.link("e" + k, a.x, a.y + 14, b.x, b.y - 14, { state: "dim" })); }
    for (let k = 1; k < 2 * n; k++) { const { x, y } = place(k); out.push(mark.cell("n" + k, x - 21, y - 14, 42, 28, show(tree[k]), { size: 14, state: look(k) })); }
    return out;
  }
  const segment = {
    id: "stablo", tab: "4. Segment tree", name: "Segment tree", file: "segment", technique: ["Segment tree"], title: "Svaki čvor je zbir svoja dva deteta", height: 430,
    time: "O(log n)", space: "O(n)",
    lead: "Brojevi su listovi, a iznad svaka dva stoji njihov zbir. Izmena ispravi samo pretke jednog lista. Pitanje sa oba kraja uzme čvor kad mora, pa se popne jedan nivo.",
    pro: "Obe operacije O(log n); isti kod radi i za najmanji, najveći ili bilo šta što se spaja", con: "Dvaput više brojeva u memoriji i sporije od Fenwick tree-a kad se traži samo zbir",
    why: [["Prednost", "Ne oduzima ništa, pa radi i tamo gde oduzimanje nema smisla."], ["Mana", "U svakom nivou po dva pitanja „da li je neparan“, koja procesor teško pogađa."]],
    frames(input) {
      const n = input.nums.length; let tree = segmentOf(input.nums); const p = player(input, () => ({ tree: [...tree] })), told = {};
      p.snap({ top: "new(nums)", hl: ["tree[k] = tree[2 * k] + tree[2 * k + 1];"], say: n === 1 ? "Jedan broj je i list i koren. Stoji na mestu 1, a mesto 0 se ne koristi." : `Stablo je u jednom nizu, prikazanom ispod. Listovi su na mestima ${n} do ${2 * n - 1}, a čvor k je zbir čvorova 2k i 2k + 1. Zato su svi zbirovi izračunati jednim prolazom unazad, od mesta ${n - 1} do 1.${n & (n - 1) ? " Broj listova nije stepen dvojke, pa oni nisu svi na istoj dubini. To ne smeta." : ""}` });
      for (const c of p.calls) {
        if (!c.sum) {
          let k = c.at + n; const was = p.a[c.at], leaf = k; p.a[c.at] = c.val; tree[k] = c.val; p.touch(1);
          p.snap({ top: nameOf(c), on: [k], hl: ["let mut k = index as usize + self.n;", "self.tree[k] = val;"], say: `Mesto ${c.at} je list ${c.at} + ${n} = ${k}. Umesto ${show(was)} upiše se ${show(c.val)}. ${k > 1 ? "Njegovi preci još drže stare zbirove." : ""}` });
          const up = []; while (k > 1) { k >>= 1; tree[k] = tree[2 * k] + tree[2 * k + 1]; up.push(k); }
          p.touch(up.length);
          if (up.length) p.snap({ top: nameOf(c), on: up, was: [leaf], hl: ["k /= 2;", "self.tree[k] = self.tree[2 * k] + self.tree[2 * k + 1];"], say: `Roditelj je na pola rednog broja: ${[leaf, ...up].join(" → ")}. Svaki se ponovo sabere od svoja dva deteta. ${told.update ? "" : `<b>Razlika nije potrebna</b>, jer se ništa ne dodaje na stari zbir. Ispravljenih predaka: ${up.length}, a ostatak stabla nije ni pogledan.`}` });
          told.update = true; continue;
        }
        let lo = c.left + n, hi = c.right + 1 + n; const taken = [];
        p.snap({ top: nameOf(c), range: [lo, hi], hl: ["let mut lo = left as usize + self.n;", "let mut hi = right as usize + 1 + self.n;"], say: `Deo na nivou listova: čvorovi od ${lo} do ${hi - 1}. ${told.sum ? "" : `${code("hi")} je ${hi}, prvi iza dela, i on se ne računa.`}` });
        while (lo < hi) {
          const l0 = lo, h0 = hi, took = [], text = [];
          if (lo === 1) { took.push(1); text.push(`Ostao je samo koren, pa se uzima ceo: ${show(tree[1])}.`); lo++; }
          else if (lo & 1) { took.push(lo); text.push(`${code("lo")} = ${lo} je neparan, dakle desno dete${told.left ? "" : ", a roditelj bi zahvatio i suseda levo od dela"}. Uzima se ${show(tree[lo])}.`); told.left = true; lo++; }
          if (hi & 1) { hi--; took.push(hi); text.push(`${code("hi")} = ${hi + 1} je neparan, pa je ${hi} levo dete${told.right ? "" : " bez para u delu"}. Uzima se ${show(tree[hi])}.`); told.right = true; }
          taken.push(...took); p.touch(took.length); lo >>= 1; hi >>= 1;
          const rest = lo < hi ? `Ostatak čine celi parovi, pa se prelazi na roditelje: ${lo === hi - 1 ? `čvor ${lo}` : `čvorovi ${lo} do ${hi - 1}`}.` : "Ništa nije ostalo.";
          const last = lo >= hi; if (last) p.out.push(taken.reduce((s, k) => s + tree[k], 0));
          p.snap({ top: nameOf(c), taken: [...taken], range: [l0, h0], next: lo < hi ? [lo, hi] : null, fresh: last, hl: took.length ? [...(l0 & 1 ? ["total += self.tree[lo];"] : []), ...(h0 & 1 ? ["total += self.tree[hi];"] : []), "lo /= 2;"] : ["lo /= 2;", "hi /= 2;"], say: `${text.length ? text.join(" ") : "Oba kraja su parna, pa na ovom nivou nema šta da se uzme."} ${rest}${last ? ` Zbir je ${taken.length > 1 ? `${plus(taken.map((k) => tree[k]))} = ` : ""}<b>${show(p.out.at(-1))}</b>, od ${taken.length} ${plural(taken.length, "čvora", "čvora", "čvorova")}.` : ""}` });
        }
        told.sum = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["n: usize,"], say: `Ukupno dodirnutih polja: ${p.count()}. Za 30.000 brojeva zbir uzme najviše 27 čvorova, a izmena promeni najviše 16.` });
      return p.f;
    },
    draw(f) {
      const n = f.a.length, look = (k) => (f.done ? "seen" : f.on?.includes(k) ? "active" : f.was?.includes(k) ? "seen" : f.taken?.includes(k) ? "found" : f.next && k >= f.next[0] && k < f.next[1] ? "compare" : !f.next && !f.taken && f.range && k >= f.range[0] && k < f.range[1] ? "compare" : "idle");
      const w = Math.min(60, (W - 16) / (2 * n)), x = (W - w * 2 * n) / 2;
      return [...top(f), ...drawTree(f.tree, n, look), label("tl", 8, 304, `isto stablo kao niz, ispod je mesto; listovi počinju od ${n}`), ...f.tree.map((v, k) => mark.cell("t" + k, x + k * w + 1, 314, w - 2, 28, k ? show(v) : "", { size: w > 45 ? 14 : 12, sub: String(k), state: k ? look(k) : "ghost" })), ...drawSums(f, 382)];
    },
    article: [
      ["Ideja", `<p>Zbirovi parova, pa zbirovi parova tih zbirova, i tako do jednog. Broj ulazi u po jedan zbir na svakom nivou, a nivoa je oko log₂ n. Kad se ovo stablo koristi, a kad ne, piše na stranici ${concept("segmentno-stablo", "Segment tree")}.</p>`],
      ["Odozdo naviše, bez rekurzije", `<p>Na stranici ${page("data_structures/segment_tree", "strukture")} pitanje kreće od korena i silazi, jer tamo i izmena celog opsega mora da ostavi dug deci. Ovde se menja po jedan broj, pa je dovoljan kraći oblik: kreni od listova i penji se. Nema rekurzije, ni granica koje čvor pamti.</p>`],
      ["Zašto je pitanje tačno", `<p>Na svakom nivou ostatak dela su čvorovi od ${code("lo")} do ${code("hi")}, bez poslednjeg. Ako je prvi od njih desno dete, njegov roditelj sadrži i nešto van dela, pa mora da se uzme sam. Ako je poslednji levo dete, isto. Posle toga ostaju samo celi parovi, i svaki par je tačno jedan roditelj. Ništa se ne uzme dvaput i ništa se ne preskoči.</p>`],
      ["Kad n nije stepen dvojke", `<p>Listovi su tada na dve dubine, a neki čvor blizu korena spoji kraj niza sa njegovim početkom. U početnom primeru je to čvor 2: sadrži mesta 6 do 9, ali i 0 i 1. Pitanje ga nikad ne uzme, jer su mu deca na različitim stranama dela. Koren i dalje sadrži sve, i za zbir je tačan. Kad je redosled spajanja važan (na primer spajanje tekstova), levi i desni komadi moraju da se skupljaju odvojeno.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b> za obe operacije: po nivou najviše dva uzeta čvora, i po jedan ispravljen. <b>Memorija</b>: 2n brojeva, za 30.000 je to 240 KB.</p>`],
      ["Zašto ovde gubi od Fenwick tree-a", `<p>Radi više po nivou: dva ispitivanja parnosti i dve granice, a izmena čita i drugo dete. To je cena opštosti, koja se isplati čim se umesto zbira traži najmanji ili najveći.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("extend", "extend")} dopiše listove iza n nula, pa se stablo napravi bez drugog niza.</li>
        <li>Prolaz unazad je ${code("(1..n).rev()")}. Za n = 1 je prazan, i stablo je samo list na mestu 1.</li>
        <li>${code("k > 1")}, a ne ${code("k > 0")}: koren nema roditelja.</li></ul>`],
    ],
  };

  // ---------- 5. Fenwick ----------
  const drawFields = (tree, look) => tree.slice(1).map((v, j) => { const i = j + 1, w = low(i); return mark.cell("f" + i, x0(tree.length - 1) + (i - w) * COL + 3, 40 + (3 - Math.log2(w)) * 54, w * COL - 6, 30, show(v), { size: 15, sub: `${i} = ${bin(i)}`, state: look(i) }); });
  const fenwick = {
    id: "fenwick", tab: "5. Fenwick tree", name: "Fenwick tree", file: "fenwick", best: true, technique: ["Fenwick tree"], title: "Dva puta kroz polja, do mesta gde se sretnu", height: 390,
    time: "O(log n)", space: "O(n)",
    lead: "Polje <code>i</code> čuva zbir onoliko brojeva kolika je najniža jedinica broja <code>i</code>. Izmena se penje dodavanjem te jedinice, a zbir silazi njenim brisanjem, sa oba kraja, i stane čim se putevi sretnu.",
    pro: "Najbrže kad se izmene i pitanja smenjuju, na svakoj dužini od hiljadu brojeva naviše; dve kratke petlje", con: "Radi samo za ono što se može oduzeti; kad je jedne vrste poziva mnogo više, prostija rešenja su brža",
    why: [["Zašto ovo", "Obe operacije su O(log n), a u svakom merenju je brže od segment tree-a."], ["Ključ", "Redni broj polja govori i šta ono sabira i gde je sledeće."]],
    frames(input) {
      const n = input.nums.length; let tree = fenwickOf(input.nums); const p = player(input, () => ({ tree: [...tree] })), told = {};
      p.snap({ top: "new(nums)", hl: ["let wider = i + (i & i.wrapping_neg());", "tree[wider] += tree[i];"], say: `Svako polje stoji iznad brojeva koje sabira, a ispod njega je redni broj, i binarno. ${n >= 6 ? "Polje 6 = 110 ima najnižu jedinicu 2, pa sabira dva broja, na mestima 4 i 5." : n >= 2 ? "Polje 2 = 10 ima najnižu jedinicu 2, pa sabira dva broja." : "Polje 1 sabira samo jedan broj."} Polja se broje od 1, a mesta u nizu od 0.` });
      for (const c of p.calls) {
        if (!c.sum) {
          const was = p.a[c.at], d = c.val - was, path = climb(c.at, n); p.a[c.at] = c.val; p.touch(1);
          p.snap({ top: nameOf(c), items: [c.at, c.at], itemState: "active", hl: ["let delta = val - std::mem::replace(&mut self.nums[at], val);"], say: `Na mesto ${c.at} se upiše ${show(c.val)}, a stara vrednost ${show(was)} se usput pročita. ${d ? `Zbirovima treba <b>razlika</b>: ${signed(d)}.` : "Razlika je nula, pa se zbirovi neće promeniti."}` });
          for (const i of path) tree[i] += d;
          p.touch(path.length);
          p.snap({ top: nameOf(c), items: [c.at, c.at], itemState: "seen", up: path, hl: ["self.tree[i] += delta;", "i += i & i.wrapping_neg();"], say: `${told.update ? "" : `Kreće se od polja ${c.at + 1}, jer se polja broje od 1. `}${path.length > 1 ? `Put naviše: ${path.join(" → ")}. ${told.update ? "" : `Svaki put se doda najniža jedinica: ${path[0]} + ${low(path[0])} = ${path[1]}. `}` : `Samo polje ${path[0]}. `}${path.length > 1 ? "Svako dobija" : "Dobija"} ${d ? signed(d) : "nulu"}. Sledeće bi bilo ${path.at(-1) + low(path.at(-1))}, van niza.` });
          told.update = true; continue;
        }
        const lo = c.left, hi = c.right + 1, { add, sub, meet } = paths(lo, hi), S = (l) => l.reduce((s, i) => s + tree[i], 0);
        p.touch(add.length);
        const only = !sub.length; if (only) p.out.push(S(add));
        p.snap({ top: nameOf(c), items: [c.left, c.right], add, meet: only && meet ? meet : null, fresh: only, hl: ["total += self.tree[hi];", "hi &= hi - 1;"], say: `${told.sum ? "" : `Treba sve do mesta ${c.right}, ${lo ? `bez onoga ispred mesta ${lo}` : "a oduzimati nema šta"}. `}Desni kraj silazi od ${hi} dok je veći od ${lo}: ${[...add, add.at(-1) & (add.at(-1) - 1)].join(" → ")}. ${told.sum ? "" : `Svaki korak obriše najnižu jedinicu${add[0] > 1 ? `, na primer ${bin(add[0])} postaje ${bin(add[0] & (add[0] - 1), bin(add[0]).length)}` : ""}. `}${add.length > 1 ? `Dodaje se ${plus(add.map((i) => tree[i]))} = ${show(S(add))}.` : `Dodaje se ${show(S(add))}.`}${only ? ` ${meet === lo && lo ? `Stiglo se tačno do ${lo}, pa oduzimati ne treba ništa` : "Levi kraj je na početku niza"}. Zbir je <b>${show(S(add))}</b>.` : ""}` });
        if (sub.length) {
          const s = S(add) - S(sub); p.touch(sub.length); p.out.push(s);
          p.snap({ top: nameOf(c), items: [c.left, c.right], add, sub, meet, fresh: true, hl: ["total -= self.tree[lo];", "lo &= lo - 1;"], say: `Sada levi kraj silazi od ${lo}: ${[...sub, meet].join(" → ")}. Ta polja su višak ispred dela, i oduzimaju se: ${show(S(add))} − ${sub.length > 1 || S(sub) < 0 ? `(${plus(sub.map((i) => tree[i]))})` : show(S(sub))} = <b>${show(s)}</b>. ${meet ? `<b>Putevi su se sreli na ${meet}.</b> Sve ispod bi se dodalo, pa oduzelo, i zato se ne čita.` : told.meet ? "Sreli su se na nuli." : "Putevi su se sreli tek na nuli, pa ovde ništa nije preskočeno."}` });
          told.meet = true;
        }
        told.sum = true;
      }
      p.snap({ done: true, top: "kraj", answer: [...p.out], hl: ["tree: Vec<i32>,"], say: `Ukupno dodirnutih polja: ${p.count()}. Za 30.000 brojeva zbir pročita najviše 28 polja, a izmena promeni najviše 15.` });
      return p.f;
    },
    draw: (f) => [...top(f), ...drawFields(f.tree, (i) => (f.done ? "seen" : f.up?.includes(i) ? "active" : f.sub?.includes(i) ? "compare" : f.add?.includes(i) ? "found" : f.meet === i ? "ghost" : "idle")),
      ...items(f.a, 270, (i) => (f.done ? "seen" : f.items && i >= f.items[0] && i <= f.items[1] ? f.itemState ?? "seen" : f.items ? "dim" : "idle")), ...drawSums(f, 346)],
    article: [
      ["Ideja", `<p>Dužina zbira se ne bira, nego se čita iz rednog broja: polje 6 (110) sabira 2 broja, polje 8 (1000) osam. Kako se do toga dolazi, i zašto izmena ne preskoči nijedno polje, pokazuje stranica ${page("data_structures/fenwick_tree", "strukture")}, a kada je uopšte uzeti piše u pojmu ${concept("fenvikovo-stablo", "Fenwick tree")}. Ovde je ono što zadatak traži preko toga.</p>`],
      ["Postavi, a ne dodaj", `<p>Struktura ume samo da doda razliku, a zadatak daje novu vrednost. Razlika traži staru. Mogla bi da se izračuna iz stabla, kao zbir dela od jednog broja, ali to je još jedan silazak. Zato se uz stablo čuva i sam niz: četiri bajta po broju za jedno čitanje umesto petlje.</p>`],
      ["Zašto putevi smeju da stanu", `<p>Obično se računaju dva cela zbira, prvih ${code("right + 1")} i prvih ${code("left")}, pa se oduzmu. Oba silaska brišu jedinice zdesna. Čim oba dođu do <b>istog broja</b>, nadalje idu istim poljima, i ta polja se jednom dodaju, a jednom oduzmu. Tu može da se stane.</p>
        <p>Do istog broja uvek i dođu: to je zajednički početak binarnih zapisa oba kraja, dopunjen nulama. Za 7 (111) i 5 (101) je to 4 (100). Prva petlja desni kraj spusti do levog ili ispod njega, druga levi do desnog. Test uz kod to proverava za sve parove do 600.</p>`],
      ["Šta se time dobija", `<p>Kratak deo usred dugačkog niza se sabere u nekoliko koraka, jer se njegovi krajevi razlikuju samo u nižim bitovima. Najgori slučaj za 30.000 brojeva je 28 polja, kad krajevi nemaju zajednički početak.</p>`],
      ["Složenost", `<p><b>Vreme, O(log n)</b>: izmena najviše 15 polja za 30.000 brojeva, zbir najviše 28. Pravljenje je O(n), jer svako polje svoj zbir preda samo jednom širem. <b>Memorija, O(n)</b>: niz i još n + 1 brojeva.</p>`],
      ["Zamke", `<ul><li><b>Stara vrednost.</b> Ko u stablo doda ${code("val")} umesto razlike, dobije tačan odgovor samo ako je na tom mestu bila nula.</li>
        <li><b>Niz i stablo zajedno.</b> Ako se u ${code("nums")} zaboravi upis nove vrednosti, prva izmena istog mesta radi, a druga ne. Test zato isto mesto menja triput.</li>
        <li><b>Polje 0.</b> Njegova najniža jedinica je nula, pa bi petlja izmene ostala u mestu. Zato ${code("at + 1")}.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("mem-replace", "mem::replace")} upiše novu vrednost i vrati staru, pa niz i razlika ne mogu da se raziđu.</li>
        <li>${concept("wrapping-neg", "wrapping_neg")} daje suprotan broj i za ${code("usize")}, koji znak nema. ${code("i & i.wrapping_neg()")} je najniža jedinica.</li>
        <li>${code("hi &= hi - 1")} je ${concept("brisanje-najnizeg-bita", "brisanje najnižeg bita")}. Oduzimanje je bezbedno: petlja radi samo dok je ${code("hi")} veći od ${code("lo")}, dakle bar 1.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 307, title: "Range Sum Query - Mutable", difficulty: "Srednje", url: "https://leetcode.com/problems/range-sum-query-mutable/",
    meta: {
      date: "2026-12-25",
      card: "zbir-dela-niza",
      summary: "Zbir dela niza, na zahtev, dok se između pitanja pojedini brojevi menjaju.",
      topics: ["Array", "Bit manipulation"],
      techniques: ["Brute force", "Fenwick tree", "Prefix sums", "Segment tree", "Square root decomposition"],
      structures: ["Fenwick tree", "Segment tree", "Vec"],
      rust: ["chunks", "extend", "impl and methods", "mem::replace", "rev", "sum and product", "with_capacity", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }, { id: "calls", label: "pozivi redom", size: 30 }],
      presets: [
        { label: "Zbir, izmena, isti zbir, kratak deo", values: { nums: "4 -2 7 3 5 1 -6 8 2 6", calls: "1..=8 2=1 1..=8 5..=6" } },
        { label: "LeetCode primer", values: { nums: "1 3 5", calls: "0..=2 1=2 0..=2" } },
        { label: "Izmena prvog broja", values: { nums: "1 1 1 1 1 1 1 1", calls: "0=9 0..=7 4..=7" } },
        { label: "Isto mesto dvaput", values: { nums: "3 5 2 6 1 4 8", calls: "3=-6 3=2 2..=4 0..=6" } },
        { label: "Samo pitanja", values: { nums: "4 1 7 3 2 8 5 6 9", calls: "0..=8 2..=5 6..=6" } },
        { label: "Jedan broj", values: { nums: "5", calls: "0..=0 0=-3 0..=0" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^-?\d{1,2}$/.test(s)) throw new Error("nums: celi brojevi od −99 do 99."); return Number(s); });
        if (!nums.length || nums.length > MAX_N) throw new Error(`nums: za prikaz od 1 do ${MAX_N} brojeva.`);
        const calls = v.calls.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          let m = /^(\d+)\.\.=(\d+)$/.exec(s);
          if (m) { const [left, right] = [Number(m[1]), Number(m[2])]; if (left > right || right >= nums.length) throw new Error(`Deo „${LC.esc(s)}“ mora da bude unutar niza; najveći je 0..=${nums.length - 1}.`); return { sum: true, left, right }; }
          m = /^(\d+)=(-?\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${LC.esc(s)}“ nije ni zbir (2..=6) ni izmena (2=10).`);
          if (Number(m[1]) >= nums.length) throw new Error(`Mesto ${m[1]} ne postoji; poslednje je ${nums.length - 1}.`);
          return { at: Number(m[1]), val: Number(m[2]) };
        });
        if (!calls.length || calls.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}.`);
        if (!calls.some((c) => c.sum)) throw new Error("Bar jedan poziv treba da bude zbir, na primer 0..=0.");
        return { nums, calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), val = () => r(199) - 99, nums = Array.from({ length: n }, val), calls = [];
        const ask = () => { const left = r(n); return { sum: true, left, right: left + r(n - left) }; };
        for (let k = r(MAX_CALLS); k > 0; k--) calls.push(rnd() < 0.5 ? ask() : { at: r(n), val: val() });
        calls.push(ask());
        return { nums, calls };
      },
      /** Nezavisno od scena: za svaki broj se traži poslednja izmena koja mu prethodi. */
      valid({ nums, calls }, got) {
        const want = [];
        calls.forEach((c, k) => { if (!c.sum) return; let s = 0; for (let i = c.left; i <= c.right; i++) s += calls.slice(0, k).findLast((u) => u.at === i)?.val ?? nums[i]; want.push(s); });
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, plain, prefix, blocks, segment, fenwick],
    compare: {
      nLabel: "brojeva u nizu",
      layouts: [["half", "izmena i zbir naizmenično"], ["reads", "jedna izmena na 99 zbirova"], ["writes", "jedan zbir na 99 izmena"]],
      benchNote: "Nanosekunde <b>po jednom pozivu</b>, bez pravljenja strukture. Mesta i granice su nasumični, pa je traženi deo u proseku trećina niza. Medijana 15 krugova od po najmanje 8 ms (najduži tri kruga), <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu. Zadatak dozvoljava do 30.000 brojeva; duži niz je meren da se vidi rast.",
      verdictTitle: "Izabrano: Fenwick tree",
      verdict(bench, num) {
        const N = 30000, at = (l, n = N) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { plain: "samo brojevi", prefix: "zbirovi od početka", blocks: "blokovi", segment: "segment tree" }, kinds = { half: "naizmenično", reads: "mnogo pitanja", writes: "mnogo izmena" };
        const loses = Object.keys(kinds).map((l) => { const parts = Object.keys(names).map((s) => { const ns = bench[l].filter((r) => r[s] < r.fenwick * 0.95).map((r) => r.n); return ns.length ? `${names[s]} za n = ${ns.map(num).join(", ")}` : null; }).filter(Boolean); return `<li>${kinds[l]}: ${parts.length ? parts.join("; ") : "nijedno drugo"}</li>`; }).join("");
        const h = at("half"), r = at("reads"), w = at("writes");
        return `<p>Fenwick tree i segment tree jedini obe operacije rade u O(log n), a od ta dva je Fenwick tree brži u svakom merenju. Za najveći dozvoljen niz, ${num(N)} brojeva, kad se izmene i zbirovi smenjuju, poziv u proseku traje ${t(h.fenwick)}.</p>
        <ul><li><b>Zašto ne samo brojevi:</b> ${t(h.plain)} po pozivu, ${x(h.plain, h.fenwick)} puta sporije.</li>
        <li><b>Zašto ne zbirovi od početka:</b> ${t(h.prefix)}, ${x(h.prefix, h.fenwick)} puta sporije. Kad je izmena samo svaki stoti poziv, blizu su: ${t(r.prefix)} prema ${t(r.fenwick)}, a na 10.000 brojeva zbirovi od početka su brži, ${t(at("reads", 10000).prefix)} prema ${t(at("reads", 10000).fenwick)}.</li>
        <li><b>Zašto ne blokovi:</b> naizmenično ${t(h.blocks)}, ${x(h.blocks, h.fenwick)} puta sporije. Kad je zbir samo svaki stoti poziv, <b>izabrano gubi</b>: ${t(w.fenwick)} prema ${t(w.blocks)}, jer blokovi izmenu završe sa dva upisa.</li>
        <li><b>Zašto ne segment tree:</b> ${t(h.segment)}, ${x(h.segment, h.fenwick)} puta sporije, uz isti red složenosti. Uzima se kad se traži nešto što ne može da se oduzme.</li></ul>
        <p>Rešenja koja su bar 5 % brža od izabranog, po rasporedu poziva:</p><ul>${loses}</ul>`;
      },
      article: [
        ["Od čega zavisi izbor", `
          <p>Ne samo od dužine niza, nego i od toga <b>kojih poziva ima više</b>. Zato merenje ima tri rasporeda. Zadatak ne kaže koji će biti, pa se bira rešenje koje nema lošu stranu: ni izmena ni zbir ne smeju da zavise od n srazmerno.</p>
          <table><thead><tr><th>rešenje</th><th>izmena</th><th>zbir</th><th>brojeva u memoriji</th></tr></thead><tbody>
          <tr><td>samo brojevi</td><td>O(1)</td><td>O(n)</td><td>n</td></tr>
          <tr><td>zbirovi od početka</td><td>O(n)</td><td>O(1)</td><td>n + 1</td></tr>
          <tr><td>blokovi</td><td>O(1)</td><td>O(√n)</td><td>n + √n</td></tr>
          <tr><td>segment tree</td><td>O(log n)</td><td>O(log n)</td><td>2n</td></tr>
          <tr><td>Fenwick tree</td><td>O(log n)</td><td>O(log n)</td><td>2n + 1</td></tr></tbody></table>`],
        ["Šta uzeti u svom programu", `
          <ul><li>Niz se ne menja, ili se menja u retkim grupama: zbirovi od početka, napravljeni ponovo posle svake grupe.</li>
          <li>Do stotinak brojeva: sam niz.</li>
          <li>Pitanja i izmene se mešaju: Fenwick tree.</li>
          <li>Traži se najmanji ili najveći, ili se menja ceo opseg: ${page("data_structures/segment_tree", "segment tree")}.</li>
          <li>Podaci su u bazi: ${code("SUM")} uz indeks, pa tek ako to nije dovoljno, posebna struktura.</li></ul>`],
        ["Isto u dve dimenzije", `<p>U zadatku <a href="../leetcode_0308_range_sum_query_2d_mutable/index.html">308</a> je umesto niza tabela, a umesto dela pravougaonik. Fenwick tree se tamo gnezdi: u svakom polju po redovima stoji još jedan, po kolonama.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Segment tree odozgo, rekurzivno.</b> Ista složenost i više koda. Potreban je tek kad se menja ceo opseg.</li>
          <li><b>Izmene na čekanju.</b> Zapamti nekoliko poslednjih izmena, a zbirove od početka ispravi tek kad ih se nakupi √n. Pitanje pregleda spisak na čekanju. Opet O(√n), dakle varijanta blokova, samo podeljenih po vremenu.</li>
          <li><b>Fenwick tree bez niza vrednosti.</b> Štedi pola memorije, a svaka izmena prvo mora da izračuna staru vrednost iz stabla.</li>
          <li><b>Tabela delova dužine 1, 2, 4, 8...</b> (engleski: sparse table) odgovara na pitanja za najmanji u O(1), ali jedna izmena kvari O(n) polja.</li></ul>`],
      ],
    },
  });
})();
