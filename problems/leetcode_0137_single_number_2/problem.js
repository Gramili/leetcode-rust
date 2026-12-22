// Single Number II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 52, GAP = 10;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko ----------
  /** Nezavisno od scena: jedini broj koji se javlja tačno jednom. */
  const loner = (nums) => nums.find((x) => nums.filter((y) => y === x).length === 1);
  /** Osam najnižih bitova, od bita 7 do bita 0. Za brojeve od −128 do 127 viši bitovi su kopije bita 7. */
  const bits8 = (v) => Array.from({ length: 8 }, (_, k) => (v >> (7 - k)) & 1);
  /** Bitovi pretvoreni nazad u broj od −128 do 127. */
  const fromBits8 = (v) => ((v & 255) << 24) >> 24;
  const ROW = 70;
  const counter = (text) => mark.text("count", W / 2, 28, text, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state, y = ROW, at = (i) => i) => nums.map((v, i) => mark.cell("c" + i, left(at(i), nums.length), y, S, S, v, { sub: at(i), size: 19, state: state(i) }));
  /** Boja grupe: svaka vrednost koja se javlja triput dobija svoj luk ispod. */
  const groupsOf = (nums) => [...new Set(nums)].filter((v) => nums.filter((x) => x === v).length === 3).map((v) => nums.flatMap((x, i) => (x === v ? [i] : [])));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230,
    lead: "Svaki broj u nizu <code>nums</code> se javlja tačno <b>triput</b>, osim jednog, koji se javlja jednom. Vrati taj broj, u linearnom vremenu i sa stalnom dodatnom memorijom.",
    frames({ nums }) {
      const n = nums.length, groups = groupsOf(nums), one = loner(nums), at = nums.indexOf(one), all = nums.reduce((a, x) => a ^ x, 0), f = [];
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}: ${groups.length} ${plural(groups.length, "trojka", "trojke", "trojki")} i jedan usamljen broj. Dužina je zato uvek oblika 3k + 1.` });
      if (groups.length) {
        f.push({ groups, say: `Jednaki brojevi su povezani lukovima. Trojka ne mora da stoji zajedno: ${nums[groups[0][0]]} je na mestima ${groups[0].join(", ")}.` });
        f.push({ groups, trap: true, text: `XOR svih = ${all}`, say: `Zamka iz prethodnog zadatka: XOR celog niza ovde ne radi. Tri jednaka broja daju taj broj, a ne nulu, pa se trojke ne poništavaju. XOR svih brojeva je ${all}${all === one ? `, što je ovde slučajno tačno` : `, a ne ${one}`}.` });
      }
      f.push({ groups, at, done: true, answer: one, text: `odgovor: ${one}`, say: `Usamljen je broj ${one}, na mestu ${at}. Brojevi mogu da budu ceo opseg <code>i32</code>, i negativni, pa tabela po vrednosti ne dolazi u obzir.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`brojeva: ${n}`)];
      (f.groups || []).forEach((g) => g.slice(1).forEach((b, k) => m.push(mark.arc(`g${g[0]}-${k}`, mid(g[k], n), mid(b, n), ROW - 6, { state: f.done ? "dim" : f.trap ? "compare" : "seen" }))));
      m.push(...row(nums, (i) => (i === f.at ? "found" : f.groups?.some((g) => g.includes(i)) ? (f.done ? "dim" : "seen") : "idle")));
      return [...m, ...formula(200, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto kao <a href="../leetcode_0136_single_number/index.html">Single Number</a>, samo se ostali brojevi javljaju triput umesto dvaput. Ta mala razlika ruši najkraće rešenje prethodnog zadatka.</p>
        <pre>nums = [2,2,3,2]          ->  3
nums = [0,1,0,1,0,1,99]   ->  99</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva ima od 1 do 30.000.</b></li>
        <li><b>Vrednosti su ceo opseg <code>i32</code></b>, od −2.147.483.648 do 2.147.483.647. Znak je pravi bit kao i ostali, i rešenje mora da ga vrati.</li>
        <li><b>Svaki broj se javlja tačno triput, osim jednog.</b></li>
        <li>Traži se linearno vreme i stalna dodatna memorija.</li></ul>`],
      ["Zašto XOR ne radi", `
        <p>${concept("xor", "XOR")} na svakom mestu računa neparnost broja jedinica, dakle ostatak pri deljenju sa 2. Trojka donosi 0 ili 3 jedinice, a 3 je neparno. Trojke se zato ne poništavaju. Treba ostatak pri deljenju sa <b>3</b>, za svako mesto posebno.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Zaboravljen znak.</b> Ko gleda samo 31 bit, za negativan odgovor vrati pozitivan broj.</li>
        <li><b>Pomeranje označenog broja.</b> U nekim jezicima <code>&gt;&gt;</code> kod negativnog broja uvlači jedinice; uz <code>&amp; 1</code> to ne smeta, ali bez njega da.</li>
        <li><b>Pogrešan redosled u automatu sa dva bita.</b> <code>twos</code> mora da vidi <b>novu</b> vrednost <code>ones</code>.</li></ul>`],
      ["Četiri puta do odgovora", `
        <ol><li>prebroj u mapi;</li>
        <li>uredi, pa čitaj u trojkama;</li>
        <li>za svako od 32 mesta prebroj jedinice i uzmi ostatak pri deljenju sa 3;</li>
        <li>isti ostatak čuvaj u dva bita, za sva mesta odjednom, u jednom prolazu.</li></ol>`],
    ],
  };

  // ---------- 1. mapa ----------
  const MAP_Y = 180;
  const hashMap = {
    id: "mapa", tab: "1. Mapa", name: "Prebrojavanje u mapi", file: "hash_map", title: "Za svaki broj zapamti koliko puta je viđen", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Mapa čuva broj pojavljivanja svake vrednosti. Posle jednog prolaza se traži jedina vrednost sa brojem 1.",
    pro: "Najočiglednije rešenje, i radi za bilo koji broj ponavljanja", con: "Pamti trećinu niza, a heš je spor",
    why: [["Prednost", "Isti kod radi i kad se ostali javljaju dvaput, četiri ili pet puta."], ["Mana", "Zadatak traži stalnu memoriju."]],
    frames({ nums }) {
      const f = [], keys = [], cnt = {}, first = tick();
      f.push({ keys: [], cnt: {}, hl: ["let mut counts: HashMap<i32, u32> = HashMap::with_capacity(distinct);"], say: "Mapa je na početku prazna. Različitih vrednosti ima n / 3 + 1, pa se toliko mesta zauzme unapred." });
      nums.forEach((x, i) => {
        if (!(x in cnt)) { keys.push(x); cnt[x] = 0; }
        cnt[x]++;
        f.push({ i, x, keys: [...keys], cnt: { ...cnt }, hl: ["*counts.entry(x).or_default() += 1;"], say: cnt[x] === 1 ? (first("new") ? `Broj ${x} se vidi prvi put. ${code("entry(x).or_default()")} napravi mesto sa nulom, pa se uveća na 1. Jedno traženje u mapi umesto dva.` : `${x} je nov, brojač 1.`) : first("more") ? `Broj ${x} se vidi ${cnt[x] === 2 ? "drugi" : "treći"} put; brojač je sada ${cnt[x]}.` : `${x}: ${cnt[x]}.` });
      });
      const one = keys.find((k) => cnt[k] === 1);
      f.push({ keys, cnt, hit: one, done: true, answer: one, text: `jedini sa 1: ${one}`, hl: [".find(|&(_, count)| count == 1)"], say: `Sve vrednosti imaju brojač 3, osim ${one}, koja ima 1. Mapa ima ${keys.length} ${plural(keys.length, "zapis", "zapisa", "zapisa")}; za 30.000 brojeva bi ih imala preko 10.000.` });
      return f;
    },
    draw(f, { nums }) {
      const m = [counter(`zapisa u mapi: ${f.keys.length}`), ...row(nums, (i) => (i === f.i ? "active" : f.i != null && i < f.i ? "dim" : f.done ? "dim" : "idle"))];
      m.push(label("lm", 24, MAP_Y - 14, "counts: vrednost → broj pojavljivanja"));
      f.keys.forEach((k, j) => m.push(mark.cell("m" + k, 24 + j * 96, MAP_Y, 88, 44, `${k} → ${f.cnt[k]}`, { size: 16, state: f.done ? (k === f.hit ? "found" : "dim") : k === f.x ? "active" : f.cnt[k] === 3 ? "dim" : "seen" })));
      return [...m, ...formula(270, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("prebrojavanje", "Prebrojavanje")} u ${concept("hashmap", "HashMap")}: ključ je vrednost, a podatak koliko puta je viđena. Na kraju se pregledaju zapisi i uzme jedini sa brojem 1.</p>`],
      ["Zašto je tačno", `
        <p>Posle prolaza svaki brojač je tačan broj pojavljivanja svoje vrednosti. Po uslovu zadatka tačno jedan je 1, a svi ostali 3.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u proseku: jedno traženje u mapi po broju, pa jedan prolaz kroz mapu.</p>
        <p><b>Memorija, O(n).</b> Mapa ima n / 3 + 1 zapis. Za 30.001 broj to je 10.001 zapis po osam bajtova, plus prazan prostor koji tabela drži da bi ostala brza.</p>`],
      ["Kada vredi baš ovo", `
        <p>Kad broj ponavljanja nije unapred poznat, ili nije isti za sve, rešenja sa bitovima više ne rade, a mapa radi bez izmene. Isto kad stavke nisu brojevi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("entry(x).or_default()")} vraća <code>&amp;mut u32</code> na postojeći ili novi zapis, pa je dodavanje i uvećanje jedno traženje. Vidi ${concept("entry", "entry")} i ${concept("or-default", "or_default")}.</li>
        <li>${code("into_iter()")} troši mapu, pa se zapisi ne kopiraju. Redosled je nasumičan, ali traži se samo jedan zapis.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sorting", title: "Uredi, pa čitaj u trojkama", height: 230,
    time: "O(n log n)", space: "O(1)",
    lead: "Posle uređivanja trojke stoje zajedno i počinju na mestima 0, 3, 6, ... Prva trojka čiji se prvi i poslednji član razlikuju počinje usamljenim brojem.",
    pro: "Bez dodatne memorije, i provera je jedno poređenje po trojci", con: "Uređivanje nije linearno",
    why: [["Prednost", "Isto razmišljanje kao za parove, samo sa korakom tri."], ["Mana", "O(n log n), a zadatak traži O(n)."]],
    frames({ nums }) {
      const n = nums.length, order = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b), s = order.map((i) => nums[i]), f = [], first = tick();
      f.push({ pos: null, hl: ["pub fn single_number(mut nums: Vec<i32>) -> i32 {"], say: "Niz je izmešan. Rešenje ga dobija u vlasništvo, pa sme da ga uredi." });
      f.push({ pos: order, hl: ["nums.sort_unstable();"], say: "Posle uređivanja su jednaki brojevi zajedno." });
      for (let k = 0; k + 2 < n; k += 3) {
        if (s[k] !== s[k + 2]) { f.push({ pos: order, k, bad: true, done: true, answer: s[k], text: `${s[k]} ≠ ${s[k + 2]}  →  ${s[k]}`, hl: ["return triple[0];"], say: `Trojka na mestima ${k}–${k + 2} počinje sa ${s[k]}, a završava se sa ${s[k + 2]}. Da je ${s[k]} imao trojku, ona bi zauzela sva tri mesta. Odgovor je ${s[k]}.` }); return f; }
        f.push({ pos: order, k, text: `${s[k]} = ${s[k + 2]}`, hl: ["if triple[0] != triple[2] {"], say: first("ok") ? `Mesta ${k}–${k + 2}. Dovoljno je porediti prvi i poslednji član: ako su jednaki, posle uređivanja je jednak i srednji, pa je trojka ispravna.` : `Mesta ${k}–${k + 2}: trojka ${s[k]} je ispravna.` });
      }
      f.push({ pos: order, k: n - 1, last: true, done: true, answer: s[n - 1], text: `poslednji: ${s[n - 1]}`, hl: ["nums[nums.len() - 1]"], say: n === 1 ? `Jedan broj, nijedna trojka. Odgovor je ${s[0]}.` : `Sve trojke su ispravne, a poslednji broj nije ni u jednoj. On je odgovor, ${s[n - 1]}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, at = (i) => (f.pos ? f.pos.indexOf(i) : i);
      return [counter(f.pos ? "uređen niz" : "ulaz"), ...row(nums, (i) => { const p = at(i); return f.k == null ? "idle" : f.last ? (p === n - 1 ? "found" : "dim") : p === f.k ? (f.bad ? "found" : "active") : p === f.k + 2 ? (f.bad ? "compare" : "active") : p === f.k + 1 ? "seen" : p < f.k ? "dim" : "idle"; }, ROW, at), ...formula(200, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Posle ${concept("sortiranje", "uređivanja")} levo od usamljenog broja svaka trojka počinje na mestu deljivom sa 3. Prva trojka koja to pravilo prekrši počinje baš usamljenim brojem.</p>
        <pre>uređen   2 2 2 3 5 5 5
mesta    0 1 2 3 4 5 6
trojke  (0 1 2)(3 4 5)   3 ≠ 5, odgovor 3</pre>`],
      ["Zašto je dovoljno porediti krajeve", `
        <p>Niz je uređen, pa je srednji član između prvog i poslednjeg. Ako su krajevi jednaki, i on im je jednak. Ako se razlikuju, prvi član ne može da ima još dva primerka iza sebe u toj trojci, pa je on usamljen.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja.</p>
        <p><b>Memorija, O(1).</b> ${code("sort_unstable")} radi na mestu.</p>`],
      ["Gde se greši", `
        <ul><li><b>Poslednji broj.</b> Kad je usamljen najveći, nijedna cela trojka ga ne sadrži, i mora se vratiti posebno.</li>
        <li><b>Poređenje prvog i drugog.</b> Za uređen niz <code>3 5 5 5</code> to radi, ali za <code>2 2 2 3</code> se usamljen broj nikad ne nađe u komadu; a za <code>1 1 1 2 3 3 3</code> komad <code>2 3 3</code> ima različite prve dve, pa radi slučajno. Krajevi su sigurni: ako su jednaki, cela trojka je ista.</li></ul>`],
      ["Detalji u Rustu", `
        <p>${code("chunks_exact(3)")} daje komade od tačno tri broja, a ostatak, ovde uvek jedan broj, izostavlja. Dužina je 3k + 1, pa je to poslednji broj.</p>`],
    ],
  };

  // ---------- 3. bitovi po mestu ----------
  const BX = 230, BW = 40, BH = 24, TOP = 40;
  const bitCount = {
    id: "bitovi", tab: "3. Bitovi po mestu", name: "Brojanje bitova po mestu", file: "bit_count", title: "Na svakom mestu ostatak pri deljenju sa 3", height: 420, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Za svako od 32 mesta se prebroji koliko brojeva tu ima jedinicu. Trojke daju višekratnik od 3, pa je ostatak bit traženog broja.",
    pro: "Stalna memorija, i radi za bilo koji broj ponavljanja k", con: "Niz se čita 32 puta",
    why: [["Prednost", "Lako se dokaže, i prelazi na bilo koje k izmenom jednog broja."], ["Mana", "Linearno, ali sa konstantom 32."]],
    frames({ nums }) {
      const n = nums.length, f = [], first = tick(); let ans = 0;
      f.push({ col: null, ans, hl: ["let mut answer = 0_u32;"], say: `Svaki broj je jedan red, a kolone su bitovi. Prikazano je osam najnižih: za brojeve od −99 do 99 su viši bitovi samo kopije bita 7, pa se i broje isto. Rezultat se slaže u ${code("answer")}.` });
      for (let b = 0; b < 8; b++) {
        const ones = nums.filter((x) => (x >> b) & 1).length, r = ones % 3; ans |= r << b;
        f.push({ col: b, ones, r, ans, text: `bit ${b}: ${ones} ${plural(ones, "jedinica", "jedinice", "jedinica")}, ${ones} mod 3 = ${r}`, hl: [first("hl") ? "let ones: u32 = nums.iter().map(|&x| (x as u32 >> bit) & 1).sum();" : "answer |= (ones % 3) << bit;"], say: b === 0 ? `Bit 0: ${ones} ${plural(ones, "broj ima", "broja imaju", "brojeva ima")} jedinicu. Svaka trojka donosi 0 ili 3, dakle višekratnik od 3. Ostatak ${r} je zato bit 0 traženog broja.` : r && first("r1") ? `Bit ${b}: ${ones}, ostatak 1. Usamljen broj ima jedinicu na ovom mestu, pa se ona upisuje u ${code("answer")}.` : !r && ones && first("r0") ? `Bit ${b}: ${ones}, deljivo sa 3. Sve jedinice ovde su iz trojki, a usamljen broj tu ima nulu.` : `Bit ${b}: ${ones} mod 3 = ${r}.` });
      }
      const one = fromBits8(ans);
      f.push({ col: null, ans, done: true, answer: one, text: `answer = ${one}`, hl: ["answer as i32"], say: `${one < 0 ? `Bit 7 je 1, a i viši bitovi su njegove kopije, pa je i bit 31, znak, postavljen. ${code("as i32")} čita isti zapis kao negativan broj: ${one}.` : `Viši bitovi su svi 0. ${code("as i32")} ne menja zapis, i odgovor je ${one}.`} U pravom kodu je prošlo 32 kolone, i svaka je pročitala ceo niz.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [label("h", 24, TOP - 14, "broj"), label("hb", BX, TOP - 14, "bitovi 7 … 0")];
      const x = (b) => BX + (7 - b) * (BW + 6);
      nums.forEach((v, r) => {
        const y = TOP + r * (BH + 4);
        m.push(mark.cell("n" + r, 24, y, 120, BH, v, { size: 15, state: f.done ? "dim" : "idle" }));
        bits8(v).forEach((bit, k) => { const b = 7 - k; m.push(mark.cell(`b${r}-${b}`, x(b), y, BW, BH, bit, { size: 14, state: b === f.col ? (bit ? "active" : "idle") : f.col != null && b < f.col ? "dim" : bit ? "seen" : "idle" })); });
      });
      const ys = TOP + n * (BH + 4) + 10;
      m.push(label("ls", BX - 12, ys + 18, "answer", "end"), ...bits8(f.ans).map((bit, k) => { const b = 7 - k, set = f.col != null ? b <= f.col : f.done; return mark.cell("a" + b, x(b), ys, BW, BH + 4, set ? bit : "", { size: 15, state: !set ? "ghost" : f.done ? "found" : b === f.col ? (bit ? "found" : "compare") : "seen" }); }));
      return [...m, ...formula(Math.min(400, ys + 70), f.text)];
    },
    article: [
      ["Ideja", `
        <p>Mesta u binarnom zapisu su nezavisna. Za jedno mesto se sabere koliko brojeva tu ima jedinicu. Trojke donose 0 ili 3, pa ostatak pri deljenju sa 3 zavisi samo od usamljenog broja. Ponovi se za svih 32 mesta. Opširnije: ${concept("brojanje-bitova-po-mestu", "Brojanje bitova po mestu")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka je c broj jedinica na mestu b. Trojke daju 3 · t jedinica za neko t, a usamljen broj 0 ili 1. Dakle c mod 3 je tačno bit b usamljenog broja. Tako se dobije svaki njegov bit, pa i ceo broj.</p>`],
      ["Znak", `
        <p>Bit 31 je kod <code>i32</code> znak, ali se broji kao i ostali. ${code("x as u32")} ne menja bitove, a ${code("answer as i32")} na kraju čita isti zapis kao broj sa znakom. Zato negativan odgovor izlazi sam, bez posebnog slučaja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, ali sa konstantom 32: niz se čita 32 puta. Za 30.001 broj to je oko 960.000 koraka.</p>
        <p><b>Memorija, O(1).</b> Brojač i rezultat. Brojač se ne čuva za svako mesto, jer se mesta obrađuju jedno po jedno.</p>`],
      ["Opštije od zadatka", `
        <p>Ako se ostali javljaju k puta, menja se samo <code>% 3</code> u <code>% k</code>. Za k = 2 se dobije XOR iz prethodnog zadatka, samo sporiji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(x as u32 &gt;&gt; bit) &amp; 1")}: pretvaranje ide pre pomeranja, jer <code>as</code> vezuje jače od <code>&gt;&gt;</code>. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li>${code("sum()")} nad <code>u32</code> traži da tip zbira bude poznat, pa stoji <code>let ones: u32</code>.</li></ul>`],
    ],
  };

  // ---------- 4. dva bita ----------
  const TX = 250, TS = 40, TG = 6;
  const bitRow = (key, y, v, state) => bits8(v).map((b, k) => mark.cell(key + k, TX + k * (TS + TG), y, TS, 34, b, { size: 16, state: state(k, b) }));
  const twoBits = {
    id: "dva_bita", tab: "4. Dva bita", name: "Brojač u dva bita", file: "two_bits", best: true, technique: ["Finite automaton", "Counting bits by position"], title: "Ostatak pri deljenju sa 3, za sva mesta odjednom", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Na svakom mestu ostatak ide 0 → 1 → 2 → 0. Ta tri stanja staju u dva bita: jedan u <code>ones</code>, drugi u <code>twos</code>. Dve operacije nad celim brojem pomeraju brojače na svih 32 mesta odjednom.",
    pro: "Jedan prolaz, dva broja u memoriji, bez grananja", con: "Formula se teško čita bez tabele stanja",
    why: [["Zašto je izabrano", "Linearno, stalna memorija, i jedini put kroz niz; merenje je ispod."], ["Ključ", "32 brojača po modulu 3, zapisana kao dva broja."]],
    frames({ nums }) {
      const f = [], first = tick(); let ones = 0, twos = 0;
      f.push({ ones, twos, hl: ["let (mut ones, mut twos) = (0, 0);"], say: "Na svakom mestu je stanje „viđeno 0 puta“: oba bita su 0. Bit u <code>ones</code> znači „jednom“, bit u <code>twos</code> „dvaput“; oba nikad nisu 1." });
      nums.forEach((x, i) => {
        const o0 = ones, t0 = twos;
        ones = (ones ^ x) & ~twos;
        f.push({ i, x, ones, twos: t0, o0, t0, step: "ones", hl: ["ones = (ones ^ x) & !twos;"], say: first("o") ? `Stiže ${x}. Na mestima gde ${x} ima jedinicu, ${code("ones ^ x")} obrne bit: 0 → 1 je prvo viđenje, 1 → 0 je drugo. Ako je mesto već u stanju „dvaput“, ${code("& !twos")} ga ne pušta u ${code("ones")}.` : `${x}: najpre ${code("ones")}.` });
        twos = (twos ^ x) & ~ones;
        f.push({ i, x, ones, twos, o0: ones, t0, step: "twos", hl: ["twos = (twos ^ x) & !ones;"], say: first("t") ? `Sada ${code("twos")}, uz <b>novi</b> ${code("ones")}. Mesto koje je upravo izašlo iz ${code("ones")} ulazi u ${code("twos")}: to je drugo viđenje. Mesto koje je bilo u ${code("twos")} izlazi iz oba: treće viđenje vraća ga na 0.` : `${x}: zatim ${code("twos")}. ${nums.indexOf(x) < i && nums.slice(0, i).filter((y) => y === x).length === 2 ? `Ovo je treći ${x}, pa se njegove jedinice vraćaju na nulu.` : ""}` });
      });
      const one = fromBits8(ones);
      f.push({ ones, twos, done: true, answer: one, text: `ones = ${one}`, hl: ["// Usamljen broj je ostavio svaki svoj bit u stanju 1."], say: `Trojke su sva svoja mesta vratile na 0, pa je ${code("twos")} prazan, a u ${code("ones")} su tačno bitovi usamljenog broja: ${one}.` });
      return f;
    },
    draw(f, { nums }) {
      const m = [counter(f.x != null ? `x = ${f.x}` : "dva brojača po mestu"), ...row(nums, (i) => (i === f.i ? "active" : f.i != null && i < f.i ? "dim" : f.done ? "dim" : "idle"))];
      const o = bits8(f.ones), t = bits8(f.twos), po = bits8(f.o0 ?? f.ones), pt = bits8(f.t0 ?? f.twos);
      m.push(label("lx", TX - 16, 172, "x", "end"), ...bitRow("x", 150, f.x ?? 0, (k, b) => (f.x == null ? "ghost" : b ? "active" : "idle")));
      m.push(label("lo", TX - 16, 222, `ones = ${fromBits8(f.ones)}`, "end"), ...bitRow("o", 200, f.ones, (k, b) => (f.done ? (b ? "found" : "idle") : f.step === "ones" && o[k] !== po[k] ? "compare" : b ? "seen" : "idle")));
      m.push(label("lt", TX - 16, 272, `twos = ${fromBits8(f.twos)}`, "end"), ...bitRow("t", 250, f.twos, (k, b) => (f.done ? "dim" : f.step === "twos" && t[k] !== pt[k] ? "compare" : b ? "seen" : "idle")));
      m.push(label("lb", TX + 8 * (TS + TG) - TG, 304, "bitovi 7 … 0", "end"));
      return [...m, ...formula(326, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje drži jedan brojač i 32 puta čita niz. Ovde se drži 32 brojača i niz se čita jednom. Brojač ne mora da pamti ceo zbir, nego samo ostatak pri deljenju sa 3, a za to su dovoljna dva bita. Bitovi svih 32 brojača stoje na istim mestima u dva broja, <code>ones</code> i <code>twos</code>, pa ih jedna operacija pomeri sve odjednom.</p>`],
      ["Tabela stanja", `
        <p>Na jednom mestu, kad stigne broj sa jedinicom tu:</p>
        <pre>(twos, ones)   stanje   posle jedinice
   (0, 0)         0         (0, 1)
   (0, 1)         1         (1, 0)
   (1, 0)         2         (0, 0)</pre>
        <p>Broj sa nulom na tom mestu ne menja ništa. To je ${concept("konacni-automat", "konačni automat")} sa tri stanja. Formule u kodu su samo ova tabela zapisana operacijama nad bitovima.</p>`],
      ["Zašto formule rade", `
        <p><code>ones = (ones ^ x) &amp; !twos</code>: XOR obrne <code>ones</code> gde x ima jedinicu. Iz stanja 0 to daje 1, iz stanja 1 daje 0, a iz stanja 2 bi dalo 1, ali <code>&amp; !twos</code> to zabrani.</p>
        <p><code>twos = (twos ^ x) &amp; !ones</code> koristi <b>novi</b> <code>ones</code>. Iz stanja 0 je novi <code>ones</code> 1, pa <code>twos</code> ostaje 0. Iz stanja 1 je novi <code>ones</code> 0, pa <code>twos</code> postaje 1. Iz stanja 2 XOR vrati <code>twos</code> na 0. Svih šest slučajeva se slaže sa tabelom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Četiri operacije nad bitovima po broju, bez grananja.</p>
        <p><b>Memorija, O(1).</b> Dva broja.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled.</b> Ako se <code>twos</code> računa iz starog <code>ones</code>, stanje 0 sa jedinicom ode u (1, 1), koje ne postoji.</li>
        <li><b>Odgovor je <code>ones</code></b>, a ne <code>ones | twos</code>. Usamljen broj je viđen jednom, pa je svaki njegov bit u stanju 1.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>U Rustu je „ne“ nad bitovima <code>!</code>, a ne <code>~</code>.</li>
        <li><code>ones</code> i <code>twos</code> su <code>i32</code>, kao i ulaz. Operacije nad bitovima ne mare za znak, pa nema pretvaranja.</li></ul>`],
    ],
  };

  LC.start({
    number: 137, title: "Single Number II", difficulty: "Srednje", url: "https://leetcode.com/problems/single-number-ii/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: oblik „svi triput, jedan jednom“ se u stvarnim podacima ne javlja",
      summary: "Svaki broj se javlja triput osim jednog; nađi njega bez dodatne memorije.",
      topics: ["Array", "Bit manipulation"],
      techniques: ["Counting bits by position", "Finite automaton", "Counting", "Sorting", "XOR"],
      structures: ["HashMap", "Vec"],
      rust: ["chunks_exact", "entry", "or_default", "Bit shifts"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Trojke razbacane, XOR ne radi", values: { nums: "5, 4, 5, -6, -6, 5, -6" } },
        { label: "LeetCode 1", values: { nums: "2, 2, 3, 2" } },
        { label: "LeetCode 2", values: { nums: "0, 1, 0, 1, 0, 1, 99" } },
        { label: "Jedan broj", values: { nums: "7" } },
        { label: "Usamljen je nula", values: { nums: "-1, 0, -1, 4, -1, 4, 4" } },
        { label: "Usamljen je najveći", values: { nums: "1, 9, 1, 2, 2, 1, 2" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 brojeva.");
        if (nums.some((x) => x < -99 || x > 99)) throw new Error("nums: za prikaz brojevi moraju da budu od −99 do 99.");
        const counts = nums.map((x) => nums.filter((y) => y === x).length);
        if (counts.some((c) => c !== 1 && c !== 3) || counts.filter((c) => c === 1).length !== 1) throw new Error("nums: svaki broj mora da se javi tačno triput, osim jednog koji se javlja jednom.");
        return { nums };
      },
      random(rnd) {
        const k = Math.floor(rnd() * 4), pool = Array.from({ length: 199 }, (_, i) => i - 99);
        const pick = () => pool.splice(Math.floor(rnd() * pool.length), 1)[0], nums = [pick()];
        for (let i = 0; i < k; i++) { const x = pick(); nums.push(x, x, x); }
        for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
        return { nums };
      },
      valid: ({ nums }, ans) => ans === loner(nums),
    },
    scenes: [task, hashMap, sorting, bitCount, twoBits],
    compare: {
      nLabel: "broj brojeva",
      layouts: [["shuffled", "izmešane trojke"], ["adjacent", "trojke zajedno"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, sa vrednostima iz celog opsega <code>i32</code>. Pravljenje i oslobađanje ulaza se ne mere.",
      verdictTitle: "Izabrano: brojač u dva bita",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => num(Math.round(v / 100) / 10);
        const big = at("shuffled", 30001), adj = at("adjacent", 30001), tiny = at("shuffled", 4);
        return `<p>Linearno, sa dva broja u memoriji i jednim prolazom. Za 30.001 broj, najviše što zadatak dozvoljava, traje ${us(big.two_bits)} µs.</p>
        <ul><li><b>Zašto ne brojanje po mestu:</b> ista složenost i memorija, ali čita niz 32 puta: za 30.001 broj ${x(big.bit_count / big.two_bits)} puta sporije.</li>
        <li><b>Zašto ne mapa:</b> O(n) memorije, i za 30.001 izmešan broj ${x(big.hash_map / big.two_bits)} puta sporije.</li>
        <li><b>Zašto ne uređivanje:</b> O(n log n); za 30.001 izmešan broj ${x(big.sorting / big.two_bits)} puta sporije, a kad trojke već stoje zajedno ${x(adj.sorting / adj.two_bits)} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${tiny.two_bits <= Math.min(tiny.sorting, tiny.bit_count, tiny.hash_map) * 1.1 ? "nigde u merenju, ni za četiri broja" : `kod najkraćih nizova: za četiri broja traje ${x(tiny.two_bits)} ns, a uređivanje ${x(tiny.sorting)} ns`}.</li></ul>`;
      },
      article: [
        ["Od mape do dva broja", `
          <ul><li><b>Mapa</b> pamti tačan broj pojavljivanja svake vrednosti.</li>
          <li><b>Uređivanje</b> ne pamti ništa novo, ali premesti niz da bi trojke stajale zajedno.</li>
          <li><b>Brojanje po mestu</b> ne pamti vrednosti nego jedinice, za jedno mesto u isto vreme.</li>
          <li><b>Dva bita</b> pamte za svako mesto samo ostatak pri deljenju sa 3, za sva mesta odjednom.</li></ul>
          <p>Treći i četvrti korak su ista matematika. Razlika je samo u tome da li se mesta obrađuju jedno po jedno, uz ceo niz svaki put, ili sva odjednom, uz svaki broj jednom.</p>`],
        ["Veza sa prethodnim zadatkom", `
          <p>U <a href="../leetcode_0136_single_number/index.html#xor">Single Number</a> je brojač po modulu 2, i staje u jedan bit po mestu. To je ${concept("xor", "XOR")}. Po modulu 3 trebaju dva bita, pa dve promenljive i malo složenije formule. Po modulu 5 bi trebala tri.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gruba sila.</b> Za svaki broj prebroj ceo niz. Prikazana je u Single Number; ovde bi bila ista, samo sa „jednom“ umesto „dvaput“.</li>
          <li><b>Zbir.</b> (3 · zbir različitih − zbir svih) / 2. Traži skup, a zbir prelazi opseg <code>i32</code>, pa treba <code>i64</code>. Varijanta mape.</li>
          <li><b>Opštiji automat sa k stanja.</b> Za drugi broj ponavljanja treba ⌈log₂ k⌉ bitova po mestu. Za ovaj zadatak to su baš dva bita.</li></ul>`],
      ],
    },
  });
})();
