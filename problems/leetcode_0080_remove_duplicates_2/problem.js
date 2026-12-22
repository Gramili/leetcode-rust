// Remove Duplicates from Sorted Array II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 56, GAP = 10;
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  /** Šta ostaje: nezavisno od scena, brojanjem primeraka. */
  const kept = (nums) => [...new Set(nums)].flatMap((v) => nums.filter((x) => x === v).slice(0, 2));
  const isKept = (nums, i) => nums.slice(0, i).filter((x) => x === nums[i]).length < 2;
  const result = (a, k) => ({ k, nums: a.slice(0, k) });

  // ---------- zajedničko crtanje ----------
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  /** Polja vezana za mesto u nizu: upis menja broj u polju, a polje stoji. */
  const slots = (a, y, state, key = "p") => a.map((v, i) => mark.cell(key + i, left(i, a.length), y, S, S, v, { sub: i, size: 21, state: state(i) }));
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const above = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state, down: true });
  const below = (key, i, n, y, state = "active") => mark.pointer(key, mid(i, n), y, key, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najviše dva ista", height: 316,
    lead: "Niz <code>nums</code> je već sortiran. U <b>istom nizu</b> ostavi svaku vrednost najviše dvaput, na prvih <code>k</code> mesta, i vrati <code>k</code>.",
    frames({ nums }) {
      const out = kept(nums), n = nums.length, rest = n - out.length, f = [], extra = nums.findIndex((_, i) => !isKept(nums, i));
      f.push({ nums, say: `Niz od ${numbers(n)}, poređan od najmanjeg ka najvećem. Jednake vrednosti stoje jedna do druge, u grupama.` });
      if (extra >= 0) f.push({ nums, hit: nums.map((x, i) => (x === nums[extra] ? i : -1)).filter((i) => i >= 0), say: `Vrednost ${nums[extra]} se javlja ${nums.filter((x) => x === nums[extra]).length} puta. Od cele grupe ostaju dva primerka, svejedno koja, jer su isti.` });
      f.push({ nums, keep: nums.map((_, i) => isKept(nums, i)), say: `${rest ? `Višak je ${numbers(rest)}, a ostaje ${out.length}` : `Nijedna vrednost se ne javlja više od dvaput, pa ostaje svih ${out.length}`}. Grupe od jednog ili dva člana se ne menjaju.` });
      f.push({ nums, keep: nums.map((_, i) => isKept(nums, i)), out, answer: result(out, out.length), say: rest ? `Vraća se ${code(`k = ${out.length}`)}, a prvih ${out.length} mesta niza drže rezultat. Šta stoji na ${plural(rest, "poslednjem mestu", `poslednja ${rest} mesta`, `poslednjih ${rest} mesta`)} se <b>ne gleda</b>.` : `Niz ostaje kakav je bio, a ${code("k")} je njegova cela dužina.` });
      return f;
    },
    draw(f) {
      const n = f.nums.length, m = [counter(`brojeva: ${n}`), mark.text("a", 24, 60, "pre", { cls: "label", size: 15 }), ...slots(f.nums, 72, (i) => (f.hit ? (f.hit.includes(i) ? "compare" : "idle") : f.keep ? (f.keep[i] ? "found" : "dim") : "idle"))];
      if (f.out) {
        m.push(mark.text("b", 24, 190, "posle", { cls: "label", size: 15 }));
        for (let i = 0; i < n; i++) m.push(mark.cell("o" + i, left(i, n), 202, S, S, i < f.out.length ? f.out[i] : "?", { sub: i, size: 21, state: i < f.out.length ? "found" : "ghost" }));
        m.push(mark.text("k", W / 2, 304, `k = ${f.out.length}`, { anchor: "middle", cls: "strong", size: 18 }));
      }
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Nastavak zadatka <a href="../leetcode_0026_remove_duplicates/index.html">Remove Duplicates from Sorted Array</a>. Tamo je od svake vrednosti ostajao jedan primerak, a ovde smeju da ostanu dva. Sve ostalo je isto: sortiran niz, izmena u mestu, i vraćen broj mesta koja važe.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 1, 1, 2, 2, 3]           ->  k = 5, [1, 1, 2, 2, 3, _]
[0, 0, 1, 1, 1, 1, 2, 3, 3]  ->  k = 7, [0, 0, 1, 1, 2, 3, 3, _, _]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 30.000 brojeva, i sortiran je.</li>
        <li>Vrednosti su od −10.000 do 10.000. To je sto puta širi opseg nego u zadatku 26, pa dug niz ovde <b>ne mora</b> da ima duge grupe. Zbog toga se i izbor najbržeg rešenja lakše donosi.</li>
        <li>Traži se O(1) dodatne memorije.</li></ul>`],
      ["Šta je teže nego u zadatku 26", `
        <p>Kad ostaje jedan primerak, dovoljno je pogledati prethodni broj. Ako je isti, ovaj je višak. Ovde to nije dovoljno: prethodni je isti i kod drugog primerka, koji treba da ostane, i kod trećeg, koji ne treba.</p>
        <p>Treba dakle znati <b>koji je ovo primerak po redu</b>. Može da se broji. A može i da se pogleda <b>dva mesta unazad</b>: u sortiranom nizu, ako je tamo isti broj, onda je isti i onaj između, pa je ovo bar treći.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poređenje sa mestom koje je već prebrisano.</b> Broj dva mesta ranije u nizu možda više nije onaj iz ulaza. Početni primer je izabran tako da se to desi.</li>
        <li><b>Nizovi od jednog ili dva broja.</b> Dva mesta unazad tada ne postoje.</li>
        <li><b>Brojač koji se ne vrati na jedan</b> kad počne nova grupa.</li></ul>`],
    ],
  };

  // ---------- 1. izbacivanje ----------
  const shift = {
    id: "izbacivanje", tab: "1. Izbacivanje", name: "Izbacivanje", file: "shift_left", title: "Izbaci višak i pomeri ostatak", height: 256,
    time: "O(n²)", space: "O(1)",
    lead: "Čim se naiđe na broj jednak onom dva mesta ranije, izbaci se iz niza. Sve iza njega se pomeri za jedno mesto ulevo.",
    pro: "Radi tačno ono što zadatak opisuje; bez viška ne pomera ništa", con: "Svako izbacivanje pomera ceo ostatak niza",
    why: [["Prednost", "Niz je posle svakog koraka ispravan, samo kraći."], ["Zamka", "Posle izbacivanja se mesto i ne pomera, jer je na njega stigao nov broj."]],
    frames({ nums }) {
      const d = nums.map((v, id) => ({ v, id })), total = d.length, f = [];
      let i = 2, moved = 0, first = true, keepSaid = false;
      const snap = (o) => f.push({ d: [...d], total, moved, ...o });
      snap({ i: total > 2 ? 2 : undefined, hl: ["let mut i = 2"], say: `Prva dva broja uvek ostaju, i kad su jednaka. ${total > 2 ? "Provera zato kreće od mesta 2." : "Drugih ovde ni nema."}` });
      while (i < d.length) {
        if (d[i].v === d[i - 2].v) {
          const gone = d[i].v, after = d.length - i - 1;
          snap({ i, st: "compare", text: `${gone} = ${d[i - 2].v}`, hl: ["if nums[i] == nums[i - 2]"], say: `Na mestu ${i} je ${gone}, isto kao dva mesta ranije. ${first ? "Niz je sortiran, pa je isti i broj između njih, i ovo je već treći primerak." : "Opet je višak."}` });
          d.splice(i, 1); moved += after;
          snap({ i: i < d.length ? i : undefined, hl: ["nums.remove(i);"], say: `Izbačen je, a ${after ? `${numbers(after)} iza njega ${plural(after, "prelazi", "prelaze", "prelazi")} za mesto ulevo` : "iza njega nema nikoga, pa se ništa ne pomera"}. ${first && i < d.length ? `Mesto ${i} se gleda ponovo, jer je na njemu sada drugi broj.` : ""}` });
          first = false;
        } else {
          snap({ i, st: "found", text: `${d[i].v} ≠ ${d[i - 2].v}`, hl: ["i += 1;"], say: `${d[i].v} se razlikuje od broja dva mesta ranije, ${d[i - 2].v}, pa ostaje. ${keepSaid ? "" : d[i].v === d[i - 1].v ? "To što je isti kao prethodni nije smetnja: ovo je tek drugi primerak." : "Tek sada se ide na sledeće mesto."}` });
          keepSaid = true; i++;
        }
      }
      snap({ answer: result(d.map((e) => e.v), d.length), hl: ["nums.len() as i32"], say: `Ostalo je ${numbers(d.length)}, i to je ${code("k")}. Ukupno je bilo ${moved} pomeranja. Kod dugog niza sa mnogo viška taj broj raste sa kvadratom dužine.` });
      return f;
    },
    draw(f) {
      // Mesta se računaju prema polaznoj dužini, da se vidi kako niz ostaje kraći.
      const m = [counter(`pomeranja: ${f.moved}`), ...f.d.map((e, i) => mark.cell("a" + e.id, left(i, f.total), 78, S, S, e.v, { sub: i, size: 21, state: f.answer ? "found" : i === f.i ? f.st || "active" : f.st && i === f.i - 2 ? "active" : i < (f.i ?? f.d.length) ? "seen" : "idle" }))];
      if (f.st) m.push(mark.arc("cmp", mid(f.i, f.total), mid(f.i - 2, f.total), 74, { state: f.st, lift: 26 }));
      if (f.i != null) m.push(below("i", f.i, f.total, 160));
      return [...m, ...formula(234, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Višak se prepozna po tome što je jednak broju dva mesta pre sebe. Kad se nađe, izbaci se, a svi iza njega pređu za jedno mesto ulevo, da ne ostane rupa.</p>`],
      ["Zašto su dva mesta dovoljna", `
        <p>U sortiranom nizu su jednaki brojevi jedan do drugog. Ako je <code>nums[i] == nums[i - 2]</code>, onda <code>nums[i - 1]</code> ne može da bude ni manji ni veći od njih, pa je isti. To su tri jednaka broja zaredom, i poslednji je višak.</p>
        <p>Levo od <code>i</code> je sve već sređeno, pa više od dva ista tamo nema. Zato se nikad ne mora gledati dalje.</p>`],
      ["Zašto se i ne uvećava posle izbacivanja", `
        <p>Na mestu <code>i</code> posle izbacivanja stoji broj koji još nije proveren. Ako se <code>i</code> ipak uveća, on se preskoči. Od pet jednakih bi tada ostalo tri, a ne dva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Jedno izbacivanje pomera sve iza sebe. Ako je u nizu od 30.000 brojeva skoro sve višak, to je oko 30.000 izbacivanja sa prosečno 15.000 pomeranja, dakle oko 450 miliona.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kad je ovo dobro", `
        <p>Ako viška nema, ništa se ne pomera. Ostaje jedno poređenje po broju, i to je samo malo sporije od najboljeg rešenja. Zato problem ne vidi onaj ko proba samo na takvim nizovima.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vec-remove", "Vec::remove")} zaista skraćuje niz. Dužina zato mora da se čita u svakom krugu, i petlja je <code>while</code>, a ne <code>for</code>.</li>
        <li>Za niz od jednog broja petlja se ne izvrši nijednom, jer je <code>2 &lt; 1</code> netačno. Poseban slučaj ne treba.</li></ul>`],
    ],
  };

  // ---------- 2. prebrojavanje ----------
  const count = {
    id: "prebrojavanje", tab: "2. Prebrojavanje", name: "Prebrojavanje", file: "count_map", title: "Prebroj, pa upiši najviše po dva", height: 350,
    time: "O(n log n)", space: "O(n)",
    lead: "Uređena mapa pamti koliko se puta koja vrednost javlja. Posle se iz nje prepiše svaka vrednost, jednom ili dvaput.",
    pro: "Radi i kad niz nije sortiran, a lako se menja i za „najviše pet“", con: "Troši memoriju i ne koristi to što su jednaki brojevi već zajedno",
    why: [["Prednost", "Brojevi se broje doslovno, pa nema poređenja po mestima."], ["Mana", "Zadatak traži O(1) dodatne memorije, a mapa je ne poštuje."]],
    frames({ nums }) {
      const a = [...nums], list = [], f = [];
      let up = false, fresh = false, cut = false, write = 0;
      const snap = (o) => f.push({ a: [...a], list: list.map((x) => ({ ...x })), ...o });
      snap({ hl: ["let mut counts = BTreeMap::new();"], say: "Mapa je na početku prazna. Za svaku vrednost će pamtiti koliko puta je viđena, i držaće vrednosti uređene." });
      nums.forEach((v, i) => {
        let e = list.find((x) => x.v === v);
        const isNew = !e;
        if (isNew) list.push((e = { v, c: 0 }));
        e.c++;
        snap({ i, hot: v, st: isNew ? "found" : "compare", hl: ["*counts.entry(value).or_insert(0) += 1;"], say: isNew ? `${v} se javlja prvi put, pa ulazi u mapu sa brojem 1.` : `${v} je već u mapi. Broj raste na ${e.c}. ${!up ? "Mesto u nizu se ne pamti, samo količina." : ""}` });
        if (isNew) fresh = true; else up = true;
      });
      for (const { v, c } of list) {
        const keep = Math.min(c, 2);
        for (let k = 0; k < keep; k++) a[write + k] = v;
        snap({ w: [write, write + keep], hot: v, st: "found", text: `min(${c}, 2) = ${keep}`, hl: ["let keep = count.min(2);", "nums[write..write + keep].fill(value);"], say: `Vrednost ${v} je viđena ${c} ${plural(c, "put", "puta", "puta")}, pa se upisuje ${keep === 1 ? "jednom" : "dvaput"}, od mesta ${write}. ${c > 2 && !cut ? "Višak se jednostavno ne upiše." : ""}` });
        if (c > 2) cut = true;
        write += keep;
      }
      snap({ done: true, k: write, answer: result(a, write), hl: ["write as i32"], say: `Upisano je ${numbers(write)}, i to je ${code("k")}. ${write < nums.length ? "Na ostalim mestima je ostao stari sadržaj." : "Viška nije bilo."}` });
      return f;
    },
    draw(f) {
      const n = f.a.length, m = [counter(`različitih: ${f.list.length}`), ...slots(f.a, 66, (i) => (f.done ? (i < f.k ? "found" : "dim") : i === f.i ? f.st : f.w ? (i >= f.w[0] && i < f.w[1] ? "found" : i < f.w[0] ? "seen" : "dim") : f.i != null && i < f.i ? "dim" : "idle"))];
      m.push(mark.text("sl", 24, 188, "counts", { cls: "label", size: 15 }));
      if (!f.list.length) m.push(mark.text("snone", 90, 188, "prazna", { cls: "label", size: 15 }));
      f.list.forEach(({ v, c }, i) => m.push(mark.cell("s" + v, left(i, n), 204, S, 44, v, { size: 20, sub: `× ${c}`, state: v === f.hot ? f.st : "seen" })));
      return [...m, ...formula(320, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje „da li je ovo treći primerak“ može da se zameni sa dva jednostavnija: koliko puta se vrednost javlja, i koliko njih sme da ostane. Prvo odgovori ${concept("prebrojavanje", "prebrojavanje")}, a drugo je <code>min(broj, 2)</code>.</p>`],
      ["Zašto uređena mapa", `
        <p>Rezultat mora da bude u rastućem redosledu. <code>BTreeMap</code> vrednosti vraća baš tako. ${concept("hashmap", "HashMap")} bi ih vratio bez ikakvog reda, pa bi posle toga moralo da se sortira.</p>`],
      ["Zašto sme da se piše preko ulaza", `
        <p>Kad počne upis, sve što je potrebno već je u mapi. Niz je od tog trenutka samo mesto za rezultat. Rezultat je najviše dug koliko i ulaz, pa uvek staje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Za svaki broj se traži njegovo mesto u mapi, a to je najviše log n poređenja. Za 30.000 različitih vrednosti oko 15.</p>
        <p><b>Memorija, O(n)</b> kad su sve vrednosti različite. Zadatak traži O(1), pa ovo rešenje uslov ne poštuje, i pored tačnog rezultata.</p>`],
      ["Kad je baš ovo potrebno", `
        <p>Kad ulaz nije sortiran. Ostala rešenja na stranici zavise od toga da su jednaki brojevi jedan do drugog, a ovo ne. Sortiranje pa neko od njih je obično ipak brže.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("entry", "entry(value).or_insert(0)")} vraća promenljivu referencu na broj, upisan ili upravo dodat. Zvezdica ispred je potrebna da bi se promenio sam broj.</li>
        <li><code>nums.iter()</code> pozajmljuje niz samo dok petlja traje, pa posle nje u njega sme da se piše.</li>
        <li>${concept("fill", "fill")} nad isečkom dužine 1 ili 2 zamenjuje malu petlju.</li></ul>`],
    ],
  };

  // ---------- 3. skokovi ----------
  const jump = {
    id: "skokovi", tab: "3. Skokovi", name: "Skokovi do kraja grupe", file: "jump_groups", title: "Preskoči celu grupu odjednom", height: 332,
    time: "O(n)", space: "O(1)",
    lead: "Od grupe su bitni samo vrednost i da li ima bar dva člana. Kraj grupe se nađe skokovima od 1, 2, 4, 8 mesta, pa polovljenjem.",
    pro: "Kod dugih grupa pročita samo mali deo niza", con: "Kod kratkih grupa je višestruko sporije od običnog prolaza",
    why: [["Prednost", "Grupa od hiljadu jednakih brojeva se preskoči za dvadesetak čitanja."], ["Mana", "Za svaki pojedinačan broj ima više provera nego običan prolaz."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [];
      let read = 0, write = 0, jumped = false, cut = false;
      const snap = (o) => f.push({ a: [...a], read, write, ...o });
      snap({ hl: ["let mut read = 0", "let mut write = 0"], say: `<code>read</code> će uvek stajati na početku neke grupe jednakih brojeva, a <code>write</code> na mestu za sledeći broj rezultata.` });
      while (read < n) {
        const value = nums[read];
        let step = 1;
        while (read + step < n && nums[read + step] === value) {
          snap({ probe: read + step, st: "found", text: `korak ${step}`, hl: ["while read + step < n"], say: `Grupa vrednosti ${value}: i na mestu ${read + step} je ${value}. ${jumped ? `Korak postaje ${step * 2}.` : `Niz je sortiran, pa grupa ide bar dotle. Sledeći skok je dvostruko duži: ${step * 2}.`}` });
          jumped = true; step *= 2;
        }
        const out = read + step >= n, from = read + Math.floor(step / 2), to = Math.min(n, read + step);
        let end = from; while (end < to && nums[end] === value) end++;
        snap({ probe: out ? undefined : read + step, st: "compare", range: [from, to], next: end, text: `grupa je ${read}..${end}`, hl: ["let from = read + step / 2;", "let to = n.min(read + step);", "let end = from"], say: `${out ? `Skok od ${step} bi izašao iz niza.` : `Na mestu ${read + step} je ${nums[read + step]}, dakle druga grupa.`} ${to - from > 1 ? `Granica je između ${from} i ${to}${cut ? "" : ", i tu se traži polovljenjem"}: nova grupa počinje na mestu ${end}` : `Granica je odmah poznata: ${end}`}${end === n ? ", a to je kraj niza" : ""}.` });
        if (to - from > 1) cut = true;
        const keep = Math.min(end - read, 2), at = write;
        for (let k = 0; k < keep; k++) a[write + k] = value;
        write += keep;
        snap({ wrote: [at, write], text: `min(${end - read}, 2) = ${keep}`, hl: ["let keep = (end - read).min(2);", "nums[write..write + keep].fill(value);"], say: `Grupa ima ${end - read} ${plural(end - read, "član", "člana", "članova")}, pa se ${value} upisuje ${keep === 1 ? "jednom" : "dvaput"}, od mesta ${at}. Čitanje se nastavlja od mesta ${end}.` });
        read = end;
      }
      snap({ done: true, answer: result(a, write), hl: ["write as i32"], say: `Sve grupe su obrađene. ${code(`k = ${write}`)}. Na ovako kratkom nizu se skokovi ne isplate: grupe treba da imaju bar petnaestak članova.` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const st = (i) => (f.done ? (i < f.write ? "found" : "dim") : f.wrote && i >= f.wrote[0] && i < f.wrote[1] ? "found" : i === f.probe ? f.st : f.range && i >= f.range[0] && i < f.range[1] ? "active" : i === f.read ? "active" : i < f.read && i >= f.write ? "dim" : i < f.write ? "seen" : "idle");
      const m = [counter(`upisano: ${f.write}`), ...slots(f.a, 112, st)];
      if (!f.done) {
        if (f.read < n) m.push(above("read", f.read, n, 102));
        if (f.write < n) m.push(below("write", f.write, n, 194, "found"));
        if (f.probe != null) m.push(mark.arc("jump", mid(f.read, n) + 22, mid(f.probe, n), 108, { state: f.st, lift: 32 }));
        if (f.next != null && f.next < n && f.next !== f.probe) m.push(mark.pointer("next", mid(f.next, n), 102, "granica", { state: "compare", down: true }));
      }
      return [...m, ...formula(284, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Sortiran niz je spisak grupa. Od grupe u rezultat ide jedan ili dva broja, bez obzira na to da li ih ima pet ili pet hiljada. Zato nema potrebe čitati svaki: dovoljno je naći gde grupa prestaje.</p>
        <p>Isti postupak je prikazan u zadatku <a href="../leetcode_0026_remove_duplicates/index.html#skokovi">Remove Duplicates from Sorted Array</a>. Jedina razlika je što se ovde pamti i <b>dužina</b> grupe, jer od nje zavisi da li ostaje jedan primerak ili dva.</p>`],
      ["Zašto je granica tačna", `
        <p>Poslednji uspešan skok je pao na istu vrednost, a sledeći ne. Granica je između ta dva mesta, i tamo su prvo svi jednaki, pa svi veći brojevi. To je tačno oblik koji traži ${concept("partition-point", "partition_point")}.</p>`],
      ["Zašto upis ne kvari čitanje", `
        <p>Od grupe dužine g upiše se najviše min(g, 2), dakle nikad više nego što je pročitano. Zato <code>write</code> ne prestiže početak sledeće grupe, i sve od njega nadalje je još netaknuto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u najgorem slučaju.</b> Grupa od g članova košta oko 2 · log g čitanja, a to nikad nije više od nekoliko puta g. Kad različitih vrednosti ima malo, ukupno vreme je mnogo manje od n. Opšti postupak je ${concept("udvostrucavanje", "udvostručavanje")}.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Kada se isplati", `
        <p>Kad prosečna grupa ima bar petnaestak članova, po merenju na ovom računaru. U ovom zadatku to ne mora da bude: vrednosti ima 20.001, pa i niz od 30.000 brojeva može da ima grupe od jednog ili dva člana. Tada svaka plaća i skok i polovljenje, a ništa se ne preskoči.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>n.min(read + step)</code> ograničava deo za pretragu na niz. Bez toga bi isečak izašao iz niza i program bi se prekinuo.</li>
        <li><code>value</code> je kopija broja, pa sme da se upisuje i pošto je njegovo mesto prebrisano.</li></ul>`],
    ],
  };

  // ---------- 4. dva mesta unazad ----------
  const back = {
    id: "dva_unazad", tab: "4. Dva mesta unazad", name: "Dva mesta unazad", file: "two_back", best: true, technique: ["Read and write pointers"], title: "Jedan indeks čita, drugi piše, dva broja se pamte", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Broj ostaje ako je različit od onog koji je <b>u ulazu</b> bio dva mesta pre njega. Do prvog viška se samo čita, a posle njega svaki zadržan broj ide pravo na svoje mesto.",
    pro: "Jedan prolaz, bez dodatne memorije i bez grananja u glavnoj petlji", con: "Pročita svaki broj, i kad su grupe veoma duge",
    why: [["Zašto je izabrano", "Najbolja složenost, a u merenju brzo i sa viškom i bez njega."], ["Zamka", "Broj dva mesta ranije u nizu je možda već prebrisan, pa se pamti sa strane."]],
    frames({ nums }) {
      const a = [...nums], n = a.length, f = [], FIND = "let Some(first) = nums.windows(3).position(|w| w[0] == w[2]) else {";
      const snap = (o) => f.push({ a: [...a], ...o });
      const first = nums.findIndex((v, i) => i + 2 < n && v === nums[i + 2]);
      let before = false;
      for (let i = 0; i + 2 < n && (first < 0 || i <= first); i++) {
        const hit = i === first;
        snap({ look: i, st: hit ? "compare" : "active", text: `${a[i]} ${hit ? "=" : "≠"} ${a[i + 2]}`, hl: [FIND], say: hit ? `Trojka od mesta ${i}: prvi i treći su jednaki, dakle sva tri su ${a[i]}. Treći, na mestu ${i + 2}, je prvi višak u nizu.` : `Trojka od mesta ${i}: ${a[i]} i ${a[i + 2]} se razlikuju, pa u njoj nema tri ista broja. ${before ? "" : "Dok je tako, svi brojevi su već na svom mestu, i ništa se ne upisuje."}` });
        before = true;
      }
      if (first < 0) {
        snap({ done: true, k: n, answer: result(a, n), hl: ["return nums.len() as i32;"], say: `${n < 3 ? "Niz nema ni tri broja, pa viška ne može biti" : "Nijedna trojka nije od istih brojeva, pa viška nema"}. Niz nije ni dodirnut, a ${code("k")} je cela dužina, ${n}.` });
        return f;
      }
      let write = first + 2, two = nums[first], one = nums[first + 1], drop = false, over = false, lied = false;
      snap({ read: first + 2, write, two, one, hl: ["let mut write = first + 2;", "let (mut two_back, mut one_back)"], say: `Upis počinje baš na mestu viška, ${write}. Dva broja pre njega se pamte sa strane: ${code("two_back")} je ${two}, a ${code("one_back")} je ${one}.` });
      for (let read = first + 2; read < n; read++) {
        const v = a[read], keep = v !== two, at = write, shown = { two, one };
        // Da li bi čitanje iz samog niza ovde dalo drugačiji odgovor.
        const trap = a[read - 2] !== two;
        a[at] = v;
        if (keep) write++;
        snap({ read, write: at, at, st: keep ? "found" : "compare", ...shown, text: keep ? `${v} ≠ ${two}   →   write + 1` : `${v} = ${two}   →   write + 0`, hl: ["nums[write] = value;", "write += usize::from(value != two_back);"],
          say: (keep
            ? `${v} se upisuje na mesto ${at}. U ulazu je dva mesta pre njega bilo ${two}, pa ${v === one ? "je ovo tek drugi primerak" : "ovo nije treći primerak"}, i upis važi: ${code("write")} prelazi na ${write}. ${over ? "" : "Na tom mestu je bio višak, i on je sada prebrisan."}`
            : `${v} se upisuje na mesto ${at}, ali je i dva mesta ranije bilo ${two}. ${drop ? `${code("write")} zato stoji.` : `Ovo je višak, pa ${code("write")} ostaje na ${at}, i sledeći upis ide preko njega.`}`)
            + (trap && !lied ? ` U samom nizu je na mestu ${read - 2} sada ${a[read - 2]}, jer je prebrisano. Zato se gleda zapamćeni broj.` : "") });
        if (trap) lied = true;
        if (keep) over = true; else drop = true;
        [two, one] = [one, v];
      }
      snap({ done: true, k: write, answer: result(a, write), hl: ["write as i32"], say: `Kraj niza, i ${code(`k = ${write}`)}. Na ${plural(n - write, "preostalom mestu", `preostala ${n - write} mesta`, `preostalih ${n - write} mesta`)} je ostalo šta bilo, i to niko ne gleda.` });
      return f;
    },
    draw(f) {
      const n = f.a.length;
      const st = (i) => {
        if (f.done) return i < f.k ? "found" : "dim";
        if (f.look != null) return i === f.look || i === f.look + 2 ? f.st : i < f.look ? "seen" : "idle";
        return i === f.at ? f.st : i === f.read ? "active" : i < f.write ? "seen" : i < f.read ? "dim" : "idle";
      };
      const m = [...slots(f.a, 116, st)];
      if (f.look != null) m.push(mark.arc("cmp", mid(f.look, n), mid(f.look + 2, n), 112, { state: f.st, lift: 30 }));
      if (f.two != null) m.push(mark.text("two", 24, 30, `two_back = ${f.two}`, { cls: "strong", size: 16 }), mark.text("one", W - 24, 30, `one_back = ${f.one}`, { anchor: "end", cls: "strong", size: 16 }));
      if (f.read != null) m.push(above("read", f.read, n, 106), below("write", f.write, n, 198, f.st || "found"));
      if (f.at != null && f.at !== f.read) m.push(mark.arc("move", mid(f.read, n) - 22, mid(f.at, n), 112, { state: f.st, lift: 28 }));
      return [...m, ...formula(290, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Osnova je ${concept("citanje-i-pisanje", "čitanje i pisanje")}, isto kao u <a href="../leetcode_0026_remove_duplicates/index.html#citanje_i_pisanje">zadatku 26</a>: jedan indeks čita sve, a drugi se pomera samo kad je upisan broj koji ostaje. Menja se uslov. Umesto „različit od prethodnog“, sada je „različit od onog <b>dva mesta ranije</b>“.</p>
        <p>Brojač primeraka nije potreban. Sortiran niz sam kaže da je između dva jednaka broja i treći jednak.</p>`],
      ["Dva mesta ranije, ali gde", `
        <p>Na mestu <code>read - 2</code> u nizu možda više nije broj iz ulaza, jer upisi zaostaju za čitanjem. Iz prebrisanog mesta se dobija pogrešan odgovor. Zato se poslednja dva pročitana broja nose u promenljivama <code>two_back</code> i <code>one_back</code>.</p>
        <p>Primer: u <code>[1, 1, 1, 1, 2, 2, 3]</code> se, kad se čita druga dvojka, dva mesta ranije u ulazu nalazi 1.</p>`],
      ["Poznatiji oblik", `
        <p>Češće se sreće poređenje sa već <b>upisanim</b> delom, bez dodatnih promenljivih:</p>
        <pre>if value != nums[write - 2] {
    nums[write] = value;
    write += 1;
}</pre>
        <p>I to je tačno, iz drugog razloga: <code>nums[write - 2]</code> je pretposlednji zadržan broj. Ako je isti, dva primerka su već u rezultatu. Prednost je što se lako uopšti: za „najviše k“ se umesto 2 napiše k.</p>
        <p>Mana je u brzini. Svaki krug čita mesto koje je možda upravo upisano u prethodnom, pa mora da sačeka taj upis. U probi je taj oblik, i napisan bez grananja, bio oko dva i po puta sporiji od izabranog. Brojevi u promenljivama ne čekaju ništa.</p>`],
      ["Zašto se prvo traži prva trojka", `
        <p>Dok nema viška, <code>write</code> i <code>read</code> su na istom mestu, pa bi svaki upis upisao broj preko samog sebe. ${concept("windows", "windows(3)")} taj deo samo pročita, i to brže nego glavna petlja.</p>
        <p>Usput nestaje i poseban slučaj za kratke nizove. Niz od jednog ili dva broja nema nijednu trojku, pa se odmah vraća njegova dužina.</p>`],
      ["Zašto nema if u petlji", `
        <p>Upis je bezuslovan, a <code>usize::from(value != two_back)</code> je 1 ili 0. Mesto <code>write</code> je uvek već pročitano, pa suvišan upis ne može ništa da pokvari. Procesor tako nema šta da pogađa, i vreme ne zavisi od toga kako su grupe raspoređene.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki broj se pročita najviše dvaput: prvih nekoliko u traženju trojke, ostali u glavnoj petlji.</p>
        <p><b>Memorija, O(1).</b> Dva indeksa i dva zapamćena broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("position", "position")} vraća mesto prve trojke koja ispunjava uslov, a ${concept("let-else", "let else")} završava funkciju kad takve nema.</li>
        <li><code>(two_back, one_back) = (one_back, value)</code> menja obe promenljive odjednom. Desna strana se izračuna cela pre upisa, pa pomoćna promenljiva ne treba.</li>
        <li><code>nums</code> se ne skraćuje. U stvarnom programu bi na kraju stajalo i <code>nums.truncate(write)</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 80, title: "Remove Duplicates from Sorted Array II", difficulty: "Srednje", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array-ii/",
    meta: {
      date: "2026-12-13",
      card: "bez-duplikata",
      summary: "U sortiranom nizu ostavi svaku vrednost najviše dvaput.",
      topics: ["Array"],
      techniques: ["Binary search", "Read and write pointers", "Two pointers", "In-place modification", "Counting", "Doubling"],
      structures: ["Vec"],
      rust: ["entry", "fill", "let else", "partition_point", "position", "Vec::remove", "windows"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "Grupe raznih dužina", values: { nums: "0, 1, 1, 1, 1, 2, 2, 3, 3, 3" } },
        { label: "LeetCode 1", values: { nums: "1, 1, 1, 2, 2, 3" } },
        { label: "LeetCode 2", values: { nums: "0, 0, 1, 1, 1, 1, 2, 3, 3" } },
        { label: "Duga grupa", values: { nums: "5, 5, 5, 5, 5, 5, 5, 5, 5, 8" } },
        { label: "Samo parovi", values: { nums: "-4, -4, 0, 0, 2, 2, 9, 9" } },
        { label: "Bez duplikata", values: { nums: "-3, -1, 0, 2, 7" } },
        { label: "Dva broja", values: { nums: "4, 4" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); return +t + 0; });
        if (!nums.length || nums.length > 10) throw new Error("nums: za prikaz treba od 1 do 10 brojeva.");
        if (nums.some((x) => Math.abs(x) > 999)) throw new Error("nums: za prikaz treba broj između −999 i 999.");
        if (nums.some((x, i) => i && x < nums[i - 1])) throw new Error("nums: niz mora da bude sortiran, od najmanjeg ka najvećem.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 10), range = 1 + Math.floor(rnd() * 6);
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * range) - 2).sort((a, b) => a - b) };
      },
      valid: ({ nums }, ans) => ans.k === kept(nums).length && JSON.stringify(ans.nums) === JSON.stringify(kept(nums)),
    },
    scenes: [task, shift, count, jump, back],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["full", "od −10.000 do 10.000"], ["hundred", "od −100 do 100"], ["few", "pet vrednosti"], ["distinct", "bez duplikata"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Prva tri rasporeda zadatak dozvoljava. U poslednjem su svi brojevi različiti, pa za 30.000 izlaze iz dozvoljenog opsega. Tu je da pokaže ponašanje kad nema nikakvog viška.",
      verdictTitle: "Izabrano: dva mesta unazad",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const time = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const full = at("full", 30000), hun = at("hundred", 30000), few = at("few", 30000), small = at("full", 1000);
        const from = (l) => bench[l].find((r) => r.jump_groups < r.two_back)?.n;
        return `<p>Jedan prolaz, bez dodatne memorije, i bez grananja u glavnoj petlji. Za 30.000 brojeva iz celog dozvoljenog opsega, što je granica zadatka, traje ${time(full.two_back)}.</p>
        <ul><li><b>Zašto ne izbacivanje:</b> svaki višak pomera ceo ostatak niza. Za isti niz traje ${time(full.shift_left)}, a kad su vrednosti samo od −100 do 100, pa je viška mnogo više, ${time(hun.shift_left)}. Na hiljadu brojeva skoro bez viška je samo ${x(small.shift_left, small.two_back)} puta sporije, pa se na kratkom nizu problem lako previdi.</li>
        <li><b>Zašto ne prebrojavanje:</b> traži dodatnu memoriju, što zadatak ne dozvoljava, i za 30.000 brojeva je ${x(full.count_map, full.two_back)} puta sporije.</li>
        <li><b>Zašto ne skokovi:</b> ista granica u najgorem slučaju, ali na celom opsegu vrednosti su za 30.000 brojeva ${x(full.jump_groups, full.two_back)} puta sporiji, jer su grupe kratke.</li>
        <li><b>Gde izabrano gubi:</b> na nizovima sa malo različitih vrednosti, gde skokovi preskaču duge grupe. Za 30.000 brojeva od −100 do 100 su ${x(hun.two_back, hun.jump_groups)} puta brži, a sa samo pet različitih vrednosti ${x(few.two_back, few.jump_groups)} puta.${from("few") ? ` Sa pet vrednosti su ispred već od n = ${num(from("few"))}` : ""}${from("hundred") ? `, a sa dvesta tek od n = ${num(from("hundred"))}` : ""}${from("few") ? "." : ""} I tada izabrano traje najviše ${time(Math.max(hun.two_back, few.two_back))}, a na kratkim grupama skokovi gube mnogo više nego što ovde dobiju.</li></ul>`;
      },
      article: [
        ["Četiri odgovora na pitanje koji je ovo primerak", `
          <ul><li><b>Izbacivanje</b> gleda dva mesta unazad u nizu koji je uvek sređen, jer se višak odmah ukloni.</li>
          <li><b>Prebrojavanje</b> doslovno izbroji sve primerke.</li>
          <li><b>Skokovi</b> izmere celu grupu odjednom.</li>
          <li><b>Dva mesta unazad</b> gleda ulaz, i to preko dva zapamćena broja.</li></ul>`],
        ["Od jednog primerka do dva, i dalje", `
          <p>Rešenja za <a href="../leetcode_0026_remove_duplicates/index.html">zadatak 26</a> i ovaj razlikuju se u jednom broju. Tamo se gleda jedno mesto unazad, ovde dva. Za „najviše k“ bi se gledalo k mesta, pa bi trebalo pamtiti k brojeva. Za veće k je zato praktičniji oblik koji poredi sa <code>nums[write - k]</code>, jer ne traži nijednu dodatnu promenljivu.</p>`],
        ["Zašto opseg vrednosti menja sliku", `
          <p>U zadatku 26 su vrednosti bile od −100 do 100, pa je svaki dug niz morao da ima duge grupe. Skokovi su zato na najdužim nizovima pobeđivali. Ovde je opseg sto puta širi, i na nizu od 30.000 nasumičnih brojeva grupe u proseku nemaju ni dva člana.</p>
          <p>Prebaci raspored sa „od −10.000 do 10.000“ na „od −100 do 100“ i linija skokova se odmah spusti. Kod je isti, promenio se samo ulaz.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Najviše jedan:</b> ${concept("dedup", "dedup")} iz biblioteke.</li>
          <li><b>Najviše dva:</b> izabrano rešenje, pa <code>truncate</code>.</li>
          <li><b>Najviše k:</b> poređenje sa <code>nums[write - k]</code>.</li>
          <li><b>Niz nije sortiran:</b> prvo sortiraj. Ako redosled mora da ostane, mapa sa brojačima i isti upis unapred.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojač grupe.</b> Uz čitanje i pisanje se broji koji je primerak po redu, a na početku nove grupe se broj vraća na jedan. To je isti prolaz sa drugačije zapisanim uslovom, i jednom promenljivom koju treba vraćati.</li>
          <li><b>Poređenje sa upisanim delom.</b> Opisano je uz <a href="#dva_unazad">izabrano rešenje</a>, zajedno sa razlogom zašto je sporije.</li>
          <li><b><code>dedup_by</code>.</b> Metoda iz biblioteke vidi samo prethodni zadržan broj, pa bi i njoj trebao brojač sa strane.</li>
          <li><b>Nov niz pa prepisivanje.</b> Isti posao uz nepotrebnu kopiju.</li></ul>`],
      ],
    },
  });
})();
