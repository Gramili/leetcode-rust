// Teemo Attacking: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const secs = (n) => `${n} ${plural(n, "sekunda", "sekunde", "sekundi")}`;
  const secsAcc = (n) => `${n} ${plural(n, "sekundu", "sekunde", "sekundi")}`;
  const END = 24, MAX = 8, P = 30, S = 27, X = (W - END * P + 3) / 2, Y = 108;

  // ---------- račun ----------
  const covered = (t, d) => { const s = new Set(); for (const x of t) for (let k = 0; k < d; k++) s.add(x + k); return s; };
  const from = (x, d) => Array.from({ length: d }, (_, k) => x + k);
  /** Trajanje kao tekst: „od 5 do 8“, ili „samo 5“. */
  const span = (a, b) => (b - a === 1 ? `samo sekunda ${a}` : `sekunde od ${a} do ${b - 1}`);

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 28, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 28, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Traka sekundi, a iznad nje redni brojevi napada koji u toj sekundi počinju. */
  function line(t, at, look) {
    const out = [label("al", X, 58, "napadi, po rednom broju", { size: 13 })];
    for (const s of new Set(t)) {
      const a = t.indexOf(s) + 1, b = t.lastIndexOf(s) + 1, on = at != null && at + 1 >= a && at + 1 <= b;
      out.push(mark.cell("a" + s, X + s * P, 68, S, 24, a === b ? a : `${a}–${b}`, { size: 12, state: on ? "active" : at != null && a > at + 1 ? "ghost" : "idle" }));
    }
    for (let s = 0; s < END; s++) out.push(mark.cell("s" + s, X + s * P, Y, S, 34, s, { size: 13, state: look(s) }));
    return out;
  }
  const box = (key, x, y, name, v, state) => [label(key + "l", x, y - 9, name, { anchor: "middle" }), mark.cell(key, x - 60, y, 120, 44, v, { size: 20, state })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko sekundi je otrovano", height: 220,
    lead: "Svaki napad truje <code>duration</code> sekundi, računajući i onu u kojoj počinje. Nov napad dok otrov traje ne dodaje novo trajanje na staro, nego ga meri ispočetka. Koliko je sekundi ukupno otrovano?",
    frames({ t, d }) {
      const f = [], done = new Set();
      f.push({ at: null, done: [], fresh: [], title: "pre napada", note: `trajanje: ${d}`, say: `Napada ima ${t.length}, a svaki truje ${secsAcc(d)}. Da se trajanja samo saberu, izašlo bi ${t.length} · ${d} = ${t.length * d}.${d ? "" : " Sa trajanjem 0 ništa nikad nije otrovano."}` });
      t.forEach((x, i) => {
        const all = from(x, d), fresh = all.filter((s) => !done.has(s)), old = d - fresh.length;
        f.push({ at: i, done: [...done], fresh, title: `napad ${i + 1}, sekunda ${x}`, note: `novih sekundi: ${fresh.length}`, say: `${i + 1}. napad: ${d ? `${span(x, x + d)}.` : "ne traje ni jednu sekundu."} ${!d ? "" : !old ? (i ? "Prethodni otrov je dotle prošao, pa su sve nove." : "Sve su nove.") : !fresh.length ? "Prethodni napad je počeo u istoj sekundi, pa novih nema." : `Od njih ${plural(old, "je", "su", "je")} ${old} već ${plural(old, "otrovana", "otrovane", "otrovano")}, a ${plural(fresh.length, "nova je", "nove su", "novih je")} ${fresh.length}.`}` });
        fresh.forEach((s) => done.add(s));
      });
      f.push({ at: null, all: true, done: [...done], fresh: [], answer: [done.size], title: "odgovor", note: `${secs(done.size)}`, say: `Ukupno: <b>${done.size}</b>.${t.length * d > done.size ? ` To je ${t.length * d - done.size} manje od prostog zbira, jer se preklopljena sekunda broji jednom.` : t.length > 1 && d ? " Ništa se ne preklapa, pa je ovde prost zbir tačan." : ""}` });
      return f;
    },
    draw: (f, { t, d }) => [...head(`duration = ${d}`, f.title), ...line(t, f.at, (s) => (f.fresh.includes(s) ? "active" : f.done.includes(s) ? (f.all ? "found" : "seen") : "ghost")), note(192, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>[1, 4], duration 2  ->  4     (1, 2 i 4, 5)
[1, 2], duration 2  ->  3     (1, 2 i 2, 3)</pre>
        <p>Isto pitanje je i: koliko je dugo svetlo gorelo, ako ga svaki pokret upali na dva minuta? Koliko je korisnik bio aktivan, ako se posle svakog klika računa da je tu još pet minuta?</p>`],
      ["Kraj ne pripada", `
        <p>Napad u trenutku t sa trajanjem d obuhvata t, t + 1, … , t + d − 1. Sekunda t + d je prva čista. Zato se opseg najlakše piše sa krajem koji mu <b>ne pripada</b>: dužina je tada prosto kraj minus početak, a dva opsega koja se dodiruju nemaju nijednu zajedničku sekundu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Napada ima od 1 do 10.000, i <b>već su uređeni</b> po vremenu. Jednaki trenuci su dozvoljeni.</li>
        <li>Trenuci i trajanje su od 0 do 10.000.000.</li></ul>
        <p>Najveći mogući kraj je 20.000.000, što staje u ${code("i32")}. Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Trajanje 0.</b> Odgovor je 0, ma koliko napada bilo.</li>
        <li><b>Dva napada u istoj sekundi</b> vrede kao jedan.</li>
        <li><b>Poslednji napad</b> niko ne preseca, pa uvek vredi puno trajanje. Lako se zaboravi, jer petlja ide po parovima.</li>
        <li><b>Napad tačno kad otrov prođe.</b> Ne gubi se ništa, ali ni čiste sekunde nema.</li></ul>`],
      ["Srodni zadaci", `<p>Kad opsezi imaju različite dužine i stižu bez reda, prvo ih treba urediti i spojiti: ${problem("0056", "merge_intervals", "zadatak 56")}. Dodavanje jednog u već spojen spisak je ${problem("0057", "insert_interval", "zadatak 57")}, a najmanje trenutaka koji pogađaju sve opsege ${problem("0452", "minimum_number_of_arrows_to_burst_balloons", "zadatak 452")}.</p>`],
    ],
  };

  // ---------- 1. svaka sekunda ----------
  const marks = {
    id: "svaka_sekunda", tab: "1. Svaka sekunda", name: "Obeležavanje sekundi", file: "mark_seconds", technique: ["Brute force", "Hash table"], title: "Upiši svaku otrovanu sekundu", height: 260,
    time: "O(n · d)", space: "O(n · d)",
    lead: "Za svaki napad se u skup upiše svaka sekunda koju truje. Skup isti broj čuva samo jednom, pa je njegova veličina odgovor.",
    pro: "O preklapanju ne mora ni da se razmišlja, i radi za napade bilo kojim redom", con: "Posao zavisi od trajanja, a ono sme da bude deset miliona",
    why: [["Prednost", "Radi i kad napadi nisu uređeni ili različito traju."], ["Mana", "Dva napada od po deset miliona sekundi znače dvadeset miliona upisa."]],
    frames({ t, d }) {
      const f = [], set = new Set(); let writes = 0, told = false;
      f.push({ at: null, done: [], cur: [], again: [], writes, title: "prazan skup", hl: ["let mut poisoned = HashSet::new();"], say: "Skup je prazan. U njega idu brojevi sekundi." });
      t.forEach((x, i) => {
        const all = from(x, d), again = all.filter((s) => set.has(s)); writes += d;
        const cur = all.filter((s) => !set.has(s)); cur.forEach((s) => set.add(s));
        f.push({ at: i, done: [...set], cur, again, writes, title: `napad ${i + 1}, sekunda ${x}`, hl: ["poisoned.extend(start..start + duration);"], say: `${d ? `${d === 1 ? `Upisuje se ${x}` : `Upisuju se brojevi od ${x} do ${x + d - 1}`}.` : `Opseg od ${x} do ${x} je prazan, pa se ne upisuje ništa.`} ${again.length ? `${again.length} od njih skup već ima, i ti upisi ne menjaju ništa.${told ? "" : (told = true, " Posao je ipak urađen.")}` : d ? "Nijedan nije bio u skupu." : ""}` });
      });
      f.push({ at: null, all: true, done: [...set], cur: [], again: [], writes, answer: [set.size], title: "gotovo", hl: ["poisoned.len() as i32"], say: `U skupu je ${secs(set.size)}, i to je odgovor. Upisa je bilo ${writes}.` });
      return f;
    },
    draw: (f, { t, d }) => [...head(`duration = ${d}`, f.title), ...line(t, f.at, (s) => (f.cur.includes(s) ? "active" : f.again.includes(s) ? "compare" : f.done.includes(s) ? (f.all ? "found" : "seen") : "ghost")), ...box("wr", 270, 192, "upisa", f.writes, "idle"), ...box("st", 490, 192, "u skupu", f.done.length, f.all ? "found" : "seen")],
    article: [
      ["Ideja", `<p>Umesto da se računa sa opsezima, pogleda se svaka sekunda. ${concept("hashset", "HashSet")} čuva različite vrednosti, pa je preklapanje rešeno samim izborom strukture.</p>`],
      ["Zašto je tačno", `<p>Sekunda je u skupu tačno kad je neki napad pokriva. Broj članova je zato broj otrovanih sekundi, po samoj definiciji. Zbog toga je ovo i dobar uzor za proveru ostalih.</p>`],
      ["Od čega zavisi posao", `<p>Od broja napada puta trajanje, a ne od dužine ulaza. Za 10.000 napada sa trajanjem od deset miliona to je sto milijardi upisa. Ulaz je kratak, a posao ogroman: broj u ulazu ne sme da se tumači kao broj koraka.</p>`],
      ["Niz umesto skupa", `<p>Oznake mogu da stoje i u nizu, po jedna za svaku sekundu između prvog napada i poslednjeg kraja. Upis je tada mnogo jeftiniji, ali niz ima do dvadeset miliona mesta i kad su napada samo dva. Broj upisa ostaje isti.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · d)</b>, gde je n broj napada, a d trajanje. <b>Memorija, O(n · d)</b> kad se ništa ne preklapa.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("extend")} prima opseg brojeva i upisuje jedan po jedan: ${concept("extend", "extend")}.</li><li>${code("start..start + duration")} ne sadrži kraj. Kad je trajanje 0, opseg je prazan i ne treba poseban uslov.</li></ul>`],
    ],
  };

  // ---------- 2. spajanje ----------
  const merge = {
    id: "spajanje", tab: "2. Spajanje opsega", name: "Spajanje opsega", file: "merge_ranges", technique: ["Greedy"], title: "Produži poslednji opseg, ili otvori nov", height: 280,
    time: "O(n)", space: "O(n)",
    lead: "Svaki napad je opseg od početka do kraja. Ako počinje dok prethodni otrov traje ili baš kad prestaje, produži poslednji opseg. Inače otvori nov. Na kraju se saberu dužine.",
    pro: "Uz zbir daje i spisak: kada je otrov trajao i kada je bilo čisto", con: "Čuva spisak opsega, a traži se samo jedan broj",
    why: [["Prednost", "Isti kod radi i kad napadi različito traju, uz jednu izmenu: veći od dva kraja."], ["Mana", "Kad se traži samo zbir, spisak je suvišan."]],
    frames({ t, d }) {
      const f = [], r = [];
      f.push({ at: null, r: [], title: "nema opsega", note: "spisak je prazan", hl: ["let mut ranges: Vec<(i32, i32)> = Vec::new();"], say: "Spisak razdvojenih opsega je prazan. Napadi stižu po vremenu, pa nov napad može da dodirne samo poslednji opseg." });
      t.forEach((x, i) => {
        const last = r.at(-1), join = last && x <= last[1], was = last?.[1];
        if (join) last[1] = x + d; else r.push([x, x + d]);
        f.push({ at: i, r: r.map((v) => [...v]), title: `napad ${i + 1}, sekunda ${x}`, note: join ? `kraj: ${was} → ${x + d}` : `nov opseg: od ${x} do ${x + d}`, hl: [join ? "Some(last) if start <= last.1 => last.1 = end," : "_ => ranges.push((start, end)),"], say: join
          ? `Poslednji opseg se završava na ${was}, a napad počinje u ${x}. ${x === was ? "Baš tada otrov prestaje, pa se opsezi samo nadovežu." : x + d === was ? "Isti trenutak kao prethodni napad, pa se kraj ne pomera." : "Otrov još traje."} ${x + d === was ? "" : `Kraj se pomera na ${x + d}.`}`
          : `${last ? `Otrov je prestao u ${was}, pre napada u ${x}. Između ${plural(x - was, "je", "su", "je")} ${secs(x - was)} bez otrova, pa počinje nov opseg.` : `Prvi napad otvara prvi opseg, od ${x} do ${x + d}.${d ? ` Sekunda ${x + d} mu ne pripada.` : " Prazan je, jer je trajanje 0."}`}` });
      });
      const sum = r.reduce((s, [a, b]) => s + b - a, 0);
      f.push({ at: null, all: true, r, answer: [sum], title: "zbir dužina", note: `${r.map(([a, b]) => b - a).join(" + ")}${r.length > 1 ? ` = ${sum}` : ""}`, hl: ["ranges.iter().map(|(start, end)| end - start).sum()"], say: `Opsega ima ${r.length}. ${r.length > 1 ? "Ne dodiruju se, pa se dužine smeju sabrati" : "Dužina je kraj minus početak"}: <b>${sum}</b>.` });
      return f;
    },
    draw: (f, { t, d }) => {
      const last = f.r.at(-1), inLast = (s) => last && s >= last[0] && s < last[1];
      const m = [...head(`duration = ${d}`, f.title), ...line(t, f.at, (s) => (f.r.some(([a, b]) => s >= a && s < b) ? (f.all ? "found" : inLast(s) ? "active" : "seen") : "ghost"))];
      const w = 82, x0 = (W - Math.max(1, f.r.length) * w + 8) / 2;
      m.push(label("rl", W / 2, 180, "ranges", { anchor: "middle" }));
      f.r.forEach(([a, b], i) => m.push(mark.cell("r" + i, x0 + i * w, 192, w - 8, 36, `${a}, ${b}`, { size: 15, state: f.all ? "found" : i === f.r.length - 1 ? "active" : "seen" })));
      return [...m, note(262, f.note)];
    },
    article: [
      ["Ideja", `<p>Za računanje nije važna svaka sekunda, nego samo gde otrov počinje i gde prestaje. Napadi se zato pretvore u ${concept("intervali", "opsege")} i spoje, kao u ${problem("0056", "merge_intervals", "zadatku 56", "sortiranje")}. Uređivanje ovde ne treba, jer je ulaz već uređen.</p>`],
      ["Zašto je dovoljan poslednji opseg", `<p>Nov napad ne počinje pre nijednog ranijeg. Opsezi pre poslednjeg su se završili pre nego što je poslednji počeo, dakle i pre novog napada. Sa njima se zato ne može ni dodirnuti.</p>`],
      ["Zašto se kraj samo upiše", `<p>U opštem spajanju se uzima veći od dva kraja, jer kratak opseg može ceo da stane u dugačak. Ovde svi traju isto, pa kasniji početak znači i kasniji kraj, ili bar isti. Čim trajanja nisu jednaka, mora ${code("last.1 = last.1.max(end)")}.</p>`],
      ["Dodir: spojiti ili ne", `<p>Kad napad počne baš u trenutku u kom otrov prestaje, zbir je isti i sa spajanjem i bez njega, jer nema zajedničke sekunde. Spajanje ipak daje kraći spisak, i na pitanje „koliko je puta otrov počeo iz čista“ samo ono odgovara tačno.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz i sabiranje. <b>Memorija, O(n)</b>, kad se nijedan napad ne nadovezuje.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("last_mut")} vraća pogled kroz koji se poslednji član menja, ili ${code("None")} kad je spisak prazan: ${concept("last-mut", "last_mut")}.</li><li>Uslov iza ${code("if")} u grani se proverava tek kad opseg postoji: ${concept("match-sa-uslovom", "match guards")}. Zato prazan spisak i prošao otrov dele istu granu ${code("_")}.</li></ul>`],
    ],
  };

  // ---------- 3. jedan prolaz ----------
  const one = {
    id: "jedan_prolaz", tab: "3. Jedan prolaz", name: "Manje od razmaka i trajanja", file: "one_pass", best: true, technique: ["Greedy"], title: "Svaki napad vredi do sledećeg", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Svakom napadu se pripišu samo sekunde do sledećeg napada. To je razmak između njih, ali najviše <code>duration</code>. Poslednjem se pripiše puno trajanje.",
    pro: "Jedan zbir, bez ijednog uslova i bez dodatne memorije", con: "Važi samo za uređene napade istog trajanja, i ne kaže kada je bilo čisto",
    why: [["Zašto je izabrano", "Dodatna memorija ne raste sa brojem napada, i brže je od ostalih na svakoj merenoj veličini."], ["Ključ", "Sekunda koju pokriva više napada pripiše se samo poslednjem od njih."]],
    frames({ t, d }) {
      const f = [], mine = []; let sum = 0;
      f.push({ at: null, mine: [], sum, title: "podela na delove", note: `min(razmak, ${d})`, hl: [".windows(2)"], say: `Gledaju se susedni parovi napada. Od svakog napada se računa samo deo do sledećeg.${t.length < 2 ? " Napad je ovde samo jedan, pa parova nema." : ""}` });
      for (let i = 0; i + 1 < t.length; i++) {
        const gap = t[i + 1] - t[i], add = Math.min(gap, d); sum += add; const cur = from(t[i], add);
        f.push({ at: i, gap: [t[i], t[i + 1]], cur, mine: [...mine], sum, title: `napad ${i + 1}, sekunda ${t[i]}`, note: `min(${gap}, ${d}) = ${add}`, hl: [".map(|pair| (pair[1] - pair[0]).min(duration))"], say: `Do sledećeg napada ${plural(gap, "je", "su", "je")} ${secs(gap)}, a otrov traje ${d}. ${gap === 0 ? "Sledeći počinje u istoj sekundi, pa ovaj ne donosi ništa: sve će se pripisati sledećem." : gap < d ? `Sledeći napad ga preseče, pa se broji ${gap}. Ostatak pripada sledećem.` : gap === d ? "Sledeći stiže tačno kad otrov prestane, pa se broji celo trajanje." : `Otrov prođe sam, i broji se celo trajanje. ${plural(gap - d, "Preostala", "Preostale", "Preostalih")} ${secs(gap - d)} do sledećeg napada ${plural(gap - d, "je čista", "su čiste", "je čisto")}.`}` });
        mine.push(...cur);
      }
      const x = t.at(-1);
      f.push({ at: t.length - 1, cur: from(x, d), mine: [...mine], sum: sum + d, title: `napad ${t.length}, sekunda ${x}`, note: `poslednji: ${d}`, hl: ["before_last + duration"], say: `Posle poslednjeg napada nema sledećeg da ga preseče, pa on uvek donosi puno trajanje, ${d}.` });
      f.push({ at: null, all: true, cur: [], mine: [...mine, ...from(x, d)], sum: sum + d, answer: [sum + d], title: "gotovo", note: `odgovor: ${sum + d}`, hl: ["pub fn find_poisoned_duration"], say: `Zbir je <b>${sum + d}</b>. Nijedna sekunda nije brojana dvaput, a spisak opsega nije bio potreban.` });
      return f;
    },
    draw(f, { t, d }) {
      const m = [...head(`duration = ${d}`, f.title), ...line(t, f.at, (s) => (f.cur?.includes(s) ? "active" : f.mine.includes(s) ? (f.all ? "found" : "seen") : "ghost"))];
      if (f.gap && f.gap[1] > f.gap[0]) m.push(mark.link("gap", X + f.gap[0] * P + 2, 156, X + f.gap[1] * P + 2, 156, { state: "compare", arrow: true }));
      return [...m, note(186, f.note), ...box("sum", W / 2, 222, "zbir", f.sum, f.all ? "found" : f.at == null ? "idle" : "active")];
    },
    article: [
      ["Ideja", `<p>Preklapanje pravi problem samo zato što ista sekunda pripada dvama napadima. Zato se unapred odredi <b>kome pripada</b>: poslednjem napadu koji je pre nje počeo. Tada napad i dobija sekunde od svog početka do početka sledećeg, ali ne više nego što otrov traje.</p>`],
      ["Zašto je tačno", `
        <p>Delovi od jednog napada do sledećeg se ne preklapaju, pa se ništa ne broji dvaput.</p>
        <p>Ništa se i ne gubi. Uzmi otrovanu sekundu i poslednji napad koji nije počeo posle nje. Neki napad je pokriva. Poslednji nije počeo pre njega, a traje isto, pa se i ne završava pre njega. Dakle, i poslednji je pokriva, i ona je u njegovom delu.</p>
        <p>U drugom koraku je iskorišćeno da svi traju <b>isto</b>. Kad to ne važi, dugačak raniji napad može da nadživi kratak kasniji, i ovaj račun daje premalo. Tada se ide na spajanje opsega.</p>`],
      ["Zapis bez razmaka", `<p>Isti broj se dobije i sa druge strane: od prvog napada do poslednjeg kraja, minus sve čiste sekunde između. Čistih je za svaki par ${code("max(razmak − trajanje, 0)")}.</p>`],
      ["Kraj se nigde ne računa", `<p>Prva dva rešenja računaju ${code("start + duration")}. Ovde to staje u ${code("i32")}, ali kod vremena u milisekundama taj zbir ume da pređe granicu tipa. Razlika susednih i trajanje su mali i kad su sama vremena blizu granice, pa ovaj oblik taj problem nema dok god sam odgovor staje u tip. Test ${code("one_pass_never_computes_the_end")} to pokazuje.</p>`],
      ["Radi i uživo", `<p>Za jedan korak je dovoljan prethodni napad. Zato se zbir može voditi i dok događaji stižu: kad stigne nov, dodaj manje od razmaka i trajanja. Tako se računa aktivno vreme korisnika iz klikova, bez čuvanja klikova.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedno oduzimanje, jedno poređenje i jedno sabiranje po napadu. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("windows(2)")} daje susedne parove kao poglede na isti niz. Za jedan napad ne daje nijedan, pa je zbir 0: ${concept("windows", "windows")}.</li><li>${code("sum")} mora da zna tip rezultata, i zato stoji ${code(": i32")}: ${concept("sum-i-product", "sum")}.</li><li>Za prazan spisak bi vratio ${code("duration")}, a trebalo bi 0. Zadatak garantuje bar jedan napad; van njega dodaj proveru.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 495, title: "Teemo Attacking", difficulty: "Lako", url: "https://leetcode.com/problems/teemo-attacking/",
    meta: {
      date: "2026-12-30",
      card: "spajanje-opsega",
      summary: "Koliko je sekundi ukupno otrovano, kad svaki napad traje isto, a preklopljene sekunde se broje jednom.",
      topics: ["Array", "Intervals", "Simulation"],
      techniques: ["Brute force", "Greedy", "Hash table"],
      structures: ["HashSet", "Vec"],
      rust: ["extend", "last_mut", "match guards", "sum and product", "windows"],
    },
    input: {
      fields: [{ id: "t", label: "timeSeries", size: 28 }, { id: "d", label: "duration", size: 4 }],
      presets: [
        { label: "Preklapanje, dodir i razmak", values: { t: "1, 2, 5, 5, 9, 14", d: "4" } },
        { label: "LeetCode 1", values: { t: "1, 4", d: "2" } },
        { label: "LeetCode 2: preklapanje", values: { t: "1, 2", d: "2" } },
        { label: "Sve se nadovezuje", values: { t: "0, 3, 6, 9", d: "3" } },
        { label: "Ništa se ne dodiruje", values: { t: "2, 8, 15", d: "3" } },
        { label: "Isti trenutak", values: { t: "4, 4, 4", d: "5" } },
        { label: "Trajanje 0", values: { t: "1, 5, 7", d: "0" } },
        { label: "Jedan napad", values: { t: "3", d: "6" } },
      ],
      parse(v) {
        const t = v.t.split(/[\s,]+/).filter(Boolean), d = v.d.trim();
        if (!t.length || t.length > MAX) throw new Error(`timeSeries: za prikaz treba od 1 do ${MAX} napada, razdvojenih zarezom.`);
        if (![...t, d].every((x) => /^\d{1,3}$/.test(x))) throw new Error("trenuci i trajanje su celi brojevi, od 0 naviše.");
        const a = t.map(Number);
        if (a.some((x, i) => i && x < a[i - 1])) throw new Error("timeSeries: napadi moraju da budu uređeni po vremenu.");
        if (Math.max(a.at(-1) + +d, a.at(-1) + 1) > END) throw new Error(`za prikaz napadi mogu da budu do ${END - 1}, a poslednji napad plus trajanje najviše ${END}.`);
        return { t: a, d: +d };
      },
      random(rnd) {
        const d = Math.floor(rnd() * 8), n = 1 + Math.floor(rnd() * MAX);
        return { d, t: Array.from({ length: n }, () => Math.floor(rnd() * Math.min(END - d + 1, END))).sort((a, b) => a - b) };
      },
      /** Nezavisno od scena: za svaku sekundu se pita da li je neki napad pokriva. */
      valid: ({ t, d }, [ans]) => ans === Array.from({ length: END }, (_, s) => s).filter((s) => t.some((x) => x <= s && s < x + d)).length && covered(t, d).size === ans,
    },
    scenes: [task, marks, merge, one],
    compare: {
      nLabel: "broj napada",
      layouts: [["mixed", "pola se preklapa"], ["apart", "ništa se ne preklapa"], ["dense", "sve se preklapa"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Trajanje je uvek 100, a razmaci su slučajni: od 0 do 199, od 101 do 200, i od 0 do 99. Svaki poziv dobija svoj niz. U vreme ulazi i oslobađanje niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: manje od razmaka i trajanja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, M = at("mixed", N), A = at("apart", N), D = at("dense", N), O = at("mixed", 1);
        const kinds = { mixed: "pola se preklapa", apart: "ništa se ne preklapa", dense: "sve se preklapa" }, names = { mark_seconds: "obeležavanje sekundi", merge_ranges: "spajanje opsega" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.one_pass * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.one_pass)}`)));
        return `<p>O(n) vremena i O(1) memorije. Za ${num(N)} napada mu treba ${t(M.one_pass)} kad se pola preklapa.</p>
        <ul><li><b>Zašto ne obeležavanje sekundi:</b> posao raste i sa trajanjem. Već za trajanje 100 i ${num(N)} napada traje ${t(M.mark_seconds)}, a zadatak dozvoljava i sto hiljada puta duže.</li>
        <li><b>Zašto ne spajanje opsega:</b> ista složenost po vremenu, ali pravi spisak. Za ${num(N)} napada je sporije ${x(M.merge_ranges, M.one_pass)} puta kad se pola preklapa, ${x(A.merge_ranges, A.one_pass)} puta kad se ništa ne preklapa i ${x(D.merge_ranges, D.one_pass)} puta kad se sve preklapa.</li>
        <li><b>Jedan napad:</b> spajanje ${t(O.merge_ranges)}, izabrano ${t(O.one_pass)}. Tu se uglavnom meri oslobađanje ulaza.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>
        <p>Spajanje opsega je pravi izbor čim trajanja nisu jednaka, ili kad uz zbir trebaju i sami opsezi.</p>`;
      },
      article: [
        ["Šta koje rešenje pretpostavlja", `
          <table><thead><tr><th>rešenje</th><th>napadi moraju biti uređeni</th><th>trajanje mora biti isto</th><th>daje i opsege</th></tr></thead><tbody>
          <tr><td>obeležavanje sekundi</td><td>ne</td><td>ne</td><td>posredno</td></tr>
          <tr><td>spajanje opsega</td><td>da</td><td>ne, uz veći od dva kraja</td><td>da</td></tr>
          <tr><td>manje od razmaka i trajanja</td><td>da</td><td>da</td><td>ne</td></tr></tbody></table>
          <p>Što se više zna o ulazu, to je manje posla. Zato pre prepisivanja kratkog rešenja treba proveriti da li ono što pretpostavlja stvarno važi.</p>`],
        ["Zašto je razlika tolika", `
          <p>Izabrano rešenje za svaki par radi iste operacije i nema šta da pogađa. Prevodilac zato može da obradi više parova jednom naredbom. Spajanje na svakom napadu bira između dve grane, i kad se pola napada preklapa, procesor često pogodi pogrešnu.</p>`],
        ["Gde se ovo sreće", `
          <ul><li>aktivno vreme korisnika: svaki klik važi pet minuta;</li>
          <li>koliko je dugo radio uređaj koji se gasi sam posle poslednjeg pokreta;</li>
          <li>koliko je dugo važila dozvola koja se obnavlja pri svakoj upotrebi.</li></ul>
          <p>Kad su podaci u bazi, isto se dobija iz sledećeg vremena u istom redu (${code("LEAD")}) i manjeg od dva broja: ${concept("prozorska-funkcija", "Window function")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz oznaka umesto skupa.</b> Isti broj upisa, uz jeftiniji upis i niz dug koliko i cela vremenska osa.</li>
          <li><b>Pamćenje do kada otrov traje.</b> Jedna promenljiva umesto spiska: dodaj deo novog napada koji je posle nje. Isti račun kao izabrano, samo zapisan preko krajeva, i radi i za različita trajanja.</li>
          <li><b>Pokretna linija.</b> Plus jedan na početku, minus jedan na kraju. Treba kad opsezi stižu bez reda, a ovde bi dodala uređivanje koje ne treba. Vidi ${concept("pokretna-linija", "Sweep line")}.</li></ul>`],
      ],
    },
  });
})();
