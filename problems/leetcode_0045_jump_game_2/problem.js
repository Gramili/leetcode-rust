// Jump Game II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 48, GAP = 20;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const times = (n) => `${n} ${plural(n, "skok", "skoka", "skokova")}`;
  const by = (n) => `${n} ${plural(n, "skokom", "skoka", "skokova")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: skup mesta se širi po jedan skok. Vraća sloj svakog mesta. */
  const layersOf = (nums) => {
    const at = nums.map(() => -1); at[0] = 0;
    for (let d = 0; at.includes(d); d++) at.forEach((x, i) => { if (x === d) for (let j = i + 1; j <= Math.min(nums.length - 1, i + nums[i]); j++) if (at[j] < 0) at[j] = d + 1; });
    return at;
  };
  /** Jedan najkraći put, od kraja: uvek najraniji prethodnik. */
  const pathOf = (nums) => { const p = [nums.length - 1]; while (p[0] > 0) p.unshift(nums.findIndex((v, i) => i + v >= p[0])); return p; };
  const ROW = 112;
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state, y = ROW) => nums.map((v, i) => mark.cell("c" + i, left(i, nums.length), y, S, S, v, { sub: i, size: 20, state: state(i) }));
  const hop = (a, b, n, state = "found") => mark.arc(`a${a}-${b}`, mid(a, n), mid(b, n), ROW - 6, { state });
  const hops = (path, n, state) => path.slice(1).map((b, k) => hop(path[k], b, n, state));
  const below = (key, i, n, y, state = "active", text = key) => mark.pointer(key, mid(i, n), y, text, { state });
  const reachOf = (nums, i) => Math.min(nums.length - 1, i + nums[i]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Broj na svakom mestu kaže koliko <b>najviše</b> mesta udesno može da se skoči sa njega. Sa najmanje skokova treba stići od prvog do poslednjeg.",
    frames({ nums }) {
      const n = nums.length, f = [], path = pathOf(nums), k = path.length - 1;
      f.push({ path: [0], say: n === 1 ? "Niz ima samo jedno mesto. Na cilju smo od početka." : `Kreće se sa mesta 0, a cilj je mesto ${n - 1}.` });
      if (n === 1) { f.push({ path, done: true, answer: 0, say: "Nijedan skok nije potreban, pa je odgovor 0." }); return f; }
      f.push({ path: [0], reach: reachOf(nums, 0), say: `Na mestu 0 je ${nums[0]}. ${nums[0] > 1 ? `Sme da se skoči za bilo koliko od 1 do ${nums[0]}, a ne samo za ${nums[0]}.` : "Sme da se skoči samo na sledeće mesto."}` });
      const far = reachOf(nums, 0), greedy = [0]; while (greedy.at(-1) < n - 1 && nums[greedy.at(-1)]) greedy.push(reachOf(nums, greedy.at(-1)));
      if (far < n - 1 && greedy.length) {
        if (greedy.at(-1) < n - 1) f.push({ path: greedy, bad: true, say: `Zamka: uvek skočiti što dalje ne radi. Takav put ovde stigne do mesta ${greedy.at(-1)}, a tamo je 0, pa se dalje ne može.` });
        else if (greedy.length > path.length) f.push({ path: greedy, bad: true, say: `Zamka: uvek skočiti što dalje nije najbolje. Takav put ima ${times(greedy.length - 1)}.` });
      }
      f.push({ path, done: true, answer: k, say: `Najmanje je ${times(k)}: preko mesta ${path.join(", ")}. Može da postoji više puteva iste dužine. Vraća se samo broj skokova.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(f.done ? `odgovor: ${f.answer}` : `mesta: ${n}`), ...(f.reach ? Array.from({ length: f.reach }, (_, k) => hop(0, k + 1, n, "active")) : hops(f.path, n, f.bad ? "compare" : "found")),
        ...row(nums, (i) => (f.path.includes(i) ? (f.bad ? "compare" : f.done ? "found" : "active") : f.reach && i <= f.reach ? "seen" : "idle"))];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Igra se na traci sa poljima. Broj na polju je najduži dozvoljen skok sa njega, uvek udesno. Broj 3 znači da se može skočiti za 1, 2 ili 3 mesta. Nula znači da se sa tog polja ne može nikud.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Do poslednjeg mesta se uvek može stići.</b> Zato rešenja ne moraju da proveravaju slučaj bez puta. Da li se može stići pita prethodni zadatak iz ove serije, <a href="../leetcode_0055_jump_game/index.html">Jump Game (55)</a>.</li>
        <li><b>Mesta ima od 1 do 10.000.</b> Sa jednim mestom je odgovor 0.</li>
        <li><b>Skokovi su od 0 do 1.000.</b> Skok sme da bude i duži od ostatka niza; tada se staje na poslednjem mestu.</li></ul>`],
      ["Važna osobina skokova", `
        <p>Pošto je dozvoljen i svaki kraći skok, sa jednog mesta se stiže do <b>neprekidnog</b> dela trake. Iz toga sledi: ako se do mesta j stiže sa k skokova, do svakog ranijeg se stiže sa k ili manje. Na tome počivaju brza rešenja.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Uvek najduži skok.</b> Najdalje mesto može da ima malu vrednost, ili nulu. Bolje je mesto sa kog se <b>sledećim</b> skokom stiže najdalje.</li>
        <li><b>Brojanje skoka sa poslednjeg mesta.</b> Sa cilja se više ne skače, ma šta tamo pisalo.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const SHOWN = 36;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Isprobaj svaki skok sa svakog mesta", height: 250,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Za svako mesto se pita: koliko je najmanje skokova odavde do kraja? Odgovor je za jedan veći od najboljeg među svim mestima do kojih se može skočiti.",
    pro: "Prati tekst zadatka i radi i kad se do kraja ne može stići", con: "Isto mesto rešava iznova za svaki put koji do njega vodi",
    why: [["Prednost", "Jasna osnova od koje polaze i brža rešenja."], ["Mana", "Već za trideset mesta broj puteva prelazi stotine miliona."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, events = []; let calls = 0;
      const walk = (path) => {
        calls++; const at = path.at(-1);
        if (at === last) { events.push({ path, end: true, calls, value: 0 }); return 0; }
        if (!nums[at]) { events.push({ path, dead: true, calls }); return Infinity; }
        let best = Infinity;
        for (let j = at + 1; j <= reachOf(nums, at); j++) best = Math.min(best, walk([...path, j]) + 1);
        events.push({ path, ready: true, calls, value: best }); return best;
      };
      const ans = walk([0]), f = [{ path: [0], calls: 1, hl: ["fn fewest(nums: &[i32], from: usize) -> Option<i32> {"], say: "Funkcija dobija mesto, a vraća najmanji broj skokova od njega do kraja. Za mesto 0 to je odgovor." }];
      const shown = events.length > SHOWN + 8 ? [...events.slice(0, SHOWN), { skip: events.length - SHOWN - 1 }, events.at(-1)] : events;
      let ends = 0;
      shown.forEach((e, q) => {
        if (e.skip) { f.push({ path: [0], calls, hl: ["(from + 1..=reach)"], say: `Dalje se sve odvija isto. Preskočeno je još ${e.skip} ovakvih koraka, jer se ista mesta rešavaju iznova na svakom putu. Baš to je razlog što je ovaj postupak spor.` }); return; }
        const at = e.path.at(-1), final = q === shown.length - 1;
        if (e.end) f.push({ ...e, hl: ["return Some(0);"], ...(final ? { answer: 0, done: true } : {}), say: final ? "Početak je ujedno i kraj, pa je odgovor 0." : `Put preko mesta ${e.path.join(", ")} stiže do cilja. Odavde treba još 0 skokova.${ends++ ? "" : " Rezultat se vraća korak unazad, i isprobava se sledeći skok."}` });
        else if (e.dead) f.push({ ...e, hl: [".filter_map(|next| fewest(nums, next))"], say: `Na mestu ${at} je 0, pa je opseg mogućih skokova prazan. Vraća se ${code("None")}, a ${code("filter_map")} takvo mesto izostavi.` });
        else f.push({ ...e, hl: [".map(|jumps| jumps + 1)"], ...(final ? { answer: ans, done: true } : {}), say: final ? `Isprobani su svi skokovi sa mesta 0. Najmanje je ${times(ans)}. Za to je funkcija pozvana ${calls} ${plural(calls, "put", "puta", "puta")}, a mesta ima samo ${n}.` : isFinite(e.value) ? `Mesto ${at} je završeno: isprobani su svi skokovi sa njega, i do kraja treba najmanje ${times(e.value)}. Ovo se ne pamti, pa će se računati opet ako se do mesta ${at} stigne drugim putem.` : `Nijedan skok sa mesta ${at} ne vodi do kraja, pa se i za njega vraća ${code("None")}.` });
      });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, at = f.path.at(-1), path = f.done ? pathOf(nums) : f.path;
      return [counter(`poziva: ${f.calls}`), ...hops(path, n, f.done || f.end ? "found" : f.dead ? "compare" : "active"), ...row(nums, (i) => (f.done ? (path.includes(i) ? "found" : "idle") : i === at ? (f.end ? "found" : f.dead ? "compare" : "active") : f.path.includes(i) ? "seen" : "idle")), ...formula(222, f.done ? `odgovor: ${f.answer}` : f.value != null && isFinite(f.value) ? `od mesta ${at} do kraja: ${f.value}` : "")];
    },
    article: [
      ["Ideja", `
        <p>Prvi skok može da vodi na nekoliko mesta. Za svako od njih se reši isti zadatak, samo na kraćem nizu, pa se uzme najmanji rezultat i doda jedan. To je <a href="../../concepts/rekurzija.html">rekurzija</a>, a zaustavlja je dolazak na poslednje mesto.</p>`],
      ["Kako se obeležava slučaj bez puta", `
        <p>Sa mesta na kom je nula se ne može dalje. Funkcija tada vraća <code>None</code>, a ne neki veliki broj. Tako se ne može slučajno sabrati „nemoguće“ i jedan. <code>min()</code> praznog spiska je takođe <code>None</code>, pa se isto obeležje samo prenese naviše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Kad su skokovi dugi, sa svakog mesta se može na sva kasnija. Svako mesto između početka i kraja tada može da se poseti ili preskoči, a to je 2ⁿ⁻² različitih puteva.</p>
        <p><b>Memorija, O(n).</b> Najduži put prolazi kroz svako mesto, pa je toliko poziva otvoreno istovremeno.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(from + nums[from] as usize).min(last)</code> skraćuje skok koji bi prešao kraj.</li>
        <li><code>filter_map</code> poziva funkciju, izostavlja <code>None</code> i raspakuje <code>Some</code>.</li>
        <li><code>expect</code> na kraju prekida program sa porukom ako se do kraja ne stiže. Zadatak garantuje da se to neće desiti.</li></ul>`],
      ["Gde je višak posla", `
        <p>Pogledaj koliko se puta u koracima pojavljuje isto mesto. Najmanji broj skokova od njega do kraja je svaki put isti, bez obzira na to kako se do njega došlo. Ako se zapamti, ostaje samo n različitih pitanja.</p>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela skokova", name: "Tabela skokova", file: "jump_table", title: "Koliko je skokova potrebno do svakog mesta?", height: 320,
    time: "O(n²)", space: "O(n)",
    lead: "Za svako mesto se pamti najmanji poznat broj skokova do njega. Mesta se obrađuju sleva, i svako popravlja ona do kojih može da se skoči.",
    pro: "Svako mesto se reši jednom, i na kraju se zna odgovor za sva", con: "Kad su skokovi dugi, isto mesto popravlja mnogo prethodnih, a uspe samo prvo",
    why: [["Prednost", "Isti postupak radi i kad skokovi imaju različitu cenu."], ["Mana", "Skoro svi upisi ponavljaju ono što već piše."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, t = Array(n).fill(Infinity), f = []; t[0] = 0; let tries = 0;
      const snap = (o) => f.push({ t: [...t], tries, ...o });
      snap({ hl: ["jumps[0] = 0"], say: "Do mesta 0 treba nula skokova, jer se od njega kreće. Za ostala se još ne zna, i to u kodu predstavlja najveći <code>i32</code>." });
      for (let i = 0; i < last; i++) {
        const r = reachOf(nums, i), next = t[i] + 1, better = [], same = [];
        for (let j = i + 1; j <= r; j++) { tries++; if (next < t[j]) { t[j] = next; better.push(j); } else same.push(j); }
        snap({ i, r, better, same, hl: ["*best = next.min(*best)"], say: !nums[i] ? `Na mestu ${i} je 0, pa sa njega nema skokova i ništa se ne menja.` : `Do mesta ${i} treba ${times(t[i])}, a sa njega se stiže do mesta ${r}. ${better.length ? `${better.length === 1 ? `Mesto ${better[0]} dobija` : `Mesta ${better.join(", ")} dobijaju`} ${next}.` : ""} ${same.length ? `${same.length === 1 ? `Mesto ${same[0]} ostaje` : `Mesta ${same.join(", ")} ostaju`}, jer ${same.length === 1 ? "ima" : "imaju"} bar toliko dobar broj.` : ""}` });
      }
      snap({ done: true, answer: t[last], hl: ["    jumps[last]"], say: `Poslednje polje kaže ${t[last]}, i to je odgovor. Pokušanih popravki je bilo ${tries}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`popravki: ${f.tries}`)];
      if (f.i != null) for (let j = f.i + 1; j <= f.r; j++) m.push(hop(f.i, j, n, f.better.includes(j) ? "found" : "seen"));
      m.push(...row(nums, (i) => (i === f.i ? "active" : f.i != null && i < f.i ? "seen" : "idle")), label("lt", 212, "jumps: najmanje skokova do tog mesta"));
      f.t.forEach((v, j) => m.push(mark.cell("t" + j, left(j, n), 226, S, 42, isFinite(v) ? v : "", { sub: j, size: 19, state: f.done ? (j === n - 1 ? "found" : "seen") : f.better?.includes(j) ? "found" : f.same?.includes(j) ? "compare" : j === f.i ? "active" : isFinite(v) ? "idle" : "ghost" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ovo je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a>. Umesto „koliko odavde do kraja“ pita se „koliko od početka dovde“, i odgovori se redom upisuju u tabelu.</p>`],
      ["Zašto se sme ići sleva nadesno", `
        <p>Skače se samo udesno. Kad petlja stigne do mesta <code>from</code>, sva mesta sa kojih se na njega moglo skočiti su već obrađena, pa je njegov broj konačan. Zato sme da se koristi za popravku daljih.</p>
        <p>Iz istog razloga broj nikad nije ostao na početnoj vrednosti: do poslednjeg mesta se stiže, a tada se stiže i do svakog pre njega. Dodavanje jedinice zato ne može da pređe opseg tipa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Svako mesto popravlja onoliko polja koliko je dug skok. Skok je najviše 1.000, a mesta 10.000, pa to može da bude do deset miliona popravki. Kad su skokovi kratki, vreme je praktično linearno.</p>
        <p><b>Memorija, O(n).</b> Jedan broj po mestu.</p>`],
      ["Detalji u Rustu", `
        <p><code>for best in &amp;mut jumps[from + 1..=reach]</code> prolazi kroz deo tabele i menja ga. Vrednost <code>next</code> mora da se izračuna pre petlje: dok je deo tabele pozajmljen za izmenu, iz nje se ne sme čitati. Isečak uz to proverava granice samo jednom, pa prevodilac unutrašnju petlju prevodi u naredbe koje obrađuju više brojeva odjednom.</p>`],
      ["Šta se vidi u tabeli", `
        <p>Pogledaj završenu tabelu: brojevi nikad ne opadaju. Prvo ide nula, pa sve jedinice, pa sve dvojke. Tabela je dakle samo niz blokova, i umesto svih brojeva je dovoljno znati gde koji blok počinje. To koriste poslednja dva rešenja.</p>`],
    ],
  };

  // ---------- 3. od kraja ----------
  const back = {
    id: "od_kraja", tab: "3. Od kraja", name: "Od kraja unazad", file: "backwards", title: "Sa kog se najranijeg mesta stiže do cilja?", height: 260,
    time: "O(n²)", space: "O(1)",
    lead: "Poslednji skok mora da dođe sa nekog mesta. Uzme se najranije sa kog se stiže do cilja, i ono postaje novi cilj. Tako do početka.",
    pro: "Bez dodatne memorije, a usput se dobija i sam put", con: "Kad je put dug, početak niza se čita iznova za svaki skok",
    why: [["Prednost", "Kratko, i jako brzo kad su skokovi dugi."], ["Mana", "Kad su svi skokovi 1, postaje kvadratno."]],
    frames({ nums }) {
      const n = nums.length, f = [], path = [n - 1]; let goal = n - 1, read = 0;
      f.push({ path: [...path], goal, read, hl: ["let mut goal = nums.len() - 1"], say: n === 1 ? "Cilj je odmah i početak." : `Cilj je mesto ${goal}. Umesto da se pita kuda skočiti, pita se odakle se na cilj moglo doći.` });
      while (goal > 0) {
        const g = goal; goal = nums.findIndex((v, i) => i + v >= g); read += goal + 1; path.unshift(goal);
        const others = nums.flatMap((v, i) => (i > goal && i < g && i + v >= g ? [i] : []));
        f.push({ path: [...path], goal, from: g, others, read, text: `${goal} + ${nums[goal]} ≥ ${g}`, hl: [".position(|(i, &jump)| i + jump as usize >= goal)"], say: `Traži se prvo mesto sleva sa kog se stiže do ${g}. ${goal ? `Mesta pre ${goal} ne dobacuju, a sa ${goal}` : "Već sa mesta 0"} se stiže do ${goal + nums[goal]}. ${others.length ? `${others.length === 1 ? `Dobacuje i mesto ${others[0]}, ali je ono dalje` : `Dobacuju i mesta ${others.join(", ")}, ali su ona dalje`} od početka, pa do ${others.length === 1 ? "njega" : "njih"} ne može da bude potrebno manje skokova.` : "Nijedno drugo ne dobacuje."} Novi cilj je mesto ${goal}.` });
      }
      f.push({ path, goal: 0, read, done: true, answer: path.length - 1, hl: ["while goal > 0"], say: `Cilj je sada mesto 0, odakle se i kreće. Ukupno je ${times(path.length - 1)}, preko mesta ${path.join(", ")}. Pročitano je ${read} ${plural(read, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(`pročitano: ${f.read}, skokova: ${f.path.length - 1}`), ...hops(f.path, n, "found"), ...row(nums, (i) => (f.done ? (f.path.includes(i) ? "found" : "dim") : i === f.goal ? "active" : f.path.includes(i) ? "found" : f.others?.includes(i) ? "compare" : f.from != null && i < f.goal ? "seen" : "idle")), ...(f.done ? [] : [below("goal", f.goal, n, 186)]), ...formula(250, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Put se gradi od kraja. Poslednji skok kreće sa nekog mesta koje dobacuje do cilja. Takvih može da bude više, a bira se najranije. To je <a href="../../concepts/pohlepni-izbor.html">pohlepni izbor</a>.</p>`],
      ["Zašto je najranije mesto najbolje", `
        <p>Ako se do mesta j stiže sa k skokova, do svakog ranijeg se stiže sa k ili manje, jer sme da se skoči i kraće. Broj skokova do mesta zato nikad ne opada sleva nadesno. Od svih mesta sa kojih poslednji skok može da krene, do najranijeg je potrebno najmanje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Za svaki skok na putu se niz čita od početka do nađenog mesta. Najgore je kad su svi skokovi 1: put tada prolazi kroz svako mesto, i čitanja ima oko n²/2, za 10.000 mesta pedeset miliona.</p>
        <p>Kad su skokovi dugi, put ima samo nekoliko mesta, a prvo dobro je blizu početka. Tada je ovo među najbržim rešenjima.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>enumerate().position(…)</code> radi na parovima (mesto, skok). Rezultat je mesto prvog koji ispunjava uslov, i staje čim ga nađe.</li>
        <li>Traženje ne mora da se ograniči na mesta pre cilja. Pre njega sigurno postoji jedno koje dobacuje, jer zadatak garantuje put, pa <code>position</code> nikad ne stigne do samog cilja.</li></ul>`],
    ],
  };

  // ---------- 4. red ----------
  const queue = {
    id: "red", tab: "4. U širinu", name: "Pretraga u širinu", file: "queue", title: "Prvo sve na jedan skok, pa sve na dva", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Mesta se obilaze po broju skokova. Red čuva ona koja čekaju, i prvo se obrađuje ono koje je prvo došlo. Čim na red dođe poslednje mesto, odgovor je poznat.",
    pro: "Opšti postupak za najmanji broj koraka, radi na svakoj mreži puteva", con: "Svako mesto uđe u red i izađe iz njega, iako su im brojevi skokova poređani",
    why: [["Prednost", "Prvi dolazak na mesto je uvek i najkraći."], ["Cena", "Red zauzima memoriju i traži upis i čitanje za svako mesto."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, q = [[0, 0]], f = [], dist = Array(n).fill(null); let fresh = 1; dist[0] = 0;
      const snap = (o) => f.push({ q: q.map((x) => [...x]), dist: [...dist], fresh, ...o });
      snap({ hl: ["let mut queue = VecDeque::from([(0, 0)])"], say: "U redu su parovi: mesto i broj skokova do njega. Na početku je tu samo mesto 0, sa nula skokova." });
      while (q.length) {
        const [p, d] = q.shift();
        if (p === last) { snap({ p, d, done: true, answer: d, hl: ["return jumps;"], say: `Na red je došlo poslednje mesto, sa ${by(d)}. Svi sa manje skokova su već obrađeni, pa kraći put ne postoji. Odgovor je ${d}.` }); return f; }
        const r = reachOf(nums, p), added = [];
        while (fresh <= r) { q.push([fresh, d + 1]); dist[fresh] = d + 1; added.push(fresh); fresh++; }
        snap({ p, d, added, hl: [added.length ? "queue.push_back((fresh, jumps + 1))" : "while fresh <= reach {"], say: `Iz reda izlazi mesto ${p}, do kog treba ${times(d)}. Sa njega se stiže do mesta ${r}. ${added.length ? `Nova su ${added.join(", ")}, i dobijaju ${d + 1}.${p === 0 ? " Mesta se uvek dodaju redom, pa je dovoljno pamtiti prvo koje još nije ušlo." : ""}` : "Sva ta mesta su već bila u redu, sa istim ili manjim brojem skokova, pa se ništa ne dodaje."}` });
      }
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${f.d}` : "mesta po broju skokova")];
      if (f.added) f.added.forEach((j) => m.push(hop(f.p, j, n, "found")));
      m.push(...row(nums, (i) => (i === f.p ? (f.done ? "found" : "active") : f.added?.includes(i) ? "found" : f.q.some(([x]) => x === i) ? "compare" : f.dist[i] != null ? "seen" : "idle")));
      f.dist.forEach((d, i) => d != null && m.push(mark.text("d" + i, mid(i, n), 200, d, { anchor: "middle", cls: "strong", size: 16 })));
      m.push(label("ld", 224, "gore: broj skokova do mesta"), label("lq", 258, "queue (izlazi se sleva): mesto, skokova"));
      f.q.forEach(([p, d], k) => m.push(mark.cell("q" + p, 24 + k * 74, 272, 66, 40, `${p}, ${d}`, { size: 17, state: f.added?.includes(p) ? "found" : "compare" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Mesta i skokovi čine mrežu: od svakog mesta vode veze ka svima do kojih se može skočiti. Najmanji broj koraka kroz takvu mrežu nalazi <a href="../../concepts/pretraga-u-sirinu.html">pretraga u širinu</a>. Ona prvo obiđe sve na udaljenosti 1, pa sve na udaljenosti 2, i tako redom.</p>`],
      ["Zašto je prvi dolazak najkraći", `
        <p>U redu su uvek mesta sa najviše dva različita broja skokova: prvo ona sa d, pa iza njih ona sa d + 1. Dok se ne obrade svi sa d, nijedan sa d + 1 ne dolazi na red. Kad se mesto prvi put doda, dodato je dakle sa najmanjeg mogućeg nivoa.</p>`],
      ["Zašto ne treba tabela posećenih", `
        <p>Obično se pamti koja su mesta već bila u redu, da se ne bi dodavala ponovo. Ovde se sa svakog mesta stiže do neprekidnog dela trake, pa su dodata mesta uvek tačno ona od početka do neke granice. Dovoljno je pamtiti granicu, <code>fresh</code>.</p>
        <p>Bez toga bi se za svako mesto pregledale sve njegove veze, i vreme bi bilo O(n²).</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako mesto jednom uđe u red i jednom izađe.</p>
        <p><b>Memorija, O(n).</b> Kad je prvi skok dug, u redu su skoro sva mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/vecdeque.html"><code>VecDeque</code></a> dodaje na kraj i skida sa početka, oba u stalnom vremenu. Kod običnog <code>Vec</code> bi skidanje sa početka pomerilo sve ostale.</li>
        <li><code>while let Some((place, jumps)) = queue.pop_front()</code> istovremeno proverava da red nije prazan i raspakuje par.</li>
        <li><code>unreachable!</code> na kraju je potreban jer prevodilac ne zna da zadatak garantuje put, a funkcija mora nešto da vrati.</li></ul>`],
    ],
  };

  // ---------- 5. slojevi ----------
  const layers = {
    id: "slojevi", tab: "5. Slojevi", name: "Slojevi", file: "layers", best: true, technique: ["Greedy", "Breadth-first search"], title: "Umesto reda su dovoljne dve granice", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Mesta do kojih treba isti broj skokova stoje jedno do drugog. Dovoljno je pamtiti gde se sadašnji sloj završava i dokle će stići sledeći.",
    pro: "Jedan prolaz i tri broja, a staje čim se vidi kraj", con: "Daje samo broj skokova; sam put mora posebno da se izvede",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najbrže ili među najbržima u merenju."], ["Ključ", "Ne bira se gde skočiti, nego se samo prati dokle se može."]],
    frames({ nums }) {
      const n = nums.length, last = n - 1, f = [];
      if (!last) { f.push({ start: 0, end: 0, far: 0, jumps: 0, done: true, answer: 0, hl: ["return 0;"], say: "Niz ima jedno mesto, pa se već stoji na cilju. Odgovor je 0." }); return f; }
      let start = 0, end = 0, far = 0, jumps = 1;
      const snap = (o) => f.push({ start, end, far, jumps, ...o });
      snap({ hl: ["let (mut end, mut farthest) = (0, 0)"], say: `Prvi sloj je samo mesto 0. Promenljiva ${code("end")} je kraj sloja, a ${code("farthest")} dokle se stiže jednim skokom više. Brojač kreće od 1, jer do cilja treba bar jedan skok.` });
      for (let i = 0; i < n; i++) {
        if (i > end) { jumps++; start = end + 1; end = far; snap({ i, fresh: true, hl: ["if i > end {"], say: `Mesto ${i} je iza kraja sloja, pa počinje novi: mesta od ${start} do ${end}. Do svakog od njih treba ${times(jumps - 1)}, a za dalje treba jedan više, pa je brojač sada ${jumps}. Sa kog se tačno mesta skočilo nije važno.` }); }
        const to = i + nums[i], up = to > far; far = Math.max(far, to);
        if (far >= last) { snap({ i, hop: reachOf(nums, i), done: true, answer: jumps, text: `${i} + ${nums[i]} = ${to} ≥ ${last}`, hl: ["if farthest >= last {"], say: `Sa mesta ${i} se stiže do ${to}, a cilj je ${last}. Odgovor je ${jumps}.${last - i > 1 ? " Ostatak niza ne mora ni da se pročita." : ""}` }); return f; }
        snap({ i, hop: to > i ? to : null, up, text: `${i} + ${nums[i]} = ${to}`, hl: ["farthest = farthest.max(i + jump as usize)"], say: up ? `Sa mesta ${i} se stiže do ${to}, dalje nego sa ijednog ranijeg. Sledeći sloj ide bar do ${far}.` : `Sa mesta ${i} se stiže do ${to}. To nije dalje od ${far}, pa se ništa ne menja.` });
      }
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, far = Math.min(f.far, n - 1), m = [counter(f.done ? `odgovor: ${f.answer}` : `jumps: ${f.jumps}`)];
      if (f.hop && f.hop !== f.i) m.push(hop(f.i, f.hop, n, f.done || f.up ? "found" : "compare"));
      m.push(...row(nums, (i) => (f.done && i === n - 1 ? "found" : i === f.i ? "active" : i < f.start ? "dim" : i <= f.end ? "compare" : i <= far ? "seen" : "idle")));
      const line = (key, a, b, y, text, state) => [mark.link("s" + key, left(a, n), y, left(b, n) + S, y, { state }), mark.text("t" + key, left(a, n), y + 20, text, { cls: "label", size: 15 })];
      if (n > 1) m.push(...line("now", f.start, f.end, 196, `sadašnji sloj, do end = ${f.end}`, "compare"));
      if (far > f.end) m.push(...line("next", f.end + 1, far, 232, `sledeći sloj, do farthest = ${f.far}`, "seen"));
      return [...m, ...formula(288, f.text)];
    },
    article: [
      ["Ideja", `
        <p>U pretrazi u širinu su mesta u redu uvek poređana, i sva sa istim brojem skokova stoje jedno do drugog. Takav red ne mora da se čuva: dovoljno je znati gde sloj počinje i gde se završava. Početak je tamo gde se prethodni završio, pa ostaje samo kraj.</p>
        <pre>mesto      0  1  2  3  4  5  6  7  8
skok       3  4  1  0  1  2  1  1  0
sloj       0  1  1  1  2  2  3  3  4</pre>
        <p>Dok se prolazi kroz sloj, pamti se dokle se sa njega najdalje stiže. To je kraj sledećeg.</p>`],
      ["Zašto se ne bira mesto za skok", `
        <p>Reč <a href="../../concepts/pohlepni-izbor.html">pohlepno</a> navodi na pomisao da u svakom koraku treba izabrati skok. Ovde se ne bira ništa. Pregledaju se <b>sva</b> mesta u sloju, i uzima se najbolje od njih. Zato ne može da se pogreši kao kod pravila „uvek skoči što dalje“.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad prolaz uđe u sloj, u njemu su tačno mesta do kojih treba <code>jumps − 1</code> skokova. Za prvi sloj je to mesto 0, sa nula skokova.</p>
        <p>Sa celog sloja se stiže do svih mesta od njegovog kraja do <code>farthest</code>, bez rupa, jer je dozvoljen i svaki kraći skok. Dalje od toga se ne može. Sledeći sloj su dakle tačno ta mesta, i do njih treba jedan skok više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svako mesto se pročita najviše jednom. Čim <code>farthest</code> dostigne kraj, prolaz staje, pa je kod dugih skokova pročitan samo mali deo niza.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto se brojač povećava na početku sloja", `
        <p>Česta varijanta povećava brojač kad stigne do <b>kraja</b> sloja. Tada mora da se pazi da se poslednje mesto izostavi iz prolaza, inače se doda jedan skok viška kad se sloj završava baš na njemu. Ovde tog slučaja nema: prolaz staje čim se cilj vidi, dakle pre nego što bi se na njega stiglo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Niz od jednog mesta se obrađuje na početku. Bez toga bi se za njega vratio 1, jer brojač od toga kreće.</li>
        <li><code>jump as usize</code> je bezbedno: skokovi nisu negativni. Zbir mesta i skoka je najviše 11.000, pa prekoračenja nema.</li></ul>`],
    ],
  };

  LC.start({
    number: 45, title: "Jump Game II", difficulty: "Srednje", url: "https://leetcode.com/problems/jump-game-ii/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: najmanji broj skokova se ne sreće u tom obliku",
      summary: "Stigni do poslednjeg mesta u nizu sa najmanje skokova.",
      topics: ["Array"],
      techniques: ["Brute force", "Recursion", "Dynamic programming", "Greedy", "Breadth-first search"],
      structures: ["Vec", "VecDeque"],
      rust: ["enumerate", "while let", "Slice"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }],
      presets: [
        { label: "Najduži skok vodi na nulu", values: { nums: "3, 4, 1, 0, 1, 2, 1, 1, 0" } },
        { label: "LeetCode 1", values: { nums: "2, 3, 1, 1, 4" } },
        { label: "LeetCode 2", values: { nums: "2, 3, 0, 1, 4" } },
        { label: "Svi skokovi su 1", values: { nums: "1, 1, 1, 1, 1, 1" } },
        { label: "Jedan skok do kraja", values: { nums: "9, 1, 1, 1, 1, 1" } },
        { label: "Samo jedno mesto", values: { nums: "0" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 0 naviše.`); return +t; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 mesta.");
        if (nums.some((x) => x > 1000)) throw new Error("nums: skok je najviše 1.000.");
        if (layersOf(nums).at(-1) < 0) throw new Error("nums: do poslednjeg mesta se ne može stići, a zadatak garantuje da može.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), top = 1 + Math.floor(rnd() * 6);
        const nums = Array.from({ length: n }, () => Math.floor(rnd() * (top + 1)));
        // Gde se zapelo, upiši 1, pa put do kraja uvek postoji.
        for (let i = 0, far = 0; i < n - 1; i++) { far = Math.max(far, i + nums[i]); if (far <= i) { nums[i] = 1; far = i + 1; } }
        return { nums };
      },
      valid: ({ nums }, ans) => ans === layersOf(nums).at(-1),
    },
    scenes: [task, brute, table, back, queue, layers],
    compare: {
      nLabel: "broj mesta",
      layouts: [["short", "skokovi od 1 do 5"], ["long", "skokovi od 1 do 1.000"], ["ones", "svi skokovi su 1"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, osim kad su svi skokovi 1. Gruba sila je merena do 20 mesta, a kad su svi skokovi 1 do kraja, jer tada nema izbora pa ni ponavljanja.",
      verdictTitle: "Izabrano: slojevi",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const s = at("short", 10000), l = at("long", 10000), o = at("ones", 10000), b = at("short", 20);
        const lost = bench.long.filter((q) => q.layers > q.backwards * 1.1).map((q) => `${num(q.n)} mesta, ${num(Math.round(q.backwards))} prema ${num(Math.round(q.layers))} ns`);
        return `<p>Jedan prolaz, bez dodatne memorije. Za 10.000 mesta, koliko zadatak dozvoljava, traje ${us(s.layers)} µs kad su skokovi kratki, ${us(l.layers)} µs kad su dugi i ${us(o.layers)} µs kad su svi 1.</p>
        <ul><li><b>Zašto ne pretraga u širinu:</b> isti obilazak, ista složenost, ali svako mesto upisuje u red i čita iz njega. Za kratke skokove je ${x(s.queue / s.layers)} puta sporija.</li>
        <li><b>Zašto ne od kraja:</b> kad su svi skokovi 1, za 10.000 mesta traje ${us(o.backwards / 1000)} ms, dakle ${x(o.backwards / o.layers)} puta duže.${lost.length ? ` Kod dugih skokova ume da bude brže (${lost.join("; ")}), jer za put od nekoliko skokova pročita samo početak niza.` : ""}</li>
        <li><b>Zašto ne tabela skokova:</b> za kratke skokove je ${x(s.jump_table / s.layers)} puta sporija, a za duge ${x(l.jump_table / l.layers)} puta, jer isto polje popravlja i po nekoliko stotina puta.</li>
        <li><b>Zašto ne gruba sila:</b> već za 20 mesta sa kratkim skokovima traje ${us(b.brute_force)} µs, prema ${x(b.layers)} ns, i sa svakim novim mestom se vreme skoro udvostruči.</li></ul>`;
      },
      article: [
        ["Isto znanje, sve sažetije", `
          <p>Tabela, red i slojevi računaju isto: koliko je skokova potrebno do svakog mesta. Razlika je u tome šta od toga čuvaju.</p>
          <ul><li><b>Tabela</b> čuva broj za svako mesto, i popravlja ga mnogo puta.</li>
          <li><b>Red</b> svako mesto upiše jednom, jer zna da je prvi upis najbolji.</li>
          <li><b>Slojevi</b> ne upisuju ništa, jer znaju da su mesta sa istim brojem jedno do drugog.</li></ul>
          <p>Svaki korak koristi još jednu osobinu ulaza. Zato poslednje rešenje i radi samo za ovaj zadatak, a prva dva i za mnogo opštije.</p>`],
        ["Zašto se rasporedi toliko razlikuju", `
          <p>Dužina skokova određuje dužinu puta. Kad su svi skokovi 1, put ima n − 1 skokova, pa rešenje od kraja isto toliko puta čita početak niza. Kad su dugi, put ima samo nekoliko skokova, pa isti kod postaje jedan od najbržih.</p>
          <p>Kod tabele je obrnuto: dugi skokovi znače mnogo popravki po mestu, a kratki jednu ili dve.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Ovaj zadatak:</b> slojevi.</li>
          <li><b>Treba i sam put:</b> od kraja, jer ga nalazi usput. Za duge nizove pamti u slojevima i mesto koje je dalo <code>farthest</code>.</li>
          <li><b>Veze nisu neprekidne</b>, na primer skok mora da bude tačno zadate dužine ili sme i ulevo: pretraga u širinu, sa tabelom posećenih.</li>
          <li><b>Skokovi imaju različitu cenu:</b> tabela.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Gruba sila koja zapamti rezultat za svako mesto. To je tabela, popunjena u drugom smeru.</li>
          <li><b>Slojevi sa dve petlje.</b> Spoljna ide po slojevima, unutrašnja kroz mesta u sloju. Ista ideja; izabrani oblik dodatno staje čim vidi kraj.</li>
          <li><b>Pretraga u širinu sa pregledom svih veza.</b> Uobičajen oblik, sa tabelom posećenih. Za duge skokove je O(n²).</li></ul>`],
      ],
    },
  });
})();
