// Kth Smallest Element in a Sorted Matrix: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 42, P = 46, X0 = 60, Y = 66, PX = 350, H = 400, MAX_N = 5;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const act = (n, one, few) => plural(n, one, few, one);
  const spot = (r, c) => `red ${r}, kolona ${c}`;

  // ---------- račun ----------
  const sorted = (m) => m.flat().sort((a, b) => a - b);
  const kth = ({ m, k }) => sorted(m)[k - 1];

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const head = (k, right) => [strong("k", 24, 30, `k = ${k}`, { size: 17 }), ...(right ? [label("right", W - 24, 30, right, { anchor: "end", size: 15 })] : [])];
  function grid(m, look) {
    const out = [];
    for (let c = 0; c < m.length; c++) out.push(label("c" + c, X0 + c * P + S / 2, Y - 9, c, { anchor: "middle" }));
    m.forEach((row, r) => {
      out.push(label("r" + r, X0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end" }));
      row.forEach((v, c) => out.push(mark.cell(`v${r},${c}`, X0 + c * P, Y + r * P, S, S, v, { state: look(r, c, v) ?? "idle", size: String(v).length > 2 ? 14 : 17 })));
    });
    return out;
  }
  /** Brojevi u jednom redu ispod tabele, najviše 25. */
  const LY = 344;
  const list = (title, items, look) => [label("lt", 18, LY - 10, title), ...items.map((v, i) => mark.cell("l" + i, 18 + i * 29, LY, 27, 28, v, { size: 13, state: look(i, v) }))];
  const lines = (rows) => rows.map((t, i) => [t, i]).filter(([t]) => t).map(([t, i]) => mark.text("n" + i, PX, 90 + i * 28, t, { size: 15, cls: i ? "" : "strong" }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Uređeni su i redovi i kolone, ali ne i cela tabela", height: H,
    lead: "Svaki red raste nadesno, a svaka kolona nadole. Koji bi broj bio na k-tom mestu kad bi se svi brojevi iz tabele poređali po veličini?",
    frames({ m, k }) {
      const n = m.length, v = kth({ m, k }), all = m.flat(), read = all[k - 1], less = all.filter((x) => x < v).length, same = all.filter((x) => x === v).length, at = [Math.floor((k - 1) / n), (k - 1) % n];
      const f = [];
      f.push({ kind: "plain", text: [`${n} × ${n}, ukupno ${numbers(n * n)}`], say: `Tabela je kvadratna, ${n} × ${n}. Traži se broj koji je po veličini ${k}. od ${n * n}, počev od najmanjeg.` });
      f.push({ kind: "read", at, text: [`${k}. po redu čitanja: ${read}`, spot(...at)], say: `Prva pomisao je da se tabela čita red po red i odbroji ${k}. Tako se stigne do broja ${read}. ${read === v ? "Ovde je to slučajno i tačan odgovor. U opštem slučaju nije, jer naredni red sme da počne manjim brojem od kraja prethodnog." : `To nije odgovor: naredni red počinje manjim brojem od kraja prethodnog, pa se redovi ne nadovezuju.`}` });
      f.push({ kind: "less", v, text: [`manjih od ${v}: ${less}`], say: less ? `Istaknuti su svi brojevi manji od ${v}. Ima ih ${less}. U svakom redu stoje na početku, a naniže ih je sve manje ili jednako, pa im je ivica kao stepenice.` : `Od ${v} nema manjih brojeva u tabeli, jer je to njen najmanji.` });
      f.push({ kind: "same", v, text: [`manjih od ${v}: ${less}`, `jednakih ${v}: ${same}`, `mesta od ${less + 1} do ${less + same}`], say: `Broj ${v} se javlja ${same === 1 ? "jednom" : `${same} puta`}, i ${same === 1 ? `zauzima mesto ${less + 1}` : `zauzima mesta od ${less + 1} do ${less + same}`}. Jednaki se ne spajaju u jedan: svaki zauzima svoje mesto.` });
      f.push({ kind: "same", v, answer: v, text: [`odgovor: ${v}`, `${less} < ${k} ≤ ${less + same}`], say: `Mesto ${k} je ${same === 1 ? "baš to" : "među njima"}, pa je odgovor ${v}. Za proveru su dovoljna dva broja: koliko je manjih, i koliko ih nije veće. <b>Na tome počiva izabrano rešenje.</b>` });
      return f;
    },
    draw(f, { m, k }) {
      const look = { plain: () => "idle", read: (r, c) => (r === f.at[0] && c === f.at[1] ? "active" : r * m.length + c < k ? "compare" : "idle"), less: (r, c, v) => (v < f.v ? "seen" : "idle"), same: (r, c, v) => (v < f.v ? "seen" : v === f.v ? "found" : "idle") }[f.kind];
      return [...head(k), ...grid(m, look), ...lines(f.text)];
    },
    article: [
      ["Šta se traži", `
        <p>Data je kvadratna tabela u kojoj svaki red i svaka kolona rastu, uz dozvoljene jednake brojeve. Vrati broj koji je po veličini k-ti, počev od najmanjeg:</p>
        <pre> 1  5  9
10 11 13      k = 8   ->  13
12 13 15</pre>
        <p>Poređani po veličini, brojevi su 1, 5, 9, 10, 11, 12, 13, 13, 15. Osmi je 13. Da se 13 računa samo jednom, osmi bi bio 15, a to nije ono što se pita.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela je n × n, a n je od 1 do 300.</li>
        <li>Brojevi su od −10⁹ do 10⁹.</li>
        <li>k je između 1 i n², pa odgovor uvek postoji.</li>
        <li>Traži se rešenje koje troši <b>manje od O(n²) memorije</b>. Kopija cele tabele to ne ispunjava.</li></ul>`],
      ["Šta se o tabeli zna", `
        <p>Gornji levi ugao je najmanji broj, a donji desni najveći. Sve ostalo je delimično: broj u redu r i koloni c sigurno nije manji ni od jednog levo i iznad sebe, pa ispred njega može da stane bar (r + 1)(c + 1) − 1 drugih. O brojevima gore desno i dole levo od njega ne zna se ništa.</p>
        <p>Zato se mesto k-tog broja ne može izračunati. Broj na sredini tabele ne mora da bude srednji po veličini.</p>`],
      ["Zamke", `
        <ul><li><b>Odbrojavanje po redovima.</b> Tačno je samo kad se redovi nadovezuju, kao u zadatku ${problem("0074", "search_2d_matrix", "zadatak", "Search a 2D Matrix")}. Početni primer tu pogreši.</li>
        <li><b>Brojanje različitih.</b> Jednaki brojevi zauzimaju po jedno mesto svaki.</li>
        <li><b>Negativni brojevi</b> menjaju zaokruživanje pri deljenju, pa sredina između dva broja lako ispadne pogrešna. O tome više kod trećeg rešenja.</li></ul>`],
    ],
  };

  // ---------- 1. sve u jedan niz ----------
  const flatten = {
    id: "jedan_niz", tab: "1. Sve u jedan niz", name: "Sve u jedan niz", file: "flatten", title: "Prepiši tabelu, pa izdvoji k-ti", height: H,
    time: "O(n²)", space: "O(n²)",
    lead: "Kad su svi brojevi u jednom nizu, k-ti se dobija jednim pozivom iz biblioteke. Niz se pri tome ne uređuje ceo.",
    pro: "Tri reda koda, radi i za neuređenu tabelu, a na malim je među najbržima", con: "Prepisuje celu tabelu, a zadatak baš to hoće da izbegne",
    why: [["Prednost", "Čita redom i ne zavisi od rasporeda brojeva."], ["Mana", "Za 300 × 300 je to 90.000 brojeva u kopiji."]],
    frames({ m, k }) {
      const f = [], v = kth({ m, k }), n = m.length;
      f.push({ row: -1, all: [], hl: ["let mut all = matrix.concat();"], say: `Pravi se nov niz za ${n === 1 ? "jedini broj" : n === 2 ? "sva 4 broja" : `svih ${n * n} brojeva`}. To što su redovi i kolone uređeni neće se koristiti.` });
      for (let r = 0; r < n; r++) f.push({ row: r, all: m.slice(0, r + 1).flat(), hl: ["let mut all = matrix.concat();"], say: `Prepisuje se red ${r}. ${r === 1 ? (m[1][0] < m[0][n - 1] ? `Posle ${m[0][n - 1]} dolazi ${m[1][0]}, pa niz više nije uređen.` : "Zasad je niz i dalje uređen, ali na to ne sme da se računa.") : ""}` });
      const all = m.flat(), left = [], right = []; let same = all.filter((x) => x < v).length;
      for (const x of all) if (x < v) left.push(x); else if (x > v) right.push(x); else if (same++ < k - 1) left.push(x); else if (same > k) right.push(x);
      const parts = [...left, v, ...right];
      f.push({ row: n, all: parts, at: k - 1, hl: ["let (_, kth, _) = all.select_nth_unstable(k as usize - 1);"], say: `Niz se deli oko mesta ${k - 1}, jer se mesta broje od nule. ${left.length ? `Levo je ${numbers(left.length)} koji nisu veći` : "Levo nema ničega"}, a ${right.length ? `desno ${numbers(right.length)} koji nisu manji` : "desno nema ničega"}. ${n > 1 ? "Unutar ta dva dela redosled nije važan, i ne uređuje se." : ""}` });
      f.push({ row: n, all: parts, at: k - 1, answer: v, hl: ["*kth"], say: `Na mestu ${k - 1} je ${v}, i to je odgovor. Pročitani su svi brojevi, i svi su prepisani.` });
      return f;
    },
    draw: (f, { m, k }) => [...head(k, `prepisano: ${f.all.length}`), ...grid(m, (r) => (r === f.row ? "active" : r < f.row ? "seen" : "idle")),
      ...(f.at == null ? [] : lines([f.answer == null ? `mesto ${f.at} u podeljenom nizu` : `odgovor: ${f.answer}`])),
      ...list("all", f.all, (i) => (f.at == null ? (i >= f.row * m.length ? "active" : "seen") : i === f.at ? "found" : i < f.at ? "compare" : "dim"))],
    article: [
      ["Ideja", `<p>Pitanje „koji je k-ti po veličini“ ima gotov odgovor za običan niz. Zato se tabela prvo pretvori u niz. ${concept("izbor-k-tog-elementa", "Izbor k-tog elementa")} zatim razdvoji manje od većih, bez uređivanja jednih i drugih.</p>`],
      ["Zašto je tačno", `<p>Posle podele je na mestu k − 1 onaj broj koji bi tu stajao i da je niz uređen. Levo od njega je tačno k − 1 brojeva, i nijedan nije veći. Za jednake nije važno koji je na kojoj strani, jer se vraća vrednost, a ne položaj.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>, i u najgorem slučaju: podela iz biblioteke je linearna po dužini niza, a niz ima n² brojeva. <b>Memorija, O(n²)</b>: za n = 300 kopija ima 90.000 brojeva, oko 360 kB. Baš to dodatno pitanje iz zadatka ne dozvoljava.</p>`],
      ["Zašto se ipak često isplati", `<p>Za malu tabelu je kopija beznačajna, a kod nema nijednu granicu na kojoj bi se pogrešilo. Drugi razlog je što ne traži ništa od ulaza. Kad nije sigurno da tabela zaista raste u oba pravca, ovo je jedino rešenje od tri koje i dalje daje tačan odgovor.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("join-i-concat", "concat")} od niza redova pravi jedan niz, sa jednim zauzimanjem memorije.</li>
        <li>${code("select_nth_unstable")} vraća tri dela: manje, traženi i veće. Od njih treba samo srednji, a ${code("*kth")} čita broj iza reference.</li>
        <li>Mesto je k − 1. Za k = n² bi mesto k bilo iza kraja, i program bi se prekinuo.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const heapScene = {
    id: "gomila", tab: "2. Gomila", name: "Gomila", file: "heap", title: "Skidaj redom od najmanjeg, dok ne dođeš do k-tog", height: H, technique: ["Merging sorted arrays"],
    time: "O(k log n)", space: "O(n)",
    lead: "Svaki red je već uređen niz. Spajaju se kao uređeni nizovi: u gomili je iz svakog otvorenog reda samo prvi broj koji još nije uzet.",
    pro: "Za malo k najbrže: pogleda samo okolinu gornjeg levog ugla", con: "Za k blizu n² prođe kroz celu tabelu, i to najsporije od svih",
    why: [["Prednost", "Posao zavisi od k, a ne od veličine tabele."], ["Mana", "Svaki broj ispred k-tog mora da prođe kroz gomilu."]],
    frames({ m, k }) {
      const n = m.length, f = [], taken = [], order = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
      let heap = [[m[0][0], 0, 0]], opened = false, ended = false, slid = false;
      const snap = (o) => f.push({ heap: [...heap].sort(order), taken: [...taken], ...o });
      snap({ hl: ["let mut heap = BinaryHeap::from([Reverse((matrix[0][0], 0, 0))]);"], say: `U gomili je na početku samo gornji levi ugao, ${m[0][0]}. Manjeg od njega nema. ${k > 1 ? `Treba skinuti ${numbers(k - 1)}, pa pogledati ko je na vrhu.` : "Pošto je k = 1, ništa ne treba skidati."}` });
      for (let i = 1; i < k; i++) {
        heap.sort(order);
        const [v, r, c] = heap.shift(), more = c + 1 < n, open = c === 0 && r + 1 < n, hl = ["let Reverse((_, row, column)) = *top;"];
        taken.push([r, c]);
        if (more) { heap.push([m[r][c + 1], r, c + 1]); hl.push("*top = Reverse((next, row, column + 1));"); } else hl.push("PeekMut::pop(top);");
        if (open) { heap.push([m[r + 1][0], r + 1, 0]); hl.push("heap.push(Reverse((matrix[row + 1][0], row + 1, 0)));"); }
        const next = more ? (slid ? `Menja ga ${m[r][c + 1]} iz istog reda.` : `Na njegovo mesto dolazi sledeći iz istog reda, ${m[r][c + 1]}.`) : ended ? `Red ${r} je potrošen.` : `To je bio kraj reda ${r}, pa ga niko ne menja, i gomila je manja.`;
        const below = open ? (opened ? ` Otvara se red ${r + 1}, brojem ${m[r + 1][0]}.` : ` Uzet je početak reda ${r}, pa se otvara i red ${r + 1}: njegov početak, ${m[r + 1][0]}, nije manji od upravo uzetog, i ranije nije mogao da dođe na red.`) : "";
        slid ||= more; ended ||= !more; opened ||= open;
        snap({ at: [r, c], hl, say: `${i}. po veličini je ${v} (${spot(r, c)}). ${next}${below}` });
      }
      heap.sort(order);
      const [v, r, c] = heap[0];
      snap({ done: [r, c], answer: v, hl: ["heap.peek().expect("], say: `${k > 1 ? `${act(k - 1, k === 2 ? "Skinut je" : "Skinuto je", "Skinuta su")} ${numbers(k - 1)}, i nijedan nije veći od onih koji su ostali.` : ""} Na vrhu je ${v}, dakle ${k}. po veličini. Pogledanih polja: ${taken.length + heap.length} od ${n * n}.` });
      return f;
    },
    draw(f, { m, k }) {
      const inHeap = (r, c) => f.heap.some(([, a, b]) => a === r && b === c), was = (r, c) => f.taken.some(([a, b]) => a === r && b === c), is = (p, r, c) => p && p[0] === r && p[1] === c;
      return [...head(k, `skinuto: ${f.taken.length}`), ...grid(m, (r, c) => (is(f.done, r, c) ? "found" : is(f.at, r, c) ? "active" : inHeap(r, c) ? "compare" : was(r, c) ? "seen" : "idle")),
        label("ht", PX, 66, "gomila, najmanji napred"),
        ...f.heap.map(([v, r, c], i) => mark.cell(`h${r}`, PX, 78 + i * 34, 250, 28, `${v}  (${spot(r, c)})`, { size: 14, state: i === 0 && f.done ? "found" : "compare" })),
        ...list("skinuti, redom", f.taken.map(([r, c]) => m[r][c]), (i) => (i === f.taken.length - 1 && f.at ? "active" : "seen"))];
    },
    article: [
      ["Ideja", `<p>Tabela se posmatra kao n uređenih nizova, jedan po redu. Kad se oni spajaju u jedan, brojevi izlaze po veličini, pa se posle k − 1 skinutih na vrhu nalazi odgovor. To je ${concept("spajanje-sortiranih-nizova", "spajanje uređenih nizova")}, isto kao u zadatku ${problem("0023", "merge_k_lists", "hip", "Merge k Sorted Lists")}, samo se staje ranije.</p>`],
      ["Redovi se otvaraju tek kad zatreba", `<p>Najčešći oblik ovog rešenja na početku stavi u gomilu početke svih redova. Ovde to nije potrebno, jer rastu i kolone: početak reda 5 nije manji od početka reda 4, pa dok je onaj iz reda 4 u gomili, ovaj iza njega nema šta da traži. Red se zato otvara tek kad je uzet početak reda iznad. Za malo k gomila ostane mala, a najveći deo tabele se i ne pogleda.</p>`],
      ["Zašto je tačno", `<p>Za svaki neuzet broj postoji u gomili neki koji nije veći od njega:</p>
        <ul><li>ako je njegov red otvoren, to je prvi neuzet iz tog reda, koji stoji levo od njega ili je baš on;</li>
        <li>ako nije, to je početak poslednjeg otvorenog reda. On još nije uzet, jer bi inače sledeći red bio otvoren.</li></ul>
        <p>Najmanji u gomili je zato najmanji od svih preostalih, i skidanje ide tačno po veličini.</p>`],
      ["Složenost", `<p><b>Vreme, O(k log n)</b>: k puta se menja vrh, a gomila ima najviše n članova. Za k = n² je to O(n² log n), gore i od prepisivanja cele tabele. <b>Memorija, O(n)</b>, što ispunjava dodatni zahtev.</p>`],
      ["Kad je k veliko", `<p>Tabela je simetrična: iz donjeg desnog ugla se na isti način skida od najvećeg. Kad je k veće od polovine n², bolje je krenuti otuda i skinuti n² − k brojeva. To prepolovi najgori slučaj, ali srednji broj po veličini ostaje skup, pa se time izbor rešenja ne menja.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("binaryheap", "BinaryHeap")} na vrhu drži najveći, pa ${concept("reverse", "Reverse")} okreće poređenje.</li>
        <li>${code("peek_mut")} dozvoljava da se vrh zameni na licu mesta. Gomila se sredi jednom, kad ${code("top")} nestane. Zato ${code("drop(top)")} stoji pre dodavanja novog reda: dok ${code("top")} postoji, gomila je pozajmljena.</li>
        <li>${code("PeekMut::pop(top)")} uklanja vrh kad u redu više nema brojeva.</li></ul>`],
    ],
  };

  // ---------- 3. pretraga po vrednosti ----------
  /** Krugovi pretrage: sredina, prebrojavanje i nove granice. */
  function rounds({ m, k }) {
    const all = m.flat(), out = [];
    let low = Math.min(...all), high = Math.max(...all);
    while (low < high) {
      const middle = low + Math.floor((high - low) / 2), upTo = all.filter((v) => v <= middle), below = Math.max(...upTo), above = Math.min(...all.filter((v) => v > middle)), enough = upTo.length >= k;
      out.push({ low, high, middle, total: upTo.length, below, above, enough, next: enough ? [low, below] : [above, high] });
      [low, high] = out.at(-1).next;
    }
    return { out, low };
  }
  const box = (key, i, name, v, state) => [label(key + "l", PX + i * 126 + 52, 66, name, { anchor: "middle" }), mark.cell(key, PX + i * 126, 76, 104, 40, v, { size: 18, state })];
  const search = {
    id: "po_vrednosti", tab: "3. Pretraga po vrednosti", name: "Pretraga po vrednosti", file: "value_search", title: "Polovi raspon brojeva, a tabelu samo prebrojavaj", height: H, best: true, technique: ["Binary search on the answer", "Staircase search"],
    time: "O(n log W)", space: "O(1)",
    lead: "Odgovor je negde između najmanjeg i najvećeg broja. Za svaku vrednost između njih može brzo da se prebroji koliko brojeva nije veće od nje, i to kaže u kojoj je polovini odgovor.",
    pro: "Bez dodatne memorije, i najbrže na velikim tabelama kad k nije malo", con: "Za malo k svaki krug ipak kreće od pune širine, dok gomila pogleda samo ugao",
    why: [["Zašto ovo", "Jedno prebrojavanje traži najviše 2n koraka, a krugova je najviše 31."], ["Ključ", "Granice su uvek brojevi iz tabele, pa je to i odgovor."]],
    frames(input) {
      const { m, k } = input, n = m.length, f = [], { out, low } = rounds(input);
      const first = [m[0][0], m[n - 1][n - 1]];
      f.push({ low: first[0], high: first[1], fresh: "both", text: [], hl: ["let mut low = matrix[0][0];", "let mut high = *matrix.last()"], say: `Najmanji broj je u gornjem levom uglu, ${first[0]}, a najveći u donjem desnom, ${first[1]}. ${first[0] === first[1] ? "Isti su, pa su svi brojevi u tabeli jednaki." : `Odgovor je između njih. Polovi se taj raspon vrednosti, a ne tabela.`}` });
      out.forEach((q, i) => {
        const base = { low: q.low, high: q.high, middle: q.middle };
        if (i === 0) {
          f.push({ ...base, fresh: "middle", counted: [], text: [], hl: ["let middle = low + (high.abs_diff(low) / 2) as i32;"], say: `Sredina raspona je ${q.middle}. ${m.flat().includes(q.middle) ? "Slučajno postoji i u tabeli, ali to nije potrebno." : "Tog broja u tabeli nema, i to ne smeta."} Pitanje je koliko brojeva nije veće od ${q.middle}.` });
          const counted = []; let total = 0, before = n;
          for (const [r, row] of m.entries()) {
            const width = row.filter((v) => v <= q.middle).length;
            counted.push(width); total += width;
            f.push({ ...base, counted: [...counted], row: r, text: [`red ${r}: ${width}`, `ukupno: ${total}`], hl: !width ? ["while width > 0 && row[width - 1] > middle {", "if width == 0 {"] : width < before ? ["while width > 0 && row[width - 1] > middle {", "total += width;"] : ["total += width;"], say: `Red ${r}: ${width ? `do ${q.middle} ih je ${width}` : `nijedan nije do ${q.middle}`}. ${width < before ? `${before - width === 1 ? "Otpala je kolona" : "Otpale su kolone"} ${width === before - 1 ? width : `od ${width} do ${before - 1}`}${r < n - 1 && width ? ", i niže se više ne gleda" : ""}.${!width && r < n - 1 ? " Nije ostala nijedna, a niže su brojevi još veći, pa se ostali redovi preskaču." : ""}` : "Širina ostaje ista, pa je bilo dovoljno jedno poređenje."}` });
            before = width;
            if (!width) break;
          }
        } else {
          f.push({ ...base, fresh: "middle", counted: m.map((row) => row.filter((v) => v <= q.middle).length), text: [`do ${q.middle}: ${q.total}`], hl: ["let middle = low + (high.abs_diff(low) / 2) as i32;", "total += width;"], say: `Sredina između ${q.low} i ${q.high} je ${q.middle}. Istim hodom se prebroji: ${numbers(q.total)} ${plural(q.total, "nije veći", "nisu veća", "nije veće")} od ${q.middle}.` });
        }
        const lastRound = q.next[0] === q.next[1];
        f.push({ low: q.next[0], high: q.next[1], fresh: q.enough ? "high" : "low", text: [`do ${q.middle}: ${q.total}`, `traži se bar ${k}`, q.enough ? `najveći do ${q.middle}: ${q.below}` : `najmanji iznad ${q.middle}: ${q.above}`], hl: [q.enough ? "high = below;" : "low = above;"], say: q.enough ? `${q.total} nije manje od ${k}, pa ${k}. broj nije veći od ${q.middle}. ${q.below === q.middle ? `Gornja granica postaje ${q.below}, koji je i sam u tabeli.` : `Između ${q.below} i ${q.middle} u tabeli nema ničega, pa granica silazi pravo na ${q.below}.`}` : `${q.total} je manje od ${k}, pa je ${k}. broj veći od ${q.middle}. Prvi veći koji postoji je ${q.above}, i to je nova donja granica.${lastRound ? "" : " Ono ispod nje otpada."}` });
      });
      f.push({ low, high: low, fresh: "done", answer: low, text: [`odgovor: ${low}`, `krugova: ${out.length}`], hl: ["while low < high {"], say: `Granice su se srele na ${low}. Odgovor je sve vreme bio između njih, a obe su uvek bile brojevi iz tabele, pa je ${low} i u tabeli i na ${k}. mestu.` });
      return f;
    },
    draw(f, { m, k }) {
      const on = (name) => (f.fresh === "done" ? "found" : f.fresh === name || (f.fresh === "both" && name !== "middle") ? "active" : "idle");
      return [...head(k), ...grid(m, (r, c, v) => {
        if (f.fresh === "done") return v === f.low ? "found" : "dim";
        if (f.counted) return r === f.row ? (c < f.counted[r] ? "active" : "compare") : r < f.counted.length ? (c < f.counted[r] ? "seen" : "dim") : "idle";
        return v < f.low || v > f.high ? "dim" : v === f.low || v === f.high ? "active" : "idle";
      }), ...box("low", 0, "low", f.low, on("low")), ...(f.middle == null ? [] : box("mid", 1, "middle", f.middle, on("middle"))), ...box("high", 2, "high", f.high, on("high")),
        ...f.text.map((t, i) => mark.text("n" + i, PX, 156 + i * 28, t, { size: 15, cls: i === 0 ? "strong" : "" }))];
    },
    article: [
      ["Ideja", `<p>Tabela ne može da se prepolovi jednim poređenjem, ali mogući odgovori mogu, jer su to brojevi na pravoj. Za svaku vrednost x važi: ako u tabeli ima bar k brojeva koji nisu veći od x, k-ti nije veći od x. Ako ih je manje od k, k-ti je veći. To je ${concept("pretraga-po-odgovoru", "binarna pretraga po odgovoru")}: ne traži se mesto u nizu, nego vrednost na kojoj se odgovor na pitanje menja.</p>`],
      ["Prebrojavanje u 2n koraka", `<p>Brojevi koji nisu veći od x stoje levo od stepenaste granice. Prvi red se smanjuje od desnog kraja dok ne ostanu samo oni do x. U sledećem redu se nastavlja <b>od iste širine</b>, jer je kolona koja je bila prevelika iznad prevelika i ispod. Širina se ukupno smanji najviše n puta, a redova je n. Kad padne na nulu, ostali redovi se preskaču. To je ${concept("stepenicasta-pretraga", "stepeničasta pretraga")} iz zadatka ${problem("0240", "search_a_2d_matrix_2", "stepenice", "Search a 2D Matrix II")}, samo se umesto traženja sabiraju širine.</p>`],
      ["Zašto je broj na kom stane zaista u tabeli", `<p>Sredina raspona obično nije broj iz tabele, pa pitanje nije suvišno. Ovde je odgovor kratak: ${code("low")} i ${code("high")} nikad ne uzimaju sredinu, nego najbliži postojeći broj ispod ili iznad nje. Na početku su to uglovi tabele, a posle svakog kruga opet brojevi iz nje. Na kraju su jednaki, pa je i odgovor broj iz tabele.</p>
        <p>U uobičajenom obliku se piše ${code("high = middle")} i ${code("low = middle + 1")}, i granice mogu da budu bilo šta. I on je tačan, ali dokaz ide drugačije. Neka je c(x) broj polja koja nisu veća od x. Pretraga stane na najmanjem v za koje je c(v) ≥ k. Tada je c(v − 1) &lt; k, pa se c promenilo baš između v − 1 i v. Razlika c(v) − c(v − 1) je broj polja <b>jednakih</b> v, i veća je od nule. Dakle, v je u tabeli.</p>`],
      ["Zašto je tačno i k-ti po redu", `<p>Stalno važi ${code("low ≤ k-ti ≤ high")}. Kad je do sredine bar k brojeva, k-ti je među njima, pa nije veći ni od najvećeg takvog. Kad ih je manje od k, k-ti je među onima iznad sredine, pa nije manji od najmanjeg takvog. Svaki krug bar prepolovi razliku između granica, pa se petlja završava.</p>`],
      ["Sredina bez prekoračenja i bez petlje u krug", `<ul>
        <li>${code("(low + high) / 2")}: zbir dva velika broja može da ne stane u ${code("i32")}. Po ograničenjima zadatka najviše je 2 · 10⁹, i to jedva staje, ali kod koji to podrazumeva pukne na prvom većem ulazu.</li>
        <li>Deljenje u Rustu zaokružuje <b>ka nuli</b>. Za −3 i −2 je zbir −5, a −5 / 2 = −2, što je gornja granica. U uobičajenom obliku ${code("high = middle")} tada ništa ne promeni, i petlja se vrti zauvek.</li>
        <li>${code("high - low")} je po ograničenjima u redu, ali za ceo opseg ${code("i32")} nije: od najmanjeg do najvećeg ima preko četiri milijarde.</li>
        <li>${concept("abs-diff", "abs_diff")} vraća razliku kao ${code("u32")}, gde uvek staje. Polovina od nje opet staje u ${code("i32")}, a dodata na ${code("low")} uvek daje broj koji je bar ${code("low")} i manji od ${code("high")}.</li></ul>`],
      ["Složenost", `<p><b>Vreme, O(n log W)</b>, gde je W razlika između najvećeg i najmanjeg broja. Ona je najviše 2 · 10⁹, pa je krugova najviše 31. Za n = 300 jedan krug ima najviše 600 koraka, ukupno ispod 19.000, prema 90.000 brojeva u tabeli. <b>Memorija, O(1).</b></p>
        <p>Broj krugova ne zavisi od n. Zato je na maloj tabeli ova pretraga nesrazmerno skupa, a na velikoj jeftina.</p>`],
      ["Šta donosi skok na postojeći broj", `<p>Kad se granica pomeri na najbliži broj iz tabele, preskoči se prazan deo raspona. Kod malih tabela su praznine velike, pa krugova bude mnogo manje. Cena je pamćenje još dva broja usput. U najgorem slučaju broj krugova ostaje isti.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 378, title: "Kth Smallest Element in a Sorted Matrix", difficulty: "Srednje", url: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/",
    meta: {
      date: "2026-12-30",
      card: "najveci-k",
      summary: "Koji je k-ti broj po veličini u tabeli čiji redovi i kolone rastu, uz manje memorije od same tabele?",
      topics: ["Matrix", "Sorting"],
      techniques: ["Binary search on the answer", "Merging sorted arrays", "Quickselect", "Staircase search"],
      structures: ["BinaryHeap", "Matrix", "Vec"],
      rust: ["abs_diff", "BinaryHeap", "get", "if let", "join and concat", "Reverse"],
    },
    input: {
      fields: [{ id: "matrix", label: "matrix", size: 44 }, { id: "k", label: "k", size: 4 }],
      presets: [
        { label: "Po redu čitanja bi promašio", values: { matrix: "-9 -4 1 5 12; -7 -4 3 8 14; -2 2 6 8 17; 1 5 9 11 19; 4 10 13 18 25", k: "12" } },
        { label: "LeetCode 1", values: { matrix: "1 5 9; 10 11 13; 12 13 15", k: "8" } },
        { label: "LeetCode 2", values: { matrix: "-5", k: "1" } },
        { label: "Zamka: sredina kod negativnih", values: { matrix: "-3 -2; -2 -2", k: "1" } },
        { label: "Svi jednaki", values: { matrix: "7 7 7; 7 7 7; 7 7 7", k: "5" } },
        { label: "Malo k", values: { matrix: "1 2 30 40 50; 3 31 41 51 60; 32 42 52 61 70; 43 53 62 71 80; 54 63 72 81 90", k: "3" } },
        { label: "Najveći broj, k = n²", values: { matrix: "1 4 7 11; 2 5 8 12; 3 6 9 16; 10 13 14 17", k: "16" } },
      ],
      parse(q) {
        const m = q.matrix.replace(/−/g, "-").replace(/\]\s*,\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((r) => r.split(/[\s,]+/).filter(Boolean).map((t) => { if (!/^-?\d{1,2}$/.test(t)) throw new Error(`matrix: „${t}“ nije ceo broj od -99 do 99.`); return +t || 0; })).filter((r) => r.length);
        if (!m.length || m.length > MAX_N) throw new Error(`matrix: za prikaz treba od 1 do ${MAX_N} redova. Razdvajaju se sa ;`);
        if (m.some((r) => r.length !== m.length)) throw new Error(`matrix: tabela mora da bude kvadratna, a redova je ${m.length}.`);
        if (m.some((r) => r.some((x, i) => i && x < r[i - 1]))) throw new Error("matrix: svaki red mora da raste sleva nadesno.");
        if (m.some((r, i) => i && r.some((x, c) => x < m[i - 1][c]))) throw new Error("matrix: svaka kolona mora da raste odozgo nadole.");
        const k = +q.k, top = m.length ** 2;
        if (!/^\d{1,2}$/.test(q.k.trim()) || k < 1 || k > top) throw new Error(`k: ceo broj od 1 do ${top}, koliko ima brojeva u tabeli.`);
        return { m, k };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), n = 1 + r(MAX_N), jump = [1, 2, 4, 14][r(4)], start = r(60) - 50, m = [];
        for (let i = 0; i < n; i++) { m.push([]); for (let j = 0; j < n; j++) m[i].push(Math.max(i ? m[i - 1][j] : start, j ? m[i][j - 1] : start) + r(jump)); }
        return { m: m.map((row) => row.map((v) => Math.min(v, 99))), k: 1 + r(n * n) };
      },
      /** Nezavisno od scena: broj postoji, i njegova mesta pokrivaju k. */
      valid({ m, k }, v) {
        const all = m.flat(), less = all.filter((x) => x < v).length, upTo = all.filter((x) => x <= v).length;
        return less < k && k <= upTo;
      },
    },
    scenes: [task, flatten, heapScene, search],
    compare: {
      nLabel: "strana tabele",
      race: [5, 10, 30, 100, 300],
      layouts: [["middle", "ceo raspon, srednji broj"], ["start", "ceo raspon, k = n"], ["end", "ceo raspon, k = n²"], ["few", "brojevi 0–20, srednji"]],
      benchNote: "Medijana 21 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugu tabelu. Funkcija tabelu dobija u vlasništvo i mora da je odbaci. To je posebno izmereno i oduzeto od svakog rešenja.",
      verdictTitle: "Izabrano: pretraga po vrednosti",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const mid = at("middle", 300), start = at("start", 300), end = at("end", 300), few = at("few", 300), names = { flatten: "sve u jedan niz", heap: "gomila" }, kinds = { middle: "srednji broj", start: "k = n", end: "k = n²", few: "brojevi od 0 do 20" };
        const loses = Object.keys(kinds).map((l) => {
          const worse = bench[l].map((r) => [r, r.flatten < r.heap ? "flatten" : "heap"]).filter(([r, key]) => r.value_search > r[key] * 1.05);
          return worse.length ? `<li>${kinds[l]}: ${worse.map(([r, key]) => `n = ${r.n}, ${names[key]} ${t(r[key])} prema ${t(r.value_search)}`).join("; ")}</li>` : "";
        }).join("");
        const plain = Object.values(bench).flat().map((r) => r.plain / r.value_search);
        return `<p>Jedino koje ne traži dodatnu memoriju, a sa veličinom tabele u najgorem slučaju raste najsporije. Srednji od 90.000 brojeva nađe za ${t(mid.value_search)}.</p>
        <ul><li><b>Zašto ne sve u jedan niz:</b> za istu tabelu traje ${t(mid.flatten)}, ${x(mid.flatten, mid.value_search)} puta duže, i drži kopiju cele tabele. Kad je različitih brojeva malo, razlika je ${x(few.flatten, few.value_search)} puta.</li>
        <li><b>Zašto ne gomila:</b> srednji broj nađe za ${t(mid.heap)}, a najveći za ${t(end.heap)}, dok pretraga za njega treba ${t(end.value_search)}. Kad je k malo, odnos se okreće: za k = n = 300 gomila traje ${t(start.heap)}, a pretraga ${t(start.value_search)}. Ako je k uvek malo, uzmi gomilu.</li>
        <li><b>Gde izabrano gubi</b> za više od 5 %, uz najbrže rešenje na tom mestu:${loses ? `<ul>${loses}</ul>` : " nigde."}</li>
        <li><b>Zašto granica skače na postojeći broj:</b> uobičajen oblik, sa ${code("high = middle")}, u istim merenjima traje od ${num(Math.round(Math.min(...plain) * 10) / 10)} do ${num(Math.round(Math.max(...plain) * 10) / 10)} puta koliko izabrani.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>šta od uređenosti koristi</th><th>koraka za n = 300, srednji broj</th><th>dodatna memorija</th></tr></thead><tbody>
          <tr><td>sve u jedan niz</td><td>ništa</td><td>nekoliko prolaza kroz 90.000 brojeva</td><td>90.000 brojeva</td></tr>
          <tr><td>gomila</td><td>redove, a kolone samo za otvaranje</td><td>45.000 zamena vrha</td><td>do 300 članova</td></tr>
          <tr><td>pretraga po vrednosti</td><td>redove i kolone</td><td>do 31 · 600 = 18.600</td><td>nekoliko brojeva</td></tr></tbody></table>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Mala tabela, ili nije sigurno da raste u oba pravca:</b> sve u jedan niz.</li>
          <li><b>Treba prvih nekoliko:</b> gomila. Usput daje i sve manje od traženog, po redu, što ostala dva ne daju.</li>
          <li><b>Srednji, ili bilo koji k u velikoj tabeli:</b> pretraga po vrednosti.</li>
          <li><b>Tabela ne postoji, nego se polje računa</b> (proizvod reda i kolone, zbir dva člana): pretraga po vrednosti. Izračuna samo polja uz granicu.</li>
          <li><b>Podaci su na više mesta</b>, svako sa svojim uređenim spiskom: ista pretraga, a svako mesto samo odgovori koliko njegovih brojeva nije veće od x. Tako se dobija tačna medijana svih, bez prenošenja podataka.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0240", "search_a_2d_matrix_2", "stepenice", "Search a 2D Matrix II")} ima istu tabelu i isti hod po stepenicama. ${problem("0287", "find_the_duplicate_number", "polovljenje", "Find the Duplicate Number")} isto polovi vrednosti, a niz samo prebrojava. ${problem("0373", "find_k_pairs_with_smallest_sums", "gomila", "Find K Pairs with Smallest Sums")} je skoro isti zadatak, ali traži sve parove do k-tog. Tamo je zato izabrana gomila.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje celog niza.</b> Isto što i prvo rešenje, samo se umesto izbora uređuje svih n² brojeva.</li>
          <li><b>Gomila od k najmanjih do sada.</b> O(n² log k). Ne koristi uređenost, a složenost joj je gora nego kod izbora iz jednog niza.</li>
          <li><b>Gomila sa svim redovima od početka.</b> Ista ideja kao drugo rešenje, uz više posla za malo k.</li>
          <li><b>Linearan postupak.</b> Postoji rešenje za O(n), Mirzaian i Arjomandi, 1985: rekurzivno reši tabelu sa svakim drugim redom i kolonom, i iz dva njena broja suzi izbor. Mnogo je duže za pisanje, a ovde štedi samo činilac log W, koji je najviše 31. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
