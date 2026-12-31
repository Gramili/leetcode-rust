// Enum instead of bool arguments: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const H = 320;
  const yes = (b) => (b ? "da" : "ne");
  /** Upis kao u src/: šta je odgovor i šta je posle toga u fajlu. */
  const save = ({ old, text }, zip, replace) => (old != null && !replace ? { ok: false, text: old, zip: false } : { ok: true, text, zip });
  const show = (r) => `${r.ok ? "upisano" : "odbijeno"}, u fajlu: ${r.text}${r.zip ? " (zip)" : ""}`;
  const brief = (r) => (r.ok ? `upisano${r.zip ? ", zip" : ""}` : "odbijeno");
  const same = (a, b) => show(a) === show(b);

  const FILE = { x: 16, y: 226, w: 340, h: 54 };
  /** Dno svake scene: šta je na disku, i odgovor. */
  const disk = (f, input) => {
    const now = f.after ?? { text: input.old, zip: false }, empty = now.text == null, lost = f.after?.ok && input.old != null;
    const m = box("file", FILE, empty ? "fajla nema" : now.text, { size: 15, lines: [empty ? "mesto je prazno" : f.after?.ok ? (now.zip ? "nov tekst, sažet" : "nov tekst, nesažet") : "stari tekst"], state: f.after ? (f.wrong ? "compare" : "found") : f.peek ? "active" : empty ? "ghost" : "idle" });
    if (f.after) m.push(...box("reply", { x: 380, y: 226, w: 364, h: 54 }, f.after.ok ? "Saved" : "Refused", { size: 15, lines: [lost ? "starog teksta više nema" : f.after.ok ? "mesto je bilo slobodno" : "stari tekst je sačuvan"], state: f.wrong ? "compare" : "found" }));
    return m;
  };
  const NEED = (i) => ({ x: 16, y: 40 + i * 62, w: 160, h: 38 });
  const formCells = (f, input) => [label("fl", 16, 26, "na ekranu"), ...["zameni postojeći", "sažmi"].map((t, i) => mark.cell(`f${i}`, 16, NEED(i).y, 160, 38, `${t === "sažmi" ? "sažmi" : "zameni"}: ${yes(i ? input.zip : input.replace)}`, { size: 14, state: f.form?.[i] ?? "idle" }))];

  // ---------- 0. zadatak ----------
  const COMBOS = [[false, false], [false, true], [true, false], [true, true]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta znači save(text, true, false)", height: H,
    lead: "Na ekranu su dve kućice: da li sme da se piše preko starog fajla, i da li tekst treba sažeti. Obe su da ili ne, i obe stižu u istu funkciju.",
    article: [
      ["Šta se tačno traži", `
        <p>Ako fajl već postoji, a zamena nije dozvoljena, upis se odbija i stari tekst ostaje. U svim drugim slučajevima se upisuje nov tekst, sažet ako je tako izabrano.</p>
        <p>Odgovor kaže da li je upisano i šta je posle toga u fajlu.</p>`],
      ["Šta čitalac vidi u pozivu", `
        <p><code>save(&amp;mut slot, text, true, false)</code> je sasvim ispravan red. Da bi se znalo šta radi, mora da se otvori potpis. Ko ga ne otvori, pogađa.</p>`],
      ["Zašto se greška provuče kroz test", `
        <p>Od četiri para vrednosti, dva su simetrična: <code>false, false</code> i <code>true, true</code>. U njima zamena mesta ne menja ništa. Test koji uključi sve, ili ništa, prolazi i kad su argumenti u pogrešnom redu. To je potvrđeno testom <code>swap_hides_when_equal</code>.</p>`],
    ],
    frames(input) {
      const good = save(input, input.zip, input.replace), rows = COMBOS.map(([z, r]) => same(save(input, z, r), save(input, r, z)));
      const mine = COMBOS.findIndex(([z, r]) => z === input.zip && r === input.replace), f = [];
      f.push({ n: 0, say: input.old == null ? "Fajla još nema, pa zamena ne može ništa da pokvari. Ali sažimanje i dalje može da se pomeša." : `U fajlu je ${code(input.old)}, a treba sačuvati ${code(input.text)}.` });
      f.push({ n: 0, form: ["active", "active"], say: `Izabrano je: zameni ${code(yes(input.replace))}, sažmi ${code(yes(input.zip))}. Dva pitanja, i dva odgovora istog oblika.` });
      f.push({ n: 1, say: "U pozivu od ta dva pitanja ostanu samo odgovori. Četiri moguća poziva izgledaju ovako, i ni u jednom ne piše šta je šta." });
      f.push({ n: 2, say: "Ako funkcija prvo prima sažimanje, a zatim zamenu, ishodi su ovi." });
      f.push({ n: 3, rows, say: `A ovo se desi ako onaj ko zove misli da je redosled obrnut. Kad su obe vrednosti iste, razlike nema: test koji uključi obe kućice prolazi i sa pogrešnim redosledom.` });
      f.push({ n: 3, rows, mine, after: good, answer: show(good), say: `Za izbor sa ekrana treba da bude: ${code(show(good))}. ${rows[mine] ? "Baš ovaj izbor ne bi otkrio zamenu." : "Sa obrnutim redosledom ishod bi bio drugačiji, a prevodilac bi ćutao."}` });
      return f;
    },
    draw(f, input) {
      const m = [...formCells(f, input), ...disk(f, input)];
      if (f.n >= 1) m.push(label("h0", 230, 26, "poziv"));
      if (f.n >= 2) m.push(label("h1", 430, 26, "(sažmi, zameni)"));
      if (f.n >= 3) m.push(label("h2", 600, 26, "(zameni, sažmi)"));
      COMBOS.forEach(([z, r], i) => {
        const y = 36 + i * 44, on = i === f.mine;
        if (f.n >= 1) m.push(mark.cell(`c${i}`, 230, y, 180, 34, `text, ${z}, ${r}`, { size: 13, state: on ? "active" : "idle" }));
        if (f.n >= 2) m.push(mark.cell(`a${i}`, 430, y, 150, 34, brief(save(input, z, r)), { size: 13, state: on ? "found" : "idle" }));
        if (f.n >= 3) m.push(mark.cell(`b${i}`, 600, y, 144, 34, brief(save(input, r, z)), { size: 13, state: f.rows[i] ? "seen" : "compare" }));
      });
      return m;
    },
  };

  // ---------- poziv: argumenti levo, parametri desno ----------
  /** `args` su dva argumenta [tekst, od koje kućice]; `params` imena u potpisu; `gets` šta parametar dobije. */
  const call = (f, input) => {
    const m = [...formCells(f, input), ...disk(f, input)];
    if (f.args) {
      m.push(label("al", 250, 26, "u pozivu"));
      f.args.forEach(([t, from], i) => {
        m.push(mark.cell(`a${i}`, 250, NEED(i).y, 170, 38, t, { size: 13, state: f.argState ?? "active" }));
        m.push(mark.link(`w${from}`, 179, NEED(from).y + 19, 247, NEED(i).y + 19, { arrow: true, state: "active" }));
      });
    }
    if (f.params) {
      m.push(label("pl", 500, 26, "u potpisu"));
      f.params.forEach((t, i) => m.push(mark.cell(`p${i}`, 500, NEED(i).y, 244, 38, f.gets ? `${t} = ${f.gets[i]}` : t, { size: 13, state: f.paramState ?? "idle" })));
      if (f.args) f.args.forEach((_, i) => m.push(mark.link(`q${i}`, 423, NEED(i).y + 19, 497, NEED(i).y + 19, { arrow: true, state: f.paramState === "compare" ? "compare" : "active" })));
    }
    if (f.note) m.push(mark.text("note", 250, 176, f.note, { size: 14, cls: "strong" }));
    return m;
  };

  // ---------- 1. bool ----------
  const bools = {
    id: "bool", tab: "1. Dva bool-a", name: "Dva bool argumenta", file: "bools", title: "Mesto odlučuje šta znači", height: H,
    lead: "Potpis prima <code>zip</code> i <code>replace</code>, tim redom. Na ekranu kućice stoje obrnuto, i neko ih je tako i prosledio.",
    pro: "Najkraće, i u redu je kad je bool jedini argument", con: "Zamena dva argumenta se prevodi, a šteta se vidi tek na disku",
    article: [
      ["Kako greška nastane", `
        <p>Niko ne piše namerno pogrešno. Potpis je pisao jedan čovek, ekran drugi, a poziv treći, i svaki je izabrao red koji mu je bio prirodan. Tip <code>bool</code> ne pamti na koje je pitanje odgovor, pa nema ko da primeti.</p>`],
      ["Imena parametara ne pomažu", `
        <p>U potpisu lepo piše <code>zip: bool, replace: bool</code>. Ali Rust u pozivu imena ne traži i ne proverava, čak ni kad se promenljive zovu isto kao parametri na pogrešnom mestu. Ni <code>type Zip = bool;</code> ne menja ništa: to je drugo ime za isti tip.</p>`],
      ["Šta kaže clippy", `
        <p>Provera <code>fn_params_excessive_bools</code> se javlja tek kad su u potpisu više od tri <code>bool</code>-a, i to samo uz uključenu grupu <code>pedantic</code>. Na ova dva ćuti.</p>`],
      ["Kad je bool u redu", `
        <ul><li><b>Jedini argument, a ime funkcije ga objašnjava:</b> <code>set_visible(true)</code>, ili <code>set_nodelay(true)</code> na <code>TcpStream</code>-u. Nema drugog sa kojim bi se zamenio.</li>
        <li><b>Povratna vrednost pitanja:</b> <code>is_empty()</code>, <code>contains(…)</code>.</li>
        <li><b>Polje strukture sa imenom:</b> <code>Form { replace: false, zip: true }</code>. Ime stoji uz vrednost.</li></ul>`],
    ],
    frames(input) {
      const got = save(input, input.replace, input.zip), good = save(input, input.zip, input.replace), wrong = !same(got, good), P = ["zip", "replace"], args = [[String(input.replace), 0], [String(input.zip), 1]];
      return [
        { params: P.map((t) => `${t}: bool`), hl: ["zip: bool, replace: bool"], say: "U potpisu je prvo sažimanje, pa zamena. Oba su <code>bool</code>." },
        { params: P.map((t) => `${t}: bool`), form: ["active", "active"], args: args, hl: ["save(slot, text, form.replace, form.zip)"], say: "Poziv ide redom kao na ekranu: prvo zamena, pa sažimanje. Na oba mesta stiže <code>bool</code>, i prevodilac nema primedbu." },
        { params: P, gets: args.map(([t]) => t), paramState: "compare", args, hl: ["zip: bool, replace: bool"], say: `${code("zip")} dobija odgovor na pitanje o zameni, a ${code("replace")} odgovor na pitanje o sažimanju.${input.zip === input.replace ? " Vrednosti su iste, pa se ovaj put ne vidi." : ""}` },
        { params: P, gets: args.map(([t]) => t), paramState: "compare", args, note: input.old == null ? "mesto je prazno: piše se" : input.zip ? "replace = true: sme preko" : "replace = false: ne sme preko", hl: ["if slot.is_some() && !replace {"], say: input.old == null ? "Fajla nema, pa se dozvola i ne gleda." : `Provera radi svoj posao, ali nad pogrešnim podatkom: ${code(`replace = ${input.zip}`)}.` },
        { params: P, gets: args.map(([t]) => t), args, after: got, wrong, answer: show(got), hl: [got.ok ? "*slot = Some(File { text, zipped: zip });" : "return Reply::Refused;"], say: wrong ? `Ishod: ${code(show(got))}. Traženo je ${code(show(good))}. ${got.ok && !good.ok ? "Stari tekst je nestao, a odgovor glasi da je sve u redu." : "Nema ni pada ni poruke."}` : `Ishod je ${code(show(got))}, i tačan je. Greška u pozivu i dalje postoji; čeka izbor u kome su vrednosti različite.` },
      ];
    },
    draw: call,
  };

  // ---------- 2. funkcije ----------
  const FNS = ["save_new", "save_new_zipped", "replace", "replace_zipped"];
  const methods = {
    id: "funkcije", tab: "2. Ime funkcije", name: "Funkcija za svaki izbor", file: "methods", title: "Izbor stoji u imenu", height: H,
    lead: "Umesto argumenta, različite funkcije. U pozivu piše <code>save_new</code> ili <code>replace</code>, i nema šta da se zameni.",
    pro: "Poziv se čita kao rečenica; za jedno pitanje je ovo najkraće dobro rešenje", con: "Funkcija ima onoliko koliko i parova, a izbor koji stiže sa ekrana opet mora da se razdvoji ručno",
    article: [
      ["Gde se ovo već koristi", `
        <p>U standardnoj biblioteci <code>File::create</code> piše preko postojećeg fajla, a <code>File::create_new</code> vrati grešku ako fajl postoji. Isto pitanje kao naše, rešeno imenom. I <code>sort</code> i <code>sort_unstable</code> su dve funkcije, a ne <code>sort(true)</code>.</p>`],
      ["Zašto ovde ne raste lepo", `
        <p>Jedno pitanje daje dve funkcije, dva pitanja četiri, tri pitanja osam. Imena postaju spiskovi: <code>save_new_zipped_hidden</code>. Uz to, izbor ovde nije poznat dok se kod piše, nego stiže sa ekrana, pa <code>submit</code> mora da nabroji sve parove. Taj <code>match (bool, bool)</code> je opet mesto gde dva odgovora stoje jedan do drugog bez imena.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad je pitanje jedno, i kad onaj ko piše poziv odgovor zna unapred. Tada enum samo produži poziv.</p>`],
    ],
    frames(input) {
      const good = save(input, input.zip, input.replace), pick = (input.replace ? 2 : 0) + (input.zip ? 1 : 0);
      return [
        { n: 2, hl: ["pub fn save_new(slot: &mut Slot, text: &str) -> Reply {", "pub fn replace(slot: &mut Slot, text: &str) -> Reply {"], say: "Prvo pitanje, da li sme preko starog, postaje izbor između dve funkcije. Nijedna nema <code>bool</code> u potpisu." },
        { n: 4, hl: ["pub fn save_new_zipped(slot: &mut Slot, text: &str) -> Reply {", "pub fn replace_zipped(slot: &mut Slot, text: &str) -> Reply {"], say: "Drugo pitanje ih udvostruči. Funkcija je sada četiri, sa skoro istim telom." },
        { n: 4, form: ["active", "active"], look: pick, hl: ["match (form.replace, form.zip) {"], say: `Izbor sa ekrana mora da se prevede u ime. Za zameni ${code(yes(input.replace))} i sažmi ${code(yes(input.zip))} to je ${code(FNS[pick])}.` },
        { n: 4, look: pick, peek: true, hl: [input.replace ? `pub fn ${FNS[pick]}(slot: &mut Slot, text: &str) -> Reply {` : `None => write(slot, text, ${input.zip}),`], say: input.replace ? `${code(FNS[pick])} za stari fajl i ne pita. Odluka je doneta samim izborom imena.` : `${code(FNS[pick])} piše samo na slobodno mesto. ${input.old == null ? "Ovde je slobodno." : "Ovde već stoji stari tekst, i on se ne dira."}` },
        { n: 4, look: pick, after: good, answer: show(good), hl: [`=> ${FNS[pick]}(slot, text),`], say: `${code(show(good))}, tačno. Iz poziva se vidi šta se dešava. Treća kućica bi tražila još četiri funkcije.` },
      ];
    },
    draw(f, input) {
      const m = [...formCells(f, input), ...disk(f, input), label("nl", 300, 20, "funkcije")];
      FNS.forEach((t, i) => {
        if (f.n === 2 && i % 2) return;
        const y = 28 + i * 46;
        m.push(mark.cell(`n${i}`, 300, y, 250, 36, t, { size: 14, state: f.look === i ? "active" : f.look != null ? "seen" : "idle" }));
        if (f.look === i) m.push(mark.link("w", 179, 90, 297, y + 18, { arrow: true, state: "active" }));
      });
      return m;
    },
  };

  // ---------- 3. enum ----------
  const enums = {
    id: "enum", tab: "3. Dva enuma", name: "Enum za svako pitanje", file: "enums", title: "Svako pitanje ima svoj tip", height: H, best: true,
    lead: "<code>Existing</code> kaže šta sa starim fajlom, a <code>Packing</code> kako se zapisuje. Zamenjeni argumenti se više ne prevode.",
    pro: "Poziv se čita bez potpisa, a pogrešan redosled je greška pri prevođenju", con: "Dva tipa više, i na granici se bool ipak jednom prevodi u varijantu",
    article: [
      ["Ideja", `
        <p><code>true</code> je odgovor bez pitanja. <code>Existing::Replace</code> nosi oba: tip je pitanje, a varijanta odgovor. Zato poziv može da se pročita, i zato prevodilac ima šta da uporedi.</p>`],
      ["Šta tačno kaže prevodilac", `
        <pre><code>save(Existing::Keep, Packing::Zip);

error[E0308]: arguments to this function are incorrect
help: swap these arguments</code></pre>
        <p>Ne samo da odbije, nego prepozna da su zamenjeni i predloži ispravan red.</p>`],
      ["Imena varijanti", `
        <p>Varijanta treba da kaže šta će se <b>desiti</b>: <code>Keep</code> i <code>Replace</code>, a ne <code>Yes</code> i <code>No</code>. Dobra provera je da se poziv pročita naglas. Ime je lakše naći kad se pitanje postavi bez reči „da li“: šta sa postojećim fajlom?</p>`],
      ["Gde bool ostaje", `
        <p>Kućica na ekranu <i>jeste</i> da ili ne. U enum se pretvara jednom, u <code>submit</code>, dok joj se još zna ime. Od te tačke naniže <code>bool</code> se više ne prosleđuje. Polje <code>zipped</code> u fajlu je takođe <code>bool</code>: uz njega uvek stoji ime.</p>`],
      ["Zamke", `
        <ul><li><b><code>impl From&lt;bool&gt;</code>.</b> Zgodno izgleda, a otvara istu rupu: <code>save(a.into(), b.into())</code> prihvata oba redosleda. Test <code>from_bool_reopens_the_hole</code> to pokazuje.</li>
        <li><b>Poređenje umesto <code>match</code>.</b> <code>if existing == Existing::Keep</code> ćuti kad stigne treća varijanta, i svrsta je u „sve ostalo“. <code>match</code> bez <code>_</code> je tada <code>E0004</code>.</li>
        <li><b>Jedan enum za dva nezavisna pitanja.</b> <code>Mode::ReplaceZipped</code> vraća množenje iz prethodnog rešenja.</li></ul>`],
      ["Cena", `
        <p>Enum od dve varijante bez podataka zauzima jedan bajt, isto kao <code>bool</code>. Proverava ga test <code>same_size_as_bool</code>.</p>`],
    ],
    frames(input) {
      const good = save(input, input.zip, input.replace), E = `Existing::${input.replace ? "Replace" : "Keep"}`, K = `Packing::${input.zip ? "Zip" : "Plain"}`, P = ["packing", "existing"], types = ["packing: Packing", "existing: Existing"];
      return [
        { params: types, hl: ["packing: Packing,", "existing: Existing,"], say: "Redosled u potpisu je isti kao malopre, ali su tipovi različiti." },
        { params: types, form: ["active", "idle"], args: [[E, 0]], hl: ["let existing = match form.replace {"].concat(input.replace ? ["true => Existing::Replace,"] : ["false => Existing::Keep,"]), say: `Kućica o zameni postaje ${code(E)}. Od sada se vidi na koje pitanje je to odgovor.` },
        { params: types, form: ["active", "active"], args: [[E, 0], [K, 1]], argState: "compare", paramState: "compare", note: "E0308: swap these arguments", hl: ["packing: Packing,", "existing: Existing,"], say: "Poziv redom kao na ekranu, ista greška kao u prvom rešenju. Ovaj put se program ne prevodi, a poruka predlaže zamenu mesta." },
        { params: types, args: [[K, 1], [E, 0]], hl: ["save(slot, text, packing, existing)"], say: "Argumenti zamene mesta. Tipovi se slažu, i nijedan drugi redosled ne prolazi." },
        { params: P, gets: [K.split("::")[1], E.split("::")[1]], paramState: "found", args: [[K, 1], [E, 0]], note: input.old == null ? "mesto je prazno: piše se" : input.replace ? "stari fajl i Replace: piše se" : "stari fajl i Keep: odbija se", hl: [input.old != null && !input.replace ? "(Some(_), Existing::Keep) => return Reply::Refused," : "(Some(_), Existing::Replace) | (None, _) => {}"], say: `${code("match")} gleda dve stvari: ima li starog fajla, i šta je sa njim dozvoljeno. ${input.old == null ? "Ovde ga nema." : input.replace ? "Zamena je dozvoljena." : "Zamena nije dozvoljena."}` },
        { params: P, gets: [K.split("::")[1], E.split("::")[1]], args: [[K, 1], [E, 0]], after: good, answer: show(good), hl: [good.ok ? "*slot = Some(File { text, zipped });" : "(Some(_), Existing::Keep) => return Reply::Refused,"], say: `${code(show(good))}, kako je i traženo. Greška u redosledu nije stigla ni do prvog pokretanja.` },
      ];
    },
    draw: call,
  };

  const compare = {
    verdictTitle: "Izabrano: enum za svako pitanje",
    verdict: () => `<p>Dva <code>bool</code>-a otpadaju: isti poziv, sa zamenjenim mestima, obriše stari plan i javi da je sve u redu. Funkcija po izboru i enum su oba tačna na svim kombinacijama. Enum je izabran jer su pitanja dva i jer odgovor stiže sa ekrana, pa se prosleđuje kao vrednost.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je pitanje jedno, a odgovor poznat dok se piše. <code>File::create_new(path)</code> je kraće od bilo kog enuma.</li>
      <li><b>I gde još:</b> kad je podešavanja mnogo i većina ima uobičajenu vrednost. Tada je pravo mesto struktura, <a href="../options_default/index.html">Options struct with Default</a>.</li>
      <li><b>Bool ostaje</b> kad je jedini argument i ime funkcije ga objašnjava, kao <code>set_visible(true)</code>.</li>
      <li><b>Brzina nije merena.</b> Proverena je veličina: enum i <code>bool</code> su po jedan bajt.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>dva bool-a</th><th>funkcija po izboru</th><th>dva enuma</th></tr></thead><tbody>
        <tr><td>pre zamene sačuvati staru kopiju</td><td>treći <code>bool</code>, i osam parova od kojih neki nemaju smisla</td><td>još dve funkcije</td><td>varijanta <code>Existing::Backup</code></td></tr>
        <tr><td>treći način zapisa</td><td><code>bool</code> ne može</td><td>još dve funkcije</td><td>varijanta u <code>Packing</code></td></tr>
        <tr><td>nivo sažimanja od 1 do 9</td><td>još jedan argument, koji uz <code>false</code> ne znači ništa</td><td>argument samo u dve funkcije</td><td><code>Packing::Zip { level }</code></td></tr>
        <tr><td>neko zameni redosled u potpisu</td><td>svi pozivi se prevode, i svi su pogrešni</td><td>nema redosleda</td><td>svi pozivi se jave</td></tr>
        <tr><td>izbor se pamti u podešavanjima</td><td>dva <code>bool</code> polja</td><td>ne može se zapamtiti funkcija, nego opet neki izbor</td><td>dva polja sa svojim tipom</td></tr></tbody></table>`],
      ["Iz standardne biblioteke", `
        <ul><li><b><code>TcpStream::shutdown(Shutdown::Write)</code></b>: varijante su <code>Read</code>, <code>Write</code> i <code>Both</code>. Dva <code>bool</code>-a bi dozvolila i „nijedno“.</li>
        <li><b><code>SeekFrom::Start(0)</code></b>: varijanta nosi i broj, pa se zna odakle se broji.</li>
        <li><b><code>OpenOptions::new().write(true).create_new(true)</code></b>: ovde su <code>bool</code>-ovi u redu, jer je svaki sam u metodi koja nosi njegovo ime.</li></ul>
        <p>Isto savetuju i Rust API Guidelines, pod oznakom C-CUSTOM-TYPE: značenje argumenta neka nosi tip, a ne <code>bool</code>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Struktura argumenata.</b> Rešava i zamenu i čitljivost, a postaje bolja od enuma kad je podešavanja više. Scena o tome je na stranici <a href="../options_default/index.html">Options struct with Default</a>.</li>
        <li><b>Komentar u pozivu</b>, <code>save(text, /* zip */ true, /* replace */ false)</code>. Pomaže čitaocu, a prevodilac ga ne proverava, pa i komentar može da stoji uz pogrešnu vrednost.</li>
        <li><b>Omotač <code>struct Zip(bool)</code>.</b> Zaustavlja zamenu, ali <code>Zip(false)</code> i dalje ne kaže šta je umesto toga. O omotačima za brojeve i tekst je <a href="../newtype/index.html">Newtype</a>.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const VAR = [["Keep", false, false], ["Replace", true, false], ["Backup", true, true]];
  const third = {
    label: "Treća mogućnost: sačuvaj staru kopiju", height: 260,
    frames: () => [
      { k: 0, say: "Nov zahtev: pre zamene sačuvati staru kopiju. Sa <code>bool</code>-om stiže novi argument, <code>backup</code>, i parova je četiri." },
      { k: 1, say: "Jedan par ne znači ništa: zamena nije dozvoljena, a kopija jeste. Funkcija ipak mora nešto da uradi, i svaki čitalac pogađa šta." },
      { k: 2, say: "Kopija nije novo pitanje, nego nov odgovor na staro: šta sa postojećim fajlom? Zato je to treća varijanta istog enuma. Besmislen par ne može ni da se napiše." },
      { k: 3, say: "Pritom svaki <code>match</code> koji je znao za dve varijante prestaje da se prevodi (<code>E0004</code>) i pokaže mesto na kome treba odlučiti." },
    ],
    draw(f) {
      const m = [label("a", 16, 24, "replace, backup"), label("b", 330, 24, f.k >= 2 ? "Existing" : "Existing, za sada")];
      [["false, false"], ["false, true"], ["true, false"], ["true, true"]].forEach(([t], i) => m.push(mark.cell(`p${i}`, 16, 36 + i * 52, 180, 40, t, { size: 14, state: i === 1 && f.k >= 1 ? "compare" : f.k >= 2 ? "seen" : "idle" })));
      VAR.forEach(([t], i) => {
        if (i === 2 && f.k < 2) return;
        const from = [0, 2, 3][i], y = 36 + from * 52;
        m.push(mark.cell(`v${i}`, 330, y, 150, 40, t, { size: 14, state: i === 2 ? "found" : "active" }));
        if (f.k >= 2) m.push(mark.link(`l${i}`, 199, y + 20, 327, y + 20, { arrow: true, state: "active" }));
      });
      if (f.k >= 1) m.push(mark.text("n", 214, 113, "bez značenja", { size: 14, cls: "strong" }));
      if (f.k === 3) m.push(...box("e", { x: 530, y: 88, w: 214, h: 60 }, "match existing", { lines: ["E0004: Backup nedostaje"], state: "compare" }));
      return m;
    },
  };
  const parts = {
    label: "Pitanje i odgovor", height: 190,
    frames: () => [
      { k: 0, say: "<code>true</code> je samo odgovor. Pitanje je ostalo u potpisu, u drugom fajlu." },
      { k: 1, say: "Tip je pitanje. Prevodilac poredi baš njega, i zato hvata zamenu mesta." },
      { k: 2, say: "Varijanta je odgovor. Nju čita čovek, i zato treba da kaže šta će se desiti." },
    ],
    draw(f) {
      const part = (key, x, w, t, below, state) => box(key, { x, y: 40, w, h: 70 }, t, { size: 17, lines: [below], state });
      if (!f.k) return [...part("q", 120, 230, "?", "pitanje", "ghost"), ...part("a", 400, 230, "true", "odgovor", "active")];
      return [...part("q", 120, 230, "Existing", "pitanje", f.k === 1 ? "active" : "seen"), ...part("a", 400, 230, "Replace", "odgovor", f.k === 2 ? "active" : "idle"), mark.text("c", 375, 82, "::", { anchor: "middle", size: 18, cls: "strong" }), mark.text("w", f.k === 1 ? 235 : 515, 150, f.k === 1 ? "čita prevodilac" : "čita čovek", { anchor: "middle", size: 15, cls: "strong" })];
    },
  };

  LC.start({
    title: "Enum instead of bool arguments", group: "Types as guarantees", home: "rust_patterns/index.html", strict: true,
    summary: "Dva bool argumenta mogu da se zamene a da se sve prevede; enum u pozivu kaže na koje pitanje odgovara, i zamena se ne prevodi.",
    input: {
      fields: [{ id: "old", label: "u fajlu", size: 16 }, { id: "text", label: "nov tekst", size: 16 }, { id: "form", label: "kućice", size: 24 }],
      presets: [
        { label: "Ne diraj stari, sažmi", values: { old: "stari plan", text: "novi plan", form: "zameni ne, sažmi da" } },
        { label: "Zameni, bez sažimanja", values: { old: "stari plan", text: "novi plan", form: "zameni da, sažmi ne" } },
        { label: "Obe uključene: greška se ne vidi", values: { old: "stari plan", text: "novi plan", form: "zameni da, sažmi da" } },
        { label: "Fajla još nema", values: { old: "", text: "prvi plan", form: "zameni ne, sažmi da" } },
      ],
      parse({ old, text, form }) {
        const clean = (t) => t.trim(), ok = /^[\p{L}\d ]{1,14}$/u;
        if (!ok.test(clean(text))) throw new Error("Nov tekst ima od 1 do 14 slova, cifara ili razmaka.");
        if (clean(old) && !ok.test(clean(old))) throw new Error("Tekst u fajlu ima do 14 slova, cifara ili razmaka; prazno znači da fajla nema.");
        if (clean(old) === clean(text)) throw new Error("Nov tekst treba da se razlikuje od starog, inače se zamena ne vidi.");
        const hit = /^zameni (da|ne), *sažmi (da|ne)$/.exec(clean(form));
        if (!hit) throw new Error("Kućice piši kao „zameni ne, sažmi da“.");
        return { old: clean(old) || null, text: clean(text), replace: hit[1] === "da", zip: hit[2] === "da" };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)];
        return { old: pick([null, "stari plan", "beleška 7"]), text: pick(["novi plan", "popis"]), replace: rnd() < 0.5, zip: rnd() < 0.5 };
      },
      // Dva bool-a zaista zamene mesta; od te scene se traži tačno taj ishod.
      valid({ old, text, replace, zip }, answer, scene) {
        const swapped = scene.id === "bool", may = swapped ? zip : replace, packed = swapped ? replace : zip;
        if (old !== null && !may) return answer === `odbijeno, u fajlu: ${old}`;
        return answer === `upisano, u fajlu: ${text}${packed ? " (zip)" : ""}`;
      },
    },
    scenes: [task, bools, methods, enums],
    compare,
    deep: {
      title: "Enum instead of bool arguments, dublje",
      figures: { "Struktura": parts, "Rešenje": third },
      article: [
        ["Problem", `
          <p><code>bool</code> je najmanji mogući odgovor, pa se lako doda: jedna funkcija treba da radi malo drugačije, i dobije argument. Prvi put je to i u redu. Drugi put funkcija ima dva odgovora bez pitanja, i od tada svaki poziv zavisi od toga da li neko pamti redosled.</p>
          <p>Greška ne ruši program. Radi se nešto drugo od traženog, i to samo za deo ulaza.</p>`],
        ["Rešenje", `
          <p>Svako pitanje dobija svoj tip. Broj varijanti nije ograničen na dve, pa nov odgovor ne traži nov argument. Slika pokazuje šta se desi kad stigne treći.</p>`],
        ["Analogija", `
          <p>Dva ista prekidača bez natpisa pored vrata: jedan je svetlo, drugi alarm. Domaćin zna koji je koji. Gost pritisne pogrešan, i prekidač se pritom ponaša sasvim ispravno. Enum je natpis, a različiti tipovi su različiti utikači: žica za alarm ne može ni da se priključi na prekidač za svetlo.</p>`],
        ["Struktura", `
          <ul><li><b>Tip</b>, <code>Existing</code>: pitanje. Po njemu prevodilac razlikuje argumente.</li>
          <li><b>Varijanta</b>, <code>Keep</code>: odgovor, imenovan po onome što će se desiti.</li>
          <li><b>Granica</b>, <code>submit</code>: jedino mesto gde <code>bool</code> sa ekrana postaje varijanta.</li>
          <li><b><code>match</code></b> u funkciji: bez <code>_</code>, da se nova varijanta javi.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Funkcija prima dva ili više <code>bool</code>-a.</li>
          <li>U pozivu piše golo <code>true</code>, a ime funkcije ne kaže šta to znači.</li>
          <li>Uz <code>false</code> bi trebalo objasniti šta se <i>umesto toga</i> dešava.</li></ul>
          <p>Ne primenjuje se na rezultat pitanja (<code>is_empty</code>), na polje koje već ima ime, ni na jedini argument metode koja nosi ime te osobine.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Za svaki <code>bool</code> argument napiši pitanje na koje odgovara, bez reči „da li“.</li>
          <li>Ako dva argumenta zavise jedan od drugog, to je jedno pitanje sa više odgovora: jedan enum.</li>
          <li>Napiši enum uz funkciju, sa <code>#[derive(Clone, Copy, Debug, PartialEq)]</code>.</li>
          <li>Promeni potpis i prati <code>E0308</code>. Svaki poziv se javi, i kod svakog proveri šta je zaista bila namera; ovde se nađu stare greške.</li>
          <li>U telu zameni <code>if</code> sa <code>match</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pregled izmene se čita bez otvaranja potpisa.</li>
          <li><b>Za:</b> po imenu <code>Existing::Replace</code> može da se nađe svako mesto koje sme da obriše stari fajl. <code>true</code> ne može da se traži.</li>
          <li><b>Protiv:</b> pozivalac mora da uveze još dva tipa.</li>
          <li><b>Protiv:</b> <code>if zip &amp;&amp; !replace</code> je kraće od <code>match</code>-a nad parom enuma.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../enum_state/index.html"><b>Enum state instead of flags</b></a>: ista zamena, ali za polja koja opisuju stanje, a ne za argumente.</li>
          <li><a href="../options_default/index.html"><b>Options struct with Default</b></a>: kad je podešavanja mnogo, pa ime polja zamenjuje mesto.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: ista zamena mesta kod brojeva.</li>
          <li><a href="../match_exhaustive/index.html"><b>Exhaustive match instead of wildcard</b></a>: zašto se nova varijanta sama javi.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: ulaz se pretvara u tip jednom, na granici.</li><li><a href="../control_flow/index.html"><b>ControlFlow for early exit</b></a>: isto za povratnu vrednost: <code>Break</code> i <code>Continue</code> umesto <code>true</code> i <code>false</code>.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://rust-lang.github.io/api-guidelines/type-safety.html#c-custom-type" target="_blank" rel="noopener">Rust API Guidelines: Type safety</a>, <a href="https://doc.rust-lang.org/std/net/enum.Shutdown.html" target="_blank" rel="noopener">std::net::Shutdown</a>, <a href="https://doc.rust-lang.org/std/io/enum.SeekFrom.html" target="_blank" rel="noopener">std::io::SeekFrom</a>, <a href="https://doc.rust-lang.org/std/fs/struct.File.html#method.create_new" target="_blank" rel="noopener">File::create_new</a> i greške <a href="https://doc.rust-lang.org/error_codes/E0308.html" target="_blank" rel="noopener">E0308</a> i <a href="https://doc.rust-lang.org/error_codes/E0004.html" target="_blank" rel="noopener">E0004</a>.</p>`],
      ],
    },
  });
})();
