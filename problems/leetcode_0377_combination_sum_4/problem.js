// Combination Sum IV: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const orders = (n) => `${n} ${plural(n, "raspored", "rasporeda", "rasporeda")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_NUMS = 4, MAX_TARGET = 10;

  // ---------- račun ----------
  const waysTo = (nums, target) => { const w = [1]; for (let s = 1; s <= target; s++) w.push(nums.reduce((a, x) => a + (x <= s ? w[s - x] : 0), 0)); return w; };
  /** Ista tabela sa brojevima u spoljnoj petlji: broji izbore. */
  const choicesTo = (nums, target) => { const w = [1, ...Array(target).fill(0)]; for (const x of nums) for (let s = x; s <= target; s++) w[s] += w[s - x]; return w; };
  /** Svi izbori sa zadatim zbirom, svaki od većeg ka manjem broju. */
  function choices(nums, target) {
    const desc = [...nums].sort((a, b) => b - a), out = [];
    const go = (i, rest, parts) => { if (!rest) { out.push(parts); return; } for (let j = i; j < desc.length; j++) if (desc[j] <= rest) go(j, rest - desc[j], [...parts, desc[j]]); };
    go(0, target, []);
    return out;
  }
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  /** Na koliko načina mogu da se poređaju delovi jednog izbora. */
  const arrangements = (parts) => [...new Set(parts)].reduce((v, x) => v / fact(parts.filter((p) => p === x).length), fact(parts.length));

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const SW = 60, SX = (s, target) => (W - (target + 1) * SW) / 2 + s * SW + 4;
  /** Red polja za zbirove od 0 do target; iznad svakog je sam zbir. */
  const sums = (key, y, target, look) => range(target + 1).flatMap((s) => { const { text, state } = look(s); return [label(key + "i" + s, SX(s, target) + 26, y - 7, s, { anchor: "middle", size: 12 }), mark.cell(key + s, SX(s, target), y, 52, 38, text, { size: 17, state })]; });
  const purse = (nums, y, look) => [label("pl", 24, y + 22, "nums"), ...nums.map((x, i) => mark.cell("p" + i, 84 + i * 50, y, 42, 32, x, { size: 17, state: look(x, i) }))];

  // ---------- 0. zadatak ----------
  const SHOWN = 5;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broje se rasporedi, a ne izbori", height: 360,
    lead: "Dati su različiti pozitivni brojevi i cilj. Svaki broj sme da se uzme koliko god puta. Na koliko načina može da se napiše zbir jednak cilju, ako se 1 + 3 i 3 + 1 broje kao <b>dva</b> načina?",
    frames({ nums, target }) {
      const f = [], all = choices(nums, target), ans = waysTo(nums, target)[target], wrong = choicesTo(nums, target)[target], mixed = all.find((p) => new Set(p).size > 1);
      f.push({ say: `Brojevi su ${nums.join(", ")}, a cilj je ${target}. Naziv zadatka pominje kombinacije, ali se broje nizovi: važno je i <b>kojim redom</b> brojevi stoje.` });
      if (all.length) f.push({ list: true, say: `${all.length === 1 ? "Izbor je samo jedan" : `Različitih izbora ima ${all.length}`}, kad se gleda samo koji su brojevi uzeti. ${mixed ? `Ali ${mixed.join(" + ")} može da se poređa na ${arrangements(mixed)} ${plural(arrangements(mixed), "način", "načina", "načina")}, i svaki se broji.` : "Svi brojevi u svakom izboru su jednaki, pa se nema šta zameniti."} ${all.length > 1 ? "Zbir desne kolone je odgovor." : ""}` });
      else f.push({ list: true, say: "Nijedan izbor ne daje cilj, pa nema ni šta da se poređa." });
      f.push({ rows: 1, say: `Tabela po zbiru, sa <b>zbirom u spoljnoj petlji</b>. Za svaki zbir se pita koji je broj dodat <b>poslednji</b>, i svi dolaze u obzir.${nums.length > 1 ? ` Zato se razlikuju ${nums[0]} pa ${nums.at(-1)} i ${nums.at(-1)} pa ${nums[0]}.` : ""} U polju ${target} piše ${ans}.` });
      f.push({ rows: 2, say: `Iste dve petlje, obrnutim redom: <b>brojevi spolja</b>. Kad na red dođe ${nums.at(-1)}, ${nums.length > 1 ? `na ${nums[0]} se više ne vraća, pa svaki izbor nastane samo jednim redom.` : "drugih brojeva i nema."} U polju ${target} piše ${wrong}: to je broj izbora${wrong === ans ? ", ovde slučajno isti" : ", a ne rasporeda"}.` });
      f.push({ big: true, say: "<b>Zamka sa veličinom.</b> Odgovor staje u 32 bita, ali međuvrednost ne mora. Uz same parne brojeve i cilj 999 odgovor je 0, a zbir 66 ima preko četiri milijarde rasporeda." });
      f.push({ rows: 1, done: true, answer: ans, say: `Odgovor je <b>${ans}</b>.` });
      return f;
    },
    draw(f, { nums, target }) {
      const m = purse(nums, 20, () => (f.done ? "seen" : "idle"));
      m.push(mark.text("g", 736, 42, `cilj: ${target}`, { anchor: "end", cls: "strong", size: 18 }));
      if (f.list) {
        const all = choices(nums, target), shown = all.slice(0, SHOWN);
        m.push(label("h1", 60, 92, "izbor"), label("h2", 500, 92, "rasporeda"));
        shown.forEach((p, i) => m.push(mark.cell("c" + i, 60, 104 + i * 42, 420, 34, p.join(" + "), { size: 15, state: new Set(p).size > 1 ? "compare" : "idle" }), mark.cell("a" + i, 500, 104 + i * 42, 90, 34, arrangements(p), { size: 16, state: "active" })));
        m.push(label("more", 60, 104 + shown.length * 42 + 22, !all.length ? "nijedan" : all.length > SHOWN ? `i još ${all.length - SHOWN}; ukupno ${all.length} izbora i ${orders(waysTo(nums, target)[target])}` : `ukupno: izbora ${all.length}, rasporeda ${waysTo(nums, target)[target]}`, { size: 15 }));
        return m;
      }
      if (f.big) {
        const rows = [["zbir 62", "1.073.741.824", "found"], ["zbir 64", "2.147.483.648", "compare"], ["zbir 66", "4.294.967.296", "compare"], ["zbir 998", "broj od 150 cifara", "compare"], ["zbir 999", "0", "found"]];
        return [center("t", 90, "brojevi 2, 4, 6, … 400 i cilj 999"), ...rows.flatMap(([a, b, st], i) => [label("ba" + i, 270, 130 + i * 42, a, { anchor: "end", size: 15 }), mark.cell("bb" + i, 290, 108 + i * 42, 240, 34, b, { size: 16, state: st })]), label("bl", W / 2, 336, "najviše što staje u i32 je 2.147.483.647", { anchor: "middle" })];
      }
      const A = waysTo(nums, target), B = choicesTo(nums, target);
      if (f.rows) m.push(label("ra", 24, 98, "zbir spolja, brojevi unutra: rasporedi"), ...sums("a", 126, target, (s) => ({ text: A[s], state: s === target ? "found" : "seen" })));
      if (f.rows === 2) m.push(label("rb", 24, 210, "brojevi spolja, zbir unutra: izbori"), ...sums("b", 238, target, (s) => ({ text: B[s], state: s === target ? "compare" : "seen" })));
      m.push(center("t", 324, f.done ? `odgovor: ${A[target]}` : f.rows === 2 ? `${A[target]} rasporeda, ${B[target]} ${plural(B[target], "izbor", "izbora", "izbora")}` : f.rows ? "svaki broj sme da bude poslednji" : "koliko različitih nizova ima ovaj zbir?"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za brojeve ${code("[1, 2, 3]")} i cilj 4 odgovor je 7: četiri jedinice na jedan način, dve jedinice i dvojka na tri, dve dvojke na jedan, jedinica i trojka na dva. Za ${code("[9]")} i cilj 3 odgovor je 0.</p>`],
      ["Kombinacija ili raspored", `
        <p>U matematici je kombinacija izbor kod kog redosled ne znači ništa. Ovde znači, pa je tačniji naziv raspored. U zadatku <a href="../leetcode_0039_combination_sum/index.html#zadatak">Combination Sum</a> se za isti ulaz traže izbori, i tamo su 1 + 3 i 3 + 1 isti. Pre pisanja koda treba odlučiti koje je pitanje pred nama, jer se kod razlikuje samo po redu dve petlje.</p>`],
      ["Zašto red petlji odlučuje", `
        <ul><li><b>Zbir spolja.</b> Za zbir 4 se pita: koji je broj dodat poslednji? Ako je 1, ispred je bilo koji raspored za 3. Ako je 3, ispred je raspored za 1. Oba se broje.</li>
        <li><b>Brojevi spolja.</b> Prvo se koriste samo jedinice, zatim se dozvole i dvojke, pa trojke. Posle trojke jedinica više ne može da se doda. Svaki izbor zato nastane tačno jednom, poređan od prvog broja ka poslednjem.</li></ul>
        <p>Kod zadatka <a href="../leetcode_0322_coin_change/index.html#tabela">Coin Change</a> je svejedno: najmanji broj kovanica je isti za svaki redosled. Čim se <b>broji</b>, više nije.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 200, različiti su, i svaki je od 1 do 1.000. I cilj je od 1 do 1.000.</li>
        <li>Odgovor staje u 32 bita. O međuvrednostima se ne kaže ništa.</li></ul>`],
      ["Dodatno pitanje: negativni brojevi", `
        <p>Ako su dozvoljeni i negativni brojevi, odgovor može da bude <b>beskonačan</b>. Uz 1 i −1 i cilj 1 dobri su i 1, i 1 − 1 + 1, i tako bez kraja. Čim postoje pozitivan broj a i negativan −b, b puta a i a puta −b zajedno daju nulu, i taj deo može da se ubaci koliko god puta. Isto važi i za samu nulu.</p>
        <p>Zadatak zato mora da dobije još jedno ograničenje, najčešće <b>najveću dužinu</b> rasporeda. Tada se broji po dužini i zbiru: <code>ways[dužina][zbir]</code> se dobija iz prethodne dužine. Zbir u međukoraku sme da bude i manji od nule i veći od cilja, pa tabela mora da pokrije ceo mogući raspon. Ako su svi brojevi negativni, i cilj je negativan, dovoljno je svima promeniti znak.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const LIMIT = 34;
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", technique: ["Backtracking"], title: "Svaki raspored posebno", height: 350,
    time: "O(kⁿ)", space: "O(n)",
    lead: "Na svako mesto se proba svaki broj, dok ne ostane nula ili dok više ništa ne staje. Svaki raspored se zaista napravi, i broji se jedan po jedan.",
    pro: "Ne može da pogreši u tome šta se broji; uz malu izmenu ispisuje i same rasporede", con: "Traje bar onoliko koliko ima rasporeda, a njih ume da bude dve milijarde",
    why: [["Prednost", "Za nekoliko krupnih brojeva je najbrže, jer rasporeda tada ima malo a tabela nije potrebna."], ["Mana", "Koliko rasporeda ima ostatak računa se iznova za svaki put kojim se do njega stigne."]],
    frames({ nums, target }) {
      const f = [], found = [], w = waysTo(nums, target);
      let calls = 0, visits = {}, toldDead = false, toldRepeat = false, hidden = 0;
      const push = (frame) => { if (f.length < LIMIT) f.push(frame); else hidden++; };
      const go = (parts, rest) => {
        calls++; visits[rest] = (visits[rest] ?? 0) + 1;
        const shot = (o) => ({ parts, rest, calls, found: [...found], ...o });
        if (!rest) { found.push(parts.join("+")); push(shot({ hit: true, found: [...found], hl: ["return 1;"], say: found.length === 1 ? `Ostatak je 0: ${parts.join(" + ")} je prvi gotov raspored. Vraća se 1.` : `${parts.join(" + ")} je gotov raspored, ${found.length}. po redu.` })); return; }
        const dead = !nums.some((x) => x <= rest), again = visits[rest] > 1 && !toldRepeat && !dead && parts.length;
        push(shot({ dead, hl: [parts.length ? (dead ? "if x <= rest {" : "total += count(nums, rest - x);") : "count(&nums, target)"], say: !parts.length ? `Ostatak je na početku ceo cilj, ${target}. ${dead ? "Nijedan broj ne staje." : "Proba se svaki broj koji staje, i to redom kojim su dati."}` : dead ? `Ostatak je ${rest}, a nijedan broj ne staje. ${toldDead ? "Opet ćorsokak." : "Ovaj put ne daje raspored, i vraća 0."}` : again ? `Ostatak je ${rest}, a on je već jednom rešen. Ovo rešenje to ne pamti, pa sve ide ponovo.` : `Dodaje se ${parts.at(-1)}, ostaje ${rest}.` }));
        if (dead && parts.length) toldDead = true;
        if (again) toldRepeat = true;
        for (const x of nums) if (x <= rest) go([...parts, x], rest - x);
      };
      go([], target);
      if (hidden) f.push({ parts: [], rest: null, calls, found: [...found], jump: true, hl: ["for &x in nums {"], say: `Dalje je isto. Do kraja ostaje još ${hidden} ${plural(hidden, "poziv", "poziva", "poziva")}, i oni nisu prikazani pojedinačno.` });
      const most = Object.entries(visits).filter(([r]) => +r > 0).sort((a, b) => b[1] - a[1])[0];
      f.push({ parts: [], rest: null, calls, found: [...found], done: true, answer: found.length, hl: ["count(&nums, target)"], say: `Nađeno je <b>${found.length}</b>, uz ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.${most && most[1] > 1 ? ` Ostatak ${most[0]} je rešavan ${most[1]} ${plural(most[1], "put", "puta", "puta")}, i svaki put je odgovor bio ${w[most[0]]}.` : ""}` });
      return f;
    },
    draw(f, { nums, target }) {
      const m = purse(nums, 16, (x) => (f.rest == null ? "seen" : x <= f.rest ? "idle" : "dim")), show = f.found.slice(-20), skipped = f.found.length - show.length;
      m.push(mark.text("g", 736, 38, f.rest == null ? `cilj: ${target}` : `ostatak: ${f.rest}`, { anchor: "end", cls: "strong", size: 18 }));
      m.push(label("pr", 24, 74, f.done ? "gotovo" : f.jump ? "preostali pozivi" : f.parts.length ? "raspored koji se pravi" : "raspored je prazan"));
      f.parts.forEach((x, i) => m.push(mark.cell("s" + i, 24 + i * 50, 84, 42, 36, x, { size: 17, state: f.hit ? "found" : f.dead ? "compare" : i === f.parts.length - 1 ? "active" : "seen" })));
      m.push(label("fl", 24, 152, `nađeni rasporedi: ${f.found.length}${skipped ? `, prikazano poslednjih ${show.length}` : ""}`), label("cl", 736, 152, `poziva: ${f.calls}`, { anchor: "end" }));
      show.forEach((t, i) => m.push(mark.cell("f" + (skipped + i), 24 + (i % 4) * 180, 164 + Math.floor(i / 4) * 36, 172, 30, t, { size: 13, state: f.done || (f.hit && i === show.length - 1) ? "found" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")} bez ijednog dodatka. Funkcija dobije koliko još nedostaje i vrati broj načina da se to popuni. Za svaki broj koji staje pozove samu sebe sa manjim ostatkom, i sabere odgovore.</p>`],
      ["Zašto je tačno", `
        <p>Svaki raspored ima neki prvi broj, a iza njega je raspored za ostatak. Rasporedi sa različitim prvim brojem su različiti, pa se samo saberu. Prazan ostatak ima jedan raspored, prazan niz. Zato se za nulu vraća 1, a ne 0.</p>`],
      ["Gde bi nastali izbori umesto rasporeda", `
        <p>U zadatku <a href="../leetcode_0039_combination_sum/index.html#vracanje">Combination Sum</a> se dalje šalje i mesto od kog se sme birati, da se ne bi vraćalo na ranije brojeve. Ovde tog podatka nema: petlja svaki put kreće od prvog broja. Ta jedna razlika pretvara izbore u rasporede.</p>`],
      ["Prekoračenje", `
        <p>Običan <code>+</code> je ovde bezbedan. Do ostatka r se stiglo nekim početkom rasporeda, i svaki raspored za r taj početak dopunjava do cilja. Zato rasporeda za r nema više nego za cilj, a za cilj ih zadatak ograničava na 32 bita.</p>`],
      ["Složenost", `
        <p>Neka je k broj brojeva, a n cilj. <b>Vreme, O(kⁿ)</b> kao gruba gornja granica; poziva ima bar koliko i rasporeda. <b>Memorija, O(n)</b>: dubina je najviše n, kad se sabiraju same jedinice.</p>`],
      ["Kad je dobro", `
        <p>Kad je najmanji broj blizu cilja. Uz tri broja veća od desetine cilja raspored ima najviše deset članova, i obično ih je svega nekoliko. Tada se ne isplati ni praviti tabelu za svih hiljadu zbirova.</p>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", technique: ["Memoization"], title: "Isti ostatak se rešava jednom", height: 320,
    time: "O(k · n)", space: "O(n)",
    lead: "Odgovor zavisi samo od toga koliko još nedostaje, a ne od toga šta je već uzeto. Zato se za svaki ostatak zapiše čim se jednom izračuna.",
    pro: "Računa samo ostatke do kojih se od cilja zaista stiže; ni jedan međurezultat ne može da se prelije", con: "Poziv funkcije za svako čitanje, i dubina do 1.000 poziva",
    why: [["Prednost", "Kad su brojevi krupni i ima ih malo, preskoči skoro sve zbirove."], ["Mana", "Kad se stiže do većine zbirova, poziv po čitanju je višestruko skuplji od petlje."]],
    frames({ nums, target }) {
      const f = [], known = Array(target + 1).fill(null), chain = [];
      let reads = 0, told = false;
      known[0] = 1;
      f.push({ known: [...known], chain: [], hl: ["known[0] = Some(1);"], say: "Jedino se za ostatak 0 zna unapred: jedan raspored, prazan. Ostala polja su prazna, a to znači „još nije računato“. Nula ne bi mogla da označi isto, jer je i nula mogući odgovor." });
      const go = (rest) => {
        chain.push(rest);
        f.push({ known: [...known], chain: [...chain], at: rest, hl: chain.length === 1 ? ["count(&nums, target, &mut known)"] : ["total += count(nums, rest - x, known);"], say: chain.length === 1 ? `Pita se za ceo cilj, ${rest}.` : `Za ${chain.at(-2)} je potreban ostatak ${rest}, a on još nije računat. Ulazi se dublje.` });
        let total = 0; const terms = [];
        for (const x of nums) {
          if (x > rest) continue;
          const r = rest - x;
          if (known[r] == null) go(r);
          else { reads++; f.push({ known: [...known], chain: [...chain], at: rest, read: r, total: total + known[r], hl: ["return ways;"], say: `${rest} − ${x} = ${r}, i to je poznato: ${known[r]}.${told || r === 0 ? "" : " Bez pamćenja bi se cela ova grana prošla ponovo."}` }); if (r) told = true; }
          total += known[r]; terms.push(known[r]);
        }
        known[rest] = total;
        chain.pop();
        f.push({ known: [...known], chain: [...chain], at: rest, stored: true, hl: ["known[rest] = Some(total);"], say: `Ostatak ${rest} je gotov: ${terms.length > 1 ? `${terms.join(" + ")} = ${total}` : terms.length ? `${total}` : "nijedan broj ne staje, pa 0"}. Odgovor se zapisuje${chain.length ? `, i vraća se računu za ${chain.at(-1)}` : ""}.` });
      };
      go(target);
      const solved = known.filter((v) => v != null).length - 1, skip = range(target).filter((s) => known[s] == null);
      f.push({ known: [...known], chain: [], done: true, answer: known[target], hl: ["count(&nums, target, &mut known)"], say: `Odgovor je <b>${known[target]}</b>. ${plural(solved, "Izračunat je", "Izračunata su", "Izračunato je")} ${solved} ${plural(solved, "ostatak", "ostatka", "ostataka")}, a ${reads} ${plural(reads, "put", "puta", "puta")} je odgovor samo pročitan.${skip.length ? ` Do ${skip.length > 1 ? "ostataka" : "ostatka"} ${skip.join(", ")} se od cilja ne stiže, i ostali su prazni.` : ""}` });
      return f;
    },
    draw(f, { nums, target }) {
      const m = purse(nums, 16, (x) => (f.at != null && x > f.at ? "dim" : "idle"));
      m.push(mark.text("g", 736, 38, `cilj: ${target}`, { anchor: "end", cls: "strong", size: 18 }), label("kl", 24, 84, "known: broj rasporeda za svaki ostatak"));
      m.push(...sums("k", 114, target, (s) => ({ text: f.known[s] ?? "", state: f.done && s === target ? "found" : s === f.read ? "compare" : s === f.at ? (f.stored ? "found" : "active") : f.known[s] == null ? "ghost" : "seen" })));
      m.push(label("cl", 24, 200, f.chain.length ? "otvoreni pozivi, od cilja naniže" : "nema otvorenih poziva"));
      f.chain.forEach((r, i) => m.push(mark.cell("c" + i, 24 + i * 60, 212, 52, 36, r, { size: 16, round: true, state: i === f.chain.length - 1 ? "active" : "seen" })));
      m.push(center("t", 292, f.done ? `odgovor: ${f.known[target]}` : f.stored ? `known[${f.at}] = ${f.known[f.at]}` : f.read != null ? `zbir za ${f.at} je dosad ${f.total}` : f.at != null ? `računa se ostatak ${f.at}` : "ostatak 0: jedan raspored"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Kod vraćanja unazad se vidi da je ostatak 3 uvek imao isti broj rasporeda, ma šta stajalo ispred. Funkcija dakle zavisi od jednog broja, a taj broj ima najviše n + 1 različitih vrednosti. ${concept("memoizacija", "Memoizacija")} ih pamti u nizu.</p>`],
      ["Zašto je tačno", `
        <p>Rekurzija je ostala ista, menja se samo to što se isti poziv ne ponavlja. Ostatak je u svakom dubljem pozivu manji, jer su svi brojevi pozitivni, pa se nikad ne traži nešto što se upravo računa. Sa negativnim brojevima bi baš to puklo.</p>`],
      ["Zašto se ovde ništa ne prelije", `
        <p>Računaju se samo ostaci do kojih se od cilja stiže. Za svaki takav postoji početak koji ga dopunjava do cilja, pa rasporeda za njega nema više nego za ceo cilj. Pošto odgovor staje u 32 bita, staje i svaki zbir usput. Tabela koja popunjava <b>sve</b> zbirove to nema, i mora drugačije.</p>`],
      ["Zamka: oznaka „nije računato“", `
        <p>Ako se za praznu oznaku uzme 0, ostaci sa odgovorom 0 se računaju iznova pri svakom čitanju. Kad cilj ne može da se dobije, takvi su svi, i pamćenje ne vredi ništa. Zato je u nizu ${code("Option<i32>")}. Obrnut slučaj je u zadatku <a href="../leetcode_0070_climbing_stairs/index.html#pamcenje">Climbing Stairs</a>: tamo odgovor nikad nije nula, pa je ona bezbedna oznaka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: najviše n ostataka, i za svaki k brojeva. Za najveći ulaz je to 200.000 poziva. <b>Memorija, O(n)</b>: niz, i dubina do n poziva kad među brojevima ima jedinice.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>known</code> je <code>&amp;mut [Option&lt;i32&gt;]</code> i prosleđuje se kroz sve pozive. Funkcija unutar funkcije ne vidi promenljive spolja.</li>
        <li>${concept("if-let", "if let")} na početku čita zapamćeno i odmah izlazi.</li></ul>`],
    ],
  };

  // ---------- 3. tabela ----------
  const table = {
    id: "tabela", tab: "3. Tabela", name: "Tabela po zbiru", file: "table", best: true, technique: ["Dynamic programming"], title: "Iz svakog zbira dodaj svaki broj", height: 320,
    time: "O(k · n)", space: "O(n)",
    lead: "Zbirovi se obilaze od 0 naviše. Kad se do nekog stigne, njegov broj rasporeda je konačan, i prenosi se na svaki veći zbir do kog se stiže jednim brojem.",
    pro: "Jedna petlja u drugoj, bez poziva; brojevi koji ne staju se i ne pogledaju", con: "Prođe kroz sve zbirove, i kad se do većine ne stiže",
    why: [["Zašto je izabrano", "Ista složenost kao pamćenje, a u najtežim rasporedima višestruko brže."], ["Zamka", "Računa i zbirove koji odgovoru ne trebaju, a oni umeju da se preliju."]],
    frames({ nums, target }) {
      const f = [], w = [1, ...Array(target).fill(0)], asc = [...nums].sort((a, b) => a - b);
      f.push({ w: [...w], hl: ["ways[0] = 1;"], say: `Prazan raspored ima zbir 0, i to je jedini polazni. ${String(asc) === String(nums) ? "Brojevi su već uređeni" : `Brojevi se prvo urede: ${asc.join(", ")}`}, da bi petlja mogla da stane kod prvog koji ne staje.` });
      let toldFull = false, toldStop = false, toldZero = false;
      for (let s = 0; s < target; s++) {
        const c = w[s];
        if (!c) { f.push({ w: [...w], sum: s, zero: true, hl: ["continue;"], say: `Zbir ${s} ima 0 rasporeda${toldZero ? ", preskače se." : ": do njega se ne stiže. Nema šta da se prenese, pa se preskače."}` }); toldZero = true; continue; }
        const to = asc.filter((x) => s + x <= target), stop = to.length < asc.length;
        for (const x of to) w[s + x] += c;
        f.push({ w: [...w], sum: s, to: to.map((x) => s + x), hl: [...(to.length ? ["*slot = slot.wrapping_add(count);"] : []), ...(stop ? ["break;"] : [])], say: `${s === 0 ? "Od zbira 0" : `Zbir ${s} je gotov i ima ${orders(c)}. Odatle`} ${to.length ? `se ${plural(c, "taj", "ta", "tih")} ${c} dodaje na ${to.length > 1 ? "zbirove" : "zbir"} ${to.map((x) => s + x).join(", ")}.` : "nijedan broj ne staje do cilja."}${!toldFull && s > 0 && to.length ? " Svaki raspored odavde produžen je jednim brojem na kraju, pa su novi međusobno različiti." : ""}${stop && !toldStop ? ` Broj ${asc[to.length]} već prelazi cilj, a svi iza njega su još veći.` : ""}` });
        if (s > 0 && to.length) toldFull = true;
        if (stop) toldStop = true;
      }
      f.push({ w: [...w], done: true, answer: w[target], hl: ["    ways[target]"], say: `U polju ${target} piše <b>${w[target]}</b>. Iz njega se ne prenosi dalje, jer veći zbirovi nisu potrebni.` });
      return f;
    },
    draw(f, { nums, target }) {
      const asc = [...nums].sort((a, b) => a - b), mid = (s) => SX(s, target) + 26;
      const m = purse(asc, 16, (x) => (f.sum == null ? "idle" : f.zero ? "dim" : f.to.includes(f.sum + x) ? "active" : "dim"));
      m.push(mark.text("g", 736, 38, `cilj: ${target}`, { anchor: "end", cls: "strong", size: 18 }), label("wl", 24, 84, "ways: broj rasporeda za svaki zbir"));
      m.push(...sums("w", 170, target, (s) => ({ text: f.w[s], state: f.done ? (s === target ? "found" : "seen") : s === f.sum ? (f.zero ? "dim" : "active") : f.to?.includes(s) ? "compare" : f.sum != null && s < f.sum ? "seen" : "idle" })));
      (f.to ?? []).forEach((t) => m.push(mark.arc("a" + (t - f.sum), mid(f.sum), mid(t), 152, { state: "active", lift: 14 + 7 * (t - f.sum) })));
      m.push(center("t", 254, f.done ? `odgovor: ${f.w[target]}` : f.sum == null ? "polazi se od praznog rasporeda" : f.zero ? `do zbira ${f.sum} se ne stiže` : f.to.length ? `+${f.w[f.sum]} na svako označeno polje` : "ništa ne staje"));
      m.push(label("k", W / 2, 290, "iznad polja je zbir; levo od aktivnog su sva polja konačna", { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Isti račun kao kod pamćenja, bez rekurzije. Obično se piše tako da svako polje <b>čita</b> ranija: <code>ways[s]</code> je zbir svih <code>ways[s - x]</code>. Ovde je okrenuto: gotovo polje <b>upisuje</b> u kasnija. Broj sabiranja je isti, ali su dve stvari jeftinije. Zbir do kog se ne stiže preskoči se jednim poređenjem, a kod uređenih brojeva petlja stane čim jedan pređe cilj.</p>`],
      ["Zašto je tačno", `
        <p>Raspored sa zbirom s ima neki poslednji broj x. Kad se on skine, ostane raspored sa zbirom s − x, i to samo jedan takav. U <code>ways[s]</code> zato treba da uđe svako <code>ways[s - x]</code>, i to se desi kad na red dođe zbir s − x. Svi takvi zbirovi su manji od s, pa je polje s konačno pre nego što se do njega stigne.</p>`],
      ["Prekoračenje, i zašto sme", `
        <p>Tabela računa i zbirove koji odgovoru ne trebaju. Za brojeve 2, 4, 6, … 400 i cilj 999 odgovor je 0, a broj rasporeda za zbir 998 ima 150 cifara i ne staje ni u jedan ugrađen tip. Običan <code>+</code> bi u razvojnoj verziji prekinuo program, a <code>i64</code> bi samo odložio problem.</p>
        <p><code>${concept("wrapping-add", "wrapping_add")}</code> zadržava ostatak pri deljenju sa 2<sup>32</sup>. Ostatak zbira zavisi samo od ostataka sabiraka, pa je u svakom polju tačan ostatak pravog broja. A kad pravi broj staje u 32 bita, ostatak <b>jeste</b> taj broj. Za polje cilja to zadatak garantuje.</p>`],
      ["Preskakanje nule posle prelivanja", `
        <p>Polje može da pokaže nulu i kad pravi broj nije nula, nego deljiv sa 2<sup>32</sup>. Uz iste parne brojeve je takav zbir 66. Preskočiti ga je i tada ispravno: dodavanje nule ne bi promenilo ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · n)</b>: najviše n zbirova puta k brojeva, za najveći ulaz ispod 200.000 sabiranja. Uređivanje brojeva dodaje O(k log k), a k nije veće od n, osim kad ima brojeva većih od cilja. <b>Memorija, O(n)</b>: jedan niz.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("get", "get_mut")} vraća <code>None</code> kad je mesto van niza. Uz ${concept("let-else", "let else")} je to i provera i pristup polju, u jednom.</li>
        <li><code>ways[sum]</code> se prvo prepiše u <code>count</code>. Dok postoji <code>slot</code>, koji sme da menja niz, iz istog niza se ne može čitati.</li>
        <li><code>sort_unstable</code> je dovoljan, jer jednakih brojeva nema.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 377, title: "Combination Sum IV", difficulty: "Srednje", url: "https://leetcode.com/problems/combination-sum-iv/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Koliko rasporeda datih brojeva, sa ponavljanjem, ima zadat zbir; redosled se broji.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Backtracking", "Dynamic programming", "Memoization"],
      structures: ["Vec"],
      rust: ["get", "if let", "let else", "wrapping_add"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 14 }, { id: "target", label: "target", size: 5 }],
      presets: [
        { label: "Rasporeda 9, a izbora 4", values: { nums: "1, 3, 4", target: "6" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 3", target: "4" } },
        { label: "LeetCode 2: ne može", values: { nums: "9", target: "3" } },
        { label: "Neki zbirovi se preskaču", values: { nums: "3, 5", target: "10" } },
        { label: "Parni brojevi, neparan cilj", values: { nums: "2, 4", target: "7" } },
        { label: "Neuređen ulaz", values: { nums: "5, 1, 2", target: "7" } },
      ],
      parse(v) {
        const t = v.nums.split(/[\s,]+/).filter(Boolean), g = v.target.trim();
        if (!t.length || t.length > MAX_NUMS || t.some((x) => !/^\d{1,2}$/.test(x) || +x < 1)) throw new Error(`nums: za prikaz treba od 1 do ${MAX_NUMS} brojeva, svaki od 1 do 99.`);
        if (new Set(t.map(Number)).size < t.length) throw new Error("nums: svi brojevi moraju da budu različiti.");
        if (!/^\d+$/.test(g) || +g < 1 || +g > MAX_TARGET) throw new Error(`target: za prikaz treba ceo broj od 1 do ${MAX_TARGET}.`);
        return { nums: t.map(Number), target: Number(g) };
      },
      random(rnd) {
        const pool = range(9).map((i) => i + 1), nums = [], k = 1 + Math.floor(rnd() * MAX_NUMS);
        while (nums.length < k) nums.push(...pool.splice(Math.floor(rnd() * pool.length), 1));
        return { nums, target: 1 + Math.floor(rnd() * MAX_TARGET) };
      },
      /** Nezavisno od scena: izbori, a za svaki broj njegovih poređaja. */
      valid({ nums, target }, ans) {
        const go = (i, rest, counts) => { if (i === nums.length) return rest ? 0 : counts.reduce((v, c) => v / fact(c), fact(counts.reduce((a, b) => a + b, 0))); let sum = 0; for (let c = 0; c * nums[i] <= rest; c++) sum += go(i + 1, rest - c * nums[i], [...counts, c]); return sum; };
        return Math.round(go(0, target, [])) === ans;
      },
    },
    scenes: [task, back, memo, table],
    compare: {
      nLabel: "cilj",
      race: [10, 20, 30],
      layouts: [["many", "mnogo brojeva"], ["few", "tri krupna broja"], ["none", "odgovor je nula"]],
      benchNote: "n je najveći cilj; stvarni su od 4n / 5 do n, i svaki poziv dobija drugi ulaz. Mnogo brojeva: do 200 različitih, od n / 10 do n. Tri krupna: isto, samo tri. Odgovor nula: do 200 parnih brojeva i neparan cilj. Ulazi čiji odgovor ne staje u 32 bita su izostavljeni. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vraćanje unazad je mereno do n = 100 kod mnogo brojeva (jednim prolazom), i do 30 kad je odgovor nula.",
      verdictTitle: "Izabrano: tabela po zbiru",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1000, a = at("many", N), z = at("none", N), w = at("few", N), h = at("many", 100), names = { backtracking: "vraćanje unazad", memo: "pamćenje" };
        const loses = bench.few.flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.table * 0.97).map((s) => `${names[s]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.table)}`));
        const other = ["many", "none"].flatMap((l) => bench[l]).filter((r) => Object.keys(names).some((s) => r[s] != null && r[s] < r.table * 0.97)).length;
        return `<p>Najbolja složenost, i najmanje vremena kad je posla najviše: za cilj do ${num(N)} i 200 brojeva traje ${t(a.table)}.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> već za cilj do 100 i mnogo brojeva traje ${t(h.backtracking)}, a tabela ${t(h.table)}. Vreme raste zajedno sa brojem rasporeda.</li>
        <li><b>Zašto ne pamćenje:</b> ista složenost, ali za cilj do ${num(N)} i mnogo brojeva traje ${t(a.memo)}, ${x(a.memo, a.table)} puta duže, a kad je odgovor nula ${t(z.memo)} prema ${t(z.table)}.</li>
        <li><b>Gde izabrano gubi:</b> kad su brojevi krupni a ima ih samo tri${loses.length ? `: ${loses.join("; ")}. Tabela tada prođe kroz sve zbirove, a druga dva samo kroz nekoliko do kojih se stiže.` : ". U ovom merenju ipak ni tada."} ${other ? "" : "Na druga dva rasporeda ne gubi ni na jednoj merenoj veličini."}</li>
        <li><b>Šta donosi okretanje petlje:</b> uobičajena tabela, u kojoj svako polje čita ranija, za cilj do ${num(N)} i mnogo brojeva traje ${t(a.pull)}, a kod tri krupna broja ${t(w.pull)}. Tabela koja upisuje unapred, ali bez uređivanja brojeva, traje ${t(a.unsorted)} i ${t(w.unsorted)}.</li></ul>`;
      },
      article: [
        ["Tri rešenja, jedno pravilo", `
          <table><thead><tr><th>rešenje</th><th>koje ostatke računa</th><th>koliko puta svaki</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>one do kojih se od cilja stiže</td><td>jednom za svaki put do njega</td></tr>
          <tr><td>pamćenje</td><td>one do kojih se od cilja stiže</td><td>jednom</td></tr>
          <tr><td>tabela</td><td>sve od 0 do cilja; one do kojih se od nule ne stiže samo pogleda</td><td>jednom</td></tr></tbody></table>
          <p>Zato samo tabela mora da brine o prelivanju. Prva dva nikad ne računaju zbir koji odgovoru ne doprinosi.</p>`],
        ["Dve petlje, dva zadatka", `
          <p>Isti kod sa zamenjenim petljama broji izbore. Koji red treba, pokazuje mali primer: brojevi 1 i 2, cilj 3. Izbora ima dva (1 + 1 + 1 i 2 + 1), a rasporeda tri. Ako program vrati 2, a traže se rasporedi, petlje su u pogrešnom redu. Više o tome je na stranici ${concept("problem-ranca", "Knapsack")}.</p>`],
        ["Veza sa stepenicama", `
          <p>Za brojeve 1 i 2 ovo je tačno zadatak <a href="../leetcode_0070_climbing_stairs/index.html#zadatak">Climbing Stairs</a>, i odgovori su Fibonačijevi brojevi. Kad su brojevi mali a cilj ogroman, i ovde bi radilo ${concept("stepenovanje-matrice", "stepenovanje matrice")}: vreme bi raslo sa logaritmom cilja, ali i sa trećim stepenom najvećeg broja. Za brojeve do 1.000 to ovde ne dolazi u obzir.</p>`],
        ["Ako odgovor ne staje", `
          <p>Tada treba odlučiti šta se vraća. Uobičajeno je tražiti ostatak pri deljenju sa nekim brojem, i to se radi posle svakog sabiranja. Drugi izbor je <code>checked_add</code>, koji javi da broj ne staje. Uz njega treba preskočiti zbirove do kojih se od cilja ne stiže, inače bi greška bila prijavljena i kad je odgovor u redu.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tabela koja čita unazad.</b> Isti račun i najčešći zapis. Izmerena je i navedena gore.</li>
          <li><b>Širi tip</b>, <code>u64</code> ili <code>u128</code>. Ne rešava problem sa prelivanjem, samo ga pomera na veći cilj.</li>
          <li><b>Zbir koji staje na najvećoj vrednosti</b>, <code>saturating_add</code>. I to je tačno: polje koje je stiglo do najveće vrednosti ne može da učestvuje u odgovoru, jer bi i on tada bio prevelik. Obrazloženje je drugačije, a posao isti.</li></ul>`],
      ],
    },
  });
})();
