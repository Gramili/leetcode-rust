// Sqrt decomposition: blokovi uređeni iznutra, za pitanje koje stablo ne ume lako. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 12;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const elems = (n) => count(n, "element", "elementa", "elemenata");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (f) => [strong("top", 8, 22, f.top), ...(f.right ? [strong("cnt", W - 12, 22, f.right, { anchor: "end" })] : [])];
  const span = (from, to) => `${from}..${to}`;
  const below = (a, x) => a.filter((v) => v < x).length;
  const up = (a) => [...a].sort((x, y) => x - y);
  const opName = (op) => (op.at != null ? `element ${op.at} postaje ${op.value}` : `${span(op.from, op.to)}, manji od ${op.x}`);
  const answerOf = (out) => `manjih: ${out.join(" ")}`;
  const outcome = ({ nums, ops }) => { const a = [...nums], out = []; for (const op of ops) if (op.at != null) a[op.at] = op.value; else out.push(below(a.slice(op.from, op.to), op.x)); return out; };
  /** Prva i poslednja granica delova dužine `size` u nizu od n. */
  const parts = (n, size) => Array.from({ length: Math.ceil(n / size) }, (_, b) => [b * size, Math.min(b * size + size, n)]);
  const sortedBy = (a, size) => parts(a.length, size).flatMap(([l, r]) => up(a.slice(l, r)));

  // ---------- crtanje ----------
  const C = 54, X0 = 100;
  const cx = (i) => X0 + i * C;
  /** Red elemenata; `size` ih uokviri u delove te dužine. */
  function row(key, name, y, values, look = () => "idle", { sub = false, size = 0, box = () => "idle" } = {}) {
    return [label(`${key}l`, 8, y + 21, name, { size: 13 }), ...(size ? parts(values.length, size).map(([l, r], b) => mark.cell(`${key}b${b}`, cx(l) + 1, y - 4, (r - l) * C - 2, 40, "", { state: box(b) })) : []),
      ...values.map((v, i) => mark.cell(`${key}${i}`, cx(i) + 4, y, C - 8, 32, String(v), { size: 15, state: look(i), ...(sub ? { sub: String(i) } : {}) }))];
  }
  const drawOut = (out, y) => label("out", 8, y, out.length ? answerOf(out) : "manjih: još nijedan odgovor");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Granica nije poznata unapred, a niz se menja", height: 300,
    lead: "Koliko porudžbina od jedne do druge vredi manje od x? Slika pokazuje zašto gotov broj uz deo niza ne pomaže, zašto uređen deo pomaže, i zašto se ne uređuje ceo niz.",
    article: [
      ["Šta se traži", `
        <p>Dve operacije, proizvoljno izmešane: ${code("set(i, v)")} upiše novu vrednost, a ${code("below(l, r, x)")} vrati koliko elemenata od mesta l do r, bez r, ima vrednost manju od x. Mesto je redni broj porudžbine, vreme merenja ili dan, a x zadaje onaj ko pita.</p>
        <p>U polju za unos ${code("1..11<50")} pita koliko ih je manjih od 50, a ${code("4=35")} upisuje 35 na mesto 4. Poslednje polje je dužina bloka.</p>`],
      ["Zašto ovo nije još jedan zbir", `
        <p>Zbir dela niza je jedan broj, i može da se sačuva. ${page("data_structures/fenwick_tree", "Fenwick tree")} i ${page("data_structures/segment_tree", "segment tree")} žive od toga. Ovde odgovor za isti deo zavisi i od x, a x se menja od pitanja do pitanja. Uz deo bi moralo da stoji onoliko brojeva koliko ima različitih odgovora.</p>`],
      ["Ključno zapažanje", `
        <p>Svi ti odgovori zajedno su samo jedan <b>uređen spisak</b>. Koliko ih je manjih od x, isto je što i mesto na kom bi x stao, a to se nađe ${concept("binarna-pretraga", "polovljenjem")}. Jedan spisak dakle odgovara na svako x.</p>
        <p>Cena uređivanja je što se gubi mesto u nizu. Zato se ne uređuje sve, nego komad po komad: unutar komada je red po veličini, a komadi ostaju poređani po mestu.</p>`],
      ["Dve suprotne želje", `
        <p>Kratki komadi: ivice su kratke i izmena je jeftina, ali komada ima mnogo i u svaki se mora ući. Dugački komadi: obrnuto. Kad bi svaki korak koštao isto, ravnoteža bi bila oko √n, i odatle ime. Merenje u poređenju pokazuje da koraci ne koštaju isto, i da je najbolji blok duži.</p>`],
    ],
    frames(input) {
      const { nums, ops } = input, n = nums.length, q = ops.find((op) => op.at == null), f = [], inQ = (i) => i >= q.from && i < q.to;
      const lo = Math.min(4, n - 4), part = nums.slice(lo, lo + 4), s = up(part), all = nums.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i), hits = below(nums.slice(q.from, q.to), q.x), less = below(nums, q.x);
      const four = sortedBy(nums, 4);
      f.push({ rows: [["a", "iznos", nums, (i) => (inQ(i) ? (nums[i] < q.x ? "found" : "compare") : "dim"), nums.map((_, i) => String(i))]], top: `koliko ih je u ${span(q.from, q.to)} manjih od ${q.x}`, right: `pregledano: ${q.to - q.from}`, say: `Iznosi porudžbina po redu. Koliko ih od ${q.from} do ${q.to - 1} vredi manje od ${q.x}? Bez ikakve pripreme se pregleda svih ${elems(q.to - q.from)}, a odgovor je <b>${hits}</b>.` });
      f.push({ rows: [["a", "iznos", nums, (i) => (i >= lo && i < lo + 4 ? "active" : "dim"), nums.map((_, i) => String(i))]], table: s, top: `deo ${span(lo, lo + 4)}: odgovor zavisi od x`, right: "5 mogućih odgovora", say: `Kod zbira bi uz deo ${span(lo, lo + 4)} stajao jedan gotov broj. Ovde ne može: za malo x je odgovor 0, za veliko 4, a x se zna tek kad stigne pitanje.` });
      f.push({ rows: [["a", "iznos", nums, (i) => (i >= lo && i < lo + 4 ? "active" : "dim"), nums.map((_, i) => String(i))]], sorted: s, x: q.x, top: `isti deo, uređen: ${s.join(" ")}`, right: `manjih od ${q.x}: ${below(s, q.x)}`, say: `Ali svi ti odgovori stanu u jedan uređen spisak. Broj manjih od ${q.x} je mesto na kom bi ${q.x} stao, ovde <b>${below(s, q.x)}</b>. Za svako drugo x isti spisak, samo drugo mesto.` });
      f.push({ rows: [["o", "ceo uređen", all.map((e) => e.v), (k) => (k < less ? (inQ(all[k].i) ? "found" : "compare") : "dim"), all.map((e) => String(e.i))]], top: "uređen ceo niz: ko je odakle?", right: `manjih u celom nizu: ${less}`, say: `Zašto onda ne urediti ceo niz? Granica se nađe odmah, i levo od nje ih je ${less}. Ali ispod polja se vidi staro mesto: izmešano je, pa se ne zna ko je iz ${span(q.from, q.to)} bez pregleda svih. Red po mestu je izgubljen.` });
      f.push({ rows: [["o", "po komadima", four, () => "idle", null, 4]], top: "uređeno samo unutar komada", right: `komada: ${Math.ceil(n / 4)}`, say: `Sredina: niz se podeli na komade, ovde po četiri, i uredi se svaki za sebe. Komadi su i dalje poređani <b>po mestu</b>, a u svakom se granica nađe polovljenjem. Ono što od opsega ostane na ivicama pregleda se element po element.` });
      f.push({ kind: "bars", top: "jedno pitanje, niz od milion elemenata", answer: answerOf(outcome(input)), say: `Koliko dug treba da bude komad? Sa 64 je celih komada previše, sa 65.536 su ivice preduge. Broj koraka je najmanji negde između. Koliko tačno, odlučuje merenje, jer korak na ivici i korak u komadu ne koštaju isto. Za unos iznad: ${answerOf(outcome(input))}.` });
      return f;
    },
    draw(f) {
      if (f.kind === "bars") { const M = 1000000, cost = (s) => s + (M / s) * Math.log2(s), most = cost(64); return [...top(f), ...[64, 1024, 4096, 65536].flatMap((s, i) => { const v = cost(s), w = Math.max(6, (v / most) * 440); return [label(`bn${i}`, 24, 72 + i * 60, `komad od ${s.toLocaleString("sr-Latn")}`), mark.cell(`b${i}`, 180, 52 + i * 60, w, 30, "", { state: s === 4096 ? "found" : "compare" }), strong(`bv${i}`, 192 + w, 73 + i * 60, `${Math.round(v / 1000)} hiljada`)]; }), label("note", 24, 288, "koraka: jedna ivica i svi komadi, svaki korak računat jednako")]; }
      const out = [...top(f)];
      for (const [key, name, values, look, subs, size] of f.rows) out.push(...row(key, name, 60, values, look, { size }).map((m) => (subs && m.type === "cell" && /^\D\d+$/.test(m.key) ? { ...m, sub: subs[Number(m.key.slice(1))] } : m)));
      if (f.table) out.push(label("tl", 8, 176, "x do"), label("tl2", 8, 226, "manjih"), ...[...f.table, "više"].flatMap((v, i) => [mark.cell(`tx${i}`, 100 + i * 90, 156, 82, 32, String(v), { size: 15 }), mark.cell(`tc${i}`, 100 + i * 90, 206, 82, 32, String(i < 4 ? below(f.table, v) : 4), { size: 15, state: "compare" })]));
      if (f.sorted) out.push(label("sl", 8, 176, "uređen deo"), ...f.sorted.map((v, i) => mark.cell(`sx${i}`, 100 + i * 90, 156, 82, 32, String(v), { size: 15, state: v < f.x ? "found" : "idle" })), strong("sn", 100, 226, `granica za x = ${f.x}: posle ${below(f.sorted, f.x)}.`));
      return out;
    },
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz", name: "Prolaz", file: "scan", title: "Izmena je jedan upis, a pitanje pregleda sve", height: 200,
    time: "O(n)", space: "O(n)",
    lead: "Samo niz. Ništa nije pripremljeno, pa ništa i ne zastareva.",
    pro: "Najjeftinija moguća izmena; brojanje ide redom kroz memoriju, pa je na kratkom nizu najbrže", con: "Pitanje raste srazmerno sa dužinom opsega",
    article: [
      ["Ideja", `<p>${code("items[from..to].iter().filter(|v| **v < x).count()")}. Granica x se poredi sa svakim elementom opsega.</p>`],
      ["Zašto je brojanje brzo", `<p>Poređenje daje 0 ili 1, i ti brojevi se samo saberu. Prevodilac zato ne mora da pravi grananje, pa nema šta ni da se promaši, i poredi po nekoliko elemenata jednom naredbom. Ista petlja se koristi i za ivice u sledećem rešenju, i zato su one jeftine.</p>`],
      ["Kad je dovoljno", `<ul><li>Niz do hiljadak elemenata: u merenju sa smenom izmena i pitanja tu je prolaz ispred oba druga rešenja.</li><li>Izmena je mnogo više od pitanja.</li><li>Opsezi su kratki, ma koliki niz bio.</li></ul>`],
      ["Zamka", `<p>Kad se pitanje postavlja za svaki element, na primer „koliko je prethodnih jeftinijih od ovog“, prolaz postaje O(n²). Za to nije potrebna ni struktura sa izmenama: dovoljno je spajanje uređenih polovina, kao u ${page("algorithms/merge_sort", "Merge sort")}.</p>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], out = [], f = []; let read = 0;
      const snap = (o) => f.push({ a: [...a], out: [...out], right: `pregledano: ${read}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["items: items.to_vec(),"], say: "Čuva se samo niz." });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`;
        if (op.at != null) { const was = a[op.at]; a[op.at] = op.value; return snap({ look: (i) => (i === op.at ? "active" : "idle"), top: cap, hl: ["self.items[at] = value;"], say: `Na mestu ${op.at} je bilo ${was}, a sada je ${op.value}. Jedan upis, i to je sve.` }); }
        const hit = a.slice(op.from, op.to).filter((v) => v < op.x); read += op.to - op.from; out.push(hit.length);
        snap({ look: (i) => (i < op.from || i >= op.to ? "dim" : a[i] < op.x ? "found" : "compare"), top: cap, hl: ["self.items[from..to].iter().filter(|v| **v < x).count()"], say: `Svaki od ${op.to - op.from} iz opsega se uporedi sa ${op.x}. ${hit.length ? `Manji su ${hit.join(", ")}: ukupno <b>${hit.length}</b>.` : "Nijedan nije manji: <b>0</b>."}` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno pregledano: ${read}`, answer: answerOf(out), hl: ["pub fn below(&self, from: usize, to: usize, x: i32) -> usize {"], say: `Pregledano je ukupno ${elems(read)}. Izmene nisu koštale ništa, a svako pitanje je krenulo iz početka.` });
      return f;
    },
    draw: (f) => [...top(f), ...row("a", "niz", 70, f.a, f.look, { sub: true }), drawOut(f.out, 178)],
  };

  /** Isto što i u Rustu: stara vrednost izađe, nova uđe, pomere se samo oni između. */
  function shift(part, old, value) {
    const out = below(part, old), into = below(part, value), next = [...part]; next.splice(out, 1); const to = into > out ? into - 1 : into; next.splice(to, 0, value);
    return { next, out, to, moved: Math.abs(to - out) };
  }

  // ---------- 2. blokovi ----------
  const blocks = {
    id: "blokovi", tab: "2. Sqrt decomposition", name: "Sqrt decomposition", file: "blocks", title: "Uređeno unutar bloka, a blokovi po mestu", height: 260, best: true,
    time: "O(√n · log n)", space: "O(n)",
    lead: "Uz niz stoji i kopija u kojoj je svaki blok uređen za sebe. Celi blokovi u opsegu odgovaraju polovljenjem, a ivice se pregledaju u običnom nizu.",
    pro: "I izmena i pitanje su jeftini, uz samo jednu dodatnu kopiju niza i vrlo malo koda", con: "Dužina bloka mora da se izabere; za čist zbir ili najmanji stabla su bolja",
    article: [
      ["Ideja", `<p>Dva niza iste dužine. ${code("items")} čuva pravi redosled, a ${code("sorted")} iste vrednosti, uređene unutar svakog bloka. Opseg se raspadne na početak nepotpunog bloka, nekoliko celih, i ostatak poslednjeg. Za ivice služi prvi niz, za cele blokove drugi.</p>`],
      ["Zašto je tačno", `<p>Svaki blok u oba niza sadrži iste vrednosti, samo drugačije poređane, a broj manjih od x od redosleda ne zavisi. Zato je za ceo blok svejedno koji se niz pita. Za deo bloka nije: u ${code("sorted")} se ne zna ko je iz kog dela, i zato ivice moraju u ${code("items")}.</p>`],
      ["Izmena bez ponovnog uređivanja", `<p>U bloku se menja jedna vrednost, a ostale su već poređane. Nađe se mesto stare i mesto nove, i pomere se za jedno polje samo oni između. ${code("copy_within")} to uradi kao jedno premeštanje memorije, vidi ${concept("copy-within", "copy_within")}. Ponovno uređivanje celog bloka bi dalo isto, uz više posla.</p>
        <p>Dva smera se razlikuju za jedan: kad nova ide desno od stare, stara je već izašla ispred nje, pa se upisuje na ${code("into - 1")}.</p>`],
      ["Koliko dug blok", `<p>Pitanje košta oko s koraka na ivicama i n/s polovljenja od po log₂ s koraka. Izjednačavanjem se dobije s blizu √(n · log n), pa je i cena O(√n · log n). Ali korak na ivici je deo prolaza kroz susedna polja, a svako polovljenje kreće na drugom mestu u memoriji. Zato se isplati duži blok. Kolika je razlika, meri se: tabela je u poređenju.</p>`],
      ["Opseg bez ijednog celog bloka", `<p>Kad su obe ivice u istom bloku, ili u susednim, ${code("first >= last")} i opseg se samo pregleda. Bez te provere bi leva ivica išla do kraja bloka, a desna od njegovog početka, i neki elementi bi se brojali dvaput ili bi se brojali i oni van opsega. Test ${code("edges_without_the_check_count_twice")} pokazuje: za opseg od 2 elementa pregledalo bi se 6.</p>`],
      ["Šta sve može da stoji uz blok", `<p>Ovo je prava snaga podele: uz blok sme da stoji <b>bilo šta</b> što se napravi iz njegovih elemenata i ne mora da ume da se spoji sa susednim blokom. Uređen spisak, tabela učestalosti, skup različitih vrednosti. Stablo traži da se odgovor roditelja jeftino napravi od odgovora dece, i kad to ne ide, ono gubi prednost. Još primera je u pojmu ${concept("podela-na-blokove", "Square root decomposition")}.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("partition_point")} vraća broj onih za koje uslov važi, dakle baš traženi broj, a ne mesto koje još treba tumačiti. Vidi ${concept("partition-point", "partition_point")}.</li>
        <li>${code("from.div_ceil(size)")} i ${code("to / size")} zajedno preskoče i poslednji, kraći blok: on nikad nije „ceo“, pa ide kao ivica.</li>
        <li>${code("std::mem::replace")} upiše novu vrednost i vrati staru, koja treba za traženje u uređenom bloku.</li></ul>`],
    ],
    frames({ nums, ops, size }) {
      const a = [...nums], n = a.length, out = [], f = []; let s = sortedBy(a, size), steps = 0, toldSet = false, toldWhole = false;
      const snap = (o) => f.push({ a: [...a], s: [...s], out: [...out], right: `koraka: ${steps}`, la: () => "idle", ls: () => "idle", box: () => "idle", ...o });
      snap({ top: `blokovi dužine ${size}`, hl: ["block.sort_unstable();"], say: `Gore je niz, a dole ista vrednost po blokovima, uređena samo <b>unutar</b> svakog. Blokova je ${Math.ceil(n / size)}${n % size ? ", a poslednji je kraći" : ""}.` });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`;
        if (op.at != null) {
          const b = Math.floor(op.at / size), from = b * size, to = Math.min(from + size, n), old = a[op.at], { next, out: gone, to: into, moved } = shift(s.slice(from, to), old, op.value);
          snap({ la: (i) => (i === op.at ? "active" : "idle"), ls: (i) => (i === from + gone ? "compare" : "idle"), box: (x) => (x === b ? "active" : "idle"), top: cap, hl: ["let old = std::mem::replace(&mut self.items[at], value);", "let out = block.partition_point(|v| *v < old);"], say: `Mesto ${op.at} je u bloku ${b}. Stara vrednost je ${old}, i u uređenom bloku se nađe polovljenjem. ${toldSet ? "" : "Ostali blokovi za ovu izmenu i ne saznaju."}` });
          a[op.at] = op.value; s = [...s.slice(0, from), ...next, ...s.slice(to)]; steps += moved + 1; toldSet = true;
          return snap({ la: (i) => (i === op.at ? "found" : "idle"), ls: (i) => (i === from + into ? "found" : (i - from - gone) * (i - from - into) <= 0 && i !== from + into ? "seen" : "idle"), box: (x) => (x === b ? "active" : "idle"), top: cap, hl: [into > gone ? "block[into - 1] = value;" : "block[into] = value;"], say: `${op.value} dolazi na svoje mesto u bloku, a pomereno je usput: ${moved}. Ništa se ne uređuje iznova.` });
        }
        const first = Math.ceil(op.from / size), last = Math.floor(op.to / size), inside = (i) => i >= op.from && i < op.to, all = below(a.slice(op.from, op.to), op.x), color = (i) => (a[i] < op.x ? "found" : "compare");
        if (first >= last) {
          steps += op.to - op.from; out.push(all);
          return snap({ la: (i) => (inside(i) ? color(i) : "dim"), top: `${cap}: nijedan ceo blok`, hl: ["if first >= last {", "return loose(&self.items[from..to]);"], say: `U opsegu nema nijednog celog bloka, pa uređena kopija ne pomaže. Pregleda se ${elems(op.to - op.from)}, i manjih je <b>${all}</b>.` });
        }
        const start = first * size, end = last * size; let sum = 0;
        for (let b = first; b < last; b++) {
          const c = below(s.slice(b * size, b * size + size), op.x), before = sum; sum += c; steps += Math.floor(Math.log2(size)) + 1;
          snap({ la: (i) => (inside(i) ? "seen" : "dim"), ls: (i) => (Math.floor(i / size) !== b ? "idle" : s[i] < op.x ? "found" : "compare"), box: (x) => (x === b ? "active" : x >= first && x < b ? "seen" : "idle"), top: `${cap}: ceo blok ${b}`, hl: ["count += block.partition_point(|v| *v < x);"], say: `Blok ${b} je ceo u opsegu. Granica za ${op.x} je posle ${c}. polja, pa je manjih: ${c}. ${toldWhole ? "" : "Zašto baš ti i gde su u nizu, nije važno: blok je ceo unutra. "}Zbir je ${before} + ${c} = ${sum}.` });
          toldWhole = true;
        }
        const loose = [...a.keys()].filter((i) => inside(i) && (i < start || i >= end)), c = loose.filter((i) => a[i] < op.x).length; steps += loose.length; out.push(all);
        snap({ la: (i) => (loose.includes(i) ? color(i) : inside(i) ? "seen" : "dim"), box: (x) => (x >= first && x < last ? "seen" : "idle"), top: `${cap}: ${loose.length ? "ivice" : "ivica nema"}`, hl: ["count += loose(&self.items[from..start]);", "count + loose(&self.items[end..to])"], say: loose.length ? `Na ivicama je ostalo ${elems(loose.length)}: ${loose.map((i) => a[i]).join(", ")}. Njihovi blokovi su samo delom u opsegu, pa se gleda gornji niz. Manjih: ${c}. Ukupno ${sum} + ${c} = <b>${all}</b>.` : `Opseg se poklapa sa granicama blokova, pa se nijedan element ne gleda pojedinačno. Ukupno <b>${all}</b>.` });
      });
      snap({ la: () => "seen", ls: () => "seen", top: "kraj", right: `ukupno koraka: ${steps}`, answer: answerOf(out), hl: ["pub fn below(&self, from: usize, to: usize, x: i32) -> usize {"], say: `Koraka je ukupno ${steps}. Na dvanaestak elemenata od toga nema koristi; dobitak dolazi kad blok ima hiljade elemenata, a polovljenje kroz njega desetak koraka.` });
      return f;
    },
    draw: (f, { size }) => [...top(f), ...row("a", "niz", 60, f.a, f.la, { sub: true }), ...row("s", "po blokovima", 150, f.s, f.ls, { size, box: f.box }), drawOut(f.out, 240)],
  };

  // ---------- 3. stablo uređenih delova ----------
  const tree = {
    id: "stablo", tab: "3. Stablo uređenih delova", name: "Stablo uređenih delova", file: "tree", title: "Brže pitanje, ali izmena prolazi kroz ceo niz", height: 320,
    time: "O(n)", space: "O(n log n)",
    lead: "U redu k su uređeni delovi od 2ᵏ elemenata, kao posle svakog koraka spajanja u merge sortu. Pitanje uzme najviše dva dela po redu, a izmena mora da popravi po jedan deo u svakom redu.",
    pro: "Pitanje je O(log² n), pa pobeđuje kad se niz skoro ne menja", con: "Izmena pomera elemente i u najdužem delu, koji je dugačak kao ceo niz; memorija raste sa logaritmom",
    article: [
      ["Ideja", `<p>Ako jedan nivo blokova pomaže, zašto ne svi odjednom? Redovi sa delovima od 1, 2, 4, 8... elemenata, svaki deo uređen. To su međukoraci algoritma ${page("algorithms/merge_sort", "Merge sort")}, samo se nijedan ne baca, pa se struktura zove i <i>merge sort tree</i>.</p>`],
      ["Pitanje", `<p>Ivice se penju red po red kao u ${page("data_structures/segment_tree", "segment tree-u")} odozdo: deo se uzima kad mu roditelj štrči iz opsega. Najviše dva dela po redu, u svakom jedno polovljenje, ukupno O(log² n).</p>`],
      ["Gde se lomi", `<p>Stablo sa zbirovima posle izmene popravi po jedan <b>broj</b> u svakom redu. Ovde je u svakom redu po jedan <b>uređen deo</b>, i u njemu se elementi pomeraju. Najduži deo ima bar pola niza. Za milion elemenata to je do pola miliona pomerenih brojeva u poslednjem redu, i još toliko u svim ostalim zajedno.</p>
        <p>Pomeranje jeste brzo, jer je to jedno kopiranje memorije, ali raste srazmerno sa n. Zato je u najgorem slučaju izmena O(n), i tu blokovi pobeđuju.</p>`],
      ["Kad je baš ovo pravo", `<p>Kad se niz posle pravljenja ne menja, ili se menja vrlo retko. Uz jednu izmenu na 99 pitanja stablo u merenju ume da bude brže od blokova. Ako izmena uopšte nema, i ono ima bolju zamenu: ${page("data_structures/wavelet_tree", "Wavelet tree")} čuva samo bitove umesto celih brojeva.</p>`],
      ["Može li i izmena da bude brza", `<p>Može, ako umesto uređenog niza u svakom delu stoji uređeno stablo koje ume i da broji manje od x. Tada su i izmena i pitanje O(log² n), a cena je mnogo čvorova razbacanih po memoriji i mnogo više koda. Nije mereno ovde.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("at >> k << k")} zaokruži mesto na početak njegovog dela u redu k.</li>
        <li>Red se pravi iz prethodnog stabilnim ${code("sort")}, a ne ${code("sort_unstable")}. Dokumentacija za ${code("slice::sort")} kaže da prepoznaje već uređene delove ulaza i da za delimično uređen niz može da bude bolji izbor, a ovde su to baš dva uređena niza jedan iza drugog.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const a = [...nums], n = a.length, out = [], f = []; let steps = 0, told = false;
      const make = () => { const r = [[...a]]; for (let size = 2; size <= n; size *= 2) r.push(sortedBy(a, size)); return r; };
      const snap = (o) => f.push({ rows: make(), out: [...out], right: `koraka: ${steps}`, look: () => "idle", box: () => "idle", ...o });
      snap({ top: "redovi uređenih delova", hl: ["part.sort();"], say: `Prvi red je niz. U svakom sledećem su delovi dvaput duži, i svaki je uređen. Isti broj je tako zapisan ${make().length} puta, po jednom u svakom redu.` });
      ops.forEach((op, k) => {
        const cap = `${k + 1}. ${opName(op)}`, rows = make();
        if (op.at != null) {
          const old = a[op.at], info = rows.map((r, j) => { const from = (op.at >> j) << j, to = Math.min(from + 2 ** j, n); return { from, ...shift(r.slice(from, to), old, op.value) }; }), moved = info.reduce((x, y) => x + y.moved, 0);
          snap({ look: (j, i) => (i === info[j].from + info[j].out ? "compare" : "idle"), box: (j, b) => (b === op.at >> j ? "active" : "idle"), top: cap, hl: ["let out = part.partition_point(|v| *v < old);"], say: `Element ${op.at} pripada po jednom delu u svakom redu. Stara vrednost ${old} mora da izađe iz svih.` });
          a[op.at] = op.value; steps += moved + rows.length;
          return snap({ look: (j, i) => { const p = info[j], x = i - p.from; return x === p.to ? "found" : (x - p.out) * (x - p.to) <= 0 ? "seen" : "idle"; }, box: (j, b) => (b === op.at >> j ? "active" : "idle"), top: cap, hl: ["part.copy_within(out + 1..into, out);", "part.copy_within(into..out, into + 1);"], say: `${op.value} ulazi u svaki od njih, a pomereno je ukupno: ${moved}. Što je red niže na slici, to je deo duži, pa jedna izmena može da pomeri i skoro ceo niz.` });
        }
        let lo = op.from, hi = op.to, sum = 0; const taken = [];
        for (let j = 0; lo < hi && j < rows.length; j++) {
          const now = []; if (lo % 2) now.push(lo++); if (hi % 2) now.push(--hi);
          const from = lo, to = hi;
          const got = now.map((b) => below(rows[j].slice(b * 2 ** j, (b + 1) * 2 ** j), op.x)), add = got.reduce((x, y) => x + y, 0); sum += add; steps += now.length * (j + 1);
          lo >>= 1; hi >>= 1; const before = [...taken]; now.forEach((b) => taken.push([j, b])); const done = lo >= hi;
          if (!now.length && !done) continue;
          if (done) out.push(sum);
          const has = (list, r, b) => list.some(([x, y]) => x === r && y === b), mine = now.map((b) => [j, b]);
          snap({ look: (r, i) => { const b = i >> r; return has(mine, r, b) ? (rows[r][i] < op.x ? "found" : "compare") : has(before, r, b) ? "seen" : "idle"; }, box: (r, b) => (has(mine, r, b) ? "active" : has(before, r, b) ? "seen" : "idle"), top: `${cap}: delovi od ${2 ** j}`, hl: ["whole.partition_point(|v| *v < x)", ...(now.includes(to) ? ["count += part(hi);"] : []), ...(now.length > 1 || !now.includes(to) ? ["count += part(lo);"] : [])], say: `Uzima se ${now.map((b, i) => `${span(b * 2 ** j, (b + 1) * 2 ** j)} (${got[i]})`).join(" i ")}${told ? "" : ", jer bi dvaput duži deo izašao iz opsega. U zagradi je broj manjih"}. ${done ? `Ostatka nema: ukupno <b>${sum}</b>.` : `Ostatak ${span(from * 2 ** j, to * 2 ** j)} ide u dvaput duže delove. Do sada ${sum}.`}` });
          told = true;
        }
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno koraka: ${steps}`, answer: answerOf(out), hl: ["pub fn below(&self, from: usize, to: usize, x: i32) -> usize {"], say: `Koraka je ukupno ${steps}. Pitanja su jeftina, a svaka izmena bi na nizu od milion elemenata prošla kroz dvadeset redova, i u najdužem delu pomerila u proseku preko sto hiljada brojeva.` });
      return f;
    },
    draw: (f) => [...top(f), ...f.rows.flatMap((r, j) => row(`r${j}_`, j ? `delovi od ${2 ** j}` : "niz", [44, 118, 168, 218][j], r, (i) => f.look(j, i), { sub: !j, size: j ? 2 ** j : 0, box: (b) => f.box(j, b) })), drawOut(f.out, 304)],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["scan", "prolaz"], ["blocks", "blokovi"], ["tree", "stablo uređenih delova"]];
  const LAYS = [["pola", "izmena i pitanje naizmenično"], ["citanje", "jedna izmena na 99 pitanja"], ["izmene", "99 izmena na jedno pitanje"]];
  const compare = {
    nLabel: "dužina niza",
    layouts: LAYS,
    benchNote: "Nanosekunde po operaciji, gde je operacija izmena ili pitanje. Vrednosti, mesta, opsezi i granica x su nasumični, i svaki krug dobija nove. Dužina bloka je 4 · √n. Medijana do 9 krugova od po najmanje 10 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: sqrt decomposition",
    verdict(bench, num) {
      const H = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brža` : mine / other >= 1.1 ? `${r(mine / other)} puta sporija` : "otprilike jednako brza");
      const p = at(bench.pola, H), mem = at(bench.memorija, M);
      const lost = (name) => LAYS.flatMap(([lay, text]) => { const x = bench[lay].filter((row) => row[name] * 1.1 < row.blocks); return x.length ? [`${text}, n = ${x.map((row) => `${num(row.n)} (${t(row[name])} prema ${t(row.blocks)})`).join(", ")}`] : []; });
      const list = (name) => { const l = lost(name); return l.length ? l.join("; ") : "ni u jednom merenju"; };
      const bestOf = (key) => bench.blok.filter((x) => x[key] != null).reduce((x, y) => (y[key] < x[key] ? y : x));
      const bests = [[10000, "n10000"], [H, "n100000"], [M, "n1000000"]].map(([n, key]) => ({ n, s: bestOf(key).n, v: bestOf(key)[key] }));
      const far = bests.at(-1), rootish = at(bench.blok, 1024).n1000000;
      return `<p>Jedino rešenje kod kog ni izmena ni pitanje ne rastu srazmerno sa nizom. Kad se smenjuju na ${num(H)} elemenata, podela na blokove troši ${t(p.blocks)} po operaciji. Prema prolazu (${t(p.scan)}) je ${versus(p.blocks, p.scan)}, a prema stablu uređenih delova (${t(p.tree)}) ${versus(p.blocks, p.tree)}.</p>
        <table><thead><tr><th>n = ${num(M)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${LAYS.map(([lay, text]) => `<tr><td>${text}</td>${NAMES.map(([k]) => `<td>${t(at(bench[lay], M)[k])}</td>`).join("")}</tr>`).join("")}
        <tr><td>bajtova po elementu</td>${NAMES.map(([k]) => `<td>${r(mem[k])}</td>`).join("")}</tr></tbody></table>
        <ul><li><b>Gde gubi od prolaza:</b> ${list("scan")}.</li>
        <li><b>Gde gubi od stabla uređenih delova:</b> ${list("tree")}. Stablo za to na ${num(M)} elemenata troši ${r(mem.tree / mem.blocks)} puta više memorije.</li>
        <li><b>Koliko dug blok:</b> kad se izmene i pitanja smenjuju, najbrži izmereni blok je ${bests.map((b) => `${num(b.s)} za n = ${num(b.n)} (koren je ${num(Math.round(Math.sqrt(b.n)))})`).join(", ")}. Na ${num(M)} elemenata blok od 1.024, skoro tačno koren, traje ${t(rootish)} po operaciji, a najbrži ${t(far.v)}.</li></ul>
        <table><thead><tr><th>dužina bloka</th>${bests.map((b) => `<th>n = ${num(b.n)}</th>`).join("")}</tr></thead><tbody>
        ${bench.blok.map((x) => `<tr><td>${num(x.n)}</td>${["n10000", "n100000", "n1000000"].map((k) => `<td>${x[k] == null ? "–" : t(x[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kad se izmene i pitanja smenjuju, i prolaz i stablo rastu srazmerno sa n, svaki zbog druge polovine posla: prolaz u pitanjima, stablo u izmenama. Blokovi rastu mnogo blaže, jer nijedna njihova operacija ne dodiruje ceo niz.</p>
        <p>Tabela sa dužinom bloka ima dno, a oko njega je plitka. Promašaj za dvaput zato ne boli mnogo, a promašaj za deset puta boli. Dno nije na √n, nego desno od njega, jer je element na ivici jeftiniji od ulaska u još jedan blok.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>posao</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>niz do hiljadak elemenata</td><td>prolaz</td></tr>
        <tr><td>zbir ili broj po delu, uz izmene</td><td>${page("data_structures/fenwick_tree", "Fenwick tree")}</td></tr>
        <tr><td>najmanji ili najveći, uz izmene</td><td>${page("data_structures/segment_tree", "segment tree")}</td></tr>
        <tr><td>manji od x, uz izmene</td><td>blokovi</td></tr>
        <tr><td>manji od x, bez izmena</td><td>${page("data_structures/wavelet_tree", "wavelet tree")}</td></tr>
        <tr><td>podaci su u bazi</td><td>upit sa oba uslova, i indeks po onom koji više suzi</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>blokovi</th><th>stablo uređenih delova</th></tr></thead><tbody>
        <tr><td>dodaj isto celom opsegu</td><td>petlja</td><td>dug uz blok; slika u tabu „Dublje“</td><td>dug u delovima, i ponovno spajanje iznad ivica</td></tr>
        <tr><td>k-ti najmanji u opsegu</td><td>kopija i izbor</td><td>polovljenje po vrednosti, uz ${code("below")} u svakom koraku</td><td>isto, sa bržim ${code("below")}</td></tr>
        <tr><td>koliko ih je između x i y</td><td>uslov u petlji</td><td>${code("below(y) - below(x)")}</td><td>${code("below(y) - below(x)")}</td></tr>
        <tr><td>ubaci element u sredinu</td><td>${code("insert")}</td><td>svaki blok kao poseban ${code("Vec")}, i deljenje kad naraste</td><td>pravi se iznova</td></tr>
        <tr><td>koliko ima <b>različitih</b> u opsegu</td><td>skup u petlji</td><td>ne može samo iz odgovora blokova</td><td>ne može samo iz odgovora delova</td></tr></tbody></table>`],
      ["Kad za blok stoji samo zbir", `
        <p>Najjednostavniji oblik ove podele uz blok čuva zbir. Taj oblik je meren uz zadatak ${page("problems/leetcode_0307_range_sum_query_mutable", "Range Sum Query - Mutable")}, i tamo se vidi i kad gubi: za zbir postoji Fenwick tree, koji je jednako kratak. Zato je na ovoj stranici izabrano pitanje za koje takve zamene nema.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uređen blok bez obične kopije.</b> Uštedi pola memorije, ali ivice tada moraju uz vrednost da čuvaju i mesto, pa ušteda nestane.</li>
        <li><b>Brojači po vrednosti.</b> Ako se i vrednosti podele na grupe, uz svaki blok može da stoji koliko ih je do njega u svakoj grupi, pa polovljenje nestane. Izmena je tada O(√n) umesto pomeranja u bloku. Više koda i memorije; nije mereno ovde.</li>
        <li><b>Sva pitanja poznata unapred.</b> Urede se po x, pa se elementi redom uključuju u Fenwick tree. Bez izmena je to O(log n) po pitanju, a pitanja ne smeju da čekaju jedno drugo.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const MODEL = (s) => ({ edge: s, whole: Math.round((1000000 / s) * Math.log2(s)) });
  const DEBT0 = [40, 15, 70, 25, 90, 10, 55, 30, 65, 20, 85, 45], DEBT1 = DEBT0.map((v, i) => (i === 2 || i === 3 ? v + 10 : v));
  const figures = {
    "Ravnoteža dva posla": {
      label: "Milion elemenata: koraka na ivicama i u celim blokovima", height: 230,
      frames: () => [
        [256, "Kratak blok. Ivice su ništa, ali blokova je skoro četiri hiljade, i u svakom osam koraka polovljenja."],
        [1024, "Blok od 1.024, skoro tačno koren. <b>Broj</b> blokova i dužina ivice su izjednačeni, ali u svakom bloku ima još i deset koraka, pa celi blokovi i dalje preovlađuju."],
        [4096, "Blok od 4.096. Dva posla su sada otprilike ista. To je blizu najboljeg mesta kad bi svaki korak koštao jednako."],
        [16384, "Predugačak blok. Ulazaka je malo, ali ivica je pojela dobitak. Pošto je korak na ivici jeftiniji, merenje ipak pomera najbolje mesto malo udesno od prethodne slike."],
      ].map(([s, say]) => ({ s, say })),
      draw(f) { const { edge, whole } = MODEL(f.s), w = (v) => Math.max(5, (v / 31250) * 500), big = Math.max(edge, whole); return [strong("t", 24, 34, `blok od ${f.s.toLocaleString("sr-Latn")}: ukupno ${(edge + whole).toLocaleString("sr-Latn")}`), label("e", 24, 74, "ivica, do jednog bloka"), mark.cell("eb", 24, 84, w(edge), 32, "", { state: edge === big ? "compare" : "seen" }), strong("ev", 36 + w(edge), 106, edge.toLocaleString("sr-Latn")), label("w", 24, 154, "polovljenje u celim blokovima"), mark.cell("wb", 24, 164, w(whole), 32, "", { state: whole === big ? "compare" : "seen" }), strong("wv", 36 + w(whole), 186, whole.toLocaleString("sr-Latn"))]; },
    },
    "Isto celom opsegu: dug uz blok": {
      label: "Svima od mesta 2 do 11 dodaje se 10, pa se broje manji od 50", height: 250,
      frames: () => [
        { s: sortedBy(DEBT0, 4), debt: [0, 0, 0], say: "Tri uređena bloka i uz svaki <b>dug</b>, za sada nula. Treba dodati 10 svima od mesta 2 do kraja. Izmena element po element bi pomerila skoro sve." },
        { s: sortedBy(DEBT1, 4), debt: [0, 0, 0], hot: 0, say: "Prvi blok je samo delom u opsegu. Dva njegova elementa, 70 i 25, dobijaju po 10, i taj jedan blok se uredi iznova." },
        { s: sortedBy(DEBT1, 4), debt: [0, 10, 10], hot: 3, say: "Druga dva su cela u opsegu. Kad <b>svi</b> dobiju isto, redosled u bloku se ne menja, pa se elementi i ne diraju: samo se upiše dug od 10." },
        { s: sortedBy(DEBT1, 4), debt: [0, 10, 10], ask: true, say: "Pitanje „manji od 50“ se bloku sa dugom postavlja kao „manji od <b>40</b>“. Prvi blok daje 3, druga dva po 2 i 1, ukupno <b>6</b>. Isto odlaganje postoji i u segment tree-u, samo na svim nivoima." },
      ],
      draw: (f) => [strong("t", 8, 30, f.ask ? "manji od 50" : "blokovi i njihov dug"), ...row("s", "po blokovima", 66, f.s, (i) => { const b = Math.floor(i / 4); return f.ask ? (f.s[i] < 50 - f.debt[b] ? "found" : "compare") : f.hot === 0 && b === 0 ? "active" : "idle"; }, { size: 4, box: (b) => (f.hot === 0 && b === 0 ? "active" : "idle") }),
        label("dl", 8, 153, "dug", { size: 13 }), ...f.debt.map((d, b) => mark.cell(`d${b}`, cx(b * 4) + 60, 132, 96, 32, d ? `+${d}` : "0", { size: 15, state: f.hot === 3 && b ? "active" : "idle" })), ...(f.ask ? [label("ql", 8, 211, "pita se", { size: 13 }), ...f.debt.map((d, b) => mark.cell(`q${b}`, cx(b * 4) + 60, 190, 96, 32, `< ${50 - d}`, { size: 15, state: "active" }))] : [])],
    },
  };
  const deep = {
    title: "Sqrt decomposition: dva nivoa su često dovoljna",
    figures,
    article: [
      ["Čemu služi", `
        <p>Za pitanja nad opsegom kod kojih se odgovor za dve polovine ne spaja jeftino u odgovor za celinu, a podaci se pritom menjaju. Broj transakcija ispod praga u zadatom periodu, broj senzora iznad granice na deonici, mesto jedne vrednosti među susednima.</p>
        <p>Osim toga, služi i kao prvo rešenje: tri petlje koje se lako provere, pre nego što se odluči da li stablo vredi truda.</p>`],
      ["Ravnoteža dva posla", `
        <p>Na slici su samo koraci, bez merenja. Zbir s + (n / s) · log₂ s ima jedno dno. Pravo dno zavisi od računara: koliko elemenata se poredi jednom naredbom i koliko košta skok na drugo mesto u memoriji. Zato je dužina bloka parametar u ${code("Blocks::new")}, a ne konstanta zakopana u kodu, i test ${code("every_block_size")} proverava da nijedna dužina ne menja odgovor.</p>`],
      ["Isto celom opsegu: dug uz blok", `
        <p>Izmena celog opsega košta uređivanje najviše dva bloka i po jedan upis za svaki ceo blok između. Ivični blok sme da se uredi i jeftinije: oni koji su dobili 10 i oni koji nisu već su, svako za sebe, u pravom redosledu, pa je dovoljno spojiti dva niza.</p>
        <p>Pri čitanju jednog elementa dug se mora dodati. Ko to zaboravi, dobija staru vrednost, i to samo u blokovima koji su nekad bili celi u izmeni. Ovaj oblik nije u kodu uz stranicu.</p>`],
      ["Ista podela na drugim mestima", `
        <ul><li><b>Datoteke sa kolonama</b> uz svaki komad čuvaju najmanju i najveću vrednost, pa se ceo komad preskoči kad granica ne može da bude u njemu.</li>
        <li><b>${page("data_structures/b_tree", "B-tree")}</b> ima mnogo ključeva u čvoru iz istog razloga: nekoliko susednih poređenja je jeftinije od još jednog skoka.</li>
        <li><b>${page("data_structures/sparse_table", "Sparse table")}</b> uz blokove postaje mali: tabela stoji samo nad najmanjima blokova.</li></ul>`],
      ["Analogija", `
        <p>Arhiva u kojoj su fascikle poređane po datumu, a papiri unutar svake po iznosu. Za pitanje „koliko računa ispod 50 u martu i aprilu“ uzmu se fascikle za ta dva meseca i u svakoj se odmah nađe granica. Nov račun menja jednu fasciklu. Da je sve u jednoj, po iznosu, meseci bi bili izmešani; da je svaki dan u svojoj, otvaralo bi ih se šezdeset.</p>`],
      ["Kako se implementira", `
        <ol><li>Prvo napiši prolaz. On je i ivica i merilo za test.</li><li>Dodaj uređenu kopiju, blok po blok, kroz ${code("chunks_mut")}.</li><li>U pitanju izračunaj prvi i poslednji ceo blok, i odmah reši slučaj kad celih nema.</li><li>U izmeni pomeri samo elemente između starog i novog mesta.</li><li>Testiraj sa dužinama bloka 1, 2, 3 i dužom od niza: tada pucaju granice.</li><li>Izmeri nekoliko dužina na svojim podacima, pa izaberi.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> samo dva niza, pa se podaci čitaju redom i nema pokazivača.</li><li><b>Za:</b> uz blok staje bilo kakav spremljen odgovor.</li><li><b>Za:</b> izmena kvari samo svoj blok, pa ostali mogu za to vreme da se čitaju, ako svaki ima svoju bravu.</li><li><b>Protiv:</b> √n je na velikom nizu i dalje mnogo veće od logaritma.</li><li><b>Protiv:</b> najbolja dužina bloka zavisi od n i od odnosa izmena i pitanja, pa se posle velike promene podataka bira ponovo.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${concept("podela-na-blokove", "Square root decomposition")}</b>, pojam: i podela izmena po vremenu, i pitanja poznata unapred.</li>
        <li><b>${page("data_structures/fenwick_tree", "Fenwick tree")}</b> i <b>${page("data_structures/segment_tree", "Segment tree")}</b>: kad se odgovor delova jeftino spaja.</li>
        <li><b>${page("data_structures/wavelet_tree", "Wavelet tree")}</b>: isto pitanje kad se niz ne menja.</li></ul>`],
    ],
  };

  LC.start({
    title: "Sqrt decomposition", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Koliko ih je u opsegu manjih od x, uz izmene: niz je podeljen na blokove uređene iznutra, pa se celi blokovi pitaju polovljenjem, a ivice pregledaju.",
    input: {
      fields: [{ id: "nums", label: "niz", size: 32 }, { id: "ops", label: "redom", size: 34 }, { id: "size", label: "blok", size: 3 }],
      presets: [
        { label: "Porudžbine ispod 50, uz jednu izmenu", values: { nums: "40 15 70 25 90 10 55 30 65 20 85 45", ops: "1..11<50 4=35 1..11<50 5..7<60", size: "4" } },
        { label: "Isto, a blok dužine 2: više ulazaka", values: { nums: "40 15 70 25 90 10 55 30 65 20 85 45", ops: "1..11<50 4=35 1..11<50", size: "2" } },
        { label: "Isto, a blok dužine 6: duže ivice", values: { nums: "40 15 70 25 90 10 55 30 65 20 85 45", ops: "1..11<50 4=35 1..11<50", size: "6" } },
        { label: "Jednake vrednosti i granica na njima", values: { nums: "20 20 50 20 50 50 20 50 20 50", ops: "0..10<50 0..10<51 3=50 2..9<50", size: "3" } },
        { label: "Opsezi po granicama blokova", values: { nums: "31 8 77 52 14 96 63 25 40", ops: "0..9<45 3..6<60 7=99 6..9<45", size: "3" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s)) throw new Error("Elementi niza su celi brojevi od 0 do 99."); return Number(s); });
        if (nums.length < 4 || nums.length > CAP) throw new Error(`Za prikaz treba od 4 do ${CAP} elemenata.`);
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          let m = /^(\d+)\.\.(\d+)<(\d{1,3})$/.exec(s);
          if (m) { const [from, to, x] = m.slice(1).map(Number); if (from >= to || to > nums.length) throw new Error(`Opseg u „${s}“ mora da bude rastući i unutar niza; najveći je 0..${nums.length}.`); if (x > 100) throw new Error("Granica x je od 0 do 100."); return { from, to, x }; }
          m = /^(\d+)=(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“ nije ni pitanje (1..11<50) ni izmena (4=35).`);
          if (Number(m[1]) >= nums.length) throw new Error(`Mesto ${m[1]} ne postoji; poslednje je ${nums.length - 1}.`);
          return { at: Number(m[1]), value: Number(m[2]) };
        });
        if (ops.length < 1 || ops.length > 6) throw new Error("Za prikaz treba od 1 do 6 operacija.");
        if (!ops.some((op) => op.at == null)) throw new Error("Bar jedna operacija treba da bude pitanje, na primer 0..4<50.");
        const size = Number(v.size);
        if (!Number.isInteger(size) || size < 1 || size > nums.length) throw new Error(`Dužina bloka je od 1 do ${nums.length}.`);
        return { nums, ops, size };
      },
      random(rnd) {
        const num = (n) => Math.floor(rnd() * n), n = 4 + num(CAP - 3), high = rnd() < 0.3 ? 4 : 100, now = Array.from({ length: n }, () => num(high)), nums = [...now], ops = [];
        const ask = () => { const from = num(n); return { from, to: from + 1 + num(n - from), x: num(high + 1) }; };
        for (let k = num(6); k > 0; k--) { if (rnd() < 0.5) { ops.push(ask()); continue; } const at = num(n), value = num(high); ops.push({ at, value }); now[at] = value; }
        return { nums, ops: [...ops, ask()], size: 1 + num(n) };
      },
      /** Nezavisno od scena: za svako mesto se uzme poslednja izmena pre pitanja. */
      valid({ nums, ops }, ans) {
        const out = [];
        ops.forEach((op, k) => { if (op.at != null) return; let c = 0; for (let i = op.from; i < op.to; i++) { const last = ops.slice(0, k).filter((o) => o.at === i).pop(); if ((last ? last.value : nums[i]) < op.x) c++; } out.push(c); });
        return ans === `manjih: ${out.join(" ")}`;
      },
    },
    scenes: [task, scan, blocks, tree], compare, deep,
  });
})();
