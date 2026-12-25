// Burst Balloons: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 5;
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));

  // ---------- račun ----------
  const FN = (a, i) => (i < 0 || i >= a.length ? 1 : a[i]);
  /** Susedi balona i među preostalima (alive[j]). */
  const around = (a, alive, i) => { let l = i - 1, r = i + 1; while (l >= 0 && !alive[l]) l--; while (r < a.length && !alive[r]) r++; return [l, r]; };
  const gain = (a, alive, i) => { const [l, r] = around(a, alive, i); return FN(a, l) * a[i] * FN(a, r); };
  const text = (a, alive, i) => { const [l, r] = around(a, alive, i); return `${FN(a, l)} · ${a[i]} · ${FN(a, r)}`; };
  /** Tabela po intervalima, sa izabranim poslednjim balonom. */
  function solve(a) {
    const n = a.length, row = [1, ...a, 1], best = range(n + 2).map(() => Array(n + 2).fill(0)), pick = range(n + 2).map(() => Array(n + 2).fill(0));
    for (let l = n - 1; l >= 0; l--) for (let r = l + 2; r < n + 2; r++) {
      let most = -1;
      for (let k = l + 1; k < r; k++) { const v = best[l][k] + best[k][r] + row[l] * row[k] * row[r]; if (v > most) { most = v; pick[l][r] = k; } }
      best[l][r] = most;
    }
    return { row, best, pick, top: best[0][n + 1] };
  }
  /** Redosled pucanja koji daje najviše: poslednji ide na kraj, posle oba dela. */
  const order = (a) => { const { pick } = solve(a), go = (l, r) => (r - l < 2 ? [] : [...go(l, pick[l][r]), ...go(pick[l][r], r), pick[l][r] - 1]); return go(0, a.length + 1); };

  // ---------- crtanje ----------
  const CW = 66, X = (i, n) => (W - n * CW) / 2 + i * CW;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Red balona sa po jednom zamišljenom jedinicom na krajevima. */
  const balloons = (y, a, look) => { const n = a.length + 2; return [1, ...a, 1].map((v, i) => mark.cell("b" + i, X(i, n), y, CW - 6, 40, v, { round: i > 0 && i < n - 1, size: 17, state: i === 0 || i === n - 1 ? look(i - 1) ?? "dim" : look(i - 1) })); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pitaj ko puca poslednji, a ne ko prvi", height: 290,
    lead: "Kad pukne balon, dobija se njegov broj puta brojevi dva trenutna suseda, a susedi se spoje. Van reda se računa kao da stoji 1. Koliko najviše može da se skupi?",
    frames({ a }) {
      const n = a.length, f = [], { top, pick } = solve(a), all = a.map(() => true), last = pick[0][n + 1] - 1, o = order(a);
      f.push({ alive: all, say: `U redu ${plural(n, "je", "su", "je")} ${n} ${plural(n, "balon", "balona", "balona")}. Prigušene jedinice na krajevima nisu baloni i ne pucaju; služe samo za množenje.` });
      if (n > 1) {
        const i = n > 2 ? 1 : 0, rest = all.map((_, j) => j !== i), j = i + 1;
        f.push({ alive: all, at: i, near: around(a, all, i), line: `${text(a, all, i)} = ${gain(a, all, i)}`, say: `Ako prvo pukne ${a[i]}, dobija se ${text(a, all, i)} = ${gain(a, all, i)}. Zamka je u tome šta biva posle.` });
        f.push({ alive: rest, at: j, near: around(a, rest, j), line: `${text(a, rest, j)}, a pre toga bi bilo ${text(a, all, j)}`, say: `Balon ${a[j]} je dobio <b>novog suseda</b>. Leva i desna strana se posle prvog pucanja dodiruju, pa vrednost jedne zavisi od onoga što je urađeno u drugoj. Ne mogu da se reše odvojeno.` });
        f.push({ alive: all.map((_, j) => j === last), at: last, near: [-1, n], wall: true, line: `poslednji: 1 · ${a[last]} · 1 = ${a[last]}`, say: `Obrni pitanje: koji puca <b>poslednji</b>? Recimo ${a[last]}. Tada u redu više nema nikog, pa sigurno donosi 1 · ${a[last]} · 1 = ${a[last]}.` });
        f.push({ alive: all, at: last, split: true, line: `levo od ${a[last]}  |  desno od ${a[last]}`, say: `Do tada ${a[last]} stoji na svom mestu, između leve i desne strane. One se <b>nikad ne dodirnu</b>, i svaka je isti zadatak, samo manji, sa ${a[last]} kao susedom na ivici.` });
      }
      let alive = all, sum = 0;
      o.forEach((i, k) => { const g = gain(a, alive, i), t = text(a, alive, i); sum += g; f.push({ alive, at: i, near: around(a, alive, i), sum, line: `${t} = ${g}, ukupno ${sum}`, say: `${k === 0 ? `Najbolji redosled je ${o.map((q) => a[q]).join(", ")}. Prvi ` : k === n - 1 ? "Poslednji " : "Zatim "}puca ${a[i]}: ${t} = ${g}.${k ? ` Ukupno ${sum}.` : ""}` }); alive = alive.map((v, j) => v && j !== i); });
      f.push({ alive, done: true, answer: top, line: `odgovor: ${top}`, say: `Skupljeno je <b>${top}</b>, i više ne može. Isprobavanjem bi se to potvrdilo tek posle ${fmt(fact(n))} ${plural(fact(n), "redosleda", "redosleda", "redosleda")}.` });
      return f;
    },
    draw(f, { a }) {
      const m = balloons(80, a, (i) => (i === f.at ? "active" : f.near?.includes(i) ? "compare" : i < 0 || i >= a.length ? undefined : !f.alive[i] ? "ghost" : f.split ? (i < f.at ? "seen" : "found") : "idle"));
      return [...m, center("l", 190, f.line ?? "koji redosled daje najviše?"), label("k", W / 2, 236, f.done ? "svi su pukli" : f.wall ? "svi ostali su već pukli" : f.split ? "dva nezavisna dela" : f.at != null ? "narandžasto: balon koji puca i njegovi susedi" : "susedi se množe", { anchor: "middle" })];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[3, 1, 5, 8]")} odgovor je 167: puca 1 (3 · 1 · 5 = 15), zatim 5 (3 · 5 · 8 = 120), pa 3 (1 · 3 · 8 = 24) i na kraju 8. Za ${code("[1, 5]")} je 10. Svi baloni moraju da puknu, a bira se samo redosled.</p>`],
      ["Zašto prvi izbor ne deli zadatak", `
        <p>Uobičajen potez je „izaberi prvi korak, pa reši ostatak“. Ovde ostatak nisu dva odvojena dela, nego jedan red u kom su se leva i desna strana spojile. Koliko vredi poslednji levi balon zavisi od toga ko je u tom času prvi desni. Stanje je zato ceo skup preostalih balona, a takvih skupova je 2ⁿ.</p>`],
      ["Zašto poslednji deli", `
        <p>Balon koji puca poslednji stoji u redu sve vreme. Levo od njega niko nikad ne vidi desnu stranu, jer im je najdalji sused baš on. Zato je leva strana potpuno određena sa dva podatka: šta stoji na njenoj levoj ivici i šta na desnoj. To su dva mesta u redu, pa je takvih delova samo oko n² / 2.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Balona je od 1 do 300, a brojevi su od 0 do 100. Starija verzija je dozvoljavala 500.</li>
        <li>Jedno pucanje donosi najviše 100³ = 1.000.000, pa ceo zbir staje u <code>i32</code>: najviše oko 298 miliona.</li></ul>`],
      ["Zamka: uzimanje najvećeg dobitka", `
        <p>Pravilo „pukni ono što sada daje najviše“ na primeru ${code("[3, 1, 5, 8]")} prvo uzme 5 za 40, i skupi najviše 96 umesto 167. Bolje je na početku pući mali broj, da bi se veliki našli jedan pored drugog. Ali ni „prvo najmanji“ nije uvek tačno, i zato se redosled mora računati.</p>`],
    ],
  };

  // ---------- 1. svi redosledi ----------
  const all = {
    id: "svi_redosledi", tab: "1. Svi redosledi", name: "Svi redosledi", file: "all_orders", technique: ["Backtracking"], title: "Probaj svakog kao prvog", height: 330,
    time: "O(n!)", space: "O(n)",
    lead: "Svaki balon se proba kao sledeći koji puca. Skine se sa reda, isto se uradi sa ostatkom, pa se vrati na mesto.",
    pro: "Najkraći put od teksta zadatka do tačnog odgovora", con: "Već za 10 balona je to preko tri miliona redosleda",
    why: [["Prednost", "Red posle svakog pucanja zaista postoji u memoriji, pa su susedi samo susedna mesta."], ["Mana", "Isti ostatak se rešava iznova za svaki redosled koji do njega vodi."]],
    frames({ a }) {
      const n = a.length, f = [], full = a.map(() => true);
      let alive = full, sum = 0;
      range(n).forEach((i) => { const g = gain(a, alive, i), t = text(a, alive, i); sum += g; f.push({ alive, at: i, near: around(a, alive, i), rows: 0, line: `${t} = ${g}, ukupno ${sum}`, hl: ["let x = balloons.remove(i);"], say: i === 0 ? `Prvo se ide pravo u dubinu, uvek sa prvim balonom u redu. Puca ${a[0]}: ${t} = ${g}.` : `U ostatku je prvi ${a[i]}: ${t} = ${g}.${i === n - 1 ? ` Prvi ceo redosled donosi ${sum}.` : ""}` }); alive = alive.map((v, j) => v && j !== i); });
      const tries = range(n).map((i) => { const rest = a.filter((_, j) => j !== i), g = gain(a, full, i); return { x: a[i], t: text(a, full, i), g, rest: n > 1 ? solve(rest).top : 0 }; });
      tries.forEach((q, i) => { const total = q.g + q.rest, before = Math.max(0, ...tries.slice(0, i).map((p) => p.g + p.rest)); f.push({ alive: full, at: i, near: around(a, full, i), rows: i + 1, hl: ["most = most.max(before * x * after + best(balloons));"], say: `Kad ${q.x} pukne prvi, to je ${q.g}, a od ostatka se dobija najviše ${q.rest}. ${i === 0 && n > 1 ? `Za taj podatak ${plural(fact(n - 1), "je isproban", "su isprobana", "je isprobano")} ${fmt(fact(n - 1))} ${plural(fact(n - 1), "redosled", "redosleda", "redosleda")} ostatka. ` : ""}Zajedno ${total}${total > before && i ? ", i to je novo najbolje" : i ? ", ne bolje od ranijeg" : ""}.` }); });
      f.push({ alive: a.map(() => false), rows: n, done: true, answer: solve(a).top, hl: ["best(&mut balloons)"], say: `Najbolji od ${n} ${plural(n, "prvog izbora", "prva izbora", "prvih izbora")} je <b>${solve(a).top}</b>. Ukupno redosleda: ${fmt(fact(n))}. Za 20 balona je to broj od 19 cifara.` });
      f.forEach((k) => (k.tries = tries));
      return f;
    },
    draw(f, { a }) {
      const top = solve(a).top;
      return [...balloons(24, a, (i) => (i === f.at ? "active" : f.near?.includes(i) ? "compare" : i < 0 || i >= a.length ? undefined : f.alive[i] ? "idle" : "ghost")),
        center("l", 98, f.done ? `odgovor: ${top}` : f.line ?? "balon se vraća na mesto, pa se proba sledeći", 16),
        label("h", 60, 132, f.rows ? "ko puca prvi, i šta tada može da se skupi" : "prvi redosled, do kraja"),
        ...f.tries.flatMap((q, i) => (i < f.rows ? [mark.cell("t" + i, 60, 142 + i * 36, 640, 30, `prvi ${q.x}: ${q.t} = ${q.g}, ostatak ${q.rest}, zajedno ${q.g + q.rest}`, { size: 14, state: f.done ? (q.g + q.rest === top ? "found" : "dim") : i === f.rows - 1 ? "active" : "seen" })] : []))];
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} u najčistijem obliku. Funkcija dobije red balona i vrati najviše što se od njega može dobiti. Za svaki balon proba šta biva ako on pukne prvi.</p>`],
      ["Zašto je tačno", `
        <p>Svaki redosled ima neki prvi balon, a ostatak je redosled za kraći red. Isprobani su svi prvi, a za ostatak je po istom pravilu nađen najbolji. Prazan red daje nulu.</p>`],
      ["Zamka: vraćanje na mesto", `
        <p>Posle poziva balon mora da se vrati <b>na isto mesto</b>, <code>insert(i, x)</code>. Kad bi se dodao na kraj, sledeći pokušaj bi krenuo iz drugačijeg reda. Druga mogućnost je kopija reda za svaki poziv, ali to je jedno zauzimanje memorije po pokušaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n!).</b> Za 8 balona je 40.320 redosleda, za 10 je 3.628.800, a za 12 već 479 miliona. <b>Memorija, O(n)</b>: jedan red i dubina poziva.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>balloons.get(i + 1).copied().unwrap_or(1)</code> daje 1 kad suseda nema. Vidi ${concept("get", "get")}.</li>
        <li>${concept("vec-remove", "remove")} pomera sve iza sebe ulevo, i baš to spaja susede.</li>
        <li>Unutrašnja funkcija <code>best</code> prima <code>&amp;mut Vec</code>, pa svi pozivi dele isti red.</li></ul>`],
    ],
  };

  // ---------- 2. po skupu preostalih ----------
  const bits = (s, n) => range(n).map((i) => (s >> i) & 1).join("");
  const sub = {
    id: "skup_preostalih", tab: "2. Skup preostalih", name: "Skup preostalih", file: "subsets", technique: ["Bitmask", "Dynamic programming"], title: "Isti ostatak se računa jednom", height: 370,
    time: "O(n · 2ⁿ)", space: "O(2ⁿ)",
    lead: "Koliko se još može skupiti zavisi samo od toga koji su baloni ostali, a ne kojim su redom drugi pukli. Skup preostalih je broj čiji su bitovi baloni.",
    pro: "Umesto n! redosleda, 2ⁿ skupova; radi i kad bi pravilo za dobitak bilo drugačije", con: "Za 300 balona skupova ima više nego atoma u svemiru",
    why: [["Prednost", "Ne traži nikakvo posebno zapažanje, samo da se isto pitanje ne postavlja dvaput."], ["Mana", "I dalje pamti ceo sadržaj reda."]],
    frames({ a }) {
      const n = a.length, f = [], best = [0];
      f.push({ best: [0], set: 0, hl: ["let mut best = vec![0; 1 << nums.len()];"], say: `Skupova ima ${1 << n}, po dva izbora za svaki balon. Ispod svakog polja piše ko je ostao: jedinica na i-tom mestu znači da i-ti balon još stoji. Prazan skup ne donosi ništa.` });
      for (let s = 1; s < 1 << n; s++) {
        const alive = a.map((_, i) => Boolean((s >> i) & 1)), ids = range(n).filter((i) => alive[i]), from = ids.map((i) => s ^ (1 << i));
        const tries = ids.map((i, k) => ({ t: text(a, alive, i), g: gain(a, alive, i), r: best[from[k]] })), v = Math.max(...tries.map((q) => q.g + q.r));
        best.push(v);
        f.push({ best: [...best], set: s, alive, from, hl: ["let coins = before * nums[i] * after + best[set ^ (1 << i)];"], say: ids.length === 1 ? `Ostao je samo ${a[ids[0]]}, i donosi ${v}.` : s === 3 ? `Ostali su ${a[0]} i ${a[1]}. Ako prvo pukne ${a[0]}: ${tries[0].t}, i još ${tries[0].r} iz polja za sam ${a[1]}, zajedno ${tries[0].g + tries[0].r}. Obrnuto: ${tries[1].g + tries[1].r}. Pamti se veće, ${v}.` : `Ostali su ${ids.map((i) => a[i]).join(", ")}. Najbolje od ${ids.length}: ${tries.map((q) => q.g + q.r).join(", ")}, dakle ${v}.` });
      }
      f.push({ best: [...best], set: (1 << n) - 1, done: true, answer: best.at(-1), hl: ["best[best.len() - 1]"], say: `Poslednji skup su svi baloni, i odgovor je <b>${best.at(-1)}</b>. Za 20 balona skupova je oko milion, a za 30 milijardu.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, cols = Math.min(8, 1 << n), x0 = (W - cols * 90) / 2;
      return [...balloons(20, a, (i) => (i < 0 || i >= n ? undefined : f.done || f.set === 0 ? (f.done ? "seen" : "ghost") : f.alive[i] ? "active" : "ghost")),
        label("h", x0, 92, "best, za svaki skup preostalih"),
        ...range(1 << n).map((s) => mark.cell("s" + s, x0 + (s % 8) * 90, 104 + (s >> 3) * 58, 84, 30, s < f.best.length ? f.best[s] : "", { sub: bits(s, n), size: 15, state: s >= f.best.length ? "ghost" : f.done ? (s === f.set ? "found" : "seen") : s === f.set ? "active" : f.from?.includes(s) ? "compare" : "seen" })),
        label("k", W / 2, 354, f.done ? `odgovor: ${f.best.at(-1)}` : "narandžasto: skup koji se računa i oni iz kojih se računa", { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Redosled 3, 1 i redosled 1, 3 ostavljaju iste balone. Ono što sledi je u oba slučaja isto, pa je dovoljno izračunati ga jednom. Skup preostalih staje u bitove jednog broja; vidi ${concept("bitmaska", "Bitmask")}.</p>`],
      ["Zašto je redosled računanja ispravan", `
        <p>Kad se iz skupa skine jedan balon, jedan bit postane nula, pa je novi broj manji. Zato je dovoljno ići redom od 1 naviše: sve što zatreba već je u nizu.</p>`],
      ["Kako se nalaze susedi", `
        <p>Red ovde ne postoji, samo skup. Levi sused balona i je najviši postavljen bit ispod i, a desni najniži iznad i. Prvi daje ${concept("leading-zeros-i-ilog2", "ilog2")}, drugi ${concept("trailing-zeros-i-count-ones", "trailing_zeros")}, oba u nekoliko naredbi, bez petlje.</p>`],
      ["Zamka: prazan deo", `
        <p><code>ilog2</code> od nule prekida program, a <code>trailing_zeros</code> od nule vraća 64, što bi bilo mesto van niza. Zato se nula proverava pre oba, i tada važi broj 1 iz zadatka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>, <b>memorija, O(2ⁿ)</b>. Za 20 balona je to 10,5 miliona pokušaja i 4 MB. Za 300 iz zadatka ne može ni da se zapiše.</p>`],
      ["Kada je ipak pravi izbor", `
        <p>Kad deljenje ne postoji. Da dobitak zavisi, na primer, od broja već puklih balona, sledeće rešenje više ne bi važilo, a ovo bi uz malu izmenu ostalo tačno.</p>`],
    ],
  };

  // ---------- 3. poslednji balon ----------
  const TX = 74, TY = 136, TW = 66, TH = 36;
  const lastOne = {
    id: "poslednji", tab: "3. Poslednji balon", name: "Poslednji balon", file: "last_balloon", best: true, technique: ["Interval DP"], title: "Tabela za svaki deo između dva balona", height: 380,
    time: "O(n³)", space: "O(n²)",
    lead: "Polje (levi, desni) kaže koliko najviše donose baloni strogo između ta dva, dok ta dva još stoje. Za svaki deo se proba ko u njemu puca poslednji.",
    pro: "Jedino rešenje koje stiže do 300 balona, i to za nekoliko milisekundi", con: "Traži da se pitanje obrne, a to nije očigledno",
    why: [["Zašto je izabrano", "Jedino ima složenost koja nije eksponencijalna."], ["Ključ", "Granice dela su baloni koji još stoje, pa je dobitak poslednjeg uvek poznat."]],
    frames({ a }) {
      const n = a.length, { row, best } = solve(a), f = [], done = [];
      f.push({ done: [], hl: ["row[1..=n].copy_from_slice(&nums);"], say: "Redu se sa obe strane doda po jedna jedinica. Sada svaki balon ima oba suseda, i krajevi nisu poseban slučaj. Nule u tabeli su delovi između susednih mesta, u kojima nema nikog." });
      let told = 0;
      for (let l = n - 1; l >= 0; l--) for (let r = l + 2; r < n + 2; r++) {
        let most = 0;
        for (let k = l + 1; k < r; k++) {
          const g = row[l] * row[k] * row[r], L = best[l][k], R = best[k][r], v = g + L + R, better = v > most, end = k === r - 1;
          most = Math.max(most, v);
          const wide = r - l > 2;
          f.push({ done: [...done, ...(end ? [[l, r]] : [])], l, r, k, g, L, R, v, most, end, hl: ["let coins = row[left] * row[last] * row[right];", "let parts = best[left][last] + best[last][right];", ...(end ? ["best[left][right] = most;"] : [])], say: !wide ? `${told++ === 0 ? `Između mesta ${l} i ${r} je samo jedan balon, ${row[k]}, pa je on i poslednji: ` : `Samo ${row[k]}: `}${row[l]} · ${row[k]} · ${row[r]} = ${g}.` : `${k === l + 1 ? `Deo između mesta ${l} i ${r}. ` : ""}Poslednji ${row[k]}: ${row[l]} · ${row[k]} · ${row[r]} = ${g}, levo ${L}, desno ${R}, ukupno ${v}.${k > l + 1 ? (better ? " To je bolje." : " Nije bolje.") : ""}${end ? ` Upisuje se ${most}.` : ""}` });
        }
        done.push([l, r]);
      }
      const c = (n * (n + 1) * (n + 2)) / 6;
      f.push({ done, fin: true, answer: best[0][n + 1], hl: ["best[0][n + 1]"], say: `Polje (0, ${n + 1}) je ceo red, između dve dodate jedinice. Odgovor je <b>${best[0][n + 1]}</b>, posle ${c} ${plural(c, "pokušaja", "pokušaja", "pokušaja")}. Za 300 balona ih je oko četiri i po miliona.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, { row, best } = solve(a), has = (l, r) => f.done.some(([p, q]) => p === l && q === r), m = [];
      m.push(...balloons(34, a, (i) => { const p = i + 1; return p === f.k ? "active" : p === f.l || p === f.r ? "compare" : f.l != null && p > f.l && p < f.r ? "seen" : f.l != null ? "dim" : i < 0 || i >= n ? undefined : "idle"; }));
      m.push(...row.map((_, p) => label("p" + p, X(p, n + 2) + 30, 26, p, { anchor: "middle", size: 12 })));
      m.push(label("th", 20, 104, "best: red je leva granica, kolona desna"));
      range(n + 1).forEach((c) => m.push(label("c" + c, TX + c * TW + 30, TY - 6, c + 1, { anchor: "middle", size: 12 })));
      range(n + 1).forEach((l) => {
        m.push(label("r" + l, TX - 12, TY + l * TH + 21, l, { anchor: "end", size: 12 }));
        for (let r = l + 1; r <= n + 1; r++) {
          const cur = l === f.l && r === f.r, source = f.k != null && ((l === f.l && r === f.k) || (l === f.k && r === f.r)), full = r === l + 1 || has(l, r);
          m.push(mark.cell(`t${l}_${r}`, TX + (r - 1) * TW, TY + l * TH, TW - 4, TH - 4, cur ? f.most : full ? best[l][r] : "", { size: 14, state: f.fin && l === 0 && r === n + 1 ? "found" : cur ? (f.end ? "found" : "active") : source ? "compare" : !full ? "ghost" : r === l + 1 ? "dim" : "seen" }));
        }
      });
      const px = 500;
      if (f.fin) m.push(mark.text("a1", px, 160, `odgovor: ${best[0][n + 1]}`, { size: 18, cls: "strong" }));
      else if (f.k != null) m.push(mark.text("a1", px, 160, `poslednji: ${row[f.k]}`, { size: 16, cls: "strong" }), mark.text("a2", px, 188, `${row[f.l]} · ${row[f.k]} · ${row[f.r]} = ${f.g}`, { size: 15 }), mark.text("a3", px, 214, `levo (${f.l}, ${f.k}): ${f.L}`, { size: 15 }), mark.text("a4", px, 240, `desno (${f.k}, ${f.r}): ${f.R}`, { size: 15 }), mark.text("a5", px, 266, `ukupno: ${f.v}`, { size: 15, cls: "strong" }), mark.text("a6", px, 292, `najviše: ${f.most}`, { size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Neka <code>best[left][right]</code> bude najviše što donose baloni <b>strogo između</b> mesta left i right, dok ta dva još stoje. Od njih mora neki da pukne poslednji. Kad on puca, svih ostalih između više nema, pa su mu susedi baš left i right. Pre toga je delio prostor na dva dela, i oni su već izračunati.</p>
        <p>To je ${concept("dp-po-intervalima", "dinamičko programiranje po intervalima")}, sa jednim obrtom: granice ne pripadaju delu.</p>`],
      ["Zašto je tačno", `
        <p>Svaki redosled pucanja u delu ima tačno jednog poslednjeg, i on je jedan od isprobanih. Dok on stoji, levi baloni za desnog suseda imaju najdalje njega, a desni za levog. Zato pucanja u dva dela mogu da se mešaju proizvoljno, a dobitak ostaje isti. Najbolje za celinu je zbir najboljeg levo i najboljeg desno.</p>`],
      ["Redosled popunjavanja", `
        <p>Polje (l, r) čita polja (l, k) i (k, r) za k između. Prva su u istom redu, levo od njega, a druga u nižim redovima. Zato leva granica ide <b>unazad</b>, a desna unapred. Obrnuto, od l = 0, program bi čitao nule koje još nisu izračunate, i ćutke vratio premalo.</p>`],
      ["Zamka: granica koja pripada delu", `
        <p>Ako se deo opiše sa „od i do j, uključujući oba“, susedi poslednjeg nisu i i j, nego i − 1 i j + 1. To radi, ali traži i pažnju sa praznim delovima, kad j padne ispod i. Sa granicama koje ne pripadaju, prazan deo je samo par susednih mesta, i u tabeli već stoji nula.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n³)</b>, tačno n · (n + 1) · (n + 2) / 6 pokušaja. Za 100 balona je to 171.700, a za 300 je 4.545.100. <b>Memorija, O(n²)</b>: tabela 302 × 302, oko 360 KB. Polovina se ne koristi, jer je left uvek manje od right.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("copy-from-slice", "copy_from_slice")} upiše ulaz između dve jedinice.</li>
        <li>${concept("rev", "rev")} okrene opseg: <code>(0..n).rev()</code> ide od n − 1 do 0.</li>
        <li><code>left + 2..n + 2</code> preskoči prazne delove; najmanji koji se računa ima jedan balon.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 312, title: "Burst Balloons", difficulty: "Teško", url: "https://leetcode.com/problems/burst-balloons/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: igra u kojoj se susedi spajaju i množe se ne sreće u programima; opšti oblik, izbor poslednjeg koraka u delu niza, objašnjen je na stranici pojma Interval DP",
      summary: "Kojim redom probušiti balone da zbir proizvoda sa susedima bude najveći.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Backtracking", "Bitmask", "Dynamic programming", "Interval DP"],
      structures: ["Bitmask", "Matrix", "Vec"],
      rust: ["Vec::insert", "Vec::remove", "copy_from_slice", "get", "leading_zeros and ilog2", "rev", "trailing_zeros and count_ones"],
    },
    input: {
      fields: [{ id: "a", label: "baloni", size: 24 }],
      presets: [
        { label: "LeetCode 1", values: { a: "3, 1, 5, 8" } },
        { label: "LeetCode 2", values: { a: "1, 5" } },
        { label: "Nula između velikih", values: { a: "9, 0, 9" } },
        { label: "Jedan balon", values: { a: "7" } },
        { label: "Pet balona", values: { a: "2, 4, 3, 1, 6" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`baloni: za prikaz od 1 do ${MAX_N} brojeva, razdvojenih zarezom; zadatak dozvoljava do 300.`);
        if (items.some((s) => !/^\d+$/.test(s) || +s > 100)) throw new Error("baloni: brojevi su celi, od 0 do 100.");
        return { a: items.map(Number) };
      },
      random(rnd) { const top = [4, 10, 101][Math.floor(rnd() * 3)]; return { a: Array.from({ length: 1 + Math.floor(rnd() * MAX_N) }, () => Math.floor(rnd() * top)) }; },
      /** Nezavisno od scena: svaki redosled odigran nad pravim redom. */
      valid({ a }, ans) {
        const play = (r) => (r.length ? Math.max(...r.map((x, i) => (r[i - 1] ?? 1) * x * (r[i + 1] ?? 1) + play([...r.slice(0, i), ...r.slice(i + 1)]))) : 0);
        return play(a) === ans;
      },
    },
    scenes: [task, all, sub, lastOne],
    compare: {
      nLabel: "broj balona",
      race: [3, 5, 8, 10],
      layouts: [["n", "slučajni brojevi od 0 do 100"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji red. Svi redosledi su mereni do 10 balona, a skupovi do 20; za 10 i više balona su mereni samo jednom.",
      verdictTitle: "Izabrano: poslednji balon",
      verdict(bench, num) {
        const at = (n) => bench.n.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const k = "last_balloon", names = { all_orders: "svi redosledi", subsets: "skup preostalih" }, top = at(300);
        const loses = bench.n.flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r[k] * 0.97).map((s) => `${names[s]}, n = ${r.n}: ${t(r[s])} prema ${t(r[k])}`));
        return `<p>Jedino rešenje sa O(n³); druga dva su eksponencijalna. Za najviše dozvoljenih 300 balona mu treba ${t(top[k])}.</p>
        <ul><li><b>Zašto ne svi redosledi:</b> za 10 balona traju ${t(at(10).all_orders)}, a izabrano ${t(at(10)[k])}. Svaki sledeći balon množi vreme svojim rednim brojem.</li>
        <li><b>Zašto ne skup preostalih:</b> za 20 balona traje ${t(at(20).subsets)} prema ${t(at(20)[k])}. Svaki sledeći balon ga više nego udvostruči.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}. Tada je skuplje napraviti tabelu nego isprobati sve.` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Koliko još može:</b> isti račun sa dve unutrašnje petlje koje su zamenile mesta, opisan ispod, za 300 balona traje ${t(top.by_rows)}, dakle ${x(top[k], top.by_rows)} puta kraće, a za 20 balona ${t(at(20).by_rows)} prema ${t(at(20)[k])}. Rekurzija sa pamćenjem za 300 traje ${t(top.memo)}.</li></ul>`;
      },
      article: [
        ["Šta je stanje", `
          <table><thead><tr><th>rešenje</th><th>šta se pamti o redu</th><th>različitih stanja za n = 10</th></tr></thead><tbody>
          <tr><td>svi redosledi</td><td>ništa, sve se rešava iznova</td><td>3.628.800 redosleda</td></tr>
          <tr><td>skup preostalih</td><td>koji baloni još stoje</td><td>1.024 skupa</td></tr>
          <tr><td>poslednji balon</td><td>dve granice</td><td>55 delova</td></tr></tbody></table>
          <p>Svako sledeće rešenje pamti manje, a i dalje dovoljno. Najveći skok ne dolazi od bržeg računanja, nego od drugačijeg pitanja.</p>`],
        ["Brža tabela: petlje u drugom redosledu", `
          <p>Izabrano rešenje za svako polje čita <code>best[last][right]</code> niz kolonu, a to su skokovi iz reda u red. Ako se zamene dve unutrašnje petlje, pa se za izabrano <code>last</code> odjednom poprave sva polja (left, right) desno od njega, sve tri strane se čitaju po redovima. Kad na red dođe <code>last</code>, polje (left, last) je već dobilo sve kandidate, jer su svi manji od <code>last</code> obrađeni.</p>
          <p>Za mnogo balona je to osetno brže, a za malo balona nešto sporije. Na stranici je ostao oblik u kom se jedno polje dovrši pre sledećeg, jer se u njemu vidi izbor poslednjeg balona. Isti potez, zamena petlji da bi se čitalo po redovima, odlučio je i kod <a href="../leetcode_0311_sparse_matrix_multiplication/index.html#preskoci_nule">množenja matrica</a>.</p>`],
        ["Isti obrazac u drugim zadacima", `
          <p>Pitanje „šta se desi poslednje“ rešava i množenje niza matrica (koje množenje je poslednje), i sečenje štapa na zadatim mestima. U zadatku <a href="../leetcode_0241_different_ways_to_add_parentheses/index.html#tabela">Different Ways to Add Parentheses</a> se isto tako bira operacija koja se izvrši poslednja.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Ista podela, od celog reda naniže. Ne mora da se smišlja redosled popunjavanja, ali je u merenju nekoliko puta sporija. Preskočiti ne može ništa, jer su svi delovi potrebni. Vidi ${concept("memoizacija", "Memoization")}.</li>
          <li><b>Tabela po dužini dela.</b> Spoljna petlja ide od kraćih ka dužim delovima. Isti broj koraka i ista polja, samo drugi dozvoljen redosled.</li>
          <li><b>Izbacivanje nula unapred.</b> Balon sa nulom može odmah da pukne i ne donosi ništa, pa je red kraći. U najgorem slučaju nula nema.</li>
          <li><b>Pohlepni izbor.</b> Nije tačan; primer je u prvoj sceni.</li></ul>`],
      ],
    },
  });
})();
