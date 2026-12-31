// ExitCode instead of process::exit: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const doc = (path, t) => `<a href="https://doc.rust-lang.org/std/${path}" target="_blank" rel="noopener">${t}</a>`;
  /** Isto što i `parse` u Rustu: ime, razmak, ceo broj. */
  const good = (row) => /^\S+ \d+$/.test(row);
  /** `bad` je mesto prvog neispravnog reda, ili -1; `part` su redovi izveštaja napisani pre njega. */
  const look = (rows) => { const bad = rows.findIndex((r) => !good(r)), part = (bad < 0 ? rows : rows.slice(0, bad)).map((r) => r.replace(" ", ": ")); return { bad, part }; };
  const total = (exit, lines, next) => `kod ${exit}, redova u izveštaju: ${lines}, sledeći izvoz ${next ? "prolazi" : "odbijen"}`;

  // ---------- 0. zadatak ----------
  const P = { x: 214, y: 84, w: 160, h: 74 }, T = (i) => ({ x: 440, y: 34 + i * 72, w: 304, h: 56 });
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Proces nestane, a tri traga ostanu", height: 260,
    lead: "Noćni izvoz čita tabelu red po red i piše izveštaj. Pokreće ga skripta. Kad naiđe neispravan red, program mora da stane. Šta sve mora da bude u redu <b>posle</b> toga?",
    article: [
      ["Šta se tačno traži", `
        <p>Program zauzme <code>izvoz.lock</code>, da dva izvoza ne bi radila istovremeno. Zatim čita <code>ulaz.txt</code> i svaki ispravan red upiše u <code>izvestaj.txt</code>. Na prvom neispravnom staje. Iza njega ostaju:</p>
        <ul><li><b>izlazni kod</b>, po kome skripta odlučuje: 0 pošalji izveštaj, 2 javi da je ulaz loš, 3 probaj kasnije, 4 disk ili fajl;</li>
        <li><b>izveštaj</b>, sa svim redovima pre greške, da se vidi dokle se stiglo;</li>
        <li><b>katanac</b>, kojeg više <b>ne sme</b> da bude, jer bi sledeći izvoz pomislio da ovaj još radi.</li></ul>`],
      ["Zašto je kod važan", `
        <p>Skripta ne čita poruke. <code>izvoz &amp;&amp; posalji</code> gleda samo da li je kod nula. Poruka na ekranu je za čoveka, kod je za program, i trebaju oba.</p>`],
    ],
    frames({ rows }) {
      const { bad, part } = look(rows), fail = bad >= 0, f = [], base = { read: rows.length, exit: fail ? 2 : 0, lines: part.length };
      f.push({ read: 0, say: `Tabela ima redova: ${code(rows.length)}. Svaki treba da bude ime, razmak i ceo broj.` });
      f.push({ read: fail ? bad : rows.length, say: fail ? (bad ? `Ispravnih redova pre prve greške: ${code(bad)}. Oni su obrađeni.` : `Nijedan red još nije obrađen, a već prvi izgleda čudno.`) : `Svi redovi su ispravni.`, on: true });
      if (fail) f.push({ read: bad, bad: true, on: true, say: `Red ${code(bad + 1)}, ${code(rows[bad])}, nema ispravan broj. Dalje se ne ide.` });
      f.push({ ...base, bad: fail, gone: true, n: 1, say: `Proces je završen. Prvo što ostaje je kod, i čita ga skripta: ${fail ? `${code(2)} znači „popravi ulaz“` : `${code(0)} znači „pošalji“`}.` });
      f.push({ ...base, bad: fail, gone: true, n: 2, say: `Drugo je izveštaj. U njemu mora da bude redova: ${code(part.length)}${fail ? ", tačno onoliko koliko ih je ispravno pročitano" : ""}.` });
      f.push({ ...base, bad: fail, gone: true, n: 3, answer: total(base.exit, part.length, true), say: `Treće je katanac, i on mora da <b>nestane</b>. Inače sledeći izvoz ne može ni da počne, ma koliko ulaz bio ispravan.` });
      return f;
    },
    draw(f, { rows }) {
      const { bad } = look(rows), m = [label("l1", 16, 24, "ulaz.txt")];
      rows.forEach((r, i) => m.push(mark.cell(`r${i}`, 16, 34 + i * 40, 150, 32, r, { size: 13, state: f.bad && i === bad ? "compare" : f.bad && i > bad ? "dim" : i < f.read ? "seen" : "idle" })));
      m.push(...box("p", P, "izvoz", { lines: [f.gone ? "proces ne postoji" : f.bad ? "staje" : f.on ? "čita redove" : "kreće"], state: f.gone ? "ghost" : f.bad ? "compare" : "active" }));
      const traces = [[`kod: ${f.exit}`, "čita skripta"], [`izvestaj.txt, redova: ${f.lines}`, "čita čovek"], ["izvoz.lock: obrisan", "gleda sledeći izvoz"]];
      for (let i = 0; i < 3; i++) {
        const on = i < (f.n ?? 0);
        m.push(...box(`t${i}`, T(i), on ? traces[i][0] : "?", { lines: [traces[i][1]], state: !on ? "ghost" : i === f.n - 1 ? "found" : "seen" }));
        if (on) m.push(...wire(`w${i}`, P, T(i), { state: i === f.n - 1 ? "active" : "idle" }));
      }
      return m;
    },
  };

  // ---------- zajednički crtež za tri rešenja ----------
  const ROW = (i) => 40 + i * 28, FRAME = { x: 190, y: 32, w: 270, h: 194 }, SCRIPT = { x: 16, y: 246, w: 728, h: 60 };
  /**
   * `buf` su redovi u baferu, `file` u fajlu; `guard` i `lock` kažu da li čuvar živi i da li je katanac na disku;
   * `lost` znači da je proces nestao sa punim baferom.
   */
  const board = (f, { rows }) => {
    const { bad } = look(rows), m = [label("l1", 16, 24, f.again ? "popravljen ulaz" : "ulaz.txt"), label("l2", 190, 24, f.proc), label("l3", 530, 24, `izvestaj.txt, redova: ${f.file.length}`)];
    rows.forEach((r, i) => m.push(mark.cell(`r${i}`, 16, ROW(i), 150, 24, f.again && !good(r) ? "ispravan red" : r, { size: 12, state: f.again ? (f.over ? "seen" : "idle") : f.at === i ? (i === bad ? "compare" : "active") : i === bad && f.stop ? "compare" : i < (f.read ?? 0) ? "seen" : "idle" })));
    m.push(mark.cell("fr", FRAME.x, FRAME.y, FRAME.w, FRAME.h, "", { state: f.over ? "ghost" : f.stop ? "compare" : "idle" }));
    rows.forEach((_, i) => {
      const t = f.buf[i];
      m.push(mark.cell(`b${i}`, 204, ROW(i), 242, 24, t ? (f.lost ? `izgubljen: ${t}` : t) : "", { size: 12, state: !t ? "ghost" : f.lost ? "compare" : f.hot === "buf" && i === f.buf.length - 1 ? "active" : "seen" }));
      const s = f.file[i];
      m.push(mark.cell(`f${i}`, 530, ROW(i), 214, 24, s ?? "", { size: 12, state: !s ? "ghost" : f.hot === "file" ? "active" : f.done ? "found" : "seen" }));
    });
    m.push(mark.cell("g", 204, 190, 242, 28, f.guard ? "_lock briše katanac u drop" : f.lost ? "drop nije pozvan" : f.over ? "_lock je pušten" : "_lock još ne postoji", { size: 12, state: f.guard ? (f.hot === "lock" ? "active" : "idle") : f.lost ? "compare" : "ghost" }));
    m.push(mark.cell("k", 530, 190, 214, 28, f.lock ? "izvoz.lock" : "nema izvoz.lock", { size: 12, state: f.lock ? (f.over ? "compare" : f.hot === "lock" ? "active" : "idle") : f.done || (f.over && f.hot === "lock") ? "found" : "ghost" }));
    if (f.hot === "file") m.push(mark.link("w1", 464, 104, 526, 104, { arrow: true, state: "active" }));
    if (f.hot === "lock" && !f.over) m.push(mark.link("w2", 464, 204, 526, 204, { arrow: true, state: "active" }));
    m.push(...box("s", SCRIPT, f.seen?.[0] ?? "skripta čeka", { lines: [f.seen?.[1] ?? "kod i poruka stižu kad se proces završi"], state: f.seen ? f.seen[2] : "ghost" }));
    return m;
  };
  /** Zauzimanje i redovi do greške; isto u sva tri, osim redova koda i prve rečenice. */
  const reading = (f, rows, st, first, TAKE) => {
    const { bad, part } = look(rows), buf = [];
    f.push(st({ lock: true, guard: true, hot: "lock", hl: TAKE, say: first }));
    part.forEach((t, i) => {
      buf.push(t);
      f.push(st({ lock: true, guard: true, buf: [...buf], at: i, read: i, hot: "buf", hl: ["writeln!(out, \"{name}: {amount}\")"], say: i ? `I ${code(t)} ide u bafer.` : `Red je ispravan. ${code("writeln!")} ga ostavi u baferu, u memoriji procesa. Bafer je veliki, pa u fajlu još nema ničega.` }));
    });
    return { bad, part, buf };
  };
  const happy = (f, st, { part }, rows, FLUSH, END, okText) => {
    const base = { read: rows.length };
    f.push(st({ ...base, lock: true, guard: true, file: part, hot: "file", hl: FLUSH, say: `Redova sa greškom nema. ${code("flush")} prebaci sve u fajl, i kaže ako ne uspe.` }));
    f.push(st({ ...base, over: true, file: part, hot: "lock", proc: "proces je završen, kod 0", seen: ["kod 0", "poruke nema, izveštaj može da se pošalje", "found"], hl: END, say: okText }));
    f.push(st({ again: true, over: true, done: true, file: part, proc: "sledeći izvoz, kod 0", seen: ["kod 0", "sledeći izvoz je takođe prošao", "found"], hl: END, answer: total(0, part.length, true), say: `Katanca nema, pa sledeći izvoz kreće normalno. Na ispravnom ulazu se tri rešenja ne razlikuju, i zato se greška u prvom lako previdi.` }));
  };
  const state = (x) => ({ proc: "proces radi", buf: [], file: [], lock: false, guard: false, ...x });

  // ---------- 1. process::exit ----------
  const EXIT = "process::exit(code)";
  const withExit = {
    id: "exit", tab: "1. process::exit", name: "process::exit iz petlje", file: "with_exit", title: "Izlaz bez ijednog drop-a", height: 320,
    lead: "Funkcija <code>fail</code> ispiše poruku i završi program, sa bilo kog mesta. Kod je tačan, poruka je jasna, a <code>main</code> ne mora ništa da vraća.",
    pro: "Najkraće: poruka i kod sa bilo kog mesta, bez Result-a kroz funkcije", con: "Nijedan drop se ne izvrši: bafer se gubi, a katanac ostaje na disku",
    article: [
      ["Zašto deluje ispravno", `
        <p>Čuvar <code>Lock</code> postoji i ispravan je. <code>BufWriter</code> se prazni kad nestane. Poruka stigne, i skripta dobije baš kod 2. Na ispravnom ulazu radi sve, uključujući i brisanje katanca, jer <code>main</code> tada stigne do kraja.</p>`],
      ["Šta exit preskače", `
        <p><code>process::exit</code> se ne vraća. Funkcije iznad njega se nikad ne nastave, pa se ne izvrši ni ono što prevodilac dodaje na njihov kraj. Dokumentacija kaže: <i>no destructors on the current stack or any other thread's stack will be run</i>. Memoriju i otvorene fajlove pokupi sistem. Ono što zna samo program, da bafer treba isprazniti i katanac obrisati, ne pokupi niko.</p>`],
      ["Zašto se proba na ekranu ne pokvari", `
        <p>Ko sumnja, obično proba sa <code>print!</code> pre izlaza, i tekst se pojavi. To je izuzetak: <code>exit</code> isprazni bafer samog standardnog izlaza. <code>BufWriter</code> oko istog tog izlaza ne isprazni. Test <code>exit_flushes_only_stdout_itself</code> pokazuje oba u jednom programu: <code>prvi</code> se vidi, <code>drugi</code> ne.</p>`],
      ["Veliki izveštaj zavara još više", `
        <p>Kad se bafer napuni, isprazni se sam i nastavi. Zato kod dužeg ulaza izveštaj nije prazan, nego mu fali <b>kraj</b>, bez ikakvog znaka da fali (test <code>big_reports_lose_only_the_tail</code>).</p>`],
      ["Kada je u redu", `
        <p>Kad više nema šta da se pusti: poziv u <code>main</code>-u posle funkcije koja je sve završila, ili pre nego što je išta zauzeto, kao pri čitanju argumenata.</p>`],
    ],
    frames({ rows }) {
      const f = [], r = reading(f, rows, state, `Program napravi ${code("izvoz.lock")} i čuvara ${code("_lock")}. Čuvarev ${code("drop")} treba da obriše katanac, na bilo kom izlazu.`, ["let _lock = Lock(path);"]);
      if (r.bad < 0) { happy(f, state, { ...r, part: r.part }, rows, ["if out.flush().is_err() {"], ["let _ = fs::remove_file(&self.0);"], `${code("main")} stiže do kraja, čuvar nestaje i briše katanac. ${code("exit")} nije ni pozvan.`); return f; }
      const { bad, buf } = r, n = bad + 1, msg = `izvoz: red ${n} nije ispravan`;
      f.push(state({ lock: true, guard: true, buf, at: bad, read: bad, stop: true, hl: ["fail(2, &format!(\"red {} nije ispravan\", i + 1));"], say: `Red ${code(rows[bad])} nije ispravan. Zove se ${code("fail")}, iz sredine petlje. ${buf.length ? `U baferu čeka redova: ${code(buf.length)}.` : "Bafer je još prazan."}` }));
      f.push(state({ lock: true, buf, read: bad, stop: true, over: true, lost: true, proc: "proces je završen, kod 2", seen: ["kod 2", msg, "active"], hl: [EXIT], say: `Proces nestaje <b>u ovom redu</b>. Skripta dobija tačan kod i jasnu poruku. ${buf.length ? `Ali ${code("BufWriter")} nije pušten, pa je izveštaj prazan` : `Izveštaj je prazan i trebalo je da bude`}, a katanac je i dalje na disku.` }));
      f.push(state({ again: true, lock: true, over: true, proc: "sledeći izvoz, kod 3", seen: ["kod 3", "izvoz: drugi izvoz radi", "compare"], hl: ["Err(e) if e.kind() == AlreadyExists => fail(3, \"drugi izvoz radi\"),"], say: `Ulaz je popravljen i skripta pokreće izvoz ponovo. On nađe katanac i odustane, jer misli da drugi još radi. A ne radi nijedan.` }));
      f.push(state({ again: true, lock: true, over: true, lost: true, proc: "svaki sledeći, kod 3", seen: ["kod 3, svaki put", "dok neko rukom ne obriše izvoz.lock", "compare"], hl: ["let _ = fs::remove_file(&self.0);"], answer: total(2, 0, false), say: `Tako će biti dok neko ne obriše fajl rukom. Red koji ga briše postoji u programu, i ispravan je. Samo nikad nije izvršen.` }));
      return f;
    },
    draw: board,
  };

  // ---------- zajednički put kroz upitnik ----------
  const TAKE = ["let _lock = Lock::take(dir.join(\"izvoz.lock\"))?;"], ASK = ["let (name, amount) = parse(line).ok_or(Failure::BadRow(i + 1))?;"];
  const unwind = (f, rows, r) => {
    const { bad, part, buf } = r;
    f.push(state({ lock: true, guard: true, buf, at: bad, read: bad, stop: true, hl: ASK, say: `Red ${code(rows[bad])} nije ispravan. Upitnik vraća ${code(`Err(BadRow(${bad + 1}))`)} iz funkcije ${code("export")}. Program još radi.` }));
    f.push(state({ lock: true, guard: true, file: part, hot: part.length ? "file" : "lock", read: bad, stop: true, hl: ["let mut out = BufWriter::new(File::create(dir.join(\"izvestaj.txt\"))?);"], say: `Na izlazu iz ${code("export")} lokalne promenljive nestaju, poslednja prva. ${part.length ? `${code("out")} usput prebaci bafer u fajl, redova: ${code(part.length)}.` : `${code("out")} nema šta da prebaci, pa je sledeći na redu ${code("_lock")}.`}` }));
  };

  // ---------- 2. main -> Result ----------
  const mainResult = {
    id: "result", tab: "2. main vraća Result", name: "main -> Result", file: "main_result", title: "Sve se počisti, a kod je uvek 1", height: 320,
    lead: "Greška putuje upitnikom do <code>main</code>-a, i <code>main</code> je vrati. Usput svaka funkcija završi kako treba, pa se izvrše i njeni <code>drop</code>-ovi.",
    pro: "Čišćenje radi samo; za mali program ne treba nijedan red više", con: "Svaka greška daje kod 1, a poruka je Debug oblik, za programera",
    article: [
      ["Šta je popravljeno", `
        <p>Nema mesta sa kog se izlazi iz programa. Postoji samo izlaz iz funkcije. Bafer i katanac su lokalne promenljive funkcije <code>export</code>, i kad se <code>main</code> nastavi, obe su već puštene.</p>`],
      ["Ko ispisuje poruku", `
        <p><code>main</code> sme da vrati sve što ima trait <code>Termination</code>. Za <code>Result</code> on ispiše <code>Error: </code> i grešku u <code>Debug</code> obliku, na standardni izlaz za greške, i vrati <code>ExitCode::FAILURE</code>. Zato se ovde vidi <code>Error: BadRow(3)</code>, a ne rečenica. Zato i tip greške mora da ima <code>Debug</code>; bez njega je <code>E0277</code>.</p>`],
      ["Gde tačno pukne", `
        <p>Kod skripte. Loš ulaz treba popraviti, a zauzet izvoz samo pokušati ponovo, a oba daju 1 (test <code>other_failures</code>). Skripta bi morala da čita tekst poruke, i to onaj koji zavisi od imena varijante u kodu.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad nikoga ne zanima <i>koja</i> je greška: program koji pokreće čovek, primer, alat za jednokratnu upotrebu. Sa tipom kao što je <code>anyhow::Error</code> i poruka je čitljiva, jer njegov <code>Debug</code> ispisuje rečenicu i uzroke.</p>`],
    ],
    frames({ rows }) {
      const f = [], r = reading(f, rows, state, `${code("export")} zauzme katanac i drži ga preko čuvara ${code("_lock")}. Oboje pripadaju funkciji ${code("export")}, a ne ${code("main")}-u.`, TAKE);
      if (r.bad < 0) { happy(f, state, r, rows, ["out.flush()?;"], ["export(Path::new(&dir))"], `${code("export")} vraća ${code("Ok(())")}, čuvar briše katanac, a ${code("main")} vraća isto to dalje. Kod je ${code(0)}.`); return f; }
      const n = r.bad + 1;
      unwind(f, rows, r);
      f.push(state({ file: r.part, over: true, stop: true, read: r.bad, hot: "lock", proc: "proces je završen, kod 1", seen: ["kod 1", `Error: BadRow(${n})`, "active"], hl: ["export(Path::new(&dir))"], say: `${code("_lock")} briše katanac, i tek onda se nastavlja ${code("main")}. On vraća ${code("Err")}, a jezik ga ispiše u ${code("Debug")} obliku i završi sa kodom ${code(1)}.` }));
      f.push(state({ file: r.part, over: true, stop: true, read: r.bad, hot: "lock", proc: "proces je završen, kod 1", seen: ["kod 1: popraviti ulaz ili probati kasnije?", `Error: BadRow(${n}), Error: Busy i Error: Io(..) daju isti kod`, "compare"], hl: ["#[derive(Debug)]"], say: `Skripta sada zna samo da <b>nije uspelo</b>. Loš red, zauzet izvoz i pun disk daju isti kod ${code(1)}, a dogovoreno je ${code(2)}.` }));
      f.push(state({ again: true, over: true, done: true, file: rows, proc: "sledeći izvoz, kod 0", seen: ["kod 0", "popravljen ulaz je prošao", "found"], hl: ["Ok(_) => Ok(Lock(path)),"], answer: total(1, r.part.length, true), say: `Kad neko ipak popravi red, sledeći izvoz prolazi: katanca nema, i izveštaj ima redova: ${code(rows.length)}.` }));
      return f;
    },
    draw: (f, input) => board({ ...f, file: f.file === input.rows ? fixed(input.rows) : f.file }, input),
  };
  const fixed = (rows) => rows.map((r) => (good(r) ? r.replace(" ", ": ") : "ispravan red"));

  // ---------- 3. ExitCode ----------
  const CODE = "ExitCode::from(e.code())", SAY = "eprintln!(\"izvoz: {e}\");", MATCH = "match export(Path::new(&dir)) {";
  const exitCode = {
    id: "kod", tab: "3. ExitCode", name: "main -> ExitCode", file: "exit_code", title: "Prvo se sve vrati, pa se bira kod", height: 320, best: true,
    lead: "Greška putuje isto kao u prethodnom rešenju. Na kraju je <code>main</code> pogleda, ispiše rečenicu i vrati <code>ExitCode</code> koji joj odgovara.",
    pro: "Čišćenje je završeno pre izbora koda; svaka vrsta greške ima svoj kod, na jednom mestu", con: "Više redova: Display, code i match u main-u; kod je samo od 0 do 255",
    article: [
      ["Ideja", `
        <p>Razdvojene su dve odluke. <b>Da se stane</b> odlučuje funkcija koja je naišla na grešku. <b>Kako se to javlja spolja</b> odlučuje <code>main</code>, jedini koji zna da je program pokrenula skripta. <code>export</code> ne zna ništa o kodovima, pa može da se pozove i iz testa ili iz servera, a da ih ne obori.</p>`],
      ["Zašto posao nije u main-u", `
        <p>Ovo je detalj od kog zavisi redosled. Dok <code>match</code> bira kod, <code>export</code> se već vratio: bafer je na disku, katanac je obrisan. Da su <code>_lock</code> i <code>out</code> lokalne promenljive <code>main</code>-a, i one bi bile puštene, ali tek posle ispisa i izbora koda. A ko bi u takav <code>main</code> ubacio <code>process::exit</code>, vratio bi prvu grešku.</p>`],
      ["Tabela kodova je match", `
        <p><code>Failure::code</code> je iscrpan <code>match</code>. Nova varijanta greške ne može da se doda, a da neko ne odluči koji kod nosi. Kod <code>process::exit(2)</code> po programu tu odluku niko ne traži. U ovom fajlu poziva <code>fail</code> ima sedam, i svaki nosi svoj broj.</p>`],
      ["Zamke", `
        <ul><li><b>Samo <code>u8</code>.</b> <code>ExitCode::from(256)</code> se ne prevodi. <code>process::exit(256)</code> se prevodi, a na Linuxu skripta dobije 0, dakle uspeh (test <code>exit_256_looks_like_success</code>).</li>
        <li><b><code>drop</code> guta grešku.</b> Na putu sa greškom bafer se isprazni u <code>drop</code>-u, i ako to ne uspe, niko ne sazna. Ovde je prihvatljivo, jer se neuspeh ionako javlja. Na uspešnom putu zato stoji <code>out.flush()?</code>; zašto, piše na stranici <a href="../explicit_close/index.html">Explicit close instead of Drop</a>.</li>
        <li><b>Prekid spolja.</b> Kad proces ubije signal, <code>drop</code> se opet ne izvrši. Katanac u obliku fajla to ne preživljava ni u ovom rešenju.</li>
        <li><b>Druge niti.</b> Kad se <code>main</code> vrati, proces se završava i sa nitima koje još rade. Ako drže nešto važno, sačekaj ih; vidi <a href="../graceful_shutdown/index.html">Graceful shutdown</a>.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Kodovi 0 i 1 imaju imena, <code>ExitCode::SUCCESS</code> i <code>ExitCode::FAILURE</code>. Vrednost ne može da se pročita nazad iz <code>ExitCode</code>, pa test proverava <code>e.code()</code>, ili pokrene ceo program, kao ovde. Može i <code>main() -&gt; Result&lt;ExitCode, E&gt;</code>, kad i uspeh ima više kodova.</p>`],
    ],
    frames({ rows }) {
      const f = [], r = reading(f, rows, state, `Isti početak: katanac i čuvar pripadaju funkciji ${code("export")}. ${code("main")} je samo pozvao i čeka odgovor.`, TAKE);
      if (r.bad < 0) { happy(f, state, r, rows, ["out.flush()?;"], ["Ok(()) => ExitCode::SUCCESS,"], `${code("export")} je gotov i katanac je obrisan. ${code("main")} vraća ${code("ExitCode::SUCCESS")}, što je ${code(0)}.`); return f; }
      const n = r.bad + 1;
      unwind(f, rows, r);
      f.push(state({ file: r.part, stop: true, read: r.bad, proc: "proces radi: main bira kod", hl: [MATCH, "Failure::BadRow(_) => 2,"], say: `${code("_lock")} je obrisao katanac i ${code("export")} se vratio. <b>Proces još radi</b>, a sve je već počišćeno. ${code("main")} gleda grešku: ${code("BadRow")} nosi kod ${code(2)}.` }));
      f.push(state({ file: r.part, over: true, stop: true, read: r.bad, proc: "proces je završen, kod 2", seen: ["kod 2: popravi ulaz", `izvoz: red ${n} nije ispravan`, "found"], hl: [SAY, CODE], say: `Poruka je rečenica iz ${code("Display")}, a kod je onaj iz dogovora. Za čoveka jedno, za skriptu drugo, oboje na jednom mestu.` }));
      f.push(state({ again: true, over: true, done: true, file: rows, proc: "sledeći izvoz, kod 0", seen: ["kod 0", "popravljen ulaz je prošao", "found"], hl: ["Ok(()) => ExitCode::SUCCESS,"], answer: total(2, r.part.length, true), say: `Kad je red popravljen, sledeći izvoz prolazi. Sva tri traga prvog su bila ispravna: kod ${code(2)}, redova u izveštaju ${code(r.part.length)}, i nijedan zaostao katanac.` }));
      return f;
    },
    draw: (f, input) => board({ ...f, file: f.file === input.rows ? fixed(input.rows) : f.file }, input),
  };

  const compare = {
    verdictTitle: "Izabrano: main vraća ExitCode",
    verdict: () => `<p>Samo izabrano rešenje ostavlja sva tri traga ispravna. <code>process::exit</code> iz petlje javi tačan kod, a ostavi prazan izveštaj i katanac koji zaustavi svaki sledeći izvoz. <code>main -&gt; Result</code> počisti sve, a skripti kaže samo „nije uspelo“.</p>
      <ul><li><b>Gde izabrano gubi:</b> u dužini. Program koji pokreće čovek i koji nema dogovor o kodovima dobro prolazi sa <code>main -&gt; Result</code>, bez <code>Display</code>-a i bez <code>match</code>-a.</li>
      <li><b>I gde još:</b> kad greška nastane pre nego što je išta zauzeto, <code>process::exit</code> je jednako ispravan i kraći. Tako završavaju čitači argumenata.</li>
      <li><b>Šta ne rešava nijedno:</b> signal ili nestanak struje. Ako katanac mora da preživi i to, treba brava koju pušta sistem, a ne fajl koji neko briše.</li>
      <li><b>Brzina nije merena.</b> Program se završi jednom.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>process::exit</th><th>main -&gt; Result</th><th>main -&gt; ExitCode</th></tr></thead><tbody>
        <tr><td>nova vrsta greške, sa svojim kodom</td><td>broj na mestu poziva</td><td>kod ostaje 1</td><td>varijanta, tekst i kod; <code>match</code> ih traži</td></tr>
        <tr><td>još jedan privremeni fajl</td><td>brisanje pre svakog <code>exit</code>-a</td><td>još jedan čuvar</td><td>još jedan čuvar</td></tr>
        <tr><td>izvoz se zove i iz servera</td><td>loš red obara server</td><td><code>export</code> ostaje isti</td><td><code>export</code> ostaje isti</td></tr>
        <tr><td>test za loš red</td><td>samo kao poseban proces</td><td><code>export</code> se pozove i vrati <code>Err</code></td><td><code>export</code> se pozove i vrati <code>Err</code></td></tr>
        <tr><td>poruka na drugom jeziku</td><td>svaki <code>fail</code></td><td>nema gde, ispis je <code>Debug</code></td><td><code>Display</code></td></tr></tbody></table>`],
      ["Iz standardne biblioteke i paketa", `
        <ul><li><b>Dokumentacija za <code>process::exit</code></b> i sama preporučuje da se iz <code>main</code>-a vrati <code>ExitCode</code> ili <code>Result</code>, a da se <code>exit</code> zove samo tamo gde više nema šta da se pusti.</li>
        <li><b>ripgrep</b> ima baš ovaj oblik: <code>fn main() -&gt; ExitCode</code> poziva <code>run</code>, ispiše grešku i vrati 2.</li>
        <li><b>clap</b> kod loših argumenata ispiše poruku i završi proces kodom 2, metodom <code>Error::exit</code>. To je u redu, jer se argumenti čitaju pre svega ostalog. Ko ne želi izlaz, zove <code>try_parse</code>.</li>
        <li><b><code>clippy::exit</code></b> javlja <code>usage of \`process::exit\`</code>. Podrazumevano je isključen; korisno ga je uključiti u biblioteci.</li></ul>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Panika.</b> Čuvari se tada izvrše, ali je kod uvek 101, a poruka je za programera. Loš ulaz nije greška u programu; vidi <a href="../panic_or_result/index.html">Panic or Result</a>.</li>
        <li><b><code>process::abort</code>.</b> Još grublji od <code>exit</code>-a: ne prazni ni standardni izlaz. Za stanje iz kog se ne sme nastaviti.</li>
        <li><b><code>exit(code)</code> kao poslednji red <code>main</code>-a,</b> posle funkcije koja se vratila. Ispravno, i isto što i izabrano, dok neko u <code>main</code> ne doda promenljivu kojoj treba <code>drop</code>.</li>
        <li><b>Ručno čišćenje pre svakog <code>exit</code>-a.</b> Sedam mesta koja moraju da se slože, umesto jednog čuvara.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const M = { x: 16, y: 34, w: 500, h: 206 }, X = { x: 40, y: 80, w: 452, h: 136 }, LOOP = { x: 64, y: 136, w: 200, h: 56 }, OUT = { x: 590, y: 88, w: 154, h: 120 };
  const paths = {
    label: "Dva puta iz iste petlje", height: 262,
    frames: () => [
      { say: "Funkcije su ugneždene: <code>main</code> je pozvao <code>export</code>, a petlja je u njemu naišla na loš red. Čuvari žive u <code>export</code>-u." },
      { exit: true, say: "<code>process::exit</code> ide pravo iz petlje van procesa. Nijedna ivica između nije pređena kako treba, pa se ono što stoji na njoj ne izvrši." },
      { step: 1, say: "Upitnik izlazi samo iz <code>export</code>-a. Prelazi preko njegove ivice, i tu se izvrše oba <code>drop</code>-a." },
      { step: 2, say: "<code>main</code> dobija grešku kao običnu vrednost, i bira kod. Tek preko njegove ivice se izlazi iz procesa." },
    ],
    draw(f) {
      const m = [mark.cell("m", M.x, M.y, M.w, M.h, "", { state: f.exit ? "ghost" : f.step === 2 ? "active" : "idle" }), label("ml", 30, 58, f.step === 2 ? "main: bira kod 2" : "main"),
        mark.cell("x", X.x, X.y, X.w, X.h, "", { state: f.exit ? "compare" : f.step ? "seen" : "idle" }), label("xl", 54, 104, f.exit ? "export: drop se ne izvrši" : f.step ? "export: out i _lock su pušteni" : "export: drži out i _lock")];
      m.push(...box("p", LOOP, "petlja", { lines: ["red nije ispravan"], state: f.step === 2 ? "seen" : "active" }), ...box("o", OUT, "skripta", { lines: [f.exit || f.step === 2 ? "kod 2" : "čeka", f.exit ? "ostao katanac" : f.step === 2 ? "sve počišćeno" : ""], state: f.exit ? "compare" : f.step === 2 ? "found" : "ghost" }));
      if (f.exit) m.push(mark.link("a", 268, 164, 586, 164, { arrow: true, state: "compare" }));
      if (f.step) m.push(mark.link("b", 268, 172, 478, 172, { arrow: true, state: f.step === 1 ? "active" : "idle" }));
      if (f.step === 2) m.push(mark.link("c", 496, 172, 586, 172, { arrow: true, state: "active" }));
      return m;
    },
  };
  const ENDS = [["exit(7) usred main-a", "ne", "7"], ["exit(7) posle bloka sa čuvarom", "da", "7"], ["main vrati ExitCode 7", "da", "7"], ["main vrati Err(7)", "da", "1"], ["panika u main-u", "da", "101"]];
  const ends = {
    label: "Pet završetaka istog programa", height: 290,
    frames: () => [
      { on: 0, say: "Čuvar je lokalna promenljiva u <code>main</code>-u, a program se završava pozivom <code>exit</code>. Kod je tačan, <code>drop</code> se ne izvrši." },
      { on: 1, say: "Isti poziv, ali se čuvarov blok završio red ranije. <code>exit</code> tada nema šta da preskoči." },
      { on: 2, say: "<code>main</code> vraća <code>ExitCode</code>. Ovo je jedini red u kome kod biraš slobodno, a o redosledu ne moraš da brineš." },
      { on: 3, say: "Broj 7 je ovde greška, a ne kod. <code>Result</code> ga ispiše kao <code>Error: 7</code> i završi sa 1." },
      { on: 4, say: "I panika pusti čuvara, dok je razmotavanje uključeno. Kod je 101, šta god da je uzrok." },
    ],
    draw(f) {
      const m = [label("h0", 12, 26, "kako se završi"), label("h1", 400, 26, "drop izvršen"), label("h2", 580, 26, "izlazni kod")];
      ENDS.forEach(([t, d, c], i) => {
        const y = 38 + i * 48, on = i === f.on;
        m.push(mark.cell(`a${i}`, 12, y, 360, 36, t, { size: 14, state: on ? "active" : i < f.on ? "seen" : "idle" }));
        if (i <= f.on) m.push(mark.cell(`d${i}`, 400, y, 150, 36, d, { size: 14, state: d === "da" ? "found" : "compare" }), mark.cell(`c${i}`, 580, y, 150, 36, c, { size: 14, state: on ? "active" : "seen" }));
      });
      return m;
    },
  };

  LC.start({
    title: "ExitCode instead of process::exit", group: "Error handling", home: "rust_patterns/index.html", strict: true, date: "2026-12-31",
    summary: "process::exit ne pušta nijedan Drop, pa se bafer izgubi, a katanac ostane; main vraća ExitCode tek kad je sve počišćeno.",
    input: {
      fields: [{ id: "rows", label: "redovi tabele", size: 44 }],
      presets: [
        { label: "Treći red je loš", values: { rows: "cigla 30, vrata 5, crep x, prozor 8" } },
        { label: "Sve je ispravno", values: { rows: "cigla 30, vrata 5, crep 12, prozor 8" } },
        { label: "Loš već prvi red", values: { rows: "cigla, vrata 5" } },
        { label: "Loš poslednji red", values: { rows: "cigla 30, vrata 5, crep 12, prozor 8, greda 4m" } },
        { label: "Dva loša reda", values: { rows: "cigla 30, vrata pet, crep x" } },
      ],
      parse({ rows }) {
        const list = rows.split(",").map((t) => t.trim()).filter(Boolean);
        for (const t of list) if (!/^[a-zčćžšđ]{1,8}( [0-9a-zčćžšđ]{1,5})?$/.test(t)) throw new Error(`„${t}“: piši ime malim slovima (do 8) i količinu, na primer „cigla 30“. Loša količina može da bude „x“, ili da je nema.`);
        if (!list.length || list.length > 5) throw new Error("Za prikaz: od jednog do pet redova.");
        return { rows: list };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), names = ["cigla", "vrata", "crep", "prozor", "greda"], bad = [" x", "", " 4m"];
        return { rows: Array.from({ length: 1 + int(5) }, () => names[int(5)] + (int(4) ? ` ${int(100)}` : bad[int(3)])) };
      },
      // Prva dva rešenja imaju svaki svoj kvar: izgubljen bafer i katanac, odnosno uvek isti kod.
      valid({ rows }, answer, { id }) {
        let lines = 0;
        while (lines < rows.length && Number.isInteger(Number(rows[lines].split(" ")[1] || "x"))) lines++;
        const fine = lines === rows.length, exit = fine ? 0 : id === "result" ? 1 : 2, lost = !fine && id === "exit";
        return answer === `kod ${exit}, redova u izveštaju: ${lost ? 0 : lines}, sledeći izvoz ${lost ? "odbijen" : "prolazi"}`;
      },
    },
    scenes: [task, withExit, mainResult, exitCode],
    compare,
    deep: {
      title: "ExitCode instead of process::exit, dublje",
      figures: { "Struktura": paths, "Rešenje": ends },
      article: [
        ["Problem", `
          <p>U Rustu se čišćenje piše jednom, u <code>drop</code>, i računa se da će se izvršiti na svakom izlazu iz funkcije. <code>process::exit</code> nije izlaz iz funkcije. Zato jedan red u dubini programa poništi pažnju uloženu svuda iznad, a da se ni na jednom od tih mesta ništa ne vidi.</p>`],
        ["Rešenje", `
          <p>Neka se funkcije uvek vraćaju, i kad ne uspeju, a neka kod izabere poslednja od njih. Svaki red na slici je proveren pravim programom, u testu <code>what_each_ending_runs</code>.</p>`],
        ["Analogija", `
          <p>Radionica na kraju smene. Izaći kroz vrata znači usput isključiti mašine, predati ključ i upisati se u knjigu. Iskočiti kroz prozor je brže, i portir opet zna da si otišao. Ključ je u tvom džepu, a jutarnja smena stoji pred vratima.</p>`],
        ["Struktura", `
          <ul><li><b>Funkcija koja radi posao</b>, <code>export</code>: drži sve što treba pustiti i vraća <code>Result</code>.</li>
          <li><b>Tip greške</b>, <code>Failure</code>: jedna varijanta po odluci koju pozivalac može da donese.</li>
          <li><b>Prevod u kod</b>, <code>Failure::code</code>: iscrpan <code>match</code>, dogovor sa skriptom.</li>
          <li><b><code>main</code></b>: pozove, ispiše, vrati <code>ExitCode</code>. Ne drži ništa svoje.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Program pokreće drugi program i gleda izlazni kod.</li>
          <li>Išta u programu računa na <code>drop</code>: bafer, privremeni fajl, vraćanje terminala u obično stanje.</li></ul>
          <p>Za program koji ne drži ništa i ima samo „uspelo“ i „nije“, dovoljan je <code>main</code> koji vraća <code>Result</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Potraži <code>process::exit</code> u celom projektu, i u bibliotekama. Uključi <code>clippy::exit</code> da se ne vrati.</li>
          <li>Premesti telo <code>main</code>-a u funkciju koja vraća <code>Result&lt;(), Failure&gt;</code>.</li>
          <li>Svaki poziv sa brojem zameni varijantom greške, a broj prebaci u <code>Failure::code</code>.</li>
          <li>U <code>main</code>-u ostavi samo <code>match</code>.</li>
          <li>Na uspešnom putu dodaj izričit <code>flush()?</code>.</li>
          <li>Napiši test koji <b>pokrene program</b> sa lošim ulazom, i proveri kod, sadržaj fajlova i šta je ostalo u folderu. Pa ga pokreni drugi put.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> loš red ne ostavlja katanac, pa sledeći izvoz ne čeka da ga neko obriše.</li>
          <li><b>Za:</b> spisak kodova je na jednom mestu, i prevodilac traži da bude potpun.</li>
          <li><b>Za:</b> <code>export</code> može da se testira kao obična funkcija.</li>
          <li><b>Protiv:</b> greška mora da prođe kroz potpise svih funkcija između, što <code>exit</code> ne traži.</li>
          <li><b>Protiv:</b> ne štiti od signala. Za Ctrl+C treba poseban put, koji opet vodi do urednog povratka iz <code>main</code>-a.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../raii_guard/index.html"><b>RAII guard instead of manual cleanup</b></a>: čuvar na kome ovo rešenje počiva, i ostali načini da se <code>drop</code> preskoči.</li>
          <li><a href="../explicit_close/index.html"><b>Explicit close instead of Drop</b></a>: zašto na uspešnom putu ipak stoji <code>flush</code>.</li>
          <li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: šta je greška u ulazu, a šta u programu.</li>
          <li><a href="../error_enum/index.html"><b>Error enum instead of String errors</b></a>: tip po kome <code>main</code> može da odluči.</li>
          <li><a href="../from_errors/index.html"><b>From for errors instead of map_err</b></a>: kako <code>io::Error</code> sam postane <code>Failure</code>.</li>
          <li><a href="../graceful_shutdown/index.html"><b>Graceful shutdown</b></a>: isti uredan izlaz kad posao rade niti.</li>
          <li><a href="../../memory/panic_unwind/index.html"><b>Panic and unwinding</b></a>: put kojim <code>drop</code> prođe i kad program padne.</li>
          <li><a href="../../memory/drop_order/index.html"><b>Drop order</b></a>: zašto je <code>out</code> pušten pre <code>_lock</code>-a.</li></ul>`],
        ["Dokumentacija", `
          <p>${doc("process/fn.exit.html", "std::process::exit")}, ${doc("process/struct.ExitCode.html", "ExitCode")}, ${doc("process/trait.Termination.html", "Termination")} i ${doc("fs/struct.File.html#method.create_new", "File::create_new")}.</p>`],
      ],
    },
  });
})();
