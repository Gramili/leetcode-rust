// Decode String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;

  // ---------- račun ----------
  const MAX = 26, MAX_DEPTH = 4;
  /** Delovi zapisa redom: broj, slova, otvorena i zatvorena zagrada. from i to su mesta u zapisu. */
  const tokens = (s) => [...s.matchAll(/\d+|[a-z]+|\[|\]/g)].map((m) => ({ text: m[0], from: m.index, to: m.index + m[0].length, kind: /\d/.test(m[0]) ? "num" : /[a-z]/.test(m[0]) ? "abc" : m[0] }));
  /** Zagrade redom zatvaranja: { num, open, close, count, depth, plain }; plain je raspakovan sadržaj, jednom. Uz njih i ceo izlaz. */
  function decode(s) {
    const pairs = [], stack = [{ out: "" }];
    let num = null;
    for (const t of tokens(s)) {
      if (t.kind === "num") num = t;
      else if (t.kind === "abc") stack.at(-1).out += t.text;
      else if (t.kind === "[") stack.push({ out: "", num: num.from, open: t.from, count: Number(num.text) });
      else {
        const { out, ...p } = stack.pop();
        pairs.push({ ...p, close: t.from, plain: out, depth: stack.length });
        stack.at(-1).out += out.repeat(p.count);
      }
    }
    return { pairs, out: stack[0].out };
  }
  const answerText = (t) => `Odgovor je ${code(t)}.`;

  // ---------- crtanje ----------
  const CW = 28, X0 = (n) => (W - n * CW + 2) / 2;
  const span = (from, to, state) => Object.fromEntries(Array.from({ length: to - from }, (_, i) => [from + i, state]));
  const head = (t) => mark.text("head", W / 2, 18, t, { anchor: "middle", cls: "label", size: 15 });
  const foot = (y, t, strong) => (t ? [mark.text("foot", W / 2, y, t, { anchor: "middle", cls: strong ? "strong" : "label", size: 16 })] : []);
  const strip = (key, y, s, look = {}, from) => [...s].map((c, i) => mark.cell(key + i, X0(s.length) + i * CW, y, CW - 2, 32, c, { size: 17, state: look[i] ?? "idle", ...(from ? { from: from(i) } : {}) }));
  const cursor = (s, at) => (at == null || at >= s.length ? [] : [mark.pointer("at", X0(s.length) + at * CW + (CW - 2) / 2, 68, "at")]);
  const label = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14 });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj ispred zagrade kaže koliko puta", height: 214,
    lead: "Zapis <code>k[tekst]</code> znači: ono u zagradi napiši k puta zaredom. U zagradi sme da bude i nova zagrada. Treba vratiti raspakovan tekst.",
    frames({ s }) {
      const f = [], { pairs, out } = decode(s), nums = tokens(s).filter((t) => t.kind === "num"), long = nums.find((t) => t.text.length > 1);
      const signs = Object.assign({}, ...pairs.map((p) => ({ [p.open]: "compare", [p.close]: "compare" })));
      f.push({ head: `zapis: ${chars(s.length)}`, say: `${s.length < out.length ? "Zapis je kraći od teksta koji opisuje. " : s.length > out.length ? "Zapis ne mora da bude kraći od teksta koji opisuje: ovaj je duži. " : ""}${pairs.length ? "U njemu su izmešane tri vrste znakova: slova, cifre i zagrade." : "Ovde su samo slova, pa nema šta da se raspakuje."}` });
      if (pairs.length) {
        f.push({ look: Object.assign({}, signs, ...nums.map((t) => span(t.from, t.to, "active"))), head: "brojevi i zagrade ne idu u izlaz", say: `Brojevi su plavi, a zagrade narandžaste. ${long ? `Broj ${code(long.text)} ima ${long.text.length} cifre: to je ${long.text}, a ne ${[...long.text].join(" pa ")}.` : "Svaki broj ovde ima jednu cifru, a dozvoljeno je do tri."} Ostalo su slova, i samo ona se vide u izlazu.` });
        const first = s.indexOf("["), close = s.indexOf("]"), own = pairs.find((p) => p.open === first);
        if (own.close !== close) f.push({ look: { [first]: "active", [close]: "compare", [own.close]: "found" }, head: "prva otvorena i prva zatvorena nisu par", say: `<b>Zamka:</b> prva zatvorena zagrada ne pripada prvoj otvorenoj. Njen par je označen zeleno, na mestu ${own.close}. Ko uzme sve do prve zatvorene, dobije komad u kom je ${code(s.slice(first + 1, close))}, sa otvorenom zagradom bez para.` });
        pairs.forEach((p, i) => f.push({ look: { ...span(p.num, p.close + 1, "seen"), ...span(p.num, p.open, "active"), [p.open]: "compare", [p.close]: "compare" }, sub: p.plain.repeat(p.count), subLabel: `${times(p.count)} po ${letters(p.plain.length)}`, head: p.depth > 1 ? `zagrada u zagradi, dubina ${p.depth}` : "spoljna zagrada", say: `${code(s.slice(p.num, p.close + 1))}: ${i && s.slice(p.open + 1, p.close) !== p.plain ? `unutra je, kad se raspakuje, ${code(p.plain)}, i to ide` : `${code(p.plain)} ide`} ${times(p.count)}.${p.count === 1 ? " Jedanput znači da zagrada ne menja ništa, ali mora da se skloni." : ""}` }));
      }
      const tail = pairs.length && /[a-z]+$/.exec(s);
      if (tail) f.push({ look: span(s.length - tail[0].length, s.length, "active"), sub: out, subLook: span(out.length - tail[0].length, out.length, "active"), subLabel: "izlaz", head: "slova posle poslednje zagrade", say: `Iza poslednje zagrade je još ${code(tail[0])}. To nije ni u jednoj zagradi, pa se napiše jednom, na kraju. Kod koji radi samo „broj, zagrada, tekst“ ovo izgubi.` });
      f.push({ sub: out, subLook: span(0, out.length, "found"), subLabel: `izlaz: ${letters(out.length)}`, head: `od ${chars(s.length)} zapisa`, answer: out, say: `${answerText(out)} Rešenja se razlikuju po tome koliko puta usput prepisuju ista slova.` });
      return f;
    },
    draw: (f, { s }) => [head(f.head), ...strip("c", 34, s, f.look), ...(f.sub == null ? [] : [label("sl", 116, f.subLabel), ...strip("o", 130, f.sub, f.subLook)])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Tekst u kom se nešto ponavlja može kraće da se zapiše: broj, pa u uglastim zagradama ono što se ponavlja. Treba uraditi obrnuto, od zapisa napraviti pun tekst.</p>
        <pre>3[a]2[bc]      ->  aaabcbc
3[a2[c]]       ->  accaccacc
2[abc]3[cd]ef  ->  abcabccdcdcdef</pre>
        <p>U drugom primeru je zagrada u zagradi: ${code("a2[c]")} je ${code("acc")}, i to ide tri puta.</p>`],
      ["Zamke", `
        <ul><li><b>Broj sa više cifara.</b> ${code("10[a]")} je deset slova a. Kad se cifre čitaju jedna po jedna, stara vrednost mora da se pomnoži sa deset pre dodavanja nove.</li>
        <li><b>Zagrada u zagradi.</b> Prva zatvorena zagrada ne mora da bude par prvoj otvorenoj.</li>
        <li><b>Slova posle zagrade</b>, i u spoljnom tekstu i u samoj zagradi: ${code("2[b10[a]c]de")}. Posle zatvorene zagrade nastavlja se tekst koji je bio započet pre otvorene.</li>
        <li><b>Broj važi samo za svoju zagradu.</b> Posle otvorene zagrade brojanje cifara kreće od nule, inače se 2 i 10 spoje u 210.</li></ul>`],
      ["Dve dužine", `
        <p>Zapis je kratak, a izlaz može da bude ogroman. Zato se složenost ne izražava samo preko dužine zapisa n, nego i preko dužine izlaza <b>L</b>. Ispod O(L) ne može niko, jer se bar toliko slova mora napisati. Pitanje je koliko puta se svako slovo napiše.</p>
        <p>U 30 znakova staje pet zagrada sa brojem 300 i pet slova. Takav izlaz bi imao 5 · 300⁵, oko dvanaest hiljada milijardi slova. Zadatak zato posebno ograničava i izlaz.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Zapis ima od 1 do 30 znakova: mala slova, cifre i uglaste zagrade. Uvek je ispravan i nema razmaka.</li>
        <li>Brojevi su od 1 do 300, i svaki stoji ispred otvorene zagrade. Cifra nikad nije deo teksta.</li>
        <li>Izlaz nema više od 100.000 znakova.</li></ul>`],
      ["Srodni zadaci", `
        <p>${problem("0385", "mini_parser", "Mini Parser")} čita isti oblik zagrada, a pravi ugnježden spisak umesto teksta. ${problem("0224", "basic_calculator", "Basic Calculator")} na isti način odlaže započet račun kad naiđe na zagradu, a u zadatku ${problem("0227", "basic_calculator_2", "Basic Calculator II")} se brojevi takođe skupljaju cifru po cifru.</p>`],
    ],
  };

  // ---------- 1. najdublja zagrada ----------
  const innermost = {
    id: "najdublja", tab: "1. Najdublja zagrada", name: "Zamena najdublje zagrade", file: "innermost", technique: ["Repeated passes"], title: "Raspakuj jednu, pa kreni od početka", height: 150,
    time: "O(n · (n + L))", space: "O(n + L)",
    lead: "Prva zatvorena zagrada uvek zatvara neku u kojoj nema drugih. Ta se zameni svojim tekstom, i dobije se kraći zapis istog izlaza. Tako dok zagrada ima.",
    pro: "Nema ni steka ni rekurzije, samo traženje i zamena u tekstu", con: "Svaka zamena ponovo čita i pomera već raspakovan tekst",
    why: [["Prednost", "Svaki međukorak je i sam ispravan zapis, pa se lako prati i proverava."], ["Mana", "Raspakovana slova se čitaju iznova za svaku sledeću zagradu."]],
    frames({ s }) {
      const f = [];
      let text = s, read = 0, told = false;
      const snap = (o) => f.push({ text, head: `pročitano u potrazi za zagradom: ${chars(read)}`, ...o });
      snap({ hl: ["pub fn decode_string"], say: "Radi se nad jednim tekstom, koji se menja dok u njemu ima zagrada. Na početku je to ceo zapis." });
      for (let close; (close = text.indexOf("]")) >= 0;) {
        read += close + 1;
        snap({ look: { ...span(0, close, "seen"), [close]: "active" }, hl: ["while let Some(close) = text.find(']') {"], say: told ? `Opet od početka: prva zatvorena zagrada je sada na mestu ${close}. Do nje se čita ${chars(close + 1)}, a među njima su i slova koja su upravo upisana.` : `Čita se sleva do prve zatvorene zagrade, na mestu ${close}. Pre nje nema drugih zatvorenih, pa zagrada koju ona zatvara nema nijednu u sebi.` });
        const open = text.lastIndexOf("[", close), num = /\d+$/.exec(text.slice(0, open))[0], from = open - num.length, inner = text.slice(open + 1, close), k = Number(num);
        snap({ look: { ...span(from, open, "active"), [open]: "compare", ...span(open + 1, close, "found"), [close]: "compare" }, hl: ["let open = text[..close].rfind('[').unwrap();", "let count = text[open - digits..open].parse().unwrap();"], say: `Njen par je najbliža otvorena levo, na mestu ${open}. ${told ? "Ispred je" : "Broj ispred nje se čita unazad, dok ima cifara:"} ${code(num)}. U zagradi je ${code(inner)}.` });
        const piece = inner.repeat(k), moved = text.length - close - 1;
        text = text.slice(0, from) + piece + text.slice(close + 1);
        snap({ look: span(from, from + piece.length, "found"), hl: ["text.replace_range(open - digits..=close, &unpacked);"], say: `Od ${code(`${num}[${inner}]`)} ostaje ${code(piece)}. ${moved ? `${plural(moved, "Znak iza nje se pomera", "Znakovi iza nje se pomeraju", "Znakovi iza nje se pomeraju")} (${moved}).` : "Iza nje nema ničega."}${told ? "" : " Dobijen je zapis koji znači isto, a ima jednu zagradu manje."}` });
        told = true;
      }
      read += text.length;
      snap({ look: span(0, text.length, "found"), done: true, answer: text, hl: ["while let Some(close) = text.find(']') {"], say: `Pročitan je ceo tekst i zatvorene zagrade nema, pa je ovo izlaz. Ukupno pročitano: ${chars(read)}, a izlaz ima ${letters(text.length)}. ${answerText(text)}` });
      return f;
    },
    draw: (f) => [head(f.head), ...strip("c", 44, f.text, f.look), ...foot(120, `tekst: ${chars(f.text.length)}`, f.done)],
    article: [
      ["Ideja", `
        <p>Zagradu bez drugih zagrada u sebi je lako raspakovati: broj, tekst, ponovi. Ako se to uradi, ostaje isti zadatak sa jednom zagradom manje. ${concept("ponavljanje-prolaza", "Prolaz se ponavlja")} dok ih ne nestane.</p>`],
      ["Kako se nađe najdublja", `
        <p>Ne mora da se traži po dubini. Dovoljno je naći <b>prvu zatvorenu</b>. Kad bi u njenoj zagradi bila neka druga, ta druga bi se zatvorila ranije, pa ova ne bi bila prva. Par joj je zato prva otvorena na koju se naiđe ulevo.</p>`],
      ["Zašto je tačno", `
        <p>Zamena ${code("k[t]")} sa k primeraka teksta ${code("t")} ne menja izlaz, jer zapis baš to i znači. Važi i kad je ta zagrada u nekoj spoljnoj: spoljna onda ponavlja gotov tekst umesto zapisa. Svaki korak uklanja jedan par, pa se petlja sigurno završi.</p>`],
      ["Složenost", `
        <p>Neka je L dužina izlaza. Tekst je u svakom trenutku dugačak najviše n + L. <b>Vreme, O(n · (n + L))</b>: zagrada ima do n / 3, a svaka traži čitanje od početka i pomeranje ostatka.</p>
        <p>Najgore je kad je velik tekst raspakovan rano, a oko njega ima još zagrada: ${code("1[1[1[100[250[abcd]]]]]")}. Izlaz ima 100.000 slova, i oko tih slova se posle svaki put traži zagrada.</p>
        <p><b>Memorija, O(n + L)</b>: tekst i komad koji se ubacuje.</p>`],
      ["Zamke", `
        <ul><li><b>Broj se čita unazad</b>, pa treba stati čim naiđe slovo ili zagrada. Sve cifre odjednom su isečak koji ${code("parse")} pročita u pravom redu.</li>
        <li><b>Broj mora da nestane zajedno sa zagradama.</b> Inače se zalepi za sledeći broj ulevo, ili ostane u izlazu.</li>
        <li><b>Zamena svih pojavljivanja istog teksta</b>, kao ${code("text.replace(...)")}, izgleda isto dok u ${code("12[a]2[a]")} ne zameni i ${code("2[a]")} unutar ${code("12[a]")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("str-find", "find")} i ${code("rfind")} vraćaju mesto u bajtovima. Svi znakovi zapisa imaju po jedan bajt, pa se sme računati ${code("open + 1")}.</li>
        <li>${concept("take-while", "take_while")} nad obrnutim bajtovima broji cifre dok ne naiđe na nešto drugo.</li>
        <li>${code("replace_range")} menja deo teksta drugim, koji sme da bude i duži i kraći. ${concept("repeat", "repeat")} zna konačnu dužinu, pa memoriju traži jednom.</li></ul>`],
    ],
  };

  // ---------- redovi započetih tekstova, za rekurziju i stek ----------
  const RY = (i) => 122 + i * 40, RH = RY(MAX_DEPTH + 1) + 36;
  function drawRows(f, { s }) {
    const out = [head(f.head), ...strip("c", 32, s, f.look), ...cursor(s, f.at)];
    f.rows.forEach((r, i) => {
      out.push(mark.text("l" + i, 24, RY(i) + 21, r.label, { cls: r.now ? "strong" : "label", size: 14 }));
      if (r.count != null) out.push(mark.cell("k" + i, 208, RY(i), 60, 32, r.count, { size: 15, state: r.countState ?? (r.now ? "idle" : "seen") }));
      out.push(mark.cell("t" + i, 288, RY(i), Math.max(38, r.text.length * 9 + 16), 32, r.text, { size: 14, state: r.state ?? (r.text ? (r.now ? "idle" : "seen") : "ghost") }));
    });
    return [...out, ...foot(RH - 12, f.foot, f.done)];
  }

  // ---------- 2. rekurzija ----------
  const recursion = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija sa zajedničkim mestom", file: "recursion", technique: ["Recursion", "Recursive descent parsing"], title: "Svaka zagrada je jedan poziv", height: RH,
    time: "O(n + d · L)", space: "O(d + L)",
    lead: "Poziv skuplja tekst dok ne naiđe na svoju zatvorenu zagradu, i vrati ga. Svi pozivi pomeraju isto mesto <code>at</code>. Uz svaki red je broj koji poziv upravo pamti i tekst koji je skupio.",
    pro: "Kod prati pravilo zapisa: u zagradi je opet zapis", con: "Tekst zagrade se napravi, pa prepiše u spoljni, i tako na svakom nivou",
    why: [["Prednost", "Ko čeka na koga vidi se iz samih poziva, bez posebne strukture."], ["Mana", "Slovo se prepisuje jednom za svaki nivo oko sebe, i kad se nivo ne ponavlja."]],
    frames({ s }) {
      const f = [], rows = [{ text: "", count: 0 }], told = {}, list = tokens(s);
      let written = 0;
      const snap = (o, last = {}) => f.push({ rows: rows.map((r, i) => ({ ...r, label: `poziv ${i + 1}${i ? "" : " (spoljni)"}`, now: i === rows.length - 1, ...(i === rows.length - 1 ? last : {}) })), head: `upisano slova u sve tekstove: ${written}`, ...o });
      const look = (t) => ({ ...span(0, t.from, "seen"), ...span(t.from, t.to, "active") });
      snap({ at: 0, hl: ["part(s.as_bytes(), &mut 0)"], say: `Prvi poziv kreće od mesta 0, sa praznim tekstom i brojem 0. Mesto je jedno za sve pozive, i deli se preko ${code("&mut")}.` });
      for (const t of list) {
        const now = rows.at(-1);
        if (t.kind === "num") {
          now.count = Number(t.text);
          snap({ at: t.to, look: look(t), hl: ["count = count * 10 + usize::from(byte - b'0')"], say: t.text.length > 1 ? `Cifre ${[...t.text].map(code).join(", ")} daju ${t.text}: svaka nova pomnoži dosadašnje sa deset, pa se doda.${told.num ? "" : " Zbog toga dužina broja nije važna."}` : `Cifra ${code(t.text)}, pa je broj ${t.text}.${told.num ? "" : " Da sledi još cifara, stara vrednost bi se množila sa deset."}` }, { countState: "active" });
          told.num = true;
        } else if (t.kind === "abc") {
          now.text += t.text; written += t.text.length;
          snap({ at: t.to, look: look(t), hl: ["_ => text.push(char::from(byte)),"], say: `${t.text.length > 1 ? "Slova" : "Slovo"} ${code(t.text)} ${t.text.length > 1 ? "idu" : "ide"} u tekst poslednjeg otvorenog poziva${rows.length > 1 ? `, a to je poziv ${rows.length}` : ""}.` }, { state: "active" });
        } else if (t.kind === "[") {
          rows.push({ text: "", count: 0 });
          snap({ at: t.to, look: look(t), hl: ["let inner = part(bytes, at);"], say: told.open ? `Još jedna otvorena zagrada, pa i još jedan poziv. Otvorenih je ${rows.length}, a svaki čuva svoj broj i svoj tekst.` : `Otvorena zagrada: poziv zove samog sebe. Spoljni stoji i čeka, a njegov broj ${now.count} ostaje kod njega.` }, { state: "active" });
          told.open = true;
        } else {
          const inner = now.text;
          snap({ at: t.to, look: look(t), foot: `vraća ${inner}`, hl: ["b']' => break,"], say: `Zatvorena zagrada završava poziv ${rows.length}. Vraća ${code(inner)}${told.close ? "." : ", a mesto je već iza zagrade, pa spoljni nastavlja odatle."}` }, { state: "compare" });
          rows.pop();
          const outer = rows.at(-1), k = outer.count;
          outer.text += inner.repeat(k); outer.count = 0; written += inner.length * k;
          snap({ at: t.to, look: look(t), hl: ["text.push_str(&inner);"], say: `Poziv ${rows.length} dobijeni tekst dodaje ${times(k)}: ${k > 1 ? `${k} · ${inner.length} = ${letters(inner.length * k)}` : letters(inner.length)}. ${k === 1 ? "Ništa nije ponovljeno, a slova su ipak prepisana." : told.close ? "" : "Primerak iz unutrašnjeg poziva se posle toga baca, pa su ta slova pisana jednom više nego što izlaz traži."}` }, { state: "found" });
          told.close = true;
        }
      }
      const out = rows[0].text;
      snap({ look: span(0, s.length, "found"), done: true, foot: out, answer: out, hl: ["while *at < bytes.len() {"], say: `Zapis je pročitan do kraja, i spoljni poziv vraća svoj tekst. Ukupno upisano: ${letters(written)}, a izlaz ih ima ${out.length}. ${answerText(out)}` }, { state: "found" });
      return f;
    },
    draw: drawRows,
    article: [
      ["Ideja", `
        <p>Pravilo zapisa je ${concept("rastavljanje-po-gramatici", "gramatika")} od jednog reda: zapis je niz delova, a deo je slovo ili broj sa zapisom u zagradi. Funkcija koja čita zapis zato kod otvorene zagrade pozove samu sebe.</p>
        <p>Dogovor je: poziv kreće od prvog znaka iza otvorene zagrade, i završi se na prvom znaku iza njoj zatvorene. Spoljni poziv nema svoju zagradu, pa ga završava kraj teksta.</p>`],
      ["Zašto je tačno", `
        <p>Zatvorena zagrada pripada poslednjoj otvorenoj, a poslednji otvoren poziv je baš onaj koji trenutno čita. Unutrašnji pozivi su svoje zatvorene zagrade već potrošili. Zato poziv nikad ne vidi tuđu.</p>`],
      ["Koliko se puta slovo napiše", `
        <p>Slovo se prvo upiše u tekst svoje zagrade. Kad se ona zatvori, prepiše se u tekst oko nje, pa opet u sledeći. Na dubini d to je d + 1 upis za isto slovo izlaza, i zato je <b>vreme O(n + d · L)</b>.</p>
        <p>Kad je svaki broj bar 2, šteta je mala: komad na svakom nivou naniže je bar upola kraći, pa su svi upisi zajedno manji od 2 · L. Dubina se plati samo na zagradama sa brojem 1, koje prepisuju ceo tekst a ne produže ga.</p>
        <p><b>Memorija, O(d + L)</b>: d otvorenih poziva i njihovi tekstovi. Dubina je u ovom zadatku najviše devet, pa stack nije u opasnosti. Kod tuđeg teksta bez granice bi bio, kao u zadatku ${problem("0385", "mini_parser", "Mini Parser")}.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto se pomera pre obrade znaka.</b> Unutrašnji poziv tada kreće iza otvorene zagrade. Obrnutim redom bi je pročitao ponovo, i pozivao se bez kraja.</li>
        <li><b>${code("count = 0")} posle zagrade.</b> Bez toga bi se u ${code("3[a]2[b]")} drugi broj nastavio na prvi i postao 32.</li>
        <li><b>Mesto kao običan broj</b> umesto ${code("&mut")}: unutrašnji poziv bi pomerio svoju kopiju, a spoljni bi sadržaj zagrade pročitao još jednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("b'0'..=b'9'")} je opseg u obrascu ${concept("match", "match")}, a ${code("byte - b'0'")} vrednost cifre.</li>
        <li>${code("push_str(&inner)")} prepiše ceo komad odjednom. Unutrašnji ${code("String")} se oslobodi na kraju grane.</li></ul>`],
    ],
  };

  // ---------- 3. stek ----------
  const stack = {
    id: "stek", tab: "3. Stek", name: "Stek posebnih tekstova", file: "stack", technique: [], title: "Započeti tekstovi čekaju na steku", height: RH,
    time: "O(n + d · L)", space: "O(d + L)",
    lead: "Otvorena zagrada odloži dosadašnji tekst i broj, i počne nov tekst. Zatvorena uradi obrnuto: vrati odloženi, i u njega gotov komad doda onoliko puta koliko broj kaže.",
    pro: "Isti račun kao rekurzija, bez ugnježdenih poziva", con: "Svaka zagrada traži nov tekst u memoriji, i svaki se na kraju prepiše u spoljni",
    why: [["Prednost", "Dubinu ograničava samo memorija."], ["Mana", "Slova se i dalje prepisuju iz teksta u tekst, po jednom za svaki nivo."]],
    frames({ s }) {
      const f = [], waiting = [], told = {};
      let current = "", count = 0, written = 0;
      const snap = (o, last = {}) => f.push({ rows: [...waiting.map((w, i) => ({ text: w.text, count: `×${w.times}`, label: i === waiting.length - 1 ? "waiting, vrh" : "waiting" })), { text: current, count, label: "count, current", now: true, ...last }], head: `upisano slova u sve tekstove: ${written}`, ...o });
      const look = (t) => ({ ...span(0, t.from, "seen"), ...span(t.from, t.to, "active") });
      snap({ at: 0, hl: ["let mut current = String::new();"], say: `Čita se znak po znak. ${code("current")} je tekst koji se upravo skuplja, a ${code("count")} broj ispred sledeće zagrade. Stek je prazan.` });
      for (const t of tokens(s)) {
        if (t.kind === "num") {
          count = Number(t.text);
          snap({ at: t.to, look: look(t), hl: ["count = count * 10 + usize::from(byte - b'0')"], say: `Broj ${t.text}${t.text.length > 1 ? `, skupljen od ${t.text.length} cifre` : ""}. Još se ne zna šta se ponavlja, pa samo stoji u ${code("count")}.` }, { countState: "active" });
        } else if (t.kind === "abc") {
          current += t.text; written += t.text.length;
          snap({ at: t.to, look: look(t), hl: ["_ => current.push(char::from(byte)),"], say: `${code(t.text)} se dodaje u ${code("current")}.${waiting.length || !told.close ? "" : " Stek je prazan, pa ovo više niko neće ponoviti."}` }, { state: "active" });
        } else if (t.kind === "[") {
          waiting.push({ text: current, times: count });
          const kept = current, k = count;
          current = ""; count = 0;
          snap({ at: t.to, look: look(t), hl: ["let outer = std::mem::take(&mut current);", "waiting.push((outer, std::mem::take(&mut count)));"], say: told.open ? `Odlažu se ${kept ? code(kept) : "prazan tekst"} i broj ${k}, a tekst i broj kreću ispočetka. Na steku ih je ${waiting.length}.` : `Otvorena zagrada: ${kept ? `dosadašnji tekst ${code(kept)}` : "dosadašnji tekst, ovde prazan,"} i broj ${k} idu na stek <b>zajedno</b>, jer će zajedno i zatrebati. ${code("mem::take")} na njihovom mestu ostavi prazan tekst i nulu.` }, { state: "active" });
          told.open = true;
        } else {
          const w = waiting.pop(), inner = current;
          current = w.text + inner.repeat(w.times); written += inner.length * w.times;
          snap({ at: t.to, look: look(t), foot: `${w.text || "(prazno)"} + ${w.times} × ${inner}`, hl: ["let inner = std::mem::replace(&mut current, outer);", "current.push_str(&inner);"], say: `Zatvorena zagrada: ${code(inner)} je gotov. Sa steka se vraća ${w.text ? code(w.text) : "prazan tekst"}, i dobija ga ${times(w.times)}. ${told.close ? "" : `To je još ${letters(inner.length * w.times)}, iako jedan primerak već postoji: on je u drugom tekstu, pa se ne može iskoristiti.`}` }, { state: "found" });
          told.close = true;
        }
      }
      snap({ look: span(0, s.length, "found"), done: true, foot: current, answer: current, hl: ["let mut current = String::new();"], say: `Zapis je pročitan, stek je prazan, i izlaz je u ${code("current")}. Ukupno upisano: ${letters(written)}, a izlaz ih ima ${current.length}. ${answerText(current)}` }, { state: "found" });
      return f;
    },
    draw: drawRows,
    article: [
      ["Ideja", `
        <p>Rekurzija za svaku otvorenu zagradu pamti dve stvari: tekst skupljen pre nje i broj ponavljanja. Isto to može da stoji na ${concept("stek", "steku")} kao par. Zatvorena zagrada uvek traži poslednji odložen par, a stek baš njega i daje.</p>`],
      ["Zašto broj i tekst idu zajedno", `
        <p>Ponekad se vidi rešenje sa dva steka, jednim za brojeve i jednim za tekstove. Radi, jer oba uvek rastu i opadaju istovremeno. Par u jednom steku to kaže i u kodu: ne postoji stanje u kom jedan ima element više.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku ${code("current")} je tekst najdublje otvorene zagrade, a na steku su tekstovi oko nje, spolja ka unutra. Kad se zagrada zatvori, njen tekst se zna ceo, i na njegovo mesto dolazi tekst oko nje, produžen za sve primerke. Posle ispravnog zapisa je svaka zagrada zatvorena, pa ostaje samo spoljni tekst.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + d · L)</b>, kao kod rekurzije i iz istog razloga: komad se napravi u svom tekstu, pa prepiše u spoljni. <b>Memorija, O(d + L)</b>. Odloženi tekstovi zajedno su deo početka izlaza, svaki svoj, pa ukupno ne prelaze L.</p>
        <p>Svaka zagrada uz to traži memoriju za svoj ${code("String")} i kasnije je oslobodi. Kod kratkih tekstova je to veći trošak od samih slova.</p>`],
      ["Zamka", `
        <p>Redosled pri zatvaranju: <b>odloženi tekst ide ispred</b>, a ponovljeni iza njega. Kad se dodaje na ${code("inner")} umesto na ${code("outer")}, ${code("a2[b]")} postane ${code("bba")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-take", "mem::take")} uzme tekst iz promenljive i ostavi prazan. Slova se ne kopiraju, premeste se samo pokazivač, dužina i kapacitet.</li>
        <li>${concept("mem-replace", "mem::replace")} jednim potezom vrati odloženi tekst na mesto tekućeg, a tekući preda.</li></ul>`],
    ],
  };

  // ---------- 4. zajednički izlaz ----------
  const OUT = 118, WAIT = 222;
  const oneOutput = {
    id: "izlaz", tab: "4. Zajednički izlaz", name: "Jedan izlaz, kraj se umnožava", file: "one_output", best: true, technique: ["Doubling"], title: "Prvi primerak je već na svom mestu", height: 306,
    time: "O(n + L)", space: "O(d + L)",
    lead: "Svako slovo ide pravo u izlaz. Stek pamti samo gde u izlazu počinje koja zagrada i njen broj. Kad se zagrada zatvori, sve od tog mesta do kraja je prvi primerak, i treba dodati samo ostale.",
    pro: "Svako slovo izlaza se upiše tačno jednom, a memorija se traži samo za izlaz i stek brojeva", con: "Zagrada ne postoji kao poseban tekst, pa se mora paziti na mesta u izlazu",
    why: [["Zašto je izabrano", "Jedino ne zavisi od dubine: O(n + L), a ispod L ne može niko."], ["Trik", "Umnožava se sve što je do tada spremno, pa se svakim korakom urađeno udvostruči."]],
    frames({ s }) {
      const f = [], waiting = [], told = {};
      let out = "", count = 0;
      const snap = (o) => f.push({ out, waiting: waiting.map((w) => ({ ...w })), count, head: `upisano slova: ${out.length}`, ...o });
      const look = (t) => ({ ...span(0, t.from, "seen"), ...span(t.from, t.to, "active") });
      snap({ at: 0, hl: ["let mut out = String::with_capacity(s.len());"], say: "Postoji samo jedan tekst, izlaz, i u njega se samo dodaje. Ništa se neće ni brisati ni seliti." });
      for (const t of tokens(s)) {
        if (t.kind === "num") {
          count = Number(t.text);
          snap({ at: t.to, look: look(t), counting: true, hl: ["count = count * 10 + usize::from(byte - b'0')"], say: `Broj ${t.text}${t.text.length > 1 ? `: ${[...t.text].slice(1).reduce((a, c) => `${a}, pa ${a.split(" ").at(-1)}${c}`, t.text[0])}` : ""}. Izlaz se ne menja.` });
        } else if (t.kind === "abc") {
          out += t.text;
          snap({ at: t.to, look: look(t), fresh: span(out.length - t.text.length, out.length, "active"), hl: ["_ => out.push(char::from(byte)),"], say: `${code(t.text)} ide pravo na kraj izlaza${waiting.length ? `, iako smo još u zagradi${told.abc ? "" : ". Ako treba više primeraka, ovaj će svakako biti prvi, i to baš ovde"}` : ""}.` });
          if (waiting.length) told.abc = true;
        } else if (t.kind === "[") {
          waiting.push({ start: out.length, times: count }); count = 0;
          snap({ at: t.to, look: look(t), start: out.length, hl: ["waiting.push((out.len(), count));"], say: told.open ? `Nova zagrada počinje na mestu ${out.length} u izlazu, i ide ${times(waiting.at(-1).times)}.` : `Otvorena zagrada: pamti se da njen tekst počinje na mestu ${out.length} u izlazu i da ide ${times(waiting.at(-1).times)}. To su <b>dva broja, a ne tekst</b>.` });
          told.open = true;
        } else {
          const w = waiting.pop(), len = out.length - w.start, end = w.start + len * w.times;
          snap({ at: t.to, look: look(t), start: w.start, fresh: span(w.start, out.length, "compare"), hl: ["let (start, times) = waiting.pop().unwrap();", "let end = start + (out.len() - start) * times;"], say: `Zatvorena zagrada. Njen tekst je sve od mesta ${w.start} do kraja: ${code(out.slice(w.start))}, ${letters(len)}. ${w.times === 1 ? "Ide jednom, a to je već tu, pa se <b>ne upisuje ništa</b>." : `Za ${times(w.times)} izlaz mora da stigne do dužine ${w.start} + ${len} · ${w.times} = ${end}.`}` });
          while (out.length < end) {
            const old = out.length, ready = old - w.start, step = Math.min(ready, end - old);
            out += out.slice(w.start, w.start + step);
            snap({ at: t.to, look: look(t), start: w.start, copied: { from: w.start, to: old, step }, fresh: { ...span(w.start, w.start + step, "compare"), ...span(old, old + step, "found") }, hl: ["out.extend_from_within(start..start + step);"], say: `${step === ready ? `Spremnih primeraka: ${ready / len}. ${ready / len > 1 ? "Dodaju se svi odjednom" : "Doda se još jedan"}, pa ih je sada ${(2 * ready) / len}.` : `Do kraja ${plural(step / len, "nedostaje", "nedostaju", "nedostaje")} još ${step / len}, pa se uzima samo toliko.`}${told.copy ? "" : " Izvor i odredište su u istom izlazu: čita se od mesta zagrade, a piše na kraj."}` });
            told.copy = true;
          }
        }
      }
      snap({ look: span(0, s.length, "found"), fresh: span(0, out.length, "found"), done: true, answer: out, hl: ["pub fn decode_string"], say: `Izlaz je već gotov i samo se vrati. Ukupno upisano: ${letters(out.length)}, tačno koliko ih u njemu i ima. ${answerText(out)}` });
      return f;
    },
    draw(f, { s, out: whole }) {
      const x = (i) => X0(whole.length) + i * CW, m = [head(f.head), ...strip("c", 32, s, f.look), ...cursor(s, f.at)];
      [...f.out].forEach((c, i) => m.push(mark.cell("o" + i, x(i), OUT, CW - 2, 32, c, { size: 17, state: f.fresh?.[i] ?? "idle", ...(f.copied && i >= f.copied.to ? { from: { x: x(i - f.copied.to + f.copied.from), y: OUT } } : {}) })));
      for (let i = f.out.length; i < whole.length; i++) m.push(mark.cell("g" + i, x(i), OUT, CW - 2, 32, "", { state: "ghost" }));
      if (f.start != null && f.start < whole.length) m.push(mark.pointer("start", x(f.start) + (CW - 2) / 2, OUT + 36, "start"));
      m.push(mark.text("wl", 24, WAIT + 21, "waiting: (start, times)", { cls: "label", size: 14 }));
      f.waiting.forEach((w, i) => m.push(mark.cell("w" + i, 208 + i * 92, WAIT, 84, 32, `(${w.start}, ${w.times})`, { size: 14, state: i === f.waiting.length - 1 ? "compare" : "seen" })));
      if (!f.waiting.length) m.push(mark.text("we", 208, WAIT + 21, "prazan", { cls: "label", size: 13 }));
      m.push(mark.text("cl", 640, WAIT + 21, "count", { cls: "label", size: 14, anchor: "end" }), mark.cell("cn", 652, WAIT, 60, 32, f.count, { size: 15, state: f.counting ? "active" : "idle" }));
      return [...m, ...foot(290, f.done ? f.out : "", true)];
    },
    article: [
      ["Ideja", `
        <p>Kod posebnih tekstova se komad napravi sa strane, pa prenese na svoje mesto. Ali mesto se zna i unapred: prvi primerak zagrade u izlazu stoji tačno tamo gde je izlaz stao kad je zagrada otvorena. Zato slova mogu odmah da idu tamo.</p>
        <p>Od zagrade je onda dovoljno zapamtiti <b>gde počinje</b> i <b>koliko puta ide</b>. Kad se zatvori, njen tekst je kraj izlaza, od početka zagrade nadalje. Taj kraj treba ponoviti još ${code("times − 1")} puta.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: posle svakog pročitanog znaka je u izlazu ono što bi se dobilo kad bi se sve još otvorene zagrade ponavljale jednom. Slovo je očigledno. Otvorena zagrada ne dodaje ništa. Zatvorena od jednog primerka napravi ${code("times")}, a unutrašnje su do tada već pune, pa se umnožava gotov tekst.</p>
        <p>Na kraju otvorenih zagrada nema, pa je izlaz ceo odgovor.</p>`],
      ["Zašto se svako slovo piše tačno jednom", `
        <p>U izlaz se samo dodaje, i ništa se iz njega ne briše. Koliko slova ima na kraju, toliko ih je i upisano: L. Zagrada sa brojem 1 zato ne košta ništa, ma koliko teksta bilo u njoj, a rekurzija i stek ga celog prepišu.</p>`],
      ["Udvostručavanje", `
        <p>Primerci bi mogli da se dodaju jedan po jedan. Za ${code("300[a]")} bi to bilo 299 dodavanja po jedno slovo, a svako ima svoj trošak provere. Umesto toga se dodaje sve što već postoji: 1, 2, 4, 8 primeraka, i na kraju ostatak. To je devet dodavanja, sa istim brojem slova. Vidi ${concept("udvostrucavanje", "udvostručavanje")}.</p>
        <p>Ostatak je uvek ceo broj primeraka, jer su i spremna i ciljna dužina umnošci dužine jednog. A početak spremnog dela, koliko god dug, počinje od prvog slova primerka, pa se nastavak uklapa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + L)</b>: svaki znak zapisa se pročita jednom, svako slovo izlaza upiše jednom. Manje od toga nije moguće. <b>Memorija, O(d + L)</b>: izlaz i po dva broja za svaku otvorenu zagradu.</p>`],
      ["Zamke", `
        <ul><li><b>Prvi primerak je već tu.</b> Treba dodati ${code("times − 1")}, a ne ${code("times")}.</li>
        <li><b>Broj 0.</b> Zadatak ga ne dozvoljava. Kad bi ga dozvolio, prvi primerak bi trebalo obrisati: ${code("out.truncate(start)")}.</li>
        <li><b>Dužina zagrade se računa pre umnožavanja</b>, jer se ${code("out.len()")} u petlji menja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("out.push_str(&out[start..])")} se ne prevodi: isti tekst bi se u isto vreme čitao i menjao. ${code("extend_from_within")} dobija samo mesta, pa sam bezbedno uradi oba. Više o tome je na stranici ${concept("extend", "extend")}.</li>
        <li>${code("String::extend_from_within")} postoji od Rusta 1.87. ${code("Vec<u8>")} isto ume od 1.53: na starijem prevodiocu izlaz može da bude niz bajtova, a na kraju ide ${code("String::from_utf8(out).unwrap()")}. Ta provera nije besplatna; izmerena je u poređenju.</li>
        <li>${code("reserve")} unapred traži memoriju za celu zagradu. Bez toga bi tekst rastao u više koraka, i pri svakom mogao da se preseli.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 394, title: "Decode String", difficulty: "Srednje", url: "https://leetcode.com/problems/decode-string/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: zapis broj[tekst] se u programima ne sreće, a za sažimanje služi gotova biblioteka; provera zagrada je na kartici ugnjezdjenost, a račun iz teksta na kartici izraz-iz-teksta",
      summary: "Raspakuj zapis oblika k[tekst], u kom se ono u zagradi ponavlja k puta, a zagrade mogu biti jedna u drugoj.",
      topics: ["Recursion", "Stack", "Strings"],
      techniques: ["Doubling", "Recursion", "Recursive descent parsing", "Repeated passes"],
      structures: ["Stack", "String", "Vec"],
      rust: ["extend", "match", "mem::replace", "mem::take", "parse", "push and pop", "repeat", "str::find", "take_while", "while let"],
    },
    input: {
      fields: [{ id: "s", label: "zapis", size: 34 }],
      presets: [
        { label: "Zagrada u zagradi, dve cifre, slova posle", values: { s: "2[b10[a]c]de" } },
        { label: "LeetCode 1", values: { s: "3[a]2[bc]" } },
        { label: "LeetCode 2", values: { s: "3[a2[c]]" } },
        { label: "LeetCode 3", values: { s: "2[abc]3[cd]ef" } },
        { label: "Zagrade koje ne ponavljaju", values: { s: "1[1[1[2[xy]]]]z" } },
        { label: "Broj 25", values: { s: "25[a]" } },
        { label: "Bez zagrada", values: { s: "rust" } },
      ],
      parse(q) {
        const s = q.s.replace(/\s/g, "");
        if (!s) throw new Error("zapis: upiši bar jedno slovo.");
        if (!/^[a-z0-9[\]]*$/.test(s)) throw new Error("zapis: dozvoljena su mala slova a–z, cifre i uglaste zagrade.");
        if (/\d(?![\d[])/.test(s) || /(^|\D)\[/.test(s)) throw new Error("zapis: broj ide tačno ispred otvorene zagrade, i svaka zagrada mora da ga ima.");
        if (/\[\]/.test(s)) throw new Error("zapis: zagrada ne sme da bude prazna.");
        if (/(^|\D)0/.test(s)) throw new Error("zapis: broj je od 1 do 300, bez nule na početku.");
        let depth = 0, deepest = 0;
        for (const c of s) { depth += (c === "[") - (c === "]"); if (depth < 0) break; deepest = Math.max(deepest, depth); }
        if (depth) throw new Error("zapis: svaka otvorena zagrada mora da ima svoju zatvorenu.");
        if (tokens(s).some((t) => t.kind === "num" && Number(t.text) > 300)) throw new Error("zapis: broj je od 1 do 300.");
        if (deepest > MAX_DEPTH) throw new Error(`zapis: za prikaz treba najviše ${MAX_DEPTH} zagrade jedna u drugoj.`);
        // Dužina se računa pre raspakivanja, da kratak zapis ne bi napravio ogroman tekst.
        const sizes = [0], counts = [];
        let longest = s.length;
        for (const t of tokens(s)) {
          if (t.kind === "num") counts.push(Number(t.text));
          else if (t.kind === "abc") sizes[sizes.length - 1] += t.text.length;
          else if (t.kind === "[") sizes.push(0);
          else { const size = sizes.pop() * counts.pop(); sizes[sizes.length - 1] += size; longest = Math.max(longest, size); }
        }
        if (Math.max(longest, sizes[0]) > MAX) throw new Error(`zapis: za prikaz i zapis i izlaz treba da imaju najviše ${chars(MAX)}.`);
        for (let text = s, close; (close = text.indexOf("]")) >= 0;) {
          text = text.slice(0, close + 1).replace(/(\d+)\[([a-z]*)\]$/, (_, k, t) => t.repeat(Number(k))) + text.slice(close + 1);
          if (text.length > MAX) throw new Error(`zapis: i dok se raspakuje treba da ima najviše ${chars(MAX)}.`);
        }
        return { s, out: decode(s).out };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), word = () => Array.from({ length: 1 + r(3) }, () => "abcdxyz"[r(7)]).join("");
        const text = (depth) => Array.from({ length: 1 + r(3) }, () => (depth < MAX_DEPTH && r(5) < 3 ? `${[1, 2, 2, 3, 4, 10, 12][r(7)]}[${text(depth + 1)}]` : word())).join("");
        for (;;) { try { return this.parse({ s: text(0) }); } catch { /* ne staje na scenu, probaj drugi */ } }
      },
      /** Nezavisno od scena: spolja ka unutra, tako što se svaka spoljna zagrada prepiše k puta pre raspakivanja. */
      valid({ s }, answer) {
        const open = (t) => {
          const at = t.search(/\d/);
          if (at < 0) return t;
          const from = t.indexOf("[", at);
          let end = from, depth = 0;
          do { depth += (t[end] === "[") - (t[end] === "]"); end++; } while (depth);
          let all = "";
          for (let k = parseInt(t.slice(at), 10); k > 0; k--) all += open(t.slice(from + 1, end - 1));
          return t.slice(0, at) + all + open(t.slice(end));
        };
        return answer === open(s);
      },
    },
    scenes: [task, innermost, recursion, stack, oneOutput],
    compare: {
      nLabel: "najviše slova u izlazu", race: [10, 100, 1000, 10000, 100000],
      layouts: [["mixed", "izmešano"], ["words", "deset slova"], ["letter", "jedno slovo"], ["ones", "zagrade sa brojem 1"]],
      benchNote: "Zapis uvek ima najviše 30 znakova, a n je dužina izlaza. „Deset slova“ i „jedno slovo“ govore šta se ponavlja, u jednoj, dve ili tri zagrade. Kod „zagrade sa brojem 1“ oko teksta ih je onoliko koliko staje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiji zapis, osim što je kod poslednja tri rasporeda oblik isti, a slova se menjaju.",
      verdictTitle: "Izabrano: jedan izlaz, kraj se umnožava",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { mixed: "izmešano", words: "deset slova", letter: "jedno slovo", ones: "zagrade sa brojem 1" }, names = { innermost: "zamena najdublje", recursion: "rekurzija", stack: "stek" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.one_output * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.one_output)}`)));
        const N = 100000, m = at("mixed", N), o = at("ones", N), mid = at("mixed", 1000), a = at("letter", 1000), p = at("mixed", 10);
        const plain = Object.keys(names).filter((k) => p[`plain_${k}`] < p.plain_one_output * 0.97).map((k) => `${names[k]} ${t(p[`plain_${k}`])}`);
        return `<p>Jedino rešenje u O(n + L): ništa se ne pravi sa strane, i nijedno slovo se ne piše dvaput. Za izlaz od 1.000 slova treba mu ${t(mid.one_output)}, steku ${t(mid.stack)}, a za 100.000 slova ${t(m.one_output)} prema ${t(m.stack)}.</p>
        <ul><li><b>Zašto ne stek posebnih tekstova:</b> na izmešanom ulazu je za najveći izlaz ${x(m.stack, m.one_output)} puta sporiji. Kad su oko istog izlaza zagrade sa brojem 1, sporiji je ${x(o.stack, o.one_output)} puta: ceo tekst se prepisuje za svaku od njih, a zajednički izlaz ne upisuje ništa.</li>
        <li><b>Zašto ne rekurzija:</b> isti račun kao stek i skoro isto vreme, ${t(m.recursion)} na izmešanom i ${t(o.recursion)} sa zagradama broja 1.</li>
        <li><b>Zašto ne zamena najdublje:</b> ${t(m.innermost)} na izmešanom, i ${t(o.innermost)} sa zagradama broja 1, ${x(o.innermost, o.one_output)} puta sporije od izabranog. Za kratke izlaze je ipak blizu, jer tada nema šta da se prepisuje.</li>
        <li><b>Koliko donosi udvostručavanje:</b> kad se jedno slovo ponavlja do dužine 1.000, ${t(a.one_output)} umesto ${t(a.one_simple)}, koliko traje dodavanje primerak po primerak.</li>
        <li><b>Izlaz kao niz bajtova</b>, za starije verzije Rusta: ${t(m.one_bytes)} umesto ${t(m.one_output)} za najveći izlaz, jer se na kraju proverava da li je tekst ispravan UTF-8. Za 1.000 slova ${t(mid.one_bytes)} umesto ${t(mid.one_output)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom zapisu sa zagradama."} ${plain.length ? `Bez ijedne zagrade, na 30 slova, brže je: ${plain.join(", ")}, prema ${t(p.plain_one_output)}. Zamena tada samo utvrdi da zagrade nema i vrati isti tekst.` : `Bez ijedne zagrade, na 30 slova, treba mu ${t(p.plain_one_output)}, a zameni najdublje ${t(p.plain_innermost)}.`}</li></ul>`;
      },
      article: [
        ["Koliko puta se slovo napiše", `
          <table><thead><tr><th>rešenje</th><th>gde nastaje tekst zagrade</th><th>upisa po slovu izlaza</th></tr></thead><tbody>
          <tr><td>zamena najdublje</td><td>u samom zapisu</td><td>do dva po zagradi, i ponovno čitanje za svaku sledeću</td></tr>
          <tr><td>rekurzija</td><td>u tekstu svog poziva</td><td>najviše d + 1</td></tr>
          <tr><td>stek</td><td>u posebnom tekstu na steku</td><td>najviše d + 1</td></tr>
          <tr><td>zajednički izlaz</td><td>odmah na svom mestu</td><td>tačno 1</td></tr></tbody></table>
          <p>Ovde d može da bude najviše devet, pa razlika između drugog i četvrtog nije dramatična. Ali ista zamisao, da se piše na konačno mesto umesto u pomoćni tekst, vredi svuda gde se tekst sastavlja iz ugnježdenih delova: kod ispisa stabla, JSON-a ili HTML-a.</p>`],
        ["Ista tehnika u sažimanju podataka", `
          <p>„Prepiši toliko bajtova od tog mesta u onome što je već ispisano“ je osnovna naredba formata iz porodice LZ77, na kojoj počivaju zip, gzip i PNG. I tamo izvor sme da se preklopi sa odredištem, pa se od jednog slova dobije niz. Naš zapis ume samo da ponovi ono što je neposredno pre toga.</p>`],
        ["Kad zapis stiže od nekog drugog", `
          <p>Mali ulaz sa ogromnim izlazom je poznat način da se program obori: „zip bomba“. Zato se dužina izlaza računa <b>pre</b> raspakivanja. Prolaz je isti, samo stek umesto mesta čuva dužine, a množenje mora da proveri prekoračenje. Kad dužina pređe dozvoljenu, vraća se greška, a memorija nije ni zatražena.</p>
          <p>Ista mera ograničava i rekurziju: dubina tuđeg teksta ne sme da odlučuje koliko će stack-a program potrošiti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa zajedničkim izlazom.</b> Poziv dobija ${code("&mut String")}, a po povratku umnoži kraj. Isti broj upisa kao izabrano, samo mesta zagrada stoje u pozivima umesto na steku.</li>
          <li><b>Čitanje unazad.</b> Zapis se čita zdesna, pa se kod otvorene zagrade broj tek čita. Radi isto, uz obrtanje izlaza na kraju.</li>
          <li><b>Regularni izrazi.</b> Obrazac „broj, zagrada, slova, zagrada“ i zamena dok ima pogodaka. To je prvo rešenje drugim alatom, a Rust za to traži poseban paket.</li>
          <li><b>Izlaz bez raspakivanja.</b> Kad treba samo k-ti znak, a ne ceo tekst, dovoljne su dužine: vraća se unazad kroz zapis i mesto deli dužinom zagrade.</li></ul>`],
      ],
    },
  });
})();
