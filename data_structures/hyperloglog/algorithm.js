// HyperLogLog: približan broj različitih u stalnoj memoriji, naspram HashSet-a i linearnog brojanja. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 14, ...o });
  const dec = (x, d = 1) => x.toFixed(d).replace(".", ",").replace(/,0+$/, "");

  // ---------- isti heš i isti račun kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, P = 4, M = 16, BITS = 64;
  const hash = (w) => { let h = 0xcbf29ce484222325n; for (const c of w) h = ((h ^ BigInt(c.charCodeAt(0))) * 0x100000001b3n) & M64; h = ((h ^ (h >> 33n)) * 0xff51afd7ed558ccdn) & M64; h = ((h ^ (h >> 33n)) * 0xc4ceb9fe1a85ec53n) & M64; return h ^ (h >> 33n); };
  const binary = (w) => hash(w).toString(2).padStart(64, "0");
  /** Mesto prve jedinice u nizu nula i jedinica, od 1. */
  const rankOf = (bits) => { const i = bits.indexOf("1"); return (i < 0 ? bits.length : i) + 1; };
  const spot = (w) => { const b = binary(w); return { at: parseInt(b.slice(0, P), 2), rank: rankOf(b.slice(P)) }; };
  const rawOf = (regs) => (0.673 * M * M) / regs.reduce((s, r) => s + 0.5 ** r, 0);
  const estimate = (regs) => { const raw = rawOf(regs), empty = regs.filter((r) => r === 0).length; return raw <= 2.5 * M && empty > 0 ? M * Math.log(M / empty) : raw; };
  const linear = (zeros) => BITS * Math.log(BITS / Math.max(1, zeros));
  const about = (x) => `oko ${Math.round(x)}`;
  const distinct = (ids) => new Set(ids).size;
  const expected = (ids) => `različitih: ${distinct(ids)}`;

  /** Prvih nekoliko događaja ide jedan po jedan, a ostatak u najviše četiri gomile. */
  const steps = (ids) => {
    const single = ids.length <= 9 ? ids.length : 5, rest = ids.slice(single), size = Math.max(1, Math.ceil(rest.length / 4)), out = ids.slice(0, single).map((id, i) => ({ ids: [id], done: i + 1 }));
    for (let i = 0; i < rest.length; i += size) out.push({ ids: rest.slice(i, i + size), done: single + Math.min(rest.length, i + size), bulk: true });
    return out;
  };
  const noteOf = (s, ids) => (s.bulk ? `odjednom ${s.ids.length}, ukupno poseta: ${s.done} od ${ids.length}` : `poseta ${s.done} od ${ids.length}: posetilac ${s.ids[0]}`);

  // ---------- crtež heša ----------
  const SHOWN = 24, HW = 28;
  /** Prvih 24 bita heša. `skip` bitova bira registar; nule iza njih su istaknute, a prva jedinica obojena. */
  const hashRow = (y, w, skip) => {
    const b = binary(w), rank = rankOf(b.slice(skip)), one = skip + rank - 1;
    return [label("hn", 16, y - 8, `heš broja ${w}, prvih ${SHOWN} od 64 bita`), ...[...b.slice(0, SHOWN)].map((c, i) => mark.cell(`h${i}`, 16 + i * (HW + 2) + (i >= skip && skip ? 8 : 0), y, HW, 32, c, { size: 15, state: i < skip ? "compare" : i < one ? "active" : i === one ? "found" : "seen" }))];
  };

  // ---------- Zadatak ----------
  const H = 372;
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Koliko ih je bilo, ako nijedan nije zapamćen", height: 330,
    lead: "Posete sajtu stižu bez kraja, i isti posetilac dolazi više puta. Koliko je <b>različitih</b> posetilaca bilo, u memoriji koja ne raste?",
    article: [
      ["Šta se traži", `
        <p>Tok događaja, i u svakom oznaka: broj posetioca, adresa, tekst pretrage. Traži se broj različitih oznaka, a ne broj događaja. Obično brojanje to ne ume, jer za svaku novu posetu mora da se zna da li je taj posetilac već bio.</p>
        <p>Dozvoljena je mala greška u oba smera. Memorija mora da bude ista za hiljadu i za milijardu posetilaca, a brojači sa više servera moraju da mogu da se spoje.</p>`],
      ["Zašto tačan odgovor košta", `
        <p>Da bi ponovljen posetilac bio prepoznat, svi raniji moraju negde da budu zapisani. Memorija raste sa brojem različitih. Jedan brojač to još i podnese, ali izveštaj po stranici, po danu i po zemlji ima ih na hiljade.</p>`],
      ["Ključno zapažanje", `
        <p>Heš od svake oznake napravi 64 bita koji izgledaju kao bacanje novčića. Polovina heševa počinje sa 1, četvrtina sa 01, osmina sa 001. Heš u kome je prva jedinica tek na mestu r javlja se u proseku jednom na svakih <b>2<sup>r</sup></b> različitih oznaka.</p>
        <p>Ako je najdalja viđena prva jedinica na mestu 7, verovatno je prošlo oko 128 različitih. A isti posetilac uvek ima isti heš, pa <b>ponavljanje ne može da pomeri rekord</b>. Pamti se jedan mali broj, a duplikati se sami poništavaju.</p>`],
      ["Šta ne valja sa jednim rekordom", `
        <p>Odgovor može da bude samo 2, 4, 8, 16... pa i kad je sreća prosečna, greška je velika. A sreća nije uvek prosečna: jedan jedini heš sa dugim nizom nula zauvek pomeri rekord. Sledeće scene pokazuju prvo dva druga puta, pa kako se od mnogo slabih rekorda napravi dobar.</p>`],
    ],
    frames(ids) {
      const f = [], n = distinct(ids); let best = 0, done = 0, fresh = 0;
      const push = (o) => f.push({ best, done, real: distinct(ids.slice(0, done)), ...o });
      push({ note: "još nije stigao niko", say: "Pamtiće se samo jedan broj: rekord. To je najdalje mesto na kome se u hešu nekog posetioca pojavila prva jedinica." });
      for (const s of steps(ids)) {
        const before = best, again = !s.bulk && ids.slice(0, s.done - 1).includes(s.ids[0]), ranks = s.ids.map((id) => rankOf(binary(String(id)))), top = Math.max(...ranks), w = String(s.ids[ranks.indexOf(top)]); best = Math.max(best, top); done = s.done;
        push({ note: noteOf(s, ids), w, say: s.bulk ? `Stiglo ih je još ${s.ids.length}. Najduži niz nula među njima ima posetilac ${w}: prva jedinica je na mestu ${top}. ${best > before ? `Rekord raste sa ${before} na ${best}.` : `Rekord ostaje ${best}.`}` : again ? `Posetilac ${w} je već bio. Heš mu je isti, pa je i mesto prve jedinice isto, ${top}. Rekord se ne menja, i niko nije morao da pamti da je već dolazio.` : `Prva jedinica u hešu je na mestu ${top}.${fresh++ ? "" : ` Takav početak ima jedan od ${2 ** top} heševa.`} ${best > before ? `To je nov rekord, i procena je 2 na ${best}, dakle ${2 ** best}.` : `Rekord je i dalje ${best}.`}` });
      }
      const claim = 2 ** best;
      push({ note: "kraj toka", w: undefined, answer: expected(ids), say: `Bilo je ${n} različitih, a jedan rekord kaže ${claim}. ${claim > 1.5 * n ? "Neko je imao dug niz nula, i to se više ne može ispraviti." : claim < n / 1.5 ? "Ovog puta niko nije imao dovoljno dug niz nula." : "Ovog puta je blizu, ali sledeći mogući odgovor je dvaput veći."} Red veličine je pogođen sa samo jednim malim brojem u memoriji. Treba ga još učiniti pouzdanim.` });
      return f;
    },
    draw(f) {
      const scale = 520 / Math.max(400, f.real, 2 ** f.best), claim = f.best ? 2 ** f.best : 0;
      return [strong("note", 16, 24, f.note), ...(f.w ? hashRow(62, f.w, 0) : []), strong("rec", 16, 138, `rekord: ${f.best ? `prva jedinica na mestu ${f.best}` : "nema ga"}`),
        label("l1", 16, 188, "stvarno"), mark.cell("b1", 110, 166, Math.max(2, f.real * scale), 34, "", { state: "seen" }), strong("v1", 122 + Math.max(2, f.real * scale), 188, String(f.real)),
        label("l2", 16, 242, "procena"), mark.cell("b2", 110, 220, Math.max(2, claim * scale), 34, "", { state: "active" }), strong("v2", 122 + Math.max(2, claim * scale), 242, String(claim)), label("m", 16, 306, "u memoriji je samo rekord; stvarni broj je na slici radi poređenja")];
    },
  };

  // ---------- 1. HashSet ----------
  const FIT = 33;
  const exact = {
    id: "tacno", tab: "1. HashSet", name: "HashSet", file: "exact", title: "Zapamti svakog, pa ih prebroj", height: 330,
    time: "O(dužina reči)", space: "O(sve različite reči)",
    lead: "Skup svih viđenih oznaka. Uvek je tačan, a uz broj daje i spisak. Memorija raste sa svakim novim posetiocem.",
    pro: "Tačan broj, i zna se ko je bio; broj se čita odmah", con: "Pamti svaku oznaku; spajanje dva servera prenosi sve oznake",
    article: [
      ["Ideja", `<p>Skup svaku oznaku čuva najviše jednom, pa je broj različitih njegova veličina. Kako tabela nalazi oznaku, opisuje ${page("data_structures/hash_map", "Hash map")}.</p>`],
      ["Koliko zauzima", `<p>Po oznaci: 24 bajta za opis ${code("String")}-a, jedan za oznaku mesta u tabeli, i sama slova na heap-u, a tabela je uz to uvek delom prazna. Izmerena memorija je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Prvo proveri ovo", `<p>Ako su oznake <b>redni brojevi</b>, i tačan skup ume da bude mali: ${page("data_structures/bitset", "bitset")} troši jedan bit po mogućem broju. Za milion korisnika to je 125 KB, bez ikakve greške. Ako oznake već stoje uređene na disku, dovoljno je jednom proći i brojati promene, bez dodatne memorije.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad se broj naplaćuje ili dokazuje, kad treba i spisak, i kad različitih ima malo. Na slici ih ima najviše nekoliko stotina, i tada ništa drugo nema smisla.</p>`],
      ["Detalj u Rustu", `<p>${code("insert(word.to_string())")} bez provere bi pravio nov ${code("String")} i za posetioca koji je već tu. Zato ${code("add")} prvo pita sa pozajmljenim ${code("&str")}, a kopiju pravi samo za novog. Cena je da se nova oznaka hešira dvaput.</p>`],
    ],
    frames(ids) {
      const f = [], list = []; let done = 0;
      const push = (o) => f.push({ list: [...list], done, letters: list.reduce((s, x) => s + String(x).length, 0), ...o });
      push({ note: "skup je prazan", hl: ["seen: HashSet<String>,"], say: "Svaka nova oznaka se upisuje cela. Slova na slici su brojevi posetilaca." });
      for (const s of steps(ids)) {
        const now = [...new Set(s.ids)].filter((id) => !list.includes(id)); list.push(...now); done = s.done;
        push({ note: noteOf(s, ids), now, hit: s.bulk ? undefined : s.ids[0], hl: [now.length ? "self.seen.insert(word.to_string());" : "if !self.seen.contains(word) {"], say: s.bulk ? `Od ${s.ids.length} poseta, novih posetilaca je ${now.length}. Svaki od njih je zauzeo novo mesto.` : now.length ? `Posetilac ${s.ids[0]} nije u skupu, pa se njegova oznaka kopira. U skupu ih je sada ${list.length}.` : `Posetilac ${s.ids[0]} je već u skupu. Ništa se ne upisuje.` });
      }
      push({ note: "kraj toka", hl: ["self.seen.len() as f64"], answer: expected(ids), say: `Različitih je tačno ${list.length}. Cena je što su svi oni i dalje u memoriji, i što bi još toliko novih posetilaca udvostručilo skup.` });
      return f;
    },
    draw(f) {
      const m = [strong("note", 16, 24, f.note)];
      f.list.slice(0, FIT).forEach((id, i) => m.push(mark.cell(`w${id}`, 16 + (i % 11) * 66, 46 + Math.floor(i / 11) * 48, 60, 38, String(id), { size: 16, state: f.hit === id ? (f.now?.includes(id) ? "active" : "found") : f.now?.includes(id) ? "active" : "idle" })));
      m.push(strong("more", 16, 222, f.list.length > FIT ? `i još ${f.list.length - FIT}, svaki sa svojim mestom` : " "), label("size", 16, 262, `u skupu: ${f.list.length} · slova u memoriji: ${f.letters} B · poseta do sada: ${f.done}`), label("s2", 16, 296, "uz to 24 B po oznaci za opis String-a, i mesto u tabeli"));
      return m;
    },
  };

  // ---------- 2. linearno brojanje ----------
  const flat = {
    id: "linearno", tab: "2. Linearno brojanje", name: "Linearno brojanje", file: "linear", title: "Iz broja praznih mesta vidi se koliko ih je bacano", height: 330,
    time: "O(dužina reči)", space: "O(najveći očekivan broj)",
    lead: "Heš svakoj oznaci da jedan bit. Ko je bio, ne zna se, ali udeo bitova koji su ostali nula govori koliko je različitih oznaka prošlo.",
    pro: "Vrlo tačno dok bitmapa nije skoro puna, i samo jedan bit po dodavanju", con: "Bitova mora da bude približno koliko i oznaka; puna bitmapa više ne govori ništa",
    article: [
      ["Ideja", `<p>Kuglice se bacaju u 64 kutije. Ako je posle bacanja prazna otprilike polovina, bacanja je bilo oko 44, iako se to više ne vidi iz samih kutija. Sudari se ne sprečavaju, nego se <b>uračunaju</b>.</p>`],
      ["Odakle formula", `<p>Jedna oznaka promaši dati bit sa verovatnoćom 1 − 1/b, gde je b broj bitova. Posle n različitih bit je i dalje nula sa verovatnoćom (1 − 1/b)<sup>n</sup>, a to je približno e<sup>−n/b</sup>. Udeo nula je dakle e<sup>−n/b</sup>, pa je <b>n = b · ln(b / nule)</b>. To je red u ${code("count")}.</p>`],
      ["Koliko je tačno", `<p>Dok je oznaka manje nego bitova, veoma. Sa 16 KB, dakle 131.072 bita, greška je u merenju oko jedne petine procenta sve do sto hiljada oznaka. To je bolje od HyperLogLog-a iste veličine; tabela je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Gde prestaje", `<p>Kad ostane samo nekoliko nula, svaka slučajnost pomera odgovor mnogo, a kad ne ostane nijedna, n može da bude bilo šta. Bitmapa od 64 bita ne ume da kaže više od 266. Test ${code("linear_counting_saturates")} joj da još dve hiljade novih oznaka, i odgovor se ne pomeri.</p>`],
      ["Zašto je ovde", `<p>Prvo, to je pravi izbor kad se gornja granica zna. Drugo, HyperLogLog je koristi za male brojeve: njegovi prazni registri su isto što i nule ovde. Od ${page("data_structures/bloom_filter", "Bloom filtera")} se razlikuje po pitanju: tamo se pita za jednu oznaku, a ovde samo za broj svih. Iz istog razloga je dovoljan jedan bit po oznaci.</p>`],
    ],
    frames(ids) {
      const f = [], on = Array(BITS).fill(false); let done = 0;
      const place = (id) => Number(hash(String(id)) & 63n), zeros = () => on.filter((x) => !x).length;
      const push = (o) => f.push({ on: [...on], done, zeros: zeros(), ...o });
      push({ note: "bitova: 64, svi su nula", hl: ["words: vec![0; bits / 64],"], say: "Šezdeset četiri bita, i ništa više. Na pravoj bitmapi bi ih bilo bar koliko i očekivanih posetilaca." });
      for (const s of steps(ids)) {
        const at = s.ids.map(place), fresh = new Set(at.filter((i) => !on[i])), again = !s.bulk && ids.slice(0, s.done - 1).includes(s.ids[0]); at.forEach((i) => { on[i] = true; }); done = s.done;
        push({ note: noteOf(s, ids), hits: fresh, old: s.bulk ? [] : fresh.size ? [] : at, hl: [s.bulk || fresh.size ? "self.words[at / 64] |= 1 << (at % 64);" : "let at = hash(word) as usize & (self.words.len() * 64 - 1);"], say: s.bulk ? `Od ${s.ids.length} poseta, novih bitova je upaljeno ${fresh.size}. ${fresh.size < new Set(s.ids).size ? "Ostali su pogodili bit koji je već bio jedan." : ""} Nula je ostalo ${zeros()}.` : again ? `Posetilac ${s.ids[0]} ima isti heš kao prošli put, dakle isti bit, ${at[0]}. On je već jedan, i ništa se ne menja.` : fresh.size ? `Heš šalje posetioca ${s.ids[0]} na bit ${at[0]}. Pali se, a ko ga je upalio ne pamti se.` : `Posetilac ${s.ids[0]} je nov, ali je njegov bit ${at[0]} već upalio neko drugi. Ovaj sudar će uračunati formula.` });
      }
      const z = zeros(), est = linear(z), n = distinct(ids);
      push({ note: "čitanje: prebroj nule", calc: `nula je ostalo ${z} od 64`, hl: ["self.words.iter().map(|w| w.count_zeros()).sum();"], say: `Upaljenih bitova je ${64 - z}, a različitih posetilaca je bilo više ili isto toliko, jer neki dele bit. Koliko ih je u senci drugih, govori udeo nula.` });
      push({ note: "kraj", calc: z ? `64 · ln(64 / ${z}) = ${dec(est)}` : "nijedna nula nije ostala: 64 · ln(64 / 1) = 266", hl: ["bits * (bits / f64::from(zeros.max(1))).ln()"], answer: about(est), say: z === 0 ? `Bitmapa je puna. Odgovor ${about(est)} je najviše što ume da kaže, a bilo ih je ${n}. Od sada bi isto rekla i za milion.` : `Procena je ${about(est)}, a bilo ih je ${n}. ${z < 8 ? "Nula je ostalo malo, pa bi i jedna više ili manje znatno pomerila odgovor." : "Dok nula ima dovoljno, ovo je veoma dobar način."}` });
      return f;
    },
    draw(f) {
      const m = [strong("note", 16, 24, f.note)];
      f.on.forEach((x, i) => m.push(mark.cell(`b${i}`, 16 + (i % 16) * 45, 46 + Math.floor(i / 16) * 42, 40, 34, x ? "1" : "0", { size: 15, state: f.hits?.has(i) ? "active" : f.old?.includes(i) ? "compare" : x ? "seen" : "idle" })));
      m.push(label("z", 16, 242, `poseta do sada: ${f.done} · jedinica: ${64 - f.zeros} · nula: ${f.zeros}`), strong("calc", 16, 282, f.calc ?? " "));
      return m;
    },
  };

  // ---------- 3. HyperLogLog ----------
  const HL = { at: "let at = (h >> (64 - self.index_bits)) as usize;", rank: "let rank = rest.leading_zeros().min(64 - self.index_bits) + 1;", max: "self.registers[at] = self.registers[at].max(rank as u8);" };
  const RW = 42, rx = (i) => 16 + i * (RW + 3.5);
  const hll = {
    id: "hyperloglog", tab: "3. HyperLogLog", name: "HyperLogLog", file: "hyperloglog", title: "Šesnaest malih rekorda umesto jednog velikog", height: H, best: true,
    time: "O(dužina reči)", space: "O(1)",
    lead: "Prva četiri bita heša biraju registar, a ostali prave rekord u njemu. Svaki registar je loša procena, a harmonijska sredina svih je dobra.",
    pro: "Stalna memorija za bilo koji broj; poznata greška; dva brojača se spajaju bez gubitka", con: "Greška ostaje i za velike i za srednje brojeve; čitanje prolazi kroz sve registre; ne zna se ko je bio",
    article: [
      ["Ideja", `<p>Jedan rekord je nepouzdan, a ponavljati isti tok sa mnogo različitih heš funkcija je skupo. Umesto toga se tok <b>podeli</b>: prva četiri bita heša odrede jednu od 16 grupa, a svaka grupa vodi svoj rekord nad ostalim bitovima. Heš se računa jednom, menja se najviše jedan registar, a dobije se 16 nezavisnih procena.</p>
        <p>Svaka grupa vidi oko šesnaestinu posetilaca. Registar r zato kaže „ovde ih je oko 2<sup>r</sup>“, pa se prosek grupe množi sa brojem grupa.</p>`],
      ["Zašto harmonijska sredina", `<p>Jedan registar sa dugim nizom nula tvrdi 512, dok ostali tvrde oko 8. Obična sredina bi poslušala njega. Harmonijska sabira <b>recipročne</b> vrednosti: 1/512 je skoro nula, pa usamljen srećan heš skoro ne utiče. Slika sa brojevima je u tabu „Dublje“.</p>
        <p>Ostaje stalna greška u jednom smeru, jer rekord u proseku ne pogađa baš 2<sup>r</sup>. Nju poništava množilac α: 0,673 za 16 registara, i 0,7213 / (1 + 1,079/m) od 128 naviše. Autori su ga izveli računom, a ne podešavanjem.</p>`],
      ["Ispravka za male brojeve", `<p>Prazan registar je nula, a formula ga čita kao „ovde ih je 2<sup>0</sup> = 1“. Zato potpuno prazan brojač tvrdi 0,673 · 16 = 10,8 posetilaca, a brojač sa 16.384 registra preko 11.000. Dok ima praznih registara a procena nije veća od 2,5 · m, bolje je zaboraviti rekorde i gledati samo udeo praznih. To je tačno linearno brojanje iz scene 2, sa registrima umesto bitova.</p>`],
      ["Kolika je greška", `<p>Srednja greška je oko <b>1,04 / √m</b>, i ne zavisi od broja posetilaca:</p>
        <table><thead><tr><th>registara</th><th>memorija po bajt</th><th>greška</th></tr></thead><tbody><tr><td>16</td><td>16 B</td><td>26 %</td></tr><tr><td>1.024</td><td>1 KB</td><td>3,3 %</td></tr><tr><td>16.384</td><td>16 KB</td><td>0,81 %</td></tr></tbody></table>
        <p>Dvaput manja greška traži četiri puta više memorije. Ovo je srednja greška, a ne granica: otprilike svaka treća procena je dalje od nje. Test ${code("standard_error_is_as_promised")} je meri na 200 različitih tokova, za 64, 256 i 1.024 registra, i dobija vrednost do 20 % udaljenu od formule.</p>`],
      ["Zašto se dva brojača spajaju", `<p>Registar je najveći rekord svoje grupe, a najveći od svih je najveći od dva najveća. Zato se po registru uzme veći, i dobije se <b>baš onaj brojač</b> koji bi nastao da je sve video jedan. Posetilac koji je bio na oba servera ne broji se dvaput, jer mu je heš isti. Test ${code("merge_is_the_same_as_together")} to proverava.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("leading-zeros-i-ilog2", "<code>leading_zeros</code>")} na nuli vraća 64, a posle pomeranja za ${code("index_bits")} pravih bitova je manje. Otuda ${code(".min(64 - self.index_bits)")}.</li>
        <li>Rekord je najviše 61, pa staje u ${code("u8")}, i to sa dva bita viška. ${concept("pakovanje-u-bite", "Pakovanjem")} po šest bitova 16.384 registra staju u 12 KB umesto 16, a svako čitanje tada spaja delove dva bajta.</li>
        <li>${code("histogram")} prvo prebroji koliko registara ima koju vrednost. Različitih vrednosti je najviše šezdesetak, pa se stepeni dvojke računaju toliko puta, a ne 16.384 puta.</li>
        <li>Heš mora dobro da meša <b>gornje</b> bitove. Sam FNV-1a to za kratke reči ne radi: hiljadu oznaka od 0 do 999 bi od 1.024 registra pogodilo samo 16. Zato iza njega idu dva množenja sa pomeranjem, a test ${code("plain_fnv_is_not_enough")} čuva taj podatak.</li></ul>`],
    ],
    frames(ids) {
      const f = [], regs = Array(M).fill(0), n = distinct(ids); let done = 0, first = 0;
      const push = (o) => f.push({ regs: [...regs], done, ...o });
      push({ note: "registara: 16, svi su nula", hl: ["registers: vec![0; 1 << index_bits],"], say: "Šesnaest registara, svaki sa svojim rekordom. Nula znači da u toj grupi još nije bio niko." });
      for (const s of steps(ids)) {
        const old = [...regs], hits = s.ids.map((id) => spot(String(id))), again = !s.bulk && ids.slice(0, s.done - 1).includes(s.ids[0]); hits.forEach(({ at, rank }) => { regs[at] = Math.max(regs[at], rank); }); done = s.done;
        const up = regs.flatMap((r, i) => (r > old[i] ? [i] : [])), { at, rank } = hits[0], w = String(s.ids[0]);
        push({ note: noteOf(s, ids), w: s.bulk ? undefined : w, up, same: s.bulk || up.length ? [] : [at], hl: s.bulk ? [HL.max] : up.length ? [HL.at, HL.rank, HL.max] : [HL.max],
          say: s.bulk ? `Stiglo ih je još ${s.ids.length}. Registara koji su dobili nov rekord: ${up.length}. Praznih je ostalo ${regs.filter((r) => !r).length}. ${up.length < 6 ? "Što ih je više prošlo, rekord se ređe obara." : ""}` : again ? `Posetilac ${w} opet: isti registar ${at} i isto mesto prve jedinice, ${rank}. Ponavljanje ništa ne menja.` : `${first++ ? "" : "Prva četiri bita biraju registar, a u ostalima se traži prva jedinica. "}Posetilac ${w}: registar ${at}, prva jedinica na mestu ${rank}. ${up.length ? `Bilo je ${old[at]}, pa se upisuje ${rank}.` : `Tu već piše ${old[at]}, pa ostaje.`}` });
      }
      const sum = regs.reduce((s, r) => s + 0.5 ** r, 0), raw = rawOf(regs), empty = regs.filter((r) => !r).length, small = raw <= 2.5 * M && empty > 0, est = estimate(regs);
      push({ note: "čitanje: recipročne vrednosti", parts: true, calc: `zbir svih 1/2^r je ${dec(sum, 3)}`, hl: ["sum += f64::from(n) * 0.5f64.powi(r);"], say: `Registar r govori 2<sup>r</sup>, a sabira se 1/2<sup>r</sup>. Najviše doprinose mali registri${empty ? ", a prazan ceo jedan" : ""}. Najveći, ${Math.max(...regs)}, dodaje samo 1/${2 ** Math.max(...regs)}.` });
      push({ note: "čitanje: sirova procena", parts: true, calc: `0,673 · 16 · 16 / ${dec(sum, 3)} = ${dec(raw)}`, hl: ["alpha * m * m / sum"], say: `Broj grupa podeljen zbirom je harmonijska sredina, još jednom puta broj grupa je ceo tok, a 0,673 poništava stalnu grešku. Dobije se ${dec(raw)}.` });
      push({ note: "kraj", parts: true, calc: small ? `praznih: ${empty}, pa 16 · ln(16 / ${empty}) = ${dec(est)}` : empty ? `${dec(raw)} je preko 2,5 · 16 = 40, pa ispravka ne treba` : "praznih registara nema, pa ispravka ne važi", hl: small ? ["if raw <= 2.5 * m && empty > 0 {", "return m * (m / f64::from(empty)).ln();"] : ["if raw <= 2.5 * m && empty > 0 {"], answer: about(est),
        say: `${small ? `Procena nije preko 40, a praznih registara ima ${empty}. Tada je udeo praznih bolji pokazatelj od rekorda. ` : ""}Odgovor je ${about(est)}, a bilo ih je ${n}. Sa 16 registara srednja greška je 26 %, i na slici je namerno toliko velika. Sa 16.384 registra bi bila 0,81 %.` });
      return f;
    },
    draw(f) {
      const m = [strong("note", 16, 24, f.note)];
      if (f.w) m.push(...hashRow(64, f.w, P), label("g1", 16, 118, "bira registar"), label("g2", 146, 118, "do prve jedinice"));
      m.push(label("rn", 16, 154, "registri: najdalje mesto prve jedinice u svakoj grupi"), ...f.regs.map((r, i) => mark.cell(`r${i}`, rx(i), 164, RW, 40, String(r), { size: 18, sub: String(i), state: f.up?.includes(i) ? "active" : f.same?.includes(i) ? "compare" : r ? "seen" : "idle" })));
      if (f.parts) m.push(label("pn", 16, 258, "1/2^r"), ...f.regs.map((r, i) => label(`p${i}`, rx(i) + RW / 2, 280, r ? (r > 13 ? "~0" : `1/${2 ** r}`) : "1", { size: 12, anchor: "middle" })));
      m.push(strong("calc", 16, 320, f.calc ?? " "), label("d", 16, 354, `poseta do sada: ${f.done} · praznih registara: ${f.regs.filter((r) => !r).length} · memorija: 16 B`));
      return m;
    },
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n), FILES = [["exact", "HashSet"], ["linear", "Linearno brojanje"], ["hyperloglog", "HyperLogLog"]];
  const compare = {
    nLabel: "različitih oznaka",
    layouts: [["dodavanje", "1.000 dodavanja"], ["procena", "čitanje broja"]],
    benchNote: "HyperLogLog ima 16.384 registra, a linearno brojanje 131.072 bita, dakle oba po 16 KB. Dodavanje je <b>1.000 poseta</b> posetilaca koji su već viđeni, slučajnim redom, a čitanje je jedan poziv <code>count</code>. Oznake imaju 11 do 16 slova. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Memorija je izmerena brojanjem zauzetih bajtova na heap-u. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: HyperLogLog",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), time = (x) => (x < 1e3 ? `${r(x)} ns` : x < 1e6 ? `${r(x / 1e3)} µs` : `${r(x / 1e6)} ms`), mem = (b) => (b >= 1e6 ? `${r(b / 1e6)} MB` : `${r(b / 1e3)} KB`), pct = (x) => `${num(Math.round(x * 100) / 100)} %`;
      const N = 1_000_000, ad = row(bench.dodavanje, N), rd = row(bench.procena, N), me = row(bench.memorija, N), line = (name, x, show) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const better = bench.greska.filter((x) => x.linear < x.hyperloglog).map((x) => x.n), last = bench.greska.at(-1), bump = bench.greska.reduce((a, b) => (Math.abs(b.mean) > Math.abs(a.mean) ? b : a)), fits = bench.memorija.filter((x) => x.exact < x.hyperloglog).map((x) => x.n);
      return `<p>Milion različitih posetilaca:</p><table><thead><tr><th></th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${line("memorija ukupno", me, mem)}${line("1.000 dodavanja", ad, time)}${line("čitanje broja", rd, time)}</tbody></table>
        <p>Izabran je jer jedini ispunjava sve iz zadatka: memorija je stalna, ma koliko posetilaca došlo, a greška se zna unapred. Na milion oznaka troši ${num(Math.round(me.exact / me.hyperloglog))} puta manje memorije od skupa.</p>
        <p>Srednja greška, iz mnogo tokova sa različitim oznakama. Po formuli za 16.384 registra treba da bude 0,81 %:</p>
        <table><thead><tr><th>različitih</th><th>Linearno brojanje</th><th>HyperLogLog</th><th>od toga stalno na istu stranu</th></tr></thead><tbody>
        ${bench.greska.map((x) => `<tr><td>${num(x.n)}</td><td>${pct(x.linear)}</td><td>${pct(x.hyperloglog)}</td><td>${pct(x.mean)}</td></tr>`).join("")}</tbody></table>
        <ul><li><b>Gde izabrano gubi, tačnost dok bitmapa nije puna:</b> ${better.length ? `do ${num(Math.max(...better))} oznaka linearno brojanje iste veličine greši manje` : "linearno brojanje ovde nije bilo tačnije ni na jednoj veličini"}. Na ${num(last.n)} oznaka mu je greška ${pct(last.linear)}, jer je bitmapa puna. Ako se gornja granica zna, uzmi njega.</li>
        <li><b>Gde gubi, na prelazu:</b> na ${num(bump.n)} oznaka, malo iznad 2,5 · m, odgovor je u proseku pomeren za ${pct(bump.mean)}. To nije loša sreća, nego osobina same formule baš tu gde ispravka prestaje. Novije izvedbe tu grešku oduzimaju pomoću tabele.</li>
        <li><b>Gde gubi, čitanje:</b> ${time(rd.hyperloglog)} po pozivu, jer se prolazi kroz sve registre. Skup svoju veličinu samo pročita. Za broj koji se prikazuje jednom u sekundi to je svejedno, a posle svakog dodavanja nije.</li>
        <li><b>Gde gubi, malo oznaka:</b> ${fits.length ? `do ${num(Math.max(...fits))} različitih skup zauzima manje memorije` : "ni na jednoj izmerenoj veličini skup nije manji"}, a tačan je.</li></ul>`;
    },
    article: [
      ["Kako da izabereš", `
        <table><thead><tr><th>pitanje</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>koliko različitih, a oznake su redni brojevi</td><td>${page("data_structures/bitset", "bitset")}, tačno</td></tr>
        <tr><td>koliko različitih, a ima ih nekoliko hiljada</td><td>${code("HashSet")}</td></tr>
        <tr><td>koliko različitih, gornja granica se zna</td><td>linearno brojanje</td></tr>
        <tr><td>koliko različitih, bez granice, ili sa mnogo brojača koji se spajaju</td><td>HyperLogLog</td></tr>
        <tr><td>da li je baš ovaj već bio</td><td>${page("data_structures/bloom_filter", "Bloom filter")}</td></tr>
        <tr><td>koliko puta je baš ovaj bio</td><td>${page("data_structures/count_min_sketch", "Count-Min Sketch")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>HashSet</th><th>Linearno brojanje</th><th>HyperLogLog</th></tr></thead><tbody>
        <tr><td>sto puta više posetilaca</td><td>sto puta više memorije</td><td>nova, veća bitmapa i brojanje iz početka</td><td>ništa</td></tr>
        <tr><td>zbir za sedam dana, bez duplikata</td><td>unija sedam skupova</td><td>${code("|")} sedam bitmapa</td><td>najveći registar od sedam</td></tr>
        <tr><td>koliko ih je bilo i juče i danas</td><td>presek, tačno</td><td colspan="2">samo posredno, |A| + |B| − |A ∪ B|, sa velikom greškom kad je presek mali</td></tr>
        <tr><td>izbaci jednog posetioca</td><td>${code("remove")}</td><td colspan="2">ne može: ne zna se da li je isti bit ili rekord postavio još neko</td></tr>
        <tr><td>dvaput manja greška</td><td>već je nema</td><td>veća bitmapa</td><td>četiri puta više registara</td></tr></tbody></table>`],
      ["Gde se koristi", `
        <p>Redis ga ima kao gotov tip: ${code("PFADD")} dodaje, ${code("PFCOUNT")} čita, a ${code("PFMERGE")} spaja. Njegova dokumentacija navodi najviše 12 KB po brojaču i srednju grešku od 0,81 %. To je baš 16.384 registra po šest bitova. Standardna biblioteka Rusta ga nema.</p>`],
      ["Kako čitati merenje", `
        <p>Linearno brojanje i HyperLogLog pri dodavanju rade skoro isti posao: jedan heš i jedno mesto u 16 KB. Skup mora i da pročita sačuvana slova i da ih uporedi, a sa milion oznaka su ona razbacana po heap-u. Heš funkcije nisu iste: skup ima podrazumevanu iz biblioteke, otpornu na nameštene ključeve, pa je deo razlike odatle.</p>
        <p>Greška je izmerena, a ne prepisana iz formule. Za najveće brojeve oznaka tokova je bilo samo nekoliko desetina, pa je i sama izmerena vrednost tu grublja.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>HyperLogLog++.</b> Ista ideja, uz tabelu koja ispravlja pomeraj na prelazu, i štedljiv zapis dok je većina registara prazna. Ovde je izvorni oblik, da se vidi čemu te dopune služe.</li>
        <li><b>Ispravka za velike brojeve.</b> Izvorni opis ima i nju, zbog sudara u hešu od 32 bita. Sa 64 bita ne treba.</li>
        <li><b>K najmanjih heševa (KMV).</b> Čuva k najmanjih viđenih heševa, i iz najvećeg od njih računa broj. Greška je za istu memoriju veća, ali se iz dva takva uzorka procenjuje i presek. Nije mereno ovde.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const REG = [3, 2, 4, 3, 9, 3, 2, 4];
  const mean = {
    label: "osam registara, a u jednom je srećan heš", height: 264,
    frames: () => [
      { n: 1, say: "Osam registara. Sedam ih govori od 4 do 16, a jedan 512, jer je u njegovoj grupi neko imao osam nula zaredom." },
      { n: 2, say: "Obična sredina sabira tvrdnje: 576 podeljeno sa 8 je 72. Skoro ceo zbir je od jednog registra. Da njega nema, sredina bi bila oko 9." },
      { n: 3, say: "Harmonijska sredina sabira recipročne vrednosti. Srećan registar dodaje samo 1/512, a zbir je 1,002. Osam podeljeno time je oko 8, kao da ga i nema." },
    ],
    draw(f) {
      const col = (i) => 150 + i * 74, state = (r) => (r === 9 ? "compare" : "idle");
      const m = [label("n1", 16, 45, "registar r"), ...REG.map((r, i) => mark.cell(`r${i}`, col(i), 20, 64, 38, String(r), { size: 17, state: state(r) })), label("n2", 16, 103, "tvrdi 2^r"), ...REG.map((r, i) => mark.cell(`v${i}`, col(i), 78, 64, 38, String(2 ** r), { size: 16, state: f.n === 2 && r === 9 ? "compare" : "idle" }))];
      if (f.n === 3) m.push(label("n3", 16, 161, "sabira 1/2^r"), ...REG.map((r, i) => mark.cell(`p${i}`, col(i), 136, 64, 38, `1/${2 ** r}`, { size: 14, state: r === 9 ? "found" : "idle" })));
      if (f.n > 1) m.push(strong("t1", 16, 212, "obična sredina: 576 / 8 = 72")); if (f.n > 2) m.push(strong("t2", 16, 242, "harmonijska sredina: 8 / 1,002 = 7,98"));
      return m;
    },
  };
  const RA = [2, 0, 4, 1, 3, 1, 5, 2], RB = [1, 3, 4, 2, 0, 1, 2, 6];
  const merge = {
    label: "osam registara sa dva servera", height: 250,
    frames: () => [
      { n: 1, say: "Server A je brojao svoje posetioce. Šalje samo registre, a ne spisak." },
      { n: 2, say: "Server B ima isto toliko registara i istu heš funkciju. Posetilac koji je bio na oba je u oba brojača uticao na isti registar, istim mestom prve jedinice." },
      { n: 3, say: "Po registru se uzima veći. Rezultat je brojač koji bi nastao da je sve posete video jedan server, pa se zajednički posetioci ne broje dvaput. <b>Zbir</b> dve procene bi ih brojao dvaput." },
    ],
    draw(f) {
      const cells = (k, y, name, v, state) => [label(`${k}n`, 16, y + 25, name), ...v.map((x, i) => mark.cell(`${k}${i}`, 150 + i * 74, y, 64, 38, String(x), { size: 17, state: state(i) }))];
      return [...cells("a", 20, "server A", RA, (i) => (f.n === 1 ? "active" : f.n === 3 && RA[i] >= RB[i] ? "found" : "idle")), ...(f.n > 1 ? cells("b", 76, "server B", RB, (i) => (f.n === 2 ? "active" : RB[i] >= RA[i] ? "found" : "idle")) : []), ...(f.n > 2 ? cells("m", 152, "veći od dva", RA.map((x, i) => Math.max(x, RB[i])), () => "found") : []), strong("t", 16, 234, f.n > 2 ? "isto kao da je sve brojao jedan" : f.n > 1 ? "isti posetilac, isti registar" : "osam malih brojeva")];
    },
  };
  const regsFor = (n) => { const r = Array(M).fill(0); for (let i = 1; i <= n; i++) { const { at, rank } = spot(String(i)); r[at] = Math.max(r[at], rank); } return r; };
  const small = {
    label: "šesnaest registara, posetioci od 1 do n", height: 250,
    frames: () => [0, 3, 10].map((n) => { const regs = regsFor(n), raw = rawOf(regs), est = estimate(regs), empty = regs.filter((r) => !r).length; return { n, raw, est, empty, say: n === 0 ? "Nije bio niko. Formula sa rekordima ipak kaže 10,8: svaki prazan registar čita kao jednog posetioca. Udeo praznih kaže tačno nula." : `Bilo ih je ${n}, a praznih registara je ${empty}. Rekordi kažu ${dec(raw)}, a udeo praznih ${dec(est)}. ${n === 3 ? "Praznih registara je i dalje mnogo više od popunjenih, i oni kvare zbir recipročnih." : "Kako se registri pune, sirova procena postaje upotrebljiva, i negde oko 2,5 · m ispravka prestaje da treba."}` }; }),
    draw(f) {
      const bar = (k, y, name, v, state) => [label(`${k}l`, 16, y + 22, name), mark.cell(`${k}b`, 170, y, Math.max(2, v * 20), 34, "", { state }), strong(`${k}v`, 182 + Math.max(2, v * 20), y + 22, dec(v))];
      return [...bar("r", 20, "stvarno", f.n, "seen"), ...bar("w", 78, "samo rekordi", f.raw, "compare"), ...bar("e", 136, "udeo praznih", f.est, "found"), strong("t", 16, 226, `praznih registara: ${f.empty} od 16`)];
    },
  };
  const deep = {
    title: "HyperLogLog iznutra",
    figures: { "Zašto harmonijska sredina": mean, "Kad je registara previše za toliko posetilaca": small, "Spajanje dva brojača": merge },
    article: [
      ["Problem", `<p>Brojanje različitih izgleda kao brojanje, a zapravo je pamćenje: da bi se nešto preskočilo jer je već bilo, mora da se zna šta je sve bilo. Tačan odgovor za proizvoljan tok zato ne može da se dobije u maloj stalnoj memoriji, i neko mora da popusti. Ovde popušta tačnost.</p>`],
      ["Rešenje", `<p>Umesto oznaka se pamti nešto što zavisi samo od <b>skupa</b> viđenih oznaka, a ne od redosleda i ponavljanja: najduži niz nula u hešu. Zatim se od mnogo takvih grubih merenja napravi jedno dobro. Naziv dolazi otuda što registar čuva mesto prve jedinice, a za to je potrebno samo log log n bitova.</p>`],
      ["Odakle ideja", `<p>Philippe Flajolet, Éric Fusy, Olivier Gandouet i Frédéric Meunier objavili su ga 2007. godine. Zasniva se na ranijem radu u kome su Flajolet i Martin osamdesetih prvi put brojali različite iz obrazaca bitova u hešu.</p>`],
      ["Analogija", `<p>Neko kaže da je danas bacao novčić u serijama, i da mu je najbolja serija bila tri pisma zaredom. Verovatno nije dugo bacao. Ako kaže petnaest, bacao je ceo dan, ili je imao neverovatnu sreću. Od jedne osobe se to dvoje ne može razlikovati, a od hiljadu ljudi može.</p>`],
      ["Zašto harmonijska sredina", `<p>Rekordi su iskrivljeni u jednu stranu: ne mogu da budu mnogo manji od očekivanog, jer u grupi od stotinu heševa skoro sigurno neki počinje sa nekoliko nula, a mogu da budu mnogo veći. Obična sredina brojeva 2<sup>r</sup> je zato gotovo određena najvećim. Harmonijska je određena malim, a njih jedan izuzetak ne pomera.</p>`],
      ["Kad je registara previše za toliko posetilaca", `<p>Deoba toka u grupe pretpostavlja da u svakoj grupi ima nekoga. Dok je posetilaca manje nego registara, to nije ispunjeno, i rekordi ne govore ništa. Na sreću, baš tada prazni registri govore mnogo. Slika koristi iste registre za obe procene.</p>`],
      ["Spajanje dva brojača", `<p>Najveći od brojeva ne zavisi od redosleda, i ne smeta mu ponavljanje. Zato se brojači po satu mogu spojiti u dan, dani u mesec, a serveri u celinu, bilo kojim redom i makar neki dvaput. Obrnuto ne može: iz najvećeg se ne vidi šta bi bilo da neko nije došao, pa se stari sat ne može oduzeti. Kod ${page("data_structures/count_min_sketch", "Count-Min Sketch-a")} može, jer su tamo zbirovi.</p>`],
      ["Presek samo posredno", `<p>Broj zajedničkih posetilaca može da se dobije kao |A| + |B| − |A ∪ B|, ali greška svakog sabirka je procenat <b>njega</b>, a ne razlike. Sa milion posetilaca oba dana i greškom od 0,81 %, svaki sabirak je pogrešan za oko osam hiljada ili više. Ako je zajedničkih bilo pet hiljada, rezultat ne znači ništa.</p>`],
      ["Kako se implementira", `<ol><li>Iz dozvoljene greške izaberi broj registara, m = (1,04 / greška)², zaokružen naviše na stepen dvojke.</li><li>Heš od 64 bita, sa dobrim gornjim bitovima, isti na svim serverima koji se spajaju.</li><li>Prvih log₂ m bitova bira registar, u ostalima se traži prva jedinica, i čuva se najveće mesto.</li><li>Čitanje: harmonijska sredina, puta m, puta α.</li><li>Dok je procena do 2,5 · m i ima praznih registara, računaj iz praznih.</li></ol>`],
      ["Prednosti i mane", `<ul><li><b>Za:</b> 16 KB po brojaču, pa ih može biti na hiljade: po stranici, po danu, po zemlji.</li><li><b>Za:</b> ponavljanje, redosled i dvostruko slanje iste poruke ne menjaju ništa.</li><li><b>Protiv:</b> odgovara na samo jedno pitanje. Ni ko je bio, ni koliko puta, ne može da se sazna naknadno.</li><li><b>Protiv:</b> ko zna heš funkciju, može da pošalje nekoliko oznaka sa dugim nizovima nula u svim registrima i tako naduva broj. Za podatke spolja treba heš sa tajnim ključem, kao u ${concept("hasher-i-buildhasherdefault", "HashMap-u")}, ali tada isti ključ moraju da imaju svi serveri.</li></ul>`],
      ["Veze sa drugim stranicama", `<ul><li><b>${page("data_structures/count_min_sketch", "Count-Min Sketch")}</b>: koliko puta je bila data oznaka. I on deli tok hešom, ali sabira, pa ume da poništi dodavanje.</li><li><b>${page("data_structures/bloom_filter", "Bloom filter")}</b>: da li je data oznaka bila. Memorija mu raste sa brojem oznaka.</li><li><b>${page("data_structures/bitset", "Bitset")}</b>: tačan odgovor, kad su oznake mali brojevi.</li><li><b>${page("data_structures/hash_map", "Hash map")}</b>: šta radi skup koji pamti sve.</li><li>Pojmovi: ${concept("leading-zeros-i-ilog2", "leading_zeros and ilog2")}, ${concept("trailing-zeros-i-count-ones", "trailing_zeros and count_ones")}, ${concept("pakovanje-u-bite", "Bit packing")}, ${concept("hes-tabela", "Heš tabela")}.</li>
        <li><a href="../t_digest/index.html"><b>T-digest</b></a>: isti dogovor, malo greške za malu memoriju, ali za percentile.</li></ul>`],
    ],
  };

  LC.start({
    title: "HyperLogLog", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Približan broj različitih u stalnoj memoriji: najduži niz nula u hešu, po grupama, pa harmonijska sredina.",
    input: {
      fields: [{ id: "ids", label: "posetioci redom (može i 1-100)", size: 56 }],
      presets: [
        { label: "Prvo ponavljanja, pa sto različitih", values: { ids: "7 12 7 30 12 1-100" } },
        { label: "Samo četvoro, i dolaze stalno", values: { ids: "5 9 5 9 14 5 21 14 9" } },
        { label: "Četiri stotine: bitmapa od 64 bita je puna", values: { ids: "1-400" } },
        { label: "Isti posetioci u tri kruga", values: { ids: "200-259 200-259 200-259" } },
        { label: "Jedan srećan heš", values: { ids: "1171 1-40" } },
      ],
      parse(v) {
        const ids = v.ids.trim().split(/[\s,]+/).filter(Boolean).flatMap((t) => {
          const m = t.match(/^(\d{1,4})(?:-(\d{1,4}))?$/);
          if (!m) throw new Error(`„${t}“: treba broj od 0 do 9999, ili opseg kao 1-100.`);
          const from = Number(m[1]), to = Number(m[2] ?? m[1]);
          if (to < from || to - from >= 400) throw new Error(`„${t}“: opseg ide naviše i ima najviše 400 brojeva.`);
          return Array.from({ length: to - from + 1 }, (_, i) => from + i);
        });
        if (!ids.length || ids.length > 400) throw new Error("Za prikaz treba od 1 do 400 poseta.");
        return ids;
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), n = [1 + below(9), 10 + below(40), 50 + below(350)][below(3)], range = 1 + below(2 * n), from = below(9000);
        return Array.from({ length: n }, () => from + below(range));
      },
      /** Tačne scene moraju da pogode; procene moraju da budu u širokom opsegu oko tačnog, a puna bitmapa staje na 266. */
      valid(ids, ans, scene) {
        const n = ids.filter((x, i) => ids.indexOf(x) === i).length;
        if (scene.id === "zadatak" || scene.id === "tacno") return ans === `različitih: ${n}`;
        const m = ans.match(/^oko (\d+)$/), got = Number(m?.[1]);
        if (!m) return false;
        if (scene.id === "linearno") return got <= 266 && (n > 64 ? got > n * 0.5 || got > 130 : Math.abs(got - n) <= 3 + n * 0.6);
        return Math.abs(got - n) <= 3 + n * 1.1;
      },
    },
    scenes: [task, exact, flat, hll], compare, deep,
  });
})();
