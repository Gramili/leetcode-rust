// Wavelet tree: k-ti najmanji u opsegu iz bitova po nivoima. Motor i oznake su u shared/lc.js.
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
  const up = (a) => [...a].sort((x, y) => x - y);
  const below = (a, x) => a.filter((v) => v < x).length;
  const answerOf = (out) => `odgovori: ${out.join(" ")}`;
  const solve = (nums, op) => { const part = nums.slice(op.from, op.to); return op.k ? up(part)[op.k - 1] : below(part, op.x); };
  const outcome = ({ nums, ops }) => ops.map((op) => solve(nums, op));
  const opName = (op) => (op.k ? `${span(op.from, op.to)}, ${op.k}. najmanji` : `${span(op.from, op.to)}, manji od ${op.x}`);
  const widthOf = (nums) => Math.max(...nums).toString(2).length;
  const bin = (v, w) => v.toString(2).padStart(w, "0");

  // ---------- struktura: isto što i u Rustu ----------
  /** Nivoi: `now` su elementi kako stoje u tom nivou, `bits` ono što se čuva. Na kraju je i redosled posle poslednjeg. */
  function levelsOf(nums) {
    const w = widthOf(nums), levels = []; let now = nums.map((v, id) => ({ v, id }));
    for (let bit = w - 1; bit >= 0; bit--) { const one = (e) => (e.v >> bit) & 1, zeros = now.filter((e) => !one(e)); levels.push({ bit, now, bits: now.map(one), zeros: zeros.length }); now = [...zeros, ...now.filter(one)]; }
    return { levels, last: now };
  }
  const zerosBefore = (level, end) => level.bits.slice(0, end).filter((b) => !b).length;

  // ---------- crtanje ----------
  const C = 54, X0 = 100;
  const cx = (i) => X0 + i * C;
  const parts = (n, size) => Array.from({ length: Math.ceil(n / size) }, (_, b) => [b * size, Math.min(b * size + size, n)]);
  function row(key, name, y, values, look = () => "idle", { sub, size = 0, box = () => "idle", h = 30 } = {}) {
    return [label(`${key}l`, 8, y + 20, name, { size: 13 }), ...(size ? parts(values.length, size).map(([l, r], b) => mark.cell(`${key}b${b}`, cx(l) + 1, y - 4, (r - l) * C - 2, h + 8, "", { state: box(b) })) : []),
      ...values.map((v, i) => mark.cell(`${key}${i}`, cx(i) + 4, y, C - 8, h, String(v), { size: 15, state: look(i), ...(sub ? { sub: String(sub[i]) } : {}) }))];
  }
  const index = (a) => a.map((_, i) => i);
  const drawOut = (out, y) => label("out", 8, y, out.length ? answerOf(out) : "odgovori: još nijedan");

  // ---------- zadatak ----------
  /** Pitanje za k-ti: prvo iz unosa, a ako ga nema, srednji iz prvog opsega. */
  const askOf = (ops) => ops.find((op) => op.k) ?? { from: ops[0].from, to: ops[0].to, k: Math.floor((ops[0].to - ops[0].from) / 2) + 1 };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ne deli mesta, nego vrednosti", height: 300,
    lead: "Koji je srednji po veličini odziv između dva trenutka? Slika pokazuje zašto odgovori za dve polovine opsega ne pomažu, i šta se dobije kad se umesto mesta podele vrednosti.",
    article: [
      ["Šta se traži", `
        <p>Dva pitanja nad nizom koji se <b>ne menja</b>: ${code("kth(l, r, k)")} vrati k-ti najmanji element od mesta l do r, bez r, a ${code("below(l, r, x)")} koliko ih je tamo manjih od x. Iz prvog se dobija medijana i svaki percentil dela niza, a iz drugog, kao razlika dva pitanja, i broj pojava jedne vrednosti: ${code("below(x + 1) - below(x)")}.</p>
        <p>U polju za unos ${code("1..8#4")} traži četvrti najmanji, a ${code("1..8<5")} broj manjih od 5. U kodu se k broji od nule, pa je četvrti ${code("k = 3")}.</p>`],
      ["Zašto delovi opsega ne pomažu", `
        <p>Najmanji u celom opsegu je manji od najmanjih u dve polovine, i na tome stoji ${page("data_structures/segment_tree", "Segment tree")}. Za medijanu to ne važi: medijane dve polovine ne kažu medijanu celine. Čak i kad bi se uz svaki deo čuvao ceo uređen spisak, kao na stranici ${page("data_structures/sqrt_decomposition", "Sqrt decomposition")}, dobija se samo broj manjih od zadatog x, pa bi se k-ti morao pogađati.</p>`],
      ["Ključno zapažanje", `
        <p>Pogađanje može da bude uređeno. Podeli moguće vrednosti na manju i veću polovinu, i prebroj koliko elemenata opsega pada u manju. Ako ih je bar k, traženi je među njima. Ako nije, svi oni su manji od traženog: preskoči ih, i k smanji za toliko. Posle svakog koraka ostaje upola manje mogućih vrednosti.</p>
        <p>To je polovljenje po <b>vrednosti</b>, a polovina kojoj element pripada je samo jedan bit njegovog zapisa. Posle onoliko koraka koliko bitova ima broj, odgovor je sastavljen bit po bit.</p>`],
      ["Šta treba da se zna", `
        <p>U svakom koraku samo jedno: koliko nula ima među bitovima opsega. To su dva brojanja od početka i jedno oduzimanje, isto kao kod ${page("algorithms/prefix_sums", "prefiksnih zbirova")}. Ostaje da oni koji su preživeli korak i dalje stoje jedan do drugog, da bi i sledeće pitanje bilo o opsegu. Kako se to postiže, pokazuje treća scena.</p>`],
    ],
    frames(input) {
      const { nums, ops } = input, q = askOf(ops), n = nums.length, w = widthOf(nums), part = nums.slice(q.from, q.to), s = up(part), want = s[q.k - 1], f = [], inQ = (i) => i >= q.from && i < q.to;
      const mid = q.from + Math.ceil((q.to - q.from) / 2), med = (a) => up(a)[Math.floor((a.length - 1) / 2)], half = 2 ** (w - 1), small = part.filter((v) => v < half), low = q.k <= small.length;
      f.push({ look: (i) => (inQ(i) ? "compare" : "dim"), top: `${q.k}. najmanji u ${span(q.from, q.to)}`, right: `pročitano: ${part.length}`, extra: ["uređeno", s, (i) => (i === q.k - 1 ? "found" : "idle")], say: `Vremena odziva po redu, i pitanje: koji je ${q.k}. po veličini od mesta ${q.from} do ${q.to - 1}? Bez pripreme se opseg prepiše sa strane i uredi. ${q.k}. je <b>${want}</b>. Sledeće pitanje sve to radi iznova.` });
      if (part.length > 1) f.push({ look: (i) => (!inQ(i) ? "dim" : i < mid ? "active" : "compare"), top: "srednji po polovinama opsega", right: "ne spaja se", note: `srednji levo: ${med(nums.slice(q.from, mid))}, srednji desno: ${med(nums.slice(mid, q.to))}, srednji u celom: ${med(part)}`, say: `Da li bi pomogli gotovi odgovori za delove? U levoj polovini je srednji ${med(nums.slice(q.from, mid))}, u desnoj ${med(nums.slice(mid, q.to))}, a u celom opsegu ${med(part)}. Iz prva dva broja se treći <b>ne može izračunati</b>: ne vidi se koliko ih je sa koje strane.` });
      f.push({ look: (i) => (inQ(i) ? (nums[i] < half ? "active" : "compare") : "dim"), top: `manji od ${half}, i ostali`, right: `manjih od ${half}: ${small.length}`, note: `manji: ${small.join(" ") || "nijedan"}   ostali: ${part.filter((v) => v >= half).join(" ") || "nijedan"}`, say: `Podeli onda <b>vrednosti</b>, a ne mesta. U opsegu je manjih od ${half} ukupno ${small.length}. ${low ? `Traži se ${q.k}. po veličini, pa je sigurno među njima.` : `Traži se ${q.k}. po veličini, pa nijedan od njih nije on: ostaje da se nađe ${q.k - small.length}. među ostalima.`} Nijedno poređenje dva elementa nije bilo potrebno.` });
      f.push({ look: (i) => (inQ(i) && nums[i] < half === low ? "active" : "dim"), top: `ostali su od ${low ? 0 : half} do ${low ? half - 1 : 2 * half - 1}`, right: `ostalo: ${low ? small.length : part.length - small.length}`, note: `tražimo ${low ? q.k : q.k - small.length}. među: ${part.filter((v) => v < half === low).join(" ")}`, say: `Druga polovina mogućih vrednosti je otpala. Isto se ponovi nad preostalima, sa upola užim rasponom. Kad raspon spadne na jednu vrednost, to je odgovor. Vrednosti do ${2 * half - 1} traže ${count(w, "korak", "koraka", "koraka")}, a do milion dvadeset.` });
      const z = nums.map((v) => Number(v >= half)), pre = [0]; z.forEach((b) => pre.push(pre.at(-1) + (b ? 0 : 1)));
      f.push({ look: (i) => (inQ(i) ? (z[i] ? "compare" : "active") : "dim"), bits: z, top: "za jedan korak dovoljan je jedan bit po elementu", right: `${pre[q.to]} − ${pre[q.from]} = ${pre[q.to] - pre[q.from]}`, say: `Da li je element u manjoj ili većoj polovini, to je samo <b>njegov najviši bit</b>. Koliko ih je manjih u opsegu, to su nule do mesta ${q.to} manje nule do mesta ${q.from}: ${pre[q.to]} − ${pre[q.from]} = ${pre[q.to] - pre[q.from]}. Sama vrednost za taj korak nije potrebna.` });
      f.push({ kind: "bars", top: "jedno pitanje, niz od milion elemenata do milion", answer: answerOf(outcome(input)), say: `Kopija prepiše do milion brojeva. Stablo sa spiskovima mesta ima dvadeset koraka, a u svakom dva polovljenja kroz spisak. Sa bitovima je u svakom koraku dovoljno <b>dva brojanja</b>, ukupno četrdeset. Za unos iznad: ${answerOf(outcome(input))}.` });
      return f;
    },
    draw(f, { nums }) {
      if (f.kind === "bars") return [...top(f), ...[["kopija i izbor", 480, "do 1.000.000 čitanja", "compare"], ["spiskovi mesta", 14, "20 koraka, u svakom 2 polovljenja", "active"], ["bitovi po nivoima", 6, "20 koraka, u svakom 2 brojanja", "found"]].flatMap(([name, w, text, state], i) => [label(`bn${i}`, 24, 74 + i * 78, name), mark.cell(`b${i}`, 24, 84 + i * 78, w, 32, "", { state }), strong(`bv${i}`, 36 + w, 106 + i * 78, text)])];
      return [...top(f), ...row("a", "odziv", 60, nums, f.look, { sub: index(nums) }), ...(f.extra ? row("s", f.extra[0], 150, f.extra[1], f.extra[2], { sub: f.extra[1].map((_, i) => `${i + 1}.`) }) : []), ...(f.bits ? row("z", "najviši bit", 150, f.bits, (i) => f.look(i)) : []), ...(f.note ? [strong("note", 24, 172, f.note)] : [])];
    },
  };

  // ---------- 1. kopija ----------
  const copy = {
    id: "kopija", tab: "1. Kopija i izbor", name: "Kopija i izbor", file: "copy", title: "Opseg se prepiše, pa se u kopiji nađe k-ti", height: 270,
    time: "O(n)", space: "O(n)",
    lead: "Standardna biblioteka već ume da nađe k-ti bez potpunog uređivanja. Treba joj samo opseg koji sme da ispremešta, dakle kopija.",
    pro: "Dva reda koda i ništa unapred; na kratkim opsezima u dugom nizu je najbrže", con: "Svako pitanje prepiše ceo opseg i zauzme memoriju za njega",
    article: [
      ["Ideja", `<p>${code("select_nth_unstable(k)")} dovede na mesto k element koji bi tu stajao u uređenom nizu, manje od njega ostavi levo, a veće desno. Unutar te dve grupe redosled nije određen, i baš zato je posao manji od uređivanja: O(n) umesto O(n log n). Kako to radi, opisuje pojam ${concept("izbor-k-tog-elementa", "izbor k-tog elementa")}.</p>`],
      ["Zašto mora kopija", `<p>Izbor pomera elemente. Da radi nad pravim nizom, posle prvog pitanja mesta više ne bi značila vreme, i svako sledeće bi dobilo pogrešan opseg. Prevodilac to ovde i ne dozvoljava: ${code("kth")} ima samo ${code("&self")}.</p>`],
      ["Broj manjih od x", `<p>Za drugo pitanje kopija ne treba. To je prolaz sa brojanjem, i za kratke opsege ga je teško prestići.</p>`],
      ["Kad je dovoljno", `<ul><li>Opsezi imaju do stotinak elemenata.</li><li>Pitanja je malo, pa se pravljenje strukture ne isplati.</li><li>Niz se menja između pitanja.</li></ul>
        <p>Ako su opsezi iste dužine i klize, bolji je prozor koji pamti prethodno stanje, a ne nijedno od rešenja sa ove stranice.</p>`],
      ["Zamke", `<ul><li>${code("select_nth_unstable")} prekida program kad je k van niza. Zato se granica proverava pre poziva.</li><li>Za više percentila istog opsega ne treba više kopija: prvi izbor je već podelio elemente, pa se sledeći traži samo u jednoj strani.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const f = [], out = []; let read = 0;
      const snap = (o) => f.push({ out: [...out], right: `pročitano: ${read}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["items: items.to_vec(),"], say: "Samo niz. Broj ispod polja je njegovo mesto." });
      ops.forEach((op, i) => {
        const part = nums.slice(op.from, op.to), cap = `${i + 1}. ${opName(op)}`, inQ = (j) => j >= op.from && j < op.to; read += part.length;
        if (!op.k) { out.push(below(part, op.x)); return snap({ look: (j) => (!inQ(j) ? "dim" : nums[j] < op.x ? "found" : "compare"), top: cap, hl: ["self.items[from..to].iter().filter(|v| **v < x).count()"], say: `Svaki iz opsega se uporedi sa ${op.x}. Manjih je <b>${out.at(-1)}</b>. Kopija ovde nije potrebna.` }); }
        snap({ look: (j) => (inQ(j) ? "active" : "dim"), copy: part, state: () => "active", top: cap, hl: ["let mut part = self.items[from..to].to_vec();"], say: `Opseg se prepiše sa strane: ${elems(part.length)}. U pravom nizu elementi moraju da ostanu na svojim mestima.` });
        const v = up(part)[op.k - 1], less = part.filter((x) => x < v), more = part.filter((x) => x > v), same = part.length - less.length - more.length, now = [...less, ...Array(same).fill(v), ...more]; out.push(v);
        snap({ look: (j) => (inQ(j) ? "seen" : "dim"), copy: now, state: (j) => (j === op.k - 1 ? "found" : j < op.k - 1 ? "active" : "compare"), top: cap, hl: ["let (_, found, _) = part.select_nth_unstable(k);"], say: `Na ${op.k}. mesto kopije dolazi <b>${v}</b>. Levo su oni koji nisu veći, desno oni koji nisu manji, a među sobom nisu uređeni. Kopija se posle toga baca.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno pročitano: ${read}`, answer: answerOf(out), hl: ["pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {"], say: `Pročitano je ukupno ${elems(read)}. Ništa od toga ne pomaže sledećem pitanju, iako se niz ne menja.` });
      return f;
    },
    draw: (f, { nums }) => [...top(f), ...row("a", "niz", 56, nums, f.look, { sub: index(nums) }), ...(f.copy ? row("c", "kopija", 146, f.copy, f.state, { sub: f.copy.map((_, i) => `${i + 1}.`) }) : []), drawOut(f.out, 250)],
  };

  // ---------- 2. stablo po vrednosti ----------
  const placesOf = (nums) => { const n = nums.length, rows = [index(nums).sort((a, b) => nums[a] - nums[b] || a - b)]; for (let size = 2; size < n; size *= 2) rows.push(parts(n, size).flatMap(([l, r]) => up(rows[0].slice(l, r)))); return rows; };
  const tree = {
    id: "mesta", tab: "2. Spiskovi mesta", name: "Spiskovi mesta", file: "tree", title: "Elementi po veličini, a u svakom delu uređena mesta", height: 340,
    time: "O(log² n)", space: "O(n log n)",
    lead: "Elementi su poređani po veličini i podeljeni na sve kraće delove. Uz svaki deo stoji spisak mesta na kojima su njegovi elementi u nizu, pa se polovljenjem prebroji koliko ih je u opsegu.",
    pro: "Već radi polovljenje po vrednosti, i to za bilo koji tip koji se poredi, a ne samo za brojeve", con: "U svakom koraku dva polovljenja na dalekim mestima u memoriji; ceo broj po elementu u svakom redu",
    article: [
      ["Ideja", `<p>Kod ${page("data_structures/sqrt_decomposition", "stabla uređenih delova")} niz je podeljen po mestu, a unutar dela je red po vrednosti. Ovde je obrnuto: podela je po <b>vrednosti</b>, a unutar dela je red po mestu. Zato se spušta pravo ka k-tom, bez pogađanja vrednosti.</p>`],
      ["Kako se broji", `<p>Deo ima uređen spisak mesta. Koliko ih je između from i to, to su dva polovljenja i oduzimanje. Ako manji deo ima bar k takvih, k-ti je u njemu. Ako nema, preskoči se ceo, i k se smanji.</p>`],
      ["Broj manjih od x", `<p>Jedno polovljenje kaže koliko elemenata u celom nizu ima vrednost manju od x. To su prvih toliko po veličini, a prvih toliko se rastavi na delove po stepenima dvojke, isto kao kod ${page("data_structures/fenwick_tree", "Fenwick tree")}. U svakom se prebroje mesta iz opsega.</p>`],
      ["Gde odlazi vreme", `<p>Redova je log₂ n, i u svakom dva polovljenja kroz spisak, što daje O(log² n). U merenju se vidi još jedan trošak: na velikom nizu svako polovljenje skače po drugom delu memorije, pa ovo rešenje poskupi više nego što sam broj koraka najavljuje.</p>`],
      ["Šta je ovde suvišno", `<p>Spisak čuva cela mesta, a za odluku je potreban samo <b>broj</b> onih koji su otišli u manji deo. Taj broj može da se dobije iz jednog bita po elementu. To je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("row.sort_by_key")} je stabilan, pa među jednakim vrednostima ostaje red po mestu. Za tačnost k-tog to nije neophodno, ali čini raspored jednoznačnim.</li>
        <li>${code("lo.min(hi)")} u ${code("inside")} pokriva poslednji, nepostojeći deo: isečak je tada prazan i broj je nula, umesto da program stane.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const rows = placesOf(nums), n = nums.length, out = [], f = []; let halvings = 0, told = false;
      const snap = (o) => f.push({ out: [...out], right: `polovljenja: ${halvings}`, look: () => "idle", box: () => "idle", ...o });
      const J = rows.length - 1, inside = (j, lo, op) => rows[j].slice(lo, lo + 2 ** j).filter((at) => at >= op.from && at < op.to).length;
      snap({ top: "mesta elemenata, poređanih po veličini", hl: ["row.sort_by_key(|at| items[*at as usize]);", "part.sort();"], say: `U poljima su <b>mesta</b>, a ne vrednosti. U donjem redu elementi idu od najmanjeg, i ispod piše koliki su: najmanji je na mestu ${rows[0][0]}. U redovima iznad su duži delovi, i u svakom su mesta uređena.` });
      ops.forEach((op, i) => {
        const cap = `${i + 1}. ${opName(op)}`, hit = (j, k) => rows[j][k] >= op.from && rows[j][k] < op.to;
        const view = (j, lo) => ({ look: (r, k) => (r === j && k >= lo && k < lo + 2 ** j ? (hit(r, k) ? "found" : "compare") : "idle"), box: (r, b) => (r === j && b === lo / 2 ** j ? "active" : "idle") });
        if (op.k) {
          let lo = 0, left = op.k;
          for (let j = J; j >= 0; j--) {
            const c = inside(j, lo, op), at = lo; halvings += 2;
            const go = left > c, exists = lo < n;
            if (go) lo += 2 ** j;
            snap({ ...view(j, at), top: `${cap}: red delova od ${2 ** j}`, hl: ["let smaller = self.inside(j, lo, from, to);", ...(go ? ["left -= smaller;"] : ["if left >= smaller {"])], say: `${told || !exists ? "" : "Mesta su uređena, pa se broj onih iz opsega nađe sa dva polovljenja. "}U ${j === J ? "manjem delu" : "levom delu"} ih je iz ${span(op.from, op.to)}: ${c}. ${go ? `Traži se ${left}, pa se ceo deo preskače i ostaje da se nađe ${left - c}. po veličini desno od njega.` : `Traži se ${left}, dakle odgovor je u njemu.`}` });
            told = true; if (go) left -= c;
          }
          out.push(nums[rows[0][lo]]);
          return snap({ look: (r, k) => (r === 0 && k === lo ? "found" : "idle"), top: `${cap}: ${out.at(-1)}`, hl: ["Some(self.items[self.rows[0][lo] as usize])"], say: `Ostao je jedan element, onaj na mestu ${rows[0][lo]} u nizu. Njegova vrednost je <b>${out.at(-1)}</b>.` });
        }
        const less = below(nums, op.x); let lo = 0, sum = 0;
        if (!less) { out.push(0); return snap({ look: (r) => (r === 0 ? "compare" : "idle"), top: cap, hl: ["let less = order.partition_point(|at| self.items[*at as usize] < x);"], say: `U celom nizu nijedan element nije manji od ${op.x}, pa ni u opsegu: <b>0</b>.` }); }
        for (let j = J; j >= 0; j--) while (lo + 2 ** j <= less) {
          const c = inside(j, lo, op), at = lo; sum += c; halvings += 2; lo += 2 ** j; if (lo === less) out.push(sum);
          snap({ ...view(j, at), top: `${cap}: prvih ${less} po veličini`, hl: at ? ["count += self.inside(j, lo, from, to);"] : ["let less = order.partition_point(|at| self.items[*at as usize] < x);", "count += self.inside(j, lo, from, to);"], say: `${at ? "" : `Manjih od ${op.x} u celom nizu ima ${less}, i to su prvih ${less} po veličini. `}Deo ${span(at, lo)} u redu delova od ${2 ** j}: iz opsega ih je ${c}. ${lo === less ? `Ukupno <b>${sum}</b>.` : `Do sada ${sum}.`}` });
        }
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno polovljenja: ${halvings}`, answer: answerOf(out), hl: ["pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {"], say: `Polovljenja je ukupno ${halvings}. Mesta su u svakom redu zapisana cela, iako su iz njih čitani samo brojevi „koliko ih je levo“.` });
      return f;
    },
    draw(f, { nums }) {
      const rows = placesOf(nums), J = rows.length - 1;
      return [...top(f), ...rows.flatMap((r, j) => row(`r${j}_`, `delovi od ${2 ** j}`, 46 + (J - j) * 52, r, (i) => f.look(j, i), { size: 2 ** j, box: (b) => f.box(j, b) })), label("vl", 8, 46 + J * 52 + 58, "vrednost", { size: 13 }), ...rows[0].map((at, i) => label(`v${i}`, cx(i) + C / 2, 46 + J * 52 + 58, String(nums[at]), { anchor: "middle" })), drawOut(f.out, 326)];
    },
  };

  // ---------- 3. wavelet ----------
  const wavelet = {
    id: "wavelet", tab: "3. Wavelet tree", name: "Wavelet tree", file: "wavelet", title: "Jedan bit po elementu, i opseg koji se seli sa njima", height: 330, best: true,
    time: "O(b), b je broj bitova", space: "O(n · b) bitova",
    lead: "Prvi nivo čuva najviši bit svakog elementa. Zatim oni sa nulom pređu levo, a sa jedinicom desno, i sledeći nivo čuva sledeći bit. Opseg pitanja se seli sa njima.",
    pro: "Broj koraka ne zavisi ni od dužine niza ni od dužine opsega; memorije koliko i sam niz, a niz iz nje može i da se pročita", con: "Pravi se jednom i ne menja; vrednosti moraju da budu mali nenegativni brojevi, ili prvo da se prevedu u njih",
    article: [
      ["Ideja", `<p>Svaki nivo odgovara na jedno pitanje polovljenja po vrednosti: da li je bit nula ili jedinica. Da bi opseg i u sledećem nivou bio opseg, elementi se posle svakog bita presele: prvo svi sa nulom, pa svi sa jedinicom, a unutar svake grupe ostaje dotadašnji redosled (${concept("stabilna-podela", "stabilna podela")}). Selidba se ne pamti, jer se može izračunati.</p>`],
      ["Gde opseg odlazi", `<p>Neka pre mesta from ima a nula, a pre mesta to njih b. Pošto se redosled među nulama čuva, nule iz opsega će u sledećem nivou biti baš na mestima ${code("a..b")}. Jedinice kreću posle svih nula, pa im je novi opseg ${code("zeros + from - a .. zeros + to - b")}. Dva brojanja daju i odluku i nova mesta.</p>`],
      ["Zašto je k-ti tačan", `<p>Bitovi se gledaju od najvišeg. Svaki broj sa nulom na tom bitu manji je od svakog sa jedinicom, ako su im svi raniji bitovi isti, a u opsegu su u svakom nivou samo elementi sa istim ranijim bitovima. Zato se odlukom „k staje među nule“ nikad ne odbaci pravi. Na kraju su ostali samo elementi jednaki traženom.</p>`],
      ["Broj manjih od x", `<p>Isti put, samo što ga vodi x. Kad x ima jedinicu, svi iz opsega sa nulom su manji i odmah se dodaju. Kad ima nulu, oni sa jedinicom su veći i otpadaju. Oni koji prežive sve bitove jednaki su x, i ne broje se. Ako x ima više bitova od najvećeg elementa, manji su svi, i to se proverava pre petlje.</p>`],
      ["Brojanje bez obilaska", `<p>${code("zeros_before")} čita jednu reč od 64 bita i broj jedinica pre nje. Ta dva su namerno jedno do drugog u memoriji, pa je to najčešće jedan promašaj keša, a ne dva. Slika je u tabu „Dublje“. ${code("count_ones")} je na podrazumevanom x86-64 cilju nekoliko običnih operacija, a sa ${code("-C target-feature=+popcnt")} prevodilac koristi jednu instrukciju. Merenje je sa podrazumevanim.</p>`],
      ["Memorija", `<p>Uz svakih 64 bita stoji broj od 32 bita, a zbog poravnanja par zauzima 16 bajtova: dva bita po elementu u svakom nivou. Za vrednosti do milion to je 20 nivoa, dakle 40 bita, 5 bajtova po elementu. Niz sa ${code("u32")} ima 4. A pošto ${code("kth(i, i + 1, 0)")} vrati baš element i, niz uz ovu strukturu ne mora ni da se čuva.</p>`],
      ["Zamke", `<ul><li><b>Negativni i realni brojevi.</b> Najviši bit im je znak, i poredak po bitovima nije isti kao po veličini. Prevedi ih u redne brojeve.</li>
        <li><b>Raštrkane velike vrednosti.</b> Nivoa ima koliko bitova u najvećoj vrednosti, a ne koliko različitih. Jedan ogroman broj doda nivoe svima. Prevođenje u redne brojeve svodi ih na log₂ broja različitih.</li>
        <li><b>${code("n / 64 + 1")} reči.</b> Pitanje do kraja niza čita mesto n. Kad je n deljivo sa 64, ta reč ne bi postojala bez dodate jedne.</li></ul>`],
    ],
    frames({ nums, ops }) {
      const { levels, last } = levelsOf(nums), w = levels.length, out = [], f = []; let counted = 0, told = 0;
      const snap = (o) => f.push({ out: [...out], shown: w + 1, right: `brojanja: ${counted}`, look: () => "idle", ...o });
      levels.forEach((lv, i) => snap({ shown: i + 1, right: `nula: ${lv.zeros}`, look: (r, c) => (r === i ? (lv.bits[c] ? "compare" : "active") : "idle"), top: `nivo za bit vrednosti ${2 ** lv.bit}`, hl: i ? ["next.extend(ones);", "levels.push(Level { words, zeros });"] : ["words[i / 64].0 |= u64::from(v >> bit & 1) << (i % 64);"], say: i ? `Oni sa nulom su prešli levo, sa jedinicom desno, i to <b>istim redom kao pre</b>. Sada se zapisuje bit vrednosti ${2 ** lv.bit}.` : `U polju je ono što se čuva: jedan bit po elementu, ovde onaj koji vredi ${2 ** lv.bit}. Ispod je cela vrednost, samo da se prati ko je ko; ona se ne čuva. Vrednosti do ${2 ** w - 1} imaju ${count(w, "nivo", "nivoa", "nivoa")}.` }));
      ops.forEach((op, i) => {
        const cap = `${i + 1}. ${opName(op)}`; let { from, to } = op, k = op.k, value = 0, sum = 0;
        if (!op.k && op.x >= 2 ** w) { out.push(to - from); return snap({ look: (r, c) => (r === 0 && c >= from && c < to ? "found" : "idle"), top: cap, hl: ["if u64::from(x) >> width > 0 {"], say: `Granica ${op.x} ima više bitova od svakog elementa, pa su manji svi iz opsega: <b>${to - from}</b>. Bez ove provere bi se višak bitova tiho odbacio.` }); }
        levels.forEach((lv, l) => {
          const a = zerosBefore(lv, from), b = zerosBefore(lv, to), z = b - a, [pf, pt] = [from, to], one = op.k ? k > z : (op.x >> lv.bit) & 1; counted += 2;
          const seen = (r, c) => r === l && c >= pf && c < pt;
          const next = one ? [lv.zeros + from - a, lv.zeros + to - b] : [a, b];
          let say;
          if (op.k) {
            say = `U opsegu ${span(pf, pt)} nula ima ${b} − ${a} = ${z}. ${one ? `Traži se ${k}, pa su svi sa nulom manji od traženog i preskaču se: ostaje ${k - z}. po veličini, a bit odgovora je <b>1</b>.` : `Traži se ${k}, pa je među njima, a bit odgovora je <b>0</b>.`}`;
            value = value * 2 + (one ? 1 : 0); if (one) k -= z;
          } else { say = `Granica ${op.x} je ${bin(op.x, w)}, i na ovom bitu ima ${one ? "jedinicu" : "nulu"}. ${one ? `U opsegu ${span(pf, pt)} nula ima ${z}. Ti elementi su sigurno manji, pa se broje odmah: ukupno ${sum + z}.` : `Oni sa jedinicom iz opsega ${span(pf, pt)} su veći, pa otpadaju: ${pt - pf - z}.`}`; if (one) sum += z; }
          [from, to] = next;
          if (l < w - 1 && !told) { say += ` U sledećem nivou su ${one ? `jedinice posle svih ${lv.zeros} nula, pa opseg postaje ${lv.zeros} + ${pf - a} do ${lv.zeros} + ${pt - b}` : `na mestima od ${a} do ${b}, jer toliko nula ima pre njih`}: ${span(from, to)}.`; told = 1; } else if (l < w - 1) say += ` Novi opseg: ${from === to ? "prazan" : span(from, to)}.`;
          snap({ look: (r, c) => (seen(r, c) ? (lv.bits[c] ? (one ? "found" : "compare") : one ? "compare" : "found") : "idle"), next: l < w - 1 ? [l + 1, from, to] : null, top: `${cap}: bit ${2 ** lv.bit}`, hl: op.k ? [one ? "k -= b - a;" : "if k < b - a {"] : [one ? "count += b - a;" : "if x >> (width - 1 - i) & 1 == 0 {"], say });
        });
        out.push(op.k ? value : sum);
        const left = to - from;
        snap({ look: (r, c) => (r === w && c >= from && c < to ? "found" : "idle"), top: `${cap}: ${out.at(-1)}`, hl: op.k ? ["Some(value)"] : ["let (mut from, mut to, mut count) = (from, to, 0);"], say: op.k ? `Bitovi redom: ${bin(value, w)}, dakle <b>${value}</b>. ${left > 1 ? `U opsegu ih je ostalo ${left}, i svi su jednaki.` : "Ostao je tačno jedan element."} Sama vrednost nigde nije pročitana, nego sastavljena.` : `Posle poslednjeg bita ${left ? `u opsegu je ostalo: ${left}. To su oni jednaki ${op.x}, i ne broje se` : `nije ostao niko, dakle ${op.x} se u opsegu ne javlja`}. Manjih je <b>${sum}</b>.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno brojanja: ${counted}`, answer: answerOf(out), hl: ["let low = word & ((1 << (end % 64)) - 1);"], say: `Brojanja je ukupno ${counted}, po dva u svakom nivou. Za isti raspon vrednosti bi ih bilo isto toliko i na nizu od milion elemenata. Čuva se ${count(w, "bit", "bita", "bitova")} po elementu, uz brojače.` });
      return f;
    },
    draw(f, { nums }) {
      const { levels, last } = levelsOf(nums), w = levels.length, out = [...top(f)];
      levels.slice(0, f.shown).forEach((lv, l) => out.push(...row(`l${l}_`, `bit ${2 ** lv.bit}`, 46 + l * 62, lv.bits, (c) => { const s = f.look(l, c); return s === "idle" && f.next && f.next[0] === l && c >= f.next[1] && c < f.next[2] ? "active" : s; }, { sub: lv.now.map((e) => e.v), h: 28 })));
      if (f.shown > w) out.push(...row("z", "na kraju", 46 + w * 62, last.map((e) => e.v), (c) => f.look(w, c), { h: 28 }));
      return [...out, drawOut(f.out, 316)];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["copy", "kopija i izbor"], ["tree", "spiskovi mesta"], ["wavelet", "wavelet tree"]];
  const ASK = [["medijana", "medijana nasumičnog opsega"], ["kratko", "medijana opsega do 64"], ["manji", "broj manjih od x"]];
  const compare = {
    nLabel: "dužina niza",
    layouts: [...ASK, ["pravljenje", "pravljenje, po elementu"]],
    benchNote: "Nanosekunde. U prva tri rasporeda <b>po pitanju</b>, sa novim nasumičnim opsezima u svakom krugu; <b>pravljenje</b> je po elementu, bez oslobađanja. Vrednosti su nasumične, ispod 2²⁰, pa wavelet tree ima 20 nivoa i kad je niz kratak. Medijana do 9 krugova od po najmanje 10 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: wavelet tree",
    verdict(bench, num) {
      const H = 100000, M = 1000000, one = (x) => num(Math.round(x * 10) / 10), r = (x) => (x < 10 ? one(x) : num(Math.round(x)));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brži` : mine / other >= 1.1 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const p = at(bench.medijana, H), big = at(bench.medijana, M), mem = at(bench.memorija, M), make = at(bench.pravljenje, M);
      const lost = (name) => { const l = ASK.flatMap(([lay, text]) => { const x = bench[lay].filter((row) => row[name] * 1.1 < row.wavelet); return x.length ? [`${text}, n = ${x.map((row) => `${num(row.n)} (${t(row[name])} prema ${t(row.wavelet)})`).join(", ")}`] : []; }); return l.length ? l.join("; ") : "ni u jednom merenju pitanja"; };
      return `<p>Pitanje je po dva brojanja u svakom nivou, bez obzira na dužinu opsega. Medijana nasumičnog opsega na ${num(H)} elemenata traje ${t(p.wavelet)}: prema kopiji i izboru (${t(p.copy)}) je ${versus(p.wavelet, p.copy)}, a prema spiskovima mesta (${t(p.tree)}) ${versus(p.wavelet, p.tree)}. Na ${num(M)} elemenata traje ${t(big.wavelet)}, a kopija ${t(big.copy)}.</p>
        <table><thead><tr><th>n = ${num(M)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${ASK.map(([lay, text]) => `<tr><td>${text}</td>${NAMES.map(([k]) => `<td>${t(at(bench[lay], M)[k])}</td>`).join("")}</tr>`).join("")}
        <tr><td>pravljenje, po elementu</td>${NAMES.map(([k]) => `<td>${t(make[k])}</td>`).join("")}</tr>
        <tr><td>bajtova po elementu</td>${NAMES.map(([k]) => `<td>${one(mem[k])}</td>`).join("")}</tr></tbody></table>
        <ul><li><b>Gde gubi od kopije:</b> ${lost("copy")}.</li>
        <li><b>Gde gubi od spiskova mesta:</b> ${lost("tree")}.</li>
        <li><b>Pravljenje:</b> ${num(M)} elemenata traži ${t(make.wavelet * M)}. Prema kopiji se to isplati posle oko ${num(Math.ceil((make.wavelet * M) / (big.copy - big.wavelet)))} medijana nasumičnog opsega, a na ${num(H)} elemenata posle oko ${num(Math.ceil((at(bench.pravljenje, H).wavelet * H) / (p.copy - p.wavelet)))}.</li>
        <li><b>Koliko bitova:</b> na ${num(M)} elemenata pitanje i memorija rastu sa brojem bitova najveće vrednosti: ${bench.bitovi.map((x) => `${count(x.n, "bit", "bita", "bitova")}, ${t(x.wavelet)} i ${one(x.bytes)} B po elementu`).join("; ")}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija kopije raste srazmerno sa opsegom, a linija wavelet tree-a je skoro vodoravna: broj nivoa je isti, i raste samo cena čekanja na memoriju. Spiskovi mesta su između. Na najmanjem nizu imaju manje redova nego wavelet tree nivoa, jer im broj redova zavisi od n, a ne od vrednosti.</p>
        <p>Na kratkim opsezima kopija ne zavisi od dužine niza: prepiše nekoliko desetina susednih brojeva i gotova je. Ko pita samo za poslednjih pedesetak merenja, ne treba da pravi ništa.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>niz i pitanja</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>kratki opsezi, ili malo pitanja</td><td>kopiju i ${code("select_nth_unstable")}</td></tr>
        <tr><td>ne menja se, dugački opsezi, mnogo pitanja</td><td>wavelet tree</td></tr>
        <tr><td>menja se, pita se broj manjih od x</td><td>${page("data_structures/sqrt_decomposition", "sqrt decomposition")}</td></tr>
        <tr><td>samo najmanji u opsegu</td><td>${page("data_structures/sparse_table", "sparse table")}</td></tr>
        <tr><td>uvek ceo niz, a ne opseg</td><td>jednom uredi, pa čitaj po mestu</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>kopija i izbor</th><th>spiskovi mesta</th><th>wavelet tree</th></tr></thead><tbody>
        <tr><td>koliko puta se x javlja u opsegu</td><td>prolaz</td><td>dva pitanja ${code("below")}</td><td>dva pitanja, ili jedan silazak po bitovima x</td></tr>
        <tr><td>najveći manji od x u opsegu</td><td>prolaz</td><td>${code("below")}, pa ${code("kth")}</td><td>${code("below")}, pa ${code("kth")}</td></tr>
        <tr><td>vrednosti su tekst ili realni brojevi</td><td>radi za sve što se poredi</td><td>radi za sve što se poredi</td><td>prvo prevedi u redne brojeve</td></tr>
        <tr><td>dopiši element na kraj</td><td>${code("push")}</td><td>pravi se iznova</td><td>pravi se iznova; ili nov deo za nove, pa spajanje</td></tr>
        <tr><td>ne čuvaj i sam niz</td><td>ne može</td><td>ne može</td><td>može: element i je ${code("kth(i, i + 1, 0)")}</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka ima ${code("select_nth_unstable")}, za jedno pitanje nad isečkom koji sme da se ispremešta. Strukturu za mnogo pitanja nad opsezima nema.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Postojano segmentno stablo.</b> Verzija stabla za svaki početak niza, sa brojem pojava po vrednosti; dve verzije se oduzmu i siđe se do k-tog. Opet jedan silazak, ali kroz čvorove sa pokazivačima umesto kroz bitove. Kako verzije dele čvorove, vidi se na stranici ${page("data_structures/persistent_vector", "Persistent vector")}. Nije mereno ovde.</li>
        <li><b>Sva pitanja poznata unapred.</b> Tada se polovljenje po vrednosti radi za sva pitanja odjednom, uz ${page("data_structures/fenwick_tree", "Fenwick tree")}, i nikakva struktura ne ostaje.</li>
        <li><b>Približan percentil.</b> Ako mala greška ne smeta, sažetak zauzima neuporedivo manje, ali ne odgovara za proizvoljan opseg.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const BITS = [..."101100100111010001101011"].map(Number), WORD = 8, PRE = [0, 1, 2].map((k) => BITS.slice(0, k * WORD).reduce((a, b) => a + b, 0)), END = 13;
  const ones = (l, r) => BITS.slice(l, r).reduce((a, b) => a + b, 0);
  const SET = [6, 2, 7, 3, 5, 1, 6, 4, 0, 3], TREE2 = [0, 1, 2, 3].map((p) => SET.filter((v) => v >> 1 === p)), MAT2 = [0, 2, 1, 3].map((p) => SET.filter((v) => v >> 1 === p));
  const figures = {
    "Koliko nula ima pre mesta": {
      label: `Nule na prvih ${END} mesta; reč ima 8 bita, a u kodu 64`, height: 250,
      frames: () => [
        { look: (i) => (i < END ? "compare" : "idle"), say: `Koliko nula ima na prvih ${END} mesta? Brojanjem redom to je ${END} čitanja, a na nizu od milion bitova u proseku pola miliona.` },
        { pre: true, look: () => "idle", say: `Uz svaku reč jednom se zapiše koliko <b>jedinica</b> ima pre nje: ${PRE.join(", ")}. To su prefiksni zbirovi, ali samo jedan broj po reči, pa zauzimaju malo.` },
        { pre: true, word: 1, look: (i) => (i >= 8 && i < END ? "active" : i >= END && i < 16 ? "dim" : "idle"), say: `Mesto ${END} je u reči 1, i u njoj se gleda prvih ${END - 8} bitova. Maska <code>(1 &lt;&lt; ${END - 8}) - 1</code> ugasi ostale, a <code>count_ones</code> prebroji jedinice: ${ones(8, END)}.` },
        { pre: true, word: 1, sum: true, look: (i) => (i < 8 ? "seen" : i < END ? "found" : "idle"), say: `Jedinica je ${PRE[1]} + ${ones(8, END)} = ${ones(0, END)}, a nula sve ostalo: ${END} − ${ones(0, END)} = <b>${END - ones(0, END)}</b>. Pročitani su jedna reč i jedan broj, ma koliko mesto bilo daleko.` },
      ],
      draw: (f) => [...[0, 1, 2].map((k) => mark.cell(`w${k}`, 16 + k * 244, 40, 236, 44, "", { state: f.word === k ? "active" : "idle" })), ...BITS.map((b, i) => mark.cell(`b${i}`, 22 + i * 28 + Math.floor(i / 8) * 20, 46, 26, 32, String(b), { size: 15, state: f.look(i) })), ...[0, 1, 2].map((k) => label(`wl${k}`, 134 + k * 244, 26, `reč ${k}`, { anchor: "middle" })),
        ...(f.pre ? [label("pl", 16, 122, "jedinica pre reči"), ...PRE.map((v, k) => mark.cell(`p${k}`, 104 + k * 244, 134, 60, 34, String(v), { size: 16, state: f.word === k ? "found" : "idle" }))] : []), ...(f.sum ? [strong("s", 16, 222, `nula: ${END} − (${PRE[1]} + ${ones(8, END)}) = ${END - ones(0, END)}`)] : [])],
    },
    "Stablo ili nivoi": {
      label: "Isti niz posle dva bita: raspored u stablu i raspored u kodu", height: 260,
      frames: () => [
        { groups: [SET], names: ["ceo niz"], say: "Ime dolazi od stabla. Koren drži ceo niz i po jedan bit za svaki element. Oni sa nulom idu u levo dete, sa jedinicom u desno." },
        { groups: [SET.filter((v) => v < 4), SET.filter((v) => v >= 4)], names: ["0xx", "1xx"], say: "Posle prvog bita su dva čvora: 0 do 3 i 4 do 7. U svakom je zadržan redosled iz niza. Sledeći bit deli svaki čvor <b>za sebe</b>." },
        { groups: TREE2, names: ["00x", "01x", "10x", "11x"], say: "Posle drugog su četiri čvora, po veličini. Da bi se računalo u ovom rasporedu, uz opseg mora da se prati i <b>gde čvor počinje</b>, a to je u svakom nivou još jedno brojanje." },
        { groups: MAT2, names: ["00x", "10x", "01x", "11x"], hot: true, say: "Kod na ovoj stranici ne deli svaki čvor za sebe, nego <b>ceo nivo odjednom</b>: prvo svi sa nulom, pa svi sa jedinicom. Čvorovi su isti, samo drugačije poređani, i dovoljan je jedan broj po nivou: koliko nula ima. Taj raspored se zove <i>wavelet matrix</i>." },
      ],
      draw(f) { const gap = 16, w = 46, total = SET.length * w + (f.groups.length - 1) * gap; let x = (W - total) / 2; const out = [strong("t", 24, 34, f.hot ? "ceo nivo odjednom" : "svaki čvor za sebe")], seen = {}; f.groups.forEach((g, k) => { out.push(mark.cell(`g${f.names[k]}`, x - 4, 84, g.length * w + 6, 48, "", { state: f.hot && (k === 1 || k === 2) ? "active" : "idle" }), label(`n${f.names[k]}`, x + (g.length * w) / 2, 162, f.names[k], { anchor: "middle" })); g.forEach((v, i) => { const id = `${v}_${(seen[v] = (seen[v] ?? 0) + 1)}`; out.push(mark.cell(`v${id}`, x + i * w, 90, w - 4, 36, String(v), { size: 16 })); }); x += g.length * w + gap; }); return [...out, label("s", 24, 224, "x je bit koji još nije pogledan")]; },
    },
  };
  const deep = {
    title: "Wavelet tree: ceo niz kao pitanja sa da i ne",
    figures,
    article: [
      ["Čemu služi", `
        <p>Za pitanja o rasporedu vrednosti u proizvoljnom delu završenog niza: medijana odziva između dva trenutka, percentil cene na deonici, koliko merenja u periodu prelazi prag, koliko puta se jedna oznaka javlja u delu teksta. Zajedničko im je da su i opseg i prag poznati tek kad pitanje stigne.</p>`],
      ["Koliko nula ima pre mesta", `
        <p>Cela brzina stoji na ovoj operaciji, koja se u literaturi zove <i>rank</i>. Ista ideja je i na stranici ${page("data_structures/bitset", "Bitset")}, gde odgovara koliko članova skupa ima pre datog broja. Ovde se poziva dvaput po nivou, i rezultat je odmah i mesto u sledećem nivou.</p>
        <p>Pored ranga postoji i obrnuto pitanje, <i>select</i>: gde je k-ta nula. Njime se ide naviše, od kraja ka početnom mestu elementa. Za pitanja sa ove stranice nije potrebno.</p>`],
      ["Stablo ili nivoi", `
        <p>Broj nula po nivou je jedini podatak o rasporedu. Zato kod nema čvorove, pokazivače ni granice delova, a petlja pitanja je ista za svaki nivo. Zauzvrat elementi na kraju nisu uređeni po veličini, nego po obrnutom zapisu bitova, što se vidi u poslednjem redu scene. Za pitanja to nije važno: jednaki su i dalje jedan do drugog.</p>`],
      ["Prevođenje u redne brojeve", `
        <p>Ako su vrednosti retke, negativne ili realne, radi se ${concept("sazimanje-koordinata", "sažimanje koordinata")}: jednom se napravi uređen spisak različitih, i u strukturu ide redni broj vrednosti u njemu. Odgovor ${code("kth")} se prevede nazad čitanjem spiska, a granica x polovljenjem kroz njega. Nivoa tada ima koliko bitova u broju različitih vrednosti, pa sto različitih cena traži sedam nivoa, ma koliko cene bile visoke.</p>`],
      ["Isto i za tekst", `
        <p>Vrednosti mogu da budu bajtovi teksta. Tada „koliko puta se slovo c javlja na prvih i mesta“ postaje osam brojanja. To pitanje je osnova pretrage nad sažetim tekstom, koja polazi od niza sufiksa sa stranice ${page("data_structures/suffix_array", "Suffix array")}.</p>`],
      ["Analogija", `
        <p>Igra pogađanja sa pitanjima „da ili ne“, u kojoj svi iz reda odgovaraju odjednom. Posle svakog pitanja oni koji su rekli „ne“ stanu levo, a „da“ desno, ne mešajući se među sobom. Ko zna koliko ih je ispred njega reklo „ne“, zna i gde će stajati, i ne mora da gleda gužvu.</p>`],
      ["Kako se implementira", `
        <ol><li>Odredi broj bitova najveće vrednosti.</li><li>Za svaki bit, od najvišeg: upiši bitove, izbroj jedinice pre svake reči, pa preseli elemente stabilnom podelom.</li><li>Napiši ${code("zeros_before")} i proveri ga na mestima 0, 63, 64 i n.</li><li>U ${code("kth")} čuvaj četiri broja: from, to, k i dosadašnju vrednost.</li><li>Testiraj protiv uređene kopije opsega, sa malim rasponom vrednosti, da jednakih bude mnogo.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> isti silazak odgovara na više pitanja, pa jedna struktura zameni nekoliko.</li><li><b>Za:</b> memorije je otprilike koliko i u nizu, i može da ga zameni.</li><li><b>Protiv:</b> čitanje jednog elementa iz nje je ceo silazak, a ne jedan pristup.</li><li><b>Protiv:</b> nijedna izmena nije podržana, ni dopisivanje.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/bitset", "Bitset")}</b>: brojanje jedinica pre mesta, na skupu.</li><li><b>${page("data_structures/sparse_table", "Sparse table")}</b>: stalan niz, a pita se samo za najmanji.</li><li><b>${page("data_structures/sqrt_decomposition", "Sqrt decomposition")}</b>: broj manjih od x kad se niz menja.</li><li>Zadatak ${page("problems/leetcode_0215_kth_largest_element_in_an_array", "Kth Largest Element in an Array")}: k-ti u celom nizu, jednom.</li></ul>`],
    ],
  };

  LC.start({
    title: "Wavelet tree", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "K-ti najmanji u bilo kom opsegu niza koji se ne menja, i koliko ih je manjih od x: u svakom nivou samo po jedan bit elementa i dva brojanja.",
    input: {
      fields: [{ id: "nums", label: "niz, od 0 do 7", size: 28 }, { id: "ops", label: "pitanja", size: 28 }],
      presets: [
        { label: "Medijana, broj manjih, najmanji", values: { nums: "6 2 7 3 5 1 6 4 0 3", ops: "1..8#4 1..8<5 4..10#1" } },
        { label: "Mnogo jednakih", values: { nums: "3 3 5 3 3 5 5 3 3 3 5 3", ops: "0..12#6 2..8#3 2..8<4" } },
        { label: "Granica veća od svih", values: { nums: "1 0 3 2 2 1 3 0", ops: "1..7<4 1..7<3 0..8#8" } },
        { label: "Isti k, sve uži opseg", values: { nums: "7 0 6 1 5 2 4 3", ops: "0..8#2 1..7#2 2..6#2" } },
        { label: "Samo nule i jedinice: jedan nivo", values: { nums: "1 0 0 1 1 0 1 0 1", ops: "0..9#5 2..7<1 3..8#3" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^[0-7]$/.test(s)) throw new Error("Elementi su celi brojevi od 0 do 7, da na slici budu najviše tri nivoa."); return Number(s); });
        if (nums.length < 4 || nums.length > CAP) throw new Error(`Za prikaz treba od 4 do ${CAP} elemenata.`);
        if (!nums.some(Boolean)) throw new Error("Bar jedan element treba da bude veći od nule; niz samih nula nema nijedan nivo.");
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((s) => {
          const m = /^(\d+)\.\.(\d+)([#<])(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“ nije ni k-ti najmanji (1..8#4) ni broj manjih (1..8<5).`);
          const [from, to, v2] = [Number(m[1]), Number(m[2]), Number(m[4])];
          if (from >= to || to > nums.length) throw new Error(`Opseg u „${s}“ mora da bude rastući i unutar niza; najveći je 0..${nums.length}.`);
          if (m[3] === "<") { if (v2 > 9) throw new Error("Granica x je od 0 do 9."); return { from, to, x: v2 }; }
          if (v2 < 1 || v2 > to - from) throw new Error(`U opsegu ${from}..${to} ima ${to - from} elemenata, pa k ide od 1 do toliko.`);
          return { from, to, k: v2 };
        });
        if (ops.length < 1 || ops.length > 5) throw new Error("Za prikaz treba od 1 do 5 pitanja.");
        return { nums, ops };
      },
      random(rnd) {
        const num = (n) => Math.floor(rnd() * n), n = 4 + num(CAP - 3), high = [2, 4, 8][num(3)], nums = Array.from({ length: n }, () => num(high));
        if (!nums.some(Boolean)) nums[num(n)] = 1;
        return { nums, ops: Array.from({ length: 1 + num(5) }, () => { const from = num(n), to = from + 1 + num(n - from); return rnd() < 0.6 ? { from, to, k: 1 + num(to - from) } : { from, to, x: num(10) }; }) };
      },
      /** Nezavisno od scena: k-ti je vrednost od koje je manjih najviše k - 1, a manjih ili jednakih bar k. */
      valid({ nums, ops }, ans) {
        const got = ans.replace(/^odgovori: /, "").split(" ").map(Number);
        return ans.startsWith("odgovori: ") && got.length === ops.length && ops.every((op, j) => { let less = 0, same = 0; const v = op.k ? got[j] : op.x; for (let i = op.from; i < op.to; i++) { if (nums[i] < v) less++; else if (nums[i] === v) same++; } return op.k ? less < op.k && less + same >= op.k : less === got[j]; });
      },
    },
    scenes: [task, copy, tree, wavelet], compare, deep,
  });
})();
