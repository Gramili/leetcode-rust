// Options struct with Default: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 336, HOST = "db.local";

  // Redosled kao u potpisu connect(host, timeout, tls, compress, retries).
  const NAMES = ["timeout", "tls", "compress", "retries"];
  const TYPE = { timeout: "u32", tls: "bool", compress: "bool", retries: "u32" };
  const DEFAULT = { timeout: 10, tls: true, compress: false, retries: 0 };
  const describe = (v) => `${HOST}: tls ${v.tls}, compress ${v.compress}, timeout ${v.timeout}, retries ${v.retries}`;
  const wanted = (settings) => ({ ...DEFAULT, ...Object.fromEntries(settings.map((s) => [s.name, s.value])) });
  /**
   * Poziv po mestima: pozivalac zna koja su mesta zauzeta navedenim podešavanjima, ali ih popuni
   * redom kojim ih je naveo. Na ostala upiše podrazumevanu vrednost. Vraća { name, value } po mestu.
   */
  const placed = (settings) => {
    const spots = NAMES.filter((n) => settings.some((s) => s.name === n));
    return NAMES.map((n) => (spots.includes(n) ? { ...settings[spots.indexOf(n)] } : { name: n, value: DEFAULT[n], extra: true }));
  };
  const badType = (args) => args.findIndex((a, i) => TYPE[a.name] !== TYPE[NAMES[i]]);
  const received = (args) => Object.fromEntries(NAMES.map((n, i) => [n, args[i].value]));
  /** Svi rasporedi četiri vrednosti po četiri mesta, sa ishodom prevođenja. */
  const ORDERS = (() => {
    const out = [], go = (left, got) => { if (!left.length) out.push(got); left.forEach((x, i) => go(left.filter((_, k) => k !== i), [...got, x])); };
    go([0, 1, 2, 3], []);
    return out.map((o) => ({ o, compiles: o.every((x, i) => TYPE[NAMES[x]] === TYPE[NAMES[i]]), right: o.every((x, i) => x === i) }));
  })();

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Veza sa bazom i četiri podešavanja", height: H,
    lead: "Uz adresu baze idu četiri podešavanja: koliko se čeka, da li je veza zaštićena, da li se podaci sažimaju i koliko puta se pokušava ponovo. Dva su broja, a dva su <code>bool</code>.",
    article: [
      ["Šta se tačno traži", `
        <p>Pozivalac navodi samo ono što želi drugačije od uobičajenog, redom koji mu odgovara. Uobičajeno je: čekanje 10 sekundi, <code>tls</code> uključen, sažimanje isključeno, bez ponovnih pokušaja. Veza mora da nastane tačno sa onim što je navedeno, ili program ne sme da se prevede.</p>
        <p><code>tls</code> je šifrovanje veze. Ako se greškom isključi, lozinka za bazu putuje mrežom nezaštićena, a sve i dalje radi. To je razlog zašto se ovde ne gleda samo broj sekundi.</p>`],
      ["Koliko rasporeda prevodilac propušta", `
        <p>Četiri vrednosti mogu da se poređaju na 24 načina. Prevodilac proverava samo tip: broj mora na mesto broja, a <code>bool</code> na mesto <code>bool</code>-a. To zadovoljavaju 2 × 2 = 4 rasporeda. Jedan je tačan, a tri su pogrešna i <b>prolaze</b>. Test <code>orders_that_compile</code> ih prebrojava.</p>
        <p>Dakle, prevodilac uhvati 20 od 23 greške. Preostale tri su najgore, jer izgledaju kao ispravan kod.</p>`],
      ["Zašto se ovo pojavi tek kasnije", `
        <p>Funkcija je počela sa adresom i čekanjem. Treći argument je dodat za zaštitu, četvrti za brzinu, peti posle prvog prekida mreže. Nijedno dodavanje nije bilo povod da se oblik promeni, a zajedno su dali poziv <code>connect("db.local", 30, true, false, 3)</code>, koji se bez potpisa ne može pročitati.</p>`],
    ],
    frames({ settings }) {
      const w = wanted(settings), f = [{ n: 0, say: `Četiri podešavanja i njihove uobičajene vrednosti. Pozivalac navodi samo ono što hoće: ${code(settings.length)} od ${code(4)}.` }];
      settings.forEach((s, i) => f.push({ n: i + 1, say: `${code(`${s.name}=${s.value}`)}${s.value === DEFAULT[s.name] ? ". To je ionako uobičajena vrednost, ali je navedena." : `, umesto uobičajenog ${code(DEFAULT[s.name])}.`}` }));
      f.push({ n: settings.length, all: true, say: `To je veza koju pozivalac želi. ${w.tls ? `Pošto je ${code("tls")} uključen, lozinka ne sme da ode nezaštićena.` : `Ovde je ${code("tls")} namerno isključen, na primer za bazu na istom računaru.`}` });
      f.push({ grid: 1, say: `Kad se vrednosti pišu bez imena, bitan je samo redosled. Četiri vrednosti mogu da stanu na četiri mesta na ${code(24)} načina. Prvi je tačan.` });
      f.push({ grid: 2, answer: describe(w), say: `Prevodilac odbije ${code(20)}, jer se tip ne slaže. Istaknuta tri se <b>prevedu i rade pogrešno</b>. Tražimo poziv u kome mesto ništa ne znači.` });
      return f;
    },
    draw(f, { settings }) {
      const m = [];
      if (f.grid) {
        m.push(label("g", 16, 26, "raspored četiri vrednosti po mestima; 1 2 3 4 je potpis"));
        ORDERS.forEach(({ o, compiles, right }, i) => m.push(mark.cell(`p${i}`, 16 + (i % 6) * 122, 40 + Math.floor(i / 6) * 48, 114, 38, o.map((x) => x + 1).join(" "), { size: 15, state: right ? "found" : f.grid === 1 ? "idle" : compiles ? "compare" : "ghost" })));
        m.push(mark.text("g1", 16, 262, "1 timeout   2 tls   3 compress   4 retries", { size: 14 }));
        if (f.grid === 2) m.push(mark.text("g2", 16, 296, "ne prevodi se: 20, tačno: 1, prevodi se a pogrešno: 3", { size: 15, cls: "strong" }));
        return m;
      }
      const seen = settings.slice(0, f.n), w = { ...DEFAULT, ...Object.fromEntries(seen.map((s) => [s.name, s.value])) };
      m.push(label("a", 210, 26, "uobičajeno"), label("b", 390, 26, "traži se"));
      NAMES.forEach((n, i) => {
        const y = 40 + i * 56, mine = seen.find((s) => s.name === n), now = seen.at(-1)?.name === n && !f.all;
        m.push(mark.text(`n${i}`, 16, y + 27, `${n}: ${TYPE[n]}`, { size: 15, cls: "strong" }), mark.cell(`d${i}`, 210, y, 130, 42, DEFAULT[n], { size: 16, state: mine ? "dim" : "idle" }),
          mark.cell(`w${i}`, 390, y, 130, 42, mine || f.all ? w[n] : "", { size: 16, state: now ? "active" : f.all ? "found" : mine ? "seen" : "ghost" }));
      });
      m.push(mark.text("h", 16, 298, f.all ? describe(w) : `baza: ${HOST}`, { size: 14 }));
      return m;
    },
  };

  // ---------- 1. po mestima ----------
  const rowY = (i) => 40 + i * 48;
  const positional = {
    id: "mesta", tab: "1. Pet argumenata", name: "Argumenti po mestima", file: "positional", title: "Vrednost ide na mesto, a ime ne vidi niko", height: H,
    lead: "Svako podešavanje je još jedan argument. Na mestu poziva stoje samo vrednosti, i prevodilac ih proverava samo po tipu.",
    pro: "Najkraće za jedan ili dva argumenta različitog tipa; ne može da se zaboravi nijedan", con: "Dva argumenta istog tipa mogu da zamene mesta, a poziv se i dalje prevodi",
    article: [
      ["Šta ovde pođe naopako", `
        <p>Pozivalac zna koje vrednosti hoće i zna da ih ima četiri. Ređa ih redom kojim razmišlja, a ne redom iz potpisa. Kad se pomešaju broj i <code>bool</code>, prevodilac to javi:</p>
        <pre><code>error[E0308]: arguments to this function are incorrect
   expected \`u32\`, found \`bool\`
help: swap these arguments</code></pre>
        <p>Kad se pomešaju dva <code>bool</code>-a, nema šta da javi. Funkcija dobije tačno ono što je tražila: dva <code>bool</code>-a.</p>`],
      ["Šta piše na mestu poziva", `
        <p><code>connect("db.local", 30, false, true, 3)</code>. Onaj ko pregleda izmenu vidi pet vrednosti, od kojih su dve <code>false</code> i <code>true</code>. Da bi proverio poziv, mora da otvori potpis. Uglavnom ga ne otvori. Uređivač ume da prikaže imena parametara, ali ne i pregled izmena na sajtu.</p>`],
      ["Promena potpisa", `
        <ul><li><b>Nov argument</b> lomi sve pozive (E0061). To je naporno, ali se bar vidi.</li>
        <li><b>Zamena mesta dva argumenta istog tipa</b> ne lomi nijedan. Svi postojeći pozivi se prevode i svi počnu da rade pogrešno.</li></ul>`],
      ["Kada je ovo sasvim dobro", `
        <p>Kad su argumenti malobrojni, različitog tipa i svi obavezni: <code>fs::write(path, bytes)</code>. Struktura bi tu dodala samo buku.</p>`],
    ],
    frames({ settings }) {
      const args = placed(settings), bad = badType(args), got = received(args), w = wanted(settings), f = [];
      f.push({ at: -1, hl: ["pub fn connect("], say: `Levo je ono što pozivalac piše, redom kojim je naveo podešavanja. Desno su mesta iz potpisa. Povezuje ih samo redni broj.` });
      f.push({ at: 0, hl: ["host: &str,"], say: `Prvo mesto je adresa, i ona je jedini tekst. Tu nema čime da se pogreši.` });
      for (let i = 0; i < 4; i++) {
        const a = args[i], n = NAMES[i], hl = [`${n}: ${TYPE[n]},`];
        if (i === bad) {
          f.push({ at: i + 1, err: true, hl, say: `Mesto ${code(n)} traži ${code(TYPE[n])}, a dobija ${code(a.value)} (${code(TYPE[a.name])}). Tipovi se razlikuju, pa se program <b>ne prevodi</b>.` });
          f.push({ at: i + 1, err: true, end: true, answer: "ne prevodi se: E0308", hl, say: `Ova greška je dobra greška: uhvaćena je pre pokretanja. Ali samo zato što su se sudarili broj i ${code("bool")}. Probaj primer „Zamenjen tls“.` });
          return f;
        }
        const ok = a.name === n, same = a.value === w[n];
        f.push({ at: i + 1, hl, say: ok ? `${code(n)} dobija ${code(a.value)}. ${a.extra ? "Pozivalac ga nije ni hteo menjati, ali mesto ne sme da ostane prazno, pa mora da zna i uobičajenu vrednost." : "Mesto se poklopilo sa namerom."}`
          : `Pozivalac misli na ${code(a.name)}, a vrednost stiže na mesto ${code(n)}. Tip je isti, ${code(TYPE[n])}, pa prevodilac nema primedbu.${same ? " Vrednosti su slučajno iste, pa se zamena ovaj put ne oseti." : ""}` });
      }
      const wrong = NAMES.filter((n) => got[n] !== w[n]);
      f.push({ at: 5, end: true, wrong, answer: describe(got), hl: ["pub fn open_database() -> String {"], say: wrong.length
        ? `Veza je uspostavljena, a pogrešno je: ${code(wrong.join(", "))}. ${wrong.includes("tls") && !got.tls ? "<b>Lozinka ide mrežom nezaštićena</b>, i nigde nema nikakve poruke." : "Program radi i ništa ne prijavljuje."}`
        : `Ovaj put je sve na svom mestu. Program ne ume da kaže da li je to zato što je neko pogledao potpis ili slučajno.` });
      return f;
    },
    draw(f, { settings }) {
      const args = placed(settings), m = [label("a", 16, 26, "pozivalac misli na"), label("b", 190, 26, "piše"), label("c", 420, 26, "mesto u potpisu")];
      const rows = [{ name: "host", value: `"${HOST}"` }, ...args];
      rows.forEach((a, i) => {
        const y = rowY(i), n = i ? NAMES[i - 1] : "host", done = i <= f.at, now = i === f.at, off = i > 0 && a.name !== n, err = f.err && now, hot = f.end && f.wrong?.includes(n);
        const st = err || (done && off) || hot ? "compare" : f.end && !f.err ? "found" : now ? "active" : done ? "seen" : "idle";
        m.push(mark.text(`m${i}`, 16, y + 24, a.name, { size: 14 }), mark.cell(`v${i}`, 190, y, 120, 38, a.value, { size: 14, state: st }), mark.cell(`p${i}`, 420, y, 180, 38, `${n}: ${i ? TYPE[n] : "&str"}`, { size: 14, state: st }));
        if (done) m.push(mark.link(`l${i}`, 313, y + 19, 416, y + 19, { arrow: !err, state: err ? "compare" : now ? "active" : "idle" }));
        if (done && !err && off) m.push(mark.text(`o${i}`, 616, y + 24, "nije ono", { size: 13 }));
        if (err) m.push(mark.text(`e${i}`, 616, y + 24, "E0308", { size: 14, cls: "strong" }));
      });
      if (f.end) m.push(mark.text("res", 16, 312, f.err ? "program se ne prevodi" : describe(received(args)), { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. Options ----------
  const options = {
    id: "opcije", tab: "2. Struktura i Default", name: "Struktura podešavanja", file: "options", title: "Vrednost nalazi svoje polje po imenu", height: H, best: true,
    lead: "Podešavanja postaju jedna struktura. Navodi se samo ono što odstupa, uz ime polja, a <code>..Options::default()</code> popuni ostatak.",
    pro: "Ime stoji uz vrednost, redosled ne znači ništa, a uobičajene vrednosti su na jednom mestu", con: "Nema mesta za pravilo između dva polja; i dalje možeš da napišeš pogrešnu vrednost uz pravo ime",
    article: [
      ["Ideja", `
        <p>Rust nema imenovane argumente, ali ima imenovana polja. Struktura sa poljima je zato zamena za njih: <code>connect(host, &amp;Options { retries: 3, timeout: 30, ..Options::default() })</code> se čita bez potpisa.</p>`],
      ["Zašto zamena mesta više nije moguća", `
        <p>Vrednost se vezuje za ime, a ne za mesto. Dva <code>bool</code>-a mogu da stoje bilo kojim redom, i rezultat je isti; to proverava test <code>order_of_names_does_not_matter</code>. Pogrešno otkucano ime prevodilac javi, i još predloži pravo:</p>
        <pre><code>error[E0560]: struct \`Options\` has no field named \`timeuot\`
help: a field with a similar name exists</code></pre>`],
      ["Šta rade dve tačke", `
        <p>Izraz posle <code>..</code> napravi <b>celu</b> vrednost, i iz nje se uzmu polja koja nisu navedena. Ostatak se baci. Ako je neko polje skupo za pravljenje, plaća se i kad je navedeno; test <code>default_is_built_whole</code> to potvrđuje. Za brojeve i <code>bool</code> je svejedno.</p>
        <p>Posle <code>..</code> može da stoji i druga vrednost istog tipa: <code>Options { timeout: 120, ..main.clone() }</code> znači „kao glavna veza, samo sa dužim čekanjem“.</p>`],
      ["Default se piše rukom", `
        <p><code>#[derive(Default)]</code> bi za čekanje dao <code>0</code>, a za <code>tls</code> <code>false</code>. Prvo znači da veza odmah odustaje, a drugo da je nezaštićena. Izvedeni <code>Default</code> je dobar samo kad je nula u svakom polju zaista razumna vrednost.</p>
        <p>Isto važi za izbor uobičajenih vrednosti uopšte: ono što se dobije kad se ništa ne napiše treba da bude <b>bezbedno</b>. Ko hoće nezaštićenu vezu, mora to da napiše.</p>`],
      ["Obavezno ostaje argument", `
        <p>Adresa nema razumnu uobičajenu vrednost. Kad bi bila polje, <code>Default</code> bi morao nešto da izmisli, na primer prazan tekst, i program bi se prevodio i bez adrese. Zato je ona argument, a u strukturi je samo ono što sme da se izostavi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Bez <code>..</code> moraju sva polja</b> (E0063). To je ponekad baš ono što hoćeš, na primer u testu koji treba da te upozori na novo polje.</li>
        <li><b><code>let Options { … } = options</code> bez <code>..</code></b> u telu funkcije radi isto sa druge strane: kad dodaš polje, <code>connect</code> se ne prevodi dok ga ne upotrebi (E0027).</li>
        <li><b>Prima se <code>&amp;Options</code>,</b> pa ista podešavanja mogu za više veza.</li></ul>`],
    ],
    frames({ settings }) {
      const w = wanted(settings), missing = NAMES.filter((n) => !settings.some((s) => s.name === n)), f = [];
      f.push({ n: 0, hl: ["pub struct Options {"], say: `U sredini su polja strukture, desno uobičajene vrednosti. ${settings.length ? "Levo je ono što je pozivalac naveo, istim redom kao malopre." : "Pozivalac nije naveo ništa."}` });
      settings.forEach((s, i) => {
        const cross = NAMES.indexOf(s.name) !== i;
        f.push({ n: i + 1, hl: [`pub ${s.name}: ${TYPE[s.name]},`], say: `${code(`${s.name}: ${s.value}`)} ide u polje ${code(s.name)}, ${cross ? `iako je napisano kao ${i + 1}. po redu. Mesto ništa ne znači.` : "jer tako piše uz vrednost."}${s.value === DEFAULT[s.name] ? " Ista vrednost je i uobičajena, pa je ovaj red mogao da se izostavi." : ""}` });
      });
      f.push({ n: settings.length, rest: true, hl: ["..Options::default()"], say: missing.length ? `Nije navedeno: ${code(missing.join(", "))}. Dve tačke te vrednosti uzimaju iz ${code("Options::default()")}, a pozivalac ne mora ni da zna koje su.` : `Navedena su sva četiri polja, pa se iz ${code("Options::default()")} ništa ne uzima. Red sa dve tačke tada nije ni potreban.` });
      f.push({ n: settings.length, rest: true, end: true, answer: describe(w), hl: ["pub fn connect(host: &str, options: &Options) -> String {"], say: (() => {
        const args = placed(settings), bad = badType(args) >= 0, p = describe(received(args));
        return `Veza je tačno onakva kakva se traži. ${bad ? "Isti redosled po mestima se nije ni prevodio, a ovde redosled nije važan." : p === describe(w) ? "Po mestima je ovaj put ispalo isto, ali samo zato što se redosled poklopio ili su vrednosti iste." : "Iste vrednosti, istim redom, po mestima su dale drugu vezu, bez ijedne poruke."}`;
      })() });
      return f;
    },
    draw(f, { settings }) {
      const m = [label("a", 16, 26, "navedeno"), label("b", 300, 26, "Options"), label("c", 580, 26, "default()")], y = (i) => 44 + i * 56, w = wanted(settings);
      settings.forEach((s, i) => m.push(mark.cell(`s${i}`, 16, y(i), 166, 40, `${s.name}: ${s.value}`, { size: 14, state: i === f.n - 1 && !f.rest ? "active" : i < f.n ? "seen" : "idle" })));
      if (!settings.length) m.push(mark.text("none", 16, 70, "ništa", { size: 14 }));
      NAMES.forEach((n, i) => {
        const at = settings.findIndex((s) => s.name === n), mine = at >= 0 && at < f.n, fromRest = f.rest && at < 0, now = mine && at === f.n - 1 && !f.rest;
        m.push(mark.cell(`f${i}`, 300, y(i), 166, 40, mine || fromRest ? `${n}: ${w[n]}` : n, { size: 14, state: f.end ? "found" : now || (fromRest && !f.end) ? "active" : mine ? "seen" : "ghost" }),
          mark.cell(`d${i}`, 580, y(i), 160, 40, `${n}: ${DEFAULT[n]}`, { size: 14, state: fromRest ? "seen" : f.rest ? "dim" : "idle" }));
        if (mine) m.push(mark.link(`l${i}`, 185, y(at) + 20, 296, y(i) + 20, { arrow: true, state: now ? "active" : "idle" }));
        if (fromRest) m.push(mark.link(`r${i}`, 577, y(i) + 20, 470, y(i) + 20, { arrow: true, state: f.end ? "idle" : "active" }));
      });
      m.push(mark.text("res", 16, 304, f.end ? describe(w) : f.rest ? "..Options::default()" : `connect("${HOST}", &options)`, { size: 14, cls: f.end ? "strong" : "" }));
      return m;
    },
  };

  // ---------- 3. biblioteka ----------
  const FORMS = [["Options { sva polja }", ["radi", "E0063", "E0639"]], ["Options { retries: 3, ..default() }", ["radi", "radi", "E0639"]], ["default(), pa o.retries = 3", ["radi", "radi", "radi"]]];
  const VERS = ["danas", "novo polje", "uz oznaku"];
  const library = {
    id: "biblioteka", tab: "3. Za tuđ paket", name: "#[non_exhaustive] i dodela polja", file: "library", title: "Podrazumevana vrednost, pa izmene polje po polje", height: H,
    lead: "Kad strukturu koriste drugi paketi, svako novo polje može da im polomi kod. Oznaka <code>#[non_exhaustive]</code> to sprečava, ali van tvog paketa zabrani i sintaksu sa dve tačke.",
    pro: "Novo polje ne lomi nijedan tuđ poziv; čitanje i izmena polja rade kao i pre", con: "Van paketa nema Options { … } ni sa dve tačke; podešavanja se pišu u nekoliko naredbi, kroz let mut",
    article: [
      ["Koji problem ovo rešava", `
        <p>Strukturu sa javnim poljima svako sme da napiše u celini. Kad joj autor u sledećem izdanju doda peto polje, taj kod se više ne prevodi (E0063). Pozivi sa <code>..Options::default()</code> bi preživeli, ali autor ne može da natera ljude da ih tako pišu.</p>`],
      ["Šta oznaka zabranjuje", `
        <p>Van paketa u kome je struktura, izraz <code>Options { … }</code> ne prolazi ni u jednom obliku, <b>ni sa dve tačke</b>:</p>
        <pre><code>error[E0639]: cannot create non-exhaustive struct using struct expression</code></pre>
        <p>Rastavljanje pri čitanju mora da ima <code>..</code> na kraju (E0638). U paketu u kome je struktura napisana oznaka ne menja ništa, pa se ovo ne primeti dok neko spolja ne proba. Doktestovi se prevode kao poseban paket, i zato baš oni ovde proveravaju obe greške.</p>`],
      ["Zašto i dve tačke", `
        <p>Pogled na izraz navodi na pomisao da je bezbedan: šta god da se doda, stići će iz podrazumevane vrednosti. Ali novo polje sme da bude i <b>privatno</b>, a tada dve tačke van modula ne prolaze (E0451). Oznaka čuva slobodu da se doda i takvo polje, pa zabranjuje sve što bi tada prestalo da radi.</p>`],
      ["Šta ostaje dozvoljeno", `
        <p>Vrednost se dobije od funkcije iz paketa, ovde <code>Options::default()</code>, a zatim se javna polja menjaju dodelom. Imena i dalje stoje uz vrednosti, pa ni ovde nema zamene mesta. Izgubi se samo to što je sve bilo jedan izraz.</p>`],
      ["Šta kaže Clippy", `
        <p>U istom paketu <code>field_reassign_with_default</code> predlaže oblik sa dve tačke. Zato u kodu na ovoj stranici stoji <code>allow</code>. Za strukturu sa ovom oznakom iz drugog paketa upozorenja nema; i to je probano.</p>`],
    ],
    frames({ settings }) {
      const w = wanted(settings), f = [{ n: 0, hl: ["let mut options = Options::default();"], say: `Prvo nastane cela podrazumevana vrednost. Sva polja već imaju nešto razumno, pa nijedno ne može da se zaboravi.` }];
      settings.forEach((s, i) => f.push({ n: i + 1, hl: [`pub ${s.name}: ${TYPE[s.name]},`], say: `${code(`options.${s.name} = ${s.value}`)} ${s.value === DEFAULT[s.name] ? "ne menja ništa, ali zapiše nameru." : `menja ${code(DEFAULT[s.name])} u ${code(s.value)}.`}` }));
      f.push({ n: settings.length, end: true, hl: ["pub fn connect(host: &str, options: &Options) -> String {"], say: `Ista veza kao u prethodnom rešenju: ${code(describe(w))}. Razlika se vidi tek kad se biblioteka promeni.` });
      f.push({ v: 1, hl: ["pub struct Options {"], say: `Tri načina da tuđ paket napravi podešavanja, za sada <b>bez</b> oznake. Dok se struktura ne menja, sva tri rade.` });
      f.push({ v: 2, hl: ["pub struct Options {"], say: `Biblioteka doda javno polje. Ko je naveo sva polja, više ne može da se prevede (${code("E0063")}). Dve tačke i dodela rade i dalje.` });
      f.push({ v: 3, answer: describe(w), hl: ["#[non_exhaustive]"], say: `Uz oznaku ne prolazi nijedan izraz ${code("Options { … }")}, <b>ni onaj sa dve tačke</b> (${code("E0639")}). Ostaje dodela, i ona preživi svako buduće polje.` });
      return f;
    },
    draw(f, { settings }) {
      const m = [];
      if (f.v) {
        m.push(label("a", 16, 34, "iz drugog paketa"));
        VERS.slice(0, f.v).forEach((t, c) => m.push(mark.text(`h${c}`, 414 + c * 122, 34, t, { anchor: "middle", size: 14, cls: "strong" })));
        FORMS.forEach(([t, r], i) => { m.push(mark.cell(`o${i}`, 16, 52 + i * 62, 320, 46, t, { size: 14, state: "idle" })); r.slice(0, f.v).forEach((x, c) => m.push(mark.cell(`r${i}_${c}`, 358 + c * 122, 52 + i * 62, 112, 46, x, { size: 14, state: x !== "radi" ? "compare" : c === f.v - 1 ? "found" : "seen" }))); });
        m.push(mark.text("vn", 16, 276, f.v === 1 ? "bez oznake" : f.v === 2 ? "bez oznake, u sledećem izdanju" : "#[non_exhaustive]", { size: 14 }));
        return m;
      }
      const w = { ...DEFAULT, ...Object.fromEntries(settings.slice(0, f.n).map((s) => [s.name, s.value])) }, last = f.end ? null : settings[f.n - 1];
      m.push(label("a", 16, 26, "options"), label("b", 330, 26, "naredbe, redom"));
      NAMES.forEach((n, i) => m.push(mark.cell(`f${i}`, 16, 44 + i * 56, 200, 42, `${n}: ${w[n]}`, { size: 15, state: f.end ? "found" : last?.name === n ? "active" : settings.slice(0, f.n).some((s) => s.name === n) ? "seen" : "idle" })));
      ["let mut options = Options::default();", ...settings.map((s) => `options.${s.name} = ${s.value};`)].forEach((t, i) => m.push(mark.cell(`q${i}`, 330, 44 + i * 46, 360, 38, t, { size: 14, state: i > f.n ? "ghost" : i === f.n && !f.end ? "active" : "seen" })));
      if (f.end) m.push(mark.text("res", 16, 304, describe(w), { size: 14, cls: "strong" }));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: struktura podešavanja sa Default",
    verdict: () => `<p>Pet argumenata otpada: od 24 rasporeda tri se prevedu i rade pogrešno, a zamena dva <code>bool</code>-a tiho isključi zaštitu veze. Struktura vezuje ime za vrednost i ne traži nijednu dodatnu metodu. Oblik sa oznakom <code>#[non_exhaustive]</code> je ista struktura za javnu biblioteku, plaćena dužim zapisom kod pozivaoca.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad dva podešavanja ne smeju zajedno. Struktura nastaje bez ijednog poziva funkcije, pa nema gde da se to proveri. Tada <a href="../../patterns/builder/index.html">Builder</a>.</li>
      <li><b>I gde još:</b> kod jednog ili dva argumenta različitog tipa. <code>connect(host, 30)</code> je čitljivije od strukture sa jednim poljem.</li>
      <li><b>Šta ne rešava:</b> <code>timeout: 3, retries: 30</code> se i dalje prevodi. Ime pomaže onome ko čita, a tip bi pomogao prevodiocu; za to služi <a href="../newtype/index.html">Newtype</a>.</li>
      <li><b>Brzina nije merena.</b> Podešavanja se sklapaju jednom, a zatim se čeka mreža.</li></ul>`,
    article: [
      ["Isti zapis, tri ishoda", `
        <table><thead><tr><th>pozivalac navodi, redom</th><th>po mestima</th><th>struktura</th><th>dodela polja</th></tr></thead><tbody>
        <tr><td>timeout, tls, compress, retries</td><td>tačno</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>timeout, <b>compress, tls</b>, retries</td><td>prevodi se, <code>tls</code> isključen</td><td>tačno</td><td>tačno</td></tr>
        <tr><td><b>tls, timeout</b>, compress, retries</td><td>E0308</td><td>tačno</td><td>tačno</td></tr>
        <tr><td>samo retries</td><td>mora da zna i ostale tri vrednosti</td><td>jedno polje i <code>..</code></td><td>jedna dodela</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>po mestima</th><th>struktura</th><th>uz oznaku</th></tr></thead><tbody>
        <tr><td>peto podešavanje</td><td>svaki poziv (E0061)</td><td>struktura, <code>Default</code> i telo; pozivi sa <code>..</code> ostaju</td><td>isto; nijedan tuđ poziv se ne menja</td></tr>
        <tr><td>druga uobičajena vrednost</td><td>svaki poziv koji ju je prepisao</td><td>jedan red</td><td>jedan red</td></tr>
        <tr><td>zamena redosleda u definiciji</td><td>pozivi se prevode, a rade pogrešno</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>ista podešavanja za pet veza</td><td>pet puta iste vrednosti</td><td>jedna promenljiva</td><td>jedna promenljiva</td></tr>
        <tr><td>„sažimanje samo uz tls“</td><td>provera u telu</td><td>provera u telu; bolje graditelj</td><td>provera u telu; bolje graditelj</td></tr></tbody></table>`],
      ["Šta je izabrala standardna biblioteka", `
        <p>Za otvaranje fajla postoji <code>OpenOptions</code>, i to nije struktura sa javnim poljima, nego graditelj: <code>OpenOptions::new().write(true).create(true).open(path)</code>. Razlog se vidi na prvom pogrešnom spoju: <code>create</code> bez <code>write</code> ne sme, a to može da se proveri tek kad su sva podešavanja poznata. Da takav spoj vraća grešku, potvrđuje test <code>open_options_checks_the_pair</code>. Ovde takvog pravila nema, pa graditelj ne bi imao šta da doda.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Enum umesto <code>bool</code>-a.</b> <code>connect(host, 30, Tls::On, Compress::Off, 3)</code> čini zamenu nemogućom i čita se samo. Rešava dva <code>bool</code>-a, ali ne i dva broja, ni rast spiska argumenata. Dobro se slaže sa strukturom: polje <code>tls: Tls</code>.</li>
        <li><b>Više funkcija,</b> <code>connect</code>, <code>connect_with_timeout</code>, <code>connect_insecure</code>. Dobro za jedno izuzetno podešavanje; za četiri nezavisna bi ih trebalo šesnaest.</li>
        <li><b><code>Option</code> za svako podešavanje.</b> <code>connect(host, None, None, None, Some(3))</code> kaže šta je izostavljeno, ali mesta i dalje broji čitalac.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const ZERO = { timeout: "0", tls: "false", compress: "false", retries: "0" };
  const derived = {
    label: "Šta daje derive, a šta Default napisan rukom", height: 268,
    frames: () => [
      { n: 0, say: "Dve strukture sa istim poljima. Levo je <code>Default</code> izveden, desno napisan. Izvedeni ne zna šta polja znače: broju da nulu, a <code>bool</code>-u <code>false</code>." },
      { n: 1, say: "<code>timeout: 0</code> znači da veza odustaje istog trenutka. Prevodi se, i kod svakoga ko nije naveo čekanje ne radi." },
      { n: 2, say: "<code>tls: false</code> je gore, jer <b>radi</b>. Ko ništa nije napisao, dobio je nezaštićenu vezu." },
      { n: 4, say: "Za <code>compress</code> i <code>retries</code> je nula slučajno u redu. Kad je u redu za sva polja, <code>derive</code> je pravi izbor." },
    ],
    draw(f) {
      const m = [label("a", 170, 26, "#[derive(Default)]"), label("b", 430, 26, "impl Default")];
      NAMES.forEach((n, i) => { const y = 40 + i * 54, on = i < f.n, ok = i > 1; m.push(mark.text(`n${i}`, 16, y + 26, n, { size: 15, cls: "strong" }), mark.cell(`z${i}`, 170, y, 190, 42, ZERO[n], { size: 16, state: !on ? "idle" : ok ? "seen" : "compare" }), mark.cell(`d${i}`, 430, y, 190, 42, DEFAULT[n], { size: 16, state: on ? "found" : "idle" })); });
      return m;
    },
  };
  const base = {
    label: "Posle dve tačke može da stoji bilo koja vrednost istog tipa", height: 250,
    frames: () => [
      { n: 1, say: "Podešavanja glavne veze su sastavljena jednom: čekanje 30, tri ponovna pokušaja, ostalo uobičajeno." },
      { n: 2, say: "Veza za izveštaje treba da bude ista, samo da duže čeka: <code>Options { timeout: 120, ..main.clone() }</code>. Navodi se razlika, i ona se vidi." },
      { n: 3, say: "Kad se glavna veza sutra promeni na pet pokušaja, i ova ih dobije pet. Da su vrednosti prepisane, neko bi morao da se seti obe." },
      { n: 4, say: "Zašto <code>clone</code>: dve tačke iz osnove <b>premeste</b> polja koja nisu navedena. Kod polja kao što je <code>String</code> osnova posle toga ne može više da se čita (E0382). Ovde su polja brojevi i <code>bool</code>, pa bi prošlo i bez njega." },
    ],
    draw(f) {
      const A = { x: 16, y: 50, w: 210, h: 92 }, B = { x: 440, y: 50, w: 250, h: 92 }, r = f.n >= 3 ? 5 : 3;
      return [label("a", 16, 34, "main"), ...box("m", A, "timeout: 30", { lines: [`retries: ${r}`, "tls: true"], state: f.n === 1 ? "active" : f.n === 3 ? "compare" : "seen" }),
        ...(f.n > 1 ? [label("b", 440, 34, "reports"), ...box("r", B, "timeout: 120", { lines: [`retries: ${r}, iz main`, "tls: true, iz main"], state: f.n === 2 ? "active" : "found" }), ...wire("w", A, B, { state: f.n < 4 ? "active" : "idle", label: "..main.clone()" })] : []),
        ...(f.n === 4 ? [mark.cell("e", 16, 184, 674, 40, "polje user: String, a bez clone: E0382, borrow of moved value", { size: 14, state: "compare" })] : [])];
    },
  };
  const WHICH = [["ime uz vrednost", "da", "da"], ["ista podešavanja, jedna izmena", "..main", "kopija graditelja"], ["dva polja ne smeju zajedno", "ne", "u build()"], ["obavezan podatak", "argument", "početni poziv"], ["novo polje u biblioteci", "uz oznaku", "nova metoda"]];
  const which = {
    label: "Dokle stiže struktura, a odakle treba graditelj", height: 262,
    frames: () => [
      { n: 1, say: "Oba rešenja vezuju ime za vrednost. Ako je to sve što treba, struktura to daje bez ijedne metode." },
      { n: 2, say: "Struktura je običan podatak: čuva se, kopira, ispisuje i poredi. Tu je čak ugodnija." },
      { n: 3, say: "Ovde se razilaze. Pravilo između dva polja traži trenutak u kome su sva poznata, a zahtev još ne postoji. Taj trenutak je <code>build()</code>." },
      { n: 4, say: "Obavezan podatak ni u jednom ne sme da dobije izmišljenu vrednost. Kod strukture ostaje van nje, kao argument funkcije." },
      { n: 5, say: "Za javnu biblioteku su oba moguća. Uz <code>#[non_exhaustive]</code> pozivaocu ostaje dodela polja, a graditelju se samo doda metoda i ulančan zapis ostane isti." },
    ],
    draw(f) {
      const m = [label("a", 16, 24, "zahtev"), label("b", 330, 24, "struktura"), label("c", 540, 24, "graditelj")];
      WHICH.slice(0, f.n).forEach(([t, a, b], i) => { const y = 36 + i * 44, now = i === f.n - 1; m.push(mark.cell(`t${i}`, 16, y, 290, 36, t, { size: 14, state: now ? "active" : "idle" }), mark.cell(`a${i}`, 330, y, 186, 36, a, { size: 14, state: a === "ne" ? "compare" : now ? "found" : "seen" }), mark.cell(`b${i}`, 540, y, 200, 36, b, { size: 14, state: now ? "found" : "seen" })); });
      return m;
    },
  };

  LC.start({
    title: "Options struct with Default", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Dva zamenjena bool argumenta se prevedu i isključe zaštitu veze; struktura sa imenovanim poljima i ..Default::default() to ne dozvoljava.",
    input: {
      fields: [{ id: "settings", label: "podešavanja", size: 56 }],
      presets: [
        { label: "Zamenjen tls", values: { settings: "timeout=30, compress=false, tls=true, retries=3" } },
        { label: "Broj na mestu bool-a", values: { settings: "tls=true, timeout=30, retries=3" } },
        { label: "Samo jedno", values: { settings: "retries=5" } },
        { label: "Zamenjena dva broja", values: { settings: "retries=3, tls=true, compress=true, timeout=30" } },
        { label: "Redom iz potpisa", values: { settings: "timeout=30, tls=true, compress=false, retries=3" } },
        { label: "Ništa", values: { settings: "" } },
      ],
      parse({ settings }) {
        const list = settings.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [name, value, ...rest] = t.split("=").map((x) => x.trim());
          if (!(name in TYPE) || rest.length) throw new Error(`„${t}“ nije podešavanje. Postoje: ${NAMES.join(", ")}, u obliku ime=vrednost.`);
          if (TYPE[name] === "bool") { if (value !== "true" && value !== "false") throw new Error(`${name} je true ili false.`); return { name, value: value === "true" }; }
          if (!/^\d{1,3}$/.test(value ?? "")) throw new Error(`${name} je ceo broj od 0 do 999.`);
          return { name, value: Number(value) };
        });
        if (new Set(list.map((s) => s.name)).size < list.length) throw new Error("Isto podešavanje je navedeno dvaput.");
        return { settings: list };
      },
      random(rnd) {
        const names = [...NAMES];
        for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
        return { settings: names.slice(0, Math.floor(rnd() * 5)).map((name) => ({ name, value: TYPE[name] === "bool" ? rnd() < 0.5 : Math.floor(rnd() * 1000) })) };
      },
      // Po mestima se namerno greši; ovde se poziv sastavi ponovo, tekstom, i proveri po tipu.
      valid({ settings }, answer, scene) {
        const v = { timeout: 10, tls: true, compress: false, retries: 0 }, order = Object.keys(v);
        if (scene.id !== "mesta") for (const s of settings) v[s.name] = s.value;
        else {
          const queue = settings.map((s) => s.value);
          for (const name of order) if (settings.some((s) => s.name === name)) {
            const next = queue.shift();
            if (typeof next !== typeof v[name]) return answer === "ne prevodi se: E0308";
            v[name] = next;
          }
        }
        return answer === `db.local: tls ${v.tls}, compress ${v.compress}, timeout ${v.timeout}, retries ${v.retries}`;
      },
    },
    scenes: [task, positional, options, library],
    compare,
    deep: {
      title: "Options struct with Default, dublje",
      figures: { "Struktura": derived, "Rešenje": base, "Kad se primenjuje": which },
      article: [
        ["Problem", `
          <p>Funkcija skuplja podešavanja jedno po jedno. Svako novo je opravdano, a poziv polako postaje niz vrednosti bez značenja. Prevodilac pri tome čuva samo ono što vidi, a to su tipovi. Što je više argumenata istog tipa, to manje vidi.</p>`],
        ["Rešenje", `
          <p>Grupiši sve što sme da se izostavi u jednu strukturu i daj joj razuman <code>Default</code>. Funkcija prima obavezne podatke i tu strukturu. Pozivalac piše samo razliku.</p>
          <p>Osnova za razliku ne mora da bude podrazumevana vrednost. Slika pokazuje podešavanja izvedena iz drugih podešavanja.</p>`],
        ["Analogija", `
          <p>Naručivanje u restoranu. „Kao u jeloveniku, samo bez luka“ je kratko i jasno. Nabrajanje svih dvanaest sastojaka sa „da“ i „ne“, dogovorenim redom, jeste preciznije samo dok niko ne pobrka treći i četvrti.</p>`],
        ["Struktura", `
          <ul><li><b><code>Options</code></b>: javna polja, samo ono što sme da se izostavi.</li>
          <li><b><code>Default</code></b>: jedno mesto za uobičajene vrednosti, napisano rukom čim nula nije razumna.</li>
          <li><b>Funkcija</b>: obavezni argumenti, pa <code>&amp;Options</code>.</li>
          <li><b>Pozivalac</b>: imenovana polja i <code>..Options::default()</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Dva ili više argumenata istog tipa stoje jedan do drugog, naročito <code>bool</code>.</li>
          <li>Većina poziva prosleđuje iste vrednosti.</li>
          <li>Ista podešavanja idu na više mesta, ili se čitaju iz fajla.</li></ul>
          <p>Graditelj uzmi kad postoji pravilo između polja, kad se vrednost gradi u koracima, ili kad je pozivaocima iz drugih paketa važno da sve ostane jedan izraz.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Odvoji obavezne argumente od onih sa razumnom uobičajenom vrednošću. Samo drugi idu u strukturu.</li>
          <li>Napiši <code>Default</code> i za svako polje se pitaj: šta se desi onome ko ga ne navede?</li>
          <li>U telu rastavi strukturu bez <code>..</code>, da te prevodilac podseti na svako novo polje.</li>
          <li>Pozive prepiši jedan po jedan. Usput proveri svaki <code>true, false</code>: ovo je prilika da se zamena nađe.</li>
          <li>Ako je struktura deo javne biblioteke, <code>#[non_exhaustive]</code> stavi <b>od prvog izdanja</b>. Kasnije dodavanje samo po sebi lomi tuđe izraze <code>Options { … }</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> poziv se čita bez otvaranja potpisa.</li>
          <li><b>Za:</b> uobičajena vrednost je na jednom mestu, i menja se na jednom.</li>
          <li><b>Protiv:</b> još jedan tip koji treba uvesti kod pozivaoca.</li>
          <li><b>Protiv:</b> <code>..Default::default()</code> prećuti novo polje. Pozivalac kome je ono važno neće biti obavešten.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../../patterns/builder/index.html"><b>Builder</b></a> kreće od istog dugog konstruktora i bira graditelja, jer tamo postoji pravilo „GET bez tela“. Ovde takvog pravila nema, pa je struktura dovoljna. Razlika je u pravilu, a ne u broju polja.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a> sprečava zamenu tipom, a ne imenom. Jače je, jer ga proverava prevodilac, i skuplje, jer svaka vrsta vrednosti traži svoj tip.</li>
          <li><a href="../enum_state/index.html"><b>Enum state instead of flags</b></a>: ako dva <code>bool</code> polja u podešavanjima ne smeju da budu uključena zajedno, to nisu dva podešavanja nego jedan enum.</li>
          <li><a href="../sealed_trait/index.html"><b>Sealed trait</b></a> i <a href="../error_enum/index.html"><b>Error enum</b></a>: ista oznaka <code>#[non_exhaustive]</code>, ali na enumu.</li><li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: ista oznaka na enumu i na varijanti.</li><li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: kad su pitanja samo jedno ili dva, pa struktura nije potrebna.</li><li><a href="../operator_traits/index.html"><b>Operator traits only when obvious</b></a>: zašto se slojevi podešavanja ne spajaju znakom <code>+</code>.</li><li><a href="../additive_features/index.html"><b>Additive features</b></a>: kad izbor ide kroz Cargo umesto kroz vrednost, važi za ceo program.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/default/trait.Default.html" target="_blank" rel="noopener">std::default::Default</a>, <a href="https://doc.rust-lang.org/book/ch05-01-defining-structs.html" target="_blank" rel="noopener">Defining and Instantiating Structs</a>, <a href="https://doc.rust-lang.org/reference/attributes/type_system.html" target="_blank" rel="noopener">non_exhaustive u referenci jezika</a>, opis greške <a href="https://doc.rust-lang.org/error_codes/E0639.html" target="_blank" rel="noopener">E0639</a> i smernica <a href="https://rust-lang.github.io/api-guidelines/type-safety.html#c-custom-type" target="_blank" rel="noopener">C-CUSTOM-TYPE</a>.</p>`],
      ],
    },
  });
})();
