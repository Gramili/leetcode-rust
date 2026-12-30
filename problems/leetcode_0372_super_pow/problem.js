// Super Pow: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => `${n} ${plural(n, "množenje", "množenja", "množenja")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const M = 1337, PHI = 1140, MAX_A = 2 ** 31 - 1, MAX_DIGITS = 14;

  // ---------- račun ----------
  // Ostaci su ispod 1337, pa svaki proizvod staje; izložilac ide kroz BigInt.
  function power(a, e, m = M) { let r = 1, s = a % m, n = BigInt(e); while (n > 0n) { if (n & 1n) r = (r * s) % m; s = (s * s) % m; n >>= 1n; } return r % m; }
  const answerOf = ({ a, b }) => power(a, b.join(""));
  const reduced = ({ b }) => Number(BigInt(b.join("")) % BigInt(PHI));
  const circleOf = (a) => { const first = a % M, out = [first]; for (let x = (first * first) % M; x !== first; x = (x * first) % M) out.push(x); return out; };
  /** Koji prosti činilac modula deli i osnovu: [], [7], [191] ili oba. */
  const shared = (a) => [7, 191].filter((p) => a % p === 0);
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹", sup = (n) => String(n).replace(/\d/g, (d) => SUP[d]);

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const D = 34, digitsRow = (y, b, look) => { const x0 = (W - b.length * D) / 2; return [label("dl", W / 2, y - 10, "cifre izložioca b", { anchor: "middle", size: 13 }), ...b.map((d, i) => mark.cell("d" + i, x0 + i * D, y, D - 4, 32, d, { size: 16, state: look(i) }))]; };
  const reading = (f) => (i) => (f.done ? "seen" : i === f.i ? "active" : i < f.i ? "seen" : "idle");
  /** Red kutija sa strelicama; prazna vrednost je kutija koja tek treba da se popuni. */
  const chain = (y, w, gap, list) => {
    const x0 = (W - list.length * w - (list.length - 1) * gap) / 2;
    return list.flatMap(({ v, sub, state }, i) => { const x = x0 + i * (w + gap); return [mark.cell("k" + i, x, y, w, 44, v ?? "", { sub, state: v == null ? "ghost" : state ?? "seen" }), ...(i ? [mark.link("l" + i, x - gap + 3, y + 22, x - 4, y + 22, { arrow: true, state: v == null ? "ghost" : "idle" })] : [])]; });
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Posle 1140 koraka sve kreće ispočetka", height: 380,
    lead: "Dati su broj <code>a</code> i izložilac <code>b</code>, zapisan kao niz cifara, jer ume da ih ima 2000. Vrati ostatak koji <code>a</code> na <code>b</code> daje pri deljenju sa 1337.",
    frames(q) {
      const { a, b } = q, f = [], E = b.join(""), e = reduced(q), use = e || PHI, ans = answerOf(q), bad = shared(a), base = a % M;
      f.push({ rows: 0, note: `${a} na ${E}, ostatak sa ${M}`, say: `Izložilac je ${E}, a stiže cifru po cifru. Sam stepen ne može da se izračuna: za dve hiljade cifara izložioca ne bi stao ni u jednu memoriju. Traži se samo ostatak, a on je uvek manji od ${M}.` });
      f.push({ rows: 1, note: `${M} = 7 · 191`, say: `Modul nije prost: ${M} je 7 puta 191. Zato se prvo gleda samo ostatak sa 7. ${a % 7 ? "Osnova nije deljiva sa 7, pa se njeni stepeni ponavljaju na svakih 6. Broj 1140 je deljiv sa 6, i desna polovina reda je ista kao leva." : "Osnova je deljiva sa 7, pa je od prvog stepena nadalje ostatak stalno 0. Samo nulti stepen odskače: on je 1."}` });
      f.push({ rows: 2, note: "1140 = 6 · 190", say: `Isto za 191. ${a % 191 ? "Osnova nije deljiva sa 191, pa se ponavljanje dešava na svakih 190 koraka, a i 190 deli 1140." : "Osnova je deljiva sa 191, pa su svi ostaci od prvog stepena nadalje 0."}` });
      f.push({ rows: 3, note: "isti ostaci sa 7 i sa 191, isti i sa 1337", say: `Ako dva broja imaju isti ostatak i sa 7 i sa 191, razlika im je deljiva sa oba, dakle i sa ${M}. Zato se i ostaci sa ${M} ponavljaju na svakih 1140: izložilac 1141 daje isto što i 1.` });
      f.push({ rows: 3, zero: true, note: bad.length ? `a⁰ = 1, ali a¹¹⁴⁰ daje ${power(a, PHI)}` : "ovde se i nulti stepen uklapa", say: bad.length ? `Zamka je prva kolona. Osnova je deljiva sa ${bad.join(" i ")}, pa a na 0 i a na 1140 <b>nisu</b> isti: 1 i ${power(a, PHI)}. Ponavljanje kreće tek od prvog stepena. Ko izložilac 1140 svede na 0, ovde dobije pogrešan odgovor.`
        : "Prva kolona je posebna. Ovde je i ona ista kao 1140, jer osnova nema zajedničkog činioca sa 1337. Za osnovu deljivu sa 7 ili 191 ne bi bila, jer je a na 0 uvek 1." });
      f.push({ rows: 3, done: true, answer: ans, note: `odgovor: ${ans}`, say: `${E.length > 4 || Number(E) >= PHI ? `Izložilac ${E} pri deljenju sa 1140 daje ${e}${e ? "" : ", a to se čita kao pun krug, 1140"}. ` : `Izložilac ${E} je i sam manji od 1140, pa nema šta da se svodi. `}Dovoljno je naći ostatak za ${base} na ${use}, a to je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const out = digitsRow(36, b, () => (f.rows ? "seen" : "active")), cols = [0, 1, 2, 3, null, 1140, 1141, 1142, 1143], cw = 60, x0 = 180, bad = shared(a).length > 0;
      out.push(label("el", x0 - 14, 112, "izložilac", { anchor: "end", size: 13 }), ...cols.map((e, i) => label("e" + i, x0 + i * cw + 28, 112, e ?? "…", { anchor: "middle", size: 13 })));
      [7, 191, M].forEach((m, r) => {
        const y = 124 + r * 44, on = r < f.rows, now = r === f.rows - 1 && !f.zero && !f.done;
        out.push(label("m" + r, x0 - 14, y + 22, `ostatak sa ${m}`, { anchor: "end", size: 13, state: on ? undefined : "dim" }));
        cols.forEach((e, i) => {
          if (e == null) return;
          const edge = e % PHI === 0, state = !on ? "ghost" : f.zero ? (edge ? (bad ? "compare" : "found") : "dim") : now ? (edge ? "idle" : "active") : f.done ? "dim" : "seen";
          out.push(mark.cell(`t${r}_${i}`, x0 + i * cw, y, cw - 4, 34, on ? power(a, e, m) : "", { size: 14, state }));
        });
      });
      out.push(center("note", 316, f.note, f.done ? 22 : 17));
      return out;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Izložilac je toliko dug da ne staje ni u jedan tip, pa je dat kao niz cifara, najviša prva. Modul je uvek 1337.</p>
        <pre>a = 2, b = [3]                  ->  8
a = 2, b = [1, 0]               ->  1024
a = 1, b = [4, 3, 3, 8, 5, 2]   ->  1
a = 7, b = [2, 2, 8, 0]         ->  574</pre>
        <p>Osnova je od 1 do 2<sup>31</sup> − 1, a cifara ima od 1 do 2000. Izložilac je pozitivan i nema vodećih nula.</p>`],
      ["Dva pravila na kojima sve počiva", `
        <ul><li><b>Ostatak sme da se uzme posle svakog množenja.</b> Krajnji rezultat je isti, a brojevi ostaju ispod 1337. To je osnova ${concept("modularna-aritmetika", "modularne aritmetike")}.</li>
        <li><b>Dopisivanje cifre d izložiocu e daje 10 · e + d.</b> Zato je stepen sa dužim izložiocem deseti stepen prethodnog, puta a na d.</li></ul>`],
      ["Zašto se ostaci ponavljaju", `
        <p>Za prost broj p koji ne deli a važi mala Fermaova teorema: a na p − 1 daje ostatak 1. Za 7 se zato stepeni vraćaju na svakih 6, a za 191 na svakih 190. Broj 1140 = 6 · 190 je umnožak oba. Kad p deli a, ostaci su od prvog stepena nule, pa se ponavljaju na bilo koliko koraka.</p>
        <p>Ceo dokaz, sa osnovom deljivom sa 7 ili 191, je u članku četvrtog rešenja i na stranici ${concept("ojlerova-teorema", "Euler's theorem")}.</p>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Osnova ide do 2<sup>31</sup> − 1. Prvo se svede na ostatak, pa je svaki proizvod najviše 1336 · 1336 = 1.784.896.</li>
        <li><b>Izložilac deljiv sa 1140.</b> Svede se na 0, a a na 0 je 1. Za osnovu deljivu sa 7 ili 191 je to netačno. LeetCode primeri ovo ne otkrivaju.</li>
        <li><b>Osnova 1337.</b> Tada je svaki ostatak 0.</li></ul>`],
    ],
  };

  // ---------- 1. množenje redom ----------
  /** Po cifri: ostatak pre, deseti stepen, i ostatak posle. */
  function perDigit({ a, b }) { let r = 1; return b.map((d) => { const from = r, tenth = power(r, 10); r = (tenth * power(a, d)) % M; return { d, from, tenth, to: r }; }); }
  const prefix = (b, i) => b.slice(0, i + 1).join("");
  const oneByOne = {
    id: "cifra_po_cifra", tab: "1. Množenje redom", name: "Množenje redom", file: "one_by_one", technique: ["Digit by digit", "Brute force"], title: "Deset puta sa sobom, pa još cifra puta sa a", height: 320,
    time: "O(n)", space: "O(1)",
    lead: "Cifre se čitaju sleva. Svaka nova cifra d pretvara izložilac e u 10 · e + d, pa se dosadašnji ostatak digne na deseti, i još pomnoži sa a na d.",
    pro: "Izložilac se nikad ne sastavlja, pa mu dužina ne smeta", con: "Do 19 množenja po cifri, a svako ima i deljenje",
    why: [["Prednost", "Radi za svaki modul, i ne traži nikakvu teoremu."], ["Mana", "Za 2000 devetki je to 38.000 množenja."]],
    frames(q) {
      const { a, b } = q, st = perDigit(q), f = [], base = a % M, TEN = ["let shorter = result;", "for _ in 0..10 {", "result = result * shorter % M;"], ONE = ["for _ in 0..digit {", "result = result * a % M;"];
      let count = 0;
      f.push({ i: -1, count, hl: ["let a = a % M;", "let mut result = 1;"], say: `${a >= M ? `Osnova ${a} se odmah svede na ostatak ${base}. ` : ""}Pre prve cifre je izložilac 0, a ${base} na 0 je 1.` });
      st.forEach(({ d, from, tenth, to }, i) => {
        const E = prefix(b, i), was = i ? prefix(b, i - 1) : "0";
        count += 10;
        f.push({ i, half: true, count, hl: TEN, say: i === 0 ? `Prva cifra je ${d}. Pravilo je isto i za nju: deseti stepen jedinice je opet 1, pa ovih deset množenja ne promeni ništa.` : `Cifra ${d}: izložilac ${was} postaje ${E}. Prvo deseti stepen dosadašnjeg ostatka: ${from} na 10 daje ${tenth}. To odgovara izložiocu ${was}0.` });
        count += d;
        f.push({ i, count, hl: ONE, say: d ? `Do izložioca ${E} treba još ${d}, pa se ${d === 1 ? "jednom" : `${d} puta`} množi sa ${base}. Ostatak je ${to}.` : `Cifra je 0, pa množenja sa osnovom nema. Za izložilac ${E} je ostatak ${to}.` });
      });
      f.push({ i: b.length - 1, count, done: true, answer: st.at(-1).to, hl: ["for digit in b {"], say: `Cifara više nema. Odgovor je <b>${st.at(-1).to}</b>, posle ${times(count)}.` });
      return f;
    },
    draw(f, q) {
      const st = perDigit(q), s = st[f.i], out = digitsRow(36, q.b, reading(f)), base = q.a % M;
      out.push(...chain(136, 130, 90, s ? [{ v: s.from, sub: "pre" }, { v: s.tenth, sub: "deseti stepen", state: f.half ? "active" : "seen" }, { v: f.half ? null : s.to, sub: `· ${base}${sup(s.d)}`, state: f.done ? "found" : "active" }] : [{ v: 1, sub: "pre", state: "active" }, { sub: "deseti stepen" }, { sub: "· cifra" }]));
      out.push(center("e", 246, f.done ? `odgovor: ${s.to}` : s ? `izložilac do sada: ${prefix(q.b, f.i)}${f.half ? `, stiglo se do ${f.i ? prefix(q.b, f.i - 1) : ""}0` : ""}` : "izložilac do sada: 0", f.done ? 22 : 17), center("c", 286, `množenja: ${f.count}`, 15));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Broj 2280 se iz cifara sastavlja ovako: 2, pa 22, pa 228, pa 2280. Svaki korak je „puta deset plus cifra“. Na stepenu to postaje „na deseti, pa puta a na cifru“:</p>
        <pre>a^2280 = (a^228)^10 · a^0
a^228  = (a^22)^10  · a^8</pre>
        <p>Isto čitanje broja sleva se zove i Hornerova šema. Vidi ${concept("cifra-po-cifra", "Cifra po cifra")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle i-te cifre je ${code("result")} ostatak stepena čiji je izložilac broj od pročitanih cifara. Sledeća cifra tu tvrdnju održava, jer je (a<sup>e</sup>)<sup>10</sup> · a<sup>d</sup> = a<sup>10e + d</sup>. Uzimanje ostatka usput ne menja krajnji ostatak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> za n cifara: najviše 19 množenja po cifri. Za najduži ulaz je to 38.000 množenja i isto toliko deljenja. <b>Memorija, O(1).</b> Poređenja radi, običnih b množenja za izložilac od 2000 cifara ne bi završio nijedan računar.</p>`],
      ["Zamka: osnova pre svođenja", `
        <p>Bez ${code("a % M")} na početku proizvod ${code("result * a")} ide do 1336 · 2<sup>31</sup>, pa u ${code("i32")} ne staje. Razvojna verzija tada prekine program, a konačna vrati pogrešan ostatak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("const M")} unutar funkcije je ime za broj, bez promenljive. Vidi ${concept("const", "const")}.</li>
        <li>${code("let a = a % M;")} pravi novu promenljivu istog imena, pa stara, velika vrednost više ne može greškom da se upotrebi.</li>
        <li>${code("for digit in b")} preuzima niz i na kraju ga oslobodi. Funkcija ga je ionako dobila u vlasništvo.</li></ul>`],
    ],
  };

  // ---------- 2. kvadriranje po cifri ----------
  const decimal = {
    id: "kvadriranje_po_cifri", tab: "2. Kvadriranje po cifri", name: "Kvadriranje po cifri", file: "decimal_power", technique: ["Digit by digit", "Fast exponentiation"], title: "Deseti stepen u četiri množenja, cifra iz tabele", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Isto čitanje cifara sleva, ali se deseti stepen sastavi od kvadrata, a a na cifru se pročita iz unapred napravljene tabele. Svaka cifra košta pet množenja.",
    pro: "Radi za svaki modul, i na dugim ulazima je tri do četiri puta brže od množenja redom", con: "I dalje pet deljenja po cifri",
    why: [["Prednost", "Najbolje kad se modul ne zna unapred, pa ne može ni da se rastavi na proste činioce."], ["Mana", "Za 2000 cifara oko 10.000 množenja, dok svođenje izložioca traži 22."]],
    frames(q) {
      const { a, b } = q, st = perDigit(q), f = [], base = a % M, SQ = ["let second = result * result % M;", "let eighth = fourth * fourth % M;", "let tenth = eighth * second % M;"], ONE = ["result = tenth * powers[digit as usize] % M;"];
      f.push({ i: -1, hl: ["let mut powers = [1; 10];", "powers[d] = powers[d - 1] * a % M;"], say: `Cifra može da bude samo od 0 do 9, pa se svih deset mogućih stepena broja ${base} izračuna jednom, unapred. Za to treba devet množenja.` });
      st.forEach(({ d, from, tenth, to }, i) => {
        const E = prefix(b, i);
        f.push({ i, half: true, hl: SQ, say: i === 0 ? `Prva cifra. Deset je 8 + 2, pa se deseti stepen dobija iz tri kvadriranja i jednog množenja. Od jedinice opet nastaje jedinica.` : `Cifra ${d}: ${from} se kvadrira tri puta, a osmi i drugi stepen se pomnože. Deseti stepen je ${tenth}, sa četiri množenja umesto deset.` });
        f.push({ i, hl: ONE, say: `U tabeli na mestu ${d} piše ${power(a, d)}. ${tenth} · ${power(a, d)} daje ostatak ${to}, i to je stepen za izložilac ${E}.` });
      });
      f.push({ i: b.length - 1, done: true, answer: st.at(-1).to, hl: ["for digit in b {"], say: `Sve cifre su pročitane. Odgovor je <b>${st.at(-1).to}</b>, posle ${times(9 + 5 * b.length)}: devet za tabelu i po pet za svaku cifru.` });
      return f;
    },
    draw(f, q) {
      const st = perDigit(q), s = st[f.i], out = digitsRow(36, q.b, reading(f)), P = 62, x0 = (W - 10 * P) / 2, base = q.a % M;
      out.push(label("tl", x0, 104, `tabela: ${base} na 0, 1, 2, … 9`, { size: 13 }), ...range(10).map((d) => mark.cell("t" + d, x0 + d * P, 114, P - 4, 34, power(q.a, d), { size: 14, state: !s ? "active" : !f.half && !f.done && d === s.d ? "active" : "seen", sub: String(d) })));
      const p = (e) => (s ? power(s.from, e) : null), fresh = f.half ? "active" : "seen";
      out.push(...chain(204, 92, 32, [{ v: s?.from ?? 1, sub: "r" }, { v: p(2), sub: "r²", state: fresh }, { v: p(4), sub: "r⁴", state: fresh }, { v: p(8), sub: "r⁸", state: fresh }, { v: p(10), sub: "r⁸ · r²", state: fresh }, { v: s && !f.half ? s.to : null, sub: s ? `· ${base}${sup(s.d)}` : "· iz tabele", state: f.done ? "found" : "active" }]));
      out.push(center("e", 320, f.done ? `odgovor: ${s.to}` : s ? `izložilac do sada: ${prefix(q.b, f.i)}` : "još nijedna cifra", f.done ? 22 : 17));
      return out;
    },
    article: [
      ["Ideja", `
        <p>${concept("brzo-stepenovanje", "Brzo stepenovanje")} obično ide po bitovima izložioca, kao u zadatku ${problem("0050", "pow", "Pow(x, n)")}. Ovde izložilac nije u bitovima, nego u decimalnim ciframa. Prevođenje 2000 cifara u bitove bi samo po sebi bilo računanje sa velikim brojevima, pa se ide po ciframa, a kvadriranje se koristi unutar jedne cifre.</p>`],
      ["Odakle pet množenja", `
        <p>Deseti stepen: r², r⁴, r⁸, pa r⁸ · r². To su četiri množenja, i manje ne može: svako množenje najviše udvostruči izložilac, pa se sa tri stiže najdalje do osam. Peto je množenje brojem iz tabele.</p>`],
      ["Zašto tabela", `
        <p>Stepen a na cifru bi mogao i kvadriranjem, ali sa najviše četiri množenja i sa grananjem po bitovima cifre. Tabela od deset brojeva se napravi jednom, a posle se samo čita. Pored toga svaka cifra traži isti posao, pa procesor nema šta pogrešno da predvidi.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja posle svake cifre je ista kao kod množenja redom. Promenio se samo način na koji se do desetog stepena stiže.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> 9 + 5n množenja, dakle 10.009 za najduži ulaz. <b>Memorija, O(1):</b> tabela uvek ima deset brojeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[1; 10]")} je niz na stack-u, bez ijednog zauzimanja memorije.</li>
        <li>${code("powers[digit as usize]")}: indeks mora da bude ${code("usize")}, a cifre su ${code("i32")}.</li>
        <li>Najveći proizvod je 1336 · 1336, pa ${code("i32")} uvek dovoljan.</li></ul>`],
    ],
  };

  // ---------- 3. krug ostataka ----------
  const cycle = {
    id: "krug", tab: "3. Krug ostataka", name: "Krug ostataka", file: "cycle", technique: ["Cycle and stride", "Digit by digit"], title: "Zapiši ostatke dok se ne ponove", height: 380,
    time: "O(n + k)", space: "O(k)",
    lead: "Ostataka ima konačno mnogo, pa se stepeni pre ili kasnije ponove. Zapiše se jedan ceo krug, a ogroman izložilac samo kaže na kom je mestu u njemu.",
    pro: "Dužinu kruga nađe samo, bez rastavljanja modula na činioce", con: "Krug često ima nekoliko stotina ostataka, i svi se računaju i za najkraći izložilac",
    why: [["Prednost", "Za osnovu 7 krug ima samo deset ostataka."], ["Mana", "Traži memoriju, i ostatak sa dužinom kruga koju prevodilac ne zna unapred."]],
    frames(q) {
      const { a, b } = q, c = circleOf(a), k = c.length, f = [], FILL = ["circle.push(next);", "next = next * first % M;"], FOLD = ["(rest * 10 + d as usize) % len"];
      f.push({ have: 1, i: -1, hl: ["let mut circle = vec![first];"], say: `Krug počinje od prvog stepena, ${a % M}, a ne od nultog. Kad osnova ima zajednički činilac sa 1337, jedinica se u krugu više nikad ne pojavi, pa bi čekanje na nju trajalo zauvek.` });
      for (let n = 2; n <= Math.min(k, 5); n++) f.push({ have: n, i: -1, hl: FILL, say: n === 2 ? `Svaki sledeći ostatak je prethodni puta ${a % M}: ${c[0]} · ${a % M} daje ${c[1]}.` : `${n}. stepen: ${c[n - 1]}. Još se nije vratilo na ${c[0]}.` });
      if (k > 5) f.push({ have: k, i: -1, hl: FILL, say: `Tako se nastavlja, svaki put jedno množenje. Prikazano je odjednom do ${k}. stepena${k > 18 ? ", sa izostavljenom sredinom" : ""}.` });
      f.push({ have: k, closed: true, i: -1, hl: ["while next != first {"], say: `Sledeći bi opet bio ${c[0]}, pa je krug zatvoren. Ima ${k} ${plural(k, "ostatak", "ostatka", "ostataka")}. Od ovog mesta se sve ponavlja istim redom.` });
      let rest = 0;
      b.forEach((d, i) => {
        const was = rest; rest = (rest * 10 + d) % k;
        f.push({ have: k, closed: true, i, rest, hl: FOLD, say: i === 0 ? `Od izložioca je važan samo ostatak pri deljenju sa ${k}. I on se računa cifru po cifru. Prva cifra: ${d}, ostatak ${rest}.` : `${was} · 10 + ${d} = ${was * 10 + d}, ostatak ${rest}.` });
      });
      const at = (rest + k - 1) % k;
      f.push({ have: k, closed: true, i: b.length - 1, rest, at, done: true, answer: c[at], hl: ["circle[(rest + len - 1) % len]"], say: `${rest ? `Ostatak ${rest} znači ${rest}. mesto u krugu` : `Ostatak 0 znači da je prošao ceo broj krugova, dakle ${k}. mesto, poslednje`}. Tu piše <b>${c[at]}</b>. U kodu je indeks za jedan manji, jer se broji od nule.` });
      return f;
    },
    draw(f, q) {
      const c = circleOf(q.a), k = c.length, out = digitsRow(36, q.b, (i) => (f.i < 0 ? "idle" : reading(f)(i))), P = 68, x0 = (W - 10 * P) / 2;
      const target = (Number(BigInt(q.b.join("")) % BigInt(k)) + k - 1) % k, keep = k <= 18 ? range(k) : [...new Set([...range(14), target, k - 2, k - 1])].sort((x, y) => x - y);
      const slots = keep.flatMap((v, i) => (i && v - keep[i - 1] > 1 ? [null, v] : [v]));
      slots.forEach((v, i) => {
        const x = x0 + (i % 10) * P, y = 120 + Math.floor(i / 10) * 68;
        if (v == null) return out.push(label("gap" + i, x + 32, y + 22, "…", { anchor: "middle", state: f.have === k ? undefined : "dim" }));
        const on = v < f.have;
        out.push(mark.cell("c" + v, x, y, P - 4, 34, on ? c[v] : "", { size: 15, sub: String(v + 1), state: !on ? "ghost" : f.at === v ? "found" : f.done ? "dim" : v === f.have - 1 && !f.closed ? "active" : f.closed && v === 0 && f.i < 0 ? "compare" : "seen" }));
      });
      out.push(center("n", 286, f.rest == null ? `ostataka: ${f.have}${f.closed ? ", krug je zatvoren" : ""}` : `ostatak izložioca sa ${k}: ${f.rest}`, 17), center("r", 330, f.done ? `odgovor: ${f.answer}` : "", 22));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Sledeći ostatak zavisi samo od prethodnog, a različitih ostataka ima najviše 1337. Čim se neki pojavi drugi put, sve dalje je već viđeno. Umesto da se izložilac prati do kraja, dovoljno je znati gde u krugu pada. Vidi ${concept("ciklus-i-korak", "Cycle and stride")}.</p>`],
      ["Zašto se vraća baš na početak", `
        <p>Niz koji se ponavlja ume da ima i uvod koji ne pripada krugu. Za modul 4 i osnovu 2 ostaci su 2, 0, 0, 0…, pa se 2 nikad ne vrati. Petlja koja čeka prvi ostatak bi tu ostala zauvek.</p>
        <p>Za 1337 se to ne može desiti. On je proizvod <b>različitih</b> prostih brojeva, 7 i 191, i zbog toga je a na 1141 uvek isti ostatak kao a na 1. Dokaz je u četvrtom rešenju. Petlja zato staje najkasnije posle 1140 krugova, a u stvarnosti posle najviše 570, jer je 570 najmanji zajednički sadržalac za 6 i 190.</p>`],
      ["Koliki su krugovi", `
        <table><thead><tr><th>osnova</th><th>dužina kruga</th></tr></thead><tbody>
        <tr><td>1, 574, 764 ili 1337</td><td>1</td></tr>
        <tr><td>7</td><td>10</td></tr>
        <tr><td>2</td><td>285</td></tr>
        <tr><td>3</td><td>570</td></tr></tbody></table>
        <p>Skoro dve trećine osnova ima krug od bar 190 ostataka.</p>`],
      ["Zamka: ostatak 0", `
        <p>Krug počinje od prvog stepena, pa izložilac e stoji na mestu e − 1. Za ostatak 0 bi to bilo mesto −1, a treba poslednje. Zato ${code("(rest + len - 1) % len")}: dužina se dodaje pre oduzimanja, jer ${code("usize")} ne može ispod nule.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + k)</b>, gde je k dužina kruga, najviše 570. <b>Memorija, O(k).</b> Za kratak izložilac se skoro sve vreme troši na krug od kog se pročita jedan broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("fold", "fold")} nosi ostatak kroz cifre bez promenljive koja se menja.</li>
        <li>Deljenje sa ${code("len")} je pravo deljenje. Kod stalnog modula prevodilac ga zameni množenjem, a ovde ne može, jer se dužina sazna tek pri izvršavanju.</li></ul>`],
    ],
  };

  // ---------- 4. svođenje izložioca ----------
  const euler = {
    id: "svodjenje_izlozioca", tab: "4. Svođenje izložioca", name: "Svođenje izložioca", file: "euler", best: true, technique: ["Euler's theorem", "Fast exponentiation", "Digit by digit"], title: "2000 cifara postane broj do 1140", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Stepeni se ponavljaju na svakih 1140, pa se izložilac dok se čita svodi na ostatak sa 1140. Ostaje jedno obično brzo stepenovanje, sa najviše 11 krugova.",
    pro: "Po cifri samo jedan ostatak, a množenja osnove najviše 22 za ceo ulaz", con: "Važi za modul čiji se prosti činioci znaju; ovde su 7 i 191",
    why: [["Zašto je izabrano", "Najmanje posla po cifri, i najbrže za svaku merenu dužinu izložioca."], ["Na šta paziti", "Ostatak 0 mora da postane 1140, inače osnove deljive sa 7 ili 191 daju pogrešan odgovor."]],
    frames(q) {
      const { a, b } = q, f = [], base = a % M, bad = shared(a), LOOP = ["let factor = [1, square][(exponent & 1) as usize];", "result = result * factor % M;", "square = square * square % M;"];
      f.push({ i: -1, e: 0, hl: ["const PHI: i32 = 1140; // 6 · 190"], say: "Prvi deo ne dira osnovu. Od cifara se sastavlja izložilac, ali se posle svake uzme ostatak sa 1140, pa broj ne može da naraste." });
      let e = 0;
      b.forEach((d, i) => { const was = e; e = (e * 10 + d) % PHI; f.push({ i, e, was, hl: ["exponent = (exponent * 10 + digit) % PHI;"], say: i === 0 ? `Prva cifra: izložilac je ${d}.` : was * 10 + d < PHI ? `${was} · 10 + ${d} = ${was * 10 + d}. Manje je od 1140, pa ostaje kako jeste.` : `${was} · 10 + ${d} = ${was * 10 + d}, a to sa 1140 daje ostatak ${e}. Odbačeni su puni krugovi, koji ostatak stepena ne menjaju.` }); });
      const use = e || PHI;
      f.push({ i: b.length, e: use, fixed: !e, hl: e ? ["if exponent == 0 {"] : ["exponent = PHI;"], say: e ? `Ostatak nije nula, pa sme da se koristi. Da jeste, morao bi da postane 1140.` : `Ostatak je 0, a pravi izložilac nije: on je ceo broj punih krugova. Zato se uzima 1140. ${bad.length ? `Osnova je deljiva sa ${bad.join(" i ")}, pa bi ${base} na 0 dalo 1, a tačno je ${power(a, PHI)}.` : "Za ovu osnovu bi i nula prošla, jer nije deljiva ni sa 7 ni sa 191. Program to ne proverava, pa je zamena uvek."}` });
      const bits = use.toString(2).length;
      let sq = base, r = 1;
      for (let k = 0; k < bits; k++) {
        const on = (use >> k) & 1, before = r; r = on ? (r * sq) % M : r;
        f.push({ k, use, hl: LOOP, say: k === 0 ? `Drugi deo: ${base} na ${use}. Binarno je to ${use.toString(2)}, i čita se zdesna. ${on ? `Najniži bit je 1, pa ${base} ulazi u rezultat.` : `Najniži bit je 0, pa se rezultat množi sa 1 i ostaje isti.`}` : `Kvadrat je sada ${sq}, a to je ${base} na ${2 ** k}. ${on ? `Bit je 1: ${before} · ${sq} daje ostatak ${r}.` : "Bit je 0, rezultat ostaje isti."}` });
        sq = (sq * sq) % M;
      }
      f.push({ k: bits - 1, use, done: true, answer: r, hl: ["while exponent > 0 {"], say: `Bitova više nema. Odgovor je <b>${r}</b>. Broj cifara je uticao samo na prvi deo; u drugom ${plural(bits, "je bio", "su bila", "je bilo")} ${bits} ${plural(bits, "krug", "kruga", "krugova")}, a više od 11 ih nikad nema.` });
      return f;
    },
    draw(f, q) {
      const base = q.a % M;
      if (f.k == null) {
        const out = digitsRow(36, q.b, (i) => (i === f.i ? "active" : i < f.i ? "seen" : "idle")), big = f.was == null || f.i >= q.b.length ? null : f.was * 10 + q.b[f.i];
        out.push(...chain(150, 170, 110, [{ v: big ?? (f.i < 0 ? 0 : f.fixed ? 0 : f.e), sub: "izložilac · 10 + cifra" }, { v: f.e, sub: "ostatak sa 1140", state: f.i >= q.b.length ? (f.fixed ? "compare" : "found") : "active" }]));
        out.push(center("n", 280, f.i < 0 ? "φ(1337) = 6 · 190 = 1140" : f.fixed ? "0 znači pun krug: 1140" : f.i >= q.b.length ? `izložilac za računanje: ${f.e}` : `pročitano cifara: ${f.i + 1}`));
        return out;
      }
      const P = 58, x0 = 108, out = [center("t", 30, `${base} na ${f.use}`, 18)], bits = f.use.toString(2).length;
      const name = (key, y, t) => label(key, x0 - 10, y, t, { anchor: "end", size: 13 });
      out.push(name("n0", 74, "stepen"), name("n1", 104, "bit"), name("n2", 160, "kvadrat"), name("n3", 216, "rezultat"));
      let sq = base, r = 1;
      for (let k = 0; k < bits; k++) {
        const on = (f.use >> k) & 1, seen = k <= f.k, now = k === f.k && !f.done, x = x0 + k * P; r = on ? (r * sq) % M : r;
        out.push(label("h" + k, x + 27, 74, 2 ** k, { anchor: "middle", size: 12 }), mark.cell("b" + k, x, 84, P - 4, 32, on, { size: 15, state: now ? "active" : on ? "seen" : "idle" }));
        out.push(mark.cell("s" + k, x, 140, P - 4, 32, seen ? sq : "", { size: 14, state: !seen ? "ghost" : now ? "active" : on ? "seen" : "dim" }), mark.cell("r" + k, x, 196, P - 4, 32, seen ? r : "", { size: 14, state: !seen ? "ghost" : now || (f.done && k === f.k) ? "found" : "dim" }));
        sq = (sq * sq) % M;
      }
      out.push(center("n", 300, f.done ? `odgovor: ${f.answer}` : `krug ${f.k + 1} od ${bits}`, f.done ? 22 : 17));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje krug traži računanjem. Ovde se njegova dužina zna unapred: broj 1140 radi za <b>svaku</b> osnovu. To je φ(1337), količina brojeva od 1 do 1337 koji sa 1337 nemaju zajedničkog činioca, a za proizvod dva različita prosta broja je (7 − 1) · (191 − 1). ${concept("ojlerova-teorema", "Euler's theorem")} kaže da za takve osnove stepen φ daje ostatak 1.</p>`],
      ["Gde teorema ne važi", `
        <p>Teorema traži da a i modul nemaju zajedničkog činioca. Od 1337 mogućih ostataka to ispunjava 1140, a preostalih 197 ne: deljivi su sa 7 ili sa 191. Za njih a na 1140 <b>nije</b> 1: za 7 je 574, za 191 je 764, a za 1337 je 0. Treba nam zato malo drugačija tvrdnja.</p>`],
      ["Dokaz za svaku osnovu", `
        <p><b>Tvrdnja:</b> za svako a i svako e ≥ 1 je a<sup>e + 1140</sup> isti ostatak kao a<sup>e</sup>, sa modulom 1337.</p>
        <ul><li><b>Sa modulom 7, kad 7 ne deli a.</b> Mala Fermaova teorema daje a<sup>6</sup> ≡ 1. Pošto je 1140 = 6 · 190, i a<sup>1140</sup> ≡ 1, pa množenje njime ne menja ništa.</li>
        <li><b>Sa modulom 7, kad 7 deli a.</b> Oba stepena imaju bar jedan činilac a, jer je e ≥ 1. Oba su deljiva sa 7, dakle oba daju 0. Ovde se koristi uslov e ≥ 1, i samo ovde.</li>
        <li><b>Sa modulom 191</b> isto: a<sup>190</sup> ≡ 1 ili su oba 0, a 1140 = 190 · 6.</li>
        <li><b>Spajanje.</b> Razlika a<sup>e + 1140</sup> − a<sup>e</sup> je deljiva i sa 7 i sa 191. Oni su različiti prosti brojevi, pa je deljiva i njihovim proizvodom, 1337.</li></ul>
        <p>Ponovljena primena daje: ako su E i e oba bar 1 i imaju isti ostatak sa 1140, stepeni su isti. Ako E ima ostatak 0, za e se uzima 1140, jer je to najmanji pozitivan broj sa tim ostatkom.</p>`],
      ["Zašto je važno što 7 i 191 nisu ponovljeni", `
        <p>Za modul 4 = 2 · 2 je φ = 2, a osnova 2 daje ostatke 2, 0, 0, 0… Prvi i treći stepen nisu isti. Korak „oba su deljiva sa p, dakle oba su 0“ tu ne radi, jer treba deljivost sa p². Dokaz važi za svaki modul koji je proizvod različitih prostih brojeva, a za ostale izložilac mora da ostane dovoljno veliki. To je opisano na ${concept("ojlerova-teorema", "stranici pojma")}.</p>`],
      ["Zašto izložilac sme da se svodi cifru po cifru", `
        <p>Isto pravilo kao za ostatak stepena: sabiranje i množenje daju isti krajnji ostatak bez obzira na to koliko se puta ostatak uzme usput. Najveća međuvrednost je 1139 · 10 + 9 = 11.399.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n):</b> po cifri jedno množenje sa 10, sabiranje i ostatak. Posle toga najviše 11 krugova, jer 1140 ima 11 bitova, sa po dva množenja. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>Ostatak sa stalnim brojem prevodilac zameni množenjem i pomeranjem, pa pravog deljenja nema. Zato je ${code("const")} ovde i brzina, a ne samo ime.</li>
        <li>${code("[1, square][(exponent & 1) as usize]")} bira činilac bez grananja. Bitovi izložioca su nasumični, i sa ${code("if")} je u probnom merenju kratak izložilac bio sporiji. Vidi ${concept("pretraga-bez-grananja", "Branchless search")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 372, title: "Super Pow", difficulty: "Srednje", url: "https://leetcode.com/problems/super-pow/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: ostatak ogromnog stepena se sreće uglavnom u šifrovanju, a tamo se koristi proverena biblioteka",
      summary: "Nađi ostatak pri deljenju sa 1337 za a na b, kad je izložilac b zadat kao niz do 2000 cifara.",
      topics: ["Math", "Modular arithmetic"],
      techniques: ["Euler's theorem", "Fast exponentiation", "Digit by digit", "Cycle and stride", "Brute force"],
      structures: ["Array"],
      rust: ["const", "fold"],
    },
    input: {
      fields: [{ id: "a", label: "a", size: 12 }, { id: "b", label: "cifre b", size: 30 }],
      presets: [
        { label: "Osnova deljiva sa 7, pun krug", values: { a: "7", b: "2, 2, 8, 0" } },
        { label: "LeetCode 1", values: { a: "2", b: "3" } },
        { label: "LeetCode 2", values: { a: "2", b: "1, 0" } },
        { label: "LeetCode 3: osnova 1", values: { a: "1", b: "4, 3, 3, 8, 5, 2" } },
        { label: "Osnova deljiva sa 191", values: { a: "191", b: "1, 1, 4, 0" } },
        { label: "Osnova 1337", values: { a: "1337", b: "5" } },
        { label: "Najveća osnova", values: { a: "2147483647", b: "2, 0, 0" } },
        { label: "Dug izložilac", values: { a: "3", b: "9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2" } },
      ],
      parse(v) {
        const t = v.a.replace(/[\s_.]/g, "");
        if (!/^\d{1,10}$/.test(t) || Number(t) < 1 || Number(t) > MAX_A) throw new Error("a: ceo broj od 1 do 2147483647.");
        const b = v.b.replace(/[[\],\s]/g, "");
        if (!/^[1-9]\d*$/.test(b)) throw new Error("b: cifre pozitivnog broja, bez vodeće nule.");
        if (b.length > MAX_DIGITS) throw new Error(`b: na scenu staje najviše ${MAX_DIGITS} cifara.`);
        return { a: Number(t), b: [...b].map(Number) };
      },
      random(rnd) {
        const pick = rnd(), near = 1 + Math.floor(rnd() * 4000), a = pick < 0.2 ? 7 * near : pick < 0.4 ? 191 * near : pick < 0.45 ? M * near : pick < 0.7 ? near : 1 + Math.floor(rnd() * MAX_A);
        if (rnd() < 0.25) return { a, b: [...String(PHI * (1 + Math.floor(rnd() * 900)))].map(Number) };
        const n = 1 + Math.floor(rnd() * MAX_DIGITS);
        return { a, b: range(n).map((i) => (i ? Math.floor(rnd() * 10) : 1 + Math.floor(rnd() * 9))) };
      },
      /** Nezavisno od scena: ostaci sa 7 i 191 iz male tabele stepena, bez izložioca nula. */
      valid({ a, b }, ans) {
        return ans >= 0 && ans < M && [7, 191].every((p) => {
          let want = 0;
          if (a % p) { const e = Number(BigInt(b.join("")) % BigInt(p - 1)); want = 1; for (let i = 0; i < e; i++) want = (want * (a % p)) % p; }
          return ans % p === want;
        });
      },
    },
    scenes: [task, oneByOne, decimal, cycle, euler],
    compare: {
      nLabel: "broj cifara izložioca",
      layouts: [["random", "slučajne cifre"], ["nines", "same devetke"], ["short_cycle", "osnova sa krugom do 10"]],
      benchNote: "Vreme za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv ima svoju osnovu i svoj izložilac, a pravljenje i oslobađanje niza se ne mere. Krug ostataka usput zauzima svoj niz, i ni njegovo oslobađanje nije uračunato.",
      verdictTitle: "Izabrano: svođenje izložioca",
      verdict(bench, num) {
        const at = (l, n, k) => bench[l].find((r) => r.n === n)[k], x = (a, b) => num(Math.round((a / b) * 10) / 10), t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const all = ["random", "nines", "short_cycle"], names = { one_by_one: "množenje redom", decimal_power: "kvadriranje po cifri", cycle: "krug ostataka" }, long = (k) => at("random", 2000, k), e = "euler";
        const rows = all.flatMap((l) => bench[l]), lost = rows.flatMap((r) => Object.keys(names).filter((k) => r[k] < r.euler * 0.98).map((k) => `${names[k]} za n = ${r.n}, ${t(r[k])} prema ${t(r.euler)}`));
        const near = rows.map((r) => ({ n: r.n, ratio: Math.min(...Object.keys(names).map((k) => r[k])) / r.euler })).sort((p, q) => p.ratio - q.ratio)[0];
        return `<p>Sva rešenja su linearna po broju cifara, pa odlučuje koliko posla ima u jednoj cifri. Za 2000 slučajnih cifara izabranom treba ${t(long(e))}.</p>
        <ul><li><b>Zašto ne množenje redom:</b> ${t(long("one_by_one"))}, ${x(long("one_by_one"), long(e))} puta duže. Za same devetke ${x(at("nines", 2000, "one_by_one"), at("nines", 2000, e))} puta.</li>
        <li><b>Zašto ne kvadriranje po cifri:</b> ${t(long("decimal_power"))}, ${x(long("decimal_power"), long(e))} puta duže. Ono je pravi izbor kad modul nije poznat unapred.</li>
        <li><b>Zašto ne krug ostataka:</b> za jednu cifru ${t(at("random", 1, "cycle"))} prema ${t(at("random", 1, e))}, jer se ceo krug računa zbog jednog broja. Za 2000 cifara je ${x(long("cycle"), long(e))} puta sporiji, a i kad krug ima najviše deset mesta ${x(at("short_cycle", 2000, "cycle"), at("short_cycle", 2000, e))} puta.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : `ni na jednoj merenoj dužini. Najbliže je za n = ${near.n}, gde je sledeće rešenje sporije ${x(near.ratio, 1)} puta: izložilac je već ispod 1140, pa svođenje ne skraćuje ništa.`}</li>
        <li><b>Cena izbora:</b> brojevi 7 i 191 su upisani u rešenje. Za drugi modul bi ga trebalo rastaviti na proste činioce i proveriti da se nijedan ne ponavlja.</li></ul>`;
      },
      article: [
        ["Koliko množenja", `
          <table><thead><tr><th>rešenje</th><th>7 na 2280</th><th>2000 devetki</th></tr></thead><tbody>
          <tr><td>množenje redom</td><td>52</td><td>38.000</td></tr>
          <tr><td>kvadriranje po cifri</td><td>29</td><td>10.009</td></tr>
          <tr><td>krug ostataka</td><td>10</td><td>najviše 570</td></tr>
          <tr><td>svođenje izložioca</td><td>22</td><td>najviše 22</td></tr></tbody></table>
          <p>Poslednja dva uz to za svaku cifru računaju jedan ostatak izložioca, i to im je na dugom ulazu skoro sav posao.</p>`],
        ["Šta ako je modul drugačiji", `
          <ul><li><b>Prost modul p:</b> svodi se sa p − 1, i osnova deljiva sa p je jedini poseban slučaj.</li>
          <li><b>Proizvod različitih prostih brojeva:</b> kao ovde.</li>
          <li><b>Modul sa ponovljenim činiocem</b>, na primer 1000: izložilac se svodi samo ako je veliki, i posle svođenja mu se doda φ.</li>
          <li><b>Modul koji se ne može rastaviti u razumnom vremenu:</b> ostaje kvadriranje po cifri. Na težini tog rastavljanja počiva šifrovanje RSA.</li></ul>`],
        ["Može i 570", `
          <p>Umesto 1140 dovoljan je 570, najmanji zajednički sadržalac za 6 i 190. Dokaz je isti, jer 6 i 190 dele i 570. Brzo stepenovanje bi tada imalo najviše deset krugova umesto 11, a čitanje cifara, koje na dugom ulazu nosi vreme, ostaje isto. Zadržan je poznatiji broj φ.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija od poslednje cifre:</b> ${code("f(b) = f(b bez poslednje)^10 · a^poslednja")}. Isto što i čitanje sleva, uz 2000 ugnježdenih poziva.</li>
          <li><b>Čitanje zdesna.</b> Osnova se posle svake cifre digne na deseti, a rezultat množi njenim stepenom. Isti broj desetih stepena, ali se tabela pravi iznova za svaku cifru.</li>
          <li><b>Odvojeno računanje sa 7 i sa 191</b>, pa spajanje kineskom teoremom o ostacima. Izložilac se svodi na dva mala broja, 6 i 190. Za modul od četiri cifre je to samo više koda.</li>
          <li><b>Više cifara odjednom.</b> Izložilac može da se čita po pet cifara pre uzimanja ostatka, jer 1139 · 100.000 + 99.999 staje u ${code("i32")}. Isti postupak sa manje deljenja; nije mereno.</li></ul>`],
      ],
    },
  });
})();
