// Exhaustive match instead of wildcard: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const STATES = ["placed", "paid", "shipped", "cancelled", "returned"];
  const MONEY = { paid: true, returned: true };
  const right = (o) => (MONEY[o.state] ? o.amount : 0);
  const sum = (orders, f) => orders.reduce((s, o) => s + f(o), 0);
  const bad = (orders) => orders.filter((o) => !STATES.includes(o.state)).map((o) => o.state);
  const full = (total, rejected) => `vraća se ${total}, odbijeno: ${rejected.join(" ") || "ništa"}`;

  const rowY = (i) => 44 + i * 48;
  /** Levo porudžbine, u sredini grane, desno vraćeni iznos. */
  const board = (f, input, arms) => {
    const m = [label("lo", 16, 30, "porudžbine"), label("la", 300, 30, "grane u match"), label("lr", 640, 30, "vraća se")];
    input.orders.forEach((o, i) => {
      const on = i === f.at, done = i < f.at || (on && f.got != null), res = f.res?.[i];
      m.push(...box(`o${i}`, { x: 16, y: rowY(i), w: 190, h: 38 }, `${o.state} ${o.amount}`, { size: 14, state: on ? "active" : i < f.at ? "seen" : "idle" }));
      if (done && res) m.push(mark.cell(`r${i}`, 640, rowY(i), 100, 38, res.text, { size: 15, state: res.wrong ? "compare" : on ? "found" : "seen" }));
    });
    arms.forEach((a, i) => {
      const on = f.arm === i;
      m.push(...box(`a${i}`, { x: 300, y: rowY(i), w: 312, h: 38 }, a.text, { size: 14, state: a.state ?? (on ? (f.wrong ? "compare" : "active") : "idle") }));
    });
    if (f.arm != null && f.at >= 0 && f.at < input.orders.length) m.push(mark.link("go", 209, rowY(f.at) + 19, 296, rowY(f.arm) + 19, { arrow: true, state: f.wrong ? "compare" : "active" }));
    m.push(mark.text("sum", 16, 312, `zbir: ${f.sum ?? 0}`, { size: 16, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const WHY = { placed: ["kod kupca", "ne postoji još"], paid: ["kod nas", "kod nas"], shipped: ["kod nas", "na putu"], cancelled: ["vraćen", "kod nas"], returned: ["kod nas", "vraćena"] };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko novca se vraća kupcu", height: 320,
    lead: "Prodavnica vraća novac po stanju porudžbine. Pravila su jednostavna dok se ne doda peto stanje.",
    article: [
      ["Šta se tačno traži", `
        <p>Za svaku porudžbinu se zna stanje i iznos. Novac se vraća ako je kod nas, a roba nije kod kupca niti na putu ka njemu: to su <code>paid</code> i <code>returned</code>. Za ostala stanja se ne vraća ništa. Stanje koje ne postoji, kao <code>payed</code>, treba odbiti i prijaviti, a ne računati kao nulu.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Ne račun, nego <b>promena</b>. Program je napisan sa četiri stanja i radio je godinu dana. Onda je uveden povrat robe, pa i stanje <code>returned</code>. Funkcija za novac je jedno od deset mesta koja zavise od stanja. Pitanje je ko će se setiti svih deset.</p>`],
    ],
    frames(input) {
      const { orders } = input, f = [], res = [];
      f.push({ n: 4, say: `Stanja su u početku četiri. Novac se vraća samo kad je ${code("paid")}: platio je, a roba je još kod nas.` });
      f.push({ n: 5, fresh: true, say: `Godinu dana kasnije stiže peto: ${code("returned")}. Kupac je vratio robu, pa mu se vraća i novac.` });
      f.push({ n: 5, ask: true, say: `Sada svako mesto koje gleda stanje mora da dobije odgovor i za ${code("returned")}. Ko će ga naći?` });
      let s = 0;
      orders.forEach((o, i) => {
        const known = STATES.includes(o.state), r = right(o);
        s += r; res.push({ text: known ? String(r) : "odbijeno", wrong: !known });
        f.push({ list: true, at: i, res: [...res], sum: s, hit: STATES.indexOf(o.state), say: known ? `${code(o.state)}: novac je ${WHY[o.state][0]}, roba ${WHY[o.state][1]}. Vraća se ${code(r)}.` : `${code(o.state)} nije nijedno od pet stanja. To je greška u podacima i mora da se vidi.` });
      });
      f.push({ list: true, at: orders.length, res, sum: s, done: true, answer: full(s, bad(orders)), say: `Ispravan odgovor: vraća se ${code(s)}, a odbijenih zapisa ima ${code(bad(orders).length)}.` });
      return f;
    },
    draw(f, input) {
      if (f.list) {
        const m = [label("lo", 16, 30, "porudžbine"), label("lr", 300, 30, "vraća se")];
        input.orders.forEach((o, i) => {
          m.push(...box(`o${i}`, { x: 16, y: rowY(i), w: 190, h: 38 }, `${o.state} ${o.amount}`, { size: 14, state: i === f.at ? "active" : i < f.at ? "seen" : "idle" }));
          if (f.res[i]) m.push(mark.cell(`r${i}`, 300, rowY(i), 110, 38, f.res[i].text, { size: 15, state: f.res[i].wrong ? "compare" : "found" }));
        });
        STATES.forEach((s, i) => m.push(mark.cell(`s${i}`, 540, rowY(i), 200, 38, `${s}: ${MONEY[s] ? "vrati" : "ništa"}`, { size: 14, state: i === f.hit ? "active" : "idle" })));
        m.push(mark.text("sum", 16, 312, `zbir: ${f.sum}`, { size: 16, cls: "strong" }));
        return m;
      }
      const m = [label("h1", 16, 30, "stanje"), label("h2", 230, 30, "novac je"), label("h3", 400, 30, "roba je"), label("h4", 610, 30, "vraća se")];
      STATES.slice(0, f.n).forEach((s, i) => {
        const state = i === 4 ? (f.ask ? "compare" : "active") : MONEY[s] ? "found" : "idle";
        m.push(mark.cell(`s${i}`, 16, rowY(i), 180, 38, s, { size: 15, state }), mark.text(`a${i}`, 230, rowY(i) + 25, WHY[s][0], { size: 15 }), mark.text(`b${i}`, 400, rowY(i) + 25, WHY[s][1], { size: 15 }), mark.cell(`c${i}`, 610, rowY(i), 110, 38, f.ask && i === 4 ? "?" : MONEY[s] ? "iznos" : "0", { size: 15, state }));
      });
      if (f.ask) m.push(mark.text("q", 16, 312, "ko će naći sva mesta koja gledaju stanje?", { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. tekst ----------
  const text = {
    id: "tekst", tab: "1. Tekst", name: "Stanje kao tekst", file: "text", title: "Stanje je običan tekst, pa je sve dozvoljeno", height: 330,
    lead: "Stanje stiže iz baze kao tekst i tako se i koristi. Program zna za <code>returned</code>, ali ne zna da <code>payed</code> ne postoji.",
    pro: "Nema ničeg da se definiše; vrednost iz baze ide pravo u match", con: "Grešku u kucanju niko ne vidi, ni pri prevođenju ni u radu",
    article: [
      ["Zašto je _ ovde obavezan", `
        <p><code>match</code> u Rustu mora da pokrije sve mogućnosti. Tekstova ima beskonačno, pa se ne mogu nabrojati, i bez <code>_</code> program se ne prevodi. Tako pravilo koje treba da čuva ovde ne čuva ništa: grana <code>_</code> je tu zbog tipa, a ne zbog zadatka.</p>`],
      ["Šta se sve može pogrešiti", `
        <ul><li><code>"payed"</code> umesto <code>"paid"</code>, u podacima ili u samom kodu.</li>
        <li><code>"Paid"</code> sa velikim slovom, ili razmak na kraju.</li>
        <li>Novo stanje koje baza šalje, a program za njega nije čuo.</li></ul>
        <p>Svaki od tih slučajeva daje nulu. A nula je i <i>ispravan</i> odgovor za tri stanja, pa se greška ne razlikuje od posla.</p>`],
      ["Kada je tekst u redu", `
        <p>Kad je skup vrednosti zaista otvoren: ime grada, oznaka koju korisnik sam smišlja. Tada program i ne grana po vrednosti, nego je samo čuva i prikazuje.</p>`],
    ],
    frames(input) {
      const { orders } = input, f = [], res = [];
      let s = 0;
      f.push({ at: -1, sum: 0, hl: ["pub fn refund(state: &str, amount: u32) -> u32 {"], say: `Stanje je ${code("&str")}. Dve grane vraćaju novac, a za sve ostalo mora da postoji ${code("_")}.` });
      orders.forEach((o, i) => {
        const r = right(o), known = STATES.includes(o.state), arm = o.state === "paid" ? 0 : o.state === "returned" ? 1 : 2;
        s += r; res.push({ text: String(r), wrong: !known });
        f.push({ at: i, arm, got: r, wrong: !known, res: [...res], sum: s, hl: [['"paid" => amount,', '"returned" => amount,', "_ => 0,"][arm]], say: known ? (r ? `${code(o.state)} ima svoju granu. Vraća se ${code(r)}.` : `${code(o.state)} pada u ${code("_")}. Nula je ovde ispravna.`) : `${code(o.state)} ne postoji, a ipak prolazi kroz ${code("_")} i postaje ${code(0)}. Izgleda isto kao ispravan odgovor.` });
      });
      const n = bad(orders).length;
      f.push({ at: orders.length, res, sum: s, done: true, answer: `vraća se ${s}`, hl: ["pub fn total(orders: &[(&str, u32)]) -> u32 {"], say: n ? `Zbir je ${code(s)}. Pogrešnih zapisa je bilo: ${code(n)}, i niko to ne zna.` : `Zbir je ${code(s)}, i tačan je. Ali samo zato što je svako stanje bilo dobro napisano.` });
      return f;
    },
    draw: (f, input) => board(f, input, [{ text: '"paid" => amount' }, { text: '"returned" => amount' }, { text: "_ => 0" }]),
  };

  // ---------- 2. dzoker ----------
  const wildcard = {
    id: "dzoker", tab: "2. Grana _", name: "Enum sa granom _", file: "wildcard", title: "Stanja su nabrojana, a match ih ne nabraja", height: 330,
    lead: "Stanje je sada enum, pa pogrešan tekst ne može da uđe. Ali <code>match</code> je napisan sa <code>_</code>, pa novo stanje prolazi ćutke.",
    pro: "Pogrešan tekst se odbija na ulazu; funkcija je kratka", con: "Novo stanje dobija odgovor koji mu niko nije dao, a prevodilac ćuti",
    article: [
      ["Kako je nastala greška", `
        <p>Kad je napisano <code>_ =&gt; 0</code>, stanja je bilo četiri i rečenica „za sve ostalo se ne vraća ništa“ bila je tačna. Zatim je neko u enum dodao <code>Returned</code>. Program se preveo iz prve, testovi su prošli, jer stari testovi ne znaju za novo stanje, i kupcima koji su vratili robu novac nije vraćen.</p>
        <p>U toj izmeni niko nije napisao pogrešan red. Pogrešan je bio red star godinu dana, i to tek od danas.</p>`],
      ["Šta _ zaista kaže", `
        <p>Ne kaže „otkazano, poslato i primljeno“. Kaže „sve što danas postoji, i sve što će ikad postojati“. Ponekad je to baš ono što misliš. Ali obično misliš samo prvi deo.</p>`],
      ["Kada je _ u redu", `
        <ul><li>Nad brojevima, tekstom i tuđim enumom označenim sa <code>#[non_exhaustive]</code>, gde drugačije i ne može.</li>
        <li>Kad je pitanje takvo da novo stanje sigurno spada u „ostalo“: „da li je ovo baš <code>Paid</code>?“. Tada je čitljivije <code>matches!(state, State::Paid)</code>.</li></ul>`],
    ],
    frames(input) {
      const { orders } = input, f = [], res = [], rejected = [];
      let s = 0;
      f.push({ at: -1, sum: 0, hl: ["pub enum State {"], say: `Stanje je enum. Funkcija ${code("refund")} je pisana kad su u njemu bila četiri stanja.` });
      f.push({ at: -1, sum: 0, fresh: true, hl: ["Returned,"], say: `Danas je dodato peto, ${code("Returned")}. ${code("refund")} niko nije otvorio, a program se prevodi bez ijedne primedbe.` });
      orders.forEach((o, i) => {
        const known = STATES.includes(o.state), got = o.state === "paid" ? o.amount : 0, wrong = known && got !== right(o);
        s += known ? got : 0;
        if (!known) rejected.push(o.state);
        res.push({ text: known ? String(got) : "odbijeno", wrong });
        f.push({ at: i, fresh: true, arm: !known ? 2 : o.state === "paid" ? 0 : 1, got, wrong, res: [...res], sum: s, hl: [!known ? "rejected.push(text);" : o.state === "paid" ? "State::Paid => amount," : "_ => 0,"], say: !known ? `${code(o.state)} nije nijedno stanje, pa ga ${code("parse")} odbija na ulazu. To je enum već rešio.` : wrong ? `${code("Returned")} upada u ${code("_")} i dobija ${code(0)}. Trebalo je ${code(o.amount)}. Niko nije odlučio da bude nula.` : got ? `${code("Paid")} ima svoju granu: ${code(got)}.` : `${code(o.state)} pada u ${code("_")}. Za ovo stanje je to i bila namera.` });
      });
      const miss = sum(orders, right) - s;
      f.push({ at: orders.length, fresh: true, res, sum: s, done: true, answer: full(s, rejected), hl: ["(sum, rejected)"], say: miss ? `Zbir je ${code(s)}, a trebalo je ${code(s + miss)}. Kupcu duguješ ${code(miss)}, i saznaćeš to od njega.` : `Zbir je ${code(s)}. Tačan je samo zato što među porudžbinama nema vraćene robe.` });
      return f;
    },
    draw(f, input) {
      const m = board(f, input, [{ text: "State::Paid => amount" }, { text: "_ => 0" }, { text: "parse: None, odbijeno" }]);
      if (f.fresh) m.push(...box("new", { x: 300, y: 236, w: 280, h: 52 }, "Returned", { lines: ["dodato danas, ne pominje ga niko"], size: 14, state: "compare" }));
      return m;
    },
  };

  // ---------- 3. potpun ----------
  const exhaustive = {
    id: "potpun", tab: "3. Potpun match", name: "Potpun match", file: "exhaustive", title: "Svako stanje ima odgovor koji je neko dao", height: 330, best: true,
    lead: "Bez <code>_</code> program sa novim stanjem se ne prevodi dok ne odgovoriš za njega. Prevodilac sam nabroji sva mesta.",
    pro: "Zaboravljeno stanje je greška pri prevođenju, sa imenom i brojem reda", con: "Novo stanje traži izmenu na svakom mestu, i tamo gde je odgovor očigledan",
    article: [
      ["Ideja", `
        <p>Prevodilac zna sva stanja. Ako mu se prepusti da proveri da je svako pomenuto, spisak mesta za izmenu ne mora da postoji u nečijoj glavi. Dodaš varijantu, pokreneš <code>cargo check</code> i ideš od greške do greške. Kad ih više nema, završio si.</p>`],
      ["Poruka", `
        <p><code>error[E0004]: non-exhaustive patterns: `+"`State::Returned`"+` not covered</code>, sa fajlom i redom. Primer u <code>lib.rs</code> označen sa <code>compile_fail,E0004</code> pri svakom testiranju potvrđuje da se takav kod zaista ne prevodi.</p>`],
      ["Spajanje grana nije isto što i _", `
        <p><code>State::Placed | State::Shipped | State::Cancelled =&gt; 0</code> daje isti rezultat kao <code>_ =&gt; 0</code>, i isti mašinski posao. Razlika je u tome što su imena napisana: ko god ih je napisao, razmislio je o svakom, a novo se neće tu naći slučajno.</p>`],
      ["Granica ostaje", `
        <p><code>State::parse</code> i dalje ima <code>_ =&gt; None</code>, i tu mu je mesto: spoljni tekst je zaista otvoren. Pravilo je da se neizvesnost reši <b>jednom, na ulazu</b>, a da unutra postoje samo poznata stanja.</p>
        <p>Pazi na drugu stranu: zaboravljeno stanje u <code>parse</code> prevodilac <b>ne</b> vidi, jer tu <code>_</code> postoji. Zato test prolazi kroz svih pet naziva.</p>`],
      ["Zamke", `
        <ul><li><b><code>x =&gt; 0</code> je isto što i <code>_ =&gt; 0</code>.</b> Ime bez <code>State::</code> ne poredi, nego hvata sve. Tako <code>Cancelled =&gt; 0</code>, bez uvezenog imena, progutalo bi i ostala stanja. Prevodilac taj slučaj prepozna i odbije (E0170).</li>
        <li><b><code>if let</code> nema ovu proveru.</b> On uvek ima prećutno „inače ništa“.</li>
        <li><b>Uslov u grani,</b> <code>State::Paid if amount &gt; 0</code>, ne računa se kao pokrivanje tog stanja.</li></ul>`],
    ],
    frames(input) {
      const { orders } = input, f = [], res = [], rejected = [];
      let s = 0;
      f.push({ at: -1, sum: 0, stage: 0, hl: ["Returned,"], say: `U enum se dodaje ${code("Returned")}, a ${code("refund")} za njega još nema granu.` });
      f.push({ at: -1, sum: 0, stage: 1, hl: ["pub fn refund(state: State, amount: u32) -> u32 {"], say: `Program se <b>ne prevodi</b>. Poruka kaže koje stanje nedostaje i u kom redu. Isto javlja i za svako drugo mesto.` });
      f.push({ at: -1, sum: 0, stage: 2, hl: ["State::Paid | State::Returned => amount,"], say: `Sada neko mora da odluči. Novac je kod nas, a roba nije kod kupca: vraća se iznos. Program se opet prevodi.` });
      orders.forEach((o, i) => {
        const known = STATES.includes(o.state), got = right(o);
        s += got;
        if (!known) rejected.push(o.state);
        res.push({ text: known ? String(got) : "odbijeno" });
        f.push({ at: i, stage: 2, arm: !known ? 2 : got || MONEY[o.state] ? 0 : 1, got, res: [...res], sum: s, hl: [!known ? "rejected.push(text);" : MONEY[o.state] ? "State::Paid | State::Returned => amount," : "State::Placed | State::Shipped | State::Cancelled => 0,"], say: !known ? `${code(o.state)} ne prolazi kroz ${code("parse")} i ide na spisak odbijenih.` : MONEY[o.state] ? `${code(o.state)}: vraća se ${code(got)}${o.state === "returned" ? ", jer je o njemu neko morao da odluči" : ""}.` : `${code(o.state)}: ništa, i to piše izričito.` });
      });
      f.push({ at: orders.length, stage: 2, res, sum: s, done: true, answer: full(s, rejected), hl: ["(sum, rejected)"], say: `Vraća se ${code(s)}, odbijenih zapisa: ${code(rejected.length)}. Zaboravljeno stanje nije moglo da stigne dovde.` });
      return f;
    },
    draw(f, input) {
      const m = board(f, input, [{ text: f.stage < 2 ? "Paid => amount" : "Paid | Returned => amount", state: f.stage === 2 && f.at < 0 ? "found" : undefined }, { text: "Placed | Shipped | Cancelled => 0" }, { text: "parse: None, odbijeno" }]);
      if (f.stage === 0) m.push(...box("new", { x: 300, y: 236, w: 280, h: 52 }, "Returned", { lines: ["novo, bez odgovora"], size: 14, state: "active" }));
      if (f.stage === 1) m.push(...box("new", { x: 300, y: 236, w: 280, h: 52 }, "error[E0004]", { lines: ["State::Returned not covered"], size: 14, state: "compare" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: potpun match",
    verdict: () => `<p>Jedino rešenje kod kog zaboravljeno stanje ne može da stigne do kupca. Tekst prećuti grešku u podacima, grana <code>_</code> prećuti grešku u programu, a potpun <code>match</code> ne prećuti nijednu.</p>
      <ul><li><b>Gde izabrano gubi:</b> kod enuma sa pedeset varijanti, kad tebe zanimaju dve. Nabrajanje ostalih 48 nikome ne pomaže, i tada je <code>_</code> ili <code>matches!</code> pošteniji.</li>
      <li><b>I gde još:</b> svaka nova varijanta je posao na svim mestima odjednom. To je cena, ali i svrha.</li>
      <li><b>Brzina nije merena.</b> Poslednja dva rešenja su isti posao napisan drugačije. Poređenje teksta je više posla od poređenja jednog bajta, ali ovde o izboru ne odlučuje brzina.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>tekst</th><th>grana _</th><th>potpun match</th></tr></thead><tbody>
        <tr><td>novo stanje</td><td>radi i bez izmene, možda pogrešno</td><td>radi i bez izmene, možda pogrešno</td><td>ne prevodi se dok se ne odgovori</td></tr>
        <tr><td>preimenovano stanje</td><td>traži se po tekstu</td><td>prevodilac nađe pomenuta mesta</td><td>prevodilac nađe sva mesta</td></tr>
        <tr><td>ukinuto stanje</td><td>mrtve grane ostaju</td><td>prevodilac nađe pomenuta mesta</td><td>prevodilac nađe sva mesta</td></tr>
        <tr><td>pogrešan zapis u bazi</td><td>računa se kao nula</td><td>odbijen na ulazu</td><td>odbijen na ulazu</td></tr>
        <tr><td>stanje nosi podatak, npr. broj pošiljke</td><td>posebna kolona</td><td><code>Shipped(String)</code></td><td><code>Shipped(String)</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p><code>std::cmp::Ordering</code> ima tačno tri vrednosti, i <code>match a.cmp(&amp;b)</code> te tera da odgovoriš i za jednake. Baš taj slučaj se najčešće zaboravi u lancu <code>if a &lt; b … else …</code>.</p>
        <p>Suprotan primer je <code>std::io::ErrorKind</code>: označen je sa <code>#[non_exhaustive]</code>, jer će nove vrste grešaka sigurno stizati, pa svako van biblioteke mora da napiše <code>_</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Metoda <code>is_refundable()</code> na enumu.</b> Isti potpun <code>match</code>, samo preseljen u <code>impl State</code>. Dobro je kad se isto pitanje postavlja na više mesta.</li>
        <li><b>Tip po stanju.</b> <code>Order&lt;Paid&gt;</code> i <code>Order&lt;Shipped&gt;</code>, pa <code>refund</code> i ne postoji za poslato. Stroži oblik, opisan kod obrasca <a href="../../patterns/state/index.html">State</a>.</li>
        <li><b>Zabrana <code>_</code> alatom.</b> Clippy ima <code>wildcard_enum_match_arm</code> u grupi <code>restriction</code>. Uključuje se po želji, obično samo za osetljive module.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const places = {
    label: "Jedan enum, mnogo mesta koja ga gledaju", height: 250,
    frames: () => [
      { say: "Četiri funkcije granaju po stanju. Dve imaju granu <code>_</code>, a dve nabrajaju sve." },
      { add: true, say: "U enum stiže <code>Returned</code>. Od ovog trenutka sve četiri treba ponovo pogledati." },
      { add: true, err: true, say: "Prevodilac javi dve: one bez <code>_</code>. Za njih ne možeš da zaboraviš." },
      { add: true, fixed: true, say: "Te dve su popravljene i program radi. Druge dve i dalje daju stari odgovor za novo stanje, a nijedna poruka ih ne pominje." },
    ],
    draw(f) {
      const E = { x: 290, y: 16, w: 180, h: 56 };
      const m = box("e", E, "enum State", { lines: [f.add ? "5 stanja" : "4 stanja"], state: f.add ? "active" : "idle" });
      [["refund", true], ["can_cancel", true], ["label", false], ["notify", false]].forEach(([t, full], i) => {
        const b = { x: 20 + i * 186, y: 140, w: 162, h: 58 }, hit = full && (f.err || f.fixed), quiet = !full && f.fixed;
        m.push(...box(`b${i}`, b, t, { lines: [full ? "nabraja sve" : "ima _"], state: hit ? (f.err ? "compare" : "found") : quiet ? "compare" : "idle" }), ...wire(`w${i}`, E, b, { state: hit ? "active" : "idle" }));
        if (hit || quiet) m.push(mark.text(`t${i}`, b.x + 81, 224, quiet ? "pogrešno, ćuti" : f.err ? "E0004" : "ispravljeno", { anchor: "middle", size: 14 }));
      });
      return m;
    },
  };
  const border = {
    label: "Nepoznato se rešava jednom, na ulazu", height: 220,
    frames: () => [
      { t: "paid", out: "State::Paid", on: 1, say: "Spolja stiže tekst. <code>parse</code> ga pretvara u stanje, ili ga odbije." },
      { t: "paid", out: "State::Paid", on: 2, say: "Dalje putuje <code>State::Paid</code>. Funkcije unutra više ne proveravaju da li je stanje ispravno, jer drugačije i ne može da bude." },
      { t: "payed", out: "None", on: 1, bad: true, say: "<code>„payed“</code> staje na granici, sa imenom i mestom. To je jedino mesto u programu gde <code>_</code> ima smisla." },
      { t: "returned", out: "State::Returned", on: 2, say: "Novo stanje uđe tek kad ga <code>parse</code> nauči, a tada su sva mesta unutra već morala da daju odgovor za njega." },
    ],
    draw(f) {
      const B = [{ x: 20, y: 70, w: 150, h: 60 }, { x: 300, y: 70, w: 160, h: 60 }, { x: 590, y: 70, w: 150, h: 60 }];
      return [
        ...box("a", B[0], f.t, { lines: ["tekst iz baze"], state: "idle" }), ...box("b", B[1], "State::parse", { lines: ["jedini _"], state: f.bad ? "compare" : f.on === 1 ? "active" : "idle" }), ...box("c", B[2], "refund", { lines: ["bez _"], state: f.on === 2 ? "active" : f.bad ? "ghost" : "idle" }),
        ...wire("ab", B[0], B[1], { state: "active" }), ...wire("bc", B[1], B[2], { state: f.on === 2 ? "active" : f.bad ? "ghost" : "idle" }),
        mark.text("o", f.on === 2 ? 525 : 380, f.on === 2 ? 50 : 170, f.out, { anchor: "middle", size: 16, cls: "strong" }),
      ];
    },
  };

  LC.start({
    title: "Exhaustive match instead of wildcard", group: "Enums and matching", home: "rust_patterns/index.html", strict: true,
    summary: "Match bez grane _ ne da programu da se prevede dok svako novo stanje ne dobije svoj odgovor.",
    input: {
      fields: [{ id: "orders", label: "porudžbine", size: 46 }],
      presets: [
        { label: "Povrat i greška u kucanju", values: { orders: "paid 1200, returned 900, shipped 400, payed 500" } },
        { label: "Samo stara stanja", values: { orders: "paid 300, shipped 150, cancelled 80" } },
        { label: "Svih pet", values: { orders: "placed 10, paid 20, shipped 30, cancelled 40, returned 50" } },
        { label: "Samo povrat", values: { orders: "returned 700, returned 250" } },
        { label: "Nepoznato stanje", values: { orders: "lost 90" } },
      ],
      parse({ orders }) {
        const list = orders.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,10})\s+(\d{1,5})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši stanje i iznos, na primer „paid 1200“.`);
          return { state: hit[1], amount: Number(hit[2]) };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz treba od 1 do 5 porudžbina.");
        return { orders: list };
      },
      random: (rnd) => ({ orders: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => ({ state: [...STATES, "payed"][Math.floor(rnd() * 6)], amount: 1 + Math.floor(rnd() * 2000) })) }),
      // Prva dva rešenja greše na način koji stranica opisuje, pa se od njih to i traži.
      valid({ orders }, answer, scene) {
        const pay = (...names) => orders.reduce((s, o) => s + (names.includes(o.state) ? o.amount : 0), 0);
        const out = orders.filter((o) => !STATES.includes(o.state)).map((o) => o.state).join(" ") || "ništa";
        if (scene.id === "tekst") return answer === `vraća se ${pay("paid", "returned")}`;
        return answer === `vraća se ${scene.id === "dzoker" ? pay("paid") : pay("paid", "returned")}, odbijeno: ${out}`;
      },
    },
    scenes: [task, text, wildcard, exhaustive],
    compare,
    deep: {
      title: "Exhaustive match instead of wildcard, dublje",
      figures: { "Struktura": places, "Rešenje": border },
      article: [
        ["Problem", `
          <p>Skup stanja u živom programu raste. Svako mesto koje grana po stanju tada ima rupu, a „sve ostalo“ tu rupu popuni nasumičnim odgovorom. Takva greška se ne vidi u izmeni koja ju je izazvala, jer je red koji greši star i nije menjan.</p>`],
        ["Rešenje", `
          <p>Dve navike zajedno. Prva: spoljne podatke pretvori u enum na ulazu, pa neizvesnost ostane na jednom mestu. Druga: unutra nabroj sve varijante, pa promena enuma postane spisak mesta koja treba pogledati.</p>`],
        ["Analogija", `
          <p>Obrazac koji mora da se popuni. Ako na dnu piše „ostalo: odbiti“, nova vrsta zahteva biće odbijena i niko neće primetiti. Ako svaka vrsta ima svoje polje, a prazno polje zaustavlja predaju, nova vrsta ne može da prođe dok neko ne odluči šta sa njom.</p>`],
        ["Struktura", `
          <ul><li><b>Enum</b>: zatvoren spisak mogućnosti, na jednom mestu.</li>
          <li><b>Granica</b>: <code>parse</code>, <code>FromStr</code> ili <code>TryFrom</code>, koja odbija nepoznato.</li>
          <li><b>Potpuni match-evi</b>: svuda unutra.</li>
          <li><b>Prevodilac</b>: vodi spisak koji bi inače vodio čovek.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Stanja, vrste poruka, uloge korisnika, vrste plaćanja: sve što je tvoje i što će rasti.</li>
          <li>Svuda gde pogrešan prećutni odgovor košta: novac, dozvole, brisanje.</li></ul>
          <p>Ne insistiraj kad enum nije tvoj, ili kad zaista pitaš za samo jednu varijantu.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi <code>match</code> nad tekstom ili brojem koji u stvari ima nekoliko vrednosti. Napravi enum.</li>
          <li>Pretvaranje iz teksta stavi na ulaz, i vrati <code>Option</code> ili <code>Result</code>.</li>
          <li>U svakom <code>match</code> nad enumom obriši <code>_</code> i pogledaj šta prevodilac javi. Već tu se često nađe zaboravljen slučaj.</li>
          <li>Spoji grane sa istim odgovorom pomoću <code>|</code>, uz komentar zašto je isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> dodavanje i preimenovanje vodi prevodilac.</li>
          <li><b>Za:</b> kod je i dokumentacija: vidi se šta je odlučeno za svako stanje.</li>
          <li><b>Protiv:</b> više redova, i svaka varijanta dira više fajlova.</li>
          <li><b>Protiv:</b> dodavanje varijante u javni enum biblioteke lomi korisnike. Zato postoji <code>#[non_exhaustive]</code>, koji im propisuje <code>_</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../patterns/state/index.html"><b>State</b></a>: ponašanje koje zavisi od stanja, sa istim enumom u osnovi.</li>
          <li><a href="../../patterns/visitor/index.html"><b>Visitor</b></a>: u Rustu je potpun <code>match</code> njegov kraći oblik.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: šta raditi sa onim što <code>parse</code> odbije.</li><li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: ista provera potpunosti, nad dužinom spiska umesto nad varijantama.</li><li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: suprotan savet, kad enum koriste i drugi paketi.</li><li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: odakle enum umesto <code>bool</code> argumenta, i šta se javi kad dobije treću varijantu.</li><li><a href="../enum_not_any/index.html"><b>Enum instead of Any</b></a>: ista tiha rupa bez grane <code>_</code>: <code>downcast_ref</code> za nov tip vrati <code>None</code>.</li><li><a href="../cancellation/index.html"><b>Cooperative cancellation</b></a>: ishod sa granom <code>Partial</code>, koju pozivalac ne može da previdi.</li><li><a href="../expect_lint/index.html"><b>#[expect] instead of #[allow]</b></a>: ista greška kod upozorenja: širok izuzetak prihvati i slučaj koji tada nije postojao.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch06-02-match.html" target="_blank" rel="noopener">The match Control Flow Construct</a>, opis greške <a href="https://doc.rust-lang.org/error_codes/E0004.html" target="_blank" rel="noopener">E0004</a> i atribut <a href="https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute" target="_blank" rel="noopener">non_exhaustive</a>.</p>`],
      ],
    },
  });
})();
