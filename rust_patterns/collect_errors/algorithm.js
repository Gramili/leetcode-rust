// Collect all errors: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const FIELDS = ["ime", "gostiju", "dolazak", "odlazak"], LIMITS = [null, [1, 6], [1, 30], [2, 31]], H = 372;
  const RULE = "mora posle dolaska";
  /** Isto što i full_name i number: vrednost, ili tekst poruke. */
  const look = (i, t) => {
    if (!i) return t ? { ok: true, v: t } : { ok: false, text: "obavezno" };
    if (!/^\+?\d+$/.test(t)) return { ok: false, text: "samo cifre" };
    const n = Number(t), [lo, hi] = LIMITS[i];
    return n >= lo && n <= hi ? { ok: true, v: n } : { ok: false, text: "van granica" };
  };
  const shown = (t) => (t === "" ? "(prazno)" : t);
  const why = (i, t) => (t === "" ? "polje je prazno" : !i ? "" : !/^\+?\d+$/.test(t) ? (/^\d*O\d*$/i.test(t) ? `u ${code(t)} je umesto nule otkucano slovo O` : `${code(t)} nije zapisano samo ciframa`) : `${code(t)} nije između ${LIMITS[i][0]} i ${LIMITS[i][1]}`);
  /** Stvarni problemi: četiri polja, i pravilo o dva dana kad su oba pročitana. */
  const problems = (texts) => {
    const r = texts.map((t, i) => look(i, t)), list = r.flatMap((x, i) => (x.ok ? [] : [{ i, text: x.text }]));
    if (r[2].ok && r[3].ok && r[3].v <= r[2].v) list.push({ i: 3, text: RULE, rule: true });
    return { r, list };
  };
  const line = (p) => `${FIELDS[p.i]}: ${p.text}`;
  const booked = (texts) => { const v = texts.map((t, i) => look(i, t).v); return `rezervacija: ${v[0]}, ${v[1]}, ${v[2]}-${v[3]}`; };
  const report = (list) => `poruke: ${list.map((p) => FIELDS[p.i]).join(", ")}`;

  const rowY = (i) => 42 + i * 44;
  /** Levo obrazac, u sredini šta je od svakog polja ostalo, desno poruke; ispod pravilo o dva dana i ishod. */
  const board = (f) => {
    const m = [label("h0", 16, 28, "obrazac"), label("h1", 246, 28, f.mid ?? "pročitano"), label("h2", 430, 28, f.right ?? "poruke")];
    f.texts.forEach((t, i) => {
      const r = f.res[i], on = f.k === i;
      m.push(mark.text(`n${i}`, 16, rowY(i) + 22, FIELDS[i], { size: 13 }), mark.cell(`t${i}`, 90, rowY(i), 116, 34, shown(t), { size: 14, state: on ? "active" : f.fixed === i ? "found" : r ? "seen" : "idle" }));
      if (r) m.push(mark.cell(`r${i}`, 246, rowY(i), 150, 34, r.t, { size: 13, state: r.st }), mark.link(`w${i}`, 209, rowY(i) + 17, 242, rowY(i) + 17, { arrow: true, state: on ? "active" : "idle" }));
    });
    m.push(...box("rule", { x: 16, y: 226, w: 380, h: 56 }, "odlazak posle dolaska?", { size: 14, lines: [f.rule?.t ?? "čeka oba dana"], state: f.rule?.st ?? "ghost" }));
    f.msgs.forEach((p, i) => m.push(mark.cell(`m${i}`, 430, rowY(i), 314, 34, p.t, { size: 13, state: p.st ?? "compare" })));
    if (f.out) m.push(...box("out", { x: 16, y: 304, w: 728, h: 58 }, f.out[0], { size: 15, lines: [f.out[1]], state: f.out[2] }));
    return m;
  };
  const ruleOf = (r) => (r[2].ok && r[3].ok ? (r[3].v > r[2].v ? { t: `${r[3].v} je posle ${r[2].v}`, st: "found" } : { t: `${r[3].v} nije posle ${r[2].v}`, st: "compare" }) : null);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Obrazac sa više grešaka odjednom", height: H,
    lead: "Gost popunjava rezervaciju: ime, broj gostiju, dan dolaska i dan odlaska u istom mesecu. Sve stiže kao tekst. Treba mu vratiti ispravnu rezervaciju, ili poruku uz svako polje koje mora da ispravi.",
    article: [
      ["Šta se tačno traži", `
        <p>Ime ne sme da bude prazno. Gostiju je od 1 do 6, dolazak je od 1 do 30, odlazak od 2 do 31. Uz to važi i jedno pravilo o <b>dva</b> polja: odlazak mora da bude posle dolaska. Poruka se ispisuje uz polje, pa svaki problem nosi i njegov naziv.</p>`],
      ["Po čemu se ovo razlikuje od spiska redova", `
        <p>Na strani <a href="../collect_result/index.html">Collect into Result</a> su greške sakupljane iz fajla: mnogo redova, svi istog oblika, i dva spiska su dovoljna. Ovde su četiri polja različitih tipova, i na kraju ne nastaje spisak, nego <b>jedna struktura</b>. Zato se javlja pitanje kojeg tamo nema: šta da stoji na mestu polja koje nije pročitano, dok se čitaju ostala?</p>`],
      ["Pravilo o dva polja", `
        <p>Pravilo o danima ima smisla samo ako su oba dana pročitana. Kad jedan nije, odgovor nije ni „važi“ ni „ne važi“, nego „ne zna se“. Ko to treće stanje ne zapiše u kodu, dobiće pogrešnu poruku ili nijednu.</p>`],
    ],
    frames({ texts }) {
      const { r, list } = problems(texts), f = [{ texts, res: [], msgs: [], say: `Obrazac je poslat. Polja su četiri, i svako ima svoje pravilo.` }], res = [], msgs = [];
      r.forEach((x, i) => {
        res[i] = x.ok ? { t: "u redu", st: "seen" } : { t: "nije", st: "compare" };
        if (!x.ok) msgs.push({ t: line({ i, text: x.text }) });
        f.push({ texts, k: i, res: [...res], msgs: [...msgs], say: x.ok ? `${FIELDS[i]}: ${code(x.v)} je u redu.` : `${FIELDS[i]}: ${why(i, texts[i])}.${msgs.length === 1 ? " Gost to može da ispravi samo ako mu se kaže, pa poruka ide desno." : " I to ide među poruke."}` });
      });
      const rule = ruleOf(r);
      if (rule?.st === "compare") msgs.push({ t: line({ i: 3, text: RULE }) });
      const answer = `problema: ${list.length}`;
      f.push({ texts, res, msgs, rule: rule ?? { t: "ne zna se: jedan dan nije pročitan", st: "active" }, answer, right: "poruke koje gost treba da dobije", out: [answer, list.length ? "sve u jednom odgovoru" : "rezervacija se prihvata", list.length ? "compare" : "found"],
        say: rule ? `Oba dana su pročitana, pa se pravilo o njima može pitati: ${rule.st === "found" ? "važi" : "ne važi, i to je problem uz odlazak"}. ${list.length ? "Desno je sve što gost treba da sazna." : "Obrazac je ispravan."}` : `Pravilo o dva dana se ovde <b>ne može ni pitati</b>, jer jedan od njih nije pročitan. Desno je sve što gost treba da sazna, i ništa više od toga.` });
      return f;
    },
    draw: board,
  };

  // ---------- 1. prvi problem ----------
  const CALL = ["full_name(&form.name)?", 'number("gostiju", &form.guests, 1, 6)?', 'number("dolazak", &form.arrival, 1, 30)?', 'number("odlazak", &form.departure, 2, 31)?'];
  const first = {
    id: "prvi", tab: "1. Prvi problem", name: "Upitnik na svakom polju", file: "first_problem", title: "Jedna poruka po slanju", height: H,
    lead: "Svako polje se pročita i odmah prođe kroz upitnik. Rezervacija koja izađe je sigurno ispravna. Gost sa više grešaka saznaje za njih jednu po jednu.",
    pro: "Najkraće, i ispod svakog upitnika je vrednost koja sigurno postoji", con: "Onoliko odbijenih slanja koliko ima problema",
    article: [
      ["Zašto ovako počinje svaki obrazac", `
        <p>Upitnik je prirodan način da se od <code>Result</code> dođe do vrednosti. Ispod njega je <code>name</code> običan <code>String</code>, a <code>arrival</code> običan <code>u32</code>, pa se pravilo o dva dana piše kao i svako drugo poređenje. Struktura na kraju se sklapa bez ijedne provere.</p>`],
      ["Gde pukne", `
        <p>Upitnik znači „izađi odmah“, a to je izlaz iz <b>cele</b> funkcije. Polja ispod se tada i ne pogledaju. Funkcija nije pogrešna: ona tačno odgovara na pitanje „da li je obrazac ispravan“. Gost je pitao nešto drugo: „šta sve treba da ispravim“.</p>
        <p>Test <code>one_send_per_mistake</code> ispravlja početni primer po porukama koje stižu: tri problema, četiri slanja.</p>`],
      ["Kada je ovo sasvim dovoljno", `
        <p>Kad obrazac ne popunjava čovek. Zahtev koji šalje drugi program ili je ispravan ili ima grešku u kodu, i prva poruka je dovoljna onome ko taj kod ispravlja. Isto važi i kad sledeća provera košta, na primer upit u bazu: tada nema svrhe raditi je za obrazac koji je već odbijen.</p>`],
    ],
    frames(input) {
      let texts = [...input.texts], sends = 0, fixed; const msgs = [];
      const f = [{ texts, res: [], msgs: [], mid: "vrednost", right: "poruke, po slanjima", hl: ["pub fn read(form: &Form) -> Result<Booking, Problem> {"], say: `U ${code("Err")} staje tačno jedan ${code("Problem")}. Potpis već kaže da će ostali morati da čekaju.` }];
      for (;;) {
        const { r, list } = problems(texts), p = list[0]; sends++;
        const stop = p ? (p.rule ? 4 : p.i) : 4;
        const res = r.map((x, i) => (i < stop ? { t: String(x.v), st: "seen" } : i === stop ? { t: "Err", st: "compare" } : { t: "nije pogledano", st: "ghost" }));
        const base = { texts, res, mid: "vrednost", right: "poruke, po slanjima", fixed };
        if (!p) {
          f.push({ ...base, msgs: [...msgs], hl: [CALL[3]], say: `${sends}. slanje: sva četiri upitnika su propustila vrednost.` });
          const answer = `slanja: ${sends}`;
          f.push({ ...base, msgs: [...msgs], rule: ruleOf(r), answer, hl: ["    Ok(Booking {"], out: [answer, sends > 1 ? `odbijeno: ${sends - 1}, svaki put zbog jednog problema` : "prihvaćeno iz prve", sends > 1 ? "compare" : "found"], say: sends > 1 ? `Rezervacija je prošla. Odbijenih slanja pre toga: ${code(sends - 1)}. Sve se to moglo reći već posle prvog, da funkcija nije stala na prvom upitniku.` : `Nema problema, pa nema ni razlike: ispravan obrazac prolazi iz prve.` });
          return f;
        }
        msgs.push({ t: `${sends}. ${line(p)}` });
        f.push({ ...base, k: p.rule ? undefined : p.i, msgs: msgs.map((x, i) => ({ ...x, st: i === msgs.length - 1 ? "compare" : "seen" })), rule: p.rule ? ruleOf(r) : undefined, hl: [p.rule ? 'return Err(problem("odlazak", "mora posle dolaska"));' : CALL[p.i]],
          say: `${sends}. slanje: ${p.rule ? "polja su pročitana, ali odlazak nije posle dolaska" : why(p.i, texts[p.i])}. Funkcija izlazi sa porukom ${code(line(p))}. ${stop < 3 ? `Polja koja niko nije pogledao: ${code(3 - stop)}.` : "Gost ispravlja i šalje ponovo."}` });
        texts = [...texts]; fixed = p.i;
        texts[p.i] = ["Ana", "2", "1", ""][p.i] || String(r[2].v + 1);
      }
    },
    draw: board,
  };

  // ---------- 2. i 3. ----------
  /** Zajednički tok: polja redom, svako ostavi vrednost ili problem; `miss` je ono što ostane umesto vrednosti. */
  const gather = (texts, side) => {
    const { r } = problems(texts), res = [], msgs = [], list = [], base = { texts, mid: side.mid };
    const f = [{ ...base, res: [], msgs: [], hl: [side.start], say: side.intro }];
    r.forEach((x, i) => {
      res[i] = x.ok ? { t: side.keep(x.v), st: "active" } : { t: side.miss(i), st: "compare" };
      if (!x.ok) { list.push({ i, text: x.text }); msgs.push({ t: line(list.at(-1)) }); }
      f.push({ ...base, k: i, res: res.map((q, j) => (j < i && q.st === "active" ? { ...q, st: "seen" } : q)), msgs: [...msgs], hl: [side.read[i]], say: x.ok ? `${FIELDS[i]}: ${code(x.v)} je u redu${list.length ? ", iako je obrazac već propao. Čita se i dalje" : ""}.` : `${FIELDS[i]}: ${why(i, texts[i])}. Problem ide u spisak, a ${side.left(i)}.` });
    });
    return { f, base, r, res: res.map((q) => (q.st === "active" ? { ...q, st: "seen" } : q)), msgs, list };
  };
  const holder = {
    id: "zamena", tab: "2. Zamenska vrednost", name: "Nula umesto vrednosti", file: "placeholder", title: "Poruka o danu koji niko nije upisao", height: H,
    lead: "Kad polje nije ispravno, problem se zapamti, a dalje ide nula ili prazan tekst. Tako se sva polja pogledaju u jednom prolazu, i sve promenljive imaju običan tip. Nula se, međutim, ne razlikuje od pročitanog dana.",
    pro: "Svi problemi stižu odjednom, a kod ispod čitanja izgleda kao i uvek", con: "Pravilo o dva polja računa sa izmišljenom vrednošću",
    article: [
      ["Ideja", `
        <p>Funkcija <code>or_zero</code> uvek vrati <code>T</code>. Ako čitanje nije uspelo, problem je u spisku, a <code>T::default()</code> popunjava rupu. Rezervacija se ionako neće napraviti ako spisak nije prazan, pa se čini da je svejedno šta u rupi stoji.</p>`],
      ["Gde tačno pukne", `
        <p>U redu <code>if departure &lt;= arrival</code>. Kad odlazak nije pročitan, on je nula, a nula nije posle nijednog dana. Zato <b>svaki</b> nečitljiv odlazak dobije još jednu poruku. Test <code>all_forms</code> to proverava na 810 obrazaca: lažna poruka se pojavi tačno kad odlazak nije pročitan.</p>
        <p>Na početnom primeru gost je hteo da napiše 10 ili 15, a čita da mu odlazak „mora posle dolaska“. Možda i hoće, ali program to ne može da zna.</p>`],
      ["Druga strana: poruka koja izostane", `
        <p>Kad dolazak nije pročitan, nula je pre svakog odlaska i pravilo prođe. Ovde je to slučajno ispravno ponašanje. Da je pravilo glasilo „najviše sedam noći“, ista nula bi napravila lažnu poruku. Da li zamena laže, zavisi od pravila koje će neko tek napisati.</p>`],
      ["Šta čuva poslednji red", `
        <p>Ništa u tipovima. Ako neko izbriše ili premesti <code>if !all.is_empty()</code>, program se i dalje prevodi, i pravi rezervaciju za nula gostiju. U trećem rešenju bi za nepročitano polje morao da se izmisli broj, i to se ne može uraditi greškom.</p>`],
    ],
    frames({ texts }) {
      const g = gather(texts, { mid: "vrednost", start: "fn or_zero<T: Default>", keep: String, miss: (i) => (i ? "0" : "prazan tekst"), left: (i) => `u promenljivoj ostaje ${i ? code("0") : "prazan tekst"}`,
        read: ["let name = or_zero(", "let guests = or_zero(", "let arrival = or_zero(", "let departure = or_zero("], intro: `${code("or_zero")} vraća ${code("T")}, a ne ${code("Option<T>")}. Ko pozove, uvek dobije neku vrednost, i ne vidi da li je prava.` });
      const [a, d] = [2, 3].map((i) => (g.r[i].ok ? g.r[i].v : 0)), bad = d <= a, lie = bad && !(g.r[2].ok && g.r[3].ok);
      if (bad) { g.list.push({ i: 3, text: RULE }); g.msgs.push({ t: line(g.list.at(-1)) }); }
      const rule = { t: bad ? `${d} nije posle ${a}` : `${d} je posle ${a}`, st: bad ? "compare" : "found" };
      g.f.push({ ...g.base, res: g.res, msgs: g.msgs, rule, hl: ["if departure <= arrival {"], say: lie ? `Pravilo poredi ${code(d)} i ${code(a)}. ${g.r[3].ok ? "" : "Nula nije dan odlaska, nego trag da ga nema. "}Pravilo to ne zna, i dodaje <b>još jednu poruku</b>.` : `Pravilo poredi ${code(d)} i ${code(a)}${g.r[2].ok && g.r[3].ok ? ", i oba su stvarno upisana" : ". Nula je zamena, i ovaj put je slučajno prošla"}.` });
      const answer = g.list.length ? report(g.list) : booked(texts), real = g.list.length - lie;
      g.f.push({ ...g.base, res: g.res, msgs: g.msgs, rule, answer, hl: [g.list.length ? "return Err(all);" : "    Ok(Booking {"], out: [answer, g.list.length ? `stvarnih problema: ${real}, poruka: ${g.list.length}` : "nijedna vrednost nije zamenjena", g.list.length ? "compare" : "found"],
        say: lie ? `Gost dobija poruka: ${code(g.list.length)}, a problema ima ${code(real)}. Za isto polje čita dva zahteva, i drugi se odnosi na dan koji nije upisao.` : g.list.length ? `Ovog puta su sve poruke tačne, jer je odlazak pročitan. Isti kod slaže čim odlazak nije broj; pokazuje to prvi primer.` : `Zamena nije bila potrebna, pa je rezervacija ispravna.` });
      return g.f;
    },
    draw: board,
  };
  const keepAll = {
    id: "sve", tab: "3. Option i spisak", name: "Option po polju i spisak problema", file: "keep_all", title: "Prazno mesto ostaje prazno", height: H, best: true,
    lead: "Svako polje ostavi dve stvari: problem u spisku i <code>Option</code> na mestu vrednosti. Pravilo o dva dana dobija oba dana ili nijedan, a rezervacija se sklapa tek kad su sva mesta puna.",
    pro: "Svi problemi odjednom i nijedan izmišljen; nepotpuna rezervacija ne može da se sklopi", con: "Više koda od upitnika, i svako polje se pominje na više mesta",
    article: [
      ["Ideja", `
        <p>Čitanje se razdvoji na dva traga. <code>map_err</code> grešku prebaci u spisak, a <code>ok()</code> od ostatka napravi <code>Option</code>. To je jedan red, funkcija <code>keep</code>:</p>
        <pre><code>r.map_err(|p| all.push(p)).ok()</code></pre>
        <p>Isti <code>ok()</code> koji na strani <a href="../collect_result/index.html">Collect into Result</a> tiho izgubi grešku ovde je bezopasan, jer je greška red pre toga već sačuvana.</p>`],
      ["Pravilo o dva polja", `
        <p><code>arrival.zip(departure)</code> daje par samo kad postoje oba. <code>is_some_and</code> tada postavi pitanje, a za <code>None</code> odgovori <code>false</code>: bez dva dana nema ni poruke. Sa <code>Option</code> se <code>departure &lt;= arrival</code> doduše prevodi, jer <code>Option</code> ume da se poredi, i <code>None</code> je manji od svakog <code>Some</code>. To bi bila ista lažna poruka kao sa nulom, pa se dani porede <b>tek otpakovani</b>.</p>`],
      ["Zašto je sklapanje sigurno", `
        <p>Polje <code>guests</code> u rezervaciji je <code>u32</code>, a u ruci je <code>Option&lt;u32&gt;</code>. Dok se ne otpakuje, program se ne prevodi (<code>E0308</code>). <code>match</code> otpakuje sve odjednom, i drugog puta do <code>Booking</code> nema. Jedino što tipovi ne čuvaju je uslov <code>all.is_empty()</code>: bez njega bi prošla rezervacija čiji su dani pročitani, a obrnuti.</p>`],
      ["Prazan spisak u Err", `
        <p>Grana <code>_ =&gt; Err(all)</code> bi mogla da vrati grešku bez ijednog razloga, kad bi neko polje postalo <code>None</code>, a problem ne bi bio zapisan. <code>keep</code> uvek radi oboje, pa se to ne dešava; test <code>all_forms</code> proverava da uz svaku odbijenu rezervaciju postoji bar jedan problem.</p>`],
      ["Zamke", `
        <ul><li><b>Upitnik iz navike.</b> <code>full_name(&amp;form.name)?</code> bi ovde dao <code>E0277</code>, jer je greška <code>Problem</code>, a funkcija vraća <code>Vec&lt;Problem&gt;</code>. Ko zbog toga doda <code>From</code>, vratio se na prvo rešenje.</li>
        <li><b>Drugi talas.</b> Kad gost ispravi odlazak na 10, a dolazak je 12, sledeće slanje prvi put javi da odlazak nije posle dolaska. To nije propust: pre ispravke se nije moglo znati. Test <code>second_wave</code>.</li>
        <li><b>Obrazac treba sačuvati.</b> Uz poruke gostu treba vratiti i ono što je već upisao. Funkcija zato prima <code>&amp;Form</code>, a ne <code>Form</code>.</li></ul>`],
      ["Složenost", `<p>Svako polje se pročita jednom, uvek sva. Kod prvog rešenja se čita do prvog problema. Za obrazac od nekoliko polja ta razlika nije važna; za proveru koja pita bazu jeste.</p>`],
    ],
    frames({ texts }) {
      const g = gather(texts, { mid: "Option", start: "r.map_err(|p| all.push(p)).ok()", keep: (v) => `Some(${v})`, miss: () => "None", left: () => `na mestu vrednosti ostaje ${code("None")}`,
        read: ["let name = keep(", "let guests = keep(", "let arrival = keep(", "let departure = keep("], intro: `${code("keep")} od jednog ishoda pravi dva traga: problem ide u spisak, a vrednost, ako je ima, u ${code("Option")}.` });
      const rule = ruleOf(g.r), bad = rule?.st === "compare";
      if (bad) { g.list.push({ i: 3, text: RULE }); g.msgs.push({ t: line(g.list.at(-1)) }); }
      const box2 = rule ?? { t: "zip daje None: ne pita se", st: "seen" };
      g.f.push({ ...g.base, res: g.res, msgs: g.msgs, rule: box2, hl: rule ? ["if stay.is_some_and(|(from, to)| to <= from) {"] : ["let stay = arrival.zip(departure);"], say: rule ? `${code("zip")} daje oba dana, i oba su stvarno upisana. ${bad ? "Odlazak nije posle dolaska, i to je pravi problem." : "Odlazak jeste posle dolaska."}` : `Jedan dan je ${code("None")}, pa je i ${code("zip")} ${code("None")}. Pravilo se <b>ne pita</b>, i nema poruke o danu koji nije upisan.` });
      const answer = g.list.length ? report(g.list) : booked(texts);
      g.f.push({ ...g.base, res: g.res, msgs: g.msgs, rule: box2, answer, hl: [g.list.length ? "_ => Err(all)," : "(Some(name), Some(guests), Some((from, to))) if all.is_empty() => {"], out: [answer, g.list.length ? `poruka: ${g.list.length}, i svaka je stvarna` : "sva mesta su puna, i spisak je prazan", g.list.length ? "compare" : "found"],
        say: g.list.length ? `Rezervacija se ne sklapa, a gost dobija sve što se sada može znati, poruka: ${code(g.list.length)}. ${g.list.length > 1 ? `Prvo rešenje bi za isto tražilo odbijanja: ${code(g.list.length)}.` : "Kad je problem jedan, i upitnik bi rekao isto."}` : `${code("match")} otpakuje sve odjednom i sklapa rezervaciju. Nijedno polje nije moglo da bude popunjeno nečim što gost nije napisao.` });
      return g.f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: Option po polju i spisak problema",
    verdict: () => `<p>Obrazac ispravlja čovek, pa mu treba sve odjednom, a to upitnik ne može. Zamenska vrednost to može, ali po cenu poruke koja nije tačna. <code>Option</code> je jedini od tri oblika u kome „nije pročitano“ stoji zapisano tamo gde se posle pita.</p>
      <ul><li><b>Gde izabrano gubi:</b> u količini koda. Upitnik ima jedan red po polju, ovo dva, i na kraju još <code>match</code>. Kad obrazac šalje drugi program, prvo rešenje je bolje.</li>
      <li><b>I gde još:</b> kod mnogo polja. <code>match</code> nad petnaest <code>Option</code>-a je nečitak; polja se tada grupišu u manje strukture, svaka sa svojom funkcijom, ili se uzme gotov paket.</li>
      <li><b>Kad su svi elementi istog tipa,</b> kao redovi fajla, <code>Option</code> po elementu ne treba: dovoljna su dva spiska.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti obrazac, tri odgovora", `
        <table><thead><tr><th>obrazac</th><th>prvi problem</th><th>zamenska vrednost</th><th>Option i spisak</th></tr></thead><tbody>
        <tr><td>ispravan</td><td>rezervacija</td><td>rezervacija</td><td>rezervacija</td></tr>
        <tr><td>tri loša polja, među njima odlazak</td><td>1 poruka</td><td>4 poruke, jedna lažna</td><td>3 poruke</td></tr>
        <tr><td>samo dolazak nije broj</td><td>1 poruka</td><td>1 poruka</td><td>1 poruka</td></tr>
        <tr><td>oba dana su brojevi, ali obrnuti</td><td>1 poruka</td><td>1 poruka</td><td>1 poruka</td></tr></tbody></table>
        <p>Razlika se vidi tek kad je problema više. Ko proba sa jednom greškom, neće je naći.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prvi problem</th><th>zamenska vrednost</th><th>Option i spisak</th></tr></thead><tbody>
        <tr><td>novo obavezno polje, telefon</td><td>jedan upitnik</td><td>jedan <code>or_zero</code></td><td>jedan <code>keep</code> i mesto u <code>match</code>-u</td></tr>
        <tr><td>najviše sedam noći</td><td>još jedan <code>if</code></td><td>još jedan <code>if</code>, i računa sa nulom</td><td>još jedan <code>is_some_and</code> nad istim parom</td></tr>
        <tr><td>polje sme da ostane prazno</td><td><code>Option</code> u rezervaciji</td><td>prazno i pogrešno se mešaju</td><td><code>Option&lt;Option&lt;T&gt;&gt;</code>: nije pročitano, ili je prazno</td></tr>
        <tr><td>poruke na dva jezika</td><td>vrsta problema umesto teksta</td><td>isto</td><td>isto</td></tr>
        <tr><td>provera u bazi da li je soba slobodna</td><td>ispod poslednjeg upitnika</td><td>posle provere spiska</td><td>u grani gde se sklapa rezervacija</td></tr></tbody></table>`],
      ["Kako to rade poznati programi", `
        <p><b>Prevodilac za Rust</b> ima isti problem. Kad tip nekog izraza ne može da odredi, zabeleži grešku i umesto tipa stavi <code>TyKind::Error</code>. Uputstvo za razvoj prevodioca kaže zašto: da bi se prećutale greške koje iz te jedne slede. Probaj:</p>
        <pre><code>let y = nepoznato + 1;
let z: u32 = y;
y.foo();          // jedna greška, E0425, i samo za prvi red</code></pre>
        <p><b>Paket syn</b>, koji koriste proceduralni makroi, ima metodu <code>Error::combine</code>: dodaje još jednu grešku u postojeću, i obe se ispišu zajedno.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Prvo provera, pa čitanje.</b> Jedna funkcija vrati spisak poruka, a druga posle čita sa <code>unwrap</code>. Pravila tada stoje na dva mesta: provera „samo cifre“ propusti 300, a čitanje u <code>u8</code> na njemu padne. Test <code>check_and_read_disagree</code>.</li>
        <li><b><code>Vec&lt;String&gt;</code> umesto <code>Problem</code>.</b> Dovoljno za ispis na jednom mestu, ali se poruka ne može staviti uz polje.</li>
        <li><b><code>collect</code> u <code>Result</code>.</b> Traži da svi elementi budu istog tipa, i staje na prvoj grešci.</li>
        <li><b>Paketi za proveru obrazaca.</b> Postoje, a nisu isprobani ovde. Pre izbora proveri kako prijavljuju pravila koja gledaju dva polja.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const R = { x: 16, y: 84, w: 180, h: 60 }, K = { x: 270, y: 84, w: 130, h: 60 }, O = { x: 490, y: 24, w: 254, h: 60 }, V = { x: 490, y: 146, w: 254, h: 60 };
  const trail = {
    label: "Jedan ishod, dva traga", height: 300,
    frames: () => [
      { r: ["Ok(12)", "dolazak"], say: "Čitanje jednog polja daje <code>Result</code>: vrednost ili problem, nikad oboje." },
      { r: ["Ok(12)", "dolazak"], o: "Some(12)", v: 0, up: true, say: "Uspeh prolazi gornjim putem i postaje <code>Some</code>. Spisak se ne dira." },
      { r: ["Err(problem)", "odlazak"], o: "None", v: 1, up: true, down: true, say: "Neuspeh ostavi trag na <b>oba</b> mesta: problem u spisku, i <code>None</code> gore. Donji trag je za gosta, a gornji za ostatak funkcije." },
      { r: ["Err(problem)", "odlazak"], o: "None", v: 1, end: "Err(spisak)", say: "Sklapanje gleda gornji trag. Jedno <code>None</code> je dovoljno da rezervacije nema, i tada izlazi donji." },
      { r: ["Ok(15)", "odlazak, ispravljen"], o: "Some(15)", v: 0, end: "Ok(rezervacija)", ok: true, say: "Kad su gore sve sami <code>Some</code>, a spisak prazan, izlazi rezervacija. Dva traga se uvek slažu, jer ih ostavlja ista funkcija." },
    ],
    draw(f) {
      const bad = f.r[0].startsWith("Err");
      const m = [...box("r", R, f.r[0], { lines: [f.r[1]], state: bad ? "compare" : "active" }), ...box("k", K, "keep", { lines: ["map_err, ok"], state: f.up ? "active" : "idle" }),
        ...box("o", O, f.o ?? "…", { lines: ["mesto vrednosti"], state: !f.o ? "ghost" : f.o === "None" ? "compare" : "found" }), ...box("v", V, `problema: ${f.v ?? 0}`, { lines: ["spisak za gosta"], state: f.v ? "compare" : "idle" }),
        ...wire("w", R, K, { state: f.o ? "active" : "idle" })];
      if (f.o) m.push(...wire("a", K, O, { state: f.up ? "active" : "idle" }));
      if (f.v) m.push(...wire("b", K, V, { state: f.down ? "active" : "idle" }));
      if (f.end) m.push(...box("e", { x: 16, y: 232, w: 728, h: 54 }, f.end, { lines: ["ishod funkcije read"], state: f.ok ? "found" : "compare" }));
      return m;
    },
  };
  const CASES = [["12", "15", "15 posle 12: ćuti", "15 posle 12: ćuti", "s", "s"], ["12", "10", "javi: mora posle", "javi: mora posle", "s", "s"], ["12", "1O", "0 posle 12? javi", "None: ne pita", "c", "f"], ["1X", "15", "15 posle 0: ćuti", "None: ne pita", "a", "f"]];
  const pairs = {
    label: "Pravilo o dva polja, četiri slučaja", height: 290,
    frames: () => [
      { n: 1, say: "Oba dana su pročitana i redosled je dobar. Oba rešenja ćute, i oba su u pravu." },
      { n: 2, say: "Oba su pročitana, a redosled nije dobar. Oba rešenja jave isti, stvaran problem." },
      { n: 3, say: "Odlazak nije pročitan. Nula nije posle 12, pa zamena javi problem koji ne može da zna. Par sa <code>None</code> ne postoji, i drugo rešenje ne pita." },
      { n: 4, say: "Dolazak nije pročitan. Zamena sada ćuti, ali iz pogrešnog razloga: poredila je 15 sa nulom. Pravilo „najviše sedam noći“ bi ovde slagalo." },
      { n: 4, end: true, say: "Od četiri slučaja dva imaju odgovor, a dva ga nemaju. Nula ta dva silom svrsta u prva dva, a <code>Option</code> ih ostavi po strani." },
    ],
    draw(f) {
      const m = [label("h0", 16, 28, "dolazak"), label("h1", 126, 28, "odlazak"), label("h2", 246, 28, "nula umesto dana"), label("h3", 506, 28, "Option, zip")];
      CASES.forEach(([a, d, z, o, sz, so], i) => {
        const y = 42 + i * 48, on = i === f.n - 1 && !f.end, seen = i < f.n, st = (k) => ({ s: "seen", c: "compare", a: "compare", f: "found" })[k];
        const base = f.end ? (i < 2 ? "seen" : "active") : on ? "active" : seen ? "seen" : "idle";
        m.push(mark.cell(`a${i}`, 16, y, 90, 36, a, { size: 14, state: base }), mark.cell(`d${i}`, 126, y, 90, 36, d, { size: 14, state: base }));
        if (seen) m.push(mark.cell(`z${i}`, 246, y, 238, 36, z, { size: 14, state: on && sz === "s" ? "active" : st(sz) }), mark.cell(`o${i}`, 506, y, 238, 36, o, { size: 14, state: on && so === "s" ? "active" : st(so) }));
      });
      m.push(mark.text("s", 380, 268, f.end ? "gore ima odgovora, dole ga nema" : `slučaj: ${f.n} od 4`, { size: 14, anchor: "middle" }));
      return m;
    },
  };

  LC.start({
    title: "Collect all errors", group: "Error handling", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "Obrazac vraća sve greške odjednom: svako polje ostavi Option i, po potrebi, problem u spisku, pa pravilo o dva polja ne izmišlja greške.",
    input: {
      fields: [{ id: "name", label: "ime", size: 12 }, { id: "guests", label: "gostiju", size: 6 }, { id: "arrival", label: "dolazak", size: 6 }, { id: "departure", label: "odlazak", size: 6 }],
      presets: [
        { label: "Tri loša polja", values: { name: "", guests: "9", arrival: "12", departure: "1O" } },
        { label: "Sve ispravno", values: { name: "Ana", guests: "2", arrival: "12", departure: "15" } },
        { label: "Obrnuti dani", values: { name: "Ana", guests: "2", arrival: "15", departure: "12" } },
        { label: "Loš dolazak", values: { name: "Ivo", guests: "2", arrival: "sutra", departure: "15" } },
        { label: "Sve pogrešno", values: { name: "", guests: "0", arrival: "", departure: "32" } },
      ],
      parse({ name, guests, arrival, departure }) {
        const texts = [name, guests, arrival, departure].map((t) => t.trim());
        if (texts[0].length > 10) throw new Error("Ime za prikaz sme da ima najviše 10 znakova.");
        const long = texts.slice(1).find((t) => t.length > 6);
        if (long) throw new Error(`„${long}“ je predugačko za prikaz; najviše 6 znakova.`);
        if (!/^[\x20-\x7ečćžšđČĆŽŠĐ]*$/.test(texts.join(""))) throw new Error("Samo slova, cifre i obični znaci.");
        return { texts };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], day = () => pick(["", "x", "1O", "-1", "0", "1", "2", "7", "12", "+15", "30", "31", "32", "300"]);
        return { texts: [pick(["", "Ana", "Ivo", "Mia"]), pick(["", "0", "1", "2", "6", "7", "dva"]), day(), day()] };
      },
      // Zamenska vrednost zaista doda lažnu poruku, pa se od nje to i traži.
      valid({ texts }, answer, scene) {
        const num = (t, lo, hi) => { const n = /^\+?[0-9]+$/.test(t) ? Number(t) : NaN; return n >= lo && n <= hi ? n : null; };
        const [name, guests, a, d] = [texts[0] || null, num(texts[1], 1, 6), num(texts[2], 1, 30), num(texts[3], 2, 31)];
        const bad = [["ime", name], ["gostiju", guests], ["dolazak", a], ["odlazak", d]].filter(([, v]) => v === null).map(([n]) => n);
        const both = a !== null && d !== null;
        if (scene.id === "zamena" ? (d ?? 0) <= (a ?? 0) : both && d <= a) bad.push("odlazak");
        if (scene.id === "zadatak") return answer === `problema: ${bad.length}`;
        if (scene.id === "prvi") return answer === `slanja: ${bad.length + 1}`;
        return answer === (bad.length ? `poruke: ${bad.join(", ")}` : `rezervacija: ${name}, ${guests}, ${a}-${d}`);
      },
    },
    scenes: [task, first, holder, keepAll],
    compare,
    deep: {
      title: "Collect all errors, dublje",
      figures: { "Struktura": trail, "Pravila koja zavise jedno od drugog": pairs },
      article: [
        ["Problem", `
          <p>Od više nezavisnih čitanja treba da nastane jedna vrednost, a onaj ko šalje podatke hoće da čuje za sve što nije u redu. <code>Result</code> sa upitnikom je napravljen za suprotno: za niz koraka u kome svaki zavisi od prethodnog, pa posle prvog neuspeha nema šta dalje da se radi.</p>`],
        ["Rešenje", `
          <p>Koraci koji su nezavisni ne smeju da prekidaju jedan drugi. Svaki se izvrši, neuspeh se upiše u spisak, a na mestu vrednosti ostane <code>None</code>. Upitnik i dalje ima svoje mesto unutar čitanja <b>jednog</b> polja, gde koraci zaista zavise jedan od drugog.</p>`],
        ["Analogija", `
          <p>Majstor na tehničkom pregledu automobila. Može da te vrati čim vidi pregorelu sijalicu, pa da sutra otkrije istrošene kočnice. Može i da prođe celu listu i da ti jedan papir. Ali ako motor ne pali, na papiru treba da piše „kočenje nije isprobano“, a ne „kočnice ne rade“.</p>`],
        ["Struktura", `
          <ul><li><b>Čitač polja</b>: <code>number</code> i <code>full_name</code>. Vraća <code>Result</code>, i zna samo za svoje polje.</li>
          <li><b>Sakupljač</b>: <code>keep</code>. Jedino mesto gde se greška skida sa ishoda i odlaže.</li>
          <li><b>Pravila između polja</b>: gledaju <code>Option</code>, i pitaju samo kad imaju sve što im treba.</li>
          <li><b>Sklapanje</b>: <code>match</code> koji sva mesta otpakuje odjednom.</li></ul>`],
        ["Pravila koja zavise jedno od drugog", `
          <p>Za svako pravilo se pita: <b>koje vrednosti moraju da postoje da bi pitanje imalo smisla?</b> Ako su to dva polja, uslov je <code>zip</code>. Ako su tri, <code>if let (Some(a), Some(b), Some(c)) = …</code>. Pravilo koje traži već sklopljenu rezervaciju, na primer da li je soba slobodna, ide u granu gde ona postoji.</p>
          <p>Posledica je da ispravljanje nekad ima dva talasa: dok odlazak nije broj, ne može se znati da je i prerano. Broj talasa zavisi od dubine zavisnosti, a ne od broja grešaka.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Greške ispravlja čovek: obrazac, podešavanja programa pre pokretanja, uvoz iz tabele.</li>
          <li>Svako slanje je skupo ili sporo za onoga ko šalje.</li>
          <li>Polja su nezavisna, pa čitanje jednog ne zavisi od uspeha drugog.</li></ul>
          <p>Ne primenjuje se kad je svaki korak nastavak prethodnog: otvori fajl, pročitaj zaglavlje, pročitaj podatke. Tu bi druga greška uvek bila posledica prve.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši čitač za svako polje, da vraća <code>Result</code>. Grešci dodaj naziv polja.</li>
          <li>Napiši <code>keep</code> i svako čitanje provuci kroz njega. Upitnika u ovoj funkciji nema.</li>
          <li>Pravila između polja napiši nad <code>Option</code>, kroz <code>zip</code> ili <code>if let</code>. Nijednu zamensku vrednost ne uvodi.</li>
          <li>Sklopi strukturu u <code>match</code>-u, i dodaj uslov da je spisak prazan.</li>
          <li>U testu prođi kombinacije loših polja, a ne samo po jedno. Proveri i da odbijen obrazac uvek ima bar jedan problem.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> početni primer se ispravi posle jednog odgovora, umesto posle tri.</li>
          <li><b>Za:</b> nepročitano polje ne može da stigne u rezervaciju, jer se tipovi ne slažu.</li>
          <li><b>Za:</b> isti čitači polja rade i u verziji sa upitnikom.</li>
          <li><b>Protiv:</b> svako polje se pominje pri čitanju, u <code>match</code>-u i u strukturi.</li>
          <li><b>Protiv:</b> da je spisak prazan proverava se uslovom, a ne tipom.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../collect_result/index.html"><b>Collect into Result</b></a>: mnogo elemenata istog tipa. Tamo je izabrano stajanje na prvoj grešci, i zašto.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: zašto čitač vraća vrednost, a ne samo „ispravno je“.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: koraci koji zavise jedan od drugog, gde je izlaz na prvoj grešci pravi izbor.</li>
          <li><a href="../option_combinators/index.html"><b>Option combinators</b></a>: <code>zip</code>, <code>ok</code> i srodne metode.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: kad tekst u <code>Problem</code> treba da postane vrsta greške.</li><li><a href="../table_tests/index.html"><b>Table-driven tests</b></a>: isti prelaz sa prve greške na sve, ali u testu: petlja zapiše neslaganja sa nazivom, a test padne jednom na kraju</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/option/enum.Option.html#method.zip" target="_blank" rel="noopener">Option::zip</a>, <a href="https://doc.rust-lang.org/std/option/enum.Option.html#method.is_some_and" target="_blank" rel="noopener">Option::is_some_and</a>, <a href="https://doc.rust-lang.org/std/result/enum.Result.html#method.map_err" target="_blank" rel="noopener">Result::map_err</a>, <a href="https://doc.rust-lang.org/std/result/enum.Result.html#method.ok" target="_blank" rel="noopener">Result::ok</a>, <a href="https://docs.rs/syn/2/syn/struct.Error.html" target="_blank" rel="noopener">syn::Error</a> i <a href="https://rustc-dev-guide.rust-lang.org/ty.html#type-errors" target="_blank" rel="noopener">Type errors</a> iz uputstva za razvoj prevodioca.</p>`],
      ],
    },
  });
})();
