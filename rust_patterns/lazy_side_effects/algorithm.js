// No side effects in map: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${t}</a>`;
  const total = (board, printer) => `tabla: ${board.length ? board.join(", ") : "prazna"}; listića: ${printer.length}`;
  /** Koga tabla prikazuje, najnoviji prvi: redni brojevi u nizu imena. */
  const picks = ({ names, shown }) => names.map((_, i) => i).reverse().slice(0, shown);

  // ---------- 0. zadatak ----------
  const TX = (i) => 16 + i * 148;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Listići idu sleva, tabla čita zdesna", height: 300,
    lead: "Ljudi stoje u redu. Svako dobija broj i listić iz štampača, redom kojim je stigao. Tabla na zidu prikazuje samo najnovije, i to od poslednjeg unazad.",
    article: [
      ["Šta se tačno traži", `
        <p>Dve stvari iz istog spiska. <b>Listići</b>: po jedan za svakoga, brojevi 1, 2, 3 redom dolaska. <b>Tabla</b>: samo najnoviji, i samo koliko ih staje.</p>
        <p>Listić je <b>izmena</b>: kad jednom izađe iz štampača, ne može da se povuče, a važno je i koliko ih je i kojim redom. Tabla je <b>pogled</b>: može da se izračuna ponovo, i ništa se ne kvari.</p>`],
      ["Gde se ovo sreće", `
        <p>Brojač računa, red u dnevniku, poslat mejl, upis u bazu. Svuda gde se usput, dok se nešto prikazuje ili sabira, uradi i nešto što ostaje. Dok se spisak čita ceo i od početka, dva posla liče na jedan.</p>`],
    ],
    frames(input) {
      const { names, shown } = input, n = names.length, back = picks(input), f = [];
      f.push({ out: 0, seen: 0, say: `U redu je ljudi: ${code(n)}. Na tablu ih staje ${code(shown)}.` });
      names.forEach((name, i) => f.push({ out: i + 1, seen: 0, right: true, say: i ? `${LC.esc(name)} dobija ${code(i + 1)}.` : `Prvo mesto u redu: ${LC.esc(name)}, broj ${code(1)}. Listić ide odmah iz štampača.` }));
      back.forEach((at, i) => f.push({ out: n, seen: i + 1, left: true, say: i ? `Zatim ${LC.esc(names[at])}, sa brojem ${code(at + 1)}.` : `Tabla kreće sa <b>drugog</b> kraja: prvo najnoviji, ${LC.esc(names[at])}, sa brojem ${code(at + 1)} koji već ima.` }));
      const rest = n - back.length;
      f.push({ out: n, seen: back.length, right: true, left: true, end: true, answer: total(back.map((at) => `${at + 1} ${names[at]}`), names), say: `Isti red ljudi se čita dvaput, u dva smera${rest ? `, i različit broj puta: listića je ${code(n)}, a na tabli ih je ${code(back.length)}` : ""}. Kad se ta dva čitanja spoje u jedno, neko od njih dobije pogrešan red.` });
      return f;
    },
    draw(f, input) {
      const { names } = input, n = names.length, back = picks(input), m = [];
      m.push(label("l1", 16, 24, "listići: svi, redom dolaska"), label("l2", 16, 278, `tabla: najviše ${input.shown}, najnoviji prvi`));
      names.forEach((name, i) => {
        const on = i < f.out, at = back.indexOf(i), up = at >= 0 && at < f.seen;
        m.push(mark.cell(`t${i}`, TX(i), 34, 136, 34, on ? `${i + 1} ${name}` : "", { size: 14, state: f.end ? "found" : !on ? "ghost" : !f.seen && i === f.out - 1 ? "active" : "seen" }));
        m.push(mark.cell(`n${i}`, TX(i), 130, 136, 38, name, { size: 15, state: f.end ? "idle" : (f.left ? at === f.seen - 1 && at >= 0 : i === f.out - 1) ? "active" : "idle" }));
        m.push(mark.cell(`b${i}`, TX(i), 224, 136, 34, up ? `${i + 1} ${name}` : "", { size: 14, state: !up ? (at >= 0 ? "ghost" : "dim") : f.end ? "found" : at === f.seen - 1 ? "active" : "seen" }));
      });
      const last = TX(n - 1) + 136;
      if (f.right) m.push(mark.link("r", 20, 99, last - 4, 99, { arrow: true, state: f.seen && !f.end ? "idle" : "active" }));
      if (f.left) m.push(mark.link("l", last - 4, 196, back.length > 1 && f.seen > 1 ? TX(back[f.seen - 1]) + 4 : last - 132, 196, { arrow: true, state: "active" }));
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const BOX = { x: 270, y: 142, w: 220, h: 78 };
  /**
   * `at` je ime koje se upravo računa, `done` su obrađena; `out` i `board` su sadržaj štampača i table,
   * `hot` kaže šta se u ovom kadru promenilo.
   */
  const board = (f, input) => {
    const { names } = input, slots = Math.min(input.shown, names.length), m = [], done = f.done ?? [];
    names.forEach((name, i) => m.push(mark.cell(`n${i}`, TX(i), 14, 136, 38, name, { size: 15, state: f.at === i ? "active" : f.missed && !done.includes(i) ? "compare" : done.includes(i) ? "seen" : "idle" })));
    m.push(label("lp", 16, 110, `štampač: ${f.out.length}`), label("lb", 744, 110, input.shown ? `tabla: ${f.board.length}` : "tabla: nema mesta", { anchor: "end" }));
    names.forEach((name, i) => {
      const t = f.out[i], good = t === `${i + 1} ${name}`;
      m.push(mark.cell(`p${i}`, 16, 120 + i * 34, 176, 30, t ?? "", { size: 13, state: !t ? (f.missed ? "compare" : "ghost") : f.end ? (good ? "found" : "compare") : f.hot === "out" && i === f.out.length - 1 ? "active" : "seen" }));
    });
    const back = picks(input);
    for (let i = 0; i < slots; i++) {
      const t = f.board[i], good = t === `${back[i] + 1} ${names[back[i]]}`;
      m.push(mark.cell(`b${i}`, 568, 120 + i * 34, 176, 30, t ?? "", { size: 13, state: !t ? "ghost" : f.end ? (good ? "found" : "compare") : f.hot === "board" && i === f.board.length - 1 ? "active" : "seen" }));
    }
    m.push(...box("c", BOX, f.title, { lines: f.lines, state: f.boxState ?? (f.at != null || f.hot ? "active" : "idle") }));
    if (f.at != null) m.push(mark.link("w0", TX(f.at) + 68, 55, 380, 138, { arrow: true, state: "active" }));
    if (f.toOut) m.push(mark.link("w1", 266, 181, 196, 181, { arrow: true, state: "active" }));
    if (f.toBoard) m.push(mark.link("w2", 494, 181, 564, 181, { arrow: true, state: "active" }));
    return m;
  };

  // ---------- 1. brojač u map-u ----------
  const COUNT = "last += 1;", PUSH = "printer.push(ticket.clone());", TAKE = ".take(shown)", REV = ".rev()", MAP = ".map(|name| {";
  const inMap = {
    id: "map", tab: "1. Izmena u map-u", name: "Brojač i štampač u map-u", file: "in_map", title: "Lanac radi samo ono što kraj lanca zatraži", height: 300,
    lead: "Broj se dodeljuje i listić štampa usput, u zatvorenju koje <code>map</code> zove. Iza njega stoje <code>rev</code> i <code>take</code>, zbog table.",
    pro: "Jedan lanac, bez međurezultata; tačno dok se čita sve i od početka", con: "Koliko će se izmena desiti i kojim redom određuju koraci napisani ispod",
    article: [
      ["Zašto deluje ispravno", `
        <p>Čita se odozgo nadole: uzmi imena, svakom daj broj i odštampaj listić, okreni, zadrži najnovije. Tako bi radilo da svaki korak obradi ceo spisak pre sledećeg. Prva verzija ove funkcije verovatno i nije imala <code>rev</code> i <code>take</code>: vraćala je sve, i bila tačna.</p>`],
      ["Šta se stvarno dešava", `
        <p><code>map</code> ne prolazi kroz imena, nego vraća strukturu koja <i>ume</i> da izračuna sledeće. Posao počinje tek u <code>collect</code>, a zahtev ide odozdo naviše: <code>take</code> traži jedan element od <code>rev</code>, <code>rev</code> traži <b>poslednji</b> od <code>map</code>, i zatvorenje se pozove prvi put baš za poslednjeg u redu. Kad <code>take</code> dobije dovoljno, više ne pita, i ostali nikad ne stignu na red.</p>`],
      ["To nije greška biblioteke", `
        <p>Dokumentacija za ${doc("iter/struct.Map.html", "Map")} ima odeljak <i>Notes about side effects</i> baš sa ovim primerom: brojač u zatvorenju i <code>rev</code> posle njega. Slova izađu unazad, a brojevi redom.</p>`],
      ["Zašto prevodilac ćuti", `
        <p>Upozorenje postoji samo za lanac koji <b>niko</b> ne troši. Ovde ga <code>collect</code> troši, pa je sa stanovišta tipova sve u redu. Doktest u <code>lib.rs</code> uz <code>#![deny(warnings)]</code> potvrđuje da delimično izvršen lanac prolazi bez reči.</p>`],
      ["Kada je ipak u redu", `
        <p>Kad izmena spolja ne može da se vidi: brojanje poziva u testu ili keš koji samo ubrzava. Tada je svejedno da li se desila tri puta ili nijednom.</p>`],
    ],
    frames(input) {
      const { names, shown } = input, back = picks(input), f = [], out = [], shownNow = [], done = [];
      const st = (x) => ({ title: "zatvorenje u map-u", lines: [`last: ${done.length}`, x.line], out: [...out], board: [...shownNow], done: [...done], ...x });
      f.push(st({ line: "čeka da ga neko pozove", hl: [MAP], say: `Lanac je sastavljen, ali zatvorenje još nije pozvano nijednom. ${code("last")} je ${code(0)}, a štampač miruje.` }));
      f.push(st({ line: `zahtev: poslednjih ${shown}`, boxState: "active", hl: [TAKE, REV], say: shown ? `${code("collect")} traži element od ${code("take")}, on od ${code("rev")}, a ${code("rev")} od ${code("map")} traži <b>poslednji</b>. Zahtev ide odozdo naviše.` : `Tabla nema mesta, pa ${code("take(0)")} ne traži ništa. Zahtev do ${code("map")}-a ne stiže.` }));
      back.forEach((at, i) => {
        const text = `${i + 1} ${names[at]}`;
        done.push(at); out.push(text);
        f.push(st({ at, line: `daje „${text}“`, hot: "out", toOut: true, hl: [COUNT, PUSH], say: i ? `Sledeći zahtev, opet otpozadi: ${LC.esc(names[at])} dobija ${code(i + 1)}${at === i ? ". Ovaj broj se slučajno poklopio" : `, a treba ${code(at + 1)}`}.` : `Prvi poziv je za ime ${LC.esc(names[at])}, jer se kreće s kraja. ${code("last")} postaje ${code(1)}, i to je broj na listiću${at ? `, iako je pre njega u redu ljudi: ${code(at)}` : ""}.` }));
        shownNow.push(text);
        f.push(st({ line: `${code_(shown - i - 1)}`, hot: "board", toBoard: true, hl: [TAKE], say: `Listić ide i na tablu. ${i + 1 < back.length ? `${code("take")} traži još.` : i + 1 === shown ? `${code("take")} ima koliko mu treba i <b>više ne pita</b>.` : `Ljudi više nema, pa se lanac završava.`}` }));
      });
      const missed = names.length - done.length, wrong = back.some((at, i) => at !== i);
      f.push(st({ line: "više ga niko ne zove", boxState: "seen", end: true, missed: missed > 0, answer: total(shownNow, out), hl: [".collect()"], say: missed ? `Bez broja i bez listića ostalo je ljudi: ${code(missed)}. ${back.length ? `A oni koji su ga dobili nose brojeve po redu računanja, a ne po redu dolaska.` : `Funkcija je pozvana i uredno se vratila, a nije uradila ništa.`} Ni prevodilac ni program nisu rekli ništa.` : wrong ? `Listića ima koliko treba, ali sa pogrešnim brojevima: deljeni su otpozadi. Test koji samo prebroji listiće bi prošao.` : `U redu je samo jedan čovek, pa su prvi i poslednji isti. Ovo je jedini red na kome je funkcija tačna.` }));
      return f;
    },
    draw: board,
  };
  const code_ = (left) => (left > 0 ? `take čeka još: ${left}` : "take je zadovoljan");

  // ---------- 2. petlja ----------
  const loop = {
    id: "petlja", tab: "2. Petlja for", name: "Jedna petlja za sve", file: "for_loop", title: "Prvo se sve uradi, pa se onda gleda", height: 300,
    lead: "Brojevi i listići se dele u običnoj petlji. Gotovi listići se čuvaju u nizu, i tabla čita iz njega.",
    pro: "Izmena se desi odmah, za svakoga, i to se vidi iz oblika koda; radi i kad vrednost zavisi od izmene", con: "Račun i izmena su u istom telu, a svi listići stoje u memoriji i kad tabla traži dva",
    article: [
      ["Šta petlja obećava", `
        <p><code>for</code> je potrošač. Izvrši se na mestu gde piše, prođe sve od prvog do poslednjeg, i tek onda se ide na sledeći red. Ko pročita <code>for name in names</code>, zna koliko će listića izaći, a da ne gleda šta piše ispod.</p>`],
      ["Zašto rev i take više ne smetaju", `
        <p>Rade nad nizom <code>tickets</code> u kome brojevi <b>već stoje</b>. Okrenuti niz gotovih vrednosti ne menja vrednosti. Isto bi se dobilo i da posle <code>map</code>-a sa brojačem piše <code>collect</code>, pa nov lanac. To je tačno, ali krhko: <code>collect</code> tada izgleda kao suvišan međukorak, i ko ga ukloni vrati prvu grešku.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se vrednost ne zna dok se izmena ne izvrši. Ako broj dodeljuje baza, listić se ne može izračunati unapred: mora da se pita, sačeka odgovor i zapamti. U petlji tada rade i <code>?</code>, <code>break</code> i <code>continue</code>.</p>`],
      ["Cena", `
        <p>Niz drži sve listiće, i kad na tablu staju dva. Za red ljudi je to nevažno.</p>`],
    ],
    frames(input) {
      const { names, shown } = input, back = picks(input), f = [], out = [], shownNow = [], done = [];
      const st = (x) => ({ title: "petlja for", lines: [`tickets: ${out.length}`, x.line], out: [...out], board: [...shownNow], done: [...done], ...x });
      f.push(st({ line: "kreće od prvog", hl: ["for name in names {"], say: `Petlja ne čeka da je neko pita. Tabla se u njoj i ne pominje.` }));
      names.forEach((name, i) => {
        const text = `${i + 1} ${name}`;
        done.push(i); out.push(text);
        f.push(st({ at: i, line: `daje „${text}“`, hot: "out", toOut: true, hl: ["last += 1;", "printer.push(ticket.clone());", "tickets.push(ticket);"], say: i ? `${LC.esc(name)} dobija ${code(i + 1)}.` : `Kreće se od početka: ${LC.esc(name)} dobija ${code(1)}. Jedan primerak ide u štampač, a drugi u niz ${code("tickets")}.` }));
      });
      f.push(st({ line: "gotovo", boxState: "seen", hl: ["let mut tickets = Vec::new();"], say: `Petlja je gotova, i sve izmene su iza nas. Šta god sada pisalo ispod, listića je ${code(out.length)}.` }));
      back.forEach((at, i) => {
        shownNow.push(`${at + 1} ${names[at]}`);
        f.push(st({ line: "čita se iz niza", hot: "board", toBoard: true, hl: ["tickets.into_iter().rev().take(shown).collect()"], say: i ? `Zatim ${code(`${at + 1} ${names[at]}`)}.` : `Tabla čita niz otpozadi. ${LC.esc(names[at])} već ima ${code(at + 1)}, i čitanje to ne menja.` }));
      });
      f.push(st({ line: "gotovo", boxState: "found", end: true, answer: total(shownNow, out), hl: ["last += 1;"], say: `Oba posla su tačna. Zapazi samo da ${code("last")} sada postoji zbog petlje: isti broj se vidi i iz mesta u redu.` }));
      return f;
    },
    draw: board,
  };

  // ---------- 3. čist lanac ----------
  const CALC = ".map(|(i, name)| format!(\"{} {name}\", i + 1));", FOR = "for ticket in tickets.clone() {", VIEW = "tickets.rev().take(shown).collect()";
  const pure = {
    id: "racun", tab: "3. Lanac računa", name: "Lanac računa, for menja", file: "pure_chain", title: "Račun može i unazad, i dvaput", height: 300, best: true,
    lead: "U zatvorenju je ostao samo račun: broj je mesto u redu plus jedan. Štampanje je izašlo u petlju <code>for</code>, i jedino ona nešto menja.",
    pro: "Koraci ispod map-a mogu slobodno da se dodaju i premeštaju; izmena je na jednom vidljivom mestu", con: "Vrednost mora da se zna bez izmene; listić sa table se računa dvaput",
    article: [
      ["Ideja", `
        <p>Lenj lanac je opis računa. Kad u njemu nema izmene, svejedno je koliko puta i kojim redom se izvrši: odgovor za isti element je uvek isti. <code>rev</code>, <code>take</code>, <code>zip</code> i <code>filter</code> tada rade tačno ono što im ime kaže. Izmena ide tamo gde je broj izvršavanja jasan, u petlju.</p>`],
      ["Kuda je nestao brojač", `
        <p>Broj nije zavisio od toga koliko je puta zatvorenje pozvano, nego od <b>mesta u redu</b>, a to zna <code>enumerate</code>. Pošto stoji ispred <code>rev</code>-a, i otpozadi daje prava mesta: poslednjem od četvoro pripada indeks 3. Da stoji iza njega, brojao bi od kraja.</p>`],
      ["Prevodilac pomaže", `
        <p><code>tickets.clone()</code> umnožava lanac, a ne listiće. Radi samo zato što zatvorenje ne drži <code>&amp;mut</code>. Zatvorenje sa <code>last += 1</code> ne može da se umnoži:</p>
        <pre><code>error[E0277]: the trait bound \`&amp;mut i32: Clone\`
              is not satisfied in \`{closure}\`</code></pre>
        <p>Pa ko u račun kasnije ubaci izmenu spoljne promenljive, dobije grešku na redu sa <code>clone</code>. To važi samo dok se lanac koristi dvaput, i ne vidi izmene kroz <code>Cell</code> ili ispis na ekran.</p>`],
      ["Kad broj zavisi od prethodnih", `
        <p>Za tekući zbir mesto u redu nije dovoljno. Tu je <code>scan</code>: stanje drži sam lanac. Unazad tada ne može, i to se zna pre pokretanja, jer <code>Scan</code> nema <code>DoubleEndedIterator</code>: <code>sums.rev()</code> daje <code>E0277</code>. Prvo rešenje ima istu zavisnost od redosleda, samo je prećuti.</p>`],
      ["Cena", `
        <p>Tekst za one na tabli se pravi dvaput, jednom za štampač i jednom za tablu. Test <code>pure_chain_can_run_twice</code> broji 8 poziva za četiri imena kad oba prolaza idu do kraja. Ako je račun skup, sakupi ga jednom u <code>Vec</code>, pa iz njega i štampaj i prikazuj: zatvorenje i dalje ostaje bez izmena.</p>`],
    ],
    frames(input) {
      const { names } = input, back = picks(input), f = [], out = [], shownNow = [], done = [];
      const st = (x) => ({ title: "račun u map-u", lines: ["broj = mesto + 1", x.line], out: [...out], board: [...shownNow], done: [...done], ...x });
      f.push(st({ line: "čeka da ga neko pozove", hl: [CALC], say: `I ovaj lanac čeka, isto kao prvi. Razlika je u onome što je unutra: samo račun. Nema šta da zakasni ni da se preskoči.` }));
      names.forEach((name, i) => {
        const text = `${i + 1} ${name}`;
        done.push(i); out.push(text);
        f.push(st({ at: i, line: `${i} + 1 = ${i + 1}`, hot: "out", toOut: true, hl: i ? ["printer.push(ticket);"] : [FOR, "printer.push(ticket);"], say: i ? `${LC.esc(name)} je na mestu ${code(i)}, pa je broj ${code(i + 1)}.` : `Petlja troši <b>kopiju lanca</b> i pita za svakoga redom. ${LC.esc(name)} je na mestu ${code(0)}, pa je broj ${code(1)}. Štampa petlja, a ne ${code("map")}.` }));
      });
      back.forEach((at, i) => {
        shownNow.push(`${at + 1} ${names[at]}`);
        f.push(st({ at, line: `${at} + 1 = ${at + 1}`, hot: "board", toBoard: true, hl: [VIEW], say: i ? `${LC.esc(names[at])}: mesto ${code(at)}, broj ${code(at + 1)}. Štampač miruje.` : `Tabla traži isto to otpozadi, i račun se ponavlja: ${LC.esc(names[at])} je i dalje na mestu ${code(at)}, pa je broj opet ${code(at + 1)}. Novog listića nema.` }));
      });
      f.push(st({ line: "ko god pita, isto kaže", boxState: "found", end: true, answer: total(shownNow, out), hl: [CALC, FOR], say: `${back.length ? `Računato je puta: ${code(names.length + back.length)}, a odštampano ${code(names.length)}.` : `Tabla nije tražila ništa, a listića je svejedno ${code(names.length)}.`} Koliko tabla prikazuje i kojim redom, na listiće više ne utiče.` }));
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: lanac računa, for menja",
    verdict: () => `<p>Izmena u <code>map</code>-u daje pogrešne brojeve i premalo listića, a program se prevede bez upozorenja. Druga dva su tačna za svaki red i svaku tablu. Između njih odlučuje šta može da se promeni posle: u izabranom rešenju zatvorenje nema stanje, pa korak dodat ispod njega ne može da pokvari brojeve.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad se vrednost sazna tek izmenom, na primer kad broj dodeljuje baza, ili kad se broj troši samo ako je listić stvarno odštampan. Tada uzmi petlju.</li>
      <li><b>I gde još:</b> kad je račun skup. Ovde se za ljude na tabli radi dvaput, a petlja ga radi jednom.</li>
      <li><b>Kad pogled ne postoji,</b> nego samo treba nešto uraditi za svakoga, lanac nije ni potreban: dovoljna je petlja <code>for</code>.</li>
      <li><b>Brzina nije merena.</b> O izboru odlučuje ispravnost.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>izmena u map-u</th><th>petlja for</th><th>lanac računa</th></tr></thead><tbody>
        <tr><td>tabla prikazuje i najstarijeg</td><td>brojevi se opet promene</td><td>samo poslednji red</td><td>samo poslednji red</td></tr>
        <tr><td>tabla preskače neka imena</td><td><code>filter</code> iza <code>map</code>-a menja i broj listića</td><td><code>filter</code> u poslednjem redu</td><td><code>filter</code> u poslednjem redu</td></tr>
        <tr><td>brojevi se nastavljaju od jučerašnjeg</td><td><code>last</code> kreće od njega</td><td><code>last</code> kreće od njega</td><td><code>start + i + 1</code></td></tr>
        <tr><td>štampač može da javi grešku</td><td><code>map</code> daje <code>Result</code>, a ostali se ne štampaju</td><td><code>?</code> u petlji</td><td><code>?</code> u petlji</td></tr>
        <tr><td>broj dodeljuje baza</td><td>upit se šalje samo za one na tabli</td><td>upit u petlji</td><td>prelazi se na petlju</td></tr></tbody></table>`],
      ["Kad prevodilac upozori, a kad ne", `
        <p>Lanac koji stoji kao cela naredba javlja dva upozorenja. Prvo važi za svaki nepotrošen lanac:</p>
        <pre><code>warning: unused \`Map\` that must be used
  = note: iterators are lazy and do nothing
          unless consumed</code></pre>
        <p>Drugo, <code>map_unit_fn</code>, stiže kad zatvorenje ne vraća ništa, što je siguran znak da je tu samo zbog izmene:</p>
        <pre><code>warning: \`Iterator::map\` call that discard
         the iterator's values
help: you might have meant to use
      \`Iterator::for_each\`</code></pre>
        <p>Prvo upozorenje usput predloži i <code>let _ = ...</code>. To ga ugasi, ali se ni tada ništa ne izvrši. Čim zatvorenje nešto vrati, a lanac neko makar delimično potroši, nema nijednog.</p>`],
      ["Kraći oblici za izmenu", `
        <ul><li><b><code>for_each</code></b> je potrošač, kao petlja. Zgodan je na kraju dužeg lanca. U njemu nema <code>break</code>, a <code>?</code> ne izlazi iz spoljne funkcije.</li>
        <li><b><code>extend</code></b>: <code>printer.extend(tickets.clone())</code> je ista izmena u jednom redu, i ovde bi zamenila celu petlju. Petlja je ostavljena da se izmena vidi.</li>
        <li><b><code>inspect</code></b> je za uvid pri traženju greške. I on je lenj: vidi samo ono što ostatak lanca zatraži (test <code>inspect_is_lazy_too</code>), pa u njemu nije mesto za posao koji mora da se desi.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>map</code> sa brojačem, pa <code>collect</code>, pa nov lanac.</b> Tačno, ali ispravnost visi o jednom <code>collect</code>-u koji izgleda suvišno. Opisano uz petlju.</li>
        <li><b>Brojač u <code>Cell</code>.</b> Zatvorenje se tada može i umnožiti, pa nestane i poslednja greška prevodioca. Isti kvar, bolje sakriven.</li>
        <li><b><code>fold</code> i <code>scan</code>.</b> Pravi alat kad vrednost zavisi od prethodnih; ovde je dovoljno mesto u redu.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const PULLS = [["lanac;", [], "niko ne traži"], ["lanac.len()", [], "dužina se zna i bez poziva"], ["lanac.any(|n| n == 2)", [1, 2], "staje čim nađe"], ["lanac.rev()", [4, 3, 2, 1], "otpozadi"], ["lanac.take(2).rev()", [4, 3, 2, 1], "4 i 3 se bace"], ['lanac.zip("ab".chars())', [1, 2, 3], "3 ostane bez para"]];
  const pulls = {
    label: "Za koje brojeve se zatvorenje pozove", height: 330,
    frames: () => [
      { on: 0, say: "Lanac je <code>[1, 2, 3, 4].iter().map(f)</code>. Sam za sebe ne pozove <code>f</code> nijednom, i tu prevodilac upozori." },
      { on: 1, say: "<code>len</code> zna odgovor iz dužine niza, pa <code>f</code> opet nije pozvan. Kad se taj broj iskoristi, upozorenja nema." },
      { on: 2, say: "<code>any</code> staje čim nađe <code>2</code>. Brojevi 3 i 4 nisu ni pogledani." },
      { on: 3, say: "Kad neko (na primer <code>collect</code>) troši <code>rev</code>, sva četiri dođu na red, ali od poslednjeg." },
      { on: 4, say: "Prva dva, pa unazad: izlaz je 2, 1. Ipak je <code>f</code> pozvan za sva četiri, jer <code>take</code> s kraja mora prvo da odbaci višak." },
      { on: 5, say: "<code>zip</code> prvo pita levu stranu. Za treći par je <code>f</code> već pozvan kad se ispostavi da slova više nema. Da su strane zamenjene, poziva bi bilo dva. Između dva obična niza izmerena su takođe dva, ali to je detalj biblioteke, a ne obećanje." },
    ],
    draw(f) {
      const m = [label("h0", 12, 24, "ko troši lanac"), label("h1", 292, 24, "f je pozvan za"), label("h2", 500, 24, "zašto")];
      PULLS.forEach(([t, calls, why], i) => {
        const y = 36 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 256, 36, t, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i > f.on) return;
        if (!calls.length) m.push(mark.cell(`c${i}_n`, 292, y, 184, 36, "nijedan", { size: 13, state: on ? "compare" : "ghost" }));
        calls.forEach((n, k) => m.push(mark.cell(`c${i}_${k}`, 292 + k * 47, y, 43, 36, n, { size: 15, state: on ? "found" : "seen" })));
        m.push(mark.text(`w${i}`, 500, y + 23, why, { size: 13 }));
      });
      return m;
    },
  };
  const PLACES = [["izračunaj nešto od svakog", "map", "sme koliko god puta", "found"], ["uradi nešto za svakog", "for", "tačno jednom, redom", "found"], ["isto, na kraju dugog lanca", "for_each", "za sve što do njega stigne", "found"], ["zaviri dok tražiš grešku", "inspect", "samo ono što kraj zatraži", "idle"]];
  const places = {
    label: "Koji posao ide u koji oblik", height: 236,
    frames: () => [
      { on: 0, say: "Ako poziv može da se ponovi ili preskoči, a da niko spolja ne primeti razliku, posao pripada u <code>map</code>." },
      { on: 1, say: "Ako je važno da se desi, i koliko puta, pripada u petlju. Ona ne zavisi ni od čega napisanog ispod." },
      { on: 2, say: "<code>for_each</code> je ista petlja u obliku metode. I ona troši lanac, ali filter ispred nje i dalje odlučuje ko će do nje stići." },
      { on: 3, say: "<code>inspect</code> izgleda kao mesto za izmenu, a lenj je kao i <code>map</code>. U njemu je ispis koji sutra brišeš." },
    ],
    draw(f) {
      const m = [label("h0", 12, 24, "posao"), label("h1", 300, 24, "oblik"), label("h2", 470, 24, "koliko puta se izvrši")];
      PLACES.forEach(([a, b, c, s], i) => {
        const y = 36 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 262, 36, a, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 300, y, 144, 36, b, { size: 15, state: s }), mark.cell(`c${i}`, 470, y, 276, 36, c, { size: 13, state: on ? "active" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "No side effects in map", group: "Iterators", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Izmena u map-u se desi onoliko puta i onim redom koliko kraj lanca zatraži; lanac neka računa, a petlja for menja.",
    input: {
      fields: [{ id: "shown", label: "mesta na tabli", size: 3 }, { id: "names", label: "red", size: 40 }],
      presets: [
        { label: "Četvoro, tabla za dvoje", values: { shown: "2", names: "Ana, Boris, Vera, Goran" } },
        { label: "Tabla ne radi", values: { shown: "0", names: "Ana, Boris, Vera, Goran" } },
        { label: "Svi staju na tablu", values: { shown: "5", names: "Ana, Boris, Vera" } },
        { label: "Samo jedan u redu", values: { shown: "2", names: "Ana" } },
        { label: "Petoro, jedno mesto", values: { shown: "1", names: "Ana, Boris, Vera, Goran, Iva" } },
      ],
      parse({ shown, names }) {
        if (!/^\s*\d\s*$/.test(shown)) throw new Error("Mesta na tabli: broj od 0 do 9.");
        const list = names.split(",").map((t) => t.trim()).filter(Boolean);
        for (const t of list) if (!/^\p{L}{1,8}$/u.test(t)) throw new Error(`„${t}“: ime je jedna reč, do 8 slova.`);
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od jednog do pet imena.");
        return { shown: Number(shown), names: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), all = ["Ana", "Boris", "Vera", "Goran", "Iva", "Đorđe", "Ksenija"];
        return { shown: int(7), names: Array.from({ length: 1 + int(5) }, () => all[int(all.length)]) };
      },
      // Prvo rešenje zaista deli brojeve otpozadi, i samo onima na tabli; od njega se to i traži.
      valid({ shown, names }, answer, { id }) {
        const seen = Math.min(shown, names.length), rows = [];
        for (let k = 1; k <= seen; k++) rows.push(`${id === "map" ? k : names.length - k + 1} ${names[names.length - k]}`);
        return answer === `tabla: ${rows.join(", ") || "prazna"}; listića: ${id === "map" ? seen : names.length}`;
      },
    },
    scenes: [task, inMap, loop, pure],
    compare,
    deep: {
      title: "No side effects in map, dublje",
      figures: { "Struktura": pulls, "Rešenje": places },
      article: [
        ["Problem", `
          <p>Lanac iteratora izgleda kao niz naredbi, a zapravo je jedna vrednost koja odgovara na pitanje „daj sledeći“. Koliko će pitanja biti, i sa kog kraja, određuje onaj ko ga troši. Račun to podnosi. Izmena ne: listić koji nije izašao ne nadoknađuje se time što je tabla tačno ispisana.</p>`],
        ["Rešenje", `
          <p>Razdvoji dva pitanja. <b>Koja je vrednost za ovaj element?</b> To ide u <code>map</code>, i sme da se izračuna koliko god puta. <b>Šta treba da se desi, i koliko puta?</b> To ide u petlju, koja se izvrši tu gde piše.</p>`],
        ["Analogija", `
          <p>Jelovnik i kuhinja. Jelovnik možeš da čitaš od kraja, da preskočiš pola i da ga pročitaš dvaput, i u kuhinji se ne dešava ništa. Zatvorenje sa izmenom je jelovnik koji poruči jelo čim ga neko pogleda.</p>`],
        ["Struktura", `
          <ul><li><b>Izvor</b>: <code>names.iter()</code>.</li>
          <li><b>Lenji koraci</b>: <code>enumerate</code>, <code>map</code>, <code>rev</code>, <code>take</code>. Prave novu strukturu i ne računaju ništa.</li>
          <li><b>Potrošač</b>: <code>collect</code>, <code>for</code>, <code>for_each</code>, <code>any</code>. Jedini postavlja pitanja.</li></ul>
          <p>Slika je izmerena, a ne pretpostavljena: svaki njen red je tvrdnja u testovima <code>who_pulls_the_chain</code> i <code>zip_takes_one_too_many</code>.</p>`],
        ["Kad se primenjuje", `
          <ul><li>U zatvorenju za <code>map</code>, <code>filter</code> ili <code>take_while</code> stoji <code>push</code>, <code>+=</code>, upis, slanje ili ispis.</li>
          <li>Lanac se vraća iz funkcije, pa o njegovoj potrošnji odlučuje neko drugi.</li></ul>
          <p>Nema potrebe da se juri svako zatvorenje sa stanjem. <code>for_each</code> i <code>Vec::retain</code> rade odmah i prolaze redom kroz sve; za <code>retain</code> to dokumentacija izričito obećava.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži u lancima zatvorenja koja menjaju nešto spolja uzeto.</li>
          <li>Pitaj se šta bi bilo da neko ispod doda <code>.take(1)</code> ili <code>.rev()</code>. Ako bi se pokvarilo nešto osim povratne vrednosti, izmena je na pogrešnom mestu.</li>
          <li>Brojač zameni mestom: <code>enumerate</code>, ili <code>(1..).zip(names)</code>, sa opsegom <b>levo</b>. Taj drugi oblik ne može unazad, jer opseg nema kraj.</li>
          <li>Ostatak izmene premesti u <code>for</code> iznad ili ispod lanca.</li>
          <li>U testu pozovi funkciju i sa praznom tablom, <code>shown = 0</code>: izmena koja je zavisila od pogleda tada nestane cela.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> broj listića ne zavisi od veličine table.</li>
          <li><b>Za:</b> lanac bez izmena može da se umnoži, vrati iz funkcije i okrene.</li>
          <li><b>Protiv:</b> dva prolaza umesto jednog, i ponovljen račun ako se lanac ne sakupi.</li>
          <li><b>Protiv:</b> pravilo ne čuva prevodilac. Osim dva upozorenja za nepotrošen lanac, ostaje na onome ko čita kod.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: zašto lanac uopšte, kad samo računa.</li>
          <li><a href="../../memory/iterator_chains/index.html"><b>Iterator chains</b></a>: isti lenji lanac kao vrednost na stack-u, sloj po sloj.</li>
          <li><a href="../must_use/index.html"><b>#[must_use]</b></a>: oznaka zbog koje nepotrošen lanac daje upozorenje, i zašto delimično potrošen ne daje.</li>
          <li><a href="../return_impl_trait/index.html"><b>impl Trait instead of Box&lt;dyn Iterator&gt;</b></a>: lanac koji se vraća, pa ga troši neko drugi.</li>
          <li><a href="../retain_drain/index.html"><b>Retain and drain instead of removing in a loop</b></a>: zatvorenje koje se sme oslanjati na redosled.</li>
          <li><a href="../../architecture/functional_core/index.html"><b>Functional core, imperative shell</b></a>: isto razdvajanje računa i izmene, na nivou celog programa.</li></ul>`],
        ["Dokumentacija", `
          <p>${doc("iter/struct.Map.html#notes-about-side-effects", "Map, Notes about side effects")}, ${doc("iter/trait.Iterator.html#method.for_each", "Iterator::for_each")}, ${doc("iter/trait.Iterator.html#method.inspect", "Iterator::inspect")}, ${doc("iter/trait.Iterator.html#method.scan", "Iterator::scan")} i <a href="https://doc.rust-lang.org/rustc/lints/listing/warn-by-default.html#map-unit-fn" target="_blank" rel="noopener">map_unit_fn</a>.</p>`],
      ],
    },
  });
})();
