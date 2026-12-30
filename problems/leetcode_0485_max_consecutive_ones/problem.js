// Max Consecutive Ones: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const ones = (n) => `${n} ${plural(n, "jedinica", "jedinice", "jedinica")}`;
  const reads = (n) => `${n} ${plural(n, "čitanje", "čitanja", "čitanja")}`;
  const S = 42, GAP = 6, PITCH = S + GAP, Y = 78, MAX = 14;
  const left = (i, n) => (W - (n * PITCH - GAP)) / 2 + i * PITCH;

  // ---------- račun ----------
  /** Nizovi jedinica: [početak, dužina]. */
  const RUNS = (a) => { const out = []; a.forEach((x, i) => { if (!x) return; if (i && a[i - 1]) out.at(-1)[1]++; else out.push([i, 1]); }); return out; };
  const LONGEST = (a) => RUNS(a).reduce((b, r) => (r[1] > b[1] ? r : b), [0, 0]);
  /** Koliko jedinica zaredom počinje na mestu i. */
  const from = (a, i) => { let k = i; while (a[k] === 1) k++; return k - i; };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 30, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 30, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 });
  const row = (a, state) => a.map((x, i) => mark.cell("c" + i, left(i, a.length), Y, S, S, x, { sub: i, size: 20, state: state(i, x) }));
  const inside = (i, [start, len]) => i >= start && i < start + len;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najviše jedinica zaredom", height: 220,
    lead: "Niz <code>nums</code> ima samo nule i jedinice. Vrati koliko najviše jedinica stoji jedna do druge.",
    frames({ a }) {
      const runs = RUNS(a), best = LONGEST(a), total = a.filter(Boolean).length, f = [];
      f.push({ title: `${a.length} ${plural(a.length, "broj", "broja", "brojeva")}`, note: `${ones(total)} ukupno`, say: `Ukupno ${plural(total, "je", "su", "je")} ${ones(total)}, ali to nije odgovor: broje se samo one koje <b>stoje zaredom</b>.` });
      runs.forEach((r, k) => f.push({ run: r, title: `${k + 1}. niz`, note: `dužina ${r[1]}`, say: `Od mesta ${r[0]} ${plural(r[1], "stoji", "stoje", "stoji")} ${ones(r[1])}. ${r[0] + r[1] === a.length ? "Ovaj niz ne prekida nula, nego kraj podataka." : "Prekida ih nula."}` }));
      f.push({ run: best, answer: [best[1]], title: "odgovor", note: `${best[1]}`, say: best[1] ? `Najduži niz ima dužinu <b>${best[1]}</b>.${runs.length > 1 ? " Nule dele podatke na nezavisne komade, i nijedan komad ne utiče na drugi." : ""}` : "Nema nijedne jedinice, pa je odgovor <b>0</b>." });
      return f;
    },
    draw: (f, { a }) => [...head(`n = ${a.length}`, f.title), ...row(a, (i, x) => (f.run && inside(i, f.run) ? (f.answer ? "found" : "active") : f.answer ? "dim" : x ? "idle" : "ghost")), note(200, f.note)],
    article: [
      ["Zadatak svojim rečima", `
        <pre>[1, 1, 0, 1, 1, 1]  ->  3
[1, 0, 1, 1, 0, 1]  ->  2</pre>
        <p>Isto pitanje se u praksi zove <i>najduži niz</i> ili <i>streak</i>: koliko je dana zaredom servis radio, koliko prijava zaredom nije uspelo, koliko dugo je temperatura bila iznad praga. Podatak se prvo svede na „ispunjava“ ili „ne ispunjava“, i ostane baš ovakav niz.</p>`],
      ["Zašto je lak, a ipak zanimljiv", `
        <p>Svako mesto može da se oceni samo za sebe, a nula briše sve pre nje. Zato je dovoljan jedan broj u memoriji, i svako rešenje osim prvog je O(n).</p>
        <p>Razlika je u tome <b>šta radi procesor</b>: koliko puta mora da pogađa šta sledi, i da li uopšte mora da pročita svaki broj. O tome govore treće i četvrto rešenje.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 100.000 brojeva.</li><li>Svaki je 0 ili 1.</li></ul><p>Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Niz koji traje do kraja.</b> Iza njega nema nule. Ko rezultat beleži samo na nuli, izgubi ga.</li>
        <li><b>Sve nule.</b> Odgovor je 0, a ne 1.</li>
        <li><b>Ukupan broj jedinica</b> nije odgovor, kao ni najduži niz bilo koje iste vrednosti: nizovi nula se ne broje.</li></ul>`],
      ["Šta dalje", `
        <p>Kad jedna nula sme da se oprosti, komadi više nisu nezavisni: jedna nula može da spoji dva. To je ${problem("0487", "max_consecutive_ones_2", "zadatak 487")}, i tamo ovaj brojač sam nije dovoljan. Kad se umesto jedinica gledaju dani, a zapisi su u bazi, vidi ${problem("0180", "consecutive_numbers", "zadatak 180")}.</p>`],
    ],
  };

  // ---------- 1. od svakog mesta ----------
  const brute = {
    id: "svako_mesto", tab: "1. Od svakog mesta", name: "Od svakog mesta", file: "brute_force", technique: ["Brute force"], title: "Svako mesto kao početak", height: 220,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako mesto se broji koliko jedinica stoji počev od njega. Najveći od tih brojeva je odgovor.",
    pro: "Prepisana definicija, bez ičega što se pamti između mesta", con: "Isti niz jedinica se čita ponovo za svaki svoj početak",
    why: [["Prednost", "Kad su nizovi kratki, razlika prema jednom prolazu je samo nekoliko puta."], ["Mana", "Za 100.000 samih jedinica je to pet milijardi čitanja."]],
    frames({ a }) {
      const f = []; let best = 0, count = 0, told = false;
      f.push({ best, count, hl: ["for start in 0..nums.len()"], say: `Početak redom ide od 0 do ${a.length - 1}. Od svakog se čita udesno, do prve nule ili do kraja.` });
      a.forEach((x, i) => {
        const len = from(a, i), better = len > best; count += len + (i + len < a.length ? 1 : 0); best = Math.max(best, len);
        const again = i && a[i - 1] && len;
        f.push({ at: [i, len], best, count, hl: ["let run = nums[start..].iter().take_while(|&&x| x == 1).count();"], say: x ? `Od mesta ${i}: ${ones(len)}${better ? ", najviše do sada" : ""}.${again && !told ? (told = true, " Sve njih je već pročitao prethodni početak. Mesto usred niza jedinica ne može da da više od mesta na kom taj niz počinje.") : ""}` : `Na mestu ${i} je nula, pa je dužina 0.` });
      });
      f.push({ answer: [best], best, count, hl: ["best as i32"], say: `Odgovor je <b>${best}</b>. Za ${a.length} ${plural(a.length, "broj", "broja", "brojeva")} je bilo ${reads(count)}.` });
      return f;
    },
    draw: (f, { a }) => [...head(`najviše do sada: ${f.best}`, `čitanja: ${f.count}`), ...row(a, (i, x) => (f.answer ? (inside(i, LONGEST(a)) ? "found" : "dim") : f.at && inside(i, f.at) ? "active" : f.at && i === f.at[0] + f.at[1] ? "compare" : f.at && i < f.at[0] ? "dim" : x ? "idle" : "ghost")), note(200, f.answer ? `odgovor: ${f.best}` : f.at ? `od mesta ${f.at[0]}: ${f.at[1]}` : "još ništa")],
    article: [
      ["Ideja", `<p>Najduži niz jedinica negde počinje. Ako se proba svaki početak, ne može da se propusti. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Gde se posao ponavlja", `<p>Niz od L jedinica se prvi put pročita sa svog početka. Zatim se od sledećeg mesta čita opet, za jednu kraći, pa opet. Ukupno je to L · (L + 1) / 2 čitanja za isti niz. Nijedan od tih drugih početaka ne može da pobedi, jer mu je niz kraći.</p>`],
      ["Prva popravka", `<p>Dovoljno je posle svakog niza skočiti na mesto iza njega, umesto za jedan. Tada se svaki broj čita jednom, i to je već sledeće rešenje, samo zapisano kao dve petlje.</p>`],
      ["Složenost", `<p><b>Vreme, O(n · L)</b>, gde je L najduži niz, a u najgorem slučaju O(n²). Za slučajne nule i jedinice nizovi su kratki, u proseku se od jednog mesta pročita oko dva broja. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li><code>take_while</code> staje na prvoj nuli i dalje ne čita: ${concept("take-while", "take_while")}.</li><li><code>nums[start..]</code> je ${concept("isecak", "isečak")}, pogled na isti niz, bez kopije.</li></ul>`],
    ],
  };

  // ---------- 2. brojač ----------
  const counter = {
    id: "brojac", tab: "2. Brojač", name: "Brojač koji nula vraća na početak", file: "counter", technique: ["Counting", "Grouping consecutive runs"], title: "Jedan broj, koji nula obriše", height: 270,
    time: "O(n)", space: "O(1)",
    lead: "Pamti se koliko jedinica stoji zaredom do ovog mesta. Jedinica poveća brojač, a nula ga vrati na 0. Kad se niz prekine, njegova dužina se uporedi sa najvećom.",
    pro: "Jedan prolaz i dva broja, čita se kao rečenica", con: "Rekord se beleži na dva mesta u kodu, i ono posle petlje se lako zaboravi",
    why: [["Prednost", "Radi i nad brojevima koji stižu jedan po jedan."], ["Mana", "Bez poslednjeg reda greši kad se podaci završe jedinicom."]],
    frames({ a }) {
      const f = []; let run = 0, best = 0, told = false;
      f.push({ at: -1, run, best, hl: ["let (mut run, mut best) = (0, 0);"], say: `${code("run")} je dužina niza koji se završava na poslednjem pročitanom mestu, a ${code("best")} najveća do sada zabeležena. Na početku su obe 0.` });
      a.forEach((x, i) => {
        if (x) { run++; f.push({ at: i, run, best, hl: ["run += 1;"], say: `Jedinica: niz je sada dug ${run}.${told ? "" : (told = true, ` Rekord je i dalje ${best}, jer se beleži tek kad se niz završi.`)}` }); return; }
        const old = run, better = run > best; best = Math.max(best, run); run = 0;
        f.push({ at: i, run, best, cut: true, better, hl: ["best = best.max(run);", "run = 0;"], say: old ? `Nula prekida niz od ${old}${better ? `, a to je nov rekord` : `, a rekord ${best} ostaje`}. Brojač se vraća na 0.` : "Još jedna nula. Brojač je već 0, pa se ništa ne menja." });
      });
      const last = run, better = run > best; best = Math.max(best, run);
      f.push({ at: a.length, run, best, answer: [best], better, hl: ["    best.max(run)"], say: `Kraj podataka. ${last ? `Niz od ${last} nije prekinula nula, pa se tek sada poredi sa rekordom${better ? ", i obara ga" : ""}.` : "Poslednji broj je bio nula, pa nema niza koji čeka."} Odgovor je <b>${best}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const span = [f.at + 1 - f.run, f.run];
      return [...head(`mesto: ${f.at < 0 ? "–" : f.at < a.length ? f.at : "kraj"}`, f.cut ? "nula" : f.answer ? "gotovo" : f.at < 0 ? "početak" : "jedinica"),
        ...row(a, (i, x) => (f.answer ? (inside(i, LONGEST(a)) ? "found" : "dim") : i > f.at ? (x ? "idle" : "ghost") : i === f.at && f.cut ? "compare" : inside(i, span) ? "active" : "dim")),
        label("rl", 250, 178, "run", { anchor: "middle" }), mark.cell("run", 215, 190, 70, 46, f.run, { size: 20, state: f.cut ? "compare" : f.run ? "active" : "idle" }),
        label("bl", 510, 178, "best", { anchor: "middle" }), mark.cell("best", 475, 190, 70, 46, f.best, { size: 20, state: f.better || f.answer ? "found" : "seen" })];
    },
    article: [
      ["Ideja", `<p>Umesto pitanja „koliko jedinica počinje ovde“, postavlja se „koliko ih se ovde <b>završava</b>“. Na to pitanje se odgovara iz prethodnog mesta, u jednom koraku: za jedan više ako je jedinica, nula ako nije.</p>`],
      ["Zašto je tačno", `<p>Posle svakog koraka ${code("run")} je tačno dužina niza jedinica koji se završava na tom mestu. Svaki niz se završava ili nulom ili krajem podataka. U prvom slučaju se njegova puna dužina poredi u grani ${code("else")}, u drugom posle petlje. Nijedan niz zato nije propušten.</p>`],
      ["Srodno sa Kadaneovim algoritmom", `<p>${concept("kadaneov-algoritam", "Kadaneov algoritam")} za najveći zbir dela radi isto: pamti najbolje što se završava na ovom mestu, a loš početak odbaci. Ovde je pravilo odbacivanja jednostavnije, jer nula briše sve.</p>`],
      ["Radi i uživo", `<p>Svaki broj se pogleda jednom i više nije potreban. Zato isti kod broji uzastopne uspehe u toku događaja koji se ne čuvaju. Ako trenutno stanje mora da se zna u svakom trenutku, vraća se ${code("best.max(run)")}, a ne samo ${code("best")}.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `<ul><li><code>for x in nums</code> uzima niz po vrednosti, i na kraju ga oslobodi.</li><li>Iako piše ${code("if")}, u merenju ovaj kod na dugačkom nizu za slučajne nule traje isto koliko i za same jedinice. Prevodilac je granu pretvorio u izbor vrednosti. O tome je sledeće rešenje.</li></ul>`],
    ],
  };

  // ---------- 3. bez grananja ----------
  const bits = (v) => (v & 255).toString(2).padStart(8, "0");
  const branchless = {
    id: "bez_grananja", tab: "3. Bez grananja", name: "Brojač sa maskom", file: "branchless", best: true, technique: ["Bit manipulation", "Counting"], title: "Isti brojač, bez pitanja", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Pitanje „da li je jedinica“ zamenjuje jedna operacija nad bitovima. Od broja <code>x</code> se napravi maska <code>-x</code>: za 1 su to sve jedinice, za 0 sve nule. Operacija <code>&amp;</code> zatim ili ostavi brojač kakav jeste ili ga obriše.",
    pro: "Isti posao za svaki broj, ma kakvi bili podaci, i rekord se beleži na jednom mestu", con: "Oslanja se na to da su u nizu samo 0 i 1",
    why: [["Zašto je izabrano", "Trajanje zavisi samo od dužine niza, a ne od rasporeda nula. Od dva brojača je brži, i to na svakom merenom rasporedu od 100 brojeva naviše."], ["Gde nije najbolje", "Na dugačkom nizu sa retkim nulama je preskakanje višestruko brže, jer većinu brojeva i ne pročita."]],
    frames({ a }) {
      const f = []; let run = 0, best = 0;
      const told = {};
      f.push({ at: -1, run, best, hl: ["let (mut run, mut best) = (0, 0);"], say: `Ista dva broja kao u prethodnom rešenju. Drugačije je samo kako se nula obradi.` });
      a.forEach((x, i) => {
        const plus = run + 1; run = plus & -x; const better = run > best; best = Math.max(best, run);
        const first = !told[x]; told[x] = true;
        f.push({ at: i, x, plus, run, best, better, hl: ["run = (run + 1) & -x;", ...(better ? ["best = best.max(run);"] : [])], say: x
          ? `${first ? `${code("-1")} se u računaru zapisuje kao sve jedinice, pa ${code("&")} propušta svaki bit. ` : ""}Brojač prelazi sa ${plus - 1} na ${plus}${better ? ", i to je nov rekord" : `, a rekord je ${best}`}.`
          : `${first ? `Od nule je maska opet nula, pa ${code("&")} obriše sve bitove. ` : ""}${plus} se izračuna, ali maska ga briše: brojač je 0. Rekord je ${best}.` });
      });
      f.push({ at: a.length, run, best, answer: [best], hl: ["fn find_max_consecutive_ones"], say: `Odgovor je <b>${best}</b>. Posle petlje nema šta da se doda: rekord je proveravan u svakom koraku, pa se ni niz do samog kraja ne gubi.` });
      return f;
    },
    draw(f, { a }) {
      const m = [...head(`best: ${f.best}`, `run: ${f.run}`), ...row(a, (i, x) => (f.answer ? (inside(i, LONGEST(a)) ? "found" : "dim") : i > f.at ? (x ? "idle" : "ghost") : i === f.at && !f.x ? "compare" : inside(i, [f.at + 1 - f.run, f.run]) ? "active" : "dim"))];
      if (f.x == null) return [...m, note(230, f.answer ? `odgovor: ${f.best}` : "run = (run + 1) & -x")];
      const line = (key, y, name, v, state) => [label(key + "l", 250, y + 23, name, { anchor: "end" }), mark.cell(key + "b", 270, y, 150, 34, bits(v), { size: 18, state }), label(key + "v", 440, y + 23, `= ${v}`)];
      return [...m, ...line("p", 178, "run + 1", f.plus, "idle"), ...line("m", 222, "-x", -f.x, f.x ? "seen" : "compare"), ...line("r", 274, "posle &", f.run, f.better ? "found" : f.x ? "active" : "compare")];
    },
    article: [
      ["Ideja", `<p>Ceo broj u računaru ima 32 bita, a minus jedan se zapisuje tako što su svi bitovi 1. Zato je ${code("v & -1")} uvek ${code("v")}, a ${code("v & 0")} uvek nula. Podatak je već 0 ili 1, pa od njega maska nastaje samo promenom znaka. Na slici je poslednjih osam bitova. Vidi ${concept("operacije-nad-bitovima", "operacije nad bitovima")}.</p>`],
      ["Šta je predviđanje grananja", `<p>Procesor počinje sledeće naredbe pre nego što završi prethodne. Kad naiđe na skok, pogodi kuda će, i nastavi. Promašaj znači da se urađeno baca, što košta petnaestak taktova. Same jedinice ili same nule su lake za pogađanje. Slučajne nule i jedinice nisu: tu je svaki drugi pokušaj promašaj. Šire objašnjenje je na stranici ${concept("pretraga-bez-grananja", "Pretraga bez grananja")}.</p>`],
      ["Zar i prethodno rešenje nema grananje?", `<p>U izvornom kodu ima, a u prevedenom ga prevodilac ovde ukloni, pa ni ono ne zavisi od rasporeda. Vidi se u tabeli poređenja: za 100.000 brojeva slučajne nule i same jedinice traju približno isto. To međutim nije obećano. Dovoljno je da se u granu doda neki veći posao, i skok se vrati. Ovde ga nema ni u izvornom kodu.</p><p>Kako izgleda kad grananje stvarno ostane, pokazuje podela po nulama, opisana u poređenju: na slučajnom nizu je višestruko sporija nego na samim jedinicama.</p>`],
      ["Zašto je brže od prethodnog", `<p>Svaki novi ${code("run")} zavisi od prethodnog, pa se ti koraci ne mogu raditi uporedo. Važno je zato koliko traje jedan korak u tom lancu: ovde su to jedno sabiranje i jedno ${code("&")}. Koliko je razlika, piše u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: isti niz operacija za svaki broj. <b>Memorija, O(1)</b>.</p>`],
      ["Kada ne uzeti ovo", `<p>Kad podaci nisu već 0 i 1. Tada se uslov prvo pretvori u broj, <code>i32::from(uslov)</code>. Ako čitljivost znači više od brzine, običan brojač je bolji.</p>`],
      ["Detalji u Rustu", `<ul><li>Umesto maske može i množenje, ${code("(run + 1) * x")}. Isti rezultat, ali množenje na ovom procesoru traje duže od ${code("&")}.</li><li>Prioritet: ${code("&")} se računa posle znaka minus, pa ${code("-x")} ne traži zagrade, dok ${code("(run + 1)")} stoji u njima radi čitljivosti.</li></ul>`],
    ],
  };

  // ---------- 4. preskakanje ----------
  const jump = {
    id: "preskakanje", tab: "4. Preskakanje", name: "Preskakanje", file: "jump", technique: ["Sliding window"], title: "Čitaj otpozadi, i samo ono što može da obori rekord", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Kad je rekord <code>best</code>, zanima samo niz od bar <code>best + 1</code> jedinica. Gleda se prozor baš te širine, i to <b>otpozadi</b>. Prva nula na koju se naiđe poništava svaki početak pre sebe, pa se skače iza nje.",
    pro: "Što je rekord duži, to su skokovi veći; na dugačkom nizu sa retkim nulama pročita se samo mali deo", con: "Mora da ima ceo niz u memoriji, a kad su svi nizovi jedinica kratki, skače malo i mnogo pogađa",
    why: [["Prednost", "Jedino rešenje koje ne mora da pročita svaki broj."], ["Mana", "Na dugačkom nizu gde su najviše dve jedinice zaredom je sporije od oba brojača."]],
    frames({ a }) {
      const n = a.length, f = [], seen = new Set(); let start = 0, best = 0, count = 0, toldSkip = false;
      const snap = (o) => f.push({ best, count, seen: [...seen], ...o });
      snap({ hl: ["let (mut start, mut best) = (0, 0);"], title: "početak", note: "rekord je 0, prozor ima jedno mesto", say: "Rekord je 0, pa ga obara već jedna jedinica. Prozor zato na početku ima jedno mesto." });
      while (start + best < n) {
        const l = start, r = start + best; let z = r;
        while (z >= l && a[z]) { seen.add(z); z--; count++; }
        if (z >= l) {
          seen.add(z); count++;
          const free = [...Array(z - l).keys()].map((k) => k + l).filter((k) => !seen.has(k));
          snap({ win: [l, r], zero: z, title: `prozor ${l}–${r}`, note: `skok na mesto ${z + 1}`, hl: ["if let Some(zero) = window.iter().rposition(|&x| x == 0)", "start += zero + 1;"], say: `Za nov rekord treba ${ones(best + 1)}, od ${l} do ${r}. Otpozadi se nailazi na nulu na mestu ${z}. ${z > l ? `Svaki niz te dužine koji počinje od ${l} do ${z} bi je sadržao, pa se skače na ${z + 1}.` : `Sledeći mogući početak je ${z + 1}.`}${free.length ? ` ${plural(free.length, "Mesto", "Mesta", "Mesta")} ${free.join(", ")} ${plural(free.length, "nije ni pročitano", "nisu ni pročitana", "nisu ni pročitana")}.${toldSkip ? "" : (toldSkip = true, " Šta je tamo, više nije važno.")}` : ""}` });
          start = z + 1;
        } else {
          const need = best + 1; best++;
          while (start + best < n && a[start + best]) { seen.add(start + best); best++; count++; }
          const end = start + best < n; if (end) { seen.add(start + best); count++; }
          snap({ win: [start, start + best - 1], good: true, title: `prozor ${l}–${r}`, note: `rekord: ${best}`, hl: ["while nums.get(start + best) == Some(&1)", "start += best + 1;"], say: `Prozor od ${need} ${plural(need, "mesta", "mesta", "mesta")} je ceo od jedinica, pa rekord pada. Niz se odmah produži dokle ide${best > need ? `, do dužine ${best}` : ", ali dalje ne može"}. ${end ? `Na mestu ${start + best} je nula, pa se nastavlja iza nje.` : "Tu je i kraj podataka."}` });
          start += best + 1;
        }
      }
      const rest = n - start;
      snap({ answer: [best], title: "gotovo", note: `odgovor: ${best}`, hl: ["while start + best < nums.len()"], say: `${rest > 0 ? `Od mesta ${start} do kraja ${plural(rest, "je", "su", "je")} još ${rest} ${plural(rest, "mesto", "mesta", "mesta")}, a za nov rekord treba ${best + 1}. ` : ""}Odgovor je <b>${best}</b>, uz ${reads(count)} za ${n} ${plural(n, "broj", "broja", "brojeva")}.${seen.size < n ? " Isprekidana mesta nisu pročitana nijednom." : ""}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = [...head(`rekord: ${f.best}`, `čitanja: ${f.count}`)];
      if (f.win) m.push(mark.cell("win", left(f.win[0], n) - 3, Y - 3, (f.win[1] - f.win[0] + 1) * PITCH - GAP + 6, S + 6, "", { state: f.good ? "found" : "active" }));
      m.push(...row(a, (i) => (f.answer ? (inside(i, LONGEST(a)) ? "found" : f.seen.includes(i) ? "dim" : "ghost") : i === f.zero ? "compare" : f.good && i >= f.win[0] && i <= f.win[1] ? "found" : f.win && i >= f.win[0] && i <= f.win[1] ? (f.seen.includes(i) ? "seen" : "ghost") : f.seen.includes(i) ? "dim" : f.win && i < f.win[0] ? "ghost" : "idle")));
      return [...m, label("title", W / 2, 188, f.title, { anchor: "middle" }), note(222, f.note)];
    },
    article: [
      ["Ideja", `<p>Brojač ne ume da iskoristi rekord: i kad je najduži niz već hiljadu, čita svaki broj. Ovde se umesto toga postavlja pitanje: može li <b>od ovog mesta</b> da počne niz duži od rekorda? Za to mora da bude jedinica i na najdaljem mestu prozora. Zato se prvo gleda ono.</p>`],
      ["Zašto otpozadi", `<p>Nula na poslednjem mestu prozora poništava sve početke u njemu odjednom, a nula na prvom samo jedan. Otpozadi se prvo nailazi na nulu koja daje najveći skok. Isti razlog ima i poznato traženje reči u tekstu po Bojeru i Muru, koje takođe poredi od kraja reči i preskače delove teksta.</p>`],
      ["Zašto se ništa ne propušta", `<p>Neka je u prozoru od s do s + best poslednja nula na mestu z. Niz duži od rekorda koji počinje na bilo kom mestu od s do z ide bar do s + best, pa sadrži z. To nije niz jedinica. Prvi početak koji ostaje je z + 1, i tu se nastavlja.</p>`],
      ["Zašto je i dalje O(n) u najgorem slučaju", `<p>Posle skoka iza nule z, mesta od z + 1 do starog kraja prozora su pročitana, i na njima su same jedinice. Novi prozor se opet čita od svog kraja. Ako je u novom delu nula, do starog dela se i ne stiže. Ako nije, ceo prozor je od jedinica i rekord pada, pa se stari deo pročita još jednom, i zatim se skoči iza celog niza. Zato se svako mesto pročita najviše dvaput.</p>`],
      ["Kad skače, a kad ne", `<p>Ako je najduži niz dug L, a nule nisu retke, čita se nekoliko brojeva po skoku od oko L mesta. Kod samih jedinica rekord raste do kraja, i sve se pročita jednom. Kod samih nula je rekord 0, prozor ima jedno mesto, i nema šta da se preskoči.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u najgorem slučaju, a često mnogo manje. <b>Memorija, O(1)</b>, ali niz mora da bude dostupan ceo, jer se čita unapred. Nad tokom ne radi.</p>`],
      ["Detalji u Rustu", `<ul><li><code>rposition</code> traži zdesna, a vraća mesto brojano sleva: ${concept("rposition", "rposition")}.</li><li><code>nums.get(start + best) == Some(&amp;1)</code> objedinjuje dva pitanja, da li mesto postoji i da li je tamo jedinica: ${concept("get", "get")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 485, title: "Max Consecutive Ones", difficulty: "Lako", url: "https://leetcode.com/problems/max-consecutive-ones/",
    meta: {
      date: "2026-12-30",
      card: "najduzi-deo",
      summary: "Koliko najviše jedinica stoji zaredom u nizu nula i jedinica.",
      topics: ["Array"],
      techniques: ["Bit manipulation", "Brute force", "Counting", "Grouping consecutive runs", "Sliding window"],
      structures: ["Vec"],
      rust: ["get", "if let", "rposition", "Slice", "take_while"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Nekoliko nizova", values: { a: "1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1" } },
        { label: "LeetCode 1: najduži na kraju", values: { a: "1, 1, 0, 1, 1, 1" } },
        { label: "LeetCode 2", values: { a: "1, 0, 1, 1, 0, 1" } },
        { label: "Dug niz, pa veliki skokovi", values: { a: "1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1" } },
        { label: "Sve jedinice", values: { a: "1, 1, 1, 1, 1, 1" } },
        { label: "Sve nule", values: { a: "0, 0, 0, 0" } },
        { label: "Jedan broj", values: { a: "1" } },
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
      /** Nezavisno od scena: najduži komad teksta između nula. */
      valid: ({ a }, [ans]) => ans === Math.max(...a.join("").split("0").map((t) => t.length)),
    },
    scenes: [task, brute, counter, branchless, jump],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajno 0 ili 1"], ["rare", "nula na svakih sto"], ["short", "najviše dve jedinice zaredom"], ["ones", "same jedinice"], ["zeros", "same nule"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz. „Nula na svakih sto“: u proseku, na slučajnim mestima. „Najviše dve jedinice zaredom“: između nula je slučajno jedna ili dve. U vreme ulazi i oslobađanje niza, jednako za sva rešenja. Od svakog mesta za 100.000 samih jedinica nije mereno.",
      verdictTitle: "Izabrano: brojač sa maskom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, kinds = { random: "slučajno", rare: "retke nule", short: "najviše dve jedinice", ones: "same jedinice", zeros: "same nule" }, names = { brute_force: "od svakog mesta", counter: "brojač", jump: "preskakanje" };
        const mine = Object.keys(kinds).map((l) => at(l, N).branchless), R = at("random", N), Q = at("rare", N), H = at("short", N), O = at("ones", N), O4 = at("ones", 10000);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.branchless * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.branchless)}`)));
        return `<p>O(n) vremena, jedan prolaz i dva broja u memoriji. Za ${num(N)} brojeva mu treba od ${t(Math.min(...mine))} do ${t(Math.max(...mine))}, na svih pet rasporeda.</p>
        <ul><li><b>Zašto ne od svakog mesta:</b> O(n²). Za 10.000 samih jedinica traje ${t(O4.brute_force)}, prema ${t(O4.branchless)}.</li>
        <li><b>Zašto ne običan brojač:</b> razlika je mala, a ideja ista. Za ${num(N)} slučajnih brojeva je sporiji ${x(R.counter, R.branchless)} puta. Ako je čitljivost važnija, slobodno uzmi njega.</li>
        <li><b>Zašto ne preskakanje:</b> njegova brzina zavisi od podataka. Za ${num(N)} brojeva sa retkim nulama je ${x(Q.branchless, Q.jump)} puta <b>brže</b> od izabranog, na slučajnim ${x(R.branchless, R.jump)} puta. Kad su najviše dve jedinice zaredom, sporije je ${x(H.jump, H.branchless)} puta. Uz to ne radi nad brojevima koji stižu jedan po jedan.</li>
        <li><b>Koliko košta pravo grananje:</b> podela po nulama gotovom metodom <code>split</code> traje ${t(R.split)} na slučajnom nizu, a ${t(O.split)} na samim jedinicama, za istih ${num(N)} brojeva.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>
        <p>Izbor bi bio drugačiji kad bi se unapred znalo da je niz ceo u memoriji, dugačak i sa retkim nulama: tada preskakanje.</p>`;
      },
      article: [
        ["Šta procesor radi", `
          <table><thead><tr><th>rešenje</th><th>brojeva se pročita</th><th>šta mora da pogađa</th></tr></thead><tbody>
          <tr><td>od svakog mesta</td><td>do n² / 2</td><td>gde je sledeća nula, za svaki početak</td></tr>
          <tr><td>brojač</td><td>n</td><td>ništa, dok prevodilac ukloni granu</td></tr>
          <tr><td>brojač sa maskom</td><td>n</td><td>ništa</td></tr>
          <tr><td>preskakanje</td><td>od malog dela n do 2n</td><td>gde je nula u svakom prozoru</td></tr></tbody></table>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Podaci stižu uživo, ili uslov nije gotov broj:</b> običan brojač. Kartica <i>najduzi-deo</i> ga nudi kao <code>longest_streak</code>, i vraća i mesto, a ne samo dužinu.</li>
          <li><b>Dugačak niz u memoriji, prekidi retki:</b> preskakanje.</li>
          <li><b>Podaci su u bazi:</b> grupisanje po razlici rednih brojeva, kao u ${problem("0180", "consecutive_numbers", "zadatku 180")}.</li></ul>`],
        ["Od nule prekida do k prekida", `
          <p>Ovde nijedna nula nije dozvoljena, pa nula briše sve pre sebe i dovoljan je jedan broj. Čim je jedna dozvoljena, ono pre nje i dalje vredi, i treba pamtiti više. ${problem("0487", "max_consecutive_ones_2", "Zadatak 487")} to radi za jednu nulu, a isti ${concept("klizni-prozor", "klizni prozor")} važi za bilo koji broj dozvoljenih prekida.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podela po nulama:</b> <code>nums.split(|&amp;x| x == 0).map(&lt;[i32]&gt;::len).max()</code>. Isto grupisanje kao kod brojača, u jednom redu (${concept("split", "split")}). Merena je. Kraj svakog komada je mesto na kom procesor pogađa, pa je na slučajnom nizu znatno sporija od brojača. Na samim jedinicama i na retkim nulama nema šta da se pogreši, i tu je u merenju od 1.000 brojeva naviše brža i od izabranog.</li>
          <li><b>Tekst.</b> Niz se spoji u tekst i podeli po znaku 0. Isto, uz još jednu kopiju podataka.</li>
          <li><b>Klizni prozor sa nula dozvoljenih nula.</b> Radi, ali levi kraj uvek skoči iza poslednje nule, a to je brojač zapisan drugačije.</li>
          <li><b>Bitovi zbijeni u reč.</b> Ako su podaci već po 64 u jednom broju, ${code("x & (x << 1)")} svaki niz jedinica skrati za jednu, i broj krugova do nule je odgovor za tu reč. Ovde su podaci razdvojeni brojevi, pa bi prvo morali da se spakuju. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
