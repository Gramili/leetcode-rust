// Swiss table: bajt sa sedam bitova heša uz svako mesto, i osam bajtova u jednom poređenju. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 16, MOST = 14;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const keysRead = (n) => count(n, "ključ", "ključa", "ključeva");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;

  // ---------- isto mešanje i ista tabela kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, LOW = 0x0101010101010101n, HIGH = LOW << 7n, EMPTY = 0xff, DELETED = 0x80;
  const mix = (k) => { const h = (BigInt(k) * 0x9e3779b97f4a7c15n) & M64; return h ^ (h >> 32n); };
  const home = (k) => Number(mix(k) & BigInt(S - 1)), groupOf = (k) => Number(mix(k) & 1n), tagOf = (k) => Number(mix(k) >> 57n);
  const hex = (b) => b.toString(16).toUpperCase().padStart(2, "0");
  const word = (bytes) => bytes.reduce((w, b, i) => w | (BigInt(b) << BigInt(8 * i)), 0n);
  const bytesOf = (w) => Array.from({ length: 8 }, (_, i) => Number((w >> BigInt(8 * i)) & 255n));
  const matching = (bytes, tag) => { const d = word(bytes) ^ (LOW * BigInt(tag)); return bytesOf(((d - LOW) & M64) & ~d & HIGH).map((b) => b === 0x80); };
  const next = (a) => (a + 1) % S, away = (k, a) => (a - home(k) + S) % S;
  const answerOf = (got) => got.map(([k, has]) => `${k}: ${has ? "ima" : "nema"}`).join(", ");
  const expected = ({ keys, del, ask }) => answerOf(ask.map((k) => [k, keys.includes(k) && !del.includes(k)]));

  /** Linearno: ključevi redom na prvo prazno mesto. */
  function linearTable(keys) { const s = Array(S).fill(null); for (const k of keys) { let a = home(k); while (s[a] != null) a = next(a); s[a] = k; } return s; }
  /** Mesta koja potraga pogleda, zajedno sa poslednjim (ključ ili prazno). */
  function linearPath(s, k) { const path = [home(k)]; while (s[path.at(-1)] != null && s[path.at(-1)] !== k) path.push(next(path.at(-1))); return path; }

  // ---------- crtanje ----------
  const X = (i) => 20 + i * 45, SW = 42;
  const head = (f) => [strong("top", 16, 26, f.top), ...(f.right ? [strong("cnt", W - 16, 26, f.right, { anchor: "end" })] : [])];
  const foot = (f, y) => label("out", 16, y, f.got?.length ? `odgovori: ${answerOf(f.got)}` : "odgovora još nema");
  /** Jedan red od 16 mesta: broj mesta iznad, ključ u polju, `sub` ispod. */
  function drawSlots(f, y, sub) {
    return f.s.flatMap((k, i) => [label(`i${i}`, X(i) + SW / 2, y - 8, String(i), { anchor: "middle", size: 12 }),
      mark.cell(`s${i}`, X(i), y, SW, 38, k == null ? "" : String(k), { size: 16, sub: k == null ? "" : sub(k, i), state: f.look?.[i] ?? (k == null ? "ghost" : "idle") })]);
  }
  const point = (f, y) => (f.at == null ? [] : [mark.pointer("p", X(f.at) + SW / 2, y, f.who, {})]);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko ključeva treba pročitati da bi se saznalo da ključa nema?", height: 270,
    lead: "Hash tabela je skoro puna, a pita se za ključ koji nije u njoj. Slika broji šta se sve pročita pre odgovora „nema“, i koliko je od toga zaista bilo potrebno.",
    article: [
      ["Šta se traži", `
        <p>Mapa sa ${code("insert")}, ${code("get")} i ${code("remove")}, u kojoj je ključ broj od 64 bita. Svi parovi su u jednom nizu, a početno mesto se računa iz heša. Kako takva tabela radi, raste i briše, prikazano je na stranici ${page("data_structures/hash_map", "Hash map")}. Ovde je pitanje drugo: <b>koliko puna sme da bude, a da pitanje ostane jeftino</b>.</p>
        <p>Sve tabele na ovoj stranici se pune do sedam osmina. Na slici je 16 mesta, dakle najviše 14 ključeva.</p>`],
      ["Zašto je „nema“ skuplje od „ima“", `
        <p>Ključ koji postoji nađe se negde na putu. Za ključ kojeg nema put se završava tek na praznom mestu, a kad je tabela skoro puna, praznih je malo. Takva pitanja nisu retka: svako ubacivanje novog ključa prvo proveri da li ga već ima.</p>`],
      ["Ključno zapažanje", `
        <p>Da bi se reklo da dva ključa <b>nisu</b> jednaka, ne treba ih uporediti cele. Dovoljno je da se razlikuju u nekoliko bitova heša. Sedam bitova razdvoji dva slučajna ključa u 127 od 128 slučajeva, a staje u jedan bajt zajedno sa oznakom da li je mesto uopšte puno.</p>
        <p>Par od dva broja ${code("u64")} ima 16 bajtova. Bajtovi osam mesta staju u jedan ${code("u64")}, a parovi istih osam mesta u dva cela reda keša od po 64 bajta.</p>`],
      ["Šta ostaje kao problem", `
        <p>Sami bajtovi ne menjaju broj koraka, nego samo koliko se čita. Dobitak dolazi tek kad se više njih proveri odjednom, i kad se zna šta sme da se uradi sa bajtom obrisanog mesta. To su sledeće scene.</p>`],
    ],
    frames(input) {
      const keys = input.keys, s = linearTable(keys), missing = input.ask.find((k) => !keys.includes(k));
      const q = missing ?? Array.from({ length: 99 }, (_, i) => i + 1).filter((k) => !keys.includes(k)).reduce((a, b) => (linearPath(s, b).length > linearPath(s, a).length ? b : a));
      const path = linearPath(s, q), read = path.slice(0, -1), n = read.length, f = [], tag = tagOf(q), same = read.filter((a) => tagOf(s[a]) === tag);
      const snap = (o) => f.push({ s, ...o });
      snap({ top: `${keys.length} od ${S} mesta je puno`, say: `Svaki ključ stoji na prvom praznom mestu zdesna od svog početnog. Početno mesto piše ispod ključa. Pita se za ${q}, kojeg ${missing == null ? "nema (ovaj unos ne pita ni za jedan takav, pa je izabran zamišljen)" : "nema u tabeli"}.` });
      snap({ at: path[0], who: String(q), look: { [path[0]]: n ? "compare" : "found" }, top: `traži se ${q}`, right: `pročitano ključeva: ${n ? 1 : 0}`, say: n ? `Početno mesto za ${q} je ${path[0]}, a na njemu je ${s[path[0]]}. Nije on. To još ne znači da ga nema: mogao je da bude gurnut dalje.` : `Početno mesto za ${q} je ${path[0]}, i prazno je. Ovde odgovor stiže odmah, a u punijem delu tabele ne bi.` });
      if (n) snap({ at: path.at(-1), who: String(q), look: Object.fromEntries([...read.map((a) => [a, "compare"]), [path.at(-1), "found"]]), top: `${q}: nema`, right: `pročitano ključeva: ${n}`, say: `Tek prazno mesto ${path.at(-1)} dokazuje da ${q} nije ubačen. Do tada je pročitano ključeva: <b>${n}</b>. Svaki je upoređen ceo, a nijedan nije bio pravi.` });
      snap({ tags: true, path, q, same, look: Object.fromEntries(read.map((a) => [a, "dim"])), top: `sedam bitova heša: za ${q} je to ${hex(tag)}`, right: `isti bajt: ${same.length}`, say: `Isto pitanje, ali se umesto ključa gleda jedan bajt sa sedam bitova njegovog heša. ${n ? (same.length ? `Isti bajt ${same.length === 1 ? "ima samo ključ" : "imaju ključevi"} ${same.map((a) => s[a]).join(", ")}, i samo ${same.length === 1 ? "njega" : "njih"} vredi pročitati.` : `Nijedan bajt na putu nije ${hex(tag)}, pa se ne bi pročitao <b>nijedan</b> ključ.`) : "Na praznom putu nema šta da se odbaci, ali bajt i tu kaže da je mesto prazno."}` });
      snap({ bars: true, n, same: same.length, top: "koliko se bajtova pročita na tom putu", answer: expected(input), say: `Parovi na putu zauzimaju ${n * 16} bajtova, a njihove oznake ${n}${same.length ? `, uz ${same.length * 16} za ${same.length === 1 ? "par koji je" : "parove koji su"} ličio na traženi` : ""}. Osam oznaka uz to staje u jedan broj od 64 bita, pa mogu da se uporede jednom operacijom. Tačni odgovori za ceo unos: ${expected(input)}.` });
      return f;
    },
    draw(f) {
      if (f.bars) return [...head(f), label("b1", 24, 76, "celi parovi"), mark.cell("b1c", 24, 88, 4 + f.n * 16 * 2.2, 34, "", { state: "compare" }), strong("b1v", 40 + f.n * 16 * 2.2, 111, `${f.n * 16} B`),
        label("b2", 24, 166, "bajtovi sa sedam bitova, i parovi koji liče"), mark.cell("b2c", 24, 178, 4 + (f.n + f.same * 16) * 2.2, 34, "", { state: "found" }), strong("b2v", 40 + (f.n + f.same * 16) * 2.2, 201, `${f.n + f.same * 16} B`)];
      return [...head(f), ...drawSlots(f, 70, (k) => String(home(k))), ...(f.tags ? f.s.map((k, i) => mark.cell(`t${i}`, X(i), 158, SW, 30, k == null ? "" : hex(tagOf(k)), { size: 15, state: k == null ? "ghost" : f.same.includes(i) ? "found" : f.path.includes(i) ? "compare" : "dim" })) : point(f, 146)),
        label("lg", 16, 240, f.tags ? "ispod ključa je njegovo početno mesto, a u donjem redu bajt iz heša" : "broj ispod ključa je njegovo početno mesto")];
    },
  };

  // ---------- 1. linearno ----------
  const linear = {
    id: "linearno", tab: "1. Linearno", name: "Linearno probanje", file: "linear", title: "Mesto po mesto, ceo ključ po ceo ključ", height: 236,
    time: "O(n)", space: "O(n)",
    lead: "Najjednostavnija otvorena tabela, namerno puštena do sedam osmina. Na slici su samo brisanje i potrage; punjenje je objašnjeno na stranici o hash mapi.",
    pro: "Najmanje koda; dok je tabela poluprazna, pogodak je brz kao i kod ostalih", con: "Pred sam rast promašaj pročita desetine ključeva",
    article: [
      ["Ideja", `
        <p>Od početnog mesta se ide udesno. Svako puno mesto se pročita i ključ se uporedi. Potraga staje na traženom ključu ili na praznom mestu. Brisanje popuni rupu ključevima iza nje, da se nijedan put ne prekine; zašto je to potrebno, vidi se na stranici ${page("data_structures/hash_map", "Hash map")}.</p>`],
      ["Šta se pokvari kad je puna", `
        <p>Zauzeta mesta se spajaju u dugačke nizove, a duži niz lakše naraste, jer svaki ključ koji padne bilo gde u njega ide na njegov kraj. Po Knutovoj formuli, promašaj u tabeli popunjenoj sedam osmina u proseku pogleda ½(1 + 1/(1 − a)²) = <b>32,5</b> mesta, a u tabeli koja je upravo porasla, i popunjena je sedam šesnaestina, samo 2,1.</p>
        <p>Zato ova tabela u praksi raste ranije, na tri četvrtine ili na polovini. Ovde ima istu granicu kao ostale, da se vidi šta granica od nje pravi.</p>`],
      ["Zašto se ne može stati ranije", `
        <p>Kad se na putu sretne tuđ ključ, iz toga se ne sazna ništa: ključevi su poređani po redosledu ubacivanja, a ne po nekom pravilu. Robin Hood uvodi pravilo, a Swiss table čini gledanje jeftinijim. To su dva različita odgovora na isti problem.</p>`],
      ["Zamka", `
        <p>Kad bi tabela dozvolila i poslednje mesto, potraga za ključem kojeg nema se nikad ne bi završila: petlja staje samo na praznom. Zato provera pred ubacivanje nije samo pitanje brzine.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Option<(u64, u64)>")} ima 24 bajta: 16 za par i 8 za oznaku da li je pun, zbog poravnanja. Na sedam osmina to je 27,4 bajta po ključu.</li>
        <li>${code("Some(self.slots[self.find(key)]?.1)")}: ${code("find")} vrati ili mesto ključa ili prazno mesto, a upitnik na praznom vrati ${code("None")}.</li></ul>`],
    ],
    frames(input) {
      const s = linearTable(input.keys), f = [], got = []; let read = 0;
      const snap = (o) => f.push({ s: [...s], got: [...got], right: `pročitano ključeva: ${read}`, ...o });
      snap({ top: `ubačeno: ${input.keys.length}`, hl: ["slots: Vec<Option<(u64, u64)>>,"], say: `Svi ključevi su već ubačeni redom iz unosa. Prazna mesta su isprekidana, i samo na njima potraga sme da kaže „nema“.` });
      for (const k of input.del) {
        const at = linearPath(s, k).at(-1);
        snap({ at, who: String(k), look: { [at]: "active" }, top: `briše se ${k}`, hl: ["let (_, value) = self.slots[hole].take()?;"], say: `Ključ ${k} je na mestu ${at}. Ako se mesto samo isprazni, svi koji su preko njega gurnuti udesno postaju nedostupni.` });
        s[at] = null; let hole = at; const moved = [];
        for (let a = next(at); s[a] != null; a = next(a)) if (away(s[a], a) >= (a - hole + S) % S) { moved.push([s[a], a, hole]); s[hole] = s[a]; s[a] = null; hole = a; }
        snap({ look: Object.fromEntries(moved.map(([, , to]) => [to, "found"])), top: `${k} je obrisan`, hl: ["self.slots[hole] = self.slots[at].take();"], say: moved.length ? `Rupa putuje udesno: ${moved.map(([m, from, to]) => `${m} ide sa ${from} na ${to}`).join(", ")}. Pomeraju se samo oni kojima rupa nije ispred početnog mesta.` : "Iza rupe nema nikoga ko bi trebalo da se vrati, pa mesto ostaje prazno." });
      }
      for (const k of input.ask) {
        const path = linearPath(s, k), end = path.at(-1), has = s[end] === k, passed = path.slice(0, -1);
        if (passed.length) { read++; snap({ at: path[0], who: String(k), look: { [path[0]]: "compare" }, top: `traži se ${k}`, hl: ["let mut at = mix(key) as usize & mask;", "if other == key {"], say: `Kreće se od mesta ${path[0]}. Tu je ${s[path[0]]}, pa mora dalje.` }); }
        read += passed.length - (passed.length ? 1 : 0) + (has ? 1 : 0); got.push([k, has]);
        snap({ at: end, who: String(k), look: Object.fromEntries([...passed.map((a) => [a, "compare"]), [end, "found"]]), top: `${k}: ${has ? "ima" : "nema"}`, hl: ["while let Some((other, _)) = self.slots[at] {", "// Tuđ ključ ne kaže ništa o našem, pa se ide dalje."], say: has ? `${k} je na mestu ${end}. Pre njega ${passed.length ? `je pročitano i odbačeno: ${passed.map((a) => s[a]).join(", ")}` : "nije trebalo pročitati nijedan drugi ključ"}.` : `Prvo prazno mesto je ${end}, i tek ono znači da ${k} nije u tabeli. Na putu ${passed.length ? `je pročitano: ${passed.map((a) => s[a]).join(", ")}` : "nije bilo nijednog ključa"}.` });
      }
      snap({ top: "kraj", hl: ["pub fn get(&self, key: u64) -> Option<u64> {"], answer: answerOf(got), say: `Za ${count(input.ask.length, "pitanje", "pitanja", "pitanja")} je pročitano ukupno ${keysRead(read)}. Odgovori su tačni, ali cena zavisi od toga koliko su dugački nizovi punih mesta.` });
      return f;
    },
    draw: (f) => [...head(f), ...drawSlots(f, 70, (k) => String(home(k))), ...point(f, 146), foot(f, 222)],
  };

  // ---------- 2. Robin Hood ----------
  const robin = {
    id: "robin-hood", tab: "2. Robin Hood", name: "Robin Hood", file: "robin_hood", title: "Ko je dalje od svog mesta, ima prednost", height: 266,
    time: "O(n)", space: "O(n)",
    lead: "Pri ubacivanju ključ koji je već daleko od početnog mesta istisne onog koji je blizu svog. Red koji tako nastane dozvoljava potrazi da stane i bez praznog mesta.",
    pro: "Promašaj staje mnogo ranije, bez ijednog dodatnog bajta, a brisanje je prosto pomeranje", con: "Pogodak je u punoj tabeli sporiji nego kod običnog probanja, jer se na svakom koraku računa i heš tuđeg ključa",
    article: [
      ["Ideja", `
        <p>Uz svaki ključ se zna koliko je <b>daleko</b> od svog početnog mesta. Dok nov ključ traži mesto, na svakom koraku poredi svoju udaljenost sa udaljenošću onog ko tu već stoji. Ako je tuđa manja, menjaju se: nov ostaje, a stari nastavlja da traži. Uzima se od onih kojima je dobro i daje onima kojima nije, i otuda ime.</p>`],
      ["Zašto sme da stane ranije", `
        <p>Posle svakog ubacivanja važi pravilo: na putu od početnog mesta nekog ključa do mesta na kom je on, niko nije bliži svom početku nego što je taj ključ bio kad je tuda prolazio. Da jeste, bio bi istisnut.</p>
        <p>Zato, ako potraga na koraku ${code("far")} naiđe na ključ sa manjom udaljenošću, traženi ključ sigurno nije ubačen. Prazno mesto više nije jedini dokaz.</p>`],
      ["Šta se ovim ne popravlja", `
        <p>Zbir svih udaljenosti ostaje isti kao kod linearnog probanja: razmena jednom doda tačno onoliko koliko drugom oduzme. Prosečan <b>pogodak</b> zato pročita jednako ključeva. Menja se raspodela, jer nema više nekoliko ključeva koji su strašno daleko, i to pomaže promašajima.</p>
        <p>U merenju je pogodak u punoj tabeli čak i sporiji nego kod običnog probanja: za svaki tuđ ključ se računa i njegov heš, samo da bi se saznala udaljenost. Ako je heš skup, udaljenost se čuva pored ključa.</p>`],
      ["Brisanje", `
        <p>Svi iza rupe se pomere za jedno mesto unazad, dok se ne stigne do praznog mesta ili do ključa koji je na svom početnom. Uslov je jednostavniji nego kod linearnog probanja, jer su ključevi u nizu poređani po početnom mestu.</p>`],
      ["Zamka", `
        <p>Pravilo mora da važi za svaki ključ. Ako bi neko ubacivanje iskoristilo prvo prazno mesto bez razmene, kasnija potraga bi stala prerano i rekla da ključa nema. Zato i rast tabele ide kroz istu funkciju, ${code("place")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(pair, far) = (other, near)")} dodeljuje oba odjednom, pa ne treba pomoćna promenljiva. To je razlaganje para u dodeli.</li>
        <li>${code("at.wrapping_sub(...)")} sa maskom daje udaljenost i kad je put prešao preko kraja niza: razlika je tada „negativna“, a donji bitovi su i dalje tačni.</li></ul>`],
    ],
    frames(input) {
      const s = Array(S).fill(null), f = [], got = []; let read = 0, swaps = 0, told = false;
      const snap = (o) => f.push({ s: [...s], got: [...got], right: read ? `pročitano ključeva: ${read}` : `istisnutih: ${swaps}`, ...o });
      snap({ top: "tabela je prazna", hl: ["slots: Vec<Option<(u64, u64)>>,"], say: "Ispod svakog ključa će pisati koliko je mesta udaljen od svog početnog: +0 znači da je baš na njemu." });
      let calm = [], spots = [], first = true;
      const flush = () => { if (!calm.length) return; snap({ look: Object.fromEntries(spots.map((a) => [a, "active"])), top: `ulazi: ${calm.join(", ")}`, hl: ["while let Some(other) = self.slots[at] {"], say: `${calm.length === 1 ? `Ključ ${calm[0]} staje` : `Ključevi ${calm.join(", ")} staju`} na prvo prazno mesto od svog početnog${first ? `. ${calm.length === 1 ? "Nije sreo" : "Nijedan nije sreo"} nikog ko je svom početku bliži nego on` : ", bez istiskivanja"}.` }); calm = []; spots = []; first = false; };
      for (const key of input.keys) {
        let k = key, a = home(k), far = 0, clean = true;
        while (s[a] != null) {
          const other = s[a], near = away(other, a);
          if (near < far) {
            if (clean) flush();
            clean = false; swaps++; s[a] = k;
            snap({ at: a, who: String(other), look: { [a]: "active" }, top: `${k} istiskuje ${other}`, hl: ["if near < far {", "(pair, far) = (other, near);"], say: told ? `${k} je prešao ${far}, a ${other} samo ${near}. ${k} ostaje na mestu ${a}, a ${other} traži dalje.` : `Ključ ${k} je prešao već ${count(far, "mesto", "mesta", "mesta")}, a na mestu ${a} stoji ${other}, koji je od svog početka udaljen samo ${near}. Zato <b>${k} uzima to mesto</b>, a ${other}, na strelici, nastavlja da traži odatle.` });
            told = true; k = other; far = near;
          }
          a = next(a); far++;
        }
        s[a] = k;
        if (clean) { calm.push(k); spots.push(a); if (calm.length === 5) flush(); }
        else snap({ look: { [a]: "found" }, top: `${k} je smešten`, hl: ["fn place(&mut self, mut pair: (u64, u64)) {"], say: `Istisnuti ${k} nalazi prazno mesto ${a}, udaljen ${far}.` });
      }
      flush();
      const find = (k) => { const path = []; for (let a = home(k), far = 0; ; a = next(a), far++) { path.push(a); if (s[a] == null || s[a] === k || away(s[a], a) < far) return path; } };
      for (const k of input.del) {
        const at = find(k).at(-1), moved = [];
        snap({ at, who: String(k), look: { [at]: "active" }, top: `briše se ${k}`, hl: ["let (_, value) = self.slots[hole].take()?;"], say: `Ključ ${k} izlazi sa mesta ${at}.` });
        s[at] = null; let hole = at;
        for (let a = next(hole); s[a] != null && away(s[a], a) > 0; a = next(a)) { s[hole] = s[a]; s[a] = null; moved.push(hole); hole = a; }
        snap({ look: Object.fromEntries(moved.map((a) => [a, "found"])), top: `${k} je obrisan`, hl: ["Some((next, _)) if self.distance(next, at) > 0 => {"], say: moved.length ? `Svi iza rupe, do prvog koji je na svom početnom mestu, vraćaju se za jedno: ${moved.map((a) => s[a]).join(", ")}. Svakom je udaljenost manja za 1.` : "Iza rupe je prazno mesto ili ključ koji je na svom početnom, pa se niko ne pomera." });
      }
      for (const k of input.ask) {
        const path = find(k);
        path.forEach((a, far) => {
          const other = s[a], has = other === k, last = far === path.length - 1; if (other != null) read++;
          if (last) got.push([k, has]);
          const near = other == null ? 0 : away(other, a);
          snap({ at: a, who: String(k), look: { [a]: last ? "found" : "compare" }, top: last ? `${k}: ${has ? "ima" : "nema"}` : `traži se ${k}, prešao ${far}`, hl: has ? ["if other == key {"] : other == null ? ["while let Some((other, _)) = self.slots[at] {"] : last ? ["if self.distance(other, at) < far {"] : ["if other == key {", "if self.distance(other, at) < far {"], say: has ? `Na mestu ${a} je baš ${k}.` : other == null ? `Mesto ${a} je prazno, pa ${k} nije u tabeli.` : last ? `Na mestu ${a} je ${other}, udaljen samo ${near}, a potraga je već prešla ${far}. Da je ${k} ikad ubačen, istisnuo bi ga. Dakle, <b>nema ga</b>, i to se zna bez praznog mesta.` : `Na mestu ${a} je ${other}, udaljen ${near}. Nije bliži od nas (${far}), pa ${k} još može da bude dalje.` });
        });
      }
      snap({ top: "kraj", hl: ["pub fn get(&self, key: u64) -> Option<u64> {"], answer: answerOf(got), say: `Ukupno pročitano: ${keysRead(read)}, uz ${swaps ? `istisnutih ključeva pri punjenju: ${swaps}` : "nijedno istiskivanje pri punjenju"}. Nije dodat nijedan bajt; red među ključevima je dovoljan.` });
      return f;
    },
    draw: (f) => [...head(f), ...drawSlots(f, 70, (k, i) => `+${away(k, i)}`), ...point(f, 146), label("lg", 16, 222, "ispod ključa: koliko je udaljen od početnog mesta"), foot(f, 250)],
  };

  // ---------- 3. Swiss ----------
  const GX = (i) => 14 + i * 45 + (i >= 8 ? 14 : 0);
  const swiss = {
    id: "swiss", tab: "3. Swiss table", name: "Swiss table", file: "swiss", title: "Osam mesta u jednom poređenju", height: 288, best: true,
    time: "O(n)", space: "O(n)",
    lead: "Uz parove stoji niz bajtova: sedam bitova heša, ili oznaka da je mesto prazno. Osam bajtova je jedan <code>u64</code>, pa jedna operacija pregleda celu grupu, a ključ se čita samo kad bajt liči.",
    pro: "I na sedam osmina promašaj retko pročita ijedan ključ; bajt po mestu umesto osam za oznaku", con: "Stalna smena ključeva ostavlja tragove, pa tabela ume da poraste i kad broj ključeva ne raste",
    article: [
      ["Ideja", `
        <p>Tabela je podeljena na grupe od osam mesta. Najniži bitovi heša biraju grupu, a najviših sedam postaju bajt mesta. Mesto unutar grupe nije važno, pa se uzima prvo slobodno.</p>
        <p>Potraga pročita jedan ${code("u64")}, i dobije odgovor za svih osam mesta: gde bajt odgovara, i da li u grupi ima praznog. Ako ima, posle nje se ne ide, jer bi ključ stao na to prazno mesto.</p>`],
      ["Kako se osam bajtova poredi odjednom", `
        <p>${code("LOW * tag")} napravi osam kopija traženog bajta, a ${code("^")} ih uporedi: jednak bajt postane nula. Zatim ${code("wrapping_sub(LOW)")} oduzme 1 od svakog bajta. Nuli tada treba pozajmica, pa joj najviši bit postane 1, i to je znak pogotka. ${code("& !diff")} odbaci one koji su taj bit imali i pre. Korak po korak je u tabu „Dublje“.</p>
        <p>Trik ume da obeleži i bajt odmah iznad pravog pogotka. To nije greška u odgovoru: posle obeleženog bajta se ionako poredi ceo ključ. Test ${code("matching_never_misses")} na 200.000 slučajnih grupa pokazuje da pravi pogodak nikad ne izostane, i da je najniži obeleženi uvek pravi.</p>`],
      ["Prazno, obrisano, puno", `
        <p>Puno mesto ima najviši bit 0. Prazno je ${code("1111_1111")}, a obrisano ${code("1000_0000")}. Zato je „slobodno za ubacivanje“ jedan bit, a „prazno“ su dva najviša bita. Obe provere rade nad celom grupom odjednom.</p>`],
      ["Kada brisanje ne ostavlja trag", `
        <p>Ako u grupi ima praznog mesta, nijedna potraga i nijedno ubacivanje nisu iz nje otišli dalje. Mesto tada sme odmah da postane prazno. Ako je grupa puna, neko je možda zbog toga smešten u sledeću, pa ostaje trag ${code("DELETED")}: može da se popuni, ali ne zaustavlja potragu.</p>`],
      ["Šta rade tragovi", `
        <p>${code("fresh")} broji koliko praznih mesta još sme da se potroši. Trag to mesto ne vraća. Kad se potroši i poslednje, tabela se prepiše bez tragova: u istu veličinu, ako je ključeva malo, ili u dvostruko veću. Posledica se vidi u merenju: posle dugog menjanja ključeva tabela popunjena tri četvrtine se udvostruči, iako ključeva ima jednako. Test ${code("churn_does_not_grow_forever")} potvrđuje da se to desi samo jednom.</p>`],
      ["Zašto se koraci povećavaju", `
        <p>Iz pune grupe se ide na sledeću sa korakom 1, pa 2, pa 3. Tako se pune grupe ne nadovezuju u dugačke nizove, a pošto je broj grupa stepen dvojke, ipak se obiđu sve. Slika je u tabu „Dublje“.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi praznih mesta su ${code("(0, 0)")}. To ne smeta, jer o tome da li par važi govori samo bajt. Zato mesto ima 16 bajtova i jedan za oznaku, a ne 24.</li>
        <li>Nema nijednog ${code("unsafe")}. Biblioteka ga ima, jer ne može unapred da napravi vrednost proizvoljnog tipa za prazno mesto.</li>
        <li>${code("hits &= hits - 1")} gasi najnižu jedinicu; o tom triku govori posebna stranica: ${concept("brisanje-najnizeg-bita", "brisanje najnižeg bita")}.</li></ul>`],
    ],
    frames(input) {
      const s = Array(S).fill(null), tags = Array(S).fill(EMPTY), f = [], got = []; let read = 0, words = 0, told = false;
      const group = (g) => tags.slice(g * 8, g * 8 + 8), full = (g) => !group(g).includes(EMPTY);
      const snap = (o) => f.push({ s: [...s], tags: [...tags], got: [...got], right: words ? `pregledano grupa: ${words}, pročitano ključeva: ${read}` : `puno: ${s.filter((k) => k != null).length} od ${S}`, ...o });
      snap({ top: "dve grupe po osam mesta", hl: ["tags: Vec<u64>,", "pairs: Vec<(u64, u64)>,"], say: `U gornjem redu su bajtovi, a ispod njih mesta za parove. ${hex(EMPTY)} znači prazno. Osam bajtova jedne grupe je u memoriji jedan broj od 64 bita.` });
      let calm = [], first = true;
      const flush = () => { if (!calm.length) return; snap({ look: Object.fromEntries(calm.map((a) => [a, "active"])), top: `ulazi: ${calm.map((a) => s[a]).join(", ")}`, hl: ["let free = self.tags[group] & HIGH;", "self.set_tag(at, tag_of(mix(key)));"], say: `${[0, 1].map((g) => [g, calm.filter((a) => Math.floor(a / 8) === g)]).filter(([, a]) => a.length).map(([g, a]) => `U grupu ${g} ${a.length === 1 ? "ulazi" : "ulaze"} ${a.map((x) => `${s[x]} (bajt ${hex(tags[x])})`).join(", ")}`).join(". ")}.${first ? " Početno mesto unutar grupe ne postoji: uzima se prvo slobodno." : ""}` }); calm = []; first = false; };
      input.keys.forEach((k, n) => {
        const g0 = groupOf(k), over = !group(g0).some((b) => b >= DELETED), g = over ? 1 - g0 : g0, at = g * 8 + group(g).findIndex((b) => b >= DELETED);
        if (over) flush();
        s[at] = k; tags[at] = tagOf(k);
        if (over) { snap({ look: { [at]: "active" }, top: `ulazi ${k}, ali je grupa ${g0} puna`, hl: ["return group * 8 + free.trailing_zeros() as usize / 8;"], say: told ? `I ${k} iz grupe ${g0} mora u grupu ${g}.` : `Ključ ${k} pripada grupi ${g0}, a ona nema slobodnog mesta. Ide u sledeću, na mesto ${at}. Da ga tamo neko traži, moraće prvo da vidi da je grupa ${g0} puna.` }); told = true; return; }
        calm.push(at);
        if (n === 0) { snap({ look: { [at]: "active" }, top: `ulazi ${k}`, hl: ["let free = self.tags[group] & HIGH;", "self.set_tag(at, tag_of(mix(key)));"], say: `Najniži bit heša bira grupu ${g0}, a najviših sedam bitova su ${hex(tagOf(k))}. Ključ staje na prvo slobodno mesto u grupi, a ${hex(tagOf(k))} u bajt iznad njega.` }); calm = []; }
        else if (calm.length === 4) flush();
      });
      flush();
      const find = (k) => { let g = groupOf(k); for (let step = 0; step < 2; step++, g = 1 - g) { const at = s.findIndex((x, i) => x === k && Math.floor(i / 8) === g); if (at >= 0) return at; if (!full(g)) return -1; } return -1; };
      for (const k of input.del) {
        const at = find(k), g = Math.floor(at / 8), wasFull = full(g); s[at] = null; tags[at] = wasFull ? DELETED : EMPTY;
        snap({ look: { [at]: wasFull ? "compare" : "active" }, top: `briše se ${k}`, hl: ["if empties(self.tags[at / 8]) != 0 {", wasFull ? "self.set_tag(at, DELETED);" : "self.set_tag(at, EMPTY);"], say: wasFull ? `U grupi ${g} nema praznog mesta. Zbog toga je neki ključ možda otišao u drugu grupu, pa bajt postaje <b>${hex(DELETED)}</b>: slobodno je, ali potraga ovde ne sme da stane.` : `U grupi ${g} ima praznih mesta, dakle niko iz nje nije otišao dalje. Bajt odmah postaje ${hex(EMPTY)}, i brisanje ne ostavlja trag. Nijedan drugi ključ se ne pomera.` });
      }
      for (const k of input.ask) {
        let g = groupOf(k), done = false; const tag = tagOf(k);
        for (let step = 0; !done; step++, g = 1 - g) {
          const m = matching(group(g), tag), hits = m.flatMap((x, i) => (x ? [g * 8 + i] : [])), base = { mask: { g, m, tag } }; words++;
          snap({ ...base, look: Object.fromEntries(hits.map((a) => [a, "active"])), top: `traži se ${k}: grupa ${g}, bajt ${hex(tag)}`, hl: ["let word = self.tags[group];", "let mut hits = matching(word, tag_of(hash));"], say: `${step ? "Sada druga grupa. " : ""}Osam bajtova grupe ${g} poredi se sa ${hex(tag)} odjednom. ${hits.length ? `Obeleženo: ${hits.map((a) => `mesto ${a}`).join(", ")}.` : "Nijedan ne odgovara, pa se nijedan ključ ne čita."}` });
          for (const a of hits) {
            read++; const has = s[a] === k; if (has) got.push([k, true]);
            snap({ ...base, look: { [a]: has ? "found" : "compare" }, pair: true, top: has ? `${k}: ima` : `na mestu ${a} je ${s[a]}, a ne ${k}`, hl: has ? ["return Some(at);"] : ["if self.pairs[at].0 == key {", "hits &= hits - 1;"], say: has ? `Ključ na mestu ${a} je ${k}. Pročitan je samo onaj par čiji bajt odgovara.` : tagOf(s[a]) === tag ? `Bajt je isti, ${hex(tag)}, ali ključ nije. Dva ključa se u sedam bitova slože u proseku jednom u 128 puta, pa ovo košta jedno suvišno čitanje, a ne pogrešan odgovor.` : `Bajt ${hex(tagOf(s[a]))} nije ${hex(tag)}: obeležen je zbog pozajmice iz susednog. Poređenje ključa to ispravlja.` });
            if (has) { done = true; break; }
          }
          if (done) break;
          const free = !full(g); if (free) { got.push([k, false]); done = true; }
          snap({ ...base, look: Object.fromEntries(group(g).flatMap((b, i) => (free ? (b === EMPTY ? [[g * 8 + i, "found"]] : []) : [[g * 8 + i, "dim"]]))), top: free ? `${k}: nema` : `u grupi ${g} nema praznog, ide se dalje`, hl: free ? ["if empties(word) != 0 {"] : ["// Koraci 1, 2, 3... obiđu sve grupe, jer ih je 2 na k."], say: free ? `U grupi ${g} ima praznog mesta. Da je ${k} ikad ubačen, stao bi tu. Odgovor je „nema“.` : `Nijedan bajt u grupi ${g} nije ${hex(EMPTY)}${group(g).includes(DELETED) ? `, a trag ${hex(DELETED)} se ne računa` : ""}. Ključ je možda morao dalje, pa se gleda sledeća grupa.` });
        }
      }
      snap({ top: "kraj", hl: ["pub fn get(&self, key: u64) -> Option<u64> {"], answer: answerOf(got), say: `Za ${count(input.ask.length, "pitanje", "pitanja", "pitanja")}: pregledano grupa ${words}, svaka jednim čitanjem od osam bajtova, a pročitanih ključeva ${read}.` });
      return f;
    },
    draw(f) {
      const m = [...head(f), ...[0, 1].map((g) => label(`g${g}`, GX(g * 8), 56, `grupa ${g}: bajtovi, a ispod njih ključevi`, { size: 13 }))];
      for (let i = 0; i < S; i++) {
        const st = f.look?.[i], none = f.s[i] == null;
        m.push(mark.cell(`t${i}`, GX(i), 66, SW, 30, hex(f.tags[i]), { size: 15, state: st ?? (f.tags[i] === EMPTY ? "ghost" : f.tags[i] === DELETED ? "compare" : "idle") }));
        m.push(mark.cell(`s${i}`, GX(i), 104, SW, 36, none ? "" : String(f.s[i]), { size: 16, state: none ? "ghost" : f.pair || !f.mask ? st ?? "idle" : "dim" }));
      }
      if (f.mask) { f.mask.m.forEach((x, i) => m.push(mark.cell(`m${i}`, GX(f.mask.g * 8 + i), 168, SW, 28, x ? "80" : "00", { size: 14, state: x ? "active" : "dim" }))); m.push(label("ml", GX(f.mask.g * 8), 216, `80: bajt odgovara broju ${hex(f.mask.tag)}`, { size: 13 })); }
      m.push(label("lg", 16, 246, `${hex(EMPTY)} prazno, ${hex(DELETED)} obrisano, ostalo je sedam bitova heša`), foot(f, 274));
      return m;
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["linear", "linearno"], ["robin_hood", "Robin Hood"], ["swiss", "Swiss table"], ["std_fast", "HashMap, isti heš"], ["std", "HashMap"]];
  const LAYOUTS = [["promasaj_pun", "ključa nema, puna 7/8"], ["pogodak_pun", "ključ postoji, puna 7/8"], ["promasaj_pola", "ključa nema, puna 7/16"], ["pogodak_pola", "ključ postoji, puna 7/16"], ["smena", "jedan izlazi, drugi ulazi"], ["punjenje", "punjenje od prazne"]];
  const compare = {
    nLabel: "broj mesta u tabeli", layouts: LAYOUTS, race: [1024, 8192, 65536, 1048576],
    benchNote: "Vreme za <b>1.000 operacija</b>, medijana 15 krugova od po najmanje 8 ms, svako merenje u novom procesu, <code>cargo run --release</code>. Ovde je n broj <b>mesta</b>, isti za sve tabele: 7/8 je popunjenost neposredno pre rasta, a 7/16 odmah posle njega. Kod smene su popunjene tri četvrtine, a pre merenja se svaki ključ zameni deset puta. Ključevi i vrednosti su <code>u64</code>. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Swiss table",
    verdict(bench, num) {
      const N = 1048576, M = 8192, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), ns = (x) => `${r(x / 1000)} ns`, one = (x) => num(Math.round(x * 10) / 10);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${one(other / mine)} puta brži` : mine / other >= 1.1 ? `${one(mine / other)} puta sporiji` : "otprilike jednako brz");
      const miss = row(bench.promasaj_pun, N), mid = row(bench.promasaj_pun, M), mem = row(bench.memorija, N), churned = row(bench.memorija_smena, N);
      const table = (n) => `<table><thead><tr><th>n = ${num(n)}</th>${NAMES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${LAYOUTS.map(([k, t]) => `<tr><td>${t}</td>${NAMES.map(([f]) => `<td>${ns(row(bench[k], n)[f])}</td>`).join("")}</tr>`).join("")}
        <tr><td>bajtova po ključu, puna 7/8</td>${NAMES.map(([f]) => `<td>${one(row(bench.memorija, n)[f])}</td>`).join("")}</tr><tr><td>bajtova po ključu, posle duge smene</td>${NAMES.map(([f]) => `<td>${one(row(bench.memorija_smena, n)[f])}</td>`).join("")}</tr></tbody></table>`;
      const loses = (f) => LAYOUTS.map(([k, t]) => [t, bench[k].filter((b) => b[f] * 1.1 < b.swiss)]).filter(([, b]) => b.length).map(([t, b]) => `${t} (n = ${b.map((x) => num(x.n)).join("; ")}; najviše ${one(Math.max(...b.map((x) => x.swiss / x[f])))} puta)`).join("; ") || "ni u jednom merenju za više od 10 %";
      const gap = LAYOUTS.flatMap(([k]) => bench[k].map((b) => b.swiss / b.std_fast));
      return `<p>Kad ključa nema, a tabela je puna sedam osmina, Swiss table na ${num(N)} mesta troši ${ns(miss.swiss)}. Time je ${versus(miss.swiss, miss.linear)} od linearnog probanja i ${versus(miss.swiss, miss.robin_hood)} od Robin Hood-a. Na ${num(M)} mesta, gde sve staje u keš, odnosi su: ${versus(mid.swiss, mid.linear)}, odnosno ${versus(mid.swiss, mid.robin_hood)}. Uz to je i manja: ${one(mem.swiss)} umesto ${one(mem.linear)} bajtova po ključu.</p>
        ${table(N)}
        <ul><li><b>Gde gubi od linearnog probanja:</b> ${loses("linear")}.</li>
        <li><b>Gde gubi od Robin Hood-a:</b> ${loses("robin_hood")}.</li>
        <li><b>Gde gubi memoriju:</b> kad se ključevi stalno smenjuju, tragovi je nateraju da se udvostruči. Posle duge smene troši ${one(churned.swiss)} bajtova po ključu, a linearno probanje i Robin Hood ${one(churned.linear)}, jer njihovo brisanje ne ostavlja ništa. Isto se desi i mapi iz biblioteke: ${one(churned.std_fast)}.</li>
        <li><b>Biblioteka je brža i od ove tabele.</b> Uz isti heš, ${code("HashMap")} je u ovim merenjima brži od ${one(Math.min(...gap))} do ${one(Math.max(...gap))} puta: ista ideja, ali sa 16 mesta po poređenju. Koliko od razlike donosi baš to, nije mereno odvojeno. U programu zato uzmi nju, a ovu tabelu čitaj da se vidi zašto je takva.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Raspored „ključa nema, puna 7/8“ je onaj zbog kog ova tabela postoji. Linearno probanje tu čita desetine parova, Robin Hood nekoliko, a Swiss table bajtove jedne ili dve grupe.</p>
        <p>Odmah posle rasta razlika je mnogo manja, a kod pogodaka skoro nestane: put je kratak, a par na kraju svako mora da pročita. Mapa u stvarnom programu je negde između te dve krajnosti, jer njena popunjenost stalno putuje od 7/16 do 7/8.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>običan program</td><td>${code("HashMap")}; ona jeste Swiss table</td></tr>
        <tr><td>ključevi su brojevi iz sopstvenog programa, a mapa je usko grlo</td><td>${code("HashMap")} sa bržim ${concept("hasher-i-buildhasherdefault", "hešom")}</td></tr>
        <tr><td>mali ključevi, mnogo brisanja, važna je stalna veličina</td><td>otvorena tabela sa vraćanjem unazad, kao na stranici ${page("data_structures/hash_map", "Hash map")}</td></tr>
        <tr><td>ključevi se ne menjaju nikad</td><td>${page("data_structures/perfect_hash", "minimal perfect hash")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>linearno</th><th>Robin Hood</th><th>Swiss table</th></tr></thead><tbody>
        <tr><td>ključ je tekst</td><td>svaki korak poredi slova</td><td>i računa heš tuđeg teksta, ako se ne čuva</td><td>slova se porede samo kad bajt odgovara</td></tr>
        <tr><td>vrednost ima 200 bajtova</td><td>i korak je 200 bajtova</td><td>isto, a razmene ih i prepisuju</td><td>bajtovi su i dalje jedan do drugog</td></tr>
        <tr><td>mnogo brisanja</td><td>pomera ključeve iza rupe</td><td>pomera ključeve iza rupe</td><td>jedan upis, a povremeno prepisivanje</td></tr>
        <tr><td>prolaz kroz sve</td><td colspan="2">čita svako mesto</td><td>preko bajtova preskače prazna</td></tr></tbody></table>`],
      ["Kako to radi biblioteka", `
        <p>Dokumentacija za <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html">${code("HashMap")}</a> kaže da je to Rust verzija Google-ove SwissTable. Iz izvornog koda paketa <code>hashbrown</code> 0.16.1:</p>
        <ul><li>grupa ima 16 bajtova kad postoji SSE2, a u opštoj izvedbi 8, sa istim trikom oduzimanja kao ovde, i sa istom napomenom o lažno obeleženom bajtu;</li>
        <li>bajt je najviših sedam bitova heša, prazno je ${code("1111_1111")}, a obrisano ${code("1000_0000")};</li>
        <li>granica popunjenosti je sedam osmina, a najmanje tabele uvek ostave jedno prazno mesto;</li>
        <li>grupa može da počne na <b>bilo kom</b> mestu, a ne samo na svakom osmom. Zato brisanje tamo gleda i bajtove pre obrisanog i posle njega, a prvih nekoliko bajtova je ponovljeno i na kraju niza.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>SSE2 naredbe.</b> Uporede 16 bajtova i ne obeležavaju lažno, ali su vezane za x86. Rad nad ${code("u64")} je isti na svakom računaru i ne traži ${code("unsafe")}.</li>
        <li><b>Bajtovi koji se porede jedan po jedan.</b> Varijanta trećeg rešenja: štedi čitanje ključeva, ali ne i broj koraka.</li>
        <li><b>Cuckoo tabela.</b> Dva moguća mesta po ključu. Srodna ideja, sa otiscima umesto ključeva, je ${page("data_structures/cuckoo_filter", "Cuckoo filter")}.</li>
        <li><b>Prepisivanje u mestu.</b> Biblioteka ume da počisti tragove bez nove tabele. Ovde se uvek pravi nova, da kod ostane kratak.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const DEMO = [0x12, 0x2c, 0x2d, 0xff, 0x80, 0x5a, 0x2c, 0x07], TAG = 0x2c;
  const xored = DEMO.map((b) => b ^ TAG), minus = bytesOf((word(xored) - LOW) & M64), marked = matching(DEMO, TAG);
  const bin = (b) => b.toString(2).padStart(8, "0");
  const ROUTE = [3, 4, 6, 1, 5, 2, 0, 7];
  const figures = {
    "Osam poređenja u jednom oduzimanju": {
      label: "traži se bajt 2C među osam bajtova jedne grupe", height: 300,
      frames: () => [
        { n: 1, say: "Osam bajtova jedne grupe. Bajt 2C je na mestima 1 i 6, a na mestu 2 je 2D, koji se od njega razlikuje samo u poslednjem bitu." },
        { n: 2, say: "Ekskluzivno „ili“ sa osam kopija broja 2C. Jednak bajt postaje <b>nula</b>, a svaki drugi nešto različito od nule." },
        { n: 3, say: "Oduzme se po 1 od svakog bajta, jednim oduzimanjem nad celim brojem. Nula nema od čega da se oduzme, pa pozajmi od susednog bajta i postane FF. Mesto 2 je imalo 01: izgubilo je 1, i još 1 zbog pozajmice, pa je i ono FF." },
        { n: 4, say: "Zadrži se samo najviši bit, i to tamo gde ga pre oduzimanja nije bilo. Tako otpadaju FF i 80, prazno i obrisano. Obeležena su mesta 1, 6 i <b>greškom 2</b>." },
        { n: 5, say: "Mesto 2 će pročitati jedan ključ uzalud, i ništa gore od toga. Lažna oznaka stoji samo odmah posle prave, i samo kad se bajtovi razlikuju u poslednjem bitu. Pravi pogodak nikad ne izostaje." },
      ],
      draw(f) {
        const x = (i) => 196 + i * 68, line = (k, y, name, cells, look) => [label(`${k}l`, 16, y + 22, name), ...cells.map((c, i) => mark.cell(`${k}${i}`, x(i), y, 62, 34, c, { size: 15, state: look(i) }))];
        return [...DEMO.map((_, i) => label(`h${i}`, x(i) + 31, 20, String(i), { anchor: "middle", size: 12 })),
          ...line("a", 30, "bajtovi grupe", DEMO.map(hex), (i) => (DEMO[i] === TAG ? "found" : i === 2 && f.n >= 4 ? "compare" : "idle")),
          ...(f.n >= 2 ? line("b", 92, "posle ^ sa 2C", xored.map(hex), (i) => (xored[i] === 0 ? "active" : "idle")) : []),
          ...(f.n >= 3 ? line("c", 154, "posle − 1", minus.map(hex), (i) => (minus[i] === 0xff && xored[i] < 2 ? "active" : "idle")) : []),
          ...(f.n >= 4 ? line("d", 216, "obeleženo", marked.map((m) => (m ? "80" : "00")), (i) => (!marked[i] ? "dim" : DEMO[i] === TAG ? "found" : "compare")) : []),
          ...(f.n >= 5 ? [label("z", x(2) - 60, 282, "mesto 2: jedno suvišno čitanje ključa")] : [])];
      },
    },
    "Put kroz grupe": {
      label: "osam grupa, a ključ kreće od grupe 3", height: 190,
      frames: () => [
        { n: 1, say: "Heš je izabrao grupu 3. Ako u njoj ima praznog mesta, put je gotov. Uzmimo da su sve grupe pune." },
        { n: 3, say: "Koraci su 1, pa 2: grupe 4 i 6. Da je korak uvek 1, svi koji prelaze iz grupe 3 bi gurali one iz grupe 4, i pune grupe bi se nadovezivale." },
        { n: 5, say: "Korak 3 iz grupe 6 prelazi kraj i stiže u grupu 1, a korak 4 u grupu 5." },
        { n: 8, say: "Posle koraka 5, 6 i 7 obiđene su sve, <b>svaka tačno jednom</b>. To važi kad god je broj grupa stepen dvojke, pa potraga sigurno nađe prazno mesto ako ono igde postoji." },
      ],
      draw: (f) => [strong("t", 24, 30, `pregledano grupa: ${f.n}`), ...Array.from({ length: 8 }, (_, g) => { const k = ROUTE.indexOf(g); return mark.cell(`g${g}`, 40 + g * 86, 62, 78, 48, `grupa ${g}`, { size: 14, sub: k < f.n ? `${k + 1}. po redu` : "", state: k === f.n - 1 ? "active" : k < f.n ? "seen" : "idle" }); })],
    },
  };
  const deep = {
    title: "Swiss table iznutra", figures,
    article: [
      ["Čemu služi", `<p>Kao opšta mapa kojoj se ne zna unapred ni veličina ni odnos pogodaka i promašaja. Upravo zato je i u standardnoj biblioteci: nema raspored pitanja u kom se raspadne dok je heš dobar, a dozvoljava da tabela bude skoro puna.</p>`],
      ["Osam poređenja u jednom oduzimanju", `
        <p>Registar od 64 bita može da se gleda kao osam nezavisnih bajtova, sve dok operacija ne prenosi ništa iz jednog u drugi. ${code("^")} i ${code("&")} to nikad ne rade. Oduzimanje radi, i otuda jedina nepreciznost. Isti način rada zove se SWAR, a koristi se i za traženje kraja teksta ili znaka u njemu.</p>
        <p>Postoji i tačan oblik, bez lažnih oznaka, sa nekoliko operacija više. Ovde ne vredi: lažna oznaka traži pravu odmah ispod sebe i bajt koji se od traženog razlikuje samo u poslednjem bitu.</p>`],
      ["Zašto baš sedam bitova", `
        <p>Bajt ima osam, a jedan je potreban da razdvoji puno mesto od praznog i obrisanog. Sa sedam se tuđ ključ slučajno složi jednom u 128 puta. U grupi sa sedam tuđih ključeva to je oko 5 % grupa sa jednim suvišnim čitanjem.</p>
        <p>Bajt i grupa moraju da dolaze iz <b>različitih</b> bitova heša. Da se oba uzimaju od najnižih, svi ključevi iste grupe bi delili i deo bajta, pa bi ih on slabije razlikovao.</p>`],
      ["Put kroz grupe", `
        <p>Koraci 1, 2, 3 i tako dalje daju položaje 0, 1, 3, 6, 10... od početka. To su trouglasti brojevi, a po modulu stepena dvojke oni pogode svaki ostatak tačno jednom. U dobro raspoređenoj tabeli se retko stigne dalje od treće grupe.</p>`],
      ["Kako se implementira", `
        <ol><li>Dva niza: bajtovi po osam u ${code("u64")}, i parovi.</li>
        <li>Tri provere nad celom grupom: jednako sa bajtom, prazno, slobodno.</li>
        <li>Potraga staje na praznom, ubacivanje uzima prvo slobodno. To nisu ista mesta, i mešanje te dve provere je najčešća greška.</li>
        <li>Brisanje: prazno ako grupa već ima prazno, inače trag.</li>
        <li>Brojač praznih mesta, i prepisivanje kad se potroši.</li>
        <li>Test sa vrlo malo različitih ključeva, da se iste grupe stalno pune i prazne.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> promašaj najčešće ne pročita nijedan par, pa veličina vrednosti ne usporava potragu.</li>
        <li><b>Za:</b> tabela sme da bude puna sedam osmina, a oznaka je bajt, a ne osam.</li>
        <li><b>Protiv:</b> dva niza znače dva čitanja iz različitih delova memorije za svaki pogodak.</li>
        <li><b>Protiv:</b> tragovi. Mapa kojoj se ključevi stalno smenjuju zauzme više nego što joj po broju ključeva treba.</li>
        <li><b>Protiv:</b> ako je heš loš, sedam bitova nije nasumično i cela prednost nestaje. Test ${code("all_keys_collide")} pokriva tačnost u tom slučaju, a brzina je tada O(n).</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/hash_map", "Hash map")}</b>: ulančavanje, tragovi i vraćanje unazad, i kako mapa raste.</li>
        <li><b>${page("data_structures/bitset", "Bitset")}</b>: još jedna struktura u kojoj jedna operacija obradi 64 člana.</li>
        <li><b>${page("data_structures/cuckoo_filter", "Cuckoo filter")}</b>: kratak otisak umesto ključa, ali bez ključa iza njega.</li></ul>`],
    ],
  };

  LC.start({
    title: "Swiss table", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Hash tabela sa bajtom heša uz svako mesto: osam mesta se proveri jednim poređenjem, pa i skoro puna tabela brzo kaže da ključa nema.",
    input: {
      fields: [{ id: "keys", label: "ubaci (16 mesta)", size: 42 }, { id: "del", label: "obriši", size: 10 }, { id: "ask", label: "traži", size: 12 }],
      presets: [
        { label: "Puna grupa, trag i lažna sličnost", values: { keys: "58 33 45 66 38 41 9 92 26 32 35 42 30", del: "41", ask: "3 42" } },
        { label: "Brisanje bez traga", values: { keys: "58 33 45 66 38 41 9 92", del: "33 92", ask: "33 58 77" } },
        { label: "Skoro prazna tabela", values: { keys: "12 40 71", del: "", ask: "40 5" } },
        { label: "Četrnaest ključeva, sve što sme", values: { keys: "1 2 3 4 5 6 7 8 9 10 11 12 13 14", del: "7", ask: "15 14 7" } },
      ],
      parse(v) {
        const list = (t, least, most, name) => {
          const a = t.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,3}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od 0 do 999.`); return Number(s); });
          if (a.length < least || a.length > most) throw new Error(`Polje „${name}“: od ${least} do ${most} brojeva.`);
          if (new Set(a).size !== a.length) throw new Error(`Polje „${name}“: isti broj je upisan dvaput.`);
          return a;
        };
        const keys = list(v.keys, 3, MOST, "ubaci"), del = list(v.del, 0, 3, "obriši"), ask = list(v.ask, 1, 3, "traži");
        for (const k of del) if (!keys.includes(k)) throw new Error(`Ključ ${k} nije ubačen, pa ne može da se obriše.`);
        return { keys, del, ask };
      },
      random(rnd) {
        const top = rnd() < 0.5 ? 30 : 1000, pick = (from, n) => { const a = [...from], out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
        const all = Array.from({ length: top }, (_, i) => i), keys = pick(all, 3 + Math.floor(rnd() * (MOST - 2)));
        return { keys, del: pick(keys, Math.floor(rnd() * 4)), ask: pick(rnd() < 0.5 ? keys : all, 1 + Math.floor(rnd() * 3)) };
      },
      /** Nezavisno od scena: običan skup. */
      valid({ keys, del, ask }, ans) {
        const set = new Set(keys); del.forEach((k) => set.delete(k));
        return ans === ask.map((k) => `${k}: ${set.has(k) ? "ima" : "nema"}`).join(", ");
      },
    },
    scenes: [task, linear, robin, swiss], compare, deep,
  });
})();
