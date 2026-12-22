// Two Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 64, GAP = 14;
  const left = (i, n, s = S) => (W - (n * (s + GAP) - GAP)) / 2 + i * (s + GAP);
  const mid = (i, n) => left(i, n) + S / 2;
  const eq = (a, b, sum) => `${a} + ${b < 0 ? `(${b})` : b} = ${sum}`;
  const minus = (a, b) => `${a} − ${b < 0 ? `(${b})` : b}`;

  /** Niz kao red polja; `state(i)` daje stanje polja. */
  const row = (nums, y, state) => nums.map((v, i) => mark.cell("a" + i, left(i, nums.length), y, S, S, v, { sub: i, state: state(i) }));
  const targetLabel = (target) => mark.text("target", W - 24, 34, `target = ${target}`, { anchor: "end", cls: "strong", size: 18 });
  const counter = (text) => mark.text("count", 24, 34, text, { cls: "label", size: 15 });
  const NO_PAIR = "Nijedan par ne daje traženi zbir, pa funkcija vraća prazan niz. Na LeetCode-u se to ne dešava: zadatak garantuje tačno jedno rešenje.";

  function firstPair({ nums, target }) {
    for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) return [i, j];
    return [];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 300,
    lead: "Dat je niz <code>nums</code> i broj <code>target</code>. Vrati <b>indekse</b> dva različita elementa čiji je zbir <code>target</code>.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli cenovnik i tačan iznos koji želiš da potrošiš na dve stvari. Treba da kažeš koje dve stavke sa spiska zajedno koštaju baš toliko, i to tako što navedeš njihove redne brojeve, a ne cene. To je Two Sum.</p>
        <p>Funkcija dobija niz celih brojeva <code>nums</code> i ceo broj <code>target</code>. Vraća niz od dva indeksa, recimo <code>i</code> i <code>j</code>, za koje važi:</p>
        <pre>nums[i] + nums[j] == target
i != j</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Niz ima od 2 do 10.000 elemenata.</b> To je dovoljno malo da i sporo rešenje prođe, ali dovoljno veliko da se razlika između rešenja jasno vidi.</li>
        <li><b>Vrednosti i <code>target</code> su između −10<sup>9</sup> i 10<sup>9</sup>.</b> Mogu da budu negativne ili nula, pa ne važi prečica „preskoči brojeve veće od targeta“. Zbir dva takva broja staje u <code>i32</code>, čija je gornja granica 2.147.483.647.</li>
        <li><b>Postoji tačno jedno rešenje.</b> Može da se stane na prvom nađenom paru, a slučaj bez rešenja ne mora posebno da se obrađuje.</li>
        <li><b>Niz nije sortiran.</b> O redosledu brojeva ne sme ništa da se pretpostavi.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Isti element dvaput.</b> Za <code>nums = [3, 2, 4]</code> i <code>target = 6</code> odgovor nije <code>[0, 0]</code>, iako je 3 + 3 = 6. Ispravno je <code>[1, 2]</code>.</li>
        <li><b>Iste vrednosti na različitim mestima su u redu.</b> Za <code>[3, 3]</code> i <code>target = 6</code> odgovor jeste <code>[0, 1]</code>. Porede se indeksi, a ne vrednosti.</li>
        <li><b>Indeksi, a ne vrednosti.</b> Ko sortira niz mora da sačuva originalne položaje.</li></ul>`],
      ["Od pitanja o paru do pitanja o jednom broju", `
        <p>Na prvi pogled se traže dve nepoznate, pa deluje da moraju da se isprobaju sve kombinacije. Ali čim se izabere prvi broj <code>x</code>, drugi više nije slobodan: mora da bude baš <code>target − x</code>. Taj broj ovde zovemo <b>dopuna</b>.</p>
        <p>Tako se zadatak svodi na jedno pitanje koje se ponavlja za svaki element: da li moja dopuna postoji u nizu i na kom je indeksu? Svako od četiri rešenja na njega odgovara drugačije:</p>
        <ol><li>Gruba sila svaki put pregleda ostatak niza.</li>
        <li>Sortiranje uređuje brojeve, pa iz svakog poređenja sazna koji broj može da odbaci.</li>
        <li>HashMap u dva prolaza unapred napravi imenik svih brojeva.</li>
        <li>HashMap u jednom prolazu pravi isti imenik usput, dok traži.</li></ol>`],
    ],
    frames(input) {
      const { nums, target } = input, pair = firstPair(input), f = [];
      f.push({ say: `Ulaz je niz od ${nums.length} brojeva i <code>target = ${target}</code>. U poljima su vrednosti, a ispod svakog polja je njegov indeks. Brojanje kreće od nule, pa poslednji element ima indeks ${nums.length - 1}. Treba naći dva polja čije vrednosti zajedno daju tačno ${target}.` });
      if (pair[0] !== 0 || pair[1] !== 1)
        f.push({ a: 0, b: 1, mode: "compare", say: `Biraju se dva polja i sabiraju. Ovde je <code>${eq(nums[0], nums[1], nums[0] + nums[1])}</code>, a treba ${target}, pa ovaj par ne valja. Polja ne moraju da budu susedna: dozvoljena su bilo koja dva različita mesta u nizu.` });
      const self = nums.findIndex((v) => v * 2 === target);
      if (self >= 0 && !pair.includes(self))
        f.push({ a: self, mode: "compare", self: true, say: `Zamka: <code>${eq(nums[self], nums[self], target)}</code>, ali to je isti element upotrebljen dvaput, a zadatak traži dva različita indeksa. Kad bi se broj ${nums[self]} u nizu pojavio još jednom, taj par bi bio ispravan. Na ovu zamku treba paziti u svakom rešenju.` });
      if (pair.length)
        f.push({ a: pair[0], b: pair[1], mode: "found", say: `Ovaj par valja: <code>${eq(nums[pair[0]], nums[pair[1]], target)}</code>. Odgovor su indeksi <code>[${pair}]</code>, a ne vrednosti <code>[${nums[pair[0]]}, ${nums[pair[1]]}]</code>. Redosled indeksa nije bitan, pa bi i <code>[${pair[1]}, ${pair[0]}]</code> bilo prihvaćeno.` });
      else f.push({ say: NO_PAIR });
      f.push({ needs: true, a: pair[0], b: pair[1], mode: pair.length ? "found" : "idle", answer: pair, say: `Ključno zapažanje: svakom broju <code>x</code> odgovara tačno jedna dopuna, <code>target − x</code>. Zato pitanje „koji par?“ postaje „da li moja dopuna postoji u nizu?“. Rešenja se razlikuju po tome kako brzo odgovaraju na to pitanje.` });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, y = 110;
      const m = [targetLabel(target), mark.text("nums", 24, 34, "nums", { cls: "label" }), ...row(nums, y, (i) => (i === f.a || i === f.b ? f.mode : "idle"))];
      if (f.b != null) m.push(mark.arc("pair", mid(f.a, n), mid(f.b, n), y - 6, { state: f.mode }));
      if (f.self) m.push(mark.text("self", mid(f.a, n), y - 18, "2 × isti", { anchor: "middle", cls: "strong" }));
      if (f.needs) {
        m.push(mark.text("needl", 24, 226, "dopuna", { cls: "label" }));
        nums.forEach((v, i) => m.push(mark.cell("n" + i, left(i, n), 236, S, 40, target - v, { state: i === f.a || i === f.b ? f.mode : "ghost", size: 17 })));
      }
      return m;
    },
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Gruba sila: probaj svaki par", height: 450,
    time: "O(n²)", space: "O(1)",
    lead: "Za svako <code>i</code> prođi sve <code>j</code> desno od njega i proveri zbir. Trougao ispod niza pokazuje koliko parova ima: n·(n−1)/2.",
    pro: "Bez dodatne memorije; najbrže za desetak elemenata", con: "Za deset puta duži niz radi sto puta duže",
    why: [["Prednost", "Ništa se ne pamti i nema šta da se pogreši."], ["Mana", "Isti brojevi se čitaju iznova. Za n = 10.000 to je skoro 50 miliona parova."]],
    article: [
      ["Ideja", `
        <p>Ovo je rešenje do kog se dolazi bez ikakvog trika: ako se traži par, proveri sve parove. Uzmi prvi broj i saberi ga redom sa svima posle njega. Ako nijedan zbir ne odgovara, uzmi drugi broj i ponovi isto.</p>
        <p>Vredi krenuti odavde iako rešenje nije najbolje. Očigledno je tačno, pa služi kao merilo za proveru ostalih, a uz to jasno pokazuje gde se gubi vreme.</p>`],
      ["Zašto j kreće od i + 1", `
        <p>Kad bi <code>j</code> svaki put kretalo od nule, pojavila bi se dva problema. Par (1, 3) bi se proverio dvaput, drugi put kao (3, 1), a za <code>j = i</code> bi se broj sabrao sam sa sobom i mogao bi da da pogrešan odgovor.</p>
        <p>Početak od <code>i + 1</code> rešava oba odjednom. Na slici se to vidi po tome što su parovi trougao, a ne ceo kvadrat.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²).</b> Prvi broj ima n − 1 kandidata, drugi n − 2, i tako do jednog. Ukupno je to n·(n − 1)/2 parova. Za 6 elemenata to je 15, za 100 je 4.950, a za 10.000 čak 49.995.000. Kad se niz produži deset puta, posla ima oko sto puta više.</p>
        <p><b>Memorija, O(1).</b> Pamte se samo dva brojača, bez obzira na dužinu niza. To je jedino rešenje od četiri koje ne traži dodatni prostor.</p>`],
      ["Gde se gubi vreme", `
        <p>Za svako <code>i</code> unutrašnja petlja ponovo čita brojeve koje je već videla i ništa od toga ne pamti. Sledeća rešenja uklanjaju baš to ponavljanje: jedno tako što brojeve uredi, a druga dva tako što ih zapamte.</p>`],
      ["Kada je ovo ipak dobar izbor", `
        <p>Za vrlo kratke nizove. Do desetak elemenata je gruba sila u merenju najbrža, jer nema ni sortiranja, ni zauzimanja memorije, ni računanja heša. O(n²) govori kako vreme raste, a ne koliko traje na malom ulazu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i + 1..nums.len()</code> je opseg u koji gornja granica nije uključena. Kad je <code>i</code> poslednji indeks, opseg je prazan i petlja se preskače, pa poseban uslov nije potreban.</li>
        <li><code>i as i32</code> je potrebno jer se nizovi indeksiraju tipom <code>usize</code>, a LeetCode traži <code>Vec&lt;i32&gt;</code>. Indeks je najviše 9.999, pa se pretvaranjem ništa ne gubi.</li></ul>`],
    ],
    frames({ nums, target }) {
      const f = [{ done: 0, hl: ["for i in"], say: "Spoljna petlja bira prvi broj, a unutrašnja drugi. <code>j</code> kreće od <code>i + 1</code>, pa se nijedan par ne proverava dvaput i nijedan broj se ne sabira sam sa sobom. Svaki kvadratić u trouglu ispod niza je jedan par: isprekidan još nije proveren, a ispunjen jeste." }];
      let done = 0;
      for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) {
        done++;
        const sum = nums[i] + nums[j], ok = sum === target;
        f.push({ i, j, done, ok, hl: ["== target"], say: `<code>${eq(nums[i], nums[j], sum)}</code>, ${ok ? "to je traženi zbir." : `a treba ${target}. ${j + 1 < nums.length ? "Idi na sledeće <code>j</code>." : `Kraj reda: broj ${nums[i]} je isproban sa svima desno od sebe i ni sa jednim ne daje ${target}. Zato se <code>i</code> pomera na sledeći broj, a <code>j</code> kreće ispočetka, odmah iza njega.`}`}${done === 1 && !ok ? " Program iz ovog promašaja ništa ne pamti, pa će iste brojeve čitati ponovo." : ""}` });
        if (ok) { f.push({ i, j, done, ok, answer: [i, j], hl: ["return vec![i"], say: `Vraća se <code>[${i}, ${j}]</code> posle ${done} od ukupno ${(nums.length * (nums.length - 1)) / 2} parova. <code>return</code> prekida obe petlje odjednom, pa se preostali parovi ne proveravaju.` }); return f; }
      }
      f.push({ done, answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, y = 100, c = 26, gx = 150, gy = 262, st = f.ok ? "found" : "compare", on = f.i != null;
      const m = [targetLabel(target), counter(`provereno parova: ${f.done}`), ...row(nums, y, (i) => (i === f.i ? (f.ok ? "found" : "active") : i === f.j ? st : "idle"))];
      if (on) m.push(
        mark.arc("pair", mid(f.i, n), mid(f.j, n), y - 6, { state: st }),
        mark.pointer("i", mid(f.i, n), 188, "i", { state: f.ok ? "found" : "active" }), mark.pointer("j", mid(f.j, n), 188, "j", { state: st }),
        mark.text("sum", 420, 320, eq(nums[f.i], nums[f.j], nums[f.i] + nums[f.j]), { cls: "strong", size: 22 }),
        mark.text("rel", 420, 350, f.ok ? `= target` : `≠ ${target}`, { size: 18 }));
      m.push(mark.text("gi", gx - 30, gy + 17, "i ↓", { anchor: "end", cls: "label", size: 14 }), mark.text("gj", gx - 10, gy - 8, "j →", { anchor: "end", cls: "label", size: 14 }));
      let k = 0;
      for (let i = 0; i < n - 1; i++) {
        m.push(mark.text("r" + i, gx - 10, gy + i * c + 17, i, { anchor: "end", size: 13 }), mark.text("c" + i, gx + i * c + c / 2 - 1, gy - 8, i + 1, { anchor: "middle", size: 13 }));
        for (let j = i + 1; j < n; j++) {
          k++;
          const now = i === f.i && j === f.j;
          m.push(mark.cell(`p${i}_${j}`, gx + (j - 1) * c, gy + i * c, c - 3, c - 3, "", { state: now ? st : k < f.done || (k === f.done && !on) ? "seen" : "ghost" }));
        }
      }
      return m;
    },
  };

  // ---------- 2. sortiranje + dva pokazivača ----------
  const sorted = {
    id: "dva_pokazivaca", tab: "2. Sortiranje + dva pokazivača", name: "Sortiranje + dva pokazivača", file: "sort_two_pointers", title: "Sortiraj, pa steži sa oba kraja", height: 430,
    time: "O(n log n)", space: "O(n)",
    lead: "U sortiranom nizu zbir krajeva govori na koju stranu treba ići. Pošto se traže <b>originalni</b> indeksi, sortiraju se indeksi, a ne sami brojevi.",
    pro: "Prolaz kroz memoriju po redu, u praksi vrlo brzo", con: "Uvek sortira ceo niz, i kad je par na samom početku",
    why: [["Prednost", "Svaki korak odbacuje jedan broj zauvek, pa posle sortiranja treba najviše n − 1 koraka."], ["Mana", "Sortiranje košta O(n log n), a originalni indeksi moraju da se čuvaju."]],
    article: [
      ["Ideja", `
        <p>U nesortiranom nizu promašaj ne govori ništa o ostalim parovima. U sortiranom govori mnogo: ako je zbir premali, treba veći broj, a ako je prevelik, treba manji, i tačno se zna na kojoj su strani.</p>
        <p>Zato se brojevi prvo sortiraju, pa se jedan pokazivač stavi na najmanji, a drugi na najveći. Gleda se njihov zbir i pomera se onaj pokazivač koji zbir vodi ka cilju. Pokazivači idu jedan ka drugom dok ne nađu par ili se ne sretnu.</p>`],
      ["Zašto se ne preskače rešenje", `
        <p>Pitanje koje se prirodno nameće je: kad se jedan broj odbaci, da li je možda odbačen deo rešenja? Nije, i evo zašto.</p>
        <p>Recimo da je zbir <code>L + R</code> premali. <code>R</code> je najveći broj koji je još u igri, pa <code>L</code> sa bilo kojim drugim preostalim brojem daje isti ili još manji zbir. Znači da <code>L</code> ne može da bude deo rešenja i bezbedno se odbacuje. Kad je zbir prevelik, isto važi za <code>R</code>: on je već u paru sa najmanjim preostalim.</p>
        <p>Svaki korak dakle odbacuje jedan broj, a sa njim i sve njegove preostale parove odjednom. Gruba sila bi ih proveravala pojedinačno.</p>`],
      ["Zašto se sortiraju indeksi", `
        <p>Zadatak traži položaje u originalnom nizu, a sortiranje ih briše. Kad bi se sortirao sam <code>nums</code>, par bi se našao, ali se ne bi znalo odakle je došao.</p>
        <p>Zato se pravi pomoćni niz <code>order</code> sa indeksima, koji se sortira po vrednosti na koju indeks pokazuje. Primer:</p>
        <pre>nums          = [3, 8, 11, 2, 7, 15]
order         = [3, 0, 4, 1, 2, 5]
nums[order[]] = [2, 3, 7, 8, 11, 15]</pre>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Sortiranje je O(n log n), a pokazivači zajedno naprave najviše n − 1 koraka, što je O(n). Veći deo preovladava, pa ukupno vreme određuje sortiranje.</p>
        <p><b>Memorija, O(n).</b> Potreban je niz od n indeksa. Samo sortiranje radi u mestu i ne traži dodatni niz.</p>`],
      ["Kada je ovo najbolje rešenje", `
        <p>Kad je niz već sortiran. Tada otpadaju i sortiranje i niz indeksa, pa ostaju O(n) vreme i O(1) memorija. To je baš LeetCode zadatak 167, Two Sum II. Isti postupak je i osnova za zadatak 15, 3Sum.</p>
        <p>Ovde je mana to što se sortira uvek, čak i kad je par na prva dva mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>sort_unstable_by_key</code> ne čuva redosled jednakih elemenata, ali zato ne zauzima dodatnu memoriju i obično je brži od <code>sort_by_key</code>.</li>
        <li><code>sum.cmp(&target)</code> vraća <code>Ordering</code> sa tri moguće vrednosti. <code>match</code> mora da pokrije sve tri, pa kompajler prijavljuje grešku ako se neka zaboravi.</li>
        <li><code>saturating_sub(1)</code> sprečava odlazak ispod nule kod praznog niza. <code>usize</code> nema negativne vrednosti, pa bi obično <code>0 - 1</code> u razvojnoj verziji prekinulo program.</li></ul>`],
    ],
    frames({ nums, target }) {
      const n = nums.length, id = nums.map((_, i) => i), order = [...id].sort((a, b) => nums[a] - nums[b]);
      const f = [
        { order: id, hl: ["let mut order"], say: "Napravi se niz indeksa <code>0..n</code>. Broj ispod polja je originalni indeks. On mora da ostane vezan za svoju vrednost, jer se na kraju vraća baš on, a posle sortiranja se po položaju više ne vidi odakle je broj došao." },
        { order, hl: ["order.sort"], say: "Indeksi se sortiraju po vrednosti na koju pokazuju, od najmanje ka najvećoj. Niz <code>nums</code> pritom ostaje netaknut, a menja se samo redosled indeksa u <code>order</code>. Ovo je najskuplji deo rešenja, O(n log n)." }];
      let l = 0, r = n - 1, steps = 0;
      f.push({ order, l, r, steps, hl: ["let (mut l"], say: "<code>L</code> stoji na najmanjem, a <code>R</code> na najvećem broju. Pomeranjem <code>L</code> udesno zbir može samo da poraste ili ostane isti, a pomeranjem <code>R</code> ulevo samo da se smanji ili ostane isti. Zato se posle svakog poređenja tačno zna koji pokazivač treba pomeriti." });
      while (l < r) {
        steps++;
        const a = nums[order[l]], b = nums[order[r]], sum = a + b, base = { order, l, r, steps, sum };
        if (sum === target) {
          f.push({ ...base, ok: true, hl: ["let sum"], say: `<code>${eq(a, b, sum)}</code>, to je traženi zbir.` });
          f.push({ ...base, ok: true, answer: [order[l], order[r]], hl: ["Ordering::Equal =>"], say: `Vraćaju se originalni indeksi <code>[${order[l]}, ${order[r]}]</code>, nađeni u ${steps}. koraku posle sortiranja.` });
          return f;
        }
        f.push({ ...base, hl: ["let sum"], say: `<code>${eq(a, b, sum)}</code>, ${sum < target ? "manje" : "više"} od ${target}. Na osi ispod se vidi da je zbir ${sum < target ? "levo" : "desno"} od cilja, pa ga treba ${sum < target ? "povećati" : "smanjiti"}.` });
        if (sum < target) { l++; f.push({ order, l, r, steps, sum, hl: ["Ordering::Less =>"], say: `Zbir je premali. Broj ${a} je već uparen sa najvećim preostalim, pa ni sa jednim drugim ne može da dostigne ${target}. Odbacuje se, <code>L</code> ide udesno.` }); }
        else { r--; f.push({ order, l, r, steps, sum, hl: ["Ordering::Greater =>"], say: `Zbir je prevelik. Broj ${b} je već uparen sa najmanjim preostalim, pa ni sa jednim drugim ne može da se spusti na ${target}. Odbacuje se, <code>R</code> ide ulevo.` }); }
      }
      f.push({ order, l, r, steps, answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw(f, { nums, target }) {
      const n = nums.length, y = 90, on = f.l != null, pos = [];
      f.order.forEach((i, p) => (pos[i] = p));
      const state = (p) => (!on ? "idle" : p < f.l || p > f.r ? "dim" : p === f.l || p === f.r ? (f.ok ? "found" : p === f.l ? "active" : "compare") : "idle");
      const m = [targetLabel(target), counter(on ? `koraka posle sortiranja: ${f.steps}` : "sortiranje"),
        ...nums.map((v, i) => mark.cell("a" + i, left(pos[i], n), y, S, S, v, { sub: i, state: state(pos[i]) }))];
      if (!on) return m;
      const same = f.l === f.r ? 14 : 0;
      m.push(mark.pointer("L", mid(f.l, n) - same, 180, "L", { state: f.ok ? "found" : "active" }), mark.pointer("R", mid(f.r, n) + same, 180, "R", { state: f.ok ? "found" : "compare" }));
      // Brojevna osa: gde je zbir u odnosu na target.
      const lo = Math.min(target, 2 * Math.min(...nums)), hi = Math.max(target, 2 * Math.max(...nums));
      const x = (v) => 90 + ((v - lo) / (hi - lo || 1)) * (W - 180), ay = 320;
      m.push(mark.link("axis", 60, ay, W - 60, ay), mark.pointer("t", x(target), ay - 3, `target ${target}`, { down: true, state: "found" }));
      if (f.sum != null) m.push(mark.pointer("s", x(f.sum), ay + 3, `zbir ${f.sum}`, { state: f.ok ? "found" : "idle" }));
      m.push(mark.text("lo", 60, ay + 62, "← manji zbir", { cls: "label", size: 14 }), mark.text("hi", W - 60, ay + 62, "veći zbir →", { anchor: "end", cls: "label", size: 14 }));
      return m;
    },
  };

  // ---------- 3. i 4. HashMap ----------
  // Mapa u kadru: spisak {key, i, slot}; polje „m<i>“ leti iz niza u mapu.
  const put = (map, key, i) => {
    const old = map.find((e) => e.key === key);
    return old ? map.map((e) => (e === old ? { ...e, i } : e)) : [...map, { key, i, slot: map.length }];
  };
  const drawMap = (name) => (f, { nums, target }) => {
    const n = nums.length, y = 70, my = 318, w = 84, g = 8, mx = (W - (n * (w + g) - g)) / 2;
    const m = [targetLabel(target), counter(f.count)];
    nums.forEach((v, i) => {
      const e = f.map.find((q) => q.i === i);
      if (e) m.push(mark.cell("m" + i, mx + e.slot * (w + g), my, w, 46, `${e.key} → ${i}`, { size: 16, state: e.i === f.hit ? (f.ok ? "found" : "compare") : e.i === f.fresh ? "active" : "idle" }));
      else if (!(f.gone || []).includes(i)) m.push(mark.cell("m" + i, left(i, n) + 4, y + 4, S - 8, S - 8, v, { size: 16 }));
    });
    m.push(...row(nums, y, (i) => (f.ok && (i === f.i || i === f.hit) ? "found" : i === f.i ? "active" : f.isSeen?.(i) ? "seen" : "idle")));
    if (f.i != null) m.push(mark.pointer("i", mid(f.i, n), 160, "i", { state: f.ok ? "found" : "active" }));
    if (f.need != null) {
      m.push(mark.text("need", W / 2, 232, `dopuna = ${minus(target, nums[f.i])} = ${f.need}`, { anchor: "middle", cls: "strong", size: 20 }));
      if (f.result) m.push(mark.text("res", W / 2, 260, f.result, { anchor: "middle", size: 16 }));
    }
    m.push(mark.text("mapl", mx, my - 14, `${name}: broj → indeks`, { cls: "label", size: 14 }));
    for (let s = 0; s < n; s++) if (!f.map.some((e) => e.slot === s)) m.push(mark.cell("slot" + s, mx + s * (w + g), my, w, 46, "", { state: "ghost" }));
    return m;
  };

  const twoPass = {
    id: "hash_dva_prolaza", tab: "3. HashMap, dva prolaza", name: "HashMap, dva prolaza", file: "hash_two_pass", title: "HashMap: prvo upiši sve, pa traži", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Mapa na pitanje „gde je broj y?“ u proseku odgovara u O(1): iz ključa se računa heš koji vodi skoro pravo do mesta. Prvi prolaz puni mapu, a drugi traži dopune.",
    pro: "Linearno vreme, jasno razdvojeni koraci", con: "Uvek puni celu mapu i traži posebnu proveru <code>j != i</code>",
    why: [["Prednost", "Jedna pretraga mape zamenjuje celu unutrašnju petlju."], ["Mana", "Mapa se puni do kraja i kad je par na početku. Bez <code>j != i</code> broj bi mogao da se upari sam sa sobom."]],
    article: [
      ["Ideja", `
        <p>Gruba sila je spora jer za svaku dopunu iznova pregleda niz. To liči na traženje broja telefona listanjem celog spiska za svako ime. Ako se unapred napravi imenik, svako sledeće pitanje je brzo.</p>
        <p>Prvi prolaz pravi taj imenik: za svaki broj zapiše na kom je indeksu. Drugi prolaz za svaki broj izračuna dopunu i potraži je u imeniku.</p>`],
      ["Kako HashMap tako brzo nalazi broj", `
        <p>Mapa iznutra čuva podatke u nizu sa više mesta. Kad joj se da ključ, ona iz njega izračuna broj koji se zove <b>heš</b>, i po njemu odredi mesto na kom ključ treba da stoji. Pri pretrazi se radi isti račun, pa se gleda skoro pravo na to mesto, bez prolaska kroz ostale.</p>
        <p>Dva različita ključa ponekad dobiju isto mesto. To je <b>kolizija</b>, i tada mapa proveri još nekoliko mesta. Uz dobru heš funkciju i dovoljno slobodnog prostora to je retko, pa pretraga u proseku traje isto i za deset i za deset hiljada elemenata. Zato se piše O(1) „u proseku“.</p>`],
      ["Zašto je potreban uslov j != i", `
        <p>U drugom prolazu je u mapi ceo niz, pa i broj koji se upravo obrađuje. Ako je <code>target = 22</code>, a trenutni broj 11, dopuna je opet 11 i mapa će je naći, ali na istom indeksu. Uslov <code>j != i</code> odbija baš taj slučaj.</p>`],
      ["Šta biva sa brojevima koji se ponavljaju", `
        <p>Ključ u mapi može da postoji samo jednom, pa novi upis zamenjuje stari indeks. Za <code>[3, 3]</code> u mapi ostaje samo <code>3 → 1</code>.</p>
        <p>Deluje kao da je podatak izgubljen, ali nije. Drugi prolaz opet kreće od indeksa 0, nalazi broj 3 sa dopunom 3, a mapa kaže da je ona na indeksu 1. Pošto je 1 ≠ 0, odgovor je <code>[0, 1]</code>, što je tačno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Najviše n upisa i n pretraga, a svaka operacija je u proseku O(1). Dva prolaza su 2n koraka, ali se konstanta u O zapisu izostavlja.</p>
        <p><b>Memorija, O(n).</b> Mapa čuva svaki različit broj i njegov indeks. Ovde se memorijom plaća brzina.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>HashMap::with_capacity(n)</code> odmah zauzima mesto za bar n elemenata. Bez toga bi mapa nekoliko puta morala da se poveća i premesti sve što je u njoj.</li>
        <li><code>get</code> vraća <code>Option</code>, dakle <code>Some</code> sa referencom na vrednost ili <code>None</code>. Nije moguće greškom upotrebiti indeks koji ne postoji.</li>
        <li><code>Some(&j) if j != i</code> je grana sa dodatnim uslovom. Ako uslov nije ispunjen, prelazi se na sledeću granu, <code>_</code>.</li></ul>`],
    ],
    frames({ nums, target }) {
      let map = [], gone = [];
      const f = [{ map, gone, count: "prvi prolaz", hl: ["HashMap::with_capacity"], say: "Kreće se od prazne mape. Ključ je broj iz niza, a vrednost njegov indeks, jer će se pretraživati po broju, a vraćati indeks. U prvom prolazu se samo upisuje i još se ništa ne traži." }];
      nums.forEach((v, i) => {
        const old = map.find((e) => e.key === v);
        if (old) gone = [...gone, old.i];
        map = put(map, v, i);
        f.push({ map, gone, i, fresh: i, isSeen: (k) => k < i, count: `prvi prolaz, upisa: ${i + 1}`, hl: ["index.insert"], say: `Upiši <code>${v} → ${i}</code>.${old ? ` Ključ ${v} već postoji, pa novi indeks zamenjuje stari (${old.i}). Stari će se ipak naći kao <code>i</code> u drugom prolazu.` : ""}${i === 0 ? " Od sada se na pitanje „gde je taj broj?“ odgovara jednom pretragom, bez prolaska kroz niz." : ""}${i === nums.length - 1 ? " Mapa je sada puna i prvi prolaz je završen." : ""}` });
      });
      for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i], e = map.find((q) => q.key === need), count = `drugi prolaz, pretraga: ${i + 1}`, isSeen = (k) => k < i, base = { map, gone, i, need, count, isSeen };
        f.push({ ...base, hl: ["let need"], say: `Za broj ${nums[i]} treba dopuna <code>${minus(target, nums[i])} = ${need}</code>. Da li je u mapi?${i === 0 ? " U gruboj sili je za ovaj odgovor trebala cela unutrašnja petlja, a ovde je dovoljna jedna pretraga." : ""}` });
        if (e && e.i !== i) {
          f.push({ ...base, hit: e.i, ok: true, answer: [i, e.i], result: `jeste, na indeksu ${e.i}`, hl: ["Some(&j) if"], say: `Dopuna ${need} je na indeksu ${e.i}. To nije isti element, jer je ${e.i} ≠ ${i}, pa uslov <code>j != i</code> prolazi. Vraća se <code>[${i}, ${e.i}]</code>.` });
          return f;
        }
        f.push({ ...base, hit: e?.i, result: e ? "to je isti element" : "nema je", hl: [e ? "Some(&j) if" : "_ => {}"], say: e ? `Dopuna ${need} postoji, ali na istom indeksu ${i}. To je isti element, pa ga uslov <code>j != i</code> odbija. Bez tog uslova funkcija bi ovde vratila pogrešan odgovor <code>[${i}, ${i}]</code>.` : `Broja ${need} nema u mapi, a u njoj je ceo niz. Znači da ${nums[i]} sigurno nije deo rešenja i može da se ide dalje.` });
      }
      f.push({ map, gone, count: "kraj", answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw: drawMap("index"),
  };

  const onePass = {
    id: "hash_jedan_prolaz", tab: "4. HashMap, jedan prolaz", name: "HashMap, jedan prolaz", file: "hash_one_pass", best: true, technique: ["Complement lookup"], title: "HashMap: traži među već viđenima, pa upiši sebe", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Par ima levi i desni član. Kad se stigne do desnog, levi je sigurno već u mapi, pa je dovoljan jedan prolaz.",
    pro: "Linearno vreme, staje čim naiđe na par, bez posebnih slučajeva", con: "Troši memoriju za mapu; heširanje ima cenu na malim nizovima",
    why: [["Prednost", "Staje čim stigne do desnog člana para, a u mapi su samo brojevi levo od <code>i</code>."], ["Bez zamke", "Broj se upisuje tek <b>posle</b> pretrage, pa ne može da nađe samog sebe. Provera <code>j != i</code> nije potrebna."]],
    article: [
      ["Ideja", `
        <p>Prethodno rešenje prvo napravi ceo imenik, pa tek onda traži. Ali ceo imenik nije potreban. Dovoljno je da se, kad se stigne do nekog broja, zna šta je bilo pre njega.</p>
        <p>Zato se oba posla spajaju u jedan prolaz. Za svaki broj se prvo pita: „da li je moja dopuna već prošla?“. Ako jeste, par je nađen. Ako nije, broj se upiše u mapu i tako postaje dostupan svima koji dolaze posle njega.</p>`],
      ["Zašto je dovoljan jedan prolaz", `
        <p>Neka je rešenje na indeksima <code>a</code> i <code>b</code>, gde je <code>a</code> levo od <code>b</code>. Kad petlja stigne do <code>a</code>, dopuna još nije viđena, pa se <code>nums[a]</code> samo upiše. Kad stigne do <code>b</code>, njegova dopuna je baš <code>nums[a]</code>, a ona je sigurno već u mapi.</p>
        <p>Svaki par se dakle otkrije kod svog desnog člana. Nijedan ne može da se propusti, jer levi član uvek dolazi pre desnog.</p>`],
      ["Zašto je redosled bitan", `
        <p>Prvo pretraga, pa upis. Kad bi se broj upisao pre pretrage, za <code>target = 22</code> bi broj 11 našao samog sebe i vratio se isti indeks dvaput.</p>
        <p>Pošto se upisuje tek na kraju koraka, mapa u trenutku pretrage sadrži samo brojeve levo od <code>i</code>. Uslov <code>j != i</code> iz prethodnog rešenja zato nije potreban: greška je isključena samim redosledom, a ne dodatnom proverom koju neko može da zaboravi.</p>`],
      ["Šta biva sa brojevima koji se ponavljaju", `
        <p>Za <code>[3, 3]</code> i <code>target = 6</code> prva trojka ne nađe ništa i upiše se. Druga trojka traži dopunu 3, nađe prvu na indeksu 0 i vrati <code>[0, 1]</code>. Pretraga se dešava pre nego što bi drugi upis zamenio prvi, pa se ništa ne gubi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n) u proseku.</b> Za svaki broj najviše jedna pretraga i jedan upis. Petlja staje kod desnog člana para, pa se brojevi posle njega i ne čitaju.</p>
        <p><b>Memorija, O(n).</b> U najgorem slučaju se upiše skoro ceo niz. Ako se par nađe ranije, u mapi je samo onoliko brojeva koliko je pređeno, mada ovaj kod mesto za sve zauzima unapred.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for (i, &x) in nums.iter().enumerate()</code> daje par (indeks, referenca). Zapis <code>&x</code> odmah izvlači broj iz reference, pa se dalje radi sa običnim <code>i32</code>.</li>
        <li><code>if let Some(&j) = seen.get(&need)</code> spaja pitanje „da li postoji“ i čitanje vrednosti. Nema posebnog <code>contains_key</code>, koji bi istu pretragu radio dvaput.</li>
        <li>Tip mape nigde nije napisan. Kompajler ga zaključuje iz <code>seen.insert(x, i)</code>: ključ je <code>i32</code>, a vrednost <code>usize</code>.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Obrazac „pamti ono što si video i pitaj za dopunu“ pojavljuje se stalno. Kad god unutrašnja petlja samo traži neku određenu vrednost, vredi proveriti da li može da je zameni mapa. Ista ideja rešava, na primer, zadatak 560 (Subarray Sum Equals K), gde se umesto brojeva pamte zbirovi od početka niza.</p>`],
    ],
    frames({ nums, target }) {
      let map = [], gone = [];
      const f = [{ map, gone, count: "pretraga: 0, upisa: 0", hl: ["HashMap::with_capacity"], say: "Mapa <code>seen</code> pamti samo brojeve koji su već pređeni, zajedno sa njihovim indeksima. Na početku je prazna. Za svaki broj se rade dve stvari, uvek istim redom: prvo se traži njegova dopuna, a tek onda se on upisuje." }];
      for (let i = 0; i < nums.length; i++) {
        const v = nums[i], need = target - v, e = map.find((q) => q.key === need), isSeen = (k) => k < i, base = { i, need, isSeen, count: `pretraga: ${i + 1}, upisa: ${i}` };
        f.push({ ...base, map, gone, hl: ["let need"], say: `Broj je ${v}, pa mu treba dopuna <code>${minus(target, v)} = ${need}</code>. Da li je već viđena?${i === 0 ? " Mapa je još prazna, pa prvi broj nikad ne može da nađe par. On samo čeka da ga nađe neko kasnije." : ""}` });
        if (e) {
          f.push({ ...base, map, gone, hit: e.i, ok: true, result: `jeste, na indeksu ${e.i}`, hl: ["seen.get"], say: `Dopuna ${need} je već u mapi, na indeksu ${e.i}. Kad je program prolazio pored nje, nije znao da će zatrebati, ali ju je zapamtio. Zato sada nema potrebe da se vraća kroz niz.` });
          f.push({ ...base, map, gone, hit: e.i, ok: true, result: `jeste, na indeksu ${e.i}`, answer: [e.i, i], hl: ["return vec![j"], say: `Vraća se <code>[${e.i}, ${i}]</code>. ${i + 1 < nums.length ? `Brojevi desno od indeksa ${i} nisu ni pročitani.` : "Par je bio na samom kraju, a i tada je dovoljan jedan prolaz."}` });
          return f;
        }
        const old = map.find((q) => q.key === v);
        if (old) gone = [...gone, old.i];
        map = put(map, v, i);
        f.push({ ...base, map, gone, fresh: i, result: "nije viđena", count: `pretraga: ${i + 1}, upisa: ${i + 1}`, hl: ["seen.insert"], say: need === v ? `Dopuna je ${need}, isto koliko i sam broj, ali on još nije u mapi, pa se ne uparuje sam sa sobom. Tek sada se upisuje <code>${v} → ${i}</code>.` : `Broja ${need} još nema. Upiši <code>${v} → ${i}</code>, možda je baš on dopuna nekom kasnijem broju.` });
      }
      f.push({ map, gone, count: "kraj", answer: [], hl: ["vec![]"], say: NO_PAIR });
      return f;
    },
    draw: drawMap("seen"),
  };

  LC.start({
    number: 1, title: "Two Sum", difficulty: "Lako", url: "https://leetcode.com/problems/two-sum/",
    meta: {
      date: "2026-12-12",
      card: "uparivanje-po-kljucu",
      summary: "Nađi indekse dva elementa čiji je zbir target.",
      topics: ["Array", "Hash table"],
      techniques: ["Brute force", "Sorting", "Two pointers", "Complement lookup"],
      structures: ["Vec", "HashMap"],
      rust: ["enumerate", "if let", "match guards", "Ordering", "sort_unstable_by_key", "with_capacity"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 26 }, { id: "target", label: "target", size: 6 }],
      presets: [
        { label: "Par na kraju, sa zamkom", values: { nums: "3, 8, 11, 2, 7, 15", target: "22" } },
        { label: "LeetCode 1", values: { nums: "2, 7, 11, 15", target: "9" } },
        { label: "LeetCode 2", values: { nums: "3, 2, 4", target: "6" } },
        { label: "Dva ista broja", values: { nums: "3, 3", target: "6" } },
        { label: "Negativni brojevi", values: { nums: "5, -3, 12, 4, -8, 9, 3", target: "-5" } },
      ],
      parse({ nums, target }) {
        const int = (s) => { if (!/^[-−]?\d{1,4}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 4 cifre.`); return parseInt(s.replace("−", "-"), 10); };
        const list = nums.split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (list.length < 2 || list.length > 8) throw new Error("Za prikaz treba između 2 i 8 brojeva.");
        return { nums: list, target: int(target.trim()) };
      },
      // Za scripts/dev/build.mjs: slučajni ulazi na kojima sva rešenja moraju da se slože.
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 7), nums = Array.from({ length: n }, () => Math.floor(rnd() * 41) - 12);
        const a = Math.floor(rnd() * n), b = (a + 1 + Math.floor(rnd() * (n - 1))) % n;
        return { nums, target: rnd() < 0.1 ? 999 : nums[a] + nums[b] };
      },
      valid({ nums, target }, ans) {
        const none = !firstPair({ nums, target }).length;
        return none ? ans.length === 0 : ans.length === 2 && ans[0] !== ans[1] && nums[ans[0]] + nums[ans[1]] === target;
      },
    },
    scenes: [task, brute, sorted, twoPass, onePass],
    compare: {
      nLabel: "broj elemenata niza",
      layouts: [["end", "par na kraju"], ["middle", "par u sredini"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi važe za taj računar i variraju od merenja do merenja; bitni su odnosi, ne tačne vrednosti. Gruba sila se preko n = 10.000 ne meri.",
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Rešenja nisu nezavisna, nego svako ispravlja slabost prethodnog. Gruba sila ništa ne pamti, pa stalno ponavlja isti posao. Sortiranje uvodi red, pa jedno poređenje odbacuje mnogo parova odjednom. Mapa u dva prolaza zamenjuje traženje direktnom pretragom, a jedan prolaz izbacuje i pripremu i dodatnu proveru.</p>
          <p>Glavna razmena je <b>memorija za vreme</b>. Gruba sila ne troši dodatnu memoriju i zato je spora na dugim nizovima, dok mapa troši prostor za n elemenata da ništa ne bi tražila dvaput. Za najviše 10.000 brojeva ta memorija je zanemarljiva, pa se razmena isplati.</p>`],
        ["Zašto složenost nije cela priča", `
          <p>O zapis govori kako vreme raste kad n raste, ali izostavlja cenu jednog koraka. Korak grube sile je jedno sabiranje i poređenje. Korak sa mapom traži računanje heša, odlazak na neko mesto u memoriji i poređenje ključa, pa je znatno skuplji.</p>
          <p>Zato na malom n pobeđuju jednostavnija rešenja, a prednost mape se pokaže tek kad broj koraka preovlada. Na grafikonu se to vidi kao ukrštanje linija: gruba sila kreće najniže, ali raste najstrmije.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Nesortiran niz, dužina nije poznata:</b> HashMap u jednom prolazu.</li>
          <li><b>Niz je već sortiran:</b> dva pokazivača, bez dodatne memorije.</li>
          <li><b>Uvek samo nekoliko elemenata:</b> gruba sila je i najkraća i najbrža.</li>
          <li><b>Mnogo upita nad istim nizom:</b> mapa iz prvog prolaza može da se napravi jednom i koristi za svaki novi <code>target</code>. Tu je rešenje sa dva prolaza u prednosti.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Binarna pretraga za svaki element.</b> Posle sortiranja se dopuna traži polovljenjem, O(n log n). Dva pokazivača rade nad istim sortiranim nizom, a traže samo jedan prolaz.</li>
          <li><b>Niz umesto mape.</b> Vrednosti idu do milijardu po apsolutnoj vrednosti, pa bi tabela po samoj vrednosti bila ogromna.</li></ul>`],
      ],
      verdictTitle: "Izabrano: HashMap u jednom prolazu",
      verdict(bench, num) {
        const r = bench.middle.find((q) => q.n === 10000), x = (f) => num(Math.round((r[f] / r.hash_one_pass) * 10) / 10);
        return `<p>Vreme raste linearno sa n, kod je kratak i nema posebnih slučajeva. Sa parom u sredini niza od 10.000 brojeva izmereno je ${x("brute_force")} puta brže od grube sile i ${x("sort_two_pointers")} puta brže od sortiranja.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za n = 10.000, koliko zadatak dozvoljava, proverava skoro 50 miliona parova. Za desetak brojeva je ipak najbrža.</li>
        <li><b>Zašto ne sortiranje:</b> uvek plaća sortiranje celog niza, pa ne koristi to što je par blizu početka.</li>
        <li><b>Zašto ne dva prolaza:</b> ista složenost, ali uvek puni celu mapu i traži proveru <code>j != i</code>.</li>
        <li><b>Gde izbor nije očigledan:</b> kad je par na samom kraju, sortiranje je u merenju brže sve do nekoliko hiljada elemenata. Rustov podrazumevani <code>HashMap</code> koristi SipHash, koji je otporan na namerne kolizije, ali nije najbrži. Ako je niz već sortiran, dva pokazivača su bolji izbor: O(n) vreme i O(1) memorija.</li></ul>`;
      },
    },
  });
})();
