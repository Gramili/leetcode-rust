// Best Time to Buy and Sell Stock with Cooldown: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const days = (n) => `${n} ${plural(n, "dan", "dana", "dana")}`;
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const MAX_N = 9, TOP_PRICE = 999;

  // ---------- račun ----------
  const profit = (p, plan) => plan.reduce((s, [b, e]) => s + p[e] - p[b], 0);
  const sumText = (p, plan) => (plan.length ? `${plan.map(([b, e]) => `(${p[e]} − ${p[b]})`).join(" + ")} = ${show(profit(p, plan))}` : "bez trgovine: 0");
  const planText = (plan) => plan.map(([b, e]) => `kupi dana ${b}, prodaj dana ${e}`).join("; ");
  /** Sve strategije redom kojim ih obilazi rekurzija; `calls` je broj poziva do tada. */
  function strategies(p) {
    const out = []; let calls = 0;
    const walk = (day, paid, plan) => {
      calls++;
      if (day >= p.length) { out.push({ plan, open: paid, calls }); return; }
      walk(day + 1, paid, plan);
      if (paid == null) walk(day + 1, day, plan); else walk(day + 2, null, [...plan, [paid, day]]);
    };
    walk(0, null, []);
    return { all: out, calls };
  }
  const bestPlan = (p) => strategies(p).all.reduce((a, b) => { const d = profit(p, b.plan) - profit(p, a.plan); return d > 0 || (d === 0 && b.plan.length < a.plan.length) ? b : a; }).plan;
  /** Svaki rast posebno, kao da pauze nema. */
  function rises(p, pause = 0) {
    const out = [];
    for (let d = 0; d < p.length;) {
      while (d + 1 < p.length && p[d + 1] <= p[d]) d++;
      const b = d;
      while (d + 1 < p.length && p[d + 1] > p[d]) d++;
      if (d > b) out.push([b, d]);
      d += 1 + (d > b ? pause : 0);
    }
    return out;
  }

  // ---------- crtanje ----------
  const ST = 64, S = 44, HIGH = 52, LOW = 122, ROW = 144, BAR = 222;
  const left = (n) => (W - n * ST) / 2 + 34;
  const X = (i, n) => left(n) + i * ST, mid = (i, n) => X(i, n) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const side = (key, n, y, t) => label(key, left(n) - 12, y, t, { anchor: "end" });
  const center = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const top = (a, b) => [label("ta", 24, 26, a, { size: 15 }), ...(b ? [mark.text("tb", W - 24, 26, b, { anchor: "end", cls: "strong", size: 16 })] : [])];
  /** Kriva cene gore i polja sa cenama ispod; look(i) daje stanje dana. */
  function chart(p, look) {
    const n = p.length, lo = Math.min(...p), hi = Math.max(...p), y = (v) => (hi === lo ? (HIGH + LOW) / 2 : LOW - ((v - lo) / (hi - lo)) * (LOW - HIGH));
    return [side("pl", n, ROW + 27, "cena"),
      ...p.slice(1).map((v, i) => mark.link("l" + i, mid(i, n), y(p[i]), mid(i + 1, n), y(v), { state: "seen" })),
      ...p.map((v, i) => mark.cell("d" + i, mid(i, n) - 6, y(v) - 6, 12, 12, "", { round: true, state: look(i) })),
      ...p.map((v, i) => mark.cell("p" + i, X(i, n), ROW, S, 40, v, { size: 16, sub: i, state: look(i) }))];
  }
  /** Plan kao traka: dok se drži akcija, pa dan pauze. */
  const strip = (p, plan, state, { pause = true } = {}) => plan.flatMap(([b, e]) => [mark.cell("b" + b, X(b, p.length), BAR, (e - b) * ST + S, 28, `+${p[e] - p[b]}`.replace("+-", "−"), { size: 14, state }),
    ...(pause && e + 1 < p.length ? [mark.cell("w" + e, X(e + 1, p.length), BAR, S, 28, "pauza", { size: 12, state: "dim" })] : [])]);
  const onPlan = (plan, state) => (i) => (plan.some(([b, e]) => i === b || i === e) ? state : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dan posle prodaje ne sme da se kupuje", height: 310,
    lead: "Poznate su cene akcije po danima. Trguje se koliko god puta, u ruci je najviše jedna akcija, a posle svake prodaje sledi <b>jedan dan pauze</b>: tog dana se ne kupuje. Kolika je najveća zarada?",
    frames({ p }) {
      const n = p.length, free = rises(p), greedy = rises(p, 1), best = bestPlan(p), f = [], [a, g, b] = [free, greedy, best].map((x) => profit(p, x));
      f.push({ plan: [], a: `dana: ${n}`, say: `Cene za ${days(n)}. Traka ispod će pokazivati kada se akcija drži, i koji dan posle prodaje otpada.` });
      if (!free.length) { f.push({ plan: [], a: `dana: ${n}`, text: "odgovor: 0", answer: 0, say: "Cena nijednog dana ne raste, pa je najbolje ne trgovati. Odgovor je 0, pauza nema šta da pokvari." }); return f; }
      const clash = free.slice(1).filter(([x], i) => x === free[i][1] + 1).length;
      f.push({ plan: free, state: "compare", pause: false, a: "bez pauze", text: sumText(p, free), say: `Kad pauze ne bi bilo, uzeo bi se svaki rast: ${show(a)}. ${clash ? `Ali ${clash === 1 ? "jedna kupovina pada" : `${clash} ${plural(clash, "kupovina pada", "kupovine padaju", "kupovina pada")}`} <b>baš na dan posle prodaje</b>, a to nije dozvoljeno.` : "Ovde nijedna kupovina ne pada na dan posle prodaje, pa je plan dozvoljen i sa pauzom."}` });
      if (clash) f.push({ plan: greedy, state: "compare", a: "prodaj na vrhu, pa sačekaj", text: sumText(p, greedy), say: `Prva popravka: opet prodaj na svakom vrhu, preskoči dan, pa kupi na sledećem dnu. Zarada je ${show(g)}. ${g < b ? "<b>To nije najbolje</b>: pauza je pojela dobar dan za kupovinu." : "Na ovim cenama je to slučajno i najbolje."}` });
      f.push({ plan: best, state: "found", a: "najbolji plan", text: sumText(p, best), say: `Najbolje je ${show(b)}: ${planText(best)}.${g < b ? " Neka prodaja je pomerena sa vrha, ili je neki rast preskočen, samo da pauza padne na dan koji ništa ne vredi." : ""}` });
      f.push({ plan: best, state: "found", a: "najbolji plan", text: `odgovor: ${b}`, answer: b, say: `Odgovor je <b>${b}</b>. Da li se isplati prodati danas ne vidi se iz današnje i sutrašnje cene: prodaja menja i ono što će <b>prekosutra</b> biti moguće. Zato rešenje mora da pamti u kakvom je stanju.` });
      return f;
    },
    draw: (f, { p }) => [...top(f.a), ...chart(p, onPlan(f.plan, f.state)), ...strip(p, f.plan, f.state, { pause: f.pause }), ...(f.text ? [center("t", 288, f.text)] : [])],
    article: [
      ["Zadatak svojim rečima", `
        <p>Za cene ${code("[1, 2, 3, 0, 2]")} odgovor je 3: kupi po 1, prodaj po 2, sačekaj jedan dan, kupi po 0, prodaj po 2. Za jedan jedini dan odgovor je 0.</p>
        <p>Bez pauze je to ${problem("0122", "best_time_stock_2", "", "zadatak 122")}, i rešava se sabiranjem svih rasta. Ovde to ne važi.</p>`],
      ["Zašto sabiranje rasta ne radi", `
        <p>U zadatku 122 je svaki dan nezavisan: rast od danas do sutra se uzme ako postoji. Pauza ih veže. Prodaja na vrhu ume da zabrani kupovinu na dnu koje dolazi odmah posle. U primeru ${code("[1, 2, 3, 0, 2]")} prodaja po najvišoj ceni 3 donosi 2, a zabranjuje kupovinu po 0. Prodaja dan ranije donosi 1, a otvara još 2.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dana je od 1 do 5.000, a cene su od 0 do 1.000.</li>
        <li>Najveća zarada je oko 1.667.000: ritam od tri dana, sa rastom od 1.000 u svakom. Staje u ${code("i32")}.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Pauza važi za kupovinu, a ne za prodaju.</b> Prodaja nikad ne pada na dan pauze, jer se tada nema šta prodati.</li>
        <li><b>Pauza je jedan dan.</b> Ko proda dana 1, kupuje najranije dana 3.</li>
        <li><b>Posle poslednje prodaje pauza ne košta ništa.</b> Nije važno da li taj dan uopšte postoji.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const FIRST = 9;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svakog dana: čekaj ili trguj", height: 310,
    time: "O(1,76ⁿ)", space: "O(n)",
    lead: "Svakog dana postoje dve mogućnosti: ne raditi ništa, ili kupiti odnosno prodati. Rekurzija proba obe, a posle prodaje preskoči i sutrašnji dan.",
    pro: "Pauza se vidi u kodu kao jedan preskočen dan", con: "Broj poziva raste oko 1,76 puta sa svakim danom",
    why: [["Prednost", "Prati tekst zadatka doslovno, pa služi kao provera ostalih."], ["Mana", "Već za 30 dana je potrebno oko 54 miliona poziva."]],
    frames({ p }) {
      const { all, calls } = strategies(p), f = [], name = (k) => `${k} ${plural(k, "strategija", "strategije", "strategija")}`;
      let best = { sum: -1, plan: [] }, skipped = 0, shown = 0, told = 0;
      f.push({ plan: [], best: 0, a: "poziva: 0", hl: ["best(&prices, false)"], say: `Svakog dana se bira između dva poteza. Za ${days(p.length)} to daje ${name(all.length)}, i rekurzija ih obilazi redom: prvo „čekaj“, pa „trguj“.` });
      all.forEach((x, k) => {
        const sum = profit(p, x.plan), up = sum > best.sum;
        if (up) best = { sum, plan: x.plan };
        if (!up && shown >= FIRST) { skipped++; return; }
        if (skipped) { f.push({ plan: [], best: best.sum > sum || !up ? best.sum : f.at(-1).best, a: `poziva: ${x.calls - 1}`, text: `preskočeno: ${skipped}`, hl: ["wait.max(trade)"], say: `Do sledeće bolje je preskočeno: ${name(skipped)}. Mnoge dele isti početak, a svaka ga računa ponovo.` }); skipped = 0; }
        shown++;
        const sold = x.plan.length, last = sold && x.plan.at(-1)[1];
        f.push({ plan: x.plan, open: x.open, best: best.sum, up, a: `poziva: ${x.calls}`, text: `${k + 1}. ${sumText(p, x.plan)}`, hl: [sold ? "price + best(after_pause, false)" : x.open != null ? "best(rest, true) - price" : "let wait = best(rest, holding);"],
          say: `${sold ? `${planText(x.plan)[0].toUpperCase()}${planText(x.plan).slice(1)}.${last + 1 < p.length && shown < 6 ? ` Dan ${last + 1} se preskače, jer je pauza.` : ""}` : x.open != null ? `Kupljeno dana ${x.open}, a nikad prodato.` : "Nijedan dan se ne trguje."}${x.open != null ? `${sold ? ` Akcija kupljena dana ${x.open} ostaje neprodata.` : ""}${told++ ? "" : " Takva kupovina samo košta, pa se bez nje prolazi bar isto tako dobro."}` : ""} Zarada je ${show(sum)}${up && k ? ", <b>najbolja do sada</b>" : ""}.` });
      });
      if (skipped) f.push({ plan: [], best: best.sum, a: `poziva: ${calls}`, text: `preskočeno: ${skipped}`, hl: ["wait.max(trade)"], say: `Do kraja još ${name(skipped)}, i nijedna nije bolja.` });
      f.push({ plan: best.plan, best: best.sum, up: true, a: `poziva: ${calls}`, text: `odgovor: ${best.sum}`, answer: best.sum, hl: ["wait.max(trade)"], say: `Odgovor je <b>${best.sum}</b>, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}. Različitih pitanja je bilo najviše ${2 * p.length + 2}: koji je dan, i da li se akcija drži.` });
      return f;
    },
    draw: (f, { p }) => [...top(f.a, `najbolje: ${f.best}`), ...chart(p, (i) => (i === f.open ? "compare" : onPlan(f.plan, f.up ? "found" : "active")(i))), ...strip(p, f.plan, f.up ? "found" : "active"), ...(f.text ? [center("t", 288, f.text)] : [])],
    article: [
      ["Ideja", `<p>${concept("rekurzija", "Rekurzija")} po danima. Uz svaki dan ide i podatak da li je akcija u ruci, jer od njega zavisi da li je potez kupovina ili prodaja. Prodaja umesto sutrašnjeg dana zove prekosutrašnji.</p>`],
      ["Zašto je tačno", `<p>Svaka dozvoljena strategija je jedan niz odluka, i rekurzija ih obiđe sve. Zabranjene ne može da napravi: posle prodaje sledeći poziv uopšte ne vidi dan pauze.</p>`],
      ["Neprodata akcija", `<p>Kad dana ponestane, funkcija vraća 0 i ako se akcija drži. Plaćena cena je tada već oduzeta, pa takva strategija ne može da bude bolja od one koja nije ni kupila.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1,76ⁿ).</b> Bez akcije se idu dva poziva za sutra. Sa akcijom jedan za sutra i jedan za prekosutra. Zbog tog preskoka broj poziva ne raste dvaput, nego oko 1,755 puta po danu: 194.457 poziva za 20 dana, 53.863.463 za 30.</p>
        <p><b>Memorija, O(n)</b>, za pozive koji čekaju.</p>`],
      ["Gde je višak posla", `<p>Dve strategije koje su istog dana u istom stanju imaju potpuno iste mogućnosti nadalje. Rekurzija ih ipak računa posebno. Ko zapamti po jedan broj za svaki par (dan, stanje), od eksponencijalnog posla napravi linearan. Vidi ${concept("dinamicko-programiranje", "dinamičko programiranje")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} uz ${concept("let-else", "let else")} odvoji današnju cenu, ili završi kad je deo prazan.</li>
        <li>${concept("get", "get(1..)")} vraća ${code("None")} kad je ostatak prazan, a ${code("unwrap_or_default")} od toga napravi prazan ${concept("isecak", "isečak")}. Zapis ${code("&rest[1..]")} bi tu prekinuo program.</li></ul>`],
    ],
  };

  // ---------- 2. svaka kupovina za svaku prodaju ----------
  const DONE = 222, CAND = 288;
  const pairs = {
    id: "svaka_kupovina", tab: "2. Svaka kupovina", name: "Svaka kupovina za svaku prodaju", file: "every_purchase", technique: ["Dynamic programming"], title: "Poslednja trgovina, i sve pre nje", height: 376,
    time: "O(n²)", space: "O(n)",
    lead: "Za svaki dan se pamti najveća zarada kad se trguje samo do njega. Ako se danas prodaje, proba se svaki raniji dan kupovine, a za sve pre toga odgovor je već zapisan.",
    pro: "Pauza je samo pomeranje indeksa, pa radi i za proizvoljno dugu", con: "Za 5.000 dana je to 12,5 miliona parova",
    why: [["Prednost", "Nema stanja: dovoljno je pitanje „kad je kupljeno ono što se danas prodaje“."], ["Mana", "Za svaku prodaju se iznova prolazi kroz sve ranije kupovine."]],
    frames({ p }) {
      const n = p.length, done = [0], f = [], cand = (s, b) => done[Math.max(0, b - 1)] + p[s] - p[b];
      f.push({ done: [0], hl: ["let mut done = vec![0; prices.len() + 1];"], say: `Zapis ${code("done[k]")} je najveća zarada kad se trguje samo u prvih k dana. Stoji na granici, iza tih k dana. Za nula dana je 0.` });
      const slow = Math.min(n - 1, 4);
      for (let s = 0; s < n; s++) {
        const c = Array.from({ length: s }, (_, b) => cand(s, b)), best = Math.max(done[s], ...c), win = c.indexOf(best);
        if (s === slow) for (let b = 0; b < s; b++) { const k = Math.max(0, b - 1); f.push({ done: [...done], sell: s, buy: b, from: k, cand: c.slice(0, b + 1), text: `${done[k]} + ${p[s]} − ${p[b]} = ${show(c[b])}`, hl: ["let before = done[buy.saturating_sub(1)];", "best = best.max(before + price - prices[buy]);"], say: b === 0 ? `Prodaja dana ${s}, po ${p[s]}. Ako je kupljeno dana 0, pre toga nije bilo ničega: 0 + ${p[s]} − ${p[0]} = ${show(c[0])}.` : b === 1 ? `Ako je kupljeno dana 1, dan 0 je morao da bude pauza ili bez trgovine, pa pre toga opet nema zarade: ${show(c[1])}.` : b === 2 ? `Ako je kupljeno dana 2, dan 1 mora da bude slobodan. Zato se uzima ${code("done[1]")}, zarada samo iz dana 0, a ne ${code("done[2]")}: ${show(c[2])}.` : `Ako je kupljeno dana ${b}, dan ${b - 1} je pauza, a prva ${days(k)} su već donela ${done[k]}. Ukupno ${show(c[b])}.` }); }
        done.push(best);
        f.push({ done: [...done], sell: s, buy: best > done[s] ? win : null, from: best > done[s] ? Math.max(0, win - 1) : null, cand: c, saved: true, text: `done[${s + 1}] = ${best}`, hl: s === 0 ? ["let mut best = done[sell];"] : ["done[sell + 1] = best;"],
          say: s === 0 ? `Dana 0 nema šta da se proda, jer ranijih kupovina nema. Ostaje 0.` : `${s === slow ? "Najbolje od svega" : `Prodaja dana ${s}, po ${p[s]}`}: ${best > done[s] ? `${s === slow ? "" : "najbolja je "}kupovina dana ${win}, ${code(`done[${Math.max(0, win - 1)}]`)} + ${p[s]} − ${p[win]} = ${best}. To je više od jučerašnjih ${done[s]}.` : `${s === slow ? "" : "nijedna kupovina ne daje više od "}${s === slow ? `ne prodati danas, i zadržati jučerašnjih ${done[s]}.` : `jučerašnjih ${done[s]}, pa se zapis prenosi.`}`}` });
      }
      f.push({ done, end: true, text: `odgovor: ${done[n]}`, answer: done[n], hl: ["    done[prices.len()]"], say: `Poslednji zapis obuhvata sve dane: <b>${done[n]}</b>. Parova kupovine i prodaje je bilo ${n * (n - 1) / 2}.` });
      return f;
    },
    draw(f, { p }) {
      const n = p.length, e = (k) => X(k, n) - (ST - S) / 2;
      const m = [...(f.sell == null ? [] : top(`prodaja dana ${f.sell}`)), ...chart(p, (i) => (i === f.sell ? "active" : i === f.buy ? "found" : f.sell != null && i > f.sell ? "dim" : "idle")), label("dl", left(n) - 44, DONE + 21, "done", { anchor: "end" })];
      for (let k = 0; k <= n; k++) { const has = k < f.done.length; m.push(mark.cell("k" + k, e(k) - 24, DONE, 48, 32, has ? f.done[k] : "", { size: 15, state: !has ? "ghost" : f.end ? (k === n ? "found" : "seen") : f.saved && k === f.done.length - 1 ? "active" : k === f.from ? "compare" : "seen" }), label("ki" + k, e(k), DONE + 48, k, { anchor: "middle", size: 12 })); }
      if (f.cand) { m.push(label("cl", left(n) - 44, CAND + 21, "zarada", { anchor: "end" })); f.cand.forEach((v, b) => m.push(mark.cell("c" + b, X(b, n), CAND, S, 32, show(v), { size: 14, state: b === f.buy ? "found" : "seen" }))); }
      if (f.text) m.push(center("t", 356, f.text));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("dinamicko-programiranje", "Dinamičko programiranje")} po broju dana. Za prvih k dana postoje dve mogućnosti. Ili se poslednjeg dana ne prodaje, pa je odgovor isti kao za k − 1. Ili se prodaje, i tada je samo pitanje kad je kupljeno.</p>
        <pre>done[s + 1] = max(done[s], max po b: done[b − 1] + cena[s] − cena[b])</pre>`],
      ["Zašto b − 1, a ne b", `<p>${code("done[k]")} obuhvata dane od 0 do k − 1. Ako se kupuje dana b, poslednja ranija prodaja sme da bude najkasnije dana b − 2, jer je dan b − 1 pauza. Dani od 0 do b − 2 su prvih b − 1 dana. Bez pauze bi tu stajalo ${code("done[b]")}, i to je jedina razlika.</p>`],
      ["Zašto je tačno", `<p>Najbolji plan za prvih k dana ima neku poslednju trgovinu, ili je nema. Sve pre nje je plan za kraći početak, i mora i sam da bude najbolji, inače bi zamena boljim popravila celinu. Pošto su probane sve kupovine, probana je i ona prava.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: po jedan račun za svaki par dana, 12.497.500 za 5.000 dana. <b>Memorija, O(n)</b>, za zapise.</p>`],
      ["Kako se odavde stiže do tri stanja", `<p>Dok se prodaja pomera udesno, izraz ${code("done[b − 1] − cena[b]")} se za stare kupovine ne menja, a dodaje se samo jedan nov. Dovoljno je zato pamtiti njihov najveći, i unutrašnja petlja nestane. Taj broj je baš stanje „drži akciju“ iz sledećeg rešenja.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("buy.saturating_sub(1)")} za ${code("buy = 0")} ostaje na nuli. Obično oduzimanje bi kod ${code("usize")} u razvojnoj verziji prekinulo program. Srodna je ${concept("saturating-mul", "saturating_mul")}.</li>
        <li>${concept("enumerate", "enumerate")} daje i dan i cenu prodaje; dan kupovine je običan opseg, jer se koristi za dva niza.</li></ul>`],
    ],
  };

  // ---------- 3. tri stanja ----------
  const ROWS = { hold: 222, sold: 276, free: 330 }, RH = 36;
  const states = {
    id: "stanja", tab: "3. Tri stanja", name: "Tri stanja", file: "states", best: true, technique: ["State machine DP"], title: "Drži, upravo prodao, slobodan", height: 416,
    time: "O(n)", space: "O(1)",
    lead: "Na kraju svakog dana je tačno jedno od tri: akcija se drži (<code>hold</code>), danas je prodata (<code>sold</code>), ili se ne drži i može da se kupuje (<code>free</code>). Za svako se pamti najviše novca.",
    pro: "Tri broja i jedan prolaz; pravilo o pauzi je samo strelica koje nema", con: "Vrati samo zaradu; za same dane mora da se pamti i odakle se došlo",
    why: [["Zašto je izabrano", "Jedino linearno rešenje, i jedino bez dodatnog niza."], ["Ključ", "Iz „upravo prodao“ se može samo u „slobodan“, pa je kupovina moguća tek prekosutra."]],
    frames({ p }) {
      const n = p.length, f = [], t = [{ hold: -p[0], sold: 0, free: 0 }];
      f.push({ t: [...t], d: 0, hl: ["let (mut hold, mut sold, mut free) = (-prices[0], 0, 0);"], text: "novac u odnosu na početak", say: `Dan 0. Ko je kupio, u minusu je za cenu: ${show(-p[0])}. Ko nije, ima 0. Stanje „upravo prodao“ znači kupljeno i odmah prodato, što takođe donosi 0.` });
      for (let d = 1; d < n; d++) {
        const y = t[d - 1], buy = y.free - p[d], now = { hold: Math.max(y.hold, buy), sold: y.hold + p[d], free: Math.max(y.free, y.sold) }, from = { hold: buy > y.hold ? "free" : "hold", sold: "hold", free: y.sold > y.free ? "sold" : "free" };
        t.push(now);
        if (d === 1) {
          f.push({ t: [...t], d, from, only: ["hold"], hl: ["hold.max(free - price),"], text: `hold = max(${show(y.hold)}, ${show(y.free)} − ${p[d]}) = ${show(now.hold)}`, say: `Dan 1, cena ${p[1]}. „Drži“ se dobija na dva načina: akcija je tu od juče (${show(y.hold)}), ili se danas kupuje iz stanja „slobodan“ (${show(y.free)} − ${p[1]} = ${show(buy)}). Uzima se veće. <b>Iz „upravo prodao“ strelice nema</b>, i to je cela pauza.` });
          f.push({ t: [...t], d, from, only: ["hold", "sold"], hl: ["hold + price,"], text: `sold = ${show(y.hold)} + ${p[d]} = ${show(now.sold)}`, say: `„Upravo prodao“ ima samo jedan put: juče se držalo, danas se prodaje. ${show(y.hold)} + ${p[1]} = ${show(now.sold)}.` });
          f.push({ t: [...t], d, from, only: ["hold", "sold", "free"], hl: ["free.max(sold),"], text: `free = max(${show(y.free)}, ${show(y.sold)}) = ${show(now.free)}`, say: `„Slobodan“ je onaj ko je i juče bio slobodan, ili kome je danas bila pauza. Današnja cena tu ne igra ulogu: ${show(now.free)}.` });
        } else f.push({ t: [...t], d, from, only: ["hold", "sold", "free"], hl: ["hold.max(free - price),", "hold + price,", "free.max(sold),"], text: `max(${show(y.hold)}, ${show(y.free)} − ${p[d]})    ${show(y.hold)} + ${p[d]}    max(${show(y.free)}, ${show(y.sold)})`,
          say: `Dan ${d}, cena ${p[d]}. ${from.hold === "free" ? `Kupovina se isplati: hold postaje ${show(now.hold)}.` : `Bolje je zadržati raniju kupovinu, hold ostaje ${show(now.hold)}.`} Prodaja bi dala ${show(now.sold)}. ${from.free === "sold" ? `Jučerašnja prodaja je odležala, pa free postaje ${show(now.free)}.` : `Stanje free ostaje ${show(now.free)}.`}${y.sold > y.free && y.sold - p[d] > now.hold ? ` Kupovina iz jučerašnjeg „upravo prodao“ dala bi ${show(y.sold - p[d])}, a <b>to pravilo zabranjuje</b>.` : ""}` });
      }
      const z = t[n - 1], ans = Math.max(z.sold, z.free);
      f.push({ t, d: n - 1, end: z.sold > z.free ? "sold" : "free", hl: ["    sold.max(free)"], answer: ans, text: `max(${show(z.sold)}, ${show(z.free)}) = ${ans}`, say: `Na kraju se bira između „upravo prodao“ i „slobodan“: <b>${ans}</b>. Stanje „drži“ ne može da bude bolje, jer neprodata akcija ne donosi ništa. Tabela je nacrtana radi pregleda; program pamti samo poslednju kolonu.` });
      return f;
    },
    draw(f, { p }) {
      const n = p.length, m = chart(p, (i) => (f.end ? "idle" : i === f.d ? "active" : i < f.d ? "seen" : "idle"));
      for (const [name, y] of Object.entries(ROWS)) {
        m.push(side("s" + name, n, y + 23, name));
        for (let i = 0; i < n; i++) {
          const has = i < f.t.length && (i < f.d || !f.only || f.only.includes(name)), cur = i === f.d && !f.end;
          m.push(mark.cell(name + i, X(i, n), y, S, RH, has ? show(f.t[i][name]) : "", { size: 14, state: !has ? "ghost" : f.end ? (i === n - 1 && name === f.end ? "found" : "seen") : cur ? "active" : "seen" }));
        }
      }
      if (f.from) {
        const link = (to, from) => mark.link(`${from}-${to}`, X(f.d - 1, n) + S, ROWS[from] + RH / 2, X(f.d, n), ROWS[to] + RH / 2, { arrow: true, state: f.from[to] === from ? "found" : "dim" });
        const ways = { hold: ["hold", "free"], sold: ["hold"], free: ["free", "sold"] };
        for (const to of f.only) m.push(...ways[to].map((from) => link(to, from)));
      }
      return [...m, center("t", 396, f.text)];
    },
    article: [
      ["Ideja", `
        <p>${concept("dp-sa-stanjima", "State machine DP")}. Bez pauze su dovoljna dva stanja, sa akcijom i bez nje. Pauza pravi razliku između dva „bez akcije“: jednom se sutra sme kupiti, a drugom ne. Zato stanje „bez akcije“ mora da se podeli.</p>
        <pre>drži          ← drži, ili slobodan − cena
upravo prodao ← drži + cena
slobodan      ← slobodan, ili upravo prodao</pre>`],
      ["Kako se prepoznaje da stanja nedostaje", `<p>Pitanje za proveru: da li dve strategije u istom stanju imaju <b>potpuno iste</b> mogućnosti nadalje? Sa samo dva stanja ne: jedna je prodala juče i mora da čeka, a druga je slobodna. Čim je odgovor „ne“, stanje je preusko, i treba ga podeliti po onome što ih razlikuje.</p>`],
      ["Zašto je tačno", `<p>Svaka strategija je na kraju svakog dana u tačno jednom stanju, i u njega je došla jednom od pet strelica. Za svako stanje se uzima najbolja. Ko je u tom stanju sa manje novca, ne može kasnije da stigne onog sa više, jer su im mogućnosti iste. Zato je dovoljno pamtiti najboljeg.</p>`],
      ["Zašto se sve računa odjednom", `<p>Dodela torke prvo izračuna celu desnu stranu, pa tek onda upiše. Kad bi se pisalo red po red, ${code("sold")} bi već koristio <b>današnji</b> ${code("hold")}, a ${code("free")} današnji ${code("sold")}. Prvo znači kupiti i prodati istog dana, što donosi 0 i ne kvari ništa. Drugo briše pauzu: prodaja od danas bi već danas bila „slobodan“, a sutra bi smelo da se kupuje. Program bi radio, a vraćao bi odgovor zadatka bez pauze.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno sabiranje, jedno oduzimanje i dva poređenja po danu, uz jedno poređenje na kraju. <b>Memorija, O(1)</b>: tri broja. To je ${concept("jedan-red-tabele", "tabela svedena na jednu kolonu")}.</p>`],
      ["Duža pauza", `<p>Za pauzu od c dana stanje „upravo prodao“ se zameni lancem od c stanja: prodao danas, prodao juče, i tako redom. Svako vodi samo u sledeće. Isto se dobija kad se zapamti ${code("free")} od pre c dana. Tada vreme ostaje O(n), a memorija postaje O(c).</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&prices[1..]")} preskoči prvi dan, čija su stanja već postavljena; vidi ${concept("isecak", "Slice")}. Za prazan niz bi ${code("prices[0]")} prekinuo program, ali zadatak garantuje bar jedan dan.</li>
        <li>Petlja daje ${code("&i32")}, a račun ${code("free - price")} radi i sa referencom, pa zvezdica nije potrebna.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 309, title: "Best Time to Buy and Sell Stock with Cooldown", difficulty: "Srednje", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: trgovina sa unapred poznatim cenama se u programu ne sreće; korisna je sama tehnika, stanje za „juče sam radio, danas ne smem“, a ona je na stranici pojma State machine DP",
      summary: "Najveća zarada uz neograničen broj trgovina, ali dan posle prodaje ne sme da se kupuje.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Brute force", "Dynamic programming", "Recursion", "Rolling array", "State machine DP"],
      structures: ["Vec"],
      rust: ["enumerate", "get", "let else", "Slice", "split_first and split_last"],
    },
    input: {
      fields: [{ id: "p", label: "prices", size: 34 }],
      presets: [
        { label: "Prodaja na vrhu kvari sledeću", values: { p: "2, 5, 6, 1, 4, 3, 7" } },
        { label: "LeetCode 1", values: { p: "1, 2, 3, 0, 2" } },
        { label: "Pauza ništa ne košta", values: { p: "1, 4, 9, 2, 6" } },
        { label: "Samo rast", values: { p: "1, 2, 4, 7" } },
        { label: "Samo pad", values: { p: "9, 7, 4, 2" } },
        { label: "LeetCode 2: jedan dan", values: { p: "1" } },
      ],
      parse(q) {
        const parts = q.p.split(/[\s,]+/).filter(Boolean), p = parts.map(Number);
        if (!p.length || p.length > MAX_N || parts.some((s) => !/^\d+$/.test(s) || +s > TOP_PRICE)) throw new Error(`prices: za prikaz od 1 do ${MAX_N} celih cena, od 0 do ${TOP_PRICE}.`);
        return { p };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), max = [4, 12, 100, TOP_PRICE + 1][r(4)];
        return { p: Array.from({ length: 1 + r(MAX_N) }, () => r(max)) };
      },
      /** Nezavisno od scena: svaki podskup dana kao spisak kupovina i prodaja; loši se odbace. */
      valid({ p }, got) {
        let best = 0;
        for (let set = 0; set < 1 << p.length; set++) {
          const d = p.map((_, i) => i).filter((i) => (set >> i) & 1);
          if (d.length % 2 || d.some((x, i) => i && i % 2 === 0 && x - d[i - 1] < 2)) continue;
          best = Math.max(best, d.reduce((s, x, i) => s + (i % 2 ? p[x] : -p[x]), 0));
        }
        return got === best;
      },
    },
    scenes: [task, brute, pairs, states],
    compare: {
      nLabel: "broj dana",
      layouts: [["random", "slučajne cene"], ["walk", "slučajan hod"], ["falling", "cena uglavnom pada"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija druge cene. Pravljenje i oslobađanje ulaza se ne mere. Gruba sila je merena samo do 20 dana. Zadatak dozvoljava do 5.000 dana.",
      verdictTitle: "Izabrano: tri stanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { brute_force: "gruba sila", every_purchase: "svaka kupovina" }, kinds = { random: "slučajne cene", walk: "slučajan hod", falling: "pad" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.states * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.states)}`)));
        const big = at("random", 5000), s = at("random", 20), m = at("random", 3);
        return `<p>O(n) vremena i tri broja u memoriji. Za najviše dana, 5.000, traje ${t(big.states)}.</p>
        <ul><li><b>Zašto ne svaka kupovina:</b> kvadratno raste, i za 5.000 dana traje ${t(big.every_purchase)}, dakle ${x(big.every_purchase, big.states)} puta duže. Uz to mu treba niz zapisa.</li>
        <li><b>Zašto ne gruba sila:</b> već za 20 dana ${t(s.brute_force)} prema ${t(s.states)}, a sa svakim danom više još oko 1,76 puta duže.</li>
        <li><b>Mali ulazi:</b> za tri dana ${t(m.brute_force)}, ${t(m.every_purchase)} i ${t(m.states)}, redom kao tabovi.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Porodica zadataka sa akcijama", `
          <table><thead><tr><th>zadatak</th><th>pravilo</th><th>stanja</th></tr></thead><tbody>
          <tr><td>${problem("0121", "best_time_stock", "", "121")}</td><td>jedna trgovina</td><td>najniža cena do sada je dovoljna</td></tr>
          <tr><td>${problem("0122", "best_time_stock_2", "", "122")}</td><td>koliko god trgovina</td><td>dva, ili samo zbir rasta</td></tr>
          <tr><td>${problem("0123", "best_time_stock_3", "", "123")}</td><td>najviše dve</td><td>četiri u lancu</td></tr>
          <tr><td>${problem("0188", "best_time_to_buy_and_sell_stock_4", "", "188")}</td><td>najviše k</td><td>2k u lancu</td></tr>
          <tr><td>309</td><td>dan pauze posle prodaje</td><td>tri u krugu</td></tr></tbody></table>
          <p>Kod je svuda isti: za svako stanje najveći broj, i jedna strelica za svaki dozvoljen potez. Menja se samo crtež stanja.</p>`],
        ["Gde se ista zamisao koristi", `<p>Svuda gde potez danas zabranjuje potez sutra: radnik posle noćne smene ne radi jutarnju, mašina posle serije mora da se ohladi, obaveštenje ne sme da se pošalje dva dana zaredom. Zabrana se ne proverava uslovom, nego postane stanje iz kog odgovarajuća strelica ne vodi.</p>`],
        ["Kada je kvadratno rešenje ipak korisno", `<p>Kad zarada trgovine nije prosta razlika dve cene. Ako, na primer, provizija zavisi od broja dana držanja, najveći ${code("done[b − 1] − cena[b]")} više nije dovoljan, jer se redosled kupovina menja iz dana u dan. Tada mora da se proba svaki par.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem.</b> Gruba sila uz tabelu (dan, da li se drži). Ista stanja kao u izabranom, ali sa O(n) memorije i dubinom od 5.000 poziva. Vidi ${concept("memoizacija", "Memoization")}.</li>
          <li><b>Dva stanja i zapamćen prekjučerašnji broj.</b> Umesto trećeg stanja čuva se ${code("free")} od pre jednog dana. I to su tri broja, samo drugačije nazvana.</li>
          <li><b>Pohlepno, prodaja na svakom vrhu.</b> Nije tačno; početni primer to pokazuje.</li></ul>`],
      ],
    },
  });
})();
