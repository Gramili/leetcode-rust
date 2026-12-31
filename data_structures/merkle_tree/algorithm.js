// Merkle tree: heš para heševa, do jednog korena; dve kopije se porede odozgo, samo tamo gde se razlikuju. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const MOST = 8, LONG = 8;
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const blocksN = (n) => `${n} ${plural(n, "blok", "bloka", "blokova")}`;
  const bytesN = (n) => `${n} ${plural(n, "bajt", "bajta", "bajtova")}`;
  const dots = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const listOf = (ids) => (ids.length ? ids.join(", ") : "nijedan");
  const answerOf = (ids) => `razlikuju se blokovi: ${listOf(ids)}`;

  // ---------- heš, isti kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, MUL = 0x9E3779B97F4A7C15n, NODE = 1n << 63n;
  function hashBytes(kind, bytes) {
    let h = kind ^ BigInt(bytes.length);
    for (let i = 0; i < bytes.length; i += 8) { let w = 0n; bytes.slice(i, i + 8).forEach((b, k) => { w |= BigInt(b) << BigInt(8 * k); }); h = ((h ^ w) * MUL) & M64; h ^= h >> 32n; }
    return h;
  }
  const textBytes = (t) => [...t].map((c) => c.charCodeAt(0)), numBytes = (h) => Array.from({ length: 8 }, (_, k) => Number((h >> BigInt(8 * k)) & 255n));
  const leafHash = (t) => hashBytes(0n, textBytes(t)), pairHash = (a, b) => hashBytes(NODE, [...numBytes(a), ...numBytes(b)]);
  const hex = (h) => h.toString(16).padStart(16, "0").slice(0, 4);
  function levelsOf(blocks) {
    const out = [blocks.map(leafHash)];
    while (out.at(-1).length > 1) { const below = out.at(-1), next = []; for (let i = 0; i < below.length; i += 2) next.push(i + 1 < below.length ? pairHash(below[i], below[i + 1]) : below[i]); out.push(next); }
    return out;
  }
  const differ = ({ mine, theirs }) => mine.map((_, i) => i).filter((i) => mine[i] !== theirs[i]);
  const size = (list) => list.reduce((s, t) => s + t.length, 0);

  // ---------- crtanje ----------
  // Gore je ova kopija, sa stablom naviše; dole druga, sa stablom naniže. Blokovi su u sredini, jedni naspram drugih.
  const X0 = 84, COL = 84, BW = 76, BH = 25, ROW = 35;
  const colX = (levels, l, i) => { if (l <= 0) return X0 + i * COL + BW / 2; const kids = [2 * i, 2 * i + 1].filter((k) => k < levels[l - 1].length).map((k) => colX(levels, l - 1, k)); return kids.reduce((a, b) => a + b) / kids.length; };
  const MID = 5, rowY = (side, l) => (side === "m" ? 8 + (MID - 2 - l) * ROW : 8 + (MID + 1 + l) * ROW);
  /** Blokovi su „nivo −1“. `look(side, l, i)` vraća stanje, a `null` znači da polja još nema. */
  function drawSide(side, blocks, levels, look) {
    const out = [], links = [], y = (l) => rowY(side, l);
    out.push(strong(`${side}t`, 8, y(-1) + 17, side === "m" ? "ovde" : "tamo"));
    blocks.forEach((b, i) => { const s = look(side, -1, i); if (s !== null) out.push(mark.cell(`${side}b${i}`, X0 + i * COL, y(-1), BW, BH, b, { size: 13, state: s })); });
    levels.forEach((list, l) => list.forEach((h, i) => {
      const s = look(side, l, i); if (s === null) return;
      const x = colX(levels, l, i), down = l === 0 ? [x] : [2 * i, 2 * i + 1].filter((k) => k < levels[l - 1].length && look(side, l - 1, k) !== null).map((k) => colX(levels, l - 1, k));
      down.forEach((kx, k) => { const from = Math.max(x - 26, Math.min(x + 26, kx)); links.push(side === "m" ? mark.link(`${side}w${l}_${i}_${k}`, from, y(l) + BH, kx, y(l - 1), { state: s === "dim" ? "ghost" : "idle" }) : mark.link(`${side}w${l}_${i}_${k}`, from, y(l), kx, y(l - 1) + BH, { state: s === "dim" ? "ghost" : "idle" })); });
      out.push(mark.cell(`${side}h${l}_${i}`, x - 30, y(l), 60, BH, hex(h), { size: 14, state: s }));
    }));
    return [...links, ...out, ...(levels.length && look(side, 0, 0) !== null ? [label(`${side}h`, 8, y(0) + 17, "heševi", { size: 13 })] : [])];
  }
  const H = 392, foot = (list) => list.map((t, i) => (i ? label : strong)(`f${i}`, i ? W - 8 : 8, 384, t, i ? { anchor: "end" } : {}));
  const both = (f, { mine, theirs }, levels = Infinity) => { const cut = (b) => (levels ? levelsOf(b).slice(0, levels) : []); return [...drawSide("m", mine, cut(mine), f.look), ...drawSide("t", theirs, cut(theirs), f.look), ...foot(f.info)]; };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan broj kaže da se razlikuju, ali ne i gde", height: H,
    lead: "Isti podaci stoje na dva mesta, i negde se ne slažu. Slanje svega je skupo, a jedan heš za sve ne kaže gde je razlika. Slika pokazuje šta se dešava između te dve krajnosti.",
    article: [
      ["Šta se traži", `
        <p>Dve kopije istog niza blokova, na dva računara. Treba naći <b>redne brojeve blokova koji se razlikuju</b>, uz što manje podataka preko mreže. Tako rade popravka kopija u raspodeljenim bazama, provera rezervnih kopija i usklađivanje foldera.</p>
        <p>U poljima za unos su blokovi razdvojeni razmakom, isti broj na obe strane. Blok je ovde zapis poput ${code("ana:40")}, a u stvarnosti komad datoteke ili opseg redova tabele. Broje se od nule.</p>`],
      ["Šta je heš u ovoj priči", `
        <p>Broj stalne veličine, ovde 8 bajtova, izračunat iz celog sadržaja. Isti sadržaj uvek daje isti broj. Različit sadržaj <b>može</b> da da isti, ali slučajno retko: za 64 bita je to za jedan par oko 1 prema 1,8 · 10¹⁹, ako heš dobro meša. Na slici su prve četiri cifre od šesnaest, a poredi se ceo broj.</p>`],
      ["Ovaj heš nije kriptografski", `
        <p>Heš je na ovoj stranici napisan od nule, da bi se video ceo postupak. Otkriva <b>slučajnu</b> razliku, a ne i podmetnutu: test ${code("anyone_can_forge_this_hash")} u nekoliko redova napravi drugi blok sa istim hešom. Čim druga strana može da ima nameru, uzima se kriptografski heš, na primer SHA-256 ili BLAKE3, iz proverenog paketa. Stablo ostaje isto, a heš u njemu je tada 32 bajta umesto 8.</p>`],
      ["Ključno zapažanje", `
        <p>Heš može da se napravi i <b>od heševa</b>. Ako se heš para razlikuje, razlikuje se bar jedan iz para; ako je isti, istog su sadržaja oba. Zato jedan broj na vrhu odgovara za sve, a svaki ispod njega za svoj deo. Poredi se od vrha, a tamo gde su brojevi isti ne ide se dalje.</p>`],
    ],
    frames(input) {
      const { mine, theirs } = input, a = levelsOf(mine), b = levelsOf(theirs), top = a.length - 1, n = mine.length, diff = differ(input), f = [];
      const only = (l, paint) => (side, k, i) => (k === -1 ? "idle" : k === l ? paint(i) : null);
      f.push({ look: (s, l) => (l === -1 ? "idle" : null), info: [`dve kopije, po ${blocksN(n)}`], say: `Gore je kopija na ovom računaru, a dole na drugom. Svaka ima ${blocksN(n)}. Nijedna strana ne vidi drugu: sve što se sazna mora da pređe preko mreže.` });
      f.push({ look: (s, l, i) => (l !== -1 ? null : diff.includes(i) ? "compare" : "seen"), info: [`preko mreže: ${bytesN(size(theirs))}, sve`], say: `Najprostije je da druga strana pošalje sve. ${diff.length ? `Razlika je u ${diff.length === 1 ? "bloku" : "blokovima"} ${listOf(diff)}` : "Razlike nema"}, a poslato je svih ${bytesN(size(theirs))}. Za bazu od sto gigabajta je to sto gigabajta, i kad se razlikuje jedan red.` });
      for (let l = top; l >= 0; l--) {
        const bad = a[l].map((_, i) => i).filter((i) => a[l][i] !== b[l][i]);
        f.push({ look: only(l, (i) => (bad.includes(i) ? "compare" : "found")), info: [`heševa: ${a[l].length}, dakle ${bytesN(8 * a[l].length)}`, `različitih: ${bad.length}`], say: l === top ? `Druga krajnost: <b>jedan heš za sve</b>, 8 bajtova. ${bad.length ? "Brojevi se razlikuju, pa se zna da kopije nisu iste. Ne zna se gde." : "Brojevi su isti, pa su iste i kopije."}` : l === 0 ? `Heš za svaki blok kaže tačno gde${diff.length ? `: ${listOf(diff)}` : ", ovde nigde"}. Ali sada ih ima koliko i blokova, a svaki od njih putuje, i kad se slaže.` : `Po jedan heš na svakih ${2 ** l}: ${bad.length ? `razlika je samo ispod ${plural(bad.length, "istaknutog", "istaknutih", "istaknutih")}. Isti brojevi odgovaraju za cele svoje delove, i <b>ispod njih više ništa ne treba pitati</b>.` : "svi su isti."}` });
      }
      f.push({ look: (s, l, i) => { if (l === -1) return diff.includes(i) ? "compare" : "idle"; return a[l][i] === b[l][i] ? "dim" : "compare"; }, answer: answerOf(diff), info: [answerOf(diff)], say: `Svi ti redovi zajedno su stablo: svaki heš je napravljen od dva ispod sebe. Put do razlike ide samo kroz istaknute brojeve. Na ovoliko blokova ušteda je nikakva, ali na milion spisak svih heševa ima oko ${dots(8000000)} bajtova, a jedan put od korena do bloka <b>${dots(408)}</b>.` });
      return f;
    },
    draw: (f, input) => both(f, input),
  };

  // ---------- 1. pošalji sve ----------
  const whole = {
    id: "sve", tab: "1. Pošalji sve", name: "Pošalji sve", file: "whole", title: "Svaki blok putuje, i kad je isti", height: H,
    time: "O(bajtova)", space: "O(1)",
    lead: "Druga strana pošalje celu svoju kopiju, a ova je uporedi blok po blok.",
    pro: "Ništa se ne održava, a odgovor je siguran: porede se podaci, a ne heševi", con: "Promet je veličina svih podataka, ma koliko malo se razlikovalo",
    article: [
      ["Ideja", `<p>Poređenje bez ikakve pripreme. Ne postoji mogućnost da dva različita bloka prođu kao ista, jer se poredi svaki bajt.</p>`],
      ["Kad je dovoljno", `<ul><li>Podataka je malo: podešavanja, spisak od nekoliko stotina redova.</li><li>Obe kopije su na istom disku, pa mreže nema.</li><li>Kopija se ionako prenosi cela, na primer prvi put.</li></ul>`],
      ["Gde pukne", `<p>Kod provere koja se ponavlja. Kopije se obično slažu, pa se svake noći prenese sve da bi se saznalo da ne treba ništa. Uz to druga strana mora da pročita sve sa diska.</p>`],
      ["Detalji u Rustu", `<p>${code("a != b")} nad dva ${code("Vec<u8>")} prvo poredi dužine, pa sadržaj, i stoji u jednom operatoru. ${code("zip")} staje kod kraćeg niza, i to tiho; zato je na početku ${code("assert_eq!")} za broj blokova.</p>`],
    ],
    frames(input) {
      const { mine, theirs } = input, f = [], n = mine.length, found = []; let sent = 0;
      const look = (cur) => { const bad = [...found]; return (s, l, i) => (l !== -1 ? null : bad.includes(i) ? "compare" : i === cur ? "active" : i < cur ? "seen" : "idle"); };
      f.push({ look: look(-1), info: ["preko mreže: 0 bajtova"], hl: ["pub fn diff(mine: &[Vec<u8>], theirs: &[Vec<u8>]) -> Found {"], say: "Obe kopije, bez ikakvih heševa. Donji red će ceo preći preko mreže." });
      for (let i = 0; i < n; i++) {
        sent += theirs[i].length; const bad = mine[i] !== theirs[i]; if (bad) found.push(i);
        f.push({ look: look(i), info: [`preko mreže: ${bytesN(sent)}`, `različitih: ${found.length}`], hl: ["found.bytes += b.len();", bad ? "found.blocks.push(i);" : "if a != b {"], say: `Blok ${i} stiže, ${bytesN(theirs[i].length)}. ${bad ? `Ovde je ${LC.esc(mine[i])}, a stiglo je ${LC.esc(theirs[i])}: <b>razlika</b>.` : i === 0 ? "Isti je, pa je put bio uzalud, ali to se nije moglo znati unapred." : "Isti je."}` });
      }
      f.push({ look: look(n), info: [answerOf(found), `${bytesN(sent)}, 1 poruka`], answer: answerOf(found), hl: ["rounds: 1,"], say: `Odgovor: ${listOf(found)}. Prešlo je ${bytesN(sent)}, od toga ${bytesN(size(theirs.filter((t, i) => t === mine[i])))} za blokove koji su bili isti.` });
      return f;
    },
    draw: (f, input) => both(f, input, 0),
  };

  // ---------- 2. spisak heševa ----------
  const flat = {
    id: "spisak", tab: "2. Spisak heševa", name: "Spisak heševa", file: "flat", title: "Osam bajtova umesto celog bloka", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Svaka strana unapred izračuna heš svakog bloka. Preko mreže ide samo spisak brojeva, u jednoj poruci.",
    pro: "Jedna poruka, najkraći kod i najjeftinija izmena", con: "Promet i poređenje rastu sa brojem blokova, i kad se ništa ne razlikuje",
    article: [
      ["Ideja", `<p>Blok od 4.096 bajtova se zameni brojem od 8. Promet padne toliko puta, a dobije se isti odgovor, uz zanemarljivu mogućnost da se dva različita bloka slože u hešu.</p>`],
      ["Heš se čuva, ne računa ponovo", `<p>Kad bi se heševi računali pri svakom poređenju, obe strane bi čitale sve podatke. Zato ${code("set")} pri izmeni bloka odmah osveži njegov broj. Ako neko promeni podatke mimo toga, spisak laže, i to neprimetno.</p>`],
      ["Kada je bolji od stabla", `<p>Kad je razlika mnogo, ili kad je mreža daleka. Stablo štedi bajtove, ali za svaki nivo čeka odgovor, a spisak sve sazna jednom porukom. Računica je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kolika je greška", `<p>Za milion različitih blokova, uz heš koji dobro meša, verovatnoća da se bar jedan ne primeti je oko 10⁶ / 2⁶⁴. To važi za slučajne razlike; za namerne treba kriptografski heš.</p>`],
    ],
    frames(input) {
      const { mine, theirs } = input, a = mine.map(leafHash), b = theirs.map(leafHash), n = mine.length, f = [], found = [], sent = 8 * n;
      const look = (cur, hashes = true) => { const bad = [...found]; return (s, l, i) => (l === -1 ? (bad.includes(i) ? "compare" : "idle") : !hashes ? null : bad.includes(i) ? "compare" : i === cur ? "active" : i < cur ? "seen" : "idle"); };
      f.push({ look: look(-1, false), info: ["preko mreže: 0 bajtova"], hl: ["let hashes = blocks.iter().map(|b| hash(b)).collect();"], say: "Svaka strana računa heševe svojih blokova, za sebe. To se radi unapred i pri svakoj izmeni, a ne tek kad treba porediti." });
      f.push({ look: (s, l) => (l === -1 ? "idle" : s === "t" ? "active" : "idle"), info: [`preko mreže: ${bytesN(sent)}`, "1 poruka"], hl: ["bytes: 8 * other.hashes.len(),"], say: `Druga strana šalje ceo spisak: ${n} puta po 8, dakle ${bytesN(sent)}. ${sent > size(theirs) ? `Blokovi sa slike su kraći od svog heša (svi zajedno ${bytesN(size(theirs))}), pa bi ovde slanje svega bilo jeftinije. Pravi blokovi su veći od 8 bajtova.` : "Sami blokovi ostaju gde su."}` });
      for (let i = 0; i < n; i++) { const bad = a[i] !== b[i]; if (bad) found.push(i); f.push({ look: look(i), info: [`preko mreže: ${bytesN(sent)}`, `različitih: ${found.length}`], hl: ["let differs = pairs.enumerate().filter(|(_, (a, b))| a != b);"], say: `Blok ${i}: ${hex(a[i])} i ${hex(b[i])}. ${bad ? "Brojevi su različiti, pa su sigurno različiti i blokovi." : i === 0 ? "Isti su, pa se blokovi smatraju istim." : "Isti."}` }); }
      f.push({ look: look(n), info: [answerOf(found), `${bytesN(sent)}, 1 poruka`], answer: answerOf(found), hl: ["blocks: differs.map(|(i, _)| i).collect(),"], say: `Odgovor: ${listOf(found)}. Pregledani su svi brojevi, njih ${n}. ${found.length ? "" : "Za „sve je isto“ je bio potreban isti trud kao i za bilo koji drugi odgovor. "}Spisak ne ume da kaže „ovaj deo preskoči“.` });
      return f;
    },
    draw: (f, input) => both(f, input, 1),
  };

  // ---------- 3. Merkle tree ----------
  const T = { leaf: "let bottom = blocks.iter().map(|b| hash(LEAF, b)).collect();", up: "levels.push(below.chunks(2).map(parent).collect());", start: "let (mut bytes, mut rounds) = (8, 1);", root: "if self.root() != other.root() {", round: "rounds += 1;", ask: "bytes += 4;", cmp: "if a[kid] != b[kid] {", push: "next.push(kid);", stop: "if open.is_empty() {", done: "blocks: open," };
  const tree = {
    id: "stablo", tab: "3. Merkle tree", name: "Merkle tree", file: "tree", title: "Od korena naniže, samo tamo gde se ne slaže", height: H, best: true,
    time: "O(razlika · log n)", space: "O(n)",
    lead: "Heš para je napravljen od dva heša ispod, i tako do jednog korena. Prvo se porede koreni. Zatim se silazi nivo po nivo, ali samo ispod čvorova koji se razlikuju.",
    pro: "Promet zavisi od broja razlika, a ne od količine podataka; „sve je isto“ košta 8 bajtova", con: "Po jedna poruka za svaki nivo, i svaka izmena bloka osvežava ceo put do korena",
    article: [
      ["Ideja", `<p>Struktura se zove po Ralphu Merkleu. Donji nivo su heševi blokova, a svaki sledeći ima upola manje brojeva. Koren zavisi od svakog bajta u svakom bloku, pa je jedan broj dovoljan da potvrdi da su dve kopije iste.</p>`],
      ["Zašto se sme preskočiti", `<p>Ako su dva čvora ista, isti su i heševi od kojih su napravljeni, a time i svi blokovi ispod (do na slučajno poklapanje heševa). Obrnuto važi bez ograde: ako su čvorovi različiti, bar jedno dete je različito. Silazak zato nikad ne završi bez nalaza.</p>`],
      ["Šta putuje", `<p>Za svaki čvor koji se razlikuje pošalje se njegov redni broj, 4 bajta, a vrate se heševi njegova dva deteta, 16 bajtova. Za jednu razliku u 2²⁰ blokova to je 8 + 20 · 20 = 408 bajtova. Broj proverava test ${code("a_million_blocks")}. Poruka ovde znači pitanje i odgovor zajedno. Sami različiti blokovi se posle toga šalju u svakom od tri rešenja, pa nisu ubrojani.</p>`],
      ["List i čvor nisu isto", `<p>Heš lista i heš čvora počinju iz različitog stanja, ${code("LEAF")} i ${code("NODE")}. Bez toga bi blok čiji su sadržaj baš dva heša imao isti heš kao čvor iznad njih, pa bi drugačiji spisak blokova imao isti koren. RFC 6962 (Certificate Transparency) iz istog razloga ispred lista stavlja bajt 0, a ispred čvora 1. Slika je u tabu „Dublje“.</p>`],
      ["Zamka: neparan nivo", `<p>Kad nivo ima neparan broj čvorova, poslednji nema par. Ovde se penje <b>neizmenjen</b>. Primamljivo je udvojiti ga, ali tada spiskovi a, b, c i a, b, c, c imaju isti koren. Bitcoin računa baš tako, i komentar u njegovom kodu to navodi kao ozbiljnu manu (CVE-2012-2459), od koje se brani posebnom proverom.</p>`],
      ["Izmena", `<p>${code("set")} osveži heš bloka i po jedan heš na svakom nivou iznad. Ostali delovi stabla se ne diraju, isto kao kod ${page("data_structures/segment_tree", "segment tree-ja")}, samo što je ovde u čvoru heš umesto zbira. ${code("at & !1")} je levi iz para, a ${code("at ^ 1")} drugi iz para (${concept("xor", "XOR")}).</p>`],
      ["Šta je provereno", `<p>Test ${code("all_find_the_same_blocks")} za 1 do 1.000 blokova poredi sva tri rešenja, i proverava da stablo posle mnogo izmena na licu mesta ima isti koren kao stablo napravljeno iznova.</p>`],
    ],
    frames(input) {
      const { mine, theirs } = input, a = levelsOf(mine), b = levelsOf(theirs), top = a.length - 1, n = mine.length, f = [];
      const upTo = (k) => (s, l) => (l === -1 ? "idle" : l < k ? "seen" : l === k ? "active" : null);
      f.push({ look: upTo(0), info: ["preko mreže: 0 bajtova"], hl: [T.leaf], say: `Svaka strana za sebe računa heš svakog bloka. ${n} ${plural(n, "blok", "bloka", "blokova")}, ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      for (let l = 1; l <= top; l++) f.push({ look: upTo(l), info: ["preko mreže: 0 bajtova", `nivo ${l}, čvorova: ${a[l].length}`], hl: [T.up], say: `${l === 1 ? "Zatim heš svaka dva susedna heša" : l === top ? "I tako do vrha" : "Pa opet"}: ${a[l].length === 1 ? "ostao je jedan, <b>koren</b>" : `ostalo ih je ${a[l].length}`}.${a[l - 1].length % 2 ? " Poslednji nije imao par, pa se popeo neizmenjen." : ""}${l === top ? " Sve do sada je urađeno unapred, bez mreže." : ""}` });
      const state = {}, put = (l, i, s) => { state[`${l}_${i}`] = s; }, under = (l, i, s) => { put(l, i, s); if (l > 0) for (const k of [2 * i, 2 * i + 1]) if (k < a[l - 1].length) under(l - 1, k, s); if (l === 0) put(-1, i, s); };
      const view = () => { const now = { ...state }; return (s, l, i) => now[`${l}_${i}`] ?? "idle"; };
      let bytes = 8, rounds = 1, open = a[top][0] === b[top][0] ? [] : [0];
      const status = () => [`preko mreže: ${bytesN(bytes)}, poruka: ${rounds}`, `različitih čvorova: ${open.length}`];
      if (!open.length) under(top, 0, "dim"); put(top, 0, open.length ? "compare" : "found");
      f.push({ look: view(), info: status(), hl: [T.start, T.root], say: `Druga strana šalje samo svoj koren, 8 bajtova: ${hex(b[top][0])}. Ovde je ${hex(a[top][0])}. ${open.length ? "<b>Različiti su</b>, pa se silazi." : "<b>Isti su</b>, pa su iste i cele kopije. Ništa ispod se ne pita."}` });
      for (let l = top - 1; l >= 0 && open.length; l--) {
        rounds++; const next = [], same = []; let asked = 0;
        for (const p of open) { bytes += 4; put(l + 1, p, "seen"); for (const k of [2 * p, 2 * p + 1]) if (k < a[l].length) { bytes += 8; asked++; if (a[l][k] !== b[l][k]) { next.push(k); put(l, k, "compare"); if (l === 0) put(-1, k, "compare"); } else { under(l, k, "dim"); put(l, k, "found"); same.push(k); } } }
        const skipped = same.reduce((s, k) => s + Math.min(n, (k + 1) * 2 ** l) - k * 2 ** l, 0), before = open.length; open = next;
        f.push({ look: view(), info: status(), hl: [T.round, T.ask, T.cmp, T.push], say: `Nivo ${l}: ${before === 1 ? "traže se deca jednog čvora" : `traže se deca od ${before} ${plural(before, "čvora", "čvora", "čvorova")}`}, i ${plural(asked, "stiže", "stižu", "stiže")} ${asked} ${plural(asked, "heš", "heša", "heševa")}. Razlikuje se: ${next.length}. ${same.length ? `Isto je: ${same.length}, i time ${plural(skipped, "otpada", "otpadaju", "otpada")} ${blocksN(skipped)} odjednom.` : "Ništa nije isto, pa ništa ne otpada."}` });
      }
      const diff = open, flatBytes = 8 * n;
      f.push({ look: view(), info: [answerOf(diff), `${bytesN(bytes)}, poruka: ${rounds}`], final: true, answer: answerOf(diff), hl: [diff.length ? T.done : T.stop], say: `Odgovor: ${listOf(diff)}. Prešlo je ${bytesN(bytes)}, u ${rounds} ${plural(rounds, "poruci", "poruke", "poruka")}. ${!diff.length ? "Provera koja ne nađe ništa je najčešća, i ovde je najjeftinija." : bytes >= flatBytes ? `Spisak heševa bi ovde imao ${bytesN(flatBytes)} i jednu poruku, dakle nije lošiji: na malo blokova, ili kad je razlika mnogo, stablo ne štedi.` : `Spisak heševa bi imao ${bytesN(flatBytes)}.`}` });
      return f;
    },
    draw: (f, input) => both(f, input),
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["whole", "pošalji sve"], ["flat", "spisak heševa"], ["tree", "Merkle tree"]];
  const compare = {
    nLabel: "broj blokova",
    layouts: [["jedan", "razlikuje se jedan"], ["stoti", "razlikuje se svaki stoti"], ["svi", "razlikuju se svi"]],
    benchNote: "Nanosekunde za <b>celo poređenje</b> dve kopije, samo rad procesora, bez mreže. Blok ima 64 bajta, a heševi su već izračunati na obe strane. Različiti blokovi se razlikuju u jednom bajtu. Bajtovi i poruke u tabelama ispod su prebrojani, a ne mereni. Medijana do 9 krugova od po najmanje 5 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Merkle tree",
    verdict(bench, num) {
      const M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : ns < 1e9 ? `${r(ns / 1e6)} ms` : `${r(ns / 1e9)} s`), size = (b) => (b < 1e4 ? `${num(Math.round(b))} B` : b < 1e6 ? `${r(b / 1e3)} kB` : `${r(b / 1e6)} MB`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const times = [["jedan", "razlikuje se jedan"], ["stoti", "svaki stoti"], ["svi", "svi"]], line = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`, head = `<thead><tr><th></th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead>`;
      const one = at(bench.jedan, M), all = at(bench.svi, M), sent = at(bench.promet_jedan, M), sentAll = at(bench.promet_svi, M), change = at(bench.izmena, M), make = at(bench.pravljenje, M), small = at(bench.promet_jedan, 100);
      // Računica, a ne merenje: 100 Mbit/s, i čekanje odgovora po poruci.
      const net = (bytes, rounds, wait) => ((bytes * 8) / 1e8) * 1e9 + rounds * wait * 1e6, row = (name, wait) => `<tr><td>${name}</td><td>${t(net(sent.whole, 1, wait))}</td><td>${t(net(sent.flat, 1, wait))}</td><td>${t(net(sent.tree, sent.poruka, wait))}</td></tr>`;
      return `<p>Milion blokova od 64 bajta. Preko mreže prelazi:</p>
        <table>${head}<tbody>${times.map(([k, name]) => line(name, at(bench[`promet_${k}`], M), size)).join("")}</tbody></table>
        <p>Rad procesora za isto poređenje, izmereno:</p>
        <table>${head}<tbody>${times.map(([k, name]) => line(name, at(bench[k], M), t)).join("")}</tbody></table>
        <p>Kopije se u redovnom radu slažu, ili se razlikuju na nekoliko mesta. Tada Merkle tree šalje ${size(sent.tree)} umesto ${size(sent.flat)} kod spiska i ${size(sent.whole)} kod slanja svega, a poređenje traje ${t(one.tree)} umesto ${t(one.flat)}, odnosno ${t(one.whole)}.</p>
        <ul><li><b>Gde gubi, broj poruka:</b> za svaki nivo se čeka odgovor, ovde ${sent.poruka} poruka prema jednoj. Računica za jednu razliku, uz vezu od 100 Mbit/s (računato, a ne izmereno):
        <table>${head}<tbody>${row("odgovor stiže za 1 ms", 1)}${row("odgovor stiže za 50 ms", 50)}</tbody></table>${net(sent.tree, sent.poruka, 50) > net(sent.flat, 1, 50) ? "Na dalekoj vezi je spisak heševa brži, iako šalje mnogo više. Lek je da se odjednom traži nekoliko nivoa; piše u „Šta je izostavljeno“." : "I na dalekoj vezi je stablo ovde brže."}</li>
        <li><b>Gde gubi, razlikuje se mnogo:</b> kad su svi blokovi različiti, stablo šalje ${size(sentAll.tree)} umesto ${size(sentAll.flat)}, i u odnosu na spisak radi ${versus(all.tree, all.flat)}. Obiđe se celo, uz redne brojeve i unutrašnje čvorove koje spisak nema.</li>
        <li><b>Gde gubi, izmena bloka:</b> ${t(change.tree)} prema ${t(change.flat)} kod spiska, jer se osvežava ceo put. Pravljenje celog stabla je skoro isto kao pravljenje spiska: ${t(make.tree)} prema ${t(make.flat)} po bloku.</li>
        <li><b>Malo blokova:</b> na ${num(100)} je ${num(small.tree)} prema ${num(small.flat)} bajtova. I ceo spisak staje u jedan mrežni paket, pa ušteda ne znači ništa, a stablo traži ${small.poruka} poruka umesto jedne.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Slanje svega i spisak heševa rastu sa brojem blokova u sva tri rasporeda. Kod stabla se linija menja sa brojem <b>razlika</b>: za jednu je skoro ravna, a za sve je iznad spiska. To je cela razmena: plaća se po razlici umesto po bloku, i ta cena po komadu je veća.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>podaci i mreža</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>malo podataka, ili jedna provera</td><td>pošalji sve</td></tr>
        <tr><td>do nekoliko hiljada blokova, ili daleka veza</td><td>spisak heševa</td></tr>
        <tr><td>mnogo blokova koji se obično slažu, provera se ponavlja</td><td>Merkle tree</td></tr>
        <tr><td>treba dokazati da je jedan blok unutra, a druga strana nema podatke</td><td>Merkle tree sa kriptografskim hešom</td></tr>
        <tr><td>pita se samo da li su iste</td><td>jedan heš za sve</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pošalji sve</th><th>spisak</th><th>Merkle tree</th></tr></thead><tbody>
        <tr><td>ubaci blok u sredinu</td><td>ništa</td><td>svi iza se pomere, pa se svi „razlikuju“</td><td>isto; zato se blokovi vezuju za <b>opseg ključeva</b>, a ne za redni broj</td></tr>
        <tr><td>dodaj blok na kraj</td><td>ništa</td><td>${code("push")}</td><td>osveži desnu ivicu stabla; ovde nije napisano</td></tr>
        <tr><td>dokaži da je blok unutra</td><td>pošalji sve</td><td>pošalji ceo spisak</td><td>${code("proof")}: jedan heš po nivou</td></tr>
        <tr><td>druga strana može da laže</td><td>porede se podaci, pa je svejedno</td><td colspan="2">kriptografski heš, a koren mora da stigne od nekoga kome se veruje</td></tr>
        <tr><td>tri kopije</td><td>svako svakome</td><td>svako svakome spisak</td><td>prvo tri korena; silazi se samo za par koji se ne slaže</td></tr></tbody></table>`],
      ["Gde se sreće", `
        <p>Apache Cassandra pri popravci poredi podatke kopija pomoću Merkle stabala; dokumentacija ih opisuje kao hijerarhiju heševa. Certificate Transparency ih koristi za javni dnevnik sertifikata: neko ko ima samo koren može da proveri da je sertifikat upisan. Git čuva folder kao objekat sa heševima svojih datoteka i podfoldera, pa se dva stanja projekta porede tako što se isti heš foldera preskoči ceo.</p>
        <p><a href="https://cassandra.apache.org/doc/latest/cassandra/managing/operating/repair.html">Cassandra: Repair</a>, <a href="https://www.rfc-editor.org/rfc/rfc6962">RFC 6962</a>, <a href="https://git-scm.com/book/en/v2/Git-Internals-Git-Objects">Git Objects</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Više nivoa u jednoj poruci.</b> Kreni od nivoa sa 1.024 čvora: prva poruka je oko 8 kB, ali otpada prvih deset čekanja. Isto stablo, drugačiji razgovor; nije mereno ovde.</li>
        <li><b>Više dece po čvoru.</b> Sa šesnaestoro je nivoa četiri puta manje, a po nivou se šalje šesnaest heševa. Ista razmena bajtova za čekanje.</li>
        <li><b>Spisak izmena.</b> Ako svaka strana pamti šta je menjano od poslednjeg usklađivanja, poređenje ne treba. Ne pomaže kad je razlika nastala mimo programa, na primer zbog greške na disku.</li>
        <li><b>Klizni heš.</b> Kad su delovi pomereni a ne izmenjeni, blokovi se traže na svakom mestu, uz ${concept("kotrljajuci-hes", "kotrljajući heš")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const PH = 214;
  const proof = {
    label: "dokaz za jedan blok iz gornje kopije", height: PH,
    frames({ mine, theirs }) {
      const a = levelsOf(mine), first = differ({ mine, theirs })[0] ?? 0, n = mine.length, f = [], used = {}; let i = first, count = 0;
      const snap = (o) => f.push({ used: { ...used }, ...o });
      used[`-1_${i}`] = "active"; used[`0_${i}`] = "active";
      snap({ t: "strana koja proverava ima samo koren i blok", say: `Neko ko <b>nema podatke</b>, a ima koren kome veruje, dobija blok ${i}, ${LC.esc(mine[i])}, i tvrdnju da je unutra. Heš bloka računa sam: ${hex(a[0][i])}.` });
      for (let l = 0; l < a.length - 1; l++) {
        const other = i ^ 1;
        if (other < a[l].length) { used[`${l}_${other}`] = "compare"; count++; }
        const up = i >> 1; used[`${l + 1}_${up}`] = "active";
        snap({ t: `dokaz do sada: ${count} ${plural(count, "heš", "heša", "heševa")}, ${bytesN(8 * count)}`, say: other < a[l].length ? `Uz dokaz stiže sused ${hex(a[l][other])}, i podatak da stoji ${other < i ? "levo" : "desno"}. Od para se dobija ${hex(a[l + 1][up])}.` : `Ovaj čvor nema suseda, pa se penje neizmenjen, i dokaz za taj nivo nema ništa.` });
        i = up;
      }
      used[`${a.length - 1}_0`] = "found";
      snap({ t: `dokaz: ${bytesN(8 * count)}, blokova: ${n}`, say: `Izračunat je isti koren, pa je blok zaista bio u spisku. Od ${blocksN(n)} ${plural(n, "viđen", "viđena", "viđeno")} je samo jedan. Za milion blokova dokaz ima 20 heševa. Ovo vredi <b>samo sa kriptografskim hešom</b>; sa ovim sa stranice bi se lažan blok lako namestio.` });
      return f;
    },
    draw: (f, { mine }) => [...drawSide("m", mine, levelsOf(mine), (s, l, i) => f.used[`${l}_${i}`] ?? "dim"), label("pt", 8, 204, f.t)],
  };
  const HA = leafHash("a"), HB = leafHash("b"), PAIR = [...numBytes(HA), ...numBytes(HB)], BARE = hashBytes(0n, PAIR), TAGGED = hashBytes(NODE, PAIR);
  const domain = {
    label: "blokovi a i b, i jedan podmetnut blok", height: 240,
    frames: () => [
      { k: 0, say: "Levo je pošteno stablo: heševi blokova a i b, i njihov roditelj. Zamislimo prvo da se list i čvor računaju <b>na isti način</b>." },
      { k: 1, say: "Desno je drugi spisak, sa jednim jedinim blokom. Sadržaj tog bloka je 16 bajtova: baš heš od a i heš od b, jedan do drugog." },
      { k: 2, say: `Njegov heš je isti kao roditelj levo, ${hex(BARE)}. Dva različita spiska imaju <b>isti koren</b>, i to bez ikakvog probijanja heša: isti ulaz je dao isti izlaz.` },
      { k: 3, say: `Kad čvor kreće iz drugog početnog stanja nego list, isti bajtovi daju ${hex(TAGGED)} kao čvor, a ${hex(BARE)} kao blok. Koreni se razlikuju. Cena je jedna konstanta.` },
    ],
    draw(f) {
      const top = f.k === 3 ? TAGGED : BARE, bad = f.k === 2 ? "compare" : f.k === 3 ? "found" : "idle";
      return [strong("l", 60, 24, "spisak: a, b"), mark.cell("r", 140, 46, 80, 32, hex(top), { size: 15, state: bad }), mark.link("w1", 160, 78, 110, 118), mark.link("w2", 200, 78, 250, 118), mark.cell("ha", 70, 118, 80, 32, hex(HA), { size: 15, state: f.k === 1 ? "active" : "idle" }), mark.cell("hb", 210, 118, 80, 32, hex(HB), { size: 15, state: f.k === 1 ? "active" : "idle" }), mark.link("w3", 110, 150, 110, 180), mark.link("w4", 250, 150, 250, 180), mark.cell("a", 80, 180, 60, 30, "a", { size: 15 }), mark.cell("b", 220, 180, 60, 30, "b", { size: 15 }),
        ...(f.k ? [strong("p", 430, 24, "spisak: jedan blok od 16 bajtova"), mark.cell("fb", 470, 180, 190, 30, `${hex(HA)}…${hex(HB)}…`, { size: 15, state: f.k === 1 ? "active" : "idle" })] : []), ...(f.k > 1 ? [mark.link("w5", 565, 78, 565, 180), mark.cell("fr", 525, 46, 80, 32, hex(BARE), { size: 15, state: f.k === 2 ? "compare" : "idle" })] : [])];
    },
  };
  const odd = {
    label: "tri bloka, pa isti spisak sa ponovljenim poslednjim", height: 250,
    frames: () => [
      { twin: true, k: 0, say: "Tri bloka: c nema par. Jedno rešenje je da se <b>udvoji</b>, pa se računa heš para (c, c)." },
      { twin: true, k: 1, say: "Drugi spisak zaista ima četiri bloka, sa c dvaput. Na nivou iznad su potpuno isti brojevi, pa je isti i koren. Stablo ne razlikuje dva različita spiska." },
      { k: 1, say: "Kad se c umesto toga penje neizmenjen, levo je u drugom nivou heš bloka c, a desno heš para. Koreni su različiti, kako i treba." },
    ],
    draw(f) {
      const h = ["a", "b", "c"].map(leafHash), cc = pairHash(h[2], h[2]), ab = pairHash(h[0], h[1]), left = f.twin ? cc : h[2], rootL = pairHash(ab, left), rootR = pairHash(ab, cc), same = f.k === 1 ? (rootL === rootR ? "compare" : "found") : "idle";
      const one = (key, x, names, second, root) => { const X = names.map((_, i) => x + i * 80), out = [mark.cell(`${key}r`, x + 88, 40, 72, 30, hex(root), { size: 15, state: same }), mark.link(`${key}1`, x + 105, 70, x + 72, 100), mark.link(`${key}2`, x + 143, 70, names.length > 3 ? x + 232 : x + 192, 100), mark.cell(`${key}ab`, x + 36, 100, 72, 30, hex(ab), { size: 15 }), mark.cell(`${key}s`, names.length > 3 ? x + 196 : x + 156, 100, 72, 30, hex(second), { size: 15, state: f.k ? same : "active" })];
        names.forEach((t, i) => { const up = i < 2 ? x + 54 + i * 36 : names.length > 3 ? x + 214 + (i - 2) * 36 : x + 192; out.push(mark.link(`${key}w${i}`, up, 130, X[i] + 32, 160), mark.cell(`${key}h${i}`, X[i], 160, 64, 28, hex(h["abc".indexOf(t)]), { size: 14, sub: t })); }); return out; };
      return [strong("t", 20, 22, f.twin ? "poslednji se udvoji" : "poslednji se penje sam"), ...one("l", 20, ["a", "b", "c"], left, rootL), ...(f.k ? one("d", 400, ["a", "b", "c", "c"], cc, rootR) : [])];
    },
  };
  const deep = {
    title: "Merkle tree: šta koren obećava",
    figures: { "Dokaz da je blok unutra": proof, "List nije čvor": domain, "Neparan broj čvorova": odd },
    article: [
      ["Čemu služi", `<p>Za podatke kojih je mnogo, a treba potvrditi da su isti ili naći gde nisu: kopije delova baze, rezervne kopije, preuzimanje velike datoteke deo po deo, stanja projekta u verzijama. I za slučaj kada druga strana <b>nema</b> podatke, nego samo koren.</p>`],
      ["Dokaz da je blok unutra", `<p>Funkcije ${code("proof")} i ${code("verify")} su u kodu trećeg rešenja. Dokaz su susedi na putu do korena, najviše log₂ n heševa. Podatak o strani je deo dokaza, jer heš para (a, b) i heš para (b, a) nisu isti. Test ${code("proofs")} za sve veličine do 39 proverava da pravi dokaz prolazi, a da ne prolaze tuđ blok i zamenjene strane.</p>`],
      ["List nije čvor", `<p>Napad sa slike ne traži da se heš probije, pa ga ne sprečava ni najjači heš. Sprečava ga oznaka vrste. Isto pravilo važi šire: kad se istim hešom računaju dve vrste stvari, svaka treba svoju oznaku. Test ${code("a_pair_of_hashes_is_not_a_block")} proverava da podmetnut blok ovde ne prolazi.</p>`],
      ["Neparan broj čvorova", `<p>Oba načina su „tačna“ za poređenje dve kopije sa istim brojem blokova. Razlika se vidi tek kad se broj blokova ne proverava posebno. Test ${code("a_repeated_tail_changes_the_root")} čuva od te greške.</p>`],
      ["Analogija", `<p>Dva primerka iste knjige, jedan malo izmenjen. Na kraju svake knjige je zbirni broj cele knjige, na kraju poglavlja zbirni broj poglavlja, a na dnu strane broj strane. Dvoje telefonom prvo uporede broj knjige, pa poglavlja, i otvore samo poglavlje koje se ne slaže. Posle nekoliko pitanja su na pravoj strani, a pročitane su samo cifre.</p>`],
      ["Kako se implementira", `<ol><li>Odredi blok. Manji blok znači manje suvišnog slanja kad se razlika nađe, a više heševa.</li><li>Vezuj blok za nešto što se ne pomera: opseg ključeva ili mesto u datoteci, a ne redni broj u spisku koji raste u sredini.</li><li>Nivoi neka budu obični nizovi; deca čvora i su na 2i i 2i + 1.</li><li>Odvoj heš lista od heša čvora, i odluči šta se radi sa neparnim.</li><li>Osveži put pri svakoj izmeni bloka, ili označi blok kao zastareo i osveži sve takve pre poređenja.</li><li>Testiraj da izmena na licu mesta daje isti koren kao pravljenje iznova.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> potvrda da su dve velike kopije iste je jedan broj.</li><li><b>Za:</b> blokovi se proveravaju nezavisno jedan od drugog, pa se preuzeti blok potvrdi čim stigne, a ne tek na kraju.</li><li><b>Protiv:</b> svaka izmena menja koren, pa se poređenje mora raditi nad nekim zamrznutim stanjem; inače se „razlikuje“ i ono što samo još nije stiglo.</li><li><b>Protiv:</b> bez dobrog heša su sva obećanja prazna.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: isto stablo nad nizom, sa zbirom ili najmanjim umesto heša.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: heš služi da se nađe mesto; tamo je poklapanje obična stvar, pa se ključ uvek uporedi.</li><li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: takođe odgovara „sigurno nije“ ili „verovatno jeste“ iz malo memorije.</li><li><b>${page("data_structures/persistent_vector", "Persistent vector")}</b>: izmena takođe pravi samo nov put do korena, pa nov i stari koren mogu da postoje zajedno.</li></ul>`],
    ],
  };

  const SAFE = /^[\x21-\x7e]+$/;
  LC.start({
    title: "Merkle tree", group: "Hashing", home: "data_structures/index.html", strict: true, date: "2026-12-30",
    summary: "Gde se dve velike kopije razlikuju: heš para heševa, do jednog korena, pa se silazi samo ispod čvorova koji se ne slažu.",
    input: {
      fields: [{ id: "mine", label: "ova kopija", size: 62 }, { id: "theirs", label: "druga kopija", size: 62 }],
      presets: [
        { label: "Dve cifre su zamenile mesta", values: { mine: "ana:40 boro:15 ceca:70 dule:22 ema:90 fica:31 goca:8 hana:64", theirs: "ana:40 boro:15 ceca:70 dule:22 ema:90 fica:13 goca:8 hana:64" } },
        { label: "Sve je isto: 8 bajtova", values: { mine: "ana:40 boro:15 ceca:70 dule:22 ema:90 fica:31 goca:8 hana:64", theirs: "ana:40 boro:15 ceca:70 dule:22 ema:90 fica:31 goca:8 hana:64" } },
        { label: "Sve se razlikuje: stablo gubi", values: { mine: "a1 b1 c1 d1 e1 f1 g1 h1", theirs: "a2 b2 c2 d2 e2 f2 g2 h2" } },
        { label: "Pet blokova: jedan nema par", values: { mine: "red:1 red:2 red:3 red:4 red:5", theirs: "red:1 red:2 red:3 red:4 red:6" } },
        { label: "Dve razlike u dva kraja", values: { mine: "p0 p1 p2 p3 p4 p5 p6 p7", theirs: "p0 xx p2 p3 p4 p5 yy p7" } },
      ],
      parse(v) {
        const list = (s) => s.trim().split(/\s+/).filter(Boolean), mine = list(v.mine), theirs = list(v.theirs);
        for (const t of [...mine, ...theirs]) if (t.length > LONG || !SAFE.test(t)) throw new Error(`Blok „${t}“: najviše ${LONG} znakova, bez naših slova.`);
        if (mine.length !== theirs.length) throw new Error(`Obe kopije moraju da imaju isti broj blokova, a sada je ${mine.length} i ${theirs.length}.`);
        if (mine.length < 2 || mine.length > MOST) throw new Error(`Za prikaz treba od 2 do ${MOST} blokova.`);
        return { mine, theirs };
      },
      random(rnd) {
        const d = (n) => Math.floor(rnd() * n), word = () => Array.from({ length: 1 + d(LONG) }, () => "abcdefgh0123:"[d(13)]).join(""), n = 2 + d(MOST - 1), mine = Array.from({ length: n }, word), share = [0, 0.2, 0.5, 1][d(4)];
        return { mine, theirs: mine.map((t) => (rnd() < share ? word() : t)) };
      },
      /** Nezavisno od scena: poređenje samih blokova, bez heševa. */
      valid({ mine, theirs }, ans) {
        const out = []; for (let i = 0; i < mine.length; i++) if (mine[i] !== theirs[i]) out.push(i);
        return ans === `razlikuju se blokovi: ${out.join(", ") || "nijedan"}`;
      },
    },
    scenes: [task, whole, flat, tree], compare, deep,
  });
})();
