// Odd Even Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84, MAX_N = 8;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Mesta se u zadatku broje od 1, pa je čvor sa indeksom i na neparnom mestu kad je i paran. */
  const isOdd = (i) => i % 2 === 0;
  const split = (n) => [...range(0, n).filter(isOdd), ...range(0, n).filter((i) => !isOdd(i))];
  const color = (i) => (isOdd(i) ? "active" : "compare");

  // ---------- crtanje ----------
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const node = (key, x, y, val, state, o = {}) => mark.cell(key, x, y, CW, CH, val, { size: String(val).length > 3 ? 15 : 19, state, ...o });
  const none = (key, x, y) => mark.cell(key, x, y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" });
  /** Lista u kojoj svaki čvor stoji na svom početnom mestu. Preko izvađenog se vidi duža strelica. */
  function row(v, ids, y, state, fresh = () => false) {
    const len = v.length, m = [], end = [...ids, len];
    ids.forEach((n, k) => m.push(node("a" + n, X(n, len), y, v[n], state(n)), mark.link("al" + n, X(n, len) + CW + 4, y + CH / 2, X(end[k + 1], len) - 5, y + CH / 2, { arrow: true, state: fresh(n) ? "found" : "idle" })));
    return [...m, none("anone", X(len, len), y)];
  }
  /** Lista čiji čvorovi stoje jedan do drugog od mesta `at`, a zadržavaju ključ iz ulaza. */
  function joined(v, ids, at, y, state = () => "idle", o = () => ({})) {
    const len = v.length, m = [];
    ids.forEach((n, k) => m.push(node("a" + n, X(at + k, len), y, v[n], state(n), o(n)), mark.link("al" + n, X(at + k, len) + CW + 4, y + CH / 2, X(at + k + 1, len) - 5, y + CH / 2, { arrow: true })));
    return [...m, none("none" + y, X(at + ids.length, len), y)];
  }
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  const below = (t, y) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  const finished = (f, v) => [counter("gotovo"), ...joined(v, f.order, 0, 130, () => "found")];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prvo neparna mesta, pa parna", height: 260,
    lead: "Data je povezana lista. Prvo treba da dođu čvorovi sa neparnih mesta (prvi, treći, peti…), a iza njih oni sa parnih. Redosled unutar obe grupe ostaje isti.",
    frames({ v }) {
      const n = v.length, order = split(n), out = order.map((i) => v[i]), odd = order.filter(isOdd), f = [];
      f.push({ order: range(0, n), text: n ? `dužina: ${n}` : "prazna lista", say: n ? `Lista je ${arrows(v)}. Mesta se broje od <b>jedan</b>, pa je prvi čvor na neparnom mestu.` : "Lista je prazna, pa nema šta da se premešta." });
      if (n) f.push({ order: range(0, n), split: true, place: true, text: "ispod čvora je njegovo mesto", say: `Plavi su na neparnim mestima: ${join(odd.map((i) => v[i]))}. ${n > 1 ? `Narandžasti su na parnim: ${join(order.slice(odd.length).map((i) => v[i]))}.` : "Parnih mesta nema."}` });
      const byValue = [...v.filter((a) => a % 2), ...v.filter((a) => a % 2 === 0)];
      if (n > 2 && String(byValue) !== String(out)) f.push({ order: [...range(0, n).filter((i) => v[i] % 2), ...range(0, n).filter((i) => v[i] % 2 === 0)], wrong: true, text: "podela po vrednosti: pogrešno", say: `<b>Zamka: gleda se mesto, a ne broj u čvoru.</b> Kad bi se delilo na neparne i parne <b>brojeve</b>, izašlo bi ${arrows(byValue)}. To nije ono što se traži.` });
      if (n > 2) f.push({ order: odd, split: true, first: true, text: `prva grupa: ${nodes(odd.length)}`, say: `Prvo samo prva grupa, ${arrows(odd.map((i) => v[i]))}. Svaki od tih čvorova sada pokazuje na onog koji je u ulazu bio <b>dva</b> mesta iza njega.` });
      f.push({ order, split: true, done: true, answer: out, text: "redosled unutar grupe je isti", say: n ? `Rezultat je ${arrows(out)}. ${n > 2 ? "Grupe su razdvojene, a u svakoj čvorovi stoje istim redom kao u ulazu." : "Sa najviše dva čvora se ništa ne menja."}` : "Odgovor je prazna lista." });
      return f;
    },
    draw: (f, { v }) => [counter(f.done ? "rezultat" : f.first ? "neparna mesta" : f.wrong ? "zamka" : "ulaz"), ...joined(v, f.order, 0, 80, (i) => (f.wrong ? "dim" : f.split ? color(i) : "idle"), (i) => (f.place || f.done ? { sub: i + 1 } : {})), ...below(f.text, 220)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 3 → 4 → 5          ->  1 → 3 → 5 → 2 → 4
2 → 1 → 3 → 5 → 6 → 4 → 7  ->  2 → 3 → 6 → 7 → 1 → 5 → 4</pre>
        <p>U drugom primeru se vidi da brojevi u čvorovima nisu važni: 2 je prvo jer je na mestu 1, a 1 je kasnije jer je na mestu 2.</p>
        <p>Zadatak izričito traži O(n) vremena i <b>O(1) dodatne memorije</b>.</p>`],
      ["Kako to zamisliti", `
        <p>Ljudi u redu broje: jedan, dva, jedan, dva. Svi „jedan“ ostaju, a svi „dva“ istupe u stranu, ne menjajući međusobni redosled. Zatim drugi red stane iza prvog.</p>`],
      ["Veza sa podelom liste", `
        <p>Ovo je ${concept("stabilna-podela", "stabilna podela")}, kao u zadatku ${problem("0086", "partition_list", "Partition List")}. Tamo o grupi odlučuje vrednost čvora, pa je redosled malih i velikih nepredvidiv. Ovde odlučuje mesto, i grupe se pravilno smenjuju. Ta razlika menja koje je rešenje najbrže; vidi poređenje.</p>`],
      ["Zamke", `
        <ul><li><b>Mesto, a ne vrednost.</b> Naslov lako navede na pogrešnu stranu.</li>
        <li><b>Brojanje od jedan.</b> U nizu koji broji od nule neparna mesta imaju parne indekse.</li>
        <li><b>Zaostala veza.</b> Poslednji parni čvor je u ulazu često pokazivao na poslednji neparni. Ko tu vezu ne prekine, napravi krug.</li>
        <li><b>Paran i neparan broj čvorova</b> se završavaju različito, pa treba probati oba.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 10.000, dakle lista sme da bude i prazna.</li>
        <li>Vrednosti su od −1.000.000 do 1.000.000. Za prikaz su ovde ograničene na tri cifre.</li></ul>`],
    ],
  };

  // ---------- 1. čvorovi u nizu ----------
  const vector = {
    id: "niz", tab: "1. Čvorovi u nizu", name: "Čvorovi u nizu", file: "node_vector", title: "U nizu je svako drugo mesto lako", height: 360,
    time: "O(n)", space: "O(n)",
    lead: "Lista ne ume da skoči na treći čvor, a niz ume. Zato se čvorovi otkače u niz, pa se povežu novim redom: indeksi 0, 2, 4…, zatim 1, 3, 5…",
    pro: "Novi redosled se vidi iz jednog reda koda, i lako se promeni", con: "Traži niz od n adresa, a zadatak hoće O(1) dodatne memorije",
    why: [["Prednost", "Isti oblik radi za bilo koji raspored: svaki treći, obrnuto, izmešano."], ["Mana", "Ne ispunjava uslov o memoriji, i svaku vezu pravi iznova."]],
    frames({ v }) {
      const n = v.length, order = split(n), out = order.map((i) => v[i]), f = [];
      f.push({ taken: 0, hl: ["let mut nodes = Vec::new();"], say: "Pomoćni niz je prazan. U njega ulaze sami čvorovi, dakle njihove adrese, a ne kopije vrednosti." });
      for (let i = 0; i < n; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(Some(node));"], say: i === 0 ? `Čvor ${v[0]} se otkači od ostatka i dobije indeks 0.` : i === 1 ? `${v[1]} dobija indeks 1. Bio je na drugom, dakle parnom mestu, a indeks mu je <b>neparan</b>.` : `${v[i]} dobija indeks ${i}.` });
      if (n) f.push({ taken: n, parts: true, hl: ["let odd = (0..nodes.len()).step_by(2);", "let even = (1..nodes.len()).step_by(2);"], say: `Novi redosled su indeksi ${join(order)}. ${code("step_by(2)")} daje svaki drugi, jednom od nule, jednom od jedan.` });
      for (let k = n - 1; k >= 0; k--) f.push({ taken: n, parts: true, built: k, hl: ["node.next = head;", "head = Some(node);"], say: k === n - 1 ? `Povezuje se od kraja. Poslednji u novom redosledu je ${out[k]}, i iza njega nema ničega.` : k === 0 ? `Na kraju dolazi ${out[0]}, i on je početak liste.` : `${out[k]} dobija sve dosad povezano iza sebe.` });
      f.push({ done: true, order, answer: out, hl: [".rev() {"], say: n ? `Svaki čvor je dobio novu vezu, pa i oni kod kojih je već bila dobra. Lista je ${arrows(out)}.` : "Niz je ostao prazan, pa je i lista prazna." });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, S = 62, left = W / 2 - (n * S - 12) / 2;
      if (f.done) return finished(f, v);
      const m = [counter(f.built != null ? "3. poveži od kraja" : f.parts ? "2. izaberi redosled" : "1. otkači čvorove"), label("1", 52, "head")];
      if (f.built == null && !f.parts) m.push(...joined(v, range(f.taken, n), f.taken, 60));
      m.push(label("2", 152, "nodes, sa indeksima"));
      const placed = f.built == null ? [] : split(n).slice(f.built);
      range(0, f.taken).forEach((i) => { if (!placed.includes(i)) m.push(node("a" + i, left + i * S, 162, v[i], f.parts ? color(i) : i === f.at ? "active" : "seen", { sub: i })); });
      if (f.built != null) m.push(label("3", 262, "nova lista"), ...joined(v, placed, f.built, 272, color));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Teško je samo to što se kroz listu ide korak po korak. Kad su čvorovi u nizu, novi redosled je spisak indeksa, i ostaje samo da se napišu veze.</p>`],
      ["Zašto je tačno", `
        <p>Indeks i odgovara mestu i + 1, pa su neparna mesta indeksi 0, 2, 4… Oba niza indeksa rastu, zato redosled unutar grupe ostaje. ${concept("chain", "chain")} stavi druge iza prvih, i svaki indeks se pojavi tačno jednom.</p>`],
      ["Zašto se povezuje od kraja", `
        <p>Čvor u Rustu <b>poseduje</b> sve iza sebe. Kad se krene od poslednjeg, ostatak je već gotov i predaje se čvoru u jednom potezu. Od početka bi trebalo držati referencu na kraj liste, a to rade naredna rešenja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. <b>Memorija, O(n)</b>: jedna adresa od 8 bajtova po čvoru, za 10.000 čvorova 80 KB, i još toliko dok niz raste. Zadatak traži O(1), pa ovo služi samo za poređenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Niz čuva ${code("Option<Box<ListNode>>")}, jer se čvorovi vade preko reda. ${concept("take", "take")} uzme čvor i na mestu ostavi ${code("None")}. Iz niza bez ${code("Option")} čvor ne može da se izvadi iz sredine, a da se ostali ne pomere.</li>
        <li>${concept("operator-upitnik", "Upitnik")} iza ${code("take()")} nikad ne prekine funkciju, jer se svaki indeks javlja jednom. Bez njega bi stajao ${code("unwrap")}.</li>
        <li>${concept("rev", "rev")} radi nad spojenim nizovima, jer i ${code("chain")} i ${concept("step-by", "step_by")} umeju da idu od kraja.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Dodavanjem jednog čvora napred uloge se zamene", height: 370,
    time: "O(n)", space: "O(n)",
    lead: "Kad se ispred liste stavi još jedan čvor, svako mesto poraste za jedan. Neparna postanu parna, i obrnuto. Zato se od podeljenog ostatka stiže do podeljene cele liste samo zamenom dve grupe.",
    pro: "Pravilo je kratko i bez ijednog poređenja parnosti", con: "Otvorenih poziva ima koliko i čvorova, pa duga lista troši mnogo stack-a",
    why: [["Prednost", "Lepo pokazuje zašto se neparni i parni smenjuju."], ["Mana", "Dodatna memorija raste sa dužinom, a zadatak je ne dozvoljava."]],
    frames({ v }) {
      const n = v.length, f = [];
      for (let i = 0; i < n; i++) f.push({ down: i + 1, at: i, odd: [], even: [], hl: ["let (odd, even) = split(node.next.take());"], say: i === 0 ? `Čvor ${v[0]} se odvoji, a ostatak preda sledećem pozivu. Da li je mesto parno, ovde niko ne pita.` : i === n - 1 ? `I ${v[i]} prvo preda ostatak, iako je prazan.` : `${v[i]} čeka, a poziv ide dalje.` });
      f.push({ down: n, odd: [], even: [], hl: ["return (None, None);"], say: n ? "Ostatak je prazan, pa su obe grupe prazne. Pozivi se sada zatvaraju, od poslednjeg čvora ka prvom." : "Lista je prazna, pa su i obe grupe prazne." });
      let odd = [], even = [];
      for (let i = n - 1; i >= 0; i--) {
        [odd, even] = [[i, ...even], odd];
        const k = n - 1 - i;
        f.push({ down: i, at: i, odd, even, hl: ["node.next = even;", "(Some(node), odd)"], say: k === 0 ? `Za listu od samo jednog čvora, ${v[i]} je na prvom mestu, dakle neparnom.` : k === 1 ? `Ispred dolazi ${v[i]}. On je sada prvi, a ${v[i + 1]} drugi: <b>grupe su zamenile uloge</b>. Ono što je bilo na parnim mestima staje iza ${v[i]}, a dosadašnji neparni postaju parni.` : `${v[i]} staje ispred dosadašnjih parnih (${even.length > 0 && odd.length > 1 ? join(odd.slice(1).map((j) => v[j])) : "nema ih"}), a dosadašnji neparni prelaze u drugu grupu.` });
      }
      const order = [...odd, ...even], out = order.map((i) => v[i]);
      if (n) f.push({ down: 0, odd, even, ready: true, hl: ["let mut end = &mut result;"], say: `Obe grupe su gotove. Da bi se spojile, treba stići do kraja neparnih, a do njega ${plural(odd.length, "vodi", "vode", "vodi")} ${odd.length} ${plural(odd.length, "korak", "koraka", "koraka")}.` });
      f.push({ done: true, order, answer: out, hl: ["*end = even;"], say: `Na kraj neparnih se upiše lista parnih: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      if (f.done) return finished(f, v);
      const m = [counter(f.ready ? "spajanje" : `otvorenih poziva: ${f.down}`), label("1", 52, "čeka na stack-u"), label("2", 152, "odd: neparna mesta"), label("3", 252, "even: parna mesta")];
      const placed = [...f.odd, ...f.even], open = placed.length ? n : f.down;
      range(0, n).forEach((i) => { if (!placed.includes(i)) m.push(node("a" + i, X(i, n), 60, v[i], i === f.at ? "active" : i < open ? "seen" : "idle")); });
      if (!placed.length) range(f.down, n - 1).forEach((i) => m.push(mark.link("al" + i, X(i, n) + CW + 4, 60 + CH / 2, X(i + 1, n) - 5, 60 + CH / 2, { arrow: true })));
      return [...m, ...joined(v, f.odd, 0, 160, (i) => (i === f.at ? "found" : "active")), ...joined(v, f.even, 0, 260, () => "compare"), ...below(f.ready ? "na kraj prve dolazi druga" : "", 345)];
    },
    article: [
      ["Ideja", `
        <p>Neka je ostatak liste, bez prvog čvora, već podeljen po svojim mestima. U celoj listi su sva ta mesta za jedan veća. Dakle njegovi parni su ovde neparni, i idu iza prvog čvora, a njegovi neparni su ovde parni. Ništa se ne broji, samo se dva imena zamene.</p>`],
      ["Zašto je tačno", `
        <p>Indukcija po dužini. Prazna lista daje dve prazne grupe. Ako je ostatak dobro podeljen, prvi čvor je na mestu 1, pa ide na početak neparnih, a svi ostali promene grupu. Dodavanje na početak čuva redosled iza njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan poziv po čvoru, pa hod do kraja neparnih. <b>Memorija, O(n)</b> za stack. Za 10.000 čvorova je to 10.000 otvorenih poziva, i to je razlog što ovo nije rešenje za stvarnu upotrebu.</p>`],
      ["Zamka", `
        <p>Lako se napiše ${code("node.next = odd")}. Tada bi prvi i drugi čvor završili u istoj grupi. Pravilo glasi: prvi preskače drugog, dakle iza njega dolaze <b>parni</b> ostatka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija vraća par lista. Obe se premeštaju, pa se nijedan čvor ne kopira.</li>
        <li>${concept("let-else", "let-else")} odvoji čvor ili odmah završi, pa ostatak funkcije nije uvučen.</li>
        <li>Rust ne garantuje pretvaranje rekurzije u petlju, a ovde to ne bi ni bilo moguće: posle povratka još ima posla.</li></ul>`],
    ],
  };

  // ---------- 3. izvuci parne ----------
  const pull = {
    id: "izvuci", tab: "3. Izvuci parne", name: "Izvuci parne", file: "pull_out_even", title: "Neparni ostaju, svaki drugi istupa", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Neparni čvorovi su već u dobrom redosledu, i to u istoj listi. Iza svakog od njih se izvadi parni i stavi u posebnu listu. Ona se na kraju zakači iza neparnih.",
    pro: "Jedan krug petlje obradi dva čvora, i parnost se nigde ne proverava", con: "Vezu koju upiše jedan krug sledeći mora odmah da pročita",
    why: [["Prednost", "Najčešći oblik ovog rešenja u svim jezicima, i neparni čvorovi se ne vade iz liste."], ["Mana", "Na dužim listama je u merenju nešto sporije od dve liste."]],
    frames({ v }) {
      const n = v.length, f = [];
      let ids = range(0, n), even = [];
      const snap = (o) => f.push({ ids: [...ids], even: [...even], ...o });
      snap({ slot: 0, hl: ["let mut slot = &mut head;"], say: n ? `${code("slot")} je mesto u kom stoji sledeći neparni čvor. Na početku je to ${code("head")}, a u njemu je ${v[0]}. Lista izvađenih je prazna.` : `Lista je prazna, pa je i mesto ${code("head")} prazno.` });
      for (let i = 0; i < n; i += 2) {
        snap({ slot: i + 1, passed: i, hl: ["slot = &mut odd.next;"], say: i === 0 ? `${v[0]} je na neparnom mestu i ostaje. ${code("slot")} prelazi na mesto iza njega.` : `${v[i]} ostaje, a ${code("slot")} prelazi iza njega.${i === n - 1 ? " Tu nema ničega, pa se nema šta ni izvaditi." : ""}` });
        if (i + 1 < n) {
          ids = ids.filter((k) => k !== i + 1); even.push(i + 1);
          snap({ slot: i + 2, out: i + 1, from: i, hl: ["*slot = node.next.take();", "even_end = &mut even_end.insert(node).next;"], say: i === 0 ? `U tom mestu je ${v[1]}, na parnom mestu. Vadi se, i na njegovo mesto dolazi ostatak liste. ${v[0]} sada pokazuje preko njega${n > 2 ? `, pravo na ${v[2]}` : ", na kraj liste"}.` : `${v[i + 1]} se vadi, na kraj izvađenih. ${n > i + 2 ? `${v[i]} sada pokazuje na ${v[i + 2]}.` : `Iza ${v[i]} više nema ničega.`}` });
        }
      }
      const order = [...ids, ...even], out = order.map((i) => v[i]);
      f.push({ done: true, order, answer: out, hl: ["*slot = even;"], say: `${code("slot")} je prazno mesto iza poslednjeg neparnog, pa petlja staje. Baš u njega dolazi lista izvađenih: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      if (f.done) return finished(f, v);
      return [counter(`izvađeno: ${f.even.length}`), label("1", 50, "head"), label("2", 206, "even"), ...row(v, f.ids, 90, (i) => (i === f.passed ? "active" : i < f.slot ? "seen" : "idle"), (i) => i === f.from),
        spot("slot", f.slot, n, 76, "slot"), ...joined(v, f.even, 0, 214, (i) => (i === f.out ? "found" : "compare")), spot("ee", f.even.length, n, 276, "even_end")];
    },
    article: [
      ["Ideja", `
        <p>Neparne čvorove ne treba nikud nositi. Treba samo da svaki preskoči onog iza sebe. Preskočeni se usput skupljaju u drugu listu, a pošto se skupljaju redom, i njihov redosled ostaje.</p>`],
      ["Zašto je tačno", `
        <p>Na početku svakog kruga ispred ${code("slot")} stoje samo neparni čvorovi, u ${code("even")} su svi parni do tog mesta, a u ${code("slot")} počinje netaknut ostatak, čiji je prvi član na neparnom mestu. Krug prvog ostavi, drugog izvadi, i isto opet važi za ostatak koji je za dva kraći.</p>
        <p>Kad ostatak nestane, ${code("slot")} je mesto iza poslednjeg neparnog, i tu dolaze parni.</p>`],
      ["Kako se petlja završava", `
        <p>Sa neparnim brojem čvorova poslednji krug ima čvor, a iza njega ništa: ${code("if let")} ne uradi ništa, a ${code("slot")} već stoji gde treba. Sa parnim brojem poslednji krug izvadi parni, i na njegovo mesto dođe prazan ostatak. U oba slučaja je ${code("slot")} prazno mesto na kraju neparnih, pa posebna provera ne treba.</p>`],
      ["Oblik iz drugih jezika", `
        <p>Tamo se obično drže tri pokazivača: poslednji neparni, poslednji parni i prvi parni. U krugu se piše ${code("odd.next = even.next")}, pa ${code("even.next = odd.next.next")}. To je isti postupak. U Rustu dva izmenljiva pokazivača u istu listu ne mogu da postoje, pa se parni čvor stvarno izvadi i odnese.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n / 2 krugova, svaki po dva čvora. <b>Memorija, O(1)</b>: dve reference i početak liste parnih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("while let Some(odd) = slot")} pozajmljuje čvor iz mesta, a odmah zatim se ${code("slot")} pomeri u njegov ${code("next")}. Vidi ${concept("mut-option", "&mut Option")}.</li>
        <li>${code("slot.take()")} isprazni mesto, a ${code("*slot = …")} ga odmah opet popuni ostatkom.</li>
        <li>${concept("option-insert", "Option::insert")} upiše čvor na kraj izvađenih i vrati referencu na njega, iz koje se uzme novo prazno mesto.</li></ul>`],
    ],
  };

  // ---------- 4. dve liste ----------
  const two = {
    id: "dve_liste", tab: "4. Dve liste", name: "Dve liste", file: "two_lists", best: true, technique: ["Appending to a list tail", "Stable partition"], title: "Naizmenično na kraj prve i na kraj druge", height: 350,
    time: "O(n)", space: "O(1)",
    lead: "Dve liste su na početku prazne. Ulaz se čita redom, a čvorovi idu naizmenično: prvi u jednu, drugi u drugu, treći opet u prvu. Na kraju druga dođe iza prve.",
    pro: "Svaki čvor se obrađuje na isti način, pa nema posebnih slučajeva na kraju", con: "I neparni čvor se otkači i ponovo zakači, iako je već bio u dobrom redosledu",
    why: [["Zašto je izabrano", "O(1) dodatne memorije, a na urednoj listi od deset čvorova naviše i najbrže u merenju."], ["Zamka", "Poslednji čvor parnih mora da završi listu. To obezbeđuje <code>take</code>."]],
    frames({ v }) {
      const n = v.length, f = [], odd = [], even = [];
      const snap = (o) => f.push({ odd: [...odd], even: [...even], ...o });
      snap({ from: 0, hl: ["let mut odd_end = &mut odd;", "let mut even_end = &mut even;", "let mut is_odd = true;"], say: "Obe liste su prazne. Za svaku se pamti <b>prazno mesto</b> na kraju, a na početku je to sama promenljiva. Prvi čvor je na neparnom mestu, pa je na redu prva lista." });
      for (let i = 0; i < n; i++) {
        (isOdd(i) ? odd : even).push(i);
        snap({ from: i + 1, at: i, hl: ["head = node.next.take();", isOdd(i) ? "odd_end = &mut odd_end.insert(node).next;" : "even_end = &mut even_end.insert(node).next;", "is_odd = !is_odd;"], say: i === 0 ? `${v[0]} se otkači od ostatka i upiše u prazno mesto prve liste. Novo prazno mesto je njegov ${code("next")}. Na redu je druga lista.` : i === 1 ? `${v[1]} ide u drugu listu${v[1] % 2 ? `. Sam broj je neparan, ali je <b>mesto</b> parno` : ""}. Na redu je opet prva.` : `${v[i]} ide na kraj ${isOdd(i) ? "neparnih" : "parnih"}.${i === 2 ? ` ${v[0]} sada pokazuje na ${v[2]}, a ${v[1]} još ni na koga.` : ""}` });
      }
      const order = [...odd, ...even], out = order.map((i) => v[i]);
      snap({ from: n, done: true, order, answer: out, hl: ["*odd_end = even;"], say: `Ulaz je potrošen. U prazno mesto na kraju neparnih upiše se cela druga lista, <b>jednom vezom</b>: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      if (f.done) return finished(f, v);
      return [counter(`raspoređeno: ${f.from} od ${n}`), label("1", 52, "head"), label("2", 148, "odd"), label("3", 248, "even"), ...joined(v, range(f.from, n), f.from, 60),
        ...joined(v, f.odd, 0, 156, (i) => (i === f.at ? "found" : "active")), ...joined(v, f.even, 0, 256, (i) => (i === f.at ? "found" : "compare")), spot("oe", f.odd.length, n, 218, "odd_end"), spot("ee", f.even.length, n, 318, "even_end")];
    },
    article: [
      ["Ideja", `
        <p>Rezultat su dve grupe, pa se prave dve liste, i svaka raste na kraju. Od ${problem("0086", "partition_list", "podele po vrednosti")} se razlikuje samo pitanje: umesto poređenja sa x, jedna logička vrednost koja se posle svakog čvora okrene.</p>`],
      ["Zašto je tačno", `
        <p>Posle i pročitanih čvorova ${code("odd")} sadrži one sa neparnih mesta do i, ${code("even")} one sa parnih, obe redom iz ulaza, a ${code("is_odd")} kaže da li je mesto i + 1 neparno. Nov čvor je iza svih pročitanih, pa mu je mesto na kraju. Kad se ulaz potroši, ostaje jedan upis.</p>`],
      ["Opasna zaostala veza", `
        <p>U ulazu 1 → 2 → 3 čvor 2 pokazuje na 3. U rezultatu je 3 ispred njega. Ako stara veza ostane, dobija se 1 → 3 → 2 → 3 → 2 … bez kraja. Ovde to ne može da se desi: ${code("node.next.take()")} raskine vezu čim se čvor uzme, jer drugačije ne može ni da se dođe do ostatka.</p>`],
      ["Zašto grananje ovde ne smeta", `
        <p>Uslov ${code("if is_odd")} je naizmenično tačan i netačan. Procesor takav obrazac brzo nauči i pogađa unapred. Kod podele po vrednosti je odgovor nepredvidiv, pa isto grananje tamo košta mnogo više.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan prolaz. <b>Memorija, O(1)</b>: dve reference na krajeve, dva početka i jedna logička vrednost, za bilo koju dužinu.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("odd_end.insert(node).next")}: ${concept("option-insert", "insert")} upiše čvor u prazno mesto i vrati referencu na njega, pa se odmah uzme njegovo polje. Vidi ${concept("dodavanje-na-kraj-liste", "Dodavanje na kraj liste")}.</li>
        <li>${code("*odd_end = even")} premešta celu drugu listu. Dozvoljeno je zato što se ${code("even_end")}, koji pokazuje u nju, više ne koristi.</li>
        <li>Primamljivo je imati jednu referencu na „listu na redu“ i drugu na „onu drugu“, pa ih menjati. Tada kompajler ne zna koja od njih pokazuje u ${code("even")}, i poslednji upis odbije (greška E0505).</li></ul>`],
    ],
  };

  LC.start({
    number: 328, title: "Odd Even Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/odd-even-linked-list/", strict: true,
    meta: {
      date: "2026-12-25",
      card: "samo vežba: povezane liste su retke, a svaki drugi element niza ili iteratora daje step_by",
      summary: "Preuredi povezanu listu: prvo čvorovi sa neparnih mesta, pa sa parnih, bez promene redosleda unutar grupe.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Appending to a list tail", "In-place modification", "Recursion", "Stable partition"],
      structures: ["Linked list", "Vec"],
      rust: ["chain", "let else", "&mut Option", "? operator", "Option<Box<T>>", "Option::insert", "rev", "step_by", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 30 }],
      presets: [
        { label: "Brojevi i mesta se ne slažu", values: { v: "4, 7, 1, 8, 3, 6, 5" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 2", values: { v: "2, 1, 3, 5, 6, 4, 7" } },
        { label: "Paran broj čvorova", values: { v: "10, 20, 30, 40, 50, 60" } },
        { label: "Dva čvora", values: { v: "9, 4" } },
        { label: "Prazna lista", values: { v: "" } },
      ],
      parse(q) {
        const v = q.v.replace(/−/g, "-").split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 999) throw new Error(`lista: „${t}“ nije broj od −999 do 999.`); return +t || 0; });
        if (v.length > MAX_N) throw new Error(`lista: za prikaz treba najviše ${MAX_N} čvorova.`);
        return { v };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * (MAX_N + 1)) }, () => Math.floor(rnd() * 100) - 20) }),
      /** Nezavisno od scena: na mestu k (od nule) prve grupe je ulaz[2k], a u drugoj ulaz[2k + 1]. */
      valid: ({ v }, ans) => ans.length === v.length && ans.every((a, k) => { const half = Math.ceil(v.length / 2); return a === (k < half ? v[2 * k] : v[2 * (k - half) + 1]); }),
    },
    scenes: [task, vector, recursive, pull, two],
    compare: {
      nLabel: "dužina liste",
      layouts: [["fresh", "čvorovi redom u memoriji"], ["scattered", "čvorovi razbacani"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu. Vrednosti u čvorovima ne utiču ni na šta, pa se ulazi razlikuju po tome gde čvorovi stoje u memoriji. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava do 10.000 čvorova.",
      verdictTitle: "Izabrano: dve liste",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), pct = (a, b) => `${num(Math.round((a / b - 1) * 100))} %`;
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 10000, r = at("fresh", N), s = at("scattered", N), h = at("fresh", 100), kinds = { fresh: "redom", scattered: "razbacano" }, names = { node_vector: "čvorovi u nizu", recursive: "rekurzija", pull_out_even: "izvuci parne" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((w) => Object.keys(names).filter((k) => w[k] < w.two_lists * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(w.n)}: ${num(Math.round(w[k] * 10) / 10)} prema ${num(Math.round(w.two_lists * 10) / 10)} ns`)));
        return `<p>Dva rešenja ispunjavaju uslov O(1) dodatne memorije: dve liste i izvlačenje parnih. Od njih su dve liste brže: za 10.000 čvorova ${t(r.two_lists)} prema ${t(r.pull_out_even)}.</p>
        <ul><li><b>Zašto ne izvlačenje parnih:</b> razlika je ${pct(h.pull_out_even, h.two_lists)} za 100 čvorova i ${pct(r.pull_out_even, r.two_lists)} za 10.000. Kad su čvorovi razbacani po memoriji, pada na ${pct(s.pull_out_even, s.two_lists)}, jer tada najviše traje samo čekanje na sledeći čvor.</li>
        <li><b>Zašto ne niz:</b> traži O(n) memorije, a uz to je za 10.000 čvorova ${x(r.node_vector, r.two_lists)} puta sporiji.</li>
        <li><b>Zašto ne rekurzija:</b> ${x(r.recursive, r.two_lists)} puta sporija, i sa 10.000 otvorenih poziva.</li>
        <li><b>Razbacana lista</b> je i najbržem rešenju ${x(s.two_lists, r.two_lists)} puta skuplja od uredne, iako je posao isti.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj dužini."}</li></ul>`;
      },
      article: [
        ["Četiri načina da se dođe do istog", `
          <table><thead><tr><th>rešenje</th><th>kako zna čije je mesto</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>čvorovi u nizu</td><td>po indeksu</td><td>n adresa</td></tr>
          <tr><td>rekurzija</td><td>grupe se zamene na svakom koraku</td><td>n otvorenih poziva</td></tr>
          <tr><td>izvuci parne</td><td>petlja uzima dva po dva</td><td>stalna</td></tr>
          <tr><td>dve liste</td><td>logička vrednost koja se okreće</td><td>stalna</td></tr></tbody></table>`],
        ["Zašto manje premeštanja nije i brže", `
          <p>Na prvi pogled bi izvlačenje moralo da pobedi: polovinu čvorova uopšte ne vadi. U zadatku ${problem("0086", "partition_list", "Partition List")} je takvo rešenje i izabrano. Ovde nije, a merenje pokazuje suprotan odnos.</p>
          <p>Verovatan razlog je put kojim se stiže do sledećeg čvora. Kod dve liste je njegova adresa u promenljivoj ${code("head")}, i odmah je spremna. Kod izvlačenja se ista adresa upiše u ${code("*slot")}, dakle u memoriju, a sledeći krug je odatle odmah čita. Taj povratak kroz memoriju stoji na jedinom putu koji ne može da se preskoči: dok se ne zna gde je sledeći čvor, ne može se dalje. Uz to se ovde grananje lako pogađa, pa dve liste nemaju kaznu koju bi imale kod podele po vrednosti.</p>`],
        ["Kada koje", `
          <ul><li><b>Lista u Rustu:</b> dve liste, a izvlačenje ako je iz nekog razloga važno da se neparni čvorovi ne vade.</li>
          <li><b>Jezik sa slobodnim pokazivačima:</b> izvlačenje je tamo uobičajeno i kratko.</li>
          <li><b>Podaci u nizu ili iteratoru:</b> ${concept("step-by", "step_by(2)")} dvaput, bez ikakvog premeštanja.</li>
          <li><b>Svaki k-ti umesto svakog drugog:</b> k lista i brojač umesto logičke vrednosti. Izvlačenje se na to teže proširi.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Prepisivanje vrednosti.</b> Brojevi se pokupe u niz i upišu novim redom. Tekst zadatka govori o čvorovima, a i memorija je O(n).</li>
          <li><b>Dva prolaza</b>, prvo svi neparni, pa svi parni. U Rustu prvi prolaz ionako mora da rastavi listu, pa se svodi na dve liste.</li>
          <li><b>Brojač mesta umesto logičke vrednosti.</b> Isto rešenje, sa ostatkom pri deljenju sa dva u svakom koraku.</li></ul>`],
      ],
    },
  });
})();
