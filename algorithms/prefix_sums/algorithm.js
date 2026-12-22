// Prefiksni zbirovi: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 46, P = 56, AREA = 140;
  const left = (i, n) => AREA + (W - 24 - 70 - AREA - (n * P - (P - S))) / 2 + i * P;
  // p[i] stoji na granici između elemenata i − 1 i i: to je zbir svega levo od te granice.
  const edge = (i, n) => left(i, n) - (P - S) / 2;
  const prefixOf = (nums) => nums.reduce((p, x) => [...p, p.at(-1) + x], [0]);
  const sumOf = (nums, [l, r]) => nums.slice(l, r + 1).reduce((a, b) => a + b, 0);
  const answers = ({ nums, queries }) => queries.map((q) => sumOf(nums, q));
  const show = (a) => `[${a.join(", ")}]`;
  const word = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many}`;
  const elems = (n) => word(n, "element", "elementa", "elemenata");
  const par = (x) => (x < 0 ? `(${x})` : x);

  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 14 });
  const numsRow = (nums, y, look) => nums.map((v, i) => mark.cell("a" + i, left(i, nums.length), y, S, S, v, { sub: i, state: look(i), size: 18 }));
  // Upit je traka tačno ispod elemenata koje pokriva, a zbir stoji desno u istom redu.
  function queryRow(k, [l, r], n, y, o = {}) {
    const out = [label("ql" + k, y + 16, `upit ${l}–${r}`), mark.cell("qb" + k, left(l, n), y, (r - l + 1) * P - (P - S), 22, o.text ?? "", { size: 13, state: o.state ?? "idle" })];
    if (o.sum != null) out.push(mark.cell("qs" + k, W - 24 - 56, y - 2, 56, 26, o.sum, { size: 15, state: o.state === "dim" ? "seen" : "found" }));
    return out;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži, i gde se posao ponavlja", height: 340,
    lead: "Dat je niz brojeva koji se ne menja i spisak upita <code>l–r</code>. Za svaki upit vrati zbir elemenata od indeksa <code>l</code> do <code>r</code>, sa oba kraja.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli promet radnje po danima. Neko pita koliko je zarađeno od trećeg do šestog dana, pa za celu nedelju, pa za vikend, i tako hiljadu puta. Dani su uvek isti, menja se samo raspon. Niz je <code>nums</code>, a svaki upit je par indeksa <code>(l, r)</code>, gde su <b>oba kraja uključena</b>.</p>
        <pre>nums = [3, -1, 4, 1, -5, 9, 2, 6]
upit 2–5  →  4 + 1 + (-5) + 9 = 9
upit 0–7  →  19</pre>`],
      ["Gde se posao ponavlja", `
        <p>Jedan zbir je lako izračunati. Problem nastaje kad upita ima mnogo: rasponi se preklapaju, pa se isti elementi sabiraju iznova. U animaciji broj ispod svakog elementa pokazuje koliko upita ga traži.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Zbir raspona može da se dobije i bez gledanja u njega: uzmi zbir svega <b>od početka do kraja raspona</b>, pa oduzmi zbir svega <b>pre raspona</b>.</p>
        <pre>zbir(l..r) = zbir(0..r) - zbir(0..l-1)</pre>
        <p>Oba zbira na desnoj strani počinju od nule. Takvih zbirova ima svega <code>n + 1</code>, i svi mogu da se izračunaju unapred, dok raspona ima oko <code>n² / 2</code>.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Niz sme da ima negativne brojeve.</b> Zbirovi od početka zato ne moraju da rastu. Oduzimanju to ne smeta.</li>
        <li><b>Niz se ne menja između upita.</b> Na toj pretpostavci stoji cela ušteda.</li>
        <li><b>Veličina zbira.</b> Zbir hiljadu brojeva može da pređe opseg za koji pojedinačni brojevi ne znaju. Zato je u kodu <code>i64</code>.</li></ul>`],
    ],
    frames(input) {
      const { nums, queries } = input, n = nums.length, f = [], ans = answers(input), p = prefixOf(nums);
      f.push({ shown: 0, say: `Niz od ${word(n, "broja", "broja", "brojeva")} koji se neće menjati. Dobićemo više pitanja oblika „koliki je zbir od ovog do onog mesta“.` });
      queries.forEach((q, k) => f.push({ shown: k + 1, cur: q, say: k === 0
        ? `Prvo pitanje: zbir od indeksa <code>${q[0]}</code> do <code>${q[1]}</code>. Oba kraja ulaze, dakle ${word(q[1] - q[0] + 1, "broj", "broja", "brojeva")}: <code>${nums.slice(q[0], q[1] + 1).map(par).join(" + ")} = ${ans[k]}</code>.`
        : `Pitanje ${k + 1}: od <code>${q[0]}</code> do <code>${q[1]}</code>. Niz je isti, samo je raspon drugi. Zbir je <code>${ans[k]}</code>.` }));
      const reads = nums.map((_, i) => queries.filter(([l, r]) => l <= i && i <= r).length), total = reads.reduce((a, b) => a + b, 0), top = Math.max(...reads);
      f.push({ shown: queries.length, reads, say: `Pogledajmo koliko upita traži svaki element. ${top > 1 ? `Neki je potreban ${top} puta, pa bi ga naivno rešenje toliko puta i čitalo.` : "Ovde se upiti ne preklapaju, pa se ništa ne ponavlja."} Ukupno ${total} čitanja za niz od ${n}.` });
      const k = Math.max(0, queries.findIndex(([l]) => l > 0)), [l, r] = queries[k];
      f.push({ shown: 0, trick: [l, r], a: p[r + 1], b: p[l], say: l > 0
        ? `Isti zbir može i drugačije. Saberi sve <b>od početka</b> do <code>${r}</code>: <code>${p[r + 1]}</code>. Oduzmi ono <b>pre</b> raspona: <code>${p[l]}</code>. Ostaje <code>${p[r + 1]} − ${par(p[l])} = ${ans[k]}</code>, a u sam raspon nismo ni pogledali.`
        : `Raspon počinje od nule, pa je njegov zbir već „zbir od početka“: <code>${p[r + 1]}</code>, i nema šta da se oduzme. Za ostale raspone oduzima se deo pre početka.` });
      f.push({ shown: queries.length, done: true, answer: show(ans), say: `Odgovor je spisak zbirova, po jedan za svaki upit: <code>${show(ans)}</code>. Prvo rešenje sabira svaki raspon posebno, a drugo iskorišćava upravo viđeno oduzimanje.` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, ans = answers(input), Y = 46;
      const inside = (i) => f.cur && f.cur[0] <= i && i <= f.cur[1];
      const m = [label("nums", Y + 28, "nums"), ...numsRow(nums, Y, (i) => (f.cur ? (inside(i) ? "active" : "dim") : f.trick ? (i < f.trick[0] ? "compare" : i <= f.trick[1] ? "found" : "dim") : f.reads?.[i] > 1 ? "compare" : "idle"))];
      for (let k = 0; k < f.shown; k++) m.push(...queryRow(k, queries[k], n, 138 + k * 34, { sum: ans[k], state: f.cur ? (k === f.shown - 1 ? "active" : "dim") : f.done ? "found" : "seen" }));
      if (f.reads) {
        m.push(label("readsL", 302, "čitanja"));
        f.reads.forEach((c, i) => m.push(mark.cell("rc" + i, left(i, n), 284, S, 26, c, { size: 15, state: c > 1 ? "compare" : "seen" })));
      }
      if (f.trick) {
        const [l, r] = f.trick, w = (a, b) => (b - a + 1) * P - (P - S);
        m.push(label("t1", 156, `od početka do ${r}`.replace("od početka", "0")), mark.cell("tb1", left(0, n), 140, w(0, r), 24, f.a, { size: 14, state: "active" }));
        if (l > 0) m.push(label("t2", 196, `minus 0 do ${l - 1}`), mark.cell("tb2", left(0, n), 180, w(0, l - 1), 24, f.b, { size: 14, state: "compare" }));
        m.push(label("t3", 236, "ostaje"), mark.cell("tb3", left(l, n), 220, w(l, r), 24, f.a - f.b, { size: 14, state: "found" }));
      }
      return m;
    },
  };

  // ---------- 1. svaki upit posebno ----------
  const naive = {
    id: "redom", tab: "1. Svaki upit posebno", name: "Sabiranje po upitu", file: "per_query", title: "Sabiranje po upitu: svaki put iz početka", height: 350,
    time: "O(n · q)", space: "O(1)",
    lead: "Za svaki upit prođe kroz njegov raspon i sabere ga. Ništa ne pamti, pa deo koji je upravo sabran sabira ponovo čim ga zatraži sledeći upit.",
    pro: "Nema pripreme ni dodatne memorije; za jedan upit najbrže", con: "Preklopljeni delovi se sabiraju iznova za svaki upit",
    article: [
      ["Ideja", `
        <p>Kod je doslovan prevod zadatka: zbir kreće od nule i dobije svaki element raspona. Za jedan upit bolje od ovoga ne može, jer se svaki element mora videti bar jednom.</p>`],
      ["Zašto je tačno", `
        <p>Isečak <code>&amp;nums[l..=r]</code> sadrži tačno elemente raspona, svaki jednom. Nema šta da se promaši, osim same granice: <code>l..r</code> bi izostavilo poslednji element.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · q)</b> za <code>q</code> upita, kad su rasponi dugački. Za niz od 10.000 elemenata i isto toliko upita, sa prosečnim rasponom od pola niza, to je oko 50 miliona sabiranja, a različitih elemenata ima samo 10.000.</p>
        <p><b>Memorija O(1)</b>, ne računajući rezultat.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Jedan ili nekoliko upita.</b> Priprema drugog rešenja tada košta više nego što uštedi.</li>
        <li><b>Niz se menja između upita.</b> Sve pripremljeno bi posle svake izmene trebalo praviti ponovo.</li>
        <li><b>Rasponi su uvek kratki</b>, recimo poslednja tri dana.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Petlja nad isečkom <code>&amp;nums[l..=r]</code> proverava granice samo jednom, pri pravljenju isečka. Zato prevodilac sme da sabira više elemenata odjednom (vektorske instrukcije), i to je razlog što je ovo rešenje za jedan upit neočekivano brzo. Petlja <code>for i in l..=r</code> sa <code>nums[i]</code> proveravala bi svaki indeks.</p>
        <p>Kraće, a isto: <code>nums[l..=r].iter().sum::&lt;i64&gt;()</code>. Ako je <code>r</code> van niza, program staje sa porukom, umesto da pročita tuđu memoriju.</p>`],
    ],
    frames(input) {
      const { nums, queries } = input, f = [], reads = Array(nums.length).fill(0), sums = [];
      let total = 0;
      const snap = (o) => f.push({ reads: [...reads], sums: [...sums], total, ...o });
      queries.forEach(([l, r], k) => {
        let sum = 0;
        // Prvi upit ide element po element; ostali rade isto, pa su po jedan kadar.
        if (k === 0) {
          snap({ k, sum, hl: ["let mut sum = 0;"], say: `Upit <code>${l}–${r}</code>: zbir kreće od nule.` });
          for (let i = l; i <= r; i++) {
            sum += nums[i]; reads[i]++; total++;
            snap({ k, i, sum, hl: ["sum += x;"], say: `Dodajemo <code>nums[${i}] = ${nums[i]}</code>, zbir je <code>${sum}</code>. ${i === l ? "U redu ispod se broji koliko je puta svaki element pročitan." : ""}` });
          }
        } else {
          const again = reads.slice(l, r + 1).filter((c) => c > 0).length;
          for (let i = l; i <= r; i++) { sum += nums[i]; reads[i]++; total++; }
          snap({ k, all: true, sum, again, hl: ["for &x in &nums[l..=r] {", "sum += x;"], say: `Upit <code>${l}–${r}</code> opet kreće od nule i čita ${elems(r - l + 1)}. ${again ? `${again === r - l + 1 ? "Sve to je već pročitano" : `Deo toga (${again}) je već pročitan`} u ranijim upitima, ali međuzbirove nismo sačuvali.` : "Ovaj deo još niko nije čitao."} Zbir je <code>${sum}</code>.` });
        }
        sums.push(sum);
        if (k === 0) snap({ k, all: true, sum, hl: ["out.push(sum);"], say: `Prvi odgovor je <code>${sum}</code>. Zapisujemo samo njega, a međuzbirove bacamo.` });
      });
      snap({ answer: show(sums), hl: ["out.push(sum);"], say: `Svi odgovori: <code>${show(sums)}</code>. Za niz dužine ${nums.length} čitali smo ${total} puta. Broj čitanja raste sa svakim novim upitom, i tu je prostor za uštedu.` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, Y = 46, q = f.k != null ? queries[f.k] : null;
      const m = [label("nums", Y + 28, "nums"), ...numsRow(nums, Y, (i) => {
        if (!q) return "idle";
        if (i < q[0] || i > q[1]) return "dim";
        return f.all || i === f.i ? "active" : f.i != null && i < f.i ? "seen" : "idle";
      })];
      if (f.i != null) m.push(mark.pointer("i", left(f.i, n) + S / 2, Y - 3, `${f.sum}`, { down: true, state: "active" }));
      queries.forEach((qq, k) => {
        const done = k < f.sums.length;
        m.push(...queryRow(k, qq, n, 138 + k * 34, { state: k === f.k ? "active" : done ? "seen" : "dim", sum: done ? f.sums[k] : k === f.k ? f.sum : null }));
      });
      m.push(label("readsL", 302, "čitanja"));
      f.reads.forEach((c, i) => m.push(mark.cell("rc" + i, left(i, n), 284, S, 26, c, { size: 15, state: c > 1 ? "compare" : c ? "seen" : "idle" })));
      m.push(mark.text("total", W - 24, 303, `= ${f.total}`, { anchor: "end", cls: "strong", size: 18 }));
      return m;
    },
  };

  // ---------- 2. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiks", tab: "2. Prefiksni zbirovi", name: "Prefiksni zbirovi", file: "prefix", title: "Prefiksni zbirovi: jednom pripremi, pa samo oduzimaj", height: 380,
    time: "O(n + q)", space: "O(n)", best: true,
    lead: "Jednim prolazom zapiše zbir od početka do svake granice između elemenata. Posle toga je svaki raspon razlika dva već zapisana broja, ma koliko bio dugačak.",
    pro: "Svaki upit su dva čitanja, bez obzira na dužinu raspona", con: "Dodatni niz od n + 1 brojeva; posle izmene niza mora ponovo",
    article: [
      ["Ideja: brojevi na granicama", `
        <p>Vrednost <code>p[i]</code> je zbir <b>prvih <code>i</code></b> elemenata. Najlakše ju je zamisliti kao broj koji stoji na granici između dva elementa i kaže koliko se skupilo sve do nje. Zato su polja niza <code>p</code> na crtežu pomerena za pola mesta, i zato ih ima jedno više.</p>
        <p>Raspon je komad između dve granice. Njegov zbir je razlika brojeva na te dve granice, baš kao što se dužina puta između dva mesta dobije oduzimanjem brojeva na kilometraži.</p>`],
      ["Zašto je tačno", `
        <p>U <code>p[r + 1]</code> su sabrani elementi od 0 do <code>r</code>, a u <code>p[l]</code> elementi od 0 do <code>l − 1</code>. Drugi zbir je ceo sadržan u prvom, pa posle oduzimanja ostaju tačno elementi od <code>l</code> do <code>r</code>. Nigde nije bilo važno da li su brojevi pozitivni.</p>`],
      ["Otkud + 1", `
        <p>Da smo pamtili zbir <i>zaključno sa</i> <code>i</code>, upit koji počinje od nule tražio bi vrednost na mestu <code>−1</code>, i morao bi da bude poseban slučaj. Nula na početku (<code>p[0] = 0</code>, zbir praznog dela) ga uklanja: upit <code>0–r</code> je <code>p[r + 1] − p[0]</code>, kao i svaki drugi.</p>
        <p>Cena je pomeranje indeksa za jedan. Najčešća greška je <code>p[r] − p[l]</code>, koja izgubi poslednji element. Ako su granice poluotvorene, kao <code>l..r</code> u Rustu, tačno je baš to, pa pomeranje nestaje.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n + q).</b> Priprema je jedan prolaz, a upit dva čitanja i jedno oduzimanje. Za 10.000 elemenata i 10.000 upita to je dvadesetak hiljada računskih radnji, prema oko 50 miliona kod prvog rešenja.</p>
        <p><b>Memorija O(n).</b> Jedan niz od <code>n + 1</code> brojeva.</p>`],
      ["Zamke", `
        <ul><li><b>Izmena jednog elementa</b> kvari sve zbirove desno od njega. Ako izmene i upiti dolaze pomešano, treba druga struktura: Fenwickovo ili segmentno stablo, gde i izmena i upit traju O(log n).</li>
        <li><b>Minimum i maksimum ne mogu ovako.</b> Oduzimanje radi jer se sabiranje može poništiti. Iz najmanjeg broja do kraja i najmanjeg pre početka ne može da se sazna najmanji između.</li>
        <li><b>Prekoračenje.</b> Zbirovi od početka su veći od zbirova raspona. Zbir raspona može da stane u tip, a <code>p</code> da ne stane.</li>
        <li><b>Decimalni brojevi.</b> Oduzimanjem dva velika bliska zbira gubi se tačnost, pa kratak raspon na kraju dugog niza može da bude primetno pogrešan.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Svaki zbir zavisi od prethodnog, pa prevodilac ne može da računa više njih odjednom, kao kod običnog sabiranja. Zato priprema po elementu košta više od sabiranja jednog raspona.</p>
        <p>Prva verzija ovog koda je pisala <code>p[i + 1] = p[i] + x</code>, bez promenljive <code>sum</code>. Izgleda isto, ali svaki korak čita vrednost koja je upravo upisana u memoriju i čeka na nju. Izmereno je bilo nekoliko puta sporije. <code>zip</code> uz to ide kroz oba niza bez provere granica.</p>
        <p>U stvarnom programu <code>p</code> treba napraviti jednom i čuvati uz podatke, na primer u strukturi sa metodom <code>sum(l, r)</code>, a ne praviti ga pri svakom pozivu.</p>`],
      ["Ista ideja drugde", `
        <p>U dve dimenzije (zbir pravougaonika u tabeli) oduzimaju se dva dela, a ugao oduzet dvaput se vrati. Obrnut postupak, niz razlika, dodaje vrednost celom rasponu u dva upisa. A kad se uz prefiks vodi i mapa viđenih zbirova, u jednom prolazu se broje svi rasponi sa zadatim zbirom.</p>`],
    ],
    frames(input) {
      const { nums, queries } = input, n = nums.length, p = prefixOf(nums), f = [], sums = [];
      const snap = (o) => f.push({ sums: [...sums], ...o });
      snap({ known: 1, hl: ["let mut p = vec![0; nums.len() + 1];"], say: `Pravimo <code>p</code>, sa jednim mestom više nego što ima elemenata. Svako polje stoji na <b>granici</b>. Levo od prve granice nema ničega, pa je <code>p[0] = 0</code>.` });
      for (let i = 0; i < n; i++) snap({ known: i + 2, i, hl: ["sum += x;", "*slot = sum;"], say: i === 0
        ? `Sledeća granica: prethodni zbir <code>0</code> plus <code>${nums[0]}</code> daje <code>${p[1]}</code>. Toliko se skupilo do tog mesta.`
        : `<code>p[${i + 1}] = p[${i}] + nums[${i}] = ${p[i]} + ${par(nums[i])} = ${p[i + 1]}</code>.${i === 1 ? " Samo jedno sabiranje po elementu, jer sve pre toga već piše u prethodnom polju." : ""}${i === n - 1 ? ` Priprema je gotova: ${n} ${n === 1 ? "sabiranje" : "sabiranja"}, jednom za sve upite.` : ""}` });
      const HL = ["queries.iter().map(|&(l, r)| p[r + 1] - p[l]).collect()"];
      queries.forEach(([l, r], k) => {
        const s = p[r + 1] - p[l];
        if (k === 0) snap({ known: n + 1, k, q: [l, r], hl: HL, say: `Upit <code>${l}–${r}</code>. Treba nam granica odmah posle raspona, <code>p[${r + 1}] = ${p[r + 1]}</code>, i granica tačno pre njega, <code>p[${l}] = ${p[l]}</code>. Elemente između ne čitamo.` });
        sums.push(s);
        const wrong = p[r] - p[l];
        snap({ known: n + 1, k, q: [l, r], sum: s, hl: HL, say: k === 0
          ? `<code>${p[r + 1]} − ${par(p[l])} = ${s}</code>. Ko bi napisao <code>p[${r}]</code> umesto <code>p[${r + 1}]</code>, dobio bi <code>${wrong}</code>${wrong === s ? ", što je ovde slučajno isto, jer je poslednji element nula" : `, bez poslednjeg elementa <code>${nums[r]}</code>`}.`
          : `Upit <code>${l}–${r}</code>: <code>p[${r + 1}] − p[${l}] = ${p[r + 1]} − ${par(p[l])} = ${s}</code>. ${r - l + 1 > 3 ? `Dužina raspona je ${r - l + 1}, a opet samo dva čitanja.` : "Dva čitanja, kao i za svaki drugi raspon."}` });
      });
      const naiveReads = queries.reduce((a, [l, r]) => a + r - l + 1, 0);
      snap({ known: n + 1, answer: show(sums), hl: HL, say: `Odgovori su <code>${show(sums)}</code>. Ukupno ${n} sabiranja i ${queries.length} oduzimanja, prema ${naiveReads} sabiranja u prvom rešenju. ${naiveReads <= n + queries.length ? "Na ovako malo upita priprema se nije isplatila; svaki sledeći upit je, međutim, skoro besplatan." : "Svaki sledeći upit dodaje samo jedno oduzimanje."}` });
      return f;
    },
    draw(f, input) {
      const { nums, queries } = input, n = nums.length, p = prefixOf(nums), Y = 46, PY = 138, PW = 44;
      const m = [label("nums", Y + 28, "nums"), label("p", PY + 24, "p"), ...numsRow(nums, Y, (i) => (f.i === i ? "active" : f.q ? (i >= f.q[0] && i <= f.q[1] ? "found" : "dim") : "idle"))];
      for (let i = 0; i <= n; i++) {
        let state = i < f.known ? "idle" : "ghost";
        if (f.i != null && i === f.i) state = "compare";
        if (f.i != null && i === f.i + 1) state = "active";
        if (f.q) state = i === f.q[1] + 1 ? "active" : i === f.q[0] ? "compare" : "dim";
        m.push(mark.cell("p" + i, edge(i, n) - PW / 2, PY, PW, 36, i < f.known ? p[i] : "", { sub: i, state, size: 16 }));
      }
      const y = 224;
      queries.forEach((q, k) => {
        const done = k < f.sums.length;
        m.push(...queryRow(k, q, n, y + k * 34, { state: k === f.k ? "active" : done ? "seen" : "dim", sum: done ? f.sums[k] : null }));
      });
      // Granice raspona, od polja p do trake upita.
      if (f.q) for (const [key, i, state] of [["gl", f.q[0], "compare"], ["gr", f.q[1] + 1, "active"]]) m.push(mark.link(key, edge(i, n), PY + 58, edge(i, n), y + f.k * 34 + 24, { state }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata niza",
    layouts: [["n_upita", "n upita"], ["jedan_upit", "jedan upit"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Priprema niza <code>p</code> je uračunata u svaki poziv. Kod „n upita“ ima ih koliko i elemenata, a prosečan raspon je pola niza.",
    verdictTitle: "Izabrano: prefiksni zbirovi",
    verdict(bench, num) {
      const many = at(bench.n_upita, 10000), one = at(bench.jedan_upit, 10000), ten = at(bench.n_upita, 10);
      return `<p>Za 10.000 elemenata i isto toliko upita, sabiranje po upitu traje ${num(Math.round(many.per_query / 100000) / 10)} ms, a prefiksni zbirovi ${num(Math.round(many.prefix / 1000))} µs, zajedno sa pripremom. To je oko <b>${num(Math.round(many.per_query / many.prefix / 10) * 10)} puta</b> brže.</p>
        <ul><li><b>Gde gubi:</b> na jednom jedinom upitu. Za 10.000 elemenata priprema i upit traju ${num(Math.round(one.prefix / 100) / 10)} µs, a obično sabiranje celog niza ${num(Math.round(one.per_query / 100) / 10)} µs. Izbor zato zavisi od <b>broja upita</b>, a ne od dužine niza.</li>
        <li><b>Gde je prelom:</b> priprema košta koliko ${num(Math.round(one.prefix / one.per_query))} sabiranja celog niza, pa se vraća već posle nekoliko dugih upita. Ako su rasponi kratki, treba ih više.</li>
        <li><b>Na sitnom ulazu je svejedno:</b> 10 elemenata i 10 upita su ${num(Math.round(ten.per_query))} prema ${num(Math.round(ten.prefix))} ns.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Kod „n upita“ deset puta duži niz prvom rešenju donosi skoro sto puta više posla: deset puta više upita, i svaki deset puta duži. Drugom donosi oko dvadeset puta više, jer deo vremena ode na spremanje sve većih nizova.</p>
        <p>Kod jednog upita obe linije rastu isto, samo je druga viša. Tu prefiksni zbirovi rade sav svoj posao, a nemaju na čemu da ga naplate.</p>`],
      ["Zašto je obično sabiranje tako brzo", `
        <p>Deset hiljada brojeva za dve mikrosekunde je pet brojeva u nanosekundi. To je moguće jer redosled sabiranja nije važan, pa procesor sabira više njih odjednom. Kod prefiksnih zbirova svaki međurezultat je potreban i zavisi od prethodnog, pa te prečice nema.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Fenwickovo i segmentno stablo.</b> I izmena i upit su O(log n). Pravi izbor kad se niz menja između upita, a kad se ne menja, samo sporiji od prefiksnih zbirova.</li>
        <li><b>Tabela svih raspona.</b> Upit je jedno čitanje umesto dva, ali tabela ima oko n²/2 polja. Za 10.000 elemenata to je 400 MB da bi se uštedelo jedno oduzimanje.</li>
        <li><b>Proizvod umesto zbira.</b> Deljenje poništava množenje samo dok nema nule, pa treba poseban postupak.</li></ul>`],
    ],
  };

  LC.start({
    title: "Prefix sums", group: "Arrays",
    summary: "Zbirovi raspona u nizu koji se ne menja: jedan prolaz zapiše zbirove od početka, pa je svaki upit jedno oduzimanje.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 28 }, { id: "queries", label: "upiti", size: 22 }],
      presets: [
        { label: "Upiti koji se preklapaju", values: { nums: "3, -1, 4, 1, -5, 9, 2, 6", queries: "2-5, 0-7, 3-6, 1-6" } },
        { label: "Samo jedan upit", values: { nums: "3, -1, 4, 1, -5, 9, 2, 6", queries: "2-5" } },
        { label: "Raspon od jednog elementa", values: { nums: "3, -1, 4, 1, -5, 9, 2, 6", queries: "4-4, 0-0, 7-7" } },
        { label: "Zbir koji se poništi", values: { nums: "5, -5, 2, -2, 7", queries: "0-1, 0-3, 1-4" } },
      ],
      parse({ nums, queries }) {
        const list = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^[-−]?\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 2 cifre.`); return parseInt(s.replace("−", "-"), 10); });
        if (list.length < 1 || list.length > 8) throw new Error("Za prikaz treba između 1 i 8 brojeva.");
        const qs = queries.split(/[\s,;]+/).filter(Boolean).map((s) => {
          const m = /^(\d+)[-–](\d+)$/.exec(s);
          if (!m) throw new Error(`„${s}“: upit se piše kao l-r, na primer 2-5.`);
          const l = Number(m[1]), r = Number(m[2]);
          if (l > r || r >= list.length) throw new Error(`Upit ${s}: treba l ≤ r, a najveći indeks je ${list.length - 1}.`);
          return [l, r];
        });
        if (qs.length < 1 || qs.length > 4) throw new Error("Za prikaz treba između 1 i 4 upita.");
        return { nums: list, queries: qs };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi i upiti sa oba kraja uključena.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 8), nums = Array.from({ length: n }, () => Math.floor(rnd() * 19) - 9);
        const queries = Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => { const l = Math.floor(rnd() * n); return [l, l + Math.floor(rnd() * (n - l))]; });
        return { nums, queries };
      },
      valid: (input, ans) => ans === show(answers(input)),
    },
    scenes: [task, naive, prefix],
    compare,
  });
})();
