// Observer (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire, token } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const times = (n) => `zvonio: ${n}`;

  /** Događaj iz unosa: { fix, value }. Stanje svih slušalaca posle svakog; `deaf` je alarm koji ne čuje ispravke. */
  const trail = ({ limit, events }, deaf = false) => {
    let s = { count: 0, shown: 0, rung: 0, max: null };
    return [s, ...events.map(({ fix, value }) => (s = { count: s.count + (fix ? 0 : 1), shown: value, rung: s.rung + (value > limit && !(fix && deaf) ? 1 : 0), max: s.max == null ? value : Math.max(s.max, value) }))];
  };
  const summary = (s) => `merenja ${s.count}, displej ${s.shown}, alarma ${s.rung}, maks ${s.max}`;
  const name = (e) => (e.fix ? `~${e.value}` : `${e.value}`);
  const chips = (events, at, x = 24) => events.map((e, i) => mark.cell(`c${i}`, x + i * 56, 16, 48, 28, name(e), { size: 14, round: true, state: i === at ? "active" : i < at ? "seen" : "idle" }));
  const said = (s, limit) => [["Display", `pokazuje: ${s.shown}`], ["Alarm", `preko ${limit}, ${times(s.rung)}`], ["Peak", `maks: ${s.max ?? "nema"}`]];
  const L = (i) => ({ x: 520, y: 70 + i * 90, w: 216, h: 62 });
  const listeners = (s, limit, look = () => "idle") => said(s, limit).flatMap(([t, l], i) => (look(i) ? box(`L${i}`, L(i), t, { lines: [l], state: look(i) }) : []));

  // ---------- 0. zadatak ----------
  const BASE = 206, DEG = 7;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedna temperatura, više onih koje zanima", height: 350,
    lead: "Termometar u hladnjači šalje merenja. Displej ih prikazuje, alarm zvoni kad je pređena granica, a dnevnik pamti najvišu vrednost. Svi moraju da saznaju svaku promenu.",
    article: [
      ["Šta se tačno traži", `
        <p>Ulaz je granica i niz događaja. Broj je novo merenje, a broj sa znakom <code>~</code> je ispravka poslednjeg: uređaj je posle provere javio da je prethodna vrednost bila netačna. Posle svakog događaja displej pokazuje najnoviju vrednost, alarm zazvoni ako je ona preko granice, a dnevnik pamti najvišu objavljenu.</p>
        <p>Izlaz je stanje svih na kraju, na primer <code>merenja 3, displej 6, alarma 1, maks 9</code>.</p>`],
      ["Zašto ispravka nije sitnica", `
        <p>Ispravka ne broji novo merenje, ali je promena kao i svaka druga. U početnom primeru <b>jedino ona</b> prelazi granicu. Ko obavesti alarm samo pri novom merenju, ima program koji radi svaki dan, osim onog kad je hladnjača stvarno pretopla.</p>`],
      ["Koliko je to poziva", `
        <p>Temperatura se menja na dva mesta u programu, a tri strane to zanima: šest poziva. Uvoz starih podataka je treće mesto, a slanje poruke dežurnom četvrta strana: dvanaest. Broj raste kao <b>proizvod</b>, i nijedan od tih poziva ne nedostaje glasno.</p>`],
    ],
    frames(input) {
      const { limit, events } = input, st = trail(input), f = [{ n: 0, say: `Granica je ${code(limit)} stepeni. Displej, alarm i dnevnik čekaju prvu vrednost.` }];
      events.forEach((e, i) => {
        const over = e.value > limit, max = st[i].max == null || e.value > st[i].max;
        f.push({ n: i + 1, say: `${e.fix ? `Ispravka: poslednje merenje je zapravo bilo ${code(e.value)}, pa se stubić menja, a broj merenja ostaje ${code(st[i + 1].count)}.` : `Novo merenje je ${code(e.value)}.`} ${over ? "To je preko granice, pa alarm zvoni." : max ? "Displej i dnevnik se menjaju, alarm ćuti." : "Menja se samo displej."}` });
      });
      f.push({ n: events.length, grid: [2, 3], say: `Na dva mesta se temperatura menja, i oba treba da obaveste troje: ${code("2 × 3 = 6")} poziva koje neko mora da napiše. Označen je onaj koji se najlakše izostavi, jer ko bi od ispravke očekivao opasnost.` });
      f.push({ n: events.length, grid: [3, 4], answer: summary(st.at(-1)), say: `Uvoz starih podataka i dežurni telefon dižu broj na ${code("3 × 4 = 12")}. Zaboravljen poziv se ne prijavi: jedan slušalac samo ne sazna. Tražimo oblik u kome se broj mesta i broj slušalaca <b>sabiraju</b>.` });
      return f;
    },
    draw(f, input) {
      const { limit, events } = input, st = trail(input), s = st[f.n], m = [], bars = [];
      events.slice(0, f.n).forEach((e, i) => { if (e.fix) bars.at(-1).push({ ...e, i }); else bars.push([{ ...e, i }]); });
      m.push(mark.text("lt", 24, 22, "temperatura, °C", { cls: "label", size: 14 }));
      bars.forEach((b, k) => {
        const last = b.at(-1), h = last.value * DEG + 2;
        m.push(mark.cell(`b${k}`, 100 + k * 58, BASE - h, 44, h, "", { over: true, state: last.value > limit ? "compare" : last.i === f.n - 1 ? "active" : "seen" }),
          mark.text(`bv${k}`, 122 + k * 58, BASE + 20, b.map(name).slice(-2).join(" "), { anchor: "middle", size: b.length > 1 ? 13 : 15, cls: b.length > 1 ? "strong" : "" }));
      });
      m.push(mark.link("lim", 94, BASE - limit * DEG, 450, BASE - limit * DEG, { state: "compare" }), mark.text("ln", 24, BASE - limit * DEG + 4, `granica ${limit}`, { size: 12 }));
      said(s, limit).forEach(([t, l], i) => {
        const before = f.n ? said(st[f.n - 1], limit)[i][1] : l;
        m.push(...box(`s${i}`, { x: 500, y: 34 + i * 62, w: 236, h: 52 }, t === "Display" ? "displej" : t === "Alarm" ? "alarm" : "dnevnik", { lines: [l], state: before !== l && !f.grid ? (i === 1 ? "compare" : "active") : "idle" }));
      });
      if (f.grid) {
        const [r, c] = f.grid, cols = ["displej", "alarm", "dnevnik", "telefon"];
        ["merenje", "ispravka", "uvoz"].slice(0, r).forEach((p, i) => {
          m.push(mark.text(`gr${i}`, 24, 268 + i * 30, p, { size: 13 }));
          cols.slice(0, c).forEach((t, j) => m.push(mark.cell(`g${i}_${j}`, 120 + j * 98, 252 + i * 30, 90, 24, t, { size: 12, state: i === 1 && j === 1 ? "compare" : i > 1 || j > 2 ? "active" : "seen" })));
        });
        m.push(mark.text("gc", 540, 298, `${r} × ${c} = ${r * c} poziva`, { size: 17, cls: "strong" }));
      }
      return m;
    },
  };

  // ---------- 1. pozivi po imenu ----------
  const M = { x: 40, y: 106, w: 190, h: 60 }, C = { x: 40, y: 222, w: 190, h: 60 };
  const direct = {
    id: "pozivi", tab: "1. Bez obrasca", name: "Pozivi po imenu", file: "direct", title: "Termometar sam zove svakog koga poznaje", height: 340,
    time: "O(k) po promeni", space: "O(k)",
    lead: "Termometar ima polja <code>display</code>, <code>alarm</code> i <code>peak</code>. Ko je promenio temperaturu, taj napiše i pozive.",
    pro: "Bez trait-a i pokazivača; iz koda se odmah vidi ko šta sazna", con: "Spisak poziva stoji na svakom mestu koje menja temperaturu, pa jedan može da nedostaje",
    article: [
      ["Zašto se ovako počinje", `
        <p>Dok postoji samo <code>measure</code>, ovo je dobar kod: tri reda, jedan ispod drugog, i nema šta da se traži. Nevolja dolazi sa drugom metodom koja menja temperaturu, jer se spisak tada prepisuje.</p>`],
      ["Šta je tačno puklo", `
        <p><code>correct</code> je napisan po ugledu na <code>measure</code>, a poziv <code>self.alarm.check</code> je ispušten. Možda i namerno, jer je u tom trenutku delovalo da ispravka ne može da bude opasna. Prevodilac nema šta da prijavi: oba oblika su ispravan kod.</p>
        <p>Ni testovi ne moraju da ga uhvate. Test za <code>measure</code> prolazi, test za displej posle ispravke prolazi, a „ispravka iznad granice“ niko nije zamislio kao poseban slučaj.</p>`],
      ["Druga cena: termometar zna sve", `
        <p>Da bi se <code>Sensor</code> uopšte napravio, potreban je alarm sa granicom. Ko hoće termometar u testu ili u drugom programu, vuče i sve slušaoce. A nov slušalac znači novo polje, nov argument u <code>new</code> i po jedan poziv na svakom mestu.</p>`],
      ["Šta bi bila popravka", `
        <p>Pozive treba izdvojiti u jednu metodu <code>notify</code> i zvati nju. To uklanja zaboravljen poziv i često je dovoljno. Ostaje da termometar poznaje svakog slušaoca po imenu, i to je ono što obrazac menja.</p>`],
      ["Složenost", `
        <p>Za k slušalaca svaka promena je k poziva. Isto je i u ostalim rešenjima.</p>`],
    ],
    frames(input) {
      const { limit, events } = input, st = trail(input, true), good = trail(input), f = [];
      f.push({ at: -1, s: st[0], hl: ["pub struct Sensor {"], say: "Dva mesta menjaju temperaturu. Svaka strelica je jedan poziv napisan rukom." });
      events.forEach((e, i) => {
        const miss = e.fix && e.value > limit;
        f.push({ at: i, s: st[i + 1], from: e.fix ? "c" : "m", miss, hl: e.fix ? ["self.display.shown = fixed;", "self.peak.max = self.peak.max.max(fixed);"] : ["self.display.shown = value;", "self.alarm.check(value);", "self.peak.max = self.peak.max.max(value);"],
          say: e.fix ? (miss ? `${code(name(e))} ide kroz ${code("correct")}: displej i dnevnik saznaju za ${code(e.value)}, a <b>alarm ne</b>, iako je granica ${code(limit)}.` : `${code(name(e))} ide kroz ${code("correct")}. Alarm nije obavešten, ali vrednost je u granici, pa se to ne primećuje.`)
            : `${code(e.value)} ide kroz ${code("measure")}: sva tri poziva su tu${e.value > limit ? ", i alarm zvoni" : ""}.` });
      });
      const got = st.at(-1), want = good.at(-1), ok = got.rung === want.rung;
      f.push({ at: events.length, s: got, end: true, want: ok ? null : want.rung, hl: ["pub fn correct(&mut self, fixed: i32) {"], answer: summary(got), say: ok
        ? `Alarm je zvonio koliko treba: ${code(got.rung)}. Ali isprekidana strelica i dalje nedostaje; čeka prvu ispravku preko granice.`
        : `Broj zvonjenja je ${code(got.rung)}, a treba ${code(want.rung)}. Od šest strelica jedna ne postoji, i ništa u programu na to ne ukazuje.` });
      return f;
    },
    draw(f, input) {
      const { limit, events } = input, m = [...chips(events, f.at), mark.cell("S", 24, 64, 222, 250, "", {}), mark.text("St", 40, 90, `Sensor, merenja: ${f.s.count}`, { size: 14, cls: "strong" }),
        ...box("M", M, "measure", { lines: ["poziva: 3"], state: f.from === "m" ? "active" : "idle" }), ...box("C", C, "correct", { lines: ["poziva: 2"], state: f.from === "c" ? "active" : "idle" })];
      for (let i = 0; i < 3; i++) {
        m.push(...wire(`m${i}`, M, L(i), { state: f.from === "m" ? "active" : "idle" }));
        if (i !== 1) m.push(...wire(`c${i}`, C, L(i), { state: f.from === "c" ? "active" : "idle" }));
      }
      if (f.miss || f.end) m.push(...wire("c1", C, L(1), { label: "nema poziva", state: f.miss || f.want != null ? "compare" : "ghost" }));
      m.push(...listeners(f.s, limit, (i) => (i === 1 && (f.miss || f.want != null) ? "compare" : f.from === "m" || (f.from === "c" && i !== 1) ? "active" : "idle")));
      if (f.want != null) m.push(mark.text("w", 628, 238, `trebalo je: ${f.want}`, { anchor: "middle", size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. Observer ----------
  const S = { x: 24, y: 64, w: 210, h: 250 }, lane = (i) => ({ ...S, y: L(i).y, h: 62 });
  const observer = {
    id: "slusaoci", tab: "2. Observer", name: "Prijavljeni slušaoci", file: "observer", title: "Termometar ima spisak, a ne imena", height: 340,
    time: "O(k) po promeni", space: "O(k)", best: true,
    lead: "Ko hoće temperaturu, prijavi se. Termometar drži spisak vrednosti koje umeju <code>update</code> i prolazi kroz njega na jednom jedinom mestu.",
    pro: "Nov slušalac je jedna prijava, bez izmene termometra; obaveštavanje je napisano jednom", con: "Iz termometra se ne vidi ko sluša; slušaoci menjaju svoje podatke kroz Cell",
    article: [
      ["Ideja", `
        <p><code>Sensor</code> je <i>Subject</i>: ima podatak i spisak prijavljenih. <code>Observer</code> je trait sa jednom metodom. <code>Display</code>, <code>Alarm</code> i <code>Peak</code> su <i>ConcreteObserver</i>: svaki sam zna šta radi sa brojem. Da je granica 8, zna samo alarm.</p>
        <p>Smer zavisnosti se time okreće. Ranije je termometar morao da zna za alarm; sada alarm zna da postoji nešto na šta može da se prijavi.</p>`],
      ["Zašto poziv ne može da se zaboravi", `
        <p>I <code>measure</code> i <code>correct</code> zovu <code>notify</code>, a spisak slušalaca je samo u njoj. Nova metoda koja menja temperaturu ima jedan poziv da napiše, ma koliko slušalaca bilo. Može da zaboravi i njega, ali tada niko ne sazna ništa, što se odmah vidi. Najteža greška, ona u kojoj sazna <i>deo</i> slušalaca, više ne postoji.</p>`],
      ["Odjava i slabe veze", `
        <p>Spisak drži <code>Weak</code>, a ne <code>Rc</code>. Da drži <code>Rc</code>, displej koji je ostatak programa odbacio živeo bi dok živi termometar, i dalje bi primao temperature koje niko ne gleda. Ovako je odjava prosto nestanak slušaoca: <code>upgrade</code> vrati <code>None</code>, a <code>retain</code> ga izbaci pri sledećem obaveštavanju.</p>`],
      ["Zamke", `
        <ul><li><b>Prijava vrednosti koja odmah nestane.</b> <code>sensor.subscribe(&amp;Rc::new(alarm))</code> se prevodi, a alarm nikad ne zazvoni: jedini <code>Rc</code> je privremen. Slušaoca mora da drži neko drugi.</li>
        <li><b>Izmena spiska usred obaveštavanja.</b> Slušalac koji bi iz <code>update</code> zvao <code>measure</code> traži <code>&amp;mut Sensor</code> dok ga <code>notify</code> već drži. Prevodilac to ne pušta. Ako se termometar stavi u <code>RefCell</code>, ista greška postaje pad tokom rada.</li>
        <li><b>Redosled.</b> Ovde je to redosled prijave, ali slušalac ne treba da računa na njega.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Slušaoca istovremeno drže termometar (da bi ga zvao) i klijent (da bi pročitao rezultat), pa <code>update</code> dobija samo <code>&amp;self</code>. Zato su podaci u <code>Cell</code>: menja se vrednost kroz deljenu referencu, bez provere tokom rada, jer se broj uvek ceo upiše ili pročita. Za složenije podatke ide <code>RefCell</code>.</p>
        <p><code>subscribe</code> je generička po <code>O</code> jer <code>Weak&lt;Alarm&gt;</code> prelazi u <code>Weak&lt;dyn Observer&gt;</code> tek pri ubacivanju u spisak.</p>`],
      ["Složenost", `
        <p>Za k slušalaca jedna promena je k provera slabe veze i k poziva. <code>measure</code> se vraća tek kad svi završe, pa jedan spor slušalac usporava termometar.</p>`],
    ],
    frames(input) {
      const { limit, events } = input, st = trail(input), f = [], bad = trail(input, true).at(-1);
      const names = ["Display", "Alarm", "Peak"], SUB = ["sensor.subscribe(&display);", "sensor.subscribe(&alarm);", "sensor.subscribe(&peak);"];
      f.push({ at: -1, subs: 0, s: st[0], hl: ["observers: Vec<Weak<dyn Observer>>,"], say: "Termometar počinje sa praznim spiskom. U njegovom tipu nema nijednog imena slušaoca." });
      names.forEach((n, i) => f.push({ at: -1, subs: i + 1, fresh: i, s: st[0], hl: [SUB[i]], say: [`${code("Display")} se prijavljuje. Termometar pamti slabu vezu ka nečemu što ume ${code("update")}, i ništa više.`, `${code("Alarm")} se prijavljuje isto tako. Granicu ${code(limit)} zadržava za sebe.`, `${code("Peak")} je treći. Za četvrtog bi bio potreban još jedan ovakav red.`][i] }));
      const DO = ["self.shown.set(value);", "if value > self.limit {", "self.max.set(self.max.get().max(value));"];
      events.forEach((e, i) => {
        const a = st[i], b = st[i + 1], over = e.value > limit;
        if (i === 0) {
          f.push({ at: 0, subs: 3, s: { ...a, count: b.count }, value: e.value, sent: -1, hl: ["self.notify(value);"], say: `Stiže ${code(e.value)}. ${code("measure")} ne zove nikoga po imenu, samo ${code("notify")}.` });
          const mid = [{ ...a, count: b.count, shown: b.shown }, { ...a, count: b.count, shown: b.shown, rung: b.rung }, b];
          names.forEach((n, j) => f.push({ at: 0, subs: 3, s: mid[j], value: e.value, sent: j, hl: ["observer.update(value);", DO[j]], say: [`Prvi na spisku dobija ${code(e.value)} i prikazuje ga. Termometar ne zna da je to displej.`, `Drugi sam poredi sa svojom granicom: ${code(`${e.value} > ${limit}`)} ${over ? "je tačno, pa zvoni" : "nije tačno, pa ćuti"}.`, `Treći pamti najvišu vrednost: ${code(b.max)}. Spisak je pročitan.`][j] }));
        } else f.push({ at: i, subs: 3, s: b, value: e.value, sent: 9, hl: [e.fix ? "self.notify(fixed);" : "self.notify(value);"], say: e.fix ? `Ispravka ${code(name(e))} ide istim putem, kroz isti ${code("notify")}. ${over ? `Alarm dobija ${code(e.value)} i <b>zvoni</b>.` : "Saznaju svi, a alarm ćuti."}` : `${code(e.value)}: svi dobijaju vrednost${over ? ", alarm zvoni" : ""}.` });
      });
      const s = st.at(-1);
      f.push({ at: events.length, subs: 3, s, end: true, answer: summary(s), hl: ["self.observers.retain(|weak| match weak.upgrade() {"], say: `Broj zvonjenja je ${code(s.rung)}.${bad.rung !== s.rung ? ` Pozivi po imenu su za isti niz dali ${code(bad.rung)}.` : ""} Dva mesta promene i tri prijave: ${code("2 + 3")} umesto ${code("2 × 3")}.` });
      return f;
    },
    draw(f, input) {
      const m = [...chips(input.events, f.at), mark.cell("S", S.x, S.y, S.w, S.h, "", { state: f.value != null ? "active" : "idle" }), mark.text("St", S.x + 16, 104, "Sensor", { size: 16, cls: "strong" }), mark.text("Sc", S.x + 16, 130, `merenja: ${f.s.count}`, { size: 13 }), mark.text("Ss", S.x + 16, 200, "observers", { size: 14, cls: "strong" }), mark.text("Sn", S.x + 16, 222, `prijavljeno: ${f.subs}`, { size: 13 })];
      for (let i = 0; i < f.subs; i++) {
        const now = f.sent === i || f.sent === 9;
        m.push(...wire(`w${i}`, lane(i), L(i), { state: now || f.fresh === i ? "active" : "idle" }));
        if (now) m.push(token(`t${i}`, 376, L(i).y + 12, f.value, { state: "active" }));
        if (f.fresh === i) m.push(mark.text("sub", 376, L(i).y + 20, "Weak<dyn Observer>", { anchor: "middle", size: 12 }));
      }
      m.push(...listeners(f.s, input.limit, (i) => (f.end ? "found" : f.sent === i || f.sent === 9 || f.fresh === i ? "active" : f.sent > i ? "seen" : i < f.subs ? "idle" : "ghost")));
      return m;
    },
  };

  // ---------- 3. redovi ----------
  const K = { x: 24, y: 64, w: 150, h: 250 }, qx = (j) => 236 + j * 46;
  const channel = {
    id: "redovi", tab: "3. Kanal", name: "Kanal po slušaocu", file: "channel", title: "Svaki slušalac dobija svoj red poruka", height: 340,
    time: "O(k) po promeni", space: "O(k · m)",
    lead: "<code>subscribe</code> ne prima slušaoca, nego vraća prijemnik. Termometar ostavlja vrednost u svaki red i ide dalje, a slušalac čita kad stigne.",
    pro: "Slušalac je običan prolaz kroz svoje podatke, i može da bude u drugoj niti", con: "Između promene i reakcije prolazi vreme, a red nepročitanih vrednosti raste bez granice",
    article: [
      ["Po čemu je ovo drugačije", `
        <p>U drugom rešenju termometar <b>zove</b> slušaoca i čeka ga. Ovde mu ostavlja poruku. Razdvojeni su i po vremenu, a ne samo po znanju jedno o drugom.</p>
        <p>Posledica u Rustu je prijatna: nema deljenih pokazivača, nema <code>Cell</code> ni trait-a. Svaki slušalac je jedini vlasnik svojih podataka, pa je alarm samo <code>filter</code> i <code>count</code>.</p>`],
      ["Zašto je ishod isti", `
        <p>Svaki red čuva redosled slanja, i svaki slušalac ima svoj red, pa vidi isti niz vrednosti kao i kod obaveštavanja pozivom. Razlika je kada ga vidi.</p>`],
      ["Zamke", `
        <ul><li><b>Čekanje bez kraja.</b> <code>display.iter()</code> se završava tek kad nestane pošiljalac. Da <code>run</code> ne pozove <code>drop(sensor)</code>, prva petlja bi zauvek čekala sledeću vrednost, u istoj niti koja bi trebalo da je pošalje.</li>
        <li><b>Red bez granice.</b> <code>channel()</code> prima koliko god pošalješ. Ako slušalac stane, a termometar ne, memorija raste. <code>sync_channel(n)</code> ima granicu, ali tada pošiljalac čeka.</li>
        <li><b>Zastarela vrednost.</b> Displeju treba samo najnovija, a u redu dobija i sve stare.</li></ul>`],
      ["Odjava", `
        <p>Ko odbaci <code>Receiver</code>, odjavio se: sledeći <code>send</code> vrati grešku i <code>retain</code> izbaci taj red. Isto ponašanje kao kod <code>Weak</code>, samo ga ovde daje sam kanal.</p>`],
      ["Složenost", `
        <p>Promena je k slanja, a u najgorem slučaju u memoriji stoji svih m vrednosti za svakog od k slušalaca. U scenama se to vidi kao polja koja se gomilaju.</p>`],
    ],
    frames(input) {
      const { limit, events } = input, st = trail(input), s = st.at(-1), n = events.length, f = [];
      f.push({ at: -1, put: 0, read: 0, hl: ["pub fn subscribe(&mut self) -> Receiver<i32> {"], say: "Svaka prijava napravi red. Ulaz ostaje kod termometra, a izlaz dobija slušalac." });
      events.forEach((e, i) => f.push({ at: i, put: i + 1, read: 0, hl: [e.fix ? "self.publish(fixed);" : "self.publish(value);"], say: i === 0 ? `${code(e.value)} ide u sva tri reda i ${code("measure")} je gotov. Niko još ništa nije pročitao, ni alarm.` : `${code(name(e))} ide za prethodnima.${e.value > limit ? " Granica je pređena, a <b>alarm to još ne zna</b>." : ""}` }));
      f.push({ at: n, put: n, read: 0, closed: true, hl: ["drop(sensor);"], say: "Termometar završava rad. Time su zatvoreni ulazi svih redova, pa čitanje ima gde da se završi." });
      f.push({ at: n, put: n, read: 1, closed: true, hl: ["let shown = display.iter().last().unwrap_or_default();"], say: `Displej prolazi kroz ceo svoj red, a treba mu samo poslednja vrednost, ${code(s.shown)}.` });
      f.push({ at: n, put: n, read: 2, closed: true, hl: ["let rung = alarm.iter().filter(|&value| value > limit).count();"], say: `Alarm broji vrednosti preko ${code(limit)}: ${code(s.rung)}. I ispravka je u redu, jer i ona ide kroz ${code("publish")}.` });
      f.push({ at: n, put: n, read: 3, closed: true, answer: summary(s), hl: ["let max = peak.iter().max().unwrap_or(i32::MIN);"], say: `Dnevnik nalazi najvišu, ${code(s.max)}. Ishod je isti kao kod prijavljenih slušalaca, ali je alarm saznao tek na kraju. U pravom programu bi svaki čitao u svojoj niti.` });
      return f;
    },
    draw(f, input) {
      const { limit, events } = input, s = trail(input).at(-1), m = [...chips(events, f.at), mark.cell("K", K.x, K.y, K.w, K.h, "", { state: f.closed ? "ghost" : f.put && f.at < events.length ? "active" : "idle" }),
        mark.text("Kt", K.x + 16, 182, "Sensor", { size: 16, cls: "strong" }), mark.text("Kn", K.x + 16, 206, f.closed ? "odbačen" : "3 ulaza", { size: 13 })];
      const want = [`pokazuje: ${s.shown}`, times(s.rung), `maks: ${s.max}`];
      ["display", "alarm", "peak"].forEach((n, i) => {
        const y = L(i).y, b = { x: 530, y, w: 206, h: 62 };
        if (!f.closed) m.push(mark.link(`k${i}`, K.x + K.w + 3, y + 31, 230, y + 31, { arrow: true, state: f.put && f.at < events.length ? "active" : "idle" }));
        if (!f.put) m.push(mark.text(`e${i}`, 244, y + 35, "prazan red", { size: 13 }));
        events.slice(0, f.put).forEach((e, j) => {
          const hit = i === 0 ? j === events.length - 1 : i === 1 ? e.value > limit : e.value === s.max;
          m.push(mark.cell(`q${i}_${j}`, qx(j), y + 12, 40, 38, e.value, { size: 15, state: f.read > i ? (hit ? "found" : "seen") : j === f.put - 1 && !f.closed ? "active" : "idle" }));
        });
        m.push(...box(`r${i}`, b, n, { lines: [f.read > i ? want[i] : "Receiver<i32>"], state: f.read === i + 1 ? "active" : f.read > i ? "found" : "idle" }));
      });
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [], verdictTitle: "Izabrano: prijavljeni slušaoci",
    verdict: () => `<p>Pozivi po imenu otpadaju jer alarm ne sazna za ispravku. Slušaoci i kanal su oba tačni, pa odlučuje vreme: kad se <code>correct</code> vrati, prijavljeni alarm je već zazvonio, a kod kanala poruka tek čeka da je neko pročita.</p>
      <ul><li><b>Gde izabrano gubi:</b> slušalac menja svoje podatke kroz <code>Cell</code>, mora da živi u <code>Rc</code>, i radi u istoj niti. Ako piše na disk ili šalje poruku preko mreže, termometar ga čeka. Tada uzmi kanal.</li>
      <li><b>Kad ne treba ni jedno:</b> dva slušaoca poznata unapred. Dovoljna je jedna metoda <code>notify</code> sa dva obična poziva.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pozivi po imenu</th><th>slušaoci</th><th>kanal</th></tr></thead><tbody>
        <tr><td>nov slušalac</td><td>polje, argument u <code>new</code>, poziv u <code>measure</code> i u <code>correct</code></td><td>struktura sa <code>update</code> i jedna prijava</td><td>jedna prijava i petlja koja čita</td></tr>
        <tr><td>treće mesto koje menja temperaturu</td><td>svi pozivi još jednom</td><td>jedan poziv <code>notify</code></td><td>jedan poziv <code>publish</code></td></tr>
        <tr><td>slušalac koji dolazi i odlazi tokom rada</td><td>ne može bez <code>Option</code> polja</td><td>odbaci se <code>Rc</code></td><td>odbaci se <code>Receiver</code></td></tr>
        <tr><td>slušalac u drugoj niti</td><td>zaključavanje</td><td><code>Arc</code>, <code>Mutex</code> i <code>Send + Sync</code></td><td>bez izmene</td></tr>
        <tr><td>slušalac koji sme da odbije promenu</td><td>povratna vrednost</td><td><code>update</code> vraća <code>Result</code></td><td>ne može, promena je već gotova</td></tr></tbody></table>`],
      ["Kako to izgleda u poznatim paketima", `
        <p>U standardnoj biblioteci nema gotovog spiska slušalaca, ali ima kanal, <code>std::sync::mpsc</code>. Slova znače „više pošiljalaca, jedan primalac“, pa je za više slušalaca potreban po jedan kanal za svakog, kao u trećem rešenju.</p>
        <p>Paket <code>tokio</code> ima kanale baš za ovaj problem, i razlikuje dve potrebe koje smo ovde videli. <code>broadcast</code> daje svakom primaocu svaku vrednost, što treba alarmu. <code>watch</code> čuva samo najnoviju, što treba displeju.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Spisak zatvorenja,</b> <code>Vec&lt;Box&lt;dyn FnMut(i32)&gt;&gt;</code>. Isti obrazac bez trait-a, i kraći kad slušalac samo prosleđuje broj. Odjava je teža, jer zatvorenje nema ime po kome bi se našlo, pa <code>subscribe</code> mora da vrati broj prijave.</li>
        <li><b>Slušalac koji sam pita.</b> Umesto vrednosti dobije samo znak „promenilo se“, pa pročita šta mu treba. Korisno kad je podataka mnogo, a svako koristi drugi deo.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const G = { client: { x: 20, y: 24, w: 170, h: 56 }, sensor: { x: 20, y: 176, w: 190, h: 64 }, trait: { x: 480, y: 24, w: 250, h: 56 }, alarm: { x: 480, y: 176, w: 250, h: 64 } };
  const structure = {
    label: "Uloge u obrascu Observer i ko koga poznaje", height: 264,
    frames: () => [
      { on: ["sensor"], say: "<b>Subject</b>, ovde <code>Sensor</code>: ima podatak koji se menja i spisak prijavljenih." },
      { on: ["sensor", "trait"], w: "hold", say: "<b>Observer</b> je trait sa metodom <code>update</code>. Termometar drži slabe veze ka njemu, a ne ka alarmu." },
      { on: ["alarm", "trait"], w: "impl", say: "<b>ConcreteObserver</b>, ovde <code>Alarm</code>, <code>Display</code> i <code>Peak</code>: implementira trait i sam odlučuje šta će sa vrednošću." },
      { on: ["client", "sensor", "alarm"], w: "join", say: "<b>Klijent</b> jedini poznaje obe strane. Između termometra i alarma nema strelice, i to je cela poenta." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, rest = "idle") => (f.w === k ? "active" : rest);
      return [...box("client", G.client, "run", { lines: ["klijent"], state: st("client") }), ...box("sensor", G.sensor, "Sensor", { lines: ["notify()"], state: st("sensor") }), ...box("trait", G.trait, "trait Observer", { lines: ["update(value)"], state: st("trait") }), ...box("alarm", G.alarm, "Alarm", { lines: ["Display, Peak isto"], state: st("alarm") }),
        mark.link("hold", 214, 190, 474, 62, { arrow: true, state: w("hold") }), ...wire("impl", G.alarm, G.trait, { state: w("impl", "ghost") }), ...wire("cs", G.client, G.sensor, { state: w("join") }),
        mark.link("ca", 194, 60, 474, 206, { arrow: true, state: w("join") })];
    },
  };
  const R = { hold: { x: 24, y: 96, w: 150, h: 56 }, src: { x: 300, y: 96, w: 170, h: 56 }, scr: { x: 566, y: 96, w: 170, h: 56 } };
  const cycle = {
    label: "Zašto spisak drži slabe veze: brojanje jakih pokazivača", height: 250,
    frames: () => [
      { src: 2, scr: 2, back: "Rc", prog: true, say: "Ekran drži termometar jer ga čita, a termometar drži ekran jer ga obaveštava. Obe veze su <code>Rc</code>, i program drži oba." },
      { src: 1, scr: 1, back: "Rc", bad: true, say: "Program odbaci i jedno i drugo. Brojevi padaju na 1, a ne na 0: svako drži onog drugog. <b>Ta memorija se više ne oslobađa.</b>" },
      { src: 2, scr: 1, back: "Weak", prog: true, say: "Sa <code>Weak</code> u spisku termometar ekran ne broji kao svoj. Jaka veza ide samo u jednom smeru." },
      { src: 0, scr: 0, back: "Weak", gone: true, say: "Kad program odbaci ekran, njegov broj padne na 0. On tada pusti termometar, pa i taj broj padne na 0." },
    ],
    draw(f) {
      const st = f.bad ? "compare" : f.gone ? "ghost" : "seen";
      return [...box("hold", R.hold, "program", { state: f.prog ? "active" : "ghost" }), ...box("src", R.src, "termometar", { lines: [`jakih: ${f.src}`], state: st }), ...box("scr", R.scr, "ekran", { lines: [`jakih: ${f.scr}`], state: st }),
        ...(f.gone ? [] : [mark.link("up", R.scr.x - 3, 108, R.src.x + R.src.w + 3, 108, { arrow: true, state: f.bad ? "compare" : "active" }), mark.link("dn", R.src.x + R.src.w + 3, 142, R.scr.x - 3, 142, { arrow: true, state: f.back === "Weak" ? "ghost" : f.bad ? "compare" : "active" }), mark.text("un", 518, 96, "Rc", { anchor: "middle", size: 13 }), mark.text("dw", 518, 164, f.back, { anchor: "middle", size: 13, cls: "strong" })]),
        ...(f.prog ? [...wire("p1", R.hold, R.src, { state: "active" }), mark.link("p2a", 99, 93, 99, 40, { state: "active" }), mark.link("p2b", 99, 40, 651, 40, { state: "active" }), mark.link("p2c", 651, 40, 651, 92, { arrow: true, state: "active" })] : []),
        mark.text("n", 24, 226, f.prog ? `veza u spisku: ${f.back}` : f.bad ? "oba ostaju u memoriji" : "oba su oslobođena", { size: 14, cls: f.prog ? "" : "strong" })];
    },
  };

  LC.start({
    title: "Observer", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Ko hoće da sazna za promenu, prijavi se; izvor obaveštava ceo spisak i nikoga ne poznaje po imenu.",
    input: {
      fields: [{ id: "limit", label: "granica", size: 4 }, { id: "events", label: "merenja i ispravke (~)", size: 24 }],
      presets: [
        { label: "Ispravka preko granice", values: { limit: "8", events: "5 7 ~9 6" } },
        { label: "Bez ispravki", values: { limit: "8", events: "4 10 12 7" } },
        { label: "Dve ispravke", values: { limit: "5", events: "3 ~6 4 9 ~8" } },
        { label: "Ispravka naniže", values: { limit: "8", events: "9 ~5 6" } },
        { label: "Jedno merenje", values: { limit: "8", events: "7" } },
      ],
      parse({ limit, events }) {
        if (!/^\d{1,2}$/.test(limit.trim()) || Number(limit) < 1 || Number(limit) > 20) throw new Error("Granica je ceo broj od 1 do 20.");
        const list = events.trim().split(/[\s,]+/).filter(Boolean).map((t) => {
          if (!/^~?\d{1,2}$/.test(t) || Number(t.replace("~", "")) > 22) throw new Error(`„${t}“ nije temperatura od 0 do 22, ni ispravka kao ~9.`);
          return { fix: t[0] === "~", value: Number(t.replace("~", "")) };
        });
        if (!list.length || list.length > 6) throw new Error("Za prikaz treba jedan do šest događaja.");
        if (list[0].fix) throw new Error("Prvo ide merenje, pa tek onda ispravka.");
        return { limit: Number(limit), events: list };
      },
      random: (rnd) => ({ limit: 1 + Math.floor(rnd() * 20), events: Array.from({ length: 1 + Math.floor(rnd() * 6) }, (_, i) => ({ fix: i > 0 && rnd() < 0.4, value: Math.floor(rnd() * 23) })) }),
      // Pozivi po imenu ne javljaju alarmu ispravke; sve ostalo je kod svih rešenja isto.
      valid({ limit, events }, answer, scene) {
        const v = events.map((e) => e.value), heard = events.filter((e) => !(scene.id === "pozivi" && e.fix));
        return answer === `merenja ${events.filter((e) => !e.fix).length}, displej ${v.at(-1)}, alarma ${heard.filter((e) => e.value > limit).length}, maks ${Math.max(...v)}`;
      },
    },
    scenes: [task, direct, observer, channel],
    compare,
    deep: {
      title: "Observer, dublje",
      figures: { "Struktura": structure, "Rešenje": cycle },
      article: [
        ["Problem", `
          <p>Jedan deo programa ima podatak koji se menja, a više drugih delova treba nešto da uradi kad se to dogodi. Koji su to delovi, zna se tek u celini programa, i vremenom ih je sve više.</p>
          <p>Ako svako sam stalno proverava da li se podatak promenio, troši rad i svejedno kasni. Ako ih izvor sam poziva, mora da ih poznaje, pa najjednostavniji deo programa na kraju zavisi od svih ostalih.</p>`],
        ["Rešenje", `
          <p>Izvor vodi spisak i nudi prijavu. Od prijavljenih traži samo jednu metodu. Kad se podatak promeni, prođe kroz spisak, na jednom mestu u kodu, i svakome javi.</p>
          <p>Spisak međutim znači da izvor drži slušaoce, a slušaoci često drže izvor. U jeziku koji broji pokazivače, to je krug. Slika pokazuje zašto je u spisku <code>Weak</code>.</p>`],
        ["Analogija", `
          <p>Obaveštenja škole roditeljima. Razredni starešina ne pamti ko je čiji roditelj i šta će ko sa porukom; ima spisak brojeva i šalje istu poruku svima na njemu. Ko se upiše, dobija poruke, ko promeni broj a ne javi, ne dobija. Nov roditelj se upisuje na spisak, a način slanja se zbog njega ne menja.</p>`],
        ["Struktura", `
          <ul><li><b>Subject</b>: <code>Sensor</code>. Ima <code>subscribe</code> i privatnu metodu <code>notify</code>.</li>
          <li><b>Observer</b>: <code>trait Observer</code>, sa jednom metodom <code>update</code>.</li>
          <li><b>ConcreteObserver</b>: <code>Display</code>, <code>Alarm</code>, <code>Peak</code>.</li>
          <li><b>Klijent</b>: <code>run</code>. Pravi obe strane, spaja ih i drži slušaoce u životu.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Ista promena zanima više delova, a onaj ko je pravi ne treba da zna koje.</li>
          <li>Slušaoci dolaze i odlaze tokom rada: otvoren prozor, povezan klijent, uključen dodatak.</li>
          <li>Izvor je u biblioteci, a slušaoci su u programu koji je koristi, pa ih izvor ne može poznavati.</li></ul>
          <p>Ne primenjuje se kad postoji jedan slušalac (pozovi ga, ili vrati vrednost), niti kad je bitno kojim redom se reaguje. Ako dnevnik mora da upiše pre nego što alarm zazvoni, to je postupak u dva koraka i treba da piše kao postupak.</p>`],
        ["Kako se implementira", `
          <ol><li>Odluči šta slušalac dobija. Ovde je to nova vrednost; ako je podatak velik, dovoljna je referenca.</li>
          <li>Odluči da li reakcija mora da bude gotova pre nego što izmena „važi“. Ako mora, idu prijavljeni slušaoci; ako ne mora, razmisli o kanalu.</li>
          <li>Napiši trait sa jednom metodom koja uzima <code>&amp;self</code>.</li>
          <li>U izvor dodaj <code>Vec&lt;Weak&lt;dyn Observer&gt;&gt;</code>, <code>subscribe</code> i jednu privatnu metodu <code>notify</code>.</li>
          <li>Pronađi <b>sva</b> mesta koja menjaju podatak i neka svako zove <code>notify</code>. Najsigurnije je da podatak bude privatan i da se menja kroz jednu metodu.</li>
          <li>Test: prijavi, promeni, odbaci slušaoca, promeni opet. Broj poziva mora da ostane isti.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> termometar se prevodi i testira bez alarma i displeja.</li>
          <li><b>Za:</b> sporedna mesta, kao <code>correct</code>, ne mogu da obaveste samo deo slušalaca.</li>
          <li><b>Protiv:</b> iz <code>measure</code> se ne vidi šta će se sve dogoditi. Pri traženju greške prvo se traže sve prijave.</li>
          <li><b>Protiv:</b> lančana reakcija. Ako slušalac i sam ima slušaoce, jedna promena može da pokrene niz koji niko nije video u celini.</li>
          <li><b>Protiv:</b> u Rustu traži <code>Rc</code>, <code>Weak</code> i <code>Cell</code>, dakle deljenje koje bi se inače izbeglo.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../mediator/index.html"><b>Mediator</b></a> takođe uklanja međusobno poznavanje, ali sam odlučuje ko na šta reaguje. Observer ne odlučuje ništa, samo prosleđuje.</li>
          <li><a href="../command/index.html"><b>Command</b></a> pretvara poziv u vrednost. Poruka u kanalu je blizu toga: zapisana je sada, a obradiće se kasnije.</li>
          <li><a href="../chain_of_responsibility/index.html"><b>Chain of Responsibility</b></a> takođe prolazi kroz niz primalaca, ali staje kod prvog koji preuzme posao. Ovde dobijaju svi.</li>
          <li><a href="../strategy/index.html"><b>Strategy</b></a> drži jednu zamenljivu vrednost iza trait-a, a Observer njih proizvoljno mnogo. Strategija vraća rezultat koji vlasniku treba; slušalac ne vraća ništa.</li><li><a href="../../memory/cell_types/index.html"><b>Cell and OnceCell</b></a>: izmena kroz deljeni pogled, kad je vrednost mala.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/observer" target="_blank" rel="noopener">Observer</a>.</p>`],
      ],
    },
  });
})();
