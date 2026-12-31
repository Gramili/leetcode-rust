// Counting and radix sort: brojanje, cifre od najniže i cifre od najviše. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 50, P = 68, AREA = 100;
  const left = (i, n) => AREA + (W - 20 - AREA - (n * P - (P - S))) / 2 + i * P;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const numbersOf = (n) => count(n, "broj", "broja", "brojeva");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const algo = (page, text) => `<a href="../${page}/index.html">${text}</a>`;
  const P164 = "../../problems/leetcode_0164_maximum_gap/index.html", P75 = "../../problems/leetcode_0075_sort_colors/index.html";
  // Jednaki brojevi dobijaju slova a, b, c po redosledu na ulazu, da se vidi da li ga zadržavaju.
  const items = (nums) => nums.map((v, id) => {
    const same = nums.filter((x) => x === v).length > 1;
    return { v, id, t: same ? `${v}${"abcdefghi"[nums.slice(0, id).filter((x) => x === v).length]}` : String(v) };
  });
  const stable = (a) => [...a].sort((x, y) => x.v - y.v || x.id - y.id);
  const names = (a) => a.map((x) => x.t).join(", ");
  const list = (a) => a.map((x) => code(x.t)).join(", ");
  const NAMES = ["jedinice", "desetice", "stotine"], BY = ["jedinicama", "deseticama", "stotinama"];
  const digitsOf = (nums) => String(Math.max(...nums)).length;
  const digit = (v, d) => Math.floor(v / 10 ** d) % 10;

  // ---------- 0. zadatak ----------
  const AX = 270, X0 = 110, X1 = 720;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj sam zna svoje mesto: onoliko koliko ima manjih", height: 326,
    lead: "Dat je niz zapisa sa <b>celobrojnim ključem</b>. Poređaj ih od najmanjeg ključa do najvećeg, a jednake ostavi redom kojim su stigli. Da li je za to uopšte potrebno porediti ih međusobno?",
    article: [
      ["Zadatak svojim rečima", `
        <p>Isti je posao kao kod ${algo("merge_sort", "Merge sort")} i ${algo("quicksort", "Quicksort")}, ali se o ulazu zna nešto više. Tamo se od vrednosti traži samo da umeju da se uporede. Ovde su ključevi celi brojevi: godina, ocena, poštanski broj, vreme u sekundama, cena u parama.</p>
        <p>Uz ključ obično ide i ostatak zapisa. Zato nije svejedno koji je od dva jednaka prvi, i zato rešenja primaju funkciju koja iz zapisa vadi ključ, kao ${code("sort_by_key")}.</p>`],
      ["Ključno zapažanje", `
        <p>Pogledaj samo jedan broj i prebroj koliko ima manjih od njega. Ako ih je pet, u uređenom nizu je tačno pet mesta ispred, dakle on ide na mesto 5. Ništa drugo ne treba znati: ni ko su ti manji, ni kojim su redom.</p>
        <p>Kad ima jednakih, dodaju se i oni jednaki koji su stigli ranije. Tako svaki zapis dobije svoje mesto, različito od svih ostalih.</p>
        <p>Uređivanje je time postalo <b>prebrojavanje</b>. A prebrojati se može i bez poređenja, jer je vrednost istovremeno i adresa: broj 217 poveća brojač 217, i gotovo.</p>`],
      ["Zašto se time obilazi granica n log n", `
        <p>Ko samo poredi, iz svakog poređenja dobije odgovor „da“ ili „ne“. Osam različitih brojeva ima 40.320 mogućih redosleda, a svaki odgovor u najboljem slučaju odbaci polovinu, pa mu treba bar 16 poređenja. Odatle potiče O(n log n).</p>
        <p>Ovde se ne pita „da ili ne“, nego se jednim čitanjem dobije cela cifra: jedan od 256 ishoda. Granica se odnosi na poređenja, a njih nema.</p>`],
      ["Šta je cena", `
        <p>Brojača mora da bude koliko i mogućih vrednosti. Za ocene od 1 do 5 je to ništa. Za brojeve do milijarde je to milijardu brojača, i onda kad brojeva ima osam. Dva rešenja posle prvog postoje samo zato da taj problem reše: broj se podeli na cifre, a svaka cifra ima malo mogućnosti.</p>`],
    ],
    frames({ nums }) {
      const a = items(nums), n = a.length, f = [], end = stable(a), rank = new Map(end.map((x, i) => [x.id, i]));
      const distinct = new Set(nums).size, lo = Math.min(...nums), hi = Math.max(...nums), range = hi - lo + 1;
      const pick = end[Math.floor(n / 2)], smaller = a.filter((x) => x.v < pick.v), before = a.filter((x) => x.v === pick.v && x.id < pick.id);
      f.push({ row: a, say: `${n} ${plural(n, "zapis", "zapisa", "zapisa")}, vidi se samo ključ. ${distinct < n ? "Jednaki nose slova po redosledu dolaska. " : ""}Gde će u uređenom nizu biti ${code(pick.t)}?` });
      f.push({ row: a, pick, smaller, before, say: `Manjih od ${code(pick.v)} ima ${smaller.length}${before.length ? `, a ${before.length === 1 ? "jedan jednak je" : `jednakih je ${before.length}`} stiglo ranije`.replace("jednak je stiglo", "jednak je stigao") : ""}. Toliko njih mora da stoji ispred, pa je njegovo mesto tačno <b>${smaller.length + before.length}</b>. Kojim su redom oni sami, nije važno.` });
      f.push({ row: a, ranks: rank, say: `Isto važi za svakog: mesto je broj manjih, plus jednaki koji su stigli ranije. Uređivanje je time postalo <b>prebrojavanje</b>. Ali ako se svaki broj poredi sa svakim, to je n² poređenja.` });
      f.push({ row: a, ranks: rank, axis: true, pick, say: `Zato brojeve stavimo na osu, svaki na svoju vrednost. Za to nije trebalo nijedno poređenje, a manji od ${code(pick.v)} su prosto svi levo od njega. <b>Vrednost je već adresa.</b>` });
      f.push({ row: a, ranks: rank, axis: true, full: true, say: range > 3 * n
        ? `Ali osa ima ${range} ${plural(range, "mesto", "mesta", "mesta")}, od ${lo} do ${hi}, a zauzeto je samo ${distinct}. Prolazak kroz nju košta i kad je skoro prazna, a za brojeve do milijarde bi bila predugačka.`
        : `Osa ima svega ${range} ${plural(range, "mesto", "mesta", "mesta")}, od ${lo} do ${hi}, za ${numbersOf(n)}. Ovako uzak raspon je najbolji mogući ulaz. Za brojeve do milijarde bi osa bila predugačka.` });
      f.push({ row: end, done: true, answer: names(end), say: `Cilj: svaki na svom mestu, jednaki redom kojim su stigli. Prvo rešenje pravi celu osu, a druga dva umesto nje koriste kratke ose, po jednu za svaku <b>cifru</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [label("rl", 20, 69, "ključevi")], lo = Math.min(...nums), hi = Math.max(...nums);
      f.row.forEach((x, i) => m.push(mark.cell("e" + x.id, left(i, n), 44, S, 40, x.t, { size: 17, state: f.done ? "found" : x === f.pick ? "active" : f.smaller?.includes(x) || (f.axis && f.pick && x.v < f.pick.v) ? "seen" : f.before?.includes(x) ? "compare" : "idle" })));
      if (f.smaller) m.push(mark.text("sum", W / 2, 140, `manjih: ${f.smaller.length}, jednakih pre njega: ${f.before.length}`, { anchor: "middle", cls: "strong", size: 17 }));
      if (f.ranks) { m.push(label("ml", 20, 129, "mesto")); f.row.forEach((x, i) => m.push(mark.cell("r" + x.id, left(i, n), 108, S, 32, f.ranks.get(x.id), { size: 16, state: "found" }))); }
      if (f.done) f.row.forEach((x, i) => m.push(label("i" + i, left(i, n) + S / 2, 106, String(i), { anchor: "middle" })));
      if (f.axis) {
        const at = (v) => (hi === lo ? (X0 + X1) / 2 : X0 + ((v - lo) / (hi - lo)) * (X1 - X0));
        m.push(label("al", 20, AX + 5, "osa"), mark.link("axis", X0 - 8, AX, X1 + 8, AX, {}));
        for (const v of new Set(nums)) m.push(mark.cell("a" + v, at(v) - 4, AX - 22, 8, 22, "", { over: true, state: f.pick ? (v === f.pick.v ? "active" : v < f.pick.v ? "seen" : "idle") : "found" }));
        if (f.pick) m.push(mark.text("ap", at(f.pick.v), AX - 34, String(f.pick.v), { anchor: "middle", cls: "strong", size: 16 }));
        if (f.full) m.push(mark.text("lo", X0, AX + 26, String(lo), { anchor: "middle", size: 14 }), ...(hi > lo ? [mark.text("hi", X1, AX + 26, String(hi), { anchor: "middle", size: 14 })] : []), mark.text("nn", W / 2 + 35, AX + 26, `mesta: ${hi - lo + 1}, zauzeto: ${new Set(nums).size}`, { anchor: "middle", cls: "strong", size: 15 }));
      }
      return m;
    },
  };

  // ---------- 1. brojanje ----------
  const counting = {
    id: "brojanje", tab: "1. Brojanje", name: "Brojanje po vrednosti", file: "counting", title: "Po jedan brojač za svaku vrednost u rasponu", height: 326,
    time: "O(n + k)", space: "O(n + k)",
    lead: "Prebroji koliko puta se javlja koja vrednost, zbirovima odredi gde počinje svaka, pa zapise prepiši redom na njihova mesta.",
    pro: "Dva kratka prolaza i nijedno poređenje; kad je raspon mali a zapisa mnogo, brže od svega ostalog", con: "Memorija i vreme rastu sa rasponom k, a ne sa brojem zapisa: jedan zalutali veliki ključ ga pokvari",
    article: [
      ["Ideja", `
        <p>Osa iz zadatka postaje niz brojača. Prvi prolaz kaže koliko ima koje vrednosti. Zatim se brojači saberu sleva nadesno, i svaki dobije novo značenje: ne „koliko nas je“, nego „koliko ima manjih od nas“. A to je baš početno mesto. Treći prolaz prepiše zapise.</p>
        <p>Sabiranje sleva nadesno su obični ${algo("prefix_sums", "prefiksni zbirovi")}.</p>`],
      ["Zašto se zapisi prepisuju, a ne ispisuju brojači", `
        <p>Za gole brojeve može i kraće: ispiši tri dvojke, pa pet trojki, kao u zadatku <a href="${P75}#brojanje">Sort Colors</a>. Ali tada ostanu samo vrednosti. Ako uz ključ ide ime ili adresa, brojač ne zna čije su. Početna mesta rade za bilo kakav zapis, a treba ih i sledećem rešenju.</p>`],
      ["Zašto jednaki ostaju redom", `
        <p>Ulaz se čita sleva nadesno, a svaka vrednost troši svoja mesta takođe sleva nadesno. Ko je prvi stigao, prvi uzme mesto. Dovoljno je da se jedan od ta dva smera okrene, i jednaki bi se okrenuli.</p>`],
      ["Gde pada: raspon", `
        <p>Vreme je ${code("n + k")}, gde je ${code("k")} raspon od najmanje do najveće vrednosti. Za 8 zapisa i raspon od 50 miliona pravi se 50 miliona brojača od po 8 bajtova, dakle 400 MB, i svaki se bar jednom pročita i upiše. Merenje to pokazuje surovo: vreme određuje raspon, a broj zapisa ga jedva pomera.</p>
        <p>Najgore je što to može da izazove <b>jedan</b> zapis. Hiljadu zapisa sa godinama od 1950. do 2026. ima raspon od svega 77. Doda li se jedna pogrešno uneta godina 20260, raspon skoči na preko 18.000. Zato se u stvarnom kodu raspon prvo proveri, pa se tek onda bira postupak.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n + k), memorija O(n + k).</b> Za n = 100.000 i 1.000 mogućih vrednosti to je oko 300.000 jednostavnih koraka, a uređivanje poređenjem ima oko 1,7 miliona poređenja. Kad je k mnogo veće od n · log₂ n, prednosti više nema.</p>`],
      ["Zamke", `
        <ul><li><b>Pomeren indeks.</b> Zbir <b>do</b> neke vrednosti, sa njom, daje mesto iza poslednjeg, a ne prvo. Kod broji u ${code("slot + 1")}, pa posle sabiranja ${code("start[s]")} obuhvata samo manje.</li>
        <li><b>Negativni ključevi.</b> Indeks je ${code("ključ − najmanji")}, pa sam od sebe kreće od nule.</li>
        <li><b>Prelivanje.</b> Razlika između najvećeg i najmanjeg ${code("i32")} ne staje u ${code("i32")}. ${concept("abs-diff", "abs_diff")} vraća ${code("u32")}, i tamo staje uvek.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let Some(min) = … else { return }")} pokriva prazan niz, jer ${code("min")} tada nema šta da vrati; vidi ${concept("let-else", "let-else")}.</li>
        <li>${code("impl Fn(&amp;T) -&gt; i32")} je funkcija koja vadi ključ. Za gole brojeve je to ${code("|x| *x")}.</li>
        <li>Upis ide pravo u ${code("v")}, pa čitanje mora iz kopije. ${code("T: Copy")} je tu da bi se zapisi smeli prepisivati.</li></ul>`],
    ],
    frames({ nums }) {
      const a = items(nums), n = a.length, f = [], lo = Math.min(...nums), hi = Math.max(...nums), range = hi - lo + 1;
      const values = [...new Set(nums)].sort((x, y) => x - y), have = new Map(values.map((v) => [v, nums.filter((x) => x === v).length]));
      const start = new Map(), out = Array(n).fill(null), told = {};
      let sum = 0;
      for (const v of values) { start.set(v, sum); sum += have.get(v); }
      const empty = range - values.length;
      f.push({ range, hl: ["let range = max.abs_diff(min) as usize + 1;"], say: `Najmanji ključ je ${lo}, najveći ${hi}. Brojača treba po jedan za svaku vrednost između njih: <b>${range}</b> za ${numbersOf(n)}.` });
      f.push({ range, cells: values.map((v) => [v, have.get(v)]), kind: "koliko", hl: ["start[slot(x) + 1] += 1;"], say: `Jedan prolaz kroz ulaz, i svaki ključ poveća svoj brojač. ${empty ? `Crtaju se samo zauzeti; još ${empty} ih je na nuli, a i oni moraju da se naprave i pročitaju.` : "Nijedan brojač nije ostao prazan: raspon je potpuno iskorišćen."}` });
      f.push({ range, cells: values.map((v) => [v, start.get(v)]), kind: "početak", hl: ["start[s] += start[s - 1];"], say: `Brojači se saberu sleva nadesno. Sada uz svaku vrednost piše koliko ima <b>manjih</b> od nje, a to je mesto na kom ona počinje.${values.length > 1 ? ` Ispred ${values[1]} je ${start.get(values[1])}, pa ${values[1]} kreće od mesta ${start.get(values[1])}.` : ""}` });
      a.forEach((x, i) => {
        const at = start.get(x.v);
        out[at] = x;
        start.set(x.v, at + 1);
        const again = a.slice(0, i).some((y) => y.v === x.v);
        f.push({ range, cells: values.map((v) => [v, start.get(v)]), kind: "sledeće", at: x.v, taken: i + 1, out: [...out], now: x, hl: ["v[*at] = *x;"], say: !i
          ? `Zapisi se čitaju redom sa ulaza. Za ${code(x.t)} piše ${at}, i on odmah ide tamo. Brojač se poveća, pa bi sledeći jednak dobio mesto iza njega.`
          : again && !told.same ? `${code(x.t)} je jednak nekom ranijem, a njegov brojač je već pomeren na ${at}. Zato staje <b>iza</b> njega: red dolaska je sačuvan.` : `${code(x.t)} ide na mesto ${at}.` });
        if (again) told.same = true;
      });
      f.push({ range, out: [...out], taken: n, done: true, answer: names(out), hl: ["pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {"], say: `Uređeno bez ijednog poređenja dva zapisa. Koraka je bilo oko ${n} + ${n} za zapise i ${range} za brojače. ${range > 4 * n ? "Skoro sav posao je otišao na <b>prazne</b> brojače." : "Raspon je mali, pa je ovo najkraći mogući put."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, a = items(nums), m = [label("rl", 20, 63, "ulaz"), mark.text("top", W - 20, 24, `brojača: ${f.range}`, { anchor: "end", cls: "strong", size: 15 }), label("ol", 20, 281, "izlaz")];
      a.forEach((x, i) => { if (!f.taken || i >= f.taken) m.push(mark.cell("e" + x.id, left(i, n), 40, S, 38, x.t, { size: 17, state: "idle" })); else m.push(mark.cell("t" + x.id, left(i, n), 40, S, 38, x.t, { size: 17, state: "dim" })); });
      if (f.cells) {
        m.push(label("cl", 20, 157, f.kind));
        f.cells.forEach(([v, c], k) => m.push(mark.cell("c" + v, left(k, f.cells.length), 136, S, 34, c, { size: 17, sub: String(v), state: v === f.at ? "active" : "seen" })));
      }
      for (let i = 0; i < n; i++) {
        const x = f.out?.[i];
        m.push(x ? mark.cell("e" + x.id, left(i, n), 256, S, 38, x.t, { size: 17, state: f.done ? "found" : x === f.now ? "active" : "seen" }) : mark.cell("g" + i, left(i, n), 256, S, 38, "", { state: "ghost" }));
        m.push(label("i" + i, left(i, n) + S / 2, 314, String(i), { anchor: "middle" }));
      }
      return m;
    },
  };

  // ---------- 2. od najniže cifre ----------
  const DH = 22, TOP = 34, CNT = 150, OUT = 222, CW = 62;
  /** Broj kao stubac cifara, najviša gore. `look(d)` daje stanje cifre d, gde je 0 najniža. */
  const column = (key, x, y, item, D, look) => Array.from({ length: D }, (_, k) => {
    const d = D - 1 - k;
    return mark.cell(`${key}_${d}`, x, y + k * (DH + 1), S, DH, digit(item.v, d), { size: 15, state: look(d) });
  });
  const lsd = {
    id: "najniza", tab: "2. Od najniže cifre", name: "Radix, od najniže cifre", file: "lsd", title: "Uredi po jedinicama, pa po deseticama, pa po stotinama", height: 326, best: true,
    time: "O(n)", space: "O(n)",
    lead: "Isto brojanje, ali po jednoj cifri odjednom, od najniže. Pošto svaki prolaz čuva red jednakih, na kraju je sve uređeno, a brojača nikad nema više od 256.",
    pro: "Vreme ne zavisi od rasporeda, a od raspona samo kroz broj prolaza; stabilno; na velikim nizovima brže od sortiranja iz biblioteke", con: "Drugi niz iste dužine, a na nekoliko stotina zapisa i manje brojači koštaju više od celog posla",
    article: [
      ["Ideja", `
        <p>Raspon je bio problem jer je broj do milijarde imao milijardu mogućnosti. Njegova jedna cifra ih ima deset. Zato se prethodno rešenje pusti po svakoj cifri posebno, i brojača je uvek malo.</p>
        <p>Na slici su cifre <b>decimalne</b>, jer se lako čitaju. U kodu je cifra jedan <b>bajt</b>: 256 mogućih umesto 10, a ključ od 32 bita ih ima četiri. Postupak je isti.</p>`],
      ["Zašto od najniže, kad je najviša važnija", `
        <p>Upravo zato što je najviša važnija, ide <b>poslednja</b>: ko poslednji uređuje, njegova reč važi. Posle prolaza po stotinama je sigurno uređeno po stotinama. A šta je sa brojevima iste stotine? O njima ovaj prolaz ne odlučuje ništa, samo ih ostavi u redu u kom ih je zatekao. A zatekao ih je uređene po deseticama i jedinicama.</p>
        <p>Zapisano kao tvrdnja: posle prolaza po cifri ${code("d")} niz je uređen po poslednjih ${code("d + 1")} cifara. Za dva broja sa različitom cifrom ${code("d")} to obezbeđuje sam prolaz. Za dva sa istom, obezbeđuju prethodni prolazi, jer ih ovaj nije zamenio.</p>`],
      ["Zamka: prolaz mora da bude stabilan", `
        <p>Cela tvrdnja visi o rečima „nije ih zamenio“. Pretposlednji kadar pokazuje šta bude kad poslednji prolaz istu cifru složi obrnutim redom: stotine su i dalje dobre, a unutar svake stotine se sve pokvarilo. Ranije uređivanje je bačeno.</p>
        <p>Zato se prolaz ne može zameniti sa ${code("sort_unstable_by_key")} po cifri, iako i on „uređuje po cifri“. Na malom primeru bez istih cifara greška se ne vidi. Ovde stabilnost nije dodatak, nego uslov da rezultat uopšte bude tačan.</p>`],
      ["Negativni brojevi", `
        <p>Posmatrano kao ${code("u32")}, −1 je najveći mogući broj, pa bi negativni završili iza pozitivnih. ${code("key(x) ^ i32::MIN")} okrene samo bit znaka: svi negativni dobiju nulu na vrhu, svi ostali jedinicu, a poredak unutar svake grupe ostane. Za brojeve sa decimalama treba malo više; vidi tab <a href="#dublje">Dublje</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n)</b> za ključ stalne širine: jedno čitanje za brojače, pa najviše četiri prolaza, a svaki pročita niz jednom i pređe 256 brojača. Tačnije je O(w · (n + 256)), gde je w broj bajtova ključa. Za ključ od 8 bajtova prolaza je do osam, i računica se menja.</p>
        <p><b>Memorija O(n)</b>, za drugi niz iste dužine. Gola ${code("sort_unstable")} je nema.</p>
        <p>Prolaz u kom svi imaju istu cifru se preskače. Za brojeve do milion je najviši bajt svuda nula, pa ostaju tri prolaza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Dva niza menjaju uloge kroz ${concept("mem-swap", "mem::swap")} nad pozajmicama ${code("from")} i ${code("to")}. Menjaju se samo pokazivači, ne i sadržaj.</li>
        <li>Posle neparnog broja prolaza rezultat je u pomoćnom nizu, pa se prepiše nazad. Kad se to zaboravi, funkcija radi samo za ulaze sa parnim brojem prolaza, i greška izgleda slučajno.</li>
        <li>Svi brojači se popune u <b>jednom</b> čitanju, pre prvog prolaza. To sme, jer prepisivanje menja samo red brojeva, a koliko puta se javlja koja cifra ostaje isto.</li>
        <li>${code("mem::replace(slot, next)")} u brojač upiše početno mesto, a vrati koliko ih je bilo. Iste ćelije tako prvo znače „koliko“, a zatim „gde“, bez drugog niza; vidi ${concept("mem-replace", "mem::replace")}.</li></ul>`],
      ["Gde se još sreće", `
        <p>Isti kod, primenjen na pitanje o razmacima, radi u zadatku <a href="${P164}#po_bajtovima">Maximum Gap</a>. Kraći oblik, bez preskakanja i bez zapisa uz ključ, je na stranici pojma ${concept("radiks-sortiranje", "Radiks sortiranje")}.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, D = digitsOf(nums), f = [], told = {};
      let from = items(nums), last = null, passes = 0;
      f.push({ from, d: -1, hl: ["(key(x) ^ i32::MIN).to_le_bytes();"], say: D > 1
        ? `Svaki broj je razložen na cifre, najviša je gore. Kreće se od <b>najniže</b>. U kodu je cifra jedan bajt, a ovde je decimalna, jer se lakše čita.`
        : `Svi brojevi imaju samo jednu cifru, pa će biti najviše jedan prolaz. U kodu je cifra jedan bajt, a ovde je decimalna.` });
      for (let d = 0; d < D; d++) {
        const have = Array(10).fill(0);
        from.forEach((x) => have[digit(x.v, d)]++);
        if (have.includes(n)) {
          f.push({ from, d, cnt: have, kind: "koliko", hl: ["if free.contains(&n) {"], say: `${NAMES[d][0].toUpperCase() + NAMES[d].slice(1)}: ${n > 1 ? "svi brojevi imaju istu cifru" : "samo je jedan broj"}, ${digit(from[0].v, d)}. Prolaz bi sve prepisao istim redom, pa se <b>preskače</b>.` });
          continue;
        }
        f.push({ from, d, cnt: have, kind: "koliko", hl: passes ? ["std::mem::swap(&mut from, &mut to);", "count[d][usize::from(byte)] += 1;"] : ["count[d][usize::from(byte)] += 1;"], say: `${passes ? "Izlaz prethodnog prolaza postaje ulaz ovog. " : ""}Prolaz po <b>${BY[d]}</b>: prebroji se koliko puta se javlja koja cifra.${passes ? "" : " Brojača je deset, ma koliki bili brojevi. Kod ovo za sve cifre obavi unapred, u jednom čitanju."}` });
        let next = 0;
        const free = have.map((c) => { next += c; return next - c; }), used = have.map((c) => c > 0);
        f.push({ from, d, cnt: [...free], used, kind: "početak", hl: ["std::mem::replace(slot, next);"], say: told.start ? `Brojači postaju početna mesta: ${free.map((s, c) => (used[c] ? `cifra ${c} od ${s}` : "")).filter(Boolean).join(", ")}.` : `Brojači postaju početna mesta, kao u prvom rešenju: za svaku cifru, koliko brojeva ima manju.` });
        told.start = true;
        const out = Array(n).fill(null), first = new Map();
        from.forEach((x, i) => {
          const c = digit(x.v, d), at = free[c], mate = first.get(c);
          out[at] = x; free[c]++;
          f.push({ from, d, cnt: [...free], used, at: c, kind: "sledeće", taken: i + 1, out: [...out], now: x, hl: ["to[*at] = *x;"], say: mate && d && !told.keep
            ? `${code(x.t)} ima istu cifru kao ${code(mate.t)}, i staje iza njega. Tako treba: prethodni ${d === 1 ? "prolaz je" : "prolazi su"} već ${d === 1 ? "utvrdio" : "utvrdili"} da ${code(mate.t)} ide pre.`
            : `${code(x.t)}: cifra ${c}, mesto ${at}.${!i && !passes ? " Čita se sleva nadesno, i to je bitno." : ""}` });
          if (mate && d) told.keep = true;
          first.set(c, x);
        });
        last = { d, order: from };
        from = out;
        passes++;
      }
      const end = from;
      if (last) {
        const groups = Array.from({ length: 10 }, () => []);
        last.order.forEach((x) => groups[digit(x.v, last.d)].unshift(x));
        const wrong = groups.flat(), off = wrong.filter((x, i) => (i && wrong[i - 1].v > x.v) || (i + 1 < n && x.v > wrong[i + 1].v));
        const flipped = wrong.filter((x, i) => end[i] !== x);
        if (flipped.length) f.push({ from: last.order, d: last.d, taken: n, out: wrong, wrong: off.length ? off : flipped, kind: "", hl: ["to[*at] = *x;"], say: off.length
          ? `Zamka: isti poslednji prolaz, ali iste cifre složene <b>obrnutim</b> redom. Po ${BY[last.d]} je uređeno, a brojevi sa istom cifrom nisu. Sve što su raniji prolazi uradili je izgubljeno.`
          : `Zamka: kad se iste cifre slože obrnutim redom, brojevi su ovde uređeni, ali su jednaki zamenili mesta. Sa više cifara bi i sam poredak bio pogrešan.` });
      }
      f.push({ from: last ? last.order : end, d: D, taken: n, out: end, done: true, answer: names(end), hl: ["if in_spare {"], say: passes
        ? `Ispravno: ${count(passes, "prolaz", "prolaza", "prolaza")} i nijedno poređenje. ${passes > 1 ? "Najviša cifra je odlučila poslednja, a gde je bila ista, ostao je red iz ranijih prolaza." : "Sa jednom cifrom je ovo isto što i brojanje."}`
        : `Svi prolazi su preskočeni, jer nema šta da se uredi. Niz ostaje kakav je bio.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, D = digitsOf(nums), m = [label("rl", 20, TOP + 38, "ulaz")], h = D * (DH + 1);
      const look = (x, active) => (d) => (f.done ? "found" : d === f.d ? (active ? "active" : "seen") : d < f.d ? "found" : "idle");
      f.from.forEach((x, i) => {
        const gone = f.taken && i < f.taken;
        m.push(...column(gone ? "t" + x.id : "e" + x.id, left(i, n), TOP, x, D, gone ? () => "dim" : look(x)));
        if (!gone) m.push(label("n" + x.id, left(i, n) + S / 2, TOP + h + 15, x.t, { anchor: "middle", size: 13 }));
      });
      if (f.cnt) {
        m.push(label("cl", 20, CNT + 19, f.kind));
        f.cnt.forEach((c, k) => m.push(mark.cell("c" + k, AREA + 10 + k * CW, CNT, S, 28, f.used && !f.used[k] ? "" : c, { size: 15, sub: String(k), state: k === f.at ? "active" : (f.used ? f.used[k] : c) ? "seen" : "dim" })));
      }
      if (f.taken) {
        m.push(label("ol", 20, OUT + 38, "izlaz"));
        for (let i = 0; i < n; i++) {
          const x = f.out[i];
          if (!x) { m.push(mark.cell("g" + i, left(i, n), OUT, S, h - 1, "", { state: "ghost" })); continue; }
          m.push(...column("e" + x.id, left(i, n), OUT, x, D, f.wrong ? (d) => (f.wrong.includes(x) ? "compare" : d === f.d ? "seen" : "idle") : look(x, x === f.now)));
          m.push(label("n" + x.id, left(i, n) + S / 2, OUT + h + 15, x.t, { anchor: "middle", size: 13 }));
        }
      }
      return m;
    },
  };

  // ---------- 3. od najviše cifre ----------
  const GAP = 10, MP = 58, RH = 76, R0 = 40;
  const msd = {
    id: "najvisa", tab: "3. Od najviše cifre", name: "Radix, od najviše cifre", file: "msd", title: "Podeli po najvišoj cifri, pa svaku grupu uredi za sebe", height: 326,
    time: "O(n)", space: "O(n)",
    lead: "Prvo se razvrsta po najvišoj cifri. Grupe se posle toga više ne mešaju, pa se svaka uređuje za sebe, po sledećoj cifri, dok ne ostane kratka.",
    pro: "Staje čim je broj sam u grupi, pa niže cifre često i ne pogleda; radi i za ključeve različite dužine, kao što su reči", con: "Svaka grupa traži svoje brojače: kad je grupa mnogo, a kratke su, brojači pojedu dobitak, pa mora da ima poseban put za kratke",
    article: [
      ["Ideja", `
        <p>Ovako se ručno ređaju pisma: prvo po gradu, pa unutar grada po ulici, pa po broju. Kad su gradovi razdvojeni, pisma iz dva grada se više nikad ne porede ni ne mešaju. To je ista misao kao podela kod ${algo("quicksort", "Quicksort-a")}, samo što jedan prolaz ne pravi dva dela nego do 256.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog razvrstavanja je svaki broj iz niže grupe manji od svakog iz više, jer se razlikuju u najvišoj cifri, a ona odlučuje. Ostaje da se svaka grupa uredi za sebe. U njoj svi imaju istu najvišu cifru, pa o redu odlučuje sledeća.</p>
        <p>Primeti da ovde stabilnost <b>nije</b> uslov da brojevi budu uređeni, za razliku od prethodnog rešenja. Potrebna je samo da bi jednaki ostali redom.</p>`],
      ["Šta se uštedi", `
        <p>Od najniže cifre se mora proći kroz sve cifre svih brojeva, jer važna dolazi na kraju. Od najviše se staje čim je broj sam. Za milion slučajnih brojeva od 32 bita, posle dva bajta u grupi ostane u proseku petnaestak njih, i preostala dva bajta za brojanje nisu ni potrebna.</p>
        <p>Kod reči je to još važnije: „jabuka“ i „kruška“ su gotove posle prvog slova. Isti postupak nad slovima gradi zapravo ${concept("trie", "trie")}, samo bez čvorova.</p>`],
      ["Zamka: mnogo kratkih grupa", `
        <p>Svaki poziv pravi 257 brojača i kasnije pređe kroz svih 256 grupa. Za grupu od dva broja je to preko sto puta više posla nego što treba. Kad bi se tako išlo do kraja, najviše vremena bi otišlo na prazne brojače.</p>
        <p>Zato grupe do 32 člana uređuje ${algo("insertion_sort", "umetanje")}. Na slici je taj prag spušten na 1, jer bi inače ceo primer bio jedna kratka grupa i ne bi se videlo ništa.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n)</b> za ključ od 32 bita: dubina je najviše četiri, a na svakoj se svaki broj prepiše jednom. <b>Memorija O(n)</b> za pomoćni niz. Rekurzija nije opasna za stack, jer je dubina najviše četiri.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Granice grupa su u ${code("edge")}, a mesta koja se troše u kopiji ${code("free")}. Kad bi se trošile same granice, posle prolaza se više ne bi znalo gde koja grupa počinje.</li>
        <li>Grupa dobije isečak i niza i pomoćnog niza, na istim mestima. Zato je dovoljan jedan pomoćni niz za ceo posao.</li>
        <li>${code("Range")} nije ${code("Copy")}, pa se prvi put šalje ${code("group.clone()")}.</li></ul>`],
      ["Može i bez pomoćnog niza", `
        <p>Kad se zna gde koja grupa počinje i završava se, brojevi mogu da se rasporede i zamenama unutar istog niza, kao ${concept("holandska-zastava", "holandska zastava")} sa 256 boja. Dodatna memorija tada nestane, ali i stabilnost.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, D = digitsOf(nums), f = [], told = {};
      const arr = items(nums), depth = Array(n).fill(0), done = new Set();
      let looked = 0;
      const snap = (o) => f.push({ arr: [...arr], depth: [...depth], done: new Set(done), looked, ...o });
      snap({ hl: ["split(v, &mut spare, 24, &bits);"], say: D > 1
        ? `Sada se kreće od <b>najviše</b> cifre. Svaki red niže je jedna cifra dalje. Kratke grupe kod inače prepušta umetanju, a ovde je prag spušten na 1, da bi se podela videla.`
        : `Brojevi imaju samo jednu cifru, pa je i najviša i najniža. Jedno razvrstavanje je dovoljno. Prag za kratke grupe je ovde 1, a u kodu 32.` });
      const rec = (a, b, d) => {
        if (b - a <= 1) { done.add(arr[a].id); return; }
        const place = D - 1 - d, group = arr.slice(a, b);
        looked += b - a;
        const kinds = new Set(group.map((x) => digit(x.v, place)));
        snap({ seg: [a, b, d], hl: ["edge[digit(x) + 1] += 1;"], say: !d
          ? `Svi zajedno, po ${BY[place]}: prebroje se cifre i odrede granice grupa. Različitih cifara je ${kinds.size}.`
          : `Grupa ${list(group)} ima isti početak, pa odlučuju ${NAMES[place]}.${told.group ? "" : " Ostale grupe se pri tom ne diraju."}` });
        if (d) told.group = true;
        const sorted = [...group].sort((x, y) => digit(x.v, place) - digit(y.v, place));
        sorted.forEach((x, k) => { arr[a + k] = x; depth[a + k] = d + 1; });
        const parts = [];
        for (let i = a; i < b;) { let j = i; while (j < b && digit(arr[j].v, place) === digit(arr[i].v, place)) j++; parts.push([i, j]); i = j; }
        const alone = parts.filter(([i, j]) => j - i === 1).map(([i]) => arr[i]);
        if (place === 0) for (const x of sorted) done.add(x.id); else alone.forEach((x) => done.add(x.id));
        snap({ seg: [a, b, d + 1], hl: place === 0 ? ["spare[free[d]] = *x;", "if shift == 0 {"] : ["spare[free[d]] = *x;"], say: place === 0
          ? `Ovo je bila poslednja cifra. ${parts.some(([i, j]) => j - i > 1) ? "Ko je i sada u istoj grupi, ima isti ključ, a red dolaska je sačuvan." : "Svaki je sada sam, i na svom mestu."}`
          : parts.length === 1 ? `Svi imaju istu cifru, pa se ništa nije ni podelilo ni pomerilo. Red niže su isti brojevi, sada za sledeću cifru.`
          : `${count(parts.length, "grupa", "grupe", "grupa")}. ${alone.length ? `${list(alone)} ${alone.length === 1 ? "je sam, pa je" : "su sami, pa su"} na konačnom mestu${told.alone ? "." : `, a ${place === 1 ? "jedinice im" : "niže cifre im"} niko nije pogledao.`}` : "Nijedan broj još nije sam."}` });
        if (alone.length && place) told.alone = true;
        if (place) for (const [i, j] of parts) if (j - i > 1) rec(i, j, d + 1);
      };
      if (n > 1) rec(0, n, 0);
      depth.fill(0);
      snap({ end: true, answer: names(arr), hl: ["pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {"], say: `Redovi su bili samo za prikaz: u memoriji je sve vreme isti niz, i sada je uređen. Pogledano je ${count(looked, "cifra", "cifre", "cifara")}, od ${n * D} koliko ih ima. ${looked < n * D ? "Od najniže cifre bi morale da se pogledaju sve." : "Ovde nijedna cifra nije mogla da se preskoči."}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, D = digitsOf(nums), m = [mark.text("top", W - 20, 22, `pogledano cifara: ${f.looked} od ${n * D}`, { anchor: "end", cls: "strong", size: 15 })];
      const end = stable(items(nums)), prefix = (x, d) => Math.floor(x.v / 10 ** (D - d));
      // Mesto u redu d: brojevi istog početka od d cifara stoje zajedno, a između grupa je razmak.
      const spot = (slot, d) => { let gaps = 0, all = 0; for (let i = 1; i < n; i++) if (d && prefix(end[i], d) !== prefix(end[i - 1], d)) { all++; if (i <= slot) gaps++; } return AREA + (W - 20 - AREA - (n * MP - 8 + all * GAP)) / 2 + slot * MP + gaps * GAP; };
      for (let d = 0; d <= (f.end ? 0 : D); d++) m.push(label("l" + d, 20, R0 + d * RH + 23, d ? `posle ${d}.` : f.end ? "izlaz" : "ulaz"));
      const heads = new Set();
      f.arr.forEach((x, i) => {
        const d = f.depth[i], [a, b, r] = f.seg ?? [], here = f.seg && i >= a && i < b && d === r;
        m.push(mark.cell("e" + x.id, spot(i, d), R0 + d * RH, S, 34, x.t, { size: 17, state: f.end || f.done.has(x.id) ? "found" : here ? "active" : "seen" }));
        const head = `${d}_${prefix(x, d)}`;
        if (d && !heads.has(head)) { heads.add(head); m.push(label("h" + head, spot(i, d) + S / 2, R0 + d * RH - 9, String(prefix(x, d)).padStart(d, "0") + "·".repeat(D - d), { anchor: "middle" })); }
      });
      return m;
    },
  };

  // ---------- dublje ----------
  const FLOATS = [["−2,5", "C004…", "4004…", "3FFB…"], ["−1", "BFF0…", "3FF0…", "400F…"], ["0", "0000…", "8000…", "8000…"], ["1", "3FF0…", "BFF0…", "BFF0…"], ["2,5", "4004…", "C004…", "C004…"]].map(([t, ...bits], id) => ({ t, bits, id }));
  function floatFigure() {
    const by = (k) => [...FLOATS].sort((a, b) => (a.bits[k] < b.bits[k] ? -1 : 1));
    return {
      label: "Od bitova decimalnog broja do ključa koji se uređuje kao ceo broj", height: 220,
      frames: () => [
        { row: FLOATS, k: null, note: "pravi poredak", say: `Pet brojeva tipa <code>f64</code>, u pravom redu. Radix sort ne ume da ih poredi, ali ume da uređuje bajtove.` },
        { row: by(0), k: 0, note: "po sirovim bitovima: negativni su na kraju, i još obrnuti", say: `Uzmimo njihova 64 bita kao ceo broj; ispod je početak zapisa. Pozitivni su dobro poređani: veći broj, veći zapis. Negativni su iza njih, jer im je prvi bit 1.` },
        { row: by(1), k: 1, note: "okrenut samo bit znaka: negativni su ispred, ali obrnuti", say: `Kod celih brojeva je ovo bilo dovoljno. Ovde nije: <code>f64</code> čuva znak i veličinu odvojeno, pa −2,5 ima veći zapis od −1, iako je manji.` },
        { row: by(2), k: 2, note: "negativnima okrenuti svi bitovi: poredak je pravi", say: `Zato se negativnima okrenu <b>svi</b> bitovi, a ostalima samo znak. Veće po veličini tako postaje manje, i ključ se uređuje kao običan <code>u64</code>, u osam prolaza.` },
      ],
      draw(f) {
        const x = (i) => 70 + i * 126;
        return [...f.row.flatMap((e, i) => [mark.cell("v" + e.id, x(i), 44, 110, 44, e.t, { size: 19, state: f.k === 2 ? "found" : f.k == null ? "idle" : e.t.startsWith("−") ? "compare" : "seen" }),
          ...(f.k == null ? [] : [mark.cell("b" + e.id, x(i), 98, 110, 34, e.bits[f.k], { size: 16, state: "idle" })])]),
          mark.text("note", W / 2, 180, f.note, { anchor: "middle", cls: "strong", size: 16 })];
      },
    };
  }
  const deep = {
    title: "Uređivanje bez poređenja", figures: { "Brojevi sa decimalama": floatFigure() },
    article: [
      ["Čemu služi", `
        <p>Za velike nizove sa kratkim celobrojnim ključem: događaji po vremenu, tačke po rednom broju polja u kom su, slova u sažimanju teksta, brojevi redova u bazi. Što je niz veći a ključ kraći, dobitak je bolji. Drugi razlog je predvidljivost: vreme ne zavisi od početnog rasporeda, pa nema ulaza koji ga namerno uspori.</p>`],
      ["Dva načina da se pobedi raspon", `
        <p>Brojanje je tačno i brzo, ali mu treba onoliko brojača koliko ima mogućih vrednosti. Oba radix postupka taj broj svedu na 256, a razlikuju se u tome kako spajaju odgovore za pojedine cifre:</p>
        <ul><li><b>Od najniže:</b> poslednji prolaz odlučuje, a ranije odluke čuva stabilnost. Kod je jedna petlja, bez rekurzije.</li>
        <li><b>Od najviše:</b> prvi prolaz odlučuje, a ostali rade samo unutar grupa. Može da stane ranije, ali grupe treba voditi, i kratke rešavati drugačije.</li></ul>`],
      ["Brojevi sa decimalama", `
        <p>${code("f64")} nema cifre koje bi se tako prosto delile, ali njegov zapis od 64 bita ima. Zapis je smišljen tako da veći pozitivan broj ima i veći zapis. Smetaju samo negativni, i to iz dva razloga: znak je na vrhu, a veličina iza njega raste na pogrešnu stranu.</p>
        <pre>let bits = x.to_bits();
let key = if x.is_sign_negative() { !bits } else { bits ^ (1 &lt;&lt; 63) };</pre>
        <p>Ovaj ključ daje potpuno isti poredak kao ${concept("f64", "total_cmp")}, uključujući −0,0 ispred 0,0 i NaN na krajevima. To proverava test ${code("float_key_matches_total_cmp")}, na hiljadama slučajnih zapisa.</p>`],
      ["Koliko široka cifra", `
        <p>Šira cifra znači manje prolaza, a više brojača:</p>
        <table><thead><tr><th>cifra</th><th>prolaza za 32 bita</th><th>brojača po prolazu</th></tr></thead><tbody>
        <tr><td>4 bita</td><td>8</td><td>16</td></tr><tr><td>8 bitova</td><td>4</td><td>256</td></tr><tr><td>11 bitova</td><td>3</td><td>2.048</td></tr><tr><td>16 bitova</td><td>2</td><td>65.536</td></tr></tbody></table>
        <p>Sa 256 brojača od po 8 bajtova tabela ima 2 KB i cela staje u najbrži keš. Sa 65.536 ima pola megabajta. Uz to, svaki prolaz upisuje na onoliko različitih mesta u izlazu koliko ima cifara, pa šira cifra znači i više rasutih upisa. Bajt je uobičajena sredina.</p>`],
      ["Kako se implementira", `
        <ol><li>Napiši funkciju koja zapis pretvara u ključ bez znaka, sa istim poretkom. Nju testiraj posebno, sa najmanjom i najvećom vrednošću.</li>
        <li>Prebroj cifre, pa brojače pretvori u početna mesta.</li>
        <li>Prepisuj <b>sleva nadesno</b>, i posle svakog upisa pomeri mesto za jedan.</li>
        <li>Zameni uloge nizova. Na kraju proveri u kom od njih je rezultat.</li>
        <li>Testiraj sa zapisima koji imaju isti ključ, a različitu oznaku, i uporedi sa ${code("sort_by_key")}, koji je stabilan.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> linearno, i isto vreme za slučajan, uređen i obrnut ulaz.</li>
        <li><b>Za:</b> stabilno samo po sebi, pa se po više polja uređuje puštanjem redom, od manje važnog ka važnijem.</li>
        <li><b>Protiv:</b> ključ mora da se svede na bitove stalne širine. Poređenje po slovima našeg jezika, na primer, ne može tako lako.</li>
        <li><b>Protiv:</b> traži još jedan niz iste dužine.</li>
        <li><b>Protiv:</b> uređen ulaz ne primećuje. ${code("sort")} ga prepozna u jednom prolazu, a ovde se rade svi prolazi.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li>${concept("radiks-sortiranje", "Radiks sortiranje")}: pojam ukratko, sa kodom za ${code("u32")} i prečicama.</li>
        <li>${concept("kante-po-vrednosti", "Kante po vrednosti")}: grublja podela, kad ceo poredak nije ni potreban.</li>
        <li><a href="${P164}#po_bajtovima">Maximum Gap</a>: radix sort kao deo drugog zadatka, uz poređenje sa kantama.</li>
        <li>${algo("insertion_sort", "Insertion sort")}: uređuje kratke grupe u trećem rešenju.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj zapisa",
    layouts: [["milion", "vrednosti do milion"], ["uzak", "do hiljadu"], ["sirok", "do 50 miliona"], ["uredjen", "do milion, već uređen"]],
    race: [10, 100, 1000, 10000, 100000, 1000000],
    benchNote: "Medijana 7 krugova od po najmanje 5 ms, <code>cargo run --release</code>; krug duži od 50 ms meren je tri puta. Nanosekunde važe za ovaj računar; bitni su odnosi. Uređuju se goli brojevi tipa <code>i32</code>. Svaki krug uređuje više različitih nizova, a vreme kopiranja ulaza je odbijeno.",
    verdictTitle: "Izabrano: radix sort od najniže cifre",
    verdict(bench, num) {
      const r = (x) => num(Math.round(x * 10) / 10), t = (x) => (x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const cols = ["counting", "lsd", "msd", "std", "std_unstable"];
      const table = (n) => `<div class="scroll"><table><thead><tr><th>${num(n)} brojeva</th><th>brojanje</th><th>od najniže</th><th>od najviše</th><th><code>sort</code></th><th><code>sort_unstable</code></th></tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => `<tr><td>${name}</td>${cols.map((c) => `<td>${t(at(bench[k], n)[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      const ratio = (a, b) => (a >= b ? `${r(a / b)} puta sporije` : `${r(b / a)} puta brže`);
      const N = 100000, big = at(bench.milion, N), narrow = at(bench.uzak, N), wide = at(bench.sirok, N), few = at(bench.sirok, 10), hundred = at(bench.milion, 100), done = at(bench.uredjen, N), dense = at(bench.uzak, 1000000);
      // Prvo merenje od kog je radix stalno brži od biblioteke.
      const from = (k, other) => { const rows = bench[k]; let n = null; for (let i = rows.length - 1; i >= 0 && rows[i].lsd < rows[i][other]; i--) n = rows[i].n; return n; };
      const since = from("milion", "std_unstable"), sinceStable = from("milion", "std");
      return `${table(10000)}${table(1000000)}
        <p>Izabrano je rešenje od najniže cifre, jer mu vreme ne zavisi od rasporeda, a raspon menja samo broj prolaza, najviše do četiri. Kod je i kraći nego kad se ide od najviše cifre. Na 1.000.000 brojeva do milion je od te druge varijante ${ratio(at(bench.milion, 1000000).lsd, at(bench.milion, 1000000).msd)}. Na 100.000 brojeva do milion je od <code>sort_unstable</code> ${ratio(big.lsd, big.std_unstable)}, a od <code>sort</code>, koji je takođe stabilan, ${ratio(big.lsd, big.std)}.</p>
        <p>Dobitak nije ogroman, i ima početak. ${since ? `Od <code>sort_unstable</code> je radix u ovom merenju stalno brži tek od ${num(since)} brojeva` : "Od <code>sort_unstable</code> radix u ovom merenju nije stalno brži ni na najvećem nizu"}${sinceStable ? `, a od <code>sort</code> od ${num(sinceStable)}` : ""}.</p>
        <ul><li><b>Gde gubi, mali raspon:</b> kad su vrednosti do hiljadu, brojanje na 100.000 brojeva traje ${t(narrow.counting)}, a izabrano ${t(narrow.lsd)}. Ako je raspon unapred poznat i mali, uzmi brojanje.</li>
        <li><b>Zašto brojanje ipak nije izabrano:</b> sa vrednostima do 50 miliona mu za <b>deset</b> brojeva treba ${t(few.counting)}, a za 100.000 ${t(wide.counting)}, prema ${t(wide.lsd)} kod izabranog.</li>
        <li><b>Gde gubi, kratak niz:</b> na 100 brojeva traje ${t(hundred.lsd)}, a <code>sort_unstable</code> ${t(hundred.std_unstable)}. Sami brojači koštaju više od tolikog uređivanja.</li>
        <li><b>Gde gubi, već uređen niz:</b> biblioteka to primeti i završi za ${t(done.std)}, a ovde se rade svi prolazi, ${t(done.lsd)}.</li>
        <li><b>Mnogo ponavljanja:</b> na milion brojeva sa svega hiljadu različitih je izabrano od <code>sort_unstable</code> ${ratio(dense.lsd, dense.std_unstable)}, a kad su vrednosti do milion ${ratio(at(bench.milion, 1000000).lsd, at(bench.milion, 1000000).std_unstable)}. Quicksort u biblioteci jednake sklanja odjednom, pa sa ponavljanjima i on ima manje posla.</li></ul>
        <p>U stvarnom programu se zato piše <code>sort_unstable</code> ili <code>sort_by_key</code>. Radix vredi kad merenje pokaže da baš uređivanje velikog niza celih ključeva drži program.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija za brojanje je skoro vodoravna dok je zapisa malo: plaća se raspon, a ne broj zapisa. Promeni raspored sa „do hiljadu“ na „do 50 miliona“ i cela linija se podigne za nekoliko redova veličine, iako su nizovi iste dužine.</p>
        <p>Linija radix sorta od najniže cifre počinje kao vodoravna iz istog razloga, samo mnogo niže: do stotinak brojeva se plaćaju brojači. Dalje raste pravo, deset puta duži niz za oko deset puta više vremena.</p>`],
      ["Šta zavisi od čega", `
        <table><thead><tr><th></th><th>brojanje</th><th>od najniže</th><th>od najviše</th><th>poređenjem</th></tr></thead><tbody>
        <tr><td>broj zapisa</td><td>da</td><td>da</td><td>da</td><td>da</td></tr>
        <tr><td>raspon vrednosti</td><td><b>da, pravo</b></td><td>samo broj prolaza</td><td>samo dubina</td><td>ne</td></tr>
        <tr><td>početni raspored</td><td>ne</td><td>ne</td><td>ne</td><td>da</td></tr>
        <tr><td>dužina ključa</td><td>da</td><td>da</td><td>često ne</td><td>zavisi</td></tr>
        <tr><td>dodatna memorija</td><td>n + raspon</td><td>n</td><td>n</td><td>od 0 do n</td></tr></tbody></table>`],
      ["Zašto linearno nije mnogo brže od n log n", `
        <p>Za milion brojeva je log₂ n jednako 20, a prolaza je ovde tri ili četiri. Deluje kao da bi razlika morala da bude petostruka. Ali koraci nisu iste cene. Prolaz svaki broj upiše na jedno od 256 rasutih mesta, dok podela oko pivota ide kroz niz redom, uvek kroz sve kraće delove koji staju u keš. O-notacija kaže kako posao raste, a ne koliko košta jedan korak.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Bucket sort.</b> Kante po veličini, pa uređivanje svake kante. Dobro je samo kad su brojevi ravnomerno rasuti; ideja je u pojmu ${concept("kante-po-vrednosti", "Kante po vrednosti")}.</li>
        <li><b>Od najviše cifre bez pomoćnog niza.</b> Zamene unutar niza umesto prepisivanja. Štedi memoriju, a gubi stabilnost.</li>
        <li><b>Spoj oba.</b> Prvo jedan prolaz po najvišoj cifri, da delovi stanu u keš, pa svaki od najniže. Isplati se tek na nizovima mnogo većim od keša.</li>
        <li><b>Uređivanje reči.</b> Od najviše cifre radi i za njih, ali kod mora da pazi na reči različite dužine: kraća koja je početak duže ide prva.</li></ul>`],
    ],
  };

  LC.start({
    title: "Counting and radix sort", group: "Sorting", strict: true, date: "2026-12-30",
    summary: "Uredi cele brojeve bez ijednog poređenja: prebroj koliko ima manjih, a kad je raspon velik, radi to cifru po cifru, od najniže.",
    input: {
      fields: [{ id: "nums", label: "ključevi", size: 34 }],
      presets: [
        { label: "Širok raspon, dva jednaka", values: { nums: "412, 35, 417, 230, 35, 208, 431, 217" } },
        { label: "Mali raspon (brojanje je dovoljno)", values: { nums: "3, 1, 2, 1, 3, 0, 2, 1" } },
        { label: "Ista stotina kod svih", values: { nums: "731, 705, 718, 731, 752, 709" } },
        { label: "Obrnut redosled", values: { nums: "900, 780, 640, 512, 333, 207, 90, 8" } },
        { label: "Već uređen", values: { nums: "4, 18, 25, 160, 161, 300" } },
        { label: "Svi jednaki", values: { nums: "42, 42, 42, 42" } },
      ],
      parse({ nums }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^\d{1,3}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od 0 do 999. Negativni su objašnjeni u tabu „Dublje“.`); return parseInt(s, 10); });
        if (a.length < 2 || a.length > 9) throw new Error("Za prikaz treba između 2 i 9 brojeva.");
        return { nums: a };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi sa jednom, dve ili tri cifre.
      random(rnd) {
        const spread = [4, 10, 60, 1000][Math.floor(rnd() * 4)];
        return { nums: Array.from({ length: 2 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * spread)) };
      },
      valid: ({ nums }, ans) => ans === names(stable(items(nums))),
    },
    scenes: [task, counting, lsd, msd],
    compare,
    deep,
  });
})();
