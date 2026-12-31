// Minimal perfect hash: heš bez sudara za skup reči koji se zna unapred. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const words = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;

  // ---------- isti heš i ista mesta kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, MUL = 0xd6e8feb86659fd93n;
  const hash = (w) => { let h = 0xcbf29ce484222325n; for (const c of w) h = ((h ^ BigInt(c.charCodeAt(0))) * 0x100000001b3n) & M64; h = ((h ^ (h >> 32n)) * MUL) & M64; return h ^ (h >> 32n); };
  const scale = (x, n) => Number(((x >> 32n) * BigInt(n)) >> 32n);
  const spot = (h, seed, n) => { const x = ((h ^ BigInt(seed)) * 0x9e3779b97f4a7c15n) & M64; return scale(((x ^ (x >> 32n)) * MUL) & M64, n); };
  /** Prvo seme (od `from`) sa kojim heševi u `n` mesta nemaju sudar. */
  const clean = (hs, seed, n) => { const seen = new Set(); return hs.every((h) => { const at = spot(h, seed, n); return !seen.has(at) && seen.add(at); }); };
  const firstClean = (hs, n) => { let s = 0; while (!clean(hs, s, n)) s++; return s; };

  // ---------- odgovori ----------
  const valueOf = (list, w) => { const i = list.indexOf(w); return i < 0 ? "nema" : String(i + 1); };
  const answerOf = (got) => got.map(([w, v]) => `${w}: ${v}`).join(", ");
  const expected = ({ list, ask }) => answerOf(ask.map((w) => [w, valueOf(list, w)]));
  const head = (f) => [strong("top", 16, 26, f.top), ...(f.right ? [strong("cnt", W - 16, 26, f.right, { anchor: "end" })] : [])];
  const foot = (f, y) => label("out", 16, y, f.got?.length ? answerOf(f.got) : "odgovora još nema");
  const pct = (x) => `${(x < 0.01 ? (x * 100).toFixed(2) : String(Math.round(x * 100))).replace(".", ",")} %`;

  // ---------- zadatak ----------
  const chance = (k, n) => Array.from({ length: k }, (_, i) => (n - i) / n).reduce((a, b) => a * b, 1);
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Reči se znaju unapred. Zašto onda uopšte ima sudara?", height: 262,
    lead: "Skup reči je poznat dok se program piše i nikad se ne menja. Traži se heš koji svaku šalje na njeno mesto, bez ijednog sudara i bez ijednog praznog mesta. Slika pokazuje šta se desi kad se takav heš traži nasumice.",
    article: [
      ["Šta se traži", `
        <p>Za n zadatih reči napraviti tabelu u kojoj ${code("get(reč)")} vraća broj te reči, a za svaku drugu reč ${code("None")}. Tabela se napravi jednom, i posle se samo čita. Vrednost je ovde redni broj reči u unosu.</p>
        <p>Takvi skupovi su česti: ključne reči jezika, imena polja u protokolu, oznake država i valuta, nazivi ikona u aplikaciji, rečnik za jednu verziju programa.</p>`],
      ["Šta tu obična tabela radi suvišno", `
        <p>${page("data_structures/hash_map", "Hash map")} mora da bude spremna na svaki ključ koji će tek doći. Zato drži prazna mesta i ima pravilo za sudare. Kad se svi ključevi znaju, nijedno ni drugo nije potrebno, ako se nađe pravi heš.</p>
        <p>Heš bez sudara za dati skup zove se <b>savršen</b>. Ako uz to nema nijednog praznog mesta, <b>minimalan</b> je.</p>`],
      ["Zašto ne može nasumice", `
        <p>Heš sa semenom daje onoliko različitih rasporeda koliko ima semena. Od svih n<sup>n</sup> načina da se n reči rasporedi na n mesta, samo je n! bez sudara. U proseku zato treba n<sup>n</sup>/n! pokušaja: 416 za osam reči, a već za dvadeset 43 miliona. Taj broj se pri svakoj novoj reči poveća skoro e puta.</p>`],
      ["Ključno zapažanje", `
        <p>Teško je razdvojiti <b>sve odjednom</b>, a lako <b>nekoliko</b>. Četiri reči na osam mesta padnu bez sudara u 41 % pokušaja. Svako rešenje ovde na neki način pretvara jedan veliki problem u mnogo malih, ili plaća memorijom da bi veliki postao lak.</p>`],
    ],
    frames(input) {
      const { list } = input, n = list.length, hs = list.map(hash), f = [];
      const at = (seed) => { const t = Array.from({ length: n }, () => []); hs.forEach((h, i) => t[spot(h, seed, n)].push(list[i])); return t; };
      const lost = (t) => t.filter((c) => c.length > 1).length, free = (t) => t.filter((c) => !c.length).length;
      const first = at(0), found = firstClean(hs, n), text = (t) => (lost(t) ? `mesta sa sudarom: ${lost(t)}` : "bez sudara");
      f.push({ t: first, top: `seme 0: ${words(n)} na ${n} mesta`, right: text(first), say: `Heš svakoj reči daje jedno od ${n} mesta, a <b>seme</b> je broj koji se umeša u računicu. ${lost(first) ? `Sa semenom 0 je praznih mesta ${free(first)}, a na nekim stoji više reči.` : "Sa semenom 0 je slučajno odmah sve na svom mestu."}` });
      const second = at(1); f.push({ t: second, top: `seme 1: istih ${n} mesta`, right: text(second), say: `Drugo seme, sasvim drugačiji raspored. ${lost(second) ? `Opet sudari: ${second.filter((c) => c.length > 1).map((c) => c.join(" i ")).join("; ")}.` : "Ovog puta nema sudara."}` });
      if (found > 1) f.push({ t: at(found), top: `seme ${found}: prvo bez sudara`, right: `pokušaja: ${found + 1}`, say: `Prvo seme sa kojim ${words(n)} stane bez sudara je <b>${found}</b>. Za ovako mali skup to je izvodljivo.` });
      else f.push({ t: at(found), done: true, top: `prvo seme bez sudara: ${found}`, right: `pokušaja: ${found + 1}`, say: `Ovde je pomoglo već seme ${found}. To je sreća malog skupa.` });
      f.push({ bars: "tries", top: "koliko pokušaja treba u proseku", say: `Za osam reči oko 416, za dvanaest 18.614, za šesnaest 881.658, a za dvadeset <b>43 miliona</b>. Još malo i ni najbrži računar ne bi stigao da nađe takvo seme.` });
      f.push({ bars: "groups", top: "nekoliko reči na 8 mesta: koliko često nema sudara", answer: expected(input), say: `Ali dve reči na osam mesta se mimoiđu u 88 % slučajeva, tri u 66 %, a četiri u 41 %. Male grupe se razdvajaju lako. Na tome počivaju rešenja koja slede. Tačni odgovori za unos: ${expected(input)}.` });
      return f;
    },
    draw(f) {
      if (f.bars) { const rows = f.bars === "tries" ? [["8 reči", 416, "416"], ["12 reči", 18614, "18.614"], ["16 reči", 881658, "881.658"], ["20 reči", 43099805, "43.099.805"]].map(([a, v, t]) => [a, Math.log10(v) * 60, t]) : [2, 3, 4, 8].map((k) => [`${k} reči`, chance(k, 8) * 500, pct(chance(k, 8))]);
        return [strong("top", 16, 26, f.top), ...rows.flatMap(([a, w, t], i) => [label(`n${i}`, 24, 72 + i * 46, a), mark.cell(`b${i}`, 110, 52 + i * 46, 4 + w, 30, "", { state: f.bars === "tries" ? "compare" : i === 3 ? "compare" : "found" }), strong(`v${i}`, 126 + w, 72 + i * 46, t)]), ...(f.bars === "tries" ? [label("lg", 24, 250, "dužina trake je broj cifara: svaki korak udesno je deset puta više", { size: 13 })] : [])]; }
      const n = f.t.length, w = Math.min(88, 720 / n);
      return [...head(f), ...f.t.flatMap((c, i) => [label(`i${i}`, 20 + i * w + w / 2 - 2, 58, String(i), { anchor: "middle", size: 12 }), mark.cell(`s${i}`, 20 + i * w, 66, w - 6, 152, "", { state: c.length > 1 ? "compare" : c.length ? "found" : "ghost" }), ...c.slice(0, 5).map((x, k) => mark.text(`w${x}`, 20 + i * w + (w - 6) / 2, 88 + k * 28, k === 4 && c.length > 5 ? `još ${c.length - 4}` : x, { anchor: "middle", size: 14 }))]), label("lg", 16, 248, f.done ? "svaka reč ima svoje mesto" : "prazno mesto je isprekidano")];
    },
  };

  // ---------- 1. jedno seme ----------
  const GX = (i) => 4 + (i % 16) * 47, GY = (i, y0) => y0 + Math.floor(i / 16) * 38;
  const grid = (f, y0, total) => Array.from({ length: total }, (_, i) => mark.cell(`g${i}`, GX(i), GY(i, y0), 45, 32, f.t[i] ?? "", { size: 12, state: f.look?.[i] ?? (f.t[i] ? "idle" : "ghost") }));
  const one = {
    id: "jedno-seme", tab: "1. Jedno seme", name: "Jedno seme, n² mesta", file: "one_seed", title: "Dovoljno veliku tabelu je lako pogoditi", height: 250,
    time: "O(dužina reči)", space: "O(n²)",
    lead: "Ako tabela ima n² mesta umesto n, svako drugo seme u proseku prođe bez sudara. Traži se redom, a posle se pamti samo jedan broj.",
    pro: "Najmanje koda i najkraći put: jedno mesto i jedno poređenje", con: "Memorija raste kao kvadrat, pa je samo za male skupove",
    article: [
      ["Ideja", `
        <p>Proba se seme 0, pa 1, pa 2, sve dok sve reči ne padnu na različita mesta. To je isto traženje kao u zadatku, ali sa mnogo više mesta, pa se završi odmah.</p>`],
      ["Zašto baš n² mesta", `
        <p>Parova reči ima n(n − 1)/2, a svaki par se sudari sa verovatnoćom 1/n². Očekivani broj sudara je zato manji od ½, pa je bez sudara <b>više od polovine</b> semena. U proseku su dovoljna manje od dva pokušaja, ma koliki n bio.</p>
        <p>To je ista računica kao za rođendane: sudari postanu verovatni čim je broj reči blizu korena iz broja mesta.</p>`],
      ["Zašto poređenje ostaje", `
        <p>Heš je savršen samo za reči iz skupa. Nepoznata reč takođe dobije neko mesto, i na njemu može da stoji tuđa. Zato ${code("get")} uvek uporedi reč. Bez toga bi nepoznata reč dobila nečiju vrednost, i to bez ikakvog znaka greške.</p>`],
      ["Kad je dovoljno", `
        <p>Za desetak reči tabela ima stotinu mesta i niko je neće primetiti. Za hiljadu ih je milion, od kojih je 999.000 praznih. Za sto hiljada ih je deset milijardi.</p>
        <p>Za male skupove se u praksi često traži i manja tabela: kreće se od n mesta, i veličina se poveća tek kad dovoljno semena propadne.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("find_map")} proba semena redom i vrati prvu tabelu koja uspe. ${code("return None")} unutar zatvorenja znači samo „ovo seme ne valja“.</li>
        <li>${code("slot.replace(...)")} upiše par i vrati ono što je tu bilo. Ako je bilo nešto, to je sudar.</li>
        <li>${code("(*self.slots.get(at)?)?")}: prvi upitnik je za praznu tabelu, a drugi za prazno mesto.</li>
        <li>Ista reč dvaput se sudari sa svakim semenom. Zato postoji granica od hiljadu pokušaja, i ${code("new")} tada vrati ${code("None")}.</li></ul>`],
    ],
    frames(input) {
      const { list, ask } = input, n = list.length, size = n * n, hs = list.map(hash), good = firstClean(hs, size), f = [], got = [];
      let t = Array(size).fill(null);
      const snap = (o) => f.push({ t: [...t], got: [...got], right: `mesta: ${size}, reči: ${n}`, ...o });
      snap({ top: `${n}² = ${size} mesta`, hl: ["let size = pairs.len() * pairs.len();"], say: `Za ${words(n)} se uzima ${size} mesta. Većina će ostati prazna, i to je cena.` });
      const shown = good <= 3 ? Array.from({ length: good + 1 }, (_, i) => i) : [0, 1, good];
      for (const seed of shown) {
        t = Array(size).fill(null); const look = {}; let hit = null;
        for (let i = 0; i < n; i++) { const at = spot(hs[i], seed, size); if (t[at]) { hit = [t[at], list[i], at]; look[at] = "compare"; break; } t[at] = list[i]; look[at] = seed === good ? "found" : "active"; }
        const skipped = seed === good && good > 3 ? `Semena od 2 do ${good - 1} su takođe imala sudar. ` : "";
        snap({ look, seed, top: hit ? `seme ${seed}: sudar` : `seme ${seed}: nema sudara`, hl: hit ? ["if slot.replace((word, value)).is_some() {"] : ["Some(Self { seed, slots })"], say: hit ? `Reč ${hit[1]} pada na mesto ${hit[2]}, a tu je već ${hit[0]}. Seme ${seed} se odbacuje, i kreće se iz početka.` : `${skipped}Sa semenom <b>${seed}</b> je svih ${n} na različitim mestima. Od celog traženja se pamti samo taj broj.` });
      }
      for (const w of ask) {
        const at = spot(hash(w), good, size), v = valueOf(list, w), there = t[at]; got.push([w, v]);
        snap({ look: { [at]: v === "nema" ? "compare" : "found" }, top: `${w}: ${v}`, right: `traži se ${w}, mesto ${at}`, hl: ["let at = spot(hash(word), self.seed, self.slots.len());", "(key == word).then_some(value)"], say: v !== "nema" ? `${w} sme da bude samo na mestu ${at}, i tu jeste. Vrednost je ${v}. Nema drugog mesta koje bi trebalo pogledati.` : there ? `${w} dobija mesto ${at}, a tu je ${there}. Reči nisu iste, pa je nema. Bez poređenja bi dobila tuđu vrednost.` : `${w} dobija mesto ${at}, i ono je prazno. Reči nema.` });
      }
      snap({ top: "kraj", hl: ["pub fn get(&self, word: &str) -> Option<u32> {"], look: Object.fromEntries(t.flatMap((x, i) => (x ? [[i, "seen"]] : []))), answer: answerOf(got), say: `Svako pitanje je pogledalo tačno jedno mesto. Praznih je ostalo ${size - n} od ${size}.` });
      return f;
    },
    draw: (f) => [...head(f), ...grid(f, 48, f.t.length), foot(f, 230)],
  };

  // ---------- 2. FKS ----------
  const fks = {
    id: "dva-nivoa", tab: "2. Dva nivoa", name: "Dva nivoa (FKS)", file: "fks", title: "Mala kanta sme da potroši kvadrat", height: 296,
    time: "O(dužina reči)", space: "O(n)",
    lead: "Prvo seme podeli reči u n kanti, sa sudarima. Kanta od k reči zatim dobije svojih k² mesta i svoje seme, bez sudara. Kvadrati malih brojeva su mali, pa je ukupno i dalje O(n).",
    pro: "Garantovano dva koraka za svako pitanje, a pravljenje traje O(n) u proseku", con: "Polovina mesta drugog nivoa ostaje prazna, i još se čuva opis svake kante",
    article: [
      ["Ideja", `
        <p>Prethodno rešenje je dobro, samo je skupo za veliki n. Zato se primeni na male grupe. Prvi nivo je običan heš sa sudarima, a svaki sudar rešava svoja mala tabela sa kvadratom mesta.</p>
        <p>Pitanje ide u dva koraka: heš prvog nivoa da kantu, u opisu kante piše gde joj počinju mesta i koje joj je seme, a heš sa tim semenom da mesto.</p>`],
      ["Zašto zbir kvadrata nije veliki", `
        <p>Zbir k² po kantama je broj uređenih parova reči koje su u istoj kanti, računajući i svaku reč sa samom sobom. Sama sa sobom je n puta, a dve različite su u istoj kanti sa verovatnoćom 1/n, pa ih je u proseku n − 1. Ukupno je to <b>2n − 1</b>. Test ${code("places_as_promised")} na 50.000 reči potvrđuje da je broj mesta blizu toga.</p>
        <p>Prosek nije garancija, pa se zbir proveri: ako pređe 4n, proba se drugo seme prvog nivoa. Prosek je manji od polovine te granice, pa bar svako drugo seme prolazi.</p>`],
      ["Šta je ovde stvarno garantovano", `
        <p>Kod obične tabele je O(1) prosek, i neka reč može da ima dugačak put. Ovde je za <b>svaku</b> reč put isti: jedna kanta, jedno mesto, jedno poređenje. To su 1984. pokazali Fredman, Komloš i Semeredi, i po njihovim inicijalima se oblik zove FKS.</p>`],
      ["Gde odlazi memorija", `
        <p>Mesto zauzima 24 bajta, i prazno i puno, a na reč ih u proseku dođe dva. Uz to svaka od n kanti ima opis: početak i seme, zajedno 16 bajtova. Zato je FKS u ovoj izvedbi veći i od obične mape. Vredi kad je potrebna garancija, a ne ušteda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Mesta svih kanti su u jednom ${code("Vec")}-u, a opis čuva samo početak. Kraj kante je početak sledeće, i zato na kraju ima jedna suvišna.</li>
        <li>${code("self.slots[start..end]")} izdvoji mesta jedne kante, pa se unutra broji od nule. Prazna kanta je prazan isečak, i ${code("get")} nad njim vrati ${code("None")}.</li>
        <li>${code("Option<(&str, u32)>")} nije veći od ${code("(&str, u32)")}: pokazivač nikad nije nula, pa ona znači prazno (${page("memory/enum_size", "Enum size")}).</li></ul>`],
    ],
    frames(input) {
      const { list, ask } = input, n = list.length, hs = list.map(hash), f = [], got = [];
      let salt = 0, rooms = [], t = [];
      const split = (s) => { const b = Array.from({ length: n }, () => []); hs.forEach((h, i) => b[spot(h, s, n)].push(i)); return b; };
      const total = (b) => b.reduce((s, x) => s + x.length ** 2, 0);
      const snap = (o) => f.push({ n, rooms: rooms.map((r) => ({ ...r })), t: [...t], got: [...got], ...o });
      let b = split(0);
      const show = (bs) => { let start = 0; rooms = bs.map((x) => { const r = { k: x.length, start, seed: null }; start += x.length ** 2; return r; }); };
      while (total(b) > 4 * n) { show(b); snap({ top: `prvo seme ${salt}: ${total(b)} mesta je previše`, right: `granica: ${4 * n}`, hl: ["(total <= 4 * n).then_some((salt, buckets))"], say: `Zbir kvadrata je ${total(b)}, a granica ${4 * n}. Previše reči je u istoj kanti, pa se proba drugo seme prvog nivoa.` }); salt++; b = split(salt); }
      show(b); t = Array(total(b)).fill(null);
      const many = b.map((x, i) => [x, i]).filter(([x]) => x.length > 1);
      snap({ top: `prvi nivo: ${words(n)} u ${n} kanti`, right: `zbir kvadrata: ${t.length}`, hl: ["buckets[spot(h, salt, n)].push(i);"], say: `U kutiji piše koliko je reči palo u tu kantu. ${many.length ? `Više od jedne je u: ${many.map(([x, i]) => `${i} (${x.map((k) => list[k]).join(", ")})`).join("; ")}. Sudari ovde ne smetaju.` : "Slučajno nema nijednog sudara."} Kanta od k reči dobija k² mesta, ukupno ${t.length}.` });
      const singles = b.map((x, i) => [x, i]).filter(([x]) => x.length === 1), look = {};
      for (const [x, i] of singles) { rooms[i].seed = 0; t[rooms[i].start] = list[x[0]]; look[rooms[i].start] = "found"; }
      if (singles.length) snap({ look, on: singles.map(([, i]) => i), top: "kante sa jednom rečju", right: `mesta: ${t.length}`, hl: ["rooms.push((start, seed));"], say: `Jedna reč traži jedno mesto, i tu nema šta da se sudari: ${singles.map(([x]) => list[x[0]]).join(", ")}.` });
      for (const [x, i] of many) {
        const size = x.length ** 2, seed = firstClean(x.map((k) => hs[k]), size), r = rooms[i];
        const fill = (s) => { const mine = {}; let bad = null; for (const k of x) { const at = r.start + spot(hs[k], s, size); if (t[at]) { bad = [list[k], t[at], at]; mine[at] = "compare"; break; } t[at] = list[k]; mine[at] = s === seed ? "found" : "active"; } return { mine, bad }; };
        if (seed) { const { mine, bad } = fill(0); snap({ look: mine, on: [i], top: `kanta ${i}, seme 0: sudar`, right: `mesta kante: ${size}`, hl: ["room[at].replace(pairs[i]).is_none()"], say: `${words(x.length)} na ${size} mesta. Sa semenom 0 se ${bad[0]} i ${bad[1]} sudaraju, pa se mesta ove kante isprazne. Ostale kante to ne dira.` }); for (let k = 0; k < size; k++) t[r.start + k] = null; }
        const { mine } = fill(seed); r.seed = seed;
        snap({ look: mine, on: [i], top: `kanta ${i}, seme ${seed}: bez sudara`, right: `mesta kante: ${size}`, hl: ["rooms.push((start, seed));"], say: `Kanta ${i} ${seed ? "posle pokušaja sa manjim semenima" : "odmah"} dobija seme ${seed}. Reči ${x.map((k) => list[k]).join(", ")} sada imaju svako svoje mesto.` });
      }
      for (const w of ask) {
        const h = hash(w), i = spot(h, salt, n), r = rooms[i], v = valueOf(list, w), at = r.k ? r.start + spot(h, r.seed, r.k ** 2) : null; got.push([w, v]);
        snap({ look: at == null ? {} : { [at]: v === "nema" ? "compare" : "found" }, on: [i], top: `${w}: ${v}`, right: at == null ? `kanta ${i} je prazna` : `kanta ${i}, mesto ${at}`, hl: ["let &(start, seed) = self.rooms.get(bucket)?;", "(key == word).then_some(value)"], say: at == null ? `${w} pripada kanti ${i}, a ona nema nijedno mesto. Reči nema, i drugi nivo se ne gleda.` : `Prvi nivo daje kantu ${i}, čije je seme ${r.seed}. Drugi nivo sa tim semenom daje mesto ${at}. ${v !== "nema" ? `Tu je ${w}, sa vrednošću ${v}.` : t[at] ? `Tu je ${t[at]}, a ne ${w}, pa reči nema.` : "Ono je prazno, pa reči nema."}` });
      }
      snap({ look: Object.fromEntries(t.flatMap((x, i) => (x ? [[i, "seen"]] : []))), top: "kraj", right: `praznih: ${t.length - n} od ${t.length}`, hl: ["pub fn get(&self, word: &str) -> Option<u32> {"], answer: answerOf(got), say: `Svako pitanje ima najviše dva koraka, ma koje reči bile u skupu. Mesta drugog nivoa ima ${t.length}, umesto ${n * n} koliko bi tražilo jedno seme.` });
      return f;
    },
    draw(f) {
      const w = 728 / f.n;
      return [...head(f), label("l1", 16, 54, "prvi nivo: broj reči u kanti, a ispod seme kante"), ...f.rooms.map((r, i) => mark.cell(`r${i}`, 16 + i * w, 62, w - 6, 34, String(r.k), { size: 17, sub: r.seed == null || !r.k ? "" : `seme ${r.seed}`, state: f.on?.includes(i) ? "active" : r.k ? "idle" : "ghost" })),
        label("l2", 16, 146, `drugi nivo: mesta svih kanti, jedna za drugom`), ...(f.t.length ? grid(f, 156, f.t.length) : [label("no", 16, 176, "još nije napravljen")]), foot(f, 276)];
    },
  };

  // ---------- 3. pomeraji ----------
  const displace = {
    id: "pomeraji", tab: "3. Pomeraji", name: "Pomeraji po kantama", file: "displace", title: "Tabela od tačno n mesta, a kante se uklapaju jedna po jedna", height: 296, best: true,
    time: "O(dužina reči)", space: "O(n)",
    lead: "Reči se podele u male kante, pa se kante redom uklapaju u istu tabelu. Svaka traži seme sa kojim sve njene reči padnu na mesta koja su još slobodna. Na kraju nema nijednog praznog.",
    pro: "Tabela je potpuno puna, a uz nju ide samo po jedan broj na svake tri reči", con: "Pravljenje je višestruko sporije od obične mape, a svaka izmena skupa traži sve iznova",
    article: [
      ["Ideja", `
        <p>Umesto da svaka kanta ima svoja mesta, sve dele jednu tabelu od n mesta. Kanta se smešta tako što se proba seme za semenom, dok sve njene reči ne padnu na slobodna i međusobno različita mesta. Pamti se samo to seme.</p>
        <p>Pitanje: iz heša se dobije kanta, iz kante seme, a iz heša i semena mesto. Na njemu je ili tražena reč, ili je nema.</p>`],
      ["Zašto najveće kante idu prve", `
        <p>Kanta od četiri reči traži četiri slobodna mesta odjednom. Dok je tabela prazna, to je lako, a kad je puna 90 %, verovatnoća je 0,1<sup>4</sup>, dakle jedan u deset hiljada. Kanti od dve reči je u istoj tabeli potreban jedan u sto. Zato se teško radi dok je lako, a za kraj ostanu kante kojima treba najmanje.</p>`],
      ["Kante sa jednom rečju", `
        <p>One dolaze poslednje, kad je slobodnih mesta tačno koliko i njih. Kad bi se i za njih tražilo seme, poslednja bi u proseku probala n puta. Umesto toga im se upiše <b>samo mesto</b>: prvo slobodno. Najviši bit broja kaže da li je u njemu seme ili gotovo mesto.</p>`],
      ["Koliko reči po kanti", `
        <p>Više reči po kanti znači manje brojeva koji se čuvaju, ali i mnogo više pokušaja: svaka nova reč u kanti množi verovatnoću sa udelom slobodnih mesta. Ovde su u proseku tri, pa na reč otpadne 4/3 bajta. Paket <code>phf</code> cilja pet.</p>`],
      ["Šta kad reči ne razdvaja nijedno seme", `
        <p>Dve iste reči imaju isti heš i padaju na isto mesto sa svakim semenom. Bez granice bi traženje trajalo dok se ne potroše sva semena. Posle milion pokušaja ${code("new")} vraća ${code("None")}. Test ${code("repeated_word_is_refused")} to proverava za sva tri rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("place")} upisuje reč po reč, i čim naiđe na zauzeto mesto, izbriše ono što je sama upisala. Tako ne treba posebna provera pre upisa ni kopija tabele.</li>
        <li>${code("slots")} nema ${code("Option")}: prazno mesto ne postoji. To se u kodu i dokaže, jer ${code("pairs[i?]")} vrati ${code("None")} iz cele funkcije ako je neko ostalo.</li>
        <li>${code("scale")} deli bez deljenja: gornja 32 bita se pomnože veličinom, pa se uzme gornja polovina proizvoda. Brže je od ${code("%")}, a radi za svaku veličinu, ne samo za stepen dvojke.</li></ul>`],
    ],
    frames(input) {
      const { list, ask } = input, n = list.length, hs = list.map(hash), count = Math.ceil(n / 3), f = [], got = [];
      const b = Array.from({ length: count }, () => []); hs.forEach((h, i) => b[scale(h, count)].push(i));
      const seeds = Array(count).fill(null), t = Array(n).fill(null); let tries = 0;
      const snap = (o) => f.push({ t: [...t], seeds: [...seeds], b: b.map((x) => x.map((i) => list[i])), got: [...got], right: `pokušaja: ${tries}`, ...o });
      snap({ top: `${words(n)}, ${n} mesta, kanti: ${count}`, hl: ["buckets[scale(h, count)].push(i);"], say: `Reči su podeljene u kante po svom hešu, u proseku tri po kanti. Dole je tabela sa tačno ${n} mesta, koju će sve kante deliti.` });
      const order = b.map((_, i) => i).sort((x, y) => b[y].length - b[x].length); let toldD = false;
      for (const i of order) {
        const keys = b[i]; if (!keys.length) break;
        if (keys.length === 1) { const at = t.indexOf(null); t[at] = list[keys[0]]; seeds[i] = { at }; snap({ on: i, look: { [at]: "found" }, top: `kanta ${i}: mesto ${at}`, hl: ["seeds[b] = DIRECT | free as u32;"], say: toldD ? `I kanta ${i} ima samo jednu reč, pa ${list[keys[0]]} uzima mesto ${at}.` : `Kanta ${i} ima samo reč ${list[keys[0]]}. Ne traži se seme, nego se zapiše prvo slobodno mesto, <b>${at}</b>.` }); toldD = true; continue; }
        const at = (s) => keys.map((k) => spot(hs[k], s, n)), fits = (a) => new Set(a).size === a.length && a.every((x) => t[x] == null);
        let s = 1; while (!fits(at(s))) s++;
        const failed = s - 1;
        for (let x = 1; x <= Math.min(failed, 2); x++) {
          tries++; const a = at(x), look = {}, ghost = [...t]; let why = "";
          for (let k = 0; k < a.length; k++) { if (ghost[a[k]] != null) { look[a[k]] = "compare"; why = t[a[k]] != null ? `${list[keys[k]]} pada na mesto ${a[k]}, a tu je već ${ghost[a[k]]} iz druge kante` : `${ghost[a[k]]} i ${list[keys[k]]} padaju na isto mesto, ${a[k]}`; break; } ghost[a[k]] = list[keys[k]]; look[a[k]] = "active"; }
          snap({ t: ghost, on: i, look, top: `kanta ${i}, seme ${x}: ne staje`, hl: ["if t[at(i)].is_some() {"], say: `${why}. ${x === 1 ? "Ono što je ova kanta upisala se briše, i proba se sledeće seme." : "Opet se briše."}` });
        }
        tries += failed - Math.min(failed, 2) + 1; const a = at(s), look = {}; keys.forEach((k, j) => { t[a[j]] = list[k]; look[a[j]] = "found"; }); seeds[i] = { seed: s };
        snap({ on: i, look, top: `kanta ${i}, seme ${s}: staje`, hl: ["let fits = |&s: &u32| place(keys, s, &all, &mut taken);"], say: `${failed > 2 ? `Ni semena do ${failed} nisu odgovarala. ` : ""}Sa semenom <b>${s}</b> reči ${keys.map((k, j) => `${list[k]} (${a[j]})`).join(", ")} padaju na slobodna mesta. ${i === order[0] ? "Ova kanta je išla prva jer je najveća, dok je tabela još prazna." : `Slobodnih mesta je ostalo ${t.filter((x) => x == null).length}.`}` });
      }
      for (const w of ask) {
        const h = hash(w), i = scale(h, count), s = seeds[i], v = valueOf(list, w), at = s?.at ?? spot(h, s?.seed ?? 0, n); got.push([w, v]);
        snap({ on: i, look: { [at]: v === "nema" ? "compare" : "found" }, top: `${w}: ${v}`, right: `kanta ${i}, mesto ${at}`, hl: ["let (key, value) = self.slots[at];", "(key == word).then_some(value)"], say: `${w} pripada kanti ${i}. ${s == null ? "Kanta je prazna i ima seme 0, a ono" : s.at != null ? "U njoj piše gotovo mesto, i to" : `Njeno seme ${s.seed}`} daje mesto ${at}. ${v !== "nema" ? `Tu je baš ${w}, sa vrednošću ${v}.` : `Tu je ${t[at]}, jer <b>praznih mesta nema</b>. Samo poređenje otkriva da ${w} nije u skupu.`}` });
      }
      snap({ look: Object.fromEntries(t.map((_, i) => [i, "seen"])), top: "kraj", right: `praznih: 0 od ${n}`, hl: ["pub fn get(&self, word: &str) -> Option<u32> {"], answer: answerOf(got), say: `Tabela je potpuno puna. Uz ${words(n)} se čuva još samo ${count} ${plural(count, "broj", "broja", "brojeva")}, po jedan za svaku kantu.` });
      return f;
    },
    draw(f) {
      const n = f.t.length, w = 728 / n, m = [...head(f)];
      f.b.forEach((ws, i) => { const y = 46 + i * 44, s = f.seeds[i]; m.push(mark.cell(`b${i}`, 16, y, 150, 34, `${i}: ${s == null ? "–" : s.at != null ? `mesto ${s.at}` : `seme ${s.seed}`}`, { size: 14, state: f.on === i ? "active" : "idle" })); if (!ws.length) m.push(label(`e${i}`, 180, y + 22, "prazna kanta")); ws.forEach((x, k) => m.push(mark.cell(`k${x}`, 180 + k * 70, y, 64, 34, x, { size: 14, state: f.on === i ? "active" : "idle" }))); });
      m.push(label("tl", 16, 196, `tabela, ${n} mesta`), ...f.t.flatMap((x, i) => [mark.cell(`t${i}`, 16 + i * w, 204, w - 6, 38, x ?? "", { size: 15, sub: String(i), state: f.look?.[i] ?? (x ? "idle" : "ghost") })]), foot(f, 284));
      return m;
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["one_seed", "jedno seme"], ["fks", "dva nivoa"], ["displace", "pomeraji"], ["sorted", "uređen niz"], ["std_fast", "HashMap, isti heš"], ["std", "HashMap"]];
  const LAYOUTS = [["ima", "pita se za reč iz skupa"], ["nema", "pita se za reč koje nema"], ["pravljenje", "pravljenje, po reči"]];
  const compare = {
    nLabel: "broj reči", layouts: LAYOUTS, race: [10, 100, 1000],
    benchNote: "Prva dva rasporeda su vreme za <b>1.000 pitanja</b>, a treći je vreme pravljenja <b>po jednoj reči</b>. Medijana do 15 krugova od po najmanje 8 ms, svako merenje u novom procesu, <code>cargo run --release</code>. Reči su nasumične, od 6 do 16 slova. Jedno seme se meri samo do 1.000 reči, jer bi mu za više trebalo previše memorije. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: pomeraji po kantama",
    verdict(bench, num) {
      const N = 1e6, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), one1 = (x) => num(Math.round(x * 10) / 10), q = (x) => (x == null ? "–" : `${r(x / 1000)} ns`), b = (x) => (x == null ? "–" : one1(x)), own = (x) => (x == null ? "–" : `${r(x)} ns`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${one1(other / mine)} puta brži` : mine / other >= 1.1 ? `${one1(mine / other)} puta sporiji` : "otprilike jednako brzi");
      const at = (k, n) => row(bench[k], n), mem = at("memorija", N), kw = bench.kljucne[0], ratio = bench.memorija.map((x) => x.std_fast / x.displace);
      const line = (t, x, f) => `<tr><td>${t}</td>${NAMES.map(([k]) => `<td>${f(x[k])}</td>`).join("")}</tr>`;
      const table = (n) => `<table><thead><tr><th>n = ${num(n)}</th>${NAMES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${line("reč iz skupa", at("ima", n), q)}${line("reč koje nema", at("nema", n), q)}${line("pravljenje, po reči", at("pravljenje", n), own)}${line("bajtova po reči", at("memorija", n), b)}</tbody></table>`;
      const hit = at("ima", N), miss = at("nema", N), make = at("pravljenje", N);
      return `<p>Od tri heša bez sudara samo pomeraji nemaju nijedno prazno mesto: na ${num(N)} reči troše ${b(mem.displace)} bajtova po reči, a dva nivoa ${b(mem.fks)}. Reč iz skupa nađu za ${q(hit.displace)}, a dva nivoa za ${q(hit.fks)}. Jedno seme je dobro samo za male skupove: na 1.000 reči zauzima ${r(at("memorija", 1000).one_seed / 1000)} KB po reči.</p>
        ${table(N)}${table(1000)}
        <ul><li><b>Brzina nije razlog da se ovo uzme.</b> ${code("HashMap")} sa istim hešom: za reč iz skupa su pomeraji na ${num(N)} reči ${versus(hit.displace, hit.std_fast)}, a za reč koje nema ${versus(miss.displace, miss.std_fast)}, jer mapa nepoznatu reč najčešće odbije po jednom bajtu, bez čitanja ijedne sačuvane reči.</li>
        <li><b>Razlozi su memorija i garancija.</b> ${code("HashMap")} u ovim merenjima troši od ${one1(Math.min(...ratio))} do ${one1(Math.max(...ratio))} puta više, zavisno od toga koliko je davno porasla. I nijedna reč nema duži put od druge.</li>
        <li><b>Pravljenje:</b> pomeraji troše ${own(make.displace)} po reči, a mapa sa istim hešom ${own(make.std_fast)}. Vredi samo ako se tabela napravi jednom, najbolje dok se program prevodi.</li>
        <li><b>Mali skup u kodu:</b> za 38 ključnih reči Rusta, na mešavini ključnih reči i imena, pomeraji troše ${q(kw.displace)} po pitanju, jedno seme ${q(kw.one_seed)}, običan ${code("match")} ${q(kw.by_match)}, ${code("HashMap")} ${q(kw.std)}, a uređen niz ${q(kw.sorted)}. ${kw.by_match <= kw.displace * 1.1 ? "Za tako mali skup je dakle dovoljno napisati <code>match</code>." : "<code>match</code> tu nije najbrži, ali ne traži ni jedan red pripreme."}</li>
        <li><b>Uređen niz</b> troši najmanje (${b(mem.sorted)}) i ume i opsege, ali je za reč iz skupa ${versus(hit.sorted, hit.displace)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Tri tabele bez sudara i mapa rade isti posao na kraju: izračunaju heš cele reči i uporede je sa jednom sačuvanom rečju. Heš ide bajt po bajt i isti je za sve, pa ono što tabele čini različitim ostaje mali deo vremena, dok skup ne preraste keš.</p>
        <p>Za veliki skup presuđuje broj odlazaka u memoriju. Dva nivoa čitaju opis kante, mesto i slova, pomeraji seme, mesto i slova, a mapa bajtove, mesto i slova.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>nekoliko desetina reči, poznatih dok se piše kod</td><td>${code("match")}</td></tr>
        <tr><td>stotine ili hiljade reči ugrađenih u program</td><td>pomeraji, napravljeni pri prevođenju (paket <code>phf</code>)</td></tr>
        <tr><td>skup se čita iz datoteke pri pokretanju</td><td>${code("HashMap")}; pravljenje savršenog heša se retko isplati</td></tr>
        <tr><td>veliki skup, a pita se samo za reči za koje se zna da su u njemu</td><td>pomeraji bez sačuvanih reči; vidi tab „Dublje“</td></tr>
        <tr><td>skup se menja</td><td>${code("HashMap")}, ili ${page("data_structures/swiss_table", "Swiss table")} da se vidi šta je unutra</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>jedno seme</th><th>dva nivoa</th><th>pomeraji</th></tr></thead><tbody>
        <tr><td>dodaj jednu reč</td><td colspan="3">pravi se iznova</td></tr>
        <tr><td>promeni vrednost postojeće reči</td><td colspan="3">jedan upis, raspored ostaje</td></tr>
        <tr><td>nabroji sve reči</td><td>preskače n² − n praznih</td><td>preskače polovinu</td><td>običan prolaz kroz niz</td></tr>
        <tr><td>gust redni broj svake reči, od 0 do n − 1</td><td>ne daje</td><td>ne daje</td><td>mesto u tabeli je baš to</td></tr>
        <tr><td>tabela u programu, bez pravljenja pri pokretanju</td><td>da, ako je mala</td><td>da, ali velika</td><td>da: dva nepromenljiva niza</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema savršen heš. Paket <a href="https://docs.rs/phf"><code>phf</code></a> pravi takve tabele dok se program prevodi, makroom ${code("phf_map!")}. Prema izvornom kodu paketa <code>phf_generator</code> 0.13.1, radi isto što i treće rešenje: kante ciljaju pet reči, najveće idu prve, a umesto jednog semena svaka dobija dva pomeraja. Ako neka kanta ne može da se smesti, sve kreće iz početka sa drugim ključem heša. Nije meren ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Manje od bajta po reči.</b> Teorijska granica za minimalan savršen heš je oko 1,44 bita po reči, bez samih reči. Ovde je 10,7. Noviji oblici joj se približavaju tako što semena guste kante spakuju u promenljiv broj bitova.</li>
        <li><b>Heš koji čuva redosled.</b> Mesto reči je njen redni broj po abecedi. Traži mnogo više memorije od običnog.</li>
        <li><b>${page("data_structures/trie", "Trie")}.</b> Deli zajedničke početke reči, i ume da traži po početku, što nijedan heš ne ume.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const SQ = [[2, "2 reči"], [4, "4 reči"], [10, "10 reči"], [100, "100 reči"]];
  const NOKEY = ["mut", "let", "fn", "else"];
  const figures = {
    "Zašto kvadrat": {
      label: "koliko često nema sudara: k mesta naspram k² mesta", height: 262,
      frames: () => [
        { n: 1, say: "Dve reči na dva mesta: pola pokušaja uspe. Na četiri mesta uspe tri od četiri." },
        { n: 2, say: "Četiri reči na četiri mesta: samo 9 % pokušaja. Na šesnaest mesta i dalje dve trećine." },
        { n: 3, say: "Deset na deset: oko četiri u deset hiljada. Na sto mesta: 63 %." },
        { n: 4, say: "Za sto reči na sto mesta uspeh više ne može ni da se nacrta. Na deset hiljada mesta je 61 %. Donja traka <b>nikad ne pada ispod polovine</b>, i zato je kvadrat baš prava mera." },
      ],
      draw: (f) => [label("h", 24, 24, "gore: k mesta, dole: k² mesta"), ...SQ.slice(0, f.n).flatMap(([k, name], i) => { const y = 40 + i * 56, a = chance(k, k), c = chance(k, k * k); return [label(`n${i}`, 24, y + 28, name), mark.cell(`a${i}`, 120, y, 4 + a * 480, 20, "", { state: "compare" }), strong(`va${i}`, 136 + a * 480, y + 15, a < 1e-4 ? "praktično nikad" : pct(a), { size: 13 }), mark.cell(`c${i}`, 120, y + 23, 4 + c * 480, 20, "", { state: "found" }), strong(`vc${i}`, 136 + c * 480, y + 38, pct(c), { size: 13 })]; })],
    },
    "Bez sačuvanih reči": {
      label: "tabela u kojoj su samo vrednosti", height: 236,
      frames: () => [
        { n: 0, say: "Savršen heš daje svakoj reči njeno mesto. Ako se pita samo za reči iz skupa, poređenje uvek uspe. Čemu onda služe sačuvane reči?" },
        { n: 1, say: "Kad se izbace, ostaju samo vrednosti i semena. Reč fn dobija mesto 2, i tamo je njena vrednost, 3. Radi, a memorije je mnogo manje." },
        { n: 2, say: "Ali reč loop nije u skupu, a i ona dobija neko mesto, recimo 1. Tamo je vrednost reči let, i <b>ništa ne odaje grešku</b>." },
        { n: 3, say: "Srednji put: uz vrednost ide kratak otisak, nekoliko bitova heša. Nepoznata reč se tada najčešće odbije, ali ne uvek, kao kod približnih skupova." },
      ],
      draw(f) {
        const x = (i) => 200 + i * 130, tags = ["5", "A", "3", "C"];
        return [label("l1", 24, 66, "reč"), ...NOKEY.map((w, i) => mark.cell(`w${i}`, x(i), 44, 110, 36, w, { size: 16, state: f.n ? "ghost" : "idle" })), label("l2", 24, 122, "vrednost"), ...NOKEY.map((_, i) => mark.cell(`v${i}`, x(i), 100, 110, 36, f.n === 3 ? `${i + 1}, otisak ${tags[i]}` : String(i + 1), { size: f.n === 3 ? 12 : 16, state: f.n === 1 && i === 2 ? "found" : f.n >= 2 && i === 1 ? "compare" : "idle" })),
          strong("t", 24, 200, ["u tabeli su i reči i vrednosti", "fn → mesto 2 → 3, tačno", "loop → mesto 1 → 2, a reči loop nema", "loop ima otisak 7, a na mestu 1 je A: nema je"][f.n])];
      },
    },
  };
  const deep = {
    title: "Savršen heš iznutra", figures,
    article: [
      ["Čemu služi", `<p>Za skup koji se zna pre nego što prvo pitanje stigne, i koji živi koliko i program. Tada se sav trud može prebaciti u pravljenje, a ostaje struktura bez praznih mesta, bez rasta i bez najgoreg slučaja.</p>`],
      ["Zašto kvadrat", `
        <p>Obe trake na slici su isti proizvod: (1 − 1/m)(1 − 2/m)... do k − 1, gde je m broj mesta. Kad je m = k, poslednji činioci su skoro nula. Kad je m = k², najmanji činilac je 1 − (k − 1)/k², i proizvod se zaustavi blizu e<sup>−½</sup>, oko 61 %.</p>`],
      ["Bez sačuvanih reči", `
        <p>Reči su u ovoj izvedbi najveći deo tabele: mesto ima 24 bajta, od toga 16 za pokazivač i dužinu, a slova su još negde drugde. Semena zauzimaju 4/3 bajta po reči. Kad pozivalac garantuje da pita samo za reči iz skupa, reči ne moraju da se čuvaju.</p>
        <p>Takvo obećanje mora da stoji u opisu funkcije. Ako se prekrši, rezultat je tuđa vrednost, a ne greška. Otisak umesto reči smanjuje tu mogućnost; koliko, računa se kao kod ${page("data_structures/cuckoo_filter", "cuckoo filtera")}.</p>`],
      ["Analogija", `<p>Raspored sedenja za svadbu na koju dolaze tačno pozvani. Može da se smišlja nedeljama, a onda svako odmah nađe svoju stolicu i nijedna nije prazna. Prvo se smeste velike porodice, dok ima celih stolova, a pojedinci popune ono što ostane. Nepozvan gost će isto naći neku stolicu, pa neko ipak mora da pogleda ime na kartici.</p>`],
      ["Kako se implementira", `
        <ol><li>Dobar heš od 64 bita, izračunat jednom po reči. Seme se umeša naknadno, da se slova ne čitaju ponovo za svaki pokušaj.</li>
        <li>Podela u kante, i uređivanje kanti po veličini, najveće prve.</li>
        <li>Za svaku kantu: probaj seme, a kod prvog sudara poništi ono što je upisano.</li>
        <li>Kantama sa jednom rečju upiši mesto umesto semena.</li>
        <li>Granica broja pokušaja, jer dve iste reči ne razdvaja ništa.</li>
        <li>Test na skupovima svih malih veličina, od nule naviše: tu su kante najneravnomernije.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> svako mesto je popunjeno, pa je obilazak običan prolaz kroz niz, a mesto može da služi kao gust redni broj.</li>
        <li><b>Za:</b> tabela su dva nepromenljiva niza, i može cela da bude u programu, bez ijedne alokacije pri pokretanju.</li>
        <li><b>Protiv:</b> jedna nova reč znači novo pravljenje.</li>
        <li><b>Protiv:</b> nema brzinske prednosti nad dobrom mapom; ko je uvede zbog brzine, dobio je samo složeniji kod.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/hash_map", "Hash map")}</b>: šta se radi kad sudari ne mogu da se izbegnu.</li>
        <li><b>${page("data_structures/cuckoo_filter", "Cuckoo filter")}</b>: i tamo dodavanje traži slobodno mesto među nekoliko mogućih, ali za skup koji se menja.</li>
        <li><b>${page("data_structures/swiss_table", "Swiss table")}</b>: kako mapa iz biblioteke odbija nepoznatu reč bez čitanja slova.</li></ul>`],
    ],
  };

  const POOL = ["fn", "let", "mut", "for", "if", "else", "loop", "match", "while", "impl", "use", "mod", "pub", "enum", "struct", "trait", "type", "ref", "self", "super", "async", "await", "move", "dyn", "const"];
  LC.start({
    title: "Minimal perfect hash", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Heš bez sudara i bez praznih mesta za skup reči koji se zna unapred: male kante traže seme sa kojim se uklope u tabelu od tačno n mesta.",
    input: {
      fields: [{ id: "list", label: "skup reči (vrednost je redni broj)", size: 48 }, { id: "ask", label: "traži", size: 20 }],
      presets: [
        { label: "Osam reči, tri kante", values: { list: "mut let fn else if while for match", ask: "while loop mut" } },
        { label: "Mnogo pokušaja za drugu kantu", values: { list: "pub type fn use mod ref let struct", ask: "struct trait" } },
        { label: "Tri reči, jedna kanta", values: { list: "da ne mozda", ask: "ne nikad" } },
        { label: "Oznake valuta", values: { list: "rsd eur usd chf gbp jpy", ask: "eur btc jpy" } },
      ],
      parse(v) {
        const split = (t, least, most, name) => { const a = t.trim().toLowerCase().split(/[\s,]+/).filter(Boolean); if (a.length < least || a.length > most) throw new Error(`Polje „${name}“: od ${least} do ${most} reči.`); for (const w of a) if (!/^[a-z]{1,6}$/.test(w)) throw new Error(`„${w}“: reč ima od 1 do 6 slova engleske abecede.`); return a; };
        const list = split(v.list, 3, 8, "skup reči"), ask = split(v.ask, 1, 4, "traži");
        if (new Set(list).size !== list.length) throw new Error("Ista reč je u skupu dvaput, a dve iste reči ne razdvaja nijedno seme.");
        return { list, ask };
      },
      random(rnd) {
        const word = () => (rnd() < 0.6 ? POOL[Math.floor(rnd() * POOL.length)] : Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefghijklmnopqrstuvwxyz"[Math.floor(rnd() * 26)]).join(""));
        const set = new Set(), n = 3 + Math.floor(rnd() * 6); while (set.size < n) set.add(word());
        const list = [...set]; return { list, ask: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => (rnd() < 0.5 ? list[Math.floor(rnd() * n)] : word())) };
      },
      /** Nezavisno od scena: obična mapa. */
      valid({ list, ask }, ans) { const m = new Map(list.map((w, i) => [w, i + 1])); return ans === ask.map((w) => `${w}: ${m.get(w) ?? "nema"}`).join(", "); },
    },
    scenes: [task, one, fks, displace], compare, deep,
  });
})();
