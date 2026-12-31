// Let-else and guard clauses: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const SAYS = ["piši: ime iznos", "nepoznat račun", "iznos nije ispravan", "nema dovoljno"];
  /** Redova od provere do njenog odgovora, prebrojano u src/ (test distance_from_check_to_answer). */
  const FAR = [16, 12, 8, 4];
  /** Koja provera ne prolazi (4 znači nijedna), i šta se do tada saznalo. */
  const run = ({ accounts, line }) => {
    const parts = line.split(" ").filter(Boolean), [name, amount] = parts;
    if (parts.length !== 2) return { stop: 0, parts };
    const account = accounts.find((a) => a.name === name);
    if (!account) return { stop: 1, parts, name, amount };
    const digits = /^\+?\d+$/.test(amount), known = { parts, name, amount, balance: account.balance };
    if (!digits || Number(amount) > 4294967295) return { stop: 2, kind: digits ? "PosOverflow" : "InvalidDigit", ...known };
    if (Number(amount) > account.balance) return { stop: 3, ...known };
    return { stop: 4, rest: account.balance - Number(amount), ...known };
  };
  const result = (input) => { const r = run(input); return r.stop < 4 ? SAYS[r.stop] : `${r.name}: ostaje ${r.rest}`; };
  const debug = (input) => { const r = run(input); return r.stop === 4 ? `Ok(${r.rest})` : `Err(${["Format", "Unknown", `Amount(ParseIntError { kind: ${r.kind} })`, "Balance"][r.stop]})`; };
  /** Šta je provera broj i utvrdila, rečenicom. */
  const passed = (r, i) => [`Dva su dela: ${code(r.name)} i ${code(r.amount)}.`, `Račun ${code(r.name)} postoji, stanje je ${code(r.balance)}.`, `${code(r.amount)} je ispravan broj.`, `${code(r.amount)} nije više od ${code(r.balance)}.`][i];
  const failed = (r, i) => [`Delova je ${code(r.parts.length)}, a treba tačno dva.`, `Računa ${code(r.name)} nema.`, r.kind === "PosOverflow" ? `${code(r.amount)} jeste broj, ali ne staje u ${code("u32")}.` : `${code(r.amount)} nije broj.`, `Traži se ${code(r.amount)}, a na računu je ${code(r.balance)}.`][i];

  /** Desna kolona, ista svuda: red koji je stigao, stanja, i odgovor. */
  const side = (input, f) => {
    const m = [label("sl", 580, 24, "red"), mark.cell("line", 580, 34, 170, 32, input.line || "(prazan)", { size: 12, state: f.i < 0 ? "active" : "seen" }), label("sa", 580, 92, "računi")];
    input.accounts.forEach((a, i) => m.push(mark.cell(`a${i}`, 580, 102 + i * 32, 170, 27, `${a.name}: ${a.balance}`, { size: 13, state: f.row === i ? "active" : "idle" })));
    if (f.done) m.push(label("so", 580, 282, "odgovor"), mark.cell("out", 580, 290, 170, 38, result(input), { size: 13, state: run(input).stop < 4 ? "compare" : "found" }));
    return m;
  };
  const rowOf = (input, i) => (i === 1 ? input.accounts.findIndex((a) => a.name === run(input).name) : -1);
  const state = (f, i) => (i === f.i ? (f.bad ? "compare" : "active") : i < f.i ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const Q = [["dva dela?", "ime i iznos"], ["račun postoji?", "ime je na spisku"], ["iznos je broj?", "staje u u32"], ["ima dovoljno?", "iznos ≤ stanje"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri provere pre jednog reda posla", height: 340,
    lead: "Stiže red teksta sa imenom i iznosom, i treba skinuti iznos sa računa. Sam posao je jedno oduzimanje. Sve ostalo su razlozi da se ono ne uradi.",
    article: [
      ["Šta se tačno traži", `
        <p>Iz reda kao <code>ana 250</code> izračunaj koliko ostaje na računu. Ako nešto nije u redu, odgovori šta: pogrešan oblik, nepoznat račun, neispravan iznos ili premalo novca. Proverava se tim redom, i javlja se prvo što ne prolazi.</p>`],
      ["Zašto redosled nije slobodan", `
        <p>Svaka provera daje vrednost koja treba sledećoj. Dok se red ne podeli, nema imena; dok se račun ne nađe, nema stanja; dok se iznos ne pročita, nema šta da se uporedi. Zato provere ne mogu da stoje sve zajedno na vrhu, svaka u svom <code>if</code>-u, nego svaka mora i da <b>izvadi</b> nešto.</p>`],
      ["Šta čitalac traži u ovom kodu", `
        <p>Dve stvari: šta funkcija radi kad je sve u redu, i šta odgovori kad nije. Dobar zapis dozvoljava da se svaka od te dve pročita bez preskakanja one druge.</p>`],
    ],
    frames(input) {
      const r = run(input), f = [{ i: -1, say: `Stigao je red ${code(input.line || "")}${input.line ? "" : "(prazan)"}. Pre oduzimanja treba proći četiri provere.` }];
      for (let i = 0; i <= Math.min(r.stop, 3); i++) f.push({ i, row: rowOf(input, i), bad: i === r.stop, say: i === r.stop ? `${failed(r, i)} Dalje provere nemaju smisla.` : `${passed(r, i)}` });
      const end = Math.min(r.stop, 3);
      f.push({ i: end, bad: r.stop < 4, done: true, say: r.stop < 4 ? `Odgovor je „${LC.esc(result(input))}“.` : `Sve je prošlo, pa se tek sada radi posao: ${code(`${r.balance} - ${Number(r.amount)} = ${r.rest}`)}.` });
      f.push({ i: end, bad: r.stop < 4, done: true, ratio: true, answer: result(input), say: `Četiri provere i pet mogućih odgovora, a posao je jedan red. Pitanje je gde će taj red stajati, i koliko daleko od svake provere će biti njen odgovor.` });
      return f;
    },
    draw(f, input) {
      const m = [...side(input, f), label("q", 24, 24, "provere, redom")];
      Q.forEach(([q, small], i) => {
        m.push(...box(`q${i}`, { x: 24, y: 36 + i * 58, w: 200, h: 48 }, q, { lines: [small], state: state(f, i) }));
        if (i) m.push(mark.link(`d${i}`, 124, 36 + i * 58 - 9, 124, 36 + i * 58 - 1, { state: i <= f.i ? "active" : "idle" }));
        if (i <= f.i) m.push(mark.cell(`r${i}`, 240, 40 + i * 58, 210, 40, i === f.i && f.bad ? SAYS[i] : "prolazi", { size: 13, state: i === f.i && f.bad ? "compare" : "found" }));
      });
      if (f.ratio) m.push(mark.cell("w", 24, 280, 200, 40, "balance - amount", { size: 14, state: f.bad ? "ghost" : "found" }), mark.text("wt", 240, 305, "ceo posao: jedan red", { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. ugnežđeno ----------
  const IFS = ["if let [name, amount] = parts[..] {", "if let Some((_, balance)) = accounts.iter().find(|a| a.0 == name) {", "if let Ok(amount) = amount.parse::<u32>() {", "if amount <= *balance {"];
  const TEXT = ['"piši: ime iznos".to_string()', '"nepoznat račun".to_string()', '"iznos nije ispravan".to_string()', '"nema dovoljno".to_string()'];
  const nested = {
    id: "ugnezdeno", tab: "1. Ugnežđeni uslovi", name: "if let u if let", file: "nested", title: "Odgovori stoje obrnutim redom od provera", height: 340,
    lead: "Svaka provera otvori blok, a sve ostalo ide unutra. Radi tačno, ali prva provera i njen odgovor su na dva kraja funkcije.",
    pro: "Svaka vrednost postoji samo tamo gde je provera prošla; funkcija ima jedan izlaz", con: "Posao je četiri nivoa duboko, a prvi odgovor je 16 redova ispod svoje provere",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prva verzija ima jednu proveru, i tada je <code>if let … else …</code> najbolji zapis. Svaka sledeća provera se prirodno doda <b>unutar</b> prethodne, jer joj treba vrednost odatle. Niko ne napiše četiri nivoa odjednom; oni se nakupe.</p>`],
      ["Šta je teško pri čitanju", `
        <p>Prvi <code>else</code> pripada poslednjoj proveri, a poslednji prvoj. Da bi se saznalo šta se odgovara za nepoznat račun, broje se zagrade ili uvlačenje. U ovoj funkciji je razmak od provere do odgovora 16, 12, 8 i 4 reda; proverava ga test <code>distance_from_check_to_answer</code>.</p>`],
      ["Gde se greši", `
        <p>Pri dodavanju provere u sredinu ubacuju se <b>dva</b> komada koda na dva udaljena mesta. Ako drugi završi uz pogrešan <code>else</code>, program se i dalje prevodi, jer svi odgovori imaju isti tip, i samo javlja pogrešan razlog.</p>`],
      ["Kada je ugnežđeno u redu", `
        <p>Jedan nivo, i kad <code>else</code> nije odustajanje nego drugi, ravnopravan posao. Rani izlaz tada samo prikrije da su grane jednake.</p>`],
    ],
    frames(input) {
      const r = run(input), f = [{ i: -1, hl: ["pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> String {"], say: `Četiri provere idu jedna u drugu. Gore su uslovi, dole njihovi ${code("else")}, obrnutim redom.` }];
      for (let i = 0; i <= Math.min(r.stop, 3); i++) {
        f.push({ i, row: rowOf(input, i), bad: i === r.stop, hl: [IFS[i]], say: i === r.stop ? `${failed(r, i)} Uslov ne važi, pa treba naći njegov ${code("else")}.` : `${passed(r, i)} Ulazi se nivo dublje.` });
        if (i === r.stop) f.push({ i, bad: true, jump: true, hl: [TEXT[i]], say: `${code("else")} te provere je ${code(FAR[i])} ${FAR[i] === 4 ? "reda" : "redova"} niže. ${i < 3 ? `Između je sve ono do čega nije ni došlo.` : `Najdublja provera ima najbliži odgovor.`}` });
      }
      if (r.stop === 4) f.push({ i: 4, hl: ['format!("{name}: ostaje {}", balance - amount)'], say: `Tek na četvrtom nivou stoji ono zbog čega funkcija postoji: ${code(`${r.balance} - ${Number(r.amount)}`)}.` });
      const last = f.at(-1);
      f.push({ ...last, done: true, answer: result(input), say: `Odgovor je tačan: „${LC.esc(result(input))}“. Zapis ga je samo sakrio, i sledeća provera će sve pomeriti još jedan nivo udesno.` });
      return f;
    },
    draw(f, input) {
      const m = side(input, f), W = 290, X = (i) => 24 + i * 44, GX = 548;
      const names = ["if let [name, amount]", "if let Some(balance)", "if let Ok(amount)", "if amount <= balance"];
      names.forEach((t, i) => {
        const yi = 12 + i * 34, ye = 190 + (3 - i) * 34;
        m.push(mark.cell(`c${i}`, X(i), yi, W, 28, t, { size: 13, state: state(f, i) }));
        m.push(mark.cell(`e${i}`, X(i), ye, W, 28, `else ${SAYS[i]}`, { size: 13, state: f.jump && f.i === i ? "compare" : "idle" }));
        if (f.jump && f.i === i) m.push(mark.link("j1", X(i) + W + 2, yi + 14, GX, yi + 14, { state: "compare" }), mark.link("j2", GX, yi + 14, GX, ye + 14, { state: "compare" }), mark.link("j3", GX, ye + 14, X(i) + W + 3, ye + 14, { arrow: true, state: "compare" }));
      });
      m.push(mark.cell("work", X(4), 150, W, 30, "balance - amount", { size: 13, state: f.i === 4 ? "found" : "idle" }));
      if (f.jump) m.push(mark.text("far", 580, 256, `redova niže: ${FAR[f.i]}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. let else ----------
  const LETS = ["let [name, amount] = parts[..] else {", "let Some((_, balance)) = accounts.iter().find(|a| a.0 == name) else {", "let Ok(amount) = amount.parse::<u32>() else {", "if amount > *balance {"];
  const RET = TEXT.map((t) => `return ${t};`);
  const LIVE = ["name, amount", "balance", "amount: u32", "bez nove vrednosti"];
  const guards = {
    id: "letelse", tab: "2. Let-else", name: "let else i rani izlaz", file: "guards", title: "Provera, odgovor, pa dalje na istom nivou", height: 340, best: true,
    lead: "Svaka provera odmah ispod sebe ima svoj odgovor i napušta funkciju. Ko prođe, nastavlja na istom nivou, sa vrednošću koja važi do kraja.",
    pro: "Odgovor je red ispod provere; posao nije uvučen; nova provera se doda na jednom mestu", con: "U else se ne vidi šta je bilo u Err, pa se prevelik broj i pogrešan znak ne razlikuju",
    article: [
      ["Dva oblika čuvara", `
        <p>„Guard clause“ je svaki uslov koji na početku funkcije odbaci slučaj sa kojim se ne može raditi. Kad provera <b>ne vadi</b> ništa, to je običan <code>if … { return … }</code>, kao kod stanja na računu. Kad i vadi vrednost, to je <code>let … else</code>. Uslov u čuvaru je obrnut: piše se kada se <i>odustaje</i>.</p>`],
      ["Šta mora da stoji u else", `
        <p>Posle naredbe <code>name</code> i <code>amount</code> moraju da postoje. Zato blok <code>else</code> ne sme da se završi običnim putem: mora <code>return</code>, <code>break</code>, <code>continue</code>, <code>panic!</code> ili poziv funkcije koja vraća <code>!</code>. Inače prevodilac javlja E0308: <i>`+"`else` clause of `let...else`"+` does not diverge</i>, sa objašnjenjem <i>expected type `+"`!`"+`</i>. Slika je u tabu Dublje.</p>`],
      ["Obrazac može biti bilo koji", `
        <p>Prva provera ne gleda ni <code>Option</code> ni <code>Result</code>, nego isečak: <code>[name, amount]</code> odgovara samo kad su dela tačno dva. Isto radi i za varijantu sopstvenog <code>enum</code>-a.</p>`],
      ["Gde je granica", `
        <p><code>let Ok(amount) = … else</code> kaže samo da obrazac nije pogođen. Šta je bilo u <code>Err</code> nema ime, pa ga u bloku ne možeš ni pomenuti. Zato odgovor glasi „iznos nije ispravan“ i za <code>25O</code> i za <code>5000000000</code>, mada drugi jeste broj, samo prevelik. Kad taj razlog treba nekome, uzmi <code>?</code> ili <code>match</code>.</p>`],
      ["Zamke", `
        <ul><li><b>Tačka-zarez.</b> Cela naredba je <code>let</code>, pa se završava sa <code>};</code>.</li>
        <li><b>Senčenje.</b> <code>let Ok(amount) = amount.parse()…</code> daje novom broju isto ime kao starom tekstu. Ovde je to namerno: posle provere tekst više nikome ne treba.</li>
        <li><b>Posao pre poslednjeg čuvara.</b> Rani izlaz posle upisa ostavlja pola posla urađeno. Čuvari idu ispred svega što nešto menja.</li></ul>`],
      ["Od koje verzije", `
        <p><code>let … else</code> postoji od verzije 1.65, u svim izdanjima. Pre toga se isto pisalo kao <code>let x = match … { Some(x) =&gt; x, None =&gt; return … };</code>, i u starijem kodu ga ima mnogo.</p>`],
    ],
    frames(input) {
      const r = run(input), f = [{ i: -1, hl: ["pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> String {"], say: `Iste četiri provere, ali jedna ispod druge. Desno od svake je njen odgovor.` }];
      for (let i = 0; i <= Math.min(r.stop, 3); i++) {
        f.push({ i, row: rowOf(input, i), bad: i === r.stop, hl: [LETS[i]], say: i === r.stop ? `${failed(r, i)} ${i === 3 ? "Uslov čuvara važi" : "Obrazac ne odgovara"}, pa se ulazi u blok.` : `${passed(r, i)} ${["Obe promenljive od sada važe do kraja funkcije.", `I ${code("balance")} ostaje dostupan do kraja.`, `Novo ime ${code("amount")} je broj, a tekst više nije potreban.`, `Poslednji čuvar je propustio.`][i]}` });
        if (i === r.stop) f.push({ i, bad: true, exit: true, hl: [RET[i]], say: `${code("return")} je u sledećem redu. ${i === 2 ? (r.kind === "PosOverflow" ? `Ali da je broj <b>prevelik</b> ovde se ne vidi: to piše u ${code("Err")}, kome obrazac nije dao ime.` : `Zašto tačno nije ispravan piše u ${code("Err")}, a njemu obrazac nije dao ime.`) : `Provere ispod se ne izvršavaju, i ne treba ih čitati.`}` });
      }
      if (r.stop === 4) f.push({ i: 4, hl: ['format!("{name}: ostaje {}", balance - amount)'], say: `Posao stoji na kraju, bez uvlačenja, i do njega se stiže samo ako je sve prošlo: ${code(`${r.balance} - ${Number(r.amount)}`)}.` });
      f.push({ ...f.at(-1), done: true, answer: result(input), say: r.stop < 4 ? `Odgovor „${LC.esc(result(input))}“ je nađen red ispod provere koja ga je izazvala.` : `Odgovor: „${LC.esc(result(input))}“. Peta provera bi bila još jedan red u nizu, i ništa drugo se ne bi pomerilo.` });
      return f;
    },
    draw(f, input) {
      const m = side(input, f), names = ["let [name, amount]", "let Some(balance)", "let Ok(amount)", "if amount > balance"];
      m.push(label("h1", 24, 24, "glavni put"), label("h2", 330, 24, "izlaz iz funkcije"));
      names.forEach((t, i) => {
        const y = 34 + i * 58, A = { x: 24, y, w: 240, h: 44 }, B = { x: 330, y, w: 210, h: 44 };
        m.push(...box(`c${i}`, A, t, { lines: [i < f.i ? `dalje važi: ${LIVE[i]}` : i === f.i && f.bad ? "ne prolazi" : "provera"], state: state(f, i) }));
        m.push(mark.cell(`e${i}`, B.x, B.y, B.w, B.h, SAYS[i], { size: 13, state: f.exit && f.i === i ? "compare" : "idle" }));
        m.push(...wire(`w${i}`, A, B, { state: f.exit && f.i === i ? "compare" : "ghost" }));
        m.push(mark.link(`d${i}`, 144, y + 46, 144, y + 57, { state: i < f.i ? "active" : "idle" }));
      });
      m.push(mark.cell("work", 24, 266, 240, 44, "balance - amount", { size: 14, state: f.i === 4 ? "found" : "idle" }));
      if (f.exit) m.push(mark.text("far", 580, 256, "redova niže: 1", { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. Result ----------
  const RES = ["let [name, amount] = parts[..] else {", "let (_, balance) = all.find(|a| a.0 == name).ok_or(Why::Unknown)?;", "let amount: u32 = amount.parse().map_err(Why::Amount)?;", "balance.checked_sub(amount).ok_or(Why::Balance)"];
  const ERR = ["Err(Format)", "Err(Unknown)", "Err(Amount(e))", "Err(Balance)"];
  const withResult = {
    id: "razlog", tab: "3. Razlog u Err", name: "Result i ?", file: "with_result", title: "Kad razlog mora da preživi izlaz", height: 340,
    lead: "Funkcija više ne odgovara rečenicom, nego vraća <code>Result</code>. Upitnik je takođe rani izlaz, ali sa sobom nosi ono što je bilo u <code>Err</code>.",
    pro: "Pozivalac razlikuje prevelik broj od pogrešnog znaka, i sam bira rečenicu", con: "Treba enum sa razlozima, a rečenice sada mora da napiše neko drugi",
    article: [
      ["Šta je drugačije", `
        <p><code>map_err(Why::Amount)</code> uzme grešku iz <code>parse</code> i stavi je u naš razlog, pa je <code>?</code> vrati pozivaocu. Ništa se ne gubi: iz <code>e.kind()</code> se čita <code>InvalidDigit</code> ili <code>PosOverflow</code>. Kod <code>let Ok(…) else</code> je ista vrednost postojala, ali joj niko nije dao ime.</p>`],
      ["Let-else je i dalje tu", `
        <p>Prva provera je ostala <code>let [name, amount] = parts[..] else { return Err(Why::Format); }</code>. Isečak ne nosi razlog, pa nema šta da se izgubi, a <code>?</code> nad isečkom ne postoji. Dva oblika se slobodno mešaju: <b>upitnik gde razlog postoji ili se lako doda, let-else gde ga nema</b>.</p>`],
      ["Treći način: match na jednom mestu", `
        <p>Kad je razlog potreban samo za jednu proveru, a potpis treba da ostane <code>String</code>:</p>
        <pre><code>let amount = match amount.parse::&lt;u32&gt;() {
    Ok(amount) =&gt; amount,
    Err(e) =&gt; return format!("iznos nije ispravan: {e}"),
};</code></pre>
        <p>To je isti rani izlaz, samo što <code>Err(e)</code> daje grešci ime. Jedan red više od <code>let … else</code>, a ništa drugo se ne menja.</p>`],
      ["Koliko daleko sa ovim ići", `
        <p>Više o samom upitniku, o tipu greške i o tome ko odlučuje šta sa njom, na stranicama <a href="../question_mark/index.html">Question mark instead of unwrap</a> i <a href="../error_enum/index.html">Error enum instead of String errors</a>.</p>`],
    ],
    frames(input) {
      const r = run(input), f = [{ i: -1, hl: ["pub fn withdraw(accounts: &[(&str, u32)], line: &str) -> Result<u32, Why> {"], say: `Potpis sada obećava broj ili razlog. Desno je razlog koji svaka provera nosi.` }];
      for (let i = 0; i <= Math.min(r.stop, 3); i++) {
        f.push({ i, row: rowOf(input, i), bad: i === r.stop, hl: [RES[i]], say: i === r.stop ? `${failed(r, i)} ${["Isečak nema svoj razlog, pa ga daje blok else.", `${code("find")} daje ${code("None")}, a ${code("ok_or")} mu doda razlog.`, `${code("parse")} vraća ${code("Err")} sa vrstom ${code(r.kind)}.`, `${code("checked_sub")} daje ${code("None")}, jer bi rezultat bio ispod nule.`][i]}` : `${passed(r, i)} ${["Dalje.", "Upitnik nema šta da vrati.", `Upitnik je izvadio broj.`, `${code("checked_sub")} usput uradi i sam posao.`][i]}` });
        if (i === r.stop) f.push({ i, bad: true, exit: true, hl: [i ? RES[i] : "return Err(Why::Format);"], say: i === 2 ? `${code("map_err")} stavi celu grešku u ${code("Why::Amount")}, a upitnik je vrati. Vrsta ${code(r.kind)} nije izgubljena.` : `Funkcija se napušta sa ${code(ERR[i])}.` });
      }
      f.push({ ...f.at(-1), done: true, answer: debug(input), hl: r.stop === 2 ? ["Amount(ParseIntError),"] : ["pub enum Why {"], say: r.stop === 2 ? `Pozivalac može da kaže „${LC.esc(r.kind === "PosOverflow" ? "iznos je prevelik" : "u iznosu ima znak koji nije cifra")}“. Prva dva rešenja znaju samo da iznos nije ispravan.` : r.stop === 4 ? `Pozivalac dobija broj ${code(r.rest)}, i rečenicu pravi sam.` : `Pozivalac dobija razlog kao vrednost. Rečenicu „${LC.esc(SAYS[r.stop])}“ sada piše on.` });
      return f;
    },
    draw(f, input) {
      const r = run(input), m = side(input, { ...f, done: false }), names = ["let [name, amount]", "find(…).ok_or(…)?", "parse().map_err(…)?", "checked_sub(…)"];
      m.push(label("h1", 24, 24, "glavni put"), label("h2", 330, 24, "razlog koji izlazi"));
      names.forEach((t, i) => {
        const y = 34 + i * 58, A = { x: 24, y, w: 240, h: 44 }, B = { x: 330, y, w: 210, h: 44 };
        m.push(mark.cell(`c${i}`, A.x, A.y, A.w, A.h, t, { size: 14, state: state(f, i) }));
        m.push(...box(`e${i}`, B, ERR[i], { lines: i === 2 ? [f.exit && f.i === 2 ? `kind: ${r.kind}` : "e je greška iz parse"] : [], size: 13, state: f.exit && f.i === i ? "compare" : "idle" }));
        m.push(...wire(`w${i}`, A, B, { state: f.exit && f.i === i ? "compare" : "ghost" }));
        if (i < 3) m.push(mark.link(`d${i}`, 144, y + 46, 144, y + 57, { state: i < f.i ? "active" : "idle" }));
      });
      m.push(label("lc", 24, 282, "šta dobija pozivalac"), mark.cell("out", 24, 292, 516, 38, f.done ? debug(input) : "Result<u32, Why>", { size: 14, state: f.done ? (r.stop < 4 ? "compare" : "found") : "ghost" }));
      return m;
    },
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: let-else i rani izlaz",
    verdict: () => `<p>Funkcija sama odgovara rečenicom, i svaka provera ima svoju. Za to je najkraće da odgovor stoji odmah ispod provere, a posao na kraju, bez uvlačenja. Potpis je ostao isti.</p>
      <ul><li><b>Gde izabrano gubi:</b> za <code>ana 5000000000</code> i za <code>ana 25O</code> daje istu rečenicu. Razlog je bio u <code>Err</code>, i odbačen je. Ako ga neko treba, treće rešenje je bolje, ili <code>match</code> samo na tom mestu.</li>
      <li><b>Gde gubi od ugnežđenog:</b> kad postoji jedna provera i dve ravnopravne grane. Tada <code>if let … else</code> pokazuje da su jednake.</li>
      <li><b>Brzina nije merena.</b> Prva dva rešenja rade iste provere istim redom.</li></ul>`,
    article: [
      ["Prebrojano u kodu", `
        <table><thead><tr><th></th><th>ugnežđeno</th><th>let-else</th></tr></thead><tbody>
        <tr><td>redova od provere do odgovora</td><td>16, 12, 8, 4</td><td>1, 1, 1, 1</td></tr>
        <tr><td>nivo na kome stoji posao</td><td>4</td><td>0</td></tr></tbody></table>
        <p>Brojeve čita test iz samih fajlova, pa ne mogu da zastare.</p>`],
      ["Koji oblik za koju proveru", `
        <table><thead><tr><th>provera</th><th>oblik</th></tr></thead><tbody>
        <tr><td>samo uslov, ništa se ne vadi</td><td><code>if … { return … }</code></td></tr>
        <tr><td>vadi vrednost, a za neuspeh nema šta da se kaže osim da ga ima</td><td><code>let … else</code></td></tr>
        <tr><td>razlog iz <code>Err</code> treba pozivaocu</td><td><code>?</code>, po potrebi sa <code>map_err</code></td></tr>
        <tr><td>razlog treba baš ovde</td><td><code>match</code> sa <code>Err(e) =&gt; return …</code></td></tr>
        <tr><td><code>else</code> bi samo vratio <code>None</code></td><td><code>?</code> nad <code>Option</code></td></tr>
        <tr><td>„nema“ svuda znači istu rezervu</td><td><a href="../option_combinators/index.html">lanac nad Option</a></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ugnežđeno</th><th>let-else</th><th>Result</th></tr></thead><tbody>
        <tr><td>račun može da bude zaključan</td><td>nov nivo, dva mesta, sve unutra se pomera</td><td>tri reda na jednom mestu</td><td>varijanta i jedan red</td></tr>
        <tr><td>druga rečenica za prevelik iznos</td><td><code>match</code> umesto <code>if let</code></td><td><code>match</code> umesto <code>let … else</code></td><td>ništa u ovoj funkciji</td></tr>
        <tr><td>odgovori na drugom jeziku</td><td>četiri mesta u funkciji</td><td>četiri mesta u funkciji</td><td>samo kod pozivaoca</td></tr>
        <tr><td>obrada mnogo redova, loši se preskaču</td><td>petlja oko svega, još jedan nivo</td><td><code>continue</code> umesto <code>return</code></td><td><code>filter_map</code> ili <code>collect</code></td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uslovi spojeni sa <code>&amp;&amp;</code></b>, <code>if let … &amp;&amp; let …</code> (izdanje 2024). Izravnaju uvlačenje, ali imaju samo jedan <code>else</code>, pa ne mogu da daju četiri različita odgovora.</li>
        <li><b><code>unwrap</code> posle provere</b>, <code>if x.is_none() { return … } let x = x.unwrap();</code>. Isti izgled, ali dve naredbe koje moraju da se slažu, a prevodilac to ne proverava.</li>
        <li><b>Svaka provera kao funkcija.</b> Korisno kad provere dele drugi. Tada obično vraćaju <code>Result</code>, i to je treće rešenje.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const EXITS = [["return …;", "napušta funkciju", "<code>return</code>: funkcija je gotova. Najčešći slučaj."], ["continue;", "sledeći krug petlje", "<code>continue</code>: u petlji preskače neispravan element i ide na sledeći."], ["break;", "kraj petlje", "<code>break</code>: na prvom neispravnom elementu prekida petlju."], ["panic!(…)", "pad programa", "<code>panic!</code>, <code>unreachable!</code> ili poziv funkcije tipa <code>-&gt; !</code>: ni oni se ne vraćaju."], ["println!(…);", "nastavlja ispod!", "<code>println!</code> se vrati, pa bi se nastavilo sa redom u kome <code>x</code> ne postoji. Prevodilac javlja E0308: <i>`else` clause of `let...else` does not diverge</i>."]];
  const leave = {
    label: "Šta sme da stoji u bloku else", height: 300,
    frames: () => EXITS.map(([, , say], i) => ({ i, say })),
    draw(f) {
      const S = { x: 24, y: 110, w: 220, h: 60 };
      const m = [...box("s", S, "let Some(x) = v else {", { lines: ["x mora da postoji ispod"], size: 14, state: "seen" }), label("h", 330, 24, "blok"), label("h2", 540, 24, "kuda se ide")];
      EXITS.forEach(([t, where], i) => {
        const y = 34 + i * 52, bad = i === 4, B = { x: 330, y, w: 180, h: 40 };
        m.push(mark.cell(`b${i}`, B.x, B.y, B.w, B.h, t, { size: 14, state: i === f.i ? (bad ? "compare" : "active") : i < f.i ? "seen" : "idle" }));
        if (i <= f.i) m.push(mark.cell(`w${i}`, 540, y, 200, 40, where, { size: 13, state: bad ? "compare" : i === f.i ? "found" : "seen" }));
        if (i === f.i) m.push(...wire("go", S, B, { state: bad ? "compare" : "active" }));
      });
      if (f.i === 4) m.push(mark.text("er", 24, 230, "E0308: expected `!`,", { size: 13, cls: "strong" }), mark.text("er2", 24, 250, "found `()`", { size: 13, cls: "strong" }));
      return m;
    },
  };
  const CODE = {
    a: ["if let Some(text) = word {", "    use(text);", "}", "// ovde text ne postoji"],
    b: ["let Some(text) = word else {", "    return;", "};", "use(text); // do kraja"],
  };
  const scope = {
    label: "Dokle živi izvađena vrednost", height: 270,
    frames: () => [
      { on: ["a"], live: [], say: "<code>if let</code>: vrednost dobija ime na ulasku u blok." },
      { on: ["a"], live: ["a"], say: "Ime <code>text</code> važi samo između te dve zagrade. Sve što ga koristi mora da uđe unutra, i odatle uvlačenje. Red ispod bloka bi dao E0425." },
      { on: ["b"], live: ["a"], say: "<code>let … else</code>: isti obrazac, ali blok u zagradama je za slučaj kad vrednosti <b>nema</b>." },
      { on: ["b"], live: ["a", "b"], say: "Zato ime važi <b>posle</b> bloka, do kraja funkcije. U samom <code>else</code> ne postoji, jer tamo obrazac nije pogođen. Iz istog razloga tu nema ni greške iz <code>Err</code>." },
    ],
    draw(f) {
      const m = [];
      ["a", "b"].forEach((k, s) => {
        const x = 24 + s * 372, on = f.on.includes(k), rows = k === "a" ? [0, 1] : [3];
        m.push(label(`h${k}`, x, 26, k === "a" ? "if let" : "let else"));
        CODE[k].forEach((t, i) => m.push(mark.cell(`${k}${i}`, x, 38 + i * 46, 260, 38, t.trim(), { size: 13, state: f.live.includes(k) && rows.includes(i) ? "found" : on ? "active" : "idle" })));
        if (f.live.includes(k)) rows.forEach((i) => m.push(mark.cell(`${k}l${i}`, x + 268, 38 + i * 46, 74, 38, "text", { size: 13, state: "found" })));
      });
      if (f.live.includes("b")) m.push(mark.text("c", 396, 250, "zeleno: redovi u kojima text postoji", { size: 13 }));
      return m;
    },
  };

  const ACCOUNTS = "ana 900, iva 120, vuk 0";
  LC.start({
    title: "Let-else and guard clauses", group: "Enums and matching", home: "rust_patterns/index.html", strict: true,
    summary: "Provera koja ne prolazi odmah napušta funkciju, sa odgovorom u sledećem redu, pa posao ostaje na kraju i bez uvlačenja.",
    input: {
      fields: [{ id: "accounts", label: "računi", size: 26 }, { id: "line", label: "red", size: 18 }],
      presets: [
        { label: "Prevelik broj", values: { accounts: ACCOUNTS, line: "ana 5000000000" } },
        { label: "Slovo O umesto nule", values: { accounts: ACCOUNTS, line: "ana 25O" } },
        { label: "Sve u redu", values: { accounts: ACCOUNTS, line: "ana 250" } },
        { label: "Nepoznat račun", values: { accounts: ACCOUNTS, line: "mira 50" } },
        { label: "Nema dovoljno", values: { accounts: ACCOUNTS, line: "iva 500" } },
        { label: "Fali iznos", values: { accounts: ACCOUNTS, line: "ana" } },
      ],
      parse({ accounts, line }) {
        const list = accounts.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,6}) (\d{1,6})$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime računa (do 6 malih slova), razmak, pa stanje do šest cifara.`);
          return { name: hit[1], balance: Number(hit[2]) };
        });
        if (list.length > 4) throw new Error("Za prikaz najviše četiri računa.");
        if (new Set(list.map((a) => a.name)).size < list.length) throw new Error("Svako ime računa sme da se pojavi jednom.");
        if (!/^[\x20-\x7e]*$/.test(line)) throw new Error("U redu samo slova engleske abecede, cifre i obični znaci.");
        const clean = line.split(" ").filter(Boolean).join(" ");
        if (clean.length > 18) throw new Error("Red je predugačak za prikaz; najviše 18 znakova.");
        return { accounts: list, line: clean };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        const accounts = ["ana", "iva", "vuk"].slice(0, Math.floor(rnd() * 4)).map((name) => ({ name, balance: Math.floor(rnd() * 1000) }));
        return { accounts, line: [pick(["ana", "iva", "vuk", "mira", ""]), pick(["0", "120", "999", "+5", "-5", "x", "", "4294967295", "4294967296", "1 2"])].filter(Boolean).join(" ") };
      },
      // Napisano bez scena: poslednje rešenje vraća razlog u zapisu {:?}.
      valid({ accounts, line }, answer, scene) {
        const words = line.match(/\S+/g) ?? [], account = accounts.filter((a) => a.name === words[0])[0], big = /^\+?[0-9]+$/.test(words[1] ?? "") ? BigInt(words[1].replace("+", "")) : null;
        const debug = scene.id === "razlog", say = (plain, why) => answer === (debug ? why : plain);
        if (words.length !== 2) return say("piši: ime iznos", "Err(Format)");
        if (!account) return say("nepoznat račun", "Err(Unknown)");
        if (big == null) return say("iznos nije ispravan", "Err(Amount(ParseIntError { kind: InvalidDigit }))");
        if (big >= 2n ** 32n) return say("iznos nije ispravan", "Err(Amount(ParseIntError { kind: PosOverflow }))");
        if (big > BigInt(account.balance)) return say("nema dovoljno", "Err(Balance)");
        const rest = BigInt(account.balance) - big;
        return say(`${words[0]}: ostaje ${rest}`, `Ok(${rest})`);
      },
    },
    scenes: [task, nested, guards, withResult],
    compare,
    deep: {
      title: "Let-else and guard clauses, dublje",
      figures: { "Struktura": leave, "Rešenje": scope },
      article: [
        ["Problem", `
          <p>Funkcija koja prima podatke spolja ima malo posla i mnogo razloga da ga ne uradi. Ako svaka provera otvori nov blok, posao završi najdublje, a odgovori na dnu, obrnutim redom. Dužina nije nevolja; nevolja je što se <b>par</b> provera i odgovor ne vidi odjednom.</p>`],
        ["Rešenje", `
          <p>Obrni pitanje. Umesto „ako je u redu, uđi“, piši „ako nije u redu, izađi“. Sve ispod te naredbe sme da računa da je provera prošla. <code>let … else</code> to radi i za provere koje usput vade vrednost, jer ime uvodi <b>posle</b> bloka, a ne u njemu.</p>`],
        ["Analogija", `
          <p>Ulazak u avion. Na svakoj kontroli čoveka koji nema ono što treba odmah vrate, sa razlogom, i dalje ide samo onaj ko je prošao. Niko ne nosi listu „šta se nije proverilo“ do vrata aviona, da bi tamo saznao da je još na ulazu trebalo da se vrati.</p>`],
        ["Struktura", `
          <ul><li><b>Obrazac</b>: šta se očekuje, i imena koja iz toga nastaju.</li>
          <li><b>Izraz</b>: vrednost koja se proverava.</li>
          <li><b>Blok <code>else</code></b>: izlaz. Tip mu je <code>!</code>, „nikad se ne vraća“, i to prevodilac proverava.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Bez vrednosti nema smisla nastaviti, a svaki neuspeh ima svoj odgovor.</li>
          <li>U petlji, kad neispravan element treba preskočiti sa <code>continue</code>.</li>
          <li>Kad se rastavlja varijanta <code>enum</code>-a ili isečak određene dužine.</li></ul>
          <p>Ne primenjuje se kad su obe grane ravnopravne, ni kad treba ono što je u <code>Err</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi najdublji red funkcije. Ako je to glavni posao, provere iznad su kandidati.</li>
          <li>Kreni od spoljne provere. Njen <code>else</code> premesti odmah ispod nje i dodaj <code>return</code>.</li>
          <li>Ono što je bilo unutra izvuci za jedan nivo. Ponovi za sledeću.</li>
          <li>Običnom uslovu obrni znak: <code>amount &lt;= balance</code> postaje <code>amount &gt; balance</code>. Tu se najlakše pogreši za jednako, pa test neka ima baš taj slučaj (ovde <code>iva 120</code>).</li>
          <li>Za svaki <code>let Ok(…) = … else</code> zastani: da li nekome treba razlog koji se ovde baca?</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> provera i njen odgovor se vide u dva susedna reda.</li>
          <li><b>Za:</b> nova provera je umetanje na jednom mestu, i izmena u istoriji koda je samo ta.</li>
          <li><b>Protiv:</b> funkcija ima više izlaza. Ako na kraju mora nešto da se oslobodi ili zabeleži, to ne sme da stoji u poslednjem redu; tu pomaže <a href="../raii_guard/index.html">RAII guard instead of manual cleanup</a>.</li>
          <li><b>Protiv:</b> razlog iz <code>Err</code> se odbacuje bez ikakvog upozorenja.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: rani izlaz koji nosi razlog.</li>
          <li><a href="../option_combinators/index.html"><b>Option combinators instead of nested match</b></a>: kad svaki neuspeh vodi na istu rezervu.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: <code>let … else</code> na <code>enum</code>-u ima istu slabost kao <code>_</code>, jer nova varijanta tiho ide u <code>else</code>.</li>
          <li><a href="../../concepts/let-else.html"><b>let else</b></a>: stranica pojma, sa primerima iz zadataka.</li><li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: kad kratak spisak nije razlog za izlaz, nego traži svoj odgovor.</li><li><a href="../track_caller/index.html"><b>#[track_caller]</b></a>: panika u zatvorenju izgubi mesto poziva, a <code>let … else</code> ga zadrži.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch06-03-if-let.html#staying-on-the-happy-path-with-letelse" target="_blank" rel="noopener">Staying on the “Happy Path” with let...else</a>, <a href="https://doc.rust-lang.org/reference/statements.html#let-statements" target="_blank" rel="noopener">let statements</a> i <a href="https://doc.rust-lang.org/std/num/enum.IntErrorKind.html" target="_blank" rel="noopener">IntErrorKind</a>.</p>`],
      ],
    },
  });
})();
