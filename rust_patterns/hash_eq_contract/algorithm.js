// Hash and Eq that agree: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SHELVES = 6, H = 340;
  const low = (t) => t.replace(/[A-Z]/g, (c) => c.toLowerCase());
  /** Izmišljen heš, samo za sliku: jedan broj od 0 do 90. Polica je ostatak pri deljenju sa 6. */
  const hashOf = (t) => { let h = 3; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 91; };
  /** Tačan ishod: poslednja vrednost za to ime, i koliko različitih imena ima. */
  const truth = ({ pairs, wanted }) => ({ value: pairs.filter((p) => low(p.name) === low(wanted)).at(-1)?.value, count: new Set(pairs.map((p) => low(p.name))).size });
  const show = (value, count) => `${value ?? "nema"}, zapisa: ${count}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isto ime, drugačije napisano", height: H,
    lead: "HTTP zahtev nosi zaglavlja, ime i vrednost. Imena se po pravilima protokola porede bez obzira na velika i mala slova, a svaki klijent ih piše po svome.",
    article: [
      ["Šta se tačno traži", `
        <p>Iz spiska zaglavlja treba napraviti mapu, pa po imenu naći vrednost. <code>Content-Type</code>, <code>content-type</code> i <code>CONTENT-TYPE</code> su <b>isto ime</b>: tako kaže <a href="https://www.rfc-editor.org/rfc/rfc9110#section-5.1" target="_blank" rel="noopener">RFC 9110</a>. Kad se isto ime pojavi dvaput, ovde važi poslednja vrednost, a mapa ima jedan zapis za njega.</p>
        <p>Odgovor je nađena vrednost i broj zapisa u mapi. Drugi broj je tu jer otkriva kvar koji se iz prvog ne vidi.</p>`],
      ["Dva pitanja koja mapa postavlja", `
        <p>Heš mapa ne poredi traženi ključ sa svima. Prvo ga pretvori u broj, i taj broj kaže gde da gleda. Tek na tom mestu pita da li su ključevi jednaki. Na prvo pitanje odgovara <code>Hash</code>, na drugo <code>Eq</code>, a oba piše autor ključa.</p>
        <p>Kako su mesta uređena iznutra, i šta biva kad su puna, nacrtano je na stranici <a href="../../data_structures/hash_map/index.html">Hash map</a>. Ovde su mesta pojednostavljena na šest polica.</p>`],
      ["Zašto se ne vidi u kodu", `
        <p>Pravilo „velika i mala slova ne prave razliku“ lako je napisati u jednom od ta dva odgovora i zaboraviti u drugom. Program se prevede, i test u kome su oba imena napisana isto prođe. Zato vredi pogledati šta se desi kada odgovori nisu usaglašeni.</p>`],
    ],
    frames(input) {
      const { pairs, wanted } = input, f = [], kept = [], t = truth(input);
      f.push({ at: -1, kept: [], say: `Stigla su zaglavlja, ukupno ${code(pairs.length)}. Ime se poredi bez obzira na velika i mala slova.` });
      pairs.forEach((p, i) => {
        const old = kept.find((k) => low(k.name) === low(p.name));
        if (old) { const before = old.value; old.value = p.value; f.push({ at: i, kept: kept.map((k) => ({ ...k })), on: kept.indexOf(old), say: `${code(p.name)} je isto ime kao ${code(old.name)}. Zapis ostaje jedan, a vrednost ${code(before)} se menja u ${code(p.value)}.` }); }
        else { kept.push({ ...p }); f.push({ at: i, kept: kept.map((k) => ({ ...k })), on: kept.length - 1, say: `${code(p.name)} je novo ime, pa dobija svoj zapis.` }); }
      });
      const all = kept.map((k) => ({ ...k })), on = all.findIndex((k) => low(k.name) === low(wanted));
      f.push({ at: pairs.length, kept: all, on, ask: 0, say: `Traži se ${code(wanted)}. ${on < 0 ? "Takvog imena nema, ma kako ga pisali" : `To je zapis ${code(all[on].name)}, dakle ${code(t.value)}`}.` });
      f.push({ at: pairs.length, kept: all, on, ask: 1, say: `Mapa do odgovora stiže u dva koraka. Prvo od ključa napravi broj, ${code("Hash")}, i po njemu izabere policu.` });
      f.push({ at: pairs.length, kept: all, on, ask: 2, answer: show(t.value, t.count), say: `Tek na toj polici pita ${code("Eq")}: da li je to taj ključ? Za ključeve sa ostalih polica to pitanje se <b>nikad ne postavi</b>. Šta ako je jednak ključ završio na drugoj?` });
      return f;
    },
    draw(f, input) {
      const m = [label("l1", 16, 26, "zaglavlja iz zahteva"), label("l2", 340, 26, "treba da ostane")];
      input.pairs.forEach((p, i) => m.push(mark.cell(`p${i}`, 16, 38 + i * 42, 180, 34, `${p.name}: ${p.value}`, { size: 12, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
      m.push(mark.cell("w", 16, 214, 180, 36, `traži se: ${input.wanted}`, { size: 12, state: f.at === input.pairs.length ? "active" : "idle" }));
      f.kept.forEach((k, i) => m.push(mark.cell(`k${i}`, 340, 38 + i * 42, 240, 34, `${k.name}: ${k.value}`, { size: 13, state: i === f.on ? "found" : "seen" })));
      if (f.ask >= 1) m.push(...box("q1", { x: 220, y: 270, w: 230, h: 56 }, "1. Hash", { lines: ["na kojoj polici?"], state: f.ask === 1 ? "active" : "seen" }));
      if (f.ask >= 2) m.push(...box("q2", { x: 510, y: 270, w: 230, h: 56 }, "2. Eq", { lines: ["da li je to taj ključ?"], state: "active" }), mark.link("q", 453, 298, 507, 298, { arrow: true, state: "active" }));
      return m;
    },
  };

  // ---------- police ----------
  const shelfY = (i) => 38 + i * 49;
  /** Levo zahtev i heš tekućeg ključa, desno šest polica sa zapisima. */
  const board = (f, input) => {
    const m = [label("l1", 16, 26, "zaglavlja iz zahteva"), label("l2", 340, 26, "police u mapi")], n = input.pairs.length;
    input.pairs.forEach((p, i) => m.push(mark.cell(`p${i}`, 16, 38 + i * 42, 180, 34, `${p.name}: ${p.value}`, { size: 12, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" })));
    m.push(mark.cell("w", 16, 214, 180, 36, `traži se: ${input.wanted}`, { size: 12, state: f.at === n ? "active" : "idle" }));
    f.table.forEach((row, s) => {
      m.push(mark.cell(`s${s}`, 340, shelfY(s), 408, 44, "", { state: s === f.shelf ? "active" : "idle" }), label(`n${s}`, 348, shelfY(s) + 27, s, { size: 13 }));
      row.forEach((e, i) => {
        const x = 366 + i * 95, y = shelfY(s) + 3;
        m.push(mark.cell(`e${e.id}`, x, y, 92, 38, "", { state: f.good === e.id ? "found" : f.bad?.includes(e.id) ? "compare" : "seen" }),
          mark.text(`en${e.id}`, x + 46, y + 16, e.name, { anchor: "middle", size: 12 }), mark.text(`ev${e.id}`, x + 46, y + 32, e.value, { anchor: "middle", size: 12, cls: "strong" }));
      });
    });
    if (f.hash != null) {
      const y = f.at === n ? 232 : 55 + f.at * 42;
      m.push(...box("h", { x: 204, y: y - 21, w: 86, h: 42 }, `hash ${f.hash}`, { size: 13, lines: [`polica ${f.shelf}`], state: "active" }),
        mark.link("go", 293, y, 337, shelfY(f.shelf) + 22, { arrow: true, state: "active" }));
    }
    if (f.out) m.push(...box("out", { x: 16, y: 272, w: 274, h: 54 }, f.out[0], { size: 14, lines: [f.out[1]], state: f.out[2] }));
    return m;
  };
  /**
   * Punjenje mape i jedna potraga. `keep` pravi tekst koji ključ čuva, `feed` tekst koji se hešira;
   * `hl` su redovi koda, a `extra` dopune objašnjenja za prvi ključ.
   */
  const walk = (input, { keep, feed, hl, intro, extra, last }) => {
    const { pairs, wanted } = input, table = Array.from({ length: SHELVES }, () => []), f = [], t = truth(input);
    const snap = () => table.map((r) => r.map((e) => ({ ...e })));
    f.push({ at: -1, table: snap(), hl: intro.hl, say: intro.say });
    pairs.forEach((p, i) => {
      const name = keep(p.name), hash = hashOf(feed(name)), shelf = hash % SHELVES, row = table[shelf];
      const old = row.find((e) => low(e.name) === low(name)), twin = table.flat().find((e) => low(e.name) === low(name) && e !== old);
      const how = `${code(p.name)}: ${feed(name) === p.name && keep(p.name) === p.name ? "" : `hešira se ${code(feed(name))}, `}hash ${code(hash)}, polica ${code(shelf)}.${i ? "" : ` ${extra}`}`;
      let say, good = null, bad = [];
      if (old) { say = `Na toj polici ${code("Eq")} prepoznaje isti ključ, pa se ${code(old.value)} menja u ${code(p.value)}.${old.name === name ? "" : ` Ključ ostaje napisan kao prvi put, ${code(old.name)}.`}`; old.value = p.value; good = old.id; }
      else {
        say = row.length ? `Tu već stoji ${code(row.map((e) => e.name).join(", "))}. ${code("Eq")} kaže da to nije isti ključ, pa nastaje nov zapis.` : "Polica je prazna, pa nastaje nov zapis.";
        row.push({ id: i, name, value: p.value });
        if (twin) { bad = [i, ...table.flat().filter((e) => low(e.name) === low(name)).map((e) => e.id)]; say = `Ključ ${code(twin.name)} je jednak ovom, ali je na drugoj polici i ${code("Eq")} za njega nije ni pozvan. Mapa sada ima <b>dva jednaka ključa</b>.`; }
      }
      f.push({ at: i, table: snap(), hash, shelf, good, bad, hl: hl.insert, say: `${how} ${say}` });
    });
    const name = keep(wanted), hash = hashOf(feed(name)), shelf = hash % SHELVES, row = table[shelf], hit = row.find((e) => low(e.name) === low(name));
    const count = table.flat().length, got = show(hit?.value, count), ok = got === show(t.value, t.count), n = pairs.length;
    f.push({ at: n, table: snap(), hash, shelf, hl: hl.key, say: `Traži se ${code(wanted)}. ${feed(name) === wanted ? "Od njega" : `Od teksta ${code(feed(name))}`} nastaje hash ${code(hash)}, pa se gleda samo polica ${code(shelf)}.` });
    f.push({ at: n, table: snap(), hash, shelf, good: hit?.id, out: [hit ? hit.value : "nema", hit ? "Eq: jeste taj ključ" : row.length ? "Eq: nijedan nije taj" : "polica je prazna", hit ? "found" : t.value == null ? "seen" : "compare"], hl: hit || row.length ? hl.eq : hl.get, say: hit ? `Na polici je ${code(hit.name)}, i ${code("Eq")} potvrđuje da je to traženi ključ. Vrednost je ${code(hit.value)}.` : row.length ? `Na polici je ${code(row.map((e) => e.name).join(", "))}, a to nije traženi ključ.` : `Polica je prazna. ${code("Eq")} nema koga da pita, pa ${code("get")} vraća ${code("None")}.` });
    const twins = table.flat().filter((e) => low(e.name) === low(wanted)).map((e) => e.id);
    f.push({ at: n, table: snap(), good: ok ? hit?.id : null, bad: ok ? [] : twins, out: [got, ok ? "tačno" : `treba: ${show(t.value, t.count)}`, ok ? "found" : "compare"], answer: got, hl: hl.end, say: last({ ok, hit, t, count, twins: twins.length }) });
    return f;
  };

  // ---------- 1. izveden Hash ----------
  const derived = {
    id: "izveden", tab: "1. Izveden Hash", name: "derive(Hash) i ručni Eq", file: "derived", title: "Jednaki ključevi na različitim policama", height: H,
    lead: "Pravilo o slovima je napisano u <code>eq</code>. Mapa traži i <code>Hash</code>, pa se on doda jednom rečju. Od tog trenutka dva odgovora govore o različitim stvarima.",
    pro: "Radi dok se ime svuda piše isto, i zato prođe na prvom testu", con: "Jednaki ključevi imaju različit heš; nađeni ishod zavisi od sreće",
    article: [
      ["Kako do ovoga dođe", `
        <p><code>PartialEq</code> je napisan ručno, jer treba posebno pravilo. Zatim <code>insert</code> ne prolazi, a prevodilac sam predloži popravku: <i>consider annotating <code>Name</code> with <code>#[derive(Hash)]</code></i>. Predlog je tačan za prevođenje, ali prevodilac ne zna šta tvoj <code>eq</code> smatra jednakim.</p>
        <p>Izveden <code>Hash</code> prosleđuje tekst znak po znak. <code>H</code> i <code>h</code> su različiti bajtovi, pa su i brojevi različiti.</p>`],
      ["Ugovor koji je prekršen", `
        <p>U dokumentaciji trait-a <a href="https://doc.rust-lang.org/std/hash/trait.Hash.html#hash-and-eq" target="_blank" rel="noopener"><code>Hash</code></a> stoji jedan red: <code>k1 == k2 -&gt; hash(k1) == hash(k2)</code>. Obrnuto se ne traži: različiti ključevi smeju da imaju isti heš, i tada odlučuje <code>Eq</code>.</p>
        <p>Kršenje je greška u logici. Za <code>HashMap</code> piše da ponašanje tada nije određeno, ali da ostaje unutar te mape i nije <i>undefined behavior</i>: pogrešan rezultat, panika, curenje memorije ili petlja koja se ne završi.</p>`],
      ["Ponekad ipak radi", `
        <p>Primer „Slučajno ista polica“ pokazuje kako dva različita heša završe na istom mestu, pa <code>Eq</code> dobije priliku i ključ se nađe. Prava mapa ima isto to, samo ređe: test <code>derived_depends_on_luck</code> pravi 20.000 mapa i jednak ključ nađe u malom delu njih. U probi sa 100.000 mapa nađen je 801 put.</p>
        <p>Mapa pri pravljenju dobija slučajno seme, pa isti program na istom ulazu jednom nađe ključ, a sledeći put ne. Takav kvar se teško ponavlja.</p>`],
      ["Ko ovo hvata", `
        <p>Prevodilac ne, a Clippy da: provera <code>derived_hash_with_manual_eq</code> je u grupi <i>correctness</i>, pa je podrazumevano greška. Da bi se ova stranica uopšte napravila, morala je da se isključi redom <code>#[allow(…)]</code>.</p>
        <p>Obrnut par, izveden <code>PartialEq</code> i ručni <code>Hash</code>, Clippy ne prijavljuje. On i ne mora da bude pogrešan: dovoljno je da ručni <code>Hash</code> koristi samo deo polja.</p>`],
    ],
    frames: (input) => walk(input, {
      keep: (x) => x, feed: (x) => x,
      hl: { insert: ["headers.insert(Name(name.to_string()), value.to_string());"], key: ["let key = Name(wanted.to_string());", "#[derive(Hash)]"], eq: ["self.0.eq_ignore_ascii_case(&other.0)"], get: ["headers.get(&key).map(String::as_str)"], end: ["#[derive(Hash)]", "self.0.eq_ignore_ascii_case(&other.0)"] },
      intro: { hl: ["#[derive(Hash)]", "self.0.eq_ignore_ascii_case(&other.0)"], say: `Dva reda odlučuju o svemu: ${code("Hash")} je izveden iz teksta kakav jeste, a ${code("eq")} ne gleda veličinu slova.` },
      extra: `Izveden ${code("Hash")} uzima tekst znak po znak, sa velikim slovima.`,
      last: ({ ok, hit, t, count, twins }) => ok ? (t.value == null ? `Ovog imena zaista nema, pa je odgovor tačan. Da ga ima, zavisio bi od toga kako je napisano.` : `Tačno, jer je ime svuda napisano isto ili su dva heša slučajno pala na istu policu. Ugovor je i dalje prekršen, samo se ovde ne vidi.`)
        : hit ? `Vrednost je nađena, ali mapa ima zapisa: ${code(count)}, a treba ${code(t.count)}. ${twins > 1 ? "Koju od jednakih ključeva potraga nađe, zavisi od toga kako je ime napisano." : "Neko drugo ime postoji dvaput."}`
          : `Zapis postoji${twins > 1 ? `, čak ${code(twins)} puta` : ""}, a mapa kaže da ga nema. Nijedan red nije pao: ${code("Eq")} bi rekao „jednaki su“, ali ga na pravoj polici niko nije pitao.`,
    }),
    draw: board,
  };

  // ---------- 2. ručni Hash ----------
  const byHand = {
    id: "rucni", tab: "2. Ručni Hash", name: "Ručni Hash uz ručni Eq", file: "by_hand", title: "Heš uzima ono što eq poredi", height: H,
    lead: "Kad je <code>eq</code> napisan ručno, i <code>hash</code> se piše ručno, po istom pravilu: u heš ulazi samo ono što odlučuje o jednakosti.",
    pro: "Ključ pamti kako je ime zaista napisano; nema pravljenja drugog teksta", con: "Pravilo stoji na dva mesta i mora zauvek da ostane isto; traženje po &str nije moguće",
    article: [
      ["Ideja", `
        <p><code>eq</code> kaže da su dva teksta jednaka kad su im jednaka mala slova. Zato <code>hash</code> čita bajt po bajt i svaki prvo pretvori u malo slovo. Dva teksta koja <code>eq</code> smatra jednakim daju isti niz bajtova, pa i isti heš.</p>
        <p>Uz isti cilj postoji i grublji izbor: heširaj samo dužinu. Ugovor bi važio, ali bi sva imena iste dužine išla na istu policu. Heš treba da uzme <b>sve</b> što odlučuje o jednakosti, i <b>ništa</b> preko toga.</p>`],
      ["Čemu služi 0xff na kraju", `
        <p>Kad je <code>Name</code> deo veće strukture, u isti heš ulazi više tekstova jedan za drugim. Bez oznake kraja par <code>("ab", "c")</code> i par <code>("a", "bc")</code> daju isti niz bajtova. To nije kršenje ugovora, nego nepotreban sudar. Dokumentacija kaže da <code>str</code> iz istog razloga na kraj dodaje <code>0xFF</code>.</p>`],
      ["Šta ključ pamti", `
        <p>Ispis zaglavlja izgleda onako kako ga je klijent poslao. Ali samo prvi put: kad <code>insert</code> nađe jednak ključ, menja vrednost, a <b>ključ ne dira</b>. Test <code>first_spelling_stays</code> pokazuje mapu u kojoj je ključ iz prvog zaglavlja, a vrednost iz trećeg.</p>`],
      ["Zašto nema traženja po &str", `
        <p><code>get("host")</code> traži <code>Name: Borrow&lt;str&gt;</code>. Ako se taj <code>impl</code> doda, prevodi se, a ne radi: tekst <code>"Host"</code> se hešira sa velikim slovom, a ključ bez njega. Test <code>borrow_on_the_manual_key_would_break</code> traži isto napisano ime i skoro nikad ga ne nađe. Slika je u tabu „Dublje“.</p>`],
      ["Zamke", `
        <ul><li><b>Izmena samo jedne metode.</b> Ko u <code>eq</code> doda da se zanemaruje i crtica, mora isto da uradi u <code>hash</code>. Ništa ga na to neće podsetiti, osim testa.</li>
        <li><b>Slova van engleske abecede.</b> <code>eq_ignore_ascii_case</code> i <code>to_ascii_lowercase</code> ih ne diraju, pa se slažu. Meša li se jedna od njih sa <code>to_lowercase</code>, par se raziđe na slovu <code>Ž</code>.</li>
        <li><b>Ručni <code>Ord</code>.</b> Ako tip dobije i poredak, i on mora da kaže <code>Equal</code> tačno kad <code>eq</code> kaže da su isti.</li></ul>`],
    ],
    frames: (input) => walk(input, {
      keep: (x) => x, feed: low,
      hl: { insert: ["headers.insert(Name(name.to_string()), value.to_string());", "state.write_u8(byte.to_ascii_lowercase());"], key: ["let key = Name(wanted.to_string());", "state.write_u8(byte.to_ascii_lowercase());"], eq: ["self.0.eq_ignore_ascii_case(&other.0)"], get: ["headers.get(&key).map(String::as_str)"], end: ["self.0.eq_ignore_ascii_case(&other.0)", "state.write_u8(byte.to_ascii_lowercase());"] },
      intro: { hl: ["impl Hash for Name {", "self.0.eq_ignore_ascii_case(&other.0)"], say: `${code("Hash")} više nije izveden. Napisan je tako da u njega ulaze ista mala slova koja ${code("eq")} poredi.` },
      extra: `Tekst u ključu ostaje kakav je stigao, samo se za heš svaki bajt usput pretvori u malo slovo.`,
      last: ({ t }) => t.value == null ? `Ovog imena zaista nema. Odgovor ne zavisi od toga kako je napisano, jer bi svaki oblik otišao na istu policu.` : `Svaki oblik istog imena ide na istu policu, pa ${code("Eq")} uvek bude pitan. Cena je što isto pravilo sada stoji u dve metode.`,
    }),
    draw: board,
  };

  // ---------- 3. sređen ključ ----------
  const normalized = {
    id: "sredjen", tab: "3. Sređen ključ", name: "Ključ sređen pri pravljenju", file: "normalized", title: "Razlika nestane pre nego što stigne do mape", height: H, best: true,
    lead: "Tekst se pretvori u mala slova jednom, u <code>new</code>. Posle toga su jednaki ključevi i doslovno jednaki, pa se <code>Eq</code>, <code>Hash</code> i <code>Ord</code> izvode i ne mogu da se raziđu.",
    pro: "Pravilo na jednom mestu; svi trait-ovi izvedeni; dozvoljeno i traženje po &str", con: "Prvobitni zapis se gubi, a svako traženje tekstom spolja pravi nov String",
    article: [
      ["Ideja", `
        <p>Umesto da se dve metode uče da zanemare razliku, razlika se ukloni. Polje je privatno, pa <code>Name</code> van ovog modula može da nastane samo kroz <code>new</code>. Svaka vrednost tog tipa zato već ima mala slova. To je isti potez kao na stranici <a href="../parse_dont_validate/index.html">Parse, don't validate</a>: provera se desi jednom, a tip je pamti.</p>`],
      ["Zašto se ugovor sada ne može prekršiti", `
        <p>Izvedeni <code>PartialEq</code> i <code>Hash</code> gledaju ista polja, na isti način. Dokumentacija to i kaže: ko izvede oba, o ugovoru ne mora da brine. Kad struktura dobije novo polje, ono samo uđe i u jedno i u drugo.</p>`],
      ["Traženje po &str", `
        <p><code>impl Borrow&lt;str&gt; for Name</code> obećava da ključ i njegov tekst imaju isti <code>Eq</code>, <code>Ord</code> i <code>Hash</code>. Ovde je to tačno: izveden <code>Hash</code> strukture sa jednim poljem prosledi samo to polje. Zato <code>host</code> traži golim tekstom i ne pravi ključ.</p>
        <p>Obećanje važi za tekst <i>u ključu</i>, a ne za svaki tekst. <code>get("Host")</code> se prevodi i vraća <code>None</code>. Tekst koji dolazi spolja mora kroz <code>new</code>.</p>`],
      ["Šta se dobije usput", `
        <p>Pošto je i <code>Ord</code> izveden, isti ključ radi u <code>BTreeMap</code>, u <code>sort</code> i u <code>dedup</code>. Sa ručnim parom bi za to trebala treća metoda sa istim pravilom.</p>`],
      ["Zamke", `
        <ul><li><b>Javno polje.</b> <code>pub struct Name(pub String)</code> dozvoljava <code>Name("Host".into())</code>, i sve se vraća na početak.</li>
        <li><b><code>derive(Deserialize)</code></b> i slični pravljači zaobiđu <code>new</code>. Tada tip mora da se čita kroz isto sređivanje.</li>
        <li><b>Ispis.</b> Ko mora da vrati ime onako kako je stiglo, čuva ga pored vrednosti, a ne u ključu.</li></ul>`],
    ],
    frames: (input) => walk(input, {
      keep: low, feed: (x) => x,
      hl: { insert: ["headers.insert(Name::new(name), value.to_string());", "Name(text.to_ascii_lowercase())"], key: ["let key = Name::new(wanted);"], eq: ["#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]"], get: ["headers.get(&key).map(String::as_str)"], end: ["#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]", "Name(text.to_ascii_lowercase())"] },
      intro: { hl: ["#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]", "Name(text.to_ascii_lowercase())"], say: `Sve je izvedeno, i ${code("Eq")} i ${code("Hash")}. Pravilo o slovima stoji samo u ${code("new")}.` },
      extra: `U mapu ulazi tekst sa malim slovima; prvobitni zapis se ne čuva.`,
      last: ({ t }) => t.value == null ? `Ovog imena zaista nema. Traženi tekst je prošao kroz isto ${code("new")}, pa način pisanja nije mogao da utiče.` : `Na policama su samo mala slova, pa jednaka imena nemaju po čemu da se razlikuju. Nema dve metode koje treba držati usaglašene.`,
    }),
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: ključ sređen pri pravljenju",
    verdict: () => `<p>Ručni <code>Hash</code> i sređen ključ daju isti, tačan odgovor. Razlika je u tome šta sutra može da se pokvari. Kod ručnog para pravilo stoji u dve metode i drži ga pažnja; kod sređenog stoji u jednoj, a ostalo izvodi prevodilac. Uz to dobijaš <code>Ord</code> i traženje po <code>&amp;str</code>.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je važno kako je ime napisano. Posrednik koji zaglavlja prosleđuje dalje nepromenjena mora da čuva prvobitni zapis; tada uzmi ručni <code>Hash</code> i <code>Eq</code>.</li>
      <li><b>I gde još:</b> <code>find</code> pravi nov <code>String</code> pri svakom traženju tekstom spolja. Ručni oblik na ovoj stranici to isto radi, ali može i bez toga, sa ključem koji pozajmljuje tekst.</li>
      <li><b>Izveden <code>Hash</code> uz ručni <code>Eq</code></b> nije slabiji izbor nego greška, i kad testovi prolaze.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>izveden Hash</th><th>ručni Hash</th><th>sređen ključ</th></tr></thead><tbody>
        <tr><td>zanemari i razmake na krajevima</td><td>menja se <code>eq</code>, kvar ostaje</td><td>menjaju se <code>eq</code> i <code>hash</code></td><td>menja se <code>new</code></td></tr>
        <tr><td>zaglavlja po abecedi, <code>BTreeMap</code></td><td>treba ručni <code>Ord</code></td><td>treba ručni <code>Ord</code></td><td>već postoji</td></tr>
        <tr><td>novo polje u ključu</td><td>uđe u heš, u <code>eq</code> ne</td><td>dopisati u obe metode</td><td>uđe svuda samo</td></tr>
        <tr><td>ispis kako je stiglo</td><td>može</td><td>može</td><td>zapis čuvati uz vrednost</td></tr>
        <tr><td>traženje po <code>&amp;str</code></td><td>prevodi se uz <code>Borrow</code>, ali krši njegov ugovor</td><td>prevodi se uz <code>Borrow</code>, a ne nalazi</td><td>dozvoljeno, za sređen tekst</td></tr></tbody></table>`],
      ["Iz poznatih paketa", `
        <ul><li><b><a href="https://docs.rs/http/latest/http/header/struct.HeaderName.html" target="_blank" rel="noopener"><code>http::HeaderName</code></a></b> radi baš ovaj posao, i sređuje pri pravljenju: u dokumentaciji piše da se sva imena pretvaraju u mala slova, a <code>as_str</code> uvek vraća mala. U izvornom kodu su <code>Eq</code> i <code>Hash</code> izvedeni, a postoji i <code>Borrow&lt;str&gt;</code>.</li>
        <li><b><a href="https://docs.rs/unicase/latest/unicase/" target="_blank" rel="noopener"><code>unicase</code></a></b> ide drugim putem: čuva prvobitni tekst, a <code>Eq</code> i <code>Hash</code> piše ručno. Ume i slova van engleske abecede. Ti paketi nisu korišćeni ovde.</li>
        <li><b><code>String</code> i <code>str</code></b> u standardnoj biblioteci su par kakav <code>Borrow</code> traži: zato <code>HashMap&lt;String, V&gt;</code> prima <code>get("tekst")</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Traženje prolazom kroz sve.</b> <code>iter().find(…)</code> uz <code>eq_ignore_ascii_case</code> ne traži ni <code>Hash</code> ni poseban tip. Za desetak zaglavlja to je sasvim pošten izbor.</li>
        <li><b>Sopstveni <code>Hasher</code> koji sam smanjuje slova.</b> Tip bi ostao <code>String</code>, ali njegov <code>Eq</code> i dalje razlikuje slova, pa bi isti ključ postojao dvaput na istoj polici.</li>
        <li><b><code>to_lowercase</code> pre svakog poziva.</b> Isto sređivanje, samo bez tipa. Radi dok ga neko negde ne zaboravi.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const RULES = [["k1 == k2", "isti heš", "mora", "found"], ["k1 != k2", "različit heš", "uobičajeno", "found"], ["k1 != k2", "isti heš", "dozvoljeno: sudar", "seen"], ["k1 == k2", "različit heš", "zabranjeno", "compare"]];
  const contract = {
    label: "Četiri kombinacije, jedna zabranjena", height: 236,
    frames: () => [
      { on: 0, say: "Jednaki ključevi moraju da daju isti heš. To je ceo ugovor." },
      { on: 1, say: "Različiti ključevi obično daju različit heš, pa se i ne sretnu." },
      { on: 2, say: "Različiti ključevi sa istim hešom su <b>sudar</b>. Dozvoljen je: na istom mestu ih razdvoji <code>Eq</code>. Zato ugovor ide samo u jednom smeru." },
      { on: 3, say: "Jednaki ključevi sa različitim hešom su jedini slučaj koji mapa ne može da popravi. <code>Eq</code> bi pomogao, ali ne dobije priliku." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "ključevi"), label("h1", 250, 24, "heš"), label("h2", 500, 24, "ugovor")];
      RULES.forEach(([a, b, c, s], i) => {
        const y = 36 + i * 49, now = i === f.on;
        m.push(mark.cell(`a${i}`, 16, y, 200, 38, a, { size: 15, state: now ? "active" : i < f.on ? "seen" : "idle" }), mark.cell(`b${i}`, 250, y, 216, 38, b, { size: 15, state: now ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`c${i}`, 500, y, 244, 38, c, { size: 15, state: now ? s : "seen" }));
      });
      return m;
    },
  };
  const ASKS = [
    ['Name::new("Host")', "host", 0, "found", "Ključ je u mapi. Njegov heš je heš teksta <code>host</code>."],
    ['get("host")', "host", 0, "found", "Goli tekst <code>\"host\"</code> daje isti heš i jednak je tekstu u ključu. <code>Borrow&lt;str&gt;</code> obećava baš to, i ključ se nađe."],
    ['get("Host")', "Host", 1, "compare", "I ovo se prevodi, jer je <code>\"Host\"</code> isto <code>&amp;str</code>. Ali to je drugi tekst, sa drugim hešom. Odgovor je <code>None</code>: sređivanje je preskočeno."],
    ["ručni Hash + Borrow", "Host", 1, "compare", "Kod ručnog ključa ne pomaže ni kad se piše isto kao u ključu: ključ se hešira malim slovima, a <code>str</code> kakav jeste. <code>Borrow</code> tu daje obećanje koje tip ne ispunjava."],
  ];
  const borrow = {
    label: "Šta tačno obećava Borrow<str>", height: 236,
    frames: () => ASKS.map(([, , , , say], on) => ({ on, say })),
    draw(f) {
      const [q, t, s, state] = ASKS[f.on], A = { x: 16, y: 80, w: 216, h: 60 }, T = { x: 290, y: 80, w: 150, h: 60 };
      const P = [{ x: 510, y: 24, w: 234, h: 74 }, { x: 510, y: 130, w: 234, h: 74 }];
      return [...box("a", A, q, { lines: [f.on === 0 ? "pravi ključ" : "traži"], state: "active" }), ...box("t", T, `"${t}"`, { lines: ["ulazi u heš"], state: "active" }), ...wire("w1", A, T, { state: "active" }),
        ...box("p0", P[0], f.on === 3 ? 'ključ "Host"' : 'ključ "host"', { lines: [f.on === 3 ? 'hash od "host"' : "na svojoj polici"], state: s === 0 ? state : "seen" }), ...box("p1", P[1], "druga polica", { lines: [s === 1 ? "prazna, None" : "ne gleda se"], state: s === 1 ? state : "idle" }),
        ...wire("w2", T, P[s], { state: s ? "compare" : "active" })];
    },
  };

  LC.start({
    title: "Hash and Eq that agree", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Ključ koji ne razlikuje velika i mala slova: izveden Hash uz ručni Eq gubi zapise, a sređen ključ ne može.",
    input: {
      fields: [{ id: "pairs", label: "zaglavlja", size: 52 }, { id: "wanted", label: "traži se", size: 14 }],
      presets: [
        { label: "Tri zapisa istog imena", values: { pairs: "Content-Type=json, Host=a.rs, content-type=html", wanted: "CONTENT-TYPE" } },
        { label: "Slučajno ista polica", values: { pairs: "Age=60, Host=a.rs", wanted: "age" } },
        { label: "Svuda isto napisano", values: { pairs: "Host=a.rs, Accept=json", wanted: "Host" } },
        { label: "Nađeno, a dvaput upisano", values: { pairs: "Host=a.rs, host=b.rs, HOST=c.rs", wanted: "Host" } },
        { label: "Imena nema", values: { pairs: "Accept=json, Date=danas", wanted: "ETag" } },
      ],
      parse({ pairs, wanted }) {
        const name = (t) => { if (!/^[A-Za-z][A-Za-z-]{0,11}$/.test(t)) throw new Error(`„${t}“: ime ima 1 do 12 slova engleske abecede ili crtica, a počinje slovom.`); return t; };
        const list = pairs.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const i = t.indexOf("=");
          if (i < 0) throw new Error(`„${t}“: piši ime=vrednost, na primer Host=a.rs.`);
          const value = t.slice(i + 1).trim();
          if (!/^[\w./-]{1,8}$/.test(value)) throw new Error(`„${value}“: vrednost ima 1 do 8 znakova: slova, cifre, tačka, crtica.`);
          return { name: name(t.slice(0, i).trim()), value };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz: od 1 do 4 zaglavlja.");
        return { pairs: list, wanted: name(wanted.trim()) };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], names = ["Host", "host", "HOST", "Age", "age", "Content-Type", "content-type", "ETag", "etag", "Accept"];
        return { pairs: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ name: pick(names), value: pick(["json", "html", "60", "a.rs"]) })), wanted: pick(names) };
      },
      // Izveden Hash: jednaka imena se spoje samo kad padnu na istu policu. Ostali moraju da budu tačni.
      valid({ pairs, wanted }, answer, scene) {
        const place = (t) => (scene.id === "izveden" ? `${hashOf(t) % SHELVES}/` : "") + t.toLowerCase(), map = {};
        for (const p of pairs) map[place(p.name)] = p.value;
        return answer === `${map[place(wanted)] ?? "nema"}, zapisa: ${Object.keys(map).length}`;
      },
    },
    scenes: [task, derived, byHand, normalized],
    compare,
    deep: {
      title: "Hash and Eq that agree, dublje",
      figures: { "Struktura": contract, "Rešenje": borrow },
      article: [
        ["Problem", `
          <p>Neki trait-ovi nose obećanje koje prevodilac ne ume da proveri. <code>Hash</code> i <code>Eq</code> su dva odvojena trait-a, svaki sa svojom metodom, a mapa radi samo ako se slažu. Kad se ne slažu, nijedan poziv ne javi grešku: zapis je u memoriji, a <code>get</code> kaže da ga nema.</p>`],
        ["Rešenje", `
          <p>Najsigurnije je ne pisati nijedan od njih ručno. Umesto da poređenje zanemaruje razliku, ukloni je iz podatka pre nego što postane ključ. Ako to ne može, piši oba, jedan ispod drugog, i test koji za sve parove proverava ugovor.</p>
          <p>Slika pokazuje treći trait iz istog kruga, <code>Borrow</code>. On dozvoljava traženje drugim tipom, i traži isto slaganje: <code>Eq</code>, <code>Ord</code> i <code>Hash</code> moraju da budu isti za ključ i za njegov pozajmljeni oblik.</p>`],
        ["Analogija", `
          <p>Arhiva drži fascikle po prvom slovu prezimena. Jedan službenik „Đorđević“ odlaže pod Đ, a drugi ga traži pod D. Fascikla postoji, i obojica bi je prepoznala čim je vide. Ali drugi otvara pogrešnu fioku. Pomaže samo dogovor kako se prezime piše pre odlaganja.</p>`],
        ["Struktura", `
          <ul><li><b><code>Eq</code></b>: kada su dva ključa ista. To je odluka o značenju, i donosi se prva.</li>
          <li><b><code>Hash</code></b>: sledi iz nje. U heš ulazi samo ono što <code>Eq</code> gleda.</li>
          <li><b><code>Borrow&lt;Q&gt;</code></b>: po želji, traženje pozajmljenim oblikom sa istim pravilima.</li>
          <li><b><code>Name::new</code></b>: jedino mesto gde se tekst sređuje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Imena koja različiti ljudi pišu različito: zaglavlja, adrese e-pošte, oznake, šifre artikala.</li>
          <li>Ključevi sa poljem koje ne odlučuje o jednakosti, na primer vremenom kada je zapis učitan.</li>
          <li>Decimalni brojevi kao ključ. <code>f64</code> nema <code>Eq</code> ni <code>Hash</code>; šta tada, na stranici <a href="../total_order/index.html">Total order for floats</a>.</li></ul>
          <p>Ne treba kada je jednakost doslovna. Tada je <code>derive</code> svega odjednom i kraći i tačan.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži tipove koji imaju ručni <code>PartialEq</code> i izveden <code>Hash</code>. Clippy ih nalazi sam.</li>
          <li>Pitaj se može li podatak da se sredi pri pravljenju. Ako može, izbaci ručni <code>eq</code> i izvedi sve.</li>
          <li>Zatvori polje, da <code>new</code> ostane jedini ulaz.</li>
          <li>Ako prvobitni zapis mora da ostane u ključu, napiši oba ručno i stavi ih jedan do drugog.</li>
          <li>Dodaj test nad svim parovima iz malog spiska: kad <code>a == b</code>, <code>state.hash_one(&amp;a) == state.hash_one(&amp;b)</code>. Test samo sa jednim zapisom imena ne otkriva ništa.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nova pravila, kao odsecanje razmaka, menjaju samo <code>new</code>.</li>
          <li><b>Za:</b> isti ključ radi i u <code>HashMap</code> i u <code>BTreeMap</code>.</li>
          <li><b>Protiv:</b> <code>CONTENT-TYPE</code> se više ne može ispisati onako kako je stiglo.</li>
          <li><b>Protiv:</b> uz <code>Borrow&lt;str&gt;</code> ostaje jedna tiha zamka, traženje nesređenim tekstom. Ko je se plaši, neka taj <code>impl</code> ne napiše.</li></ul>`],
        ["I kad je ugovor ispunjen: ključ koji se menja", `
          <p>Ključ se hešira pri upisu. Ako se njegov sadržaj posle toga promeni, stoji na staroj polici sa novim hešom. Kroz <code>&amp;</code> pogled to u Rustu obično ne može, ali može kroz <code>Cell</code> ili <code>RefCell</code> unutar ključa. Dokumentacija <code>HashMap</code> i to navodi kao grešku u logici. Pravilo je jednostavno: ono što ulazi u <code>Hash</code> ne sme da bude u <code>Cell</code>.</p>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../newtype/index.html"><b>Newtype</b></a>: poseban tip oko teksta, na kome ovo i počiva.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: sređen podatak kao tip.</li>
          <li><a href="../entry_api/index.html"><b>Entry API</b></a>: kad se isti ključ prvo traži, pa upisuje.</li>
          <li><a href="../total_order/index.html"><b>Total order for floats</b></a>: isto pitanje za <code>Ord</code>, ugovor koji prevodilac ne proverava.</li>
          <li><a href="../../data_structures/hash_map/index.html"><b>Hash map</b></a>: šta je zaista na polici, i kako mapa raste.</li><li><a href="../borrowed_lookup/index.html"><b>Look up by &amp;str</b></a>: isto obećanje između ključa i teksta kojim se pita.</li><li><a href="../manual_clone/index.html"><b>Manual Clone instead of derive</b></a>: zašto <code>derive</code> na opštem tipu ponekad traži previše, pa se trait piše ručno.</li><li><a href="../multi_key_order/index.html"><b>Multi-key ordering</b></a>: isti ugovor za <code>Ord</code>: dve prijave koje pravilo proglasi jednakim <code>BTreeSet</code> čuva kao jednu.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/hash/trait.Hash.html#hash-and-eq" target="_blank" rel="noopener">Hash and Eq</a>, <a href="https://doc.rust-lang.org/std/collections/struct.HashMap.html" target="_blank" rel="noopener">HashMap</a>, <a href="https://doc.rust-lang.org/std/borrow/trait.Borrow.html" target="_blank" rel="noopener">Borrow</a> i <a href="https://rust-lang.github.io/rust-clippy/master/index.html#derived_hash_with_manual_eq" target="_blank" rel="noopener">derived_hash_with_manual_eq</a>.</p>`],
      ],
    },
  });
})();
