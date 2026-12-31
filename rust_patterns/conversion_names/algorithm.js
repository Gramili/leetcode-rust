// as_, to_ and into_ conversions: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 366;
  const slugOf = (t) => t.toLowerCase().replaceAll(" ", "-");
  /** Prva zabranjena reč koja je u tekstu, ili -1. */
  const hitAt = ({ text, banned }) => banned.findIndex((w) => text.includes(w));
  const outcome = (input, copies) => { const h = hitAt(input); return `${h < 0 ? "objavljeno" : `odbijeno zbog „${input.banned[h]}“`}, kopija: ${copies}`; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti tekst treba na tri načina", height: 320,
    lead: "Oglas se pre objave pregleda: da li u njemu ima zabranjenih reči? Zatim se od teksta pravi deo adrese, a sam tekst ide u arhivu. Posle toga nacrt nikome ne treba.",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija dobija nacrt u vlasništvo i vraća objavljen oglas: adresu, na primer <code>jesenji-popust</code>, i tekst. Ako naiđe na zabranjenu reč, stane i vrati je. Broji se koliko je puta usput <b>prepisan ceo tekst</b>, iako je mogao da se samo pogleda ili preda.</p>`],
      ["Tri pitanja o svakom pretvaranju", `
        <ul><li><b>Šta dobijam?</b> Pogled na postojeće, novu vrednost, ili baš tu vrednost.</li>
        <li><b>Šta ostaje?</b> Da li original posle toga i dalje imam.</li>
        <li><b>Koliko košta?</b> Da li se nešto prepisuje.</li></ul>
        <p>Potpis metode odgovara na sva tri. Ali onaj ko čita <code>publish</code> ne vidi potpis, nego samo poziv: <code>draft.nešto()</code>. Sve što zna, zna iz imena.</p>`],
      ["Gde se ovo sreće", `
        <p>U svakom tipu koji nešto obavija: poruka oko bajtova, putanja oko teksta, matrica oko niza. Pre ili kasnije nekome treba ono što je unutra, i tada tip dobije dve ili tri metode za to.</p>`],
    ],
    frames(input) {
      const { text, banned } = input, h = hitAt(input), ok = h < 0;
      const f = [
        { n: 0, say: `Nacrt ima tekst „${LC.esc(text)}“. Tri posla ga koriste, a ne traže isto.` },
        { n: 1, say: `Pregled samo <b>gleda</b>. ${banned.length ? `Zabranjenih reči ima ${code(banned.length)}, i za svaku je dovoljno pročitati isti tekst.` : "Spisak zabranjenih reči je ovog puta prazan, pa nema šta ni da se traži."}${ok ? "" : ` Nađena je ${code(banned[h])}, pa se oglas neće objaviti.`}` },
        { n: 2, say: `${ok ? "" : "Da je oglas prošao pregled, na redu bi bila adresa. "}Adresa je <b>drugačiji</b> tekst: mala slova i crtice umesto razmaka. Nje do sada nije bilo, pa mora da se napravi. Nacrt je pri tome samo pročitan.` },
        { n: 3, say: `Arhiva uzima <b>isti</b> tekst, zauvek. Nacrt posle toga ne treba, pa nema razloga da se išta prepisuje: dovoljno je da tekst promeni vlasnika.` },
        { n: 3, sum: true, say: `Potrebnih kopija teksta: ${code(0)}. Nova je samo adresa, a ona nije kopija.` },
        { n: 3, sum: true, end: true, answer: outcome(input, 0), say: `Da li će zaista biti nula, zavisi od toga šta autor funkcije pročita u imenima metoda. Pogledajmo šta mu govore.` },
      ];
      return f;
    },
    draw(f, { text }) {
      const ROWS = [["pregled", "da vidi tekst", "ostaje"], ["adresa", "nov tekst", "ostaje"], ["arhiva", "baš taj tekst", "više ne treba"]];
      const m = [mark.cell("src", 16, 14, 728, 40, text, { size: 15, state: f.n ? "seen" : "active" }), label("h0", 16, 82, "posao"), label("h1", 206, 82, "šta mu treba"), label("h2", 516, 82, "nacrt posle toga")];
      ROWS.forEach((r, i) => {
        const y = 92 + i * 52, state = f.n === i + 1 && !f.sum ? "active" : f.n > i ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 16, y, 176, 42, r[0], { size: 15, state }), mark.cell(`b${i}`, 206, y, 296, 42, f.n > i ? r[1] : "?", { size: 15, state }), mark.cell(`c${i}`, 516, y, 228, 42, f.n > i ? r[2] : "?", { size: 15, state }));
      });
      if (f.sum) m.push(mark.cell("sum", 16, 260, f.end ? 300 : 728, 42, "potrebnih kopija: 0", { size: 15, state: "found" }));
      if (f.end) m.push(mark.cell("ask", 330, 260, 414, 42, "a šta o tome kaže ime metode?", { size: 15, state: "active" }));
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  // Gore koraci, ispod originalni tekst i njegov vlasnik, pa kopije koje su usput nastale, i na dnu oglas.
  const board = (f, { text, banned }) => {
    const steps = [...banned, "adresa", "arhiva"], m = [label("ls", 16, 26, "koraci: zabranjene reči, pa adresa i arhiva"), label("lo", 16, 96, "original"), label("lc", 16, 178, `kopije teksta: ${f.copies.length}`)];
    steps.forEach((t, i) => m.push(mark.cell(`s${i}`, 16 + i * 123, 36, 113, 32, t, { size: 12, state: f.at === i ? (f.stop ? "compare" : "active") : f.at > i ? "seen" : "idle" })));
    m.push(mark.cell("orig", 16, 104, 460, 42, f.owner === "nema" ? "oslobođen" : text, { size: 14, state: f.look === "orig" ? "active" : f.owner === "nema" ? "ghost" : f.owner === "page" ? "found" : "seen" }));
    m.push(mark.cell("own", 490, 104, 254, 42, f.owner === "nema" ? "bez vlasnika" : `vlasnik: ${f.owner}`, { size: 14, state: f.owner === "page" ? "found" : f.owner === "nema" ? "ghost" : "idle" }));
    f.copies.forEach(([why, live], i) => m.push(...box(`k${i}`, { x: 16 + i * 148, y: 186, w: 138, h: 52 }, `kopija ${i + 1}`, { lines: [live === "page" ? "vlasnik: page" : why], state: live === "page" ? "found" : live ? "compare" : "ghost" })));
    m.push(...box("page", { x: 16, y: 254, w: 728, h: 62 }, f.stop ? "Err: oglas nije objavljen" : f.slug ? `adresa: ${slugOf(text)}` : "Page još ne postoji", { lines: [f.stop ? `zabranjena reč: ${f.stop}` : f.text ? `tekst: ${f.text}` : "tekst: ?"], state: f.stop ? "compare" : f.text ? "found" : f.slug ? "active" : "ghost" }));
    if (f.note) m.push(mark.cell("note", 16, 328, 728, 30, f.note[0], { size: 13, state: f.note[1] }));
    return m;
  };
  /**
   * Tok objave. `o.copy`: pregled i arhiva dobijaju kopiju. `o.hl` ima redove za pregled, odbijanje, adresu i arhivu,
   * a `o.say` rečenice za iste korake.
   */
  const flow = (input, o) => {
    const { banned } = input, h = hitAt(input), f = [{ at: -1, owner: "draft", copies: [], hl: o.hl.start, say: o.say.start }], copies = [];
    const n = banned.length;
    for (const [i, w] of banned.entries()) {
      if (o.copy) copies.push([`za „${w}“`, true]);
      f.push({ at: i, owner: "draft", look: o.copy ? null : "orig", copies: copies.map((c) => [...c]), hl: o.hl.look, say: o.say.look(i, w) });
      if (o.copy) copies[i][1] = false;
      if (i === h) {
        f.push({ at: i, owner: "nema", stop: w, copies: copies.map((c) => [...c]), hl: ["return Err(word.to_string());"], note: [outcome(input, copies.length), copies.length ? "compare" : "found"], answer: outcome(input, copies.length), say: `Reč ${code(w)} je u tekstu, pa se dalje ne ide. Nacrt nestaje na kraju funkcije, zajedno sa tekstom.${o.copy ? ` Do odluke je tekst prepisan ${i ? `po jednom za svaku pregledanu reč. Kopija: ${code(copies.length)}` : "jednom"}.` : " Tekst nijednom nije prepisan."}` });
        return f;
      }
    }
    f.push({ at: n, owner: "draft", look: "orig", slug: true, copies: copies.map((c) => [...c]), hl: o.hl.slug, say: o.say.slug });
    if (o.copy) copies.push(["za arhivu", "page"]);
    f.push({ at: n + 1, owner: o.copy ? "draft" : "page", slug: true, text: o.copy ? `kopija ${copies.length}` : "original", copies: copies.map((c) => [...c]), hl: o.hl.keep, say: o.say.keep });
    f.push({ at: n + 2, owner: o.copy ? "nema" : "page", slug: true, text: o.copy ? `kopija ${copies.length}` : "original", copies: copies.map((c) => [...c]), hl: ["Ok(Page { slug, text })"], note: [outcome(input, copies.length), o.copy ? "compare" : "found"], answer: outcome(input, copies.length), say: o.say.end(copies.length) });
    return f;
  };

  // ---------- 1. imena bez pravila ----------
  const vague = {
    id: "imena", tab: "1. Bez pravila", name: "text() i slug()", file: "vague", title: "Lepo ime koje prećuti kopiju", height: H,
    lead: "Metode se zovu po onome što daju: <code>text()</code> i <code>slug()</code>. Obe vraćaju nov <code>String</code>. Na mestu poziva se to ne vidi, pa se <code>text()</code> koristi kao da je polje.",
    pro: "Kratka imena, i ishod je ispravan", con: "Skupo i besplatno izgledaju isto, pa kopija završi u petlji",
    article: [
      ["Zašto je ovako nastalo", `
        <p>Prvi kome je tekst zatrebao hteo je da ga zadrži, pa <code>text()</code> vraća <code>String</code>. Njemu je to odgovaralo. Metoda je ostala, a sledeći ju je našao po imenu i pozvao u petlji. Niko nije napisao ništa besmisleno.</p>`],
      ["Zašto se ne vidi na pregledu", `
        <p><code>draft.text().contains(word)</code> se čita kao „da li tekst sadrži reč“. Da na tom mestu piše <code>draft.text.clone().contains(word)</code>, neko bi se pobunio. Kopija je ista, samo je sakrivena iza imena.</p>
        <p>Uz to je ime protiv običaja. U std metode bez prefiksa kao <code>path.parent()</code> ili <code>error.kind()</code> čitaju nešto što već postoji, pa se isto očekuje i od <code>text()</code>.</p>`],
      ["Šta tačno košta", `
        <p>Jedna kopija po pregledanoj reči, i još jedna za arhivu. Za tri reči i kratak oglas to nije ništa. Za tekst od deset megabajta i pedeset reči, to je pola gigabajta prepisivanja za posao koji samo gleda. Broj zahteva za memoriju proverava test <code>page_example</code>.</p>`],
      ["Kada kratko ime sme da ostane", `
        <p>Kad je metoda zaista samo pogled: <code>fn text(&amp;self) -&gt; &amp;str</code>. Uputstvo za Rust biblioteke za obično čitanje polja i preporučuje ime bez prefiksa, a <code>get_</code> ne traži. Pravilo o prefiksima je za <b>pretvaranja</b>, gde se iz jednog tipa dobija drugi.</p>`],
    ],
    frames: (input) => flow(input, {
      copy: true,
      hl: { start: ["pub fn text(&self) -> String {", "pub fn publish(draft: Draft, banned: &[&str]) -> Result<Page, String> {"], look: ["if draft.text().contains(word) {", "self.text.clone()"], slug: ["let slug = draft.slug();"], keep: ["let text = draft.text();"] },
      say: {
        start: `${code("publish")} dobija nacrt. Iz potpisa se vidi da ${code("text()")} vraća ${code("String")}, ali potpis je na drugom mestu, a ovde se vidi samo ime.`,
        look: (i, w) => (i ? `Za ${code(w)} opet nova kopija, istog teksta. Prethodna je već oslobođena.` : `Traži se ${code(w)}. Poziv ${code("draft.text()")} prvo prepiše ceo tekst, pa se kopija pogleda i odmah odbaci.`),
        slug: `${code("slug()")} pravi nov tekst, i tu drugog načina nema. Ali ime ni ovde ne kaže da se nešto pravi, pa bi i ovo lako završilo u petlji.`,
        keep: `Arhiva dobija kopiju, a original i dalje drži nacrt, koji više nikome ne treba.`,
        end: (n) => `Nacrt nestaje, a sa njim i original. Oglas je ispravan, ali je ceo tekst usput prepisan. Kopija: ${code(n)}, a potrebna nije bila nijedna.`,
      },
    }),
    draw: board,
  };

  // ---------- 2. trait-ovi ----------
  const traits = {
    id: "traitovi", tab: "2. Trait-ovi", name: "AsRef i From", file: "by_traits", title: "Bez kopije, ali poziv ne kaže šta dobijaš", height: H,
    lead: "Std već ima trait-ove za pretvaranje: <code>AsRef</code> daje pogled, a <code>From</code> novu vrednost. Nacrt ih ima umesto sopstvenih metoda.",
    pro: "Nijedna kopija, i nacrt može svuda gde se traži impl AsRef<str> ili Into<String>", con: "as_ref() i into() ne kažu u šta pretvaraju, i zavise od toga šta prevodilac ume da pogodi",
    article: [
      ["Šta je dobro", `
        <p>Pogled je pogled, predaja je predaja, i to piše u potpisima trait-ova: <code>as_ref(&amp;self)</code> vraća pozajmicu, a <code>from(draft: Draft)</code> uzima vlasništvo. Funkcija sa <code>impl AsRef&lt;str&gt;</code> prima i nacrt i običan tekst.</p>`],
      ["Šta poziv ne kaže", `
        <p><code>let text = draft.into();</code> se prevodi samo zato što polje <code>Page::text</code> niže određuje tip. Čitalac mora da ode dotle da bi saznao u šta se nacrt pretvorio. A <code>into()</code> ne kaže ni cenu: <code>From</code> sme da radi bilo šta.</p>`],
      ["Jedan znak razlike", `
        <p>Ako neko doda i <code>impl From&lt;&amp;Draft&gt; for String</code>, tada <code>String::from(draft)</code> predaje tekst, a <code>String::from(&amp;draft)</code> ga kopira. Isti red, a razlika je <code>&amp;</code>. Test <code>one_ampersand_apart</code> broji zahteve za memoriju: nula i jedan.</p>`],
      ["Novi impl pokvari stari poziv", `
        <p><code>draft.as_ref().contains(word)</code> radi dok postoji samo <code>AsRef&lt;str&gt;</code>. Kad se doda <code>AsRef&lt;[u8]&gt;</code>, prevodilac više ne zna koji se traži: E0282, <i>type annotations needed</i>. Dodavanje mogućnosti tako pokvari tuđi kod koji sa bajtovima nema ništa.</p>`],
      ["Adresa nema svoje mesto", `
        <p><code>From&lt;&amp;Draft&gt; for String</code> bi za adresu bilo pogrešno, jer čitalac od njega očekuje tekst. Zato postoji tip <code>Slug</code>. Kad takav tip i inače ima smisla, to je dobitak, kao na strani <a href="../newtype/index.html">Newtype instead of primitive</a>. Ovde je uveden samo da bi trait imao cilj.</p>`],
    ],
    frames: (input) => flow(input, {
      copy: false,
      hl: { start: ["impl AsRef<str> for Draft {", "impl From<&Draft> for Slug {", "impl From<Draft> for String {"], look: ["if draft.as_ref().contains(word) {"], slug: ["let Slug(slug) = Slug::from(&draft);"], keep: ["let text = draft.into();", "fn from(draft: Draft) -> String {"] },
      say: {
        start: `Tri pretvaranja, tri ${code("impl")}-a. Nacrt nema nijednu svoju metodu osim ${code("new")}.`,
        look: (i, w) => (i ? `Za ${code(w)} isti pogled. Tekst se čita na mestu gde već stoji.` : `Traži se ${code(w)}. ${code("as_ref()")} daje pogled, bez kopije. Na šta je pogled, prevodilac zaključi, jer postoji samo jedan ${code("AsRef")}.`),
        slug: `Za adresu treba poseban tip, ${code("Slug")}, jer ${code("From")} kaže samo „iz čega u šta“. Znak ${code("&")} čuva nacrt.`,
        keep: `${code("into()")} preda tekst arhivi. U ovom redu ne piše ni šta je nastalo, ni da se nije kopiralo; to se vidi tek iz polja ${code("Page")} i iz ${code("impl")}-a.`,
        end: () => `Nijedna kopija, i vlasnik istog teksta je sada oglas. Mašini je ovde sve jasno, a čitaocu poziva nije.`,
      },
    }),
    draw: board,
  };

  // ---------- 3. prefiksi ----------
  const prefix = {
    id: "prefiksi", tab: "3. Prefiksi", name: "as_, to_, into_", file: "by_prefix", title: "Cena i vlasnik su u imenu", height: H, best: true,
    lead: "Iste tri radnje kao obične metode, sa prefiksima koje koristi i std: <code>as_str</code> gleda, <code>to_slug</code> pravi novo, <code>into_string</code> predaje.",
    pro: "Na mestu poziva se vidi šta se dobija, da li se kopira i da li nacrt ostaje", con: "Prefiks je dogovor: prevodilac ga ne proverava, a clippy samo delimično",
    article: [
      ["Pravilo", `
        <p>Iz uputstva za Rust biblioteke, stavka <a href="https://rust-lang.github.io/api-guidelines/naming.html#ad-hoc-conversions-follow-as_-to_-into_-conventions-c-conv" target="_blank" rel="noopener">C-CONV</a>:</p>
        <table><thead><tr><th>prefiks</th><th>cena</th><th>vlasništvo</th></tr></thead><tbody>
        <tr><td><code>as_</code></td><td>besplatno</td><td>iz pozajmice u pozajmicu</td></tr>
        <tr><td><code>to_</code></td><td>skupo</td><td>original ostaje, a rezultat je obično nov</td></tr>
        <tr><td><code>into_</code></td><td>zavisi</td><td>original se troši</td></tr></tbody></table>`],
      ["Zašto se kopija sada vidi", `
        <p>Ko u petlji napiše <code>to_</code>, sam vidi da nešto pravi iznova. Ko na kraju funkcije traži tekst koji mu treba zauvek, traži <code>into_</code>. A <code>as_</code> sme bilo gde. Odluka se donosi dok se piše poziv, a ne posle merenja.</p>`],
      ["Zašto into_string ne kopira", `
        <p><code>self</code> je uzet u vlasništvo, pa polje sme da se iznese. <code>String</code> je na stack-u adresa, dužina i kapacitet; premeste se ta tri broja, a slova na heap-u ostaju gde jesu. Test <code>what_each_prefix_costs</code> poredi adresu pre i posle, i broji zahteve za memoriju: nula.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled.</b> <code>into_string</code> mora da bude poslednji. Ako se <code>to_slug</code> pozove posle njega, to je E0382. Greška je korisna: kaže da nacrta više nema.</li>
        <li><b>into_ ne znači besplatno.</b> <code>BufWriter::into_inner</code> prvo upiše ono što je čekalo, i može da ne uspe. <code>Vec::into_boxed_slice</code> se preseli ako ima viška mesta. Obećano je samo da se original troši.</li>
        <li><b>Tip sa <code>Drop</code>.</b> Iz njega polje ne može da se iznese (E0509), pa <code>into_</code> koristi <code>mem::take</code>. Vidi <a href="../take_replace/index.html">Take and replace instead of clone</a>.</li>
        <li><b>Prefiks koji laže.</b> <code>as_text(&amp;self) -&gt; String</code> je gore od <code>text()</code>, jer čitalac tada ima razlog da veruje. Šta od toga clippy uhvati, pokazuje figura u tabu Dublje.</li></ul>`],
      ["Mali tipovi", `
        <p>Za tip koji je <code>Copy</code>, <code>to_</code> uzima <code>self</code>, a original ipak ostaje: <code>angle.to_radians()</code>. Pravilo je isto, samo je kod malih vrednosti kopija besplatna.</p>`],
    ],
    frames: (input) => flow(input, {
      copy: false,
      hl: { start: ["pub fn as_str(&self) -> &str {", "pub fn to_slug(&self) -> String {", "pub fn into_string(self) -> String {"], look: ["if draft.as_str().contains(word) {"], slug: ["let slug = draft.to_slug();"], keep: ["let text = draft.into_string();"] },
      say: {
        start: `Tri metode, a prefiks svake kaže isto što i njen potpis: ${code("&self → &str")}, ${code("&self → String")}, ${code("self → String")}.`,
        look: (i, w) => (i ? `Za ${code(w)} opet ${code("as_")}. U petlji sme da stoji koliko god reči bilo.` : `Traži se ${code(w)}. Prefiks ${code("as_")} obećava pogled, i to se vidi i bez odlaska do potpisa.`),
        slug: `${code("to_")} kaže da nastaje nova vrednost, a da nacrt ostaje. Zato je ovaj poziv izvan petlje, i zato ide <b>pre</b> sledećeg.`,
        keep: `${code("into_")} kaže da se nacrt troši. Tekst menja vlasnika, a slova ostaju na istoj adresi.`,
        end: () => `Ishod je isti kao sa trait-ovima, bez ijedne kopije. Razlika je u tome što se cena svakog koraka čita iz samog koda funkcije ${code("publish")}.`,
      },
    }),
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: prefiksi as_, to_ i into_",
    verdict: () => `<p>Prvo rešenje kopira jer ime ne kaže da kopira. Drugo i treće rade isto, bez kopije. Prefiksi su izabrani zato što se iz poziva vidi i <b>šta</b> se dobija i <b>koliko</b> košta, dok se kod <code>as_ref()</code> i <code>into()</code> ne vidi u šta se pretvara, a kod <code>into()</code> ni koliko košta.</p>
      <ul><li><b>Gde izabrano gubi:</b> u opštem kodu. Funkcija sa <code>impl Into&lt;String&gt;</code> ne ume da pozove <code>into_string</code>. Zato mnogi tipovi imaju oboje: metodu za ljude, i <code>From</code> u kome se ona pozove.</li>
      <li><b>Gde još:</b> prefiks je samo dogovor. Ako se telo metode promeni, a ime ostane, prevodilac ćuti.</li>
      <li><b>Brzina nije merena.</b> Test broji zahteve za memoriju: za tri reči prvo rešenje ih ima četiri više od druga dva.</li></ul>`,
    article: [
      ["Šta se vidi na mestu poziva", `
        <table><thead><tr><th>pitanje</th><th>text(), slug()</th><th>as_ref(), into()</th><th>as_, to_, into_</th></tr></thead><tbody>
        <tr><td>šta se dobija</td><td>da</td><td><b>ne</b></td><td>da</td></tr>
        <tr><td>da li se pravi novo</td><td><b>ne</b></td><td>samo za <code>as_ref</code></td><td>da</td></tr>
        <tr><td>da li nacrt ostaje</td><td><b>ne</b></td><td>da</td><td>da</td></tr>
        <tr><td>radi u opštim funkcijama</td><td>ne</td><td>da</td><td>ne</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>bez pravila</th><th>trait-ovi</th><th>prefiksi</th></tr></thead><tbody>
        <tr><td>pedeset zabranjenih reči</td><td>pedeset i jedna kopija</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>nacrt da ostane i posle objave</td><td>već radi, jer se sve kopira</td><td>kopija mora da se napiše</td><td><code>as_str().to_string()</code>, i vidi se da košta</td></tr>
        <tr><td>tekst i kao bajtovi</td><td><code>bytes()</code>, opet ne kaže kako</td><td>drugi <code>AsRef</code> pokvari stare pozive</td><td><code>as_bytes</code></td></tr>
        <tr><td>tekst da se menja na mestu</td><td>nema gde</td><td><code>AsMut</code></td><td><code>as_mut_…</code>, pa <code>&amp;mut self</code></td></tr>
        <tr><td>nacrt kao argument opšte funkcije</td><td>ne može</td><td>radi</td><td>dodaje se <code>From</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><code>as_bytes</code>, <code>as_str</code>, <code>as_slice</code>: pogledi.</li>
        <li><code>to_lowercase</code>, <code>to_vec</code>, <code>to_owned</code>: nove vrednosti.</li>
        <li><code>into_bytes</code>, <code>into_boxed_str</code>, <code>into_iter</code>: troše original.</li>
        <li><code>Path::to_str</code> vraća pogled, a ipak je <code>to_</code>, jer mora da proveri ceo tekst. Prefiks dakle prati <b>cenu</b>, a ne samo tip rezultata.</li>
        <li><code>into_inner</code>: ime za tip koji obavija tačno jednu vrednost, recimo <code>Mutex</code>, <code>Cell</code> i <code>BufWriter</code>.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>Deref</code> na <code>str</code>.</b> Nacrt bi dobio sve metode teksta i nijedna od ove tri ne bi trebala za čitanje. Kada to vredi, a kada ne: <a href="../deref_polymorphism/index.html">Composition instead of Deref inheritance</a>.</li>
        <li><b>Javno polje.</b> <code>draft.text</code> je najjasnije od svega, ako nacrt nema šta da čuva. Vidi <a href="../private_fields/index.html">Private fields for invariants</a>.</li>
        <li><b><code>TryFrom</code> i <code>parse</code>.</b> Za pretvaranja koja mogu da ne uspeju: <a href="../try_from_conversion/index.html">TryFrom instead of as</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const STD = [["as_bytes", "&self", "pogled na iste bajtove", "ništa"], ["to_lowercase", "&self", "nov String", "prolaz i nova memorija"], ["into_bytes", "self", "isti bajtovi, drugi tip", "ništa"], ["into_inner", "self", "ono što je BufWriter čuvao", "prvo upiše zaostalo"], ["to_radians", "self (Copy)", "nov broj, a stari ostaje", "jedno množenje"]];
  const promise = {
    label: "Šta prefiks obećava", height: 306,
    frames: () => [
      { n: 1, say: "<code>\"Popust\".as_bytes()</code>: isti bajtovi, gledani kao niz. Ne traži se memorija, i adresa je ista." },
      { n: 2, say: "<code>to_lowercase()</code>: original ostaje kakav je bio, a rezultat je nov tekst sa svojom memorijom." },
      { n: 3, say: "<code>into_bytes()</code>: od <code>String</code>-a nastane <code>Vec&lt;u8&gt;</code> na <b>istoj</b> adresi. Besplatno je, ali teksta više nema." },
      { n: 4, say: "<code>BufWriter::into_inner()</code>: i on troši original, ali pre toga upiše sve što je čekalo, pa može i da ne uspe. <code>into_</code> obećava ko je vlasnik, a cenu ne." },
      { n: 5, say: "<code>to_radians()</code>: uzima <code>self</code>, a ipak je <code>to_</code>. Broj je <code>Copy</code>, pa pozivaocu ostane i stari. Sve iz ove tabele proverava test <code>standard_library_examples</code>." },
    ],
    draw(f) {
      const X = [16, 176, 316, 546], W = [152, 132, 222, 198], m = ["metoda", "uzima", "daje", "cena"].map((t, i) => label(`h${i}`, X[i], 26, t));
      STD.forEach((r, i) => r.forEach((t, k) => m.push(mark.cell(`c${i}_${k}`, X[k], 36 + i * 52, W[k], 42, i < f.n ? t : "", { size: k ? 12 : 14, state: i >= f.n ? "ghost" : i === f.n - 1 ? "active" : "seen" }))));
      return m;
    },
  };
  const LIES = [["fn into_text(&self) -> String", "upozori", "into_ obično uzima self"], ["fn to_text(self) -> String", "upozori", "to_ obično uzima &self"], ["fn as_text(&self) -> String", "ćuti", "as_ koji kopira nije uhvaćen"], ["pub fn into_text(&self) -> String", "ćuti", "javno ime se ne prijavljuje"]];
  const liar = {
    label: "Šta clippy uhvati, a šta ne", height: 292,
    frames: () => [
      { n: 0, say: "Četiri metode čije ime ne odgovara telu. Clippy ima proveru <code>wrong_self_convention</code>, uključenu bez podešavanja. Pustimo je na sve četiri." },
      { n: 1, say: "<code>into_text(&amp;self)</code> ne može da preda ono što samo gleda, pa sigurno kopira. Clippy upozorava." },
      { n: 2, say: "<code>to_text(self)</code> obećava da original ostaje, a potroši ga. Clippy upozorava." },
      { n: 3, say: "<code>as_text(&amp;self) -&gt; String</code> kopira, a obećava pogled. Clippy <b>ćuti</b>: poredi prefiks sa onim što metoda uzima, a rezultat ne gleda. Ovo mora da vidi čovek." },
      { n: 4, say: "Ista greška kao prva, ali je i tip i metoda <code>pub</code>. Clippy podrazumevano ćuti i ovde, jer bi promena javnog imena pokvarila tuđi kod. Uz <code>avoid-breaking-exported-api = false</code> u <code>clippy.toml</code> upozori i na nju." },
    ],
    draw(f) {
      const m = [label("h0", 16, 26, "potpis"), label("h1", 340, 26, "clippy"), label("h2", 454, 26, "zašto")];
      LIES.forEach((r, i) => {
        const y = 36 + i * 62, known = i < f.n, state = !known ? "idle" : r[1] === "upozori" ? "found" : "compare";
        m.push(mark.cell(`a${i}`, 16, y, 312, 48, r[0], { size: 14, state: i === f.n - 1 ? "active" : "seen" }), mark.cell(`b${i}`, 340, y, 102, 48, known ? r[1] : "?", { size: 14, state }), mark.cell(`c${i}`, 454, y, 290, 48, known ? r[2] : "", { size: 13, state: known ? "seen" : "ghost" }));
      });
      return m;
    },
  };

  LC.start({
    title: "as_, to_ and into_ conversions", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Prefiks metode kaže šta se dobija i šta košta: as_ je pogled, to_ pravi novo, a into_ predaje original bez kopije.",
    input: {
      fields: [{ id: "text", label: "oglas", size: 30 }, { id: "banned", label: "zabranjeno", size: 30 }],
      presets: [
        { label: "Tri reči, sve čisto", values: { text: "Jesenji popust 20 posto", banned: "besplatno, hitno, odmah" } },
        { label: "Zabranjena reč na kraju", values: { text: "Popust samo danas", banned: "hitno, odmah, danas" } },
        { label: "Bez zabranjenih reči", values: { text: "Stan na prodaju", banned: "" } },
        { label: "Odmah odbijeno", values: { text: "Hitna prodaja bicikla", banned: "prodaja, hitno" } },
        { label: "Četiri reči", values: { text: "Šljive i višnje", banned: "med, sir, vino, hleb" } },
      ],
      parse({ text, banned }) {
        const t = text.trim().replace(/\s+/g, " ");
        if (!t || t.length > 40) throw new Error("Oglas ima od 1 do 40 znakova.");
        if (!/^[A-Za-zČĆŠŽĐčćšžđ0-9 ,.!-]+$/.test(t)) throw new Error("U oglasu mogu da budu slova, cifre, razmak i obični znaci.");
        const list = banned.split(",").map((w) => w.trim()).filter(Boolean);
        if (list.length > 4) throw new Error("Za prikaz najviše četiri zabranjene reči.");
        const long = list.find((w) => w.length > 11);
        if (long) throw new Error(`„${long}“ je predugačko za prikaz; najviše 11 znakova.`);
        return { text: t, banned: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], W = ["Popust", "stan", "bicikl", "Šljive", "danas", "hitno", "20", "med"];
        return { text: Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => pick(W)).join(" "), banned: Array.from({ length: Math.floor(rnd() * 5) }, () => pick(["danas", "hitno", "med", "sir", "odmah", "stan"])) };
      },
      // Bez pravila: kopija po pregledanoj reči, i još jedna ako se stigne do arhive.
      valid({ text, banned }, answer, { id }) {
        let seen = 0, bad = null;
        for (const w of banned) { seen++; if (text.split(w).length > 1) { bad = w; break; } }
        const copies = id === "imena" ? seen + (bad === null ? 1 : 0) : 0;
        return answer === `${bad === null ? "objavljeno" : `odbijeno zbog „${bad}“`}, kopija: ${copies}`;
      },
    },
    scenes: [task, vague, traits, prefix],
    compare,
    deep: {
      title: "as_, to_ and into_ conversions, dublje",
      figures: { "Struktura": promise, "Kako se implementira": liar },
      article: [
        ["Problem", `
          <p>Potpis metode je tačan, ali ga na mestu poziva niko ne vidi. Tamo stoji samo ime. Kad ime ne kaže da se tekst prepisuje, prepisivanje se pojavi svuda gde je zgodno, a kad ne kaže da se original troši, to se sazna iz greške.</p>`],
        ["Rešenje", `
          <p>Dogovor od tri prefiksa, isti u celoj standardnoj biblioteci. Ko ga jednom nauči, čita cenu i u tuđem kodu. Ko piše tip, dobija i proveru za sebe: ako metoda ne odgovara nijednom od tri, verovatno radi dve stvari.</p>`],
        ["Analogija", `
          <p>Knjiga u biblioteci. Možeš da je <b>pogledaš</b> u čitaonici, možeš da <b>fotokopiraš</b> stranice, ili da je <b>odneseš</b>. U sva tri slučaja „uzeo si knjigu“, ali samo jedno košta papir, a samo posle jednog polica ostane prazna. Dobro je da se to zna pre nego što se kaže „uzmi“.</p>`],
        ["Struktura", `
          <p>Prefiks govori dve stvari: ko je posle vlasnik i da li se nešto radi. Primeri iz std pokazuju i gde je granica tog obećanja:</p>`],
        ["Kad se primenjuje", `
          <ul><li>Metoda iz jednog tipa daje drugi, a oba predstavljaju isti sadržaj.</li>
          <li>Tip obavija drugi tip i neko će hteti da dođe do onog unutra.</li>
          <li><b>Ne:</b> za obično čitanje polja. Tu ide <code>name()</code>, bez prefiksa.</li>
          <li><b>Ne:</b> za račun. <code>total()</code> i <code>distance_to()</code> nisu pretvaranja.</li>
          <li><b>Ne:</b> za pravljenje iz drugog tipa. Tu su <code>From</code> i <code>from_…</code>, koji ne uzimaju <code>self</code>.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Prvo napiši potpis: šta uzima i šta vraća. Prefiks iz njega skoro uvek sledi sam.</li>
          <li>Ako vraća pozajmicu i ne radi ništa: <code>as_</code>. Ako vraća pozajmicu, a mora da proveri ceo sadržaj: <code>to_</code>.</li>
          <li>Ako uzima <code>self</code> tipa koji nije <code>Copy</code>: <code>into_</code>.</li>
          <li>Za izmenu na mestu <code>mut</code> stoji kao u tipu: <code>as_mut_slice</code>, a ne <code>as_slice_mut</code>.</li>
          <li>Uz <code>into_x</code> dodaj <code>From</code>, ako ga traže opšte funkcije, i u njemu pozovi metodu.</li>
          <li>Kad kasnije menjaš telo, proveri da li prefiks još važi. Clippy pomaže samo donekle:</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>to_</code> u petlji upada u oči i onome ko tip prvi put vidi.</li>
          <li><b>Za:</b> autor ne mora da bira između pogleda i vlasništva umesto pozivaoca; ponudi oba, sa dva imena.</li>
          <li><b>Protiv:</b> tri metode umesto jedne, i svaka se održava.</li>
          <li><b>Protiv:</b> javno ime ostaje. Ako <code>as_x</code> kasnije mora nešto da računa, ili laže ili se menja tuđi kod.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: ista podela sa strane funkcije koja prima. Ko gleda, traži <code>&amp;str</code>; ko čuva, traži vlasništvo.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: kopija koju je napisao pozivalac. Ovde je sakrivena u metodi.</li>
          <li><a href="../cow/index.html"><b>Cow instead of always cloning</b></a>: kad se tek u radu zna da li treba nova vrednost, pa ni <code>as_</code> ni <code>to_</code> nije sasvim tačno.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: tip oko jedne vrednosti, kome ove metode najčešće i trebaju.</li>
          <li><a href="../return_input_on_error/index.html"><b>Return the input on failure</b></a>: šta <code>into_</code> koji može da ne uspe duguje pozivaocu.</li>
          <li><a href="../../memory/moves/index.html"><b>Move, clone and copy</b></a>: zašto premeštanje <code>String</code>-a ne dira slova.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://rust-lang.github.io/api-guidelines/naming.html" target="_blank" rel="noopener">Rust API Guidelines: Naming</a>, <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.into_bytes" target="_blank" rel="noopener">String::into_bytes</a>, <a href="https://doc.rust-lang.org/std/convert/trait.AsRef.html" target="_blank" rel="noopener">AsRef</a>, <a href="https://doc.rust-lang.org/std/convert/trait.From.html" target="_blank" rel="noopener">From</a> i <a href="https://rust-lang.github.io/rust-clippy/stable/index.html#wrong_self_convention" target="_blank" rel="noopener">clippy: wrong_self_convention</a>.</p>`],
      ],
    },
  });
})();
