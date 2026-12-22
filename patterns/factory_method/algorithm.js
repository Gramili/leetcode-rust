// Factory Method (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  // Isti kanali kao u src/*.rs: ime tipa, naziv na računu, cena dela i dužina dela (null: ne deli se).
  const KINDS = { email: { type: "Email", label: "Mejl", price: 1, size: null }, sms: { type: "Sms", label: "SMS", price: 5, size: 160 }, viber: { type: "Viber", label: "Viber", price: 3, size: 1000 } };
  const ORDER = Object.keys(KINDS);
  const ceil = (a, b) => Math.ceil(a / b);
  const parts = (kind, length) => (KINDS[kind].size ? ceil(length, KINDS[kind].size) : 1);
  const total = ({ kind, length, people }) => people * parts(kind, length) * KINDS[kind].price;
  // Prvo rešenje sve osim mejla deli kao SMS.
  const oldParts = (kind, length) => (kind === "email" ? 1 : ceil(length, 160));
  const oldTotal = ({ kind, length, people }) => people * oldParts(kind, length) * KINDS[kind].price;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ista poruka, tri kanala, tri računa", height: 340,
    lead: "Poruka se šalje svim osobama sa spiska, mejlom, SMS-om ili Viberom. Svaki kanal drugačije deli dug tekst i drugačije naplaćuje deo. Posao oko toga je uvek isti: za svaku osobu napravi poruku i saberi cenu.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je kanal, dužina teksta i broj osoba. Izlaz je ukupan iznos u dinarima. Pravila su izmišljena, ali liče na stvarna: mejl košta 1 dinar i ne deli se, SMS košta 5 dinara po delu od 160 znakova, a Viber 3 dinara po delu od 1000 znakova.</p>
        <p>Kod pravog SMS-a delovi duže poruke nose i zaglavlje, pa u njih staje nešto manje teksta. Ovde je to izostavljeno.</p>`],
      ["Šta je isto, a šta različito", `
        <p>Isto je: prođi kroz osobe, za svaku napravi poruku, saberi. Različito je samo <b>šta</b> se u tom jednom koraku napravi. Ako se te dve stvari ne razdvoje, razlika među kanalima se provuče kroz ceo posao.</p>`],
      ["Zašto tri pitanja", `
        <p>Za svaki kanal mora da se zna cena, podela i naziv. Tri kanala puta tri pitanja su 9 odgovora. Nov kanal donosi tri nova, i svih tri mora da se nađe na pravom mestu. Pitanje je da li neko proverava da li su sva tri tu.</p>`],
    ],
    frames(input) {
      const { kind, length, people } = input, K = KINDS[kind], n = parts(kind, length), f = [];
      f.push({ n: 0, say: `Tekst ima ${code(length)} znakova i ide kanalom ${code(kind)}. ${K.size ? `U jedan deo staje ${code(K.size)}.` : "Mejl se ne deli, ma koliko dug bio."}` });
      f.push({ n: 0, cut: true, say: `Delova po osobi: ${code(n)}. Deo košta ${code(K.price)} din, pa jedna osoba košta ${code(n * K.price)} din.` });
      for (let i = 1; i <= people; i++) f.push({ n: i, cut: true, say: i === 1 ? `Za prvu osobu se pravi njena poruka i dodaje cena: ${code(n * K.price)}.` : `${i}. osoba, isti posao: zbir je ${code(i * n * K.price)}.` });
      f.push({ n: people, cut: true, all: true, say: `Isti tekst drugim kanalom košta sasvim drugačije. Petlja je ista, razlikuju se samo odgovori koje daje <b>poruka</b>.` });
      f.push({ n: people, cut: true, all: true, more: true, answer: total(input), say: `Novi kanal donosi novi red, sa odgovorom u svakoj koloni. Ako kolone žive u različitim funkcijama, neko mora da se seti svih. Tražimo da ceo red bude na <b>jednom</b> mestu.` });
      return f;
    },
    draw(f, { kind, length, people }) {
      const K = KINDS[kind], n = parts(kind, length), m = [mark.text("a", 24, 32, `tekst, ${length} znakova`, { cls: "label", size: 14 })];
      const span = Math.max(length, K.size ?? length), k = 700 / Math.max(span, K.size ? n * K.size : span), size = K.size ?? length;
      m.push(mark.cell("text", 24, 46, Math.max(4, length * k), 26, "", { state: f.n || f.cut ? "seen" : "active" }));
      for (let i = 0; i < (f.cut ? n : 1); i++) { const w = Math.max(3, size * k - 3); m.push(mark.cell(`p${i}`, 24 + i * size * k, 82, w, 30, n === 1 || !f.cut ? (w > 250 ? (K.size ? `jedan deo, do ${size} znakova` : "jedan deo, ma koliko dug") : w > 120 ? `do ${size}` : "") : i + 1, { size: 14, state: !f.cut ? "ghost" : f.n ? "seen" : "active" })); }
      if (!f.all) {
        m.push(mark.text("pl", 24, 144, "osobe", { cls: "label", size: 14 }));
        for (let i = 0; i < people; i++) m.push(...box(`o${i}`, { x: 24 + i * 128, y: 158, w: 114, h: 62 }, `${i + 1}. osoba`, { lines: [i < f.n ? `${n * K.price} din` : "čeka"], state: i === f.n - 1 ? "active" : i < f.n ? "seen" : "idle" }));
        if (f.n) m.push(mark.text("sl", 24, 282, "zbir", { size: 15 }), mark.cell("sum", 152, 256, 114, 42, f.n * n * K.price, { size: 18, state: f.n === people ? "found" : "active" }));
        return m;
      }
      ["kanal", "podela", "cena dela", "ukupno"].forEach((t, c) => m.push(mark.text(`h${c}`, [94, 254, 434, 629][c], 144, t, { cls: "label", size: 14, anchor: "middle" })));
      [...ORDER, ...(f.more ? ["nov"] : [])].forEach((x, r) => {
        const q = KINDS[x], y = 156 + r * 44, state = !q ? "compare" : x === kind ? "found" : "idle";
        [[24, 140, q?.label ?? "novi"], [174, 160, q ? `delova: ${parts(x, length)}` : "?"], [344, 180, q ? `${q.price} din` : "?"], [534, 190, q ? total({ kind: x, length, people }) : "?"]].forEach(([x0, w, t], c) => m.push(mark.cell(`t${r}_${c}`, x0, y, w, 36, t, { size: 15, state })));
      });
      return m;
    },
  };

  // ---------- 1. grana na svakom mestu ----------
  const FN = ["price", "parts", "label"], fx = (c) => 150 + c * 200, ROWS = [...ORDER, "_"];
  const ARMS = { price: { email: "1", sms: "5", viber: "3", _: "0" }, parts: { email: "1", _: "length / 160" }, label: { email: "Mejl", sms: "SMS", viber: "Viber", _: "?" } };
  const scattered = {
    id: "grane", tab: "1. Bez obrasca", name: "Grana na svakom mestu", file: "scattered", title: "Svaka funkcija ima svoj match po kanalu", height: 350,
    time: "O(1)", space: "O(1)",
    lead: "Cena, podela i naziv su tri funkcije, svaka sa svojim <code>match</code>. Viber je dodat kasnije, u dve od njih.",
    pro: "Bez ijednog novog tipa; dok su kanala dva, sve staje na jedan ekran", con: "Znanje o jednom kanalu je na tri mesta, a grana „_“ sakrije ono koje je zaboravljeno",
    article: [
      ["Kako je zaboravljeno", `
        <p>Dok su postojali mejl i SMS, <code>parts</code> je bio sasvim tačan: mejl se ne deli, a „sve ostalo“ je bio SMS. Grana <code>_</code> nije bila lenjost, nego kraći zapis istine. Kad je stigao Viber, ta istina je prestala da važi, a red koji je kaže nije se promenio.</p>`],
      ["Zašto se ne vidi odmah", `
        <p>Poruka do 160 znakova je u oba slučaja jedan deo, pa je iznos tačan. Razlika počinje od 161. znaka. Probe se obično rade kratkom porukom „test“.</p>`],
      ["Da li je dovoljno izbaciti granu <code>_</code>", `
        <p>Dok je kanal tekst, ne može: <code>&amp;str</code> ima beskonačno vrednosti i <code>match</code> mora da ima granu za ostatak. Prvi korak ka boljem je da kanal postane <code>enum</code>. Tada prevodilac sam nabroji funkcije koje treba dopuniti. Treće rešenje ide još korak dalje i sve tri spoji u jednu.</p>`],
      ["Složenost", `<p>Račun je jedno množenje. Broj mesta koja znaju za kanal je broj pitanja, i raste sa svakom novom funkcijom.</p>`],
    ],
    frames(input) {
      const { kind, length, people } = input, K = KINDS[kind], got = oldParts(kind, length), want = total(input), sum = oldTotal(input), f = [];
      const miss = kind === "viber";
      f.push({ at: -1, hl: ["pub fn send_all(kind: &str, length: u32, people: u32) -> u32 {"], say: `Tri funkcije, tri spiska kanala. Pogledaj srednju: nema grane za SMS ni za Viber, oba su u ${code("_")}.` });
      f.push({ at: 0, hl: [kind === "email" ? "pub fn price(kind: &str) -> u32 {" : `"${kind}" => ${K.price},`], say: `${code("price")} pita koji je kanal i nalazi svoju granu: ${code(K.price)} din po delu.` });
      f.push({ at: 1, hl: [kind === "email" ? "pub fn parts(kind: &str, length: u32) -> u32 {" : "_ => length.div_ceil(160),"], say: kind === "email" ? `${code("parts")} pita isto još jednom. Mejl ima svoju granu: ${code(1)} deo.` : miss
        ? `${code("parts")} pita isto još jednom, ali Viber ovde nikad nije upisan. Upada u „sve ostalo“ i deli se na 160 znakova: delova ${code(got)}${got === parts(kind, length) ? ", za ovako kratak tekst slučajno tačno" : ` umesto ${code(parts(kind, length))}`}.`
        : `${code("parts")} pita isto još jednom. SMS nema svoju granu, ali je „sve ostalo“ pisano baš za njega: delova ${code(got)}.` });
      f.push({ at: 2, hl: [`"${kind}" => "${K.label}",`], say: `${code("label")} pita treći put i vraća ${code(K.label)}. Na računu piše pravi naziv, pa iznos ne izgleda sumnjivo.` });
      f.push({ at: 3, hl: ["people * parts(kind, length) * price(kind)"], say: `Iznos je ${code(people)} · ${code(got)} · ${code(K.price)} = ${code(sum)}.` });
      f.push({ at: 4, answer: sum, hl: ['"viber" => "Viber",'], say: sum === want
        ? `Ovog puta je tačno. ${miss ? "Poruka duža od 160 znakova bi pokazala propust." : "Propust postoji samo za Viber; probaj primer „Viber, 200 znakova“."}`
        : `Naplaćeno je ${code(sum)}, a treba ${code(want)}. Viber je dodat na dva mesta od tri, i ništa nije javilo da treće postoji.` });
      return f;
    },
    draw(f, input) {
      const { kind, length, people } = input, K = KINDS[kind], got = oldParts(kind, length), sum = oldTotal(input), want = total(input), m = [];
      ROWS.forEach((r, i) => m.push(mark.text(`r${i}`, 24, 119 + i * 44, r === "_" ? "ostalo" : r, { size: 14, cls: r === kind ? "strong" : "" })));
      FN.forEach((fn, c) => {
        const x = fx(c), on = f.at === c, wrong = fn === "parts" && got !== parts(kind, length), hitRow = ARMS[fn][kind] ? kind : "_";
        m.push(mark.cell(`h${c}`, x, 52, 186, 36, `${fn}(kind)`, { size: 14, state: on ? "active" : f.at > c ? "seen" : "idle" }));
        ROWS.forEach((r, i) => { const t = ARMS[fn][r], hit = f.at >= c && r === hitRow, hole = !t && r === "viber" && kind === "viber" && f.at >= c; m.push(mark.cell(`a${c}_${i}`, x, 96 + i * 44, 186, 36, t ?? "nema grane", { size: 14, state: hole ? "compare" : !t ? "ghost" : hit ? (wrong ? "compare" : on ? "active" : "found") : "idle" })); });
        if (on) m.push(token("tok", x + 93, 26, kind, { state: "active" }));
      });
      if (f.at < 0) m.push(token("tok", 60, 26, kind, { state: "idle" }));
      if (f.at >= 3) {
        m.push(mark.text("fm", 24, 316, `${people} os. × delova: ${got} × ${K.price} din`, { size: 15 }), mark.cell("sum", 350, 292, 110, 40, sum, { size: 18, state: f.at === 3 ? "active" : sum === want ? "found" : "compare" }));
        if (f.at === 4) m.push(mark.text("want", 480, 318, sum === want ? "tačno" : `treba ${want}`, { size: 16, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 2. factory method ----------
  const FR = { x: 24, y: 40, w: 330, h: 300 }, step = (i) => ({ x: 44, y: 78 + i * 46, w: 290, h: 38 });
  const CH = { x: 450, y: 62, w: 286, h: 64 }, PR = { x: 450, y: 196, w: 286, h: 84 };
  const STEPS = ["self.message(length)", "message.parts()", "message.price()", "total += parts * price"];
  const method = {
    id: "metoda", tab: "2. Factory Method", name: "Metoda koju kanal piše", file: "factory_method", title: "Posao je gotov, a jedan korak je ostavljen otvoren", height: 356,
    time: "O(p)", space: "O(1)",
    lead: "<code>send_all</code> je napisan jednom i radi za svaki kanal. U njemu postoji jedna rupa, <code>message()</code>. Kanal popuni samo nju i vrati poruku koja sama zna svoju podelu i cenu.",
    pro: "Nov kanal je nov tip, bez izmene posla; može da stigne i iz drugog paketa", con: "Dva tipa po kanalu i alokacija po poruci, i kad se kanali razlikuju samo za dva broja",
    article: [
      ["Ideja", `
        <p>Trait <code>Channel</code> ima dve metode sa različitim ulogama. <code>send_all</code> ima telo: to je posao. <code>message</code> nema telo: to je korak koji posao zove, a ne zna šta će dobiti. Upravo ta druga je <b>factory method</b>, metoda čiji je zadatak da napravi objekat, a o vrsti odlučuje onaj ko implementira trait.</p>
        <p>Obrazac se često pomeša sa običnom funkcijom koja ima <code>match</code> i vraća nov objekat. Ovde je <code>match</code> samo u <code>channel_for</code>, koji bira kanal. Factory method je tek ono što <code>send_all</code> zove iznutra.</p>`],
      ["Zašto zaboravljeno pitanje više nije moguće", `
        <p>Sva znanja o Viberu su u jednom tipu koji implementira <code>Message</code>. Ako u njemu nema <code>parts</code>, program se ne prevodi. Ne postoji grana „ostalo“ u koju bi Viber mogao da upadne.</p>
        <p>A <code>send_all</code> ne sadrži ime nijednog kanala, pa ne može ni da bude zastareo kad se pojavi sledeći.</p>`],
      ["Zamke", `
        <ul><li><b>Kanal može da pregazi i posao.</b> <code>send_all</code> je podrazumevana metoda, pa neka implementacija sme da je napiše drugačije. U Rustu nema zabrane tipa „final“. Ako to ne sme, posao se izvuče u slobodnu funkciju <code>fn send_all(channel: &amp;dyn Channel, …)</code>.</li>
        <li><b>Metoda koja uvek vraća isto.</b> Ako se kanali razlikuju samo po vrednostima, a ne po ponašanju, dva tipa po kanalu su previše. Tada gledaj treće rešenje.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Nema nasleđivanja, pa ulogu „klase sa jednim otvorenim korakom“ ima trait sa podrazumevanom metodom. <code>Box&lt;dyn Message&gt;</code> je potreban jer svaki kanal vraća drugi tip. Drugi oblik je pridruženi tip, <code>type Message: Message;</code>: bez kutije, ali tada <code>dyn Channel</code> mora da navede i tu vrstu, pa više nije „bilo koji kanal“.</p>
        <p><code>Email</code>, <code>Sms</code> i <code>Viber</code> nisu <code>pub</code>. Spolja se vide samo kanali.</p>`],
      ["Složenost", `<p>Za p osoba: p poziva factory method-a i p kratkotrajnih objekata. U memoriji je uvek najviše jedan.</p>`],
    ],
    frames(input) {
      const { kind, length, people } = input, K = KINDS[kind], n = parts(kind, length), one = n * K.price, f = [];
      f.push({ p: 0, step: -1, hl: ["fn send_all(&self, length: u32, people: u32) -> u32 {"], say: `Posao je napisan u trait-u ${code("Channel")}. Prvi korak je rupa: zna se da iz njega izlazi neka ${code("Message")}, a ne zna se koja.` });
      f.push({ p: 0, step: -1, ch: true, hl: [`"${kind}" => Some(Box::new(${K.type}Channel)),`], say: `Naziv ${code(kind)} postaje ${code(`${K.type}Channel`)}. Ovaj tip ima samo jednu svoju metodu, onu koja popunjava rupu.` });
      f.push({ p: 1, step: 0, ch: true, pr: 1, hl: ["let message = self.message(length);", kind === "email" ? "Box::new(Email)" : `Box::new(${K.type} { length })`], say: `1. osoba. Posao zove ${code("self.message()")}, a to je metoda iz ${code(`${K.type}Channel`)}. Ona pravi ${code(K.type)}.` });
      f.push({ p: 1, step: 1, ch: true, pr: 2, hl: ["let parts = message.parts();", K.size ? `self.length.div_ceil(${K.size})` : "impl Message for Email {"], say: `Posao pita poruku na koliko se delova deli. Odgovor je ${code(n)}${K.size ? `, jer deo prima ${code(K.size)} znakova` : ", mejl se ne deli"}.${kind === "viber" && n !== oldParts(kind, length) ? " SMS pravilo ovde nema gde da se umeša." : ""}` });
      f.push({ p: 1, step: 2, ch: true, pr: 3, hl: ["let price = message.price();"], say: `Ista poruka kaže i cenu dela: ${code(K.price)}. Oba odgovora su iz istog tipa, pa ne mogu da se raziđu.` });
      f.push({ p: 1, step: 3, ch: true, pr: 3, sum: one, hl: ["total += parts * price;"], say: `Zbir posle prve osobe je ${code(one)}. Poruka je potrošena i nestaje.` });
      for (let i = 2; i <= people; i++) f.push({ p: i, step: 3, ch: true, pr: 3, sum: i * one, hl: ["for _ in 0..people {"], say: `${i}. osoba: nova poruka, isti koraci, zbir ${code(i * one)}.` });
      f.push({ p: people, step: 4, ch: true, pr: 0, sum: people * one, answer: people * one, hl: ["pub trait Channel {"], say: `Ukupno ${code(people * one)}.${oldTotal(input) !== total(input) ? ` Rasute grane su za isto dale ${code(oldTotal(input))}.` : ""} Nov kanal bi popunio istu rupu, a leva strana slike se ne bi promenila.` });
      return f;
    },
    draw(f, { kind, length, people }) {
      const K = KINDS[kind], n = parts(kind, length), end = f.step === 4, m = [];
      m.push(mark.cell("fr", FR.x, FR.y, FR.w, FR.h, "", { state: end ? "found" : "idle" }), mark.text("ft", FR.x + 20, 64, "Channel::send_all", { size: 15, cls: "strong" }));
      STEPS.forEach((t, i) => m.push(mark.cell(`s${i}`, step(i).x, step(i).y, step(i).w, step(i).h, t, { size: 14, state: i === f.step ? "active" : i === 0 && f.step < 0 ? "ghost" : f.step > i ? "seen" : "idle" })));
      m.push(mark.text("pt", 44, 294, "osoba", { size: 14 }));
      for (let i = 0; i < people; i++) m.push(mark.cell(`o${i}`, 100 + i * 34, 274, 28, 30, i + 1, { size: 14, state: i === f.p - 1 && !end ? "active" : i < f.p ? "seen" : "idle" }));
      if (f.sum != null) m.push(mark.cell("sum", 274, 272, 60, 36, f.sum, { size: 17, state: end ? "found" : "active" }));
      m.push(mark.text("ct", CH.x, 48, "ko popunjava rupu", { cls: "label", size: 14 }));
      m.push(...box("ch", CH, f.ch ? `${K.type}Channel` : "?", { lines: [f.ch ? "message()" : "kanal još nije izabran"], state: !f.ch ? "ghost" : f.step === 0 || (f.step < 0 && f.ch) ? "active" : "seen" }));
      if (f.ch) m.push(...wire("hole", step(0), CH, { state: f.step === 0 ? "active" : "idle" }));
      if (end) m.push(...box("next", PR, "PostChannel", { lines: ["nov kanal", "popunjava istu rupu"], state: "ghost" }), mark.link("nw", 336, 103, PR.x - 3, 232, { arrow: true, state: "ghost" }));
      if (f.pr) {
        m.push(...box("pr", PR, K.type, { lines: [f.pr > 1 ? `parts() = ${n}` : "parts() = ?", f.pr > 2 ? `price() = ${K.price}` : "price() = ?"], state: f.step === 0 ? "active" : "seen" }), mark.text("prt", PR.x, 304, "vidi se samo kao dyn Message", { cls: "label", size: 13 }));
        if (f.step === 0) m.push(...wire("make", CH, PR, { state: "active" }), mark.text("mk", 606, 166, "pravi", { size: 13 }));
        if (f.step === 1 || f.step === 2) m.push(mark.link("ask", 336, step(f.step).y + 19, PR.x - 3, 218 + (f.step - 1) * 34, { arrow: true, state: "active" }));
      }
      return m;
    },
  };

  // ---------- 3. enum ----------
  const ROW3 = [["Email", "(1, 1)"], ["Sms", "(length / 160, 5)"], ["Viber", "(length / 1000, 3)"]], arm = (i) => ({ x: 204, y: 78 + i * 46, w: 290, h: 38 });
  const K3 = { x: 24, y: 120, w: 130, h: 46 }, M3 = { x: 560, y: 104, w: 176, h: 78 };
  const kinds = {
    id: "enum", tab: "3. Enum", name: "Enum", file: "kind", title: "Zatvoren spisak kanala i jedna funkcija koja pravi poruku", height: 340,
    time: "O(1)", space: "O(1)", best: true,
    lead: "Kanala je malo i svi su naši. Onda poruka može da bude običan podatak, a „napravi poruku“ jedan <code>match</code> bez grane „ostalo“.",
    pro: "Sve o kanalu u jednoj grani; zaboravljen kanal je greška pri prevođenju; bez kutija i trait-a", con: "Nov kanal menja ovaj fajl, pa ga niko spolja ne može dodati",
    article: [
      ["Šta je ostalo od obrasca", `
        <p>Glavna misao: pravljenje poruke je izdvojeno u jedan korak, a posao radi sa onim što iz njega izađe. Nestalo je ono što ovde ne donosi ništa: poseban tip po kanalu i poziv preko <code>dyn</code>.</p>`],
      ["Zašto jedna grana, a ne tri metode", `
        <p><code>enum</code> sa metodama <code>price</code>, <code>parts</code> i <code>label</code> već bi bio bezbedan, jer bi prevodilac tražio novu granu u svakoj. Ali znanje o Viberu bi i dalje bilo na tri mesta. Kad jedna grana vrati sve odjednom, kanal se čita u jednom redu i pored njega stoje ostali, za poređenje.</p>`],
      ["Šta tačno hvata prevodilac", `
        <p>Nova varijanta bez grane daje grešku E0004, sa imenom varijante koja nije obrađena. Pogrešan broj u grani, naravno, ne hvata niko osim testa. I <code>parse</code> ostaje rupa: on polazi od teksta, pa ima <code>_ =&gt; None</code>. Posledica zaboravljenog reda u <code>parse</code> je „nepoznat kanal“, što se odmah vidi, a ne pogrešan iznos.</p>`],
      ["Gde prestaje da važi", `
        <p>Kad kanal počne da <i>radi</i>, a ne samo da odgovara: da otvara vezu, pamti neuspela slanja, čeka potvrdu. Tada grane postaju dugačke, sa različitim stanjem u svakoj, i tip po kanalu počinje da se isplati. Isto važi ako kanale dopisuju korisnici tvoje biblioteke.</p>`],
      ["Složenost", `<p>Jedan <code>match</code> i jedno množenje, bez petlje po osobama, jer je poruka ista za sve. Na gomili se ne zauzima ništa.</p>`],
    ],
    frames(input) {
      const { kind, length, people } = input, K = KINDS[kind], n = parts(kind, length), sum = total(input), f = [];
      f.push({ at: 0, hl: [`"${kind}" => Some(Kind::${K.type}),`], say: `Tekst ${code(kind)} se jednom pretvori u ${code(`Kind::${K.type}`)}. Dalje kroz program ne putuje tekst, nego jedna od tri moguće vrednosti.` });
      f.push({ at: 1, hl: [kind === "email" ? "Kind::Email => (1, 1)," : `Kind::${K.type} => (length.div_ceil(${K.size}), ${K.price}),`], say: `Jedan ${code("match")} i jedna grana. U njoj su i podela i cena, pa se ne mogu dopuniti napola.` });
      f.push({ at: 2, hl: ["Message { parts, price }"], say: `Izlazi obična struktura: delova ${code(n)}, po ${code(K.price)} din. Nema kutije ni skrivenog tipa.` });
      f.push({ at: 3, answer: sum, hl: ["people * message.parts * message.price"], say: `Posao je jedan red: ${code(people)} · ${code(n)} · ${code(K.price)} = ${code(sum)}, isto kao sa kanalima.` });
      f.push({ at: 4, answer: sum, hl: ["let (parts, price) = match self {"], say: `Šta biva kad se doda ${code("Kind::Push")}, a grana zaboravi? Program se ne prevodi: greška E0004 navodi baš ${code("Kind::Push")}. U prvom rešenju bi ga tiho progutala grana „_“.` });
      f.push({ at: 5, answer: sum, hl: ["pub enum Kind {"], say: `Granica: kanal iz drugog paketa ne može da se upiše u naš ${code("enum")}. Ako takvi postoje, potreban je ${code("trait Channel")}.` });
      return f;
    },
    draw(f, input) {
      const { kind, length, people } = input, K = KINDS[kind], i0 = ORDER.indexOf(kind), n = parts(kind, length), m = [];
      m.push(mark.cell("fr", 184, 40, 330, 222, "", { state: "idle" }), mark.text("ft", 204, 64, "Kind::message", { size: 15, cls: "strong" }));
      m.push(...box("k", K3, `Kind::${K.type}`, { size: 13, state: f.at === 0 ? "active" : "seen" }));
      ROW3.forEach(([t, v], i) => m.push(mark.cell(`a${i}`, arm(i).x, arm(i).y, arm(i).w, arm(i).h, `${t} => ${v}`, { size: 14, state: i === i0 && f.at ? (f.at === 1 ? "active" : "seen") : "idle" })));
      if (f.at === 1) m.push(mark.link("in", K3.x + K3.w + 2, K3.y + 23, arm(i0).x - 3, arm(i0).y + 19, { arrow: true, state: "active" }));
      if (f.at >= 2) m.push(...box("msg", M3, "Message", { lines: [`parts: ${n}`, `price: ${K.price}`], state: f.at === 2 ? "active" : "seen" }));
      if (f.at === 2) m.push(mark.link("out", arm(i0).x + arm(i0).w + 2, arm(i0).y + 19, M3.x - 3, M3.y + 39, { arrow: true, state: "active" }));
      if (f.at >= 3) m.push(mark.text("fm", 24, 308, `${people} os. × delova: ${n} × ${K.price} din`, { size: 15 }), mark.cell("sum", 350, 284, 110, 40, total(input), { size: 18, state: "found" }));
      if (f.at === 4) m.push(mark.cell("a3", arm(3).x, arm(3).y, arm(3).w, arm(3).h, "Push => ?", { size: 14, state: "compare" }), mark.text("er", 540, 240, "E0004: ne prevodi se", { size: 14, cls: "strong" }));
      if (f.at === 5) m.push(...box("ext", { x: 560, y: 216, w: 176, h: 54 }, "Post", { lines: ["iz drugog paketa"], state: "compare" }), mark.text("no", 736, 308, "nema gde u enum Kind", { size: 14, cls: "strong", anchor: "end" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: enum",
    verdict: () => `<p>Rasute grane otpadaju: Viber se naplati bar dvostruko čim je tekst duži od 160 znakova. Druga dva rešenja su tačna, jer je sve o kanalu na jednom mestu. Ovde se kanali razlikuju za dva broja i svi su deo istog programa, pa <code>enum</code> daje isto jemstvo bez tipova, kutija i posrednih poziva.</p>
      <ul><li><b>Gde izabrano gubi:</b> kanal iz drugog paketa ne može da se doda, a kanal koji ima svoje stanje i svoj tok slanja pretvori granu u stranu koda.</li>
      <li><b>Znak da ti treba Factory Method:</b> imaš gotov posao koji hoćeš da ponudiš i drugima, a jedan njegov korak mora da ostane otvoren, kao <code>BuildHasher</code> u <code>HashMap</code>.</li>
      <li><b>Brzina nije merena.</b> Slanje preko mreže je mnogo skuplje od izbora kanala.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>grana na svakom mestu</th><th>Factory Method</th><th>enum</th></tr></thead><tbody>
        <tr><td>nov kanal</td><td>tri funkcije, bez upozorenja na zaboravljenu</td><td>dva nova tipa i red u <code>channel_for</code></td><td>varijanta, jedna grana i red u <code>parse</code></td></tr>
        <tr><td>kanal iz drugog paketa</td><td>ne može</td><td>može, i ne dira <code>send_all</code></td><td>ne može</td></tr>
        <tr><td>novo pitanje, na primer najveća dužina</td><td>četvrta funkcija sa četvrtim spiskom</td><td>metoda u <code>Message</code> i u svakoj poruci</td><td>polje u <code>Message</code> i broj u svakoj grani</td></tr>
        <tr><td>drugačiji posao, popust preko 100 osoba</td><td><code>send_all</code></td><td><code>send_all</code></td><td><code>send_all</code></td></tr>
        <tr><td>kanal koji otvara vezu i pamti greške</td><td>još grana, sada i sa stanjem</td><td>polja u tipu tog kanala</td><td>grana sa mnogo koda, loš znak</td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>std::hash::BuildHasher</code> ima jednu obaveznu metodu, <code>build_hasher</code>, koja pravi nov <code>Hasher</code>. <code>HashMap</code> je gotov posao sa otvorenim korakom: za svaki ključ traži nov računar heša, a ne zna koji je. Zato mapi može da se podmetne brži ili stabilniji heš, bez izmene mape.</p>
        <p>U <code>lib.rs</code> je test koji broji te pozive: dva <code>insert</code> i jedan <code>get</code> naprave tri hešera. Ovaj primer koristi pridruženi tip, pa nema ni kutije.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Tabela funkcija,</b> <code>[(&amp;str, fn(u32) -&gt; Message)]</code>. Radi isto što i <code>enum</code>, i prima nove redove dok program radi, ali naziv kanala ostaje tekst, pa se greška u kucanju vidi tek pri radu.</li>
        <li><b>Zatvorenje umesto kanala.</b> <code>send_all(|length| …, length, people)</code> je factory method bez ijednog tipa. Dobar je kad je otvoren korak samo jedan i kratak.</li>
        <li><b>Nasleđivanje.</b> Knjiga obrazac opisuje kao metodu koju podklasa menja. U Rustu to mesto ima trait.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { cr: { x: 60, y: 30, w: 230, h: 76 }, pr: { x: 480, y: 30, w: 210, h: 76 }, cc: { x: 60, y: 190, w: 230, h: 58 }, cp: { x: 480, y: 190, w: 210, h: 58 } };
  const structure = {
    label: "Uloge u obrascu Factory Method i veze među njima", height: 276,
    frames: () => [
      { on: ["cr"], w: "", say: "<b>Creator</b> je <code>trait Channel</code>. Ima gotov posao, <code>send_all</code>, i jednu metodu bez tela, <code>message</code>." },
      { on: ["cr", "pr"], w: "use", say: "Posao radi sa <b>Product</b>-om, <code>trait Message</code>. Zna šta sme da ga pita, a ne zna koji je." },
      { on: ["cc", "cr"], w: "ic", say: "<b>ConcreteCreator</b>, ovde <code>ViberChannel</code>, implementira samo <code>message</code>. Posao dobija gotov." },
      { on: ["cc", "cp"], w: "make", say: "U toj metodi nastaje <b>ConcreteProduct</b>. Ovo je jedina strelica „pravi“ na slici." },
      { on: ["cp", "pr"], w: "ip", say: "Pošto i on implementira <code>Message</code>, posao ga prima kao i svaki drugi. Nov kanal dodaje samo donji red." },
    ],
    draw(f) {
      const on = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d = "idle") => (f.w === k ? "active" : d);
      return [
        ...box("cr", S.cr, "trait Channel", { lines: ["send_all() je napisan", "message() je otvoren"], state: on("cr") }), ...box("pr", S.pr, "trait Message", { lines: ["parts()", "price()"], state: on("pr") }),
        ...box("cc", S.cc, "ViberChannel", { lines: ["message()"], state: on("cc") }), ...box("cp", S.cp, "Viber", { lines: ["length: u32"], state: on("cp") }),
        ...wire("use", S.cr, S.pr, { state: w("use") }), mark.text("ut", 385, 58, "koristi", { anchor: "middle", size: 13 }),
        ...wire("ic", S.cc, S.cr, { state: w("ic", "ghost") }), ...wire("ip", S.cp, S.pr, { state: w("ip", "ghost") }), ...wire("make", S.cc, S.cp, { state: w("make") }), mark.text("mt", 385, 208, "pravi", { anchor: "middle", size: 13 }),
      ];
    },
  };
  const J = { x: 24, y: 60, w: 300, h: 170 }, P = (i) => ({ x: 580, y: 57 + i * 60, w: 150, h: 50 });
  const shapes = {
    label: "Četiri načina da se odluči šta se pravi", height: 280,
    frames: () => [
      { k: 1, who: "odlučuje: sam posao", say: "Običan konstruktor. Posao po imenu pominje <code>Sms</code>, pa šalje samo SMS. Ako drugi kanal nikad ne treba, ovo je najbolje." },
      { k: 2, who: "odlučuje: jedna funkcija", say: "Funkcija sa <code>match</code>, kao u trećem rešenju. Posao ne pominje kanale, a spisak je zatvoren u njoj. Često se zove „fabrika“, ali to još nije ovaj obrazac." },
      { k: 3, who: "odlučuje: onaj ko implementira trait", say: "<b>Factory Method</b>. Spisak više ne postoji: rupa je <i>unutar</i> posla, a popunjava je svako za sebe, i iz drugog paketa." },
      { k: 4, who: "odlučuje: prosleđen objekat", say: "<b>Abstract Factory</b>. Rupa je izdvojena u poseban objekat sa više metoda, pa on daje više delova koji idu zajedno: poruku i potvrdu istog kanala." },
    ],
    draw(f) {
      const m = [mark.text("who", 24, 34, f.who, { size: 14, cls: "strong" }), mark.cell("j", J.x, J.y, J.w, J.h, "", { state: "idle" }), mark.text("jt", J.x + 20, 88, "posao: send_all", { size: 14, cls: "strong" })];
      const hole = { x: 44, y: 120, w: 260, h: 44 }, mid = { x: 380, y: 105, w: 150, h: 74 };
      if (f.k === 1) m.push(mark.cell("h", hole.x, hole.y, hole.w, hole.h, "Sms { length }", { size: 14, state: "active" }), ...box("p1", P(1), "Sms", { state: "found" }), mark.link("a", 306, 142, 577, 142, { arrow: true, state: "active" }));
      if (f.k === 2) {
        m.push(mark.cell("h", hole.x, hole.y, hole.w, hole.h, "make(kind, length)", { size: 14, state: "seen" }), ...box("mid", mid, "match kind", { lines: ["tri grane"], state: "active" }), mark.link("a", 306, 142, 377, 142, { arrow: true, state: "active" }));
        ["Email", "Sms", "Viber"].forEach((t, i) => m.push(...box(`p${i}`, P(i), t, { state: i === 2 ? "found" : "idle" }), mark.link(`b${i}`, 532, 142, 577, P(i).y + 25, { arrow: true, state: i === 2 ? "active" : "idle" })));
      }
      if (f.k === 3) m.push(mark.cell("h", hole.x, hole.y, hole.w, hole.h, "self.message(length)", { size: 14, state: "ghost" }), ...box("mid", mid, "ViberChannel", { lines: ["message()"], state: "active" }), ...box("p1", P(1), "Viber", { state: "found" }), mark.link("a", 306, 142, 377, 142, { arrow: true, state: "active" }), mark.link("b1", 532, 142, 577, 142, { arrow: true, state: "active" }), mark.text("more", 455, 208, "ili bilo čiji", { anchor: "middle", size: 13 }));
      if (f.k === 4) {
        m.push(mark.cell("h", hole.x, hole.y, hole.w, hole.h, "kit.message()  kit.receipt()", { size: 13, state: "seen" }), ...box("mid", mid, "ViberKit", { lines: ["message()", "receipt()"], state: "active" }), mark.link("a", 306, 142, 377, 142, { arrow: true, state: "active" }));
        ["Viber", "ViberReceipt"].forEach((t, i) => m.push(...box(`p${i}`, P(i * 2), t, { state: "found" }), mark.link(`b${i}`, 532, 142, 577, P(i * 2).y + 25, { arrow: true, state: "active" })));
      }
      return m;
    },
  };

  LC.start({
    title: "Factory Method", group: "Creational", home: "patterns/index.html", strict: true,
    summary: "Posao je napisan jednom, a korak u kome nastaje objekat ostavljen je da ga svaka implementacija popuni za sebe.",
    input: {
      fields: [{ id: "kind", label: "kanal", size: 8 }, { id: "length", label: "znakova", size: 6 }, { id: "people", label: "osoba", size: 4 }],
      presets: [
        { label: "Viber, 200 znakova", values: { kind: "viber", length: "200", people: "4" } },
        { label: "Viber, kratko", values: { kind: "viber", length: "120", people: "3" } },
        { label: "SMS, 400 znakova", values: { kind: "sms", length: "400", people: "2" } },
        { label: "Mejl, dugačak", values: { kind: "email", length: "1800", people: "3" } },
      ],
      parse({ kind, length, people }) {
        const k = kind.trim().toLowerCase();
        if (!KINDS[k]) throw new Error(`Kanal je ${ORDER.join(", ")}.`);
        if (!/^\d{1,4}$/.test(length.trim()) || Number(length) < 1 || Number(length) > 2000) throw new Error("Dužina je ceo broj od 1 do 2000.");
        if (!/^[1-5]$/.test(people.trim())) throw new Error("Osoba ima od 1 do 5.");
        return { kind: k, length: Number(length), people: Number(people) };
      },
      random: (rnd) => ({ kind: ORDER[Math.floor(rnd() * 3)], length: 1 + Math.floor(rnd() * 2000), people: 1 + Math.floor(rnd() * 5) }),
      // Rasute grane Viber dele kao SMS, na 160 znakova; ostala rešenja po pravilu kanala.
      valid({ kind, length, people }, answer, scene) {
        const size = kind === "sms" || (kind === "viber" && scene.id === "grane") ? 160 : 1000, n = kind === "email" ? 1 : Math.floor((length + size - 1) / size);
        return answer === people * n * { email: 1, sms: 5, viber: 3 }[kind];
      },
    },
    scenes: [task, scattered, method, kinds],
    compare,
    deep: {
      title: "Factory Method, dublje",
      figures: { "Struktura": structure, "Rešenje": shapes },
      article: [
        ["Problem", `
          <p>Postoji dobar, proveren posao sa nekoliko koraka. U sredini mu treba objekat, a koji, zavisi od okolnosti. Dok je mogućnost jedna, ime tipa stoji u samom poslu. Kad ih bude više, posao dobija granu, pa drugu granu kad od istog objekta zatreba još nešto.</p>
          <p>Tako se jedna odluka, „koji kanal“, prepiše onoliko puta koliko ima pitanja. Mesta su međusobno udaljena i ništa ih ne vezuje, osim pamćenja onoga ko ih menja.</p>`],
        ["Rešenje", `
          <p>Umesto da posao bira, neka <b>pita</b>: „napravi mi poruku“. Taj poziv je metoda bez tela. Ko želi da posao radi sa njegovim kanalom, napiše tu jednu metodu, a ostalo dobije gotovo.</p>
          <p>Reč „fabrika“ se koristi za više stvari. Figura ih stavlja jednu pored druge; razlikuju se po tome ko odlučuje šta će nastati.</p>`],
        ["Analogija", `
          <p>Recept za pitu kaže: „umesi testo, razvij, stavi fil, peci 40 minuta“. Za fil ne kaže koji je, nego ostavlja prazan red. Ko pravi pitu sa višnjama popuni taj red i ne prepisuje ostatak. Da je autor za svaki fil dopisivao uputstva kroz ceo recept, jedno bi sigurno zaboravio.</p>`],
        ["Struktura", `
          <ul><li><b>Creator</b>: <code>trait Channel</code>, sa poslom <code>send_all</code> i factory method-om <code>message</code>.</li>
          <li><b>ConcreteCreator</b>: <code>EmailChannel</code>, <code>SmsChannel</code>, <code>ViberChannel</code>.</li>
          <li><b>Product</b>: <code>trait Message</code>, sa pitanjima koja posao postavlja.</li>
          <li><b>ConcreteProduct</b>: <code>Email</code>, <code>Sms</code>, <code>Viber</code>.</li></ul>
          <p><code>channel_for</code> nije deo obrasca. On samo pretvara tekst iz podešavanja u objekat.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Posao je isti i vredan, a otvoren je samo jedan korak u njemu.</li>
          <li>Spisak mogućnosti nije zatvoren: pišu ih korisnici biblioteke.</li>
          <li>Napravljeni objekti imaju svoje ponašanje ili stanje.</li></ul>
          <p>Ne primenjuje se kad je posla malo. Ako je <code>send_all</code> jedan red, deljenje tog reda ne vredi dva tipa po kanalu. Ni kad je spisak zatvoren i kratak: tada <code>enum</code> daje proveru koju trait ne može, da su svi kanali zaista obrađeni.</p>`],
        ["Kako se implementira", `
          <ol><li>Nađi granu koja se ponavlja po istoj vrsti, i ispiši sva pitanja koja te grane postavljaju.</li>
          <li>Ta pitanja su metode proizvoda: <code>trait Message</code>.</li>
          <li>Napiši posao tako da radi samo sa tim trait-om.</li>
          <li>Mesto na kome objekat nastaje pretvori u metodu bez tela, a posao ostavi kao podrazumevanu metodu istog trait-a.</li>
          <li>Za svaku vrstu napiši kreatora i proizvod. Proizvod ostavi privatan.</li>
          <li>U testu dodaj izmišljen kanal, kao <code>Post</code> u <code>lib.rs</code>. Ako zbog njega moraš da menjaš posao, rupa nije na pravom mestu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> <code>send_all</code> ne sadrži ime nijednog kanala, pa novi kanal ne može da ga pokvari.</li>
          <li><b>Za:</b> podela i cena istog kanala su u istom tipu.</li>
          <li><b>Protiv:</b> da bi se saznalo šta radi <code>self.message()</code>, mora da se nađe koji je kanal izabran, možda daleko odatle.</li>
          <li><b>Protiv:</b> otvoren je samo jedan korak. Kad zatreba drugi, trait dobija još jednu metodu i svi kanali se menjaju.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../template_method/index.html"><b>Template Method</b></a> je isti oblik: gotov posao sa otvorenim korakom. Factory Method je slučaj kad taj korak pravi objekat.</li>
          <li><a href="../abstract_factory/index.html"><b>Abstract Factory</b></a> izdvaja pravljenje u poseban objekat i vezuje više delova u porodicu.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> izbegava kreatore: umesto tipa koji pravi, čuva se primerak koji se kopira.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> takođe ostavlja otvoren korak, ali ga dobija kao prosleđen objekat, pa može da se menja dok program radi.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/factory-method" target="_blank" rel="noopener">Factory Method</a>.</p>`],
      ],
    },
  });
})();
