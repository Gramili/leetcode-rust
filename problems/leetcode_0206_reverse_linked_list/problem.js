// Reverse Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const down = (a, b) => range(a, b).reverse();

  // ---------- zajedničko crtanje ----------
  // Čvor ima vrednost i usko polje next. Promenljiva je takvo isto polje, samo bez vrednosti, i stoji levo.
  const VW = 42, PW = 14, H = 40, BOX = 50, LEFT = 14;
  const X = (c) => 90 + c * 82;
  const portX = (c) => (c < 0 ? LEFT + BOX / 2 : X(c) + VW + PW / 2);
  const size = (x) => (String(x).length > 3 ? 13 : String(x).length > 2 ? 16 : 18);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, LEFT, y, t, { cls: "label", size: 14 });
  const node = (key, n, c, y, value, state = "idle", port = state) => [mark.cell(key + n, X(c), y, VW, H, value, { size: size(value), state }), mark.cell(key + "p" + n, X(c) + VW, y, PW, H, "", { state: port })];
  const wire = (key, c, y, toX, toY = y, state) => mark.link("w" + key, portX(c), y + H / 2, toX - 4, toY + H / 2, { arrow: true, state });
  const none = (key, c, y) => mark.cell("none" + key, X(c), y + 6, 46, H - 12, "None", { size: 13, state: "ghost" });
  /** Promenljiva koja trenutno ne drži listu: „None“, ili „odneto“ kad je vrednost preseljena iz nje. */
  const empty = (name, title, y, t) => [label(name, y - 8, title), mark.cell("v" + name, LEFT, y, BOX, H, t, { size: 13, state: t === "None" ? "idle" : "ghost" })];
  /** Promenljiva i lista koju drži. `ids` su redni brojevi čvorova, `cols` njihove kolone, `end` kolona kraja, ili null kad poslednje polje čeka. */
  function list(name, title, y, v, ids, { cols = ids, end = v.length, look = () => "idle", port = () => undefined } = {}) {
    const spots = cols.map(X);
    if (end != null) spots.push(X(end));
    const m = [label(name, y - 8, title), mark.cell("v" + name, LEFT, y, BOX, H, "", { state: port(-1) })];
    if (spots.length) m.push(wire(name, -1, y, spots[0]));
    ids.forEach((n, j) => { m.push(...node("a", n, cols[j], y, v[n], look(n), port(n) ?? look(n))); if (spots[j + 1] != null) m.push(wire("a" + n, cols[j], y, spots[j + 1])); });
    if (end != null) m.push(none(name, end, y));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250, fromLeft: true,
    lead: "Data je povezana lista. Obrni joj redosled i vrati nov početak.",
    frames({ v }) {
      const n = v.length, out = [...v].reverse(), f = [];
      f.push({ t: "ulaz", say: n ? `Lista je ${arrows(v)}. Uz svaku vrednost je usko polje ${code("next")}, iz kog kreće strelica ka sledećem čvoru. Iz promenljive ${code("head")} kreće strelica ka prvom.` : `Lista je prazna: u promenljivoj ${code("head")} je odmah ${code("None")}.` });
      f.push({ t: "okrenute strelice", turned: true, say: n > 1 ? `Ključno zapažanje: nijedan čvor ne mora da se pomeri. Dovoljno je da se svaka strelica okrene. ${code("head")} tada pokazuje na ${v[n - 1]}, a iza čvora ${v[0]} nema ničega.` : n ? "Jedan čvor obrnut je isti taj čvor." : "Prazna lista obrnuta je opet prazna." });
      f.push({ t: "zamka: prva strelica okrenuta bez pamćenja", lost: true, say: n > 1 ? `Zamka: u čvoru ${v[0]} je stajala jedina veza ka ostatku. Ko je okrene pre nego što ostatak sačuva, do ${n === 2 ? `čvora ${v[1]}` : `${n - 1} ${plural(n - 1, "čvora", "čvora", "čvorova")} iza njega`} više ne može da dođe.` : "Zamka se ovde ne vidi: okretanjem strelice se gubi veza ka ostatku, a ostatka nema." });
      f.push({ t: "ostatak ima svog vlasnika", saved: true, say: n > 1 ? `Zato ostatak prvo mora da dobije drugog vlasnika, ovde promenljivu ${code("rest")}. Tek tada strelica iz čvora ${v[0]} sme da se okrene. Isto se ponavlja za svaki sledeći čvor.` : `Ostatak bi čuvala promenljiva ${code("rest")}. Ovde je prazna, pa je posao odmah gotov.` });
      f.push({ t: "rezultat", done: true, answer: out, say: `Rezultat, čitan od novog početka: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, y = 90, m = [counter(f.t)], all = range(0, n);
      if (f.done) return [...m, ...list("head", "head", y, v, down(0, n), { cols: all, look: () => "found" })];
      if (f.lost) {
        if (!n) return [...m, ...empty("head", "head", y, "None")];
        return [...m, ...list("head", "head", y, v, [0], { end: null, look: () => "active" }), ...all.slice(1).flatMap((i) => [...node("a", i, i, y, v[i], "dim"), wire("a" + i, i, y, X(i + 1), y, "dim")]), none("head", n, y), ...(n > 1 ? [mark.text("lost", (X(1) + X(n - 1) + VW + PW) / 2, 160, n > 2 ? "izgubljeno" : "izgubljen", { anchor: "middle", cls: "strong", size: 15 })] : [])];
      }
      if (f.saved) return [...m, ...(n ? list("head", "čvor", 70, v, [0], { end: 1, look: () => "active" }) : empty("head", "čvor", 70, "None")), ...(n > 1 ? list("rest", "rest", 180, v, range(1, n)) : empty("rest", "rest", 180, "None"))];
      if (!f.turned) return [...m, ...list("head", "head", y, v, all)];
      // Isti čvorovi na istim mestima, a strelice idu nalevo. Početak liste je sada desno.
      m.push(mark.cell("noneL", LEFT, y + 6, 46, H - 12, "None", { size: 13, state: "ghost" }));
      m.push(mark.cell("vhead", X(n), y, BOX, H, "", { state: "active" }), mark.text("lhead", X(n), y - 8, "head", { cls: "label", size: 14 }));
      for (const i of all) m.push(...node("a", i, i, y, v[i]), mark.link("wa" + i, X(i) - 2, y + H / 2, i ? X(i - 1) + VW + PW + 4 : LEFT + 50, y + H / 2, { arrow: true, state: "active" }));
      m.push(mark.link("whead", X(n) - 2, y + H / 2, n ? X(n - 1) + VW + PW + 4 : LEFT + 50, y + H / 2, { arrow: true, state: "active" }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Prvi čvor treba da postane poslednji, a poslednji prvi. Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5   ->  5 → 4 → 3 → 2 → 1
1 → 2               ->  2 → 1
prazna lista        ->  prazna lista</pre>`],
      ["Šta se stvarno menja", `
        <p>Lista od n čvorova ima n + 1 strelicu: jednu iz ${code("head")} i po jednu iz svakog čvora. Obrtanje menja smer svake od njih, a čvorovi ostaju na svojim adresama u memoriji. Posao je dakle n malih izmena, bez kopiranja podataka.</p>`],
      ["Zašto to nije jedan red koda", `
        <p>Strelica koja se okreće je ujedno i jedini put do ostatka. Zato u svakom trenutku moraju da se znaju tri stvari: čvor koji se obrađuje, ono što je iza njega i ono što je već obrnuto. Otuda u mnogim jezicima naziv „tri pokazivača“.</p>
        <p>U Rustu su to tri promenljive koje listu <b>poseduju</b>. Svaki čvor u svakom trenutku ima tačno jednog vlasnika, pa izgubljen ostatak nije samo nedostupan, nego je odmah i oslobođen.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje starog početka.</b> ${code("head")} je posle obrtanja poslednji čvor. Ko vrati njega, vratio je listu od jednog elementa.</li>
        <li><b>Prvi čvor.</b> Njegova strelica posle obrtanja mora da bude prazna. Ako ostane stara, prvi i drugi čvor pokazuju jedan na drugi. U Rustu sa ${code("Box")} takav krug ne može ni da nastane.</li>
        <li><b>Prazna lista i jedan čvor</b> moraju da prođu kroz isti kod.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 5.000.</li><li>Vrednosti su od −5.000 do 5.000 i smeju da se ponavljaju.</li></ul>
        <p>Na kraju stoji i pitanje: može li i petljom i rekurzijom? Ovde su oba načina.</p>`],
    ],
  };

  // ---------- 1. niz ----------
  const array = {
    id: "niz", tab: "1. Preko niza", name: "Preko niza", file: "values_in_array", technique: ["Auxiliary array"], title: "Strelice ostaju, brojevi se upisuju unazad", height: 260, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Niz može da se čita od kraja, a lista ne. Zato se vrednosti prepišu u niz, pa se kroz istu listu prođe još jednom i vrednosti upišu obrnutim redom.",
    pro: "Nijedna veza se ne menja, pa lista ne može da se prekine", con: "Niz duplira sve vrednosti, a kroz listu se prolazi dvaput",
    why: [["Prednost", "Svaki korak je običan prolaz kroz listu."], ["Mana", "Premešta podatke, a ne čvorove. Ako je podatak veliki, ili neko pamti određen čvor, ne valja."]],
    frames({ v }) {
      const n = v.length, f = [], out = [...v].reverse();
      f.push({ read: 0, put: 0, hl: ["let mut values = Vec::new();"], say: "U prvom prolazu se vrednosti samo prepisuju, istim redom." });
      v.forEach((x, i) => f.push({ read: i + 1, put: 0, at: i, hl: ["values.push(node.val);"], say: i === 0 ? `${x} ide u niz. Čvor ostaje kakav je bio.` : i === n - 1 ? `I ${x} je prepisan. Niz sada zna sve, i može da se čita od kraja.` : `Prepisuje se ${x}.` }));
      out.forEach((x, i) => f.push({ read: n, put: i + 1, at: i, hl: ["node.val = val;"], say: i === 0 ? `Drugi prolaz kreće opet od prvog čvora, a niz od kraja. U prvi čvor se upisuje ${x}. Stara vrednost ${v[0]} nije izgubljena, jer je u nizu.` : `U ${["", "drugi", "treći", "četvrti", "peti", "šesti", "sedmi"][i]} čvor ide ${x}.` }));
      f.push({ read: n, put: n, done: true, answer: out, hl: ["for val in values.into_iter().rev() {"], say: n ? `Niz je potrošen. Rezultat je ${arrows(out)}, a početak liste je isti čvor kao pre, samo sa drugim brojem.` : "Niz je prazan, pa ni drugi prolaz nema šta da radi. Vraća se prazna lista." });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, now = v.map((x, i) => (i < f.put ? v[n - 1 - i] : x));
      const m = [counter(f.done ? "gotovo" : f.put ? "2. upiši vrednosti od kraja niza" : "1. prepiši vrednosti u niz")];
      m.push(...list("head", "head", 70, now, range(0, n), { look: (i) => (f.done ? "found" : i === f.at ? (f.put ? "found" : "active") : i < f.put ? "seen" : "idle"), port: () => "idle" }));
      m.push(label("values", 168, "values"), ...range(0, f.read).map((i) => mark.cell("k" + i, X(i), 176, VW, H, v[i], { size: size(v[i]), state: f.done ? "dim" : f.put ? (i === n - f.put ? "found" : i > n - f.put ? "dim" : "idle") : i === f.at ? "active" : "idle" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Da su podaci u nizu, obrtanje bi bilo čitanje od kraja. Zato se napravi ${concept("pomocni-niz", "pomoćni niz")}. Strelice i čvorovi ostaju kakvi jesu, a menja se samo ono što u čvorovima piše.</p>`],
      ["Zašto je tačno", `
        <p>U prvom prolazu niz dobije vrednosti redom. U drugom i-ti čvor od početka dobije i-tu vrednost od kraja. To je definicija obrnutog redosleda. Čitanje i upisivanje se ne mešaju, pa nijedna vrednost nije prepisana pre nego što je sačuvana.</p>`],
      ["Da li je to uopšte obrtanje liste", `
        <p>LeetCode poredi samo vrednosti redom, pa prolazi. U programu je razlika važna. Ako neko pamti adresu čvora sa vrednošću 5, posle ovog rešenja na toj adresi piše nešto drugo. Razliku proverava test ${code("who_moves_nodes")}.</p>`],
      ["Može i sa novom listom", `
        <p>Češći oblik od istog niza napravi potpuno novu listu. Taj oblik za svaki čvor traži memoriju, a staru listu oslobađa. Niz mu zapravo i ne treba: dovoljno je da se stara lista čita redom, a svaka vrednost stavlja u nov čvor ispred prethodnih. To je već izabrano rešenje, samo sa kopijama umesto samih čvorova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. Za 5.000 čvorova to je 10.000 koraka kroz listu, i još nekoliko preseljenja niza dok raste.</p>
        <p><b>Memorija, O(n)</b>: 4 bajta po vrednosti, dakle oko 20 KB za najdužu listu, a uz rezervu niza i više.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} služi za čitanje, a ${concept("as-deref-mut", "as_deref_mut")} za izmenu. Obe daju referencu na čvor umesto na ${code("Box")}.</li>
        <li>Prva pozajmica prestaje pre nego što druga počne, pa kompajler dozvoljava obe nad istom listom.</li>
        <li>${code("current.unwrap()")} ne može da prekine program, jer vrednosti ima tačno koliko i čvorova.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", technique: ["Recursion"], title: "Prvo svi iza mene, pa ja na kraj", height: 280, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Prvi čvor treba da bude poslednji. Zato poziv uzme čvor, pusti da se obrne sve iza njega, pa ga zakači na kraj onoga što je stiglo.",
    pro: "Prati rečenicu kojom se zadatak objašnjava", con: "Po jedan otvoren poziv za svaki čvor; preduga lista prepuni stack",
    why: [["Prednost", "Svaki poziv radi jednu stvar: čeka, pa stane na kraj."], ["Mana", "Pozivi koji čekaju su isto što i poseban stek čvorova."]],
    frames({ v }) {
      const n = v.length, f = [], out = [...v].reverse();
      f.push({ held: 0, down: true, hl: ["let mut result = None;"], say: `Obrnuta lista će se graditi u promenljivoj ${code("result")}. Pozivi ne dobijaju nju, nego referencu na <b>mesto</b> u koje treba upisivati.` });
      v.forEach((x, i) => f.push({ held: i + 1, down: true, hl: ["let end = turn(node.next.take(), slot);"], say: i === 0 ? `Prvi poziv preuzme ${x} i ostatak preda sledećem. ${x} treba da bude poslednji, pa mora da sačeka sve ostale.` : i === n - 1 ? `I ${x} čeka. Sledeći poziv dobija praznu listu.` : `${x} čeka u svom pozivu.` }));
      f.push({ held: n, base: true, hl: ["return slot; // nema čvorova, mesto ostaje prazno"], say: `Prazna lista: nema šta da se upiše, pa se mesto vraća onakvo kakvo je stiglo. ${n ? `Na njega prvi staje čvor iz poslednjeg poziva, ${v[n - 1]}.` : ""}` });
      for (let i = n - 1; i >= 0; i--) f.push({ held: i, now: i, hl: ["&mut end.insert(node).next"], say: i === n - 1 ? `${v[i]} staje na prazno mesto. Poziv vraća mesto iza njega, i to dobija prethodni poziv. Kraj liste se zato nikad ne traži.` : i === 0 ? `${v[i]} je čekao od početka, i staje poslednji.` : `${v[i]} staje iza čvora ${v[i + 1]}.` });
      f.push({ held: 0, done: true, answer: out, hl: ["turn(head, &mut result);"], say: `Nijedan poziv više ne čeka, a mesto iza poslednjeg ostaje ${code("None")}. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : `otvorenih poziva koji drže čvor: ${f.held}`)];
      if (f.held) m.push(label("held", 62, "čekaju u pozivima"), ...range(0, f.held).flatMap((i) => node("a", i, i, 70, v[i], "seen")));
      if (f.down) m.push(...(f.held ? [] : [label("rest", 62, "list")]), ...range(f.held, n).flatMap((i) => [...node("a", i, i, 70, v[i]), wire("a" + i, i, 70, X(i + 1))]), none("rest", n, 70));
      const ids = down(f.held, n);
      if (f.down || f.base || (!ids.length && !f.done)) return [...m, ...empty("result", "result", 180, "None"), ...(f.base ? [mark.pointer("slot", portX(-1), 224, "slot", { state: "active" })] : [])];
      const cols = range(0, ids.length);
      m.push(...list("result", "result", 180, v, ids, { cols, end: f.done ? n : null, look: (i) => (f.done || i === f.now ? "found" : "seen"), port: (i) => (!f.done && i === f.now ? "active" : undefined) }));
      if (!f.done) m.push(mark.pointer("slot", portX(ids.length - 1), 224, "slot", { state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Lista je prvi čvor i ostatak. Obrnuta lista je obrnut ostatak, pa prvi čvor. Ostatak je kraća lista, i obrće ga ista funkcija: ${concept("rekurzija", "rekurzija")}.</p>
        <pre>turn(1 2 3)
  turn(2 3)
    turn(3)
      turn(prazno)   ->  mesto u result
    stavi 3          ->  3 _
  stavi 2            ->  3 2 _
stavi 1              ->  3 2 1 _</pre>`],
      ["Kako naći kraj obrnutog ostatka", `
        <p>To je jedini težak deo. Kad bi se svaki put hodalo od početka do kraja, ukupno bi bilo oko n² / 2 koraka, za 5.000 čvorova preko 12 miliona.</p>
        <p>U drugim jezicima se iskoristi to što stari prvi čvor i dalje pokazuje na stari drugi, a on je baš poslednji u obrnutom ostatku: ${code("head.next.next = head")}. U Rustu to ne može. Čvor je već predat ostatku, pa na njega ne sme da postoji još jedna veza. Zato funkcija sama <b>vraća mesto</b> na kraju onoga što je napravila.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po dužini. Za praznu listu se vraća isto prazno mesto, i to je tačno. Ako poziv za ostatak upiše obrnut ostatak i vrati mesto iza njega, prvi čvor tu i staje, pa je upisano obrnuto sve. Mesto iza njega je njegov ${code("next")}, koji je prazan, jer ga je ${code("take")} ispraznio.</p>`],
      ["Drugi oblik rekurzije", `
        <p>Obrnuti deo može i da se nosi kao drugi parametar, i tada čvor staje ispred njega pre poziva. To je izabrana petlja zapisana kao poziv. Kod je na stranici ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")}. Ovde je prikazan oblik koji zaista radi drugačije: čvorovi se dodaju na kraj, dok se pozivi zatvaraju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru, i još jedan za kraj.</p>
        <p><b>Memorija, O(n)</b>: svi pozivi su istovremeno otvoreni. Na ovom računaru je optimizovan program na stack-u od 8 MB izdržao oko 174.000 čvorova, a na 2 MB, koliko Rust daje novoj niti, oko 43.000. Neoptimizovan na 2 MB oko 16.000. Za najviše 5.000 iz zadatka je to dovoljno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("turn")} prima ${concept("mut-option", "&mut Option")} i vraća takvu referencu. Pokazuje unutar iste liste, pa važi koliko i primljena. To kompajler zaključi sam, jer je referenca među parametrima samo jedna. Vidi ${concept("zivotni-vek", "Životni vek")}.</li>
        <li>${concept("option-insert", "insert")} upiše čvor i vrati referencu na njega, pa se odmah stiže do njegovog polja ${code("next")}.</li>
        <li>Vrednost koju vrati spoljni poziv se ne koristi. Na mestu iza poslednjeg čvora već stoji ${code("None")}.</li></ul>`],
    ],
  };

  // ---------- 3. petlja ----------
  const loop = {
    id: "petlja", tab: "3. Petlja", name: "Petlja", file: "iterative", best: true, technique: ["Reversing a linked list", "In-place modification"], title: "Ko u kom trenutku drži ostatak", height: 330, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Čvor po čvor se skida sa početka i stavlja ispred već skinutih. Tri promenljive se u svakom krugu smenjuju kao vlasnici, i nijedan čvor ni u jednom trenutku nema dva vlasnika, ni nijednog.",
    pro: "Jedan prolaz, bez ikakve dodatne memorije, za listu bilo koje dužine", con: "Redosled tri reda u petlji je bitan",
    why: [["Zašto je izabrano", "Najbrže na svakoj merenoj dužini, i jedino ne troši memoriju koja raste sa listom."], ["Zamka", `Ostatak mora da se vrati u ${code("rest")} pre nego što se okrene ${code("node.next")}.`]],
    frames({ v }) {
      const n = v.length, f = [], out = [...v].reverse();
      const HL = ["while let Some(mut node) = rest {", "rest = node.next.take();", "node.next = reversed;", "reversed = Some(node);"];
      f.push({ k: 0, s: 0, hl: ["let mut rest = head;", "let mut reversed = None;"], say: n ? `Sve drži ${code("rest")}, a ${code("reversed")} je prazna. U svakom krugu će jedan čvor preći iz prve u drugu.` : `Lista je prazna, pa su i ${code("rest")} i ${code("reversed")} prazne. Petlja nema nijedan krug.` });
      for (let k = 0; k < n; k++) {
        const x = v[k], next = v[k + 1], last = k === n - 1, old = v[k - 1];
        f.push({ k, s: 1, hl: [HL[0]], say: k === 0 ? `${code("node")} preuzima prvi čvor, ${x}. ${last ? `Iza njega nema ničega, a ${code("rest")} je odneto.` : `Sa njim odlazi i sve iza, jer ostatak drži baš njegov ${code("next")}. ${code("rest")} je u ovom trenutku odneto: kompajler ne dozvoljava ni da se pročita.`}` : `${code("node")} je sada ${x}${last ? ", poslednji čvor" : ", i sa njim ceo ostatak"}.` });
        f.push({ k, s: 2, hl: [HL[1]], say: k === 0 ? (last ? `${code("take")} vrati ${code("None")}, pa je ${code("rest")} prazna, i ovo je poslednji krug.` : `${code("take")} izvadi ostatak iz čvora i vrati ga u ${code("rest")}. Strelica između ${x} i ${next} je prekinuta, ali ništa nije izgubljeno, jer ostatak ima novog vlasnika.`) : last ? `Iza njega nema ničega, pa je ${code("rest")} prazna. Ovo je poslednji krug.` : `Ostatak od čvora ${next} se vraća u ${code("rest")}, a ${x} je sam.` });
        f.push({ k, s: 3, hl: [HL[2]], say: k === 0 ? `Strelica se okreće ka već obrnutom delu. On je još prazan, pa ${x} dobija ${code("None")}: to će biti kraj nove liste.` : k === 1 ? `Evo okretanja: pre je ${old} pokazivao na ${x}, a sada ${x} pokazuje na ${old}. Obrnuti deo drži čvor ${code("node")}, a ${code("reversed")} je odneto.` : `${x} pokazuje na ${old}, a sa njim drži i sve iza.` });
        f.push({ k: k + 1, s: 0, hl: [HL[3]], say: k === 0 ? `Čvor prelazi u ${code("reversed")}. Krug je gotov, i stanje je kao na početku: ${code("rest")} drži neobrađeno, ${code("reversed")} obrnuto, a ${code("node")} ne postoji.` : last ? `${x} je početak obrnute liste.` : `${x} je nov početak obrnutog dela. Obrnuto je ${k + 1} od ${n}.` });
      }
      f.push({ k: n, s: 0, done: true, answer: out, hl: [HL[0]], say: `${code("rest")} je prazna, pa petlja staje. Vraća se ${code("reversed")}: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, { k, s } = f, Y = { rest: 66, node: 166, reversed: 266 }, m = [];
      m.push(counter(f.done ? "gotovo" : s === 0 ? `obrnuto: ${k} od ${n}` : ["", "1. node preuzima sve", "2. ostatak se vraća u rest", "3. strelica se okreće"][s]));
      const part = (name, ids, o) => m.push(...list(name, name, Y[name], v, ids, o));
      // rest: kolone su kao u ulazu, pa se vidi šta još čeka.
      if (f.done || (k === n && s === 0) || (s >= 2 && k === n - 1)) m.push(...empty("rest", "rest", Y.rest, "None"));
      else if (s === 1) m.push(...empty("rest", "rest", Y.rest, "odneto"));
      else part("rest", range(s ? k + 1 : k, n));
      // node: postoji samo unutar kruga.
      if (s === 1) part("node", range(k, n), { look: (i) => (i === k ? "active" : "idle") });
      if (s === 2) part("node", [k], { end: null, look: () => "active" });
      if (s === 3) part("node", down(0, k + 1), { cols: range(0, k + 1), end: k + 1, look: (i) => (i === k ? "active" : "seen") });
      // reversed: novi čvor uvek staje u prvu kolonu, ispred ostalih.
      if (s === 3) m.push(...empty("reversed", "reversed", Y.reversed, "odneto"));
      else if (k === 0) m.push(...empty("reversed", "reversed", Y.reversed, "None"));
      else part("reversed", down(0, k), { cols: range(0, k), end: k, look: (i) => (f.done || (s === 0 && i === k - 1) ? "found" : "seen") });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ko se prvi skine i stavi na gomilu, ostane na dnu. Ovde je gomila sama lista: svaki nov čvor staje ispred dosad skinutih. Kad se skinu svi, redosled je obrnut. To je postupak ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")}, i pojavljuje se kao deo mnogih težih zadataka.</p>`],
      ["Ko je vlasnik u svakom koraku", `
        <p>Primer je krug u kom se obrađuje čvor 2 iz liste 1 → 2 → 3. Crta znači da je promenljiva odneta i da je kompajler ne da čitati:</p>
        <table><thead><tr><th>posle reda</th><th>${code("rest")}</th><th>${code("node")}</th><th>${code("reversed")}</th></tr></thead><tbody>
        <tr><td>početak kruga</td><td>2 → 3</td><td></td><td>1</td></tr>
        <tr><td>${code("while let Some(mut node) = rest")}</td><td>—</td><td>2 → 3</td><td>1</td></tr>
        <tr><td>${code("rest = node.next.take()")}</td><td>3</td><td>2</td><td>1</td></tr>
        <tr><td>${code("node.next = reversed")}</td><td>3</td><td>2 → 1</td><td>—</td></tr>
        <tr><td>${code("reversed = Some(node)")}</td><td>3</td><td>—</td><td>2 → 1</td></tr></tbody></table>
        <p>U svakom redu su sva tri čvora, svaki tačno jednom. Zato nijedan ne može da se izgubi.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga važi: u ${code("reversed")} su skinuti čvorovi obrnutim redom, a u ${code("rest")} ostali polaznim redom. Krug premesti jedan čvor i to ostane tačno. Na kraju je ${code("rest")} prazna, pa je u ${code("reversed")} cela lista, obrnuta.</p>`],
      ["Šta ako se redovi zamene", `
        <p>Ako bi ${code("node.next = reversed")} došlo prvo, stari sadržaj polja ${code("next")}, dakle ceo ostatak, bio bi prepisan i odmah oslobođen. U jeziku C bi se taj program preveo i izgubio listu. Ni Rust ovde ne pomaže: zamenjeni redovi se prevode. ${code("take")} tada vrati ono što je malopre upisano, a u prvom krugu je to ${code("None")}. Petlja odmah stane, i od cele liste ostane samo prvi čvor.</p>
        <p>Drugačije je ako se red sa ${code("rest")} potpuno zaboravi. Petlja ga je odnela, pa na početku sledećeg kruga nema šta da pročita, i to je greška pri prevođenju. Pokazana je na stranici ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan krug po čvoru, sa jednim čitanjem i jednim upisivanjem polja ${code("next")}. Za 5.000 čvorova je to 5.000 krugova.</p>
        <p><b>Memorija, O(1)</b>: tri adrese. Ništa se ne zauzima i ne oslobađa, pa dužina liste nije ograničena: na stack-u od 2 MB je provereno sa skoro četiri miliona čvorova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(mut node) = rest")} <b>odnese</b> vrednost iz ${code("rest")}, jer ${code("Box")} nije tip koji se kopira. Promenljiva sme ponovo da se koristi čim dobije novu vrednost, a to je već sledeći red. Vidi ${concept("while-let", "while let")}.</li>
        <li>${concept("take", "take")} ostavi ${code("None")} u čvoru, pa je on u drugom koraku zaista sam.</li>
        <li>${code("mut node")} je potrebno zbog upisa u ${code("node.next")}. Sam ${code("Box")} ostaje isti, menja se njegov sadržaj.</li>
        <li>Moglo je kraće: ${code("rest = std::mem::replace(&amp;mut node.next, reversed)")} radi drugi i treći korak odjednom. Vidi ${concept("mem-replace", "mem::replace")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 206, title: "Reverse Linked List", difficulty: "Lako", url: "https://leetcode.com/problems/reverse-linked-list/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: povezane liste su retke, a za Vec postoji gotova metoda reverse i čitanje unazad sa rev",
      summary: "Obrni povezanu listu i vrati njen novi početak.",
      topics: ["Linked list", "Recursion"],
      techniques: ["In-place modification", "Reversing a linked list", "Auxiliary array", "Recursion"],
      structures: ["Linked list", "Vec"],
      rust: ["&mut Option", "as_deref_mut", "let else", "Option::insert", "Option<Box<T>>", "rev", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 26 }],
      presets: [
        { label: "Pet čvorova", values: { v: "3, 8, 1, 6, 4" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 2", values: { v: "1, 2" } },
        { label: "LeetCode 3: prazna lista", values: { v: "" } },
        { label: "Jedan čvor", values: { v: "7" } },
        { label: "Jednake vrednosti i krajnosti", values: { v: "-5000, 2, 2, 5000" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 5000) throw new Error(`lista: „${t}“ nije broj od −5000 do 5000.`); return +t; });
        if (v.length > 7) throw new Error("lista: za prikaz treba najviše 7 čvorova.");
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * 8) }, () => (rnd() < 0.1 ? (rnd() < 0.5 ? -5000 : 5000) : Math.floor(rnd() * 41) - 20)) }),
      /** Nezavisno od scena: i-ta vrednost rezultata je i-ta od kraja ulaza. */
      valid: ({ v }, ans) => ans.length === v.length && ans.every((x, i) => x === v[v.length - 1 - i]),
    },
    scenes: [task, array, recursive, loop],
    compare: {
      nLabel: "dužina liste", race: [10, 100, 1000, 5000],
      layouts: [["in_order", "čvorovi redom u memoriji"], ["scattered", "čvorovi razbacani"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulaza i oslobađanje rezultata se ne mere, a oslobađanje pomoćnog niza se meri.",
      verdictTitle: "Izabrano: petlja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 100) / 10);
        const a = at("in_order", 5000), b = at("scattered", 5000), s = at("in_order", 10), names = { in_order: "redom", scattered: "razbacano" };
        const loses = Object.keys(names).flatMap((l) => bench[l].flatMap((r) => { const best = Math.min(r.values_in_array, r.recursive); return best < r.iterative * 0.97 ? [`${names[l]}, n = ${num(r.n)} (${Math.round((1 - best / r.iterative) * 100)} %)`] : []; }));
        return `<p>Ista složenost vremena kao ostala, ali bez dodatne memorije, i sa najmanje posla po čvoru. Za 5.000 čvorova, koliko zadatak najviše dozvoljava, traje ${us(a.iterative)} µs kad su čvorovi redom u memoriji, i ${us(b.iterative)} µs kad su razbacani.</p>
        <ul><li><b>Zašto ne preko niza:</b> kroz listu prolazi dvaput, i uz to puni niz. Za 5.000 čvorova traje ${x(a.values_in_array, a.iterative)} puta duže, a za 10 čvorova, gde preteže zauzimanje memorije, ${x(s.values_in_array, s.iterative)} puta.</li>
        <li><b>Zašto ne rekurzija:</b> za svaki čvor otvori i zatvori poziv. Za 5.000 čvorova traje ${x(a.recursive, a.iterative)} puta duže, a kod razbacanih ${x(b.recursive, b.iterative)} puta. Uz to joj je dužina liste ograničena veličinom steka.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Tri mesta za isti podatak", `
          <p>Lista se čita samo unapred, a za obrnut redosled negde mora da se pamti put nazad:</p>
          <table><thead><tr><th>rešenje</th><th>put nazad pamti</th><th>šta se menja</th></tr></thead><tbody>
          <tr><td>preko niza</td><td>niz vrednosti</td><td>brojevi u čvorovima</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>strelice</td></tr>
          <tr><td>petlja</td><td>sama već okrenuta lista</td><td>strelice</td></tr></tbody></table>
          <p>Petlja ne traži memoriju zato što put nazad upisuje u polja ${code("next")}, koja ionako postoje i upravo se oslobađaju.</p>`],
        ["Zašto razbacani čvorovi koštaju", `
          <p>Adresa sledećeg čvora se zna tek kad se tekući pročita. Kad su čvorovi jedan do drugog, procesor sledeći već ima u brzoj memoriji. Kad su razbacani, čeka ga. Lista koja se u programu dugo menja izgleda kao drugi raspored, a lista napravljena odjednom kao prvi. Zato je niz, ${code("Vec")}, skoro uvek brži izbor od povezane liste.</p>`],
        ["Koliko duga lista sme da bude", `
          <p>Zadatak staje na 5.000. Izmereno je dokle se može na ovom računaru, sa rustc 1.91.1; brojke zavise od verzije prevodioca:</p>
          <table><thead><tr><th>šta se radi</th><th>optimizovano, 2 MB</th><th>optimizovano, 8 MB</th><th>bez optimizacije, 2 MB</th></tr></thead><tbody>
          <tr><td>rekurzivno rešenje</td><td>oko 43.000</td><td>oko 174.000</td><td>oko 16.000</td></tr>
          <tr><td>samo oslobađanje cele liste</td><td>oko 65.000</td><td>oko 262.000</td><td>oko 21.700</td></tr></tbody></table>
          <p>Petlja obrne i listu od nekoliko miliona čvorova, ali takvu listu posle treba i osloboditi čvor po čvor. Obično brisanje je i samo rekurzivno. Vidi ${concept("drop", "Drop")}.</p>`],
        ["Gde se ovo koristi dalje", `
          <ul><li><a href="../leetcode_0092_reverse_list_2/index.html#isecanje">Reverse Linked List II</a>: obrće se samo deo, pa treba popraviti i dve granične strelice.</li>
          <li><a href="../leetcode_0025_reverse_k_group/index.html#u_mestu">Reverse Nodes in k-Group</a>: isto, za svaku grupu od k čvorova.</li>
          <li><a href="../leetcode_0234_palindrome_linked_list/index.html#polovina">Palindrome Linked List</a>: obrne se jedna polovina, pa se uporedi sa drugom.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista je u tvom vlasništvu:</b> petlja.</li>
          <li><b>Treba samo pročitati unazad, a lista mora da ostane ista:</b> vrednosti u niz, pa ${concept("rev", "rev")}.</li>
          <li><b>Podaci su u nizu:</b> ${code("values.reverse()")}. Vidi ${concept("swap-i-reverse", "swap i reverse")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek čvorova.</b> Svi čvorovi se stave u ${code("Vec")}, pa se skidaju sa vrha. Isti redosled događaja kao kod rekurzije, samo što čvorovi čekaju u nizu, a ne u pozivima. Prikazan je u <a href="../leetcode_0092_reverse_list_2/index.html#stek">zadatku 92</a>.</li>
          <li><b>Nova lista od kopija.</b> Ista petlja, ali sa zauzimanjem memorije za svaki čvor.</li>
          <li><b>Rekurzija koja svaki put traži kraj.</b> Kraća je za pisanje, ali kvadratna.</li></ul>`],
      ],
    },
  });
})();
