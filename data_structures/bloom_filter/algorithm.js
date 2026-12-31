// Bloom filter od nule: tačan skup, klasičan filter i filter po blokovima. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const mid = (key, y, t, o = {}) => label(key, 380, y, t, { anchor: "middle", ...o });

  // ---------- ista heš funkcija kao u Rustu ----------
  const M64 = (1n << 64n) - 1n, BITS = 64, K = 3;
  const bytes = (s) => [...s].flatMap((c) => { const p = c.codePointAt(0); return p < 128 ? [p] : [0xc0 | (p >> 6), 0x80 | (p & 63)]; });
  const hash = (w) => { let h = 0xcbf29ce484222325n; for (const b of bytes(w)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & M64; h = ((h ^ (h >> 32n)) * 0xd6e8feb86659fd93n) & M64; return h ^ (h >> 32n); };
  const start = (w) => { const h = hash(w); return [Number(h % BigInt(BITS)), Number(((h >> 32n) | 1n) % BigInt(BITS))]; };
  const places = (w) => { const [at, step] = start(w); return Array.from({ length: K }, (_, i) => (at + i * step) % BITS); };
  const spot = (w) => { const h = hash(w), block = Number((h >> 32n) % 2n); return { block, at: Array.from({ length: K }, (_, i) => block * 32 + Number((h >> BigInt(5 * i)) & 31n)) }; };

  // ---------- zajedničko ----------
  const YES = "da", NO = "ne", MAYBE = "možda";
  const answer = (got) => got.map(([w, a]) => `${w}: ${a}`).join(", ");
  const expected = ({ words, ask }) => answer(ask.map((w) => [w, words.includes(w) ? YES : NO]));
  const CW = 22, X0 = 28, YA = 96, YB = 246, HEIGHT = 366, bx = (i) => X0 + (i % 32) * CW, WORD = { x: 290, y: 160, w: 180, h: 38 };
  /** 64 bita u dva reda po 32, a između njih reč koja se upravo obrađuje. */
  const drawBits = (f, { words }, names = ["bitovi 0–31", "bitovi 32–63"]) => {
    const m = [label("ra", X0, 60, names[0]), label("rb", X0, 316, names[1]), mid("step", 30, f.note)];
    for (let i = 0; i < BITS; i++) {
      const top = i < 32, y = top ? YA : YB;
      m.push(mark.cell(`b${i}`, bx(i), y, CW - 1, 30, f.bits.has(i) ? "1" : "0", { size: 13, state: f.marks?.[i] ?? (f.bits.has(i) ? "seen" : "idle") }));
      m.push(label(`i${i}`, bx(i) + CW / 2, top ? y - 6 : y + 43, String(i), { anchor: "middle", size: 10 }));
    }
    if (f.word) {
      m.push(mark.cell("word", WORD.x, WORD.y, WORD.w, WORD.h, f.word, { size: 17, state: f.state ?? "active" }));
      (f.links ?? []).forEach((i, n) => m.push(i < 32 ? mark.link(`l${n}`, 350 + n * 30, WORD.y, bx(i) + CW / 2, YA + 32, { arrow: true, state: f.marks?.[i] ?? "active" }) : mark.link(`l${n}`, 350 + n * 30, WORD.y + WORD.h, bx(i) + CW / 2, YB - 2, { arrow: true, state: f.marks?.[i] ?? "active" })));
    }
    m.push(mid("in", 340, f.added ? `dodato: ${words.slice(0, f.added).join(", ")}` : "još ništa nije dodato", { size: 13 }));
    m.push(mid("out", 360, f.got?.length ? answer(f.got) : "odgovora još nema", { size: 13 }));
    return m;
  };
  const ones = (n) => `${n} od ${BITS}`;
  const verdictText = (words, got) => { const bad = got.filter(([w, a]) => a === MAYBE && !words.includes(w)).map(([w]) => w); return bad.length ? `Pogrešno „možda“ dobija: ${bad.join(", ")}. Ta reč nikad nije dodata, ali su joj sva mesta obeležile druge.` : "Ovde lažnih odgovora nema, ali „možda“ i dalje nije dokaz."; };

  // ---------- Zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", name: "Zadatak", title: "Da li je reč već viđena, a da se reči ne pamte?", height: HEIGHT,
    lead: "Dozvoljeno je pogrešiti u jednom smeru: reći „možda“ za reč koje nema, najviše u jednom od sto slučajeva. Za reč koja postoji nikad ne sme da se kaže „ne“.",
    article: [
      ["Šta se traži", `<p>Reči stižu jedna po jedna i dodaju se u skup. Posle se pita da li je neka reč već dodata. Skup ima na raspolaganju samo oko <b>10 bitova po reči</b>, a reč od deset slova sama zauzima 80. Ona dakle ne može da se sačuva, ma kako se pakovala.</p>
        <p>Zauzvrat se dozvoljava greška, ali samo u jednom smeru. Za reč kojom se puni skup odgovor mora da bude „možda“. Za reč koje nema odgovor treba da bude „ne“, a u najviše 1 % slučajeva sme da bude i „možda“.</p>`],
      ["Kome to treba", `<p>Baza podataka drži milione zapisa u datotekama na disku. Pre nego što otvori datoteku, pita filter da li je ključ možda u njoj. „Ne“ uštedi čitanje diska, a lažno „možda“ košta jedno suvišno čitanje i ništa više: odgovor i dalje daje datoteka. Filter vredi baš tamo gde posle „možda“ sledi prava provera.</p>`],
      ["Ključno zapažanje", `<p>Bit koji se jednom postavi na 1 <b>nikad se ne vraća na 0</b>. Svaka reč kroz heš funkciju uvek pokazuje na ista mesta. Zato nula na nekom od tih mesta dokazuje da reč nije dodata: da jeste, tu bi bila jedinica. Iz jedinice se ne zna ništa, jer je mogla da je postavi i druga reč.</p>
        <p>Otud i dva različita odgovora: „ne“ je dokaz, a „možda“ je samo odsustvo dokaza.</p>`],
      ["Zašto jedan bit nije dovoljan", `<p>U ovoj sceni reč pokazuje na samo jedan bit. Sa 10 bitova po reči tada je oko 9,5 % bitova jednako 1, pa toliko ima i lažnih odgovora. Ako reč mora da pogodi <b>više</b> jedinica odjednom, slučajnost je mnogo ređa. To je cela ideja sledećih scena.</p>`],
    ],
    frames({ words, ask }) {
      const bits = new Set(), out = [], got = []; let added = 0;
      const push = (note, say, o = {}) => out.push({ bits: new Set(bits), added, got: [...got], note, say, ...o });
      push("64 bita, svi su 0", `Skup je samo niz od ${BITS} bita. Za početak svaka reč obeležava jedno mesto, koje se uvek isto izračuna iz njenih slova.`);
      words.forEach((w, i) => {
        const at = places(w)[0], had = bits.has(at); bits.add(at); added++;
        push(`dodavanje ${i + 1} od ${words.length}`, `${w} pokazuje na bit ${at}. ${had ? "Već je 1, pa se ništa ne menja: dve reči dele isto mesto." : "On postaje 1."} Sama reč se nigde ne pamti.`, { word: w, links: [at], marks: { [at]: "active" } });
      });
      ask.forEach((w, i) => {
        const at = places(w)[0], one = bits.has(at), real = words.includes(w); got.push([w, one ? MAYBE : NO]);
        push(`pitanje ${i + 1} od ${ask.length}`, one ? `${w} pokazuje na bit ${at}, a on je 1. ${real ? "Reč je zaista dodata, ali bi isti odgovor dobila i svaka druga sa tim mestom." : "Reč nikad nije dodata: jedinicu je ostavila neka druga."} Odgovor može da bude samo „možda“.` : `${w} pokazuje na bit ${at}, a on je 0. Da je reč ikad dodata, tu bi bila jedinica. Odgovor „ne“ je zato siguran.`, { word: w, links: [at], marks: { [at]: one ? "compare" : "found" } });
      });
      push("tačni odgovori", `Nula je dokaz, a jedinica nije. Tačni odgovori su: ${expected({ words, ask })}. Sledeće scene prikazuju koliko memorije treba za njih, i koliko se štedi kad se prihvati „možda“.`, { got: ask.map((w) => [w, words.includes(w) ? YES : NO]), answer: expected({ words, ask }) });
      return out;
    },
    draw: drawBits,
  };

  // ---------- 1. Tačan skup ----------
  const exact = {
    id: "tacan-skup", tab: "Tačan skup", name: "HashSet", file: "exact", title: "Tačan skup: pamti se svaka reč", height: 250,
    time: "O(dužina reči)", space: "O(sva slova)",
    lead: "HashSet čuva cele reči, pa uvek zna tačan odgovor.",
    pro: "Nikad ne greši, ume da briše i da nabroji sadržaj.", con: "Memorija raste sa brojem i dužinom reči, na desetine bajtova po reči.",
    article: [
      ["Ideja", `<p>${concept("hashset", "HashSet")} izračuna mesto iz reči, pa na njemu uporedi <b>celu</b> reč. Poređenje je ono što odgovor čini sigurnim, a zbog njega reč mora da bude sačuvana. Kako takva tabela iznutra radi, prikazano je na stranici <a href="../hash_map/index.html">Hash map</a>.</p>`],
      ["Koliko to košta", `<p>Jedan ${code("String")} u tabeli zauzima 24 bajta (pokazivač, dužina, kapacitet), uz njega ide bajt oznake, a slova su posebno zauzeta na heap-u. Tabela je uz to uvek delom prazna. Izmerena potrošnja po reči je u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Kad je baš ovo pravi izbor", `<p>Kad sve staje u memoriju i kad je potreban tačan odgovor, nema razloga za filter. Filter se isplati tek kad je skup prevelik, ili kad posle „možda“ ionako sledi prava provera.</p>`],
      ["Detalj u Rustu", `<p>${code("insert")} traži ${code("String")}, jer skup mora da bude vlasnik reči, a ${code("contains")} prima i ${code("&str")}. Pitanje zato ne pravi kopiju.</p>`],
    ],
    frames({ words, ask }) {
      const set = [], out = [], got = [], size = () => set.reduce((s, w) => s + bytes(w).length, 0);
      const push = (note, say, hl, o = {}) => out.push({ set: [...set], got: [...got], size: size(), note, say, hl, ...o });
      push("skup je prazan", "Svaka reč će biti sačuvana cela, pa se na pitanje odgovara poređenjem slova.", []);
      words.forEach((w, i) => { const had = set.includes(w); if (!had) set.push(w); push(`dodavanje ${i + 1} od ${words.length}`, had ? `${w} je već u skupu, pa se ništa ne dodaje.` : `${w} se kopira u skup. Sama slova sada zauzimaju ${size()} B, bez tabele i pokazivača.`, ["self.words.insert(word.to_string());"], { look: { [w]: "active" } }); });
      ask.forEach((w, i) => { const has = set.includes(w); got.push([w, has ? YES : NO]); push(`pitanje ${i + 1} od ${ask.length}: ${w}`, has ? `Na svom mestu stoji baš ${w}. Reči su upoređene slovo po slovo, pa je odgovor sigurno „da“.` : `${w} nije nađena. Nijedna sačuvana reč nije ista, pa je odgovor sigurno „ne“.`, ["self.words.contains(word)"], { look: has ? { [w]: "found" } : {} }); });
      push("kraj", `Svi odgovori su tačni: ${answer(got)}. Cena je što u memoriji stoji svih ${set.length} reči, a isti posao filteri u sledećim scenama rade sa 8 bajtova ukupno.`, [], { answer: answer(got) });
      return out;
    },
    draw(f) {
      const m = [mid("step", 30, f.note)];
      f.set.forEach((w, i) => m.push(mark.cell(`w${w}`, 28 + (i % 4) * 178, 56 + Math.floor(i / 4) * 54, 170, 44, w, { size: 17, state: f.look?.[w] ?? "idle" })));
      m.push(mid("size", 196, `slova u memoriji: ${f.size} B`), mid("out", 234, f.got.length ? answer(f.got) : "odgovora još nema", { size: 13 }));
      return m;
    },
  };

  // ---------- 2. Bloom ----------
  const bloom = {
    id: "bloom", tab: "Bloom filter", name: "Bloom filter", file: "bloom", title: "Više mesta po reči: sva moraju da budu 1", height: HEIGHT, best: true,
    time: "O(dužina reči + k)", space: "O(n) bitova",
    lead: "Svaka reč obeleži k mesta, ovde tri. Reč je „možda“ viđena samo ako su sva njena mesta 1.",
    pro: "Oko 10 bitova po reči za manje od 1 % lažnih odgovora, ma koliko reči bile duge.", con: "Nema brisanja ni nabrajanja, a svaki od k bitova može da bude na drugom kraju memorije.",
    article: [
      ["Ideja", `<p>Umesto jednog, reč obeleži <b>k</b> mesta. Pri pitanju se gledaju istih k. Prva nula prekida posao i odgovor je „ne“. Tek kad su sva 1, odgovor je „možda“. Da bi reč koje nema prošla, moraju sva njena mesta slučajno da budu zauzeta, a to je mnogo ređe nego jedno.</p>`],
      ["Zašto nikad ne kaže pogrešno „ne“", `<p>Dodavanje postavlja svih k bitova na 1, a nijedna operacija ne vraća bit na 0. Mesta zavise samo od slova reči i od veličine filtera, koja se ne menja. Pri pitanju se zato gledaju baš ona mesta koja su postavljena, i sva su 1. Test to proverava na 20.000 reči, za tri veličine filtera.</p>`],
      ["Koliko često je „možda“ pogrešno", `<p>Posle n reči u filteru od m bitova, udeo jedinica je oko 1 − e<sup>−kn/m</sup>. Lažan odgovor traži k jedinica zaredom, pa je verovatnoća oko (1 − e<sup>−kn/m</sup>)<sup>k</sup>. Najmanja je kad je k oko 0,69 · m/n, a tada je popunjena tačno polovina bitova.</p>
        <p>Za 10 bitova po reči to je k = 7 i 0,8 % lažnih. Za svakih deset puta manje lažnih treba oko 4,8 bitova više po reči. Ovde na slici je filter namerno mali i prepun, da bi se lažan odgovor video.</p>`],
      ["Jedan heš umesto k", `<p>Ne treba k različitih heš funkcija. Iz jednog broja od 64 bita uzmu se početak i korak, pa su mesta početak, početak + korak, početak + 2 · korak, i tako ukrug. Kirš i Micenmaher su 2006. dokazali da to za velike filtere ne kvari udeo lažnih. Test ga poredi sa formulom.</p>
        <p>Korak je uvek neparan. Broj bitova je umnožak broja 64, pa se sa neparnim korakom mesto ne ponovi ni u 64 pokušaja. Da sme da bude nula, sva mesta reči bi bila jedno te isto.</p>`],
      ["Zamke", `<ul><li><b>Veličina se bira unapred.</b> Filter ne može da raste: mesta zavise od veličine, a reči nisu sačuvane, pa ne mogu ponovo da se rasporede.</li>
        <li><b>Prepun filter ne javlja grešku.</b> Samo sve češće kaže „možda“, dok na kraju to ne kaže za sve. Test ${code("an_overfull_filter_says_maybe_to_everything")} pokazuje baš to.</li>
        <li><b>Heš mora da ostane isti.</b> Filter sačuvan u datoteku vredi samo uz istu funkciju. Zato je ovde napisana, a ne uzeta iz biblioteke, gde se između izdanja može promeniti.</li></ul>`],
      ["Detalji u Rustu", `<p>Bitovi su ${concept("pakovanje-u-bite", "spakovani")} po 64 u ${code("u64")}: ${code("at / 64")} je broj, a ${code("at % 64")} mesto u njemu. ${code("Vec<bool>")} bi radio isto, sa osam puta više memorije. Deljenje sa 64 prevodilac sam pretvara u pomeranje, ali ${code("% self.bits")} ostaje pravo deljenje, i to se vidi u merenju.</p>`],
    ],
    frames({ words, ask }) {
      const bits = new Set(), out = [], got = []; let added = 0;
      const push = (note, say, hl, o = {}) => out.push({ bits: new Set(bits), added, got: [...got], note, say, hl, ...o });
      push("64 bita, svi su 0", `Filter ima ${BITS} bita, dakle 8 bajtova. Svaka reč će obeležiti ${K} mesta.`, ["let words = vec![0; bits.div_ceil(64).max(1)];"]);
      words.forEach((w, i) => {
        const at = places(w), shared = at.filter((b) => bits.has(b)), step = start(w)[1]; at.forEach((b) => bits.add(b)); added++;
        push(`dodavanje ${i + 1} od ${words.length}`, `${w}: početak ${at[0]}, korak ${step}, pa su mesta ${at.join(", ")}. ${shared.length ? `${shared.length === 1 ? `Bit ${shared[0]} je već 1` : `Bitovi ${shared.join(", ")} su već 1`}, od neke ranije reči, i tako i ostaje.` : "Sva tri postaju 1."} Jedinica je ${ones(bits.size)}.`, ["(h % self.bits, (h >> 32 | 1) % self.bits)", "|= 1 << (at % 64);"], { word: w, links: at, marks: Object.fromEntries(at.map((b) => [b, "active"])) });
      });
      ask.forEach((w, i) => {
        const at = places(w), marks = {};
        for (let n = 0; n < K; n++) {
          const one = bits.has(at[n]), last = n === K - 1; marks[at[n]] = one ? "compare" : "found";
          if (!one || last) got.push([w, one ? MAYBE : NO]);
          push(`pitanje ${i + 1} od ${ask.length}, bit ${n + 1} od ${K}`, !one ? `Bit ${at[n]} je 0. Da je ${w} ikad dodata, bio bi 1. Odgovor je „ne“, i siguran je${last ? "" : ", pa se ostala mesta ni ne gledaju"}.` : last ? `I bit ${at[n]} je 1, dakle sva tri. ${words.includes(w) ? `${w} je zaista dodata, ali filter to ne zna sigurno, pa kaže „možda“.` : `Ali ${w} nikad nije dodata! Njena mesta su obeležile druge reči, svaka po neko. Ovo je lažno „možda“.`}` : `${w} pokazuje na bit ${at[n]}. On je 1, pa još ništa nije odlučeno, i gleda se sledeći.`, [one ? (last ? "        true" : "& 1 == 0") : "return false;"], { word: w, links: at.slice(0, n + 1), marks: { ...marks } });
          if (!one) break;
        }
      });
      push("kraj", `Jedinica je ${ones(bits.size)}. ${verdictText(words, got)} Svako „ne“ je tačno, uvek.`, [], { answer: answer(got) });
      return out;
    },
    draw: drawBits,
  };

  // ---------- 3. Po blokovima ----------
  const blocked = {
    id: "blokovi", tab: "Po blokovima", name: "Po blokovima", file: "blocked", title: "Sva mesta jedne reči u istom bloku", height: HEIGHT,
    time: "O(dužina reči)", space: "O(n) bitova",
    lead: "Heš prvo izabere blok od 32 bita, pa sva mesta unutar njega. Pitanje je jedno čitanje i jedno poređenje.",
    pro: "Jedno čitanje memorije po pitanju, bez ijednog grananja po bitovima.", con: "Za istu memoriju ima osetno više lažnih odgovora.",
    article: [
      ["Ideja", `<p>Klasičan filter za jednu reč čita do k različitih delova memorije. Kad je filter veći od keša, svaki može da bude čekanje. Zato se bitovi ovde dele na blokove, i cela reč se smesti u jedan. Svih k provera staje u jedno ${code("&")} i jedno ${code("==")}.</p>`],
      ["Zašto je tačno", `<p>Isti dokaz kao malopre: bitovi se samo postavljaju, a reč uvek bira isti blok i istu masku. Ako masci nedostaje makar jedan bit, reč sigurno nije dodata.</p>`],
      ["Zašto ima više lažnih", `<p>Reči se po blokovima ne raspoređuju savršeno ravnomerno. U proseku na blok dođu tri, ali u neki dođe i sedam, i on je skoro pun. Takvi blokovi daju mnogo lažnih odgovora, a retko zauzeti to ne mogu da nadoknade. Uz to dva mesta iste reči mogu da se poklope, jer se svako bira posebno: na početnom primeru se to desi reči ${code("mango")}, kojoj su dva od tri mesta bit 12.</p>`],
      ["Kako se to popravlja", `<p>Većim blokom. Uobičajena su 64 bajta, jedan red keša: i dalje jedan promašaj po reči, a gužva je mnogo ravnomernija. Blok od 32 bita je ovde izabran zato što cela provera staje u jednu naredbu i zato što se gubitak jasno vidi.</p>`],
      ["Detalji u Rustu", `<p>Maska se pravi sa ${code("fold")}, počev od 0, po pet bitova heša za svako mesto, jer pet bitova daje broj od 0 do 31. Mesta troše donjih 30 bitova heša, a blok gornja 32, pa izbor bloka ne utiče na mesta u njemu. Otuda i granica od šest mesta.</p>`],
    ],
    frames({ words, ask }) {
      const bits = new Set(), out = [], got = []; let added = 0;
      const push = (note, say, hl, o = {}) => out.push({ bits: new Set(bits), added, got: [...got], note, say, hl, ...o });
      push("dva bloka po 32 bita", `Ista memorija, ${BITS} bita, ali podeljena na dva bloka. Reč dobija samo jedan od njih.`, ["blocks: vec![0; bits.div_ceil(32).max(1)],"]);
      const inner = (at) => at.map((b) => b % 32).join(", ");
      words.forEach((w, i) => {
        const { block, at } = spot(w), uniq = new Set(at).size; at.forEach((b) => bits.add(b)); added++;
        push(`dodavanje ${i + 1} od ${words.length}`, `${w} ide u blok ${block}, na mesta ${inner(at)} u njemu. ${uniq < K ? "Dva mesta su se poklopila, pa reč obeležava manje bitova i lakše ju je pobrkati sa drugom. " : ""}Svi bitovi se upišu jednom naredbom. Jedinica je ${ones(bits.size)}.`, ["let block = (h >> 32) % self.blocks.len() as u64;", "self.blocks[block] |= mask;"], { word: w, links: at, marks: Object.fromEntries(at.map((b) => [b, "active"])) });
      });
      ask.forEach((w, i) => {
        const { block, at } = spot(w), miss = at.filter((b) => !bits.has(b)), real = words.includes(w), note = `pitanje ${i + 1} od ${ask.length}`;
        push(`${note}: blok ${block}`, `${w} bi bila u bloku ${block}, na mestima ${inner(at)}. Ceo blok se čita odjednom, a drugi se ni ne gleda.`, ["let mask = (0..self.k).fold(0, |m, i| m | 1 << (h >> (5 * i) & 31));"], { word: w, links: at, marks: Object.fromEntries(at.map((b) => [b, "active"])) });
        got.push([w, miss.length ? NO : MAYBE]);
        push(`${note}: poređenje`, miss.length ? `U bloku ${new Set(miss).size === 1 ? "nedostaje bit" : "nedostaju bitovi"} ${[...new Set(miss)].map((b) => b % 32).join(", ")}, pa je odgovor „ne“, i siguran je.` : real ? `Svi bitovi maske su 1. ${w} je zaista dodata, a odgovor je „možda“.` : `Svi bitovi maske su 1, a ${w} nikad nije dodata. Obeležile su ih druge reči iz istog bloka. Lažno „možda“.`, ["self.blocks[block] & mask == mask"], { word: w, links: at, marks: Object.fromEntries(at.map((b) => [b, bits.has(b) ? "compare" : "found"])) });
      });
      push("kraj", `Jedinica je ${ones(bits.size)}. ${verdictText(words, got)} Sve je urađeno sa po jednim čitanjem po reči.`, [], { answer: answer(got) });
      return out;
    },
    draw: (f, input) => drawBits(f, input, ["blok 0", "blok 1 (mesta 32–63 su u njemu 0–31)"]),
  };

  // ---------- poređenje ----------
  const LAYOUTS = [["nema", "pita se za reč koje nema"], ["ima", "pita se za reč koja postoji"], ["dodavanje", "dodavanje svih reči"]];
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj reči u skupu", layouts: LAYOUTS,
    benchNote: "Vreme za <b>1.000 reči</b>, medijana 15 krugova od po najmanje 8 ms, svako merenje u novom procesu, <code>cargo run --release</code>. Reči su nasumične, od 6 do 16 slova. Oba filtera imaju 10 bitova po reči; klasičan obeležava 7 mesta, a filter po blokovima 5. Memorija je izmerena brojanjem zauzetih bajtova na heap-u, a lažni odgovori na milion reči kojih nema. Nanosekunde važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Bloom filter",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), us = (x) => (x >= 1e6 ? `${r(x / 1e6)} ms` : `${r(x / 1e3)} µs`), pct = (x) => `${num(x < 1 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10)} %`;
      const N = 1e6, FILES = [["exact", "HashSet"], ["bloom", "Bloom filter"], ["blocked", "po blokovima"]], mem = row(bench.memorija, N), bad = row(bench.lazni, 10);
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brži` : `${r(mine / other)} puta sporiji`);
      const line = (name, f) => `<tr><td>${name}</td>${FILES.map(([k]) => `<td>${f(k)}</td>`).join("")}</tr>`;
      const listed = (file) => LAYOUTS.map(([k, name]) => [name, bench[k].filter((b) => b[file] < b.bloom * 0.9)]).filter(([, bs]) => bs.length).map(([name, bs]) => `${name} (n = ${bs.map((b) => num(b.n)).join("; ")}; najviše ${r(Math.max(...bs.map((b) => b.bloom / b[file])))} puta)`).join("; ") || "ni u jednom merenju za više od 10 %";
      const enough = bench.lazni.find((b) => b.blocked <= 1), hit = row(bench.ima, N), miss = row(bench.nema, N);
      return `<p>Milion reči, 10 bitova po reči:</p><table><thead><tr><th></th>${FILES.map(([, t]) => `<th>${t}</th>`).join("")}</tr></thead><tbody>
        ${line("bajtova po reči", (k) => r(mem[k]))}${line("lažnih odgovora", (k) => (k === "exact" ? "0" : pct(bad[k])))}${LAYOUTS.map(([k, t]) => line(t, (f) => us(row(bench[k], N)[f]))).join("")}</tbody></table>
        <p>Zadatak dozvoljava 10 bitova po reči i najviše 1 % lažnih. To ispunjava samo klasičan filter: ima ${pct(bad.bloom)} lažnih, a onaj po blokovima ${pct(bad.blocked)}. Tačan skup ne greši, ali troši ${r(mem.exact / mem.bloom)} puta više memorije.</p>
        <p>Lažni odgovori prema broju bitova po reči (100.000 reči, kod blokova uvek najviše 5 mesta):</p>
        <table><thead><tr><th>bitova po reči</th>${bench.lazni.map((b) => `<th>${b.n}</th>`).join("")}</tr></thead><tbody>${FILES.slice(1).map(([k, t]) => `<tr><td>${t}</td>${bench.lazni.map((b) => `<td>${pct(b[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <ul><li><b>Gde gubi od filtera po blokovima, brzina:</b> ${listed("blocked")}.${enough ? ` Ako memorija nije tesna, onaj po blokovima ispod 1 % dolazi sa ${enough.n} bitova po reči, i tada je bolji izbor.` : " Ni sa najviše izmerenih bitova ne dolazi ispod 1 %."}</li>
        <li><b>Gde pobeđuje biblioteka:</b> ${code("HashSet")} je brži ovde: ${listed("exact")}. Za reč koje nema je na milion reči filter ${versus(miss.bloom, miss.exact)} od njega, a za reč koja postoji ${versus(hit.bloom, hit.exact)}. Filter se dakle ne uzima zbog brzine u memoriji, nego zato što staje tamo gde skup ne staje.</li>
        <li><b>U stvarnom programu:</b> ako skup staje u memoriju, uzmi ${code("HashSet")}. U standardnoj biblioteci Bloom filtera nema. Postoje gotovi paketi na crates.io, ali nijedan nije isproban ovde.</li></ul>`;
    },
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>HashSet</th><th>Bloom filter</th><th>po blokovima</th></tr></thead><tbody>
        <tr><td>obriši reč</td><td>da</td><td colspan="2">ne može; traži brojače umesto bitova</td></tr>
        <tr><td>nabroji reči</td><td>da</td><td colspan="2">ne može, reči nisu sačuvane</td></tr>
        <tr><td>više reči nego što je planirano</td><td>raste sam</td><td colspan="2">sve više lažnih; mora nov filter, od izvornih reči</td></tr>
        <tr><td>spoji dva skupa</td><td>doda sve iz drugog</td><td colspan="2">${code("|")} nad bitovima, ako su iste veličine i sa istim k</td></tr>
        <tr><td>deset puta manje lažnih</td><td>već ih nema</td><td>oko 4,8 bitova više po reči</td><td>više od toga, jer gužva u blokovima ostaje</td></tr></tbody></table>`],
      ["Kako čitati merenje", `
        <p>Klasičan filter je skoro ravna linija: posao je uvek isti, a filter za milion reči ima 1,25 MB, pa i dalje staje u keš. Kod ${code("HashSet")}-a vreme za postojeću reč raste, jer mora da se pročitaju i njena slova, a ona su negde drugde na heap-u.</p>
        <p>Za reč koje nema skup je brz iz istog razloga iz kog je i filter: oznake od po jednog bajta je odbace pre nego što se pročita i jedna reč. Sam ${code("HashSet")} u sebi dakle ima nešto nalik malom filteru, kao što je prikazano na stranici <a href="../hash_map/index.html">Hash map</a>.</p>`],
      ["Zašto je klasičan filter sporiji od blokova", `
        <p>Dve su cene. Prva je ostatak pri deljenju za svako mesto, jer veličina nije stepen dvojke. Druga je petlja sa izlaskom na prvoj nuli: kad je polovina bitova 1, procesor ne može da pogodi gde će se stati. Filter po blokovima nema ni jedno ni drugo za pojedinačne bitove. Deo vremena koji je obojici isti je računanje heša, bajt po bajt.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Filter sa brojačima.</b> Umesto bita stoji brojač, obično od četiri bita, pa dodavanje povećava, a brisanje smanjuje. Ista ideja, četiri puta više memorije. Ako se obriše reč koja nikad nije dodata, pojavljuje se i lažno „ne“. Brisanje uz manje memorije nudi <a href="../cuckoo_filter/index.html"><b>Cuckoo filter</b></a>. Kad je pitanje „koliko puta“, a ne „da li“, brojači postaju <a href="../count_min_sketch/index.html">Count-Min Sketch</a>.</li>
        <li><b>Bitset.</b> Kad su članovi mali celi brojevi, svaki ima svoj bit i greške nema: <a href="../bitset/index.html">Bitset</a>. A gde filter štedi posao pravoj bazi, vidi se na stranici <a href="../lsm_tree/index.html">LSM tree</a>.</li>
        <li><b>Cuckoo filter.</b> U maloj hash tabeli čuva kratke otiske umesto reči. Ume da briše, a dodavanje ponekad ne uspe. To je druga struktura.</li>
        <li><b>Xor i ribbon filteri.</b> Manji su od Bloom filtera, ali se prave odjednom, kad su sve reči poznate.</li>
        <li><b>Skup heševa.</b> ${code("HashSet<u64>")} bez reči troši bar 9 bajtova po reči, a lažni odgovori su praktično nemogući. Dobra sredina kad su reči dugačke, a memorija nije presudna.</li></ul>`],
    ],
  };

  // ---------- Dublje ----------
  const bar = (m, key, y, name, v, scale, t, state) => m.push(label(`n${key}`, 30, y + 22, name), mark.cell(`b${key}`, 190, y, Math.max(2, v * scale), 32, "", { state }), mark.text(`v${key}`, 200 + Math.max(2, v * scale), y + 22, t, { size: 15 }));
  const deep = {
    title: "Bloom filter iznutra",
    figures: {
      "Zašto nema brisanja": {
        label: "dve reči dele jedan bit", height: 250,
        frames: () => [
          { on: [1, 4, 6], links: ["a"], say: "Prva reč obeležava mesta 1, 4 i 6." },
          { on: [1, 3, 4, 6, 9], links: ["a", "b"], say: "Druga obeležava 3, 4 i 9. Mesto 4 je već bilo 1, pa se na njemu ništa ne vidi: bit ne pamti koliko ga je reči obeležilo." },
          { on: [3, 9], links: ["b"], cut: true, say: "Neko pokuša da obriše prvu reč tako što njena mesta vrati na 0. Time je nestala i jedinica na mestu 4, koja pripada i drugoj." },
          { on: [3, 9], links: ["b"], cut: true, ask: true, say: "Pita se za drugu reč. Na mestu 4 je nula, pa je odgovor „ne“, iako je reč dodata. Jedino pravilo koje filter obećava je prekršeno, i zato brisanja nema." },
        ],
        draw(f) {
          const m = [], A = [1, 4, 6], B = [3, 4, 9], x = (i) => 80 + i * 60;
          for (let i = 0; i < 10; i++) { const on = f.on.includes(i); m.push(mark.cell(`c${i}`, x(i), 130, 54, 44, on ? "1" : "0", { size: 18, sub: String(i), state: f.ask && i === 4 ? "compare" : f.cut && A.includes(i) && !on ? "active" : on ? "seen" : "idle" })); }
          m.push(mark.cell("wa", 120, 30, 160, 40, "prva reč", { size: 15, state: f.links.includes("a") ? "idle" : "ghost" }));
          if (f.on.length > 3 || f.cut) m.push(mark.cell("wb", 460, 30, 160, 40, "druga reč", { size: 15, state: f.ask ? "active" : "idle" }));
          for (const [k, from, list] of [["a", 200, A], ["b", 540, B]]) if (f.links.includes(k)) list.forEach((i, n) => m.push(mark.link(`${k}${n}`, from + (n - 1) * 30, 72, x(i) + 27 + (k === "a" ? -8 : 8), 128, { arrow: true, state: f.ask ? "active" : "idle" })));
          m.push(mid("t", 230, f.ask ? "odgovor „ne“ za reč koja je dodata" : f.cut ? "mesta prve reči su vraćena na 0" : f.on.length > 3 ? "mesto 4 pripada obema" : "dodata je prva reč"));
          return m;
        },
      },
      "Koliko mesta po reči": {
        label: "udeo lažnih odgovora uz 10 bitova po reči", height: 250,
        frames: () => [
          "Sa jednim mestom po reči lažnih je 9,5 %: toliki je udeo jedinica.",
          "Sa tri mesta jedinica ima više, ali sva tri moraju da se poklope. Lažnih je 1,7 %.",
          "Sa sedam mesta je popunjena polovina bitova, i lažnih je najmanje: 0,8 %.",
          "Sa četrnaest ih je opet 1,9 %. Svaka reč sada troši toliko bitova da je tri četvrtine filtera popunjeno. Više mesta nije uvek bolje.",
        ].map((say, i) => ({ n: i + 1, say })),
        draw(f) { const m = []; [["k = 1", 9.52, "9,5 %"], ["k = 3", 1.74, "1,7 %"], ["k = 7", 0.82, "0,8 %"], ["k = 14", 1.9, "1,9 %"]].slice(0, f.n).forEach(([name, v, t], i) => bar(m, i, 24 + i * 54, name, v, 45, t, i === 2 ? "found" : i === f.n - 1 ? "active" : "idle")); return m; },
      },
      "Šta se desi kad se prepuni": {
        label: "filter pravljen za n reči, po 10 bitova, 7 mesta", height: 250,
        frames: () => [
          "Dok ima reči koliko je planirano, lažnih je 0,8 %.",
          "Sa dvostruko više reči lažnih je već 14 %. Filter i dalje radi i ništa ne javlja.",
          "Sa trostruko više je 40 %.",
          "Sa četvorostruko više je 64 %, pa skoro da ne vredi ni pitati. Zato uz filter treba brojati koliko je reči dodato.",
        ].map((say, i) => ({ n: i + 1, say })),
        draw(f) { const m = []; [["planirano", 0.8, "0,8 %"], ["2 puta više", 13.8, "14 %"], ["3 puta više", 40.1, "40 %"], ["4 puta više", 64.5, "64 %"]].slice(0, f.n).forEach(([name, v, t], i) => bar(m, i, 24 + i * 54, name, v, 7, t, i === f.n - 1 ? "active" : "idle")); return m; },
      },
    },
    article: [
      ["Odakle ideja", `<p>Barton Blum je 1970. tražio način da program za deljenje reči na slogove retko čita disk. Većina reči se deli po prostim pravilima, a izuzeci su na disku. Filter u memoriji kaže da li je reč <b>možda</b> izuzetak, i samo tada se disk čita. Isti raspored, filter ispred sporog izvora, i danas je glavna upotreba.</p>`],
      ["Zašto nema brisanja", `<p>Iz bita se ne vidi ko ga je postavio ni koliko puta. Vraćanje na nulu može da pokvari drugu reč, i to neprimetno. Ako se reči povremeno brišu, najčešće se filter povremeno napravi iznova od važećih reči, a dotle obrisane daju lažno „možda“, što je dozvoljeno.</p>`],
      ["Koliko mesta po reči", `<p>Dve sile vuku na suprotne strane. Više mesta znači da više njih mora slučajno da se poklopi, a istovremeno da se filter brže puni. Računica daje k = 0,69 · m/n. Minimum je pljosnat: sa 5 mesta umesto 7 lažnih je 0,94 % umesto 0,82 %, a posla je manje. Zato se u praksi često uzima manje od najboljeg k.</p>
        <p>Brojevi na ovoj i sledećoj slici su iz formule (1 − e<sup>−kn/m</sup>)<sup>k</sup>. Izmerene vrednosti su u <a href="#poredjenje">poređenju</a>.</p>`],
      ["Šta se desi kad se prepuni", `<p>Veličina se bira jednom: za n reči i udeo lažnih p treba m = −n · ln p / (ln 2)² bitova. Za p = 1 % to je 9,6 bitova po reči, a za 0,1 % je 14,4. Dužina reči se u formuli ne pojavljuje, i to je ono što filter čini malim.</p>
        <p>Kad se broj reči ne zna unapred, pravi se niz filtera: kad se jedan napuni, dodaje se veći, a pita se svaki. Lažni odgovori se tada sabiraju, pa svaki sledeći mora da bude stroži.</p>`],
      ["Kako se bira heš", `<p>Ovde je FNV-1a, bajt po bajt, sa dodatnim mešanjem na kraju, da bi i donji bitovi zavisili od svih slova. Kratak je i lako se čita, ali nije najbrži, i nije otporan na nekoga ko namerno bira reči. Takav neko može da napuni filter rečima koje pokrivaju mnogo različitih mesta. Za podatke spolja treba heš sa tajnim ključem, kao kod ${concept("hasher-i-buildhasherdefault", "HashMap-a")}.</p>`],
      ["Kad se primenjuje", `<ul><li><b>Ispred diska ili mreže:</b> da se ne traži ono čega sigurno nema.</li><li><b>Uklanjanje duplikata u velikom toku:</b> „ne“ znači sigurno nov, a „možda“ se proverava ili odbaci, ako je dozvoljeno izgubiti poneki.</li><li><b>Slanje skupa drugome:</b> umesto spiska šalje se filter, višestruko manji.</li></ul>
        <p><b>Ne primenjuje se</b> kad bi lažno „možda“ bilo štetno samo po sebi, recimo da se nekome zabrani pristup, a posle toga nema prave provere.</p>`],
      ["Prednosti i mane", `<table><thead><tr><th>prednost</th><th>mana</th></tr></thead><tbody><tr><td>oko 10 bitova po reči, ma kolika ona bila</td><td>do 1 % lažnih „možda“</td></tr><tr><td>„ne“ je uvek tačno</td><td>„možda“ nikad nije dokaz</td></tr><tr><td>spajanje dva filtera je jedno „ili“</td><td>nema brisanja, nabrajanja ni rasta</td></tr></tbody></table>
        <p>Osnova je ista kao kod ${concept("hes-tabela", "heš tabele")}: ključ daje mesto. Razlika je što se sudar ovde ne rešava, nego prihvata.</p>`],
    ],
  };

  const POOL = ["jabuka", "kruska", "sljiva", "visnja", "malina", "mango", "orah", "avokado", "dunja", "kupina", "limun", "nar", "urma", "badem", "kesten", "šljiva"];
  LC.start({
    title: "Bloom filter", group: "Hashing", home: "data_structures/index.html", strict: true,
    summary: "Skup koji ne pamti šta je u njemu: nekoliko bitova po reči, „ne“ je uvek tačno, a „možda“ je retko pogrešno.",
    input: {
      fields: [{ id: "words", label: "dodaj", size: 44 }, { id: "ask", label: "pitaj", size: 34 }],
      presets: [
        { label: "Svaki filter greši na drugoj reči", values: { words: "jabuka kruska sljiva visnja malina mango", ask: "malina orah avokado dunja" } },
        { label: "Dovoljno mesta", values: { words: "jabuka dunja", ask: "jabuka malina orah" } },
        { label: "Ista reč dvaput", values: { words: "nar nar", ask: "nar limun" } },
        { label: "Slična reč nije isto što i ista", values: { words: "šljiva", ask: "sljiva šljiva" } },
        { label: "Pretrpan filter", values: { words: "jabuka kruska sljiva visnja malina mango kupina badem", ask: "orah avokado urma kesten limun" } },
      ],
      parse(v) {
        const split = (t, most, name) => {
          const list = t.trim().toLowerCase().split(/[\s,]+/).filter(Boolean);
          if (list.length < 1 || list.length > most) throw new Error(`Polje „${name}“: od 1 do ${most} reči.`);
          for (const w of list) if (!/^[a-zčćžšđ]{1,10}$/.test(w)) throw new Error(`„${w}“: reč sme da ima od 1 do 10 slova, bez cifara.`);
          return list;
        };
        return { words: split(v.words, 8, "dodaj"), ask: split(v.ask, 5, "pitaj") };
      },
      random(rnd) {
        const word = () => (rnd() < 0.5 ? POOL[Math.floor(rnd() * POOL.length)] : Array.from({ length: 1 + Math.floor(rnd() * 10) }, () => "abcdeghijklmnoprstuvzčćžšđ"[Math.floor(rnd() * 27)] ?? "a").join(""));
        return { words: Array.from({ length: 1 + Math.floor(rnd() * 8) }, word), ask: Array.from({ length: 1 + Math.floor(rnd() * 5) }, word) };
      },
      /** Tačan skup mora da bude tačan. Filter sme da pogreši samo tako što kaže „možda“ za reč koje nema. */
      valid({ words, ask }, ans, scene) {
        const parts = ans.split(", ");
        if (parts.length !== ask.length) return false;
        const id = typeof scene === "string" ? scene : scene?.id;
        return ask.every((w, i) => {
          const a = parts[i] === `${w}: ${parts[i].split(": ")[1]}` ? parts[i].split(": ")[1] : null, real = words.includes(w);
          if (id === "bloom" || id === "blokovi") return a === MAYBE || (a === NO && !real);
          return a === (real ? YES : NO);
        });
      },
    },
    scenes: [task, exact, bloom, blocked], compare, deep,
  });
})();
