// Question mark instead of unwrap: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const KEYS = ["port", "workers"], RESERVE = { port: 80, workers: 1 };
  const isNumber = (t) => /^\+?\d+$/.test(t) && Number(t) <= 65535;
  /** Parovi iz teksta, kao split(',') pa split_once('='). `at` je mesto komada na slici. */
  const pairs = (text) => text.split(",").map((raw, at) => { const t = raw.trim(), i = t.indexOf("="); return i < 0 ? null : { key: t.slice(0, i), value: t.slice(i + 1), at }; }).filter(Boolean);
  /** Šta se desi sa jednim ključem: ok, missing ili bad. */
  const look = (text, key) => { const p = pairs(text).find((x) => x.key === key); return !p ? { kind: "missing" } : isNumber(p.value) ? { kind: "ok", at: p.at, raw: p.value, value: Number(p.value) } : { kind: "bad", at: p.at, raw: p.value }; };
  const message = (key, r) => (r.kind === "missing" ? `nedostaje ${key}` : `${key} nije broj`);
  const outcome = (text) => { for (const k of KEYS) { const r = look(text, k); if (r.kind !== "ok") return message(k, r); } return `port=${look(text, "port").value}, workers=${look(text, "workers").value}`; };

  const M = { x: 16, y: 40, w: 170, h: 54 }, P = { x: 16, y: 134, w: 170, h: 54 }, F = { x: 16, y: 228, w: 170, h: 54 };
  /** Levo pozivi jedan ispod drugog, desno tekst i podešavanja koja se pune. */
  const board = (f, input, caller = "main") => {
    const m = [label("l1", 16, 26, "ko je koga pozvao"), label("l2", 300, 26, "tekst")];
    const dead = f.crash;
    m.push(...box("m", M, caller, { lines: [f.note ?? "pokreće program"], state: f.mState ?? (dead ? "compare" : "idle") }));
    m.push(...box("p", P, "parse", { lines: ["sklapa Config"], state: dead ? "compare" : f.level >= 1 ? "active" : f.over ? "seen" : "idle" }));
    m.push(...box("f", F, "field", { lines: [f.key ? `ključ: ${f.key}` : "jedan ključ"], state: dead ? "compare" : f.level >= 2 ? (f.err ? "compare" : "active") : "idle" }));
    if (f.err && f.up) m.push(mark.link("u1", 130, 225, 130, 191, { arrow: true, state: "compare" }));
    else m.push(mark.link("d2", 70, 191, 70, 225, { arrow: true, state: f.level >= 2 ? "active" : "idle" }));
    if (f.up === 2) m.push(mark.link("u2", 130, 131, 130, 97, { arrow: true, state: "compare" }));
    else m.push(mark.link("d1", 70, 97, 70, 131, { arrow: true, state: f.level >= 1 ? "active" : "idle" }));
    input.text.split(",").slice(0, 4).forEach((t, i) => m.push(mark.cell(`t${i}`, 300 + i * 114, 40, 108, 36, t.trim() || "prazno", { size: 12, state: f.at === i ? (f.err ? "compare" : "active") : "idle" })));
    m.push(label("l3", 300, 122, "Config"));
    KEYS.forEach((k, i) => {
      const v = f.got?.[k];
      m.push(mark.cell(`c${i}`, 300 + i * 210, 134, 196, 40, v == null ? `${k}: ?` : `${k}: ${v.value}`, { size: 15, state: v == null ? "ghost" : v.fake ? "compare" : "found" }));
      if (v?.fake) m.push(mark.text(`k${i}`, 300 + i * 210 + 98, 194, "rezervna vrednost", { anchor: "middle", size: 13 }));
    });
    if (f.out) m.push(...box("out", { x: 300, y: 222, w: 406, h: 60 }, f.out[0], { lines: [f.out[1]], size: 16, state: f.out[2] }));
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Podešavanja iz teksta koji je pisao čovek", height: 310,
    lead: "Program pri pokretanju čita port i broj radnika. Tekst je pisao čovek, pa nešto može da nedostaje ili da bude pogrešno otkucano.",
    article: [
      ["Šta se tačno traži", `
        <p>Iz teksta kao <code>port=8080, workers=4</code> treba dobiti oba broja, bez obzira na redosled. Ako ključa nema, ili vrednost nije broj od 0 do 65535, treba reći <b>šta</b> nije u redu i <b>kod kog ključa</b>. Čita se redom, i javlja se prva greška.</p>`],
      ["Pravo pitanje: ko odlučuje", `
        <p>Funkcija koja čita tekst zna <i>šta</i> je pošlo naopako. Ali ne zna šta sa tim treba uraditi. Pri pokretanju programa treba stati i ispisati poruku. Dok server već radi, treba zadržati stara podešavanja. U testu treba pasti. To zna samo onaj ko je pozvao, pa mu treba predati grešku, a ne svršen čin.</p>`],
    ],
    frames(input) {
      const { text } = input, f = [], good = KEYS.every((k) => look(text, k).kind === "ok");
      f.push({ level: 0, say: `Tekst ima delova odvojenih zarezom: ${code(text.split(",").length)}. Treba iz njega izvući dva broja.` });
      const got = {};
      for (const k of KEYS) {
        const r = look(text, k);
        if (r.kind === "ok") { got[k] = { value: r.value }; f.push({ level: 2, key: k, at: r.at, got: { ...got }, say: `${code(k)} postoji i ${code(r.raw)} je broj.` }); }
        else { f.push({ level: 2, key: k, at: r.at, err: true, got: { ...got }, say: r.kind === "missing" ? `Ključa ${code(k)} nema nigde u tekstu.` : `${code(r.raw)} nije broj od 0 do 65535${/^\d*O\d*$/i.test(r.raw) && r.raw ? ": umesto nule je otkucano slovo O" : ""}.` }); break; }
      }
      const out = outcome(text);
      const o = good ? ["podešavanja su ispravna", out, "found"] : ["podešavanja nisu ispravna", out, "compare"];
      f.push({ level: 1, got, out: o, over: true, say: good ? `Oba broja su tu. Ovaj put nije bilo greške, ali funkcija mora da ima način da je javi.` : `Ispravan odgovor nije broj, nego razlog: ${code(out)}.` });
      f.push({ level: 0, got, out: o, mState: "active", note: "pri pokretanju: stani", over: true, say: `Šta sa greškom? Pri <b>pokretanju</b> treba ispisati razlog i stati.` });
      f.push({ level: 0, got, out: o, mState: "active", note: "u radu: zadrži staro", over: true, answer: out, say: `A dok program <b>već radi</b>, treba zadržati stara podešavanja. Ista greška, drugačija odluka, i zna je samo pozivalac.` });
      return f;
    },
    draw: (f, input) => board(f, input, "pozivalac"),
  };

  // ---------- 1. unwrap ----------
  const unwrap = {
    id: "unwrap", tab: "1. unwrap", name: "unwrap() na svakom koraku", file: "with_unwrap", title: "Loš tekst obara ceo program", height: 310,
    lead: "<code>unwrap()</code> kaže: ovo sigurno postoji, a ako ne postoji, obori program. Za tekst koji piše čovek to „sigurno“ ne važi.",
    pro: "Najkraće; dobro za probu, test i ono što zaista ne može da pukne", con: "Pozivalac nema nikakav izbor, a poruka govori o kodu umesto o tekstu",
    article: [
      ["Šta unwrap radi", `
        <p>Iz <code>Some(x)</code> i <code>Ok(x)</code> izvadi <code>x</code>. Iz <code>None</code> i <code>Err</code> napravi <code>panic</code>: nit se ruši. Ako je to glavna nit, gotov je ceo program, zajedno sa svim što je u tom trenutku radio.</p>`],
      ["Šta vidi onaj ko pokreće program", `
        <p>Za loš broj nešto poput <code>called `+"`Result::unwrap()`"+` on an `+"`Err`"+` value: ParseIntError { kind: InvalidDigit }</code>, sa fajlom i redom u <b>tvom</b> kodu. Nema ni ključa, ni teksta, ni saveta. To je poruka za programera, a čita je neko drugi.</p>`],
      ["Kada je unwrap ispravan", `
        <ul><li><b>U testu.</b> Pad i jeste ono što test treba da uradi.</li>
        <li><b>Kad neuspeh znači grešku u programu,</b> a ne u podacima, na primer stalni izraz <code>"127.0.0.1".parse().unwrap()</code>. Tada je bolji <code>expect("stalna adresa")</code>, jer piše <i>zašto</i> ne može da pukne.</li>
        <li><b>U probnom kodu,</b> dok tražiš da li ideja uopšte radi.</li></ul>`],
    ],
    frames(input) {
      const { text } = input, f = [], got = {};
      f.push({ level: 0, mState: "active", hl: ["pub struct Config {"], say: `${code("main")} ima tekst i treba mu ${code("Config")} sa dva broja. Zove ${code("parse")}.` });
      f.push({ level: 1, hl: ["pub fn parse(text: &str) -> Config {"], say: `U potpisu piše da se uvek vraća ${code("Config")}. Da nešto može da pođe naopako, iz njega se ne vidi.` });
      for (const k of KEYS) {
        const r = look(text, k), call = `${k}: field(text, "${k}"),`;
        f.push({ level: 2, key: k, at: r.at, got: { ...got }, hl: [call, "all.find(|(name, _)| *name == key).unwrap()"], say: r.kind === "missing" ? `Traži se ${code(k)}. ${code("find")} vraća ${code("None")}, jer ga nema.` : `Traži se ${code(k)}, i nađen je: ${code(r.raw)}.` });
        if (r.kind !== "ok") {
          f.push({ level: 2, key: k, at: r.at, err: true, crash: true, note: "srušen", got: { ...got }, out: ["panic", r.kind === "missing" ? "unwrap() on a None value" : "unwrap() on an Err value", "compare"], hl: [r.kind === "missing" ? "all.find(|(name, _)| *name == key).unwrap()" : "value.parse().unwrap()"], say: r.kind === "missing" ? `${code("unwrap")} nad ${code("None")} obara program. Padaju i ${code("parse")} i ${code("main")}.` : `${code(r.raw)} nije broj, pa ${code("unwrap")} obara sve: ${code("field")}, ${code("parse")} i ${code("main")}.` });
          f.push({ level: 2, key: k, err: true, crash: true, note: "nije ni pitan", got: { ...got }, out: ["panic", "u poruci nema imena ključa", "compare"], answer: "panic", hl: ["pub struct Config {"], say: `${code("main")} nije dobio priliku da ispiše razlog ni da zadrži stara podešavanja. Poruka pominje red u kodu, a ne ključ ${code(k)}.` });
          return f;
        }
        got[k] = { value: r.value };
        f.push({ level: 2, key: k, at: r.at, got: { ...got }, hl: ["value.parse().unwrap()"], say: `${code(r.raw)} jeste broj, pa ${code("unwrap")} samo propusti vrednost.` });
      }
      f.push({ level: 0, over: true, got, out: ["Config", outcome(text), "found"], answer: outcome(text), hl: ["pub struct Config {"], say: `Ovaj tekst je ispravan i sve radi. Zato se ovakav kod i provuče: probao ga je autor, na svom fajlu.` });
      return f;
    },
    draw: (f, input) => board(f, input),
  };

  // ---------- 2. rezerva ----------
  const reserve = {
    id: "rezerva", tab: "2. Rezerva", name: "unwrap_or()", file: "with_default", title: "Greška se zameni nečim što liči na odgovor", height: 310,
    lead: "Program više ne pada: kad nešto nije u redu, uzme se rezervna vrednost. Ali sada niko ne zna da nešto nije bilo u redu.",
    pro: "Nikad ne pada; pravo rešenje kad je podatak zaista neobavezan", con: "Ista rezerva krije dva različita slučaja: ključa nema i ključ je pogrešno napisan",
    article: [
      ["Zašto je ovo gore nego što izgleda", `
        <p>Čovek je napisao <code>port=808O</code> i misli da je podesio port. Program radi, na portu 80. Veza na 8080 ne uspeva, pa se traži greška u mreži, u zaštitnom zidu, svuda osim u tekstu. Pad bi bio neprijatan, ali bi pokazao mesto.</p>`],
      ["Dva slučaja koja ne treba spajati", `
        <ul><li><b>Ključa nema.</b> Čovek ništa nije tražio. Rezervna vrednost je razumna.</li>
        <li><b>Ključ ima neispravnu vrednost.</b> Čovek jeste nešto tražio. Rezerva mu prećuti da nije dobio.</li></ul>
        <p>Krivac je <code>.ok()</code>: pretvara <code>Result</code> u <code>Option</code> i usput baca razlog.</p>`],
      ["Kako izgleda poštena rezerva", `
        <p>Vrati <code>Result&lt;Option&lt;u16&gt;, ConfigError&gt;</code>: <code>Ok(None)</code> kad ključa nema, <code>Err</code> kad je pogrešan. Pozivalac piše <code>optional(text, "port")?.unwrap_or(80)</code>. Upitnik propušta grešku, a rezerva važi samo za ono čega nema.</p>`],
    ],
    frames(input) {
      const { text } = input, f = [], got = {};
      f.push({ level: 1, hl: ["pub fn parse(text: &str) -> Config {"], say: `Isti potpis kao malopre, ali sada sa obećanjem koje se održi: ${code("Config")} uvek stigne.` });
      for (const k of KEYS) {
        const r = look(text, k);
        f.push({ level: 2, key: k, at: r.at, got: { ...got }, hl: [`${k}: field(text, "${k}", ${RESERVE[k]}),`, "all.find(|(name, _)| *name == key)"], say: r.kind === "missing" ? `${code(k)} ne postoji u tekstu. Nađeno je ${code("None")}.` : `${code(k)} je nađen, i uz njega piše ${code(r.raw)}.` });
        got[k] = r.kind === "ok" ? { value: r.value } : { value: RESERVE[k], fake: true };
        f.push({ level: 2, key: k, at: r.at, err: r.kind !== "ok", got: { ...got }, hl: [r.kind === "bad" ? ".and_then(|(_, value)| value.parse().ok())" : ".unwrap_or(default)"], say: r.kind === "ok" ? `Broj je ispravan: ${code(r.value)}.` : r.kind === "missing" ? `Uzima se rezerva, ${code(RESERVE[k])}. Ovde to može da bude i u redu.` : `${code(r.raw)} nije broj. ${code(".ok()")} baci razlog, pa se uzme ${code(RESERVE[k])}, kao da ključa nije ni bilo.` });
      }
      const fake = KEYS.filter((k) => got[k].fake), ans = `port=${got.port.value}, workers=${got.workers.value}`;
      f.push({ level: 0, over: true, got, mState: fake.length ? "seen" : "found", out: ["Config", ans, fake.length ? "compare" : "found"], answer: ans, hl: ["pub struct Config {"], say: fake.length ? `Program radi sa ${code(ans)}. Vrednosti koje niko nije napisao: ${code(fake.join(" i "))}. Nigde nema traga o tome.` : `Sve je bilo ispravno, pa rezerva nije ni zatrebala.` });
      return f;
    },
    draw: (f, input) => board(f, input),
  };

  // ---------- 3. upitnik ----------
  const question = {
    id: "upitnik", tab: "3. Upitnik", name: "Result i ?", file: "with_question", title: "Greška se penje do onoga ko ume da odluči", height: 310, best: true,
    lead: "Funkcija vraća <code>Result</code>. Upitnik vrednost propusti dalje, a grešku odmah vrati pozivaocu, sa razlogom i imenom ključa.",
    pro: "Razlog stiže celom putanjom; pozivalac bira da li staje, pokušava ponovo ili zadržava staro", con: "Treba smisliti tip greške, i Result se širi kroz potpise svih funkcija iznad",
    article: [
      ["Šta znači ?", `
        <p>Red <code>let port = field(text, "port")?;</code> je kraći zapis za:</p>
        <pre><code>let port = match field(text, "port") {
    Ok(value) =&gt; value,
    Err(e) =&gt; return Err(From::from(e)),
};</code></pre>
        <p>Dakle, običan <code>return</code>. Nema skrivenog skoka kao kod izuzetaka: svako mesto odakle funkcija može ranije da izađe nosi znak koji se vidi.</p>`],
      ["Od Option do Result", `
        <p><code>find</code> vraća <code>Option</code>, jer „nema“ za njega nije greška. Za nas jeste, pa <code>ok_or(ConfigError::Missing(key))</code> dodaje razlog. Kod <code>parse</code> razlog već postoji, ali ne zna za ključ, pa ga <code>map_err</code> dopunjava. To je ceo posao: <b>na svakom nivou dodaj ono što samo taj nivo zna</b>.</p>`],
      ["Zašto enum, a ne String", `
        <p>Sa tekstom pozivalac može samo da ga ispiše. Sa enumom može da odluči: <code>Missing("workers")</code> da prihvati kao 1, a <code>NotNumber</code> da odbije. Za čoveka je tu <code>Display</code>.</p>`],
      ["Zašto From::from", `
        <p>Upitnik usput pretvara grešku u tip koji funkcija vraća, ako postoji <code>From</code>. Zato funkcija sa <code>Result&lt;_, Box&lt;dyn Error&gt;&gt;</code> može da piše <code>parse(text)?</code> bez ijednog <code>map_err</code>. Test <code>converts_into_boxed_error</code> radi baš to.</p>`],
      ["Zamke", `
        <ul><li><b>? radi samo u funkciji koja vraća <code>Result</code> ili <code>Option</code>,</b> i ne meša ih. Poruka je E0277.</li>
        <li><b>U zatvorenju</b> upitnik izlazi iz zatvorenja, a ne iz funkcije oko njega.</li>
        <li><b>Staje se na prvoj grešci.</b> Ko je napravio tri greške u tekstu, saznaje ih jednu po jednu. Ako to smeta, skupljaj ih u <code>Vec</code>.</li>
        <li><b>Gola greška bez mesta.</b> Ako samo prosleđuješ <code>ParseIntError</code>, na vrhu piše <i>invalid digit found in string</i>, a ne zna se gde.</li></ul>`],
    ],
    frames(input) {
      const { text } = input, f = [], got = {};
      f.push({ level: 1, hl: ["pub fn parse(text: &str) -> Result<Config, ConfigError> {"], say: `Potpis kaže celu istinu: dobićeš ${code("Config")} ili razlog zašto ga nema.` });
      for (const k of KEYS) {
        const r = look(text, k), line = `let ${k} = field(text, "${k}")?;`;
        f.push({ level: 2, key: k, at: r.at, got: { ...got }, hl: [line, ".find(|(name, _)| *name == key)"], say: r.kind === "missing" ? `Traži se ${code(k)}, i ${code("find")} vraća ${code("None")}.` : `Traži se ${code(k)}; uz njega piše ${code(r.raw)}.` });
        if (r.kind !== "ok") {
          const name = r.kind === "missing" ? `Missing("${k}")` : `NotNumber("${k}", ...)`;
          f.push({ level: 2, key: k, at: r.at, err: true, got: { ...got }, out: [name, "razlog i ključ, zajedno", "compare"], hl: [r.kind === "missing" ? ".ok_or(ConfigError::Missing(key))?;" : "value.parse().map_err(|e| ConfigError::NotNumber(key, e))"], say: r.kind === "missing" ? `${code("None")} postaje ${code(name)}. Samo ${code("field")} u ovom trenutku zna koji ključ je tražen, pa ga tu i dodaje.` : `${code("parse")} zna samo da ${code(r.raw)} nije broj. ${code("map_err")} dodaje koji je to ključ.` });
          f.push({ level: 1, key: k, at: r.at, err: true, up: 1, got: { ...got }, out: [name, "stigao u parse", "compare"], hl: [line], say: `Upitnik u ${code("parse")} vidi ${code("Err")} i odmah vraća dalje. Redovi ispod se ne izvršavaju.` });
          f.push({ level: 0, key: k, err: true, up: 2, got: { ...got }, mState: "active", note: "sam odlučuje", out: ["greška za čoveka", message(k, r), "compare"], answer: message(k, r), hl: [r.kind === "missing" ? 'write!(f, "nedostaje {key}")' : 'write!(f, "{key} nije broj")'], say: `${code("main")} i dalje radi, i ima razlog u rukama: „${LC.esc(message(k, r))}“. Može da ga ispiše i stane, ili da zadrži stara podešavanja.` });
          return f;
        }
        got[k] = { value: r.value };
        f.push({ level: 2, key: k, at: r.at, got: { ...got }, hl: [line], say: `${code("Ok")}: upitnik izvadi ${code(r.value)} i ide se na sledeći red.` });
      }
      f.push({ level: 0, over: true, got, mState: "active", note: "dobio Ok(Config)", out: ["Ok(Config)", outcome(text), "found"], answer: outcome(text), hl: ["Ok(Config { port, workers })"], say: `Nijedan upitnik nije imao šta da vrati ranije. Kad je sve u redu, kod se čita kao da grešaka i nema.` });
      return f;
    },
    draw: (f, input) => board(f, input),
  };

  const compare = {
    verdictTitle: "Izabrano: Result i upitnik",
    verdict: () => `<p>Jedino rešenje kod kog pozivalac sazna <b>šta</b> nije u redu i sam odluči šta dalje. <code>unwrap</code> odlučuje umesto njega da se program ruši, a rezerva da se ćuti.</p>
      <ul><li><b>Gde izabrano gubi:</b> ima najviše koda. Tip greške, <code>Display</code> i <code>Error</code> su dvadesetak redova pre prvog korisnog. U skripti od jednog ekrana <code>expect</code> je pošteniji.</li>
      <li><b>Kad je rezerva ipak prava:</b> kad podatka <i>nema</i>, a ne kad je <i>pogrešan</i>.</li>
      <li><b>Brzina nije merena.</b> Upitnik je jedno grananje, a čitanje podešavanja se desi jednom.</li></ul>`,
    article: [
      ["Isti tekst, tri ishoda", `
        <table><thead><tr><th>tekst</th><th>unwrap</th><th>rezerva</th><th>upitnik</th></tr></thead><tbody>
        <tr><td><code>port=8080, workers=4</code></td><td>radi</td><td>radi</td><td>radi</td></tr>
        <tr><td><code>port=808O, workers=4</code></td><td>pad</td><td>port 80, ćuti</td><td>port nije broj</td></tr>
        <tr><td><code>port=8080</code></td><td>pad</td><td>jedan radnik, ćuti</td><td>nedostaje workers</td></tr>
        <tr><td><code>port=70000, workers=4</code></td><td>pad</td><td>port 80, ćuti</td><td>port nije broj</td></tr></tbody></table>
        <p>U poslednjem redu ni izabrano rešenje nije savršeno: 70000 jeste broj, samo je prevelik. Razlog postoji u <code>ParseIntError</code> koji enum nosi u sebi, i poruka može da se dopuni bez promene tipa.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>unwrap</th><th>rezerva</th><th>upitnik</th></tr></thead><tbody>
        <tr><td>ponovno čitanje dok program radi</td><td>loš tekst obara server</td><td>loš tekst tiho menja port</td><td>pozivalac zadrži staro</td></tr>
        <tr><td>poruka na drugom jeziku</td><td>ne može</td><td>nema poruke</td><td>drugi <code>Display</code></td></tr>
        <tr><td>treći ključ</td><td>jedan red</td><td>jedan red</td><td>jedan red</td></tr>
        <tr><td>tekst iz fajla</td><td>još jedan <code>unwrap</code></td><td>još jedna rezerva</td><td>nova varijanta i još jedan <code>?</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Ceo <code>std::io</code> radi ovako: <code>File::open(path)?.read_to_string(&amp;mut text)?</code>. I <code>main</code> sme da vrati <code>Result</code>; tada se <code>Err</code> ispiše i program završi kodom različitim od nule.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Skupljanje svih grešaka.</b> Vrati <code>Result&lt;Config, Vec&lt;ConfigError&gt;&gt;</code>. Bolje za čoveka koji popunjava obrazac, a duže, jer se <code>?</code> ne može upotrebiti između polja.</li>
        <li><b>Paketi <code>thiserror</code> i <code>anyhow</code>.</b> Prvi sam napiše <code>Display</code>, <code>Error</code> i <code>From</code> za enum; običan je u bibliotekama. Drugi je jedan tip za sve greške sa dodatim opisom, <code>.context("čitam podešavanja")?</code>; običan je u programima. Nisu korišćeni ovde.</li>
        <li><b><code>catch_unwind</code>.</b> Hvatanje pada. Služi za granicu ka tuđem kodu, a ne za obradu očekivanih grešaka.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const inside = {
    label: "Šta se krije iza jednog znaka", height: 230,
    frames: () => [
      { v: "field(...)?", on: 0, say: "Izraz ispred upitnika daje <code>Result</code>. Upitnik ga otvori." },
      { v: "Ok(8080)", on: 1, say: "<code>Ok(8080)</code>: vrednost <code>8080</code> ostaje kao rezultat izraza, i funkcija ide dalje." },
      { v: "Err(Missing)", on: 2, say: "<code>Err</code>: greška prvo prođe kroz <code>From::from</code>, da postane tip koji ova funkcija vraća." },
      { v: "Err(Missing)", on: 3, say: "Zatim <code>return Err(…)</code>. Sve što je funkcija do tada napravila uredno se oslobađa, kao i pri svakom izlasku." },
    ],
    draw(f) {
      const A = { x: 20, y: 80, w: 170, h: 54 }, O = { x: 290, y: 20, w: 190, h: 54 }, E = { x: 290, y: 146, w: 190, h: 54 }, R = { x: 560, y: 146, w: 180, h: 54 };
      return [
        ...box("a", A, f.v, { lines: ["Result"], size: 15, state: f.on ? "idle" : "active" }), ...box("o", O, "vrednost", { lines: ["sledeći red"], state: f.on === 1 ? "found" : "idle" }), ...box("e", E, "From::from(e)", { lines: ["u naš tip greške"], state: f.on >= 2 ? "compare" : "idle" }), ...box("r", R, "return Err(...)", { lines: ["kod pozivaoca"], state: f.on === 3 ? "compare" : "idle" }),
        mark.link("w1", 193, 96, 286, 50, { arrow: true, state: f.on === 1 ? "active" : "idle" }), mark.link("w2", 193, 118, 286, 170, { arrow: true, state: f.on >= 2 ? "active" : "idle" }), ...wire("w3", E, R, { state: f.on === 3 ? "active" : "idle" }),
      ];
    },
  };
  const LEVELS = [["field", "NotNumber(port)", "zna ključ"], ["parse", "isto, samo prosledi", "nema šta da doda"], ["load", "config.txt: port nije broj", "zna ime fajla"], ["main", "ispiše i stane", "zna šta treba raditi"]];
  const climb = {
    label: "Svaki nivo doda samo ono što zna", height: 250,
    frames: () => [
      { to: 0, say: "Greška nastaje najniže. <code>field</code> zna koji ključ je tražen, i to upiše." },
      { to: 1, say: "<code>parse</code> nema šta da doda. Jedan upitnik, i greška ide dalje." },
      { to: 2, say: "<code>load</code> je otvorio fajl, pa samo on zna kako se zove. Doda ime." },
      { to: 3, say: "<code>main</code> jedini zna da se program tek pokreće, pa ispiše poruku i stane. Na serveru bi na istom mestu pisalo: zadrži staro." },
    ],
    draw(f) {
      const m = [];
      LEVELS.forEach(([n, t, k], i) => {
        const y = 196 - i * 60, on = i === f.to, seen = i < f.to;
        m.push(mark.cell(`n${i}`, 20, y, 110, 38, n, { size: 15, state: on ? "active" : seen ? "seen" : "idle" }));
        if (on || seen) m.push(mark.cell(`t${i}`, 180, y, 300, 38, t, { size: 14, state: i === 3 ? "found" : on ? "compare" : "seen" }), mark.text(`k${i}`, 500, y + 24, k, { size: 14 }));
        if (i) m.push(mark.link(`w${i}`, 75, y + 58, 75, y + 41, { arrow: true, state: i <= f.to ? "compare" : "idle" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Question mark instead of unwrap", group: "Error handling", home: "rust_patterns/index.html", strict: true,
    summary: "Upitnik vrati grešku pozivaocu, sa razlogom, umesto da unwrap obori program ili da je rezervna vrednost sakrije.",
    input: {
      fields: [{ id: "text", label: "tekst", size: 44 }],
      presets: [
        { label: "Slovo O umesto nule", values: { text: "port=808O, workers=4" } },
        { label: "Ispravan tekst", values: { text: "workers=4, port=8080" } },
        { label: "Nedostaje ključ", values: { text: "port=8080" } },
        { label: "Prevelik broj", values: { text: "port=70000, workers=2" } },
        { label: "Greška tek kod drugog", values: { text: "port=443, workers=dva" } },
      ],
      parse({ text }) {
        const parts = text.split(",");
        if (parts.length > 4) throw new Error("Za prikaz najviše četiri dela odvojena zarezom.");
        const long = parts.find((p) => p.trim().length > 13);
        if (long) throw new Error(`„${long.trim()}“ je predugačko za prikaz; najviše 13 znakova.`);
        if (!/^[\x20-\x7e]*$/.test(text)) throw new Error("Samo slova engleske abecede, cifre i obični znaci.");
        return { text };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], value = () => pick(["1", "80", "8080", "65535", "65536", "x", "", "-4", "+7", "0"]);
        return { text: Array.from({ length: Math.floor(rnd() * 5) }, () => pick([`port=${value()}`, `workers=${value()}`, "host=a", "port"])).join(", ") };
      },
      // unwrap zaista padne, a rezerva zaista prećuti: od njih se to i traži.
      valid({ text }, answer, scene) {
        const find = (key) => { for (const part of text.split(",")) { const [k, ...rest] = part.trim().split("="); if (rest.length && k === key) return rest.join("="); } return null; };
        const num = (t) => (t != null && /^\+?[0-9]+$/.test(t) && +t < 65536 ? +t : null);
        const p = num(find("port")), w = num(find("workers"));
        if (scene.id === "rezerva") return answer === `port=${p ?? 80}, workers=${w ?? 1}`;
        if (p != null && w != null) return answer === `port=${p}, workers=${w}`;
        if (scene.id === "unwrap") return answer === "panic";
        const key = p == null ? "port" : "workers";
        return answer === (find(key) == null ? `nedostaje ${key}` : `${key} nije broj`);
      },
    },
    scenes: [task, unwrap, reserve, question],
    compare,
    deep: {
      title: "Question mark instead of unwrap, dublje",
      figures: { "Struktura": inside, "Rešenje": climb },
      article: [
        ["Problem", `
          <p>Mesto gde se greška <i>desi</i> i mesto gde se zna <i>šta sa njom</i> retko su isto. Između njih je nekoliko funkcija. Greška može da putuje na tri načina: da obori sve, da se izgubi, ili da se preda iz ruke u ruku. Treći je jedini koristan, a dugo je bio najnaporniji za pisanje.</p>`],
        ["Rešenje", `
          <p>Greška je obična vrednost u povratnom tipu, a predaja iz ruke u ruku je jedan znak. Zato nema izgovora da se preskoči. Svaki nivo koji zna nešto novo to doda; ostali samo stave upitnik.</p>`],
        ["Analogija", `
          <p>Radnik u magacinu nađe praznu policu. Može da zaustavi celu firmu, to je <code>unwrap</code>. Može da spakuje nešto slično i ćuti, to je rezerva. Ili da javi šefu: „nema artikla 17 na polici B“. Šef zna da li se čeka, vraća novac ili naručuje drugde.</p>`],
        ["Struktura", `
          <ul><li><b><code>Result&lt;T, E&gt;</code></b>: ili vrednost ili razlog, nikad oboje.</li>
          <li><b>Tip greške</b>: enum sa po jednom varijantom za svaki slučaj koji pozivalac može da razlikuje.</li>
          <li><b><code>?</code></b>: propusti <code>Ok</code>, vrati <code>Err</code>, usput pretvori tip kroz <code>From</code>.</li>
          <li><b>Vrh</b>: <code>main</code>, obrada zahteva ili test. Jedino mesto gde se greška <i>obrađuje</i>.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Sve što dolazi spolja: unos, fajl, mreža, baza.</li>
          <li>Sve što u normalnom radu ponekad ne uspe.</li></ul>
          <p>Ne primenjuje se na ono što može da pukne samo ako je program pogrešan, kao indeks koji si upravo izračunao. Tu je <code>panic</code> pravi odgovor: pozivalac i ne može ništa da uradi.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>unwrap</code> i <code>expect</code> van testova. Za svaki se pitaj: može li ovo da pukne zbog podataka?</li>
          <li>Ako može, promeni povratni tip u <code>Result</code> i stavi <code>?</code>. Prevodilac će te odvesti kroz sve pozivaoce.</li>
          <li><code>Option</code> pretvori sa <code>ok_or</code>, a tuđu grešku dopuni sa <code>map_err</code>.</li>
          <li>Na vrhu napiši šta se stvarno radi sa greškom. Ako tamo opet stoji <code>unwrap</code>, nisi stigao do kraja.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> iz potpisa se vidi šta može da ne uspe.</li>
          <li><b>Za:</b> nema skrivenih izlaza; svaki ima znak.</li>
          <li><b>Protiv:</b> <code>Result</code> se širi naviše kroz potpise.</li>
          <li><b>Protiv:</b> tip greške treba održavati, a prevelik enum niko ne čita.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../let_else/index.html"><b>Let-else and guard clauses</b></a>: rani izlaz kad razlog greške ne treba dalje.</li>
          <li><a href="../error_context/index.html"><b>Error context and source chain</b></a>: šta greška usput treba da pokupi, da bi se na vrhu znalo gde je nastala.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: kako vrh obradi svaku varijantu greške.</li>
          <li><a href="../../patterns/chain_of_responsibility/index.html"><b>Chain of Responsibility</b></a>: i tamo nešto putuje dok ne nađe onoga ko ume da odluči.</li>
          <li><a href="../../architecture/hexagonal/index.html"><b>Hexagonal architecture</b></a>: adapter pretvara tuđu grešku u našu.</li><li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: koji kvar uopšte treba vratiti pozivaocu.</li><li><a href="../../memory/box_dyn_error/index.html"><b>Box&lt;dyn Error&gt;</b></a>: šta <code>?</code> napravi na heap-u, a šta kad greške nema.</li><li><a href="../from_errors/index.html"><b>From for errors instead of map_err</b></a>: kada upitnik sme sam da pretvori grešku, a kada varijantu bira mesto poziva.</li><li><a href="../collect_errors/index.html"><b>Collect all errors</b></a>: kad koraci ne zavise jedan od drugog, pa izlaz na prvoj grešci sakrije ostale.</li><li><a href="../must_use/index.html"><b>#[must_use]</b></a>: zašto <code>Result</code> ne može da se zanemari ćutke, i kako isto dobija sopstveni tip.</li><li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: upitnik i kad razlog za prekid nije greška.</li><li><a href="../track_caller/index.html"><b>#[track_caller]</b></a>: <code>unwrap</code> prijavi red u kom je napisan; kako isto dobija i sopstvena pomoćna funkcija.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html" target="_blank" rel="noopener">Recoverable Errors with Result</a>, <a href="https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html" target="_blank" rel="noopener">To panic! or Not to panic!</a> i <a href="https://doc.rust-lang.org/std/error/trait.Error.html" target="_blank" rel="noopener">std::error::Error</a>.</p>`],
      ],
    },
  });
})();
