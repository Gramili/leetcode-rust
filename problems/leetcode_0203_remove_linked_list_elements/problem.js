// Remove Linked List Elements: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redni brojevi čvorova koji ostaju. */
  const stay = (v, val) => range(0, v.length).filter((i) => v[i] !== val);

  // ---------- zajedničko crtanje ----------
  // Čvor ima dva dela: vrednost i usko polje next. I promenljiva (head, slot...) je takvo polje, samo bez vrednosti.
  // Zato se na slici vidi da je „mesto“ isto i na početku liste i usred nje.
  const VW = 42, PW = 14, H = 40, BOX = 50, LEFT = 14;
  const X = (c) => 90 + c * 82;
  const portX = (c) => (c < 0 ? LEFT + BOX / 2 : X(c) + VW + PW / 2);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, LEFT, y, t, { cls: "label", size: 14 });
  const node = (key, n, c, y, value, state = "idle", port = state) => [mark.cell(key + n, X(c), y, VW, H, value, { size: 18, state }), mark.cell(key + "p" + n, X(c) + VW, y, PW, H, "", { state: port })];
  const wire = (key, c, y, toX, toY = y, state) => mark.link("w" + key, portX(c), y + H / 2, toX - 4, toY + H / 2, { arrow: true, state });
  const none = (key, c, y) => mark.cell("none" + key, X(c), y + 6, 46, H - 12, "None", { size: 13, state: "ghost" });
  /**
   * Promenljiva i lista koja iz nje kreće. `ids` su redni brojevi čvorova, `cols` njihove kolone, `end` kolona kraja.
   * `look(i)` i `port(i)` daju stanje vrednosti i polja next; port(-1) je sama promenljiva. `guard` crta čuvara umesto promenljive.
   */
  function list(name, title, y, v, ids, { cols = ids, end = v.length, look = () => "idle", port = () => undefined, key = "a", guard = false } = {}) {
    const m = [label(name, y - 8, title)], spots = [...cols.map(X), X(end)];
    if (guard) m.push(mark.cell("g", LEFT, y, BOX - PW, H, "0", { size: 18, state: "dim" }), mark.cell("gp", LEFT + BOX - PW, y, PW, H, "", { state: port(-1) }));
    else m.push(mark.cell("v" + name, LEFT, y, BOX, H, "", { state: port(-1) }));
    m.push(mark.link("w" + name, guard ? LEFT + BOX - PW / 2 : portX(-1), y + H / 2, spots[0] - 4, y + H / 2, { arrow: true }));
    ids.forEach((n, j) => m.push(...node(key, n, cols[j], y, v[n], look(n), port(n) ?? look(n)), wire(key + n, cols[j], y, spots[j + 1])));
    m.push(none(name, end, y));
    return m;
  }
  const freed = (y, v, ids) => (ids.length ? [label("free", y + 25, "višak"), ...ids.flatMap((i) => node("a", i, i, y, v[i], "dim"))] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 270, fromLeft: true,
    lead: `Data je povezana lista i broj ${code("val")}. Izbaci svaki čvor koji nosi tu vrednost i vrati početak onoga što ostane.`,
    frames({ v, val }) {
      const f = [], out = stay(v, val), kept = out.map((i) => v[i]), extra = v.length - out.length;
      f.push({ t: `val = ${val}`, say: v.length ? `Lista je ${arrows(v)}, a izbacuje se ${val}. Uz svaku vrednost je usko polje: to je ${code("next")}, mesto iz kog kreće strelica. Takvo mesto je i promenljiva ${code("head")}.` : `Lista je prazna, pa je u promenljivoj ${code("head")} odmah ${code("None")}.` });
      f.push({ t: `viškova: ${extra}`, mark: true, say: extra ? `Višak ${plural(extra, "je istaknut", "su istaknuta", "je istaknut")}: ${extra} od ${v.length}. Čvorovi ne moraju da budu uređeni, pa višak može da bude bilo gde${v[0] === val ? ", i na samom početku" : ""}.` : "Nijedan čvor nema tu vrednost. Lista treba da ostane ista, ali to se zna tek kad se pregleda cela." });
      const entering = [-1, ...out].filter((i) => i + 1 < v.length && v[i + 1] === val);
      f.push({ t: `promenjenih strelica: ${entering.length}`, skip: true, entering, say: extra ? `Ključno zapažanje: čvor se ne briše tako što se menja on, nego strelica koja <b>ulazi</b> u njega. ${entering.length < extra ? `Za ${extra} ${plural(extra, "višak", "viška", "viškova")} na kraju ${plural(entering.length, "je drugačija samo jedna strelica", `su drugačije samo ${entering.length} strelice`, `je drugačije samo ${entering.length} strelica`)}, jer se uzastopni preskoče zajedno.` : "Sve ostale strelice su iste kao pre."}${entering.includes(-1) ? ` Jedna od njih kreće iz ${code("head")}.` : ""}` : "Kad viškova nema, nijedna strelica se ne menja." });
      // Naivan hod: posle brisanja se odmah pređe na sledeći čvor, bez provere.
      const naive = []; for (let i = 0; i < v.length; i++) { if (v[i] === val) i++; if (i < v.length) naive.push(i); }
      const wrong = naive.filter((i) => v[i] === val);
      f.push({ t: "zamka: korak napred posle svakog brisanja", naive, say: wrong.length ? `Zamka: ko posle svakog brisanja odmah krene dalje, preskoči proveru čvora koji je upravo došao na to mesto. Ovde bi tako ostalo ${arrows(naive.map((i) => v[i]))}, sa ${wrong.length} ${plural(wrong.length, "viškom", "viška", "viškova")}.` : "Zamka: ko posle svakog brisanja odmah krene dalje, ne proveri čvor koji je upravo došao na to mesto. U ovoj listi nema dva viška zaredom, pa se greška ne vidi. Zato i prođe slabije testove." });
      f.push({ t: "rezultat", done: true, answer: kept, say: `Ostaje ${arrows(kept)}${kept.length ? ", istim redom kao u ulazu" : extra ? `. Svi čvorovi su bili višak, pa se vraća ${code("None")}` : ""}.` });
      return f;
    },
    draw(f, { v, val }) {
      const all = range(0, v.length), out = stay(v, val), bad = (i) => v[i] === val;
      const m = [counter(f.t)];
      if (f.naive) return [...m, ...list("head", "head", 80, v, f.naive, { look: (i) => (bad(i) ? "compare" : "idle") }), ...freed(190, v, all.filter((i) => !f.naive.includes(i)))];
      if (f.done) return [...m, ...list("head", "head", 80, v, out, { cols: range(0, out.length), end: out.length, look: () => "found" })];
      if (f.skip) return [...m, ...list("head", "head", 80, v, out, { port: (i) => (f.entering.includes(i) ? "active" : "idle") }), ...freed(190, v, all.filter(bad))];
      return [...m, ...list("head", "head", 80, v, all, { look: (i) => (f.mark && bad(i) ? "compare" : "idle") })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Iz lanca treba izvaditi određene karike, a ostatak mora i dalje da bude jedan lanac, istim redom. Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 6 → 3 → 4 → 5 → 6,  val = 6   ->  1 → 2 → 3 → 4 → 5
prazna lista,               val = 1   ->  prazna lista
7 → 7 → 7 → 7,              val = 7   ->  prazna lista</pre>`],
      ["Čija se strelica menja", `
        <p>Povezana lista nema brojeve mesta. Da je neki čvor u listi znači samo jedno: neka strelica pokazuje na njega. Zato se izbacuje tako što se ta strelica preusmeri na ono što je iza.</p>
        <p>Problem je što se strelica nalazi u <b>prethodnom</b> čvoru. Kad se stoji na višku, prethodnik je već prošao, a lista se unazad ne čita. Rešenja se razlikuju upravo po tome kako do te strelice dolaze.</p>`],
      ["Prvi čvor nema prethodnika", `
        <p>Strelica koja ulazi u prvi čvor nije ni u jednom čvoru, nego u promenljivoj ${code("head")}. Na slici je ona nacrtana isto kao polje ${code("next")}, jer su u Rustu to zaista dve promenljive istog tipa, ${code("Option&lt;Box&lt;ListNode&gt;&gt;")}. Ko to iskoristi, nema posebnog slučaja za početak liste.</p>`],
      ["Zamke", `
        <ul><li><b>Uzastopni viškovi.</b> Na mesto izbačenog čvora dođe sledeći, a i on može da bude višak. Provera mora da se ponovi na istom mestu.</li>
        <li><b>Višak na početku.</b> Menja se sam početak liste, pa se ne sme vratiti stara glava.</li>
        <li><b>Sve je višak.</b> Rezultat je prazna lista, a ne lista sa jednim čvorom.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.000.</li>
        <li>Vrednosti u listi su od 1 do 50, a ${code("val")} od 0 do 50. Nula se dakle može tražiti, ali je u listi nikad nema.</li></ul>`],
    ],
  };

  // ---------- 1. sakupi ----------
  const rebuild = {
    id: "sakupi", tab: "1. Sakupi i napravi", name: "Sakupi i napravi", file: "rebuild", technique: ["Auxiliary array"], title: "Prepiši ono što ostaje, pa napravi novu listu", height: 330, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Brisanje iz niza je lako: samo se višak ne prepiše. Zato se vrednosti koje ostaju sakupe u niz, i od njega se napravi potpuno nova lista.",
    pro: "Ulazna lista se samo čita, pa nema kako da se pokvari", con: "Pravi nov čvor za svaki koji ostaje, a stare sve oslobađa",
    why: [["Prednost", "Jedino koje radi i kad je lista samo pozajmljena za čitanje."], ["Mana", "Zauzima i oslobađa memoriju za čvorove koji već postoje."]],
    frames({ v, val }) {
      const f = [], ids = stay(v, val), kept = ids.map((i) => v[i]);
      f.push({ read: 0, hl: ["let mut kept = Vec::new();"], say: `U niz ${code("kept")} će ući samo ono što ostaje. Lista se za to vreme ne menja.` });
      v.forEach((x, i) => f.push({ read: i + 1, at: i, hl: x === val ? ["if node.val != val {"] : ["kept.push(node.val);"], say: x === val ? `${x} je višak. ${i && v[i - 1] === val ? "Ništa se ne upisuje." : v.indexOf(x) !== i ? "I on se samo preskoči." : "Ne upisuje se, i to je sve što treba da se uradi. Strelica se ne popravlja, pa uzastopni viškovi nisu problem."}` : `${x} ostaje, pa ide u niz.` }));
      ids.forEach((_, k) => { const j = ids.length - 1 - k; f.push({ read: v.length, built: k + 1, hl: ["result = Some(Box::new(ListNode { val, next: result }));"], say: k === 0 ? `Nova lista nastaje od kraja. Za ${kept[j]} se zauzme nov čvor, a iza njega nema ničega.` : `Nov čvor za ${kept[j]} dobija već gotov ostatak kao svoj ${code("next")}.` }); });
      f.push({ read: v.length, built: ids.length, done: true, answer: kept, hl: ["for val in kept.into_iter().rev() {"], say: `${ids.length ? "Niz je potrošen" : "Niz je prazan, pa petlja nema nijedan krug"}. Rezultat je ${arrows(kept)}${ids.length ? `, od ${ids.length} ${plural(ids.length, "novog čvora", "nova čvora", "novih čvorova")}` : ""}.${v.length ? ` Stara lista, ukupno ${v.length} ${plural(v.length, "čvor", "čvora", "čvorova")}, oslobađa se na izlasku iz funkcije.` : ""}` });
      return f;
    },
    draw(f, { v, val }) {
      const ids = stay(v, val), kept = ids.map((i) => v[i]), got = ids.filter((i) => i < f.read), b = f.built ?? 0, n = ids.length;
      const m = [counter(f.done ? "gotovo" : b ? "2. napravi novu listu od kraja" : "1. sakupi ono što ostaje")];
      m.push(...list("head", "head", 66, v, range(0, v.length), { look: (i) => (f.done ? "dim" : i === f.at ? (v[i] === val ? "compare" : "active") : i < f.read ? "dim" : "idle") }));
      m.push(label("k", 155, "kept"), ...got.map((i, j) => mark.cell("k" + j, X(j), 164, VW, H, v[i], { size: 18, state: j >= n - b ? (f.done ? "dim" : "seen") : i === f.at ? "active" : "idle" })));
      const cols = range(n - b, n);
      m.push(...list("res", "result", 262, kept, cols, { cols, end: n, key: "r", look: (j) => (f.done || j === n - b ? "found" : "seen") }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Nezgodan deo zadatka je popravljanje strelica. On nestane ako se strelice ne popravljaju nego prave iznova. Prvi prolaz pročita listu i u niz stavi ono što ostaje, a drugi od tog niza napravi listu. To je ${concept("pomocni-niz", "pomoćni niz")} u najčistijem obliku.</p>`],
      ["Zašto se gradi od kraja", `
        <p>Čvor pri pravljenju odmah traži svoj ${code("next")}. Ako se krene od poslednje vrednosti, ostatak je uvek već gotov, pa se samo preda. Od početka bi trebalo stalno pamtiti poslednji čvor, što je posao iz trećeg rešenja.</p>`],
      ["Zašto je tačno", `
        <p>U niz ulaze tačno vrednosti različite od ${code("val")}, polaznim redom. Petlja ide kroz niz unazad i svaku vrednost stavlja ispred prethodnih. Dva obrtanja se ponište, pa je red u rezultatu isti kao u ulazu.</p>`],
      ["Kada je ovo pravi izbor", `
        <p>Kad se stara lista sme samo čitati, ili kad i dalje treba nekom drugom. Ostala tri rešenja je potroše. LeetCode listu predaje u vlasništvo, pa tu razlog ne postoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva prolaza, ali i po jedno zauzimanje memorije za svaki čvor koji ostaje, i jedno oslobađanje za svaki stari. Za 10.000 čvorova od kojih ne ispada nijedan to je 10.000 zauzimanja i 10.000 oslobađanja da bi se dobila ista lista.</p>
        <p><b>Memorija, O(n).</b> Niz od 4 bajta po vrednosti i nova lista, dok stara još postoji.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} daje ${code("Option&lt;&amp;ListNode&gt;")}, dakle pogled na čvor bez preuzimanja. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>U petlji ${code("for val in …")} promenljiva ${code("val")} zaklanja parametar istog imena. Posle prvog prolaza on više nije potreban.</li>
        <li>Stara lista se oslobađa na kraju, i to <b>rekurzivno</b>: čvor oslobađa svoj ${code("next")}, taj svoj, i tako redom. Za 10.000 čvorova je to bezbedno. Granice su u poređenju.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", technique: ["Recursion"], title: "Prvo ostatak, pa onda ja", height: 340, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svaki poziv uzme prvi čvor i pusti da se sredi sve iza njega. Kad ostatak stigne nazad, odluka je laka: čvor se stavi ispred njega, ili se vrati samo ostatak.",
    pro: "Nema hoda kroz listu ni popravljanja tuđih strelica", con: "Po jedan otvoren poziv za svaki čvor; preduga lista prepuni stack",
    why: [["Prednost", "Početak liste nije poseban, jer svaki poziv vraća nov početak."], ["Mana", "I strelica koja je već dobra iseče se pa ponovo upiše."]],
    frames({ v, val }) {
      const f = [], n = v.length, out = stay(v, val).map((i) => v[i]);
      f.push({ held: 0, down: true, hl: ["clean(head, val)"], say: `Prvi poziv dobija celu listu${n ? ". Neće odmah proveriti svoj čvor, nego će prvo tražiti da se sredi ostatak" : ", a ona je prazna"}.` });
      v.forEach((x, i) => f.push({ held: i + 1, down: true, hl: ["node.next = clean(node.next.take(), val);"], say: i === 0 ? `Poziv drži ${x}, a sve iza njega predaje novom pozivu. Na slici je strelica zato prekinuta.` : i === n - 1 ? `I poslednji čvor, ${x}, čeka. Sledeći poziv dobija praznu listu.` : `${["", "Drugi", "Treći", "Četvrti", "Peti", "Šesti"][i]} poziv drži ${x}, i radi isto.` }));
      f.push({ held: n, up: n, hl: ["let mut node = list?;"], say: `Prazna lista je već sređena, i odmah se vraća. ${n ? `Otvoreno je još ${n} ${plural(n, "poziv", "poziva", "poziva")}, i oni se sada završavaju od poslednjeg ka prvom.` : "Drugih poziva nema."}` });
      for (let i = n - 1; i >= 0; i--) f.push({ held: i, up: i, now: i, hl: v[i] === val ? ["// Višak: pozivalac dobija samo ono iza njega."] : ["Some(node)"], say: v[i] === val ? `${v[i]} je višak, pa poziv vraća samo ono iza njega. ${i < n - 1 && v[i + 1] === val ? "I prošli je bio višak, ali to ovde ništa ne menja: ostatak je već čist." : "Čvor se oslobodi na kraju poziva."}` : `${v[i]} ostaje i staje ispred sređenog ostatka.` });
      f.push({ held: 0, up: 0, done: true, answer: out, hl: ["pub fn remove_elements("], say: `Ono što vrati prvi poziv je rezultat: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, val }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : `otvorenih poziva koji drže čvor: ${f.held}`)];
      const held = range(0, f.held).flatMap((i) => node("a", i, i, 70, v[i], "seen"));
      if (f.down) {
        if (f.held) m.push(label("held", 62, "čekaju u pozivima"), ...held);
        m.push(...(f.held ? [] : [label("rest", 62, "list")]), ...range(f.held, n).flatMap((i) => [...node("a", i, i, 70, v[i]), wire("a" + i, i, 70, X(i + 1))]), none("rest", n, 70));
        return m;
      }
      if (f.held) m.push(label("held", 62, "čekaju u pozivima"), ...held);
      const ids = stay(v, val).filter((i) => i >= f.up);
      return [...m, ...list("back", "vraćeno", 170, v, ids, { look: (i) => (f.done || i === f.now ? "found" : "seen") }), ...freed(270, v, range(f.up, n).filter((i) => v[i] === val))];
    },
    article: [
      ["Ideja", `
        <p>Lista je ili prazna, ili čvor iza kog je kraća lista. Ako se kraća lista sredi istom funkcijom, ostaje odluka o samo jednom čvoru. To je ${concept("rekurzija", "rekurzija")} koja prati oblik podatka.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po dužini. Prazna lista nema viškova. Ako je ostatak ispravno sređen, onda je rezultat ili taj ostatak, kad je čvor višak, ili čvor ispred njega. U oba slučaja viškova nema, a red je ostao isti.</p>`],
      ["Gde su nestale zamke", `
        <p>Uzastopni viškovi nisu poseban slučaj, jer svaki poziv odlučuje samo o svom čvoru. Nije ni početak liste: funkcija vraća nov početak, a pozivalac ga upiše gde treba. Strelica koja ulazi u čvor je ovde povratna vrednost poziva.</p>`],
      ["Može li provera pre poziva", `
        <p>Može. Ako je čvor višak, odmah se vrati ${code("clean(node.next, val)")}. Broj poziva ostaje isti. Ovako, sa proverom na kraju, vidi se da odluka ne zavisi od toga šta je u ostatku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru, i još jedan za kraj.</p>
        <p><b>Memorija, O(n)</b>: svi ti pozivi su istovremeno otvoreni. Na ovom računaru je optimizovan program na stack-u od 8 MB izdržao oko 174.000 čvorova, a na 2 MB, koliko Rust daje novoj niti, oko 43.000. Neoptimizovan je na 2 MB stao već posle oko 14.500. Najviše 10.000 iz zadatka staje, ali bez mnogo prostora.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("list?")} vrati ${code("None")} čim je lista prazna. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>${code("node.next.take()")} preda ostatak pozivu i ostavi prazno polje. Bez toga bi čvor bio dopola preuzet, pa u njega ne bi moglo da se upiše.</li>
        <li>U grani za višak se vraća samo polje ${code("node.next")}. Ostatak čvora se tada sam oslobodi.</li></ul>`],
    ],
  };

  // ---------- 3. čuvar ----------
  const guard = {
    id: "cuvar", tab: "3. Čuvar na početku", name: "Čuvar na početku", file: "guard_node", technique: ["Dummy head node", "Appending to a list tail"], title: "Ono što ostaje prelazi iza lažnog čvora", height: 300, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Čvorovi se skidaju jedan po jedan. Koji ostaje, zakači se na kraj rezultata. Rezultat počinje lažnim čvorom, pa poslednji čvor uvek postoji, i na samom početku.",
    pro: "Poznat obrazac iz svih jezika; nema nove memorije po čvoru", con: "Svaku strelicu prekine i upiše ponovo, i kad je već bila dobra",
    why: [["Prednost", "Uvek se radi isto: skini, pa zakači ili odbaci."], ["Mana", "U listi bez ijednog viška prepiše sve strelice da bi dobila iste."]],
    frames({ v, val }) {
      const f = [], out = stay(v, val).map((i) => v[i]);
      f.push({ read: 0, hl: ["let mut guard = ListNode::new(0);", "let mut last = &mut guard;"], say: `Čuvar je pravi čvor, ali njegova nula nije podatak. Služi samo da ${code("last")}, poslednji čvor rezultata, ima na šta da pokazuje dok je rezultat prazan.` });
      v.forEach((x, i) => {
        const first = v.indexOf(x) === i, k = stay(v, val).filter((j) => j < i).length;
        f.push({ read: i + 1, at: i, hl: x === val ? ["head = node.next.take();"] : ["head = node.next.take();", "last = last.next.insert(node);"], say: x === val ? (first ? `${x} je višak. Skinut je sa liste, i pošto ga niko nije preuzeo, oslobodi se na kraju kruga. ${code("last")} ostaje gde jeste.` : `I ovaj ${x} je višak. ${code("last")} stoji i čeka.`) : k === 0 ? `${x} ostaje, i zakači se iza čuvara. To je isti red koda kao i za svaki sledeći čvor, i zato čuvar postoji.` : `${x} se zakači iza čvora ${v[stay(v, val)[k - 1]]} i postaje poslednji.` });
      });
      f.push({ read: v.length, done: true, answer: out, hl: ["guard.next"], say: `Vraća se ono što je iza čuvara: ${arrows(out)}. Sam čuvar se ne vraća, inače bi na početku bila suvišna nula.` });
      return f;
    },
    draw(f, { v, val }) {
      const ids = stay(v, val).filter((i) => i < f.read), k = ids.length, m = [counter(f.done ? "gotovo" : `oslobođenih: ${f.read - k}`)];
      const cols = range(0, k);
      if (f.done) return [...m, ...list("guard", "čuvar", 90, v, ids, { cols, end: k, guard: true, look: () => "found", port: (i) => (i < 0 ? "dim" : undefined) })];
      m.push(...list("head", "head", 60, v, range(f.read, v.length)));
      m.push(...list("guard", "čuvar", 170, v, ids, { cols, end: k, guard: true, look: (i) => (i === f.at ? "found" : "seen"), port: (i) => (i === (k ? ids[k - 1] : -1) ? "active" : undefined) }));
      m.push(mark.pointer("last", k ? portX(k - 1) : LEFT + BOX - PW / 2, 214, "last", { state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se višak izbacuje, pravi se rezultat od onoga što ostaje. Novih čvorova nema: isti čvorovi prelaze iz jedne liste u drugu. Zakačiti na kraj je lako dok se zna poslednji čvor, a lažni čvor na početku obezbeđuje da on uvek postoji. Vidi ${concept("cuvar-na-pocetku-liste", "Čuvar na početku liste")} i ${concept("dodavanje-na-kraj-liste", "Dodavanje na kraj liste")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važi: iza čuvara su čvorovi iz pregledanog dela koji ostaju, istim redom, a u ${code("head")} je sve što još nije pregledano. Na kraju je ${code("head")} prazna, pa je iza čuvara ceo rezultat.</p>`],
      ["Zašto uzastopni viškovi ne smetaju", `
        <p>Čvor se prvo skine, pa se tek onda odlučuje. Rezultat ni u jednom trenutku ne pokazuje na nepregledan čvor, pa nema strelice koju bi posle trebalo popravljati.</p>`],
      ["Uobičajen oblik u drugim jezicima", `
        <p>Tamo se čuvar najčešće zakači ispred postojeće liste, i pamti se prethodni čvor. Ako je ${code("previous.next")} višak, preskoči se, a inače se ${code("previous")} pomeri. Na stranici o čuvaru je i taj oblik, sa kodom u Rustu. Pravila su ista: ko posle brisanja pomeri ${code("previous")}, upao je u zamku sa uzastopnim viškovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki čvor se jednom skine, i najviše jednom zakači. Za 10.000 čvorova bez viškova to je 10.000 prekinutih i 10.000 istih takvih, ponovo upisanih strelica. Sledeće rešenje u tom slučaju ne upiše nijednu.</p>
        <p><b>Memorija, O(1)</b>: čuvar je na stack-u i zauzima 16 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("option-insert", "insert")} upiše čvor i odmah vrati referencu na njega, pa se ${code("last")} pomeri u istom redu.</li>
        <li>Obavezno je ${code("take")}: bez njega bi zakačeni čvor za sobom povukao i nepregledan ostatak, zajedno sa viškovima.</li>
        <li>${code("guard.next")} na kraju preuzima polje iz čuvara. To sme, jer ${code("last")} više niko ne koristi, pa pozajmica prestaje.</li></ul>`],
    ],
  };

  // ---------- 4. mesto ----------
  const place = {
    id: "mesto", tab: "4. Mesto umesto čvora", name: "Mesto umesto čvora", file: "in_place", best: true, technique: ["In-place modification"], title: "Zameni sadržaj mesta, a ne čvor", height: 260, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: `Pamti se <b>mesto</b> iz kog strelica kreće: prvo ${code("head")}, a zatim polje ${code("next")} čvora koji ostaje. Dok je na tom mestu višak, na njega se upisuje ono što je iza viška.`,
    pro: "Dira samo strelice koje ulaze u višak; ostale samo pročita", con: "Traži da se razume razlika između reference na čvor i reference na mesto",
    why: [["Zašto je izabrano", "Najmanje upisivanja, pa je najbrže kad je viškova malo. Kad ih je mnogo, izjednačeno je sa čuvarom."], ["Zamka", `Posle brisanja se ${code("slot")} ne pomera: na njemu je sada nov, neproveren čvor.`]],
    frames({ v, val }) {
      const f = [], n = v.length, out = stay(v, val);
      f.push({ slot: -1, at: 0, hl: ["let mut slot = &mut head;"], say: `${code("slot")} je referenca na mesto. Na početku je to promenljiva ${code("head")}. Pošto je ona istog tipa kao i svaki ${code("next")}, početak liste nije poseban slučaj.` });
      let slot = -1, seen = 0;
      for (let i = 0; i < n; i++) {
        const where = slot < 0 ? code("head") : `iza čvora ${v[slot]}`;
        if (v[i] === val) {
          seen++;
          const next = i + 1 < n ? `čvor ${v[i + 1]}` : "kraj liste";
          f.push({ slot, at: i, taken: true, hl: ["while let Some(extra) = slot.take_if(|node| node.val == val) {"], say: seen === 1 ? `Na mestu je višak, ${v[i]}, i ${code("take_if")} ga izvadi. Mesto je sada prazno, a ostatak liste drži samo izvađeni čvor: njegova strelica je jedina koja vodi do njega.` : i && v[i - 1] === val ? `Došao je novi čvor, ali je i on ${v[i]}. Zato se provera ponavlja na istom mestu, i on se vadi.` : `Na mestu ${slot < 0 ? "" : `${where} `}je višak, i vadi se.` });
          f.push({ slot, at: i + 1, hl: ["*slot = extra.next;"], say: seen === 1 ? `Ono što je bilo iza viška upiše se na isto mesto. Tu je sada ${next}, a ${code("slot")} se nije pomerio. Višak se oslobodi.` : `Na isto mesto dolazi ${next}.` });
        } else {
          slot = i;
          f.push({ slot, at: i + 1, hl: ["slot = &mut node.next;"], say: out[0] === i ? `${v[i]} ostaje. Njegova ulazna strelica je već dobra i ne dira se. Pomera se samo ${code("slot")}, na polje ${code("next")} tog čvora.` : `${v[i]} ostaje, i ${code("slot")} prelazi iza njega.` });
        }
      }
      const kept = out.map((i) => v[i]);
      f.push({ slot, at: n, done: true, answer: kept, hl: ["let Some(node) = slot else { break };"], say: `Na mestu je ${code("None")}, dakle kraj liste. ${code("head")} je početak rezultata: ${arrows(kept)}.` });
      return f;
    },
    draw(f, { v, val }) {
      const n = v.length, ids = range(0, n).filter((i) => v[i] !== val || i >= f.at + (f.taken ? 1 : 0)), gone = range(0, n).filter((i) => !ids.includes(i));
      const m = [counter(f.done ? "gotovo" : f.taken ? "višak je izvađen, mesto je prazno" : `na mestu slot: ${f.at < n ? v[f.at] : "None"}`)];
      const look = (i) => (f.done ? "found" : i <= f.slot ? "found" : i === f.at && !f.taken ? "active" : "idle");
      const row = list("head", "head", 70, v, ids, { look, port: (i) => (!f.done && i === f.slot ? "active" : undefined) });
      // Dok višak drži ostatak, strelica iz mesta ne postoji, a do ostatka vodi samo strelica iz viška.
      const cut = "w" + (f.slot < 0 ? "head" : "a" + f.slot);
      m.push(...row.filter((x) => !(f.taken && x.type === "link" && x.key === cut)));
      if (gone.length) m.push(label("free", 205, "višak"), ...gone.flatMap((i) => node("a", i, i, 180, v[i], f.taken && i === f.at ? "compare" : "dim")));
      if (f.taken) m.push(wire("a" + f.at, f.at, 180, X(f.at + 1), 70, "compare"));
      if (!f.done) m.push(mark.pointer("slot", portX(f.slot), 114, "slot", { state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Da bi se višak izbacio, treba promeniti strelicu koja u njega ulazi. Zato se i ne pamti čvor, nego baš ta strelica: promenljiva referenca na mesto u kom čvor stoji. Kad je tu višak, na mesto se upiše ono što je iza njega. Kad nije, prelazi se na sledeće mesto, a to je ${code("next")} čvora koji ostaje.</p>
        <p>Čuvar ovde nije potreban. Njegov posao je da i prvi čvor ima nečiji ${code("next")} ispred sebe, a referenci na mesto je svejedno da li pokazuje na ${code("next")} ili na ${code("head")}. Vidi ${concept("mut-option", "&mut Option")}.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: sve ispred ${code("slot")} je pregledano i bez viškova, a od njega nadalje je nepromenjen ostatak ulaza. Brisanje ne menja deo ispred, a ostatak skrati za jedan čvor. Pomeranje dodaje delu ispred jedan čvor koji nije višak. Svaki korak skrati ostatak, pa petlja staje, i tada viškova nema.</p>`],
      ["Zašto dve petlje", `
        <p>Unutrašnja briše sve dok je na istom mestu višak, a spoljna prelazi na sledeće mesto. Ovaj raspored sam rešava uzastopne viškove. Broj koraka je ipak linearan, jer svaki krug, unutrašnji ili spoljni, potroši jedan čvor.</p>`],
      ["Dodela mestu i dodela referenci", `
        <p>Dva reda izgledaju slično, a rade suprotno:</p>
        <table><thead><tr><th>red</th><th>šta se menja</th></tr></thead><tbody>
        <tr><td>${code("*slot = extra.next")}</td><td>lista: na mestu je sada drugi čvor</td></tr>
        <tr><td>${code("slot = &amp;mut node.next")}</td><td>samo to kuda se gleda; lista ostaje ista</td></tr></tbody></table>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše n krugova ukupno. U listi bez viškova se ništa ne upisuje, samo se čita. <b>Memorija, O(1)</b>: jedna adresa.</p>
        <p>Viškovi se oslobađaju jedan po jedan, u petlji. Zato ni lista od nekoliko miliona viškova ne prepuni stack, što je provereno na stack-u od 2 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take-if", "take_if")} spaja pitanje i vađenje. Vraća ${code("None")} i kad je lista gotova i kad čvor ostaje, pa unutrašnja petlja ne razlikuje ta dva slučaja.</li>
        <li>${code("*slot = extra.next")} preuzima samo polje iz izvađenog čvora. Ostatak čvora se oslobodi na kraju kruga, bez povlačenja liste za sobom.</li>
        <li>Uobičajeno ${code("while let Some(node) = slot")} oko cele petlje ne bi prošlo: dok je ${code("node")} pozajmljen, u ${code("*slot")} ne sme da se piše. Ovde se ${code("node")} uzima tek kad brisanja više nema. Vidi ${concept("let-else", "let else")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 203, title: "Remove Linked List Elements", difficulty: "Lako", url: "https://leetcode.com/problems/remove-linked-list-elements/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: povezane liste su retke, a za Vec je to gotova metoda retain",
      summary: "Iz povezane liste izbaci svaki čvor sa zadatom vrednošću.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Dummy head node", "Appending to a list tail", "In-place modification", "Auxiliary array", "Recursion"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "as_mut and as_ref", "let else", "? operator", "Option::insert", "Option<Box<T>>", "rev", "take", "take_if", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 20 }, { id: "val", label: "val", size: 3 }],
      presets: [
        { label: "Viškovi zaredom i na početku", values: { v: "6, 6, 1, 6, 6, 3, 6", val: "6" } },
        { label: "LeetCode 1", values: { v: "1, 2, 6, 3, 4, 5, 6", val: "6" } },
        { label: "LeetCode 2: prazna lista", values: { v: "", val: "1" } },
        { label: "LeetCode 3: sve je višak", values: { v: "7, 7, 7, 7", val: "7" } },
        { label: "Nema viškova", values: { v: "4, 8, 15, 16, 23, 42", val: "0" } },
        { label: "Naizmenično", values: { v: "2, 9, 2, 5, 2, 9, 2", val: "2" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t < 1 || +t > 50) throw new Error(`lista: „${t}“ nije broj od 1 do 50.`); return +t; });
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        if (!/^\d+$/.test(q.val.trim()) || +q.val > 50) throw new Error("val: ceo broj od 0 do 50.");
        return { v, val: +q.val };
      },
      random(rnd) {
        const span = 1 + Math.floor(rnd() * 4);
        return { v: Array.from({ length: Math.floor(rnd() * 8) }, () => 1 + Math.floor(rnd() * span)), val: Math.floor(rnd() * (span + 1)) };
      },
      /** Nezavisno od scena: isti posao nad nizom. */
      valid: ({ v, val }, ans) => JSON.stringify(ans) === JSON.stringify(v.filter((x) => x !== val)),
    },
    scenes: [task, rebuild, recursive, guard, place],
    compare: {
      nLabel: "dužina liste", race: [10, 100, 1000, 10000],
      layouts: [["few", "oko 2 % viškova"], ["half", "pola viškova, razbacano"], ["all", "sve je višak"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulaza i oslobađanje rezultata se ne mere, a oslobađanje viškova i pomoćne memorije se meri.",
      verdictTitle: "Izabrano: mesto umesto čvora",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 100) / 10);
        const few = at("few", 10000), half = at("half", 10000), all = at("all", 10000), names = { few: "oko 2 % viškova", half: "pola viškova", all: "sve je višak" };
        const loses = Object.keys(names).flatMap((l) => bench[l].flatMap((r) => { const best = Math.min(r.rebuild, r.recursive, r.guard_node); return best < r.in_place * 0.97 ? [`${names[l]}, n = ${num(r.n)} (${Math.round((1 - best / r.in_place) * 100)} %)`] : []; }));
        return `<p>Deli najbolju složenost sa čuvarom, a ne upisuje ništa što nije promenjeno. Za 10.000 čvorova sa malo viškova traje ${us(few.in_place)} µs.</p>
        <ul><li><b>Zašto ne čuvar:</b> svaki čvor prekine i ponovo zakači. Kad viškova ima malo, traje ${x(few.guard_node, few.in_place)} puta duže. Kad je višak svaki drugi čvor, odnos je ${x(half.guard_node, half.in_place)}, a kad je višak sve, ${x(all.guard_node, all.in_place)}: što je viškova više, to u oba rešenja više preteže njihovo oslobađanje.</li>
        <li><b>Zašto ne rekurzija:</b> otvara poziv za svaki čvor. Sa malo viškova traje ${x(few.recursive, few.in_place)} puta duže, a kad je sve višak ${x(all.recursive, all.in_place)} puta, i ograničena je veličinom steka.</li>
        <li><b>Zašto ne sakupi i napravi:</b> zauzima nov čvor za svaki koji ostaje. Sa malo viškova je to ${x(few.rebuild, few.in_place)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Četiri načina da se stigne do ulazne strelice", `
          <table><thead><tr><th>rešenje</th><th>gde je strelica koja ulazi u čvor</th><th>upisanih strelica za 10.000 čvorova bez viškova</th></tr></thead><tbody>
          <tr><td>sakupi i napravi</td><td>ne treba, prave se nove</td><td>10.000, u novim čvorovima</td></tr>
          <tr><td>rekurzija</td><td>povratna vrednost poziva</td><td>10.000</td></tr>
          <tr><td>čuvar</td><td>${code("last.next")}</td><td>10.000</td></tr>
          <tr><td>mesto umesto čvora</td><td>${code("*slot")}</td><td>0</td></tr></tbody></table>`],
        ["Da li je mesto isto što i čuvar", `
          <p>Cilj im je isti: da početak liste ne bude izuzetak. Put je drugačiji. Čuvar doda izmišljen čvor, pa i prvi pravi čvor dobije prethodnika. Referenca na mesto uopšte ne traži prethodnika. Zato drugi oblik može da ostavi postojeće strelice na miru, i to se u merenju vidi čim je viškova malo.</p>
          <p>Čuvar ipak vredi znati. U jezicima bez referenci na promenljivu, kao što su Java i Python, mesto se ne može zapamtiti.</p>`],
        ["Koliko duga lista sme da bude", `
          <p>Zadatak staje na 10.000. Izmereno je dokle se može na ovom računaru, sa rustc 1.91.1; brojke zavise od verzije prevodioca:</p>
          <table><thead><tr><th>šta se radi</th><th>optimizovano, 2 MB</th><th>optimizovano, 8 MB</th><th>bez optimizacije, 2 MB</th></tr></thead><tbody>
          <tr><td>rekurzivno rešenje</td><td>oko 43.000</td><td>oko 174.000</td><td>oko 14.500</td></tr>
          <tr><td>samo oslobađanje cele liste</td><td>oko 65.000</td><td>oko 262.000</td><td>oko 21.700</td></tr></tbody></table>
          <p>Drugi red je važniji nego što izgleda: i lista koju niko nije obrađivao prepuni stack kad je dovoljno duga, jer ${code("Box")} oslobađa ${code("next")} rekurzivno. Prvo rešenje tako oslobađa ulaz, pa i ono ima tu granicu. Pomaže petlja koja skida čvor po čvor, opisana na stranici ${concept("drop", "Drop")}.</p>`],
        ["Kad su podaci u nizu", `
          <p>U stvarnom programu je to skoro uvek ${code("Vec")}, i tada je ceo zadatak jedan red: ${code("values.retain(|&amp;x| x != val)")}. Vidi ${concept("retain", "retain")}. I tamo se uzastopni viškovi lako promaše ako se briše ručno, sa ${code("remove(i)")} i korakom napred.</p>`],
        ["Srodni zadaci", `
          <ul><li><a href="../leetcode_0082_remove_duplicates_list_2/index.html#u_mestu">Remove Duplicates from Sorted List II</a>: ista referenca na mesto, a višak je cela grupa jednakih.</li>
          <li><a href="../leetcode_0083_remove_duplicates_list/index.html#u_mestu">Remove Duplicates from Sorted List</a>: prvi čvor sigurno ostaje, pa je dovoljna i referenca na čvor.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Čuvar ispred postojeće liste, sa prethodnim čvorom.</b> U Rustu je to isti obilazak kao u izabranom rešenju, uz jedan čvor više. Kod je na stranici ${concept("cuvar-na-pocetku-liste", "Čuvar na početku liste")}.</li>
          <li><b>Poseban slučaj za početak.</b> Prvo obriši sve viškove sa početka, pa onda ostale. Tačno je, ali ista petlja stoji dva puta, i u jednoj od njih se lako zaboravi na uzastopne viškove.</li>
          <li><b>Prepisivanje vrednosti unapred.</b> Vrednosti koje ostaju upišu se u prve čvorove, pa se lista preseče. Menja podatke umesto veza, i svejedno mora da nađe mesto reza.</li></ul>`],
      ],
    },
  });
})();
