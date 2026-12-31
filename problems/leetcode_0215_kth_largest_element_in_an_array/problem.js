// Kth Largest Element in an Array: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const sg = (v) => (v < 0 ? `−${-v}` : String(v));
  const sum = (a) => a.reduce((s, x) => s + x, 0);

  // ---------- račun ----------
  const MAX_N = 10;
  /** Elementi sa stalnim id, da ih motor prati dok se premeštaju. */
  const items = (v) => v.map((x, id) => ({ v: x, id }));
  const down = (v) => [...v].sort((a, b) => b - a);

  // ---------- crtanje ----------
  const CW = 60, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => label(key, W / 2, y, t, { anchor: "middle", ...o });
  const row = (a, y, look) => a.map((x, i) => mark.cell("a" + x.id, X(i, a.length), y, CW - 4, 40, sg(x.v), { size: 17, state: look(i, x) }));
  /** Broj mesta ispod svakog polja; traženo mesto je istaknuto. */
  const places = (n, y, target) => Array.from({ length: n }, (_, i) => mark.cell("ix" + i, X(i, n) + 10, y, CW - 24, 20, i, { size: 12, round: true, state: i === target ? "active" : "ghost" }));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ne treba znati red, dovoljno je prebrojati veće", height: 400,
    lead: "Koji broj bi bio k-ti po redu kad bi se niz poređao od najvećeg ka najmanjem? Jednaki se broje svaki posebno. Uz zadatak stoji i pitanje: može li bez uređivanja?",
    frames({ v, k }) {
      const f = [], n = v.length;
      let now = items(v), from = 1, first = true, gone = [];
      const snap = (o) => f.push({ now, from, gone, ...o });
      snap({ say: `Niz ima ${nums(n)}, a traži se ${k}. najveći. Niz može da se uredi i pročita, ali tada se sazna i redosled svih ostalih, a to niko nije pitao.` });
      let ans = null;
      while (ans == null) {
        if (now.length === 1) { ans = now[0].v; break; }
        const pivot = now[(now.length - 1) >> 1].v;
        const great = now.filter((x) => x.v > pivot), same = now.filter((x) => x.v === pivot), small = now.filter((x) => x.v < pivot);
        snap({ pivot, say: first ? `Izaberi bilo koji broj, na primer ${sg(pivot)}, i uporedi ga sa svima. Da bi se znalo koji je po redu, dovoljno je prebrojati koliko je većih od njega.` : `Ostalo ih je ${now.length}. Opet izaberi jedan, ${sg(pivot)}.` });
        const a = from + great.length, b = a + same.length, part = k < a ? "g" : k < b ? "s" : "l";
        snap({ pivot, lanes: { g: great, s: same, l: small }, say: first
          ? `${great.length ? `Većih je ${great.length}, pa oni zauzimaju ${great.length === 1 ? `${from}. mesto` : `mesta od ${from}. do ${a - 1}`}.` : "Većih nema."} ${same.length === 1 ? `On sam je odmah iza njih, na ${a}. mestu.` : `Jednakih je ${same.length}, i oni dolaze odmah iza, na mesta od ${a}. do ${b - 1}.`} ${small.length ? `Manjih je ${small.length}, i oni su iza svih.` : "Manjih nema."} Ko je unutar grupe ispred koga, ne zna se.`
          : `Većih je ${great.length}, jednakih ${same.length}, manjih ${small.length}. Mesta se broje dalje od ${from}.` });
        const keep = { g: great, s: same, l: small }[part], out = now.filter((x) => !keep.includes(x));
        snap({ pivot, lanes: { g: great, s: same, l: small }, keep: part, say: part === "s"
          ? `${k}. mesto je među jednakima. Svi su isti broj, pa je svejedno koji je od njih tačno na tom mestu: to je ${sg(pivot)}.`
          : `${k}. mesto je među ${part === "g" ? "većima" : "manjima"}. ${out.length === 1 ? "Preostali broj ne može da bude" : `Ostal${plural(out.length, "ih", "a", "ih")} ${out.length} ne ${plural(out.length, "može da bude", "mogu da budu", "može da bude")}`} odgovor, ma kako ${keep.length === 1 ? "izgledao ostatak" : "bili poređani ovi koji ostaju"}.${first ? " <b>Cela strana se odbacuje, a da nije uređena.</b>" : ""}` });
        if (part === "s") ans = pivot;
        else { gone = [...gone, ...out]; if (part === "l") from = b; now = keep; }
        first = false;
      }
      const sorted = down(v), diff = [...new Set(sorted)], other = diff[k - 1];
      f.push({ done: true, answer: ans, say: `Provera: kad se niz ipak uredi, na ${k}. mestu je <b>${sg(ans)}</b>. ${diff.length === n ? "" : other == null ? `Različitih vrednosti ima samo ${diff.length}, ali to ne smeta: svaki primerak zauzima svoje mesto.` : other !== ans ? `Zamka: ${k}. <b>različita</b> vrednost je ${sg(other)}, i to bi bio pogrešan odgovor, jer svaki primerak zauzima svoje mesto.` : "Jednaki zauzimaju svaki svoje mesto."}` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length;
      if (f.done) {
        const sorted = items(v).sort((a, b) => b.v - a.v || a.id - b.id);
        return [center("t", 110, "od najvećeg ka najmanjem"), ...row(sorted, 130, (i) => (i === k - 1 ? "found" : "idle")), ...sorted.map((_, i) => mark.text("r" + i, mid(i, n), 194, `${i + 1}.`, { anchor: "middle", size: 14, cls: i === k - 1 ? "strong" : "label" }))];
      }
      const out = [label("t", 40, 30, `kandidati za ${k}. mesto`)], small = 50, at = (i) => 190 + i * small;
      const cell = (x, px, py, state) => mark.cell("a" + x.id, px, py, small - 4, 34, sg(x.v), { size: 16, state });
      if (f.lanes) {
        [["g", `veći od ${sg(f.pivot)}`], ["s", "jednaki"], ["l", `manji od ${sg(f.pivot)}`]].reduce((from, [key, name], j) => {
          const a = f.lanes[key], y = 60 + j * 78, on = f.keep === key;
          out.push(mark.text("l" + key, 40, y + 22, name, { size: 15, cls: on ? "strong" : "label" }));
          out.push(label("m" + key, 190, y + 54, a.length ? (a.length === 1 ? `${from}. mesto` : `mesta ${from}.–${from + a.length - 1}.`) : "nema ih", { size: 13 }));
          a.forEach((x, i) => out.push(cell(x, at(i), y, f.keep ? (on ? "active" : "dim") : key === "s" ? "active" : key === "g" ? "compare" : "seen")));
          return from + a.length;
        }, f.from);
      } else f.now.forEach((x, i) => out.push(cell(x, at(i), 60, x.v === f.pivot ? "active" : "idle")));
      if (f.gone.length) out.push(label("gt", 40, 342, "odbačeni"), ...f.gone.map((x, i) => cell(x, at(i), 320, "dim")));
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Dat je niz i broj ${code("k")}. Vrati element koji bi bio na k-tom mestu kad bi se niz poređao od najvećeg ka najmanjem:</p>
        <pre>[3, 2, 1, 5, 6, 4],          k = 2   ->   5
[3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4   ->   4      (6, 5, 5, 4)</pre>
        <p>U drugom primeru petica zauzima dva mesta. Da se broje samo različite vrednosti, odgovor bi bio 3.</p>`],
      ["Zašto uređivanje radi previše", `
        <p>Uređen niz odgovara na pitanje za <b>svako</b> k odjednom. Ovde se pita samo za jedno. O elementima ispred traženog treba znati samo <b>da jesu</b> ispred, a ne i kojim redom.</p>
        <p>Zato jedno poređenje sa svima već donosi mnogo: podeli niz u tri grupe, a traženo mesto upadne u tačno jednu. Ostale dve više niko ne gleda. Ako svaki put otpadne oko polovine, posao je n + n/2 + n/4 + …, a to je manje od 2n.</p>`],
      ["k-ti najveći ili mesto u nizu", `
        <p>Biblioteke uređuju rastuće i broje od nule. Tada je najveći na mestu n − 1, drugi najveći na n − 2, a k-ti na <b>n − k</b>. Za k = n to je mesto 0, najmanji element. Ko napiše ${code("nums[k - 1]")}, dobije k-ti najmanji.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 100.000 brojeva, svaki od −10.000 do 10.000. Vrednosti je dakle najviše 20.001, pa u dugom nizu mora da bude jednakih.</li>
        <li>${code("k")} je od 1 do dužine niza, pa odgovor uvek postoji i niz nikad nije prazan.</li></ul>`],
      ["Gde se to sreće", `
        <p>Deset najsporijih zahteva, medijana, 95. percentil, prag za najboljih 5 %: sve je to isto pitanje sa drugim k. Kad treba najboljih nekoliko <b>iz svake grupe</b>, to je drugačiji zadatak, vidi ${problem("0185", "department_top_three_salaries", "", "Department Top Three Salaries")}.</p>`],
    ],
  };

  // ---------- 1. uređivanje ----------
  const sorting = {
    id: "uredjivanje", tab: "1. Uređivanje", name: "Uređivanje", file: "sorting", title: "Uredi sve, pa pročitaj jedno mesto", height: 250,
    time: "O(n log n)", space: "O(log n)",
    lead: "Posle uređivanja je k-ti najveći na mestu n − k. Dva reda koda, i teško je pogrešiti bilo šta osim tog indeksa.",
    pro: "Najkraće; na već uređenom nizu najbrže, jer to prepozna u jednom prolazu", con: "Sređuje i sve ono što niko nije pitao",
    why: [["Prednost", "Kad niz ionako treba urediti, ili kad se za isti niz pita mnogo puta, posao se plati jednom."], ["Mana", "Na izmešanom dugom nizu je među najsporijim rešenjima."]],
    frames({ v, k }) {
      const n = v.length, a = items(v), s = items(v).sort((x, y) => x.v - y.v || x.id - y.id), f = [], get = "nums[nums.len() - k as usize]";
      f.push({ a, hl: ["pub fn find_kth_largest(mut nums: Vec<i32>, k: i32) -> i32 {"], say: `Niz je zadat bez ikakvog reda. Funkcija ga je dobila u vlasništvo, pa sme da ga menja.` });
      f.push({ a: s, sorted: true, hl: ["nums.sort_unstable();"], say: `Uređen je rastuće: najmanji je levo, a najveći na poslednjem mestu, ${n - 1}. ${code("sort_unstable")} ne čuva red jednakih, što ovde ne znači ništa.` });
      for (let i = 1; i <= k; i++) f.push({ a: s, sorted: true, upto: i, hl: [get], say: i === 1 ? `Broji se od kraja. Prvi najveći je na mestu ${n - 1}.` : `${i}. najveći je na mestu ${n - i}.${s[n - i].v === s[n - i + 1].v && s[n - i + 1].v !== s[n - i + 2]?.v ? ` Isti broj kao prethodni, ali zauzima svoje mesto, pa se broji.` : ""}` });
      const left = n - k;
      f.push({ a: s, sorted: true, upto: k, done: true, answer: s[n - k].v, hl: [get], say: `Program ne broji, nego računa: ${n} − ${k} = ${n - k}. Odgovor je <b>${sg(s[n - k].v)}</b>. ${left > 1 ? `Usput je uređeno i ${left} manjih, a za odgovor je bilo važno samo da su manji.` : ""}` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length;
      return [center("t", 40, f.sorted ? "uređeno rastuće" : "nums"), ...row(f.a, 70, (i) => (f.done && i === n - k ? "found" : f.upto && i === n - f.upto ? "active" : f.upto && i > n - f.upto ? "compare" : f.done ? "dim" : "idle")), ...places(n, 118, f.done ? n - k : null),
        ...(f.upto ? Array.from({ length: f.upto }, (_, j) => mark.text("r" + j, mid(n - 1 - j, n), 168, `${j + 1}.`, { anchor: "middle", size: 15, cls: j + 1 === k ? "strong" : "label" })) : []),
        ...(f.done ? [mark.text("e", W / 2, 215, `n − k = ${n} − ${k} = ${n - k}`, { anchor: "middle", size: 17, cls: "strong" })] : [])];
    },
    article: [
      ["Ideja", `<p>Pitanje „ko je k-ti“ je pitanje o uređenom nizu, pa je najkraći put da se niz zaista uredi. Vidi ${concept("sortiranje", "Sortiranje")}.</p>`],
      ["Zašto je tačno", `<p>U rastućem nizu je na mestu n − k element iza kog stoji tačno k − 1 drugih, i nijedan nije manji od njega. Jednaki stoje jedan do drugog i svaki ima svoje mesto, baš kako zadatak traži.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: za 100.000 brojeva reda veličine 1,7 miliona poređenja. <b>Memorija, O(log n)</b>: niz se menja u mestu, a ostaje samo rekurzija unutar biblioteke.</p>
        <p>Na uređenom nizu je drugačije. ${code("sort_unstable")} prvo proveri da li je niz već uređen, pa posle jednog prolaza stane. Zato je tu brže od svih ostalih.</p>`],
      ["Zamke", `
        <ul><li><b>Pogrešan kraj.</b> ${code("nums[k - 1]")} u rastućem nizu je k-ti <b>najmanji</b>.</li>
        <li><b>Izbacivanje jednakih.</b> ${code("dedup")} posle uređivanja menja pitanje: to je k-ta različita vrednost, kao u SQL zadatku ${problem("0177", "nth_highest_salary", "", "Nth Highest Salary")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut nums: Vec<i32>")} u potpisu ne menja ništa za onog ko poziva. Kaže samo da funkcija svoj niz sme da menja.</li>
        <li>Opadajuće uređivanje, ${code("sort_unstable_by(|a, b| b.cmp(a))")}, omogućilo bi ${code("nums[k - 1]")}, ali gubi prečicu za već rastući niz: njega bi trebalo obrnuti.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const heapify = (h) => { for (let i = (h.length >> 1) - 1; i >= 0; i--) sift(h, i); return h; };
  function sift(h, i) {
    for (let c = 2 * i + 1; c < h.length; c = 2 * i + 1) {
      if (c + 1 < h.length && h[c + 1].v <= h[c].v) c++;
      if (h[i].v <= h[c].v) return;
      [h[i], h[c]] = [h[c], h[i]]; i = c;
    }
  }
  const asTree = (h, i = 0) => (i < h.length ? { id: h[i].id, val: sg(h[i].v), left: asTree(h, 2 * i + 1), right: asTree(h, 2 * i + 2) } : null);
  const minHeap = {
    id: "gomila", tab: "2. Gomila od k", name: "Gomila od k najvećih", file: "min_heap", title: "Čuvaj k najvećih, a pazi samo na najslabijeg", height: 360,
    time: "O(n log k)", space: "O(k)",
    lead: "U gomili je uvek k najvećih od svega viđenog. Na vrhu je najmanji od njih. Nov broj se poredi samo sa vrhom: ili odmah otpada, ili izbaci najslabijeg.",
    pro: "Broj po broj, pa radi i kad ulaz stiže iz toka; za malo k i dug niz najbrže", con: "Kad je k veliko, skoro svaki broj ulazi u veliku gomilu",
    why: [["Prednost", "Niz ne mora ceo da bude u memoriji, dovoljno je mesta za k brojeva."], ["Mana", "Za k oko polovine niza je na izmešanom ulazu među najsporijima, uz uređivanje."]],
    frames({ v, k }) {
      const a = items(v), h = heapify(a.slice(0, k)), f = [], n = v.length;
      let entered = 0, seenOut = false;
      const snap = (o) => f.push({ h: [...h], ...o });
      f.push({ h: [], at: null, upto: 0, hl: ["let (first, rest) = nums.split_at(k as usize);"], say: `${k === 1 ? "Prvi broj je kandidat" : k < 5 ? `Prva ${nums(k)} su kandidati` : `Prvih ${nums(k)} su kandidati`} bez ikakve provere: dok ih nema više od k, niko ne može da otpadne.` });
      snap({ upto: k, hl: ["first.iter().map(|&x| Reverse(x)).collect();"], say: `Od njih se napravi gomila. Svaki roditelj je manji ili jednak od svoje dece, pa je na vrhu najmanji, ${sg(h[0].v)}. On je ujedno ${k}. najveći od viđenih. Redosled ostalih se ne zna.` });
      for (let i = k; i < n; i++) {
        const x = a[i], top = h[0], goes = x.v > top.v;
        snap({ upto: i + 1, at: i, cmp: true, hl: ["if x > weakest.0 {"], say: goes ? `${sg(x.v)} je veće od ${sg(top.v)}. ${entered ? "Ulazi." : `Sada ima ${k + 1} kandidata, a mesta ${k}. Najslabiji više ne može da bude ${k}. najveći, jer ${k === 1 ? "je nov broj veći" : `su svi ostali, njih ${k}, bar toliki`}.`}` : `${sg(x.v)} nije veće od ${sg(top.v)}. ${seenOut ? "Otpada." : `Već ima ${k} bar tolikih, pa otpada posle samo jednog poređenja.`}` });
        if (!goes) { seenOut = true; continue; }
        h[0] = x; sift(h, 0); entered++;
        snap({ upto: i + 1, at: i, hl: ["*weakest = Reverse(x);"], say: `${sg(x.v)} je selo na mesto ${sg(top.v)}${k === 1 ? "." : h[0].id === x.id ? " i ostaje na vrhu." : ` i spustilo se dok nije naišlo na veće ispod sebe. Novi najslabiji je ${sg(h[0].v)}.`}` });
      }
      snap({ upto: n, done: true, answer: h[0].v, hl: ["heap.peek().unwrap().0"], say: `Niz je pročitan, a na vrhu je <b>${sg(h[0].v)}</b>. ${n > k ? `Od ostalih ${n - k} u gomilu je ušlo ${entered}.` : "Gomila je primila ceo niz, pa je na vrhu najmanji od svih."} ${k > 1 ? `Uz odgovor su ostali i svi ispred njega, samo neuređeni.` : ""}` });
      return f;
    },
    draw(f, { v }) {
      const a = items(v), inside = new Set(f.h.map((x) => x.id)), n = v.length;
      const out = [label("t", X(0, n), 28, "nums"), ...a.map((x, i) => mark.cell("a" + i, X(i, n), 38, CW - 4, 36, sg(x.v), { size: 16, state: i === f.at ? "active" : i >= f.upto ? "idle" : inside.has(i) ? "seen" : "dim" }))];
      if (!f.h.length) return out;
      return [...out, label("ht", 40, 112, `u gomili: ${f.h.length}`), label("top", W / 2 + 120, 132, f.done ? "odgovor" : "vrh: najslabiji od njih"),
        ...LC.tree.marks(asTree(f.h), { key: "h", size: 40, y: 132, dy: 62, dx: 60, x: W / 2, look: (node) => ({ state: node.id === f.h[0].id ? (f.done ? "found" : f.cmp ? "compare" : "active") : "idle" }) }).map((m) => m)];
    },
    article: [
      ["Ideja", `<p>k-ti najveći je najmanji među k najvećih. Zato se oni čuvaju u strukturi koja u svakom trenutku zna svog najmanjeg, a to je ${concept("binaryheap", "gomila")}. Ime zvuči naopako: za k <b>najvećih</b> treba gomila sa <b>najmanjim</b> na vrhu, jer se uvek izbacuje najslabiji.</p>`],
      ["Zašto je tačno", `<p>Posle svakog koraka je u gomili tačno k najvećih od pročitanih. Na početku je to očigledno, jer ih je samo k. Kad stigne nov broj, kandidata je k + 1, i najmanji od njih sigurno nije među k najvećih. To je ili nov broj ili vrh gomile, pa je dovoljno uporediti ta dva.</p>
        <p>Ako su jednaki, svejedno je koji ostaje: k-ta vrednost je ista.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log k)</b>: ulazak u gomilu traje O(log k), ali većina brojeva ne uđe. U izmešanom nizu je verovatnoća da i-ti broj uđe k/i, pa za k = 10 i 100.000 brojeva uđe samo stotinak. Za ostale je to jedno poređenje.</p>
        <p>Najgore je kad niz raste: tada svaki nov broj izbaci vrh. <b>Memorija, O(k)</b>.</p>`],
      ["Kad je k blizu n", `<p>Gomila tada drži skoro ceo niz. Može i obrnuto: k-ti najveći je isto što i (n − k + 1)-vi najmanji, pa se čuva <b>manja</b> od dve grupe, sa okrenutim poređenjem. Najgore je onda k = n/2. To ovde nije urađeno, jer za takvo k ima boljih rešenja od gomile.</p>`],
      ["Zamke", `
        <ul><li><b>Gomila u Rustu ima najveći na vrhu.</b> Bez ${concept("reverse", "Reverse")} bi se izbacivao najveći, i ostalo bi k najmanjih.</li>
        <li><b>Ubaci, pa izbaci.</b> Česta verzija stavi svaki broj, pa skine višak. Tačna je, ali i broj koji odmah otpada plati dva prolaska kroz gomilu umesto jednog poređenja.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("peek_mut")} daje vrh koji sme da se promeni, i red popravi tek kad ta vrednost nestane, i to samo ako je menjana. Jedan prolazak umesto dva.</li>
        <li>${code("split_at(k)")} deli niz na prvih k i ostatak. Za k = n je ostatak prazan, i petlja se ne izvrši. Vidi ${concept("split-at", "split_at")}.</li>
        <li>${code("collect()")} u gomilu prvo skupi brojeve, pa ih sredi odjednom, u O(k).</li></ul>`],
    ],
  };

  // ---------- 3. izbor ----------
  const quick = {
    id: "izbor", tab: "3. Podela oko pivota", name: "Podela oko pivota", file: "quickselect", title: "Podeli na tri dela i baci dva", height: 380,
    time: "O(n²)", space: "O(1)",
    lead: "Izabrani broj, pivot, podeli niz na manje, jednake i veće. Pošto se zna koliko ih je u kojoj grupi, zna se i u kojoj je traženo mesto. Dalje se radi samo u njoj.",
    pro: "U proseku O(n), a jednake vrednosti ga ubrzavaju umesto da ga koče", con: "Nema garancije za najgori slučaj, a procesor kod izmešanih brojeva stalno pogrešno pogađa poređenja",
    why: [["Prednost", "Cela ideja u tridesetak redova, bez dodatne memorije."], ["Mana", "Biblioteka radi po istoj ideji, ali bez grananja u petlji i sa zaštitom od loših pivota."]],
    frames({ v, k }) {
      const a = items(v), n = v.length, target = n - k, f = [];
      let from = 0, to = n, seed = 5, rounds = [], told = {};
      const snap = (o) => f.push({ a: [...a], from, to, rounds: [...rounds], ...o });
      const once = (key, long, short) => { const t = told[key] ? short : long; told[key] = true; return t; };
      snap({ hl: ["let target = nums.len() - k as usize;"], say: `U rastućem redu bi ${k}. najveći bio na mestu ${n} − ${k} = ${target}. Od sada se traži ko pripada tom mestu.` });
      for (;;) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const len = to - from, pivot = a[from + Math.floor((seed * len) / 2 ** 32)];
        rounds.push(len);
        let less = from, i = from, more = to;
        const base = () => ({ pivot: pivot.v, less, i, more });
        snap({ ...base(), chosen: pivot.id, hl: ["let pivot = nums[pick];"], say: once("pivot", `Nasumično je izabran pivot ${sg(pivot.v)}. Tri granice kreću od ivica: levo će rasti manji, desno veći, a jednaki ostaju između. Prolazi se jednom, sa ${code("i")}.`, len === 1 ? `Ostao je samo jedan broj, ${sg(pivot.v)}, pa je on i pivot.` : `Novi pivot je ${sg(pivot.v)}. Gleda se samo ${nums(len)}, ostali su zatamnjeni.`) });
        while (i < more) {
          const x = a[i];
          if (x.v < pivot.v) { const y = a[less]; [a[less], a[i]] = [a[i], a[less]]; const moved = less !== i; less++; i++; snap({ ...base(), hot: x.id, hl: ["nums.swap(less, i);"], say: `${sg(x.v)} &lt; ${sg(pivot.v)}: ide u grupu manjih. ${moved ? `Menja mesto sa ${sg(y.v)}, prvim među jednakima.` : once("stay", "Već je tačno iza njih, pa se samo pomere granice.", "Ostaje tu.")}` }); }
          else if (x.v === pivot.v) { i++; snap({ ...base(), hot: x.id, hl: ["Ordering::Equal => i += 1,"], say: `${sg(x.v)} je jednako pivotu: ostaje u sredini.` }); }
          else { more--; const y = a[more]; [a[i], a[more]] = [a[more], a[i]]; snap({ ...base(), hot: x.id, hl: ["nums.swap(i, more);"], say: `${sg(x.v)} &gt; ${sg(pivot.v)}: ide na kraj. ${y.id !== x.id ? once("back", `Sa kraja je na njegovo mesto došlo ${sg(y.v)}, a ono još nije pregledano. Zato ${code("i")} ostaje gde jeste.`, `Na njegovo mesto dolazi ${sg(y.v)}.`) : "Već je na svom mestu."}` }); }
        }
        const side = target < less ? "less" : target >= more ? "more" : "same", cut = side === "less" ? to - less : side === "more" ? more - from : 0;
        if (side === "same") { f.last = { ...base() }; break; }
        snap({ ...base(), split: true, side, hl: [side === "less" ? "to = less;" : "from = more;"], say: side === "less" ? `Manji su na mestima ${from === less - 1 ? from : `${from}–${less - 1}`}, i mesto ${target} je tu. Jednaki i veći otpadaju: ${nums(cut)} odjednom.` : `Veći počinju od mesta ${more}, i mesto ${target} je među njima. Manji i jednaki otpadaju: ${nums(cut)} odjednom.` });
        if (side === "less") to = less; else from = more;
      }
      const { pivot, less, more } = f.last, total = sum(rounds), worst = (n * (n + 1)) / 2;
      delete f.last;
      const end = { pivot, less, i: more, more, split: true, side: "same", hl: ["return pivot;"] };
      if (n > 3) snap({ ...end, trap: true, hl: ["let pick = from"], say: `Pregledano je ukupno ${total}: ${rounds.join(" + ")}. Desno je isti broj elemenata, već uređen, kad se uzima uvek poslednji kao pivot, a traži najmanji. On svaki put otkine samo sebe, i ukupno je ${worst}. Za 100.000 brojeva to je oko <b>5 milijardi</b>. Zato se pivot bira nasumično.` });
      snap({ ...end, done: true, answer: pivot, say: `Mesto ${target} je među jednakima, a svi oni su ${sg(pivot)}. Odgovor je <b>${sg(pivot)}</b>. ${n > 1 ? "Levo su samo manji ili jednaki, desno samo veći ili jednaki, i nijedna strana nije morala da se uredi." : ""}` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, target = n - k, y = 92;
      const look = (i, x) => {
        if (f.done) return i === target ? "found" : "dim";
        if (i < f.from || i >= f.to) return "dim";
        if (f.pivot == null) return "idle";
        if (f.chosen != null) return x.id === f.chosen ? "active" : "idle";
        if (f.split) { const part = i < f.less ? "less" : i >= f.more ? "more" : "same"; return part === f.side ? "active" : "dim"; }
        return i < f.less ? "seen" : i < f.i ? "active" : i >= f.more ? "compare" : "idle";
      };
      const out = [label("t", 40, 26, `traži se mesto ${target}`), label("p", W - 40, 26, f.pivot == null ? "" : `pivot: ${sg(f.pivot)}`, { anchor: "end", cls: "strong", size: 16 }), ...row(f.a, y, look), ...places(n, y + 46, target)];
      if (f.pivot != null && !f.split) {
        const join = f.i === f.more;
        out.push(mark.pointer("less", mid(f.less, n), y - 8, "less", { down: true, state: "compare" }));
        if (!join) out.push(mark.pointer("i", mid(f.i, n), y + 72, "i", { state: "active" }));
        out.push(mark.pointer("more", mid(f.more, n), y + 72, join ? "i = more" : "more", { state: "compare" }));
      }
      const base = 344, stairs = (key, x0, list, t, state) => [label(key + "t", x0, base - 106, t, { size: 13 }), ...list.flatMap((len, r) => [mark.cell(key + r, x0 + r * 30, base - len * 8, 26, len * 8, "", { state }), label(key + "n" + r, x0 + r * 30 + 13, base + 15, len, { anchor: "middle", size: 12 })])];
      if (f.rounds.length) out.push(...stairs("s", 50, f.rounds, "pregledano po krugu", f.trap ? "active" : "idle"));
      if (f.trap) out.push(...stairs("w", 410, Array.from({ length: n }, (_, r) => n - r), "uređen niz, pivot uvek poslednji", "compare"));
      return out;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, poznat kao <i>quickselect</i>. Podela je ista kao u brzom sortiranju. Razlika je posle nje: sortiranje nastavlja u obe strane, a izbor samo u onoj u kojoj je traženo mesto. Zbog toga je O(n) u proseku, a ne O(n log n).</p>`],
      ["Zašto druga strana sme da se baci", `<p>Posle podele su na mestima ${code("[from, less)")} svi manji od pivota, i ima ih tačno toliko. Kad bi se ceo niz uredio, na tim mestima bi bili opet baš oni, samo ispremeštani među sobom. Isto važi za druge dve grupe. Mesto ${code("target")} pripada jednoj od njih, pa ostale ne mogu da utiču na odgovor.</p>
        <p>Pošto se grupe ne premeštaju van svojih mesta, ${code("target")} se nigde ne preračunava. To je prednost rada sa mestom n − k umesto sa „k-ti od preostalih“.</p>`],
      ["Tri grupe, a ne dve", `<p>Podela je ${concept("holandska-zastava", "holandska zastava")}. Da se deli samo na „manje“ i „ostale“, niz od samih jednakih brojeva bi svaki put izgubio po jedan element. Za 1.000 jednakih to je 500.500 pogledanih umesto 1.000, a test u ${code("lib.rs")} proverava obe brojke.</p>
        <p>U ovom zadatku je to ozbiljno: vrednosti ima najviše 20.001, pa dug niz uvek ima ponavljanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, u proseku O(n)</b>. Nasumičan pivot u proseku odbaci dovoljno veliki deo, pa zbir n + cn + c²n + … ostaje ispod stalnog umnoška broja n. <b>Najgori slučaj je O(n²)</b>, kad je pivot svaki put na ivici. Sa nasumičnim pivotom nijedan običan raspored, uređen ili obrnut, ne izaziva to.</p>
        <p><b>Memorija, O(1)</b>: petlja umesto rekurzije, i pet brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Prvi ili poslednji kao pivot.</b> Uređen ulaz je u praksi čest, a baš on je tada najgori.</li>
        <li><b>${code("i")} posle zamene sa kraja.</b> Broj koji stigne sa kraja nije pregledan. Ako se ${code("i")} pomeri, ostane na pogrešnoj strani.</li>
        <li><b>Seme je ovde stalno.</b> Ko zna seme može da napravi loš niz. Za podatke koje šalje neko drugi treba uzeti gotovu metodu, ili seme iz sistema.</li></ul>`],
      ["Zašto je sporija od biblioteke", `<p>Uslov „manji, jednak, veći“ je za izmešane brojeve nepredvidiv, pa procesor često krene pogrešnim putem i mora da se vrati. Vidi se po tome što je na uređenom nizu iste dužine ova funkcija u merenju oko dva i po puta brža, iako pregleda sličan broj elemenata. Biblioteka istu podelu radi bez grananja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("match nums[i].cmp(&pivot)")} odjednom daje sva tri ishoda. Vidi ${concept("ordering", "Ordering")}.</li>
        <li>Standardna biblioteka nema generator slučajnih brojeva. Ovde je dovoljno množenje i sabiranje sa ${concept("wrapping-add", "prelivanjem")}, a mesto se dobija množenjem dužinom i uzimanjem gornja 32 bita, bez deljenja.</li></ul>`],
    ],
  };

  // ---------- 4. brojanje ----------
  const counting = {
    id: "brojanje", tab: "4. Brojanje vrednosti", name: "Brojanje vrednosti", file: "counting", title: "Vrednosti je malo, pa ih prebroj", height: 340,
    time: "O(n + R)", space: "O(R)",
    lead: "Vrednosti su od −10.000 do 10.000, dakle najviše 20.001 različita. Za svaku se prebroji koliko puta se javlja, pa se od najveće naniže oduzima od k.",
    pro: "Nijedno poređenje između elemenata; na najdužem nizu brže i od biblioteke", con: "Tabela od 20.001 mesta se pravi i za niz od jednog broja, i radi samo dok je opseg mali",
    why: [["Prednost", "Vreme ne zavisi od k ni od redosleda, a tabela usput zna odgovor za svako k."], ["Mana", "Za opseg svih <code>i32</code> tabela bi imala četiri milijarde mesta."]],
    frames({ v, k }) {
      const a = items(v), f = [], n = v.length, tally = new Map();
      const snap = (o) => f.push({ tally: [...tally], left: k, ...o });
      snap({ upto: 0, hl: ["let mut count = [0; VALUES];"], say: `Tabela ima po jedno mesto za svaku moguću vrednost, 20.001 ukupno, i sva su na nuli. Crtaju se samo vrednosti kojih ima u nizu.` });
      a.forEach((x, i) => { const c = (tally.get(x.v) ?? 0) + 1; tally.set(x.v, c); snap({ upto: i + 1, hot: x.v, hl: ["count[(x - LOWEST) as usize] += 1;"], say: i === 0 ? `${sg(x.v)} uveća svoj brojač. Mesto u tabeli je ${sg(x.v)} + 10.000 = ${(x.v + 10000).toLocaleString("sr-Latn")}, jer indeks ne sme da bude negativan.` : `${c > 1 ? `Broj ${sg(x.v)} po ${c}. put: brojač je sada ${c}.` : `Brojač za ${sg(x.v)} je sada 1.`}` }); });
      let left = k, prev = null;
      for (const [val, c] of [...tally].sort((p, q) => q[0] - p[0])) {
        const before = left; left -= c;
        const gap = prev == null ? "" : prev - val > 1 ? ` (${prev - val - 1 === 1 ? "brojač između je na nuli i ne menja ništa" : `brojači između, njih ${prev - val - 1}, na nuli su i ne menjaju ništa`})` : "";
        const hit = left <= 0;
        const lead = prev == null ? `Sada od najveće vrednosti naniže. Treba preći ${k} ${plural(k, "mesto", "mesta", "mesta")}. ` : "";
        f.push({ tally: [...tally], upto: n, walk: val, left, hl: ["left -= times;"], say: `${lead}${sg(val)}${gap}: javlja se ${c} ${plural(c, "put", "puta", "puta")}, pa ${before} − ${c} = ${sg(left)}. ${hit ? `To je nula ili manje, dakle ${k}. mesto je među ovim primercima.` : `Ostalo je još ${left}.`}` });
        prev = val;
        if (hit) { f.push({ tally: [...tally], upto: n, walk: val, left, done: true, answer: val, hl: ["return at as i32 + LOWEST;"], say: `Indeks se vraća u vrednost oduzimanjem 10.000. Odgovor je <b>${sg(val)}</b>. Nijedan element nije upoređen sa drugim.` }); break; }
      }
      return f;
    },
    draw(f, { v }) {
      const vals = [...new Set(v)].sort((a, b) => a - b), d = vals.length, n = v.length, map = new Map(f.tally), base = 284, sx = Math.min(68, 680 / d), x = (i) => (W - d * sx) / 2 + i * sx + sx / 2;
      const out = [label("t", X(0, n), 28, "nums"), ...v.map((t, i) => mark.cell("a" + i, X(i, n), 38, CW - 4, 36, sg(t), { size: 16, state: i === f.upto - 1 && f.walk == null ? "active" : i < f.upto ? "dim" : "idle" }))];
      vals.forEach((val, i) => {
        const past = f.walk != null && val > f.walk, on = val === f.walk || val === f.hot;
        for (let c = 0; c < (map.get(val) ?? 0); c++) out.push(mark.cell(`c${val}_${c}`, x(i) - 20, base - 14 - c * 16, 40, 14, "", { state: f.done && on ? "found" : on ? "active" : past ? "seen" : "idle" }));
        out.push(mark.text("v" + val, x(i), base + 20, sg(val), { anchor: "middle", size: 16, cls: on ? "strong" : "label" }));
        if (i && val - vals[i - 1] > 1) out.push(label("g" + i, x(i) - sx / 2, base + 20, "…", { anchor: "middle", size: 13 }));
      });
      out.push(mark.link("axis", 40, base + 2, W - 40, base + 2, {}));
      if (f.walk != null) out.push(mark.text("left", W / 2, 330, `preostalo od k: ${sg(f.left)}`, { anchor: "middle", size: 16, cls: "strong" }));
      return out;
    },
    article: [
      ["Ideja", `<p>Uređen niz je potpuno opisan time koliko puta se javlja koja vrednost. Ta tabela se napravi jednim prolazom, a k-ti najveći se iz nje pročita sabiranjem s desna. Tehnika je ${concept("prebrojavanje", "prebrojavanje")}.</p>`],
      ["Zašto je tačno", `<p>Kad se prođu sve vrednosti veće od neke, oduzeto je tačno onoliko mesta koliko takvih elemenata ima. Ako posle oduzimanja i nje same ${code("left")} padne na nulu ili ispod, k-to mesto je među njenim primercima. Jednaki se tako sami broje svaki posebno.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + R)</b>, gde je R = 20.001. Za kratak niz je R sve: u merenju za 10 brojeva traje hiljadama nanosekundi, skoro sve za pražnjenje i čitanje tabele. <b>Memorija, O(R)</b>: oko 80 KB na steku.</p>`],
      ["Kada je dobar izbor", `<p>Kad je opseg mali i poznat unapred: ocene, procenti, godine, minuti u danu. Isto tako kad se za isti skup pita mnogo percentila, jer tabela odgovara na svako k, i može da se dopunjava dok podaci stižu.</p>`],
      ["Zamke", `
        <ul><li><b>Vrednost van opsega.</b> Granica važi samo zato što je zadatak obećava. Sa 10.001 program bi se prekinuo.</li>
        <li><b>${code("== 0")} umesto ${code("<= 0")}.</b> Kad ima jednakih, oduzme se više mesta odjednom i nula se preskoči.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("[0; VALUES]")} traži dužinu poznatu pri prevođenju, zato je ${code("VALUES")} ${concept("const", "const")}.</li>
        <li>Posle petlje stoji ${code("unreachable!")}: prevodilac ne zna da je k najviše n, a funkcija mora nešto da vrati.</li></ul>`],
    ],
  };

  // ---------- 5. biblioteka ----------
  const RULES = [["k je 1 ili n", "jedan prolaz: najveći ili najmanji"], ["najviše 16 elemenata", "uređivanje umetanjem"], ["inače, u prvih 16 krugova", "pivot iz uzorka, pa podela"], ["posle 16 krugova", "pivot koji sigurno nije loš"]];
  const library = {
    id: "biblioteka", tab: "5. select_nth_unstable", name: "Gotova metoda select_nth_unstable", file: "library", best: true, technique: ["Quickselect"], title: "Ista podela, ali bez lošeg slučaja", height: 400,
    time: "O(n)", space: "O(1)",
    lead: "Isečci u Rustu imaju baš ovu metodu. Dovede traženi element na njegovo mesto, levo ostavi manje ili jednake, desno veće ili jednake, i to obećava u O(n) za svaki ulaz.",
    pro: "Jedino ima O(n) i u najgorem slučaju, za bilo koje vrednosti; na izmešanom nizu najbrže ili blizu najbržeg", con: "Na već uređenom nizu, uz vrlo malo k ili mali opseg vrednosti, posebno rešenje ume da bude brže",
    why: [["Zašto je izabrano", "Garancija za najgori slučaj i nekoliko puta brže od iste ideje napisane ručno."], ["Kada ne", "Kad se na razgovoru traži postupak, piše se podela oko pivota. Kad niz stiže iz toka, gomila od k."]],
    frames({ v, k }) {
      const a = items(v), n = v.length, t = n - k, f = [], call = ["nums.select_nth_unstable(target);"], rule = k === 1 || k === n ? 0 : 1;
      const snap = (o) => f.push({ a: [...a], ...o });
      snap({ hl: ["let target = nums.len() - k as usize;"], say: `Metoda broji od nule i od najmanjeg, pa je ${k}. najveći na mestu ${n} − ${k} = ${t}.` });
      snap({ rule, hl: call, say: `Iznutra ne postoji jedan postupak, nego izbor prema ulazu. Opisan je izvorni kod verzije 1.91; dokumentacija obećava samo rezultat i vreme O(n). ${rule === 0 ? `Ovde je mesto ${t} na samoj ivici, pa podela ne treba.` : `Ovde je ${nums(n)}, a za tako kratke nizove je umetanje brže od svake podele.`}` });
      if (rule === 0) {
        const want = k === 1 ? (x, y) => x > y : (x, y) => x < y; let at = 0;
        a.forEach((x, i) => { if (want(x.v, a[at].v)) at = i; });
        if (n > 1) {
          snap({ rule, at, hl: call, say: `Jedan prolaz nađe ${k === 1 ? "najveći" : "najmanji"}: ${sg(a[at].v)}, na mestu ${at}.${a[at].v === a[t].v && at !== t ? " Ima ih više, pa uzima prvi." : ""}` });
          if (at !== t) { [a[at], a[t]] = [a[t], a[at]]; snap({ rule, at: t, hl: call, say: `Zameni mesta sa onim koji stoji na mestu ${t}. Ostali nisu ni pomereni.` }); }
        }
      } else for (let i = 1; i < n; i++) {
        const x = a[i]; let j = i;
        while (j > 0 && x.v < a[j - 1].v) { a[j] = a[j - 1]; j--; }
        a[j] = x;
        snap({ rule, sorted: i + 1, at: j, hl: call, say: i === 1 ? `Levi deo je uvek uređen, na početku samo jedan broj. ${sg(x.v)} ${j === i ? "je već na svom mestu" : "se umetne ispred većeg"}.` : j === i ? `${sg(x.v)} ostaje gde jeste.` : `${sg(x.v)} ide na mesto ${j}, a ${i - j === 1 ? "veći se pomeri" : `${i - j} ${plural(i - j, "veći se pomeri", "veća se pomere", "većih se pomeri")}`} za jedno udesno.` });
      }
      snap({ rule, done: true, answer: a[t].v, hl: ["let (_, kth, _) ="], say: `Vraćaju se tri dela. U sredini je <b>${sg(a[t].v)}</b>. ${n === 1 ? "Oba dela sa strane su prazna." : rule === 1 ? "To što su ovde i strane uređene je posledica kratkog niza. <b>Na to se ne sme računati</b>: obećano je samo da levo nema većih, a desno manjih." : "Strana pored njega nije uređena, i to metoda i ne obećava."}` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, t = n - k, y = 50;
      const out = [center("t", 30, "nums"), ...row(f.a, y, (i) => (f.done ? (i === t ? "found" : i < t ? "seen" : "compare") : i === f.at ? "active" : f.sorted ? (i < f.sorted ? "seen" : "idle") : "idle")), ...places(n, y + 46, t)];
      if (f.done) {
        const part = (key, a, b, text) => (b > a ? [mark.link(key, X(a, n), y + 78, X(b, n) - 4, y + 78, {}), label(key + "t", (X(a, n) + X(b, n) - 4) / 2, y + 98, b - a > 1 ? text : text.slice(-1), { anchor: "middle", size: 13 })] : []);
        out.push(...part("pl", 0, t, "ovde je ≤"), ...part("pr", t + 1, n, "ovde je ≥"));
      }
      out.push(label("q", 60, 194, "šta biblioteka bira, ovim redom"));
      RULES.forEach(([when, what], i) => { const state = f.rule == null ? "idle" : i === f.rule ? "active" : "dim"; out.push(mark.cell("w" + i, 60, 206 + i * 44, 290, 34, when, { size: 14, state }), mark.link("wl" + i, 353, 223 + i * 44, 367, 223 + i * 44, { arrow: true, state: state === "dim" ? "idle" : state }), mark.cell("h" + i, 371, 206 + i * 44, 330, 34, what, { size: 14, state })); });
      return out;
    },
    article: [
      ["Šta metoda obećava", `
        <p>${code("nums.select_nth_unstable(m)")} premesti elemente tako da na mestu m bude onaj koji bi tu bio i posle uređivanja. Vrati tri dela: sve ispred, taj element i sve iza. Ispred nema većih od njega, a iza nema manjih. „Unstable“ znači da jednaki mogu da zamene mesta.</p>
        <p>Postoje i ${code("select_nth_unstable_by")} i ${code("select_nth_unstable_by_key")}, za poređenje po izboru. Sa obrnutim poređenjem traženo mesto je k − 1, a prvih k su onda baš k najvećih.</p>`],
      ["Kako se čuva od lošeg pivota", `
        <p>Pivot nije jedan nasumičan element, nego približna medijana uzorka: kod dugog niza se iz više delova uzima po nekoliko, i medijana od tri medijane se bira redom. Uređen i obrnut niz tako dobiju pivot blizu sredine.</p>
        <p>Ako traženje posle 16 krugova ipak nije gotovo, prelazi se na <b>medijanu medijana</b>. Niz se podeli na male grupe, iz svake se uzme medijana, pa od njih opet medijana. Za takav pivot se može dokazati da sa obe strane ostaje bar stalan deo niza, pa je i najgori slučaj O(n). To je sporije po elementu, pa služi samo kao osigurač.</p>`],
      ["Zašto je brža od iste ideje ručno", `
        <p>Ručna podela u svakom koraku ima grananje koje procesor kod izmešanih brojeva ne može da pogodi. Biblioteka poređenje pretvori u broj 0 ili 1 i tim brojem pomera granicu, pa grananja u petlji nema. U merenju na izmešanom nizu od 1.000 brojeva naviše razlika je pet do šest puta.</p>
        <p>Jednake vrednosti imaju posebnu proveru: ako je nov pivot jednak prethodnom, svi jednaki njemu se izdvoje odjednom. To je ista zaštita kao trostrana podela, samo se plaća tek kad zatreba.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> i u najgorem slučaju, i to piše u dokumentaciji. <b>Memorija, O(1)</b>: menja se sam niz, a ništa se ne zauzima.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto mora da postoji.</b> Za m jednako dužini program se prekida. Ovde je k bar 1, pa je n − k najviše n − 1. Kad se uzima prvih k sa obrnutim poređenjem, ${code("k == n")} mora posebno.</li>
        <li><b>Strane nisu uređene.</b> Na kratkom nizu izgledaju uređeno, pa greška prođe test, a padne na pravim podacima.</li>
        <li><b>Niz je izmenjen.</b> Ako original treba, kopija je O(n) memorije.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let (_, kth, _)")} uzima samo srednji deo. ${code("kth")} je ${code("&mut i32")}, pa se broj čita sa ${code("*kth")}.</li>
        <li>Metoda postoji i na ${code("[f64]")}, ali samo preko ${code("select_nth_unstable_by(m, f64::total_cmp)")}, jer ${concept("f64", "f64")} nema potpun poredak.</li>
        <li>Primeri su na stranici ${concept("izbor-k-tog-elementa", "Izbor k-tog elementa")}.</li></ul>`],
    ],
  };

  LC.start({
    number: 215, title: "Kth Largest Element in an Array", difficulty: "Srednje", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "najveci-k",
      summary: "K-ti najveći element neuređenog niza, a da se po mogućstvu niz ne uređuje ceo.",
      topics: ["Array", "Sorting"],
      techniques: ["Dutch national flag", "Quickselect", "In-place modification", "Counting", "Sorting"],
      structures: ["BinaryHeap", "Vec"],
      rust: ["BinaryHeap", "const", "match", "Ordering", "Reverse", "split_at", "swap and reverse", "wrapping_add"],
    },
    input: {
      fields: [{ id: "v", label: "nums", size: 34 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Jednaki pomeraju mesto", values: { v: "7 3 9 9 5 1 8 5 9 2", k: "4" } },
        { label: "LeetCode 1", values: { v: "3 2 1 5 6 4", k: "2" } },
        { label: "LeetCode 2", values: { v: "3 2 3 1 2 4 5 5 6", k: "4" } },
        { label: "Već uređen", values: { v: "1 2 3 4 5 6 7 8 9 10", k: "7" } },
        { label: "Najmanji, k = n", values: { v: "4 -2 7 0 -9 3", k: "6" } },
        { label: "Samo dve vrednosti", values: { v: "6 2 2 6 2 6 6 2", k: "5" } },
      ],
      parse(q) {
        const v = q.v.replace(/[[\]]/g, "").replace(/−/g, "-").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d{1,2}$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od -99 do 99.`); return +t || 0; });
        if (!v.length || v.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (!/^\d{1,2}$/.test(q.k.trim()) || +q.k < 1 || +q.k > v.length) throw new Error(`k: ceo broj od 1 do ${v.length}, koliko ima brojeva.`);
        return { v, k: +q.k };
      },
      random(rnd) { const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), spread = [3, 12, 199][r(3)]; return { v: Array.from({ length: n }, () => r(spread) - (spread >> 1)), k: 1 + r(n) }; },
      /** Nezavisno od scena, po definiciji: koliko je strogo većih i koliko jednakih. */
      valid: ({ v, k }, ans) => { const more = v.filter((x) => x > ans).length, same = v.filter((x) => x === ans).length; return more < k && k <= more + same; },
    },
    scenes: [task, sorting, minHeap, quick, counting, library],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "izmešan, bilo koje k"], ["small_k", "izmešan, k = 10"], ["sorted", "već uređen"], ["few", "samo pet različitih vrednosti"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz i, osim kod k = 10, drugačije k. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: gotova metoda select_nth_unstable",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const r = a / b; return num(r < 10 ? Math.round(r * 10) / 10 : Math.round(r)); };
        const t = (r) => (r < 1e3 ? `${num(Math.round(r))} ns` : r < 1e6 ? `${num(Math.round(r / 100) / 10)} µs` : `${num(Math.round(r / 1e5) / 10)} ms`);
        const N = 100000, a = at("random", N), s = at("small_k", N), m = at("random", 1000), few = at("few", N);
        const names = { sorting: "uređivanje", min_heap: "gomila", quickselect: "ručna podela", counting: "brojanje" }, kinds = { random: "izmešan", small_k: "k = 10", sorted: "uređen", few: "pet vrednosti" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((key) => {
          const worse = bench[l].filter((r) => r.library > r[key] * 1.1);
          return worse.length ? `${names[key]}, ${kinds[l]}: n = ${worse.map((r) => num(r.n)).join(", ")}, najviše ${x(Math.max(...worse.map((r) => r.library / r[key])), 1)} puta` : null;
        })).filter(Boolean);
        return `<p>Jedino ima O(n) u najgorem slučaju, bez ikakve pretpostavke o vrednostima. Izmešan niz od ${num(N)} brojeva reši za ${t(a.library)}, a od 1.000 za ${t(m.library)}.</p>
        <ul><li><b>Zašto ne ručna podela:</b> ideja je ista, ali joj najgori slučaj nije ograničen, i na izmešanih ${num(N)} traje ${t(a.quickselect)}, ${x(a.quickselect, a.library)} puta duže. Ona je odgovor kad se na razgovoru traži postupak, a u programu nema razloga za nju.</li>
        <li><b>Zašto ne uređivanje:</b> ${t(a.sorting)}, dakle ${x(a.sorting, a.library)} puta duže.</li>
        <li><b>Zašto ne gomila:</b> za bilo koje k je ${x(a.min_heap, a.library)} puta sporija. Za k = 10 je druga priča: ${t(s.min_heap)} prema ${t(s.library)} na ${num(N)} brojeva.</li>
        <li><b>Zašto ne brojanje:</b> na ${num(N)} brojeva traje ${t(a.counting)}, ali zavisi od opsega vrednosti. Za 1.000 brojeva mu treba ${t(m.counting)}, ${x(m.counting, m.library)} puta više, a za proizvoljne ${code("i32")} ne može ni da se napravi.</li>
        <li><b>Mnogo jednakih ne smeta:</b> sa samo pet vrednosti ${num(N)} brojeva traje ${t(few.library)}.</li>
        <li><b>Gde je izabrano sporije bar 10 %:</b> ${loses.length ? `${loses.join("; ")}.` : "nigde."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje sazna usput", `
          <table><thead><tr><th>rešenje</th><th>šta se na kraju zna</th><th>menja niz</th><th>radi nad tokom</th></tr></thead><tbody>
          <tr><td>uređivanje</td><td>odgovor za svako k</td><td>da</td><td>ne</td></tr>
          <tr><td>gomila od k</td><td>svih k najvećih, neuređeno</td><td>ne</td><td>da</td></tr>
          <tr><td>podela oko pivota</td><td>svih k najvećih, neuređeno</td><td>da</td><td>ne</td></tr>
          <tr><td>brojanje</td><td>odgovor za svako k</td><td>ne</td><td>da</td></tr>
          <tr><td>select_nth_unstable</td><td>svih k najvećih, neuređeno</td><td>da</td><td>ne</td></tr></tbody></table>`],
        ["Gotova metoda kao izabrano rešenje", `
          <p>Na ovoj stranici je izabrana biblioteka, dok je kod ${problem("0191", "number_of_1_bits", "", "brojanja jedinica")} izabran ručni postupak. Razlika je u tome šta metoda donosi. Tamo ručno rešenje i biblioteka postanu iste naredbe. Ovde biblioteka radi ono što ručna podela nema: ograničava najgori slučaj i izbegava grananje. Da se to napiše ručno, trebalo bi nekoliko stotina redova.</p>
          <p>Zadatak pita „može li bez uređivanja“, i na razgovoru se očekuje objašnjenje podele ili gomile. Zato su oba ovde prikazana korak po korak.</p>`],
        ["Dve zamke koje prave O(n²)", `
          <table><thead><tr><th>1.000 elemenata</th><th>pogledano elemenata</th></tr></thead><tbody>
          <tr><td>uređen niz, pivot uvek poslednji, traži se najmanji</td><td>500.500</td></tr>
          <tr><td>uređen niz, pivot uvek poslednji, traži se sredina</td><td>375.250</td></tr>
          <tr><td>svi jednaki, podela na dva dela</td><td>500.500</td></tr>
          <tr><td>svi jednaki, podela na tri dela</td><td>1.000</td></tr></tbody></table>
          <p>Brojke proverava test u ${code("lib.rs")}. Prva zamka se rešava boljim izborom pivota, a druga ne: kad su svi jednaki, svaki pivot je isti. Zato trebaju obe popravke.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Niz je u memoriji i sme da se menja:</b> ${code("select_nth_unstable")}.</li>
          <li><b>Podaci stižu redom, ili je k mali a niz dugačak:</b> gomila od k.</li>
          <li><b>Pitanja je mnogo za isti niz:</b> uredi jednom.</li>
          <li><b>Opseg vrednosti je mali i poznat:</b> brojanje.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gomila od svih n, pa k skidanja.</b> O(n + k log n). Ista struktura, ali traži ceo niz u memoriji, pa gubi ono zbog čega se gomila uzima.</li>
          <li><b>Medijana medijana, ručno.</b> O(n) u najgorem slučaju, ali sporija od običnog pivota na skoro svakom ulazu. Opisana je uz biblioteku, koja je koristi samo kao osigurač.</li>
          <li><b>${concept("binarna-pretraga", "Polovljenje")} po vrednosti.</b> Za pogođenu vrednost se prebroji koliko ih je većih. O(n log R), ne menja niz i ne traži memoriju. Petnaest prolaza kroz niz umesto oko tri.</li>
          <li><b>Izbor pivota podrobnije.</b> Nasumičan pivot, medijana medijana i zaštita od najgoreg slučaja: <a href="../../algorithms/quickselect/index.html">Quickselect</a>.</li></ul>`],
      ],
    },
  });
})();
