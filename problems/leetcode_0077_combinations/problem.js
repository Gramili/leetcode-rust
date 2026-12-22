// Combinations: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const combosN = (n) => `${n} ${plural(n, "kombinacija", "kombinacije", "kombinacija")}`;
  const numbersN = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const list = (c) => `[${c.join(", ")}]`;
  const tick = () => { const seen = new Set(); return (k) => !seen.has(k) && !!seen.add(k); };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  const choose = (n, k) => range(1, k).reduce((c, i) => (c * (n - k + i)) / i, 1);
  const ones = (m) => m.toString(2).replace(/0/g, "").length;
  const pick = (mask, n) => range(1, n).filter((x) => (mask >> (x - 1)) & 1);

  // ---------- zajedničko crtanje ----------
  const HEIGHT = 318, X0 = 24, FX = 520, STEP = 56;
  const label = (key, x, y, text, anchor = "start") => mark.text(key, x, y, text, { anchor, cls: "label", size: 15 });
  /** Nađene kombinacije u dva stubca desno; `hot` je redni broj tek nađene ili true za sve. */
  const foundList = (found, total, hot) => [label("fn", FX, 24, `nađeno: ${found.length} od ${total}`), ...found.map((c, k) => mark.cell("f" + c.join("_"), FX + (k % 2) * 112, 36 + Math.floor(k / 2) * 27, 107, 23, c.join(" "), { size: 14, state: hot === true || hot === k ? "found" : "seen" }))];
  const row = (n, y, state) => range(1, n).map((x) => mark.cell("n" + x, X0 + (x - 1) * STEP, y, 50, 42, x, { size: 20, state: state(x) }));
  /** Red bitova: najniži je desno, kao u zapisu broja; iznad njih su brojevi koje predstavljaju. */
  const BX = 136, BW = 46, bitX = (i, width) => BX + (width - 1 - i) * BW;
  const bitHead = (n, width) => range(1, n).map((x) => mark.text("bh" + x, bitX(x - 1, width) + 20, 62, x, { anchor: "middle", cls: "label", size: 15 }));
  const bitRow = (key, name, mask, width, y, state) => [label(key + "l", X0, y + 20, name),
    ...range(0, width - 1).map((i) => mark.cell(key + i, bitX(i, width), y, 40, 30, (mask >> i) & 1, { size: 17, state: state(i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT, fromLeft: true,
    lead: "Data su dva broja, <code>n</code> i <code>k</code>. Vrati sve kombinacije od tačno <code>k</code> različitih brojeva iz opsega od 1 do <code>n</code>. Redosled brojeva u kombinaciji nije bitan.",
    frames({ n, k }) {
      const all = []; (function go(from, c) { if (c.length === k) { all.push(c); return; } for (let x = from; x <= n; x++) go(x + 1, [...c, x]); })(1, []);
      const f = [{ found: [], at: [], say: `Na raspolaganju ${plural(n, "je", "su", "je")} ${numbersN(n)}, od 1 do ${n}, a bira se ${k}. Svaki broj može da se uzme samo jednom.` }];
      if (k > 1) f.push({ found: [all[0]], at: [...all[0]], hot: 0, note: `${list([...all[0]].reverse())} je ista kombinacija`, say: `Na primer ${code(list(all[0]))}. Kad se isti brojevi napišu drugim redom, ${code(list([...all[0]].reverse()))}, to <b>nije</b> nova kombinacija. Zato je zgodno svaku pisati rastuće: tada ima samo jedan zapis.` });
      const rest = k > 1 ? 1 : 0, few = Math.min(all.length, rest + 4);
      for (let i = rest; i < few; i++) f.push({ found: all.slice(0, i + 1), at: all[i], hot: i, say: `Još jedna: ${code(list(all[i]))}.` });
      f.push({ found: all, at: [], hot: true, answer: all, say: `Ukupno ${plural(all.length, "postoji", "postoje", "postoji")} ${combosN(all.length)}. Redosled u rezultatu nije propisan, ali nijedna ne sme da nedostaje ni da se ponovi.` });
      return f;
    },
    draw: (f, { n, k }) => [label("t", X0, 64, `od 1 do ${n}, izaberi ${k}`), ...row(n, 84, (x) => (f.at.includes(x) ? "active" : "idle")), ...(f.note ? [mark.text("note", X0, 168, f.note, { cls: "strong", size: 15 })] : []), ...foundList(f.found, choose(n, k), f.hot)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Od n ljudi treba sastaviti ekipu od k članova. Koje sve ekipe postoje? Ekipa je ista bez obzira na to ko je prvi prozvan, pa redosled nije bitan. Niko ne može da bude u ekipi dvaput.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>n = 4, k = 2  ->  [[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]
n = 1, k = 1  ->  [[1]]</pre>`],
      ["Koliko ih ima", `
        <p>Tačno „n nad k“, a to je <a href="../../concepts/binomni-koeficijenti.html">binomni koeficijent</a>. Za n = 4 i k = 2 je 6, a najviše ih je za n = 20 i k = 10: 184.756. Sa još jednim brojem, za n = 21, bilo bi ih skoro dvaput više.</p>
        <p>Pošto se traže <b>sve</b>, nijedno rešenje ne može da radi manje posla nego što je potrebno da se rezultat ispiše, dakle k brojeva za svaku od K kombinacija. Pitanje je samo koliko rada ode uzalud.</p>`],
      ["Gde se greši", `
        <ul><li><b>Isti izbor u dva redosleda.</b> Ako se za svako mesto bira bilo koji neiskorišćen broj, nastanu i <code>[1, 2]</code> i <code>[2, 1]</code>. Lek je dogovor da brojevi u kombinaciji rastu.</li>
        <li><b>Kretanje bez dovoljno brojeva.</b> Za n = 5 i k = 3 nema svrhe početi sa 4: iza njega ostaje samo 5, a treba još dva broja. Rezultat je i tada tačan, ali se vreme troši ni na šta.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>n je od 1 do 20.</b> Svih podskupova je zato najviše 1.048.576, a svaki staje u bitove jednog broja <code>u32</code>.</li>
        <li><b>k je od 1 do n.</b> Prazna kombinacija se ne traži, a k veće od n ne postoji.</li></ul>`],
      ["Oznake za složenost", `
        <ul><li><b>K</b> je broj kombinacija, „n nad k“, dakle veličina rezultata;</li>
        <li><b>O(k · K)</b> je cena samog ispisa, i bolje od toga ne može.</li></ul>`],
      ["Četiri puta do istog spiska", `
        <ol><li>sve maske: prođi kroz sve podskupove i zadrži one prave veličine;</li>
        <li>vraćanje unazad: biraj broj po broj, i stani kad ih nema dovoljno;</li>
        <li>Gosperov postupak: sa jedne maske pravo na sledeću sa isto toliko jedinica;</li>
        <li>sledeća kombinacija: isto to, ali na samom nizu brojeva.</li></ol>`],
    ],
  };

  // ---------- 1. sve maske ----------
  const masks = {
    id: "sve_maske", tab: "1. Sve maske", name: "Sve maske", file: "all_masks", title: "Svi podskupovi, pa samo oni od k članova", height: HEIGHT, fromLeft: true,
    time: "O(2ⁿ + k · K)", space: "O(1)",
    lead: "Svaki podskup brojeva od 1 do n je jedan broj sa n bitova. Petlja prođe kroz sve, a zadrži one koji imaju tačno k jedinica.",
    pro: "Jedna petlja i jedan uslov, bez ikakve pripreme", con: "Pregleda i sve podskupove pogrešne veličine, a njih je mnogo više",
    why: [["Prednost", "Ispravnost se vidi odmah, pa je dobra za proveru ostalih."], ["Mana", "Za k = 2 i n = 20 pregleda preko milion maski zbog 190 kombinacija."]],
    frames({ n, k }) {
      const total = 2 ** n, K = choose(n, k), f = [], found = [], first = tick();
      const snap = (o) => f.push({ found: [...found], ...o });
      snap({ mask: 0, seen: 0, hl: ["for mask in 0_u32..1 << n"], say: `Brojeva je ${n}, pa maski ima 2 na ${n}, to jest ${total}. Bit krajnje desno predstavlja broj 1, a krajnje levo broj ${n}. Traže se maske sa ${k === 1 ? "tačno jednom jedinicom" : `tačno ${k} ${plural(k, "jedinicom", "jedinice", "jedinica")}`}.` });
      for (let mask = 0; mask < total;) {
        if (ones(mask) !== k) {
          let end = mask + 1;
          while (end < total && ones(end) !== k) end++;
          const many = end - mask;
          snap({ mask, seen: end, bad: true, hl: ["if mask.count_ones() == k as u32"], say: `${many > 1 ? `Maske od ${mask} do ${end - 1} nemaju` : `Maska ${mask} nema`} ${k} ${plural(k, "jedinicu", "jedinice", "jedinica")}. ${first("bad") ? "Ovde su uzastopne promašene maske skupljene u jedan korak, ali petlja kroz svaku mora da prođe." : "Preskače se."}` });
          mask = end; continue;
        }
        const combo = pick(mask, n); found.push(combo);
        snap({ mask, seen: mask + 1, hot: found.length - 1, hl: ["combo.extend((1..=n).filter(", "found.push(combo);"], say: first("hit") ? `Maska ${mask} ima tačno ${k}. Brojevi čiji je bit jednak 1 prepisuju se od najmanjeg, pa nastaje ${code(list(combo))}.` : `Maska ${mask}: ${code(list(combo))}.` });
        mask++;
      }
      snap({ mask: 0, seen: total, hot: true, answer: found, hl: ["let mut found = Vec::with_capacity(count as usize);"], say: `Pregledane su sve ${total} maske, a ${plural(K, "upotrebljena je", "upotrebljene su", "upotrebljeno je")} ${K}. ${total - K > K ? "Većina posla je otišla na maske pogrešne veličine." : ""}` });
      return f;
    },
    draw: (f, { n, k }) => [label("c", X0, 24, `pregledano maski: ${f.seen} od ${2 ** n}`), ...bitHead(n, n), ...bitRow("m", "maska", f.mask, n, 72, (i) => ((f.mask >> i) & 1 ? (f.bad ? "compare" : f.hot === true ? "idle" : "found") : "idle")),
      mark.text("cnt", X0, 140, `jedinica: ${ones(f.mask)}, a treba ${k}`, { size: 16, cls: "strong" }), ...foundList(f.found, choose(n, k), f.hot)],
    article: [
      ["Ideja", `
        <p>Za svaki broj postoji samo jedno pitanje: jeste li izabran ili ne. Odgovori za svih n brojeva staju u n bitova, pa je <a href="../../concepts/podskupovi.html">podskup</a> isto što i broj između 0 i 2<sup>n</sup> − 1. Više o tome je na stranici <a href="../../concepts/bitmaska.html">Bitmaska</a>.</p>
        <p>Veličina podskupa je broj jedinica, a njega procesor računa jednom naredbom. Ostaje da se prođe kroz sve maske i zadrže prave.</p>`],
      ["Zašto je tačno", `
        <p>Svaki podskup ima tačno jednu masku, pa nijedna kombinacija ne promakne i nijedna se ne pojavi dvaput. Brojevi se iz maske čitaju od 1 do n, pa je svaka kombinacija već rastuća.</p>`],
      ["Gde se gubi vreme", `
        <p>Petlja ne zna unapred koje su maske dobre. Za n = 20 ih je 1.048.576, bez obzira na k:</p>
        <ul><li>za k = 10 prolazi 184.756, dakle svaka šesta;</li>
        <li>za k = 2 ili k = 18 prolazi 190, dakle jedna od 5.500.</li></ul>
        <p>Sama provera je vrlo jeftina, pa rešenje i za najveće n završi brzo. Uz to procesor teško pogađa da li će naredna maska proći, i za k oko polovine se često prevari.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2<sup>n</sup> + k · K).</b> Prvi deo je pregled svih maski, a drugi ispis nađenih. Kod nas je ispis jedne kombinacije zapravo n koraka, jer se proverava svaki bit. To ne menja najveći red za k blizu n, a za malo k bi prolaz samo kroz jedinice bio brži. Takav prolaz koristi <a href="#gosper">Gosperov postupak</a>.</p>
        <p><b>Memorija, O(1)</b> bez rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>mask >> (x - 1) & 1</code> ne traži zagrade: pomeranje se u Rustu računa pre <code>&</code>, a <code>&</code> pre <code>==</code>.</li>
        <li><code>filter</code> dobija referencu, pa je <code>x</code> tipa <code>&i32</code>. Oduzimanje <code>x - 1</code> radi i sa referencom.</li>
        <li><code>(0..k).fold(1, ...)</code> računa „n nad k“ da bi <a href="../../concepts/with-capacity.html"><code>with_capacity</code></a> zauzeo mesto jednom. Množenje ide pre deljenja, jer je tek tada deljenje bez ostatka.</li></ul>`],
    ],
  };

  // ---------- 2. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "2. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Broj po broj, samo unapred", height: HEIGHT, fromLeft: true,
    time: "O(k · K)", space: "O(k)",
    lead: "Na svako mesto se redom stavljaju brojevi veći od prethodnog, a ostatak dopunjava ista funkcija. Broj posle koga ne bi ostalo dovoljno većih se ni ne proba.",
    pro: "Kratko i lako se prilagođava drugim pravilima izbora", con: "Po jedan poziv funkcije za svaki dodat broj",
    why: [["Prednost", "Isti kostur rešava celu porodicu zadataka: menja se samo granica petlje."], ["Mana", "Do dna se stigne tek posle k poziva, i svaki nešto košta."]],
    frames({ n, k }) {
      const f = [], found = [], chosen = [], levels = [], first = tick(), K = choose(n, k), short = K > 12;
      let calls = 0;
      const snap = (o) => f.push({ chosen: [...chosen], found: [...found], levels: levels.map((l) => ({ ...l })), ...o });
      const extend = (from) => {
        calls++;
        const need = k - chosen.length;
        if (!need) {
          found.push([...chosen]);
          snap({ hit: true, hot: found.length - 1, hl: ["found.push(chosen.clone())"], say: first("hit") ? `Izabrano ${plural(k, "je", "su", "je")} ${numbersN(k)}, pa je ${code(list(chosen))} gotova. U rezultat ide <b>kopija</b>, jer se isti spisak odmah zatim menja.` : `Gotova kombinacija: ${code(list(chosen))}.` });
          return;
        }
        const top = n - need + 1;
        levels.push({ from, top, at: from });
        if (first("open" + chosen.length) && (chosen.length < 2 || !short)) snap({ hl: ["let need = k - chosen.len() as i32;", "for x in from..=n - need + 1"], say: chosen.length ? `Za ${chosen.length + 1}. mesto dolaze brojevi od ${from} do ${top}. Manji od ${from} ne dolaze u obzir, jer brojevi moraju da rastu.` : `Za prvo mesto dolaze brojevi od 1 do ${top}. ${top < n ? `Precrtani ne dolaze u obzir: posle njih ne bi ostalo još ${numbersN(need - 1)}, koliko je potrebno. To je odsecanje, i ceo posao radi gornja granica petlje.` : "Pošto se bira samo jedan broj, nijedan nije suvišan."}` });
        for (let x = from; x <= top; x++) {
          levels.at(-1).at = x; chosen.push(x);
          if (need > 1 && (chosen.length === 1 || !short)) snap({ hl: ["chosen.push(x)", "extend(x + 1, n, k, chosen, found)"], say: first("push") ? `Uzima se ${x}. Sledeći poziv bira samo od brojeva većih od ${x}, pa isti izbor ne može da se pojavi u drugom redosledu.` : `Uzima se ${x}, i nedostaje još ${numbersN(need - 1)}.` });
          extend(x + 1); chosen.pop();
        }
        levels.pop();
      };
      extend(1);
      snap({ hot: true, answer: found, hl: ["extend(1, n, k, &mut chosen, &mut found)"], say: `Gotovo: ${combosN(found.length)} u ${calls} ${plural(calls, "pozivu", "poziva", "poziva")}. Nijedan poziv nije bio uzaludan: svaki je doveo bar do jedne kombinacije.` });
      return f;
    },
    draw: (f, { n, k }) => [label("c", X0, 24, `izabrano: ${f.chosen.length ? list(f.chosen) : "ništa"}`),
      ...range(1, n).map((x) => mark.text("h" + x, 120 + (x - 1) * STEP + 25, 52, x, { anchor: "middle", cls: "label", size: 14 })),
      ...range(0, k - 1).flatMap((d) => {
        const l = f.levels[d], y = 62 + d * 40;
        return [label("l" + d, X0, y + 22, `${d + 1}. mesto`), ...range(1, n).map((x) => {
          const out = !l || x < l.from, cut = l && x > l.top;
          return mark.cell(`v${d}_${x}`, 120 + (x - 1) * STEP, y, 50, 32, out ? "" : cut ? "×" : x, { size: 17, state: out || cut ? "ghost" : x < l.at ? "seen" : x === l.at && f.chosen.length > d ? (f.hit ? "found" : "active") : "idle" });
        })];
      }), ...foundList(f.found, choose(n, k), f.hot)],
    article: [
      ["Ideja", `
        <p>Kombinacija se piše rastuće, i gradi se mesto po mesto. Na prvo mesto se stavi 1, pa se nađu sve dopune. Onda se 1 skine, stavi se 2, i tako redom. Ovo je osnovni oblik <a href="../../concepts/vracanje-unazad.html">vraćanja unazad</a>: dodaj, pozovi, skini.</p>`],
      ["Zašto nema ponavljanja", `
        <p>Sledeći poziv dobija <code>x + 1</code> kao najmanji dozvoljen broj. Svaka kombinacija zato nastaje samo u rastućem redosledu, a takav ima tačno jedan. Nikakav skup za proveru duplikata nije potreban.</p>`],
      ["Odsecanje u granici petlje", `
        <p>Neka nedostaje još <code>need</code> brojeva, računajući i onaj koji se sada bira. Posle izabranog <code>x</code> treba još <code>need − 1</code> većih, a većih od x ima <code>n − x</code>. Zato mora da važi <code>n − x ≥ need − 1</code>, to jest <code>x ≤ n − need + 1</code>.</p>
        <p>Bez te granice rezultat bi bio isti, ali bi se ulazilo u pozive koji ne mogu da uspeju. Za n = 20 i k = 18 bilo bi ih preko milion, skoro koliko i svih podskupova, a kombinacija je samo 190. Ovo je najčistiji primer <a href="../../concepts/odsecanje.html">odsecanja</a>: ne proverava se da li je grana propala, nego se u nju ne ulazi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · K).</b> Zahvaljujući odsecanju svaki poziv vodi bar do jedne kombinacije, a do svake vodi k poziva. Zajednički počeci se broje samo jednom, pa je poziva obično manje od k · K. Kopiranje kombinacije je takođe k koraka.</p>
        <p><b>Memorija, O(k)</b>: spisak u izradi i isto toliko otvorenih poziva, najviše 20.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Unutrašnja funkcija ne vidi promenljive spoljašnje, pa se <code>n</code> i <code>k</code> prosleđuju. Zatvorenje (<code>|x| ...</code>) bi ih videlo, ali ono ne može da pozove samo sebe.</li>
        <li><code>from..=n - need + 1</code>: ako je gornja granica manja od donje, petlja nema nijedan korak. Ovde se to ne dešava, jer odsecanje uvek ostavi dovoljno brojeva.</li>
        <li><code>clone()</code> zauzima memoriju tačno za k brojeva, a ne za ceo kapacitet koji <code>chosen</code> ima.</li></ul>`],
      ["Šta se lako menja", `
        <p>Sa granicom <code>extend(x, ...)</code> umesto <code>x + 1</code> isti broj sme da se uzme više puta. Sa uslovom o zbiru nastaje <a href="../leetcode_0040_combination_sum_2/index.html#vracanje">Combination Sum II</a>. Zbog te prilagodljivosti vredi znati baš ovaj oblik, i kad nije najbrži.</p>`],
    ],
  };

  // ---------- 3. Gosper ----------
  const gosper = {
    id: "gosper", tab: "3. Gosperov postupak", name: "Gosperov postupak", file: "gosper", title: "Sa maske pravo na sledeću sa k jedinica", height: HEIGHT, fromLeft: true,
    time: "O(k · K)", space: "O(1)",
    lead: "Maske se i dalje nabrajaju od manje ka većoj, ali se one sa pogrešnim brojem jedinica preskaču. Sledeća se dobija iz prethodne sa nekoliko operacija nad bitovima.",
    pro: "Bez rekurzije i bez pomoćnog niza, skup je jedan broj", con: "Korak je teško smisliti, a n je ograničeno širinom broja",
    why: [["Prednost", "Kad je već skup zapisan kao maska, ovo je najkraći put do sledećeg iste veličine."], ["Mana", "Bez objašnjenja se iz koda ne vidi zašto radi."]],
    frames({ n, k }) {
      const f = [], found = [], first = tick(), K = choose(n, k), detail = K <= 10 ? K : 6;
      let mask = 2 ** k - 1;
      const snap = (o) => f.push({ found: [...found], rows: [["mask", mask]], ...o });
      snap({ hl: ["let mut mask = (1_u32 << k) - 1;"], say: `Najmanja maska sa ${k} ${plural(k, "jedinicom", "jedinice", "jedinica")} ima sve na desnom kraju. To je ${mask}, a bit krajnje desno predstavlja broj 1.` });
      while (mask < 2 ** n) {
        const combo = pick(mask, n); found.push(combo);
        snap({ hit: true, hot: found.length - 1, hl: ["combo.push(rest.trailing_zeros() as i32 + 1);", "found.push(combo);"], say: first("hit") ? `Jedinice se čitaju zdesna nalevo: ${code(list(combo))}. Na svaku se skače pravo, pa nule ne koštaju ništa.` : `Maska ${mask} je ${code(list(combo))}.` });
        const shift = Math.log2(mask & -mask), moved = mask + 2 ** shift, next = moved | ((mask ^ moved) >> (shift + 2));
        if (found.length < detail || K - found.length < 1) {
          snap({ rows: [["mask", mask], ["moved", moved]], shift, hl: ["let moved = mask + (1 << shift);"], say: first("moved") ? `Najnižoj jedinici se doda još jedna. Prenos ugasi celu najnižu grupu jedinica i upali prvu nulu iznad nje. Tako je jedna jedinica otišla za mesto uvis, a ${ones(mask) - ones(moved) ? `${ones(mask) - ones(moved)} ${plural(ones(mask) - ones(moved), "je nestala", "su nestale", "je nestalo")}` : "nijedna nije nestala"}.` : moved >= 2 ** n ? `Prenos je izašao iza broja ${n}. Veće maske sa ${k} ${plural(k, "jedinicom", "jedinice", "jedinica")} nema.` : `Sabiranje pomera jednu jedinicu uvis${ones(mask) - ones(moved) ? `, a ${ones(mask) - ones(moved)} ${plural(ones(mask) - ones(moved), "nestaje", "nestaju", "nestaje")}` : ""}.` });
          if (moved < 2 ** n) {
            const back = ones(mask) - ones(moved);
            snap({ rows: [["mask", mask], ["moved", moved], ["promena", mask ^ moved], ["sledeća", next]], shift, back, hl: ["mask = moved | (mask ^ moved) >> (shift + 2);"], say: first("next") ? `<code>mask ^ moved</code> su bitovi koji su se promenili: cela grupa i jedna nula iznad nje. Njih ima za dva više nego jedinica koje treba vratiti. Pomeranje udesno ih spusti na kraj i usput skine ta dva viška, pa ${back ? `${plural(back, "ostane", "ostanu", "ostane")} ${back}` : "ne ostane nijedna"}. Sledeća maska je ${next}.` : `${back ? `${plural(back, "Vraća se", "Vraćaju se", "Vraća se")} ${back} na desni kraj` : "Nema šta da se vrati na desni kraj"}: sledeća maska je ${next}.` });
          }
        } else if (found.length === detail) f.at(-1).say += " Nadalje je ceo korak skupljen u jedan kadar.";
        mask = next;
      }
      const last = f.at(-1).rows[0][1];
      snap({ rows: [["mask", last]], hot: true, answer: found, hl: ["while mask < 1 << n"], say: `Sledeća maska bi bila veća od ${2 ** n - 1}, dakle tražila bi broj veći od ${n}. Petlja staje, a nađene su sve: ${combosN(K)}. Nijedna pogrešna maska nije ni napravljena.` });
      return f;
    },
    draw(f, { n, k }) {
      const width = n + 1;
      return [...bitHead(n, width), ...f.rows.flatMap(([name, v], r) => bitRow("r" + r, name, v, width, 72 + r * 46, (i) => {
        if (!((v >> i) & 1)) return i === n ? "ghost" : "idle";
        return r === 0 ? (f.hit ? "found" : "seen") : r === 1 ? (i >= n ? "compare" : "active") : r === 2 ? "compare" : "found";
      })), ...foundList(f.found, choose(n, k), f.hot)];
    },
    article: [
      ["Ideja", `
        <p>Prvo rešenje pregleda sve maske, a treba mu svaka šesta ili još ređa. Bolje je pitati: koja je <b>najmanja maska veća od ove, sa isto toliko jedinica</b>? Odgovor je <a href="../../concepts/gosperov-postupak.html">Gosperov postupak</a>, i ne zahteva petlju.</p>
        <p>Prevedeno na brojeve: najnižu grupu uzastopnih jedinica treba rastaviti. Njena gornja jedinica ide za jedno mesto uvis, a sve ostale iz grupe na sam desni kraj.</p>`],
      ["Korak, deo po deo", `
        <p>Neka je maska <code>0 1 0 1 1 1 0 0</code>. Najniža grupa su tri jedinice, a desno od nje su dve nule, pa je <code>shift = 2</code>.</p>
        <pre>mask                 0 1 0 1 1 1 0 0
moved = mask + 100   0 1 1 0 0 0 0 0   prenos je prošao kroz grupu
mask ^ moved         0 0 1 1 1 1 0 0   grupa i nula iznad nje
>> (2 + 2)           0 0 0 0 0 0 1 1   dve jedinice na desnom kraju
moved | to           0 1 1 0 0 0 1 1   sledeća maska</pre>
        <p>Pomeranje za <code>shift</code> uklanja nule desno od grupe, a još za 2 skida dve jedinice viška: onu koja je otišla uvis, i onu koja je u razlici nastala od bivše nule.</p>`],
      ["Zašto je to baš sledeća", `
        <p>Veći broj mora negde da dobije jedinicu tamo gde je bila nula, a da sve levo od toga ostane isto. Što je to mesto niže, broj je manji. Ali desno od tog mesta mora da postoji jedinica koja se „troši“, inače bi ih bilo više. Najniža takva nula je tačno ona iznad najniže grupe.</p>
        <p>Preostale jedinice iz grupe treba rasporediti tako da broj bude što manji, a to je desni kraj. Ništa između dve maske nije preskočeno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · K).</b> Korak je pet operacija, bez obzira na n i k. Prepis kombinacije je k koraka, jer se sa jedinice na jedinicu skače pravo.</p>
        <p><b>Memorija, O(1)</b> bez rezultata: samo jedan broj.</p>`],
      ["Drugačiji redosled", `
        <p>Maske rastu kao brojevi, pa najviše odlučuje <b>najveći</b> izabrani broj. Za n = 4 i k = 2 redosled je 12, 13, 23, 14, 24, 34, a vraćanje unazad daje 12, 13, 14, 23, 24, 34. Zadatak redosled ne propisuje, pa su oba ispravna.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>trailing_zeros</code> na nuli vraća 32, pa bi <code>1 << shift</code> prekinuo program. Maska ovde nikad nije nula, jer je k bar 1.</li>
        <li>Kad je najniži deo maske do samog broja n, <code>moved</code> pređe <code>1 << n</code>. To je i uslov za kraj. Tip mora da ima bar jedan bit viška; za n = 20 je u <code>u32</code> ima dvanaest.</li>
        <li>U originalnom zapisu umesto pomeranja stoji deljenje najnižom jedinicom. Rezultat je isti, a pomeranje je jeftinije.</li>
        <li><code>|</code> se računa posle <code>>></code>, pa zagrada oko pomeranja nije potrebna.</li></ul>`],
    ],
  };

  // ---------- 4. sledeća kombinacija ----------
  const next = {
    id: "sledeca", tab: "4. Sledeća kombinacija", name: "Sledeća kombinacija", file: "next_combination", best: true, technique: ["In-place modification"], title: "Najdesniji broj koji još može da poraste", height: HEIGHT, fromLeft: true,
    time: "O(k · K)", space: "O(k)",
    lead: "Jedan niz od k brojeva prelazi iz kombinacije u kombinaciju, kao brojač kilometara. Poveća se najdesniji broj koji još nije na svojoj granici, a svi desno od njega dobiju najmanje dozvoljene vrednosti.",
    pro: "Bez rekurzije, najčešće se menja samo poslednji broj, a kopija je gotov niz", con: "Za vrlo kratke kombinacije Gosperov postupak je malo brži",
    why: [["Zašto je izabrano", "Radi samo posao koji se vidi u rezultatu, i najbrže je tamo gde je rezultat najveći."], ["Zamka", "Granica nije n za svako mesto, nego samo za poslednje."]],
    frames({ n, k }) {
      const f = [], found = [], first = tick(), K = choose(n, k), combo = range(1, k), high = range(0, k - 1).map((i) => n - (k - 1 - i)), short = K > 12;
      const snap = (o) => f.push({ combo: [...combo], found: [...found], changed: [], ...o });
      snap({ hl: ["let mut combo: Vec<i32> = (1..=k).collect();"], say: `Prva je najmanja kombinacija, ${code(list(combo))}. Ispod svakog broja piše najviše dokle sme da poraste. ${k > 1 ? `Poslednji sme do ${n}, a svaki levo od njega za jedan manje, jer desno mora da ostane mesta za veće.` : `Broj je samo jedan, pa sme do ${n}.`}` });
      for (;;) {
        found.push([...combo]);
        const changed = f.at(-1).changed;
        if (short && found.length > 1) f.pop();
        snap({ hit: true, changed, hot: found.length - 1, hl: short && found.length > 1 ? ["combo[i] += 1;", "found.push(combo.clone());"] : ["found.push(combo.clone());"], say: `${first("hit") ? `${code(list(combo))} ide u rezultat. Kopira se ceo niz odjednom.` : `${code(list(combo))} ide u rezultat.`}` });
        let i = k - 1;
        while (i >= 0 && combo[i] === high[i]) i--;
        if (i < 0) break;
        if (i < k - 1 && (first("stuck") || !short)) snap({ at: i, stuck: true, hl: ["(0..k).rposition(|i| combo[i] < highest(i))"], say: `${k - 1 - i === 1 ? `Poslednji broj je na svojoj granici, ${high[k - 1]}, i ne može dalje.` : `Poslednja ${k - 1 - i} broja su na svojim granicama.`.replace(/Poslednja ([5-9]) broja su/, "Poslednjih $1 brojeva je")} Traži se prvo mesto zdesna koje još može da poraste, a to je ${combo[i]}.` });
        combo[i]++;
        for (let j = i + 1; j < k; j++) combo[j] = combo[j - 1] + 1;
        snap({ at: i, changed: range(i, k - 1), hl: i < k - 1 ? ["combo[i] += 1;", "combo[j] = combo[j - 1] + 1;"] : ["combo[i] += 1;"], say: i === k - 1 ? (first("last") ? `Poslednji broj još može da poraste, pa se menja samo on: sada je ${combo[i]}. To je najčešći slučaj.` : `Raste samo poslednji broj, na ${combo[i]}.`) : first("reset") ? `Taj broj postaje ${combo[i]}, a desno od njega idu uzastopni brojevi: ${combo.slice(i + 1).join(", ")}. To je najmanji mogući nastavak, pa se nijedna kombinacija ne preskače.` : `${combo[i]}, pa uzastopni do kraja: ${code(list(combo))}.` });
      }
      snap({ done: true, hot: true, answer: found, hl: ["return found;"], say: `Svi brojevi su na svojim granicama, pa je ${code(list(combo))} bila poslednja. ${plural(K, "Nađena je", "Nađene su", "Nađeno je")} ${combosN(K)}, sve kao u rečniku.` });
      return f;
    },
    draw: (f, { n, k }) => [label("c", X0, 54, "kombinacija"),
      ...f.combo.map((x, i) => mark.cell("b" + i, X0 + i * 68, 66, 58, 54, x, { size: 24, sub: `do ${n - (k - 1 - i)}`, state: f.stuck ? (i === f.at ? "active" : i > f.at ? "compare" : "idle") : f.hit ? "found" : f.changed.includes(i) ? "active" : f.done ? "compare" : "idle" })),
      label("r", X0, 182, `brojevi od 1 do ${n}`), ...row(n, 194, (x) => (f.combo.includes(x) ? (f.hit ? "found" : "active") : "idle")),
      ...foundList(f.found, choose(n, k), f.hot)],
    article: [
      ["Ideja", `
        <p>Kombinacije mogu da se poređaju kao reči u rečniku: prvo odlučuje prvi broj, pa drugi. To je <a href="../../concepts/leksikografski-poredak.html">leksikografski poredak</a>. Ako za svaku umemo da nađemo prvu sledeću, dovoljni su jedan niz i jedna petlja.</p>
        <p>Isto se radi sa permutacijama u zadatku <a href="../leetcode_0031_next_permutation/index.html">Next Permutation</a>, samo je pravilo ovde jednostavnije: brojevi uvek rastu, pa nema traženja zamene.</p>`],
      ["Granica za svako mesto", `
        <p>Na poslednjem mestu sme da stoji bilo šta do n. Na pretposlednjem sme samo do n − 1, jer posle njega mora da dođe veći broj. Uopšteno, desno od mesta <code>i</code> ima još <code>k − 1 − i</code> mesta, pa je granica <code>n − (k − 1 − i)</code>.</p>
        <p>To je ista nejednakost kao kod odsecanja u vraćanju unazad, samo zapisana po mestu, a ne po broju koji nedostaje.</p>`],
      ["Zašto se nijedna ne preskoči", `
        <p>Neka je i najdesnije mesto koje nije na granici. Sve desno od njega je najveće moguće, pa sa istim početkom veće kombinacije nema. Prvi broj koji mora da se promeni je dakle baš na mestu i, i to za najmanje, to jest za jedan. Desno od njega se onda stavlja najmanje što sme, a to su uzastopni brojevi.</p>
        <p>Novi ostatak sigurno staje: mesto i nije bilo na granici, pa ni posle povećanja nije preko nje, a uzastopni brojevi desno od njega stižu najviše do svojih granica.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · K).</b> Kopiranje kombinacije je k brojeva. Traženje mesta i popravka su najviše toliko, a obično mnogo manje: za n = 20 i k = 10 se u pola koraka menja samo poslednji broj.</p>
        <p><b>Memorija, O(k)</b>: jedan niz u izradi. Nema poziva koji bi se slagali jedan na drugi.</p>`],
      ["Zašto je brzo", `
        <p>Kombinacija u izradi je već običan niz, u istom obliku u kom ide u rezultat. <code>clone()</code> zato kopira blok memorije odjednom. Gosperov postupak ima jeftiniji korak, ali svaku kombinaciju mora da raspakuje iz bitova, broj po broj.</p>
        <p>Kad je k malo, raspakivanje je sitnica, pa je tu Gosper ispred. Što je kombinacija duža, to kopiranje bloka više vredi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/rposition.html"><code>rposition</code></a> traži od kraja, a vraća mesto brojano od početka. Radi i na običnom opsegu <code>0..k</code>, ne samo na nizu.</li>
        <li><a href="../../concepts/let-else.html"><code>let else</code></a> spaja dve stvari: vadi mesto iz <code>Option</code>, a kad ga nema, vraća rezultat i završava funkciju.</li>
        <li>Zatvorenje <code>highest</code> koristi <code>k</code> tipa <code>usize</code>, pa se ni <code>k − 1 − i</code> ne može spustiti ispod nule: i je uvek najviše k − 1.</li>
        <li><code>combo[j] = combo[j - 1] + 1</code> čita i piše isti niz. Sa iteratorom to ne bi prošlo, jer bi niz bio pozajmljen; sa indeksima je dozvoljeno.</li></ul>`],
    ],
  };

  LC.start({
    number: 77, title: "Combinations", difficulty: "Srednje", url: "https://leetcode.com/problems/combinations/",
    meta: {
      date: "2026-12-13",
      card: "sve-kombinacije",
      summary: "Sve kombinacije od k brojeva izabranih između 1 i n",
      topics: ["Binomial coefficients", "Combinations", "Lexicographic order", "Bit manipulation", "Recursion"],
      techniques: ["Bitmask", "Gosper's hack", "Brute force", "In-place modification", "Pruning", "Recursion", "Backtracking"],
      structures: ["Vec"],
      rust: ["clone", "extend", "fold", "let else", "Bit shifts", "push and pop", "rposition", "trailing_zeros and count_ones", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 4 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Tri od pet", values: { n: "5", k: "3" } },
        { label: "LeetCode 1: dva od četiri", values: { n: "4", k: "2" } },
        { label: "LeetCode 2: jedan od jednog", values: { n: "1", k: "1" } },
        { label: "Skoro svi: pet od šest", values: { n: "6", k: "5" } },
        { label: "Po jedan", values: { n: "6", k: "1" } },
        { label: "Najviše kombinacija za prikaz", values: { n: "6", k: "3" } },
      ],
      parse(v) {
        const read = (t, name) => { if (!/^\d+$/.test(t.trim())) throw new Error(`${name}: treba prirodan broj.`); return +t; };
        const n = read(v.n, "n"), k = read(v.k, "k");
        if (n < 1 || n > 6) throw new Error("n: za prikaz treba od 1 do 6 (zadatak dozvoljava do 20).");
        if (k < 1 || k > n) throw new Error("k: treba od 1 do n.");
        return { n, k };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * 6); return { n, k: 1 + Math.floor(rnd() * n) }; },
      /** Nezavisno od scena: sve su ispravne i različite, a ima ih koliko kaže Paskalov trougao. */
      valid({ n, k }, ans) {
        let line = [1];
        for (let i = 0; i < n; i++) line = [1, ...line.slice(1).map((x, j) => x + line[j]), 1];
        const good = (c) => c.length === k && c.every((x, i) => x >= 1 && x <= n && (!i || x > c[i - 1]));
        return ans.length === line[k] && new Set(ans.map(String)).size === ans.length && ans.every(good);
      },
    },
    scenes: [task, masks, back, gosper, next],
    compare: {
      nLabel: "gornja granica opsega",
      race: [10, 16, 20],
      layouts: [["half", "k = n / 2"], ["two", "k = 2"], ["all_but_two", "k = n − 2"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u zasebnom procesu. Ulaz su samo dva broja, pa se za dato n i k ponavlja isti poziv. Pravljenje rezultata se meri, a njegovo oslobađanje ne.",
      verdictTitle: "Izabrano: sledeća kombinacija",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const time = (v) => (v < 1e3 ? `${round(v)} ns` : v < 1e6 ? `${round(v / 1e3)} µs` : `${round(v / 1e6)} ms`);
        const h = at("half", 20), t = at("two", 20), a = at("all_but_two", 20), pct = (x, y) => Math.round((x / y - 1) * 100);
        const names = { half: "k = n / 2", two: "k = 2", all_but_two: "k = n − 2" };
        const lost = Object.entries(bench).map(([l, rows]) => [l, rows.filter((x) => x.next_combination > x.gosper * 1.03)]).filter(([, r]) => r.length)
          .map(([l, r]) => { const w = r.reduce((p, q) => (q.next_combination / q.gosper > p.next_combination / p.gosper ? q : p)); return `${names[l]}: najviše ${pct(w.next_combination, w.gosper)} %, za n = ${w.n} (${time(w.next_combination)} prema ${time(w.gosper)})`; });
        return `<p>Tri od četiri rešenja imaju najbolju moguću složenost, O(k · K), pa odlučuje merenje. Tamo gde je posla najviše, za n = 20 i k = 10, sledeća kombinacija traži ${time(h.next_combination)}, Gosperov postupak ${time(h.gosper)}, a vraćanje unazad ${time(h.backtracking)}. Uz to je i lakše objasniti nego Gosperov korak.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> radi isti posao, ali sa pozivom funkcije za svaki dodat broj. Za n = 20 je sporije ${pct(h.backtracking, h.next_combination)} % kad je k = 10, a ${pct(a.backtracking, a.next_combination)} % kad je k = 18.</li>
        <li><b>Zašto ne Gosperov postupak:</b> svaku kombinaciju vadi iz bitova, broj po broj. Za k = 18 je sporiji ${pct(a.gosper, a.next_combination)} %.</li>
        <li><b>Gde izabrano gubi od njega:</b> ${lost.length ? `kod kratkih kombinacija i malog n. ${lost.join("; ")}.` : "u ovom merenju nigde."}</li>
        <li><b>Zašto ne sve maske:</b> vreme im skoro ne zavisi od k. Za n = 20 i k = 2 traže ${time(t.all_masks)}, a izabrano ${time(t.next_combination)}.</li></ul>`;
      },
      article: [
        ["Šta znači uzaludan posao", `
          <p>Kad se traže svi rezultati, najbolje rešenje je ono koje ne radi ništa osim njih. Po tome se četiri pristupa i razlikuju:</p>
          <table><thead><tr><th>Rešenje</th><th>Pregledano za n = 20, k = 2</th><th>Upotrebljeno</th></tr></thead><tbody>
          <tr><td>Sve maske</td><td>1.048.576 maski</td><td>190</td></tr>
          <tr><td>Vraćanje unazad</td><td>210 poziva</td><td>svi; 190 ih je na dnu</td></tr>
          <tr><td>Gosperov postupak</td><td>190 maski</td><td>190</td></tr>
          <tr><td>Sledeća kombinacija</td><td>190 nizova</td><td>190</td></tr></tbody></table>`],
        ["Odakle onda razlika", `
          <p>Poslednja tri rade isti broj koraka, i svako za svaku kombinaciju jednom zauzme memoriju. To zauzimanje je veliki deo ukupnog vremena i nijedno ga ne može izbeći, jer zadatak traži poseban <code>Vec</code> za svaku. Zato su razlike među njima desetine procenata, a ne više puta.</p>
          <p>Ostatak odlučuje kako se kombinacija prepisuje: blok memorije odjednom, broj po broj iz bitova, ili posle niza poziva.</p>`],
        ["Kako čitati grafikon", `
          <p>Za k = n / 2 sve četiri linije rastu eksponencijalno, jer toliko raste i sam rezultat. Sve maske su tu najmanje u zaostatku: skoro petina podskupova je prave veličine.</p>
          <p>Za k = 2 i k = n − 2 kombinacija je malo, i broj im raste samo kao kvadrat. Linija svih maski tada beži naviše, a ostale ostaju položene. Ta dva rasporeda imaju isti broj kombinacija, pa razlika između njih pokazuje samo cenu njihove dužine.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Trebaju sve kombinacije, bez dodatnih pravila:</b> sledeća kombinacija.</li>
          <li><b>Postoje pravila koja rano odbacuju izbor:</b> vraćanje unazad. Jedino ono ume da preskoči celu granu.</li>
          <li><b>Skup je ionako maska,</b> na primer u dinamičkom programiranju po podskupovima: Gosperov postupak, i to bez raspakivanja.</li>
          <li><b>Kombinacije se obrađuju jedna po jedna i ne čuvaju:</b> sledeća kombinacija, jer joj je stanje samo jedan niz.</li>
          <li><b>Treba samo njihov broj:</b> formula iz <a href="../leetcode_0062_unique_paths/index.html#formula">Unique Paths</a>, bez nabrajanja.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Vraćanje unazad bez odsecanja.</b> Isti kod sa granicom n umesto n − need + 1. Tačno je, ali za veliko k obilazi skoro sve podskupove.</li>
          <li><b>Uzmi ili preskoči.</b> Za svaki broj po dva poziva. To je vraćanje unazad u drugom zapisu, sa više poziva za isti rezultat.</li>
          <li><b>Po Paskalovom pravilu.</b> Kombinacije od k među n su one bez broja n, i one od k − 1 kojima je n dodat. Lepo objašnjava zašto važi formula, ali pravi i čuva i sve kraće spiskove.</li>
          <li><b>Širenje u krugovima.</b> Od svih kombinacija dužine 1 prave se sve dužine 2, i tako redom. Isto drži međurezultate koji se na kraju bace.</li>
          <li><b>Gotova biblioteka.</b> Paket <code>itertools</code> ima <code>combinations</code>, i u stvarnom programu je to prvi izbor. LeetCode ga ne nudi uvek, a zadatak upravo traži da se to napiše.</li></ul>`],
      ],
    },
  });
})();
