// Reorder List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84, MOST = 8;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazno");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redosled mesta posle preuređenja: 0, n − 1, 1, n − 2, … */
  const order = (n) => { const out = []; for (let lo = 0, hi = n - 1; lo <= hi; lo++, hi--) { out.push(lo); if (hi > lo) out.push(hi); } return out; };
  const pick = (v, ids) => ids.map((i) => v[i]);

  // ---------- zajedničko crtanje ----------
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const spot = (key, i, len, y, t, state = "active") => mark.pointer(key, mid(i, len), y, t, { down: true, state });
  /** Povezani čvorovi od mesta `at`; `ids` su redni brojevi u polaznoj listi, pa čvor čuva ključ dok putuje. */
  function chain(v, ids, at, y, state = () => "idle", { none = false, links = true } = {}) {
    const len = v.length, m = [];
    ids.forEach((n, i) => {
      m.push(mark.cell("a" + n, X(at + i, len), y, CW, CH, v[n], { size: String(v[n]).length > 3 ? 16 : 19, state: state(n), sub: `#${n}` }));
      if (links && (i + 1 < ids.length || none)) m.push(mark.link("al" + n, X(at + i, len) + CW + 4, y + CH / 2, X(at + i + 1, len) - 5, y + CH / 2, { arrow: true }));
    });
    if (none && links) m.push(mark.cell(`none${y}`, X(at + ids.length, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 200, fromLeft: true,
    lead: "Lista L0 → L1 → … → Ln treba da postane L0 → Ln → L1 → Ln−1 → L2 → …: naizmenično jedan sa početka, jedan sa kraja. Premeštaju se čvorovi; vrednosti u njima ne smeju da se menjaju.",
    frames({ v }) {
      const n = v.length, out = order(n), f = [];
      f.push({ ids: range(0, n), say: `Lista je ${arrows(v)}. Ispod svakog čvora je njegovo polazno mesto.` });
      f.push({ ids: range(0, n), on: true, say: `Uzima se naizmenično: prvi, poslednji, drugi, pretposlednji… Mesta po redu: ${out.map((i) => "#" + i).join(", ")}.` });
      f.push({ ids: out, on: true, answer: pick(v, out), say: `Rezultat je ${arrows(pick(v, out))}. ${n % 2 ? `Lista ima neparan broj čvorova, pa na kraj staje srednji, #${(n - 1) / 2}.` : `Lista ima paran broj čvorova, pa poslednji ostaje #${n / 2}, prvi iz zadnje polovine.`} Funkcija ništa ne vraća: menja listu na mestu.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, half = Math.ceil(n / 2);
      return [counter(f.answer ? "posle" : "pre"), ...chain(v, f.ids, 0, 80, (i) => (!f.on ? "idle" : i < half ? "active" : "compare"), { none: true })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Red ljudi se presloži tako da posle prvog stoji poslednji, pa drugi, pa pretposlednji, i tako do sredine. Kao da se red preseče na pola, zadnja polovina okrene, pa se polovine isprepliću kao karte.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4        ->  1 → 4 → 2 → 3
1 → 2 → 3 → 4 → 5    ->  1 → 5 → 2 → 4 → 3</pre>`],
      ["Šta je teško", `
        <p>U nizu bi ovo bila petlja sa dva indeksa, ${code("i")} i ${code("n − 1 − i")}. Lista nema pristup po indeksu i ne ide unazad: do poslednjeg čvora se stiže samo prolaskom kroz sve ostale. Rešenja se razlikuju po tome kako dolaze do kraja: pamćenjem svih čvorova, ponovnim hodanjem, ili okretanjem zadnje polovine.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 50.000.</li>
        <li>Vrednosti su od 1 do 1.000.</li>
        <li><b>Vrednosti u čvorovima ne smeju da se menjaju</b>, samo veze. Zato prepisivanje vrednosti nije dozvoljeno rešenje; testovi u ${code("lib.rs")} proveravaju i adrese čvorova.</li></ul>
        <p>Potpis je ${code("fn reorder_list(head: &amp;mut Option&lt;Box&lt;ListNode&gt;&gt;)")}: lista se menja na mestu, ništa se ne vraća.</p>`],
    ],
  };

  // ---------- 1. red sa dva kraja ----------
  const deque = {
    id: "red", tab: "1. Red sa dva kraja", name: "Red sa dva kraja", file: "deque", title: "Svi čvorovi u red, pa naizmenično sa krajeva", height: 290, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Lista se rastavi i svi čvorovi odu u VecDeque, red u koji se može ući i iz kog se može izaći sa oba kraja. Zatim se lista ponovo slaže: jedan sa prednjeg kraja, jedan sa zadnjeg.",
    pro: "Pravo iz opisa zadatka; nema računa sa sredinom", con: "Niz adresa za sve čvorove: za 50.000 čvorova oko 400 KB",
    why: [["Prednost", "Pristup sa oba kraja je ono što listi fali, i red ga daje."], ["Mana", "Memorija raste sa listom, a čvorovi već drže sve što treba."]],
    frames({ v }) {
      const n = v.length, f = [], out = order(n);
      f.push({ phase: 1, taken: 0, hl: ["let mut rest = head.take();"], say: `${code("head.take()")} preuzme celu listu, a u ${code("head")} ostane ${code("None")}. Tu će se slagati rezultat.` });
      for (let i = 1; i <= n; i++) f.push({ phase: 1, taken: i, now: i - 1, hl: ["nodes.push_back(node);"], say: i === 1 ? `Čvor ${v[0]} se odvoji od ostatka (${code("next.take()")}) i ode na kraj reda. Svaki čvor u redu stoji sam.` : `${v[i - 1]} ide na kraj reda.${i === n ? " Lista je rastavljena." : ""}` });
      for (let k = 1; k <= n; k++) f.push({ phase: 2, placed: k, now: out[k - 1], hl: [k % 2 ? "nodes.pop_front()" : "nodes.pop_back()", "slot = &mut slot.insert(node).next;"], say: k === 1 ? `Sa prednjeg kraja izlazi ${v[out[0]]} i staje u ${code("head")}. ${code("insert")} vrati referencu na njega, pa je sledeće prazno mesto njegov ${code("next")}.` : k === 2 ? `Sad sa zadnjeg kraja: ${v[out[1]]}, polazni poslednji. Krajevi se smenjuju.` : `${k % 2 ? "Spreda" : "Pozadi"}: ${v[out[k - 1]]}.` });
      f.push({ phase: 2, placed: n, done: true, answer: pick(v, out), hl: ["let Some(node) = node else { break };"], say: `Red je prazan, pa petlja staje. Poslednji postavljeni čvor već ima ${code("next = None")} iz reda. Rezultat je ${arrows(pick(v, out))}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, out = order(n);
      const m = [counter(f.done ? "gotovo" : f.phase === 1 ? "1. rastavi listu u red" : "2. slaži naizmenično sa krajeva"), label("h", 66, "head"), label("q", 168, "nodes")];
      if (f.phase === 1) {
        m.push(...chain(v, range(f.taken, n), f.taken, 80, () => "idle", { none: true }));
        m.push(...chain(v, range(0, f.taken), 0, 182, (i) => (i === f.now ? "active" : "seen"), { links: false }));
      } else {
        m.push(...chain(v, out.slice(0, f.placed), 0, 80, (i) => (f.done || i !== f.now ? "found" : "active"), { none: f.done }));
        const left = out.slice(f.placed);
        m.push(...left.map((i) => mark.cell("a" + i, X(i, n), 182, CW, CH, v[i], { size: 19, state: "seen", sub: `#${i}` })));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Listi fale dve stvari: pristup kraju i hod unazad. ${concept("vecdeque", "VecDeque")} ima obe: ${code("pop_front")} i ${code("pop_back")} su O(1). Čvorovi se prebace u red, a zatim se lista ponovo složi tačno onako kako zadatak opisuje.</p>`],
      ["Zašto je tačno", `
        <p>U redu su čvorovi polaznim redom. Naizmenično uzimanje sa krajeva daje #0, #n−1, #1, #n−2… Kad se krajevi sretnu, red je prazan i svaki čvor je postavljen tačno jednom. Čvorovi su isti, samo im se menja ${code("next")}, pa vrednosti ostaju netaknute.</p>`],
      ["Mesto umesto prethodnika", `
        <p>${code("slot")} je mesto u koje staje sledeći čvor: prvo ${code("head")}, zatim ${code("next")} poslednjeg postavljenog. Isti oblik kao u <a href="../leetcode_0092_reverse_list_2/index.html#stek">Reverse Linked List II</a>. Prvi čvor nema poseban slučaj. Vidi ${concept("mut-option", "&amp;mut Option")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom u red i jednom iz njega.</p>
        <p><b>Memorija, O(n).</b> Osam bajtova po čvoru, plus rast reda: za 50.000 čvorova oko 400 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U redu su ${code("Box&lt;ListNode&gt;")}, dakle adrese; čvorovi se ne premeštaju u memoriji.</li>
        <li>Pre ulaska u red čvoru se ispražni ${code("next")}, inače bi vukao ostatak liste za sobom. Vidi ${concept("take", "take")}.</li>
        <li>${code("Option::insert")} upiše čvor i vrati referencu na njega. Vidi ${concept("option-insert", "Option::insert")}.</li></ul>`],
    ],
  };

  // ---------- 2. premeštanje poslednjeg ----------
  const moveLast = {
    id: "poslednji", tab: "2. Premeštanje poslednjeg", name: "Premeštanje poslednjeg", file: "move_last", title: "Posle svakog čvora, umetni trenutno poslednji", height: 200, fromLeft: true,
    time: "O(n²)", space: "O(1)",
    lead: "Ne pamti se ništa. Iza prvog čvora se umetne trenutno poslednji čvor liste; iza sledećeg starog čvora opet trenutno poslednji, i tako do sredine. Do kraja se svaki put hoda.",
    pro: "Bez memorije i bez ijednog pomoćnog niza", con: "Kvadratno: za 10.000 čvorova 25 miliona koraka do kraja",
    why: [["Prednost", "Svaki korak je jasan i lista je uvek ispravna."], ["Mana", "Hod do kraja se ponavlja n/2 puta."]],
    frames({ v }) {
      const n = v.length, f = [], ids = range(0, n);
      let at = 0, walked = 0;
      for (;;) {
        if (at + 2 >= n) { f.push({ ids: [...ids], at: at < n ? at : null, walked, done: true, answer: pick(v, ids), hl: ["if tail.is_none() {"], say: `${at < n ? `Iza ${v[ids[at]]} ` : "Iza "}${at + 1 < n ? "je samo jedan čvor" : "nema čvorova"}, pa nema šta da se premesti. Ukupno ${steps(walked)} do kraja. Rezultat je ${arrows(pick(v, ids))}.` }); return f; }
        const hop = n - 2 - at;
        walked += hop;
        f.push({ ids: [...ids], at, last: ids[n - 1], walked, hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: `${code("at")} je na ${v[ids[at]]}. Do poslednjeg čvora, ${v[ids[n - 1]]}, ima ${steps(hop)} od ${code("node.next")}. ${f.length ? "Hod ponovo kreće ispočetka, jer lista ne pamti gde joj je kraj." : "Hod ide preko mesta, jer poslednji treba odvojiti od pretposlednjeg."}` });
        const last = ids.pop();
        ids.splice(at + 1, 0, last);
        f.push({ ids: [...ids], at, moved: last, walked, hl: ["last.next = node.next.take();", "at = node.next.insert(last).next.as_deref_mut();"], say: `${v[last]} se odvoji sa kraja i umetne odmah iza ${v[ids[at]]}. Sledeći stari čvor je iza njega, ${v[ids[at + 2]] ?? "nema ga"}.` });
        at += 2;
      }
    },
    draw(f, { v }) {
      const n = v.length;
      const m = [counter(f.done ? `gotovo, koraka do kraja: ${f.walked}` : `koraka do kraja: ${f.walked}`), ...chain(v, f.ids, 0, 90, (i) => (f.done ? "found" : i === f.last ? "compare" : i === f.moved ? "found" : f.ids.indexOf(i) < (f.at ?? n) + (f.moved != null ? 2 : 0) ? "seen" : "idle"), { none: true })];
      if (f.at != null && !f.done) m.push(spot("at", f.at, n, 78, "at"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Rezultat se gradi s leva na desno, u samoj listi. Posle svakog starog čvora iz prednjeg dela dolazi čvor koji je u tom trenutku poslednji. Kad se on premesti, poslednji postaje njegov prethodnik, a to je baš sledeći koji treba.</p>`],
      ["Zašto je tačno", `
        <p>Posle k premeštanja važi: prvih 2k čvorova su #0, #n−1, #1, #n−2, … #k−1, #n−k, a iza njih stoje #k, #k+1, …, #n−k−1 polaznim redom. Sledeći korak uzme poslednji od njih, #n−k−1, i stavi ga iza #k. Petlja staje kad iza trenutnog čvora ostane manje od dva čvora.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> k-ti hod pravi oko n − 2k koraka, ukupno oko n²/4. Za 50.000 čvorova to je 625 miliona koraka kroz listu, više od sekunde po pozivu; zato merenje za 50.000 nije pušteno.</p>
        <p><b>Memorija, O(1).</b> Nekoliko referenci.</p>`],
      ["Gde je ovo dobro", `
        <p>Za vrlo kratke liste: za tri čvora je u merenju najbrže, jer ne radi ništa osim premeštanja. Već za deset čvorova je sporije od trećeg rešenja, a za 30 i od reda.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Hod do kraja ide preko <b>mesta</b> (${code("&amp;mut Option")}), ne preko čvora: poslednji se odvoji jednim ${code("take")}, bez pamćenja pretposlednjeg. Vidi ${concept("mut-option", "&amp;mut Option")}.</li>
        <li>${code("node.next.insert(last)")} upiše čvor i vrati referencu na njega, pa se odmah ide na njegov ${code("next")}. Vidi ${concept("option-insert", "Option::insert")}.</li>
        <li>${code("is_some_and")} u uslovu hoda: ima li čvor na ovom mestu sledećeg? Vidi ${concept("is-some-and-i-is-none-or", "is_some_and i is_none_or")}.</li></ul>`],
    ],
  };

  // ---------- 3. preseci, obrni, isprepleti ----------
  const split = {
    id: "preplitanje", tab: "3. Preseci, obrni, isprepleti", name: "Preseci, obrni, isprepleti", file: "split_reverse", best: true, technique: ["Two pointers", "Reversing a linked list"], title: "Zadnja polovina naopako, pa kao karte", height: 330, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Lista se preseče na pola. Zadnja polovina se obrne, pa joj je prvi čvor polazni poslednji. Zatim se polovine isprepliću: jedan iz prednje, jedan iz obrnute.",
    pro: "O(n) bez ikakve memorije; najbrže od dužine 10 do 10.000", con: "Tri prolaza i tri mala postupka umesto jednog",
    why: [["Prednost", "Obrtanje daje „hod unazad“ bez pamćenja."], ["Mana", "Više koda za proveru: sredina, obrtanje, preplitanje."]],
    frames({ v }) {
      const n = v.length, f = [], half = Math.ceil(n / 2);
      f.push({ phase: 1, hl: ["length += 1;"], say: `Prvi prolaz samo broji, referencom za čitanje: lista ima ${n} ${plural(n, "čvor", "čvora", "čvorova")}. Prednja polovina zadržava sredinu, pa ima ${half}.` });
      f.push({ phase: 1, slot: half - 1, hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: `${code("slot")} ide ${steps(half)} od ${code("head")} i staje na polje ${code("next")} čvora ${v[half - 1]}. Tu se seče.` });
      f.push({ phase: 2, moved: 0, hl: ["let mut rest = slot.take();"], say: `Rez: ${code("take")} odnese ${arrows(v.slice(half))}, a prednja polovina se sada završava na ${v[half - 1]}.` });
      for (let k = 1; k <= n - half; k++) f.push({ phase: 2, moved: k, now: half + k - 1, hl: ["rest = node.next.take();", "node.next = back;", "back = Some(node);"], say: k === 1 ? `Obrtanje: ${v[half]} se skine sa ostatka i staje ispred dosad obrnutih (još nema nikog). Ostatak je prvo sačuvan u ${code("rest")}, pa tek onda se strelica okreće.` : `${v[half + k - 1]} staje ispred ${v[half + k - 2]}.${k === n - half ? " Zadnja polovina je obrnuta: na početku je polazni poslednji čvor." : ""}` });
      for (let k = 1; k <= n - half; k++) f.push({ phase: 3, pairs: k, now: n - k, hl: ["back = other.next.take();", "other.next = node.next.take();", "front = node.next.insert(other).next.as_deref_mut();"], say: k === 1 ? `Preplitanje: ${v[n - 1]} se skine sa obrnute polovine i umetne iza ${v[0]}. Ono što je bilo iza ${v[0]} prelazi iza njega, pa se ništa ne gubi.` : `${v[n - k]} ide iza ${v[k - 1]}.` });
      const out = pick(v, order(n));
      f.push({ phase: 3, pairs: n - half, done: true, answer: out, hl: ["let Some(mut other) = back else { break };"], say: `Obrnuta polovina je prazna, pa petlja staje. ${n % 2 ? `Na kraju ostaje srednji čvor, ${v[half - 1]}, sa ${code("next = None")} od reza.` : ""} Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, half = Math.ceil(n / 2);
      const m = [counter(f.done ? "gotovo" : ["", "1. izbroj i nađi sredinu", "2. iseci i obrni zadnju polovinu", "3. isprepleti"][f.phase]), label("h", 56, "head")];
      if (f.phase === 1) {
        m.push(...chain(v, range(0, n), 0, 70, (i) => (i < half ? "active" : "compare"), { none: true }));
        if (f.slot != null) m.push(spot("slot", f.slot, n, 64, "slot"));
        return m;
      }
      if (f.phase === 2) {
        m.push(...chain(v, range(0, half), 0, 70, () => "active", { none: true }), label("r", 152, "rest"), label("b", 242, "back"));
        m.push(...chain(v, range(half + f.moved, n), half + f.moved, 166, () => "compare", { none: true }));
        m.push(...chain(v, range(half, half + f.moved).reverse(), n - f.moved, 256, (i) => (i === f.now ? "found" : "seen"), { none: true }));
        return m;
      }
      const done = order(n).slice(0, 2 * f.pairs), ids = [...done, ...range(f.pairs, half)];
      m.push(...chain(v, ids, 0, 70, (i) => (f.done || done.includes(i) ? (i === f.now && !f.done ? "active" : "found") : "idle"), { none: true }), label("b", 242, "back"));
      m.push(...chain(v, range(half, n - f.pairs).reverse(), half + f.pairs, 256, () => "seen", { none: true }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pogledaj rezultat kao dve liste: prednja polovina #0, #1, #2… i zadnja polovina čitana unazad, #n−1, #n−2… Rezultat je njihovo ${concept("preplitanje", "preplitanje")}. Zadnja polovina unazad je upravo ${concept("obrtanje-povezane-liste", "obrnuta lista")}. Dakle tri poznata postupka zaredom: nađi sredinu, obrni, isprepleti.</p>`],
      ["Zašto je tačno", `
        <p>Prednja polovina ima ⌈n/2⌉ čvorova, zadnja ⌊n/2⌋. Posle obrtanja zadnja počinje sa #n−1. Preplitanje stavlja k-ti obrnuti iza k-tog prednjeg, pa se dobija #0, #n−1, #1, #n−2… Kad je n neparno, srednji čvor ostaje poslednji i već ima ${code("None")} od reza; zato prednja polovina zadržava sredinu.</p>`],
      ["Sredina: brojanje ili spori i brzi", `
        <p>Uobičajeno se sredina traži ${concept("spori-i-brzi-pokazivac", "sporim i brzim pokazivačem")}. U Rustu to ne štedi ništa: pokazivači samo čitaju, pa se do mesta reza ionako ide još jednom promenljivom referencom. Brojanje pa hod do sredine pravi isti broj koraka (n + n/2) i jednostavnije je.</p>`],
      ["Zamke", `
        <ul><li><b>Sredina na pogrešnoj strani.</b> Ako zadnja polovina dobije srednji čvor, posle preplitanja on ostaje iza poslednjeg prednjeg i mora posebno da se zakači.</li>
        <li><b>Zaboravljen rez.</b> Bez ${code("take")} prednja polovina i dalje vodi u zadnju, pa se pri preplitanju pravi krug.</li>
        <li><b>Redosled dodela.</b> Ostatak mora da se sačuva pre nego što se strelica okrene, i u obrtanju i u preplitanju.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Brojanje n, hod do sredine n/2, obrtanje n/2, preplitanje n/2 koraka: ukupno 2,5n. Za 50.000 čvorova 125.000 koraka.</p>
        <p><b>Memorija, O(1).</b> Nekoliko referenci.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Brojanje ide preko ${code("as_deref")} (čitanje), a rez preko ${code("&amp;mut Option")}: prvo sve pročitaj, pa tek onda menjaj. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>${code("length.div_ceil(2)")} je ⌈n/2⌉ bez rizika od greške za jedan.</li>
        <li>${code("let Some(mut other) = back else { break };")} uzima sledeći obrnuti čvor ili završava petlju. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("node.next.insert(other)")} upiše čvor i vrati referencu na njega, pa je sledeći prednji odmah na dohvat. Vidi ${concept("option-insert", "Option::insert")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 143, title: "Reorder List", difficulty: "Srednje", url: "https://leetcode.com/problems/reorder-list/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: u nizu je to petlja sa dva indeksa; povezane liste se u Rustu retko prave ručno",
      summary: "Preuredi listu naizmenično sa početka i sa kraja, premeštanjem čvorova.",
      topics: ["Linked list", "Interleaving"],
      techniques: ["Two pointers", "In-place modification", "Reversing a linked list"],
      structures: ["Linked list", "VecDeque"],
      rust: ["&mut Option", "as_mut and as_ref", "is_some_and and is_none_or", "let else", "Option::insert", "Option<Box<T>>", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 20 }],
      presets: [
        { label: "Neparna dužina", values: { v: "4, 8, 15, 16, 23, 42, 7" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4" } },
        { label: "LeetCode 2", values: { v: "1, 2, 3, 4, 5" } },
        { label: "Dva čvora", values: { v: "7, 8" } },
        { label: "Jedan čvor", values: { v: "9" } },
        { label: "Iste vrednosti", values: { v: "3, 3, 3, 3, 3, 3" } },
        { label: "Osam čvorova", values: { v: "1, 2, 3, 4, 5, 6, 7, 8" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t) || +t < 1 || +t > 1000) throw new Error(`lista: „${LC.esc(t)}“ nije broj od 1 do 1.000.`); return +t; });
        if (!v.length) throw new Error("lista: treba bar jedan čvor.");
        if (v.length > MOST) throw new Error(`lista: za prikaz treba najviše ${MOST} čvorova.`);
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: 1 + Math.floor(rnd() * MOST) }, () => 1 + Math.floor(rnd() * (rnd() < 0.3 ? 3 : 1000))) }),
      /** Nezavisno od scena: na mestu 2k je k-ti od početka, na 2k + 1 k-ti od kraja. */
      valid: ({ v }, ans) => ans.length === v.length && ans.every((x, i) => x === (i % 2 ? v[v.length - 1 - (i - 1) / 2] : v[i / 2])),
    },
    scenes: [task, deque, moveLast, split],
    compare: {
      nLabel: "dužina liste", race: [3, 10, 30, 100, 1000, 10000, 50000],
      layouts: [["random", "slučajne vrednosti"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje i oslobađanje liste se ne mere. Premeštanje poslednjeg se za 50.000 čvorova ne meri: jedan poziv bi trajao više od sekunde.",
      verdictTitle: "Izabrano: preseci, obrni, isprepleti",
      verdict(bench, num) {
        const at = (n) => bench.random.find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const pct = (a, b) => Math.round((a / b - 1) * 100);
        const big = at(50000), mid = at(10000), small = at(3), ten = at(1000);
        const loses = bench.random.flatMap((r) => { const best = Math.min(r.deque, r.move_last ?? Infinity); return best < r.split_reverse * 0.97 ? [`n = ${num(r.n)} (${pct(r.split_reverse, best)} %)`] : []; });
        return `<p>Jedino rešenje sa O(n) vremena i O(1) memorije. Za 50.000 čvorova, koliko zadatak najviše dozvoljava, traje ${us(big.split_reverse)} µs.</p>
        <ul><li><b>Zašto ne red sa dva kraja:</b> ista složenost vremena, ali O(n) memorije, i sporije za skoro sve dužine: za 10.000 čvorova ${us(mid.deque)} prema ${us(mid.split_reverse)} µs. Za 50.000 je razlika najmanja (${us(big.deque)} prema ${us(big.split_reverse)} µs): čvorovi tada više ne staju u keš, i oba rešenja najviše vremena čekaju memoriju.</li>
        <li><b>Zašto ne premeštanje poslednjeg:</b> kvadratno. Za 1.000 čvorova ${x(ten.move_last, ten.split_reverse)} puta sporije, a za 10.000 ${us(mid.move_last)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za vrlo kratke liste ili najduže liste: ${loses.join("; ")}. Za tri čvora premeštanje poslednjeg traje ${us(small.move_last)} µs, jer ne broji i ne obrće.` : "ni na jednoj merenoj dužini nije sporije za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Tri načina da se dođe do kraja liste", `
          <table><thead><tr><th>rešenje</th><th>kraj liste dobija</th><th>memorija</th></tr></thead><tbody>
          <tr><td>red sa dva kraja</td><td>${code("pop_back")} iz niza adresa</td><td>O(n)</td></tr>
          <tr><td>premeštanje poslednjeg</td><td>hodom od trenutnog čvora, svaki put</td><td>O(1)</td></tr>
          <tr><td>preseci, obrni, isprepleti</td><td>obrtanjem: kraj postaje početak</td><td>O(1)</td></tr></tbody></table>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0092_reverse_list_2/index.html#isecanje">Reverse Linked List II</a> obrće deo liste istim postupkom.</li>
          <li><a href="../leetcode_0021_merge_two_lists/index.html">Merge Two Sorted Lists</a> spaja dve liste po vrednosti; ovde se spajaju naizmenično, bez poređenja.</li></ul>`],
        ["Kada koje rešenje", `
          <ul><li><b>Podaci su u nizu:</b> nova lista iz dva indeksa, ${code("i")} i ${code("n − 1 − i")}; povezana lista ne treba.</li>
          <li><b>Lista je tvoja i sme da se menja:</b> preseci, obrni, isprepleti.</li>
          <li><b>Kod treba da bude očigledan, a memorija nije problem:</b> red sa dva kraja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prepisivanje vrednosti.</b> Prepiši vrednosti u niz i upiši ih nazad redom. Brzo i kratko, ali zadatak izričito zabranjuje menjanje vrednosti.</li>
          <li><b>Stek samo zadnje polovine.</b> Ista ideja kao red, sa upola manje memorije; i dalje O(n).</li>
          <li><b>Rekurzija koja vraća čvor sa kraja.</b> U drugim jezicima drži pokazivač na prednji čvor dok se vraća sa kraja. U Rustu traži dve promenljive reference u istu listu, dakle ${code("unsafe")}, a uz to O(n) steka.</li>
          <li><b>Spori i brzi pokazivač za sredinu.</b> Isti broj koraka kao brojanje; objašnjeno u trećem rešenju.</li></ul>`],
      ],
    },
  });
})();
