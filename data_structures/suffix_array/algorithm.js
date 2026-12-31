// Suffix array: svi završeci teksta, uređeni kao u rečniku, pa se svaka reč nalazi polovljenjem. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const top = (left, right) => [label("top", 8, 22, left), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];

  // ---------- tekst kao bajtovi ----------
  const LETTERS = /^[a-zčćšžđ ]+$/;
  const encode = (c) => { const k = c.codePointAt(0); return k < 128 ? [k] : [0xc0 | (k >> 6), 0x80 | (k & 63)]; };
  const toBytes = (s) => [...s].flatMap(encode);
  const glyph = (c) => (c === " " ? "␣" : c);
  /** Po jedan znak za svaki bajt; tačka je drugi bajt slova. */
  const glyphs = (s) => [...s].flatMap((c) => (encode(c).length > 1 ? [c, "·"] : [glyph(c)]));
  /** Trojka bajtova za čitaoca: slovo koje je prozor presekao je ½. */
  const triple = (g, from) => { const t = g.slice(from, from + 3); return t.map((c, i) => (c === "·" ? (i ? "" : "½") : encode(c).length > 1 && c !== "␣" && t[i + 1] !== "·" ? "½" : c)).join(""); };
  const quote = (s) => `„${[...s].map(glyph).join("")}“`;
  /** Poređenje isečaka kao u Rustu: bajt po bajt, a kraći je manji. */
  const compareTails = (b, x, y) => { while (x < b.length && y < b.length && b[x] === b[y]) { x++; y++; } return x === b.length ? (y === b.length ? 0 : -1) : y === b.length ? 1 : b[x] - b[y]; };
  const starts = (b, at, w) => w.every((x, i) => b[at + i] === x);
  const before = (b, at, w) => { for (let i = 0; i < w.length; i++) { if (at + i >= b.length) return true; if (b[at + i] !== w[i]) return b[at + i] < w[i]; } return false; };
  const places = (b, w) => b.map((_, at) => at).filter((at) => starts(b, at, w));
  const sortTails = (b) => b.map((_, at) => at).sort((x, y) => compareTails(b, x, y));
  const common = (b, x, y) => { let k = 0; while (x + k < b.length && y + k < b.length && b[x + k] === b[y + k]) k++; return k; };
  const list = (nums) => (nums.length ? nums.join(" ") : "nema");
  const answerOf = (results) => results.map(({ word, at }) => `${[...word].map(glyph).join("")}: ${list(at)}`).join("; ");
  const solve = ({ text, words }) => words.map((word) => ({ word, at: places(toBytes(text), toBytes(word)) }));
  /** Za crtež: dugačak spisak mesta i dugačak red odgovora se skrate, a ceo odgovor piše u poslednjem kadru. */
  const short = (nums) => (nums.length > 9 ? `${nums.slice(0, 7).join(" ")} … (${nums.length})` : list(nums));
  const soFar = (results) => { const s = results.length ? answerOf(results) : "odgovori: još nijedan"; return s.length > 92 ? `… ${s.slice(-90)}` : s; };
  const wide = (text) => toBytes(text).length > [...text].length;

  // ---------- crtanje ----------
  const CW = 43, textX = (n) => (W - n * CW) / 2;
  /** Tekst kao red polja: slovo je široko koliko ima bajtova, a broj ispod je mesto prvog. */
  function drawText(text, y, look = () => "idle", h = 34) {
    const out = [], n = toBytes(text).length; let at = 0;
    for (const c of text) { const w = encode(c).length; out.push(mark.cell("c" + at, textX(n) + at * CW + 2, y, w * CW - 4, h, glyph(c), { size: 16, sub: String(at), state: look(at) })); at += w; }
    return out;
  }
  const inHits = (hits, size) => (at) => (hits.includes(at) ? "found" : hits.some((x) => at > x && at < x + size) ? "seen" : "idle");
  const RH = 19, RY = 50, SX = 216, GW = 7.8;
  /** Spisak završetaka. `head(at)` je broj istaknutih bajtova na početku, `side(at)` tekst u srednjoj koloni, `tail(at, k)` desno. */
  function drawTails(text, order, { look = () => "idle", head = () => 0, side = () => "", right = () => "", titles = ["mesto", "početak", "", "završetak", ""] } = {}) {
    const g = glyphs(text), out = [["a", 8], ["b", 58], ["c", 132], ["d", SX], ["e", 372]].flatMap(([key, x], i) => (titles[i] ? [label("h" + key, x, RY - 8, titles[i], { size: 12 })] : []));
    order.forEach((at, k) => {
      const y = RY + k * RH, L = Math.min(head(at), g.length - at), t = g.slice(at), mid = side(at), r = right(at, k);
      out.push(label("k" + k, 22, y + 13, String(k), { size: 13, anchor: "middle" }), mark.text("p" + at, 82, y + 13, String(at), { size: 13, anchor: "middle" }));
      if (mid) out.push(mark.text("m" + at, 160, y + 13, mid, { size: 13, anchor: "middle" }));
      out.push(mark.cell("r" + at, SX - 6, y, 16 * GW + 12, RH - 2, "", { state: look(at, k) }));
      if (L) out.push(mark.cell("q" + at, SX - 3, y + 1, L * GW + 3, RH - 4, "", { state: "active" }), mark.text("s" + at, SX, y + 13, t.slice(0, L).join(""), { size: 13 }));
      if (t.length > L) out.push(mark.text("t" + at, SX + L * GW, y + 13, t.slice(L).join(""), { size: 13 }));
      if (r) out.push(mark.text("e" + at, 392, y + 13, r, { size: 13, anchor: "middle" }));
    });
    return out;
  }
  const NX = 440;
  /** Napomene desno od spiska: kratki redovi, najviše 38 znakova. */
  const notes = (lines) => lines.map((t, i) => (i ? label("note" + i, NX, 66 + i * 22, t) : strong("note0", NX, 66, t)));
  const dots = (text) => (wide(text) ? ["tačka je drugi bajt slova"] : []);
  const HEIGHT = 384;

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako pojavljivanje je početak nekog završetka", height: HEIGHT,
    lead: "Tekst je dugačak i ne menja se, a pitanja je mnogo i uvek su druga: gde se sve ova reč pojavljuje? Slika pokazuje zašto se isti tekst ne isplati čitati iz početka, i u kom redosledu odgovori stoje jedan do drugog.",
    article: [
      ["Šta se traži", `
        <p>Jednom se dobije tekst, a zatim proizvoljno mnogo reči. Za svaku se vraćaju <b>sva</b> mesta na kojima počinje, i ona koja se preklapaju: „ana“ je u reči „ananas“ dvaput. Reč ne mora da bude cela reč jezika, nego bilo koji deo teksta. U polju za reči donja crta ${code("_")} je razmak.</p>
        <p>Takav je posao pretraga po knjizi, po dnevniku servisa od juče, po genomu ili po izvornom kodu: podaci stoje, a pitanja stižu.</p>`],
      ["Zašto uređen spisak reči nije dovoljan", `
        <p>Spisak reči iz teksta, uređen po abecedi, odmah nalazi „ananas“, pa i sve što <b>počinje</b> sa „ana“. To radi i ${page("data_structures/trie", "Trie")}. Ali „nana“ usred reči „banana“ tu ne postoji, jer ništa u spisku ne počinje njome.</p>`],
      ["Ključno zapažanje", `
        <p>Deo teksta koji počinje na mestu i je <b>početak završetka</b> koji kreće od i. Zato pitanje „gde se reč pojavljuje“ znači isto što i „koji završeci počinju tom reči“. Kad se u spisak umesto reči stave svi završeci teksta, pretraga po početku nalazi i ono što je usred reči.</p>
        <p>Završetaka ima koliko i bajtova, a uređeni po rečniku imaju svojstvo koje sve rešava: oni sa istim početkom stoje <b>zajedno</b>. Dovoljno je naći prvog i poslednjeg.</p>`],
      ["Mesta su u bajtovima", `
        <p>Tekst u Rustu je niz bajtova u zapisu UTF-8. Slova engleske abecede imaju jedan bajt, a č, ć, š, ž i đ dva. „Mesto 5“ zato znači peti bajt, a ne peto slovo, i isto takav broj vraća i ${concept("str-find", "<code>str::find</code>")}. Na slici je slovo od dva bajta dvostruko šire, a u spisku završetaka tačka stoji umesto njegovog drugog bajta.</p>`],
    ],
    frames(input) {
      const { text, words } = input, b = toBytes(text), n = b.length, w = toBytes(words[0]), at = places(b, w), order = sortTails(b), plain = b.map((_, i) => i), f = [], q = quote(words[0]), answer = answerOf(solve(input));
      f.push({ kind: "text", look: () => "idle", top: "tekst se ne menja", right: `bajtova: ${n}`, say: `Tekst ima ${n} bajtova.${wide(text) ? " Naša slova zauzimaju po dva, pa brojevi ispod njih preskaču." : " Ovde je svako slovo jedan bajt."} Broj ispod slova je njegovo mesto.` });
      f.push({ kind: "text", look: inHits(at, w.length), top: `gde je sve ${q}?`, right: `pojavljivanja: ${at.length}`, say: `${q} počinje na mestima: ${list(at)}.${at.some((x, i) => i && x < at[i - 1] + w.length) ? " Neka pojavljivanja se preklapaju, i sva se broje." : ""} Da se to utvrdi bez pripreme, pročita se ceo tekst. Za sledeću reč opet ceo.` });
      f.push({ kind: "bars", upto: 1, top: "tekst od milion bajtova, 1.000 različitih reči", say: "Na milion bajtova i hiljadu reči to je milijarda pregledanih mesta, a tekst je sve vreme isti. Ono što se o njemu jednom sazna, vredelo bi zapamtiti." });
      f.push({ kind: "tails", order: plain, word: w, top: `koji završeci počinju sa ${q}?`, right: "po mestu u tekstu", say: `Isto pitanje, drugačije postavljeno. Svaki red je završetak teksta: sve od nekog mesta do kraja. Reč se pojavljuje na nekom mestu tačno kad je završetak od tog mesta <b>ima na svom početku</b>. ${at.length > 1 ? "Takvi su istaknuti, i razbacani su po spisku." : at.length ? "Takav je istaknut, i samo jedan." : "Ovde takvog nema."}` });
      f.push({ kind: "tails", order, word: w, top: "isti završeci, uređeni kao u rečniku", right: "po rečniku", say: `Isti završeci, samo drugim redom. ${at.length > 1 ? `Svi koji počinju sa ${q} sada stoje <b>jedan do drugog</b>` : `Oni sa istim početkom sada stoje jedan do drugog`}, jer rečnik prvo poredi početna slova. Za to nije bilo potrebno znati koja će se reč tražiti.` });
      if (words.length > 1) { const w2 = toBytes(words[1]), at2 = places(b, w2); f.push({ kind: "tails", order, word: w2, top: `u istom redosledu: ${quote(words[1])}`, right: `pojavljivanja: ${at2.length}`, say: `Sledeća reč, ${quote(words[1])}, isti spisak. ${at2.length > 1 ? "Opet su svi pogoci zajedno." : at2.length ? "Pogodak je jedan." : "Pogodaka nema, a dovoljno je pogledati mesto na kom bi stajali."} Jedan redosled služi za sve reči.` }); }
      f.push({ kind: "bars", upto: 2, answer, top: "tekst od milion bajtova, 1.000 različitih reči", say: `U uređenom spisku od milion završetaka granica se nađe za oko 20 polovljenja, a treba ih dve po reči. Ostaje pitanje koliko košta da se spisak napravi. Za unos iznad odgovor je: ${answer}.` });
      return f;
    },
    draw(f, { text }) {
      if (f.kind === "text") return [...top(f.top, f.right), ...drawText(text, 130, f.look)];
      if (f.kind === "bars") return [...top(f.top, ""), ...[["svaka reč od početka teksta: pregledanih mesta", 520, "1.000.000.000", "compare"], ["uređeni završeci: poređenja, dve granice po reči", 4, "oko 40.000", "found"]].slice(0, f.upto).flatMap(([t, w, v, state], i) => [label("bn" + i, 24, 100 + i * 100, t), mark.cell("b" + i, 24, 112 + i * 100, w, 36, "", { state }), strong("bv" + i, 38 + w, 136 + i * 100, v)])];
      const b = toBytes(text), hit = (at) => starts(b, at, f.word);
      return [...top(f.top, f.right), ...drawTails(text, f.order, { look: (at) => (hit(at) ? "found" : "idle"), head: (at) => (hit(at) ? f.word.length : 0) }), ...notes([`završetaka: ${b.length}`, `istaknutih: ${b.filter((_, at) => hit(at)).length}`, ...dots(text)])];
    },
  };

  // ---------- 1. pretraga bez pripreme ----------
  const scan = {
    id: "find", tab: "1. Bez pripreme", name: "Bez pripreme", file: "scan", title: "str::find iz početka, za svaku reč", height: 270,
    time: "O(n)", space: "O(n)",
    lead: "Funkcija iz biblioteke nađe prvo pojavljivanje, pa se traži dalje od sledećeg slova. Između dve reči se ne pamti ništa.",
    pro: "Nema pripreme ni dodatne memorije, a tekst sme i da se menja; za nekoliko pitanja je ukupno najbrže", con: "Svaka reč čita ceo tekst, i kad se u njemu ne pojavljuje",
    article: [
      ["Ideja", `<p>${code("find")} vraća mesto prvog pojavljivanja. Da se nađu sva, pretraga se ponovi od sledećeg slova. Od sledećeg <b>slova</b>, a ne iza cele reči, jer pojavljivanja smeju da se preklapaju. ${code("match_indices")} ide iza cele reči, pa bi u „ananas“ našao samo jedno „ana“.</p>`],
      ["Sledeće slovo nije sledeći bajt", `<p>Isečak ${code("&text[from..]")} mora da počne na granici slova, inače program pada. Zato se od nađenog mesta ide za ${code("first.len_utf8()")}: jedan bajt za „a“, a dva za „š“.</p>`],
      ["Kad je dovoljno", `<ul><li>Pitanja je malo, ili se tekst između njih menja.</li><li>Tekst je kratak. Do hiljadu bajtova je i ovako u pitanju mikrosekunda ili dve.</li><li>Traži se samo prvo pojavljivanje, a ono je obično blizu početka.</li></ul><p>Koliko pitanja treba da bi se priprema isplatila, izračunato je iz merenja u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Zamka: reč koja se stalno ponavlja", `<p>Kad su i tekst i reč sve isto slovo, svako novo traženje kreće jedno slovo dalje i ponovo pročita celu reč, pa je ukupno O(n · m). ${page("algorithms/kmp", "Knuth-Morris-Pratt")} takva mesta nađe u jednom prolazu, a za običan tekst nije potreban.</p>`],
    ],
    frames({ text, words }) {
      const b = toBytes(text), n = b.length, f = [], results = []; let looked = 0;
      const snap = (o) => f.push({ results: [...results], right: `pregledano mesta: ${looked}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["text: text.to_string(),"], say: "Priprema je samo kopija teksta. O njegovom sadržaju se ne zna ništa." });
      words.forEach((word, i) => {
        const w = toBytes(word), at = places(b, w), q = quote(word), step = encode([...word][0]).length; let from = 0;
        if (!i) at.forEach((x, k) => { looked += x - from + 1; from = x + step; snap({ at: x, word, look: inHits(at.slice(0, k + 1), w.length), top: `traži se ${q}`, hl: ["self.text[from..].find(word)", "places.push(at);", "from = at + first.len_utf8();"], say: `${k ? "Dalje" : "Od početka"}: ${q} je na mestu ${x}. Nastavlja se od mesta ${from}, dakle samo jedno slovo dalje${k ? "." : ", da se ne preskoči pojavljivanje koje počinje unutar ovog."}` }); });
        looked += Math.max(0, n - from);
        results.push({ word, at });
        snap({ look: inHits(at, w.length), top: `traži se ${q}`, hl: ["let mut from = 0;", "self.text[from..].find(word)"], say: i ? `${q} opet kreće od mesta 0 i čita ceo tekst. ${at.length ? `Nađena mesta: ${list(at)}.` : "Nema je, a to se zna tek na samom kraju."}` : `${at.length ? "Od tog mesta do kraja je više nema" : `${q} se ne pojavljuje, a to se zna tek na kraju teksta`}. Nađena mesta: ${list(at)}.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno pregledano mesta: ${looked}`, answer: answerOf(results), hl: ["pub fn find_all(&self, word: &str) -> Vec<usize> {"], say: `Reči je bilo ${words.length}, tekst ima ${n} bajtova, a pregledano je mesta: ${looked}. Broj raste sa svakom novom reči.` });
      return f;
    },
    draw(f, { text }) {
      const n = toBytes(text).length;
      return [...top(f.top, f.right), ...drawText(text, 80, f.look), ...(f.at != null ? [mark.cell("w", textX(n) + f.at * CW + 2, 160, toBytes(f.word).length * CW - 4, 34, [...f.word].map(glyph).join(""), { size: 16, state: "active" })] : []), label("res", 8, 250, soFar(f.results))];
    },
  };

  // ---------- 2. indeks trojki ----------
  const triplesOf = (b) => { const m = new Map(); for (let i = 0; i + 3 <= b.length; i++) { const k = b.slice(i, i + 3).join(","); if (!m.has(k)) m.set(k, { at: [], from: i }); m.get(k).at.push(i); } return m; };
  const trigrams = {
    id: "trojke", tab: "2. Indeks trojki", name: "Indeks trojki", file: "trigrams", title: "Za svaka tri bajta, gde se pojavljuju", height: 356,
    time: "O(n)", space: "O(n)",
    lead: "Svaka tri susedna bajta su ključ, a vrednost je spisak mesta. Reč se deli na trojke, uzme se najređa, i proveravaju se samo njena mesta.",
    pro: "Priprema je jedan prolaz bez uređivanja, a nepostojeća reč se često odbije posle nekoliko čitanja iz tabele", con: "Čest deo teksta ima dugačak spisak, a za reč kraću od tri bajta indeks ne pomaže",
    article: [
      ["Ideja", `<p>Ako je reč u tekstu, onda je i svaka njena trojka, i to na odgovarajućem rastojanju. Dovoljno je zato poći od jedne trojke i na svakom njenom mestu proveriti celu reč. Bira se ona sa <b>najkraćim spiskom</b>, jer je tada provera najmanje.</p>`],
      ["Zašto ništa ne propusti", `<p>Svako pojavljivanje reči sadrži izabranu trojku, pa je njegovo mesto sigurno u spisku. Obrnuto ne važi: trojka se javlja i u drugim rečima, i zato se svako mesto proveri do kraja sa ${code("starts_with")}.</p>`],
      ["Trojka usred reči", `<p>Ako je izabrana trojka na mestu ${code("skip")} unutar reči, reč počinje toliko ranije. ${code("checked_sub")} odbaci mesta na samom početku teksta, gde bi početak ispao negativan.</p>`],
      ["Zašto baš tri", `<p>Sa dva bajta ključeva je malo, pa su spiskovi dugački. Sa pet su kratki, ali indeks ne može da odgovori za reči kraće od pet. Tri je uobičajena sredina: isti izbor pravi i ${code("pg_trgm")} u PostgreSQL-u, a njegova dokumentacija upozorava na isti slučaj: obrazac iz kog ne može da se izvuče nijedna trojka čita ceo indeks.</p>`],
      ["Memorija", `<p>Svako mesto u tekstu upiše se jednom, kao broj od 4 bajta, isto kao u sufiksnom nizu. Na to ide tabela, i prazna mesta na kraju svakog ${code("Vec")}-a koji je rastao.</p>`],
      ["Zamka: naša slova", `<p>Trojke su ovde od tri <b>bajta</b>, pa „šum“ ima četiri i daje dve trojke, a „še“ tačno jednu. Neke trojke počinju usred slova. To ne smeta, jer se i tekst i reč seku na isti način. Reč „š“ ima dva bajta, pa za nju indeks ne važi.</p>`],
    ],
    frames({ text, words }) {
      const b = toBytes(text), g = glyphs(text), all = triplesOf(b), keys = [...all.keys()], f = [], results = []; let checked = 0;
      const name = (k) => { const { from } = all.get(k); return triple(g, from); };
      const snap = (o) => f.push({ results: [...results], right: `provera cele reči: ${checked}`, look: () => "idle", box: () => "idle", upto: keys.length, ...o });
      const first = all.get(keys[0]);
      snap({ upto: 1, look: (at) => (at < 3 ? "active" : "idle"), box: () => "active", top: "priprema: prozor od tri bajta", hl: ["text.windows(3).enumerate()", "places.entry(triple).or_default().push(at as u32);"], say: `Kroz tekst klizi prozor od tri bajta. Prvi je „${name(keys[0])}“ na mestu 0. Kad se ista trojka pojavi ponovo, njeno mesto se dopiše u isti spisak${first.at.length > 1 ? `, ovde ukupno: ${list(first.at)}` : ""}.` });
      snap({ top: "gotov indeks", right: `različitih trojki: ${keys.length}`, hl: ["places.entry(triple).or_default().push(at as u32);"], say: `Posle jednog prolaza indeks je gotov. Različitih trojki je ${keys.length}, a mesta ukupno ${b.length - 2}, po jedno za svaki prozor. Ništa nije uređivano.` });
      for (const word of words) {
        const w = toBytes(word), q = quote(word), at = places(b, w), cap = `traži se ${q}`;
        if (w.length < 3) { checked += b.length; results.push({ word, at }); snap({ look: inHits(at, w.length), box: () => "dim", top: cap, hl: ["return self.scan(word);"], say: `${q} ima bajtova: ${w.length}. Od nje se trojka ne može napraviti, pa indeks ne pomaže i proverava se svako mesto u tekstu, njih ${b.length}. Nađeno: ${list(at)}.` }); continue; }
        const mine = [...triplesOf(w).entries()].flatMap(([k, v]) => v.at.map((skip) => ({ k, skip }))).sort((x, y) => x.skip - y.skip), gone = mine.find((t) => !all.has(t.k)), wg = glyphs(word);
        if (gone) { results.push({ word, at }); const known = mine.filter((t) => all.has(t.k) && t.skip < gone.skip).map((t) => t.k); snap({ box: (k) => (known.includes(k) ? "seen" : "dim"), top: cap, hl: ["let Some(places) = self.places.get(triple) else {"], say: `Trojke „${triple(wg, gone.skip)}“ iz reči ${q} nema u indeksu. Zato nema ni reči, i to se zna <b>bez ijednog pogleda na tekst</b>.` }); continue; }
        const best = mine.reduce((x, y) => (all.get(y.k).at.length < all.get(x.k).at.length ? y : x)), spots = all.get(best.k).at, used = new Set(mine.map((t) => t.k));
        snap({ box: (k) => (k === best.k ? "active" : used.has(k) ? "seen" : "dim"), top: cap, hl: ["if skip == 0 || places.len() < rarest.1.len() {"], say: `Trojki u reči ${q} ima ${mine.length}: ${mine.map((t) => `„${triple(wg, t.skip)}“ (mesta: ${all.get(t.k).at.length})`).join(", ")}. ${mine.length === 1 ? "Uzima se ta jedina" : mine.every((t) => all.get(t.k).at.length === spots.length) ? "Sve su jednako česte, pa ostaje prva" : "Uzima se ona sa najmanje mesta"}, „${name(best.k)}“.` });
        checked += spots.filter((x) => x >= best.skip).length; results.push({ word, at });
        const miss = spots.length - at.length;
        snap({ box: (k) => (k === best.k ? "active" : "dim"), look: (x) => (at.includes(x) ? "found" : at.some((s) => x > s && x < s + w.length) ? "seen" : spots.some((s) => s - best.skip === x) ? "compare" : "idle"), top: cap, hl: [".filter_map(|&at| (at as usize).checked_sub(skip))"], say: `${best.skip ? `Trojka je na mestu ${best.skip} unutar reči, pa se od svakog njenog mesta ide ${best.skip} unazad. ` : ""}Na svakom od tih mesta (ukupno ${spots.length}) proveri se cela reč. Nađeno: ${list(at)}.${miss ? ` Uzalud: ${miss}.` : ""}` });
      }
      snap({ look: () => "seen", top: "kraj", right: `ukupno provera cele reči: ${checked}`, answer: answerOf(results), hl: ["pub fn find_all(&self, word: &str) -> Vec<usize> {"], say: `Ukupno provera cele reči: ${checked}. Koliko ih bude, zavisi od teksta: za retku trojku nekoliko, a za čestu onoliko koliko se puta javlja.` });
      return f;
    },
    draw(f, { text }) {
      const b = toBytes(text), g = glyphs(text), all = triplesOf(b);
      const boxes = [...all.entries()].slice(0, f.upto).map(([k, { at, from }], i) => mark.cell(`g${i}`, 8 + (i % 3) * 250, 112 + Math.floor(i / 3) * 38, 240, 30, `${triple(g, from)}: ${at.length > 8 ? `${at.slice(0, 6).join(" ")} … (${at.length})` : at.join(" ")}`, { size: 14, state: f.box(k) }));
      return [...top(f.top, f.right), ...drawText(text, 36, f.look, 30), ...boxes, ...(wide(text) ? [label("half", 8, 320, "½ je polovina slova od dva bajta, tamo gde ga prozor preseče", { size: 13 })] : []), label("res", 8, 344, soFar(f.results))];
    },
  };

  // ---------- 3. završeci, obično sortiranje ----------
  /** Granica polovljenjem: koraci { lo, hi, mid, yes }. */
  const halve = (n, test, from = 0) => { const steps = []; let lo = from, hi = n; while (lo < hi) { const mid = (lo + hi) >> 1, yes = test(mid); steps.push({ lo, hi, mid, yes }); if (yes) lo = mid + 1; else hi = mid; } return { at: lo, steps }; };
  const bounds = (b, order, w) => { const first = halve(order.length, (k) => before(b, order[k], w)), last = halve(order.length, (k) => starts(b, order[k], w), first.at); return { first, last }; };
  const drawList = (f, { text }) => [...top(f.top, f.right), ...drawTails(text, f.order, { look: f.look, head: f.head, side: f.side, titles: f.titles, right: f.common }), ...notes([...(f.lines ?? [`završetaka: ${toBytes(text).length}`]), ...dots(text)]), label("res", 8, 376, soFar(f.results), { size: 13 })];
  /** Kadar za celu reč odjednom, zajednički za dve poslednje scene. */
  const wholeWord = (b, order, word, results) => {
    const w = toBytes(word), { first, last } = bounds(b, order, w), found = order.slice(first.at, last.at), at = [...found].sort((x, y) => x - y), q = quote(word), compared = first.steps.length + last.steps.length;
    results.push({ word, at });
    return { compared, found, w, frame: { order, look: (_, k) => (k >= first.at && k < last.at ? "found" : "idle"), head: (x) => (found.includes(x) ? w.length : 0), lines: [`granice: ${first.at} i ${last.at}`, `u nizu: ${short(found)}`, `po mestu: ${short(at)}`, `poređenja: ${compared}`], top: `traži se ${q}`, say: found.length ? `${q}: prva granica je ${first.at}, druga ${last.at}, a između njih je baš ono što se traži. Mesta reči: ${list(at)}.` : `${q}: obe granice su ${first.at}, dakle između nema nikoga. Reč se ne pojavljuje, a tekst nije pročitan ceo.` } };
  };
  const sorted = {
    id: "sortiranje", tab: "3. Obično sortiranje", name: "Obično sortiranje", file: "sorted", title: "Završeci uređeni funkcijom iz biblioteke", height: HEIGHT,
    time: "O(m · log n)", space: "O(n)",
    lead: "Niz počinje kao 0, 1, 2 i tako do kraja, i jednom se uredi po tekstu koji od tog mesta sledi. Pitanja su zatim polovljenje.",
    pro: "Ceo postupak je jedan poziv sortiranja, bez pomoćnih nizova i bez ijednog trika", con: "Kad se dugački delovi teksta ponavljaju, svako poređenje čita sve do razlike, pa priprema raste kao O(n²) i gore",
    article: [
      ["Ideja", `<p>Završetak se ne kopira: dovoljan je njegov početak, broj od 4 bajta. Uređuju se ti brojevi, a poredi se tekst na koji pokazuju. Isečci bajtova se u Rustu već porede kao u rečniku, pa je ${code("&text[at as usize..]")} ceo ključ.</p>`],
      ["Dve granice", `<p>Prva granica je prvi završetak koji nije ispred reči. Od nje nadalje, svi koji počinju tom reči stoje zajedno, pa drugu granicu nalazi još jedno ${concept("partition-point", "<code>partition_point</code>")}, sa uslovom ${code("starts_with")}. Svako poređenje pročita najviše m bajtova, koliko reč ima, pa je pitanje O(m · log n).</p>`],
      ["Zašto se nađena mesta još jednom uređuju", `<p>U nizu stoje po rečniku, na primer 11, 1, 9, 3, a čitaocu trebaju po mestu u tekstu. Za reč sa k pojavljivanja to je O(k · log k). Kad je dovoljan samo <b>broj</b> pojavljivanja, to otpada: broj je razlika dve granice.</p>`],
      ["Zamka: skriveni posao u poređenju", `<p>Sortiranje napravi oko n · log n poređenja, ali poređenje nije jedan korak. Dva završetka koja se slažu u prvih L bajtova čitaju se L + 1 bajt. U običnom tekstu je L mali. U tekstu od samih istih slova, u kopiji istog dokumenta zalepljenoj dvaput ili u praznim delovima datoteke, L je srazmeran dužini teksta.</p>`],
      ["Redosled nije abecedni", `<p>Poredi se po bajtovima, pa je „č“ iza „z“. Za pretragu to nije važno: bitno je samo da su isti počeci zajedno i da se reč poredi na isti način. Za ispis čitaocu ovaj redosled nije dobar.</p>`],
    ],
    frames({ text, words }) {
      const b = toBytes(text), n = b.length, order = sortTails(b), f = [], results = []; let compared = 0;
      const snap = (o) => f.push({ order, results: [...results], right: `poređenja pri traženju: ${compared}`, ...o });
      snap({ order: b.map((_, i) => i), right: "priprema", top: "svi završeci, po mestu", hl: ["(0..len).collect()"], say: `Niz brojeva od 0 do ${n - 1}. Svaki stoji umesto završetka koji tu počinje; sam tekst se ne kopira nijednom.` });
      snap({ right: "priprema", top: "uređeni kao u rečniku", hl: ["order.sort_unstable_by_key(|&at| &text[at as usize..]);"], say: "Jedan poziv sortiranja. Kraći završetak je ispred dužeg koji njime počinje, isto kao u rečniku." });
      const pairs = order.slice(1).map((at, i) => ({ k: i + 1, at, prev: order[i], len: common(b, at, order[i]) })), top1 = pairs.reduce((x, y) => (y.len > x.len ? y : x));
      snap({ right: "priprema", look: (_, k) => (k === top1.k || k === top1.k - 1 ? "compare" : "idle"), head: (at) => (at === top1.at || at === top1.prev ? top1.len : 0), lines: ["cena jednog poređenja", `isti početak: ${top1.len} od ${n} bajtova`, "razlika se vidi tek iza njega"], top: "šta poređenje mora da pročita", hl: ["order.sort_unstable_by_key(|&at| &text[at as usize..]);"], say: `Najsličniji susedi počinju na mestima ${top1.prev} i ${top1.at}, a zajednički početak im ima bajtova: ${top1.len}. Poređenje mora sve to da pročita. Ovde je to sitnica, ali kod teksta od istih slova je zajednički početak dugačak skoro kao ceo tekst.` });
      words.forEach((word, i) => {
        if (i) { const r = wholeWord(b, order, word, results); compared += r.compared; return snap({ ...r.frame, hl: ["partition_point(|at| tail(at) < word)", "partition_point(|at| tail(at).starts_with(word))"] }); }
        const w = toBytes(word), q = quote(word), { first } = bounds(b, order, w);
        first.steps.forEach((s, k) => { compared++; snap({ look: (_, x) => (x === s.mid ? "compare" : x >= s.lo && x < s.hi ? "idle" : "dim"), lines: [`prva granica za ${q}`, `moguće: od ${s.lo} do ${s.hi}`], top: `traži se ${q}`, hl: ["partition_point(|at| tail(at) < word)"], say: `Srednji je završetak sa mesta ${order[s.mid]}. ${s.yes ? `On je ispred ${q}, pa i svi iznad njega otpadaju.` : `On nije ispred ${q}, pa je granica tu ili iznad.`}${k ? "" : " Poredi se samo onoliko prvih bajtova koliko reč ima."}` }); });
        const r = wholeWord(b, order, word, results); compared += r.compared - first.steps.length;
        snap({ ...r.frame, hl: ["partition_point(|at| tail(at).starts_with(word))", "places.sort_unstable();"], say: `${r.frame.say} Druga granica je nađena na isti način, sa uslovom „počinje tom reči“.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno poređenja: ${compared}`, answer: answerOf(results), lines: ["pitanja su gotova", `reči: ${words.length}`], hl: ["pub fn find_all(&self, word: &str) -> Vec<usize> {"], say: `Poređenja pri traženju: ${compared}. Za dvostruko duži tekst svaka granica traži samo jedno više. Cena je prešla u pripremu.` });
      return f;
    },
    draw: drawList,
  };

  // ---------- 4. udvostručavanje ----------
  /** Isti postupak kao u Rustu; `seen` dobija stanje posle svakog koraka. */
  function doubling(b, seen) {
    const n = b.length; let order = b.map((_, i) => i).sort((x, y) => b[x] - b[y] || x - y), rank = [], len = 1;
    const number = (key) => { let start = 0, groups = 0; const next = []; order.forEach((at, k) => { if (!k || key(at) !== key(order[k - 1])) { start = k; groups++; } next[at] = start; }); rank = next; return groups; };
    let groups = number((at) => b[at]); seen("letter", { order: [...order], rank: [...rank], len, groups });
    while (groups < n) {
      const l = len, old = [...rank], second = (at) => (at + l < n ? old[at + l] : null); seen("pairs", { order: [...order], rank: old, len, second, groups });
      const by = [...Array.from({ length: l }, (_, i) => n - l + i), ...order.filter((at) => at >= l).map((at) => at - l)], free = b.map((_, i) => i), next = [];
      for (const at of by) next[free[old[at]]++] = at;
      order = next; groups = number((at) => `${old[at]},${second(at)}`); len *= 2; seen("sorted", { order: [...order], rank: [...rank], len, groups });
    }
    return order;
  }
  /** Najduže ponavljanje, celim slovima, kao u Rustu. */
  function longest(b, order) {
    const cont = (at) => at < b.length && (b[at] & 0xc0) === 0x80, place = []; order.forEach((at, k) => (place[at] = k)); let best = { len: 0 };
    b.forEach((_, at) => { if (!place[at] || cont(at)) return; const other = order[place[at] - 1]; let end = at + common(b, at, other); while (cont(end)) end--; if (end - at > best.len) best = { len: end - at, at, other }; });
    return best;
  }
  const array = {
    id: "udvostrucavanje", tab: "4. Suffix array", name: "Suffix array", file: "suffix_array", title: "Uređeno po 1, 2, 4, pa 8 bajtova, a tekst se čita samo jednom", height: HEIGHT, best: true,
    time: "O(m · log n)", space: "O(n)",
    lead: "Isti niz, napravljen drugačije. Kad je poznat redosled po prvih k bajtova, redosled po 2k se dobija iz njega samog, a u tekst se više ne gleda.",
    pro: "Priprema je O(n log n) za svaki tekst, i za onaj od samih istih slova; iz istog niza se dobija i najduže ponavljanje", con: "Tekst ne sme da se menja, niz je četiri puta veći od teksta, a za nekoliko pitanja priprema se ne isplati",
    article: [
      ["Ideja", `
        <p>Prvo se završeci urede samo po prvom bajtu, i svaki dobije broj svoje grupe. Prvih 2k bajtova završetka sa mesta i su njegovih prvih k, i prvih k <b>završetka sa mesta i + k</b>. A taj je već dobio svoj broj. Zato se umesto slova porede dva broja, ma koliko k bilo veliko. Ista zamisao je u pojmu ${concept("udvostrucavanje", "udvostručavanje")}.</p>`],
      ["Zašto ne treba ni sortiranje", `
        <p>Završeci uređeni po <b>drugom</b> broju već postoje: to je prethodni redosled, u kome se svaki početak pomeri za k ulevo. Oni koji drugu polovinu nemaju idu prvi. Kad se tim redom raspodele u svoje grupe, u svakoj su odmah i po drugom broju uređeni. To je jedan korak ${concept("radiks-sortiranje", "radiks sortiranja")}, O(n).</p>
        <p>Broj grupe je ujedno mesto njenog prvog člana u nizu, pa nije potrebno ni prebrojavanje.</p>`],
      ["Koliko krugova", `
        <p>Posle svakog kruga se poredi dvostruko duži početak, pa krugova ima najviše oko log₂ n, i staje se čim su svi različiti. Najduže ponavljanje u tekstu određuje kada. Tekst od samih istih slova traži sve krugove, a svaki je i dalje O(n), pa je ukupno O(n log n).</p>`],
      ["Najduže ponavljanje", `
        <p>Deo koji se javlja dvaput je zajednički početak dva završetka, a dva najsličnija uvek stoje jedan do drugog. Dovoljno je zato proveriti susede. Dužina zajedničkog početka sa prethodnim u nizu zove se LCP (<i>longest common prefix</i>).</p>
        <p>${code("longest_repeat")} ih računa redom po mestu u tekstu, i svaki put kreće od prethodne dužine umanjene za jedan, pa je ukupno O(n). Zašto to sme, na slici je u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `
        <p>${code("number_groups")} prima zatvorenje koje kaže po čemu su dva završetka jednaka: u prvom krugu po slovu, a posle po paru brojeva. ${code("old.get(at + len).map_or(0, |r| r + 1)")} daje nulu kad druge polovine nema, a sve ostale pomeri za jedan, da se nula ne pomeša sa grupom 0.</p>
        <p>Tokom pravljenja u svakom trenutku žive četiri niza od po n brojeva, dakle oko 16 bajtova po bajtu teksta. Posle ostaje samo jedan, 4 bajta po bajtu.</p>`],
      ["Zamke", `
        <ul><li><b>Granica slova.</b> Dva teksta mogu da se slažu do sredine slova: „č“ i „ć“ imaju isti prvi bajt. Zato se najduže ponavljanje skrati do poslednjeg celog slova, i gledaju se samo počeci slova. Traženju to ne treba, o tome je figura u tabu „Dublje“.</li>
        <li><b>Veličina.</b> Mesta su ${code("u32")}, pa tekst sme da ima do 4 GB. Veći traži ${code("usize")}, i dvaput više memorije.</li>
        <li><b>Izmena teksta.</b> Jedno ubačeno slovo pomeri sva mesta iza sebe i može da promeni redosled. Niz se tada pravi iznova.</li></ul>`],
    ],
    frames({ text, words }) {
      const b = toBytes(text), n = b.length, f = [], results = []; let compared = 0, round = 0;
      const snap = (o) => f.push({ results: [...results], right: "", ...o });
      const many = (k) => `${k} ${k < 5 ? "bajta" : "bajtova"}`;
      const T3 = ["mesto", "početak", "grupa", "završetak", ""];
      const order = doubling(b, (kind, d) => {
        const size = (at) => d.order.filter((x) => d.rank[x] === d.rank[at]).length, cnt = `različitih: ${d.groups} od ${n}`;
        if (kind === "letter") return snap({ order: d.order, right: cnt, titles: T3, side: (at) => String(d.rank[at]), look: (at) => (size(at) > 1 ? "compare" : "idle"), head: () => 1, lines: ["uređeno po 1 bajtu", "narandžasti dele grupu"], top: "prvi krug: samo prvo slovo", hl: ["order.sort_by_key(|&at| text[at as usize]);"], say: `Prvi krug gleda samo prvi bajt. Svako dobija broj grupe: mesto na kom ona počinje. Ko deli prvo slovo, deli i broj, i između njih se još ne zna redosled.` });
        if (kind === "pairs") {
          const ex = d.order.find((at) => size(at) > 1 && at + d.len < n) ?? d.order.find((at) => size(at) > 1);
          return snap({ order: d.order, right: cnt, titles: ["mesto", "početak", "par", "završetak", ""], side: (at) => `${d.rank[at]}, ${d.second(at) ?? "–"}`, look: (at) => (at === ex ? "active" : size(at) > 1 ? "compare" : "idle"), lines: [`svakom i grupa sa mesta + ${d.len}`, "crta: iza nema ničega"], top: `šta sledi iza početka, bajtova: ${d.len}`, hl: ["(old[at], old.get(at + len).map_or(0, |r| r + 1))"], say: `Šta stoji iza ${d.len === 1 ? "prvog bajta" : `početka od ${many(d.len)}`}? Za završetak sa mesta ${ex} je to završetak sa mesta ${ex} + ${d.len}${ex + d.len < n ? ` = ${ex + d.len}, a njegova grupa je već poznata: ${d.second(ex)}. Par je zato ${d.rank[ex]}, ${d.second(ex)}` : ", a tamo teksta više nema, pa stoji crta"}. ${round ? "Tekst se opet ne čita." : "U tekst se više ne gleda: dva broja zamenjuju slova."}` });
        }
        round++; const same = n - d.order.filter((at) => size(at) === 1).length;
        snap({ order: d.order, right: cnt, titles: T3, side: (at) => String(d.rank[at]), look: (at) => (size(at) > 1 ? "compare" : "idle"), head: () => d.len, lines: [`uređeno po početku od ${many(d.len)}`, same ? `još dele grupu: ${same}` : "svi su različiti"], top: `krug ${round + 1}: početak od ${many(d.len)}`, hl: ["next[*place as usize] = at;", "len *= 2;"], say: `Raspodela po parovima, i završeci su uređeni po početku od ${many(d.len)}. ${same ? `Grupu još deli sa nekim završetaka: ${same}, pa ide još jedan krug, sa dvostruko dužim početkom.` : "Svaka grupa ima po jednog člana, pa je redosled konačan i nema potrebe ići dalje."}` });
      });
      const best = longest(b, order), lcp = (k) => (k ? common(b, order[k], order[k - 1]) : 0), g = glyphs(text);
      snap({ order, titles: ["mesto", "početak", "", "završetak", "isto"], look: (at) => (best.len && (at === best.at || at === best.other) ? "found" : "idle"), head: (at) => (best.len && (at === best.at || at === best.other) ? best.len : 0), common: (_, k) => (k ? String(lcp(k)) : "–"), lines: ["najduže ponavljanje", best.len ? `„${g.slice(best.at, best.at + best.len).join("")}“` : "nema ga", "„isto“: bajtova isto kao iznad"], top: "sličan je uvek sused", hl: ["common += 1;", "common = common.saturating_sub(1);"], say: best.len ? `Usput se iz niza čita i ovo: svaki završetak se uporedi sa onim iznad sebe. Najviše se slažu mesta ${best.other} i ${best.at}, pa je najduži deo koji se javlja bar dvaput „${g.slice(best.at, best.at + best.len).join("")}“, bajtova: ${best.len}.` : "Usput se iz niza čita i ovo: svaki završetak se uporedi sa onim iznad sebe. Ovde nijedno celo slovo nije isto, pa se ništa ne ponavlja." });
      for (const word of words) { const r = wholeWord(b, order, word, results); compared += r.compared; snap({ ...r.frame, right: `poređenja: ${compared}`, hl: ["partition_point(|at| tail(at) < word)", "partition_point(|at| tail(at).starts_with(word))"] }); }
      snap({ order, look: () => "seen", top: "kraj", right: `ukupno poređenja: ${compared}`, answer: answerOf(results), lines: ["pitanja su gotova", `krugova pripreme: ${round + 1}`], hl: ["pub fn find_all(&self, word: &str) -> Vec<usize> {"], say: `Krugova pripreme: ${round + 1}, poređenja pri traženju: ${compared}. Traženje je isto kao u prethodnoj sceni, jer je i niz isti. Drugačije je samo to što priprema ne zavisi od toga koliko se tekst ponavlja.` });
      return f;
    },
    draw: drawList,
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj bajtova u tekstu",
    layouts: [["retka", "retka reč"], ["nema", "reč koje nema"], ["cesta", "najčešća reč"], ["pravljenje", "priprema, po bajtu"], ["isti_znak", "priprema, sve isto slovo"]],
    benchNote: "Prva tri rasporeda su nanosekunde <b>po pitanju</b>, a poslednja dva ukupno vreme pripreme podeljeno brojem bajtova. Tekst su izmišljene reči, neke mnogo češće od drugih. Retka reč je isečak od 12 bajtova sa nasumičnog mesta, a reč koje nema je takav isečak kome je poslednje slovo zamenjeno slovom kog u tekstu nema. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Obično sortiranje za tekst od milion istih slova nije mereno, jer predugo traje. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Suffix array",
    verdict(bench, num) {
      const K = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brži` : mine / other >= 1.15 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const rare = row(bench.retka, M), none = row(bench.nema, M), often = row(bench.cesta, M), make = row(bench.pravljenje, M), same = row(bench.isti_znak, K);
      const pays = (who) => Math.ceil(((make[who] - make.scan) * M) / (rare.scan - rare[who]));
      return `<p>Tekst je isti, a pitanja mnogo, pa se priprema plati jednom. Na tekstu od milion bajtova suffix array nađe retku reč za ${t(rare.suffix_array)}. U odnosu na pretragu bez pripreme (${t(rare.scan)}) je ${versus(rare.suffix_array, rare.scan)}, a u odnosu na indeks trojki (${t(rare.trigrams)}) ${versus(rare.suffix_array, rare.trigrams)}.</p>
        <p>Od običnog sortiranja ga ne razlikuju pitanja, jer je niz isti, nego priprema u najgorem slučaju. Na ${num(K)} istih slova sortiranje troši ${t(same.sorted)} po bajtu, a udvostručavanje ${t(same.suffix_array)}. Na običnom tekstu od milion bajtova su ${t(make.sorted)} i ${t(make.suffix_array)} po bajtu${make.sorted < make.suffix_array ? ", dakle tu je obično sortiranje brže. Izbor zato drži samo najgori slučaj: ko zna da mu tekst nema dugačka ponavljanja, može da uzme i kraći kod" : ""}.</p>
        <ul><li><b>Gde gubi, malo pitanja:</b> priprema za milion bajtova traje ${t(make.suffix_array * M)}. Za retke reči se to vrati tek posle oko ${num(pays("suffix_array"))} pitanja, a indeks trojki posle oko ${num(pays("trigrams"))}. Ispod oba broja je ukupno najbrži ${code("str::find")}, a između njih indeks trojki.</li>
        <li><b>Gde gubi, priprema:</b> indeks trojki se pravi za ${t(make.trigrams)} po bajtu. Suffix array je tu ${versus(make.suffix_array, make.trigrams)}.</li>
        <li><b>Gde gubi, reč koje nema:</b> kad joj neka trojka nigde ne postoji, indeks trojki odgovori za ${t(none.trigrams)}, a suffix array za ${t(none.suffix_array)}.</li>
        <li><b>Česta reč:</b> tu indeks trojki proverava dugačak spisak, ili ceo tekst ako je reč kratka: ${t(often.trigrams)} prema ${t(often.suffix_array)}, a bez pripreme je ${t(often.scan)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U prva tri rasporeda linija bez pripreme raste srazmerno sa tekstom, jer se svaki put čita ceo. Dve linije uređenih završetaka se poklapaju: traženje je isti kod nad istim nizom. Razdvajaju se tek u poslednja dva rasporeda, gde se meri priprema.</p>
        <p>Na najčešćoj reči raste i linija suffix array-a. To nije polovljenje, nego sam odgovor: mesta ima srazmerno dužini teksta, i sva treba prepisati i urediti.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>nekoliko pitanja, ili se tekst menja</td><td>${code("str::find")}, ${code("match_indices")}</td></tr>
        <tr><td>jednom kroz tekst, ali mnogo reči odjednom</td><td>automat za više reči (Aho-Corasick)</td></tr>
        <tr><td>tekst stoji, a pitanja su bilo koji delovi</td><td>suffix array</td></tr>
        <tr><td>mnogo dokumenata koji se dodaju i brišu</td><td>indeks trojki; novo mesto se samo dopiše</td></tr>
        <tr><td>traže se cele reči ili njihovi počeci</td><td>indeks reči, ili ${page("data_structures/trie", "Trie")}</td></tr>
        <tr><td>podaci su u bazi</td><td>${code("pg_trgm")} u PostgreSQL-u, za ${code("LIKE '%deo%'")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez pripreme</th><th>indeks trojki</th><th>suffix array</th></tr></thead><tbody>
        <tr><td>samo broj pojavljivanja</td><td>isto</td><td>isto</td><td>razlika dve granice, bez prepisivanja mesta</td></tr>
        <tr><td>dopiši red na kraj teksta</td><td>ništa posebno</td><td>nove trojke na kraj spiskova</td><td>pravljenje iznova</td></tr>
        <tr><td>najduži deo koji se ponavlja</td><td>ne može razumno</td><td>ne može</td><td>najsličniji susedi, O(n)</td></tr>
        <tr><td>velika i mala slova su ista</td><td>oba teksta u mala slova, uz pažnju na mesta</td><td>isto, pri pravljenju</td><td>isto, pri pravljenju</td></tr>
        <tr><td>jedno slovo sme da bude pogrešno</td><td>poređenje na svakom mestu</td><td>reč se podeli na dva dela, i bar jedan mora da bude tačan</td><td>isto: dva dela, pa provera</td></tr></tbody></table>`],
      ["Gde se sreće", `
        <p>Alat ${code("bsdiff")}, koji pravi male zakrpe za izvršne datoteke, uredi završetke stare verzije da bi u njoj brzo našao delove nove. Autor navodi postupak Larssona i Sadakanea, koji je takođe udvostručavanje, i pošteno piše cenu: najmanje 17 puta više memorije od stare datoteke.</p>
        <p><a href="https://www.daemonology.net/bsdiff/">bsdiff</a>, <a href="https://www.postgresql.org/docs/current/pgtrgm.html">pg_trgm</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Pravljenje u O(n).</b> Postupak SA-IS je linearan, ali znatno duži i teži za praćenje. Za veliki tekst se uzima gotova biblioteka. Nije mereno ovde.</li>
        <li><b>Sufiksno stablo.</b> ${page("data_structures/trie", "Zbijeni trie")} svih završetaka: pitanje je O(m), bez log n, ali čvorova je do dvaput više nego bajtova, a svaki je mnogo veći od 4 bajta. Uređen niz daje iste odgovore.</li>
        <li><b>Zbijeni oblici.</b> FM-index čuva tekst i niz zajedno, u manje memorije od samog niza. Potreban je tek kad niz ne staje u memoriju.</li>
        <li><b>Obično sortiranje sa granicom.</b> Završeci se urede samo po prvih, na primer, 32 bajta, jer su reči za pretragu kraće. Dovoljno za pretragu, ali ne i za najduže ponavljanje.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const ANA = "ananas", ANB = toBytes(ANA), RANK1 = [0, 3, 0, 3, 0, 5], BY2 = [5, 1, 3, 0, 2, 4];
  const SAMPLE = "banana i ananas", SB = toBytes(SAMPLE), SO = sortTails(SB), SP = SO.reduce((m, at, k) => ((m[at] = k), m), []);
  const SUM = "šuma", SUMB = toBytes(SUM);
  const figures = {
    "Raspodela bez ijednog poređenja": {
      label: "„ananas“: od redosleda po 1 slovu do redosleda po 2", height: 290,
      frames: () => {
        const say = ["Posle prvog kruga: a je na mestima 0, 2 i 4 (grupa 0), n na 1 i 3 (grupa 3), s na 5 (grupa 5). Grupa je broj mesta na kom počinje njen deo novog niza.",
          "Red kojim se raspodeljuje: završeci po <b>drugom</b> slovu. Završetak 5 drugog slova nema, pa ide prvi. Ostali su stari redosled 0, 2, 4, 1, 3, 5 pomeren za jedan ulevo, bez onog koji bi pao ispred teksta: 1, 3, 0, 2, 4."];
        const f = [{ n: 0, by: false, say: say[0] }, { n: 0, by: true, say: say[1] }];
        BY2.forEach((at, i) => f.push({ n: i + 1, by: true, say: `Završetak ${at} je u grupi ${RANK1[at]}, pa ide na prvo slobodno mesto te grupe.${i === 5 ? " Gotovo: <b>uređeno po dva slova</b>, a nijedan završetak nije poređen sa drugim. Unutar grupe a su 0 i 2 („an“) pre 4 („as“), jer su tim redom i stigli." : i === 3 ? " Grupa a se puni redom kojim njeni članovi stižu, a to je baš redosled po drugom slovu." : ""}` }));
        return f;
      },
      draw(f) {
        const X = 150, C = 92, used = {}, spot = BY2.slice(0, f.n).map((at) => { const g = RANK1[at]; used[g] = (used[g] ?? -1) + 1; return g + used[g]; });
        const name = [..."aaanns"];
        return [label("l1", 8, 52, "po drugom slovu"), ...(f.by ? BY2.map((at, i) => mark.cell("b" + at, X + i * C, 30, C - 10, 34, String(at), { size: 16, state: i === f.n - 1 ? "active" : i < f.n ? "dim" : "idle" })) : [label("wait", X, 52, "još se ne zna")]),
          label("l2", 8, 142, "grupa"), ...name.map((c, i) => mark.cell("g" + i, X + i * C, 120, C - 10, 34, `${c}: ${i < 3 ? 0 : i < 5 ? 3 : 5}`, { size: 14, state: "seen" })),
          label("l3", 8, 212, "nov niz"), ...name.map((_, i) => { const k = spot.indexOf(i), at = BY2[k]; return mark.cell("n" + i, X + i * C, 190, C - 10, 44, k < 0 ? "" : `${at}: ${ANA.slice(at, at + 2)}`, { size: 14, sub: String(i), state: k < 0 ? "ghost" : k === f.n - 1 ? "active" : "found" }); })];
      },
    },
    "Zajednički početak opada najviše za jedan": {
      label: "„banana i ananas“, redom po mestu u tekstu", height: 230,
      frames: () => {
        const f = []; let h = 0;
        for (let at = 0; at < 6; at++) {
          const k = SP[at], other = k ? SO[k - 1] : null, start = h, now = other == null ? 0 : common(SB, at, other);
          f.push({ at, other, start, now, say: other == null ? `Završetak ${at} je prvi u nizu, pa iznad njega nema nikoga.` : `Završetak ${at} se poredi sa susedom iznad, a to je ${other}. ${start ? `Već je poznato da su isti u prvih ${start}, i to se <b>ne čita ponovo</b>. ` : ""}Slaže se ukupno ${now}.${at === 1 ? " Kad se obojici skine prvo slovo, preostali delovi se i dalje slažu u jednom manje." : at === 2 ? " Zašto sme: od suseda iznad 1 bez prvog slova nastao je završetak koji je ispred 2 i slaže se sa njim toliko. Neposredni sused može da bude samo još sličniji." : at === 5 ? " Dužina raste za po jedan uz svako pročitano slovo, a opada najviše za jedan po završetku. Zato je pročitanih ukupno najviše oko 2n." : ""}` });
          h = Math.max(0, now - 1);
        }
        return f;
      },
      draw(f) {
        const line = (key, y, at) => [label("l" + key, 8, y + 23, at == null ? "nema" : `od ${at}`), ...glyphs(SAMPLE).slice(at ?? 99).slice(0, 14).map((c, i) => mark.cell(key + i, 90 + i * 46, y, 40, 34, c, { size: 16, state: i < f.start ? "seen" : i < f.now ? "found" : i === f.now ? "compare" : "dim" }))];
        return [strong("t", 8, 22, `slaže se: ${f.now}, od toga već poznato: ${f.start}`), ...line("a", 50, f.at), ...line("b", 110, f.other), label("leg", 8, 200, "sivo: ne čita se ponovo; zeleno: sada pročitano i isto; narandžasto: prva razlika")];
      },
    },
    "Slovo š u nizu bajtova": {
      label: "„šuma“ ima četiri slova i pet bajtova", height: 220,
      frames: () => [
        { hot: [], say: "Slovo š je zapisano kao C5 A1, a ostala slova imaju po jedan bajt. Mesto slova u je zato 2, a ne 1." },
        { hot: [1], bad: true, say: "Završetaka ima pet, po jedan za svaki bajt. Onaj sa mesta 1 počinje <b>usred slova</b>. Kao tekst nije ispravan, pa kod radi sa bajtovima, a ne sa <code>&amp;str</code>." },
        { hot: [2], say: "Da li može da se nađe reč na pogrešnom mestu? Ne. Prvi bajt slova nikad ne počinje bitovima 10, a svaki sledeći uvek. Reč počinje prvim bajtom slova, pa se sa završetkom koji kreće usred slova razlikuje <b>već u prvom bajtu</b>." },
      ],
      draw: (f) => [...["š", "u", "m", "a"].map((c, i) => { const at = i ? i + 1 : 0, w = i ? 1 : 2; return mark.cell("c" + i, 130 + at * 100, 30, w * 100 - 8, 40, c, { size: 18, state: f.hot.includes(at) ? "active" : "idle" }); }),
        ...SUMB.map((x, i) => mark.cell("x" + i, 130 + i * 100, 90, 92, 36, x.toString(16).toUpperCase(), { size: 16, sub: String(i), state: f.hot.includes(i) ? (f.bad ? "compare" : "active") : "idle" })),
        ...SUMB.map((x, i) => mark.cell("y" + i, 130 + i * 100, 168, 92, 30, x.toString(2).padStart(8, "0"), { size: 13, state: x >> 6 === 2 ? "compare" : "seen" })), label("l1", 8, 55, "slova"), label("l2", 8, 113, "bajtovi"), label("l3", 8, 188, "bitovi")],
    },
  };
  const deep = {
    title: "Redosled koji sam sebe produžava", figures,
    article: [
      ["Čemu služi", `
        <p>Za pretragu po proizvoljnom delu teksta koji se ne menja, i za pitanja o ponavljanju: koji je najduži prepisan pasus, gde se u dve verzije datoteke nalazi isti deo, koliko različitih delova tekst ima. Poslednje se čita odmah: broj svih delova, manje zbir zajedničkih početaka suseda.</p>`],
      ["Raspodela bez ijednog poređenja", `
        <p>Krug udvostručavanja izgleda kao sortiranje parova, a to bi bilo O(n log n) po krugu. Slika pokazuje zašto je dovoljno O(n): redosled po drugom delu para je već poznat, a prvi deo para je sam po sebi mesto u nizu.</p>`],
      ["Zajednički početak opada najviše za jedan", `
        <p>Postupak su objavili Kasai i saradnici 2001. godine. Bez njega bi se za svaki par suseda čitalo od početka, pa bi tekst od istih slova opet bio O(n²). Ovde se dužina prenosi sa završetka na sledeći <b>u tekstu</b>, a ne na sledeći u nizu.</p>`],
      ["Slovo š u nizu bajtova", `
        <p>Zahvaljujući ovom svojstvu zapisa UTF-8, pretraga po bajtovima je tačna i za tekst sa našim slovima, bez ijedne posebne provere. Granicu slova treba proveriti tek kad se vraća <b>deo teksta</b>, kao u ${code("longest_repeat")}. Test uz kod to proverava i na slovima od tri i četiri bajta.</p>
        <p>Jedno UTF-8 ne rešava: isto slovo može da bude zapisano i kao „s“ i poseban znak za kvačicu. Takva dva zapisa izgledaju isto, a bajtovi su im različiti, pa se jedan ne nalazi kad se traži drugi.</p>`],
      ["Analogija", `
        <p>Registar pojmova na kraju knjige, ali takav da u njemu nisu samo izabrani pojmovi, nego <b>svako mesto</b> u tekstu, sa svime što iza njega sledi. Čitalac otvori slovo, nađe prvi red koji počinje traženim rečima, i čita dok redovi tako počinju. Pored svakog piše strana.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page("algorithms/kmp", "Knuth-Morris-Pratt")}</b>: priprema se <b>reč</b>, pa se tekst čita jednom. Ovde se priprema tekst, pa se reč nađe bez čitanja teksta.</li>
        <li><a href="../../algorithms/rabin_karp/index.html"><b>Rabin-Karp</b></a>: mnogo reči iste dužine odjednom, bez pripreme teksta, preko heša prozora.</li>
        <li><b>${page("data_structures/trie", "Trie")}</b>: pitanje o početku reči. Suffix array je isto pitanje, postavljeno svim završecima.</li>
        <li><b>${page("algorithms/binary_search", "Binary search")}</b>: dve granice u uređenom nizu, isti postupak kao za opseg brojeva.</li>
        <li>Suffix array su opisali Udi Manber i Gene Myers, kao štedljiviju zamenu za sufiksno stablo, i njihov postupak pravljenja je takođe udvostručavanje.</li>
        <li><a href="../sparse_table/index.html"><b>Sparse table</b></a>: najmanji u opsegu LCP niza daje zajednički početak dva završetka.</li></ul>`],
    ],
  };

  const MAX = 16;
  LC.start({
    title: "Suffix array", group: "Strings", home: "data_structures/index.html", strict: true,
    summary: "Isti dugačak tekst, a mnogo različitih reči: svi završeci uređeni kao u rečniku, pa se svako pojavljivanje nalazi polovljenjem. Niz se pravi udvostručavanjem, O(n log n).",
    input: {
      fields: [{ id: "text", label: "tekst", size: 20 }, { id: "words", label: "reči", size: 20 }],
      presets: [
        { label: "Preklopljena pojavljivanja", values: { text: "banana i ananas", words: "ana anas as" } },
        { label: "Slova od dva bajta", values: { text: "šuma i šumar", words: "šum u a_i" } },
        { label: "Sve isto slovo", values: { text: "aaaaaaaaaa", words: "aaaa aaaaaaaaab" } },
        { label: "Reči kojih nema", values: { text: "na vrh brda vrba", words: "vrb brv zmaj" } },
        { label: "Slaganje do sredine slova", values: { text: "mač i mać", words: "ma ć mač" } },
      ],
      parse(v) {
        const text = v.text.replace(/\s+/g, " ").trim().toLowerCase(), words = v.words.trim().toLowerCase().split(/[\s,]+/).filter(Boolean).map((w) => w.replaceAll("_", " "));
        if (!LETTERS.test(text)) throw new Error("Tekst sme da ima samo mala slova (a–z, č, ć, š, ž, đ) i razmake.");
        const n = toBytes(text).length;
        if (n < 3 || n > MAX) throw new Error(`Za prikaz tekst treba da ima od 3 do ${MAX} bajtova; naša slova imaju po dva. Sada: ${n}.`);
        if (words.length < 1 || words.length > 4) throw new Error("Za prikaz treba od jedne do četiri reči.");
        for (const w of words) { if (!LETTERS.test(w)) throw new Error(`„${w}“: reč sme da ima samo mala slova, i _ umesto razmaka.`); if (toBytes(w).length > 10) throw new Error(`„${w}“ je duža od 10 bajtova, pa ne staje u prikaz.`); }
        return { text, words };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), letters = [["a"], ["a", "b"], ["a", "n", "s", " "], ["š", "č", "ć", "u"], [..."abcdefgh"]][int(5)];
        let text = "", want = 3 + int(MAX - 2);
        for (;;) { const c = letters[int(letters.length)]; if (toBytes(text + c).length > want) break; if (c === " " && (!text || text.endsWith(" "))) { if (want-- < 4) break; continue; } text += c; }
        text = text.trim(); while (toBytes(text).length < 3) text += "ab";
        const chars = [...text], words = Array.from({ length: 1 + int(4) }, () => { const from = int(chars.length), part = chars.slice(from, from + 1 + int(4)); if (rnd() < 0.3) part.push(letters[int(letters.length)]); return part.join(""); });
        return { text, words };
      },
      /** Nezavisno od scena: slovo po slovo, a mesto je broj bajtova ispred njega. */
      valid({ text, words }, ans) {
        const width = (s) => [...s].reduce((sum, c) => sum + (c.charCodeAt(0) < 128 ? 1 : 2), 0), chars = [...text];
        return ans === words.map((w) => `${w.replaceAll(" ", "␣")}: ${chars.map((_, i) => i).filter((i) => chars.slice(i).join("").startsWith(w)).map((i) => width(chars.slice(0, i).join(""))).join(" ") || "nema"}`).join("; ");
      },
    },
    scenes: [task, scan, trigrams, sorted, array],
    compare,
    deep,
  });
})();
