// Add Two Numbers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, STEP = 82, X0 = 96;
  const X = (c) => X0 + c * STEP;
  const WEIGHT = ["×1", "×10", "×100", "×1.000", "×10⁴", "×10⁵", "×10⁶", "×10⁷"];
  const arrowList = (d) => `<code>${d.join(" → ")}</code>`;
  const asNumber = (d) => [...d].reverse().join("");
  const total = ({ a, b }) => [...(BigInt(asNumber(a)) + BigInt(asNumber(b))).toString()].reverse().map(Number);

  /** Sabiranje po kolonama: za svaku a, b (ili undefined), ulazni prenos, zbir, cifra, izlazni prenos. */
  function columns({ a, b }) {
    const out = [];
    for (let i = 0, c = 0; i < a.length || i < b.length || c; i++) {
      const sum = (a[i] ?? 0) + (b[i] ?? 0) + c;
      out.push({ i, a: a[i], b: b[i], c, sum, digit: sum % 10, co: Math.floor(sum / 10) });
      c = Math.floor(sum / 10);
    }
    return out;
  }
  const adds = (k) => `${k.a ?? 0} + ${k.b ?? 0} + ${k.c} = ${k.sum}`;
  const gives = (k) => `cifra ${k.digit}, prenos ${k.co}`;
  const missing = (k) => (k.a === undefined && k.b === undefined ? " Obe liste su potrošene, ostao je samo prenos." : k.a === undefined ? " Prva lista je potrošena, pa umesto njene cifre ide nula." : k.b === undefined ? " Druga lista je potrošena, pa umesto njene cifre ide nula." : "");

  // ---------- zajedničko crtanje ----------
  const label = (key, y, text) => mark.text(key, 20, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", 20, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 20 })] : []);
  const weights = (n, y) => Array.from({ length: n }, (_, c) => mark.text("w" + c, X(c) + CW / 2, y, WEIGHT[c], { anchor: "middle", cls: "label", size: 13 }));

  /** Povezana lista: polja sa strelicama. state(c) vraća null za čvor kog nema. */
  function list(id, digits, y, state, o = {}) {
    const h = o.h || 46, out = [];
    digits.forEach((d, c) => {
      const s = state(c);
      if (s == null) return;
      out.push(mark.cell(id + c, X(c), y, CW, h, d, { state: s, sub: o.sub?.(c) }));
      if (c + 1 < digits.length && state(c + 1) != null && (o.link?.(c) ?? true))
        out.push(mark.link(id + "l" + c, X(c) + CW + 4, y + h / 2, X(c + 1) - 5, y + h / 2, { arrow: true, state: s === "dim" ? "dim" : "idle" }));
    });
    return out;
  }
  const carryMark = (col, value, y) => mark.cell("carry", X(col) + 8, y, CW - 16, 30, value, { size: 16, state: value ? "compare" : "idle" });
  const zero = (key, c, y, h = 46) => mark.cell(key, X(c), y, CW, h, 0, { state: "ghost" });

  /** Pomera kolone na sredinu scene; formula i brojač ostaju gde jesu. */
  const centered = (draw) => (f, input) => {
    const shift = (W - (X(total(input).length - 1) + CW - 20)) / 2 - 20;
    return draw(f, input).map((m) => (m.key === "formula" || m.key === "count" ? m
      : m.type === "link" ? { ...m, x1: m.x1 + shift, x2: m.x2 + shift } : { ...m, x: m.x + shift }));
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 410,
    lead: "Dva nenegativna broja su zapisana kao povezane liste cifara, od cifre jedinica naviše. Saberi ih i vrati zbir kao listu u istom obliku.",
    frames(input) {
      const { a, b } = input, r = total(input), na = asNumber(a), nb = asNumber(b), nr = asNumber(r), k = columns(input).find((q) => q.co);
      return [
        { say: `Ulaz su dve povezane liste. Svaki čvor čuva jednu cifru i pokazivač na sledeći čvor, pa lista može da se čita samo redom, sleva nadesno. Ovde su to ${arrowList(a)} i ${arrowList(b)}.` },
        { paper: true, say: `Cifre su zapisane unazad, pa se broj dobija čitanjem zdesna nalevo. Kad se cifre poređaju kao na papiru, prva lista je broj <b>${na}</b>, a druga <b>${nb}</b>.` },
        { paper: true, res: true, text: `${na} + ${nb} = ${nr}`, say: `Njihov zbir je <code>${na} + ${nb} = ${nr}</code>. Tako bi se potpisali jedan ispod drugog i sabrali od poslednje cifre.` },
        { res: true, text: `${na} + ${nb} = ${nr}`, say: `I rezultat mora da bude u obrnutom zapisu, dakle ${arrowList(r)}. Zbir ovde ima ${r.length === Math.max(a.length, b.length) ? "isto cifara koliko i duži sabirak" : "jednu cifru više od dužeg sabirka, jer je na kraju ostao prenos"}.` },
        { res: true, hi: k ? k.i : 0, answer: r, text: k ? `${adds(k)}  →  ${gives(k)}` : "", say: `Obrnuti zapis deluje neobično, ali olakšava posao. Sabiranje kreće od jedinica, a one su baš na početku liste, pa su cifre iste težine uvek jedna ispod druge.${k ? ` U označenoj koloni je <code>${adds(k)}</code>: piše se ${k.digit}, a 1 se prenosi u sledeću kolonu, desno.` : " U ovom primeru nigde nema prenosa, pa se kolone sabiraju nezavisno."}` },
      ];
    },
    draw(f, input) {
      const { a, b } = input, r = total(input), n = Math.max(a.length, b.length, r.length);
      const rows = [["a", a, 90, "l1"], ["b", b, 166, "l2"], ...(f.res ? [["r", r, 262, "zbir"]] : [])];
      const m = [mark.link("sumline", 20, 237, X(n - 1) + CW, 237), ...formula(370, f.text)];
      m.push(...Array.from({ length: n }, (_, c) => mark.text("w" + c, X(f.paper ? n - 1 - c : c) + CW / 2, 70, WEIGHT[c], { anchor: "middle", cls: "label", size: 13 })));
      for (const [id, digits, y, name] of rows) {
        m.push(label("n" + id, y + 29, name));
        const st = (c) => (c === f.hi ? (id === "r" ? "found" : id === "a" ? "active" : "compare") : "idle");
        if (f.paper) digits.forEach((d, c) => m.push(mark.cell(id + c, X(n - 1 - c), y, CW, 46, d, {})));
        else m.push(...list(id, digits, y, st));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Treba sabrati dva broja, ali brojevi nisu dati kao brojevi, nego kao nizovi cifara u povezanim listama. Svaki čvor ima jednu cifru i pokazivač na sledeći čvor. Prvi čvor je cifra jedinica, drugi desetica, treći stotina i tako dalje.</p>
        <p>Primer sa LeetCode-a:</p>
        <pre>  342        2 -> 4 -> 3
+ 465        5 -> 6 -> 4
-----
  807        7 -> 0 -> 8</pre>
        <p>Vraća se lista, a ne broj. Suština zadatka je sabiranje koje se uči u školi: potpiši brojeve, kreni od poslednje cifre i pamti prenos.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Svaka lista ima od 1 do 100 čvorova.</b> Nijedna nije prazna, ali brojevi mogu da budu ogromni.</li>
        <li><b>Svaki čvor sadrži cifru od 0 do 9.</b> Zato je zbir u jednoj koloni najviše 9 + 9 + 1 = 19, a prenos uvek 0 ili 1.</li>
        <li><b>Nema vodećih nula</b>, osim kod samog broja 0. Pošto je zapis obrnut, to znači da poslednji čvor nije nula.</li>
        <li><b>Brojevi nisu negativni</b>, pa nema oduzimanja ni predznaka.</li></ul>`],
      ["Zašto ne pretvoriti liste u obične brojeve", `
        <p>Prva pomisao je često: pročitaj oba broja, saberi ih sa <code>+</code> i rezultat rastavi na cifre. To radi na primerima, ali ne i na celom zadatku. Broj od 100 cifara ne staje ni u jedan ugrađeni tip:</p>
        <ul><li><code>i32</code> ide do oko 2,1 milijarde, dakle do 10 cifara;</li>
        <li><code>u64</code> ide do 20 cifara;</li>
        <li>i najveći, <code>u128</code>, staje na 39 cifara.</li></ul>
        <p>Zato se mora sabirati cifra po cifra. Sva rešenja ovde rade baš to, a razlikuju se po tome gde drže međurezultat i gde upisuju zbir.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Zaboravljen poslednji prenos.</b> Za 5 + 5 rezultat je <code>0 → 1</code>. Ko stane čim se liste potroše, vrati samo <code>0</code>.</li>
        <li><b>Liste različite dužine.</b> Kad se kraća potroši, duža se i dalje sabira, jer prenos može da ide kroz nju: 99.999 + 1.</li>
        <li><b>Obrtanje lista.</b> Nije potrebno. Liste su već u redosledu u kom se sabira.</li></ul>`],
      ["Šta je u Rustu posebno", `
        <p>Lista je tipa <code>Option&lt;Box&lt;ListNode&gt;&gt;</code>. <code>Option</code> kaže da čvora možda nema: <code>None</code> je kraj liste, umesto nultog pokazivača iz drugih jezika. <code>Box</code> znači da je čvor na heap-u i da ima tačno jednog vlasnika. Prvi čvor je vlasnik drugog, drugi trećeg, i tako redom.</p>
        <p>Pošto funkcija prima liste po vrednosti, ona postaje njihov vlasnik. Sme da ih rastavi, da ih menja ili da njihove čvorove vrati kao rezultat. Na tome se zasniva izabrano rešenje.</p>`],
    ],
  };

  // ---------- 1. nizovi ----------
  const Y1 = { a: 46, b: 98, va: 160, vb: 200, vr: 252, r: 330 };
  const vectors = {
    id: "nizovi", tab: "1. Preko nizova", name: "Preko nizova", file: "digit_vectors", title: "Prepiši cifre u nizove, pa saberi", height: 440,
    time: "O(m + n)", space: "O(m + n)",
    lead: "Po nizu se lako ide indeksom, pa se sabiranje svodi na običnu petlju. Cena su tri pomoćna niza i potpuno nova lista na kraju.",
    pro: "Svaki deo je jednostavan i može da se proveri zasebno", con: "Svaka cifra se prepisuje više puta; najviše memorije",
    why: [["Prednost", "Čitanje, sabiranje i pravljenje liste su tri odvojena posla, pa je lako naći grešku."], ["Mana", "Nizovi nisu potrebni: liste se već čitaju baš onim redom kojim se sabira."]],
    frames(input) {
      const { a, b } = input, f = [], r = total(input), len = Math.max(a.length, b.length), cols = columns(input).slice(0, len);
      f.push({ va: 0, vb: 0, vr: 0, from: r.length, hl: ["fn digits("], say: "Liste ne mogu da se čitaju po indeksu: do treće cifre se stiže samo preko prve dve. Zato pomoćna funkcija <code>digits</code> prvo prepisuje cifre svake liste u niz." });
      f.push({ va: a.length, vb: 0, vr: 0, from: r.length, gone: 1, hl: ["let a = digits"], say: `Prva lista je prepisana u niz <code>a</code>. Funkcija je pritom preuzela čvorove, pa se svaki oslobađa čim se njegova cifra pročita. Lista <code>l1</code> više ne postoji.` });
      f.push({ va: a.length, vb: b.length, vr: 0, from: r.length, gone: 2, hl: ["let b = digits"], say: `Isto i za drugu listu. Na indeksu 0 u oba niza je cifra jedinica, pa isti indeks znači istu težinu.` });
      for (const k of cols)
        f.push({ va: a.length, vb: b.length, vr: k.i + 1, i: k.i, c: k.co, from: r.length, gone: 2, text: `${adds(k)}  →  ${gives(k)}`, hl: ["let sum = x + y + carry", "result.push(sum % 10)"],
          say: `Indeks ${k.i}: <code>${adds(k)}</code>, gde je treći sabirak prenos.${k.i === 0 ? " Ostatak pri deljenju sa 10 je cifra koja se piše, a količnik je prenos za sledeći indeks." : ""}${missing(k)} Upisuje se ${k.digit}, a prenosi se ${k.co}.` });
      if (r.length > len) f.push({ va: a.length, vb: b.length, vr: r.length, i: len, from: r.length, gone: 2, text: "preostali prenos 1", hl: ["result.push(carry)"], say: "Nizovi su potrošeni, ali je ostao prenos 1. On postaje nova, najviša cifra. Bez ovog koraka rezultat bi bio prekratak." });
      for (let c = r.length - 1; c >= 0; c--)
        f.push({ va: a.length, vb: b.length, vr: r.length, from: c, gone: 2, at: c, hl: ["node.next = head;"], ...(c === 0 ? { answer: r, hl: ["head = Some(node)"] } : {}),
          say: c === r.length - 1 ? `Sada se pravi lista, i to od poslednje cifre. Prvi napravljen čvor je ${r[c]}, i iza njega nema ničega. Da se krenulo od početka, trebalo bi stalno pamtiti gde je kraj liste.`
            : c === 0 ? `Poslednji čvor dobija cifru jedinica i postaje početak liste. Rezultat je ${arrowList(r)}, odnosno broj ${asNumber(r)}.` : `Čvor ${r[c]} pokazuje na listu koja je do sada napravljena i postaje njen novi početak.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, r = total(input), m = [counter(f.vr === 0 ? "1. čitanje lista" : f.from === r.length ? "2. sabiranje nizova" : "3. pravljenje liste"), ...formula(418, f.text)];
      m.push(label("la", Y1.a + 25, "l1"), label("lb", Y1.b + 25, "l2"), label("lva", Y1.va + 24, "a"), label("lvb", Y1.vb + 24, "b"), label("lvr", Y1.vr + 24, "result"), label("lr", Y1.r + 25, "lista"));
      m.push(...list("a", a, Y1.a, () => (f.gone >= 1 ? "dim" : "idle"), { h: 40 }), ...list("b", b, Y1.b, () => (f.gone >= 2 ? "dim" : "idle"), { h: 40 }));
      const vec = (id, d, y, n, hit) => d.slice(0, n).forEach((v, c) => m.push(mark.cell(id + c, X0 + c * 48, y, 46, 36, v, { size: 17, state: c === f.i ? hit : "seen" })));
      vec("va", a, Y1.va, f.va, "active"); vec("vb", b, Y1.vb, f.vb, "compare"); vec("vr", r, Y1.vr, f.vr, "found");
      if (f.at != null) m.push(mark.cell("pick", X0 + f.at * 48 - 2, Y1.vr - 2, 50, 40, "", { state: "active" }));
      m.push(...list("r", r, Y1.r, (c) => (c < f.from ? null : c === f.at ? "found" : "idle"), { h: 40 }));
      if (f.c != null) m.push(mark.text("carry", X0 + r.length * 48 + 20, Y1.vr + 24, `prenos = ${f.c}`, { cls: "strong" }));
      // „pick“ je okvir oko cifre niza, pa mora ispod nje.
      return m.sort((p, q) => (q.key === "pick") - (p.key === "pick"));
    },
    article: [
      ["Ideja", `
        <p>Povezana lista je nezgodna za rad jer nema indekse. Niz ih ima. Zato se posao deli na tri jasna koraka: prepiši obe liste u nizove, saberi nizove petljom, pa od rezultata napravi listu.</p>
        <p>Ovo je dobro polazno rešenje jer se u njemu vidi čisto sabiranje, bez muke sa pokazivačima i vlasništvom.</p>`],
      ["Kako radi sabiranje", `
        <p>Za svaki indeks se saberu dve cifre i prenos iz prethodnog koraka. Ako je zbir 14, piše se 4, a 1 ide dalje. U kodu su to dve operacije:</p>
        <pre>sum % 10   // ostatak: cifra koja se piše
sum / 10   // celobrojno deljenje: prenos, 0 ili 1</pre>
        <p>Nizovi mogu da budu različite dužine, a petlja ide do dužeg. Na mestima kojih u kraćem nema koristi se nula, baš kao kad se na papiru kraći broj u mislima dopuni nulama sleva.</p>`],
      ["Zašto se lista pravi od kraja", `
        <p>Novi čvor mora da pokazuje na sledeći, a to je lako samo ako sledeći već postoji. Kad se krene od poslednje cifre, svaki novi čvor dobije gotov ostatak liste i postane njen novi početak. Nije potrebno pamtiti gde je kraj.</p>
        <p>Cena je to što ceo rezultat mora da bude poznat pre nego što se napravi prvi čvor. Zato je i potreban treći niz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n)</b>, gde su m i n dužine lista. Obe liste se pročitaju po jednom, nizovi se saberu jednom, rezultat se prođe još jednom. Sve je linearno, ali svaka cifra prođe kroz memoriju nekoliko puta.</p>
        <p><b>Memorija, O(m + n).</b> Dva niza sa ciframa i treći sa zbirom, pored liste koja se vraća.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>while let Some(node) = list</code> radi dok u listi ima čvorova. Čvor se preuzima iz <code>list</code>, a zatim se u <code>list</code> upisuje njegov ostatak, <code>node.next</code>. Kompajler proverava da se stara vrednost ne koristi posle preuzimanja.</li>
        <li><code>a.get(i)</code> vraća <code>Option</code>, dok bi <code>a[i]</code> za prevelik indeks prekinuo program. <code>.copied().unwrap_or(0)</code> zatim daje cifru ili nulu.</li>
        <li><code>digits</code> je napisana unutar glavne funkcije. Tako je vidljiva samo tu, a kod može ceo da se nalepi u LeetCode.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Saberi prvu cifru, ostatak prepusti istoj funkciji", height: 440,
    time: "O(max(m, n))", space: "O(max(m, n))",
    lead: "Lista je jedan čvor i još jedna, kraća lista. Zato i zbir može da se opiše isto tako: jedna cifra, pa zbir ostataka.",
    pro: "Kratko, prati sam oblik liste", con: "Svaka cifra drži jedan poziv na steku",
    why: [["Prednost", "Nema petlje ni pamćenja gde je kraj rezultata."], ["Mana", "Nijedan poziv ne može da se završi dok se ne završe svi dublji."]],
    frames(input) {
      const r = total(input), cols = columns(input), n = cols.length, f = [];
      f.push({ depth: -1, ret: n, hl: ["    add(l1, l2, 0)"], say: "Glavna funkcija samo pokreće unutrašnju funkciju <code>add</code> sa prenosom 0. Potreban je treći parametar, a LeetCode zadaje potpis sa dva, pa se zato koristi pomoćna funkcija." });
      for (const k of cols)
        f.push({ depth: k.i, i: k.i, ret: n, text: `${adds(k)}  →  ${gives(k)}`, hl: ["let sum = x + y + carry", "node.next = add("],
          say: `Poziv #${k.i} uzima po jednu cifru: <code>${adds(k)}</code>.${missing(k)} Pravi čvor ${k.digit}, pa za ostatak poziva <code>add</code> sa prenosom ${k.co}. ${k.i === 0 ? "Ovaj poziv sada čeka: njegov čvor još ne zna šta ide posle njega." : `Poziva koji čekaju na steku: ${k.i + 1}.`}` });
      f.push({ depth: n, ret: n, text: "nema cifara, prenos 0  →  None", hl: ["return None"], say: "Obe liste su prazne i nema prenosa. Ovaj poziv ne pravi čvor, nego vraća <code>None</code>, što je oznaka za kraj liste. Od sada se pozivi završavaju, obrnutim redom." });
      for (let c = n - 1; c >= 0; c--)
        f.push({ depth: c, ret: c, i: c, hl: ["node.next = add("], ...(c === 0 ? { answer: r } : {}),
          say: c === n - 1 ? `Poziv #${c} dobija <code>None</code> i upisuje ga u <code>node.next</code>. Njegov čvor ${r[c]} je time poslednji u listi, i vraća se pozivu iznad.`
            : c === 0 ? `Poziv #0 povezuje cifru jedinica sa ostatkom i vraća celu listu: ${arrowList(r)}, odnosno ${asNumber(r)}. Stek je ponovo prazan.` : `Poziv #${c} dobija gotov ostatak liste, vezuje ga iza svog čvora ${r[c]} i vraća rezultat dalje.` });
      return f;
    },
    draw(f, input) {
      const { a, b } = input, r = total(input), n = r.length, on = f.ret === n && f.i != null, k = columns(input)[f.i];
      const st = (s) => (c) => (on && c === f.i ? s : f.depth >= 0 && (f.ret < n || c < f.depth) ? "dim" : "idle");
      const m = [counter(f.depth < 0 ? "početak" : f.ret === n ? "pozivi idu u dubinu" : "pozivi se vraćaju"), ...weights(n, 56), ...formula(418, f.text)];
      m.push(label("la", 100, "l1"), label("lb", 162, "l2"), label("ls", 242, "pozivi"), label("lr", 330, "čvorovi"));
      m.push(...list("a", a, 72, st("active"), { h: 42 }), ...list("b", b, 134, st("compare"), { h: 42 }));
      if (on && k.a === undefined) m.push(zero("za", f.i, 72, 42));
      if (on && k.b === undefined) m.push(zero("zb", f.i, 134, 42));
      for (let c = 0; c < n; c++) {
        if (c <= f.depth) m.push(mark.cell("call" + c, X(c), 220, CW, 34, `#${c}`, { size: 15, state: f.ret < n && c === f.ret ? "found" : c === f.i ? "active" : c > f.ret ? "dim" : "seen" }));
        if (f.depth >= c || f.ret < n) m.push(mark.cell("r" + c, X(c), 302, CW, 44, r[c], { state: c >= f.ret ? "found" : c === f.i && on ? "active" : "ghost" }));
        if (c >= f.ret && c + 1 < n) m.push(mark.link("rl" + c, X(c) + CW + 4, 324, X(c + 1) - 5, 324, { arrow: true, state: "idle" }));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Povezana lista je po svojoj građi rekurzivna: sastoji se od jednog čvora i ostatka, koji je opet lista. Kad podaci imaju takav oblik, često i rešenje može da ga prati.</p>
        <p>Zbir dve liste je onda: saberi prve cifre, napravi čvor, a iza njega stavi zbir ostataka. „Zbir ostataka“ je isti zadatak, samo sa kraćim listama, pa ga rešava ista funkcija.</p>`],
      ["Kada se staje", `
        <p>Svaka rekurzija mora da ima slučaj u kom ne poziva samu sebe. Ovde je to trenutak kad su <b>obe liste prazne i prenosa nema</b>. Sva tri uslova su bitna:</p>
        <ul><li>bez provere druge liste izgubile bi se cifre dužeg broja;</li>
        <li>bez provere prenosa bi 5 + 5 dalo samo <code>0</code>.</li></ul>
        <p>Lepa posledica je da poslednji prenos ne traži poseban kod. Poziv sa dve prazne liste i prenosom 1 sam napravi čvor sa jedinicom.</p>`],
      ["Šta se dešava na steku", `
        <p>Računar za svaki poziv čuva njegove promenljive dok se ne završi. Poziv #0 ne može da se završi dok ne dobije ostatak liste od poziva #1, a on čeka #2, i tako do kraja. U najdubljem trenutku istovremeno čekaju svi.</p>
        <p>Zato se animacija kreće prvo udesno, dok se cifre računaju, pa ulevo, dok se čvorovi povezuju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(max(m, n)).</b> Jedan poziv po cifri dužeg broja, i eventualno još jedan za prenos.</p>
        <p><b>Memorija, O(max(m, n)).</b> Toliko poziva čeka na steku. Za najviše 100 cifara to nije problem. Kod vrlo dugih lista stek bi mogao da se prepuni, a to prekida program. Sabiranje u petlji tu opasnost nema.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>split</code> rastavlja čvor: vraća cifru i <code>node.next</code>. Pošto je funkcija vlasnik čvora, ostatak se iz njega iznosi bez kopiranja.</li>
        <li><code>match</code> mora da pokrije i <code>Some</code> i <code>None</code>. Zaboravljen kraj liste je greška pri prevođenju, a ne pad programa.</li>
        <li>Rust ne garantuje da će rekurziju pretvoriti u petlju. Ovde to ne bi bilo ni direktno moguće, jer posle povratka iz poziva ostaje još posla: upis u <code>node.next</code>.</li></ul>`],
    ],
  };

  // ---------- 3. nova lista ----------
  const newList = {
    id: "nova_lista", tab: "3. Nova lista u petlji", name: "Nova lista u petlji", file: "new_list", title: "Jedan prolaz: dodaj čvorove na kraj nove liste", height: 440,
    time: "O(max(m, n))", space: "O(1)",
    lead: "Cifre se sabiraju redom kojim dolaze, a svaka odmah dobija čvor na kraju rezultata. Promenljiva <code>tail</code> stalno pokazuje na mesto za sledeći čvor.",
    pro: "Jedan prolaz, bez steka i pomoćnih nizova", con: "Pravi nov čvor za svaku cifru, iako stari čvorovi propadaju",
    why: [["Prednost", "Uslov petlje pokriva i različite dužine i poslednji prenos, bez posebnih slučajeva."], ["Mana", "Za svaku cifru se zauzima nov čvor, a stari se oslobađaju."]],
    frames(input) {
      const r = total(input), f = [{ done: 0, i: null, c: 0, hl: ["let mut tail"], say: "Rezultat je na početku prazan. <code>tail</code> ne pokazuje na poslednji čvor, nego na <b>prazno mesto</b> iza njega. Na početku je to sam <code>head</code>." }];
      for (const k of columns(input)) {
        f.push({ done: k.i, i: k.i, c: k.c, text: adds(k), hl: ["let mut sum = carry", ...(k.a !== undefined ? ["= l1.take()"] : []), ...(k.b !== undefined ? ["= l2.take()"] : [])],
          say: `Saberi prenos i po jednu cifru iz obe liste: <code>${adds(k)}</code>.${missing(k)}${k.i === 0 ? " <code>take()</code> uzima čvor iz liste i ostavlja prazno mesto, a lista zatim nastavlja od sledećeg čvora." : ""}` });
        f.push({ done: k.i + 1, i: k.i, c: k.co, moved: true, text: `${adds(k)}  →  ${gives(k)}`, hl: ["tail = &mut tail.insert"], ...(k.i === r.length - 1 ? { answer: r } : {}),
          say: k.i === r.length - 1 ? `Upisuje se poslednja cifra, ${k.digit}. Nema više cifara ni prenosa, pa petlja staje i vraća se <code>head</code>: ${arrowList(r)}, odnosno ${asNumber(r)}.`
            : `Na prazno mesto dolazi nov čvor sa cifrom ${k.digit}, a <code>tail</code> prelazi na prazno mesto iza njega. Prenos ${k.co} ide u sledeću kolonu.` });
      }
      return f;
    },
    draw(f, input) {
      const { a, b } = input, r = total(input), n = r.length, k = columns(input)[f.i], end = !!f.answer;
      const st = (s) => (c) => (f.i == null ? "idle" : c < f.i || f.moved && c === f.i ? "dim" : c === f.i ? s : "idle");
      const m = [counter(`novih čvorova: ${f.done}`), ...weights(n, 56), ...formula(418, f.text)];
      m.push(label("lc", 92, "prenos"), label("la", 144, "l1"), label("lb", 206, "l2"), label("lr", 298, "rezultat"), mark.link("sumline", 20, 248, X(n - 1) + CW, 248));
      const cc = f.moved ? f.i + 1 : f.i ?? 0;
      if (!end && cc < n) m.push(carryMark(cc, f.c, 72));
      m.push(...list("a", a, 116, st("active"), { h: 42 }), ...list("b", b, 178, st("compare"), { h: 42 }));
      if (k && !f.moved && k.a === undefined) m.push(zero("za", f.i, 116, 42));
      if (k && !f.moved && k.b === undefined) m.push(zero("zb", f.i, 178, 42));
      m.push(...list("r", r, 270, (c) => (c >= f.done ? null : f.moved && c === f.done - 1 ? "found" : "idle"), { h: 42 }));
      if (!end) m.push(mark.cell("slot", X(f.done), 270, CW, 42, "", { state: "ghost" }), mark.pointer("tail", X(f.done) + CW / 2, 318, "tail", { state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Liste su već u redosledu u kom se sabira, pa ni nizovi ni rekurzija nisu potrebni. Dovoljno je ići kroz obe odjednom, sabirati cifru po cifru i svaku dobijenu cifru odmah dodati na kraj rezultata.</p>
        <p>Pamte se samo dve stvari: trenutni prenos i mesto na kom se rezultat nastavlja.</p>`],
      ["Uslov petlje", `
        <pre>while l1.is_some() || l2.is_some() || carry > 0</pre>
        <p>Petlja radi dok ima <b>bilo čega</b> za sabiranje. Time su jednim uslovom rešena oba slučaja na kojima se obično greši. Kad se jedna lista potroši, druga se sabira dalje, sa nulom. Kad se potroše obe, a ostane prenos, petlja napravi još jedan krug i upiše jedinicu.</p>`],
      ["Šta je tail i zašto nema lažnog čvora", `
        <p>U mnogim jezicima se ovo rešava lažnim prvim čvorom (engleski: <i>dummy node</i>). Rezultat se kači iza njega, a na kraju se vrati sve osim njega. Tako se izbegava poseban slučaj za prvi čvor.</p>
        <p>Ovde <code>tail</code> nije referenca na čvor, nego na <b>mesto</b> u koje čvor treba da dođe. Na početku je to promenljiva <code>head</code>, a kasnije polje <code>next</code> poslednjeg čvora. Oba su istog tipa, <code>Option&lt;Box&lt;ListNode&gt;&gt;</code>, pa poseban slučaj ne postoji i lažni čvor nije potreban.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(max(m, n)).</b> Jedan krug petlje po cifri dužeg broja i najviše jedan za prenos. Za dva broja od 100 cifara to je najviše 101 krug.</p>
        <p><b>Memorija, O(1)</b>, ako se ne računa sam rezultat. To je uobičajen način brojanja, jer rezultat mora da postoji. Ipak, ovde se za njega prave svi čvorovi iznova, a to košta vreme, što se vidi u merenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>l1.take()</code> uzima vrednost i na njeno mesto stavlja <code>None</code>. To je uobičajen način da se nešto preuzme iz promenljive koja se i dalje koristi.</li>
        <li><code>tail.insert(...)</code> je metoda tipa <code>Option</code>. Upisuje vrednost i vraća referencu na nju, pa odmah može da se uzme <code>&mut ….next</code>.</li>
        <li>U svakom trenutku postoji samo jedna promenljiva referenca na kraj liste. Kompajler to proverava, pa ne može da se desi da se lista menja sa dva mesta odjednom.</li></ul>`],
    ],
  };

  // ---------- 4. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "4. Izmena u mestu", name: "Izmena u mestu", file: "in_place", best: true, technique: ["In-place modification", "Carry propagation"], title: "Upisuj zbir preko cifara prve liste", height: 400,
    time: "O(max(m, n))", space: "O(1)",
    lead: "Funkcija je vlasnik obe liste, pa čvorove prve može da iskoristi za rezultat. Nov čvor se pravi samo ako je prva lista prekratka.",
    pro: "Bez nove liste; staje čim druga lista i prenos nestanu", con: "Prva lista se menja, pa pozivalac više nema original",
    why: [["Prednost", "Postojeći čvorovi se koriste ponovo, a ostatak prve liste ostaje netaknut kad više nema šta da se doda."], ["Cena", "Ulaz se troši. Ovde to nije mana, jer ga potpis funkcije ionako predaje u vlasništvo."]],
    frames(input) {
      const { a, b } = input, r = total(input), cur = [...a], f = [];
      let added = 0, c = 0, i = 0;
      const snap = (o) => f.push({ cur: [...cur], i, c, added, ...o });
      snap({ hl: ["let mut slot = &mut l1"], say: "Nova lista se ne pravi. <code>slot</code> pokazuje na mesto u prvoj listi koje je na redu, a zbir će se upisivati preko cifara koje su već tu." });
      while (i < b.length || c) {
        const fresh = cur[i] === undefined;
        if (fresh) {
          cur.push(0); added++;
          snap({ fresh: true, hl: ["slot.get_or_insert_with"], say: `Prva lista je potrošena, pa je na ovom mestu <code>None</code>. <code>get_or_insert_with</code> ovde dodaje nov čvor sa nulom. ${i < b.length ? "Dalje sve ide isto kao da je čvor oduvek postojao." : "Njemu će se dodati samo preostali prenos."}` });
        }
        const k = { a: cur[i], b: b[i], c }, old = cur[i];
        k.sum = k.a + (k.b ?? 0) + c; k.digit = k.sum % 10; k.co = Math.floor(k.sum / 10);
        snap({ text: adds(k), zb: k.b === undefined, hl: ["let mut sum = node.val + carry", ...(k.b !== undefined ? ["sum += other.val"] : [])],
          say: `U čvoru je ${old}${fresh ? " (upravo dodat)" : ""}. Saberi ga sa prenosom${k.b !== undefined ? " i cifrom iz druge liste" : ""}: <code>${adds(k)}</code>.${k.b === undefined ? " Druga lista je potrošena, ali prenos još nije, pa se nastavlja." : i === 0 ? " Čvor druge liste se preuzima sa <code>take()</code> i posle sabiranja oslobađa." : ""}` });
        cur[i] = k.digit; c = k.co;
        snap({ wrote: true, old, text: `${adds(k)}  →  ${gives(k)}`, hl: ["node.val = sum % 10"], say: `Cifra ${k.digit} se upisuje preko ${old}${k.digit === old ? ", pa čvor ostaje isti" : ""}. ${k.co ? "Prenos 1 ide u sledeći korak." : "Prenosa nema."}${i === 0 ? " Veza sa sledećim čvorom se ne dira, menja se samo vrednost." : ""}` });
        i++;
      }
      const rest = cur.length - i;
      snap({ end: true, answer: cur, hl: ["while l2.is_some()"], say: `Druga lista je prazna i nema prenosa, pa petlja staje.${rest > 0 ? ` Preostale cifre prve liste (${rest}) nisu ni pročitane: na njih nema šta da se doda, pa su već tačne.` : ""} Rezultat je sama prva lista: ${arrowList(cur)}, odnosno ${asNumber(cur)}. ${added ? `Novih čvorova: ${added}.` : "Nije napravljen nijedan nov čvor."}` });
      return f;
    },
    draw(f, input) {
      const { b } = input, n = Math.max(total(input).length, f.cur.length);
      const m = [counter(`novih čvorova: ${f.added}`), ...weights(n, 56), ...formula(375, f.text)];
      m.push(label("lc", 92, "prenos"), label("la", 154, "l1"), label("lb", 278, "l2"));
      const cc = f.wrote ? f.i + 1 : f.i;
      if (!f.end && cc < n) m.push(carryMark(cc, f.c, 72));
      m.push(...list("a", f.cur, 124, (c) => (f.end ? "found" : c < f.i ? "found" : c === f.i ? (f.wrote ? "found" : "active") : "idle"), { sub: (c) => (f.wrote && c === f.i ? `bilo ${f.old}` : f.fresh && c === f.i ? "nov" : "") }));
      if (!f.end) {
        if (f.cur[f.i] === undefined) m.push(mark.cell("slotcell", X(f.i), 124, CW, 46, "", { state: "ghost" }));
        m.push(mark.pointer("slot", X(f.i) + CW / 2, 196, "slot", { state: f.wrote ? "found" : "active" }));
      }
      m.push(...list("b", b, 250, (c) => (c < f.i || (c === f.i && f.wrote) ? "dim" : c === f.i && f.text ? "compare" : "idle")));
      if (f.zb && !f.wrote) m.push(zero("zb", f.i, 250));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje za svaku cifru napravi nov čvor, a stari oslobodi. To je kao da se za svaku ispravku u svesci kupi nova sveska. Prva lista već ima čvorove, već su povezani pravim redom i posle poziva nikome više ne trebaju. Zato se zbir upisuje preko njenih cifara.</p>
        <p>Druga lista se samo čita. Kad se potroši i nema prenosa, posao je gotov, bez obzira na to koliko je cifara u prvoj ostalo.</p>`],
      ["Zašto je dozvoljeno menjati ulaz", `
        <p>U mnogim jezicima bi ovo bilo opasno. Pozivalac možda i dalje koristi prvu listu i neprijatno bi se iznenadio kad vidi druge cifre. U Rustu to piše u samom potpisu:</p>
        <pre>fn add_two_numbers(l1: Option&lt;Box&lt;ListNode&gt;&gt;, ...)</pre>
        <p>Nema znaka <code>&</code>, što znači da se lista <b>predaje u vlasništvo</b>. Posle poziva pozivalac više ne može da joj pristupi, i kompajler to proverava. Ako mu original treba, mora sam da napravi kopiju. Zato ovde niko ne može da primeti da je lista promenjena.</p>`],
      ["Zašto petlja sme ranije da stane", `
        <p>Uslov više ne pominje prvu listu: <code>while l2.is_some() || carry > 0</code>. Kad druga lista nema cifara i prenos je nula, svaka sledeća kolona bi bila „cifra + 0 + 0“, dakle ista ta cifra. Ona je već na svom mestu.</p>
        <p>Za zbir broja od hiljadu cifara i jednocifrenog broja, bez prenosa, petlja napravi samo jedan krug. Sva ostala rešenja prepisuju svih hiljadu cifara. Najgori slučaj je prenos koji putuje kroz ceo broj, kao 99.999 + 1.</p>`],
      ["Šta ako je prva lista kraća", `
        <p>Tada <code>slot</code> u jednom trenutku stigne do <code>None</code> na kraju prve liste. <code>get_or_insert_with</code> tu dodaje nov čvor sa nulom, i ostatak koda ne zna za razliku. Isti red rešava i poslednji prenos: za 5 + 5 se na kraj doda nula, pa se u nju upiše 1.</p>
        <p>U tom slučaju se čvorovi ipak prave, pa je rešenje po brzini skoro izjednačeno sa prethodnim. Moglo bi i to da se ubrza, tako što bi se preuzeo ostatak druge liste umesto da se prepisuje, ali bi kod bio složeniji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(max(m, n))</b> u najgorem slučaju. Petlja pređe dužinu druge liste, pa još onoliko koliko prenos putuje dalje.</p>
        <p><b>Memorija, O(1).</b> Pamte se samo prenos i jedna referenca. Novih čvorova ima tačno onoliko za koliko je rezultat duži od prve liste.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>slot</code> je tipa <code>&mut Option&lt;Box&lt;ListNode&gt;&gt;</code>: referenca na mesto, a ne na čvor. Zato jedan isti red može i da koristi postojeći čvor i da doda nov.</li>
        <li><code>get_or_insert_with</code> prima funkciju, a ne gotovu vrednost. Čvor se zato pravi samo kad je mesto prazno. Sa <code>get_or_insert(Box::new(...))</code> bi se memorija zauzimala u svakom krugu, uglavnom bez potrebe.</li>
        <li><code>slot = &mut node.next</code> pomera referencu za jedan čvor dalje. Sa običnom referencom <code>&mut ListNode</code> bilo bi nezgodno dodati čvor na kraj, jer bi se do tada već otišlo predaleko.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Referenca na <b>mesto</b> (<code>&mut Option&lt;Box&lt;…&gt;&gt;</code>) je osnovni alat za povezane liste u Rustu. Isti obrazac se koristi za brisanje čvora, spajanje sortiranih lista (zadatak 21) i umetanje u stablo.</p>
        <p>Drugi obrazac je prenos kroz cifre. Isto se sabira i u zadacima 66 (Plus One), 67 (Add Binary) i 415 (Add Strings), samo se tamo kreće od kraja niza.</p>`],
    ],
  };

  LC.start({
    number: 2, title: "Add Two Numbers", difficulty: "Srednje", url: "https://leetcode.com/problems/add-two-numbers/",
    meta: {
      date: "2026-12-12",
      card: "samo vežba: velike brojeve sabira gotova biblioteka, a ne lista cifara",
      summary: "Saberi dva broja zapisana kao povezane liste cifara.",
      topics: ["Linked list", "Math", "Recursion"],
      techniques: ["Carry propagation", "Recursion", "Appending to a list tail", "In-place modification"],
      structures: ["Vec", "Linked list"],
      rust: ["Option<Box<T>>", "take", "while let", "&mut Option", "Option::insert", "get_or_insert_with"],
    },
    input: {
      fields: [{ id: "a", label: "l1", size: 16 }, { id: "b", label: "l2", size: 16 }],
      presets: [
        { label: "Različite dužine i prenos", values: { a: "2, 4, 9", b: "5, 6, 4, 9" } },
        { label: "LeetCode 1", values: { a: "2, 4, 3", b: "5, 6, 4" } },
        { label: "LeetCode 2: 0 + 0", values: { a: "0", b: "0" } },
        { label: "LeetCode 3: same devetke", values: { a: "9, 9, 9, 9, 9, 9, 9", b: "9, 9, 9, 9" } },
        { label: "Kratka druga lista", values: { a: "3, 1, 4, 1, 5, 9", b: "2" } },
        { label: "Prenos kroz ceo broj", values: { a: "9, 9, 9, 9, 9", b: "1" } },
        { label: "Kratka prva lista", values: { a: "5", b: "5, 2, 7, 1" } },
      ],
      parse(v) {
        const digits = (name, s) => {
          const d = s.split(/[\s,;[\]>→-]+/).filter(Boolean).map((t) => { if (!/^\d$/.test(t)) throw new Error(`${name}: „${t}“ nije jedna cifra.`); return +t; });
          if (d.length < 1 || d.length > 7) throw new Error(`${name}: za prikaz treba od 1 do 7 cifara.`);
          if (d.length > 1 && d.at(-1) === 0) throw new Error(`${name}: poslednja cifra ne sme da bude 0, to bi bila vodeća nula broja.`);
          return d;
        };
        return { a: digits("l1", v.a), b: digits("l2", v.b) };
      },
      random(rnd) {
        const number = () => {
          const n = 1 + Math.floor(rnd() * 7), nines = rnd() < 0.3;
          const d = Array.from({ length: n }, () => (nines ? 9 : Math.floor(rnd() * 10)));
          if (n > 1 && d[n - 1] === 0) d[n - 1] = 1;
          return d;
        };
        return { a: number(), b: number() };
      },
      valid: (input, ans) => String(ans) === String(total(input)),
    },
    scenes: [task, vectors, recursive, newList, inPlace].map((s) => ({ ...s, draw: centered(s.draw) })),
    compare: {
      nLabel: "broj cifara duže liste",
      layouts: [["equal", "iste dužine"], ["second_short", "druga ima 1 cifru"], ["first_short", "prva ima 1 cifru"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Meri se i oslobađanje ulaznih čvorova, a pravljenje ulaza i oslobađanje rezultata ne. Zadatak dozvoljava najviše 100 cifara; veći brojevi su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: izmena u mestu",
      verdict(bench, num) {
        const x = (layout, n, f) => { const r = bench[layout].find((q) => q.n === n), v = r[f] / r.in_place; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        return `<p>Koristi čvorove koji već postoje, ima najkraći kod i najkraću petlju. Za dva broja od po 100 cifara, koliko zadatak najviše dozvoljava, izmereno je ${x("equal", 100, "new_list")} puta brže od nove liste i ${x("equal", 100, "digit_vectors")} puta brže od nizova.</p>
        <ul><li><b>Zašto ne nizovi:</b> cifre se prepisuju u nizove, pa iz niza u listu, iako lista već ima pravi redosled.</li>
        <li><b>Zašto ne rekurzija:</b> isti posao kao petlja, ali svaka cifra zauzima mesto na steku.</li>
        <li><b>Zašto ne nova lista:</b> vrlo dobro rešenje i prirodan izbor u jeziku gde ulaz ne sme da se menja. Ovde je funkcija vlasnik ulaza, pa nema razloga praviti nove čvorove.</li>
        <li><b>Gde izbor nije očigledan:</b> kad prva lista ima jednu cifru, a druga mnogo, čvorovi se moraju praviti i ovde. Tada su izmena u mestu i nova lista praktično jednako brze.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri rade isto sabiranje i sva su linearna. Razlika je u tome koliko usput prave novih stvari. Prvo pravi tri niza i listu. Drugo pravi listu i puni stek. Treće pravi samo listu. Četvrto uglavnom ne pravi ništa.</p>
          <p>U prethodnom zadatku, Two Sum, bolje rešenje je dobijeno boljom složenošću. Ovde ona ne može da se popravi, jer se u opštem slučaju svaka cifra mora pročitati. Dobitak dolazi iz manje rada po cifri.</p>`],
        ["Zašto pravljenje čvorova toliko košta", `
          <p>Sabiranje dve cifre je nekoliko najbržih operacija procesora. <code>Box::new</code> mora da zatraži memoriju od alokatora, koji traži slobodno mesto i vodi evidenciju. Oslobađanje je sličan posao. Kod ovako sitnog računa to je veći deo ukupnog vremena.</p>
          <p>Zato na grafikonu sve linije rastu skoro istim nagibom, ali na različitoj visini. Isti nagib znači istu složenost, a visina je cena jednog koraka.</p>`],
        ["Šta se vidi kad je druga lista kratka", `
          <p>Izaberi raspored „druga ima 1 cifru“. Izmena u mestu obradi jednu kolonu i stane, pa njena linija raste vrlo malo i ostaje daleko ispod ostalih. Ostala rešenja prepisuju ceo duži broj, iako se u njemu promenila samo jedna cifra.</p>
          <p>Redosled sabiraka zato ovde utiče na brzinu, iako ne utiče na rezultat. Dužina lista nije unapred poznata, a da bi se saznala, morale bi da se prođu obe.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Funkcija dobija liste u vlasništvo:</b> izmena u mestu.</li>
          <li><b>Liste se samo pozajmljuju (<code>&ListNode</code>) ili original mora da ostane:</b> nova lista u petlji.</li>
          <li><b>Važnija je čitljivost, a liste su kratke:</b> rekurzija je sasvim u redu.</li>
          <li><b>Stvarno računanje sa velikim brojevima:</b> ne koristi listu cifara. Biblioteke čuvaju broj u nizu 32-bitnih ili 64-bitnih delova, pa jednim sabiranjem obrade mnogo cifara odjednom.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pretvaranje cele liste u broj.</b> Lista može da ima 100 cifara, a ni <code>u128</code> ne prima više od 39. Rešenje bi na dugim ulazima bilo netačno, pa nije ni kandidat.</li></ul>`],
      ],
    },
  });
})();
