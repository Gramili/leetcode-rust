// Range Sum Query - Immutable: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const show = (v) => String(v).replace("-", "−");
  const signed = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const add = (a) => a.map((v, i) => (i ? signed(v) : show(v))).join(" + ");
  const MAX_N = 8, MAX_Q = 4, TOP = 99;

  // ---------- račun ----------
  const total = (nums, l, r) => { let s = 0; for (let i = l; i <= r; i++) s += nums[i]; return s; };
  const answersOf = ({ nums, queries }) => queries.map(([l, r]) => total(nums, l, r));
  const list = (a) => `[${a.map(show).join(", ")}]`;

  // ---------- crtanje ----------
  const P = 66, S = 54, NUMS = 40, SUMS = 142, CALLS = 292, H = 356;
  const left = (n) => (W - n * P) / 2 + 26;
  const X = (i, n) => left(n) + i * P;
  /** Granica ispred broja i; granica n je iza poslednjeg. */
  const edge = (i, n) => X(i, n) - (P - S) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 18, ...o });
  const row = (nums, look) => [label("nl", 24, NUMS + 28, "nums"), ...nums.map((v, i) => mark.cell("a" + i, X(i, nums.length), NUMS, S, 44, show(v), { size: 18, sub: i, state: look(i) }))];
  /** Zbirovi na granicama; null je mesto koje još nije popunjeno. */
  const borders = (values, n, look) => values.map((v, i) => mark.cell("b" + i, edge(i, n) - 25, SUMS, 50, 34, v == null ? "" : show(v), { size: 15, state: v == null ? "ghost" : look(i) }));
  /** Svi pozivi redom; ispod svakog je pitanje, a u polju odgovor kad stigne. */
  function calls(queries, answers, f) {
    if (!queries.length) return [label("cl", W / 2, CALLS - 14, "nijedno pitanje nije postavljeno", { anchor: "middle" })];
    const w = 110, x = (W - queries.length * w + 14) / 2;
    return [label("cl", W / 2, CALLS - 14, "pitanja redom: sum_range(left, right)", { anchor: "middle" }), ...queries.map(([l, r], k) => mark.cell("q" + k, x + k * w, CALLS, 96, 34, k < f.given ? show(answers[k]) : "", { size: 16, sub: `${l}, ${r}`, state: k >= f.given ? (k === f.q ? "active" : "ghost") : f.done ? "found" : k === f.q ? "found" : "seen" }))];
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki deo leži između dve granice", height: H,
    lead: "Napravi strukturu <code>NumArray</code> nad nizom koji se ne menja. Poziv <code>sum_range(left, right)</code> vraća zbir brojeva od mesta <code>left</code> do mesta <code>right</code>, sa oba kraja. Poziva će biti mnogo.",
    frames(input) {
      const { nums, queries } = input, n = nums.length, ans = answersOf(input), f = [], asks = n * (n + 1) / 2;
      const sums = nums.reduce((p, x) => [...p, p.at(-1) + x], [0]);
      f.push({ given: 0, say: `Niz ima ${numbers(n)}. Struktura ga dobije jednom, u konstruktoru, a zatim odgovara na pitanja. Ono što se u konstruktoru pripremi, plaća se <b>jednom</b>. Ono što ostane za ${code("sum_range")}, plaća se u <b>svakom</b> pozivu.` });
      queries.forEach(([l, r], k) => f.push({ given: k + 1, q: k, part: [l, r], text: `${add(nums.slice(l, r + 1))}${l < r ? ` = ${show(ans[k])}` : ""}`, say: k === 0 ? `Pitanje ${l}, ${r}: ${l === r ? "deo je samo jedan broj, jer su oba kraja uključena i ista" : `sabiraju se ${numbers(r - l + 1)}, jer su <b>oba kraja uključena</b>`}. Odgovor je ${show(ans[k])}.` : `Pitanje ${l}, ${r}, isti niz: ${show(ans[k])}.` }));
      f.push({ given: queries.length, edges: n + 1, say: `Koliko različitih pitanja uopšte postoji? Za ${numbers(n)} ih je ${asks}. Ali svaki deo počinje na nekoj <b>granici</b> i završava se na nekoj granici, a granica je samo ${n + 1}: pre prvog broja, između suseda i iza poslednjeg.` });
      f.push({ given: queries.length, sums, say: `Neka na svakoj granici piše koliko je zbir svega <b>levo od nje</b>. Na prvoj je 0, jer levo nema ničega. To je kao kilometraža pored puta: svaki kamen kaže koliko je od početka, a ne koliko je do suseda.` });
      const best = queries.map((q, k) => k).sort((a, b) => (queries[b][0] > 0) - (queries[a][0] > 0) || (queries[b][1] - queries[b][0]) - (queries[a][1] - queries[a][0]))[0];
      const [l, r] = queries[best];
      f.push({ given: queries.length, sums, part: [l, r], ends: [l, r + 1], text: `${show(sums[r + 1])} − ${signed(sums[l])} = ${show(ans[best])}`, say: `Zbir dela ${l}, ${r} je razlika dva kamena: ${show(sums[r + 1])} iza mesta ${r}, manje ${signed(sums[l])} ispred mesta ${l}. Dobija se ${show(ans[best])}, a nijedan broj <b>unutar</b> dela nije pročitan.` });
      f.push({ given: queries.length, done: true, answer: ans, say: `Odgovori su <b>${list(ans)}</b>. Rešenja se razlikuju po tome koliko pripreme: nimalo, sva moguća pitanja, ili samo granice.` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, m = row(nums, (i) => (f.part ? (i >= f.part[0] && i <= f.part[1] ? (f.ends ? "found" : "active") : "dim") : "idle"));
      if (f.edges) m.push(...borders(Array.from({ length: f.edges }, (_, i) => i), n, () => "compare"), center("t", 222, `granica: ${n + 1}, a mogućih pitanja: ${n * (n + 1) / 2}`));
      if (f.sums) m.push(label("sl", 24, SUMS + 22, "zbir levo"), ...borders(f.sums, n, (i) => (f.ends ? (i === f.ends[1] ? "active" : i === f.ends[0] ? "compare" : "seen") : "idle")));
      if (f.text) m.push(center("t", f.sums ? 222 : 160, f.text));
      return [...m, ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primer sa LeetCode-a:</p>
        <pre>NumArray([-2, 0, 3, -5, 2, -1])
sum_range(0, 2) -> 1     (-2 + 0 + 3)
sum_range(2, 5) -> -1    (3 - 5 + 2 - 1)
sum_range(0, 5) -> -3    (ceo niz)</pre>
        <p>Broj ${code("left")} nikad nije veći od ${code("right")}, i oba su mesta u nizu.</p>`],
      ["Zašto je ovo klasa, a ne funkcija", `
        <p>Reč „Immutable“ u naslovu je najvažniji podatak: niz se između poziva ne menja. Zato sme jednom da se obradi, a da rezultat važi zauvek. Funkcija koja dobije i niz i pitanje to ne bi mogla da iskoristi, jer ništa ne pamti između dva poziva.</p>
        <p>Isti zadatak u kome brojevi <b>smeju</b> da se menjaju je broj 307, i traži drugu strukturu.</p>`],
      ["Ključno zapažanje", `
        <p>Delova ima oko n²/2, a granica samo n + 1. Ko pripremi nešto za svaki deo, pripremio je previše. Ko pripremi nešto za svaku granicu, a odgovor sastavi od dve, ima sve što treba. To je ${concept("prefiksni-zbirovi", "tehnika prefiksnih zbirova")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 10.000, svaki između −100.000 i 100.000.</li>
        <li>Poziva je najviše 10.000.</li>
        <li>Najveći mogući zbir je 10.000 · 100.000, dakle milijarda, i staje u ${code("i32")}. To važi i za zbirove od početka, jer je i svaki od njih zbir nekog dela.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Kraj je uključen.</b> Deo 2, 5 ima četiri broja, a ne tri.</li>
        <li><b>Početak na nuli.</b> „Zbir svega pre mesta 0“ ne sme da postane čitanje mesta −1.</li>
        <li><b>Negativni brojevi.</b> Zbirovi od početka ne rastu nužno. Oduzimanju to ne smeta, ali bi pretraga po njima bila pogrešna.</li></ul>`],
    ],
  };

  // ---------- 1. svako pitanje posebno ----------
  const perQuery = {
    id: "svako_posebno", tab: "1. Svako pitanje posebno", name: "Svako pitanje posebno", file: "per_query", technique: ["Brute force"], title: "Saberi deo, i ne pamti ništa", height: H,
    time: "O(n · q)", space: "O(1)",
    lead: "Konstruktor samo sačuva niz. Svaki poziv prođe kroz svoj deo i sabere ga, bez obzira na to šta je već bilo sabrano. Sa q je označen broj pitanja.",
    pro: "Bez pripreme i bez dodatne memorije; najbrže kad je pitanje samo jedno", con: "Dugi delovi koji se preklapaju sabiraju se svaki put iznova",
    why: [["Prednost", "Niz sme i da se menja: nema ničega što bi zastarelo."], ["Mana", "Deset hiljada pitanja nad deset hiljada brojeva je i do sto miliona sabiranja."]],
    frames(input) {
      const { nums, queries } = input, ans = answersOf(input), f = []; let reads = 0; const seen = nums.map(() => 0);
      const snap = (o) => f.push({ reads, seen: [...seen], ...o });
      snap({ given: 0, hl: ["NumArray { nums }"], say: "Konstruktor preuzme niz i odmah je gotov. Ceo posao ostaje za pitanja." });
      queries.forEach(([l, r], k) => {
        if (k === 0) for (let i = l; i <= r; i++) {
          reads++; seen[i]++;
          snap({ given: 0, q: k, part: [l, r], at: i, sum: total(nums, l, i), hl: i === l ? ["&self.nums[left as usize..=right as usize]"] : ["part.iter().sum()"], say: i === l ? `Pitanje ${l}, ${r}. Isečak obuhvata ${numbers(r - l + 1)}, a zbir kreće od nule. Prvi je ${show(nums[i])}.` : `Plus ${signed(nums[i])}, zbir je ${show(total(nums, l, i))}.` });
        }
        const again = k === 0 ? 0 : seen.slice(l, r + 1).filter(Boolean).length;
        if (k > 0) for (let i = l; i <= r; i++) { reads++; seen[i]++; }
        snap({ given: k + 1, q: k, part: [l, r], sum: ans[k], hl: k === 0 ? ["pub fn sum_range(&self, left: i32, right: i32) -> i32 {"] : ["part.iter().sum()"], say: k === 0 ? `Vraća se ${show(ans[k])}. Međuzbirovi se bacaju, i o ovom delu se ne pamti ništa.` : `Pitanje ${l}, ${r}: ispočetka još ${numbers(r - l + 1)}, zbir ${show(ans[k])}. ${again === 0 ? "Ove brojeve još niko nije čitao." : again === r - l + 1 ? (again === 1 ? "I taj broj je već čitan." : "Svi su već čitani za ranija pitanja.") : `Već ranije ${plural(again, "je čitan", "su čitana", "je čitano")} ${again}.`}` });
      });
      snap({ given: queries.length, done: true, answer: ans, hl: ["impl NumArray {"], say: `Odgovori su <b>${list(ans)}</b>. Pročitano je ${numbers(reads)} iz niza koji ih ima ${nums.length}. Taj broj raste sa svakim pitanjem, i ničim nije ograničen.` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length;
      return [...row(nums, (i) => (!f.part ? "idle" : i < f.part[0] || i > f.part[1] ? "dim" : f.at == null || i === f.at ? "active" : i < f.at ? "seen" : "idle")),
        label("rl", 24, SUMS + 22, "čitanja"), ...f.seen.map((c, i) => mark.cell("r" + i, X(i, n), SUMS, S, 30, c, { size: 15, state: c > 1 ? "compare" : c ? "seen" : "ghost" })),
        center("t", 222, f.sum == null ? `ukupno čitanja: ${f.reads}` : `zbir: ${show(f.sum)}`), ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Ideja", `<p>${concept("gruba-sila", "Gruba sila")}: tekst zadatka prepisan u kod. Zbir dela je zbir dela.</p>`],
      ["Zašto je tačno", `<p>Isečak ${code("&nums[left..=right]")} sadrži tačno brojeve od jednog do drugog kraja, svaki jednom. Jedina prilika za grešku je znak ${code("=")}: bez njega bi poslednji broj ispao.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · q)</b> za q pitanja. Kad su krajevi slučajni, deo u proseku pokriva trećinu niza. Za 10.000 brojeva i 10.000 pitanja to je oko 33 miliona sabiranja, a u najgorem slučaju, kad se uvek pita za ceo niz, sto miliona.</p>
        <p><b>Memorija, O(1)</b> pored samog niza.</p>`],
      ["Kada je ovo pravi izbor", `
        <ul><li><b>Pitanja je malo.</b> Priprema mora da pročita ceo niz, a jedno pitanje samo svoj deo.</li>
        <li><b>Niz se često menja.</b> Ovde izmena ne košta ništa.</li>
        <li><b>Delovi su uvek kratki.</b> Zbir dva-tri susedna broja ne traži nikakvu pripremu. Ipak, i tada je u merenju razlika dva zapisana broja bila brža, čim je pitanja mnogo.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as usize")} pretvara ${code("i32")} iz potpisa u tip za mesta u nizu. Za negativan broj bi dao ogromnu vrednost, i isečak bi prekinuo program. Zadatak garantuje da takvih poziva nema.</li>
        <li>${concept("isecak", "Isečak")} proveri granice jednom, a posle toga ${concept("sum-i-product", "sum")} ide bez provera, pa prevodilac sme da sabira po nekoliko brojeva odjednom. Zato je ovo za jedno pitanje brže nego što bi se očekivalo.</li>
        <li>${code("&self")}: pitanje ništa ne menja, pa više delova programa može da pita istovremeno.</li></ul>`],
    ],
  };

  // ---------- 2. svi odgovori ----------
  const TW = 50, TH = 28, TX = 150, TY = 104;
  const allPairs = {
    id: "svi_odgovori", tab: "2. Svi odgovori unapred", name: "Svi odgovori unapred", file: "all_pairs", technique: [], title: "Tabela sa zbirom svakog dela", height: 380,
    time: "O(n² + q)", space: "O(n²)",
    lead: "Kad se niz ne menja, ni odgovori se ne menjaju. Konstruktor izračuna zbir svakog mogućeg dela, a poziv samo pročita polje tabele.",
    pro: "Pitanje je jedno čitanje, i radi i za najmanji ili najveći broj dela", con: "Za 10.000 brojeva tabela ima 50 miliona polja, 200 MB",
    why: [["Prednost", "Odgovor se ne sastavlja, nego već postoji."], ["Mana", "Priprema i memorija rastu sa kvadratom, a zadatak postavi najviše 10.000 pitanja."]],
    frames(input) {
      const { nums, queries } = input, n = nums.length, ans = answersOf(input), f = [], size = n * (n + 1) / 2;
      f.push({ given: 0, filled: 0, hl: ["Vec::with_capacity(n * (n + 1) / 2)"], say: `Red je početak dela, a kolona kraj. Kraj ne može da bude pre početka, pa je popunjena samo gornja desna polovina: ${n} · ${n + 1} / 2 = ${size} ${plural(size, "polje", "polja", "polja")}.` });
      for (let r = 0; r < n; r++) f.push({ given: 0, filled: r + 1, row: 0, hl: ["answers.push(sum);"], say: r === 0 ? `Prvi red: svi delovi koji počinju na mestu 0. Najkraći je sam broj ${show(nums[0])}.` : r === 1 ? `Sledeći deo je prethodni i još jedan broj: ${show(nums[0])} + ${signed(nums[1])} = ${show(total(nums, 0, 1))}. Zato svako polje košta <b>jedno</b> sabiranje, a ne ceo prolaz.` : `Plus ${signed(nums[r])}: ${show(total(nums, 0, r))}.` });
      let filled = n;
      for (let l = 1; l < n; l++) { filled += n - l; f.push({ given: 0, filled, row: l, whole: true, hl: ["for left in 0..n {", "sum += x;"], say: l === 1 ? `Red 1: zbir se vraća na nulu i kreće od broja ${show(nums[1])}. Ovo su delovi koji počinju na mestu 1.` : `Red ${l}: još ${n - l} ${plural(n - l, "deo", "dela", "delova")}.` }); }
      queries.forEach(([l, r], k) => { const start = l * (2 * n + 1 - l) / 2; f.push({ given: k + 1, filled, q: k, hit: [l, r], hl: ["self.answers[row + (right - left)]"], say: k === 0 ? `Pitanje ${l}, ${r}: red ${l}, kolona ${r}, pročita se ${show(ans[k])}. U kodu su redovi spojeni u jedan niz, pa red ${l} počinje na mestu ${start}, a traženo polje je na mestu ${start} + ${r - l} = ${start + r - l}.` : `Pitanje ${l}, ${r}: mesto ${start + r - l}, odgovor ${show(ans[k])}.` }); });
      const used = new Set(queries.map(String)).size;
      f.push({ given: queries.length, filled, done: true, answer: ans, hl: ["let row = left * (2 * self.n + 1 - left) / 2;"], say: `Odgovori su <b>${list(ans)}</b>. Izračunato je ${size} ${plural(size, "zbir", "zbira", "zbirova")}, a pročitano ${used} ${plural(used, "različit", "različita", "različitih")}. ${size - used ? `Uzalud ${plural(size - used, "je urađen", "su urađena", "je urađeno")} ${size - used}, i sa dužinom niza to brzo postaje gore.` : "Ovde ništa nije urađeno uzalud, ali samo zato što je niz tako kratak."}` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, ans = answersOf(input), m = [label("nl", 24, 54, "nums"), label("tl", 24, 92, "kraj →")]; let k = 0;
      nums.forEach((v, i) => m.push(mark.cell("a" + i, TX + i * TW, 34, TW - 6, 32, show(v), { size: 15, state: f.row != null ? ((f.whole ? i >= f.row : i < f.filled && i >= f.row) ? "active" : "idle") : f.hit && i >= f.hit[0] && i <= f.hit[1] ? "active" : "idle" }), label("ci" + i, TX + i * TW + 22, 92, i, { anchor: "middle", size: 12 })));
      for (let l = 0; l < n; l++) {
        m.push(label("ri" + l, 24, TY + l * TH + 17, `početak ${l}`, { size: 12 }));
        for (let r = l; r < n; r++, k++) {
          const has = k < f.filled, hit = f.hit && f.hit[0] === l && f.hit[1] === r, fresh = f.row === l && (f.whole || r === f.filled - 1);
          m.push(mark.cell(`t${l}_${r}`, TX + r * TW, TY + l * TH, TW - 6, TH - 5, has ? show(total(nums, l, r)) : "", { size: 13, state: !has ? "ghost" : hit ? "found" : f.done && queries.some((q) => q[0] === l && q[1] === r) ? "found" : fresh ? "active" : f.done || f.hit ? "dim" : "seen" }));
        }
      }
      m.push(label("cl", 590, 54, queries.length ? "pitanja" : "nema pitanja"));
      queries.forEach(([l, r], i) => m.push(label("ql" + i, 590, 91 + i * 44, `${l}, ${r}`, { size: 14 }), mark.cell("q" + i, 640, 70 + i * 44, 84, 32, i < f.given ? show(ans[i]) : "", { size: 15, state: i >= f.given ? "ghost" : f.done || i === f.q ? "found" : "seen" })));
      return m;
    },
    article: [
      ["Ideja", `<p>Krajnost suprotna prvom rešenju: sav posao se obavi pre prvog pitanja. Mogućih pitanja ima konačno mnogo, pa se odgovori jednostavno popišu.</p>`],
      ["Zašto priprema nije kubna", `<p>Tabela ima oko n²/2 polja, a sabiranje svakog dela posebno bi bilo još oko n/3 puta skuplje. Ali deo sa istim početkom i krajem za jedno mesto dalje je prethodni deo i još jedan broj. Unutrašnja petlja zato samo produžava zbir.</p>`],
      ["Kako trougao staje u jedan niz", `
        <p>Redovi su sve kraći: n, n − 1, n − 2 i tako dalje. Kad se slože jedan za drugim, red ${code("left")} počinje iza zbira dužina svih redova iznad. To je zbir uzastopnih brojeva:</p>
        <pre>n + (n − 1) + … + (n − left + 1) = left · (2n + 1 − left) / 2</pre>
        <p>Vidi ${concept("gausov-zbir", "Arithmetic series")}. Puna kvadratna tabela bi bila prostija, i dvaput veća.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n² + q).</b> <b>Memorija, O(n²)</b>: za 10.000 brojeva tačno 50.005.000 polja po četiri bajta, dakle 200 MB. Za 1.000 brojeva je to 2 MB i radi sasvim lepo.</p>`],
      ["Kada ovo ima smisla", `<p>Kad se odgovor na deo ne može sastaviti od dva zapisana broja, a niz je kratak. Najveći broj u delu je takav: iz najvećeg od početka do dva mesta ne vidi se najveći između njih. Za duže nizove i to ima bolje rešenje, tabelu samo za delove čija je dužina stepen dvojke; vidi ${concept("udvostrucavanje", "Doubling")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("with-capacity", "with_capacity")} odmah uzme tačan broj polja. Bez toga bi se 200 MB pri rastu više puta kopiralo.</li>
        <li>U ${code("row + (right - left)")} se razlika računa posebno, jer je sigurno nenegativna.</li></ul>`],
    ],
  };

  // ---------- 3. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksi", tab: "3. Prefiksni zbirovi", name: "Prefiksni zbirovi", file: "prefix", best: true, technique: ["Prefix sums"], title: "Na svakoj granici zbir svega levo", height: H,
    time: "O(n + q)", space: "O(n)",
    lead: "Konstruktor jednim prolazom zapiše zbir od početka do svake granice. Svaki poziv pročita dva zapisana broja i oduzme ih.",
    pro: "Pitanje su dva čitanja i jedno oduzimanje, ma koliko deo bio dug", con: "Čim se jedan broj promeni, svi zbirovi iza njega su pogrešni",
    why: [["Zašto je izabrano", "Jedino uz linearnu pripremu odgovara za isto vreme na svako pitanje."], ["Ključ", "Zajednički početak se oduzimanjem poništi."]],
    frames(input) {
      const { nums, queries } = input, n = nums.length, ans = answersOf(input), f = [], sums = [0];
      const snap = (o) => f.push({ sums: [...sums], ...o });
      snap({ given: 0, at: 0, hl: ["sums.push(0);"], say: `Prvi zapis je 0: zbir nula brojeva. Izgleda suvišno, ali zahvaljujući njemu pitanje koje počinje na mestu 0 neće biti poseban slučaj.` });
      nums.forEach((x, i) => { const before = sums.at(-1); sums.push(before + x); snap({ given: 0, at: i + 1, from: i, hl: ["sum += x;", "sums.push(sum);"], say: i === 0 ? `Iza prvog broja: 0 + ${signed(x)} = ${show(sums.at(-1))}. Zapis stoji na granici, <b>između</b> brojeva, i pokriva sve levo od nje.` : `${show(before)} + ${signed(x)} = ${show(sums.at(-1))}.${x < 0 && !nums.slice(0, i).some((v) => v < 0) ? " Broj je negativan, pa je zbir opao. To ne smeta." : i === n - 1 ? ` Zapisa je ${n + 1}, a brojeva ${n}. Priprema je gotova.` : ""}` }); });
      queries.forEach(([l, r], k) => {
        if (k === 0) snap({ given: 0, q: k, cover: [0, r], ends: [null, r + 1], text: `${show(sums[r + 1])} − ?`, hl: ["let through = self.sums[right as usize + 1];"], say: `Pitanje ${l}, ${r}. Prvo zapis iza mesta ${r}, dakle na granici ${r + 1}: ${show(sums[r + 1])}. U njemu su svi brojevi od početka do kraja dela.` });
        snap({ given: k + 1, q: k, part: [l, r], ends: [l, r + 1], text: `${show(sums[r + 1])} − ${signed(sums[l])} = ${show(ans[k])}`, hl: k === 0 ? ["let before = self.sums[left as usize];", "through - before"] : ["through - before"], say: k === 0 ? (l === 0 ? `Ispred mesta 0 nema ničega, i zapis to kaže: 0. Isto oduzimanje, bez ijednog uslova, daje ${show(ans[k])}.` : `Zatim zapis ispred mesta ${l}: ${show(sums[l])}. To je višak, i oduzima se. Ostaje ${show(ans[k])}, zbir dela koji nije ni pogledan.`) : `Pitanje ${l}, ${r}: ${show(sums[r + 1])} − ${signed(sums[l])} = ${show(ans[k])}.${l === r ? " Razlika dva susedna zapisa je sam broj." : l === 0 ? " Oduzima se nula sa početka." : ""}` });
      });
      snap({ given: queries.length, done: true, answer: ans, hl: ["NumArray { sums }"], say: `Odgovori su <b>${list(ans)}</b>. Priprema je pročitala ${numbers(n)}, a svako pitanje dva zapisa. Sam niz više nije ni sačuvan, jer se svaki njegov broj dobija kao razlika suseda.` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, values = Array.from({ length: n + 1 }, (_, i) => f.sums[i] ?? null);
      return [...row(nums, (i) => (f.from != null ? (i === f.from ? "active" : i < f.from ? "seen" : "idle") : f.part ? (i >= f.part[0] && i <= f.part[1] ? "found" : i < f.part[0] ? "compare" : "dim") : f.cover ? (i <= f.cover[1] ? "active" : "dim") : f.done ? "ghost" : "idle")),
        label("sl", 24, SUMS + 22, "sums"), ...borders(values, n, (i) => (f.ends ? (i === f.ends[1] ? "active" : i === f.ends[0] ? "compare" : "seen") : i === f.at ? "active" : f.from === i ? "compare" : "seen")),
        ...values.map((_, i) => label("bi" + i, edge(i, n), SUMS + 50, i, { anchor: "middle", size: 12 })),
        ...(f.text ? [center("t", 236, f.text)] : []), ...calls(queries, answersOf(input), f)];
    },
    article: [
      ["Ideja", `
        <p>${code("sums[k]")} je zbir prvih k brojeva. Deo od ${code("left")} do ${code("right")} su prvih ${code("right + 1")} brojeva, bez prvih ${code("left")}. Vidi ${concept("prefiksni-zbirovi", "Prefix sums")}, a isti postupak kao samostalan algoritam, sa spiskom pitanja poznatim unapred, je na stranici <a href="../../algorithms/prefix_sums/index.html">Prefix sums</a>.</p>`],
      ["Zašto je tačno", `<p>U ${code("sums[right + 1]")} su brojevi od 0 do ${code("right")}, svaki jednom. U ${code("sums[left]")} su brojevi od 0 do ${code("left − 1")}, svaki jednom, i svi su i u prvom zbiru. Posle oduzimanja ostaju tačno oni od ${code("left")} do ${code("right")}. Znak brojeva nigde nije korišćen.</p>`],
      ["Zašto nula na početku", `
        <p>Često se zapisuje zbir <i>zaključno sa</i> mestom i. Tada zapisa ima n, a pitanje postaje:</p>
        <pre>if left == 0 { sums[right] } else { sums[right] - sums[left - 1] }</pre>
        <p>Radi, ali ima uslov koji se lako zaboravi, a greška se vidi samo kad deo počinje od nule. Jedan broj više u memoriji ga uklanja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + q)</b>: jedan prolaz u konstruktoru i O(1) po pitanju. Za 10.000 brojeva i 10.000 pitanja to je 10.000 sabiranja i 10.000 oduzimanja. <b>Memorija, O(n)</b>: ${code("n + 1")} brojeva, za najduži niz oko 40 KB. Dodatno je zapravo samo jedan broj, jer se original ne čuva.</p>`],
      ["Kada ne radi", `
        <ul><li><b>Niz se menja.</b> Izmena na mestu 0 kvari svih n zapisa. Za to postoje ${concept("fenvikovo-stablo", "Fenvikovo")} i ${concept("segmentno-stablo", "segmentno stablo")}, sa O(log n) i za izmenu i za pitanje; vidi <a href="../leetcode_0307_range_sum_query_mutable/index.html">zadatak 307</a>.</li>
        <li><b>Operacija se ne može poništiti.</b> Za najveći ili najmanji broj u delu ovo ne važi.</li>
        <li><b>Decimalni brojevi.</b> Razlika dva velika, bliska zbira gubi tačnost.</li></ul>`],
      ["Prekoračenje", `<p>Zapis od početka može da bude mnogo veći od traženog zbira. Ovde ne prelazi milijardu, pa je ${code("i32")} dovoljan. U svom programu, gde granice nisu date, uzmi ${code("i64")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Zbir se vodi u posebnoj promenljivoj ${code("sum")}, a ne čita se ponovo iz niza kao ${code("sums[i]")}. Tako jedan korak ne čeka da se prethodni upiše u memoriju.</li>
        <li>${code("for x in nums")} troši niz: struktura ga ne čuva, pa se njegova memorija oslobodi na kraju konstruktora.</li>
        <li>${code("right as usize + 1")} se čita kao ${code("(right as usize) + 1")}, jer ${code("as")} vezuje jače od sabiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 303, title: "Range Sum Query - Immutable", difficulty: "Lako", url: "https://leetcode.com/problems/range-sum-query-immutable/",
    meta: {
      date: "2026-12-25",
      card: "zbir-dela-niza",
      summary: "Struktura nad nizom koji se ne menja: zbir bilo kog dela, u mnogo poziva.",
      topics: ["Array"],
      techniques: ["Brute force", "Prefix sums"],
      structures: ["Vec"],
      rust: ["impl and methods", "Slice", "sum and product", "with_capacity"],
    },
    input: {
      fields: [{ id: "v", label: "nums", size: 28 }, { id: "q", label: "pitanja (left-right)", size: 24 }],
      presets: [
        { label: "Preklopljena pitanja", values: { v: "4, -2, 7, 1, -6, 3, 5", q: "1-5, 0-3, 4-4, 2-6" } },
        { label: "LeetCode primer", values: { v: "-2, 0, 3, -5, 2, -1", q: "0-2, 2-5, 0-5" } },
        { label: "Svi od početka", values: { v: "5, 1, 4, 2", q: "0-0, 0-1, 0-3" } },
        { label: "Zbirovi padaju", values: { v: "-3, -1, -4, -1, -5", q: "1-3, 0-4" } },
        { label: "Jedan broj", values: { v: "8", q: "0-0" } },
      ],
      parse(q) {
        const parts = q.v.replace(/−/g, "-").split(/[\s,]+/).filter(Boolean), nums = parts.map((s) => Number(s) || 0);
        if (!nums.length || nums.length > MAX_N || parts.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > TOP)) throw new Error(`nums: za prikaz od 1 do ${MAX_N} celih brojeva, od −${TOP} do ${TOP}.`);
        const items = q.q.replace(/[−–]/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_Q) throw new Error(`pitanja: od 1 do ${MAX_Q}, razdvojenih zarezom.`);
        const queries = items.map((s) => { const m = /^(\d+)\s*-\s*(\d+)$/.exec(s); if (!m || +m[1] > +m[2] || +m[2] >= nums.length) throw new Error(`pitanja: „${LC.esc(s)}“ nije oblika left-right, sa left ≤ right ≤ ${nums.length - 1}.`); return [+m[1], +m[2]]; });
        return { nums, queries };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), top = 1 + r(TOP);
        return { nums: Array.from({ length: n }, () => r(2 * top + 1) - top), queries: Array.from({ length: 1 + r(MAX_Q) }, () => [r(n), r(n)].sort((a, b) => a - b)) };
      },
      /** Nezavisno od scena: isečak pa sabiranje. */
      valid: ({ nums, queries }, got) => got.length === queries.length && queries.every(([l, r], k) => nums.slice(l, r + 1).reduce((a, b) => a + b, 0) === got[k]),
    },
    scenes: [task, perQuery, allPairs, prefix],
    compare: {
      nLabel: "dužina niza",
      layouts: [["many", "10.000 pitanja, slučajni krajevi"], ["short", "10.000 pitanja, najviše četiri broja"], ["one", "samo jedno pitanje"]],
      benchNote: "Vreme je za ceo život strukture: priprema, sva pitanja i oslobađanje. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugi niz i druga pitanja. Tabela svih odgovora za 10.000 brojeva traži 200 MB i nije merena.",
      verdictTitle: "Izabrano: prefiksni zbirovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const big = at("many", 10000), mid = at("many", 1000), one = at("one", 10000), s = at("short", 10000), o1 = at("one", 1000);
        const even = Math.ceil(one.prefix / (big.per_query / 10000));
        const names = { per_query: "svako posebno", all_pairs: "svi odgovori" }, kinds = { many: "mnogo pitanja", short: "kratki delovi", one: "jedno pitanje" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.prefix * 0.95).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.prefix)}`)));
        return `<p>Linearna priprema i O(1) po pitanju. Za najduži niz i 10.000 pitanja sve zajedno traje ${t(big.prefix)}.</p>
        <ul><li><b>Zašto ne svako posebno:</b> za isti posao mu treba ${t(big.per_query)}, dakle ${x(big.per_query, big.prefix)} puta više. Čak i kad delovi imaju najviše četiri broja, traje ${t(s.per_query)} prema ${t(s.prefix)}.</li>
        <li><b>Zašto ne svi odgovori:</b> pitanje mu nije brže, a priprema jeste skuplja. Za 1.000 brojeva i 10.000 pitanja ukupno ${t(mid.all_pairs)} prema ${t(mid.prefix)}. Za 10.000 brojeva bi uzeo 200 MB.</li>
        <li><b>Od koliko pitanja se priprema isplati:</b> za 10.000 brojeva traje kao oko ${num(even)} ${plural(even, "pitanje", "pitanja", "pitanja")} sa slučajnim krajevima.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.${one.per_query < one.prefix ? ` Za jedno pitanje priprema pročita ceo niz, a pitanje samo svoj deo: na 1.000 brojeva je sabiranje ${x(o1.prefix, o1.per_query)} puta brže.` : ""}</li></ul>`;
      },
      article: [
        ["Kada se plaća", `
          <table><thead><tr><th>rešenje</th><th>priprema</th><th>jedno pitanje</th><th>memorija</th><th>izmena jednog broja</th></tr></thead><tbody>
          <tr><td>svako posebno</td><td>O(1)</td><td>O(n)</td><td>O(1)</td><td>O(1)</td></tr>
          <tr><td>svi odgovori</td><td>O(n²)</td><td>O(1)</td><td>O(n²)</td><td>O(n²)</td></tr>
          <tr><td>prefiksni zbirovi</td><td>O(n)</td><td>O(1)</td><td>O(n)</td><td>O(n)</td></tr></tbody></table>
          <p>Poslednja kolona nije deo ovog zadatka, ali odlučuje u stvarnom programu. Dok se podaci samo čitaju, treći red je najbolji u svemu što je važno.</p>`],
        ["Gde se ovo sreće", `
          <ul><li><b>Promet između dva datuma</b>, nad danima koji su zaključeni i više se ne menjaju.</li>
          <li><b>Dužina puta</b> između dve stanice, ili trajanje dela snimka.</li>
          <li><b>Položaj reda u spisku</b> čiji redovi imaju različite visine: zbir visina svih iznad.</li></ul>
          <p>Ako se podaci samo dopisuju na kraj, i dalje radi: novi zapis je poslednji zbir plus novi broj.</p>`],
        ["U dve dimenzije", `<p>Isto pitanje nad tabelom, za zbir pravougaonika, je ${problem("0304", "range_sum_query_2d_immutable", "uglovi", "zadatak 304")}. Umesto dva zapisa čitaju se četiri.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zbirovi upisani preko samog niza.</b> Isto rešenje, bez zauzimanja nove memorije. Bez početne nule vraća uslov za ${code("left = 0")}, a dobitak je samo u konstruktoru.</li>
          <li><b>Pamćenje već datih odgovora</b> u mapi. Pomaže samo kad se ista pitanja ponavljaju, a najgori slučaj je isti kao kod prvog rešenja.</li>
          <li><b>Zbirovi po blokovima, Fenvikovo i segmentno stablo.</b> Pitanje im je sporije nego ovde. Vrede tek kad se niz menja.</li></ul>`],
      ],
    },
  });
})();
