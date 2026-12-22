// Simplify Path: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, H = 360, MAX = 34;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(t === "" ? "prazan deo" : esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const names = (n) => `${n} ${plural(n, "ime", "imena", "imena")}`;

  /** Tačan odgovor, nezavisno od scena: folder po folder, kao u školjci. */
  function answerOf(path) {
    let here = "/";
    for (const p of path.split("/")) {
      if (p === "" || p === ".") continue;
      if (p === "..") here = here.slice(0, Math.max(1, here.lastIndexOf("/")));
      else here += (here === "/" ? "" : "/") + p;
    }
    return here;
  }

  // ---------- zajedničko crtanje ----------
  const label = (key, y, t) => mark.text(key, 24, y, t, { cls: "label", size: 14 });
  const line = (t, y = H - 22) => mark.text("line", C, y, t, { anchor: "middle", cls: "label", size: 14 });
  const big = (t, y = 310) => mark.text("big", C, y, t, { anchor: "middle", size: 22 });
  /** Red polja promenljive širine; items: { key, text, state }. Kosa crta stoji ispred svakog. */
  function row(items, y, { slash = true, from } = {}) {
    const natural = items.map(({ text }) => Math.max(34, 18 + 11 * text.length)), sep = 18;
    const total = natural.reduce((a, b) => a + b + sep, 0), k = Math.min(1, (W - 40) / total);
    let x = from ?? C - (total * k) / 2;
    return items.flatMap(({ key, text, state }, i) => {
      const w = natural[i] * k, at = x + sep * k;
      x = at + w;
      return [...(slash ? [mark.text("/" + key, at - (sep * k) / 2, y + 23, "/", { anchor: "middle", size: 18 })] : []),
        mark.cell(key, at, y, w, 36, text, { state, size: Math.max(11, 17 * Math.min(1, k * 1.05)) })];
    });
  }
  /** Delovi ulaza: prvi deo iz split je uvek prazan, jer putanja počinje crtom, pa se ne crta. */
  const partsOf = (s) => s.slice(1).split("/");
  const input = (s, state, y = 52) => [label("lin", y - 12, "ulaz"), ...row(partsOf(s).map((t, i) => ({ key: "i" + i, text: t === "" ? "∅" : t, state: state(i, t) })), y)];
  const idle = (t) => (t === "" ? "ghost" : "idle");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najkraći zapis iste putanje", height: H,
    lead: "Data je apsolutna putanja fajla, sa tačkama i viškom kosih crta. Napiši najkraću putanju koja vodi na isto mesto.",
    frames({ s }) {
      const f = [], parts = partsOf(s), out = [];
      f.push({ at: -1, out: [], say: `Putanja ${code(esc(s))}. Kose crte je dele na delove, a znak ∅ označava prazan deo, između dve crte zaredom ili iza poslednje. Svaki deo je jedno uputstvo, počevši od korena.` });
      const told = new Set();
      parts.forEach((p, i) => {
        const key = p === "" ? "e" : p === "." ? "." : p === ".." ? (out.length ? "up" : "root") : /^\.+$/.test(p) ? "dots" : "name";
        if (key === "up") out.pop(); else if (key === "dots" || key === "name") out.push(p);
        const text = {
          e: "Prazan deo: više crta zaredom vredi kao jedna, a poslednja se ne piše.", ".": "Jedna tačka je folder u kom već jesi, pa se ne pomera ništa.",
          up: `Dve tačke vode u folder iznad. Sada smo u ${code(esc("/" + out.join("/")))}.`, root: "Dve tačke, ali smo u korenu. Iznad njega nema ničega, pa se ostaje na mestu. <b>To nije greška</b>, i ne pamti se za kasnije.",
          dots: `${q(p)} izgleda kao uputstvo, ali nije: samo ${code(".")} i ${code("..")} imaju posebno značenje. Ovo je obično ime foldera.`, name: `${q(p)} je ime, pa se ulazi u taj folder.`,
        }[key];
        if (!told.has(key) || key === "up") f.push({ at: i, out: [...out], say: text });
        told.add(key);
      });
      const a = answerOf(s);
      f.push({ at: -1, done: true, out: [...out], answer: a, say: `Najkraći zapis je ${code(esc(a))}. Počinje crtom, ne završava se crtom (osim kad je to ceo koren), i u njemu više nema ni tačaka ni dvostrukih crta.` });
      return f;
    },
    draw: (f, { s }) => [...input(s, (i, t) => (f.done ? "seen" : i === f.at ? "active" : i < f.at ? "seen" : idle(t))), label("lo", 166, f.done ? "najkraći zapis" : "ovde smo"),
      ...(f.out.length ? row(f.out.map((t, i) => ({ key: "o" + i, text: t, state: f.done ? "found" : "idle" })), 178) : [mark.text("root", C, 203, "/", { anchor: "middle", size: 24 })])],
    article: [
      ["Šta se traži", `
        <p>Ulaz je putanja kakvu prima operativni sistem, na primer ${code("/home/ana/../marko//slike/")}. Izlaz je ista ta putanja bez ičega suvišnog: ${code("/home/marko/slike")}.</p>
        <p>Pravila za rezultat:</p>
        <ul><li>počinje tačno jednom kosom crtom;</li>
        <li>između dva foldera stoji tačno jedna;</li>
        <li>ne završava se crtom, osim ako je rezultat sam koren ${code("/")};</li>
        <li>ne sadrži delove ${code(".")} i ${code("..")}.</li></ul>
        <pre>/home/                           ->  /home
/home//foo/                      ->  /home/foo
/home/user/Documents/../Pictures ->  /home/user/Pictures
/../                             ->  /
/.../a/../b/c/../d/./            ->  /.../b/d</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 3.000 znakova.</li>
        <li>Znakovi su slova, cifre, tačka, kosa crta i donja crta.</li>
        <li>Putanja je apsolutna, dakle prvi znak je uvek ${code("/")}.</li></ul>
        <p>Ništa se ne proverava na disku. Ne pita se da li folder postoji, niti da li je neki od njih prečica ka drugom mestu. Posao je isključivo nad tekstom.</p>`],
      ["Gde se greši", `
        <ul><li><b>Tri tačke.</b> ${code("...")} i ${code("..a")} su obična imena. Provera „da li deo počinje tačkom“ ih pogrešno odbaci.</li>
        <li><b>Dve tačke u korenu.</b> ${code("/../a")} je ${code("/a")}. Pokušaj izlaska iznad korena nema posledice ni po delove koji dolaze kasnije.</li>
        <li><b>Prazan rezultat.</b> Kad se sve poništi, odgovor je ${code("/")}, a ne prazan tekst.</li>
        <li><b>Zamena teksta.</b> Pokušaj da se ${code("/./")} i ${code("//")} zamenjuju pomoću ${code("replace")} propušta preklapanja: u ${code("/././a")} dva para dele srednju crtu.</li></ul>`],
      ["Ko koga poništava", `
        <p>Dve tačke poništavaju <b>poslednje ime koje još važi</b>, a to ne mora da bude deo odmah ispred. U ${code("/a/b/../..")} druge dve tačke preskaču i prve dve tačke i već poništeno ${code("b")}, pa skidaju ${code("a")}. Isti odnos imaju zagrade u zadatku <a href="../leetcode_0020_valid_parentheses/index.html">Valid Parentheses</a>: zatvorena zagrada pripada poslednjoj još otvorenoj. Zato i ovde pomaže ${concept("stek", "stek")}.</p>`],
    ],
  };

  // ---------- 1. brisanje parova ----------
  const pairs = {
    id: "parovi", tab: "1. Brisanje parova", name: "Brisanje parova", file: "remove_pairs", title: "Nađi prve dve tačke i obriši ih sa imenom ispred", height: H,
    time: "O(n²)", space: "O(n)",
    lead: "Putanja se pretvori u spisak delova. Zatim se, dok god ima dve tačke, briše prvi takav par: ime i dve tačke iza njega.",
    pro: "Doslovan prevod pravila; kratko", con: "Svako brisanje pomera ceo ostatak spiska, a pretraga kreće iz početka",
    why: [["Prednost", "Ne traži nikakvu posebnu strukturu, samo spisak i brisanje."], ["Mana", "Sa mnogo dve tačke vreme raste sa kvadratom dužine."]],
    frames({ s }) {
      const f = [], all = partsOf(s).map((t, i) => ({ t, i })), FIND = "while let Some(at) = parts.iter()", CUT = "parts.drain(from..=at);";
      let list = all, moved = 0, n = 0;
      f.push({ list, moved, hl: [".split('/')"], say: `Putanja se iseče na kosim crtama. Dobija se ${all.length} ${plural(all.length, "deo", "dela", "delova")}, a neki su prazni.` });
      const junk = list.filter(({ t }) => t === "" || t === ".").length;
      list = list.filter(({ t }) => t !== "" && t !== ".");
      f.push({ list, moved, hl: ['.filter(|&part| !part.is_empty() && part != ".")'], say: junk ? `Prazni delovi i jedna tačka ne menjaju mesto na kom smo, pa odmah ispadaju: ${junk}. Ostaju samo imena i dve tačke.` : "Praznih delova i usamljenih tačaka nema, pa ostaje sve." });
      for (let at; (at = list.findIndex(({ t }) => t === "..")) >= 0;) {
        const from = Math.max(0, at - 1), root = at === 0, after = list.length - at - 1;
        f.push({ list, moved, from, at, hl: [FIND], say: `${n ? "Pretraga opet kreće od početka spiska. P" : "P"}rve dve tačke su na mestu ${at}. ${root ? "Ispred njih nema imena, dakle to je pokušaj izlaska iz korena. Brišu se samo one." : `Pošto su prve, ispred njih sigurno stoji ime, ovde ${q(list[from].t)}. Njih dvoje se poništavaju.`}` });
        list = [...list.slice(0, from), ...list.slice(at + 1)]; moved += after; n++;
        f.push({ list, moved, hl: [CUT], say: after ? `Posle brisanja se sve iza tog mesta pomera ulevo, ovde ${after} ${plural(after, "deo", "dela", "delova")}.${n === 1 ? " Na dugačkoj putanji je to glavni trošak." : ""}` : "Iza njih nije bilo ničega, pa nema ni pomeranja." });
      }
      const a = answerOf(s);
      f.push({ list, moved, done: true, answer: "/" + list.map(({ t }) => t).join("/"), hl: ['format!("/{}", parts.join("/"))'], say: `Dve tačke više ne postoje. Preostala imena se spoje crtama: ${code(esc(a))}.${list.length ? "" : " Spisak je prazan, pa ostaje samo crta korena."}` });
      return f;
    },
    draw: (f, { s }) => [label("lin", 40, "spisak delova"), ...row(f.list.map(({ t, i }, k) => ({ key: "i" + i, text: t === "" ? "∅" : t, state: f.done ? "found" : k === f.at ? "compare" : f.from === k ? "active" : idle(t) })), 110, { slash: false }),
      ...(f.list.length ? [] : [mark.text("none", C, 134, "spisak je prazan", { anchor: "middle", cls: "label", size: 16 })]),
      ...(f.done ? [big(answerOf(s), 235)] : []), line(`pomerenih delova dosad: ${f.moved}`)],
    article: [
      ["Ideja", `
        <p>Kad se putanja skraćuje rukom, traži se ime iza kog odmah stoje dve tačke, i oboje se precrta. Pa opet, dok ima šta. Ovo rešenje radi upravo to.</p>
        <pre>a  b  ..  c  ..  ..  d
a  c  ..  ..  d          obrisano b ..
a  ..  d                 obrisano c ..
d                        obrisano a ..</pre>`],
      ["Zašto baš prve dve tačke", `
        <p>Ispred prvog ${code("..")} u spisku po definiciji nema drugog, pa je deo odmah ispred sigurno ime. Par se zato može obrisati bez ikakve dodatne provere. Da se uzmu bilo koje dve tačke, ispred njih bi moglo da stoji drugo ${code("..")}, a njih dvoje se ne poništavaju.</p>`],
      ["Zašto je tačno", `
        <p>Ući u folder pa odmah izaći isto je što i ne ući. Brisanje takvog para zato ne menja mesto do kog putanja vodi. Svakim brisanjem nestaje bar jedno ${code("..")}, pa petlja mora da se završi. Na kraju su ostala samo imena, a takva putanja više ne može da se skrati.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Dve tačke mogu da budu četvrtina svih delova ili više. Za svake se spisak pretražuje iz početka i pomera ostatak. Putanja od 3.000 znakova može da ima oko 1.200 delova, od toga pola dve tačke, pa je to više stotina hiljada koraka.</p>
        <p><b>Memorija, O(n)</b> za spisak. Sami delovi se ne kopiraju: svaki je ${concept("isecak", "isečak")} početnog teksta.</p>`],
      ["Zamke", `
        <ul><li><b>Početak spiska.</b> ${code("at - 1")} bi za ${code("at = 0")} pao ispod nule. ${concept("saturating-mul", "saturating_sub")} tada ostaje na nuli, pa se briše samo jedan deo umesto dva. Tako je i slučaj korena rešen bez posebnog uslova.</li>
        <li><b>Raspon uključuje oba kraja.</b> ${code("from..=at")} obuhvata i same dve tačke.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("drain", "drain")} vadi raspon iz vektora i zatvara prazninu. Ovde vrednosti nikome ne trebaju, pa se povratna vrednost odmah odbacuje.</li>
        <li>${concept("while-let", "while let")} spaja pretragu i uslov petlje: radi se dok ${code("position")} nešto nalazi.</li>
        <li>${concept("join-i-concat", "join")} nad praznim spiskom daje prazan tekst, pa ${code('format!("/{}")')} sam napravi koren.</li></ul>`],
    ],
  };

  // ---------- 2. stek ----------
  const STACK = 24, PITCH = 30;
  const stack = {
    id: "stek", tab: "2. Stek", name: "Stek imena", file: "stack", title: "Ime na vrh, dve tačke skidaju vrh", height: 440,
    time: "O(n)", space: "O(n)",
    lead: "Delovi se čitaju redom. Ime se dodaje na stek, a dve tačke skidaju poslednje. Na kraju je na steku tačno put od korena do cilja.",
    pro: "Najkraće i najčitljivije; svaki deo se obradi jednom", con: "Zauzima memoriju za stek, pa za spojen tekst, pa za rezultat",
    why: [["Prednost", "Cela logika su četiri grane jednog match-a."], ["Mana", "Isti tekst se prepisuje dvaput: u join i u format!."]],
    frames({ s }) {
      const f = [], parts = partsOf(s), st = [];
      const told = new Set(), once = (k, t) => (told.has(k) ? "" : (told.add(k), t));
      f.push({ at: -1, st: [], hl: ["let mut folders = Vec::new();"], say: "Stek je prazan, što znači da smo u korenu. Na njemu će stalno stajati folderi od korena do trenutnog mesta." });
      parts.forEach((p, i) => {
        if (p === "" || p === ".") return f.push({ at: i, st: [...st], hl: ['"" | "." => {}'], say: p === "" ? `Prazan deo. ${once("e", "Nastao je od dve crte zaredom ili od crte na kraju. ")}Stek se ne menja.` : `Tačka. ${once(".", "To je folder u kom smo. ")}Stek se ne menja.` });
        if (p === "..") {
          const gone = st.pop();
          return f.push({ at: i, st: [...st], gone: gone?.t, hl: ["folders.pop();"], say: gone ? `Dve tačke skidaju vrh: odlazi ${q(gone.t)}.${once("up", " To je uvek poslednje ime koje još važi, ma koliko delova bilo između.")}` : "Dve tačke, a stek je prazan. <code>pop</code> tada vrati <code>None</code> i ništa se ne desi. Baš to pravilo traži za koren." });
        }
        st.push({ t: p, i });
        f.push({ at: i, st: [...st], fresh: true, hl: ["name => folders.push(name),"], say: `${q(p)} je ime, pa ide na vrh.${/^\.+$/.test(p) ? " Tri i više tačaka nisu posebna oznaka, i prve tri grane ih zato ne hvataju." : ""}` });
      });
      const a = answerOf(s);
      f.push({ at: -1, st: [...st], done: true, answer: "/" + st.map(({ t }) => t).join("/"), hl: ['format!("/{}", folders.join("/"))'], say: `Od dna ka vrhu piše ${code(esc(a))}.${st.length ? " Između imena ide po jedna crta, a ispred svega crta korena." : " Stek je prazan, pa ostaje samo crta korena."}` });
      return f;
    },
    draw(f, { s }) {
      const x = C - 80, y = (i) => 372 - (i + 1) * PITCH;
      return [...input(s, (i, t) => (f.done ? "seen" : i === f.at ? "active" : i < f.at ? "seen" : idle(t)), 40),
        mark.cell("root", x, 372, 160, STACK + 2, "/", { size: 15, state: "seen" }), mark.text("lr", x - 12, 390, "koren", { anchor: "end", cls: "label", size: 14 }),
        ...f.st.map(({ t, i }, k) => mark.cell("s" + i, x, y(k), 160, STACK + 2, t, { size: 15, state: f.done ? "found" : f.fresh && k === f.st.length - 1 ? "active" : "idle" })),
        ...(f.gone != null ? [mark.text("gone", x + 176, y(f.st.length) + 18, `skinuto: ${f.gone}`, { cls: "label", size: 14 })] : []),
        ...(f.done ? [mark.text("ans", C, 424, answerOf(s), { anchor: "middle", size: 18 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Trenutno mesto je spisak foldera od korena dovde. Ulazak u folder dodaje jedno ime na kraj, a izlazak skida ono koje je poslednje dodato. Spisak kom se dodaje i skida samo sa jednog kraja zove se ${concept("stek", "stek")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog obrađenog dela važi ista tvrdnja: <b>stek sadrži folder u kom smo, zapisan najkraće moguće</b>. Na početku je prazan, i to je koren. Svaka od četiri grane tu tvrdnju održava. Kad se delovi potroše, stek je odgovor.</p>
        <p>Dve tačke se time nikad i ne upisuju, pa kasnije nema ni čega da se briše.</p>`],
      ["Koren", `
        <p>Na praznom steku ${code("pop")} vraća ${code("None")}. U mnogim jezicima bi to bila greška, pa bi trebala provera „ako nije prazan“. U Rustu se povratna vrednost prosto ne pogleda, i ispada tačno ono što zadatak traži.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki znak se pročita jednom pri deljenju. Svako ime najviše jednom uđe na stek i najviše jednom siđe. Na kraju se preostala imena prepišu.</p>
        <p><b>Memorija, O(n).</b> Najdublja putanja od 3.000 znakova, ${code("/a/a/a...")}, ima 1.500 foldera. Za svaki se na stack-u čuva adresa i dužina, 16 bajtova, dakle ukupno oko 24 KB za tekst od 3 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled grana.</b> Grana ${code("name")} prihvata sve, pa mora da bude poslednja. Prevodilac bi za obrnut redosled upozorio da se do ostalih grana nikad ne dolazi.</li>
        <li><b>Provera celog dela, a ne prvog znaka.</b> ${code("..")} u ${concept("match", "match")}-u važi samo za tačno dva znaka, pa ${code("...")} prođe kao ime.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split", "split('/')")} ne pravi nove tekstove. Stek sadrži isečke ulaza, i zato ulaz mora da živi bar koliko i stek.</li>
        <li>${code('"" | "." => {}')} hvata dva slučaja jednom granom, a ${code("{}")} znači „ne radi ništa“.</li>
        <li>Vitičaste zagrade oko ${code("folders.pop();")} odbacuju vrednost koju ${code("pop")} vraća. Bez njih grane ne bi bile istog tipa.</li>
        <li>${concept("join-i-concat", "join")} pravi jedan nov tekst, a ${concept("format", "format!")} drugi, samo da bi dodao početnu crtu.</li></ul>`],
    ],
  };

  // ---------- 3. zdesna nalevo ----------
  const back = {
    id: "od_kraja", tab: "3. Od kraja", name: "Zdesna nalevo", file: "from_end", title: "Broj duguje koliko imena treba preskočiti", height: H,
    time: "O(n)", space: "O(n)",
    lead: "Kad se čita od kraja, dve tačke stižu pre imena koje poništavaju. Dovoljno je zapamtiti koliko ih je, pa preskočiti toliko narednih imena.",
    pro: "Odluka o imenu je konačna čim se pročita; ništa se ne skida", con: "Imena ispadnu obrnutim redom, pa opet treba spisak",
    why: [["Prednost", "Umesto steka za poništavanje dovoljan je jedan broj."], ["Mana", "Rezultat se ipak mora okrenuti, pa memorije nije manje."]],
    frames({ s }) {
      const f = [], parts = partsOf(s), kept = [];
      let skip = 0, first = true;
      f.push({ at: parts.length, skip, kept: [], hl: ["let mut skip = 0;", "let mut kept = Vec::new();"], say: "Čita se od kraja. <code>skip</code> kaže koliko imena koja tek dolaze treba preskočiti." });
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i], snap = (hl, say, o = {}) => f.push({ at: i, skip, kept: [...kept], hl: [hl], say, ...o });
        if (p === "" || p === ".") snap('"" | "." => {}', `${p === "" ? "Prazan deo" : "Tačka"} ne znači ništa ni u ovom smeru.`);
        else if (p === "..") { skip++; snap('".." => skip += 1,', `Dve tačke. ${first ? "Ime koje poništavaju stoji levo, dakle još nije pročitano. Zato se dug samo zabeleži: " : "Dug raste: "}<code>skip</code> je ${skip}.`); first = false; }
        else if (skip) { skip--; snap("_ if skip > 0 => skip -= 1,", `${q(p)} je prvo ime levo od dve tačke koje još nisu našle svoje, pa se preskače. <code>skip</code> pada na ${skip}.`, { gone: true }); }
        else { kept.unshift({ t: p, i }); snap("name => kept.push(name),", `${q(p)} ostaje. Dug je nula, dakle ništa desno ga ne poništava. ${kept.length === 1 ? "Ova odluka je konačna, za razliku od steka, gde ime može kasnije da siđe." : "Dolazi ispred već zapamćenih."}`); }
      }
      f.push({ at: -1, skip, kept: [...kept], done: true, answer: "/" + kept.map(({ t }) => t).join("/"), hl: kept.length ? ["for name in kept.iter().rev() {"] : ["if out.is_empty() {"], say: `${skip ? `Ostao je dug ${skip}. To su pokušaji izlaska iz korena, i prosto se zanemare. ` : ""}${kept.length ? `Zapamćena imena se ispišu obrnutim redom: ${code(esc(answerOf(s)))}.` : "Nijedno ime nije ostalo, pa je odgovor koren, <code>/</code>."}` });
      return f;
    },
    draw: (f, { s }) => [...input(s, (i, t) => (f.done ? "seen" : i === f.at ? (f.gone ? "compare" : "active") : i > f.at ? "seen" : idle(t))),
      mark.text("ls", C - 14, 150, "skip", { anchor: "end", size: 17 }), mark.cell("skip", C, 126, 40, 36, f.skip, { state: f.skip ? "compare" : "idle" }),
      label("lk", 204, f.done ? "rezultat" : "ostaju (novo ime dolazi sleva)"), ...(f.kept.length ? row(f.kept.map(({ t, i }, k) => ({ key: "k" + i, text: t, state: f.done ? "found" : k === 0 && f.at === i ? "active" : "idle" })), 218) : [mark.text("none", C, 242, f.done ? "/" : "još nijedno", { anchor: "middle", cls: f.done ? "" : "label", size: f.done ? 22 : 15 })])],
    article: [
      ["Ideja", `
        <p>U smeru sleva nadesno ime se prvo prihvati, pa se možda kasnije povuče. U obrnutom smeru se najpre saznaju sva poništavanja, pa se o imenu odlučuje samo jednom.</p>
        <p>Pošto se dve tačke odnose na najbliže ime levo koje još nije poništeno, dovoljno je pamtiti <b>koliko</b> ih čeka, a ne koje su.</p>`],
      ["Zašto je dovoljan jedan broj", `
        <p>Sva poništavanja su jednaka: svako skida tačno jedno ime. Zato nije važno koje dve tačke su skinule koje ime, nego samo da li na ime čeka bar jedno. To je isti razlog zbog kog se kod zagrada samo jedne vrste stek može zameniti brojačem.</p>`],
      ["Zašto je tačno", `
        <p>Uzmimo ${code("a b .. ..")}. Sleva: ${code("b")} uđe, ${code("..")} ga skine, drugo ${code("..")} skine ${code("a")}. Zdesna: dug poraste na dva, ${code("b")} ga smanji na jedan, ${code("a")} na nulu. Uparivanje je drugačije, ali ostaju ista imena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki deo se pogleda jednom, a preostala imena se još jednom prepišu.</p>
        <p><b>Memorija, O(n).</b> Spisak zapamćenih imena. Mogao bi i da se izbegne, pisanjem rezultata od kraja ka početku, ali ${code("String")} ume da raste samo na desnu stranu.</p>`],
      ["Zamke", `
        <ul><li><b>Višak duga na kraju.</b> ${code("/../a")} ostavi ${code("skip = 1")}. Taj dug ne sme da utiče ni na šta, jer levo od početka nema imena.</li>
        <li><b>Redosled.</b> Bez ${code("rev()")} bi ${code("/a/b")} postalo ${code("/b/a")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split", "rsplit")} daje iste delove kao ${code("split")}, samo od poslednjeg.</li>
        <li>${code("_ if skip > 0")} je ${concept("match-sa-uslovom", "grana sa uslovom")}. Kad uslov ne važi, proba se sledeća grana.</li>
        <li>${concept("with-capacity", "with_capacity")} traži mesto za ceo ulaz. Rezultat nikad nije duži, pa ${code("push_str")} ne mora da seli tekst.</li></ul>`],
    ],
  };

  // ---------- 4. u mestu ----------
  const place = {
    id: "u_mestu", tab: "4. U mestu", name: "Stek u samom tekstu", file: "in_place", best: true, technique: ["In-place modification", "Read and write pointers"], title: "Rezultat se piše preko početka ulaza", height: H, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Skraćena putanja je i sama stek: ime se dopiše na kraj, a dve tačke odseku sve od poslednje crte. Nikad nije duža od pročitanog dela, pa staje u isti tekst.",
    pro: "Bez ijedne nove memorije i bez prepisivanja na kraju", con: "Radi sa brojevima mesta, pa traži više pažnje od steka",
    why: [["Zašto je izabrano", "Ista složenost kao stek, a ne zauzima ništa, i u merenju je osetno najbrže."], ["Kada ne", "Kad tekst nije u tvom vlasništvu. Tada je stek jednostavniji."]],
    frames({ s }) {
      const f = [], t = [...s];
      let write = 0, read = 0, named = false, upped = false;
      const snap = (hl, say, o = {}) => f.push({ t: [...t], write, read, hl, say, ...o });
      snap(["let mut write = 0;", "let mut read = 0;"], "Ulaz se gleda kao niz bajtova. Levo od <code>write</code> je gotov rezultat, sada prazan, a od <code>read</code> nadesno je ono što još nije pročitano.");
      while (read < s.length) {
        let end = t.indexOf("/", read); if (end < 0) end = s.length;
        const p = t.slice(read, end).join(""), at = { a: read, b: end };
        if (p === "" || p === ".") { const w = read; read = end + 1; snap(['b"" | b"." => {}'], p === "" ? `${w ? "Dve crte zaredom: između njih" : "Ispred prve crte"} nema ničega, pa se samo ide dalje.` : "Tačka, ništa se ne piše.", at); }
        else if (p === "..") {
          const last = t.slice(0, write).lastIndexOf("/"), gone = t.slice(Math.max(0, last), write).join(""); write = Math.max(0, last); read = end + 1;
          snap(["let last = text[..write].iter().rposition(|&c| c == b'/');", "write = last.unwrap_or(0);"], gone ? `Dve tačke: od <code>write</code> se unazad traži crta, i rezultat se tu odseče. Otpada ${code(esc(gone))}.${upped ? "" : " Znakovi ostaju gde jesu, ali više ne pripadaju rezultatu, i biće prepisani."}` : "Dve tačke, a rezultat je prazan. Crte nema, pa <code>write</code> ostaje 0: iz korena se ne izlazi.", at);
          if (gone) upped = true;
        } else {
          const moved = write + 1 !== read; t[write] = "/";
          for (let k = read; k < end; k++) t[write + 1 + k - read] = t[k];
          const was = write; write += 1 + end - read; read = end + 1;
          snap(["text.copy_within(read..end, write + 1);", "write += 1 + end - read;"], `Ime ${q(p)} se upisuje iza crte, od mesta ${was}. ${moved ? `${named ? "" : "Ranije je nešto izbačeno, pa se ime pomera ulevo. "}Upis nikad ne stiže dalje od pročitanog.` : "Zasad ništa nije izbačeno, pa se prepisuje samo preko sebe."}`, { ...at, from: was });
          if (moved) named = true;
        }
      }
      const a = write ? t.slice(0, write).join("") : "/";
      snap(write ? ["text.truncate(write);"] : ['return "/".to_string();'], write ? `Sve je pročitano. Tekst se odseče na ${write} ${plural(write, "znak", "znaka", "znakova")}, i rezultat je ${code(esc(a))}. Ni jedan nov bajt nije zauzet.` : "Sve je poništeno, pa je rezultat prazan. Koren se piše kao jedna crta, i to je jedini slučaj kad se pravi nov tekst.", { done: true, answer: a });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, P = Math.min(32, (W - 40) / n), w = P - 2, x = (i) => C - (n * P) / 2 + i * P, Y = 130, out = [];
      [...f.t].forEach((c, i) => out.push(mark.cell("c" + i, x(i), Y, w, 40, c, { size: P < 24 ? 14 : 18, state: i < f.write ? (f.done ? "found" : f.from != null && i >= f.from ? "active" : "seen") : f.done ? "dim" : i >= f.a && i < f.b ? "compare" : i < f.read ? "dim" : "idle" })));
      out.push(mark.pointer("w", x(f.write) + w / 2 > W - 24 ? W - 24 : x(f.write) + w / 2, Y + 50, "write", { state: "active" }));
      if (!f.done) out.push(mark.pointer("r", Math.min(W - 24, x(f.read) + w / 2), Y - 10, "read", { state: "compare", down: true }));
      out.push(label("lin", 40, `ulaz: ${s}`), mark.text("big", C, 268, f.write ? f.t.slice(0, f.write).join("") : "/", { anchor: "middle", size: 20 }), line(f.done ? "rezultat" : "rezultat dosad; bleda polja su potrošena", 296));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Stek imena na kraju ionako postane tekst sa crtama. Zašto ga onda ne čuvati odmah tako? Ime na vrhu steka je deo od poslednje crte do kraja, pa je skidanje vrha samo skraćivanje teksta do te crte.</p>
        <pre>/a/b/c        dodaj ime:    /a/b/c/d
/a/b/c        dve tačke:    /a/b</pre>
        <p>Poseban spisak, spajanje i početna crta time nestaju.</p>`],
      ["Zašto rezultat staje u ulaz", `
        <p>Svaki deo ulaza sa svojom crtom zauzima 1 + dužina mesta, a rezultatu doda najviše toliko. Zato je ${code("write")} uvek najviše ${code("read - 1")}, dok se ne pročita poslednji deo. Upis nikad ne pređe preko slova koja još nisu pročitana, i oba mogu da dele isti tekst.</p>
        <p>To je ista tehnika kao u zadatku <a href="../leetcode_0026_remove_duplicates/index.html">Remove Duplicates</a>: ${concept("citanje-i-pisanje", "čitanje i pisanje")} dvama pokazivačima. Razlika je što ${code("write")} ovde ume i da se vrati.</p>`],
      ["Zašto vraćanje unazad nije skupo", `
        <p>Za dve tačke se crta traži unazad, i to izgleda kao petlja u petlji. Ipak, svaki bajt preko kog se pređe tim putem odmah ispada iz rezultata i više se ne čita. Bajt može da bude upisan samo jednom po pročitanom znaku, pa je svih vraćanja zajedno najviše n koraka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Traženje crte unapred, prepisivanje i traženje unazad, svako zajedno najviše n bajtova. Na kraju ${concept("from-utf8", "from_utf8")} još jednom prođe kroz rezultat.</p>
        <p><b>Dodatna memorija, O(1).</b> Funkcija dobija ${code("String")} u vlasništvo, pa sme da ga prepravi i vrati. Za ostala rešenja se zauzimaju bar spisak i nov tekst.</p>`],
      ["Zamke", `
        <ul><li><b>Crta ide ispred imena</b>, a ne iza. Tako rezultat nikad nema crtu na kraju, a prazan rezultat prirodno znači koren.</li>
        <li><b>Preklapanje pri prepisivanju.</b> Izvor i odredište mogu da se preklope, na primer kad se dugačko ime pomeri za dva mesta. Obično kopiranje delova to ne dozvoljava.</li>
        <li><b>Koren.</b> Prazan rezultat mora da se pretvori u ${code("/")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("into_bytes")} pretvara ${code("String")} u ${code("Vec&lt;u8&gt;")} bez kopiranja, a ${code("String::from_utf8")} vraća nazad, uz proveru da su bajtovi ispravan tekst.</li>
        <li>${concept("copy-within", "copy_within")} pomera deo isečka unutar njega samog. Dozvoljeno je i da se delovi preklope.</li>
        <li>Obrasci ${code('b"."')} porede isečak bajtova sa stalnim tekstom, pa ${concept("match", "match")} izgleda isto kao kod steka.</li>
        <li>${concept("rposition", "rposition")} traži od kraja, a vraća mesto brojano od početka.</li>
        <li>Crta ima kod ispod 128, a takav bajt se u UTF-8 nikad ne javlja unutar drugog znaka. Zato bi kod radio i za imena sa č i ć.</li></ul>`],
    ],
  };

  LC.start({
    number: 71, title: "Simplify Path", difficulty: "Srednje", url: "https://leetcode.com/problems/simplify-path/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Sređivanje putanje",
      summary: "Najkraći zapis apsolutne putanje fajla, bez tačaka i viška kosih crta.",
      topics: ["Strings"],
      techniques: ["Read and write pointers", "Brute force", "In-place modification"],
      structures: ["Stack", "String", "Vec"],
      rust: ["copy_within", "join and concat", "match", "match guards", "push and pop", "rev", "rposition", "split", "String::from_utf8", "Vec::drain", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "path", label: "path", size: 34 }],
      presets: [
        { label: "Sve zamke", values: { path: "/../a/...//b/../c/" } },
        { label: "LeetCode 1", values: { path: "/home/" } },
        { label: "LeetCode 2", values: { path: "/home//foo/" } },
        { label: "LeetCode 3", values: { path: "/home/user/Documents/../Pictures" } },
        { label: "LeetCode 4", values: { path: "/../" } },
        { label: "LeetCode 5", values: { path: "/.../a/../b/c/../d/./" } },
        { label: "Nazad do korena", values: { path: "/a/b/../../.." } },
        { label: "Samo koren", values: { path: "/" } },
      ],
      parse(v) {
        const s = v.path.trim().replace(/^"|"$/g, "");
        if (!s.startsWith("/")) throw new Error("path: apsolutna putanja počinje kosom crtom.");
        if (!/^[\w./]+$/.test(s)) throw new Error("path: dozvoljeni su slova, cifre, tačka, kosa i donja crta.");
        if (s.length > MAX) throw new Error(`path: za prikaz treba najviše ${MAX} znakova.`);
        if (partsOf(s).length > 12) throw new Error("path: za prikaz treba najviše 12 delova.");
        if (partsOf(s).filter((p) => p && !/^\.{1,2}$/.test(p)).length > 8) throw new Error("path: za prikaz treba najviše 8 imena.");
        return { s };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), pool = ["", ".", "..", "..", "..", "a", "bc", "...", ".x", "d_1", "Z"];
        let s = "";
        for (let i = 0, n = 1 + r(8); i < n; i++) s += "/" + pool[r(pool.length)];
        return { s };
      },
      valid: ({ s }, a) => a === answerOf(s),
    },
    scenes: [task, pairs, stack, back, place],
    compare: {
      nLabel: "dužina putanje",
      layouts: [["mixed", "imena, tačke i dve tačke"], ["names", "samo imena"], ["up", "duboko, pa nazad"]],
      benchNote: "Svaki poziv dobija drugu putanju. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u novom procesu, jer rešenja zauzimaju različito mnogo memorije. Zadatak dozvoljava do 3.000 znakova, pa je 10.000 tu samo da pokaže rast.",
      verdictTitle: "Izabrano: stek u samom tekstu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("mixed", 3000), b = at("mixed", 30), u = at("up", 3000), lost = [];
        for (const l of ["mixed", "names", "up"]) for (const r of bench[l]) for (const k of ["stack", "from_end", "remove_pairs"]) if (r[k] < r.in_place) lost.push(r.n);
        return `<p>Tri rešenja su linearna, pa odlučuje koliko memorije zauzmu i koliko puta prepišu isti tekst. Ovo ne zauzima ništa i prepisuje najviše jednom. Za putanju od 3.000 znakova traje ${us(a.in_place)} µs.</p>
        <ul><li><b>Zašto ne stek:</b> ista ideja i mnogo lepši kod, ali traje ${us(a.stack)} µs, dakle ${x(a.stack / a.in_place)} puta duže. Na kratkoj putanji od 30 znakova je razlika još veća, ${x(b.stack / b.in_place)} puta, jer tu zauzimanje memorije košta više od samog čitanja. Ako ti brzina nije bitna, slobodno izaberi stek.</li>
        <li><b>Zašto ne od kraja:</b> ${x(a.from_end / a.in_place)} puta sporije. Brojač zamenjuje skidanje sa steka, ali spisak imena ipak ostaje.</li>
        <li><b>Zašto ne brisanje parova:</b> kvadratno je. Kad se duboko uđe pa vrati, za 3.000 znakova traje ${us(u.remove_pairs)} µs prema ${us(u.in_place)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `u ovom merenju za n = ${[...new Set(lost)].join(", ")}.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Ista zamisao, tri mesta za čuvanje", `
          <p>Sva brza rešenja prate isto: koja imena još važe. Razlikuju se po tome gde to piše.</p>
          <ul><li><b>Stek</b> ih drži u zasebnom vektoru, kao parove adresa i dužina.</li>
          <li><b>Od kraja</b> drži samo konačna imena, a poništavanja svodi na jedan broj.</li>
          <li><b>U mestu</b> ih drži kao tekst, u delu ulaza koji je već potrošen.</li></ul>`],
        ["Koliko se puta tekst prepiše", `
          <p>Kod steka se svako ime koje ostane prepiše dvaput: jednom u ${code("join")}, pa još jednom u ${code("format!")}, gde dobije crtu na početku. Uz to ide nekoliko zauzimanja memorije dok stek raste. Kod izmene u mestu se ime pomeri najviše jednom.</p>
          <p>Zauzimanje memorije ima približno stalnu cenu, pa se na kratkim putanjama oseti najviše. A putanje u stvarnom životu su kratke.</p>`],
        ["Kad izmena u mestu nije moguća", `
          <p>Potpis sa ${code("String")} daje vlasništvo, i to se ovde koristi. Da funkcija prima ${code("&str")}, morala bi prvo da napravi kopiju. I tada bi ista ideja vredela: rezultat kao ${code("String")} koji raste na kraju, a skraćuje se sa ${code("truncate")}. To je jedno zauzimanje memorije umesto nekoliko.</p>`],
        ["U stvarnom programu", `
          <p>Za prave fajlove postoji ${code("std::path::Path")}. Njegova metoda ${code("components()")} sama preskače dvostruke crte i tačke, ali dve tačke namerno ostavlja. Razlog je da folder može da bude prečica: ako ${code("/a/b")} vodi u ${code("/x/y")}, onda je ${code("/a/b/..")} zapravo ${code("/x")}, a ne ${code("/a")}. Tačan odgovor tada zna samo disk, i daje ga ${code("std::fs::canonicalize")}.</p>
          <p>Ovaj zadatak prečice ne poznaje, pa je skraćivanje samog teksta ispravno.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dvosmerni red umesto steka.</b> Skida i dodaje samo na jednom kraju, pa je to isti stek sa drugim imenom.</li>
          <li><b>Rekurzija.</b> Stack poziva zamenjuje vektor, uz opasnost da ga 1.500 nivoa previše napuni.</li>
          <li><b>Nov ${code("String")} koji se skraćuje.</b> Varijanta izabranog rešenja, sa jednim zauzimanjem memorije više. Uzmi je kad ulaz ne smeš da menjaš.</li>
          <li><b>Zamena pomoću regularnih izraza.</b> Spora je, traži više prolaza, a LeetCode za Rust nudi samo mali broj spoljnih biblioteka.</li></ul>`],
      ],
    },
  });
})();
