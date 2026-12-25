// Increasing Triplet Subsequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const show = (v) => String(v).replace("-", "−");
  const MAX_N = 9;

  // ---------- račun ----------
  /** Prva trojka mesta po sredini, sa najmanjim levo i najvećim desno; null kad je nema. */
  function triplet(a) {
    for (let j = 1; j < a.length - 1; j++) {
      const i = range(0, j).reduce((p, k) => (a[k] < a[p] ? k : p), 0), k = range(j + 1, a.length).reduce((p, q) => (a[q] > a[p] ? q : p), j + 1);
      if (a[i] < a[j] && a[j] < a[k]) return [i, j, k];
    }
    return null;
  }
  const YES = "true: trojka postoji", NO = "false: trojke nema";
  const all = (xs, state) => Object.fromEntries(xs.map((i) => [i, state]));
  const values = (a, ix, less = "<") => ix.map((i) => show(a[i])).join(` ${less} `);
  /** Isto, za tekst u HTML-u. */
  const chain = (a, ix) => values(a, ix, "&lt;");

  // ---------- crtanje ----------
  const CW = 66, ROW = 31, TOP = 24;
  const levels = (a) => [...new Set(a)].sort((p, q) => q - p);
  const X = (i, n) => W / 2 + 40 + (i - n / 2) * CW;
  const floor = (a) => TOP + levels(a).length * ROW;
  /** Visina scene: najviše različitih vrednosti, pa ono što stoji ispod crteža. */
  const HEIGHT = TOP + MAX_N * ROW + 128;
  /** Brojevi kao tačke: levo-desno je mesto u nizu, a visina je veličina broja. */
  function chart(a, st = {}, rest = "idle") {
    const lv = levels(a), n = a.length;
    return a.flatMap((v, i) => [mark.cell("a" + i, X(i, n), TOP + lv.indexOf(v) * ROW, 50, 26, show(v), { size: String(v).length > 3 ? 13 : 16, state: st[i] ?? rest }),
      mark.text("ix" + i, X(i, n) + 25, floor(a) + 16, i, { anchor: "middle", cls: "label", size: 12 })]);
  }
  /** Spojnice trojke (ili para), od polja do polja. */
  const joined = (a, ix, key = "j", state = "found") => ix.slice(1).map((b, k) => {
    const lv = levels(a), n = a.length, p = ix[k], y = (i) => TOP + lv.indexOf(a[i]) * ROW + 13;
    return mark.link(key + k, X(p, n) + 52, y(p) - 6, X(b, n) - 3, y(b) + 6, { arrow: true, state });
  });
  const note = (a, t) => mark.text("note", W / 2, floor(a) + 50, t, { anchor: "middle", cls: "strong", size: 17 });
  /** Spojnica se crta samo kad ne prelazi preko drugog broja. */
  function clear(a, p, b) {
    const lv = levels(a), n = a.length, y = (i) => TOP + lv.indexOf(a[i]) * ROW + 13, [x1, y1, x2, y2] = [X(p, n) + 52, y(p) - 6, X(b, n) - 3, y(b) + 6];
    return range(p + 1, b).every((i) => range(0, 41).every((s) => { const x = x1 + ((x2 - x1) * s) / 40, z = y1 + ((y2 - y1) * s) / 40; return x < X(i, n) - 3 || x > X(i, n) + 53 || Math.abs(z - y(i)) > 17; }));
  }
  const line = (a, ix, key, state) => (ix.slice(1).every((b, k) => clear(a, ix[k], b)) ? joined(a, ix, key, state) : []);

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tri broja koja rastu, ne moraju da budu susedna", height: HEIGHT,
    lead: "Postoje li tri mesta i < j < k na kojima brojevi strogo rastu? Traži se samo odgovor da ili ne. Niz može da ima pola miliona brojeva.",
    frames({ a }) {
      const f = [], t = triplet(a), n = a.length, answer = !!t;
      f.push({ note: `${n} ${plural(n, "broj", "broja", "brojeva")}`, say: "Svaki broj stoji u svojoj koloni, a visina mu je veličina. Trojka je put od tri polja koji ide <b>nadesno i nagore</b>." });
      const greedy = range(0, n).reduce((c, i) => (c.length < 3 && (!c.length || a[i] > a[c.at(-1)]) ? [...c, i] : c), []);
      f.push({ st: all(greedy, "compare"), path: greedy, note: `redom: ${values(a, greedy)}`, say: `Prvi pokušaj: kreni od prvog broja i uzmi svaki koji je veći od poslednjeg uzetog. ${greedy.length === 3 ? "Ovde to odmah daje tri broja, ali ne mora uvek." : `Dobije se ${chain(a, greedy)}, i tu se staje. ${greedy.length === 2 ? `Broj ${show(a[greedy[1]])} je uzet, a posle njega nema većeg.` : "Posle prvog nema nijednog većeg."}`}` });
      const small = a.indexOf(Math.min(...a)), rest = range(small + 1, n);
      const good = rest.some((j) => a[j] > a[small] && range(j + 1, n).some((k) => a[k] > a[j]));
      f.push({ st: { [small]: "compare", ...all(rest, "active") }, note: `posle najmanjeg: ${rest.length ? rest.map((i) => show(a[i])).join(", ") : "ništa"}`, say: `Drugi pokušaj: kreni od najmanjeg broja, ${show(a[small])}. ${good ? "Ovde bi to uspelo, ali ne mora uvek: iza najmanjeg može da ne ostane dovoljno brojeva." : `Iza njega ${rest.length ? `${plural(rest.length, "je", "su", "je")} još ${rest.length} ${plural(rest.length, "broj", "broja", "brojeva")}, i ${rest.length === 1 ? "sa njim" : "od njih"} se trojka ne može sklopiti` : "nema više ničega"}. To još ne znači da trojke nema.`}` });
      if (t) {
        f.push({ st: { [t[1]]: "active", ...all(range(0, n).filter((i) => (i < t[1] && a[i] < a[t[1]]) || (i > t[1] && a[i] > a[t[1]])), "compare") }, note: `oko broja ${show(a[t[1]])}: manji levo, veći desno`, say: `Gledaj iz sredine. Broj ${show(a[t[1]])} ima manji levo od sebe i veći desno od sebe. Čim takav broj postoji, postoji i trojka, i obrnuto.` });
        f.push({ st: all(t, "found"), path: t, answer, note: `${YES}, ${values(a, t)}`, say: `Mesta ${t.join(", ")}: ${chain(a, t)}. Brojevi između njih ne smetaju. Odgovor je ${code("true")}, a sama trojka se ne vraća.` });
      } else f.push({ st: all(range(0, n), "seen"), answer, note: NO, say: `${n < 3 ? "Brojeva je manje od tri" : "Nijedan broj nema i manji levo i veći desno od sebe"}, pa trojke nema. Odgovor je ${code("false")}.${new Set(a).size < n ? " Jednaki brojevi se ne računaju kao rast." : ""}` });
      return f;
    },
    draw: (f, { a }) => [...chart(a, f.st), ...(f.path ? line(a, f.path) : []), note(a, f.note)],
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>[1, 2, 3, 4, 5]     -> true    svaka trojka valja
[5, 4, 3, 2, 1]     -> false   samo opada
[2, 1, 5, 0, 4, 6]  -> true    na primer 0 &lt; 4 &lt; 6</pre>
        <p>To je ${concept("podniz", "podniz")}: brojevi se smeju preskakati, a redosled mora da ostane.</p>`],
      ["Poseban slučaj većeg zadatka", `
        <p>Pitanje je isto što i „da li je ${concept("najduzi-rastuci-podniz", "najduži rastući podniz")} dug bar tri“. Taj zadatak, <a href="../leetcode_0300_longest_increasing_subsequence/index.html">broj 300</a>, rešava se u O(n log n). Ovde je tri unapred poznato, i to je dovoljno da se dobije O(n) i stalna memorija.</p>`],
      ["Zamke", `
        <ul><li><b>Uzimanje redom ne radi.</b> Prvi veći broj može da bude previsok, pa posle njega nema trećeg.</li>
        <li><b>Najmanji broj ne mora da bude u trojci.</b> Može da stoji pri kraju niza, kad je za trojku već kasno.</li>
        <li><b>Rast je strog.</b> U ${code("[1, 2, 2]")} trojke nema.</li>
        <li><b>Krajnje vrednosti.</b> Brojevi idu preko celog ${code("i32")}, pa i ${code("i32::MAX")} može da bude u nizu. Ko ga koristi kao oznaku „još ništa“, mora da proveri da to ne kvari odgovor.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 500.000 brojeva, dakle može da ih bude i manje od tri.</li>
        <li>Vrednosti su bilo koje iz ${code("i32")}, i smeju da se ponavljaju.</li>
        <li>Dodatno pitanje traži O(n) vremena i O(1) memorije.</li></ul>`],
    ],
  };

  // ---------- 1. svaka sredina ----------
  const LEFT = "nums[..j].iter().any(|&x| x < middle)", RIGHT = "nums[j + 1..].iter().any(|&x| x > middle)";
  const middleScan = {
    id: "svaka_sredina", tab: "1. Svaka sredina", name: "Svaka sredina", file: "every_middle", technique: ["Brute force"], title: "Ko bi mogao da bude srednji?", height: HEIGHT,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj se pita: ima li levo neki manji, i desno neki veći? Ako ima oba, on je sredina trojke.",
    pro: "Umesto tri petlje dve, i nema šta da se pogreši", con: "Kad trojke nema, za svaki broj se pregleda skoro ceo niz",
    why: [["Prednost", "Stane čim nađe trojku, a na slučajnom nizu je to skoro odmah."], ["Mana", "Opadajući niz od pola miliona brojeva traži preko sto milijardi čitanja."]],
    frames({ a }) {
      const f = [], n = a.length; let reads = 0;
      for (let j = 0; j < n; j++) {
        const i = range(0, j).find((k) => a[k] < a[j]), first = j === 0;
        reads += i == null ? j : i + 1;
        f.push({ st: { ...all(range(0, i == null ? j : i + 1), "compare"), ...(i != null ? { [i]: "found" } : {}), [j]: "active" }, note: `pročitano: ${reads}`, hl: [LEFT],
          say: first ? `Sredina na mestu 0 ne može: levo nema ničega. Desno se zato i ne gleda.` : i == null ? `Sredina ${show(a[j])}, mesto ${j}: levo nema manjeg broja. Prelazi se na sledeću.` : `Sredina ${show(a[j])}, mesto ${j}: levo je manji broj ${show(a[i])}. Ostaje da se desno nađe veći.` });
        if (i == null) continue;
        const k = range(j + 1, n).find((q) => a[q] > a[j]);
        reads += k == null ? n - j - 1 : k - j;
        if (k != null) { f.push({ st: { [i]: "found", [j]: "found", [k]: "found" }, path: [i, j, k], note: `${YES}, ${values(a, [i, j, k])}`, answer: true, hl: [RIGHT], say: `Desno je veći, ${show(a[k])} na mestu ${k}. Trojka je ${chain(a, [i, j, k])}, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")}.` }); return f; }
        f.push({ st: { ...all(range(j + 1, n), "compare"), [i]: "found", [j]: "active" }, note: `pročitano: ${reads}, veći nije nađen`, hl: [RIGHT], say: `${j === n - 1 ? "Desno nema više ničega" : "Desno nijedan broj nije veći"}, pa ${show(a[j])} nije sredina.` });
      }
      f.push({ st: all(range(0, n), "seen"), note: NO, answer: false, hl: ["nums.iter().enumerate().any(|(j, &middle)| {"], say: `Nijedan broj ne može da bude sredina. Odgovor je ${code("false")}, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")}.` });
      return f;
    },
    draw: (f, { a }) => [...chart(a, f.st), ...(f.path ? line(a, f.path) : []), note(a, f.note)],
    article: [
      ["Ideja", `
        <p>Doslovan zapis zadatka ima tri petlje, po jednu za svako mesto. Ali kad se sredina izabere, leva i desna strana nemaju više nikakve veze jedna sa drugom. Zato se traže posebno, i ostaju dve petlje umesto tri.</p>`],
      ["Zašto je tačno", `
        <p>Trojka postoji tačno kad postoji njena sredina, broj koji ima manji levo i veći desno. Petlja kao sredinu isproba svaki broj, pa je ne može preskočiti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Na strogo opadajućem nizu se za svaki broj pregleda sve levo, i ništa se ne nađe: za 10.000 brojeva pedeset miliona čitanja. Na slučajnom nizu trojka se nađe posle nekoliko brojeva, i dužina skoro nije važna. <b>Memorija, O(1).</b></p>`],
      ["Šta se radi uzalud", `
        <p>Pitanje „ima li levo manji“ je isto što i „da li je <b>najmanji</b> levo manji“. Najmanji levo se menja samo kad stigne nov, manji broj, a ovde se svaki put traži ispočetka. Isto važi za najveći desno. Sledeće rešenje koristi baš to.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "any")} staje na prvom pogotku. Spoljni ${code("any")} stoji nad svim sredinama, a dva unutrašnja nad levim i desnim ${concept("isecak", "isečkom")}.</li>
        <li>${code("&&")} drugi deo računa samo ako je prvi tačan, pa se desna strana često i ne pogleda.</li>
        <li>${code("nums[j + 1..]")} je za poslednje mesto prazan isečak, a ne greška.</li></ul>`],
    ],
  };

  // ---------- 2. najveći desno ----------
  const after = (a) => a.map((_, i) => (i === a.length - 1 ? null : Math.max(...a.slice(i + 1))));
  const suffix = {
    id: "najveci_desno", tab: "2. Najveći desno", name: "Najveći desno", file: "largest_after", technique: ["Forward and backward passes"], title: "Najveći broj desno, unapred za svako mesto", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Prolaz zdesna zapiše za svako mesto najveći broj iza njega. Prolaz sleva nosi najmanji do sada. Za svaku sredinu su tada dovoljna dva poređenja.",
    pro: "Pitanje za svaku sredinu ostaje isto, a odgovor je gotov odmah", con: "Dodatan niz, i prvi prolaz uvek čita ceo ulaz, i kad je trojka na početku",
    why: [["Prednost", "Isti oblik radi i kad se za svako mesto traži nešto složenije, na primer najveći zbir trojke."], ["Mana", "Ne može da stane rano, niti da radi nad brojevima koji tek stižu."]],
    frames({ a }) {
      const f = [], n = a.length, L = after(a);
      f.push({ from: n - 1, st: { [n - 1]: "active" }, note: "prolaz zdesna", hl: ["let mut largest_after = vec![i32::MIN; nums.len()];"], say: `Desno od poslednjeg broja nema ničega. Tu ostaje najmanja vrednost tipa, prikazana crticom: od nje ništa nije manje, pa poslednji ne može da bude sredina.` });
      for (let i = n - 1; i > 0; i--) f.push({ from: i - 1, st: { [i]: "compare", [i - 1]: "active" }, note: "prolaz zdesna", hl: ["largest_after[i - 1] = largest_after[i].max(nums[i]);"], say: i === n - 1 ? `Desno od mesta ${i - 1} je samo ${show(a[i])}.` : a[i] > L[i] ? `Za mesto ${i - 1} se dodaje broj ${show(a[i])}. Veći je od dosadašnjeg ${show(L[i])}, pa je novi najveći.` : `Za mesto ${i - 1}: ${show(a[i])} nije veći od ${show(L[i])}, pa ostaje ${show(L[i])}.` });
      let low = null;
      for (let j = 0; j < n; j++) {
        const left = low != null && a[low] < a[j], right = L[j] != null && a[j] < L[j];
        if (left && right) {
          const k = a.lastIndexOf(L[j]);
          f.push({ from: 0, low, st: { [low]: "found", [j]: "found", [k]: "found" }, path: [low, j, k], note: `${YES}, ${values(a, [low, j, k])}`, answer: true, hl: ["if smallest < middle && middle < largest {", "return true;"], say: `Sredina ${show(a[j])}: najmanji levo je ${show(a[low])}, najveći desno ${show(L[j])}. ${chain(a, [low, j, k])}, pa je odgovor ${code("true")}.` });
          return f;
        }
        const was = low, next = low == null || a[j] < a[low] ? j : low;
        f.push({ from: 0, low: was, st: { [j]: "active", ...(was != null ? { [was]: "compare" } : {}) }, note: `smallest = ${was == null ? "još ništa" : show(a[was])}`, hl: ["if smallest < middle && middle < largest {", "smallest = smallest.min(middle);"], say: `Sredina ${show(a[j])}: ${was == null ? "levo još nema ničega" : left ? `levo je manji ${show(a[was])}, ali desno nema većeg` : `ni najmanji levo, ${show(a[was])}, nije manji od nje`}. Ne može.${next === j ? ` Zatim ${show(a[j])} postaje najmanji do sada.` : ""}` });
        low = next;
      }
      f.push({ from: 0, st: all(range(0, n), "seen"), note: NO, answer: false, hl: ["pub fn increasing_triplet"], say: `Nijedna sredina nije uspela. Odgovor je ${code("false")}, posle dva prolaza.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, y = floor(a) + 76, L = after(a);
      return [...chart(a, f.st), ...(f.path ? line(a, f.path) : []), note(a, f.note), mark.text("ll", X(0, n) - 14, y + 18, "najveći desno", { anchor: "end", cls: "label", size: 13 }),
        ...L.map((v, i) => mark.cell("l" + i, X(i, n), y, 50, 26, i < f.from ? "" : v == null ? "–" : show(v), { size: String(v).length > 3 ? 13 : 15, state: i < f.from ? "ghost" : f.st[i] === "active" && f.note === "prolaz zdesna" ? "active" : "seen" }))];
    },
    article: [
      ["Ideja", `
        <p>Za svaku sredinu trebaju dva broja: najmanji levo i najveći desno. Idući sleva, najmanji levo se dobija usput. Najveći desno se tako ne može dobiti, jer zavisi od onoga što još nije pročitano. Zato se računa unapred, ${concept("dva-prolaza-u-suprotnim-smerovima", "prolazom u suprotnom smeru")}.</p>`],
      ["Zašto je tačno", `
        <p>Ako levo postoji bilo koji broj manji od sredine, onda je i najmanji levo manji od nje. Obrnuto je očigledno. Isto važi za najveći desno. Dakle, dva poređenja odgovaraju na isto pitanje na koje je gruba sila odgovarala pretragom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. <b>Memorija, O(n)</b>: još jedan niz, za 500.000 brojeva 2 MB.</p>
        <p>Prvi prolaz ide do kraja i kad su prva tri broja već trojka. Na slučajnom nizu zato gubi i od grube sile.</p>`],
      ["Zamke", `
        <ul><li><b>Strogo desno.</b> ${code("largest_after[i]")} ne sme da uključi sam broj na mestu i. Zato se u mesto ${code("i - 1")} upisuje broj sa mesta ${code("i")}.</li>
        <li><b>Redosled u drugom prolazu.</b> Prvo provera, pa tek onda ${code("smallest")} dobija novi broj.</li>
        <li><b>Granične vrednosti</b> ovde ne smetaju. Da bi ${code("smallest < middle")} važilo dok levo nema ničega, sredina bi morala da bude veća od ${code("i32::MAX")}.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(1..nums.len()).rev()")} je prazan opseg za niz od jednog broja.</li>
        <li>${concept("zip", "zip")} daje sredinu i najveći desno zajedno, bez indeksa u drugom prolazu.</li></ul>`],
    ],
  };

  // ---------- 3. dve granice ----------
  const bounds = {
    id: "dve_granice", tab: "3. Dve granice", name: "Dve granice", file: "two_bounds", best: true, technique: ["Greedy", "Longest increasing subsequence"], title: "Pamti samo najniži kraj para", height: HEIGHT,
    time: "O(n)", space: "O(1)",
    lead: "Pamte se dva broja: najmanji do sada (first) i najmanji kraj nekog rastućeg para (second). Prvi broj veći od second završava trojku.",
    pro: "Jedan prolaz, dva broja, staje čim trojka postoji; radi i nad brojevima koji tek stižu", con: "Na kraju first i second ne moraju da budu deo iste trojke, pa se iz njih ona ne može pročitati",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najbrže kad mora da se pročita ceo niz."], ["Ključ", "Second obećava da negde levo od njega stoji manji broj, ma šta posle bilo sa first."]],
    frames({ a }) {
      const f = [], n = a.length; let first = null, second = null, pair = null, told = false;
      const S = (i) => (i == null ? "–" : show(a[i]));
      f.push({ i: 0, note: "first = –, second = –", hl: ["let mut first = i32::MAX;", "let mut second = i32::MAX;"], say: `Na početku nema ni jednog ni drugog. U kodu je to najveća vrednost tipa, pa ništa nije veće od nje; na slici je crtica.` });
      for (let i = 0; i < n; i++) {
        const x = a[i], was = { first, second }, base = { i };
        if (second != null && x > a[second]) {
          const t = [pair, second, i];
          f.push({ ...base, first, second, st: { [first]: "compare", ...all(t, "found") }, path: t, note: `${YES}, ${values(a, t)}`, answer: true, hl: ["if x > second {", "return true;"], say: `${show(x)} &gt; second = ${S(second)}. Par koji se završava sa ${S(second)} je dobio treći broj: ${chain(a, t)}. Odgovor je ${code("true")}.${first !== pair ? ` Obrati pažnju: ${code("first")} je ${S(first)}, i <b>nije u toj trojci</b>, jer stoji iza ${S(second)}. Ali manji broj levo od second je postojao kad je second upisan, i to je dovoljno.` : ""}${i < n - 1 ? " Ostatak niza se ne čita." : ""}` });
          return f;
        }
        if (first != null && x > a[first]) {
          pair = first; second = i;
          f.push({ ...base, first, second, st: { [first]: "compare", [i]: "active" }, path: [first, i], note: `first = ${S(first)}, second = ${S(second)}`, hl: ["if x > first {", "second = x;"], say: was.second == null ? `${show(x)} je veći od first = ${S(first)}. To je prvi rastući par, ${S(first)} &lt; ${show(x)}, i njegov kraj postaje ${code("second")}. Za trojku sada treba broj veći od ${show(x)}.` : a[i] === a[was.second] ? `${show(x)} je veći od first, a jednak dosadašnjem second. Vrednost se ne menja: jednak broj ne završava trojku.` : `${show(x)} je veći od first = ${S(first)}, a manji od second = ${S(was.second)}. Novi par, ${S(first)} &lt; ${show(x)}, završava se <b>niže</b>. Sve što bi produžilo stari par produžiće i ovaj, pa se stari zaboravlja.` });
        } else {
          first = i;
          const lower = second != null && !told; if (second != null) told = true;
          f.push({ ...base, first, second, st: { [i]: "active", ...(second != null ? { [second]: "compare" } : {}) }, note: `first = ${S(first)}, second = ${S(second)}`, hl: ["first = x;"], say: was.first == null ? `${show(x)} je prvi broj, pa je i najmanji do sada.` : a[i] === a[was.first] ? `${show(x)} je jednak dosadašnjem first, pa se vrednost ne menja.` : `${show(x)} je manji od first = ${S(was.first)}, pa je novi najmanji.${lower ? ` ${code("second")} ostaje ${S(second)}, iako stoji <b>levo</b> od novog first. On i dalje znači isto: negde levo od njega je manji broj (${S(pair)}), pa čim stigne nešto veće od ${S(second)}, trojka postoji.` : second != null ? ` ${code("second")} opet ostaje ${S(second)}: broj ${S(pair)} levo od njega nije nestao.` : ""}` });
        }
      }
      f.push({ i: n, first, second, st: all(range(0, n), "seen"), note: NO, answer: false, hl: ["pub fn increasing_triplet"], say: `Niz je pročitan, a nijedan broj nije prešao ${code("second")}. ${second == null ? "Nije nastao ni par." : `Najniži kraj para je bio ${S(second)}, i posle svakog takvog kraja nije stiglo ništa veće.`} Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, lv = levels(a), y = (i) => TOP + lv.indexOf(a[i]) * ROW + 13, to = f.i >= n ? X(n - 1, n) + 58 : X(f.i, n) - 6, m = [...chart(a, Object.fromEntries(range(0, n).map((i) => [i, f.st?.[i] ?? (i < f.i ? "seen" : "idle")])))];
      // Granica je vodoravna crta od broja koji ju je postavio do mesta do kog se stiglo.
      const bound = (key, i, state) => { if (i != null && i !== f.i && to > X(i, n) + 56) m.push(mark.link(key, X(i, n) + 53, y(i), to, y(i), { state })); };
      if (!f.path || f.path.length === 2) { bound("first", f.first, "compare"); bound("second", f.second, "active"); }
      if (f.path?.length === 3) m.push(...line(a, f.path));
      const base = floor(a) + 72, box = (key, x, name, i, state, t) => [mark.text(key + "n", x - 10, base + 24, name, { anchor: "end", cls: "label", size: 14 }), mark.cell(key, x, base, 74, 34, i == null ? "–" : show(a[i]), { size: 17, state: i == null ? "ghost" : state }), mark.text(key + "t", x + 84, base + 23, t, { cls: "label", size: 13 })];
      return [...m, note(a, f.note), ...box("bf", 130, "first", f.first, "compare", "najmanji do sada"), ...box("bs", 480, "second", f.second, "active", "najniži kraj para")];
    },
    article: [
      ["Ideja", `
        <p>Od svih rastućih parova bitan je samo onaj koji se najniže završava. Šta god bi neki drugi par produžilo u trojku, produžilo bi i njega. Zato je dovoljno pamtiti jedan broj za parove, i jedan za najmanji član.</p>`],
      ["Najveća nedoumica: first posle second", `
        <p>U nizu ${code("[6, 9, 3, 7, 1, 8]")} je pred kraj first = 1, second = 7, a jedinica stoji <b>iza</b> sedmice. Par (1, 7) u nizu ne postoji. Zašto je onda odgovor tačan?</p>
        <p>Zato što ${code("second")} ne govori ništa o sadašnjem ${code("first")}. On znači: „ovaj broj je kraj nekog rastućeg para“. To je bilo tačno u trenutku upisa, jer je levo tada stajao broj 3, i kasniji brojevi to ne mogu da promene. Novi ${code("first")} je tu samo zbog budućnosti: sa njim može da nastane par koji se završava još niže.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog pročitanog broja važe dve tvrdnje: ${code("first")} je najmanji pročitani broj, a ${code("second")} najmanji među krajevima svih rastućih parova.</p>
        <ul><li>Ako je x veći od ${code("second")}, taj par i x su trojka.</li>
        <li>Ako trojka postoji, u trenutku kad se čita njen treći broj ${code("second")} nije veći od njene sredine, pa je treći broj sigurno veći od njega. Trojka ne može da prođe neprimećena.</li></ul>`],
      ["Veza sa repovima", `
        <p>Ovo je ${concept("najduzi-rastuci-podniz", "postupak sa repovima")} iz <a href="../leetcode_0300_longest_increasing_subsequence/index.html#repovi">zadatka 300</a>, odsečen na dva repa. ${code("first")} je najmanji kraj podniza dužine 1, ${code("second")} dužine 2. Za dužinu k bi bilo k − 1 takvih brojeva, a za veliko k se mesto traži binarnom pretragom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: najviše dva poređenja po broju, i prekid čim se trojka nađe. <b>Memorija, O(1)</b>: dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Početna vrednost je ${concept("min-max", "i32::MAX")}. I ako se ona pojavi u nizu, ne kvari ništa: nijedan broj nije veći od nje, pa kao kraj para ionako nikad ne bi dobila treći broj.</li>
        <li>Poređenja su stroga, pa jednak broj ide u granu ispod: x jednak ${code("first")} upiše istu vrednost.</li>
        <li>Izbor između ${code("first")} i ${code("second")} prevodilac ovde može da napiše bez skoka. U merenju se to vidi: niz na kom se ne može pogoditi koja će grana biti sledeća traje isto koliko i uređen.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 334, title: "Increasing Triplet Subsequence", difficulty: "Srednje", url: "https://leetcode.com/problems/increasing-triplet-subsequence/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: pitanje da li negde postoje tri rastuća broja se u programima skoro ne javlja; kad treba dužina ili sam podniz, to je najduži rastući podniz sa kartice najmanje-premestanja",
      summary: "Postoje li u nizu tri broja koja strogo rastu, ne obavezno susedna, u jednom prolazu i sa dva broja memorije.",
      topics: ["Array", "Subsequence and subarray"],
      techniques: ["Brute force", "Forward and backward passes", "Greedy", "Longest increasing subsequence"],
      structures: ["Vec"],
      rust: ["any and all", "enumerate", "i32::MIN and i32::MAX", "rev", "Slice", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Najmanji stiže prekasno", values: { a: "6, 9, 3, 7, 1, 8, 2" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3, 4, 5" } },
        { label: "LeetCode 2: samo opada", values: { a: "5, 4, 3, 2, 1" } },
        { label: "LeetCode 3", values: { a: "2, 1, 5, 0, 4, 6" } },
        { label: "Parovi, ali nikad trojka", values: { a: "7, 9, 5, 8, 3, 6, 1, 4" } },
        { label: "Jednaki se ne računaju", values: { a: "2, 4, 2, 4, 4" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 999)) throw new Error("niz: za prikaz su celi brojevi od −999 do 999.");
        return { a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = 1 + Math.floor(rnd() * 12), slope = Math.floor(rnd() * 3);
        return { a: Array.from({ length: n }, (_, i) => Math.floor(rnd() * 2 * top) - top - i * slope || 0) };
      },
      /** Nezavisno od scena: sve trojke mesta. */
      valid: ({ a }, ans) => ans === a.some((x, i) => a.some((y, j) => j > i && y > x && a.some((z, k) => k > j && z > y))),
    },
    scenes: [task, middleScan, suffix, bounds],
    compare: {
      nLabel: "dužina niza",
      layouts: [["falling", "samo opada"], ["mixed", "dva opadajuća, isprepletana"], ["random", "slučajni brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. U prva dva rasporeda trojke nema, pa se čita sve. Kod slučajnih brojeva trojka je na samom početku; tu je mereno do 10.000. „Svaka sredina“ preko 10.000 brojeva nije merena. U vreme ulazi i oslobađanje ulaza.",
      verdictTitle: "Izabrano: dve granice",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 500000, p = at("falling", N), m = at("mixed", N), b = at("falling", 10000), r = at("random", 10000), names = { every_middle: "svaka sredina", largest_after: "najveći desno" }, kinds = { falling: "samo opada", mixed: "isprepletana", random: "slučajni" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] != null && q[k] < q.two_bounds * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.two_bounds)}`)));
        return `<p>O(n) vremena i O(1) memorije, što je i tražilo dodatno pitanje. Najduži dozvoljen niz bez trojke, ${num(N)} brojeva, pročita za ${t(p.two_bounds)}.</p>
        <ul><li><b>Zašto ne najveći desno:</b> ista složenost po vremenu, a ${x(p.largest_after, p.two_bounds)} puta sporije na opadajućem nizu i ${x(m.largest_after, m.two_bounds)} puta na isprepletanom. Uz to pravi niz od 2 MB. Kad je trojka na početku, razlika je još veća: za 10.000 slučajnih brojeva ${t(r.largest_after)} prema ${t(r.two_bounds)}, jer prolaz zdesna ne može da stane rano.</li>
        <li><b>Zašto ne svaka sredina:</b> na opadajućem nizu od 10.000 brojeva traje ${t(b.every_middle)}, a izabrano ${t(b.two_bounds)}. Na slučajnom je skoro jednako brza, ${t(r.every_middle)} prema ${t(r.two_bounds)}, ali na to se ne može računati.</li>
        <li><b>Opšti oblik</b> sa nizom repova, ograničen na tri, traje ${t(p.tails)} na opadajućem i ${t(m.tails)} na isprepletanom nizu od ${num(N)}. Dve obične promenljive su ${x(p.tails, p.two_bounds)}, odnosno ${x(m.tails, m.two_bounds)} puta brže.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Od čega svako rešenje polazi", `
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>svaka sredina</td><td>ima li ovaj broj manji levo i veći desno?</td><td>ništa</td></tr>
          <tr><td>najveći desno</td><td>isto, ali su odgovori spremni</td><td>niz i jedan broj</td></tr>
          <tr><td>dve granice</td><td>da li ovaj broj završava trojku?</td><td>dva broja</td></tr></tbody></table>
          <p>Prva dva gledaju iz sredine, pa im treba i budućnost. Treće gleda sa kraja: sve što mu treba je već prošlo.</p>`],
        ["Kad treba i sama trojka", `
          <p>Dve granice daju samo odgovor. Za trojku treba još jedan broj: uz ${code("second")} se pamti i ${code("first")} iz trenutka kad je second upisan. Animacija baš tako crta trojku. Najveći desno trojku daje bez dodatka.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Tri petlje.</b> O(n³). Svaka sredina pita isto, sa jednom petljom manje.</li>
          <li><b>Dva niza</b>, najmanji levo i najveći desno. Najmanji levo se dobija usput, pa drugi niz ne donosi ništa. U merenju je i sporiji.</li>
          <li><b>Repovi sa binarnom pretragom.</b> Za k = 3 su najviše dva repa, i nema šta da se pretražuje.</li>
          <li><b>${concept("fenvikovo-stablo", "Fenwickovo stablo")}.</b> Broji koliko trojki ima, u O(n log n). Ovde se pita samo da li ima bar jedna.</li></ul>`],
      ],
    },
  });
})();
