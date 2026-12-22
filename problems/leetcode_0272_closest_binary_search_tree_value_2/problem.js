// Closest Binary Search Tree Value II: kadrovi i crtanje. Motor, stabla i oznake su u shared/lc.js.
(() => {
  const { mark, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene = "") => `<a href="../leetcode_${n}_${dir}/index.html${scene && "#" + scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const vals = (n) => `${n} ${plural(n, "vrednost", "vrednosti", "vrednosti")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  /** Realan broj za prikaz: bez greške u poslednjim decimalama, sa zarezom. */
  const real = (v, digits = 6) => String(Math.round(v * 10 ** digits) / 10 ** digits).replace(".", ",").replace("-", "−");

  // ---------- stablo i račun ----------
  const MAX_NODES = 9, MAX_LEVELS = 4, SIZE = 38, STEP = 62, PLACE = { x: 380, y: 34, dx: STEP, dy: 56 };
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const order = (root) => tree.inorder(root);
  const paint = (...pairs) => { const out = {}; for (const [list, state] of pairs) for (const x of list) out[x.id] = state; return out; };
  const away = (x, target) => Math.abs(x.val - target);
  const nearest = (all, target) => [...all].sort((x, y) => away(x, target) - away(y, target) || x.val - y.val);
  const byVal = (list) => [...list].sort((x, y) => x.val - y.val);

  // ---------- crtanje ----------
  const ROW = 236, H = 470;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Red polja sa sredinom u x; ispod svakog može da stoji udaljenost. */
  function strip(key, x, y, name, items, look) {
    const w = 60, x0 = x - (items.length * w) / 2;
    return [label("l" + key, x, y - 10, name, { anchor: "middle" }), ...(items.length ? items.map((n, i) => mark.cell(key + n.id, x0 + i * w + 4, y, w - 8, 32, n.val, { size: 16, ...look(n, i) })) : [label("e" + key, x, y + 22, "prazno", { anchor: "middle" })])];
  }
  /** Stablo, pa iste vrednosti u redu sa ciljem na njegovom mestu; ispod su trake koje daje scena. */
  function scene({ root, target }, f, strips = []) {
    const at = tree.place(root, PLACE), all = order(root), xs = all.map((n) => at.get(n.id).x), i = all.findIndex((n) => n.val >= target);
    const x = i < 0 ? xs.at(-1) + 40 : all[i].val === target ? xs[i] : i === 0 ? xs[0] - 40 : xs[i - 1] + ((target - all[i - 1].val) / (all[i].val - all[i - 1].val)) * (xs[i] - xs[i - 1]);
    const look = (n) => f.look?.[n.id] ?? "idle";
    return [
      ...tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ state: look(n) }) }),
      ...all.map((n) => mark.cell(`v${n.id}`, at.get(n.id).x - 25, ROW, 50, 32, n.val, { size: 16, state: look(n) })),
      mark.pointer("target", x, ROW + 36, `cilj ${real(target)}`),
      ...strips,
      mark.text("note", 380, 456, f.note, { anchor: "middle", cls: "strong", size: 15 }),
    ];
  }
  const answerStrip = (f, target) => strip("a", 380, 356, "answer; ispod je udaljenost od cilja", f.out ?? [], (n, i) => ({ sub: real(away(n, target), 2), state: f.done ? "found" : i === f.out.length - 1 ? "active" : "seen" }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najbližih k su uvek jedan do drugog", height: H,
    lead: "Dato je stablo pretrage, realan broj cilj i broj k. Treba vratiti k vrednosti koje su cilju najbliže, bilo kojim redom.",
    frames({ root, target, k }) {
      const f = [], all = order(root), sorted = nearest(all, target), top = sorted.slice(0, k), low = all.filter((x) => x.val <= target), high = all.filter((x) => x.val > target);
      const mine = byVal(top), left = top.filter((x) => x.val <= target).length;
      f.push({ note: `cilj ${real(target)}, k = ${k}`, say: `Stablo ima ${nodes(all.length)}. Ispod njega su iste vrednosti po veličini, i cilj na svom mestu među njima. Traži ih se ${k}.` });
      f.push({ out: [sorted[0]], look: paint([[sorted[0]], "active"]), note: `najbliža: ${sorted[0].val}`, say: `Prva najbliža je jedan od dva suseda cilja, kao u zadatku ${problem("0270", "closest_binary_search_tree_value", "Closest Binary Search Tree Value")}. Ovde je to ${sorted[0].val}.` });
      for (let i = 1; i < k; i++) {
        const x = sorted[i], got = byVal(sorted.slice(0, i)), l = all[all.indexOf(got[0]) - 1], r = all[all.indexOf(got.at(-1)) + 1];
        f.push({ out: sorted.slice(0, i + 1), look: paint([got, "seen"], [[l, r].filter(Boolean), "compare"], [[x], "active"]), note: l && r ? `kandidati: ${l.val} i ${r.val}` : `jedini kandidat: ${x.val}`, say: l && r ? `Sledeća može da bude samo prva levo ili prva desno od uzetih, ${l.val} ili ${r.val}: sve ostale su iza njih. ${away(l, target) === away(r, target) ? "Jednako su daleko, i obe će ući." : `Bliža je ${x.val}.`}` : `${l ? "Desno" : "Levo"} od uzetih više nema ničega, pa je na redu ${x.val}.` });
      }
      f.push({ done: true, out: mine, answer: mine.map((x) => x.val), look: paint([all, "dim"], [mine, "found"]), note: `odgovor: ${mine.map((x) => x.val).join(", ")}`, say: `Uzete vrednosti u uređenom redu stoje <b>jedna do druge</b>, oko cilja: ${left} sa leve i ${k - left} sa desne strane. ${low.length && high.length && k > 1 ? "U stablu one ne moraju da budu susedi, i u tome je težina zadatka." : ""}` });
      return f;
    },
    draw: (f, input) => scene(input, f, answerStrip(f, input.target)),
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[4, 2, 5, 1, 3],  target = 3.714286,  k = 2  ->  [4, 3]
[1],              target = 0.000000,  k = 1  ->  [1]</pre>`],
      ["Ključno zapažanje", `
        <p>Kad se vrednosti poređaju po veličini, udaljenost od cilja raste u oba smera. Zato je k najbližih uvek neprekidan deo tog reda. Ako je neka vrednost u odgovoru, u njemu su i sve između nje i cilja.</p>
        <p>Odatle dva načina: naći taj deo prolaskom kroz red, ili krenuti od cilja i širiti se na obe strane.</p>`],
      ["Zamke", `
        <ul><li><b>Susedi u stablu nisu susedi po veličini.</b> Ko od najbližeg čvora krene ka njegovoj deci i roditelju, lako preskoči pravu vrednost.</li>
        <li><b>Jedna strana može da se potroši.</b> Kad je cilj ispod svih vrednosti, levo nema ničega i sve se uzima sa desne.</li>
        <li><b>k sme da bude jednako broju čvorova.</b> Tada je odgovor celo stablo.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 10<sup>4</sup>, a k od 1 do broja čvorova.</li>
        <li>Vrednosti su od 0 do 10<sup>9</sup>, a cilj od −10<sup>9</sup> do 10<sup>9</sup>.</li>
        <li><b>Skup od k najbližih je jedinstven.</b> Zato nema pravila kao u zadatku 270, gde kod jednake udaljenosti važi manja. Dve jednako daleke su ili obe unutra ili obe napolju.</li></ul>`],
      ["Dodatno pitanje", `
        <p>Može li brže od O(n), ako je stablo uravnoteženo? Može, u O(log n + k). To je izabrano rešenje.</p>`],
    ],
  };

  // ---------- 1. uređivanje ----------
  const sortAll = {
    id: "uredjivanje", tab: "1. Uređivanje", name: "Uređivanje po udaljenosti", file: "sort_all", title: "Sve vrednosti, uređene po udaljenosti", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Pokupi sve vrednosti, uredi ih po udaljenosti od cilja i zadrži prvih k. To što je stablo već uređeno se ne koristi.",
    pro: "Radi i za stablo koje nije stablo pretrage, i za običan niz", con: "Uređuje sve, iako se vraća samo k",
    why: [["Prednost", "Tri koraka bez ijednog posebnog slučaja."], ["Mana", "I za k = 1 obiđe i uredi celo stablo."]],
    frames({ root, target, k }) {
      const f = [], got = [], waiting = [root], all = order(root);
      f.push({ got: [], look: paint([[root], "compare"]), note: "još ništa nije pokupljeno", hl: ["let mut values = Vec::new();"], say: "Prvo se kupe sve vrednosti. Kojim redom, svejedno je, jer će se ionako uređivati." });
      while (waiting.length) {
        const x = waiting.pop();
        got.push(x);
        if (x.left) waiting.push(x.left);
        if (x.right) waiting.push(x.right);
        f.push({ got: [...got], look: paint([got, "seen"], [waiting, "compare"], [[x], "active"]), note: `pokupljeno: ${got.length} od ${all.length}`, hl: ["values.push(node.val);"], say: `${x.val} ide u niz.${got.length === 1 ? " Ispod piše njena udaljenost od cilja." : ""}${got.length === 2 ? " Deca čekaju na steku, pa nema rekurzije." : ""}` });
      }
      const sorted = nearest(all, target), top = sorted.slice(0, k);
      f.push({ got: sorted, sorted: true, look: paint([all, "seen"]), note: "uređeno po udaljenosti", hl: ["values.sort_unstable_by(|a, b| away(a).total_cmp(&away(b)));"], say: `Niz se uredi po udaljenosti. Uređene su i vrednosti koje se neće vratiti${k < all.length ? `, a njih je ${all.length - k}` : ", ali takvih ovde nema"}.` });
      f.push({ got: top, sorted: true, done: true, answer: top.map((x) => x.val), look: paint([all, "dim"], [top, "found"]), note: `odgovor: ${top.map((x) => x.val).join(", ")}`, hl: ["values.truncate(k as usize);"], say: `Ostaje prvih ${k}: <b>${join(top.map((x) => x.val))}</b>. Broj posećenih čvorova: ${all.length}, dakle svi.` });
      return f;
    },
    draw: (f, input) => scene(input, f, strip("a", 380, 356, "values; ispod je udaljenost od cilja", f.got, (n) => ({ sub: real(away(n, input.target), 2), state: f.done ? "found" : f.sorted ? "seen" : f.look[n.id] }))),
    article: [
      ["Ideja", `
        <p>„k najbližih“ znači „k sa najmanjom udaljenošću“, a to je prvih k posle ${concept("sortiranje", "sortiranja")} po udaljenosti. Stablo služi samo kao mesto odakle se vrednosti čitaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja. <b>Memorija, O(n)</b> za sve vrednosti. Za 10.000 čvorova i k = 5 se uredi 10.000 brojeva da bi se vratilo pet.</p>`],
      ["Kad je ipak dobar izbor", `
        <p>Kad podaci nemaju nikakav red. Tada se bar jednom mora pročitati sve. Umesto uređivanja celog niza je i tada bolji ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, koji samo odvoji prvih k, u O(n).</p>`],
      ["Zamke", `
        <ul><li><b>Uređivanje po vrednosti, pa prvih k.</b> To su najmanje, a ne najbliže.</li>
        <li><b>Udaljenost bez apsolutne vrednosti.</b> Tada sve vrednosti ispod cilja izgledaju bliže od onih iznad.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sort_unstable_by_key")} ne prima ${concept("f64", "f64")}, jer zbog NaN za njega ne postoji potpun red. ${code("total_cmp")} ga uvodi za sve vrednosti, i tu je dovoljan.</li>
        <li>${code("waiting.extend(node.left.clone())")}: ${code("Option")} se ponaša kao niz od nula ili jednog člana, pa ${concept("extend", "extend")} doda dete ako postoji.</li>
        <li>${concept("truncate", "truncate")} skrati niz na mestu, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 2. prozor ----------
  const windowed = {
    id: "prozor", tab: "2. Prozor", name: "Prozor po redu", file: "window", title: "Prozor od k klizi kroz uređene vrednosti", height: H,
    time: "O(n)", space: "O(h + k)",
    lead: "Obilazak levo, čvor, desno daje vrednosti po veličini. Čuva se poslednjih k. Nova vrednost izbaci najmanju dok je bliža od nje, a kad prvi put nije, prozor je na pravom mestu.",
    pro: "Jedan obilazak i jedno poređenje po vrednosti; najbolje kad je k blizu n", con: "Prođe sve što je manje od cilja, i kad se traži samo nekoliko vrednosti",
    why: [["Prednost", "Kad se vraća skoro celo stablo, manje posla od toga ni nema."], ["Mana", "Do cilja se dolazi od najmanje vrednosti, a ne od korena."]],
    frames({ root, target, k }) {
      const f = [], stack = [], win = [], past = [], all = order(root);
      let spot = root;
      const look = (o = []) => paint([past, "dim"], [stack, "compare"], [win, "seen"], ...o);
      const down = () => { while (spot) { stack.push(spot); spot = spot.left; } };
      const finish = (why, hl) => f.push({ win: [...win], done: true, answer: win.map((x) => x.val), look: paint([all, "dim"], [win, "found"]), note: `odgovor: ${win.map((x) => x.val).join(", ")}`, hl, say: `${why} Odgovor je <b>${join(win.map((x) => x.val))}</b>.` });
      down();
      f.push({ win: [], look: look(), note: `na steku: ${stack.map((x) => x.val).join(", ")}`, hl: ["spot = node.borrow().left.clone();", "stack.push(node);"], say: `Od korena levo dok može, a čvorovi sa puta čekaju na steku. Prva na redu je najmanja vrednost, ${stack.at(-1).val}.` });
      for (;;) {
        const x = stack.pop();
        if (!x) { finish("Stek je prazan, pa je obiđeno celo stablo.", ["let Some(node) = stack.pop() else { break };"]); return f; }
        if (win.length === k) {
          const first = win[0], [a, b] = [real(away(x, target)), real(away(first, target))];
          if (away(x, target) >= away(first, target)) {
            f.push({ win: [...win], look: look([[[x], "active"]]), note: `${x.val}: ${a}, a najmanja ${first.val}: ${b}`, hl: ["if away(val) >= away(window[0]) {"], say: `${x.val} je udaljena ${a}, a najmanja u prozoru, ${first.val}, udaljena je ${b}. Nova nije bliža. Sve posle nje su još veće, pa ni one neće biti.` });
            finish("Prozor se više ne pomera.", ["window.into()"]);
            return f;
          }
          past.push(win.shift());
          win.push(x);
          spot = x.right; down();
          f.push({ win: [...win], look: look([[[x], "active"]]), note: `izašla je ${first.val}, ušla ${x.val}`, hl: ["window.pop_front();", "window.push_back(val);"], say: `${x.val} je udaljena ${a}, a najmanja u prozoru, ${first.val}, udaljena je ${b}. Nova je bliža, pa zamenjuje najmanju. ${first.val} se više ne vraća.` });
          continue;
        }
        win.push(x);
        spot = x.right; down();
        f.push({ win: [...win], look: look([[[x], "active"]]), note: `u prozoru: ${win.length} od ${k}`, hl: ["window.push_back(val);"], say: `${x.val} ulazi bez poređenja, jer prozor ${win.length === k ? "do sada nije bio pun. Sada jeste" : "još nije pun"}.` });
      }
    },
    draw: (f, input) => scene(input, f, strip("a", 380, 356, `window, najviše ${input.k}; ispod je udaljenost od cilja`, f.win, (n) => ({ sub: real(away(n, input.target), 2), state: f.done ? "found" : f.look[n.id] }))),
    article: [
      ["Ideja", `
        <p>${concept("obilazak-stabla", "Obilazak po redu")} pretvara stablo u uređen niz, a odgovor je neprekidan deo dužine k. Traženje takvog dela je ${concept("klizni-prozor", "klizni prozor")} stalne dužine: jedna vrednost uđe, jedna izađe.</p>`],
      ["Zašto se poredi samo sa najmanjom", `
        <p>Kad je prozor pun, a stiže veća vrednost, iz njega može da izađe samo jedna. Odgovor je neprekidan deo, pa to mora da bude krajnja, a ona na desnom kraju je bliža novoj. Ostaje najmanja: ili je nova bliža od nje, i prozor se pomeri, ili nije.</p>`],
      ["Zašto sme da stane", `
        <p>Ako nova nije bliža od najmanje, onda je desno od cilja, jer bi inače, kao veća, bila bliža. Sve posle nje su još dalje desno, a najmanja u prozoru ostaje ista. Zato nijedna sledeća ne može da uđe.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju. Tačnije: silazak do najmanje, sve vrednosti pre prozora, prozor i još jedna. Kad je cilj ispod svih, to je O(h + k). Kad je iznad svih, obiđe se celo stablo.</p>
        <p><b>Memorija, O(h + k)</b>: stek i prozor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("VecDeque")} je ${concept("vecdeque", "red")} u kom su i dodavanje na kraj i skidanje sa početka O(1). Kod ${code("Vec")}-a bi ${code("remove(0)")} svaki put pomerao ceo prozor.</li>
        <li>${code("window.into()")} pretvara red u ${code("Vec")}. Memorija ostaje ista; samo se po potrebi članovi pomere da krenu od početka.</li>
        <li>${concept("let-else", "let else")} izlazi iz petlje kad je stek prazan.</li></ul>`],
    ],
  };

  // ---------- 3. dva steka ----------
  const stacks = {
    id: "dva-steka", tab: "3. Dva steka", name: "Dva steka", file: "two_stacks", title: "Od cilja na obe strane, uzimajući bližu", height: H, best: true, technique: ["Tree successor", "Tree traversal", "Two pointers"],
    time: "O(h + k)", space: "O(h)",
    lead: "Jedan silazak ka cilju podeli čvorove sa puta na manje i veće. Na vrhu svakog steka je sused cilja sa te strane. Zatim se k puta uzme bliži vrh, a njegov stek se pomeri na sledeću vrednost sa iste strane.",
    pro: "Poseti samo put do cilja i okolinu odgovora", con: "Više koda, i nešto sporije kad se vraća skoro celo stablo",
    why: [["Zašto ovo", "Najbolja složenost: za uravnoteženo stablo O(log n + k)."], ["Kada ne", "Kad je k blizu n, jer se tada ionako obilazi sve, a prozor to radi jednostavnije."]],
    frames({ root, target, k }) {
      const f = [], lower = [], upper = [], out = [], all = order(root), touched = new Set();
      let spot = root;
      const push = (stack, x) => { stack.push(x); touched.add(x.id); };
      const snap = (o, extra = []) => f.push({ lower: [...lower], upper: [...upper], out: [...out], look: paint([out, "seen"], [[...lower, ...upper], "compare"], ...extra), ...o });
      snap({ look: paint([[root], "active"]), note: "silazak ka cilju", hl: ["let mut spot = root;"], say: "Kreće se od korena, kao da se cilj traži u stablu. Dva steka su prazna: jedan za manje od cilja, drugi za veće." });
      while (spot) {
        const x = spot, low = x.val <= target;
        push(low ? lower : upper, x);
        spot = low ? x.right : x.left;
        snap({ note: `${x.val} ${low ? "≤" : ">"} ${real(target)}: ${low ? "manje, pa desno" : "veće, pa levo"}`, hl: ["if f64::from(val) <= target {"], say: `${x.val} ${x.val === target ? "je jednaka cilju, i ide među manje" : `je ${low ? "manja" : "veća"} od cilja`}. Dalje ${low ? "desno, ka većim" : "levo, ka manjim"}.${spot ? "" : " Tu nema čvora, pa je silazak gotov."}` }, [[[x], "active"]]);
      }
      for (let i = 0; i < k; i++) {
        const a = lower.at(-1), b = upper.at(-1), low = !b || (a && target - a.val <= b.val - target), stack = low ? lower : upper, x = stack.pop();
        out.push(x);
        const added = [];
        for (let y = low ? x.left : x.right; y; y = low ? y.right : y.left) { push(stack, y); added.push(y); }
        const why = a && b ? `Vrhovi su ${a.val}, udaljena ${real(away(a, target))}, i ${b.val}, udaljena ${real(away(b, target))}. ${away(a, target) === away(b, target) ? `Jednako su daleko, pa je svejedno; uzima se ${x.val}.` : `Bliža je ${x.val}.`}` : `${a ? "Većih" : "Manjih"} više nema, pa se uzima ${x.val}.`;
        const side = low ? "levo" : "desno", back = low ? "desno" : "levo";
        const next = added.length ? `Ima podstablo ${side}: na stek ${plural(added.length, "ide", "idu", "ide")} ${join(added.map((y) => y.val))}, i ${added.at(-1).val} je nov vrh.` : stack.length ? `Nema ništa ${side}, pa je sledeća sa te strane ${stack.at(-1).val}, koja već čeka.` : `Nema ništa ${side}, i ta strana je potrošena.`;
        snap({ note: `uzeto: ${out.length} od ${k}`, hl: [low ? "lower.pop()" : "upper.pop()"], say: `${why} ${next}${i === 0 && added.length > 1 ? ` Išlo se jednom ${side}, pa ${back} dok može.` : ""}` }, [[[x], "active"]]);
      }
      const rest = all.length - touched.size;
      f.push({ lower: [], upper: [], out: [...out], done: true, answer: out.map((x) => x.val), look: paint([all, "dim"], [out, "found"]), note: `odgovor: ${out.map((x) => x.val).join(", ")}`, hl: ["Vec::with_capacity(k as usize);"], say: `Uzeto je ${k}: <b>${join(out.map((x) => x.val))}</b>. ${rest ? `Nedodirnutih čvorova: ${rest} od ${all.length}. U velikom uravnoteženom stablu, uz malo k, to su skoro svi.` : "U ovako malom stablu su dodirnuti svi čvorovi."}` });
      return f;
    },
    draw(f, input) {
      const look = (n, i, list) => ({ state: i === list.length - 1 ? "compare" : "idle" });
      return scene(input, f, [...strip("lo", 130, 356, "lower, vrh je desno", f.lower, (n, i) => look(n, i, f.lower)), ...strip("up", 630, 356, "upper, vrh je desno", f.upper, (n, i) => look(n, i, f.upper)), label("ans", 380, 412, "answer", { anchor: "middle" }), mark.text("av", 380, 434, f.out.length ? f.out.map((x) => x.val).join(", ") : "prazno", { anchor: "middle", size: 16 })]);
    },
    article: [
      ["Ideja", `
        <p>U uređenom nizu bi se našlo mesto cilja, pa bi ${concept("dva-pokazivaca", "dva pokazivača")} krenula odatle, jedan ulevo, drugi udesno. U stablu nema susednih mesta. Ulogu pokazivača preuzima stek: vrh je tekuća vrednost, a ispod su čvorovi koji će tek doći na red.</p>`],
      ["Šta je na stekovima posle silaska", `
        <p>Od čvora manjeg od cilja se skreće desno, a od većeg levo. Zato je svaki sledeći manji na putu veći od prethodnog manjeg, i vrh steka ${code("lower")} je najveća vrednost koja nije iznad cilja. Isto tako je vrh steka ${code("upper")} najmanja koja jeste. To su baš dva suseda cilja, dobijena jednim silaskom.</p>`],
      ["Kako se stek pomera", `
        <p>Gornji stek radi isto što i iterator iz zadatka ${problem("0173", "bst_iterator", "Binary Search Tree Iterator", "stek")}: posle uzetog čvora je na redu najmanji iz njegovog desnog podstabla, a ako ga nema, prvi koji čeka na steku. To je ${concept("sledbenik-u-stablu", "sledbenik")}. Donji stek je isto u ogledalu: jednom levo, pa desno dok može.</p>`],
      ["Zašto je tačno", `
        <p>Svaka strana daje vrednosti redom po udaljenosti od cilja. Uzimanje bližeg vrha je zato ${concept("spajanje-sortiranih-nizova", "spajanje dva uređena niza")}, prekinuto posle k članova. Nijedan preostali nije bliži od uzetih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h + k).</b> Silazak je O(h). Pojedinačno pomeranje može da ode do dna, ali svaki čvor na stek stigne najviše jednom, a k uzastopnih koraka po redu ukupno dodirne O(h + k) čvorova. Za uravnoteženo stablo je to O(log n + k), kako traži dodatno pitanje.</p>
        <p><b>Memorija, O(h)</b> pored odgovora.</p>`],
      ["Zamke", `
        <ul><li><b>Jednaka cilju ide samo na jedan stek.</b> Kad bi se silazilo dvaput, jednom za manje ili jednake, a drugi put za veće ili jednake, ta vrednost bi ušla dvaput.</li>
        <li><b>Potrošena strana.</b> Kad je jedan stek prazan, ne sme da se čita njegov vrh, nego se uzima sa druge.</li>
        <li><b>Smerovi u ogledalu.</b> Ko prekopira granu za veće, mora da okrene <b>oba</b> smera.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Stekovi odmah dobijaju mesto za 16 čvorova (${concept("with-capacity", "with_capacity")}), više nego što uravnoteženo stablo od 10.000 čvorova ima nivoa. Bez toga bi se memorija povećavala nekoliko puta u toku silaska, a ceo poziv je kratak. Za dublje stablo stek i dalje sam raste.</li>
        <li>Potrošena strana ima udaljenost ${code("f64::INFINITY")}, pa poređenje samo izabere drugu, bez posebnog uslova.</li>
        <li>${code("borrow()")} iz ${concept("rc-i-refcell", "Rc i RefCell")} daje kratku pozajmicu, koja se završi u istom redu. Zato čvor odmah posle toga sme da se premesti na stek.</li>
        <li>${concept("let-else", "let else")} uz ${code("pop()")} prekida petlju ako su oba steka prazna. Po uslovima zadatka se to ne dešava, jer k nije veće od broja čvorova.</li></ul>`],
    ],
  };

  LC.start({
    number: 272, title: "Closest Binary Search Tree Value II", difficulty: "Teško", url: "https://leetcode.com/problems/closest-binary-search-tree-value-ii/", strict: true,
    meta: {
      date: "2026-12-22",
      card: "opseg-u-uredjenom",
      summary: "k vrednosti iz stabla pretrage koje su najbliže zadatom realnom broju.",
      topics: ["Binary search tree"],
      techniques: ["Binary search", "Sliding window", "Sorting", "Tree successor", "Tree traversal", "Two pointers"],
      structures: ["Binary search tree", "Stack", "VecDeque"],
      rust: ["borrow and borrow_mut", "clone", "extend", "f64", "let else", "push and pop", "Rc and RefCell", "sort_by", "truncate", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "t", label: "stablo pretrage, po nivoima", size: 38 }, { id: "target", label: "cilj", size: 9 }, { id: "k", label: "k", size: 2 }],
      presets: [
        { label: "Sa obe strane cilja", values: { t: "50, 20, 80, 10, 30, 60, 90, null, null, null, 40", target: "46", k: "4" } },
        { label: "LeetCode 1", values: { t: "4, 2, 5, 1, 3", target: "3.714286", k: "2" } },
        { label: "LeetCode 2", values: { t: "1", target: "0", k: "1" } },
        { label: "Dve jednako daleke, obe ulaze", values: { t: "50, 20, 80, 10, 30, 60, 90, null, null, null, 40", target: "45", k: "2" } },
        { label: "Cilj ispod svih", values: { t: "50, 20, 80, 10, 30, 60, 90", target: "-7.5", k: "3" } },
        { label: "Cilj iznad svih", values: { t: "50, 20, 80, 10, 30, 60, 90", target: "200", k: "3" } },
        { label: "Celo stablo", values: { t: "50, 20, 80, 10, 30", target: "33", k: "5" } },
        { label: "Lanac udesno", values: { t: "10, null, 20, null, 30, null, 40", target: "26", k: "2" } },
      ],
      parse(v) {
        let root;
        try { root = tree.parse(v.t); } catch (e) { throw new Error(`stablo: ${LC.esc(e.message)}.`); }
        const all = order(root).map((x) => x.val);
        if (!all.length) throw new Error("stablo: treba bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((x) => x < 0 || x > 999)) throw new Error("stablo: za prikaz su vrednosti od 0 do 999.");
        const bad = all.findIndex((x, i) => i && all[i - 1] >= x);
        if (bad > 0) throw new Error(`stablo: nije stablo pretrage, jer obilazak po redu daje ${all[bad - 1]} pre ${all[bad]}.`);
        const text = v.target.trim().replace(",", "."), target = Number(text), k = Number(v.k);
        if (!/^-?\d+(\.\d{1,6})?$/.test(text) || Math.abs(target) > 999) throw new Error("cilj: broj od -999 do 999, sa najviše šest decimala.");
        if (!/^\s*\d+\s*$/.test(v.k) || k < 1 || k > all.length) throw new Error(`k: ceo broj od 1 do ${all.length}, koliko ima čvorova.`);
        const far = all.map((x) => Math.abs(Math.round(x * 1e6 - target * 1e6))).sort((x, y) => x - y);
        if (far[k - 1] === far[k]) throw new Error(`k: ${k}. i ${k + 1}. najbliža su jednako daleko, a zadatak garantuje da je odgovor jedinstven.`);
        return { root, target, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_NODES), wide = rnd() < 0.5 ? 14 : 1000, set = new Set();
        while (set.size < n) set.add(Math.floor(rnd() * wide));
        const v = [...set].sort((a, b) => a - b);
        const grow = (from, m, room) => {
          if (!m) return null;
          const half = 2 ** (room - 1) - 1, lo = Math.max(0, m - 1 - half), hi = Math.min(m - 1, half), at = lo + Math.floor(rnd() * (hi - lo + 1));
          return { val: v[from + at], left: grow(from, at, room - 1), right: grow(from + at + 1, m - 1 - at, room - 1) };
        };
        // Cilj na četvrtinama, i van opsega; k se bira među onima za koje je odgovor jedinstven.
        const target = Math.max(-999, Math.min(999, Math.round((rnd() * 1.4 - 0.2) * wide * 4) / 4));
        const far = v.map((x) => Math.abs(x - target)).sort((x, y) => x - y), ks = v.map((_, i) => i + 1).filter((k) => far[k - 1] !== far[k]);
        return { root: tree.parse(tree.format(grow(0, n, MAX_LEVELS))), target, k: ks[Math.floor(rnd() * ks.length)] };
      },
      /** U milionitim delovima: k različitih iz stabla, i svaka izostavljena je dalje od svake vraćene. */
      valid({ root, target, k }, ans) {
        const goal = Math.round(target * 1e6), far = (x) => Math.abs(x * 1e6 - goal), all = order(root).map((x) => x.val), worst = Math.max(...ans.map(far));
        return ans.length === k && new Set(ans).size === k && ans.every((x) => all.includes(x)) && all.every((x) => ans.includes(x) || far(x) > worst);
      },
    },
    scenes: [task, sortAll, windowed, stacks],
    compare: {
      nLabel: "broj čvorova",
      layouts: [["few", "k = 5"], ["low", "k = 5, cilj ispod svih"], ["half", "k = n / 2"], ["all", "k = n"], ["chain", "lanac udesno, k = 5"]],
      race: [10, 100, 1000, 10000],
      benchNote: "Vreme je za jedan poziv. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, nad mnogo različitih ciljeva. Stablo je uravnoteženo, osim lanca, a čvorovi su u memoriji razbacani. Oslobađanje stabla se ne meri.",
      verdictTitle: "Izabrano: dva steka",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(a / b < 20 ? Math.round((a / b) * 10) / 10 : Math.round(a / b));
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { sort_all: "uređivanje", window: "prozor" }, kinds = { few: "k = 5", low: "cilj ispod svih", half: "k = n / 2", all: "k = n", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((s) => b[s] < b.two_stacks * 0.97).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[s])} prema ${t(b.two_stacks)}`)));
        const N = 10000, a = at("few", N), h = at("half", N), w = at("all", N), c = at("chain", N), l = at("low", N);
        return `<p>Jedino je sa O(h + k). U uravnoteženom stablu od 10.000 čvorova za k = 5 treba mu ${t(a.two_stacks)}, prozoru ${t(a.window)}, a uređivanju ${t(a.sort_all)}.</p>
        <ul><li><b>U odnosu na prozor:</b> za k = 5 je ${x(a.window, a.two_stacks)} puta brže, jer ne prolazi kroz sve manje vrednosti. Kad je cilj ispod svih, obilazak po redu već kreće od odgovora. Tada su vremena ${t(l.window)} za prozor i ${t(l.two_stacks)} za dva steka, koja imaju i drugi stek i poređenja.</li>
        <li><b>Što je k veće, prednost je manja:</b> za k = n / 2 je odnos ${t(h.window)} prema ${t(h.two_stacks)}, a za k = n ${t(w.window)} prema ${t(w.two_stacks)}. Tada oba obiđu celo stablo, a dva steka uz to pri svakom koraku porede vrhove.</li>
        <li><b>Lanac:</b> silazak je tu O(n), pa su vremena ${t(c.two_stacks)} i ${t(c.window)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom rasporedu i veličini"}.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje koristi", `
          <table><thead><tr><th>rešenje</th><th>šta zna o vrednostima</th><th>koje čvorove poseti</th></tr></thead><tbody>
          <tr><td>uređivanje</td><td>ništa</td><td>sve</td></tr>
          <tr><td>prozor</td><td>dolaze po veličini</td><td>sve do desnog kraja odgovora i još jedan</td></tr>
          <tr><td>dva steka</td><td>dolaze po udaljenosti, sa svake strane</td><td>put do cilja i okolinu odgovora</td></tr></tbody></table>`],
        ["U stvarnom programu", `
          <p>„Pet ponuda najbližih zadatoj ceni“ ili „deset zapisa oko ovog trenutka“ se retko traži u sopstvenom stablu. Oblik je isti:</p>
          <ul><li>U uređenom nizu mesto cilja daje ${concept("partition-point", "partition_point")}, a odatle dva pokazivača idu na dve strane.</li>
          <li>U ${code("BTreeMap")}-u to su dva iteratora: ${code("range(..=t).rev()")} i ${code("range(t..)")}, uz pažljivo izostavljanje cilja iz drugog.</li>
          <li>U bazi su to dva upita sa ${code("LIMIT k")}, jedan naniže i jedan naviše od cilja, oba preko indeksa. Od njihovih 2k redova se zadrži k najbližih.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gomila od k najbližih</b>, uz obilazak celog stabla: O(n log k). Ne koristi red u stablu, pa gubi od prozora, a od uređivanja je bolja samo za malo k.</li>
          <li><b>Izbor k-tog elementa</b> umesto uređivanja: O(n), ali i dalje čita sve.</li>
          <li><b>Obilazak u niz, pa polovljenje.</b> Početak prozora može da se nađe u O(log n), ali je pravljenje niza već O(n). Ima smisla kad se nad istim stablom postavlja mnogo pitanja.</li>
          <li><b>Dva obilaska, unapred i unazad</b>, prekinuta na cilju: napune dva steka <b>svim</b> manjim i svim većim vrednostima. Isto spajanje na kraju, ali O(n) vremena i memorije.</li></ul>`],
      ],
    },
  });
})();
