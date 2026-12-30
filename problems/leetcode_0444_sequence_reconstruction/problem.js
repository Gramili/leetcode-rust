// Sequence Reconstruction: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const list = (xs) => `[${xs.join(", ")}]`;
  const MAX_N = 7, MAX_S = 5;

  // ---------- račun ----------
  /** Prvi korak ulevo: niz r, član k stoji u nums pre člana k - 1. */
  function clash({ nums, seqs }) {
    for (let r = 0; r < seqs.length; r++) for (let k = 1; k < seqs[r].length; k++) if (nums.indexOf(seqs[r][k]) < nums.indexOf(seqs[r][k - 1])) return { r, k };
    return null;
  }
  /** Redni brojevi nizova u kojima a i b stoje jedan do drugog, tim redom. */
  const holders = ({ seqs }, a, b) => range(seqs.length).filter((r) => seqs[r].some((x, k) => x === a && seqs[r][k + 1] === b));
  const swapped = (nums, i) => { const out = [...nums]; [out[i], out[i + 1]] = [out[i + 1], out[i]]; return out; };
  const unnamed = ({ nums, seqs }) => nums.filter((x) => !seqs.some((s) => s.includes(x)));
  const openPairs = (input) => range(input.nums.length - 1).filter((i) => !holders(input, input.nums[i], input.nums[i + 1]).length);

  // ---------- crtanje ----------
  // Kolona -1 je zamišljen početak; koristi je samo treće rešenje.
  const CW = 78, LEFT = 122, CELL = 46, X = (c) => LEFT + (c + 1) * CW, mid = (c) => X(c) + CELL / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Gornji red: jedan redosled. `key` polja je broj, pa se pri zameni polja zaista premeste. */
  const top = (order, look = () => "idle", name = "nums", y = 40) => [label("tn", 20, y + 25, name), ...order.map((x, c) => mark.cell("n" + x, X(c), y, CELL, 38, x, { size: 19, state: look(x, c) }))];
  /**
   * Nizovi, svaki u svom redu, a svaki broj u koloni u kojoj stoji u redosledu iznad. Korak udesno je
   * strelica, a korak ulevo luk ispod reda.
   */
  function rows(seqs, order, { y = 116, gap = 52, cell = () => "idle", step = () => "seen", steps = true, names = () => "idle" } = {}) {
    const col = (x) => order.indexOf(x), out = [];
    seqs.forEach((s, r) => {
      const t = y + r * gap, m = t + 16;
      out.push(mark.text("rn" + r, 20, m + 5, `niz ${r + 1}`, { size: 14, cls: names(r) === "idle" ? "label" : "strong" }));
      if (steps) s.slice(1).forEach((x, k) => {
        const a = col(s[k]), b = col(x), state = step(r, k + 1), between = s.some((z) => col(z) > Math.min(a, b) && col(z) < Math.max(a, b));
        if (b < a) out.push(mark.arc(`s${r}_${k + 1}`, mid(a), mid(b), t + 35, { lift: -13, state }));
        else if (between) out.push(mark.arc(`s${r}_${k + 1}`, mid(a), mid(b), t - 3, { lift: 13, state }));
        else out.push(mark.link(`s${r}_${k + 1}`, X(a) + CELL + 2, m, X(b) - 3, m, { arrow: true, state }));
      });
      s.forEach((x) => out.push(mark.cell(`c${r}_${x}`, X(col(x)), t, CELL, 32, x, { size: 16, state: cell(r, x) })));
    });
    return out;
  }
  const both = (a, b) => (r, x) => (x === a || x === b ? "active" : "idle");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Da li iz delova sledi samo jedan redosled", height: 410,
    lead: "Dat je redosled <code>nums</code> i nekoliko nizova izvučenih iz njega. Da li je <code>nums</code> <b>jedini najkraći</b> niz koji ih sve sadrži, uz dozvoljeno preskakanje?",
    frames(input) {
      const { nums, seqs } = input, n = nums.length, f = [], bad = clash(input), open = openPairs(input), none = unnamed(input);
      f.push({ order: nums, steps: false, say: `Gore je ${code("nums")}, a ispod ${seqs.length === 1 ? "je jedini zadat niz" : `su zadati nizovi, ukupno ${seqs.length}`}. Svaki broj je upisan u kolonu u kojoj stoji u ${code("nums")}, pa praznina znači da je nešto preskočeno.` });
      if (seqs.some((s) => s.length > 1)) f.push({ order: nums, say: `Svaki niz kaže samo jedno: kojim redom idu <b>njegovi</b> brojevi. Korak u nizu je strelica od ranijeg ka kasnijem.${bad ? "" : ` Sve strelice idu udesno, dakle ${code("nums")} poštuje svaki niz. Ostaje pitanje da li to uspeva još nekome.`}` });
      if (bad) {
        const [a, b] = [seqs[bad.r][bad.k - 1], seqs[bad.r][bad.k]];
        f.push({ order: nums, hot: [a, b], step: [bad.r, bad.k], bad: true, answer: false, note: `niz ${bad.r + 1} traži ${a} pre ${b}`, say: `Niz ${bad.r + 1} ima ${a} pre ${b}, a u ${code("nums")} je obrnuto: strelica ide ulevo. ${code("nums")} zato taj niz i ne sadrži. Odgovor je <b>false</b>. Novija verzija zadatka ovakav ulaz ne daje.` });
        return f;
      }
      if (none.length) {
        f.push({ order: nums, hot: none, bad: true, answer: false, note: `${none.length === 1 ? "broj" : "brojevi"} bez ijednog niza: ${none.join(", ")}`, say: `${none.length === 1 ? `Broj ${none[0]} nije` : `Brojevi ${join(none)} nisu`} ni u jednom nizu. Najkraći niz koji sadrži sve zadate ${none.length === 1 ? "ga zato i nema" : "ih zato i nema"}, a ${code("nums")} ima. Odgovor je <b>false</b>.` });
        return f;
      }
      if (n === 1) { f.push({ order: nums, done: true, answer: true, note: "jedan broj, jedan redosled", say: "Sa samo jednim brojem nema šta da se zameni. Odgovor je <b>true</b>." }); return f; }
      if (open.length) {
        const i = open[0], [a, b] = [nums[i], nums[i + 1]], other = swapped(nums, i);
        f.push({ order: nums, hot: [a, b], note: `${a} i ${b}: nijedan niz ih nema oba`, say: `Brojevi ${a} i ${b} su susedi u ${code("nums")}, a nijedan niz ne sadrži oba. O njihovom međusobnom redu dakle niko ništa ne kaže.` });
        f.push({ order: other, hot: [a, b], other: true, bad: true, answer: false, note: `i ${other.join(", ")} je dobro`, say: `Kad zamene mesta, <b>sve strelice i dalje idu udesno</b>. Niz ${list(other)} je jednako kratak i takođe sadrži sve zadate, pa ${code("nums")} nije jedini. Odgovor je <b>false</b>.` });
        return f;
      }
      const jump = seqs.flatMap((s, r) => s.slice(1).map((x, k) => [r, k + 1, s[k], x])).find(([, , a, b]) => nums.indexOf(b) > nums.indexOf(a) + 1);
      if (jump) f.push({ order: nums, step: [jump[0], jump[1]], hot: [jump[2], jump[3]], note: `${jump[2]} → ${jump[3]} preskače ${join(nums.slice(nums.indexOf(jump[2]) + 1, nums.indexOf(jump[3])))}`, say: `Nisu sve strelice jednako korisne. Ona od ${jump[2]} do ${jump[3]} u nizu ${jump[0] + 1} preskače ono između. Ne govori gde je preskočeno, pa sama <b>ne učvršćuje nijedno susedstvo</b>.` });
      const h = holders(input, nums[0], nums[1])[0], k = seqs[h].indexOf(nums[1]);
      f.push({ order: swapped(nums, 0), hot: [nums[0], nums[1]], step: [h, k], other: true, note: `niz ${h + 1} ne dozvoljava zamenu`, say: `Pokušaj da se ${nums[0]} i ${nums[1]} zamene: strelica ${nums[0]} → ${nums[1]} u nizu ${h + 1} tada ide ulevo. Taj niz ih <b>drži</b> u zadatom redu.` });
      f.push({ order: nums, held: true, done: true, answer: true, note: "svaka dva suseda neko drži", say: `Isto važi za ${n === 2 ? "jedini par" : "svaka dva suseda"}: uvek postoji niz u kom su i oni jedan do drugog (zelene strelice). Ako prvi mora pre drugog, drugi pre trećeg i tako redom, slobode više nema. Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { nums, seqs }) {
      const hot = f.hot ?? [], tight = (r, k) => nums.indexOf(seqs[r][k]) === nums.indexOf(seqs[r][k - 1]) + 1;
      return [...top(f.order, (x) => (f.done ? "found" : hot.includes(x) ? (f.bad ? "compare" : "active") : "idle"), f.other ? "zamenjeno" : "nums"),
        ...rows(seqs, f.order, { steps: f.steps !== false, cell: (r, x) => (hot.includes(x) && (!f.step || f.step[0] === r) ? "active" : "idle"), step: (r, k) => (f.step && f.step[0] === r && f.step[1] === k ? "compare" : f.held && tight(r, k) ? "found" : "seen") }),
        ...(f.note ? [center("note", 396, f.note)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Neko je redosled ${code("nums")} pocepao na delove, a iz delova usput izgubio neke brojeve. Da li se iz onoga što je ostalo može pouzdano sastaviti baš ${code("nums")}, i ništa drugo?</p>
        <pre>nums = [1,2,3], sequences = [[1,2],[1,3]]        -> false
nums = [1,2,3], sequences = [[1,2]]              -> false
nums = [1,2,3], sequences = [[1,2],[1,3],[2,3]]  -> true</pre>
        <p>U prvom su mogući i [1, 2, 3] i [1, 3, 2]. U drugom je dovoljno kratko [1, 2], jer 3 niko ne pominje.</p>`],
      ["Ključno zapažanje", `
        <p><b>Redosled je jedini tačno kad svaka dva suseda iz nums stoje jedan do drugog i u nekom nizu.</b> Važe oba smera.</p>
        <p><b>Potrebno je.</b> Neka su a i b susedi u ${code("nums")}, a nijedan niz ih nema jedan do drugog. Tada nijedan nema ni oba. Kad bi ih imao, između njih bi stajalo još nešto. To nešto bi i u ${code("nums")} moralo da bude između a i b, a tamo nema mesta. Znači da a i b smeju da zamene mesta: odnos svakog drugog para ostaje isti, pa je i novi niz ispravan i jednako kratak.</p>
        <p><b>Dovoljno je.</b> Ako za svaka dva suseda postoji takav niz, u svakom ispravnom redosledu prvi broj stoji pre drugog, drugi pre trećeg, i tako do kraja. Takav redosled je samo jedan.</p>`],
      ["Otkud „najkraći“", `
        <p>Svaki broj koji se pominje mora da bude u rezultatu, pa kraći niz od n ne postoji kad se pominju svi. Niz dužine n tada ima svaki broj tačno jednom. Pitanje o najkraćem nizu se zato svodi na pitanje o redosledu: da li je ${concept("topolosko-sortiranje", "topološki redosled")} samo jedan.</p>
        <p>Ako neki broj nije ni u jednom nizu, najkraći rezultat ga nema, i odgovor je false. To ne traži posebnu proveru: takvog broja nema ni u jednom paru suseda.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>${code("nums")} je permutacija brojeva od 1 do n, a n je do 10.000.</li>
        <li>Nizova je do 10.000, svi su različiti, i zajedno imaju do 100.000 članova. Ispod se taj zbir zove L.</li>
        <li>Novija verzija garantuje i da je svaki niz podniz od ${code("nums")}. <b>Starija nije</b>, pa je tu moglo da stoji i [2, 1] za ${code("nums")} = [1, 2].</li></ul>
        <p>Rešenja na stranici vraćaju false i za nizove koji se ne slažu sa ${code("nums")}. Pretpostavljeno je da nijedan niz nije prazan i da su svi brojevi od 1 do n.</p>`],
      ["Zamke", `
        <ul><li><b>Isti par više puta.</b> Različiti nizovi smeju da imaju isti par suseda. Ko broji parove bez pamćenja, proglasi da su svi tu, a jedan fali.</li>
        <li><b>Preskakanje.</b> Par 1, 3 u nizu [1, 3] nije par suseda iz [1, 2, 3], i ne govori ništa o broju 2.</li>
        <li><b>Jedan broj.</b> Nema nijednog para, a odgovor je true.</li></ul>`],
    ],
  };

  // ---------- 1. pokušaj zamene ----------
  const swap = {
    id: "zamena", tab: "1. Pokušaj zamene", name: "Pokušaj zamene", file: "swap_neighbors", technique: ["Brute force"], title: "Mogu li dva suseda da zamene mesta?", height: 420,
    time: "O(n · L)", space: "O(1)",
    lead: "Prvo se proveri da li se svaki niz slaže sa <code>nums</code>. Zatim se za svaka dva suseda traži niz koji im ne da da se zamene. Ako takvog nema, redosled nije jedini.",
    pro: "Kratko, bez ijednog niza sa strane; sledi pravo iz dokaza", con: "Za svaki par iznova čita nizove od početka",
    why: [["Prednost", "Za tri broja je u merenju najbrže, jer ništa ne zauzima."], ["Mana", "Za 10.000 brojeva i 100.000 članova to ume da bude milijarda koraka."]],
    frames(input) {
      const { nums, seqs } = input, n = nums.length, bad = clash(input), f = [];
      let looked = 0;
      f.push({ order: nums, looked, hl: ["let mut rest = long.iter();"], say: `Obe provere koriste istu pomoćnu funkciju: da li se članovi kraćeg niza nalaze u dužem, istim redom.` });
      const VALID = "let valid = sequences.iter().all(|seq| in_order(seq, &nums));";
      if (bad) {
        const [a, b] = [seqs[bad.r][bad.k - 1], seqs[bad.r][bad.k]];
        looked = bad.r + 1;
        f.push({ order: nums, looked, step: [bad.r, bad.k], hot: [a, b], answer: false, hl: [VALID], note: `niz ${bad.r + 1} se ne slaže`, say: `Niz ${bad.r + 1}: posle ${a} treba naći ${b}, a u ${code("nums")} ga desno od ${a} nema. Parovi se zato i ne gledaju, i vraća se <b>false</b>.` });
        return f;
      }
      looked = seqs.length;
      f.push({ order: nums, looked, fine: true, hl: [VALID], note: "svi nizovi se slažu", say: `${seqs.length === 1 ? "Niz se slaže" : "Svaki niz se slaže"} sa ${code("nums")}: sve strelice idu udesno. Znači da je ${code("nums")} <b>jedan</b> ispravan redosled. Da li je i jedini, odlučuju parovi suseda.` });
      const ANY = "valid && pairs.all(|pair| sequences.iter().any(|seq| in_order(pair, seq)))";
      for (let i = 0; i + 1 < n; i++) {
        const [a, b] = [nums[i], nums[i + 1]], h = holders(input, a, b);
        looked += h.length ? h[0] + 1 : seqs.length;
        if (!h.length) {
          f.push({ order: swapped(nums, i), looked, hot: [a, b], free: true, answer: false, hl: [ANY], note: `${a} i ${b} smeju da se zamene`, say: `Zameni ${a} i ${b}. ${seqs.length === 1 ? "Niz nema" : `Pregledani su svi nizovi i nijedan nema`} oba, pa zamena ne kvari nijednu strelicu. Redosled ${list(swapped(nums, i))} je takođe ispravan: <b>false</b>.${i + 2 < n ? " Ostali parovi se ne gledaju." : ""}` });
          return f;
        }
        f.push({ order: swapped(nums, i), looked, hot: [a, b], step: [h[0], seqs[h[0]].indexOf(b)], hl: [ANY], note: `niz ${h[0] + 1} drži ${a} pre ${b}`, say: i === 0 ? `Zameni ${a} i ${b}. ${h[0] ? `Nizovi se gledaju redom, i tek niz ${h[0] + 1}` : "Već prvi niz"} ima oba, i njegova strelica bi išla ulevo. Zamena nije dozvoljena, i dalje se ne traži.` : `Zameni ${a} i ${b}: smeta niz ${h[0] + 1}.${h[0] ? ` Pre njega ${h[0] === 1 ? "je uzalud pročitan jedan niz" : `su uzalud pročitana ${h[0]} niza`}.` : ""}` });
      }
      f.push({ order: nums, looked, done: true, answer: true, hl: ["let mut pairs = nums.windows(2);"], note: "nijedna zamena nije moguća", say: `${n === 1 ? "Nema nijednog para suseda, pa ni zamene." : n === 2 ? "Jedini par ne može da se zameni." : "Nijedna dva suseda ne mogu da se zamene."} Odgovor je <b>true</b>. Nizovi su otvarani ${looked} ${plural(looked, "put", "puta", "puta")}, a ima ih ${seqs.length}.` });
      return f;
    },
    draw(f, { nums, seqs }) {
      const hot = f.hot ?? [];
      return [...top(f.order, (x) => (f.done ? "found" : hot.includes(x) ? (f.free ? "compare" : "active") : "idle"), f.order.join() === nums.join() ? "nums" : "zamenjeno"),
        ...rows(seqs, f.order, { cell: f.step ? (r, x) => (r === f.step[0] && hot.includes(x) ? "active" : "idle") : both(...hot), step: (r, k) => (f.step && f.step[0] === r && f.step[1] === k ? "compare" : f.fine || f.done ? "found" : "seen") }),
        ...(f.note ? [mark.text("note", 300, 402, f.note, { anchor: "middle", cls: "strong", size: 17 })] : []), label("cnt", 740, 402, `otvorenih nizova: ${f.looked}`, { anchor: "end" })];
    },
    article: [
      ["Ideja", `
        <p>Da bi se pokazalo da redosled nije jedini, dovoljno je naći još jedan. Najmanja moguća izmena je zamena dva suseda, i ispostavlja se da je <b>dovoljno isprobati samo takve</b>: ako nijedna ne prolazi, ne prolazi nijedna druga izmena.</p>
        <p>Redosleda svih n brojeva ima n!, a zamena suseda samo n − 1.</p>`],
      ["Zašto je tačno", `
        <p>Zamena suseda a i b menja samo njihov međusobni red. Zato je može sprečiti samo niz koji sadrži oba. Ako za svaki par postoji takav niz, u svakom ispravnom redosledu svaki broj iz ${code("nums")} stoji pre svog sledećeg, a to ispunjava samo ${code("nums")}.</p>`],
      ["Zašto je potrebna i prva provera", `
        <p>Za ${code("nums")} = [1, 2] i nizove [1, 2] i [2, 1] jedini par ima niz koji ga drži, a ipak je odgovor false: drugi niz traži suprotno. Uz garanciju iz novije verzije ovaj korak može da se izostavi.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · L).</b> Za svaki od n − 1 parova se u najgorem slučaju pročitaju svi nizovi, dakle L članova. Prva provera za svaki niz pređe najviše ceo ${code("nums")}, a nizova nema više od L. <b>Memorija, O(1).</b></p>
        <p>Kad je odgovor true, traženje u proseku stane na pola, a to je i dalje isti red veličine.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("any-i-all", "any")} na iteratoru pročita članove do prvog pogotka i <b>ostavi iterator tu</b>. Sledeći poziv nastavlja odatle, pa je redosled usput proveren. Isti oblik je u zadatku ${problem("0392", "is_subsequence", "Is Subsequence")}.</li>
        <li>${concept("windows", "windows(2)")} daje parove suseda kao isečke, pa ${code("pair")} može pravo u ${code("in_order")}.</li>
        <li>${code("valid && …")} ne računa desnu stranu kad je leva netačna.</li></ul>`],
    ],
  };

  // ---------- 2. Kanov algoritam ----------
  const NY = 134, NH = 42;
  const strip = (key, y, name, items, empty) => [label("l" + key, 20, y + 21, name), ...(items.length ? items.map(([x, state], i) => mark.cell(key + x, X(0) + i * 54, y, CELL, 32, x, { size: 16, state })) : [label("e" + key, X(0), y + 21, empty, { size: 13 })])];
  const kahn = {
    id: "kan", tab: "2. Kanov algoritam", name: "Kanov algoritam", file: "kahn", technique: ["Kahn's algorithm"], title: "U svakom trenutku sme da bude slobodan samo jedan", height: 400,
    time: "O(n + L)", space: "O(n + L)",
    lead: "Uz svaki broj stoji koliko strelica ulazi u njega. Slobodan je onaj u koga ne ulazi nijedna. Ako su u nekom trenutku slobodna dva, svejedno je koji ide prvi, i redosled nije jedini.",
    pro: "Ne mora ni da zna nums: isti postupak sam nađe redosled i kaže da li je jedini", con: "Pravi ceo graf, a ovde je redosled već poznat",
    why: [["Prednost", "Radi i kad redosled tek treba naći."], ["Mana", "Nizove čita dvaput, a strelice još jednom, i to na preskok po memoriji."]],
    frames(input) {
      const { nums, seqs } = input, n = nums.length, arrows = seqs.flatMap((s) => s.slice(1).map((x, k) => [s[k], x])), waiting = Object.fromEntries(nums.map((x) => [x, arrows.filter((e) => e[1] === x).length])), f = [], order = [];
      let free = [], told = false;
      const snap = (o) => f.push({ waiting: { ...waiting }, free: [...free], order: [...order], ...o });
      const twice = arrows.find((e, i) => arrows.findIndex((d) => d.join() === e.join()) < i);
      snap({ hl: ["waiting[pair[1] as usize] += 1;"], say: arrows.length ? `Svaki korak u nizu postaje strelica, a ispod svakog broja stoji koliko ih ulazi u njega. Brojevi su poređani kao u ${code("nums")} samo zbog slike.${twice ? ` Strelica ${twice[0]} → ${twice[1]} postoji u više nizova: crta se jednom, a <b>broji svaki put</b>. To ne smeta, jer će se toliko puta i oduzeti.` : ""}` : "Nijedan niz nema dva člana, pa nema nijedne strelice." });
      free = range(n).map((i) => i + 1).filter((x) => !waiting[x]);
      const START = ".filter(|&x| waiting[x as usize] == 0)", TEST = "if free != [x] {";
      snap({ show: true, hl: [START], say: free.length ? `${join(free)} ${free.length === 1 ? "ne čeka" : "ne čekaju"} nikoga. ${free.length === 1 ? "Samo taj broj može da bude prvi." : "Već za prvo mesto postoji izbor."}` : "Nijedan broj nije slobodan: svako nekog čeka." });
      for (let i = 0; i < n; i++) {
        const x = nums[i];
        if (free.length !== 1 || free[0] !== x) {
          snap({ show: true, at: x, wrong: true, answer: false, hl: [TEST], say: free.length > 1 ? `Slobodnih je ${free.length}: ${join(free)}. Na mesto ${i} sme bilo koji od njih, pa ${code("nums")} ne može da bude jedini redosled. Odgovor je <b>false</b>.` : free.length ? `Slobodan je samo ${free[0]}, a ${code("nums")} na mestu ${i} ima ${x}. Nizovi traže drugačiji redosled: <b>false</b>.` : `Slobodnih nema, a brojeva još ima. Preostali čekaju jedni druge u krug, pa redosleda i nema: <b>false</b>.` });
          return f;
        }
        order.push(x); free = [];
        const next = arrows.filter((e) => e[0] === x).map((e) => e[1]), touched = [...new Set(next)];
        for (const y of next) if (--waiting[y] === 0) free.push(y);
        const still = touched.filter((y) => waiting[y]);
        snap({ show: true, at: x, touched, fresh: [...free], hl: [TEST, ...(next.length ? ["waiting[y as usize] -= 1;"] : []), ...(free.length ? ["free.push(y);"] : [])], say: `Slobodan je tačno jedan, ${x}, i baš on je na redu u ${code("nums")}. ${next.length ? `Strelice iz njega se brišu.${free.length ? ` ${free.length === 1 ? "Oslobodio se" : "Oslobodili su se"} ${join(free)}.` : ""}${still.length ? ` ${join(still)} i dalje ${still.length === 1 ? "čeka" : "čekaju"}${told ? "" : ", iako strelica odavde više ne smeta"}.` : ""}` : i < n - 1 ? "Iz njega ne izlazi nijedna strelica." : "Iza njega nema nikoga."}` });
        if (still.length) told = true;
      }
      snap({ show: true, done: true, answer: true, hl: ["for &x in &nums {"], say: `Izbora nije bilo ni u jednom koraku, pa je ${list(nums)} jedini mogući redosled. Odgovor je <b>true</b>.` });
      return f;
    },
    draw(f, { nums, seqs }) {
      const arrows = [...new Map(seqs.flatMap((s) => s.slice(1).map((x, k) => [`${s[k]}>${x}`, [s[k], x]]))).values()], col = (x) => nums.indexOf(x), out = [];
      for (const [a, b] of arrows) {
        const d = col(b) - col(a), gone = f.order.includes(a), state = a === f.at && !f.wrong ? "active" : gone ? "ghost" : "seen";
        out.push(mark.arc(`${a}>${b}`, mid(col(a)) + (d > 0 ? 8 : -8), mid(col(b)) + (d > 0 ? -8 : 8), d > 0 ? NY - 3 : NY + NH + 3, { lift: d > 0 ? 14 + 15 * d : -(12 + 6 * -d), state }));
      }
      out.push(label("ln", 20, NY + 27, "brojevi"), label("lw", 20, 253, "ulazi strelica"));
      nums.forEach((x, c) => {
        const isFree = f.show && f.free.includes(x);
        out.push(mark.cell("n" + x, X(c), NY, CELL, NH, x, { round: true, size: 18, state: f.done ? "found" : x === f.at ? "active" : isFree ? (f.wrong ? "compare" : "found") : f.order.includes(x) ? "dim" : "idle" }));
        out.push(mark.cell("w" + x, X(c), 232, CELL, 32, f.waiting[x], { size: 16, state: f.touched?.includes(x) ? (f.waiting[x] ? "compare" : "found") : f.order.includes(x) ? "dim" : "idle" }));
      });
      return [...out, ...strip("f", 292, "slobodni", f.show ? f.free.map((x) => [x, f.wrong ? "compare" : "found"]) : [], f.show ? "nema nikoga" : "još nisu traženi"), ...strip("o", 344, "redosled", f.order.map((x) => [x, f.done ? "found" : "seen"]), "prazno")];
    },
    article: [
      ["Ideja", `
        <p>${concept("kanov-algoritam", "Kanov algoritam")} gradi redosled od početka: na red dolazi neko ko više nikoga ne čeka. U zadatku ${problem("0210", "course_schedule_2", "Course Schedule II")} je bilo svejedno koga od slobodnih uzeti. Baš ta sloboda je ovde pitanje.</p>`],
      ["Zašto tačno jedan slobodan znači jedini redosled", `
        <p>Ako je slobodan samo jedan, na sledeće mesto ne može niko drugi, jer svako drugi čeka nekoga ko još nije poređan. Kad to važi u svakom koraku, nijedno mesto nije imalo izbora.</p>
        <p>Obrnuto, ako su u nekom trenutku slobodna dva, a krug ne postoji, svaki od njih sme na red, i nastaju bar dva redosleda. Ako krug postoji, ne postoji nijedan. Odgovor je u oba slučaja false.</p>`],
      ["Veza sa parovima suseda", `
        <p>Kad se obradi broj x i oslobodi samo y, to znači da je y čekao baš x, dakle postoji strelica x → y. Tako se u svakom koraku otkrije po jedan par suseda iz ${code("nums")}. Sledeće rešenje te parove traži pravo u nizovima, bez grafa.</p>`],
      ["Ponovljene strelice", `
        <p>Isti par može da bude u više nizova. Strelica se tada upiše više puta, i broj ispod je toliko veći. Pošto se i briše toliko puta, na kraju padne na nulu. Uklanjanje duplikata bi tražilo skup ili sortiranje, a ne bi promenilo odgovor.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + L).</b> Strelica nema više od L, i svaka se upiše i obriše jednom. <b>Memorija, O(n + L)</b>: naslednici su 4 bajta po strelici, a brojači i počeci po 4 bajta po broju.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("free != [x]")} poredi ${code("Vec")} sa nizom od jednog člana. Proverava odjednom i da je slobodan tačno jedan i da je to baš x.</li>
        <li>${concept("flat-map", "flat_map")} nadoveže parove iz svih nizova u jedan tok. Parovi se prave unutar svakog niza posebno, pa kraj jednog i početak sledećeg ne postanu lažna strelica.</li>
        <li>Naslednici su u jednom nizu, a delove određuju počeci iz ${concept("prefiksni-zbirovi", "prefiksnih zbirova")}. Isti raspored je objašnjen u ${problem("0210", "course_schedule_2", "zadatku 210")}.</li></ul>`],
    ],
  };

  // ---------- 3. susedni parovi ----------
  const adjacent = {
    id: "susedni_parovi", tab: "3. Susedni parovi", name: "Susedni parovi", file: "adjacent_pairs", best: true, technique: ["Direct addressing"], title: "Svakog mora neko da drži uz prethodnog", height: 460,
    time: "O(n + L)", space: "O(n)",
    lead: "Za svaki broj se zapiše mesto u <code>nums</code>. Zatim se nizovi pročitaju jednom. Korak sa mesta p na p + 1 drži ta dva broja zajedno. Kad je svaki broj držan uz svog prethodnika, redosled je jedini.",
    pro: "Jedan prolaz kroz nizove i jedna mala tabela, bez grafa", con: "Mora da zna nums unapred: samo proverava redosled, ne nalazi ga",
    why: [["Zašto je izabrano", "Najbolja složenost, najmanje memorije među linearnim, i u merenju brže od Kanovog algoritma."], ["Ključ", "Dokaz o susedima pretvara pitanje o svim redosledima u brojanje do n."]],
    frames(input) {
      const { nums, seqs } = input, n = nums.length, held = [], f = [];
      let missing = n, jumped = false, again = false, begun = false;
      const snap = (o) => f.push({ held: [...held], missing, ...o });
      snap({ hl: ["let mut spots = vec![(0, false); nums.len() + 1];"], blank: true, say: "Tabela ima po jedno mesto za svaki broj. Zasad se ne zna ništa." });
      snap({ hl: ["spots[x as usize].0 = place;"], say: `Uz svaki broj ide njegovo mesto, <b>od 1</b>. Ispred svega je zamišljeno mesto 0, od kog kreće i ${code("nums")} i svaki niz. Tako i prvi broj ima prethodnika. Niko još nije držan, pa ih fali ${n}.` });
      for (let r = 0; r < seqs.length; r++) {
        let before = 0;
        for (let k = 0; k < seqs[r].length; k++) {
          const x = seqs[r][k], here = nums.indexOf(x) + 1, from = before ? nums[before - 1] : null, at = { r, k, here, before };
          if (here <= before) {
            snap({ ...at, bad: true, answer: false, hl: ["if *here <= before {", "return false;"], say: `Niz ${r + 1}: sa mesta ${before} na mesto ${here}, dakle ulevo. Niz se ne slaže sa ${code("nums")}, i odgovor je <b>false</b>.` });
            return f;
          }
          if (here === before + 1 && !held.includes(x)) {
            held.push(x); missing--;
            snap({ ...at, fresh: true, hl: ["*held = true;", "missing -= 1;"], say: `${k ? `Sa mesta ${before} na ${here}: susedi.` : `Niz ${r + 1} počinje brojem ${x}, sa mesta ${here}. To je korak od 0 na 1.`} ${from == null ? `${x} je držan uz početak` : `${from} i ${x} su sada držani zajedno`}, i ${missing ? `fali ih još ${missing}` : "više ne fali niko"}.` });
          } else if (here === before + 1) {
            snap({ ...at, again: true, hl: ["if *here == before + 1 && !*held {"], say: `${k ? `Sa mesta ${before} na ${here}` : `Niz ${r + 1} počinje sa mesta 1`}, ali to je već označeno.${again ? "" : " Da se svaki put samo oduzima jedan, <b>ponovljen par bi zamenio neki koji fali</b>."}` });
            again = true;
          } else {
            snap({ ...at, hl: ["before = *here;"], say: `${k ? `Sa mesta ${before} odmah na ${here}: ${here - before === 2 ? `mesto ${before + 1} je preskočeno` : `preskočena su mesta od ${before + 1} do ${here - 1}`}.` : `Niz ${r + 1} počinje brojem ${x}, na mestu ${here}. Od zamišljenog početka je to skok.`} ${jumped ? "Ništa se ne označava." : begun || !k ? "Ovo ne dokazuje ništa o susedima, pa se ništa ne označava. Pamti se samo dokle se stiglo." : "Ništa se ne označava."}` });
            jumped = true;
          }
          begun = true;
          before = here;
        }
      }
      const open = nums.filter((x) => !held.includes(x)), o = open[0], i = nums.indexOf(o);
      snap({ done: true, answer: missing === 0, hl: ["missing == 0"], say: missing === 0 ? `Svi nizovi su pročitani i ne fali niko: svaki broj je držan uz prethodnog. Redosled je jedini, dakle <b>true</b>.` : `Svi nizovi su pročitani, a ${open.length === 1 ? `broj ${o} nije držan` : `brojevi ${join(open)} nisu držani`} uz svog prethodnika. ${i ? `Zato ${nums[i - 1]} i ${o} mogu da zamene mesta${unnamed(input).includes(o) || unnamed(input).includes(nums[i - 1]) ? ", ili nekog od njih najkraći niz i nema" : ""}.` : `Nijedan niz ne počinje brojem ${o}.`} Odgovor je <b>false</b>.` });
      return f;
    },
    draw(f, { nums, seqs }) {
      const now = f.r != null, past = (r, k) => now && (r < f.r || (r === f.r && k < f.k)) || f.done, spot = now ? nums[f.here - 1] : null, out = [];
      if (!f.blank) {
        out.push(label("pl", 20, 26, "mesto"), label("p0", mid(-1), 26, "0", { anchor: "middle", size: 13 }), mark.cell("zero", X(-1), 40, CELL, 38, "", { state: now && f.before === 0 ? "active" : "ghost" }));
        nums.forEach((x, c) => out.push(label("p" + x + "_", mid(c), 26, c + 1, { anchor: "middle", size: 13 })));
      }
      out.push(...top(nums, (x) => (x === spot ? (f.bad ? "compare" : "active") : now && f.before && x === nums[f.before - 1] ? "active" : f.done && f.held.includes(x) ? "found" : "idle")));
      out.push(label("hl", 20, 109, "držan"), ...nums.map((x, c) => mark.cell("h" + x, X(c), 90, CELL, 28, f.held.includes(x) ? "da" : "", { size: 14, state: f.held.includes(x) ? (x === spot && f.again ? "compare" : "found") : f.done ? "compare" : "ghost" })));
      out.push(...rows(seqs, nums, { y: 144, gap: 54, names: (r) => (r === f.r ? "on" : "idle"), cell: (r, x) => { const k = seqs[r].indexOf(x); return now && r === f.r && k === f.k ? (f.bad ? "compare" : "active") : past(r, k) ? "seen" : "idle"; }, step: (r, k) => (now && r === f.r && k === f.k ? (f.fresh ? "found" : f.bad || f.again ? "compare" : "active") : past(r, k) ? "seen" : "ghost") }));
      if (now && f.k === 0) { const y = 144 + f.r * 54 + 16; const state = f.fresh ? "found" : f.again ? "compare" : "active", blocked = seqs[f.r].some((x) => nums.indexOf(x) < f.here - 1); out.push(blocked ? mark.arc("from0", mid(-1), mid(f.here - 1), y - 19, { lift: 13, state }) : mark.link("from0", mid(-1), y, X(f.here - 1) - 3, y, { arrow: true, state }));  }
      return [...out, center("miss", 440, `još fali: ${f.missing}`, 18)];
    },
    article: [
      ["Ideja", `
        <p>Pošto je ${code("nums")} zadat, ništa ne mora da se traži. Treba samo potvrditi da za svaka dva suseda postoji niz koji ih drži zajedno. Umesto da se za svaki par pretražuju nizovi, nizovi se pročitaju jednom, i svaki korak kaže koji je par potvrdio.</p>`],
      ["Zašto je dovoljno gledati susede u nizu", `
        <p>Niz [4, 1, 5] govori i da je 4 pre 5. Ali to već sledi iz 4 pre 1 i 1 pre 5. A ako dva suseda iz ${code("nums")} nisu susedi ni u jednom nizu, nema niza koji ih sadrži oba, kako je pokazano uz ${`<a href="#zadatak">zadatak</a>`}. Od niza sa k članova zato treba k − 1 koraka, a ne svih k(k − 1)/2 parova.</p>`],
      ["Zašto zamišljeno mesto 0", `
        <p>Bez njega bi prvi član svakog niza bio poseban slučaj: nema prethodnika sa kojim bi se poredio. Sa njim svaki član ima odakle da dođe, a prvi broj iz ${code("nums")} je „sused“ početka.</p>
        <p>To ne menja odgovor. Kad su prva dva broja iz ${code("nums")} držana u nekom nizu, taj niz mora da počinje prvim brojem, jer ispred njega nema ko da stoji. A kad je n = 1, uslov postaje da se taj jedini broj pominje.</p>`],
      ["Zašto brojač, a ne provera na kraju", `
        <p>Oznaka „držan“ sprečava da se isti par računa dvaput, pa je ${code("missing")} uvek tačan broj neoznačenih. Bez brojača bi na kraju trebao još jedan prolaz kroz tabelu.</p>
        <p>Kad padne na nulu, ne staje se odmah: neki kasniji niz može da se ne slaže sa ${code("nums")}. Uz garanciju iz novije verzije smelo bi i odmah da se vrati true.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + L)</b>: za svaki član nizova jedno čitanje tabele. <b>Memorija, O(n)</b>: 8 bajtova po broju, za 10.000 brojeva 80 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("direktno-adresiranje", "Broj je ujedno indeks")}, pa heš tabela nije potrebna. Mesto 0 u tabeli ostaje neiskorišćeno, jer brojevi kreću od 1.</li>
        <li>${code("let (here, held) = &mut spots[…]")} rastavi par na dve veze, pa se polje u memoriji traži jednom, i za čitanje i za upis.</li>
        <li>${code("(1..).zip(&nums)")} broji od jedan bez sabiranja. Opseg bez kraja je dozvoljen, jer ${concept("zip", "zip")} stane kad se potroši kraći.</li></ul>`],
    ],
  };

  const parseList = (t, what) => t.split(",").map((s) => s.trim()).filter(Boolean).map((s) => { if (!/^\d+$/.test(s)) throw new Error(`${what}: „${s}“ nije broj.`); return Number(s); });
  const distinct = (xs) => new Set(xs).size === xs.length;

  LC.start({
    strict: true,
    number: 444, title: "Sequence Reconstruction", difficulty: "Srednje", url: "https://leetcode.com/problems/sequence-reconstruction/",
    meta: {
      date: "2026-12-30",
      card: "redosled-zavisnosti",
      summary: "Da li je zadati redosled jedini koji sledi iz nizova izvučenih iz njega.",
      topics: ["Array", "Graph", "Subsequence and subarray", "Topological sort"],
      techniques: ["Brute force", "Direct addressing", "Kahn's algorithm", "Prefix sums"],
      structures: ["Graph", "Vec"],
      rust: ["any and all", "flat_map", "windows", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 16 }, { id: "seqs", label: "nizovi", size: 44 }],
      presets: [
        { label: "Preskakanje i ponovljen par", values: { nums: "4, 1, 5, 2, 6, 3", seqs: "[4,1,5] [1,2,6] [4,5] [5,2,6,3]" } },
        { label: "LeetCode 1: dva redosleda", values: { nums: "1, 2, 3", seqs: "[1,2] [1,3]" } },
        { label: "LeetCode 2: broj koji se ne pominje", values: { nums: "1, 2, 3", seqs: "[1,2]" } },
        { label: "LeetCode 3", values: { nums: "1, 2, 3", seqs: "[1,2] [1,3] [2,3]" } },
        { label: "Zamka: tri para, a jedan ponovljen", values: { nums: "1, 2, 3, 4", seqs: "[1,2] [1,2,4] [3,4]" } },
        { label: "Niz koji se ne slaže", values: { nums: "3, 1, 2, 4", seqs: "[3,1,2,4] [3,4,1]" } },
        { label: "Jedan broj", values: { nums: "1", seqs: "[1]" } },
      ],
      parse(q) {
        const nums = parseList(q.nums.replace(/[[\]]/g, ""), "nums"), n = nums.length;
        if (n < 1 || n > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (!distinct(nums) || nums.some((x) => x < 1 || x > n)) throw new Error(`nums: treba svaki broj od 1 do ${n}, tačno jednom.`);
        const text = q.seqs.trim();
        if (!/^(\[[\d\s,]*\][\s,]*)+$/.test(text)) throw new Error("nizovi: piši ih kao [1,2] [1,3].");
        const seqs = [...text.matchAll(/\[([\d\s,]*)\]/g)].map((m) => parseList(m[1], "nizovi"));
        if (seqs.length > MAX_S) throw new Error(`nizovi: za prikaz ih treba najviše ${MAX_S}.`);
        if (seqs.some((s) => !s.length)) throw new Error("nizovi: niz ne sme da bude prazan.");
        if (seqs.some((s) => s.some((x) => x < 1 || x > n))) throw new Error(`nizovi: brojevi su od 1 do ${n}.`);
        if (seqs.some((s) => !distinct(s))) throw new Error("nizovi: broj sme da se pojavi samo jednom u istom nizu.");
        return { nums, seqs };
      },
      random(rnd) {
        const below = (k) => Math.floor(rnd() * k), n = 1 + below(MAX_N), shuffle = (xs) => { for (let i = xs.length - 1; i > 0; i--) { const j = below(i + 1); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
        const nums = shuffle(range(n).map((i) => i + 1)), keep = 0.4 + rnd() * 0.6;
        const part = (xs) => { const s = xs.filter(() => rnd() < keep); return s.length ? s : [xs[below(xs.length)]]; };
        const seqs = range(1 + below(MAX_S)).map(() => part(nums));
        if (rnd() < 0.2) seqs[below(seqs.length)] = part(shuffle([...nums]));
        return { nums, seqs };
      },
      /** Nezavisno od scena: prebroji sve redoslede koji sadrže svaki niz. */
      valid(input, ans) {
        const { nums, seqs } = input;
        let count = 0, own = false;
        const walk = (used) => {
          if (used.length === nums.length) { count++; own ||= used.join() === nums.join(); return; }
          for (const x of nums) if (!used.includes(x) && seqs.every((s) => !s.includes(x) || s.slice(0, s.indexOf(x)).every((y) => used.includes(y)))) walk([...used, x]);
        };
        walk([]);
        return ans === (count === 1 && own && nums.every((x) => seqs.some((s) => s.includes(x))));
      },
    },
    scenes: [task, swap, kahn, adjacent],
    compare: {
      nLabel: "dužina nums",
      race: [10, 100, 1000],
      layouts: [["whole", "jedan ceo niz"], ["pairs", "sve po dva"], ["parts", "delovi po deset"], ["gap", "jedan par fali"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju permutaciju, a nizovi su izmešani. Delova po deset ima koliko i brojeva, pa je L oko 10n. U poslednjem obliku su iz tih delova uklonjena sva susedstva jednog para, i odgovor je false. U vreme ulazi i brisanje ulaza, jednako za sva rešenja. Pokušaj zamene za n = 10.000 nije meren.",
      verdictTitle: "Izabrano: susedni parovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, p = at("parts", N), w = at("whole", N), d = at("pairs", N), m = at("parts", 1000);
        const kinds = { whole: "jedan ceo niz", pairs: "sve po dva", parts: "delovi po deset", gap: "jedan par fali" }, names = { swap_neighbors: "pokušaj zamene", kahn: "Kanov algoritam" };
        const lost = Object.keys(names).flatMap((k) => Object.keys(kinds).flatMap((l) => bench[l].filter((r) => r[k] != null && r[k] < r.adjacent_pairs * 0.97).map((r) => ({ k, l, r }))));
        const loses = Object.keys(names).filter((k) => lost.some((q) => q.k === k)).map((k) => `${names[k]} je brži za ${lost.filter((q) => q.k === k).map(({ l, r }) => `n = ${num(r.n)}, ${kinds[l]} (${t(r[k])} prema ${t(r.adjacent_pairs)})`).join("; ")}`);
        return `<p>O(n + L) vremena i samo O(n) memorije. Za ${num(N)} brojeva i oko 100.000 članova mu treba ${t(p.adjacent_pairs)}.</p>
        <ul><li><b>Zašto ne Kanov algoritam:</b> ista složenost po vremenu, a za n = ${num(N)} je ${x(p.kahn, p.adjacent_pairs)} puta sporiji na delovima po deset, ${x(d.kahn, d.adjacent_pairs)} puta kad su nizovi po dva, i ${x(w.kahn, w.adjacent_pairs)} puta na jednom celom nizu. Mora da napravi graf, a ovde on ne treba.</li>
        <li><b>Zašto ne pokušaj zamene:</b> za 1.000 brojeva i delove po deset traje ${t(m.swap_neighbors)} prema ${t(m.adjacent_pairs)}, dakle ${x(m.swap_neighbors, m.adjacent_pairs)} puta duže, i razlika raste sa n.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join(". ")}.${lost.every((q) => q.r.n <= 10) ? " Za tako malo brojeva zauzimanje tabele košta više od celog pretraživanja." : ""}` : "ni na jednoj merenoj veličini."}</li>
        <li><b>Koliko košta otpornost:</b> oblik koji pamti samo ko je iza koga, i zato ne primeti niz koji se ne slaže, na delovima po deset za n = ${num(N)} traje ${t(p.next_only)} prema ${t(p.adjacent_pairs)}.</li></ul>`;
      },
      article: [
        ["Isti dokaz, tri čitanja", `
          <p>Sva tri rešenja proveravaju istu stvar: da li je svaki broj vezan za sledeći.</p>
          <table><thead><tr><th>rešenje</th><th>pitanje</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>pokušaj zamene</td><td>ko drži ovaj par?</td><td>ništa</td></tr>
          <tr><td>Kanov algoritam</td><td>ko sme na sledeće mesto?</td><td>ceo graf</td></tr>
          <tr><td>susedni parovi</td><td>koji par drži ovaj korak?</td><td>mesto i oznaku za svaki broj</td></tr></tbody></table>`],
        ["Kad redosled nije unapred poznat", `
          <p>U praksi se obično zna samo spisak uslova, a ne i ${code("nums")}. Tada ide Kanov algoritam: usput se prati da li je ikad bilo više od jednog slobodnog. Drugi način je da se nađe bilo koji redosled, pa da se za njega proveri da li svaka dva suseda imaju neposrednu vezu. To je baš izabrano rešenje, primenjeno na sopstveni rezultat.</p>`],
        ["Gde to treba", `
          <p>Redosled statusa se čita iz istorije naloga, ili redosled kolona iz više izvoza. Ako je samo jedan moguć, može da se upiše kao pravilo. Ako ih je više, podaci nisu dovoljni, i par koji niko ne drži kaže <b>tačno koje pitanje</b> treba postaviti čoveku. Slično je i u zadatku ${problem("0269", "alien_dictionary", "Alien Dictionary")}, samo tamo zadovoljava bilo koji redosled.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Najduži put.</b> Redosled je jedini tačno kad najduži put kroz graf ima svih n brojeva. Takav put mora da ide od svakog broja pravo na sledeći u ${code("nums")}, pa je to ista provera, uz više računanja.</li>
          <li><b>Obilazak u dubinu.</b> Daje jedan redosled, ali ne kaže da li je jedini; opet bi trebalo proveriti susede.</li>
          <li><b>Svi redosledi.</b> Ima ih do n!. Tako rade testovi i provera na ovoj stranici, za mali broj brojeva.</li>
          <li><b>Heš skup parova.</b> Ista ideja kao izabrano rešenje, uz računanje heša za svaki korak; nije meren. Potreban je tek kad stavke nisu mali brojevi, nego na primer imena.</li></ul>`],
      ],
    },
  });
})();
