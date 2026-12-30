// Find K Pairs with Smallest Sums: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 42, P = 46, X0 = 92, Y = 66, PX = 404, H = 456, MAX_M = 5, MAX_N = 6, MAX_K = 14;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const pairs = (n) => `${n} ${plural(n, "par", "para", "parova")}`;
  const act = (n, one, few, many = one) => `${plural(n, one, few, many)} ${pairs(n)}`;
  const made = (n) => act(n, "Napravljen je", "Napravljena su", "Napravljeno je");
  const spot = (i, j) => `red ${i}, kolona ${j}`;

  // ---------- račun ----------
  /** Svi parovi kao { i, j, a, b, s }, red po red. */
  const cells = ({ a, b }) => a.flatMap((x, i) => b.map((y, j) => ({ i, j, a: x, b: y, s: x + y })));
  const bySum = (p, q) => p.s - q.s || p.a - q.a || p.b - q.b || p.i - q.i || p.j - q.j;
  const byPlace = (p, q) => p.s - q.s || p.i - q.i || p.j - q.j;
  const answer = (list) => list.map((p) => [p.a, p.b]);
  const show = (p) => `(${p.a}, ${p.b})`;
  const key = (p) => `${p.i},${p.j}`;

  // ---------- crtanje ----------
  const label = (k, x, y, t, o = {}) => mark.text(k, x, y, t, { cls: "label", size: 13, ...o });
  const strong = (k, x, y, t, o = {}) => mark.text(k, x, y, t, { cls: "strong", size: 15, ...o });
  const head = (k, right) => [strong("k", 14, 30, `k = ${k}`, { size: 17 }), ...(right ? [label("right", W - 14, 30, right, { anchor: "end", size: 15 })] : [])];
  /** Tabela zbirova: levo je nums1, gore nums2. `known(p)` kaže da li je zbir već izračunat. */
  function grid(input, look, known = () => true) {
    const out = [label("ax2", 14, Y - 9, "nums2"), label("ax1", 14, Y + 26, "nums1")];
    input.b.forEach((v, j) => out.push(strong("b" + j, X0 + j * P + S / 2, Y - 9, v, { anchor: "middle", size: 14 })));
    input.a.forEach((v, i) => out.push(strong("a" + i, X0 - 11, Y + i * P + S / 2 + 5, v, { anchor: "end", size: 14 })));
    for (const p of cells(input)) out.push(mark.cell(`v${key(p)}`, X0 + p.j * P, Y + p.i * P, S, S, known(p) ? p.s : "", { state: look(p) ?? "idle", size: String(p.s).length > 2 ? 14 : 17 }));
    return out;
  }
  const RY = 334;
  /** Izabrani parovi, po sedam u redu, sa zbirom ispod. */
  const result = (title, list, look = () => "found") => [label("rt", 14, RY - 12, title), ...list.map((p, i) => mark.cell("p" + i, 14 + (i % 7) * 105, RY + Math.floor(i / 7) * 58, 99, 28, show(p), { size: 13, sub: `zbir ${p.s}`, state: look(p, i) }))];
  const lines = (rows, y = 90) => rows.map((t, i) => mark.text("n" + i, PX, y + i * 28, t, { size: 15, cls: i ? "" : "strong" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Zbirovi svih parova čine tabelu koja raste", height: H,
    lead: "Data su dva uređena niza. Par uzima po jedan broj iz svakog. Od svih mogućih parova treba vratiti <b>k sa najmanjim zbirom</b>.",
    frames(input) {
      const { a, b, k } = input, all = cells(input), order = [...all].sort(byPlace), f = [], got = order.slice(0, k), border = got.at(-1).s, less = order.filter((p) => p.s < border), same = order.filter((p) => p.s === border), room = got.length - less.length;
      f.push({ kind: "plain", text: [`${a.length} · ${b.length} = ${pairs(all.length)}`], say: `Prvi niz je ispisan levo, a drugi gore. Polje u preseku je zbir ta dva broja, pa svaki par ima svoje polje. Ukupno ih je ${all.length}.` });
      f.push({ kind: "lines", text: ["zbir raste nadesno", "i raste nadole"], say: "Nizovi su uređeni, pa zbirovi rastu i nadesno i nadole. Najmanji je zato uvek gore levo. Za ostale se ne zna redosled: sledeći može da bude desno ili dole." });
      f.push({ kind: "less", border, text: [`zbir manji od ${border}: ${less.length}`], say: less.length ? `${pairs(less.length)[0].toUpperCase()}${pairs(less.length).slice(1)} ${plural(less.length, "ima", "imaju", "ima")} zbir manji od ${border}, i ${plural(less.length, "ulazi", "ulaze", "ulazi")} u odgovor. Par iz istih brojeva, uzetih sa različitih mesta, računa se kao poseban par.` : `Od ${border} nema manjeg zbira.` });
      f.push({ kind: "same", border, text: [`zbir manji od ${border}: ${less.length}`, `zbir jednak ${border}: ${same.length}`, `ostalo mesta: ${room}`], say: same.length > room ? `Sledeći zbir je ${border}, i ${plural(same.length, "ima", "imaju", "ima")} ga ${pairs(same.length)}, a mesta je ostalo ${room}. Svejedno je koji će ući: zadatak prihvata bilo koji izbor među jednakima.` : `Sa zbirom ${border} ${plural(same.length, "je", "su", "je")} ${pairs(same.length)}, ${same.length === 1 ? "i on takođe staje" : "i svi staju"}.` });
      f.push({ kind: "done", got, answer: answer(got), text: [act(got.length, "vraća se", "vraćaju se")], say: `${k > all.length ? `Traženo je ${k}, a parova ima samo ${all.length}. Tada se vraćaju svi, i to nije greška. ` : ""}Jedan ispravan odgovor je na slici. Rešenja mogu da vrate različite parove, ali su im <b>zbirovi uvek isti</b>.` });
      return f;
    },
    draw(f, input) {
      const inGot = new Set((f.got ?? []).map(key));
      const look = { plain: () => "idle", lines: (p) => (p.i === 0 || p.j === 0 ? "active" : "idle"), less: (p) => (p.s < f.border ? "found" : "idle"), same: (p) => (p.s < f.border ? "found" : p.s === f.border ? "compare" : "idle"), done: (p) => (inGot.has(key(p)) ? "found" : "dim") }[f.kind];
      return [...head(input.k), ...grid(input, look), ...lines(f.text), ...(f.got ? result("jedan ispravan odgovor", f.got) : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Nizovi su uređeni od manjeg ka većem. Od svakog para (broj iz prvog, broj iz drugog) gleda se zbir, i vraća se k parova sa najmanjim zbirom:</p>
        <pre>nums1 = [1, 7, 11], nums2 = [2, 4, 6], k = 3   ->  [1,2] [1,4] [1,6]
nums1 = [1, 1, 2],  nums2 = [1, 2, 3], k = 2   ->  [1,1] [1,1]</pre>
        <p>U drugom primeru je par [1,1] dvaput, jer prvi niz ima dve jedinice. Svaka gradi svoj par.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Svaki niz ima od 1 do 100.000 brojeva, između −10⁹ i 10⁹.</li>
        <li>k je od 1 do 10.000.</li>
        <li>Novija verzija teksta kaže i da k nije veće od broja parova. Starija nije, pa rešenja ovde rade i tada: vrate sve parove.</li></ul>
        <p>Parova može da bude deset milijardi, a traži se najviše deset hiljada. Rešenje ne sme ni da ih nabroji.</p>`],
      ["Koji se odgovor prihvata", `<p>Kad više parova ima isti zbir kao poslednji koji staje, izbor među njima je slobodan. Zato testovi ovde ne porede odgovor sa jednim spiskom. Proveravaju da su zbirovi baš k najmanjih, i da nijedan par nije uzet više puta nego što postoji. Rešenja parove vraćaju od najmanjeg zbira, iako nije sigurno da se to zahteva.</p>`],
      ["Zamka: dva pokazivača", `<p>Primamljivo je krenuti od početka oba niza i stalno pomerati pokazivač kod kog je sledeći zbir manji. Tako se pređe samo jedan put kroz tabelu, a najmanji zbirovi čine <b>oblast</b> uz gornji levi ugao, a ne put. U početnom primeru već u drugom koraku dva para imaju zbir −2, jedan desno i jedan dole. Koji god se izabere, drugi je za takav prolaz izgubljen.</p>`],
      ["Zamka: zbir i i32", `<p>Po ograničenjima je zbir najviše 2 · 10⁹, a ${code("i32")} ide do 2.147.483.647, pa jedva staje. Rešenja ga ipak računaju kao ${code("i64")}. Razlika dva takva zbira, koja treba pretrazi po zbiru, više ne staje, a prvi veći ulaz bi pokvario i sam zbir.</p>`],
    ],
  };

  // ---------- 1. svi parovi ----------
  const brute = {
    id: "svi_parovi", tab: "1. Svi parovi", name: "Svi parovi", file: "brute_force", title: "Napravi sve, pa izdvoji k najmanjih", height: H,
    time: "O(m · n + k log k)", space: "O(m · n)",
    lead: "Izračunaju se svi zbirovi. Zatim se spisak podeli tako da k najmanjih bude napred, i samo se taj deo uredi.",
    pro: "Najbliže tekstu zadatka, a kad se traže skoro svi parovi, nije sporije od ostalih", con: "Za najveće nizove bi pravilo deset milijardi parova",
    why: [["Prednost", "Ne koristi uređenost, pa služi za proveru ostalih."], ["Mana", "Posao zavisi od dužine nizova, a ne od k."]],
    frames(input) {
      const { a, b, k } = input, order = cells(input).sort(bySum), got = order.slice(0, k), f = [], total = a.length * b.length, cut = k < total;
      f.push({ row: -1, hl: ["let mut all = Vec::with_capacity(nums1.len() * nums2.len());"], say: `Odmah se zauzima mesto za sve parove, ${a.length} · ${b.length} = ${total}.` });
      a.forEach((x, i) => f.push({ row: i, hl: ["all.push((i64::from(a) + i64::from(b), a, b));"], say: i === 0 ? `Broj ${x} se spaja sa svakim iz drugog niza. Uz zbir se pamte i oba broja, jer se vraćaju oni, a ne zbir.` : `Broj ${x}: još ${pairs(b.length)}.${i === 1 && b.length > 1 && total > k ? ` Zbir ${x + b.at(-1)} na kraju reda se računa iako je veliki, jer se ovde ne pita šta može da se preskoči.` : ""}` }));
      if (cut) f.push({ row: a.length, got, hl: ["all.select_nth_unstable(k);", "all.truncate(k);"], say: `Podela oko mesta ${k} stavi ${k} najmanjih napred, bez reda među njima. Ostatak, ${pairs(total - k)}, odbacuje se. ${order[k].s === got.at(-1).s ? `Zbir ${got.at(-1).s} postoji i među izabranima i među odbačenima. To je dozvoljeno.` : ""}` });
      f.push({ row: a.length, got, done: true, answer: answer(got), hl: ["all.sort_unstable();", "all.into_iter().map(|(_, a, b)| vec![a, b]).collect()"], say: `${cut ? "Uređuje se samo ono što je ostalo" : `Parova nema više od ${k}, pa se ništa ne odbacuje, i uređuju se svi`}. Zbir se izostavi, i ${act(got.length, "vraća se", "vraćaju se")}. ${made(total)}.` });
      return f;
    },
    draw(f, input) {
      const inGot = new Set((f.got ?? []).map(key));
      return [...head(input.k, `napravljeno parova: ${Math.min(input.a.length, f.row + 1) * input.b.length}`), ...grid(input, (p) => (f.got ? (inGot.has(key(p)) ? "found" : "dim") : p.i === f.row ? "active" : p.i < f.row ? "seen" : "idle"), (p) => p.i <= f.row), ...(f.done ? result("odgovor, po zbiru", f.got) : [])];
    },
    article: [
      ["Ideja", `<p>Kad se napravi spisak svih parova, ostaje poznato pitanje: k najmanjih iz niza. To rešava ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}, koji ne uređuje ono što će ionako biti odbačeno. Sve skupa je ${concept("gruba-sila", "gruba sila")} sa pažljivim krajem.</p>`],
      ["Zašto je tačno", `<p>Nijedan par nije izostavljen, a podela garantuje da nijedan od prvih k nema veći zbir od nekog iza njih. Kad na granici ima jednakih, deo njih ostaje napolju, a to zadatak dozvoljava.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n + k log k)</b>: pravljenje i podela su linearni po broju parova, a uređuje se samo k. <b>Memorija, O(m · n).</b> Jedan član zauzima 16 bajtova. Dva niza od po 1.000 brojeva već daju 16 MB, a najveći dozvoljeni 160 GB, pa se tu rešenje ne može ni pokrenuti.</p>`],
      ["Zamka: podela kad je k preveliko", `<p>${code("select_nth_unstable(k)")} traži da mesto k postoji. Kad je k jednako broju parova ili veće, program bi se prekinuo. Zato poziv stoji iza provere ${code("k < all.len()")}.</p>`],
      ["Detalji u Rustu", `<ul><li>Torka se poredi redom po članovima, pa je zbir na prvom mestu i sve metode rade bez posebnog ključa.</li>
        <li>${concept("truncate", "truncate")} skrati spisak na k, a memoriju ne vraća.</li>
        <li>${concept("i64-from", "i64::from")} proširi oba broja pre sabiranja. Posle sabiranja bi bilo kasno.</li></ul>`],
    ],
  };

  // ---------- 2. kandidati ----------
  const near = {
    id: "kandidati", tab: "2. Samo kandidati", name: "Samo kandidati", file: "candidates", title: "Par koji ima k boljih ispred sebe ne pravi se", height: H, technique: ["Pruning", "Quickselect"],
    time: "O(k log k)", space: "O(k log k)",
    lead: "Ispred para u redu i i koloni j sigurno stoji ceo pravougaonik levo i iznad njega. Kad ih je tu već k, par nije potreban, i to se zna i bez računanja zbira.",
    pro: "Bez gomile i bez pretrage: dve kratke petlje, a zatim isto kao gruba sila", con: "Pravi oko ln k puta više parova nego što treba, i sve ih drži u memoriji",
    why: [["Prednost", "Šta se pravi zavisi samo od mesta, nikad od brojeva."], ["Mana", "Baš zato ne ume da stane ranije kad su brojevi povoljni."]],
    frames(input) {
      const { a, b, k } = input, all = cells(input), inside = (p) => (p.i + 1) * (p.j + 1) <= k, out = all.find((p) => !inside(p) && p.i > 0 && p.j > 0) ?? all.find((p) => !inside(p)), f = [], cand = all.filter(inside), order = [...cand].sort(bySum), got = order.slice(0, k), hlRow = ["for &b in nums2.iter().take(k / (i + 1)) {", "near.push((i64::from(a) + i64::from(b), a, b));"];
      f.push({ kind: "start", text: [`parova: ${all.length}`], hl: ["let mut near = Vec::new();"], say: `Zbirovi još nisu izračunati. Pitanje je koji od ${all.length} ${plural(all.length, "para", "para", "parova")} uopšte ${all.length === 1 ? "može" : "mogu"} da budu među ${k} najmanjih.` });
      if (out) f.push({ kind: "rect", out, text: [spot(out.i, out.j), `do njega: ${out.i + 1} · ${out.j + 1} = ${(out.i + 1) * (out.j + 1)}`, `prema k = ${k}`], hl: ["for &b in nums2.iter().take(k / (i + 1)) {"], say: `Uzmi polje: ${spot(out.i, out.j)}. U pravougaoniku do njega ima ${out.i + 1} · ${out.j + 1} = ${(out.i + 1) * (out.j + 1)} polja, i nijedno nema veći zbir od njega. Ispred njega je dakle bar ${pairs((out.i + 1) * (out.j + 1) - 1)}, pa ${k} parova može da se izabere i bez njega.` });
      else f.push({ kind: "rect", text: ["ništa ne otpada"], hl: ["for &b in nums2.iter().take(k / (i + 1)) {"], say: `Ceo pravougaonik do poslednjeg polja ima ${pairs(all.length)}, a to nije više od k = ${k}. Ovde su dakle svi parovi kandidati.` });
      let count = 0;
      a.forEach((x, i) => {
        if (i >= k) return;
        const w = Math.min(b.length, Math.floor(k / (i + 1)));
        count += w;
        f.push({ kind: "row", row: i, text: [`red ${i}: ${k} / ${i + 1} = ${Math.floor(k / (i + 1))}`, `kandidata: ${count}`], hl: hlRow, say: `Red ${i}: ${i ? `${k} / ${i + 1} je ${Math.floor(k / (i + 1))}` : `u prvom redu ih je dozvoljeno ${k}`}${Math.floor(k / (i + 1)) > b.length ? `, ali kolona ima samo ${b.length}` : ""}. ${act(w, "Pravi se", "Prave se")}.` });
      });
      if (k < cand.length) f.push({ kind: "cut", got, text: [`od ${cand.length} ostaje ${k}`], hl: ["near.select_nth_unstable(k);", "near.truncate(k);"], say: `Od ${pairs(cand.length)} izdvaja se ${k} najmanjih, istom podelom kao kod grube sile.` });
      f.push({ kind: "done", got, answer: answer(got), text: [`napravljeno: ${cand.length} od ${all.length}`], hl: ["near.sort_unstable();", "near.into_iter().map(|(_, a, b)| vec![a, b]).collect()"], say: `Izabrani se urede po zbiru. ${made(cand.length)} od ${all.length}. ${cand.length < all.length ? "Na ovako maloj tabeli je ušteda mala, ali broj kandidata zavisi samo od k, koliko god nizovi bili dugački." : ""}` });
      return f;
    },
    draw(f, input) {
      const inside = (p) => (p.i + 1) * (p.j + 1) <= input.k, inGot = new Set((f.got ?? []).map(key)), upTo = f.kind === "row" ? f.row : f.got ? 99 : -1;
      const look = { start: () => "idle", rect: (p) => (!f.out ? "seen" : p.i === f.out.i && p.j === f.out.j ? "active" : p.i <= f.out.i && p.j <= f.out.j ? "compare" : "idle"), row: (p) => (!inside(p) ? (p.i <= f.row ? "dim" : "idle") : p.i === f.row ? "active" : p.i < f.row ? "seen" : "idle"), cut: (p) => (inGot.has(key(p)) ? "found" : inside(p) ? "seen" : "dim"), done: (p) => (inGot.has(key(p)) ? "found" : "dim") }[f.kind];
      return [...head(input.k), ...grid(input, look, (p) => inside(p) && p.i <= upTo), ...lines(f.text), ...(f.kind === "done" ? result("odgovor, po zbiru", f.got) : [])];
    },
    article: [
      ["Ideja", `<p>Gruba sila greši samo u tome što pravi i beznadežne parove. Koji su takvi, vidi se po mestu. Par (i, j) je poslednji u pravougaoniku od (i + 1)(j + 1) parova, a zbir u njemu raste i nadesno i nadole. Ako je taj broj veći od k, ispred para ih je bar k. ${concept("odsecanje", "Odsecanje")} se ovde radi unapred, i bez ijednog zbira.</p>`],
      ["Zašto je tačno, i kad ima jednakih", `<p>Dogovori se da od dva para sa istim zbirom prednost ima onaj iz ranijeg reda, a u istom redu iz ranije kolone. Tada su u pravougaoniku svi osim poslednjeg <b>strogo</b> ispred njega. Prvih k po tom dogovoru zato zadovoljava (i + 1)(j + 1) ≤ k, dakle svi su među kandidatima. Bilo kojih k najmanjih iz spiska ima iste zbirove kao oni.</p>`],
      ["Koliko je kandidata", `<p>U redu i ih je najviše k / (i + 1), pa je ukupno najviše k · (1 + 1/2 + 1/3 + ... + 1/k), što je oko k · ln k. Za k = 10.000 je to 93.668, umesto deset milijardi. Dužina nizova se u tom računu i ne pominje. Isti zbir se javlja kod ${concept("sito", "sita")} i kod prebrojavanja delilaca.</p>`],
      ["Složenost", `<p><b>Vreme, O(k log k)</b>: toliko je kandidata, podela ih prođe linearno, a uređuje se samo k. <b>Memorija, O(k log k)</b>, za k = 10.000 oko 1,5 MB.</p>`],
      ["Zamke", `<ul><li><b>Deljenje je celobrojno, i to je tačno ono što treba.</b> Uslov (i + 1)(j + 1) ≤ k znači da je j + 1 najviše ⌊k / (i + 1)⌋.</li>
        <li><b>Kvadrat k × k nije dovoljno malo.</b> Česta skraćena verzija uzme prvih k iz oba niza i napravi sve parove. Za k = 10.000 je to i dalje sto miliona.</li></ul>`],
      ["Detalji u Rustu", `<p>${concept("take", "take")} ume da dobije i više nego što ima članova, i tada samo stane na kraju. Zato nema posebne provere dužine nizova. ${code("take(k)")} na spoljnoj petlji zaustavlja redove u kojima bi k / (i + 1) bilo nula.</p>`],
    ],
  };

  // ---------- 3. gomila ----------
  const heapScene = {
    id: "gomila", tab: "3. Gomila", name: "Gomila", file: "heap", title: "Iz svakog otvorenog reda čeka samo prvi neuzet par", height: H, best: true, technique: ["Merging sorted arrays"],
    time: "O(k log k)", space: "O(k)",
    lead: "Redovi tabele su uređeni nizovi, pa se spajaju dok ne izađe k parova. Red ispod se otvara tek kad mu iznad bude uzet prvi par.",
    pro: "Pravi samo parove koji su stvarno blizu odgovora, i vraća ih već uređene", con: "Kad svaki uzet par otvori nov red, gomila naraste i prednost se izgubi",
    why: [["Zašto ovo", "Posao zavisi samo od k, a memorije treba najmanje."], ["Ključ", "Najmanji neuzet par je uvek u gomili."]],
    frames(input) {
      const { a, b, k } = input, m = a.length, n = b.length, f = [], taken = [], at = (i, j) => ({ i, j, a: a[i], b: b[j], s: a[i] + b[j] });
      let heap = [at(0, 0)], opened = false, slid = false, ended = false, tied = false;
      const snap = (o) => f.push({ heap: [...heap].sort(byPlace), taken: [...taken], ...o });
      snap({ hl: ["let mut heap = BinaryHeap::from([entry(0, 0)]);"], say: `Najmanji zbir je sigurno prvi sa prvim, ${a[0]} + ${b[0] < 0 ? `(${b[0]})` : b[0]} = ${a[0] + b[0]}. Na početku je u gomili samo taj par.` });
      while (taken.length < k && heap.length) {
        heap.sort(byPlace);
        const p = heap.shift(), more = p.j + 1 < n, open = p.j === 0 && p.i + 1 < m, tie = heap[0]?.s === p.s, hl = ["pairs.push(vec![nums1[i], nums2[j]]);"];
        taken.push(p);
        if (more) { heap.push(at(p.i, p.j + 1)); hl.push("*top = entry(i, j + 1);"); } else hl.push("PeekMut::pop(top);");
        if (open) { heap.push(at(p.i + 1, 0)); hl.push("heap.push(entry(i + 1, 0));"); }
        const next = more ? (slid ? `Menja ga zbir ${p.a + b[p.j + 1]} iz istog reda.` : `Njegovo mesto u gomili zauzima sledeći iz istog reda, sa zbirom ${p.a + b[p.j + 1]}.`) : ended ? `Red ${p.i} je potrošen.` : `U redu ${p.i} više nema parova, pa je gomila manja za jedan.`;
        const below = open ? (opened ? ` Otvara se red ${p.i + 1}, sa zbirom ${a[p.i + 1] + b[0]}.` : ` Uz to se otvara red ${p.i + 1}: njegov prvi zbir, ${a[p.i + 1] + b[0]}, nije manji od upravo uzetog, pa ranije nije ni bio potreban.`) : "";
        const equal = tie && !tied ? ` Isti zbir ima i sledeći u gomili. Prednost ima raniji red, a bio bi ispravan i obrnut izbor.` : "";
        tied ||= tie; slid ||= more; ended ||= !more; opened ||= open;
        snap({ at: p, hl, say: `Uzima se ${show(p)}, zbir ${p.s}. ${next}${below}${equal}` });
      }
      const out = taken.length < k;
      snap({ done: true, answer: answer(taken), hl: [out ? "let Some(mut top) = heap.peek_mut() else {" : "while pairs.len() < k {"], say: `${out ? `Gomila je prazna, a ${act(taken.length, "uzet je", "uzeta su", "uzeto je")}. Traženo je ${k}, ali više ih nema, pa se vraća to što postoji.` : `${act(k, "Uzet je", "Uzeta su", "Uzeto je")}, i posao je gotov.`} Izračunato je ${taken.length + heap.length} od ${m * n} zbirova, a parovi su izašli već uređeni.` });
      return f;
    },
    draw(f, input) {
      const took = new Set(f.taken.map(key)), waits = new Set(f.heap.map(key));
      return [...head(input.k, `uzeto: ${f.taken.length}`), ...grid(input, (p) => (f.done ? (took.has(key(p)) ? "found" : "dim") : f.at && key(f.at) === key(p) ? "active" : waits.has(key(p)) ? "compare" : took.has(key(p)) ? "seen" : "idle"), (p) => took.has(key(p)) || waits.has(key(p))),
        label("ht", PX, 66, f.heap.length ? "gomila, najmanji zbir napred" : "gomila je prazna"),
        ...f.heap.map((p, i) => mark.cell(`h${p.i}`, PX, 78 + i * 34, 270, 28, `${p.s}  (${spot(p.i, p.j)})`, { size: 14, state: f.done ? "dim" : "compare" })),
        ...result("uzeti parovi", f.taken, (p) => (f.done ? "found" : f.at === p ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `<p>Svaki red tabele zbirova je uređen niz, a traži se početak njihovog spoja. To je ${concept("spajanje-sortiranih-nizova", "spajanje uređenih nizova")}, kao u zadatku ${problem("0023", "merge_k_lists", "hip", "Merge k Sorted Lists")}, samo se staje posle k članova. Tabela se nigde ne pravi: par je dovoljno zapamtiti kao dva broja, red i kolonu.</p>`],
      ["Zašto je najmanji neuzet uvek u gomili", `<p>Uzmi bilo koji neuzet par:</p>
        <ul><li>ako je njegov red otvoren, u gomili je prvi neuzet iz tog reda. On stoji levo od njega, ili je baš on, pa mu zbir nije veći;</li>
        <li>ako red nije otvoren, u gomili je prvi par poslednjeg otvorenog reda. Da je uzet, otvorio bi se sledeći. On je levo i iznad, pa mu zbir opet nije veći.</li></ul>
        <p>Vrh gomile je zato najmanji od svih preostalih, a ne samo od onih koji su u njoj.</p>`],
      ["Zašto nijedan par ne uđe dvaput", `<p>U polje (i, j) za j > 0 stiže se samo iz (i, j − 1), a u (i, 0) samo iz (i − 1, 0). Svako polje ima jedan jedini ulaz, pa ne treba pamtiti šta je već viđeno.</p>
        <p>Česta druga verzija iz (i, j) uvek dodaje i desnog i donjeg suseda. Tada u (1, 1) vode dva puta, i mora da se vodi ${concept("hashset", "skup viđenih")}, što je dodatni posao i memorija za svaki par.</p>`],
      ["Složenost", `<p><b>Vreme, O(k log k)</b>: k puta se menja vrh, i najviše k puta dodaje red, a gomila nema više od k članova. Obično je mnogo manja: novi red se otvara samo kad se uzme par iz prve kolone, a većina uzetih parova je desno od nje. <b>Memorija, O(k).</b> Dužina nizova ne utiče ni na jedno.</p>`],
      ["Kad je najsporije", `<p>Ako je prvi niz gust, a drugi redak, najmanji zbirovi su svi u prvoj koloni. Svaki uzet par tada otvori nov red, i gomila naraste do k. Zamena nizova bi pomogla: parovi bi bili u prvom redu, i gomila bi imala dva člana. Unapred se to može samo naslutiti, poređenjem prvih koraka u oba niza, pa ovde nije urađeno.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("binaryheap", "BinaryHeap")} na vrhu drži najveći, a ${concept("reverse", "Reverse")} to okreće. Torka se poredi po zbiru, pa po redu, pa po koloni.</li>
        <li>${code("peek_mut")} daje vrh koji sme da se izmeni. Kad ${code("top")} nestane, gomila se jednom sredi. Skidanje pa dodavanje bi je sredilo dvaput.</li>
        <li>${code("drop(top)")} je obavezan: dok ${code("top")} postoji, gomila je pozajmljena i ${code("heap.push")} se ne bi preveo.</li>
        <li>${concept("let-else", "let ... else")} pokriva k veće od broja parova: prazna gomila prekida petlju.</li></ul>`],
    ],
  };

  // ---------- 4. pretraga po zbiru ----------
  const box = (k, i, name, v, state) => [label(k + "l", PX + i * 112 + 48, 66, name, { anchor: "middle" }), mark.cell(k, PX + i * 112, 76, 96, 38, v, { size: 17, state })];
  const search = {
    id: "po_zbiru", tab: "4. Pretraga po zbiru", name: "Pretraga po zbiru", file: "sum_search", title: "Nađi granični zbir, pa pokupi parove do njega", height: H, technique: ["Binary search on the answer", "Staircase search"],
    time: "O(k log k + k log W)", space: "O(k)",
    lead: "Koliko parova ima zbir do x može da se prebroji bez nabrajanja. Polovljenjem se tako nađe zbir k-tog para. Ko je ispod te granice, sigurno ulazi.",
    pro: "Granicu nađe bez ijednog zapisanog para, pa je najbolje kad treba samo ona", con: "Posle pretrage ipak mora da pokupi i uredi k parova, dakle radi dva posla",
    why: [["Prednost", "Prebrojavanje ima najviše dva poteza po redu i koloni."], ["Mana", "Desetine prolaza pre nego što se zapiše prvi par."]],
    frames(input) {
      const { a, b } = input, all = cells(input), k = Math.min(input.k, all.length), f = [], sums = all.map((p) => p.s), count = (x) => a.map((v) => b.filter((w) => v + w <= x).length);
      const rows = a.slice(0, k), cols = b.slice(0, k), here = all.filter((p) => p.i < rows.length && p.j < cols.length).map((p) => p.s);
      const trim = (list) => list.map((w, i) => (i < rows.length ? Math.min(w, cols.length) : 0));
      let low = Math.min(...sums), high = Math.max(...here), first = true;
      const snap = (o) => f.push({ low, high, ...o });
      snap({ fresh: "both", text: [], hl: ["let mut low = sum(rows[0], columns[0]);", "let mut high = sum(rows[rows.len() - 1], columns[columns.len() - 1]);"], say: `${input.k > all.length ? `Parova ima samo ${all.length}, pa se k smanjuje na toliko. ` : ""}Najmanji zbir je ${low}, a najveći ${high}${here.length < all.length ? ` (gleda se samo prvih ${k} iz svakog niza)` : ""}. ${low === high ? "Isti su, pa je granica odmah poznata." : `Zbir ${k}. para po veličini je između njih.`}` });
      while (low < high) {
        const middle = low + Math.floor((high - low) / 2), widths = trim(count(middle)), total = widths.reduce((x, y) => x + y, 0), below = Math.max(...here.filter((s) => s <= middle)), above = Math.min(...here.filter((s) => s > middle)), enough = total >= k;
        snap({ middle, widths, fresh: "middle", text: [`zbir do ${middle}: ${total}`], hl: ["let middle = low + (high - low) / 2;", "total += width;"], say: first ? `Sredina je ${middle}. Po redovima, zbir do ${middle} ${rows.length === 1 ? "ima" : "imaju"}: ${widths.slice(0, rows.length).join(", ")}, ukupno ${total}. Širina se odozgo nadole samo smanjuje, pa se za sve redove zajedno napravi najviše ${rows.length + cols.length} koraka.` : `Sredina između ${low} i ${high} je ${middle}. Zbir do ${middle} ${plural(total, "ima", "imaju", "ima")} ${pairs(total)}.` });
        first = false;
        [low, high] = enough ? [low, below] : [above, high];
        snap({ fresh: enough ? "high" : "low", text: [`zbir do ${middle}: ${total}`, `treba bar ${k}`, enough ? `najveći do ${middle}: ${below}` : `najmanji iznad ${middle}: ${above}`], hl: [enough ? "high = below;" : "low = above;"], say: enough ? `To je dovoljno za ${k}, pa granica nije iznad ${middle}. Najveći zbir koji postoji do ${middle} je ${below}, i on je nova gornja granica.` : `To je manje od ${k}, pa je granica iznad ${middle}. Prvi veći zbir koji postoji je ${above}.` });
      }
      const mine = all.filter((p) => p.i < rows.length && p.j < cols.length), less = mine.filter((p) => p.s < low).sort(bySum), equal = mine.filter((p) => p.s === low), rest = k - less.length, got = [...less, ...equal.slice(0, rest)];
      snap({ fresh: "border", got: less, text: [`granični zbir: ${low}`, `ispod njega: ${less.length}`], hl: ["let below = columns.partition_point(|&b| sum(a, b) < low);", "chosen.extend(columns[..below]"], say: `Granični zbir je ${low}. ${less.length ? `Ispod njega ${plural(less.length, "je", "su", "je")} ${pairs(less.length)}, manje od ${k}, pa ${plural(less.length, "ulazi", "ulaze svi", "ulaze svi")}.` : "Ispod njega nema nijednog para."}` });
      snap({ fresh: "border", got, equal, text: [`granični zbir: ${low}`, `na granici: ${equal.length}`, `uzima se: ${rest}`], hl: ["equal.take(room)", "chosen.extend(on_border.into_iter().take(rest));"], say: `Do ${k} ${plural(rest, "nedostaje", "nedostaju", "nedostaje")} još ${rest}, a sa zbirom baš ${low} ih ima ${equal.length}. ${equal.length > rest ? "Uzimaju se redom kojim su nađeni, a ostali se ne vraćaju." : "Uzimaju se svi."}` });
      snap({ fresh: "done", got, answer: answer(got), text: [`granični zbir: ${low}`], hl: ["chosen.into_iter().map(|(_, a, b)| vec![a, b]).collect()"], say: `${act(got.length, "Vraća se", "Vraćaju se")}. ${less.length ? "Oni ispod granice su pre toga uređeni, a oni na njoj idu na kraj." : "Svi imaju isti zbir, pa nema šta da se uređuje."}` });
      return f;
    },
    draw(f, input) {
      const inGot = new Set((f.got ?? []).map(key)), inEqual = new Set((f.equal ?? []).map(key)), on = (name) => (f.fresh === name || (f.fresh === "both" && name !== "middle") ? "active" : "idle");
      const boxes = f.got ? [] : [...box("low", 0, "low", f.low, on("low")), ...(f.middle == null ? [] : box("mid", 1, "middle", f.middle, on("middle"))), ...box("high", 2, "high", f.high, on("high"))];
      return [...head(input.k), ...grid(input, (p) => (f.got ? (inGot.has(key(p)) ? "found" : inEqual.has(key(p)) ? "compare" : "dim") : f.widths ? (p.j < f.widths[p.i] ? "seen" : "idle") : p.s < f.low || p.s > f.high ? "dim" : p.s === f.low || p.s === f.high ? "active" : "idle")),
        ...boxes, ...lines(f.text, f.got ? 90 : 152), ...(f.got ? result(f.fresh === "done" ? "odgovor, po zbiru" : "pokupljeni parovi", f.got) : [])];
    },
    article: [
      ["Ideja", `<p>Ako se zna zbir k-tog para, odgovor se samo pokupi: svi parovi ispod tog zbira, i dovoljno njih na njemu. Granica se nađe ${concept("pretraga-po-odgovoru", "pretragom po odgovoru")}, isto kao u zadatku ${problem("0378", "kth_smallest_element_in_a_sorted_matrix", "po_vrednosti", "Kth Smallest Element in a Sorted Matrix")}, gde je i detaljan dokaz.</p>`],
      ["Prebrojavanje bez nabrajanja", `<p>U redu i zbir do x imaju prvih nekoliko kolona. U sledećem redu ih ne može biti više, jer su zbirovi ispod veći. Zato se širina ne traži ispočetka, nego se nastavlja od prethodne, a kad padne na nulu, ostali redovi se preskaču. To je ${concept("stepenicasta-pretraga", "stepeničasta pretraga")}. Od svakog niza je dovoljno prvih k brojeva: ispred para iz dalje kolone već u istom redu stoji k drugih.</p>`],
      ["Zašto je tačno", `<p>${code("low")} i ${code("high")} su uvek zbirovi koji postoje, a zbir k-tog para je stalno između njih. Kad se sretnu, to je granica. Parova sa manjim zbirom ima manje od k, inače bi k-ti bio među njima. Parova do granice, zajedno sa njom, ima bar k. Zato svi ispod ulaze, i uvek ima čime da se dopuni.</p>`],
      ["Zamka: jednaki na granici", `<p>Ko jednostavno pokupi sve parove sa zbirom do granice, može da vrati mnogo više od k, a kod jednakih brojeva i svih deset milijardi. Zato se parovi na granici skupljaju odvojeno, i najviše k njih. Oni ispod granice moraju da imaju prednost: dopuna dolazi tek kad se svi redovi pregledaju.</p>`],
      ["Složenost", `<p><b>Vreme, O(k log k + k log W)</b>, gde je W razlika između najvećeg i najmanjeg zbira. Ona može da bude 4 · 10⁹, pa je krugova najviše 32, a svaki ima do 2k koraka. Na to dolazi uređivanje k parova. <b>Memorija, O(k).</b></p>`],
      ["Detalji u Rustu", `<ul><li>Granice su ${code("i64")}, jer razlika dva zbira ne staje u ${code("i32")}.</li>
        <li>${concept("partition-point", "partition_point")} u svakom redu nađe prvu kolonu na granici, a ${concept("take-while", "take_while")} od nje ide samo kroz jednake.</li>
        <li>Zbir računa mala funkcija ${code("sum")} unutar rešenja, da se širenje na ${code("i64")} ne zaboravi ni na jednom mestu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 373, title: "Find K Pairs with Smallest Sums", difficulty: "Srednje", url: "https://leetcode.com/problems/find-k-pairs-with-smallest-sums/",
    meta: {
      date: "2026-12-30",
      card: "najveci-k",
      summary: "Od svih parova iz dva uređena niza vrati k sa najmanjim zbirom, a da se parovi ne nabroje svi.",
      topics: ["Array", "Sorting"],
      techniques: ["Binary search on the answer", "Brute force", "Merging sorted arrays", "Pruning", "Quickselect", "Staircase search"],
      structures: ["BinaryHeap", "Vec"],
      rust: ["BinaryHeap", "i64::from", "let else", "partition_point", "Reverse", "take", "take_while", "truncate"],
    },
    input: {
      fields: [{ id: "nums1", label: "nums1", size: 20 }, { id: "nums2", label: "nums2", size: 20 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Tri ista zbira na granici", values: { nums1: "-3 0 0 4 9", nums2: "-2 1 2 7 20", k: "8" } },
        { label: "LeetCode 1", values: { nums1: "1 7 11", nums2: "2 4 6", k: "3" } },
        { label: "LeetCode 2", values: { nums1: "1 1 2", nums2: "1 2 3", k: "2" } },
        { label: "k veće od broja parova", values: { nums1: "1 2", nums2: "3", k: "3" } },
        { label: "Sve iz prve kolone", values: { nums1: "1 2 3 4 5", nums2: "0 10 20 30", k: "5" } },
        { label: "Sve iz prvog reda", values: { nums1: "0 10 20 30", nums2: "1 2 3 4 5 6", k: "6" } },
        { label: "Svi jednaki", values: { nums1: "4 4 4 4", nums2: "-4 -4 -4 -4", k: "7" } },
      ],
      parse(q) {
        const nums = (name, top) => {
          const list = q[name].replace(/−/g, "-").replace(/[[\]]/g, "").split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d{1,2}$/.test(t)) throw new Error(`${name}: „${t}“ nije ceo broj od -99 do 99.`); return +t || 0; });
          if (!list.length || list.length > top) throw new Error(`${name}: za prikaz treba od 1 do ${top} brojeva.`);
          if (list.some((v, i) => i && v < list[i - 1])) throw new Error(`${name}: niz mora da raste.`);
          return list;
        };
        const a = nums("nums1", MAX_M), b = nums("nums2", MAX_N), k = +q.k;
        if (!/^\d{1,2}$/.test(q.k.trim()) || k < 1 || k > MAX_K) throw new Error(`k: za prikaz treba ceo broj od 1 do ${MAX_K}.`);
        return { a, b, k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), side = (top) => { const span = [1, 4, 12, 199][r(4)]; return Array.from({ length: 1 + r(top) }, () => r(span) - (span >> 1)).sort((x, y) => x - y); };
        return { a: side(MAX_M), b: side(MAX_N), k: 1 + r(MAX_K) };
      },
      /** Osobina, a ne jedan odgovor: zbirovi su k najmanjih, i nijedan par nije uzet više puta nego što postoji. */
      valid({ a, b, k }, ans) {
        const sums = a.flatMap((x) => b.map((y) => x + y)).sort((x, y) => x - y).slice(0, k), times = (list, v) => list.filter((x) => x === v).length;
        return ans.length === sums.length && ans.every(([x, y], i) => x + y === sums[i] && ans.filter((p) => p[0] === x && p[1] === y).length <= times(a, x) * times(b, y));
      },
    },
    scenes: [task, brute, near, heapScene, search],
    compare: {
      nLabel: "k",
      layouts: [["random", "slučajni nizovi"], ["column", "sve iz prve kolone"], ["row", "sve iz prvog reda"], ["square", "nizovi od √k, svi parovi"], ["equal", "svi brojevi isti"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Oba niza imaju po k brojeva, osim u rasporedu gde se traže svi parovi. Svaki poziv dobija druge nizove. U vreme ulazi i pravljenje k malih nizova za odgovor, jednako za sva rešenja. Gruba sila za k = 10.000 nije merena, jer bi zauzela 1,6 GB.",
      verdictTitle: "Izabrano: gomila",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, r = at("random", N), row = at("row", N), col = at("column", N), sq = at("square", N), mid = at("random", 1000);
        const names = { brute_force: "svi parovi", candidates: "kandidati", sum_search: "pretraga po zbiru" }, kinds = { random: "slučajni", column: "prva kolona", row: "prvi red", square: "svi parovi", equal: "isti brojevi" };
        const loses = Object.keys(kinds).map((l) => {
          const worse = bench[l].map((q) => [q, Object.keys(names).filter((n) => q[n] != null).reduce((p, n) => (q[n] < q[p] ? n : p))]).filter(([q, n]) => q.heap > q[n] * 1.05);
          return worse.length ? `<li>${kinds[l]}: ${worse.map(([q, n]) => `k = ${num(q.n)}, ${names[n]} ${t(q[n])} prema ${t(q.heap)}`).join("; ")}</li>` : "";
        }).join("");
        return `<p>Složenost poslednja tri rešenja je skoro ista, pa odlučuje merenje. Za k = ${num(N)} i slučajne nizove gomila traje ${t(r.heap)}, a uz to drži najviše k članova.</p>
        <ul><li><b>Zašto ne kandidati:</b> ${t(r.candidates)} za isti ulaz, ${x(r.candidates, r.heap)} puta duže, i sa više memorije. Kad je sve u prvom redu, odnos je ${x(row.candidates, row.heap)}, jer gomila tada ima dva člana, a kandidata je uvek jednako.</li>
        <li><b>Zašto ne pretraga po zbiru:</b> ${t(r.sum_search)}, ${x(r.sum_search, r.heap)} puta duže. Granicu nađe, ali parove tek onda mora da skupi i uredi.</li>
        <li><b>Zašto ne svi parovi:</b> već za k = 1.000 traje ${t(mid.brute_force)} prema ${t(mid.heap)}, a za duže nizove ne staje u memoriju.</li>
        <li><b>Najteži ulazi za gomilu:</b> kad je sve u prvoj koloni, naraste do k, pa za k = ${num(N)} traje ${t(col.heap)}, a kandidati ${t(col.candidates)}. Kad se traže svi parovi, to je ${t(sq.heap)}, a svi parovi odjednom ${t(sq.brute_force)}.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %, uz najbrže rešenje na tom mestu:${loses ? `<ul>${loses}</ul>` : " nigde."}</li>
        <li><b>Izmena vrha na licu mesta:</b> sa skidanjem pa dodavanjem isti slučajni ulaz traje ${t(r.pop_push)}, a kad se uz to svi redovi otvore odmah, ${t(r.all_rows)}.</li></ul>`;
      },
      article: [
        ["Koliko se parova uopšte napravi", `
          <table><thead><tr><th>rešenje</th><th>parova, za nizove od po 100.000 i k = 10.000</th><th>od čega zavisi</th></tr></thead><tbody>
          <tr><td>svi parovi</td><td>10.000.000.000</td><td>od dužine nizova</td></tr>
          <tr><td>kandidati</td><td>93.668</td><td>samo od k</td></tr>
          <tr><td>gomila</td><td>do 20.000</td><td>od k, i malo od rasporeda</td></tr>
          <tr><td>pretraga po zbiru</td><td>do 20.000 zapisanih, uz do 640.000 koraka brojanja</td><td>od k i od raspona zbirova</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Prvih k, a k je mnogo manje od svega:</b> gomila. Može i da se nastavi: ko posle zatraži još, dobija ih bez ponavljanja posla.</li>
          <li><b>Treba samo granica</b>, na primer koliki je k-ti najmanji zbir, bez parova: pretraga po zbiru, bez skupljanja na kraju.</li>
          <li><b>Kratki spiskovi:</b> svi parovi, pa izbor. Kod se lako čita, a razlika se ne primeti.</li>
          <li><b>Zbir nije zbir</b>, nego neka druga ocena, na primer cena sa popustom: sva rešenja osim prvog traže da ocena raste i po jednom i po drugom članu. Kad to ne važi, ostaje prvo.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0378", "kth_smallest_element_in_a_sorted_matrix", "po_vrednosti", "Kth Smallest Element in a Sorted Matrix")} traži samo k-ti broj iz iste vrste tabele, pa je tamo pobedila pretraga. ${problem("0355", "design_twitter", "zadatak", "Design Twitter")} spaja objave više autora, i isto staje čim ih ima dovoljno. ${problem("0347", "top_k_frequent_elements", "zadatak", "Top K Frequent Elements")} traži k najboljih kad nikakvog reda nema.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Gomila sa svim redovima od početka.</b> Ista ideja, a gomila je od prvog koraka velika. Izmerena je, i brojka je iznad.</li>
          <li><b>Gomila koja dodaje i desnog i donjeg suseda.</b> Traži skup viđenih polja.</li>
          <li><b>Gomila od k najboljih do sada</b>, kroz sve parove, sa prekidom reda čim zbir pređe najslabiji. Radi, ali u najgorem slučaju svaki red ipak započne.</li>
          <li><b>Izbor bez uređivanja, za O(k).</b> Postoji u literaturi (Frederickson), ali je složen, a ovde ionako treba k parova i zapisati.</li></ul>`],
      ],
    },
  });
})();
