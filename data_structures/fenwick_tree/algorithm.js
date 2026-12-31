// Fenwick tree: zbirovi delova čija je dužina najniži bit rednog broja. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 12;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [...(left ? [label("top", 8, 22, left)] : []), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];
  const low = (i) => i & -i;
  const bin = (i, w = 0) => i.toString(2).padStart(w, "0");
  const total = (a, from = 0, to = a.length) => a.slice(from, to).reduce((x, y) => x + y, 0);
  const range = (i) => `${i - low(i)}..${i}`;
  const signed = (d) => (d < 0 ? `−${-d}` : `+${d}`);
  const answerOf = (sums) => `zbirovi: ${sums.join(" ")}`;
  const run = ({ nums, ops }) => { const a = [...nums], out = []; for (const op of ops) if (op.at != null) a[op.at] += op.delta; else out.push(total(a, op.from, op.to)); return out; };

  // ---------- Fenwick ----------
  function build(nums) { const t = [0, ...nums]; for (let i = 1; i < t.length; i++) if (i + low(i) < t.length) t[i + low(i)] += t[i]; return t; }
  /** Polja koja zbir prvih `count` elemenata pročita, redom. */
  const down = (count) => { const path = []; for (let i = count; i > 0; i -= low(i)) path.push(i); return path; };
  /** Polja koja pokrivaju element `at`, redom. */
  const climb = (at, n) => { const path = []; for (let i = at + 1; i <= n; i += low(i)) path.push(i); return path; };

  // ---------- crtanje ----------
  const COL = 58, x0 = (n) => (W - n * COL) / 2;
  const drawItems = (a, y, look = () => "idle") => a.map((v, i) => mark.cell("a" + i, x0(a.length) + i * COL + 3, y, COL - 6, 34, String(v), { size: 16, sub: String(i), state: look(i) }));
  /** Polje i je onoliko široko koliko elemenata sabira, i stoji tačno iznad njih. */
  function drawFields(tree, { look = () => "idle", y0 = 40, pitch = 56, show = () => true } = {}) {
    const n = tree.length - 1, out = [];
    for (let i = 1; i <= n; i++) {
      if (!show(i)) continue;
      const w = low(i), row = 3 - Math.log2(w);
      out.push(mark.cell("f" + i, x0(n) + (i - w) * COL + 3, y0 + row * pitch, w * COL - 6, 30, String(tree[i]), { size: 15, sub: `${i} = ${bin(i)}`, state: look(i) }));
    }
    return out;
  }
  const drawSums = (sums, y) => label("sums", 8, y, sums.length ? answerOf(sums) : "zbirovi: još nijedan");
  const opName = (op) => (op.at != null ? `element ${op.at}: ${signed(op.delta)}` : `zbir ${op.from}..${op.to}`);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Gotovi zbirovi, ali ne svi iste dužine", height: 352,
    lead: "Niz brojeva se menja, a između izmena se traže zbirovi njegovih delova. Slika pokazuje zašto ni sirovi brojevi ni svi zbirovi od početka nisu dobar izbor, i kako se dužina zbira čita iz rednog broja polja.",
    article: [
      ["Šta se traži", `
        <p>Dve operacije nad nizom, proizvoljno izmešane: ${code("add(i, d)")} promeni jedan element za d, a ${code("sum(l, r)")} vrati zbir elemenata od l do r, bez r, kao opseg ${code("l..r")} u Rustu. Prodaja po danima, saldo po stavkama, broj pojavljivanja po vrednosti: podaci se menjaju, a pita se za zbir dela.</p>
        <p>U polju za unos ${code("0..7")} traži zbir, a ${code("2+10")} ili ${code("5-1")} menja element na mestu 2, odnosno 5.</p>`],
      ["Dve krajnosti", `
        <p>Kad se čuvaju samo elementi, izmena je jedan upis, a zbir čita sve tražene. Kad se čuvaju ${page("algorithms/prefix_sums", "prefiksni zbirovi")}, zbir je jedno oduzimanje, ali svaki element ulazi u sve duže prefikse, pa izmena ispravlja sve njih. Uvek je jedna operacija O(1), a druga O(n).</p>`],
      ["Ključno zapažanje", `
        <p>Izmena je skupa zato što jedan element ulazi u mnogo gotovih zbirova, a zbir je skup kad je gotovih zbirova malo. Treba dakle malo zbirova po elementu, a da se svaki prefiks ipak sastavi od malo delova.</p>
        <p>To daje binarni zapis. Broj 7 je 4 + 2 + 1, pa se prvih 7 elemenata deli na deo od 4, deo od 2 i deo od 1. Broj 12 je 8 + 4. Svaki prefiks ima <b>najviše onoliko delova koliko njegov broj ima jedinica</b>, dakle najviše oko log₂ n.</p>
        <p>Ostaje da se za svaki deo odredi gde piše. Deo koji se završava na mestu i piše u polju i, a dužina mu je <b>najniža jedinica</b> u binarnom zapisu broja i. Ništa drugo ne mora da se pamti.</p>`],
      ["Zašto nijedan deo ne fali", `
        <p>Od broja i oduzme se njegova najniža jedinica, i dobije se kraj sledećeg dela. Delovi se zato nastavljaju jedan na drugi, bez rupe i bez preklapanja, dok se ne stigne do nule. Test uz kod ovo proverava za svaki prefiks niza od 1.024 elementa: svaki element je pokriven tačno jednom.</p>`],
    ],
    frames(input) {
      const { nums, ops } = input, n = nums.length, f = [], tree = build(nums);
      const q = ops.find((op) => op.at == null), c = ops.find((op) => op.at != null) ?? { at: 0, delta: 1 };
      const inQ = (i) => i >= q.from && i < q.to, touched = n - c.at, path = climb(c.at, n);
      const prefix = [0]; nums.forEach((v) => prefix.push(prefix.at(-1) + v));
      f.push({ kind: "items", look: (i) => (inQ(i) ? "compare" : "dim"), top: `zbir ${q.from}..${q.to}, samo iz elemenata`, right: `sabiranja: ${q.to - q.from}`, say: `Traži se zbir elemenata sa mesta ${q.from} do ${q.to - 1}. Ako postoji samo niz, čita se svaki od njih, njih ${q.to - q.from}. Sledeći zbir, iako skoro isti, kreće iz početka.` });
      f.push({ kind: "prefix", prefix, look: (i) => (i > c.at ? "compare" : "idle"), top: `prefiksni zbirovi, a element ${c.at} se menja za ${signed(c.delta)}`, right: `ispravki: ${touched}`, say: `Drugo rešenje: za svako mesto unapred izračunaj zbir od početka. Zbir dela je tada jedno oduzimanje. Ali element ${c.at} ulazi u svaki duži zbir, pa njegova izmena ispravlja ${fields(touched)}.` });
      const k = n >= 7 ? 7 : n, parts = down(k);
      f.push({ kind: "split", k, parts, top: `${k} = ${parts.map(low).join(" + ")}`, right: `delova: ${parts.length}`, say: `Između: svaki broj je zbir stepena dvojke. Prvih ${k} elemenata su zato ${parts.length === 1 ? `jedan deo dužine ${low(k)}` : `delovi dužine ${parts.map(low).join(", ")}`}, gledano od kraja ka početku. Da ${parts.length === 1 ? "taj deo ima" : "svaki deo ima"} gotov zbir, umesto ${k} sabiranja bilo bi dovoljno ${parts.length}.` });
      f.push({ kind: "fields", tree, look: (i) => (parts.includes(i) ? "active" : "idle"), items: (i) => (i < k ? "seen" : "dim"), top: "polje i sabira onoliko elemenata kolika mu je najniža jedinica", right: `polja: ${n}`, say: `Toliko zbirova i treba da se čuva, po jedan za svako mesto. Svaka kutija je široka koliko i elementi ispod nje koje sabira. Ispod nje je redni broj, i binarno: ${parts.map((i) => `${i} = ${bin(i)} ima dužinu ${low(i)}`).join(", ")}.` });
      f.push({ kind: "fields", tree, look: (i) => (path.includes(i) ? "compare" : "idle"), items: (i) => (i === c.at ? "active" : "idle"), top: `element ${c.at} ulazi samo u ova polja`, right: `ispravki: ${path.length}, a ne ${touched}`, say: `Sada i izmena: iznad elementa ${c.at} ${path.length === 1 ? "stoji samo jedna kutija" : `stoje ${path.length} ${plural(path.length, "kutija", "kutije", "kutija")}`}, i samo ${path.length === 1 ? "nju" : "njih"} treba ispraviti. U jednom redu slike nikad nema dve iznad istog elementa, a redova je najviše log₂ n + 1.` });
      f.push({ kind: "bars", upto: 2, top: "najgori slučaj za niz od milion elemenata", right: "", say: "Za milion elemenata jedna od dve operacije prva dva rešenja obiđe ceo niz. Ako se izmene i zbirovi smenjuju, to se plaća stalno, bez obzira na to koje se od njih izabere." });
      f.push({ kind: "bars", upto: 3, answer: answerOf(run(input)), top: "najgori slučaj za niz od milion elemenata", right: "", say: `Sa delovima po stepenima dvojke i izmena i zbir prvih nekoliko elemenata diraju najviše <b>20</b> polja. Kako se sa polja na polje prelazi bez ikakvog pretraživanja, pokazuje treća scena. Za unos iznad, ${answerOf(run(input)).replace(":", " su:")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, out = top(f.top, f.right);
      if (f.kind === "items") return [...out, ...drawItems(nums, 140, f.look)];
      if (f.kind === "prefix") { const w = Math.min(56, (W - 16) / (n + 1)), x = (W - w * (n + 1)) / 2; return [...out, label("pl", 8, 82, "zbir prvih i elemenata"), ...f.prefix.map((v, i) => mark.cell("p" + i, x + i * w + 2, 94, w - 4, 34, String(v), { size: 14, sub: String(i), state: f.look(i) })), label("al", 8, 200, "elementi"), ...drawItems(nums, 212, () => "idle")]; }
      if (f.kind === "split") return [...out, ...f.parts.map((i) => mark.cell("s" + i, x0(n) + (i - low(i)) * COL + 3, 140, low(i) * COL - 6, 40, String(low(i)), { size: 18, state: "active" })), ...drawItems(nums, 212, (i) => (i < f.k ? "seen" : "dim"))];
      if (f.kind === "fields") return [...out, ...drawFields(f.tree, { look: f.look }), ...drawItems(nums, 276, f.items)];
      return [...out, ...[["samo elementi: jedan zbir", 1000000, "do 1.000.000"], ["prefiksni zbirovi: jedna izmena", 1000000, "do 1.000.000"], ["Fenwick tree: zbir prvih elemenata, ili izmena", 20, "najviše 20"]].slice(0, f.upto).flatMap(([name, v, text], i) => { const w = Math.max(6, (v / 1000000) * 540); return [label("bn" + i, 24, 80 + i * 86, name), mark.cell("b" + i, 24, 92 + i * 86, w, 34, "", { state: i < 2 ? "compare" : "found" }), strong("bv" + i, 40 + w, 115 + i * 86, text)]; })];
    },
  };

  // ---------- 1. običan niz ----------
  const plain = {
    id: "niz", tab: "1. Običan niz", name: "Običan niz", file: "plain", title: "Izmena je jedan upis, a zbir čita sve", height: 230,
    time: "O(n)", space: "O(n)",
    lead: "Nijedan zbir se ne pamti. Menja se samo element, a svaki zbir se sabira kad neko pita.",
    pro: "Izmena je jedan upis; za kratke nizove je i zbir vrlo brz, jer se susedna polja sabiraju po nekoliko odjednom", con: "Zbir čita svaki traženi element, i svaki put iz početka",
    article: [
      ["Ideja", `
        <p>${code("self.items[from..to].iter().sum()")} je ceo posao. Ništa nije unapred spremno, pa ništa i ne može da zastari.</p>`],
      ["Zašto je brže nego što O(n) nagoveštava", `
        <p>Elementi stoje jedan do drugog, sabiranje celih brojeva sme da se obavi bilo kojim redom, i prevodilac zato sabira po nekoliko polja jednom naredbom. Memorija se čita redom, pa procesor unapred zna šta sledi. Koliko dugo to pobeđuje pametnije strukture, pokazuje tabela u poređenju.</p>
        <p>Sa realnim brojevima (${code("f64")}) to ne važi: njihov zbir zavisi od redosleda, pa prevodilac ne sme da ga menja.</p>`],
      ["Kad je dovoljno", `
        <ul><li>Niz je kratak, do stotinak elemenata.</li>
        <li>Izmena ima mnogo, a zbir se traži retko.</li>
        <li>Traženi delovi su kratki, pa dužina niza ne igra ulogu.</li></ul>`],
      ["Zamka", `
        <p>Petlja u kojoj se za svaki dan traži zbir od početka godine do tog dana radi O(n²) posla, iako svaki red izgleda bezazleno. Ako se niz pri tom ne menja, treba ${page("algorithms/prefix_sums", "prefiksni zbir")}, a ne ova struktura.</p>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], sums = [], f = []; let read = 0;
      const snap = (o) => f.push({ a: [...a], sums: [...sums], right: `sabiranja: ${read}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["items: items.to_vec(),"], say: "Čuvaju se samo elementi, onakvi kakvi su stigli." });
      ops.forEach((op, i) => {
        const cap = `${i + 1}. ${opName(op)}`;
        if (op.at != null) { const was = a[op.at]; a[op.at] += op.delta; return snap({ look: (k) => (k === op.at ? "active" : "idle"), top: cap, hl: ["self.items[at] += delta;"], say: `Element ${op.at} je bio ${was}, a sada je ${a[op.at]}. Jedan upis, i ništa drugo nije zavisilo od njega.` }); }
        const s = total(a, op.from, op.to); read += op.to - op.from; sums.push(s);
        snap({ look: (k) => (k >= op.from && k < op.to ? "compare" : "dim"), top: cap, hl: ["self.items[from..to].iter().sum()"], say: `Zbir od ${op.from} do ${op.to}, bez ${op.to}: ${a.slice(op.from, op.to).join(" + ")} = <b>${s}</b>. Pročitano elemenata: ${op.to - op.from}.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno sabiranja: ${read}`, answer: answerOf(sums), hl: ["pub fn sum(&self, from: usize, to: usize) -> i64 {"], say: `Ukupno sabiranja: ${read}. Nijedno nije iskorišćeno dvaput, iako se traženi delovi često preklapaju.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawItems(f.a, 90, f.look), drawSums(f.sums, 200)],
  };

  // ---------- 2. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksi", tab: "2. Prefiksni zbirovi", name: "Prefiksni zbirovi", file: "prefix", title: "Zbir je oduzimanje, a izmena ispravlja sve iza sebe", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Za svako mesto unapred stoji zbir svega pre njega. Svaki zbir dela je jedno oduzimanje, ali izmena prolazi kroz sve duže prefikse.",
    pro: "Zbir je dva čitanja, ma koliko deo bio dugačak", con: "Izmena na početku niza ispravlja skoro sve",
    article: [
      ["Ideja", `
        <p>${code("prefix[i]")} je zbir prvih i elemenata. Zbir od l do r je sve do r, manje sve do l. Polje 0 je nula, da i delovi od samog početka idu istim putem. Kako se dolazi do ove ideje, opisano je na stranici ${page("algorithms/prefix_sums", "Prefix sums")}.</p>`],
      ["Zašto je izmena skupa", `
        <p>Element i ulazi u ${code("prefix[i + 1]")}, ${code("prefix[i + 2]")} i tako do kraja. Sva ta polja moraju da se povećaju za isto. Najjeftinija je izmena poslednjeg elementa, jedan upis, a najskuplja prvog, n upisa. Za nasumično mesto je to u proseku pola niza.</p>`],
      ["Elementi se više ne čuvaju", `
        <p>Vrednost elementa i je ${code("prefix[i + 1] - prefix[i]")}. Zato nije potreban drugi niz, a izmena se zadaje kao razlika, ne kao nova vrednost. Isto važi i za Fenwick tree.</p>`],
      ["Kad je baš ovo pravo", `
        <p>Kad se niz ne menja, ili se promeni retko, a pita se često. Kad izmene stižu u grupama, jeftinije je zapamtiti ih, pa jednim prolazom napraviti zbirove iznova, nego ispravljati posle svake.</p>`],
      ["Zamka", `
        <p>Zbirovi brzo narastu preko veličine elementa: milion brojeva do dve milijarde ne staje u ${code("i32")}, iako svaki pojedinačno staje. Zato je ovde ${code("i64")}.</p>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], p = [0], sums = [], f = []; let wrote = 0; a.forEach((v) => p.push(p.at(-1) + v));
      const snap = (o) => f.push({ a: [...a], p: [...p], sums: [...sums], right: `ispravki: ${wrote}`, look: () => "idle", items: () => "idle", ...o });
      snap({ top: "na početku", hl: ["total += item;", "prefix.push(total);"], say: `Jednim prolazom se izračunaju svi zbirovi od početka. Polje ${nums.length} je zbir celog niza, ${p.at(-1)}.` });
      ops.forEach((op, i) => {
        const cap = `${i + 1}. ${opName(op)}`;
        if (op.at != null) { a[op.at] += op.delta; const k = a.length - op.at; for (let j = op.at + 1; j < p.length; j++) p[j] += op.delta; wrote += k; return snap({ look: (j) => (j > op.at ? "compare" : "idle"), items: (j) => (j === op.at ? "active" : "idle"), top: cap, hl: ["for total in &mut self.prefix[at + 1..] {", "*total += delta;"], say: `Element ${op.at} ulazi u svaki prefiks duži od ${op.at}. Svaki od njih se menja za ${signed(op.delta)}, dakle ${fields(k)} za izmenu jednog broja.` }); }
        const s = p[op.to] - p[op.from]; sums.push(s);
        snap({ look: (j) => (j === op.to ? "found" : j === op.from ? "active" : "idle"), items: (j) => (j >= op.from && j < op.to ? "seen" : "idle"), top: cap, hl: ["self.prefix[to] - self.prefix[from]"], say: `${p[op.to]} − ${p[op.from]} = <b>${s}</b>. ${op.from ? `Od zbira prvih ${op.to} oduzme se zbir prvih ${op.from}.` : "Deo kreće od početka, pa se oduzima nula."} Dva čitanja, ma koliko elemenata bilo između.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno ispravki: ${wrote}`, answer: answerOf(sums), hl: ["pub fn sum(&self, from: usize, to: usize) -> i64 {"], say: `Ukupno ispravki: ${wrote}. Cela cena je u izmenama; zbirovi nisu koštali skoro ništa.` });
      return f;
    },
    draw(f) { const m = f.p.length, w = Math.min(56, (W - 16) / m), x = (W - w * m) / 2; return [...top(f.top, f.right), label("pl", 8, 54, "zbir prvih i elemenata"), ...f.p.map((v, i) => mark.cell("p" + i, x + i * w + 2, 64, w - 4, 34, String(v), { size: 14, sub: String(i), state: f.look(i) })), label("al", 8, 156, "elementi (ne čuvaju se, samo za sliku)"), ...drawItems(f.a, 168, f.items), drawSums(f.sums, 276)]; },
  };

  // ---------- 3. Fenwick ----------
  const fenwick = {
    id: "fenwick", tab: "3. Fenwick tree", name: "Fenwick tree", file: "fenwick", title: "Zbir skida najniži bit, izmena ga dodaje", height: 378, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Polje i čuva zbir onoliko elemenata kolika je najniža jedinica broja i. Zbir ide naniže skidajući tu jedinicu, izmena naviše dodajući je.",
    pro: "Obe operacije su O(log n), u jednom nizu iste veličine kao ulaz; dve petlje od po tri reda", con: "Radi samo za ono što se može oduzeti; za najmanji ili najveći u delu niza treba segment tree",
    article: [
      ["Ideja", `
        <p>Polja se broje od 1. Polje i sabira poslednjih ${code("low_bit(i)")} elemenata među prvih i. Neparna polja drže po jedan element, svako drugo parno po dva, a polje 8 svih prvih osam.</p>`],
      ["Kako se dobija najniži bit", `
        <p>${code("i & i.wrapping_neg()")}. Negativan broj se u računaru dobija tako što se svi bitovi obrnu i doda se 1. Dodata jedinica pređe preko svih nula na kraju, koje su posle obrtanja jedinice, i stane tačno na mestu najniže jedinice. Desno od nje su u oba broja nule, levo je sve obrnuto, pa ${code("&")} ostavi samo nju. Korak po korak je na slici u tabu „Dublje“.</p>`],
      ["Zašto je zbir tačan", `
        <p>Polje i pokriva elemente od ${code("i - low_bit(i)")} do i. Ostaje zbir prvih ${code("i - low_bit(i)")}, a to je isto pitanje za manji broj. Pošto svaki korak obriše po jednu jedinicu, koraka ima tačno koliko i jedinica u broju.</p>`],
      ["Zašto izmena ne preskoči nijedno polje", `
        <p>Element na mestu ${code("at")} pokriva polje ${code("at + 1")}. Dodavanjem najnižeg bita dobija se prvo sledeće polje koje pokriva <b>širi</b> deo, i u njemu ceo dotadašnji. Između njih nijedno polje ne pokriva taj element: sva su kraća i počinju iza njega. Dužina se svaki put bar udvostruči, pa je koraka najviše log₂ n + 1. Test uz kod za svaki element niza od 1.024 proverava da su na putu baš sva polja koja ga pokrivaju.</p>`],
      ["Pravljenje u O(n)", `
        <p>Moglo bi n puta ${code("add")}, i to bi bilo O(n log n). Dovoljan je jedan prolaz: kad se stigne do polja i, svi uži delovi koji u njega ulaze već su mu predali svoje zbirove, pa je gotovo. Ono svoj zbir preda samo prvom širem, a taj ga prenosi dalje.</p>`],
      ["Složenost", `
        <p>Za milion elemenata ${code("prefix")} i ${code("add")} prođu najviše 20 polja, a ${code("sum")} dvaput toliko, jer oduzima dva prefiksa. Memorija je jedan niz od n + 1 brojeva. Elementi se ne čuvaju posebno: vrednost jednog je ${code("sum(i, i + 1)")}.</p>`],
      ["Zamke", `
        <ul><li><b>Polje 0.</b> Najniži bit nule je nula, pa bi ${code("add")} od nule ostao u mestu zauvek. Zato se broji od 1, i zato ${code("at + 1")}.</li>
        <li><b>${code("add")} dodaje, ne postavlja.</b> Za novu vrednost prvo izračunaj razliku prema staroj.</li>
        <li><b>${code("-i")} za ${code("usize")}</b> se ne prevodi, jer tip nema negativne brojeve. ${code("wrapping_neg")} radi isto nad bitovima.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], n = a.length, tree = build(a), sums = [], f = []; let steps = 0, sumsSeen = 0, addsSeen = 0;
      const snap = (o) => f.push({ a: [...a], tree: [...tree], sums: [...sums], right: `polja: ${steps}`, look: () => "idle", items: () => "idle", ...o });
      snap({ top: "na početku", hl: ["let wider = i + low_bit(i);", "tree[wider] += tree[i];"], say: `Polja su napravljena jednim prolazom. Svako stoji iznad elemenata koje sabira, a ispod njega je redni broj i njegov binarni zapis. Dužina je najniža jedinica: ${n >= 6 ? "6 = 110 sabira dva elementa" : n >= 4 ? "4 = 100 sabira četiri elementa" : "2 = 10 sabira dva elementa"}.` });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`;
        if (op.at != null) {
          a[op.at] += op.delta; const path = climb(op.at, n), done = [];
          path.forEach((i, s) => {
            tree[i] += op.delta; steps++; done.push(i);
            const next = i + low(i);
            snap({ look: (j) => (j === i ? "active" : done.includes(j) ? "seen" : "idle"), items: (j) => (j === op.at ? "active" : "idle"), top: cap, hl: ["self.tree[i] += delta;", ...(s < path.length - 1 ? ["i += low_bit(i);"] : ["while i < self.tree.len() {"])], say: `${s ? "" : `Element ${op.at} je pod poljem ${op.at + 1}. `}Polje ${i} dobija ${signed(op.delta)}. ${next <= n ? `Sledeće šire: ${i} + ${low(i)} = ${next}.${addsSeen ? "" : ` Binarno ${bin(i)} + ${bin(low(i))} = ${bin(next)}.`}` : `Sledeće bi bilo ${i} + ${low(i)} = ${next}, a to je van niza, pa je izmena gotova.`}` });
          });
          addsSeen++; return;
        }
        const read = []; let acc = [0, 0];
        for (const [side, count] of [[0, op.to], [1, op.from]]) {
          const path = down(count);
          if (!path.length) continue;
          path.forEach((i, s) => {
            acc[side] += tree[i]; steps++; read.push(i);
            const rest = i - low(i), mine = path.slice(0, s + 1);
            snap({ look: (j) => (j === i ? "active" : mine.includes(j) ? "seen" : "idle"), items: (j) => (j < count && j >= rest ? "seen" : "idle"), top: `${cap}, ${side ? "oduzima se" : ""} zbir prvih ${count}`.replace(",  ", ", "), hl: ["total += self.tree[i];", ...(rest ? ["i -= low_bit(i);"] : [])], say: `${s ? "" : side ? `Sada zbir prvih ${count}, koji treba oduzeti. ` : `Prvo zbir prvih ${count}. `}Polje ${i} pokriva elemente ${range(i)} i nosi ${tree[i]}. ${s ? `Do sada ${acc[side]}. ` : ""}${rest ? `Ostaje prvih ${i} − ${low(i)} = ${rest}.${sumsSeen ? "" : ` Binarno: iz ${bin(i)} je obrisana najniža jedinica, pa je ostalo ${bin(rest, bin(i).length)}.`}` : "Ništa nije ostalo: deo stiže do početka niza."}` });
          });
        }
        sumsSeen++; const s = acc[0] - acc[1]; sums.push(s);
        snap({ look: () => "idle", items: (j) => (j >= op.from && j < op.to ? "found" : "dim"), top: cap, hl: ["self.prefix(to) - self.prefix(from)"], say: `${op.from ? `${acc[0]} − ${acc[1]} = <b>${s}</b>` : `Deo kreće od početka, pa je zbir odmah <b>${s}</b>`}. Pročitano polja: ${read.length}, a elemenata u delu ima ${op.to - op.from}.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno polja: ${steps}`, answer: answerOf(sums), hl: ["pub fn sum(&self, from: usize, to: usize) -> i64 {"], say: `Svi zbirovi i sve izmene zajedno su dodirnuli ${fields(steps)}. Na ovako kratkom nizu to nije ušteda; ona dolazi od toga što se sa dvostruko dužim nizom put produži za samo jedan korak.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawFields(f.tree, { look: f.look }), ...drawItems(f.a, 276, f.items), drawSums(f.sums, 360)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata u nizu",
    layouts: [["pola", "izmena i zbir naizmenično"], ["citanje", "jedna izmena na 99 zbirova"], ["pravljenje", "pravljenje, po elementu"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>; mesta izmena i granice zbirova su nasumični, pa je traženi deo u proseku trećina niza. Za pravljenje je to ukupno vreme podeljeno brojem elemenata. Elementi su <code>i64</code>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Fenwick tree",
    verdict(bench, num) {
      const K = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const p = at(bench.pola, K), rd = bench.citanje, small = at(bench.pola, 100);
      const wins = rd.filter((x) => x.prefix < x.fenwick).map((x) => x.n), seg = bench.pola.filter((x) => x.n >= 1000);
      return `<p>Fenwick tree je jedini od tri kod kog ni izmena ni zbir ne zavise srazmerno od dužine niza. Kad se naizmenično menja i pita na ${num(K)} elemenata, u proseku troši ${t(p.fenwick)} po operaciji: u odnosu na običan niz (${t(p.plain)}) je ${versus(p.fenwick, p.plain)}, a u odnosu na prefiksne zbirove (${t(p.prefix)}) ${versus(p.fenwick, p.prefix)}.</p>
        <ul><li><b>Gde gubi, mnogo čitanja:</b> sa jednom izmenom na 99 zbirova ${wins.length ? `prefiksni zbirovi su brži za n do ${num(wins.at(-1))}` : "prefiksni zbirovi nisu brži ni na jednoj merenoj veličini"}. Na ${num(1000)} elemenata troše ${t(at(rd, 1000).prefix)} prema ${t(at(rd, 1000).fenwick)}, a na ${num(M)} ${t(at(rd, M).prefix)} prema ${t(at(rd, M).fenwick)}. Ako izmena uopšte nema, prefiksni zbirovi su uvek pravi izbor.</li>
        <li><b>Kratak niz:</b> na 100 elemenata Fenwick tree je u odnosu na običan niz ${versus(small.fenwick, small.plain)} (${t(small.fenwick)} prema ${t(small.plain)}). Sabiranje susednih brojeva je toliko brzo da kratkom nizu struktura i ne treba.</li>
        <li><b>Pravljenje</b> na ${num(M)} elemenata košta ${t(at(bench.pravljenje, M).fenwick)} po elementu, a samo kopiranje niza ${t(at(bench.pravljenje, M).plain)}.</li></ul>
        <p>Prema segmentnom stablu, koje ume više (najmanji, najveći, izmena celog dela), kad se naizmenično menja i pita:</p>
        <table><thead><tr><th>n</th><th>Fenwick tree</th><th>segmentno stablo</th></tr></thead><tbody>
        ${seg.map((x) => `<tr><td>${num(x.n)}</td><td>${t(x.fenwick)}</td><td>${t(x.segment)}</td></tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kad se operacije smenjuju, i običan niz i prefiksni zbirovi rastu srazmerno sa n, samo ih koči druga polovina posla: prvi je spor u zbirovima, drugi u izmenama. Zato se prosek ne popravlja biranjem između njih.</p>
        <p>U rasporedu sa mnogo čitanja skupa izmena se podeli na sto operacija, pa linija prefiksnih zbirova dugo ostaje niska. Gde se seče sa linijom Fenwick tree-a, zavisi od odnosa čitanja i izmena: što su izmene ređe, to je tačka preseka dalje.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>niz</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>ne menja se</td><td>${page("algorithms/prefix_sums", "prefiksne zbirove")}</td></tr>
        <tr><td>kratak, do stotinak</td><td>običan niz i ${code("iter().sum()")}</td></tr>
        <tr><td>menja se, traži se zbir ili broj</td><td>Fenwick tree</td></tr>
        <tr><td>menja se, traži se najmanji ili najveći</td><td>${page("data_structures/segment_tree", "segment tree")}</td></tr>
        <tr><td>podaci su u bazi</td><td>${code("SUM")} uz indeks na koloni po kojoj se bira deo, pa tek ako to nije dovoljno, posebna struktura</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>običan niz</th><th>prefiksni zbirovi</th><th>Fenwick tree</th></tr></thead><tbody>
        <tr><td>dodaj isto celom delu, pitaj za jedan element</td><td>petlja kroz deo</td><td>čuvaj razlike suseda, pa je to dve izmene i prolaz</td><td>čuvaj razlike suseda: dve izmene, a element je ${code("prefix")}</td></tr>
        <tr><td>dodaj isto celom delu, pitaj za zbir dela</td><td>dve petlje</td><td>pravljenje iznova posle izmene</td><td>dva takva stabla; mereno na stranici ${page("data_structures/segment_tree", "Segment tree")}</td></tr>
        <tr><td>nađi mesto gde zbir pređe granicu</td><td>petlja</td><td>polovljenje, O(log n)</td><td>spuštanje po bitovima, O(log n); slika u tabu „Dublje“</td></tr>
        <tr><td>najmanji u delu niza</td><td>petlja</td><td>ne može, oduzimanje ne postoji</td><td>ne može za proizvoljan deo; segmentno stablo</td></tr>
        <tr><td>dopiši element na kraj</td><td>${code("push")}</td><td>${code("push")} novog zbira</td><td>${code("push")} zbira za njegov deo, O(log n)</td></tr>
        <tr><td>ubaci element u sredinu</td><td>pomeranje</td><td>pomeranje i ispravke</td><td>pravljenje iznova, O(n)</td></tr>
        <tr><td>dve dimenzije, zbir pravougaonika</td><td>dve petlje</td><td>radi, ako nema izmena</td><td>polje po polje u obe dimenzije, O(log n · log m)</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema nijednu strukturu za ovaj posao. Postoje paketi, ali kod je kratak: dve petlje i pomoćna funkcija, pa se obično prepiše u program.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>${page("data_structures/segment_tree", "Segment tree")}.</b> Suštinski drugačije i moćnije, sa više memorije i više koda. Gore je meren njegov najkraći oblik, samo za zbirove; na posebnoj stranici je onaj koji ume i najmanji, najveći i izmenu celog opsega.</li>
        <li><b>Podela na blokove od √n.</b> Uz niz se čuva zbir svakog bloka: izmena je O(1), a zbir O(√n). Lako se piše, ali na velikom nizu zaostaje. Nije mereno ovde; kad blokovi pobeđuju, pokazuje <a href="../sqrt_decomposition/index.html"><b>Sqrt decomposition</b></a>.</li>
        <li><b>Uređeno stablo sa zbirovima u čvorovima.</b> Potrebno tek kad se elementi i ubacuju u sredinu.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const BW = 56, bitRow = (key, y, name, bits, look) => [label(key + "l", 40, y + 22, name), ...[...bits].map((b, i) => mark.cell(key + i, 300 + i * BW, y, BW - 8, 34, b, { size: 17, state: look(i) }))];
  const BITS = ["00001100", "11110011", "11110100", "00000100"];
  const ladder = (n, look, extra = []) => [...Array.from({ length: n }, (_, k) => { const i = k + 1, w = low(i), c = 44; return mark.cell("l" + i, 28 + (i - w) * c + 2, 40 + (4 - Math.log2(w)) * 40, w * c - 4, 28, String(i), { size: 13, state: look(i) }); }), ...extra];
  const FIND = [3, 1, 4, 2, 5, 1, 6, 2], FT = build(FIND), GOAL = 17;
  const figures = {
    "Najniži bit, korak po korak": {
      label: "i & -i za i = 12, na osam bitova", height: 240,
      frames: () => [
        { n: 1, hot: (i) => (i === 5 ? "active" : "idle"), say: "Broj 12 je 8 + 4, dakle 1100. Traži se najniža jedinica, istaknuta, koja vredi <b>4</b>. Desno od nje su samo nule." },
        { n: 2, hot: (i) => (i > 5 ? "compare" : i === 5 ? "active" : "idle"), say: "Prvi korak negativnog broja: obrni sve bitove. Nule desno postale su jedinice, a najniža jedinica je postala nula." },
        { n: 3, hot: (i) => (i >= 5 ? "active" : "idle"), say: "Drugi korak: dodaj 1. Prenos pređe preko svih jedinica na kraju i zaustavi se na prvoj nuli, a to je <b>baš mesto najniže jedinice</b>. Desni deo je opet isti kao u broju 12." },
        { n: 4, hot: (i) => (i === 5 ? "found" : "idle"), say: "Levo od tog mesta su bitovi u 12 i −12 suprotni, pa <code>&</code> daje nule. Desno su nule u oba. Ostaje samo jedna jedinica: <b>4</b>. Polje 12 zato sabira 4 elementa, od mesta 8 do 11." },
      ],
      draw: (f) => ["i = 12", "svi bitovi obrnuti", "plus 1, to je −12", "i & −i = 4"].slice(0, f.n).flatMap((name, k) => bitRow("b" + k, 16 + k * 54, name, BITS[k], k === f.n - 1 || k === 0 ? f.hot : () => "idle")),
    },
    "Dve putanje kroz ista polja": {
      label: "Polja od 1 do 16: kuda ide zbir, a kuda izmena", height: 250,
      frames: () => [
        { down: [], up: [], say: "Šesnaest polja, svako široko koliko elemenata sabira. Putanja zbira i putanja izmene kroz njih idu u suprotnim smerovima." },
        { down: down(13), up: [], t: "zbir prvih 13: 13, 12, 8", say: "Zbir prvih 13: polje 13, pa 12, pa 8. Svaki korak obriše jedinicu: 1101, 1100, 1000. Kutije se nastavljaju jedna na drugu <b>ulevo</b>, i zajedno pokriju tačno 13 elemenata." },
        { down: [], up: climb(4, 16), t: "izmena elementa 4: 5, 6, 8, 16", say: "Izmena elementa 4: polje 5, pa 6, 8 i 16. Kutije stoje <b>jedna iznad druge</b>, svaka sadrži prethodnu." },
        { down: down(13), up: climb(4, 16), t: "zajedničko polje: 8", say: "Put zbira i put izmene se seku u <b>tačno jednom</b> polju, ovde u 8. Zato zbir vidi izmenu, i to jednom. Da je promenjen element izvan prvih 13, zajedničkog polja ne bi bilo." },
      ],
      draw: (f) => ladder(16, (i) => (f.down.includes(i) && f.up.includes(i) ? "found" : f.down.includes(i) ? "active" : f.up.includes(i) ? "compare" : "idle"), f.t ? [strong("t", 28, 24, f.t)] : []),
    },
    "Gde zbir pređe granicu": {
      label: `Koliko prvih elemenata staje u ${GOAL}`, height: 340,
      frames: () => {
        const f = [{ at: 0, left: GOAL, look: () => "idle", say: `Elementi su nenegativni, na primer broj primeraka po ceni. Koliko prvih elemenata ima zbir najviše ${GOAL}? Polovljenje bi u svakom koraku računalo ceo prefiks, O(log² n). Može i jednim spuštanjem.` }];
        let at = 0, left = GOAL; const taken = [];
        for (let step = 8; step; step >>= 1) {
          const i = at + step, ok = FT[i] != null && FT[i] <= left;
          f.push({ at: ok ? i : at, left: ok ? left - FT[i] : left, look: ((i, ok, taken) => (j) => (j === i ? (ok ? "found" : "compare") : taken.includes(j) ? "seen" : "idle"))(i, ok, [...taken]), say: `Korak ${step}: polje ${at} + ${step} = ${i} nosi ${FT[i]}, a ostalo je ${left}. ${ok ? `Staje, pa se ceo taj deo preskoči i ostaje ${left - FT[i]}.` : step > 1 ? "Ne staje, pa se proba upola kraći deo." : "Ne staje, a kraćeg dela nema."}` });
          if (ok) { at = i; left -= FT[i]; taken.push(i); }
        }
        f.push({ at, left, look: ((taken) => (j) => (taken.includes(j) ? "found" : "dim"))([...taken]), done: true, say: `Staje prvih <b>${at}</b>, sa zbirom ${GOAL - left}. Svaki korak je pročitao jedno polje. Tako se nalazi i k-ti po veličini, kad elementi niza broje pojavljivanja.` });
        return f;
      },
      draw: (f) => [strong("t", 8, 22, `uzeto prvih: ${f.at}, ostalo do granice: ${f.left}`), ...drawFields(FT, { look: f.look }), ...drawItems(FIND, 276, (i) => (i < f.at ? (f.done ? "found" : "seen") : "idle"))],
    },
  };
  const deep = {
    title: "Fenwick tree: šta redni broj već zna",
    article: [
      ["Čemu služi", `
        <p>Za zbirove nad podacima koji se menjaju: promet po danima koji se naknadno ispravlja, broj poruka po minutu, broj bodova po vrednosti, iz čega se odmah čita nečije mesto na rang listi. U algoritmima se najčešće koristi da izbroji koliko je već viđenih vrednosti manjih od trenutne.</p>`],
      ["Najniži bit, korak po korak", `
        <p>Cela struktura stoji na jednoj računskoj operaciji. Ista jedinica se i briše: ${code("i - low_bit(i)")} je isto što i ${code("i & (i - 1)")}, što opisuje pojam ${concept("brisanje-najnizeg-bita", "Brisanje najnižeg bita")}.</p>`],
      ["Dve putanje kroz ista polja", `
        <p>Zbir i izmena koriste isti broj, jedan ga oduzima, drugi dodaje. Da struktura radi, dve putanje moraju da se sretnu tačno jednom kad je element unutar prefiksa, i nijednom kad nije. To sledi iz dva svojstva sa slike: kutije na putu zbira se ne preklapaju i pokrivaju ceo prefiks, a put izmene prolazi kroz <b>sve</b> kutije iznad elementa. Samo jedna kutija zbira sadrži element, i ona je onda na putu izmene.</p>`],
      ["Gde zbir pređe granicu", `
        <p>Polja na stepenima dvojke su već zbirovi od početka, pa mogu da posluže kao prvi koraci polovljenja. Posle svakog prihvaćenog dela sledeće polje počinje baš tamo gde se on završio, tako da se ništa ne računa ponovo. Uslov je da elementi nisu negativni; inače zbir može i da opadne, pa „prvo mesto gde pređe“ ne mora da se nađe ovako.</p>`],
      ["Zašto samo ono što može da se oduzme", `
        <p>Zbir dela od l do r nastaje oduzimanjem dva prefiksa. To radi za sabiranje, za XOR, i za množenje ostataka kad postoji inverz. Za najveći ne radi: ako je najveći među prvih 10 jednak 8, i među prva 4 isto 8, o ostalih šest se ne zna ništa. ${page("data_structures/segment_tree", "Segment tree")} deli baš traženi deo na komade, pa mu oduzimanje ne treba.</p>`],
      ["Analogija", `
        <p>Blagajna koja pravi zbirne priznanice. Na svaku drugu staje zbir dve, na svaku četvrtu zbir četiri, na svaku osmu zbir osam. Ko želi promet posle 13 dana, uzme priznanicu za prvih osam, za sledeća četiri i za trinaesti dan. Kad se naknadno ispravi jedan dan, ispravlja se samo onih nekoliko priznanica u koje je on ušao.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li>Za šta se uzima, sa primerima brojanja i izmene celog dela, piše u pojmu ${concept("fenvikovo-stablo", "Fenwick tree")}. U zadacima je ${page("problems/leetcode_0307_range_sum_query_mutable", "Range Sum Query - Mutable")} i, u dve ose, ${page("problems/leetcode_0308_range_sum_query_2d_mutable", "Range Sum Query 2D - Mutable")}.</li>
        <li><b>${page("algorithms/prefix_sums", "Prefix sums")}</b>: ista ideja za niz koji se ne menja. Opširno je u pojmu ${concept("prefiksni-zbirovi", "Prefiksni zbirovi")}.</li>
        <li><b>${page("data_structures/binary_heap", "Binary heap")}</b> je drugo stablo bez ijedne strelice: i tamo se mesto suseda računa iz rednog broja.</li>
        <li><b>${page("data_structures/b_tree", "B-tree")}</b> sa zbirom uz svako dete radi isto i kad se elementi ubacuju u sredinu.</li>
        <li>Strukturu je objavio Peter Fenwick 1994. godine pod imenom <i>binary indexed tree</i>, pa se sreće i skraćenica BIT.</li></ul>`],
    ],
    figures,
  };

  LC.start({
    title: "Fenwick tree", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Zbir dela niza koji se menja: polje i čuva zbir onoliko elemenata kolika je najniža jedinica broja i, pa su i izmena i zbir O(log n).",
    input: {
      fields: [{ id: "nums", label: "niz", size: 28 }, { id: "ops", label: "redom", size: 30 }],
      presets: [
        { label: "Zbir, izmena, isti zbir", values: { nums: "5 3 8 2 6 1 4 7 9 2", ops: "0..7 2+10 0..7 5-1 3..9" } },
        { label: "Samo zbirovi: prefiksni su dovoljni", values: { nums: "4 1 7 3 2 8 5 6", ops: "0..8 2..6 1..8 3..4" } },
        { label: "Samo izmene, pa jedan zbir", values: { nums: "4 1 7 3 2 8 5 6", ops: "0+3 3+5 7+2 0..8" } },
        { label: "Izmena prvog elementa: sve iza nje", values: { nums: "1 1 1 1 1 1 1 1 1 1 1 1", ops: "0+9 0..12 4..11" } },
        { label: "Prefiks sa samo jednom jedinicom", values: { nums: "3 5 2 6 1 4 8 7 2", ops: "0..8 7+4 0..8 8..9" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s)) throw new Error("Elementi niza su celi brojevi od 0 do 99."); return Number(s); });
        if (nums.length < 2 || nums.length > CAP) throw new Error(`Za prikaz treba od 2 do ${CAP} elemenata.`);
        const now = [...nums];
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          let m = /^(\d+)\.\.(\d+)$/.exec(s);
          if (m) { const [from, to] = [Number(m[1]), Number(m[2])]; if (from >= to || to > nums.length) throw new Error(`Opseg „${s}“ mora da bude rastući i unutar niza; najveći je 0..${nums.length}.`); return { from, to }; }
          m = /^(\d+)([+−-])(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“ nije ni zbir (2..6) ni izmena (2+10 ili 2-3).`);
          const at = Number(m[1]), delta = m[2] === "+" ? Number(m[3]) : -Number(m[3]);
          if (at >= nums.length) throw new Error(`Element ${at} ne postoji; poslednji je ${nums.length - 1}.`);
          if (!delta) throw new Error("Izmena za nulu ništa ne menja.");
          now[at] += delta;
          if (now[at] < 0 || now[at] > 99) throw new Error(`Element ${at} bi postao ${now[at]}; zbog prikaza treba da ostane od 0 do 99.`);
          return { at, delta };
        });
        if (ops.length < 1 || ops.length > 6) throw new Error("Za prikaz treba od 1 do 6 operacija.");
        if (!ops.some((op) => op.at == null)) throw new Error("Bar jedna operacija treba da bude zbir, na primer 0..2.");
        return { nums, ops };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * (CAP - 1)), nums = Array.from({ length: n }, () => Math.floor(rnd() * 100)), now = [...nums], ops = [];
        const ask = () => { const from = Math.floor(rnd() * n); return { from, to: from + 1 + Math.floor(rnd() * (n - from)) }; };
        for (let k = Math.floor(rnd() * 6); k > 0; k--) {
          if (rnd() < 0.5) { ops.push(ask()); continue; }
          const at = Math.floor(rnd() * n); let to = Math.floor(rnd() * 100); if (to === now[at]) to = (to + 1) % 100;
          ops.push({ at, delta: to - now[at] }); now[at] = to;
        }
        ops.push(ask());
        return { nums, ops };
      },
      /** Nezavisno od scena: svaki zbir iz početka, sa svim izmenama koje su mu prethodile. */
      valid({ nums, ops }, ans) {
        const out = [];
        ops.forEach((op, k) => { if (op.at != null) return; let s = 0; for (let i = op.from; i < op.to; i++) { s += nums[i]; for (const o of ops.slice(0, k)) if (o.at === i) s += o.delta; } out.push(s); });
        return ans === `zbirovi: ${out.join(" ")}`;
      },
    },
    scenes: [task, plain, prefix, fenwick],
    compare,
    deep,
  });
})();
