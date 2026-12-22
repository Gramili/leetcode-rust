// Combination Sum II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  /** Sve različite kombinacije, svaka rastuće. Nezavisno od scena: bira se koliko primeraka svake vrednosti. */
  const solve = (nums, left, values = [...new Set(nums)].sort((a, b) => a - b)) => {
    if (left === 0) return [[]];
    if (!values.length) return [];
    const [x, ...rest] = values, have = nums.filter((v) => v === x).length, out = [];
    for (let k = Math.min(have, Math.floor(left / x)); k >= 0; k--) out.push(...solve(nums, left - k * x, rest).map((r) => [...Array(k).fill(x), ...r]));
    return out;
  };

  // ---------- 0. zadatak ----------
  const row = (nums, state, y = 106) => nums.map((x, i) => mark.cell("n" + i, 300 - (nums.length * 60 - 8) / 2 + i * 60, y, 52, 44, x, { size: 20, state: state(i) }));
  /** Mesta u nizu na kojima stoje brojevi kombinacije; second traži drugi primerak, ako ga ima. */
  const places = (nums, combo, second) => {
    const used = [];
    for (const x of combo) { const at = nums.map((v, i) => i).filter((i) => nums[i] === x && !used.includes(i)); used.push(second ? at.at(-1) : at[0]); }
    return used;
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT,
    lead: "Dat je niz brojeva i traženi zbir <code>target</code>. Vrati sve <b>različite</b> kombinacije sa tačno tim zbirom. Svaki broj iz niza sme da se uzme najviše jednom, ali u nizu može da bude jednakih.",
    frames({ candidates, target }) {
      const sols = solve(candidates, target), f = [], twice = [...new Set(candidates.filter((x, i) => candidates.indexOf(x) !== i))];
      const twin = sols.find((c) => String([...places(candidates, c)].sort()) !== String([...places(candidates, c, true)].sort()));
      f.push({ chosen: [], at: [], found: [], say: `U nizu ${plural(candidates.length, "je", "su", "je")} ${candidates.length} ${plural(candidates.length, "broj", "broja", "brojeva")}, a traži se zbir ${target}. Svako mesto u nizu je jedan komad i može da se potroši samo jednom. ${twice.length ? `Vrednosti kojih ima više: ${twice.join(", ")}.` : "Svi su ovde različiti."}` });
      if (twin) {
        f.push({ chosen: twin, at: places(candidates, twin), found: [twin], hot: 0, say: `Na primer ${code(plus(twin))}. Istaknuta su mesta sa kojih su brojevi uzeti.` });
        f.push({ chosen: twin, at: places(candidates, twin, true), found: [twin], bad: true, say: `Ista kombinacija može da se uzme i sa <b>drugih mesta</b>. Vrednosti su iste, pa je to i dalje ${code(plus(twin))} i ne sme da se pojavi još jednom. U tome je cela težina ovog zadatka.` });
      }
      sols.forEach((c, k) => { if (c !== twin || k) f.push({ chosen: c, at: places(candidates, c), found: sols.slice(0, k + 1), hot: k, say: `Kombinacija ${code(plus(c))} ima tačan zbir.${new Set(c).size < c.length ? " Jednake vrednosti smeju da stoje zajedno, jer su to različiti komadi iz niza." : ""}` }); });
      f.push({ chosen: [], at: [], found: sols, hot: true, answer: sols, say: sols.length ? `Ukupno ${plural(sols.length, "postoji", "postoje", "postoji")} ${combosN(sols.length)}. Redosled nije propisan, ali nijedna ne sme da se ponovi.` : `Nijedan izbor ne daje tačno ${target}, pa je rezultat prazan spisak.` });
      return f;
    },
    draw: (f, { candidates, target }) => [status(f.chosen, target), ...bar(f.chosen, target, { state: f.bad ? "compare" : "found" }), ...row(candidates, (i) => (f.at.includes(i) ? (f.bad ? "compare" : "active") : "idle")), ...foundList(f.found, f.hot)],
    article: [
      ["Zadatak svojim rečima", `
        <p>U džepu su kovanice. Na koje sve načine od njih može da se plati tačan iznos? Svaka kovanica se troši jednom. Dve kovanice od jednog dinara su zamenljive, pa nije važno koja je od njih upotrebljena.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>candidates = [10,1,2,7,6,1,5], target = 8  ->  [[1,1,6],[1,2,5],[1,7],[2,6]]
candidates = [2,5,2,1,2],      target = 5  ->  [[1,2,2],[5]]</pre>`],
      ["Razlika u odnosu na prethodni zadatak", `
        <p>U zadatku <a href="../leetcode_0039_combination_sum/index.html">Combination Sum</a> su brojevi različiti i svaki sme da se troši bez ograničenja. Ovde je obrnuto: svaki komad jednom, a vrednosti mogu da se ponavljaju. Zbog toga se menjaju dve stvari:</p>
        <ul><li>posle izabranog broja se nastavlja od <b>sledećeg</b> mesta, a ne od istog;</li>
        <li>pojavljuje se nov izvor ponavljanja: jednake vrednosti na različitim mestima.</li></ul>`],
      ["Zamka sa duplikatima", `
        <p>Dve česte greške idu u suprotnim smerovima:</p>
        <ul><li><b>Ništa se ne preduzme.</b> Za niz sa dve jedinice i zbir 8 kombinacija <code>1+7</code> izlazi dvaput, po jednom za svaku jedinicu.</li>
        <li><b>Duplikati se izbace iz ulaza.</b> Tada nestane <code>1+1+6</code>, koja je ispravna, jer jedinice zaista ima dve.</li></ul>
        <p>Pravilo mora da razlikuje „ista vrednost u kombinaciji“, što je dozvoljeno, od „ista vrednost na istom mestu u kombinaciji, još jednom“, što nije.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Brojeva je od 1 do 100, a vrednosti su od 1 do 50.</b> Svih podskupova je 2<sup>100</sup>, pa nabrajanje ne dolazi u obzir.</li>
        <li><b>Traženi zbir je od 1 do 30.</b> Kombinacija zato ima najviše 30 brojeva, a svi veći od 30 su suvišni.</li>
        <li><b>Nema nule ni negativnih.</b> Zbir dodavanjem samo raste.</li></ul>
        <p>Zadatak ovde ne obećava da je rezultat mali.</p>`],
      ["Oznake za složenost", `
        <ul><li><b>n</b> je dužina niza;</li>
        <li><b>h</b> je dužina najduže moguće kombinacije, ovde najviše 30;</li>
        <li><b>K</b> je broj različitih kombinacija sa tačnim zbirom, dakle veličina rezultata;</li>
        <li><b>D</b> je broj različitih kombinacija čiji zbir <b>nije veći</b> od traženog, računajući i one koje ne mogu da se dopune.</li></ul>`],
      ["Četiri puta do istog spiska", `
        <ol><li>gruba sila: svi podskupovi, pa skup;</li>
        <li>tabela po zbiru: grupa po grupa jednakih brojeva;</li>
        <li>vraćanje unazad koje jednaku vrednost preskače;</li>
        <li>dostižni zbirovi: isto to, ali bez ijedne uzaludne grane.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const CAP = 20;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svi podskupovi, pa skup", height: HEIGHT,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Svaki broj je ili uzet ili nije, pa podskupova ima 2ⁿ. Redni broj podskupa, zapisan binarno, kaže koji su uzeti. Oni sa tačnim zbirom idu u skup.",
    pro: "Nema rekurzije ni pravila koje se može pogrešiti", con: "Svaki novi broj u nizu udvostručuje posao; za n = 100 nikad ne završava",
    why: [["Prednost", "Ispravnost se vidi na prvi pogled, pa je dobra za proveru ostalih."], ["Mana", "Ne poštuje ograničenja zadatka: upotrebljiva je do dvadesetak brojeva."]],
    frames({ candidates, target }) {
      const nums = asc(candidates), n = nums.length, total = 2 ** n, f = [], found = [], keys = new Set(), log = [], first = tick();
      const pick = (mask) => nums.filter((_, i) => (mask >> i) & 1);
      const bits = (mask) => mask.toString(2).padStart(n, "0");
      const snap = (o) => f.push({ nums, chosen: [], found: [...found], log: [...log], mask: 0, ...o });
      snap({ done: 0, hl: ["for mask in 1_u128..1 << candidates.len()"], say: `Brojeva je ${n}, a svaki je uzet ili nije, pa podskupova ima 2 na ${n}, to jest ${total}. Redni broj podskupa je ujedno i spisak: cifra 1 na mestu i znači da je uzet broj sa mesta i, računajući zdesna.` });
      let hits = 0;
      for (let mask = 1; mask < total;) {
        const chosen = pick(mask), s = sumOf(chosen);
        if (s !== target) {
          let end = mask + 1;
          while (end < total && sumOf(pick(end)) !== target) end++;
          if (hits < CAP) snap({ mask, chosen: s < target ? chosen : [], done: end - 1, note: end - mask > 1 ? `podskupovi ${mask} – ${end - 1}` : `podskup ${mask} = ${bits(mask)}`, hl: [".filter(|&(i, _)| (mask >> i) & 1 == 1)"], say: end - mask > 1 ? `${end - mask} ${plural(end - mask, "podskup", "podskupa", "podskupova")} zaredom ${plural(end - mask, "nema", "nemaju", "nema")} zbir ${target}. Istaknut je prvi od njih, ${code(plus(chosen))}, sa zbirom ${s}. ${first("many") ? "Ovde su skupljeni u jedan korak, ali program svaki od njih napravi i sabere." : ""}` : `Podskup ${code(plus(chosen))} ima zbir ${s}, pa se odbacuje.` });
          mask = end; continue;
        }
        const key = plus(chosen), dup = keys.has(key);
        hits++;
        if (!dup) { keys.add(key); found.push(chosen); }
        if (log.length < CAP) log.push({ text: `${bits(mask)}: ${key}`.length > 16 ? key : `${bits(mask)}: ${key}`, state: dup ? "compare" : "found" });
        if (hits <= CAP) snap({ mask, chosen, hit: true, done: mask, hot: found.findIndex((c) => plus(c) === key), note: `podskup ${mask} = ${bits(mask)}`, hl: ["chosen.iter().sum::<i32>() == target", "found.insert(chosen)"], say: dup ? `Zbir je tačan, ali ${code(key)} već postoji. ${first("dup") ? "Ovo je drugi podskup, sa drugim primerkom istog broja, a vrednosti su iste. Skup ga ne primi." : "Skup ga ne primi."}` : `Zbir je tačno ${target}, pa ${code(key)} ide u skup. ${first("hit") ? "Niz je sortiran pre petlje, pa je i svaki podskup sortiran. Bez toga skup ne bi prepoznao iste kombinacije." : ""}` });
        mask++;
      }
      snap({ done: total - 1, hot: true, answer: found, hl: ["found.into_iter().collect()"], say: `${hits > CAP ? "Prikazan je samo početak. " : ""}Pregledano je svih ${total - 1} nepraznih podskupova. Tačan zbir ${plural(hits, "ima", "imaju", "ima")} ${hits}, a različitih kombinacija je ${found.length}.` });
      return f;
    },
    draw: (f, { target }) => [label("count", 300, 24, `pregledano: ${f.done} od ${2 ** f.nums.length - 1}`, "middle"), ...bar(f.chosen, target, { state: f.hit ? "found" : "active" }), ...f.nums.map((x, i) => mark.cell("n" + i, X0 + i * 46, 92, 42, 30, x, { size: 17, state: (f.mask >> i) & 1 ? "active" : "idle" })), ...(f.note ? [mark.text("note", 590, 113, f.note, { anchor: "end", cls: "strong", size: 14 })] : []), ...tries(f.log), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Pošto svaki broj može da se uzme najviše jednom, kombinacija je isto što i podskup mesta u nizu. Podskupova ima konačno mnogo, pa mogu redom da se provere svi.</p>
        <p>Nabrajaju se brojanjem: binarni zapis rednog broja ima po jednu cifru za svako mesto. Broj 5 je <code>101</code>, dakle uzeti su prvi i treći broj.</p>`],
      ["Zašto je tačno", `
        <p>Svaki podskup ima svoj redni broj, pa nijedan ne promakne. Ponavljanje rešava skup: pošto je niz sortiran, dva podskupa sa istim vrednostima daju potpuno isti spisak.</p>`],
      ["Gde se gubi vreme", `
        <p>Zbir se računa iznova za svaki podskup, iako se susedni razlikuju malo. Još je gore što se ne vidi kad je posao uzaludan: ako su uzeti 7 i 6, a traži se 8, propali su i svi podskupovi koji sadrže to dvoje. Njih je četvrtina od ukupnog broja, a program ih sve pravi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2<sup>n</sup>).</b> Za 18 brojeva to je 262.144 podskupa. Za 100 brojeva, koliko zadatak dozvoljava, bilo bi ih oko 10<sup>30</sup>. Ni milijardu podskupova u sekundi tu ne pomaže: trebalo bi više vremena nego što postoji svemir.</p>
        <p>Ovo rešenje dakle <b>ne poštuje ograničenja zadatka</b>. Tu je kao polazna tačka i kao provera ostalih na kratkim nizovima.</p>
        <p><b>Memorija, O(n)</b> bez skupa: samo trenutni podskup.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>1_u128</code>: sa 100 brojeva redni broj ima 100 cifara, pa <code>u64</code> nije dovoljan. Rešenje tada ne bi završilo, ali bar ne bi računalo pogrešno.</li>
        <li><code>filter</code> dobija referencu na par <code>(i, &x)</code>, pa obrazac <code>|&(i, _)|</code> odmah vadi redni broj.</li>
        <li><code>sum::&lt;i32>()</code> traži da se tip rezultata napiše, jer se iz poređenja ne može pouzdano zaključiti.</li></ul>`],
    ],
  };

  // ---------- 2. tabela po zbiru ----------
  const table = {
    id: "tabela", tab: "2. Tabela po zbiru", name: "Tabela po zbiru", file: "sum_table", title: "Grupa po grupa, zbirovi naniže", height: 296,
    time: "O(h · D)", space: "O(h · D)",
    lead: "Za svaki zbir se čuva spisak kombinacija. Jednaki brojevi se uvode zajedno, kao grupa: kombinaciji se dodaje jedan, dva ili više primeraka odjednom.",
    pro: "Bez rekurzije i bez skupa, a duplikati nestaju sami od sebe", con: "Pravi i čuva kombinacije za sve manje zbirove",
    why: [["Prednost", "Kad se pita koliko primeraka uzeti, a ne koji, ponavljanje nema odakle da nastane."], ["Mana", "Većina napravljenih spiskova nikad ne stigne u rezultat."]],
    frames({ candidates, target }) {
      const nums = asc(candidates), lists = Array.from({ length: target + 1 }, () => []), f = [], first = tick();
      lists[0].push([]);
      const snap = (o) => f.push({ nums, counts: lists.map((l) => l.length), sources: [], left: [], right: [], ...o });
      snap({ to: 0, hl: ["lists[0].push(Vec::new())"], say: "Polje s čuva sve kombinacije sa zbirom s. Na početku postoji samo zbir 0, i to na jedan način: ne uzeti ništa. Niz je sortiran, pa su jednaki brojevi jedan do drugog." });
      for (let a = 0; a < nums.length;) {
        const x = nums[a]; let b = a; while (nums[b] === x) b++;
        const size = b - a, group = [a, b];
        let made = 0;
        if (x > target) { snap({ group: [a, nums.length], hl: ["for sum in (x..=target).rev()"], say: `${x === nums.at(-1) ? `Broj ${x} je veći` : `Brojevi od ${x} nadalje su veći`} od traženog zbira ${target}, pa petlja nema nijedan korak.` }); break; }
        for (let s = target; s >= x; s--) {
          const old = lists[s].length, left = [], sources = [];
          for (let k = 1; k <= Math.min(size, Math.floor(s / x)); k++) {
            const from = lists[s - k * x];
            if (from.length) sources.push(s - k * x);
            for (const c of from) { const more = Array(k).fill(x); left.push({ text: `${plus(c)}  | +${more.join("+")}`, state: "compare" }); lists[s].push([...c, ...more]); }
          }
          if (!left.length) continue;
          made += left.length;
          snap({ group, to: s, sources, left, leftTitle: `iz ${sources.length === 1 ? "zbira" : "zbirova"} ${sources.join(", ")}, dodaj ${x}`, rightTitle: `zbir ${s}`, right: lists[s].map((c, k) => ({ text: plus(c), state: k < old ? "seen" : "found" })),
            hl: ["for times in 1..=group.len().min(sum / x)", "lists[sum].push(longer)"],
            say: first("step") ? `Zbir ${s} nastaje od ${sources.join(" i ")} kad se doda ${x}. Zbirovi se obilaze od najvećeg ka najmanjem, pa manji još <b>nemaju</b> ništa iz ove grupe. Zato se ne može desiti da se ista grupa upotrebi dvaput.` : size > 1 && sources.length > 1 && first("group") ? `Grupa ima ${size} ${plural(size, "primerak", "primerka", "primeraka")} broja ${x}, pa zbir ${s} može da nastane od manjeg zbira uz jedan primerak ili uz više njih odjednom. Pitanje je samo <b>koliko</b> ih se uzima, a ne koji, i zato se ništa ne ponavlja.` : `Zbir ${s}: ${plural(left.length, "dodaje se", "dodaju se", "dodaje se")} ${combosN(left.length)}.` });
        }
        snap({ group, hl: ["for group in candidates.chunk_by(|a, b| a == b)"], say: `${size > 1 ? `Grupa od ${size} ${plural(size, "broja", "broja", "brojeva")} ${x} je obrađena` : `Broj ${x} je obrađen`}, sa ${made} ${plural(made, "novom kombinacijom", "nove kombinacije", "novih kombinacija")}.` });
        a = b;
      }
      const ans = lists[target].map((c) => [...c]), total = lists.reduce((s, l) => s + l.length, 0);
      snap({ to: target, all: true, rightTitle: `zbir ${target}`, right: ans.map((c) => ({ text: plus(c), state: "found" })), answer: ans, hl: ["lists.pop().unwrap()"], say: `Odgovor je poslednje polje: ${combosN(ans.length)}. U celoj tabeli ih je ${total}, pa je ${total - ans.length} napravljeno samo usput.` });
      return f;
    },
    draw: (f, { target }) => sumView(f, target),
    article: [
      ["Ideja", `
        <p>Kao u prethodnom zadatku, kombinacija sa većim zbirom nastaje od one sa manjim. Ovo je <a href="../../concepts/problem-ranca.html">problem ranca</a> u kom svakog predmeta ima ograničen broj.</p>
        <p>Jednaki brojevi se ne posmatraju pojedinačno. Umesto „da li uzeti prvu jedinicu, da li uzeti drugu“, pita se „koliko jedinica uzeti: nijednu, jednu ili dve“. Kombinacija sa dve jedinice tada nastaje na samo jedan način.</p>`],
      ["Zašto zbir opada", `
        <p>Za zbir s se čita polje s − x. Kad se ide od najvećeg zbira naniže, to polje još nije menjano u ovom krugu, pa u njemu nema broja x. Kombinacija zato dobije tačno onoliko primeraka koliko se upravo dodaje.</p>
        <p>Kad bi zbir rastao, u polju s − x bi već bilo kombinacija sa x, pa bi se isti komad potrošio više puta. U zadatku <a href="../leetcode_0039_combination_sum/index.html#tabela">Combination Sum</a> je to upravo ono što se želi, i jedina je suštinska razlika između dve tabele.</p>`],
      ["Zašto je tačno", `
        <p>Svaka kombinacija je potpuno određena time koliko primeraka ima svake vrednosti. Grupe se obrađuju jedna po jedna, a za svaku se isproba svaki moguć broj primeraka. Nema dva puta do istog niza odluka, pa ni ponavljanja, i nema odluke koja je izostavljena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(h · D).</b> Svaka kombinacija sa zbirom do traženog napravi se jednom, kopiranjem najviše h brojeva.</p>
        <p><b>Memorija, O(h · D)</b>, jer sve ostaju u tabeli. Za 100 nasumičnih brojeva i zbir 30 u tabeli su i svi spiskovi za zbirove od 1 do 29, koji se na kraju bace.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/chunk-by.html"><code>chunk_by</code></a> deli isečak na uzastopne grupe. Jednaki brojevi su uzastopni samo ako je niz sortiran.</li>
        <li><code>(x..=target).rev()</code> ide naniže. Opseg <code>target..=x</code> bi bio prazan, bez ikakvog upozorenja.</li>
        <li><code>extend_from_slice(&group[..times])</code> dopisuje prvih <code>times</code> primeraka. Svi su jednaki, pa je svejedno koji.</li></ul>`],
    ],
  };

  // ---------- zajednički tok dva vraćanja unazad ----------
  const back = {
    id: "vracanje", tab: "3. Preskakanje jednakih", name: "Vraćanje unazad", file: "skip_duplicates", title: "Ista vrednost, isto mesto: preskoči", height: 324,
    time: "O(n · D)", space: "O(h)",
    lead: "Brojevi se sortiraju i biraju samo unapred, a svaki se troši jednom. Kad je broj jednak prethodnom u istoj petlji, preskače se, jer bi dao iste kombinacije.",
    pro: "Kratko, bez skupa, i jedan uslov rešava sve duplikate", con: "Ulazi i u grane iz kojih se zbir ne može složiti",
    why: [["Prednost", "Ponovljena kombinacija uopšte ne nastane, pa nema šta da se izbacuje."], ["Mana", "Uslov i > 0 je lako pogrešiti, a uzaludne grane ostaju."]],
    frames({ candidates, target }) {
      const nums = asc(candidates), n = nums.length, f = [], found = [], chosen = [], levels = [], first = tick();
      let calls = 0, skipped = 0;
      const snap = (o) => f.push({ chosen: [...chosen], found: [...found], levels: levels.map((l) => ({ ...l })), nums, ...o });
      snap({ hl: ["candidates.sort_unstable()"], say: `Prvo sortiranje: ${code(nums.join(", "))}. Sada su jednaki brojevi jedan do drugog, a kad jedan ne staje, ne staje nijedan posle njega. Svaki red ispod trake je jedan poziv rekurzije, a u njemu su brojevi između kojih taj poziv bira.` });
      const extend = (from, left) => {
        calls++;
        if (left === 0) {
          found.push([...chosen]);
          snap({ hit: true, hot: found.length - 1, hl: ["found.push(chosen.clone())"], say: `Traka je puna: ${code(plus(chosen))}. ${first("hit") ? "U rezultat ide kopija, jer se isti spisak odmah zatim menja." : "Kopija ide u rezultat."}` });
          return;
        }
        if (from === n) { if (first("end")) snap({ bad: true, hl: ["for (i, &x) in rest.iter().enumerate()"], say: `Nedostaje još ${left}, a brojeva više nema. Petlja nema nijedan korak, pa se poziv odmah vraća.` }); return; }
        levels.push({ from, at: from, left });
        for (let i = from; i < n; i++) {
          const x = nums[i]; levels.at(-1).at = i;
          if (x > left) {
            snap({ how: "cut", trial: x, hl: ["if x > left", "break;"], say: `Nedostaje ${left}, a ${x} je više od toga. ${first("cut") ? `${i < n - 1 ? "Brojevi rastu, pa ne staje ni ostatak reda. " : ""}Petlja se prekida, i skida se poslednji izabrani broj.` : "Nazad."}` });
            break;
          }
          if (i > from && x === nums[i - 1]) {
            skipped++;
            snap({ how: "skip", hl: ["if i > 0 && x == rest[i - 1]", "continue;"], say: first("skip") ? `Opet ${x}, a ${x} je na <b>ovom istom mestu</b> u kombinaciji upravo isprobano. Prethodni primerak je imao iste brojeve desno od sebe, i još ovaj, pa je našao sve što bi i ovaj našao. Zato se preskače.` : `Još jedno ${x} na istom mestu, preskače se.` });
            continue;
          }
          chosen.push(x);
          const twin = i === from && i > 0 && nums[i - 1] === x && chosen.at(-2) === x;
          snap({ hl: ["chosen.push(x)", "extend(&rest[i + 1..], left - x, chosen, found)"], say: twin && first("twin") ? `Uzima se i drugi primerak broja ${x}. On <b>nije</b> preskočen, iako je jednak prethodnom: u ovom redu je prvi, a prvi u redu se uvek proba. Uslov <code>i > 0</code> služi baš tome.` : first("one") ? `Uzima se ${x}. Sledeći poziv bira samo od brojeva <b>posle</b> njega, jer se svaki komad troši jednom.` : `Uzima se ${x}. ${left - x ? `Nedostaje još ${left - x}.` : "Time je zbir tačan."}` });
          extend(i + 1, left - x); chosen.pop();
        }
        levels.pop();
      };
      extend(0, target);
      f.push({ chosen: [], found, levels: [], nums, hot: true, answer: found, hl: ["extend(&candidates, target, &mut Vec::new(), &mut found)"], say: `Gotovo: ${combosN(found.length)} u ${calls} ${plural(calls, "pozivu", "poziva", "poziva")}. ${skipped ? `Jednak broj je preskočen ${skipped} ${plural(skipped, "put", "puta", "puta")}, pa ponavljanja nije ni bilo.` : "Nijedan broj nije morao da se preskoči."}` });
      return f;
    },
    draw: (f, { target }) => [status(f.chosen, target), ...bar(f.chosen, target, { trial: f.trial, state: f.hit ? "found" : f.bad ? "compare" : "active" }), ...(f.levels.length ? levelRows(f.levels, f.nums, f.how) : f.nums.map((x, i) => mark.cell("l0_" + i, 140 + i * 50, 96, 46, 24, x, { size: 15 }))), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Osnova je ista kao u zadatku <a href="../leetcode_0039_combination_sum/index.html#vracanje">Combination Sum</a>: biraj rastuće i stani kad broj ne staje. Razlika je u jednom znaku: rekurziji se prosledi <code>&rest[i + 1..]</code>, a ne <code>&rest[i..]</code>, pa izabrani komad više nije u ponudi.</p>
        <p>Ostaje pitanje jednakih vrednosti, i njega rešava jedan uslov u petlji.</p>`],
      ["Zašto se jednak broj preskače", `
        <p>Petlja u jednom pozivu bira šta dolazi na <b>jedno određeno mesto</b> u kombinaciji, dok je sve pre njega utvrđeno. Neka su tu dve jedinice jedna do druge. Prva jedinica desno od sebe ima sve što ima i druga, i još samu drugu jedinicu. Zato je svaka kombinacija sa drugom jedinicom na tom mestu već nađena preko prve.</p>
        <p>Obrnuto ne važi, pa se preskače druga, a nikako prva. Preko prve se nalazi i <code>1+1+6</code>, a preko druge to ne bi bilo moguće.</p>`],
      ["Zašto uslov glasi i > 0", `
        <p>Broj <code>i</code> se računa od početka isečka <code>rest</code>, dakle od prvog broja koji ovaj poziv sme da uzme. Za prvi broj je <code>i = 0</code> i on se nikad ne preskače, čak ni kad je jednak onom koji je izabran u prethodnom pozivu. To je drugo mesto u kombinaciji, i tu ista vrednost sme da stoji.</p>
        <p>Ko radi sa celim nizom i početkom <code>start</code> umesto sa isečkom, mora da napiše <code>i > start</code>. Sa <code>i > 0</code> bi tada nestale sve kombinacije sa ponovljenom vrednošću. Isečak tu grešku isključuje. Više na stranici <a href="../../concepts/preskakanje-duplikata.html">Preskakanje duplikata</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · D).</b> Poziva ima koliko i različitih kombinacija sa zbirom do traženog. U svakom petlja može da pređe n brojeva, jer se preko jednakih prelazi jedan po jedan. Za 100 jednakih brojeva svaki poziv pregleda skoro ceo ostatak niza.</p>
        <p><b>Memorija, O(h)</b>: spisak u izradi i isto toliko poziva, najviše 30.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&rest[i + 1..]</code> je dozvoljeno i za poslednji broj: isečak koji počinje tačno na kraju je prazan, a ne greška.</li>
        <li>Kod uslova <code>i > 0 && x == rest[i - 1]</code> se desna strana ne računa za <code>i = 0</code>. Obrnut redosled bi prekinuo program, jer <code>0 - 1</code> ne postoji za <code>usize</code>.</li>
        <li><code>continue</code> preskače samo ovaj broj, a <code>break</code> i sve posle njega. Zamena ta dva menja rezultat.</li></ul>`],
    ],
  };

  // ---------- 4. dostižni zbirovi ----------
  const reachable = {
    id: "dostizni", tab: "4. Dostižni zbirovi", name: "Dostižni zbirovi", file: "reachable_sums", best: true, technique: ["Backtracking", "Pruning", "Knapsack", "Skipping duplicates"], title: "Bez duplikata i bez uzaludnih grana", height: 356,
    time: "O(n · h · K)", space: "O(n + h)",
    lead: "Isto vraćanje unazad, ali se pre pretrage za svako mesto u nizu izračuna koji zbirovi mogu da se slože od brojeva od tog mesta do kraja. U granu se ulazi samo ako ostatak može da se složi.",
    pro: "Nijedan poziv nije uzaludan; kad rešenja nema, pretraga i ne počne", con: "Dodatna tabela, a oslanja se na to da traženi zbir staje u 64 bita",
    why: [["Prednost", "Samo jedan uslov i jedna kratka petlja više, a vreme zavisi od veličine rezultata."], ["Mana", "Za zbir veći od 63 jedan broj po redu tabele više nije dovoljan."]],
    frames({ candidates, target }) {
      const nums = asc(candidates), n = nums.length, f = [], found = [], chosen = [], first = tick();
      const reach = Array(n + 1).fill(1), mask = 2 ** (target + 1) - 1;
      const sumsOf = (bits) => Array.from({ length: target + 1 }, (_, s) => s).filter((s) => (bits >> s) & 1);
      const base = { nums, found: [], chosen: [] };
      f.push({ ...base, reach: [...reach], from: n, row: n, build: true, hl: ["vec![1_u64; candidates.len() + 1]"], say: "Niz je sortiran, a tabela se puni odozdo. Svaki red je jedan broj tipa <code>u64</code>, a njegov bit s kaže da li zbir s može da se složi od broja u tom redu i svih ispod njega. U poslednjem redu brojeva nema, pa je dostižan samo zbir 0." });
      for (let i = n - 1; i >= 0; i--) {
        const x = nums[i], sums = x > target ? reach[i + 1] : (reach[i + 1] | (reach[i + 1] << x)) & mask;
        reach[i] = sums;
        f.push({ ...base, reach: [...reach], from: i, row: i, build: true, hl: ["reach[i] = reach[i + 1] | (reach[i + 1] << x)"], say: x > target ? `Broj ${x} je veći od traženog zbira, pa ne dodaje nijedan zbir do ${target}.` : first("build") ? `Uvodi se ${x}. Bez njega ostaju svi zbirovi iz donjeg reda, a sa njim svaki od njih postaje za ${x} veći. Pomeranje bitova ulevo to uradi za <b>sve zbirove odjednom</b>. Pomera se samo jednom, jer se svaki komad troši jednom.` : `Uz ${x} je dostižno: ${sumsOf(sums).join(", ")}.` });
      }
      const snap = (o) => f.push({ nums, reach, from: 0, chosen: [...chosen], found: [...found], ...o });
      let calls = 0;
      const extend = (from, left) => {
        calls++;
        if (left === 0) {
          found.push([...chosen]);
          snap({ hit: true, hot: found.length - 1, hl: ["found.push(chosen.clone())"], say: `Traka je puna: ${code(plus(chosen))}. ${first("hit") ? "Svaki izbor do nje je unapred proveren u tabeli, pa promašaja nije bilo." : "Kopija ide u rezultat."}` });
          return;
        }
        for (let i = from; i < n; i++) {
          const x = nums[i];
          if (!((reach[i] >> left) & 1)) {
            snap({ row: i, ask: [i, left], hl: ["if (reach[i] >> left) & 1 == 0", "break;"], say: `Nedostaje ${left}, a u redu broja ${x} je u stubcu ${left} nula: ni on ni brojevi posle njega ne mogu to da slože. ${first("cut") ? "Petlja staje. Ovo pitanje obuhvata i slučaj kad broj jednostavno ne staje, pa zasebna provera nije potrebna." : "Nazad."}` });
            return;
          }
          if (i > from && x === nums[i - 1]) {
            snap({ row: i, hl: ["if i > 0 && x == rest[i - 1]", "continue;"], say: first("skip") ? `Opet ${x} na istom mestu u kombinaciji. Prethodni primerak je već našao sve što bi našao i ovaj, pa se preskače, kao i u prethodnom rešenju.` : `Još jedno ${x} na istom mestu, preskače se.` });
            continue;
          }
          if ((reach[i + 1] >> (left - x)) & 1) {
            chosen.push(x);
            snap({ row: i, ask: [i + 1, left - x], hl: ["if (reach[i + 1] >> (left - x)) & 1 == 1", "chosen.push(x)"], say: first("take") ? `Da li uzeti ${x}? Posle njega bi nedostajalo ${left - x}, a to moraju da slože brojevi <b>ispod</b>. U sledećem redu je u stubcu ${left - x} jedinica, dakle ostatak <b>sigurno</b> može da se složi.` : `Uzima se ${x}. Ostatak ${left - x} je dostižan od brojeva ispod.` });
            extend(i + 1, left - x); chosen.pop();
          } else snap({ row: i, trial: x, ask: [i + 1, left - x], hl: ["if (reach[i + 1] >> (left - x)) & 1 == 1"], say: `Posle ${x} bi nedostajalo ${left - x}, a brojevi ispod to ne mogu da slože. ${first("no") ? "Obično vraćanje unazad bi ovde ušlo u granu i tek kasnije videlo da ne vodi nikud." : "Grana se preskače."}` });
        }
      };
      extend(0, target);
      f.push({ nums, reach, from: 0, chosen: [], found, hot: true, answer: found, hl: ["extend(&candidates, &reach, target, &mut Vec::new(), &mut found)"], say: found.length ? `Gotovo: ${combosN(found.length)} u ${calls} ${plural(calls, "pozivu", "poziva", "poziva")}. Svaki je doveo do bar jedne kombinacije, i nijedna se nije ponovila.` : `Zbir ${target} nije dostižan, pa je pretraga stala već na prvom pitanju. Rezultat je prazan.` });
      return f;
    },
    draw: (f, { target }) => [status(f.chosen, target), ...bar(f.chosen, target, { trial: f.trial, state: f.hit ? "found" : "active" }), ...reachTable(f, f.nums, target), ...foundList(f.found, f.hot)],
    article: [
      ["Ideja", `
        <p>Preskakanje jednakih uklanja ponavljanja, ali ne i promašaje: pretraga i dalje ulazi u grane iz kojih se traženi zbir ne može složiti. Pre ulaska zato treba znati da li ostatak može da se složi od brojeva koji su još na raspolaganju.</p>
        <p>Pošto se bira samo unapred, „brojevi na raspolaganju“ su uvek rep niza. Repova ima n + 1, a zbirova najviše 31, pa sve staje u malu tabelu. Opširnije o ovakvim pitanjima pre ulaska u granu piše na stranici <a href="../../concepts/odsecanje.html">Odsecanje</a>.</p>`],
      ["Kako nastaje tabela", `
        <p>Red tabele je jedan <code>u64</code>, sa po jednim bitom za svaki zbir. Novi red nastaje iz onog ispod: bez broja x ostaju isti zbirovi, a sa njim su svi za x veći. To je jedno pomeranje i jedno <code>|</code>:</p>
        <pre>brojevi 6 i 7:           zbirovi 0, 6, 7, 13
pomereno za 5:           zbirovi 5, 11, 12, 18
brojevi 5, 6 i 7:        0, 5, 6, 7, 11, 12, 13, 18</pre>
        <p>U prethodnom zadatku se pomeralo više puta, jer isti broj sme da se ponovi. Ovde je jedno pomeranje po komadu tačno ono što treba.</p>`],
      ["Zašto je oduzimanje bezbedno", `
        <p>Izraz <code>left - x</code> ne sme da bude negativan, jer se bitovi ne mogu pomeriti za negativan broj. Provera <code>x &lt;= left</code> se ipak ne vidi u kodu. Evo zašto nije potrebna: pre toga je utvrđeno da brojevi od mesta i do kraja mogu da slože <code>left</code>, a <code>left</code> je veće od nule. Bar jedan od njih je dakle najviše <code>left</code>. Niz je sortiran, pa je x najmanji među njima, i za njega to pogotovo važi.</p>
        <p>Zbog ovoga je sortiranje ovde neophodno, i to iz dva razloga: jednaki brojevi moraju da budu susedni, a x mora da bude najmanji.</p>`],
      ["Zašto je tačno", `
        <p>Od prethodnog rešenja se razlikuje samo u tome što ne ulazi u grane čiji ostatak nije dostižan. Takve grane ne daju nijednu kombinaciju, pa rezultat ostaje isti.</p>
        <p>Tabela pritom ne gleda na duplikate i ne mora. Ona odgovara samo na pitanje da li <b>bar jedan</b> način postoji, a za preskakanje ponovljenih brine uslov u petlji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h · K).</b> Svaki poziv je početak bar jedne od K kombinacija, a svaka ima najviše h početaka. Petlja u pozivu pređe najviše n brojeva. Priprema je sortiranje, O(n log n), i po jedno pomeranje za svaki broj. Kad rešenja nema, to je i sav posao.</p>
        <p><b>Memorija, O(n + h)</b>: 101 broj od osam bajtova za najduži niz, i spisak u izradi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Broj x ide do 50, pa je pomeranje za x uvek manje od 64 i dozvoljeno. Bitovi koji ispadnu pripadaju zbirovima većim od 63, a oni nisu bitni.</li>
        <li><code>&lt;&lt;</code> vezuje jače od <code>|</code>, pa zagrade u <code>reach[i + 1] | (reach[i + 1] &lt;&lt; x)</code> nisu obavezne. Tu su da se ne bi moralo razmišljati.</li>
        <li>Imena <code>after</code> i <code>reach</code> u petlji su novi, kraći isečci. <code>reach</code> zaklanja parametar istog imena samo do kraja tog bloka.</li></ul>`],
    ],
  };

  LC.start({
    number: 40, title: "Combination Sum II", difficulty: "Srednje", url: "https://leetcode.com/problems/combination-sum-ii/",
    meta: {
      date: "2026-12-13",
      card: "čeka: Izbor stavki do zadatog zbira",
      summary: "Sve različite kombinacije sa traženim zbirom, kad se svaki broj iz niza troši najviše jednom, a vrednosti mogu da se ponavljaju",
      topics: ["Combinations", "Array", "Bit manipulation"],
      techniques: ["Dynamic programming", "Brute force", "Pruning", "Skipping duplicates", "Knapsack", "Recursion", "Sorting", "Backtracking"],
      structures: ["HashSet", "Vec"],
      rust: ["chunk_by", "clone", "enumerate", "Slice", "Bit shifts", "push and pop", "rev"],
    },
    input: {
      fields: [{ id: "candidates", label: "candidates", size: 22 }, { id: "target", label: "target", size: 4 }],
      presets: [
        { label: "LeetCode 1: dve jedinice", values: { candidates: "10, 1, 2, 7, 6, 1, 5", target: "8" } },
        { label: "LeetCode 2: tri dvojke", values: { candidates: "2, 5, 2, 1, 2", target: "5" } },
        { label: "Svi jednaki", values: { candidates: "2, 2, 2, 2, 2", target: "6" } },
        { label: "Parni brojevi, neparan zbir", values: { candidates: "8, 2, 4, 6, 2, 4", target: "15" } },
        { label: "Dve grupe jednakih", values: { candidates: "3, 1, 3, 1, 3, 1", target: "7" } },
        { label: "Svi različiti", values: { candidates: "1, 2, 3, 4, 5, 6", target: "10" } },
      ],
      parse(v) {
        const read = (t, name) => { if (!/^\d+$/.test(t)) throw new Error(`${name}: „${t}“ nije prirodan broj.`); return +t; };
        const candidates = v.candidates.split(/[\s,;[\]]+/).filter(Boolean).map((t) => read(t, "candidates")), target = read(v.target.trim(), "target");
        if (candidates.length < 1 || candidates.length > 8) throw new Error("candidates: za prikaz treba od 1 do 8 brojeva.");
        if (candidates.some((x) => x < 1 || x > 50)) throw new Error("candidates: brojevi su između 1 i 50.");
        if (target < 1 || target > 16) throw new Error("target: za prikaz treba zbir od 1 do 16.");
        if (solve(candidates, target).length > 10) throw new Error("Za prikaz je previše kombinacija (najviše 10). Uzmi manji zbir ili manje brojeva.");
        return { candidates, target };
      },
      random(rnd) {
        for (;;) {
          const n = 1 + Math.floor(rnd() * 8), range = 2 + Math.floor(rnd() * 9);
          const input = { candidates: Array.from({ length: n }, () => 1 + Math.floor(rnd() * range)), target: 1 + Math.floor(rnd() * 16) };
          if (solve(input.candidates, input.target).length <= 10) return input;
        }
      },
      /** Nezavisno od scena: svi podskupovi mesta, pa skup, a uporedi se kao skup zapisa. */
      valid({ candidates, target }, ans) {
        const all = new Set();
        for (let m = 1; m < 2 ** candidates.length; m++) { const c = candidates.filter((_, i) => (m >> i) & 1); if (sumOf(c) === target) all.add(plus(asc(c))); }
        const got = new Set(ans.map((c) => plus(asc(c))));
        return got.size === ans.length && got.size === all.size && [...got].every((k) => all.has(k));
      },
    },
    scenes: [task, brute, table, back, reachable],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "nasumični od 1 do 50"], ["few_values", "mnogo jednakih (5 do 9)"], ["dead_end", "nema rešenja"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Traženi zbir je 30, a kod rasporeda bez rešenja 29, dok su svi brojevi parni. Svako merenje prolazi kroz 64 različita niza, u zasebnom procesu. Gruba sila je merena do 18 brojeva. Pravljenje rezultata se meri, a oslobađanje ne.",
      verdictTitle: "Izabrano: dostižni zbirovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const us = (v) => `${round(v / 1000)} µs`, r = at("random", 100), d = at("dead_end", 100), m = at("few_values", 100), b = at("random", 18);
        const names = { random: "nasumičnih", few_values: "niza sa mnogo jednakih", dead_end: "niza bez rešenja" };
        const ratios = Object.values(bench).flat().map((x) => x.skip_duplicates / x.reachable_sums);
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((x) => x.reachable_sums > x.skip_duplicates * 1.03).map((x) => `n = ${x.n} kod ${names[l]}, ${round(x.reachable_sums)} prema ${round(x.skip_duplicates)} ns`));
        return `<p>Zadržava kratak oblik vraćanja unazad i uslov za duplikate, a dodaje jednu tabelu i time ukida sve uzaludne grane. Za 100 brojeva traži ${us(r.reachable_sums)} na nasumičnim, ${us(m.reachable_sums)} kad ima mnogo jednakih, i ${us(d.reachable_sums)} kad rešenja nema.</p>
        <ul><li><b>Zašto ne obično vraćanje unazad:</b> vreme mu zavisi od broja isprobanih, a ne nađenih kombinacija. U merenju izabrano rešenje traži od ${round(Math.min(...ratios))} do ${round(Math.max(...ratios))} puta manje vremena. ${lost.length ? `Gde je obično ipak bilo brže: ${lost.join("; ")}.` : "Ni na jednom merenom ulazu obično nije bilo primetno brže."}</li>
        <li><b>Zašto ne tabela po zbiru:</b> za 100 nasumičnih brojeva je ${round(r.sum_table / r.reachable_sums)} puta sporija, jer pravi i čuva kombinacije za sve manje zbirove.</li>
        <li><b>Zašto ne gruba sila:</b> već za 18 brojeva traži ${round(b.brute_force / 1e6)} ms, a za 100, koliko zadatak dozvoljava, ne bi završila nikad.</li></ul>`;
      },
      article: [
        ["Tri načina da se izbegne ponavljanje", `
          <p>Rešenja se najviše razlikuju po tome šta rade sa jednakim brojevima:</p>
          <ul><li><b>Ukloni naknadno:</b> gruba sila napravi sve, a skup odbaci ponovljene.</li>
          <li><b>Pitaj koliko, a ne koji:</b> tabela po zbiru jednake brojeve drži u grupi i bira samo broj primeraka.</li>
          <li><b>Preskoči na istom mestu:</b> oba vraćanja unazad svaku vrednost na jednom mestu probaju samo jednom.</li></ul>
          <p>Prvi način se plaća vremenom, jer se ponovljeno ipak pravi. Druga dva ga nikad ne naprave.</p>`],
        ["Cena tabele", `
          <p>Priprema je jedan prolaz kroz niz, sa jednim pomeranjem po broju. To je malo u odnosu na sortiranje, koje je ionako potrebno. Zato se isplati već kod kratkih nizova, iako dodaje posao pre početka pretrage.</p>
          <p>Koliko se dobija zavisi od ulaza. Kad ima mnogo malih i raznih brojeva, skoro svaki ostatak može da se složi, pa tabela retko šta odseca, i dva vraćanja unazad su blizu. Kad su vrednosti takve da se ostatak često ne može složiti, razlika je višestruka.</p>`],
        ["Kako čitati grafikon", `
          <p>Na osi je dužina niza, a traženi zbir je stalan. Kod nasumičnih brojeva vreme svih rešenja raste zajedno sa brojem kombinacija, jer ih ima sve više.</p>
          <p>U rasporedu sa mnogo jednakih postoji samo pet vrednosti, pa se broj kombinacija posle nekog n više ne menja. Tabela po zbiru je tada skoro ravna, jer radi sa grupama. Oba vraćanja unazad i dalje blago rastu: preko jednakih brojeva prelaze jedan po jedan.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju sve kombinacije, a zbir je mali:</b> dostižni zbirovi.</li>
          <li><b>Zbir je velik ili brojevi nisu celi:</b> obično vraćanje unazad sa preskakanjem jednakih.</li>
          <li><b>Treba samo broj kombinacija:</b> tabela po zbiru, sa brojem umesto spiska.</li>
          <li><b>Provera na kratkim nizovima:</b> gruba sila.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad po grupama.</b> Niz se prvo pretvori u parove (vrednost, broj primeraka), a rekurzija bira koliko primeraka uzeti. Isproban je i sa dostižnim zbirovima: brži je kad je mnogo brojeva jednako, a sporiji na kratkim nasumičnim nizovima, i duži je za jednu petlju i jednu pripremu.</li>
          <li><b>Uzmi ili preskoči.</b> Svaki poziv odlučuje o jednom broju, a kad ga preskoči, preskače i sve njemu jednake. Ista ideja kao treće rešenje, u drugačijem zapisu.</li>
          <li><b>Vraćanje unazad sa skupom.</b> Bez uslova za duplikate, a ponovljene odbaci skup. Tačno je, ali za mnogo jednakih brojeva napravi ogroman broj istih kombinacija.</li></ul>`],
      ],
    },
  });
})();
