// Builder (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  // Podešavanja iz unosa: naziv, polje u Rustu i podrazumevana vrednost (ista kao u src/*.rs).
  const SET = { metoda: ["method", "GET"], tajmaut: ["timeout", 10], ponovi: ["retries", 0], telo: ["body", null] };
  const NAMES = Object.keys(SET), METHODS = ["GET", "POST", "PUT"];
  const field = (n) => SET[n][0];
  const full = ({ settings }) => Object.fromEntries(NAMES.map((n) => [field(n), settings.find((s) => s.name === n)?.value ?? SET[n][1]]));
  const show = (f, v) => (v == null ? "nema" : f === "timeout" ? `${v} s` : String(v));
  const describe = (url, r) => `${r.method} ${url}, čeka ${r.timeout} s, ponavljanja: ${r.retries}, telo: ${r.body == null ? "ne" : "da"}`;
  const fault = (r) => (r.timeout === 0 ? "ZeroTimeout" : r.method === "GET" && r.body != null ? "BodyWithGet" : null);
  const swapped = (r) => ({ ...r, timeout: r.retries, retries: r.timeout });
  const arg = (s) => (s.name === "metoda" || s.name === "telo" ? `"${s.value}"` : s.value);

  // ---------- 0. zadatak ----------
  const FIELDS = ["url", ...NAMES.map(field)];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zahtev sa jednim obaveznim i četiri opciona podatka", height: 330,
    lead: "Program šalje zahtev serveru. Adresa mora da postoji, a metoda, čekanje, broj ponavljanja i telo imaju uobičajene vrednosti, pa ih pozivalac navodi samo kad hoće nešto drugo.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je adresa i spisak podešavanja, bilo kojim redom. Ko ne navede ništa dobija <code>GET</code>, čekanje 10 sekundi, bez ponavljanja i bez tela. Izlaz je opis gotovog zahteva.</p>
        <p>Dva spoja nisu dozvoljena: čekanje od 0 sekundi, i telo uz <code>GET</code>. Drugo je pravilo servera u ovom primeru. Ni metoda ni telo nisu pogrešni sami, pogrešni su zajedno.</p>`],
      ["Zašto je zamena dva broja tako zgodna za grešku", `
        <p>Čekanje i broj ponavljanja su oba mali celi brojevi. Zahtev „čekaj 30 s, ponovi 2 puta“ ima 3 pokušaja po 30 sekundi. Zamenjen glasi „čekaj 2 s, ponovi 30 puta“: 31 pokušaj po 2 sekunde. Ako server sprema izvoz 8 sekundi, prvi uspe odmah, a drugi ne uspe nikad i pritom mu pošalje posao 31 put.</p>`],
      ["Zašto ne poseban konstruktor za svaki slučaj", `
        <p>Četiri opciona podatka mogu da se navedu ili izostave na 2 · 2 · 2 · 2 = 16 načina. Peti udvostruči broj. Uz to bi mnogi od tih konstruktora imali iste tipove argumenata, pa bi razlika među njima bila samo u imenu.</p>`],
    ],
    frames(input) {
      const { url, settings } = input, r = full(input), s = swapped(r), f = [], left = 4 - settings.length;
      f.push({ n: 0, say: `Obavezna je samo adresa, ${code(url)}. Četiri preostala podatka su opciona.` });
      settings.forEach((x, i) => f.push({ n: i + 1, say: `Navedeno je ${code(`${x.name}=${x.value}`)}, pa polje ${code(field(x.name))} dobija ${code(show(field(x.name), x.value))}.` }));
      if (left) f.push({ n: settings.length, def: true, say: `Nije navedeno: ${code(left)} od 4. Tu važe uobičajene vrednosti, a pozivalac ne bi trebalo ni da zna koje su.` });
      f.push({ n: settings.length, def: true, grid: true, say: `Svaki podatak može da bude naveden ili ne, što daje ${code(16)} kombinacija. Poseban konstruktor za svaku nije rešenje, a naša je samo jedna od njih.` });
      f.push({ n: settings.length, def: true, time: 1, say: `Šta ti brojevi rade: ${code(r.timeout)} s čekanja i ponavljanja: ${code(r.retries)} znače pokušaja: ${code(r.retries + 1)}, ukupno najviše ${code(r.timeout * (r.retries + 1))} s.` });
      f.push({ n: settings.length, def: true, time: 2, answer: fault(r) ? `greška: ${fault(r)}` : describe(url, r), say: r.timeout === r.retries ? "Ovde su dva broja jednaka, pa se njihova zamena ne bi ni primetila. Kod ne sme da zavisi od takve sreće."
        : `Ako se ta dva broja zamene, dobija se pokušaja: ${code(s.retries + 1)}, po ${code(s.timeout)} s. Oba su mali celi brojevi, pa zamenu ne vidi ni prevodilac ni čitalac. Tražimo poziv u kome <b>ime stoji uz vrednost</b>.` });
      return f;
    },
    draw(f, input) {
      const r = { url: input.url, ...full(input) }, set = input.settings.slice(0, f.n).map((s) => field(s.name)), last = !f.def && f.n ? set.at(-1) : null;
      const m = [mark.text("a", 24, 32, "zahtev", { cls: "label", size: 14 })];
      FIELDS.forEach((k, i) => {
        const y = 48 + i * 54, known = k === "url" || set.includes(k), shown = known || f.def;
        m.push(mark.text(`n${k}`, 24, y + 27, k, { size: 14 }), mark.cell(`v${k}`, 104, y, 200, 42, shown ? show(k, r[k]) : "?", { size: 14, state: k === last || (k === "url" && !f.n && !f.def) ? "active" : known ? "seen" : shown ? "idle" : "ghost" }));
        if (shown && !known) m.push(mark.text(`d${k}`, 314, y + 27, "uobičajeno", { size: 12, cls: "label" }));
      });
      if (!f.grid && !f.time) {
        m.push(mark.text("sl", 470, 32, "šta je pozivalac naveo", { cls: "label", size: 14 }));
        if (!input.settings.length) m.push(mark.text("s0", 470, 74, "ništa osim adrese", { size: 14 }));
        input.settings.forEach((x, i) => {
          const now = !f.def && i === f.n - 1, y = 102 + i * 54;
          m.push(mark.cell(`x${i}`, 470, y, 220, 42, `${x.name}=${x.value}`, { size: 14, state: now ? "active" : i < f.n ? "seen" : "idle" }));
          if (now) m.push(mark.link("go", 467, y + 21, 307, 48 + FIELDS.indexOf(field(x.name)) * 54 + 21, { arrow: true, state: "active" }));
        });
      }
      if (f.grid) {
        m.push(mark.text("g", 430, 32, "navedeno: method timeout retries body", { cls: "label", size: 14 }));
        const mine = NAMES.reduce((b, n, i) => b | (input.settings.some((s) => s.name === n) ? 8 >> i : 0), 0);
        for (let k = 0; k < 16; k++) m.push(mark.cell(`g${k}`, 430 + (k % 4) * 78, 48 + Math.floor(k / 4) * 62, 70, 48, [..."mtrb"].map((c, i) => (k & (8 >> i) ? c : "·")).join(""), { size: 15, state: k === mine ? "found" : "idle" }));
      }
      if (f.time) {
        const a = full(input), b = swapped(a), total = Math.max(1, a.timeout * (a.retries + 1), b.timeout * (b.retries + 1));
        [a, b].slice(0, f.time).forEach((q, j) => {
          const y = 96 + j * 124, n = q.retries + 1, step = Math.max(340 / Math.max(n, total / Math.max(1, q.timeout)), 3);
          m.push(mark.text(`tl${j}`, 410, y - 14, j ? "zamenjeni brojevi" : "kako je traženo", { cls: "label", size: 14 }));
          for (let k = 0; k < n; k++) m.push(mark.cell(`t${j}_${k}`, 410 + k * step, y, Math.max(2, step - 3), 40, "", { state: j ? "compare" : "found" }));
          m.push(mark.text(`tn${j}`, 410, y + 62, `${n} × ${q.timeout} s`, { size: 15, cls: "strong" }));
        });
      }
      return m;
    },
  };

  // ---------- 1. dugi konstruktor ----------
  const PARAMS = ["url: &str", "method: &str", "timeout: u32", "retries: u32", "body: Option"];
  const PNAMES = ["url", "method", "timeout", "retries", "body"];
  const positional = {
    id: "konstruktor", tab: "1. Bez obrasca", name: "Dugi konstruktor", file: "positional", title: "Jedan konstruktor sa pet argumenata", height: 340,
    time: "O(1)", space: "O(1)",
    lead: "Svih pet vrednosti se navodi u jednom pozivu, a šta je šta određuje <b>mesto</b>. U Rustu argumenti nemaju imena na mestu poziva.",
    pro: "Jedna funkcija, nijedan nov tip; za jedan ili dva argumenta različitih tipova nema bolje", con: "Dva argumenta istog tipa mogu da zamene mesta bez ijedne greške; svaki nov podatak menja sve pozive",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prva verzija je imala samo adresu i metodu, i poziv <code>Request::new(url, "POST")</code> je jasan. Zatim je dodato čekanje, pa ponavljanja, pa telo, svaki put na kraj spiska i svaki put uz izmenu svih postojećih poziva.</p>`],
      ["Gde tačno puca", `
        <p>U <code>send_report</code> su treći i četvrti argument zamenjeni. Prevodilac proverava da je na trećem mestu <code>u32</code>, i jeste. Ime promenljive <code>tries</code> za njega ne znači ništa. Isto bi prošla i zamena adrese i metode, jer su obe <code>&amp;str</code>.</p>
        <p>Testovi sa uobičajenim vrednostima hvataju ovo samo ako neko gleda baš čekanje. Zahtev se šalje, server odgovara, i sve liči na sporu mrežu.</p>`],
      ["Delimična odbrana", `
        <p>Mogu da se uvedu tipovi <code>Seconds(u32)</code> i <code>Retries(u32)</code>. Tada zamena ne prolazi prevođenje i to je dobar potez nezavisno od obrasca. Ali pozivalac i dalje mora da navede svih pet, i da zna uobičajenu vrednost za ono što ga ne zanima.</p>`],
      ["Složenost", `<p>Jedan poziv i tri kopije kratkog teksta. Broj argumenata je ovde jedina mera koja raste.</p>`],
    ],
    frames(input) {
      const r = full(input), vals = [`"${input.url}"`, `"${r.method}"`, r.retries, r.timeout, r.body == null ? "None" : `Some("${r.body}")`], f = [], bad = r.timeout !== r.retries;
      f.push({ n: 0, hl: ["pub fn new("], say: "Desno su parametri konstruktora, levo ono što pozivalac navodi. Povezuje ih samo redni broj mesta." });
      f.push({ n: 1, hl: ["url: &str,          // 1. mesto"], say: `Prvo mesto: adresa ide u ${code("url")}. Tačno, ali samo zato što je neko pogledao potpis.` });
      f.push({ n: 2, hl: ["method: &str,       // 2. mesto"], say: `Drugo mesto: metoda ${code(r.method)}. I adresa i metoda su ${code("&str")}, pa bi i njihova zamena prošla.` });
      f.push({ n: 3, hl: ["Request::new(url, method, tries, seconds, body).describe()", "timeout: u32,       // 3. mesto"], say: `Na treće mesto stiže ${code(`tries = ${r.retries}`)}, a parametar je ${code("timeout")}. Tip je ${code("u32")} i prevodilac je zadovoljan.${bad ? "" : " Vrednosti su slučajno iste."}` });
      f.push({ n: 4, hl: ["retries: u32,       // 4. mesto"], say: `Četvrto mesto dobija ${code(`seconds = ${r.timeout}`)}. ${bad ? "Dve vrednosti su se <b>mimoišle</b>, a nema ni upozorenja." : "Ni ovde se ništa ne vidi."}` });
      f.push({ n: 5, hl: ["body: Option<&str>, // 5. mesto"], say: `Peto mesto: ${code(vals[4])}. ${r.body == null ? "Čak i kad tela nema, mora da se napiše." : "Iz samog poziva se ne vidi da je to telo."}` });
      const out = describe(input.url, swapped(r));
      f.push({ n: 5, end: true, answer: out, hl: ["pub fn describe(&self) -> String {"], say: bad ? `Zahtev čeka ${code(`${r.retries} s`)} umesto ${code(`${r.timeout} s`)}, a ponavljanja: ${code(r.timeout)} umesto ${code(r.retries)}. Svaki pojedinačni red koda izgleda uredno.` : `Rezultat je tačan samo zato što su čekanje i broj ponavljanja oba ${code(r.timeout)}.` });
      return f;
    },
    draw(f, input) {
      const r = full(input), vals = [input.url, r.method, `tries = ${r.retries}`, `seconds = ${r.timeout}`, r.body == null ? "None" : r.body], got = { url: input.url, ...swapped(r) };
      const m = [mark.text("a", 24, 32, "poziv: send_report", { cls: "label", size: 14 }), mark.text("b", 440, 32, "Request::new", { cls: "label", size: 14 })];
      PNAMES.forEach((k, i) => {
        const y = 48 + i * 54, wrong = (i === 2 || i === 3) && r.timeout !== r.retries, on = i < f.n, now = i === f.n - 1 && !f.end;
        const a = { x: 24, y, w: 230, h: 44 }, b = { x: 440, y, w: 290, h: 44 }, state = !on ? "idle" : wrong ? "compare" : now ? "active" : f.end ? "found" : "seen";
        m.push(mark.cell(`a${i}`, a.x, a.y, a.w, a.h, vals[i], { size: 14, state }), mark.cell(`b${i}`, b.x, b.y, b.w, b.h, on ? `${k} = ${show(k, got[k])}` : PARAMS[i], { size: 14, state }));
        m.push(...wire(`w${i}`, a, b, { state: !on ? "ghost" : wrong ? "compare" : now ? "active" : "idle" }), mark.text(`i${i}`, 346, y + 16, `${i + 1}.`, { anchor: "middle", size: 13 }));
      });
      return m;
    },
  };

  // ---------- 2. graditelj ----------
  const FR = { x: 330, y: 46, w: 250, h: 292 }, slot = (i) => ({ x: 346, y: 84 + i * 48, w: 218, h: 40 }), call = (i) => ({ x: 24, y: 46 + i * 50, w: 246, h: 40 });
  const builder = {
    id: "graditelj", tab: "2. Builder", name: "Graditelj", file: "builder", title: "Imenovani koraci, pa provera na kraju", height: 350,
    time: "O(p)", space: "O(1)", best: true,
    lead: "Svako podešavanje je poziv sa imenom. Graditelj čuva polovičan zahtev, a pravi <code>Request</code> nastaje tek u <code>build</code>, koji vidi sve odjednom.",
    pro: "Ime stoji uz vrednost; navodi se samo ono što odstupa; neispravan zahtev ne može ni da nastane", con: "Još jedan tip i po jedna metoda za svako polje; zaboravljen build se vidi tek po tipu",
    article: [
      ["Ideja", `
        <p>Postoje dva tipa sa istim poljima i različitim pravima. <code>RequestBuilder</code> sme da se menja i sme da bude nedovršen. <code>Request</code> se ne menja, i ako ga imaš u ruci, ispravan je. Jedini put od prvog do drugog je <code>build</code>.</p>`],
      ["Zašto zamena više ne prolazi", `
        <p><code>.timeout(30)</code> i <code>.retries(2)</code> mogu da zamene mesta u lancu, i rezultat je isti, jer svaka metoda piše u svoje polje. Da bi se vrednosti pomešale, neko mora da napiše <code>.timeout(2)</code> i da pored te dve reči ne primeti grešku.</p>`],
      ["Zašto provera ide na kraj", `
        <p><code>.body("csv")</code> ne može sam da zna da li je ispravan, jer se metoda možda menja tek sledećim pozivom. Kad bi se proveravalo usput, <code>.body(…).method("POST")</code> bi pucao, a obrnut redosled ne. Zato koraci samo beleže, a pravila koja vezuju više polja proverava <code>build</code>, kad više nema šta da se promeni.</p>
        <p>Ostatak programa tada ništa ne proverava ponovo. Polja tipa <code>Request</code> su privatna, pa van ovog modula nema drugog načina da se napravi.</p>`],
      ["Zamke", `
        <ul><li><b>Bačen povratni rezultat.</b> <code>b.timeout(30);</code> bez <code>b =</code> uzme graditelja i izgubi ga. Sledeća upotreba <code>b</code> je greška pri prevođenju (E0382), pa Rust ovde čuva leđa, što u jezicima sa kopiranjem ne bi bio slučaj.</li>
        <li><b>Uslovni korak prekida lanac.</b> Piše se <code>if big { b = b.timeout(60); }</code>. Ako takvih ima mnogo, zgodnije su metode koje primaju <code>&amp;mut self</code>.</li>
        <li><b>Obavezno polje kao korak.</b> Adresa je zato argument od <code>builder(url)</code>. Da je i ona korak, <code>build</code> bi morao da prijavljuje i njen izostanak.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Metode primaju <code>mut self</code> i vraćaju <code>Self</code>, pa kroz lanac putuje ista vrednost, bez kopiranja tekstova. I <code>build(self)</code> uzima graditelja, zato tekstovi samo prelaze u <code>Request</code>.</p>
        <p>Standardna biblioteka češće koristi <code>&amp;mut self</code> (<code>Command</code>, <code>OpenOptions</code>). Tada isti graditelj može da se upotrebi više puta, ali završni korak mora da klonira ili pozajmi ono što mu treba.</p>`],
      ["Složenost", `<p>Za p navedenih podešavanja: p kratkih poziva i jedna provera.</p>`],
    ],
    frames(input) {
      const { url, settings } = input, r = full(input), bad = fault(r), n = settings.length, f = [];
      f.push({ n: 0, hl: ["pub fn builder(url: &str) -> RequestBuilder {"], say: `Adresa je obavezna, pa se traži odmah. Ostala polja već imaju uobičajene vrednosti i nijedno nije „prazno“.` });
      settings.forEach((s, i) => f.push({ n: i + 1, hl: [`self.${field(s.name)} = ${s.name === "telo" ? "Some(body.to_string())" : s.name === "metoda" ? "method.to_string()" : s.name === "tajmaut" ? "seconds" : "count"};`], say: `${code(`.${field(s.name)}(${arg(s)})`)} ${s.name === "tajmaut" ? "ide u polje po <b>imenu</b>, a ne po mestu," : "menja samo svoje polje"} i vraća graditelja${i ? "." : ", pa sledeći poziv može odmah da se nadoveže."}` }));
      f.push({ n: n + 1, check: 1, hl: ["if self.timeout == 0 {"], say: `${code("build()")} prvi put vidi sve odjednom. Prvo pravilo: čekanje ne sme da bude 0, a ovde je ${code(r.timeout)}.` });
      if (r.timeout !== 0) f.push({ n: n + 1, check: 2, hl: ['if self.method == "GET" && self.body.is_some() {'], say: `Drugo pravilo vezuje dva polja: metoda je ${code(r.method)}, a telo ${r.body == null ? "ne postoji" : "postoji"}. ${bad ? "To se ne slaže." : "Nijedan raniji korak nije mogao ovo da proveri."}` });
      f.push({ n: n + 1, check: 3, answer: bad ? `greška: ${bad}` : describe(url, r), hl: [bad ? `return Err(BuildError::${bad});` : "Ok(Request {"], say: bad
        ? `Vraća se ${code(`Err(${bad})`)}, a ${code("Request")} ne nastaje. Greška je na mestu gde je napravljena, a ne u odgovoru servera.`
        : `Nastaje ${code("Request")} i više se ne menja. Čeka ${code(`${r.timeout} s`)}, ponavljanja: ${code(r.retries)}${r.timeout !== r.retries ? `, a ne obrnuto kao kod dugog konstruktora` : ""}.` });
      return f;
    },
    draw(f, input) {
      const { settings } = input, r = full(input), n = settings.length, set = settings.slice(0, f.n).map((s) => field(s.name)), bad = fault(r), end = f.check === 3, done = end && !bad;
      const cur = { url: input.url, ...Object.fromEntries(NAMES.map((k) => [field(k), set.includes(field(k)) ? r[field(k)] : SET[k][1]])) };
      const now = f.check ? null : f.n ? set.at(-1) : "url", hit = f.check === 1 ? ["timeout"] : f.check === 2 ? ["method", "body"] : [];
      const m = [mark.text("a", 24, 32, "lanac poziva", { cls: "label", size: 14 }), mark.text("b", FR.x, 32, "nastaje", { cls: "label", size: 14 })];
      ["builder(url)", ...settings.map((s) => `.${field(s.name)}(${arg(s)})`), ".build()"].forEach((t, i) => m.push(mark.cell(`c${i}`, call(i).x, call(i).y, call(i).w, call(i).h, t, { size: 14, state: i === f.n ? "active" : i < f.n ? "seen" : "idle" })));
      m.push(mark.cell("fr", FR.x, FR.y, FR.w, FR.h, "", { state: end ? (bad ? "dim" : "found") : "seen" }), mark.text("ft", FR.x + FR.w / 2, 70, done ? "Request" : "RequestBuilder", { anchor: "middle", size: 15, cls: "strong" }));
      FIELDS.forEach((k, i) => { const s = slot(i); m.push(mark.cell(`s${k}`, s.x, s.y, s.w, s.h, k === "url" ? cur.url : `${k}: ${show(k, cur[k])}`, { size: 14, state: k === now || hit.includes(k) ? "active" : done ? "found" : end ? "dim" : k === "url" || set.includes(k) ? "seen" : "idle" })); });
      if (now) { const a = call(f.n), s = slot(FIELDS.indexOf(now)); m.push(mark.link("go", a.x + a.w + 2, a.y + 20, s.x - 3, s.y + 20, { arrow: true, state: "active" })); }
      if (f.check) {
        const ok1 = r.timeout !== 0, rule = (k, y, t, l, seen, ok) => box(k, { x: 606, y, w: 134, h: 62 }, t, { lines: [l], size: 13, state: !seen ? "idle" : ok ? "found" : "compare" });
        m.push(...rule("r1", 130, "čekanje > 0", ok1 ? "u redu" : "nije", true, ok1));
        if (ok1) m.push(...rule("r2", 208, "GET bez tela", f.check === 1 ? "sledeće" : bad ? "nije" : "u redu", f.check > 1, !bad));
        if (end) m.push(mark.text("res", 673, 310, bad ? "Err" : "Ok", { anchor: "middle", size: 18, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 3. struktura podešavanja ----------
  const ox = (i) => 150 + i * 150, OW = 126, OK = NAMES.map(field), DEF = { method: 'method: "GET"', timeout: "timeout: 10", retries: "retries: 0", body: "body: None" };
  const options = {
    id: "struktura", tab: "3. Struktura podešavanja", name: "Struktura podešavanja", file: "options", title: "Javna polja, Default i „sve ostalo isto“", height: 320,
    time: "O(p)", space: "O(1)",
    lead: "Rust ima imenovana polja, pa veći deo posla graditelja može da obavi obična struktura. <code>..Options::default()</code> popuni sve što nije navedeno.",
    pro: "Ime uz vrednost bez ijedne metode; podešavanja se lako čuvaju, kopiraju i ispisuju", con: "Nema mesta na kome se proverava da li se polja slažu; iz drugog paketa se oslanja na to da su sva polja javna",
    article: [
      ["Ideja", `
        <p>Zameni poziv sa pet mesta jednom vrednošću sa imenovanim poljima. Polje <code>timeout</code> ne može da dobije vrednost namenjenu polju <code>retries</code>, osim ako neko napiše pogrešno ime, baš kao kod graditelja.</p>`],
      ["Šta tačno radi <code>..</code>", `
        <p>Izraz posle dve tačke daje polja koja nisu navedena. Zove se jednom, napravi celu podrazumevanu vrednost, i iz nje se uzme ono što fali. Navedeno polje uvek ima prednost, ma gde bilo napisano.</p>`],
      ["Granica: pravila među poljima", `
        <p>Struktura sa javnim poljima nastaje bez ijednog poziva funkcije, pa nema gde da se stavi provera. <code>GET</code> sa telom je sasvim ispravna vrednost tipa <code>Options</code>. Provera može da se doda u funkciju <code>request</code>, ali tada greška stiže kasnije, i svaka druga funkcija koja prima <code>Options</code> mora da je ponovi.</p>`],
      ["Granica: biblioteke", `
        <p>Ako <code>Options</code> ima i jedno privatno polje, <code>..</code> van njenog modula ne prolazi (E0451). Isto važi za strukturu označenu sa <code>#[non_exhaustive]</code>, van njenog paketa (E0639). A bez te oznake novo javno polje lomi svakoga ko je napisao sva polja. Graditelj te nevolje nema: nova metoda ne smeta nikome.</p>`],
      ["Složenost", `<p>Jedna struktura na stack-u. Polja su <code>&amp;str</code>, pa ni tekst ne mora da se kopira.</p>`],
    ],
    frames(input) {
      const { url, settings } = input, r = full(input), bad = fault(r), f = [];
      f.push({ n: 0, hl: ["impl Default for Options<'_> {"], say: "Donji red su podrazumevane vrednosti, napisane na jednom mestu. Gornji red je ono što pozivalac navede, sa imenom polja." });
      OK.forEach((k, i) => { const mine = settings.some((s) => field(s.name) === k); f.push({ n: i + 1, hl: [mine ? "pub struct Options<'a> {" : "..Options::default()"], say: mine ? `${code(k)} je naveden, pa se podrazumevana vrednost ne uzima.` : `${code(k)} nije naveden. Vrednost ${code(r[k] ?? "None")} stiže iz donjeg reda, iz ${code("Options::default()")}.` }); });
      f.push({ n: 4, end: true, answer: describe(url, r), hl: ["options.method, url, options.timeout, options.retries, body"], say: bad
        ? `Struktura je potpuna i program se prevodi, a spoj je neispravan (${code(bad)}). Nije postojao nijedan korak koji bi to proverio, pa zahtev odlazi ovakav.`
        : `Dobijen je isti zahtev kao sa graditeljem, bez ijedne metode. Razlika je u poslednjem koraku: ${code("build")} ovde ne postoji, pa pravilo „GET bez tela“ nema ko da proveri.` });
      return f;
    },
    draw(f, input) {
      const r = full(input), set = input.settings.map((s) => field(s.name)), bad = fault(r);
      const m = [mark.text("a", 24, 72, "navedeno", { size: 14 }), mark.text("b", 24, 152, "default()", { size: 14 }), mark.text("c", 24, 252, "Options", { size: 14, cls: "strong" })];
      OK.forEach((k, i) => {
        const mine = set.includes(k), got = i < f.n, now = i === f.n - 1 && !f.end, v = k === "body" && r[k] != null ? `body: Some` : k === "body" ? "body: None" : k === "method" ? `method: "${r.method}"` : `${k}: ${r[k]}`;
        const clash = f.end && bad && (bad === "ZeroTimeout" ? k === "timeout" : k === "method" || k === "body");
        m.push(mark.cell(`u${k}`, ox(i), 46, OW, 42, mine ? v : "", { size: 13, state: mine ? (now ? "active" : "seen") : "ghost" }), mark.cell(`d${k}`, ox(i), 126, OW, 42, DEF[k], { size: 13, state: mine && got ? "dim" : now ? "active" : "idle" }),
          mark.cell(`r${k}`, ox(i), 226, OW, 42, got ? v : "", { size: 13, state: !got ? "ghost" : clash ? "compare" : f.end ? "found" : now ? "active" : "seen" }));
        // Navedena vrednost prolazi pored donjeg reda, uz levu ivicu kolone.
        if (now) m.push(...(mine ? [mark.link("g0", ox(i) - 1, 67, ox(i) - 14, 67, { state: "active" }), mark.link("g1", ox(i) - 14, 67, ox(i) - 14, 247, { state: "active" }), mark.link("g3", ox(i) - 14, 247, ox(i) - 2, 247, { arrow: true, state: "active" })] : [mark.link("g2", ox(i) + OW / 2, 170, ox(i) + OW / 2, 223, { arrow: true, state: "active" })]));
      });
      if (f.end) m.push(mark.text("no", 24, 302, bad ? `nema build(), pa niko nije prijavio ${bad}` : "nema build(): pravila među poljima niko ne proverava", { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: graditelj",
    verdict: () => `<p>Dugi konstruktor otpada: dva <code>u32</code> argumenta su zamenila mesta i niko to nije prijavio. Graditelj i struktura podešavanja oba vezuju ime za vrednost. Odlučuje pravilo „GET bez tela“: samo graditelj ima korak u kome se sva polja vide zajedno pre nego što zahtev nastane.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad među poljima nema pravila, a tip se koristi samo u tvom programu, struktura sa <code>Default</code> radi isto sa mnogo manje koda.</li>
      <li><b>Znak da ti treba graditelj:</b> postoji kombinacija vrednosti koja ne sme da nastane, ili pišeš biblioteku kojoj će se podešavanja dodavati godinama.</li>
      <li><b>Brzina nije merena.</b> Zahtev ide preko mreže, pa sklapanje nije vredno merenja.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dugi konstruktor</th><th>graditelj</th><th>struktura</th></tr></thead><tbody>
        <tr><td>novo opciono podešavanje</td><td>potpis i svaki poziv</td><td>polje u oba tipa, red u <code>builder</code> i <code>build</code>, jedna metoda; pozivi ostaju</td><td>polje i red u <code>Default</code>; ostaju pozivi koji koriste <code>..</code></td></tr>
        <tr><td>pravilo koje vezuje dva polja</td><td>u <code>new</code>, uz promenu povratnog tipa</td><td>jedan <code>if</code> u <code>build</code></td><td>nema prirodnog mesta</td></tr>
        <tr><td>druga uobičajena vrednost</td><td>svaki poziv koji je navodi</td><td>jedan red</td><td>jedan red</td></tr>
        <tr><td>isti zahtev na više adresa</td><td>ponavlja se ceo poziv</td><td>graditelj mora da bude <code>Clone</code></td><td>ista struktura, druga adresa</td></tr>
        <tr><td>podešavanja iz fajla</td><td>ručno, polje po polje</td><td>ručno, korak po korak</td><td>struktura se puni direktno, na primer uz <code>serde</code></td></tr></tbody></table>`],
      ["Kako to izgleda u standardnoj biblioteci", `
        <p><code>std::process::Command</code> je graditelj procesa: <code>Command::new("ls").arg("-l").current_dir("/tmp").spawn()</code>. Obavezan je samo naziv programa, ostalo ima uobičajene vrednosti, a <code>spawn</code> je završni korak. <code>std::thread::Builder</code> isto tako zadaje ime i veličinu stack-a niti.</p>
        <p><code>std::fs::OpenOptions</code> pokazuje proveru na kraju: <code>OpenOptions::new().open(put)</code>, bez <code>read</code> ili <code>write</code>, vraća grešku vrste <code>InvalidInput</code>. Test za to je u <code>lib.rs</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Director.</b> U knjizi postoji i uloga koja zna gotove redoslede koraka. Ovde bi to bila obična funkcija koja primi graditelja i pozove nekoliko koraka.</li>
        <li><b>Generisan graditelj.</b> Paketi <code>derive_builder</code> i <code>bon</code> pišu ove metode umesto tebe. Nisu probani ovde.</li>
        <li><b>Provera pri prevođenju.</b> Obavezan korak može da čuva sam tip graditelja; o tome je figura u tabu „Dublje“.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 24, y: 30, w: 170, h: 76 }, b: { x: 290, y: 30, w: 210, h: 76 }, p: { x: 580, y: 30, w: 156, h: 76 }, d: { x: 24, y: 180, w: 170, h: 60 } };
  const structure = {
    label: "Uloge u obrascu Builder i veze među njima", height: 270,
    frames: () => [
      { on: ["client", "b"], w: "c", say: "<b>Klijent</b> zove korake na <b>Builder</b>-u, ovde <code>RequestBuilder</code>. Svaki korak vraća istog graditelja." },
      { on: ["b"], w: "loop", say: "Graditelj čuva nedovršeno stanje. To sme da bude i neispravna kombinacija, jer još nije zahtev." },
      { on: ["b", "p"], w: "b", say: "<code>build()</code> proveri celinu i pretvori je u <b>Product</b>, ovde <code>Request</code>. Druge strelice ka njemu nema." },
      { on: ["d", "b"], w: "d", say: "<b>Director</b> nije obavezan: funkcija koja zna gotov niz koraka, na primer „izvoz uvek ide sa POST i čeka 30 s“." },
    ],
    draw(f) {
      const on = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k) => (f.w === k ? "active" : "idle");
      return [
        ...box("client", S.client, "send_report", { lines: ["klijent"], state: on("client") }), ...box("b", S.b, "RequestBuilder", { lines: ["method(), timeout()…", "sme da bude nedovršen"], state: on("b") }),
        ...box("p", S.p, "Request", { lines: ["uvek ispravan", "ne menja se"], state: on("p") }), ...box("d", S.d, "export_preset", { lines: ["director"], state: on("d") }),
        ...wire("c", S.client, S.b, { state: w("c") }), ...wire("bp", S.b, S.p, { state: w("b") }), mark.text("bt", 540, 58, "build()", { anchor: "middle", size: 13 }), ...wire("dw", S.d, S.b, { state: w("d") }),
        mark.link("l1", 440, 108, 440, 150, { state: w("loop") }), mark.link("l2", 440, 150, 480, 150, { state: w("loop") }), mark.link("l3", 480, 150, 480, 109, { arrow: true, state: w("loop") }), mark.text("lt", 460, 174, "vraća sebe", { anchor: "middle", size: 13 }),
      ];
    },
  };
  const T = { no: { x: 40, y: 60, w: 210, h: 76 }, yes: { x: 400, y: 60, w: 210, h: 76 }, req: { x: 400, y: 206, w: 210, h: 54 }, x: { x: 40, y: 206, w: 210, h: 54 } };
  const typestate = {
    label: "Obavezan korak koji proverava prevodilac", height: 290,
    frames: () => [
      { on: "no", say: "Varijanta za obavezan korak: graditelj ima <b>tip</b> koji kaže dokle se stiglo. Na početku je <code>Draft&lt;NoUrl&gt;</code>." },
      { on: "yes", url: true, say: "<code>url(…)</code> ne vraća isti tip, nego <code>Draft&lt;Url&gt;</code>. Opcioni koraci ostaju u istom stanju, pa redosled i dalje nije bitan." },
      { on: "req", url: true, build: true, say: "Metoda <code>build</code> je napisana samo za <code>Draft&lt;Url&gt;</code>, pa više ne mora da vraća grešku zbog adrese." },
      { on: "x", url: true, build: true, miss: true, say: "Poziv <code>build</code> bez adrese nije greška pri radu. Takva metoda za <code>Draft&lt;NoUrl&gt;</code> ne postoji i program se ne prevodi (E0599)." },
      { on: "cost", url: true, build: true, miss: true, cost: true, say: "Cena: svaki nov obavezan korak udvostručuje broj stanja, a uslov u kodu više ne može da vrati dva različita tipa. Za jedno obavezno polje jeftiniji je argument, kao <code>builder(url)</code>." },
    ],
    draw(f) {
      const m = [...box("no", T.no, "Draft<NoUrl>", { lines: ["retries(), timeout()…", "nema build()"], state: f.on === "no" ? "active" : "seen" })];
      if (f.url) m.push(...box("yes", T.yes, "Draft<Url>", { lines: ["retries(), timeout()…", "ima build()"], state: f.on === "yes" ? "active" : "seen" }), ...wire("u", T.no, T.yes, { state: f.on === "yes" ? "active" : "idle" }), mark.text("ut", 325, 88, "url(…)", { anchor: "middle", size: 13 }));
      if (f.build) m.push(...box("req", T.req, "Request", { state: f.on === "req" ? "found" : "seen" }), ...wire("b", T.yes, T.req, { state: f.on === "req" ? "active" : "idle" }), mark.text("bt", 518, 176, "build()", { size: 13 }));
      if (f.miss) m.push(...box("x", T.x, "greška E0599", { lines: ["ne prevodi se"], state: "compare" }), ...wire("xw", T.no, T.x, { state: "compare" }), mark.text("xt", 158, 176, "build()", { size: 13 }));
      m.push(mark.text("n", 24, 32, f.cost ? "obavezna polja: 1, 2, 3    stanja: 2, 4, 8" : "strelica menja tip graditelja", { size: 14, cls: "label" }));
      return m;
    },
  };

  LC.start({
    title: "Builder", group: "Creational", home: "patterns/index.html", strict: true,
    summary: "Objekat sa mnogo opcionih delova sastavlja se imenovanim koracima, a ispravnost se proverava jednom, na kraju.",
    input: {
      fields: [{ id: "url", label: "adresa", size: 14 }, { id: "settings", label: "podešavanja", size: 42 }],
      presets: [
        { label: "Izvoz", values: { url: "api.rs/izvoz", settings: "metoda=POST, tajmaut=30, ponovi=2" } },
        { label: "Drugi redosled", values: { url: "api.rs/izvoz", settings: "ponovi=5, telo=json, metoda=PUT" } },
        { label: "GET sa telom", values: { url: "api.rs/spisak", settings: "telo=csv" } },
        { label: "Čekanje 0", values: { url: "api.rs/spisak", settings: "tajmaut=0, ponovi=3" } },
        { label: "Samo adresa", values: { url: "api.rs/spisak", settings: "" } },
      ],
      parse({ url, settings }) {
        const u = url.trim();
        if (!/^[a-z0-9./-]{1,18}$/i.test(u)) throw new Error("Adresa ima do 18 slova, cifara, tačaka i kosih crta.");
        const list = settings.split(/[\s,]+/).filter(Boolean).map((t) => {
          const [name, raw, more] = t.split("=");
          if (!SET[name] || !raw || more != null) throw new Error(`„${t}“: piši ime=vrednost, a imena su ${NAMES.join(", ")}.`);
          if (name === "metoda") { const v = raw.toUpperCase(); if (!METHODS.includes(v)) throw new Error(`Metoda je ${METHODS.join(", ")}.`); return { name, value: v }; }
          if (name === "telo") { if (!/^[a-z0-9]{1,8}$/i.test(raw)) throw new Error("Telo je jedna kratka reč."); return { name, value: raw }; }
          const max = name === "tajmaut" ? 60 : 9;
          if (!/^\d{1,2}$/.test(raw) || Number(raw) > max) throw new Error(`${name} je ceo broj od 0 do ${max}.`);
          return { name, value: Number(raw) };
        });
        if (new Set(list.map((s) => s.name)).size < list.length) throw new Error("Svako podešavanje navedi jednom.");
        return { url: u, settings: list };
      },
      random(rnd) {
        const pool = [...NAMES], settings = [];
        for (let n = Math.floor(rnd() * 5); n > 0; n--) {
          const [name] = pool.splice(Math.floor(rnd() * pool.length), 1);
          settings.push({ name, value: name === "metoda" ? METHODS[Math.floor(rnd() * 3)] : name === "telo" ? "csv" : Math.floor(rnd() * (name === "tajmaut" ? 61 : 10)) });
        }
        return { url: "api.rs/x", settings };
      },
      // Dugi konstruktor zamenjuje dva broja, a struktura ne proverava spojeve; ostalo mora da bude po pravilu.
      valid({ url, settings }, answer, scene) {
        const get = (n, d) => settings.find((s) => s.name === n)?.value ?? d;
        let wait = get("tajmaut", 10), again = get("ponovi", 0);
        const method = get("metoda", "GET"), body = settings.some((s) => s.name === "telo");
        if (scene.id === "konstruktor") [wait, again] = [again, wait];
        else if (scene.id !== "struktura") { if (wait === 0) return answer === "greška: ZeroTimeout"; if (method === "GET" && body) return answer === "greška: BodyWithGet"; }
        return answer === `${method} ${url}, čeka ${wait} s, ponavljanja: ${again}, telo: ${body ? "da" : "ne"}`;
      },
    },
    scenes: [task, positional, builder, options],
    compare,
    deep: {
      title: "Builder, dublje",
      figures: { "Struktura": structure, "Rešenje": typestate },
      article: [
        ["Problem", `
          <p>Neki objekti imaju malo obaveznih i mnogo opcionih delova. Konstruktor je dobar za obavezne, a za opcione postaje spisak vrednosti bez imena, u kome se svaka greška krije iza toga što su tipovi isti.</p>
          <p>Druga polovina problema su pravila među delovima. Ako objekat nastane prazan, pa se puni naknadno, između ta dva trenutka postoji objekat koji nije ispravan, a tip to ne kaže.</p>`],
        ["Rešenje", `
          <p>Razdvoj „sastavlja se“ i „gotovo“ u dva tipa. Prvi ima po metodu za svaki deo i nikome ne obećava da je ispravan. Drugi nastaje samo iz prvog, jednim pozivom koji sve proveri.</p>
          <p>Figura pokazuje strožu varijantu, u kojoj i sam prevodilac zna da li je obavezan korak obavljen, i šta ona košta.</p>`],
        ["Analogija", `
          <p>Formular na šalteru. Polja popunjavaš redom koji ti odgovara, a pogrešno možeš da precrtaš. Dok ga ne predaš, niko ne tvrdi da je ispravan. Službenik ga pri predaji pregleda ceo, i tek tada dobijaš rešenje sa pečatom, koje se više ne dopisuje.</p>`],
        ["Struktura", `
          <ul><li><b>Product</b>: <code>Request</code>, sa privatnim poljima.</li>
          <li><b>Builder</b>: <code>RequestBuilder</code>. U knjizi je to interfejs sa više implementacija; ovde je dovoljna jedna struktura.</li>
          <li><b>Director</b>: nije napisan u kodu. Bio bi funkcija koja pozove nekoliko koraka unapred poznatim redom.</li>
          <li><b>Klijent</b>: ko god napiše lanac od <code>builder</code> do <code>build</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Ima četiri ili više podataka, većina je opciona, a neki su istog tipa.</li>
          <li>Postoje kombinacije koje ne smeju da nastanu.</li>
          <li>Tip je deo javne biblioteke, pa nova podešavanja ne smeju da lome tuđe pozive.</li></ul>
          <p>Ne primenjuje se za dva obavezna podatka različitih tipova: <code>Point::new(x, y)</code> ne treba ništa više. Za podešavanja bez pravila dovoljan je <code>Default</code>.</p>`],
        ["Kako se implementira", `
          <ol><li>Podeli podatke na obavezne i opcione. Obavezni idu u funkciju koja pravi graditelja.</li>
          <li>Opcionima odmah dodeli uobičajene vrednosti, da graditelj ne mora da pamti šta je zadato. <code>Option</code> ostavi samo tamo gde „nema“ nešto znači, kao kod tela.</li>
          <li>Za svaki opcioni napiši metodu <code>fn ime(mut self, …) -&gt; Self</code>.</li>
          <li>Polja gotovog tipa ostavi privatna. Bez toga svako može da zaobiđe proveru.</li>
          <li>Pravila skupi u <code>build(self) -&gt; Result&lt;…&gt;</code>. Ako pravila nema, neka vraća vrednost, bez <code>Result</code>.</li>
          <li>Testiraj oba redosleda koraka i svaku zabranjenu kombinaciju.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> poziv <code>.timeout(30).retries(2)</code> se čita bez otvaranja dokumentacije.</li>
          <li><b>Za:</b> ko primi <code>Request</code> ne proverava ništa, jer neispravan ne postoji.</li>
          <li><b>Protiv:</b> svako polje se pominje u dva tipa, u metodi, u <code>builder</code> i u <code>build</code>.</li>
          <li><b>Protiv:</b> za „mora tačno jedan od dva koraka“ lanac ne pomaže; to je bolji posao za <code>enum</code>.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../abstract_factory/index.html"><b>Abstract Factory</b></a> vraća gotov objekat iz jednog poziva i bira njegovu <i>vrstu</i>. Graditelj uvek pravi istu vrstu, a bira se njen <i>sadržaj</i>.</li>
          <li><a href="../prototype/index.html"><b>Prototype</b></a> kreće od gotovog primera i menja razliku. Isto radi i <code>..Options::default()</code>: podrazumevana vrednost je prototip.</li>
          <li><a href="../composite/index.html"><b>Composite</b></a> se često sastavlja graditeljem, jer stablo ima mnogo ugnežđenih delova.</li>
          <li><a href="../state/index.html"><b>State</b></a>: varijanta sa figure je automat stanja zapisan u tipovima.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/builder" target="_blank" rel="noopener">Builder</a>.</p>`],
      ],
    },
  });
})();
