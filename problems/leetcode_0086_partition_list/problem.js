// Partition List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 50, CH = 44, STEP = 84;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? code(d.join(" → ")) : "prazna lista");
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const places = (v, test) => range(0, v.length).filter((i) => test(v[i]));
  /** Redni brojevi čvorova u rezultatu: prvo mali, pa veliki, svaki u polaznom redosledu. */
  const split = (v, x) => [...places(v, (a) => a < x), ...places(v, (a) => a >= x)];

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
  /** Sastavljena lista: čvorovi stoje jedan do drugog od mesta `at`, a zadržavaju ključ iz ulaza. */
  function joined(v, ids, at, y, state = () => "idle", { id = "a", none = true, len = v.length } = {}) {
    const m = [];
    ids.forEach((n, k) => {
      m.push(node(id + n, X(at + k, len), y, v[n], state(n)));
      if (k + 1 < ids.length || none) m.push(mark.link(`${id}l${n}`, X(at + k, len) + CW + 4, y + CH / 2, X(at + k + 1, len) - 5, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell(`${id}none${y}`, X(at + ids.length, len), y + 6, CW, CH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }
  const spot = (key, i, len, y, t) => mark.text(key, mid(i, len), y, t, { anchor: "middle", cls: "strong", size: 15 });
  const below = (t, y) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250, fromLeft: true,
    lead: "Data je povezana lista i broj <code>x</code>. Svi čvorovi <b>manji</b> od x treba da dođu ispred ostalih, a da se unutar obe grupe redosled ne promeni.",
    frames({ v, x }) {
      if (!v.length) return [{ order: [], answer: [], say: "Lista je prazna, pa nema šta da se deli. Odgovor je prazna lista." }];
      const order = split(v, x), small = v.filter((a) => a < x).length, out = order.map((i) => v[i]), all = range(0, v.length);
      const eq = v.includes(x);
      return [
        { order: all, say: `Lista je ${arrows(v)}, a x = ${x}. Lista nije sortirana, i ne treba je sortirati.` },
        { order: all, split: true, text: `manjih od ${x}: ${small}`, say: `Plavi čvorovi su manji od ${x} i idu napred. Narandžasti su veći ili jednaki.${eq ? ` Zamka: i sam broj ${x} pripada drugoj grupi, jer nije <b>manji</b> od x.` : ""}` },
        { order, split: true, answer: out, text: "redosled unutar grupe je isti", say: `Rezultat je ${arrows(out)}. Grupe su razdvojene, a u svakoj čvorovi stoje istim redom kao u ulazu.` },
      ];
    },
    draw: (f, { v, x }) => [counter(`x = ${x}`), ...joined(v, f.order, 0, 90, (i) => (!f.split ? "idle" : v[i] < x ? "active" : "compare")), ...below(f.text, 200)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Ljudi čekaju u redu, i neki imaju prednost. Oni sa prednošću prelaze napred, ali se ni među njima ni među ostalima niko ne sme preko reda pogurati. Ko je bio ispred nekoga iz svoje grupe, ostaje ispred njega.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 4 → 3 → 2 → 5 → 2,  x = 3   ->  1 → 2 → 2 → 4 → 3 → 5
2 → 1,                  x = 2   ->  1 → 2</pre>`],
      ["Ovo nije sortiranje", `
        <p>U prvom primeru 4 ostaje ispred 3, iako je veće. Traži se samo podela na dve grupe. Sortirana lista bi imala dobre grupe, ali pogrešan redosled, pa ne bi bila prihvaćena.</p>
        <p>Podela kod koje se redosled unutar grupe čuva zove se ${concept("stabilna-podela", "stabilna podela")}. Uobičajena podela iz brzog sortiranja to ne obećava, jer zamenjuje udaljene elemente.</p>`],
      ["Zašto je lista ovde u prednosti", `
        <p>U nizu je stabilna podela u mestu nezgodna: da bi jedan element prešao napred, svi između moraju da se pomere. U povezanoj listi se čvor izvadi i stavi na drugo mesto promenom nekoliko veza, bez obzira na to koliko je daleko. Zato se ovde bez dodatne memorije postiže ono što niz ne može lako.</p>`],
      ["Zamke", `
        <ul><li><b>Broj jednak x</b> ide u drugu grupu.</li>
        <li><b>x ne mora da postoji u listi</b>, a može da bude i manji ili veći od svih vrednosti. Tada je jedna grupa prazna, i lista ostaje ista.</li>
        <li><b>Zaostala veza.</b> Ko čvorove premešta bez raskidanja starih veza, može da napravi krug: poslednji veliki čvor i dalje pokazuje na mali koji je otišao napred. Takva lista nema kraja.</li>
        <li><b>Prvi čvor može da bude veliki</b>, pa se i početak liste menja.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 200, a vrednosti su od −100 do 100.</li>
        <li>x je od −200 do 200, dakle sme da bude i van opsega vrednosti.</li></ul>`],
    ],
  };

  // ---------- 1. čvorovi u nizovima ----------
  const vectors = {
    id: "nizovi", tab: "1. Čvorovi u nizovima", name: "Čvorovi u nizovima", file: "node_vectors", title: "Neka deli gotova metoda", height: 350, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Iteratori imaju metodu <code>partition</code>, koja elemente deli u dva niza prema uslovu i čuva redosled. Čvorovi se otkače, podele, pa ponovo povežu.",
    pro: "Podela je jedan poziv, i vidi se na prvi pogled šta radi", con: "Tri niza adresa i dva prepisivanja svake veze",
    why: [["Prednost", "Stabilnost garantuje standardna biblioteka."], ["Mana", "Dodatna memorija za nešto što lista ume i sama."]],
    frames({ v, x }) {
      const n = v.length, f = [{ taken: 0, hl: ["let mut nodes = Vec::new();"], say: "Pomoćni niz je prazan. U njega će ući sami čvorovi, dakle njihove adrese, a ne kopije vrednosti." }];
      for (let i = 0; i < n; i++) f.push({ taken: i + 1, at: i, hl: ["head = node.next.take();", "nodes.push(node);"], say: i === 0 ? `Čvor ${v[0]} se otkači od ostatka i uđe u niz, bez ičega iza sebe.` : i === n - 1 ? `I poslednji čvor, ${v[i]}, je u nizu.` : `Na redu je ${v[i]}.` });
      const small = places(v, (a) => a < x), large = places(v, (a) => a >= x), order = [...small, ...large], out = order.map((i) => v[i]);
      f.push({ taken: n, parts: true, hl: [".partition::<Vec<_>, _>(|node| node.val < x);"], say: `${code("partition")} za svaki čvor pita da li je manji od ${x}. Levi niz dobija ${small.length ? `${nodes(small.length)}` : "ništa"}, a desni ${large.length ? nodes(large.length) : "ništa"}. Svaki niz se puni redom, pa se redosled čuva.` });
      f.push({ taken: n, parts: true, merged: true, hl: ["result.extend(large);"], say: `Veliki se dodaju iza malih. Redosled rezultata je sada poznat: ${arrows(out)}.` });
      for (let k = n - 1; k >= 0; k--) f.push({ taken: n, parts: true, merged: true, built: k, hl: ["node.next = head;", "head = Some(node);"], say: k === n - 1 ? `Povezuje se od kraja. ${code("pop")} daje ${out[k]}, i iza njega je kraj liste.` : k === 0 ? `Poslednji izlazi ${out[0]}, i on je početak.` : `${out[k]} dobija sve dosad povezano iza sebe.` });
      f.push({ taken: n, parts: true, merged: true, built: 0, done: true, answer: out, hl: ["while let Some(mut node) = result.pop() {"], say: `Niz je prazan, pa je lista gotova: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, x }) {
      const n = v.length, small = places(v, (a) => a < x), order = split(v, x), color = (i) => (v[i] < x ? "active" : "compare");
      const m = [counter(f.done ? "gotovo" : f.built != null ? "3. poveži od kraja" : f.parts ? "2. podeli" : "1. otkači čvorove"), label("1", 52, "head")];
      if (f.built == null && f.taken < n) m.push(...joined(v, range(f.taken, n), f.taken, 60, () => "idle", { none: true }));
      m.push(label("2", 152, f.merged ? "result" : f.parts ? "result i large" : "nodes"));
      const S = 56, gap = f.parts && !f.merged ? 60 : 0, left = W / 2 - (n * S + gap) / 2;
      (f.parts ? order : range(0, n)).forEach((i, p) => { if (i < f.taken && (f.built == null || p < f.built)) m.push(mark.cell("a" + i, left + p * S + (p >= small.length ? gap : 0), 160, CW, CH, v[i], { size: String(v[i]).length > 3 ? 15 : 19, sub: f.parts && !f.merged && p >= small.length ? p - small.length : p, state: f.parts ? color(i) : i === f.at ? "active" : "seen" })); });
      if (f.built != null) m.push(label("3", 262, "nova lista"), ...joined(v, order.slice(f.built), f.built, 272, (i) => (f.done ? "found" : color(i)), { none: true }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Podela po uslovu je toliko česta da ima gotovu metodu, ${concept("partition", "partition")}. Ona radi nad iteratorom, pa se lista prvo pretvori u niz čvorova, a na kraju niz opet u listu.</p>`],
      ["Zašto je tačno", `
        <p>${code("partition")} prolazi redom i svaki element doda na kraj jednog od dva niza. Dva čvora iz iste grupe zato ulaze u isti niz onim redom kojim su stajala u listi. ${code("extend")} stavi drugu grupu iza prve, a povezivanje od kraja daje listu tim redom.</p>`],
      ["Može i sortiranjem", `
        <p>Isti rezultat daje ${code("nodes.sort_by_key(|node| node.val &gt;= x)")}. Ključ je logička vrednost, a ${code("false")} je manje od ${code("true")}, pa mali dolaze prvi. Radi samo zato što je ${code("sort_by_key")} stabilan. Sa ${concept("sort-unstable-by-key", "sort_unstable_by_key")} bi redosled unutar grupe bio proizvoljan, a test sa kratkim listama to možda ne bi primetio.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Otkačinjanje, podela, spajanje i povezivanje: četiri puta po n koraka.</p>
        <p><b>Memorija, O(n).</b> Za 200 čvorova su to tri niza adresa, zajedno nekoliko kilobajta. Nizovi usput i rastu, jer im se dužina ne zna unapred.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("partition::&lt;Vec&lt;_&gt;, _&gt;")} kaže u kakvu zbirku se skuplja. Bez toga kompajler ne zna da li se traži ${code("Vec")}, ${code("HashSet")} ili nešto treće. Donja crta znači „zaključi sam“.</li>
        <li>${code("into_iter")} predaje čvorove u vlasništvo, pa ih ${code("partition")} premešta, a ne kopira.</li>
        <li>${code("while let Some(mut node) = head")} isprazni ${code("head")}, a sledeći red u njega upiše ostatak. Na kraju prve petlje ${code("head")} je ${code("None")}, i tačno to treba drugoj petlji za početak.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Ostatak se vrati podeljen", height: 360, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Ako je ostatak liste već podeljen u dve liste, prvi čvor samo stane <b>ispred</b> jedne od njih. Dodavanje na početak je kod liste najlakša izmena.",
    pro: "Nema nijedne reference na kraj liste dok se deli", con: "Dubina poziva je jednaka dužini liste, a na kraju se još jednom hoda kroz male",
    why: [["Prednost", "Stabilnost dolazi sama od sebe: ko je stajao ranije, kasnije stane ispred."], ["Mana", "Svaki čvor čeka na steku dok se ne stigne do kraja."]],
    frames({ v, x }) {
      const n = v.length, f = [];
      for (let i = 0; i < n; i++) f.push({ down: i + 1, at: i, small: [], large: [], hl: ["let small = go(node.next.take(), x, large);"], say: i === 0 ? `Prvi poziv odvoji čvor ${v[0]} i prepusti ostatak sledećem pozivu. O čvoru ${v[0]} se još ništa ne odlučuje.` : i === n - 1 ? `I poslednji čvor, ${v[i]}, prvo prepušta ostatak, iako je prazan.` : `${v[i]} čeka, a poziv ide dalje.` });
      f.push({ down: n, small: [], large: [], answer: n ? undefined : [], hl: ["let mut node = list?;"], say: n ? `Ostatak je prazan, pa su obe liste prazne. Sada se pozivi zatvaraju, od poslednjeg čvora ka prvom.` : `Lista je prazna, pa ${code("?")} odmah vrati ${code("None")}.` });
      if (!n) return f;
      let small = [], large = [], fs = true, fl = true;
      for (let i = n - 1; i >= 0; i--) {
        if (v[i] < x) { small = [i, ...small]; f.push({ down: i, at: i, small, large, hl: ["node.next = small;"], text: `${v[i]} < ${x}`, say: fs ? `${v[i]} je manje od ${x}. U ulazu je stajao ispred svih koji su već raspoređeni, pa dolazi na <b>početak</b> liste malih.` : `${v[i]} ide ispred ostalih malih.` }); fs = false; }
        else { large = [i, ...large]; f.push({ down: i, at: i, small, large, hl: ["node.next = large.take();", "*large = Some(node);"], text: `${v[i]} ≥ ${x}`, say: fl ? `${v[i]} nije manje od ${x}, pa dolazi na početak liste velikih. Ona se ne vraća kao rezultat, nego stoji kod pozivaoca, a svi pozivi je menjaju kroz referencu.` : `${v[i]} ide ispred ostalih velikih.` }); fl = false; }
      }
      const out = [...small, ...large].map((i) => v[i]);
      f.push({ down: 0, small, large, ready: true, hl: ["let mut end = &mut result;"], say: `Obe liste su gotove. Da bi se spojile, treba stići do kraja malih${small.length ? `, a do njega vodi ${small.length} ${plural(small.length, "korak", "koraka", "koraka")}` : ", a ona je prazna, pa smo već tu"}.` });
      f.push({ down: 0, done: true, order: [...small, ...large], small, large, answer: out, hl: ["*end = large;"], say: `Na kraj malih se upiše lista velikih: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v, x }) {
      const n = v.length;
      if (f.done) return [counter("gotovo"), ...joined(v, f.order, 0, 130, () => "found")];
      const m = [counter(f.down ? `otvorenih poziva: ${f.down}` : "spajanje"), label("1", 52, "čeka na steku"), label("2", 152, "small"), label("3", 252, "large")];
      // Neraspoređeni stoje na svojim mestima; oni do kojih poziv još nije stigao su povezani.
      const placed = new Set([...f.small, ...f.large]), opened = f.small.length + f.large.length ? n : f.down;
      range(0, n).forEach((i) => { if (!placed.has(i)) m.push(node("a" + i, X(i, n), 60, v[i], i === f.at ? "active" : i < opened ? "seen" : "idle")); });
      if (!placed.size) range(Math.max(0, f.down), n - 1).forEach((i) => m.push(mark.link("w" + i, X(i, n) + CW + 4, 60 + CH / 2, X(i + 1, n) - 5, 60 + CH / 2, { arrow: true })));
      m.push(...joined(v, f.small, 0, 160, (i) => (i === f.at ? "found" : "active")), ...joined(v, f.large, 0, 260, (i) => (i === f.at ? "found" : "compare")));
      return [...m, ...below(f.text, 340)];
    },
    article: [
      ["Ideja", `
        <p>Dodavanje na početak povezane liste je jedna veza. Dodavanje na kraj traži da se zna gde je kraj. Ako se čvorovi obrađuju od poslednjeg ka prvom, svako dodavanje može da bude na početak, a redosled na kraju ipak ispadne dobar. Rekurzija daje baš taj obrnut redosled obrade.</p>`],
      ["Zašto je tačno", `
        <p>Indukcija po dužini. Za praznu listu su obe grupe prazne. Inače je ostatak po pretpostavci dobro podeljen, a prvi čvor je stajao ispred svih iz ostatka. Zato u svojoj grupi mora da bude prvi, i upravo tu se stavlja. Druga grupa se ne menja.</p>`],
      ["Zašto se jedna lista vraća, a druga prenosi", `
        <p>Funkcija bi mogla da vrati par lista, i to bi bilo simetrično. Tada bi se svaki put vraćala dva pokazivača i rastavljao par. Ovako se mala lista vraća kao vrednost, a velika živi kod prvog pozivaoca i svi je menjaju kroz istu promenljivu referencu. Rezultat je isti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan poziv po čvoru, pa hod do kraja malih.</p>
        <p><b>Memorija, O(n)</b> za stek. Svaki otvoren poziv čuva čvor, x i adresu za povratak. Za 200 čvorova to nije mnogo, ali raste sa dužinom liste.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("large.take()")} isprazni mesto, pa se čvor koji iza sebe ima staru listu upiše nazad. Bez ${code("take")} bi ista lista na trenutak imala dva vlasnika. Vidi ${concept("take", "take")}.</li>
        <li>${code("list?")} je ceo osnovni slučaj. Vidi ${concept("operator-upitnik", "Operator ?")}.</li>
        <li>Referenca ${code("large")} se svakom pozivu samo pozajmi. Dok dublji poziv radi, plići je ne može dirati, i to je ovde baš ono što treba.</li></ul>`],
    ],
  };

  // ---------- 3. dve liste ----------
  const two = {
    id: "dve_liste", tab: "3. Dve liste", name: "Dve liste", file: "two_lists", title: "Svaki čvor na kraj svoje liste", height: 350, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Dve liste su na početku prazne. Ulaz se čita redom, i svaki čvor se zakači na kraj jedne od njih. Na kraju druga lista dođe iza prve.",
    pro: "Simetrično i lako za pamćenje; svaki čvor se obradi na isti način", con: "I čvor koji je već na dobrom mestu se otkači i ponovo zakači",
    why: [["Prednost", "Najčešći odgovor u svim jezicima, a tačnost se vidi odmah."], ["Zamka", "Poslednji čvor velikih mora da završi listu. Ovde to obezbeđuje <code>take</code>."]],
    frames({ v, x }) {
      const n = v.length, f = [];
      let small = [], large = [], fs = true, fl = true;
      const snap = (o) => f.push({ small: [...small], large: [...large], ...o });
      snap({ from: 0, hl: ["let mut small_end = &mut small;", "let mut large_end = &mut large;"], say: `Obe liste su prazne. Za svaku se pamti <b>prazno mesto</b> na kraju. Na početku je to sama promenljiva, pa čuvar nije potreban.` });
      for (let i = 0; i < n; i++) {
        const less = v[i] < x;
        (less ? small : large).push(i);
        const firstOne = less ? fs : fl;
        snap({ from: i + 1, at: i, text: `${v[i]} ${less ? "<" : "≥"} ${x}`, hl: ["head = node.next.take();", less ? "small_end = &mut small_end.insert(node).next;" : "large_end = &mut large_end.insert(node).next;"], say: firstOne ? (less ? `${v[i]} je manje od ${x}, pa ide na kraj malih. ${code("insert")} ga upiše u prazno mesto, a novo prazno mesto je njegov ${code("next")}.` : `${v[i]} ${v[i] === x ? `je jednako ${x}, dakle nije manje` : `nije manje od ${x}`}, pa ide na kraj velikih.`) : v[i] === x ? `${v[i]} je jednako ${x}, dakle <b>nije manje</b>, pa i ono ide na kraj velikih.` : `${v[i]} ide na kraj ${less ? "malih" : "velikih"}.` });
        if (less) fs = false; else fl = false;
      }
      const out = [...small, ...large].map((i) => v[i]);
      snap({ from: n, done: true, order: [...small, ...large], answer: out, hl: ["*small_end = large;"], say: `Ulaz je potrošen. U prazno mesto na kraju malih upiše se cela lista velikih, jednom vezom: ${arrows(out)}.${small.length ? "" : " Malih nije bilo, pa je to mesto sama promenljiva, i opet je sve u redu."}` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      if (f.done) return [counter("gotovo"), ...joined(v, f.order, 0, 130, () => "found")];
      const m = [counter(`raspoređeno: ${f.from} od ${n}`), label("1", 52, "head"), label("2", 148, "small"), label("3", 248, "large")];
      m.push(...joined(v, range(f.from, n), f.from, 60));
      m.push(...joined(v, f.small, 0, 156, (i) => (i === f.at ? "found" : "active")), ...joined(v, f.large, 0, 256, (i) => (i === f.at ? "found" : "compare")));
      m.push(spot("se", f.small.length, n, 218, "small_end"), spot("le", f.large.length, n, 318, "large_end"));
      return [...m, ...(f.text ? [mark.text("formula", W - 20, 28, f.text, { anchor: "end", cls: "strong", size: 17 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Rezultat su dve grupe, pa se prave dve liste. Svaka raste na kraju, i zato čuva redosled ulaza. Spajanje na kraju je jedna veza, jer se zna gde je kraj prve.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga ${code("small")} sadrži tačno pročitane čvorove manje od x, redom kojim su pročitani, a ${code("large")} sve ostale. Nov čvor je pročitan posle svih njih, pa mu je mesto na kraju. Kad je ulaz prazan, tvrdnja važi za celu listu, a upis na ${code("small_end")} stavlja drugu grupu iza prve.</p>`],
      ["Čuvari ili prazna mesta", `
        <p>U većini jezika se ovde prave dva ${concept("cuvar-na-pocetku-liste", "čuvara")}, po jedan na početku svake liste, i pokazivači na poslednje čvorove. Isto bi radilo i u Rustu. Referenca na prazno mesto radi istu stvar bez izmišljenih čvorova. Vidi ${concept("dodavanje-na-kraj-liste", "Dodavanje na kraj liste")}.</p>`],
      ["Opasna zaostala veza", `
        <p>Ako se u drugom jeziku čvor samo zakači na novo mesto, njegov ${code("next")} i dalje pokazuje na starog suseda. Kod poslednjeg velikog čvora to može da bude mali čvor sa početka rezultata, i lista postane krug. Zato tamo na kraju stoji red koji tu vezu briše. Ovde ga nema: ${code("node.next.take()")} raskine vezu odmah, jer drugačije ne može ni da se dođe do ostatka.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Jedan prolaz, i po tri upisa za svaki čvor: ${code("head")}, staro prazno mesto i njegov ${code("next")}. Za 200 čvorova je to 600 upisa.</p>
        <p><b>Memorija, O(1).</b> Četiri adrese. Čvorovi se premeštaju, a ne kopiraju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("small_end.insert(node).next")}: ${code("insert")} upiše čvor i vrati referencu na njega, pa se odmah uzme njegovo polje. Vidi ${concept("option-insert", "Option::insert")}.</li>
        <li>${code("*small_end = large")} premešta listu iz promenljive ${code("large")}. To je dozvoljeno jer se ${code("large_end")}, koji je na nju pokazivao, više ne koristi.</li>
        <li>Tip dve prazne liste se ne piše. Kompajler ga zaključi iz toga šta se u njih upisuje i šta funkcija vraća.</li></ul>`],
    ],
  };

  // ---------- 4. izvuci velike ----------
  const pull = {
    id: "izvuci", tab: "4. Izvuci velike", name: "Izvuci velike", file: "pull_out_large", best: true, technique: ["Stable partition"], title: "Mali ostaju gde jesu", height: 330, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Mali čvorovi su već u dobrom redosledu, i to u istoj listi. Dovoljno je izvaditi velike u posebnu listu, pa je na kraju zakačiti iza malih.",
    pro: "Za mali čvor se ništa ne upisuje, samo se pređe preko njega", con: "Dve grane rade različite stvari, pa je kod manje simetričan",
    why: [["Prednost", "Kad je malo velikih, posla skoro da nema."], ["Zamka", "Posle vađenja se mesto ne pomera: u njemu je već sledeći čvor."]],
    frames({ v, x }) {
      const n = v.length, f = [];
      let ids = range(0, n), large = [], fs = true, fl = true;
      const snap = (o) => f.push({ ids: [...ids], large: [...large], ...o });
      snap({ slot: 0, hl: ["let mut slot = &mut head;"], say: n ? `${code("slot")} je mesto u kom stoji čvor koji se gleda. Na početku je to ${code("head")}, a u njemu je ${v[0]}. Lista izvađenih je prazna.` : `Lista je prazna, pa je i mesto ${code("head")} prazno.` });
      for (let i = 0; i < n; i++) {
        if (v[i] < x) { snap({ slot: i + 1, passed: i, text: `${v[i]} < ${x}`, hl: ["slot = &mut slot.as_mut().unwrap().next;"], say: fs ? `${v[i]} je manje od ${x} i već stoji gde treba. Nijedna veza se ne menja, samo ${code("slot")} prelazi na mesto iza njega.` : `${v[i]} je manje od ${x}: ostaje.` }); fs = false; }
        else { ids = ids.filter((k) => k !== i); large.push(i); snap({ slot: i + 1, out: i, text: `${v[i]} ≥ ${x}`, hl: ["let node = std::mem::replace(slot, rest).unwrap();", "large_end = &mut large_end.insert(node).next;"], say: fl ? `${v[i]} ${v[i] === x ? `je jednako ${x}, dakle nije manje` : `nije manje od ${x}`}. U njegovo mesto se upiše ostatak liste, a sam čvor ode na kraj izvađenih. ${code("slot")} se ne pomera, jer je u njemu već sledeći čvor.${i === 0 ? " Usput se promenio i početak liste." : ""}` : v[i] === x ? `${v[i]} je jednako ${x}, dakle <b>nije manje</b>, pa se i ono vadi.` : `I ${v[i]} se vadi, na kraj izvađenih.` }); fl = false; }
      }
      const order = [...ids, ...large], out = order.map((i) => v[i]);
      snap({ done: true, order, answer: out, hl: ["*slot = large;"], say: `Ulaz je pređen, i ${code("slot")} je prazno mesto iza poslednjeg malog. U njega dolazi lista izvađenih: ${arrows(out)}.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length;
      if (f.done) return [counter("gotovo"), ...joined(v, f.order, 0, 130, () => "found")];
      const m = [counter(`izvađeno: ${f.large.length}`), label("1", 66, "head"), label("2", 206, "large")];
      const before = f.ids.filter((i) => i < f.slot).at(-1);
      m.push(...row(v, f.ids, 90, (i) => (i === f.slot ? "idle" : i < f.slot ? "active" : "idle"), { fresh: (i) => f.out != null && i === before }));
      m.push(spot("slot", f.slot, n, 76, "slot"));
      m.push(...joined(v, f.large, 0, 214, (i) => (i === f.out ? "found" : "compare")), spot("le", f.large.length, n, 276, "large_end"));
      return [...m, ...below(f.text, 314)];
    },
    article: [
      ["Ideja", `
        <p>Rešenje sa dve liste rastavi ulaz do kraja, pa male čvorove ponovo sastavi istim redom. To je suvišno: mali čvorovi su već povezani, samo im smetaju veliki između. Kad se veliki izvade, ono što ostane u ulaznoj listi <b>jeste</b> lista malih.</p>`],
      ["Zašto je tačno", `
        <p>Vađenje čvora ne menja međusobni redosled preostalih, pa mali ostaju kako su stajali. Veliki se vade redom kojim se na njih naiđe, i svaki ide na kraj svoje liste, pa je i njihov redosled isti kao u ulazu. Kad petlja stane, iza poslednjeg malog čvora je prazno mesto, i tu dolaze veliki.</p>`],
      ["Šta tačno znači mesto", `
        <p>${code("slot")} je ili ${code("head")} ili polje ${code("next")} poslednjeg malog čvora. Uz veliki čvor na početku liste prvo rešenje koje nekome padne na pamet mora posebno da popravlja ${code("head")}. Ovde to nije poseban slučaj, jer se i u ${code("head")} upisuje kroz istu referencu. Vidi ${concept("mut-option", "&mut Option")}.</p>`],
      ["Zašto se vade veliki, a ne mali", `
        <p>Može i obrnuto, pa se na kraju izvađeni mali zakače ispred ostatka. Tada bi trebalo znati kraj izvađenih malih i njega povezati sa ostatkom. Broj koraka je isti. Ovako je kraj malih poznat sam od sebe: to je mesto na kom je petlja stala.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Svaki čvor se pogleda jednom. Upisa ima samo za velike, po tri za svaki. Ako je cela lista mala, upisa u listu nema uopšte, osim praznog upisa na kraju.</p>
        <p><b>Memorija, O(1).</b> Dve reference i jedna promenljiva za listu izvađenih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-replace", "mem::replace")} radi dve stvari odjednom: upiše ostatak u mesto i vrati ono što je tu bilo, dakle izvađen čvor.</li>
        <li>Ostatak se prvo uzme iz čvora, sa ${code("node.next.take()")}. Posle toga referenca ${code("node")} više nije potrebna, pa kompajler dozvoljava da se menja i samo mesto. Nova promenljiva istog imena je sada čvor u vlasništvu, a ne referenca.</li>
        <li>Prvi ${code("unwrap")} stoji zato što se kroz ${code("node")} ne može vratiti referenca za sledeći krug, a da kompajler ne smatra ${code("slot")} zauzetim i u drugoj grani. To je poznato ograničenje trenutne provere pozajmica. Drugi vadi čvor koji je upravo viđen. Nijedan ne može da prekine program.</li>
        <li>${code("*slot = large")} upisuje preko praznog mesta, pa se pri upisu ništa ne oslobađa.</li></ul>`],
    ],
  };

  LC.start({
    number: 86, title: "Partition List", difficulty: "Srednje", url: "https://leetcode.com/problems/partition-list/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: povezane liste su retke; za nizove postoji partition",
      summary: "Premesti čvorove manje od x ispred ostalih, bez promene redosleda unutar obe grupe.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Appending to a list tail", "In-place modification", "Recursion", "Stable partition"],
      structures: ["Linked list", "Vec"],
      rust: ["extend", "mem::replace", "&mut Option", "? operator", "Option<Box<T>>", "Option::insert", "partition", "push and pop", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 18 }, { id: "x", label: "x", size: 5 }],
      presets: [
        { label: "Veliki na početku", values: { v: "4, 1, 3, 5, 2, 0", x: "3" } },
        { label: "LeetCode 1", values: { v: "1, 4, 3, 2, 5, 2", x: "3" } },
        { label: "LeetCode 2", values: { v: "2, 1", x: "2" } },
        { label: "Svi manji", values: { v: "1, 0, 2, -4", x: "50" } },
        { label: "Nijedan manji", values: { v: "7, 5, 9", x: "5" } },
        { label: "Prazna lista", values: { v: "", x: "0" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100) throw new Error(`lista: „${t}“ nije broj od −100 do 100.`); return +t; });
        if (v.length > 8) throw new Error("lista: za prikaz treba najviše 8 čvorova.");
        const x = q.x.trim();
        if (!/^-?\d+$/.test(x) || Math.abs(+x) > 200) throw new Error("x mora da bude ceo broj od −200 do 200.");
        return { v, x: +x };
      },
      random: (rnd) => ({ v: Array.from({ length: Math.floor(rnd() * 9) }, () => Math.floor(rnd() * 15) - 5), x: Math.floor(rnd() * 21) - 8 }),
      /** Nezavisno od scena: stabilno sortiranje po pitanju „da li je veliki“. */
      valid: ({ v, x }, ans) => ans.length === v.length && String(ans) === String([...v].sort((a, b) => (a >= x) - (b >= x))),
    },
    scenes: [task, vectors, recursive, two, pull],
    compare: {
      nLabel: "dužina liste",
      layouts: [["random", "nasumično"], ["small", "svi manji od x"], ["runs", "po dvadeset zajedno"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu i svaki poziv dobija drugačiju listu. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 200 čvorova; duže liste pokazuju kako vreme raste.",
      verdictTitle: "Izabrano: izvuci velike",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), q = (a, b) => { const z = a / b; return num(z < 10 ? Math.round(z * 10) / 10 : Math.round(z)); }, us = (v) => num(Math.round(v / 10) / 100);
        const r = at("random", 200), s = at("small", 200), big = at("random", 10000);
        const names = { node_vectors: "čvorovi u nizovima", recursive: "rekurzija", two_lists: "dve liste" }, kinds = { random: "nasumično", small: "svi manji", runs: "po dvadeset" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((w) => Object.keys(names).filter((k) => w[k] < w.pull_out_large * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(w.n)}: ${num(Math.round(w[k]))} prema ${num(Math.round(w.pull_out_large))} ns`)));
        return `<p>Upisuje samo ono što se stvarno menja. Za 200 nasumičnih čvorova, koliko zadatak najviše dozvoljava, traje ${us(r.pull_out_large)} µs, a kad su svi manji od x, ${us(s.pull_out_large)} µs.</p>
        <ul><li><b>Zašto ne dve liste:</b> razlika je mala na nasumičnom ulazu (${us(r.two_lists)} prema ${us(r.pull_out_large)} µs za 200 čvorova, ${us(big.two_lists)} prema ${us(big.pull_out_large)} µs za 10.000), a veća kad malo toga treba premestiti: kad su svi manji od x, ${q(s.two_lists, s.pull_out_large)} puta. Ako ti je simetričan kod čitljiviji, i to je dobar izbor.</li>
        <li><b>Zašto ne čvorovi u nizovima:</b> zauzimaju memoriju i svaku vezu prave iznova. Za 200 nasumičnih čvorova su ${q(r.node_vectors, r.pull_out_large)} puta sporiji, a kad su svi mali ${q(s.node_vectors, s.pull_out_large)} puta.</li>
        <li><b>Zašto ne rekurzija:</b> za 200 nasumičnih je ${q(r.recursive, r.pull_out_large)} puta sporija i troši stack.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj dužini nije sporije od drugih za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Ista podela, različit broj upisa", `
          <p>Za listu od n čvorova, od kojih je v velikih:</p>
          <table><thead><tr><th>rešenje</th><th>upisa u veze i krajeve lista</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>čvorovi u nizovima</td><td>4n, i prepisivanje nizova</td><td>tri niza adresa</td></tr>
          <tr><td>rekurzija</td><td>2n do 4n</td><td>n poziva na steku</td></tr>
          <tr><td>dve liste</td><td>3n</td><td>stalna</td></tr>
          <tr><td>izvuci velike</td><td>3v</td><td>stalna</td></tr></tbody></table>
          <p>Poslednji red zavisi samo od broja velikih. Kad su skoro svi veliki, prednost po broju upisa nestaje, ali ni tada nema više prolaza od rešenja sa dve liste.</p>`],
        ["Zašto je nasumičan ulaz sporiji", `
          <p>Svako rešenje za svaki čvor pita da li je manji od x. Procesor unapred pogađa odgovor i nastavlja rad. Kad su čvorovi nasumični, pogađa otprilike svaki drugi put, i svaki promašaj košta desetak i više taktova. Kad su svi mali, ili kad dolaze po dvadeset zajedno, promašaja skoro nema. Zato isti broj čvorova na grafikonu daje različite brzine.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Lista u Rustu:</b> izvuci velike, ili dve liste ako je simetrija važnija.</li>
          <li><b>Drugi jezik ili razgovor za posao:</b> dve liste sa čuvarima. Pomeni i da kraj druge liste mora da se zatvori.</li>
          <li><b>Podaci u nizu:</b> ${concept("partition", "partition")} ako sme nov niz, a stabilno sortiranje po uslovu ako ne sme.</li>
          <li><b>Tri ili više grupa:</b> dve liste se lako prošire na više njih, a izvlačenje teže.</li></ul>`],
        ["Veza sa drugim zadacima", `
          <p>Podela na manje i veće je korak brzog sortiranja i zadatka <a href="../leetcode_0075_sort_colors/index.html">Sort Colors</a>. Tamo redosled unutar grupe nije bitan, pa je dozvoljena zamena udaljenih elemenata. Ovde jeste, i to je ono što ovaj zadatak čini drugačijim.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva prolaza.</b> Prvi skupi male, a drugi velike. Isti rezultat kao dve liste, sa dvostruko više čitanja. U Rustu prvi prolaz ionako mora da rastavi listu.</li>
          <li><b>Premeštanje svakog malog na mesto iza poslednjeg malog.</b> To je isto kao izvlačenje, samo iz drugog ugla. U Rustu traži dve promenljive reference u istu listu, pa bezbedan kod ne prolazi.</li>
          <li><b>Stabilno sortiranje čvorova.</b> Varijanta prvog rešenja, opisana uz njega.</li>
          <li><b>Prepisivanje vrednosti.</b> Čvorovi ostaju, a menjaju se brojevi u njima. LeetCode bi to verovatno prihvatio, ali tekst zadatka govori o čvorovima, a u stvarnom programu na čvor može da pokazuje i neko drugi.</li></ul>`],
      ],
    },
  });
})();
