// Option combinators instead of nested match: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const COMMON = "info@firma";
  const find = (people, name) => people.findIndex((p) => p.name === name);
  /**
   * Pet koraka do adrese. Svaki ima `ok`, vrednost kako bi je Rust ispisao, i polje tabele koje gleda.
   * Posle prvog neuspeha nema daljih koraka.
   */
  const trace = ({ people, name }) => {
    const out = [], add = (ok, value, row, col) => (out.push({ ok, value: ok ? value : "None", row, col }), ok);
    const me = find(people, name);
    if (!add(me >= 0, `Some(${name})`, me, 0)) return out;
    const bossName = people[me].boss;
    if (!add(bossName != null, `Some("${bossName}")`, me, 1)) return out;
    const boss = find(people, bossName);
    if (!add(boss >= 0, `Some(${bossName})`, boss, 0)) return out;
    const email = people[boss].email;
    if (!add(email != null, `Some("${email}")`, boss, 2)) return out;
    add(email !== "", `Some("${email}")`, boss, 2);
    return out;
  };
  const result = (input) => { const t = trace(input), last = t.at(-1); return last.ok ? input.people[last.row].email : COMMON; };
  /** Zašto je korak stao, rečenicom. */
  const why = (input, i) => { const boss = input.people[find(input.people, input.name)]?.boss; return [`osobe ${code(input.name)} nema na spisku`, `${code(input.name)} nema šefa`, `šef ${code(boss)} nije na spisku`, `u redu ${code(boss)} adresa nije upisana`, `u redu ${code(boss)} adresa je prazan tekst`][i]; };

  /** Spisak ljudi levo; `spot` je { row, col, ok } polje koje se upravo gleda. */
  const table = (input, spot, sees) => {
    const m = [label("t0", 24, 26, "ime"), label("t1", 98, 26, "šef"), label("t2", 182, 26, "adresa")];
    input.people.forEach((p, r) => [p.name, p.boss ?? "None", p.email == null ? "None" : p.email || '""'].forEach((t, c) => m.push(mark.cell(`p${r}_${c}`, [24, 98, 182][c], 36 + r * 42, [68, 78, 138][c], 34, t, { size: 13, state: spot && spot.row === r && spot.col === c ? (spot.ok ? "active" : "compare") : t === "None" ? "ghost" : "idle" }))));
    m.push(label("ask", 24, 232, "traži se šef osobe"), mark.cell("who", 24, 242, 140, 34, input.name, { size: 15, state: spot || sees ? "seen" : "active" }));
    return m;
  };
  const outBox = (input, f) => (f.done ? box("out", { x: 180, y: 236, w: 140, h: 48 }, result(input), { lines: ["odgovor"], size: 13, state: "found" }) : []);

  // ---------- 0. zadatak ----------
  const ASK = ["osoba je na spisku?", "ima šefa?", "šef je na spisku?", "ima upisanu adresu?", "adresa nije prazna?"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kome ide obaveštenje", height: 310,
    lead: "Obaveštenje o zahtevu ide šefu osobe koja ga je poslala. Do adrese vodi pet koraka, i na svakom može da se desi da nečega nema.",
    article: [
      ["Šta se tačno traži", `
        <p>Spisak ljudi, svako sa imenom, možda šefom i možda adresom. Za dato ime nađi šefa i vrati njegovu adresu. Ako se bilo gde usput ostane praznih ruku, vrati zajedničku adresu <code>info@firma</code>.</p>`],
      ["Dve vrste „nema“", `
        <p>Polje može da bude <code>None</code>, a može i <code>Some("")</code>: neko je otvorio obrazac i sačuvao ga prazan. Za tip su to dve različite vrednosti, a za slanje pošte ista stvar. Kod koji gleda samo <code>None</code> pokušaće da pošalje poruku na praznu adresu.</p>`],
      ["Šta je ovde teško", `
        <p>Nijedan korak nije težak. Težina je u tome što ih ima pet, svaki zavisi od prethodnog, a neuspeh svakog vodi na <b>isto</b> mesto. Pitanje je koliko puta će to isto mesto pisati u kodu.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ i: -1, say: `Zahtev šalje ${code(input.name)}. Od imena do adrese šefa vodi pet pitanja.` }];
      t.forEach((s, i) => f.push({ i, spot: s, say: s.ok ? [`${code(input.name)} postoji na spisku.`, `Upisan šef: ${code(s.value)}.`, `I šef postoji na spisku, pa se gleda njegov red.`, `Polje adrese nije ${code("None")}. ${s.value === 'Some("")' ? "Ali u njemu je prazan tekst." : `Piše ${code(s.value)}.`}`, `Adresa nije prazna i može da se upotrebi.`][i] : `Ovde se staje: ${why(input, i)}.` }));
      f.push({ i: t.length, all: true, say: `Pet pitanja, i svako može da dobije odgovor „ne“. Posledica je svaki put ista: ${code(COMMON)}.` });
      f.push({ i: t.length, all: true, done: true, answer: result(input), say: t.at(-1).ok ? `Ovog puta su svi odgovori „da“: ${code(result(input))}.` : `Za ovaj ulaz je odgovor ${code(COMMON)}. Dobar zapis treba tu rezervu da pomene jednom, a ne pet puta.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), m = [...table(input, f.spot, f.i >= 0), ...outBox(input, f), label("q", 352, 26, "pitanja redom")];
      ASK.forEach((q, i) => {
        const seen = i <= f.i && i < t.length;
        m.push(mark.cell(`q${i}`, 352, 36 + i * 50, 200, 38, q, { size: 13, state: f.i === i ? "active" : seen ? "seen" : "idle" }));
        if (seen) m.push(mark.cell(`a${i}`, 560, 36 + i * 50, 50, 38, t[i].ok ? "da" : "ne", { size: 14, state: t[i].ok ? "found" : "compare" }));
        if (f.all) m.push(mark.text(`r${i}`, 622, 60 + i * 50, `ne: ${COMMON}`, { size: 13 }));
      });
      return m;
    },
  };

  // ---------- 1. ugnežđeni match ----------
  const LEVEL = ["find(name)", "person.boss", "find(boss_name)", "boss.email"];
  const MATCH = ["match find(people, name) {", "Some(person) => match &person.boss {", "Some(boss_name) => match find(people, boss_name) {", "Some(boss) => match &boss.email {"];
  const NONE = ["None => COMMON, // osoba nije na spisku", "None => COMMON, // osoba nema šefa", "None => COMMON, // šef nije na spisku", "_ => COMMON, // adresa prazna ili je nema", "_ => COMMON, // adresa prazna ili je nema"];
  const nested = {
    id: "match", tab: "1. Ugnežđeni match", name: "match u match-u", file: "nested_match", title: "Svaki korak otvara nov nivo, a rezerva se prepisuje", height: 330,
    lead: "Za svaki <code>Option</code> jedan <code>match</code>. Tačno je i ništa nije zaboravljeno, ali glavni put je zakopan na četvrtom nivou, a rezerva piše četiri puta.",
    pro: "Svaka grana se vidi, i svaka može da uradi nešto svoje; ništa nije skriveno u imenu metode", con: "Četiri puta ista rezerva, četiri nivoa uvlačenja, a grane za None stoje obrnutim redom od provera",
    article: [
      ["Zašto se ovako počinje", `
        <p>Prevodilac te vodi: imaš <code>Option</code>, napiši <code>match</code>, pokrij obe grane. Za jedan korak je to najčitljiviji mogući zapis. Problem ne nastaje zato što je <code>match</code> loš, nego zato što se isti odgovor na „nema“ ponavlja na svakom nivou.</p>`],
      ["Gde se zapravo greši", `
        <p>Ime <code>COMMON</code> čuva samo vrednost. Kad rezerva dobije drugi oblik, na primer postane poziv funkcije, menja se na četiri mesta. Kad se zaboravi jedno, program se i dalje prevodi, i za taj jedan slučaj radi staro. A baš ti slučajevi se retko javljaju: osoba bez šefa, šef koji je otišao iz firme.</p>`],
      ["Obrnut redosled", `
        <p>Grana <code>None</code> za prvu proveru je poslednja u funkciji. Zato uz svaku stoji komentar šta znači: bez njega mora da se broji uvlačenje.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <p>Kad grane za „nema“ rade <b>različite</b> stvari: jedna upiše u dnevnik, druga vrati drugi tekst, treća prekine posao. Tada ponavljanja nema, i <code>match</code> govori tačno ono što se dešava.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ i: -1, hl: ["pub fn address<'a>(people: &'a [Person], name: &str) -> &'a str {"], say: `Četiri ugnežđena ${code("match")}. Svaki nivo dole ima svoju granu za „nema“, i u svakoj piše isto: ${code("COMMON")}.` }];
      t.forEach((s, i) => {
        const level = Math.min(i, 3);
        if (i < 4) f.push({ i: level, spot: s, hl: [MATCH[i]], say: s.ok ? [`Osoba je nađena, pa se ulazi nivo dublje.`, `Šef je ${code(s.value)}. Još jedan nivo.`, `Nađen je i šef. Treći nivo.`, `Adresa postoji: ${code(s.value)}. Ostaje uslov uz granu ${code("Some")}.`][i] : `Rezultat je ${code("None")}: ${why(input, i)}.` });
        if (!s.ok) f.push({ i: level, spot: s, taken: level, hl: [NONE[i]], say: i === 4 ? `Uslov ${code("!email.is_empty()")} ne prolazi, pa se pada u granu ${code("_")}. To je jedna od četiri kopije iste rezerve.` : `Izvršava se grana ${code("None")} tog nivoa. U kodu je daleko ispod svog ${code("match")}-a.` });
        else if (i === 4) f.push({ i: 3, spot: s, hit: true, hl: ["Some(email) if !email.is_empty() => email,"], say: `Uslov važi: vraća se ${code(input.people[s.row].email)}, sa četvrtog nivoa uvlačenja.` });
      });
      const last = f.at(-1);
      f.push({ ...last, spot: null, copies: true, done: true, answer: result(input), hl: ["pub const COMMON: &str = \"info@firma\";"], say: `Odgovor je tačan: ${code(result(input))}. Ali ako rezerva umesto stalne vrednosti postane poziv funkcije, menjaju se sve četiri grane.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), m = [...table(input, f.spot, f.i >= 0), ...outBox(input, f)];
      LEVEL.forEach((q, i) => {
        const x = 344 + i * 20, y = 12 + i * 34, w = 400 - i * 40, bottom = 322 - i * 34;
        m.push(mark.cell(`b${i}`, x, y, w, bottom - y, "", { state: i === f.i ? "active" : i < f.i ? "seen" : "idle" }), mark.text(`q${i}`, x + 12, y + 22, `match ${q}`, { size: 13, cls: i === f.i ? "strong" : "" }));
        if (i <= f.i) m.push(mark.text(`v${i}`, x + w - 12, y + 22, t[i].value.length > 13 ? "Some(…)" : t[i].value, { size: 13, anchor: "end" }));
        m.push(mark.cell(`n${i}`, x + 12, bottom - 29, 150, 24, `${i === 3 ? "_" : "None"} => COMMON`, { size: 12, state: f.taken === i || f.copies ? "compare" : "idle" }));
      });
      m.push(mark.cell("some", 416, 150, 256, 26, "Some(email) if … => email", { size: 12, state: f.hit ? "found" : "idle" }));
      return m;
    },
  };

  // ---------- 2. lanac ----------
  const CHAIN = ["find(name)", "and_then(boss)", "and_then(find)", "and_then(email)", "filter(nije prazna)", "unwrap_or(COMMON)"];
  const STEP = ["    find(people, name)", ".and_then(|person| person.boss.as_deref())", ".and_then(|boss_name| find(people, boss_name))", ".and_then(|boss| boss.email.as_deref())", ".filter(|email| !email.is_empty())", ".unwrap_or(COMMON)"];
  const chain = {
    id: "lanac", tab: "2. Lanac", name: "and_then, filter, unwrap_or", file: "combinators", title: "Jedna vrednost ide niz korake, a None prolazi netaknut", height: 330, best: true,
    lead: "Svaki korak kaže samo šta da se uradi kad vrednosti <b>ima</b>. Kad je nema, <code>None</code> prolazi kroz ostatak lanca, i rezerva se pominje jednom, na kraju.",
    pro: "Koraci se čitaju redom, na istom nivou; rezerva piše jednom", con: "Na kraju se ne zna koji korak je dao None, a ranije vrednosti (osoba) više nisu dostupne",
    article: [
      ["Šta radi and_then", `
        <p>Ako je <code>Some(x)</code>, pozove funkciju sa <code>x</code> i vrati <b>njen</b> <code>Option</code>. Ako je <code>None</code>, vrati <code>None</code> i funkciju ne zove. To je tačno jedan nivo ugnežđenog <code>match</code>-a, sa granom <code>None =&gt; None</code> koju više ne moraš da pišeš.</p>`],
      ["map ili and_then", `
        <p>Pitanje je samo šta vraća tvoja funkcija. Ako vraća običnu vrednost, <code>map</code>. Ako vraća <code>Option</code>, <code>and_then</code>. Sa <code>map</code> bi rezultat bio <code>Option&lt;Option&lt;T&gt;&gt;</code>: slika je u tabu Dublje.</p>`],
      ["Zašto as_deref", `
        <p><code>person</code> je pozajmljen, a <code>boss</code> je <code>Option&lt;String&gt;</code>. Metode kao <code>map</code> i <code>and_then</code> uzimaju <code>Option</code> u vlasništvo, pa <code>person.boss.map(…)</code> daje grešku E0507: <i>cannot move out of `+"`person.boss`"+` which is behind a shared reference</i>. <code>as_deref</code> pravi <code>Option&lt;&amp;str&gt;</code>, pogled na isti tekst, bez kopije.</p>`],
      ["Zašto filter", `
        <p>Prazan tekst je <code>Some("")</code>, i <code>and_then</code> bi ga mirno pustio dalje. <code>filter</code> ga pretvara u <code>None</code> kad uslov ne važi. Time dve vrste „nema“ postaju jedna, i rezerva posle toga važi za obe.</p>`],
      ["Zamke", `
        <ul><li><b><code>unwrap_or(skup_poziv())</code></b> se izvrši uvek, i kad vrednost postoji: argument se računa pre poziva. <code>COMMON</code> je stalna vrednost, pa je ovde u redu. Za sve što radi posao uzmi <code>unwrap_or_else(|| …)</code>.</li>
        <li><b>Zatvorenje sa sporednim poslom.</b> <code>map(|x| { upiši(x); x })</code> sakrije upis usred lanca. Tu je bolji <code>if let</code>.</li>
        <li><b>Predug lanac.</b> Kad koraku treba nešto od pre dva koraka, počinje nošenje parova kroz lanac. To je znak za treće rešenje.</li></ul>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ i: -1, hl: ["pub fn address<'a>(people: &'a [Person], name: &str) -> &'a str {"], say: `Pet koraka i jedna rezerva, jedno ispod drugog. Kroz njih ide jedna vrednost tipa ${code("Option")}.` }];
      let stopped = false;
      for (let i = 0; i < 5; i++) {
        const s = t[i];
        if (s) f.push({ i, spot: s, hl: [STEP[i].trim()], say: s.ok ? [`${code("find")} vraća osobu, umotanu u ${code("Some")}.`, `${code("and_then")} otvori ${code("Some")}, pogleda polje ${code("boss")} i vrati ${code(s.value)}. ${code("as_deref")} daje pogled, a ne kopiju.`, `Funkcija opet vraća ${code("Option")}, a ${code("and_then")} ne pravi drugi sloj: rezultat je ${code(s.value)}.`, `Adresa: ${code(s.value)}. ${s.value === 'Some("")' ? `Za ${code("and_then")} je i prazan tekst vrednost.` : ""}`, `Uslov važi, pa ${code("filter")} propušta vrednost neizmenjenu.`][i] : i === 4 ? `Uslov ne važi, pa ${code("filter")} pretvara ${code('Some("")')} u ${code("None")}.` : `${why(input, i)[0].toUpperCase()}${why(input, i).slice(1)}, pa korak daje ${code("None")}.` });
        else if (!stopped) { stopped = true; f.push({ i: 4, skip: true, hl: STEP.slice(i, 5).map((x) => x.trim()), say: `Ostali koraci dobijaju ${code("None")} i vraćaju ga dalje. Njihova zatvorenja se i ne pozivaju.` }); }
      }
      const ok = t.at(-1).ok;
      f.push({ i: 5, done: true, answer: result(input), hl: [".unwrap_or(COMMON)"], say: ok ? `${code("unwrap_or")} zatekne ${code("Some")} i izvadi ${code(result(input))}. Rezerva nije zatrebala.` : `${code("unwrap_or")} zatekne ${code("None")} i daje ${code(COMMON)}. Gde god da se stalo, rezerva je napisana samo ovde.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), m = [...table(input, f.spot, f.i >= 0), ...outBox(input, f), label("c", 344, 26, "korak"), label("d", 566, 26, "rezultat")];
      CHAIN.forEach((q, i) => {
        const y = 36 + i * 47, s = t[i], skipped = i < 5 && !s;
        m.push(mark.cell(`c${i}`, 344, y, 190, 36, q, { size: 13, state: i > f.i ? "idle" : skipped ? "ghost" : i === f.i && !f.skip ? "active" : "seen" }));
        if (i <= f.i) {
          m.push(mark.link(`l${i}`, 536, y + 18, 563, y + 18, { arrow: true, state: skipped ? "ghost" : "active" }));
          m.push(mark.cell(`d${i}`, 566, y, 170, 36, i === 5 ? result(input) : s?.value ?? "None", { size: 12, state: i === 5 ? "found" : skipped ? "ghost" : s.ok ? "seen" : "compare" }));
        }
      });
      return m;
    },
  };

  // ---------- 3. upitnik ----------
  const LINES = ["person", "boss_name", "boss", "email"];
  const QLINE = ["let person = find(people, name)?;", "let boss_name = person.boss.as_deref()?;", "let boss = find(people, boss_name)?;", "let email = boss.email.as_deref()?;", "if email.is_empty() {"];
  const question = {
    id: "upitnik", tab: "3. Upitnik nad Option", name: "Pomoćna funkcija i ?", file: "question", title: "Svaki korak dobije ime, a None napušta funkciju", height: 330,
    lead: "Upitnik radi i nad <code>Option</code>: iz <code>Some</code> izvadi vrednost, a kod <code>None</code> odmah vrati <code>None</code> iz funkcije. Zato lanac može da se razdvoji u obične redove.",
    pro: "Sve ranije vrednosti ostaju dostupne po imenu; između koraka može da stoji bilo kakav kod", con: "Traži posebnu funkciju koja vraća Option, jer rezerva ne može da stoji u istoj",
    article: [
      ["Zašto dve funkcije", `
        <p><code>?</code> izlazi iz <b>cele</b> funkcije sa <code>None</code>. Zato <code>personal</code> vraća <code>Option&lt;&amp;str&gt;</code>, a <code>address</code> na to doda rezervu. Podela je i smislena: jedna funkcija traži, druga odlučuje šta kad nema. Za <code>?</code> nad <code>Result</code> vidi <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
      ["Šta je dobijeno prema lancu", `
        <p>Imena. U trenutku kad se gleda adresa, <code>person</code> i <code>boss</code> su i dalje tu. Uslov kao „šef mora da bude iz istog odeljenja kao osoba“ je jedan <code>if</code>. U lancu bi osoba morala da se nosi kroz dva koraka u paru.</p>`],
      ["Šta je izgubljeno", `
        <p>Jedna funkcija više, sa imenom koje treba smisliti. Za pet koraka od kojih svaki koristi samo prethodni, imena <code>person</code>, <code>boss_name</code> i <code>boss</code> ne kažu ništa što lanac ne kaže.</p>`],
      ["Mešanje", `
        <p>Nije ili jedno ili drugo. Poslednja dva koraka mogu da budu i <code>boss.email.as_deref().filter(|email| !email.is_empty())</code>. Ovde su razdvojena da se vidi da između upitnika može da stoji običan kod.</p>`],
    ],
    frames(input) {
      const t = trace(input), f = [{ i: -1, hl: ["personal(people, name).unwrap_or(COMMON)"], say: `${code("address")} zove ${code("personal")}, koja vraća ${code("Option")}. Rezerva čeka spolja.` }];
      t.forEach((s, i) => {
        f.push({ i, spot: s, hl: [QLINE[i]], say: s.ok ? [`${code("find")} daje ${code(s.value)}, a upitnik izvadi osobu i da joj ime ${code("person")}.`, `${code("boss_name")} je sada običan ${code("&str")}, bez omotača.`, `${code("boss")} je nađen. I ${code("person")} je i dalje dostupan.`, `${code("email")} je izvađen${s.value === 'Some("")' ? ", ali je prazan. To upitnik ne proverava." : `: ${code(input.people[s.row].email)}.`}`, `Nije prazna, pa ${code("personal")} vraća ${code(s.value)}.`][i] : i === 4 ? `Uslov nije ${code("Option")}, pa stoji običan ${code("if")}: prazan tekst, i vraća se ${code("None")}.` : `${why(input, i)[0].toUpperCase()}${why(input, i).slice(1)}. Upitnik odmah napušta ${code("personal")} sa ${code("None")}; redovi ispod se ne izvršavaju.` });
      });
      f.push({ i: t.length - 1, end: true, done: true, answer: result(input), hl: ["personal(people, name).unwrap_or(COMMON)"], say: t.at(-1).ok ? `Nazad u ${code("address")}: stigao je ${code("Some")}, pa je odgovor ${code(result(input))}.` : `Nazad u ${code("address")}: stigao je ${code("None")}, pa ${code("unwrap_or")} daje ${code(COMMON)}.` });
      return f;
    },
    draw(f, input) {
      const t = trace(input), m = [...table(input, f.spot, f.i >= 0), ...outBox(input, f), label("c", 352, 26, "personal()")];
      const fail = f.i >= 0 && !t[f.i].ok;
      for (let i = 0; i < 5; i++) {
        const y = 36 + i * 44, s = t[i], on = i <= f.i, name = i < 4 ? LINES[i] : "adresa prazna?";
        m.push(mark.cell(`c${i}`, 352, y, 250, 34, on && s.ok && i < 4 ? `${name} = ${s.value.slice(5, -1)}` : i < 4 ? `${name} = …?` : name, { size: 13, state: on ? (s.ok ? (i === f.i ? "active" : "seen") : "compare") : "idle" }));
      }
      m.push(mark.cell("none", 670, 36, 70, 210, "None", { size: 14, state: fail ? "compare" : "ghost" }));
      if (fail) m.push(mark.link("exit", 605, 53 + f.i * 44, 667, 53 + f.i * 44, { arrow: true, state: "compare" }));
      m.push(...box("addr", { x: 352, y: 266, w: 388, h: 48 }, "address()", { lines: [f.end ? `unwrap_or: ${result(input)}` : "čeka Option"], size: 14, state: f.end ? "found" : "idle" }));
      return m;
    },
  };

  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: lanac",
    verdict: () => `<p>Svaki korak koristi samo ono što mu je prethodni dao, a svaki neuspeh vodi na isto mesto. Za taj oblik je lanac tačno onoliko dug koliko ima koraka, i rezerva piše jednom umesto četiri puta.</p>
      <ul><li><b>Gde izabrano gubi od upitnika:</b> čim koraku treba vrednost od ranije, ili između koraka treba običan kod. Tada uzmi treće rešenje, i ne krpi lanac parovima.</li>
      <li><b>Gde gubi od običnog match-a:</b> kad obe grane rade nešto. Primer je ispod.</li>
      <li><b>Gde gube oba:</b> kad pozivalac treba da sazna <i>zašto</i> nema adrese. <code>None</code> to ne ume da kaže; treba <code>ok_or_else</code> i <code>Result</code>.</li>
      <li><b>Brzina nije merena.</b> Sva tri rešenja rade iste dve pretrage spiska i ista grananja.</li></ul>`,
    article: [
      ["Kada je običan match čitljiviji", `
        <p>Lanac je za vrednost koja se menja. Kad se u obe grane nešto <b>radi</b>, <code>match</code> je kraći i jasniji:</p>
        <pre><code>// Teže: prvo zatvorenje je za None, iako se čita kao „ako ima“.
order.discount.map_or_else(|| print_full(&amp;order), |d| print_cut(&amp;order, d));

// Lakše: dve grane, obe imenovane.
match order.discount {
    Some(d) =&gt; print_cut(&amp;order, d),
    None =&gt; print_full(&amp;order),
}</code></pre>
        <p>Kod <code>map_or</code> i <code>map_or_else</code> je prvi argument slučaj <code>None</code>, obrnuto od imena. Za jednostavne vrednosti to prođe, a za dva posla čitalac mora da stane i razmisli.</p>
        <p>Isto važi kad u zatvorenju treba <code>return</code>, <code>break</code> ili <code>.await</code> spoljne funkcije: iz zatvorenja se ne može.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>match</th><th>lanac</th><th>upitnik</th></tr></thead><tbody>
        <tr><td>druga rezerva</td><td>četiri grane, ako se ne menja sama <code>COMMON</code></td><td>jedan red</td><td>jedan red</td></tr>
        <tr><td>adresa mora da sadrži <code>@</code></td><td>uslov uz granu</td><td>još jedan <code>filter</code></td><td>još jedan <code>if</code></td></tr>
        <tr><td>šef iz istog odeljenja kao osoba</td><td>osoba je dostupna</td><td>osoba mora da se nosi</td><td>osoba je dostupna</td></tr>
        <tr><td>upiši u dnevnik kad šef nije na spisku</td><td>u svoju granu</td><td>nema prirodno mesto</td><td><code>let else</code> umesto <code>?</code></td></tr>
        <tr><td>reci zašto nema adrese</td><td>različit tekst u svakoj grani</td><td><code>ok_or</code> na svakom koraku</td><td><code>ok_or(…)?</code> na svakom koraku</td></tr></tbody></table>`],
      ["Dva puta do iste odluke", `
        <p>Pitaj se: <b>da li „nema“ svuda znači isto?</b> Ako da, lanac ili upitnik. Ako ne, <code>match</code>, ili <a href="../let_else/index.html"><code>let else</code></a> kad „nema“ prekida posao. Zatim: <b>da li korak gleda samo prethodni?</b> Ako da, lanac. Ako ne, upitnik.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>if let</code> sa više uslova</b>, <code>if let Some(a) = … &amp;&amp; let Some(b) = …</code>. Radi od izdanja 2024, i spušta četiri nivoa na jedan. Rešenja na ovoj stranici se prevode i u izdanju 2021.</li>
        <li><b><code>is_some</code> pa <code>unwrap</code>.</b> Provera i vađenje razdvojeni; prevodilac ne zna da su povezani, pa pad postaje moguć čim se jedan od ta dva reda promeni.</li>
        <li><b>Kombinatori nad <code>Result</code>.</b> Isti nazivi (<code>map</code>, <code>and_then</code>, <code>unwrap_or_else</code>), uz <code>map_err</code> za drugu granu.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const layers = {
    label: "map pravi drugi sloj, and_then ga ne pravi", height: 280,
    frames: () => [
      { t: "80", s: 0, say: "Tekst <code>\"80\"</code> možda postoji, a možda i nije broj. Funkcija <code>port</code> zato i sama vraća <code>Option</code>." },
      { t: "80", s: 1, say: "<code>map</code> rezultat funkcije uvek umota u <code>Some</code>. Pošto je i rezultat <code>Some</code>, nastaju dva sloja: <code>Some(Some(80))</code>." },
      { t: "80", s: 2, say: "<code>and_then</code> vrati baš ono što je funkcija vratila: <code>Some(80)</code>." },
      { t: "8O", s: 1, say: "Slovo O umesto nule. Funkcija daje <code>None</code>, a <code>map</code> ga umota: <code>Some(None)</code>. <code>is_some()</code> nad tim kaže <code>true</code>, iako broja nema." },
      { t: "8O", s: 2, say: "<code>and_then</code> daje <code>None</code>. Zbog toga lanac od više nesigurnih koraka ide preko <code>and_then</code>. Ako su dva sloja već nastala, spaja ih <code>flatten()</code>." },
    ],
    draw(f) {
      const good = f.t === "80", inner = good ? "Some(80)" : "None", A = { x: 24, y: 106, w: 150, h: 56 };
      const m = [...box("a", A, `Some("${f.t}")`, { lines: ["ulaz"], size: 14, state: f.s === 0 ? "active" : "seen" }), label("lm", 330, 26, "map(port)"), label("la", 330, 172, "and_then(port)")];
      const M = { x: 330, y: 36, w: 330, h: 92 }, N = { x: 330, y: 182, w: 330, h: 60 };
      if (f.s >= 1) m.push(mark.cell("mo", M.x, M.y, M.w, M.h, "", { state: f.s === 1 ? "compare" : "seen" }), mark.text("mt", M.x + 12, M.y + 24, "Some", { size: 14, cls: "strong" }), mark.cell("mi", M.x + 90, M.y + 34, 200, 44, inner, { size: 15, state: good ? "seen" : "ghost" }), ...wire("wm", A, M, { state: f.s === 1 ? "active" : "idle" }));
      if (f.s >= 2) m.push(mark.cell("no", N.x, N.y, N.w, N.h, inner, { size: 16, state: good ? "found" : "compare" }), ...wire("wn", A, N, { state: "active" }));
      return m;
    },
  };
  const lazy = {
    label: "Kada se rezerva računa", height: 250,
    frames: () => [
      { a: "Some(4).unwrap_or(skupo())", calls: 1, r: "…", say: "Argument se računa <b>pre</b> poziva. <code>skupo()</code> radi svoj posao, iako vrednost već postoji.", on: "f" },
      { a: "Some(4).unwrap_or(skupo())", calls: 1, r: "4", waste: true, say: "Tek sada <code>unwrap_or</code> vidi <code>Some(4)</code>. Vraća 4, a rezultat funkcije baca. Ako je <code>skupo()</code> usput nešto upisalo, to ostaje upisano." },
      { a: "Some(4).unwrap_or_else(skupo)", calls: 0, r: "4", say: "<code>unwrap_or_else</code> dobije funkciju, a ne rezultat. Vrednost postoji, pa se funkcija ne zove." },
      { a: "None.unwrap_or_else(skupo)", calls: 1, r: "9", say: "Vrednosti nema, i tek tada se posao obavi. Isti par su <code>ok_or</code> i <code>ok_or_else</code>, <code>map_or</code> i <code>map_or_else</code>, <code>or</code> i <code>or_else</code>.", on: "f" },
    ],
    draw(f) {
      return [
        mark.cell("a", 24, 24, 380, 48, f.a, { size: 15, state: "active" }),
        ...box("f", { x: 24, y: 130, w: 200, h: 64 }, "skupo()", { lines: [`pozvano puta: ${f.calls}`], size: 15, state: f.waste ? "compare" : f.on ? "active" : "ghost" }),
        ...box("r", { x: 520, y: 130, w: 200, h: 64 }, f.r, { lines: ["rezultat"], size: 18, state: f.r === "…" ? "idle" : "found" }),
        ...(f.waste ? [mark.text("w", 24, 224, "dobijeno 9, i bačeno", { size: 14, cls: "strong" })] : []),
        ...(f.r === "9" ? wire("u", { x: 24, y: 130, w: 200, h: 64 }, { x: 520, y: 130, w: 200, h: 64 }, { state: "active", label: "9" }) : []),
      ];
    },
  };
  const ROWS = [
    ["map(|x| x * 2)", "Some(8)", "None", "<code>map</code>: vrednost u drugu vrednost. <code>None</code> ostaje <code>None</code>."],
    ["and_then(half)", "Some(2)", "None", "<code>and_then</code>: sledeći korak i sam može da ne uspe. <code>half(4)</code> je <code>Some(2)</code>, a za neparan broj bi bilo <code>None</code>."],
    ["filter(|x| *x > 5)", "None", "None", "<code>filter</code>: zadrži samo ako uslov važi. Četiri nije veće od pet, pa vrednosti više nema."],
    ["zip(Some('a'))", "Some((4, 'a'))", "None", "<code>zip</code>: obe ili nijedna. Zgodno kad trebaju dva polja odjednom, na primer širina i visina."],
    ["ok_or_else(|| \"nema\")", "Ok(4)", "Err(\"nema\")", "<code>ok_or_else</code>: prelaz u <code>Result</code>, sa razlogom koji se pravi samo kad zatreba. Posle njega može <code>?</code>."],
    ["unwrap_or_default()", "4", "0", "<code>unwrap_or_default</code>: podrazumevana vrednost tipa. Za broj je to nula, za <code>String</code> prazan tekst. Pazi da nula zaista znači „nema“."],
  ];
  const catalog = {
    label: "Isti alat nad Some(4) i nad None", height: 330,
    frames: () => ROWS.map(([, , , say], i) => ({ i, say })),
    draw(f) {
      const m = [label("h0", 24, 26, "metoda"), label("h1", 330, 26, "nad Some(4)"), label("h2", 550, 26, "nad None")];
      ROWS.slice(0, f.i + 1).forEach((r, i) => [0, 1, 2].forEach((c) => m.push(mark.cell(`r${i}${c}`, [24, 330, 550][c], 38 + i * 47, [296, 210, 186][c], 38, r[c], { size: 14, state: i === f.i ? (c ? "found" : "active") : "seen" }))));
      return m;
    },
  };

  LC.start({
    title: "Option combinators instead of nested match", group: "Enums and matching", home: "rust_patterns/index.html", strict: true,
    summary: "Koraci od kojih svaki može da ne nađe ništa ređaju se u lanac, pa se rezerva piše jednom, a ne u svakoj grani.",
    input: {
      fields: [{ id: "people", label: "ljudi (ime šef adresa)", size: 44 }, { id: "name", label: "ime", size: 8 }],
      presets: [
        { label: "Prazna adresa", values: { people: 'ana iva ana@firma, iva mira "", mira - mira@firma, vuk petar -', name: "ana" } },
        { label: "Sve postoji", values: { people: 'ana iva ana@firma, iva mira "", mira - mira@firma, vuk petar -', name: "iva" } },
        { label: "Nema šefa", values: { people: 'ana iva ana@firma, iva mira "", mira - mira@firma, vuk petar -', name: "mira" } },
        { label: "Šef nije na spisku", values: { people: 'ana iva ana@firma, iva mira "", mira - mira@firma, vuk petar -', name: "vuk" } },
        { label: "Adresa nije upisana", values: { people: "ana vuk ana@firma, vuk - -", name: "ana" } },
        { label: "Nepoznata osoba", values: { people: "ana iva ana@firma, iva - iva@firma", name: "zoran" } },
      ],
      parse({ people, name }) {
        const list = people.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([a-z]{1,5}) ([a-z]{1,5}|-) ([a-z0-9@.]{1,12}|-|"")$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši ime, šefa i adresu. Crtica znači da podatka nema, a "" praznu adresu. Ime do 5 malih slova, adresa do 12 znakova.`);
          return { name: hit[1], boss: hit[2] === "-" ? null : hit[2], email: hit[3] === "-" ? null : hit[3] === '""' ? "" : hit[3] };
        });
        if (!list.length || list.length > 4) throw new Error("Za prikaz treba od 1 do 4 osobe.");
        if (!/^[a-z]{1,5}$/.test(name.trim())) throw new Error("Ime ima od 1 do 5 malih slova.");
        return { people: list, name: name.trim() };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], names = ["ana", "iva", "mira", "vuk"].slice(0, 1 + Math.floor(rnd() * 4));
        return { people: names.map((name) => ({ name, boss: pick([null, "ana", "iva", "mira", "vuk", "petar"]), email: pick([null, "", `${name}@firma`, "x@y"]) })), name: pick(["ana", "iva", "mira", "vuk", "zoran"]) };
      },
      valid({ people, name }, answer) {
        const boss = people.find((p) => p.name === name)?.boss;
        return answer === (people.find((p) => p.name === boss)?.email || "info@firma");
      },
    },
    scenes: [task, nested, chain, question],
    compare,
    deep: {
      title: "Option combinators instead of nested match, dublje",
      figures: { "Struktura": layers, "Rešenje": lazy, "Kako se primenjuje": catalog },
      article: [
        ["Problem", `
          <p>Podatak do kog se dolazi u nekoliko koraka, od kojih svaki može da ostane praznih ruku. Tip <code>Option</code> tera da se svaki takav slučaj obradi, što je dobro. Ali ako se obrađuje ručno na svakom koraku, isti odgovor na „nema“ se prepisuje, a ono zbog čega funkcija postoji završi na dnu stepenica.</p>`],
        ["Rešenje", `
          <p>Metode nad <code>Option</code> već sadrže granu za <code>None</code>. Ostaje da se napiše samo grana za <code>Some</code>, a odluka šta kad vrednosti nema ide jednom, na kraj.</p>
          <p>Važno je kada se rezerva računa. Slika poredi dva para istih reči, gde razliku pravi samo to da li se predaje <b>rezultat</b> ili <b>funkcija</b>.</p>`],
        ["Analogija", `
          <p>Pokretna traka u fabrici. Radnik na svakom mestu obrađuje komad koji naiđe, a kad naiđe prazna tacna, pusti je dalje. Niko ne mora da ima plan za praznu tacnu. Tek na kraju trake neko pogleda: ako je prazna, uzme komad iz rezerve.</p>`],
        ["Struktura", `
          <p>Skoro svaka od ovih metoda je jedan <code>match</code> sa unapred napisanom granom <code>None</code>. Biraju se po tome šta funkcija vraća:</p>
          <ul><li>običnu vrednost: <code>map</code>;</li><li><code>Option</code>: <code>and_then</code>;</li><li><code>bool</code>: <code>filter</code>, a kad treba samo odgovor, <a href="../../concepts/is-some-and-i-is-none-or.html"><code>is_some_and</code></a>;</li>
          <li>izlaz iz <code>Option</code>: <code>unwrap_or</code>, <code>unwrap_or_else</code>, <code>unwrap_or_default</code>, <code>ok_or_else</code>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>„Nema“ na svakom koraku znači isto.</li><li>Svaki korak je kratak izraz, bez sporednog posla.</li><li>Korak koristi samo ono što je dobio od prethodnog.</li></ul>
          <p>Ne primenjuje se kad obe grane rade nešto, niti kad treba zapamtiti gde se stalo.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>match</code> čija je grana <code>None =&gt; None</code>. To je <code>map</code> ili <code>and_then</code>.</li>
          <li>Ako je polje u pozajmljenoj strukturi, počni sa <code>as_deref()</code> za <code>Option&lt;String&gt;</code> i <code>Option&lt;Box&lt;T&gt;&gt;</code>, a <code>as_ref()</code> za ostalo.</li>
          <li>Uslov nad vrednošću izdvoj u <code>filter</code>.</li>
          <li>Rezervu stavi na kraj. Ako nije stalna vrednost, neka bude <code>unwrap_or_else</code>.</li>
          <li>Pročitaj lanac naglas. Ako u nekom zatvorenju ima više od jednog reda, izdvoj ga u funkciju, ili pređi na <code>?</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> rezerva je napisana jednom, pa ne može da se promeni samo na tri od četiri mesta.</li>
          <li><b>Za:</b> koraci stoje istim redom kojim se izvršavaju.</li>
          <li><b>Protiv:</b> <code>None</code> na kraju ne kaže koji korak je stao; u traženju greške lanac mora da se rastavi.</li>
          <li><b>Protiv:</b> metoda ima mnogo, i onaj ko ih ne zna mora da stane kod svake. <code>match</code> zna svako.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: isti upitnik nad <code>Result</code>, kad treba i razlog.</li>
          <li><a href="../let_else/index.html"><b>Let-else and guard clauses</b></a>: kad „nema“ znači kraj funkcije, sa različitim odgovorom za svaku proveru.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: gde je <code>match</code> prava stvar, za <code>enum</code> sa više od dva slučaja.</li>
          <li><a href="../take_replace/index.html"><b>Take and replace instead of clone</b></a>: kad vrednost iz <code>Option</code> treba izvaditi iz strukture.</li>
          <li><a href="../iterators/index.html"><b>Iterators instead of index loop</b></a>: isti nazivi, <code>map</code> i <code>filter</code>, nad mnogo vrednosti.</li><li><a href="../total_order/index.html"><b>Total order for floats</b></a>: šta sa <code>partial_cmp</code>, koji za NaN vraća <code>None</code>.</li><li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: <code>zip</code> nad dva polja: pravilo se pita samo kad su oba pročitana.</li><li><a href="../lazy_side_effects/index.html"><b>No side effects in map</b></a>: isto pravilo za <code>map</code> nad iteratorom, gde se izmena može i preskočiti.</li><li><a href="../closure_bounds/index.html"><b>Least demanding closure bound</b></a>: zašto <code>unwrap_or_else</code> traži <code>FnOnce</code>, a <code>retain</code> <code>FnMut</code>.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/option/index.html#method-overview" target="_blank" rel="noopener">Pregled metoda nad Option</a>, <a href="https://doc.rust-lang.org/std/option/enum.Option.html#method.and_then" target="_blank" rel="noopener">and_then</a> i <a href="https://doc.rust-lang.org/std/option/enum.Option.html#method.as_deref" target="_blank" rel="noopener">as_deref</a>.</p>`],
      ],
    },
  });
})();
