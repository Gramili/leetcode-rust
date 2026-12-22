// Combination Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const combosN = (n) => `${n} ${plural(n, "kombinacija", "kombinacije", "kombinacija")}`;
  const sumOf = (list) => list.reduce((a, b) => a + b, 0);
  const asc = (list) => [...list].sort((a, b) => a - b);
  const plus = (list) => (list.length ? list.join("+") : "prazna");
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };

  // ---------- zajedničko crtanje ----------
  const HEIGHT = 288, X0 = 20, BAR = 560, FX = 618;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  /** Traka čija je cela širina traženi zbir; svaki broj zauzima onoliko koliko vredi. */
  function bar(chosen, target, { trial, state = "active" } = {}) {
    const u = BAR / target, m = [mark.cell("goal", X0, 38, BAR, 40, "", { state: "ghost" })];
    let s = 0;
    chosen.forEach((x, d) => { m.push(mark.cell("b" + d, X0 + s * u, 38, x * u - 3, 40, x, { size: 18, state })); s += x; });
    // Broj koji ne staje viri iz trake, ali ne preko spiska desno.
    if (trial != null) m.push(mark.cell("b" + chosen.length, X0 + s * u, 38, Math.max(26, Math.min(trial * u - 3, 604 - X0 - s * u)), 40, trial, { size: 18, state: "compare" }));
    return m;
  }
  const status = (chosen, target) => label("count", 300, 24, `zbir ${sumOf(chosen)} od ${target}, nedostaje ${target - sumOf(chosen)}`, "middle");
  /** Nađene kombinacije u stubcu desno; poslednja je istaknuta kad je tek nađena. */
  const foundList = (found, hot) => [label("fn", FX, 24, `nađeno: ${found.length}`), ...found.map((c, k) => mark.cell("f" + c.join("+"), FX, 36 + k * 24, 134, 21, plus(c), { size: 13, state: hot === true || hot === k ? "found" : "seen" }))];
  /** Nivoi pretrage: red po odabranom broju, a u njemu brojevi između kojih se bira. */
  const levelRows = (levels, nums, how) => levels.flatMap((l, d) => [
    label("ll" + d, X0, 113 + d * 28, `nedostaje ${l.left}`),
    ...nums.map((x, i) => {
      const last = d === levels.length - 1, dead = last && how === "cut" && i > l.at;
      const state = i < l.from || dead ? "ghost" : i < l.at ? "seen" : i > l.at ? "idle" : last && (how === "cut" || how === "skip") ? "compare" : "active";
      return mark.cell(`l${d}_${i}`, 140 + i * 50, 96 + d * 28, 46, 24, i < l.from ? "" : x, { size: 15, state });
    })]);
  /** Tabela dostižnih zbirova: red i važi za brojeve od i do kraja. */
  function reachTable(f, nums, target) {
    const n = nums.length, cw = Math.min(40, 496 / (target + 1)), m = [label("rt", X0, 100, "broj")];
    for (let s = 0; s <= target; s++) m.push(mark.text("rh" + s, 84 + s * cw + cw / 2, 100, s, { anchor: "middle", cls: "label", size: 14 }));
    for (let i = 0; i <= n; i++) {
      const y = 108 + i * 27, here = i === f.row;
      if (i < n) m.push(mark.cell("rn" + i, X0, y, 46, 24, nums[i], { size: 15, state: here ? "active" : "idle" }));
      else m.push(label("rend", X0, y + 17, "kraj"));
      for (let s = 0; s <= target; s++) {
        const shown = i >= f.from, on = shown && (f.reach[i] >> s) & 1, asked = f.ask && f.ask[0] === i && f.ask[1] === s;
        m.push(mark.cell(`r${i}_${s}`, 84 + s * cw, y, cw - 3, 24, shown ? (on ? "1" : asked ? "0" : "") : "", { size: 14, state: asked ? (on ? "found" : "compare") : on ? (here && f.build ? "active" : "seen") : "ghost" }));
      }
    }
    return m;
  }
  /** Spisak pokušaja u mreži od četiri stubca. */
  const tries = (list) => list.map((t, k) => mark.cell("t" + k, X0 + (k % 4) * 142, 146 + Math.floor(k / 4) * 27, 137, 23, t.text, { size: 13, state: t.state }));
  /** Brojači po zbiru, a ispod njih od čega se pravi i šta je nastalo. */
  function sumView(f, target) {
    const cw = Math.min(54, 720 / (target + 1)), x0 = (W - cw * (target + 1) + 4) / 2, CH = 172;
    const m = [label("sh", W / 2, 20, "koliko kombinacija ima za svaki zbir", "middle")];
    f.counts.forEach((c, s) => m.push(mark.cell("s" + s, x0 + s * cw, 30, cw - 4, 36, c || "", { size: 17, sub: String(s), state: s === f.to ? (f.all ? "found" : "active") : f.sources.includes(s) ? "compare" : c ? "seen" : "ghost" })));
    f.nums.forEach((x, i) => m.push(mark.cell("n" + i, W / 2 - (f.nums.length * 50 - 4) / 2 + i * 50, 98, 46, 30, x, { size: 17, state: f.group && i >= f.group[0] && i < f.group[1] ? "active" : f.group && i < f.group[0] ? "seen" : "idle" })));
    const grid = (key, x, list, title) => {
      if (title) m.push(label(key + "t", x, 152, title));
      list.slice(0, 10).forEach((c, k) => m.push(mark.cell(key + k, x + (k % 2) * (CH + 6), 162 + Math.floor(k / 2) * 26, CH, 22, k === 9 && list.length > 10 ? `i još ${list.length - 9}` : c.text, { size: 13, state: c.state })));
    };
    grid("L", 20, f.left, f.leftTitle); grid("R", 390, f.right, f.rightTitle);
    return m;
  }
  /** Sve kombinacije, svaka rastuće. Nezavisno od scena. */
  const solve = (nums, left, from = 0) => (left === 0 ? [[]] : nums.slice(from).flatMap((x, k) => (x <= left ? solve(nums, left - x, from + k).map((r) => [x, ...r]) : [])));
  const all = ({ candidates, target }) => solve(asc(candidates), target);

  // ---------- 0. zadatak ----------
  const row = (nums, state, y = 106) => nums.map((x, i) => mark.cell("n" + i, 300 - (nums.length * 60 - 8) / 2 + i * 60, y, 52, 44, x, { size: 20, state: state(x, i) }));
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dati su različiti brojevi i traženi zbir <code>target</code>. Vrati <b>sve</b> kombinacije tih brojeva sa tačno tim zbirom. Isti broj sme da se uzme koliko god puta treba.",
    frames({ candidates, target }) {
      const sols = solve(asc(candidates), target), f = [], small = Math.min(...candidates);
      f.push({ chosen: [], found: [], say: `Na raspolaganju ${plural(candidates.length, "je", "su", "je")} ${candidates.length} ${plural(candidates.length, "broj", "broja", "brojeva")}, a traži se zbir ${target}. Traka gore je dugačka tačno ${target}: treba je popuniti bez praznine i bez viška. Svaki broj zauzima onoliko mesta koliko vredi.` });
      const greedy = []; while (sumOf(greedy) + small <= target) greedy.push(small);
      if (greedy.length) f.push({ chosen: greedy, found: [], bad: sumOf(greedy) !== target, say: `Broj ${small} sme da se ponavlja, pa staje ${greedy.length} ${plural(greedy.length, "put", "puta", "puta")}. ${sumOf(greedy) === target ? "Traka je puna, dakle to je jedna kombinacija." : `Ostaje praznina od ${target - sumOf(greedy)}, a nijedan broj nije toliko mali. Ovo <b>nije</b> rešenje: zbir mora da bude tačan.`}` });
      sols.forEach((c, k) => f.push({ chosen: c, found: sols.slice(0, k + 1), hot: k, say: k ? `Još jedna: ${code(plus(c))}.` : `Kombinacija ${code(plus(c))} popunjava traku tačno.${new Set(c).size > 1 ? ` Isti brojevi drugim redom, na primer ${code(plus([...c].reverse()))}, <b>ista su kombinacija</b> i ne smeju da se vrate još jednom.` : ""}` }));
      f.push({ chosen: [], found: sols, hot: true, answer: sols, say: sols.length ? `Ukupno ${plural(sols.length, "postoji", "postoje", "postoji")} ${combosN(sols.length)}. Ni redosled kombinacija ni redosled brojeva u njima nije propisan.` : `Nijedan izbor ne daje tačno ${target}, pa je rezultat prazan spisak.` });
      return f;
    },
    draw: (f, { candidates, target }) => [status(f.chosen, target), ...bar(f.chosen, target, { state: f.bad ? "compare" : f.hot != null ? "found" : "active" }), ...row(candidates, (x) => (f.chosen.includes(x) ? "active" : "idle")), ...foundList(f.found, f.hot)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Imaš novčanice od 2, 3, 6 i 7, i od svake koliko god hoćeš. Na koje sve načine može da se plati tačno 7?</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>candidates = [2,3,6,7], target = 7  ->  [[2,2,3],[7]]
candidates = [2,3,5],   target = 8  ->  [[2,2,2,2],[2,3,3],[3,5]]
candidates = [2],       target = 1  ->  []</pre>`],
      ["Dve zamke", `
        <ul><li><b>Redosled ne pravi novu kombinaciju.</b> <code>[2,2,3]</code>, <code>[2,3,2]</code> i <code>[3,2,2]</code> su isto. Najveći deo zadatka je u tome da se svaka napravi samo jednom.</li>
        <li><b>Najveći broj koji staje nije uvek dobar izbor.</b> Za zbir 8 od brojeva 2, 3 i 7 sedmica staje, ali posle nje ostaje 1. Zato pohlepni izbor ne pomaže, a ionako se traže svi načini.</li></ul>
        <p>Više o tome kad je redosled bitan, a kad nije, piše na stranici <a href="../../concepts/kombinacije.html">Kombinacije</a>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva je od 1 do 30, svi su različiti i između 2 i 40.</b> Pošto nema nule ni negativnih, zbir dodavanjem samo raste. Na tome počiva svako odsecanje.</li>
        <li><b>Traženi zbir je od 1 do 40.</b> Najduža kombinacija zato ima 20 brojeva, sve dvojke.</li>
        <li><b>Rezultata ima manje od 150.</b> Ne traži se, dakle, ogroman spisak, ali uzaludnog rada može da bude mnogo više od toga.</li>
        <li><b>Brojevi ne moraju da budu sortirani.</b> U primerima jesu, pa je lako pogrešno pretpostaviti da je uvek tako.</li></ul>`],
      ["Oznake za složenost", `
        <p>Vreme ovde ne zavisi samo od broja ulaznih brojeva, pa se na stranici koriste četiri slova:</p>
        <ul><li><b>n</b> je broj ponuđenih brojeva;</li>
        <li><b>h</b> je dužina najduže moguće kombinacije: traženi zbir podeljen najmanjim brojem, najviše 20;</li>
        <li><b>K</b> je broj kombinacija sa tačnim zbirom, dakle veličina rezultata;</li>
        <li><b>D</b> je broj svih kombinacija čiji zbir <b>nije veći</b> od traženog. Tu spadaju i one koje ne mogu da se dopune.</li></ul>
        <p>Za [2,3,6,7] i zbir 7 je K = 2, a D = 10. Razlika između K i D je posao koji dobro rešenje treba da izbegne.</p>`],
      ["Četiri puta do istog spiska", `
        <ol><li>gruba sila: svi nizovi, pa skup koji spoji iste;</li>
        <li>tabela po zbiru: spisak kombinacija za svaki manji zbir;</li>
        <li>vraćanje unazad: brojevi se biraju samo unapred, i staje se kad broj ne staje;</li>
        <li>dostižni zbirovi: isto to, ali se unapred zna koja grana uspeva.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const CAP = 20;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svi redosledi, pa skup", height: HEIGHT,
    time: "O(h · nʰ)", space: "O(h)",
    lead: "Na svako mesto probaj svaki broj koji staje. Tako nastanu i svi redosledi iste kombinacije, pa se svaka sortira i stavi u skup.",
    pro: "Nema pravila koje se može pogrešiti", con: "Istu kombinaciju pravi onoliko puta koliko ima redosleda",
    why: [["Prednost", "Jedino treba znati sabirati. Ponavljanja rešava skup."], ["Mana", "Kombinacija od deset brojeva može da nastane u hiljadama redosleda."]],
    frames({ candidates, target }) {
      const f = [], found = [], keys = new Set(), log = [], chosen = [], first = tick(), small = Math.min(...candidates);
      let hits = 0, leaves = 0;
      const snap = (o) => { if (leaves <= CAP) f.push({ chosen: [...chosen], found: [...found], log: [...log], ...o }); };
      snap({ hl: ["let mut found = HashSet::new()"], say: "Kreni od prazne trake. Pravilo je samo jedno: na sledeće mesto sme da dođe <b>bilo koji</b> broj koji staje, pa i onaj koji je već uzet." });
      const extend = (left) => {
        if (left === 0) {
          const sorted = asc(chosen), key = plus(sorted), dup = keys.has(key), same = plus(chosen) === key;
          hits++; leaves++;
          if (!dup) { keys.add(key); found.push(sorted); }
          if (log.length < CAP) log.push({ text: plus(chosen), state: dup ? "compare" : "found" });
          snap({ hit: true, hot: found.findIndex((c) => plus(c) === key), hl: ["sorted.sort_unstable()", "found.insert(sorted)"], note: same ? "" : `${plus(chosen)}  →  ${key}`, say: dup ? `Zbir je tačan, ali ${code(plus(chosen))} je posle sortiranja ${code(key)}, a ta kombinacija već postoji. ${first("dup") ? "Skup je zato ne primi. Ceo put do nje bio je uzaludan, i tako je sa svakim drugim redosledom istih brojeva." : "Skup je ne primi."}` : `Zbir je tačno ${target}. ${first("hit") ? "Pre upisa se kombinacija sortira, da bi svi njeni redosledi izgledali isto i da bi skup prepoznao ponavljanje." : "Ova je nova, pa ostaje u skupu."}` });
          return;
        }
        let any = false;
        for (const x of candidates) if (x <= left) {
          any = true; chosen.push(x);
          if (first("d" + chosen.length) && left - x > 0 && left - x >= small) snap({ hl: ["for &x in candidates", "chosen.push(x)"], say: `Na ${chosen.length}. mesto dolazi ${x}. Nedostaje još ${left - x}, pa se za sledeće mesto opet probaju svi brojevi od početka niza.` });
          extend(left - x); chosen.pop();
        }
        if (!any) {
          leaves++;
          if (log.length < CAP) log.push({ text: plus(chosen), state: "dim" });
          snap({ bad: true, hl: ["if x <= left"], say: `Nedostaje još ${left}, a nijedan broj nije toliko mali. ${first("dead") ? `Niz ${code(plus(chosen))} ne može da se dopuni, pa se poslednji broj skida i proba sledeći.` : "Ćorsokak, nazad."}` });
        }
      };
      extend(target);
      chosen.length = 0;
      f.push({ chosen: [], found, log, hot: true, answer: found, hl: ["found.into_iter().collect()"], say: `${leaves > CAP ? `Prikazan je samo početak: prvih ${CAP} od ${leaves} nizova. ` : ""}Do kraja ${plural(leaves, "je isproban", "su isprobana", "je isprobano")} ${leaves} ${plural(leaves, "niz", "niza", "nizova")}, od kojih ${plural(hits, "je", "su", "je")} ${hits} imalo tačan zbir, a različitih kombinacija ima samo ${found.length}.` });
      return f;
    },
    draw: (f, { candidates, target }) => [status(f.chosen, target), ...bar(f.chosen, target, { state: f.hit ? "found" : f.bad ? "compare" : "active" }), ...candidates.map((x, i) => mark.cell("n" + i, X0 + i * 50, 92, 46, 30, x, { size: 17, state: f.chosen.at(-1) === x ? "active" : "idle" })), ...(f.note ? [mark.text("note", 580, 113, f.note, { anchor: "end", cls: "strong", size: 15 })] : []), ...tries(f.log), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Zaboravi na trenutak da redosled nije bitan. Tada je posao jednostavan: traku popunjavaj broj po broj, i svaki put probaj sve. Kad se napuni tačno, imaš jedan niz sa traženim zbirom.</p>
        <p>Tako se dobiju svi nizovi, a traže se kombinacije. Zato se svaki niz sortira, pa <code>3+2+2</code> i <code>2+3+2</code> postanu <code>2+2+3</code>, a skup zadrži samo jedan primerak.</p>`],
      ["Zašto je tačno", `
        <p>Svaka kombinacija može da se napiše bar jednim redom, a ovde se prolaze svi redosledi, pa nijedna ne promakne. U skupu su sortirani spiskovi, a dva sortirana spiska su jednaka samo kad imaju iste brojeve isti broj puta. Zato se nijedna ne ponovi.</p>`],
      ["Gde se gubi vreme", `
        <p>Broj redosleda raste mnogo brže od broja kombinacija. Za kombinaciju od pet dvojki i pet trojki, sa zbirom 25, redosleda ima 252. Svaki od njih se napravi, sortira i potraži u skupu, a 251 se odbaci.</p>
        <p>Skup ovde leči posledicu. Uzrok je to što se na svako mesto vraćaju svi brojevi, i <a href="#vracanje">vraćanje unazad</a> popravlja baš to.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h · n<sup>h</sup>).</b> Niz ima najviše h mesta, a na svakom je do n mogućnosti. Još jedno h dolazi od kopiranja nađenih nizova, uz sortiranje koje to malo uveća. To je gornja granica: pošto se traka puni, kasnije na mesto staje sve manje brojeva.</p>
        <p>Samo od brojeva 2 i 3 se zbir 40 može napisati na 31.572 načina ako je redosled bitan, a kombinacija ima 7.</p>
        <p><b>Memorija, O(h)</b> za niz koji se puni i za rekurziju. Skup se ne računa, jer je on rezultat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>chosen.clone()</code> pravi zaseban spisak. Bez njega bi <code>sort_unstable</code> izmešao brojeve koje rekurzija još skida sa kraja. Više na stranici <a href="../../concepts/clone.html">clone</a>.</li>
        <li><code>HashSet&lt;Vec&lt;i32>></code> radi bez ikakvog dodatka: <code>Vec</code> ume da se heširuje i poredi ako to umeju njegovi elementi.</li>
        <li><code>insert</code> vraća <code>false</code> kad element već postoji. Ovde se ta vrednost ne koristi.</li></ul>`],
    ],
  };

  // ---------- 2. tabela po zbiru ----------
  const table = {
    id: "tabela", tab: "2. Tabela po zbiru", name: "Tabela po zbiru", file: "sum_table", title: "Od manjeg zbira ka većem", height: 296,
    time: "O(h · D)", space: "O(h · D)",
    lead: "Kombinacija sa zbirom 7 koja sadrži 3 nastaje od kombinacije sa zbirom 4. Zato se za svaki zbir čuva spisak, a brojevi se uvode jedan po jedan.",
    pro: "Bez rekurzije; na kraju su poznati spiskovi za sve zbirove do traženog", con: "Pravi i čuva kombinacije za zbirove koje niko nije tražio",
    why: [["Prednost", "Rekurzija nije potrebna, a isti oblik rešava i srodna pitanja: koliko ima načina i da li ijedan postoji."], ["Mana", "Svaki manji zbir dobije ceo svoj spisak, a u rezultat ide samo poslednji."]],
    frames({ candidates, target }) {
      const lists = Array.from({ length: target + 1 }, () => []), f = [], first = tick();
      lists[0].push([]);
      const snap = (o) => f.push({ nums: candidates, counts: lists.map((l) => l.length), sources: [], left: [], right: [], ...o });
      snap({ to: 0, hl: ["lists[0].push(Vec::new())"], say: "Polje s čuva sve kombinacije sa zbirom s. Na početku nije uveden nijedan broj, pa postoji samo zbir 0, i to na jedan način: ne uzeti ništa. Ta prazna kombinacija je seme iz kog nastaje sve ostalo." });
      candidates.forEach((x, i) => {
        if (x > target) { snap({ group: [i, i + 1], hl: ["for sum in step..=target"], say: `Broj ${x} je veći od traženog zbira ${target}, pa petlja nema nijedan korak.` }); return; }
        let made = 0;
        for (let s = x; s <= target; s++) {
          const from = lists[s - x];
          if (!from.length) continue;
          const old = lists[s].length, again = from.some((c) => c.includes(x));
          for (const c of from) lists[s].push([...c, x]);
          made += from.length;
          snap({ group: [i, i + 1], to: s, sources: [s - x], leftTitle: `zbir ${s - x}, i dodaj ${x}`, rightTitle: `zbir ${s}`,
            left: from.map((c) => ({ text: `${plus(c)}  | +${x}`, state: "compare" })), right: lists[s].map((c, k) => ({ text: plus(c), state: k < old ? "seen" : "found" })),
            hl: ["let mut longer = lists[sum - step][i].clone()", "lists[sum].push(longer)"],
            say: `Zbir ${s} nastaje od zbira ${s - x} kad se doda ${x}. ${again && first("again") ? `Tamo već stoji kombinacija sa brojem ${x}, upisana malopre, u istom prolazu. Zato isti broj može da uđe <b>više puta</b>, i baš zato petlja ide naviše.` : first("step") ? `${from.length === 1 ? "Tamo je jedna kombinacija, pa nastaje jedna nova." : `Tamo ih je ${from.length}, pa isto toliko nastaje novih.`} Stara ostaje gde je bila, jer će možda zatrebati i za druge zbirove.` : old ? `Ranije nađene ostaju, a ${plural(from.length, "pridružuje im se", "pridružuju im se", "pridružuje im se")} još ${from.length}.` : `${plural(from.length, "Nastaje", "Nastaju", "Nastaje")} ${combosN(from.length)}.`}` });
        }
        snap({ group: [i, i + 1], hl: ["for x in candidates"], say: `Broj ${x} je obrađen i dodao je ${combosN(made)}. ${first("done") ? "Posle ovoga se više ne dodaje, pa su u svakoj kombinaciji brojevi uvek istim redom kao u ulazu. Zato nema ponavljanja i skup nije potreban." : ""}` });
      });
      const ans = lists[target].map((c) => [...c]), total = lists.reduce((a, l) => a + l.length, 0);
      snap({ to: target, all: true, rightTitle: `zbir ${target}`, right: ans.map((c) => ({ text: plus(c), state: "found" })), answer: ans, hl: ["lists.pop().unwrap()"], say: `Odgovor je poslednje polje: ${combosN(ans.length)}. U celoj tabeli ih je ${total}, pa je ${total - ans.length} napravljeno samo usput.` });
      return f;
    },
    draw: (f, { target }) => sumView(f, target),
    article: [
      ["Ideja", `
        <p>Ako kombinacija sa zbirom 7 sadrži trojku, skini jednu trojku i ostaje kombinacija sa zbirom 4. Obrnuto, svakoj kombinaciji sa zbirom 4 može da se doda trojka. Veliki zbir se tako svodi na manji, a manji je već rešen.</p>
        <p>To je poznat oblik koji se zove <a href="../../concepts/problem-ranca.html">problem ranca</a>: predmeti su brojevi, a nosivost je traženi zbir. Ovde predmeta ima neograničeno od svake vrste.</p>`],
      ["Zašto brojevi idu u spoljnu petlju", `
        <p>Redosled petlji odlučuje šta se dobija. Kad se prvo ide po brojevima, sve dvojke se dodaju pre prve trojke, pa <code>2+2+3</code> nastaje jednim jedinim putem.</p>
        <p>Da je spolja zbir, a unutra broj, u zbir 7 bi trojka mogla da stigne na <code>2+2</code>, ali i dvojka na <code>2+3</code>. Nastali bi svi redosledi, kao kod grube sile. Takva petlja rešava drugi zadatak, u kom se broje nizovi.</p>`],
      ["Zašto zbir raste", `
        <p>Pri računanju zbira s čita se polje s − x. Kad zbir raste, to polje je u istom prolazu već dopunjeno, pa može da sadrži x. Time se dozvoljava ponavljanje. Kad bi zbir opadao, čitalo bi se stanje pre uvođenja broja x, pa bi svaki broj ušao najviše jednom. To je baš ono što treba u zadatku <a href="../leetcode_0040_combination_sum_2/index.html#tabela">Combination Sum II</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h · D).</b> Svaka kombinacija sa zbirom do traženog napravi se tačno jednom, a pravljenje je kopiranje najviše h brojeva.</p>
        <p><b>Memorija, O(h · D).</b> Sve one ostaju u tabeli do kraja. To je najveća mana: ostala rešenja drže samo jednu kombinaciju u izradi.</p>
        <p>Kad se traži samo <b>broj</b> kombinacija, umesto spiska je u polju jedan broj, i sve postaje O(n · t) za traženi zbir t. Tu je tabela nenadmašna. Ista petlja u testovima proverava koliko rezultata svako rešenje treba da vrati.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Petlja ide po rednom broju <code>i</code>, a ne po samom spisku. Dok traje pozajmica polja <code>lists[sum - step]</code>, u <code>lists[sum]</code> ne može da se piše, jer su oba u istom vektoru. Sa <code>clone()</code> pozajmica se završi pre upisa.</li>
        <li><code>lists.pop().unwrap()</code> iznosi poslednji spisak bez kopiranja. <code>unwrap</code> je bezbedan, jer tabela ima bar dva polja.</li></ul>`],
    ],
  };

  // ---------- 3. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "3. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Biraj samo unapred i stani na vreme", height: HEIGHT,
    time: "O(h · D)", space: "O(h)",
    lead: "Brojevi se sortiraju i biraju samo unapred: posle trojke više ne dolazi dvojka. Čim jedan broj ne staje, ne staje nijedan posle njega.",
    pro: "Kratko, bez skupa i bez tabele", con: "Ne zna unapred da li ostatak može da se popuni, pa ulazi i u uzaludne grane",
    why: [["Prednost", "Svaka kombinacija nastaje samo jednom, a pamti se samo ona u izradi."], ["Mana", "Da ostatak ne može da se složi vidi tek kad do njega stigne."]],
    frames(input) {
      const { candidates, target } = input, nums = asc(candidates), f = [], found = [], chosen = [], levels = [], first = tick();
      let calls = 0;
      const snap = (o) => f.push({ chosen: [...chosen], found: [...found], levels: levels.map((l) => ({ ...l })), nums, ...o });
      snap({ hl: ["candidates.sort_unstable()"], say: `Prvo sortiranje: ${code(nums.join(", "))}. Sve što sledi oslanja se na to da brojevi rastu. Svaki red koji se pojavi ispod trake je jedan poziv rekurzije, a u njemu su brojevi između kojih taj poziv bira.` });
      const extend = (from, left) => {
        calls++;
        if (left === 0) {
          found.push([...chosen]);
          snap({ hit: true, hot: found.length - 1, hl: ["found.push(chosen.clone())"], say: `Traka je puna: ${code(plus(chosen))}. ${first("hit") ? "U rezultat ide <b>kopija</b>, jer se isti spisak odmah zatim menja i koristi za sledeći pokušaj." : "Kopija ide u rezultat."}` });
          return;
        }
        levels.push({ from, at: from, left });
        for (let i = from; i < nums.length; i++) {
          const x = nums[i]; levels.at(-1).at = i;
          if (x > left) {
            const rest = nums.length - i - 1;
            snap({ how: "cut", trial: x, hl: ["if x > left", "break;"], say: `Nedostaje ${left}, a ${x} je više od toga. ${first("cut") ? `${rest ? "Brojevi rastu, pa ni ostali u ovom redu ne staju i ne moraju ni da se pogledaju." : "Posle njega u ovom redu nema ničeg."} Petlja se prekida, i skida se poslednji izabrani broj.` : rest ? "Kraj ovog reda, nazad." : "Nazad."}` });
            break;
          }
          chosen.push(x);
          snap({ hl: ["chosen.push(x)", "extend(&rest[i..], left - x, chosen, found)"], say: chosen.length === 1 && first("one") ? `Uzima se ${x}. Sledeći poziv sme da bira od ${x} pa nadalje, dakle i <b>isti broj još jednom</b>, ali ne i manje.` : i > from && first("next") ? `Sada ${x} umesto ${nums[i - 1]}. Od ovog mesta ${nums[i - 1]} više ne dolazi u obzir: sve kombinacije koje ga na ovom mestu imaju već su isprobane.` : `Uzima se ${x}. ${left - x ? `Nedostaje još ${left - x}.` : "Time je zbir tačan."}` });
          extend(i, left - x); chosen.pop();
        }
        levels.pop();
      };
      extend(0, target);
      f.push({ chosen: [], found, levels: [], nums, hot: true, answer: found, hl: ["extend(&candidates, target, &mut Vec::new(), &mut found)"], say: `Gotovo: ${combosN(found.length)}, a za to ${plural(calls, "je bio potreban", "su bila potrebna", "je bilo potrebno")} ${calls} ${plural(calls, "poziv", "poziva", "poziva")}. Nijedna kombinacija nije napravljena dvaput, pa skup nije potreban. Pozivi koji ne vode nikud su jedini višak.` });
      return f;
    },
    draw: (f, { target }) => [status(f.chosen, target), ...bar(f.chosen, target, { trial: f.trial, state: f.hit ? "found" : "active" }), ...(f.levels.length ? levelRows(f.levels, f.nums, f.how) : f.nums.map((x, i) => mark.cell("l0_" + i, 140 + i * 50, 96, 46, 24, x, { size: 15 }))), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Gruba sila pravi iste brojeve u svim redosledima. Najlakši način da se to izbegne jeste dogovor: kombinacija se uvek piše rastuće. Kad je poslednji izabran broj 3, sledeći može da bude 3 ili veći, ali ne i 2.</p>
        <p>U kodu je to jedan znak: rekurziji se prosledi <code>&rest[i..]</code>, dakle niz od izabranog broja nadalje. Pošto <code>i</code> ostaje u tom delu, isti broj sme da se uzme opet.</p>
        <p>Opšti postupak je opisan na stranici <a href="../../concepts/vracanje-unazad.html">Vraćanje unazad</a>.</p>`],
      ["Dva pravila, dva različita cilja", `
        <ul><li><b>Samo unapred</b> sprečava ponavljanje. Bez njega bi rezultat bio pogrešan.</li>
        <li><b>Prekid kad broj ne staje</b> samo štedi vreme. Bez njega bi rezultat bio isti, ako se pre poziva proveri da li broj staje.</li></ul>
        <p>Prekid važi samo uz sortiran niz. Na primeru <code>[7, 3, 2]</code> i zbiru 5 bi se petlja bez sortiranja zaustavila već na sedmici i ne bi našla <code>2+3</code>. To je najčešća greška u ovom rešenju.</p>`],
      ["Zašto je tačno", `
        <p>Uzmi bilo koju kombinaciju sa tačnim zbirom i napiši je rastuće. Svaki njen broj staje, jer je zbir do njega manji od traženog, i nije manji od prethodnog, pa ga petlja nudi. Dakle, do nje se stiže.</p>
        <p>Rastući zapis je samo jedan, pa se do nje ne može stići drugim putem.</p>`],
      ["Šta ovo rešenje ne vidi", `
        <p>Prekid gleda samo sledeći broj. Za brojeve 2, 4 i 6 i zbir 9 sve izgleda u redu dok ne ostane 1, a onda se vraća i pokušava ponovo. Da nijedan izbor parnih brojeva ne daje neparan zbir, ovo rešenje ne primećuje, pa isproba sve. <a href="#dostizni">Sledeće rešenje</a> rešava upravo to.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h · D).</b> Svaki poziv odgovara jednoj kombinaciji čiji zbir nije veći od traženog, a takvih je D. Petlja u pozivu ili pravi novi poziv ili se prekida, pa se po pozivu ne gubi više od jednog koraka. Kopiranje nađenih dodaje najviše h po kombinaciji.</p>
        <p><b>Memorija, O(h)</b>: spisak u izradi i isto toliko poziva na steku, najviše 20.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&rest[i..]</code> je <a href="../../concepts/isecak.html">isečak</a>: pokazivač i dužina, bez kopiranja brojeva.</li>
        <li><code>&mut Vec&lt;i32></code> se prosleđuje kroz sve pozive, pa postoji samo jedan spisak u izradi. <code>push</code> pre poziva i <code>pop</code> posle njega moraju uvek da idu u paru.</li>
        <li><code>for (i, &x) in rest.iter().enumerate()</code> odmah daje i redni broj i sam broj, bez zvezdice.</li></ul>`],
    ],
  };

  // ---------- 4. dostižni zbirovi ----------
  const reachable = {
    id: "dostizni", tab: "4. Dostižni zbirovi", name: "Dostižni zbirovi", file: "reachable_sums", best: true, technique: ["Backtracking", "Pruning", "Knapsack"], title: "Kreni samo tamo gde rešenja ima", height: HEIGHT,
    time: "O(n · h · K)", space: "O(n + h)",
    lead: "Pre pretrage se za svaki broj izračuna koji zbirovi mogu da se slože od njega i brojeva posle njega. Posle toga se ne ulazi ni u jednu granu koja ne uspeva.",
    pro: "Nijedan poziv nije uzaludan; kad rešenja nema, odgovor stiže odmah", con: "Dodatna tabela, a oslanja se na to da traženi zbir staje u 64 bita",
    why: [["Prednost", "Svaki poziv vodi do bar jedne kombinacije, pa vreme zavisi samo od veličine rezultata."], ["Mana", "Treba razumeti tabelu bitova, a za zbir veći od 63 jedan broj više nije dovoljan."]],
    frames({ candidates, target }) {
      const nums = candidates, n = nums.length, f = [], found = [], chosen = [], first = tick();
      const reach = Array(n + 1).fill(1), mask = 2 ** (target + 1) - 1;
      const sumsOf = (bits) => Array.from({ length: target + 1 }, (_, s) => s).filter((s) => (bits >> s) & 1);
      const base = { found: [], chosen: [] };
      f.push({ ...base, reach: [...reach], from: n, row: n, build: true, hl: ["vec![1_u64; candidates.len() + 1]"], say: "Tabela se puni odozdo. Svaki red je jedan broj tipa <code>u64</code>, a njegov bit s kaže da li zbir s može da se složi od brojeva iz tog reda i svih ispod njega. U poslednjem redu brojeva nema, pa je dostižan samo zbir 0." });
      for (let i = n - 1; i >= 0; i--) {
        const x = nums[i]; let sums = reach[i + 1];
        for (let step = x; step <= target; step *= 2) sums = (sums | (sums << step)) & mask;
        reach[i] = sums;
        f.push({ ...base, reach: [...reach], from: i, row: i, build: true, hl: ["sums |= sums << step", "reach[i] = sums"], say: x > target ? `Broj ${x} je veći od traženog zbira, pa ne dodaje ništa i red je isti kao onaj ispod.` : first("build") ? `Uvodi se ${x}. Svaki zbir iz donjeg reda ostaje, a može i da se uveća za ${x}, i to više puta. Pomeranje svih bitova ulevo za ${x} uveća <b>sve zbirove odjednom</b>. Dostižno je: ${sumsOf(sums).join(", ")}.` : `Uz ${x} je dostižno: ${sumsOf(sums).join(", ")}.` });
      }
      const ok = (reach[0] >> target) & 1;
      const snap = (o) => f.push({ reach, from: 0, chosen: [...chosen], found: [...found], ...o });
      let calls = 0;
      const extend = (from, left) => {
        calls++;
        if (left === 0) {
          found.push([...chosen]);
          snap({ hit: true, hot: found.length - 1, hl: ["found.push(chosen.clone())"], say: `Traka je puna: ${code(plus(chosen))}. ${first("hit") ? "Do ovoga se stiglo bez ijednog promašaja, jer je svaki izbor unapred proveren u tabeli." : "Kopija ide u rezultat."}` });
          return;
        }
        for (let i = from; i < n; i++) {
          const x = nums[i];
          if (!((reach[i] >> left) & 1)) {
            snap({ row: i, ask: [i, left], hl: ["if (reach[i] >> left) & 1 == 0", "break;"], say: `Nedostaje ${left}. U redu broja ${x} je u stubcu ${left} nula: ni on ni brojevi posle njega ne mogu to da slože. ${first("cut") ? "Petlja staje. Obrati pažnju da je ovo pitanje o <b>svim</b> preostalim brojevima odjednom, a ne samo o sledećem." : "Nazad."}` });
            return;
          }
          if (x <= left && (reach[i] >> (left - x)) & 1) {
            chosen.push(x);
            snap({ row: i, ask: [i, left - x], hl: ["(reach[i] >> (left - x)) & 1 == 1", "chosen.push(x)"], say: first("take") ? `Da li uzeti ${x}? Posle njega bi nedostajalo ${left - x}, a u istom redu je u stubcu ${left - x} jedinica. Dakle, ostatak <b>sigurno</b> može da se složi, i poziv neće biti uzaludan.` : `Uzima se ${x}. Ostatak ${left - x} je dostižan.` });
            extend(i, left - x); chosen.pop();
          } else snap({ row: i, trial: x, ask: x <= left ? [i, left - x] : null, hl: ["if x <= left"], say: x > left ? `Broj ${x} ne staje, jer nedostaje samo ${left}. Ovde se petlja <b>ne</b> prekida: niz nije sortiran, a tabela kaže da neki od brojeva posle njega može da pomogne.` : `Posle ${x} bi nedostajalo ${left - x}, a tu je nula. ${first("no") ? "Obično vraćanje unazad bi ovde ušlo u granu i tek kasnije videlo da ne vodi nikud." : "Ta grana se preskače."}` });
        }
      };
      extend(0, target);
      f.push({ reach, from: 0, chosen: [], found, hot: true, answer: found, hl: ["extend(&candidates, &reach, target, &mut Vec::new(), &mut found)"], say: found.length ? `Gotovo: ${combosN(found.length)} u ${calls} ${plural(calls, "pozivu", "poziva", "poziva")}. Svaki je doveo do bar jedne kombinacije.` : `Zbir ${target} nije dostižan, pa je pretraga stala već na prvom pitanju, bez ijednog pokušaja. Rezultat je prazan.` });
      return f;
    },
    draw: (f, { candidates, target }) => [status(f.chosen, target), ...bar(f.chosen, target, { trial: f.trial, state: f.hit ? "found" : "active" }), ...reachTable(f, candidates, target), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Vraćanje unazad greši samo na jedan način: uđe u granu iz koje nema izlaza. Da bi se to izbeglo, pre ulaska treba odgovoriti na pitanje: <b>može li ostatak uopšte da se složi od brojeva koji su još dozvoljeni?</b></p>
        <p>Odgovor zavisi od samo dve stvari: od kog broja se sme birati i koliko nedostaje. To je mala tabela, n + 1 redova i 41 stubac, i može da se izračuna unapred. To je jači oblik <a href="../../concepts/odsecanje.html">odsecanja</a>.</p>`],
      ["Ceo red tabele u jednom broju", `
        <p>Svako polje je samo da ili ne, pa je dovoljan jedan bit. Zbir je najviše 40, dakle ceo red staje u jedan <code>u64</code>. Bit s je 1 ako je zbir s dostižan.</p>
        <p>Dodavanje broja 3 svim zbirovima odjednom je tada jedno <a href="../../concepts/pomeranje-bitova.html">pomeranje</a> za 3 mesta ulevo:</p>
        <pre>zbirovi 0 i 7:         1000 0001
pomereno za 3:    100 0000 1000      zbirovi 3 i 10
zajedno:          100 1000 1001      0, 3, 7 i 10</pre>`],
      ["Zašto se korak udvostručuje", `
        <p>Isti broj sme da se uzme više puta. Moglo bi da se pomera za x onoliko puta koliko primeraka staje, ali ide i brže. Posle prvog pomeranja, za x, pokriveno je 0 ili 1 primerak. Pomeranje za 2x svemu tome doda još dva, pa je pokriveno od 0 do 3. Sledeće, za 4x, daje od 0 do 7. Za zbir 40 i broj 2 su dovoljna pomeranja za 2, 4, 8, 16 i 32, dakle pet umesto dvadeset.</p>
        <p>To je isto <a href="../../concepts/udvostrucavanje.html">udvostručavanje</a> koje ubrzava i stepenovanje.</p>`],
      ["Zašto je tačno", `
        <p>Kombinacije se prave istim pravilom kao u prethodnom rešenju, samo unapred, pa nema ponavljanja. Preskače se samo grana čiji ostatak po tabeli ne može da se složi, a takva ionako ne bi dala ništa. Zato nijedna ne nedostaje.</p>
        <p>Sortiranje ovde nije potrebno. Prekid petlje ne zavisi od toga da brojevi rastu, nego od bita koji govori o svim preostalim brojevima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h · K).</b> Svaki poziv je početak bar jedne od K kombinacija, a svaka ima najviše h početaka. U pozivu petlja pređe najviše n brojeva. Pravljenje tabele dodaje još nekoliko koraka po broju, i jedino to ostaje kad rešenja nema.</p>
        <p>Kod prethodnog rešenja u formuli stoji D, broj svega što ne prelazi zbir. Za parne brojeve i neparan zbir je K = 0, a D može da bude u hiljadama.</p>
        <p><b>Memorija, O(n + h)</b>: po jedan broj za svaki red tabele, i spisak u izradi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1_u64</code> određuje tip celog vektora. Sa <code>i32</code> bi zbir 40 ispao iz opsega.</li>
        <li>Pomeranje ulevo ne prijavljuje bitove koji ispadnu preko 63. To ovde ne smeta, jer zbirovi veći od traženog nisu bitni. Zabranjeno je samo pomeriti <b>za</b> 64 ili više, a korak je najviše 40.</li>
        <li>Redosled uslova <code>x &lt;= left && …</code> je važan. Kad broj ne staje, <code>left - x</code> je negativno, a pomeranje za negativan broj u probnom prevodu prekida program. Operator <code>&&</code> tada desnu stranu i ne računa.</li>
        <li><code>&reach[i..]</code> se seče isto kao <code>&rest[i..]</code>, pa redni broj u oba znači isto.</li></ul>`],
      ["Šta ako zbir nije mali", `
        <p>Za zbir do 127 dovoljno je <code>u64</code> zameniti sa <code>u128</code>. Posle toga red tabele postaje običan niz vrednosti <code>bool</code>, a dodavanje broja petlja po zbirovima. Ideja ostaje ista, samo je priprema skuplja.</p>`],
    ],
  };

  LC.start({
    number: 39, title: "Combination Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/combination-sum/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Izbor stavki do zadatog zbira",
      summary: "Sve kombinacije datih brojeva čiji je zbir jednak traženom, kad isti broj sme da se uzme više puta",
      topics: ["Combinations", "Array", "Bit manipulation"],
      techniques: ["Dynamic programming", "Brute force", "Pruning", "Knapsack", "Recursion", "Doubling", "Backtracking"],
      structures: ["HashSet", "Vec"],
      rust: ["clone", "enumerate", "Slice", "Bit shifts", "push and pop", "rev"],
    },
    input: {
      fields: [{ id: "candidates", label: "candidates", size: 16 }, { id: "target", label: "target", size: 4 }],
      presets: [
        { label: "LeetCode 1: [2,3,6,7]", values: { candidates: "2, 3, 6, 7", target: "7" } },
        { label: "LeetCode 2: [2,3,5]", values: { candidates: "2, 3, 5", target: "8" } },
        { label: "LeetCode 3: nema rešenja", values: { candidates: "2", target: "1" } },
        { label: "Nesortiran ulaz", values: { candidates: "7, 3, 2", target: "10" } },
        { label: "Parni brojevi, neparan zbir", values: { candidates: "2, 4, 6", target: "9" } },
        { label: "Mnogo redosleda", values: { candidates: "2, 3, 4", target: "12" } },
      ],
      parse(v) {
        const read = (t, name) => { if (!/^\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije prirodan broj.`); return +t; };
        const candidates = v.candidates.split(/[\s,;[\]]+/).filter(Boolean).map((t) => read(t, "candidates")), target = read(v.target.trim(), "target");
        if (candidates.length < 1 || candidates.length > 5) throw new Error("candidates: za prikaz treba od 1 do 5 brojeva.");
        if (candidates.some((x) => x < 2 || x > 40)) throw new Error("candidates: brojevi su između 2 i 40.");
        if (new Set(candidates).size < candidates.length) throw new Error("candidates: brojevi moraju da budu različiti.");
        if (target < 1 || target > 12) throw new Error("target: za prikaz treba zbir od 1 do 12.");
        if (all({ candidates, target }).length > 10) throw new Error("Za prikaz je previše kombinacija (najviše 10). Uzmi manji zbir ili manje brojeva.");
        return { candidates, target };
      },
      random(rnd) {
        for (;;) {
          const pool = Array.from({ length: 10 }, (_, i) => i + 2), n = 1 + Math.floor(rnd() * 5);
          const input = { candidates: Array.from({ length: n }, () => pool.splice(Math.floor(rnd() * pool.length), 1)[0]), target: 1 + Math.floor(rnd() * 12) };
          if (all(input).length <= 10) return input;
        }
      },
      /** Nezavisno od scena: svaka je ispravna, nema istih, a broj je onaj iz tabele koja samo broji. */
      valid({ candidates, target }, ans) {
        const ways = [1, ...Array(target).fill(0)];
        for (const x of candidates) for (let s = x; s <= target; s++) ways[s] += ways[s - x];
        return ans.length === ways[target] && new Set(ans.map((c) => plus(asc(c)))).size === ans.length && ans.every((c) => sumOf(c) === target && c.every((x) => candidates.includes(x)));
      },
    },
    scenes: [task, brute, table, back, reachable],
    compare: {
      nLabel: "traženi zbir",
      layouts: [["random", "osam nasumičnih brojeva"], ["dead_end", "nema rešenja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Na osi je traženi zbir, a ne broj brojeva. Svako merenje prolazi kroz 64 različita ulaza, u zasebnom procesu. „Nema rešenja“ su svi umnošci broja 3 do 39, a zbir nije deljiv sa 3. Gruba sila je merena do zbira 26. Pravljenje rezultata se meri, a oslobađanje ne.",
      verdictTitle: "Izabrano: dostižni zbirovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const r = at("random", 40), d = at("dead_end", 40), b = at("random", 26), rows = bench.random;
        const pct = (x) => { const q = x.reachable_sums / x.backtracking; return q > 0.97 && q < 1.03 ? "praktično isto" : q < 1 ? `${Math.round((1 - q) * 100)} % manje` : `${Math.round((q - 1) * 100)} % više`; };
        const lost = rows.filter((x) => x.reachable_sums > x.backtracking * 1.03);
        return `<p>Jedino rešenje čije vreme zavisi od broja nađenih kombinacija, a ne od broja isprobanih. Kad rešenja nema, za zbir 40 traje ${round(d.reachable_sums)} ns, ${round(d.backtracking / d.reachable_sums)} puta kraće od običnog vraćanja unazad. Na nasumičnim brojevima traži ${round(r.reachable_sums)} ns, a obično ${round(r.backtracking)} (${pct(r)}).</p>
        <ul><li><b>Zašto ne obično vraćanje unazad:</b> kraće je za desetak redova i sasvim je dobro rešenje, ali ulazi i u grane koje ne vode nikud, a koliko ih je zavisi od ulaza. ${lost.length ? `Za male zbirove je ipak brže, jer ne pravi tabelu: ${lost.map((x) => `za zbir ${x.n} traži ${round(x.backtracking)} prema ${round(x.reachable_sums)} ns`).join(", ")}.` : "U merenju nije bilo brže ni za jedan zbir."}</li>
        <li><b>Zašto ne tabela po zbiru:</b> za zbir 40 je ${round(r.sum_table / r.reachable_sums)} puta sporija, a kad rešenja nema ${round(d.sum_table / d.reachable_sums)} puta. Pravi spiskove koje niko ne traži.</li>
        <li><b>Zašto ne gruba sila:</b> već za zbir 26 je ${round(b.brute_force / b.reachable_sums)} puta sporija, i odnos se sa zbirom naglo pogoršava.</li></ul>`;
      },
      article: [
        ["Ista pretraga, sve manje uzaludnog rada", `
          <p>Tri od četiri rešenja popunjavaju istu traku. Razlikuju se po tome šta znaju pre nego što uzmu broj:</p>
          <ul><li>gruba sila zna samo da li broj staje;</li>
          <li>vraćanje unazad zna i koji brojevi više ne dolaze u obzir, pa ne ponavlja;</li>
          <li>dostižni zbirovi znaju i da li ostatak može da se složi, pa ne promašuju.</li></ul>
          <p>Tabela po zbiru ide obrnuto, od praznog ka punom. Ona ne zna šta je na kraju potrebno, pa pravi sve.</p>`],
        ["Zašto izbor nije obično vraćanje unazad", `
          <p>Na većini stranica o ovom zadatku konačno rešenje je treće. Ono je tačno i lako se pamti, a na razgovoru za posao je dobar prvi odgovor. Ovde se bira po složenosti u najgorem slučaju, a tu je razlika stvarna: vreme trećeg raste sa D, a četvrtog sa K, koje je po uslovu zadatka manje od 150.</p>
          <p>Cena su tabela od najviše 31 broja i jedan uslov više. Kad zbir ne bi bio ograničen, ta tabela bi rasla sa njim, pa bi odluka mogla da bude drugačija.</p>`],
        ["Kako čitati grafikon", `
          <p>U rasporedu „nema rešenja“ linija izabranog rešenja je skoro ravna: ono uradi samo pripremu, a ona ne zavisi mnogo od zbira. Linije ostalih rastu, jer sve više kombinacija staje ispod zbira, a nijedna ga ne pogađa.</p>
          <p>Kod nasumičnih brojeva su treće i četvrto blizu. Tamo rešenja ima dosta, a nužni posao, kopiranje kombinacija u rezultat, isti je za oba.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju sve kombinacije, a zbir je mali:</b> dostižni zbirovi.</li>
          <li><b>Zbir je ogroman ili brojevi nisu celi:</b> vraćanje unazad, jer mu ne treba tabela.</li>
          <li><b>Treba samo koliko ih ima, ili koliko najmanje brojeva treba:</b> tabela po zbiru, sa brojem umesto spiska.</li>
          <li><b>Provera ostalih na malim ulazima:</b> gruba sila.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uzmi ili preskoči.</b> Umesto petlje svaki poziv ima dva izbora: uzmi trenutni broj i ostani na njemu, ili pređi na sledeći. To je isto vraćanje unazad, samo drugačije zapisano, a stek može da bude dublji za n poziva.</li>
          <li><b>Rekurzija sa pamćenjem spiskova.</b> Za svaki par (broj, ostatak) pamti gotove nastavke. To je tabela po zbiru, računata po potrebi, sa još više kopiranja.</li>
          <li><b>Vraćanje kroz tabelu po zbiru.</b> Tabela čuva samo da ili ne, a kombinacije se čitaju unazad od traženog zbira. Upravo je to četvrto rešenje, sa redovima spakovanim u bitove.</li></ul>`],
      ],
    },
  });
})();
