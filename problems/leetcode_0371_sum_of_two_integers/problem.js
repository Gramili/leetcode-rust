// Sum of Two Integers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const fmt = (n) => String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ".").replace(/^/, n < 0 ? "−" : "");
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MIN = -(2 ** 31), MAX = 2 ** 31 - 1, BITS = 32;

  // ---------- račun ----------
  const bit = (v, p) => (v >>> p) & 1;
  const ones = (v) => range(BITS).filter((p) => bit(v, p));
  /** Spisak mesta za tekst; tri ili više uzastopnih idu kao „od 4 do 31“. */
  const places = (list) => {
    const runs = [];
    for (const p of list) if (runs.length && runs.at(-1)[1] === p - 1) runs.at(-1)[1] = p; else runs.push([p, p]);
    return `${list.length > 1 ? "mestima" : "mestu"} ${join(runs.flatMap(([l, h]) => (h - l > 1 ? [`od ${l} do ${h}`] : h > l ? [l, h] : [l])))}`;
  };

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const STEP = 18, LEFT = 170, H = 27, X = (p) => LEFT + (BITS - 1 - p) * STEP;
  const cell = (key, p, y, v, state) => mark.cell(`${key}_${p}`, X(p), y, STEP - 2, H, v, { size: 12, state });
  const header = () => range(BITS).map((p) => label("pl" + p, X(p) + 8, 16, p, { anchor: "middle", size: 10 }));
  const name = (key, y, t) => label(key + "n", LEFT - 9, y + 18, t, { anchor: "end", size: 13 });
  /** Jedan broj: natpis levo i 32 bita. `look(p)` daje stanje mesta, a `text(p)` sadržaj kad nije sam bit. */
  const row = (key, y, t, v, look, text = (p) => bit(v, p)) => [name(key, y, t), ...range(BITS).map((p) => cell(key, p, y, text(p), look(p)))];
  const plain = (v) => (p) => (bit(v, p) ? "seen" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zbir je zbir bez prenosa plus prenosi", height: 330,
    lead: "Data su dva cela broja, <code>a</code> i <code>b</code>. Vrati njihov zbir, a da se u rešenju ne pojave operatori <code>+</code> i <code>−</code>.",
    frames({ a, b }) {
      const x = a ^ b, both = a & b, c = both << 1, sum = a + b, f = [], neg = [a, b].filter((v) => v < 0), wrap = x + c !== sum;
      f.push({ say: `Procesor ova dva broja čuva kao po 32 bita. Mesta su numerisana zdesna, od 0 do 31, a jedinica na mestu p vredi 2 na p.`, note: `${fmt(a)} i ${fmt(b)} u 32 bita` });
      f.push({ sign: true, note: neg.length ? "mesto 31 vredi −2.147.483.648" : "mesto 31 je kod oba broja 0", say: neg.length ? `Mesto 31 je izuzetak: ono vredi <b>minus</b> 2 na 31. Zato je ${fmt(neg[0])} zapisano kao −2.147.483.648 + ${fmt(neg[0] + 2 ** 31)}. Sva ostala mesta su obična, pa se i negativan broj sabira po istim pravilima kao pozitivan.`
        : "Mesto 31 je izuzetak: ono vredi <b>minus</b> 2 na 31, i po njemu se poznaje negativan broj. Oba broja ovde tu imaju nulu, dakle nisu negativna." });
      f.push({ x, note: both ? `a ^ b = ${fmt(x)}, a zbir je ${fmt(sum)}` : `a ^ b = ${fmt(x)}`, say: both ? `XOR sabira svako mesto za sebe: 0 + 1 je 1, a 1 + 1 je 0. Tu se krije zamka: kod 1 + 1 se gubi prenos. Zato na ${places(ones(both))} nedostaje ${ones(both).length > 1 ? "po " : ""}jedna jedinica za susedno levo mesto, i ${fmt(x)} nije zbir.`
        : `XOR sabira svako mesto za sebe: 0 + 1 je 1, a 1 + 1 bi bilo 0 uz izgubljen prenos. Ovde nigde nema dve jedinice na istom mestu, pa se ništa ne gubi.` });
      f.push({ x, c, note: `(a & b) << 1 = ${fmt(c)}`, say: both ? `AND nađe mesta gde su obe cifre 1, a pomeranje za jedno mesto ulevo stavi prenose tamo gde pripadaju. Taj broj je ${fmt(c)}.${bit(both, 31) ? " Prenos sa mesta 31 nema kuda: on bi vredeo 2 na 32, i otpada." : ""}` : "AND je nula: nema nijednog mesta sa dve jedinice, pa nema ni prenosa." });
      f.push({ x, c, sum, answer: sum, note: `${fmt(x)} i ${fmt(c)} zajedno su ${fmt(sum)}`, say: `Ništa nije izgubljeno: zbir bez prenosa i prenosi zajedno daju pravi zbir, <b>${fmt(sum)}</b>.${wrap ? " Ovde se pri tome računa ukrug, pa se 2 na 32 odbacuje." : ""} ${both ? "Ali to je opet sabiranje dva broja. Rešenja se razlikuju po tome kako izlaze iz tog kruga." : "Pošto prenosa nema, posao je već gotov."}` });
      return f;
    },
    draw(f, { a, b }) {
      const both = a & b, out = header(), look = (v) => (p) => (f.sign ? (p === 31 ? (bit(v, p) ? "compare" : "active") : bit(v, p) ? "seen" : "idle") : f.x != null && f.sum == null && bit(both, p) ? "compare" : f.sum != null ? "dim" : plain(v)(p));
      out.push(...row("a", 26, `a = ${fmt(a)}`, a, look(a)), ...row("b", 60, `b = ${fmt(b)}`, b, look(b)));
      if (f.x != null) out.push(...row("x", 112, "a ^ b", f.x, (p) => (f.c == null && bit(both, p) ? "compare" : bit(f.x, p) ? "active" : "idle")));
      if (f.c != null) out.push(...row("c", 146, "(a & b) << 1", f.c, (p) => (bit(f.c, p) ? "active" : "idle")));
      if (f.sum != null) out.push(...row("s", 198, "zbir", f.sum, () => "found"));
      out.push(center("note", 284, f.note));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Sabiranje postoji u svakom procesoru, ali ovde se traži da se sastavi od sitnijih radnji: ${code("&")}, ${code("|")}, ${code("^")} i pomeranja. Zabranjeni su ${code("+")} i ${code("-")}.</p>
        <pre>a = 1,  b = 2    ->  3
a = 2,  b = 3    ->  5
a = 13, b = -5   ->  8</pre>
        <p>Brojevi u zadatku su od −1000 do 1000, a sva rešenja ovde rade za ceo ${code("i32")}.</p>`],
      ["Ključno zapažanje", `
        <p>Za svaka dva broja važi</p>
        <pre>a + b  =  (a ^ b)  +  2 · (a &amp; b)</pre>
        <p>Dokaz ide mesto po mesto. Ako je na mestu tačno jedna jedinica, ona je u ${code("a ^ b")}. Ako su dve, vrede dva puta 2<sup>p</sup>, a baš toliko daje drugi sabirak. Ako nema nijedne, nema je ni desno. Množenje sa 2 je pomeranje ulevo za jedno mesto.</p>`],
      ["Negativni brojevi i komplement dvojke", `
        <p>Najviše mesto u ${code("i32")} vredi −2<sup>31</sup>, a ostala 2<sup>p</sup>. Ovaj zapis se zove komplement dvojke. Broj −5 je −2<sup>31</sup> + 2.147.483.643, a isti bitovi pročitani bez znaka daju 2<sup>32</sup> − 5.</p>
        <p>U tome je cela poenta: <b>negativan broj −x je zapisan kao 2<sup>32</sup> − x</b>. Kad se 13 i −5 saberu kao brojevi bez znaka, dobije se 2<sup>32</sup> + 8. Prenos koji izađe preko mesta 31 vredi baš 2<sup>32</sup>, i pošto za njega nema mesta, ostane 8. Zato isti sabirač radi i za pozitivne i za negativne, i nijedno rešenje ovde ne pita za znak.</p>
        <p>To je ${concept("modularna-aritmetika", "računanje ukrug")} sa modulom 2<sup>32</sup>.</p>`],
      ["Zašto negativni brojevi ipak prave razliku", `
        <p>Mali negativan broj ima dug niz jedinica na vrhu. Kad se sabere sa pozitivnim i zbir nije negativan, prenos mora da prođe kroz ceo taj niz. Za 13 i −5 prenos kreće sa mesta 0 i ide do mesta 31. Rešenje koje prenos pomera po jedno mesto tu ima najviše posla.</p>`],
      ["Zamke", `
        <ul><li><b>Samo XOR.</b> Za 1 i 2 je tačan, a za 2 i 3 daje 1 umesto 5.</li>
        <li><b>Pomeranje udesno.</b> Kod negativnog ${code("i32")} operator ${code(">>")} sleva dopisuje jedinice, pa petlja „dok broj nije nula“ sa njim nikad ne stane.</li>
        <li><b>Jezici sa neograničenim brojevima.</b> U Python-u prenos ne ispada na mestu 32, pa ista petlja za suprotne znakove ne staje dok se broj ručno ne ograniči na 32 bita.</li></ul>`],
    ],
  };

  // ---------- 1. mesto po mesto ----------
  function adder({ a, b }) {
    const c = [0], s = [];
    for (let p = 0; p < BITS; p++) { const x = bit(a, p), y = bit(b, p); s.push(x ^ y ^ c[p]); c.push(x + y + c[p] > 1 ? 1 : 0); }
    let same = BITS - 1;
    const eq = (p, q) => bit(a, p) === bit(a, q) && bit(b, p) === bit(b, q) && c[p] === c[q];
    while (same > 0 && eq(same - 1, same)) same--;
    return { c, s, same };
  }
  const digit = {
    id: "mesto_po_mesto", tab: "1. Mesto po mesto", name: "Mesto po mesto", file: "bit_by_bit", technique: ["Carry propagation", "Digit by digit"], title: "Sabirač: tri cifre ulaze, dve izlaze", height: 300,
    time: "O(w)", space: "O(1)",
    lead: "Kao sabiranje na papiru, samo u osnovi 2: krene se od desnog mesta, saberu se dve cifre i prenos, napiše se jedna cifra, a prenos ide levo.",
    pro: "Najlakše za razumevanje, i uvek traje isto", con: "Prolazi kroz sva 32 mesta i kad su brojevi mali",
    why: [["Prednost", "Isti postupak radi za svaku osnovu i za brojeve bilo koje dužine."], ["Mana", "Za 1 + 2 radi isto koliko i za najveće brojeve."]],
    frames({ a, b }) {
      const { c, s, same } = adder({ a, b }), f = [], CARRY = "carry = ((x & y) | (carry & (x ^ y))) << 1;", BODY = ["sum |= x ^ y ^ carry;", CARRY, "place <<= 1;"];
      f.push({ p: -1, hl: ["let (mut sum, mut carry) = (0, 0);", "let mut place = 1;"], say: `Kreće se od mesta 0. Maska ${code("place")} ima jednu jedinicu, na mestu koje se trenutno sabira. Brojač mesta zato ne treba, a ni sabiranje koje bi ga uvećavalo.` });
      let seen = 0;
      for (let p = 0; p < BITS; p++) {
        const x = bit(a, p), y = bit(b, p), n = x + y + c[p];
        if (p > same && BITS - 1 - same >= 3) {
          f.push({ p: BITS - 1, from: p, hl: BODY, say: `Od mesta ${p} do mesta 31 su iste tri cifre kao na mestu ${same}, pa i svako daje isto: piše se ${s[p]}${c[p] ? ", a prenos ide dalje" : ", bez prenosa"}. Ovde je tih ${BITS - p} ${plural(BITS - p, "krug prikazan", "kruga prikazana", "krugova prikazano")} odjednom, a petlja ih radi jedan po jedan.` });
          break;
        }
        f.push({ p, from: p, hl: BODY, say: !seen++ ? `Mesto 0: ${x} + ${y}, a prenosa još nema. Zbir je ${n}, pa se piše ${s[p]}${c[p + 1] ? ", a jedinica se prenosi na mesto 1" : " i ništa se ne prenosi"}. XOR daje cifru, jer je ona 1 kad jedinica ima neparno mnogo.`
          : n === 3 ? `Mesto ${p}: ${x} + ${y} i prenos 1 su 3, binarno 11. Piše se 1 i prenosi 1.` : `Mesto ${p}: ${x} + ${y}${c[p] ? " i prenos 1" : ""} je ${n}${n === 2 ? ", binarno 10. Piše se 0 i prenosi 1" : `. Piše se ${n}, a prenosa ${p === 31 ? "nema" : "dalje nema"}`}.` });
      }
      f.push({ p: BITS, done: true, answer: a + b, hl: ["while place != 0 {"], say: `Posle mesta 31 jedinica ispadne iz maske, i ${code("place")} postane 0.${c[BITS] ? " Isto se desi i sa poslednjim prenosom: on vredi 2 na 32, i baš treba da nestane." : ""} Bitovi zbira čitaju se kao <b>${fmt(a + b)}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const { c, s } = adder({ a, b }), here = (p) => p >= f.from && p <= f.p && !f.done, out = header(), top = (v) => (p) => (here(p) ? (bit(v, p) ? "active" : "compare") : p < f.p ? "dim" : plain(v)(p));
      out.push(...row("c", 26, "prenos", 0, (p) => (p > Math.max(0, f.p + 1) ? "ghost" : here(p) ? (c[p] ? "active" : "compare") : f.done ? "dim" : c[p] ? "active" : "idle"), (p) => (p > Math.max(0, f.p + 1) ? "" : c[p])));
      out.push(...row("a", 60, `a = ${fmt(a)}`, a, top(a)), ...row("b", 94, `b = ${fmt(b)}`, b, top(b)));
      out.push(...row("s", 146, "sum", 0, (p) => (p > f.p ? "ghost" : f.done || here(p) ? "found" : "seen"), (p) => (p > f.p ? "" : s[p])));
      out.push(center("n", 236, f.done ? `zbir: ${fmt(a + b)}` : f.p < 0 ? "place je na mestu 0" : f.from < f.p ? `mesta od ${f.from} do ${f.p}` : `mesto ${f.p}: ${bit(a, f.p)} i ${bit(b, f.p)}, prenos ${c[f.p]}`));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Sabiranje cifru po cifru, sa ${concept("prenos-cifre", "prenosom")}. U osnovi 2 su cifre samo 0 i 1, pa se tablica sabiranja cela zapiše logičkim radnjama. Isti posao nad brojevima zadatim kao tekst je zadatak ${problem("0067", "add_binary", "Add Binary")}.</p>`],
      ["Dve formule", `
        <table><thead><tr><th>jedinica među tri ulaza</th><th>zbir</th><th>cifra</th><th>prenos</th></tr></thead><tbody>
        <tr><td>0</td><td>00</td><td>0</td><td>0</td></tr>
        <tr><td>1</td><td>01</td><td>1</td><td>0</td></tr>
        <tr><td>2</td><td>10</td><td>0</td><td>1</td></tr>
        <tr><td>3</td><td>11</td><td>1</td><td>1</td></tr></tbody></table>
        <p>Cifra je 1 za neparan broj jedinica, a to je tačno ${concept("xor", "XOR")} sva tri ulaza. Prenos je 1 kad su bar dve: ili su obe cifre 1, ili je jedna od njih 1 i stigao je prenos. U elektronici se ovo kolo zove potpuni sabirač.</p>`],
      ["Zašto je tačno", `
        <p>Posle mesta p je u ${code("sum")} poslednjih p + 1 cifara pravog zbira, a u ${code("carry")} ono što od njih prelazi levo. Na sledećem mestu se sabere sve što tamo pripada. Posle mesta 31 su sve cifre tačne, do na 2<sup>32</sup>, koje u ${code("i32")} i ne može da se upiše.</p>`],
      ["Kako petlja broji bez sabiranja", `
        <p>Uobičajen brojač ${code("p += 1")} bi upotrebio zabranjeni operator. Umesto njega putuje maska: jedinica se pomera ulevo, i posle 32 pomeranja ispadne iz tipa. Tada je maska nula i petlja staje. Opseg ${code("for p in 0..32")} bi takođe prošao, jer znak ${code("+")} ne piše, ali ga u sebi koristi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w)</b>, gde je w broj bitova: uvek tačno 32 kruga. <b>Memorija, O(1).</b> Broj krugova ne zavisi od ulaza, pa procesor nema šta pogrešno da predvidi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Na mestu 31 je maska jednaka ${code("i32::MIN")}. To je dozvoljeno: ${code("1 << 31")} ne prijavljuje grešku, jer Rust kod ${concept("pomeranje-bitova", "pomeranja")} proverava samo za <i>koliko</i> se pomera, a ne šta je ispalo.</li>
        <li>${code("carry")} se pomeri ulevo odmah, pa u sledećem krugu već stoji na mestu koje se sabira.</li>
        <li>Zagrade su potrebne: ${code("&")} ima prednost nad ${code("^")}, a ${code("^")} nad ${code("|")}, ali clippy traži da se to i vidi.</li></ul>`],
    ],
  };

  // ---------- 2. XOR i prenos ----------
  function loop({ a, b }) {
    const st = [{ s: a, c: b }];
    while (st.at(-1).c !== 0) { const { s, c } = st.at(-1); st.push({ s: s ^ c, c: (s & c) << 1 }); }
    return st;
  }
  const krug = (n) => `${n} ${plural(n, "krug", "kruga", "krugova")}`;
  const xorLoop = {
    id: "xor_i_prenos", tab: "2. XOR i prenos", name: "XOR i prenos u petlji", file: "xor_carry", technique: ["XOR", "Carry propagation"], title: "Sva mesta odjednom, pa ponovo dok prenosa ima", height: 340,
    time: "O(w)", space: "O(1)",
    lead: "XOR sabere sva mesta odjednom, a AND sakupi prenose. To su opet dva broja koje treba sabrati, pa se isto ponovi. Staje se kad prenosa više nema.",
    pro: "Najkraći kod; kad prenosa nema ili su kratki, gotovo je posle kruga-dva", con: "Prenos ide po jedno mesto u krugu, pa zbir suprotnih znakova traži i preko 20 krugova",
    why: [["Prednost", "Za 40 + 5 je dovoljan jedan krug."], ["Mana", "Za −1 + 1 su potrebna sva 32."]],
    frames(q) {
      const st = loop(q), n = st.length - 1, f = [], BODY = ["(sum, carry) = (sum ^ carry, (sum & carry) << 1);"], ans = q.a + q.b;
      f.push({ r: 0, hl: ["let (mut sum, mut carry) = (a, b);"], say: `Na početku je ${code("sum")} prvi broj, a ${code("carry")} drugi. ${n ? "Drugi još nije prenos, ali svejedno treba da se doda, pa sme da stoji na tom mestu." : "Pošto je drugi nula, nema šta da se doda."}` });
      const show = n <= 9 ? range(n).map((i) => i + 1) : [1, 2, 3, 4, 5, n - 1, n];
      show.forEach((r, i) => {
        const { s, c } = st[r - 1], next = st[r], both = ones(s & c), skipped = i ? r - show[i - 1] - 1 : 0, single = skipped && range(skipped).every((k) => ones(st[show[i - 1] + k].c).length === 1);
        const jump = skipped ? `${single ? `U sledećih ${krug(skipped)} jedna jedina jedinica prenosa putuje po jedno mesto ulevo` : `Sledećih ${krug(skipped)} radi isto`}, pa ovde nisu prikazani. ` : "";
        f.push({ r, hl: BODY, say: r === 1 ? `Prvi krug. XOR upiše 1 gde su cifre različite. ${both.length ? `Dve jedinice su na ${places(both)}: tu ostaje 0, a prenos ide jedno mesto ulevo.` : "Dve jedinice na istom mestu nema nigde, pa je novi prenos nula."}`
          : r === 2 ? `${both.length ? "Prenos je naišao na jedinice, pa je nastao nov, opet za mesto levo." : "Prenos je pao na same nule i tu ostaje."} Zelene su nule koje su u prenosu <b>sigurne</b>: posle svakog kruga ih je zdesna bar jedna više.`
            : `${jump}${r}. krug: ${next.c === 0 ? (s & c ? "prenos je bio na mestu 31. Pomeren ulevo ispada iz broja" : "gde stoji prenos, u zbiru je nula, pa novog prenosa nema") : `prenos je sada na ${places(ones(next.c))}`}.` });
      });
      f.push({ r: n, done: true, answer: ans, hl: ["while carry != 0 {"], say: n ? `Prenos je nula, pa je u ${code("sum")} ceo zbir: <b>${fmt(ans)}</b>. Trebalo je ${krug(n)}, a više od 32 nikad ne može.` : `Uslov petlje odmah nije ispunjen. Zbir je <b>${fmt(ans)}</b>.` });
      return f;
    },
    draw(f, q) {
      const st = loop(q), out = header(), now = st[f.r], old = st[Math.max(0, f.r - 1)], both = old.s & old.c;
      if (f.done || !f.r) {
        out.push(...row("s", 26, "sum", now.s, f.done ? () => "found" : plain(now.s)), ...row("c", 60, "carry", now.c, (p) => (bit(now.c, p) ? "active" : f.done ? "dim" : "idle")));
        out.push(center("n", 180, f.done ? `zbir: ${fmt(q.a + q.b)}` : `sum = ${fmt(now.s)}, carry = ${fmt(now.c)}`, 18), center("m", 220, f.done ? `krugova: ${f.r}` : "", 16));
        return out;
      }
      out.push(...row("s", 26, `sum = ${fmt(old.s)}`, old.s, (p) => (bit(both, p) ? "compare" : plain(old.s)(p))), ...row("c", 60, `carry = ${fmt(old.c)}`, old.c, (p) => (bit(both, p) ? "compare" : bit(old.c, p) ? "active" : "idle")));
      out.push(...row("t", 124, "sum ^ carry", now.s, plain(now.s)), ...row("d", 158, "(sum & carry) << 1", now.c, (p) => (bit(now.c, p) ? "active" : p < f.r ? "found" : "idle")));
      out.push(center("n", 246, `krug ${f.r}`, 18), center("m", 286, `sum = ${fmt(now.s)}, carry = ${fmt(now.c)}`, 16));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Zapažanje sa scene „Zadatak“ kaže da je ${code("a + b")} isto što i ${code("(a ^ b) + ((a & b) << 1)")}. Sleva i zdesna je po jedno sabiranje, pa deluje kao da se vrti ukrug. Razlika je u tome što drugi sabirak svaki put ima bar jednu nulu više na kraju. Kad se cela popuni nulama, sabiranja više nema.</p>`],
      ["Zašto je tačno", `
        <p>Pre i posle svakog kruga je ${code("sum")} plus ${code("carry")} isti broj, po modulu 2<sup>32</sup>. Na početku je to a + b. Kad je ${code("carry")} nula, ceo zbir je u ${code("sum")}.</p>`],
      ["Zašto se petlja uvek završi", `
        <p>Tvrdnja: posle k krugova je na k najnižih mesta u ${code("carry")} nula. Posle prvog kruga to važi, jer pomeranje ulevo zdesna dopiše nulu. Ako važi posle k krugova, onda na tih k mesta i ${code("sum & carry")} ima nule, a pomeranje doda još jednu. Posle 32 kruga su sva mesta nula.</p>
        <p>Granica se i dostiže. Za −1 i 1 prenos kreće sa mesta 0, prođe kroz 32 jedinice, i tek iz poslednje ispadne.</p>
        <p>Dokaz nigde ne pominje znak, pa važi i za negativne. Za njega je važno samo da broj ima konačno mnogo mesta.</p>`],
      ["Koliko krugova u opsegu iz zadatka", `
        <p>Prebrojano za sve parove od −1000 do 1000:</p>
        <table><thead><tr><th>sabirci</th><th>prosek krugova</th><th>najviše</th></tr></thead><tbody>
        <tr><td>oba nenegativna</td><td>3,5</td><td>11</td></tr>
        <tr><td>oba negativna</td><td>3,6</td><td>11</td></tr>
        <tr><td>suprotni znakovi, zbir negativan</td><td>3,2</td><td>10</td></tr>
        <tr><td>suprotni znakovi, zbir nije negativan</td><td>24,0</td><td>32</td></tr></tbody></table>
        <p>U poslednjem redu ih nikad nije manje od 23, ni za najmanje brojeve. Zbir ima nule na vrhu, a negativan sabirak jedinice, pa prenos mora da pređe preko svih njih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(w):</b> najviše 32 kruga, a najmanje nijedan, kad je ${code("b")} nula. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Pomeranje negativnog broja ulevo je dozvoljeno.</b> ${code("sum & carry")} je negativan kad oba imaju jedinicu na mestu 31. Operator ${code("<<")} tu jedinicu samo izgubi, i u razvojnoj i u konačnoj verziji. Program bi prekinulo tek pomeranje za 32 ili više mesta. U jeziku C je pomeranje negativnog broja ulevo nedefinisano, pa se tamo prelazi na tip bez znaka.</li>
        <li><b>Prekoračenja nema</b>, jer ga proverava ${code("+")}, a ne ${code("^")} i ${code("&")}. Za zbir koji ne staje u tip dobije se isto što i sa ${concept("wrapping-add", "wrapping_add")}.</li>
        <li>Dodela para računa obe strane iz starih vrednosti. Sa dve odvojene naredbe bi druga već videla promenjen ${code("sum")}, i to je najčešća greška u ovom zadatku.</li></ul>`],
    ],
  };

  // ---------- 3. prenos unapred ----------
  const REACH = [1, 2, 4, 8, 16];
  function ahead({ a, b }) {
    const st = [{ make: a & b, pass: a ^ b }];
    for (const r of REACH) { const { make, pass } = st.at(-1); st.push({ make: make | (pass & (make << r)), pass: pass & (pass << r) }); }
    return st;
  }
  const lookahead = {
    id: "prenos_unapred", tab: "3. Prenos unapred", name: "Prenos unapred", file: "carry_lookahead", best: true, technique: ["Carry propagation", "Doubling", "XOR"], title: "Grupe od 2, 4, 8, 16 i 32 mesta", height: 340,
    time: "O(log w)", space: "O(1)",
    lead: "Za svako mesto se unapred izračuna da li iz njega izlazi prenos. Grupa mesta je u svakom koraku dvaput duža, pa pet koraka pokrije sva 32 mesta.",
    pro: "Uvek pet koraka i nijedan skok: isto vreme za svaki par brojeva", con: "Kad prenos putuje samo mesto-dva, petlja sa XOR-om završi pre",
    why: [["Zašto je izabrano", "Najbolji najgori slučaj, a u opsegu iz zadatka je u proseku i najbrže."], ["Odakle ideja", "Ovako su građeni i pravi sabirači u procesoru, da ne bi čekali prenos kroz sva mesta."]],
    frames(q) {
      const st = ahead(q), f = [], sum = q.a + q.b, carry = st[5].make << 1;
      f.push({ k: 0, hl: ["let mut make = a & b;", "let mut pass = a ^ b;"], say: `Svako mesto za sebe. Sa dve jedinice ono prenos <b>pravi</b> (${code("make")}). Sa tačno jednom ga ne pravi, ali ga <b>propušta</b> ako mu stigne zdesna (${code("pass")}). Sa dve nule ga zaustavi.` });
      REACH.forEach((r, i) => {
        const was = st[i], now = st[i + 1], fresh = ones(now.make & ~was.make), list = `${places(fresh)}`;
        f.push({ k: i + 1, hl: ["make |= pass & (make << reach);", "pass &= pass << reach;"], say: i === 0 ? `Sada par susednih mesta. Prenos iz para izlazi ako ga napravi levo mesto, ili ga napravi desno, a levo propusti. ${fresh.length ? `Novo je na ${list}.` : "Ovde se tako ne pojavljuje nijedan nov."} Par propušta prenos samo ako ga propuštaju oba mesta.`
          : `${i === 1 ? "Dva susedna para čine četiri mesta, a pravilo je isto" : `Grupa od ${2 * r} mesta su dve grupe od ${r}`}. ${fresh.length ? `Izlaz se pojavio još na ${list}.` : "Novih izlaza nema."}${i === 4 ? " Sada je za svako mesto uračunato sve što je desno od njega." : ""}` });
      });
      f.push({ k: 5, shift: true, hl: ["a ^ b ^ (make << 1)"], say: `Prenos koji izlazi sa jednog mesta ulazi u mesto levo od njega. Zato se ${code("make")} pomeri ulevo za jedan.${bit(st[5].make, 31) ? " Ono što izađe sa mesta 31 otpada." : ""}` });
      f.push({ k: 5, shift: true, done: true, answer: sum, carry, hl: ["a ^ b ^ (make << 1)"], say: `Ostaje da se na svakom mestu saberu tri cifre bez daljeg prenosa, a to je XOR. Zbir je <b>${fmt(sum)}</b>.` });
      return f;
    },
    draw(f, q) {
      const st = ahead(q), now = st[f.k], was = st[Math.max(0, f.k - 1)], out = header(), carry = now.make << 1;
      out.push(...row("a", 26, `a = ${fmt(q.a)}`, q.a, f.k ? () => "dim" : plain(q.a)), ...row("b", 60, `b = ${fmt(q.b)}`, q.b, f.k ? () => "dim" : plain(q.b)));
      if (f.shift) {
        const x = q.a ^ q.b;
        out.push(...row("x", 112, "a ^ b", x, plain(x)), ...row("c", 146, "make << 1", carry, (p) => (bit(carry, p) ? "active" : "idle")));
        if (f.done) out.push(...row("z", 198, "zbir", q.a + q.b, () => "found"));
        out.push(center("n", 284, f.done ? `zbir: ${fmt(q.a + q.b)}` : "prenosi na svom mestu"));
        return out;
      }
      out.push(...row("m", 112, "make", now.make, (p) => (bit(now.make, p) ? (f.k && !bit(was.make, p) ? "compare" : "active") : "idle")), ...row("p", 146, "pass", now.pass, plain(now.pass)));
      out.push(center("n", 236, f.k ? `reach = ${REACH[f.k - 1]}` : "svako mesto za sebe"), center("g", 276, f.k ? `grupe od ${2 * REACH[f.k - 1]} mesta` : "", 16));
      return out;
    },
    article: [
      ["Ideja", `
        <p>U prethodna dva rešenja prenos ide mesto po mesto. Ali da li iz grupe mesta izlazi prenos može da se odredi iz njene dve polovine:</p>
        <ul><li>izlazi ako ga leva polovina sama napravi,</li>
        <li>ili ga desna napravi, a leva ceo propusti.</li></ul>
        <p>Grupa se u svakom koraku udvostruči: 2, 4, 8, 16, 32. To je ${concept("udvostrucavanje", "udvostručavanje")}, i zato je dovoljno pet koraka.</p>`],
      ["Šta tačno znače dva broja", `
        <p>Posle koraka u kom grupa ima L mesta, za svako mesto p važi: ${code("make")} ima jedinicu ako prenos izlazi iz grupe od L mesta koja se završava na p, kad u nju zdesna ništa ne ulazi. ${code("pass")} ima jedinicu ako bi ta grupa propustila prenos koji joj stigne.</p>
        <p>Grupa dužine 2L koja se završava na p sastoji se od grupe na p i grupe na p − L. Pomeranje ulevo za L dovede podatak sa p − L na p, za sva mesta istovremeno.</p>`],
      ["Kod desne ivice", `
        <p>Grupa koja bi prešla preko mesta 0 ima manje mesta nego što piše. Pomeranje tu dopiše nule, a to je tačno: desno od mesta 0 niko ne pravi prenos i niko ga ne propušta. Posle pet koraka svaka grupa stiže do mesta 0, pa je ${code("make")} pravi prenos sa svakog mesta.</p>`],
      ["Zašto na kraju XOR", `
        <p>Cifra zbira je 1 kad je među tri ulaza neparno jedinica: cifra prvog broja, cifra drugog i prenos koji je stigao. Pošto su svi prenosi već poznati, sva mesta se računaju odjednom i ništa se više ne prenosi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log w):</b> pet koraka za 32 bita, šest za 64. Prethodnim rešenjima se u najgorem slučaju posao udvostruči, a ovom doda jedan korak. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja nad nizom ${code("[1, 2, 4, 8, 16]")} ima poznatu dužinu. Prevodilac je razmotao, i u mašinskom kodu nema nijednog skoka.</li>
        <li>Redosled dve naredbe je važan: ${code("make")} koristi ${code("pass")} iz prethodnog koraka, pa ${code("pass")} mora da se promeni posle njega.</li>
        <li>Pomeranja su samo ulevo, pa je svejedno da li je tip sa znakom ili bez njega.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 371, title: "Sum of Two Integers", difficulty: "Srednje", url: "https://leetcode.com/problems/sum-of-two-integers/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: sabiranje je jedna naredba procesora; za zbir preko granice tipa postoje checked_add i wrapping_add",
      summary: "Saberi dva cela broja bez operatora + i −.",
      topics: ["Bit manipulation", "Binary representation", "Math"],
      techniques: ["XOR", "Carry propagation", "Digit by digit", "Doubling"],
      structures: ["Binary representation"],
      rust: ["Bit shifts"],
    },
    input: {
      fields: [{ id: "a", label: "a", size: 12 }, { id: "b", label: "b", size: 12 }],
      presets: [
        { label: "Prenos kroz ceo broj", values: { a: "13", b: "-5" } },
        { label: "LeetCode 1", values: { a: "1", b: "2" } },
        { label: "LeetCode 2", values: { a: "2", b: "3" } },
        { label: "Oba negativna", values: { a: "-7", b: "-9" } },
        { label: "Bez ijednog prenosa", values: { a: "40", b: "5" } },
        { label: "Najviše krugova", values: { a: "-1", b: "1" } },
        { label: "Drugi broj je nula", values: { a: "-1000", b: "0" } },
        { label: "Na kraju tipa", values: { a: "2147483640", b: "7" } },
      ],
      parse(v) {
        const read = (k) => { const t = v[k].replace(/[\s_.]/g, "").replace("−", "-"); if (!/^-?\d{1,10}$/.test(t) || Number(t) < MIN || Number(t) > MAX) throw new Error(`${k}: ceo broj od −2147483648 do 2147483647.`); return Number(t) || 0; };
        const a = read("a"), b = read("b");
        if (a + b < MIN || a + b > MAX) throw new Error("Zbir mora da stane u i32.");
        return { a, b };
      },
      random(rnd) {
        const one = () => { const v = Math.floor(rnd() * 2 ** (1 + Math.floor(rnd() * 30))); return rnd() < 0.5 ? v : -v || 0; };
        return { a: one(), b: one() };
      },
      valid: ({ a, b }, ans) => ans === a + b,
    },
    scenes: [task, digit, xorLoop, lookahead],
    compare: {
      nLabel: "broj bitova sabiraka",
      race: [1, 4, 10, 30],
      layouts: [["positive", "oba pozitivna"], ["signs", "suprotni znakovi"], ["chain", "prenos putuje kroz n mesta"]],
      benchNote: "Vreme je za jedan zbir. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv ima drugi ulaz, čeka rezultat prethodnog i ide preko pokazivača na funkciju, pa je u vremenu i cena samog poziva. Opseg iz zadatka odgovara redu n = 10. U mašinskom kodu je provereno da prevodilac petlju sa XOR-om nije zamenio običnim sabiranjem.",
      verdictTitle: "Izabrano: prenos unapred",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((r) => r.n === n)[k], t = (v) => `${num(Math.round(v * 10) / 10)} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const all = ["positive", "signs", "chain"], best = all.flatMap((l) => bench[l].map((r) => r.carry_lookahead)), where = { positive: "oba pozitivna", signs: "suprotni znakovi", chain: "prenos kroz n mesta" };
        const lost = all.flatMap((l) => bench[l].filter((r) => r.xor_carry < r.carry_lookahead * 0.95).map((r) => `${where[l]}, n = ${r.n}: ${t(r.xor_carry)} prema ${t(r.carry_lookahead)}`));
        return `<p>Jedino ima složenost O(log w), i jedino mu vreme ne zavisi od toga dokle prenos putuje: od ${t(Math.min(...best))} do ${t(Math.max(...best))} u celom merenju. Od toga je ${t(bench.plain[0].plus)} sam poziv, izmeren na funkciji sa običnim ${code("+")}.</p>
        <ul><li><b>Zašto ne XOR i prenos u petlji:</b> za brojeve iz zadatka sa suprotnim znakovima traje ${t(at("signs", 10, "xor_carry"))} prema ${t(at("signs", 10, "carry_lookahead"))}, ${x(at("signs", 10, "xor_carry"), at("signs", 10, "carry_lookahead"))} puta duže. Kad prenos prođe kroz 30 mesta, razlika je ${x(at("chain", 30, "xor_carry"), at("chain", 30, "carry_lookahead"))} puta.</li>
        <li><b>Zašto ne mesto po mesto:</b> uvek svih 32 kruga, oko ${t(at("signs", 10, "bit_by_bit"))}, dakle ${x(at("signs", 10, "bit_by_bit"), at("signs", 10, "carry_lookahead"))} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `od petlje sa XOR-om, kad ona stane posle nekoliko krugova. ${lost.join("; ")}.` : "nigde za više od 5 %."}</li>
        <li><b>Kad ga ne bi trebalo pisati:</b> petlja sa XOR-om ima jedan red i lakše se objasni. Ako se traži samo da radi, ona je sasvim dobar odgovor. A u pravom programu se, naravno, piše ${code("a + b")}.</li></ul>`;
      },
      article: [
        ["Isti prenos, tri brzine", `
          <table><thead><tr><th>sabirci</th><th>mesto po mesto</th><th>XOR i prenos</th><th>prenos unapred</th></tr></thead><tbody>
          <tr><td>40 i 5, bez prenosa</td><td>32 kruga</td><td>1 krug</td><td>5 koraka</td></tr>
          <tr><td>2 i 3</td><td>32 kruga</td><td>2 kruga</td><td>5 koraka</td></tr>
          <tr><td>13 i −5</td><td>32 kruga</td><td>29 krugova</td><td>5 koraka</td></tr>
          <tr><td>−1 i 1</td><td>32 kruga</td><td>32 kruga</td><td>5 koraka</td></tr></tbody></table>
          <p>Prvo rešenje plaća dužinu broja, drugo najduži put prenosa, a treće logaritam dužine broja.</p>`],
        ["Gde se ovo zaista koristi", `
          <p>Kod niti ne liči na nešto što se piše svaki dan, ali se bez njega ne radi u hardveru. Sabirač u kom prenos čeka da prođe sva mesta je spor, pa se u procesorima prenosi računaju unapred, po grupama. Raspored iz trećeg rešenja je poznat kao Kogge–Stone.</p>
          <p>XOR i AND bez petlje se sreću i u programima. ${code("(a & b) + ((a ^ b) >> 1)")} je prosek dva broja koji ne može da izađe iz tipa: isto zapažanje, podeljeno sa 2.</p>`],
        ["Srodni zadaci", `
          <p>U zadatku ${problem("0136", "single_number", "Single Number")} se koristi samo XOR, i tamo je baš gubitak prenosa ono što pomaže: dva ista broja se ponište. U zadatku ${problem("0201", "bitwise_and_of_numbers_range", "Bitwise AND of Numbers Range")} se prenos posmatra pri brojanju: prelaz sa 0111 na 1000 je put prenosa kroz niz jedinica.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija</b> ${code("get_sum(a ^ b, (a & b) << 1)")}. Ista petlja, zapisana kao poziv.</li>
          <li><b>${code("a.wrapping_add(b)")} ili ${code("[a, b].iter().sum()")}.</b> Znak ${code("+")} se ne vidi, ali posao radi on. Tako se zadatak zaobilazi, a ne rešava.</li>
          <li><b>Dužina spojenih nizova.</b> Niz od a i niz od b članova zajedno imaju a + b. Ne radi za negativne, i traži memoriju.</li>
          <li><b>Tabela za po nekoliko bitova.</b> Zbir dve četvorobitne cifre i prenosa se pročita iz tabele, pa ima osam krugova umesto 32. To je prvo rešenje u osnovi 16.</li></ul>`],
      ],
    },
  });
})();
