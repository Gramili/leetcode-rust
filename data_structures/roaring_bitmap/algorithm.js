// Roaring bitmap: svaki komad raspona bira najmanji od tri oblika. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const X0 = 16, RIGHT = 744, CHUNK = 128, CHUNKS = 3, LIMIT = CHUNK * CHUNKS, ROOM = CHUNK / 8;

  // ---------- skupovi ----------
  const range = (a, b, step = 1) => { const out = []; for (let x = a; x <= b; x += step) out.push(x); return out; };
  const numbers = (tokens) => [...new Set(tokens.flatMap(([a, b, step]) => range(a, b, step)))].sort((x, y) => x - y);
  const runsOf = (list) => { const out = []; for (const x of list) if (out.length && out.at(-1)[1] + 1 === x) out.at(-1)[1] = x; else out.push([x, x]); return out; };
  /** Kratak zapis: 3-9 je uzastopno, 3-9/2 sa korakom 2. */
  const short = (list) => {
    const out = [];
    for (let i = 0; i < list.length; ) {
      const step = list[i + 1] - list[i]; let j = i + 1; while (j < list.length && list[j] - list[j - 1] === step) j++;
      const n = j - i;
      if (n >= 3 || (n === 2 && step === 1)) { out.push(`${list[i]}-${list[j - 1]}${step > 1 ? `/${step}` : ""}`); i = j; } else out.push(String(list[i++]));
    }
    return out.join(" ") || "prazan skup";
  };
  const common = (a, b) => { const s = new Set(b); return a.filter((x) => s.has(x)); };
  const both = (input) => common(input.a, input.b), answerOf = (input) => short(both(input));
  const partOf = (list, k) => list.filter((x) => Math.floor(x / CHUNK) === k);
  const NAMES = { list: "spisak", bits: "bitovi", runs: "opsezi" };
  /** Isti izbor kao `pack` u Rustu. */
  const pack = (part) => { const n = 2 * part.length, r = 4 * runsOf(part).length; return !part.length ? null : r < Math.min(ROOM, n) ? "runs" : n <= ROOM ? "list" : "bits"; };
  const weight = (shape, part) => (shape === "list" ? 2 * part.length : shape === "bits" ? ROOM : 4 * runsOf(part).length);
  const shapeText = (shape, part) => (shape ? `${NAMES[shape]}, ${weight(shape, part)} B` : "prazan, 0 B");

  // ---------- traka raspona: tri komada od po 128 mesta ----------
  const W = 236, GAP = 10, S = 1.8, atX = (v) => X0 + Math.floor(v / CHUNK) * (W + GAP) + 3 + (v % CHUNK) * S;
  /** `size` je širina polja: ceo komad ili reč od 64 mesta. Opseg preko granice se crta u delovima. */
  const strip = (key, y, list, { h = 26, look = () => "seen", box = () => "idle" } = {}) => [
    ...range(0, CHUNKS - 1).map((k) => mark.cell(`${key}b${k}`, X0 + k * (W + GAP), y, W, h, "", { state: box(k) })),
    ...range(0, CHUNKS - 1).flatMap((k) => runsOf(partOf(list, k))).map(([a, b]) => mark.cell(`${key}m${a}`, atX(a), y + 4, (b - a + 1) * S, h - 8, "", { state: look(a, b), over: true })),
  ];
  const marksAt = (y) => range(0, CHUNKS - 1).map((k) => label(`t${k}`, X0 + k * (W + GAP), y, `${k * CHUNK}..${k * CHUNK + CHUNK - 1}`, { size: 12 }));
  const under = (key, y, texts) => texts.map((t, k) => label(`${key}${k}`, X0 + k * (W + GAP), y, t, { size: 13 }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti skup je negde redak, negde gust, a negde neprekidan", height: 340,
    lead: "Traže se zajednički članovi dva velika skupa brojeva. Nijedan zapis nije dobar za ceo skup, jer se njegovi delovi ponašaju različito. Slika meri koliko bi koji zapis koštao na kom mestu.",
    article: [
      ["Šta se traži", `
        <p>Dva skupa celih brojeva, od nule naviše, i njihov <b>presek</b>. U polju za unos ${code("40-90")} su svi brojevi od 40 do 90, a ${code("40-90/3")} svaki treći. Isti kratak zapis ima i odgovor.</p>
        <p>Primer iz prakse: jedan skup su korisnici iz jednog grada, a drugi korisnici koji su danas bili prijavljeni. Brojevi korisnika su od nule do nekoliko stotina miliona, a dva filtera se spajaju presekom.</p>`],
      ["Odakle neravnomernost", `
        <p>Brojevi se obično dodeljuju redom, po vremenu. Zato se svojstva grupišu: talas prijava posle reklame je neprekidan niz, stari nalozi su retki, a neko svojstvo ima svaki treći korisnik. Stranica ${page("data_structures/bitset", "Bitset")} poredi zapise na nasumičnim brojevima. Ovde je novo to što se vrste <b>mešaju u istom skupu</b>, i što postoji treći oblik.</p>`],
      ["Ključno zapažanje", `
        <p>Koliko bajtova traži koji zapis zavisi od tri broja: koliko mesta ima deo, koliko je članova i koliko je opsega uzastopnih. To se može prebrojati za svaki deo posebno. Ne mora da se bira jedan zapis unapred, dovoljno je da svaki deo pamti koji je njegov.</p>`],
      ["Mere na slici", `
        <p>Komad na slici ima 128 mesta, pa su njegovi bitovi 16 bajtova. U pravom Roaring bitmapu, i u merenju, komad ima 65.536 mesta, a bitovi 8.192 bajta. Kod je isti, razlikuje se samo broj ${code("SHIFT")}: 7 ili 16.</p>`],
    ],
    frames(input) {
      const f = [], out = both(input), snap = (o) => f.push({ a: input.a, b: input.b, ...o });
      const parts = range(0, CHUNKS - 1).map((k) => partOf(input.a, k)), shapes = parts.map(pack), kinds = new Set(shapes.filter(Boolean));
      snap({ show: 1, note: `članova: ${input.a.length} i ${input.b.length}`, say: `Dva skupa na traci od 0 do ${LIMIT - 1}. Obojeno je ono što je u skupu. Traka je isečena na tri komada od po 128 mesta.` });
      snap({ show: 2, ua: parts.map((p) => `${p.length} čl. u ${runsOf(p).length} ops.`), ub: range(0, CHUNKS - 1).map((k) => partOf(input.b, k)).map((p) => `${p.length} čl. u ${runsOf(p).length} ops.`), note: "čl. su članovi, ops. opsezi uzastopnih", say: "Prebrojano po komadima: koliko ima članova, i u koliko opsega uzastopnih. Komad sa mnogo članova može da bude jedan jedini opseg." });
      snap({ table: 1, parts: parts.map((p) => [2 * p.length, ROOM, 4 * runsOf(p).length]), shapes: [], note: "bajtova za prvi skup, po komadima", say: `Koliko bi koji zapis koštao za prvi skup. Spisak: 2 bajta po članu. Bitovi: uvek ${ROOM}. Opsezi: 4 bajta po opsegu, za početak i kraj.` });
      snap({ table: 1, parts: parts.map((p) => [2 * p.length, ROOM, 4 * runsOf(p).length]), shapes, note: `ukupno: ${parts.reduce((s, p, k) => s + (shapes[k] ? weight(shapes[k], p) : 0), 0)} bajtova`, say: `Najmanji u svakom redu je istaknut. ${kinds.size > 1 ? "Nije u svim redovima isti, pa bi svaki izbor za ceo skup negde bio loš." : "Ovde je svuda isti, ali za drugi unos ne mora da bude."}${shapes.includes(null) ? " Prazan komad ne traži ništa." : ""}` });
      snap({ bars: 1, note: "komad od 65.536 mesta", say: "Ista računica za pravi komad od 65.536 mesta. Bitovi su 65.536 / 8 = 8.192 bajta. Spisak je manji dok je 2 · članova najviše 8.192, dakle do 4.096 članova. Opsezi su manji dok je 4 · opsega ispod 8.192, dakle do 2.047 opsega." });
      snap({ show: 3, out, note: `zajedničkih: ${out.length}`, answer: short(out), say: `Zajednički članovi su ${short(out)}. Sva rešenja moraju da nađu iste.` });
      return f;
    },
    draw(f) {
      const note = strong("note", X0, 326, f.note);
      if (f.table) return [...["mesta", "spisak", "bitovi", "opsezi"].map((t, i) => label(`h${i}`, X0 + i * 170, 40, t)), ...f.parts.flatMap((row, k) => [strong(`r${k}`, X0, 86 + k * 70, `${k * CHUNK}..${k * CHUNK + CHUNK - 1}`), ...row.map((v, i) => mark.cell(`c${k}${i}`, X0 + 170 + i * 170, 62 + k * 70, 130, 38, `${v} B`, { size: 15, state: f.shapes[k] === ["list", "bits", "runs"][i] ? "found" : "idle" }))]), note];
      if (f.bars) return [["bitovi: uvek isto", "8.192 B", "compare"], ["spisak sa 4.096 članova", "2 · 4.096 = 8.192 B", "found"], ["opsezi, njih 2.047", "4 · 2.047 = 8.188 B", "active"]].flatMap(([t, v, state], i) => [label(`n${i}`, X0, 40 + i * 88, t), mark.cell(`b${i}`, X0, 50 + i * 88, i === 2 ? 519 : 520, 34, "", { state }), strong(`v${i}`, X0 + 536, 73 + i * 88, v)]).concat(note);
      return [...marksAt(20), label("la", X0, 48, "prvi skup"), ...strip("a", 58, f.a), ...(f.ua ? under("ua", 104, f.ua) : []), label("lb", X0, 138, "drugi skup"), ...strip("b", 148, f.b), ...(f.ub ? under("ub", 194, f.ub) : []), ...(f.out ? [label("lc", X0, 232, "zajedničko"), ...strip("c", 242, f.out, { look: () => "found" })] : []), note];
    },
  };

  // ---------- 1. bitset ----------
  const bitset = {
    id: "bitset", tab: "1. Bitset", name: "Bitset", file: "bitset", title: "Po bit za svaki broj, bio u skupu ili ne", height: 320,
    time: "O(raspon / 64)", space: "O(raspon / 8)",
    lead: "Najprostiji oblik: jedan niz reči od po 64 bita. Presek je jedan <code>&</code> po reči, bez ijednog grananja, i traje isto za prazne i pune delove.",
    pro: "Za gust skup nema bržeg, a pitanje je jedno čitanje", con: "Memorija i vreme zavise od najvećeg broja, a ne od broja članova",
    article: [
      ["Ideja", `<p>Broj ${code("x")} je bit ${code("x % 64")} u reči ${code("x / 64")}. Kako se bit pali i čita, i zašto je presek ${concept("operacije-nad-bitovima", "jedna operacija nad bitovima")}, prikazano je na stranici ${page("data_structures/bitset", "Bitset")}. Ovde je zbog poređenja: koliko od pročitanog je uopšte moglo nešto da da.</p>`],
      ["Šta ne valja kod velikog raspona", `<p>Skup sa samo jednim članom, 4.000.000.000, zauzme pola gigabajta. Presek dva skupa od po deset članova tada čita sve reči do manjeg od dva najveća broja. ${code("zip")} staje na kraju kraćeg niza, i to je jedina ušteda.</p>`],
      ["Kad je dovoljno", `<p>Kad je raspon mali ili stalan: dani u godini, polja na tabli, nekoliko miliona redova u jednom delu tabele. Tada su bitovi najkraći kod i najčešće dovoljno brzi, pa ostalo sa ove stranice ne treba.</p>`],
      ["Zamka: rast pri dodavanju", `<p>${code("insert")} sa većim brojem mora da produži niz nulama. Jedan pogrešan broj iz ulaza, recimo ${code("u32::MAX")}, neprimetno zauzme oko pola gigabajta. Zato granicu proveri pre dodavanja.</p>`],
    ],
    frames(input) {
      const f = [], out = both(input), words = Math.min(...[input.a, input.b].map((x) => Math.floor(x.at(-1) / 64) + 1)); let empty = 0;
      const snap = (o) => f.push({ a: input.a, b: input.b, out: [], word: null, read: 0, ...o });
      snap({ hl: ["let len = values.last().map_or(0, |&top| top as usize / 64 + 1);"], say: `Svaki komad na slici su dve reči od po 64 bita. Prvi skup ima ${Math.floor(input.a.at(-1) / 64) + 1} reči, drugi ${Math.floor(input.b.at(-1) / 64) + 1}: toliko koliko traži najveći broj.` });
      for (let w = 0; w < words; w++) {
        const inside = (x) => Math.floor(x / 64) === w, a = input.a.filter(inside), b = input.b.filter(inside), c = out.filter(inside); if (!c.length) empty++;
        snap({ word: w, read: w + 1, out: out.filter((x) => x < (w + 1) * 64), hl: ["words: pairs.map(|(a, b)| a & b).collect(),"], say: `Reč ${w}, brojevi ${w * 64}..${w * 64 + 63}. U prvom skupu upaljenih: ${a.length}, u drugom: ${b.length}, zajedničkih: ${c.length}.${!a.length || !b.length ? " Jedna strana je prazna, ali se to ne zna dok se reč ne pročita." : ""}` });
      }
      snap({ done: true, read: words, out, answer: short(out), hl: ["out.push(at as u32 * 64 + left.trailing_zeros());"], say: `Zajedničko: ${short(out)}. Pročitano je reči: ${words} u svakom skupu, a bez ijednog zajedničkog člana bilo ih je ${empty}.` });
      return f;
    },
    draw(f) {
      const edge = f.word == null ? [] : [["wa", 58], ["wb", 138]].map(([k, y]) => mark.cell(k, atX(f.word * 64), y + 30, 64 * S, 5, "", { state: "active" })), hot = (a) => (f.word != null && Math.floor(a / 64) === f.word ? "active" : "seen");
      return [...marksAt(20), label("la", X0, 48, "prvi skup"), ...strip("a", 58, f.a, { look: hot }), label("lb", X0, 128, "drugi skup"), ...strip("b", 138, f.b, { look: hot }), ...edge, label("lc", X0, 214, "zajedničko"), ...strip("c", 224, f.out, { look: () => "found" }), strong("note", X0, 300, `pročitano reči po skupu: ${f.read}`)];
    },
  };

  // ---------- 2. spisak opsega ----------
  const SHOW = 9;
  const ranges = {
    id: "opsezi", tab: "2. Spisak opsega", name: "Spisak opsega", file: "ranges", title: "Uzastopni brojevi su jedan zapis: prvi i poslednji", height: 340,
    time: "O(broj opsega)", space: "O(broj opsega)",
    lead: "Milion uzastopnih brojeva su dva broja. Presek ide sa dva prsta: preklopljeni deo je u rezultatu, a dalje ide opseg koji se ranije završava.",
    pro: "Za neprekidne delove najmanji i najbrži, ma koliko članova bilo", con: "Kad su članovi rasuti, svaki je opseg za sebe, sa 8 bajtova umesto jednog bita",
    article: [
      ["Ideja", `<p>Čuva se samo gde nešto počinje i gde se završava. Opsezi su uređeni i između svaka dva postoji bar jedan broj koji nije član, inače bi bili jedan opseg. Zato je zapis jedinstven: isti skup uvek daje isti spisak.</p>`],
      ["Zašto dalje ide onaj koji se ranije završava", `<p>Neka se opseg iz prvog skupa završava na 50, a onaj iz drugog na 90. Sve u drugom skupu što dolazi posle počinje iza 90, pa prvi opseg više ni sa čim ne može da se preklopi. Drugi još može, sa sledećim iz prvog skupa. To su ${concept("dva-pokazivaca", "dva pokazivača")}, isto kao kod spajanja termina.</p>`],
      ["Zamka: suprotan slučaj", `<p>Svaki treći broj je najgori ulaz: nijedna dva člana nisu susedna, pa je opsega koliko i članova. Spisak običnih brojeva bi bio duplo manji. Baš tu su bitovi najbolji, i zato jedan zapis nije dovoljan.</p>`],
      ["Dodavanje", `<p>Broj između dva opsega može da ih spoji u jedan, da produži jednog, ili da bude nov opseg. Sva tri slučaja su jedan ${concept("splice", "splice")}: nula, jedan ili dva stara opsega zamene se jednim. Mesto se nađe ${concept("binarna-pretraga", "binarnom pretragom")}, ali se ostatak niza pomera.</p>`],
    ],
    frames(input) {
      const f = [], A = runsOf(input.a), B = runsOf(input.b), out = []; let i = 0, j = 0, steps = 0; const total = both(input);
      const snap = (o) => f.push({ A, B, i, j, steps, out: [...out], ...o });
      snap({ hl: ["let runs = values.chunk_by(|a, b| a + 1 == *b);"], say: `Prvi skup je opsega: ${A.length}, a drugi: ${B.length}, po 8 bajtova. Vidi se najviše ${SHOW} opsega odjednom, od onoga na kome je prst.` });
      while (i < A.length && j < B.length) {
        const first = Math.max(A[i][0], B[j][0]), last = Math.min(A[i][1], B[j][1]), hit = first <= last, left = A[i][1] < B[j][1]; steps++;
        if (hit) out.push(...range(first, last));
        if (steps <= 9) snap({ hot: true, hl: hit ? ["ranges.push((first, last));"] : ["let last = a[i].1.min(b[j].1);"], say: `${A[i].join("..")} i ${B[j].join("..")}: ${hit ? `preklapaju se u ${first === last ? first : `${first}..${last}`}` : "ne preklapaju se"}. ${A[i][1] === B[j][1] ? "Završavaju se u istom broju, i tada je svejedno ko ide dalje; ovde ide drugi." : `${left ? "Prvi" : "Drugi"} se završava ranije, pa se dalje ide u ${left ? "prvom" : "drugom"} skupu.`}` });
        if (left) i++; else j++;
      }
      if (steps > 9) snap({ hl: ["if a[i].1 < b[j].1 {"], say: `Isto se ponovi još ${steps - 9} puta, jer je opsega mnogo. Kad jedan spisak dođe do kraja, zajedničkog više ne može da bude.` });
      snap({ done: true, answer: short(total), hl: ["Set { ranges }"], say: `Zajedničko: ${short(total)}. Koraka je bilo ${steps}, a broj koraka ne zavisi od toga koliko su opsezi dugački.` });
      return f;
    },
    draw(f) {
      const row = (key, y, R, at, name) => { const from = Math.max(0, Math.min(at, R.length - SHOW)); return [label(`l${key}`, X0, y, `${name}, opsega: ${R.length}`), ...R.slice(from, from + SHOW).map(([a, b], k) => mark.cell(`${key}${a}`, X0 + k * 80, y + 10, 76, 30, a === b ? String(a) : `${a}..${b}`, { size: 13, state: from + k === at && f.hot ? "active" : from + k < at ? "dim" : "idle" }))]; };
      const look = (R, at) => (a) => (f.done ? "dim" : f.hot && R[at] && a >= R[at][0] && a <= R[at][1] ? "active" : "seen"), list = (R) => R.flatMap(([a, b]) => range(a, b));
      return [...row("ra", 28, f.A, f.i, "prvi skup"), ...row("rb", 92, f.B, f.j, "drugi skup"), ...strip("a", 152, list(f.A), { look: look(f.A, f.i) }), ...strip("b", 186, list(f.B), { look: look(f.B, f.j) }), label("lc", X0, 238, "zajedničko"), ...strip("c", 248, f.out, { look: () => "found" }), strong("note", X0, 318, `koraka: ${f.steps}`)];
    },
  };

  // ---------- 3. roaring ----------
  const PAIR = {
    "list list": ["(Chunk::List(a), Chunk::List(b)) => Chunk::List(common(a, b)),", "Dva spiska se prolaze sa dva prsta."],
    "list bits": ["let both = few.iter().copied().filter(|&p| rest.has(p));", "Prolazi se kroz spisak, a za svakog člana se pročita jedan bit."],
    "list runs": ["let both = few.iter().copied().filter(|&p| rest.has(p));", "Prolazi se kroz spisak, a za svakog člana se binarno traži opseg."],
    "bits bits": ["let both = a.iter().zip(b).map(|(a, b)| a & b);", "Dvoje bitova: jedan & po reči."],
    "bits runs": ["let both = clip(words, runs);", "Opsezi su maska: ostaju samo bitovi koje neki opseg pokriva. Reči između opsega se i ne čitaju."],
    "runs runs": ["(Chunk::Runs(a), Chunk::Runs(b)) => shrink(overlap(a, b), room),", "Dva spiska opsega, sa dva prsta: uzima se preklopljeni deo."],
  };
  const ORDER = ["list", "bits", "runs"];
  const resultShape = (x, y, c) => (!c.length ? null : x === "list" || y === "list" ? "list" : x === "runs" && y === "runs" ? pack(c) : 2 * c.length <= ROOM ? "list" : "bits");
  const roaring = {
    id: "roaring", tab: "3. Roaring bitmap", name: "Roaring bitmap", file: "roaring", title: "Svaki komad bira oblik za sebe", height: 340, best: true,
    time: "O(raspon / 64)", space: "O(raspon / 8), a obično mnogo manje",
    lead: "Raspon je isečen na komade, a svaki komad je spisak, bitovi ili opsezi, prema tome šta je najmanje. Presek dva komada različitog oblika ima svoj postupak, i po pravilu ga vodi manji.",
    pro: "Ni u jednom komadu ne troši više od bitova, a prazne delove preskače", con: "Tri oblika su šest vrsta preseka; za gust ili mali raspon običan bitset je brži",
    article: [
      ["Ideja", `<p>Broj od 32 bita se podeli na pola. Gornjih 16 bitova kaže koji je komad, a donjih 16 mesto u njemu. Brojevi komada su uređeni u nizu ${code("keys")}, a komad bez članova ne postoji. Pošto je gornja polovina zapisana jednom za ceo komad, član u spisku košta 2 bajta umesto 4.</p>`],
      ["Kako se dobijaju granice", `<p>Bitovi komada su 65.536 / 8 = <b>8.192 bajta</b>, uvek. Spisak je 2 bajta po članu, pa je manji ili jednak dok ima najviše 8.192 / 2 = <b>4.096</b> članova. Opseg su dva broja od po 2 bajta, pa su opsezi manji dok ih je najviše <b>2.047</b>; već 2.048 bi bilo jednako bitovima. Nijedan od ova dva broja nije podešen merenjem, oba slede iz bajtova. Testovi ${code("list_becomes_bits_after_4096")} i ${code("runs_up_to_2047")} proveravaju obe strane granice.</p>`],
      ["Presek različitih oblika", `<p>Najskuplje bi bilo prvo oba komada pretvoriti u isti oblik. Umesto toga:</p><ul><li><b>Spisak i bilo šta.</b> Rezultat ne može da ima više članova od spiska, pa se ide kroz njega i pita druga strana.</li><li><b>Opsezi i bitovi.</b> Opseg pokriva cele reči osim prve i poslednje; te dve se odseku maskom. Slika je u tabu „Dublje“.</li><li><b>Isti oblici.</b> Kao u prethodne dve scene, samo u granicama jednog komada.</li></ul>`],
      ["Rezultat bira oblik iznova", `<p>Dva gusta komada mogu da imaju pet zajedničkih članova. Kad bi rezultat ostao bitovi, posle nekoliko preseka bi skup bio pun skoro praznih komada. Zato ${code("from_words")} prebroji upaljene bitove i po potrebi napravi spisak. Taj dodatni prolaz običan bitset nema, i na gustim podacima je brži.</p>`],
      ["Zašto je najgori slučaj ograničen", `<p>Komad nikad nije veći od svojih bitova, a presek dva komada je zato najviše posao srazmeran toj veličini. Zbir po komadima ne raste brže od bitseta nad celim rasponom. Kod spiska opsega takve granice nema.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("enum Chunk")} drži tačno jedan od tri oblika, a ${code("match (self, other)")} mora da pokrije svih devet parova. Zaboravljen par je greška pri prevođenju; vidi ${page("rust_patterns/match_exhaustive", "Exhaustive match")}.</li>
        <li>Obrazac ${code("(List(few), rest) | (rest, List(few))")} spaja dva redosleda u jednu granu, jer obe strane daju ista imena i iste tipove.</li>
        <li>${code("Set<const SHIFT: u32 = 16>")} je veličina komada kao ${page("rust_patterns/const_generics", "const generics")}. Slika koristi 7, merenje 16, a ${code("Set::<17>")} se ne prevodi, jer mesto ne bi stalo u ${code("u16")}.</li>
        <li>Opseg se pamti kao prvi i <b>poslednji</b>. Kraj iza poslednjeg bi za pun komad bio 65.536, što u ${code("u16")} ne staje.</li></ul>`],
    ],
    frames(input) {
      const f = [], out = [], shapes = [input.a, input.b].map((s) => range(0, CHUNKS - 1).map((k) => pack(partOf(s, k)))), res = ["", "", ""]; let used = [0, 0], work = 0, told = {};
      const text = (s, i) => range(0, CHUNKS - 1).map((k) => shapeText(shapes[i][k], partOf(s, k)));
      const snap = (o) => f.push({ a: input.a, b: input.b, ta: used[0] ? text(input.a, 0) : null, tb: used[1] ? text(input.b, 1) : null, out: [...out], res: [...res], at: null, note: `pregledano komada: ${work}`, ...o });
      const sum = (s, i) => range(0, CHUNKS - 1).reduce((n, k) => n + (shapes[i][k] ? weight(shapes[i][k], partOf(s, k)) : 0), 0);
      snap({ hl: ["for part in values.chunk_by(|a, b| a >> SHIFT == b >> SHIFT) {"], say: "Oba skupa su isečena na iste komade. Komad se bira gornjim bitovima broja, pa se zna bez traženja." });
      used[0] = 1; snap({ note: `prvi skup: ${sum(input.a, 0)} B`, hl: ["if 4 * runs < room.min(2 * places.len()) {", "} else if 2 * places.len() <= room {"], say: `Prvi skup: za svaki komad se izračunaju tri veličine i uzme najmanja. Ukupno ${sum(input.a, 0)} bajtova, a običan bitset bi uzeo ${8 * (Math.floor(input.a.at(-1) / 64) + 1)}.` });
      used[1] = 1; snap({ note: `drugi skup: ${sum(input.b, 1)} B`, hl: ["chunks.push(Chunk::pack(places.collect(), Self::ROOM));"], say: `Drugi skup bira nezavisno, i ne mora da se složi sa prvim. Ukupno ${sum(input.b, 1)} bajtova.` });
      for (let k = 0; k < CHUNKS; k++) {
        const [x, y] = [shapes[0][k], shapes[1][k]], a = partOf(input.a, k), b = partOf(input.b, k);
        if (!x || !y) { if (!x && !y) continue; res[k] = "preskočen"; snap({ at: k, hl: x ? ["Ordering::Less => i += 1,"] : ["Ordering::Greater => j += 1,"], say: `Komad ${k} postoji samo u ${x ? "prvom" : "drugom"} skupu. Poredi se samo njegov broj, a sadržaj se ni ne otvara, ma koliko članova imao.` }); continue; }
        const key = [x, y].sort((p, q) => ORDER.indexOf(p) - ORDER.indexOf(q)).join(" "), c = common(a, b), shape = resultShape(x, y, c); out.push(...c); work++; res[k] = shape ? `${NAMES[shape]}, ${weight(shape, c)} B` : "prazno";
        const few = x === "list" || y === "list";
        snap({ at: k, hl: [PAIR[key][0]], say: `Komad ${k}: ${NAMES[x]} i ${NAMES[y]}. ${told[key] ? "Isti postupak kao malopre." : PAIR[key][1]} Zajedničkih: ${c.length}. ${shape ? (few ? "Rezultat je opet spisak." : `Rezultat bira oblik iznova: ${NAMES[shape]}.`) : "Prazan komad se ne čuva."}` }); told[key] = true;
      }
      snap({ done: true, answer: short(out), hl: ["out.extend(chunk.places().into_iter().map(whole));"], say: `Zajedničko: ${short(out)}. Pregledano je komada: ${work}, svaki postupkom za svoj par oblika.` });
      return f;
    },
    draw(f) {
      const hot = (a) => (f.at === Math.floor(a / CHUNK) ? "active" : "seen"), box = (k) => (f.at === k ? "compare" : "idle");
      return [...marksAt(20), label("la", X0, 46, "prvi skup"), ...strip("a", 54, f.a, { look: hot, box }), ...(f.ta ? under("ua", 98, f.ta) : []), label("lb", X0, 132, "drugi skup"), ...strip("b", 140, f.b, { look: hot, box }), ...(f.tb ? under("ub", 184, f.tb) : []), label("lc", X0, 222, "zajedničko"), ...strip("c", 230, f.out, { look: () => "found" }), ...under("uc", 274, f.res).filter((m, k) => f.res[k]), strong("note", X0, 322, f.note)];
    },
  };

  // ---------- poređenje ----------
  const KINDS = { mesovito: "mešovito", retko: "retko", gusto: "gusto", uzastopno: "uzastopno" };
  const compare = {
    nLabel: "raspon", race: [100000, 1000000, 10000000],
    layouts: [["mesovito", "presek, mešoviti komadi"], ["retko", "presek, jedan od 1.000"], ["gusto", "presek, tri od deset"], ["uzastopno", "presek, dugi opsezi"], ["pitanje", "jedno pitanje, mešovito"], ["dodavanje", "jedno dodavanje, mešovito"]],
    benchNote: "Vodoravno je <b>raspon</b>, a ne broj članova. <b>Mešovito</b> znači da je svaki komad od 65.536 nasumično redak, gust, od dugih opsega ili prazan. Opsezi imaju u proseku 2.000 članova, sa istim tolikim prazninama. Presek pravi nov skup istog oblika. Medijana do 15 krugova, a dodavanje je prosek za 1.000 novih brojeva u jednom krugu; <code>cargo run --release</code>, svako merenje u novom procesu. Memorija je izbrojana na heap-u. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Roaring bitmap",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`), b = (x) => (x < 1e3 ? `${num(Math.round(x))} B` : x < 1e6 ? `${r(x / 1e3)} kB` : `${r(x / 1e6)} MB`);
      const COLS = [["bitset", "bitset"], ["ranges", "spisak opsega"], ["roaring", "Roaring"], ["sorted", "uređen Vec"], ["hashed", "HashSet"]];
      const table = (rows, f) => `<table><thead><tr><th>podaci</th><th>članova</th>${COLS.map(([, x]) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.map((x) => `<tr><td>${KINDS[x.vrsta]}</td><td>${num(x.clanova)}</td>${COLS.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      const of = (rows, k) => rows.find((x) => x.vrsta === k), at = (k, n) => bench[k].find((x) => x.n === n), M = 10000000, mix = of(bench.sve, "mesovito"), mem = of(bench.bajtovi, "mesovito"), g = at("gusto", M), u = at("uzastopno", M), q = at("pitanje", M), small = bench.mesovito.filter((x) => x.bitset < x.roaring).at(-1), add = at("dodavanje", 100000000);
      const worst = Math.max(...Object.keys(KINDS).map((k) => { const x = at(k, M); return x.roaring / Math.min(x.bitset, x.ranges); }));
      return `<p>Presek dva skupa iz raspona od ${num(M)}:</p>${table(bench.sve, t)}<p>Memorija jednog takvog skupa:</p>${table(bench.bajtovi, b)}
        <p>Nijedna kolona ne pobeđuje u svim redovima, ali Roaring je jedini koji ni u jednom nije daleko od najboljeg od tri rešenja: najviše ${r(worst)} puta sporiji. Spisak opsega na gustim podacima je od bitseta sporiji ${r(g.ranges / g.bitset)} puta. Na mešovitim podacima, zbog kojih je Roaring i napravljen, presek je ${t(mix.roaring)} prema ${t(mix.bitset)} kod bitseta, a memorija ${b(mem.roaring)} prema ${b(mem.bitset)}.</p>
        <ul><li><b>Gde gubi, gusto:</b> bitset je brži, ${t(g.bitset)} prema ${t(g.roaring)}, a Roaring posle svakog komada još broji upaljene bitove i za svaki zauzima poseban niz.</li>
        <li><b>Gde gubi, mali raspon:</b> ${small ? `i na mešovitim podacima je bitset brži do raspona od ${num(small.n)}: tamo ${t(small.bitset)} prema ${t(small.roaring)}. Ceo bitset je tu ${b(small.n / 8)}, pa nema mnogo šta da se uštedi` : "na mešovitim podacima ovde nije sporiji ni na jednom rasponu"}.</li>
        <li><b>Gde gubi, samo opsezi:</b> spisak opsega je ${t(u.ranges)} prema ${t(u.roaring)}.</li>
        <li><b>Gde gubi, jedno pitanje:</b> ${t(q.roaring)} prema ${t(q.bitset)}: prvo se traži komad, pa se grana po obliku, pa se traži u njemu.</li></ul>
        <p>Dodavanje jednog broja u raspon od ${num(add.n)} košta ${t(add.roaring)}, a kod spiska opsega ${t(add.ranges)}, jer se pomera ostatak celog niza. Kod Roaring-a se pomera najviše ostatak jednog komada.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Bitset ima gotovo istu krivu u prva četiri rasporeda, jer ne gleda šta je u rečima. Spisak opsega je čas prvi čas ubedljivo poslednji, zavisno od podataka. Roaring prati onoga ko je u tom rasporedu dobar, uz dodatak za biranje oblika.</p>
        <p>Dodavanje kod bitseta ume da pokaže usamljen skok. Kad nov broj padne iza poslednjeg člana, niz se produžava i ceo prepiše, i taj jedan put se podeli na hiljadu dodavanja.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>podaci</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>raspon do nekoliko stotina hiljada, ili svuda gusto</td><td>${page("data_structures/bitset", "bitset")}</td></tr>
        <tr><td>samo dugi neprekidni opsezi: termini, adrese, delovi datoteke</td><td>spisak opsega</td></tr>
        <tr><td>nekoliko hiljada brojeva, jednom napravljeno</td><td>uređen ${code("Vec<u32>")}</td></tr>
        <tr><td>samo pitanja „da li je unutra“, bez preseka i bez brige o memoriji</td><td>${code("HashSet")}</td></tr>
        <tr><td>veliki raspon, mnogo skupova, presek i unija, ne zna se kakvi su</td><td>Roaring bitmap, paket ${code("roaring")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bitset</th><th>spisak opsega</th><th>Roaring bitmap</th></tr></thead><tbody>
        <tr><td>brojevi od 64 bita</td><td>ne dolazi u obzir</td><td>promeni se tip</td><td>još jedan nivo iznad: gornja 32 bita biraju ceo Roaring</td></tr>
        <tr><td>dodaj sve od a do b</td><td>upali reč po reč</td><td>jedan opseg</td><td>celi komadi su po 4 bajta, a samo dva krajnja se menjaju</td></tr>
        <tr><td>koliko članova je manje od x</td><td>prebroj sve do x</td><td>saberi dužine</td><td>uz komad pamti broj članova, pa se unutra gleda samo jedan</td></tr>
        <tr><td>upiši na disk i čitaj bez raspakivanja</td><td>isti bajtovi</td><td>isti bajtovi</td><td>postoji objavljen format, isti za više jezika</td></tr></tbody></table>`],
      ["Gotov paket", `
        <p>Paket ${code("roaring")} ima ${code("RoaringBitmap")} za ${code("u32")}, sa ${code("insert_range")}, ${code("rank")}, ${code("select")} i operatorima nad skupovima. Metod ${code("optimize")} bira najmanji zapis komada, a ${code("remove_run_compression")} vraća opsege u druga dva oblika. Nije meren ovde.</p>
        <p>U objavljenom formatu opseg je početak i <b>dužina umanjena za jedan</b>, a ispred njih stoji broj opsega. I tamo je spisak do 4.096 članova, bitovi su tačno 8.192 bajta, a opsega najviše 2.047. Među korisnicima koje projekat navodi su Apache Lucene, Spark, Druid i ClickHouse.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uređen Vec i HashSet kao scene.</b> Presek sa dva prsta i pitanje po heš tabeli prikazani su na stranicama ${page("data_structures/bitset", "Bitset")} i ${page("data_structures/hash_map", "Hash map")}. Ovde su samo u tabelama iznad.</li>
        <li><b>Blokovi sa dva oblika.</b> Bez opsega je to scena „Zbijeni blokovi“ na stranici ${page("data_structures/bitset", "Bitset")}.</li>
        <li><b>Unija, razlika i brisanje.</b> Istih šest parova oblika, sa drugom operacijom. Kod unije rezultat može samo da poraste, pa se oblik menja u suprotnom smeru.</li>
        <li><b>Skok kroz duži spisak.</b> Kad jedan spisak ima deset članova, a drugi četiri hiljade, brže je svakog binarno tražiti. Ovde su uvek dva prsta.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const maskFig = {
    label: "opseg 50..140 kao maska nad tri reči", height: 268,
    frames: () => [
      { n: 0, say: "Komad od bitova: tri reči od po 64 mesta, brojevi 0 do 191. Upaljen je svaki treći. Drugi skup je na tom mestu jedan opseg, 50..140." },
      { n: 1, say: "Prva reč opsega je 50 / 64 = 0. Opseg u njoj počinje na bitu 50, pa se niži bitovi ugase: <code>!0 << 50</code>." },
      { n: 2, say: "Reč 1 je cela u opsegu. Obe maske su same jedinice, i reč se prepiše kakva jeste." },
      { n: 3, say: "Poslednja reč je 140 / 64 = 2, a bit 140 % 64 = 12. Viši bitovi se ugase: <code>!0 >> (63 - 12)</code>. Za opseg preko hiljadu reči bi se opet odsecale samo dve." },
    ],
    draw(f) {
      const X = 24, U = 3.6, x = (v) => X + v * U + Math.floor(v / 64) * 8, bits = range(0, 191, 3), kept = (v) => v >= 50 && v <= 140 && Math.floor(v / 64) < f.n;
      return [...[0, 1, 2].flatMap((w) => [label(`w${w}`, x(w * 64), 30, `reč ${w}: ${w * 64}..${w * 64 + 63}`, { size: 13 }), mark.cell(`a${w}`, x(w * 64), 40, 64 * U, 34, "", { state: f.n === w + 1 ? "compare" : "idle" }), mark.cell(`c${w}`, x(w * 64), 176, 64 * U, 34, "", { state: f.n > w ? "idle" : "ghost" })]),
        ...bits.map((v) => mark.cell(`m${v}`, x(v), 46, U, 22, "", { state: f.n === Math.floor(v / 64) + 1 ? (v >= 50 && v <= 140 ? "active" : "dim") : "seen", over: true })), ...bits.filter(kept).map((v) => mark.cell(`k${v}`, x(v), 182, U, 22, "", { state: "found", over: true })),
        label("lr", X, 104, "opseg 50..140"), ...[[50, 63], [64, 127], [128, 140]].map(([a, b], w) => mark.cell(`r${w}`, x(a), 114, (b - a + 1) * U, 18, "", { state: f.n === w + 1 ? "active" : "seen" })), label("lo", X, 166, "ostaje"), strong("note", X, 246, ["maska se pravi od opsega", "odseca se početak", "cela reč", "odseca se kraj"][f.n])];
    },
  };
  const growFig = {
    label: "jedan komad od 65.536 mesta dok se puni redom, sa rupama", height: 262,
    frames: () => [
      [4096, 4096, 1, "Ubačen je svaki drugi broj, njih 4.096. Spisak je 8.192 bajta, isto kao bitovi. Još se drži spisak. Opsezi bi bili duplo veći, jer je svaki član sam."],
      [4097, 4097, 2, "Još jedan član, i spisak bi bio 8.194 bajta. Komad postaje bitovi. To je jedno prepisivanje, a posle njega dodavanje samo pali bit."],
      [32768, 32768, 2, "Pola komada je popunjeno. Spisak bi bio 65.536 bajtova, opsezi 131.072. Bitovi se nisu promenili ni za bajt."],
      [65536, 1, 3, "Popunjene su i rupe, pa je ceo komad jedan opseg: 4 bajta. Ali <code>insert</code> to ne primeti, jer bi za to stalno morao da broji opsege. Oblik se proverava tek na zahtev, i zato paket ima metod <code>optimize</code>."],
    ].map(([n, r, best, say]) => ({ n, r, best, say })),
    draw(f) {
      const dots = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, "."), rows = [["spisak", 2 * f.n, 1], ["bitovi", 8192, 2], ["opsezi", 4 * f.r, 3]];
      return [strong("n", 24, 32, `članova: ${dots(f.n)}, opsega: ${dots(f.r)}`), ...rows.flatMap(([t, v, k], i) => { const w = Math.max(4, Math.min(460, v / 285)); return [label(`l${i}`, 24, 80 + i * 60, t), mark.cell(`b${i}`, 110, 58 + i * 60, w, 34, "", { state: f.best === k ? "found" : "idle" }), strong(`v${i}`, 122 + w, 80 + i * 60, `${dots(v)} B`)]; }), label("note", 24, 244, "istaknut je najmanji zapis")];
    },
  };
  const deep = {
    title: "Roaring bitmap: maske i promena oblika",
    figures: { "Opseg kao maska": maskFig, "Kad komad menja oblik": growFig },
    article: [
      ["Čemu služi", `<p>Skupovi rednih brojeva nad kojima se rade preseci i unije: indeks po koloni u bazi, spisak dokumenata za reč u pretrazi, korisnici koji ispunjavaju uslov. Zajedničko im je da ih ima mnogo, da su vrlo različitih gustina, i da niko ne želi da bira zapis za svaki posebno.</p>`],
      ["Analogija", `<p>Dnevnik prisustva u velikoj školi. U razredu u kome fale dvoje zapišeš njihova imena. Gde je polovina odsutna, brže je ići kroz spisak i stavljati kvačice. A kad je ceo razred na izletu, napišeš „svi od 1 do 28“. Ista knjiga, a svaka strana ima zapis koji joj odgovara.</p>`],
      ["Opseg kao maska", `<p>Presek opsega i bitova ne mora da ide član po član. Ovo je primer zašto se isplati poseban postupak za svaki par oblika: posao je srazmeran broju reči koje opseg pokriva.</p>`],
      ["Kad komad menja oblik", `<p>Dodavanje mora da bude jeftino, pa se proverava samo jeftin uslov: da li je spisak prešao granicu. Prebrojavanje opsega traži prolaz kroz ceo komad, i radi se pri pravljenju ili na zahtev.</p>`],
      ["Kako se implementira", `<ol><li>Napiši tri oblika i ${code("has")} za svaki. Sve ostalo se prvo može napisati preko spiska mesta, i to je dobar model za test.</li><li>Dodaj ${code("pack")}, jedino mesto koje bira oblik, i testiraj obe strane svake granice.</li><li>Zatim zamenjuj spore preseke brzim, par po par, dok testovi porede sa ${code("BTreeSet")}.</li><li>Veličinu komada drži kao parametar. Sa komadom od 64 mesta slučajni testovi stalno prelaze granice, a sa 65.536 skoro nikad.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> nema podešavanja: granice slede iz veličina, a ne iz osobina podataka.</li><li><b>Za:</b> komadi su nezavisni, pa se presek lako deli na niti.</li><li><b>Protiv:</b> svaka nova operacija ima do šest grana, i svaka može da ima svoju grešku.</li><li><b>Protiv:</b> brojevi rasuti po celom rasponu, po jedan u komadu, plaćaju broj komada i poseban ${code("Vec")} za svaki.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/bitset", "Bitset")}</b>: srednji oblik, i komadi sa dva oblika.</li><li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: još manje memorije, ali odgovor „možda“, i ne ume da nabroji članove.</li><li><b>${page("data_structures/interval_tree", "Interval tree")}</b>: opsezi koji smeju da se preklapaju.</li><li>Pojmovi: ${concept("operacije-nad-bitovima", "bitovi")}, ${concept("dva-pokazivaca", "dva pokazivača")}, ${concept("binarna-pretraga", "binarna pretraga")}.</li></ul>`],
    ],
  };

  const parseSet = (text, name) => {
    const tokens = text.trim().split(/[\s,]+/).filter(Boolean); if (!tokens.length || tokens.length > 8) throw new Error(`${name}: od 1 do 8 delova.`);
    return numbers(tokens.map((s) => { const m = /^(\d{1,3})(?:[-–](\d{1,3})(?:\/(\d{1,2}))?)?$/.exec(s); if (!m) throw new Error(`„${s}“ nije ni broj, ni 40-90, ni 40-90/3.`); const a = +m[1], b = +(m[2] ?? m[1]), step = +(m[3] ?? 1); if (b < a || b >= LIMIT || !step) throw new Error(`„${s}“: brojevi su od 0 do ${LIMIT - 1}, prvi nije veći od drugog, a korak je bar 1.`); return [a, b, step]; }));
  };
  LC.start({
    title: "Roaring bitmap", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Skup brojeva isečen na komade, gde svaki komad bira najmanji zapis: spisak, bitove ili opsege. Presek radi i između različitih oblika.",
    input: {
      fields: [{ id: "a", label: "prvi skup (40-90/3 je svaki treći)", size: 30 }, { id: "b", label: "drugi skup", size: 30 }],
      presets: [
        { label: "Svaki komad drugačiji", values: { a: "3 40-41 90 128-199/3 256-350", b: "30-100 140-180 300-383/4" } },
        { label: "Isti oblici: dva spiska, dvoje bitova, dva opsega", values: { a: "5 20 77 128-255/2 260-330", b: "20 64 77 128-255/3 300-380" } },
        { label: "Komad koga drugi skup nema", values: { a: "0-127/2 300", b: "150-250 290-310" } },
        { label: "Granica: 8 i 9 članova", values: { a: "0-14/2 128-144/2", b: "0-255/5" } },
        { label: "Ništa zajedničko", values: { a: "0-383/2", b: "1-383/2" } },
      ],
      parse: (v) => ({ a: parseSet(v.a, "Prvi skup"), b: parseSet(v.b, "Drugi skup") }),
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), one = () => { const a = below(LIMIT), k = rnd(); return k < 0.4 ? [a, a, 1] : [a, Math.min(LIMIT - 1, a + below(120)), k < 0.75 ? 1 : 2 + below(6)]; };
        const set = () => numbers(Array.from({ length: 1 + below(6) }, one)); return { a: set(), b: set() };
      },
      /** Nezavisno od scena: odgovor se raspakuje i proverava broj po broj. */
      valid({ a, b }, ans) {
        const got = new Set(); if (ans !== "prazan skup") for (const s of ans.split(" ")) { const [ends, step] = s.split("/"), [x, y] = ends.split("-").map(Number); for (let v = x; v <= (y ?? x); v += Number(step ?? 1)) got.add(v); }
        for (let v = 0; v < LIMIT; v++) if (got.has(v) !== (a.includes(v) && b.includes(v))) return false; return true;
      },
    },
    scenes: [task, bitset, ranges, roaring], compare, deep,
  });
})();
