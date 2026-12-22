// Divide Two Integers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const MIN = -2147483648, MAX = 2147483647;
  const L = 24, FULL = W - 2 * L;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  /** Tačan odgovor, nezavisno od scena. */
  const solve = (a, b) => Math.min(MAX, Math.trunc(a / b)) + 0;
  const bitsOf = (x) => (x ? Math.floor(Math.log2(x)) + 1 : 1);
  const bit = (x, i) => Math.floor(x / 2 ** i) % 2;
  const binary = (x) => x.toString(2);

  // ---------- zajednički početak i kraj ----------
  const signs = (a, b) => ((a < 0) !== (b < 0) ? `Znaci su različiti, pa će količnik biti negativan.` : `Znaci su isti, pa količnik neće biti negativan.`);
  const absolute = (a, b) => (a < 0 || b < 0 ? `Dalje se računa bez znaka: ${Math.abs(a)} i ${Math.abs(b)}.` : `Dalje se računa sa ${a} i ${b}.`);
  /** Poslednji kadar svih rešenja: vraćanje znaka i jedini slučaj koji ne staje. */
  function finish(a, b, q, rest) {
    const negative = (a < 0) !== (b < 0), answer = solve(a, b);
    const left = rest ? ` Ostatak ${rest} se odbacuje, pa se zaokružuje ka nuli.` : "";
    return {
      done: true, answer, text: `${a} / ${b < 0 ? `(${b})` : b} = ${answer}`,
      hl: [negative ? "(quotient as i32).wrapping_neg()" : "i32::try_from(quotient).unwrap_or(i32::MAX)"],
      say: !negative && q > MAX ? `Količnik je ${q}, a najveći <code>i32</code> je ${MAX}. Ovo je jedini slučaj koji ne staje, i zadatak tada traži najveći broj koji staje.` : negative && q > MAX ? `Količnik bez znaka je ${q}. Sa minusom on staje u <code>i32</code> tačno, kao najmanji mogući broj.` : `Količnik bez znaka je ${q}${negative && q ? `, a znaci su bili različiti, pa se vraća ${answer}` : ""}.${left}`,
    };
  }

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", L, 32, text, { cls: "label", size: 15 });
  const right = (text) => mark.text("quot", W - L, 32, text, { anchor: "end", cls: "strong", size: 17 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Traka dužine deljenika: levo ono što je već oduzeto, zatim komad o kom je reč, pa ostatak. */
  function bar(y, total, rest, chunk = 0, done = false) {
    const w = (x) => (total ? (FULL * x) / total : 0), taken = total - rest, out = [];
    const part = (key, from, x, state, size = 17) => { if (x > 0) out.push(mark.cell(key, L + w(from), y, Math.max(1, w(x)), 48, w(x) > String(x).length * 11 + 8 ? x : "", { size, state })); };
    part("taken", 0, taken, "dim");
    part("chunk", taken, chunk, "compare");
    part("rest", taken + chunk, rest - chunk, done ? "seen" : "active");
    if (!total) out.push(mark.text("zero", W / 2, y + 30, "0", { anchor: "middle", cls: "label", size: 18 }));
    return out;
  }
  const SHOWN = 8, CW = 84, CG = 6;
  /** Red vrednosti koje se udvostručuju; vidi se najviše poslednjih osam. */
  function chain(y, list, cur, state, label) {
    const from = Math.max(0, cur - SHOWN + 1), x = (i) => L - 1 + (i - from) * (CW + CG), out = [mark.text("cl", L, y - 12, `${label}${from ? ` (prikazano poslednjih ${SHOWN})` : ""}`, { cls: "label", size: 15 })];
    list.forEach((v, i) => { if (i >= from && i < from + SHOWN) out.push(mark.cell("c" + i, x(i), y, CW, 44, v.value, { sub: v.sub, size: v.value > 9999999 ? 13 : 18, state: state(i) })); });
    return out;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Podeli <code>dividend</code> sa <code>divisor</code>, a da pri tom ne upotrebiš <b>množenje, deljenje ni ostatak</b>. Razlomljeni deo se odbacuje.",
    frames({ a, b }) {
      const A = Math.abs(a), B = Math.abs(b), q = Math.floor(A / B), r = A - q * B, f = [];
      f.push({ A, B, rest: A, say: `Pitanje je koliko puta ${B} staje u ${A}. Znakovi su za sada nevažni: oni samo određuju da li je rezultat negativan.` });
      f.push({ A, B, rest: r, q, done: true, text: `${A} = ${q} · ${B} + ${r}`, say: q ? `Staje ${times(q)}${r ? `, i preostane ${r}. Taj ostatak se ne vraća` : ", bez ostatka"}.` : `Ne staje nijednom, pa je količnik nula.` });
      const answer = solve(a, b);
      f.push({ A, B, rest: r, q, done: true, answer, text: `${a} / ${b < 0 ? `(${b})` : b} = ${answer}`, say: a === MIN && b === -1 ? `Tačan količnik bi bio 2147483648, ali najveći <code>i32</code> je ${MAX}. Zadatak kaže da se tada vrati ${MAX}. To je jedini takav par brojeva.` : answer < 0 ? `${signs(a, b)} Rezultat je ${answer}. ${r ? `Odbacuje se razlomljeni deo, dakle ide se <b>ka nuli</b>: ${code((a / b).toFixed(2))} postaje ${answer}, a ne ${answer - 1}.` : ""}` : `${signs(a, b)} Rezultat je ${answer}.` });
      return f;
    },
    draw: (f) => [counter(`delilac: ${f.B}`), ...(f.q != null ? [right(`količnik: ${f.q}`)] : []), mark.text("bl", L, 78, "deljenik", { cls: "label", size: 15 }), ...bar(90, f.A, f.rest, 0, f.done), ...formula(196, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Deljenje je pitanje koliko puta jedan broj staje u drugi. Računar za to ima gotovu naredbu, a ovde je ona zabranjena. Treba napraviti deljenje od jednostavnijih delova: sabiranja, oduzimanja, poređenja i pomeranja bitova.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>10 / 3   ->  3     (3.33 se skraćuje)
7 / -3   ->  -2    (-2.33 se skraćuje ka nuli)</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Oba broja su <code>i32</code></b>, dakle od −2<sup>31</sup> do 2<sup>31</sup> − 1. I krajnje vrednosti su dozvoljene.</li>
        <li><b>Delilac nije nula.</b></li>
        <li><b>Količnik koji ne staje u <code>i32</code> se skraćuje</b> na najbližu vrednost koja staje.</li></ul>`],
      ["Napomena o 32-bitnom okruženju", `
        <p>Zadatak kaže da se pretpostavi okruženje koje ume da čuva samo cele brojeve iz opsega 32-bitnog označenog tipa. Najkraći put, prelazak na <code>i64</code>, time je isključen, i nijedno rešenje na ovoj stranici ga ne koristi.</p>
        <p>Rešenja koriste <code>u32</code>. To je i dalje 32 bita, samo bez znaka, pa u njega staje i 2147483648. Ko napomenu čita najstrože, zameriće i to, jer taj broj nije u opsegu <code>i32</code>. Tada se sve radi sa <b>negativnim</b> brojevima, kojih ima jedan više nego pozitivnih. Takva varijanta, isprobana na krajnjim vrednostima, nalazi se na stranici <a href="../../concepts/udvostrucavanje.html">Udvostručavanje</a>.</p>`],
      ["Tri zamke", `
        <ul><li><b>Najmanji broj nema pozitivan par.</b> −2147483648 postoji u <code>i32</code>, a 2147483648 ne. Zato <code>abs()</code> na njemu ne uspeva, a <code>unsigned_abs()</code> uspeva. Više o tome: <a href="../../concepts/unsigned-abs.html">unsigned_abs</a>.</li>
        <li><b>Jedan količnik ne staje.</b> To je −2147483648 / −1.</li>
        <li><b>Zaokruživanje je ka nuli</b>, a ne naniže. Za −7 / 2 se vraća −3, a ne −4. Ako se računa bez znaka, a minus doda na kraju, to ispadne samo od sebe.</li></ul>`],
    ],
  };

  // ---------- 1. oduzimanje ----------
  const subtract = {
    id: "oduzimanje", tab: "1. Oduzimanje", name: "Ponovljeno oduzimanje", file: "repeated_subtraction", title: "Oduzimaj dok staje", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Delilac se oduzima od deljenika dok god može, a broji se koliko je puta uspelo. Ovde je <code>n</code> sam količnik.",
    pro: "To je sama definicija deljenja", con: "Za deljenje jedinicom ima onoliko koraka koliki je deljenik, dakle do dve milijarde",
    why: [["Prednost", "Nema šta da se pogreši, pa je dobra provera za ostala rešenja."], ["Mana", "Broj koraka je jednak odgovoru, a odgovor može da bude ogroman."]],
    frames({ a, b }) {
      const A = Math.abs(a), B = Math.abs(b), q = Math.floor(A / B), f = [], HEAD = 5;
      const snap = (o) => f.push({ A, B, ...o });
      snap({ rest: A, q: 0, hl: ["let negative"], say: `${signs(a, b)} To se zapamti, a znak se vraća tek na kraju.` });
      snap({ rest: A, q: 0, hl: ["let mut rest = dividend.unsigned_abs()", "let step = divisor.unsigned_abs()"], say: `${absolute(a, b)} Oduzimaće se po ${B}.` });
      for (let i = 1; i <= q; i++) {
        const rest = A - i * B;
        if (q > HEAD + 3 && i === HEAD + 1) { i = q - 1; snap({ rest: A - i * B, q: i, text: `… još ${i - HEAD} ${plural(i - HEAD, "oduzimanje", "oduzimanja", "oduzimanja")} …`, hl: ["rest -= step;", "quotient += 1;"], say: `Isto se ponavlja. Animacija preskače ${times(i - HEAD)}, ali program ne može: svako oduzimanje mora da se izvrši.${q > 1e6 ? " Ovde ih je toliko da bi se čekanje primetilo." : ""}` }); continue; }
        snap({ rest, q: i, text: `${rest + B} − ${B} = ${rest}`, hl: ["rest -= step;", "quotient += 1;"], say: i === 1 ? `${B} staje u ${A}, pa se oduzme. Ostaje ${rest}, a brojač je 1.` : `Oduzeto je ${times(i)}, ostaje ${rest}.` });
      }
      const rest = A - q * B;
      snap({ rest, q, text: `${rest} < ${B}`, hl: ["while rest >= step"], say: `${rest} je manje od ${B}, pa ${B} više ne staje. Petlja je imala ${q} ${plural(q, "krug", "kruga", "krugova")}.` });
      snap({ rest, q, ...finish(a, b, q, rest) });
      return f;
    },
    draw: (f) => [counter(`delilac: ${f.B}`), right(`quotient = ${f.q}`), mark.text("bl", L, 78, "levo oduzeto, desno ostatak", { cls: "label", size: 15 }), ...bar(90, f.A, f.rest, 0, f.done), ...formula(196, f.text)],
    article: [
      ["Ideja", `
        <p>„Koliko puta 7 staje u 100?“ može doslovno da se proveri: oduzimaj 7 i broji. Kad ostane manje od 7, brojač je količnik, a ono što je ostalo je ostatak.</p>`],
      ["Šta je ovde n", `
        <p>Broj koraka ne zavisi od veličine deljenika, nego od <b>količnika</b>. Dve milijarde podeljene milijardom su gotove u dva koraka, a dve milijarde podeljene jedinicom tek u dve milijarde. Zato na celoj ovoj stranici <code>n</code> označava količnik.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> U najgorem slučaju oko 2,1 milijarda krugova. Svaki krug je jedno oduzimanje i jedno poređenje, ali njihov broj čini svoje: poziv tada traje reda veličine sekunde, a LeetCode pokreće na hiljade primera.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Odakle dolazi ubrzanje", `
        <p>Svaki korak oduzme isto malo. Ako je ostalo milijardu, a delilac je 3, besmisleno je skidati po 3. Bilo bi dobro oduzeti odjednom hiljadu ili milion trojki. A umnožak od milion trojki može da se napravi bez množenja: sabiranjem broja sa samim sobom.</p>`],
    ],
  };

  // ---------- 2. udvostručavanje ----------
  const doubling = {
    id: "udvostrucavanje", tab: "2. Udvostručavanje", name: "Udvostručavanje", file: "doubling", title: "Oduzmi najveći komad koji staje", height: 340,
    time: "O(log² n)", space: "O(1)",
    lead: "Delilac se sabira sam sa sobom, pa redom nastaju 1, 2, 4, 8 delilaca. Oduzme se najveći komad koji staje, i sve se ponovi sa ostatkom.",
    pro: "Samo sabiranje, oduzimanje i poređenje; nema rada sa bitovima", con: "Posle svakog oduzimanja udvostručavanje kreće iz početka",
    why: [["Prednost", "Umesto milijardu koraka ih ima najviše nekoliko stotina."], ["Zamka", "chunk + chunk može da izađe iz opsega, pa se provera piše oduzimanjem."]],
    frames({ a, b }) {
      const A = Math.abs(a), B = Math.abs(b), f = [];
      let rest = A, q = 0, round = 0, sums = 0;
      const snap = (o) => f.push({ A, B, rest, q, list: [], cur: -1, sums, ...o });
      snap({ hl: ["let negative"], say: `${signs(a, b)} Znak se vraća na kraju.` });
      snap({ hl: ["let mut rest = dividend.unsigned_abs()"], say: `${absolute(a, b)} Traži se koliko puta ${B} staje u ${A}.` });
      while (rest >= B) {
        const list = [{ value: B, sub: "× 1" }], power = (x) => (x < 10000 ? x : "2" + [...String(Math.log2(x))].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join(""));
        let chunk = B, t = 1;
        round++;
        if (round === 1) snap({ list: [...list], cur: 0, chunk, hl: ["let (mut chunk, mut times)"], say: `Komad kreće od jednog delioca: ${chunk}. ${code("times")} pamti koliko delilaca ima u komadu.` });
        while (rest - chunk >= chunk) {
          chunk += chunk; t += t; sums++;
          list.push({ value: chunk, sub: `× ${power(t)}` });
          if (round === 1) snap({ list: [...list], cur: list.length - 1, chunk, text: `${chunk / 2} + ${chunk / 2} = ${chunk}`, hl: ["chunk += chunk;", "times += times;"], say: list.length === 2 ? `U ostatak staje i dvostruko više, pa se komad sabere sam sa sobom. Sada je to ${chunk}, odnosno ${t} delioca. Množenje nije bilo potrebno.` : `Opet dvostruko: ${chunk} je ${times(t)} po ${B}.` });
        }
        if (round === 1) snap({ list: [...list], cur: list.length - 1, chunk, stop: true, text: `${rest} − ${chunk} = ${rest - chunk} < ${chunk}`, hl: ["while rest - chunk >= chunk"], say: `Još jedno udvostručavanje ne bi stalo. Provera je napisana oduzimanjem: za velike brojeve bi ${code("chunk + chunk")} izašlo iz opsega pre nego što bi se uporedilo.` });
        else snap({ list: [...list], cur: list.length - 1, chunk, stop: true, text: `najveći komad: ${chunk} = ${t} × ${B}`, hl: ["let (mut chunk, mut times)", "while rest - chunk >= chunk"], say: `Krug ${round}. ${round === 2 ? "Udvostručavanje kreće ispočetka, od jednog delioca. " : ""}Za ostatak ${rest} najveći komad je ${chunk}.` });
        const before = rest;
        rest -= chunk; q += t;
        snap({ list: [...list], cur: list.length - 1, used: true, text: `${before} − ${chunk} = ${rest}`, hl: ["rest -= chunk;", "quotient += times;"], say: `Komad se oduzme, a količniku se doda ${t}. Ostaje ${rest}, a količnik je za sada ${q}.${round === 1 ? " U jednom potezu je otišlo bar pola ostatka." : ""}` });
      }
      snap({ text: `${rest} < ${B}`, hl: ["while rest >= step"], say: `${rest} je manje od ${B}, pa je kraj. Bilo je ${round} ${plural(round, "krug", "kruga", "krugova")} i ${sums} ${plural(sums, "udvostručavanje", "udvostručavanja", "udvostručavanja")}${q > 20 ? `, umesto ${q} oduzimanja` : ""}.` });
      snap(finish(a, b, q, rest));
      return f;
    },
    draw(f) {
      const m = [counter(`udvostručavanja: ${f.sums}`), right(`quotient = ${f.q}`), mark.text("bl", L, 70, "levo oduzeto, desno ostatak", { cls: "label", size: 15 }), ...bar(82, f.A, f.rest, f.chunk, f.done)];
      if (f.list.length) m.push(...chain(186, f.list, f.cur, (i) => (i === f.cur ? (f.used ? "found" : "compare") : "seen"), "chunk"));
      return [...m, ...formula(304, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Broj sabran sam sa sobom je dvostruko veći. Posle deset takvih sabiranja delilac je uvećan 1.024 puta, posle dvadeset više od milion. Do ogromnih umnožaka se dakle stiže za mali broj koraka, i to bez množenja.</p>
        <p>U svakom krugu se nađe najveći takav komad koji staje u ostatak, pa se oduzme. Opšti postupak je opisan na stranici <a href="../../concepts/udvostrucavanje.html">Udvostručavanje</a>.</p>`],
      ["Zašto je tačno", `
        <p>Sve vreme važi: deljenik = <code>quotient</code> · delilac + <code>rest</code>. Svako oduzimanje smanji ostatak za <code>times</code> delilaca i isto toliko doda količniku, pa jednakost ostaje. Na kraju je ostatak manji od delioca, a to je tačno ono što deljenje traži.</p>`],
      ["Koliko krugova ima", `
        <p>Najveći komad koji staje je uvek veći od polovine ostatka. Da nije, stao bi i dvostruki. Zato se ostatak u svakom krugu bar prepolovi, pa krugova ima najviše onoliko koliko količnik ima binarnih cifara, dakle 31 ili 32.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log² n).</b> Do log n krugova, a u svakom do log n udvostručavanja. U najgorem slučaju, kad su sve binarne cifre količnika jedinice, to je 30 + 29 + … + 1, dakle oko 465 sabiranja. Oduzimanje bi za isti količnik imalo dve milijarde koraka.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Prekoračenje u proveri", `
        <p>Uslov „staje li i dvostruko“ se prirodno piše <code>chunk + chunk &lt;= rest</code>. Za deljenik 2147483648 i delilac 1 komad stigne do 2147483648, a njegov dvostruki iznosi 4294967296, što ne staje ni u <code>u32</code>.</p>
        <p>Zato piše <code>rest - chunk &gt;= chunk</code>. To je isti uslov, samo je jedan <code>chunk</code> prebačen na drugu stranu. Pošto je <code>chunk</code> uvek najviše <code>rest</code>, oduzimanje ne može da ode ispod nule.</p>`],
      ["Gde je višak posla", `
        <p>Posle svakog oduzimanja se isti komadi prave iznova. A posle oduzimanja 8 delilaca sigurno ne staje još 8, pa je sledeći kandidat 4. Komade treba samo obići unazad. Naredna dva rešenja to i rade: jedno ih pamti na steku, a drugo ih računa pomeranjem.</p>`],
    ],
  };

  // ---------- 3. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "3. Rekurzija", name: "Rekurzija", file: "recursive", title: "Podeli dvostrukim deliocem, pa popravi", height: 340,
    time: "O(log n)", space: "O(log n)",
    lead: "Ako se zna koliko puta staje <b>dvostruki</b> delilac, obični staje dvaput toliko, ili još jednom više. Pitanje se tako spušta sve do delioca koji staje najviše jednom.",
    pro: "Svaki komad se napravi jednom, a obrazloženje je kratko", con: "Do 31 poziv čeka na steku",
    why: [["Prednost", "Kod je skoro prepisano pravilo: q = 2 · q', uz popravku za najviše jedan."], ["Mana", "Dubina poziva raste sa brojem cifara količnika."]],
    frames({ a, b }) {
      const A = Math.abs(a), B = Math.abs(b), f = [], list = [];
      const snap = (o) => f.push({ A, B, list: [...list], ...o });
      snap({ cur: -1, rest: A, hl: ["let negative"], say: `${signs(a, b)} Znak se vraća na kraju.` });
      let turned = false, fixSaid = false, plainSaid = false;
      const split = (x, y) => {
        const k = list.length;
        list.push({ value: y });
        if (x < y) { snap({ cur: k, rest: x, q: 0, st: "found", text: `${x} < ${y}   →   (0, ${x})`, hl: ["return (0, a);"], say: `${y} ne staje u ${x} nijednom. Vraća se količnik 0 i ostatak ${x}.` }); return [0, x]; }
        if (x - y < y) { snap({ cur: k, rest: x - y, q: 1, st: "found", text: `${x} = 1 × ${y} + ${x - y}`, hl: ["return (1, a - b);"], say: `Za delilac ${y} odgovor se vidi odmah: staje tačno jednom, jer je dvostruki prevelik. Ostatak je ${x - y}. Ovde se spuštanje završava.` }); return [1, x - y]; }
        snap({ cur: k, rest: x, st: "active", text: `split(${x}, ${y})   →   split(${x}, ${y + y})`, hl: ["let (half, rest) = split(a, b + b);"], say: k ? `Ni za ${y} se ne vidi odmah, pa se pita za ${y + y}.` : `Koliko puta ${y} staje u ${x}? Umesto odgovora, postavlja se lakše pitanje: koliko puta staje ${y + y}? Ovaj poziv čeka.` });
        const [half, r] = split(x, y + y), q = half + half;
        list.pop();
        const fits = r >= y, out = fits ? [q + 1, r - y] : [q, r];
        snap({ cur: k, rest: out[1], q: out[0], st: fits ? "found" : "compare", text: fits ? `2 × ${half} + 1 = ${out[0]},   ostatak ${r} − ${y} = ${out[1]}` : `2 × ${half} = ${out[0]},   ostatak ${r}`, hl: [fits ? "(quotient + 1, rest - b)" : "(quotient, rest)"],
          say: `Povratak na delilac ${y}. ${turned ? "" : `Dvostruki delilac je stao ${times(half)}, a svaki vredi kao dva obična. `}${fits ? `U ostatku ${r} ima mesta za još jedan.${fixSaid ? "" : " Za dva nema, jer bi tada stao i dvostruki."}` : `U ostatku ${r} nema mesta za još jedan${plainSaid ? "" : `, pa ostaje tačno dvostruko`}.`} Količnik je ${out[0]}.` });
        turned = true; if (fits) fixSaid = true; else plainSaid = true;
        return out;
      };
      const [q, rest] = split(A, B);
      list.length = 0;
      snap({ cur: -1, rest, q, ...finish(a, b, q, rest) });
      return f;
    },
    draw(f) {
      const m = [counter(`poziva na steku: ${f.list.length}`), ...(f.q != null ? [right(`količnik: ${f.q}`)] : []), mark.text("bl", L, 70, "levo oduzeto, desno ostatak", { cls: "label", size: 15 }), ...bar(82, f.A, f.rest, 0, f.done)];
      if (f.list.length) m.push(...chain(186, f.list.map((v, i) => ({ ...v, sub: `poziv ${i + 1}` })), f.cur, (i) => (i === f.cur ? f.st : "seen"), "delilac u pozivu"));
      return [...m, ...formula(304, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Neka se traži 100 / 7. Ako neko kaže da je 100 / 14 jednako 7 sa ostatkom 2, ostatak posla je lak. Sedam puta po 14 je isto što i četrnaest puta po 7, pa je količnik 14. U ostatak 2 ne staje još jedna sedmica, i to je kraj.</p>
        <p>A 100 / 14 se na isti način dobija iz 100 / 28, i tako dalje. Svaki put je delilac dvostruko veći, a količnik dvostruko manji. Kad delilac staje jednom ili nijednom, odgovor se vidi bez računa.</p>`],
      ["Zašto popravka ne može da bude veća od jedan", `
        <p>Ostatak posle deljenja sa 2b je uvek manji od 2b. U njega zato <code>b</code> može da stane najviše jednom. Dovoljno je jedno poređenje, bez petlje.</p>`],
      ["Veza sa binarnim zapisom", `
        <p>Pri povratku se količnik udvostruči i po potrebi uveća za jedan. To je isto kao dopisivanje binarne cifre na kraj: 0 ako nema popravke, 1 ako je ima. Rekurzija dakle ispisuje količnik cifru po cifru, od najveće. Sledeće rešenje radi baš to, ali bez poziva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Jedan poziv po binarnoj cifri količnika, najviše 32. U svakom su jedno sabiranje pri silasku i jedno pri povratku.</p>
        <p><b>Memorija, O(log n)</b>, za pozive koji čekaju. Najviše 32 nivoa, pa prepunjenja stack-a ne može da bude.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pomoćna funkcija <code>split</code> je unutar glavne. Nju LeetCode ne vidi, pa kod može da se nalepi kakav jeste.</li>
        <li>Funkcija vraća par <code>(u32, u32)</code>, a <code>let (half, rest) = …</code> ga odmah rastavi na dve promenljive.</li>
        <li><code>b + b</code> ne prekoračuje opseg, jer se do tog reda stiže samo ako je <code>a - b &gt;= b</code>, dakle ako dvostruki delilac staje u <code>a</code>.</li>
        <li><code>let (quotient, _)</code> zanemaruje ostatak, jer ga zadatak ne traži.</li></ul>`],
    ],
  };

  // ---------- 4. bit po bit ----------
  const bits = {
    id: "bit_po_bit", tab: "4. Bit po bit", name: "Bit po bit", file: "bit_by_bit", best: true, technique: ["Digit by digit"], title: "Deljenje na papiru, u binarnom zapisu", height: 350,
    time: "O(log n)", space: "O(1)",
    lead: "Delilac se pomeri ulevo, tačno ispod prve cifre deljenika, pa se vraća mesto po mesto. Na svakom mestu ili staje ili ne staje, i to je cifra količnika.",
    pro: "Najviše 32 jednostavna koraka, bez dodatne memorije", con: "Traži razumevanje binarnog zapisa i pomeranja",
    why: [["Prednost", "Svaki komad se ispita jednom, od najvećeg ka najmanjem, bez vraćanja na početak."], ["Zamka", "Pomeranje ne sme da izbaci jedinicu preko ivice, pa se početno mesto računa iz broja vodećih nula."]],
    frames({ a, b }) {
      const A = Math.abs(a), B = Math.abs(b), f = [];
      let rest = A, q = 0, one = false, zero = false;
      const snap = (o) => f.push({ A, B, rest, q, ...o });
      snap({ hl: ["let negative"], say: `${signs(a, b)} Znak se vraća na kraju.` });
      snap({ shift: 0, st: "idle", hl: ["let mut rest = dividend.unsigned_abs()", "let step = divisor.unsigned_abs()"], say: `${absolute(a, b)} Binarno je to ${code(binary(A))} i ${code(binary(B))}. U binarnom zapisu cifra količnika može da bude samo 0 ili 1, pa nema pogađanja kao kod deljenja na papiru.` });
      if (A < B) snap({ shift: 0, st: "compare", text: `${A} < ${B}`, hl: ["if rest >= step"], say: `${B} je veće od ${A}, pa ne staje nijednom. Količnik je nula.` });
      else {
        const top = bitsOf(A) - bitsOf(B);
        snap({ shift: top, st: "active", text: `top = ${top}`, hl: ["let top = step.leading_zeros() - rest.leading_zeros();"], say: top ? `Delilac ima ${top} ${plural(top, "cifru", "cifre", "cifara")} manje. Pomeren za ${top} ${plural(top, "mesto", "mesta", "mesta")} ulevo, prvom jedinicom dođe tačno ispod prve jedinice deljenika. Svako pomeranje udvostruči vrednost, pa je to sada ${B * 2 ** top}.` : "Oba broja imaju isto cifara, pa delilac ne treba pomerati. Biće samo jedan korak." });
        for (let s = top; s >= 0; s--) {
          const chunk = B * 2 ** s, fits = rest >= chunk, before = rest;
          if (fits) { rest -= chunk; q += 2 ** s; }
          snap({ shift: s, st: fits ? "found" : "compare", at: s, text: fits ? `${before} − ${chunk} = ${rest}` : `${before} < ${chunk}`, hl: fits ? ["rest -= chunk;", "quotient |= 1 << shift;"] : ["if rest >= chunk"],
            say: fits ? `${chunk} staje u ${before}, pa se oduzme, a cifra količnika na mestu ${s} je <b>1</b>. ${one ? "" : `Ta jedinica vredi ${2 ** s}, jer je oduzeto ${times(2 ** s)} po ${B}. `}Ostaje ${rest}.` : `${chunk} ne staje u ${before}. Cifra na mestu ${s} je <b>0</b>${zero ? "." : ", i ništa se ne oduzima. Delilac se samo pomera udesno, na upola manju vrednost."}` });
          if (fits) one = true; else zero = true;
        }
      }
      snap(finish(a, b, q, rest));
      return f;
    },
    draw(f) {
      const n = Math.max(4, bitsOf(f.A), bitsOf(f.B)), g = n > 16 ? 2 : 6, w = Math.min(46, (FULL + g) / n - g), x0 = (W - (n * (w + g) - g)) / 2, size = n > 20 ? 13 : 18;
      const x = (i) => x0 + (n - 1 - i) * (w + g), H = 38;
      const row = (key, y, label, value, state, from = 0, to = n) => {
        const out = [mark.text("l" + key, L, y - 9, label, { cls: "label", size: 15 })];
        for (let i = from; i < to; i++) out.push(mark.cell(key + (i - from), x(i), y, w, H, bit(value, i), { size, state: state(i) }));
        return out;
      };
      const len = bitsOf(f.B), m = [right(`količnik: ${f.q}`)];
      m.push(...row("r", 66, `rest = ${f.rest}`, f.rest, (i) => (i >= bitsOf(f.rest) || !f.rest ? "dim" : f.done ? "seen" : "active")));
      if (f.shift != null) m.push(...row("c", 140, `step &lt;&lt; ${f.shift} = ${f.B * 2 ** f.shift}`.replace(/&lt;/g, "<"), f.B * 2 ** f.shift, () => f.st, f.shift, f.shift + len));
      const top = Math.max(0, bitsOf(f.A) - bitsOf(f.B));
      m.push(...row("q", 214, `quotient = ${f.q}`, f.q, (i) => (i > top ? "dim" : f.done ? "found" : i === f.at ? f.st : f.at != null && i > f.at ? "seen" : "ghost")));
      return [...m, ...formula(312, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ovako se deli na papiru. Delilac se potpiše ispod početka deljenika, vidi se koliko puta staje, ta cifra se zapiše, umnožak se oduzme, i prelazi se na sledeće mesto.</p>
        <p>U dekadnom zapisu cifra može da bude od 0 do 9, pa mora da se pogađa. U binarnom su moguće samo 0 i 1: delilac na tom mestu ili staje ili ne staje. Jedno poređenje daje celu cifru.</p>`],
      ["Pomeranje umesto množenja", `
        <p>Kad se dekadnom broju na kraj dopiše nula, on postane deset puta veći. Kad se dopiše binarnom, postane dvostruko veći. Operator <code>&lt;&lt;</code> baš to radi, pa je <code>step &lt;&lt; 3</code> osam delilaca. Zadatak ga ne zabranjuje. Više o tome: <a href="../../concepts/pomeranje-bitova.html">Pomeranje bitova</a>.</p>`],
      ["Odakle se kreće", `
        <p>Prvi komad treba da bude najveći koji može da stane. <code>leading_zeros</code> vraća broj nula ispred prve jedinice u 32-bitnom zapisu. Razlika tih brojeva je tačno toliko mesta da se prve jedinice poravnaju.</p>
        <p>Iz toga sledi i da jedinica nikad ne ispadne preko leve ivice: pomeren delilac ima najviše onoliko cifara koliko i deljenik. Još veće pomeranje ne bi imalo smisla, jer bi komad sigurno bio veći od deljenika.</p>
        <p>Običniji oblik kreće uvek od 31 i piše uslov kao <code>(rest &gt;&gt; shift) &gt;= step</code>, da izbegne prekoračenje. I on je ispravan, samo uvek pravi 32 kruga.</p>`],
      ["Zašto se svaki komad proverava samo jednom", `
        <p>Pre kruga sa pomerajem s ostatak je manji od dvostrukog komada: ili je taj dvostruki upravo oduzet, ili nije stao. Zato komad staje najviše jednom. Posle kruga je ostatak manji od komada, pa isto važi i za sledeći, upola manji.</p>
        <p>Na kraju, posle pomeraja 0, ostatak je manji od samog delioca. To je kraj deljenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Po jedan krug za svaku binarnu cifru količnika, dakle najviše 32. Za količnik oko milijardu to je 30 krugova, a ponovljeno oduzimanje bi ih imalo milijardu.</p>
        <p>Pošto je tip uvek 32-bitni, moglo bi da se kaže i O(1). Ovde je napisano O(log n), jer vreme zaista raste sa brojem cifara.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Znak i jedini slučaj koji ne staje", `
        <p>Količnik bez znaka je najviše 2147483648, i to samo za −2147483648 podeljeno sa 1 ili −1.</p>
        <ul><li><b>Različiti znaci:</b> rezultat je −2147483648 i staje. <code>quotient as i32</code> te iste bitove već čita kao −2147483648, a <code>wrapping_neg</code> ga ostavlja takvim, jer pozitivan par ne postoji. Za sve ostale brojeve je to običan minus. Obično <code>-</code> bi ovde u probnom režimu prekinulo program.</li>
        <li><b>Isti znaci:</b> rezultat ne staje. <code>i32::try_from</code> tada vraća grešku, a <code>unwrap_or(i32::MAX)</code> je zameni traženom vrednošću.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..=top).rev()</code> ide od <code>top</code> do nule, sa oba kraja. Petlja <code>while shift &gt;= 0</code> bi za broj bez znaka bila beskonačna.</li>
        <li><code>quotient |= 1 &lt;&lt; shift</code> postavlja jednu cifru na 1. Pošto je na tom mestu bila nula, isto bi dalo i <code>+=</code>.</li>
        <li>Nijedan red ne koristi <code>i64</code>, <code>*</code>, <code>/</code> ni <code>%</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 29, title: "Divide Two Integers", difficulty: "Srednje", url: "https://leetcode.com/problems/divide-two-integers/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: deljenje radi procesor",
      summary: "Podeli dva cela broja bez množenja, deljenja i ostatka.",
      topics: ["Math", "Bit manipulation", "Recursion"],
      techniques: ["Brute force", "Doubling", "Recursion", "Digit by digit"],
      structures: ["Stack"],
      rust: ["unsigned_abs", "Bit shifts", "i32::MIN and i32::MAX", "rev"],
    },
    input: {
      fields: [{ id: "a", label: "dividend", size: 12 }, { id: "b", label: "divisor", size: 12 }],
      presets: [
        { label: "Negativan deljenik i ostatak", values: { a: "-100", b: "7" } },
        { label: "LeetCode 1", values: { a: "10", b: "3" } },
        { label: "LeetCode 2: različiti znaci", values: { a: "7", b: "-3" } },
        { label: "Sve cifre količnika su 1", values: { a: "93", b: "3" } },
        { label: "Delilac je veći", values: { a: "5", b: "8" } },
        { label: "Veliki brojevi", values: { a: "1000000", b: "37" } },
        { label: "Jedini koji ne staje", values: { a: "-2147483648", b: "-1" } },
      ],
      parse(v) {
        const read = (t, name) => { const s = t.trim(); if (!/^-?\d+$/.test(s)) throw new Error(`${name}: „${s}“ nije ceo broj.`); const x = +s + 0; if (x < MIN || x > MAX) throw new Error(`${name}: broj mora da stane u i32, od ${MIN} do ${MAX}.`); return x; };
        const a = read(v.a, "dividend"), b = read(v.b, "divisor");
        if (b === 0) throw new Error("divisor: ne sme da bude nula.");
        return { a, b };
      },
      random(rnd) {
        const edge = [MIN, MIN + 1, -1, 1, MAX, 1073741824, -1073741824];
        const one = () => { const p = rnd(); if (p < 0.1) return edge[Math.floor(rnd() * edge.length)]; const size = 2 ** (1 + Math.floor(rnd() * 31)); return Math.max(MIN, Math.min(MAX, Math.floor((rnd() * 2 - 1) * size) + 0)); };
        return { a: one(), b: one() || 1 };
      },
      valid: ({ a, b }, answer) => answer === solve(a, b) && (Math.abs(a) < Math.abs(b) ? answer === 0 : true),
    },
    scenes: [task, subtract, doubling, recursive, bits],
    compare: {
      nLabel: "količnik",
      layouts: [["random", "nasumičan količnik"], ["ones", "sve binarne cifre 1"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ovde n nije dužina ulaza, nego veličina količnika. Jedan poziv traje kratko, pa se meri prolaz kroz 1.024 para brojeva i deli sa njihovim brojem. Oduzimanje nije mereno iznad 100.000, jer bi trajalo predugo.",
      verdictTitle: "Izabrano: bit po bit",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const x = (layout, n, f) => round(at(layout, n)[f] / at(layout, n).bit_by_bit), big = at("random", 1000000000), small = at("random", 10);
        return `<p>Ima najbolju složenost, ne troši memoriju, i radi najviše 32 ista, jednostavna koraka. Za količnike do milijardu treba mu ${round(big.bit_by_bit)} ns. Udvostručavanje je tada ${x("random", 1000000000, "doubling")} puta sporije, a rekurzija ${x("random", 1000000000, "recursive")} puta.</p>
        <ul><li><b>Zašto ne oduzimanje:</b> broj koraka je jednak količniku. Već za količnike do 100.000 je ${x("random", 100000, "repeated_subtraction")} puta sporije, a najveći mogući je dvadeset hiljada puta veći od toga.</li>
        <li><b>Zašto ne udvostručavanje:</b> posle svakog oduzimanja iste komade pravi iznova. Najgore prolazi kad su sve binarne cifre količnika jedinice: za najveće količnike je tada sporije ${x("ones", 1000000000, "doubling")} puta.</li>
        <li><b>Zašto ne rekurzija:</b> ista složenost, ali svaki korak plaća poziv funkcije, a pozivi čekaju na steku.</li>
        <li><b>Gde izabrano gubi:</b> kod sasvim malih količnika. Za one do deset udvostručavanje traži ${round(small.doubling)} ns, a izabrano rešenje ${round(small.bit_by_bit)} ns. Priprema početnog pomeraja tada nema kad da se isplati.</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Sva četiri oduzimaju umnoške delioca dok ostatak ne postane manji od njega. Razlikuju se po tome koje umnoške koriste i kako do njih dolaze.</p>
          <p>Oduzimanje zna samo za jedan delilac. Udvostručavanje pravi 1, 2, 4, 8 delilaca, ali ih posle svake upotrebe zaboravi. Rekurzija ih napravi jednom i pamti na steku. Bit po bit ih ne pamti, jer svaki može da izračuna jednim pomeranjem.</p>`],
        ["Količnik u binarnom zapisu", `
          <p>Svako brzo rešenje zapravo nalazi binarni zapis količnika. Za 100 / 7 to je <code>1110</code>, dakle 8 + 4 + 2 = 14. Udvostručavanje nađe redom 8, 4 i 2. Rekurzija pri povratku dopisuje cifre 1, 1, 1, 0. Bit po bit ih upisuje direktno na njihova mesta.</p>
          <p>Broj cifara je razlog što su sva tri brza: i najveći mogući količnik ih ima samo 32.</p>`],
        ["Šta pokazuje drugi raspored", `
          <p>Kad su sve cifre količnika jedinice, komad staje na svakom mestu. Udvostručavanje tada ima najviše krugova, i njegova linija se odvaja od ostalih.</p>
          <p>Rekurzija u tom rasporedu prolazi bolje nego u nasumičnom, iako pravi isti broj poziva. Popravka za jedan je tada uvek potrebna, pa procesor lako pogađa ishod uslova. Kod nasumičnih cifara ne može.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Stvaran program:</b> operator <code>/</code>. Procesor deli u svojoj jedinici za to, a ovde je ona zabranjena samo radi vežbe.</li>
          <li><b>Može da se dogodi deljenje koje ne staje:</b> <code>checked_div</code> vraća <code>None</code> i za nulu i za <code>i32::MIN / -1</code>.</li>
          <li><b>Procesor nema naredbu za deljenje</b>, kao neki mali čipovi: bit po bit. Njihove biblioteke rade vrlo slično.</li>
          <li><b>Objašnjavanje na tabli:</b> udvostručavanje, jer ne traži rad sa bitovima.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rad u <code>i64</code>.</b> Krajnji slučajevi bi postali jednostavni, ali zadatak izričito pretpostavlja samo 32-bitne brojeve.</li>
          <li><b>Binarna pretraga količnika.</b> Za svaku pretpostavku treba umnožak, a množenje je zabranjeno, pa bi i ono moralo da se pravi udvostručavanjem. Ispada O(log² n), sa više koda.</li>
          <li><b>Logaritmi:</b> <code>exp(ln a − ln b)</code>. Formula je tačna, ali rezultat sa decimalnim brojevima ume da promaši za jedan baš kad je deljenje bez ostatka.</li>
          <li><b>Spisak komada u nizu.</b> Komadi se sačuvaju u <code>Vec</code>, pa se obiđu unazad. To je rekurzija sa sopstvenim stekom umesto poziva.</li></ul>`],
      ],
    },
  });
})();
