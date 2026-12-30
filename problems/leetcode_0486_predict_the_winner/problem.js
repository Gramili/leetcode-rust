// Predict the Winner: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const signed = (v) => String(v).replace("-", "−");
  const minus = (a, b) => `${a} − ${b < 0 ? `(${signed(b)})` : b} = ${signed(a - b)}`;
  const MAX_N = 7, DETAIL = 14;

  // ---------- račun ----------
  /** lead[l][r]: najbolja razlika za onoga ko je na potezu nad delom l..=r. */
  function table(nums) {
    const n = nums.length, lead = nums.map(() => Array(n).fill(0));
    for (let l = n - 1; l >= 0; l--) { lead[l][l] = nums[l]; for (let r = l + 1; r < n; r++) lead[l][r] = Math.max(nums[l] - lead[l + 1][r], nums[r] - lead[l][r - 1]); }
    return lead;
  }
  /** Ko je uzeo koje polje kad oba igraju najbolje; prvi potez može da bude zadat. */
  function play(nums, start) {
    const lead = table(nums), owner = Array(nums.length).fill(0);
    let l = 0, r = nums.length - 1;
    for (let turn = 0; l <= r; turn++) {
      const left = turn === 0 && start ? start === "left" : l === r || nums[l] - lead[l + 1][r] >= nums[r] - lead[l][r - 1];
      owner[left ? l++ : r--] = 1 + (turn % 2);
    }
    return owner;
  }
  const points = (nums, owner, who) => sum(nums.filter((_, i) => owner[i] === who));
  const part = (nums, l, r) => `[${nums.slice(l, r + 1).join(", ")}]`;
  const every = (nums, rest) => nums.filter((_, i) => i % 2 === rest);
  const spots = (n, rest) => range(0, n).filter((i) => i % 2 === rest).join(", ");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const X = (i, n, step = 78) => W / 2 - (n * step - 10) / 2 + i * step;
  const row = (key, y, values, look, o = {}) => values.map((v, i) => mark.cell(key + i, X(i, values.length), y, 68, 50, v, { size: 21, state: look(i), ...o }));
  const places = (y, n) => range(0, n).map((i) => label("i" + i, X(i, n) + 34, y, i, { anchor: "middle", size: 13 }));
  const lines = (x, y, list) => list.map((t, i) => (i ? label("pl" + i, x, y + 2 + i * 28, t, { size: 15 }) : mark.text("pl0", x, y, t, { cls: "strong", size: 17 })));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Veći kraj nije uvek dobar potez", height: 290,
    lead: "Dvoje naizmenično uzimaju po jedan broj, uvek sa <b>levog ili desnog kraja</b> reda. Prvi pobeđuje ako na kraju ima <b>bar koliko</b> i drugi. Oba igraju najbolje što mogu.",
    frames({ nums }) {
      const n = nums.length, lead = table(nums), f = [], best = lead[0][n - 1];
      f.push({ title: "prvi bira levi ili desni kraj", say: n === 1 ? `U redu je samo ${nums[0]}. Prvi ga uzima, a drugom ne ostaje ništa.` : `U redu ${plural(n, "je", "su", "je")} ${n} ${plural(n, "broj", "broja", "brojeva")}. Prvi sme da uzme ${nums[0]} ili ${nums[n - 1]}. Sve između je zasad nedostupno, ali svaki potez <b>otkriva protivniku</b> novi kraj.` });
      if (n > 1) {
        const [bigger, other] = nums[0] > nums[n - 1] ? ["left", "right"] : ["right", "left"], taken = (s) => nums[s === "left" ? 0 : n - 1];
        const value = (s) => (s === "left" ? nums[0] - lead[1][n - 1] : nums[n - 1] - lead[0][n - 2]);
        for (const [k, s] of [bigger, other].entries()) {
          const owner = play(nums, s), a = points(nums, owner, 1), b = points(nums, owner, 2);
          f.push({ title: `prvi počinje ${s === "left" ? "levim" : "desnim"} krajem: ${taken(s)}`, owner, say: `${k ? "Drugi mogući početak" : taken(s) === taken(other) ? "Prvi mogući početak" : "Prvo se nameće veći kraj"}: ${taken(s)}. Kad posle toga oba igraju najbolje, prvi ima ${a}, a drugi ${b}. ${value(s) > 0 ? "Prvi je ispred." : value(s) === 0 ? "Izjednačeno je, a to se računa kao pobeda prvog." : k === 0 && value(other) >= 0 ? "Prvi je izgubio, iako je uzeo veći broj: iza njega je protivniku ostavio bolji ostatak." : "Prvi je izgubio."}` });
        }
        if (n % 2 === 0) f.push({ title: "dve boje: svako drugo mesto", colors: true, say: `Broj polja je paran, i tu prvi <b>nikad ne gubi</b>. Mesta ${spots(n, 0)} zajedno vrede ${sum(every(nums, 0))}, a mesta ${spots(n, 1)} vrede ${sum(every(nums, 1))}. Prvi može da pokupi sva mesta jedne boje, koje god hoće. Zašto, pokazuje treće rešenje.` });
        else if (n > 1) f.push({ title: "posle prvog poteza ostaje paran broj polja", rest: true, say: `Broj polja je neparan. Posle prvog poteza ih ostaje ${n - 1}, dakle paran broj, a na potezu je <b>drugi</b>. Na parnom broju polja onaj ko je na potezu bar izjednači. Zato prvi pobeđuje samo ako je broj koji je uzeo dovoljno velik da to nadoknadi.` });
      }
      f.push({ title: `odgovor: ${best >= 0}`, done: true, owner: play(nums), answer: best >= 0, say: `Odgovor je <b>${best >= 0}</b>. Najbolja razlika koju prvi može da iznudi je ${signed(best)}.${best === 0 ? " Nula je izjednačeno, i to je pobeda prvog." : ""}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [center("t", 40, f.title), ...row("c", 80, nums, (i) => (f.owner ? (f.owner[i] === 1 ? "found" : "compare") : f.colors ? (i % 2 ? "compare" : "active") : f.rest ? (i === 0 || i === n - 1 ? "active" : "idle") : i === 0 || i === n - 1 ? "active" : "idle")), ...places(154, n)];
      if (f.owner) range(0, n).forEach((i) => m.push(label("o" + i, X(i, n) + 34, 178, f.owner[i] === 1 ? "prvi" : "drugi", { anchor: "middle" })));
      if (f.owner) m.push(center("s", 226, `prvi: ${points(nums, f.owner, 1)}   drugi: ${points(nums, f.owner, 2)}`));
      if (f.colors) m.push(center("s", 226, `mesta ${spots(n, 0)}: ${sum(every(nums, 0))}   mesta ${spots(n, 1)}: ${sum(every(nums, 1))}`));
      if (f.rest) m.push(center("s", 226, `ostaje ${n - 1}, i na potezu je drugi`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 5, 2]")} odgovor je ${code("false")}: koji god kraj prvi uzme, drugi uzima 5. Za ${code("[1, 5, 233, 7]")} je ${code("true")}: prvi uzme 1, i šta god drugi uradio, 233 dolazi na kraj reda baš kad je prvi na potezu.</p>
        <p>Ne predviđa se jedna partija, nego se pita može li prvi <b>sigurno</b> da ima bar koliko i drugi. To je pitanje iz ${concept("teorija-igara", "teorije igara")}.</p>`],
      ["Izjednačeno je pobeda prvog", `
        <p>Kad oba igrača imaju isto, odgovor je ${code("true")}. Zato se na kraju poredi sa ${code(">= 0")}, a ne sa ${code("> 0")}. Red ${code("[1, 2, 1]")} to proverava: prvi ima 1 + 1, a drugi 2.</p>`],
      ["Zamka: uzmi veći kraj", `
        <p>U početnom primeru, ${code("[3, 1, 4, 8, 5]")}, veći kraj je 5. Ali posle njega je na kraju 8, i drugi ga odmah uzima. Prvi tako završi sa 10 prema 11. Kad počne manjim brojem, 3, ostaje 1, 4, 8, 5. Ako drugi uzme 5, osmicu otkriva prvom, a ni sa 1 ne prolazi bolje. Prvi ima 12 prema 9.</p>
        <p>Pohlepno pravilo gleda šta se dobija, a ne i šta se otkriva. Zato potez mora da se oceni zajedno sa najboljim odgovorom protivnika.</p>`],
      ["Jedan broj umesto dva", `
        <p>Nije potrebno pamtiti poene oba igrača. Dovoljna je <b>razlika</b>: poeni onoga ko je na potezu manje poeni protivnika, od ovog trenutka do kraja. Kad uzmem broj x, protivnik igra istu igru nad ostatkom, i njegova najbolja razlika je za mene gubitak:</p>
        <pre>razlika(red) = veće od:
    levi  − razlika(red bez levog)
    desni − razlika(red bez desnog)</pre>
        <p>Ista formula važi za oba igrača, pa ne mora da se zna ko je na potezu. To je ${concept("minimaks", "minimax")} zapisan bez posebnog koraka za najmanje.</p>`],
      ["Granice iz zadatka", `
        <p>Brojeva je od 1 do 20, a svaki je od 0 do 10.000.000. Zbir je najviše 200.000.000, pa ${code("i32")} ne može da se prelije. Negativnih brojeva nema, ali rešenja se na to ne oslanjaju.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  /** Pozivi redom kojim se završavaju. */
  function trace(nums) {
    const lead = table(nums), events = [];
    const go = (path) => { const [l, r] = path.at(-1); if (l < r) { go([...path, [l + 1, r]]); go([...path, [l, r - 1]]); } events.push({ path, value: lead[l][r] }); };
    go([[0, nums.length - 1]]);
    return events;
  }
  const naive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursion", technique: ["Minimax", "Recursion"], title: "Uzmi kraj, oduzmi protivnikov najbolji rezultat", height: 370,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Za svaki od dva kraja: uzmi broj, pa od njega oduzmi najbolju razliku koju protivnik postiže na ostatku. Veći od dva rezultata je odgovor za taj red.",
    pro: "Pravilo igre u nekoliko redova, bez ijedne tabele; za tri polja je i najbrža", con: "Svako novo polje udvostruči posao",
    why: [["Prednost", "Odmah se vidi da je tačna, pa služi kao mera za ostala rešenja."], ["Mana", "Isti deo reda rešava iznova za svaki redosled poteza koji do njega vodi."]],
    frames({ nums }) {
      const n = nums.length, lead = table(nums), events = trace(nums), f = [], seen = new Set(), ONE = "[only] => *only,", MORE = "take_left.max(take_right)";
      let told = false, repeats = 0;
      f.push({ path: [[0, n - 1]], count: 0, hl: ["lead(&nums) >= 0"], say: `Prvi poziv je za ceo red, ${part(nums, 0, n - 1)}. Funkcija vraća najbolju razliku za <b>onoga ko je na potezu</b>, pa ista služi za oba igrača.` });
      events.forEach((e, i) => {
        const [l, r] = e.path.at(-1), key = `${l},${r}`, again = seen.has(key), depth = e.path.length - 1;
        if (again) repeats++;
        seen.add(key);
        if (i >= DETAIL && depth > 1) return;
        const jump = i >= DETAIL && events[i - 1].path.length > 2 ? "Pozivi između su preskočeni. " : "";
        let say = l === r ? `${jump}Ostao je samo ${nums[l]}. Uzima ga onaj ko je na potezu, pa je razlika ${nums[l]}.` : `${jump}${part(nums, l, r)}: levi kraj daje ${minus(nums[l], lead[l + 1][r])}, a desni ${minus(nums[r], lead[l][r - 1])}. Uzima se veće, ${signed(e.value)}.`;
        if (again && !told) { told = true; say += " Ovaj deo je već bio rešen, samo se do njega stiglo drugim potezima."; }
        if (depth) f.push({ path: e.path, value: e.value, count: i + 1, hl: [l === r ? ONE : MORE], say });
        else f.push({ path: e.path, value: e.value, count: i + 1, done: true, answer: e.value >= 0, hl: ["lead(&nums) >= 0"], say: `${say} To je ceo red, pa je odgovor <b>${e.value >= 0}</b>.${repeats ? ` Poziva je bilo ${i + 1}, a različitih delova ${seen.size}.` : ""}` });
      });
      return f;
    },
    draw(f, { nums }) {
      const m = [label("h", 20, 28, "na potezu"), label("hr", 620, 28, "razlika", { anchor: "middle" }), label("c", 20, 358, `završeno poziva: ${f.count}`)];
      f.path.forEach(([l, r], d) => {
        const y = 40 + d * 42, last = d === f.path.length - 1;
        m.push(label("p" + d, 20, y + 23, d % 2 ? "drugi" : "prvi"), ...nums.map((v, i) => mark.cell(`s${d}_${i}`, 110 + i * 62, y, 56, 34, v, { size: 17, state: i < l || i > r ? "ghost" : last ? (f.value != null ? "found" : "active") : "idle" })));
        m.push(mark.text("v" + d, 620, y + 24, last && f.value != null ? signed(f.value) : "?", { size: 18, anchor: "middle", state: last && f.value != null ? "found" : "dim" }));
      });
      return m;
    },
    article: [
      ["Ideja", `
        <p>Red posle poteza je opet red, samo za jedan broj kraći, i na njemu protivnik rešava isti problem. Zato je ${concept("rekurzija", "rekurzija")} prirodan oblik: funkcija poziva samu sebe za red bez levog i za red bez desnog broja.</p>`],
      ["Zašto se protivnikov rezultat oduzima", `
        <p>Neka protivnik na ostatku može da bude ispred za 4. Ako sam upravo uzeo 5, ispred sam za 5 − 4 = 1. Ako je njegova najbolja razlika negativna, recimo −1, oduzimanje je pretvara u moj dobitak: 3 − (−1) = 4. Oduzimanje tako u jednom potezu menja ugao gledanja.</p>`],
      ["Zašto je tačno", `
        <p>Za red od jednog broja izbora nema. Za duži red postoje tačno dva poteza, i oba su isprobana. Protivnikova razlika na kraćem redu je po pretpostavci ispravna, pa je veći od dva rezultata zaista najbolje što može da se iznudi. To je indukcija po dužini reda.</p>`],
      ["Koliko poziva", `
        <p>Red od n brojeva poziva dva reda od n − 1, pa je ukupno <b>2ⁿ − 1</b> poziva. Za pet brojeva je to 31, a za dvadeset 1.048.575. Različitih delova reda je samo n · (n + 1) / 2, dakle 15 i 210. Sve ostalo je ponavljanje.</p>`],
      ["Kako se isti deo ponovi", `
        <p>Deo bez prvog i bez poslednjeg broja nastaje na dva načina: levi pa desni, ili desni pa levi. Što je deo dublje u redu, redosleda je više. Zato pamćenje ovde vredi mnogo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("sabloni-isecaka", "Šabloni isečaka")} razlikuju tri slučaja: ${code("[]")}, ${code("[only]")} i ${code("[first, .., last]")}. Treći traži bar dva elementa, pa prvi i poslednji nikad nisu isti broj.</li>
        <li>Prazan red ne može da nastane, ali ga prevodilac traži: ${concept("match", "match")} mora da pokrije sve mogućnosti.</li>
        <li>${code("&row[1..]")} je ${concept("isecak", "isečak")}, dakle pogled na iste podatke. Ništa se ne kopira.</li>
        <li>${code("first - lead(...)")} oduzima broj od reference. Za ${code("&i32")} je to podržano, pa zvezdica nije potrebna.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const interval = {
    id: "tabela", tab: "2. Tabela po delovima", name: "Tabela po delovima", file: "interval_table", technique: ["Interval DP", "Minimax"], title: "Svaki deo reda jednom", height: 440,
    time: "O(n²)", space: "O(n²)",
    lead: "Polje (l, r) čuva najbolju razliku za deo reda od l do r. Zavisi samo od dela bez levog i dela bez desnog broja, a oni su kraći i već upisani.",
    pro: "Ostaje cela tabela, pa se iz nje može pročitati i koji potez treba odigrati", con: "Čuva n² brojeva, a treba joj samo poslednji red",
    why: [["Prednost", "Od milion poziva za dvadeset brojeva ostaje 210 polja."], ["Mana", "Pravi poseban vektor za svaki red tabele, a polovina polja se nikad ne koristi."]],
    frames({ nums }) {
      const n = nums.length, lead = table(nums), f = [], done = [], WRITE = "lead[l][r] = take_left.max(take_right);";
      f.push({ done: [], hl: ["let mut lead = vec![vec![0; n]; n];"], say: `Red u tabeli je početak dela, a kolona njegov kraj. Popunjava se od poslednjeg početka, jer deo koji počinje na l čita deo koji počinje na l + 1.` });
      let told = 0;
      for (let l = n - 1; l >= 0; l--) for (let r = l; r < n; r++) {
        done.push([l, r]);
        if (l === r) { f.push({ done: [...done], l, r, hl: ["lead[l][l] = nums[l];"], say: l === n - 1 ? `Deo od jednog broja: ${nums[l]} dobija onaj ko je na potezu.` : `Početak ${l}: deo od jednog broja vredi ${nums[l]}.` }); continue; }
        const a = lead[l + 1][r], b = lead[l][r - 1];
        f.push({ done: [...done], l, r, hl: [WRITE], say: told++ ? `Deo ${part(nums, l, r)}: ${minus(nums[l], a)} levo, ${minus(nums[r], b)} desno. Upisuje se ${signed(lead[l][r])}.` : `Deo ${part(nums, l, r)}. Levi kraj: ${minus(nums[l], a)}, gde je ${a} iz polja ispod. Desni kraj: ${minus(nums[r], b)}, gde je ${b} iz polja levo. Upisuje se veće, ${signed(lead[l][r])}.` });
      }
      const v = lead[0][n - 1];
      f.push({ done, fin: true, answer: v >= 0, hl: ["lead[0][n - 1] >= 0"], say: `Gore desno je ceo red, i razlika je ${signed(v)}. ${v >= 0 ? "Nije negativna" : "Negativna je"}, pa je odgovor <b>${v >= 0}</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, lead = table(nums), { l, r } = f, has = (a, b) => f.done.some(([x, y]) => x === a && y === b), CX = (c) => 80 + c * 62, CY = (a) => 78 + a * 50, m = [label("gh", 80, 24, "broj na kraju dela")];
      range(0, n).forEach((c) => m.push(label("gc" + c, CX(c) + 28, 56, nums[c], { anchor: "middle", size: 15 })));
      range(0, n).forEach((a) => {
        m.push(label("gr" + a, 64, CY(a) + 27, nums[a], { anchor: "end", size: 15 }));
        range(a, n).forEach((c) => m.push(mark.cell(`g${a}_${c}`, CX(c), CY(a), 56, 42, has(a, c) ? signed(lead[a][c]) : "", { size: 17, state: f.fin && a === 0 && c === n - 1 ? "found" : a === l && c === r ? "active" : l != null && l !== r && ((a === l + 1 && c === r) || (a === l && c === r - 1)) ? "compare" : has(a, c) ? "seen" : "ghost" })));
      });
      const panel = l == null ? [f.fin ? `razlika: ${signed(lead[0][n - 1])}` : "tabela je prazna"] : l === r ? [part(nums, l, r), "jedan broj"] : [part(nums, l, r), `levi: ${minus(nums[l], lead[l + 1][r])}`, `desni: ${minus(nums[r], lead[l][r - 1])}`, `upisuje se: ${signed(lead[l][r])}`];
      return [...m, ...(l == null ? lines(530, 200, panel) : [mark.text("pt", 530, 196, `deo ${l}–${r}`, { cls: "strong", size: 17 }), ...panel.slice(1).map((t, i) => label("pl" + i, 530, 226 + i * 28, t, { size: 15 }))])];
    },
    article: [
      ["Ideja", `
        <p>Stanje igre je deo reda koji je ostao, a on je određen sa dva broja: gde počinje i gde se završava. Ko je na potezu ne mora da se pamti, jer oba igrača imaju iste poteze. Tako nastaje ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}.</p>`],
      ["Zašto je tačno", `
        <p>Formula je ista kao u rekurziji. Jedina razlika je što su dva kraća dela već u tabeli kad zatrebaju. Deo se nikad ne poziva na sebe, jer je svaki sledeći za jedan broj kraći.</p>`],
      ["Redosled popunjavanja", `
        <p>Polje (l, r) čita polje <b>ispod</b> sebe, (l + 1, r), i polje <b>levo</b>, (l, r − 1). Zato početak ide unazad, a kraj unapred. Ako bi i početak išao unapred, polje ispod bi još bilo nula, a rezultat pogrešan i bez ikakve greške u radu.</p>`],
      ["Šta tabela kaže pored odgovora", `
        <p>Iz nje se čita i <b>koji potez odigrati</b>: na delu (l, r) uporedi ${code("nums[l] - lead[l + 1][r]")} i ${code("nums[r] - lead[l][r - 1]")}, i uzmi veći. Uz zbir svih brojeva se dobijaju i tačni poeni: prvi ima (zbir + razlika) / 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: polja ima n · (n + 1) / 2, a svako traži dva oduzimanja i jedno poređenje. Za n = 20 je to 210 polja. <b>Memorija, O(n²)</b>: vektor od n vektora, svaki sa svojim zauzimanjem na heap-u.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![vec![0; n]; n]")} pravi n odvojenih redova. Svaki je zasebno zauzimanje na heap-u.</li>
        <li>${code("(0..n).rev()")} daje početke unazad; vidi ${concept("rev", "rev")}.</li>
        <li>${code("nums")} po uslovu zadatka nije prazan, pa ${code("n - 1")} ne može da ode ispod nule.</li></ul>`],
    ],
  };

  // ---------- 3. jedan red ----------
  const single = {
    id: "jedan_red", tab: "3. Jedan red", name: "Jedan red i parnost", file: "single_row", best: true, technique: ["Interval DP", "Minimax", "Parity", "Rolling array"], title: "Paran broj bez računa, neparan u jednom redu", height: 350,
    time: "O(n²)", space: "O(n)",
    lead: "Paran broj polja je uvek <b>true</b>, i to se dokazuje bojenjem. Za neparan se računa ista tabela, ali se čuva samo jedan njen red i prepisuje na mestu.",
    pro: "Jedno zauzimanje memorije umesto po jednog za svaki red, a pola dozvoljenih dužina ne traži nikakav račun", con: "Kad se račun završi, potezi više ne mogu da se pročitaju, jer su raniji redovi prepisani",
    why: [["Zašto je izabrano", "Ista najbolja složenost vremena, manje memorije, i kraće vreme od tabele na svakoj merenoj veličini."], ["Ključ", "Polje čita samo svoju staru vrednost i upravo prepisanog levog suseda."]],
    frames({ nums }) {
      const n = nums.length, f = [], EVEN = "if n & 1 == 0 {", YES = "return true;";
      if (n % 2 === 0) {
        const s = [sum(every(nums, 0)), sum(every(nums, 1))], pick = s[0] >= s[1] ? 0 : 1, first = pick ? n - 1 : 0;
        f.push({ even: 1, hl: [EVEN], say: `Polja ima ${n}, dakle paran broj. Oboji ih naizmenično: mesta ${spots(n, 0)} jednom bojom, a ${spots(n, 1)} drugom. Na krajevima su tada <b>različite</b> boje, pa prvi bira koju će da uzme.` });
        f.push({ even: 2, first, hl: [EVEN], say: `Boje vrede ${s[0]} i ${s[1]}. Prvi hoće ${s[0] === s[1] ? "bilo koju, recimo onu sa mestom 0" : "skuplju"}, pa uzima ${pick ? "desni" : "levi"} kraj, ${nums[first]}. ${n > 2 ? "Sada su na <b>oba</b> kraja mesta one druge boje. Koji god da drugi uzme, iza njega se pojavi mesto prve boje." : "Drugom ostaje jedan broj, druge boje."}` });
        f.push({ even: 3, pick, answer: true, hl: [YES], say: `Tako prvi pokupi sva mesta svoje boje: ${s[pick]} prema ${s[1 - pick]}. To je bar izjednačeno, pa je odgovor <b>true</b>. Brojevi su prikazani zbog dokaza, a program ih ovde i ne pogleda.` });
        return f;
      }
      const lead = [...nums];
      f.push({ lead: [...lead], l: n - 1, hl: ["let mut lead = nums.clone();"], say: `Polja ima ${n}, dakle neparan broj, i ishod mora da se izračuna. Red ${code("lead")} počinje kao kopija brojeva: deo od jednog broja vredi baš toliko.` });
      let told = 0;
      for (let l = n - 2; l >= 0; l--) for (let r = l + 1; r < n; r++) {
        const old = lead[r], near = lead[r - 1], a = nums[l] - old, b = nums[r] - near;
        lead[r] = Math.max(a, b);
        f.push({ lead: [...lead], l, r, old, near, hl: a >= b ? ["let take_left = nums[l] - lead[r];", "lead[r] = take_left.max(take_right);"] : ["let take_right = nums[r] - lead[r - 1];", "lead[r] = take_left.max(take_right);"],
          say: told++ ? `${r === l + 1 ? `Početak se pomera na ${l}. ` : ""}Deo ${part(nums, l, r)}: levi kraj daje ${minus(nums[l], old)}, desni ${minus(nums[r], near)}. Na mesto ${r} ide ${signed(lead[r])}.` : `Deo ${part(nums, l, r)}. Na mestu ${r} je bila razlika za deo <b>bez levog</b> broja, ${signed(old)}, pa levi kraj daje ${minus(nums[l], old)}. Mesto ${r - 1} već važi za deo <b>bez desnog</b>, pa desni daje ${minus(nums[r], near)}. Veće, ${signed(lead[r])}, se upisuje preko starog.` });
      }
      const v = lead[n - 1];
      f.push({ lead: [...lead], l: 0, fin: true, answer: v >= 0, hl: ["lead[n - 1] >= 0"], say: `Poslednje mesto sada važi za ceo red: razlika je ${signed(v)}. Odgovor je <b>${v >= 0}</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      if (f.even) {
        const color = (i) => (i % 2 ? "compare" : "active"), s = [0, 1].map((k) => sum(every(nums, k)));
        return [center("t", 40, ["", "krajevi su različite boje", "sada su oba kraja iste boje", `${s[f.pick]} prema ${s[1 - f.pick]}`][f.even]), ...row("c", 80, nums, (i) => (f.even === 2 && i === f.first ? "found" : f.even === 3 ? (i % 2 === f.pick ? "found" : "dim") : color(i))), ...places(154, n),
          center("s", 226, `mesta ${spots(n, 0)}: ${s[0]}   mesta ${spots(n, 1)}: ${s[1]}`, 17)];
      }
      const { l, r } = f, m = [label("a", W / 2, 26, "nums", { anchor: "middle" }), ...row("c", 38, nums, (i) => (r != null && (i === l || i === r) ? "active" : i < l ? "dim" : "idle")), ...places(110, n), label("b", W / 2, 148, "lead", { anchor: "middle" })];
      m.push(...f.lead.map((v, i) => mark.cell("d" + i, X(i, n), 160, 68, 50, signed(v), { size: 21, state: f.fin && i === n - 1 ? "found" : i === r ? "active" : r != null && i === r - 1 ? "compare" : i < l ? "dim" : "seen" })));
      if (r != null) m.push(label("e1", W / 2, 252, `levi: ${minus(nums[l], f.old)}, a ${signed(f.old)} je bilo na mestu ${r}`, { anchor: "middle", size: 15 }), label("e2", W / 2, 280, `desni: ${minus(nums[r], f.near)}, a ${signed(f.near)} je na mestu ${r - 1}`, { anchor: "middle", size: 15 }), center("e3", 316, `lead[${r}] = ${signed(f.lead[r])}`, 17));
      else m.push(center("e3", 316, f.fin ? `razlika za ceo red: ${signed(f.lead[n - 1])}` : "delovi od jednog broja", 17));
      return m;
    },
    article: [
      ["Dokaz za paran broj polja", `
        <p>Oboji mesta naizmenično, kao šahovsku traku. Na parnom broju polja krajevi su različite boje. Kad prvi uzme kraj jedne boje, preostali deo ima neparan broj polja, i <b>oba</b> kraja su druge boje. Drugi mora da uzme tu drugu boju, a time na kraj izlazi opet prva.</p>
        <p>Prvi zato može da uzme sva mesta boje koju izabere na početku. Izabere onu sa većim zbirom, i ima bar polovinu. Nerešeno se računa kao pobeda, pa je odgovor uvek ${code("true")}. Vidi ${concept("parnost", "Parity")}.</p>`],
      ["Zašto to ne važi za neparan broj", `
        <p>Na neparnom broju polja su oba kraja <b>iste</b> boje, pa prvi nema izbor. Posle njegovog poteza ostaje paran broj polja, a na potezu je drugi. Sada drugi ima strategiju bojenja, i na ostatku bar izjednači.</p>
        <p>Prvi zato pobeđuje tačno onda kad je broj koji je uzeo bar toliki kolika je najbolja razlika drugog na ostatku. Za ${code("[1, 3, 1]")} je uzeo 1, a drugi je na ostatku ispred za 2. Za ${code("[1, 2, 1]")} je drugi ispred za 1, i to je izjednačeno. Parnost sama ne odlučuje, pa mora da se računa.</p>`],
      ["Bojenje daje pobedu, ali ne i najbolji rezultat", `
        <p>Strategija bojenja garantuje da se ne izgubi. Najbolja razlika može da bude i veća, jer prvi sme da promeni boju usput. Za pitanje iz zadatka to nije važno. Ako bi se tražila sama razlika, i paran broj polja bi morao da se računa.</p>`],
      ["Zašto je jedan red dovoljan", `
        <p>Polje (l, r) čita (l + 1, r) i (l, r − 1). Prvo je na istom mestu ${code("r")}, iz prethodnog kruga, a drugo je levi sused, upravo upisan u ovom krugu. Kad ${code("r")} raste, stara vrednost se pročita tačno pre nego što se prepiše. To je ${concept("jedan-red-tabele", "Rolling array")}.</p>`],
      ["Zamka: smer unutrašnje petlje", `
        <p>Ako bi ${code("r")} išao unazad, levi sused bi još bio iz prethodnog kruga, dakle za deo od l + 1 do r − 1. Program bi radio, ali bi odgovarao na drugo pitanje.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: O(1) računa za paran broj, a n · (n − 1) / 2 upisa za neparan. Najduži neparan red ima 19 brojeva, i to je 171 upis. <b>Memorija, O(n)</b>: jedna kopija ulaza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("clone", "clone")} je potreban, jer se početni brojevi čitaju do kraja, a red se prepisuje.</li>
        <li>${code("n & 1 == 0")} proverava poslednji bit. U Rustu ${code("&")} ima prednost nad ${code("==")}, pa zagrade nisu potrebne, za razliku od jezika C.</li>
        <li>${code("(0..n - 1).rev()")} je za n = 1 prazan opseg, i tada ostaje sam broj, koji nije negativan.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 486, title: "Predict the Winner", difficulty: "Srednje", url: "https://leetcode.com/problems/predict-the-winner/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: igra za dvoje sa krajevima reda; u programima se ne sreće, a tabela po delovima reda je opšta tehnika bez gotovog koda koji bi se preneo",
      summary: "Dvoje naizmenično uzimaju broj sa levog ili desnog kraja reda. Da li prvi može sigurno da skupi bar koliko i drugi?",
      topics: ["Array", "Dynamic programming", "Game theory", "Recursion"],
      techniques: ["Interval DP", "Minimax", "Parity", "Recursion", "Rolling array"],
      structures: ["Array", "Matrix", "Vec"],
      rust: ["clone", "match", "rev", "Slice", "Slice patterns"],
    },
    input: {
      fields: [{ id: "nums", label: "brojevi", size: 26 }],
      presets: [
        { label: "Manji kraj je bolji", values: { nums: "3, 1, 4, 8, 5" } },
        { label: "LeetCode 1: neparan, prvi gubi", values: { nums: "1, 5, 2" } },
        { label: "LeetCode 2: paran", values: { nums: "1, 5, 233, 7" } },
        { label: "Paran, sve veliko na neparnim mestima", values: { nums: "2, 9, 1, 8, 3, 7" } },
        { label: "Neparan, izjednačeno", values: { nums: "1, 2, 1" } },
        { label: "Sedam brojeva", values: { nums: "4, 7, 2, 9, 1, 6, 3" } },
        { label: "Jedan broj", values: { nums: "0" } },
      ],
      parse(q) {
        const nums = q.nums.replace(/[[\]]/g, "").split(",").map((t) => t.trim());
        if (!nums.every((t) => /^\d+$/.test(t) && Number(t) <= 999)) throw new Error("brojevi: za prikaz celi brojevi od 0 do 999, razdvojeni zarezom.");
        if (nums.length > MAX_N) throw new Error(`brojevi: za prikaz najviše ${MAX_N}; zadatak dozvoljava do 20.`);
        return { nums: nums.map(Number) };
      },
      random: (rnd) => { const top = [4, 10, 100][Math.floor(rnd() * 3)]; return { nums: range(0, 1 + Math.floor(rnd() * MAX_N)).map(() => Math.floor(rnd() * top)) }; },
      /** Nezavisno od scena: broji poene oba igrača i zna ko je na potezu. */
      valid({ nums }, ans) {
        const go = (row, a, b, first) => {
          if (!row.length) return a >= b;
          const left = row.slice(1), right = row.slice(0, -1), x = row[0], y = row.at(-1);
          return first ? go(left, a + x, b, false) || go(right, a + y, b, false) : go(left, a, b + x, true) && go(right, a, b + y, true);
        };
        return ans === go(nums, 0, 0, true);
      },
    },
    scenes: [task, naive, interval, single],
    compare: {
      nLabel: "brojeva u redu",
      race: [10, 15, 19],
      layouts: [["random", "slučajni brojevi"]],
      benchNote: "Medijana 31 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki broj je prosek za 64 različita slučajna reda (za n = 1001 za četiri). Zadatak dozvoljava n do 20; 101 i 1001 pokazuju kako vreme raste, i tu rekurzija nije merena.",
      verdictTitle: "Izabrano: jedan red i parnost",
      verdict(bench, num) {
        const at = (n) => bench.random.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "single_row", names = { recursion: "rekurzija", interval_table: "tabela" }, a = at(19), b = at(20), c = at(1001);
        const loses = bench.random.flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r[k] * 0.97).map((s) => `${names[s]}, n = ${r.n}: ${t(r[s])} prema ${t(r[k])}`));
        return `<p>Za 19 brojeva, najduži neparan red, treba mu ${t(a[k])}. Za 20 samo ${t(b[k])}, jer se paran broj polja ne računa.</p>
        <ul><li><b>Zašto ne rekurzija:</b> za 19 brojeva traje ${t(a.recursion)}, a za 20 ${t(b.recursion)}. I to prolazi ograničenja, ali je ${x(a.recursion, a[k])} puta sporije od izabranog za 19 brojeva.</li>
        <li><b>Zašto ne tabela:</b> isti broj koraka, a za 19 brojeva traje ${x(a.interval_table, a[k])} puta duže. Tabela pri tome zauzima po jedan vektor za svaki red, a izabrano samo jednu kopiju ulaza. Za 1001 broj je odnos ${x(c.interval_table, c[k])}.</li>
        <li><b>Koliko vredi parnost:</b> isti jedan red bez tog izlaza za 20 brojeva traje ${t(b.row_always)}. Za neparan broj polja provera ne donosi ništa.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tako kratak red rekurzija reši bez ijednog zauzimanja memorije.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta se gde računa", `
          <table><thead><tr><th>rešenje</th><th>šta je jedan korak</th><th>n = 5</th><th>n = 19</th><th>n = 20</th></tr></thead><tbody>
          <tr><td>rekurzija</td><td>poziv funkcije</td><td>31</td><td>524.287</td><td>1.048.575</td></tr>
          <tr><td>tabela po delovima</td><td>polje tabele</td><td>15</td><td>190</td><td>210</td></tr>
          <tr><td>jedan red i parnost</td><td>upis u red</td><td>10</td><td>171</td><td>0</td></tr></tbody></table>
          <p>Veliki skok je između prvog i drugog reda, i donosi ga pamćenje. Od drugog do trećeg se broj koraka jedva menja, ali se menja gde podaci stoje.</p>`],
        ["Kad je šta bolje", `
          <ul><li><b>Samo da ili ne:</b> jedan red i parnost.</li>
          <li><b>Treba i koji potez odigrati:</b> cela tabela, jer jedan red zaboravi sve osim poslednjeg kruga.</li>
          <li><b>Treba tačna razlika:</b> jedan red bez izlaza za paran broj, jer bojenje kaže samo da razlika nije negativna.</li></ul>`],
        ["Isti zadatak pod drugim imenom", `
          <p>Na LeetCode-u postoji i Stone Game (877): broj gomila je paran, a zbir neparan, pa izjednačenja nema. Isti dokaz bojenjem tada daje da prvi uvek pobeđuje, i rešenje je jedan red koda. Ovde broj polja može da bude neparan, i zato to nije celo rešenje.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0464_can_i_win", "Can I Win")}: brojevi se uzimaju u bilo kom redu, pa je stanje skup, a ne deo reda.</li>
          <li>${problem("0375_guess_number_higher_or_lower_2", "Guess Number Higher or Lower II")}: takođe ${concept("minimaks", "minimax")} po intervalima, ali protivnik ne uzima poene, nego bira skuplju stranu.</li>
          <li>${problem("0292_nim_game", "Nim Game")}: ishod kaže ostatak pri deljenju, slično kao što ovde za paran broj polja kaže parnost.</li>
          <li>${problem("0294_flip_game_2", "Flip Game II")}: igra bez poena, koja se raspada na nezavisne delove.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Ista polja kao u tabeli, uz poziv funkcije za svako čitanje (nije mereno). Vidi ${concept("memoizacija", "Memoization")}.</li>
          <li><b>Funkcija sa zbirom.</b> Umesto razlike se pamte najbolji poeni, a protivnikovi se dobiju kao zbir dela manje moji. Tačno je, ali traži i zbirove delova.</li>
          <li><b>Tabela popunjena po dužini dela.</b> Isti broj koraka, drugi dozvoljen redosled.</li></ul>`],
      ],
    },
  });
})();
