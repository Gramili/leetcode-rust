// Maximum Product Subarray: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 52, STEP = 68;
  const left = (i, n) => (W - (n * STEP - (STEP - S))) / 2 + i * STEP;
  const mid = (i, n) => left(i, n) + S / 2;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const sg = (v) => (v < 0 ? `−${-v}` : `${v}`);
  const par = (v) => (v < 0 ? `(−${-v})` : `${v}`);
  const times = (a, b) => `${sg(a)} · ${par(b)}`;
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: svi delovi. Vraća prvi najbolji. */
  const solve = (nums) => {
    let out = null;
    for (let a = 0; a < nums.length; a++) {
      let p = 1;
      for (let b = a; b < nums.length; b++) { p *= nums[b]; if (!out || p > out.p) out = { a, b, p }; }
    }
    return out;
  };
  const ROW = 70;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const corner = (text) => mark.text("best", W - 24, 28, text, { anchor: "end", cls: "strong", size: 16 });
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 15 });
  const formula = (y, text, key = "formula") => (text ? [mark.text(key, W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (nums, state) => nums.map((v, i) => mark.cell("c" + i, left(i, nums.length), ROW, S, S, sg(v), { sub: i, size: 20, state: state(i) }));
  const range = (a, b, n, y, state, key = "range") => mark.link(key, left(a, n), y, left(b, n) + S, y, { state });
  const inside = (r, i) => r && i >= r.a && i <= r.b;
  const where = (r) => (r.a === r.b ? `samo broj na mestu ${r.a}` : `mesta od ${r.a} do ${r.b}`);
  const bestText = (b) => (b == null ? "best: još ga nema" : `best: ${sg(b)}`);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 236,
    lead: "Dat je niz celih brojeva, i pozitivnih, i negativnih, i nula. Nađi <b>neprekidan</b> deo sa najvećim <b>proizvodom</b> i vrati taj proizvod.",
    frames({ nums }) {
      const n = nums.length, r = solve(nums), f = [], all = nums.reduce((a, b) => a * b, 1);
      f.push({ say: `Niz ima ${numbers(n)}. Deo počinje i završava se bilo gde, ali između ne sme ništa da se preskoči, i mora da ima bar jedan broj.` });
      f.push({ r: { a: 0, b: n - 1 }, state: "compare", text: `proizvod celog niza: ${sg(all)}`, say: all === r.p ? `Ceo niz ima proizvod ${sg(all)}. Ovde je to baš najbolje.` : all === 0 ? `Ceo niz ima proizvod 0, jer u njemu ima nule. Nula preseca niz: deo koji je sadrži vredi 0, ma šta bilo oko nje.` : `Ceo niz ima proizvod ${sg(all)}. Negativnih je neparan broj, pa je ceo proizvod negativan.` });
      const neg = nums.map((v, i) => (v < 0 ? i : -1)).filter((i) => i >= 0);
      if (neg.length) f.push({ neg, say: `${neg.length === 1 ? "Jedan broj je negativan" : `Negativnih je ${neg.length}`}. Za razliku od zbira, ovde negativan broj ne mora da smeta: <b>dva</b> negativna daju pozitivan proizvod. Zato najmanji proizvod sledećim negativnim brojem postaje najveći.` });
      const inner = nums.slice(r.a, r.b + 1).filter((v) => v < 0).length;
      f.push({ r, state: "found", done: true, answer: r.p, text: `${nums.slice(r.a, r.b + 1).map(par).join(" · ")}${r.a === r.b ? "" : ` = ${sg(r.p)}`}`, say: `Najbolji deo ${r.a === r.b ? `je ${where(r)}` : `su ${where(r)}`}, sa proizvodom ${code(sg(r.p))}.${inner ? ` U njemu ${inner === 1 ? "je jedan negativan broj, ali ceo deo nije negativan jer je to jedini broj" : `${inner === 2 ? "su dva" : `je ${inner}`} negativna broja, koji se međusobno potiru`}.` : ""} Vraća se samo proizvod.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length;
      return [counter(f.done ? `odgovor: ${sg(f.answer)}` : `brojeva: ${n}`), ...row(nums, (i) => (inside(f.r, i) ? f.state : f.neg ? (f.neg.includes(i) ? "compare" : "idle") : f.done ? "dim" : "idle")), ...(f.r ? [range(f.r.a, f.r.b, n, 160, f.state)] : []), ...formula(204, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Ovo je rođak zadatka <a href="../leetcode_0053_maximum_subarray/index.html">Maximum Subarray</a>, samo se brojevi množe umesto da se sabiraju. Ta jedna izmena menja sve: negativan broj više nije samo gubitak, jer dva negativna daju pozitivan proizvod, a nula briše sve što dodirne.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>nums = [2, 3, −2, 4]   ->  6    (deo [2, 3])
nums = [−2, 0, −1]     ->  0    (sama nula)</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>niz ima između 1 i 20.000 brojeva;</li>
        <li>svaki broj je između −10 i 10;</li>
        <li>proizvod svakog dela staje u 32-bitni ceo broj. Bez toga bi 20.000 desetki dalo broj sa 20.000 cifara.</li></ul>
        <p>Tekst ograničenja je napisan po sećanju. Novije izdanje zadatka, koliko se zna, garantuje to samo za delove od početka i od kraja niza. Tada bi deo između dve nule mogao da prekorači <code>i32</code>, i trebalo bi računati u <code>i64</code> ili u <code>f64</code>. Ovde se drži prve verzije.</p>`],
      ["Zašto nije isto kao zbir", `
        <p>Kod zbira je dovoljno pamtiti najbolji zbir koji se završava na prethodnom mestu: ako je negativan, odbaci se. Kod proizvoda to ne radi:</p>
        <pre>−2   3   −4
najbolji koji se završava kod 3:  3
najbolji koji se završava kod −4: 12?  ne, nego (−2)·3·(−4) = 24</pre>
        <p>Deo <code>[−2, 3]</code> je za 3 bio najgori mogući, sa proizvodom −6. Baš on je posle sledećeg negativnog broja postao najbolji. Zato se pored najvećeg mora pamtiti i najmanji, ili se mora gledati drugačije.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Pamti se samo najveći.</b> Za <code>[−2, 3, −4]</code> se dobije 12, a tačno je 24.</li>
        <li><b>Novi najveći se upiše pre nego što se izračuna novi najmanji.</b> Tada se najmanji računa iz pogrešnog broja.</li>
        <li><b>Početna vrednost rezultata je 0 ili 1.</b> Za <code>[−2]</code> je odgovor −2.</li>
        <li><b>Nula se ne prekida.</b> Posle nule je svaki proizvod nula, pa deo mora da krene ispočetka.</li></ul>`],
      ["Tri načina", `
        <ol><li>gruba sila: svaki početak, svaki kraj;</li>
        <li>najveći i najmanji: ${concept("kadaneov-algoritam", "Kadaneov algoritam")} sa dva broja umesto jednog;</li>
        <li>od početka i od kraja: najbolji deo uvek dodiruje ivicu svog dela između nula, pa su dovoljna dva prolaza.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Za svaki početak množi do kraja", height: 280,
    time: "O(n²)", space: "O(1)",
    lead: "Izabere se početak, pa se brojevi množe jedan po jedan. Posle svakog se proizvod uporedi sa najboljim do sada. Kad proizvod postane nula, dalje nema svrhe.",
    pro: "Pregleda svaki deo, pa nema šta da se previdi", con: "Za 20.000 brojeva bez nule to je 200 miliona množenja",
    why: [["Prednost", "Lako se proveri, i dobra je za proveru bržih rešenja."], ["Mana", "Kad nula ima malo, susedni počeci množe skoro iste brojeve ispočetka."]],
    frames({ nums }) {
      const n = nums.length, f = []; let best = null, muls = 0, r = null;
      f.push({ best, muls, hl: ["let mut best = i32::MIN;"], say: "Najbolji proizvod kreće od najmanjeg <code>i32</code>. Ne sme da krene od nule ni od jedinice: niz <code>[−2]</code> ima odgovor −2." });
      for (let a = 0; a < n; a++) {
        const prods = []; let p = 1, up = false, at = a, stop = false;
        for (let b = a; b < n; b++) {
          p *= nums[b]; muls++; prods.push(p);
          if (best == null || p > best) { best = p; r = { a, b }; up = true; }
          if (p > prods[at - a]) at = b;
          if (p === 0) { stop = b < n - 1; break; }
        }
        const top = prods[at - a];
        f.push({ a, prods, at, best, muls, up, r, stop, hl: [a === 0 ? "product *= x;" : stop ? "if product == 0 {" : "best = best.max(product);"], say: a === 0 ? `Početak je mesto 0. Donji red je proizvod posle svakog novog broja: prvo ${sg(prods[0])}${prods.length > 1 ? `, pa ${times(prods[0], nums[1])} = ${sg(prods[1])}, i tako dalje` : ""}. Novi proizvod je stari puta jedan broj, pa treća petlja ne treba. Najveći u redu je ${sg(top)}.${stop ? " Kad proizvod postane 0, petlja staje: dalje bi sve bilo 0." : ""}` : `Početak je mesto ${a}, gde je ${sg(nums[a])}. Najveći proizvod odavde je ${sg(top)}. ${up ? "To je bolje od svega do sada." : `Najbolji ostaje ${sg(best)}.`}${stop ? " Na nuli se staje." : ""}` });
      }
      f.push({ best, muls, r, done: true, answer: best, hl: ["for start in 0..nums.len() {"], say: `Isprobani su svi počeci. Najveći proizvod je ${code(sg(best))}: ${where(r)}. Bilo je ${muls} ${plural(muls, "množenje", "množenja", "množenja")} za ${numbers(n)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(`množenja: ${f.muls}`), corner(bestText(f.best))];
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : f.a == null ? "idle" : i < f.a ? "dim" : i === f.a ? "active" : "idle")));
      if (f.prods) m.push(label("lp", 172, "product: proizvod od početka do tog mesta"), ...f.prods.map((v, k) => mark.cell("p" + (f.a + k), left(f.a + k, n), 186, S, 42, sg(v), { size: 16, state: f.a + k === f.at ? (f.up ? "found" : "compare") : v === 0 ? "dim" : "seen" })));
      if (f.done) m.push(range(f.r.a, f.r.b, n, 160, "found"), ...formula(206, `odgovor: ${sg(f.answer)}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Deo je određen početkom i krajem. Dve petlje prođu kroz sve parove, a proizvod se ne računa iz početka, nego se prethodni pomnoži još jednim brojem. Najveći od svih proizvoda je odgovor. To je ${concept("gruba-sila", "gruba sila")}: ništa se ne zaključuje, sve se proba.</p>`],
      ["Zašto sme da stane na nuli", `
        <p>Kad proizvod postane 0, ostaje 0 do kraja niza. Ta nula je već uporedjena sa najboljim, pa ostali krajevi ne mogu ništa da donesu. Odgovor se ne menja, a posla je manje.</p>
        <p>Ušteda zavisi od podataka. Ako je nula na svakih desetak mesta, svaki početak pogleda samo do sledeće nule i ukupno je oko 10n množenja. Ako nula nema, ostaje n · (n + 1) / 2.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²) u najgorem slučaju.</b> Za 20.000 brojeva bez nule to je oko 200 miliona množenja. U merenju je to bilo nekoliko milisekundi po pozivu, a brza rešenja traju desetine mikrosekundi.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Prekoračenje", `
        <p>Svaki proizvod koji se ovde računa je proizvod nekog dela niza. Zadatak garantuje da takvi brojevi staju u <code>i32</code>, pa množenje ne može da prekorači. U Rustu bi se prekoračenje u probnom prevodu prijavilo greškom, a u konačnom bi broj tiho „preleteo“ na negativan.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;nums[start..]</code> je ${concept("isecak", "isečak")} od početka do kraja niza, bez kopiranja.</li>
        <li><code>for &amp;x in</code> odmah raspakuje referencu, pa je <code>x</code> običan broj.</li>
        <li><code>i32::MIN</code> je najmanja vrednost tipa. Više o tome je na stranici ${concept("min-max", "i32::MIN i i32::MAX")}.</li></ul>`],
    ],
  };

  // ---------- 2. najveći i najmanji ----------
  const HY = 190, LY = 266;
  const highLow = {
    id: "najveci_i_najmanji", tab: "2. Najveći i najmanji", name: "Najveći i najmanji", file: "high_low", title: "Pamti oba proizvoda koji se ovde završavaju", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Za svako mesto se računaju najveći i najmanji proizvod dela koji se završava <b>baš tu</b>. Oba se dobijaju iz prethodnih: deo ili kreće od sadašnjeg broja, ili nastavlja jedan od ta dva.",
    pro: "Najpoznatije rešenje; ista ideja kao Kadane za zbir", con: "Svaki korak čeka oba prethodna broja, pa je lanac računa dug",
    why: [["Prednost", "Jedan prolaz, tri broja u memoriji, i lako se objasni."], ["Zamka", "Novi najmanji mora da se računa iz starog najvećeg, a ne iz novog."]],
    frames({ nums }) {
      const n = nums.length, f = [], H = [nums[0]], L = [nums[0]];
      let high = nums[0], low = nums[0], best = nums[0], hr = { a: 0, b: 0 }, lr = { a: 0, b: 0 }, r = { a: 0, b: 0 }, flips = 0;
      f.push({ i: 0, H: [...H], L: [...L], best, hr, r, hl: ["let (mut high, mut low) = (nums[0], nums[0]);"], say: `Na mestu 0 se završava samo jedan deo, sam broj ${sg(nums[0])}. On je i najveći i najmanji proizvod. Najbolji do sada je takođe on.` });
      for (let i = 1; i < n; i++) {
        const x = nums[i], a = high * x, b = low * x;
        const nh = Math.max(x, a, b), nl = Math.min(x, a, b);
        const from = (v) => (v === x ? { a: i, b: i } : v === a ? { a: hr.a, b: i } : { a: lr.a, b: i });
        const nhr = from(nh), nlr = from(nl), flip = nh === b && b !== a && b !== x && x < 0;
        const why = nh === x && x !== a && x !== b ? `Najbolje je krenuti ispočetka, od samog ${sg(x)}.` : flip ? `${flips++ ? "Opet je" : "Ovde se vidi zašto se pamti najmanji: broj je negativan, pa je"} najveći baš <b>najmanji puta ${sg(x)}</b>: ${times(low, x)} = ${sg(b)}.` : x === 0 ? "Broj je nula, pa su sva tri kandidata 0. Oba proizvoda se time brišu." : `Najveći je ${nh === a ? `stari najveći puta ${sg(x)}` : `sam broj`}, ${sg(nh)}.`;
        high = nh; low = nl; hr = nhr; lr = nlr; H.push(high); L.push(low);
        const up = high > best; if (up) { best = high; r = hr; }
        f.push({ i, H: [...H], L: [...L], best, up, hr, r, text: `max(${sg(x)}, ${times(H[i - 1], x)}, ${times(L[i - 1], x)}) = ${sg(high)}`, hl: ["high = x.max(a).max(b);", "low = x.min(a).min(b);", ...(up ? ["best = best.max(high);"] : [])], say: `${i === 1 ? `Kandidati su tri: sam broj ${sg(x)}, prethodni najveći puta on, i prethodni najmanji puta on. ` : ""}${why} Najmanji je ${sg(low)}.${up ? ` Najbolji do sada je sada ${sg(best)}.` : ""}` });
      }
      f.push({ i: null, H, L, best, r, done: true, answer: best, text: `odgovor: ${sg(best)}`, hl: ["let mut best = nums[0];"], say: `Svaki deo se negde završava, a za svaki kraj je pogledan najveći proizvod. Najveći od njih je ${code(sg(best))}: ${where(r)}.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${sg(f.answer)}` : `mesto: ${f.i}`), corner(bestText(f.best))];
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : i === f.i ? "active" : inside(f.hr, i) ? "compare" : i < f.i ? "dim" : "idle")));
      m.push(range(f.done ? f.r.a : f.hr.a, f.done ? f.r.b : f.hr.b, n, 156, f.done ? "found" : "compare"));
      m.push(label("lh", HY - 14, "high: najveći proizvod koji se završava tu"), label("ll", LY - 14, "low: najmanji proizvod koji se završava tu"));
      nums.forEach((_, i) => {
        const on = !f.done && i === f.i;
        m.push(mark.cell("h" + i, left(i, n), HY, S, 40, f.H[i] == null ? "" : sg(f.H[i]), { size: 16, state: f.H[i] == null ? "ghost" : on ? (f.up ? "found" : "active") : f.done && i === f.r.b ? "found" : "seen" }));
        m.push(mark.cell("l" + i, left(i, n), LY, S, 40, f.L[i] == null ? "" : sg(f.L[i]), { size: 16, state: f.L[i] == null ? "ghost" : on ? "compare" : "seen" }));
      });
      return [...m, ...formula(342, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kao kod zbira, postavlja se uže pitanje: koliki je najveći proizvod dela koji se završava <b>baš na ovom mestu</b>? Kod zbira je za to bio dovoljan jedan broj, najbolji zbir sa prethodnog mesta. Ovde nije: ako je sadašnji broj negativan, najveći proizvod dolazi od <b>najmanjeg</b> prethodnog.</p>
        <pre>high[i] = max(x, high[i − 1] · x, low[i − 1] · x)
low[i]  = min(x, high[i − 1] · x, low[i − 1] · x)</pre>
        <p>To je ${concept("dp-sa-stanjima", "DP sa stanjima")}: dva stanja, „najveći“ i „najmanji“, i svako se računa iz oba prethodna.</p>`],
      ["Zašto su dovoljna tri kandidata", `
        <p>Deo koji se završava na mestu i je ili sam broj x, ili neki deo koji se završava na mestu i − 1, produžen sa x. U drugom slučaju je proizvod <code>p · x</code>. Ako je x pozitivan, najveći takav proizvod daje najveće p. Ako je negativan, najmanje p. Ako je nula, sve je nula. U svakom slučaju je najbolji među <code>high · x</code> i <code>low · x</code>.</p>
        <p>Isto razmišljanje važi i za najmanji, sa zamenjenim ulogama.</p>`],
      ["Redosled računa", `
        <p>Oba proizvoda, <code>a = high · x</code> i <code>b = low · x</code>, računaju se <b>pre</b> nego što se bilo šta promeni. Da se prvo upiše novi <code>high</code>, pa iz njega računa <code>low</code>, za <code>[−2, 3, −4]</code> bi se dobio pogrešan odgovor. Česta varijanta zameni <code>high</code> i <code>low</code> kad je x negativan, i onda množi bez trećeg kandidata. Ista ideja, drugi zapis.</p>`],
      ["Šta radi nula", `
        <p>Kad je x nula, sva tri kandidata su 0, pa su i <code>high</code> i <code>low</code> nula. Na sledećem mestu kandidat „sam broj“ prirodno započne nov deo. Nula ne traži nikakav poseban slučaj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Po broju dva množenja i četiri poređenja. Za 20.000 brojeva je u merenju trajalo desetine mikrosekundi, a gruba sila na nizu sa malo nula nekoliko milisekundi.</p>
        <p><b>Memorija, O(1).</b> Tri broja. Redovi na slici se u kodu ne čuvaju.</p>`],
      ["Zašto je sporije nego što izgleda", `
        <p>Novi <code>high</code> čeka stari <code>high</code> i stari <code>low</code>, preko množenja i dva poređenja. Sledeći korak ne može da počne dok ovaj ne završi. Procesor zato ne može da radi više koraka istovremeno, iako bi za to imao mesta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>x.max(a).max(b)</code> je najveći od tri broja. <code>max</code> i <code>min</code> se prevode bez grananja.</li>
        <li><code>&amp;nums[1..]</code> preskače prvi broj, jer je on već upisan kao početno stanje.</li>
        <li>Petlja može da se zapiše i kao ${concept("fold", "fold")} sa trojkom <code>(best, high, low)</code>.</li></ul>`],
    ],
  };

  // ---------- 3. od početka i od kraja ----------
  const FY = 190, BY = 266;
  const prefix = {
    id: "od_pocetka_i_kraja", tab: "3. Od početka i od kraja", name: "Od početka i od kraja", file: "prefix_suffix", best: true, technique: ["Forward and backward passes"], title: "Proizvodi od leve i od desne ivice", height: 360,
    time: "O(n)", space: "O(1)",
    lead: "Najbolji deo uvek dodiruje levu ili desnu ivicu svog dela između nula. Zato je dovoljno množiti od početka i od kraja, i krenuti ispočetka posle svake nule.",
    pro: "Dva nezavisna lanca od po jednog množenja, pa procesor radi oba odjednom", con: "Zašto je tačno, nije očigledno na prvi pogled",
    why: [["Zašto je izabrano", "Ista složenost i memorija, a u merenju najbrže, na svim merenim dužinama."], ["Ključ", "Duži deo bez nule ima veći proizvod po apsolutnoj vrednosti, pa je pitanje samo znak."]],
    frames({ nums }) {
      const n = nums.length, f = [], Lp = [], Rp = Array(n).fill(null);
      let fl = 1, fr = 1, best = null, la = 0, rb = n - 1, r = null, resets = 0;
      f.push({ Lp: [], Rp: [...Rp], best, hl: ["let (mut from_left, mut from_right) = (1, 1);"], say: "Dva proizvoda kreću od jedinice: jedan ide sleva nadesno, drugi zdesna nalevo. Jedinica je „prazan proizvod“: pomnožena prvim brojem daje baš njega." });
      for (let i = 0; i < n; i++) {
        const j = n - 1 - i, x = nums[i], y = nums[j], lz = fl === 0, rz = fr === 0;
        if (lz) la = i; if (rz) rb = j;
        fl = (lz ? 1 : fl) * x; fr = (rz ? 1 : fr) * y; Lp.push(fl); Rp[j] = fr;
        const cand = Math.max(fl, fr), side = fl >= fr ? { a: la, b: i } : { a: j, b: rb }, up = best == null || cand > best;
        if (up) { best = cand; r = side; }
        const reset = lz || rz;
        f.push({ i, j, Lp: [...Lp], Rp: [...Rp], best, up, lr: { a: la, b: i }, rr: { a: j, b: rb }, r, reset, text: `sleva ${sg(fl)}, zdesna ${sg(fr)}`, hl: [reset ? (lz ? "from_left = if from_left == 0 { 1 } else { from_left } * x;" : "from_right = if from_right == 0 { 1 } else { from_right } * y;") : "best = best.max(from_left.max(from_right));"], say: `${i === 0 ? `Sleva se uzima ${sg(x)}, a zdesna ${sg(y)}. Ovo su delovi koji počinju na levoj, odnosno završavaju se na desnoj ivici. ` : `Sleva: ${lz ? `prethodni proizvod je bio 0, pa se kreće ispočetka, od ${sg(x)}` : `${times(Lp[i - 1], x)} = ${sg(fl)}`}. Zdesna: ${rz ? `prethodni je bio 0, pa se kreće od ${sg(y)}` : `${sg(Rp[j + 1])} · ${par(y)} = ${sg(fr)}`}. `}${reset && !resets++ ? "Posle nule deo ne može da se produži, jer bi proizvod ostao 0. Zato se 0 zameni jedinicom, i to je novi početak. " : ""}${up ? `Najbolji do sada je ${sg(best)}.` : `Najbolji ostaje ${sg(best)}.`}` });
      }
      f.push({ Lp, Rp, best, r, done: true, answer: best, text: `odgovor: ${sg(best)}`, hl: ["for (&x, &y) in nums.iter().zip(nums.iter().rev()) {"], say: `Oba prolaza su prešla ceo niz. Najveći proizvod je ${code(sg(best))}: ${where(r)}. Taj deo ${r.a === 0 || nums[r.a - 1] === 0 ? "kreće od leve ivice" : "se završava na desnoj ivici"} svog dela između nula, kako je i moralo.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [counter(f.done ? `odgovor: ${sg(f.answer)}` : f.i == null ? "korak: još nijedan" : `korak ${f.i + 1} od ${n}`), corner(bestText(f.best))];
      m.push(...row(nums, (i) => (f.done ? (inside(f.r, i) ? "found" : "dim") : i === f.i || i === f.j ? "active" : inside(f.lr, i) ? "compare" : inside(f.rr, i) ? "seen" : "idle")));
      if (f.done) m.push(range(f.r.a, f.r.b, n, 156, "found"));
      if (f.i != null && !f.done) m.push(mark.pointer("pi", mid(f.i, n), ROW - 8, "x", { state: "active", down: true }), mark.pointer("pj", mid(f.j, n) + (f.i === f.j ? 14 : 0), ROW - 8, "y", { state: "active", down: true }));
      m.push(label("lf", FY - 14, "from_left: proizvod od leve ivice do tog mesta"), label("lb", BY - 14, "from_right: proizvod od tog mesta do desne ivice"));
      nums.forEach((_, i) => {
        const a = f.Lp[i], b = f.Rp[i];
        m.push(mark.cell("f" + i, left(i, n), FY, S, 40, a == null ? "" : sg(a), { size: 16, state: a == null ? "ghost" : i === f.i && !f.done ? (f.up && a === f.best ? "found" : "active") : a === 0 ? "dim" : "seen" }));
        m.push(mark.cell("b" + i, left(i, n), BY, S, 40, b == null ? "" : sg(b), { size: 16, state: b == null ? "ghost" : i === f.j && !f.done ? (f.up && b === f.best ? "found" : "active") : b === 0 ? "dim" : "seen" }));
      });
      return [...m, ...formula(342, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Nule dele niz na delove u kojima nula nema. Najbolji deo je ili sama nula, ili leži unutar jednog takvog dela. Unutar dela bez nule važi: što je deo duži, to je proizvod veći <b>po apsolutnoj vrednosti</b>, jer je svaki broj bar 1 po apsolutnoj vrednosti. Pitanje je samo znak.</p>
        <ul><li>Ako je negativnih paran broj, ceo deo je pozitivan i najbolji je baš on. On dodiruje obe ivice.</li>
        <li>Ako je neparan, mora da se izbaci jedan negativan sa svim brojevima pre ili posle njega. Najbolje je izbaciti što manje: do prvog negativnog sleva, ili od poslednjeg negativnog nadesno. Ono što ostane dodiruje jednu ivicu.</li></ul>
        <p>Proizvodi od leve ivice i proizvodi do desne ivice zato sadrže odgovor.</p>`],
      ["Primer", `
        <pre>2  −5  −2  −4  3          tri negativna, neparno
od leve:   2  −10  20  −80  −240
do desne:  −240  −120  24  −12  3
najbolji:  24 = (−2) · (−4) · 3, do desne ivice</pre>
        <p>Odbačeni su <code>2</code> i prvi negativan, <code>−5</code>. Proizvodi od leve ivice tu ne pomažu: najbolji među njima je 20.</p>`],
      ["Kako se prelazi preko nule", `
        <p>Kad proizvod postane 0, deo koji kreće posle nule ne sme da ga nastavi. Umesto nule se uzme 1 i množi se dalje. Sama nula je pritom već uporedjena sa najboljim, pa je odgovor 0 pokriven kad drugog nema.</p>
        <p>Ovo nije isto kao ${concept("prefiksni-zbirovi", "prefiksni zbirovi")}: proizvod dela ne može da se dobije deljenjem dva proizvoda od početka kad između ima nula, a i deljenje je sporo. Ovde se ništa ne deli.</p>`],
      ["Zašto jedna petlja", `
        <p>Rešenje se obično piše kao dva prolaza, jedan sleva i jedan zdesna. Ovde su spojeni u jednu petlju: u koraku i se gleda broj na mestu i i broj na mestu n − 1 − i. Na slici su to <code>x</code> i <code>y</code>. Dva proizvoda ne zavise jedan od drugog, pa procesor oba množenja radi istovremeno. To je ${concept("dva-prolaza-u-suprotnim-smerovima", "dva prolaza u suprotnim smerovima")}, samo u istom krugu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Dva množenja i tri poređenja po koraku. U merenju je za oko trećinu kraće nego najveći i najmanji, na svakoj merenoj dužini; tačne brojke su u poređenju.</p>
        <p><b>Memorija, O(1).</b> Redovi na slici se u kodu ne čuvaju.</p>`],
      ["Zašto je brže od najvećeg i najmanjeg", `
        <p>Svaki proizvod ovde zavisi samo od svog prethodnog, preko jednog množenja i jednog izbora „nula ili ne“. Lanac je kratak, a dva lanca idu jedan pored drugog. Kod najvećeg i najmanjeg svaki korak čeka oba prethodna broja i četiri poređenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums.iter().zip(nums.iter().rev())</code> daje parove sa dva kraja: prvi i poslednji, drugi i pretposlednji... Više o tome na stranicama ${concept("zip", "zip")} i ${concept("rev", "rev")}.</li>
        <li><code>if from_left == 0 { 1 } else { from_left }</code> je izraz, pa može odmah da se pomnoži. Prevodi se bez skoka.</li>
        <li>Proizvod od ivice je proizvod jednog dela niza, pa po uslovu zadatka staje u <code>i32</code>.</li></ul>`],
    ],
  };

  LC.start({
    number: 152, title: "Maximum Product Subarray", difficulty: "Srednje", url: "https://leetcode.com/problems/maximum-product-subarray/",
    meta: {
      date: "2026-12-17",
      card: "samo vežba: proizvod uzastopnih celih brojeva sa znakom se u stvarnim podacima ne traži; za zbir postoji najveci-rast",
      summary: "Nađi neprekidan deo niza sa najvećim proizvodom, uz negativne brojeve i nule.",
      topics: ["Array"],
      techniques: ["Dynamic programming", "State machine DP", "Forward and backward passes", "Brute force", "Kadane's algorithm"],
      structures: ["Vec"],
      rust: ["i32::MIN and i32::MAX", "Slice", "rev", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "Tri negativna", values: { nums: "2, -5, -2, -4, 3" } },
        { label: "LeetCode 1", values: { nums: "2, 3, -2, 4" } },
        { label: "LeetCode 2: sama nula", values: { nums: "-2, 0, -1" } },
        { label: "Najmanji postaje najveći", values: { nums: "-2, 3, -4" } },
        { label: "Nule u sredini", values: { nums: "-2, 0, 3, -1, 2, 0, -5, -1" } },
        { label: "Samo jedan broj", values: { nums: "-3" } },
      ],
      parse(v) {
        const nums = v.nums.replaceAll("−", "-").split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj.`); if (Math.abs(+t) > 10) throw new Error("nums: brojevi moraju da budu između −10 i 10."); return +t + 0; });
        if (!nums.length || nums.length > 9) throw new Error("nums: za prikaz treba od 1 do 9 brojeva.");
        return { nums };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        return { nums: Array.from({ length: 1 + r(9) }, () => r(9) - 4) };
      },
      valid: ({ nums }, ans) => ans === solve(nums).p,
    },
    scenes: [task, brute, highLow, prefix],
    compare: {
      nLabel: "broj elemenata",
      layouts: [["random", "brojevi od −10 do 10"], ["signs", "uglavnom ±1, malo nula"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, takav da proizvod svakog dela staje u <code>i32</code>: broj koji bi to pokvario postaje nula. U prvom rasporedu je zato nula na svakih desetak mesta, a u drugom su delovi bez nule dugi stotinama brojeva. Pravljenje i oslobađanje ulaza se ne mere.",
      verdictTitle: "Izabrano: od početka i od kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (v) => num(Math.round(v * 10) / 10), ns = (v) => (v < 1e4 ? `${num(Math.round(v))} ns` : `${us(v)} µs`);
        const r = at("random", 20000), s = at("signs", 20000), r1 = at("random", 1000), s1 = at("signs", 1000);
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.filter((q) => q.high_low < q.prefix_suffix * 0.97).map((q) => `${num(q.n)} brojeva (${l === "random" ? "od −10 do 10" : "uglavnom ±1"}): ${ns(q.high_low)} prema ${ns(q.prefix_suffix)}`));
        return `<p>Jedan prolaz sa dva nezavisna proizvoda i tri broja u memoriji. Za 20.000 brojeva, koliko zadatak dozvoljava, traje ${us(r.prefix_suffix)} µs.</p>
        <ul><li><b>Zašto ne najveći i najmanji:</b> ista složenost i memorija, ali ${x(r.high_low / r.prefix_suffix)} puta duže za 20.000 brojeva (${us(r.high_low)} µs), i ${x(s.high_low / s.prefix_suffix)} puta u drugom rasporedu. Razlog je dug lanac zavisnih računa. Na razgovoru za posao je ipak to rešenje koje se očekuje, i lakše se prilagođava srodnim zadacima.</li>
        <li><b>Zašto ne gruba sila:</b> O(n²). Kad je nula često, ona staje na svakoj, pa je za 20.000 brojeva samo ${x(r.brute_force / r.prefix_suffix)} puta sporija. Kad je nula retko, za 1.000 brojeva je već ${num(Math.round(s1.brute_force / s1.prefix_suffix))} puta sporija, a za 20.000 traje ${x(s.brute_force / 1e6)} ms.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `od najvećeg i najmanjeg na: ${lost.join("; ")}.` : `u ovom merenju nigde. I za 1.000 brojeva je ${x(r1.high_low / r1.prefix_suffix)} puta brže od najvećeg i najmanjeg.`}</li></ul>`;
      },
      article: [
        ["Isti broj množenja, različito vreme", `
          <p>Oba brza rešenja imaju po dva množenja po koraku. Razlika je u tome šta čeka šta. Kod najvećeg i najmanjeg novi par zavisi od celog starog para, i to preko množenja i dva poređenja. Od početka i od kraja nosi dva proizvoda koji se ne mešaju, i svaki čeka samo jedno množenje i jedan izbor. Procesor ih zato radi uporedo.</p>`],
        ["Da li raspored menja nešto", `
          <p>Za brza rešenja skoro ništa: nijedno nema grananje koje zavisi od vrednosti. Za grubu silu menja sve. Kad nula dolazi na svakih desetak mesta, svaki početak gleda samo do sledeće nule, pa je u praksi O(n · razmak između nula). Prebaci raspored iznad grafikona i pogledaj njenu liniju.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Samo najveći proizvod, jednom:</b> od početka i od kraja.</li>
          <li><b>Na razgovoru za posao:</b> najveći i najmanji, jer pokazuje opšti obrazac „pamti više stanja“.</li>
          <li><b>Kad treba i sam deo:</b> oba rešenja lako pamte gde je deo počeo.</li>
          <li><b>Kad proizvod može da prekorači:</b> računaj u <code>i64</code>, ili sabiraj logaritme apsolutnih vrednosti i posebno broj negativnih.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Podela na delove između nula, uz brojanje negativnih.</b> Za svaki deo se izračuna ceo proizvod, a ako je negativan, podeli se proizvodom do prvog ili od poslednjeg negativnog. To je ista ideja kao treće rešenje, samo sa deljenjem i više prolaza.</li>
          <li><b>Najveći i najmanji uz zamenu.</b> Kad je broj negativan, <code>high</code> i <code>low</code> zamene mesta, pa se gleda samo jedan kandidat po stanju. Isto drugo rešenje, drugačije zapisano.</li>
          <li><b>Tabela sa svim <code>high</code> i <code>low</code>.</b> Ista ideja, uz O(n) memorije.</li>
          <li><b>Podeli pa vladaj</b> sa četiri broja po delu, kao u zadatku 53. Ovde bi svaka polovina morala da nosi i najmanje i najveće proizvode od ivica, pa je to sporije i duže, bez ikakve koristi za jedno pitanje.</li></ul>`],
      ],
    },
  });
})();
