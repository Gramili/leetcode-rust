// Take and replace instead of clone: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const NAMES = ["Open", "Sealed", "Sent"], WORDS = ["otvoren", "zatvoren", "poslat"];
  const list = (a) => (a.length ? a.join(", ") : "ništa");
  const total = (s) => `${WORDS[s.st]}, unutra: ${list(s.items)}${s.st === 2 ? `, kod ${s.code}` : ""}`;

  /** Prelaz kao u src; `null` znači odbijeno. */
  const next = (s, e) => {
    if (e.kind === "dodaj" && s.st === 0) return { ...s, items: [...s.items, e.arg] };
    if (e.kind === "zatvori" && s.st === 0 && s.items.length) return { ...s, st: 1 };
    if (e.kind === "pošalji" && s.st === 1) return { ...s, st: 2, code: e.arg };
    return null;
  };
  const why = (s, e) => (e.kind === "dodaj" ? (s.st === 1 ? "paket je već zatvoren" : "paket je već poslat")
    : e.kind === "zatvori" ? (s.st === 0 ? "paket je prazan" : "paket je već zatvoren") : s.st === 0 ? "paket još nije zatvoren" : "paket je već poslat");
  const EMPTY = { st: 0, items: [] };
  /** `loses`: odbijen događaj odnese stanje, kao u src/whole.rs. */
  const trace = (events, loses) => {
    let s = EMPTY, copied = 0;
    const steps = [], res = [];
    for (const e of events) {
      const to = next(s, e), moved = to && e.kind !== "dodaj";
      const step = { e, before: s, ok: !!to, moved, n: s.items.length, res: [...res], copiedBefore: copied };
      if (moved) copied += s.items.length;
      s = to ?? (loses ? EMPTY : s);
      res.push(!!to);
      steps.push({ ...step, after: s, resAfter: [...res], copied, lost: !to && loses && step.before.items.length > 0 });
    }
    return { steps, end: s, res, copied };
  };

  // ---------- zajednički crtež ----------
  const S = (i) => ({ x: 150 + i * 210, y: 30, w: 180, h: 58 }), OLD = { x: 8, y: 30, w: 122, h: 58 };
  const BUF = [{ x: 150, y: 148, w: 290, h: 46 }, { x: 462, y: 148, w: 290, h: 46 }];
  /** Sadržaj na hrpi: okvir sa tekstovima. `side` je levo ili desno mesto. */
  const buffer = (side, items, state, note) => {
    const b = BUF[side], m = [mark.cell(`b${side}`, b.x, b.y, b.w, b.h, "", { state: state === "ghost" ? "ghost" : "idle" })];
    items.forEach((t, i) => m.push(mark.cell(`t${side}_${i}`, b.x + 6 + i * 70, b.y + 6, 67, 34, t, { size: 13, state })));
    if (note) m.push(mark.text(`n${side}`, b.x + b.w / 2, b.y + 64, note, { anchor: "middle", size: 13 }));
    return m;
  };
  const END = [[240, 480], [400, 520], [430, 660]];
  const frame = (f, input) => {
    const m = [label("lm", 8, 176, "tekstovi"), label("le", 8, 258, "događaji"), mark.text("cnt", 752, 258, f.count, { anchor: "end", size: 15, cls: "strong" })];
    for (let i = 0; i < 3; i++) {
      const on = i === f.s.st;
      m.push(...box(`s${i}`, S(i), NAMES[i], { lines: on ? [`stvari: ${f.s.items.length}${i === 2 ? `, kod ${f.s.code}` : ""}`] : [], state: on ? f.mood ?? "active" : "idle" }));
      if (i) m.push(...wire(`w${i}`, S(i - 1), S(i), { state: f.s.st >= i ? "active" : "idle" }));
    }
    if (f.s.items.length) {
      m.push(...buffer(f.side, f.s.items, f.old ? "seen" : "found"));
      m.push(mark.link("own", S(f.s.st).x + 90, 90, END[f.s.st][f.side], 145, { arrow: true, state: "active" }));
    }
    if (f.local) {
      m.push(...box("old", OLD, f.local.name, { lines: [f.local.line], state: f.local.state ?? "active" }));
      if (f.local.items.length) {
        m.push(...buffer(f.local.side, f.local.items, f.local.gone ? "ghost" : "active", f.local.note));
        if (!f.local.gone && f.local.side === 0) m.push(mark.link("olds", 69, 90, 170, 145, { arrow: true, state: "active" }));
      }
    }
    if (f.free) m.push(...buffer(f.free.side, f.free.items, "ghost", "oslobođeno"));
    input.events.forEach((e, i) => {
      const r = f.res[i];
      m.push(mark.cell(`e${i}`, 8 + i * 125, 270, 118, 32, e.text, { size: 13, sub: r == null ? "" : r ? "prošlo" : "odbijeno", state: r == null ? (i === f.cur ? "active" : "idle") : r ? "found" : "compare" }));
    });
    return m;
  };
  const copies = (n) => `kopirano tekstova: ${n}`;

  // ---------- 0. zadatak ----------
  const P = { who: { x: 16, y: 40, w: 180, h: 62 }, slot: { x: 290, y: 40, w: 180, h: 62 }, mine: { x: 564, y: 40, w: 180, h: 62 } };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti sadržaj, novo stanje", height: 330,
    lead: "Paket se puni, zatvara i šalje. Pri svakom prelazu sadržaj treba da pređe iz starog stanja u novo, a paket je dostupan samo kroz <code>&amp;mut self</code>.",
    article: [
      ["Šta se tačno traži", `
        <p>Paket prima tri vrste događaja: <code>dodaj knjiga</code>, <code>zatvori</code> i <code>pošalji 71</code>, gde je 71 kod pošiljke. Dodaje se samo u otvoren paket, zatvara se samo paket koji nije prazan, a šalje samo zatvoren. Događaj koji ne odgovara stanju se <b>odbija</b>, i paket posle toga mora da bude isti kao pre.</p>`],
      ["Zašto je stanje enum", `
        <p>Kod pošiljke postoji tek kad je paket poslat. U strukturi bi to bio <code>Option&lt;u32&gt;</code>, i neko bi mogao da pročita kod otvorenog paketa. U enumu <code>Sent { items, code }</code> taj podatak van poslatog stanja ne postoji. Cena je što i sadržaj sada živi <i>unutar</i> stanja, pa sa svakim prelazom mora da se preseli.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Ne logika prelaza, nego jedan trenutak u sredini. Sadržaj je izvađen iz starog stanja, a novo još nije upisano. Šta je tada u polju <code>state</code>? Za lokalnu promenljivu je odgovor „ništa“, i Rust to dozvoljava, jer je prati sam. Za polje iza <code>&amp;mut</code> nije dozvoljeno: pozivalac je pozajmio <b>ceo</b> paket i računa da ga ceo i dobije nazad.</p>
        <pre><code>error[E0507]: cannot move out of `+"`self.state.items`"+` as enum variant `+"`Open`"+`
              which is behind a mutable reference</code></pre>
        <p>Ne pomaže ni to što bi polje bilo popunjeno već u sledećem redu. Između dva reda može da nastane panika, i tada bi se isti tekst oslobodio dvaput. Primeri u <code>lib.rs</code> potvrđuju obe greške.</p>`],
    ],
    frames({ events }) {
      const t = trace(events, false), f = [{ s: EMPTY, res: [], cur: -1, say: `Paket je otvoren i prazan. Događaja ima: ${code(events.length)}. Stanje bira šta je dozvoljeno.` }];
      t.steps.forEach((s, cur) => f.push({ s: s.after, res: s.resAfter, cur, say: !s.ok ? `${code(s.e.text)} se odbija: ${why(s.before, s.e)}. Paket ostaje <b>tačno kakav je bio</b>.`
        : s.moved ? `${code(s.e.text)}: stanje je sada ${code(NAMES[s.after.st])}, a sadržaj je isti. Tekstova koje treba preseliti u novo stanje: ${code(s.n)}.` : `${code(s.e.text)}: paket je otvoren, pa stvar ulazi u spisak.` }));
      const items = (t.end.items.length ? t.end.items : ["knjiga"]).slice(0, 4);
      f.push({ hole: 0, items, say: "Kako se to seli? Metoda ima samo <code>&amp;mut self</code>: paket je pozajmljen, a vlasnik je pozivalac. Tekstovi pripadaju polju <code>state</code>." });
      f.push({ hole: 1, items, say: "Najkraće bi bilo izvaditi spisak. Ali tada u polju ostaje <b>rupa</b>, a pozivalac i dalje gleda u to polje. Prevodilac staje: <code>E0507</code>." });
      f.push({ hole: 2, items, answer: total(t.end), say: `Ni kratka rupa nije bezbedna: pri panici bi i polje i promenljiva oslobodili <b>iste</b> tekstove. U polju uvek mora nešto da stoji. Na kraju treba da bude: ${code(total(t.end))}.` });
      return f;
    },
    draw(f, input) {
      if (f.hole == null) return frame({ ...f, side: 0, count: "" }, input);
      const out = f.hole > 0, m = [
        ...box("who", P.who, "pozivalac", { lines: ["vlasnik paketa"], state: f.hole === 2 ? "compare" : "idle" }),
        ...box("slot", P.slot, "self.state", { lines: [out ? "rupa" : "ceo spisak"], state: out ? "compare" : "active" }),
        ...box("mine", P.mine, "let items", { lines: [out ? "spisak je ovde" : "još ne postoji"], state: out ? "active" : "ghost" }),
        ...wire("lend", P.who, P.slot, { label: "&mut", state: "active" }),
        mark.cell("buf", 235, 190, 290, 46, "", { state: f.hole === 2 ? "compare" : "idle" }),
        mark.link("a", out ? 620 : 380, 104, out ? 480 : 380, 187, { arrow: true, state: "active" }),
        label("t", 235, 258, f.hole === 2 ? "oslobođeno dvaput" : "tekstovi"),
      ];
      f.items.forEach((t, i) => m.push(mark.cell(`h${i}`, 241 + i * 70, 196, 67, 34, t, { size: 13, state: f.hole === 2 ? "compare" : "found" })));
      if (out) m.push(...wire("mv", P.slot, P.mine, { state: "compare" }));
      if (f.hole === 2) m.push(mark.link("b", 330, 104, 290, 187, { arrow: true, state: "compare" }));
      return m;
    },
  };

  const PUSH = "items.push(name);", REJECT = "_ => return Err(Rejected),", TO_SEALED = "self.state = State::Sealed { items: sealed };", TO_SENT = "self.state = State::Sent {";
  // ---------- 1. kopija ----------
  const copy = {
    id: "kopija", tab: "1. Kopija", name: "Kopija sadržaja", file: "copy", title: "Novo stanje dobija svoj primerak", height: 330,
    lead: "Spisak je samo pozajmljen, pa se za novo stanje napravi nov. Prevodilac je zadovoljan, rezultat je tačan, a original se odmah zatim baca.",
    pro: "Staro stanje je netaknuto do samog kraja, pa odbijanje i panika nemaju šta da pokvare", con: "Svaki prelaz prepiše sav sadržaj, i traži da on uopšte može da se kopira",
    article: [
      ["Zašto se ovako počinje", `
        <p>Posle greške <code>E0507</code> dovoljno je dopisati <code>.clone()</code>, i program se prevede. Pritom radi ispravno, pa nema ni testa koji bi ukazao na problem.</p>`],
      ["Šta se stvarno desi", `
        <p><code>items.clone()</code> zauzme mesto za nov spisak, pa za svaki tekst posebno, i prepiše ih. Red ispod toga dodeljuje novo stanje, a dodela prvo oslobodi staro: spisak i sve njegove tekstove. Za paket od dve stvari to su tri zauzimanja i tri oslobađanja po prelazu, samo da bi isti sadržaj bio na drugoj adresi.</p>
        <p>Kopija kojoj original umre u sledećem redu je najsigurniji znak da je trebalo <b>premestiti</b>, a ne prepisati. Test <code>same_buffer</code> proverava adrese: kod druga dva rešenja tekst kroz oba prelaza ostaje na istom mestu.</p>`],
      ["Gde prestaje da radi", `
        <p>Čim u stanje uđe nešto što nema <code>Clone</code>: otvoren fajl, mrežna veza, <code>JoinHandle</code>, <code>Box&lt;dyn FnMut()&gt;</code>. Tada nema šta da se dopiše i mora se na jedno od sledeća dva rešenja.</p>
        <p>Podmuklije je kad <code>Clone</code> postoji, a znači nešto drugo. Kopija <code>Rc&lt;RefCell&lt;…&gt;&gt;</code> ne kopira sadržaj, nego deli isti.</p>`],
    ],
    frames({ events }) {
      const t = trace(events, false), f = [{ s: EMPTY, side: 0, res: [], cur: -1, count: copies(0), hl: ["match (&mut self.state, event) {"], say: "Stanje se gleda kroz pozajmicu. Iz nje može da se čita i menja, ali ne može da se iznosi." }];
      let side = 0;
      t.steps.forEach((s, cur) => {
        const b = { side, cur, res: s.res, count: copies(s.copiedBefore) };
        if (!s.ok) return void f.push({ ...b, s: s.after, res: s.resAfter, hl: [REJECT], say: `${code(s.e.text)}: ${why(s.before, s.e)}. Stanje nije ni dirnuto, pa je odbijanje samo ${code("return")}.` });
        if (!s.moved) return void f.push({ ...b, s: s.after, res: s.resAfter, hl: [PUSH], say: `${code(s.e.arg)} ulazi u spisak. Menja se na mestu, i tu kopija ne treba.` });
        const seal = s.e.kind === "zatvori";
        f.push({ ...b, s: s.before, count: copies(s.copied), local: { name: seal ? "sealed" : "contents", line: `stvari: ${s.n}`, items: s.before.items, side: 1 - side, note: "kopija" }, hl: [seal ? "let sealed = items.clone();" : "let contents = items.clone();"], say: `${code(s.e.text)}: pravi se nov spisak i prepisuje se svaki tekst. Prepisano sada: ${code(s.n)}. U ovom trenutku sve postoji <b>dvaput</b>.` });
        f.push({ ...b, side: 1 - side, s: s.after, res: s.resAfter, count: copies(s.copied), free: { side, items: s.before.items }, hl: [seal ? TO_SEALED : TO_SENT], say: `Dodela upisuje ${code(NAMES[s.after.st])}, a staro stanje nestaje sa svojim spiskom. Original je živeo još samo jedan red posle kopije.` });
        side = 1 - side;
      });
      f.push({ s: t.end, side, res: t.res, cur: -1, mood: "found", count: copies(t.copied), answer: total(t.end), hl: ["pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {"], say: `Ishod je tačan: ${code(total(t.end))}. ${t.copied ? `Prepisano je tekstova: ${code(t.copied)}, a nijedan original nije ostao nikome.` : "Ovde nije bilo prelaza, pa nema ni kopija."}` });
      return f;
    },
    draw: (f, input) => frame(f, input),
  };

  // ---------- 2. celo stanje ----------
  const TAKE = "let old = mem::take(&mut self.state);", NEXT = "self.state = old.next(event)?;", LOSE = "_ => Err(Rejected),";
  const OKS = { dodaj: "Ok(State::Open { items })", zatvori: "Ok(State::Sealed { items })", "pošalji": "Ok(State::Sent { items, code })" };
  const size = (n) => `stvari: ${n}`;
  const whole = {
    id: "celo", tab: "2. Celo stanje", name: "Iznošenje celog stanja", file: "whole", title: "U polju ostaje zamena dok se ne upiše novo", height: 330,
    lead: "<code>mem::take</code> iznese celo stanje i ostavi podrazumevano. Prelaz tada poseduje staro stanje i sme da ga rastavi. Ali od tog reda u polju stoji laž, i svaki izlaz pre upisa je ostavi tamo.",
    pro: "Prelaz je obična funkcija <code>State → State</code>, bez pozajmica; seli se sve odjednom", con: "Rani izlaz između iznošenja i upisa ostavi zamenu, a podaci nestanu",
    article: [
      ["Ideja", `
        <p>Rupa nije dozvoljena, pa se popuni <i>nečim</i>. <code>mem::take(&amp;mut self.state)</code> vrati pravo stanje i u polje stavi <code>State::default()</code>. Kako radi sama funkcija i koliko košta piše na stranici <a href="../../concepts/mem-take.html">mem::take</a>; ovde je važno šta se dešava <b>oko</b> nje.</p>
        <p><code>next(self, …)</code> sada prima vlasništvo. U <code>match</code>-u se spisak veže po vrednosti i preda novom stanju. Nema kopija, i svaki krak se čita kao red iz tabele prelaza.</p>`],
      ["Gde je greška", `
        <p>U jednom znaku: <code>self.state = old.next(event)<b>?</b>;</code>. Kad je događaj odbijen, <code>next</code> je staro stanje već potrošio, a upitnik izađe <b>pre</b> dodele. Zamena ostaje, i paket je odjednom otvoren i prazan. Pozivalac dobije urednu grešku <code>Rejected</code> i misli da se ništa nije promenilo.</p>
        <p>Prevodilac ne može da pomogne. Za njega je polje sve vreme ispravno: u njemu jeste <code>State</code>, samo ne onaj pravi.</p>`],
      ["Kako se popravlja", `
        <p>Prelaz mora da vrati stanje i kad ga odbije:</p>
        <pre><code>fn next(self, event: Event) -&gt; (State, Result&lt;(), Rejected&gt;) {
    match (self, event) {
        …
        (same, _) =&gt; (same, Err(Rejected)),
    }
}

let (next, outcome) = mem::take(&amp;mut self.state).next(event);
self.state = next;       // upis pre nego što se pogleda ishod
outcome</code></pre>
        <p>Posle toga je rešenje ispravno, i primer u <code>lib.rs</code> to potvrđuje. Ostaje samo panika unutar <code>next</code>: ona i dalje ostavi zamenu.</p>`],
      ["Koju zamenu ostaviti", `
        <p>Podrazumevano stanje ovde izgleda kao pravo, pa se greška ne primeti. Poštenija je zamena koja se ne može pobrkati: <code>mem::replace(&amp;mut self.state, State::Moving)</code>, ili polje tipa <code>Option&lt;State&gt;</code>, gde <code>None</code> znači „upravo se menja“. Cena je što sada svaki <code>match</code> mora da ima i tu granu, najčešće sa <code>unreachable!()</code>.</p>`],
    ],
    frames({ events }) {
      const t = trace(events, true), f = [{ s: EMPTY, side: 0, res: [], cur: -1, count: copies(0), hl: ["impl Default for State {"], say: "Za <code>mem::take</code> stanje mora da ima podrazumevanu vrednost. Izabran je prazan otvoren paket, jer ne zauzima memoriju." }];
      let shown = false, lost = false;
      t.steps.forEach((s, cur) => {
        const b = { side: 0, cur, count: copies(0) }, line = `${NAMES[s.before.st]}, ${s.n}`;
        f.push({ ...b, s: EMPTY, mood: "compare", res: s.res, local: { name: "old", line, items: s.before.items, side: 0 }, hl: [TAKE], say: shown ? `${code(s.e.text)}: ${code(NAMES[s.before.st])} prelazi u ${code("old")}, a u polju je opet zamena.` : `${code(s.e.text)}: staro stanje je u promenljivoj ${code("old")}. U polju je zamena, i svako ko bi sada pogledao paket video bi ga praznog.` });
        shown = true;
        if (s.ok) return void f.push({ ...b, s: s.after, res: s.resAfter, hl: [OKS[s.e.kind], NEXT], say: s.moved ? `${code("next")} preda isti spisak stanju ${code(NAMES[s.after.st])}. Tekstovi se nisu pomerili, promenio se samo onaj ko na njih pokazuje.` : `${code("next")} doda ${code(s.e.arg)} i vrati otvoren paket. Tek ova dodela sklanja zamenu.` });
        f.push({ ...b, s: s.after, res: s.resAfter, mood: "compare", local: { name: "old", line: "potrošeno", items: s.before.items, side: 0, gone: true, state: "ghost", note: "oslobođeno" }, hl: [LOSE, NEXT], say: s.lost ? `Odbijeno: ${why(s.before, s.e)}. Upitnik izlazi <b>pre</b> dodele, pa zamena ostaje u polju. ${lost ? "I ovaj sadržaj je nestao" : "Sadržaj paketa je nestao, a pozivalac je dobio samo običnu grešku"}.` : `Odbijeno: ${why(s.before, s.e)}. U polju ostaje zamena. Ovog puta je i pravo stanje bilo prazan otvoren paket, pa se razlika ne vidi.` });
        if (s.lost) lost = true;
      });
      const good = trace(events, false).end;
      f.push({ s: t.end, side: 0, res: t.res, cur: -1, mood: lost ? "dim" : "found", count: copies(0), answer: total(t.end), hl: ["pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {"], say: lost ? `Na kraju: ${code(total(t.end))}. Trebalo je: ${code(total(good))}. Nijedna kopija, ali i izgubljen sadržaj.` : `Ishod je ispravan: ${code(total(t.end))}, bez ijedne kopije. Dok god ništa sa sadržajem nije odbijeno, greška se ne vidi.` });
      return f;
    },
    draw: (f, input) => frame(f, input),
  };

  // ---------- 3. samo sadržaj ----------
  const field = {
    id: "sadrzaj", tab: "3. Samo sadržaj", name: "Iznošenje samo sadržaja", file: "field", title: "Iznosi se spisak, a ne stanje", height: 330, best: true,
    lead: "Prvo se, kroz pozajmicu, utvrdi da je prelaz dozvoljen. Tek tada se iz starog stanja iznese spisak, a u njemu ostane prazan. Sledeći red ga ionako prepiše.",
    pro: "Odbijen događaj ne dira ništa; nema kopija ni izmišljenog stanja", con: "Svaki podatak koji se seli traži svoj <code>take</code>, i tip koji ima šta da ostavi",
    article: [
      ["Ideja", `
        <p>Telo je isto kao u prvom rešenju, samo umesto <code>items.clone()</code> stoji <code>mem::take(items)</code>. Iza pozajmice <code>&amp;mut Vec&lt;String&gt;</code> ostaje prazan <code>Vec</code>, a pravi postaje naš.</p>
        <p>Razlika prema drugom rešenju je u <b>redosledu</b>. Tamo se prvo iznese, pa se odlučuje. Ovde <code>match</code> prvo odluči, pa se iznosi. Između iznošenja i upisa nema nijednog izlaza: ni upitnika, ni <code>return</code>, ni tuđeg poziva.</p>`],
      ["Zašto prevodilac dozvoljava dodelu", `
        <p><code>items</code> je pozajmica iz <code>self.state</code>, a red ispod upisuje preko celog <code>self.state</code>. To prolazi jer se <code>items</code> posle <code>take</code> više ne koristi, pa je pozajmica završena iako krak još traje. Da se <code>items</code> pomene posle dodele, dobila bi se greška <code>E0506</code>.</p>`],
      ["Koliko košta", `
        <p><code>Vec</code> je pokazivač, dužina i kapacitet. Sele se ta tri broja, bez obzira na to da li u spisku ima dve stvari ili dva miliona. <code>Vec::new()</code> koji ostaje ne zauzima memoriju na hrpi. Kad se staro stanje posle toga prepiše, nema šta ni da oslobodi.</p>`],
      ["Zamke", `
        <ul><li><b>Kapacitet odlazi.</b> Posle <code>take</code> ostaje spisak kapaciteta 0. Ako se isti bafer puni i prazni u petlji, svaki krug iznova traži memoriju; tada je bolji <a href="../../concepts/drain.html">drain</a>, ili zamena sa drugim već zauzetim baferom.</li>
        <li><b>Provera posle iznošenja.</b> Čim se između <code>take</code> i dodele ubaci red sa <code>?</code>, vraćena je greška drugog rešenja, samo manja: stanje je ostalo, a spisak je prazan.</li>
        <li><b><code>Default</code> nije uvek besplatan.</b> Za <code>Vec</code>, <code>String</code>, <code>Option</code> i <code>BTreeMap</code> jeste bez zauzimanja, a <code>Box&lt;T&gt;::default()</code> mora da zauzme mesto za <code>T</code>.</li>
        <li><b>Brojevi se ne iznose.</b> <code>take</code> nad <code>u32</code> ostavi nulu. Za <code>Copy</code> tipove je dovoljno <code>*code</code>.</li></ul>`],
    ],
    frames({ events }) {
      const t = trace(events, false), f = [{ s: EMPTY, side: 0, res: [], cur: -1, count: copies(0), hl: ["match (&mut self.state, event) {"], say: "Isti početak kao kod kopije: stanje se gleda kroz pozajmicu, i <code>match</code> prvo odlučuje da li prelaz uopšte postoji." }];
      let shown = false;
      t.steps.forEach((s, cur) => {
        const b = { side: 0, cur, res: s.res, count: copies(0) };
        if (!s.ok) return void f.push({ ...b, s: s.after, res: s.resAfter, hl: [REJECT], say: `${code(s.e.text)}: ${why(s.before, s.e)}. Do iznošenja nije ni došlo, pa je sve na svom mestu${s.n ? ", i sadržaj" : ""}.` });
        if (!s.moved) return void f.push({ ...b, s: s.after, res: s.resAfter, hl: [PUSH], say: `${code(s.e.arg)} ulazi u spisak na mestu. Ništa se ne iznosi i ništa ne vraća.` });
        const seal = s.e.kind === "zatvori", name = seal ? "sealed" : "contents";
        f.push({ ...b, s: { ...s.before, items: [] }, mood: "seen", local: { name, line: size(s.n), items: s.before.items, side: 0 }, hl: [`let ${name} = mem::take(items);`], say: shown ? `${code(s.e.text)}: opet se iznosi samo spisak. Staro stanje je i dalje ${code(NAMES[s.before.st])}, ali prazno.` : `${code(s.e.text)} je dozvoljeno, pa se iznosi spisak. Stanje je i dalje ${code(NAMES[s.before.st])}, samo bez sadržaja. Tekstovi stoje gde su i bili.` });
        f.push({ ...b, s: s.after, res: s.resAfter, hl: [seal ? TO_SEALED : TO_SENT], say: shown ? `Upisuje se ${code(NAMES[s.after.st])} sa istim spiskom${seal ? "" : ` i kodom ${code(s.e.arg)}`}.` : `Već u sledećem redu se upisuje ${code(NAMES[s.after.st])}. Između ta dva reda nema izlaza na kome bi nešto moglo da se izgubi.` });
        shown = true;
      });
      const bad = trace(events, true);
      f.push({ s: t.end, side: 0, res: t.res, cur: -1, mood: "found", count: copies(0), answer: total(t.end), hl: ["pub fn apply(&mut self, event: Event) -> Result<(), Rejected> {"], say: `${code(total(t.end))}. ${t.copied ? `Prvo rešenje je za isto prepisalo tekstova: ${code(t.copied)}. ` : ""}${total(bad.end) !== total(t.end) ? "Drugo je usput izgubilo sadržaj." : "Na ovim događajima i drugo daje isti ishod."}` });
      return f;
    },
    draw: (f, input) => frame(f, input),
  };

  const compare = {
    verdictTitle: "Izabrano: iznošenje samo sadržaja",
    verdict: () => `<p>Kopija i iznošenje sadržaja su uvek tačni, ali kopija pri svakom prelazu prepiše ceo spisak da bi original odmah zatim bacila. Iznošenje celog stanja ne kopira ništa, ali u ovom obliku gubi paket na prvom odbijenom događaju. Treće rešenje ima oba dobra svojstva, a od prvog se razlikuje po dva reda.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad stanje ima mnogo polja koja se sva sele. Šest polja je šest poziva <code>take</code>, a polje preskočeno sa <code>..</code> ostane iza bez upozorenja. Tada je bolje izneti celo stanje i rastaviti ga obrascem, uz prelaz koji vraća stanje i kad ga odbije.</li>
      <li><b>I gde još:</b> kad podatak nema šta da ostavi, na primer <code>File</code> ili <code>JoinHandle</code>. Za njih polje mora da bude <code>Option</code>, ili se opet iznosi celo stanje.</li>
      <li><b>Kopija je u redu</b> kad oba primerka zaista ostaju živa, ili kad je podatak <code>Copy</code>.</li>
      <li><b>Brzina nije merena.</b> Broj prepisanih tekstova je prebrojan, a ne vreme.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopija</th><th>celo stanje</th><th>samo sadržaj</th></tr></thead><tbody>
        <tr><td>novo stanje „isporučen“</td><td>krak sa <code>clone</code></td><td>krak, bez <code>take</code></td><td>krak sa <code>take</code></td></tr>
        <tr><td>odbijen događaj ne sme ništa da promeni</td><td>već važi</td><td><code>next</code> mora da vrati i stanje</td><td>već važi</td></tr>
        <tr><td>u stanju je i otvoren fajl</td><td>ne prevodi se, <code>File</code> nema <code>Clone</code></td><td>ništa</td><td><code>Option&lt;File&gt;</code> i <code>take()</code></td></tr>
        <tr><td>nijedno stanje nije dobro kao podrazumevano</td><td>ništa</td><td>dodatno stanje ili <code>Option&lt;State&gt;</code></td><td>ništa</td></tr>
        <tr><td>seli se šest polja umesto jednog</td><td>šest kopija</td><td>ništa, obrazac ih sve veže</td><td>šest <code>take</code></td></tr>
        <tr><td>panika usred prelaza</td><td>staro stanje je celo</td><td>ostaje zamena</td><td>ostaje staro stanje, bez sadržaja ako je već iznet</td></tr></tbody></table>`],
      ["Šta kada uzeti", `
        <table><thead><tr><th>u polju je</th><th>uzmi</th><th>ostaje</th></tr></thead><tbody>
        <tr><td><code>Vec</code>, <code>String</code>, mapa</td><td><code>mem::take(&amp;mut x)</code></td><td>prazno</td></tr>
        <tr><td><code>Option&lt;T&gt;</code></td><td><code>x.take()</code></td><td><code>None</code></td></tr>
        <tr><td>nova vrednost je već poznata</td><td><code>mem::replace(&amp;mut x, nova)</code></td><td>nova</td></tr>
        <tr><td>nova vrednost, a stara ne treba</td><td><code>x = nova</code></td><td>nova</td></tr>
        <tr><td>tip bez jeftine zamene, kao <code>File</code></td><td>promeni polje u <code>Option&lt;T&gt;</code></td><td><code>None</code></td></tr>
        <tr><td>broj ili drugi <code>Copy</code></td><td>samo pročitaj</td><td>isto</td></tr></tbody></table>
        <p>Clippy ovde pomaže: <code>mem_replace_with_default</code> i <code>mem_replace_option_with_none</code> predlože kraći oblik.</p>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>Option::take</code></b> je <code>mem::replace(self, None)</code>, sa imenom koje kaže nameru.</li>
        <li><b><code>RefCell::take</code></b> i <b><code>Cell::take</code></b> rade isto kroz <code>&amp;self</code>.</li>
        <li><b><code>Iterator::fuse</code></b> vrati omotač koji posle prvog <code>None</code> više ne pita iterator. Za to mu je dovoljan <code>Option</code> koji se jednom isprazni.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sadržaj izvan enuma:</b> <code>struct Parcel { items, stage }</code>. Ako <i>svako</i> stanje ima spisak, kao ovde, to je pošteno i najkraće rešenje: prelaz menja samo <code>stage</code>. Enum sa podacima se isplati kad se podaci među stanjima razlikuju, pa je ovde zadržan zbog koda pošiljke.</li>
        <li><b>Prelaz koji troši paket:</b> <code>fn seal(self) -&gt; Parcel</code>. Nema pozajmice, pa nema ni problema, ali pozivalac mora da poseduje paket. Dovedeno do kraja, to je <a href="../typestate/index.html">typestate</a>.</li>
        <li><b><code>Rc&lt;[String]&gt;</code>.</b> Kopija je tada samo uvećan brojač. Ima smisla kad više delova programa stvarno drži isti spisak.</li>
        <li><b><code>unsafe</code> sa <code>ptr::read</code>.</b> Pravi baš onu rupu iz zadatka. Panika u pogrešnom redu oslobodi isto dvaput.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const CALLS = [["mem::take(&mut items)", "[a, b]", "[]"], ["mem::replace(&mut name, novo)", "staro", "novo"], ["slot.take()", "Some(5)", "None"], ["mem::swap(&mut x, &mut y)", "ništa", "y i x"]];
  const calls = {
    label: "Šta izađe, a šta ostane u polju", height: 240,
    frames: () => [
      { on: 0, say: "<code>take</code> ne traži da kažeš šta ostaje: to je uvek <code>Default</code>. Zato tip mora da ga ima, inače greška <code>E0277</code>." },
      { on: 1, say: "<code>replace</code> traži novu vrednost. Ovo je opšti oblik: <code>take</code> je <code>replace</code> sa podrazumevanom vrednošću." },
      { on: 2, say: "<code>Option</code> ima svoju metodu. <code>None</code> je prazno mesto koje se <b>vidi</b> u tipu, pa je ovo rešenje i za tipove koji nemaju <code>Default</code>." },
      { on: 3, say: "<code>swap</code> ne vraća ništa: dve vrednosti zamene mesta. Zgodno za dva bafera koja se naizmenično pune i prazne, jer nijedan ne gubi zauzeto mesto." },
    ],
    draw(f) {
      const m = [label("h0", 16, 24, "poziv"), label("h1", 370, 24, "izlazi"), label("h2", 570, 24, "u polju ostaje")];
      CALLS.forEach(([t, out, left], i) => {
        const y = 36 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 16, y, 300, 36, t, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i > f.on) return;
        m.push(mark.cell(`b${i}`, 370, y, 150, 36, out, { size: 14, state: on ? "found" : "seen" }), mark.cell(`c${i}`, 570, y, 170, 36, left, { size: 14, state: on ? "compare" : "seen" }), mark.link(`l${i}`, 318, y + 18, 367, y + 18, { arrow: true, state: on ? "active" : "idle" }));
      });
      return m;
    },
  };
  const W = (i) => ({ x: 40 + i * 240, y: 34, w: 190, h: 54 });
  const ROWS = [["iznesi stanje", "odluči", "upiši novo"], ["odluči", "iznesi spisak", "upiši novo"]];
  const windowFig = {
    label: "Koliko dugo u polju stoji zamena", height: 270,
    frames: () => [
      { at: 0, say: "Gore je drugo rešenje, dole treće. Rade iste tri stvari, ali drugim redom. Gornje je već iznelo stanje, donje tek gleda." },
      { at: 1, bad: true, say: "Odluka je „odbijeno“. Gore se izlazi dok je u polju zamena, i ona tu ostaje. Dole još ništa nije izneto, pa izlaz ne košta ništa." },
      { at: 1, say: "Ako je odluka „dozvoljeno“, donje rešenje tek sada iznosi spisak. Od ovog trenutka ni ono nema celo stanje." },
      { at: 2, say: "Oba upisuju novo stanje. Gore je između iznošenja i upisa stajala cela odluka, a dole ništa. Što je taj razmak kraći, manje toga može da ga prekine." },
    ],
    draw(f) {
      const m = [];
      ROWS.forEach((row, r) => {
        const dy = r * 118;
        row.forEach((t, i) => {
          const b = { ...W(i), y: 34 + dy }, out = t === "odluči" && f.bad, on = !f.bad ? i === f.at : out;
          if (f.bad && r === 1 && i === 1) return void m.push(...box(`k${r}${i}`, b, t, { lines: ["nije ni stigao"], state: "ghost" }));
          const hole = r === 0 ? (i < 2 ? "u polju je zamena" : "novo stanje") : i === 0 ? "staro stanje" : i === 1 ? "prazan spisak" : "novo stanje";
          m.push(...box(`k${r}${i}`, b, t, { lines: [out ? "odbijeno, izlaz" : hole], state: out ? (r ? "found" : "compare") : on ? "active" : i < f.at ? "seen" : "idle" }));
        });
        for (const i of [1, 2]) m.push(...wire(`w${r}${i}`, { ...W(i - 1), y: 34 + dy }, { ...W(i), y: 34 + dy }, { state: !f.bad && i <= f.at ? "active" : "idle" }));
        m.push(mark.text(`r${r}`, 40, 110 + dy, f.bad ? (r ? "posle izlaza: staro stanje, celo" : "posle izlaza: prazan paket") : r ? "iznosi se posle odluke" : "iznosi se pre odluke", { size: 14, cls: "strong" }));
      });
      return m;
    },
  };
  const J = { w: { x: 30, y: 40, w: 200, h: 62 }, h: { x: 300, y: 40, w: 170, h: 62 }, t: { x: 550, y: 40, w: 180, h: 62 } };
  const join = {
    label: "Ručka niti u Drop-u", height: 200,
    frames: () => [
      { k: 0, say: "<code>Worker</code> drži ručku niti i u <code>drop</code> treba da je sačeka. <code>join(self)</code> troši ručku, a <code>drop</code> ima samo <code>&amp;mut self</code>." },
      { k: 1, say: "Zato je polje <code>Option</code>. <code>self.handle.take()</code> iznese ručku, a u polju ostane <code>None</code>." },
      { k: 2, say: "Ručka je sada naša, pa <code>join</code> sme da je potroši. Program ovde čeka dok nit ne završi." },
      { k: 3, say: "Posle <code>drop</code> Rust sam oslobađa polja strukture. U polju je <code>None</code>, pa nema šta da se uradi dvaput." },
    ],
    draw: (f) => [
      ...box("w", J.w, "Worker", { lines: [f.k ? "handle: None" : "handle: Some(…)"], state: f.k === 3 ? "ghost" : f.k ? "seen" : "active" }),
      ...box("h", J.h, "handle", { lines: [f.k === 0 ? "u polju" : f.k === 3 ? "potrošena" : "lokalna"], state: f.k === 1 || f.k === 2 ? "active" : f.k === 3 ? "ghost" : "idle" }),
      ...box("t", J.t, "nit", { lines: [f.k === 3 ? "završena" : "radi"], state: f.k === 3 ? "found" : f.k === 2 ? "compare" : "idle" }),
      ...wire("a", J.w, J.h, { label: f.k ? "take" : "drži", state: f.k === 1 ? "active" : "idle" }), ...wire("b", J.h, J.t, { label: f.k > 1 ? "join" : "", state: f.k === 2 ? "active" : "idle" }),
      mark.text("s", 380, 160, ["fn drop(&mut self)", "self.handle.take()", "handle.join()", "kraj"][f.k], { anchor: "middle", size: 16, cls: "strong" }),
    ],
  };
  const H = { p: { x: 60, y: 40, w: 240, h: 66 }, c: { x: 470, y: 40, w: 230, h: 66 } };
  const hook = {
    label: "Povratni poziv koji menja svog vlasnika", height: 190,
    frames: () => [
      { k: 0, say: "Tabla drži zatvorenje, a zatvorenje hoće da menja tablu. <code>(self.hook)(self)</code> ne prolazi: tabla bi bila pozajmljena dvaput." },
      { k: 1, say: "Zatvorenje se prvo iznese iz table. Sada su to dve odvojene vrednosti." },
      { k: 2, say: "<code>hook(self)</code> prolazi, jer tabla više ne sadrži ono što se poziva. Ali dok poziv traje, tabla <b>nema</b> zatvorenje: ugnežđen <code>click</code> ne bi uradio ništa." },
      { k: 3, say: "Zatvorenje se vraća u polje. Ako je poziv u međuvremenu postavio novo, ovaj red ga prepiše; to proveri pre vraćanja, sa <code>get_or_insert</code>." },
    ],
    draw: (f) => [
      ...box("p", H.p, "Panel", { lines: [`clicks: ${f.k > 1 ? 1 : 0}`, f.k === 0 || f.k === 3 ? "hook: Some(…)" : "hook: None"], state: f.k === 2 ? "found" : "idle" }),
      ...box("c", H.c, "hook", { lines: [f.k === 0 ? "unutar table" : f.k === 3 ? "vraćen" : "lokalna promenljiva"], state: f.k === 0 || f.k === 3 ? "ghost" : "active" }),
      mark.link("a", f.k === 1 ? 303 : 467, 73, f.k === 1 ? 467 : 303, 73, { arrow: true, state: f.k === 0 ? "compare" : "active" }),
      mark.text("s", 380, 154, ["(self.hook)(self)", "let hook = self.hook.take()", "hook(self)", "self.hook = Some(hook)"][f.k], { anchor: "middle", size: 16, cls: "strong" }),
    ],
  };

  LC.start({
    title: "Take and replace instead of clone", group: "Ownership and borrowing", home: "rust_patterns/index.html", strict: true,
    summary: "Vrednost iza &mut se iznosi tako što u polju ostane jeftina zamena, pa prelaz stanja ne kopira sadržaj.",
    input: {
      fields: [{ id: "events", label: "događaji", size: 66 }],
      presets: [
        { label: "Dodavanje u zatvoren paket", values: { events: "dodaj knjiga, dodaj lampa, zatvori, dodaj pismo, pošalji 71" } },
        { label: "Sve po redu", values: { events: "dodaj knjiga, dodaj lampa, dodaj pismo, zatvori, pošalji 15" } },
        { label: "Slanje pre zatvaranja", values: { events: "dodaj vaza, pošalji 8, dodaj knjiga, zatvori, pošalji 8" } },
        { label: "Zatvaranje praznog", values: { events: "zatvori, dodaj lampa, zatvori" } },
        { label: "Poslat dvaput", values: { events: "dodaj sat, zatvori, pošalji 3, pošalji 4" } },
      ],
      parse({ events }) {
        const all = events.split(",").map((t) => t.trim().replace(/\s+/g, " ")).filter(Boolean).map((text) => {
          const add = /^dodaj ([a-zčćšđž]{1,6})$/.exec(text), send = /^pošalji (\d{1,3})$/.exec(text);
          if (add) return { text, kind: "dodaj", arg: add[1] };
          if (send) return { text, kind: "pošalji", arg: Number(send[1]) };
          if (text === "zatvori") return { text, kind: "zatvori" };
          throw new Error(`„${text}“: piši „dodaj knjiga“ (do 6 malih slova), „zatvori“ ili „pošalji 71“ (broj do 999).`);
        });
        if (!all.length || all.length > 6) throw new Error("Za prikaz: od 1 do 6 događaja.");
        if (all.filter((e) => e.kind === "dodaj").length > 4) throw new Error("Za prikaz: najviše 4 dodavanja.");
        return { events: all };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["knjiga", "lampa", "vaza", "sat"], events = [];
        let adds = 0;
        for (let i = 1 + int(6); i > 0; i--) {
          const k = int(4);
          if (k < 2 && adds < 4) { adds++; const arg = names[int(4)]; events.push({ text: `dodaj ${arg}`, kind: "dodaj", arg }); } else if (k === 3) { const arg = int(100); events.push({ text: `pošalji ${arg}`, kind: "pošalji", arg }); } else events.push({ text: "zatvori", kind: "zatvori" });
        }
        return { events };
      },
      // Drugo rešenje pri odbijanju zaista ostavi prazan paket, pa se od njega to i traži.
      valid({ events }, answer, scene) {
        let word = "otvoren", items = [], kod = "";
        for (const { kind, arg } of events) {
          if (word === "otvoren" && kind === "dodaj") items.push(arg);
          else if (word === "otvoren" && kind === "zatvori" && items.length) word = "zatvoren";
          else if (word === "zatvoren" && kind === "pošalji") { word = "poslat"; kod = `, kod ${arg}`; } else if (scene.id === "celo") { word = "otvoren"; items = []; kod = ""; }
        }
        return answer === `${word}, unutra: ${items.join(", ") || "ništa"}${kod}`;
      },
    },
    scenes: [task, copy, whole, field],
    compare,
    deep: {
      title: "Take and replace instead of clone, dublje",
      figures: { "Rešenje": calls, "Razmak između iznošenja i upisa": windowFig, "Polje koje treba potrošiti u drop-u": join, "Povratni poziv koji menja svog vlasnika": hook },
      article: [
        ["Problem", `
          <p>Kroz <code>&amp;mut</code> vrednost sme da se menja, ali ne i da se odnese. Vlasnik je neko drugi, i kad pozajmica prestane mora da zatekne celu, ispravnu vrednost. A posao često traži baš odnošenje: prelaz stanja, prebacivanje čvora u listi, predaja bafera drugoj niti.</p>
          <p>Poruka <code>E0507</code> predlaže pozajmicu, a često i <code>clone</code>. Oba predloga utišaju grešku; nijedan ne kaže da vrednost sme i da se <i>zameni</i>.</p>`],
        ["Rešenje", `
          <p>Razmeni umesto da odneseš. Polje ni u jednom trenutku nije prazno: u istoj operaciji stara vrednost izlazi, a nova ulazi. Pitanje koje ostaje je <b>šta staviti na to mesto</b>, i odgovor bira funkciju.</p>`],
        ["Analogija", `
          <p>Pozajmljen bicikl treba vratiti sa točkom. Ako ti treba baš taj točak, prvo namesti drugi, pa stari ponesi. Bicikl sve vreme može da stoji. Kopija bi bila izrada potpuno istog točka, da bi stari odmah završio na otpadu.</p>`],
        ["Struktura", `
          <ul><li><b>Mesto</b> iza <code>&amp;mut</code>: polje, element niza, krak enuma.</li>
          <li><b>Zamena</b>: ono što ostaje. Treba da bude jeftina i, po mogućstvu, očigledno prazna.</li>
          <li><b>Izneta vrednost</b>: od tog trenutka obična lokalna promenljiva.</li>
          <li><b>Upis</b>: red koji zamenu sklanja. Za prelaz stanja je obavezan, a za jednokratno iznošenje ga nema.</li></ul>`],
        ["Razmak između iznošenja i upisa", `
          <p>Sve greške ovog obrasca žive u tom razmaku. Dok traje, polje je ispravno za prevodilac, a neistinito za program. Upitnik, <code>return</code> i panika unutar njega ostave zamenu zauvek. Test <code>panic_leaves_the_placeholder</code> to pokazuje za paniku.</p>
          <p>Dva pravila: sve što može da odustane neka bude <b>pre</b> iznošenja, i zamena neka bude takva da se ne pomeša sa pravom vrednošću. Kad ni jedno nije moguće, vraćanje poveri čuvaru, kao na stranici <a href="../raii_guard/index.html">RAII guard</a>.</p>`],
        ["Polje koje treba potrošiti u drop-u", `
          <p><code>drop(&amp;mut self)</code> nikad ne dobija vlasništvo, a ručka niti, pošiljalac kanala ili dete proces se završavaju metodom koja uzima <code>self</code>. Polje zato mora da bude <code>Option</code>:</p>
          <pre><code>impl Drop for Worker {
    fn drop(&amp;mut self) {
        if let Some(handle) = self.handle.take() {
            let _ = handle.join();
        }
    }
}</code></pre>
          <p>Srodno ograničenje važi i van <code>drop</code>-a: iz tipa koji <i>ima</i> <code>Drop</code> ne može da se iznese polje ni kad ga poseduješ, jer bi <code>drop</code> zatekao polovinu vrednosti. To je <code>E0509</code>, i lek je isti.</p>`],
        ["Povratni poziv koji menja svog vlasnika", `
          <p>Isti potez razdvaja vrednost od dela koji sadrži. Uzmi, pozovi, vrati. Panika u pozivu ostavi polje prazno, a ovde je to obično prihvatljivo. Test <code>callback_round_trip</code> ima ceo primer.</p>
          <p>Ako se iznosi samo da bi se zaobišla provera pozajmica nad dva <i>različita</i> polja, zamena nije potrebna: vidi <a href="../split_borrows/index.html">Split borrows</a>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Enum stanja nosi podatke koji prelaze u sledeće stanje.</li>
          <li>Skupljeni podaci se predaju dalje, a skupljanje počinje iznova: <code>send(mem::take(&amp;mut self.batch))</code>.</li>
          <li>Povezana lista ili stablo se preuređuje bez pravljenja novih čvorova.</li>
          <li><code>clone()</code> stoji red iznad mesta na kome original nestaje.</li></ul>
          <p>Ne treba kad imaš <code>self</code> ili lokalnu promenljivu: odatle se iznosi bez zamene.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi <code>clone()</code> posle koga se original prepiše ili baci.</li>
          <li>Pogledaj tip. Ima jeftin <code>Default</code>: <code>mem::take</code>. <code>Option</code>: <code>take()</code>. Nova vrednost je već u ruci: <code>mem::replace</code>.</li>
          <li>Pomeri sve provere iznad iznošenja.</li>
          <li>Proveri da između iznošenja i upisa nema <code>?</code>, <code>return</code> ni tuđeg poziva koji može da padne.</li>
          <li>Napiši test za <b>odbijen</b> događaj: stanje posle njega mora da bude jednako stanju pre.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> sadržaj paketa kroz oba prelaza ostaje na istoj adresi.</li>
          <li><b>Za:</b> tip u stanju ne mora da ima <code>Clone</code>.</li>
          <li><b>Protiv:</b> prazan spisak u starom stanju je kratko vidljiv kodu koji se umetne između dva reda.</li>
          <li><b>Protiv:</b> <code>Option</code> uveden samo zbog iznošenja ostaje u tipu zauvek, i svako čitanje mora da obradi <code>None</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../memory/take_replace_swap/index.html"><b>Take, replace and swap</b></a>: iste funkcije na crtežu memorije, reč po reč.</li>
          <li><a href="../../concepts/mem-take.html"><b>mem::take</b></a>, <a href="../../concepts/mem-replace.html"><b>mem::replace</b></a> i <a href="../../concepts/mem-swap.html"><b>mem::swap</b></a>: kako rade same funkcije, sa primerima iz zadataka.</li>
          <li><a href="../borrow_not_clone/index.html"><b>Borrow instead of clone</b></a>: kopija koja ne treba jer se podatak samo čita. Ovde ne treba jer original nestaje.</li>
          <li><a href="../../patterns/state/index.html"><b>State</b></a>: isti problem prelaza, kad su stanja zasebni tipovi.</li>
          <li><a href="../typestate/index.html"><b>Typestate</b></a>: prelaz troši staru vrednost, pa pogrešan događaj ne može ni da se napiše.</li>
          <li><a href="../../concepts/obrtanje-povezane-liste.html"><b>Obrtanje povezane liste</b></a>: <code>Option::take</code> na svakom čvoru.</li><li><a href="../retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: iznošenje dela niza, a ne cele vrednosti.</li><li><a href="../collect_then_apply/index.html"><b>Collect changes, then apply</b></a>: izmene skupljene u spisak, umesto da se zbirka privremeno isprazni.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/mem/fn.take.html" target="_blank" rel="noopener">mem::take</a>, <a href="https://doc.rust-lang.org/std/mem/fn.replace.html" target="_blank" rel="noopener">mem::replace</a>, <a href="https://doc.rust-lang.org/std/option/enum.Option.html#method.take" target="_blank" rel="noopener">Option::take</a>, greške <a href="https://doc.rust-lang.org/error_codes/E0507.html" target="_blank" rel="noopener">E0507</a> i <a href="https://doc.rust-lang.org/error_codes/E0509.html" target="_blank" rel="noopener">E0509</a>. Prelaz stanja kroz <code>Option</code> je i u knjizi, <a href="https://doc.rust-lang.org/book/ch18-03-oo-design-patterns.html" target="_blank" rel="noopener">poglavlje 18.3</a>.</p>`],
      ],
    },
  });
})();
