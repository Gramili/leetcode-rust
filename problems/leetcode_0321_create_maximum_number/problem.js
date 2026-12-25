// Create Maximum Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const digits = (n) => `${n} ${plural(n, "cifra", "cifre", "cifara")}`;
  /** Drugi i četvrti padež: „broj od 1 cifre“, „uzima 1 cifru“. */
  const digitsGen = (n) => `${n} ${plural(n, "cifre", "cifre", "cifara")}`;
  const digitsAcc = (n) => `${n} ${plural(n, "cifru", "cifre", "cifara")}`;
  const word = (a) => a.join("");
  const MAX = 6;

  // ---------- račun ----------
  /** Poređenje ostataka kao u Rustu: prva razlika, a početak drugog je manji. */
  const compare = (a, c) => { for (let i = 0; i < a.length && i < c.length; i++) if (a[i] !== c[i]) return a[i] - c[i]; return a.length - c.length; };
  /** Prva najveća cifra u narednih `room` od `from`, ili -1. */
  const peak = (x, from, room) => { let at = -1; for (let p = from; p < Math.min(x.length, from + room); p++) if (at < 0 || x[p] > x[at]) at = p; return at; };
  /** Mesta cifara jednog najboljeg broja: [0 ili 1, mesto]. Koristi ih scena zadatka. */
  const answerPicks = ({ a, c, k }) => {
    let front = [{ i: 0, j: 0, picks: [] }];
    for (let left = k; left > 0; left--) {
      const limit = a.length + c.length - left + 1, all = [];
      for (const s of front) {
        const p = peak(a, s.i, limit - s.i - s.j), q = peak(c, s.j, limit - s.i - s.j);
        if (p >= 0) all.push({ d: a[p], i: p + 1, j: s.j, picks: [...s.picks, [0, p]] });
        if (q >= 0) all.push({ d: c[q], i: s.i, j: q + 1, picks: [...s.picks, [1, q]] });
      }
      const top = Math.max(...all.map((s) => s.d));
      front = all.filter((s) => s.d === top && !all.some((t) => t !== s && t.d === top && t.i <= s.i && t.j <= s.j && (t.i < s.i || t.j < s.j || all.indexOf(t) < all.indexOf(s))));
    }
    return front[0].picks;
  };

  // ---------- crtanje ----------
  const CW = 54, CH = 44, LEFT = 190, X = (i) => LEFT + i * CW, mid = (i) => X(i) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 16) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Jedan ulazni niz: ime levo, a ispod svake cifre njeno mesto. */
  const row = (key, y, name, nums, look) => [label(key + "_n", LEFT - 18, y + 28, name, { anchor: "end" }),
    ...nums.flatMap((d, i) => [mark.cell(key + i, X(i), y, CW - 4, CH, d, { size: 21, state: look(i) }), label(key + "x" + i, mid(i), y + CH + 15, i, { anchor: "middle", size: 11 })])];
  /** Red cifara koje su već izabrane. */
  const strip = (key, y, name, list, look = () => "seen") => [label(key + "_n", LEFT - 18, y + 26, name, { anchor: "end" }), ...list.map((d, i) => mark.cell(key + i, LEFT + i * 46, y, 42, 40, d, { size: 19, state: look(i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najveći broj od k cifara, iz dva niza", height: 300,
    lead: "Iz dva niza cifara uzima se ukupno <b>k</b> cifara, tako da nastane što veći broj. Cifre iz istog niza moraju da zadrže redosled, a između nizova sme da se prelazi po volji.",
    frames(input) {
      const { a, c, k } = input, picks = answerPicks(input), ans = picks.map(([w, p]) => (w ? c : a)[p]), f = [], spare = a.length + c.length - k;
      f.push({ picks: [], say: `Ukupno ima ${digits(a.length + c.length)}, a broj treba da ima ${k}. ${spare ? `Tačno ${digits(spare)} ${plural(spare, "mora", "moraju", "mora")} da se ${plural(spare, "izostavi", "izostave", "izostavi")}.` : "Koriste se sve, pa se bira samo kako se nizovi prepliću."}` });
      const sorted = [...a, ...c].sort((x, y) => y - x).slice(0, k);
      f.push({ picks: [], row: sorted, name: "po veličini", state: "compare", note: "redosled nije poštovan", say: word(sorted) === word(ans) ? `Kad bi redosled bio slobodan, najveći broj bi bio ${b(word(sorted))}. Ovde se on slučajno dobija i sa pravilom.` : `Kad bi redosled bio slobodan, najveći broj bi bio ${b(word(sorted))}. Ali cifre istog niza ne smeju da zamene mesta, pa on ne može da nastane.` });
      // pohlepno bez gledanja unapred: veća od dve prve cifre
      let i = 0, j = 0;
      const naive = [];
      while (naive.length < k) { if (j >= c.length || (i < a.length && a[i] > c[j])) naive.push(a[i++]); else naive.push(c[j++]); }
      const lost = compare(naive, ans) < 0;
      f.push({ picks: [], row: naive, name: "samo prve cifre", state: "compare", note: lost ? "dozvoljeno, ali nije najveće" : "ovde slučajno dovoljno", say: `Pokušaj bez razmišljanja: gledaju se samo prve cifre nizova i uzima se veća, a kad su iste, ona iz drugog. Nastaje ${b(word(naive))}. ${lost ? "Broj je dozvoljen, ali nije najveći: veća cifra ume da stoji iza manje, a kod istih je važno šta dolazi posle." : "Za ovaj ulaz je to i najveći broj, ali pravilo ne važi uvek."}` });
      const own = picks.filter(([w]) => !w).length;
      f.push({ picks, row: ans, name: "broj", state: "active", note: `iz prvog ${own}, iz drugog ${k - own}`, say: `Bolje: iz prvog niza ${own === 0 ? "ništa" : digitsAcc(own)}, a iz drugog ${k - own === 0 ? "ništa" : digitsAcc(k - own)}. ${spare ? "Izostavljene cifre bi broj samo umanjile." : "Cela težina je u redosledu."}` });
      f.push({ picks, row: ans, name: "odgovor", state: "found", done: true, note: "najveći mogući broj", answer: ans, say: `Odgovor je ${b(word(ans))}, kao niz cifara. Na svakom mestu stoji najveća cifra posle koje još ima dovoljno cifara do kraja.` });
      return f;
    },
    draw(f, { a, c }) {
      const look = (w) => (i) => (!f.picks.length ? "idle" : f.picks.some(([x, p]) => x === w && p === i) ? f.state : "ghost");
      const m = [...row("a", 30, "nums1", a, look(0)), ...row("c", 112, "nums2", c, look(1))];
      if (f.row) m.push(...strip("r", 200, f.name, f.row, () => f.state));
      m.push(center("n", 278, f.note ?? "koje cifre, i kojim redom?"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli dva reda ljudi sa ciframa na leđima. Iz bilo kog reda sme da izađe onaj ko je na početku, ili da se vrati kući. Redom kojim izlaze nastaje broj. Treba ih propuštati tako da broj od k cifara bude što veći.</p>
        <p>Primeri: iz ${code("[3, 4, 6, 5]")} i ${code("[9, 1, 2, 5, 8, 3]")} za k = 5 nastaje 98653. Iz ${code("[6, 7]")} i ${code("[6, 0, 4]")} za k = 5 nastaje 67604. Iz ${code("[3, 9]")} i ${code("[8, 9]")} za k = 3 nastaje 989.</p>`],
      ["Šta znači veći broj", `
        <p>Svi kandidati imaju tačno k cifara. Zato je veći onaj koji na prvom mestu razlike ima veću cifru, i to je ${concept("leksikografski-poredak", "leksikografski poredak")} nizova. Prva cifra je važnija od svih ostalih zajedno, pa se odlučuje sleva nadesno. Vodeća nula sme da postoji: rezultat je niz cifara, a ne broj u nekom tipu.</p>`],
      ["Zamka: ista cifra na oba početka", `
        <p>Kad su prve cifre različite, jasno je koja se uzima. Kad su iste, <b>nije</b> svejedno. Kod ${code("[6, 7]")} i ${code("[6, 0, 4]")} uzimanje šestice iz drugog niza otkriva nulu, a iz prvog sedmicu. Sva težina ovog zadatka je u tom slučaju: ili se gleda dalje, ili se pamte obe mogućnosti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki niz ima od 1 do 500 cifara od 0 do 9.</li>
        <li>k je najmanje 1, a najviše koliko oba niza imaju zajedno. Zato odgovor uvek postoji.</li></ul>`],
    ],
  };

  // ---------- 1. svi izbori ----------
  const every = {
    id: "svi_izbori", tab: "1. Svi izbori", name: "Svi izbori", file: "every_choice", technique: ["Backtracking", "Brute force"], title: "Sledeća cifra može da bude bilo koja", height: 330,
    time: "O(3ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Rekurzija za sledeću cifru proba svaku preostalu, prvo iz prvog, pa iz drugog niza. Kad ih skupi k, broj uporedi sa najboljim do tada.",
    pro: "Prati tekst zadatka od reči do reči, pa služi kao provera ostalih", con: "Broj pokušaja raste eksponencijalno sa dužinom nizova",
    why: [["Prednost", "Nema nikakvog zaključivanja koje bi moglo da bude pogrešno."], ["Mana", "Dva niza od po 10 cifara i k = 10 daju već oko 38 miliona pokušaja."]],
    frames({ a, c, k }) {
      const f = [];
      let best = [], count = 0;
      const path = [], wins = [];
      f.push({ picks: [], best: [], k: 0, hl: ["let mut best = Vec::new();"], say: `Traži se broj od ${digitsGen(k)}. Na početku još ništa nije izabrano, a najbolji broj je prazan niz, manji od svakog drugog.` });
      f.push({ picks: [[0, 0]], best: [], k: 0, hl: ["path.push(a[i]);"], say: `Za prvu cifru se redom proba svaka, počev od ${b(a[0])} sa početka prvog niza. Posle svakog izbora rekurzija isto pitanje postavi za ostatke oba niza.` });
      const go = (i, j) => {
        if (path.length === k) {
          count++;
          const now = path.map(([w, p]) => (w ? c : a)[p]);
          if (compare(now, best) > 0) {
            const old = best;
            best = now;
            wins.push({ picks: [...path], best, old, k: count });
          }
          return;
        }
        if (a.length - i + c.length - j < k - path.length) return;
        for (let p = i; p < a.length; p++) { path.push([0, p]); go(p + 1, j); path.pop(); }
        for (let q = j; q < c.length; q++) { path.push([1, q]); go(i, q + 1); path.pop(); }
      };
      go(0, 0);
      // kad je poboljšanja mnogo, prikazuju se prva četiri i poslednjih šest
      const skipped = wins.length > 12 ? wins.length - 10 : 0;
      wins.forEach((w, t) => {
        if (skipped && t >= 4 && t < 4 + skipped) return;
        const now = word(w.best), jump = skipped && t === 4 + skipped;
        f.push({ picks: w.picks, best: w.best, better: true, k: w.k, hl: ["best.clone_from(path);"], say: t === 0 ? `Prvi ceo broj je ${b(now)}. Zasad je i najbolji, jer drugog nema.` : `${jump ? `Još ${skipped} ${plural(skipped, "poboljšanje je preskočeno", "poboljšanja su preskočena", "poboljšanja je preskočeno")} na slici. ` : ""}Pokušaj ${w.k}: ${b(now)} je veće od ${word(w.old)}, pa je novi najbolji.${t === 1 && w.k > 2 ? " Pokušaji između nisu dali veći broj." : ""}` });
      });
      f.push({ picks: [], best, k: count, done: true, answer: best, hl: ["extend(&nums1, &nums2, k as usize, &mut Vec::new(), &mut best);"], say: `${count === 1 ? "Drugog pokušaja nema." : `Broj završenih pokušaja: ${count}.`} Najveći broj je ${b(word(best))}.${count > 1 ? " Prikazani su samo oni koji su popravili najbolji; ostali su izračunati uzalud." : ""}` });
      return f;
    },
    draw(f, { a, c }) {
      const look = (w) => (i) => (f.done || !f.picks.length ? "idle" : f.picks.some(([x, p]) => x === w && p === i) ? "active" : "ghost");
      return [...row("a", 24, "nums1", a, look(0)), ...row("c", 100, "nums2", c, look(1)),
        ...strip("p", 180, "path", f.picks.map(([w, p]) => (w ? c : a)[p]), () => "active"),
        ...strip("b", 238, "best", f.best, () => (f.better || f.done ? "found" : "seen")),
        center("n", 314, `završenih pokušaja: ${f.k}`)];
    },
    article: [
      ["Ideja", `
        <p>Broj se piše sleva. Sledeća cifra je bilo koja neiskorišćena iz prvog ili iz drugog niza. Kad se uzme cifra sa mesta i, sve levo od nje u istom nizu otpada, jer redosled mora da ostane. To je ${concept("vracanje-unazad", "Backtracking")} bez ikakvog odsecanja, osim jednog: ako preostalih cifara nema dovoljno ni kad se uzmu sve, grana se prekida.</p>`],
      ["Zašto je tačno", `
        <p>Svaki dozvoljen broj je određen time koja se cifra uzima prva, koja druga i tako dalje. Rekurzija prolazi baš kroz te izbore, svaki tačno jednom. Isti broj može da nastane iz različitih mesta, ali to kvari samo brzinu.</p>`],
      ["Koliko pokušaja ima", `
        <p>Svaki izbor može da se zapiše kao reč od m + n slova, a slova su „uzmi iz prvog“, „uzmi iz drugog“ i „preskoči“. Preskakanje pripada onom nizu iz kog se sledeće uzima, pa ne mora da se piše kojem. Različiti izbori daju različite reči, a reči ima najviše 3<sup>m+n</sup>. Otuda <b>O(3ᵐ⁺ⁿ)</b>.</p>
        <p><b>Memorija, O(m + n)</b>: rekurzija je duboka najviše k, i toliko su dugački <code>path</code> i <code>best</code>.</p>`],
      ["Gde se rad ponavlja", `
        <p>Kad se dva različita početka završe na istim mestima u oba niza, ostatak je isti, a računa se svaki put iznova. Još gore: ako je jedan početak manji od drugog, njegov ostatak uopšte ne mora da se gleda. Baš na tome počiva treće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Preostali delovi nizova su ${concept("isecak", "isečci")}: <code>&amp;a[i + 1..]</code> ne kopira ništa, i sme da bude prazan.</li>
        <li><code>*path &gt; *best</code> poredi nizove leksikografski, bez petlje. Prazan niz je manji od svakog, pa prvi broj uvek pobedi.</li>
        <li><code>type Digits</code> je samo kraće ime za <code>Vec&lt;i32&gt;</code>, da potpis stane u red.</li></ul>`],
    ],
  };

  // ---------- 2. podela i spajanje ----------
  /** Monotoni stek jednog niza: mesta koja ostaju i razlozi odbacivanja. */
  const pick = (nums, count) => {
    let spare = nums.length - count;
    const stack = [], gone = [];
    nums.forEach((d, i) => {
      while (spare > 0 && stack.length && nums[stack.at(-1)] < d) { gone.push([nums[stack.pop()], d]); spare--; }
      stack.push(i);
    });
    return { keep: stack.slice(0, count), gone, tail: stack.slice(count).map((i) => nums[i]) };
  };
  const split = {
    id: "podela", tab: "2. Podela i spajanje", name: "Podela i spajanje", file: "split_and_merge", technique: ["Greedy", "Monotonic stack", "Merging sorted arrays"], title: "Koliko iz prvog, a koliko iz drugog?", height: 340,
    time: "O(k · (m + n + k²))", space: "O(m + n)",
    lead: "Za svaku podelu, i cifara iz prvog i k − i iz drugog niza, nađe se najbolji deo svakog niza, pa se delovi spoje u najveći broj. Pobeđuje najbolja podela.",
    pro: "Zadatak se raspada na tri manja, i svaki ima kratko rešenje", con: "Sve se računa iznova za svaku podelu, a kod ponovljenih cifara je i poređenje ostataka dugačko",
    why: [["Prednost", "Kad se uzimaju sve cifre, podela je samo jedna, i ovo je najbrže."], ["Mana", "Od svih izračunatih brojeva se zadrži samo jedan."]],
    frames({ a, c, k }) {
      const f = [], lo = Math.max(0, k - c.length), hi = Math.min(k, a.length);
      f.push({ hl: ["let fewest = k.saturating_sub(nums2.len());"], best: [], say: `Iz prvog niza može da dođe najmanje ${lo}${lo ? `, jer drugi ima samo ${digitsAcc(c.length)}` : ""}, a najviše ${hi}. ${hi === lo ? "Moguća je samo jedna podela." : `Podela zato ima ${hi - lo + 1}, i svaka se računa posebno.`}` });
      let best = [], told = false, tieTold = false;
      const lost = (name, { gone, tail }, count, len) => {
        if (!count) return `Iz ${name} se ne uzima ništa.`;
        if (count === len) return `Iz ${name} se uzimaju sve cifre, pa nema šta da se bira.`;
        const parts = [...gone.map(([x, y]) => `${x} odlazi jer posle nje stiže ${y}`), ...(tail.length ? [`${tail.length === 1 ? `poslednja, ${tail[0]},` : `sa kraja ${tail.join(", ")}`} ${tail.length === 1 ? "je višak" : "su višak"}`] : [])];
        return `Iz ${name} ostaje ${count} od ${len}: ${parts.join("; ")}.`;
      };
      for (let i = lo; i <= hi; i++) {
        const p = pick(a, i), q = pick(c, k - i), n = i - lo + 1, base = { i, p: p.keep, q: q.keep, best };
        if (n <= 2) {
          f.push({ ...base, q: null, merged: [], hl: ["while spare > 0 && stack.last().is_some_and(|&top| top < digit) {"], say: `Podela ${i} + ${k - i}. ${lost("prvog niza", p, i, a.length)}${told || !i || !p.gone.length ? "" : " Manja cifra ispred veće smeta, dok god ima viška za odbacivanje."}` });
          if (i && p.gone.length) told = true;
          f.push({ ...base, merged: [], hl: ["stack.truncate(count);"], say: lost("drugog niza", q, k - i, c.length) });
        } else f.push({ ...base, merged: [], hl: [".map(|i| merge(&pick(&nums1, i), &pick(&nums2, k - i)))"], say: `Podela ${i} + ${k - i}, istim postupkom: ${i ? `iz prvog ${b(word(p.keep.map((x) => a[x])))}` : "iz prvog ništa"}, ${k - i ? `iz drugog ${b(word(q.keep.map((x) => c[x])))}` : "iz drugog ništa"}.` });
        const merged = [];
        let x = 0, y = 0, emptied = false;
        while (merged.length < k) {
          const ra = p.keep.slice(x).map((t) => a[t]), rc = q.keep.slice(y).map((t) => c[t]), one = compare(ra, rc) > 0;
          let why;
          if (emptied) why = `I sledeća je iz ${one ? "prvog" : "drugog"} dela: ${b((one ? ra : rc)[0])}.`;
          else if (!ra.length || !rc.length) { emptied = true; why = `${ra.length ? "Drugi" : "Prvi"} deo je prazan, pa ostatak dolazi iz ${ra.length ? "prvog" : "drugog"}. Prva je ${b((one ? ra : rc)[0])}.`; }
          else if (ra[0] !== rc[0]) why = `${Math.max(ra[0], rc[0])} je veće od ${Math.min(ra[0], rc[0])}, pa se uzima iz ${one ? "prvog" : "drugog"} dela.`;
          else {
            let t = 0;
            while (t < ra.length && t < rc.length && ra[t] === rc[t]) t++;
            why = `Obe prve cifre su ${ra[0]}. Porede se celi ostaci, ${word(ra)} i ${word(rc)}: ${t < ra.length && t < rc.length ? `na ${t + 1}. mestu ${Math.max(ra[t], rc[t])} pobeđuje ${Math.min(ra[t], rc[t])}` : ra.length === rc.length ? "potpuno su isti, pa je svejedno" : "kraći je početak dužeg, pa pobeđuje duži"}. Uzima se iz ${one ? "prvog" : "drugog"}.${tieTold ? "" : " Tako se ranije otkriva veća cifra."}`;
            tieTold = true;
          }
          merged.push((one ? ra : rc)[0]);
          if (one) x++; else y++;
          if (n <= 2) f.push({ ...base, x, y, now: one ? [0, p.keep[x - 1]] : [1, q.keep[y - 1]], merged: [...merged], hl: ["let larger = if a > b { &mut a } else { &mut b };"], say: why });
        }
        const better = compare(merged, best) > 0, old = best;
        if (better) best = merged;
        f.push({ i, p: p.keep, q: q.keep, x, y, merged, best, better, closed: true, hl: [".max()"], say: `Ova podela daje ${b(word(merged))}. ${!old.length ? "Prva je, pa je zasad najbolja." : better ? `To je veće od ${word(old)}, pa je nova najbolja.` : `Nije veće od ${word(old)}.`}` });
      }
      f.push({ best, done: true, answer: best, hl: [".unwrap_or_default()"], say: `${hi === lo ? "Jedina podela je izračunata" : `${plural(hi - lo + 1, "Izračunata je", "Izračunate su", "Izračunato je")} ${hi - lo + 1} ${plural(hi - lo + 1, "podela", "podele", "podela")}`}. Najveći broj je ${b(word(best))}.` });
      return f;
    },
    draw(f, { a, c, k }) {
      const look = (keep, w, used) => (i) => {
        if (!f.p || !keep) return "idle";
        const at = keep.indexOf(i);
        if (at < 0) return "ghost";
        if (f.now && f.now[0] === w && f.now[1] === i) return "active";
        return at < (used ?? 0) ? "dim" : "seen";
      };
      return [...row("a", 24, "nums1", a, look(f.p, 0, f.x)), ...row("c", 100, "nums2", c, look(f.q, 1, f.y)),
        ...strip("m", 180, "spojeno", f.merged ?? [], (i) => (f.closed ? (f.better ? "found" : "compare") : i === f.merged.length - 1 ? "active" : "seen")),
        ...strip("b", 238, "najbolje", f.best, () => (f.better || f.done ? "found" : "seen")),
        center("n", 318, f.done ? "gotovo" : f.i == null ? `k = ${k}` : `podela: ${f.i} iz prvog, ${k - f.i} iz drugog`)];
    },
    article: [
      ["Ideja", `
        <p>Ne zna se koliko cifara dolazi iz kog niza, ali mogućnosti je malo: najviše k + 1. Za zadatu podelu ostaju dva nezavisna pitanja. Prvo: koji je najveći broj od i cifara jednog niza? Drugo: kako da se dva gotova dela isprepletu u najveći broj?</p>`],
      ["Najbolji deo jednog niza", `
        <p>To radi ${concept("monotoni-stek", "Monotonic stack")}. Iz niza dužine L ostaje i cifara, pa L − i sme da se odbaci. Kad stigne veća cifra, manje ispred nje se skidaju sve dok ima viška. Prvo mesto na kom se dva broja razlikuju tada ima veću cifru, a to je sve što se računa. Ako višak ostane neiskorišćen, niz na steku ne raste, i odseca se sa kraja.</p>
        <p>Isti stek, sa drugačijim uslovom za skidanje, rešava zadatak <a href="../leetcode_0316_remove_duplicate_letters/index.html#stek">316</a>.</p>`],
      ["Spajanje poredi cele ostatke", `
        <p>Spajanje liči na ono iz zadatka <a href="../leetcode_0088_merge_sorted_array/index.html">88</a>, ali delovi nisu uređeni. Kad su prve cifre različite, uzima se veća. Kad su iste, bira se onaj deo čiji je <b>ceo ostatak</b> veći. Tada se ranije otkriva veća cifra. Kod ${code("[6, 7]")} i ${code("[6, 0, 4]")} se zato kreće iz prvog. Ako je jedan ostatak početak drugog, prednost ima duži, a takvo je i poređenje isečaka u Rustu.</p>`],
      ["Zašto je tačno", `
        <p>Najbolji broj ima neku podelu, i ta podela se isproba. Unutar nje je najbolji deo svakog niza dovoljan: ako se bilo koji deo zameni većim, a preplitanje ostane isto, na prvom mestu razlike broj dobija veću cifru. Ostaje preplitanje, a njega rešava poređenje ostataka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · (m + n + k²))</b>. Podela ima najviše k + 1. Stek u svakoj pročita oba niza, a spajanje napravi k koraka. Svaki korak poredi ostatke, a to u najgorem slučaju traje do kraja kraćeg, dakle O(k). Najgori slučaj su iste cifre svuda. Kod nasumičnih cifara se poređenje završi na prvom ili drugom mestu.</p>
        <p><b>Memorija, O(m + n)</b>: dva steka i spojen broj, i najbolji do sada. Svaka podela ih pravi iznova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>if a &gt; b { &amp;mut a } else { &amp;mut b }</code> bira <b>promenljivu</b>, a ne vrednost. Posle toga <code>*larger = rest</code> skrati baš taj ostatak, pa se kod za dva niza ne piše dvaput.</li>
        <li>Zbog toga oba isečka moraju da imaju isti životni vek <code>'a</code>. Bez te oznake kompajler javlja grešku, jer bi kroz <code>larger</code> jedan mogao da se upiše na mesto drugog. Vidi ${concept("zivotni-vek", "Lifetimes")}.</li>
        <li><code>max()</code> nad iteratorom poredi gotove <code>Vec</code>-ove leksikografski. ${concept("saturating-mul", "Zasićeno")} oduzimanje, <code>saturating_sub</code>, daje nulu kad drugi niz sam može da pokrije k.</li>
        <li><code>split_first</code> odvaja prvu cifru od ostatka i vraća <code>None</code> kad ih više nema. Vidi ${concept("split-first", "split_first")}.</li></ul>`],
    ],
  };

  // ---------- 3. front ----------
  const NAMES = "ABCDEFGHIJKLM";
  const pair = ([i, j]) => `(${i}, ${j})`;
  const front = {
    id: "front", tab: "3. Cifra po cifra", name: "Cifra po cifra, sa frontom", file: "frontier", best: true, technique: ["Greedy", "Pareto front", "Monotonic stack"], title: "Kad je izbor nerešen, zapamti obe mogućnosti", height: 360,
    time: "O(m + n + k · min(m, n))", space: "O(m + n)",
    lead: "Broj se piše cifru po cifru, i svaka je najveća moguća. Pamte se svi parovi (i, j), koliko je potrošeno od svakog niza, sa kojih baš taj početak može dalje. Lošiji parovi se brišu.",
    pro: "Svaka cifra se odredi jednom i konačno, bez podela i bez poređenja ostataka", con: "Kad se uzimaju sve cifre, sporije je od običnog spajanja",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju. I u merenju je najbrže ili skoro najbrže, osim kad se uzimaju sve cifre."], ["Ključ", "Kod istih cifara se ne odlučuje unapred. Odluku donese sledeća različita cifra."]],
    frames({ a, c, k }) {
      const f = [], total = a.length + c.length, ans = [];
      let fr = [[0, 0]], roomTold = false, dropTold = false, tieTold = false;
      f.push({ fr, ans: [], hl: ["let mut front = vec![(0, 0)];"], say: `Ništa još nije potrošeno, pa postoji samo jedan par, ${b("A = (0, 0)")}. Strelice pokazuju sledeću neiskorišćenu cifru u svakom nizu. ${total > k ? `Usput ${plural(total - k, "mora da se preskoči", "moraju da se preskoče", "mora da se preskoči")} ${digits(total - k)}.` : "Nijedna cifra ne sme da se preskoči."}` });
      for (let missing = k - 1; missing >= 0; missing--) {
        const limit = total - missing;
        let digit = -1, one = [], two = [];
        fr.forEach(([i, j], s) => {
          const room = limit - i - j, p = peak(a, i, room), q = peak(c, j, room), top = Math.max(p < 0 ? -1 : a[p], q < 0 ? -1 : c[q]), was = digit;
          if (top > digit) { digit = top; one = []; two = []; }
          const hitA = p >= 0 && a[p] === digit, hitC = q >= 0 && c[q] === digit;
          if (hitA) one.push([p + 1, j]);
          if (hitC) two.push([i, q + 1]);
          const head = roomTold ? `Par ${NAMES[s]}, prozor ${room}.` : `Posle ove cifre mora da ih ostane još ${missing}. Zato se iz para ${NAMES[s]} gleda prozor od ${digitsGen(room)} u svakom nizu, počev od strelice.`;
          roomTold = true;
          let tail;
          if (top < was) tail = `Najveća je ${top}, a već je nađena ${was}. Ovaj par otpada: broj bi mu odavde bio manji.`;
          else if (hitA && hitC) { tail = `Najveća je ${b(top)}, i to u oba niza.${tieTold ? " Ostaju obe mogućnosti." : " Ne zna se koja je bolja, pa se pamte obe mogućnosti."}`; tieTold = true; }
          else tail = `Najveća je ${b(top)}, u ${hitA ? "prvom" : "drugom"} nizu${was >= 0 && top > was ? `. Veća je od dosadašnje ${was}, pa ono što je nađeno za ${was} otpada` : was === top ? ", ista kao kod ranijeg para" : ""}.`;
          f.push({ fr, s, win: [i, j, room], hit: [hitA ? p : -1, hitC ? q : -1], ans: [...ans], digit, hl: top > was ? ["digit = best;"] : ["let room = limit - i - j;"], say: `${head} ${tail}` });
        });
        ans.push(digit);
        const all = [...one, ...two].sort((x, y) => x[0] - y[0] || x[1] - y[1]), next = [];
        for (const s of all) if (!next.length || s[1] < next.at(-1)[1]) next.push(s);
        const out = all.length - next.length;
        fr = next;
        let extra = "";
        if (out) { extra = ` ${out === 1 ? "Jedan par je otpao" : `${plural(out, "Otpao je", "Otpala su", "Otpalo je")} ${out} ${plural(out, "par", "para", "parova")}`}${dropTold ? "." : ": postoji drugi koji ni u jednom nizu nije dalje, pa može sve što i taj."}`; dropTold = true; }
        f.push({ fr, ans: [...ans], step: true, hl: ["front.push((i, j))"], say: `${ans.length}. cifra je ${b(digit)}. ${fr.length === 1 ? `Dalje se ide samo iz para ${pair(fr[0])}.` : `Do istog početka ${b(word(ans))} ${plural(fr.length, "vodi", "vode", "vodi")} ${fr.length} ${plural(fr.length, "par", "para", "parova")}: ${fr.map(pair).join(", ")}.`}${extra}` });
      }
      f.push({ fr, ans, done: true, answer: ans, hl: ["answer.push(digit);"], say: `Izabrano je svih ${k}. Odgovor je ${b(word(ans))}, i nijedna cifra nije menjana pošto je upisana.` });
      return f;
    },
    draw(f, { a, c }) {
      const wins = f.win, look = (w) => (i) => {
        if (f.done) return "dim";
        if (!wins) return i < Math.min(...f.fr.map((s) => s[w])) ? "ghost" : "idle";
        if (i === f.hit[w]) return "active";
        return i < wins[w] ? "ghost" : i < wins[w] + wins[2] ? "compare" : "idle";
      };
      const m = [...row("a", 48, "nums1", a, look(0)), ...row("c", 124, "nums2", c, look(1))];
      if (!f.done) f.fr.forEach(([i, j], s) => {
        if (wins && s !== f.s) return;
        m.push(mark.pointer("i" + s, mid(i), 42, NAMES[s], { down: true, state: "active" }), mark.pointer("j" + s, mid(j), 190, NAMES[s], { state: "active" }));
      });
      m.push(label("f_n", 96, 256, "front", { anchor: "end" }));
      f.fr.forEach((s, n) => m.push(mark.cell("f" + n, 110 + n * 92, 232, 86, 38, `${NAMES[n]} ${pair(s)}`, { size: 14, state: f.done ? "dim" : wins ? (n === f.s ? "active" : "seen") : f.step ? "found" : "seen" })));
      m.push(label("r_n", 96, 312, "broj", { anchor: "end" }));
      f.ans.forEach((d, i) => m.push(mark.cell("r" + i, 110 + i * 46, 286, 42, 40, d, { size: 19, state: f.done || (f.step && i === f.ans.length - 1) ? "found" : "seen" })));
      if (wins) m.push(label("d", 740, 220, `najveća do sada: ${f.digit}`, { anchor: "end" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prva cifra treba da bude što veća, ali posle nje mora da ostane još k − 1. To određuje <b>prozor</b>: koliko cifara sme da se potroši, zajedno sa izabranom. Najveća cifra u prozoru je prva cifra odgovora, i to konačno. Isto se ponovi za svaku sledeću.</p>
        <p>Jedina nevolja je kad se ta cifra nađe u oba niza. Prethodno rešenje tada gleda unapred. Ovo zapamti <b>obe</b> mogućnosti i ide dalje. Kad jedna od njih naiđe na veću cifru, druga otpada sama.</p>`],
      ["Šta je par i šta je front", `
        <p>Par (i, j) kaže da je od prvog niza potrošeno i, a od drugog j cifara, računajući i preskočene. Svi parovi u spisku imaju iza sebe isti početak broja. Zato je za nastavak važno samo šta je ostalo.</p>
        <p>Ako je za dva para i ≤ i′ i j ≤ j′, prvi može sve što i drugi, i možda još nešto. Drugi se briše. Ono što ostane je ${concept("pareto-front", "Pareto front")}: i raste, a j opada. Zato parova nikad nema više od min(m, n) + 1.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja važi posle svakog koraka: upisane cifre su najveći mogući početak koji sme da se dopuni do k, a front sadrži sva mesta do kojih se njime može doći, osim onih koja su u svemu lošija od nekog drugog.</p>
        <ul><li>Sledeća cifra je najveća iz svih prozora, pa veći početak ne postoji.</li>
        <li>Od istih cifara u jednom prozoru uzima se prva, jer iza nje ostaje najviše.</li>
        <li>Cifre iz oba niza ostaju u igri dok se ne pokaže razlika.</li></ul>`],
      ["Najveća u prozoru bez pretrage", `
        <p>Unapred se za svaku cifru nađe prva veća desno od nje, kao kod ${concept("monotoni-stek", "monotonog steka")}. Od početka prozora se skače sa veće na veću dok se ne izađe iz njega. Poslednja na kojoj se stane je najveća, i to prva od jednakih. Cifra se u svakom skoku poveća, a cifara ima deset, pa je skokova <b>najviše devet</b>, ma koliki prozor bio.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n + k · min(m, n))</b>. Priprema je linearna. U svakom od k koraka se za svaki par napravi najviše 2 · 9 skokova, a novi front nastane spajanjem dva već uređena spiska. Za m = n = 500 i k = 500 sa istom cifrom svuda, front stalno raste, do 501 para. Na nasumičnim ciframa iste veličine je u probi imao prosečno oko četiri.</p>
        <p><b>Memorija, O(m + n)</b>: dva pomoćna niza i front.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Parovi su torke, a torke se porede leksikografski. Zato <code>a[0] &lt;= b[0]</code> prvo gleda i, a kod istog i manje j.</li>
        <li>Obrasci u <code>match front.last_mut()</code> daju <code>&amp;mut</code> na polja poslednjeg para, pa <code>*least = j</code> menja par na mestu. Vidi ${concept("last-mut", "last_mut")} i ${concept("match-sa-uslovom", "match guards")}.</li>
        <li><code>from1</code> i <code>from2</code> se prazne sa <code>clear</code>, koji zadržava zauzetu memoriju. Tako se u petlji skoro ništa ne zauzima.</li>
        <li>Kad cifre u prozoru nema, <code>peak</code> vraća −1, manje od svake cifre. Time otpada posebna grana za potrošen niz.</li></ul>`],
    ],
  };

  let memo = ["", ""];
  LC.start({
    strict: true,
    number: 321, title: "Create Maximum Number", difficulty: "Teško", url: "https://leetcode.com/problems/create-maximum-number/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: sastavljanje najvećeg broja od cifara dva niza je zagonetka; spajanje stvarno uređenih izvora je na kartici spajanje-uredjenih",
      summary: "Od cifara dva niza, bez promene redosleda, sastavi najveći broj od k cifara.",
      topics: ["Array", "Lexicographic order", "Interleaving", "Subsequence and subarray"],
      techniques: ["Backtracking", "Brute force", "Greedy", "Merging sorted arrays", "Monotonic stack", "Pareto front"],
      structures: ["Stack", "Vec"],
      rust: ["is_some_and and is_none_or", "last_mut", "let else", "Lifetimes", "match guards", "push and pop", "rev", "saturating_mul", "Slice", "split_first and split_last", "truncate", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "nums1", size: 14 }, { id: "c", label: "nums2", size: 14 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Dve iste cifre na početku", values: { a: "7, 7, 3, 9", c: "7, 5, 6", k: "6" } },
        { label: "LeetCode 1", values: { a: "3, 4, 6, 5", c: "9, 1, 2, 5, 8, 3", k: "5" } },
        { label: "LeetCode 2: uzimaju se sve", values: { a: "6, 7", c: "6, 0, 4", k: "5" } },
        { label: "LeetCode 3", values: { a: "3, 9", c: "8, 9", k: "3" } },
        { label: "Sve cifre iste: front raste", values: { a: "5, 5, 5, 5", c: "5, 5, 5, 5", k: "4" } },
        { label: "Jedan ostatak je početak drugog", values: { a: "2, 2", c: "2, 2, 3", k: "5" } },
      ],
      parse(v) {
        const list = (t, name) => {
          const parts = t.split(/[\s,;[\]]+/).filter(Boolean);
          if (parts.length < 1 || parts.length > MAX) throw new Error(`${name}: za prikaz treba od 1 do ${MAX} cifara.`);
          for (const p of parts) if (!/^\d$/.test(p)) throw new Error(`${name}: „${p}“ nije jedna cifra od 0 do 9.`);
          return parts.map(Number);
        };
        const a = list(v.a, "nums1"), c = list(v.c, "nums2"), k = Number(v.k.trim());
        if (!/^\d+$/.test(v.k.trim()) || k < 1 || k > a.length + c.length) throw new Error(`k: treba ceo broj od 1 do ${a.length + c.length}, koliko ukupno ima cifara.`);
        return { a, c, k };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), kinds = 1 + r(10), make = () => Array.from({ length: 1 + r(MAX) }, () => r(kinds));
        const a = make(), c = make();
        return { a, c, k: 1 + r(a.length + c.length) };
      },
      /** Nezavisno od scena: tabela najboljih brojeva od t cifara za svaki par krajeva. */
      valid({ a, c, k }, ans) {
        const key = JSON.stringify([a, c, k]);
        if (memo[0] !== key) {
          let t = Array.from({ length: a.length + 2 }, () => Array(c.length + 2).fill(""));
          for (let step = 0; step < k; step++) {
            const n = Array.from({ length: a.length + 2 }, () => Array(c.length + 2).fill(null));
            for (let i = a.length; i >= 0; i--) for (let j = c.length; j >= 0; j--) {
              const all = [n[i + 1][j], n[i][j + 1], i < a.length && t[i + 1][j] !== null ? a[i] + t[i + 1][j] : null, j < c.length && t[i][j + 1] !== null ? c[j] + t[i][j + 1] : null].filter((x) => x !== null);
              n[i][j] = all.length ? all.reduce((x, y) => (y > x ? y : x)) : null;
            }
            t = n;
          }
          memo = [key, t[0][0]];
        }
        return ans.join("") === memo[1];
      },
    },
    scenes: [task, every, split, front],
    compare: {
      nLabel: "dužina svakog niza",
      race: [3, 5],
      layouts: [["random", "nasumične cifre, k = n"], ["same", "ista cifra svuda, k = n"], ["full", "uzimaju se sve, k = 2n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge cifre. Oba niza imaju po n cifara. „Svi izbori“ se preko 5 cifara po nizu ne mere, jer broj pokušaja prebrzo raste.",
      verdictTitle: "Izabrano: cifra po cifra, sa frontom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const times = (p, q) => { const v = x(p, q); return `${v} ${/(^|[^1])1$/.test(v) && !v.includes(",") ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const r = at("random", 500), s = at("same", 500), five = at("random", 5);
        const names = { every_choice: "svi izbori", split_and_merge: "podela" }, kinds = { random: "nasumične cifre", same: "ista cifra", full: "uzimaju se sve" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((n) => q[n] != null && q[n] < q.frontier * 0.97).map((n) => `${names[n]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[n])} prema ${t(q.frontier)}`)));
        return `<p>Najbolja složenost u najgorem slučaju. Za dva niza od po 500 nasumičnih cifara i k = 500 traje ${t(r.frontier)}, a kad je svuda ista cifra ${t(s.frontier)}.</p>
        <ul><li><b>Zašto ne svi izbori:</b> već za dva niza od po 5 cifara traje ${t(five.every_choice)}, prema ${t(five.frontier)}.</li>
        <li><b>Zašto ne podela i spajanje:</b> ${times(r.split_and_merge, r.frontier)} sporije na nasumičnim ciframa, ${t(r.split_and_merge)}, i ${times(s.split_and_merge, s.frontier)} kad je svuda ista cifra, ${t(s.split_and_merge)}. Računa stotine podela, a zadrži jednu.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu."} Kad se uzimaju sve cifre, postoji samo jedna podela, pa je ceo posao drugog rešenja jedno spajanje.</li></ul>`;
      },
      article: [
        ["Kako se koje rešenje nosi sa istim ciframa", `
          <table><thead><tr><th>rešenje</th><th>kad su prve cifre iste</th><th>cena</th></tr></thead><tbody>
          <tr><td>svi izbori</td><td>proba obe, i sve ostale</td><td>eksponencijalno</td></tr>
          <tr><td>podela i spajanje</td><td>gleda unapred do prve razlike</td><td>do k poređenja po cifri, za svaku podelu</td></tr>
          <tr><td>cifra po cifra</td><td>pamti obe, odluči kad stigne razlika</td><td>jedan par više u frontu</td></tr></tbody></table>`],
        ["Kada je podela bolji izbor", `
          <p>Broj podela je najviše min(m, n, k, m + n − k) + 1. Kad je k blizu ukupnog broja cifara, podela je malo, i drugo rešenje radi manje. Ako je k uvek jednako m + n, dovoljno je samo spajanje. Lakše se i objašnjava: tri mala zadatka, svaki poznat. Na razgovoru za posao je to rešenje koje se obično očekuje.</p>`],
        ["Šta se ovde uči", `
          <p>${concept("pohlepni-izbor", "Pohlepni izbor")} obično pamti jednu mogućnost. Kad se dve ne mogu uporediti, ne mora odmah da se pređe na tabelu svih stanja. Dovoljno je zadržati one koje se <b>međusobno</b> ne mogu uporediti, a takvih je često malo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dinamičko programiranje.</b> Najbolji broj od t cifara za svaki par krajeva (i, j). Tačno je, i u testovima služi kao uzor. Ali stanja ima k · m · n, a svako čuva ceo broj; za najveći ulaz je to previše i vremena i memorije.</li>
          <li><b>Podela sa bržim poređenjem ostataka.</b> Ostaci mogu unapred da se rangiraju, na primer ${concept("sortiranje", "sortiranjem")} svih krajeva oba dela, pa je poređenje O(1). Otpada činilac k u spajanju, ali ne i računanje svake podele. Nije mereno.</li>
          <li><b>Tabela sledećeg pojavljivanja svake cifre.</b> Umesto skokova na veću cifru, za svako mesto se pamti gde je prva devetka, osmica i tako dalje. Radi isto, ali traži deset puta više memorije.</li></ul>`],
      ],
    },
  });
})();
