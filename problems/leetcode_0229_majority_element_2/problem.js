// Majority Element II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const times = (n) => `${n} ${plural(n, "put", "puta", "puta")}`;
  const votes = (n) => `${n} ${plural(n, "glas", "glasa", "glasova")}`;

  // ---------- račun ----------
  const MAX_N = 12;
  const needOf = (a) => Math.floor(a.length / 3) + 1;
  /** Različite vrednosti redom prvog pojavljivanja, sa mestima na kojima stoje. */
  const groupsOf = (a) => { const m = new Map(); a.forEach((x, i) => m.has(x) ? m.get(x).push(i) : m.set(x, [i])); return [...m].map(([x, at]) => ({ x, at })); };
  const show = (list) => `[${list.join(", ")}]`;
  const third = (n) => (n % 3 ? `${Math.floor(n / 3)}${n % 3 === 1 ? ",33" : ",67"}` : String(n / 3));

  // ---------- crtanje ----------
  const S = (a) => Math.min(54, 720 / (a.length + 3));
  const X = (a, i) => (W - a.length * S(a)) / 2 + i * S(a), mid = (a, i) => X(a, i) + (S(a) - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 15 });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(a, i), y, S(a) - 4, 36, v, { size: 16, state: look(i) }), label("i" + i, mid(a, i), y - 8, i, { anchor: "middle", size: 11 })]);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Trećih tri nema gde da stane", height: 290,
    lead: "Koje se vrednosti u nizu javljaju <b>više od trećine</b> puta? Može da ih bude nijedna, jedna ili dve, ali nikad tri.",
    frames({ a }) {
      const n = a.length, k = needOf(a), g = groupsOf(a).sort((p, q) => q.at.length - p.at.length || p.x - q.x), win = g.filter((s) => s.at.length >= k), f = [];
      const near = g.find((s) => s.at.length * 3 === n);
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Trećina je ${third(n)}, a traži se <b>strogo više</b>. Vrednost zato mora da se pojavi bar ${times(k)}.` });
      f.push({ group: true, say: `Isti brojevi su stavljeni jedan do drugog, a ispod piše koliko ih je. To je samo da bi se videlo; rešenja ispod to ne moraju da rade.` });
      f.push({ group: true, bars: 1, say: `Koliko takvih vrednosti može da bude? Svaka zauzme bar ${k} ${plural(k, "mesto", "mesta", "mesta")} u nizu. Evo prve.` });
      f.push({ group: true, bars: 2, say: 2 * k <= n ? `Druga zauzme još toliko. Dve staju, jer im treba ${2 * k} od ${n}.` : `Za drugu u ovako kratkom nizu nema mesta: trebalo bi ${2 * k}, a ima ${n}.` });
      f.push({ group: true, bars: 3, say: `Za tri bi trebalo ${3 * k} mesta, a niz ih ima ${n}. Tri puta „više od trećine“ je više od celine. Zato je dovoljno tražiti <b>najviše dva</b> kandidata, ma koliko različitih brojeva bilo.` });
      f.push({ group: true, done: true, answer: show(win.map((s) => s.x)), say: `${win.length ? `Prag ${plural(win.length, "prelazi", "prelaze", "prelaze")} ${win.map((s) => `<b>${s.x}</b> (${times(s.at.length)})`).join(" i ")}.` : "Nijedna vrednost ne prelazi prag, pa je odgovor <b>prazan spisak</b>."}${near ? ` Broj ${near.x} se javlja ${times(near.at.length)}, tačno trećinu, i to <b>nije</b> dovoljno.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, k = needOf(a), s = S(a), x0 = (W - (n + 3) * s) / 2, x = (i) => x0 + i * s;
      const g = groupsOf(a).sort((p, q) => q.at.length - p.at.length || p.x - q.x), place = [];
      g.forEach((q) => q.at.forEach((i) => place.push(i)));
      const size = new Map(g.map((q) => [q.x, q.at.length]));
      const out = a.map((v, i) => mark.cell("a" + i, x(f.group ? place.indexOf(i) : i), 34, s - 4, 36, v, { size: 16, state: f.done ? (size.get(v) >= k ? "found" : "dim") : "idle" }));
      if (f.group) {
        let at = 0;
        for (const q of g) { const w = q.at.length; out.push(mark.cell("g" + q.x, x(at), 78, w * s - 4, 22, w, { size: 13, state: f.done ? (w >= k ? "found" : "dim") : "compare" })); at += w; }
      }
      if (f.bars) {
        out.push(label("bl", x0, 138, `vrednost preko trećine zauzima bar ${k}`));
        for (let b = 0; b < f.bars; b++) {
          const from = b * k, to = from + k, cut = Math.max(from, Math.min(to, n)), y = 150 + b * 32;
          if (cut > from) out.push(mark.cell("b" + b, x(from), y, (cut - from) * s - 4, 26, cut - from, { size: 14, state: "active" }));
          if (to > cut) out.push(mark.cell("o" + b, x(cut), y, (to - cut) * s - 4, 26, to - cut, { size: 14, state: "ghost" }));
        }
        if (f.bars * k > n) out.push(label("ol", x0, 272, `isprekidano: ${f.bars * k - n} ${plural(f.bars * k - n, "mesto koje", "mesta koja", "mesta koja")} u nizu ne postoji`.replace("mesta koja u nizu ne postoji", "mesta koja u nizu ne postoje")));
      }
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Vrati sve vrednosti koje se javljaju više od n/3 puta, bilo kojim redom:</p>
        <pre>[3, 2, 3]            ->  [3]
[1, 2]               ->  [1, 2]
[1, 1, 2, 2, 3, 3]   ->  []</pre>
        <p>Uz zadatak stoji i dodatak: O(n) vremena i O(1) memorije.</p>
        <p>Srodan je zadatak ${problem("0169", "majority_element", "Majority Element")}. Tamo se traži više od polovine, takva vrednost je samo jedna, i zadatak garantuje da postoji. Ovde može da ih bude dve, i ništa nije zagarantovano.</p>`],
      ["Zašto najviše dve", `
        <p>Neka se tri različite vrednosti javljaju više od n/3 puta. Zajedno bi zauzele više od 3 · n/3 = n mesta, a niz ih ima n. Dve mogu: za n = 5 prag je 2, i ${code("[1, 1, 2, 2, 3]")} ima dve takve vrednosti.</p>
        <p>Isto važi i opšte: vrednosti koje se javljaju više od n/k puta ima najviše k − 1. To je ${concept("golubiji-princip", "golubiji princip")}.</p>`],
      ["Prag kao ceo broj", `
        <p>Uslov „više od n/3“ ima dva jednako dobra zapisa u celim brojevima: ${code("count > n / 3")} i ${code("count >= n / 3 + 1")}. Celobrojno deljenje ovde ne smeta, jer je i ${code("count")} ceo: za n = 11 je n/3 = 3,67, a četiri je prvi ceo broj i preko 3,67 i preko 3.</p>
        <p>Sa ${code("count >= n / 3")} bi prošla i vrednost koja ima tačno trećinu, pa bi ih moglo biti i tri.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 50.000, a brojevi od −10⁹ do 10⁹.</li>
        <li>Redosled odgovora nije važan, ali svaka vrednost sme da se pojavi samo jednom.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Tačno trećina nije dovoljna.</b> Za ${code("[1, 2, 3]")} odgovor je prazan.</li>
        <li><b>Kandidat nije odgovor.</b> Glasanje uvek nekog izabere, i kad niko nema trećinu. Zato mora da se prebroji.</li>
        <li><b>Ista vrednost dva puta.</b> Može da se desi u sva tri rešenja, u svakom iz drugog razloga.</li></ul>`],
    ],
  };

  // ---------- 1. mapa ----------
  const hash = {
    id: "mapa", tab: "1. HashMap", name: "HashMap sa brojačima", file: "hash_count", title: "Svakoj vrednosti njen brojač", height: 300,
    time: "O(n)", space: "O(n)",
    lead: "Svaka vrednost dobije svoj brojač. Vrednost se upisuje u odgovor u trenutku kad njen brojač stigne do praga.",
    pro: "Zna tačan broj za svaku vrednost, u jednom prolazu", con: "Pamti i sve vrednosti koje nikad neće stići do praga",
    why: [["Prednost", "Isti kod radi za svaki prag, i kad treba znati i koliko puta."], ["Mana", "Kad su svi brojevi različiti, mapa je veća od samog niza."]],
    frames({ a }) {
      const k = needOf(a), seen = new Map(), out = [], f = [];
      let repeats = 0;
      f.push({ upto: 0, out: [], hl: ["let need = nums.len() / 3 + 1;"], say: `Prag je ${a.length} / 3 + 1 = ${k}. Mapa je prazna.` });
      a.forEach((x, i) => {
        const c = (seen.get(x) ?? 0) + 1, first = c === 1; seen.set(x, c);
        const hit = c === k; if (hit) out.push(x);
        f.push({ upto: i + 1, now: i, out: [...out], hl: hit ? ["if *count == need {", "result.push(x);"] : ["*count += 1;"],
          say: hit ? `${x} je stigao do ${c}, a to je prag. Upisuje se odmah; šta god da dođe posle, broj pojavljivanja ne može da se smanji.`
            : c > k ? `${x} je sada na ${c}. Već je upisan, a uslov je <b>jednakost</b> sa pragom, pa se ne upisuje ponovo.`
              : first ? (seen.size === 1 ? `${x} se vidi prvi put, pa dobija svoj brojač.` : `${x} je nova vrednost: još jedan brojač, ukupno ${seen.size}.`)
                : repeats++ === 0 ? `${x} već ima brojač. Nađe se preko heša, bez obzira na to koliko ih ima.` : `${x} je sada na ${c}${c === k - 1 ? ", jedan ispod praga" : ""}.` });
      });
      f.push({ upto: a.length, out, done: true, answer: show(out), hl: [], say: `${out.length ? `Odgovor je <b>${show(out)}</b>.` : "Nijedan brojač nije stigao do praga: odgovor je <b>prazan spisak</b>."} Brojača u memoriji: ${seen.size}${seen.size > 2 ? ", a odgovora nikad ne može da bude više od dva" : ""}.` });
      return f;
    },
    draw(f, { a }) {
      const k = needOf(a), g = groupsOf(a.slice(0, f.upto)), s = S(a), x0 = (W - groupsOf(a).length * s) / 2, x = a[f.now];
      const out = row(a, 34, (i) => (i === f.now ? "active" : i < f.upto ? "seen" : "idle"));
      g.forEach((q, j) => {
        const c = q.at.length, ok = c >= k, h = c * 11, state = f.done ? (ok ? "found" : "dim") : q.x === x ? "active" : ok ? "found" : "idle";
        out.push(mark.cell("h" + q.x, x0 + j * s + 6, 222 - h, s - 16, h, "", { state }), mark.cell("v" + q.x, x0 + j * s, 226, s - 4, 30, q.x, { size: 15, state, sub: `${c}/${k}` }));
      });
      return [...out, label("res", W - 30, 290, `odgovor: ${show(f.out)}`, { anchor: "end" }), label("leg", 30, 290, `stub: koliko puta, prag je ${k}`)];
    },
    article: [
      ["Ideja", `<p>Obično ${concept("prebrojavanje", "prebrojavanje")} u ${concept("hashmap", "heš mapi")}: ključ je vrednost, a vrednost u mapi njen brojač. Ne treba ni drugi prolaz ni obilazak mape, jer se prelazak praga vidi čim se desi.</p>`],
      ["Zašto jednakost, a ne „bar“", `<p>Brojač raste po jedan, pa kroz vrednost ${code("need")} prođe tačno jednom. Uslov ${code("*count == need")} je zato ispunjen jednom po vrednosti. Sa ${code(">=")} bi se ista vrednost upisala pri svakom sledećem pojavljivanju.</p>`],
      ["Ranije stajanje", `<p>Kad odgovor ima dve vrednosti, treće nema, pa bi petlja mogla da stane. To je izostavljeno jer pomaže samo kad zaista postoje dve, a najgori slučaj, kad nema nijedne, ostaje isti.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku, ali svaki korak je računanje heša i pristup tabeli. <b>Memorija, O(n)</b>: za 50.000 različitih vrednosti isto toliko brojača. Dodatak zadatka traži O(1), pa ovo rešenje ne prolazi.</p>`],
      ["Šta je suvišno", `<p>Mapa na kraju zna tačan broj za svaku vrednost, a pita se samo za najviše dve. Druga dva rešenja unapred odrede ko uopšte može da bude odgovor, i broje samo njih.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("counts.entry(x).or_default()")} vraća ${code("&mut usize")}, sa nulom ako ključa nije bilo. Vidi ${concept("entry", "entry")} i ${concept("or-default", "or_default")}.</li>
        <li>${code("*count += 1")} i ${code("*count == need")}: ista referenca služi i za povećanje i za proveru, pa se ključ traži samo jednom.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const sorted = {
    id: "dva_mesta", tab: "2. Sortiranje", name: "Sortiranje, pa dva mesta", file: "sorted_spots", title: "Dovoljno je pogledati dva mesta", height: 270,
    time: "O(n log n)", space: "O(1)",
    lead: "U uređenom nizu jednaki brojevi stoje zajedno. Deo koji je duži od trećine ne može da se sakrije između dva dobro izabrana mesta.",
    pro: "Bez heša, a posle uređivanja skoro da nema posla", con: "Uređuje ceo niz, iako su na kraju potrebna samo dva mesta",
    why: [["Prednost", "Ako je niz već uređen, odgovor je nekoliko binarnih pretraga."], ["Mana", "Menja ulaz i ima n log n koraka."]],
    frames({ a }) {
      const n = a.length, k = needOf(a), b = [...a].sort((p, q) => p - q), f = [], out = [];
      const snap = (o) => f.push({ sorted: true, out: [...out], ...o });
      snap({ sorted: false, hl: ["let need = nums.len() / 3 + 1;"], say: `Prag je ${k}. Dok su izmešani, jednaki brojevi mogu da budu bilo gde.` });
      snap({ hl: ["nums.sort_unstable();"], say: `Posle uređivanja jednaki stoje jedan do drugog. Tražena vrednost je sada neprekidan deo od bar ${k} ${plural(k, "mesta", "mesta", "mesta")}.` });
      const spots = [k - 1, 2 * k - 1].filter((p) => p < n);
      snap({ spots, hl: ["for spot in [need - 1, 2 * need - 1] {"], say: spots.length > 1 ? `Gledaju se samo mesta ${k - 1} i ${2 * k - 1}. Levo od prvog, između njih i desno od drugog staje najviše po ${k - 1} ${plural(k - 1, "broj", "broja", "brojeva")}, a traži se deo od bar ${k}. Takav deo zato <b>mora</b> da pokrije jedno od ta dva mesta.` : `Gleda se mesto ${k - 1}. Mesto ${2 * k - 1} ne postoji, jer je niz prekratak.` });
      for (const p of spots) {
        const x = b[p], first = b.indexOf(x), last = first + k - 1, ok = b[last] === x;
        if (out.at(-1) === x) { snap({ spots, at: p, hl: ["if result.last() == Some(&x) {"], say: `Na mestu ${p} je opet ${x}. Isti deo je dovoljno dugačak da pokrije oba mesta, pa se preskače. Bez ove provere bi ${x} bio upisan dvaput.` }); continue; }
        snap({ spots, at: p, first, hl: ["let first = nums.partition_point(|&y| y < x);"], say: `Na mestu ${p} stoji ${x}. Prvi primerak je na mestu ${first}${first === p ? ", dakle baš ovde" : ""}; nađe se binarnom pretragom, jer je niz uređen.` });
        if (ok) out.push(x);
        snap({ spots, at: p, first, last, ok, hl: ["if nums.get(first + need - 1) == Some(&x) {"], say: ok ? `Ako ih ima bar ${k}, i na mestu ${first} + ${k} − 1 = ${last} mora da bude ${x}. <b>Jeste</b>, a niz je uređen, pa je i sve između isto.` : last < n ? `Na mestu ${first} + ${k} − 1 = ${last} bi trebalo da bude opet ${x}, a stoji ${b[last]}. Nema ga ${times(k)}, pa nije odgovor.` : `Mesto ${first} + ${k} − 1 = ${last} je izvan niza. Nema ga ${times(k)}, pa nije odgovor.` });
      }
      snap({ spots, done: true, answer: show(out), hl: [], say: `${out.length ? `Odgovor je <b>${show(out)}</b>.` : "Odgovor je <b>prazan spisak</b>."} Ostale vrednosti nisu ni proveravane, jer nijedna ne pokriva ${spots.length > 1 ? "nijedno od dva mesta" : "to mesto"}.` });
      return f;
    },
    draw(f, { a }) {
      const order = a.map((_, i) => i).sort((p, q) => a[p] - a[q] || p - q), k = needOf(a), n = a.length, pos = (i) => (f.sorted ? order.indexOf(i) : i);
      const inRun = (p) => f.last != null && p >= f.first && p <= f.last && a[order[p]] === a[order[f.at]];
      const out = a.flatMap((v, i) => { const p = pos(i); return [mark.cell("a" + i, X(a, p), 40, S(a) - 4, 36, v, { size: 16, state: f.done ? (f.out.includes(v) ? "found" : "dim") : inRun(p) ? (f.ok ? "found" : "compare") : p === f.at ? "active" : f.at == null && f.spots?.includes(p) ? "active" : "idle" }), label("i" + i, mid(a, i), 32, i, { anchor: "middle", size: 11 })]; });
      if (f.first != null && f.first !== f.at) out.push(mark.pointer("first", mid(a, f.first), 82, "first", { state: "compare" }));
      if (f.at != null) out.push(mark.pointer("spot", mid(a, f.at), 82, "spot", { state: "active" }));
      if (f.spots) {
        out.push(label("zl", W / 2, 148, "delovi između dva mesta su kraći od praga", { anchor: "middle" }));
        for (let z = 0; z < 3; z++) {
          const from = z * k, to = Math.min(from + k - 1, n);
          if (to > from) out.push(mark.cell("z" + z, X(a, from), 158, (to - from) * S(a) - 4, 24, to - from, { size: 13, state: "idle" }));
          if (from + k - 1 < n && z < 2) out.push(mark.cell("m" + z, X(a, from + k - 1), 158, S(a) - 4, 24, "↑", { size: 13, state: "active" }));
        }
      }
      return [...out, label("ord", W / 2, 14, f.sorted ? "niz posle uređivanja" : "niz kako je zadat", { anchor: "middle" }), label("res", W / 2, 228, `odgovor: ${show(f.out)}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>${concept("sortiranje", "Sortiranje")} skupi jednake brojeve. Moglo bi se sada proći ceo niz i izmeriti svaki deo, ali to je suvišno: tražena vrednost zauzima neprekidan deo od bar ${code("need")} mesta, a toliko dugačak deo mora da pređe preko mesta ${code("need − 1")} ili ${code("2 · need − 1")}.</p>`],
      ["Zašto baš ta dva mesta", `
        <p>Ona dele niz na tri komada. Prva dva imaju tačno po ${code("need − 1")} mesta. Treći ima ostatak, n − 2 · need, a to je manje od need, jer je 3 · need veće od n. Ni u jedan komad ne staje deo dužine need.</p>
        <p>Iz istog razloga je i odgovora najviše dva: svaki pokriva svoje mesto, a mesta su dva. To je ista ideja kao u zadatku ${problem("0169", "majority_element", "Majority Element")}, gde je dovoljno jedno mesto, sredina.</p>`],
      ["Provera bez brojanja", `<p>Vrednost na izabranom mestu je samo kandidat. Broj primeraka se ne prebrojava: nađe se prvi, pa se pogleda da li je ista vrednost i ${code("need − 1")} mesta dalje. Pošto je niz uređen, ako su ta dva jednaka, jednako je i sve između.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>, sve zbog sortiranja. Posle njega su ostale najviše dve binarne pretrage i nekoliko čitanja. <b>Memorija, O(1)</b>: ${code("sort_unstable")} uređuje u istom nizu.</p>`],
      ["Zamke", `<ul><li><b>Isti broj na oba mesta.</b> Kad jedna vrednost zauzima veliki deo niza, oba mesta padnu u nju.</li>
        <li><b>Kratak niz.</b> Za n = 1 je prag 1, a drugo mesto bi bilo 1, izvan niza.</li>
        <li><b>Ulaz je promenjen.</b> Ako je prvobitni redosled posle potreban, uređuje se kopija, a to je O(n) memorije.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("get", "nums.get(i)")} vraća ${code("Option")}, pa čitanje iza kraja nije greška nego ${code("None")}. Zato provera ${code("== Some(&x)")} pokriva oba slučaja.</li>
        <li>${concept("let-else", "let else")} prekida petlju kad drugo mesto ne postoji.</li>
        <li>${concept("partition-point", "partition_point")} daje prvi primerak. ${code("binary_search")} bi vratio bilo koji od jednakih.</li></ul>`],
    ],
  };

  // ---------- 3. glasanje ----------
  const vote = {
    id: "glasanje", tab: "3. Dva kandidata", name: "Glasanje sa dva kandidata", file: "two_votes", title: "Izbacuj po tri različita broja", height: 330, best: true, technique: ["Boyer-Moore voting"],
    time: "O(n)", space: "O(1)",
    lead: "Iz niza se izbacuju trojke različitih brojeva. Svaka trojka odnese najviše jedan primerak bilo koje vrednosti, pa ona koja ima više od trećine ne može da nestane. Ostanu najviše dve vrednosti, i one se prebroje.",
    pro: "Samo četiri broja u memoriji: jedan prolaz za glasanje, pa po jedan za svakog kandidata", con: "Kandidati bez drugog prolaza ne znače ništa",
    why: [["Zašto ovo", "Jedino ispunjava oba uslova iz dodatka: O(n) vremena i O(1) memorije."], ["Kada ne", "Kad niz ne može da se pročita dvaput, ili kad treba i broj pojavljivanja ostalih vrednosti."]],
    frames({ a }) {
      const n = a.length, f = [], A = { v: 0, at: [] }, B = { v: 0, at: [] }, triples = [];
      let joins = 0, again = 0, order = 0, backs = 0;
      const snap = (o) => f.push({ A: { v: A.v, at: [...A.at], used: A.used }, B: { v: B.v, at: [...B.at], used: B.used }, triples: [...triples], upto: n, ...o });
      snap({ upto: 0, hl: ["let (mut a, mut b) = ((0, 0), (0, 0));"], say: `Dva mesta za kandidate, ${code("a")} i ${code("b")}, jer odgovora može da bude najviše dva. Oba su prazna, sa nula glasova.` });
      a.forEach((x, i) => {
        const o = { upto: i + 1, now: i };
        if (x === A.v || x === B.v) {
          const [q, name, other] = x === A.v ? [A, "a", B] : [B, "b", A], back = !q.at.length;
          q.at.push(i); const start = !q.used; q.used = true;
          snap({ ...o, hl: [name === "a" ? "if x == a.0 {" : "} else if x == b.0 {"], say: start ? `${x} je jednak početnoj vrednosti u ${code(name)}. To je slučajno, ali ne smeta: mesto je bilo prazno, pa ga ${x} svakako zauzima, sa jednim glasom.`
            : back ? (backs++ === 0 ? `${x} se vraća na mesto ${code(name)}: vrednost je ostala zapisana i kad je glasova bilo nula. Opet ima jedan glas.` : `${x} ponovo zauzima svoje prazno mesto ${code(name)}, sa jednim glasom.`)
              : !other.at.length && name === "b" ? order++ ? `${x} već stoji na ${code("b")}, pa prazno mesto ${code("a")} opet ostaje prazno. Glasova je ${q.at.length}.` : `<b>Redosled provera.</b> Mesto ${code("a")} je prazno, ali ${x} već stoji na ${code("b")}. Da se prvo pita za prazno mesto, isti broj bi zauzeo oba. Zato prvo jednakost: ${code("b")} ima ${votes(q.at.length)}.`
                : `${x} je već kandidat na ${code(name)} i dobija glas. Sada ih ima ${q.at.length}.` });
        } else if (!A.at.length || !B.at.length) {
          const [q, name] = !A.at.length ? [A, "a"] : [B, "b"], was = q.used ? q.v : null;
          q.v = x; q.at = [i]; q.used = true;
          snap({ ...o, hl: [name === "a" ? "a = (x, 1);" : "b = (x, 1);"], say: was != null ? `${x} nije kandidat, a ${code(name)} nema glasova. Stara vrednost ${was} se zameni, i ${x} kreće od jednog glasa.` : joins++ === 0 ? `${x} nije kandidat, a mesto ${code(name)} je prazno. Zauzima ga, sa jednim glasom.` : `${x} zauzima i drugo mesto.` });
        } else {
          const p = A.at.pop(), q = B.at.pop(), left = n - 3 * (triples.length + 1);
          triples.push([p, q, i]);
          snap({ ...o, hl: ["a.1 -= 1;", "b.1 -= 1;"], say: again++ === 0 ? `${x} nije kandidat, a oba mesta su zauzeta. ${A.v}, ${B.v} i ${x} su <b>tri različita broja</b>, i izlaze zajedno. Ostaje ${left} od ${n}. Vrednost koja je imala više od ${third(n)} izgubila je najviše jedan primerak, pa i dalje ima više od trećine ostatka, ${third(left)}.`
            : `${x} je opet treći različit: izlaze ${A.v}, ${B.v} i ${x}. Ostaje ${left}, trećina je ${third(left)}.` });
        }
      });
      const cand = [A, B].filter((q) => q.at.length), need = needOf(a);
      snap({ hl: ["for (x, votes) in [a, b] {"], second: true, say: cand.length ? `Niz je pročitan. ${triples.length ? `Izbačeno je ${triples.length} ${plural(triples.length, "trojka", "trojke", "trojki")}, a ` : "Nijedna trojka nije izbačena, a "}preostali brojevi su ${cand.map((q) => `${q.v} (${votes(q.at.length)})`).join(" i ")}. Ako odgovor postoji, među njima je. Ali glasovi nisu broj pojavljivanja, pa sledi <b>drugi prolaz</b>.` : `Izbačeno je sve, i nijedan kandidat nema glasova. Vrednost sa više od trećine bi preživela, dakle takve nema.` });
      const out = [], tally = [];
      for (const q of cand) {
        const c = a.filter((x) => x === q.v).length, ok = c >= need;
        tally.push(q.v); if (ok) out.push(q.v);
        snap({ second: true, check: q.v, ok, tally: [...tally], out: [...out], hl: ["if votes > 0 && nums.iter().filter(|&&y| y == x).count() > nums.len() / 3 {"], say: ok ? `${q.v} se u celom nizu javlja ${times(c)}, a potrebno je bar ${need}. To je odgovor.` : `${q.v} je preživeo glasanje, ali se javlja samo ${times(c)}${c * 3 === n ? `, <b>tačno trećinu</b>` : ""}. Potrebno je bar ${need}, pa otpada. Bez drugog prolaza bi bio pogrešno vraćen.` });
      }
      snap({ second: true, done: true, tally, out, answer: show(out), hl: [], say: `${out.length ? `Odgovor je <b>${show(out)}</b>.` : "Odgovor je <b>prazan spisak</b>."} Pamćena su samo dva kandidata i dva brojača, ma koliko niz bio dugačak.` });
      return f;
    },
    draw(f, { a }) {
      const gone = new Set(f.triples.flat()), held = (q) => q.at.length > 0, n = a.length, w = Math.min(38, S(a));
      const out = row(a, 34, (i) => (f.done ? (f.out.includes(a[i]) ? "found" : "dim") : f.check != null ? (a[i] === f.check ? (f.ok ? "found" : "compare") : "dim") : i === f.now ? "active" : f.A.at.includes(i) || f.B.at.includes(i) ? "seen" : gone.has(i) ? "dim" : "idle"));
      if (f.now != null) out.push(mark.pointer("x", mid(a, f.now), 76, "x", { state: "active" }));
      for (const [name, q, y] of [["a", f.A, 122], ["b", f.B, 162]]) {
        const c = a.filter((x) => x === q.v).length;
        out.push(mark.text("s" + name, 40, y + 21, !held(q) ? `${name}: prazno${q.used ? ` (bilo ${q.v})` : ""}` : f.tally?.includes(q.v) ? `${name}: ${q.v}, ima ih ${c}` : `${name}: ${q.v}, ${votes(q.at.length)}`, { size: 14, cls: "strong" }));
        q.at.forEach((i, j) => out.push(mark.cell("t" + i, 230 + j * 42, y, 38, 32, a[i], { size: 14, state: f.tally?.includes(q.v) ? (f.out.includes(q.v) ? "found" : "dim") : i === f.now ? "active" : "compare" })));
      }
      out.push(label("tl", 40, 224, f.triples.length ? "izbačene trojke, u svakoj tri različita broja" : "izbačene trojke: još nijedna"));
      f.triples.forEach((t, j) => t.forEach((i, m) => out.push(mark.cell("t" + i, 40 + j * 150 + m * 42, 236, 38, 32, a[i], { size: 14, state: f.now != null && t[2] === f.now ? "active" : "dim" }))));
      const left = n - 3 * f.triples.length;
      out.push(strong("left", 304, f.done ? `odgovor: ${show(f.out)}` : f.second ? `potrebno bar ${needOf(a)} od ${n}` : `ostalo ${left} od ${n}, trećina ostatka je ${third(left)}`));
      return out;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("bojer-murovo-glasanje", "Bojer-Murovo glasanje")} sa dva kandidata umesto jednog. Kod traženja većine se izbacuju <b>parovi</b> različitih brojeva. Ovde se izbacuju <b>trojke</b>: novi broj i po jedan primerak oba kandidata, i to samo kad su sva tri različita.</p>
        <p>Trojka se nigde ne čuva. Novi broj se jednostavno ne upiše, a oba brojača se smanje za jedan.</p>`],
      ["Zašto tražena vrednost preživi", `
        <p>Neka se vrednost v javlja c puta, i c &gt; n/3. Svaka izbačena trojka ima tri različita broja, dakle najviše jedno v. Posle jedne trojke ostaje n − 3 broja, a v ima bar c − 1 primerak. Iz c &gt; n/3 sledi c − 1 &gt; (n − 3)/3, pa v i dalje ima više od trećine ostatka.</p>
        <p>To se ponavlja posle svake trojke, pa na kraju v i dalje ima bar jedan glas, što znači da stoji na jednom od dva mesta. Može se reći i kraće: trojki ima najviše n/3, svaka odnese najviše jedan v, a njih je bilo više od n/3.</p>`],
      ["Zašto je drugi prolaz obavezan", `
        <p>Dokaz ide samo u jednom smeru: ko ima trećinu, preživi. Ko je preživeo, ne mora da ima trećinu. U početnom primeru preživi i broj 1, koji se javlja tačno trećinu puta, a za ${code("[1, 2, 3, 4]")} preživi 4, samo zato što je došao posle jedine trojke.</p>
        <p>Ni broj glasova ne pomaže. Iz njega se zna samo da se vrednost javlja <b>bar</b> toliko puta, a koliko je primeraka izbačeno, nije zapisano.</p>`],
      ["Redosled provera", `
        <p>Uzmi ${code("[1, 2, 2, 3, 2]")}. Posle prva tri broja je a = 1 sa jednim glasom, b = 2 sa dva. Trojka odnese po jedan: a je prazno, b = 2 sa jednim. Sada dolazi 2. Ako se prvo pita „ima li praznog mesta“, broj 2 zauzme i ${code("a")}, pa drugi prolaz isti broj upiše dvaput.</p>
        <p>Zato prvo jednakost sa <b>oba</b> kandidata, pa tek onda prazno mesto.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: jedan prolaz za glasanje i najviše dva za brojanje. <b>Memorija, O(1)</b>: četiri broja.</p>`],
      ["Za proizvoljno k", `<p>Za „više od n/k“ treba k − 1 kandidata, a izbacuje se po k različitih brojeva. Taj opšti oblik se zove Misra-Gris i koristi se kad podataka ima previše da bi se brojalo sve: najčešće adrese u saobraćaju, najtraženiji pojmovi. Kandidati se tada drže u maloj mapi.</p>`],
      ["Detalji u Rustu", `<ul><li><b>Početna vrednost 0.</b> Oba mesta kreću od (0, 0), a nula je dozvoljen broj. Ako se 0 pojavi, pogodi prvi uslov i dobije glas, što je ispravno. Ali za ${code("[0, 0, 0]")} je na kraju i ${code("b")} i dalje (0, 0), i bez provere ${code("votes > 0")} bi nula bila vraćena dvaput.</li>
        <li>Kandidati mogu da budu i ${code("Option")}, što je jasnije, ali svako poređenje tada ima još jedan uslov.</li>
        <li>${code("nums.iter().filter(|&&y| y == x)")}: ${code("filter")} dobija referencu na referencu, pa šablon ${code("&&y")} skida obe.</li></ul>`],
    ],
  };

  LC.start({
    number: 229, title: "Majority Element II", difficulty: "Srednje", url: "https://leetcode.com/problems/majority-element-ii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "grupisanje",
      summary: "Sve vrednosti koje se u nizu javljaju više od n/3 puta; može da ih bude najviše dve.",
      topics: ["Array"],
      techniques: ["Binary search", "Boyer-Moore voting", "Pigeonhole principle", "Counting", "Sorting"],
      structures: ["HashMap", "Vec"],
      rust: ["entry", "get", "let else", "or_default", "partition_point"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 44 }],
      presets: [
        { label: "Jedan ima tačno trećinu", values: { a: "1, 2, 2, 3, 2, 1, 4, 1, 2, 3, 2, 1" } },
        { label: "LeetCode 1", values: { a: "3, 2, 3" } },
        { label: "LeetCode 3", values: { a: "1, 2" } },
        { label: "Dva odgovora", values: { a: "5, 8, 1, 5, 8, 2, 5, 8, 8, 5" } },
        { label: "Svi različiti", values: { a: "4, 9, 2, 7, 1, 6, 3" } },
        { label: "Same nule", values: { a: "0, 0, 0" } },
        { label: "Jedan broj", values: { a: "1" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || +s < -99 || +s > 999)) throw new Error("niz: za prikaz brojevi treba da budu od -99 do 999.");
        return { a: items.map((s) => Number(s) + 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * (rnd() < 0.7 ? 4 : 15));
        return { a: Array.from({ length: n }, () => Math.floor(rnd() * top) - 1) };
      },
      /** Nezavisno od scena: prebroj svaku vrednost iz niza; redosled odgovora nije važan. */
      valid({ a }, ans) {
        const want = [...new Set(a)].filter((x) => 3 * a.filter((y) => y === x).length > a.length).sort((p, q) => p - q);
        return show(JSON.parse(ans).sort((p, q) => p - q)) === show(want);
      },
    },
    scenes: [task, hash, sorted, vote],
    compare: {
      nLabel: "dužina niza",
      layouts: [["two", "dve vrednosti tek preko trećine"], ["one", "jedna vrednost ima 80 %"], ["none", "svi različiti"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su rasuti do milijardu po apsolutnoj vrednosti i izmešani, i svaki poziv dobija drugačiji niz. U vreme ulazi i oslobađanje ulaza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: glasanje sa dva kandidata",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const kinds = { two: "dve vrednosti", one: "jedna sa 80 %", none: "svi različiti" }, names = { hash_count: "mapa", sorted_spots: "sortiranje" };
        const N = 50000, two = at("two", N), one = at("one", N), none = at("none", N);
        const loses = Object.keys(kinds).flatMap((k) => bench[k].flatMap((r) => Object.keys(names).filter((m) => r[m] < r.two_votes * 0.9).map((m) => `${names[m]}, ${kinds[k]}, n = ${num(r.n)}: ${t(r[m])} prema ${t(r.two_votes)}`)));
        return `<p>Jedino ima i O(n) vremena i O(1) memorije, što dodatak zadatka i traži. Za ${num(N)} brojeva mu treba ${t(two.two_votes)} kad su dve vrednosti tek preko trećine, ${t(one.two_votes)} kad jedna preovlađuje, i ${t(none.two_votes)} kad su svi različiti.</p>
        <ul><li><b>Zašto ne mapa:</b> istim redom ${x(two.hash_count, two.two_votes)}, ${x(one.hash_count, one.two_votes)} i ${x(none.hash_count, none.two_votes)} puta sporija, uz O(n) memorije.</li>
        <li><b>Zašto ne sortiranje:</b> ${x(two.sorted_spots, two.two_votes)}, ${x(one.sorted_spots, one.two_votes)} i ${x(none.sorted_spots, none.two_votes)} puta sporije. Prema mapi je ipak ${x(two.hash_count, two.sorted_spots)}, ${x(one.hash_count, one.sorted_spots)} i ${x(none.hash_count, none.sorted_spots)} puta brže, iako na papiru ima gori red veličine.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."} Na kratkim nizovima je sortiranje blizu: za 10 brojeva, od kojih jedan zauzima 80 %, ${t(at("one", 10).sorted_spots)} prema ${t(at("one", 10).two_votes)}.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>gde koristi „više od trećine“</th></tr></thead><tbody>
          <tr><td>mapa</td><td>brojač za svaku vrednost</td><td>tek kao prag</td></tr>
          <tr><td>sortiranje</td><td>ceo niz, uređen</td><td>deo te dužine pokriva jedno od dva mesta</td></tr>
          <tr><td>glasanje</td><td>dve vrednosti i dva brojača</td><td>trojke ne mogu da ga potroše</td></tr></tbody></table>
          <p>Druga dva rešenja rade isto u dva koraka: prvo nađu najviše dva kandidata, pa provere samo njih. Razlikuju se po tome kako dođu do kandidata.</p>`],
        ["Zašto glasanje nije uvek jednako brzo", `
          <p>Broj koraka je isti za svaki niz, a vreme nije. Kad su svi brojevi različiti, skoro svaki korak ide istim redosledom: nije kandidat, zauzmi ili izbaci. Procesor to lako predvidi. Kad su dve vrednosti izmešane sa ostalima, svaki broj može da bude jedno, drugo ili treće, pa pogađanje grananja često promaši.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Česte vrednosti u nizu koji može da se pročita dvaput:</b> glasanje.</li>
          <li><b>Treba i koliko se puta svaka javlja, ili „najčešćih deset“:</b> mapa. Glasanje ne zna brojeve, i ne nalazi najčešću vrednost ako ona nema trećinu.</li>
          <li><b>Niz je već uređen:</b> dva mesta, bez ikakvog prolaza.</li>
          <li><b>Tok koji se ne čuva:</b> glasanje daje kandidate, ali se bez drugog prolaza ne zna da li su pravi. Pomaže drugi izvor istih podataka, ili odgovor „ako neko ima trećinu, to je jedan od ova dva“.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0169", "majority_element", "Majority Element")} je slučaj sa polovinom: jedan kandidat i parovi umesto trojki. ${problem("0164", "maximum_gap", "Maximum Gap")} takođe ${concept("golubiji-princip", "golubijim principom")} unapred isključi veliki deo mogućnosti.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Izbor k-tog elementa umesto sortiranja.</b> Za dva mesta ne treba ceo uređen niz, dovoljno je dvaput ${code("select_nth_unstable")}, u O(n). Ista je ideja kao drugo rešenje, a kandidate i dalje treba prebrojati. Nije mereno.</li>
          <li><b>Bit po bit.</b> Od najvišeg bita se prate početci binarnog zapisa koji imaju više od trećine brojeva; na svakom bitu ih je najviše dva. Memorija je O(1), ali se niz čita 32 puta.</li>
          <li><b>Nasumičan izbor.</b> Nasumičan broj iz niza pogađa traženu vrednost sa verovatnoćom većom od trećine, pa se posle više pokušaja skoro sigurno nađe. „Skoro“ je problem: kad odgovora nema, nijedan broj pokušaja to ne dokazuje.</li>
          <li><b>Prebrojavanje svake vrednosti prolazom kroz ceo niz.</b> O(n²), bez ijedne nove ideje.</li></ul>`],
      ],
    },
  });
})();
