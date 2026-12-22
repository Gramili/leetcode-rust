// Contains Duplicate: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const minus = (v) => String(v).replace("-", "−");

  // ---------- račun ----------
  const MAX_N = 10;
  /** Prvo mesto čija je vrednost već viđena, ili −1. */
  const firstRepeat = (a) => a.findIndex((v, i) => a.indexOf(v) < i);
  const bytes = (v) => [24, 16, 8, 0].map((s) => ((v >> s) & 255).toString(16).toUpperCase().padStart(2, "0"));
  /** Koliko mesta napravi HashSet za zadat kapacitet (hashbrown: popunjeno najviše 7/8). */
  const slots = (n) => (n < 4 ? 4 : n < 8 ? 8 : 16);
  /** Isti račun kao Mix u src/fast_set.rs. */
  const home = (v, size) => { const M = (1n << 64n) - 1n, p = ((BigInt(v) & M) * 0x9E3779B97F4A7C15n) & M; return Number((p ^ (p >> 32n)) & BigInt(size - 1)); };

  // ---------- crtanje ----------
  const CW = 60, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), y, CW - 4, 38, minus(v), { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), y - 8, i, { anchor: "middle", size: 11 })]);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Umesto svih parova, jedno pitanje po broju", height: 400,
    lead: "Javlja li se neka vrednost u nizu bar dva puta? Odgovor je samo da ili ne: ni koja je to vrednost, ni gde, nije važno.",
    frames({ a }) {
      const n = a.length, r = firstRepeat(a), f = [], twins = a.reduce((s, v, j) => s + a.slice(0, j).filter((x) => x === v).length, 0), pairs = (n * (n - 1)) / 2;
      f.push({ cols: 0, say: `Niz ima ${nums(n)}. ${n === 1 ? "Jedan broj nema sa kim da se ponovi." : "Traže se dva mesta sa istom vrednošću."} ${a.some((v) => v && a.includes(-v)) ? "Pazi na znak: 3 i −3 nisu iste vrednosti." : ""}` });
      if (n > 2) f.push({ cols: 2, cur: 1, say: `Svaka kolona su parovi jednog broja sa svima pre njega. ${minus(a[1])} ima samo jednog prethodnika, ${minus(a[0])}, pa je tu jedan par.` });
      if (n > 1) f.push({ cols: n, say: `Svih parova ima ${n} · ${n - 1} / 2 = ${pairs}. ${twins ? `Jednakih je ${twins}, i dovoljan je bilo koji.` : "Nijedan nije jednak."} Za 100.000 brojeva bi parova bilo oko 5 milijardi.` });
      f.push({ cols: 0, ask: true, say: `Sada svaku kolonu zameni jednim pitanjem: <b>„da li je ova vrednost već bila?“</b> Za „da“ nije važno koji par ga daje. Pitanja ima samo ${n}, po jedno za svaki broj. Ostaje da se na svako odgovori bez gledanja unazad.` });
      f.push({ cols: 0, ask: true, done: true, answer: r >= 0, say: r >= 0 ? `Prvo „da“ je na mestu ${r}: ${minus(a[r])} je već bilo na mestu ${a.indexOf(a[r])}. Odgovor je <b>true</b>${r < n - 1 ? `. Još ${nums(n - r - 1)} iza njega ne treba ni čitati` : ". Trebalo je pročitati ceo niz"}.` : `Svuda je „ne“, pa je odgovor <b>false</b>. Za „ne“ nema prečice: dok se i poslednji broj ne pogleda, može baš on da bude ponovljen.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, r = firstRepeat(a), out = row(a, 50, (i) => (f.done && r >= 0 ? (i === r || i === a.indexOf(a[r]) ? "found" : i > r ? "dim" : "idle") : i === f.cur ? "active" : "idle"));
      for (let j = 0; j < f.cols; j++) for (let i = 0; i < j; i++) { const same = a[i] === a[j]; out.push(mark.cell(`p${i}_${j}`, X(j, n), 104 + i * 26, CW - 4, 22, same ? "=" : "≠", { size: 13, state: same ? "found" : j === f.cur ? "active" : "compare" })); }
      if (f.cols) out.push(label("pl", X(0, n), 124, "parovi", { size: 13 }));
      if (f.ask) { out.push(label("ql", W / 2, 122, "već viđen?", { anchor: "middle" })); a.forEach((v, j) => { const yes = a.indexOf(v) < j; out.push(mark.cell("q" + j, X(j, n), 134, CW - 4, 34, yes ? "da" : "ne", { size: 15, state: f.done && r >= 0 && j > r ? "dim" : yes ? "found" : f.done ? "seen" : "active" })); }); }
      return out;
    },
    article: [
      ["Šta se traži", `
        <p>Vrati ${code("true")} ako se neka vrednost pojavljuje bar dva puta, a ${code("false")} ako su sve različite:</p>
        <pre>[1, 2, 3, 1]                    ->  true     (1 se ponavlja)
[1, 2, 3, 4]                    ->  false
[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]  ->  true</pre>
        <p>Ponavljanja može da bude više i vrednost može da se javi i tri puta. Odgovor je i tada samo ${code("true")}.</p>`],
      ["Od para do jednog broja", `
        <p>„Postoje dva jednaka“ zvuči kao pitanje o parovima, a parova je n(n − 1)/2. Ali par ima kasnijeg člana, i u trenutku kad se on čita, raniji je već prošao. Zato je isto pitati, za svaki broj redom, da li je njegova vrednost među već pročitanima.</p>
        <p>Time je zadatak sveden na jednu stvar: <b>čuvati viđene vrednosti tako da provera ne zavisi od toga koliko ih je</b>. Rešenja se razlikuju samo po tome kako to rade, ili kako izbegavaju da moraju.</p>`],
      ["„Da“ i „ne“ ne koštaju isto", `
        <p>Za „da“ je dovoljan jedan par, i kad se nađe, posao je gotov. Za „ne“ mora da se vidi svaki broj. Zbog toga vreme zavisi i od ulaza, a ne samo od dužine: duplikat među prva dva broja i niz bez duplikata su dva sasvim različita merenja. U poređenju su zato odvojeni.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 100.000, pa prazan niz ne dolazi.</li>
        <li>Vrednosti su od −10⁹ do 10⁹. To je dve milijarde mogućih, pa niz oznaka „viđen“ po vrednosti (${concept("direktno-adresiranje", "direktno adresiranje")}) ne dolazi u obzir: i sa jednim bitom po vrednosti bi tražio 250 MB.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Poređenje broja sa samim sobom.</b> Ako unutrašnja petlja krene od nule, a ne preskoči isto mesto, svaki niz „ima duplikat“.</li>
        <li><b>Poređenje samo suseda bez uređivanja.</b> ${code("[1, 2, 1]")} ima duplikat, a nijedna dva susedna nisu jednaka.</li>
        <li><b>Skup napravljen od celog niza.</b> „Veličina skupa je manja od n“ je tačno, ali se time gubi rano stajanje. Vidi scenu 4.</li></ul>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const pairsScene = {
    id: "parovi", tab: "1. Svi parovi", name: "Svi parovi", file: "pairs", title: "Svaki broj traži sebe među prethodnima", height: 240,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj se pročita sve što je pre njega. Ništa se ne pamti, pa se isti brojevi čitaju iznova.",
    pro: "Bez dodatne memorije, i najbrže za desetak brojeva", con: "Za 100.000 različitih brojeva oko 5 milijardi poređenja",
    why: [["Prednost", "Jedan red, ništa se ne zauzima i ulaz ostaje netaknut."], ["Mana", "Deset puta duži niz znači sto puta više posla."]],
    frames({ a }) {
      const n = a.length, r = firstRepeat(a), f = [], hl = ["(1..nums.len()).any(|i| nums[..i].contains(&nums[i]))"];
      const costs = [];
      let total = 0;
      f.push({ i: 0, costs: [], total, hl, say: n === 1 ? "Opseg od 1 do 1 je prazan. Nijedno pitanje se ne postavlja." : `${minus(a[0])} je prvi i nema prethodnika, pa petlja kreće od mesta 1.` });
      for (let i = 1; i < n; i++) {
        const j = a.indexOf(a[i]), hit = j < i, c = hit ? j + 1 : i;
        total += c; costs.push(c);
        f.push({ i, hit: hit ? j : null, costs: [...costs], total, hl, say: hit ? `${minus(a[i])} na mestu ${i}: čita se od početka, i na mestu ${j} je isti broj. ${code("contains")} staje tu, a sa njim i ${code("any")}.`
          : i === 1 ? `${minus(a[1])} se poredi sa ${minus(a[0])}. Nisu isti.` : i === 2 ? `${minus(a[2])} se poredi sa oba prethodna. Svaki sledeći ima po jednog više.` : `${minus(a[i])}: ${i} ${plural(i, "poređenje", "poređenja", "poređenja")}, nema ga. ${i === 3 ? `Mesto ${0} je sada pročitano već treći put.` : ""}` });
        if (hit) break;
      }
      f.push({ i: null, done: true, costs, total, answer: r >= 0, hl, say: r >= 0 ? `Vraća se <b>true</b> posle ${total} ${plural(total, "poređenja", "poređenja", "poređenja")}, a pročitano je ${nums(r + 1)}.` : `Nijedan nije nađen: <b>false</b>, posle ${total} poređenja za ${nums(n)}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, r = firstRepeat(a);
      const st = (i) => (f.done ? (r >= 0 ? (i === r || i === a.indexOf(a[r]) ? "found" : i > r ? "dim" : "seen") : "seen") : f.hit != null && (i === f.hit || i === f.i) ? "found" : i === f.i ? "active" : i < (f.hit ?? f.i) ? "compare" : "idle");
      return [...row(a, 50, st), ...(f.costs.length ? [label("cl", W / 2, 124, "koliko je poređenja tražio koji broj", { anchor: "middle" })] : []),
        ...f.costs.map((c, k) => mark.cell("c" + k, X(k + 1, n), 136, CW - 4, 30, c, { size: 14, round: true, state: k + 1 === f.i ? "active" : "idle" })),
        mark.text("total", W / 2, 208, `ukupno poređenja: ${f.total}`, { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>Najdoslovnije čitanje zadatka: za svaki broj proveri da li se isti već pojavio. ${code("contains")} ide kroz ${concept("isecak", "isečak")} od početka i staje kad nađe.</p>`],
      ["Zašto samo levo", `<p>Par mesta (2, 7) bi se, kad bi svaki broj gledao ceo niz, proverio dva puta. Ako se gleda samo levo, svaki par ima tačno jednog člana koji ga proverava, kasnijeg. Uz to mesto ${code("i")} nije u isečku ${code("nums[..i]")}, pa broj nikad ne nađe samog sebe.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: 1 + 2 + … + (n − 1) poređenja kad su svi različiti. Za 1.000 brojeva je to 499.500, za 100.000 skoro 5 milijardi. <b>Memorija, O(1).</b></p>
        <p>Kad postoji duplikat, posla je koliko do njega: kvadrat mesta na kom je ponovljen, a ne kvadrat dužine niza.</p>`],
      ["Kada je dobro", `<p>Za desetak brojeva. ${code("i32")} vrednosti leže jedna do druge, poređenje je najjeftinija operacija koja postoji, i pre prve tabele ili uređivanja ovo je već gotovo. U tabeli merenja se vidi dokle to važi.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("any-i-all", "any")} nad opsegom staje na prvom ${code("true")}, pa ne treba ${code("return")} iz dve petlje.</li>
        <li>Za prazan opseg ${code("any")} vraća ${code("false")}, pa niz od jednog broja ne traži poseban slučaj.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje ----------
  const order = (a, cmp) => a.map((_, i) => i).sort((p, q) => cmp(a[p], a[q]) || p - q);
  const sorted = {
    id: "sortiranje", tab: "2. Sortiranje", name: "Sortiranje", file: "sort", title: "Jednaki dođu jedan do drugog", height: 250,
    time: "O(n log n)", space: "O(1)",
    lead: "Uredi niz po veličini. Posle toga dva jednaka broja ne mogu da budu daleko, pa je dovoljno uporediti svakog sa prvim susedom.",
    pro: "Bez dodatne memorije i bez heša, stabilno vreme za svaki raspored vrednosti", con: "Uređuje ceo niz i kad su prva dva broja ista",
    why: [["Prednost", "Dva reda iz standardne biblioteke, a na nizu bez duplikata brže od skupa sa podrazumevanim hešom."], ["Mana", "Posao je isti bez obzira na to gde je duplikat, i menja redosled niza."]],
    frames({ a }) {
      const n = a.length, o = order(a, (x, y) => x - y), f = [], id = a.map((_, i) => i), r = firstRepeat(a);
      f.push({ o: id, fresh: true, hl: ["pub fn contains_duplicate(mut nums: Vec<i32>) -> bool {"], say: `Gore je niz kakav je stigao, a dole isti niz koji će se uređivati. Ispod svakog broja piše sa kog je mesta.` });
      f.push({ o, hl: ["nums.sort_unstable();"], say: `Niz se uredi po veličini. ${a.some((v) => v < 0) ? "Negativni su levo. " : ""}${r >= 0 ? `Duplikat je u ulazu zatvoren već na mestu ${r}, ali ovde to ništa ne skraćuje: uređuje se ceo niz.` : "Bilo duplikata ili ne, uređuju se svi."}` });
      let hit = null;
      for (let p = 0; p + 1 < n; p++) {
        const x = a[o[p]], y = a[o[p + 1]]; hit = x === y ? p : null;
        f.push({ o, p, hit, hl: ["nums.windows(2).any(|pair| pair[0] == pair[1])"], say: hit != null ? `${minus(x)} i ${minus(y)} su jednaki. Bili su na mestima ${o[p]} i ${o[p + 1]}, a uređivanje ih je spojilo. ${a[r] !== x ? `Ovo nije par koji bi se prvi našao čitanjem ulaza; tamo bi to bio broj ${minus(a[r])}. Za odgovor je svejedno.` : ""}`
          : p === 0 ? `${minus(x)} i ${minus(y)} nisu jednaki. Da negde postoji još jedno ${minus(x)}, stajalo bi baš tu, pa je ${minus(x)} završen.` : `${minus(x)} i ${minus(y)}: različiti.` });
        if (hit != null) break;
      }
      f.push({ o, p: hit, hit, done: true, answer: r >= 0, hl: ["nums.windows(2).any(|pair| pair[0] == pair[1])"], say: hit != null ? `Vraća se <b>true</b>.` : n === 1 ? `Jedan broj nema suseda, pa je odgovor <b>false</b>.` : `Nijedan sused nije jednak, pa nije ni nijedan drugi par: <b>false</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, pos = f.o.map((x, p) => [x, p]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
      return [...row(a, 50, () => (f.fresh ? "idle" : "dim")), label("sl", W / 2, 132, f.fresh ? "niz koji se uređuje" : "uređen niz", { anchor: "middle" }),
        ...a.map((v, i) => { const p = pos[i]; return mark.cell("s" + i, X(p, n), 146, CW - 4, 40, minus(v), { size: 17, sub: i, state: f.hit != null && (p === f.p || p === f.p + 1) ? "found" : f.done ? "seen" : f.p != null && (p === f.p || p === f.p + 1) ? "active" : f.p != null && p < f.p ? "seen" : "idle" }); }),
        label("res", W / 2, 234, f.done ? `odgovor: ${f.hit != null ? "true" : "false"}` : "ispod: mesto u ulazu", { anchor: "middle", size: 13 })];
    },
    article: [
      ["Ideja", `<p>U neuređenom nizu jednaki mogu da budu bilo gde, pa svako mora da se poredi sa svakim. U uređenom mogu da budu samo na jednom mestu: jedan do drugog. Parova koje treba proveriti ostaje n − 1.</p>`],
      ["Zašto su susedi dovoljni", `<p>Neka u uređenom nizu na mestima p &lt; q stoji ista vrednost v. Sve između njih je bar v, jer dolazi posle p, i najviše v, jer dolazi pre q. Dakle i ono je v, pa je i sused od p jednak v. Ako nijedan sused nije jednak, jednakih nema uopšte.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za 100.000 brojeva oko 1,7 miliona poređenja, i jedan prolaz kroz susede. <b>Memorija, O(1)</b> u smislu da se ne pravi drugi niz; ${code("sort_unstable")} troši samo malo steka.</p>`],
      ["Gde gubi", `<p>Uređivanje ne zna za pitanje. Kad su prva dva broja ista, ostala rešenja sa ranim stajanjem su gotova odmah, a ovo i dalje uređuje svih 100.000. U merenju „prva dva su ista“ je zato daleko iza.</p>`],
      ["Kada je baš ovo dobar izbor", `<p>Kad je niz već uređen, ili ga posle ionako treba urediti: tada je provera duplikata besplatan prolaz. I kad je memorija tesna, jer tabela traži bar još jednom toliko mesta koliko i sam niz.</p>`],
      ["Detalji u Rustu", `<ul><li>Ulaz stiže kao ${code("Vec")} po vrednosti, pa sme da se menja: dovoljno je ${code("mut nums")} u potpisu. Kad bi stigao kao ${code("&[i32]")}, trebala bi kopija, dakle O(n) memorije.</li>
        <li>${concept("windows", "windows(2)")} daje sve susedne parove; za niz od jednog broja ne da nijedan.</li>
        <li>${code("dedup")} pa poređenje dužine bi radilo isto, ali bi premeštao elemente i ne bi stao na prvom paru.</li></ul>`],
    ],
  };

  // ---------- 3. po bajtovima ----------
  const radix = {
    id: "bajtovi", tab: "3. Po bajtovima", name: "Sortiranje po bajtovima", file: "radix_sort", title: "Isti broj ima iste bajtove", height: 310,
    time: "O(n)", space: "O(n)",
    lead: "Brojevi se četiri puta razvrstaju po jednom bajtu, od najnižeg. Niko se ni sa kim ne poredi, a jednaki na kraju ipak stoje zajedno.",
    pro: "Linearno za svaki ulaz, bez heša i bez sreće; najbrže za dugačak niz bez duplikata", con: "Uvek četiri cela prolaza, i kad je duplikat na početku; traži još jedan niz",
    why: [["Prednost", "Jedino ovde je O(n) sigurno, a ne očekivano."], ["Mana", "Za kratak niz je samo sabiranje 4 · 256 brojača duže od celog posla."]],
    frames({ a }) {
      const n = a.length, f = [], r = firstRepeat(a), B = a.map(bytes);
      let o = a.map((_, i) => i);
      const PASS = ["najnižem", "drugom", "trećem", "najvišem"];
      f.push({ o, hl: ["let mut spare = vec![0; nums.len()];"], say: `Ispod svakog broja su njegova četiri bajta, heksadecimalno, od najvišeg do najnižeg. ${a.some((v) => v < 0) ? "Mali negativni brojevi imaju FF u gornjim bajtovima." : "Mali brojevi imaju nule u gornjim bajtovima."} Jednaki brojevi imaju sva četiri ista.` });
      for (let b = 0; b < 4; b++) {
        const key = (i) => B[i][3 - b], kinds = [...new Set(o.map(key))].sort(), start = {}, count = {};
        let at = 0; for (const k of kinds) { start[k] = at; count[k] = o.filter((i) => key(i) === k).length; at += count[k]; }
        const table = kinds.map((k) => [k, count[k], start[k]]);
        if (b === 0) f.push({ o, b, table, hl: ["start[byte(x) + 1] += 1;", "start[b + 1] += start[b];"], say: `Prvi prolaz gleda najniži bajt. Prvo se prebroji koliko brojeva ima koji, pa se iz toga zna gde počinju: ${kinds.length > 1 ? `${kinds[0]} od mesta 0, a ${kinds[1]} od mesta ${start[kinds[1]]}, jer je pre njega ${count[kinds[0]]}` : `svi imaju ${kinds[0]} i počinju od mesta 0`}.` });
        // Različit broj koji trenutno stoji između dva jednaka: [jednaki, između, najniži bajt].
        const split = () => { for (let p = 0; p < n; p++) for (let q = p + 2; q < n; q++) if (a[o[p]] === a[o[q]]) { const m = o.slice(p, q).find((i) => a[i] !== a[o[p]]); if (m != null) return [a[o[p]], a[m], B[m][3]]; } return null; };
        const cut = b ? split() : null, was = o.join(); o = kinds.flatMap((k) => o.filter((i) => key(i) === k));
        f.push({ o, b, moved: true, table, hl: ["spare[*place] = x;", "std::mem::swap(&mut nums, &mut spare);"], say: b === 0 ? `Svaki broj ide pravo na svoje mesto. ${split() ? `Ali ${minus(split()[1])} stoji između dva broja ${minus(split()[0])}, jer im je najniži bajt isti, ${split()[2]}. Zato se pre kraja ništa ne zaključuje.` : r >= 0 ? "Pre kraja se ništa ne zaključuje: isti najniži bajt imaju i brojevi koji se razlikuju u višim, i mogu da stoje između dva jednaka." : "Raspored je samo po ovom bajtu."}`
          : `Prolaz po ${PASS[b]} bajtu. ${kinds.length === 1 ? `Kod svih je ${kinds[0]}, pa raspored ostaje isti.` : was === o.join() ? "Brojevi su već raspoređeni i po njemu, pa se ništa ne pomera." : `Ko ima ${kinds[0]} ide napred, a među njima ostaje red iz prethodnog prolaza.${cut && !split() ? ` Time se ${minus(cut[1])} odvojio, i dva broja ${minus(cut[0])} su zajedno.` : ""}`} ${b === 2 ? "Kod ovako malih brojeva su poslednja dva prolaza suvišna, ali kod ne zna koliki su." : ""}` });
      }
      let hit = null; for (let p = 0; p + 1 < n && hit == null; p++) if (a[o[p]] === a[o[p + 1]]) hit = p;
      f.push({ o, hit, done: true, answer: r >= 0, hl: ["nums.windows(2).any(|pair| pair[0] == pair[1])"], say: `${a.some((v) => v < 0) && a.some((v) => v >= 0) ? "Negativni su na desnom kraju, pa ovo nije poredak po veličini. Za jednakost je dovoljno da su isti zajedno. " : ""}${hit != null ? `Susedi ${minus(a[o[hit]])} i ${minus(a[o[hit]])} su isti: <b>true</b>.` : "Nijedna dva suseda nisu ista: <b>false</b>."}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, out = [];
      f.o.forEach((i, p) => {
        const on = f.hit != null && (p === f.hit || p === f.hit + 1) ? "found" : f.done ? "seen" : "idle";
        out.push(mark.cell("r" + i, X(p, n), 40, CW - 4, 36, minus(a[i]), { size: 17, state: on }));
        bytes(a[i]).forEach((h, k) => out.push(mark.cell(`b${i}_${k}`, X(p, n) + 8, 88 + k * 28, CW - 20, 24, h, { size: 14, state: f.b === 3 - k ? (f.moved ? "compare" : "active") : f.done ? on : "idle" })));
      });
      ["najviši", "", "", "najniži"].forEach((t, k) => t && out.push(label("bl" + k, 8, 105 + k * 28, t, { size: 13 })));
      if (f.table) { const m = f.table.length; out.push(label("tl", W / 2, 222, "bajt, koliko ih je, i od kog mesta počinju", { anchor: "middle", size: 13 })); f.table.forEach(([k, c, s], j) => out.push(mark.cell("t" + j, X(j, m), 232, CW - 4, 24, k, { size: 14, state: "compare" }), mark.text("tc" + j, mid(j, m), 274, `×${c}`, { anchor: "middle", size: 13 }), mark.text("ts" + j, mid(j, m), 294, `od ${s}`, { anchor: "middle", size: 13 }))); }
      return out;
    },
    article: [
      ["Ideja", `<p>${concept("radiks-sortiranje", "Radiks sortiranje")} uređuje cele brojeve po ciframa. Cifra je ovde bajt, dakle jedna od 256 vrednosti, i ${code("i32")} ih ima četiri. Svaki prolaz prebroji koliko brojeva ima koji bajt, iz toga izračuna gde koja grupa počinje, i prepiše brojeve na ta mesta.</p>`],
      ["Zašto jednaki završe zajedno", `<p>Posle prolaza po nekom bajtu brojevi su grupisani po njemu, a unutar grupe zadržavaju red iz prethodnih prolaza. Posle sva četiri su zato poređani po četvorci bajtova. Isti broj ima istu četvorku, pa između dva jednaka ne može da stoji neko treći.</p>`],
      ["Zašto se ne vodi računa o znaku", `<p>Negativan broj ima najviši bit 1, pa kao niz bajtova izgleda veći od svakog pozitivnog. Za pravi poredak bi trebalo okrenuti taj bit, kao u zadatku ${problem("0128", "longest_consecutive", "Longest Consecutive Sequence")}. Ovde poredak nikom ne treba. Dovoljno je bilo koje uređenje u kom su isti zajedno.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: četiri puta po dva prolaza kroz niz i 256 sabiranja, za svaki ulaz jednako. Nema nesrećnog rasporeda vrednosti. <b>Memorija, O(n)</b>: drugi niz iste dužine, za 100.000 brojeva 400 KB.</p>`],
      ["Zamke", `<ul><li><b>Prepisivanje mora da ide istim redom.</b> Ako bi se unutar grupe red izmešao, prolaz bi pokvario prethodni, i jednaki ne bi morali da budu zajedno.</li>
        <li><b>Ne sme da se stane ranije.</b> Dva suseda sa istim najnižim bajtom nisu isti broj. Tek posle svih prolaza sused nešto znači.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("x >> shift & 0xFF")}: kod ${code("i32")} pomeranje udesno dopunjava bitom znaka, ali maska sve osim osam bitova ionako odbaci.</li>
        <li>${code("start")} ima 257 mesta da bi ${code("byte(x) + 1")} uvek postojao. Pomeranje za jedno mesto štedi poseban korak „pomeri sve udesno“.</li>
        <li>${concept("mem-swap", "std::mem::swap")} zameni dva niza bez prepisivanja: menjaju se samo pokazivač, dužina i kapacitet.</li></ul>`],
    ],
  };

  // ---------- 4. skup ----------
  const set = {
    id: "skup", tab: "4. Heš skup", name: "Heš skup", file: "hash_set", title: "Stani na prvom koji je već unutra", height: 250,
    time: "O(n)", space: "O(n)",
    lead: "Svaki broj se upiše u skup. Upis sam kaže da li je vrednost nova, pa je prvo „nije nova“ ujedno i kraj.",
    pro: "Najkraći zapis, staje čim naiđe na ponavljanje, i bezbedan je za podatke spolja", con: "Podrazumevani heš je skup: bez duplikata je sporiji i od sortiranja",
    why: [["Prednost", "Pročita se samo onoliko brojeva koliko treba."], ["Mana", "Heš jednog broja od četiri bajta traje duže od svega ostalog u petlji."]],
    frames({ a }) {
      const n = a.length, f = [], seen = [], r = firstRepeat(a);
      f.push({ i: -1, seen: [], hl: ["let mut seen = HashSet::new();"], say: "Skup je prazan. Unutra nema redosleda; ovde je nacrtan redom upisa samo da bi se lakše pratio." });
      for (let i = 0; i < n; i++) {
        if (a.indexOf(a[i]) < i) { f.push({ i, hit: a.indexOf(a[i]), seen: [...seen], hl: ["nums.into_iter().any(|x| !seen.insert(x))"], say: `${minus(a[i])} je već u skupu, pa ${code("insert")} vraća ${code("false")} i skup ostaje isti. To je traženi odgovor, i ${code("any")} odmah staje.` }); break; }
        seen.push(i);
        f.push({ i, seen: [...seen], hl: ["nums.into_iter().any(|x| !seen.insert(x))"], say: i === 0 ? `${minus(a[0])} ulazi. ${code("insert")} vraća ${code("true")}, što znači „nije ga bilo“. Uzvičnik to okreće u „nije ponavljanje“, pa se ide dalje.` : i === 1 ? `${minus(a[1])} nije u skupu, pa ulazi. Provera i upis su isti poziv, i skup se traži samo jednom.` : a.slice(0, i).includes(-a[i]) && a[i] ? `${minus(a[i])} ulazi. ${minus(-a[i])} je već tu, ali to je druga vrednost.` : `${minus(a[i])} je nov, ulazi.` });
      }
      f.push({ i: r, hit: r >= 0 ? a.indexOf(a[r]) : null, seen, done: true, answer: r >= 0, hl: ["nums.into_iter().any(|x| !seen.insert(x))"], say: r >= 0 ? `Odgovor je <b>true</b>. ${r < n - 1 ? `Nepročitanih je ostalo ${n - 1 - r}. Rešenje koje ceo niz ubaci u skup, pa uporedi veličine, pročitalo bi i njih.` : "Ponovljen je bio baš poslednji, pa ovde rano stajanje nije ništa uštedelo."}` : `Svi su ušli: <b>false</b>. U skupu je sada ceo niz, i to je cena za siguran odgovor „ne“.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      return [...row(a, 50, (i) => (f.hit != null && i === f.i ? "found" : f.done && f.hit != null && i > f.i ? "dim" : !f.done && i === f.i ? "active" : i < f.i || f.done ? "seen" : "idle")),
        label("sl", W / 2, 134, f.seen.length ? "viđene vrednosti" : "viđene vrednosti: još nijedna", { anchor: "middle" }),
        ...f.seen.map((i, k) => mark.cell("s" + i, X(k, n), 146, CW - 4, 38, minus(a[i]), { size: 17, round: true, state: i === f.hit ? "found" : !f.done && i === f.i ? "active" : "idle" })),
        mark.text("cnt", W / 2, 224, f.done ? `pročitano ${f.hit != null ? f.i + 1 : n} od ${n}` : `u skupu: ${f.seen.length}`, { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>${concept("hashset", "HashSet")} na pitanje „da li je ovo već viđeno“ odgovara u proseku u O(1), ma koliko vrednosti bilo unutra. To je tačno pitanje iz tabele u sceni Zadatak. ${code("insert")} uz to vraća da li je vrednost nova, pa je ceo algoritam jedan red.</p>`],
      ["Zašto je tačno", `<p>Pre broja na mestu i u skupu su tačno vrednosti sa mesta 0 do i − 1. Neuspeo upis zato znači da je ista vrednost bila ranije. Obrnuto, ako ponavljanje postoji, njegov drugi član će naići na punu vrednost i petlja neće moći da ga preskoči.</p>`],
      ["Rano stajanje", `<p>Često se sreće i oblik koji ne staje:</p>
        <pre>let n = nums.len();
nums.into_iter().collect::&lt;HashSet&lt;_&gt;&gt;().len() &lt; n</pre>
        <p>Tačan je, ali uvek upiše svih n vrednosti. Ako su prva dva broja ista, oblik sa ${code("any")} je gotov posle dva upisa. Na nizu bez duplikata su isti, pa merenje samo sa takvim nizom ovu razliku ne bi pokazalo.</p>`],
      ["Zašto je spor", `<p>Podrazumevani heš u Rustu je SipHash sa slučajnim ključem. On štiti od toga da neko spolja pošalje vrednosti koje sve padaju na isto mesto i tako uspori program. Za broj od četiri bajta je ta zaštita skuplja od samog upisa.</p>
        <p>Drugi deo cene je rast. ${code("HashSet::new()")} ne zauzima ništa, pa se tabela usput širi, i pri svakom širenju se sve vrednosti heširaju i upisuju ponovo.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku: po broju jedan heš i jedan upis. <b>Memorija, O(n)</b> kad su svi različiti, a kad nema, onoliko koliko je viđeno do ponavljanja.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("seen")} menja zatvorena funkcija koja je predata ${concept("any-i-all", "any")}, pa mora da bude ${code("mut")}.</li>
        <li>${code("into_iter()")} predaje brojeve po vrednosti, i skup je ${code("HashSet<i32>")}. Sa ${code("iter()")} bi bio skup pokazivača, ${code("HashSet<&i32>")}: radi, ali su unosi dvaput veći.</li></ul>`],
    ],
  };

  // ---------- 5. skup sa svojim hešom ----------
  const fast = {
    id: "mnozenje", tab: "5. Skup sa množenjem", name: "Skup sa množenjem", file: "fast_set", title: "Mesto u tabeli iz jednog množenja", height: 290, best: true, technique: ["Hash table"],
    time: "O(n)", space: "O(n)",
    lead: "Isti skup i isto rano stajanje, ali se vidi šta je unutra: tabela sa mestima, i račun koji broju dodeljuje mesto. Upravo taj račun je ovde zamenjen jeftinijim.",
    pro: "Brzo i kad duplikata nema i kad je na samom početku", con: "Heš bez zaštite: ko zna množilac, može da smisli brojeve koji se sudaraju",
    why: [["Zašto ovo", "Jedino je dobro u oba krajnja slučaja: nema duplikata, i duplikat je odmah."], ["Kada ne", "Kad brojeve šalje neko spolja. Tada ostaje podrazumevani heš ili sortiranje."]],
    frames({ a }) {
      const n = a.length, size = slots(n), f = [], table = {}, r = firstRepeat(a);
      let bumps = 0, shown = false;
      f.push({ i: -1, table: {}, hl: ["HashSet::with_capacity_and_hasher(nums.len(), Default::default());"], say: `Za ${nums(n)} se odmah napravi tabela sa ${size} mesta: stepen dvojke, i tako da bar osmina ostane prazna. Pošto više od ${n} vrednosti ne može da uđe, neće se širiti.` });
      for (let i = 0; i < n; i++) {
        const h = home(a[i], size), hit = a.indexOf(a[i]) < i;
        let at = h; const path = [];
        while (table[at] != null && a[table[at]] !== a[i]) { path.push(at); at = (at + 1) % size; }
        if (hit) { f.push({ i, h, at, path, hit: table[at], table: { ...table }, hl: ["nums.into_iter().any(|x| !seen.insert(x))"], say: `${minus(a[i])} daje mesto ${h}, isto kao prvi put, jer isti broj uvek daje isti heš. ${path.length ? `Na njemu je druga vrednost, ali nekoliko mesta dalje, na ${at}, ` : "Tamo "}već stoji ${minus(a[i])}. Nije pretražena cela tabela, samo to mesto.` }); break; }
        table[at] = i;
        f.push({ i, h, at, path, table: { ...table }, hl: i === 0 ? ["let product = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15);", "self.0 = product ^ (product >> 32);"] : ["nums.into_iter().any(|x| !seen.insert(x))"],
          say: i === 0 ? `${minus(a[0])} se pomnoži velikim neparnim brojem, gornja polovina proizvoda se spusti preko donje, i poslednja ${Math.log2(size)} bita su mesto: ${h}. Prazno je, pa broj ulazi.`
            : path.length ? `${minus(a[i])} daje mesto ${h}, a tamo je ${minus(a[table[path[0]]])}. ${bumps++ ? "Opet sudar" : "To je <b>sudar</b>: dva različita broja, isto mesto. Zato se u tabeli čuva i sam broj, pa se vidi da nije ponavljanje"}. Uzima se prvo slobodno dalje, ${at}.`
              : shown ? `${minus(a[i])} ide na mesto ${h}. Prazno je.` : ((shown = true), `${minus(a[i])} daje ${h}. Prazno mesto je dokaz da te vrednosti nema: da je bila, stajala bi od ${h} pa nadalje, pre prve praznine.`) });
      }
      f.push({ i: r, h: r >= 0 ? home(a[r], size) : null, at: null, path: [], hit: r >= 0 ? a.indexOf(a[r]) : null, table, done: true, answer: r >= 0, hl: ["nums.into_iter().any(|x| !seen.insert(x))"], say: r >= 0 ? `<b>true</b>, posle ${r + 1} množenja za ${nums(r + 1)}. ${bumps ? `Broj sudara: ${bumps}. Sudar košta korak u stranu, a ne pogrešan odgovor.` : "Sudara nije bilo."}` : `Svi su našli prazno mesto: <b>false</b>. Množenja je bilo ${n}, po jedno za svaki broj. ${bumps ? `Broj sudara: ${bumps}.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, size = slots(n), SW = 42, sx = (k) => (W - size * SW) / 2 + k * SW;
      const out = [...row(a, 50, (i) => (f.hit != null && i === f.i ? "found" : f.done && f.hit != null && i > f.i ? "dim" : !f.done && i === f.i ? "active" : i < f.i || f.done ? "seen" : "idle")), label("tl", W / 2, 168, "tabela", { anchor: "middle" })];
      for (let k = 0; k < size; k++) { const v = f.table[k]; out.push(mark.cell("t" + k, sx(k), 180, SW - 4, 38, v == null ? "" : minus(a[v]), { size: 15, sub: k, state: f.hit != null && v === f.hit ? "found" : k === f.at ? "active" : f.path?.includes(k) ? "compare" : v == null ? "ghost" : "idle" })); }
      if (f.done) out.push(mark.text("calc", W / 2, 270, f.hit != null ? "true" : "false", { anchor: "middle", size: 15, cls: "strong" }));
      else if (f.h != null) out.push(mark.link("hop", mid(f.i, n), 92, sx(f.h) + (SW - 4) / 2, 176, { arrow: true, state: f.hit != null ? "found" : "active" }), mark.text("calc", W / 2, 270, `${minus(a[f.i])} → mesto ${f.h}${f.path.length ? ", zauzeto drugim brojem" : ""}`, { anchor: "middle", size: 15, cls: "strong" }));
      return out.map((m) => (m.key === "tl" ? { ...m, x: 20, anchor: "start", onWire: true } : m));
    },
    article: [
      ["Ideja", `<p>Algoritam je isti kao u sceni 4, a promenjene su dve stvari oko njega. Heš se računa jednim množenjem umesto SipHash-om, i tabela se od početka napravi za n vrednosti. Nijedna ne menja odgovor, samo cenu.</p>`],
      ["Kako množenje bira mesto", `<p>Tabela sa 16 mesta gleda poslednja četiri bita heša. Da se uzmu pravo iz broja, 16, 32, 48 i 64 bi svi pali na mesto 0. Množenje velikim neparnim brojem razbaca razliku, ali samo naviše: donji bitovi proizvoda zavise samo od donjih bitova broja. Zato se gornja polovina XOR-om spusti preko donje. Više o tome je na stranici ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}.</p>`],
      ["Sudar nije greška", `<p>Heš samo kaže odakle da se krene. U tabeli stoji sam broj i ${code("insert")} ga uporedi, pa dva broja sa istim hešom ostaju dva broja. Loš heš može da uspori skup, ali ne može da ga natera na pogrešan odgovor.</p>
        <p>Prava tabela ne ide mesto po mesto kao na slici, nego pregleda po 16 odjednom, gledajući po jedan bajt oznake za svako. Rezultat je isti: prvo slobodno od početnog.</p>`],
      ["Šta se dobija, a šta gubi sa with_capacity", `<p>Bez duplikata se ušteda vidi odmah: nema nijednog širenja, a svako bi sve vrednosti upisalo ponovo. Kad su prva dva broja ista, ${concept("with-capacity", "with_capacity")} je čist gubitak: tabela za 100.000 brojeva se zauzme i pripremi, a u nju uđe jedan. Zato je u rasporedu „prva dva su ista“ ovo sporije od scene 4, iako čita isto dva broja. I dalje je mnogo brže od oba sortiranja.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku. Za namerno izabrane brojeve koji svi daju isto mesto bilo bi O(n²), kao i kod svakog heša čiji je račun poznat. <b>Memorija, O(n)</b>: za 100.000 brojeva tabela ima 131.072 mesta, po pet bajtova, oko 640 KB.</p>`],
      ["Zamke", `<ul><li><b>Podaci spolja.</b> Ako brojevi stižu iz zahteva korisnika, ovakav heš je otvorena vrata. Tada sortiranje ima sigurno vreme, a podrazumevani skup zaštitu.</li>
        <li><b>${code("write")} mora da postoji.</b> Osobina ${code("Hasher")} ga traži, ali se za ${code("i32")} zove ${code("write_i32")}. ${code("unreachable!")} odmah javi ako se tip ključa promeni, umesto da svi ključevi tiho dobiju isti heš.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Struktura i njen ${code("impl")} su unutar funkcije, pa se vide samo tu, i rešenje ostaje jedna celina.</li>
        <li>${code("x as u64")} kod negativnog broja raširi znak, pa −3 i 3 ostaju daleko. Dva različita ${code("i32")} uvek daju dva različita ${code("u64")}.</li>
        <li>${code("wrapping_mul")} kaže da je prelivanje namerno. Obično ${code("*")} bi u režimu sa proverama puklo na prvom većem broju.</li></ul>`],
    ],
  };

  LC.start({
    number: 217, title: "Contains Duplicate", difficulty: "Lako", url: "https://leetcode.com/problems/contains-duplicate/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "bez-duplikata",
      summary: "Da li se neka vrednost u nizu javlja bar dva puta.",
      topics: ["Hash table", "Array", "Sorting"],
      techniques: ["Brute force", "Hash table", "Radix sort", "Sorting"],
      structures: ["HashSet", "Vec"],
      rust: ["any and all", "Hasher and BuildHasherDefault", "Slice", "mem::swap", "windows", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Dva duplikata, a 268 liči na 12", values: { a: "7, 12, -3, 268, 3, 12, -8, -3, 1, 4" } },
        { label: "LeetCode primer", values: { a: "1, 2, 3, 1" } },
        { label: "Svi različiti", values: { a: "8, 3, 15, 6, 1, 11, 20, 2" } },
        { label: "Duplikat odmah na početku", values: { a: "5, 5, 14, 2, 9, 30, 7, 1" } },
        { label: "Duplikat tek na kraju", values: { a: "4, 19, 8, 2, 33, 6, 11, 4" } },
        { label: "Jedan broj", values: { a: "7" } },
      ],
      parse(q) {
        const items = q.a.split(",").map((s) => s.trim().replace("−", "-")).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 999)) throw new Error("niz: za prikaz brojevi treba da budu od -999 do 999.");
        return { a: items.map((s) => Number(s) + 0 || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), span = 3 + Math.floor(rnd() ** 2 * 997);
        return { a: Array.from({ length: n }, () => Math.floor(rnd() * (2 * span + 1)) - span) };
      },
      /** Nezavisno od scena: svaki par mesta. */
      valid: ({ a }, ans) => ans === a.some((x, i) => a.some((y, j) => i !== j && x === y)),
    },
    scenes: [task, pairsScene, sorted, radix, set, fast],
    compare: {
      nLabel: "dužina niza",
      layouts: [["none", "svi različiti"], ["end", "poslednja dva ista"], ["start", "prva dva ista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vrednosti su nasumične iz celog dozvoljenog opsega, a ulaza ima više, da procesor ne nauči jedan napamet. Pravljenje ulaza nije u vremenu. Svi parovi za 100.000 brojeva nisu mereni kad mora da se pročita ceo niz.",
      verdictTitle: "Izabrano: skup sa množenjem",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, a = at("none", N), m = at("none", 10000), s = at("start", N), me = "fast_set";
        const names = { pairs: "svi parovi", sort: "sortiranje", radix_sort: "po bajtovima", hash_set: "heš skup" }, kinds = { none: "svi različiti", end: "poslednja dva ista", start: "prva dva ista" };
        // Po rešenju i rasporedu: na kojim dužinama je brže od izabranog, i najviše koliko puta.
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const q = bench[l].filter((r) => r[k] != null && r[k] < r[me] * 0.9); return q.length ? [`${names[k]}, ${kinds[l]}, n = ${q.map((r) => num(r.n)).join(", ")}, do ${num(Math.round(Math.max(...q.map((r) => r[me] / r[k])) * 10) / 10)} puta`] : []; }));
        return `<p>Dobro je u oba krajnja slučaja. Za ${num(N)} različitih brojeva traje ${t(a[me])}, a kad su prva dva ista ${t(s[me])}. Svako drugo rešenje je bar u jednom od ta dva osetno iza.</p>
        <ul><li><b>Zašto ne svi parovi:</b> već za 10.000 različitih brojeva ${t(m.pairs)}, ${x(m.pairs, m[me])} puta duže. Za desetak brojeva su, naprotiv, najbrži.</li>
        <li><b>Zašto ne sortiranje:</b> ${x(a.sort, a[me])} puta sporije za ${num(N)} različitih, a kad su prva dva ista ${x(s.sort, s[me])} puta, jer i tada uređuje ceo niz.</li>
        <li><b>Zašto ne po bajtovima:</b> za ${num(N)} različitih traje ${t(a.radix_sort)}, prema ${t(a[me])}, i jedino ima sigurno O(n). Ali uvek radi sav posao: kad su prva dva ista, ${x(s.radix_sort, s[me])} puta je sporije.</li>
        <li><b>Zašto ne običan heš skup:</b> isti postupak, a ${x(a.hash_set, a[me])} puta sporiji za ${num(N)} različitih. Sporiji je ${x(a.hash_set, a.sort)} puta i od sortiranja, pa „skup je O(n), dakle brži“ ovde nije tačno.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 % je brže: ${loses.join("; ")}. Tačna vremena su u tabeli merenja.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Kako koje rešenje zna da je broj već bio", `
          <table><thead><tr><th>rešenje</th><th>kako</th><th>staje na prvom ponavljanju</th></tr></thead><tbody>
          <tr><td>svi parovi</td><td>pročita sve prethodne</td><td>da</td></tr>
          <tr><td>sortiranje</td><td>jednaki postanu susedi, poređenjem</td><td>ne, prvo uredi sve</td></tr>
          <tr><td>po bajtovima</td><td>jednaki postanu susedi, razvrstavanjem</td><td>ne, prvo uredi sve</td></tr>
          <tr><td>heš skup</td><td>izračuna gde bi stajao i pogleda tamo</td><td>da</td></tr>
          <tr><td>skup sa množenjem</td><td>isto, jeftinijim računom</td><td>da</td></tr></tbody></table>`],
        ["Zamka u merenju", `
          <p>Merenje samo na nizu bez duplikata bi proglasilo sortiranje po bajtovima za najbolje, a običan heš skup za lošiji od sortiranja. Merenje samo na nizu koji počinje duplikatom bi pokazalo suprotno, i još bi svi parovi ispali odlični za svaku dužinu. Oba su tačna i oba su pola slike.</p>
          <p>Treći raspored, sa duplikatom na kraju, izgleda kao poseban slučaj, a u stvari je isti kao prvi: rano stajanje pomaže samo onoliko koliko je ponavljanje rano.</p>
          <p>Još jedna greška se lako napravi kod svih parova: ako petlja traži udesno umesto ulevo, par „prvi i poslednji“ nađe u prvom prolazu. Isti ulaz je tada jednoj verziji najlakši, a drugoj najteži.</p>`],
        ["O(n) nije obećanje brzine", `
          <p>Običan skup ima bolji red veličine od sortiranja, a na nizu bez duplikata u merenju gubi na svakoj dužini. Razlog je cena jednog koraka. Sortiranje pravi oko 17 koraka po broju kad ih je 100.000, ali je svaki samo poređenje dva broja koja su već u kešu. Skup pravi jedan, u kom su SipHash, skok na nasumično mesto u memoriji i povremeno širenje cele tabele.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Desetak brojeva:</b> svi parovi.</li>
          <li><b>Brojevi iz sopstvenog programa:</b> skup sa množenjem.</li>
          <li><b>Brojevi koje šalje neko spolja:</b> sortiranje, ili običan skup kad se ponavljanje očekuje rano.</li>
          <li><b>Veliki nizovi gde se duplikat gotovo nikad ne očekuje:</b> po bajtovima.</li>
          <li><b>Niz je već uređen:</b> samo prolaz kroz susede.</li>
          <li><b>Podaci su u bazi:</b> jedinstven indeks, koji uz to i sprečava da duplikat nastane.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0219", "contains_duplicate_2", "Contains Duplicate II")} dodaje uslov da ponavljanje bude blizu, a ${problem("0220", "contains_duplicate_3", "Contains Duplicate III")} i da vrednosti budu samo približno jednake. U zadatku ${problem("0136", "single_number", "Single Number")} se unapred zna da se svi osim jednog ponavljaju tačno dva puta, pa je dovoljan XOR, bez ikakvog pamćenja. Ovde takvog obećanja nema.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Veličina skupa manja od n.</b> Scena 4 bez ranog stajanja, dakle isto ili sporije.</li>
          <li><b>${code("BTreeSet")}.</b> Uređen skup odgovara na isto pitanje u O(log n). Poredak ovde ne treba nikom; koristan je tek u zadatku 220.</li>
          <li><b>Niz bitova po vrednosti.</b> Za opseg od dve milijarde vrednosti 250 MB. Za vrednosti do nekoliko miliona bi to bio najbolji izbor.</li>
          <li><b>Filter koji dozvoljava greške (Bloom).</b> Štedi memoriju, ali „već viđen“ ume da bude lažno, a ovde se traži tačan odgovor.</li></ul>`],
      ],
    },
  });
})();
