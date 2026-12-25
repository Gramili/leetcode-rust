// Find Median from Data Stream: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  /** Genitiv: od 1 broja, od 3 broja, od 5 brojeva. */
  const ofNumbers = (n) => `${n} ${plural(n, "broja", "broja", "brojeva")}`;
  const show = (v) => String(v).replace("-", "−").replace(".", ",");
  const list = (a) => a.map(show).join(", ");
  const MAX_CALLS = 12, MAX_N = 9, TOP = 999;

  // ---------- račun ----------
  /** Dodati brojevi pre poziva i, uređeni; svaki pamti svoj redni broj, pa se kroz kadrove kreće isti predmet. */
  const items = (calls, upto) => calls.slice(0, upto).flatMap((c, i) => (c === "?" ? [] : [{ id: i, v: c }]));
  const ordered = (a) => [...a].sort((x, y) => x.v - y.v || x.id - y.id);
  const middle = (s) => (s[(s.length - 1) >> 1].v + s[s.length >> 1].v) / 2;
  const medians = (calls) => calls.map((c, i) => (c === "?" ? middle(ordered(items(calls, i))) : null));

  // ---------- crtanje ----------
  const HEIGHT = 330;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const note = (t, y = 312) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Svi pozivi redom; ispod odgovorenog pitanja stoji sredina. `at` je poziv koji se izvršava, `ok` da li je završen. */
  function strip({ calls }, f) {
    const step = 58, left = (W - calls.length * step + 6) / 2, m = medians(calls);
    return [label("cl", W / 2, 18, "pozivi redom: broj se dodaje, ? pita za sredinu", { anchor: "middle" }),
      ...calls.map((c, i) => { const past = i < f.at || (i === f.at && f.ok); return mark.cell("c" + i, left + i * step, 28, 52, 32, c === "?" ? "?" : show(c), { size: 15, sub: c === "?" && past ? show(m[i]) : undefined, state: c === "?" && past ? "found" : i === f.at ? "active" : past ? "seen" : "idle" }); })];
  }
  /** Red brojeva; `look(x, i)` daje stanje polja. */
  function row(list, y, look, o = {}) {
    const cw = 64, left = (W - Math.max(1, list.length) * cw + 6) / 2;
    return list.length ? list.map((x, i) => mark.cell("n" + x.id, left + i * cw, y, 58, 40, show(x.v), { size: 18, state: look(x, i), sub: o.index ? String(i) : undefined })) : [mark.text("empty", W / 2, y + 26, "još nema brojeva", { anchor: "middle", size: 15 })];
  }
  const isMid = (n, i) => i === n >> 1 || i === (n - 1) >> 1;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sredina svega što je do sada stiglo", height: HEIGHT,
    lead: "Brojevi stižu jedan po jedan, a u bilo kom trenutku neko može da pita za <b>medijanu</b>: broj koji bi stajao u sredini kad bi se svi do sada uredili. Kad ih je paran broj, to je prosek dva srednja.",
    frames({ calls }) {
      const f = [], m = medians(calls), asks = calls.flatMap((c, i) => (c === "?" ? [i] : [])), last = asks.at(-1);
      f.push({ at: -1, list: [], note: "brojevi tek dolaze", say: `Primaju se dve vrste poziva: ${code("add_num")} dodaje broj, a ${code("find_median")} (ovde znak ?) traži sredinu <b>do tada</b>. Unapred se ne zna ni koliko će brojeva biti, ni kada će neko pitati.` });
      asks.forEach((i, k) => {
        const s = ordered(items(calls, i)), n = s.length, odd = n % 2 === 1;
        f.push({ at: i, ok: true, list: s, split: true, note: odd ? `sredina: ${show(m[i])}` : `u sredini su ${show(s[n / 2 - 1].v)} i ${show(s[n / 2].v)}, prosek je ${show(m[i])}`,
          say: `${k ? "" : "Na pitanje može da se odgovori kad se svi brojevi urede. "}Uređeno: ${list(s.map((x) => x.v))}. ${odd ? `Broj ${show(m[i])} ima isto toliko brojeva sa obe strane, i on je sredina.` : `Brojeva je ${n}, pa su u sredini dva, ${show(s[n / 2 - 1].v)} i ${show(s[n / 2].v)}. Odgovor je njihov prosek, ${show(m[i])}.`}` });
      });
      const s = ordered(items(calls, last));
      f.push({ at: last, ok: true, list: s, edge: true, note: "za odgovor su dovoljni brojevi na granici", say: `Šta je od svega ovoga stvarno bilo potrebno? <b>Samo najveći iz manje polovine i najmanji iz veće.</b> Kojim su redom ostali, na odgovor ne utiče. Važno je jedino sa koje su strane granice.` });
      f.push({ at: calls.length, list: s, done: true, answer: m.filter((v) => v != null), note: "isti odgovori, a različita količina posla", say: `Odgovori redom: <b>${m.filter((v) => v != null).map(show).join("; ")}</b>. Rešenja se razlikuju po tome koliko reda održavaju između dva pitanja: nimalo, potpun, ili taman koliko treba.` });
      return f;
    },
    draw(f, input) {
      const n = f.list.length;
      return [...strip(input, f), ...(n ? [label("rl", W / 2, 142, "svi do sada, uređeni", { anchor: "middle" })] : []),
        ...row(f.list, 160, (_, i) => (f.done ? "seen" : isMid(n, i) ? "found" : f.edge ? "dim" : i < n / 2 ? "active" : "compare")), ...(f.split || f.edge ? [label("hl", W / 2, 236, n > 1 ? "levo je manja polovina, desno veća" : "samo jedan broj, i on je sredina", { anchor: "middle" })] : []), note(f.note)];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("MedianFinder")} sa tri funkcije:</p>
        <pre>new()
add_num(1)   add_num(2)   find_median() -> 1,5
add_num(3)                find_median() -> 2,0</pre>
        <p>Rezultat je decimalan broj, jer prosek dva cela broja ne mora da bude ceo.</p>`],
      ["Zašto ne prosek", `
        <p>${concept("medijana", "Medijana")} i prosek mere „sredinu“ na različite načine. Ako su odzivi servera 35, 50, 80, 240, 620 i 910 ms, prosek je 322,5, a medijana 160. Kad bi najveći bio 90.000 umesto 910, prosek bi skočio preko 15.000, a medijana se ne bi ni pomerila. Prosek je zato lak za održavanje (zbir i broj), a medijana nije: jedan novi broj može da promeni koji je u sredini.</p>`],
      ["Ključno zapažanje", `
        <p>Potpun red daje više nego što se traži. Odgovor zavisi od najviše dva broja, onih na granici između manje i veće polovine. Struktura treba da ume samo tri stvari: da kaže najveći iz manje, da kaže najmanji iz veće, i da broj prebaci preko granice.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vrednosti su od −100.000 do 100.000, pa zbir dve staje u ${code("i32")} bez brige.</li>
        <li>Pre prvog pitanja postoji bar jedan broj.</li>
        <li>Svih poziva zajedno je najviše 50.000.</li></ul>
        <p>Dodatna pitanja: šta ako su svi brojevi od 0 do 100, i šta ako je takvih 99 %? Odgovor je u ${`<a href="#brojanje">četvrtom rešenju</a>`} i na kraju poređenja.</p>`],
      ["Zamke", `
        <ul><li><b>Celobrojno deljenje.</b> ${code("(1 + 2) / 2")} je u celim brojevima 1. Prvo se pretvori u ${concept("f64", "f64")}, pa deli.</li>
        <li><b>Jednaki brojevi</b> se broje svaki posebno: za 5, 5, 9 sredina je 5.</li>
        <li><b>Pitanje ne menja ništa.</b> Dva pitanja zaredom moraju da daju isto, i posle njih brojevi i dalje mogu da stižu.</li></ul>`],
    ],
  };

  // ---------- 1. tek na pitanje ----------
  const onDemand = {
    id: "na_pitanje", tab: "1. Tek na pitanje", name: "Tek na pitanje", file: "on_demand", technique: ["Quickselect"], title: "Skupljaj bez reda, a podeli kad neko pita", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Dodavanje samo dopiše broj na kraj. Kad stigne pitanje, niz se <b>podeli</b> oko srednjeg mesta: manji levo, veći desno. Unutar delova reda nema, jer nikome ne treba.",
    pro: "Najjeftinije moguće dodavanje; kad se pita retko, mnogo je brže od hipova", con: "Svako pitanje iznova prolazi kroz sve brojeve",
    why: [["Prednost", "Ako se pita jednom, na kraju, ovo je pravi izbor."], ["Mana", "Kad se pita posle svakog broja, ukupan posao raste sa kvadratom."]],
    frames({ calls }) {
      const f = [], m = medians(calls); let a = [], work = 0, asked = false, added = 0, told = false;
      f.push({ at: -1, list: [], note: "prazan niz", hl: ["numbers: Vec<i32>,"], say: "Počinje se praznim nizom. O redosledu se uopšte ne vodi računa." });
      calls.forEach((c, i) => {
        if (c !== "?") {
          a = [...a, { id: i, v: c }]; added++;
          f.push({ at: i, ok: true, list: a, fresh: i, note: `u nizu: ${numbers(a.length)}`, hl: ["self.numbers.push(num);"], say: added === 1 ? `${show(c)} se dopiše na kraj. To je sve što dodavanje radi.` : asked === i - 1 ? (told ? `${show(c)} ide na kraj, i podela opet ne važi.` : (told = true, `${show(c)} opet ide na kraj, iako je niz malopre bio podeljen. Podela od ranije se ne održava.`)) : `${show(c)} ide na kraj.` });
          return;
        }
        const n = a.length, s = ordered(a), mid = s[n >> 1], small = new Set(s.slice(0, n >> 1).map((x) => x.id));
        a = [...a.filter((x) => small.has(x.id)), mid, ...a.filter((x) => x !== mid && !small.has(x.id))];
        work += n;
        f.push({ at: i, ok: n % 2 === 1, list: a, half: n >> 1, note: `mesto ${n} / 2 = ${n >> 1}, tu dolazi ${show(mid.v)}`, hl: ["let (smaller, middle, _) = self.numbers.select_nth_unstable(n / 2);", ...(n % 2 ? ["return f64::from(upper);"] : [])],
          say: `${n === 1 ? `Jedan broj, i on je sredina: ${show(m[i])}.` : `Podela oko mesta ${n >> 1}: tamo dolazi ${show(mid.v)}, levo od njega su svi koji nisu veći, desno svi koji nisu manji. ${asked === false ? "Delovi sa strane <b>nisu</b> uređeni. " : ""}${n % 2 ? `Brojeva je neparno, pa je odgovor ${show(m[i])}.` : "Brojeva je parno, pa to nije dovoljno."}`}` });
        if (n % 2 === 0) { const low = s[(n >> 1) - 1]; f.push({ at: i, ok: true, list: a, half: n >> 1, low: low.id, note: `(${show(low.v)} i ${show(mid.v)}) prosek je ${show(m[i])}`, hl: ["let lower = *smaller.iter().max()", "f64::from(lower + upper) / 2.0"], say: `Druga sredina je najveći od brojeva levo. Pošto oni nisu uređeni, mora da se prođe kroz ${n === 2 ? "taj jedan" : n === 4 ? "oba" : `${n / 2 < 5 ? "sva" : "svih"} ${n / 2}`}: ${show(low.v)}. Prosek je ${show(m[i])}.` }); }
        asked = i;
      });
      const q = calls.filter((c) => c === "?").length;
      f.push({ at: calls.length, list: a, done: true, answer: m.filter((v) => v != null), note: `podela je krenula ispočetka ${q} ${plural(q, "put", "puta", "puta")}`, hl: ["pub fn find_median(&mut self) -> f64 {"], say: `Odgovori: <b>${m.filter((v) => v != null).map(show).join("; ")}</b>. ${q > 1 ? `U ${q} ${plural(q, "podeli", "podele", "podela")} je kroz niz prošlo ukupno ${numbers(work)}, a ono što je saznala prethodna podela nije iskorišćeno.` : `Bilo je samo jedno pitanje, dakle i jedna podela, preko ${ofNumbers(a.length)}.`}` });
      return f;
    },
    draw(f, input) {
      return [...strip(input, f), ...(f.list.length ? [label("rl", W / 2, 142, f.half == null ? "numbers, redom kojim stoje u nizu" : "manji | sredina | veći", { anchor: "middle" })] : []),
        ...row(f.list, 160, (x, i) => (f.done ? "seen" : f.half == null ? (x.id === f.fresh ? "active" : "idle") : i === f.half || x.id === f.low ? "found" : i < f.half ? "active" : "compare"), { index: true }), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Između dva pitanja niko ne vidi u kakvom su stanju brojevi. Zato sav posao može da sačeka pitanje. A ni tada nije potrebno uređivanje: ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")} nađe koji bi broj bio na zadatom mestu, u linearnom vremenu.</p>`],
      ["Zašto je tačno", `
        <p>${code("select_nth_unstable(n / 2)")} obećava dve stvari: na mestu n / 2 je tačno onaj broj koji bi tu bio u uređenom nizu, i levo od njega nijedan nije veći. Za neparan broj to je sredina. Za paran je druga sredina na mestu n / 2 − 1, dakle najveći od onih levo.</p>`],
      ["Zašto se levi deo pregleda ceo", `
        <p>Ovde je najlakše pogrešiti i uzeti ${code("smaller.last()")}. Na kratkom nizu to često prođe, jer biblioteka kratke nizove uredi do kraja. Na dužem prestane da važi. Na slici brojevi u delovima zadržavaju redosled dolaska; stvarna biblioteka ih ostavlja kako joj odgovara.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} je O(1) u proseku, jer niz povremeno mora da se preseli u veći prostor. ${code("find_median")} je O(n), i u najgorem slučaju. Za 25.000 brojeva sa pitanjem posle svakog to je preko 300 miliona pregledanih. <b>Memorija, O(n)</b>.</p>`],
      ["Kada je baš ovo najbolje", `
        <p>Kad se podaci prvo skupe, pa se medijana traži jednom: na kraju merenja, na kraju dana, za izveštaj. Dva hipa bi svaki broj plaćala unapred, za pitanja koja neće doći.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Pitanje preuređuje niz, pa ${code("find_median")} traži ${code("&mut self")}.</li>
        <li>Rezultat podele su tri dela istog niza: isečak levo, referenca na srednji, isečak desno. Broj se prepiše (${code("*middle")}) pre nego što se gleda levi.</li>
        <li>Prazan niz bi ovde prekinuo program, jer mesto 0 ne postoji. Zadatak garantuje da se to ne dešava.</li></ul>`],
    ],
  };

  // ---------- 2. uređen niz ----------
  const sorted = {
    id: "uredjen_niz", tab: "2. Uređen niz", name: "Uređen niz", file: "sorted_vec", technique: ["Binary search", "Insertion sort"], title: "Svaki broj odmah na svoje mesto", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Niz je u svakom trenutku uređen. Mesto za novi broj se nađe polovljenjem, a zatim se svi iza njega pomere za jedno udesno. Odgovor samo pročita sredinu.",
    pro: "Najkraći kod, i svaki percentil je odmah dostupan, ne samo sredina", con: "Ubacivanje na početak pomera ceo niz",
    why: [["Prednost", "Do oko hiljadu brojeva je sasvim dovoljno brzo, a zna i p95."], ["Mana", "Održava potpun red, a traži se samo sredina."]],
    frames({ calls }) {
      const f = [], m = medians(calls); let a = [], moved = 0, told = {};
      f.push({ at: -1, list: [], note: "prazan niz", hl: ["sorted: Vec<i32>,"], say: "Pravilo koje će stalno da važi: niz je uređen, od najmanjeg ka najvećem. Prazan niz to već ispunjava." });
      calls.forEach((c, i) => {
        if (c === "?") {
          const n = a.length;
          f.push({ at: i, ok: true, list: a, mid: true, note: `mesta ${(n - 1) >> 1} i ${n >> 1}: ${show(m[i])}`, hl: ["let lower = self.sorted[(n - 1) / 2];", "let upper = self.sorted[n / 2];"], say: n % 2 ? `Brojeva je ${n}, pa su mesta (n − 1) / 2 i n / 2 <b>isto mesto</b>, ${n >> 1}. ${told.odd ? "" : "Prosek broja sa samim sobom je taj broj, pa poseban slučaj nije potreban. "}Odgovor: ${show(m[i])}.` : `Brojeva je ${n}, pa su to dva susedna mesta, ${n / 2 - 1} i ${n / 2}: ${show(a[n / 2 - 1].v)} i ${show(a[n / 2].v)}. Odgovor: ${show(m[i])}.` });
          if (n % 2) told.odd = true;
          return;
        }
        const place = a.filter((x) => x.v < c).length, right = a.length - place;
        if (a.length) f.push({ at: i, list: a, place, num: c, note: right ? `mesto ${place}, pomera se ${numbers(right)}` : `mesto ${place}, na kraju: ništa se ne pomera`, hl: ["let place = self.sorted.partition_point(|&x| x < num);"], say: `${show(c)}: ${place ? `manjih od njega je ${place}, pa ide na mesto ${place}` : "nijedan nije manji, pa ide na sam početak"}. ${right ? `${told.move ? "" : "Mesto se nađe brzo, polovljenjem. Skupo je ono što sledi: "}${right === 1 ? `${told.move ? "Jedan" : "jedan"} broj mora da se pomeri` : `${right} ${plural(right, "broj mora da se pomeri", "broja moraju da se pomere", "brojeva mora da se pomeri")}`}.` : "Iza njega nema nikoga."}` });
        if (a.length && right) told.move = true;
        moved += right; a = [...a.slice(0, place), { id: i, v: c }, ...a.slice(place)];
        f.push({ at: i, ok: true, list: a, fresh: i, note: `pomereno do sada: ${moved}`, hl: ["self.sorted.insert(place, num);"], say: a.length === 1 ? `Prvi broj, ${show(c)}, nema sa kim da se poredi.` : `Niz je opet uređen: ${list(a.map((x) => x.v))}.` });
      });
      f.push({ at: calls.length, list: a, done: true, answer: m.filter((v) => v != null), note: `pomeranja ukupno: ${moved}`, hl: ["pub fn add_num(&mut self, num: i32) {"], say: `Odgovori: <b>${m.filter((v) => v != null).map(show).join("; ")}</b>. Pomeranja je bilo ${moved}. Kad bi svaki novi broj bio najmanji do tada, za ${ofNumbers(a.length)} bi ih bilo ${(a.length * (a.length - 1)) / 2}, a kad bi svaki bio najveći, nijedno.` });
      return f;
    },
    draw(f, input) {
      const n = f.list.length;
      return [...strip(input, f), ...(n ? [label("rl", W / 2, 142, "sorted, sa mestima ispod", { anchor: "middle" })] : []),
        ...row(f.list, 160, (x, i) => (f.done ? "seen" : f.mid && isMid(n, i) ? "found" : x.id === f.fresh ? "active" : f.place != null && i >= f.place ? "compare" : "idle"), { index: true }),
        ...(f.num != null ? [label("nl", W / 2 - 40, 266, "num", { anchor: "end" }), mark.cell("num", W / 2 - 29, 242, 58, 38, show(f.num), { size: 18, state: "active" })] : []), note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Ako je niz uređen, sredina je na poznatom mestu. Pitanje je samo koliko košta da uređen i ostane. To je ${concept("sortiranje-umetanjem", "sortiranje umetanjem")}, raspoređeno po dolascima.</p>`],
      ["Zašto je tačno", `
        <p>${concept("partition-point", "partition_point")} vraća prvo mesto na kom više ne stoji manji broj. Svi ispred su manji od novog, a svi od tog mesta nadalje su veći ili jednaki. Kad se novi ubaci baš tu, red ostaje ispravan, i sa jednakima.</p>`],
      ["Dva dela posla, i samo jedan je skup", `
        <p>Traženje mesta je O(log n): za 25.000 brojeva najviše 15 poređenja. Pomeranje je O(n), prosečno pola niza. Ipak, to je kopiranje jednog neprekidnog komada memorije, pa ga procesor radi mnogo bajtova odjednom. Zato ovo rešenje dugo drži korak sa boljim od sebe.</p>`],
      ["Najgori i najbolji ulaz", `
        <p>Ako svaki novi broj ide na početak, pomeri se sve. Ako ide na kraj, ne pomera se ništa. Rastući brojevi su zato najlakši, a opadajući najteži, i razlika se u merenju vidi: to su dva posebna rasporeda u poređenju.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} O(n), ${code("find_median")} O(1). <b>Memorija, O(n)</b>: samo brojevi, bez ičega dodatnog.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vec-insert", "Vec::insert")} sam pomeri ostatak, a po potrebi i uzme veći prostor.</li>
        <li>Mesta ${code("(n - 1) / 2")} i ${code("n / 2")} pokrivaju i neparan i paran slučaj, bez grananja.</li>
        <li>${code("f64::from(lower + upper) / 2.0")}: sabira se u celim brojevima, a deli tek kao decimalan broj.</li></ul>`],
    ],
  };

  // ---------- 3. dva hipa ----------
  /** Hip kao u std: `better(a, b)` kaže da a treba da bude iznad b. Vraća nov niz. */
  function up(heap, x, better) {
    const h = [...heap, x]; let i = h.length - 1;
    for (let p = (i - 1) >> 1; i > 0 && better(h[i].v, h[p].v); p = (i - 1) >> 1) { [h[i], h[p]] = [h[p], h[i]]; i = p; }
    return h;
  }
  function replaceTop(heap, x, better) {
    const h = [x, ...heap.slice(1)];
    for (let i = 0, k = 1; k < h.length; k = 2 * i + 1) {
      if (k + 1 < h.length && !better(h[k].v, h[k + 1].v)) k++;
      if (!better(h[k].v, h[i].v)) break;
      [h[i], h[k]] = [h[k], h[i]]; i = k;
    }
    return h;
  }
  const max = (a, b) => a > b, min = (a, b) => a < b;
  /** Niz hipa kao stablo: ispod mesta i su 2i + 1 i 2i + 2. */
  const treeOf = (h, i = 0) => (i < h.length ? { id: h[i].id, val: show(h[i].v), left: treeOf(h, 2 * i + 1), right: treeOf(h, 2 * i + 2) } : null);

  const heaps = {
    id: "dva_hipa", tab: "3. Dva hipa", name: "Dva hipa", file: "two_heaps", best: true, technique: ["Two heaps"], title: "Dve polovine, okrenute jedna ka drugoj", height: 350,
    time: "O(log n)", space: "O(n)",
    lead: "Manja polovina brojeva je u hipu sa <b>najvećim</b> na vrhu, veća u hipu sa <b>najmanjim</b> na vrhu. Dva vrha su baš dva broja na granici, pa je odgovor uvek pred očima.",
    pro: "Dodavanje O(log n), pitanje O(1), i to za svaki redosled brojeva", con: "Zna samo sredinu: drugi percentil bi tražio drugačiju podelu, a brisanje broja dodatni posao",
    why: [["Zašto je izabrano", "Jedino je brzo i u dodavanju i u odgovoru, kakav god ulaz bio."], ["Ključ", "Novi broj se poredi samo sa vrhom suprotne polovine, i najviše jedan broj prelazi granicu."]],
    frames({ calls }) {
      const f = [], m = medians(calls); let low = [], high = [], crossed = 0, told = {};
      const snap = (o) => f.push({ low, high, ...o });
      const LOW = { cmp: "Some(mut top) if num > top.0 => mem::replace(&mut top.0, num),", push: "self.low.push(moved);" }, HIGH = { cmp: "Some(mut top) if num < *top => mem::replace(&mut *top, num),", push: "self.high.push(Reverse(moved));" };
      snap({ at: -1, note: "oba hipa su prazna", hl: ["low: BinaryHeap<i32>,", "high: BinaryHeap<Reverse<i32>>,"], say: `Dva prazna hipa. Pravila su dva: nijedan broj iz ${code("low")} nije veći od nekog iz ${code("high")}, i ${code("low")} ima isto brojeva kao ${code("high")} ili <b>jedan više</b>.` });
      calls.forEach((c, i) => {
        if (c === "?") {
          const even = low.length === high.length;
          snap({ at: i, ok: true, ask: true, even, note: even ? `(${show(low[0].v)} i ${show(high[0].v)}) prosek je ${show(m[i])}` : `sredina je ${show(m[i])}`, hl: even ? ["f64::from(lower + upper) / 2.0"] : ["_ => f64::from(lower),"], say: even ? `Polovine su jednake, pa je sredina između dva vrha: ${show(low[0].v)} i ${show(high[0].v)}, dakle ${show(m[i])}.${told.even ? "" : " Ostali brojevi se i ne gledaju."}` : `${code("low")} ima jedan više, i to je baš srednji broj: ${show(m[i])}.${told.odd ? "" : " Pročita se vrh, i gotovo."}` });
          told[even ? "even" : "odd"] = true;
          return;
        }
        const x = { id: i, v: c }, toLow = low.length === high.length, other = toLow ? high : low, better = toLow ? min : max, K = toLow ? LOW : HIGH;
        const names = toLow ? ["low", "high"] : ["high", "low"], swap = other.length && (toLow ? c > other[0].v : c < other[0].v), top = other[0];
        if (other.length) snap({ at: i, num: x, look: names[1], note: `${show(c)} ${c === top.v ? "=" : c > top.v ? ">" : "<"} ${show(top.v)}: ${swap ? `granicu prelazi ${show(top.v)}` : `${show(c)} ide pravo u ${names[0]}`}`, hl: [toLow ? "if self.low.len() == self.high.len() {" : "} else {", K.cmp],
          say: `Stiže ${show(c)}. ${toLow ? "Polovine su jednake, pa sada raste" : `${code("low")} već ima jedan više, pa sada raste`} ${code(names[0])}. Prvo se pita vrh <b>suprotne</b> polovine, ${show(top.v)}: ${swap ? `${show(c)} je ${toLow ? "veći" : "manji"}, pa mu je mesto tamo, a u ${code(names[0])} umesto njega prelazi ${show(top.v)}.` : `${show(c)} nije ${toLow ? "veći" : "manji"} od njega, pa sme u ${code(names[0])}.`}` });
        const next = swap ? replaceTop(other, x, better) : other, grown = up(toLow ? low : high, swap ? top : x, toLow ? max : min);
        if (swap) crossed++;
        [low, high] = toLow ? [grown, next] : [next, grown];
        snap({ at: i, ok: true, fresh: i, moved: swap ? top.id : null, note: `low: ${low.length}, high: ${high.length}`, hl: [swap ? K.cmp : toLow && !other.length ? "if self.low.len() == self.high.len() {" : K.push, ...(swap || !other.length ? [K.push] : [])],
          say: !other.length ? `Prvi broj, ${show(c)}. Druga polovina je prazna, pa nema sa čim da se poredi i ide u ${code("low")}.` : swap ? `${show(c)} je zauzeo mesto vrha u ${code(names[1])} i ${next[0].id === i ? "ostao na vrhu" : "potonuo niže"}, a ${show(top.v)} je prešao u ${code(names[0])}. ${told.swap ? "" : `To nije slučajno baš on: bio je ${toLow ? "najmanji od većih" : "najveći od manjih"}, dakle prvi do granice. `}Oba pravila opet važe.` : `${show(c)} je u ${code(names[0])}, ${grown[0].id === i ? "i to na vrhu" : `ispod vrha ${show(grown[0].v)}`}. Druga polovina se nije ni pomerila.` });
        if (swap) told.swap = true;
      });
      const n = low.length + high.length;
      snap({ at: calls.length, done: true, answer: m.filter((v) => v != null), note: `preko granice je prešlo: ${crossed}`, hl: ["pub fn find_median(&self) -> f64 {"], say: `Odgovori: <b>${m.filter((v) => v != null).map(show).join("; ")}</b>. Od ${ofNumbers(n)} preko granice ${plural(crossed, "je prešao", "su prešla", "je prešlo")} ${crossed}, i nijednom više od jednog po dodavanju. U hipovima red nikad nije bio potpun, a sredina je stalno bila poznata.` });
      return f;
    },
    draw(f, input) {
      const look = (side) => (n) => { const top = f[side][0]?.id === n.id; return { state: f.done ? "seen" : f.ask ? (top && (side === "low" || f.even) ? "found" : "dim") : n.id === f.fresh ? "active" : n.id === f.moved ? "compare" : top && f.look === side ? "compare" : "idle" }; };
      const half = (side, x, title, sub) => [mark.text(side + "t", x, 112, title, { anchor: "middle", cls: "strong", size: 16 }), label(side + "s", x, 132, sub, { anchor: "middle", size: 13 }),
        ...(f[side].length ? LC.tree.marks(treeOf(f[side]), { x, y: 168, dx: 50, dy: 54, width: 240, size: 40, look: look(side) }) : [label(side + "e", x, 176, "prazan", { anchor: "middle" })])];
      return [...strip(input, f), ...half("low", 180, `low: ${f.low.length}`, "manja polovina, najveći na vrhu"), ...half("high", 580, `high: ${f.high.length}`, "veća polovina, najmanji na vrhu"),
        ...(f.num ? [label("nl", W / 2, 158, "num", { anchor: "middle" }), mark.cell("num", W / 2 - 29, 168, 58, 38, show(f.num.v), { size: 18, state: "active" })] : []), note(f.note, 336)];
    },
    article: [
      ["Ideja", `
        <p>${concept("binaryheap", "Hip")} zna samo najveći element, i zato je jeftiniji od uređenog niza. Ovde je baš to dovoljno, ako se brojevi podele na dve polovine i svaka okrene svoj vrh ka granici. Ceo obrazac, sa drugim primenama, je na stranici ${concept("dva-hipa", "Two heaps")}.</p>`],
      ["Zašto je tačno", `
        <p>Neka pre dodavanja važe oba pravila. Kad raste ${code("low")}, u njega sme da uđe samo broj koji nije veći ni od jednog iz ${code("high")}. Od svih u ${code("high")} i novog zajedno, to je <b>najmanji</b>. Najmanji iz ${code("high")} je na vrhu, pa je dovoljno jedno poređenje: manji od ta dva ide u ${code("low")}, a drugi je u ${code("high")}. Kad raste ${code("high")}, sve je isto, samo obrnuto.</p>
        <p>Veličine se menjaju naizmenično, pa se nikad ne razlikuju za više od jedan. Vrhovi su zato tačno na mestima (n − 1) / 2 i n / 2 u uređenom nizu.</p>`],
      ["Uobičajen oblik, i zašto je ovde drugačiji", `
        <p>U knjigama najčešće piše: stavi broj u ${code("low")}, skini vrh i prebaci ga u ${code("high")}, pa ako je ${code("high")} veći, vrati jedan nazad. Tačno je i lako se pamti, ali svaki broj prođe kroz tri do pet izmena hipa. Ovde se prvo pogleda vrh, pa su izmene najviše dve: zamena vrha u jednom i dodavanje u drugi.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} je O(log n), jer se u svakom hipu ide jednom granom. Za 25.000 brojeva je to najviše 14 koraka po hipu. ${code("find_median")} je O(1): dva čitanja. <b>Memorija, O(n)</b>: svaki broj je u tačno jednom hipu.</p>`],
      ["Zamke", `
        <ul><li><b>Poređenje sa pogrešnim vrhom.</b> Ako se broj ubaci u ${code("low")} samo zato što je na redu, a veći je od vrha ${code("high")}, prvo pravilo je prekršeno, i svi sledeći odgovori su pogrešni.</li>
        <li><b>Zaboravljen ${code("Reverse")}.</b> Rustov hip na vrhu drži najveći. Bez ${concept("reverse", "Reverse")} bi ${code("high")} pokazivao broj najdalji od granice.</li>
        <li><b>Brisanje.</b> Kad brojevi i odlaze, na primer kod kliznog prozora, hip ne ume da ih nađe. Tada pomaže ${concept("lenjo-brisanje", "lenjo brisanje")}, uz posebno brojanje važećih u svakoj polovini.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek_mut")} daje vrh koji sme da se promeni. Kad ta referenca prestane da važi, hip sam vrati red. Ako kroz nju ništa nije upisano, posla nema.</li>
        <li>${concept("mem-replace", "mem::replace")} u jednom potezu upiše nov broj i vrati stari, pa vrh nijednog trenutka nije prazan.</li>
        <li>${code("if num > top.0")} iza obrasca je ${concept("match-sa-uslovom", "dodatni uslov")}: kad ne važi, bira se grana ${code("_")}, ista kao za prazan hip.</li></ul>`],
    ],
  };

  // ---------- 4. brojanje ----------
  const LOWEST = -100000, BLOCK = 500, FIRST = 198, SHOWN = 4;
  const blockOf = (v) => Math.floor((v - LOWEST) / BLOCK);
  const from = (b) => LOWEST + b * BLOCK;
  const spanOf = (b) => `${show(from(b))} do ${show(from(b) + BLOCK - 1)}`;
  const counting = {
    id: "brojanje", tab: "4. Brojanje", name: "Brojanje po vrednosti", file: "counting", technique: ["Counting", "Value buckets"], title: "Ne pamti brojeve, nego koliko puta je koji stigao", height: HEIGHT,
    time: "O(√R)", space: "O(R)",
    lead: "Vrednosti su iz poznatog raspona, pa svaka može da ima svoj brojač. Uz to se broji i po <b>blokovima</b> od 500 vrednosti, da se pri traženju sredine ceo blok preskoči jednim pogledom.",
    pro: "Memorija ne raste ni posle milijardu brojeva; svaki percentil se čita isto", con: "Za širok raspon je i prazna struktura velika, a svako pitanje je skuplje nego kod hipova",
    why: [["Prednost", "Odgovor na dodatno pitanje: za brojeve od 0 do 100 dovoljan je 101 brojač."], ["Mana", "Cena zavisi od raspona, pa se za mali broj podataka ne isplati."]],
    frames({ calls }) {
      const f = [], m = medians(calls); let a = [], told = {};
      f.push({ at: -1, list: [], note: "svi brojači su nula", hl: ["counts: vec![0; VALUES],", "blocks: vec![0; VALUES.div_ceil(BLOCK)],"], say: `Raspon od −100.000 do 100.000 ima 200.001 vrednost, dakle toliko i brojača, i 401 blok. Na slici su samo četiri bloka, u koja staju svi brojevi od −1000 do 999.` });
      calls.forEach((c, i) => {
        if (c !== "?") {
          a = [...a, { id: i, v: c }]; const b = blockOf(c);
          f.push({ at: i, ok: true, list: a, block: b, value: c, note: `blok ${b} i vrednost ${show(c)}: po jedan više`, hl: ["self.counts[v] += 1;", "self.blocks[v / BLOCK] += 1;"], say: a.length === 1 ? `${show(c)} ima svoj brojač, i on postaje 1. Pošto pripada bloku ${b} (vrednosti ${spanOf(b)}), i taj zbir raste. Sam broj se nigde ne čuva.` : a.filter((x) => x.v === c).length > 1 ? `${show(c)} je već viđen: isti brojač raste, a memorija ostaje ista.` : `${show(c)}: ${told.two ? `rastu njegov brojač i blok ${b}.` : (told.two = true, `dva uvećanja, brojač vrednosti i blok ${b}. Uvek dva, koliko god brojeva već bilo.`)}` });
          return;
        }
        const n = a.length;
        for (const k of n % 2 ? [n >> 1] : [n >> 1, (n >> 1) - 1]) {
          const x = ordered(a)[k].v, b = blockOf(x), before = a.filter((y) => blockOf(y.v) < b).length, inside = a.filter((y) => blockOf(y.v) === b).length, second = n % 2 === 0 && k === (n >> 1) - 1;
          f.push({ at: i, ok: false, list: a, block: b, skip: true, k, second, note: `mesto ${k}: u bloku ${b}, preostalo k = ${k - before}`, hl: [second ? "let lower = self.nth(self.len / 2 - 1);" : "let upper = self.nth(self.len / 2);", "k -= self.blocks[block];"], say: `${second ? "Brojeva je parno, pa treba i mesto ispred" : "Traži se broj na mestu"}${second ? `, ${k}.` : ` ${k} u uređenom nizu, brojano od nule.`} ${before ? `U blokovima pre bloka ${b} ${plural(before, "je", "su", "je")} ${numbers(before)}, i ${before === 1 ? "preskače se" : "svi se preskaču"}: k postaje ${k - before}.` : `Svi blokovi pre bloka ${b} su prazni${told.skip ? "" : ", i preskaču se jedan po jedan"}.`} Blok ${b} ima ${numbers(inside)}, više od ${k - before}, dakle traženi je u njemu.` });
          told.skip = true;
          f.push({ at: i, ok: !second && n % 2 === 0 ? false : true, list: a, block: b, value: x, hit: true, second, note: n % 2 === 0 && !second ? `gornja sredina: ${show(x)}` : second ? `donja sredina: ${show(x)}, prosek je ${show(m[i])}` : `sredina: ${show(x)}`, hl: ["LOWEST + v as i32", "k -= self.counts[v];"], say: `${told.zero ? "Unutar bloka se stiže do" : "Isto to unutar bloka, vrednost po vrednost: nule se preskaču, i stiže se do"} ${show(x)}. ${n % 2 ? `To je odgovor.` : second ? `Prosek sa gornjom sredinom je ${show(m[i])}.` : "To je gornja od dve sredine."}` });
          told.zero = true;
        }
      });
      const kinds = new Set(a.map((x) => x.v)).size;
      f.push({ at: calls.length, list: a, done: true, answer: m.filter((v) => v != null), note: `različitih vrednosti: ${kinds}`, hl: ["pub fn find_median(&self) -> f64 {"], say: `Odgovori: <b>${m.filter((v) => v != null).map(show).join("; ")}</b>. Stiglo je ${numbers(a.length)}, a memorija je ista kao na početku. Bila bi ista i posle milijardu.` });
      return f;
    },
    draw(f, input) {
      const count = (b) => f.list.filter((x) => blockOf(x.v) === b).length, bw = 168, bx = (k) => (W - SHOWN * bw + 8) / 2 + k * bw;
      const out = [...strip(input, f), label("bl", W / 2, 108, "blocks: koliko je brojeva u kom bloku", { anchor: "middle" })];
      for (let k = 0; k < SHOWN; k++) { const b = FIRST + k, n = count(b); out.push(mark.cell("b" + b, bx(k), 118, bw - 8, 34, String(n), { size: 18, sub: spanOf(b), state: f.done ? "seen" : b === f.block ? (f.skip || f.hit ? "compare" : "active") : f.skip && b < f.block ? "dim" : n ? "idle" : "ghost" })); }
      if (f.block != null) {
        const inside = f.list.filter((x) => blockOf(x.v) === f.block).map((x) => x.v), kinds = [...new Set(inside)].sort((x, y) => x - y), left = (W - kinds.length * 70 + 8) / 2;
        out.push(label("vl", W / 2, 202, `counts u bloku ${f.block}: ispod je vrednost, a sve ostale su nula`, { anchor: "middle" }), ...kinds.map((v, i) => mark.cell("v" + v, left + i * 70, 214, 62, 34, String(inside.filter((x) => x === v).length), { size: 18, sub: show(v), state: v === f.value ? (f.hit ? "found" : "active") : f.hit && v < f.value ? "dim" : "idle" })));
      }
      return [...out, note(f.note)];
    },
    article: [
      ["Ideja", `
        <p>Uređen niz sa mnogo ponavljanja može kraće da se zapiše: koliko puta se koja vrednost javlja. Red je tada zadat samim mestom brojača, pa se ništa ne uređuje. To je ${concept("prebrojavanje", "prebrojavanje")}, a blokovi su ${concept("kante-po-vrednosti", "kante po vrednosti")}.</p>`],
      ["Zašto je tačno", `
        <p>Broj na mestu k ima ispred sebe tačno k brojeva. Dok ceo blok ima najviše k preostalih, traženi je iza njega, pa se blok preskače i k se smanji. Prvi blok koji ima <b>više</b> od k sadrži traženi. Isto pravilo zatim važi za pojedinačne vrednosti u njemu.</p>`],
      ["Zašto baš 500", `
        <p>Pitanje pregleda najviše R / B blokova i B vrednosti u jednom od njih. Zbir je najmanji kad su dva dela približno jednaka, dakle za B oko √R. Za R = 200.001 je to 447, a okruglih 500 daje 401 blok i do 500 vrednosti. Bez blokova bi se pregledalo do 200.001 brojača.</p>`],
      ["Dodatna pitanja", `
        <p><b>Svi su od 0 do 100:</b> dovoljan je 101 brojač, bez blokova. Pitanje pregleda najviše 101 polje.</p>
        <p><b>Od 0 do 100 je 99 %:</b> i dalje 101 brojač, plus dva broja: koliko je manjih od 0 i koliko većih od 100. Dok među pristiglim brojevima van opsega ima manje od polovine sa svake strane, sredina je unutra, pa se ti brojevi samo prebroje. Na samom početku toka to ne mora da važi: ako je prvi broj 500, on je i sredina. Zato prvih nekoliko stotina treba čuvati i u nizu.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: ${code("add_num")} O(1), ${code("find_median")} O(√R), gde je R raspon vrednosti. Ni jedno ne zavisi od n. <b>Memorija, O(R)</b>: oko 800 KB od prvog trenutka. To je više nego što 25.000 brojeva zauzima u dva hipa, a manje nego što bi zauzelo milion.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(num - LOWEST) as usize")} pomeri raspon da počne od nule, jer indeks ne može da bude negativan.</li>
        <li>Obe ${code("while")} petlje staju same, jer je k uvek manje od ukupnog broja. Da nije, indeks bi izašao iz niza i program bi stao.</li>
        <li>Ovakav raspored je oblik histograma. Alati za praćenje servera rade slično, samo sa blokovima koji rastu sa vrednošću, i odgovaraju približno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 295, title: "Find Median from Data Stream", difficulty: "Teško", url: "https://leetcode.com/problems/find-median-from-data-stream/",
    meta: {
      date: "2026-12-25",
      card: "najveci-k",
      summary: "Brojevi stižu jedan po jedan, a u svakom trenutku može da se traži medijana svih do tada.",
      topics: ["Median"],
      techniques: ["Binary search", "Counting", "Insertion sort", "Quickselect", "Two heaps", "Value buckets"],
      structures: ["BinaryHeap", "Vec"],
      rust: ["BinaryHeap", "Default", "f64", "impl and methods", "match guards", "mem::replace", "partition_point", "push and pop", "Reverse", "Vec::insert"],
    },
    input: {
      fields: [{ id: "c", label: "brojevi redom, a ? je pitanje", size: 48 }],
      presets: [
        { label: "Odzivi u ms, jedan dalek", values: { c: "620, 35, ?, 80, ?, 240, 910, ?, 50, ?" } },
        { label: "LeetCode primer", values: { c: "1, 2, ?, 3, ?" } },
        { label: "Opadajući", values: { c: "90, 70, 50, ?, 30, 10, ?" } },
        { label: "Jednaki i negativni", values: { c: "-5, 5, ?, 5, 5, ?, -1, ?" } },
        { label: "Jedno pitanje, na kraju", values: { c: "8, 3, 9, 1, 7, 2, 6, ?" } },
      ],
      parse(q) {
        const calls = q.c.replace(/−/g, "-").replace(/\?/g, " ? ").split(/[\s,]+/).filter(Boolean).map((t) => {
          if (t === "?") return t;
          if (!/^-?\d+$/.test(t) || Math.abs(+t) > TOP) throw new Error(`„${LC.esc(t)}“: za prikaz su dozvoljeni celi brojevi od −${TOP} do ${TOP} i znak ?.`);
          return Number(t) || 0;
        });
        const n = calls.filter((c) => c !== "?").length;
        if (calls.length > MAX_CALLS || n > MAX_N) throw new Error(`za prikaz najviše ${MAX_CALLS} poziva, a među njima najviše ${MAX_N} brojeva.`);
        if (!calls.includes("?")) throw new Error("dodaj bar jedno pitanje, znak ?.");
        if (calls[0] === "?") throw new Error("pre prvog pitanja mora da postoji bar jedan broj.");
        return { calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = [3, 60, TOP][r(3)], num = () => r(2 * top + 1) - top, calls = [num()], size = 2 + r(MAX_CALLS - 2);
        while (calls.length < size - 1) calls.push(r(3) && calls.filter((c) => c !== "?").length < MAX_N ? num() : "?");
        return { calls: [...calls, "?"] };
      },
      /** Nezavisno od scena: sredina je broj od kog bar pola nije veće i bar pola nije manje; za paran broj prosek najmanjeg i najvećeg takvog. */
      valid({ calls }, got) {
        const seen = [], want = [];
        for (const c of calls) {
          if (c !== "?") { seen.push(c); continue; }
          const fit = seen.filter((x) => 2 * seen.filter((y) => y <= x).length >= seen.length && 2 * seen.filter((y) => y >= x).length >= seen.length);
          want.push((Math.min(...fit) + Math.max(...fit)) / 2);
        }
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, onDemand, sorted, heaps, counting],
    compare: {
      nLabel: "dodatih brojeva",
      layouts: [["each", "slučajni, pitanje posle svakog"], ["rising", "rastući, pitanje posle svakog"], ["falling", "opadajući, pitanje posle svakog"], ["once", "slučajni, jedno pitanje na kraju"]],
      benchNote: "Vreme je za sve pozive nad jednom strukturom, zajedno sa njenim pravljenjem i oslobađanjem. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge brojeve, iz celog raspona zadatka. 25.000 brojeva sa pitanjem posle svakog je najviše što zadatak dozvoljava; „Tek na pitanje“ tu nije mereno.",
      verdictTitle: "Izabrano: dva hipa",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b, w = v < 10 ? Math.round(v * 10) / 10 : Math.round(v); return `${num(w)} ${w % 10 === 1 && w % 100 !== 11 ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { on_demand: "tek na pitanje", sorted_vec: "uređen niz", counting: "brojanje" }, kinds = { each: "slučajni", rising: "rastući", falling: "opadajući", once: "jedno pitanje" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r.two_heaps * 0.95).map((s) => `${names[s]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[s])} prema ${t(r.two_heaps)}`)));
        const N = 25000, e = at("each", N), k = at("each", 1000), d = at("falling", N), u = at("rising", N), o = at("once", N), q = at("each", 10000), s = at("each", 10);
        return `<p>Jedino dva hipa imaju i brzo dodavanje i trenutni odgovor, bez obzira na redosled brojeva. Za ${num(N)} slučajnih brojeva, sa pitanjem posle svakog, treba im ${t(e.two_heaps)}, dakle ${num(Math.round(e.two_heaps / N))} ns po paru poziva.</p>
        <ul><li><b>Zašto ne uređen niz:</b> pomeranje raste sa n. Za 1.000 brojeva je ${x(k.sorted_vec, k.two_heaps)} sporiji, za ${num(N)} već ${x(e.sorted_vec, e.two_heaps)}, a kad brojevi opadaju ${x(d.sorted_vec, d.two_heaps)}. Kad rastu, ništa se ne pomera i razlika je mala: ${t(u.sorted_vec)} prema ${t(u.two_heaps)}. Za deset brojeva je razlika mala: ${t(s.sorted_vec)} prema ${t(s.two_heaps)}.</li>
        <li><b>Zašto ne tek na pitanje:</b> za 10.000 brojeva sa pitanjem posle svakog traje ${t(q.on_demand)}, prema ${t(q.two_heaps)}.</li>
        <li><b>Zašto ne brojanje:</b> pravljenje i pražnjenje 200.001 brojača se plaća i za deset brojeva (${t(s.counting)}), a pitanje pregleda stotine polja: za ${num(N)} brojeva ${t(e.counting)}.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li>Najveći gubitak je <b>jedno jedino pitanje na kraju</b>: ${t(o.on_demand)} kad se samo skuplja pa podeli i ${t(o.counting)} kod brojanja, prema ${t(o.two_heaps)}. Ko pita retko, treba da uzme prvo rešenje: ono ne traži da se raspon zna unapred.</li></ul>`;
      },
      article: [
        ["Koliko reda ko održava", `
          <table><thead><tr><th>rešenje</th><th>između pitanja važi</th><th>add_num</th><th>find_median</th><th>memorija</th></tr></thead><tbody>
          <tr><td>tek na pitanje</td><td>ništa</td><td>O(1)</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>uređen niz</td><td>potpun red</td><td>O(n)</td><td>O(1)</td><td>O(n)</td></tr>
          <tr><td>dva hipa</td><td>podela na dve polovine</td><td>O(log n)</td><td>O(1)</td><td>O(n)</td></tr>
          <tr><td>brojanje</td><td>broj pojavljivanja</td><td>O(1)</td><td>O(√R)</td><td>O(R)</td></tr></tbody></table>
          <p>Prva dva su dve krajnosti: sav posao kod pitanja, ili sav kod dodavanja. Dva hipa rade samo onoliko koliko odgovor traži.</p>`],
        ["Kako birati u svom programu", `
          <ul><li><b>Jedna medijana na kraju:</b> skupi u niz, pa ${code("select_nth_unstable")}.</li>
          <li><b>Stalno praćenje, a svi podaci staju u memoriju:</b> dva hipa.</li>
          <li><b>Treba i p95, i p99, i medijana:</b> uređen niz dok je podataka malo, brojanje kad je raspon poznat.</li>
          <li><b>Tok bez kraja:</b> brojanje po opsezima, uz prihvatanje malog odstupanja. Hipovi bi rasli dok ne potroše memoriju.</li></ul>`],
        ["Kad brojevi i odlaze", `
          <p>„Medijana poslednjih 100 merenja“ traži i brisanje. Uređen niz to radi prirodno: nađe se mesto i izbaci. Za prozor od nekoliko stotina brojeva je to i najjednostavniji izbor. Dva hipa mogu uz ${concept("lenjo-brisanje", "lenjo brisanje")}, ali moraju posebno da broje koliko je važećih u svakoj polovini. ${concept("btreeset", "BTreeSet")} parova (vrednost, redni broj), po jedan za svaku polovinu, briše u O(log n) bez ikakvih trikova.</p>`],
        ["Isti obrazac drugde", `
          <p>Dva hipa okrenuta jedan ka drugom rade kad god je važna granica između manjih i većih, a ona se pomera malo po malo. Za p90 je dovoljno da ${code("low")} drži 90 % brojeva umesto polovine. Zašto je baš medijana mesto sa najmanjim zbirom udaljenosti, objašnjava zadatak ${problem("0296", "best_meeting_point", "", "Best Meeting Point")}. Jedan hip, umesto dva, je dovoljan kad se k ne menja: ${problem("0215", "kth_largest_element_in_an_array", "", "Kth Largest Element")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje na svako pitanje.</b> Isto što i prvo rešenje, samo sa O(n log n) umesto O(n).</li>
          <li><b>Uravnoteženo stablo koje pamti veličine podstabala.</b> O(log n) i za dodavanje i za bilo koji percentil, i ume da briše. Standardna biblioteka ga nema: ${code("BTreeSet")} ne zna koji je element k-ti po redu.</li>
          <li><b>Hip sa tri do pet izmena po broju</b>, opisan uz treće rešenje. Ista ideja, samo sa više posla.</li>
          <li><b>Uzorak.</b> Čuva se samo deo brojeva, slučajno izabran, i medijana je približna. Zadatak traži tačnu.</li></ul>`],
      ],
    },
  });
})();
