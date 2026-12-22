// Find Peak Element: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const STEP = 50, BASE = 230, TOP = 150;
  const left = (i, n) => (W - n * STEP) / 2 + i * STEP;
  const mid = (i, n) => left(i, n) + STEP / 2;
  const code = (v) => `<code>${v}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const show = (v) => (v < 0 ? `−${-v}` : String(v));

  // ---------- zajedničko ----------
  /** Nezavisno od scena: da li je i vrh. Van niza je −∞. */
  const isPeak = (nums, i) => Number.isInteger(i) && i >= 0 && i < nums.length && (i === 0 || nums[i - 1] < nums[i]) && (i === nums.length - 1 || nums[i + 1] < nums[i]);
  const peaks = (nums) => nums.map((_, i) => i).filter((i) => isPeak(nums, i));

  // Natpisi stoje uz crtež, a ne uz ivice scene, da se vide i na telefonu.
  const edge = (n) => [Math.max(24, left(-1, n) - 40), Math.min(W - 24, left(n + 1, n) + 10)];
  const counter = (t, n) => mark.text("count", edge(n)[0], 28, t, { cls: "label", size: 15 });
  const right = (t, n) => mark.text("best", edge(n)[1], 28, t, { anchor: "end", cls: "strong", size: 16 });
  const formula = (t, y = 330) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 })] : []);

  /** Stubovi: visina raste sa vrednošću, a najniži je i dalje vidljiv. Sa strane je −∞. */
  function mountains(nums, look = () => "idle") {
    const n = nums.length, lo = Math.min(...nums), hi = Math.max(...nums), u = (TOP - 14) / (hi - lo || 1);
    const out = [mark.text("lv", left(-1, n) - 2, BASE + 21, "nums", { anchor: "end", cls: "label", size: 14 }), mark.text("li", left(-1, n) - 2, BASE + 40, "indeks", { anchor: "end", cls: "label", size: 14 })];
    for (const [key, i] of [["inf0", -1], ["inf1", n]]) out.push(mark.text(key, mid(i, n), BASE + 21, "−∞", { anchor: "middle", cls: "label", size: 15 }), mark.cell(key + "b", left(i, n) + 10, BASE - 3, STEP - 20, 3, "", { state: "ghost" }));
    nums.forEach((v, i) => {
      const px = 14 + (v - lo) * u;
      out.push(mark.cell("b" + i, left(i, n) + 4, BASE - px, STEP - 8, px, "", { state: look(i) }));
      out.push(mark.text("h" + i, mid(i, n), BASE + 21, show(v), { anchor: "middle", cls: "strong", size: 16 }));
      out.push(mark.text("i" + i, mid(i, n), BASE + 40, i, { anchor: "middle", cls: "label", size: 13 }));
    });
    return out;
  }
  /** Luk između dva susedna stuba, iznad višeg od njih. */
  const slope = (nums, a, state = "compare") => mark.arc("slope", mid(a, nums.length), mid(a + 1, nums.length), BASE - TOP - 8, { state, lift: 26 });
  const under = (key, i, n, text, state = "active", y = BASE + 54) => mark.pointer(key, mid(i, n), y, text, { state });
  const rel = (a, b) => (a < b ? "<" : ">");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 360,
    lead: "Vrh je element strogo veći od oba suseda, a van niza je −∞. Vrati indeks <b>bilo kog</b> vrha, u vremenu O(log n).",
    article: [
      ["Zadatak svojim rečima", `
        <p>Niz brojeva se može zamisliti kao planinski venac: svaki broj je visina jednog stuba. Vrh je stub viši od oba suseda. Traži se indeks jednog vrha, bilo kog; ako ih ima više, svaki je dobar odgovor.</p>
        <p>Levo od prvog i desno od poslednjeg elementa zamišlja se −∞, beskonačno duboka dolina. Zato prvi element jeste vrh čim je veći od drugog, a jedini element niza je uvek vrh.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 1 do 1.000 elemenata</b>, vrednosti iz celog opsega <code>i32</code>.</li>
        <li><b>Susedi nikad nisu jednaki:</b> <code>nums[i] != nums[i + 1]</code>. Bez toga ravan plato ne bi imao vrh, a polovljenje ne bi znalo na koju stranu da ide.</li>
        <li><b>Traži se O(log n).</b> Prolaz kroz ceo niz bi na LeetCode-u prošao, ali nije ono što se traži.</li></ul>`],
      ["Zašto vrh uvek postoji", `
        <p>Krene se od bilo kog mesta i ide uzbrdo: dok je neki sused viši, pređe se na njega. Pošto se svakim korakom visina strogo povećava, isto mesto se ne posećuje dvaput, a niz je konačan, pa se mora stati. Stane se baš na mestu gde nijedan sused nije viši, a to je vrh. Ivice ne smetaju, jer je iza njih −∞.</p>
        <p>Ova misao je ključ i za brzo rešenje: ako sa nekog mesta jedan smer vodi uzbrdo, u tom smeru sigurno ima vrh.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Ivice.</b> Rešenje koje proverava samo unutrašnja mesta (<code>1..n-1</code>) ne nađe ništa u nizu <code>[1, 2, 3]</code>, gde je vrh poslednji.</li>
        <li><b>Jedan element.</b> <code>[5]</code> mora da vrati 0; poređenje sa <code>nums[1]</code> bi izašlo iz niza.</li>
        <li><b>Najmanji <code>i32</code>.</b> Ko −∞ predstavi kao <code>i32::MIN</code>, pogreši na <code>[i32::MIN]</code>: element tada nije strogo veći od „suseda“. Bolje je ivice proveravati indeksom, ne vrednošću.</li></ul>`],
      ["Tri načina", `
        <ol><li><b>Prvi pad:</b> idi sleva dok niz raste; prvo mesto posle kog pada je vrh. O(n).</li>
        <li><b>Najveći element:</b> najviši stub je sigurno vrh. O(n), uvek ceo niz.</li>
        <li><b>Polovljenje po nagibu:</b> pogledaj sredinu i njenog desnog suseda, i zadrži polovinu u koju vodi uzbrdo. O(log n).</li></ol>`],
    ],
    frames({ nums }) {
      const n = nums.length, all = peaks(nums), f = [];
      f.push({ say: `Niz od ${n} ${n === 1 ? "broja" : "brojeva"} nacrtan kao stubovi: viši stub je veći broj. Levo i desno od niza je −∞, pa se stubovi na ivicama porede samo sa jednim pravim susedom.` });
      const inner = all.find((i) => i > 0 && i < n - 1);
      if (inner != null) f.push({ at: inner, hit: [inner - 1, inner + 1], say: `Mesto ${inner} je vrh: ${show(nums[inner])} je veće i od levog suseda (${show(nums[inner - 1])}) i od desnog (${show(nums[inner + 1])}).` });
      const edge = all.find((i) => i === 0 || i === n - 1);
      if (edge != null) f.push({ at: edge, hit: [edge === 0 ? 1 : n - 2].filter((k) => k >= 0 && k < n), say: n === 1 ? "Jedini element je vrh: sa obe strane mu je −∞." : `Zamka: i mesto ${edge}, na ivici, je vrh. Sa ${edge === 0 ? "leve" : "desne"} strane mu je −∞, pa je dovoljno da je veće od jedinog pravog suseda.` });
      const valley = nums.findIndex((_, i) => !isPeak(nums, i));
      if (valley >= 0) f.push({ not: valley, say: `Mesto ${valley} nije vrh: bar jedan sused mu je viši. Sa njega bi trebalo ići uzbrdo, ${valley + 1 < n && nums[valley + 1] > nums[valley] ? "nadesno" : "nalevo"}, i tamo bi se sigurno naišlo na vrh.` });
      f.push({ all, answer: all[0], say: `Vrhova ima ${all.length}: ${all.join(", ")}. ${all.length > 1 ? "Svaki od njih je ispravan odgovor, pa različita rešenja smeju da vrate različite brojeve." : "Ovde je samo jedan, pa sva rešenja vraćaju isto."} Teškoća je naći neki vrh bez gledanja celog niza.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      const m = [counter("vrh: veći od oba suseda", nums.length), ...mountains(nums, (i) => (f.all?.includes(i) || i === f.at ? "found" : f.hit?.includes(i) ? "compare" : i === f.not ? "active" : "idle"))];
      if (f.at != null) m.push(under("p", f.at, n, "vrh", "found"));
      if (f.not != null) m.push(under("p", f.not, n, "nije vrh", "active"));
      (f.all || []).forEach((i) => m.push(under("v" + i, i, n, "vrh", "found")));
      return m;
    },
  };

  // ---------- 1. prvi pad ----------
  const descent = {
    id: "prvi_pad", tab: "1. Prvi pad", name: "Prvi pad", file: "first_descent", title: "Idi sleva dok niz raste", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Levo od prvog elementa je −∞, pa niz na početku raste. Prvo mesto gde sledeći broj padne je vrh: do njega se samo penjalo.",
    pro: "Jedan red koda; na nasumičnim podacima staje posle par koraka", con: "Kad niz dugo raste, prolazi ceo niz: O(n)",
    why: [["Prednost", "Na nizu sa mnogo vrhova prvi je blizu, pa je najbrže."], ["Mana", "Za rastući niz čita sve elemente. Zadatak traži O(log n)."]],
    article: [
      ["Ideja", `
        <p>Krene se od prvog elementa i ide desno dok sledeći broj raste. Prvi put kad sledeći bude manji, trenutni element je vrh. Ako se to nikad ne desi, niz raste do kraja, i vrh je poslednji element.</p>`],
      ["Zašto je tačno", `
        <p>Neka je <code>i</code> prvo mesto gde je <code>nums[i] &gt; nums[i + 1]</code>. Desni sused je manji po izboru. Levi sused: pošto nijedan raniji par nije pad, a susedi nisu jednaki, svaki raniji par je rast, pa je i <code>nums[i − 1] &lt; nums[i]</code>. Za <code>i = 0</code> levo je −∞. Dakle <code>i</code> je vrh.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> u najgorem slučaju: rastući niz od 1.000 brojeva znači 999 poređenja. Na nasumičnim brojevima pad dolazi brzo: svaki par je pad sa verovatnoćom oko pola, pa se u proseku stane posle dva poređenja.</p>
        <p><b>Memorija, O(1).</b> <code>windows</code> ne kopira ništa, samo daje poglede na po dva susedna elementa.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kad niz nije planina, nego šum. Tada je i polovljenje i ovaj prolaz posao od desetak do stotinak nanosekundi, a ovaj je kraći jer staje ranije. U merenju na nasumičnim brojevima je ovo najbrže rešenje za svaku veličinu.</p>`],
      ["Zamke", `
        <ul><li><b>Kraj bez pada.</b> <code>position</code> tada vraća <code>None</code>, i odgovor je poslednji indeks. Zaboravljen <code>unwrap_or</code> bi ovde oborio program.</li>
        <li><b>Jedan element.</b> <code>windows(2)</code> nad nizom od jednog elementa ne daje nijedan prozor, pa je odgovor 0, kako treba.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows")}<code>(2)</code> daje isečke <code>[nums[0], nums[1]]</code>, <code>[nums[1], nums[2]]</code> i tako dalje, bez kopiranja.</li>
        <li>${concept("position", "position")} vraća indeks prvog prozora za koji uslov važi, a to je ujedno indeks njegovog levog elementa.</li>
        <li><code>nums.len() - 1</code> ne može da ode ispod nule, jer zadatak garantuje bar jedan element.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [{ hl: ["nums.windows(2).position"], say: "Prozor od dva susedna elementa kreće od početka. Za svaki par se pita samo jedno: da li drugi pada? Dok ne pada, niz raste." }];
      for (let i = 0; i + 1 < n; i++) {
        const down = nums[i] > nums[i + 1];
        f.push({ i, cmp: true, down, c: i + 1, hl: ["nums.windows(2).position"], say: `${show(nums[i])} ${rel(nums[i], nums[i + 1])} ${show(nums[i + 1])}: ${down ? "pad. Ovo je prvi pad, pa je mesto " + i + " vrh." : i === 0 ? "rast. Mesto 0 nije vrh, jer mu je desni sused viši; ide se dalje. Sve što je levo od trenutnog prozora raste, i to pravilo se čuva do kraja." : "rast, ide se dalje."}` });
        if (down) {
          f.push({ i, down, done: true, c: i + 1, answer: i, hl: ["peak.unwrap_or"], say: `${code("position")} vraća ${code(`Some(${i})`)}. Levo od mesta ${i} niz je sve vreme rastao${i === 0 ? " (tu je −∞)" : ""}, a desno pada, pa je ${show(nums[i])} veće od oba suseda. Odgovor je ${code(i)}, posle ${i + 1} ${i ? "poređenja" : "poređenja"}.` });
          return f;
        }
      }
      f.push({ i: n - 1, done: true, c: n - 1, answer: n - 1, hl: ["peak.unwrap_or"], say: n === 1 ? `Niz ima jedan element, pa prozora nema i ${code("position")} vraća ${code("None")}. Odgovor je ${code(0)}: sa obe strane je −∞.` : `Pada nije bilo: niz raste do kraja. ${code("position")} vraća ${code("None")}, a desno od poslednjeg je −∞, pa je odgovor poslednji indeks, ${code(n - 1)}. Ovo je najgori slučaj: pročitan je ceo niz.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      const m = [counter(`poređenja: ${f.c ?? 0}`, nums.length), ...mountains(nums, (i) => (f.done ? (i === f.i ? "found" : i < f.i ? "seen" : "idle") : f.i == null ? "idle" : i === f.i || i === f.i + 1 ? "compare" : i < f.i ? "seen" : "idle"))];
      if (f.cmp) m.push(slope(nums, f.i, f.down ? "found" : "compare"));
      if (f.i != null) m.push(under("i", f.i, n, f.done ? "vrh" : "i", f.done ? "found" : "active"));
      return [...m, ...formula(f.cmp ? `${show(nums[f.i])} ${rel(nums[f.i], nums[f.i + 1])} ${show(nums[f.i + 1])}: ${f.down ? "pad" : "rast"}` : f.done ? `odgovor: ${f.answer}` : "")];
    },
  };

  // ---------- 2. najveći element ----------
  const globalMax = {
    id: "najveci", tab: "2. Najveći element", name: "Najveći element", file: "global_max", title: "Najviši stub je uvek vrh", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Najveći element celog niza ne može da ima višeg suseda, a jednakog nema po uslovu zadatka. Zato je on vrh.",
    pro: "Očigledno tačno, bez ikakvog razmišljanja o smeru", con: "Uvek čita ceo niz, i kad je vrh na samom početku",
    why: [["Prednost", "Najjednostavniji dokaz: najveći je veći od svega, pa i od suseda."], ["Mana", "Traži jedan određen vrh, najviši, a zadatak traži bilo koji. Zato ne može da stane ranije."]],
    article: [
      ["Ideja", `
        <p>Od svih vrhova, najviši je najlakše opisati: to je najveći broj u nizu. Njega nalazi jedan prolaz, i on je sigurno vrh.</p>`],
      ["Zašto je tačno", `
        <p>Najveći element je veći ili jednak svakom drugom, pa i svojim susedima. Jednak susedu ne može da bude, jer zadatak kaže da susedi nisu jednaki. Dakle je strogo veći od oba, ili je na ivici gde je −∞. Ako se najveći broj javlja na više mesta, ta mesta nisu susedna, pa je svako od njih vrh.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, i to uvek: najveći se ne može prepoznati dok se ne vide svi. Za 1.000 brojeva je to 1.000 čitanja i 999 poređenja, bez obzira na raspored.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Zašto je sporije od prvog pada", `
        <p>Oba su O(n), ali prvi pad staje kod prvog vrha, a ovo rešenje nikad ne staje ranije. Na nasumičnim brojevima to je ogromna razlika: tamo prvi pad pročita dva-tri broja, a ovo svih 1.000. Kad niz samo raste, oba čitaju sve, pa su skoro jednako brza.</p>`],
      ["Zamke", `
        <ul><li><b><code>max_by_key</code> kod jednakih</b> vraća poslednji, a <code>min_by_key</code> prvi. Ovde to nije bitno, jer je svaki najveći vrh.</li>
        <li><b>Bez uslova o susedima</b> ovo ne bi radilo: u <code>[3, 3]</code> najveći nije strogo veći od suseda, i tu vrha nema.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("enumerate", "enumerate")} pravi parove (indeks, vrednost), a ${concept("max-by-key", "max_by_key")} bira par sa najvećom vrednošću. Vraća <code>Option</code>, jer prazan niz nema najveći.</li>
        <li><code>expect</code> umesto <code>unwrap</code> nosi poruku zašto se <code>None</code> ne očekuje.</li>
        <li>Zatvaranje <code>|&amp;(_, value)| value</code> vraća referencu; reference na brojeve se porede po vrednosti.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [{ hl: [".enumerate()"], say: "Prolazi se ceo niz i pamti indeks najvećeg do sada. Ništa se ne poredi sa susedima: dovoljno je naći najviši stub." }];
      let best = 0;
      for (let i = 0; i < n; i++) {
        const better = i === 0 || nums[i] >= nums[best];
        if (better) best = i;
        f.push({ i, best, c: i + 1, better, hl: [".max_by_key"], say: i === 0 ? `Prvi element, ${show(nums[0])}, je zasad najveći.` : better ? `${show(nums[i])} je veće${nums[i] === nums[best] && i !== best ? " ili jednako" : ""} od dosadašnjeg najvećeg, pa je novi najveći na mestu ${i}.` : `${show(nums[i])} nije veće od ${show(nums[best])}, najveći ostaje na mestu ${best}.${i === 1 && isPeak(nums, 0) ? " Mesto 0 je već vrh, ali ovo rešenje to ne zna, jer ne traži bilo koji vrh nego najviši." : ""}` });
      }
      f.push({ best, done: true, c: n, answer: best, hl: ["best as i32"], say: `Najveći je ${show(nums[best])}, na mestu ${best}. On je sigurno vrh, jer susedi ne mogu da budu viši, a ni jednaki. Pročitano je svih ${n} elemenata, kao i uvek kod ovog rešenja.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      const m = [counter(`pročitano: ${f.c ?? 0}`, nums.length), ...mountains(nums, (i) => (i === f.best ? (f.done ? "found" : "compare") : i === f.i ? "active" : f.i != null && i < f.i ? "seen" : "idle"))];
      if (f.best != null) m.push(right(`najveći: ${show(nums[f.best])} na ${f.best}`, nums.length));
      if (f.i != null && !f.done) m.push(under("i", f.i, n, "i"));
      if (f.best != null) m.push(under("best", f.best, n, f.done ? "vrh" : "best", f.done ? "found" : "compare", BASE + 88));
      return m;
    },
  };

  // ---------- 3. polovljenje ----------
  const binary = {
    id: "polovljenje", tab: "3. Polovljenje po nagibu", name: "Polovljenje po nagibu", file: "binary_slope", best: true, technique: ["Binary search"], title: "Pogledaj nagib u sredini i idi uzbrdo", height: 400,
    time: "O(log n)", space: "O(1)",
    lead: "Uporedi sredinu sa desnim susedom. Ako desno raste, desno sigurno ima vrh; ako pada, vrh je u sredini ili levo. Svaki korak odbaci pola niza.",
    pro: "O(log n): za 1.000 elemenata najviše 10 koraka", con: "Kad je vrh blizu početka, prvi pad stigne pre",
    why: [["Prednost", "Jedino rešenje sa traženom složenošću. Ne traži uređen niz: dovoljan je nagib na jednom mestu."], ["Mana", "Uvek radi log n koraka, i kad prvi pad stane posle dva."]],
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} obično traži uređen niz. Ovde niz nije uređen, ali polovljenje ipak radi, jer pitanje nije „gde je broj x?“, nego „na kojoj strani sigurno ima vrh?“. Na to pitanje odgovara nagib na jednom mestu.</p>
        <p>Uzme se sredina <code>mid</code> i uporedi sa desnim susedom. Ako je desno više, od <code>mid</code> nadesno se ide uzbrdo, pa tamo ima vrh. Ako je desno niže, ide se uzbrdo nalevo, pa vrh ima u <code>mid</code> ili levo od njega.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo koje se čuva: <b>u delu <code>[lo, hi]</code> postoji vrh celog niza</b>. Preciznije, levo od <code>lo</code> je ili −∞ ili manji broj, a desno od <code>hi</code> isto. Tada penjanje unutar dela ne može da izađe iz njega, pa vrh unutra postoji.</p>
        <ul><li>Ako je <code>nums[mid] &lt; nums[mid + 1]</code>, novi deo je <code>[mid + 1, hi]</code>. Levo od njega je <code>nums[mid]</code>, manji broj, a desna granica se ne menja.</li>
        <li>Inače je <code>nums[mid] &gt; nums[mid + 1]</code>, i novi deo je <code>[lo, mid]</code>. Desno od njega je manji broj.</li></ul>
        <p>Kad ostane jedno mesto, oba suseda su mu manja ili −∞, pa je vrh.</p>`],
      ["Zašto ne kao obična binarna pretraga", `
        <p>Uslov „uzbrdo desno“ nije podeljen na dva dela kao kod uređenog niza: u nizu sa više vrhova menja se više puta. Zato ovde ne odgovara ${concept("partition-point", "partition_point")}: njegova dokumentacija ne obećava ništa kad uslov nije podeljen. Ručna petlja je sigurna, jer se njena tačnost dokazuje pravilom iznad, a ne uređenošću.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n).</b> Svaki korak bar prepolovi deo, pa za 1.000 elemenata treba najviše 10 koraka, a za milion 20.</p>
        <p><b>Memorija, O(1):</b> samo <code>lo</code>, <code>hi</code> i <code>mid</code>.</p>`],
      ["Zamke", `
        <ul><li><b><code>while lo &lt; hi</code>, ne <code>&lt;=</code>.</b> Sa <code>&lt;=</code> bi pri <code>lo == hi == n − 1</code> petlja čitala <code>nums[n]</code>.</li>
        <li><b><code>hi = mid</code>, ne <code>mid − 1</code>.</b> Kad desno pada, <code>mid</code> može baš da bude vrh, pa ne sme da se odbaci.</li>
        <li><b>Sredina zaokružena naniže</b>, da <code>mid + 1</code> uvek bude unutar dela. Sa zaokruživanjem naviše bi pri dva elementa <code>mid + 1</code> izašao iz niza.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>lo + (hi - lo) / 2</code> ne može da se prelije; kod <code>usize</code> i 1.000 elemenata ni <code>(lo + hi) / 2</code> ne bi, ali je ovaj oblik navika koja ništa ne košta.</li>
        <li>Indeksi su <code>usize</code>, a rezultat <code>i32</code>, pa na kraju ide <code>as i32</code>; najveći indeks je 999.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length;
      let lo = 0, hi = n - 1, c = 0;
      const f = [{ lo, hi, c, hl: ["let (mut lo, mut hi)"], say: "Deo u kom sigurno postoji vrh je zasad ceo niz: levo i desno od njega je −∞. Svaki korak će ga prepoloviti, a pravilo „unutra ima vrh“ mora da ostane tačno." }];
      while (lo < hi) {
        const m = lo + Math.floor((hi - lo) / 2), up = nums[m] < nums[m + 1];
        c++;
        f.push({ lo, hi, m, c, up, cmp: true, hl: ["nums[mid] < nums[mid + 1]"], say: `${c === 1 ? "Sredina dela je" : "Nova sredina je"} mesto ${m}. Poredi se sa desnim susedom: ${show(nums[m])} ${rel(nums[m], nums[m + 1])} ${show(nums[m + 1])}. ${up ? "Desno je više, nagib vodi uzbrdo nadesno." : "Desno je niže, nagib vodi uzbrdo nalevo."}` });
        if (up) { lo = m + 1; f.push({ lo, hi, m, c, up, hl: ["lo = mid + 1"], say: `Penjanjem od ${m} nadesno mora se stići do vrha pre ${hi === n - 1 ? "kraja niza, iza kog je −∞" : `mesta ${hi + 1}, koje je niže od ${hi}`}. Zato vrh ima u [${lo}, ${hi}]. Mesto ${m} se odbacuje, jer mu je desni sused viši, pa nije vrh.` }); }
        else { hi = m; f.push({ lo, hi, m, c, up, hl: ["hi = mid;"], say: `Ostaje [${lo}, ${hi}]. Mesto ${m} ostaje u igri, jer može da bude baš vrh: desni sused mu je niži${m > 0 ? ", a levi se još ne zna" : ", a levo je −∞"}. Sve desno od njega se odbacuje.` }); }
      }
      f.push({ lo, hi, c, done: true, answer: lo, hl: ["lo as i32"], say: `Ostalo je jedno mesto, ${lo}. Levo od dela je ${lo === 0 ? "−∞" : "manji broj"}, desno ${lo === n - 1 ? "−∞" : "manji broj"}, pa je ${show(nums[lo])} vrh. Odgovor je ${code(lo)}, posle ${c} ${c === 1 ? "poređenja" : "poređenja"}, od ${n} elemenata.${isPeak(nums, 0) && lo !== 0 ? " Ovde je i mesto 0 vrh, pa bi prvi pad stao odmah, ali polovljenje ne zna gde je koji vrh: ono samo zna gde ga sigurno ima." : ""}` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      const m = [counter(`koraka: ${f.c}`, nums.length), right(f.done ? `vrh: ${f.lo}` : `deo: [${f.lo}, ${f.hi}]`, nums.length), ...mountains(nums, (i) => (f.done ? (i === f.lo ? "found" : "dim") : i < f.lo || i > f.hi ? "dim" : f.cmp && (i === f.m || i === f.m + 1) ? "compare" : "idle"))];
      if (f.cmp) m.push(slope(nums, f.m, f.up ? "active" : "compare"));
      if (!f.done) {
        m.push(under("lo", f.lo, n, "lo", "active", BASE + 54), under("hi", f.hi, n, "hi", "active", BASE + 54));
        if (f.m != null) m.push(under("mid", f.m, n, "mid", "compare", BASE + 92));
      } else m.push(under("lo", f.lo, n, "vrh", "found", BASE + 54));
      return [...m, ...formula(f.cmp ? `${show(nums[f.m])} ${rel(nums[f.m], nums[f.m + 1])} ${show(nums[f.m + 1])}: ${f.up ? "uzbrdo desno" : "uzbrdo levo"}` : "", 380)];
    },
  };

  LC.start({
    number: 162, title: "Find Peak Element", difficulty: "Srednje", url: "https://leetcode.com/problems/find-peak-element/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: bilo koji lokalni vrh retko treba, a najveći daje iter().max()",
      summary: "Nađi indeks bilo kog elementa većeg od oba suseda, u vremenu O(log n).",
      topics: ["Binary search", "Array"],
      techniques: ["Binary search"],
      structures: ["Vec"],
      rust: ["enumerate", "max_by_key", "position", "windows"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }],
      presets: [
        { label: "Dva vrha, polovljenje ide desno", values: { nums: "1, 3, 2, 4, 5, 7, 9, 6, 2" } },
        { label: "LeetCode 1", values: { nums: "1, 2, 3, 1" } },
        { label: "LeetCode 2", values: { nums: "1, 2, 1, 3, 5, 6, 4" } },
        { label: "Samo raste", values: { nums: "-5, -2, 0, 3, 8, 12, 20" } },
        { label: "Samo opada", values: { nums: "9, 7, 4, 1, -3" } },
        { label: "Jedan element", values: { nums: "5" } },
      ],
      parse(v) {
        const int = (t) => { if (!/^-?\d+$/.test(t)) throw new Error(`„${t}“ nije ceo broj.`); if (Math.abs(+t) > 99) throw new Error("Za prikaz treba broj između −99 i 99."); return +t || 0; };
        const nums = v.nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map(int);
        if (nums.length < 1 || nums.length > 12) throw new Error("Za prikaz treba od 1 do 12 brojeva.");
        const same = nums.findIndex((x, i) => i > 0 && x === nums[i - 1]);
        if (same > 0) throw new Error(`Susedi ne smeju da budu jednaki, a na mestima ${same - 1} i ${same} je ${nums[same]}.`);
        return { nums };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), n = 1 + r(12), nums = [];
        while (nums.length < n) { const x = r(21) - 10; if (x !== nums.at(-1)) nums.push(x); }
        return { nums };
      },
      valid: ({ nums }, ans) => isPeak(nums, ans),
    },
    scenes: [task, descent, globalMax, binary],
    compare: {
      nLabel: "broj elemenata",
      race: [10, 100, 1000],
      layouts: [["random", "nasumični brojevi"], ["mountain", "jedan vrh na nasumičnom mestu"], ["rising", "niz samo raste"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija svoj niz, inače bi procesor grananja naučio napamet. Pravljenje i oslobađanje niza se ne mere. Zadatak dozvoljava najviše 1.000 elemenata.",
      verdictTitle: "Izabrano: polovljenje po nagibu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => `${num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v))} ns`, x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const rise = at("rising", 1000), mount = at("mountain", 1000), rnd = at("random", 1000);
        const lost = ["random", "mountain", "rising"].flatMap((l) => bench[l].filter((r) => Math.min(r.first_descent, r.global_max) < r.binary_slope * 0.97).map((r) => `${l === "random" ? "nasumično" : l === "mountain" ? "jedan vrh" : "raste"}, n = ${num(r.n)}: ${ns(r.binary_slope)} prema ${ns(Math.min(r.first_descent, r.global_max))}`));
        return `<p>Jedino rešenje sa traženom složenošću O(log n). Kad niz samo raste, za 1.000 elemenata traje ${ns(rise.binary_slope)}, a prvi pad ${ns(rise.first_descent)}, ${x(rise.first_descent, rise.binary_slope)} puta duže. Sa jednim vrhom na nasumičnom mestu prvi pad je ${x(mount.first_descent, mount.binary_slope)} puta sporiji.</p>
        <ul><li><b>Zašto ne prvi pad:</b> O(n) u najgorem slučaju, a zadatak traži O(log n).</li>
        <li><b>Zašto ne najveći element:</b> uvek čita ceo niz; za 1.000 nasumičnih brojeva ${ns(rnd.global_max)}, ${x(rnd.global_max, rnd.binary_slope)} puta duže od polovljenja.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "nigde u ovom merenju."} Na nasumičnim brojevima prvi pad staje posle dva-tri poređenja, a polovljenje uvek radi log n koraka.</li></ul>`;
      },
      article: [
        ["Šta odlučuje", `
          <p>Sva tri rešenja nađu ispravan vrh. Razlikuju se po tome koliko niza moraju da pročitaju: prvi pad do prvog vrha, najveći element uvek sve, a polovljenje uvek oko log n mesta.</p>
          <table><thead><tr><th>rešenje</th><th>najbolje</th><th>najgore</th><th>nasumično</th></tr></thead><tbody>
          <tr><td>prvi pad</td><td>1 poređenje</td><td>n − 1</td><td>oko 2</td></tr>
          <tr><td>najveći</td><td>n − 1</td><td>n − 1</td><td>n − 1</td></tr>
          <tr><td>polovljenje</td><td>oko log n</td><td>oko log n</td><td>oko log n</td></tr></tbody></table>`],
        ["Kada je prvi pad bolji", `
          <p>Na podacima koji su šum, sa vrhom na svakom drugom-trećem mestu. Tada je prvi pad praktično O(1) i brži je od polovljenja za svaku veličinu u merenju. Ako se zna da su podaci takvi, a ne glatka kriva, prvi pad je razuman izbor. Zadatak ipak traži garanciju za najgori slučaj, a nju daje samo polovljenje.</p>`],
        ["Gde se ovo koristi", `
          <p>Polovljenje po nagibu je osnova za traženje najvišeg mesta funkcije koja prvo raste pa opada, kad je jedno računanje vrednosti skupo: na primer podešavanje jednog parametra gde se rezultat prvo popravlja pa kvari. Tada se ne računaju sve vrednosti, nego dve susedne u sredini, i odbacuje polovina.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzivno polovljenje.</b> Isto što i petlja, uz O(log n) steka.</li>
          <li><b>Polovljenje bez grananja</b>, gde se granica bira izborom umesto skokom. Probano je u probnom merenju, koje nije u tabeli, i nije bilo primetno brže, jer vreme ovde odnosi čitanje niza iz memorije, a ne pogrešno pogođeni skokovi.</li>
          <li><b><code>partition_point</code> nad nagibom.</b> Dokumentacija za uslov koji nije podeljen ne garantuje ništa o vraćenom mestu, pa se na to ne može osloniti.</li>
          <li><b>Ternarna pretraga.</b> Radi samo kad je vrh jedan; ovde ih može biti više.</li></ul>`],
      ],
    },
  });
})();
