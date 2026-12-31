// Parse, don't validate: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const GATES = ["form", "desk", "file"], WHO = { form: "sa sajta", desk: "od podrške", file: "iz fajla" };
  /** Isto pravilo kao Email::parse: zašto adresa nije ispravna, ili null kad jeste. */
  const reason = (t) => {
    const i = t.indexOf("@");
    if (i < 0) return { text: "nema @", kind: "MissingAt", hl: "parts.ok_or(EmailError::MissingAt)?" };
    if (i === 0) return { text: "prazno ispred @", kind: "EmptyUser", hl: "return Err(EmailError::EmptyUser);" };
    if (i === t.length - 1) return { text: "prazno iza @", kind: "EmptyServer", hl: "return Err(EmailError::EmptyServer);" };
    return t.includes("@", i + 1) ? { text: "više od jednog @", kind: "ExtraAt", hl: "return Err(EmailError::ExtraAt);" } : null;
  };
  /** Ono iza prvog znaka @, kao split_once; null kad znaka nema. */
  const server = (t) => (t.includes("@") ? t.slice(t.indexOf("@") + 1) : null);

  const rowY = (i) => 44 + i * 48, gateY = (g) => 44 + GATES.indexOf(g) * 82;
  /** Levo adrese koje stižu, pa tri ulaza, spisak u programu i noćno slanje. */
  const board = (f, input, gateLines, type) => {
    const kept = f.kept ?? [], m = [label("l1", 16, 30, "stiže"), label("l2", 256, 30, "ulaz")];
    if (!f.error) m.push(label("l3", 470, 30, type), label("l4", 632, 30, "noćno slanje"));
    input.items.forEach((it, i) => m.push(...box(`i${i}`, { x: 16, y: rowY(i), w: 190, h: 38 }, `${it.gate}: ${it.text}`, { size: 13, state: i === f.at ? "active" : i < (f.seen ?? 0) ? "seen" : "idle" })));
    GATES.forEach((g) => {
      const on = f.gate === g, b = { x: 256, y: gateY(g), w: 166, h: 62 };
      m.push(...box(`g${g}`, b, `from_${g}`, { size: 15, lines: [on && f.verdict ? f.verdict : gateLines[g]], state: on ? (f.bad ? "compare" : "active") : "idle" }));
    });
    if (f.at != null) m.push(mark.link("in", 209, rowY(f.at) + 19, 252, gateY(f.gate) + 31, { arrow: true, state: f.bad ? "compare" : "active" }));
    if (f.error) {
      const b = { x: 470, y: 208, w: 276, h: 62 };
      m.push(...box("err", b, f.error[0], { lines: [f.error[1]], size: 15, state: f.error[2] ?? "compare" }), ...wire("ew", { x: 256, y: 208, w: 166, h: 62 }, b, { state: f.error[2] ? "active" : "compare" }));
    }
    kept.forEach((k, i) => {
      const done = f.out?.[i];
      m.push(mark.cell(`k${i}`, 470, rowY(i), 134, 38, k.text, { size: 13, state: f.fresh && i === kept.length - 1 ? (k.wrong ? "compare" : "found") : f.now === i ? "active" : "idle" }));
      if (done) m.push(mark.cell(`o${i}`, 640, rowY(i), 106, 38, done.text, { size: 13, state: done.state }));
    });
    if (f.fresh) m.push(mark.link("put", 425, gateY(f.gate) + 31, 466, rowY(kept.length - 1) + 19, { arrow: true, state: "active" }));
    if (f.now != null) m.push(mark.link("go", 607, rowY(f.now) + 19, 636, rowY(f.now) + 19, { arrow: true, state: f.out[f.now].state === "compare" ? "compare" : "active" }));
    if (f.sum) m.push(mark.text("sum", 16, 314, f.sum, { size: 15, cls: "strong" }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li je ova adresa već proverena?", height: 330,
    lead: "Adrese stižu kroz tri ulaza: obrazac na sajtu, radnik podrške i uvoz iz fajla. Poruke se šalju tek noću, na server koji piše iza znaka <code>@</code>.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaka adresa dolazi kao običan tekst, kroz <code>form</code>, <code>desk</code> ili <code>file</code>. Ispravne treba sačuvati, a noću svakoj poslati poruku. Neispravna adresa ne sme da spreči slanje ostalima, i za nju neko treba da sazna dok još može da je popravi.</p>`],
      ["Pravilo je namerno prosto", `
        <p>Adresa je ovde ispravna kad ima <b>tačno jedno <code>@</code> i nešto sa obe strane</b>. Pravi standard dozvoljava mnogo neobičnije adrese, a ovo pravilo propušta i neke koje ne postoje. Za stranicu je to dovoljno: tema nije kako se prepoznaje adresa, nego <b>gde ostaje zapisano da je prepoznata</b>. Da li adresa zaista radi, ionako se sazna tek kad na nju stigne poruka za potvrdu.</p>`],
      ["Pravo pitanje", `
        <p>Između ulaza i slanja prođe ceo dan i nekoliko funkcija. Ko piše noćno slanje, dobija <code>String</code>. Da li je taj tekst neko već proverio? Iz tipa se to ne vidi, pa ostaju dve mogućnosti: verovati, ili proveravati ponovo.</p>`],
    ],
    frames({ items }) {
      const f = [{ n: 0, say: `Broj adresa koje stižu kroz tri ulaza: ${code(items.length)}. Svaka je običan tekst, a noću na svaku treba poslati poruku.` }];
      items.forEach((it, i) => {
        const r = reason(it.text);
        f.push({ n: i + 1, at: i, say: r ? `${code(it.text)} ${WHO[it.gate]}: ${r.text}. ${server(it.text) == null ? "Ne zna se ni kom serveru bi poruka išla." : "Na takvu adresu poruka ne može da stigne."}` : `${code(it.text)} ${WHO[it.gate]}: poruka ide serveru ${code(server(it.text))}.` });
      });
      const bad = items.filter((it) => reason(it.text)).length, ans = `ispravnih: ${items.length - bad}, neispravnih: ${bad}`;
      f.push({ n: items.length, type: true, say: `Program sve to čuva kao ${code("String")}. Ispravna i neispravna adresa imaju <b>isti tip</b>.` });
      f.push({ n: items.length, type: true, ask: true, sum: "noću niko ne zna šta je već provereno", say: `Nekoliko sati kasnije, funkcija koja šalje dobije samo ${code("String")}. Da je provera i urađena, <b>nigde ne piše da jeste</b>.` });
      f.push({ n: items.length, type: true, ask: true, sum: ans, done: true, answer: ans, say: bad ? `Neispravnih adresa: ${code(bad)}. Treba ih zaustaviti dok je onaj ko ih je uneo još tu, a ne noću.` : `Ovaj put su sve ispravne. Program mora da bude spreman i za dan kad nisu.` });
      return f;
    },
    draw(f, { items }) {
      const m = [label("l1", 16, 30, "stiže"), label("l2", 230, 30, "ispred @"), label("l3", 376, 30, "iza @, server"), label("l4", 530, 30, "tip"), label("l5", 630, 30, "proverena?")];
      items.forEach((it, i) => {
        const r = reason(it.text), s = server(it.text), on = f.at === i, y = rowY(i);
        m.push(...box(`i${i}`, { x: 16, y, w: 190, h: 38 }, `${it.gate}: ${it.text}`, { size: 13, state: on ? "active" : i < f.n ? "seen" : "idle" }));
        if (i < f.n) {
          const state = r ? "compare" : on || f.done ? "found" : "idle";
          m.push(mark.cell(`u${i}`, 230, y, 130, 38, s == null ? "?" : it.text.slice(0, it.text.indexOf("@")) || "prazno", { size: 13, state }), mark.cell(`s${i}`, 376, y, 130, 38, s == null ? "nema @" : s || "prazno", { size: 13, state }));
        }
        if (f.type) m.push(mark.cell(`t${i}`, 530, y, 84, 38, "String", { size: 14, state: f.ask ? "idle" : "active" }));
        if (f.ask) m.push(mark.cell(`q${i}`, 640, y, 60, 38, "?", { size: 16, state: f.done ? "ghost" : "compare" }));
      });
      if (f.sum) m.push(mark.text("sum", 16, 314, f.sum, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. bool ----------
  const CALL = { form: "let ok = is_valid(typed);", desk: "let ok = is_valid(dictated);", file: "self.addresses.push(line.to_string());" };
  const PUSH = { form: "self.addresses.push(typed.to_string());", desk: "self.addresses.push(dictated.to_string());", file: "self.addresses.push(line.to_string());" };
  const bool = {
    id: "bool", tab: "1. is_valid", name: "is_valid() -> bool", file: "with_bool", title: "Provera na svakom ulazu, sem na jednom", height: 330,
    lead: "Funkcija <code>is_valid</code> je tačna i svako može da je pozove. Na trećem ulazu, dodatom kasnije, niko je nije pozvao.",
    pro: "Najmanje koda; dovoljno kad se tekst proveri i potroši na istom mestu", con: "Zaboravljena provera se prevodi, a greška se pokaže daleko od ulaza koji ju je pustio",
    article: [
      ["Šta je ovde pogrešno", `
        <p>Ne sama provera: ona je ispravna i ima test. Problem je što je njen odgovor <code>bool</code>. Vredi do kraja jednog <code>if</code>, a zatim nestane. U spisak ulazi isti <code>String</code> koji je i došao, i od tog trenutka se provereni tekst ne razlikuje od neproverenog.</p>`],
      ["Kako se provera zaboravi", `
        <p>Uvoz iz fajla je napisan mesecima posle ostalih ulaza. Ko ga je pisao, video je da spisak prima <code>String</code>, a imao je baš <code>String</code>. Program se preveo iz prve. Pravilo „pre upisa pozovi <code>is_valid</code>“ postojalo je samo u glavama i u starijem kodu.</p>`],
      ["Zašto pukne baš na pogrešnom mestu", `
        <p>Funkcija <code>server</code> računa na to da <code>@</code> postoji, i to je napisano u <code>expect("adresa je proverena na ulazu")</code>. Kad padne, poruka pokazuje red u slanju. Taj red je u redu; pogrešan je uvoz od juče. Uz to stradaju i svi iza loše adrese, iako su njihove adrese ispravne.</p>`],
      ["Gore od pada", `
        <p>Adresa <code>a@b@c</code> nije ispravna, ali ima <code>@</code>. Slanje tada <b>ne padne</b>, nego pokuša da isporuči serveru <code>b@c</code>. Pogledaj primer „Loša, ali ima @“: program završi uredno, a poruka nije stigla nikome.</p>`],
      ["Kada je bool u redu", `
        <p>Kad se odgovor potroši na licu mesta: boja okvira oko polja dok korisnik kuca, filtriranje spiska koji se odmah ispiše. Nema „kasnije“, pa nema ni šta da se zaboravi.</p>`],
    ],
    frames({ items }) {
      const f = [{ hl: ["pub fn is_valid(text: &str) -> bool {"], say: `${code("is_valid")} kaže da ili ne. Dva ulaza je zovu, a treći, ${code("from_file")}, dodat je kasnije i <b>ne zove je</b>.` }], kept = [];
      items.forEach((it, i) => {
        const r = reason(it.text), file = it.gate === "file";
        if (!file && r) { f.push({ at: i, seen: i, gate: it.gate, bad: true, verdict: "odbijeno", kept: [...kept], hl: [CALL[it.gate]], say: `${code(it.text)} ${WHO[it.gate]}: ${code("is_valid")} vraća ${code("false")}, pa se adresa ne upisuje.` }); return; }
        kept.push({ text: it.text, wrong: !!r, gate: it.gate });
        f.push({ at: i, seen: i, gate: it.gate, bad: !!r, verdict: file ? "niko ne pita" : "true", fresh: true, kept: [...kept], hl: file ? [PUSH.file] : [CALL[it.gate], PUSH[it.gate]], say: !file ? `${code(it.text)} ${WHO[it.gate]}: ${code("true")}. U spisak ulazi isti ${code("String")}, bez traga da je provera urađena.` : r ? `${code(it.text)} ${WHO[it.gate]} upisuje se pravo u spisak. ${items.slice(0, i).some((x) => x.text === it.text && x.gate !== "file") ? "Ista adresa je malopre odbijena na drugom ulazu." : "Nema provere, a program se preveo bez ijedne primedbe."}` : `${code(it.text)} ${WHO[it.gate]} ulazi bez provere. Ovaj put ima sreće: adresa je ispravna.` });
      });
      const out = [], n = items.length, all = [...kept], broken = all.findIndex((k) => server(k.text) == null);
      let lost = 0;
      for (const [i, k] of all.entries()) {
        const s = server(k.text);
        if (s == null) {
          const rest = all.length - i - 1;
          out.push({ text: "panic", state: "compare" });
          f.push({ seen: n, kept: all, now: i, out: [...out], sum: "panic: adresa je proverena na ulazu", hl: ['parts.expect("adresa je proverena na ulazu").1'], say: `Noć je. ${code(k.text)} nema ${code("@")}, pa ${code("expect")} obara slanje. Poruka tvrdi da je adresa proverena.` });
          const ans = `poslato: ${i}, pad kod ${k.text}, bez poruke ostalo: ${rest}`;
          f.push({ seen: n, kept: all, gate: "file", bad: true, verdict: "uzrok je ovde", out: [...out, ...Array.from({ length: rest }, () => ({ text: "nije poslato", state: "compare" }))], sum: ans, answer: ans, hl: [PUSH.file], say: `Poruka o padu pokazuje na slanje, a uzrok je ${code("from_file")}, mnogo ranije. ${rest ? `Broj adresa iza nje koje nisu ni došle na red: ${code(rest)}.` : "Iza nje slučajno nije bilo nikoga."}` });
          return f;
        }
        if (k.wrong) lost++;
        out.push({ text: k.wrong ? "izgubljeno" : "poslato", state: k.wrong ? "compare" : "found" });
        f.push({ seen: n, kept: all, now: i, out: [...out], hl: ["deliver(server(address), address);"], say: k.wrong ? `${code(k.text)} ima ${code("@")}, pa slanje ne padne. Poruka ide serveru ${s ? code(s) : "sa praznim imenom"}, dakle nikome.` : `Noćno slanje: ${code(k.text)} ide serveru ${code(s)}.` });
      }
      const ans = `poslato: ${all.length - lost}, izgubljeno: ${lost}`;
      f.push({ seen: n, kept: all, out, sum: ans, answer: ans, hl: ["pub fn from_file(&mut self, line: &str) -> bool {"], say: lost ? `Izgubljenih poruka: ${code(lost)}, i nigde nema greške. Saznaće se kad se neko požali.` : all.some((k) => k.gate === "file") ? `Sve je prošlo, jer je u fajlu bila sama ispravna adresa. Rupa u ${code("from_file")} i dalje postoji.` : `Sve je prošlo, jer iz fajla ništa nije stiglo. Rupa u ${code("from_file")} čeka prvi uvoz.` });
      return f;
    },
    draw: (f, input) => board(f, input, { form: "zove is_valid", desk: "zove is_valid", file: "bez provere" }, "Vec<String>"),
  };

  // ---------- 2. kod upotrebe ----------
  const atUse = {
    id: "upotreba", tab: "2. Kod upotrebe", name: "Provera kod upotrebe", file: "at_use", title: "Svako proverava ono što je dobio", height: 330,
    lead: "Posle noćnog pada je razumno reći: ne veruj nikome, proveri pre slanja. Program više ne pada, ali loša adresa se otkrije kad je već kasno.",
    pro: "Nijedan ulaz ne može da obori slanje; pravo mesto za uslov koji u međuvremenu može da se promeni", con: "Svaki čitalac ponavlja proveru i sam smišlja šta sa neispravnim, a onaj ko je grešio to ne sazna",
    article: [
      ["Šta je bolje nego malopre", `
        <p>Slanje više ne zavisi od toga da li su svi ulazi uradili svoj deo. Loša adresa se preskoči, a ostali dobiju poruku. Ako ne smeš da diraš tip podatka, ovo je pošten izbor.</p>`],
      ["Šta je i dalje loše", `
        <ul><li><b>Kasno.</b> Radnik podrške je adresu otkucao dok je korisnik bio na vezi. Tada je ispravka bila jedno pitanje. Noću ostaje samo tekst bez znaka <code>@</code>.</li>
        <li><b>Bez porekla.</b> U spisku ne piše kroz koji ulaz je adresa došla.</li>
        <li><b>Više puta.</b> Sutrašnji izveštaj po serverima opet zove <code>server</code>, opet dobija <code>Option</code> i opet mora nešto da uradi sa <code>None</code>. Jedan će preskočiti, drugi upisati prazan tekst.</li></ul>`],
      ["Provera razbacana kroz obradu", `
        <p>Kad se podatak proverava usput, deo posla je već urađen u trenutku kad se naiđe na loš deo. Ako je posao prenos novca, a ne slanje poruka, urađeno treba i vratiti. Tekst na koji se ova stranica oslanja to zove <i>shotgun parsing</i>: provere rasute kroz obradu, u nadi da će bar jedna pogoditi.</p>`],
      ["Kada je baš ovo ispravno", `
        <p>Kad uslov može da prestane da važi između ulaza i upotrebe: da li korisnik još postoji, ima li robe, je li dozvola opozvana. Takva provera <b>mora</b> da bude kod upotrebe, i nijedan tip je ne zamenjuje.</p>`],
    ],
    frames({ items }) {
      const f = [{ hl: ["pub fn add(&mut self, text: &str) {"], say: `Svi ulazi sada samo zovu ${code("add")} i upišu šta su dobili. Proveru radi onaj ko adresu koristi.` }], kept = [], n = items.length;
      items.forEach((it, i) => {
        const r = reason(it.text);
        kept.push({ text: it.text, wrong: !!r });
        f.push({ at: i, seen: i, gate: it.gate, bad: !!r, verdict: "upisano", fresh: true, kept: [...kept], hl: ["self.addresses.push(text.to_string());"], say: !r ? `${code(it.text)} ${WHO[it.gate]} je upisano.` : it.gate === "file" ? `${code(it.text)} ${WHO[it.gate]} je upisano, iako: ${r.text}. Uvoz javlja da je sve prošlo.` : `${code(it.text)} ${WHO[it.gate]} je upisano, iako: ${r.text}. Čovek koji je to kucao ne dobija nikakvu poruku.` });
      });
      const out = [];
      kept.forEach((k, i) => {
        out.push(k.wrong ? { text: "preskočeno", state: "compare" } : { text: "poslato", state: "found" });
        f.push({ seen: n, kept, now: i, out: [...out], hl: [k.wrong ? "None => skipped.push(address.as_str())," : "Some(server) => deliver(server, address),"], say: k.wrong ? `${code("server")} vraća ${code("None")} za ${code(k.text)}. Slanje preskače adresu i ide dalje.` : `${code(k.text)} je ispravno i ide serveru ${code(server(k.text))}.` });
      });
      const bad = kept.filter((k) => k.wrong).length, ans = `poslato: ${n - bad}, preskočeno noću: ${bad}`;
      f.push({ seen: n, kept, out, sum: ans, answer: ans, hl: ["fn server(address: &str) -> Option<&str> {"], say: bad ? `Ništa nije palo, ali preskočenih ima ${code(bad)}. Ne zna se odakle su, a svaka nova funkcija koja čita adrese ponavlja ovo pitanje.` : `Sve je ispravno, a provera je ipak rađena za svaku adresu. Sledeća funkcija koja čita spisak radiće je ponovo.` });
      return f;
    },
    draw: (f, input) => board(f, input, { form: "samo upiše", desk: "samo upiše", file: "samo upiše" }, "Vec<String>"),
  };

  // ---------- 3. tip ----------
  const PARSE = { form: "self.addresses.push(Email::parse(typed)?);", desk: "self.addresses.push(Email::parse(dictated)?);", file: "self.addresses.push(Email::parse(line)?);" };
  const typed = {
    id: "tip", tab: "3. Tip Email", name: "Email::parse() -> Result", file: "with_type", title: "Rezultat provere je nov tip", height: 330, best: true,
    lead: "<code>parse</code> ne vraća „da“, nego <code>Email</code>. Spisak prima samo <code>Email</code>, pa ulaz bez provere ne može ni da se prevede.",
    pro: "Provera se piše jednom i ne može da se zaboravi; funkcije unutra nemaju šta da proveravaju", con: "Nov tip, tip greške i modul oko njih; svuda gde treba običan tekst stoji as_str()",
    article: [
      ["Ideja", `
        <p>Provera i pretvaranje rade isti posao: pogledaju tekst i odluče. Razlika je u onome što ostane posle njih. <code>is_valid</code> vrati <code>bool</code> i zaboravi šta je saznala. <code>parse</code> vrati <code>Email</code>, i taj tip je potvrda koja putuje zajedno sa podatkom.</p>`],
      ["Zašto se ne može zaobići", `
        <p>Polje u <code>Email(String)</code> je privatno za modul <code>email</code>. Van njega ne radi nijedan od tri pokušaja:</p>
        <ul><li>upis teksta u spisak: <code>error[E0308]: mismatched types</code>, uz <code>expected &#96;Email&#96;, found &#96;String&#96;</code>,</li>
        <li><code>Email(line.to_string())</code>: <code>error[E0423]: cannot initialize a tuple struct which contains private fields</code>,</li>
        <li>izmena gotove vrednosti kroz <code>email.0</code>: <code>error[E0616]: field &#96;0&#96; of struct &#96;Email&#96; is private</code>.</li></ul>
        <p>Primeri u <code>lib.rs</code> označeni sa <code>compile_fail</code> pri svakom testiranju potvrđuju da se sva tri odbijaju. Pazi na savet prevodioca kad su tip i uvoz u istom paketu: uz prvu grešku predlaže da tekst umotaš u <code>Email(…)</code>, a uz drugu da polje učiniš javnim. Oba saveta bi srušila baš ono zbog čega tip postoji. Ispravan odgovor je <code>Email::parse</code>.</p>`],
      ["Zašto poseban modul", `
        <p>Privatnost u Rustu važi <b>po modulu</b>, a ne po tipu. Da <code>Email</code> i <code>Contacts</code> stoje u istom modulu, <code>from_file</code> bi smeo da napiše <code>Email(line.to_string())</code> i sve bi se prevelo. I podmoduli modula <code>email</code> vide njegova privatna polja. Zato modul neka bude mali: jedan tip, njegova greška i njegove funkcije. Samo taj kod treba pročitati da bi se verovalo celom programu.</p>`],
      ["Jedan expect je ostao", `
        <p>I ovde <code>server()</code> ima <code>expect</code>, jer prevodilac ne ume sam da zaključi da u tekstu postoji <code>@</code>. Razlika je u tome ko može da ga obori. U prvom rešenju je to bilo koji ulaz, i onaj koji će neko tek napisati. Ovde je to samo kod u istom modulu, nekoliko redova iznad. Ko želi i bez toga, može u <code>Email</code> da čuva i mesto znaka <code>@</code>.</p>`],
      ["Greška na pravom mestu", `
        <p><code>parse</code> vraća <code>Result</code>, pa ulaz dobije razlog dok je onaj ko greši još tu. Radnik podrške odmah vidi „nema @“, a uvoz može da ispiše broj reda. Šta dalje sa tom greškom opisuje <a href="../question_mark/index.html">Question mark instead of unwrap</a>.</p>`],
      ["Zamke", `
        <ul><li><b>Izlaz koji dozvoljava izmenu.</b> Funkcija <code>fn as_mut(&amp;mut self) -&gt; &amp;mut String</code>, ili <code>DerefMut</code> ka tekstu, dozvoli svakome da kaže <code>clear()</code>. Daj samo <code>&amp;str</code>, a izmena neka opet ide kroz <code>parse</code>.</li>
        <li><b><code>#[derive(Default)]</code></b> napravi <code>Email("")</code>, bez ijedne provere. Isto važi za svaki izveden način pravljenja.</li>
        <li><b>serde.</b> Izveden <code>Deserialize</code> popunjava polja pravo iz podataka i ne zna za <code>parse</code>. Lek je <code>#[serde(try_from = "String")]</code> uz <code>TryFrom&lt;String&gt;</code>: serde prvo pročita <code>String</code>, pa pozove tvoje pretvaranje. To piše u <a href="https://serde.rs/container-attrs.html#try_from" target="_blank" rel="noopener">dokumentaciji</a>; paket ovde nije korišćen.</li>
        <li><b>Pravilo koje se menja.</b> Adrese u bazi su prošle staro pravilo. Vidi odeljak „Kad se pravilo promeni“ u tabu „Dublje“.</li></ul>`],
    ],
    frames({ items }) {
      const f = [
        { hl: ["pub struct Email(String);", "addresses: Vec<Email>,"], say: `Spisak više ne prima tekst, nego ${code("Email")}. Njegovo polje se van modula ${code("email")} ne vidi.` },
        { gate: "file", bad: true, verdict: "push(String)", error: ["error[E0308]", "expected `Email`, found `String`"], hl: ["addresses: Vec<Email>,"], say: `Neko piše ${code("from_file")} kao malopre i u spisak gura ${code("line.to_string()")}. Program se <b>ne prevodi</b>.` },
        { gate: "file", bad: true, verdict: "Email(String)", error: ["error[E0423]", "contains private fields"], hl: ["pub struct Email(String);"], say: `Pokušava da sam napravi ${code("Email")} od teksta. Ni to se ne prevodi: polje je privatno, a ${code("from_file")} je van modula.` },
        { gate: "file", verdict: "Email::parse", error: ["prevodi se", "jedini preostali put", "found"], hl: ["pub fn parse(text: &str) -> Result<Email, EmailError> {", PARSE.file], say: `Ostaje ${code("Email::parse")}. Zaboravljena provera je otkrivena pre prvog pokretanja, a ne noću.` },
      ], kept = [], n = items.length, refused = [];
      items.forEach((it, i) => {
        const r = reason(it.text);
        if (r) { refused.push(it); f.push({ at: i, seen: i, gate: it.gate, bad: true, verdict: r.text, kept: [...kept], hl: [r.hl, PARSE[it.gate]], say: `${code(it.text)} ${WHO[it.gate]}: ${code(`Err(${r.kind})`)}. ${it.gate === "file" ? "Uvoz odmah zna koji red ne valja i zašto." : it.gate === "desk" ? "Radnik vidi razlog dok je korisnik još na vezi." : "Obrazac pokaže razlog dok je korisnik još na strani."}` }); return; }
        kept.push({ text: it.text });
        f.push({ at: i, seen: i, gate: it.gate, verdict: "Ok(Email)", fresh: true, kept: [...kept], hl: ["Ok(Email(text.to_string()))", PARSE[it.gate]], say: kept.length === 1 ? `${code(it.text)} ${WHO[it.gate]} prolazi. U spisak ulazi ${code("Email")}: sam tip kaže da je provera urađena.` : `${code(it.text)} ${WHO[it.gate]} prolazi i postaje ${code("Email")}.` });
      });
      const out = [];
      kept.forEach((k, i) => {
        out.push({ text: "poslato", state: "found" });
        f.push({ seen: n, kept, now: i, out: [...out], hl: ["deliver(address.server(), address.as_str());"], say: i ? `${code(k.text)} ide serveru ${code(server(k.text))}.` : `Noć je. ${code("server()")} vraća ${code("&str")}, a ne ${code("Option")}: ${code(k.text)} ide serveru ${code(server(k.text))}, bez ikakve provere.` });
      });
      const ans = `poslato: ${kept.length}, odbijeno na ulazu: ${refused.length}`;
      f.push({ seen: n, kept, out, sum: ans, answer: ans, hl: ["pub fn send_all(&self, mut deliver: impl FnMut(&str, &str)) {"], say: refused.length ? `Odbijeno na ulazu: ${code(refused.length)}, svaka sa razlogom i pred onim ko može da je popravi. Noć je prošla bez iznenađenja.` : `Sve adrese su prošle, i noćno slanje nije imalo šta da proverava.` });
      return f;
    },
    draw: (f, input) => board(f, input, { form: "Email::parse", desk: "Email::parse", file: "Email::parse" }, "Vec<Email>"),
  };

  const compare = {
    verdictTitle: "Izabrano: tip Email",
    verdict: () => `<p>Jedino rešenje kod kog zaboravljena provera nije greška u radu, nego program koji se ne prevodi. <code>is_valid</code> računa na to da će se svako setiti. Provera kod upotrebe ne računa ni na koga, ali zato lošu adresu nađe kad više nema ko da je popravi.</p>
      <ul><li><b>Gde izabrano gubi:</b> u količini koda. Modul <code>email</code> ima skoro šezdeset redova, a <code>is_valid</code> sedam. Kad se tekst proveri i potroši u istoj funkciji, to ne vredi.</li>
      <li><b>I gde još:</b> <code>Email</code> ume samo ono što mu se da, a ne sve što ume <code>String</code>. Ispis, poređenje po redu, upis u bazu i JSON treba dodati jedno po jedno.</li>
      <li><b>Šta tip ne može:</b> da garantuje nešto što se menja spolja. „Adresa je pravilno napisana“ važi dok se ne promeni samo pravilo, a „korisnik postoji“ samo u trenutku provere.</li>
      <li><b>Memorija je ista:</b> test potvrđuje da <code>Email</code> zauzima koliko i <code>String</code>. <b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Ista loša adresa, tri ishoda", `
        <table><thead><tr><th>iz fajla stigne</th><th>is_valid</th><th>kod upotrebe</th><th>tip Email</th></tr></thead><tbody>
        <tr><td><code>ana@test.rs</code></td><td>poslato</td><td>poslato</td><td>poslato</td></tr>
        <tr><td><code>ivo.test.rs</code></td><td>slanje padne, i ostali čekaju</td><td>preskočeno noću</td><td>odbijeno pri uvozu: nema @</td></tr>
        <tr><td><code>a@b@c</code></td><td>šalje se serveru <code>b@c</code>, bez greške</td><td>preskočeno noću</td><td>odbijeno pri uvozu: više od jednog @</td></tr>
        <tr><td><code>a@nepostoji</code></td><td>šalje se, ne stiže</td><td>šalje se, ne stiže</td><td>šalje se, ne stiže</td></tr></tbody></table>
        <p>Poslednji red je granica svih triju: oblik je ispravan, a server ne postoji. To se ne vidi iz teksta.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>is_valid</th><th>kod upotrebe</th><th>tip Email</th></tr></thead><tbody>
        <tr><td>četvrti ulaz, preko mreže</td><td>radi i ako se provera zaboravi</td><td>zove <code>add</code>, loše se vidi noću</td><td>bez <code>parse</code> se ne prevodi</td></tr>
        <tr><td>nova funkcija koja čita adrese</td><td>veruje, ili ponovo proverava</td><td>opet <code>Option</code> i odluka šta sa <code>None</code></td><td>prima <code>&amp;Email</code>, bez provere</td></tr>
        <tr><td>poruka zašto je odbijeno</td><td><code>bool</code> ne ume da kaže; menja se potpis i svi pozivi</td><td><code>None</code> takođe; i kasno je</td><td>već postoji u <code>EmailError</code></td></tr>
        <tr><td>strože pravilo: server mora da ima tačku</td><td>jedna funkcija; stare adrese niko ne dira</td><td>jedna funkcija; stare loše se odmah preskaču</td><td>jedna funkcija; čitanje starih iz baze treba posebno rešiti</td></tr>
        <tr><td>„samo adrese postojećih korisnika“</td><td>zastari posle provere</td><td>pravo mesto</td><td>ne ide u tip; provera ostaje kod upotrebe</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>String</code></b> je i sam takav tip: niz bajtova za koji je potvrđeno da je ispravan UTF-8. <a href="https://doc.rust-lang.org/std/string/struct.String.html#method.from_utf8" target="_blank" rel="noopener"><code>String::from_utf8</code></a> vraća <code>Result</code>, a posle toga <code>chars()</code> daje znakove bez ikakvog <code>Result</code>. O tome je stranica <a href="../../concepts/from-utf8.html">from_utf8</a>.</li>
        <li><b><a href="https://doc.rust-lang.org/std/num/type.NonZeroU32.html" target="_blank" rel="noopener"><code>NonZeroU32</code></a></b>: <code>new(0)</code> vraća <code>None</code>. Deljenje običnog <code>u32</code> njime ne može da padne zbog nule. Pošto se zna da nule nema, <code>Option&lt;NonZeroU32&gt;</code> staje u ista četiri bajta.</li>
        <li><b><a href="https://doc.rust-lang.org/std/net/enum.SocketAddr.html" target="_blank" rel="noopener"><code>SocketAddr</code></a></b>: <code>"10.0.0.1:80".parse()</code> daje adresu i port. Bez porta je greška, pa <code>port()</code> ne mora da vraća <code>Option</code>.</li></ul>
        <p>Svaki od ova tri primera ima proveru u testu <code>standard_library</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>FromStr</code> i <code>TryFrom</code>.</b> Isti ulaz pod standardnim imenom. <a href="https://doc.rust-lang.org/std/str/trait.FromStr.html" target="_blank" rel="noopener"><code>FromStr</code></a> omogućava <code>text.parse::&lt;Email&gt;()</code>, a <a href="../../concepts/try-from.html"><code>TryFrom&lt;String&gt;</code></a> može da preuzme tekst bez kopiranja. Za javni tip ih vredi dodati, sa telom koje samo zove <code>parse</code>.</li>
        <li><b>Funkcija <code>validate(&amp;str) -&gt; Result&lt;(), EmailError&gt;</code>.</b> Daje razlog umesto <code>bool</code>, ali <code>()</code> opet ništa ne nosi dalje. Isti je to antiobrazac, samo sa boljom porukom.</li>
        <li><b>Gotovi paketi za adrese.</b> Pravilo po standardu je dugačko i za stvaran program ga ne treba pisati ručno. Oblik ostaje isti: tip tog paketa drži se u svom modulu. Nijedan nije korišćen ovde.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const modules = {
    label: "Granica je modul, a ne tip", height: 270,
    frames: () => [
      { say: "Sve je u jednom modulu: <code>Email</code>, <code>Contacts</code> i uvoz iz fajla. Polje je napisano bez <code>pub</code>, pa izgleda zaštićeno." },
      { call: true, say: "Uvoz napiše <code>Email(line.to_string())</code>, mimo <code>parse</code>. <b>Prevodi se</b>: u istom modulu se privatno polje vidi." },
      { split: true, say: "Tip sada ide u svoj modul, zajedno sa <code>parse</code>. U kodu tipa se nije promenio nijedan red." },
      { split: true, call: true, say: "Isti red u uvozu sada daje <code>E0423</code>: polje je privatno za modul <code>email</code>, a uvoz je van njega." },
      { split: true, call: true, good: true, say: "Jedina otvorena vrata su <code>Email::parse</code>. Da bi se verovalo svakom <code>Email</code>, dovoljno je pročitati taj mali modul." },
    ],
    draw(f) {
      const E = { x: 510, y: 66, w: 200, h: 54 }, P = { x: 510, y: 166, w: 200, h: 54 }, I = { x: 50, y: 116, w: 210, h: 60 };
      const m = f.split
        ? [mark.cell("m1", 24, 34, 270, 220, "", { state: "idle" }), mark.cell("m2", 484, 34, 252, 220, "", { state: f.call ? "seen" : "active" }), label("n1", 24, 24, "mod contacts"), label("n2", 484, 24, "mod email")]
        : [mark.cell("m1", 24, 34, 712, 220, "", { state: "idle" }), label("n1", 24, 24, "mod contacts")];
      m.push(...box("e", E, "Email(String)", { lines: ["privatno polje"], size: 15, state: f.call && !f.good ? "compare" : f.good ? "found" : "idle" }), ...box("p", P, "Email::parse", { lines: ["pub, vraća Result"], size: 15, state: f.good ? "active" : "idle" }));
      m.push(...box("i", I, "from_file", { lines: [f.good ? "Email::parse(line)?" : f.call ? "Email(String)" : "ima običan tekst"], size: 15, state: f.call ? "active" : "idle" }));
      if (f.call && !f.good) m.push(mark.link("w", 263, 136, 506, 95, { arrow: true, state: f.split ? "compare" : "active" }), mark.text("r", 385, 92, f.split ? "E0423" : "prolazi", { anchor: "middle", size: 14, cls: "strong" }));
      if (f.good) m.push(mark.link("w", 263, 152, 506, 190, { arrow: true, state: "active" }), mark.link("w2", 610, 163, 610, 124, { arrow: true, state: "active" }));
      return m;
    },
  };
  const nonEmpty = {
    label: "NonEmpty: dokaz je u obliku podatka", height: 250,
    frames: () => [
      { v: [7, 3, 5], on: 0, say: "Običan <code>Vec</code> sa tri broja. Može da bude i prazan, pa <code>first()</code> vraća <code>Option</code> i pita svakoga ko ga pozove: šta ako nema nijednog?" },
      { v: [7, 3, 5], on: 1, say: "<code>NonEmpty</code> ima dva polja: <code>first</code> je jedan element, a <code>rest</code> spisak ostalih. <code>parse</code> jednom izvadi prvi i stavi ga na njegovo mesto." },
      { v: [7, 3, 5], on: 2, say: "<code>first()</code> sada vraća <code>&amp;T</code>, bez <code>Option</code>. Nema <code>expect</code>, ni privatnog obećanja: polje <code>first</code> uvek postoji." },
      { v: [], on: 1, say: "Prazan spisak staje kod <code>parse</code>. <code>NonEmpty</code> bez prvog elementa nema kako ni da se napiše." },
      { v: [7], on: 2, say: "Jedan element je dovoljan: <code>rest</code> je tada prazan, a <code>first</code> nije. <code>Email</code> drži obećanje zatvorenim vratima, a <code>NonEmpty</code> samim oblikom, što je jače." },
    ],
    draw(f) {
      const m = [label("a", 20, 34, "Vec<T>"), label("b", 440, 34, "NonEmpty<T>")], ok = f.v.length > 0, P = { x: 220, y: 60, w: 160, h: 54 };
      (ok ? f.v : ["prazan"]).forEach((x, i) => m.push(mark.cell(`v${i}`, 20 + i * 58, 64, ok ? 50 : 140, 46, x, { size: 16, state: f.on === 0 ? "active" : ok ? "seen" : "compare" })));
      m.push(...box("p", P, "parse", { lines: [f.on === 0 ? "Option<NonEmpty>" : ok ? "Some(...)" : "None"], size: 15, state: f.on === 1 ? (ok ? "active" : "compare") : "idle" }));
      const there = f.on > 0 && ok;
      m.push(mark.cell("f", 440, 64, 110, 46, there ? `first: ${f.v[0]}` : "first", { size: 15, state: there ? (f.on === 2 ? "found" : "active") : "ghost" }), mark.cell("r", 566, 64, 174, 46, there ? `rest: [${f.v.slice(1).join(", ")}]` : "rest", { size: 15, state: there ? "seen" : "ghost" }));
      if (f.on > 0 && ok) m.push(mark.link("w", 383, 87, 436, 87, { arrow: true, state: "active" }));
      m.push(mark.cell("c1", 20, 170, 340, 44, "vec.first(): Option<&T>", { size: 15, state: f.on === 0 ? "compare" : "idle" }), mark.cell("c2", 400, 170, 340, 44, there ? `list.first(): &T, ovde ${f.v[0]}` : "list.first(): &T", { size: 15, state: f.on === 2 ? "found" : "idle" }));
      return m;
    },
  };

  LC.start({
    title: "Parse, don't validate", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Provera vraća nov tip umesto bool, pa se ulaz na kom je provera zaboravljena ne prevodi.",
    input: {
      fields: [{ id: "items", label: "ulaz i adresa", size: 62 }],
      presets: [
        { label: "Ista loša adresa, dva ulaza", values: { items: "form ana@test.rs, desk ivo.test.rs, file ivo.test.rs, file mia@test.rs" } },
        { label: "Loša, ali ima @", values: { items: "form ana@test.rs, file a@b@c, file mia@test.rs" } },
        { label: "Sve ispravno", values: { items: "form ana@test.rs, desk ivo@test.rs, file mia@test.rs" } },
        { label: "Provera odradi svoje", values: { items: "desk ana@, form @test.rs, desk ana@test.rs" } },
        { label: "Samo loš uvoz", values: { items: "file ivo" } },
      ],
      parse({ items }) {
        const list = items.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const hit = /^(\S+)\s+(\S+)$/.exec(t);
          if (!hit || !GATES.includes(hit[1])) throw new Error(`„${t}“: piši ulaz (form, desk ili file) i adresu, na primer „file ana@test.rs“.`);
          if (!/^[a-z0-9.@_+-]{1,14}$/.test(hit[2])) throw new Error(`„${hit[2]}“: najviše 14 znakova, mala slova engleske abecede, cifre i . @ _ + -`);
          return { gate: hit[1], text: hit[2] };
        });
        if (!list.length || list.length > 5) throw new Error("Za prikaz treba od 1 do 5 adresa.");
        return { items: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { items: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => ({ gate: pick(GATES), text: pick(["ana@test.rs", "mia@test.rs", "ivo.test.rs", "a@b@c", "@test.rs", "ivo@", "@", "@@", "longname@abc.r", "a@b"]) })) };
      },
      // Prva dva rešenja greše na način koji stranica opisuje, pa se od njih to i traži.
      valid({ items }, answer, scene) {
        const good = (t) => /^[^@]+@[^@]+$/.test(t), ok = items.filter((x) => good(x.text)).length, bad = items.length - ok;
        if (scene.id === "zadatak") return answer === `ispravnih: ${ok}, neispravnih: ${bad}`;
        if (scene.id === "upotreba") return answer === `poslato: ${ok}, preskočeno noću: ${bad}`;
        if (scene.id === "tip") return answer === `poslato: ${ok}, odbijeno na ulazu: ${bad}`;
        const kept = items.filter((x) => x.gate === "file" || good(x.text)).map((x) => x.text), stop = kept.findIndex((t) => !/@/.test(t));
        if (stop >= 0) return answer === `poslato: ${stop}, pad kod ${kept[stop]}, bez poruke ostalo: ${kept.length - stop - 1}`;
        return answer === `poslato: ${kept.filter(good).length}, izgubljeno: ${kept.filter((t) => !good(t)).length}`;
      },
    },
    scenes: [task, bool, atUse, typed],
    compare,
    deep: {
      title: "Parse, don't validate, dublje",
      figures: { "Struktura": modules, "Rešenje": nonEmpty },
      article: [
        ["Problem", `
          <p>Program nešto sazna o podatku, pa to zaboravi. <code>if is_valid(text)</code> zna da je tekst adresa samo između dve vitičaste zagrade. Sledeća funkcija dobija isti <code>String</code> i kreće od nule: ili veruje, ili proverava ponovo. Prvo jednom pukne, drugo se umnožava.</p>`],
        ["Rešenje", `
          <p>Neka provera vrati <b>precizniji tip</b> od onog koji je dobila. Tada saznanje putuje sa podatkom, a funkcije unutra ga traže u potpisu. Negde se to obećanje čuva privatnim poljem, kao kod <code>Email</code>. Još je bolje kad ga čuva sam oblik podatka, kao na slici.</p>
          <p>Izraz je naslov članka <a href="https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/" target="_blank" rel="noopener">Parse, don't validate</a> (Alexis King, 2019). Primeri su tamo u Haskell-u, a jedan od njih je baš neprazan spisak.</p>`],
        ["Analogija", `
          <p>Na ulazu u koncertnu dvoranu pregledaju kartu i stave ti narukvicu. Šankeri i redari unutra ne traže kartu, gledaju narukvicu. Da vrata samo klimnu glavom, svako bi unutra morao ponovo da pita. A ako neko zaboravi da pregleda kartu na sporednom ulazu, gost bez narukvice se odmah vidi.</p>`],
        ["Struktura", `
          <ul><li><b>Tip sa dokazom</b>: <code>Email</code>, sa privatnim poljem i bez javnog načina da se napravi mimo provere.</li>
          <li><b>Jedini ulaz</b>: <code>parse</code>, koji vraća <code>Result</code>.</li>
          <li><b>Tip greške</b>: <code>EmailError</code>, po jedna varijanta za svaki razlog.</li>
          <li><b>Modul</b>: pravi zid oko svega. Van njega polje ne postoji.</li>
          <li><b>Ostatak programa</b>: prima <code>Email</code> i ne proverava ništa.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podatak dolazi spolja, a koristi se daleko od mesta gde je ušao.</li>
          <li>Ulaza ima više, ili će ih biti više.</li>
          <li>Ista provera se već pojavljuje na dva mesta, ili negde piše <code>expect("ovo je provereno")</code>.</li></ul>
          <p>Ne primenjuje se na uslov koji zavisi od spoljnog stanja. Tip <code>ExistingUser</code> obećava nešto što prestane da važi čim neko u drugom zahtevu obriše tog korisnika. Takav uslov se proverava kad se koristi, a u bazi ga čuva strani ključ ili transakcija.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Nađi funkciju koja vraća <code>bool</code> ili <code>Result&lt;(), _&gt;</code>, a zove se <code>is_valid</code>, <code>check</code> ili <code>validate</code>.</li>
          <li>Napravi modul sa tipom, i telo te funkcije premesti u <code>parse</code>.</li>
          <li>Promeni tip na <b>najdubljem</b> mestu: u spisku ili u funkciji koja šalje. Zatim idi za greškama prevodioca prema ulazima. Svaka pokazuje mesto koje je do sada verovalo na reč.</li>
          <li>Na ulazima pozovi <code>parse</code> i odluči šta sa greškom.</li>
          <li>Obriši stare provere i <code>expect</code> unutra.</li></ol>`],
        ["Kad se pravilo promeni", `
          <p>Juče je <code>ana@test</code> bilo ispravno, a od danas server mora da ima tačku. Nove adrese rešava jedna izmena u <code>parse</code>. Stare su u bazi, a čitanje iz baze je takođe ulaz, pa i ono zove <code>parse</code> i sada dobija grešku. Mogućnosti:</p>
          <ul><li><b>Prepravi podatke pre nego što pravilo stupi na snagu.</b> Najčistije, kad se može.</li>
          <li><b>Dva tipa</b>, na primer <code>LegacyEmail</code> i <code>Email</code>, sa pretvaranjem koje može da ne uspe. Prevodilac pokaže gde su stare adrese još dozvoljene.</li>
          <li><b>Strože pravilo samo za nove unose</b>, kao posebna provera na obrascu, dok <code>Email</code> i dalje znači ono što je značio.</li></ul>
          <p>Loš izlaz je javna funkcija <code>from_db_unchecked</code>. Od tog dana <code>Email</code> više ne znači ništa, a izgleda kao da znači.</p>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nov ulaz bez provere se ne prevodi.</li>
          <li><b>Za:</b> razlog odbijanja stiže pred onoga ko je adresu uneo.</li>
          <li><b>Za:</b> <code>send_all</code> nema granu za lošu adresu, pa nema ni testa za nju.</li>
          <li><b>Protiv:</b> <code>as_str()</code> na svakoj granici ka kodu koji traži tekst.</li>
          <li><b>Protiv:</b> izvedeni <code>Default</code> i <code>Deserialize</code>, i svaki <code>&amp;mut</code> ka unutrašnjosti, tiho otvaraju sporedni ulaz.</li>
          <li><b>Protiv:</b> tip za svaku sitnicu zamara. Opis proizvoda koji sme da bude bilo šta neka ostane <code>String</code>.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../try_from_conversion/index.html"><b>TryFrom instead of as</b></a>: isto pravilo za brojeve, gde <code>as</code> ćutke promeni vrednost.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: isti omotač, drugi razlog. Tamo se razlikuju dve vrednosti istog oblika, a svaka vrednost je dozvoljena. Ovde tip garantuje šta je <i>unutra</i>.</li>
          <li><a href="../typestate/index.html"><b>Typestate instead of runtime flags</b></a>: tip nosi dokaz o tome šta je već urađeno, a ne o sadržaju.</li>
          <li><a href="../question_mark/index.html"><b>Question mark instead of unwrap</b></a>: kako <code>EmailError</code> stigne do onoga ko odlučuje.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: isti postupak nad enumom, gde <code>State::parse</code> stoji na granici.</li>
          <li><a href="../../architecture/hexagonal/index.html"><b>Hexagonal architecture</b></a>: adapter je mesto na kom spoljni tekst postaje tip iz jezgra.</li><li><a href="../const_generics/index.html"><b>Const generics for sizes</b></a>: provera veličine koju obavi prevodilac.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: gde prestaje unos, a počinje pretpostavka programa.</li><li><a href="../from_str_display/index.html"><b>FromStr and Display round trip</b></a>: čitanje kroz <code>FromStr</code> koje se slaže sa ispisom.</li><li><a href="../slice_patterns/index.html"><b>Slice patterns instead of indexing</b></a>: kako se spisak promenljive dužine jednom rastavi na imenovane delove.</li><li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: kako više takvih čitanja vrati sve greške odjednom, a ne samo prvu.</li><li><a href="../enum_not_bool/index.html"><b>Enum instead of bool arguments</b></a>: kućica sa ekrana se na granici pretvara u varijantu, i <code>bool</code> dalje ne ide.</li><li><a href="../private_fields/index.html"><b>Private fields for invariants</b></a>: provera na ulazu nije dovoljna ako se vrednost kasnije menja: ko sme da upiše u polje, i zašto se dva polja menjaju zajedno.</li><li><a href="../capability_token/index.html"><b>Capability token</b></a>: dokaz bez podatka: provereno je pravo, a ne tekst.</li><li><a href="../path_not_string/index.html"><b>Path instead of String</b></a>: naziv fajla koji stiže spolja, i provera koja vraća gotovu putanju.</li><li><a href="../const_assert/index.html"><b>Compile-time assertions</b></a>: isto pravilo za podatke koji su već u kodu, a ne stižu spolja.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/visibility-and-privacy.html" target="_blank" rel="noopener">Visibility and privacy</a>, greške <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a> i <a href="https://doc.rust-lang.org/error_codes/E0423.html" target="_blank" rel="noopener">E0423</a>, <a href="https://doc.rust-lang.org/std/convert/trait.TryFrom.html" target="_blank" rel="noopener">TryFrom</a>, i stranica o funkciji <a href="../../concepts/parse.html">parse</a>.</p>`],
      ],
    },
  });
})();
