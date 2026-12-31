// Compile-time assertions: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 244, RW = 136, STEP = 148;
  const money = (row) => (row ? `${row.price} din` : "nema cene");
  /** Prvi red po zapisanom redu, i najmanji red u koji paket staje. */
  const first = ({ rows, kg }) => rows.find((r) => kg <= r.limit);
  const right = ({ rows, kg }) => rows.filter((r) => kg <= r.limit).sort((a, b) => a.limit - b.limit)[0];
  /** Mesto prvog reda čija granica nije veća od prethodne; -1 kad granice rastu. */
  const broken = (rows) => rows.findIndex((r, i) => i > 0 && rows[i - 1].limit >= r.limit);
  const sorted = (rows) => [...rows].sort((a, b) => a.limit - b.limit);

  // ---------- zajednički crtež ----------
  // Gore su tri trenutka u životu programa, ispod cenovnik iz unosa, i ispod svakog reda ono što je za njega upravo provereno.
  const board = (f) => {
    const m = f.steps.map(([t, state], i) => mark.cell(`s${i}`, 16 + i * 248, 12, 232, 34, t, { size: 13, state }));
    m.push(label("l", 16, 74, f.title ?? "cenovnik posle izmene"));
    f.rows.forEach((r, i) => {
      const x = 16 + i * STEP, k = r.limit, c = f.checks?.[i];
      m.push(...box(`r${k}`, { x, y: 84, w: RW, h: 54 }, `do ${r.limit} kg`, { lines: [money(r)], state: f.hot?.[i] ?? "idle" }));
      m.push(mark.cell(`c${i}`, x, 146, RW, 28, c?.[0] ?? "", { size: 13, state: c?.[1] ?? "ghost" }));
    });
    m.push(mark.cell("note", 16, 194, 728, 36, f.note[0], { size: 14, state: f.note[1] }));
    return m;
  };
  const LATER = ["", "ghost"];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan red na pogrešnom mestu, i nijedna poruka", height: H,
    lead: "Cena dostave se čita iz male tabele u kodu: prvi red u koji paket staje. To je tačno samo dok granice rastu. Neko doda red i ne primeti da redosled nešto znači.",
    article: [
      ["Šta se tačno traži", `
        <p>Red kaže do koliko kilograma važi i koliko košta. Ispravna cena je ona iz <b>najmanje</b> granice u koju paket staje. Tabela stoji u izvornom kodu, dakle poznata je cela pre nego što program krene. Pitanje je ko i kada primeti da nije uređena.</p>`],
      ["Tabela na slici i tabela u kodu", `
        <p>U kodu sva tri rešenja stoji cenovnik <b>pre</b> izmene: 2, 10 i 20 kg, i on je ispravan. Slika prikazuje cenovnik iz unosa, dakle posle izmene. Test <code>page_example</code> u isti kod upiše izmenjenu tabelu, prevede ga i pokrene.</p>`],
      ["Ovakvih pravila ima svuda", `
        <p>Tabela kroz koju se traži polovljenjem mora da bude uređena. Veličina bafera mora da bude stepen dvojke. Zaglavlje poruke mora da ima tačno 16 bajtova. Dva spiska moraju da imaju isti broj redova. Svako od njih je izraz sa konstantama, i svako obično živi u komentaru.</p>`],
    ],
    frames(input) {
      const { rows, kg } = input, ok = right(input), got = first(input), bad = broken(rows), checks = [], base = { rows, steps: [LATER, LATER, [`paket: ${kg} kg`, "active"]] };
      const f = [{ ...base, note: ["red važi do svoje granice", "idle"], say: `Redova u cenovniku: ${code(rows.length)}. Paket ima ${code(`${kg} kg`)}. Koliko treba da košta?` }];
      rows.forEach((r, i) => {
        const fits = kg <= r.limit;
        checks[i] = fits ? ["staje", "seen"] : ["ne staje", "dim"];
        f.push({ ...base, checks: [...checks], hot: { [i]: "active" }, note: [`${kg} ≤ ${r.limit}: ${fits ? "da" : "ne"}`, "active"], say: fits ? `U red ${code(`do ${r.limit} kg`)} staje. To je jedan kandidat, cena ${code(money(r))}.` : `U red ${code(`do ${r.limit} kg`)} ne staje.` });
      });
      f.push({ ...base, checks: [...checks], hot: ok ? { [rows.indexOf(ok)]: "found" } : {}, note: [ok ? `najmanja granica u koju staje: ${ok.limit} kg` : "paket ne staje ni u jedan red", "found"], say: ok ? `Od svih u koje staje, važi najmanja granica: ${code(`${ok.limit} kg`)}. Cena je ${code(money(ok))}.` : `Paket je teži od svih granica, pa cene nema.` });
      const answer = `ispravno: ${money(ok)}`;
      f.push({ ...base, checks, hot: bad > 0 ? { [bad - 1]: "compare", [bad]: "compare" } : ok ? { [rows.indexOf(ok)]: "found" } : {}, note: [answer, "found"], answer, say: bad < 0 ? `Granice ovde rastu, pa je prvi red u koji paket staje ujedno i najmanji. Kod sme da stane na njemu.` : got === ok ? `Red ${code(`${rows[bad].limit} kg`)} stoji iza ${code(`${rows[bad - 1].limit} kg`)}. Za ovaj paket to slučajno ne smeta, za neki drugi hoće.` : `Red ${code(`${rows[bad].limit} kg`)} stoji iza ${code(`${rows[bad - 1].limit} kg`)}. Ko čita redom i stane na prvom u koji paket staje, uzeće ${code(money(got))}.` });
      return f;
    },
    draw: board,
  };

  // ---------- zajednički koraci ----------
  /** Poređenje susednih granica dok se ne naiđe na lošu; `each` pravi kadar za svaki par. */
  const pairs = (rows, each) => {
    const bad = broken(rows), checks = [];
    for (let i = 1; i < rows.length && (bad < 0 || i <= bad); i++) {
      const [a, b] = [rows[i - 1].limit, rows[i].limit], ok = a < b;
      checks[i] = [`${a} < ${b}: ${ok ? "da" : "ne"}`, ok ? "seen" : "compare"];
      each({ checks: [...checks], hot: { [i - 1]: ok ? "active" : "compare", [i]: ok ? "active" : "compare" } }, a, b, ok);
    }
    return { bad, checks };
  };
  /** Red po red, do prvog u koji paket staje. */
  const walk = ({ rows, kg }, each) => {
    const checks = [];
    for (let i = 0; i < rows.length; i++) {
      const fits = kg <= rows[i].limit;
      checks[i] = [`${kg} ≤ ${rows[i].limit}: ${fits ? "da" : "ne"}`, fits ? "active" : "dim"];
      each({ checks: [...checks], hot: { [i]: "active" } }, rows[i], fits);
      if (fits) break;
    }
    return checks;
  };
  const FIND = "let row = PRICES.iter().find(|(limit, _)| kg <= *limit)?;";
  const priced = (got, ok) => `cena: ${money(got)}, ispravno: ${money(ok)}`;
  const stepSay = (r, fits) => (fits ? `Paket staje u red ${code(`do ${r.limit} kg`)}, i pretraga se tu završava. Dalje redove ne gleda.` : `U red ${code(`do ${r.limit} kg`)} ne staje, pa se ide na sledeći red.`);

  // ---------- 1. komentar ----------
  const comment = {
    id: "komentar", tab: "1. Komentar", name: "Pravilo u komentaru", file: "comment", title: "Kompajler komentare ne čita", height: H,
    lead: "Iznad tabele piše da redovi moraju da budu uređeni. Funkcija <code>price</code> se na to oslanja.",
    pro: "Pravilo je zapisano tačno tamo gde se menja", con: "Niko ga ne proverava, pa greška izađe kao pogrešna cena",
    article: [
      ["Zašto izgleda dovoljno", `
        <p>Tabela ima tri reda i staje u jedan pogled. Ko je pisao, zna pravilo. Ko menja, vidi komentar, ako pogleda iznad. Kad tabela naraste ili se spoje dve izmene, nov red završi tamo gde je bilo mesta.</p>`],
      ["Zašto se kasno otkrije", `
        <p>Program ne padne. Vrati cenu koja postoji u tabeli i izgleda razumno. Uz to je pogrešna samo za neke težine: u početnom primeru za pakete od 3 do 5 kg, a za ostale nije. Test koji proba paket od 2 kg prolazi, <code>wrong_table_can_give_the_right_price</code>.</p>`],
      ["Kada je komentar pravo mesto", `
        <p>Kad se pravilo ne može izračunati iz koda: odakle su cene, ko ih odobrava, zašto baš 20 kg. Uz proveru iz trećeg rešenja komentar ostaje da kaže <b>zašto</b> granice moraju da rastu.</p>`],
    ],
    frames(input) {
      const { rows } = input, ok = right(input), got = first(input), bad = got !== ok, f = [];
      const NOTE = "// VAŽNO: redovi moraju da idu od najmanje granice ka najvećoj!", pass = ["prevođenje: prolazi", "found"], out = ["objavljeno", "seen"];
      f.push({ rows, steps: [pass, LATER, LATER], note: ["kompajler: bez ijedne poruke", "found"], hl: [NOTE], say: `Izmena je upisana i kod se prevodi. Pravilo o redosledu je u komentaru, a njega kompajler preskače.` });
      f.push({ rows, steps: [pass, out, LATER], note: ["nova verzija je kod korisnika", "seen"], hl: [NOTE], say: `Nova verzija je objavljena. Niko ne zna da li je tabela uređena, jer niko nije ni pitao.` });
      const checks = walk(input, (o, r, fits) => f.push({ rows, steps: [pass, out, [`paket: ${input.kg} kg`, "active"]], ...o, note: [`do ${r.limit} kg: ${fits ? "staje" : "ne staje"}`, "active"], hl: [FIND], say: stepSay(r, fits) }));
      const answer = priced(got, ok);
      f.push({ rows, steps: [pass, out, [money(got), bad ? "compare" : "found"]], checks, hot: { ...(got ? { [rows.indexOf(got)]: bad ? "compare" : "found" } : {}), ...(bad ? { [rows.indexOf(ok)]: "found" } : {}) }, note: [answer, bad ? "compare" : "found"], answer, hl: [got ? "Some(row.1)" : FIND], say: bad ? `Naplaćeno je ${code(money(got))} umesto ${code(money(ok))}. Red sa pravom cenom postoji, ali stoji iza većeg, pa do njega niko ne stigne.` : broken(rows) > 0 ? `${ok ? "Cena je ispravna" : "Odgovor je ispravan"}, iako tabela nije. Greška čeka paket kome će smetati.` : `Tabela je uređena, pa je i cena ispravna.` });
      return f;
    },
    draw: board,
  };

  // ---------- 2. provera u radu ----------
  const runtime = {
    id: "u_radu", tab: "2. Provera u radu", name: "assert! u funkciji", file: "at_runtime", title: "Greška se vidi, ali kod korisnika", height: H,
    lead: "Pre čitanja cene funkcija proveri da granice rastu. Ako ne rastu, program padne umesto da naplati pogrešno.",
    pro: "Pogrešna cena više ne može da izađe", con: "Sazna se tek kad se taj red izvrši, a provera se ponavlja pri svakom pozivu",
    article: [
      ["Šta je dobijeno", `
        <p>Pogrešan broj je postao pad sa jasnom porukom. To je bolje: pogrešna cena može mesecima da prolazi neprimećena, a pad se vidi odmah. Kada je panika pravi izbor, piše na stranici <a href="../panic_or_result/index.html">Panic or Result</a>.</p>`],
      ["Šta je ostalo", `
        <p>Tabela je bila poznata još dok se kod pisao, a na proveru se čekalo do prvog paketa. Ako se funkcija retko zove, na primer samo za inostranstvo, čeka se dugo. Test koji je pozove bi to uhvatio ranije, ali samo ako postoji i ako ga neko pusti.</p>`],
      ["Cena u radu", `
        <p>Provera prolazi kroz celu tabelu pri svakom pozivu, iako se tabela nikad ne menja. Može da se premesti na početak <code>main</code>-a, ali onda biblioteka zavisi od toga da je neko pozove. <code>debug_assert!</code> skida taj trošak u release izdanju, a sa njim i proveru.</p>`],
      ["Kada je ovo ispravno", `
        <p>Kad tabela stiže u radu: iz fajla, baze ili mreže. Tada ranije od učitavanja ne može, a odgovor treba da bude <code>Result</code>, ne panika, jer loš fajl nije greška u programu.</p>`],
    ],
    frames(input) {
      const { rows } = input, ok = right(input), f = [], pass = ["prevođenje: prolazi", "found"], out = ["objavljeno", "seen"], CHECK = "let rising = PRICES.is_sorted_by(|a, b| a.0 < b.0);", STOP = 'assert!(rising, "granice moraju da rastu");';
      f.push({ rows, steps: [pass, LATER, LATER], note: ["kompajler: bez ijedne poruke", "found"], hl: [CHECK], say: `Provera je sada u kodu, ali je to običan red funkcije. Kompajler ga prevede, a ne izvrši.` });
      f.push({ rows, steps: [pass, out, LATER], note: ["nova verzija je kod korisnika", "seen"], hl: [CHECK], say: `Nova verzija je objavljena. Tabelu još niko nije proverio, jer cenu još niko nije tražio.` });
      const now = [`paket: ${input.kg} kg`, "active"];
      const { bad, checks } = pairs(rows, (o, a, b, fine) => f.push({ rows, steps: [pass, out, now], ...o, note: [`${a} < ${b}: ${fine ? "u redu" : "ne raste"}`, fine ? "active" : "compare"], hl: [CHECK], say: `${a === rows[0].limit ? "Stigao je paket. Pre cene se porede susedne granice. " : ""}${code(`${a} < ${b}`)} ${fine ? "je u redu." : "nije tačno. Redosled je pokvaren."}` }));
      if (bad > 0) {
        const answer = "program pada na prvom paketu";
        f.push({ rows, steps: [pass, out, ["pad programa", "compare"]], checks, hot: { [bad]: "compare" }, note: ["panicked: granice moraju da rastu", "compare"], answer, hl: [STOP], say: `${code("assert!")} obara program. ${first(input) === ok ? "Za ovaj paket bi odgovor bio tačan, ali se tabeli više ne može verovati." : "Pogrešna cena nije naplaćena, ali nije ni ispravna."} Grešku je umesto autora našao korisnik.` });
        return f;
      }
      const seen = walk(input, (o, r, fits) => f.push({ rows, steps: [pass, out, now], ...o, note: [`do ${r.limit} kg: ${fits ? "staje" : "ne staje"}`, "active"], hl: [FIND], say: stepSay(r, fits) }));
      const answer = priced(ok, ok);
      f.push({ rows, steps: [pass, out, [money(ok), "found"]], checks: seen, hot: ok ? { [rows.indexOf(ok)]: "found" } : {}, note: [answer, "found"], answer, hl: [ok ? "Some(row.1)" : FIND], say: `Tabela je u redu i cena je ispravna. Za sledeći paket će ista provera proći kroz iste brojeve još jednom.` });
      return f;
    },
    draw: board,
  };

  // ---------- 3. const _ ----------
  const compile = {
    id: "const", tab: "3. const _", name: "assert! u konstanti", file: "at_compile_time", title: "Program sa lošom tabelom ne može da nastane", height: H, best: true,
    lead: "Isti <code>assert!</code>, ali kao vrednost konstante. Konstantu mora da izračuna kompajler, pa on izvrši i proveru.",
    pro: "Greška stiže onome ko je napravio izmenu, i to odmah", con: "Radi samo sa onim što je poznato pri prevođenju, i samo sa const fn",
    article: [
      ["Ideja", `
        <p>Vrednost konstante se računa dok se program prevodi. Ako taj račun završi panikom, konstanta nema vrednost i prevođenje staje, E0080. <code>assert!</code> vraća <code>()</code>, pa je tip konstante <code>()</code>. Ime je <code>_</code>, jer je niko neće koristiti, i takvih u istom fajlu može da bude koliko god treba.</p>`],
      ["Zašto se ne može preskočiti", `
        <p>Konstanta koja nije u generičkoj funkciji računa se uvek, i kad je niko ne pominje: <a href="https://doc.rust-lang.org/reference/items/constant-items.html#evaluation" target="_blank" rel="noopener">Constant items, Evaluation</a>. Ne zavisi od testa, od poziva ni od toga da li je izdanje debug ili release. Dovoljan je i <code>cargo check</code>, pa grešku prijavi i editor koji ga sam pokreće.</p>`],
      ["Šta kaže poruka", `
        <pre><code>error[E0080]: evaluation panicked: granice moraju da rastu</code></pre>
        <p>Ispod nje je red sa proverom, a ne red tabele koji je kriv. Zato tekst poruke treba da kaže <b>šta je pravilo</b>. Brojevi u poruku ne mogu: <code>assert!(…, "{}", x)</code> u konstanti daje E0015.</p>`],
      ["Zašto rising izgleda starinski", `
        <p>U konstanti smeju da se zovu samo <code>const fn</code>. Petlja <code>for</code> ide preko iteratora, a <code>is_sorted</code> nije <code>const</code> u ovom izdanju, pa oba daju E0015. Ostaje <code>while</code> sa brojačem. Funkcija je obična i može da se zove i u radu i u testu.</p>`],
      ["Zamke", `
        <ul><li><b><code>debug_assert!</code> u konstanti</b> u release izdanju ne proverava ništa. Test <code>debug_assert_is_skipped_in_release</code>.</li>
        <li><b>U generičkoj funkciji</b> <code>const _</code> ne vidi parametar, E0401. Tu ide <code>const { … }</code>, a on se računa kasnije. Vidi animaciju u tabu Dublje.</li>
        <li><b>Predug račun.</b> Kompajler ga prekine greškom <a href="https://doc.rust-lang.org/rustc/lints/listing/deny-by-default.html#long-running-const-eval" target="_blank" rel="noopener"><code>long_running_const_eval</code></a>. Za tabelu od nekoliko redova to nije briga.</li></ul>`],
    ],
    frames(input) {
      const { rows, kg } = input, ok = right(input), f = [], now = ["prevođenje: računa _", "active"];
      const CONST = 'const _: () = assert!(rising(PRICES), "granice moraju da rastu");', PAIR = "if rows[i - 1].0 >= rows[i].0 {";
      f.push({ rows, steps: [now, LATER, LATER], note: ["konstanta mora da dobije vrednost", "active"], hl: [CONST], say: `Kompajler naiđe na konstantu i mora da izračuna njenu vrednost. Za to izvrši ${code("rising")} nad celom tabelom, sada, bez pokretanja programa.` });
      const { bad, checks } = pairs(rows, (o, a, b, fine) => f.push({ rows, steps: [now, LATER, LATER], ...o, note: [`${a} < ${b}: ${fine ? "u redu" : "ne raste"}`, fine ? "active" : "compare"], hl: [fine ? PAIR : "return false;"], say: fine ? `Par susednih granica: ${code(`${a} < ${b}`)}, u redu.` : `${code(`${a} < ${b}`)} nije tačno, pa ${code("rising")} vraća ${code("false")}.` }));
      const pass = ["prevođenje: prolazi", "found"];
      if (bad > 0) {
        f.push({ rows, steps: [["E0080", "compare"], ["nema šta da se objavi", "dim"], LATER], checks, hot: { [bad]: "compare" }, note: ["evaluation panicked: granice moraju da rastu", "compare"], hl: [CONST], say: `${code("assert!")} padne usred računa, i to je greška prevođenja. Program nije nastao, a poruku čita onaj ko je red upravo upisao.` });
        const good = sorted(rows), answer = `zaustavljeno pri prevođenju, posle ispravke: ${money(ok)}`;
        f.push({ rows: good, title: "cenovnik posle ispravke", steps: [pass, LATER, LATER], note: ["granice rastu", "found"], hl: [CONST], say: `Autor redove poređa po granici. Isti račun sada prolazi, i tek od ove tabele nastaje program.` });
        f.push({ rows: good, title: "cenovnik posle ispravke", steps: [pass, ["objavljeno", "seen"], [money(ok), "found"]], hot: ok ? { [good.indexOf(ok)]: "found" } : {}, note: [answer, "found"], answer, hl: [FIND], say: `Za paket od ${code(`${kg} kg`)} ${ok ? `cena je ${code(money(ok))}` : "nema cene, i to je ispravno"}. U funkciji ${code("price")} nema nikakve provere, jer do nje loša tabela ne može da stigne.` });
        return f;
      }
      f.push({ rows, steps: [pass, ["objavljeno", "seen"], LATER], checks, note: ["granice rastu", "found"], hl: [CONST], say: `Račun je prošao i vrednost konstante je ${code("()")}. U programu od provere ne ostaje ništa.` });
      const answer = priced(ok, ok);
      f.push({ rows, steps: [pass, ["objavljeno", "seen"], [money(ok), "found"]], hot: ok ? { [rows.indexOf(ok)]: "found" } : {}, note: [answer, "found"], answer, hl: [FIND], say: `Paket od ${code(`${kg} kg`)}: ${code(money(ok))}. Funkcija sme da veruje tabeli bez ijednog pitanja.` });
      return f;
    },
    draw: board,
  };

  const compare = {
    verdictTitle: "Izabrano: provera u konstanti",
    verdict: () => `<p>Sva tri rešenja na ispravnoj tabeli daju istu cenu. Na pokvarenoj se razlikuju po tome <b>ko sazna i kada</b>. Kod komentara možda niko, a korisnik plati pogrešno. Kod provere u radu sazna korisnik, kad program padne. Kod konstante sazna autor, pre nego što program i nastane.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim podatak stiže u radu. Cenovnik iz fajla kompajler ne vidi, i tada ostaje provera pri učitavanju, sa <code>Result</code>.</li>
      <li><b>Gde još:</b> kad pravilo ne mora ni da postoji. Za nekoliko redova može da se prođe kroz sve i uzme najmanja granica u koju paket staje. Tada redosled nije važan, pa nema šta da se proverava. Konstanta vredi kad se na redosled oslanja više mesta ili pretraga polovljenjem.</li>
      <li><b>I kad je pravilo složeno:</b> bez <code>for</code>, iteratora i većine biblioteke, provera brzo postane teža za čitanje od samog pravila. Tada je običan test bolji, uz znanje da ga neko mora pustiti.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Ista loša tabela, tri ishoda", `
        <p>Test <code>page_example</code> u svako rešenje upiše tabelu sa redom od 5 kg iza reda od 10 kg, i traži cenu za 4 kg:</p>
        <table><thead><tr><th>rešenje</th><th>prevođenje</th><th>pokretanje</th></tr></thead><tbody>
        <tr><td>komentar</td><td>prolazi</td><td>700 umesto 450</td></tr>
        <tr><td><code>assert!</code> u funkciji</td><td>prolazi</td><td>pad: granice moraju da rastu</td></tr>
        <tr><td><code>const _</code></td><td>E0080</td><td>programa nema</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>komentar</th><th>assert! u funkciji</th><th>const _</th></tr></thead><tbody>
        <tr><td>dodaj red</td><td>pazi na mesto</td><td>pazi, ili pusti program</td><td>pogrešno mesto javi kompajler</td></tr>
        <tr><td>još jedna funkcija čita tabelu</td><td>ništa</td><td>i ona mora da proveri</td><td>ništa</td></tr>
        <tr><td>i cene moraju da rastu</td><td>još jedan komentar</td><td>još jedan uslov</td><td>još jedan uslov u <code>rising</code></td></tr>
        <tr><td>cenovnik se čita iz fajla</td><td>isto kao i pre</td><td>uslov se seli u učitavanje</td><td>ne može, prelazi se na proveru u radu</td></tr>
        <tr><td>poruka treba da kaže koji red je loš</td><td>nema poruke</td><td>lako, sa <code>{}</code></td><td>samo stalan tekst</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <p>Metoda <code>as_chunks::&lt;N&gt;</code> deli isečak na komade od N elemenata. Poziv sa <code>N = 0</code> se prevede, pa padne u radu: <code>chunk size must be non-zero</code>. <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.as_chunks" target="_blank" rel="noopener">Dokumentacija</a> uz to napominje da provera zavisi samo od const parametra, pa isti poziv ili uvek padne ili nikad.</p>
        <p>Metoda je <code>const fn</code>. Kad se isti poziv stavi u konstantu, ista panika postaje E0080. Oba slučaja proveravaju doktestovi.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Obična provera u testu.</b> Može sve što i program: iteratore, poruku sa brojevima, čitanje fajla. Ali se kod prevodi i objavljuje i kad test niko ne pusti.</li>
        <li><b>Tabela koja se sama uredi.</b> <code>const fn</code> može i da poređa redove. Tada pogrešno mesto nije greška, ali ni dva reda sa istom granicom niko ne primeti.</li>
        <li><b>Pravilo u tipu.</b> Kad je pravilo „tačno 32 bajta“, ne treba provera nego tip <code>[u8; 32]</code>. Vidi <a href="../const_generics/index.html">Const generics for sizes</a>.</li>
        <li><b>Skripta pri građenju, <code>build.rs</code>.</b> Može da pročita fajl i proveri ga pre prevođenja. Za tabelu u kodu je to previše.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const block = {
    label: "const blok u generičkoj funkciji", height: 260,
    frames: () => [
      { n: 0, say: "<code>slot</code> računa mesto u tabeli sa <code>hash &amp; (N - 1)</code>. To je ispravno samo kad je N stepen dvojke. Uslov zavisi od N, a <code>const _</code> parametar funkcije ne vidi. <code>const</code> blok ga vidi." },
      { n: 1, say: "Dok funkciju niko ne zove, N nema vrednost i nema šta da se izračuna. Autor biblioteke ne dobije nikakvu poruku." },
      { n: 2, say: "Poziv sa 16: uslov je tačan, i 77 dobija mesto 13." },
      { n: 3, say: "Poziv sa 12: <code>cargo check</code> <b>prolazi</b>. On proverava funkciju napisanu jednom, za svako N, a kod za N = 12 ne pravi." },
      { n: 4, say: "<code>cargo build</code> pravi baš <code>slot::&lt;12&gt;</code>, i tek tu račun padne. Bez provere bi 77 dobio mesto 9 umesto 5, a mesto 4 ne bi dobio niko. Test <code>const_block_waits_for_the_type</code>." },
    ],
    draw(f) {
      const m = [mark.cell("g", 16, 12, 728, 34, "const { assert!(N.is_power_of_two()) };  hash & (N - 1)", { size: 14, state: f.n === 0 ? "active" : "seen" }), label("a", 16, 72, "u programu"), label("b", 270, 72, "cargo check"), label("c", 440, 72, "cargo build")];
      [["niko ne zove slot", 1, 1, "prolazi"], ["slot::<16>(77)", 2, 2, "prolazi: 13"], ["slot::<12>(77)", 3, 4, "E0080, slot::<12>"]].forEach(([t, k, b, out], i) => {
        const y = 82 + i * 56, on = f.n >= k && f.n <= b;
        m.push(mark.cell(`t${i}`, 16, y, 238, 42, t, { size: 14, state: on ? "active" : f.n > b ? "seen" : "idle" }));
        m.push(mark.cell(`k${i}`, 270, y, 154, 42, f.n >= k ? "prolazi" : "", { size: 13, state: f.n >= k ? "found" : "ghost" }));
        m.push(mark.cell(`b${i}`, 440, y, 304, 42, f.n >= b ? out : "", { size: 13, state: f.n >= b ? (i === 2 ? "compare" : "found") : "ghost" }));
      });
      return m;
    },
  };
  const CHECKS = ["size_of::<Header>() == 16", "[(); 16] = [(); size_of::<Header>()]"];
  const header = {
    label: "Veličina zaglavlja: provera koja kaže i broj", height: 266,
    frames: () => [
      { n: 0, say: "Zaglavlje poruke ima 16 bajtova. Program na drugoj strani čita zaglavlja jedno za drugim, svakih 16." },
      { n: 1, say: "Neko doda polje od jednog bajta. Struktura naraste na 24, jer se zbog <code>u64</code> dopunjava do broja deljivog sa 8. Druga strana bi sledeće zaglavlje tražila na bajtu 16, a tamo je novo polje." },
      { n: 2, say: "<code>assert!</code> u konstanti to zaustavi, E0080. Ali poruka samo ponovi uslov, pa se ne vidi koliko sada iznosi." },
      { n: 3, say: "Isto pravilo kao dužina niza: dva niza praznih vrednosti moraju da imaju isti tip. Greška je sada E0308 i u njoj su oba broja, 16 i 24. Test <code>header_size</code>." },
    ],
    draw(f) {
      const B = 30, m = [label("a", 20, 24, f.n ? "Header posle izmene, 24 bajta" : "Header, 16 bajtova")];
      const part = (k, at, n, t, state) => mark.cell(k, 20 + at * B, 34, n * B, 44, t, { size: 13, state });
      m.push(part("id", 0, 8, "id: u64", "seen"), part("kind", 8, 4, "kind: u32", "seen"), part("len", 12, 4, "len: u32", "seen"));
      if (f.n) m.push(part("flag", 16, 1, "f", "compare"), part("pad", 17, 7, "popuna, 7 bajtova", "dim"));
      m.push(mark.link("next", 20 + 16 * B, 112, 20 + 16 * B, 82, { arrow: true, state: f.n === 1 ? "active" : "idle" }), mark.text("nt", 20 + 16 * B, 128, "ovde druga strana traži sledeće zaglavlje", { anchor: "middle", size: 13 }));
      CHECKS.forEach((t, i) => {
        const y = 146 + i * 58, on = f.n === i + 2, seen = f.n > i + 2;
        m.push(mark.cell(`c${i}`, 20, y, 340, 44, t, { size: 14, state: on ? "active" : seen ? "seen" : "idle" }), mark.cell(`o${i}`, 374, y, 366, 44, on || seen ? ["E0080: assertion failed", "E0308: size of 16, found ... 24"][i] : "", { size: 13, state: on || seen ? "compare" : "ghost" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Compile-time assertions", group: "Modules and testing", home: "rust_patterns/index.html", strict: true,
    summary: "Pravilo o konstantama, kao uređena tabela ili veličina strukture, proverava kompajler: const _: () = assert!(…).",
    input: {
      fields: [{ id: "rows", label: "do kg: cena", size: 44 }, { id: "kg", label: "paket (kg)", size: 5 }],
      presets: [
        { label: "Red na pogrešnom mestu", values: { rows: "2: 300, 10: 700, 5: 450, 20: 1100", kg: "4" } },
        { label: "Greška se ne vidi", values: { rows: "2: 300, 10: 700, 5: 450, 20: 1100", kg: "2" } },
        { label: "Uređen cenovnik", values: { rows: "2: 300, 5: 450, 10: 700, 20: 1100", kg: "4" } },
        { label: "Pretežak paket", values: { rows: "2: 300, 20: 1100, 10: 700", kg: "25" } },
      ],
      parse({ rows, kg }) {
        const list = rows.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const m = /^(\d{1,2}):\s*(\d{1,5})$/.exec(t);
          if (!m) throw new Error(`„${t}“: piše se granica do 99, dvotačka i cena.`);
          return { limit: Number(m[1]), price: Number(m[2]) };
        });
        if (list.length < 2 || list.length > 5) throw new Error("Za prikaz od dva do pet redova, odvojenih zarezom.");
        if (new Set(list.map((r) => r.limit)).size !== list.length) throw new Error("Dva reda imaju istu granicu, pa se ne zna koja cena važi.");
        if (!/^\d{1,2}$/.test(kg.trim())) throw new Error("Težina paketa je ceo broj do 99.");
        return { rows: list, kg: Number(kg) };
      },
      random(rnd) {
        const limits = [2, 5, 8, 10, 15, 20, 30].map((v) => [rnd(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]).slice(0, 2 + Math.floor(rnd() * 4));
        if (rnd() < 0.4) limits.sort((a, b) => a - b);
        return { rows: limits.map((limit) => ({ limit, price: 100 + limit * 50 })), kg: Math.floor(rnd() * 34) };
      },
      // Računa se bez pomoći scena: ispravna cena je najmanja granica u koju paket staje.
      valid({ rows, kg }, answer, { id }) {
        let best = null, met = null, rises = true;
        rows.forEach((r, i) => {
          if (i && rows[i - 1].limit > r.limit) rises = false;
          if (r.limit < kg) return;
          met ??= r;
          if (!best || r.limit < best.limit) best = r;
        });
        const show = (r) => (r ? `${r.price} din` : "nema cene");
        if (id === "zadatak") return answer === `ispravno: ${show(best)}`;
        if (id === "komentar") return answer === `cena: ${show(met)}, ispravno: ${show(best)}`;
        if (rises) return answer === `cena: ${show(best)}, ispravno: ${show(best)}`;
        return answer === (id === "u_radu" ? "program pada na prvom paketu" : `zaustavljeno pri prevođenju, posle ispravke: ${show(best)}`);
      },
    },
    scenes: [task, comment, runtime, compile],
    compare,
    deep: {
      figures: { Struktura: block, "Kako se implementira": header },
      article: [
        ["Problem", `
          <p>Program se oslanja na nešto što važi za njegove konstante: tabela je uređena, dva spiska su iste dužine, struktura ima tačno određenu veličinu. Sve to stoji u kodu, a pravilo koje ih povezuje ne stoji nigde, ili stoji u komentaru. Izmena na jednom mestu ga prekrši, a posledica se vidi na sasvim drugom.</p>`],
        ["Rešenje", `
          <p>Pravilo se napiše kao izraz i stavi u konstantu. Kompajler je mora izračunati, pa je usput i proveri. Provera stoji odmah uz podatke na koje se odnosi, a trošak u radu ne postoji.</p>`],
        ["Analogija", `
          <p>Utikač koji ima jednu širu nožicu ne može da se uključi naopako. Nalepnica „pazi na polaritet“ je komentar, a osigurač koji pregori je provera u radu. I jedno i drugo pretpostavlja da je utikač već u zidu.</p>`],
        ["Struktura", `
          <ul><li><b>Podatak</b>: <code>const</code>, <code>size_of</code> ili const parametar, poznat pri prevođenju.</li>
          <li><b>Pravilo</b>: izraz ili <code>const fn</code> koji vraća <code>bool</code>.</li>
          <li><b><code>const _: () = assert!(…);</code></b>: na nivou modula. Računa se uvek.</li>
          <li><b><code>const { assert!(…) }</code></b>: unutar funkcije, kad pravilo zavisi od njenog tipa ili broja. Računa se kad se napravi verzija za konkretan tip.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Uređena tabela u kodu, naročito kad se kroz nju traži polovljenjem.</li>
          <li>Dva spiska koja se čitaju istim indeksom: <code>assert!(NAMES.len() == CODES.len())</code>.</li>
          <li>Struktura koju čita neko van programa, pa joj veličina ne sme da se promeni.</li>
          <li>Broj u generičkoj funkciji: stepen dvojke, nije nula, manji od neke granice.</li>
          <li><b>Ne:</b> za ono što stiže u radu. Kompajler sam kaže da ne može, E0435 ili E0015.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Napiši pravilo kao <code>bool</code>. Ako treba petlja, izdvoji <code>const fn</code> sa <code>while</code>.</li>
          <li>Stavi <code>const _: () = assert!(pravilo, "šta mora da važi");</code> odmah ispod podatka.</li>
          <li>Namerno pokvari podatak i pogledaj da li poruka kaže dovoljno. Provera koju niko nije video da pada možda ne proverava ništa.</li>
          <li>Kad pravilo zavisi od generičkog parametra, stavi <code>const</code> blok na početak funkcije i pusti bar jedan pravi poziv, jer <code>cargo check</code> nije dovoljan.</li>
          <li>Ako je pravilo jednakost dva broja, može i kao dužina niza, pa greška pokaže oba.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> loša izmena ne može da se objavi, ni da se spoji ako se kod pre toga prevodi.</li>
          <li><b>Za:</b> funkcije ispod smeju da veruju podatku i ne proveravaju ga ponovo.</li>
          <li><b>Protiv:</b> poruka je stalan tekst i pokazuje na proveru, a ne na red koji je kriv.</li>
          <li><b>Protiv:</b> u generičkom kodu greška stiže kasno, i to onome ko funkciju koristi, a ne onome ko ju je pisao.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../const_generics/index.html"><b>Const generics for sizes</b></a>: tamo je broj deo tipa. Uslov koji tip ne ume da iskaže dodaje <code>const</code> blok.</li>
          <li><a href="../panic_or_result/index.html"><b>Panic or Result</b></a>: šta sa istim pravilom kad može da se prekrši tek u radu.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: podatak spolja se proveri jednom, na ulazu, i postane tip.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match</b></a>: druga provera koju kompajler radi bez testa, za varijante umesto za brojeve.</li>
          <li><a href="../additive_features/index.html"><b>Additive features</b></a>: i <code>compile_error!</code> zaustavlja prevođenje, ali prema uključenim feature-ima.</li>
          <li><a href="../../memory/struct_layout/index.html"><b>Struct layout and padding</b></a>: odakle popuna zbog koje je 17 bajtova postalo 24.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/reference/items/constant-items.html" target="_blank" rel="noopener">Constant items</a>, <a href="https://doc.rust-lang.org/reference/expressions/block-expr.html#const-blocks" target="_blank" rel="noopener">const blocks</a>, <a href="https://doc.rust-lang.org/reference/const_eval.html" target="_blank" rel="noopener">Constant evaluation</a> i <a href="https://doc.rust-lang.org/error_codes/E0080.html" target="_blank" rel="noopener">E0080</a>.</p>`],
      ],
    },
  });
})();
