// Triangle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 44, PX = 62, PY = 60, TOP = 22, MAX = 5, H = 388, LINE = 360;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const spot = (r, c) => `(${r}, ${c})`;
  const num = (v) => String(v).replace("-", "−");
  const plus = (list) => list.map((v, i) => (i ? (v < 0 ? ` − ${-v}` : ` + ${v}`) : num(v))).join("");
  const has = (way, r, c) => way?.[r] === c;

  /** Svi putevi, prvo levo; put je spisak mesta po redovima. Nezavisno od scena. */
  const allPaths = (t) => t.slice(1).reduce((ways) => ways.flatMap((w) => [[...w, w.at(-1)], [...w, w.at(-1) + 1]]), [[0]]);
  const sum = (t, way) => way.reduce((s, c, r) => s + t[r][c], 0);
  const cheapest = (t) => allPaths(t).reduce((a, b) => (sum(t, b) < sum(t, a) ? b : a));
  const added = (t, way) => `${plus(way.map((c, r) => t[r][c]))} = ${num(sum(t, way))}`;

  // ---------- zajedničko crtanje ----------
  const at = (r, c) => [C + (c - r / 2) * PX, TOP + r * PY];
  /** Trougao; look(r, c) daje { text, state }. Veze puta `way` su istaknute, a sa corner je mali broj u uglu polja. */
  function triangle(t, look, { way, edge = "active", corner } = {}) {
    const links = [], cells = [];
    t.forEach((row, r) => row.forEach((v, c) => {
      const [x, y] = at(r, c), { text = v, state = "idle" } = look(r, c);
      if (r + 1 < t.length) for (const d of [0, 1]) {
        const [bx, by] = at(r + 1, c + d), on = has(way, r, c) && has(way, r + 1, c + d);
        links.push(mark.link(`l${r},${c},${d}`, x + (d ? 8 : -8), y + S + 1, bx + (d ? -8 : 8), by - 2, { state: on ? edge : "dim", arrow: true }));
      }
      const shown = typeof text === "number" ? num(text) : text;
      cells.push(mark.cell(`v${r},${c}`, x - S / 2, y, S, S, shown, { state, size: shown.length > 3 ? 14 : 18 }));
      if (corner) cells.push(mark.text(`k${r},${c}`, x - S / 2 + 4, y + 11, num(v), { cls: "label", size: 10 }));
    }));
    return [...links, ...cells];
  }
  const side = (key, row, s) => mark.text(key, C + 52, TOP + 16 + row * 20, s, { cls: "label", size: 13 });
  const big = (s) => mark.text("calc", C, LINE, s, { anchor: "middle", size: 19 });
  const line = (s) => mark.text("line", C, LINE, s, { anchor: "middle", cls: "label", size: 13 });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najjeftiniji silazak niz trougao", height: H,
    lead: "Brojevi su složeni u trougao. Kreće se sa vrha, i u svakom koraku se silazi na jedno od dva susedna polja ispod. Koliki je najmanji mogući zbir brojeva na putu do dna?",
    frames({ t }) {
      const n = t.length, f = [], best = cheapest(t), answer = sum(t, best);
      f.push({ say: `Trougao od ${n} ${plural(n, "reda", "reda", "redova")}. Strelice pokazuju dozvoljene korake: sa mesta c u jednom redu se silazi na mesto c ili c + 1 u sledećem.` });
      if (n > 1) {
        const way = [0];
        for (let r = 1; r < n; r++) { const c = way.at(-1); way.push(t[r][c + 1] < t[r][c] ? c + 1 : c); }
        const greedy = sum(t, way);
        f.push({ way, bad: true, calc: added(t, way), say: `Prva pomisao: uvek siđi na manji broj. Dobija se ${num(greedy)}${greedy > answer ? ". <b>To nije najmanje.</b> Manji broj je odveo na stranu na kojoj su nastavci skuplji, a nazad se ne može." : ", i ovde je slučajno tačno. U opštem slučaju nije."}` });
        const low = t.map((row) => Math.min(...row)), total = low.reduce((a, b) => a + b, 0);
        if (total < answer) f.push({ low: t.map((row, r) => row.indexOf(low[r])), calc: `${plus(low)} = ${num(total)}`, say: `Druga pomisao: saberi najmanji broj iz svakog reda. Dobija se ${num(total)}, ali ta polja <b>nisu povezana</b>, pa takav put ne postoji. Ovo je samo donja granica.` });
      }
      f.push({ way: best, ok: true, calc: added(t, best), answer, say: `Najmanji zbir je <b>${num(answer)}</b>.${n > 1 ? ` Put je jedan od ${2 ** (n - 1)} ${plural(2 ** (n - 1), "mogućeg", "moguća", "mogućih")}. Traži se samo zbir, a ne i put.` : " Put je samo jedan."}` });
      return f;
    },
    draw: (f, { t }) => [...triangle(t, (r, c) => ({ state: has(f.way, r, c) ? (f.ok ? "found" : "compare") : has(f.low, r, c) ? "compare" : "idle" }), { way: f.way, edge: f.ok ? "found" : "compare" }), ...(f.calc ? [big(f.calc)] : [])],
    article: [
      ["Šta se traži", `
        <p>Najmanji zbir brojeva na putu od vrha do bilo kog polja na dnu. Vraća se broj, a ne put.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>    2
   3 4
  6 5 7
 4 1 8 3    ->  11     put 2 → 3 → 5 → 1

   -10      ->  -10</pre>
        <p>U ulazu je trougao spisak redova, i svaki je za jedan duži od prethodnog. Kad se redovi poravnaju ulevo, „isto mesto“ je pravo dole, a „jedno desno“ je dole ukoso. Na slici je isto to nacrtano simetrično.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Od 1 do 200 redova. Prvi ima jedan broj, a svaki sledeći jedan više.</li>
        <li>Brojevi su od −10.000 do 10.000. <b>Smeju da budu negativni</b>, pa „do sada najmanje“ ne znači i „na kraju najmanje“.</li>
        <li>Zbir je po veličini najviše 200 · 10.000 = 2.000.000, pa ${code("i32")} nije ni blizu granice.</li></ul>
        <p>Dodatno pitanje: može li sa najviše O(n) dodatne memorije, gde je n broj redova? Može, i sa manje od toga.</p>`],
      ["Gde se greši", `
        <ul><li><b>${concept("pohlepni-izbor", "Pohlepni izbor")}.</b> Manji broj u sledećem redu ništa ne govori o redovima ispod. Početni primer je napravljen tako da ta greška da skoro duplo veći zbir.</li>
        <li><b>Najmanji broj iz svakog reda.</b> Ta polja ne moraju da budu susedna.</li>
        <li><b>Korak ulevo.</b> Sa mesta c se silazi na c ili c + 1, nikad na c − 1. Na nacrtanom trouglu to izgleda kao levo i desno, pa se u kodu lako pobrka.</li></ul>`],
      ["Trougao nije binarno stablo", `
        <p>Svako polje ima dva naslednika, pa crtež podseća na stablo. Razlika je u tome što unutrašnje polje ima i <b>dva</b> prethodnika. Put „levo pa desno“ i put „desno pa levo“ završavaju na istom mestu.</p>
        <p>Zato trougao od 20 redova ima samo 210 polja, a više od pola miliona puteva. Sva brža rešenja koriste baš tu razliku: rade po poljima, a ne po putevima.</p>`],
      ["Veza sa mrežom", `
        <p>Ovo je isto ${concept("kretanje-po-mrezi", "kretanje po mreži")} kao u zadatku <a href="../leetcode_0064_minimum_path_sum/index.html">Minimum Path Sum</a>, samo okrenuto za 45 stepeni. Tamo je cilj jedno polje, a ovde je to celo dno. Ta razlika odlučuje odakle je zgodnije krenuti.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Izračunaj zbir svakog puta", height: H,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Najmanji zbir od nekog polja do dna je njegov broj plus manji od dva nastavka. Rekurzija oba nastavka ispita do kraja.",
    pro: "Pravilo se vidi na prvi pogled, i kod je najkraći", con: "Svaki novi red udvostruči posao",
    why: [["Prednost", "Iz nje se čita pravilo koje koriste sva ostala rešenja."], ["Mana", "Dvadeset redova znači preko pola miliona puteva, a zadatak dozvoljava 200."]],
    frames({ t }) {
      const f = [], all = allPaths(t), BOTH = "row[col] + left.min(right)";
      let best = Infinity, bestWay = null, told = false;
      f.push({ way: [0], count: 0, best, hl: ["fn best(rows: &[Vec<i32>], col: usize) -> i32 {"], say: `Sa vrha se silazi na isto mesto ili na jedno desno. Za oba se do kraja izračuna najmanji zbir, pa se uzme manji.` });
      all.forEach((way, i) => {
        const s = sum(t, way), better = s < best, end = `${t.length - 1},${way.at(-2)}`;
        if (better) { best = s; bestWay = way; }
        const shared = !told && i > 1 && t.length > 2 && all.slice(0, i).findIndex((w) => w[2] === way[2] && w[1] !== way[1]) >= 0;
        if (shared) told = true;
        f.push({ way, count: i + 1, best, better, end, calc: added(t, way), hl: [i ? BOTH : "let left = best(below, col);"], say: `${i + 1}. put ima zbir ${num(s)}. ${i === 0 ? "Uvek na isto mesto, uz levu ivicu. Prvi je, pa je za sada najbolji." : better ? "Bolje od svega do sada." : `Nije bolje od ${num(best)}.`}${shared ? ` <b>Na polju ${spot(2, way[2])} se već bilo</b>, došavši sa druge strane. Sve ispod njega se sada sabira ponovo.` : ""}` });
      });
      f.push({ way: bestWay, ok: true, count: all.length, best, answer: best, calc: added(t, bestWay), hl: ["best(&triangle, 0)"], say: `Posle ${all.length} ${plural(all.length, "puta", "puta", "puteva")} najmanji zbir je <b>${num(best)}</b>. Program zapravo ne poredi cele puteve: svaki poziv vrati manji od dva nastavka, pa se poređenja dešavaju usput.` });
      return f;
    },
    draw: (f, { t }) => [...triangle(t, (r, c) => ({ state: has(f.way, r, c) ? (f.ok ? "found" : f.better || !f.count ? "active" : "compare") : "idle" }), { way: f.way, edge: f.ok ? "found" : f.better ? "active" : "compare" }), side("count", 0, `puteva: ${f.count}`), side("best", 1, `najmanje: ${f.best === Infinity ? "?" : num(f.best)}`), ...(f.calc ? [big(f.calc)] : [])],
    article: [
      ["Ideja", `
        <p>Pitanje za polje glasi: koliki je najmanji zbir <b>odavde do dna</b>? Broj na polju se sabira u svakom slučaju. Ostaje da se izabere bolji od dva nastavka.</p>
        <pre>do dna(r, c) = broj(r, c) + min( do dna(r + 1, c), do dna(r + 1, c + 1) )</pre>
        <p>To je ${concept("rekurzija", "rekurzija")} koja se u svakom redu grana na dva.</p>`],
      ["Zašto je tačno", `
        <p>Najbolji put kroz neko polje mora i od njega nadole da bude najbolji. Da postoji jeftiniji nastavak, zamenio bi se, i ceo put bi pojeftinio. Pošto se oba nastavka ispitaju, nijedan put ne može da promakne.</p>
        <p>Ista osobina dozvoljava ostalim rešenjima da po polju pamte <b>jedan</b> broj, umesto svih puteva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ⁿ).</b> Za n redova ima 2ⁿ⁻¹ puteva. Za 20 redova ih je 524.288, a za 200 je to broj od 60 cifara.</p>
        <p><b>Memorija, O(n)</b> za otvorene pozive, jedan po redu.</p>`],
      ["Zamke", `
        <ul><li><b>Kraj rekurzije.</b> Ispod dna se vraća nula. Da se tamo vraća „beskonačno“, svaki put bi bio beskonačno skup.</li>
        <li><b>Prerano odsecanje.</b> Deluje razumno prekinuti put čim mu zbir premaši do sada najbolji. Sa negativnim brojevima to nije tačno: ostatak puta može da ga spusti.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} odjednom daje gornji red i sve redove ispod njega. Uz ${concept("let-else", "let else")} je prazan ostatak ujedno i kraj rekurzije, pa broj reda ne mora da se prosleđuje.</li>
        <li>Poslednji pozivi dobiju ${code("col")} koji bi u redu ispod bio van granica, ali reda ispod nema, pa se tom vrednošću ništa ne čita.</li>
        <li>${code("&triangle")} se ovde sam pretvori u ${concept("isecak", "isečak")} ${code("&[Vec&lt;i32&gt;]")}. Nijedan broj se ne kopira.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Zbir od polja do dna računaj samo jednom", height: H,
    time: "O(n²)", space: "O(n²)",
    lead: "Na unutrašnje polje se stiže sa dve strane, ali je odgovor od njega do dna uvek isti. Posle prvog računanja se zapiše, a drugi put samo pročita.",
    pro: "Mala izmena grube sile spušta vreme sa 2ⁿ na n²", con: "Uz ulaz stoji još jedan ceo trougao, i svako polje plaća poziv funkcije",
    why: [["Prednost", "Redosled računanja ne mora da se smišlja, rekurzija ga nađe sama."], ["Mana", "Ista polja bi obišla i obična petlja, bez dodatne tabele."]],
    frames({ t }) {
      const n = t.length, f = [], known = t.map((r) => r.map(() => null)), way = [];
      let calls = 0, toldHit = false, toldDone = false;
      const snap = (o) => f.push({ known: known.map((r) => [...r]), way: [...way], calls, ...o });
      const go = (r, c) => {
        way[r] = c; calls++;
        if (known[r][c] !== null) {
          snap({ at: [r, c], hit: true, hl: ["if let Some(sum) = known[row][col] {"], say: `Polje ${spot(r, c)} je već rešeno: od njega do dna najmanje je ${num(known[r][c])}.${toldHit ? "" : " Gruba sila bi ovde ponovo obišla sve ispod njega."}` });
          toldHit = true; way.length = r; return known[r][c];
        }
        if (r === n - 1) {
          known[r][c] = t[r][c];
          snap({ at: [r, c], done: true, hl: ["if row == triangle.len() {", "known[row][col] = Some(sum);"], say: `Polje ${spot(r, c)} je na dnu. Ispod njega su oba nastavka nula, pa je zbir sam broj, ${num(t[r][c])}.` });
          way.length = r; return t[r][c];
        }
        snap({ at: [r, c], hl: ["let left = best(triangle, known, row + 1, col);"], say: `Polje ${spot(r, c)} još nije rešeno. Prvo se ispita levi nastavak, ${spot(r + 1, c)}.` });
        const a = go(r + 1, c), b = go(r + 1, c + 1);
        known[r][c] = t[r][c] + Math.min(a, b);
        snap({ at: [r, c], done: true, near: [[r + 1, c], [r + 1, c + 1]], hl: ["let sum = triangle[row][col] + left.min(right);", "known[row][col] = Some(sum);"], say: `Povratak na ${spot(r, c)}: nastavci su ${num(a)} i ${num(b)}, manji je ${num(Math.min(a, b))}, pa je zbir <b>${num(known[r][c])}</b>.${toldDone ? "" : " Upisuje se u tabelu da se ne bi računao ponovo."}` });
        toldDone = true; way.length = r; return known[r][c];
      };
      const answer = go(0, 0), cells = (n * (n + 1)) / 2;
      snap({ ok: true, answer, hl: ["best(&triangle, &mut known, 0, 0)"], say: `Na vrhu piše <b>${num(answer)}</b>. ${cells} ${plural(cells, "polje je rešeno", "polja su rešena", "polja je rešeno")} po jednom, uz ${calls} ${plural(calls, "poziv", "poziva", "poziva")}${calls > cells ? ". Višak su pozivi koji su samo pročitali gotov broj" : ""}.` });
      return f;
    },
    draw(f, { t }) {
      return [...triangle(t, (r, c) => {
        const v = f.known[r][c], here = f.at && f.at[0] === r && f.at[1] === c;
        return { text: v ?? "", state: f.ok ? (r ? "seen" : "found") : here ? (f.hit ? "compare" : "active") : f.near?.some(([a, b]) => a === r && b === c) ? "compare" : has(f.way, r, c) ? "idle" : v === null ? "ghost" : "seen" };
      }, { way: f.way, corner: true }), side("count", 0, `poziva: ${f.calls}`), line("u polju: zbir do dna; mali broj u uglu: zadata vrednost")];
    },
    article: [
      ["Ideja", `
        <p>Gruba sila isto pitanje postavlja mnogo puta: „koliko najmanje od ovog polja do dna?“ Odgovor zavisi samo od polja, a ne i od toga kako se do njega stiglo. Zato se zapiše uz polje. To je ${concept("memoizacija", "memoizacija")}.</p>`],
      ["Zašto je tačno", `
        <p>Zbir do dna ne zavisi od brojeva iznad polja. Koji god put da je doveo dovde, najbolji nastavak je isti. Drugačije bi bilo kad bi pravilo glasilo, na primer, „najviše tri koraka ulevo“: tada bi uz polje morao da se pamti i broj tih koraka.</p>`],
      ["Koliko se puta polje poseti", `
        <p>Na polje se stiže najviše sa dva mesta, a svako od njih računa samo jednom. Zato je poziva najviše dva po polju. Za 200 redova je to ispod 40.200 poziva, umesto broja od 60 cifara.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: 20.100 polja za 200 redova, svako rešeno jednom.</p>
        <p><b>Memorija, O(n²)</b> za tabelu i O(n) za otvorene pozive. Na dodatno pitanje iz zadatka ovo dakle nije odgovor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela drži ${code("Option&lt;i32&gt;")}, a ne običan broj. Uobičajena oznaka „nije računato“, na primer −1, ovde je moguća vrednost zbira, pa bi se takvo polje računalo iznova, ili bi se lažna vrednost pročitala kao prava.</li>
        <li>${code("&mut [Vec&lt;Option&lt;i32&gt;&gt;]")} se prosleđuje dalje bez ${code("&mut")} ispred: Rust na mestu poziva sam napravi kraću pozajmicu, pa ${code("known")} posle poziva opet može da se koristi.</li>
        <li>${code("triangle.iter().map(|row| vec![None; row.len()])")} napravi tabelu istog, trouglastog oblika. Kvadratna bi imala skoro dvaput više polja.</li></ul>`],
    ],
  };

  // ---------- 3. odozgo ----------
  const top = {
    id: "odozgo", tab: "3. Odozgo naniže", name: "Odozgo naniže, u ulazu", file: "top_down", title: "Svako polje postaje najmanji zbir do njega", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Redovi se prepisuju od vrha ka dnu. U polje se ulazi sa jednog ili dva polja iznad, pa na njemu ostane manji zbir. Na kraju se traži najmanji broj u poslednjem redu.",
    pro: "Bez dodatne memorije, i na kraju može da se pročita sam put", con: "Krajnja polja su izuzetak, a odgovor treba još potražiti na dnu",
    why: [["Prednost", "Jedino rešenje koje posle računa ima sve za ispis puta."], ["Mana", "Tri pravila umesto jednog: leva ivica, desna ivica i sredina."]],
    frames({ t }) {
      const n = t.length, f = [], g = t.map((r) => [...r]), from = t.map((r) => r.map(() => 0));
      let done = new Set(["0,0"]), told = false;
      const snap = (o) => f.push({ g: g.map((r) => [...r]), done: new Set(done), ...o });
      snap({ at: [0, 0], hl: ["pub fn minimum_total(mut triangle: Vec<Vec<i32>>) -> i32 {"], say: `Vrh već sadrži najmanji zbir do sebe: samo svoj broj, ${num(t[0][0])}.` });
      for (let r = 1; r < n; r++) {
        for (const c of [0, r, ...Array.from({ length: r - 1 }, (_, k) => k + 1)]) {
          const edge = c === 0 || c === r, near = c === 0 ? [[r - 1, 0]] : c === r ? [[r - 1, r - 1]] : [[r - 1, c - 1], [r - 1, c]];
          const vals = near.map(([a, b]) => g[a][b]), k = vals.length > 1 && vals[1] < vals[0] ? 1 : 0;
          from[r][c] = near[k][1]; g[r][c] = vals[k] + t[r][c]; done.add(`${r},${c}`);
          const calc = `${plus([vals[k], t[r][c]])} = <b>${num(g[r][c])}</b>`;
          snap({ at: [r, c], near, hl: [edge ? (c ? "line[row] += above[row - 1];" : "line[0] += above[0];") : "*cell += pair[0].min(pair[1]);"], say: edge ? `${spot(r, c)} je na ${c ? "desnoj" : "levoj"} ivici. Iznad je samo jedan sused, pa nema biranja: ${calc}.${r === 1 ? ` ${c ? "Ni drugi sused ne sme da se čita: to mesto u gornjem redu ne postoji." : "Ivice se zato obrađuju posebno."}` : ""}` : `${spot(r, c)}: iznad su ${num(vals[0])} i ${num(vals[1])}. ${vals[0] === vals[1] ? "Isto su, pa" : `Manje je ${num(vals[k])}, pa`} je ${calc}.${told ? "" : " Prvobitni broj je prepisan, ali više nikome ne treba."}` });
          if (!edge) told = true;
        }
      }
      const best = Math.min(...g[n - 1]), way = [g[n - 1].indexOf(best)];
      for (let r = n - 1; r > 0; r--) way.unshift(from[r][way[0]]);
      snap({ ok: true, way, answer: best, hl: ["iter().copied().min()"], say: n > 1 ? `Put sme da se završi bilo gde, pa je odgovor najmanji broj na dnu: <b>${num(best)}</b>. Označen je i put. Čita se unazad, svaki put na manjeg gornjeg suseda. Zadatak ga ne traži, ali su podaci tu.` : `Samo jedan red, pa je odgovor <b>${num(best)}</b>.` });
      return f;
    },
    draw: (f, { t }) => [...triangle(t, (r, c) => {
      const here = f.at && f.at[0] === r && f.at[1] === c;
      return { text: f.g[r][c], state: f.ok ? (has(f.way, r, c) ? "found" : "seen") : here ? "active" : f.near?.some(([a, b]) => a === r && b === c) ? "compare" : f.done.has(`${r},${c}`) ? "seen" : "idle" };
    }, { way: f.way, edge: "found", corner: true }), line("u polju: zbir od vrha; mali broj u uglu: zadata vrednost")],
    article: [
      ["Ideja", `
        <p>Umesto „koliko odavde do dna“ pita se „koliko najmanje <b>od vrha dovde</b>“. U polje (r, c) se ulazi samo iz (r − 1, c − 1) i (r − 1, c). Red iznad je već gotov, pa je dovoljno uzeti manji od dva zbira i dodati broj sa polja.</p>
        <p>Pošto sam broj posle toga više ne treba, zbir staje na njegovo mesto. To je ${concept("izmena-u-mestu", "izmena u mestu")}, ista kao u zadatku <a href="../leetcode_0064_minimum_path_sum/index.html#u_mestu">Minimum Path Sum</a>.</p>`],
      ["Odakle izuzeci", `
        <p>Svaki red je za jedan duži od onog iznad. Zato njegovo prvo polje nema suseda gore levo, a poslednje ga nema pravo iznad. To su dva posebna pravila. Može se napisati i jedno, sa „beskonačno“ umesto suseda koji ne postoji, ali onda svaki red mora da se proširi sa obe strane.</p>
        <p>Tu je i treći izuzetak: odgovor nije na jednom mestu. Najbolji put može da se završi bilo gde na dnu, pa posle petlje treba još jedan prolaz. Pristup odozdo nema nijedan od ova tri.</p>`],
      ["Kako se čita put", `
        <p>Od najmanjeg broja na dnu se ide nagore, svaki put na manjeg od dva gornja suseda. To je tačno, jer je baš on dao svoj zbir. Pristup odozdo koji pamti samo jedan red ovo ne može, jer su mu stariji zbirovi pregaženi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: svako od 20.100 polja jednom, i još prolaz kroz 200 polja na dnu.</p>
        <p><b>Dodatna memorija, O(1).</b> Cena je što je ulaz uništen. Ako pozivaocu još treba, morao bi da napravi kopiju, a to je O(n²).</p>`],
      ["Detalji u Rustu", `
        <ul><li>Jedan red trougla se čita, a drugi menja. Dve pozajmice istog ${code("Vec")} Rust ne dozvoljava, jer ne može da vidi da su redovi različiti. ${concept("split-at-mut", "split_at_mut")} vrati dva dela koji se sigurno ne preklapaju.</li>
        <li>${concept("windows", "windows(2)")} daje redom sve parove suseda iz gornjeg reda, a ${concept("zip", "zip")} ih spoji sa unutrašnjim poljima donjeg. Parova ima jedan manje nego što gornji red ima polja, baš koliko i unutrašnjih polja. Poslednje polje ostane bez para, a ono je već obrađeno.</li>
        <li>${code("min()")} nad iteratorom vraća ${code("Option")}, jer bi niz mogao da bude prazan. Zadatak garantuje bar jedan red, pa se vrednost iz ${code("unwrap_or(0)")} nikad ne koristi.</li></ul>`],
    ],
  };

  // ---------- 4. odozdo ----------
  const PW = 50, OY = 334;
  const up = {
    id: "odozdo", tab: "4. Odozdo naviše", name: "Odozdo naviše, jedan red", file: "bottom_up", best: true, technique: ["Dynamic programming", "Rolling array"], title: "Poslednji red se skuplja ka vrhu", height: 410,
    time: "O(n²)", space: "O(1)",
    lead: "Na dnu je najmanji zbir sam broj. Svaki viši red se izračuna iz nižeg istim pravilom, bez ijednog izuzetka, i na kraju ostane samo jedan broj.",
    pro: "Jedno pravilo za sva polja, odgovor na poznatom mestu, bez dodatne memorije", con: "Put ne može da se pročita, jer se stariji zbirovi gube",
    why: [["Zašto ovo", "Oba polja ispod uvek postoje, pa nema provere ivica ni traženja najmanjeg na kraju."], ["Kada ne", "Kad se traži i sam put. Tada čuvaj sve redove."]],
    frames({ t }) {
      const n = t.length, f = [], best = [...t[n - 1]], g = t.map((r, i) => (i === n - 1 ? [...r] : r.map(() => null)));
      const snap = (o) => f.push({ best: [...best], g: g.map((r) => [...r]), ...o });
      snap({ r: n - 1, live: n, hl: ["let Some(mut best) = triangle.pop() else {"], say: `Poslednji red se skine sa trougla i postane radni red ${code("best")}. Sa dna se dalje ne ide, pa je tamo najmanji zbir sam broj. Ništa se ne kopira i nova memorija se ne zauzima.` });
      for (let r = n - 2; r >= 0; r--) for (let c = 0; c <= r; c++) {
        const a = best[c], b = best[c + 1];
        best[c] = t[r][c] + Math.min(a, b); g[r][c] = best[c];
        const first = r === n - 2 && c === 0, second = r === n - 2 && c === 1, newRow = r === n - 3 && c === 0;
        snap({ r, c, live: c + 1 + (r - c) + 1, hl: ["pair[0] = cost + pair[0].min(pair[1]);"], say: `${spot(r, c)}: ispod su ${num(a)} i ${num(b)}. ${a === b ? "Isto su" : `Manje je ${num(Math.min(a, b))}`}, pa je ${plus([t[r][c], Math.min(a, b)])} = <b>${num(best[c])}</b>.${first ? ` Upisuje se na mesto ${c}. Stara vrednost odatle više nikome ne treba: sledeće polje čita mesta ${c + 1} i ${c + 2}.` : second ? " Mesto levo je već iz novog reda, ali ga ovaj red više ne čita." : newRow ? " Red je kraći za jedno polje, pa poslednje mesto ostaje neiskorišćeno." : ""}` });
      }
      snap({ r: 0, c: 0, live: 1, ok: true, answer: best[0], hl: ["    best[0]"], say: `Od celog reda važi još samo prvo mesto, a to je vrh. Odgovor je <b>${num(best[0])}</b>. Ne mora da se traži najmanji, jer svi putevi počinju na istom mestu.` });
      return f;
    },
    draw(f, { t }) {
      const n = t.length, x0 = C - (n * PW - (PW - S)) / 2;
      return [...triangle(t, (r, c) => {
        const v = f.g[r][c], here = r === f.r && c === f.c, below = f.c !== undefined && !f.ok && r === f.r + 1 && (c === f.c || c === f.c + 1);
        return { text: v ?? "", state: f.ok ? (r ? "dim" : "found") : here || (f.c === undefined && r === f.r) ? "active" : below ? "compare" : v === null ? "idle" : r === f.r || (r === f.r + 1 && c > f.c) ? "seen" : "dim" };
      }, { corner: true }),
      mark.text("wl", x0 - 10, OY + 23, "best", { anchor: "end", size: 15 }),
      ...f.best.map((v, c) => mark.cell("w" + c, x0 + c * PW, OY, S, 36, num(v), { size: num(v).length > 3 ? 14 : 16, state: f.ok ? (c ? "dim" : "found") : f.c === undefined ? "active" : c === f.c ? "active" : c === f.c + 1 ? "compare" : c >= f.live ? "dim" : "idle" })),
      mark.text("line", C, OY + 60, "u memoriji je samo red best; mali broj u uglu: zadata vrednost", { anchor: "middle", cls: "label", size: 13 })];
    },
    article: [
      ["Ideja", `
        <p>Pravilo je isto kao u gruboj sili: najmanji zbir od polja do dna je broj sa polja plus manji od dva nastavka. Rekurzija kreće od vrha i silazi da bi nastavke saznala. Ako se krene <b>od dna</b>, nastavci su uvek već poznati, pa rekurzija i ne treba.</p>
        <p>Za jedan red je potreban samo red ispod njega, dakle dovoljan je ${concept("jedan-red-tabele", "jedan red tabele")}.</p>`],
      ["Zašto odozdo nema ivica", `
        <p>Red ispod je uvek za jedan <b>duži</b>. Svako polje zato ima oba polja ispod sebe, i prvo i poslednje. U suprotnom smeru je red iznad za jedan kraći, pa krajnjim poljima po jedan sused nedostaje.</p>
        <p>Trougao se uz to sužava ka vrhu. Odozgo se kreće od jednog broja i završava sa 200, među kojima treba tražiti. Odozdo se kreće od 200 i završava sa jednim, a taj je odgovor. Vredi zapamtiti opšte pravilo: kad je na jednoj strani jedno polje, a na drugoj mnogo, zgodnije je <b>završiti</b> tamo gde je jedno.</p>`],
      ["Zašto sme da se piše preko", `
        <p>Novo ${code("best[col]")} se računa iz starih vrednosti na mestima ${code("col")} i ${code("col + 1")}. Sledeće polje čita ${code("col + 1")} i ${code("col + 2")}. Mesto na koje je upravo upisano dakle niko u tom redu više ne čita.</p>
        <p>Da se ide zdesna nalevo, ${code("best[col + 1]")} bi već bio iz novog reda, i zbir bi bio pogrešan. Program se pritom ne bi požalio.</p>`],
      ["Zašto je tačno", `
        <p>Petlja čuva tvrdnju: posle obrade nekog reda, ${code("best[c]")} je najmanji zbir od polja c tog reda do dna. Za samo dno to važi odmah. Za svaki viši red važi zato što put od polja mora da prođe kroz jedno od dva polja ispod, a za oba je najmanji zbir već poznat.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: 19.900 poređenja i isto toliko sabiranja za 200 redova. Manje od toga ne može, jer svaki broj može da promeni odgovor, pa mora da se pročita.</p>
        <p><b>Dodatna memorija, O(1)</b>, jer radni red već postoji u ulazu. Ako ulaz mora da ostane ceo, poslednji red se kopira, pa je to O(n): najviše 200 brojeva. I tako je dodatno pitanje iz zadatka ispunjeno.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("push-i-pop", "pop")} skine poslednji red i preda ga nama, zajedno sa memorijom. Pošto je ${code("triangle")} posle toga kraći za taj red, petlja ispod ide samo kroz preostale.</li>
        <li>${concept("let-else", "let else")} je potreban jer ${code("pop")} vraća ${code("Option")}. Prazan trougao zadatak ne daje, ali je i za njega odgovor određen.</li>
        <li>${concept("rev", "rev")} okreće redosled redova, a ${concept("enumerate", "enumerate")} u svakom redu daje i mesto i broj. Brojeva u redu je za jedan manje nego mesta ispod, pa par ${code("best[col..col + 2]")} nikad ne izađe iz granica.</li>
        <li>Par je ${concept("isecak", "isečak")} od dva mesta. Granice se proveravaju jednom, pri njegovom pravljenju, umesto posebno za svako čitanje i upis.</li></ul>`],
    ],
  };

  LC.start({
    number: 120, title: "Triangle", difficulty: "Srednje", url: "https://leetcode.com/problems/triangle/",
    meta: {
      date: "2026-12-13",
      card: "najjeftiniji-put",
      summary: "Najmanji zbir brojeva na putu od vrha trougla do dna, ako se silazi samo na susedna polja.",
      topics: ["Grid traversal", "Array", "Recursion"],
      techniques: ["Dynamic programming", "Brute force", "In-place modification", "Rolling array", "Memoization", "Recursion"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "Slice", "let else", "push and pop", "rev", "split_at_mut", "split_first and split_last", "windows", "zip"],
    },
    input: {
      fields: [{ id: "triangle", label: "triangle", size: 40 }],
      presets: [
        { label: "Manji broj vara", values: { triangle: "2; 3 4; 6 7 1; 8 5 9 1" } },
        { label: "LeetCode 1", values: { triangle: "2; 3 4; 6 5 7; 4 1 8 3" } },
        { label: "LeetCode 2", values: { triangle: "-10" } },
        { label: "Negativni brojevi", values: { triangle: "-1; 2 3; 1 -1 -3" } },
        { label: "Uz desnu ivicu", values: { triangle: "1; 9 1; 9 9 1; 9 9 9 1; 9 9 9 9 1" } },
        { label: "Sve isto", values: { triangle: "5; 5 5; 5 5 5; 5 5 5 5" } },
      ],
      parse(v) {
        const t = v.triangle.replace(/−/g, "-").replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((x) => { if (!/^-?\d+$/.test(x) || Math.abs(+x) > 999) throw new Error(`triangle: „${x}“ nije ceo broj od -999 do 999, koliko staje u prikaz.`); return +x; })).filter((r) => r.length);
        if (!t.length) throw new Error("triangle: potreban je bar jedan broj.");
        if (t.length > MAX) throw new Error(`triangle: za prikaz treba najviše ${MAX} redova.`);
        t.forEach((r, i) => { if (r.length !== i + 1) throw new Error(`triangle: ${i + 1}. red mora da ima ${i + 1} ${plural(i + 1, "broj", "broja", "brojeva")}, a ima ${r.length}. Redovi se razdvajaju sa ;`); });
        return { t };
      },
      random(rnd) { const k = (m) => Math.floor(rnd() * m), n = 1 + k(MAX), most = [2, 9, 999][k(3)]; return { t: Array.from({ length: n }, (_, r) => Array.from({ length: r + 1 }, () => k(2 * most + 1) - most)) }; },
      valid: ({ t }, v) => v === Math.min(...allPaths(t).map((w) => sum(t, w))),
    },
    scenes: [task, brute, memo, top, up],
    compare: {
      nLabel: "broj redova",
      layouts: [["random", "brojevi od −10.000 do 10.000"], ["left", "brojevi rastu nadesno"]],
      race: [5, 10, 20],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Pozivi se smenjuju kroz više različitih trouglova. Pravljenje ulaza se ne meri, a oslobađanje da, isto za sva rešenja. Gruba sila je merena do 20 redova. Zadatak dozvoljava 200.",
      verdictTitle: "Izabrano: odozdo naviše, u jednom redu",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v >= 1e6 ? `${num(Math.round(v / 1e5) / 10)} ms` : v >= 1e3 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v))} ns`);
        const a = at("random", 200), t = at("random", 20);
        const q = a.top_down / a.bottom_up, even = q > 0.87 && q < 1.15;
        const lead = Object.values(bench).flat().map((r) => ({ n: r.n, by: Math.round((r.bottom_up / r.top_down - 1) * 100) })).reduce((p, r) => (r.by > p.by ? r : p));
        return `<p>Složenost je najbolja moguća, dodatne memorije nema, a kod je bez ijednog izuzetka. Za 200 redova, najviše što zadatak dozvoljava, traje ${ns(a.bottom_up)}.</p>
        <ul><li><b>Zašto ne odozgo naniže:</b> isti broj polja i isto bez dodatne memorije. Za 200 redova traje ${ns(a.top_down)}, ${even ? "dakle praktično isto, pa brzina ne odlučuje" : `što je ${x(Math.max(q, 1 / q))} puta ${q > 1 ? "duže" : "kraće"}`}. Odlučuje jednostavnost: odozdo je jedno pravilo, a odozgo tri, i još traženje najmanjeg na dnu. Ako treba i sam put, uzmi baš njega.</li>
        <li><b>Zašto ne pamćenje:</b> ${x(a.memo / a.bottom_up)} puta sporije za 200 redova, uz još jedan trougao u memoriji. Svako polje plaća poziv funkcije i proveru da li je već rešeno.</li>
        <li><b>Zašto ne gruba sila:</b> već za 20 redova traje ${ns(t.brute_force)}, a izabrano ${ns(t.bottom_up)}. Svaki sledeći red to udvostruči.</li>
        <li><b>Gde izabrano gubi:</b> ${lead.by > 3 ? `pristup odozgo je na nekim veličinama malo brži, najviše ${lead.by} %, za ${lead.n} ${plural(lead.n, "red", "reda", "redova")}.` : "u merenju nigde."} Pravi nedostatak je što na kraju ne zna put.</li></ul>`;
      },
      article: [
        ["Dva smera istog računa", `
          <p>Pristupi odozgo i odozdo obiđu ista polja i za svako urade jedno poređenje i jedno sabiranje. Razlika je samo u tome šta broj u polju znači:</p>
          <ul><li><b>odozgo:</b> najmanji zbir od vrha do polja;</li>
          <li><b>odozdo:</b> najmanji zbir od polja do dna.</li></ul>
          <p>Za kvadratnu tabelu iz zadatka <a href="../leetcode_0064_minimum_path_sum/index.html">Minimum Path Sum</a> to je svejedno, jer su oba kraja po jedno polje. Kod trougla nije: na jednom kraju je jedno polje, a na drugom 200. Zato jedan smer ima tri izuzetka, a drugi nijedan.</p>
          <p>Kad je ${concept("dinamicko-programiranje", "dinamičko programiranje")} puno posebnih slučajeva, vredi probati suprotan smer pre nego što se izuzeci ispišu.</p>`],
        ["Rekurzija i petlja", `
          <p>Pamćenje i pristup odozdo računaju potpuno iste brojeve. Rekurzija ih nađe usput, i za to plaća pozive i tabelu. Petlja redosled zna unapred. Ovde je redosled očigledan, red po red, pa rekurzija nema šta da ponudi. Isplatila bi se kad bi veliki deo trougla bio nedostižan, ili kad bi redosled bilo teško odrediti.</p>`],
        ["Memorija", `
          <p>Dodatno pitanje traži O(n). Pamćenje troši O(n²), a oba pristupa sa petljom O(1), jer koriste memoriju samog ulaza. Cena je da ulaz posle poziva više ne valja. Na LeetCode-u to nije važno. U programu gde trougao treba i kasnije, pristup odozdo plati kopiju jednog reda, a pristup odozgo kopiju celog trougla.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Samo zbir:</b> odozdo naviše.</li>
          <li><b>Zbir i put:</b> odozgo naniže u ulazu, pa čitanje unazad. Može i odozdo, ako se čuvaju svi redovi.</li>
          <li><b>Redovi stižu jedan po jedan,</b> iz datoteke ili sa mreže: odozgo, jer pristup odozdo mora prvo da dočeka poslednji.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Odozdo naviše u celom ulazu.</b> Isti račun, samo se zbirovi pišu u sam trougao. Čuva put, ali ništa drugo ne dobija.</li>
          <li><b>Odozgo naniže sa jednim posebnim redom.</b> Ne menja ulaz, ali red raste, pa se mora popunjavati zdesna nalevo, a izuzeci na ivicama ostaju.</li>
          <li><b>${concept("dajkstrin-algoritam", "Dajkstrin algoritam")}.</b> Uz negativne brojeve nije tačan: polje izvađeno iz gomile ne mora da bude konačno. A i bez njih bi gomila samo usporila redosled koji je unapred poznat.</li>
          <li><b>Pohlepan silazak.</b> Nije tačan, što se vidi već u početnom primeru.</li></ul>`],
      ],
    },
  });
})();
