// Cuckoo filter: približan skup koji ume i da briše. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const P = 16, B = 8, SL = 2, K = 2, FULL = 15, MOVES = 500;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;

  // ---------- isti heš i ista mesta kao u Rustu ----------
  const M64 = (1n << 64n) - 1n;
  const bytes = (s) => [...s].flatMap((c) => { const p = c.codePointAt(0); return p < 128 ? [p] : [0xc0 | (p >> 6), 0x80 | (p & 63)]; });
  const hash = (w) => { let h = 0xcbf29ce484222325n; for (const b of bytes(w)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & M64; h = ((h ^ (h >> 32n)) * 0xd6e8feb86659fd93n) & M64; return h ^ (h >> 32n); };
  const places = (w) => { const h = hash(w), at = Number(h % BigInt(P)), step = Number(((h >> 32n) | 1n) % BigInt(P)); return Array.from({ length: K }, (_, i) => (at + i * step) % P); };
  const fp = (w) => Math.max(1, Number(hash(w) >> 60n)), firstOf = (w) => Number(hash(w) & BigInt(B - 1));
  const jump = (m) => Number((((BigInt(m) * 0x9e3779b97f4a7c15n) & M64) >> 32n) & BigInt(B - 1)), other = (b, m) => b ^ jump(m);
  const pair = (w) => [firstOf(w), other(firstOf(w), fp(w))];
  const hex = (m) => m.toString(16).toUpperCase();
  const holds = (t, w) => pair(w).find((b) => t[b].includes(fp(w)));

  // ---------- odgovori ----------
  const YES = "da", NO = "ne", MAYBE = "možda";
  const answerOf = (got, lost = []) => got.map(([w, a]) => `${w}: ${a}`).join(", ") + (lost.length ? `; nije stalo: ${lost.join(", ")}` : "");
  const drop = (list, w) => { const i = list.indexOf(w); if (i >= 0) list.splice(i, 1); return i >= 0; };
  function truth(ops) { const now = [], got = []; for (const o of ops) { if (o.add) now.push(o.add); else if (o.cut) drop(now, o.cut); else got.push([o.ask, now.includes(o.ask) ? YES : NO]); } return got; }

  // ---------- crtanje ----------
  const X = (i) => 20 + i * 45, SW = 42;
  const head = (f) => [strong("top", 16, 26, f.top), ...(f.right ? [strong("cnt", W - 16, 26, f.right, { anchor: "end" })] : [])];
  const foot = (f, y) => [label("in", 16, y, f.now.length ? `unutra: ${f.now.join(", ")}` : "unutra nema nijedne reči", { size: 12 }), label("out", 16, y + 26, f.got.length ? answerOf(f.got) : "odgovora još nema", { size: 13 })];
  const cells16 = (f, y, text) => Array.from({ length: P }, (_, i) => [mark.cell(`c${i}`, X(i), y, SW, 38, text(i), { size: 17, state: f.look?.[i] ?? (f.c[i] ? "seen" : "idle") }), label(`i${i}`, X(i) + SW / 2, y - 8, String(i), { anchor: "middle", size: 12 })]).flat();
  const counts = (list) => { const c = Array(P).fill(0); list.forEach((w) => places(w).forEach((i) => c[i]++)); return c; };
  /** Uzastopna dodavanja se posle prva dva prikazuju po tri odjednom. */
  const chunks = (ops) => { const out = []; let adds = 0; for (const o of ops) { const last = out.at(-1); if (o.add && adds >= 1 && last?.[0].add && last.length < 3 && adds !== 1) last.push(o); else out.push([o]); if (o.add) adds++; } return out; };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Reč je otišla, a njeni bitovi su ostali", height: 262,
    lead: "Skup u koji reči ulaze i iz kog izlaze, a memorije ima samo za dva bajta po reči. Sme da pogreši u jednom smeru: „možda“ za reč koje nema. Slika pokazuje zašto obični bitovi ne podnose brisanje.",
    article: [
      ["Šta se traži", `
        <p>Tri operacije: ${code("insert(reč)")}, ${code("remove(reč)")} i ${code("contains(reč)")}. Odgovor „ne“ mora uvek da bude tačan, a „možda“ sme ponekad da bude pogrešno. Briše se samo reč koja je zaista dodata.</p>
        <p>Tako izgleda spisak ključeva koji su trenutno u nekom udaljenom kešu, spisak važećih sesija, ili spisak blokova na drugom disku. Zajedničko im je da se sadržaj stalno menja, a da posle „možda“ sledi prava provera.</p>
        <p>U polju za unos ${code("+jabuka")} dodaje reč, ${code("-jabuka")} je briše, a ${code("?jabuka")} pita.</p>`],
      ["Zašto nije dovoljan Bloom filter", `
        <p>${page("data_structures/bloom_filter", "Bloom filter")} za svaku reč postavi nekoliko bitova na 1. Bit ne pamti ni čiji je ni koliko ih ga je postavilo. Zato pri brisanju postoje samo dva izbora, i oba su loša: ostaviti jedinice, pa obrisana reč i dalje dobija „možda“; ili ih ugasiti, pa neka druga reč dobije pogrešno „ne“.</p>
        <p>Prvi izbor je dozvoljen, i zato se često i uzima. Ali tada filter pamti sve što je <b>ikad</b> prošlo, a ne ono što je sada unutra. Što duže radi, sve češće kaže „možda“.</p>`],
      ["Ključno zapažanje", `
        <p>Da bi brisanje bilo moguće, zapis jedne reči mora da se razdvoji od zapisa ostalih. Za to postoje dva puta: <b>brojati</b> koliko reči deli svako mesto, ili svakoj reči dati <b>njen</b> zapis, koji niko drugi ne deli. Prvi put je filter sa brojačima, a drugi cuckoo filter.</p>`],
    ],
    frames({ ops }) {
      const f = [], now = []; let i = 0;
      for (; i < ops.length && !(ops[i].cut && now.includes(ops[i].cut)); i++) if (ops[i].add) now.push(ops[i].add);
      if (!now.length) now.push(ops.find((o) => o.add)?.add ?? "jabuka");
      const real = i < ops.length, gone = real ? ops[i].cut : now[0], before = [...now], c = counts(before); drop(now, gone);
      const mine = places(gone), left = counts(now), orphan = mine.filter((p) => !left[p]), shared = mine.filter((p) => left[p]), got = [];
      const snap = (o) => f.push({ now: [...now], c, got: [...got], ...o });
      snap({ now: before, top: `dodato reči: ${before.length}`, say: `Običan Bloom filter sa ${P} bitova. Svaka reč je postavila dva bita na 1. Reči nisu sačuvane; spisak ispod slike je samo za čitaoca.` });
      snap({ look: Object.fromEntries(mine.map((p) => [p, "active"])), top: `izlazi ${gone}`, say: `${real ? "" : "U ovom unosu nema brisanja, pa zamislimo jedno. "}${gone} izlazi iz skupa. Njeni bitovi su ${mine.join(" i ")}. Iz samih bitova se ne vidi da li ih je postavio još neko.` });
      snap({ look: Object.fromEntries(mine.map((p) => [p, "compare"])), top: "prvi izbor: ostaviti jedinice", got: [[gone, MAYBE]], say: `Ako ostanu, na pitanje za ${gone} odgovor je i dalje „možda“${now.includes(gone) ? ", i to je ovde slučajno tačno: ista reč je dodata više puta" : `, iako je više nema`}. ${orphan.length ? `Jedinica na mestu ${orphan.join(" i ")} sada ne pripada nikome, i niko je više neće ugasiti.` : "Oba bita trenutno drže i druge reči."}` });
      const hurt = [...new Set(now.filter((w) => places(w).some((p) => mine.includes(p))))], off = c.map((v, p) => (mine.includes(p) ? 0 : v));
      snap({ c: off, look: Object.fromEntries(mine.map((p) => [p, shared.includes(p) ? "compare" : "found"])), top: "drugi izbor: ugasiti ih", got: hurt.slice(0, 1).map((w) => [w, NO]), say: hurt.length ? `Ako se ugase, strada svako ko ih deli: ${hurt.join(", ")}. Odgovor bi tada bio „ne“ za nešto što jeste unutra. To je <b>jedina greška koja nije dozvoljena</b>.` : `Ako se ugase, ovog puta nije stradao niko: nijedna druga reč ne deli te bitove. Filter to ne može da zna unapred, pa ne sme ni da pokuša.` });
      const list = [...new Set(before)];
      snap({ own: list, gone, top: "da svaka reč ima svoj zapis", got: truth(ops), answer: answerOf(truth(ops)), say: `Kad bi svaka reč ostavila kratak zapis koji je samo njen, brisanje bi bilo brisanje tog zapisa. Četiri bita iz heša nisu cela reč, ali se zna gde počinju i gde se završavaju. Tačni odgovori za unos: ${answerOf(truth(ops))}.` });
      return f;
    },
    draw(f) {
      if (f.own) return [...head(f), ...f.own.flatMap((w, i) => { const x = 20 + (i % 5) * 146, y = 56 + Math.floor(i / 5) * 72, st = w === f.gone ? "ghost" : "idle"; return [mark.cell(`w${w}`, x, y, 100, 36, w, { size: 13, state: st }), mark.cell(`f${w}`, x + 102, y, 32, 36, hex(fp(w)), { size: 16, state: w === f.gone ? "compare" : "found" })]; }), label("lg", 16, 218, "uz svaku reč: četiri bita njenog heša, kao jedna heksadecimalna cifra"), label("out", 16, 248, answerOf(f.got), { size: 13 })];
      return [...head(f), ...cells16(f, 76, (i) => (f.c[i] ? "1" : "0")), ...foot(f, 180)];
    },
  };

  // ---------- 1. brojači ----------
  const counting = {
    id: "brojaci", tab: "1. Sa brojačima", name: "Counting Bloom", file: "counting", title: "Na svakom mestu piše koliko ih je", height: 226,
    time: "O(dužina reči + k)", space: "O(n)",
    lead: "Isti Bloom filter, ali umesto bita stoji brojač od četiri bita. Dodavanje poveća, brisanje smanji. Na slici je 16 brojača, dakle 64 bita, tačno koliko dobija i cuckoo filter.",
    pro: "Dodavanje nikad ne odbija; ista reč sme mnogo puta; veličina može da bude bilo koja", con: "Četiri puta više memorije od običnog Bloom filtera za isti udeo lažnih odgovora",
    article: [
      ["Ideja", `
        <p>Bit kaže da li je iko obeležio mesto, a brojač kaže koliko ih je bilo. Pri brisanju se svako mesto smanji za jedan, pa ostane tačno ono što su obeležile ostale reči. Pitanje je isto kao i pre: ako je ijedno mesto nula, reči sigurno nema.</p>`],
      ["Zašto brisanje ne kvari druge", `
        <p>Brojač na mestu je u svakom trenutku zbir po svim rečima koje su unutra. Reč koja je unutra tom zbiru doprinosi 1, pa dok ona ne izađe, nijedno njeno mesto ne može da padne na nulu. Test ${code("deleting_never_breaks_others")} to proverava na 100.000 nasumičnih dodavanja, brisanja i pitanja, i na kraju proverava da je posle brisanja svega filter prazan.</p>`],
      ["Koliko to košta", `
        <p>Za isti udeo lažnih odgovora treba isti broj mesta kao u običnom filteru, a svako je četiri puta veće. Kad se memorija izjednači, mesta je četiri puta manje, pa je i „možda“ mnogo češće pogrešno. Izmereno je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Zašto četiri bita", `
        <p>U filteru dobre veličine u proseku na mesto dođe manje od jedne reči, a šesnaest na istom je izuzetno retko, osim kad se ista reč dodaje mnogo puta. Brojač koji stigne do 15 tu i ostaje: više ne zna koliko ih je bilo, pa ne sme ni da se smanjuje. Posledica je „možda“ zauvek, što je dozvoljena greška. Test: ${code("a_full_counter_stays_full")}.</p>`],
      ["Zamka", `
        <p>Brisanje reči koja nije dodata smanji tuđe brojače i napravi lažno „ne“. ${code("remove")} zato prvo pita ${code("contains")}, ali to hvata samo sigurno „ne“. Kad je odgovor lažno „možda“, šteta se desi. Isto važi i za cuckoo filter; primer je u unosu „Brisanje reči koja nije dodata“.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dva brojača su u jednom bajtu, pa ${code("at % 2 * 4")} bira donju ili gornju polovinu.</li>
        <li>${code("+ use<>")} u potpisu kaže da vraćeni iterator ne drži pozajmicu ni filtera ni reči. Bez toga petlja ne bi smela da menja ${code("self.pairs")} dok kroz njega prolazi. ${code("use<>")} je ovde potreban u izdanju 2024, u kom ${code("impl Trait")} pozajmice hvata sam.</li>
        <li>${code("filter(|_| found)")} preskoči sva mesta kad reči sigurno nema, pa petlja ne traži posebnu granu.</li></ul>`],
    ],
    frames({ ops }) {
      const c = Array(P).fill(0), now = [], got = [], f = []; let told = false, warned = false, shared = false, op = 0;
      const snap = (o) => f.push({ c: [...c], now: [...now], got: [...got], right: `zbir brojača: ${c.reduce((a, b) => a + b, 0)}, urađeno operacija: ${op}`, ...o });
      const can = (w) => places(w).every((p) => c[p] > 0);
      snap({ top: `${P} brojača po četiri bita`, hl: ["pairs: Vec<u8>,"], say: `Svi brojači su nula. Zauzimaju ${P * 4} bita, isto koliko i ${P * 4} mesta u običnom filteru, a mesta ima samo ${P}.` });
      for (const group of chunks(ops)) {
        const o = group[0]; op += group.length;
        if (o.add) {
          const look = {}; group.forEach(({ add: w }) => { places(w).forEach((p) => { if (c[p] < FULL) c[p]++; look[p] = "active"; }); now.push(w); });
          snap({ look, top: `ulazi: ${group.map((g) => g.add).join(", ")}`, hl: ["self.pairs[at / 2] += 1 << (at % 2 * 4);"], say: told ? `Uvećana mesta: ${group.map(({ add: w }) => `${w} ${places(w).join(" i ")}`).join("; ")}. ${!shared && c.some((v) => v > 1) ? ((shared = true), "Broj veći od 1 znači da mesto deli više reči.") : ""}` : `Reč ${o.add} uvećava mesta ${places(o.add).join(" i ")} za jedan. U običnom filteru bi tu samo pisalo 1, ma koliko ih došlo.` }); told = true;
        } else if (o.cut) {
          const w = o.cut, at = places(w), maybe = can(w), member = drop(now, w);
          if (!maybe) { snap({ look: Object.fromEntries(at.filter((p) => !c[p]).map((p) => [p, "found"])), top: `briše se ${w}: nije unutra`, hl: ["let found = self.contains(word);"], say: `Na mestu ${at.filter((p) => !c[p]).join(" i ")} je nula, pa ${w} sigurno nije unutra. Ništa se ne menja.` }); continue; }
          at.forEach((p) => { if (c[p] < FULL) c[p]--; });
          const broken = [...new Set(now)].filter((x) => !can(x));
          snap({ look: Object.fromEntries(at.map((p) => [p, member ? "active" : "compare"])), top: `briše se ${w}`, hl: ["self.pairs[at / 2] -= 1 << (at % 2 * 4);"], say: member ? `Mesta ${at.join(" i ")} se smanjuju za jedan. ${at.some((p) => c[p]) ? `Na mestu ${at.filter((p) => c[p]).join(" i ")} ostaje broj veći od nule, jer ga drži još neko.` : "Oba su sada nula, jer ih niko drugi ne drži."}` : `${w} nikad nije dodata, ali su joj oba mesta veća od nule, pa filter to ne primećuje i smanjuje ih. ${broken.length ? `<b>Oštećene reči: ${broken.join(", ")}</b>. Za njih će odgovor biti „ne“, a unutra su.` : "Ovog puta su na njima ostali brojevi veći od nule, ali su netačni."}` });
          warned ||= !member;
        } else {
          const w = o.ask, at = places(w), yes = can(w), member = now.includes(w); got.push([w, yes ? MAYBE : NO]);
          snap({ look: Object.fromEntries(at.map((p) => [p, c[p] ? "compare" : "found"])), top: `${w}: ${yes ? MAYBE : NO}`, hl: ["self.places(word).all(|at| self.count(at) > 0)"], say: yes ? `Mesta ${at.join(" i ")} su veća od nule, pa je odgovor „možda“. ${member ? "Reč je zaista unutra." : `Reči nema: brojače su uvećale druge. Ovo je lažno „možda“.`}` : `Na mestu ${at.filter((p) => !c[p]).join(" i ")} je nula. ${member ? "Odgovor je „ne“, i <b>pogrešan je</b>: reč je unutra, a brojač je smanjilo brisanje reči koja nikad nije dodata." : "Odgovor je „ne“, i siguran je."}` });
        }
      }
      const wrong = got.filter(([w, a], i) => a === MAYBE && truth(ops)[i][1] === NO).map(([w]) => w);
      snap({ top: "kraj", hl: ["pub fn contains(&self, word: &str) -> bool {"], answer: answerOf(got), say: `Različitih od nule je ${c.filter(Boolean).length} od ${P} mesta. ${wrong.length ? `Lažno „možda“ dobija: ${wrong.join(", ")}.` : "Lažnog „možda“ ovog puta nema."} ${warned ? "Posle brisanja reči koja nije dodata ni „ne“ više nije sigurno." : "Svako „ne“ je tačno."}` });
      return f;
    },
    draw: (f) => [...head(f), ...cells16(f, 76, (i) => String(f.c[i])), ...foot(f, 164)],
  };

  // ---------- 2. cuckoo ----------
  const BX = (b) => 34 + b * 88, BW = 76;
  const cuckoo = {
    id: "cuckoo", tab: "2. Cuckoo filter", name: "Cuckoo filter", file: "cuckoo", title: "Otisak u jednoj od dve kante", height: 306, best: true,
    time: "O(dužina reči)", space: "O(n)",
    lead: "Od reči ostaje samo kratak otisak, i stoji u jednoj od dve kante. Kad su obe pune, istisne tuđi, a on ode u svoju drugu kantu. Na slici je osam kanti po dva mesta i otisak od četiri bita.",
    pro: "Brisanje, a pitanje gleda najviše dve kante; za retke lažne odgovore troši manje i od običnog Bloom filtera", con: "Dodavanje može da ne uspe, broj kanti mora da bude stepen dvojke, a ista reč staje najviše osam puta",
    article: [
      ["Ideja", `
        <p>To je mala hash tabela u kojoj umesto reči stoji nekoliko bitova njenog heša. Pitanje pogleda dve kante i traži isti otisak. Ako ga nema ni u jednoj, reč sigurno nije dodata. Ako ga ima, možda je njen, a možda od neke druge reči sa istim otiskom.</p>
        <p>Zapis ima jasnu granicu, pa je brisanje brisanje jednog otiska.</p>`],
      ["Odakle druga kanta", `
        <p>Kad se otisak istisne, reči kojoj pripada više nema, pa ne može ponovo da se izračuna njen heš. Druga kanta zato mora da se dobije iz onoga što je na slici: iz trenutne kante i samog otiska. Računa se kao ${code("kanta ^ skok(otisak)")}. Pošto dva ista ${code("^")} poništavaju jedno drugo, ista računica iz druge kante vraća u prvu, i ne mora da se pamti u kojoj je od dve otisak trenutno. Slika je u tabu „Dublje“.</p>
        <p>Otuda i ograničenje: da bi rezultat uvek bio ispravna kanta, broj kanti mora da bude stepen dvojke.</p>`],
      ["Zašto nikad ne kaže pogrešno „ne“", `
        <p>Otisak se seli samo između svoje dve kante, a pitanje gleda obe. Brisanje ukloni jedan primerak tog otiska. Ako su dve reči ostavile isti otisak u istim kantama, unutra su dva primerka, i svejedno je koji se ukloni: onaj drugi odgovara preostaloj reči.</p>`],
      ["Kad nema mesta", `
        <p>Lanac istiskivanja se obično brzo završi, ali ne mora. Posle 500 koraka se smatra da mesta nema. Tada je u ruci tuđ otisak, i ko bi ga samo bacio, napravio bi lažno „ne“ za neku stariju reč. Zato se ceo put vrati <b>unazad</b>: svaki otisak se stavi odakle je izbačen, i ${code("insert")} vrati ${code("false")}, a filter ostane kakav je bio. Test proverava baš to, na namerno premalom filteru.</p>`],
      ["Koliko često „možda“ greši", `
        <p>Pitanje uporedi otisak sa najviše 2 · 4 tuđa. Svaki se slučajno složi jednom u 2<sup>f</sup> puta, gde je f broj bitova otiska, pa je udeo lažnih oko 8 · popunjenost / 2<sup>f</sup>. Za f = 8 to je 2,9 %, za 12 je 0,18 %, a za 16 je 0,011 %. Test ${code("wrong_maybes_match_the_formula")} poredi izmereno sa formulom.</p>`],
      ["Zamke", `
        <ul><li><b>Brisanje reči koja nije dodata.</b> Ako joj se otisak i kanta slože sa nečijim, obrisaće tuđ zapis, i ta reč dobija lažno „ne“. Test ${code("deleting_a_stranger_breaks_a_member")} to i napravi. Briše se samo ono za šta se pouzdano zna da je dodato.</li>
        <li><b>Ista reč mnogo puta.</b> Svi primerci idu u iste dve kante, a one imaju osam mesta. Deveti ne staje, ma koliko filter bio prazan.</li>
        <li><b>Rast.</b> Reči nisu sačuvane, pa se otisci ne mogu rasporediti u veći filter. Veličina se bira unapred.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Filter<const SLOTS: usize>")}: broj mesta u kanti je deo tipa (${page("rust_patterns/const_generics", "const generics")}), pa je kanta niz ${code("[u16; SLOTS]")} bez posebne alokacije.</li>
        <li>${code("std::mem::swap(&mut self.buckets[bucket][slot], &mut mark)")} je ceo korak istiskivanja: novi otisak uđe, a stari ostane u ruci.</li>
        <li>Nula znači prazno mesto, zato ${code("mark.max(1)")}. Otisci 0 i 1 postaju isti, pa je broj 1 dvostruko češći; na 16 bitova se to ne primećuje.</li></ul>`],
    ],
    frames({ ops }) {
      let t = Array.from({ length: B }, () => Array(SL).fill(0)); const now = [], got = [], lost = [], f = []; let told = false, kicked = false, warned = false, op = 0;
      const copy = () => t.map((b) => [...b]);
      const snap = (o) => f.push({ t: copy(), now: [...now], got: [...got], right: `otisaka: ${t.flat().filter(Boolean).length} od ${P}, operacija: ${op}`, look: {}, ...o });
      const info = (w) => { const [a, b] = pair(w); return { arc: [a, b], info: `${w}: otisak ${hex(fp(w))}, ${a === b ? `obe kante su ${a}` : `kante ${a} i ${b}`}` }; };
      const put = (b, m) => { const i = t[b].indexOf(0); if (i < 0) return -1; t[b][i] = m; return i; };
      snap({ top: `${B} kanti po ${SL} mesta, otisak od 4 bita`, hl: ["buckets: Vec<[u16; SLOTS]>,"], say: `Sva mesta su prazna. Ukupno ${P * 4} bita, isto koliko i ${P} brojača u prethodnoj sceni. U praksi kanta ima četiri mesta, a otisak 8 do 16 bitova; ovde je sve manje, da bi se sudari videli.` });
      let quiet = [];
      const flush = () => { if (!quiet.length) return; const look = {}; quiet.forEach(({ b, i }) => (look[`${b}/${i}`] = "active"));
        const one = quiet.length === 1 ? quiet[0].w : null; snap({ ...(one ? info(one) : {}), look, top: `ulazi: ${quiet.map((q) => q.w).join(", ")}`, hl: ["if self.put(first, mark) || self.put(second, mark) {"], say: told ? `${quiet.map(({ w, b, second }) => `${w} ostavlja otisak ${hex(fp(w))} u kanti ${b}${second ? ", jer je prva puna" : ""}`).join("; ")}.` : `Najviša četiri bita heša reči ${one} su otisak <b>${hex(fp(one))}</b>, a najniža tri biraju kantu ${pair(one)[0]}. Druga moguća kanta je ${pair(one)[1]}. Prva ima mesta, pa otisak staje tu, a sama reč se ne pamti.` }); told = true; quiet = []; };
      for (const o of ops) {
        if (!o.add) flush();
        op++;
        if (o.add) {
          const w = o.add, m0 = fp(w), [a, b] = pair(w); let i = put(a, m0), at = a; if (i < 0) { i = put(b, m0); at = b; }
          if (i >= 0) { now.push(w); quiet.push({ w, b: at, i, second: at !== a }); if (!told || quiet.length === 3) flush(); continue; }
          op--; flush(); op++;
          snap({ ...info(w), look: Object.fromEntries([a, b].flatMap((x) => t[x].map((_, k) => [`${x}/${k}`, "compare"]))), top: `ulazi ${w}, a ${a === b ? "kanta je puna" : "obe kante su pune"}`, hl: ["let mut bucket = second;"], say: `Otisak ${hex(m0)} sme samo u ${a === b ? `kantu ${a}` : `kante ${a} i ${b}`}, a tamo nema mesta. Filter nije pun, samo je gužva baš tu. ${kicked ? "Opet neko mora da se preseli." : "Neko od onih koji su unutra mora da ode u svoju drugu kantu."}` });
          const backup = copy(), steps = []; let m = m0, x = b, ok = false;
          for (let s = 0; s < MOVES && !ok; s++) {
            const slot = s % SL, out = t[x][slot]; t[x][slot] = m; const from = x, came = m; m = out; x = other(x, m);
            const snapshot = copy(), k = t[x].indexOf(0); if (k >= 0) { t[x][k] = m; ok = true; }
            if (steps.length < 5) steps.push({ from, slot, came, out, to: x, t: snapshot, done: ok, k });
          }
          if (!ok) { t = backup; lost.push(w); steps.length = Math.min(2, steps.length); }
          const after = t;
          for (const s of steps) {
            t = s.t;
            snap({ arc: [s.from, s.to], info: `u ruci: otisak ${hex(s.out)}, njegova druga kanta je ${s.to}`, look: { [`${s.from}/${s.slot}`]: "active" }, top: `${hex(s.came)} istiskuje ${hex(s.out)}`, hl: ["// Zauzmi tuđe mesto, a istisnuti ide u svoju drugu kantu."], say: `Otisak ${hex(s.came)} staje u kantu ${s.from} umesto ${hex(s.out)}. ${kicked ? `Za ${hex(s.out)} je druga kanta ${s.to}.` : `Čija je reč ${hex(s.out)}, filter ne zna. Ali iz otiska i kante ${s.from} računa se druga kanta: <b>${s.to}</b>.`}${s.done ? "" : " Ni tamo nema mesta, pa se lanac nastavlja."}` }); kicked = true;
          }
          t = after;
          if (ok) { now.push(w); const s = steps.at(-1); snap({ look: s.done ? { [`${s.to}/${s.k}`]: "found" } : {}, top: `${w} je dodata`, hl: ["if self.put(bucket, mark) {"], say: s.done ? `U kanti ${s.to} ima mesta i lanac je gotov. Preseljenih otisaka: ${steps.length}. Svaki je i dalje u jednoj od svoje dve kante, pa ga pitanje nalazi.` : "Posle još nekoliko seljenja lanac je naišao na prazno mesto. Svaki otisak je i dalje u jednoj od svoje dve kante." }); }
          else snap({ look: Object.fromEntries([a, b].flatMap((q) => t[q].map((_, k) => [`${q}/${k}`, "compare"]))), top: `${w}: nema mesta`, hl: ["for step in (0..MOST_MOVES).rev() {"], say: `Ni posle ${MOVES} seljenja nema praznog mesta. Sva seljenja se poništavaju redom unazad, i <code>insert</code> vraća <code>false</code>. Filter je isti kao pre pokušaja, pa nijedna starija reč nije stradala.` });
        } else if (o.cut) {
          const w = o.cut, m = fp(w), b = holds(t, w), ps = pair(w);
          if (b == null) { drop(now, w); snap({ ...info(w), look: Object.fromEntries(ps.flatMap((x) => t[x].map((_, k) => [`${x}/${k}`, "found"]))), top: `briše se ${w}: nije unutra`, hl: ["for bucket in [first, self.other(first, mark)] {"], say: `Otiska ${hex(m)} nema ni u kanti ${ps[0]} ni u kanti ${ps[1]}, pa ${w} sigurno nije unutra. Ništa se ne menja.` }); continue; }
          const i = t[b].indexOf(m), member = drop(now, w); t[b][i] = 0; const broken = [...new Set(now)].filter((x) => holds(t, x) == null); warned ||= !member;
          snap({ ...info(w), look: { [`${b}/${i}`]: member ? "active" : "compare" }, top: `briše se ${w}`, hl: ["if let Some(slot) = slots.find(|slot| **slot == mark) {", "*slot = 0;"], say: member ? `Otisak ${hex(m)} je nađen u kanti ${b} i briše se. Nijedan drugi zapis nije dirnut.` : `${w} nikad nije dodata, ali u kanti ${b} stoji isti otisak, ${hex(m)}. Filter ne može da zna da je tuđ, pa ga briše. ${broken.length ? `<b>Oštećena reč: ${broken.join(", ")}</b>.` : "Unutra je bio još jedan isti, pa ovog puta niko nije stradao."}` });
        } else {
          const w = o.ask, m = fp(w), b = holds(t, w), ps = pair(w), member = now.includes(w); got.push([w, b != null ? MAYBE : NO]);
          snap({ ...info(w), look: b != null ? { [`${b}/${t[b].indexOf(m)}`]: "compare" } : Object.fromEntries(ps.flatMap((x) => t[x].map((_, k) => [`${x}/${k}`, "found"]))), top: `${w}: ${b != null ? MAYBE : NO}`, hl: ["holds(first) || holds(second)"], say: b != null ? `Otisak ${hex(m)} je u kanti ${b}, pa je odgovor „možda“. ${member ? "Reč je zaista unutra." : `Reč nije dodata: otisak je ostavila ${now.find((x) => fp(x) === m && pair(x).includes(b)) ?? "druga reč"}. Lažno „možda“.`}` : `${ps[0] === ps[1] ? `U kanti ${ps[0]}` : `Ni u kanti ${ps[0]} ni u kanti ${ps[1]}`} nema otiska ${hex(m)}. ${member ? "Odgovor je „ne“, i <b>pogrešan je</b>: njen otisak je obrisalo brisanje reči koja nikad nije dodata." : "Odgovor je „ne“, i siguran je."}` });
        }
      }
      flush();
      const right = truth(ops), wrong = got.filter(([, a], i) => a === MAYBE && right[i][1] === NO).map(([w]) => w);
      snap({ top: "kraj", hl: ["pub fn contains(&self, word: &str) -> bool {"], answer: answerOf(got, lost), say: `Zauzeto je ${t.flat().filter(Boolean).length} od ${P} mesta${warned ? "" : ", po jedno za svaku reč koja je unutra"}. ${wrong.length ? `Lažno „možda“ dobija: ${wrong.join(", ")}.` : "Lažnog „možda“ ovog puta nema."} ${lost.length ? `Nije stalo: ${lost.join(", ")}.` : ""} ${warned ? "Posle brisanja reči koja nije dodata ni „ne“ više nije sigurno." : "Svako „ne“ je tačno."}` });
      return f;
    },
    draw(f) {
      const m = [...head(f)], cx = (b) => BX(b) + BW / 2;
      m.push(label("info", 16, 54, f.info ?? "na mestu piše otisak, a prazno mesto je bez broja"));
      if (f.arc && f.arc[0] !== f.arc[1]) m.push(mark.arc("arc", cx(f.arc[0]), cx(f.arc[1]), 136, { state: "active" }));
      f.t.forEach((slots, b) => { slots.forEach((v, i) => m.push(mark.cell(`s${b}_${i}`, BX(b), 142 + i * 38, BW, 34, v ? hex(v) : "", { size: 17, state: f.look[`${b}/${i}`] ?? (v ? "idle" : "ghost") }))); m.push(label(`b${b}`, cx(b), 234, `kanta ${b}`, { anchor: "middle", size: 12, state: f.arc?.includes(b) ? "active" : undefined })); });
      return [...m, ...foot(f, 264)];
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["counting", "sa brojačima"], ["cuckoo", "cuckoo"], ["plain", "običan Bloom"], ["exact", "HashSet"]];
  const LAYOUTS = [["nema", "pita se za reč koje nema"], ["ima", "pita se za reč koja postoji"], ["dodavanje", "dodavanje svih reči"], ["smena", "jedna izađe, pa opet uđe"]];
  const compare = {
    nLabel: "broj mesta u cuckoo filteru", layouts: LAYOUTS, race: [1024, 4096, 16384, 131072, 1048576],
    benchNote: "Vreme za <b>1.000 reči</b>, medijana 15 krugova od po najmanje 8 ms, svako merenje u novom procesu, <code>cargo run --release</code>. Svi filteri dobijaju <b>jednako memorije</b>: 16 bitova po mestu cuckoo filtera, a reči ima 15/16 od broja mesta. Cuckoo ima otisak od 16 bitova i kante od četiri mesta, filter sa brojačima obeležava 3 mesta, a običan Bloom 12, najbolje za tu veličinu. Lažni odgovori su izbrojani na 4 miliona reči kojih nema. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Cuckoo filter",
    verdict(bench, num) {
      const N = 1048576, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), one = (x) => num(Math.round(x * 10) / 10), ns = (x) => (x == null ? "ne ume" : `${r(x / 1000)} ns`), pct = (x) => `${num(x < 1 ? Math.round(x * 1000) / 1000 : Math.round(x * 10) / 10)} %`;
      const versus = (mine, other) => (other / mine >= 1.1 ? `${one(other / mine)} puta brži` : mine / other >= 1.1 ? `${one(mine / other)} puta sporiji` : "otprilike jednako brz");
      const at = (k) => row(bench[k], N), bad = at("lazni"), mem = at("memorija"), fill = bench.popunjenost;
      const line = (t, f) => `<tr><td>${t}</td>${NAMES.map(([k]) => `<td>${f(k)}</td>`).join("")}</tr>`;
      const loses = (f) => LAYOUTS.map(([k, t]) => [t, bench[k].filter((b) => b[f] != null && b[f] * 1.1 < b.cuckoo)]).filter(([, b]) => b.length).map(([t, b]) => `${t} (n = ${b.map((x) => num(x.n)).join("; ")})`).join("; ") || "ni u jednom merenju";
      const need = [["3 %", 0.03], ["1 %", 0.01], ["0,1 %", 0.001], ["0,01 %", 0.0001]], bloom = (e) => Math.log2(1 / e) / Math.LN2, ck = (e) => (Math.log2(1 / e) + 3) / 0.95;
      return `<p>Od filtera koji umeju da brišu, cuckoo u istoj memoriji ima ${pct(bad.cuckoo)} lažnih odgovora, a filter sa brojačima ${pct(bad.counting)}. Uz to je za reč koje nema ${versus(at("nema").cuckoo, at("nema").counting)}, a za reč koja postoji ${versus(at("ima").cuckoo, at("ima").counting)}.</p>
        <table><thead><tr><th>n = ${num(N)}</th>${NAMES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${line("bitova po reči", (k) => r(mem[k]))}${line("lažnih „možda“", (k) => (k === "exact" ? "0" : pct(bad[k])))}${LAYOUTS.map(([k, t]) => line(t, (f) => ns(at(k)[f]))).join("")}</tbody></table>
        <p>Koliko bitova po reči treba za zadat udeo lažnih, iz formula (cuckoo popunjen 95 %):</p>
        <table><thead><tr><th>lažnih</th>${need.map(([t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        <tr><td>običan Bloom</td>${need.map(([, e]) => `<td>${one(bloom(e))}</td>`).join("")}</tr><tr><td>sa brojačima</td>${need.map(([, e]) => `<td>${one(4 * bloom(e))}</td>`).join("")}</tr><tr><td>cuckoo</td>${need.map(([, e]) => `<td>${one(ck(e))}</td>`).join("")}</tr></tbody></table>
        <ul><li><b>Gde gubi, memorija:</b> broj kanti je stepen dvojke. Merenje je na veličini koja mu najviše odgovara; za samo nekoliko reči više filter mora da se udvostruči, i tada troši ${r(mem.cuckoo * 2)} bitova po reči umesto ${r(mem.cuckoo)}. Bloom filteri mogu da imaju skoro svaku veličinu.</li>
        <li><b>Gde gubi, malo bitova:</b> kad je dozvoljeno oko 3 % lažnih i brisanje ne treba, običan Bloom je manji.</li>
        <li><b>Gde gubi, skoro pun:</b> zamena reči novom na polupraznom filteru traje ${ns(row(fill, 500).cuckoo)}, na 90 % ${ns(row(fill, 900).cuckoo)}, a na 95 % ${ns(row(fill, 950).cuckoo)}, jer su lanci istiskivanja duži. Filter sa brojačima to ne oseća: ${ns(row(fill, 500).counting)} i ${ns(row(fill, 950).counting)}.</li>
        <li><b>Brzinom gubi od filtera sa brojačima:</b> ${loses("counting")}. <b>Od HashSet-a:</b> ${loses("exact")}.</li>
        <li><b>Kad memorija nije tesna,</b> ${code("HashSet")} daje tačan odgovor, bez zamki pri brisanju. Ovde troši ${r(mem.exact)} bitova po reči, na veličini koja mu ne odgovara, odmah posle rasta.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Cuckoo filter za pitanje pročita dve kante od po osam bajtova, i to je sve. Filter sa brojačima ide na tri mesta i na svakom može da stane, a običan Bloom na dvanaest. Za svako mesto računa se i ostatak pri deljenju, dok se kod cuckoo filtera kanta dobija maskom.</p>
        <p>Računanje heša bajt po bajt je isto u sva tri filtera, i kod malih skupova je dobar deo vremena.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>reči se samo dodaju</td><td>${page("data_structures/bloom_filter", "Bloom filter")}</td></tr>
        <tr><td>dodaju se i brišu, a broj im je približno poznat</td><td>cuckoo filter</td></tr>
        <tr><td>ista reč ulazi mnogo puta, ili dodavanje ne sme da odbije</td><td>filter sa brojačima</td></tr>
        <tr><td>brisanja su retka, a izvorne reči su pri ruci</td><td>Bloom filter koji se povremeno napravi iznova</td></tr>
        <tr><td>sve staje u memoriju</td><td>${code("HashSet")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>sa brojačima</th><th>cuckoo</th></tr></thead><tbody>
        <tr><td>dvostruko više reči od planiranog</td><td>sve više lažnih, a dodavanje radi</td><td>${code("insert")} vraća ${code("false")}; pravi se nov, od izvornih reči</td></tr>
        <tr><td>deset puta manje lažnih</td><td>oko 19 bitova više po reči</td><td>oko 3,5 bitova više po reči</td></tr>
        <tr><td>spoji dva filtera</td><td>saberi brojače, ako su iste veličine</td><td>dodaj svaki otisak iz drugog; može da ne stane</td></tr>
        <tr><td>koliko je reči unutra</td><td>poseban brojač</td><td>broj punih mesta</td></tr></tbody></table>`],
      ["Odakle ideja", `
        <p>Filter su 2014. opisali Fan, Andersen, Kaminski i Micenmaher u radu <a href="https://www.cs.cmu.edu/~dga/papers/cuckoo-conext2014.pdf">„Cuckoo Filter: Practically Better Than Bloom“</a>. Ime je po kukavici, koja jaje snese u tuđe gnezdo. U standardnoj biblioteci Rusta nema nijednog približnog skupa. Postoje paketi na crates.io, ali nijedan nije isproban ovde.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Otisci od 12 bitova, gusto spakovani.</b> Ovde svaki zauzima ${code("u16")}, pa se sa ${code("bits")} manjim od 16 ne štedi memorija, samo se kvari tačnost. Za stvarnu uštedu bi četiri otiska išla u jedan broj od 48 bitova.</li>
        <li><b>Uređene kante.</b> U radu se opisuje i oblik koji uređivanjem otisaka u kanti uštedi još po jedan bit.</li>
        <li><b>Quotient filter.</b> Otisci u jednoj tabeli sa linearnim probanjem, koji mogu i da se premeste u veću. Druga struktura.</li>
        <li><b>Koliko puta je reč dodata.</b> Kad je to pitanje, brojači postaju ${page("data_structures/count_min_sketch", "Count-Min Sketch")}.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const FILL = [["1 mesto", 0.49, "oko 49 %"], ["2 mesta", 0.73, "oko 73 %"], ["4 mesta", 0.963, "oko 96 %"], ["8 mesta", 0.994, "oko 99 %"]];
  const bits3 = (n) => n.toString(2).padStart(3, "0");
  const figures = {
    "Put tamo i nazad": {
      label: "otisak C, koji je trenutno u kanti 5", height: 250,
      frames: () => [
        { n: 1, say: "Od reči je ostao samo otisak C. Reči više nema, pa se njen heš ne može ponovo izračunati. Zna se samo da je otisak sada u kanti 5." },
        { n: 2, say: `Iz otiska se izračuna skok. Za C je to ${jump(12)}, binarno ${bits3(jump(12))}, i uvek je isti, ma u kojoj kanti otisak bio.` },
        { n: 3, say: `Kanta 5 je 101. Ekskluzivno „ili“ sa skokom daje ${bits3(other(5, 12))}, dakle kantu <b>${other(5, 12)}</b>. Tu otisak sme da se preseli.` },
        { n: 4, say: `Ista računica iz kante ${other(5, 12)} vraća u kantu 5. Zato uz otisak ne mora da piše da li je u prvoj ili u drugoj, i svako seljenje može da se poništi.` },
      ],
      draw(f) {
        const to = other(5, 12), m = [label("h", 24, 30, "kanta"), label("h2", 300, 30, "skok iz otiska"), ...(f.n >= 3 ? [label("h3", 560, 30, "druga kanta")] : [])];
        const line = (k, y, from, back, st) => { m.push(mark.cell(`${k}a`, 24, y, 160, 48, `${from} = ${bits3(from)}`, { size: 17, state: "idle" }), mark.cell(`${k}b`, 300, y, 160, 48, `C → ${bits3(jump(12))}`, { size: 17, state: "active" }), mark.link(`${k}1`, 188, y + 24, 296, y + 24, { arrow: true }), label(`${k}x`, 242, y + 14, "^", { anchor: "middle", size: 16, onWire: true }), mark.link(`${k}2`, 464, y + 24, 556, y + 24, { arrow: true }), mark.cell(`${k}c`, 560, y, 160, 48, `${back} = ${bits3(back)}`, { size: 17, state: st })); };
        if (f.n < 3) { m.push(mark.cell("pa", 24, 50, 160, 48, "5 = 101", { size: 17 }), mark.cell("pb", 300, 50, 160, 48, f.n === 1 ? "C" : `C → ${bits3(jump(12))}`, { size: 17, state: f.n === 1 ? "idle" : "active" })); return [...m, label("t", 24, 232, "dva ista „^“ poništavaju jedno drugo")]; }
        line("p", 50, 5, to, "found"); if (f.n >= 4) line("q", 140, to, 5, "found");
        return [...m, label("t", 24, 232, "dva ista „^“ poništavaju jedno drugo")];
      },
    },
    "Koliko mesta u kanti": {
      label: "popunjenost u trenutku kad prvo dodavanje ne uspe", height: 250,
      frames: () => [
        "Kad u kanti ima samo jedno mesto, filter odustane kad je popunjena tek polovina. Svaki otisak tada ima samo dva moguća mesta.",
        "Sa dva mesta stiže se do tri četvrtine.",
        "Sa četiri do oko 96 %. Zato je četiri uobičajeno, i zato je ovde granica petnaest šesnaestina.",
        "Sa osam se napuni gotovo sve, ali pitanje poredi duplo više otisaka, pa je i lažnih dvostruko više. Da bi se to nadoknadilo, svaki otisak mora da bude duži za jedan bit.",
      ].map((say, i) => ({ n: i + 1, say })),
      draw: (f) => FILL.slice(0, f.n).flatMap(([name, v, t], i) => [label(`n${i}`, 24, 46 + i * 54, name), mark.cell(`b${i}`, 120, 24 + i * 54, v * 480, 34, "", { state: i === f.n - 1 ? "active" : "idle" }), strong(`v${i}`, 132 + v * 480, 46 + i * 54, t)]),
    },
  };
  const deep = {
    title: "Cuckoo filter iznutra", figures,
    article: [
      ["Čemu služi", `<p>Za skup koji je prevelik da bi se čuvao ceo, a u koji se i ulazi i iz kog se izlazi. Tipično je to skup ključeva koje drži neko drugi: udaljeni keš, disk, drugi server. „Ne“ uštedi put do njega, a lažno „možda“ košta jedan uzaludan put.</p>`],
      ["Put tamo i nazad", `
        <p>U običnoj cuckoo tabeli stoji ceo ključ, pa se oba mesta uvek mogu izračunati iz njega. Ovde ključa nema. Trik je da druga kanta zavisi od prve i od otiska, i ni od čega više. Cena je što dve kante nisu potpuno nezavisne: za isti otisak je skok uvek isti, pa je i broj različitih parova kanti manji.</p>
        <p>Sa vrlo kratkim otiskom, kao na slikama ovde, to se oseti. Otisaka različitih od nule ima samo 15, dakle najviše 15 različitih skokova, a neki skok može da bude i nula, pa su obe kante ista.</p>`],
      ["Koliko mesta u kanti", `
        <p>Brojevi na slici su izmereni na ovom kodu, sa 32.768 mesta i otiskom od 16 bitova: test ${code("how_full_it_gets")} dodaje dok prvi put ne uspe, za pet različitih skupova reči. Koliko se tačno napuni zavisi i od toga koliko seljenja je dozvoljeno i koga se istiskuje.</p>`],
      ["Kako se bira dužina otiska", `
        <p>Za udeo lažnih ε treba oko log₂(1/ε) + 3 bita. Trojka dolazi od osam upoređenih otisaka: svaki je još jedna prilika za grešku. Bloom filteru treba 1,44 · log₂(1/ε), bez dodatka. Zato je za velike greške manji Bloom, a za male cuckoo, i prelaz je blizu 3 %.</p>`],
      ["Kako se implementira", `
        <ol><li>Heš reči: otisak iz jednih bitova, kanta iz drugih. Ako se bitovi preklapaju, otisci u istoj kanti liče jedni na druge.</li>
        <li>Druga kanta kao ${code("^")} sa skokom izračunatim iz otiska. Skok ne sme da bude sam otisak: sa 8 bitova bi se selilo najviše za 255 kanti.</li>
        <li>Dodavanje: prva kanta, druga kanta, pa istiskivanje sa ograničenjem.</li>
        <li>Neuspeh koji ništa ne gubi: put unazad, ili jedan otisak koji se čuva sa strane.</li>
        <li>Test: posle svakog brisanja sve preostale reči i dalje dobijaju „možda“.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> brisanje ne traži ništa osim same reči.</li>
        <li><b>Za:</b> najviše dva mesta u memoriji po pitanju, ma koliko strog udeo lažnih bio.</li>
        <li><b>Protiv:</b> ume da kaže „nema mesta“, i pozivalac mora da ima odgovor na to. Ko povratnu vrednost ne proveri, dobio je lažno „ne“.</li>
        <li><b>Protiv:</b> cena dodavanja nije stalna; pred kraj se seli sve više otisaka.</li>
        <li><b>Protiv:</b> pogrešno brisanje kvari tuđe odgovore, a ne može da se otkrije.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: osnovni oblik, formula za lažne odgovore i biranje broja mesta.</li>
        <li><b>${page("data_structures/swiss_table", "Swiss table")}</b>: isto otisak umesto ključa, ali sa ključem iza njega, pa je odgovor tačan.</li>
        <li><b>${page("data_structures/count_min_sketch", "Count-Min Sketch")}</b>: brojači koji odgovaraju na „koliko puta“.</li>
        <li><b>${page("data_structures/lsm_tree", "LSM tree")}</b>: gde filter štedi posao pravoj bazi.</li></ul>`],
    ],
  };

  const POOL = ["jabuka", "kruska", "sljiva", "visnja", "malina", "mango", "orah", "avokado", "dunja", "kupina", "limun", "nar", "urma", "badem", "kesten", "dud", "ribizla", "borovnica", "banana", "šljiva"];
  LC.start({
    title: "Cuckoo filter", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Približan skup iz kog može i da se briše: od reči ostaje kratak otisak u jednoj od dve kante, a druga se računa iz njega samog.",
    input: {
      fields: [{ id: "ops", label: "redom: +reč dodaj, -reč obriši, ?reč pitaj", size: 78 }],
      presets: [
        { label: "Istiskivanje, brisanje i dva lažna „možda“", values: { ops: "+dud +orah +ribizla +malina +jabuka +dunja +kruska +borovnica -orah ?orah ?malina ?mango ?banana" } },
        { label: "Brisanje reči koja nije dodata", values: { ops: "+kruska +jabuka +dunja ?mango -mango ?kruska ?jabuka" } },
        { label: "Ista reč pet puta", values: { ops: "+jabuka +jabuka +jabuka +jabuka +jabuka -jabuka ?jabuka ?nar" } },
        { label: "Dovoljno mesta", values: { ops: "+jabuka +dunja +nar -dunja ?dunja ?nar" } },
      ],
      parse(v) {
        const ops = v.ops.trim().toLowerCase().split(/[\s,]+/).filter(Boolean).map((s) => {
          const m = /^([+\-−–?])([a-zčćžšđ]{1,9})$/.exec(s);
          if (!m) throw new Error(`„${s}“: treba +reč, -reč ili ?reč, a reč ima od 1 do 9 slova.`);
          return m[1] === "+" ? { add: m[2] } : m[1] === "?" ? { ask: m[2] } : { cut: m[2] };
        });
        const n = (k) => ops.filter((o) => o[k]).length;
        if (n("add") < 1 || n("add") > 9) throw new Error("Za prikaz treba od 1 do 9 dodavanja.");
        if (n("ask") < 1 || n("ask") > 5) throw new Error("Za prikaz treba od 1 do 5 pitanja.");
        if (n("cut") > 4) throw new Error("Za prikaz najviše 4 brisanja.");
        return { ops };
      },
      random(rnd) {
        const few = 2 + Math.floor(rnd() * POOL.length), word = () => (rnd() < 0.8 ? POOL[Math.floor(rnd() * few) % POOL.length] : Array.from({ length: 1 + Math.floor(rnd() * 9) }, () => "abcdeghijklmnoprstuvzčćžšđ"[Math.floor(rnd() * 26)]).join(""));
        const ops = [{ add: word() }]; let adds = 1, cuts = 0, asks = 0;
        for (let i = Math.floor(rnd() * 16); i > 0; i--) { const d = rnd(); if (d < 0.55 && adds < 9) { ops.push({ add: word() }); adds++; } else if (d < 0.75 && cuts < 4) { ops.push({ cut: word() }); cuts++; } else if (asks < 4) { ops.push({ ask: word() }); asks++; } }
        ops.push({ ask: word() });
        return { ops };
      },
      /** Tačni odgovori za zadatak. Filter sme lažno „možda“, a „ne“ za reč koja je unutra samo posle brisanja reči koja nije bila unutra, ili ako reč nije stala. */
      valid({ ops }, ans, scene) {
        const [text, rest] = ans.split("; nije stalo: "), lost = rest ? rest.split(", ") : [], id = typeof scene === "string" ? scene : scene?.id;
        if (lost.length && (id !== "cuckoo" || !lost.every((w) => ops.filter((o) => o.add === w).length > 0))) return false;
        const parts = text.split(", "), count = new Map(), left = new Map(); let k = 0, wild = false, ok = true;
        lost.forEach((w) => left.set(w, (left.get(w) ?? 0) + 1));
        for (const o of ops) {
          if (o.add) count.set(o.add, (count.get(o.add) ?? 0) + 1);
          else if (o.cut) { const n = count.get(o.cut) ?? 0; if (n) count.set(o.cut, n - 1); else wild = true; }
          else { const inside = (count.get(o.ask) ?? 0) > 0, p = parts[k++]; const a = p?.startsWith(`${o.ask}: `) ? p.slice(o.ask.length + 2) : null;
            ok &&= id === "zadatak" ? a === (inside ? YES : NO) : a === MAYBE || (a === NO && (!inside || wild || lost.length > 0)); }
        }
        return ok && k === parts.length;
      },
    },
    scenes: [task, counting, cuckoo], compare, deep,
  });
})();
