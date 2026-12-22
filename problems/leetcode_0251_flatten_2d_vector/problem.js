// Flatten 2D Vector: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsOf = (n) => `${n} ${plural(n, "red", "reda", "redova")}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const show = (v) => String(v).replace("-", "−");
  const MAX_R = 7, MAX_C = 6, MAX_N = 12;

  // ---------- račun ----------
  /** Svi brojevi redom, svaki sa svojim mestom. */
  const cellsOf = (rows) => rows.flatMap((row, r) => row.map((v, c) => ({ r, c, v })));
  const answerOf = (rows, k) => cellsOf(rows).slice(0, k).map((x) => x.v);

  // ---------- crtanje ----------
  const X0 = 76, CW = 44, RH = 38, TOP = 30, SIDE = 420, STRIP = 50;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  /** Redovi iz ulaza. look(r, c) je stanje polja, head(r) stanje praznog reda. */
  const grid = (rows, look, head = () => "ghost") => rows.flatMap((row, r) => [label("rl" + r, 20, TOP + r * RH + 20, `red ${r}`, { size: 13 }),
    ...(row.length ? row.map((v, c) => mark.cell(`g${r}_${c}`, X0 + c * CW, TOP + r * RH, CW - 4, 30, show(v), { size: String(v).length > 3 ? 13 : 16, state: look(r, c) })) : [mark.cell(`e${r}`, X0, TOP + r * RH, 84, 30, "prazan", { size: 13, state: head(r) })])]);
  const call = (f) => (f.call ? [mark.text("call", SIDE, 44, f.call, { size: 15, cls: "strong" }), mark.text("ret", SIDE, 68, f.ret != null ? `→ ${show(f.ret)}` : "…", { size: 15 })] : []);
  /** Vraćeni brojevi, a ispod svakog posao tog poziva. `slots` drži red na istom mestu dok raste. */
  function given(y, f, work) {
    const n = f.slots, left = (W - n * STRIP + 4) / 2;
    return [label("ol", W / 2, y - 10, `vraćeno; ispod je posao tog poziva: ${work}`, { anchor: "middle" }),
      mark.cell("o_new", left, y, 46, 34, "new", { size: 14, sub: f.work[0], state: f.call?.startsWith("new") ? "active" : "idle" }),
      ...f.out.map((v, i) => mark.cell("o" + i, left + (i + 1) * STRIP, y, 46, 34, show(v), { size: 15, sub: f.work[i + 1], state: f.done ? "found" : i === f.out.length - 1 && f.call === "next()" ? "active" : "seen" }))];
  }
  const box = (key, x, y, w, name, v, state = "idle") => [label(key + "_n", x, y - 8, name, { size: 13 }), mark.cell(key, x, y, w, 36, v, { size: 16, state })];
  const HEIGHT = 420, OUT = 356;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kraj reda nije kraj brojeva", height: HEIGHT,
    lead: "Dat je spisak redova različite dužine. <code>next()</code> vraća brojeve red po red, po jedan po pozivu, a <code>has_next()</code> kaže da li ih još ima. Red sme da bude i prazan, i tu nastaje većina grešaka.",
    frames({ rows, k }) {
      const f = [], cells = cellsOf(rows), n = cells.length, empty = rows.filter((r) => !r.length).length;
      f.push({ say: rows.length ? `Ovde ${plural(rows.length, "je", "su", "je")} ${rowsOf(rows.length)} i ukupno ${numbers(n)}. ${empty ? `Praznih među njima ima ${empty}.` : "Praznih redova ovde nema, ali zadatak ih dozvoljava."}` : "Spisak nema nijedan red. I to je ispravan ulaz." });
      if (n) f.push({ all: true, say: `Redosled je kao kod čitanja teksta: prvi red sleva nadesno, pa sledeći. Traži se ${cells.map((x) => show(x.v)).join(", ")}, ali <b>po jedan broj po pozivu</b>. Između dva poziva mora da se zna gde se stalo.` });
      let jump = null;
      for (let i = 1; i < n; i++) { const gap = cells[i].r - cells[i - 1].r; if (gap && (!jump || gap > jump.gap)) jump = { i, gap }; }
      if (jump) {
        const a = cells[jump.i - 1], b = cells[jump.i];
        f.push({ from: a, to: b, say: `Posle ${show(a.v)} red ${a.r} je pročitan. Sledeći broj je ${show(b.v)}, u redu ${b.r}. ${jump.gap > 1 ? `Između ${plural(jump.gap - 1, "je", "su", "je")} ${jump.gap - 1} ${plural(jump.gap - 1, "prazan red", "prazna reda", "praznih redova")}. Ko pređe samo na prvi sledeći red, naći će red bez brojeva.` : "Ovde je dovoljno preći na sledeći red, ali samo zato što on nije prazan."}` });
      }
      const lastRow = n ? cells.at(-1).r : -1, tail = rows.length - 1 - lastRow;
      if (tail) f.push({ trap: lastRow, say: `${n ? `Vraćen je i poslednji broj, ${show(cells.at(-1).v)}` : "Nijedan broj ne postoji"}, a ${plural(tail, "ostao je još", "ostala su još", "ostalo je još")} ${rowsOf(tail)}. Pitanje „ima li još redova“ kaže da, a tačan odgovor je <b>ne</b>. Zato ${code("has_next()")} mora da pita za brojeve, a ne za redove.` });
      f.push({ done: true, answer: answerOf(rows, k), say: k ? `Posle ${k} ${plural(k, "poziva", "poziva", "poziva")} ${code("next()")} vraćeno je <b>${answerOf(rows, k).map(show).join(", ")}</b>, a ${code("has_next()")} je ${k < n ? `${code("true")}, jer ih ima još` : code("false")}.` : `Nema šta da se vrati: ${code("has_next()")} je odmah ${code("false")}.` });
      return f;
    },
    draw(f, { rows, k }) {
      const cells = cellsOf(rows), at = (r, c) => cells.findIndex((x) => x.r === r && x.c === c);
      const look = (r, c) => {
        if (f.done) return at(r, c) < k ? "found" : "idle";
        if (f.trap != null) return "seen";
        if (f.from) return r === f.from.r && c === f.from.c ? "active" : r === f.to.r && c === f.to.c ? "found" : at(r, c) < at(f.from.r, f.from.c) ? "seen" : "idle";
        return f.all ? "active" : "idle";
      };
      const m = grid(rows, look, (r) => (f.trap != null && r > f.trap) || (f.from && r > f.from.r && r < f.to.r) ? "compare" : "ghost");
      const line = (i, t, o) => mark.text("t" + i, SIDE, 60 + i * 28, t, { size: 15, ...o });
      if (f.trap != null) m.push(line(0, "još redova: da"), line(1, "još brojeva: ne", { cls: "strong" }), line(2, "has_next() → false"));
      if (f.done) m.push(line(0, `has_next() → ${k < cells.length}`, { cls: "strong" }));
      const out = f.all ? cells.map((x) => x.v) : f.done ? answerOf(rows, k) : [];
      if (out.length) { const left = (W - out.length * STRIP + 4) / 2; m.push(label("ol", W / 2, OUT - 10, f.done ? "vraćeno" : "traženi redosled", { anchor: "middle" }), ...out.map((v, i) => mark.cell("o" + i, left + i * STRIP, OUT, 46, 34, show(v), { size: 15, state: f.done ? "found" : "idle" }))); }
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("Vector2D")} sa tri funkcije: ${code("new(vec)")} dobije redove, ${code("next()")} vrati sledeći broj i pomeri se, a ${code("has_next()")} samo kaže da li sledeći postoji.</p>
        <pre>Vector2D([[1, 2], [3], [4]])
next() -> 1    next() -> 2    next() -> 3
has_next() -> true    has_next() -> true
next() -> 4    has_next() -> false</pre>
        <p>Isti oblik ima ${problem("0173", "bst_iterator", "", "iterator nad stablom")}. Tamo je teško naći sledeći element, a ovde ne pogrešiti na granici između redova.</p>`],
      ["Ključno zapažanje", `
        <p>Najviše grešaka nestane ako se dogovori jedno pravilo: <b>između dva poziva iterator uvek stoji na broju koji je sledeći na redu, ili zna da takvog nema.</b> Prazni redovi se preskaču čim se do njih stigne, a ne tek kad neko pita.</p>
        <p>Sa tim pravilom ${code("has_next()")} ništa ne traži i ništa ne menja. Bez njega bi morao da preskače redove, a u Rustu bi to značilo da funkcija koja samo odgovara na pitanje traži ${code("&mut self")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Redova je od 0 do 200, a u svakom od 0 do 500 brojeva. Dakle, sme da bude prazan i red i ceo spisak.</li>
        <li>Brojevi su od −500 do 500, a poziva je ukupno najviše 100.000.</li>
        <li>${code("next()")} se zove samo kad sledeći broj postoji.</li></ul>
        <p>Dodatno pitanje: može li samo sa iteratorima? To je poslednje rešenje.</p>`],
      ["Zamke", `
        <ul><li><b>Prazni redovi na kraju.</b> Ima još redova, a nema brojeva.</li>
        <li><b>Više praznih zaredom.</b> Jedan ${code("if")} preskoči samo jedan; potrebna je petlja.</li>
        <li><b>Prvi red prazan.</b> Pravilo mora da važi i pre prvog poziva, pa preskakanje ide i u konstruktor.</li>
        <li><b>${code("has_next()")} ne sme da troši.</b> Sme da se pozove dvaput zaredom, a ${code("next()")} sme i bez njega.</li>
        <li><b>Broj kao znak za kraj.</b> Nula i minus jedan su ovde obični brojevi, pa kraj ne može da se označi nekim od njih.</li></ul>`],
    ],
  };

  // ---------- 1. sve u jedan niz ----------
  const flat = {
    id: "jedan_niz", tab: "1. Sve u jedan niz", name: "Sve u jedan niz", file: "flat_copy", technique: ["Auxiliary array"], title: "Prepiši redove, pa zaboravi da su postojali", height: HEIGHT,
    time: "O(n + R)", space: "O(n)",
    lead: "Konstruktor nadoveže sve redove u jedan niz. Granice između redova nestanu, a sa njima i svi posebni slučajevi. Posle toga je <code>next()</code> čitanje sledećeg mesta.",
    pro: "Nema praznih redova o kojima treba misliti; <code>next()</code> je uvek isto kratak", con: "Prepiše sve, i ono što niko neće tražiti",
    why: [["Prednost", "Najkraći kod, i nema gde da se pogreši."], ["Mana", "Za prvih pet brojeva se prepiše svih n, i svi stoje u memoriji dvaput dok kopiranje traje."]],
    frames({ rows, k }) {
      const f = [], all = cellsOf(rows).map((x) => x.v), n = all.length, out = [], work = [0], NEW = "let values = vec.concat();";
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, filled: work[0], taken: out.length, ...o });
      snap({ call: "new(vec)", upto: -1, hl: ["pub fn new(vec: Vec<Vec<i32>>) -> Self {"], say: "Konstruktor dobije redove i odmah radi sav posao: pravi jedan niz u koji staju svi brojevi." });
      let blank = 0;
      rows.forEach((row, r) => { if (!row.length) blank++; work[0] += row.length; snap({ call: "new(vec)", upto: r, row: r, hl: [NEW], say: row.length ? `Red ${r} se nadoveže: ${row.map(show).join(", ")}. U nizu ${plural(work[0], "je sada", "su sada", "je sada")} ${numbers(work[0])}.` : blank > 1 ? `I red ${r} je prazan. Niz ostaje isti.` : `Red ${r} je prazan, pa ne doda ništa. Uslov za to nije potreban: nadovezivanje praznog reda ne menja niz.` }); });
      for (let i = 0; i < k; i++) { out.push(all[i]); work.push(0); snap({ call: "next()", ret: all[i], upto: rows.length, read: i, hl: ["let value = self.values[self.next];", "self.next += 1;"], say: i === 0 ? `Prvi ${code("next()")} pročita mesto 0 i pomeri brojač. Redovi više ne postoje.` : `Mesto ${i}: ${show(all[i])}.` }); }
      snap({ call: "has_next()", ret: String(k < n), upto: rows.length, hl: ["self.next < self.values.len()"], say: `${code("has_next()")} poredi brojač sa dužinom: ${k} ${k < n ? "je manje od" : "nije manje od"} ${n}. Prazni redovi sa kraja ovde ne mogu da zavaraju, jer ih u nizu nema.` });
      snap({ done: true, upto: rows.length, answer: [...out], hl: ["Vector2D { values, next: 0 }"], say: `${k < n ? `Vraćeno je ${k}, a prepisano svih ${n}. Ostatak je prepisan uzalud.` : `Vraćeno je sve što postoji${n ? `. Prepisano je ${numbers(n)} pre nego što je izašao prvi` : ", a to je ovde ništa"}.`}` });
      return f;
    },
    draw(f, { rows }) {
      const n = f.filled, all = cellsOf(rows).map((x) => x.v), left = (W - all.length * STRIP + 4) / 2;
      return [...grid(rows, (r) => (r === f.row ? "active" : r <= f.upto ? "dim" : "idle"), (r) => (r === f.row ? "compare" : "ghost")), ...call(f),
        ...(n ? [label("vl", SIDE, 108, `values: ${numbers(n)}`), ...all.slice(0, n).map((v, i) => mark.cell("v" + i, SIDE + (i % 6) * 48, 118 + Math.floor(i / 6) * 36, 44, 30, show(v), { size: 15, state: i === f.read ? "active" : i < f.taken ? "seen" : "idle" }))] : [label("vl", SIDE, 108, "values: prazno")]),
        ...(left < 0 ? [] : given(OUT, f, "koliko brojeva je prepisao"))];
    },
    article: [
      ["Ideja", `<p>Dva broja za položaj su potrebna samo zato što su podaci u dva nivoa. Kad se redovi nadovežu, ostane jedan nivo i jedan brojač. To je ${concept("pomocni-niz", "pomoćni niz")} u najčistijem obliku: plati se kopija, a sve posle nje je jednostavno.</p>`],
      ["Zašto je tačno", `<p>${code("concat")} čuva redosled redova i redosled unutar njih, a to je tačno redosled koji zadatak traži. Prazan red doprinosi sa nula brojeva, pa se u rezultatu ne vidi.</p>`],
      ["Složenost", `<p><b>Vreme</b>: konstruktor O(n + R), gde je n ukupan broj brojeva, a R broj redova. Svaki ${code("next()")} je O(1). <b>Memorija, O(n)</b>: za 100.000 brojeva 400 KB, pored ulaza koji za vreme kopiranja još postoji.</p>`],
      ["Kada je ovo dobar izbor", `<p>Kad se brojevi čitaju više puta, ili ne samo redom. Niz ume i da skoči na mesto 5.000, a dva indeksa po redovima ne umeju bez dodatnog posla. Uz to je sve u jednom komadu memorije.</p>`],
      ["Zamka: snimak", `<p>Kopija ne zna za kasnije izmene. U ovom zadatku ih nema, jer konstruktor preuzme redove. Kad bi iterator dobio samo referencu, prevodilac ne bi ni dozvolio da se redovi menjaju dok on postoji; vidi ${concept("zivotni-vek", "životni vek")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("join-i-concat", "concat")} prvo sabere dužine, pa jednom zauzme tačno potrebnu memoriju.</li>
        <li>${code("into_iter().flatten().collect()")} daje isti niz, ali ne zna dužinu unapred, pa ga usput povećava. Vidi ${concept("flat-map", "flat_map")}.</li></ul>`],
    ],
  };

  // ---------- 2. dva indeksa ----------
  const indexes = {
    id: "dva_indeksa", tab: "2. Red i mesto", name: "Red i mesto u redu", file: "two_indexes", best: true, technique: ["Simulation"], title: "Uvek stoji na broju, nikad na praznom", height: HEIGHT,
    time: "O(n + R)", space: "O(1)",
    lead: "Pamte se dva broja: red i mesto u njemu. Čim se red potroši, položaj se pomera napred, preko svih praznih, do sledećeg pravog broja.",
    pro: "Ništa se ne kopira, a <code>has_next()</code> je jedno poređenje; u merenju najbrže za uobičajene redove", con: "Jedan poziv može da preskoči mnogo praznih redova odjednom",
    why: [["Zašto ovo", "O(1) dodatne memorije i najmanje vreme na većini merenih ulaza."], ["Ključ", "Preskakanje je na jednom mestu, i zove se iz konstruktora i iz <code>next()</code>."]],
    frames({ rows, k }) {
      const f = [], n = cellsOf(rows).length, out = [], work = [0]; let row = 0, col = 0, told = false, moved = false;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, row, col, ...o });
      const skip = (name, ret) => {
        while (row < rows.length && col === rows[row].length) {
          const was = rows[row].length; row++; col = 0; work[work.length - 1]++;
          const next = row === rows.length ? "Redova više nema, i to je znak za kraj." : rows[row].length ? `Red ${row} počinje sa ${show(rows[row][0])}, pa se tu staje.` : `Ali i red ${row} je prazan, pa petlja ide još jednom.`;
          snap({ call: name, ret, skipping: true, hl: ["self.row += 1;", "self.col = 0;"], say: `${was ? `Red ${row - 1} je pročitan do kraja.` : `Red ${row - 1} je prazan: mesto 0 je već i njegov kraj.`}${!told ? ` Uslov ${code("col < row.len()")} ne važi ni za potrošen ni za prazan red, pa nisu potrebna dva slučaja.` : ""} ${next}` }); told = true;
        }
      };
      snap({ call: "new(vec)", hl: ["let mut vector = Vector2D {"], say: `Redovi se preuzmu kakvi jesu. Položaj je red 0, mesto 0. ${!rows.length ? "Redova nema, pa je to odmah i kraj." : rows[0].length ? `Tu stoji ${show(rows[0][0])}, pa je sve u redu.` : "Ali prvi red je prazan, pa tu nema broja."}` });
      skip("new(vec)", null);
      for (let i = 0; i < k; i++) {
        const v = rows[row][col], r = row; out.push(v); work.push(0); col++;
        const more = col < rows[r].length;
        snap({ call: "next()", ret: v, hl: ["let value = self.rows[self.row][self.col];", "self.col += 1;"], say: i === 0 ? `${code("next()")} uzme broj na kom stoji, ${show(v)}, i pomeri se za jedno mesto. ${more ? `Sledeći je u istom redu, pa nema šta da se preskače.` : "To mesto je iza kraja reda, i tako ne sme da ostane."}` : `Vraća se ${show(v)}. ${more ? "U redu ima još." : "Red je potrošen, a mora da se popravi pre povratka."}` });
        if (!more) { skip("next()", v); if (work.at(-1) > 1) moved = true; }
      }
      const end = row >= rows.length;
      snap({ call: "has_next()", ret: String(!end), hl: ["self.row < self.rows.len()"], say: end ? `Red ${row} ne postoji, dakle ${code("false")}. ${rows.length && !rows.at(-1).length ? "Prazni redovi sa kraja su preskočeni još u prethodnom pozivu, pa ovo poređenje ne može da ih pobrka sa brojevima." : "Dovoljno je jedno poređenje."}` : `Red ${row} postoji, a po pravilu se nikad ne stoji na praznom. Dakle broj sigurno ima, i to je ${show(rows[row][col])}.` });
      const total = work.reduce((a, b) => a + b, 0);
      snap({ done: true, answer: [...out], hl: ["vector.skip_finished();"], say: `Prelazaka iz reda u red je bilo ${total}, a redova ima ${rows.length}. ${moved ? "Jedan poziv ih je preskočio više odjednom, ali se nijedan red ne prelazi dvaput. " : ""}Zato je ukupno O(n + R), a jedan ${code("next()")} u proseku O(1). ${k < n ? "Redovi iza trenutnog nisu ni pogledani." : "Nijedan broj nije kopiran."}` });
      return f;
    },
    draw(f, { rows }) {
      const here = f.row < rows.length, past = here && rows[f.row].length && f.col === rows[f.row].length;
      const look = (r, c) => (f.done ? (r < f.row || (r === f.row && c < f.col) ? "found" : "idle") : r === f.row && c === f.col ? "active" : r < f.row || (r === f.row && c < f.col) ? "seen" : "idle");
      return [...grid(rows, look, (r) => (r === f.row && !f.done ? "compare" : "ghost")), ...call(f),
        ...(past ? [mark.cell("past", X0 + f.col * CW, TOP + f.row * RH, CW - 4, 30, "kraj", { size: 13, state: "compare" })] : []),
        ...box("row", SIDE, 128, 90, "row", f.row, f.skipping ? "active" : "idle"), ...box("col", SIDE + 110, 128, 90, "col", f.col, f.call === "next()" && !f.skipping ? "active" : "idle"),
        label("means", SIDE, 194, here ? (past || !rows[f.row].length ? "ovde nema broja" : `sledeći je ${show(rows[f.row][f.col])}`) : "iza poslednjeg reda: kraj"), ...given(OUT, f, "koliko redova je prešao")];
    },
    article: [
      ["Ideja", `<p>Petlja u petlji bi ovo rešila u tri reda. Ovde petlja ne sme da traje, jer ${code("next()")} mora da se vrati posle svakog broja. Zato njene dve promenljive, red i mesto, postaju polja strukture i čekaju sledeći poziv.</p>`],
      ["Pravilo koje se čuva", `<p>Posle konstruktora i posle svakog ${code("next()")} važi: ili je ${code("rows[row][col]")} sledeći broj, ili je ${code("row")} jednako broju redova. Funkcija ${code("skip_finished")} to pravilo vraća svaki put kad ga pomeranje pokvari. Ostale dve funkcije se na njega oslanjaju, pa ništa ne proveravaju.</p>`],
      ["Zašto je tačno", `<p>Preskače se samo red u kom je ${code("col")} na kraju. Kod pročitanog reda su svi brojevi već vraćeni, a kod praznog ih nije ni bilo. Nijedan broj zato ne može da se izgubi. Petlja staje na prvom redu koji ima broj na mestu ${code("col")}, a to je najbliži sledeći.</p>`],
      ["Zašto je next u proseku O(1)", `<p>Poziv koji naiđe na sto praznih redova uradi sto koraka. Ali ${code("row")} samo raste, i to najviše R puta za ceo život iteratora. Kad se posao svih poziva sabere, ispadne n pomeranja po redu i R prelazaka, dakle O(n + R). Ako praznih nema, prelazaka ima najviše koliko i brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Preskakanje u ${code("has_next()")}.</b> Čest oblik: popravi položaj tek kad neko pita. Tada ${code("next()")} mora i sam da pozove ${code("has_next()")}, inače pukne kad ga neko zove bez pitanja.</li>
        <li><b>${code("if")} umesto petlje.</b> Prođe na primeru iz zadatka, jer tamo praznih redova nema.</li>
        <li><b>Zaboravljen konstruktor.</b> Greška se vidi samo kad je prvi red prazan.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("get", "get")} vraća ${code("None")} kad reda nema, pa ${concept("while-let", "while let")} spaja dve provere: ima li još redova, i koji je na redu.</li>
        <li>${code("has_next(&self)")} ne traži ${code("&mut")}. Prevodilac time potvrđuje da pitanje ništa ne menja.</li>
        <li>Redovi ostaju u memoriji do kraja, i oni pročitani. Poslednje rešenje ih oslobađa usput.</li></ul>`],
    ],
  };

  // ---------- 3. flatten ----------
  const lazy = {
    id: "flatten", tab: "3. Iterator flatten", name: "Iterator flatten", file: "flatten", title: "Jedan broj uvek čeka spreman", height: HEIGHT,
    time: "O(n + R)", space: "O(1)",
    lead: "Standardna biblioteka već ume da obiđe redove: to radi <code>flatten()</code>. Fali mu samo pitanje „ima li još“, pa se sledeći broj izvadi unapred i čeka u polju.",
    pro: "Preskakanje praznih redova nije naš posao, pa nema gde da se pogreši; odgovor na dodatno pitanje iz zadatka", con: "U merenju sporije od dva indeksa kad su redovi dugi",
    why: [["Prednost", "U svom programu je ovo prvi izbor: <code>for x in rows.into_iter().flatten()</code>."], ["Mana", "Za <code>next()</code> i <code>has_next()</code> iz zadatka treba još jedno polje."]],
    frames({ rows, k }) {
      const f = [], cells = cellsOf(rows), n = cells.length, out = [], work = [0]; let open = -1, taken = 0, upcoming = null, told = false;
      const snap = (o) => f.push({ out: [...out], work: [...work], slots: k + 1, open, taken, upcoming, ...o });
      /** Šta uradi rest.next(): otvara redove dok ne nađe broj. */
      const pull = () => {
        const x = cells[taken] ?? null, opened = [];
        const target = x ? x.r : rows.length;
        while (open < target) { open++; if (open < rows.length) opened.push(open); }
        work[work.length - 1] += opened.length; upcoming = x ? x.v : null; if (x) taken++;
        if (!x) return `${opened.length ? `${plural(opened.length, "Otvoren je još", "Otvorena su još", "Otvoreno je još")} ${rowsOf(opened.length)}, ali bez ijednog broja. ` : ""}Iterator je prazan, pa u polje ide ${code("None")}.`;
        const blank = opened.length - 1;
        const how = !opened.length ? "iz istog reda." : blank ? `iz reda ${x.r}. ${plural(blank, "Preskočen je", "Preskočena su", "Preskočeno je")} ${blank} ${plural(blank, "prazan red", "prazna reda", "praznih redova")}, a o tome ovde nema nijednog reda koda.` : `iz reda ${x.r}, koji se tek sada otvara.`;
        return `U polje dolazi ${show(x.v)}, ${how}`;
      };
      snap({ call: "new(vec)", hl: ["let mut rest = vec.into_iter().flatten();"], say: `${code("into_iter")} preuzme redove, a ${code("flatten")} napravi iterator kroz njihove brojeve. Oba su lenja: ovaj red koda još nije otvorio nijedan red.` });
      { const t = pull(); snap({ call: "new(vec)", filled: true, hl: ["let upcoming = rest.next();"], say: `Prvi broj se izvadi odmah, jer bi inače ${code("has_next()")} morao da vadi, dakle da menja. ${t}` }); }
      for (let i = 0; i < k; i++) {
        const v = upcoming; out.push(v); work.push(0);
        if (i === 0) { upcoming = null; snap({ call: "next()", ret: v, hl: ["let value = self.upcoming.expect(\"next samo kad ima još\");"], say: `Vraća se broj koji je čekao, ${show(v)}. Na njegovo mesto mora odmah da dođe sledeći.` }); const t = pull(); snap({ call: "next()", ret: v, filled: true, hl: ["self.upcoming = self.rest.next();"], say: t }); }
        else { const t = pull(); if (work.at(-1) > 1) told = true; snap({ call: "next()", ret: v, filled: true, hl: ["let value = self.upcoming.expect(\"next samo kad ima još\");", "self.upcoming = self.rest.next();"], say: `Vraća se ${show(v)}. ${t}` }); }
      }
      snap({ call: "has_next()", ret: String(upcoming != null), hl: ["self.upcoming.is_some()"], say: upcoming != null ? `U polju čeka ${show(upcoming)}, dakle ${code("true")}. Koliko god puta se pita, broj ostaje tu.` : `U polju je ${code("None")}, dakle ${code("false")}. Dok je ovo pravilo na snazi, odgovor je uvek gotov.` });
      const total = work.reduce((a, b) => a + b, 0);
      snap({ done: true, answer: [...out], hl: ["pub struct Vector2D {"], say: `Otvoreno je ${rowsOf(total)} od ${rows.length}. ${k < n ? "Ostali nisu ni dodirnuti: lenj iterator radi samo koliko se od njega traži." : told ? "Prazni su otvoreni i odmah ostavljeni, bez posebnog slučaja." : "Svaki je otvoren jednom."}` });
      return f;
    },
    draw(f, { rows }) {
      const cells = cellsOf(rows), at = (r, c) => cells.findIndex((x) => x.r === r && x.c === c), wait = f.upcoming != null ? f.taken - 1 : -1;
      const gone = f.taken - (wait >= 0 ? 1 : 0);
      const look = (r, c) => { const i = at(r, c); return i === wait && !f.done ? "active" : i < gone ? (f.done ? "found" : "ghost") : r === f.open ? "compare" : "idle"; };
      return [...grid(rows, look, (r) => (r <= f.open ? "dim" : "ghost")), ...call(f), ...box("up", SIDE, 128, 120, "upcoming", f.upcoming == null ? "None" : show(f.upcoming), f.filled ? "active" : f.upcoming == null ? "ghost" : "idle"),
        label("rest", SIDE, 194, `rest: još ${numbers(cells.length - f.taken)}`), label("open", SIDE, 218, f.open < 0 ? "nijedan red nije otvoren" : f.open >= rows.length ? "svi redovi su prošli" : `otvoren je red ${f.open}`), ...given(OUT, f, "koliko redova je otvorio")];
    },
    article: [
      ["Ideja", `<p>Iterator kroz redove daje iteratore kroz brojeve, a ${concept("flat-map", "flatten")} ih nadoveže u jedan. Unutra radi isto što i prethodno rešenje: drži otvoren red, i kad se on potroši, uzima sledeći dok ne nađe neprazan.</p>`],
      ["Zašto je potreban broj unapred", `<p>Iterator u Rustu ima samo jedno pitanje, ${code("next()")}, a odgovor je ${code("Some(broj)")} ili ${code("None")}. Pitati a ne uzeti ne može. LeetCode traži baš to: ${code("has_next()")} koji ne troši. Rešenje je da se uvek ide jedan korak ispred, i da se izvađeni broj čuva u polju.</p>
        <p>Isto radi ${concept("peekable", "peekable")} iz standardne biblioteke. Razlika je u tome što njegov ${code("peek")} vadi tek kad se pita, pa traži ${code("&mut self")}. Ovde ${code("has_next")} ostaje uz ${code("&self")}.</p>`],
      ["Zašto je tačno", `<p>Pravilo je: ${code("upcoming")} je sledeći broj koji treba vratiti, a ${code("rest")} daje sve posle njega. Konstruktor ga uspostavi, a ${code("next")} preda ${code("upcoming")} i odmah ga dopuni. Kad ${code("rest")} ostane bez brojeva, u polje dođe ${code("None")}.</p>
        <p>Posle poslednjeg broja se ${code("rest.next()")} pozove još jednom. Dogovor za iteratore uopšte ne obećava da će i sledeći put vratiti ${code("None")}, ali ${code("next()")} se iza kraja ionako ne zove.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + R)</b> ukupno, a po pozivu u proseku O(1), iz istog razloga kao kod dva indeksa. <b>Memorija, O(1)</b>: jedan broj i nekoliko pokazivača. Pročitani redovi se oslobađaju usput, čim se otvori sledeći.</p>`],
      ["Kako bi izgledalo u svom programu", `<p>Bez strukture. ${code("rows.into_iter().flatten()")} je već iterator, pa radi sa ${code("for")}, ${code("take")}, ${code("sum")} i svim ostalim. Ako redove treba zadržati, ${code("rows.iter().flatten()")} daje reference. Struktura postoji samo zato što je LeetCode ovaj oblik preuzeo iz jezika u kojima iterator ima ${code("hasNext")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("into-iter", "into_iter")} uzima redove u vlasništvo. Zato struktura nema životni vek i sme da se vrati iz funkcije.</li>
        <li>Tip polja mora da se napiše ceo: ${code("Flatten<IntoIter<Vec<i32>>>")}. Oblik ${code("impl Iterator")} za polja strukture ne postoji. Alternativa je ${code("Box<dyn Iterator<Item = i32>>")}, uz jedno zauzimanje memorije i posredan poziv.</li>
        <li>${code("expect")} na praznom polju prekida program sa porukom. Zadatak obećava da do toga ne dolazi.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 251, title: "Flatten 2D Vector", difficulty: "Srednje", url: "https://leetcode.com/problems/flatten-2d-vector/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: obilazak spiska spiskova je gotov u biblioteci, `into_iter().flatten()`, i sam preskače prazne",
      summary: "Iterator kroz spisak redova: next vraća brojeve red po red, a prazni redovi ne smeju da zavaraju has_next.",
      topics: ["Array"],
      techniques: ["Auxiliary array", "Simulation"],
      structures: ["Vec"],
      rust: ["flat_map", "get", "impl and methods", "into_iter", "join and concat", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "redovi", size: 44 }, { id: "k", label: "koliko uzeti (prazno: sve)", size: 4 }],
      presets: [
        { label: "Prazni redovi svuda", values: { v: "[[], [1, 2], [3], [], [], [4, 5], []]", k: "" } },
        { label: "LeetCode primer", values: { v: "[[1, 2], [3], [4]]", k: "" } },
        { label: "Samo prva dva broja", values: { v: "[[], [1, 2], [3], [], [], [4, 5], []]", k: "2" } },
        { label: "Samo prazni redovi", values: { v: "[[], [], []]", k: "" } },
        { label: "Bez redova", values: { v: "[]", k: "" } },
        { label: "Nula i minus jedan su brojevi", values: { v: "[[-1, 0], [], [0, -1]]", k: "" } },
      ],
      parse(q) {
        let rows;
        try { rows = JSON.parse(q.v.replace(/−/g, "-")); } catch { throw new Error("redovi: piši ih kao [[1, 2], [], [3]]."); }
        if (!Array.isArray(rows) || rows.some((r) => !Array.isArray(r) || r.some((v) => !Number.isInteger(v)))) throw new Error("redovi: treba spisak redova sa celim brojevima, na primer [[1, 2], [], [3]].");
        const n = rows.flat().length;
        if (rows.length > MAX_R || rows.some((r) => r.length > MAX_C) || n > MAX_N) throw new Error(`redovi: za prikaz najviše ${MAX_R} redova, ${MAX_C} brojeva u redu i ${MAX_N} ukupno.`);
        if (rows.flat().some((v) => Math.abs(v) > 500)) throw new Error("redovi: brojevi su od −500 do 500.");
        const t = q.k.trim(), k = t === "" ? n : /^\d+$/.test(t) ? Number(t) : -1;
        if (k < 0 || k > n) throw new Error(`koliko uzeti: broj od 0 do ${n}, ili prazno.`);
        return { rows: rows.map((r) => r.map((v) => v || 0)), k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), rows = []; let left = r(MAX_N + 1);
        const many = r(MAX_R + 1);
        for (let i = 0; i < many; i++) { const len = r(3) ? Math.min(left, r(MAX_C + 1)) : 0; left -= len; rows.push(Array.from({ length: len }, () => r(1001) - 500 || 0)); }
        const n = rows.flat().length;
        return { rows, k: r(2) ? n : r(n + 1) };
      },
      /** Nezavisno od scena: redovi spojeni u jedan spisak. */
      valid: ({ rows, k }, ans) => JSON.stringify(ans) === JSON.stringify(rows.flat().slice(0, k)),
    },
    scenes: [task, flat, indexes, lazy],
    compare: {
      nLabel: "ukupno brojeva",
      layouts: [["all", "redovi od 1 do 500, uzmi sve"], ["short", "redovi od 0 do 4, uzmi sve"], ["first", "redovi od 1 do 500, uzmi prvih pet"]],
      benchNote: "Vreme je za ceo život jednog iteratora: pravljenje, svi pozivi, i pre svakog <code>next()</code> jedan <code>has_next()</code>, pa odbacivanje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge redove. Kratkih redova je preko 1.000 brojeva više nego što zadatak dozvoljava; mereni su da se vidi cena samih redova.",
      verdictTitle: "Izabrano: red i mesto u redu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, a = at("all", N), s = at("short", 1000), p = at("first", N), q = at("all", 1000), h = at("all", 10000);
        const names = { flat_copy: "jedan niz", flatten: "flatten" }, kinds = { all: "uzmi sve", short: "kratki redovi", first: "prvih pet" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.two_indexes * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.two_indexes)}`)));
        return `<p>Sva tri rešenja su ukupno O(n + R). Dva indeksa ne kopiraju ništa, i u merenju su za ${num(N)} brojeva gotova za ${t(a.two_indexes)}.</p>
        <ul><li><b>Zašto ne jedan niz:</b> kad se uzme sve, za 1.000 brojeva je ${t(q.flat_copy)} prema ${t(q.two_indexes)}, a za ${num(N)} brojeva ${t(a.flat_copy)} prema ${t(a.two_indexes)}. Kad se uzme samo prvih pet, kopija je ${x(p.flat_copy, p.two_indexes)} puta sporija, jer ipak prepiše svih ${num(N)}. Uz to troši O(n) memorije.</li>
        <li><b>Zašto ne flatten:</b> za duge redove ${x(h.flatten, h.two_indexes)} puta sporije (${t(h.flatten)} prema ${t(h.two_indexes)} za 10.000 brojeva). Kad su redovi kratki, vreme odlazi na same redove, i odnos je ${x(s.flatten, s.two_indexes)}. Van LeetCode-a je ta razlika retko važnija od kraćeg koda.</li>
        <li><b>Flatten ispisan ručno</b>, sa dva iteratora i petljom, meren je kao dodatak: ${t(h.by_hand)} za 10.000 brojeva, a za 1.000 u kratkim redovima ${t(s.by_hand)} prema ${t(s.two_indexes)} kod izabranog.</li>
        <li><b>Gde izabrano gubi od rešenja sa stranice:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Šta se pamti između dva poziva", `
          <table><thead><tr><th>rešenje</th><th>polja</th><th>prvi broj</th><th>ko preskače prazne redove</th></tr></thead><tbody>
          <tr><td>jedan niz</td><td>svi brojevi i brojač</td><td>posle svih n</td><td>niko, u nizu ih nema</td></tr>
          <tr><td>red i mesto</td><td>dva broja i redovi</td><td>posle praznih na početku</td><td>${code("skip_finished")}</td></tr>
          <tr><td>flatten</td><td>iterator i jedan broj</td><td>posle praznih na početku</td><td>standardna biblioteka</td></tr></tbody></table>`],
        ["Posao pre pitanja ili posle njega", `
          <p>Oba lenja rešenja rade isto: čim predaju broj, pripreme sledeći. Moglo bi i obrnuto, da se traži tek kad neko pita. Tada bi iterator radio najmanje moguće, ali bi ${code("has_next()")} menjao stanje, a ${code("next()")} bi morao da ponovi isto traženje za slučaj da ga niko nije pitao.</p>
          <p>Priprema unapred ima i svoju cenu: jedan broj se izvadi i kad ga niko neće uzeti. Kod brojeva u memoriji je to ništa. Kad je svaki element poziv preko mreže, vredi razmisliti; vidi ${concept("citanje-u-delovima", "čitanje u delovima")}.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>U svom Rust programu:</b> ${code("flatten()")}, bez ikakve strukture.</li>
          <li><b>Više prolaza ili skok na proizvoljno mesto:</b> jedan niz.</li>
          <li><b>Treba i položaj</b>, na primer za poruku „greška u redu 3, mesto 5“: dva indeksa, jer ga već znaju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva iteratora ručno.</b> Isto što ${code("flatten")} radi unutra. Izmereno je kao dodatak, a na stranici bi ponovilo treće rešenje.</li>
          <li><b>Počeci redova i ${concept("binarna-pretraga", "binarna pretraga")}.</b> Zbir dužina pre svakog reda omogućava skok na k-ti broj za O(log R), bez kopiranja. Zadatak traži samo sledeći, pa bi to bilo čitanje jednog broja na skup način.</li>
          <li><b>Okrenut spisak redova</b> sa kog se skida sa kraja. Radi, ali okretanje dira ceo ulaz, a prazni redovi i dalje moraju da se preskaču.</li></ul>`],
      ],
    },
  });
})();
