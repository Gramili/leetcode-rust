// Quickselect: k-ti najmanji bez uređivanja, i kako se pivot čuva od lošeg ulaza. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const P = 44, S = 38, LX = 104, ROW = 48, TOP = 44, ROWS = 6;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const algo = (page, text) => `<a href="../${page}/index.html">${text}</a>`;
  const P215 = "../../problems/leetcode_0215_kth_largest_element_in_an_array/index.html";
  const items = (nums) => nums.map((v, id) => ({ v, id }));
  const words = (a) => a.map((x) => x.v).join(", ");
  const x = (i) => LX + i * P;

  // ---------- isti postupci kao u Rustu ----------
  const swap = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  /** Podela iz `last_pivot.rs`: vraća mesto pivota. */
  const splitLast = (a) => { const last = a.length - 1, p = a[last].v; let b = 0; for (let i = 0; i < last; i++) if (a[i].v < p) swap(a, b++, i); swap(a, b, last); return b; };
  /** Podela iz ostalih rešenja: `goes` ide napred, a zamena se radi uvek. */
  const partition = (a, from, goes) => { let b = from; for (let i = from; i < a.length; i++) { const yes = goes(a[i]); swap(a, b, i); if (yes) b++; } return b - from; };
  const splitThree = (a, p) => { const less = partition(a, 0, (e) => e.v < p); return [less, less + partition(a, less, (e) => e.v <= p)]; };
  const sortPart = (a, from, to) => a.splice(from, to - from, ...a.slice(from, to).sort((p, q) => p.v - q.v));
  /** Grupe od po pet; srednji odlaze na početak, pa se od njih uzme srednji. */
  const medianOfMedians = (a) => {
    let g = 0;
    const columns = [];
    for (let s = 0; s < a.length; s += 5) {
      const e = Math.min(s + 5, a.length), raw = a.slice(s, e);
      sortPart(a, s, e);
      columns.push({ raw, sorted: a.slice(s, e), mid: a[s + Math.floor((e - s) / 2)] });
      swap(a, g++, s + Math.floor((e - s) / 2));
    }
    sortPart(a, 0, g);
    return { columns, pivot: a[Math.floor(g / 2)] };
  };

  // ---------- levak: svaki krug je jedan red, a red je sve kraći ----------
  /** Vodi krugove i beleži kadrove. `choose(deo, krug)` bira pivot, `split` deli. */
  function funnel({ nums, k }, { intro, choose, split, stop = 0, hl, after, close }) {
    const n = nums.length, f = [], rows = [];
    let from = 0, a = items(nums), looked = 0, round = 0;
    const snap = (o) => f.push({ k, rows: rows.map((r) => ({ ...r })), looked, ...o });
    rows.push({ from, a: [...a], state: a.map(() => "idle") });
    snap({ hl: hl.start, say: intro });
    for (;;) {
      if (a.length <= stop) {
        rows[rows.length - 1] = { from, a: [...a], state: a.map(() => "compare") };
        snap({ hl: hl.stop, say: `U delu ${plural(a.length, "je", "su", "je")} ${count(a.length, "broj", "broja", "brojeva")}, najviše pet, pa se petlja završava. Za tako malo nema smisla birati pivot.` });
        sortPart(a, 0, a.length);
        const at = k - from;
        rows[rows.length - 1] = { from, a: [...a], state: a.map((_, i) => (i === at ? "found" : "seen")) };
        snap({ hl: hl.short, answer: String(a[at].v), say: `Umetanjem se dobije ${code(words(a))}. Na mestu ${k} je <b>${a[at].v}</b>. ${close(looked, n)}` });
        return f;
      }
      round++;
      const c = choose(a, round), p = c.pivot, len = a.length, at = k - from;
      rows[rows.length - 1] = { from, a: [...a], state: a.map((e) => (e === p ? "active" : c.sample?.includes(e) ? "compare" : "idle")) };
      snap({ hl: c.hl, say: c.say });
      looked += len;
      const [lo, hi] = split(a, p.v), hit = at >= lo && at < hi;
      rows[rows.length - 1] = { from, a: [...a], state: a.map((_, i) => (i >= lo && i < hi ? (hit && i === at ? "found" : "compare") : hit ? "dim" : (at < lo) === (i < lo) ? "seen" : "dim")) };
      const left = at < lo, keep = left ? lo : len - hi, middle = hi - lo > 1 ? `${count(hi - lo, "jednak", "jednaka", "jednakih")} sa ${p.v}` : `${p.v}`;
      if (hit) {
        snap({ hl: hl.hit, answer: String(p.v), say: `Manjih je ${lo}${from ? ` u ovom delu, a ispred ih je već otpalo ${from}` : ""}, pa ${middle} ${hi - lo > 1 ? `${plural(hi - lo, "zauzima", "zauzimaju", "zauzima")} mesta ${from + lo} do ${from + hi - 1}` : `stoji baš na mestu ${from + lo}`}. Traženo je ${k}, i odgovor je <b>${p.v}</b>. ${close(looked, n)}` });
        return f;
      }
      snap({ hl: left ? hl.left : hl.right, say: `Podela oko ${p.v}: levo ${lo}, ${hi - lo > 1 ? `u sredini ${hi - lo}, ` : ""}desno ${len - hi}. Mesto ${k} je ${left ? "levo" : "desno"}, pa ${left ? "desni i pivot" : "levi i pivot"} otpadaju. Ostaje ${keep} od ${len}.${after?.({ len, keep, round, p, lo, hi, a }) ?? ""}` });
      a = left ? a.slice(0, lo) : a.slice(hi);
      if (!left) from += hi;
      rows.push({ from, a: [...a], state: a.map(() => "idle") });
    }
  }
  function drawFunnel(f, { nums }) {
    const n = nums.length, m = [label("il", 20, 28, "mesto")], first = Math.max(0, f.rows.length - ROWS);
    for (let i = 0; i < n; i++) m.push(mark.text("i" + i, x(i) + S / 2, 28, String(i), { anchor: "middle", size: i === f.k ? 17 : 14, cls: i === f.k ? "strong" : "label" }));
    f.rows.slice(first).forEach((r, line) => {
      const y = TOP + line * ROW, no = first + line;
      m.push(label("l" + no, 20, y + 22, `krug ${no + 1}`), label("c" + no, W - 16, y + 22, `ostalo ${r.a.length}`, { anchor: "end" }));
      r.a.forEach((e, i) => m.push(mark.cell(`${no}_${e.id}`, x(r.from + i), y, S, 32, e.v, { size: 16, state: r.state[i] })));
    });
    return m;
  }

  // ---------- 0. zadatak ----------
  const BX = 104, BW = 512;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Posle podele ostaje jedna strana, a to je ukupno manje od dva niza", height: 332,
    lead: "Dat je neuređen niz i mesto <b>k</b>, brojano od nule. Koji bi broj stajao na tom mestu kad bi niz bio uređen? Ostali brojevi nas ne zanimaju, pa ni red među njima.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Medijana plata, 95. percentil trajanja zahteva, granica za najboljih deset odsto: svaki put se traži <b>jedan</b> broj iz uređenog niza, a ne ceo niz. Uređivanje bi dalo odgovor, ali i hiljade drugih koje niko nije pitao.</p>
        <p>Mesto se ovde broji od nule, kao u ${code("select_nth_unstable")}: mesto 0 je najmanji, a mesto n − 1 najveći.</p>`],
      ["Ključno zapažanje", `
        <p>Podela oko pivota je objašnjena uz ${algo("quicksort", "Quicksort")}: manji odu levo, veći desno, a pivot stane na svoje konačno mesto. To mesto je broj. Uporedi ga sa k, i odmah se zna sa koje je strane traženi. <b>Druga strana se više nikad ne pogleda.</b></p>
        <p>Quicksort posle podele ima dva posla, a ovde je ostao jedan. Zato nema ni rekurzije: petlja samo suzi niz.</p>`],
      ["Zašto je to O(n), a ne O(n log n)", `
        <p>Neka podela svaki put prepolovi ono što je ostalo. Prvi krug pogleda n brojeva, drugi n/2, treći n/4. Traka na slici to dokazuje bez računa: svaki sledeći komad popuni polovinu preostale praznine, pa svi krugovi posle prvog zajedno nikad ne pređu još jedno n. Ukupno je manje od <b>2n</b>.</p>
        <p>Kod quicksorta oba dela ostaju u poslu, pa je svaki od log₂ n nivoa dug punih n. Za milion brojeva to je dvadeset traka, naspram manje od dve.</p>
        <p>Polovina nije uslov. Kad bi svaki put ostalo i 90 odsto, zbir bi bio 10n, dakle i dalje linearan. Uslov je samo da otpadne <b>stalan deo</b>. Kad otpada po jedan broj, zbir postane n²/2, i cela stranica se bavi time kako da se to spreči.</p>`],
    ],
    frames({ nums, k }) {
      const n = nums.length, a = items(nums), f = [], end = [...a].sort((p, q) => p.v - q.v || p.id - q.id), hit = end[k];
      const less = a.filter((e) => e.v < hit.v).length;
      f.push({ row: a, say: `Dato je ${count(n, "broj", "broja", "brojeva")}, u bilo kom redu. Koji bi bio na mestu <b>${k}</b> da je niz uređen? Mesta se broje od nule.` });
      f.push({ row: end, look: () => "seen", at: k, note: "uređeno: jedan odgovor je tražen, a dobijeni su svi", say: `Može da se uredi sve, pa pročita mesto ${k}. Ali tada smo saznali i kojim redom idu svi ostali, a to niko nije tražio.` });
      const b = items(nums), p = medianOfMedians(items(nums)).pivot, [lo, hi] = splitThree(b, p.v), side = k < lo ? 0 : k < hi ? 1 : 2;
      f.push({ row: b, at: k, look: (i) => (i >= lo && i < hi ? "compare" : (side === 0 && i < lo) || (side === 2 && i >= hi) ? "seen" : "dim"), note: `manjih: ${lo}, jednakih pivotu: ${hi - lo}, većih: ${n - hi}`, say: side === 1
        ? `Jedna podela oko ${p.v} kaže mnogo: manjih je ${lo}, i mesto ${k} pripada baš pivotu. Ovde je gotovo odmah, a obično ostane jedna strana.`
        : `Jedna podela oko ${p.v} kaže mnogo: ${side ? `mesto ${k} je desno, pa svi levi otpadaju` : `mesto ${k} je levo, pa svi desni otpadaju`}. Njihov red nikad neće biti važan.` });
      f.push({ bars: 1, say: `Koliko je to posla ukupno? Prvi krug pogleda ceo niz. Neka posle njega ostane polovina, pa drugi krug pogleda <b>n/2</b>.` });
      f.push({ bars: 4, say: `Treći pogleda n/4, pa n/8, pa n/16. Svaki komad popuni pola preostale praznine, i zato <b>nikad</b> ne pređe kraj trake. Ukupno je manje od 2n.` });
      f.push({ bars: 4, all: true, say: `Quicksort deli isto tako, ali mora da obradi obe strane. Svaki nivo je opet dug n, a nivoa ima log₂ n. Odatle O(n log n) tamo, a <b>O(n)</b> ovde.` });
      f.push({ row: end, at: k, done: true, look: (i) => (i === k ? "found" : "dim"), answer: String(hit.v), note: `strogo manjih od ${hit.v} ima ${less}`, say: `Odgovor za ovaj ulaz je <b>${hit.v}</b>. Ostaje pitanje od kog zavisi sve: kako izabrati pivot da zaista otpadne veliki deo, i kad ulaz to namerno otežava.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [];
      if (f.row) {
        m.push(label("rl", 20, 95, "niz"), label("il", 20, 142, "mesto"));
        f.row.forEach((e, i) => m.push(mark.cell("e" + e.id, x(i), 72, S, 36, e.v, { size: 16, state: f.look ? f.look(i) : "idle" })));
        for (let i = 0; i < n; i++) m.push(mark.text("i" + i, x(i) + S / 2, 142, String(i), { anchor: "middle", size: i === f.at ? 18 : 14, cls: i === f.at ? "strong" : "label" }));
        if (f.note) m.push(mark.text("note", BX, 205, f.note, { cls: "strong", size: 16 }));
        return m;
      }
      m.push(label("b1", 20, 63, "krug 1"), mark.cell("n", BX, 40, BW, 36, "n", { size: 17, state: "active" }), label("b2", 20, 121, "ostali"), mark.cell("room", BX, 98, BW, 36, "", { state: "ghost" }));
      let left = BX;
      for (let i = 1; i <= f.bars; i++) { const w = BW / 2 ** i; m.push(mark.cell("h" + i, left, 98, w - 2, 36, i < 5 ? `n/${2 ** i}` : "", { size: i < 4 ? 17 : 11, over: true, state: "found" })); left += w; }
      m.push(mark.text("sum", W - 16, 121, f.bars > 1 ? "< n" : "n/2", { anchor: "end", cls: "strong", size: 17 }));
      if (f.all) {
        m.push(label("s0", BX, 172, "quicksort: posle svake podele ostaju obe strane"));
        for (let l = 0; l < 4; l++) for (let j = 0; j < 2 ** l; j++) { const w = BW / 2 ** l; m.push(mark.cell(`s${l}_${j}`, BX + j * w, 186 + l * 34, w - 2, 28, l < 3 ? (l ? `n/${2 ** l}` : "n") : "", { size: 14, state: "compare" })); }
        m.push(mark.text("lg", W - 16, 258, "log₂ n redova", { anchor: "end", cls: "strong", size: 13 }));
      }
      return m;
    },
  };

  // ---------- 1. poslednji ----------
  const total = (looked, n) => (looked ? `Pogledano je ukupno ${looked}, a niz ima ${n}.` : "");
  const last = {
    id: "poslednji", tab: "1. Poslednji kao pivot", name: "Poslednji kao pivot", file: "last_pivot", title: "Najkraći oblik: radi, dok ulaz ne bude nezgodan", height: TOP + ROWS * ROW + 4,
    time: "O(n²)", space: "O(1)",
    lead: "Podeli oko poslednjeg broja, uporedi njegovo mesto sa k, i nastavi samo u strani u kojoj je k. Pivot se bira bez razmišljanja, i to je mana.",
    pro: "Dvadesetak redova i ništa za pamćenje; na izmešanom nizu linearno", con: "Na uređenom nizu i na jednakim vrednostima kvadratno: otpada po jedan broj",
    article: [
      ["Ideja", `
        <p>Isečak ${code("v")} je deo u kom je traženi broj. Posle svake podele se ${code("v")} suzi na jednu stranu. Kad se odbaci leva, odbaci se i ${code("border + 1")} mesta ispred traženog, pa se za toliko smanji ${code("k")}. Na slici brojevi stoje na mestima iz celog niza, a u kodu se svaki deo broji od nule.</p>`],
      ["Zašto je tačno", `
        <p>Sve vreme važi: broj koji tražimo je u ${code("v")}, i u njemu je na mestu ${code("k")}. Na početku je to sam zadatak. Kad se zadrži leva strana, ispred nje ništa nije uklonjeno, pa k ostaje. Kad se zadrži desna, uklonjeno je ${code("border + 1")} brojeva koji svi idu ispred nje, pa se k smanji tačno za toliko.</p>`],
      ["Zamka 1: pivot je najveći ili najmanji", `
        <p>Tada je jedna strana prazna, i otpadne samo pivot. Uređen niz je baš takav u svakom krugu. U testu na 10.000 uređenih brojeva, kad se traži sredina, ovo rešenje napravi 37,5 miliona poređenja, a sa slučajnim nizom oko 36 hiljada.</p>
        <p>A uređen niz nije redak: podaci iz baze često stižu po vremenu ili po broju.</p>`],
      ["Zamka 2: jednake vrednosti", `
        <p>Uslov je ${code("v[i] < pivot")}, pa jednaki idu desno, zajedno sa većima. Kad su svi isti, levo ne ode niko, i opet otpada samo po jedan. Nikakav izbor pivota tu ne pomaže, jer su svi izbori isti. Pomaže podela na tri dela, u sledećem rešenju.</p>`],
      ["Složenost", `
        <p><b>U proseku O(n), najgore O(n²).</b> Na slučajnom nizu, kad se traži sredina, u testu ispadne oko 3,6 poređenja po broju. <b>Memorija O(1)</b>, jer nema rekurzije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("mut v: &mut [T]")} ima dva različita ${code("mut")}: desni dozvoljava premeštanje brojeva, a levi da ${code("v")} pokaže na kraći isečak. Red ${code("v = &mut v[..border]")} ne kopira ništa.</li>
        <li>${code("assert!(k < v.len())")} obara program sa jasnom porukom. Bez njega bi za k van niza pukao indeks tek negde u podeli.</li>
        <li>Niz posle poziva ostaje ispremeštan. Ko čuva original, prosleđuje kopiju.</li></ul>`],
    ].map(([h, t]) => [h, t.replaceAll("&mut", "&amp;mut").replaceAll("k < v", "k &lt; v").replaceAll("] < p", "] &lt; p")]),
    frames(input) {
      const { nums, k } = input, told = {};
      return funnel(input, {
        intro: `Traži se broj na mestu ${k}. Svaki krug će biti jedan red, a u novi red prelazi samo strana u kojoj je to mesto.`,
        hl: { start: ["let border = partition(v);"], left: ["v = &mut v[..border];"], right: ["v = &mut v[border + 1..];", "k -= border + 1;"], hit: ["return v[border];"] },
        choose: (a, r) => ({ pivot: a[a.length - 1], hl: ["let pivot = v[last];"], say: a.length === 1 ? `Ostao je samo jedan broj, ${a[0].v}.` : `Pivot je poslednji u delu: <b>${a[a.length - 1].v}</b>.${r === 1 ? " Uzima se zato što je pri ruci, a ne zato što je dobar." : ""}` }),
        split: (a) => { const b = splitLast(a); return [b, b + 1]; },
        after: ({ len, keep, p, a }) => {
          told.r = (told.r ?? 0) + 1;
          if (keep !== len - 1 || len < 3) return "";
          told.n = (told.n ?? 0) + 1;
          const equal = a.every((e) => e.v === p.v), key = equal ? "equal" : "edge";
          if (told[key]) return " Opet samo jedan manje.";
          told[key] = true;
          return equal ? " <b>Zamka:</b> svi su jednaki, pa nijedan nije strogo manji. Otpao je samo pivot." : " <b>Zamka:</b> pivot je bio na samoj ivici, i ceo krug je potrošen da otpadne jedan broj.";
        },
        close: (looked, n) => `${total(looked, n)}${told.n >= 3 && told.n >= told.r - 1 ? " Otpadao je samo po jedan, a takav zbir raste kao n²." : ""}`,
      });
    },
    draw: drawFunnel,
  };

  // ---------- 2. nasumičan ----------
  const HL3 = { left: ["v = &mut v[..less];"], right: ["v = &mut v[less + same..];", "k -= less + same;"], hit: ["return pivot;"] };
  const random = {
    id: "nasumican", tab: "2. Nasumičan pivot", name: "Nasumičan pivot, tri dela", file: "random_pivot", title: "Nasumičan pivot, a jednaki mu odlaze zajedno sa njim", height: TOP + ROWS * ROW + 4,
    time: "O(n²)", space: "O(1)",
    lead: "Dve ispravke, po jedna za svaku zamku. Pivot se bira nasumično, pa nijedan raspored nije unapred loš. Jednaki pivotu dobijaju svoj deo, pa otpadaju svi odjednom.",
    pro: "Na svakom rasporedu u proseku linearno, uz vrlo malo koda", con: "O(n²) je i dalje moguće: neverovatno za slučajan izbor, a ostvarivo za nekog ko zna generator",
    article: [
      ["Ideja", `
        <p>Loš raspored postoji samo za pravilo koje se unapred zna. „Uzmi poslednji“ pada na uređenom nizu, jer se tačno zna šta je poslednji. Kad mesto bira generator, isti niz jednom može da prođe loše, ali nijedan ne prolazi loše <b>uvek</b>.</p>`],
      ["Zašto je slučajan pivot dovoljno dobar", `
        <p>Nazovimo pivot dobrim ako je u srednjoj polovini po veličini. Takav je svaki drugi, pa se na dobar u proseku čeka dva kruga. A dobar pivot sa svake strane ostavi bar četvrtinu, pa ostaje najviše 3/4 brojeva. Zbir n + 3n/4 + 9n/16 + … je 4n, i sa dva kruga po koraku najviše 8n pregledanih, u proseku.</p>
        <p>To je gruba granica, jer i loši krugovi nešto odbace.</p>`],
      ["Zašto tri dela", `
        <p>Prva podela izdvoji manje. Ako je k iza njih, druga među preostalima izdvoji <b>jednake</b> pivotu. Kad je k među njima, odgovor je pivot, i gotovo. Niz od samih jednakih tako se reši u jednom krugu.</p>
        <p>Druga podela ide samo kad treba. ${concept("holandska-zastava", "Holandska zastava")} bi sva tri dela napravila u jednom prolazu, ali joj svaki korak ima grananje na tri strane. Kratka petlja ovde nema nijedno: zamena se uradi uvek, a granica se pomeri za 0 ili 1.</p>`],
      ["Koliko je „nasumično“ dovoljno", `
        <p>Generator u kodu je najprostiji mogući i uvek kreće od istog broja. Protiv slučajnih nezgoda, kao što je uređen niz, to je dovoljno. Protiv nekoga ko namerno sastavlja ulaz nije: ko zna početni broj, zna i sve pivote. Tada treba početni broj iz sistema, ili sledeća dva rešenja, kojima generator ne treba.</p>`],
      ["Složenost", `
        <p><b>Očekivano O(n)</b> za svaki raspored, a <b>O(n²)</b> samo ako generator uporno pogađa ivicu. U testovima na 10.000 brojeva uređen, isti i niz koji raste pa opada traže najviše oko 7 poređenja po broju. <b>Memorija O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(u64::from(seed) * v.len() as u64) &gt;&gt; 32")} pretvara broj od 32 bita u mesto između 0 i dužine, bez deljenja; vidi ${concept("slucajni-brojevi", "Slučajni brojevi")}. Važi dok niz ima manje od 2³² članova.</li>
        <li>${code("usize::from(goes)")} je 0 ili 1. To je cela zamena za ${code("if")}.</li>
        <li>${code("impl Fn(&amp;T) -&gt; bool")} dozvoljava da ista funkcija jednom izdvaja manje, a drugi put manje ili jednake.</li></ul>`],
    ],
    frames(input) {
      let seed = 7;
      const { k } = input;
      return funnel(input, {
        intro: `Isti ulaz i isto mesto ${k}. Menja se samo izbor pivota i to šta biva sa jednakima.`,
        hl: { start: ["let mut seed = 7u32;"], ...HL3 },
        choose: (a, r) => {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const at = Number((BigInt(seed) * BigInt(a.length)) >> 32n);
          return { pivot: a[at], hl: ["let pivot = v[pick as usize];"], say: `Generator je izabrao ${at + 1}. po redu u ovom delu: <b>${a[at].v}</b>.${r === 1 ? " Raspored brojeva na taj izbor ne utiče." : ""}` };
        },
        split: splitThree,
        after: ({ hi, lo, keep, len }) => (hi - lo > 1 ? " Jednaki su otišli svi odjednom." : keep === len - 1 && len > 2 ? " I nasumičan može da promaši, ali ne može svaki put." : ""),
        close: total,
      });
    },
    draw: drawFunnel,
  };

  // ---------- 3. medijana medijana ----------
  const CX = 330, CP = 58, CH = 26;
  const medians = {
    id: "medijane", tab: "3. Medijana medijana", name: "Medijana medijana", file: "medians", title: "Srednji od srednjih je dokazano dobar pivot", height: 356,
    time: "O(n)", space: "O(log n)",
    lead: "Podeli brojeve u grupe od po pet, uzmi srednji iz svake, pa srednji od njih. Taj pivot nije tačna sredina, ali sigurno nije ni blizu ivice.",
    pro: "O(n) za svaki ulaz, bez sreće i bez generatora", con: "Traženje pivota košta više od same podele, pa je na običnom ulazu najsporiji od sva četiri",
    article: [
      ["Ideja", `
        <p>Savršen pivot je medijana. Ali naći medijanu je baš zadatak koji rešavamo. Izlaz je da se traži <b>približna</b>: uredi grupe od po pet, što je malo i stalno posla, i od svake zadrži srednji. Srednjih ima pet puta manje, i među njima se srednji nađe <b>istim postupkom</b>.</p>`],
      ["Zašto taj pivot ne može da bude loš", `
        <p>Bar polovina grupa ima srednji koji nije veći od pivota. U svakoj takvoj grupi je srednji, i još dva ispod njega, najviše jednako pivotu. Dakle po tri broja iz polovine grupa, a to je oko 3/10 svih. Isto važi i za drugu stranu. Slika u tabu <a href="#dublje">Dublje</a> to broji na 35 brojeva.</p>
        <p>Zato posle podele ostaje najviše oko <b>7/10</b>. Test ${code("median_of_medians_guarantee")} proverava granicu 7n/10 + 4 na nizovima do 400 brojeva.</p>`],
      ["Zašto je zbir linearan", `
        <p>Jedan krug ima tri dela: linearan posao (grupe i podela), traženje među n/5 srednjih, i nastavak na najviše 7n/10. Pošto je 1/5 + 7/10 = 9/10, a to je <b>manje od 1</b>, svaki nivo je bar za desetinu lakši od prethodnog, i zbir je najviše deset puta posao prvog kruga.</p>
        <p>Odatle i pet, a ne tri: sa grupama od tri ostaje do 2/3, a srednjih je 1/3. Zbir je tačno 1, ništa se ne smanjuje, i dokaz ne prolazi.</p>`],
      ["Zašto se ipak ne koristi sam", `
        <p>Linearno ne znači jeftino. U testu na slučajnom nizu ovo rešenje pravi oko 8,8 poređenja po broju, a nasumičan pivot oko 5. Uz to stalno premešta srednje na početak. Plaća se osiguranje i onda kad opasnosti nema.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov za kraj.</b> Petlja staje na pet brojeva. Bez toga bi se za jednu grupu tražila medijana od jedne medijane, u krug.</li>
        <li><b>Poslednja grupa</b> može da bude kraća, pa joj srednji nije na mestu 2 nego na pola njene dužine.</li>
        <li><b>Jednaki.</b> Dokaz govori „nije veći“, a ne „manji je“. Bez podele na tri dela bi niz od istih brojeva i ovde bio kvadratan.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme O(n)</b> u najgorem slučaju. <b>Memorija O(log n)</b> na stack-u: poziv unutar poziva radi na pet puta kraćem nizu, pa je za milijardu brojeva dubina oko 13.</p>`],
      ["Odakle je", `
        <p>Postupak su 1973. objavili Blum, Floyd, Pratt, Rivest i Tarjan, i po njima se zove i BFPRT. Bio je to dokaz da se k-ti može naći u linearnom vremenu i u najgorem slučaju.</p>`],
    ],
    frames({ nums, k }) {
      const f = [];
      let a = items(nums), from = 0, round = 0;
      const snap = (o) => f.push({ k, from, a: [...a], ...o });
      snap({ hl: ["while v.len() > 5 {"], say: `Traži se mesto ${k}. Dole je deo niza u kom je ono, a gore će biti grupe iz kojih se bira pivot.` });
      while (a.length > 5) {
        round++;
        const before = [...a], { columns, pivot } = medianOfMedians(a), after = a;
        a = before;
        snap({ columns: columns.map((c) => ({ cells: c.raw })), hl: [".step_by(5) {"], say: `${round > 1 ? `Krug ${round}: ostalo` : "Brojevi se redom podele u grupe od po pet; ukupno"} ${a.length}, dakle ${count(columns.length, "grupa", "grupe", "grupa")}.${a.length % 5 ? ` Poslednja ima samo ${a.length % 5}.` : ""}` });
        snap({ columns: columns.map((c) => ({ cells: c.sorted, mid: c.mid })), hl: ["insert(&mut v[start..end]);"], say: `Svaka grupa se uredi za sebe, i istakne joj se srednji: ${code(words(columns.map((c) => c.mid)))}.${round === 1 ? " Grupa je uvek mala, pa je ovo ukupno linearan posao." : ""}` });
        a = after;
        snap({ columns: columns.map((c) => ({ cells: c.sorted, mid: c.mid })), pivot, hl: ["select(&mut v[..groups], groups / 2)"], say: `Srednji među srednjima je <b>${pivot.v}</b>, i to je pivot. ${round === 1 ? "Srednji su prešli na početak niza, pa isti postupak radi nad njima. Ovde ih je malo, a kod dugog niza bi i oni išli u grupe." : ""}` });
        const at = k - from, [lo, hi] = splitThree(a, pivot.v), hit = at >= lo && at < hi, len = a.length;
        const look = (i) => (i >= lo && i < hi ? (hit && i === at ? "found" : "compare") : !hit && (at < lo) === (i < lo) ? "seen" : "dim");
        if (hit) { snap({ look, pivot, hl: ["return pivot;"], answer: String(pivot.v), say: `Podela oko ${pivot.v}: manjih je ${lo}, većih ${len - hi}. Mesto ${k} pripada pivotu, i odgovor je <b>${pivot.v}</b>.` }); return f; }
        const left = at < lo, keep = left ? lo : len - hi;
        snap({ look, pivot, hl: left ? HL3.left : HL3.right, say: `Podela oko ${pivot.v}: levo ${lo}, desno ${len - hi}. Mesto ${k} je ${left ? "levo" : "desno"}, i ostaje ${keep} od ${len}.${round === 1 ? " Na dugom nizu nikad ne ostane mnogo više od sedam desetina." : ""}` });
        a = left ? a.slice(0, lo) : a.slice(hi);
        if (!left) from += hi;
      }
      const seen = [...a];
      snap({ look: () => "compare", hl: ["while v.len() > 5 {"], say: round ? `Ostalo je ${a.length}, najviše pet, pa grupe više nemaju smisla.` : `Brojeva je samo ${a.length}. Za najviše pet nema podele: svi zajedno su jedna grupa.` });
      sortPart(a, 0, a.length);
      const at = k - from, moved = seen.some((e, i) => e !== a[i]);
      snap({ look: (i) => (i === at ? "found" : "seen"), hl: ["insert(v);", "v[k]"], answer: String(a[at].v), say: `${moved ? "Umetanje ih uredi" : "Umetanje ih zatekne već uređene"}, i na mestu ${k} je <b>${a[at].v}</b>.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, m = [label("il", 20, 338, "mesto"), label("al", 20, 292, "deo niza")];
      for (let i = 0; i < n; i++) m.push(mark.text("i" + i, x(i) + S / 2, 338, String(i), { anchor: "middle", size: i === f.k ? 17 : 14, cls: i === f.k ? "strong" : "label" }));
      f.a.forEach((e, i) => m.push(mark.cell("e" + e.id, x(f.from + i), 270, S, 34, e.v, { size: 16, state: f.look ? f.look(i) : e === f.pivot ? "active" : "idle" })));
      if (f.columns) {
        m.push(label("gl", 20, 40, "grupe od pet"), label("gm", 20, 118, f.columns[0].mid ? "istaknut je srednji" : "još neuređene"));
        f.columns.forEach((c, g) => c.cells.forEach((e, i) => m.push(mark.cell("g" + e.id, CX + g * CP, 24 + i * (CH + 2) , 48, CH, e.v, { size: 15, state: e === f.pivot ? "active" : e === c.mid ? "compare" : "idle" }))));
        if (f.pivot) m.push(mark.text("p", CX, 200, `srednji od srednjih: ${f.pivot.v}`, { cls: "strong", size: 16 }));
      }
      return m;
    },
  };

  // ---------- 4. jeftin pa siguran ----------
  const intro = {
    id: "zastita", tab: "4. Jeftin pivot sa zaštitom", name: "Jeftin pivot sa zaštitom", file: "intro", title: "Jeftin pivot dok ide dobro, a siguran posle prve loše podele", height: TOP + ROWS * ROW + 4, best: true,
    time: "O(n)", space: "O(log n)",
    lead: "Pivot je srednji od tri broja. Tek ako podela ispadne loša, sledeći pivot se bira medijanom medijana. Osiguranje se plaća samo kad zatreba.",
    pro: "O(n) za svaki ulaz, a na običnom ulazu osiguranje košta malo", con: "Najduži kod, i na dugačkom izmešanom nizu oko 1,4 puta sporije od nasumičnog pivota",
    article: [
      ["Ideja", `
        <p>Prethodno rešenje je sigurno ali skupo, a medijana od tri jeftina ali se može prevariti. Ne mora da se bira jedno. Posle svake podele se vidi da li je bila dobra: ako je ostalo više od <b>devet desetina</b>, sledeći krug uzima skup pivot. Posle dobre podele se opet vraća na jeftin.</p>
        <p>Na slici je prag spušten na četiri petine. Kad se od 12 brojeva odbaci samo dva, to je već ispod devet desetina, pa se zaštita na ovako kratkom nizu ne bi ni videla.</p>`],
      ["Zašto je i u najgorem slučaju O(n)", `
        <p>Posmatraj dva uzastopna kruga. Ili je prvi bio dobar, pa je ostalo najviše 9/10, ili je bio loš, pa je drugi uzeo siguran pivot i ostalo je oko 7/10. U oba slučaja se posle najviše dva kruga niz smanji za stalan deo, a jedan krug je linearan. To je opet zbir koji se smanjuje, pa je ukupno O(n), za svaki ulaz.</p>`],
      ["Da li se zaštita stvarno koristi", `
        <p>Test ${code("guard_is_what_saves_median_of_three")} sastavi niz na kom medijana od tri svaki put izabere drugog najmanjeg. Bez zaštite 10.000 takvih brojeva traži preko 15 miliona poređenja, a sa njom manje od 150 hiljada. Na slučajnom nizu se skup pivot pojavi retko, i poređenja je oko 4 po broju, manje nego kod nasumičnog pivota.</p>
        <p>Takav niz niko ne napravi slučajno. Ali ako podaci dolaze spolja, neko može da ga pošalje namerno, i jedan zahtev tada zauzme server.</p>`],
      ["Zašto baš medijana od tri", `
        <p>Uređen niz joj je najbolji slučaj, jer je srednji uzorak tačno sredina. Košta nekoliko poređenja, a ivicu pogađa mnogo ređe nego jedan nasumičan broj. Njene slabosti su opisane uz ${algo("quicksort", "Quicksort")}, i baš njih ovde hvata prag.</p>`],
      ["Šta radi biblioteka", `
        <p>${code("select_nth_unstable")} ima isti oblik: jeftin pivot iz uzorka, a posle 16 krugova bez rezultata medijana medijana. Razlika je što ona broji krugove, a ovde se gleda svaka podela. Traženje najmanjeg i najvećeg rešava posebno, jednim prolazom, a za najviše 16 brojeva samo umetanje.</p>
        <p>Šta metoda obećava i kako se koristi, piše uz zadatak <a href="${P215}#biblioteka">Kth Largest Element</a>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("a.min(b).max(a.max(b).min(c))")} je srednji od tri, bez ijednog ${code("if")} u kodu. Rade ga ${code("Ord::min")} i ${code("Ord::max")}, pa važi za svaki tip sa potpunim poretkom.</li>
        <li>${code("v.len() * 10 &gt; before * 9")} je poređenje razlomaka bez deljenja. Sa ${code("before / 10 * 9")} bi za deo kraći od deset ispala nula, i zaštita bi se palila stalno.</li>
        <li>${code("median_of_medians")} zove ${code("select")}, a ${code("select")} zove nju. To je u redu, jer drugi poziv dobije pet puta kraći isečak.</li></ul>`],
    ],
    frames(input) {
      let bad = false;
      const { k } = input, told = {};
      return funnel(input, {
        stop: 5,
        intro: `Mesto ${k} još jednom. Kreće se sa jeftinim pivotom, a posle svake podele se proveri koliko je otpalo. Prag je na slici 4/5, a u kodu 9/10.`,
        hl: { start: ["let mut bad = false;"], stop: ["while v.len() > 5 {"], short: ["insert(v);", "v[k]"], ...HL3 },
        choose: (a) => {
          if (bad) {
            const { pivot, columns } = medianOfMedians(a), mids = columns.map((c) => c.mid);
            return { pivot, sample: mids, hl: ["median_of_medians(v)"], say: `Prethodna podela je bila loša, pa se pivot bira sigurno: srednji iz grupa od po pet su ${code(words(mids))}, a srednji od njih je <b>${pivot.v}</b>.` };
          }
          const s = [a[0], a[Math.floor(a.length / 2)], a[a.length - 1]], pivot = [...s].sort((p, q) => p.v - q.v)[1];
          const first = !told.three;
          told.three = true;
          return { pivot, sample: s, hl: ["median_of_three(v)"], say: `Prvi, srednji i poslednji su ${code(words(s))}. Pivot je srednji po veličini, <b>${pivot.v}</b>.${first ? " Tri čitanja, i ništa više." : ""}` };
        },
        split: splitThree,
        after: ({ len, keep }) => {
          bad = keep * 5 > len * 4;
          return bad ? " To je više od četiri petine: podela je <b>loša</b>, i zaštita se pali." : "";
        },
        close: total,
      });
    },
    draw: drawFunnel,
  };

  // ---------- dublje ----------
  // Sedam grupa, svaka uređena odozgo nadole; stubovi su poređani po srednjem.
  const GROUPS = [[3, 8, 12, 41, 60], [1, 9, 17, 25, 52], [6, 14, 22, 35, 71], [11, 19, 30, 33, 48], [2, 27, 38, 45, 66], [15, 29, 47, 58, 63], [5, 40, 55, 69, 80]];
  function guaranteeFigure() {
    const mid = 30, small = (g, i) => g <= 3 && i <= 2, big = (g, i) => g >= 3 && i >= 2;
    const less = GROUPS.flat().filter((v) => v < mid).length;
    return {
      label: "Zašto medijana medijana uvek odbaci bar tri desetine", height: 246,
      frames: () => [
        { order: [4, 1, 6, 3, 0, 5, 2], say: `Trideset pet brojeva u sedam grupa po pet. Svaka grupa je već uređena, najmanji je gore.` },
        { order: [4, 1, 6, 3, 0, 5, 2], mids: true, say: `Srednji iz svake grupe. Pivot je srednji među njima, <b>${mid}</b>.` },
        { order: [0, 1, 2, 3, 4, 5, 6], mids: true, say: `Samo radi dokaza, stubove poređajmo po srednjem broju. Program to ne radi: njemu je dovoljno da takav red postoji.` },
        { order: [0, 1, 2, 3, 4, 5, 6], look: small, note: "sigurno nisu veći od 30: 12", say: `Levo od pivota su srednji manji od njega, a iznad njih su još manji. Zato ovih 12 <b>sigurno</b> nije veće od pivota, ma šta pisalo u ostalima.` },
        { order: [0, 1, 2, 3, 4, 5, 6], look: big, note: "sigurno nisu manji od 30: 12", say: `Isto tako na drugoj strani, dole desno. Pivot zato sa obe strane ima bar 11 drugih, i ne može da bude blizu ivice.` },
        { order: [0, 1, 2, 3, 4, 5, 6], look: (g, i) => GROUPS[g][i] < mid, note: `stvarno manjih od 30: ${less}`, say: `Ostali mogu da padnu na bilo koju stranu. Ovde je stvarno manjih ${less}, od 35. Najgore što može da ostane je 35 − 12 = 23.` },
      ],
      draw(f) {
        return [...f.order.flatMap((g, c) => GROUPS[g].map((v, i) => mark.cell("n" + v, 150 + c * 68, 16 + i * 34, 58, 29, v, { size: 15, state: v === mid && f.mids ? "active" : v === mid && f.look ? "active" : f.look ? (f.look(g, i) ? "found" : "dim") : f.mids && i === 2 ? "compare" : "idle" }))),
          ...(f.note ? [mark.text("note", W / 2, 218, f.note, { anchor: "middle", cls: "strong", size: 16 })] : [])];
      },
    };
  }
  const deep = {
    title: "Izbor bez uređivanja", figures: { "Zašto medijana medijana ne može da omane": guaranteeFigure() },
    article: [
      ["Čemu služi", `
        <p>Za jedno mesto u neuređenom nizu koji je već ceo u memoriji: medijana, percentil, granica između prvih k i ostalih. Kad se pozove za mesto k, ispred njega ostane <b>baš k najmanjih</b>, u bilo kom redu. Često je to i pravi cilj, a sam k-ti broj usputan. Šta je sve isto pitanje, piše na stranici pojma ${concept("izbor-k-tog-elementa", "Quickselect")}.</p>`],
      ["Četiri odgovora na isto pitanje", `
        <p>Sva četiri rešenja imaju istu petlju. Razlikuju se samo u tome kako se bira pivot, i šta mogu da obećaju:</p>
        <ul><li><b>Poslednji:</b> dobro ako je ulaz slučajan. Obećanje zavisi od <b>ulaza</b>.</li>
        <li><b>Nasumičan:</b> dobro u proseku za svaki ulaz. Obećanje zavisi od <b>generatora</b>.</li>
        <li><b>Medijana medijana:</b> dobro uvek. Obećanje ne zavisi ni od čega, ali se plaća uvek.</li>
        <li><b>Sa zaštitom:</b> dobro uvek, a plaća se kad jeftin pivot omane.</li></ul>`],
      ["Zašto medijana medijana ne može da omane", `
        <p>Dokaz je cela slika. Vredi obratiti pažnju na to da se ne tvrdi ništa o sivim poljima: ona mogu da budu bilo šta. Tvrdnja o zelenim važi samo na osnovu redosleda u grupi i redosleda srednjih.</p>
        <p>Za 35 brojeva je sigurnih 12, dakle ostaje najviše 23, oko dve trećine. Za dugačak niz udeo teži ka 3/10 sigurnih i 7/10 preostalih.</p>`],
      ["Kako se implementira", `
        <ol><li>Napiši podelu na manje, jednake i veće, i testiraj je posebno na nizu od istih brojeva.</li>
        <li>U petlji uporedi k sa granicama, i suzi isečak. Kad otpada leva strana, umanji k.</li>
        <li>Dodaj zaštitu od lošeg pivota, i test koji je stvarno pali.</li>
        <li>U testu broji <b>poređenja</b>, a ne vreme. Kvadratno ponašanje se tako vidi i na 10.000 brojeva, i test ne zavisi od računara.</li>
        <li>Proveri mesta 0 i n − 1, i niz od jednog člana.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> linearno, i bez drugog niza.</li>
        <li><b>Za:</b> posle poziva je niz podeljen oko k, pa su prvih k odmah upotrebljivi.</li>
        <li><b>Protiv:</b> menja redosled ulaza.</li>
        <li><b>Protiv:</b> svi brojevi moraju da budu u memoriji. Za tok podataka koristi se ${concept("binaryheap", "gomila")} od k najboljih.</li>
        <li><b>Protiv:</b> svako novo pitanje je novi prolaz. Za mnogo različitih mesta isplati se jednom urediti.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li>${algo("quicksort", "Quicksort")}: ista podela, ali se obrađuju obe strane. Tamo je objašnjena sama podela, korak po korak.</li>
        <li>${algo("heapsort", "Heapsort")}: kako radi gomila, kojom se rešava mali k.</li>
        <li><a href="${P215}#gomila">Kth Largest Element</a>: isto pitanje kao zadatak, sa gomilom, brojanjem i gotovom metodom.</li>
        <li>${concept("medijana", "Medijana")}: šta kad se podaci menjaju dok se pita.</li></ul>`],
    ],
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata",
    layouts: [["slucajan", "slučajan, sredina"], ["sortiran", "uređen, sredina"], ["podmetnut", "podmetnut za medijanu od tri"], ["jednaki", "svi jednaki"], ["mali_k", "slučajan, peti najmanji"]],
    race: [10, 100, 1000, 10000, 100000],
    benchNote: "Medijana 9 krugova od po najmanje 5 ms, <code>cargo run --release</code>; krug duži od 100 ms meren je tri puta, a duži od pola sekunde jednom. Nanosekunde važe za ovaj računar; bitni su odnosi. Vreme kopiranja ulaza je odbijeno.",
    verdictTitle: "Izabrano: jeftin pivot sa zaštitom",
    verdict(bench, num) {
      const r = (v) => num(Math.round(v * 10) / 10), t = (v) => (v >= 1e9 ? `${r(v / 1e9)} s` : v >= 1e6 ? `${r(v / 1e6)} ms` : v >= 1e3 ? `${r(v / 1e3)} µs` : `${r(v)} ns`);
      const cols = [["last_pivot", "poslednji"], ["random_pivot", "nasumičan"], ["medians", "medijana medijana"], ["intro", "sa zaštitom"], ["sorting", "uređivanje"], ["heap", "gomila"], ["std", "<code>select_nth_unstable</code>"]];
      const N = 100000, row = Object.fromEntries(compare.layouts.map(([k]) => [k, at(bench[k], N)])), s = row.slucajan;
      const ratio = (a, b) => (a >= b ? `${r(a / b)} puta sporije` : `${r(b / a)} puta brže`);
      return `<div class="scroll"><table><thead><tr><th>${num(N)} brojeva</th>${cols.map(([, c]) => `<th>${c}</th>`).join("")}</tr></thead><tbody>
        ${compare.layouts.map(([k, name]) => `<tr><td>${name}</td>${cols.map(([c]) => `<td>${t(row[k][c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p>O(n) za svaki ulaz obećavaju samo medijana medijana i rešenje sa zaštitom. Između ta dva je na slučajnom nizu ono sa zaštitom ${ratio(s.intro, s.medians)}, i zato je izabrano. Od uređivanja celog niza je tu ${ratio(s.intro, s.sorting)}.</p>
        <ul><li><b>Prema nasumičnom pivotu:</b> na slučajnom nizu je izabrano ${ratio(s.intro, s.random_pivot)}, a na uređenom ${ratio(row.sortiran.intro, row.sortiran.random_pivot)}. Ako podaci ne dolaze od nekog ko bi mogao da podmetne ulaz, i nasumičan pivot je sasvim dobar izbor, sa kraćim kodom.</li>
        <li><b>Šta je zaštita sprečila:</b> na uređenom nizu poslednji kao pivot traje ${t(row.sortiran.last_pivot)}, a izabrano ${t(row.sortiran.intro)}. Na nizu podmetnutom baš za medijanu od tri izabrano traje ${t(row.podmetnut.intro)}, ${row.podmetnut.intro < 2 * s.intro ? "dakle ostaje u istom redu veličine kao na slučajnom" : "više nego na slučajnom, ali linearno"}.</li>
        <li><b>Gde gubi, uređen ulaz i jednaki:</b> uređivanje iz biblioteke prepozna da je sve već na mestu i završi za ${t(row.sortiran.sorting)}, odnosno ${t(row.jednaki.sorting)}. Izabranom treba ${t(row.sortiran.intro)} i ${t(row.jednaki.intro)}.</li>
        <li><b>Gde gubi, mali k:</b> za peti najmanji je gomila od pet brojeva ${t(row.mali_k.heap)}, a izabrano ${t(row.mali_k.intro)}. Gomila skoro svaki broj samo uporedi sa vrhom i odbaci. Za sredinu je obrnuto: ${t(s.heap)}.</li>
        <li><b>Prema biblioteci:</b> <code>select_nth_unstable</code> je na slučajnom nizu od izabranog ${ratio(s.std, s.intro)}, uz isto obećanje.</li></ul>
        <p>U programu se zato piše <code>v.select_nth_unstable(k)</code>. Ova stranica objašnjava šta je u njoj i zašto joj se sme verovati i na ulazu koji ne poznaješ.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Uključi raspored „uređen“ i pogledaj prvo rešenje: za deset puta duži niz mu treba oko sto puta više vremena. To je kvadrat. Ostala rastu oko deset puta, kao i na slučajnom nizu.</p>
        <p>Zatim uključi „podmetnut“. On je sastavljen protiv medijane od tri, a ne protiv poslednjeg broja, pa poslednji kao pivot na njemu ne mora da bude najgori. Svaki loš raspored je loš za <b>određeno</b> pravilo.</p>`],
      ["Šta koje rešenje obećava", `
        <table><thead><tr><th></th><th>u proseku</th><th>najgore</th><th>od čega zavisi</th></tr></thead><tbody>
        <tr><td>poslednji</td><td>O(n)</td><td>O(n²)</td><td>od rasporeda</td></tr>
        <tr><td>nasumičan</td><td>O(n)</td><td>O(n²)</td><td>od generatora</td></tr>
        <tr><td>medijana medijana</td><td>O(n)</td><td>O(n)</td><td>ni od čega</td></tr>
        <tr><td>sa zaštitom</td><td>O(n)</td><td>O(n)</td><td>ni od čega</td></tr>
        <tr><td>uređivanje</td><td>O(n log n)</td><td>O(n log n)</td><td>ni od čega</td></tr>
        <tr><td>gomila</td><td>O(n log k)</td><td>O(n log k)</td><td>od k</td></tr></tbody></table>`],
      ["Kada je dovoljno urediti", `
        <p>Kad je niz kratak, kad se pita za više od nekoliko mesta, ili kad uređen niz ionako treba posle. Do stotinak brojeva je razlika reda mikrosekunde, i ${code("sort_unstable")} je red koji svako razume.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Gomila i uređivanje kao posebne scene.</b> Mere se, ali su korak po korak već u zadatku <a href="${P215}#gomila">Kth Largest Element</a>.</li>
        <li><b>Floyd–Rivest.</b> Iz uzorka bira dva pivota tako da je k skoro sigurno između njih. Pravi manje poređenja, uz mnogo više računa oko granica.</li>
        <li><b>Brojanje vrednosti.</b> Kad je raspon mali, k-ti se pročita iz brojača; vidi ${algo("counting_radix_sort", "Counting and radix sort")}.</li>
        <li><b>Približan odgovor.</b> Za percentil ogromnog toka je dovoljna procena, kao kod strukture <a href="../../data_structures/t_digest/index.html">T-digest</a>.</li></ul>`],
    ],
  };

  LC.start({
    title: "Quickselect", group: "Searching", strict: true, date: "2026-12-30",
    summary: "Nađi broj na mestu k bez uređivanja: posle svake podele nastavi samo u jednoj strani, i čuvaj se pivota sa ivice.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 34 }, { id: "k", label: "mesto k (od 0)", size: 4 }],
      presets: [
        { label: "Pivot na ivici i tri jednaka", values: { nums: "11, 2, 9, 4, 7, 4, 1, 8, 4, 6, 3, 12", k: "5" } },
        { label: "Već uređen (kvadratno za prvo rešenje)", values: { nums: "1, 3, 4, 6, 7, 9, 10, 12, 15, 18", k: "2" } },
        { label: "Svi jednaki", values: { nums: "5, 5, 5, 5, 5, 5, 5, 5", k: "3" } },
        { label: "Podmetnut za medijanu od tri", values: { nums: "1, 20, 31, 25, 42, 28, 2, 37, 22, 45, 33, 40", k: "8" } },
        { label: "Najmanji (mesto 0)", values: { nums: "14, 6, 21, 3, 17, 9, 12, 5", k: "0" } },
        { label: "Dva broja", values: { nums: "8, 3", k: "1" } },
      ],
      parse({ nums, k }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^-?\d{1,3}$/.test(s)) throw new Error(`„${s}“ nije ceo broj do tri cifre.`); return parseInt(s, 10); });
        if (a.length < 2 || a.length > 12) throw new Error("Za prikaz treba između 2 i 12 brojeva.");
        if (!/^\d+$/.test(k.trim()) || Number(k) >= a.length) throw new Error(`Mesto mora da bude između 0 i ${a.length - 1}.`);
        return { nums: a, k: Number(k) };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi sa malo i sa mnogo različitih vrednosti.
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 11), spread = rnd() < 0.4 ? 4 : 100;
        return { nums: Array.from({ length: n }, () => Math.floor(rnd() * spread) - (spread > 4 ? 30 : 0)), k: Math.floor(rnd() * n) };
      },
      valid: ({ nums, k }, ans) => ans === String([...nums].sort((a, b) => a - b)[k]),
    },
    scenes: [task, last, random, medians, intro],
    compare,
    deep,
  });
})();
