// Error enum instead of String errors: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const ROWS = { late: "kasni", amount: "nije broj", expired: "istekla", stolen: "ukradena", ok: "prošlo" };
  const CARD = { "važi": "ok", istekla: "expired", ukradena: "stolen" };
  /** Ispravna reakcija za svaku vrstu greške; `null` je novi pokušaj. */
  const REACT = { ok: "plaćeno", amount: "ispravi iznos", expired: "druga kartica", stolen: "odbijeno", late: null };
  const summary = (t) => `${t.steps.map((s) => `${s.amount}: ${s.out}`).join(", ")}; poziva: ${t.calls}`;

  /** Isto što i settle, uplata po uplata. `byText`: istekla kartica se po reči „isteklo“ uzme za kašnjenje. */
  const trace = ({ pays, late }, byText) => {
    let calls = 0;
    const steps = pays.map(({ amount, card }) => {
      const tries = [];
      let out = null;
      while (out == null && tries.length < 3) {
        let kind = "amount";
        if (/^\d+$/.test(amount)) kind = ++calls <= late ? "late" : CARD[card];
        out = byText && kind === "expired" ? null : REACT[kind];
        tries.push({ kind, calls });
      }
      return { amount, card, tries, out: out ?? "kasnije" };
    });
    return { steps, calls };
  };

  // ---------- 0. zadatak ----------
  const KINDS = ["late", "amount", "expired", "stolen"], WAYS = ["ponovi", "pitaj kupca", "odustani"], RIGHT = [0, 1, 1, 2];
  const HARM = [
    ["verovatno prođe", "kupac nije kriv", "izgubljena prodaja"],
    ["uvek ista greška", "ispraviće iznos", "izgubljena prodaja"],
    ["tri puta uzalud", "daće drugu karticu", "izgubljena prodaja"],
    ["liči na napad", "upozorava lopova", "prijavljena je"],
  ];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Četiri greške koje traže različit odgovor", height: 320,
    lead: "Prodavnica naplaćuje karticom. Naplata može da ne uspe na više načina, a program mora da odluči šta dalje: da pokuša ponovo, da pita kupca ili da odustane.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaka uplata ima iznos, onako kako ga je kupac upisao, i karticu. Program najviše <b>tri puta</b> pokušava da je naplati. Ako banka ne odgovori na vreme, vredi pokušati ponovo. Ako iznos nije broj, kupac treba da ga ispravi. Ako je kartica istekla, treba mu druga. Ukradena kartica se odbija, bez novog pokušaja.</p>
        <p>Broj u polju „banka kasni“ kaže koliko prvih poziva banci ostaje bez odgovora. Poruka <code>pokušaj kasnije</code> sledi tek kad propadnu sva tri pokušaja; na slikama piše kratko „kasnije“.</p>`],
      ["Zašto nije dovoljno znati da nije uspelo", `
        <p>Kad bi svaka greška samo prekidala posao, bilo bi svejedno kako izgleda: dovoljna bi bila rečenica za ekran. Ovde <b>program</b> čita grešku, a ne čovek, i od toga šta pročita zavisi da li će se kartica teretiti ponovo. Na kraju animacije je tabela sa svih dvanaest parova greške i reakcije: u svakom redu je tačno jedan dobar.</p>`],
      ["Ko zna, a ko odlučuje", `
        <p>Da je kartica istekla zna deo programa koji razgovara sa bankom. Šta sa tim treba uraditi zna prodavnica, dva sloja iznad. Između njih putuje samo greška. Sve što u nju ne stane, gore se više ne može saznati.</p>`],
    ],
    frames(input) {
      const t = trace(input, false), f = [{ rows: 0, say: `Uplata ima: ${code(input.pays.length)}. ${input.late ? `Broj prvih poziva na koje banka ne odgovara: ${code(input.late)}. ` : "Banka odgovara na svaki poziv. "}Za svaku uplatu treba odlučiti šta dalje.` }];
      const WHY = { ok: "Uplata je prošla.", amount: "Ovo nije broj, pa banka nije ni pozvana. Ponavljanje ne bi pomoglo: kupac mora da ispravi iznos.", expired: "Kartica je istekla. Biće istekla i za pet sekundi, pa se odmah traži druga.", stolen: "Kartica je prijavljena kao ukradena. Nema šta da se pita ni da se ponavlja." };
      t.steps.forEach((s, i) => {
        const last = s.tries.at(-1).kind, waits = s.tries.filter((x) => x.kind === "late").length;
        f.push({ rows: i + 1, say: `${code(`${s.amount} ${s.card}`)}: ${waits ? `banka nije odgovorila, i to se desilo puta: ${code(waits)}. Zato se pokušava ponovo. ` : ""}${last === "late" ? "Posle tri pokušaja se odustaje za sada." : WHY[last]}` });
      });
      f.push({ grid: 1, say: `Iste greške, poređane po onome što traže. Nijedna reakcija ne odgovara svima, pa „nije uspelo“ kao odgovor nije dovoljno.` });
      f.push({ grid: 2, answer: summary(t), say: `A ovako izgleda pogrešna reakcija. Svaki red ima jedno dobro polje, i program mora da ga pogodi <b>iz same greške</b>. Ispravan ishod: ${code(summary(t))}.` });
      return f;
    },
    draw(f, input) {
      if (f.grid) {
        const m = WAYS.map((w, k) => label(`w${k}`, 250 + k * 204, 34, w, { anchor: "middle" }));
        KINDS.forEach((kind, i) => {
          m.push(mark.cell(`k${i}`, 12, 50 + i * 60, 130, 44, ROWS[kind], { size: 14, state: "seen" }));
          WAYS.forEach((_, k) => {
            const good = RIGHT[i] === k;
            if (good || f.grid === 2) m.push(mark.cell(`g${i}_${k}`, 154 + k * 204, 50 + i * 60, 192, 44, HARM[i][k], { size: 14, state: good ? "found" : "compare" }));
          });
        });
        return m;
      }
      const t = trace(input, false), m = [label("h0", 12, 34, "uplata"), label("h1", 190, 34, "šta se desilo"), label("h2", 440, 34, "šta dalje"), label("h3", 640, 34, "poziva banci")];
      input.pays.forEach((p, i) => {
        const y = 50 + i * 56, s = t.steps[i], on = i === f.rows - 1;
        m.push(mark.cell(`p${i}`, 12, y, 150, 40, `${p.amount} ${p.card}`, { size: 14, state: on ? "active" : i < f.rows ? "seen" : "idle" }));
        if (i >= f.rows) return;
        m.push(mark.cell(`e${i}`, 190, y, 220, 40, s.tries.map((x) => ROWS[x.kind]).join(" → "), { size: 13, state: on ? "active" : "seen" }),
          mark.cell(`o${i}`, 440, y, 170, 40, s.out, { size: 14, state: s.out === "plaćeno" ? "found" : "compare" }),
          mark.text(`c${i}`, 680, y + 26, s.tries.filter((x) => x.kind !== "amount").length, { size: 18, cls: "strong", anchor: "middle" }));
      });
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const PARSE = { x: 8, y: 40, w: 150, h: 52 }, BANK = { x: 8, y: 136, w: 150, h: 60 }, PAY = { x: 214, y: 66, w: 172, h: 52 }, ITEM = { x: 190, y: 150, w: 220, h: 62 };
  /** Levo dva izvora greške, u sredini `pay` i ono što on pošalje, desno odluka pozivaoca. */
  const draw = (side) => (f, input) => {
    const bank = f.kind && f.kind !== "amount", bad = f.kind && f.kind !== "ok";
    const m = [label("l0", 8, 26, "izvori greške"), label("l1", 214, 26, "jedan pokušaj"), label("l2", 450, 26, "odluka pozivaoca"), label("l3", 8, 250, "uplate"),
      ...box("parse", PARSE, "amount.parse", { lines: [f.cur == null ? "tekst u broj" : `„${input.pays[f.cur].amount}“`], state: f.kind === "amount" ? "compare" : f.kind ? "seen" : "idle" }),
      ...box("bank", BANK, "bank.charge", { lines: [`poziva: ${f.calls}`], state: !bank ? "idle" : bad ? "compare" : "found" }),
      ...box("pay", PAY, "pay", { lines: [side.sign], state: f.kind ? (bad ? "compare" : "found") : "idle" }),
      ...wire("a", PARSE, PAY, { state: f.kind === "amount" ? "compare" : "idle" }), ...wire("b", BANK, PAY, { state: bank ? (bad ? "compare" : "active") : "idle" })];
    if (bad) m.push(...box("item", ITEM, side.item[f.kind][0], { lines: side.item[f.kind].slice(1), state: "compare" }), mark.link("c", 300, 120, 300, 147, { arrow: true, state: "compare" }));
    side.rows.forEach(([test, act], i) => m.push(mark.cell(`r${i}`, 450, 38 + i * 36, 302, 30, `${test} → ${act}`, { size: 13, state: f.hit == null ? "idle" : i === f.hit ? (f.wrong ? "compare" : "found") : i < f.hit ? "seen" : "idle" })));
    if (f.hit != null) m.push(mark.link("d", 412, 181, 446, 53 + f.hit * 36, { arrow: true, state: f.wrong ? "compare" : "active" }));
    if (f.att) m.push(mark.text("att", 450, 246, `pokušaj ${f.att} od 3`, { size: 14, cls: "strong" }));
    input.pays.forEach((p, i) => m.push(mark.cell(`p${i}`, 8 + i * 187, 262, 178, 34, `${p.amount} ${p.card}`, { size: 14, sub: f.res[i] ?? "", state: f.res[i] ? (f.res[i] === "plaćeno" ? "found" : "seen") : i === f.cur ? "active" : "idle" })));
    return m;
  };
  /** Kadrovi toka. `side` daje redove koda i rečenice; prvi put se svaka vrsta objasni, posle skraćeno. */
  const flow = (input, side, byText, intro, end) => {
    const t = trace(input, byText), f = [{ calls: 0, res: [], ...intro }], known = new Set(), res = [];
    t.steps.forEach((s, cur) => {
      const name = code(`${s.amount} ${s.card}`);
      s.tries.forEach(({ kind, calls }, k) => {
        const b = { cur, kind, calls, att: k + 1, res: [...res] }, last = k === s.tries.length - 1, hit = side.hit[kind], wrong = byText && kind === "expired";
        if (kind === "ok") {
          res.push(s.out);
          f.push({ ...b, res: [...res], hl: ["Ok(paid) => return"], say: `${name}: banka je prihvatila${k ? `, iz pokušaja broj ${code(k + 1)}` : ""}. Nema greške, pa nema ni odluke.` });
          return;
        }
        const first = !known.has(kind);
        known.add(kind);
        if (first) f.push({ ...b, hl: side.raise[kind][0], say: `${name}: ${side.raise[kind][1]}` });
        if (last) res.push(s.out);
        const tail = last && s.out === "kasnije" ? ` To je bio treći pokušaj, pa je ishod ${code("pokušaj kasnije")}.` : "";
        f.push({ ...b, res: [...res], hit, wrong, hl: [side.decide[kind][0], ...(tail ? ["    Outcome::Later"] : [])], say: (first ? side.decide[kind][1] : `${name}, pokušaj ${code(k + 1)}: opet ${side.again[kind]}.`) + tail });
      });
    });
    f.push({ calls: t.calls, res, answer: summary(t), ...end(t, trace(input, false)) });
    return f;
  };
  const AGAIN = { late: "bez odgovora, pa se ponavlja", amount: "nije broj, pa kupac ispravlja iznos", expired: "istekla kartica, pa se traži druga", stolen: "ukradena kartica, pa se odbija" };

  // ---------- 1. tekst ----------
  const STRING = {
    sign: "Err(String)",
    item: { late: ["String", "vreme je isteklo"], amount: ["String", "iznos nije broj: …"], expired: ["String", "kartici je isteklo važenje"], stolen: ["String", "kartica je ukradena"] },
    rows: [['contains("isteklo")', "ponovi"], ['contains("iznos")', "pitaj"], ['contains("važenje")', "pitaj"], ["_", "odbij"]],
    hit: { late: 0, expired: 0, amount: 1, stolen: 3 },
    raise: {
      late: [['Err("vreme je isteklo"'], `banka nije odgovorila. Iz ${code("charge")} izlazi rečenica za čoveka, a čitaće je program.`],
      amount: [[".map_err(|e: ParseIntError|"], `ovo nije broj. ${code("map_err")} uzima ${code("ParseIntError")} i od njega ostavlja samo tekst. Vrsta greške je ovde izgubljena.`],
      expired: [['Err("kartici je isteklo važenje"'], `kartica je istekla. Banka to kaže ispravnom rečenicom, koju je neko dodao kasnije, u drugom delu programa.`],
      stolen: [['Err("kartica je ukradena"'], `kartica je ukradena. I ovo je samo još jedna rečenica.`],
    },
    decide: {
      late: ['if e.contains("isteklo") => {}', `Pozivalac traži reč ${code("isteklo")} i nalazi je. Pokušava ponovo, i to je ispravno.`],
      amount: ['if e.contains("iznos")', `Prva reč ne odgovara, druga odgovara. Kupac dobija priliku da ispravi iznos. Radi, dok niko ne promeni tu rečenicu.`],
      expired: ['if e.contains("isteklo") => {}', `I ovde piše ${code("isteklo")}, pa je pogođena <b>prva</b> grana. Istekla kartica se uzima za sporu banku i naplata se ponavlja. Grana ${code("važenje")} nikad ne dođe na red.`],
      stolen: ["Err(_) => return Outcome::Refused", `Nijedna reč nije nađena, pa odlučuje poslednja grana. Ovaj put je to dobro; ista grana bi primila i svaku buduću grešku.`],
    },
    again: { ...AGAIN, expired: "ista rečenica, ista reč, ista pogrešna grana" },
  };
  const text = {
    id: "tekst", tab: "1. String", name: "Greška kao String", file: "as_string", title: "Program traži reč u rečenici", height: 326,
    lead: "Greška je tekst. Dok je samo za ispis, dovoljan je. Ali pozivalac mora da odluči, pa traži poznate reči u rečenici koju je napisao neko drugi.",
    pro: "Najmanje koda; dovoljno kad grešku čita samo čovek", con: "Promena ili dodavanje rečenice menja ponašanje, a prevodilac to ne vidi",
    article: [
      ["Zašto se ovako počinje", `
        <p><code>Result&lt;T, String&gt;</code> ne traži nijedan novi tip, a <code>format!</code> već postoji. Dok se greška samo ispisuje, ne fali ništa. Prvi zahtev tipa „ako banka kasni, pokušaj ponovo“ dolazi kasnije, i tada je jedini trag rečenica.</p>`],
      ["Gde tačno pukne", `
        <p>Uslov <code>contains("isteklo")</code> je napisan kad je postojala jedna takva poruka: <code>vreme je isteklo</code>. Onda je dodata provera kartice, sa porukom <code>kartici je isteklo važenje</code>. Obe su ispravan srpski. Nijedan red pozivaoca nije promenjen, a ponašanje jeste: istekla kartica se tereti tri puta, i kupac umesto „treba druga kartica“ dobija „pokušaj kasnije“.</p>
        <p>Zamena redosleda grana bi popravila baš ovaj par reči. Sledeći bi opet neko morao da primeti.</p>`],
      ["Šta je izgubljeno u map_err", `
        <p><code>ParseIntError</code> zna da li je tekst prazan, ima slovo ili je broj prevelik. Posle <code>format!</code> to više nije podatak, nego deo rečenice, i to na engleskom. Nazad se može samo čitanjem teksta.</p>`],
      ["Zašto ? ne radi sam", `
        <p><code>String</code> ne ume da nastane iz <code>ParseIntError</code>, pa upitnik bez <code>map_err</code> daje <code>E0277</code>. A pošto ni <code>String</code> nije <code>std::error::Error</code>, ne može ni da se uveže u lanac uzroka. Oba pokušaja su u <code>lib.rs</code> kao primeri koji ne smeju da se prevedu.</p>`],
      ["Kada je ovo u redu", `
        <p>U skripti ili na samom vrhu programa, gde posle greške sledi samo ispis i kraj. Čim neko na osnovu greške <i>bira</i>, tekst nije dovoljan.</p>`],
    ],
    frames: (input) => flow(input, STRING, true, { hl: ["for _ in 0..3 {"], say: `Desno su pravila pozivaoca, odozgo nadole. Svako traži jednu reč u poruci, a prvo koje je nađe odlučuje.` }, (t, good) => {
      const off = t.steps.filter((s, i) => s.out !== good.steps[i].out).length;
      return { hl: ['if e.contains("isteklo") => {}'], say: off ? `Pogrešnih ishoda: ${code(off)}. Banka je pozvana puta: ${code(t.calls)}, a trebalo je ${code(good.calls)}. Ništa nije puklo i nijedan red pozivaoca nije menjan.` : `Ovde je sve tačno, jer nijedna kartica sa liste nije istekla. Probaj prvi primer.` };
    }),
    draw: draw(STRING),
  };

  // ---------- 2. kutija ----------
  const BOXED = {
    sign: "Err(Box<dyn Error>)",
    item: { late: ["Box<dyn Error>", "unutra: BankError", "to piše samo u kodu"], amount: ["Box<dyn Error>", "unutra: ParseIntError", "to piše samo u kodu"], expired: ["Box<dyn Error>", "unutra: BankError", "to piše samo u kodu"], stolen: ["Box<dyn Error>", "unutra: BankError", "to piše samo u kodu"] },
    rows: [["is::<ParseIntError>()", "pitaj"], ["BankError::Timeout", "ponovi"], ["BankError::CardExpired", "pitaj"], ["BankError::CardStolen", "odbij"], ["None", "odbij"]],
    hit: { late: 1, amount: 0, expired: 2, stolen: 3 },
    raise: {
      late: [["Err(BankError::Timeout);", "bank.charge(card)?;"], `banka nije odgovorila. Upitnik grešku stavlja u kutiju. U potpisu od nje ostaje samo ${code("dyn Error")}.`],
      amount: [["let amount: u32 = amount.parse()?;"], `ovo nije broj. Ista kutija, a u njoj sasvim druga vrsta greške. Potpis izgleda isto.`],
      expired: [["Err(BankError::CardExpired)", "bank.charge(card)?;"], `kartica je istekla. U kutiji je opet ${code("BankError")}, samo sa drugom vrednošću.`],
      stolen: [["Err(BankError::CardStolen)", "bank.charge(card)?;"], `kartica je ukradena, i greška ide gore u istoj kutiji.`],
    },
    decide: {
      late: ["Some(BankError::Timeout) => {}", `Pozivalac otvara kutiju i pita: da li je unutra ${code("ParseIntError")}? Nije. Da li je ${code("BankError")}? Jeste, i to kašnjenje, pa pokušava ponovo.`],
      amount: ["if error.is::<ParseIntError>() {", `Prvo pitanje odmah pogađa. Kupac ispravlja iznos, a tekst poruke nije ni pogledan.`],
      expired: ["Some(BankError::CardExpired)", `Istekla kartica ima svoju vrednost, pa se ne može zameniti sa kašnjenjem. Traži se druga kartica, <b>bez</b> novog pokušaja.`],
      stolen: ["Some(BankError::CardStolen)", `Ukradena kartica ima svoju granu. Grana ${code("None")} ispod nje je za vrste na koje niko nije mislio.`],
    },
    again: AGAIN,
  };
  const boxed = {
    id: "kutija", tab: "2. Box<dyn Error>", name: "Box sa downcast", file: "as_box", title: "Sve vrste u istoj kutiji", height: 326,
    lead: "Svaka greška zadrži svoj tip, ali putuje u kutiji na kojoj on ne piše. Pozivalac otvara kutiju i pita redom: da li si ovo, da li si ono.",
    pro: "Upitnik prima svaku vrstu greške, bez ijednog sopstvenog tipa; uzrok nije izgubljen", con: "Spisak mogućih vrsta ne postoji nigde, a omotač oko greške tiho pokvari prepoznavanje",
    article: [
      ["Ideja", `
        <p><code>Box&lt;dyn Error&gt;</code> prima svaki tip koji je <code>Error</code>: biblioteka za to već ima <code>From</code>, pa upitnik radi odmah. Tip vrednosti nije izgubljen, samo nije u potpisu. <code>downcast_ref::&lt;T&gt;()</code> pita da li je unutra baš <code>T</code> i vraća <code>Option&lt;&amp;T&gt;</code>; <code>is::&lt;T&gt;()</code> vraća samo da ili ne.</p>`],
      ["Šta je ovde bolje od teksta", `
        <p>Odluka više ne zavisi od reči. <code>CardExpired</code> i <code>Timeout</code> su različite vrednosti, kako god da im glasi poruka. Zato ovo rešenje daje tačan ishod na svim ulazima; test <code>all_short_lists</code> ga poredi sa trećim rešenjem na 720 kombinacija.</p>`],
      ["Šta prevodilac i dalje ne zna", `
        <p>Da <code>pay</code> može da vrati baš <code>ParseIntError</code> i <code>BankError</code> zna samo onaj ko pročita njegovo telo. Kad neko u <code>pay</code> doda čitanje fajla, sve se prevodi: <code>io::Error</code> uđe u istu kutiju, a pozivalac je dočeka u grani <code>None</code> i odbije uplatu. Ni pogrešno napisano pitanje, za tip koji nikad ne stiže, nije greška.</p>`],
      ["Zamke", `
        <ul><li><b>Omotač.</b> Sloj između koji grešci doda rečenicu promeni i tip u kutiji. <code>downcast_ref</code> tada vrati <code>None</code>. Nacrtano u tabu „Dublje“.</li>
        <li><b>Druga nit.</b> <code>Box&lt;dyn Error&gt;</code> ne sme u drugu nit. Treba <code>Box&lt;dyn Error + Send + Sync&gt;</code>, i to od početka: običan se u njega ne može pretvoriti.</li>
        <li><b>Tekst u kutiji.</b> I <code>"nešto".into()</code> napravi <code>Box&lt;dyn Error&gt;</code>. Tip unutra je privatan, pa se ne može ni pitati za njega.</li></ul>`],
      ["Kada je baš ovo pravo", `
        <p>U <code>main</code>, u testovima i u alatima gde se greška samo ispiše, a dolazi sa deset strana. Tada se <code>downcast</code> ne piše uopšte. Ako ga pišeš na više mesta, vreme je za enum.</p>`],
    ],
    frames: (input) => flow(input, BOXED, false, { hl: [") -> Result<u32, Box<dyn Error>> {"], say: `Potpis kaže da može da ne uspe, ali ne i kako. Desno su vrste za koje je pozivalac <b>sam</b> pogodio da mogu da stignu.` }, (t) => ({ hl: ["None => return Outcome::Refused,"], say: `Svi ishodi su tačni, poziva banci: ${code(t.calls)}. Ostaje grana ${code("None")}: u nju bi ćutke palo sve što neko ubuduće doda u ${code("pay")}.` })),
    draw: draw(BOXED),
  };

  // ---------- 3. enum ----------
  const TYPED = {
    sign: "Err(PayError)",
    item: { late: ["PayError::Bank", "BankError::Timeout"], amount: ["PayError::Amount", "ParseIntError"], expired: ["PayError::Bank", "BankError::CardExpired"], stolen: ["PayError::Bank", "BankError::CardStolen"] },
    rows: [["Bank(Timeout)", "ponovi"], ["Amount(_)", "pitaj"], ["Bank(CardExpired)", "pitaj"], ["Bank(CardStolen)", "odbij"]],
    hit: { late: 0, amount: 1, expired: 2, stolen: 3 },
    raise: {
      late: [["bank.charge(card)?;", "fn from(error: BankError)"], `banka nije odgovorila. Upitnik zove ${code("From")}, i ${code("Timeout")} ulazi u varijantu ${code("Bank")}. Ništa nije izgubljeno.`],
      amount: [["let amount: u32 = amount.parse()?;", "fn from(error: ParseIntError)"], `ovo nije broj. Drugi ${code("From")} stavlja ${code("ParseIntError")} u varijantu ${code("Amount")}. Uzrok je i dalje ceo unutra.`],
      expired: [["Err(BankError::CardExpired),", "fn from(error: BankError)"], `kartica je istekla. Isti put kao za svaku grešku iz banke, a vrednost unutra je ${code("CardExpired")}.`],
      stolen: [["Err(BankError::CardStolen),", "fn from(error: BankError)"], `kartica je ukradena. I ona stiže kao ${code("Bank")}, sa svojom vrednošću.`],
    },
    decide: {
      late: ["Err(PayError::Bank(Timeout)) => {}", `Pozivalac grana po vrednosti. ${code("Timeout")} je jedina greška posle koje se pokušava ponovo, i to piše u jednom redu.`],
      amount: ["Err(PayError::Amount(_))", `Varijanta ${code("Amount")} ima svoj red: kupac ispravlja iznos. Donja crta kaže da razlog ovde nije bitan, ali je sačuvan.`],
      expired: ["Err(PayError::Bank(CardExpired))", `Traži se druga kartica, bez novog pokušaja. Rečenica za ekran i dalje sadrži reč ${code("isteklo")}, ali je niko ne čita da bi odlučio.`],
      stolen: ["Err(PayError::Bank(CardStolen))", `Uplata se odbija. Grane ${code("_")} nema, pa nema ni mesta gde bi nova vrsta greške neprimećeno pala.`],
    },
    again: AGAIN,
  };
  const typed = {
    id: "enum", tab: "3. Enum", name: "Enum sa From i source", file: "as_enum", title: "Potpis nabraja šta sve može da pođe loše", height: 326, best: true,
    lead: "Greška je tip sa po jednom varijantom za svaki uzrok. <code>From</code> je pravi iz greške nižeg sloja, <code>source</code> vraća prvobitni uzrok, a pozivalac grana kao po svakom drugom enumu.",
    pro: "Nova vrsta greške zaustavi prevođenje na svakom mestu gde se odlučuje", con: "Za dva uzroka oko 30 redova bez ikakve odluke: dva From, Display i source",
    article: [
      ["Ideja", `
        <p>Stranica <a href="../question_mark/index.html">Question mark</a> objašnjava kako upitnik zove <code>From</code>. Ovde je pitanje <b>u šta</b> se greška pretvara. <code>PayError</code> ima onoliko varijanti koliko <code>pay</code> ima različitih izvora greške, i svaka drži original. Iz potpisa <code>Result&lt;u32, PayError&gt;</code> čitalac stiže do potpunog spiska.</p>`],
      ["Zašto nova greška ne može da promakne", `
        <p>Dva slučaja, i oba hvata prevodilac. Ako banka dobije novu varijantu, <code>match</code> u <code>settle</code> nije potpun: <code>E0004</code>. Ako se u <code>pay</code> pojavi sasvim nov izvor, na primer fajl, upitnik nema odgovarajući <code>From</code>:</p>
        <pre><code>error[E0277]: \`?\` couldn't convert the error to \`PayError\`
  note: \`PayError\` needs to implement \`From&lt;std::io::Error&gt;\`</code></pre>
        <p>To važi samo dok nema grane <code>_</code>. Ona vraća na ponašanje teksta: sve novo ode u jedan koš.</p>`],
      ["Display i source dele posao", `
        <p><code>Display</code> govori samo za svoj sloj: <code>banka nije naplatila</code>. Zašto nije, kaže <code>source()</code>, koji vraća unutrašnju grešku. Dokumentacija traži da uzrok bude na <b>jednom</b> od ta dva mesta, ne na oba; inače ispis celog lanca istu rečenicu ponovi dvaput.</p>
        <p>Pazi na posledicu: ko ispiše samo <code>{error}</code>, video je samo gornju rečenicu. Za dnevnik treba proći ceo lanac.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>impl Error for BankError {}</code></b> sme da bude prazan: sve metode imaju podrazumevani oblik, a traže se <code>Debug</code> i <code>Display</code>.</li>
        <li><b><code>&amp;(dyn Error + 'static)</code>.</b> <code>'static</code> znači da greška ne drži pozajmice, i bez toga <code>downcast_ref</code> nad uzrokom ne bi radio.</li>
        <li><b><code>From</code> samo kad je značenje jedno.</b> Ako se broj čita na dva mesta, jedan <code>From&lt;ParseIntError&gt;</code> ne zna koje je od njih. Tada ide <code>map_err(PayError::Amount)</code>.</li></ul>`],
      ["Koliko varijanti", `
        <p>Varijanta je opravdana kad neko zbog nje radi nešto drugo, ili kad drži podatak koji nekome treba. Dve greške sa istom reakcijom i bez razlike u podacima mogu da budu jedna. Enum koji prepisuje sve moguće greške svih biblioteka ispod sebe samo prebaci posao na pozivaoca.</p>`],
      ["Zamke", `
        <ul><li><b>Jedan enum za ceo program.</b> Svaka funkcija tada „može“ da vrati trideset grešaka, od kojih dvadeset osam nikad ne vraća, i <code>match</code> gubi smisao. Bolje po jedan za svaki sloj ili modul.</li>
        <li><b>Varijanta <code>Other(String)</code>.</b> Vrata kroz koja se tekst vraća. Posle nekoliko meseci u njoj je sve zanimljivo.</li>
        <li><b>Tuđi tip u javnom enumu.</b> <code>Amount(ParseIntError)</code> je bezbedno, jer je iz standardne biblioteke. Tip iz paketa koji koristiš iznutra postaje deo tvog javnog ugovora, pa se paket teško menja.</li></ul>`],
    ],
    frames: (input) => flow(input, TYPED, false, { hl: ["pub enum PayError {"], say: `Desno je ceo spisak mogućih grešaka. Nije ga sastavio pozivalac, nego piše u tipu, i prevodilac proverava da nijedna ne fali.` }, (t) => {
      const bad = trace(input, true);
      return { hl: [") -> Result<u32, PayError> {"], say: `Ishodi su tačni, poziva banci: ${code(t.calls)}.${bad.calls > t.calls ? ` Sa tekstom ih je na istom ulazu bilo ${code(bad.calls)}.` : ""} Da se sutra doda nova greška, ${code("settle")} se ne bi preveo dok se i za nju ne odluči.` };
    }),
    draw: draw(TYPED),
  };

  const compare = {
    verdictTitle: "Izabrano: enum sa From i source",
    verdict: () => `<p>Pozivalac ovde na četiri greške reaguje na tri načina, pa greška nije poruka nego <b>podatak</b>. Kutija i enum daju tačan ishod uvek, a tekst samo dok se dve rečenice ne poklope u jednoj reči. Između kutije i enuma odlučuje ko vodi spisak: kod kutije pozivalac, po sećanju, a kod enuma prevodilac.</p>
      <ul><li><b>Gde izabrano gubi:</b> u količini koda. Samo <code>PayError</code>, bez <code>BankError</code>, ima oko 30 redova koji ništa ne odlučuju. Za alat koji grešku ispiše i stane to je višak, i <code>Box&lt;dyn Error&gt;</code> je bolji izbor.</li>
      <li><b>I gde još:</b> u javnoj biblioteci svaka nova varijanta lomi tuđ kod. Zato tamo ide <code>#[non_exhaustive]</code>, ali se time odričeš baš onog upozorenja zbog koga je enum izabran.</li>
      <li><b>Mešavina je uobičajena:</b> enumi u slojevima gde se odlučuje, a <code>Box&lt;dyn Error&gt;</code> u <code>main</code>. Upitnik pretvara jedno u drugo bez dodatnog koda.</li>
      <li><b>Brzina nije merena.</b> O izboru odlučuje ispravnost, a ovde je i ona merljiva: suvišni pozivi banci se vide u ishodu.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>String</th><th>Box&lt;dyn Error&gt;</th><th>enum</th></tr></thead><tbody>
        <tr><td>banka dobija novu grešku, „nema dovoljno novca“</td><td>prevodi se; padne u <code>_</code> ili pogodi tuđu reč</td><td><code>E0004</code> tamo gde je <code>match</code> nad <code>BankError</code></td><td><code>E0004</code></td></tr>
        <tr><td><code>pay</code> počinje da čita i fajl</td><td>još jedan <code>map_err</code>; pozivalac ne sazna</td><td>prevodi se; padne u <code>None</code></td><td><code>E0277</code> dok se ne doda varijanta, pa <code>E0004</code></td></tr>
        <tr><td>ulepšaj ili prevedi poruke</td><td>menja ponašanje</td><td>samo <code>Display</code></td><td>samo <code>Display</code></td></tr>
        <tr><td>dodaj broj uplate uz grešku</td><td><code>format!</code></td><td>omotač, i svi <code>downcast</code> prestanu da rade</td><td>polje u varijanti</td></tr>
        <tr><td>u dnevnik ceo lanac uzroka</td><td>samo ono što je zalepljeno u tekst</td><td>petlja kroz <code>source</code></td><td>petlja kroz <code>source</code></td></tr>
        <tr><td>naplata u drugoj niti</td><td>radi</td><td>dodaj <code>+ Send + Sync</code> u svaki potpis</td><td>radi</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>mpsc::TryRecvError</code></b> ima dve varijante, <code>Empty</code> i <code>Disconnected</code>. Posle prve vredi pitati ponovo, posle druge ne vredi nikad. To je ovaj zadatak u dve reči.</li>
        <li><b><code>io::Error</code></b> je drugačiji spoj: jedna struktura, a u njoj <code>ErrorKind</code> za odlučivanje i, po potrebi, original u kutiji. <code>ErrorKind</code> je <code>#[non_exhaustive]</code>.</li>
        <li><b><code>ParseIntError</code></b> svoj razlog daje metodom <code>kind()</code>: prazno, nije cifra, preveliko.</li>
        <li><b><code>FromUtf8Error</code></b> vraća i ulazne podatke, metodom <code>into_bytes</code>. Greška sme da nosi sve što pozivaocu treba da nastavi.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Paket <code>thiserror</code>.</b> Makro koji od oznaka iznad varijanti napravi <code>Display</code>, <code>From</code> i <code>source</code>. Rezultat je isti oblik kao treće rešenje, samo bez ručnog pisanja. Nije isproban ovde.</li>
        <li><b>Paket <code>anyhow</code>.</b> Razrađeno drugo rešenje za programe: jedan tip za sve greške, sa dodavanjem konteksta. Nije isproban ovde.</li>
        <li><b>Brojčane oznake.</b> <code>Err(17)</code>. Pozivalac može da grana, ali prevodilac ne zna spisak, a broj ne kaže ništa čoveku.</li>
        <li><b>Struktura sa poljem <code>kind</code>.</b> Oblik koji koristi <code>io::Error</code>. Vredi kad su i broj uplate i vreme potrebni uz svaku vrstu greške, pa bi se u enumu ponavljali.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const LAYER = { num: { x: 40, y: 190, w: 180, h: 56 }, bank: { x: 540, y: 190, w: 180, h: 56 }, pay: { x: 270, y: 100, w: 220, h: 62 }, top: { x: 270, y: 14, w: 220, h: 48 } };
  const layers = {
    label: "Svaki sloj govori svojim greškama", height: 262,
    frames: () => [
      { on: 0, say: "Dole su greške nižih slojeva. <code>ParseIntError</code> je iz biblioteke, <code>BankError</code> je naš. Ne znaju jedna za drugu." },
      { on: 1, say: "Prvi <code>From</code>: upitnik posle <code>parse</code> pravi <code>PayError::Amount</code>, a original ostaje unutra." },
      { on: 2, say: "Drugi <code>From</code>: upitnik posle <code>charge</code> pravi <code>PayError::Bank</code>. Za pozivaoca postoji samo jedan tip." },
      { on: 3, say: "<code>settle</code> odlučuje po varijanti. O bankama i brojevima ne zna ništa sem onoga što piše u <code>PayError</code>." },
      { on: 4, say: "Dnevnik ide obrnutim putem: kroz <code>source()</code> silazi do prvobitnog uzroka. Gore za odluku, dole za objašnjenje." },
    ],
    draw(f) {
      const { num, bank, pay, top } = LAYER, up = (i) => (f.on === i ? "active" : f.on === 4 ? "dim" : f.on > i ? "seen" : "idle");
      const m = [...box("n", num, "ParseIntError", { lines: ["iz biblioteke"], state: f.on === 0 || f.on === 1 ? "active" : "seen" }), ...box("b", bank, "BankError", { lines: ["naš niži sloj"], state: f.on === 0 || f.on === 2 ? "active" : f.on === 4 ? "found" : "seen" }),
        ...box("p", pay, "PayError", { lines: ["Amount(…), Bank(…)"], state: f.on === 1 || f.on === 2 ? "active" : f.on ? "seen" : "idle" }), ...box("t", top, "settle", { state: f.on === 3 ? "active" : "idle" }),
        ...wire("w1", num, pay, { state: up(1) }), ...wire("w2", bank, pay, { state: up(2) }), ...wire("w3", pay, top, { state: up(3) }),
        mark.text("f1", 112, 150, "From + ?", { size: 13 }), mark.text("f2", 590, 150, f.on === 4 ? "source()" : "From + ?", { size: 13, cls: f.on === 4 ? "strong" : undefined })];
      if (f.on === 4) m.push(mark.link("s", 494, 142, 570, 187, { arrow: true, state: "found" }));
      return m;
    },
  };
  const CH = [["PayError::Bank", "banka nije naplatila"], ["BankError::Timeout", "vreme je isteklo"], ["None", "nema dubljeg uzroka"]];
  const chain = {
    label: "Petlja kroz source ispisuje ceo uzrok", height: 210,
    frames: () => [
      { n: 1, say: "Običan ispis, <code>{error}</code>, daje samo rečenicu gornjeg sloja. Za kupca je dovoljna, za onoga ko traži kvar nije." },
      { n: 2, say: "<code>error.source()</code> vraća ono što je unutra, opet kao <code>&amp;dyn Error</code>. Njegova rečenica se dopisuje iza dvotačke." },
      { n: 3, say: "Isto pitanje postavljeno unutrašnjoj grešci vraća <code>None</code>, jer ona nema svoj uzrok. Petlja staje." },
      { n: 3, twice: true, say: "Zamka: ako <code>Display</code> gornjeg sloja već navede uzrok, petlja ga ispiše dvaput. Zato uzrok stoji ili u rečenici ili u <code>source</code>." },
    ],
    draw(f) {
      const r = (i) => ({ x: 10 + i * 262, y: 34, w: 216, h: 60 }), m = [label("l", 10, 130, "u dnevniku")];
      CH.forEach(([a, b], i) => {
        m.push(...box(`c${i}`, r(i), a, { lines: [b], state: i >= f.n ? "ghost" : i === f.n - 1 && !f.twice ? "active" : "seen" }));
        if (i) m.push(...wire(`w${i}`, r(i - 1), r(i), { state: i < f.n ? "active" : "ghost" }));
      });
      const line = f.twice ? "banka nije naplatila: vreme je isteklo: vreme je isteklo" : f.n === 1 ? "banka nije naplatila" : "banka nije naplatila: vreme je isteklo";
      m.push(mark.cell("log", 10, 142, 740, 44, line, { size: 15, state: f.twice ? "compare" : f.n === 3 ? "found" : "active" }));
      return m;
    },
  };
  const meaning = {
    label: "Dva broja, jedna vrsta greške", height: 250,
    frames: () => [
      { on: 0, say: "Uplata sada čita dva broja: iznos i broj računa. Oba čitanja vraćaju <code>ParseIntError</code>." },
      { on: 1, say: "Jedan <code>From&lt;ParseIntError&gt;</code> obe greške pretvori u <code>Amount</code>. Slovo u broju računa se prijavi kao loš iznos, i kupac ispravlja pogrešno polje." },
      { on: 2, say: "Drugi <code>From</code> za isti tip ne može: <code>E0119</code>. Po samoj vrsti greške se ne vidi odakle je stigla." },
      { on: 3, say: "To zna samo mesto poziva. <code>map_err(PayError::Account)</code> bira varijantu tamo, a <code>From</code> se za ovaj tip ne piše." },
    ],
    draw(f) {
      const A = { x: 16, y: 40, w: 210, h: 48 }, B = { x: 16, y: 150, w: 210, h: 48 }, F = { x: 290, y: 95, w: 170, h: 48 }, V = { x: 540, y: 40, w: 200, h: 48 }, W = { x: 540, y: 150, w: 200, h: 48 };
      const m = [...box("a", A, "amount.parse()", { state: "active" }), ...box("b", B, "account.parse()", { state: "active" }), ...box("v", V, "Amount", { state: f.on ? "found" : "idle" }), ...box("w", W, "Account", { state: f.on === 3 ? "found" : "idle" })];
      if (f.on === 1 || f.on === 2) {
        m.push(...box("f", F, f.on === 1 ? "jedan From" : "dva From", { lines: f.on === 2 ? ["E0119"] : [], state: f.on === 2 ? "compare" : "active" }), ...wire("a1", A, F, { state: "active" }), ...wire("b1", B, F, { state: "compare" }));
        if (f.on === 1) m.push(...wire("f1", F, V, { state: "compare" }));
      }
      if (f.on === 3) m.push(...wire("a2", A, V, { label: "map_err(Amount)", state: "active" }), ...wire("b2", B, W, { label: "map_err(Account)", state: "active" }));
      m.push(mark.text("t", 380, 234, ["ko je pogrešio?", "račun prijavljen kao iznos", "ne prevodi se", "svaka greška na svom mestu"][f.on], { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };
  const wrapped = {
    label: "Šta downcast_ref vidi posle omotavanja", height: 240,
    frames: () => [
      { on: 0, say: "U kutiji je <code>BankError</code>. Pitanje <code>downcast_ref::&lt;BankError&gt;()</code> vraća <code>Some</code>, i naplata se ponavlja." },
      { on: 1, say: "Neko u srednjem sloju doda korisnu rečenicu, <code>uplata 17</code>. Za to mu treba nov tip, <code>Context</code>, koji grešku drži unutra." },
      { on: 2, say: "Isto pitanje, isti red koda, a odgovor je sada <code>None</code>: u kutiji je <code>Context</code>. Kašnjenje banke se od danas odbija kao nepoznata greška." },
      { on: 3, say: "Spas je petlja: pitaj redom svaki <code>source</code>. Radi, ali svako mesto koje odlučuje mora da je se seti." },
    ],
    draw(f) {
      const m = [mark.cell("o", 20, 30, 400, 170, "", { state: f.on === 2 ? "compare" : "idle" }), mark.text("ot", 36, 54, "Box<dyn Error>", { size: 14, cls: "strong" })];
      if (f.on) m.push(mark.cell("c", 40, 68, 360, 116, "", { state: f.on === 2 ? "compare" : f.on === 1 ? "active" : "seen" }), mark.text("ct", 56, 92, "Context: „uplata 17“", { size: 14 }));
      m.push(mark.cell("b", 70, 110, 300, 52, "BankError::Timeout", { size: 14, state: f.on === 0 || f.on === 3 ? "found" : "seen" }));
      m.push(label("l", 470, 50, f.on === 3 ? "kroz source()" : "downcast_ref"), mark.cell("r", 470, 66, 270, 48, ["Some(Timeout)", "još niko ne pita", "None", "Some(Timeout)"][f.on], { size: 15, state: ["found", "idle", "compare", "found"][f.on] }),
        mark.text("rt", 605, 150, ["ponovi naplatu", "", "odbij uplatu", "ponovi naplatu"][f.on], { size: 15, cls: "strong", anchor: "middle" }));
      return m;
    },
  };
  const NEWS = [["String", "prevodi se", "pogodi tuđu reč ili _"], ["Box, match nad BankError", "E0004", "odluka mora da se napiše"], ["enum, bez grane _", "E0004", "odluka mora da se napiše"], ["enum, sa granom _", "prevodi se", "padne u _"], ["#[non_exhaustive]", "prevodi se", "_ je obavezan spolja"]];
  const news = {
    label: "BankError dobija NoFunds: ko to primeti", height: 280,
    frames: () => [
      { on: 0, say: "Banka uvodi novu grešku, „nema dovoljno novca“. Pozivalac koji čita tekst se prevodi bez reči, i odluka zavisi od toga kako poruka glasi." },
      { on: 1, say: "Kutija se ovde drži dobro: posle <code>downcast_ref</code> sledi <code>match</code> nad pravim enumom, pa prevodilac traži novu granu." },
      { on: 2, say: "Enum do kraja, od potpisa do odluke. Prevođenje staje na svakom mestu gde se o greškama odlučuje." },
      { on: 3, say: "Jedna grana <code>_</code> poništi celu korist. Zgodna je dok se piše, a nova greška posle nje prolazi neprimećeno." },
      { on: 4, say: "Uz <code>#[non_exhaustive]</code> drugi paketi <b>moraju</b> da imaju <code>_</code>. Njihov kod se ne lomi kad dodaš varijantu, ali za nju i ne saznaju. U svom paketu oznaka ne menja ništa." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "pozivalac"), label("h1", 296, 26, "prevodilac"), label("h2", 480, 26, "nova greška")];
      NEWS.forEach(([a, b, c], i) => {
        const y = 38 + i * 47, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 260, 36, a, { size: 13, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`b${i}`, 296, y, 160, 36, b, { size: 13, state: b === "E0004" ? "found" : "compare" }), mark.cell(`c${i}`, 480, y, 268, 36, c, { size: 13, state: on ? "active" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Error enum instead of String errors", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Greška kao enum sa From i source: pozivalac bira reakciju po varijanti, a ne po rečima u poruci.",
    input: {
      fields: [{ id: "pays", label: "uplate", size: 46 }, { id: "late", label: "banka kasni", size: 3 }],
      presets: [
        { label: "Istekla kartica i spora banka", values: { pays: "120 važi, 12O važi, 90 istekla, 60 ukradena", late: "1" } },
        { label: "Sve prolazi", values: { pays: "120 važi, 35 važi, 90 važi", late: "0" } },
        { label: "Banka ne odgovara", values: { pays: "120 važi, 35 važi", late: "4" } },
        { label: "Tri istekle", values: { pays: "10 istekla, 20 istekla, 30 istekla", late: "0" } },
        { label: "Samo loši iznosi", values: { pays: "l5 važi, 4O istekla, 1OO ukradena", late: "2" } },
      ],
      parse({ pays, late }) {
        if (!/^\s*\d\s*$/.test(late)) throw new Error("Banka kasni na prvih 0 do 9 poziva.");
        const all = pays.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^([0-9OIl]{1,4})\s+(važi|istekla|ukradena)$/.exec(t);
          if (!hit) throw new Error(`„${t}“: piši iznos (do 4 znaka; O, I i l su česte greške u kucanju) i karticu: važi, istekla ili ukradena.`);
          return { amount: hit[1], card: hit[2] };
        });
        if (!all.length || all.length > 4) throw new Error("Za prikaz: od 1 do 4 uplate.");
        return { pays: all, late: Number(late) };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n);
        return { late: int(5), pays: Array.from({ length: 1 + int(4) }, () => ({ amount: ["12O", "l5"][int(8)] ?? String(1 + int(900)), card: Object.keys(CARD)[int(3)] })) };
      },
      // Tekst isteklu karticu zaista ponavlja do tri puta, pa se od njega to i traži.
      valid({ pays, late }, answer, scene) {
        let calls = 0;
        const out = pays.map(({ amount, card }) => {
          if (/\D/.test(amount)) return `${amount}: ispravi iznos`;
          for (let i = 0; i < 3; i++) {
            calls++;
            if (calls <= late) continue;
            if (card === "važi") return `${amount}: plaćeno`;
            if (card === "ukradena") return `${amount}: odbijeno`;
            if (scene.id !== "tekst") return `${amount}: druga kartica`;
          }
          return `${amount}: kasnije`;
        });
        return answer === `${out.join(", ")}; poziva: ${calls}`;
      },
    },
    scenes: [task, text, boxed, typed],
    compare,
    deep: {
      title: "Error enum instead of String errors, dublje",
      figures: { "Struktura": layers, "Rešenje": chain, "Jedna vrsta, dva značenja": meaning, "Omotač sakrije vrstu": wrapped, "Nova greška i #[non_exhaustive]": news },
      article: [
        ["Problem", `
          <p>Greška ima dva čitaoca. Čovek hoće rečenicu, a program hoće da zna šta da uradi. Kad im se da isti tekst, program mora da čita rečenicu napisanu za čoveka, i svaka njena izmena postaje izmena ponašanja.</p>`],
        ["Rešenje", `
          <p>Razdvoji ih. Varijanta je za program, <code>Display</code> za čoveka, a <code>source</code> za onoga ko traži kvar. Sve troje čuva ista vrednost, pa niko ne mora da bira šta će izgubiti.</p>
          <p>Petlja za dnevnik ima nekoliko redova i radi za svaku grešku, i tuđu:</p>
          <pre><code>let mut line = error.to_string();
let mut cause = error.source();
while let Some(inner) = cause {
    line += &amp;format!(": {inner}");
    cause = inner.source();
}</code></pre>`],
        ["Analogija", `
          <p>Pošta vraća paket. Na njemu može rukom da piše „nismo mogli, čovek se iselio davno, izgleda“, i neko to mora da pročita i protumači. Ili je na nalepnici štiklirano jedno od četiri polja: odselio se, nepotpuna adresa, odbio prijem, nije bio kod kuće. Iz štikliranog polja mašina zna da li paket ide ponovo na isti put. Rukom pisana beleška i dalje može da stoji pored, za ljude.</p>`],
        ["Struktura", `
          <ul><li><b>Greška nižeg sloja</b>, <code>BankError</code> i <code>ParseIntError</code>: zna šta se desilo.</li>
          <li><b>Greška ovog sloja</b>, <code>PayError</code>: jedna varijanta po izvoru, sa originalom unutra.</li>
          <li><b><code>From</code></b>: prevod koji upitnik zove sam.</li>
          <li><b><code>Display</code></b>: jedna rečenica, samo za ovaj sloj.</li>
          <li><b><code>source</code></b>: veza ka uzroku.</li>
          <li><b>Pozivalac</b>, <code>settle</code>: <code>match</code> bez grane <code>_</code>.</li></ul>`],
        ["Jedna vrsta, dva značenja", `
          <p><code>From</code> bira varijantu po <b>tipu</b> uzroka. Dok svaki tip dolazi sa jednog mesta, to je dovoljno. Kad isti tip dolazi sa dva, jedan <code>From</code> tiho spoji dva značenja, a dva se ne prevode. Varijanta je i obična funkcija, pa se piše kratko: <code>.map_err(PayError::Amount)?</code>. Test <code>map_err_picks_the_variant</code> proverava oba mesta.</p>
          <p>Isto važi za <code>io::Error</code>: „nema podešavanja“ i „nema mesta na disku“ su isti tip, a retko traže istu reakciju.</p>`],
        ["Omotač sakrije vrstu", `
          <p><code>downcast_ref</code> gleda samo spoljni tip. Zato je dodavanje konteksta, inače dobar običaj, kod <code>Box&lt;dyn Error&gt;</code> izmena koja lomi pozivaoce, a prevodilac je ne vidi. Test <code>wrapping_hides_the_type_from_downcast</code> pokazuje i kvar i spas kroz <code>source</code>.</p>
          <p>Kod enuma je dodavanje konteksta novo polje u varijanti, na primer <code>Bank { payment: u32, cause: BankError }</code>. Svaki obrazac koji je više ne opisuje tačno prestane da se prevodi.</p>`],
        ["Nova greška i #[non_exhaustive]", `
          <p>Enum u javnoj biblioteci je obećanje: ovo su sve greške. Dodavanje varijante ga krši i lomi tuđe <code>match</code> izraze. Oznaka <code>#[non_exhaustive]</code> unapred kaže da spisak nije konačan, pa je grana <code>_</code> van tog paketa obavezna. <code>lib.rs</code> to proverava na <code>std::num::IntErrorKind</code>: i sa svih pet varijanti, bez <code>_</code> se ne prevodi.</p>
          <p>U sopstvenom programu je nemoj stavljati. Tu je prekid prevođenja ono što hoćeš.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Bar jedan pozivalac na različite greške reaguje različito.</li>
          <li>Funkcija je deo biblioteke ili sloja koji drugi zovu, pa ne znaš šta će im trebati.</li>
          <li>Testovi treba da provere <i>koja</i> se greška desila. <code>assert_eq!</code> nad varijantom ne puca kad se popravi tekst.</li></ul>
          <p>Ne treba kad se greška samo ispiše i program stane.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>contains</code>, <code>starts_with</code> i <code>==</code> nad tekstom greške. Svako takvo mesto je pozivalac koji odlučuje.</li>
          <li>Za svaku reakciju napiši varijantu. Podatak koji je bio u rečenici postaje polje.</li>
          <li>Dodaj <code>Debug</code>, <code>Display</code> i <code>Error</code>, a u <code>source</code> vrati unutrašnju grešku.</li>
          <li>Napiši <code>From</code> za svaki uzrok koji dolazi sa jednog mesta, a <code>map_err</code> za ostale.</li>
          <li>Promeni potpis. Prevodilac sada nabraja mesta koja treba srediti.</li>
          <li>U <code>match</code> kod pozivaoca nemoj pisati <code>_</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> poruka se sme menjati i prevoditi, jer po njoj niko ne odlučuje.</li>
          <li><b>Za:</b> potpis je spisak onoga što može da krene loše, i uvek je tačan.</li>
          <li><b>Protiv:</b> za svaki sloj isti sitni kod: <code>From</code>, <code>Display</code>, <code>source</code>.</li>
          <li><b>Protiv:</b> varijanta kaže <i>šta</i>, ali ne i <i>gde</i>. Ako <code>pay</code> zoveš sa tri mesta, greška ne zna sa kog je.</li>
          <li><b>Protiv:</b> velika varijanta povećava <code>Result</code> i na uspešnom putu, jer enum zauzima koliko njegov najveći član. Clippy to javlja kao <code>result_large_err</code>; lek je <code>Box</code> oko tog člana.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: kako greška nosi i ono što se radilo na svakom sloju.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kako greška uopšte stigne do pozivaoca. Ova stranica nastavlja odatle.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: zašto grana <code>_</code> poništava korist.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: iznos koji je već broj ne može kasnije da bude loš iznos.</li>
          <li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: šta se dešava sa pozajmljenim kad upitnik izađe ranije.</li>
          <li><a href="../../concepts/enum.html"><b>Enum</b></a> i <a href="../../concepts/operator-upitnik.html"><b>Operator ?</b></a>: osnove na kojima ovo stoji.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: šta ne spada u spisak grešaka, jer je greška u programu.</li><li><a href="../../memory/box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: šta stoji iza <code>dyn Error</code> i kako <code>downcast</code> nađe tip.</li><li><a href="../from_errors/index.html"><b>From for errors instead of map_err</b></a>: za koju grešku napisati <code>From</code>, a za koju ga namerno izostaviti.</li><li><a href="../return_input_on_error/index.html"><b>Return the input on failure</b></a>: greška koja uz razlog vrati i vrednost koja nije primljena.</li><li><a href="../non_exhaustive/index.html"><b>#[non_exhaustive]</b></a>: kako enum grešaka raste, a da tuđ kod ne pukne.</li><li><a href="../exit_code/index.html"><b>ExitCode instead of process::exit</b></a>: varijante greške prevedene u izlazne kodove, u jednom <code>match</code>-u.</li><li><a href="../enum_not_any/index.html"><b>Enum instead of Any</b></a>: isto pitanje van grešaka: <code>downcast_ref</code> nad događajima, i ostava u kojoj <code>Any</code> ima smisla.</li><li><a href="../error_kind/index.html"><b>Opaque error with kind()</b></a>: kad enum postane javan u biblioteci, tuđi tip u varijanti je obećan, pa se ne može zameniti bez lomljenja tuđeg koda.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/error/trait.Error.html" target="_blank" rel="noopener">std::error::Error</a>, <a href="https://doc.rust-lang.org/std/convert/trait.From.html" target="_blank" rel="noopener">From</a>, <a href="https://doc.rust-lang.org/std/num/enum.IntErrorKind.html" target="_blank" rel="noopener">IntErrorKind</a>, <a href="https://doc.rust-lang.org/std/sync/mpsc/enum.TryRecvError.html" target="_blank" rel="noopener">TryRecvError</a>, atribut <a href="https://doc.rust-lang.org/reference/attributes/type_system.html#the-non_exhaustive-attribute" target="_blank" rel="noopener">non_exhaustive</a> i savet o tipovima grešaka, <a href="https://rust-lang.github.io/api-guidelines/interoperability.html#c-good-err" target="_blank" rel="noopener">C-GOOD-ERR</a>.</p>`],
      ],
    },
  });
})();
