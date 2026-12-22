// Remove Duplicates from Sorted List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  /** Redni brojevi čvorova koji ostaju: prvi iz svake grupe. */
  const firsts = (v) => range(0, v.length).filter((i) => i === 0 || v[i] !== v[i - 1]);

  // ---------- zajedničko crtanje ----------
  const X = (i, len) => (W - (len * STEP + CW)) / 2 + i * STEP;
  const mid = (i, len) => X(i, len) + CW / 2;
  const counter = (t) => mark.text("count", W / 2, 28, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, y, t) => mark.text("l" + key, 14, y, t, { cls: "label", size: 14 });
  const node = (key, x, y, val, state) => mark.cell(key, x, y, CW, CH, val, { size: String(val).length > 3 ? 15 : 19, state });
  /**
   * Lista u kojoj svaki čvor stoji na svom početnom mestu. `ids` su čvorovi koji su još u njoj, pa se
   * preko izbačenog vidi duža strelica: baš ta veza je promenjena.
   */
  function row(v, ids, y, state = () => "idle", { fresh = () => false, id = "a", none = true } = {}) {
    const len = v.length, m = [], end = [...ids, ...(none ? [len] : [])];
    ids.forEach((n, k) => {
      m.push(node(id + n, X(n, len), y, v[n], state(n)));
      if (end[k + 1] != null) m.push(mark.link(`${id}l${n}`, X(n, len) + CW + 4, y + CH / 2, X(end[k + 1], len) - 5, y + CH / 2, { arrow: true, state: fresh(n) ? "found" : "idle" }));
    });
    if (none) m.push(mark.cell(`${id}none`, X(len, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  const below = (t, y) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 230, fromLeft: true,
    lead: "Data je <b>sortirana</b> povezana lista. Izbaci ponovljene čvorove, tako da svaka vrednost ostane tačno jednom.",
    frames({ v }) {
      const keep = firsts(v), out = keep.map((i) => v[i]);
      if (!v.length) return [{ ids: [], answer: [], say: "Lista je prazna, pa nema šta da se izbacuje. Odgovor je prazna lista." }];
      const f = [{ ids: range(0, v.length), say: `Lista je ${arrows(v)}. Sortirana je, pa jednake vrednosti uvek stoje <b>jedna do druge</b>. Takav niz jednakih se zove grupa.` }];
      const extra = range(0, v.length).filter((i) => !keep.includes(i));
      if (extra.length) f.push({ ids: range(0, v.length), extra, say: `Iz svake grupe ostaje jedan čvor, a ostali su višak. Ovde je viška ${nodes(extra.length)}.` });
      f.push({ ids: keep, done: true, answer: out, say: `Rezultat je ${arrows(out)}. I on je sortiran, jer se redosled preostalih čvorova nije menjao.` });
      return f;
    },
    draw: (f, { v }) => [counter(f.done ? `ostaje: ${f.ids.length}` : `čvorova: ${v.length}`), ...row(v, f.ids, 90, (i) => (f.done ? "found" : f.extra?.includes(i) ? "compare" : "idle"), { fresh: () => f.done && f.ids.length < v.length })],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli red ljudi poređanih po visini, u kom neki stoje po dvoje ili troje iste visine. Od svake visine treba da ostane jedna osoba, a red da se samo skupi.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 1 → 2            ->  1 → 2
1 → 1 → 2 → 3 → 3    ->  1 → 2 → 3</pre>`],
      ["Šta donosi to što je lista sortirana", `
        <p>U nesortiranoj listi bi za svaki čvor moralo da se zna da li se njegova vrednost pojavila bilo gde ranije. Za to treba pamćenje, na primer ${concept("hashset", "HashSet")}.</p>
        <p>U sortiranoj je dovoljno pogledati <b>suseda</b>. Ako prethodni čvor ima drugu vrednost, nijedan raniji nema ovu, jer su svi raniji manji ili jednaki prethodnom. Pitanje o celoj listi je postalo pitanje o dva čvora.</p>`],
      ["Zamke", `
        <ul><li><b>Grupa od tri ili više čvorova.</b> Kad se izbaci jedan, na njegovo mesto dođe sledeći, koji može da bude isti takav. Ako se tada odmah krene dalje, drugi višak ostaje u listi. Na početnom primeru bi se od tri jedinice dobile dve.</li>
        <li><b>Grupa na samom kraju.</b> Iza poslednjeg čvora nema ničega, pa se vrednost sledećeg ne sme čitati bez provere.</li>
        <li><b>Prazna lista</b> je dozvoljen ulaz.</li></ul>`],
      ["Veza sa istim zadatkom za niz", `
        <p>Isto pitanje za niz je <a href="../leetcode_0026_remove_duplicates/index.html">Remove Duplicates from Sorted Array</a>. Tamo se rupa ne može samo izbaciti, jer elementi moraju da stoje jedan do drugog, pa se brojevi prepisuju ulevo. U listi je dovoljno promeniti jednu vezu. To je jedno od retkih mesta gde povezana lista zaista radi manje posla od niza.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 300, a vrednosti su od −100 do 100.</li>
        <li>Lista je sortirana od manjih ka većim vrednostima.</li></ul>`],
    ],
  };

  // ---------- 1. preko niza ----------
  const rebuild = {
    id: "niz", tab: "1. Preko niza", name: "Preko niza", file: "rebuild", title: "Vrednosti u niz, pa nova lista", height: 340, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Niz ima gotovu metodu za ovaj posao, <code>dedup</code>. Vrednosti se prepišu u njega, višak nestane u jednom pozivu, a od onoga što ostane napravi se nova lista.",
    pro: "Pravo rešavanje je jedan red, i nema nijedne promenljive reference", con: "Zauzima niz i potpuno nove čvorove, a stari se svi bacaju",
    why: [["Prednost", "Nema veza koje bi mogle da se pogreše."], ["Mana", "Nov čvor se pravi i za vrednosti koje već imaju svoj."]],
    frames({ v }) {
      const n = v.length, keep = firsts(v), f = [];
      const snap = (o) => f.push({ read: n, vals: range(0, n), ...o });
      f.push({ read: 0, vals: [], hl: ["let mut values = Vec::new();"], say: "Niz je na početku prazan. U njega idu samo vrednosti, pa se ulazna lista čita kroz običnu referencu i ostaje cela." });
      for (let i = 0; i < n; i++) f.push({ read: i + 1, at: i, vals: range(0, i + 1), hl: ["values.push(current.val);", "node = current.next.as_deref();"], say: i === 0 ? `Vrednost ${v[0]} se prepiše, i prelazi se na sledeći čvor.` : i === n - 1 ? `I poslednja vrednost, ${v[i]}, je u nizu.` : `Sledeća je ${v[i]}.` });
      const gone = n - keep.length;
      snap({ vals: keep, deduped: true, hl: ["values.dedup();"], say: gone ? `${code("dedup")} poredi svaki element sa prethodnim i izbacuje jednake. Nestalo je ${gone} ${plural(gone, "vrednost", "vrednosti", "vrednosti")}. Da niz nije sortiran, ostale bi one koje su razdvojene.` : `${code("dedup")} nije našao nijedna dva jednaka suseda, pa niz ostaje isti.` });
      for (let k = keep.length - 1; k >= 0; k--) snap({ vals: keep, deduped: true, built: k, hl: ["result = Some(Box::new(ListNode { val, next: result }));"], say: k === keep.length - 1 ? `Lista se pravi od kraja. Prvi nastaje čvor ${v[keep[k]]}, iza kog je ${code("None")}.` : `Nov čvor ${v[keep[k]]} dobija dosadašnju listu iza sebe.` });
      snap({ vals: keep, deduped: true, built: 0, done: true, answer: keep.map((i) => v[i]), hl: ["for val in values.into_iter().rev() {"], say: `Vrednosti više nema. Rezultat je ${arrows(keep.map((i) => v[i]))}, sastavljen od ${keep.length} novih čvorova. Stara lista se oslobađa na kraju funkcije.` });
      return f;
    },
    draw(f, { v }) {
      const m = [counter(f.done ? "gotovo" : f.built != null ? "3. napravi novu listu" : f.deduped ? "2. izbaci ponavljanja" : "1. prepiši vrednosti"), label("1", 52, "head"), ...row(v, range(0, v.length), 60, (i) => (i === f.at ? "active" : i < f.read ? "seen" : "idle")), label("2", 146, "values")];
      const S = 54, left = W / 2 - (f.vals.length * S) / 2;
      f.vals.forEach((i, p) => m.push(mark.cell("v" + i, left + p * S, 150, CW, CH, v[i], { size: String(v[i]).length > 3 ? 15 : 19, sub: p, state: f.built != null && p >= f.built ? "seen" : i === f.at ? "active" : f.deduped ? "found" : "idle" })));
      if (f.built != null) m.push(label("3", 248, "result"), ...row(v.slice(0, f.vals.length).map((_, p) => v[f.vals[p]]), range(f.built, f.vals.length), 260, (p) => (f.done || p === f.built ? "found" : "idle"), { id: "r" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Lista je nezgodna za menjanje, a niz ima metodu ${concept("dedup", "dedup")} koja radi tačno ono što se traži. Zato se posao prebaci tamo, pa se rezultat vrati u oblik liste.</p>`],
      ["Zašto je tačno", `
        <p>${code("dedup")} briše element koji je jednak prethodnom zadržanom. Pošto je lista sortirana, sve jednake vrednosti su susedne, pa od svake grupe ostaje tačno jedna. Povezivanje od poslednje vrednosti ka prvoj daje listu istim redom kojim stoje u nizu.</p>`],
      ["Zašto se gradi od kraja", `
        <p>Nov čvor pri pravljenju mora da dobije svoj ${code("next")}. Ako se ide od kraja, ostatak liste je tada već gotov i samo se upiše. Ako bi se išlo od početka, morala bi da se pamti referenca na prazno mesto na kraju, kao na stranici ${concept("dodavanje-na-kraj-liste", "Dodavanje na kraj liste")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tri prolaza: čitanje, ${code("dedup")} i gradnja. Za 300 čvorova je to najviše 900 koraka. Skup deo nije u koracima, nego u zauzimanju memorije: jednom za svaki čvor rezultata, uz oslobađanje svih 300 starih.</p>
        <p><b>Memorija, O(n).</b> Za 300 vrednosti niz ima 1.200 bajtova, a nova lista još do 4.800.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} od ${code("&amp;Option&lt;Box&lt;ListNode&gt;&gt;")} pravi ${code("Option&lt;&amp;ListNode&gt;")}. Takva referenca se slobodno kopira, pa je hod kroz listu bez izmena najlakši baš tako.</li>
        <li>${code("next: result")} preuzme dosadašnju listu, a odmah zatim se u ${code("result")} upiše nova. Kompajler prati da promenljiva između ta dva trenutka nije upotrebljena.</li>
        <li>${code("into_iter().rev()")} troši niz od kraja. Vidi ${concept("rev", "rev")}.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Prvo ostatak, pa ja", height: 270, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Ako je ostatak liste već sređen, o prvom čvoru odlučuje jedno poređenje: da li sređen ostatak počinje istom vrednošću.",
    pro: "Odluka je jedan uslov, i grupa od tri čvora nije poseban slučaj", con: "Dubina poziva je jednaka dužini liste",
    why: [["Prednost", "Zamka sa grupom od tri čvora se ovde ne može ni napraviti."], ["Mana", "Veoma dugačka lista bi prepunila stack."]],
    frames({ v }) {
      const n = v.length, f = [];
      for (let i = 0; i < n; i++) f.push({ ids: range(0, n), at: i, down: i + 1, hl: ["let rest = go(node.next.take());"], say: i === 0 ? `Poziv za celu listu odvoji čvor ${v[0]}, a za ostatak pozove samog sebe. O čvoru ${v[0]} se još ništa ne zna, pa on čeka.` : i === n - 1 ? `Čvor ${v[i]} je poslednji. I on prvo traži sređen ostatak, iako iza njega nema ničega.` : `Čvor ${v[i]} čeka, a poziv ide dalje.` });
      f.push({ ids: range(0, n), down: n, hl: ["let mut node = list?;"], bottom: true, answer: n ? undefined : [], say: n ? `Ostatak je prazan. ${code("?")} odmah vrati ${code("None")}, jer je prazna lista već sređena. Sada počinje povratak.` : `Lista je prazna, pa ${code("?")} odmah vrati ${code("None")}.` });
      if (!n) return f;
      let kept = [];
      for (let i = n - 1; i >= 0; i--) {
        const same = kept.length && v[kept[0]] === v[i];
        if (!same) kept = [i, ...kept];
        const ids = [...range(0, i), ...kept];
        const first = i === n - 1;
        f.push({ ids, at: same ? null : i, gone: same ? i : null, rest: kept[same ? 0 : 1], down: i + 1, back: kept, hl: same ? ["return rest;"] : ["node.next = rest;", "Some(node)"], text: kept.length === 1 && !same ? `${v[i]} ↔ None` : `${v[i]} ↔ ${v[kept[same ? 0 : 1]]}`, say: first ? `Sređen ostatak je prazan, pa ${v[i]} nema sa čim da se poredi i ostaje.` : same ? `Sređen ostatak već počinje sa ${v[i]}. Ovaj čvor je višak: vraća se samo ostatak, a čvor se oslobađa.` : `Ostatak počinje sa ${v[kept[1]]}, a to nije ${v[i]}. Čvor ostaje, i iza njega se zakači ostatak.` });
      }
      const out = kept.map((i) => v[i]);
      f.push({ ids: kept, back: kept, done: true, down: 0, answer: out, hl: ["go(head)"], say: `Prvi poziv je vratio ${arrows(out)}. Iz svake grupe je ostao <b>poslednji</b> čvor, jer se odlučivalo od kraja. Zadatku je svejedno koji ostaje.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, state = (i) => (f.done ? "found" : i === f.at ? "active" : f.back?.includes(i) ? (i === f.rest ? "compare" : "found") : i < f.down ? "seen" : "idle");
      const m = [counter(f.done ? "gotovo" : f.back ? "povratak: odluke od kraja" : `otvorenih poziva: ${f.down}`), ...row(v, f.ids, 90, state)];
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 160, v[f.gone], "compare"), mark.text("drop", mid(f.gone, n), 224, "višak", { anchor: "middle", cls: "label", size: 14 }));
      return [...m, ...below(f.text, 252)];
    },
    article: [
      ["Ideja", `
        <p>Pretpostavi da neko već ume da sredi svaku kraću listu. Tada za celu listu ostaje malo posla: prepusti mu ostatak, pa pogledaj čime sređen ostatak počinje. Ako je to ista vrednost, prvi čvor je višak.</p>`],
      ["Zašto je tačno", `
        <p>Indukcija po dužini. Prazna lista je sređena. Za dužu listu ostatak je sređen po pretpostavci, i počinje najmanjom vrednošću iz ostatka. Ta vrednost je jednaka vrednosti prvog čvora ako i samo ako prvi čvor ima par, jer je lista sortirana. U oba slučaja je rezultat bez ponavljanja.</p>`],
      ["Grupa od tri čvora", `
        <p>Kod izmene u mestu se lako zaboravi da posle izbacivanja može da dođe još jedan isti čvor. Ovde ta greška ne postoji: svaki čvor donosi odluku samo o sebi, i to tek kad je sve iza njega rešeno. Tri jedinice su tri odvojena poziva, od kojih se dva povuku.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv i najviše jedno poređenje po čvoru, dakle 300 poziva za najdužu listu.</p>
        <p><b>Memorija, O(n).</b> Svaki otvoren poziv čuva svoj čvor na steku. Za 300 je to desetak kilobajta, a lista od milion čvorova bi prekinula program. Vidi ${concept("rekurzija", "Rekurzija")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("list?")} u funkciji koja vraća ${code("Option")} znači: ako je prazno, odmah vrati ${code("None")}. Jedan znak zamenjuje ceo osnovni slučaj. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>${code("is_some_and")} spaja dva pitanja: da li ostatak postoji, i da li počinje istom vrednošću. Vidi ${concept("is-some-and-i-is-none-or", "is_some_and")}.</li>
        <li>Kad se vrati samo ${code("rest")}, promenljiva ${code("node")} izlazi iz opsega i ${code("Box")} sam oslobodi čvor. Njegov ${code("next")} je tada prazan, jer ga je ${code("take")} ispraznio, pa se ostatak ne dira.</li></ul>`],
    ],
  };

  // ---------- 3. u mestu ----------
  const inPlace = {
    id: "u_mestu", tab: "3. U mestu", name: "U mestu", file: "in_place", best: true, technique: ["In-place modification"], title: "Izbaci sledeći dok je isti", height: 270, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Prvi čvor svake grupe ostaje. Sa njega se gleda samo sledeći: dok ima istu vrednost, izbacuje se, i tek onda se ide dalje.",
    pro: "Menja samo veze oko izbačenih čvorova, a ostale samo pročita", con: "Unutrašnja petlja se lako zaboravi, pa od grupe ostanu dva čvora",
    why: [["Prednost", "Nijedan čvor se ne pravi niti premešta. Jedini upis je preskakanje viška."], ["Zamka", "Posle izbacivanja se ne ide dalje, nego se ponovo gleda sledeći."]],
    frames({ v }) {
      const n = v.length, f = [], TAKE = "while let Some(copy) = node.next.take_if(|next| next.val == val) {";
      let ids = range(0, n), checks = 0;
      const snap = (o) => f.push({ ids: [...ids], checks, ...o });
      snap({ cur: 0, hl: ["let mut current = head.as_mut();"], say: n ? `${code("current")} je prvi čvor, ${v[0]}. On sigurno ostaje: ako ima iste iza sebe, izbacuju se oni, a ne on. Zato se početak liste nikad ne menja.` : `Lista je prazna, pa je ${code("current")} odmah ${code("None")}.` });
      let first = true, removedOnce = false;
      for (let k = 0; k < ids.length; k++) {
        const i = ids[k];
        while (k + 1 < ids.length && v[ids[k + 1]] === v[i]) {
          const g = ids[k + 1]; checks++;
          ids.splice(k + 1, 1);
          const more = v[ids[k + 1]] === v[i] && k + 1 < ids.length;
          snap({ cur: i, gone: g, text: `${v[g]} = ${v[i]}`, hl: [TAKE, "node.next = copy.next;"], say: !removedOnce ? `Sledeći čvor ima istu vrednost, ${v[i]}. ${code("take_if")} ga izvadi, a na njegovo mesto dođe ono što je bilo iza njega. ${code("current")} se <b>ne pomera</b>${more ? ", i to je važno: sada je sledeći opet isti" : ""}.` : `Opet ${v[i]}, i to je višak. ${more ? "Proverava se ponovo." : ids[k + 1] != null ? `Sada je sledeći ${v[ids[k + 1]]}.` : "Iza više nema ničega."}` });
          removedOnce = true;
        }
        checks++;
        const nx = ids[k + 1];
        snap({ cur: nx ?? n, from: i, text: nx != null ? `${v[nx]} ≠ ${v[i]}` : `iza ${v[i]} je None`, hl: ["current = node.next.as_mut();"], say: nx != null ? (first ? `Sledeći je ${v[nx]}, druga vrednost. ${code("take_if")} ga je pogledao i ostavio, pa petlja staje. Grupa je rešena, i ${code("current")} prelazi na ${v[nx]}.` : `${v[nx]} je nova vrednost, pa je to sledeći čvor koji ostaje.`) : `Iza ${v[i]} nema čvora, pa ${code("current")} postaje ${code("None")}.` });
        first = false;
      }
      const out = ids.map((i) => v[i]);
      snap({ done: true, answer: out, hl: ["while let Some(node) = current {"], say: `Čvorova više nema. Rezultat je ${arrows(out)}. ${n - ids.length ? `Izbačeno je ${nodes(n - ids.length)}, a ostali nisu ni pomereni u memoriji.` : "Ništa nije izbačeno, i nijedna veza nije promenjena."}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, m = [counter(f.done ? "gotovo" : `pogledano sledećih: ${f.checks}`)];
      m.push(...row(v, f.ids, 90, (i) => (f.done ? "found" : i === f.cur ? "active" : f.cur != null && i < f.cur ? "found" : "idle"), { fresh: (i) => f.gone != null && i === f.cur }));
      if (!f.done) m.push(spot("cur", f.cur, n, 76, "current"));
      if (f.gone != null) m.push(node("a" + f.gone, X(f.gone, n), 160, v[f.gone], "compare"), mark.text("drop", mid(f.gone, n), 224, "copy", { anchor: "middle", cls: "label", size: 14 }));
      return [...m, ...below(f.text, 252)];
    },
    article: [
      ["Ideja", `
        <p>Iz svake grupe ostaje prvi čvor. Kad se stoji na njemu, treba izbaciti sve sledeće sa istom vrednošću. Izbacivanje iz povezane liste je promena jedne veze: ${code("next")} preskoči čvor i pokaže na onaj iza njega.</p>`],
      ["Zašto je tačno", `
        <p>Važi stalno ista tvrdnja: od početka do ${code("current")} nema ponavljanja, i svaka vrednost odatle je sačuvana. Unutrašnja petlja staje tek kad je sledeći čvor druge vrednosti, a pošto je lista sortirana, dalje ove vrednosti više nema. Zato pomeranje na sledeći čvor čuva tvrdnju. Kad čvorova nestane, ona važi za celu listu.</p>`],
      ["Zašto petlja u petlji, a ne if", `
        <p>Sa ${code("if")} umesto unutrašnjeg ${code("while")} bi se izbacio jedan čvor, pa prešlo na sledeći. Za 1 → 1 → 1 bi to dalo 1 → 1. Druga ispravna mogućnost je jedna petlja u kojoj se ${code("current")} pomera <b>samo</b> kad ništa nije izbačeno. Broj koraka je isti, ali se ovde jasnije vidi šta pripada jednoj grupi.</p>
        <p>Dve petlje ne znače O(n²). Svaki čvor se ili izbaci ili postane ${code("current")}, i oboje se desi najviše jednom.</p>`],
      ["Zašto čuvar ovde nije potreban", `
        <p>Kod mnogih zadataka sa listom početak može da nestane, pa se ispred njega stavlja ${concept("cuvar-na-pocetku-liste", "čuvar")}. Ovde prvi čvor uvek ostaje. Zato je dovoljna referenca na <b>čvor</b>, a ne na mesto u kom stoji. U srodnom zadatku <a href="../leetcode_0082_remove_duplicates_list_2/index.html">Remove Duplicates from Sorted List II</a>, gde grupa nestaje cela, to više ne važi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za svaki čvor jedno poređenje vrednosti, dakle najviše 299. Upisa ima onoliko koliko i izbačenih čvorova.</p>
        <p><b>Memorija, O(1).</b> Jedna referenca i jedan broj. Štaviše, memorija se usput oslobađa: svaki izbačen čvor se vraća na kraju svog kruga.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("take-if", "take_if")} vadi vrednost iz ${code("Option")} samo ako uslov važi, a inače je ostavlja i vraća ${code("None")}. Bez njega bi se prvo gledalo kroz ${code("as_ref")}, pa onda posebno vadilo.</li>
        <li>${code("node.next = copy.next")} premešta ostatak liste iz izbačenog čvora. ${code("copy")} posle toga nema ništa iza sebe, pa se na kraju kruga oslobodi samo on.</li>
        <li>${code("as_mut")} daje ${code("Option&lt;&amp;mut Box&lt;ListNode&gt;&gt;")}, tako da ${code("while let")} može da ide od čvora do čvora bez ${code("unwrap")}. Vidi ${concept("as-mut-i-as-ref", "as_mut i as_ref")}.</li>
        <li>Vrednost se prepiše u ${code("val")}, da bi red sa petljom bio kraći. Radilo bi i ${code("node.val")}, jer zatvorenje uzima samo to polje, a ne ceo čvor.</li></ul>`],
    ],
  };

  LC.start({
    number: 83, title: "Remove Duplicates from Sorted List", difficulty: "Lako", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste su retke; za nizove važi kartica o duplikatima",
      summary: "U sortiranoj povezanoj listi ostavi svaku vrednost samo jednom.",
      topics: ["Linked list", "Recursion"],
      techniques: ["In-place modification", "Recursion"],
      structures: ["Linked list", "Vec"],
      rust: ["as_mut and as_ref", "dedup", "is_some_and and is_none_or", "? operator", "Option<Box<T>>", "rev", "take", "take_if", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 22 }],
      presets: [
        { label: "Tri jednaka", values: { v: "1, 1, 1, 2, 3, 3" } },
        { label: "LeetCode 1", values: { v: "1, 1, 2" } },
        { label: "LeetCode 2", values: { v: "1, 1, 2, 3, 3" } },
        { label: "Sve isto", values: { v: "7, 7, 7, 7" } },
        { label: "Bez ponavljanja", values: { v: "-5, 0, 2, 9" } },
        { label: "Prazna lista", values: { v: "" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100) throw new Error(`lista: „${t}“ nije broj od −100 do 100.`); return +t; });
        if (v.length > 8) throw new Error("lista: za prikaz treba najviše 8 čvorova.");
        if (v.some((x, i) => i && x < v[i - 1])) throw new Error("lista mora da bude sortirana.");
        return { v };
      },
      random: (rnd) => {
        const spread = 1 + Math.floor(rnd() * 12);
        return { v: Array.from({ length: Math.floor(rnd() * 9) }, () => Math.floor(rnd() * spread) - 4).sort((a, b) => a - b) };
      },
      /** Nezavisno od scena: skup vrednosti, uređen. */
      valid: ({ v }, ans) => String(ans) === String([...new Set(v)].sort((a, b) => a - b)) && ans.length === new Set(v).size,
    },
    scenes: [task, rebuild, recursive, inPlace],
    compare: {
      nLabel: "dužina liste",
      layouts: [["mixed", "svaki drugi se ponavlja"], ["distinct", "sve različito"], ["long", "grupe od dvadesetak"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačiju listu. Oslobađanje izbačenih čvorova se meri, a oslobađanje rezultata ne. Zadatak dozvoljava najviše 300 čvorova; duže liste pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: izmena u mestu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); }, us = (v) => num(Math.round(v / 10) / 100);
        const m = at("mixed", 300), d = at("distinct", 300), g = at("long", 300);
        const names = { rebuild: "preko niza", recursive: "rekurzija" }, kinds = { mixed: "kad se svaki drugi ponavlja", distinct: "kad je sve različito", long: "kod dugih grupa" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((s) => r[s] < r.in_place * 0.95).map((s) => `${names[s]} ${kinds[l]}, n = ${num(r.n)} (${num(Math.round(r[s]))} prema ${num(Math.round(r.in_place))} ns)`)));
        return `<p>Ista složenost kao ostala dva, ali bez ijednog novog čvora, bez niza i bez steka. Za 300 čvorova, koliko zadatak najviše dozvoljava, traje ${us(m.in_place)} µs kad se svaki drugi ponavlja, a ${us(d.in_place)} µs kad nema šta da se izbaci.</p>
        <ul><li><b>Zašto ne preko niza:</b> pravi sve čvorove ispočetka. Za 300 čvorova je ${x(m.rebuild, m.in_place)} puta sporije, a kad je sve različito ${x(d.rebuild, d.in_place)} puta, jer tada pravi 300 čvorova koji već postoje.</li>
        <li><b>Zašto ne rekurzija:</b> troši stack i upisuje svaku vezu iznova. Za 300 čvorova je ${x(m.recursive, m.in_place)} puta sporija, a kad je sve različito ${x(d.recursive, d.in_place)} puta.</li>
        <li><b>Kod dugih grupa</b> veći deo vremena odlazi na oslobađanje izbačenih čvorova, a to plaćaju svi: ${us(g.rebuild)}, ${us(g.recursive)} i ${us(g.in_place)} µs, redom kao u tabovima.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Koliko se čega radi", `
          <p>Za listu od n čvorova od kojih ostaje k:</p>
          <table><thead><tr><th>rešenje</th><th>novih čvorova</th><th>oslobođenih</th><th>upisanih veza</th></tr></thead><tbody>
          <tr><td>preko niza</td><td>k</td><td>n</td><td>k</td></tr>
          <tr><td>rekurzija</td><td>0</td><td>n − k</td><td>k, uz pražnjenje svih n</td></tr>
          <tr><td>u mestu</td><td>0</td><td>n − k</td><td>n − k</td></tr></tbody></table>
          <p>Poslednji red je jedini u kom posao pada na nulu kad nema ponavljanja. Tada izmena u mestu samo čita.</p>`],
        ["Zašto je oslobađanje bitno", `
          <p>Čvor je poseban komad memorije. Da bi se vratio, alokator mora da upiše gde je i koliki je, i to za svaki čvor posebno. Poređenje dva broja je prema tome sitnica. Zato je prednost izmene u mestu nad novom listom najveća kad se ne izbacuje ništa, a opada što je višak veći.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Povezana lista u tvom vlasništvu:</b> izmena u mestu.</li>
          <li><b>Podaci su u nizu:</b> ${concept("dedup", "dedup")}, bez liste i bez svog koda.</li>
          <li><b>Lista nije sortirana:</b> ništa od ovoga. Tada se viđene vrednosti pamte u ${concept("hashset", "HashSet")}-u, a ostatak je isti kao izmena u mestu.</li>
          <li><b>Objašnjavanje nekome:</b> rekurzija, jer se tačnost vidi iz dve rečenice.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup viđenih vrednosti.</b> Radi i za nesortiranu listu, ali troši memoriju i zanemaruje ono što je zadatak dao. Sve ostalo je isto kao izmena u mestu.</li>
          <li><b>Jedna petlja sa uslovom.</b> Pomera se samo kad ništa nije izbačeno. Isti koraci kao izabrano rešenje, drugačije zapisani.</li>
          <li><b>Nalaženje kraja grupe, pa jedno prevezivanje.</b> U jezicima gde se memorija ne oslobađa ručno to uštedi upise. U Rustu se izbačeni čvorovi ionako moraju osloboditi jedan po jedan, pa dobitka nema.</li>
          <li><b>Premeštanje čvorova u novu listu.</b> Opisano je uz drugi zadatak, gde se početak liste menja. Ovde je to samo više upisa.</li></ul>`],
      ],
    },
  });
})();
