// Additive Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const digitsOf = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  const MAX_N = 9;

  // ---------- račun ----------
  // Za prikaz je najviše 9 cifara, pa svi brojevi staju u običan broj.
  const val = (num, [a, b]) => Number(num.slice(a, b));
  const cutText = (num, parts) => parts.map(([a, b]) => num.slice(a, b)).join(", ");
  /** Parovi (i, j) istim redom kao u rešenjima: dužine prva dva broja, sa razlogom kad se preskače. */
  function pairs(num) {
    const n = num.length, out = [];
    for (const i of range(1, Math.floor(n / 2) + 1)) for (const j of range(1, n - i)) {
      if (i + j + Math.max(i, j) > n) break;
      const zero = i > 1 && num[0] === "0" ? 0 : j > 1 && num[i] === "0" ? i : null;
      out.push({ i, j, zero });
      if (zero != null) break;
    }
    return out;
  }
  /** Niz koji počinje datim parom: isečeni brojevi, i zbir koji nije prošao (ili null kad je sve isečeno). */
  function follow(num, i, j) {
    const parts = [[0, i], [i, i + j]];
    for (;;) {
      const at = parts.at(-1)[1], sum = val(num, parts.at(-2)) + val(num, parts.at(-1));
      if (at === num.length) return { parts, fail: null };
      if (!num.startsWith(String(sum), at)) return { parts, fail: sum };
      parts.push([at, at + String(sum).length]);
    }
  }
  const solution = (num) => { for (const p of pairs(num)) if (p.zero == null) { const r = follow(num, p.i, p.j); if (r.fail == null) return r.parts; } return null; };
  const verdict = (parts, num) => (parts ? `Odgovor je <b>true</b>: ${cutText(num, parts)}.` : "Odgovor je <b>false</b>.");

  // ---------- crtanje ----------
  const C = W / 2, STEP = 72, CW = 60;
  const middle = (key, y, t, o = {}) => mark.text(key, C, y, t, { cls: "label", size: 15, anchor: "middle", ...o });
  const X = (i, n) => C - (n * STEP - (STEP - CW)) / 2 + i * STEP;
  /** Cifre istog broja su u jednoj kutiji, a neisečene su blede. */
  const digits = (num, parts, y, look = () => "idle", rest = "ghost") => [
    ...parts.map(([a, b], k) => mark.cell("n" + a, X(a, num.length), y, (b - a) * STEP - (STEP - CW), 42, num.slice(a, b), { size: 21, state: look(k) })),
    ...range(parts.at(-1)?.[1] ?? 0, num.length).map((i) => mark.cell("n" + i, X(i, num.length), y, CW, 42, num[i], { size: 21, state: rest }))];
  /** Cifre zbira ispod mesta na kojima treba da stoje; ono što prelazi kraj teksta ne crta se. */
  const under = (num, y, sum, at, look) => [...sum].flatMap((c, k) => (at + k < num.length ? [mark.cell("u" + (at + k), X(at + k, num.length), y, CW, 36, c, { size: 18, state: look(k) })] : []));
  const last = (parts, state, two = "active") => (k) => (k >= parts.length - 2 ? state ?? two : "seen");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prva dva broja određuju sve ostale", height: 210,
    lead: `Dat je tekst od cifara. Može li da se iseče na <b>bar tri</b> broja tako da je svaki, od trećeg nadalje, zbir prethodna dva? Broj ne sme da počne suvišnom nulom.`,
    frames({ num }) {
      const f = [], n = num.length, sol = solution(num), all = pairs(num), done = (say) => f.push({ t: sol ? "može" : "ne može", parts: sol ?? [], look: sol ? "found" : null, end: true, answer: !!sol, say });
      f.push({ t: digitsOf(n), parts: [], say: `Cifre su ${code(num)}. Redosled se ne menja, bira se samo gde se seče.` });
      if (n < 3) { f.push({ t: "treba bar tri broja", parts: range(0, n).map((i) => [i, i + 1]), bad: true, say: `Od ${n === 1 ? "jedne cifre" : "dve cifre"} ne mogu da nastanu tri broja.` }); done(verdict(null)); return f; }
      const usable = all.filter((p) => p.zero == null), wrong = usable.map((p) => follow(num, p.i, p.j)).filter((r) => r.fail != null).sort((a, b) => b.parts.length - a.parts.length)[0];
      if (wrong) {
        const p = wrong.parts, sum = String(wrong.fail);
        f.push({ t: `prva dva: ${cutText(num, p.slice(0, 2))}`, parts: p.slice(0, 2), say: `Jedan pokušaj: prva dva broja su ${cutText(num, p.slice(0, 2)).replace(", ", " i ")}. Više nema šta da se bira. Treći mora da bude njihov zbir, četvrti zbir drugog i trećeg, i tako do kraja.` });
        f.push({ t: `treba ${sum}, a ne piše`, parts: p, sum, bad: true, say: `${p.length > 2 ? `Niz se nastavi do ${cutText(num, p)}, ali` : "Ali"} sledeći broj bi morao da bude ${sum}, a tekst se od mesta ${p.at(-1)[1]} nastavlja sa ${code(num.slice(p.at(-1)[1]))}. Ovaj par otpada.` });
      }
      const z = all.find((p) => p.zero != null);
      if (z) f.push({ t: "nije dozvoljeno: suvišna nula", parts: z.zero ? [[0, z.i], [z.i, z.i + z.j]] : [[0, z.i]], zero: true, say: `Zamka: ${code(num.slice(z.zero, z.zero + (z.zero ? z.j : z.i)))} nije broj, jer počinje suvišnom nulom. Sama ${code("0")} jeste.` });
      done(sol ? `${verdict(sol, num)} Svaki od trećeg nadalje je zbir prethodna dva.` : `Nijedan izbor prva dva broja ne stiže tačno do kraja. ${verdict(null)}`);
      return f;
    },
    draw(f, { num }) {
      const m = [middle("t", 30, f.t), ...digits(num, f.parts, 60, (k) => f.look ?? (f.zero && k === f.parts.length - 1 ? "compare" : k < 2 ? "active" : "seen"), f.end ? "seen" : "idle")];
      if (f.sum) m.push(middle("ul", 200, `zbir: ${f.sum}`), ...under(num, 125, f.sum, f.parts.at(-1)[1], (k) => (num[f.parts.at(-1)[1] + k] === f.sum[k] ? "seen" : "compare")));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>"112358"     ->  true    1, 1, 2, 3, 5, 8
"199100199"  ->  true    1, 99, 100, 199</pre>
        <p>U drugom primeru su brojevi različitih dužina. Baš to je teškoća: iz teksta se ne vidi gde se koji završava.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Cifara ima od 1 do 35, i nema ničeg drugog.</li><li>Broj ne sme da počne nulom, osim ako je baš 0. Zato ${code("1203")} nije 1, 2, 03.</li></ul>
        <p>Same nule su ispravan niz: 0 + 0 = 0, pa ${code("000")} daje ${code("true")}. Dve nule nisu dovoljne, jer treba bar tri broja.</p>`],
      ["Ključno zapažanje", `
        <p>Slobodno se biraju samo <b>dva</b> reza: kraj prvog i kraj drugog broja. Posle toga je svaki sledeći broj određen, i samo se proverava da li zaista tako piše. Umesto 2<sup>34</sup> načina da se iseče 35 cifara, postoji nekoliko stotina parova.</p>`],
      ["Granica za dužine", `
        <p>Neka prvi broj ima <i>i</i> cifara, a drugi <i>j</i>. Zbir ima bar onoliko cifara koliko i duži od njih. Mora zato da važi i + j + max(i, j) ≤ n. Za n = 35 su oba broja do 17 cifara.</p>`],
      ["Prekoračenje", `
        <p>Zadatak na kraju pita šta raditi sa vrlo dugim ulazom. U ${code("i32")} staje samo devet punih cifara, pa pada već ${code("121474836472147483648")}: 1, 2147483647, 2147483648. Uz granicu iz prethodnog odeljka za 35 cifara je dovoljan ${code("u64")}. Za ulaz bez ograničenja brojevi moraju da ostanu tekst, kao u drugom i trećem rešenju.</p>`],
      ["Četiri načina", `
        <ol><li><b>Vraćanje unazad:</b> probaj svaki kraj sledećeg broja.</li>
        <li><b>Sabiranje kao tekst:</b> izaberi prva dva, a zbir ispiši i uporedi.</li>
        <li><b>Poređenje u mestu:</b> isto, ali se zbir ne ispisuje, nego se poredi cifra po cifra dok nastaje.</li>
        <li><b>Vrednosti početaka:</b> uz pripremu se svaki broj iz teksta dobija jednim oduzimanjem.</li></ol>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Gde se završava sledeći broj?", height: 210,
    time: "O(n⁴)", space: "O(n)",
    lead: "Rekurzija seče jedan po jedan broj. Prva dva mogu da se završe bilo gde, a svaki sledeći samo tamo gde je njegova vrednost jednaka zbiru prethodna dva.",
    pro: "Pravilo zadatka je prepisano skoro doslovno", con: "Za svaki sledeći broj proba sve dužine, iako samo jedna može da odgovara",
    why: [["Prednost", "Kratko je, i lako se menja ako se promeni pravilo."], ["Mana", "Dužina zbira se zna unapred, a ovde se ne koristi."]],
    frames({ num }) {
      const f = [], n = num.length, told = {}, once = (k, a, b = "") => { const t = told[k] ? b : a; told[k] = true; return t; };
      f.push({ t: "ništa nije isečeno", parts: [], hl: ["extend(num.as_bytes(), 0, 0, 0, 0)"], say: "Još nije isečen nijedan broj. Prva dva se biraju slobodno, redom od najkraćih." });
      const go = (at, parts) => {
        if (at === n) {
          const ok = parts.length >= 3;
          f.push({ t: ok ? "stiglo se do kraja" : `samo ${parts.length === 1 ? "jedan broj" : "dva broja"}`, parts, all: ok ? "found" : "compare", hl: ["return count >= 3;"], say: ok ? `Sve cifre su potrošene, a brojeva je ${parts.length}. Niz je ispravan, i pretraga se odmah prekida.` : `Cifre su potrošene, a ${parts.length === 1 ? "isečen je samo jedan broj" : "isečena su samo dva broja"}. ${once("few", "Treba bar tri.")}` });
          return ok;
        }
        if (parts.length < 2) {
          for (const end of range(at + 1, n + 1)) {
            const now = [...parts, [at, end]];
            if (end < n) f.push({ t: `${parts.length ? "drugi" : "prvi"} broj: ${num.slice(at, end)}`, parts: now, hl: ["number = number * 10 + u128::from(digits[end - 1] - b'0');"], say: parts.length ? `Drugi broj je ${num.slice(at, end)}.` : `Prvi broj je ${num.slice(at, end)}.${once("first", " Za njega se sada probaju svi drugi brojevi.")}` });
            if (go(end, now)) return true;
            if (num[at] === "0") { if (end < n) f.push({ t: "nula ne sme dalje da raste", parts: [...parts, [at, end + 1]], zero: true, hl: ["if number == 0 {"], say: `${code(num.slice(at, end + 1))} bi počinjalo suvišnom nulom${once("zero", ". Nula je dozvoljena samo sama, pa petlja staje")}.` }); break; }
          }
          return false;
        }
        const sum = val(num, parts.at(-2)) + val(num, parts.at(-1)), end = num[at] === "0" ? (sum === 0 ? at + 1 : null) : range(at + 1, n + 1).find((e) => val(num, [at, e]) === sum) ?? null;
        f.push({ t: `traži se ${sum}`, parts, sum: String(sum), at, hit: end != null, hl: ["if (count < 2 || number == first + second)"], say: `Sledeći mora da bude ${val(num, parts.at(-2))} + ${val(num, parts.at(-1))} = ${sum}. ${end != null ? `Od mesta ${at} zaista piše ${sum}.` : num[at] === "0" ? `Od mesta ${at} može da se pročita samo 0.` : `${once("tries", `Probaju se redom ${range(at + 1, n + 1).slice(0, 4).map((e) => num.slice(at, e)).join(", ")}${n - at > 4 ? "..." : ""}, i nijedan nije taj.`, "Nijedan početak ostatka nije taj.")}`}` });
        return end != null && go(end, [...parts, [at, end]]);
      };
      const ok = go(0, []);
      f.push({ t: ok ? "može" : "ne može", parts: ok ? solution(num) : [], end: true, all: ok ? "found" : null, answer: ok, hl: [ok ? "return true;" : "for end in at + 1..=digits.len() {"], say: ok ? verdict(solution(num), num) : `Svi izbori prva dva broja su isprobani. ${verdict(null)}` });
      return f;
    },
    draw(f, { num }) {
      const m = [middle("t", 30, f.t), ...digits(num, f.parts, 60, (k) => f.all ?? (f.zero && k === f.parts.length - 1 ? "compare" : k >= f.parts.length - (f.parts.length > 1 ? 2 : 1) ? "active" : "seen"), f.end ? "seen" : "idle")];
      if (f.end) m.push(middle("ul", 190, "kraj pretrage"));
      if (f.sum) m.push(middle("ul", 190, `zbir: ${f.sum}`), ...under(num, 125, f.sum, f.at, (k) => (f.hit ? "found" : num[f.at + k] === f.sum[k] ? "seen" : "compare")));
      return m;
    },
    article: [
      ["Ideja", `<p>Sečenje teksta na delove je tipičan posao za ${concept("vracanje-unazad", "vraćanje unazad")}: iseci jedan deo, reši ostatak, pa ako ne uspe, iseci duži. Uz mesto u tekstu idu poslednja dva broja, jer samo od njih zavisi šta sme da bude sledeće.</p>`],
      ["Zašto se ipak brzo završi", `<p>Rekurzija liči na onu sa 2ⁿ grana, ali se grana samo na prva dva broja. Od trećeg nadalje je vrednost zadata, a duži zapis je veći broj, pa najviše jedan kraj odgovara. Ostalo je običan prolaz.</p>`],
      ["Zašto brojač brojeva", `<p>Bez ${code("count >= 3")} bi ${code("12")} prošlo kao 1, 2, a ${code("7")} kao jedan broj. Provera stoji na samom kraju, jer se tek tada zna koliko ih je.</p>`],
      ["Prekoračenje", `<p>Sledeći broj se produžava do kraja teksta, pa može da obuhvati i svih 35 cifara. U ${code("u64")} staje najviše 19 punih cifara. Zato je ovde ${code("u128")}, u koji staje svaki broj od 38 cifara. Sa ${code("u64")} bi se račun prelio, a u izdanju bez provera bi neki pogrešan broj mogao da liči na traženi zbir.</p>`],
      ["Složenost", `<p><b>Vreme, najviše O(n⁴)</b>: prva dva broja se biraju na O(n²) načina, za svaki izbor ima do n sledećih brojeva, a svaki se traži kroz do n cifara. Stvaran broj koraka je mnogo manji, jer većina izbora otpadne već na trećem broju. <b>Dodatna memorija, O(n)</b>: po jedan poziv za svaki isečen broj.</p>`],
      ["Detalji u Rustu", `<ul><li>Broj raste cifru po cifru, ${code("number * 10 + …")}, pa se isečak ne čita svaki put od početka i nije potreban ${concept("parse", "<code>parse</code>")}.</li>
        <li>${code("digits[end - 1] - b'0'")} je ${code("u8")}, a ${code("u128::from")} ga proširi bez mogućnosti greške.</li>
        <li>${code("number == 0")} posle rekurzije: nula se prvo isproba sama, pa tek onda zabrani duži zapis. Isto kao u zadatku ${problem("0282_expression_add_operators", "282")}.</li></ul>`],
    ],
  };

  // ---------- 2. sabiranje kao tekst ----------
  const zeroFrame = (num, p, hl, told) => ({ t: "suvišna nula", parts: p.zero ? [[0, p.i], [p.i, p.i + p.j]] : [[0, p.i]], zero: true, hl, say: `${code(num.slice(p.zero, p.zero + (p.zero ? p.j : p.i)))} počinje nulom. ${told ? "Dalje se ne ide." : "Duži zapis od istog mesta bi imao istu grešku, pa unutrašnja petlja staje."}` });
  const endFrame = (num, r, extra) => ({ t: r ? "može" : "ne može", parts: r ?? [], end: true, all: r ? "found" : null, answer: !!r, say: r ? verdict(r, num) : `Isprobani su svi parovi koji mogu da stanu. ${verdict(null)}`, ...extra });
  const LIMIT = "if i + j + i.max(j) > n {";
  const intro = (num, what) => { const k = pairs(num).length; return { t: `${k} ${plural(k, "par", "para", "parova")} dužina`, parts: [], hl: [LIMIT], say: num.length < 3 ? "Za manje od tri cifre nijedan par dužina ne može da stane." : `Biraju se dužine prva dva broja, ${code("i")} i ${code("j")}. ${what} Pošto zbir nije kraći od dužeg sabirka, mora da važi ${code(`i + j + max(i, j) ≤ ${num.length}`)}.` }; };
  const drawSum = (f, { num }) => {
    const m = [middle("t", 30, f.t), ...digits(num, f.parts, 60, (k) => f.all ?? (f.zero && k === f.parts.length - 1 ? "compare" : last(f.parts)(k)), f.end ? "seen" : "idle")];
    if (f.end) m.push(middle("ul", 190, "kraj pretrage"));
    if (f.sum) m.push(middle("ul", 190, f.note), ...under(num, 125, f.sum, f.at, f.look));
    return m;
  };
  const text = {
    id: "tekst", tab: "2. Sabiranje kao tekst", name: "Sabiranje kao tekst", file: "text_addition", technique: ["Digit by digit", "Carry propagation"], title: "Ispiši zbir, pa ga potraži", height: 210,
    time: "O(n³)", space: "O(n)",
    lead: "Biraju se samo prva dva broja. Njihov zbir se izračuna kao na papiru, cifru po cifru, i ostatak teksta mora da počne baš njime. Brojevi nikad ne postaju celobrojni tip, pa im dužina nije ograničena.",
    pro: "Radi za ulaz bilo koje dužine", con: "Ceo zbir se ispiše i kad se već prva cifra ne slaže",
    why: [["Prednost", "Prekoračenje ne postoji, a svaki korak je lako proveriti."], ["Mana", "Za svaki zbir zauzima novu memoriju, i to se u merenju jasno vidi."]],
    frames({ num }) {
      const f = [intro(num, "Sve posle njih je određeno.")]; let told = false, zero = false, start = false;
      for (const p of pairs(num)) {
        if (p.zero != null) { f.push(zeroFrame(num, p, ["if zero(0, i) || zero(i, j) {"], zero)); zero = true; continue; }
        const { parts, fail } = follow(num, p.i, p.j), steps = parts.length - 2 + (fail != null ? 1 : 0);
        for (const k of range(0, steps)) {
          const cut = parts.slice(0, k + 2), at = cut.at(-1)[1], a = val(num, cut.at(-2)), b = val(num, cut.at(-1)), sum = String(a + b), ok = k + 2 < parts.length, bad = [...sum].findIndex((c, q) => num[at + q] !== c);
          f.push({ t: `${a} + ${b} = ${sum}`, parts: cut, sum, at, note: ok ? "ostatak počinje zbirom" : "ostatak ne počinje zbirom", look: (q) => (ok ? "found" : q === bad ? "compare" : q < bad ? "seen" : "dim"), hl: ["let sum = add(&first, &second);", "let Some(tail) = rest.strip_prefix(&sum[..]) else {"],
            say: `${k ? "" : `Prva dva su ${a} i ${b}. `}Zbir je ${sum}, a ostatak teksta je ${code(num.slice(at))}. ${ok ? `Počinje zbirom, pa se on iseče${start ? "" : ". U sledećem krugu se sabiraju poslednja dva"}.` : `Ne počinje zbirom${at + sum.length > num.length ? ", jer je prekratak" : ""}. ${told ? "Sledeći par." : "Par otpada, i proba se sledeća dužina drugog broja."}`}` });
          if (ok) start = true; else told = true;
        }
        if (fail == null) { f.push(endFrame(num, parts, { hl: ["if tail.is_empty() {", "return true;"] })); return f; }
      }
      f.push(endFrame(num, null, { hl: ["for i in 1..=n / 2 {"] }));
      return f;
    },
    draw: drawSum,
    article: [
      ["Ideja", `<p>Pošto prva dva broja određuju sve, dovoljne su dve petlje za njihove dužine. Unutra je običan prolaz: izračunaj zbir, proveri da li ostatak teksta počinje njime, iseci ga, i nastavi sa poslednja dva broja.</p>`],
      ["Sabiranje kao na papiru", `<p>Ide se od poslednje cifre ka prvoj. Zbir dve cifre i ${concept("prenos-cifre", "prenosa")} je najviše 19: poslednja cifra se piše, a jedinica prenosi. Cifre nastaju obrnutim redom, pa se na kraju okrenu. Isti postupak je u zadatku ${problem("0043_multiply_strings", "Multiply Strings")}, unutar množenja.</p>`],
      ["Zašto je tačno", `<p>Zbir se ispisuje bez suvišne nule, i zato postoji tačno jedan zapis koji sme da stoji dalje u tekstu. Ako on tu ne stoji, nijedan drugi rez ne može da spase ovaj par. Vodeća nula mora da se proveri samo kod prva dva broja, jer zbirovi nju nikad nemaju.</p>`],
      ["Kada prestati ranije", `<p>Dužina prvog broja je najviše n / 2, a uslov i + j + max(i, j) ≤ n prekida petlju čim zbir više ne može da stane. Za 35 cifara tako ostaje oko dvesta parova, umesto skoro šesto.</p>`],
      ["Složenost", `<p><b>Vreme, O(n³)</b>: O(n²) parova, a za svaki se kroz tekst prođe najviše jednom, uz sabiranja iste ukupne dužine. <b>Dodatna memorija, O(n)</b>: dva sabirka i zbir.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("strip-prefix", "<code>strip_prefix</code>")} jednim pozivom proverava početak i vraća ostatak. Radi i za isečke, ne samo za tekst.</li>
        <li>${code("a.iter().rev()")} se troši ručno, sa ${code("next()")}. Kad kraći broj ostane bez cifara, ${code("None")} se računa kao nula.</li>
        <li>${code("(first, second, rest) = (second, sum, tail)")} premešta vektore, bez kopiranja cifara.</li></ul>`],
    ],
  };

  // ---------- 3. poređenje u mestu ----------
  const place = {
    id: "u_mestu", tab: "3. Poređenje u mestu", name: "Poređenje u mestu", file: "compare_in_place", technique: ["Digit by digit", "Carry propagation"], title: "Cifra zbira se odmah poredi", height: 210,
    time: "O(n³)", space: "O(1)",
    lead: "Zbir ima cifara koliko i duži sabirak, ili jednu više. Obe dužine se probaju, a cifre zbira se računaju zdesna i odmah porede sa tekstom. Prva razlika prekida račun.",
    pro: "Ne zauzima nikakvu memoriju, ne zavisi od veličine brojeva i odustaje na prvoj razlici", con: "Zbir se računa cifru po cifru, i to za dve moguće dužine",
    why: [["Prednost", "Najbolji izbor kad dužina ulaza nije ograničena."], ["Mana", "Na 35 cifara je sporije od računanja celim brojevima."]],
    frames({ num }) {
      const f = [intro(num, "Brojevi ostaju na svom mestu u tekstu.")], n = num.length, told = {}, once = (k, a, b = "") => { const t = told[k] ? b : a; told[k] = true; return t; };
      const CALL = "sum.is_some_and(|sum| is_sum(first, second, sum))";
      for (const p of pairs(num)) {
        if (p.zero != null) { f.push(zeroFrame(num, p, ["if zero(0, i) || zero(i, j) {"], told.zero)); told.zero = true; continue; }
        const { parts, fail } = follow(num, p.i, p.j), steps = parts.length - 2 + (fail != null ? 1 : 0);
        for (const k of range(0, steps)) {
          const cut = parts.slice(0, k + 2), at = cut.at(-1)[1], a = val(num, cut.at(-2)), b = val(num, cut.at(-1)), long = Math.max(...cut.slice(-2).map(([x, y]) => y - x));
          for (const len of [long, long + 1]) {
            if (at + len > n) break;
            const sum = String(a + b).padStart(len, "0").slice(-len), over = String(a + b).length > len;
            let d = 0; while (d < len && sum[len - 1 - d] === num[at + len - 1 - d]) d++;
            const extra = d === len && (over || (len > 1 && num[at] === "0")), ok = d === len && !extra;
            f.push({ t: `${a} + ${b}, dužina ${len}`, parts: cut, sum, at, note: ok ? "sve cifre se slažu" : extra ? (over ? "ostao je prenos" : "zapis počinje nulom") : `poređeno cifara: ${d + 1}`, look: (q) => (ok ? "found" : extra ? "compare" : len - 1 - q === d ? "compare" : len - 1 - q < d ? "seen" : "dim"), hl: ok || extra ? [CALL, "carry == 0 && (sum.len() == 1 || sum[0] != b'0')"] : [CALL, "if total % 10 != digit(sum, k) {"],
              say: `${k || len > long ? "" : `Prva dva su ${a} i ${b}. `}${len === long ? `Prvo zbir od ${len} ${plural(len, "cifre", "cifre", "cifara")}, koliko ima duži sabirak.` : `Sada ${plural(len, "cifra", "cifre", "cifara") === "cifre" ? `${len} cifre` : `${len} cifara`}, za slučaj da je ostao prenos.`} ${ok ? `Slažu se sve, a prenosa nema: tu piše ${sum}.` : extra ? (over ? "Cifre se slažu, ali je ostao prenos, pa je pravi zbir duži." : "Cifre se slažu, ali zapis počinje suvišnom nulom.") : `${once("diff", "Zdesna: poslednja cifra zbira je", "Cifra zbira je")} ${sum[len - 1 - d]}, a u tekstu na mestu ${at + len - 1 - d} piše ${num[at + len - 1 - d]}.${d ? "" : once("fast", " Odustaje se posle jedne jedine cifre.")}`}` });
            if (ok) break;
          }
        }
        if (fail == null) { f.push(endFrame(num, parts, { hl: ["if at == n {", "return true;"] })); return f; }
      }
      f.push(endFrame(num, null, { hl: ["for i in 1..=n / 2 {"] }));
      return f;
    },
    draw: drawSum,
    article: [
      ["Ideja", `<p>Prethodno rešenje prvo ispiše ceo zbir, pa ga tek onda poredi. A cifre zbira nastaju zdesna, i poslednja se zna odmah: zavisi samo od poslednjih cifara sabiraka. Kod pogrešnog para ona se obično već ne slaže, i ostatak ne mora ni da se računa.</p>`],
      ["Zašto samo dve dužine", `<p>Zbir je bar koliki i veći sabirak, pa nije kraći od njega. Manji je od dvostrukog, pa je duži najviše za jednu cifru. Poređenje zdesna mora da zna gde se zbir završava, i zato se proba svaka od dve dužine posebno.</p>`],
      ["Dve provere na kraju", `<ul><li><b>Prenos mora da bude nula.</b> Za 99 + 1 i dužinu 2 cifre „00“ bi se složile, a pravi zbir je 100.</li>
        <li><b>Duži zapis ne sme da počne nulom.</b> Za 1 + 2 i dužinu 2 cifre „03“ bi se složile, a 03 nije dozvoljen broj.</li></ul>
        <p>Zbog toga najviše jedna od dve dužine može da prođe.</p>`],
      ["Prekoračenje", `<p>Najveći međurezultat je 9 + 9 + 1 = 19, pa je ${code("u8")} dovoljan za brojeve od hiljadu cifara. Ograničenje od 35 cifara se nigde ne koristi. Test u projektu to proverava na ulazu od 180 cifara.</p>`],
      ["Složenost", `<p><b>Vreme, O(n³)</b> u najgorem slučaju, kao i kod prethodnog. Na slučajnim ciframa se devet od deset poređenja prekine na prvoj cifri, pa je posao po paru mali. <b>Dodatna memorija, O(1)</b>: samo mesta u tekstu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("x.len().checked_sub(k + 1)")} vraća ${code("None")} kad broj nema toliko cifara, i tada se računa nula. Bez provere bi oduzimanje otišlo ispod nule.</li>
        <li>${code("digits.get(at..end)")} vraća ${code("None")} i kad zbir ne staje u ostatak. Vidi ${concept("get", "<code>get</code>")}.</li>
        <li>${code("ends.into_iter().find(fits)")} proba dve dužine redom i vraća prvu koja odgovara, ili ništa.</li></ul>`],
    ],
  };

  // ---------- 4. vrednosti početaka ----------
  const VX = (i, n) => X(0, n) - STEP / 2 + i * STEP;
  const prefix = {
    id: "poceci", tab: "4. Vrednosti početaka", name: "Vrednosti početaka", file: "prefix_values", best: true, technique: ["Rolling hash"], title: "Svaki broj jednim oduzimanjem", height: 270,
    time: "O(n²)", space: "O(n)",
    lead: "Jednom se zapiše koliki je broj od prvih i cifara, za svako i. Bilo koji broj iz teksta je tada razlika dva takva, pa se zbir poredi sa tekstom u jednom koraku, bez obzira na broj cifara.",
    pro: "Broj bilo koje dužine se pročita i uporedi u stalnom broju koraka", con: "Tačno je samo dok pojedinačni brojevi staju u 64 bita, a ograničenje zadatka to jedva obezbeđuje",
    why: [["Zašto je izabrano", "Jedino ima O(n²), i na dužim ulazima je najbrže."], ["Ključ", "Zbir se ne pretvara u tekst. Tekst je jednom pretvoren u brojeve."]],
    frames({ num }) {
      const n = num.length, value = range(0, n + 1).map((i) => (i ? Number(num.slice(0, i)) : 0)), told = {}, once = (k, a, b = "") => { const t = told[k] ? b : a; told[k] = true; return t; };
      const f = [{ t: "value[i]: broj od prvih i cifara", parts: [], known: Math.min(2, n), hl: ["value[i + 1] = value[i].wrapping_mul(10).wrapping_add(digit);"], say: `Prvo priprema. ${code("value[0]")} je 0, a svaka sledeća vrednost je prethodna puta 10, plus nova cifra. ${code("value[1]")} je ${value[1]}.` }];
      if (n > 2) f.push({ t: "svi počeci su spremni", parts: [], known: n + 1, hl: ["let mut value = vec![0_u64; n + 1];"], say: `Posle jednog prolaza su spremni svi počeci, do ${value[n]}. Vrednost ${code("value[i]")} stoji na granici ispred cifre i.` });
      for (const p of pairs(num)) {
        if (p.zero != null) { f.push({ ...zeroFrame(num, p, [p.zero ? "if j > 1 && second < POWER[j - 1] {" : "if i > 1 && start < POWER[i - 1] {"], told.zero), known: n + 1 }); told.zero = true; if (!p.zero) break; continue; }
        const { parts, fail } = follow(num, p.i, p.j), steps = parts.length - 2 + (fail != null ? 1 : 0);
        for (const k of range(0, steps)) {
          const cut = parts.slice(0, k + 2), at = cut.at(-1)[1], a = val(num, cut.at(-2)), b = val(num, cut.at(-1)), sum = a + b, len = String(sum).length, to = at + len, base = { parts: cut, known: n + 1 }, TEST = "if at + long > n || part(at, at + long) != sum {";
          const head = `${k ? "" : `Prva dva su ${a} i ${b}. `}Zbir je ${sum}, dakle ${digitsOf(len)}. `;
          if (to > n) { f.push({ ...base, t: `${a} + ${b} = ${sum} ne staje`, hl: [TEST], say: `${head}Do kraja je ostalo ${digitsOf(n - at)}, pa ne staje.` }); continue; }
          const got = val(num, [at, to]), ok = got === sum, calc = `${value[to]} − ${value[at]} · ${10 ** len} = ${got}`;
          f.push({ ...base, t: `zbir ${sum}, a u tekstu ${got}`, from: at, to, hit: ok, hl: ["value[to].wrapping_sub(before)", TEST], say: `${head}${once("part", `Koji broj piše od mesta ${at} do ${to}? Od ${code(`value[${to}]`)} se oduzme početak pomeren za ${digitsOf(len).replace("cifra", "cifru")}: ${calc}.`, `U tekstu tu stoji ${calc}.`)} ${ok ? "Isto je, pa se niz nastavlja odatle." : `Nije ${sum}, i par otpada.`}` });
        }
        if (fail == null) { f.push({ ...endFrame(num, parts, { hl: ["if at == n {", "return true;"] }), known: n + 1 }); return f; }
      }
      f.push({ ...endFrame(num, null, { hl: ["for i in 1..=n / 2 {"] }), known: n + 1 });
      return f;
    },
    draw(f, { num }) {
      const n = num.length, m = [middle("t", 30, f.t), ...digits(num, f.parts, 60, (k) => f.all ?? (f.zero && k === f.parts.length - 1 ? "compare" : last(f.parts)(k)), f.end ? "seen" : "idle")];
      range(0, n + 1).forEach((i) => {
        const v = i < f.known ? String(Number(num.slice(0, i) || 0)) : "", x = VX(i, n) + 30, w = 68;
        m.push(mark.cell("v" + i, x - w / 2 + 0, 150, w, 32, v, { size: v.length > 8 ? 11 : v.length > 6 ? 12 : 15, state: !v ? "ghost" : i === f.from || i === f.to ? (f.hit ? "found" : "compare") : "seen" }), mark.text("vi" + i, x, 202, i, { cls: "label", size: 12, anchor: "middle" }));
      });
      m.push(middle("vl", 140, "value"), middle("ul", 245, f.to != null ? `value[${f.to}] − value[${f.from}] · 10^${f.to - f.from}` : f.end ? "kraj pretrage" : "broj [od, do) = value[do] − value[od] · 10^(do − od)"));
      return m;
    },
    article: [
      ["Ideja", `<p>Kod ${concept("prefiksni-zbirovi", "prefiksnih zbirova")} se zbir bilo kog dela niza dobija oduzimanjem dva početka. Ovde je isto, samo što početak nije zbir nego <b>broj</b>. Od 101102 se oduzme 101 · 1000, i ostane 102: broj koji stoji od treće do šeste cifre.</p>
        <p>Isti račun koristi i ${concept("kotrljajuci-hes", "kotrljajući heš")}. Razlika je što heš čuva samo ostatak, pa jednakost mora da se proveri, a ovde su brojevi dovoljno mali da je ostatak baš ceo broj.</p>`],
      ["Zašto sme da se prelije", `<p>Početak od 35 cifara ne staje u 64 bita. ${code("wrapping_mul")} i ${code("wrapping_add")} zato čuvaju samo ostatak pri deljenju sa 2<sup>64</sup>. Oduzimanje i množenje poštuju ostatak, pa je razlika tačna do na umnožak od 2<sup>64</sup>. Ako je traženi broj manji od 2<sup>64</sup>, a svaki od 19 cifara jeste, ostatak je sam taj broj.</p>`],
      ["Da li brojevi stvarno staju", `<p>Prva dva imaju do 17 cifara, zbog i + j + max(i, j) ≤ 35. I kasnije je tako: ako neki broj u tekstu ima L cifara, onaj pre njega ima bar L − 1, a pre njega je bar još jedna cifra. Dakle 2L ≤ 35, i L je najviše 17.</p>
        <p>Zbir dva takva ima do 18 cifara, i sve staje u ${code("u64")} sa zalihom. Isto važi za ulaz do 37 cifara. Za duži treba ${code("u128")}, ili prethodno rešenje.</p>`],
      ["Dužina zbira", `<p>Zbir ima cifara koliko i duži sabirak, ili jednu više. Dovoljno je jedno poređenje sa stepenom desetice: ${code("sum >= POWER[long]")}. Pošto je dužina tada tačna, vodeća nula ne mora posebno da se proverava. Zapis koji počinje nulom ima manju vrednost od svakog zbira te dužine.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>. Kad duži od prva dva broja ima m cifara, i svi kasniji imaju bar toliko, pa je koraka najviše n / m. Parova u kojima je duži baš m ima manje od 2m. Za svako m to je oko 2n koraka, a m ide do n / 2. <b>Dodatna memorija, O(n)</b>: n + 1 brojeva.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("POWER")} je ${concept("const", "konstanta")} koja se izračuna pri prevođenju, pa u svakom pozivu već postoji. U takvom računu nema ${code("for")}, nego samo ${code("while")}.</li>
        <li>${concept("wrapping-add", "<code>wrapping_add</code> i <code>wrapping_mul</code>")} kažu da je prelivanje namerno. Sa običnim znacima bi program u razvojnoj verziji pao na ulazu od dvadesetak cifara.</li>
        <li>${code("part")} je zatvorenje koje pozajmljuje ${code("value")}, pa se piše kao obična funkcija od dva mesta.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 306, title: "Additive Number", difficulty: "Srednje", url: "https://leetcode.com/problems/additive-number/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: prepoznavanje niza zbirova u ciframa bez razmaka je zagonetka; sabiranje dugih brojeva radi gotova biblioteka",
      summary: "Mogu li cifre da se iseku na bar tri broja tako da je svaki od trećeg zbir prethodna dva?",
      topics: ["Math", "Recursion", "Strings"],
      techniques: ["Backtracking", "Carry propagation", "Digit by digit", "Rolling hash"],
      structures: ["Array", "String", "Vec"],
      rust: ["Slice", "const", "get", "is_some_and and is_none_or", "let else", "rev", "strip_prefix", "wrapping_add"],
    },
    input: {
      fields: [{ id: "num", label: "num", size: 12 }],
      presets: [
        { label: "Dugo se slaže, pa pukne", values: { num: "101102203" } },
        { label: "LeetCode 1", values: { num: "112358" } },
        { label: "LeetCode 2", values: { num: "199100199" } },
        { label: "Zbir je duži od sabiraka", values: { num: "9918" } },
        { label: "Suvišna nula", values: { num: "1203" } },
        { label: "Same nule", values: { num: "0000" } },
        { label: "Dve cifre", values: { num: "12" } },
      ],
      parse(q) {
        const num = q.num.trim();
        if (!/^\d+$/.test(num)) throw new Error("num: samo cifre, bar jedna.");
        if (num.length > MAX_N) throw new Error(`num: za prikaz najviše ${MAX_N} cifara; rešenja rade do 35.`);
        return { num };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n);
        if (rnd() < 0.5) { const n = 1 + pick(MAX_N), kinds = rnd() < 0.4 ? 2 : 10; return { num: range(0, n).map(() => pick(kinds)).join("") }; }
        let a = pick(10 ** (1 + pick(3))), b = pick(10 ** (1 + pick(3))), num = `${a}${b}`;
        while (num.length + String(a + b).length <= MAX_N) { [a, b] = [b, a + b]; num += b; }
        return { num };
      },
      /** Nezavisno od scena: za svaka dva početna broja niz se ispiše, pa uporedi ceo tekst. */
      valid({ num }, ans) {
        const n = num.length;
        const good = range(1, n).some((i) => range(i + 1, n).some((j) => {
          let [a, b] = [num.slice(0, i), num.slice(i, j)];
          if (/^0\d/.test(a) || /^0\d/.test(b)) return false;
          let t = a + b; a = BigInt(a); b = BigInt(b);
          while (t.length < n) { [a, b] = [b, a + b]; t += b; }
          return t === num;
        }));
        return ans === good;
      },
    },
    scenes: [task, back, text, place, prefix],
    compare: {
      nLabel: "broj cifara", race: [5, 10, 15, 25, 35],
      layouts: [["random", "slučajne cifre"], ["yes", "ispravan niz"], ["broken", "greška na kraju"], ["binary", "nule i jedinice"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. „Ispravan niz“ počinje sa dva slučajna broja. „Greška na kraju“ je takav niz sa promenjenom poslednjom cifrom. Svaki poziv ima drugačiji ulaz.",
      verdictTitle: "Izabrano: vrednosti početaka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const kinds = { random: "slučajne cifre", yes: "ispravan niz", broken: "greška na kraju", binary: "nule i jedinice" }, r = at("random", 35);
        const other = (r) => Math.min(r.backtracking, r.text_addition, r.compare_in_place);
        const lost = Object.keys(kinds).flatMap((k) => bench[k].filter((r) => r.prefix_values > other(r) * 1.05).map((r) => `${kinds[k]}, n = ${r.n} (${t(other(r))} prema ${t(r.prefix_values)})`));
        return `<p>Najbolja složenost, O(n²), i najbrže na dužim ulazima. Za 35 slučajnih cifara traje ${t(r.prefix_values)}, a poređenje u mestu ${t(r.compare_in_place)}, dakle ${x(r.compare_in_place, r.prefix_values)} puta duže.</p>
        <ul><li><b>Zašto ne poređenje u mestu:</b> cifre zbira računa jednu po jednu, i to za dve dužine. Ali radi za ulaz bilo koje dužine i ne zauzima memoriju. <b>Bez ograničenja od 35 cifara izabrano bi bilo ono.</b></li>
        <li><b>Zašto ne sabiranje kao tekst:</b> svaki zbir ispisuje ceo, u novu memoriju. Za 35 slučajnih cifara traje ${t(r.text_addition)}, ${x(r.text_addition, r.prefix_values)} puta duže. Kad se umesto toga sabira u ${code("u64")}, a u tekst pretvara samo zbir, traje ${t(r.add_u64)}.</li>
        <li><b>Zašto ne vraćanje unazad:</b> za svaki sledeći broj probaju se sve dužine. Za 35 slučajnih cifara traje ${t(r.backtracking)}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Kod tako kratkog ulaza se priprema ne isplati` : "nigde za više od 5 %"}.</li></ul>`;
      },
      article: [
        ["Šta se radi za jedan zbir", `
          <table><thead><tr><th>rešenje</th><th>posao za sledeći broj od L cifara</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>čita sve krajeve, do kraja teksta</td></tr>
          <tr><td>sabiranje kao tekst</td><td>L cifara se sabere i ispiše, pa uporedi</td></tr>
          <tr><td>poređenje u mestu</td><td>najviše oko 2L cifara, a obično jedna ili dve</td></tr>
          <tr><td>vrednosti početaka</td><td>jedno sabiranje, množenje, oduzimanje i poređenje</td></tr></tbody></table>`],
        ["Dokle koje rešenje sme", `
          <ul><li>${code("i32")}: brojevi do 9 cifara. Za ovaj zadatak nije dovoljno.</li>
          <li>Vrednosti početaka u ${code("u64")}: ulaz do 37 cifara.</li>
          <li>Vraćanje unazad u ${code("u128")}: ulaz do 38 cifara, jer ceo ostatak čita kao jedan broj.</li>
          <li>Sabiranje kao tekst i poređenje u mestu: bez granice.</li></ul>
          <p>Kad se granica pređe, program ne mora da padne: može i tiho da vrati pogrešan odgovor. Zato granica mora da piše uz kod.</p>`],
        ["Kako bi se brzo rešio dugačak ulaz", `
          <p>Vrednosti početaka mogu da se računaju po modulu nekog velikog prostog broja, za ulaz bilo koje dužine. Tada je to pravi kotrljajući heš: različiti brojevi mogu da imaju isti ostatak, pa se svako poklapanje mora potvrditi poređenjem cifara. Ostaje brzo odbacivanje pogrešnih parova.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sabiranje u ${code("u64")} i pretvaranje zbira u tekst.</b> Najčešći oblik ovog rešenja; isto što i sabiranje kao tekst, samo sa granicom. Izmereno je kao ${code("add_u64")} u ${code("bench.json")}.</li>
          <li><b>Svi načini da se tekst iseče</b>, pa provera svakog. Za 35 cifara ih je 2<sup>34</sup>, oko 17 milijardi, i ne bi završilo u razumnom vremenu.</li></ul>`],
      ],
    },
  });
})();
