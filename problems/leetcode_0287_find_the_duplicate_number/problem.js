// Find the Duplicate Number: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const onceOf = () => { const told = new Set(); return (k, long, short) => { const t = told.has(k) ? short : long; told.add(k); return t; }; };
  const MAX = 8; // najveće n; niz tada ima 9 brojeva

  // ---------- račun ----------
  const times = (nums, v) => nums.filter((x) => x === v).length;
  const repeated = (nums) => nums.find((v) => times(nums, v) > 1);
  /** Lanac od mesta 0: mesta redom kojim se prvi put posete, i redni broj ulaza u krug. */
  const chainOf = (nums) => { const path = []; let at = 0; while (!path.includes(at)) { path.push(at); at = nums[at]; } return { path, entry: path.indexOf(at) }; };

  // ---------- crtanje ----------
  const S = 50, STEP = 66;
  const left = (i, wide) => (W - (wide * STEP - (STEP - S))) / 2 + i * STEP;
  const mid = (i, wide) => left(i, wide) + S / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const center = (key, y, t) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18 });
  /** Red polja; null je prazno polje. */
  const row = (vals, wide, y, look, { key = "a", sub = null, h = S, from = 0 } = {}) => vals.map((v, i) => mark.cell(key + i, left(i + from, wide), y, S, h, v == null ? "" : String(v), { size: 20, state: look(i, v) ?? "idle", ...(sub ? { sub: String(sub(i)) } : {}) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Jedan broj više nego vrednosti", height: 320,
    lead: "Niz ima n + 1 brojeva, a svaki je od 1 do n. Tačno jedan se ponavlja, možda i više puta. Nađi ga, bez menjanja niza i sa stalnom dodatnom memorijom.",
    frames({ nums }) {
      const n = nums.length - 1, d = repeated(nums), f = [], once = onceOf();
      f.push({ put: 0, cap: `brojeva: ${n + 1}`, say: `Niz ima ${numbers(n + 1)}, pa je n = ${n}. Najmanja dozvoljena vrednost je 1, a najveća ${n}.` });
      f.push({ put: 0, boxes: true, cap: `brojeva: ${n + 1}, vrednosti: ${n}`, say: `Dole je po jedno polje za svaku vrednost, i na početku su sva prazna. Polja ima ${n}, a brojeva ${n + 1}, pa neko mora da dobije bar dva. To je ${concept("golubiji-princip", "golubiji princip")}, i zato odgovor uvek postoji.` });
      nums.forEach((x, i) => {
        const c = times(nums.slice(0, i + 1), x);
        f.push({ put: i + 1, at: i, boxes: true, cap: `polje ${x}: ${c}`, say: c === 1 ? once("one", `Broj ${x} ide u polje ${x}.`, `Broj ${x} ide u svoje polje.`) : c === 2 ? `U polju ${x} već ima jedan. To je ponovljen broj. Okom se lako vidi, ali polja su dodatna memorija, a nju zadatak ne dozvoljava.` : `Opet ${x}, sada ${c}. puta. Zadatak kaže „ponavlja se“, a ne „javlja se dvaput“.` });
      });
      const missing = range(n).map((i) => i + 1).filter((v) => !nums.includes(v));
      f.push({ put: n + 1, boxes: true, done: true, answer: d, cap: `odgovor: ${d}`, say: `Odgovor je ${d}, i javlja se ${times(nums, d)} puta. ${missing.length ? `${missing.length === 1 ? "Vrednost" : "Vrednosti"} ${missing.join(", ")} ${missing.length === 1 ? "ne postoji" : "ne postoje"} u nizu. Zato zbir niza ovde ne pomaže: zavisi i od onih kojih nema.` : "Ovde su tu i sve ostale vrednosti, ali zadatak to ne obećava."}` });
      return f;
    },
    draw(f, { nums }) {
      const w = nums.length, seen = nums.slice(0, f.put), d = repeated(nums);
      return [label("la", left(0, w), 32, "nums"), ...row(nums, w, 44, (i, v) => (f.done ? (v === d ? "found" : "dim") : i === f.at ? "active" : i < f.put ? "seen" : "idle")),
        ...(f.boxes ? [label("lb", left(0, w), 144, "koliko puta je viđena vrednost ispod polja"), ...row(range(w - 1).map((i) => times(seen, i + 1) || null), w, 156, (i, c) => (f.done && i + 1 === d ? "found" : c > 1 ? "compare" : c ? "seen" : "ghost"), { key: "b", sub: (i) => i + 1 })] : []),
        center("cap", 280, f.cap)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Stolica je n, a ljudi n + 1. Svako kaže broj stolice na koju je seo. Na jednoj sede bar dvoje; koja je to?</p>
        <pre>nums = [1,3,4,2,2]  ->  2
nums = [3,1,3,4,2]  ->  3
nums = [3,3,3,3,3]  ->  3</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>n je od 1 do 100.000</b>, a brojeva je n + 1.</li>
        <li><b>Svaki broj je od 1 do n.</b> Nule nema, i to će kod poslednjeg rešenja biti presudno.</li>
        <li><b>Ponavlja se tačno jedan broj</b>, dvaput ili više puta. Treći primer to pokazuje: isti broj zauzima ceo niz.</li></ul>`],
      ["Šta zadatak zabranjuje", `
        <ul><li><b>Menjanje niza.</b> Time otpadaju sortiranje i obeležavanje brojeva u samom nizu.</li>
        <li><b>Memorija koja raste sa n.</b> Time otpadaju skup i tabela.</li></ul>
        <p>Bez te dve zabrane zadatak bi bio lak. Dodatna pitanja su: kako dokazati da ponovljen broj postoji, i može li u linearnom vremenu.</p>`],
      ["Zašto zbir nije dovoljan", `
        <p>U ${problem("0268_missing_number", "zadatku 268")} je pomogao zbir: zna se koliko bi trebalo da bude, pa razlika kaže šta fali. Ovde bi to radilo samo kad bi svaka druga vrednost bila tu tačno jednom. Čim se broj javlja triput, neke vrednosti nedostaju, i razlika zbira meša ponovljen broj sa njima. Za ${code("[3,3,3,3,3]")} zbir je 15, zbir od 1 do 4 je 10, a razlika 5 nije ni dozvoljena vrednost.</p>`],
      ["Pet puteva do odgovora", `
        <ol><li>uporedi svaki broj sa svima iza njega;</li>
        <li>štikliraj viđene u tabeli (brzo, ali krši zabranu memorije);</li>
        <li>polovi opseg vrednosti i broj koliko ih je u polovini;</li>
        <li>sastavi odgovor bit po bit;</li>
        <li>čitaj niz kao lanac i nađi gde počinje krug.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Ima li ga još negde desno?", height: 230,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj, redom, pretraži se ostatak niza. Prvi koji se nađe ponovo je odgovor.",
    pro: "Poštuje obe zabrane, i kad se broj ponavlja mnogo puta nađe ga posle nekoliko pokušaja", con: "Kad se ponavlja samo dvaput, za 100.000 brojeva to su milijarde poređenja",
    why: [["Prednost", "Nijedna osobina ulaza nije potrebna, ni opseg od 1 do n."], ["Mana", "Ništa što je pročitano ne pomaže sledećem broju."]],
    frames({ nums }) {
      const f = [], once = onceOf(), d = repeated(nums);
      let total = 0;
      f.push({ total, cap: "poređenja: 0", hl: ["for (i, x) in nums.iter().enumerate() {"], say: "Svaki par mesta treba uporediti najviše jednom, pa se za broj na mestu i gledaju samo mesta desno od njega." });
      for (let i = 0; ; i++) {
        const j = nums.indexOf(nums[i], i + 1), hit = j > 0, to = hit ? j : nums.length - 1;
        total += to - i;
        f.push({ i, to, hit, total, cap: `poređenja: ${total}`, ...(hit ? { done: true, answer: d } : {}), hl: hit ? ["return *x;"] : ["if nums[i + 1..].contains(x) {"], say: hit ? `Broj ${nums[i]} je i na mestu ${j}. Čim se nađe, pretraga staje. Odgovor je ${d}, posle ${total} ${plural(total, "poređenja", "poređenja", "poređenja")}.` : once("no", `Broj ${nums[i]} se poredi sa svih ${to - i} desno od njega. Nijedan nije isti, pa on nije odgovor.`, `Broja ${nums[i]} desno nema.`) });
        if (hit) return f;
      }
    },
    draw(f, { nums }) {
      const w = nums.length;
      return [label("la", left(0, w), 40, "nums"), ...row(nums, w, 56, (k) => (f.i == null ? "idle" : f.done && (k === f.i || k === f.to) ? "found" : k === f.i ? "active" : k > f.i && k <= f.to ? "compare" : k < f.i ? "dim" : "idle"), { sub: (k) => k }), center("cap", 186, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>Prevod pitanja u kod: da li se ovaj broj javlja još negde? ${concept("gruba-sila", "Gruba sila")} je ovde i ispravno rešenje po pravilima zadatka, samo je presporo.</p>`],
      ["Zašto je tačno", `
        <p>Neka su dva ista broja na mestima p i q, p &lt; q. Kad petlja stigne do p, pretraga desnog dela obuhvata q. Pre toga nije mogla da stane na pogrešnom broju, jer se ponavlja samo jedan.</p>`],
      ["Kad nije loše", `
        <p>Vreme zavisi od toga koliko se puta broj ponavlja. Ako zauzima pola niza, prosečno se na njega naiđe već u drugom pokušaju, a i drugi primerak je blizu. Tada je ovo brže i od polovljenja vrednosti, koje uvek pročita ceo niz mnogo puta. Zadatak, međutim, takav ulaz ne obećava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: najviše n · (n + 1) / 2 poređenja, a za n = 100.000 to je pet milijardi. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums[i + 1..]</code> je za poslednje mesto prazan isečak, a ne greška.</li>
        <li><code>contains</code> traži referencu, a <code>x</code> to već jeste, jer <code>iter()</code> daje reference. Odgovor se zato vraća kao <code>*x</code>.</li>
        <li><code>unreachable!</code> stoji tamo gde se po pravilima zadatka ne može stići. Ako ulaz ipak nije ispravan, program stane sa jasnom porukom.</li></ul>`],
    ],
  };

  // ---------- 2. tabela ----------
  const table = {
    id: "tabela", tab: "2. Tabela viđenih", name: "Tabela viđenih", file: "seen_table", technique: ["Direct addressing"], title: "Polje je već štiklirano", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Za svaku vrednost postoji polje. Svaki broj štiklira svoje, a prvi koji ga zatekne štiklirano je odgovor.",
    pro: "Jedan prolaz, staje čim nađe odgovor, i na dugim izmešanim nizovima najbrže od pet", con: "Tabela raste sa n, a zadatak traži stalnu memoriju",
    why: [["Prednost", "Kad bi memorija bila dozvoljena, ovo bi bio izbor."], ["Mana", "Krši uslov zadatka, pa ovde služi kao merilo."]],
    frames({ nums }) {
      const n = nums.length - 1, f = [], once = onceOf(), d = repeated(nums), HIT = "if std::mem::replace(&mut seen[x as usize], true) {";
      f.push({ put: 0, cap: `polja: ${n + 1}`, hl: ["let mut seen = vec![false; nums.len()];"], say: `Vrednosti idu do ${n}, pa tabela mora da ima polje ${n}, dakle ${n + 1} ${plural(n + 1, "polje", "polja", "polja")}. Polje 0 ostaje neiskorišćeno.` });
      for (let i = 0; ; i++) {
        const x = nums[i], hit = nums.indexOf(x) < i;
        f.push({ put: i + (hit ? 0 : 1), at: i, x, ...(hit ? { done: true, answer: d } : {}), cap: hit ? `polje ${x} je zauzeto` : `štiklira se polje ${x}`, hl: hit ? ["return x;"] : [HIT], say: hit ? `Polje ${x} je već štiklirano, pa je ${x} viđen ranije. Odgovor je ${d}.${i < n ? ` Ostatak niza, ${numbers(n - i)}, se ne čita.` : ""}` : once("a", `Broj ${x} štiklira polje ${x}. Ista naredba vraća i šta je u polju bilo pre toga: ništa, pa se ide dalje.`, `Polje ${x} je bilo prazno.`) });
        if (hit) return f;
      }
    },
    draw(f, { nums }) {
      const w = nums.length, seen = new Set(nums.slice(0, f.put));
      return [label("la", left(0, w), 32, "nums"), ...row(nums, w, 44, (i) => (i === f.at ? (f.done ? "found" : "active") : i < f.put ? "seen" : "idle")),
        label("lb", left(0, w), 144, "seen: ispod polja je vrednost"), ...row(range(w).map((v) => (seen.has(v) ? "✓" : null)), w, 156, (v) => (v === f.x ? (f.done ? "found" : "active") : seen.has(v) ? "seen" : v === 0 ? "dim" : "ghost"), { key: "s", sub: (v) => v }),
        center("cap", 286, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>${concept("direktno-adresiranje", "Direktno adresiranje")}: vrednost je mali ceo broj, pa je ona sama i mesto u tabeli. <code>HashSet</code> bi radio isto, ali bi za svaki broj računao heš i zauzeo više memorije.</p>`],
      ["Zašto je tačno", `
        <p>Polje v je štiklirano ako je v već pročitan. Prvi broj koji zatekne štiklirano polje se zato javlja bar dvaput. Takav mora da postoji, jer n + 1 brojeva ne može da štiklira više od n polja, svako jednom.</p>`],
      ["Zašto nije izabrano", `
        <p>Zadatak kaže: samo stalna dodatna memorija. Tabela za n = 100.000 ima oko 100 KB. To nije mnogo, i u stvarnom programu bi ovo skoro uvek bio bolji izbor od pametnijih rešenja. Ovde je na stranici zato što pokazuje koliko ta zabrana košta u vremenu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, a često i manje, jer se staje na drugom primerku. <b>Memorija, O(n)</b>: bajt po vrednosti. Sa bitom po vrednosti bilo bi osam puta manje, ali i dalje raste sa n.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-replace", "mem::replace")} upiše novu vrednost i vrati staru, pa se polje traži jednom, a ne dvaput.</li>
        <li><code>for x in nums</code> troši niz, što je u redu, jer ga funkcija poseduje. Ulaz pozivaoca nije promenjen.</li></ul>`],
    ],
  };

  // ---------- 3. polovljenje vrednosti ----------
  const half = {
    id: "polovljenje", tab: "3. Polovljenje vrednosti", name: "Polovljenje vrednosti", file: "count_half", technique: ["Binary search", "Counting", "Pigeonhole principle"], title: "U kojoj polovini ima previše brojeva", height: 330,
    time: "O(n log n)", space: "O(1)",
    lead: "Prepolovi se opseg vrednosti od 1 do n i prebroji koliko brojeva iz niza pada u donju polovinu. Ako ih je više nego što ta polovina ima vrednosti, ponovljen je u njoj.",
    pro: "Stalna memorija, niz se samo čita, i to redom; u merenju najbrže od dozvoljenih, osim kad je broj ponovljen mnogo puta", con: "Ceo niz se pročita ponovo za svaku polovinu, i kad je odgovor očigledan",
    why: [["Prednost", "Čitanje redom je ono što procesor najbrže radi."], ["Mana", "Složenost je O(n log n), a zadatak u dodatnom pitanju traži linearno."]],
    frames({ nums }) {
      const n = nums.length - 1, f = [], once = onceOf(), d = repeated(nums);
      let lo = 1, hi = n;
      f.push({ lo, hi, cap: `odgovor je od ${lo} do ${hi}`, hl: ["let (mut low, mut high) = (1, nums.len() as i32 - 1);"], say: `Niz nije uređen, pa on ne može da se polovi. Ali mogući odgovori jesu uređeni: 1, 2, ..., ${n}. Polovi se taj spisak, dole.` });
      while (lo < hi) {
        const m = lo + Math.floor((hi - lo) / 2), c = nums.filter((x) => x <= m).length, low = c > m;
        f.push({ lo, hi, m, c, cap: `brojeva ≤ ${m}: ${c}`, hl: ["nums.iter().map(|&x| i32::from(x <= middle)).sum();"], say: once("count", `Sredina je ${m}. Prođe se ceo niz i prebroje oni koji nisu veći od ${m}: ima ih ${c}. Različitih vrednosti do ${m} ima tačno ${m}.`, `Sredina je ${m}. Brojeva do ${m} ima ${c}, a vrednosti ${m}.`) });
        if (low) hi = m; else lo = m + 1;
        f.push({ lo, hi, m, c, cut: true, cap: low ? `${c} > ${m}, ostaje od ${lo} do ${hi}` : `${c} ≤ ${m}, ostaje od ${lo} do ${hi}`, hl: [low ? "high = middle;" : "low = middle + 1;"], say: low ? once("low", `${numbers(c)} na ${m} ${plural(m, "vrednost", "vrednosti", "vrednosti")}: neka se ponavlja, i ona je među njima. Sve iznad ${m} otpada.`, `Previše ih je, pa je ponovljen do ${m}.`) : once("high", `Nema viška. Da je ponovljen među njima, viška bi moralo da bude, čak i kad neke vrednosti nedostaju; dokaz je ispod. Ostaje gornji deo, od ${lo}.`, `Nema viška, pa je ponovljen iznad ${m}.`) });
      }
      f.push({ lo, hi, done: true, answer: d, cap: `odgovor: ${lo}`, hl: ["while low < high {"], say: `Ostala je jedna vrednost, ${lo}. Ne mora da se proverava da li se stvarno ponavlja: zadatak garantuje da takva postoji, a sve ostale su isključene.` });
      return f;
    },
    draw(f, { nums }) {
      const w = nums.length, n = w - 1;
      return [label("la", left(0, w), 32, f.m == null || f.done ? "nums" : `nums, istaknuti su brojevi do ${f.m}`), ...row(nums, w, 44, (i, v) => (f.done ? (v === f.lo ? "found" : "dim") : f.m != null && v <= f.m ? "compare" : "idle")),
        label("lb", left(0, w), 144, "mogući odgovori"), ...row(range(n).map((i) => i + 1), w, 156, (i) => { const v = i + 1; return f.done && v === f.lo ? "found" : v < f.lo || v > f.hi ? "dim" : v === f.m && !f.cut ? "active" : "seen"; }, { key: "v" }),
        ...(f.m != null && !f.done ? [label("cnt", left(0, w), 244, `brojeva: ${f.c}, vrednosti: ${f.m}`)] : []), center("cap", 290, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>${concept("binarna-pretraga", "Binarna pretraga")} ne traži uređen niz, nego pitanje na koje se odgovor menja samo jednom. Ovde je pitanje: „ima li među brojevima do m viška?“ Za male m je odgovor ne, a od ponovljenog broja nadalje je da.</p>`],
      ["Zašto je tačno", `
        <p>Neka se ponavlja d, a c(m) neka bude koliko brojeva u nizu nije veće od m.</p>
        <ul><li><b>m je manje od d.</b> Među brojevima do m nema ponovljenih, pa ih je najviše m. Viška nema.</li>
        <li><b>m je bar d.</b> Brojeva većih od m ima najviše n − m, jer se nijedan od njih ne ponavlja. Ukupno ih je n + 1, pa ih do m ima bar n + 1 − (n − m) = m + 1. Višak postoji.</li></ul>
        <p>Odgovor je zato tačno prvo m za koje je c(m) veće od m. Dokaz ne pominje koliko se puta d javlja, pa važi i za tri i više primeraka.</p>`],
      ["Zašto se traži veće, a ne različito", `
        <p>Kad se broj javlja više puta, neke vrednosti nedostaju, pa c(m) može da bude i <b>manje</b> od m. U ${code("[4,4,4,4,2]")} je c(1) = 0. To ne znači ništa: samo višak govori gde je ponovljen.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: za n = 100.000 to je 17 prolaza kroz ceo niz. <b>Memorija, O(1)</b>: dva kraja, sredina i brojač.</p>
        <p>U praksi su ti prolazi jeftini. Brojevi se čitaju redom, poređenje nema grananja, i procesor ih obrađuje po nekoliko odjednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i32::from(x &lt;= middle)</code> daje 1 ili 0, pa je brojanje običan ${concept("sum-i-product", "sum")}. Oblik <code>filter(..).count()</code> daje isto.</li>
        <li><code>middle</code> se zaokružuje naniže. Zato <code>high = middle</code> uvek smanji opseg, i petlja ne može da se zaglavi.</li>
        <li>Za n = 1 petlja se i ne izvrši: jedini mogući odgovor je 1.</li></ul>`],
    ],
  };

  // ---------- 4. bit po bit ----------
  const BITS_X = 86;
  const bits = {
    id: "bitovi", tab: "4. Bit po bit", name: "Bit po bit", file: "bit_count", technique: ["Counting bits by position"], title: "Na kom mestu ima viška jedinica", height: 400,
    time: "O(n log n)", space: "O(1)",
    lead: "Za svako mesto u binarnom zapisu prebroji se koliko brojeva iz niza tu ima jedinicu, i uporedi sa brojevima od 1 do n. Gde ih je više, tu i ponovljen broj ima jedinicu.",
    pro: "Broj prolaza zavisi samo od broja cifara, i nijedan ne zavisi od prethodnog", con: "Oko dvaput više posla od polovljenja, jer se broje i brojevi od 1 do n",
    why: [["Prednost", "Svaki bit se računa nezavisno, pa bi moglo i uporedo."], ["Mana", "Ista složenost kao polovljenje, a dokaz je teži i brojanja je više."]],
    frames({ nums }) {
      const n = nums.length - 1, top = 31 - Math.clz32(n), f = [], once = onceOf(), d = repeated(nums), rows = {};
      let ans = 0;
      f.push({ rows: {}, ans, top, cap: `mesta: ${top + 1}`, hl: ["for bit in 0..=n.ilog2() {"], say: `Najveći mogući broj je ${n}, i za njega ${top + 1 === 1 ? "je dovoljno jedno binarno mesto" : `treba ${top + 1} ${plural(top + 1, "binarno mesto", "binarna mesta", "binarnih mesta")}`}. Svaka kolona je jedan broj iz niza, a svaki red jedno mesto.` });
      for (let b = 0; b <= top; b++) {
        const have = nums.filter((x) => (x >> b) & 1).length, normal = range(n).filter((i) => ((i + 1) >> b) & 1).length, more = have > normal;
        if (more) ans |= 1 << b;
        rows[b] = { have, normal, more };
        f.push({ rows: { ...rows }, b, ans, top, cap: more ? `${have} > ${normal}: bit ${b} je 1` : `${have} ≤ ${normal}: bit ${b} je 0`, hl: more ? ["answer |= 1 << bit;"] : ["if have > normal {"], say: `${once("a", `Bit ${b} vredi ${1 << b}. U nizu ga ima ${have} ${plural(have, "broj", "broja", "brojeva")}, a među brojevima od 1 do ${n} ima ga ${normal}.`, `Bit ${b}, vrednost ${1 << b}: u nizu ga ima ${have}, a među svim vrednostima ${normal}.`)} ${more ? once("more", "Višak je mogao da donese samo ponovljen broj, pa on ovde ima jedinicu.", "Višak postoji, pa je i ovaj bit 1.") : once("less", "Viška nema. Da ponovljen broj ovde ima jedinicu, svaki njegov dodatni primerak bi je doneo.", "Viška nema, bit je 0.")}` });
      }
      f.push({ rows: { ...rows }, ans, top, done: true, answer: d, cap: `odgovor: ${ans.toString(2)} = ${ans}`, hl: ["let mut answer = 0;"], say: `Bitovi zajedno daju ${ans.toString(2)}, dakle ${ans}. Nijedan broj iz niza nije posebno pogledan; odgovor je sastavljen samo iz brojanja.` });
      return f;
    },
    draw(f, { nums }) {
      const CX = (i) => BITS_X + i * 46, HX = 560, NX = 640, m = [label("lh", HX + 25, 30, "u nizu", { anchor: "middle", size: 14 }), label("ln", NX + 25, 30, "od 1 do n", { anchor: "middle", size: 14 })];
      nums.forEach((v, i) => m.push(mark.cell("a" + i, CX(i), 40, 40, 40, String(v), { size: 19, state: f.done ? (v === f.answer ? "found" : "dim") : "idle" })));
      for (let b = f.top; b >= 0; b--) {
        const y = 100 + (f.top - b) * 52, on = f.b === b, r = f.rows[b];
        m.push(label("lb" + b, 22, y + 25, `bit ${b}`));
        nums.forEach((v, i) => { const one = (v >> b) & 1; m.push(mark.cell(`b${b}_${i}`, CX(i), y, 40, 38, String(one), { size: 17, state: on ? (one ? "active" : "idle") : one ? "seen" : "ghost" })); });
        if (r) m.push(mark.cell("h" + b, HX, y, 50, 38, String(r.have), { size: 17, state: r.more ? "found" : "idle" }), mark.cell("n" + b, NX, y, 50, 38, String(r.normal), { size: 17, state: "idle" }));
      }
      return [...m, center("cap", 370, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>${concept("brojanje-bitova-po-mestu", "Brojanje bitova po mestu")} je u ${problem("0137_single_number_2", "zadatku 137")} koristilo ostatak pri deljenju sa tri. Ovde ostatak ne pomaže, jer se ne zna koliko puta se broj ponavlja. Pomaže poređenje sa onim što bi bilo da je svaka vrednost tu tačno jednom.</p>`],
      ["Zašto je tačno", `
        <p>Zamisli da niz nastaje od brojeva 1, 2, ..., n. Doda se još jedan primerak ponovljenog broja d, a zatim se neki drugi brojevi zamene sa d. Posmatraj jedan bit.</p>
        <ul><li><b>d tu ima jedinicu.</b> Dodavanje poveća zbir za 1. Svaka zamena ga ili poveća ili ne promeni, jer d donosi najviše što može. Zbir je zato veći od običnog.</li>
        <li><b>d tu ima nulu.</b> Dodavanje ne promeni zbir. Svaka zamena ga ili smanji ili ne promeni. Zbir zato nije veći.</li></ul>
        <p>Dakle „više od običnog“ važi tačno onda kad d ima jedinicu, ma koliko puta se javljao.</p>`],
      ["Zašto uslov nije „različito“", `
        <p>Kad se d javlja više puta, na mestima gde ima nulu zbir može da bude <b>manji</b> od običnog. Poređenje <code>!=</code> bi i tu upisalo jedinicu. Greška se ne vidi dok se broj javlja samo dvaput, jer tada nema zamena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: mesta ima 17 za n = 100.000, a za svako se prođe i niz i brojevi od 1 do n. <b>Memorija, O(1)</b>.</p>
        <p>Drugi prolaz može da se zameni formulom: koliko brojeva od 1 do n ima dati bit računa se u O(1). Taj oblik nije meren.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "ilog2")} daje redni broj najvišeg bita. Za nulu bi program stao, ali n je bar 1.</li>
        <li><code>x &gt;&gt; bit &amp; 1</code> radi i bez zagrada: pomeranje se računa pre <code>&amp;</code>. Vidi ${concept("pomeranje-bitova", "Pomeranje bitova")}.</li></ul>`],
    ],
  };

  // ---------- 5. Flojd ----------
  const ROW = 212, CH = 44, CW = 48;
  const floyd = {
    id: "flojd", tab: "5. Niz kao lanac", name: "Niz kao lanac", file: "floyd", best: true, technique: ["Slow and fast pointers"], title: "Na ponovljen broj vode dva mesta", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Broj na mestu i kaže na koje mesto se ide dalje. Pošto se jedan broj ponavlja, na isto mesto se stiže sa dva različita, pa lanac od mesta 0 uđe u krug. Ulaz u krug je odgovor.",
    pro: "Jedino od pet koje je i linearno i sa stalnom memorijom, a niz se samo čita", con: "Skače po nizu bez reda, pa je na izmešanim nizovima sporije od polovljenja, na dugim nekoliko puta",
    why: [["Zašto je izabrano", "Jedino ispunjava sve što zadatak traži, zajedno sa dodatnim pitanjem o linearnom vremenu."], ["Ključ", "Ponovljena vrednost nije više broj koji se traži, nego mesto u koje se ulazi sa dve strane."]],
    frames({ nums }) {
      const f = [], once = onceOf(), { path, entry } = chainOf(nums), d = repeated(nums), next = (at) => nums[at], out = nums.length - path.length;
      f.push({ p: 0, cap: "ispod polja je njegovo mesto", hl: ["let next = |at: usize| nums[at] as usize;"], say: `Svaki broj je od 1 do ${nums.length - 1}, pa je i ispravno mesto u ovom nizu. Zato može da se čita kao uputstvo: sa mesta 0 idi na mesto ${nums[0]}.` });
      f.push({ p: 0, chain: true, cap: `lanac od mesta 0: ${path.length} ${plural(path.length, "mesto", "mesta", "mesta")}`, hl: ["let next = |at: usize| nums[at] as usize;"], say: `Kad se uputstva prate od mesta 0, dobija se ovaj lanac; u kutijama su <b>mesta</b>. Program ga ne vidi unapred, ovde je nacrtan radi praćenja. Sa mesta ${path.at(-1)} se vraća na ${d}.${out ? ` ${out === 1 ? "Jedno mesto nije" : `${out} ${plural(out, "mesto nije", "mesta nisu", "mesta nije")}`} u lancu, i nikad se ne ${out === 1 ? "poseti" : "posete"}.` : ""}` });
      let slow = next(0), fast = next(next(0)), k = 1;
      f.push({ p: 1, chain: true, slow, fast, cap: `spori: ${slow}, brzi: ${fast}`, hl: ["let (mut slow, mut fast) = (next(0), next(next(0)));"], say: `Spori je napravio jedan korak, a brzi dva.${slow === fast ? " Odmah su na istom mestu, pa se petlja prve faze i ne izvrši." : " Oba su krenula od mesta 0."}` });
      while (slow !== fast) {
        slow = next(slow); fast = next(next(fast)); k++;
        f.push({ p: 1, chain: true, slow, fast, met: slow === fast, k, cap: slow === fast ? `susret na mestu ${slow}, posle ${k} koraka` : `spori: ${slow}, brzi: ${fast}`, hl: ["fast = next(next(fast));"], say: slow === fast ? `Sreli su se na mestu ${slow}. ${slow === d ? "Ovde je to slučajno i ulaz u krug, ali program to ne zna." : `To jeste u krugu, ali nije njegov ulaz, pa ${slow} nije odgovor. Zato postoji druga faza.`}` : once("step", `Spori ide na ${slow}, a brzi preko jednog mesta na ${fast}. Kad su oba u krugu, brzi se u svakom koraku približi za jedno mesto, pa ne može da promaši sporog.`, `Spori na ${slow}, brzi na ${fast}.`) });
      }
      let start = 0;
      f.push({ p: 2, chain: true, slow, start, cap: `početak: 0, susret: ${slow}`, hl: ["let mut start = 0;"], say: `Druga faza. Jedan pokazivač kreće od mesta 0, a drugi ostaje na mestu susreta. Od sada oba idu po <b>jedan</b> korak.` });
      while (start !== slow) {
        start = next(start); slow = next(slow);
        f.push({ p: 2, chain: true, slow, start, cap: `start: ${start}, slow: ${slow}`, hl: ["start = next(start);"], say: start === slow ? `Oba su na mestu ${start}. Od početka i od susreta do ulaza u krug ima isto toliko koraka, pa su stigli zajedno.` : once("two", `Jedan je na ${start}, drugi na ${slow}. Razmak između njih je umnožak dužine kruga, i zato će se sresti baš na ulazu.`, `Sada na ${start} i ${slow}.`) });
      }
      const from = range(nums.length).filter((i) => nums[i] === d);
      f.push({ p: 2, chain: true, slow, start, done: true, answer: d, from, cap: `odgovor: ${d}`, hl: ["start as i32"], say: `Ulaz u krug je mesto ${d}. Na njega vode mesta ${from.join(", ")}, dakle broj ${d} u nizu piše ${from.length} puta. Mesto je ujedno i odgovor.` });
      return f;
    },
    draw(f, { nums }) {
      const w = nums.length, { path, entry } = chainOf(nums), d = path[entry], ahead = f.p === 2 ? f.start : f.fast;
      const m = [label("la", left(0, w), 32, "nums"), ...row(nums, w, 44, (i) => (f.done ? (f.from.includes(i) ? "found" : "dim") : i === f.slow ? "active" : i === ahead ? "compare" : f.chain && !path.includes(i) ? "dim" : "idle"), { sub: (i) => i })];
      if (f.chain) {
        const X = (i) => left(i, path.length), c = (i) => X(i) + CW / 2, last = path.length - 1, self = last === entry;
        path.forEach((v, i) => m.push(mark.cell("c" + i, X(i), ROW, CW, CH, String(v), { size: 19, state: f.done && v === d ? "found" : f.slow === v ? "active" : f.p > 0 && ahead === v ? "compare" : i >= entry ? "seen" : "idle" })));
        path.slice(1).forEach((_, i) => m.push(mark.link("n" + i, X(i) + CW + 1, ROW + CH / 2, X(i + 1) - 2, ROW + CH / 2, { arrow: true })));
        const x1 = self ? c(last) + 14 : c(last) - 6, x2 = self ? c(last) - 8 : c(entry) + 6;
        m.push(mark.arc("back", x1, x2, ROW + CH + 2, { lift: self ? -30 : -44, state: f.done ? "found" : "idle" }), mark.pointer("tip", x2, ROW + CH + 2, "", { state: f.done ? "found" : "idle" }));
        if (f.p > 0) {
          const spots = f.p === 1 ? [["slow", f.slow, "active"], ["fast", f.fast, "compare"]] : [["start", f.start, "compare"], ["slow", f.slow, "active"]];
          const same = spots[0][1] === spots[1][1];
          spots.forEach(([name, at, state], k) => m.push(mark.pointer(name, c(path.indexOf(at)), ROW - 4, same ? (k ? "" : `${spots[0][0]} i ${spots[1][0]}`) : name, { down: true, state })));
        }
      }
      return [...m, center("cap", 352, f.cap)];
    },
    article: [
      ["Ideja", `
        <p>U ${problem("0142_linked_list_cycle_2", "zadatku 142")} se traži gde počinje krug u povezanoj listi. Ovde liste nema, ali niz može da se čita kao da jeste: mesto i ima „sledećeg“, a to je mesto ${code("nums[i]")}. Dva mesta sa istim brojem imaju istog sledećeg. Čvor u koji se ulazi sa dve strane je baš početak kruga.</p>`],
      ["Zašto se kreće od mesta 0", `
        <p>Vrednosti su od 1, pa na mesto 0 ne vodi nijedno mesto. Zato ono ne može da bude u krugu: lanac od njega mora da ima bar jedan korak pre ulaza. Ulaz tada ima dva prethodnika, jedan ispred kruga i jedan u krugu, i oba nose isti broj.</p>
        <p>Od nekog drugog mesta to ne važi. Broj koji stoji na svom mestu, ili dva koji pokazuju jedan na drugog, čine poseban krug bez ulaza. Ko krene odatle, vrti se u njemu i vrati broj koji se ne ponavlja. U početnom primeru su takva mesta 1, 2 i 7.</p>`],
      ["Zašto se pokazivači sretnu na ulazu", `
        <p>Neka je do ulaza a koraka, a krug neka je dug c. Spori se posle k koraka sretne sa brzim, koji je prešao 2k. Oba su na istom mestu kruga, pa je razlika, k, umnožak od c.</p>
        <p>U drugoj fazi jedan posle a koraka od početka stoji na ulazu. Drugi je do tada ukupno prešao k + a koraka. Pošto je k ceo broj krugova, i on je na ulazu. Pre toga se nisu mogli sresti, jer je prvi još ispred kruga, a drugi u njemu. Isti dokaz, sa slikom, je na stranici ${concept("spori-i-brzi-pokazivac", "Spori i brzi pokazivač")}.</p>`],
      ["Zašto uvek postoji krug", `
        <p>Mesta je konačno mnogo, a svako ima sledeće. Posle najviše n + 1 koraka neko mora da se ponovi. To je opet ${concept("golubiji-princip", "golubiji princip")}, isti onaj koji garantuje da ponovljen broj postoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: spori u prvoj fazi napravi najviše onoliko koraka koliko lanac ima mesta, a u drugoj još a. Niz se čita najviše oko pet puta po mestu lanca. <b>Memorija, O(1)</b>: tri mesta.</p>
        <p>Linearno ovde ne znači i najbrže. Sledeće mesto se ne zna dok se prethodno ne pročita, pa procesor ne može da radi unapred, a skokovi idu po celom nizu. Na dugom izmešanom nizu zato gubi od polovljenja, iako ono pročita više brojeva. Brojke su u ${`<a href="#poredjenje">poređenju</a>`}.</p>`],
      ["Kad je izuzetno brzo", `
        <p>Ako se broj ponavlja mnogo puta, lanac brzo naiđe na njega i krug se zatvori posle nekoliko koraka. Ostatak niza se tada ne pročita uopšte. Polovljenje i brojanje bitova tu prednost nemaju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>next</code> je zatvorenje koje pozajmljuje <code>nums</code> samo za čitanje. Tako se vidi i iz koda da se niz ne menja.</li>
        <li>Mesta su <code>usize</code>, a brojevi <code>i32</code>, pa se pretvaranje piše na jednom mestu, u <code>next</code>.</li>
        <li>Petlja kreće od već pomerenih pokazivača. Da su oba na 0, uslov <code>slow != fast</code> bi odmah bio netačan i prva faza se ne bi izvršila.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 287, title: "Find the Duplicate Number", difficulty: "Srednje", url: "https://leetcode.com/problems/find-the-duplicate-number/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: n + 1 brojeva od 1 do n, uz zabranu i memorije i menjanja, ne sreće se u programu; za duplikate u stvarnim podacima je kartica bez-duplikata, a za lanac koji se vrti krug-u-lancu",
      summary: "U nizu od n + 1 brojeva od 1 do n nađi onaj koji se ponavlja, bez menjanja niza i sa stalnom memorijom.",
      topics: ["Array", "Bit manipulation"],
      techniques: ["Binary search", "Brute force", "Counting", "Counting bits by position", "Direct addressing", "Pigeonhole principle", "Slow and fast pointers"],
      structures: ["Vec"],
      rust: ["Bit shifts", "enumerate", "leading_zeros and ilog2", "mem::replace", "sum and product"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }],
      presets: [
        { label: "Lanac, i dva kruga sa strane", values: { nums: "4, 2, 1, 6, 5, 3, 5, 7" } },
        { label: "LeetCode 1", values: { nums: "1, 3, 4, 2, 2" } },
        { label: "LeetCode 2", values: { nums: "3, 1, 3, 4, 2" } },
        { label: "LeetCode 3: svi isti", values: { nums: "3, 3, 3, 3, 3" } },
        { label: "Najmanji niz", values: { nums: "1, 1" } },
        { label: "Triput, a dve vrednosti nedostaju", values: { nums: "6, 2, 4, 6, 1, 7, 6, 8, 5" } },
        { label: "Najduži lanac", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8, 1" } },
      ],
      parse(v) {
        const nums = v.nums.split(/[\s,;[\]]+/).filter(Boolean).map((t) => { if (!/^\d+$/.test(t)) throw new Error(`nums: „${t}“ nije ceo broj od 1 naviše.`); return +t; });
        const n = nums.length - 1;
        if (n < 1 || n > MAX) throw new Error(`nums: za prikaz treba od 2 do ${MAX + 1} brojeva.`);
        if (nums.some((x) => x < 1 || x > n)) throw new Error(`nums: niz ima ${numbers(n + 1)}, pa svaki mora da bude od 1 do ${n}.`);
        if (new Set(nums.filter((x) => times(nums, x) > 1)).size > 1) throw new Error("nums: sme da se ponavlja samo jedan broj.");
        return { nums };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), pick = (k) => Math.floor(rnd() * k), mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const all = mix(range(n).map((i) => i + 1)), copies = 2 + (rnd() < 0.5 ? 0 : pick(n));
        return { nums: mix([...all.slice(0, n + 2 - copies), ...Array(copies - 1).fill(all[0])]) };
      },
      /** Nezavisno od scena: broj iz odgovora je na bar dva mesta. */
      valid: ({ nums }, ans) => Number.isInteger(ans) && nums.indexOf(ans) >= 0 && nums.indexOf(ans) !== nums.lastIndexOf(ans),
    },
    scenes: [task, brute, table, half, bits, floyd],
    compare: {
      nLabel: "najveća vrednost, n",
      layouts: [["shuffled", "izmešan, broj dvaput"], ["repeated", "broj na pola mesta"], ["chain", "lanac kroz sva mesta"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Pravljenje ulaza i oslobađanje memorije se ne mere. Treći raspored je najgori za lanac: slučajnim redom prolazi kroz ceo niz. Gruba sila za 100.000 nije merena.",
      verdictTitle: "Izabrano: niz kao lanac",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 100 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e4) / 100)} ms`);
        const N = 100000, s = at("shuffled", N), r = at("repeated", N), c = at("chain", N), k = at("shuffled", 1000), g = at("shuffled", 10000), ck = at("chain", 1000);
        const names = { brute_force: "gruba sila", count_half: "polovljenje", bit_count: "bit po bit" }, kinds = { shuffled: "izmešan", repeated: "pola mesta", chain: "ceo lanac" };
        const loses = Object.keys(kinds).map((l) => {
          const lost = bench[l].map((q) => { const best = Object.keys(names).filter((a) => q[a] != null).sort((a, b) => q[a] - q[b])[0]; return { n: q.n, name: names[best], ratio: q.floyd / q[best], a: q[best], b: q.floyd }; }).filter((q) => q.ratio > 1.03);
          if (!lost.length) return `<li>${kinds[l]}: ne gubi ni na jednoj od ${bench[l].length} veličina</li>`;
          const who = [...new Set(lost.map((q) => q.name))].join(" ili "), sorted = [...lost].sort((p, q) => p.ratio - q.ratio), one = (q) => `${x(q.b, q.a)} puta za n = ${num(q.n)} (${t(q.a)} prema ${t(q.b)})`;
          return `<li>${kinds[l]}: na ${lost.length} od ${bench[l].length} veličina brže je ${who}, ${lost.length > 1 ? `od ${one(sorted[0])} do ${one(sorted.at(-1))}` : one(lost[0])}</li>`;
        });
        return `<p>Jedino rešenje koje ima i O(n) vremena u najgorem slučaju i O(1) memorije, a niz ne menja. To su sva tri zahteva zadatka. Za n = ${num(N)} traje ${t(s.floyd)}, a u najgorem rasporedu ${t(c.floyd)}.</p>
        <ul><li><b>Važna napomena: na izmešanim nizovima nije najbrže.</b> Polovljenje vrednosti za n = ${num(N)} traje ${t(s.count_half)}, dakle ${x(s.floyd, s.count_half)} puta kraće, a kad lanac ide kroz sva mesta ${x(c.floyd, c.count_half)} puta kraće. Izbor je pao na lanac zbog bolje složenosti, ne zbog ovih brojki. Ako je merilo samo vreme za dozvoljene veličine, uzmi polovljenje.</li>
        <li><b>Zašto polovljenje ne pobeđuje uvek:</b> ono uvek pročita ceo niz oko log n puta. Kad je broj na pola mesta, lanac završi za ${t(r.floyd)}, a polovljenje za ${t(r.count_half)}.</li>
        <li><b>Zašto ne bit po bit:</b> ista složenost kao polovljenje, a za n = ${num(N)} ${x(s.bit_count, s.count_half)} puta sporije od njega. Na izmešanom nizu je tada ipak brže od lanca, ${t(s.bit_count)}, a za n = 10.000 nije: ${t(g.bit_count)} prema ${t(g.floyd)}.</li>
        <li><b>Zašto ne tabela:</b> memorija raste sa n, što zadatak zabranjuje. Da ne zabranjuje, bila bi najbolja: ${t(s.seen_table)} za n = ${num(N)}, ${x(s.floyd, s.seen_table)} puta kraće od lanca.</li>
        <li><b>Zašto ne gruba sila:</b> za n = 10.000 traje ${t(g.brute_force)}, ${x(g.brute_force, g.floyd)} puta duže.</li>
        <li><b>Gde izabrano gubi od dozvoljenih rešenja</b> (razlika do 3 % se ne računa): <ul>${loses.join("")}</ul></li>
        <li><b>Da li može brže, a i dalje kao lanac:</b> Brentov postupak pravi manje čitanja, ali jedno za drugim, pa za n = 1.000 traje ${t(k.brent)} prema ${t(k.floyd)}, a u celom lancu ${t(ck.brent)} prema ${t(ck.floyd)}.</li></ul>`;
      },
      article: [
        ["Šta koje rešenje poštuje", `
          <table><thead><tr><th>rešenje</th><th>vreme</th><th>memorija</th><th>kako čita niz</th><th>ispunjava uslove</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>O(n²)</td><td>O(1)</td><td>redom, mnogo puta</td><td>da, ali presporo</td></tr>
          <tr><td>tabela viđenih</td><td>O(n)</td><td>O(n)</td><td>jednom, a po tabeli skače</td><td>ne, zbog memorije</td></tr>
          <tr><td>polovljenje vrednosti</td><td>O(n log n)</td><td>O(1)</td><td>redom, oko log n puta</td><td>da</td></tr>
          <tr><td>bit po bit</td><td>O(n log n)</td><td>O(1)</td><td>redom, oko log n puta</td><td>da</td></tr>
          <tr><td>niz kao lanac</td><td>O(n)</td><td>O(1)</td><td>skače, samo mesta u lancu</td><td>da, i linearno je</td></tr></tbody></table>`],
        ["Zašto linearno gubi od O(n log n)", `
          <p>Broj koraka nije isto što i vreme. Kod polovljenja se svaki prolaz sastoji od nezavisnih poređenja nad susednim brojevima: memorija stiže unapred, a procesor obrađuje po nekoliko brojeva jednom naredbom. Kod lanca svaki korak čeka prethodni, jer se iz njega saznaje adresa.</p>
          <p>Dok ceo niz staje u najbrži keš, razlika je manja. Za n = 100.000 niz ima 400 KB, više od drugog nivoa keša na računaru na kom je mereno, pa svaki skok čeka duže. Logaritam od 100.000 je samo 17, i to je premalo da nadoknadi tu cenu.</p>`],
        ["Dokaz da ponovljen broj postoji", `
          <p>Prvo dodatno pitanje. Vrednosti ima n, brojeva n + 1. Da se nijedan ne ponavlja, svaka vrednost bi bila upotrebljena najviše jednom, pa bi brojeva bilo najviše n. To je ${concept("golubiji-princip", "golubiji princip")}. Svih pet rešenja se oslanja na njega, ali na različit način: polovljenje ga primenjuje ponovo na svaku polovinu, a lanac na mesta kroz koja prolazi.</p>`],
        ["U stvarnom programu", `
          <p>Zabrane iz zadatka se zajedno retko sreću. Ako je memorija dostupna, uzmi skup ili tabelu, i dobićeš <b>sve</b> ponovljene, a ne samo jedan. U bazi to radi <code>GROUP BY ... HAVING COUNT(*) &gt; 1</code>, a jedinstven indeks spreči da duplikat uopšte nastane.</p>
          <p>Ono što se prenosi dalje su dve ideje. Prva je brojanje po polovinama opsega, kad podaci ne staju u memoriju, a mogu ponovo da se pročitaju. Druga je krug u lancu sledbenika: preusmeravanja, alijasi, i stanja koja se ponavljaju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Sortiranje</b> pa poređenje suseda. Menja niz, a kopija bi tražila O(n) memorije. Mereno je kao merilo, i u svakom merenju je bilo sporije i od lanca i od polovljenja.</li>
          <li><b>Obeležavanje znakom</b>: broj na mestu |x| pretvori u negativan, pa onaj koji zatekne negativan je odgovor. O(n) i O(1), ali menja niz. Vidi ${concept("oznaka-u-znaku", "Oznaka u znaku")}.</li>
          <li><b>Svaki na svoje mesto</b>, zamenama, kao u ${problem("0268_missing_number", "zadatku 268")}. Takođe menja niz.</li>
          <li><b>Podela na 512 delova umesto na dva.</b> Ista ideja kao polovljenje: prvo se nađe u kom delu ima viška, pa se prebroji samo taj deo. Dva prolaza su dovoljna, a brojača je uvek 512. Mereno je i za n = 100.000 je bilo brže i od polovljenja, a do n = 10.000 nije bilo brže, jer brojači moraju da se isprazne, a za male n to je najveći deo posla. Zapis je duži, a složenost po pravilu ostaje ista.</li>
          <li><b>Brentov postupak</b> za krug. Ista ideja kao izabrano rešenje, a u merenju sporiji.</li></ul>`],
      ],
    },
  });
})();
