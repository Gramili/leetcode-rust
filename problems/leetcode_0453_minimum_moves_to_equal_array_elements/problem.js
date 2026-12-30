// Minimum Moves to Equal Array Elements: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Broj sa tačkama između hiljada i pravim minusom. */
  const show = (v) => (v < 0 ? "−" : "") + String(Math.abs(v)).replace(/\B(?=(\d{3})+$)/g, ".");
  const moves = (n) => `${show(n)} ${plural(n, "potez", "poteza", "poteza")}`;
  const MAX_N = 8, SHOWN = 24, FIRST = 6;

  // ---------- račun ----------
  const least = (a) => Math.min(...a);
  const total = (a) => a.reduce((s, x) => s + x, 0);
  const above = (a) => a.map((x) => x - least(a));
  const result = (a) => total(above(a));
  const topOf = (a) => a.indexOf(Math.max(...a));
  const move = (a, skip) => a.map((x, i) => (i === skip ? x : x + 1));

  // ---------- crtanje ----------
  const CW = 78, X = (i, n) => (W - n * CW) / 2 + i * CW + 3, mid = (i, n) => X(i, n) + (CW - 6) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const fit = (t, w, most) => Math.min(most, Math.floor((w / (String(t).length * 0.62)) * 2) / 2);
  const row = (key, y, name, a, look) => [label(key + "_", 24, y - 9, name), ...a.map((v, i) => mark.cell(key + i, X(i, a.length), y, CW - 6, 36, show(v), { size: fit(show(v), CW - 10, 17), state: look(i) }))];
  /** Stubovi razlika do najmanjeg; stoje na liniji `y`, a najviši ima `room` tačaka. */
  const bars = (d, y, room, most, look) => [
    mark.link("floor", X(0, d.length) - 8, y + 2, X(d.length - 1, d.length) + CW + 2, y + 2),
    ...d.flatMap((v, i) => {
      const h = v ? Math.max(4, (v / Math.max(most, 1)) * room) : 0;
      return [...(v ? [mark.cell("b" + i, X(i, d.length) + 10, y - h, CW - 26, h, "", { state: look(i) })] : []), mark.text("d" + i, mid(i, d.length), y - h - 6, show(v), { anchor: "middle", size: fit(show(v), CW - 4, 15) })];
    }),
  ];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi rastu, a jedan zaostaje", height: 350,
    lead: "U jednom potezu <b>svi brojevi osim jednog</b> porastu za jedan. Koliko je najmanje poteza potrebno da svi postanu jednaki?",
    frames({ a }) {
      const n = a.length, K = result(a), f = [], top = topOf(a), next = move(a, top);
      if (n === 1) {
        f.push({ now: a, say: "Broj je samo jedan. Jednak je sam sebi, pa posla nema." });
        f.push({ now: a, done: true, answer: 0, say: "Odgovor je <b>0</b>." });
        return f;
      }
      f.push({ now: a, say: `Ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Potez se zadaje izborom onog koji <b>ostaje isti</b>; ostalih ${n - 1} ${plural(n - 1, "poraste", "porastu", "poraste")} za jedan. Stubovi ispod pokazuju koliko je svaki iznad najmanjeg.` });
      if (K) {
        f.push({ now: a, after: next, skip: top, say: `Neka stoji najveći, ${show(a[top])}. Svi ostali su porasli. Brojevi su skoro svi drugačiji, a šta se promenilo u stubovima?` });
        f.push({ now: next, before: a, skip: top, short: true, say: `Samo jedan stub, i to za jedan niže. Najmanji je porastao zajedno sa ostalima, pa se razlike među njima ne vide. <b>„Povećaj sve osim jednog“ i „smanji jednog“ prave iste razlike</b>, a jednakost zavisi samo od razlika.` });
        f.push({ now: a, plan: true, say: `Pitanje je sada lakše: smanjuj po jedan broj za jedan dok svi ne budu jednaki. Niže od najmanjeg nema potrebe, pa svaki silazi tačno za svoj stub: ${above(a).map(show).join(" + ")}.` });
      }
      f.push({ now: a, done: true, answer: K, say: K ? `Odgovor je <b>${show(K)}</b>. U pravim potezima svi završe na ${show(least(a))} + ${show(K)} = ${show(least(a) + K)}, ${least(a) + K > a[top] ? `a ne na najvećem, ${show(a[top])}. Ko traži koliko nedostaje do najvećeg, traži pogrešnu stvar` : "što je ovde baš najveći broj; to važi samo kad su svi ostali jednaki najmanjem"}.` : "Svi su već jednaki, i odgovor je <b>0</b>." });
      return f;
    },
    draw(f, { a }) {
      const d = above(f.now), most = Math.max(...above(a)), m = row("a", 40, f.before ? "posle poteza" : "nums", f.now, (i) => (f.done ? "seen" : i === f.skip ? "ghost" : f.before ? "active" : "idle"));
      if (f.after) m.push(...row("n", 108, "posle poteza", f.after, (i) => (i === f.skip ? "ghost" : "active")));
      m.push(label("bl", 24, 172, "iznad najmanjeg"), ...bars(d, 310, 108, most, (i) => (f.done ? "found" : f.plan ? "compare" : i === f.skip ? "active" : "idle")));
      if (f.short) m.push(center("c", 116, "samo jedan stub je niži"));
      if (f.plan || f.done) m.push(center("c", 116, `${d.length > 5 && result(a) > 999 ? "zbir stubova" : d.map(show).join(" + ")} = ${show(result(a))}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[1, 2, 3]")} odgovor je 3: ${code("[2, 3, 3]")}, pa ${code("[3, 4, 3]")}, pa ${code("[4, 4, 4]")}. Za ${code("[1, 1, 1]")} je 0. U svakom potezu se bira koji broj stoji, a svi ostali moraju da porastu.</p>`],
      ["Zašto je to isto što i smanjivanje jednog", `
        <p>Uporedi dva poteza nad istim nizom. U prvom svi osim broja na mestu i porastu za jedan. U drugom samo broj na mestu i padne za jedan. Posle prvog je <b>svaki</b> broj tačno za jedan veći nego posle drugog. Razlika između bilo koja dva je zato ista.</p>
        <p>To važi i posle celog niza poteza: ko god isti spisak izbora izvede na oba načina, dobije dva niza koji se razlikuju za broj poteza, isti za sva mesta. Jedan je izjednačen tačno onda kad je i drugi. Zato je i najmanji broj poteza isti.</p>`],
      ["Zašto manje od zbira razlika nije moguće", `
        <p>Kad se brojevi samo smanjuju, na kraju su svi jednaki nekom t. Najmanji broj ne raste, pa je t najviše ${code("min")}. Broj x mora da siđe bar x − min puta, a jedan potez spušta samo jedan broj. Zato treba bar zbir svih x − min poteza, a silaskom pravo do ${code("min")} je potrebno baš toliko.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 100.000, svaki od −1.000.000.000 do 1.000.000.000.</li>
        <li><b>Odgovor staje u 32 bita.</b> Za zbir brojeva to ne važi: on ide i do 100.000 milijardi.</li></ul>`],
      ["Srodan zadatak, a drugo rešenje", `
        <p>Zadatak 462 dozvoljava da se u potezu jedan broj <b>i poveća i smanji</b>. Tada cilj nije najmanji nego ${concept("medijana", "medijana")}: brojevi sa obe strane idu ka sredini. Ovde naviše ne može nijedan broj sam, pa je jedini smislen cilj najmanji.</p>`],
    ],
  };

  // ---------- 1. potez po potez ----------
  const simulate = {
    id: "potezi", tab: "1. Potez po potez", name: "Potez po potez", file: "simulate", technique: ["Simulation"], title: "Najveći čeka da ga ostali stignu", height: 330,
    time: "O(n · K)", space: "O(1)",
    lead: "Zadatak se izvede doslovno. U svakom potezu stoji najveći broj, a svi ostali porastu za jedan. Kad su najveći i najmanji isti, gotovo je. K je broj poteza, dakle sam odgovor.",
    pro: "Vidi se svaki potez, pa je dobro za proveru ostalih rešenja", con: "Vreme zavisi od veličine brojeva: dva broja mogu da traže milijarde poteza",
    why: [["Prednost", "Ne traži nikakvo zapažanje o potezu."], ["Mana", "Za [0, 1.000.000.000] ide milijardu poteza, a dovoljno je jedno oduzimanje."]],
    frames({ a }) {
      const n = a.length, K = result(a), f = [];
      let now = a, told = false;
      f.push({ now, k: 0, hl: ["let mut moves = 0;"], say: `Brojač je na nuli. Pre svakog poteza se traže najveći i najmanji: ${show(Math.max(...a))} i ${show(least(a))}.` });
      const stop = K > SHOWN ? FIRST : K;
      for (let k = 1; k <= stop; k++) {
        const skip = topOf(now), ties = now.filter((x) => x === now[skip]).length;
        now = move(now, skip);
        f.push({ now, k, skip, hl: ["*x += i64::from(i != top);", "moves += 1;"], say: k === 1 ? `Stoji ${show(a[skip])} na mestu ${skip}, a ${n === 2 ? "drugi broj poraste" : "svi ostali porastu"}. Najveći se bira zato što jedino on nema kome da se primiče.` : ties > 1 ? `Najvećih je bilo ${ties}. Stoji prvi od njih, na mestu ${skip}.${told ? "" : " Ostali jednaki njemu su porasli, pa će morati da čekaju u nekom od sledećih poteza."}` : `Stoji mesto ${skip}. Njegov stub je niži za jedan.` });
        if (k > 1 && ties > 1) told = true;
      }
      if (K > stop) {
        now = a.map(() => least(a) + K);
        f.push({ now, k: K, jump: true, hl: ["*x += i64::from(i != top);"], say: `Tako još ${show(K - stop)} puta. Ovde su preskočeni, a program ih stvarno izvodi, i svaki prolazi kroz ceo niz.` });
      }
      f.push({ now, k: K, done: true, answer: K, hl: ["return moves;"], say: K ? `Najveći i najmanji su isti, ${show(now[0])}. Ukupno <b>${moves(K)}</b>. Svaki potez je dvaput prošao kroz ${n} ${plural(n, "broj", "broja", "brojeva")}: jednom da nađe najveći, jednom da poveća ostale.` : "Najveći i najmanji su odmah isti, pa se vraća <b>0</b>." });
      return f;
    },
    draw(f, { a }) {
      return [...row("a", 40, "nums", f.now, (i) => (f.done ? "found" : i === f.skip ? "compare" : f.k && !f.jump ? "active" : "idle")), center("k", 112, `moves = ${show(f.k)}`),
        label("bl", 24, 146, "iznad najmanjeg"), ...bars(above(f.now), 300, 112, Math.max(...above(a)), (i) => (i === f.skip ? "compare" : "seen"))];
    },
    article: [
      ["Ideja", `<p>${concept("simulacija", "Simulacija")} po pravilu iz zadatka. Jedina odluka je koji broj stoji. Najveći je dobar izbor, jer se sve razlike prema njemu smanje za jedan.</p>`],
      ["Zašto je izbor najvećeg najbolji", `
        <p>Gledano kroz razlike, potez spusti izabrani broj za jedan. Najveći je iznad najmanjeg dokle god nisu svi jednaki, pa svaki potez skine jednu jedinicu koja ionako mora da se skine. Nijedan nije uzaludan. Izbor najmanjeg bi, naprotiv, sve ostale dodatno udaljio od njega.</p>`],
      ["Kad je najvećih više", `
        <p>Dovoljno je da se uzme prvi. Drugi, jednak njemu, posle poteza postane za jedan veći i dođe na red odmah zatim. Redosled ne menja ukupan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · K)</b>: K poteza, a svaki prolazi kroz ceo niz. K ne zavisi od n nego od vrednosti, i ide do oko dve milijarde. <b>Memorija, O(1)</b> pored samog niza, koji je ovde u 64 bita.</p>`],
      ["Zamka: krajnja vrednost ne staje", `
        <p>Na kraju su svi jednaki ${code("min + K")}. Za niz ${code("[500000000, 1000000000, 1000000000, 1000000000, 1000000000]")} odgovor je dve milijarde i staje u ${code("i32")}, a brojevi na kraju stignu do dve i po milijarde, što ne staje. Zato se brojevi prvo pretvore sa ${concept("i64-from", "i64::from")}.</p>`],
      ["Detalji u Rustu", `<p>${code("i64::from(i != top)")} pretvara tačno u 1, a netačno u 0. Petlja zato nema grananje: najvećem se dodaje nula.</p>`],
    ],
  };

  // ---------- 2. stepenište ----------
  const sorted = {
    id: "stepeniste", tab: "2. Uređivanje", name: "Uređivanje i stepenici", file: "sorted_steps", technique: ["Sorting"], title: "Svaki stepenik skidaju svi iza njega", height: 340,
    time: "O(n log n)", space: "O(log n)",
    lead: "Uređen niz izgleda kao stepenište. Razlika dva suseda je visina jednog stepenika, a njega moraju da siđu svi brojevi od tog mesta do kraja.",
    pro: "Nijedan međuzbir ne prelazi odgovor, pa i32 dovoljan bez posebne pažnje", con: "Uređivanje se plaća, a od celog reda je potreban samo najmanji broj",
    why: [["Prednost", "Zbir se slaže po slojevima, i vidi se odakle dolazi svaki potez."], ["Mana", "Kad ulaz nije već uređen, to je najveći deo posla."]],
    frames({ a }) {
      const n = a.length, s = [...a].sort((x, y) => x - y), K = result(a), f = [], was = s.every((x, i) => x === a[i]);
      let sum = 0;
      f.push({ now: a, sum: 0, hl: ["let mut nums = nums;"], say: "Niz kakav je stigao. Odgovor ne zavisi od redosleda, pa brojevi smeju da se premeste." });
      f.push({ now: s, sorted: true, sum: 0, hl: ["nums.sort_unstable();"], say: `Uređeno${was ? ", a i pre toga je bilo tako" : ""}. Najmanji, ${show(s[0])}, je na početku i on ne silazi nigde.` });
      for (let i = 1; i < n; i++) {
        const step = s[i] - s[i - 1], many = n - i;
        sum += step * many;
        f.push({ now: s, sorted: true, i, sum, hl: ["let step = nums[i] - nums[i - 1];", "moves += step * (nums.len() - i) as i32;"], say: !step ? `Mesto ${i} je isto kao prethodno. Stepenik je visok 0 i ne košta ništa.` : i === 1 || !f.some((g) => g.told) ? `Stepenik između ${show(s[i - 1])} i ${show(s[i])} je visok ${show(step)}. ${many === 1 ? "Iznad njega je samo poslednji broj" : `Iznad njega ${plural(many, "je", "su", "je")} ${many} ${plural(many, "broj", "broja", "brojeva")}, i svaki mora da ga siđe posebno`}: ${show(step)} · ${many} = ${show(step * many)}.` : `Sledeći je visok ${show(step)}, a iznad ${plural(many, "je", "su", "je")} ${many}: još ${show(step * many)}, ukupno ${show(sum)}.`, told: step > 0 });
      }
      f.push({ now: s, sorted: true, all: true, sum: K, done: true, answer: K, hl: ["pub fn min_moves"], say: K ? `Svi slojevi su prebrojani, i odgovor je <b>${show(K)}</b>. Isti stubovi kao u zadatku, samo sabrani po redovima umesto po kolonama.` : "Nijednog stepenika nema, pa je odgovor <b>0</b>." });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, s = f.now, d = above(s), most = Math.max(...d, 1), y = 300, H = (v) => (v / most) * 120;
      const m = [...row("a", 40, f.sorted ? "nums, uređeno" : "nums", s, (i) => (f.done ? "seen" : f.i != null && i >= f.i ? "active" : f.i != null && i === f.i - 1 ? "compare" : "idle")), center("k", 114, `moves = ${show(f.sum)}`), label("bl", 24, 148, f.sorted ? "stepenici" : "iznad najmanjeg"),
        mark.link("floor", X(0, n) - 8, y + 2, X(n - 1, n) + CW + 2, y + 2)];
      if (!f.sorted) return [...m, ...bars(d, y, 120, most, () => "idle").slice(1)];
      for (let i = 1; i < n; i++) if (d[i] > d[i - 1]) for (let j = i; j < n; j++) m.push(mark.cell(`s${i}_${j}`, X(j, n) + 10, y - H(d[i]), CW - 26, H(d[i]) - H(d[i - 1]), "", { state: f.all ? "found" : i === f.i ? "active" : f.i != null && i < f.i ? "seen" : "idle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zbir svih x − min može da se broji na dva načina. Po kolonama: za svaki broj njegova cela visina. Po redovima: za svaki sloj koliko brojeva ga ima. Posle uređivanja su slojevi baš razlike suseda.</p>`],
      ["Zašto je tačno", `
        <p>U uređenom nizu je ${code("nums[j] - nums[0]")} zbir svih stepenika od mesta 1 do j. Stepenik na mestu i zato ulazi u visinu svakog j od i naviše, a takvih mesta je ${code("n - i")}. Kad se saberu sve visine, svaki stepenik je uračunat tačno ${code("n - i")} puta.</p>`],
      ["Zašto međuzbir staje u i32", `
        <p>Svi sabirci su nula ili više, a na kraju daju odgovor. Nijedan deo zbira zato nije veći od njega. I sama razlika suseda, koja bi u opštem slučaju mogla da ne stane, ovde je najviše koliko odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog ${concept("sortiranje", "uređivanja")}; sabiranje je jedan prolaz. <b>Memorija, O(log n)</b>: ${code("sort_unstable")} uređuje u mestu, i treba mu samo nešto stack-a.</p>`],
      ["Šta je suvišno", `
        <p>Umesto stepenika može i kraće: posle uređivanja saberi ${code("x - nums[0]")}. Tada se odmah vidi da od celog reda treba samo prvi broj. A najmanji se nalazi i bez uređivanja, jednim prolazom.</p>`],
      ["Detalji u Rustu", `<p>Petlja ${code("for i in 1..nums.len()")} za jedan broj ne radi ništa, pa taj slučaj ne traži proveru.</p>`],
    ],
  };

  // ---------- 3. zbir minus najmanji ----------
  const formula = {
    id: "zbir_bez_najmanjeg", tab: "3. Zbir bez najmanjeg", name: "Zbir minus n puta najmanji", file: "sum_minus_min", best: true, technique: [], title: "Dva broja iz jednog prolaza", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Zbir svih x − min je isto što i zbir svih brojeva, umanjen za n puta najmanji. Oba podatka se skupe u jednom prolazu.",
    pro: "Jedan prolaz bez grananja, pa procesor obrađuje više brojeva odjednom; najbrže na svakoj merenoj veličini", con: "Zbir ne mora da stane u 32 bita, i mora da se zna zašto to ne smeta",
    why: [["Zašto je izabrano", "Najbolja složenost, najkraći kod i najkraće vreme u merenju."], ["Ključ", "Najmanji ne mora da se zna unapred: oduzima se tek na kraju, n puta odjednom."]],
    frames({ a }) {
      const n = a.length, K = result(a), f = [];
      let sum = 0, min = 2147483647, spilled = false;
      f.push({ at: -1, sum, min, hl: ["let (mut sum, mut min) = (0_i32, i32::MAX);"], say: `Zbir kreće od nule. Najmanji kreće od najvećeg mogućeg broja, da bi ga već prvi pravi broj zamenio.` });
      a.forEach((x, i) => {
        const lower = x < min, fits = Math.abs(sum + x) < 2147483648;
        sum += x; min = Math.min(min, x);
        f.push({ at: i, sum, min, lower, hl: ["sum = sum.wrapping_add(x);", "min = min.min(x);"], say: `${i === 0 ? `Prvi broj, ${show(x)}, ulazi u zbir i postaje najmanji.` : `${show(x)}: zbir je ${show(sum)}${lower ? `, a najmanji je sada ${show(x)}` : i === 1 ? `, a najmanji ostaje ${show(min)}` : ""}.`}${!fits && !spilled ? ` To više ne staje u 32 bita, i u promenljivoj piše ${show(sum | 0)}. Računa se dalje kao da nije ništa.` : ""}` });
        if (!fits) spilled = true;
      });
      f.push({ at: n, sum, min, minus: true, hl: ["sum.wrapping_sub(n.wrapping_mul(min))"], say: `Od zbira se oduzme ${n} · ${min < 0 ? `(${show(min)})` : show(min)} = ${show(n * min)}. To je zbir kakav bi bio da su svi jednaki najmanjem. Ostatak su baš stubovi iznad njega.` });
      f.push({ at: n, sum, min, minus: true, done: true, answer: K, hl: ["pub fn min_moves"], say: `Odgovor je <b>${show(K)}</b>.${spilled ? " Usput se zbir prelio, a odgovor je ipak tačan: odbačeni su samo bitovi iznad 32., a njih u odgovoru nema." : ""} Niz je pročitan jednom, i nijedan potez nije izveden.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, real = f.sum, kept = real | 0, box = (key, x, name, v, state) => [label(key + "l", x, 124, name), mark.cell(key, x, 134, 200, 42, show(v), { size: 19, state })];
      const m = [...row("a", 40, "nums", a, (i) => (f.done ? "seen" : i === f.at ? "active" : i < f.at ? "seen" : "idle")),
        ...box("s", 160, "sum, 32 bita", kept, f.at >= 0 && f.at < n ? "active" : "idle"), ...box("m", 400, "min", f.min, f.lower ? "active" : "idle")];
      m.push(label("r", 160, 200, real === kept ? "zbir staje, isti je i pravi" : `pravi zbir je ${show(real)}`));
      if (f.minus && !f.done) m.push(center("c", 260, `${show(real)} − ${n} · ${f.min < 0 ? `(${show(f.min)})` : show(f.min)}`));
      if (f.done) m.push(center("c", 260, `${show(real)} ${n * f.min < 0 ? "+" : "−"} ${show(Math.abs(n * f.min))}`), mark.cell("res", 280, 276, 200, 40, show(f.answer), { size: 20, state: "found" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zbir razlika se razdvaja: (x₁ − min) + (x₂ − min) + … = (x₁ + x₂ + …) − n · min. Desna strana ne traži da se najmanji zna pre sabiranja, pa je dovoljan jedan prolaz.</p>`],
      ["Zašto je tačno", `
        <p>Tačnost leži u zapažanju iz taba „Zadatak“: potez vredi koliko i smanjivanje jednog broja za jedan. Svaki broj mora da siđe do najmanjeg, i svaka jedinica visine traži tačno jedan potez. Ovde se te jedinice samo prebroje.</p>`],
      ["Zamka: zbir je veći od odgovora", `
        <p>Sto hiljada brojeva po milijardu daje zbir 100.000.000.000.000, a odgovor je 0. Obično sabiranje u ${code("i32")} bi u razvojnoj verziji prekinulo program. Postoje tri ispravna načina:</p>
        <ul><li><b>Sabiranje u ${code("i64")}</b>, pa vraćanje u ${code("i32")} na kraju. Najočiglednije, i to je prvi izbor kad se ne zna da li odgovor staje.</li>
        <li><b>${concept("wrapping-add", "wrapping_add")}</b>, kao ovde. Zbir se računa kao ostatak pri deljenju sa 2<sup>32</sup>. Sabiranje, oduzimanje i množenje taj ostatak ne kvare, a odgovor od 0 do 2<sup>31</sup> − 1 je sam svoj ostatak.</li>
        <li><b>Prvo najmanji, pa razlike.</b> Tada je svaki međuzbir najviše koliko odgovor, pa se ništa i ne preliva.</li></ul>
        <p>Drugi način važi <b>samo</b> zato što zadatak obećava da odgovor staje. Bez tog obećanja bi vratio pogrešan broj bez ikakvog upozorenja.</p>`],
      ["Zašto je brže u 32 bita", `
        <p>Petlja nema grananje ni zavisnost od redosleda, pa prevodilac sabira i poredi po četiri broja odjednom. Za ${code("i64")} svaka četvorka mora da se proširi i podeli u dve polovine, pa istog posla ima više. Izmereni odnos je u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("i32::MAX")} kao početak za najmanji je bezbedan: niz ima bar jedan broj. Da može da bude prazan, ${code("n * min")} bi i dalje bio nula, jer je n nula.</li>
        <li>${code("nums.len() as i32")} ne gubi ništa, jer je dužina do 100.000.</li>
        <li>${code("min.min(x)")}: levo je promenljiva, desno metoda istog imena. To je dozvoljeno, jer su imena promenljivih i metoda odvojena.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 453, title: "Minimum Moves to Equal Array Elements", difficulty: "Srednje", url: "https://leetcode.com/problems/minimum-moves-to-equal-array-elements/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: posle zapažanja ostaje zbir umanjen za n puta najmanji, a potez u kom rastu svi osim jednog se u stvarnim programima ne sreće",
      summary: "Najmanje poteza da svi brojevi budu jednaki, kad u svakom porastu svi osim jednog.",
      topics: ["Array", "Math"],
      techniques: ["Simulation", "Sorting"],
      structures: ["Vec"],
      rust: ["enumerate", "i32::MIN and i32::MAX", "i64::from", "wrapping_add"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Cilj nije najveći", values: { a: "4, 1, 6, 2" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3" } },
        { label: "LeetCode 2: već jednaki", values: { a: "1, 1, 1" } },
        { label: "Najveći se ponavlja", values: { a: "-2, 1, 1, 0, 1" } },
        { label: "Jedan broj", values: { a: "7" } },
        { label: "Zamka: zbir ne staje u i32", values: { a: "1000000000, 999999997, 1000000000, 999999999" } },
        { label: "Dve milijarde poteza", values: { a: "-1000000000, 1000000000" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").replace(/[[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 1e9)) throw new Error("niz: brojevi su celi, od −1.000.000.000 do 1.000.000.000.");
        const a = items.map((s) => Number(s) || 0);
        if (result(a) > 2147483647) throw new Error("niz: odgovor ne staje u 32 bita, a zadatak garantuje da staje.");
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), wide = rnd() < 0.3 ? 2e8 : 1 + Math.floor(rnd() * 7), base = rnd() < 0.3 ? 1e9 - wide : Math.floor(rnd() * 20) - 10;
        return { a: Array.from({ length: n }, () => base + Math.floor(rnd() * (wide + 1))) };
      },
      /** Po definiciji: posle K poteza svi su T, pa je mesto i stajalo a[i] + K − T puta. Izbora je ukupno K, a neko mesto nije stajalo nijednom. */
      valid({ a }, K) {
        const stood = (T) => a.map((x) => x + K - T), T = Math.min(...a) + K, s = stood(T);
        return s.every((x) => x >= 0) && s.includes(0) && s.reduce((p, x) => p + x, 0) === K;
      },
    },
    scenes: [task, simulate, sorted, formula],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "bez reda, 0 do 999"], ["sorted", "već uređeno, 0 do 999"], ["close", "samo 0, 1 i 2"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a u vreme ulazi i oslobađanje ulaza. Izvođenje poteza je mereno samo dok traje milisekunde: za brojeve do 999 na nizovima do 100, a za 0, 1 i 2 do 1.000.",
      verdictTitle: "Izabrano: zbir minus n puta najmanji",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, r = at("random", N), s = at("sorted", N), h = at("random", 100), c = at("close", 100);
        const names = { simulate: "potez po potez", sorted_steps: "uređivanje" }, kinds = { random: "bez reda", sorted: "uređeno", close: "0, 1 i 2" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] != null && o[k] < o.sum_minus_min * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.sum_minus_min)}`)));
        return `<p>O(n) vremena, O(1) memorije, i ${t(r.sum_minus_min)} za ${num(N)} brojeva.</p>
        <ul><li><b>Zašto ne potez po potez:</b> vreme zavisi od vrednosti. Za 100 brojeva do 999 traje ${t(h.simulate)}, a izabrano ${t(h.sum_minus_min)}. I kad su brojevi samo 0, 1 i 2, za 100 brojeva je ${x(c.simulate, c.sum_minus_min)} puta duže.</li>
        <li><b>Zašto ne uređivanje:</b> za ${num(N)} brojeva bez reda je ${x(r.sorted_steps, r.sum_minus_min)} puta sporije. Kad je niz već uređen, razlika padne na ${x(s.sorted_steps, s.sum_minus_min)} puta, jer uređivanje to prepozna u jednom prolazu.</li>
        <li><b>Ista formula sa zbirom u 64 bita:</b> ${t(r.wide_sum)} prema ${t(r.sum_minus_min)} za ${num(N)} brojeva bez reda. Sa dva prolaza, prvo najmanji pa razlike: ${t(r.two_passes)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Isti zbir, tri načina brojanja", `
          <table><thead><tr><th>rešenje</th><th>šta sabira</th><th>od čega zavisi vreme</th></tr></thead><tbody>
          <tr><td>potez po potez</td><td>jedinicu po jedinicu</td><td>od n i od vrednosti</td></tr>
          <tr><td>uređivanje</td><td>sloj po sloj</td><td>od n i od početnog reda</td></tr>
          <tr><td>zbir minus najmanji</td><td>sve kolone odjednom</td><td>samo od n</td></tr></tbody></table>`],
        ["Kad uzeti sabiranje u i64", `
          <p>U svom programu gotovo uvek. Razlika u brzini je vidljiva tek na velikim nizovima, a prelivanje je ispravno samo uz obećanje da odgovor staje. Ovde to obećanje stoji u tekstu zadatka.</p>`],
        ["Kako se do zapažanja dolazi", `
          <p>Potez menja mnogo toga, a pitanje je samo o jednakosti. Kad cilj zavisi samo od razlika, sme da se gleda razlika prema bilo čemu što se i samo pomera. Ovde je to „ono što raste u svakom potezu“. Isti način razmišljanja se koristi kad se svim stavkama dodaje ista vrednost: umesto upisa u svaku, pamti se jedan zajednički pomak.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Više poteza odjednom.</b> Umesto za jedan, svi osim najvećeg porastu odmah za razliku najvećeg i najmanjeg. Radi tačno i mnogo brže od pojedinačnih poteza, ali i dalje u svakom krugu traži najveći i najmanji, pa je najviše O(n²).</li>
          <li><b>Dva prolaza</b>, prvo najmanji pa zbir razlika. Ista ideja kao izabrano, bez prelivanja. Izmereno je uz ostale.</li>
          <li><b>Pretraga u širinu</b> kroz sve nizove. U testovima služi kao dokaz da je broj zaista najmanji, a za prave ulaze stanja ima previše.</li></ul>`],
      ],
    },
  });
})();
