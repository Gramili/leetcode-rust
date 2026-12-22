// Count Complete Tree Nodes: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const levelsOf = (n) => `${n} ${plural(n, "nivo", "nivoa", "nivoa")}`;

  // ---------- potpuno stablo kao brojevi ----------
  // Čvor je redni broj mesta po nivoima: koren je 1, a deca čvora i su 2i i 2i + 1. Postoji ako je i ≤ n.
  const MAX_NODES = 31, SIZE = 34, TOP = 34, DY = 54;
  const depthOf = (i) => Math.floor(Math.log2(i));
  /** Oblik: dno je dubina poslednjeg nivoa, `above` čvorovi iznad njega, `cap` mesta na njemu, `last` popunjena. */
  const shape = (n) => { const dep = n ? depthOf(n) : 0, cap = 2 ** dep; return { n, dep, cap, above: cap - 1, last: n - cap + 1 }; };
  /** Svi čvorovi u podstablu od i, do zadatog broja čvorova u stablu. */
  const under = (i, n) => (i > n ? [] : [i, ...under(2 * i, n), ...under(2 * i + 1, n)]);
  /** Skroz leva grana od čvora i. */
  const leftmost = (i, n) => (i > n ? [] : [i, ...leftmost(2 * i, n)]);
  const paint = (...pairs) => { const out = {}; for (const [ids, state] of pairs) for (const i of ids) out[i] = state; return out; };

  // ---------- zajedničko crtanje ----------
  /** Svako mesto ima stalno polje, i kad je prazno, pa se stablo ne pomera kad se menja popunjenost. */
  function spots(dep) {
    const width = Math.min(720, 2 ** dep * 90);
    return (i) => { const d = depthOf(i), w = width / 2 ** d; return { x: 380 - width / 2 + (i - 2 ** d + 0.5) * w, y: TOP + d * DY }; };
  }
  /**
   * `look` je stanje po čvoru, `fill` koliko je mesta na poslednjem nivou popunjeno (inače koliko zaista jeste),
   * `slots` crta i prazna mesta, `subs` piše broj ispod čvora, `widths` broj čvorova po nivou, `places` redne brojeve mesta.
   */
  function scene({ vals }, f) {
    const { n, dep, cap, above, last } = shape(vals.length);
    if (!n) return [mark.text("none", 380, 40, "prazno stablo", { anchor: "middle", cls: "label", size: 18 })];
    const at = spots(dep), shown = above + (f.fill ?? last), out = [];
    for (let i = 2; i <= shown; i++) {
      const a = at(i >> 1), b = at(i), t = Math.atan2(b.y - a.y, b.x - a.x), r = SIZE / 2 + 1;
      out.push(mark.link(`e${i}`, a.x + r * Math.cos(t), a.y + r * Math.sin(t), b.x - r * Math.cos(t), b.y - r * Math.sin(t), {}));
    }
    for (let i = 1; i <= (f.slots ? above + cap : shown); i++) {
      const { x, y } = at(i), text = i <= shown ? String(vals[i - 1] ?? "") : "";
      const state = i > shown ? (f.look?.[i] === "active" ? "active" : "ghost") : f.look?.[i] ?? "idle";
      out.push(mark.cell(`n${i}`, x - SIZE / 2, y - SIZE / 2, SIZE, SIZE, text, { round: true, size: [16, 16, 16, 13, 12, 10][text.length], state, ...(f.subs?.[i] != null ? { sub: f.subs[i] } : {}) }));
    }
    if (f.widths) for (let d = 0; d <= dep; d++) if (d < dep || f.widths > 1) out.push(mark.text(`w${d}`, 747, TOP + d * DY + 4, d < dep ? 2 ** d : "?", { anchor: "middle", cls: "label", size: 12 }));
    const low = TOP + dep * DY;
    if (f.places) for (let p = 0; p < cap; p++) out.push(mark.cell(`p${p}`, at(cap + p).x - 20, low + 30, 40, 24, p, { size: 13, state: f.places(p) }));
    return out;
  }
  const bottom = (input) => TOP + shape(input.vals.length).dep * DY;
  const line = (key, y, t, o = {}) => mark.text(key, 380, y, t, { anchor: "middle", cls: "strong", size: 15, ...o });
  const note = (key, y, t) => line(key, y, t, { cls: "label", size: 14 });
  const empty = (hl) => [{ hl, say: "Stablo bez ijednog čvora je dozvoljeno. Zato se prvo proverava da li koren postoji." }, { hl, answer: 0, done: true, note: "odgovor: 0", say: "Korena nema, pa je odgovor 0." }];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko čvorova ima, a da se ne prebroje", height: 350,
    lead: "Stablo je potpuno: svaki nivo je pun, osim možda poslednjeg, a on je popunjen sleva bez rupa. Treba vratiti broj čvorova, i to brže nego obilaskom svih.",
    frames({ vals }) {
      const { n, dep, cap, above, last } = shape(vals.length), f = [], half = cap / 2;
      if (!n) return empty();
      f.push({ say: `Ovo je potpuno stablo. Na svakom nivou ima duplo više mesta nego na prethodnom, i sva su zauzeta. Samo poslednji nivo sme da bude nepotpun, ali se i on puni <b>sleva, bez rupa</b>.` });
      if (dep === 0) { f.push({ look: { 1: "found" }, done: true, answer: 1, say: "Postoji samo koren. Nema ni levog ni desnog podstabla, i odgovor je 1." }); return f; }
      const upper = Array.from({ length: above }, (_, k) => k + 1);
      f.push({ look: paint([upper, "found"]), widths: 1, note: `iznad poslednjeg nivoa: ${upper.length === 1 ? "1" : `${Array.from({ length: dep }, (_, d) => 2 ** d).join(" + ")} = ${above}`}`, say: `Iznad poslednjeg nivoa nema šta da se broji. ${dep === 1 ? "Tu je samo koren." : `Nivoi imaju ${Array.from({ length: dep }, (_, d) => 2 ** d).join(", ")} čvorova, ukupno 2<sup>${dep}</sup> − 1 = ${above}.`} Dovoljno je znati koliko nivoa ima, a to kaže skroz leva grana.` });
      f.push({ look: paint([upper, "seen"]), slots: true, widths: 2, note: `na poslednjem nivou je od 1 do ${cap}`, say: `Nepoznat je samo poslednji nivo. Na njemu ${plural(cap, "je", "su", "je")} ${cap} ${plural(cap, "mesto", "mesta", "mesta")}, a popunjeno je bar jedno, inače taj nivo ne bi ni postojao. Pitanje je gde se popunjeni deo završava.` });
      for (const c of [...new Set([1, half, half + 1, cap])].sort((a, b) => a - b)) {
        const all = above + c, l = under(2, all), r = under(3, all), left = c >= half, right = c <= half || c === cap;
        const what = left && right ? "pune su obe strane" : left ? "puna je leva strana" : "puna je desna strana";
        const why = c === cap ? "Ceo poslednji nivo je popunjen, pa je pun i levi i desni deo."
          : left && right ? `Granica je tačno na sredini. Levo podstablo ima ceo svoj poslednji nivo, a desno na njemu nema ništa, pa su <b>oba puna</b>, samo je desno za nivo niže.`
          : left ? `Čim popunjeni deo pređe sredinu, levo podstablo mora da bude popunjeno do kraja, jer se puni sleva. <b>Levo je puno.</b>`
          : `Granica je u levoj polovini. Desno podstablo na poslednjem nivou nema nijedan čvor, ali su mu svi ostali nivoi popunjeni: <b>desno je puno</b>, samo je za nivo niže.`;
        f.push({ fill: c, slots: true, look: paint([[1], "compare"], [l, left ? "found" : "compare"], [r, right ? "found" : "compare"]), note: `da je popunjeno ${c} od ${cap}: ${what}`, say: `Zamisli da je popunjeno ${c} od ${cap}. ${why}` });
      }
      const goLeft = last < half, full = goLeft ? 3 : 2, rest = 5 - full, key = cap + half;
      f.push({ slots: true, look: { [key]: "active" }, note: `prvo mesto desne polovine je ${last > half ? "popunjeno" : "prazno"}`, say: `Drugih slučajeva nema: granica je ili levo ili desno od sredine. Zato je <b>bar jedno od dva podstabla uvek puno</b>. Koje, kaže jedno jedino mesto: prvo u desnoj polovini. Ovde je ${last > half ? "popunjeno" : "prazno"}.` });
      const size = under(full, n).length, left = under(rest, n);
      f.push({ slots: true, look: paint([[1], "found"], [under(full, n), "found"], [left, "active"]), note: `1 + ${size} + ${left.length ? `(još ${nodes(left.length)} na isti način)` : "0"}`, say: `${full === 2 ? "Levo" : "Desno"} je puno i ima 2<sup>${depthOf(size + 1)}</sup> − 1 = ${size}, bez brojanja. ${left.length ? `Drugo podstablo je opet potpuno, samo manje, pa se <b>na njemu ponovi isto pitanje</b>. U svakom krugu otpadne cela jedna strana.` : "Druga strana je prazna."}` });
      f.push({ done: true, answer: n, look: paint([under(1, n), "found"]), note: `odgovor: ${above} + ${last} = ${n}`, say: `Odgovor je ${n}: ${above} iznad poslednjeg nivoa i ${last} na njemu. Rešenja se razlikuju po tome kako nađu tu granicu, i koliko čvorova usput pročitaju.` });
      return f;
    },
    draw: (f, input) => [...scene(input, f), ...(f.note ? [line("note", bottom(input) + 56, f.note)] : [])],
    article: [
      ["Šta se traži", `
        <p>Iz korena ${concept("potpuno-binarno-stablo", "potpunog binarnog stabla")} treba vratiti broj čvorova.</p>
        <pre>[1, 2, 3, 4, 5, 6]  ->  6
[1]                 ->  1
[]                  ->  0</pre>
        <p>Prebrojavanje svih je rešenje od tri reda. Zadatak zato izričito traži manje od O(n), a jedino što na to daje pravo je oblik stabla. Vrednosti u čvorovima nisu važne.</p>`],
      ["Ključno zapažanje", `
        <p>Pogledaj dva podstabla korena. Poslednji nivo se puni sleva, pa granica između popunjenog i praznog dela pada na jedno od dva mesta:</p>
        <ul><li><b>u levoj polovini ili tačno na sredini:</b> desno podstablo na poslednjem nivou nema ništa. Svi njegovi nivoi su puni, samo ih je za jedan manje;</li>
        <li><b>u desnoj polovini:</b> da bi se tamo stiglo, leva polovina je morala cela da se popuni, pa je levo podstablo puno.</li></ul>
        <p>Bar jedna strana je, dakle, uvek puna, a puno podstablo sa h nivoa ima 2<sup>h</sup> − 1 čvorova. Druga strana je opet potpuno stablo, pa se postupak ponavlja na njoj.</p>`],
      ["Zašto su dovoljne visine", `
        <p>U potpunom stablu je skroz leva grana uvek najduža. Visina podstabla se zato izmeri silaskom samo ulevo. Ako levo i desno podstablo imaju istu visinu, poslednji nivo je stigao do desne strane, i levo je puno. Ako je desno niže, desno je puno.</p>
        <p>Ne mora da se proverava da li je podstablo „stvarno“ puno. Dva broja su dovoljna jer zadatak garantuje potpuno stablo.</p>`],
      ["Zamke", `
        <ul><li><b>Jedan čvor na poslednjem nivou.</b> Visina stabla je za jedan veća nego kod punog iznad njega, a čvorova je samo jedan više. Formula 2<sup>visina</sup> − 1 tu promaši za skoro pola stabla.</li>
        <li><b>Poslednji nivo je pun.</b> Obe strane su tada pune i iste visine. To nije poseban slučaj: uzme se leva, a desna se prebroji na isti način.</li>
        <li><b>Granica tačno na sredini.</b> Pune su obe, ali različitih visina. Ko tada levoj strani pripiše visinu desne, dobije premalo.</li>
        <li><b>Jedan nivo.</b> Stablo od jednog čvora nema podstabla, i obe visine su 0.</li></ul>
        <p>Sve četiri su među ponuđenim primerima.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 5 · 10<sup>4</sup>, dakle najviše 16 nivoa.</li><li>Vrednosti su od 0 do 5 · 10<sup>4</sup>.</li><li>Stablo je potpuno. Bez toga nijedan skraćeni postupak nije tačan.</li></ul>`],
      ["Srodni zadaci", `
        <p>Za proizvoljno stablo visina traži obilazak svih: ${problem("0104", "max_depth", "Maximum Depth")}. Da li su dve strane približno iste visine, pita ${problem("0110", "balanced_tree", "Balanced Binary Tree")}. Najlevlji čvor svakog nivoa kao oslonac koristi i ${problem("0116", "next_right_pointers", "Populating Next Right Pointers")}.</p>`],
    ],
  };

  // ---------- 1. obilazak svih ----------
  const walk = {
    id: "obilazak", tab: "1. Obilazak svih", name: "Obilazak svih", file: "full_walk", title: "Podstablo je jedan čvor i dva manja podstabla", height: 360,
    time: "O(n)", space: "O(log n)",
    lead: "Svaki čvor pita decu koliko ih je ispod, doda sebe i javi zbir roditelju. Broj ispod čvora je ono što je javio.",
    pro: "Radi za svako binarno stablo i ima tri reda", con: "Pročita svaki čvor, iako se za većinu unapred zna da postoje",
    why: [["Prednost", "Ništa ne pretpostavlja o obliku, pa ne može da pogreši ni kad stablo nije potpuno."], ["Mana", "Na 50.000 čvorova je nekoliko stotina puta sporije od druga dva."]],
    frames({ vals }) {
      const n = vals.length, f = [], subs = {}, sum = "1 + count(&node.left) + count(&node.right)";
      if (!n) return empty(["return 0;"]);
      f.push({ hl: ["count(&root)"], look: { 1: "active" }, say: "Pita se koren, a on prvo pita svoju decu. Prvi odgovori zato stižu sa dna." });
      let leaves = 0;
      const go = (i, path) => {
        if (i > n) return 0;
        const l = go(2 * i, [...path, i]), r = go(2 * i + 1, [...path, i]), total = 1 + l + r, v = vals[i - 1];
        subs[i] = total;
        const kids = [2 * i, 2 * i + 1].filter((k) => k <= n);
        f.push({ hl: [sum], subs: { ...subs }, look: { ...paint([Object.keys(subs), "seen"], [path, "compare"], [kids, "found"]), [i]: "active" }, note: `1 + ${l} + ${r} = ${total}`,
          say: !l ? (leaves++ ? `${v} je list: javlja 1.` : `${v} je list. Oba deteta su prazna i vraćaju 0, pa on javlja samo sebe: 1.`) : !r ? `${v} ima samo levo dete: 1 + ${l} + 0 = ${total}.` : `${v} sabira: levo ${l}, desno ${r}, i on sam. Javlja ${total}.${l === r && l > 1 ? " Obe strane su pune i jednake, ali to ovo rešenje ne primećuje." : ""}` });
        return total;
      };
      const total = go(1, []);
      f.push({ hl: ["count(&root)"], subs: { ...subs }, look: paint([Object.keys(subs), "found"]), done: true, answer: total, note: `odgovor: ${total}, dotaknuto čvorova: ${total}`, say: `Koren je javio ${total}. Dotaknut je svaki čvor, tačno jednom.` });
      return f;
    },
    draw: (f, input) => [...scene(input, f), ...(f.note ? [line("note", bottom(input) + 66, f.note)] : [])],
    article: [
      ["Ideja", `
        <p>Broj čvorova u podstablu je 1 za sam čvor, plus broj levo, plus broj desno. Za prazno mesto je 0. To je ceo postupak, zapisan ${concept("od-dece-ka-roditelju", "od dece ka roditelju")}.</p>`],
      ["Zašto je ovde ipak slabo", `
        <p>Rešenje je tačno, ali ne koristi ono što je u zadatku rečeno. U stablu od 50.000 čvorova je 32.767 njih iznad poslednjeg nivoa. Za njih se i bez gledanja zna da postoje, a ovde se svi pročitaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor jednom.</p><p><b>Memorija, O(log n)</b> za otvorene pozive. Potpuno stablo od 50.000 čvorova ima samo 16 nivoa, pa rekurzija nikad nije duboka. Za proizvoljno stablo bi bilo O(h).</p>`],
      ["Zamke", `
        <ul><li><b>Prazno mesto vraća 0, a ne grešku.</b> Na tome počiva i prazno stablo, pa poseban slučaj ne treba.</li>
        <li><b>List nije posebna provera.</b> On je čvor čija obe strane javljaju 0.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(node) = node else { return 0; };")} rastavlja ${code("Option")} i odmah rešava prazno mesto. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("count")} dobija ${code("&Option<Rc<...>>")}, dakle samo referencu, pa se brojači vlasnika ne menjaju. Vidi ${concept("rc-i-refcell", "Rc i RefCell")}.</li>
        <li>${code("node.borrow()")} ostaje otvoren dok rade pozivi za decu. To sme, jer čitalaca može da bude više odjednom.</li></ul>`],
    ],
  };

  // ---------- 2. poređenje visina ----------
  const heights = {
    id: "visine", tab: "2. Poređenje visina", name: "Poređenje visina", file: "compare_heights", title: "Puna strana se izračuna, u drugu se siđe", height: 370, best: true, technique: ["Complete binary tree", "Recursion"],
    time: "O(log² n)", space: "O(log n)",
    lead: "U svakom čvoru se uporede visine dva podstabla. To kaže koje je puno: ono se doda kao stepen dvojke, a silazi se samo u drugo.",
    pro: "Nijednu visinu ne meri dvaput, i nastavlja odande gde je stao", con: "Tačno je samo za potpuno stablo",
    why: [["Zašto ovo", "O(log² n), kao i binarna pretraga, ali se ne vraća na koren za svako pitanje."], ["Kada ne", "Kad nije sigurno da je stablo potpuno. Tada tiho vrati pogrešan broj."]],
    frames({ vals }) {
      const { n, dep } = shape(vals.length), f = [], parts = [], done = [];
      if (!n) return empty(["let Some(node) = node else { return 0 };"]);
      let read = dep + 1;
      const snap = (o) => f.push({ sum: parts.join(" + "), read, ...o, look: { ...paint([done, "found"]), ...o.look } });
      snap({ hl: ["count(&root, levels(&root))"], look: paint([leftmost(1, n), "compare"]), note: `visina celog stabla: ${dep + 1}`, say: `Prvo se izmeri visina celog stabla, silaskom samo ulevo: ${levelsOf(dep + 1)}. Nijedna druga grana ne može da bude duža, jer se poslednji nivo puni sleva.` });
      let i = 1, h = dep + 1, equalSaid = 0, lowerSaid = 0;
      while (i <= n) {
        const v = vals[i - 1], left = h - 1, spine = leftmost(2 * i + 1, n), right = spine.length;
        read += right;
        if (!left) {
          parts.push(1); done.push(i);
          snap({ hl: ["if right == left {", "(1 << left) + count(&node.right, right)"], look: { [i]: "active" }, note: "levo 0, desno 0", say: `${v} je list. Obe strane su prazne, dakle jednake, i dodaje se 2<sup>0</sup> = 1. Isto pravilo, bez posebnog slučaja.` });
          i = 2 * i + 1; h = 0; continue;
        }
        snap({ hl: ["let left = height - 1;", "let right = levels(&node.right);"], look: paint([[i], "active"], [leftmost(2 * i, n), "compare"], [spine, "active"]), note: `levo ${left}, desno ${right}`,
          say: `${i === 1 ? `Kod korena ${v}` : `Kod ${v}`}: levo podstablo ima ${levelsOf(left)}${i === 1 ? ", i to se zna bez merenja, jer je na istoj levoj grani kojom se malopre sišlo" : ""}. Desno se izmeri: ${right ? levelsOf(right) : "prazno je, 0"}.` });
        const same = right === left, full = same ? 2 * i : 2 * i + 1, next = same ? 2 * i + 1 : 2 * i, body = under(full, n);
        parts.push(2 ** right); done.push(i, ...body);
        const why = same ? (equalSaid++ ? "Jednako je, pa je levo puno." : "Visine su jednake: poslednji nivo je stigao i do desne strane, pa je <b>levo popunjeno do kraja</b>.")
          : (lowerSaid++ ? "Desno je niže, pa je puno." : "Desno je za nivo niže: na poslednjem nema nijedan čvor, a svi njegovi nivoi iznad su puni. <b>Desno je puno.</b>");
        snap({ hl: [same ? "(1 << left) + count(&node.right, right)" : "(1 << right) + count(&node.left, left)"], look: { [next]: "active" }, note: `puno ${same ? "levo" : "desno"}: ${body.length} + 1 = ${2 ** right}`,
          say: `${why} Ima ${2 ** right - 1}, a sa čvorom ${v} iznad njega tačno 2<sup>${right}</sup> = ${2 ** right}. Nastavlja se ${same ? "desno" : "levo"}, od ${vals[next - 1]}.` });
        i = next; h = same ? right : left;
      }
      snap({ hl: ["let Some(node) = node else { return 0 };"], done: true, answer: parts.reduce((a, b) => a + b, 0), note: `odgovor: ${n}, dotaknuto čvorova: ${read}`, say: `Stiglo se do praznog mesta, koje dodaje 0. Zbir je ${parts.length > 1 ? `${parts.join(" + ")} = ` : ""}${n}. ${plural(read, "Dotaknut je", "Dotaknuta su", "Dotaknuto je")} ${nodes(read)} od ${n}.${n > 15 ? " Kako stablo raste, taj broj raste vrlo sporo: za 50.000 čvorova je najviše 136." : ""}` });
      return f;
    },
    draw: (f, input) => [...scene(input, f), ...(f.note ? [line("note", bottom(input) + 52, f.note)] : []), ...(f.sum ? [note("sum", bottom(input) + 78, `zbir: ${f.sum}`)] : [])],
    article: [
      ["Ideja", `
        <p>Puno podstablo ne treba brojati: iz njegove visine h sledi 2<sup>h</sup> − 1. U potpunom stablu je u svakom čvoru bar jedna strana puna, pa se uvek zna koja strana otpada. Ostaje put od korena naniže, sa jednim merenjem u svakom čvoru.</p>`],
      ["Zašto je tačno", `
        <p>Visina levog i desnog podstabla se razlikuje najviše za jedan. Ako su jednake, u desnom postoji čvor na poslednjem nivou, a pre njega se popunjava sve levo. Ako je desno niže, u njemu na poslednjem nivou nema nikoga, a nivoi iznad su puni za celo stablo, dakle i za njega.</p>
        <p>Strana u koju se silazi je opet potpuno stablo: njeni nivoi su delovi nivoa velikog stabla, a poslednji je popunjen sleva. Zato isto zaključivanje važi i tamo. Kad je podstablo puno, sve visine do dna ispadnu jednake i postupak ga tačno prebroji.</p>`],
      ["Zašto se visina ne meri dvaput", `
        <p>Uobičajen oblik ovog rešenja u svakom čvoru meri i levu i desnu visinu. Leva je suvišna. Kad se siđe levo, nova leva grana je nastavak stare. Kad se siđe desno, visina tog podstabla je upravo izmerena. Zato ${code("count")} visinu dobija kao drugi argument, i nijedna visina se ne meri ponovo.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log² n).</b> Put ima log n čvorova, a u svakom se jednom silazi ulevo najviše log n koraka. Za 16 nivoa je to najviše 16 + 15 + ... + 1 = 136 čvorova, umesto 50.000. Uz to se 16 čvorova sa puta pročita još jednom, pri samom silasku.</p>
        <p><b>Memorija, O(log n)</b>: ${code("count")} i ${code("levels")} su rekurzivni, ali nikad dublji od 16 poziva po funkciji.</p>`],
      ["Zamke", `
        <ul><li><b>Stepen od pogrešne visine.</b> Kad je desno puno, uzima se desna visina, a ne leva. Razlika je duplo: 2<sup>3</sup> ili 2<sup>4</sup>.</li>
        <li><b>Zaboravljen čvor iznad.</b> Puno podstablo ima 2<sup>h</sup> − 1, a čvor iznad njega dopuni zbir na tačno 2<sup>h</sup>. Ko odbije jedinicu, a ne doda čvor, promaši za po jedan na svakom nivou.</li>
        <li><b>Stablo koje nije potpuno.</b> Za ${code("[1, 2, 3, null, 4, 5]")}, koje ima 5 čvorova, ovaj kod vraća 6. Nema ni greške ni upozorenja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("1 << left")} je 2<sup>left</sup>. Pošto je rezultat ${code("i32")}, i jedinica je ${code("i32")}, a pomeraj sme da bude ${code("u32")}. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li>
        <li>${code("height - 1")} je bezbedno i za ${code("u32")}: do tog reda se stiže samo kad čvor postoji, pa je visina bar 1.</li>
        <li>Petlja umesto rekurzije bi morala da drži sopstvenog vlasnika čvora (${code("clone")} u svakom koraku), jer pozajmica iz ${concept("borrow-i-borrow-mut", "borrow")} ne sme da nadživi čvor. Rekurziji je dovoljna referenca.</li></ul>`],
    ],
  };

  // ---------- 3. binarna pretraga ----------
  const search = {
    id: "mesta", tab: "3. Mesta na dnu", name: "Binarna pretraga po mestima", file: "last_level_search", title: "Broj mesta, zapisan u bitovima, je put do njega", height: 390,
    time: "O(log² n)", space: "O(log n)",
    lead: "Mesta na poslednjem nivou su red u kom su prvo sva popunjena, pa sva prazna. Granica se traži binarnom pretragom, a da li je mesto popunjeno proverava se silaskom od korena.",
    pro: "Ista binarna pretraga kao nad nizom, samo što se član niza traži u stablu", con: "Svaka provera kreće od korena, pa se gornji čvorovi čitaju iznova",
    why: [["Prednost", "Jasno se vidi šta se traži: prva praznina u redu."], ["Mana", "Čita skoro duplo više čvorova nego što mora, jer se ne seća prethodnog puta."]],
    frames({ vals }) {
      const { n, dep, cap, above, last } = shape(vals.length), f = [];
      if (!n) return empty(["let Some(top) = &root else { return 0 };"]);
      let low = 1, high = cap, read = dep + 1;
      const snap = (o) => f.push({ slots: true, low, high, ...o });
      snap({ hl: ["let steps = steps_down(top);"], look: paint([leftmost(1, n), "compare"]), low: 0, high: cap, note: `koraka do dna: ${dep}`, say: `Skroz levom granom se izmeri dubina: ${dep} ${plural(dep, "korak", "koraka", "koraka")}. Poslednji nivo zato ima 2<sup>${dep}</sup> = ${cap} ${plural(cap, "mesto", "mesta", "mesta")}, od 0 do ${cap - 1}.` });
      snap({ hl: ["let (mut low, mut high) = (1, 1 << steps);"], look: paint([[cap], "found"]), note: low < high ? `granica je između ${low} i ${high}` : "nema više nepoznatih mesta", say: `Mesto 0 je popunjeno, jer se do njega upravo stiglo. ${cap > 1 ? "Za ostala se ne zna. Ali ako je neko mesto popunjeno, popunjena su i sva pre njega, pa jedna provera odluči o celoj polovini." : "Drugih mesta nema, pa nema ni šta da se traži."}` });
      let rounds = 0;
      while (low < high) {
        const mid = (low + high) >> 1, bits = mid.toString(2).padStart(dep, "0"), path = Array.from({ length: dep + 1 }, (_, d) => (cap + mid) >> (dep - d)), ok = mid < last;
        read += path.filter((i) => i <= n).length;
        snap({ hl: ["if is_filled(&root, middle, steps) {", "let goes_right = (place >> (steps - 1)) & 1 == 1;"], mid, look: { ...paint([path, "compare"]), [cap + mid]: "active" }, note: `mesto ${mid} = ${bits}: ${[...bits].map((b) => (b === "1" ? "desno" : "levo")).join(", ")}`,
          say: `Sredina je mesto ${mid}. ${rounds++ ? `U bitovima je ${code(bits)}.` : `Njegov broj u bitovima, ${code(bits)}, ujedno je i put od korena: <b>0 vodi levo, 1 desno</b>. Prvi bit bira polovinu, drugi četvrtinu, i tako do dna.`} ${ok ? `Tamo je ${vals[cap + mid - 1]}: popunjeno.` : "Tamo nema čvora: prazno."}` });
        if (ok) low = mid + 1; else high = mid;
        snap({ hl: [ok ? "low = middle + 1;" : "high = middle;"], look: ok ? { [cap + mid]: "found" } : {}, note: low < high ? `granica je između ${low} i ${high}` : `popunjeno ${plural(low, "je", "su", "je")} ${low}`, say: `${ok ? `Popunjena su i sva mesta pre ${mid}, pa granica nije levo.` : `Prazna su i sva mesta posle ${mid}, pa granica nije desno.`} ${low < high ? `${high - low === 1 ? `Nepoznato je još samo mesto ${low}.` : `Nepoznata su još mesta od ${low} do ${high - 1}.`}` : `Nepoznatih mesta više nema: prvo prazno je ${low === cap ? "tek iza poslednjeg" : `mesto ${low}`}.`}` });
      }
      snap({ hl: ["(1 << steps) - 1 + low"], slots: false, look: paint([under(1, n), "found"]), done: true, answer: above + low, note: `odgovor: ${above} + ${low} = ${above + low}, čitanja: ${read}`, say: `Iznad poslednjeg nivoa je ${above}, a na njemu ${low}. Zajedno ${above + low}. Čvorovi su pročitani ${read} ${plural(read, "put", "puta", "puta")}, ${rounds > 1 ? "a koren u svakoj proveri iznova." : "jer se kreće od korena."}` });
      return f;
    },
    draw: (f, input) => { const y = bottom(input); return [...scene(input, { ...f, places: (p) => (p === f.mid ? "active" : p < f.low ? "found" : p >= f.high ? "dim" : "idle") }), ...(f.note ? [line("note", y + 84, f.note)] : [])]; },
    article: [
      ["Ideja", `
        <p>Zaboravi stablo i posmatraj samo mesta na poslednjem nivou: ${code("da, da, da, ne, ne")}. To je red koji se jednom promeni, a mesto promene u takvom redu nalazi ${concept("binarna-pretraga", "binarna pretraga")}. Traži se prvo „ne“, i njegov redni broj je broj popunjenih.</p>
        <p>Preostaje pitanje kako proveriti jedno mesto kad čvorovi nemaju redne brojeve.</p>`],
      ["Zašto su bitovi put", `
        <p>Mesta su numerisana od 0 do 2<sup>d</sup> − 1. Leva polovina su brojevi čiji je najviši bit 0, a desna oni čiji je 1. Unutar polovine isto važi za sledeći bit, pa za sledeći. Zato bitovi broja, pročitani od najvišeg, redom kažu levo ili desno.</p>
        <p>Primer za d = 4: mesto 5 je ${code("0101")}, dakle levo, desno, levo, desno. Isti zapis je objašnjen na stranici ${concept("binarni-zapis", "Binarni zapis")}.</p>`],
      ["Zašto je tačno", `
        <p>U svakom trenutku važi: sve pre ${code("low")} je popunjeno, sve od ${code("high")} nadalje je prazno. Provera sredine pomeri jednu od dve granice i to pravilo ostaje na snazi. Kad se granice sretnu, ${code("low")} je prvo prazno mesto, a ujedno i broj popunjenih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log² n).</b> Mesta ima 2<sup>d</sup>, pa je provera d, a svaka prođe d koraka. Za 50.000 čvorova je d = 15: do 15 provera po 16 čvorova.</p>
        <p><b>Memorija, O(log n)</b> za otvorene pozive. Ni ovde rekurzija nije dublja od 16.</p>`],
      ["Zamke", `
        <ul><li><b>Početno low = 0.</b> I to radi, ali troši jednu proveru na mesto za koje se već zna.</li>
        <li><b>high = 2<sup>d</sup> − 1.</b> Ovako se gubi slučaj kad je poslednji nivo pun: prvo prazno mesto je tada tek iza poslednjeg, i to mora da bude dozvoljen odgovor.</li>
        <li><b>Bitovi od najnižeg.</b> Tada put ne odgovara mestu, i provera gleda pogrešan čvor.</li>
        <li><b>Jedan nivo.</b> d je 0, mesto je jedno, i petlja se ne izvrši nijednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(place >> (steps - 1)) & 1")} izdvoji jedan bit. ${code("steps - 1")} je bezbedno, jer je nula obrađena red iznad.</li>
        <li>${code("let next = if goes_right { &node.right } else { &node.left };")} bira referencu, a ne čvor, pa se ništa ne kopira.</li>
        <li>${code("let Some(top) = &root else { return 0 };")} odvaja prazno stablo odmah. Bez toga bi formula za njega dala 1.</li></ul>`],
    ],
  };

  /** Koliko čvorova pročitaju drugo i treće rešenje, za poređenje; isti račun kao u scenama. */
  function reads(n) {
    const { dep, cap, last } = shape(n);
    let a = dep + 1, b = dep + 1;
    for (let i = 1; i <= n; a++) { const l = leftmost(2 * i, n).length, r = leftmost(2 * i + 1, n).length; a += r; i = l === r ? 2 * i + 1 : 2 * i; }
    for (let low = 1, high = cap; low < high;) { const mid = (low + high) >> 1, ok = mid < last; b += dep + (ok ? 1 : 0); if (ok) low = mid + 1; else high = mid; }
    return { heights: a, search: b };
  }

  LC.start({
    number: 222, title: "Count Complete Tree Nodes", difficulty: "Lako", url: "https://leetcode.com/problems/count-complete-tree-nodes/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "stablo",
      summary: "Broj čvorova potpunog binarnog stabla, bez obilaska svih: u svakom čvoru je bar jedna strana puna.",
      topics: ["Binary tree"],
      techniques: ["Binary search", "Bottom-up tree recursion", "Complete binary tree", "Recursion"],
      structures: ["Binary tree", "Binary representation"],
      rust: ["borrow and borrow_mut", "let else", "match", "Bit shifts", "Rc and RefCell"],
    },
    input: {
      fields: [{ id: "t", label: "potpuno stablo, po nivoima", size: 52 }],
      presets: [
        { label: "Delimično popunjen nivo", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21" } },
        { label: "LeetCode primer", values: { t: "1, 2, 3, 4, 5, 6" } },
        { label: "Jedan čvor na dnu", values: { t: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Pun poslednji nivo", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15" } },
        { label: "Granica na sredini", values: { t: "1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11" } },
        { label: "Jednake vrednosti", values: { t: "7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7" } },
        { label: "Dva čvora", values: { t: "1, 2" } },
        { label: "Jedan čvor", values: { t: "1" } },
        { label: "Prazno stablo", values: { t: "" } },
      ],
      parse(q) {
        const items = q.t.replace(/[[\]\s]/g, "").split(",").filter(Boolean);
        while (items.at(-1) === "null") items.pop();
        if (items.includes("null")) throw new Error("stablo: posle praznog mesta ima još čvorova, pa stablo nije potpuno.");
        const bad = items.find((t) => !/^\d+$/.test(t));
        if (bad) throw new Error(`stablo: „${LC.esc(bad)}“ nije nenegativan ceo broj.`);
        const vals = items.map(Number);
        if (vals.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova, dakle pet nivoa.`);
        if (vals.some((v) => v > 50000)) throw new Error("stablo: vrednosti su od 0 do 50.000.");
        return { vals };
      },
      random: (rnd) => ({ vals: Array.from({ length: Math.floor(rnd() * (MAX_NODES + 1)) }, () => Math.floor(rnd() * 50001)) }),
      valid: ({ vals }, ans) => ans === vals.length,
    },
    scenes: [task, walk, heights, search],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["complete", "potpuno stablo od n čvorova"]],
      benchNote: "Vreme je za jedan poziv. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad 16 stabala iste veličine. Oslobađanje stabla se ne meri. Broj čvorova kod potpunog stabla određuje ceo oblik, pa drugih rasporeda nema. Za 127, 1.023 i 32.767 čvorova je poslednji nivo pun, a za po jedan više na novom nivou je samo jedan čvor.",
      verdictTitle: "Izabrano: poređenje visina",
      verdict(bench, num) {
        const row = (n) => bench.complete.find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { full_walk: "obilazak", last_level_search: "pretraga po mestima" };
        const loses = bench.complete.flatMap((b) => Object.keys(names).filter((s) => b[s] < b.compare_heights * 0.97).map((s) => `${names[s]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.compare_heights)}`));
        const b = row(50000), c = row(1000), full = row(32767), one = row(32768), r = reads(50000);
        return `<p>Za 50.000 čvorova, što je najviše po zadatku, izabranom treba ${t(b.compare_heights)}, a obilasku svih ${t(b.full_walk)}: <b>${num(Math.round(b.full_walk / b.compare_heights))} puta više</b>.</p>
        <ul><li><b>Kako vreme raste:</b> od 1.000 do 50.000 čvorova obilazak uspori ${x(b.full_walk, c.full_walk)} puta, a izabrano ${x(b.compare_heights, c.compare_heights)} puta. To je razlika između O(n) i O(log² n).</li>
        <li><b>Zašto ne pretraga po mestima:</b> ista je složenost, a za 50.000 čvorova joj treba ${t(b.last_level_search)}, ili ${x(b.last_level_search, b.compare_heights)} puta više. Čvorove čita ${r.search} puta, a izabrano ${r.heights}.</li>
        <li><b>Pun nivo i jedan čvor na dnu:</b> za 32.767 čvorova izabranom treba ${t(full.compare_heights)}, a za 32.768 ${t(one.compare_heights)}. Nijedna ivica nije poseban slučaj, ni po vremenu ni u kodu.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od ostala dva za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Ista pitanja, drugačiji put", `
          <p>Drugo i treće rešenje liče više nego što izgleda. Prva provera binarne pretrage je mesto na sredini poslednjeg nivoa, a to je <b>skroz levi čvor desnog podstabla</b>. Baš do njega stigne i merenje desne visine. I svaka sledeća provera se poklapa sa sledećim merenjem: oba rešenja postave ista pitanja, istim redom.</p>
          <p>Razlika je odakle se kreće. Binarna pretraga svaki put silazi od korena, a poređenje visina nastavlja od čvora do kog je stiglo. Zato prvo pročita oko d² čvorova, a drugo oko d²/2, gde je d dubina.</p>
          <table><thead><tr><th>čvorova</th><th>obilazak</th><th>poređenje visina</th><th>pretraga po mestima</th></tr></thead><tbody>${[21, 1000, 50000].map((n) => `<tr><td>${n.toLocaleString("de-DE")}</td><td>${n.toLocaleString("de-DE")}</td><td>${reads(n).heights}</td><td>${reads(n).search}</td></tr>`).join("")}</tbody></table>
          <p>U tabeli je broj čitanja čvora; isti čvor se računa onoliko puta koliko je pročitan. Vreme se ne razlikuje tačno toliko, jer su gornji čvorovi, koje pretraga čita iznova, već u brzoj memoriji.</p>`],
        ["Da li može i brže", `
          <p>Uz ovakav čvor teško. Odgovor može da bude bilo koji od 2<sup>d</sup> brojeva, pa treba bar d pitanja sa odgovorom „da“ ili „ne“, a svako traži silazak do dna.</p>
          <p>Kad bi stablo bilo u nizu, kao kod ${concept("binaryheap", "gomile")}, pitanja ne bi bilo: broj čvorova je dužina niza. Potpuno stablo se u stvarnim programima skoro uvek tako i čuva.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stablo je sigurno potpuno:</b> poređenje visina.</li>
          <li><b>Nije sigurno, ili nije potpuno:</b> obilazak. Skraćeni postupci tada daju pogrešan broj bez ikakvog upozorenja.</li>
          <li><b>Treba i prvo slobodno mesto</b>, na primer za dodavanje sledećeg čvora: pretraga po mestima, jer je ono upravo to što traži. Bitovi tog broja su i put do njega.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Leva grana protiv desne.</b> Poznat oblik istog rešenja: u čvoru se izmere skroz leva i skroz desna grana, i ako su jednake, celo podstablo je puno. Ako nisu, poziva se za oba deteta, od kojih će se jedno odmah pokazati kao puno. Isto O(log² n), uz više merenja.</li>
          <li><b>Petlja umesto rekurzije.</b> Memorija postaje O(1), ali za svaki korak treba novi vlasnik čvora. Pri 16 nivoa se to ne isplati.</li>
          <li><b>Obilazak po nivoima.</b> I dalje O(n), a uz to drži u memoriji ceo poslednji nivo.</li></ul>`],
      ],
    },
  });
})();
