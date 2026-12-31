// Typestate instead of runtime flags: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const CALLS = ["otvori", "prijavi", "pošalji", "zatvori"], FN = { otvori: "open", prijavi: "login", pošalji: "send", zatvori: "close" };
  const STATES = ["Closed", "Open", "LoggedIn"], NAME = { Closed: "zatvorena", Open: "otvorena", LoggedIn: "prijavljena" };
  // Pet dozvoljenih parova od dvanaest; čega nema, ne sme.
  const NEXT = { Closed: { otvori: "Open" }, Open: { prijavi: "LoggedIn", zatvori: "Closed" }, LoggedIn: { pošalji: "LoggedIn", zatvori: "Closed" } };
  const LINE = { otvori: "HELLO", prijavi: "LOGIN ana", pošalji: "SEND ana: zdravo", zatvori: "BYE" };
  const reason = (s, c) => (s === "Closed" ? "nije otvorena" : c === "pošalji" ? "nije prijavljena" : c === "otvori" ? "već otvorena" : "već prijavljena");
  /** Stanje posle svakog poziva; nedozvoljen poziv ne menja ništa. */
  const walk = (calls) => {
    let s = "Closed", refused = 0; const log = [];
    return calls.map((c) => { const from = s, to = NEXT[s][c]; if (to) { s = to; log.push({ t: LINE[c] }); } else refused++; return { from, s, ok: !!to, refused, log: [...log] }; });
  };
  const firstBad = (calls) => walk(calls).findIndex((x) => !x.ok);
  const count = (log) => ({ got: log.filter((l) => l.t.startsWith("SEND") && !l.lost).length, lost: log.filter((l) => l.lost).length });
  const report = (log, refused) => { const { got, lost } = count(log); return `stiglo: ${got}, odbijeno: ${refused}, izgubljeno: ${lost}`; };
  const chips = (calls, at) => calls.map((c, i) => mark.cell(`c${i}`, 24 + i * 92, 14, 86, 28, `${i + 1} ${c}`, { size: 13, round: true, state: i === at ? "active" : i < at ? "seen" : "idle" }));
  /** Desna kolona: redovi koje je server primio, i šta je o njima mislio. */
  const server = (log, fresh) => [label("srv", 520, 72, "šta vidi server"), ...(log.length ? [] : [mark.text("srv0", 520, 102, "još ništa", { size: 13 })]),
    ...log.map((l, i) => mark.cell(`s${i}`, 520, 82 + i * 30, 216, 26, l.lost ? `${l.t}  odbačeno` : l.t, { size: 13, state: l.lost ? "compare" : i === log.length - 1 && fresh ? "active" : "seen" }))];

  // ---------- 0. zadatak ----------
  const G = { Closed: { x: 30, y: 92, w: 170, h: 54 }, Open: { x: 295, y: 92, w: 170, h: 54 }, LoggedIn: { x: 560, y: 92, w: 170, h: 54 } };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Veza na kojoj red poziva nije svejedno", height: 340,
    lead: "Program otvara vezu sa serverom, prijavi se, pa šalje poruke. Pozivi su napisani u kodu, jedan ispod drugog. Pitanje je ko će primetiti da je jedan od njih na pogrešnom mestu, i kada.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je program: niz poziva <code>otvori</code>, <code>prijavi</code>, <code>pošalji</code> i <code>zatvori</code>. Zatvorena veza može samo da se otvori. Otvorena može da se prijavi ili zatvori. Poruke prima samo prijavljena. Zatvaranje prekida i prijavu: nova veza počinje bez nje.</p>
        <p>Treba naći prvi poziv koji u tom trenutku nije na redu, ako takav postoji.</p>`],
      ["Šta je drugačije nego kod porudžbine", `
        <p>Na stranici <a href="../../patterns/state/index.html">State</a> radnje stižu od kupca, u redosledu koji program ne može da zna unapred. Zato stanje mora da se proverava dok program radi. Ovde je redosled napisao <b>programer</b>. On stoji u izvornom kodu pre nego što se program ijednom pokrene, pa bi i greška mogla da se vidi tada.</p>`],
      ["Zašto greška ume da se provuče", `
        <p>Početni primer je ponovno povezivanje: veza je zatvorena pa opet otvorena, a ponovna prijava je zaboravljena. Taj put se u testu retko prolazi, jer se veza na programerovom računaru ne prekida. Izvrši se tek kod korisnika.</p>`],
    ],
    frames({ calls }) {
      const t = walk(calls), bad = firstBad(calls), f = [{ at: -1, s: "Closed", say: "Veza ima tri stanja. Strelice su jedini dozvoljeni prelazi, a počinje se od zatvorene." }];
      calls.forEach((c, i) => {
        const { from, s, ok } = t[i];
        f.push({ at: i, s, from, edge: ok ? from + c : null, no: !ok, say: ok
          ? c === "pošalji" ? `${code(c)} sme, jer je veza prijavljena. Stanje ostaje isto.` : `${code(c)}: veza je bila ${NAME[from]}, a sada je ${NAME[s]}.${c === "zatvori" && from === "LoggedIn" ? " Sa vezom je nestala i prijava." : ""}`
          : `${code(c)} nije na redu: veza je ${NAME[s]}, a iz tog stanja nema takve strelice.${i === bad ? " To je prva greška u programu." : ""}` });
      });
      const s = t.at(-1).s;
      f.push({ at: calls.length, s, table: true, say: `Stanja su tri, a poziva četiri, pa pitanja ima ${code("3 × 4 = 12")}. Samo pet ima odgovor „sme“.` });
      f.push({ at: calls.length, s, strip: true, bad, answer: bad < 0 ? "red poziva je ispravan" : `${bad + 1}. poziv nije na redu`, say: bad < 0
        ? "Ovaj red poziva je ispravan. Ali i to bi bilo dobro znati pre pokretanja, jer ceo odgovor već piše u kodu."
        : `Da je ${bad + 1}. poziv pogrešan, piše u samom kodu i ne zavisi ni od kakvog podatka. Pitanje je samo da li će se to otkriti levo ili desno.` });
      return f;
    },
    draw(f, { calls }) {
      const m = chips(calls, f.at), on = (e) => ({ labelSize: 13, state: f.edge === e ? "active" : "idle" });
      for (const s of STATES) m.push(...box(s, G[s], NAME[s], { size: 15, lines: s === "LoggedIn" ? ["pošalji: ostaje"] : [], state: f.s === s ? (f.no ? "compare" : "active") : f.from === s ? "seen" : "idle" }));
      m.push(...wire("e1", G.Closed, G.Open, { label: "otvori", shift: -12, ...on("Closedotvori") }), ...wire("e2", G.Open, G.Closed, { label: "zatvori", shift: -12, labelDy: 18, ...on("Openzatvori") }), ...wire("e3", G.Open, G.LoggedIn, { label: "prijavi", ...on("Openprijavi") }));
      const st = { state: f.edge === "LoggedInzatvori" ? "active" : "idle" };
      m.push(mark.link("b1", 645, 149, 645, 182, st), mark.link("b2", 645, 182, 115, 182, st), mark.link("b3", 115, 182, 115, 149, { arrow: true, ...st }), mark.text("bn", 380, 175, "zatvori", { anchor: "middle", size: 13 }));
      if (f.no) m.push(mark.text("no", G[f.s].x + 85, 80, "nije na redu", { anchor: "middle", size: 13, cls: "strong" }));
      if (f.table) {
        CALLS.forEach((c, k) => m.push(mark.text(`h${k}`, 263 + k * 134, 212, c, { anchor: "middle", size: 13, cls: "strong" })));
        STATES.forEach((s, r) => { m.push(mark.text(`r${r}`, 30, 239 + r * 32, NAME[s], { size: 13 })); CALLS.forEach((c, k) => m.push(mark.cell(`t${r}_${k}`, 200 + k * 134, 220 + r * 32, 126, 27, NEXT[s][c] ? NAME[NEXT[s][c]] : "ne sme", { size: 12, state: NEXT[s][c] ? "found" : "seen" }))); });
      }
      if (f.strip) {
        const P = [["pisanje koda", "red poziva je već zapisan"], ["prevođenje", "niko još nije oštećen"], ["rad kod korisnika", "poruka se stvarno šalje"]].map(([t, l], i) => ({ t, l, b: { x: 30 + i * 250, y: 220, w: 200, h: 56 } }));
        P.forEach(({ t, l, b }, i) => m.push(...box(`p${i}`, b, t, { lines: [l], state: f.bad < 0 ? "idle" : i < 2 ? "found" : "compare" })));
        m.push(...wire("p01", P[0].b, P[1].b), ...wire("p12", P[1].b, P[2].b), mark.text("pq", 380, 314, f.bad < 0 ? "ovaj put nema šta da se otkrije" : `gde će se otkriti ${f.bad + 1}. poziv?`, { anchor: "middle", size: 15, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 1. zastavice ----------
  /** Kao src/flags.rs, uz server koji pamti samo prijavu na tekućoj vezi. */
  const flagWalk = (calls) => {
    let o = false, l = false, real = false, refused = 0; const log = [];
    return calls.map((c) => {
      const err = c === "otvori" ? (o ? "već otvorena" : null) : !o ? "nije otvorena" : c === "prijavi" ? (l ? "već prijavljena" : null) : c === "pošalji" ? (l ? null : "nije prijavljena") : null;
      const stale = l && !real;
      if (err) refused++;
      else {
        if (c === "otvori") o = true; if (c === "zatvori") { o = false; real = false; } if (c === "prijavi") l = real = true;
        log.push({ t: LINE[c], lost: c === "pošalji" && !real });
      }
      return { o, l, real, err, stale, refused, log: [...log], lost: !err && c === "pošalji" && !real };
    });
  };
  const COMBO = [[false, false, "zatvorena"], [true, false, "otvorena"], [false, true, "nema smisla"], [true, true, "prijavljena"]];
  const FLAG_HL = { otvori: ["self.is_open = true;"], prijavi: ["self.is_logged_in = true;"], pošalji: ['self.wire.push(format!("SEND {}: {text}", self.user));'], zatvori: ["self.is_open = false;"] };
  const flags = {
    id: "zastavice", tab: "1. Zastavice", name: "Zastavice", file: "flags", title: "Dve zastavice i provera u svakoj metodi", height: 300,
    time: "O(1) po pozivu", space: "O(1)",
    lead: "<code>is_open</code> i <code>is_logged_in</code>: svaka metoda prvo pita dokle se stiglo. Ko god doda metodu ili prelaz, mora da se seti obe.",
    pro: "Nema novih tipova; sve veze su isti tip, pa lako staju u polje ili u niz", con: "Četiri kombinacije za tri stanja, i greška koja se vidi tek kad taj put stvarno radi",
    article: [
      ["Zašto se ovako počinje", `
        <p>Svaka zastavica odgovara na jednostavno pitanje, i svaka provera je jedan <code>if</code>. Kod je čitljiv, i za put „otvori, prijavi, pošalji“ radi bez greške.</p>`],
      ["Gde je tačno propust", `
        <p>U <code>close</code>. On ugasi <code>is_open</code>, a <code>is_logged_in</code> ostavi upaljenu. Dok je veza zatvorena, to se ne primećuje: <code>send</code> prvo pita za <code>is_open</code> i odbije. Kad se veza opet otvori, obe zastavice su upaljene, pa program veruje u prijavu koju server ne poznaje.</p>
        <p>Posledica ima dva lica. <code>send</code> vrati <code>Ok</code>, a server poruku odbaci. A ako se programer seti i pozove <code>login</code>, dobije „već prijavljena“, iako nije.</p>`],
      ["Četiri kombinacije, tri stanja", `
        <p>Dva <code>bool</code> polja imaju četiri kombinacije. „Zatvorena, a prijavljena“ ne znači ništa, ali tip je dozvoljava. Treća zastavica bi broj podigla na osam. Polje <code>user</code> ima isti problem: u njemu i posle zatvaranja piše ime.</p>`],
      ["Šta dodatna provera ne rešava", `
        <p>Propust se popravlja jednim redom u <code>close</code>. Ali ništa ne kaže gde je sledeći. Test ga nalazi samo ako prođe baš kroz zatvaranje i ponovno otvaranje. Osim toga, i ispravna provera javlja grešku u kodu tek dok program radi, a pozivalac sa njom tada ne može mnogo: ne može sam sebe da ispravi.</p>`],
      ["Kada su zastavice u redu", `
        <p>Kad su činjenice nezavisne i svaka kombinacija nešto znači: „bez odlaganja“ i „sa potvrdom prijema“ su osobine veze, a ne koraci kroz koje ona prolazi.</p>`],
    ],
    frames({ calls }) {
      const t = flagWalk(calls), zero = { o: false, l: false, real: false, refused: 0, log: [] }, f = [{ at: -1, ...zero, hl: ["is_open: bool,", "is_logged_in: bool,"], say: "Obe zastavice su ugašene. Dve zastavice daju četiri kombinacije, a stanja su tri: jedna kombinacija je višak." }];
      calls.forEach((c, i) => {
        const x = t[i];
        f.push({ at: i, ...x, hl: x.err ? [`pub fn ${FN[c]}(`] : FLAG_HL[c], say: x.err
          ? x.err === "već prijavljena" && x.stale ? `${code("login")} odbija ispravnu prijavu: zastavica je ostala upaljena od prethodne veze, a server na ovoj nikog nije prijavio.` : `${code(FN[c])} proveri zastavice i vrati ${code(`Err("${x.err}")`)}. Greška u kodu se vidi tek sada, dok program radi.`
          : x.lost ? `Obe zastavice su upaljene, pa provera prolazi i ${code("send")} vraća ${code("Ok")}. Na ovoj vezi se niko nije prijavio, i <b>server poruku odbacuje</b>.`
          : c === "zatvori" && x.l ? `${code("close")} gasi samo ${code("is_open")}. Nastala je kombinacija koja nema smisla: zatvorena, a prijavljena. Za sada se to nigde ne vidi.`
          : c === "otvori" && x.l ? `Veza je nova, ali ${code("is_logged_in")} je ostala od stare. Program sada misli da je prijavljen.`
          : c === "pošalji" ? `Obe provere prolaze. Server zna ko šalje, i poruka stiže.` : `${code(FN[c])} prolazi proveru i menja zastavicu. Server dobija ${code(LINE[c])}.` });
      });
      const e = t.at(-1), n = count(e.log).lost, ans = report(e.log, e.refused);
      f.push({ at: calls.length, ...e, err: null, end: true, answer: ans, hl: ["pub fn run(calls: &[&str]) -> (Vec<String>, usize) {"], say: n ? `Izgubljenih poruka: ${code(n)}. Program za njih ima ${code("Ok")}, a ništa nije prijavljeno ni pri prevođenju ni u radu.`
        : t.some((x) => x.stale && x.err === "već prijavljena") ? `Ishod: ${code(ans)}. Među odbijenim pozivima je i ispravna prijava: zaostala zastavica je pogrešila umesto programera.`
        : e.refused ? `Ishod: ${code(ans)}. Odbijeni pozivi su greške u samom programu, a saznalo se tek kad je pokrenut.` : `Ovaj put je sve prošlo. Da li bi i neki drugi redosled, ne vidi se dok se ne pokrene.` });
      return f;
    },
    draw(f, { calls }) {
      const m = chips(calls, f.at), bad = f.l && !f.real;
      m.push(label("lz", 24, 72, "program pamti"), label("lk", 262, 72, "kombinacije"), ...server(f.log, !f.end && !f.err));
      m.push(mark.cell("o", 24, 82, 214, 36, `is_open: ${f.o}`, { size: 14, state: f.o ? "seen" : "idle" }), mark.cell("l", 24, 126, 214, 36, `is_logged_in: ${f.l}`, { size: 14, state: bad ? "compare" : f.l ? "seen" : "idle" }), mark.cell("u", 24, 170, 214, 36, `user: "${f.l ? "ana" : ""}"`, { size: 14, state: bad ? "compare" : "idle" }));
      COMBO.forEach(([o, l, n], i) => { const here = f.o === o && f.l === l; m.push(...box(`k${i}`, { x: 262 + (i % 2) * 120, y: 82 + Math.floor(i / 2) * 64, w: 114, h: 58 }, n, { size: 13, lines: [`${Number(o)} ${Number(l)}`], state: here ? (bad ? "compare" : "active") : i === 2 ? "ghost" : "idle" })); });
      if (f.err) m.push(mark.cell("err", 24, 222, 352, 34, `${FN[calls[f.at]]}: Err("${f.err}")`, { size: 14, state: "compare" }));
      if (f.lost && !f.end) m.push(mark.cell("err", 24, 222, 352, 34, "send: Ok(()), a poruka je odbačena", { size: 14, state: "compare" }));
      m.push(mark.text("sum", 24, 284, report(f.log, f.refused), { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. stanje u tipu ----------
  const SRC = { otvori: "let c = c.open();", prijavi: 'let mut c = c.login("ana")?;', pošalji: 'c.send("zdravo");', zatvori: "let c = c.close();" };
  const SIG = { otvori: "pub fn open(mut self) -> Connection<Open> {", prijavi: "pub fn login(mut self, user: &str)", pošalji: "pub fn send(&mut self, text: &str) {", zatvori: "pub fn close(mut self) -> Connection<Closed> {" };
  const HOME = { otvori: "impl Connection<Closed> {", prijavi: "impl Connection<Open> {", pošalji: "impl Connection<LoggedIn> {", zatvori: "impl<S: Online> Connection<S> {" };
  // Poruke su prepisane iz rustc 1.91, bez završetka „in the current scope“, odnosno „but its trait bounds...“.
  const rustc = (s, c) => (c === "zatvori" ? "error[E0599]: the method `close` exists for struct `Connection<Closed>`, but ..." : `error[E0599]: no method named \`${FN[c]}\` found for struct \`Connection<${s}>\``);
  const T = { Closed: { x: 430, y: 74, w: 240, h: 52 }, Open: { x: 430, y: 166, w: 240, h: 52 }, LoggedIn: { x: 430, y: 258, w: 240, h: 52 } };
  const typed = {
    id: "tip", tab: "2. Stanje u tipu", name: "Stanje u tipu", file: "typestate", title: "Svako stanje je drugi tip, sa svojim metodama", height: 366, best: true,
    time: "O(1) po pozivu", space: "O(1)",
    lead: "<code>Connection&lt;Open&gt;</code> nema metodu <code>send</code>. Nije zabranjena proverom, nego ne postoji. Pogrešan redosled zato staje kod prevodioca.",
    pro: "Pogrešan redosled se ne prevodi, a u metodama nema nijedne provere stanja", con: "Stanje mora da se zna dok se kod piše; tip se širi kroz potpise i polja",
    article: [
      ["Ideja", `
        <p>Stanje je parametar tipa. <code>open</code> piše u <code>impl Connection&lt;Closed&gt;</code>, <code>login</code> u <code>impl Connection&lt;Open&gt;</code>, a <code>send</code> u <code>impl Connection&lt;LoggedIn&gt;</code>. Svaki blok sadrži tačno strelice koje izlaze iz tog stanja. Strelica koja ne sme da postoji nije nigde napisana.</p>`],
      ["Prelaz potroši staru vrednost", `
        <p><code>open(mut self)</code> uzima vezu po vrednosti i vraća drugu, drugog tipa. Bez toga bi stara promenljiva i dalje postojala, i neko bi mogao da šalje preko veze koja je zatvorena. Ovako je stara potrošena, i upotreba je greška <code>E0382</code>: <i>use of moved value</i>. <b>Tip čuva redosled, a vlasništvo čuva da postoji samo jedno stanje.</b> Treba oboje.</p>
        <p><code>send</code> ne menja stanje, pa uzima <code>&amp;mut self</code>.</p>`],
      ["Gde je nestao propust iz prvog rešenja", `
        <p><code>close</code> vraća <code>Connection&lt;Closed&gt;</code>, a staro stanje, zajedno sa <code>LoggedIn { user }</code>, odbacuje. Nema zastavice koja bi zaostala, jer nema ni zastavice.</p>`],
      ["Polje ili PhantomData", `
        <p>Ovde stanje stoji kao obično polje, <code>state: S</code>. <code>Closed</code> i <code>Open</code> su prazne strukture i zauzimaju nula bajtova, a <code>LoggedIn</code> nosi ime, koje postoji samo dok je neko prijavljen. Test <code>sizes</code> potvrđuje: prve dve veze su velike koliko i sam <code>Vec</code>, a treća je veća za jedan <code>String</code>.</p>
        <p><code>PhantomData&lt;S&gt;</code> treba kad vrednosti tipa <code>S</code> nema, na primer kad je stanje <code>enum Open {}</code> bez varijanti, ili kad sva stanja nose iste podatke. Strukturu sa parametrom koji se nigde ne koristi prevodilac odbija (<code>E0392</code>), pa <code>PhantomData</code> služi kao oznaka bez veličine. Čim jedno stanje ima svoj podatak, polje je jednostavnije.</p>`],
      ["Zamke", `
        <ul><li><b>Prelaz koji ne uspe proguta vezu.</b> <code>login</code> je uzeo <code>self</code>, pa mora i da ga vrati u grešci: <code>Err((self, EmptyName))</code>. Vidi sliku u tabu „Dublje“.</li>
        <li><b><code>c = c.open()</code> ne radi.</b> Promenljiva ne može da promeni tip, pa je to <code>E0308</code>. Piše se novo <code>let</code>, a petlja koja menja stanje traži treće rešenje.</li>
        <li><b>Zaboravljeno <code>let</code>.</b> Red <code>c.open();</code> potroši vezu i baci rezultat. <code>#[must_use]</code> na strukturi to prijavi kao upozorenje.</li>
        <li><b><code>Drop</code> na vezi.</b> Iz tipa koji ima <code>Drop</code> ne mogu da se iznesu polja (<code>E0509</code>), pa prelaz ne može da ih preda dalje. A <code>Drop</code> samo za jedno stanje ne postoji (<code>E0366</code>). Čišćenje zato pripada polju, kao na stranici <a href="../raii_guard/index.html">RAII guard</a>.</li></ul>`],
      ["Zapečaćen trait", `
        <p><code>close</code> važi za dva stanja, pa stoji u <code>impl&lt;S: Online&gt;</code>. <code>Online</code> nasleđuje <code>Sealed</code> iz privatnog modula, i tuđ <code>impl Online for Mine</code> se ne prevodi (<code>E0277</code>). Ni bez toga niko spolja ne bi napravio <code>Connection&lt;Mine&gt;</code>, jer su polja privatna. Pečat dodaje da spisak stanja ostaje tvoj: u <code>Online</code> smeš kasnije da dodaš metodu, a da ne polomiš tuđ kod.</p>`],
    ],
    frames({ calls }) {
      const bad = firstBad(calls), t = walk(calls), f = [{ at: -1, s: "Closed", hl: ["pub fn new() -> Self {"], say: `Levo je program, a desno su tri tipa i metode koje svaki ima. ${code("new")} daje ${code("Connection<Closed>")}. Program još nije pokrenut: čita ga prevodilac.` }];
      const upto = bad < 0 ? calls.length : bad;
      for (let i = 0; i < upto; i++) {
        const { from, s } = t[i], c = calls[i];
        f.push({ at: i, s, from, edge: from + c, hl: [SIG[c]], say: c === "pošalji" ? `${code("c")} je ${code("Connection<LoggedIn>")}, a taj tip ima ${code("send")}. Tip ostaje isti.`
          : `${code(`Connection<${from}>`)} ima ${code(FN[c])}. ${c === "zatvori" && from === "LoggedIn" ? "Iz njega izlazi zatvorena veza, a prijava je odbačena zajedno sa starom vrednošću." : `Poziv potroši staru vrednost i vrati ${code(`Connection<${s}>`)}.`}` });
      }
      if (bad < 0) {
        const log = t.at(-1).log, ans = `prevodi se, stiglo: ${count(log).got}`;
        f.push({ at: calls.length, s: t.at(-1).s, end: true, answer: ans, hl: ["pub struct Connection<S> {"], say: "Svaki poziv ima svoju metodu, pa se program prevodi. Dok radi, više nema šta da se pita o redosledu." });
        return f;
      }
      const c = calls[bad], s = t[bad].s;
      f.push({ at: bad, s, no: true, hl: [HOME[c]], say: `${code(`Connection<${s}>`)} nema ${code(FN[c])}. ${c === "zatvori" ? `${code("close")} postoji samo za stanja koja su ${code("Online")}, a ${code("Closed")} nije.` : "Metoda je napisana samo u istaknutom bloku, za drugo stanje."} <b>Program se ne prevodi.</b>` });
      const lost = count(flagWalk(calls).at(-1).log).lost;
      f.push({ at: bad, s, no: true, stop: true, answer: `ne prevodi se: ${bad + 1}. poziv, E0599`, hl: ["state: S,"], say: `Nema programa koji bi se pokrenuo, pa server nije dobio ništa. ${lost ? "Sa zastavicama se isti kod preveo i izgubio poruku." : "Sa zastavicama se isti kod preveo, i greška se javila tek u radu."} Poruka pokazuje tačan red, a popravka se piše odmah.` });
      return f;
    },
    draw(f, { calls }) {
      const m = [label("lp", 24, 28, f.stop ? "program koji ne postoji" : f.end ? "preveden program" : "program, čita ga prevodilac"), label("lt", 430, 28, "tipovi i njihove metode")];
      ["let c = Connection::new();", ...calls.map((c) => SRC[c])].forEach((l, k) => { const i = k - 1; m.push(mark.cell(`p${k}`, 24, 42 + k * 38, 300, 32, l, { size: 14, state: i === f.at ? (f.no ? "compare" : "active") : f.stop || (f.no && i > f.at) ? "ghost" : i < f.at ? (f.end ? "found" : "seen") : "idle" })); });
      const L = { Closed: "open", Open: "login, close", LoggedIn: "send, close" };
      for (const s of STATES) m.push(...box(s, T[s], `Connection<${s}>`, { lines: [L[s]], state: s === f.s ? (f.no ? "compare" : f.end ? "found" : "active") : s === f.from ? "seen" : "idle" }));
      const on = (e) => ({ state: f.edge === e ? "active" : "idle" });
      m.push(mark.link("w1", 480, 129, 480, 162, { arrow: true, ...on("Closedotvori") }), mark.text("w1n", 490, 150, "open", { size: 12 }), mark.link("w2", 620, 163, 620, 130, { arrow: true, ...on("Openzatvori") }), mark.text("w2n", 576, 150, "close", { size: 12 }), mark.link("w3", 480, 221, 480, 254, { arrow: true, ...on("Openprijavi") }), mark.text("w3n", 490, 242, "login", { size: 12 }));
      m.push(mark.link("z1", 673, 284, 705, 284, on("LoggedInzatvori")), mark.link("z2", 705, 284, 705, 100, on("LoggedInzatvori")), mark.link("z3", 705, 100, 674, 100, { arrow: true, ...on("LoggedInzatvori") }), mark.text("zn", 712, 196, "close", { size: 12 }));
      if (f.no) m.push(mark.cell("e", 24, 322, 712, 34, rustc(f.s, calls[f.at]), { size: 14, state: "compare" }));
      if (f.end) m.push(mark.cell("e", 24, 322, 712, 34, "prevedeno; provera stanja u metodama: 0", { size: 14, state: "found" }));
      return m;
    },
  };

  // ---------- 3. enum ----------
  const ARMS = ["Closed, Open => Open", "Open, Login => LoggedIn", "LoggedIn, Send => ostaje", "Open | LoggedIn, Close => Closed", "ostalih sedam => Err(razlog)"];
  const ARM = { otvori: 0, prijavi: 1, pošalji: 2, zatvori: 3 }, CALL = { otvori: "Call::Open", prijavi: 'Call::Login("ana")', pošalji: 'Call::Send("zdravo")', zatvori: "Call::Close" };
  const OK_HL = { otvori: "(State::Closed, Call::Open) => {", prijavi: "(State::Open, Call::Login(user)) => {", pošalji: "(State::LoggedIn { user }, Call::Send(text)) => {", zatvori: "(State::Open | State::LoggedIn { .. }, Call::Close) => {" };
  const ERR_HL = { "nije otvorena": "(State::Closed, _) =>", "nije prijavljena": "(State::Open, Call::Send(_)) =>", "već otvorena": "(_, Call::Open) =>", "već prijavljena": "(_, Call::Login(_)) =>" };
  const runtime = {
    id: "enum", tab: "3. Enum", name: "Enum i match", file: "machine", title: "Stanje koje se sazna tek dok program radi", height: 340,
    time: "O(1) po pozivu", space: "O(1)",
    lead: "Ako pozivi stižu iz mreže, ili se veze u raznim stanjima čuvaju u istom nizu, tip ne može da zavisi od njih. Tada je stanje vrednost, ali <b>jedna</b>, a ne dve zastavice.",
    pro: "Radi za redosled i stanje koji se saznaju u radu; sve veze su jedan tip", con: "Pogrešan redosled je i dalje greška u radu, pa pozivalac mora da obradi Err",
    article: [
      ["Kada je ovo pravi izbor", `
        <ul><li>Stanje je pročitano iz baze ili fajla.</li>
        <li>Redosled određuje neko drugi: korisnik, druga strana u mreži, red čekanja.</li>
        <li>Više veza u raznim stanjima stoji u jednom <code>Vec</code> ili mapi.</li>
        <li>Veza stoji u polju strukture koja živi dugo, i stanje joj se menja iz petlje.</li></ul>
        <p>Pitanje za odluku: <b>može li se na ovom mestu u kodu reći u kom je stanju veza, a da se program ne pokrene?</b> Ako može, stanje ide u tip. Ako ne može, ide u <code>enum</code>.</p>`],
      ["Šta je ipak dobijeno u odnosu na zastavice", `
        <p>Kombinacija „zatvorena, a prijavljena“ ne može da se zapiše. <code>self.state = State::Closed</code> zameni celo stanje, pa ni ime ne može da zaostane. <code>match</code> traži odgovor za svaki par. Test <code>every_order</code> pušta sve nizove do šest poziva: izgubljenih poruka nema.</p>`],
      ["Šta nije dobijeno", `
        <p>Poziv van reda se i dalje prevodi. Odbijen je pouzdano i sa razlogom, ali tek kad se taj put izvrši. Ako pozivalac zanemari <code>Result</code>, prevodilac samo upozori.</p>`],
      ["Veza sa obrascem State", `
        <p>Ovo je isti oblik koji je izabran na stranici <a href="../../patterns/state/index.html">State</a>, i iz istog razloga: tamo radnje bira kupac. Pravilo se nije promenilo, promenilo se ko zna redosled.</p>`],
    ],
    frames({ calls }) {
      const t = walk(calls), f = [{ at: -1, s: "Closed", refused: 0, log: [], hl: ["pub enum State {"], say: "Stanje je jedna vrednost. Pozivi sada stižu spolja, jedan po jedan, i program ne zna koji je sledeći." }];
      calls.forEach((c, i) => {
        const x = t[i], why = reason(x.from, c);
        f.push({ at: i, ...x, arm: x.ok ? ARM[c] : 4, why: x.ok ? null : why, hl: [x.ok ? OK_HL[c] : ERR_HL[why]], say: x.ok
          ? c === "zatvori" && x.from === "LoggedIn" ? `Celo stanje se menja u ${code("Closed")}. Ime je nestalo zajedno sa starom varijantom, pa nema šta da zaostane.` : c === "pošalji" ? `Grana ${code("(LoggedIn, Send)")} dobija i ime, pravo iz stanja. Poruka stiže.` : `Par ${code(`(${x.from}, ${CALL[c].slice(6).replace(/\(.*/, "")})`)} je dozvoljen. Novo stanje je ${code(x.s)}.`
          : `Par nije dozvoljen, i grana vraća ${code(`Err("${why}")`)}. Ništa nije poslato serveru, a pozivalac zna razlog.` });
      });
      const e = t.at(-1), ans = report(e.log, e.refused);
      f.push({ at: calls.length, ...e, hl: ["if conn.apply(call).is_err() {"], answer: ans, say: `Ishod: ${code(ans)}. ${e.refused ? "Ništa se nije izgubilo, ali se greška u redosledu otkrila tek u radu." : "Svaki poziv je bio na redu."}` });
      f.push({ at: calls.length, ...e, more: true, hl: ["pub struct Connection {"], answer: ans, say: `Ovo stanje u tipu ne ume: tri veze u raznim stanjima, u istom ${code("Vec")}. Za njega su ${code("Connection<Open>")} i ${code("Connection<Closed>")} različiti tipovi.` });
      return f;
    },
    draw(f, { calls }) {
      const m = chips(calls, f.at), c = calls[f.at];
      m.push(label("ls", 24, 72, "state"), label("la", 256, 72, "match (state, call)"), ...server(f.log, f.arm != null && f.arm < 4));
      m.push(...box("st", { x: 24, y: 82, w: 208, h: 54 }, `State::${f.s}`, { lines: f.s === "LoggedIn" ? ['user: "ana"'] : [], state: f.why ? "compare" : f.arm != null ? "active" : "seen" }), label("lc", 24, 160, "poziv"), mark.cell("call", 24, 168, 208, 34, f.arm != null ? CALL[c] : "nema", { size: 14, state: f.arm != null ? "active" : "ghost" }));
      ARMS.forEach((a, i) => m.push(mark.cell(`a${i}`, 256, 82 + i * 34, 246, 29, a, { size: 12, state: f.arm === i ? (i === 4 ? "compare" : "active") : "idle" })));
      m.push(mark.text("rs", 24, 238, f.why ? `Err("${f.why}")` : `odbijeno: ${f.refused}`, { size: 14, cls: f.why ? "strong" : "" }));
      if (f.more) m.push(label("lv", 24, 278, "Vec<Connection>"), ...["Closed", "LoggedIn", "Open"].map((s, i) => mark.cell(`v${i}`, 24 + i * 244, 288, 224, 38, `State::${s}`, { size: 14, state: "found" })));
      return m;
    },
  };

  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: stanje u tipu",
    verdict: () => `<p>Redosled poziva je ovde napisan u kodu, pa može i da se proveri bez pokretanja. Stanje u tipu to jedino i radi: ista greška koja kod zastavica izgubi poruku, a kod <code>enum</code>-a vrati <code>Err</code>, ovde nema ni program u kome bi se desila.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim se stanje saznaje u radu. Red iz baze, veze u raznim stanjima u istom <code>Vec</code>, pozivi koje bira korisnik: uzmi <code>enum</code>. To nije slabija verzija, nego jedina koja odgovara na to pitanje.</li>
      <li><b>I gde još:</b> kad vezu drži dugotrajna struktura. Parametar <code>S</code> se tada širi na nju, pa na sve što nju koristi.</li>
      <li><b>Zastavice</b> ostaju za osobine koje su nezavisne jedna od druge.</li>
      <li><b>Brzina nije merena.</b> Veličina jeste potvrđena testom: stanje bez podataka ne dodaje nijedan bajt.</li></ul>`,
    article: [
      ["Ista greška, tri ishoda", `
        <table><thead><tr><th>program</th><th>zastavice</th><th>stanje u tipu</th><th>enum</th></tr></thead><tbody>
        <tr><td>otvori, prijavi, pošalji, zatvori, otvori, pošalji</td><td>vraća <code>Ok</code>, poruka izgubljena</td><td>ne prevodi se (<code>E0599</code>)</td><td><code>Err</code> u radu</td></tr>
        <tr><td>otvori, pošalji</td><td><code>Err</code> u radu</td><td>ne prevodi se (<code>E0599</code>)</td><td><code>Err</code> u radu</td></tr>
        <tr><td>zatvorena pa otvorena veza, nova prijava</td><td>odbijena, „već prijavljena“</td><td>radi</td><td>radi</td></tr>
        <tr><td>upotreba stare promenljive posle prelaza</td><td>stara i nova su isto</td><td>ne prevodi se (<code>E0382</code>)</td><td>stara i nova su isto</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>zastavice</th><th>stanje u tipu</th><th>enum</th></tr></thead><tbody>
        <tr><td>nov poziv „odjavi“</td><td>metoda sa dve provere; mora da ugasi pravu zastavicu</td><td>jedna metoda u <code>impl Connection&lt;LoggedIn&gt;</code></td><td>varijanta i grane; prevodilac traži odgovor za <code>Open</code> i <code>LoggedIn</code></td></tr>
        <tr><td>novo stanje „šifrovana“ pre prijave</td><td>treća zastavica, osam kombinacija</td><td>nov tip; <code>login</code> se seli na njega, i svaki stari <code>open().login(...)</code> prestaje da se prevodi</td><td>varijanta; prevodilac traži deo odgovora</td></tr>
        <tr><td>podatak samo dok je prijavljena</td><td>polje koje postoji uvek</td><td>polje u <code>LoggedIn</code></td><td>polje u varijanti</td></tr>
        <tr><td>stanje iz baze</td><td>dve kolone</td><td>ne može samo; treba <code>enum</code> na ulazu</td><td>pravo iz teksta u varijantu</td></tr>
        <tr><td>sto veza u jednom <code>Vec</code></td><td>može</td><td>ne može samo (<code>E0308</code>)</td><td>može</td></tr>
        <tr><td>veza kao polje servisa</td><td>bez izmena</td><td>servis dobija parametar, ili drži samo jedno stanje</td><td>bez izmena</td></tr></tbody></table>
        <p>„Deo odgovora“ u drugom redu je stvarna slabost našeg <code>enum</code>-a: grane <code>(_, Call::Open)</code> i <code>(_, Call::Login(_))</code> progutaju i novo stanje, pa bi „šifrovana“ na prijavu odgovorila „već prijavljena“. Zašto je <code>_</code> opasan, piše na stranici <a href="../match_exhaustive/index.html">Exhaustive match</a>.</p>`],
      ["Iz stvarnih biblioteka", `
        <p>Paket <code>rustls</code>: dokumentacija za <a href="https://docs.rs/rustls/latest/rustls/struct.ConfigBuilder.html" target="_blank" rel="noopener"><code>ConfigBuilder</code></a> kaže da koristi baš ovaj obrazac, da se pri prevođenju obezbedi da je svaki obavezan deo podešavanja zadat tačno jednom. Stanja se zovu <code>WantsVersions</code>, <code>WantsVerifier</code>, <code>WantsClientCert</code> i <code>WantsServerCert</code>.</p>
        <p>U standardnoj biblioteci se vidi polovina koja se lako zaboravi: <a href="https://doc.rust-lang.org/std/io/struct.BufWriter.html#method.into_inner" target="_blank" rel="noopener"><code>BufWriter::into_inner(self)</code></a> može da ne uspe, i tada vraća <code>IntoInnerError</code>, iz kog se <code>BufWriter</code> dobija nazad. To je isto što radi naš <code>login</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Poseban tip za svako stanje,</b> <code>ClosedConnection</code>, <code>OpenConnection</code>, bez parametra. Ista ideja i ista zaštita. Zajedničke metode i polja se tada pišu za svaki tip posebno.</li>
        <li><b>Zatvorenje umesto prijave,</b> <code>open.with_login("ana", |c| c.send("zdravo"))</code>. Zgodno kad prijava traje koliko i jedan blok; nezgodno čim nadživi funkciju.</li>
        <li><b>Ispravljene zastavice.</b> Jedan red u <code>close</code> uklanja ovu grešku, ali ne i mesto za sledeću.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const COLS = [["Closed", "state: 0 B", "24 bajta", "open"], ["Open", "state: 0 B", "24 bajta", "login"], ["LoggedIn", "user: 24 B", "48 bajtova", "send"]];
  const parts = {
    label: "Od čega se sastoji svaki od tri tipa", height: 262,
    frames: () => [
      { on: 0, say: "<code>Connection&lt;Closed&gt;</code> drži samo <code>wire</code>. <code>Closed</code> je struktura bez polja, pa ne zauzima ništa." },
      { on: 1, say: "<code>Connection&lt;Open&gt;</code> je iste veličine. Razlika postoji samo za prevodioca: ovaj tip ima <code>login</code>, a nema <code>open</code>." },
      { on: 2, say: "<code>Connection&lt;LoggedIn&gt;</code> nosi i ime. Kod ostala dva nema praznog polja za njega, pa ne može greškom ni da se pročita." },
      { on: 3, say: "Ono što važi za više stanja piše se jednom: <code>impl&lt;S: Online&gt;</code> za <code>close</code>, a <code>impl&lt;S&gt;</code> za <code>wire</code>, u svakom stanju." },
    ],
    draw(f) {
      const m = [];
      COLS.forEach(([s, st, size, fn], i) => {
        const x = 20 + i * 246, on = f.on === i;
        m.push(mark.cell(`b${i}`, x, 16, 228, 138, "", { state: on ? "active" : "idle" }), mark.text(`t${i}`, x + 114, 42, `Connection<${s}>`, { anchor: "middle", size: 14, cls: "strong" }), mark.cell(`w${i}`, x + 14, 56, 200, 34, "wire: 24 B", { size: 14, state: "seen" }), mark.cell(`s${i}`, x + 14, 100, 200, 34, st, { size: 14, state: i === 2 ? (on ? "found" : "seen") : "ghost" }));
        m.push(mark.text(`z${i}`, x + 114, 176, size, { anchor: "middle", size: 14 }), mark.text(`f${i}`, x + 114, 198, `samo ovde: ${fn}`, { anchor: "middle", size: 13 }));
      });
      if (f.on === 3) m.push(mark.cell("all", 20, 214, 228, 34, "impl<S>: wire", { size: 13, state: "active" }), mark.cell("two", 266, 214, 474, 34, "impl<S: Online>: close", { size: 13, state: "active" }));
      return m;
    },
  };
  const F = { o: { x: 20, y: 24, w: 210, h: 58 }, l: { x: 300, y: 24, w: 150, h: 58 }, g: { x: 530, y: 24, w: 210, h: 58 }, e: { x: 530, y: 122, w: 210, h: 58 } };
  const moved = {
    label: "Prelaz uzima staru vrednost; kad ne uspe, mora da je vrati", height: 250,
    frames: () => [
      { ok: true, code: 'let logged = open.login("ana")?;', say: "Uspešan prelaz: <code>login</code> uzme <code>open</code> po vrednosti i vrati prijavljenu vezu." },
      { ok: true, dead: true, code: "error[E0382]: use of moved value: `open`", say: "Ko posle toga napiše <code>open.close()</code>, dobije ovu poruku. Postoji samo jedna veza, i ona je sada <code>logged</code>." },
      { err: "EmptyName", lost: true, code: "fn login(self, ..) -> Result<_, EmptyName>", say: "A kad prijava ne uspe? Ako greška nosi samo razlog, veza je nestala unutar <code>login</code>. Server i dalje čeka, a pozivalac nema čime da je zatvori." },
      { err: "(open, EmptyName)", back: true, code: "fn login(self, ..) -> Result<_, (Self, EmptyName)>", say: "Zato greška nosi i staru vezu, u starom stanju. Pozivalac bira: nova prijava ili <code>close</code>." },
    ],
    draw(f) {
      const m = [...box("o", F.o, "open", { lines: ["Connection<Open>"], state: f.back ? "found" : f.dead || f.lost ? "compare" : "ghost" }), ...box("l", F.l, "login(self)", { state: "active" }), ...box("g", F.g, "logged", { lines: ["Connection<LoggedIn>"], state: f.ok ? "found" : "ghost" }), ...box("e", F.e, f.err ?? "Err", { lines: ["greška"], state: f.err ? (f.back ? "active" : "compare") : "ghost" })];
      m.push(...wire("ol", F.o, F.l, { state: "active" }), ...wire("lg", F.l, F.g, { state: f.ok ? "active" : "ghost" }), mark.link("le", 420, 85, 526, 142, { arrow: true, state: f.err ? "active" : "ghost" }));
      if (f.back) m.push(mark.link("r1", 527, 164, 125, 164, { state: "active" }), mark.link("r2", 125, 164, 125, 85, { arrow: true, state: "active" }), mark.text("rn", 280, 156, "veza se vraća", { anchor: "middle", size: 13 }));
      if (f.dead || f.lost) m.push(mark.text("x", 125, 106, f.dead ? "potrošeno" : "izgubljeno", { anchor: "middle", size: 13, cls: "strong" }));
      m.push(mark.cell("c", 20, 202, 720, 36, f.code, { size: 14, state: f.dead || f.lost ? "compare" : "seen" }));
      return m;
    },
  };
  const ROWS = [["zatvorena", "Closed"], ["prijavljena", "LoggedIn"], ["otvorena", "Open"]];
  const border = {
    label: "Stanje iz baze: enum na ulazu, tip posle njega", height: 236,
    frames: () => [
      { say: "U bazi su tri veze, svaka u svom stanju. Dok se kod piše, ne zna se koja je gde." },
      { bad: true, say: "Niz veza sa stanjem u tipu se ne prevodi: elementi niza moraju biti istog tipa, a ovo su tri različita." },
      { any: true, say: "Omotač <code>enum Any</code> ima po varijantu za svako stanje, i u njoj vezu tačnog tipa. <code>Any</code> je jedan tip, pa niz radi." },
      { any: true, hit: true, say: "Jedan <code>match</code> otkrije stanje, a u toj grani veza opet ima pravi tip. <code>send</code> se zove bez ijedne dalje provere." },
    ],
    draw(f) {
      const m = [label("l1", 20, 24, "baza"), label("l2", 230, 24, f.any ? "Vec<Any>" : f.bad ? "vec![...]" : "niz u programu"), label("l3", 560, 24, "posle match")];
      ROWS.forEach(([t, s], i) => {
        const y = 36 + i * 50, on = f.hit && i === 1;
        m.push(mark.cell(`r${i}`, 20, y, 150, 38, t, { size: 14 }), mark.cell(`v${i}`, 230, y, 260, 38, f.any ? `Any::${s}(...)` : f.bad ? `Connection<${s}>` : "?", { size: 14, state: on ? "active" : f.any ? "found" : f.bad ? "compare" : "ghost" }), mark.link(`w${i}`, 173, y + 19, 226, y + 19, { arrow: true, state: f.any || f.bad ? "active" : "ghost" }));
      });
      m.push(...box("s", { x: 560, y: 76, w: 180, h: 58 }, "conn.send(...)", { lines: ["Connection<LoggedIn>"], state: f.hit ? "found" : "ghost" }), mark.link("go", 493, 105, 556, 105, { arrow: true, state: f.hit ? "active" : "ghost" }));
      if (f.bad) m.push(mark.cell("e", 20, 190, 470, 34, "error[E0308]: mismatched types", { size: 14, state: "compare" }));
      return m;
    },
  };

  LC.start({
    title: "Typestate instead of runtime flags", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Svako stanje je drugi tip sa svojim metodama, pa se pogrešan redosled poziva ne prevodi, umesto da se proverava zastavicama.",
    input: {
      fields: [{ id: "calls", label: "pozivi", size: 46 }],
      presets: [
        { label: "Ponovno povezivanje bez prijave", values: { calls: "otvori prijavi pošalji zatvori otvori pošalji" } },
        { label: "Ispravan redosled", values: { calls: "otvori prijavi pošalji pošalji zatvori" } },
        { label: "Slanje pre prijave", values: { calls: "otvori pošalji prijavi pošalji" } },
        { label: "Nova prijava posle prekida", values: { calls: "otvori prijavi zatvori otvori prijavi pošalji" } },
        { label: "Dvostruko zatvaranje", values: { calls: "otvori zatvori zatvori" } },
      ],
      parse({ calls }) {
        const list = calls.trim().split(/[\s,]+/).filter(Boolean).map((c) => (c === "posalji" ? "pošalji" : c));
        const bad = list.find((c) => !CALLS.includes(c));
        if (bad) throw new Error(`„${bad}“ nije poziv: ${CALLS.join(", ")}.`);
        if (!list.length || list.length > 6) throw new Error("Za prikaz treba jedan do šest poziva.");
        return { calls: list };
      },
      random: (rnd) => ({ calls: Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => CALLS[Math.floor(rnd() * 4)]) }),
      // Zastavice se proveravaju po svom pravilu: zatvaranje ne gasi prijavu, a server je zaboravi.
      valid({ calls }, got, scene) {
        const sticky = scene.id === "zastavice";
        let open = false, logged = false, known = false, sent = 0, no = 0, lost = 0, first = 0;
        calls.forEach((c, i) => {
          let ok = true;
          if (c === "otvori" && !open) open = true;
          else if (c === "prijavi" && open && !logged) logged = known = true;
          else if (c === "pošalji" && open && logged) known ? sent++ : lost++;
          else if (c === "zatvori" && open) { open = known = false; if (!sticky) logged = false; }
          else ok = false;
          if (!ok) { no++; first ||= i + 1; }
        });
        if (scene.id === "zadatak") return got === (first ? `${first}. poziv nije na redu` : "red poziva je ispravan");
        if (scene.id === "tip") return got === (first ? `ne prevodi se: ${first}. poziv, E0599` : `prevodi se, stiglo: ${sent}`);
        return got === `stiglo: ${sent}, odbijeno: ${no}, izgubljeno: ${lost}`;
      },
    },
    scenes: [task, flags, typed, runtime],
    compare,
    deep: {
      title: "Typestate instead of runtime flags, dublje",
      figures: { "Rešenje": moved, "Struktura": parts, "Kad se primenjuje": border },
      article: [
        ["Problem", `
          <p>Neki objekti se koriste samo određenim redom: prvo otvori, pa se prijavi, pa šalji. Taj red obično piše u dokumentaciji, a objekat ga čuva proverama. Ko ga prekrši, sazna u radu, i to samo ako se pogrešan put izvrši i ako provera nije zastarela.</p>`],
        ["Rešenje", `
          <p>Svakom stanju daj poseban tip i na njega stavi samo metode koje tada smeju. Prelaz uzima staru vrednost i vraća novu. Redosled je time prepisan iz dokumentacije u potpise metoda, i čita ga prevodilac.</p>
          <p>Slika pokazuje drugu polovinu ideje: staro stanje mora da nestane kad prelaz uspe, i da se vrati kad ne uspe. Drugi deo se lako zaboravi.</p>`],
        ["Analogija", `
          <p>Ulazak u avion. Na šalteru predaješ kartu i dobijaš propusnicu za ukrcavanje, a na izlazu predaješ propusnicu i ulaziš. Na izlazu niko ne pita da li je prijava obavljena: ko ima propusnicu, prošao je šalter. A pošto se papir predaje, ne može dvaput da se upotrebi.</p>`],
        ["Struktura", `
          <ul><li><b>Stanja</b>: <code>Closed</code>, <code>Open</code>, <code>LoggedIn</code>. Tipovi koji su tu zbog imena, a podatak nose samo ako važi baš u tom stanju.</li>
          <li><b>Nosilac</b>: <code>Connection&lt;S&gt;</code>, sa zajedničkim poljima.</li>
          <li><b>Prelazi</b>: metode u <code>impl Connection&lt;Stanje&gt;</code> koje uzimaju <code>self</code>.</li>
          <li><b>Početak</b>: <code>new</code>, jedini način da se vrednost dobije spolja. Polja su privatna, inače bi svako mogao da upiše <code>state: Open</code>.</li></ul>
          <p>Veličine na slici važe za 64-bitni sistem.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Redosled koraka piše onaj ko koristi tvoj tip, u svom kodu: veza, transakcija, podešavanje uređaja, gradnja zahteva sa obaveznim delovima.</li>
          <li>Pogrešan redosled pravi štetu koja se teško primeti, kao izgubljena poruka.</li>
          <li>Stanja su malobrojna, a prelazi retko dobijaju nove strelice.</li></ul>
          <p>Ne primenjuje se samo kad stanje stiže spolja. Tada na ulaz ide <code>enum</code>, a iza njega, ako ima šta da se dobije, i stanje u tipu. Test <code>enum_around_typestate</code> radi ono što je na slici.</p>`],
        ["Kako se implementira", `
          <ol><li>Nacrtaj stanja i strelice. Svaka strelica je jedna metoda, a strelice koje nema se ne pišu.</li>
          <li>Napravi po jedan tip za stanje i stavi u njega samo podatke koji važe u njemu.</li>
          <li>Dodaj parametar <code>S</code> i polje <code>state: S</code>. Ako vrednosti nema, <code>PhantomData&lt;S&gt;</code>.</li>
          <li>Prelazi uzimaju <code>self</code>. Pozivi koji ne menjaju stanje uzimaju <code>&amp;self</code> ili <code>&amp;mut self</code>.</li>
          <li>Prelaz koji može da ne uspe vraća <code>Result&lt;Connection&lt;Novo&gt;, (Connection&lt;Staro&gt;, Error)&gt;</code>.</li>
          <li>Stavi <code>#[must_use]</code> na strukturu, a u testove po jedan <code>compile_fail</code> za svaku strelicu koja ne sme da postoji. Bez njih se ne bi primetilo da je neko dodao metodu u pogrešan blok.</li></ol>`],
        ["Čuvanje u polju strukture", `
          <p>Veza obično živi u nekom servisu, i tu obrazac počne da košta. Tri su izlaza:</p>
          <ul><li><b>Servis drži samo krajnje stanje</b>, <code>conn: Connection&lt;LoggedIn&gt;</code>. Prelazi se obave pre nego što servis nastane. Najjednostavnije, i najčešće dovoljno.</li>
          <li><b>Servis i sam dobija parametar</b>, <code>Service&lt;S&gt;</code>. Tada se parametar širi i dalje, na sve što drži servis.</li>
          <li><b>Servis drži <code>enum</code>.</b> Kad stanje treba da se menja iz <code>&amp;mut self</code>, poziv <code>self.conn.open()</code> se ne prevodi (<code>E0507</code>), jer bi polje ostalo prazno. Na njegovo mesto se prvo stavi nešto drugo, kao što radi <a href="../../concepts/mem-replace.html"><code>mem::replace</code></a>, ili se uzme treće rešenje.</li></ul>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pogrešan redosled se vidi pri prevođenju, na tačnom redu, a ne u dnevniku kod korisnika.</li>
          <li><b>Za:</b> u metodama nema provera, pa ni grešaka „nije prijavljena“ koje bi pozivalac morao da obradi.</li>
          <li><b>Protiv:</b> poruka kaže da metode nema, a ne da treba prvo da se prijavi. Razlog mora da piše u dokumentaciji tipa.</li>
          <li><b>Protiv:</b> dve grane koje završe u različitim stanjima ne mogu da se spoje u jednu promenljivu.</li>
          <li><b>Protiv:</b> tip ne zna šta se stvarno desilo. Ako server sam prekine vezu, <code>Connection&lt;LoggedIn&gt;</code> i dalje postoji. Zato bi u pravoj mreži i <code>send</code> vraćao <code>Result</code>. Tip čuva redosled u <i>tvom</i> kodu, a ne stanje spoljnog sveta.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/zero_sized/index.html"><b>Zero-sized types</b></a>: zašto <code>PhantomData</code> ne zauzima ni bajt.</li><li><a href="../../patterns/state/index.html"><b>State</b></a>: par ovoj stranici. Isti graf prelaza, ali stanje se menja i proverava dok program radi.</li>
          <li><a href="../../patterns/builder/index.html"><b>Builder</b></a>: kad su neki delovi obavezni, stanje u tipu može da sakrije <code>build</code> dok svi ne budu zadati.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: ista misao za podatke. Tip je dokaz da je provera prošla.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: i tamo se tip uvodi zbog značenja, a ne zbog podataka.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: zatvaranje koje ne može da se zaboravi. Stanje u tipu to samo po sebi ne daje.</li>
          <li><a href="../../concepts/konacni-automat.html"><b>Konačni automat</b></a>: stanja i prelazi kao opšti pojam.</li><li><a href="../const_generics/index.html"><b>Const generics for sizes</b></a>: broj u tipu, umesto stanja u tipu.</li><li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: najkraći slučaj: završna metoda potroši vrednost i vrati <code>Result</code>.</li><li><a href="../capability_token/index.html"><b>Capability token</b></a>: uslov za poziv kao posebna vrednost, a ne kao stanje u tipu.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://docs.rust-embedded.org/book/static-guarantees/typestate-programming.html" target="_blank" rel="noopener">Typestate Programming</a> u knjizi The Embedded Rust Book, <a href="https://doc.rust-lang.org/std/marker/struct.PhantomData.html" target="_blank" rel="noopener">PhantomData</a>, opisi grešaka <a href="https://doc.rust-lang.org/error_codes/E0599.html" target="_blank" rel="noopener">E0599</a> i <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a>, i <a href="https://rust-lang.github.io/api-guidelines/future-proofing.html" target="_blank" rel="noopener">zapečaćen trait</a> u Rust API Guidelines.</p>`],
      ],
    },
  });
})();
