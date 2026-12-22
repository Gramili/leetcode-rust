// Contains Duplicate II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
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
  /** Poslednje mesto pre i sa istom vrednošću, ili −1. */
  const before = (a, i) => (i ? a.lastIndexOf(a[i], i - 1) : -1);
  /** Prvo mesto koje zatvara dovoljno blizak par, ili −1. */
  const firstHit = ({ a, k }) => a.findIndex((_, i) => { const j = before(a, i); return j >= 0 && i - j <= k; });

  // ---------- crtanje ----------
  const CW = 60, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), y, CW - 4, 38, minus(v), { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), y - 8, i, { anchor: "middle", size: 11 })]);
  /** Luk iznad niza (niz je na visini y) sa razdaljinom na vrhu. */
  const arc = (key, i, j, n, y, state) => { const x1 = mid(i, n), x2 = mid(j, n), lift = Math.min(60, 22 + (x2 - x1) * 0.1); return [mark.arc("k" + key, x1, x2, y - 22, { state, lift }), mark.text("d" + key, (x1 + x2) / 2, y - 22 - lift * 0.975 - 6, j - i, { anchor: "middle", size: 15, cls: "strong" })]; };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Važi samo najbliži isti", height: 250,
    lead: "Postoje li dva različita mesta sa istom vrednošću, udaljena <b>najviše k</b>? Nije dovoljno da se vrednost ponovi, mora i da se ponovi uskoro.",
    frames({ a, k }) {
      const n = a.length, h = firstHit({ a, k }), f = [];
      const groups = [...new Set(a)].map((v) => a.flatMap((x, i) => (x === v ? [i] : []))).filter((g) => g.length > 1).sort((p, q) => q.length - p.length), g = groups[0];
      f.push({ say: `Niz ima ${nums(n)}, a k je ${k}. ${k ? `Dva ista broja smeju da budu udaljena ${k} ${plural(k, "mesto", "mesta", "mesta")} ili manje.` : "Sa k = 0 bi par morao da bude jedno isto mesto, a to nije par, pa je odgovor uvek false."}` });
      if (g) {
        const gaps = g.slice(1).map((x, m) => x - g[m]);
        f.push({ arcs: g.slice(1).map((x, m) => [g[m], x]), say: `${minus(a[g[0]])} se javlja na mestima ${g.join(", ")}. Iznad lukova piše koliko su susedna pojavljivanja udaljena: ${gaps.join(", ")}. ${gaps.some((d) => d <= k) ? `Bar jedan razmak je najviše ${k}.` : `Nijedan nije najviše ${k}.`}` });
        if (g.length > 2) f.push({ arcs: [[g[0], g.at(-1)]], say: `Zamka je da se pamti samo <b>prvo</b> pojavljivanje. Od mesta ${g[0]} do ${g.at(-1)} je ${g.at(-1) - g[0]}, a od prethodnog, sa mesta ${g.at(-2)}, samo ${g.at(-1) - g.at(-2)}. Kad je i najbliži raniji predaleko, svi još raniji su dalji, pa je dovoljno pamtiti poslednji.` });
      }
      const i = h >= 0 ? h : n - 1;
      if (n > 1) f.push({ at: i, say: `Isto se vidi i kao prozor. Za mesto ${i} ${k === 1 ? "je važno samo mesto" : "su važna samo mesta"} ${k === 1 ? i - 1 : k ? `od ${Math.max(0, i - k)} do ${i - 1}` : "pre njega na razdaljini 0, dakle nijedno"}. ${i > k ? "Sve levo od toga sme da se zaboravi, i to zauvek: sledećem broju je još dalje." : "Još ništa nije predaleko."}` });
      f.push({ done: true, answer: h >= 0, arcs: h >= 0 ? [[before(a, h), h]] : [], say: h >= 0 ? `${minus(a[h])} na mestima ${before(a, h)} i ${h}: razdaljina ${h - before(a, h)}${h - before(a, h) === k ? `, tačno k. „Najviše k“ to dozvoljava` : ""}. Odgovor je <b>true</b>.` : `Nijedan par istih nije dovoljno blizu: <b>false</b>.${g ? " Ponavljanje postoji, i zadatak 217 bi ovde rekao true." : ""}` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, inArc = (i) => f.arcs?.some((p) => p.includes(i));
      return [...row(a, 130, (i) => (f.done ? (inArc(i) ? "found" : "seen") : inArc(i) ? "active" : f.at == null ? "idle" : i === f.at ? "active" : i < f.at && i >= f.at - k ? "compare" : "dim")),
        ...(f.arcs ?? []).flatMap(([i, j], m) => arc(m, i, j, n, 130, j - i <= k ? "found" : "compare")), label("kl", W / 2, 208, `k = ${k}`, { anchor: "middle", size: 16 })];
    },
    article: [
      ["Šta se traži", `
        <p>Da li postoje dva <b>različita</b> mesta i i j sa ${code("nums[i] == nums[j]")} i ${code("|i − j| <= k")}:</p>
        <pre>[1, 2, 3, 1],        k = 3  ->  true     (mesta 0 i 3)
[1, 0, 1, 1],        k = 1  ->  true     (mesta 2 i 3)
[1, 2, 3, 1, 2, 3],  k = 2  ->  false    (svi razmaci su 3)</pre>`],
      ["Šta je novo u odnosu na 217", `
        <p>U zadatku ${problem("0217", "contains_duplicate", "Contains Duplicate")} je bilo važno samo da li je vrednost viđena. Ovde je važno i <b>kada</b>. „Viđena“ zato prestaje da bude trajna osobina: posle k koraka vrednost kao da nije ni bila. Dva su načina da se to izrazi: uz vrednost zapisati mesto, ili stare vrednosti izbacivati.</p>`],
      ["Zašto je dovoljno poslednje pojavljivanje", `
        <p>Neka je vrednost bila na mestima p &lt; q, a sada se čita mesto i. Razdaljina do q je manja od razdaljine do p. Ako q nije dovoljno blizu, nije ni p. Ako jeste, odgovor je nađen. Mesto p zato ne može ništa da promeni, ni sada ni kasnije, i sme da se prepiše.</p>
        <p>Posledica: među istim brojevima treba proveriti samo susedna pojavljivanja, a ne sve parove.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Dužina je od 1 do 100.000, vrednosti od −10⁹ do 10⁹.</li>
        <li>k je od 0 do 100.000, pa može da bude i 0 i veće od dužine niza.</li></ul>`],
      ["Zamke", `
        <ul><li><b>k = 0.</b> Odgovor je uvek ${code("false")}. Rešenje koje broj upiše pre nego što proveri našlo bi samog sebe.</li>
        <li><b>Tačno k je dozvoljeno.</b> Znak je ${code("<=")}. Prozor zato ima k + 1 mesto: k prethodnih i trenutno.</li>
        <li><b>Prvo umesto poslednjeg.</b> ${code("or_insert")} u mapi ostavlja staro mesto, pa za ${code("[5, 1, 2, 5, 3, 5]")} i k = 2 promaši par na kraju.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Uporedi sa k prethodnih", height: 250,
    time: "O(k · n)", space: "O(1)",
    lead: "Za svaki broj se pročita najviše k brojeva pre njega. Dok je k malo, to je skoro besplatno.",
    pro: "Bez memorije, i najbrže kad je k desetak", con: "Za veliko k je to isto što i svi parovi",
    why: [["Prednost", "Cena zavisi od k, a ne od kvadrata dužine."], ["Mana", "k sme da bude 100.000, i tada je posla oko 5 milijardi poređenja."]],
    frames({ a, k }) {
      const n = a.length, f = []; let total = 0, hit = null;
      f.push({ i: 0, total, hl: ["(1..nums.len()).any(|i| {"], say: `Prvi broj nema prethodnika, pa se kreće od mesta 1. ${n === 1 ? "Njega ovde nema." : ""}` });
      for (let i = 1; i < n && hit == null; i++) {
        const lo = Math.max(0, i - k), j = a.indexOf(a[i], lo), yes = j < i; total += yes ? j - lo + 1 : i - lo;
        if (yes) hit = [j, i];
        f.push({ i, hit, total, hl: i <= k || yes ? ["nums[oldest..i].contains(&nums[i])"] : ["let oldest = i.saturating_sub(k as usize);", "nums[oldest..i].contains(&nums[i])"], say: yes ? `${minus(a[i])} je nađen na mestu ${j}, razdaljina ${i - j}. ${i - j === k ? "To je tačno k, najdalje mesto koje se još gleda." : ""}`
          : k === 0 ? `${minus(a[i])}: deo od ${i} do ${i} je prazan, pa nema sa čim da se poredi.` : i === k + 1 ? `Od sada početak više nije 0. ${minus(a[i])} se poredi ${k === 1 ? `samo sa mestom ${lo}` : `sa mestima od ${lo} do ${i - 1}`}, a mesto 0 je predaleko.${a[0] === a[i] ? " Na njemu jeste isti broj, ali se to ne računa." : ""}`
            : `${minus(a[i])}: ${i - lo === 1 ? "jedini koji se gleda nije isti" : `među ${plural(i - lo, "prethodnim", "prethodna", "prethodnih")} ${i - lo} ga nema`}.${before(a, i) >= 0 ? ` Ima ga na mestu ${before(a, i)}, ali to je ${i - before(a, i)} daleko.` : ""}` });
      }
      f.push({ i: null, hit, done: true, total, answer: hit != null, hl: ["(1..nums.len()).any(|i| {"], say: hit ? `<b>true</b>, posle ${total} ${plural(total, "poređenja", "poređenja", "poređenja")}.` : `Nijedan nije našao para: <b>false</b>, posle ${total} poređenja.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length;
      return [...row(a, 130, (i) => (f.hit?.includes(i) ? "found" : f.done ? "seen" : i === f.i ? "active" : i > f.i ? "idle" : i >= f.i - k ? "compare" : "dim")), ...(f.hit ? arc(0, f.hit[0], f.hit[1], n, 130, "found") : []),
        mark.text("total", W / 2, 214, `k = ${k}, poređenja: ${f.total}${f.done ? `, odgovor: ${f.hit ? "true" : "false"}` : ""}`, { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>Uslov o razdaljini kaže tačno gde treba gledati: od mesta i − k do mesta i − 1. Ništa drugo nije važno, pa se taj deo pročita.</p>`],
      ["Zašto je tačno", `<p>Svaki dozvoljeni par ima kasnijeg člana. Kad petlja dođe do njega, raniji je među k prethodnih, i ${code("contains")} ga nađe. Trenutni broj nije u isečku, pa ne može da nađe sebe.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>: za 100.000 brojeva i k = 10 oko milion poređenja, a za k = 50.000 skoro četiri milijarde. <b>Memorija, O(1).</b></p>`],
      ["Kada je ovo pravi izbor", `<p>Kad se unapred zna da je k malo. Deset brojeva koji leže jedan do drugog se pročita brže nego što se izračuna jedno mesto u tabeli i donese iz memorije. U merenju sa k = 10 je to i najbrže rešenje. Zadatak, međutim, dozvoljava k do 100.000.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("i.saturating_sub(k)")} staje na nuli. Obično oduzimanje bi za ${code("usize")} na početku niza puklo, jer rezultat ne može da bude negativan.</li>
        <li>${code("k as usize")} je bezbedno jer zadatak obećava da k nije negativno.</li></ul>`],
    ],
  };

  // ---------- 2. sortiranje parova ----------
  const sorted = {
    id: "sortiranje", tab: "2. Sortiranje sa mestom", name: "Sortiranje sa mestom", file: "sort_pairs", title: "Isti brojevi, pa po mestu", height: 280,
    time: "O(n log n)", space: "O(n)",
    lead: "Mesto se zalepi uz vrednost, pa se sve uredi. Isti brojevi dođu jedan do drugog, i to po redu pojavljivanja, pa je najbliži isti uvek sused.",
    pro: "Sigurno vreme za svaki ulaz, bez heša", con: "Uređuje ceo niz i kad su prva dva ista",
    why: [["Prednost", "Par (vrednost, mesto) staje u jedan broj od 64 bita, pa je uređivanje brzo."], ["Mana", "Mora da se uredi sve pre nego što se išta proveri."]],
    frames({ a, k }) {
      const n = a.length, id = a.map((_, i) => i), o = [...id].sort((p, q) => a[p] - a[q] || p - q), f = [], h = firstHit({ a, k });
      let hit = null, far = false;
      f.push({ o: id, fresh: true, hl: ["i64::from(x) << 32 | i"], say: `Svaki broj ponese svoje mesto: vrednost ide u gornju polovinu, mesto u donju. Sam po sebi ${code("sort_unstable")} ne čuva redosled istih, ali ovde istih i nema, jer se razlikuju po mestu.` });
      f.push({ o, hl: ["pairs.sort_unstable();"], say: `Uređeno po vrednosti, a među istima po mestu. ${o.some((x, p) => p && a[x] === a[o[p - 1]]) ? "Pojavljivanja iste vrednosti su sada jedno do drugog, redom." : ""}` });
      for (let p = 0; p + 1 < n && hit == null; p++) {
        const x = o[p], y = o[p + 1], same = a[x] === a[y], ok = same && y - x <= k; if (ok) hit = p;
        f.push({ o, p, hit, hl: same ? ["same_value && w[1] - w[0] <= i64::from(k)"] : ["let same_value = w[0] >> 32 == w[1] >> 32;"], say: ok ? `${minus(a[x])} na mestima ${x} i ${y}: razdaljina ${y - x}, a k je ${k}. Dovoljno.` : same ? `Ista vrednost, ${minus(a[x])}, ali mesta ${x} i ${y} su udaljena ${y - x}, više od ${k}. ${far++ ? "" : "Traži se dalje, jer ista vrednost može da ima i bliži par."}` : p === 0 ? `${minus(a[x])} i ${minus(a[y])} nisu iste vrednosti, pa razdaljina nije ni važna.` : `${minus(a[x])} i ${minus(a[y])}: različite.` });
      }
      f.push({ o, p: hit, hit, done: true, answer: h >= 0, hl: ["pairs.windows(2).any(|w| {"], say: hit != null ? `Odgovor je <b>true</b>.` : `Nijedan sused ne ispunjava oba uslova: <b>false</b>.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length, pos = []; f.o.forEach((x, p) => (pos[x] = p));
      const x = f.p != null ? f.o[f.p] : null, y = f.p != null ? f.o[f.p + 1] : null;
      return [...row(a, 50, (i) => (f.fresh ? "idle" : i === x || i === y ? (f.hit != null ? "found" : "active") : "dim")), label("sl", W / 2, 134, f.fresh ? "vrednost, a ispod nje mesto" : "uređeno po vrednosti, pa po mestu", { anchor: "middle" }),
        ...a.map((v, i) => mark.cell("s" + i, X(pos[i], n), 146, CW - 4, 40, minus(v), { size: 17, sub: i, state: i === x || i === y ? (f.hit != null ? "found" : "active") : f.done || (f.p != null && pos[i] < f.p) ? "seen" : "idle" })),
        mark.text("cmp", W / 2, 250, f.done ? (f.hit != null ? "true" : "false") : f.p == null ? `k = ${k}` : a[x] === a[y] ? `${y} − ${x} = ${y - x} ${y - x <= k ? "≤" : ">"} ${k}` : `${minus(a[x])} ≠ ${minus(a[y])}`, { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>U zadatku 217 je uređivanje spojilo iste brojeve. Ovde se pri tom ne sme izgubiti mesto, pa se uređuju parovi. Kad su isti brojevi poređani po mestu, susedi su uzastopna pojavljivanja, a scena Zadatak pokazuje da su samo ona važna.</p>`],
      ["Dva broja u jednom", `<p>${code("vrednost << 32 | mesto")} je ${concept("pakovanje-u-bite", "pakovanje")} dva broja u jedan ${code("i64")}. Poređenje tih brojeva prvo odlučuje po gornjoj polovini, dakle po vrednosti, a kad je ona ista, po mestu. Kad su vrednosti iste, razlika celih brojeva je baš razlika mesta.</p>
        <p>Negativna vrednost ne smeta: pomeranje ulevo čuva znak, a donja 32 bita su posle njega nule, pa mesto samo popuni prazninu.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: za 100.000 brojeva oko 1,7 miliona poređenja. <b>Memorija, O(n)</b>: 8 bajtova po broju, 800 KB.</p>`],
      ["Kada je dobro", `<p>Kad vrednosti šalje neko spolja, pa heš sa poznatim računom nije bezbedan. I kad treba više od da ili ne: iz uređenog niza se u istom prolazu dobiju svi parovi i najmanja razdaljina za svaku vrednost.</p>`],
      ["Zamke", `<ul><li><b>Uređivanje samo po vrednosti.</b> Ako se redosled istih izmeša, susedi nisu uzastopna pojavljivanja: mesta 0, 8, 5 daju razmake 8 i 3 umesto 5 i 3, i lako se promaši najbliži par.</li>
        <li><b>Prekid posle prvog predalekog para.</b> Ista vrednost može dalje da ima bliži par, kao 5 u početnom primeru.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("(0i64..).zip(&nums)")} je ${concept("zip", "spoj")} brojača i niza. Za razliku od ${code("enumerate")}, brojač je odmah tipa koji treba.</li>
        <li>${code("i64::from(x)")} širi broj bez gubitka, i prevodilac to zna. Pomeranje mora da bude <b>posle</b> širenja: ${code("x << 32")} nad ${code("i32")} je greška.</li></ul>`],
    ],
  };

  // ---------- 3. prozor ----------
  const win = {
    id: "prozor", tab: "3. Prozor kao skup", name: "Prozor kao skup", file: "window_set", title: "U skupu su samo oni koji još važe", height: 290,
    time: "O(n)", space: "O(k)",
    lead: "Skup iz zadatka 217, ali se iz njega izbacuje svaki broj koji ostane više od k mesta iza. Ko je unutra, sigurno je dovoljno blizu.",
    pro: "Memorija zavisi od k, a ne od dužine niza; radi i nad tokom bez kraja", con: "Po broju dva posla sa tabelom, upis i brisanje",
    why: [["Prednost", "Razdaljina se nigde ne računa, jer je skup sam pamti."], ["Mana", "Brisanje je dodatni skok u tabelu za svaki broj."]],
    frames({ a, k }) {
      const n = a.length, f = [], set = [], h = firstHit({ a, k }); let outs = 0;
      f.push({ i: -1, set: [], hl: ["HashSet::with_capacity_and_hasher(size, Default::default());"], say: `Skup je prazan. U njemu će biti najviše ${Math.min(n, k + 1)} ${plural(Math.min(n, k + 1), "broj", "broja", "brojeva")}, ma koliko niz bio dugačak: trenutni i do ${k} pre njega.` });
      for (let i = 0; i < n; i++) {
        let gone = "";
        if (i > k) { const old = set.shift(); gone = `${minus(a[old])} sa mesta ${old} izlazi, udaljen je ${i - old}.`;
          if (!outs++) { f.push({ i, set: [...set], out: old, hl: ["window.remove(&nums[i - k - 1]);"], say: `Pre nego što se pogleda mesto ${i}, izlazi ono što je postalo predaleko: ${minus(a[old])} sa mesta ${old}. Razdaljina bi bila ${i - old}, a k je ${k}. Istog broja u skupu nema dvaput, pa brisanje po vrednosti ne može da pogodi pogrešan.` }); gone = ""; } }
        const j = set.find((x) => a[x] === a[i]);
        if (j != null) { f.push({ i, set: [...set], hit: j, out: i > k ? i - k - 1 : null, hl: ["if !window.insert(x) {", "return true;"], say: `${gone} ${minus(a[i])} je već u skupu. Samim tim je na razdaljini najviše ${k}, i ništa više ne treba proveriti.` }); break; }
        set.push(i);
        f.push({ i, set: [...set], out: i > k ? i - k - 1 : null, hl: ["if !window.insert(x) {"], say: `${gone} ${minus(a[i])} nije u skupu, pa ulazi.${before(a, i) >= 0 ? ` Bio je na mestu ${before(a, i)}, ali je od tada izbačen: zaborav je ovde ceo uslov o razdaljini.` : ""} ${i === 0 && k === 0 ? "Već pre sledećeg broja će biti izbačen." : ""}` });
      }
      f.push({ i: h, set: [...set], hit: h >= 0 ? before(a, h) : null, out: null, done: true, answer: h >= 0, hl: h >= 0 ? ["return true;"] : ["for (i, &x) in nums.iter().enumerate() {"], say: h >= 0 ? `Vraća se <b>true</b>. Mesto se usput nigde nije čuvalo.` : `Kraj niza, i niko se nije ponovio na vreme: <b>false</b>. ${outs ? `Izbačenih je bilo ${outs}.` : ""}` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length;
      return [...row(a, 50, (i) => (f.hit != null && (i === f.hit || i === f.i) ? "found" : f.done && f.hit == null ? "seen" : i === f.i ? "active" : f.set.includes(i) ? "compare" : i < f.i ? "dim" : "idle")),
        label("sl", W / 2, 134, f.set.length ? "skup: prozor bez redosleda" : "skup je prazan", { anchor: "middle" }),
        ...f.set.map((i, p) => mark.cell("s" + i, X(p, n), 146, CW - 4, 38, minus(a[i]), { size: 17, round: true, state: i === f.hit ? "found" : i === f.i && !f.done ? "active" : "compare" })),
        ...(f.out != null ? [mark.cell("s" + f.out, W - 70, 216, CW - 4, 38, minus(a[f.out]), { size: 17, round: true, state: "dim" }), label("ol", W - 80, 240, "izašao", { anchor: "end" })] : []),
        mark.text("cnt", W / 2, 240, f.done ? (f.hit != null ? "true" : "false") : `k = ${k}, u skupu: ${f.set.length}`, { anchor: "middle", size: 15, cls: "strong" })];
    },
    article: [
      ["Ideja", `<p>Skup pamti poslednjih k brojeva. Pre svakog novog izbaci se onaj na razdaljini k + 1, i posle toga je pitanje isto kao u zadatku 217: da li je već unutra. To je ${concept("klizni-prozor", "klizni prozor")} stalne širine, čiji sadržaj nije niz nego ${concept("hashset", "HashSet")}.</p>`],
      ["Zašto brisanje ne kvari", `<p>Skup ne zna koliko puta je nešto upisano. Da je u prozoru dva puta isti broj, izlazak starijeg bi izbrisao i novijeg. Ali to ne može da se desi: čim bi se isti broj drugi put našao u prozoru, petlja bi vratila ${code("true")}. Dok radi, svi u prozoru su različiti.</p>`],
      ["Zašto je k = 0 u redu bez posebnog slučaja", `<p>Za mesto 1 se prvo briše mesto 0. Skup je tada prazan, pa nijedan broj nikad ne nađe par. Redosled „prvo izbaci, pa upiši“ je ovde bitan: obrnuto bi skup držao i broj na razdaljini k + 1.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku: svaki broj jednom uđe i jednom izađe. <b>Memorija, O(min(n, k))</b>: za k = 10 tridesetak mesta, koliko god da je niz dugačak.</p>`],
      ["Kada je ovo bolje od izabranog", `<p>Kad brojevi stižu kao tok koji ne prestaje. Mapa poslednjih mesta tada raste dok ima novih vrednosti, a ovaj skup nikad ne pređe k + 1. Isto važi za niz koji staje u memoriju, a k je malo u odnosu na njega: nešto se gubi u vremenu, a u memoriji se dobija mnogo više.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("insert")} u istom koraku proveri i upiše, pa se tabela za to traži jednom.</li>
        <li>Brisanje u heš tabeli ostavlja oznaku „ovde je nešto bilo“, jer bi pretraga inače stala prerano. Kad se oznake nakupe, tabela se sređuje. Sa tačno k + 1 mesta bi to bilo često, pa se traži dvaput toliko; u probnom merenju je za malo k to bilo osetno brže.</li>
        <li>Heš je isto množenje kao u zadatku ${problem("0217", "contains_duplicate", "217")}, i isto upozorenje: nije za brojeve koje bira neko spolja.</li></ul>`],
    ],
  };

  // ---------- 4. poslednje mesto ----------
  const last = {
    id: "poslednje_mesto", tab: "4. Poslednje mesto", name: "Poslednje mesto", file: "last_index", title: "Uz vrednost stoji gde je poslednji put bila", height: 310, best: true, technique: ["Hash table"],
    time: "O(n)", space: "O(n)",
    lead: "Mapa za svaku vrednost drži jedno mesto, poslednje. Novo pojavljivanje prepiše staro i u istom potezu sazna koliko je bilo daleko.",
    pro: "Po broju samo jedan posao sa tabelom, bez brisanja", con: "Pamti svaku vrednost do kraja, i kad je odavno predaleko",
    why: [["Zašto ovo", "Upis, provera i čitanje starog mesta su jedan poziv."], ["Kada ne", "Kad je k malo, a niz ogroman ili bez kraja: mapa raste, a prozor ne."]],
    frames({ a, k }) {
      const n = a.length, f = [], map = []; let far = 0, hit = null;
      f.push({ i: -1, map: [], hl: ["HashMap::with_capacity_and_hasher(nums.len(), Default::default());"], say: `Mapa je prazna. Odmah se pravi dovoljno velika za ${nums(n)}, pa se neće širiti.` });
      for (let i = 0; i < n && hit == null; i++) {
        const e = map.find((m) => m.v === a[i]), j = e?.at;
        if (e) { e.at = i; if (i - j <= k) hit = j; } else map.push({ v: a[i], at: i });
        f.push({ i, j: j ?? null, hit, map: map.map((m) => ({ ...m })), hl: j == null ? ["last.insert(x, i)"] : ["last.insert(x, i).is_some_and(|before| i - before <= k)"], say: j == null ? (i === 0 ? `${minus(a[0])} nije u mapi. Upisuje se sa mestom 0, a ${code("insert")} vraća ${code("None")}: nema starog mesta, nema ni para.` : i === 1 ? `${minus(a[1])} je nov, upisuje se sa mestom 1.` : `${minus(a[i])} je nov. U mapi je sada ${map.length}.`)
          : hit != null ? `${minus(a[i])} je poslednji put bio na mestu ${j}. ${i} − ${j} = ${i - j}, a k je ${k}. ${i - j === k ? "Tačno na granici, i to se računa." : "Dovoljno blizu."}${a.indexOf(a[i]) < j ? ` Da je u mapi ostalo prvo mesto, ${a.indexOf(a[i])}, razdaljina bi bila ${i - a.indexOf(a[i])}${i - a.indexOf(a[i]) > k ? " i par bi bio promašen" : ""}.` : ""}`
            : `${minus(a[i])} je bio na mestu ${j}, a to je ${i - j} daleko, više od ${k}. ${far++ ? "Mesto se opet prepisuje." : `Nije par, ali je mesto ${j} već prepisano sa ${i}: svakom sledećem broju je novo bliže.`}` });
      }
      f.push({ i: hit != null ? f.at(-1).i : null, j: hit, hit, map: map.map((m) => ({ ...m })), done: true, answer: hit != null, hl: ["(0..).zip(nums).any(|(i, x)| {"], say: hit != null ? `${code("any")} staje i vraća <b>true</b>.` : `Nijedno pojavljivanje nije bilo dovoljno blizu: <b>false</b>. Vrednosti u mapi na kraju: ${map.length}, računajući i one koje su odavno predaleko.` });
      return f;
    },
    draw(f, { a, k }) {
      const n = a.length;
      return [...row(a, 130, (i) => (f.hit != null && (i === f.hit || i === f.i) ? "found" : f.done ? "seen" : i === f.i ? "active" : i === f.j ? "compare" : i < f.i ? "seen" : "idle")), ...(f.j != null ? arc(0, f.j, f.i, n, 130, f.hit != null ? "found" : "compare") : []),
        label("ml", W / 2, 206, f.map.length ? "mapa: vrednost, a ispod poslednje mesto" : "mapa je prazna", { anchor: "middle" }),
        ...f.map.map((m, p) => mark.cell("m" + m.v, X(p, n), 218, CW - 4, 38, minus(m.v), { size: 17, sub: m.at, state: !f.done && f.i != null && m.v === a[f.i] ? (f.hit != null ? "found" : "active") : "idle" })),
        label("kl", W / 2, 302, f.done ? (f.hit != null ? "true" : "false") : `k = ${k}`, { anchor: "middle", size: 15 })];
    },
    article: [
      ["Ideja", `<p>Za svaku vrednost je dovoljno jedno mesto, poslednje. Kad broj stigne, u ${concept("hashmap", "mapi")} se nađe njegovo prethodno mesto, uporedi se razdaljina, i upiše se novo.</p>`],
      ["Zašto je tačno", `<p>U trenutku kad se čita mesto i, mapa za svaku vrednost sadrži najbliže prethodno mesto. Ako postoji dozvoljen par čiji je kasniji član i, onda je i najbliži raniji dovoljno blizu, pa ga provera vidi. Obrnuto, kad provera kaže „da“, mapa je dala dva stvarna i različita mesta.</p>`],
      ["Zašto jedan poziv", `<p>${code("insert")} kod mape vraća <b>staru</b> vrednost ako je ključ već postojao. Time su „da li je viđen“, „gde je bio“ i „zapamti novo mesto“ jedan odlazak u tabelu. Oblik sa ${code("get")} pa ${code("insert")} je isti algoritam sa dva.</p>
        <p>Tu je i razlika prema prozoru. On za svaki broj mora i da upiše i da izbriše, dakle dva puta da računa heš i dva puta da ide u memoriju.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> u proseku. <b>Memorija, O(n)</b>, tačnije O(broj različitih vrednosti): za 100.000 različitih brojeva 131.072 mesta po 9 bajtova, oko 1,2 MB. Mesta su ${code("i32")}, pa je unos 8 bajtova; sa ${code("usize")} bi bio 16.</p>`],
      ["Cena unapred zauzete tabele", `<p>Kad su prva dva broja ista, odgovor je gotov posle dva upisa, a tabela je ipak napravljena za ceo niz. To su mikrosekunde, i za najduži niz. U merenju se vidi kao gubitak prema ostalima koji staju rano, ali je prema vremenu za ceo niz zanemarljivo.</p>`],
      ["Zamke", `<ul><li><b>${code("entry().or_insert(i)")}</b> ne prepisuje postojeće mesto. To je greška „prvo umesto poslednjeg“, i na većini ručnih primera se ne vidi.</li>
        <li><b>Upis samo kad par ne uspe</b> je isto što i upis uvek, jer kad uspe, petlja je gotova. Zato nije potrebna grana.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${code("is_some_and")} spaja „postoji“ i „dovoljno blizu“ u jedan uslov; vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>${code("(0..).zip(nums)")}: tip brojača se zaključi iz mape, pa je i ${code("i32")}, isto kao k, i nema pretvaranja. Dužina je najviše 100.000, pa ne može da se prelije.</li></ul>`],
    ],
  };

  LC.start({
    number: 219, title: "Contains Duplicate II", difficulty: "Lako", url: "https://leetcode.com/problems/contains-duplicate-ii/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "bez-duplikata",
      summary: "Da li se neka vrednost ponavlja na razdaljini od najviše k mesta.",
      topics: ["Hash table", "Sliding window", "Array"],
      techniques: ["Brute force", "Hash table", "Sliding window", "Bit packing", "Sorting"],
      structures: ["HashMap", "HashSet", "Vec"],
      rust: ["any and all", "Hasher and BuildHasherDefault", "i64::from", "is_some_and and is_none_or", "windows", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "k", label: "k", size: 3 }, { id: "a", label: "niz", size: 30 }],
      presets: [
        { label: "Prvi par je predaleko, drugi je tačno k", values: { k: "3", a: "5, 1, 8, 2, 6, 5, 1, 9, 5, 8" } },
        { label: "LeetCode primer", values: { k: "1", a: "1, 0, 1, 1" } },
        { label: "Ponavljanja ima, ali nijedno blizu", values: { k: "2", a: "1, 2, 3, 1, 2, 3" } },
        { label: "k = 0", values: { k: "0", a: "4, 4, 4, 7" } },
        { label: "k veće od niza", values: { k: "20", a: "6, 2, 9, 3, 7, 1, 6" } },
        { label: "Svi različiti", values: { k: "2", a: "3, 8, 1, 12, 5, 9, 2" } },
      ],
      parse(q) {
        const k = q.k.trim(), items = q.a.split(",").map((s) => s.trim().replace("−", "-")).filter(Boolean);
        if (!/^\d+$/.test(k) || +k > 99) throw new Error("k: za prikaz treba ceo broj od 0 do 99.");
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 99)) throw new Error("niz: za prikaz brojevi treba da budu od -99 do 99.");
        return { k: +k, a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), span = 1 + Math.floor(rnd() * 8);
        return { k: Math.floor(rnd() * 7), a: Array.from({ length: n }, () => Math.floor(rnd() * (2 * span + 1)) - span) };
      },
      /** Nezavisno od scena: svaki par mesta. */
      valid: ({ a, k }, ans) => ans === a.some((x, i) => a.some((y, j) => j > i && x === y && j - i <= k)),
    },
    scenes: [task, brute, sorted, win, last],
    compare: {
      nLabel: "dužina niza",
      layouts: [["wide", "k je pola niza"], ["narrow", "k = 10"], ["start", "prva dva ista"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Vrednosti su nasumične i sve različite, osim u trećem rasporedu, gde su prva dva broja ista, a k je pola niza. Ulaza ima više, da procesor ne nauči jedan napamet, i njihovo pravljenje nije u vremenu. Gruba sila za 100.000 brojeva i k = 50.000 nije merena. Obe tabele koriste isti heš.",
      verdictTitle: "Izabrano: poslednje mesto",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, w = at("wide", N), m = at("wide", 10000), r = at("narrow", N), s = at("start", N), me = "last_index";
        const names = { brute_force: "gruba sila", sort_pairs: "sortiranje sa mestom", window_set: "prozor kao skup" }, kinds = { wide: "k je pola niza", narrow: "k = 10", start: "prva dva ista" };
        // Po rešenju i rasporedu: na kojim dužinama je brže od izabranog, i najviše koliko puta.
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((k) => { const q = bench[l].filter((r) => r[k] != null && r[k] < r[me] * 0.9); return q.length ? [`${names[k]}, ${kinds[l]}, n = ${q.map((r) => num(r.n)).join(", ")}, do ${num(Math.round(Math.max(...q.map((r) => r[me] / r[k])) * 10) / 10)} puta`] : []; }));
        return `<p>O(n) bez obzira na k, sa jednim odlaskom u tabelu po broju. Za ${num(N)} različitih brojeva traje ${t(w[me])} kad je k pola niza, a ${t(r[me])} kad je k = 10.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 10.000 brojeva i k = 5.000 traje ${t(m.brute_force)}, ${x(m.brute_force, m[me])} puta duže. Za k = 10 je, naprotiv, brža od svih: ${t(r.brute_force)} za ${num(N)} brojeva. Zadatak dozvoljava k do 100.000, pa to ne odlučuje.</li>
        <li><b>Zašto ne sortiranje:</b> za ${num(N)} brojeva ${t(w.sort_pairs)} prema ${t(w[me])}, a kad su prva dva ista ${x(s.sort_pairs, s[me])} puta sporije, jer i tada uređuje ceo niz.</li>
        <li><b>Zašto ne prozor kao skup:</b> ista složenost, a za svaki broj i brisanje. Za ${num(N)} brojeva traje ${t(w.window_set)} za veliko k i ${t(r.window_set)} za k = 10; za 1.000 brojeva i k = 10 je odnos ${x(at("narrow", 1000).window_set, at("narrow", 1000)[me])} : 1. Dobija u memoriji: O(k) umesto O(n).</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 % je brže: ${loses.join("; ")}. Tačna vremena su u tabeli merenja.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Kako koje rešenje drži razdaljinu", `
          <table><thead><tr><th>rešenje</th><th>gde je uslov „najviše k“</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>čita samo k prethodnih</td><td>ništa</td></tr>
          <tr><td>sortiranje sa mestom</td><td>razlika mesta suseda</td><td>sve parove (vrednost, mesto)</td></tr>
          <tr><td>prozor kao skup</td><td>predaleki se izbace</td><td>poslednjih k vrednosti</td></tr>
          <tr><td>poslednje mesto</td><td>razlika sa zapisanim mestom</td><td>jedno mesto po vrednosti</td></tr></tbody></table>`],
        ["Vreme ili memorija", `
          <p>Dva rešenja sa O(n) se razlikuju po tome šta rade sa starim brojevima. Prozor ih briše, i to košta po jedan odlazak u tabelu za svaki broj. Mapa ih ostavlja, i to košta memoriju: posle 100.000 različitih brojeva u njoj je svih 100.000, iako ih je možda samo deset još važno.</p>
          <p>Za najveći ulaz ovog zadatka mapa zauzima oko 1,2 MB, pa brzina odlučuje. Za tok događaja koji traje danima odluka je obrnuta.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>k je malo i poznato unapred:</b> gruba sila, bez ikakve strukture.</li>
          <li><b>Niz staje u memoriju, k može da bude bilo šta:</b> poslednje mesto.</li>
          <li><b>Tok bez kraja</b> (da li se isti zahtev ponovio u poslednjih k): prozor kao skup.</li>
          <li><b>„U poslednjih pet minuta“ umesto „u poslednjih k“:</b> mapa sa poslednjim vremenom, jer se tada ne zna koliko ih ima u prozoru. Stare unose povremeno počisti.</li>
          <li><b>Vrednosti bira neko spolja:</b> sortiranje, ili podrazumevani heš umesto množenja.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0217", "contains_duplicate", "Contains Duplicate")} je isto pitanje bez razdaljine. ${problem("0220", "contains_duplicate_3", "Contains Duplicate III")} traži i da vrednosti budu samo blizu, a ne iste; tada mapa po vrednosti više ne pomaže, ali prozor ostaje. Poslednje mesto po vrednosti se koristi i u zadatku ${problem("0003", "longest_substring", "Longest Substring Without Repeating Characters")}, gde kaže dokle levi kraj sme da skoči.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Spisak svih mesta po vrednosti.</b> Tačno, ali čuva i mesta za koja je dokazano da nikad neće trebati.</li>
          <li><b>Prozor sa podrazumevanim hešom.</b> Isti algoritam sa sporijim hešom; koliko to košta izmereno je u zadatku ${problem("0217", "contains_duplicate", "217")}.</li>
          <li><b>Gruba sila za malo k, mapa za veliko.</b> Bila bi brža za k do desetak, ali to su dva rešenja u jednom i granica zavisi od računara.</li></ul>`],
      ],
    },
  });
})();
