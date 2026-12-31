// Path instead of String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const parts = (t) => t.split("/").filter(Boolean);
  const abs = (t) => t.startsWith("/");
  /** Poslednji deo kao [ime, nastavak]; tačka na početku ne pravi nastavak. */
  const cut = (t) => { const i = t.lastIndexOf("."); return i > 0 ? [t.slice(0, i), t.slice(i)] : [t, ""]; };
  /** Poslednji deo sa novim nastavkom. Od `..x` with_extension napravi `..`; test extension_can_make_a_parent. */
  const small = (t) => (cut(t)[0] === "." ? ".." : `${cut(t)[0]}.webp`);
  const odd = (name) => small(parts(name).at(-1)) === "..";
  const glue = (root, name) => { const i = name.lastIndexOf("."); return `${root}/${i < 0 ? name : name.slice(0, i)}.webp`; };
  const join = (root, name) => (abs(name) ? name : root + (root.endsWith("/") ? "" : "/") + name);
  const swap = (path) => { const at = path.lastIndexOf("/") + 1; return path.slice(0, at) + small(path.slice(at)); };
  const leaves = (name) => { let d = 0; return parts(name).some((p) => (d += p === ".." ? -1 : 1) < 0); };
  const refused = (name) => abs(name) || parts(name).includes("..") || odd(name);
  const H = 330;

  /** Kako stoji zalepljen tekst prema onome što se tražilo. */
  const gluedVerdict = (root, name) => {
    const got = glue(root, name), p = parts(name), want = [...parts(root), ...p.slice(0, -1), `${cut(p.at(-1))[0]}.webp`];
    return leaves(name) ? ["van foldera", "compare"] : String(parts(got)) !== String(want) ? ["drugo ime", "compare"] : parts(name).includes("..") ? ["kroz ..", "seen"] : got.includes("//") ? ["dupla crta", "seen"] : ["u folderu", "found"];
  };
  const joinedVerdict = (name) => (abs(name) ? ["folder zamenjen", "compare"] : leaves(name) ? ["van foldera", "compare"] : odd(name) ? ["nije slika", "compare"] : refused(name) ? ["kroz ..", "seen"] : ["u folderu", "found"]);

  // ---------- zajednički crtež ----------
  // Gore je putanja koja se slaže: kao traka znakova, ili kao delovi. Dole su nazivi i dobijena mesta.
  const chips = (list, y = 36) => { let x = 16; return list.map(([t, state], k) => { const w = t.length * 9 + 18, c = mark.cell(`p${k}`, x, y, w, 36, t, { size: 14, state }); x += w + 6; return c; }); };
  const strip = (list) => list.map(([t, state], k) => mark.cell(`c${k}`, 16 + k * 20, 36, 20, 36, t, { size: 14, state }));
  const board = (what) => (f, { names }) => {
    const m = [label("lt", 16, 24, what), ...(f.chars ? strip(f.chars) : chips(f.chips ?? [])), mark.cell("note", 16, 84, 728, 30, f.note[0], { size: 14, state: f.note[1] }), label("h0", 16, 142, "naziv"), label("h1", 236, 142, "mesto umanjene slike"), label("h2", 584, 142, "ishod")];
    names.forEach((n, i) => {
      const y = 152 + i * 42, r = f.rows[i], on = f.i === i;
      m.push(mark.cell(`n${i}`, 16, y, 210, 34, n, { size: 13, state: on ? "active" : "idle" }), mark.cell(`r${i}`, 236, y, 338, 34, r?.[0] ?? "", { size: 13, state: r?.[2] ?? "idle" }), mark.cell(`v${i}`, 584, y, 160, 34, r?.[1] ?? "", { size: 13, state: r?.[2] ?? "idle" }));
    });
    return m;
  };

  // ---------- 0. zadatak ----------
  const role = (name) => {
    const p = parts(name), [stem, ext] = cut(p.at(-1));
    return [...(abs(name) ? [["/", "koren"]] : []), ...p.slice(0, -1).map((t) => [t, t === ".." ? "nazad" : "folder"]), [stem, "ime"], ...(ext ? [[ext, "nastavak"]] : [])];
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti znak na dva mesta znači dve stvari", height: H,
    lead: "Za svaku sliku treba izračunati gde ide njena umanjena verzija: u poseban folder, pod istim imenom, sa nastavkom <code>webp</code>. Nazive slika šalje neko drugi.",
    article: [
      ["Šta se tačno traži", `
        <p>Od foldera <code>mini</code> i naziva <code>leto/more.jpg</code> treba da nastane <code>mini/leto/more.webp</code>. Podfolderi se zadržavaju. Rezultat mora da bude <b>u zadatom folderu</b>, jer program na to mesto upisuje fajl.</p>`],
      ["Šta je teško", `
        <p>Naziv izgleda kao tekst, a ima građu. Kosa crta između delova razdvaja, a na početku znači koren sistema. Tačka u poslednjem delu počinje nastavak, u folderu ne znači ništa, a na početku imena označava skriveni fajl. Dve tačke same za sebe znače „jedan folder nazad“.</p>`],
      ["Odakle ovakvi nazivi", `
        <p>Iz arhive, iz obrasca, iz tuđeg spiska, ili iz foldera koji je neko nazvao po datumu. Nazivi iz sopstvene probe skoro uvek izgledaju kao <code>more.jpg</code>, pa na njima radi sve.</p>`],
    ],
    frames({ root, names }) {
      const f = [{ rows: [], chips: [], note: [`folder za umanjene slike: ${root}`, "idle"], say: `Folder je ${code(root)}, a naziva ima ${code(names.length)}. Za svaki se pita koji deo je šta.` }], rows = [];
      names.forEach((n, i) => {
        const r = role(n), dots = parts(n).slice(0, -1).some((p) => p.includes(".") && p !== ".."), hidden = parts(n).at(-1).startsWith(".");
        rows[i] = refused(n) ? ["ne sme da se upiše", abs(n) ? "ide od korena" : parts(n).includes("..") ? "ide nazad" : "nema imena", "compare"] : [join(root, swap(n)).replace("//", "/"), "sme", "found"];
        f.push({ i, rows: [...rows], roles: r, note: [r.map((x) => x[1]).join(", "), refused(n) ? "compare" : "active"], say: abs(n) ? `${code(n)} počinje kosom crtom. To je puna putanja, od korena sistema, i sa folderom ${code(root)} nema ništa.` : !parts(n).includes("..") && odd(n) ? `U ${code(n)} ispred nastavka ostaje samo tačka. To nije ime, pa od njega ne može da nastane ime nove slike.` : refused(n) ? `U ${code(n)} su dve tačke: jedan folder nazad. Sa takvim nazivom se izlazi iz zadatog foldera, ili se bar pokušava.` : dots ? `U ${code(n)} tačka stoji u imenu <b>foldera</b>. To nije nastavak, pa ime slike mora da ostane celo.` : hidden && !cut(parts(n).at(-1))[1] ? `${code(n)} počinje tačkom. To je skriveni fajl bez nastavka, i tačka pripada imenu.` : `${code(n)}: ${cut(parts(n).at(-1))[1] ? "nastavak je iza poslednje tačke, i on se menja" : "nastavka nema, pa se samo dodaje"}.` });
      });
      const ok = names.filter((n) => !refused(n)).length, answer = `sme da se upiše: ${ok} od ${names.length}`;
      f.push({ rows, note: [answer, "seen"], say: ok < names.length ? `Dozvoljeno je mesta: ${code(ok)}. Za ostale je ispravan odgovor „ne“, a ne neko drugo mesto.` : `Dozvoljena su sva mesta. Program to ne može da zna unapred, jer nazive bira neko drugi.` });
      f.push({ rows, end: true, note: ["folder ostaje isti, menja se samo nastavak", "found"], answer, say: `Pravila zavise od toga <b>gde</b> znak stoji, a ne samo koji je. Ko putanju gleda kao običan tekst, mora sva ta pravila da napiše sam.` });
      return f;
    },
    draw(f, input) {
      const m = board("delovi naziva")({ ...f, chips: [] }, input);
      let x = 16;
      (f.roles ?? []).forEach(([t, r], k) => { const w = t.length * 9 + 18; m.push(mark.cell(`p${k}`, x, 36, w, 36, t, { size: 14, state: r === "koren" || r === "nazad" ? "compare" : r === "nastavak" ? "found" : r === "ime" ? "active" : "seen" })); x += w + 6; });
      return m;
    },
  };

  // ---------- 1. tekst ----------
  const glued = {
    id: "tekst", tab: "1. Tekst", name: "format! i rfind", file: "glued", title: "Poslednja tačka nije uvek tamo gde je nastavak", height: H,
    lead: "Folder i naziv su tekstovi. Kosa crta se zalepi između, a nastavak se odseče kod poslednje tačke u celom nazivu.",
    pro: "Bez ijednog novog tipa, i tačno za obične nazive", con: "Tačka u folderu odseče ime, a skriveni fajl ostane bez njega",
    article: [
      ["Ideja", `
        <p><code>rfind('.')</code> nađe poslednju tačku, <code>format!</code> spoji delove. Za <code>more.jpg</code> je to sve što treba, i zato ovakav kod nastane prvi.</p>`],
      ["Gde se izgubi ime", `
        <p>U <code>2024.leto/reka</code> je poslednja tačka u imenu foldera. Sve iza nje nestane, i podfolder i ime slike. Ostane <code>2024.webp</code>. Svaka slika bez nastavka iz tog foldera dobija <b>isto</b> mesto, pa svaka sledeća prepiše prethodnu. Kod <code>.skica</code> ispred tačke nema ničega, pa nastane fajl koji se zove samo <code>.webp</code>.</p>`],
      ["Dupla kosa crta", `
        <p>Folder zapisan kao <code>mini/</code> daje <code>mini//more.webp</code>. Fajl se na Linux-u otvori, jer se ponovljene crte zanemaruju. Ali kao tekst to nije jednako sa <code>mini/more.webp</code>, pa ista slika u mapi ili skupu postoji dva puta.</p>`],
      ["Neočekivana prednost", `
        <p>Naziv <code>/tmp/a.jpg</code> ovde <b>ostane</b> u folderu, jer se početak samo dopiše. To nije namera, nego posledica lepljenja, a kod <code>..</code> ne pomaže: <code>mini/../a.webp</code> je izašao.</p>`],
      ["Šta potpis traži od pozivaoca", `
        <p><code>&amp;str</code> mora da bude ispravan UTF-8, a ime fajla ne mora. Ko imena čita sa diska, pre poziva mora da napiše <code>to_str()</code> i odluči šta sa <code>None</code>. Najčešće odluči <code>unwrap()</code>. Animacija je u tabu Dublje.</p>`],
    ],
    frames({ root, names }) {
      const rows = [], ch = (t, s) => [...t].map((c) => [c, s]);
      const f = [{ rows: [], chars: [], note: [`root = "${root}"`, "idle"], hl: ["names.iter().map(|name| target(root, name)).collect()"], say: "Nazivi idu redom. Svaki je za ovaj program samo niz znakova." }];
      names.forEach((n, i) => {
        const at = n.lastIndexOf("."), dir = n.lastIndexOf("/"), wrong = at >= 0 && (at < dir || at === dir + 1), kept = at < 0 ? n : n.slice(0, at), v = gluedVerdict(root, n);
        f.push({ i, rows: [...rows], chars: [...ch(kept, "seen"), ...ch(n.slice(kept.length), wrong ? "compare" : "dim")], note: [at < 0 ? "tačke nema" : `poslednja tačka je na mestu ${at}`, wrong ? "compare" : "active"], hl: [at < 0 ? "None => name," : "Some(at) => &name[..at],"], say: at < 0 ? `U ${code(n)} nema tačke, pa ostaje ceo naziv.` : wrong ? at < dir ? `Poslednja tačka u ${code(n)} je u imenu <b>foldera</b>. Odseca se sve iza nje, zajedno sa imenom slike.` : `Tačka u ${code(n)} je na početku imena. Odseca se celo ime.` : `U ${code(n)} je poslednja tačka zaista početak nastavka. Odseca se ${code(n.slice(at))}.` });
        rows[i] = [glue(root, n), ...v];
        f.push({ i, rows: [...rows], chars: [...ch(root, "seen"), ["/", root.endsWith("/") || abs(kept) ? "compare" : "active"], ...ch(kept, "idle"), ...ch(".webp", "found")], note: [`${v[0]}`, v[1]], hl: ['format!("{root}/{stem}.webp")'], say: v[0] === "drugo ime" ? `Zalepljeno je ${code(glue(root, n))}. Mesto izgleda kao ispravna putanja, a to nije ta slika.` : v[0] === "van foldera" ? `Zalepljeno je ${code(glue(root, n))}. Dve tačke su prošle kao bilo koji drugi tekst, i mesto je van foldera.` : v[0] === "dupla crta" ? i && rows.slice(0, i).some((r) => r[1] === "dupla crta") ? `I ovde je ponovljena kosa crta: ${code(glue(root, n))}.` : `Crta se dopisuje uvek, pa ih je sada više zaredom: ${code(glue(root, n))}. Fajl će se otvoriti, ali poređenje teksta kaže da to nije ista putanja.` : v[0] === "kroz .." ? `Dobijeno je ${code(glue(root, n))}. Delovi ${code("..")} su ostali, a niko nije proverio kuda vode.` : `Dobijeno je ${code(glue(root, n))}, kako i treba.` });
      });
      const bad = rows.filter((r) => r[2] === "compare").length;
      f.push({ rows, chars: [], note: [`pogrešnih mesta: ${bad}`, bad ? "compare" : "found"], answer: rows.map((r) => r[0]).join(" | "), hl: ["names.iter().map(|name| target(root, name)).collect()"], say: bad ? `Pogrešnih mesta: ${code(bad)}. Program nije pao i nije ništa prijavio, a fajlovi će se upisati tamo gde piše.` : "Za ove nazive nijedno mesto nije pogrešno. Sa ovakvim primerima se kod obično i proba." });
      return f;
    },
    draw: board("tekst, znak po znak"),
  };

  // ---------- 2. join ----------
  const joined = {
    id: "join", tab: "2. join", name: "join i with_extension", file: "joined", title: "Delovi su ispravni, ali naziv može da zameni folder", height: H,
    lead: "<code>Path</code> zna gde je granica između delova i šta je nastavak. Ali <code>join</code> ima pravilo koje iznenadi: puna putanja sa desne strane zameni sve levo od nje.",
    pro: "Crte, nastavci i skriveni fajlovi su rešeni; prima i imena koja nisu tekst", con: "Apsolutan naziv i dve tačke izlaze iz foldera, bez greške",
    article: [
      ["Šta radi join", `
        <p>Dopiše deo i stavi kosu crtu samo ako je potrebna, pa su <code>mini</code> i <code>mini/</code> isti folder. Crtu bira prema sistemu: na Windows-u je to <code>\\</code>.</p>`],
      ["Šta radi with_extension", `
        <p>Menja samo ono iza poslednje tačke u <b>poslednjem</b> delu, i to ako ispred tačke nečega ima. Ako nastavka nema, doda ga. Zato su <code>2024.leto/reka</code> i <code>.skica</code> ispravni bez ijednog uslova u kodu.</p>`],
      ["Zašto apsolutna putanja zameni početak", `
        <p>Tako radi i <code>cd</code> u terminalu: <code>cd slike</code> ide odavde, a <code>cd /tmp</code> ide od korena, ma gde bili. To je korisno kad čovek u podešavanjima sme da upiše i punu putanju. Kad naziv dolazi od nekog drugog, isto pravilo mu daje da izabere <b>bilo koje</b> mesto na disku.</p>
        <p>Clippy na ovo upozorava (<code>join_absolute_paths</code>), ali samo kad puna putanja piše u samom kodu. Naziv iz promenljive ne vidi.</p>`],
      ["Dve tačke", `
        <p><code>join</code> ih ne razrešava, samo ih dopiše. Šta će <code>mini/../a</code> zaista biti zna tek sistem, jer između može da stoji simbolička veza. Test <code>join_rules</code> pokazuje oba slučaja.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad naziv potiče iz samog programa ili od onoga ko program pokreće: iz podešavanja, iz komandne linije, ili iz obilaska foldera sa <code>read_dir</code>. Tada je puna putanja želja, a ne napad.</p>`],
    ],
    frames({ root, names }) {
      const rows = [], base = parts(root).map((p) => [p, "seen"]), head = abs(root) ? [["/", "seen"], ...base] : base;
      const f = [{ rows: [], chips: head, note: [`root = "${root}"`, "idle"], hl: ["names.iter().map(|name| target(root, name)).collect()"], say: `Folder je sada ${code("&Path")}. Kosa crta na kraju ne pravi razliku: deo je isti.` }];
      names.forEach((n, i) => {
        const p = parts(n), full = join(root, n), v = joinedVerdict(n), mid = (last) => [...(abs(n) ? [["/", "compare"]] : head), ...p.slice(0, -1).map((t) => [t, t === ".." ? "compare" : "idle"]), last];
        f.push({ i, rows: [...rows], chips: mid([p.at(-1), "active"]), note: [`full = ${full}`, abs(n) ? "compare" : "active"], hl: ["let full = root.join(name);"], say: abs(n) ? `${code(n)} počinje od korena, pa ${code("join")} <b>odbaci</b> ${code(root)} i zadrži samo desnu stranu.` : p.includes("..") ? `Delovi se dopisuju redom, a među njima i ${code("..")}, bez provere. Niko ne pita kuda to vodi.` : `Delovi iz ${code(n)} se dopisuju iza foldera.${i ? "" : " Između njih je tačno jedna kosa crta."}` });
        const [stem, ext] = cut(p.at(-1));
        rows[i] = [swap(full), ...v];
        f.push({ i, rows: [...rows], chips: mid([small(p.at(-1)), odd(n) ? "compare" : "found"]), note: [v[0], v[1]], hl: ['full.with_extension("webp")'], say: odd(n) ? `Ovo iznenadi: ispred nastavka ${code(ext)} ostaje samo tačka, i ${code("with_extension")} od toga napravi ${code("..")}. Dobijeno je ${code(swap(full))}, a to je folder, a ne slika.` : `${ext ? `U poslednjem delu je nastavak ${code(ext)}, i on se menja.` : stem.startsWith(".") ? `Tačka na početku imena nije nastavak, pa se ${code(".webp")} dodaje na celo ime.` : `Poslednji deo nema nastavak, pa se ${code(".webp")} samo dodaje.`}${abs(n) ? ` Mesto je ${code(swap(full))}: potpuno drugi folder.` : v[0] === "van foldera" ? " Ime je ispravno, a mesto je van foldera." : ""}` });
      });
      const bad = rows.filter((r) => r[2] === "compare").length;
      f.push({ rows, chips: [], note: [`pogrešnih mesta: ${bad}`, bad ? "compare" : "found"], answer: rows.map((r) => r[0]).join(" | "), hl: ["names.iter().map(|name| target(root, name)).collect()"], say: bad ? names.some(odd) ? `Pogrešnih mesta ima ${code(bad)}, a program nije prijavio ništa. Ko šalje naziv, bira i gde se upisuje.` : `Imena su sva ispravna, ali mesta van foldera ima ${code(bad)}. Ko šalje naziv, bira i gde se upisuje.` : "Sva mesta su ispravna. Nijedan od ovih naziva ne počinje od korena i ne ide nazad." });
      return f;
    },
    draw: board("putanja, deo po deo"),
  };

  // ---------- 3. provera ----------
  const checked = {
    id: "provera", tab: "3. Provera delova", name: "Path uz proveru delova", file: "checked", title: "Naziv sme da ide samo naniže", height: H, best: true,
    lead: "Naziv prvo dobije nov nastavak, pa se pogleda svaki njegov deo. Dozvoljena su obična imena, a koren i dve tačke nisu. Tek onda ide <code>join</code>.",
    pro: "Ono što prođe je sigurno ispod foldera, i to se vidi iz naziva, bez pitanja disku", con: "Pozivalac mora da odluči šta sa odbijenim nazivom; simboličke veze ne vidi",
    article: [
      ["Ideja", `
        <p><code>components()</code> rastavi putanju na delove i svakom da vrstu: <code>RootDir</code>, <code>ParentDir</code>, <code>CurDir</code> ili <code>Normal</code>. Spisak dozvoljenog je kratak, pa se proverava on, a ne spisak zabranjenog. Na Windows-u tako otpada i <code>Prefix</code>, na primer <code>C:</code>, iako ga ovde niko nije pomenuo.</p>`],
      ["Zašto je tačno", `
        <p>Obično ime može samo da siđe za jedan folder, a <code>.</code> ostaje u mestu. Bez korena i bez <code>..</code> ne postoji deo koji bi išao drugde. Test <code>checked_never_leaves_the_folder</code> prolazi sve nazive od najviše četiri dela iz malog spiska, sa crtama na početku i na kraju, i za svaki koji prođe proverava da je ispod foldera.</p>`],
      ["Zašto se proverava posle nastavka", `
        <p>Naziv <code>..x</code> je obično ime: jedan deo, bez korena. Ali <code>with_extension("webp")</code> od njega napravi <code>..</code>, jer ispred nastavka ostaje samo tačka. Da se proverava naziv kakav je stigao, prošao bi, a mesto bi bilo <code>mini/..</code>. Zato se proverava <b>ono što će se upotrebiti</b>, a posle provere se više ne menja. Test <code>extension_can_make_a_parent</code>.</p>`],
      ["Zašto i file_name", `
        <p>Prazan naziv nema nijedan zabranjen deo, pa bi prošao, a <code>join("")</code> vrati sam folder. U prethodnom rešenju je još gore: tamo <code>with_extension</code> ide posle spajanja, pa promeni <b>ime foldera</b>, u <code>mini.webp</code>. <code>file_name()</code> vraća <code>None</code> kad poslednji deo nije ime.</p>`],
      ["Odbijanje umesto popravke", `
        <p>Moglo bi i da se <code>/</code> sa početka skine, a <code>..</code> preskoči. Tada bi <code>../a.jpg</code> i <code>a.jpg</code> dobili isto mesto, i jedna slika bi prepisala drugu. <code>None</code> ne pogađa šta je neko hteo.</p>`],
      ["Zamke", `
        <ul><li><b>Simbolička veza.</b> Ako u <code>mini</code> već stoji veza ka drugom folderu, provera naziva je ne vidi. Gde se to može desiti, uporedi <code>canonicalize()</code> foldera i roditelja cilja; ono pita disk, i traži da putanja postoji.</li>
        <li><b>Isti cilj za dve slike.</b> <code>more.jpg</code> i <code>more.png</code> daju <code>more.webp</code>. Ako su obe moguće, dodaj nastavak umesto da ga menjaš: <code>with_added_extension("webp")</code>, od verzije 1.91.</li>
        <li><b>Broj verzije.</b> Za <code>v1.2</code> je nastavak <code>2</code>, pa <code>with_extension</code> napravi <code>v1.webp</code>. Isti lek.</li></ul>`],
    ],
    frames({ root, names }) {
      const rows = [], head = [...(abs(root) ? [["/", "seen"]] : []), ...parts(root).map((p) => [p, "seen"])];
      const f = [{ rows: [], chips: head, note: [`root = "${root}"`, "idle"], hl: ["names.iter().map(|name| target(root, name)).collect()"], say: `Folder je isti. Ali naziv se prvo sredi i pogleda sam, pre nego što dodirne folder.` }];
      names.forEach((n, i) => {
        const p = [...parts(n).slice(0, -1), small(parts(n).at(-1))], bad = refused(n), kinds = [...(abs(n) ? [["/", "compare"]] : []), ...p.map((t) => [t, t === ".." ? "compare" : "found"])];
        f.push({ i, rows: [...rows], chips: kinds, note: [[...(abs(n) ? ["RootDir"] : []), ...p.map((t) => (t === ".." ? "ParentDir" : "Normal"))].join(", "), bad ? "compare" : "found"], hl: odd(n) ? ["small.file_name()?;"] : ['name.with_extension("webp")', ".all(|c| matches!(c, Component::Normal(_) | Component::CurDir));"], say: !abs(n) && odd(n) ? `Od ${code(n)} nov nastavak napravi ${code("..")}. Na kraju više nema imena, pa ${code("file_name()")} vraća ${code("None")}.` : abs(n) ? `Prvi deo od ${code(n)} je ${code("RootDir")}. Nije na spisku dozvoljenih.` : bad ? `Među delovima je ${code("ParentDir")}, pa naziv ${code(n)} ne prolazi.` : i ? `Od ${code(n)} nastaje ${code(p.join("/"))}. Delova ima ${code(p.length)}, i svaki je obično ime.` : `Od ${code(n)} nastaje ${code(p.join("/"))}. Delova ima ${code(p.length)}, i svaki je obično ime. Takav naziv može samo naniže.` });
        rows[i] = bad ? ["None", "odbijeno", "seen"] : [swap(join(root, n)), "u folderu", "found"];
        const last = p.at(-1);
        f.push({ i, rows: [...rows], chips: bad ? [] : [...head, ...p.slice(0, -1).map((t) => [t, "idle"]), [last, "found"]], note: [bad ? "naziv se ne spaja sa folderom" : "u folderu", bad ? "seen" : "found"], hl: [!bad ? "Some(root.join(small))" : odd(n) ? "small.file_name()?;" : "return None;"], say: bad ? `Vraća se ${code("None")}, i ${code("join")} se ni ne zove. Pozivalac zna koji naziv je odbijen i može to da kaže.` : i ? `Spajanje: ${code(rows[i][0])}.` : `Tek sada se spaja. ${code("join")} ne može da iznenadi, jer naziv sigurno ne počinje od korena: ${code(rows[i][0])}.` });
      });
      const no = rows.filter((r) => r[1] === "odbijeno").length;
      f.push({ rows, chips: [], note: [`u folderu: ${names.length - no}, odbijeno: ${no}`, "found"], answer: rows.map((r) => r[0]).join(" | "), hl: ["names.iter().map(|name| target(root, name)).collect()"], say: `Svako vraćeno mesto je ispod ${code(root)}. ${no ? `Odbijeno je naziva: ${code(no)}, i to se vidi u tipu: ${code("Option<PathBuf>")}.` : "Ovog puta nije odbijen nijedan, ali tip i dalje traži da se na to misli."}` });
      return f;
    },
    draw: board("naziv, deo po deo"),
  };

  const compare = {
    verdictTitle: "Izabrano: Path, uz proveru kad naziv stiže spolja",
    verdict: () => `<p>Lepljenje teksta greši na običnim imenima: dovoljna je tačka u imenu foldera. <code>join</code> i <code>with_extension</code> to rešavaju bez ijednog uslova, ali otvaraju drugo pitanje: ko bira folder. Provera delova odgovara i na njega.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad naziv daje onaj ko program i pokreće. Tada je puna putanja korisna mogućnost, a odbijanje smetnja, i drugo rešenje je bolje.</li>
      <li><b>Gde još:</b> kad putanja nije putanja fajla. Adresa na mreži i ključ u skladištu uvek koriste <code>/</code>, a <code>join</code> na Windows-u stavi <code>\\</code>. Za njih je <code>String</code>, ili tip za adrese, ispravan izbor.</li>
      <li><b>Šta ne rešava nijedno:</b> simboličke veze u samom folderu, i dve slike koje se razlikuju samo po nastavku.</li>
      <li><b>Brzina nije merena.</b></li></ul>`,
    article: [
      ["Isti naziv, tri ishoda", `
        <table><thead><tr><th>naziv, uz folder <code>mini/</code></th><th>tekst</th><th>join</th><th>provera</th></tr></thead><tbody>
        <tr><td><code>more.jpg</code></td><td><code>mini//more.webp</code></td><td><code>mini/more.webp</code></td><td>isto kao join</td></tr>
        <tr><td><code>2024.leto/reka</code></td><td><code>mini//2024.webp</code></td><td><code>mini/2024.leto/reka.webp</code></td><td>isto kao join</td></tr>
        <tr><td><code>.skica</code></td><td><code>mini//.webp</code></td><td><code>mini/.skica.webp</code></td><td>isto kao join</td></tr>
        <tr><td><code>/tmp/a.jpg</code></td><td><code>mini///tmp/a.webp</code></td><td><code>/tmp/a.webp</code></td><td><code>None</code></td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>tekst</th><th>join</th><th>provera</th></tr></thead><tbody>
        <tr><td>program radi i na Windows-u</td><td>dve vrste kose crte u svakom pravilu</td><td>bez izmene</td><td>bez izmene; odbija i <code>C:</code></td></tr>
        <tr><td>imena se čitaju iz foldera</td><td>pretvaranje u tekst, i odluka za neispravna</td><td>bez izmene</td><td>bez izmene</td></tr>
        <tr><td>nazivi stižu iz arhive</td><td>treba dodati proveru za <code>..</code></td><td>treba dodati proveru za oba</td><td>bez izmene</td></tr>
        <tr><td>zadrži stari nastavak: <code>more.jpg.webp</code></td><td>izbaci <code>rfind</code></td><td><code>with_added_extension</code></td><td><code>with_added_extension</code></td></tr>
        <tr><td>javi zašto je naziv odbijen</td><td>nema odbijanja</td><td>nema odbijanja</td><td><code>Result</code> umesto <code>Option</code></td></tr></tbody></table>`],
      ["Šta metoda vraća, i zašto", `
        <table><thead><tr><th>poziv</th><th>tip</th><th>razlog</th></tr></thead><tbody>
        <tr><td><code>to_str()</code></td><td><code>Option&lt;&amp;str&gt;</code></td><td>ime ne mora da bude UTF-8</td></tr>
        <tr><td><code>extension()</code></td><td><code>Option&lt;&amp;OsStr&gt;</code></td><td>nastavka ne mora da bude, a ni on nije uvek tekst</td></tr>
        <tr><td><code>display()</code></td><td>vrednost za ispis</td><td>neispravne delove zameni znakom �; za ljude, ne za otvaranje fajla</td></tr>
        <tr><td><code>canonicalize()</code></td><td><code>io::Result&lt;PathBuf&gt;</code></td><td>pita disk, pa može i da ne uspe</td></tr></tbody></table>
        <p>Zato <code>println!("{path}")</code> ne prolazi (E0277): Rust ne dozvoljava da se gubitak dogodi a da to nigde ne piše.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b><code>canonicalize</code> pa <code>starts_with</code>.</b> Jače od provere delova, jer vidi i simboličke veze, ali cilj još ne postoji, pa se mora proveravati njegov folder. Koristi se <b>uz</b> ovu proveru, a ne umesto nje.</li>
        <li><b><code>name.contains("..")</code>.</b> Odbija i ispravno ime <code>a..jpg</code>, a propušta punu putanju.</li>
        <li><b><code>strip_prefix("/")</code> pa <code>join</code>.</b> Popravlja jedan od dva slučaja, i to ćutke.</li>
        <li><b><code>PathBuf::push</code>.</b> Isto što i <code>join</code>, samo menja postojeću putanju. Pravilo o punoj putanji važi i tu.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const RAW = [["m", "6D"], ["o", "6F"], ["r", "72"], ["?", "E9"], [".", "2E"], ["j", "6A"], ["p", "70"], ["g", "67"]];
  const raw = {
    label: "Ime koje nije tekst", height: 250,
    frames: () => [
      { n: 0, say: "Fajl je nastao na starom sistemu, sa drugačijim zapisom slova. Ime mu je osam bajtova, i Linux ga prima: zabranjeni su samo bajt 0 i kosa crta." },
      { n: 1, say: "Bajt <code>E9</code> iza sebe nema nastavak koji UTF-8 traži. Ovo ime nije ispravan tekst, pa <code>to_str()</code> vraća <code>None</code>. Ko tu napiše <code>unwrap()</code>, pada zbog tuđeg fajla." },
      { n: 2, say: "<code>to_string_lossy()</code> ne pada. Neispravan bajt zameni znakom �, a to je <b>drugo ime</b>. Fajl sa njim ne postoji. Dobro za poruku, pogrešno za otvaranje." },
      { n: 3, say: "<code>Path</code> ime samo nosi. <code>join</code> i <code>with_extension</code> rade nad delovima, a bajt <code>E9</code> prolazi netaknut. Test <code>name_that_is_not_utf8</code> to radi sa pravim fajlom." },
    ],
    draw(f) {
      const m = [label("a", 16, 26, "ime fajla, bajt po bajt")];
      RAW.forEach(([c, b], k) => m.push(mark.cell(`b${k}`, 16 + k * 60, 36, 60, 38, b, { size: 15, state: k === 3 ? (f.n ? "compare" : "active") : "idle" })));
      [["to_str()", "None"], ["to_string_lossy()", "mor�.jpg: takav fajl ne postoji"], ["mini.join(ime)", "mini/mor<E9>.webp: isti bajtovi"]].forEach(([t, r], k) => {
        const on = f.n === k + 1, seen = f.n > k + 1;
        m.push(mark.cell(`t${k}`, 16, 96 + k * 50, 230, 40, t, { size: 14, state: on ? "active" : seen ? "seen" : "ghost" }), mark.cell(`r${k}`, 256, 96 + k * 50, 488, 40, on || seen ? r : "", { size: 14, state: on || seen ? (k === 2 ? "found" : "compare") : "ghost" }));
      });
      return m;
    },
  };
  const PAIRS = [["mini//a.jpg == mini/a.jpg", "false", "true", 1], ["mini2/a.jpg starts_with mini", "true", "false", 1], ["mini/../tajna starts_with mini", "true", "true", 0]];
  const same = {
    label: "Poređenje po delovima", height: 236,
    frames: () => [
      { n: 0, say: "Tri pitanja o istim putanjama. Levo odgovara tekst, desno <code>Path</code>." },
      { n: 1, say: "Dupla crta nije nov deo. Kao <code>Path</code> to su iste putanje, pa se i u <code>HashSet</code>-u računaju kao jedna." },
      { n: 2, say: "<code>mini2</code> počinje slovima <code>mini</code>, ali to je drugi folder. <code>Path::starts_with</code> poredi cele delove, pa kaže ne." },
      { n: 3, say: "Ovde ni <code>Path</code> ne pomaže: prvi deo zaista jeste <code>mini</code>, a dve tačke iza njega vode napolje. Zato <code>starts_with</code> posle <code>join</code> nije dovoljna provera, nego se gledaju delovi naziva, pre spajanja." },
    ],
    draw(f) {
      const m = [label("a", 16, 28, "pitanje"), label("b", 440, 28, "kao tekst"), label("c", 604, 28, "kao Path")];
      PAIRS.forEach(([q, s, p, good], k) => {
        const y = 42 + k * 62, on = f.n === k + 1, seen = f.n > k + 1, show = on || seen;
        m.push(mark.cell(`q${k}`, 16, y, 400, 46, q, { size: 14, state: on ? "active" : seen ? "seen" : "idle" }), mark.cell(`s${k}`, 440, y, 140, 46, show ? s : "", { size: 14, state: show ? "compare" : "ghost" }), mark.cell(`p${k}`, 604, y, 140, 46, show ? p : "", { size: 14, state: show ? (good ? "found" : "compare") : "ghost" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Path instead of String", group: "Strings and memory", home: "rust_patterns/index.html", strict: true,
    summary: "Putanja ima delove, pa se ne lepi kao tekst: join i with_extension znaju granice, a naziv koji stiže spolja se proveri deo po deo.",
    input: {
      fields: [{ id: "root", label: "folder", size: 10 }, { id: "names", label: "nazivi slika", size: 46 }],
      presets: [
        { label: "Četiri naziva", values: { root: "mini/", names: "more.jpg, 2024.leto/reka, .skica, /tmp/a.jpg" } },
        { label: "Samo obični nazivi", values: { root: "mini", names: "more.jpg, leto/reka.png, grad.jpeg" } },
        { label: "Dve tačke", values: { root: "mini", names: "../a.jpg, leto/../b.jpg, c..jpg, ..x" } },
        { label: "Puna putanja foldera", values: { root: "/srv/mini", names: "a.jpg, /etc/hosts, x.y/z" } },
        { label: "Više tačaka", values: { root: "mini", names: "arhiva.tar.gz, v1.2, leto.2024/.nacrt" } },
      ],
      parse({ root, names }) {
        const r = root.trim(), list = names.split(",").map((t) => t.trim()).filter(Boolean);
        if (r.length > 10 || !/^\/?[\w-]+(\/[\w-]+)*\/?$/.test(r)) throw new Error("Folder ima do 10 znakova: slova engleske abecede, cifre i jednostruke kose crte.");
        if (!list.length || list.length > 4) throw new Error("Za prikaz od jednog do četiri naziva, odvojena zarezom.");
        for (const t of list) {
          if (t.length > 20 || !/^\/?[\w.-]+(\/[\w.-]+)*$/.test(t)) throw new Error(`„${t}“: do 20 znakova, slova engleske abecede, cifre, tačke i jednostruke kose crte, bez crte na kraju.`);
          if (parts(t).length > 5 || parts(t).includes(".") || /^\.+$/.test(parts(t).at(-1))) throw new Error(`„${t}“: najviše pet delova, a poslednji mora da ima ime.`);
        }
        return { root: r, names: list };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], one = () => {
          const dirs = Array.from({ length: Math.floor(rnd() * 3) }, () => pick(["a", "b.c", "..", ".d"]));
          return (rnd() < 0.2 ? "/" : "") + [...dirs, pick(["x.jpg", "x", ".x", "x.y.z", "a..b", "x.", "..x", ".x.y"])].join("/");
        };
        return { root: pick(["mini", "mini/", "/srv/m", "a/b/"]), names: Array.from({ length: 1 + Math.floor(rnd() * 4) }, one) };
      },
      // Ista pravila, zapisana drugačije: kao zamene nad celim tekstom.
      valid({ root, names }, answer, { id }) {
        const inside = (n) => !/^\/|(^|\/)\.\.(\/|$|[^./]+$)/.test(n), swapped = (n) => /(^|\/)\.\.[^./]+$/.test(n) ? swapped(n.replace(/[^./]+$/, "q.r")).replace(/q\.webp$/, "") : (/^\//.test(n) ? n : `${root.replace(/\/$/, "")}/${n}`).replace(/(?<=[^/])\.[^./]*$/, "") + ".webp";
        if (id === "zadatak") return answer === `sme da se upiše: ${names.filter(inside).length} od ${names.length}`;
        if (id === "tekst") return answer === names.map((n) => `${root}/${n.replace(/\.[^.]*$/, "")}.webp`).join(" | ");
        return answer === names.map((n) => (id === "provera" && !inside(n) ? "None" : swapped(n))).join(" | ");
      },
    },
    scenes: [task, glued, joined, checked],
    compare,
    deep: {
      figures: { Problem: raw, Rešenje: same },
      article: [
        ["Problem", `
          <p>Putanja se piše kao tekst, čuva kao tekst u podešavanjima i ispisuje kao tekst, pa se tako i obrađuje. Ali sistem je ne čita kao tekst, nego kao spisak delova, a imena u njemu ne moraju ni da budu ispravna slova. Svaka obrada teksta tu razliku mora iznova da premosti, i svaka to uradi malo drugačije. Animacija pokazuje ime koje kao tekst uopšte ne može da postoji.</p>`],
        ["Rešenje", `
          <p><code>Path</code> je pogled, kao <code>&amp;str</code>, a <code>PathBuf</code> je vlasnik, kao <code>String</code>. Razlika je u pitanjima na koja umeju da odgovore: šta su delovi, šta je ime, šta je nastavak, da li su dve putanje iste. Ta pravila su već napisana u standardnoj biblioteci, i prate sistem na kome program radi.</p>`],
        ["Analogija", `
          <p>Poštanska adresa može da se napiše u jednom redu, ali poštar je ne čita slovo po slovo. „Beogradska 5, Niš“ nije u Beogradu, iako reč počinje tako. A ko na koverti napiše celu novu adresu preko polja „stan“, poslao je pismo na drugo mesto. To je naziv koji počinje kosom crtom.</p>`],
        ["Struktura", `
          <ul><li><b><code>&amp;Path</code></b> u parametru: pogled, dovoljan za čitanje i računanje.</li>
          <li><b><code>PathBuf</code></b> kao rezultat i u poljima: vlasnik.</li>
          <li><b><code>Component</code></b>: jedan deo sa svojom vrstom, za provere.</li>
          <li><b><code>OsStr</code></b>: ime onakvo kakvo ga sistem ima, bez obećanja da je tekst.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Svuda gde vrednost na kraju ode u <code>std::fs</code>, uključujući polja u podešavanjima.</li>
          <li>Proveru delova dodaj kad naziv dolazi iz arhive, sa mreže ili iz obrasca. Napad preko naziva u arhivi ima i ime, „Zip Slip“.</li>
          <li><b>Ne:</b> za adrese na mreži, ključeve u skladištu i putanje unutar arhive. Tamo je <code>/</code> deo formata, a ne sistema.</li></ul>`],
        ["Kako se implementira", `
          <ol><li>Potraži <code>format!("{}/{}"</code> i <code>rfind('.')</code> uz promenljive koje se zovu <code>path</code>, <code>dir</code> ili <code>file</code>.</li>
          <li>Parametre promeni u <code>&amp;Path</code>, ili u <code>impl AsRef&lt;Path&gt;</code> ako želiš da pozivi sa <code>&amp;str</code> ostanu isti.</li>
          <li>Lepljenje zameni sa <code>join</code>, a sečenje sa <code>file_name</code>, <code>file_stem</code>, <code>parent</code> i <code>with_extension</code>.</li>
          <li>Za svaki naziv pitaj ko ga bira. Ako to nije onaj ko je pokrenuo program, dodaj proveru delova.</li>
          <li><code>to_str().unwrap()</code> izbaci. Za ispis je tu <code>display()</code>, a za argumente komandne linije <code>std::env::args_os</code>.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> tačka u folderu, skriveni fajl i kosa crta na kraju prestaju da budu posebni slučajevi.</li>
          <li><b>Za:</b> potpis kaže da je u pitanju putanja, pa se naziv i putanja ne pomešaju.</li>
          <li><b>Protiv:</b> <code>OsStr</code> ima malo metoda, pa poređenje nastavka izgleda ovako: <code>== Some("jpg".as_ref())</code>.</li>
          <li><b>Protiv:</b> <code>join</code> ćutke prihvata punu putanju, i to mora da se zna.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../flexible_params/index.html"><b>Flexible parameters</b></a>: zašto <code>impl AsRef&lt;Path&gt;</code> prima i <code>&amp;str</code> i <code>PathBuf</code>.</li>
          <li><a href="../newtype/index.html"><b>Newtype instead of primitive</b></a>: ista misao za sopstvene podatke koji samo liče na tekst.</li>
          <li><a href="../parse_dont_validate/index.html"><b>Parse, don't validate</b></a>: proveren naziv može da dobije svoj tip, pa se provera ne ponavlja.</li>
          <li><a href="../char_boundaries/index.html"><b>Char boundaries instead of byte indices</b></a>: još jedno mesto gde broj iz <code>rfind</code> važi samo uz pretpostavku.</li>
          <li><a href="../display_fragment/index.html"><b>Return impl Display instead of String</b></a>: <code>display()</code> vraća upravo takvu vrednost.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/path/struct.Path.html#method.join" target="_blank" rel="noopener">Path::join</a>, <a href="https://doc.rust-lang.org/std/path/struct.Path.html#method.with_extension" target="_blank" rel="noopener">Path::with_extension</a>, <a href="https://doc.rust-lang.org/std/path/struct.Path.html#method.with_added_extension" target="_blank" rel="noopener">Path::with_added_extension</a>, <a href="https://doc.rust-lang.org/std/path/enum.Component.html" target="_blank" rel="noopener">Component</a> i <a href="https://doc.rust-lang.org/std/fs/fn.canonicalize.html" target="_blank" rel="noopener">fs::canonicalize</a>.</p>`],
      ],
    },
  });
})();
