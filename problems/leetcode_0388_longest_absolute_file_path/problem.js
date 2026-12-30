// Longest Absolute File Path: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const answerText = (v) => `Odgovor je <b>${v}</b>.`;

  // ---------- račun ----------
  const MAX_ROWS = 9, MAX_DEPTH = 4, MAX_NAME = 14;
  /** Red je { i, depth, name, file, up }, gde je up red neposrednog foldera, ili null. */
  function rowsOf(text) {
    const rows = [];
    for (const line of text.split("\n")) {
      const name = line.replace(/^\t+/, ""), depth = line.length - name.length;
      const up = depth ? rows.findLast((r) => r.depth < depth) ?? null : null;
      rows.push({ i: rows.length, depth, name, file: name.includes("."), up });
    }
    return rows;
  }
  const line = (r) => (r ? [...line(r.up), r] : []);
  const pathOf = (r) => line(r).map((x) => x.name).join("/");
  const best = (rows) => rows.filter((r) => r.file).reduce((b, r) => (b && pathOf(b).length >= pathOf(r).length ? b : r), null);
  const visible = (t) => t.replaceAll("\t", "\\t").replaceAll("\n", "\\n");

  // ---------- crtanje ----------
  const TOP = 40, ROW = 38, BH = 28, STEP = 34, LEFT = 46, RX = 352, H = TOP + MAX_ROWS * ROW + 52;
  const wide = (t) => Math.max(34, t.length * 8 + 16);
  const head = (t) => mark.text("head", W / 2, 18, t, { anchor: "middle", cls: "label", size: 15 });
  const foot = (t, strong) => (t ? [mark.text("foot", W / 2, H - 14, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 15 })] : []);
  const y = (i) => TOP + i * ROW;
  /** Drvo: zaobljeno je fajl, uglasto folder. `look` boji redove po rednom broju; `raw` umesto linija crta tabulatore. */
  function outline(rows, look = {}, raw) {
    const out = [];
    for (const r of rows) {
      const x = LEFT + r.depth * STEP, mid = y(r.i) + BH / 2;
      if (raw) for (let d = 0; d < r.depth; d++) out.push(mark.cell(`t${r.i}_${d}`, LEFT + d * STEP, y(r.i), STEP - 4, BH, "\\t", { size: 13, state: raw === "tabs" ? "active" : "ghost" }));
      else if (r.up) {
        const from = LEFT + r.up.depth * STEP + 14, state = look[r.i] && look[r.up.i] && look[r.i] !== "seen" ? "active" : undefined;
        out.push(mark.link(`v${r.i}`, from, y(r.up.i) + BH, from, mid, { state }), mark.link(`h${r.i}`, from, mid, x, mid, { state }));
      }
      out.push(mark.cell("r" + r.i, x, y(r.i), wide(r.name), BH, r.name, { size: 13, round: r.file, state: look[r.i] ?? "idle" }));
      out.push(mark.text("d" + r.i, 16, mid + 5, String(r.depth), { cls: "label", size: 14 }));
    }
    return out;
  }
  const paint = (...groups) => Object.fromEntries(groups.flatMap(([list, state]) => list.filter(Boolean).map((r) => [r.i, state])));
  const before = (rows, i) => rows.slice(0, i);
  const label = (key, x, yy, t, strong) => mark.text(key, x, yy, t, { cls: strong ? "strong" : "label", size: 14 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najduži put do fajla, iz teksta sa uvlačenjem", height: H,
    lead: "Svaki red je folder ili fajl, a tabulatori na početku reda kažu koliko je duboko. Nađi <b>dužinu</b> najdužeg puta do nekog fajla. Broj levo od reda je dubina.",
    frames({ text, rows }) {
      const f = [], files = rows.filter((r) => r.file), top = best(rows), folders = rows.filter((r) => !r.file), deep = Math.max(...rows.map((r) => r.depth));
      f.push({ raw: "plain", head: `tekst od ${chars(text.length)}, ${rows.length} ${plural(rows.length, "red", "reda", "redova")}`, say: `Ulaz je jedan tekst: ${code(visible(text))}. Ovde je svaki prelom ${code("\\n")} već prešao u nov red, a svaki tabulator je jedno polje.` });
      if (deep) f.push({ raw: "tabs", head: "broj tabulatora = dubina", say: "Tabulator nije deo imena. On samo kaže dubinu: red bez tabulatora je na vrhu, a svaki sledeći tabulator je jedan nivo niže." });
      f.push({ look: paint([files, "active"]), head: "zaobljeno: fajl, ima tačku; uglasto: folder", say: `Folder kome red pripada je <b>najbliži red iznad njega sa manjom dubinom</b>, i tako tekst postaje drvo. ${files.length ? `${plural(files.length, "Fajl je onaj čije ime ima", "Fajlovi su oni čija imena imaju", "Fajlovi su oni čija imena imaju")} tačku: ${files.length} od ${rows.length}.` : "Nijedno ime nema tačku, dakle ovde nema nijednog fajla."}` });
      for (const r of files) f.push({ look: paint([line(r), "compare"], [[r], "active"]), head: `${chars(pathOf(r).length)}${r === top ? ", najduži" : ""}`, foot: pathOf(r), say: `Put do ${code(r.name)} je ${code(pathOf(r))}: ${r.depth ? `${line(r).map((x) => x.name.length).join(" + ")} za imena i ${r.depth} za kose crte, ukupno ${pathOf(r).length}` : `samo ime, bez kose crte, ${chars(r.name.length)}`}.${r.up?.name.includes(" ") ? " Razmak u imenu je znak kao i svaki drugi." : ""}` });
      const deepest = files.length ? files.reduce((a, b) => (b.depth > a.depth ? b : a)) : null;
      f.push({ look: top ? paint([line(top), "found"]) : paint([folders, "seen"]), done: true, answer: top ? pathOf(top).length : 0, head: "odgovor", foot: top ? `${pathOf(top)}  →  ${pathOf(top).length}` : "0", say: top ? `${answerText(pathOf(top).length)}${deepest.depth > top.depth ? ` Najdublji je ${code(deepest.name)}, a najduži put ipak ima drugi fajl: broje se znakovi, a ne nivoi.` : ""}` : `Bez fajla nema ni puta koji se traži, ma koliko folderi bili duboki. ${answerText(0)}` });
      return f;
    },
    draw: (f, { rows }) => [head(f.head), ...outline(rows, f.look, f.raw), ...foot(f.foot, f.done)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Sadržaj diska je zapisan kao tekst, po jedan folder ili fajl u redu. Red ispod foldera, uvučen za jedan tabulator više, nalazi se u njemu. Ceo put do fajla su imena svih foldera iznad njega i njegovo ime, spojena kosom crtom.</p>
        <p>Vrati dužinu najdužeg takvog puta, a 0 ako nema nijednog fajla. Sam put se ne traži.</p>
        <pre>"dir\\n\\tsubdir1\\n\\tsubdir2\\n\\t\\tfile.ext"   ->  20    dir/subdir2/file.ext
"a"                                        ->  0     samo folder</pre>`],
      ["Kako se iz uvlačenja vidi ko je u čemu", `
        <p>Red sa d tabulatora pripada poslednjem redu iznad sebe koji ima d − 1. Kad se čita redom, dovoljno je zato za svaku dubinu znati <b>poslednji viđeni folder</b>. Svi raniji sa iste dubine su završeni: iza njih je došao nov, i ništa više ne može da im pripadne.</p>
        <p>Drvo ne mora ni da se napravi. Tekst je već zapisan redom „folder, pa sve u njemu“, a to je ${concept("obilazak-stabla", "obilazak")} u kom roditelj dolazi pre dece.</p>`],
      ["Zamke", `
        <ul><li><b>Samo folderi.</b> Odgovor je 0, a ne dužina najdužeg foldera.</li>
        <li><b>Kosa crta se broji.</b> Fajl na dubini d ima d kosih crta u putu. Fajl na vrhu nema nijednu.</li>
        <li><b>Povratak za više nivoa.</b> Iza reda na dubini 5 može odmah da dođe red na dubini 1.</li>
        <li><b>Razmaci u imenu.</b> Broje se kao i drugi znakovi, i kad su na početku imena. Uvlačenje su samo tabulatori, pa ${code("trim()")}, koji skida i razmake, daje pogrešnu dužinu.</li>
        <li><b>Najdublji nije uvek najduži.</b></li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 10.000 znakova: engleska slova, cifre, tačke, razmake, prelome reda i tabulatore.</li>
        <li>Svako ime ima bar jedan znak, a uvlačenje je ispravno: red je najviše za jedan dublji od reda iznad.</li>
        <li>Fajl ima tačku i nastavak, a folder nema tačku.</li></ul>
        <p>Dubina je zato mala i kad je tekst najduži. Red na dubini d troši bar d + 2 znaka, pa u 10.000 znakova staje najviše oko 140 nivoa.</p>`],
    ],
  };

  // ---------- 1. ceo put ----------
  const fullPath = {
    id: "ceo_put", tab: "1. Ceo put", name: "Put kao tekst", file: "full_path", technique: ["Brute force", "Root-to-leaf path"], title: "Pamti imena, i za svaki fajl sastavi put", height: H,
    time: "O(n²)", space: "O(n)",
    lead: "U <code>names</code> su imena od vrha do tekućeg reda. Za svaki fajl se spoje kosom crtom, i izmeri se dobijeni tekst.",
    pro: "Najbliže tekstu zadatka, a na kraju postoji i sam put, ako zatreba", con: "Isti dugačak početak se prepisuje iznova za svaki fajl",
    why: [["Prednost", "Kose crte ne mora niko da broji: već su u tekstu."], ["Mana", "Traži se broj, a prave se tekstovi koji se odmah bace."]],
    frames({ rows }) {
      const f = [], names = [], told = {};
      let longest = 0, copied = 0;
      const snap = (o) => f.push({ names: [...names], head: `longest: ${longest}   |   prepisano: ${chars(copied)}`, ...o });
      snap({ look: {}, hl: ["let mut names: Vec<&str> = Vec::new();"], say: "Na početku nema nijednog imena. Tekst se čita red po red, odozgo." });
      for (const r of rows) {
        const cut = names.length - r.depth;
        names.length = r.depth; names.push(r);
        const look = paint([before(rows, r.i), "seen"], [names, "compare"], [[r], "active"]);
        snap({ look, now: r, hl: ["names.truncate(depth);", "names.push(name);"], say: `${code(r.name)} je na dubini ${r.depth}. ${cut > 0 ? `${told.cut || !r.depth ? "" : `Od niza ${r.depth === 1 ? "ostaje samo prvo ime" : `${r.depth < 5 ? "ostaju prva" : "ostaje prvih"} ${r.depth}`}. `}${plural(cut, "Skida", "Skidaju", "Skida")} se ${cut} ${plural(cut, "ime koje mu nije predak", "imena koja mu nisu preci", "imena koja mu nisu preci")}${cut > 1 ? ", odjednom" : ""}, i dodaje se njegovo.` : r.depth ? "Sva imena u nizu su mu preci, pa se njegovo samo dodaje na kraj." : "Pretke nema, i njegovo ime je prvo u nizu."}${told.dir || r.file ? "" : " Folder sam nije odgovor, i ništa se ne sastavlja."}` });
        if (cut > 0) told.cut = true;
        if (!r.file) { told.dir = true; continue; }
        const path = pathOf(r), more = path.length > longest;
        copied += path.length; longest = Math.max(longest, path.length);
        snap({ look: { ...look, ...paint([[r], more ? "found" : "active"]) }, now: r, foot: `${path}  →  ${path.length}`, hl: ['let path = names.join("/");', "longest = longest.max(path.len());"], say: `Tačka u imenu: ovo je fajl. Sastavlja se ceo put, ${chars(path.length)}${more ? ", najduži do sada" : `, što nije više od ${longest}`}.${told.file ? "" : " Tekst je potreban samo da bi se izmerio, i odmah se baca."}` });
        told.file = true;
      }
      const top = best(rows);
      f.push({ look: paint([rows, "seen"], [top ? line(top) : [], "found"]), names: [], done: true, answer: longest, head: `longest: ${longest}   |   prepisano: ${chars(copied)}`, foot: String(longest), hl: ["longest as i32"], say: `${top ? "Redova više nema." : "Redova više nema, a nijedan nije bio fajl."} ${answerText(longest)}` });
      return f;
    },
    draw(f, { rows }) {
      return [head(f.head), ...outline(rows, f.look), label("nl", RX, TOP + 18, f.names.length ? "names" : "names je prazan"),
        ...f.names.flatMap((r, d) => [label("i" + d, RX, y(d + 1) + 19, String(d)), mark.cell("m" + r.i, RX + 26, y(d + 1), wide(r.name), BH, r.name, { size: 13, round: r.file, state: r === f.now ? "active" : "compare" })]),
        ...foot(f.foot, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Put do reda na dubini d ima tačno d + 1 ime. Ako su u nizu imena do prethodnog reda, prvih d od njih su preci novog, a ostala pripadaju grani koja je završena. Zato se niz skrati na d i doda se novo ime.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog reda ${code("names")} je baš put do njega. Za prvi red to važi. Za sledeći, na dubini d, njegov folder je poslednji red iznad sa dubinom d − 1, a to ime je na mestu d − 1: kad bi ga kasniji red sa te dubine zamenio, on bi bio poslednji. Isto važi za sve pliće pretke.</p>`],
      ["Skraćivanje odjednom", `
        <p>${concept("truncate", "truncate")} skine koliko god treba: i jedno ime i pet. Kad je red dublji od prethodnog, niz je već tačne dužine, i ne radi ništa. Zato nema posebnih slučajeva za „dublje“, „isto“ i „nazad“.</p>`],
      ["Gde je skupo", `
        <p>Neka je prvi folder dugačak pola teksta, dakle 5.000 znakova, a u drugoj polovini hiljadu kratkih fajlova. Svaki od hiljadu puteva ima preko 5.000 znakova, pa se prepiše 5 miliona, iako je ceo ulaz 10.000. Zato je <b>vreme O(n²)</b> u najgorem slučaju.</p>
        <p>Kod uobičajenih imena je razlika manja, ali se i tada za svaki fajl traži nova memorija.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad treba <b>sam put</b>, na primer da se ispiše spisak svih fajlova. Tada je sastavljanje potrebno, i cena je srazmerna onome što se ispisuje. Ako se traži samo najduži, dovoljno je zapamtiti red, a tekst sastaviti jednom, na kraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("trim_start_matches('\\t')")} skida samo tabulatore. Razlika dužina pre i posle je dubina, pa se tabulatori ne broje posebno. Vidi ${concept("trim", "trim")}.</li>
        <li>${code("Vec<&str>")} drži poglede u ulazni tekst; imena se ne kopiraju dok ih ${concept("join-i-concat", "join")} ne spoji.</li></ul>`],
    ],
  };

  // ---------- 2. stek dužina ----------
  const lengthStack = {
    id: "stek", tab: "2. Stek dužina", name: "Stek dužina", file: "length_stack", technique: ["Prefix sums", "Root-to-leaf path"], title: "Umesto puta pamti samo koliko je dug", height: H,
    time: "O(n)", space: "O(d)",
    lead: "Za svaki otvoren folder na steku stoji dužina puta do njega, zajedno sa kosom crtom na kraju. Dužina novog puta je broj sa vrha i dužina imena.",
    pro: "Nijedan put se ne sastavlja; na steku su samo otvoreni folderi", con: "Tekst se prvo seče na redove, pa se svaki pregleda još jednom",
    why: [["Prednost", "Jedno sabiranje umesto prepisivanja celog puta."], ["Mana", "Skidanje sa steka traži petlju, jer povratak može da bude za više nivoa."]],
    frames({ rows }) {
      const f = [], open = [], told = {};
      let longest = 0;
      const snap = (o) => f.push({ open: open.map((x) => ({ ...x })), head: `longest: ${longest}   |   na steku: ${open.length}`, ...o });
      snap({ look: {}, hl: ["let mut open: Vec<usize> = Vec::new();"], say: "Stek je prazan: nijedan folder nije otvoren. Ispred reda na vrhu ne stoji ništa, pa je tu početna dužina 0." });
      for (const r of rows) {
        const seen = before(rows, r.i), look = () => paint([seen, "seen"], [open.map((x) => x.r), "compare"], [[r], "active"]);
        if (open.length > r.depth) {
          const gone = open.splice(r.depth);
          snap({ look: look(), hl: ["open.pop();"], say: `${code(r.name)} je na dubini ${r.depth}, a otvorenih foldera je bilo ${r.depth + gone.length}. ${plural(gone.length, "Skida", "Skidaju", "Skida")} se ${gone.length}: ${gone.reverse().map((x) => code(x.r.name)).join(", ")}.${gone.length > 1 ? " Jedan red vraća za više nivoa, i zato je to petlja, a ne jedno <code>if</code>." : told.pop ? "" : ` U ${gone.length > 1 ? "njih" : "njega"} više ništa neće doći.`}` });
          told.pop = true;
        }
        const at = open.at(-1)?.v ?? 0, length = at + r.name.length;
        if (r.file) {
          const more = length > longest;
          longest = Math.max(longest, length);
          snap({ look: { ...look(), ...paint([[r], more ? "found" : "active"]) }, foot: `${at} + ${r.name.length} = ${length}`, hl: ["let length = before + name.len();", "longest = longest.max(length);"], say: `Fajl ${code(r.name)}: ispred imena je ${chars(at)}, a ime ima ${r.name.length}. Put ima ${length}${more ? ", najviše do sada" : `, što nije više od ${longest}`}.${told.file ? "" : " Fajl ne ide na stek, jer u njemu ne može biti ničega."}` });
          told.file = true;
        } else {
          open.push({ r, v: length + 1 });
          snap({ look: look(), fresh: true, foot: `${at} + ${r.name.length} + 1 = ${length + 1}`, hl: ["open.push(length + 1);"], say: `Folder ${code(r.name)}: ${at} ispred i ${r.name.length} za ime${told.dir ? ", i kosa crta" : ". Još <b>jedan</b> je za kosu crtu, jer će iza njega uvek doći još neko ime"}. Na stek ide ${length + 1}.` });
          told.dir = true;
        }
      }
      const top = best(rows);
      f.push({ look: paint([rows, "seen"], [top ? line(top) : [], "found"]), open: [], done: true, answer: longest, head: `longest: ${longest}`, foot: String(longest), hl: ["longest as i32"], say: `${top ? "Redova više nema." : `Nijedan red nije bio fajl, pa ${code("longest")} nije ni menjan.`} ${answerText(longest)}` });
      return f;
    },
    draw(f, { rows }) {
      return [head(f.head), ...outline(rows, f.look), label("nl", RX, TOP + 18, f.open.length ? "stek dužina, vrh je dole" : "stek je prazan"),
        ...f.open.flatMap((x, d) => [mark.cell("m" + x.r.i, RX, y(d + 1), 46, BH, String(x.v), { size: 15, state: f.fresh && d === f.open.length - 1 ? "active" : "compare" }), label("w" + x.r.i, RX + 60, y(d + 1) + 19, `do kraja „${x.r.name}/“`)]),
        ...foot(f.foot, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Od puta je potrebna samo dužina, a ona se ne mora meriti: dužina puta do foldera, plus kosa crta, plus dužina imena. Zato je za svaki otvoren folder dovoljan jedan broj.</p>
        <p>Ti brojevi su ${concept("prefiksni-zbirovi", "prefiksni zbirovi")} duž puta: svaki sadrži sve što je iznad njega, pa se nikad ne sabira ispočetka.</p>`],
      ["Zašto je tačno", `
        <p>Pre računanja na steku ostaje tačno d foldera, a to su preci reda na dubini d, iz istog razloga kao kod imena u prvom rešenju. Vrh je zato dužina svega što stoji ispred imena, zajedno sa poslednjom kosom crtom.</p>`],
      ["Kosa crta se dodaje kod foldera", `
        <p>Moglo bi i obrnuto: da folder pamti dužinu bez crte, a da je doda onaj ko dolazi ispod. Tada red na vrhu mora da bude izuzetak, jer ispred njega crte nema. Ovako izuzetka nema: prazan stek znači 0, i to je tačno.</p>`],
      ["Zašto while, a ne if", `
        <p>Red može da se vrati za bilo koliko nivoa. Sa ${code("if")} bi se skinuo samo jedan folder, a dužina bi se računala prema pogrešnom. Primeri iz zadatka tu grešku <b>ne otkrivaju</b>: u drugom se računa kroz ${code("subdir1")} umesto kroz ${code("subdir2")}, a ta dva imena su iste dužine, pa je i rezultat 32. Početni primer na ovoj stranici je otkriva: sa ${code("if")} bi se dobilo 23 umesto 27.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki znak se pročita stalan broj puta, a svaki folder jednom ode na stek i najviše jednom siđe. <b>Memorija, O(d)</b>: po jedan broj za svaki otvoren folder, dakle najviše oko 140 brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("open.last().copied().unwrap_or(0)")}: ${code("last")} daje ${code("Option<&usize>")}, ${code("copied")} od njega pravi ${code("Option<usize>")}, a prazan stek postaje 0.</li>
        <li>Ime ima onoliko bajtova koliko i znakova samo zato što su dozvoljena engleska slova. Za imena sa č ili ž bi trebalo ${code("name.chars().count()")}.</li></ul>`],
    ],
  };

  // ---------- 3. niz po dubini ----------
  const byDepth = {
    id: "po_dubini", tab: "3. Niz po dubini", name: "Niz dužina po dubini", file: "by_depth", best: true, technique: ["Direct addressing", "Prefix sums"], title: "Dubina je indeks, a nov folder prepiše starog", height: H,
    time: "O(n)", space: "O(d)",
    lead: "<code>before[d]</code> je koliko znakova stoji ispred imena na dubini d. Folder sa dubine d upiše vrednost na mesto d + 1. Stare vrednosti se ne brišu, nego ostanu i budu prepisane; na slici su blede.",
    pro: "Jedan prolaz kroz znakove, bez sečenja na redove i bez skidanja", con: "U nizu stoje i zastarele vrednosti, pa tačnost zavisi od ispravnog uvlačenja",
    why: [["Zašto je izabrano", "Isti O(n) i O(d) kao stek, a na tekstu sa uobičajenim imenima je najbrže."], ["Ključ", "Zastarela vrednost se nikad ne pročita: pre dubljeg reda uvek dođe folder koji je zameni."]],
    frames({ rows }) {
      const f = [], arr = [0], told = {};
      let longest = 0;
      const snap = (o) => f.push({ arr: [...arr], head: `longest: ${longest}`, ...o });
      snap({ look: {}, live: 0, hl: ["let mut before = vec![0];"], say: `Na dubini 0 ispred imena nema ničega, pa je ${code("before[0]")} nula. To mesto se nikad ne menja.` });
      for (const r of rows) {
        const look = paint([before(rows, r.i), "seen"], [line(r.up), "compare"], [[r], "active"]), stale = arr.length - 1 > r.depth, was = r.depth, path = arr[was] + r.name.length;
        snap({ look, live: r.depth, read: r.depth, meter: r, foot: `before[${was}] + ${r.name.length} = ${arr[was]} + ${r.name.length} = ${path}`, hl: ["b'\\t' => depth += 1,", "length += 1;", "let path = before[depth] + length;"], say: `${r.depth ? `${r.depth} ${plural(r.depth, "tabulator", "tabulatora", "tabulatora")}` : "Bez tabulatora"}, pa ${r.name.length} ${plural(r.name.length, "znak", "znaka", "znakova")} imena${r.file ? ", među njima tačka" : ""}.${told.read ? "" : " Oba broja se skupljaju dok se red čita, znak po znak, a računa se tek na prelomu reda."} Ispred imena je ${code(`before[${was}]`)}, dakle ${arr[was]}.${stale && !told.stale ? " Dublje vrednosti su od ranijih foldera. Niko ih ne briše, a i ne smeta: ne čitaju se." : ""}` });
        told.read = true;
        if (stale) told.stale = true;
        if (r.file) {
          const more = path > longest;
          longest = Math.max(longest, path);
          snap({ look: { ...look, ...paint([[r], more ? "found" : "seen"]) }, live: r.depth, foot: more ? `longest = ${path}` : `${path} nije više od ${longest}`, hl: ["longest = longest.max(path);"], say: `To je fajl, pa se ${path} poredi sa najdužim${more ? ", i postaje novi najduži" : `. Ostaje ${longest}`}.${told.file ? "" : " Niz se kod fajla ne menja."}` });
          told.file = true;
        } else {
          const old = arr[was + 1];
          arr[was + 1] = path + 1;
          snap({ look, live: was + 1, wrote: was + 1, foot: `before[${was + 1}] = ${path} + 1`, hl: [old == null ? "before.push(path + 1);" : "before[depth + 1] = path + 1;"], say: `To je folder. Sve što dođe u njega ima ispred sebe ${path} i kosu crtu, pa ${code(`before[${was + 1}]`)} postaje ${path + 1}.${old == null ? (told.push ? "" : " Do te dubine se stiglo prvi put, i niz se produži.") : ` Tu je bilo ${old}, od ranijeg foldera sa iste dubine.`}` });
          if (old == null) told.push = true;
        }
      }
      const top = best(rows);
      f.push({ look: paint([rows, "seen"], [top ? line(top) : [], "found"]), arr: [...arr], live: -1, done: true, answer: longest, head: `longest: ${longest}`, foot: String(longest), hl: ["pub fn length_longest_path"], say: `${top ? "Tekst je pročitan jednom, od početka do kraja." : "Nijedan red nije bio fajl."} ${answerText(longest)}` });
      return f;
    },
    draw(f, { rows }) {
      const out = [head(f.head), ...outline(rows, f.look), label("nl", RX, TOP + 18, "before, po dubini")];
      f.arr.forEach((v, d) => out.push(mark.cell("b" + d, RX + d * 62, y(1), 56, 34, String(v), { size: 16, sub: String(d), state: d === f.wrote ? "active" : d === f.read ? "compare" : d > f.live ? "dim" : "idle" })));
      if (f.meter) {
        const r = f.meter;
        [["depth", r.depth], ["length", r.name.length], ["is_file", r.file]].forEach(([k, v], i) => out.push(label("k" + k, RX, y(3) + i * 36 + 19, k), mark.cell("v" + k, RX + 74, y(3) + i * 36, 60, BH, String(v), { size: 14, state: "active" })));
      }
      return [...out, ...foot(f.foot, f.done)];
    },
    article: [
      ["Ideja", `
        <p>Stek ima najviše jedan folder po dubini, a folder sa dubine d je uvek na istom mestu. Zato mesto ne mora da se traži skidanjem: dubina reda <b>jeste</b> indeks. To je ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>
        <p>Vrednost ${code("before[d]")} je broj znakova ispred imena na dubini d, zajedno sa kosim crtama. Red na dubini d je pročita, a ako je folder, upiše ${code("before[d + 1]")}.</p>`],
      ["Zašto zastarele vrednosti ne smetaju", `
        <p>Posle povratka na manju dubinu u nizu ostanu brojevi završenih foldera. Da bi se pročitao ${code("before[d]")} za d ≥ 1, red mora da bude na dubini d, a ispravno uvlačenje kaže da je njegov folder, na dubini d − 1, došao posle svega sa manje nivoa. Taj folder je već upisao svoju vrednost baš u ${code("before[d]")}.</p>
        <p>Drugim rečima, svaki upis važi dok ne dođe sledeći folder sa iste dubine, a tada starom više niko ne pripada.</p>`],
      ["Jedan prolaz kroz znakove", `
        <p>Od reda su potrebna tri podatka: koliko ima tabulatora, koliko drugih znakova, i da li je među njima tačka. Sva tri se skupe dok se znakovi čitaju prvi put. Stek iz drugog rešenja iste znakove pregleda više puta: jednom da nađe prelom, pa tabulatore, pa tačku.</p>
        <p>Baš to je razlika u brzini, a ne niz umesto steka: isti niz, ali nad isečenim redovima, u merenju je blizu steka. Brojke su u poređenju.</p>`],
      ["Poslednji red", `
        <p>Iza poslednjeg reda nema preloma, pa se račun za njega ne bi izvršio. Umesto da se isti kod ponovi posle petlje, na kraj znakova se dodaje još jedan ${code("\\n")}. Tekst se pri tome ne menja: ${concept("chain", "chain")} samo nastavi čitanje.</p>`],
      ["Kad uvlačenje nije ispravno", `
        <p>Red koji preskoči nivo, na primer sa dubine 1 na 3, ovde bi pročitao zastarelu vrednost ili mesto kog nema. Zadatak garantuje da toga nema. Za tekst koji piše čovek treba provera: dubina sme da bude najviše za jedan veća od prethodne, a ako nije, prijavi broj reda.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, uz jedan pogled na svaki znak. <b>Memorija, O(d)</b>: po jedan broj za svaku dubinu do koje se stiglo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("is_file |= byte == b'.'")} ostaje ${code("true")} čim se tačka jednom pojavi, bez grananja.</li>
        <li>${code("(depth, length, is_file) = (0, 0, false);")} dodeljuje tri postojeće promenljive odjednom.</li>
        <li>Znakovi UTF-8 od više bajtova ne mogu da sadrže bajt tabulatora, preloma ni tačke, pa bi podela na redove radila i za druga pisma. Samo bi ${code("length")} brojao bajtove, a ne slova.</li></ul>`],
    ],
  };

  const EXAMPLE = "proj\\n\\tsrc\\n\\t\\tlib\\n\\t\\told notes\\n\\t\\t\\ta.md\\n\\tsummer photos\\n\\t\\tsea.jpeg\\n\\tb.txt";
  LC.start({
    strict: true,
    number: 388, title: "Longest Absolute File Path", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-absolute-file-path/",
    meta: {
      date: "2026-12-30",
      card: "stablo-iz-uvlacenja",
      summary: "Iz teksta u kom uvlačenje označava dubinu nađi dužinu najdužeg puta do nekog fajla.",
      topics: ["Stack", "Strings"],
      techniques: ["Brute force", "Direct addressing", "Prefix sums", "Root-to-leaf path"],
      structures: ["Stack", "String", "Vec"],
      rust: ["chain", "join and concat", "match", "push and pop", "split", "trim", "truncate"],
    },
    input: {
      fields: [{ id: "t", label: "input", size: 60 }],
      presets: [
        { label: "Najdublji nije najduži", values: { t: EXAMPLE } },
        { label: "LeetCode 1", values: { t: "dir\\n\\tsubdir1\\n\\tsubdir2\\n\\t\\tfile.ext" } },
        { label: "LeetCode 2", values: { t: "dir\\n\\tsubdir1\\n\\t\\tfile1.ext\\n\\t\\tsubsubdir1\\n\\tsubdir2\\n\\t\\tsubsubdir2\\n\\t\\t\\tfile2.ext" } },
        { label: "Samo folderi", values: { t: "a\\n\\tbb\\n\\t\\tccc\\n\\tdd" } },
        { label: "Povratak za četiri nivoa", values: { t: "a\\n\\tb\\n\\t\\tc\\n\\t\\t\\td\\n\\t\\t\\t\\te.f\\ng.h" } },
        { label: "Kraći folder iza dužeg", values: { t: "long folder\\n\\tdocs\\nb\\n\\tc\\n\\t\\td.txt" } },
        { label: "Fajl bez foldera", values: { t: "file1.txt" } },
      ],
      parse(q) {
        const text = q.t.replaceAll("\\n", "\n").replaceAll("\\t", "\t"), lines = text.split("\n");
        if (lines.length > MAX_ROWS) throw new Error(`input: za prikaz treba najviše ${MAX_ROWS} redova.`);
        let room = 0;
        lines.forEach((l, i) => {
          const name = l.replace(/^\t+/, ""), depth = l.length - name.length, where = `input, red ${i + 1}: `;
          if (!name) throw new Error(where + "nedostaje ime.");
          if (!/^[A-Za-z0-9. ]+$/.test(name)) throw new Error(where + "ime ima engleska slova, cifre, tačke i razmake; prelom je \\n, a tabulator \\t, samo na početku reda.");
          if (name.length > MAX_NAME) throw new Error(`${where}za prikaz ime treba da ima najviše ${chars(MAX_NAME)}.`);
          if (depth > MAX_DEPTH) throw new Error(`${where}za prikaz treba najviše ${MAX_DEPTH} tabulatora.`);
          if (depth > room) throw new Error(`${where}uvučen je dublje od foldera iznad sebe.`);
          room = name.includes(".") ? depth : depth + 1;
        });
        return { text, rows: rowsOf(text) };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), lines = [];
        let room = 0;
        for (let k = 1 + r(MAX_ROWS); k > 0; k--) {
          const depth = Math.min(MAX_DEPTH, r(3) ? room : r(room + 1)), file = r(3) === 0;
          const word = Array.from({ length: 1 + r(file ? 8 : 12) }, () => "abcdefgXYZ019"[r(13)]);
          if (word.length > 2 && r(4) === 0) word[1] = " ";
          lines.push("\t".repeat(depth) + word.join("") + (file ? [".a", ".txt", ".js"][r(3)] : ""));
          room = file ? depth : depth + 1;
        }
        const text = lines.join("\n");
        return { text, rows: rowsOf(text) };
      },
      /** Nezavisno od scena: iz teksta se pravi drvo objekata, pa se obiđe odozgo i mere se sastavljeni putevi. */
      valid({ text }, answer) {
        const root = { kids: [] }, last = [root];
        for (const l of text.split("\n")) { const depth = l.lastIndexOf("\t") + 1, n = { name: l.slice(depth), kids: [] }; last[depth].kids.push(n); last[depth + 1] = n; }
        const walk = (n, path) => Math.max(0, ...n.kids.map((k) => (k.name.includes(".") ? (path + k.name).length : walk(k, path + k.name + "/"))));
        return answer === walk(root, "");
      },
    },
    scenes: [task, fullPath, lengthStack, byDepth],
    compare: {
      nLabel: "najviše znakova u tekstu", race: [100, 1000, 10000],
      layouts: [["random", "obična imena"], ["long", "jedno ime od pola teksta"], ["deep", "lanac foldera"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst, a u vreme ulazi i njegovo oslobađanje. Obična imena imaju od 3 do 14 znakova, na dubini do 8. Lanac ima imena od jednog slova i fajl tek na dnu, a za 10.000 znakova je dubok oko 138 nivoa.",
      verdictTitle: "Izabrano: niz dužina po dubini",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 100) / 100 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(v < 1e4 ? Math.round(v / 10) / 100 : Math.round(v / 100) / 10)} µs`);
        const names = { full_path: "ceo put", length_stack: "stek dužina" }, kinds = { random: "obična imena", long: "jedno dugačko ime", deep: "lanac" };
        const N = 10000, r = at("random", N), l = at("long", N), d = at("deep", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((o) => Object.keys(names).filter((s) => o[s] < o.by_depth * 0.97).map((s) => `${names[s]}, ${kinds[k]}, n = ${num(o.n)}: ${t(o[s])} prema ${t(o.by_depth)}`)));
        return `<p>O(n) vremena i O(d) memorije imaju i stek i niz po dubini, pa odlučuje merenje. Za ${num(N)} znakova sa običnim imenima nizu treba ${t(r.by_depth)}, a steku ${t(r.length_stack)}, odnos ${x(r.length_stack, r.by_depth)}.</p>
        <ul><li><b>Zašto ne ceo put:</b> O(n²) u najgorem slučaju. Kad je jedno ime dugačko pola teksta, traje ${t(l.full_path)} prema ${t(l.by_depth)}, odnos ${x(l.full_path, l.by_depth)}. Na običnim imenima je odnos ${x(r.full_path, r.by_depth)}, a na lancu, gde je fajl samo jedan, ${x(d.full_path, d.by_depth)}.</li>
        <li><b>Zašto ne stek:</b> na lancu je odnos ${x(d.length_stack, d.by_depth)}, a na jednom dugačkom imenu ${x(l.length_stack, l.by_depth)}.</li>
        <li><b>Odakle razlika:</b> od jednog prolaza kroz znakove. Isti niz po dubini, ali nad redovima koje je isekao ${code("split")}, traje ${t(r.lines)} na običnim imenima, prema ${t(r.length_stack)} kod steka i ${t(r.by_depth)} kod izabranog.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od druga dva"}.${loses.length ? " Kad je red dugačak, traženje preloma i tačke u celom redu odjednom ume da bude brže od gledanja znak po znak." : ""}</li></ul>`;
      },
      article: [
        ["Šta se pamti za otvorene foldere", `
          <table><thead><tr><th>rešenje</th><th>po folderu</th><th>povratak naviše</th><th>fajl košta</th></tr></thead><tbody>
          <tr><td>ceo put</td><td>ime</td><td>${code("truncate")}</td><td>prepisivanje celog puta</td></tr>
          <tr><td>stek dužina</td><td>jedan broj</td><td>skidanje, jedan po jedan</td><td>jedno sabiranje</td></tr>
          <tr><td>niz po dubini</td><td>jedan broj</td><td>ništa, vrednost se prepiše</td><td>jedno sabiranje</td></tr></tbody></table>`],
        ["Od imena, preko dužina, do indeksa", `
          <p>Svako rešenje izbaci nešto što prethodno nosi bez potrebe. Prvo pamti tekst, a pita se za dužinu. Drugo pamti samo dužine, ali pazi da na steku ne ostane ništa zastarelo. Treće primeti da zastarelo ne smeta, jer se nikad ne pročita.</p>`],
        ["Gde se ovo sreće", `
          <p>Tekst u kom uvlačenje znači pripadnost je čest: spisak sa podstavkama, sadržaj dokumenta, meni, YAML, ispis drveta foldera. Isti postupak radi i kad dubina nije u tabulatorima, nego piše kao broj: nivo naslova (${code("h1")}, ${code("h2")}, ${code("h3")}) ili kolona „nivo“ u sastavnici.</p>
          <p>Tada se u nizu po dubini obično čuva <b>redni broj reda</b>, a ne dužina. Roditelj reda na dubini d je ono što piše na mestu d − 1, i tako od ravnog spiska nastaju parovi (red, roditelj). Takav tekst najčešće piše čovek, pa treba proveriti preskočen nivo i mešanje razmaka sa tabulatorima.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pravljenje drveta, pa obilazak.</b> Prvo se od teksta napravi stablo čvorova, pa se rekurzivno traži najduži put. Isto O(n), ali uz čvor za svaki red, a on se poseti samo jednom. Vredi kad drvo treba i za nešto drugo. Tako radi nezavisna provera na ovoj stranici.</li>
          <li><b>Traženje unazad.</b> Za svaki fajl se ide naviše kroz redove i traže preci. Bez dodatne memorije, osim za podeljene redove, ali O(k²) za k redova. U Rust testovima služi kao uzor.</li>
          <li><b>Rečnik dubina → dužina.</b> Isto što i niz, samo sa ${code("HashMap")}. Dubine su mali uzastopni brojevi, pa heš ne donosi ništa.</li></ul>`],
      ],
    },
  });
})();
