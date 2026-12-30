// Max Consecutive Ones II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t, at) => `<a href="../../concepts/${page}.html${at ? `#${at}` : ""}">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ones = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const S = 42, GAP = 6, PITCH = S + GAP, Y = 86, MAX = 14;
  const left = (i, n) => (W - (n * PITCH - GAP)) / 2 + i * PITCH;

  // ---------- račun ----------
  /** Dokle ide deo od mesta i sa najviše `flips` nula: prvo mesto iza njega. */
  const reach = (a, i, flips) => { let k = i, z = 0; while (k < a.length && z + 1 - a[k] <= flips) { z += 1 - a[k]; k++; } return k; };
  const LONGEST = (a, flips) => a.reduce((b, _, i) => { const len = reach(a, i, flips) - i; return len > b[1] ? [i, len] : b; }, [0, 0]);
  const zeroIn = (a, l, r) => { for (let i = l; i <= r; i++) if (!a[i]) return i; return -1; };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 28, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 28, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Niz, a deo [l, r] kao okvir. `flip` je nula koja se računa kao okrenuta. */
  function row(a, { l, r, flip = -1, bad = -1, answer, over, dimLeft = true } = {}) {
    const n = a.length, m = [];
    if (l != null && r >= l) m.push(mark.cell("frame", left(l, n) - 3, Y - 3, (r - l + 1) * PITCH - GAP + 6, S + 6, "", { state: answer ? "found" : over ? "compare" : "active" }));
    a.forEach((x, i) => {
      const inside = l != null && i >= l && i <= r;
      m.push(mark.cell("c" + i, left(i, n), Y, S, S, x, { sub: i, size: 20, state: i === bad ? "compare" : i === flip ? "ghost" : inside ? (answer ? "found" : "seen") : answer || (dimLeft && l != null && i < l) ? "dim" : "idle" }));
    });
    return m;
  }
  const answerRow = (a) => { const [l, len] = LONGEST(a, 1); return row(a, { l, r: l + len - 1, flip: zeroIn(a, l, l + len - 1), answer: true }); };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najviše jedinica zaredom, uz jednu okrenutu nulu", height: 220,
    lead: "Niz ima samo nule i jedinice, a <b>najviše jedna</b> nula sme da se pretvori u jedinicu. Vrati koliko najviše jedinica tada može da stoji zaredom.",
    frames({ a }) {
      const n = a.length, [l0, len0] = LONGEST(a, 0), [l, len] = LONGEST(a, 1), flip = zeroIn(a, l, l + len - 1), zeros = a.filter((x) => !x).length, f = [];
      f.push({ title: "ceo niz", note: `nula: ${zeros}`, say: zeros > 1 ? `Nula ima ${zeros}, a sme da se okrene samo jedna. Pitanje je koja.` : zeros ? "Nula je samo jedna, pa se okreće ona." : "Nema nijedne nule, pa nema ni šta da se okrene." });
      if (len0 && zeros) {
        f.push({ l: l0, r: l0 + len0 - 1, title: "bez okretanja", note: `${len0}`, say: `Bez okretanja je najduži niz ${ones(len0)}. To je odgovor na ${problem("0485", "max_consecutive_ones", "zadatak 485")}.` });
        const near = l0 + len0 < n ? l0 + len0 : l0 - 1;
        let a0 = near, b0 = near; while (a0 > 0 && a[a0 - 1]) a0--; while (b0 + 1 < n && a[b0 + 1]) b0++;
        f.push({ l: a0, r: b0, flip: near, title: `okrenuta nula na mestu ${near}`, note: `${b0 - a0 + 1}`, say: `Ako se okrene nula odmah uz njega, na mestu ${near}, dobija se ${b0 - a0 + 1}. ${b0 - a0 + 1 < len ? "Najduži niz deluje kao dobar početak, ali nije uvek deo odgovora: iza te nule možda nema šta da se pripoji." : "Nula vredi onoliko koliko jedinica stoji sa <b>obe</b> njene strane."}` });
      }
      f.push({ l, r: l + len - 1, flip, title: flip < 0 ? "bez okretanja" : `okrenuta nula na mestu ${flip}`, note: `najviše jedna nula u delu`, say: flip < 0 ? `Ceo niz je već od jedinica: ${len}.` : `Najviše se dobija kad se okrene nula na mestu ${flip}: ${flip - l} levo, ona sama, i ${l + len - 1 - flip} desno, ukupno ${len}. Zadatak je isto što i: <b>najduži deo u kom je najviše jedna nula</b>.` });
      f.push({ answer: [len], title: "odgovor", note: `${len}`, say: `Odgovor je <b>${len}</b>. Vraća se samo dužina, a niz se ne menja.` });
      return f;
    },
    draw: (f, { a }) => [...head(`n = ${a.length}`, f.title), ...(f.answer ? answerRow(a) : row(a, { ...f, dimLeft: false })), note(204, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>[1, 0, 1, 1, 0]     ->  4    (okreće se prva nula)
[1, 0, 1, 1, 0, 1]  ->  4    (svejedno koja)</pre>
        <p>Kako to izgleda u programu: najduži period rada servisa u kom se jedan ispad oprašta, ili najduži niz dana vežbanja uz jedan dozvoljen propušten dan.</p>`],
      ["Od okretanja do brojanja nula", `
        <p>Ništa ne mora da se okreće. Deo niza posle najviše jednog okretanja može da bude ceo od jedinica ako i samo ako u njemu ima <b>najviše jedna nula</b>. Zadatak je zato: najduži takav deo. Sve tri scene traže baš to.</p>`],
      ["Šta je drugačije nego u zadatku 485", `
        <p>U ${problem("0485", "max_consecutive_ones", "zadatku 485")} nula briše sve pre sebe, pa su komadi između nula nezavisni. Ovde nula <b>spaja</b> dva komada, i svaki komad učestvuje u dva spajanja: sa levim i sa desnim susedom. Zato jedan brojač više nije dovoljan, i pitanje postaje šta tačno treba pamtiti.</p>`],
      ["Dodatno pitanje: brojevi stižu kao tok", `
        <p>Uz zadatak ide i pitanje šta raditi kad brojevi stižu jedan po jedan, a ne mogu svi da se upamte. Klizni prozor tada otpada, jer mu levi kraj ponovo čita stare brojeve. Treće rešenje čuva samo dva broja i rekord.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 100.000 brojeva, i svaki je 0 ili 1.</li></ul><p>Zadatak je na LeetCode-u uz pretplatu. Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Sve jedinice.</b> Nema nule koja bi se okrenula, pa je odgovor n, a ne n + 1.</li>
        <li><b>Sve nule.</b> Odgovor je 1, jer se jedna okrene.</li>
        <li><b>Najduži niz jedinica ne mora da bude u odgovoru.</b> Dva kraća, razdvojena jednom nulom, zajedno mogu da budu duža.</li>
        <li><b>Dve nule zaredom</b> ne mogu da se premoste, pa okretanje jedne od njih produžava samo jednu stranu.</li></ul>`],
    ],
  };

  // ---------- 1. od svakog mesta ----------
  const brute = {
    id: "svako_mesto", tab: "1. Od svakog mesta", name: "Od svakog mesta", file: "brute_force", technique: ["Brute force"], title: "Idi do druge nule", height: 220,
    time: "O(n²)", space: "O(1)",
    lead: "Svako mesto se isprobava kao početak. Prva nula se oprosti, a na drugoj se staje.",
    pro: "Prati definiciju i lako se proverava", con: "Od svakog početka se iznova čita skoro isti deo",
    why: [["Prednost", "Dobro merilo za testove."], ["Mana", "Kad su nule retke, isti brojevi se čitaju stotinama puta."]],
    frames({ a }) {
      const n = a.length, f = []; let best = 0, count = 0, told = false;
      f.push({ best, count, hl: ["for start in 0..nums.len()"], say: `Početak ide od 0 do ${n - 1}. Za svaki se broje nule, i staje se na drugoj ili na kraju.` });
      a.forEach((_, i) => {
        const end = reach(a, i, 1), len = end - i, better = len > best; best = Math.max(best, len); count += len + (end < n ? 1 : 0);
        f.push({ l: i, r: end - 1, flip: zeroIn(a, i, end - 1), bad: end < n ? end : -1, best, count, hl: end < n ? ["if zeros == 2"] : ["best = best.max(len);"], say: `Od mesta ${i}: dužina ${len}${better ? ", najviše do sada" : ""}. ${end < n ? `Na mestu ${end} je druga nula.` : "Stiglo se do kraja."}${!told && i && a[i - 1] && end < n ? (told = true, " Staje se na istom mestu kao i za prethodni početak, jer je ispušten broj bio jedinica.") : ""}` });
      });
      f.push({ answer: [best], best, count, hl: ["pub fn find_max_consecutive_ones"], say: `Odgovor je <b>${best}</b>, uz ${count} ${plural(count, "čitanje", "čitanja", "čitanja")} za ${n} ${plural(n, "broj", "broja", "brojeva")}.` });
      return f;
    },
    draw: (f, { a }) => [...head(`najviše do sada: ${f.best}`, `čitanja: ${f.count}`), ...(f.answer ? answerRow(a) : row(a, f)), note(204, f.answer ? `odgovor: ${f.best}` : f.l == null ? "još ništa" : `dužina: ${f.r - f.l + 1}`)],
    article: [
      ["Ideja", `<p>Najduži dobar deo negde počinje, pa se probaju svi počeci. Od svakog se ide dokle uslov dozvoljava. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Zašto sme da se stane na drugoj nuli", `<p>Svaki duži deo sa istim početkom sadrži i te dve nule. Nule se produžavanjem samo dodaju, nikad ne nestaju.</p>`],
      ["Šta se ovde baca", `<p>Kad se početak pomeri za jedno mesto, kraj ne može da se vrati ulevo: kraći deo nema više nula nego duži. Ipak se kreće ispočetka. Sledeće rešenje iskoristi upravo to što kraj ide samo napred.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · D)</b>, gde je D dužina najdužeg dobrog dela, u najgorem slučaju O(n²). <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li><code>(1..).zip(&amp;nums[start..])</code> uz svaki broj daje i dužinu dela koji se njime završava: ${concept("zip", "zip")}.</li><li>${code("1 - x")} je 1 za nulu i 0 za jedinicu, pa se nule broje bez pitanja.</li></ul>`],
    ],
  };

  // ---------- 2. klizni prozor ----------
  const windowed = {
    id: "prozor", tab: "2. Klizni prozor", name: "Klizni prozor", file: "window", technique: ["Sliding window", "Counting"], title: "Prozor sa najviše jednom nulom", height: 240,
    time: "O(n)", space: "O(1)",
    lead: "Desni kraj uvek ide za jedan. Kad u prozor uđe druga nula, levi kraj ide napred dok prva ne izađe. Posle svakog koraka je u prozoru najduži dobar deo koji se završava na desnom kraju.",
    pro: "Za „najviše k nula“ menja se samo jedan broj, a u svakom trenutku se zna i gde je deo", con: "Levi kraj čita stare brojeve, pa ceo niz mora da ostane u memoriji",
    why: [["Prednost", "Opšte rešenje: isti kod radi za svaki broj dozvoljenih prekida."], ["Mana", "Koliko koraka pravi levi kraj zavisi od podataka, pa procesor na slučajnom nizu često pogreši."]],
    frames({ a }) {
      const n = a.length, f = []; let l = 0, z = 0, best = 0, told = false;
      f.push({ best, z, hl: ["const FLIPS: i32 = 1;"], say: `Pravilo prozora: najviše jedna nula. Prozor je na početku prazan.` });
      a.forEach((x, r) => {
        z += 1 - x;
        if (z > 1) {
          f.push({ l, r, over: true, bad: r, z, best, hl: ["zeros += 1 - x;"], say: `Na mestu ${r} ulazi nula, druga po redu. Prozor više nije dobar.` });
          const from = l; while (z > 1) { z -= 1 - a[l]; l++; }
          f.push({ l, r, flip: r, z, best, hl: ["zeros -= 1 - nums[left];", "left += 1;"], say: `Levi kraj ide sa ${from} na ${l}. ${l - from > 1 ? "Usput izlaze i jedinice" : "Izlazi samo jedan broj"}, a staje se čim izađe nula na mestu ${l - 1}.${told ? "" : (told = true, " Broj nule koja izlazi mora ponovo da se pročita iz niza, i zato ovo ne radi nad tokom.")} Dužina je ${r + 1 - l}.` });
          return;
        }
        const len = r + 1 - l, better = len > best; best = Math.max(best, len);
        f.push({ l, r, flip: zeroIn(a, l, r), z, best, hl: ["best = best.max(right + 1 - left);"], say: `${x ? "Ulazi jedinica" : "Ulazi nula, prva u prozoru, i dozvoljena je"}. Dužina ${len}${better ? ", nov rekord" : `, a rekord je ${best}`}.` });
      });
      f.push({ answer: [best], best, z, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Levi kraj je ukupno prešao ${l} ${plural(l, "mesto", "mesta", "mesta")}, a desni ${n}.` });
      return f;
    },
    draw: (f, { a }) => [...head(`rekord: ${f.best}`, f.answer ? "gotovo" : `nula u prozoru: ${f.z}`), ...(f.answer ? answerRow(a) : row(a, f)),
      ...(f.answer || f.l == null ? [] : [mark.pointer("L", left(f.l, a.length) + 12, Y - 10, "L", { down: true, state: "active" }), mark.pointer("R", left(f.r, a.length) + S - 12, Y - 10, "R", { down: true, state: f.over ? "compare" : "active" })]),
      note(216, f.answer ? `odgovor: ${f.best}` : f.l == null ? "prozor je prazan" : `dužina prozora: ${f.r + 1 - f.l}`)],
    article: [
      ["Ideja", `<p>Uslov „najviše jedna nula“ ima osobinu koju ${concept("klizni-prozor", "klizni prozor")} traži: svaki deo dobrog dela je i sam dobar. Zato levi kraj nikad ne mora nazad.</p>`],
      ["Zašto je tačno", `<p>Za svaki desni kraj r levi se pomeri tačno onoliko koliko mora. Za jedno mesto manje bi u prozoru bile dve nule. Prozor je zato najduži dobar deo koji se završava na r. Najduži od svih se završava na nekom r, i tada je zabeležen.</p>`],
      ["Od jedne nule do k nula", `<p>U kodu se menja samo ${code("FLIPS")}. Zadatak 1004, Max Consecutive Ones III, traži baš to: najduži deo sa najviše k nula. U zbirci već postoje dva srodna prozora: ${problem("0340", "longest_k_distinct", "340")} dozvoljava najviše k različitih znakova, a ${problem("0424", "longest_repeating_character_replacement", "424")} najviše k izmena kad nije unapred poznato koje slovo ostaje. Ovde je poznato, to je jedinica.</p>`],
      ["Kad treba samo dužina", `<p>Umesto ${code("while")} može ${code("if")}: levi kraj se pomeri najviše za jedan, prozor se nikad ne smanji, i odgovor je njegova dužina na kraju. Dokaz je u zadatku ${problem("0340", "longest_k_distinct", "340", "stalni_prozor")}. Taj oblik je izmeren, i u poređenju je naveden kao prozor koji se ne skuplja.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svaki broj jednom uđe i najviše jednom izađe, pa je ukupno najviše 2n koraka, iako postoji petlja u petlji. <b>Memorija, O(1)</b> pored ulaza, ali ulaz mora da ostane ceo.</p>`],
      ["Detalji u Rustu", `<ul><li><code>const</code> unutar funkcije daje ime broju 1, a prevedeni program je isti: ${concept("const", "const")}.</li><li>${code("right + 1 - left")} računa se sleva, pa međurezultat ne može da bude negativan ni kad je prozor prazan.</li></ul>`],
    ],
  };

  // ---------- 3. dva brojača ----------
  const counters = {
    id: "dva_brojaca", tab: "3. Dva brojača", name: "Dva brojača", file: "two_counters", best: true, technique: ["Counting", "State machine DP"], title: "Šta treba znati o prošlosti", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Pamte se dve dužine, obe do poslednjeg pročitanog broja: <code>clean</code> bez ijednog okretanja i <code>flipped</code> sa najviše jednim. Sami brojevi se ne čuvaju, pa rešenje radi i kad stižu kao tok.",
    pro: "Svaki broj se pogleda jednom i zaboravi, a trajanje ne zavisi od rasporeda", con: "Za najviše k nula treba k + 1 brojača",
    why: [["Zašto je izabrano", "Jedino odgovara i na dodatno pitanje iz zadatka, a u merenju je na dugačkom nizu brže od prozora na svakom rasporedu."], ["Ključ", "Kad stigne nula, jedino što od prošlosti vredi je niz jedinica tik ispred nje."]],
    frames({ a }) {
      const n = a.length, f = []; let clean = 0, flipped = 0, best = 0; const told = {};
      const snap = (o) => f.push({ clean, flipped, best, ...o });
      snap({ at: -1, hl: ["let (mut clean, mut flipped, mut best) = (0, 0, 0);"], say: "Još ništa nije pročitano, i sve je 0. Brojevi iz budućnosti se ne vide, a oni iz prošlosti se neće čuvati." });
      a.forEach((x, i) => {
        const was = clean, old = best;
        if (x) { clean++; flipped++; } else { flipped = clean + 1; clean = 0; }
        best = Math.max(best, flipped);
        const first = !told[x]; told[x] = true;
        snap({ at: i, x, better: best > old, hl: x ? ["clean += 1;", "flipped += 1;"] : ["flipped = clean + 1;", "clean = 0;"], say: (x
          ? `Jedinica produžava oba niza: ${clean} i ${flipped}.${first && clean === flipped ? " Dok nema nule, jednaki su: okretanje nije iskorišćeno." : ""}`
          : `Nula. Ako se okrene baš ona, ispred nje ne sme nijedna druga, pa vredi samo ${was ? `niz od ${was} tik ispred` : "ona sama"}: ${was} + 1 = ${flipped}. Bez okretanja niz počinje ispočetka, od 0.${!first && !told.left ? (told.left = true, " Prethodno okrenuta nula je time napuštena.") : ""}`) + (best > old && !first ? ` Rekord je sada ${best}.` : "") });
      });
      snap({ at: n, answer: [best], hl: ["pub fn find_max_consecutive_ones"], say: `Odgovor je <b>${best}</b>. Sve vreme su u memoriji bila samo tri broja, koliko god ulaz bio dug.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = [...head(`rekord: ${f.best}`, f.answer ? "gotovo" : f.at < 0 ? "početak" : `stigao je broj ${f.x}`)];
      if (f.answer) return [...m, ...answerRow(a), note(230, `odgovor: ${f.best}`)];
      a.forEach((x, i) => m.push(mark.cell("c" + i, left(i, n), Y, S, S, x, { sub: i, size: 20, state: i > f.at ? "ghost" : i === f.at ? (x ? "active" : "compare") : "dim" })));
      const bar = (key, y, name, len, state) => [label(key + "l", left(0, n), y, `${name} = ${len}`), ...(len ? [mark.cell(key, left(f.at + 1 - len, n), y + 10, len * PITCH - GAP, 34, len, { size: 18, state })] : [])];
      return [...m, ...bar("clean", 188, "clean, bez okretanja", f.clean, "seen"), ...bar("flipped", 266, "flipped, najviše jedno okretanje", f.flipped, f.better ? "found" : "active")];
    },
    article: [
      ["Ideja: pre i posle poslednje nule", `
        <p>Najduži dobar deo koji se završava na poslednjem pročitanom mestu izgleda ovako: jedinice pre poslednje nule, ta nula, jedinice posle nje. Dovoljno je dakle znati ta dva broja. Kad stigne nova nula, „posle“ postaje „pre“, a „posle“ kreće od 0.</p>
        <p>U kodu je ${code("clean")} broj jedinica posle poslednje nule, a ${code("flipped")} već ceo zbir: pre + 1 + posle. Tako ni niz bez ijedne nule nije poseban slučaj: tada su oba jednaka.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: posle svakog broja su ${code("clean")} i ${code("flipped")} tačne dužine najdužih delova koji se tu završavaju, bez nule i sa najviše jednom nulom.</p>
        <ul><li><b>Stigla je jedinica.</b> Deo koji se završava na njoj je deo sa prethodnog mesta, produžen za jedan. Broj nula u njemu se ne menja, pa se oba produže.</li>
        <li><b>Stigla je nula.</b> Deo bez nule ovde ne može da se završi, pa je ${code("clean")} 0. U delu sa najviše jednom nulom je to baš ova, pa ispred nje stoji deo bez nule: stari ${code("clean")}, i ona sama.</li></ul>
        <p>Najduži od svih delova se negde završava, i ${code("best")} je tada bar toliki.</p>`],
      ["Redosled dve dodele", `<p>U grani za nulu se prvo računa ${code("flipped")}, jer mu treba stari ${code("clean")}. Obrnuto napisano bi uvek davalo 1.</p>`],
      ["Oblik za tok podataka", `
        <p>Petlja nijednom ne gleda unazad, pa umesto niza može da prima bilo šta što daje brojeve redom. Između dva broja je dovoljno sačuvati tri vrednosti, na primer u strukturi sa metodom koja prima sledeći broj i vraća trenutni rekord. Kod toka koji ne prestaje brojači treba da budu 64-bitni.</p>`],
      ["Od jednog prekida do k prekida", `
        <p>Za najviše k nula trebalo bi k + 1 brojača, i svaka nula bi pomerila sve. Jednostavnije je pamtiti mesta poslednjih k + 1 nula u redu: dobar deo počinje odmah iza najstarije. Kod je na stranici ${concept("klizni-prozor", "Klizni prozor")}, i takođe radi nad tokom. Za k = 1 su to mesta poslednje dve nule, dakle isto dva broja.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz, stalan posao po broju. <b>Memorija, O(1)</b>, i to bez ulaza: ni on ne mora da se čuva.</p>`],
      ["Detalji u Rustu", `<ul><li>Ovo je ${concept("dp-sa-stanjima", "dinamičko programiranje sa stanjima")}: dva stanja, „nije okrenuto“ i „okretanje je možda potrošeno“, a od cele tabele se čuva samo poslednji red.</li><li>I pored ${code("if")} trajanje u merenju skoro ne zavisi od rasporeda nula. Obe grane samo dodeljuju brojeve, pa ih prevodilac pretvori u izbor vrednosti. Koliko to znači, vidi se u zadatku ${problem("0485", "max_consecutive_ones", "485", "bez_grananja")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 487, title: "Max Consecutive Ones II", difficulty: "Srednje", url: "https://leetcode.com/problems/max-consecutive-ones-ii/",
    meta: {
      date: "2026-12-30",
      card: "najduzi-deo",
      summary: "Koliko najviše jedinica može da stoji zaredom ako se najviše jedna nula okrene. Premium zadatak.",
      topics: ["Array", "Dynamic programming", "Sliding window"],
      techniques: ["Brute force", "Counting", "Sliding window", "State machine DP"],
      structures: ["Vec"],
      rust: ["const", "enumerate", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Najduži niz nije deo odgovora", values: { a: "1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1" } },
        { label: "LeetCode 1", values: { a: "1, 0, 1, 1, 0" } },
        { label: "LeetCode 2", values: { a: "1, 0, 1, 1, 0, 1" } },
        { label: "Naizmenično", values: { a: "0, 1, 0, 1, 0, 1, 0, 1" } },
        { label: "Sve jedinice", values: { a: "1, 1, 1, 1, 1" } },
        { label: "Sve nule", values: { a: "0, 0, 0, 0" } },
        { label: "Jedan broj", values: { a: "0" } },
      ],
      parse(v) {
        const a = v.a.split(/[\s,]+/).filter(Boolean);
        if (!a.length || a.length > MAX) throw new Error(`niz: za prikaz treba od 1 do ${MAX} brojeva, razdvojenih zarezom.`);
        if (a.some((x) => x !== "0" && x !== "1")) throw new Error("niz: dozvoljene su samo 0 i 1.");
        return { a: a.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), p = rnd();
        return { a: Array.from({ length: n }, () => (rnd() < p ? 1 : 0)) };
      },
      /** Nezavisno od scena: stvarno okreni svaku nulu, i izmeri najduži komad između preostalih. */
      valid({ a }, [ans]) {
        const plain = (b) => Math.max(...b.join("").split("0").map((t) => t.length));
        return ans === Math.max(plain(a), ...a.map((_, i) => plain(a.map((x, j) => (j === i ? 1 : x)))));
      },
    },
    scenes: [task, brute, windowed, counters],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajno 0 ili 1"], ["rare", "nula na svakih sto"], ["ones", "same jedinice"], ["zeros", "same nule"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz. „Nula na svakih sto“: u proseku, na slučajnim mestima. U vreme ulazi i oslobađanje niza, jednako za sva rešenja. Od svakog mesta za 100.000 samih jedinica nije mereno.",
      verdictTitle: "Izabrano: dva brojača",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, kinds = { random: "slučajno", rare: "retke nule", ones: "same jedinice", zeros: "same nule" }, names = { brute_force: "od svakog mesta", window: "klizni prozor" };
        const mine = Object.keys(kinds).map((l) => at(l, N).two_counters), R = at("random", N), Q = at("rare", N), O = at("ones", N), Z = at("zeros", N), O4 = at("ones", 10000);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.two_counters * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.two_counters)}`)));
        return `<p>O(n) vremena, jedan prolaz i tri broja u memoriji, i radi nad tokom. Za ${num(N)} brojeva mu treba od ${t(Math.min(...mine))} do ${t(Math.max(...mine))}, na sva četiri rasporeda.</p>
        <ul><li><b>Zašto ne od svakog mesta:</b> O(n²). Za 10.000 samih jedinica traje ${t(O4.brute_force)}, prema ${t(O4.two_counters)}.</li>
        <li><b>Zašto ne klizni prozor:</b> traži ceo niz u memoriji. Za ${num(N)} brojeva je sporiji ${x(R.window, R.two_counters)} puta na slučajnom nizu, a ${x(O.window, O.two_counters)} puta na samim jedinicama. Razlika na slučajnom nizu dolazi od pogađanja koliko će levi kraj da ide. Ako treba „najviše k“, ili mesto tog dela, prozor je bolji izbor.</li>
        <li><b>Prozor koji se ne skuplja</b> (opisan ispod) za ${num(N)} brojeva traje ${t(R.steady)} na slučajnom nizu i ${t(O.steady)} na samim jedinicama, prema ${t(R.two_counters)} i ${t(O.two_counters)}.</li>
        <li><b>Preskakanje iz zadatka 485</b>, prilagođeno za jednu nulu, za ${num(N)} brojeva sa retkim nulama traje ${t(Q.jump)} prema ${t(Q.two_counters)}, a na samim nulama ${t(Z.jump)} prema ${t(Z.two_counters)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini. Od oblika opisanih ispod gubi, što se vidi u prethodne dve stavke."}</li></ul>`;
      },
      article: [
        ["Šta svako rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>o prošlosti zna</th><th>radi nad tokom</th><th>za najviše k nula</th></tr></thead><tbody>
          <tr><td>od svakog mesta</td><td>ništa, čita ponovo</td><td>ne</td><td>promeni se jedan broj</td></tr>
          <tr><td>klizni prozor</td><td>levi kraj i broj nula, a brojeve čita iz niza</td><td>ne</td><td>promeni se jedan broj</td></tr>
          <tr><td>dva brojača</td><td>dve dužine</td><td>da</td><td>k + 1 brojača, ili red sa mestima nula</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Događaji stižu uživo</b> (provera servisa svakog minuta, jedan promašaj se oprašta): dva brojača.</li>
          <li><b>Dnevnik je u memoriji, a treba i kada je to bilo:</b> klizni prozor. U kartici <i>najduzi-deo</i> je to <code>longest_segment</code>.</li>
          <li><b>Dozvoljen broj prekida se podešava:</b> prozor, a nad tokom red sa mestima poslednjih k + 1 prekida.</li></ul>
          <p>Proveri i šta se broji. Ovde i okrenuta nula ulazi u dužinu. Ako se traži broj stvarno uspešnih, oduzima se jedan kad je nula iskorišćena, a tada i niz bez prekida mora da se poredi posebno.</p>`],
        ["Mesto zadatka među srodnima", `
          <ol><li>${problem("0485", "max_consecutive_ones", "485")}: nijedna nula. Jedan brojač.</li>
          <li><b>487</b>: najviše jedna. Dva brojača ili prozor.</li>
          <li>1004: najviše k. Prozor.</li>
          <li>${problem("0424", "longest_repeating_character_replacement", "424")}: najviše k izmena, a ni slovo koje ostaje nije zadato. Prozor sa brojačem po slovu.</li></ol>
          <p>Ista osobina stoji iza svih: deo dobrog dela je dobar. Vidi i ${problem("0003", "longest_substring", "zadatak 3")}, a za obrnut slučaj, najkraći deo koji ispunjava uslov, ${problem("0209", "minimum_size_subarray_sum", "zadatak 209")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prozor koji se ne skuplja.</b> Isti prozor, samo sa ${code("if")} umesto ${code("while")}. Merenje ga stavlja uz dva brojača, ali i on čita brojeve sa levog kraja, pa nad tokom ne radi, a na kraju zna samo dužinu.</li>
          <li><b>Preskakanje.</b> Prozor za jedan duži od rekorda čita se otpozadi do <b>druge</b> nule, pa se skoči iza nje. Kad su nule retke pročita mali deo niza. Ideja i dokaz su u zadatku ${problem("0485", "max_consecutive_ones", "485", "preskakanje")}. Nije izabrano jer traži ceo niz unapred.</li>
          <li><b>Dva niza dužina.</b> Za svako mesto broj jedinica levo i desno od njega, pa za svaku nulu levo + 1 + desno. Tačno je, a troši O(n) memorije za ono što dva brojača drže u dva broja.</li>
          <li><b>Spisak mesta svih nula.</b> Deo ide od iza jedne nule do ispred druge posle nje. Za tok su dovoljne poslednje dve, pa ceo spisak nije potreban.</li></ul>`],
      ],
    },
  });
})();
