// Sliding Window Maximum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const nums = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;

  // ---------- račun ----------
  const MAX_N = 10;
  const best = (a, from, to) => Math.max(...a.slice(from, to));
  const answers = ({ a, k }) => Array.from({ length: a.length - k + 1 }, (_, s) => best(a, s, s + k));
  /** Prvi kasniji broj koji je bar toliko veliki, dok je j još u prozoru; null kad takvog nema. */
  const cutAt = ({ a, k }, j) => { for (let i = j + 1; i < a.length && i < j + k; i++) if (a[i] >= a[j]) return i; return null; };
  const lastAt = ({ a, k }, j) => Math.min(a.length, j + k) - 1;

  // ---------- crtanje ----------
  const CW = 64, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const row = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(i, a.length), y, CW - 4, 38, v, { size: 17, state: look(i) }), label("i" + i, mid(i, a.length), y - 8, i, { anchor: "middle", size: 11 })]);
  const inside = (w, i) => w != null && i >= w[0] && i <= w[1];
  /** Odgovori stoje ispod poslednjeg broja svog prozora. */
  const results = (out, { a, k }, y, now, done) => [label("ol", W / 2, y - 10, "result: svaki odgovor je ispod kraja svog prozora", { anchor: "middle" }),
    ...out.map((v, s) => mark.cell("o" + s, X(s + k - 1, a.length), y, CW - 4, 34, v, { size: 16, state: done || s === now ? "found" : "seen" }))];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko više nikad ne može da bude najveći", height: 400,
    lead: "Prozor od <b>k</b> brojeva klizi po nizu, za po jedno mesto. Za svaki položaj prozora treba najveći broj u njemu.",
    frames(input) {
      const { a, k } = input, n = a.length, res = answers(input), f = [], cuts = a.map((_, j) => cutAt(input, j));
      f.push({ win: [0, k - 1], out: 1, say: `Niz ima ${nums(n)}, a prozor ${k}. U prvom prozoru je najveći ${res[0]}. Ispisuje se ispod poslednjeg broja u prozoru.` });
      if (n > k) f.push({ win: [1, k], out: 2, say: `Prozor se pomeri: izađe ${a[0]}, uđe ${a[k]}. ${k > 1 ? `Između njih je sve ostalo isto (${nums(k - 1)}), pa bi bilo šteta gledati ponovo.` : "Prozor ima jedan broj, pa je on uvek i najveći."} Najveći je sada ${res[1]}.` });
      f.push({ bars: true, out: 0, say: `Svaka traka pokazuje koliko dugo je jedan broj u prozoru. Počinje kad broj uđe${k === n ? " i traje do kraja niza" : `, a traje ${k} ${plural(k, "korak", "koraka", "koraka")} ili do kraja niza`}. Ko uđe kasnije, <b>nikad ne izađe ranije</b>.` });
      const bigger = cuts.findIndex((i, j) => i != null && a[i] > a[j]), same = cuts.findIndex((i, j) => i != null && a[i] === a[j]);
      if (bigger >= 0) f.push({ bars: true, out: 0, pair: [bigger, cuts[bigger]], cut: [bigger], win: [bigger, cuts[bigger]], say: `${a[bigger]} je starije, a ${a[cuts[bigger]]} je stiglo posle njega i veće je. Dokle god je ${a[bigger]} u prozoru, tu je i ${a[cuts[bigger]]}. Zato ${a[bigger]} <b>više nikad ne može da bude najveći</b>, i ostatak njegove trake nije važan.` });
      if (same >= 0) f.push({ bars: true, out: 0, pair: [same, cuts[same]], cut: bigger >= 0 ? [bigger, same] : [same], win: [same, cuts[same]], say: `Ovde su dva ista broja, ${a[same]} na mestima ${same} i ${cuts[same]}. Dovoljan je noviji: ima istu vrednost, a ostaje duže. I stariji se zato odseca.` });
      const all = cuts.flatMap((i, j) => (i == null ? [] : [j]));
      if (all.length > (bigger >= 0) + (same >= 0)) f.push({ bars: true, out: 0, cut: all, say: `Isto važi za svaki broj. Traka mu vredi samo dok ne stigne prvi koji je veći ili jednak.` });
      const live = (t) => a.flatMap((_, j) => (j <= t && t <= (cuts[j] == null ? lastAt(input, j) : cuts[j] - 1) ? [j] : []));
      let t = k - 1; for (let i = k; i < n; i++) if (live(i).length > live(t).length) t = i;
      const L = live(t);
      f.push({ bars: true, out: 0, cut: all, live: L, win: [t - k + 1, t], say: `Pogledaj prozor koji se završava na mestu ${t}. ${L.length > 1 ? `Još vrede ${L.map((j) => a[j]).join(", ")}, i od starijeg ka novijem <b>opadaju</b>: da je neki noviji veći, stariji više ne bi vredeo. Najveći je zato uvek najstariji od njih, ${a[L[0]]}.` : `Vredi još samo ${a[L[0]]}, i to je najveći.`}` });
      f.push({ bars: true, cut: all, out: res.length, done: true, answer: res, say: `Svi odgovori: <b>[${res.join(", ")}]</b>. Ima ih ${a.length} − ${k} + 1 = ${res.length}.` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length, out = row(a, 44, (i) => (f.pair ? (i === f.pair[0] ? "compare" : i === f.pair[1] ? "active" : "idle") : f.live ? (i === f.live[0] ? "found" : f.live.includes(i) ? "active" : inside(f.win, i) ? "seen" : "idle") : inside(f.win, i) ? "active" : "idle"));
      if (f.bars) {
        out.push(label("bl", W / 2, 108, "trake: od ulaska broja u prozor do izlaska iz njega", { anchor: "middle" }));
        a.forEach((v, j) => {
          const end = lastAt(input, j), cut = f.cut?.includes(j) ? cutAt(input, j) : null, stop = cut == null ? end : cut - 1, y = 120 + j * 20;
          const st = f.pair ? (j === f.pair[0] ? "compare" : j === f.pair[1] ? "active" : "dim") : f.live ? (j === f.live[0] ? "found" : f.live.includes(j) ? "active" : "dim") : "idle";
          out.push(mark.cell("l" + j, X(j, n), y, (stop - j + 1) * CW - 4, 16, v, { size: 11, state: st }));
          if (cut != null) out.push(mark.cell("d" + j, X(cut, n), y, (end - cut + 1) * CW - 4, 16, "", { state: "ghost" }));
        });
      }
      return [...out, ...(f.out ? results(answers(input).slice(0, f.out), input, 128 + n * 20 + 16, f.out - 1, f.done) : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Za niz od n brojeva i prozor dužine k ima n − k + 1 položaja prozora. Za svaki se vraća najveći broj:</p>
        <pre>[1, 3, -1, -3, 5, 3, 6, 7], k = 3

[1  3  -1] -3  5  3  6  7     3
 1 [3  -1  -3] 5  3  6  7     3
 1  3 [-1  -3  5] 3  6  7     5
 1  3  -1 [-3  5  3] 6  7     5
 1  3  -1  -3 [5  3  6] 7     6
 1  3  -1  -3  5 [3  6  7]    7</pre>`],
      ["Zašto nije kao zbir", `
        <p>Zbir prozora se lako održava: dodaj ko uđe, oduzmi ko izađe. Kod najvećeg drugi deo ne radi. Kad izađe baš najveći, iz njega se ne vidi ko je bio drugi. Zato se mora pamtiti još nešto, i rešenja se razlikuju upravo po tome šta pamte.</p>`],
      ["Ključno zapažanje", `
        <p>Uzmi dva broja, stariji i noviji. Noviji je ušao kasnije, pa će kasnije i da izađe. Od njegovog dolaska pa do izlaska starijeg, oba su u prozoru. Ako je noviji veći ili jednak, stariji za sve to vreme ne može da bude jedini najveći. Može se zaboraviti.</p>
        <p>Ko ostane? Samo brojevi posle kojih nije stigao nijedan veći ili jednak. Od starijeg ka novijem oni strogo opadaju. Najveći je prvi u tom redu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 100.000 brojeva, od −10.000 do 10.000.</li>
        <li>k je od 1 do dužine niza, pa bar jedan prozor uvek postoji.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Negativni brojevi.</b> Početna vrednost 0 za najveći daje pogrešan odgovor kad su svi u prozoru negativni.</li>
        <li><b>Najveći upravo izlazi.</b> Proverava se mesto, a ne vrednost: isti broj može da postoji još jednom u prozoru.</li>
        <li><b>k = 1</b> vraća sam niz, a <b>k = n</b> samo jedan broj.</li>
        <li><b>Broj odgovora</b> je n − k + 1, a ne n. Dok prvi prozor nije pun, ništa se ne ispisuje.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Svaki prozor ispočetka", height: 230,
    time: "O(k · n)", space: "O(1)",
    lead: "Za svaki položaj prozora pregledaj svih k brojeva. Susedni prozori dele k − 1 broj, a ovo rešenje to ne koristi.",
    pro: "Tri reda koda; za prozor od nekoliko brojeva je sasvim brzo", con: "Za dugačak prozor vreme raste kao n²",
    why: [["Prednost", "Nema dodatne strukture, a običan prolaz kroz nekoliko suseda procesor obavi brzo."], ["Mana", "Prozor od pola niza, za 100.000 brojeva, znači 2,5 milijardi poređenja."]],
    frames({ a, k }) {
      const res = answers({ a, k }), f = [{ out: 0, steps: 0, hl: ["nums.windows(k as usize)"], say: `${code("windows")} redom daje svaki neprekidan deo od ${k}. Ima ih ${a.length} − ${k} + 1 = ${res.length}.` }];
      res.forEach((v, s) => f.push({ win: [s, s + k - 1], out: s + 1, steps: (s + 1) * k, hl: [".map(|window| window.iter().fold(i32::MIN, |top, &x| top.max(x)))"], say: s === 0 ? `Prvi prozor: ${a.slice(0, k).join(", ")}. Kreće se od najmanjeg mogućeg broja, pa je svaki pravi bar toliki. Najveći je ${v}.` : `Uđe ${a[s + k - 1]}, izađe ${a[s - 1]}. ${k > 1 && s === 1 ? `Promenio se samo po jedan broj sa svake strane, a ipak se gleda ceo prozor. ` : ""}Najveći je ${v}${v === res[s - 1] ? ", isti kao malopre" : ""}.` }));
      f.push({ out: res.length, steps: res.length * k, done: true, answer: res, hl: [".collect()"], say: `Gotovo: <b>[${res.join(", ")}]</b>. Pregledano je ${res.length} · ${k} = ${res.length * k}, a brojeva u nizu ima ${a.length}.` });
      return f;
    },
    draw: (f, input) => [...row(input.a, 44, (i) => (inside(f.win, i) ? "active" : "idle")), label("steps", 60, 112, `pregledano: ${f.steps}`), ...results(answers(input).slice(0, f.out), input, 160, f.out - 1, f.done)],
    article: [
      ["Ideja", `<p>Uradi doslovno ono što piše u zadatku. ${concept("windows", "windows")} nabroji prozore, a ${concept("fold", "fold")} u svakom nađe najveći.</p>`],
      ["Zašto je tačno", `<p>Svaki prozor je pregledan ceo, pa nema šta da se dokazuje. Zato ovo rešenje u testovima služi kao provera ostalih.</p>`],
      ["Složenost", `<p><b>Vreme, O(k · n)</b>, tačnije (n − k + 1) · k. Najgore je kad je k oko pola niza. Kad je k = 1 ili k = n, to je samo n koraka.</p><p><b>Memorija, O(1)</b>, ne računajući rezultat.</p>`],
      ["Zašto je za kratak prozor dobro", `<p>Nekoliko suseda iz niza stoji jedno do drugog u memoriji, a za najveći od dva broja ne treba grananje. Zato mali prozor prođe brže nego što bi se očekivalo iz broja poređenja. U poređenju se vidi da je za k = 8 brže i od gomile i od monotonog reda.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("windows(0)")} prekida program. Zadatak garantuje da je k bar 1.</li>
        <li>${code("window.iter().max()")} bi vratio ${code("Option")}, jer prazan spisak nema najveći. ${code("fold")} sa ${concept("min-max", "i32::MIN")} zaobiđe to, a prozor ovde nikad nije prazan.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const heap = {
    id: "gomila", tab: "2. Gomila", name: "Gomila sa lenjim brisanjem", file: "lazy_heap", title: "Ko je izašao, smeta tek kad dođe na vrh", height: 300,
    time: "O(n log n)", space: "O(n)",
    lead: "Gomila uvek zna najveći, ali iz sredine ne ume da izbaci. Zato izašli brojevi ostaju u njoj, a bace se tek kad stignu na vrh.",
    pro: "Radi i kad brojevi ne izlaze istim redom kojim su ušli", con: "Najsporije od tri brza; kod rastućeg niza u gomili ostane svaki broj",
    why: [["Prednost", "Ne treba nikakvo zapažanje o prozoru, samo mesto uz svaku vrednost."], ["Mana", "Čuva i brojeve za koje se već zna da nikad neće biti najveći."]],
    frames({ a, k }) {
      const n = a.length, f = [], res = []; let h = [], popped = false, kept = false, most = 0;
      const snap = (o) => f.push({ heap: [...h], out: res.length, ...o });
      snap({ hl: ["let mut heap"], say: `Gomila je prazna. U nju idu parovi (vrednost, mesto). Mesto će kasnije reći da li je broj još u prozoru.` });
      for (let i = 0; i < n; i++) {
        h.push(i); h.sort((p, q) => a[q] - a[p] || q - p); most = Math.max(most, h.length);
        const s = i - k + 1, stale = (j) => j < s, first = `Ulazi ${a[i]} sa mesta ${i}.`;
        if (s < 0) { snap({ win: [0, i], at: i, hl: ["heap.push((x, i));", "continue;"], say: `${first} ${i === 0 ? `Prvi prozor je pun tek na mestu ${k - 1}, pa odgovora još nema.` : "Prozor još nije pun."}` }); continue; }
        if (stale(h[0])) {
          snap({ win: [s, i], at: i, hl: ["heap.push((x, i));"], say: `${first} Prozor je sada od mesta ${s} do ${i}.` });
          while (stale(h[0])) {
            snap({ win: [s, i], bad: h[0], hl: ["while heap.peek().is_some_and(|&(_, at)| at + k <= i) {", "heap.pop();"], say: `Na vrhu je ${a[h[0]]} sa mesta ${h[0]}, a ono je izvan prozora. ${popped ? "Baca se." : "Da je izašlo, vidi se iz mesta. Tek sada smeta, i tek sada se baca."}` });
            h.shift(); popped = true;
          }
          res.push(a[h[0]]);
          snap({ win: [s, i], hl: ["result.extend(heap.peek().map(|&(top, _)| top));"], say: `Na vrhu je ${a[h[0]]} sa mesta ${h[0]}. To mesto je u prozoru, pa je ${a[h[0]]} odgovor.` });
        } else {
          res.push(a[h[0]]);
          const old = h.filter(stale), note = old.length && !kept ? ` U gomili je i ${a[old[0]]} sa mesta ${old[0]}, koje je već izašlo. Ispod vrha ne smeta.` : "";
          kept ||= old.length > 0;
          snap({ win: [s, i], at: i, hl: ["heap.push((x, i));", "result.extend(heap.peek().map(|&(top, _)| top));"], say: `${first} ${h[0] === i ? "Odmah je na vrhu, i to je odgovor." : `Na vrhu je ${a[h[0]]} sa mesta ${h[0]}, još u prozoru.`}${note}` });
        }
      }
      snap({ done: true, answer: res, hl: ["pub fn max_sliding_window"], say: `Odgovor je <b>[${res.join(", ")}]</b>. U gomili je u jednom trenutku bilo ${nums(most)}, a prozor ima ${k}.` });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, n = a.length, s = f.win ? f.win[1] - k + 1 : f.done ? n - k : -1;
      return [...row(a, 44, (i) => (i === f.at ? "active" : inside(f.win, i) ? "compare" : "idle")),
        label("hl", W / 2, 116, f.heap.length ? "gomila: levo je vrh, ispod broja je njegovo mesto, bledi su izašli iz prozora" : "gomila je prazna", { anchor: "middle" }),
        ...f.heap.map((j, p) => mark.cell("h" + j, X(p, n), 126, CW - 4, 34, a[j], { size: 16, sub: j, state: j === f.bad ? "compare" : j < s ? "dim" : j === f.at ? "active" : p === 0 ? "found" : "idle" })),
        ...results(answers(input).slice(0, f.out), input, 218, f.out - 1, f.done)];
    },
    article: [
      ["Ideja", `<p>${concept("binaryheap", "Gomila")} daje najveći element odmah, a dodavanje je O(log n). Problem je izlazak iz prozora: broj koji treba izbaciti je negde u sredini, a tamo se ne može.</p>
        <p>Zato se i ne izbacuje. Uz svaki broj stoji mesto, i kad neko dođe na vrh, proveri se da li je još u prozoru. To je ${concept("lenjo-brisanje", "lenjo brisanje")}, isto kao kod završenih zgrada u zadatku ${problem("0218", "the_skyline_problem", "The Skyline Problem")}.</p>`],
      ["Zašto je tačno", `<p>Svaki broj iz prozora je u gomili, jer se bacaju samo oni sa starim mestom. Kad na vrhu ostane broj iz prozora, nijedan drugi u gomili nije veći od njega, pa ni nijedan iz prozora.</p>`],
      ["Zašto while, a ne if", `<p>U jednom koraku iz prozora izađe samo jedan broj, ali na vrhu može da ih se pojavi više. Oni su izašli ranije, a nisu bačeni jer su bili ispod vrha. U početnom primeru se to vidi kod dve petice.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n).</b> Svaki broj jednom uđe i najviše jednom izađe.</p>
        <p><b>Memorija, O(n)</b>, a ne O(k). Kad niz raste, novi broj je uvek na vrhu, pa se ništa nikad ne baci. Za 100.000 brojeva ih je na kraju 100.000 u gomili.</p>`],
      ["Kad je baš ovo potrebno", `<p>Kad elementi ne odlaze redom kojim su došli: poslovi sa različitim trajanjem, ponude sa rokom važenja, zgrade različite širine. Tada „stariji izlazi pre novijeg“ ne važi, pa monotoni red nije tačan, a gomila jeste.</p>`],
      ["Detalji u Rustu", `<ul><li>Par ${code("(i32, usize)")} se poredi prvo po vrednosti, pa po mestu. Od dva jednaka na vrhu je onaj noviji.</li>
        <li>${code("result.extend(heap.peek().map(…))")}: ${code("Option")} se ponaša kao spisak sa najviše jednim elementom. Gomila ovde nije prazna, jer je broj na mestu i upravo dodat, pa se uvek doda tačno jedan.</li>
        <li>${code("at + k <= i")} umesto ${code("at <= i - k")}: oduzimanje bi za ${code("usize")} moglo da ode ispod nule.</li></ul>`],
    ],
  };

  // ---------- 3. monotoni red ----------
  const queue = {
    id: "monotoni", tab: "3. Monotoni red", name: "Monotoni red", file: "monotone_queue", title: "Pamti samo one koji još mogu da budu najveći", height: 364,
    time: "O(n)", space: "O(k)",
    lead: "Kad stigne novi broj, svi stariji koji nisu veći od njega otpadaju. Ostali stoje po opadajućoj vrednosti, pa je najveći uvek na čelu.",
    pro: "Odgovor je poznat čim broj stigne, pa radi i nad tokom i za prozor zadat vremenom", con: "Kod nasumičnih brojeva mnogo sporije od blokova",
    why: [["Prednost", "Pamti samo ono što još može da bude odgovor. Kod nasumičnih brojeva je to obično svega desetak mesta."], ["Mana", "Koliko će brojeva otpasti ne može da se predvidi, a to usporava procesor."]],
    frames({ a, k }) {
      const n = a.length, f = [], res = []; let q = [], threw = false, left = false;
      const snap = (o) => f.push({ q: [...q], out: res.length, ...o });
      snap({ hl: ["let mut queue"], say: `Red čuva mesta, a ne vrednosti. Vrednost se iz mesta pročita, a mesto iz vrednosti ne može.` });
      for (let i = 0; i < n; i++) {
        const s = i - k + 1, win = [Math.max(0, s), i];
        if (q.length && q[0] + k === i) {
          const gone = q.shift();
          snap({ win, at: i, hl: ["queue.pop_front();"], say: `Prozor sada počinje od mesta ${s}, a na čelu je bilo mesto ${gone}. ${left ? `${a[gone]} izlazi.` : `${a[gone]} izlazi. Dovoljno je pogledati čelo: tu je najstariji, a po koraku može da izađe samo jedan.`}` });
          left = true;
        }
        const out = [];
        while (q.length && a[q.at(-1)] <= a[i]) out.push(q.pop());
        if (out.length) {
          const same = out.some((j) => a[j] === a[i]);
          snap({ win, at: i, threw: out, hl: ["queue.pop_back();"], say: `Stiže ${a[i]}. Sa kraja ${out.length === 1 ? "otpada" : "otpadaju"} ${out.map((j) => a[j]).join(", pa ")}: ${same && out.length === 1 ? "jednak je, a izaći će ranije" : same ? "nisu veći, a izaći će ranije" : out.length === 1 ? "manji je, a izaći će ranije" : "manji su, a izaći će ranije"}. ${threw ? "" : `Dok ${out.length === 1 ? "on" : "oni"} ne ${out.length === 1 ? "izađe" : "izađu"} iz prozora, tu će biti i ${a[i]}.`}` });
          threw = true;
        }
        const below = q.length ? a[q.at(-1)] : null;
        q.push(i);
        if (s >= 0) res.push(a[q[0]]);
        snap({ win, at: i, hl: s >= 0 ? ["queue.push_back(i);", "result.push(nums[queue[0]]);"] : ["queue.push_back(i);"], say: `${below == null ? `${a[i]} je sam u redu.` : `${a[i]} staje na kraj, iza većeg ${below}.${i === 1 ? " Manji je, ali može da postane najveći kad veći izađe." : ""}`} ${s < 0 ? "Prozor još nije pun." : `Na čelu je mesto ${q[0]}, pa je odgovor ${a[q[0]]}.`}` });
      }
      snap({ done: true, answer: res, hl: ["pub fn max_sliding_window"], say: `Odgovor je <b>[${res.join(", ")}]</b>. Svako mesto je jednom ušlo u red i najviše jednom izašlo iz njega.` });
      return f;
    },
    draw(f, input) {
      const { a } = input, n = a.length, lo = Math.min(...a), hi = Math.max(...a), H = (v) => 10 + (hi === lo ? 40 : ((v - lo) / (hi - lo)) * 78);
      const look = (i) => (f.done ? "idle" : f.threw?.includes(i) ? "compare" : f.q[0] === i ? "found" : f.q.includes(i) ? "active" : f.win && i < f.win[1] ? "dim" : i === f.at ? "active" : "idle");
      return [...a.map((v, i) => mark.cell("b" + i, X(i, n), 112 - H(v), CW - 4, H(v), "", { state: look(i) })),
        ...a.map((v, i) => mark.cell("a" + i, X(i, n), 118, CW - 4, 36, v, { size: 17, sub: i, state: look(i) })),
        label("ql", W / 2, 202, f.q.length ? "queue: mesta od čela ka kraju, ispod svakog je njegov broj" : "queue je prazan", { anchor: "middle" }),
        ...f.q.map((j, p) => mark.cell("q" + j, X(p, n), 212, CW - 4, 34, j, { size: 16, sub: a[j], state: p === 0 ? "found" : "active" })),
        ...results(answers(input).slice(0, f.out), input, 304, f.out - 1, f.done)];
    },
    article: [
      ["Ideja", `<p>Gomila pamti sve, i zato je spora. Ovde se pamti samo ono što može da zatreba. Stariji broj koji nije veći od novog nikad više neće biti odgovor (vidi tab Zadatak), pa se odmah zaboravi.</p>
        <p>Na slici to liči na stepenice koje se spuštaju udesno. Novi visok stub obori sve niže ispred sebe. Opšti postupak je na stranici ${concept("monotoni-red", "Monotoni red")}.</p>`],
      ["Zašto je tačno", `<p>Posle svakog koraka važe dve stvari. Prvo, vrednosti u redu strogo opadaju, jer se pre dodavanja skine svako ko nije veći. Drugo, svaki broj iz prozora koji nije u redu ima u redu novijeg koji je bar toliko veliki. Zato je čelo najveće u celom prozoru.</p>`],
      ["Zašto je O(n), iako je petlja u petlji", `<p>Jedan broj može da skine mnogo njih odjednom, ali svako se skida samo jednom. Za n brojeva je to najviše n dodavanja i n skidanja, bez obzira na k.</p>`],
      ["Koliko ih je u redu", `<p>Najviše k, i to kad brojevi opadaju. Kod nasumičnih ih je mnogo manje. Broj je u redu samo ako je veći od svih koji su stigli posle njega, a to je za pretposlednjeg verovatnoća 1/2, za onog pre njega 1/3, i tako dalje. Ukupno je to oko ln k: za prozor od 50.000 svega jedanaest do dvanaest mesta.</p>`],
      ["Zamke", `<ul><li><b>Mesta, a ne vrednosti.</b> Može i sa vrednostima, ali se tada pri izlasku poredi „da li je na čelu broj koji izlazi“. Sa odbacivanjem jednakih (${code("<=")}) to ne radi: drugi broj iste vrednosti bi bio izbačen umesto prvog.</li>
        <li><b>${code("<=")} ili ${code("<")}.</b> Sa mestima su oba tačna. Sa ${code("<")} jednaki ostaju, pa niz od samih istih brojeva napuni red do k mesta.</li>
        <li><b>Red otvoren sa dva kraja.</b> Skida se i sa čela (izlazak iz prozora) i sa kraja (noviji je veći). Običan stek ili običan red nisu dovoljni.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("vecdeque", "VecDeque")} skida sa oba kraja za O(1). Sa ${code("Vec")} bi ${code("remove(0)")} svaki put pomerao ceo red.</li>
        <li>${concept("is-some-and-i-is-none-or", "is_some_and")} spaja dva pitanja: ima li nekoga, i ispunjava li uslov. Na praznom redu je odgovor ${code("false")} i petlja stane.</li></ul>`],
    ],
  };

  // ---------- 4. blokovi ----------
  const blocks = {
    id: "blokovi", tab: "4. Blokovi", name: "Blokovi dužine k", file: "blocks", title: "Rep jednog bloka i početak sledećeg", height: 316, best: true, technique: ["Sliding window", "Prefix maxima"],
    time: "O(n)", space: "O(k)",
    lead: "Podeli niz na blokove dužine k. Prozor je tačno toliko dugačak, pa zahvata najviše dva: <b>rep</b> jednog i <b>početak</b> sledećeg. Najveći u repu i najveći u početku se lako računaju unapred.",
    pro: "Ista složenost kao monotoni red, a u merenju više puta brže", con: "Potreban je ceo blok unapred, i prozor mora da bude stalne dužine",
    why: [["Zašto ovo", "Broj koraka ne zavisi od samih brojeva: uvek „veći od dva“, najviše tri puta po broju."], ["Kada ne", "Kad merenja stižu jedno po jedno ili je prozor zadat vremenom. Tada je pravi izbor monotoni red."]],
    frames({ a, k }) {
      const n = a.length, f = [], res = [], whole = Math.floor(n / k);
      const snap = (o) => f.push({ out: res.length, tail: [], head: [], ...o });
      snap({ hl: ["for start in (0..=nums.len() - k).step_by(k) {"], say: `Blokova dužine ${k} ima ${whole}${n % k ? `, i još ${nums(n % k)} na kraju` : ""}. ${whole > 1 || n % k ? "Gde god da stane prozor, između njegovih brojeva je najviše jedna granica." : "Postoji samo jedan prozor, i to je ceo blok."}` });
      for (let start = 0; start + k <= n; start += k) {
        const tail = a.slice(start, start + k).map((_, j) => best(a, start + j, start + k)), base = { start };
        if (start === 0) for (let j = k - 1; j >= 0; j--) snap({ ...base, tail: tail.map((v, p) => (p >= j ? v : null)), now: j, hl: ["*slot = top;"], say: j === k - 1 ? `Rep se računa zdesna ulevo. Poslednji u bloku je ${a[j]}, i najveći od njega do kraja bloka je on sam.` : `Od mesta ${j} do kraja bloka: veći od ${a[j]} i ${tail[j + 1]} je ${tail[j]}.` });
        res.push(tail[0]);
        snap({ ...base, tail, use: 0, win: [start, start + k - 1], hl: start ? ["*slot = top;", "result.push(tail[0]);"] : ["result.push(tail[0]);"], say: start === 0 ? `Prvi prozor je ceo blok, pa je odgovor ${code("tail[0]")}, dakle ${tail[0]}.` : `Novi blok počinje na mestu ${start}. Repovi se računaju ponovo, preko starih: ${tail.join(", ")}. Prozor je opet ceo blok, i odgovor je ${tail[0]}.` });
        const head = [];
        for (let t = 0; t < k - 1 && start + k + t < n; t++) {
          const x = a[start + k + t]; head.push(Math.max(x, head.at(-1) ?? x));
          const h = head.at(-1), r = tail[t + 1], v = Math.max(h, r);
          res.push(v);
          snap({ ...base, tail, head: [...head], use: t + 1, win: [start + t + 1, start + k + t], hl: ["head = head.max(x);", "head.max(rest)"], say: t === 0 && start === 0 ? `Prozor prelazi granicu. Iz prvog bloka je ostao rep od mesta 1, a najveći u njemu je već poznat: ${r}. Iz drugog je ušlo samo ${x}. Veći od ${r} i ${h} je <b>${v}</b>.` : `Ulazi ${x}, pa je najveći u početku ${h}. Rep od mesta ${start + t + 1} ima ${r}. Veći je <b>${v}</b>${r === h ? ", isti sa obe strane" : ""}.` });
        }
      }
      const rest = n % k;
      snap({ done: true, answer: res, hl: ["pub fn max_sliding_window"], say: `Odgovor je <b>[${res.join(", ")}]</b>. ${rest && n > k ? `Ostatak na kraju (${nums(rest)}) nije ceo blok, pa mu repovi nisu ni računati: nijedan prozor ne počinje tamo. ` : ""}Koliki god da je k, po broju su najviše tri poređenja.` });
      return f;
    },
    draw(f, input) {
      const { a, k } = input, n = a.length, out = row(a, 44, (i) => (inside(f.win, i) ? "active" : f.win == null && f.start != null && i === f.start + f.now ? "active" : "idle"));
      for (let b = k; b < n; b += k) out.push(mark.link("s" + b, X(b, n) - 2, 40, X(b, n) - 2, 92, { state: "compare" }));
      out.push(label("tl", W / 2, 114, "tail: najveći od tog mesta do kraja bloka", { anchor: "middle" }), label("hl", W / 2, 180, "head: najveći od početka bloka do tog mesta", { anchor: "middle" }));
      f.tail.forEach((v, j) => { if (v != null) out.push(mark.cell("t" + j, X(f.start + j, n), 124, CW - 4, 32, v, { size: 15, state: f.use == null ? (j === f.now ? "active" : "idle") : j === f.use ? "compare" : j < f.use ? "dim" : "idle" })); });
      f.head.forEach((v, j) => out.push(mark.cell("h" + j, X(f.start + k + j, n), 190, CW - 4, 32, v, { size: 15, state: j === f.head.length - 1 ? "compare" : "dim" })));
      return [...out, ...results(answers(input).slice(0, f.out), input, 262, f.out - 1, f.done)];
    },
    article: [
      ["Ideja", `<p>${concept("prefiksni-maksimumi", "Prefiksni maksimumi")} daju najveći broj od neke čvrste ivice do bilo kog mesta. Sami ne pomažu za prozor, jer mu se oba kraja pomeraju. Zato se ivice postave na svakih k mesta. Prozor je dugačak k, pa uvek dodiruje tačno jednu od njih ili se poklapa sa blokom.</p>
        <p>Deo prozora levo od ivice ide do kraja svog bloka, a deo desno kreće od početka svog. Za oba je najveći poznat, i ostaje samo da se uporede.</p>`],
      ["Zašto je tačno", `<p>Prozor koji počinje na mestu j unutar bloka sadrži tačno brojeve od j do kraja bloka, i prvih j brojeva sledećeg. ${code("tail[j]")} je najveći u prvom delu, a ${code("head")} posle j koraka najveći u drugom. Ništa nije izostavljeno, i ništa van prozora nije uključeno.</p>`],
      ["Složenost", `<p><b>Vreme, O(n).</b> Svaki broj učestvuje jednom u repu, jednom u početku, i jednom u poređenju ta dva.</p>
        <p><b>Memorija, O(k).</b> Repovi se čuvaju samo za tekući blok, a početak je jedan broj. Češći oblik čuva oba niza za sve blokove, i tada je O(n). Posao je isti, a memorija bez potrebe veća.</p>`],
      ["Zašto je brže od monotonog reda", `<p>Monotoni red radi manje poređenja, ali za svaki novi broj ne zna unapred koliko će ih skinuti. Procesor to pokušava da pogodi, i kod nasumičnih brojeva često pogreši, a svaka greška košta petnaestak taktova.</p>
        <p>Ovde broj koraka zavisi samo od n i k. U prevedenom kodu petlja za početak bloka nema nijedan skok koji zavisi od brojeva. Petlja za rep ga ima, ali se u dugačkom bloku najveći retko menja, pa procesor gotovo uvek pogodi. Kad brojevi rastu ili opadaju, predviđanje je lako i monotonom redu, i razlika je manja.</p>`],
      ["Zamke", `<ul><li><b>Nepotpun poslednji blok.</b> Repovi mu ne trebaju, jer nijedan prozor tu ne počinje, ali kao „sledeći blok“ mora da se pročita.</li>
        <li><b>Jedan prozor po bloku se poklapa sa blokom.</b> On nema drugi deo. Ovde je izdvojen u ${code("tail[0]")}, pa ${code("head")} nikad ne učestvuje prazan.</li>
        <li><b>Ne meri se po bloku, nego po prozoru.</b> Blok je dugačak tačno k. Sa drugom dužinom bi prozor mogao da pređe dve granice.</li></ul>`],
      ["Šta još može ovako", `<p>Ništa se ne oduzima, samo se spajaju susedni delovi. Isti kod zato radi za najmanji, za najveći zajednički delilac, za „da li su svi ispravni“, za svaku operaciju kod koje je svejedno kako se postave zagrade.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("split-at", "split_at")} daje blok i sve posle njega. ${code("next.iter().zip(&tail[1..])")} zatim sam stane: kod kraćeg ostatka niza, ili posle k − 1 brojeva.</li>
        <li>${concept("step-by", "step_by")} korača po početcima blokova. Gornja granica ${code("nums.len() - k")} je uključena, pa se poslednji ceo blok ne preskoči.</li>
        <li>${concept("extend", "extend")} iz ${concept("zip", "zip")} zna unapred koliko stiže, pa ne proverava mesto pri svakom dodavanju.</li></ul>`],
    ],
  };

  LC.start({
    number: 239, title: "Sliding Window Maximum", difficulty: "Teško", url: "https://leetcode.com/problems/sliding-window-maximum/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "maksimum-u-prozoru",
      summary: "Najveći broj u svakom položaju prozora od k uzastopnih brojeva.",
      topics: ["Sliding window", "Array"],
      techniques: ["Brute force", "Sliding window", "Lazy deletion", "Monotonic queue", "Prefix maxima"],
      structures: ["BinaryHeap", "Vec", "VecDeque"],
      rust: ["BinaryHeap", "extend", "fold", "i32::MIN and i32::MAX", "is_some_and and is_none_or", "split_at", "step_by", "windows", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "nums", size: 30 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Jednaki i izlazak sa čela", values: { a: "6, 3, 5, 5, 2, 1, 4, 4, 0, 7", k: "4" } },
        { label: "LeetCode primer", values: { a: "1, 3, -1, -3, 5, 3, 6, 7", k: "3" } },
        { label: "Opada: red je pun", values: { a: "9, 8, 7, 6, 5, 4, 3, 2", k: "4" } },
        { label: "Raste: gomila čuva sve", values: { a: "1, 2, 3, 4, 5, 6, 7, 8", k: "3" } },
        { label: "Svi negativni", values: { a: "-4, -2, -7, -5, -9, -3", k: "3" } },
        { label: "k = 1", values: { a: "4, -2, 9, 0", k: "1" } },
        { label: "k = n", values: { a: "4, -2, 9, 0, 9", k: "5" } },
      ],
      parse(q) {
        const items = q.a.replace(/[[\]]/g, "").split(",").map((s) => s.trim()).filter(Boolean), k = q.k.trim();
        if (!items.length || items.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva.`);
        if (items.some((s) => !/^-?\d{1,3}$/.test(s))) throw new Error("nums: za prikaz trebaju celi brojevi od −999 do 999, razdvojeni zarezom.");
        if (!/^\d+$/.test(k) || +k < 1 || +k > items.length) throw new Error(`k: treba ceo broj od 1 do ${items.length}, koliko ima brojeva.`);
        return { a: items.map((s) => Number(s) + 0), k: +k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), range = 1 + Math.floor(rnd() * 30);
        return { a: Array.from({ length: n }, () => Math.floor(rnd() * range) - 10), k: 1 + Math.floor(rnd() * n) };
      },
      /** Nezavisno od scena: svaki odgovor je iz svog prozora i nijedan broj u prozoru nije veći. */
      valid: ({ a, k }, ans) => ans.length === a.length - k + 1 && ans.every((v, s) => { let has = false; for (let i = s; i < s + k; i++) { if (a[i] > v) return false; has ||= a[i] === v; } return has; }),
    },
    scenes: [task, brute, heap, queue, blocks],
    compare: {
      nLabel: "dužina niza",
      race: [100, 1000, 10000],
      layouts: [["wide_random", "k = n/2, nasumični"], ["wide_rising", "k = n/2, rastu"], ["wide_falling", "k = n/2, opadaju"], ["narrow_random", "k = 8, nasumični"], ["narrow_rising", "k = 8, rastu"], ["narrow_falling", "k = 8, opadaju"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Brojevi su od −10.000 do 10.000, i svaki poziv dobija drugačiji niz. U vreme ulaze i pravljenje rezultata i oslobađanje ulaza, jednako za sva rešenja. Gruba sila za 100.000 brojeva i k = n/2 nije merena.",
      verdictTitle: "Izabrano: blokovi dužine k",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, w = at("wide_random", N), b = at("wide_random", 10000), s = at("narrow_random", N), up = at("wide_rising", N), down = at("wide_falling", N);
        const names = { brute_force: "gruba sila", lazy_heap: "gomila", monotone_queue: "monotoni red" }, kinds = { wide: "k = n/2", narrow: "k = 8", random: "nasumični", rising: "rastu", falling: "opadaju" };
        const loses = Object.keys(bench).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((m) => r[m] != null && r[m] < r.blocks * 0.9).map((m) => `${names[m]}, ${l.split("_").map((p) => kinds[p]).join(", ")}, n = ${num(r.n)}: ${t(r[m])} prema ${t(r.blocks)}`)));
        return `<p>Ima istu složenost kao monotoni red, O(n) vremena i O(k) memorije, pa je odlučilo merenje. Za ${num(N)} nasumičnih brojeva i prozor od pola niza blokovima treba ${t(w.blocks)}, a monotonom redu ${t(w.monotone_queue)}.</p>
        <ul><li><b>Zašto ne monotoni red:</b> kod nasumičnih brojeva je ${x(w.monotone_queue, w.blocks)} puta sporiji za dugačak prozor i ${x(s.monotone_queue, s.blocks)} puta za k = 8. Kad brojevi rastu ili opadaju, razlika je ${x(up.monotone_queue, up.blocks)} i ${x(down.monotone_queue, down.blocks)} puta. On ipak ostaje pravi izbor kad brojevi stižu jedan po jedan.</li>
        <li><b>Zašto ne gomila:</b> lošija složenost i ${x(w.lazy_heap, w.blocks)} do ${x(s.lazy_heap, s.blocks)} puta sporije na istom nizu, u zavisnosti od k.</li>
        <li><b>Zašto ne gruba sila:</b> za 10.000 brojeva i k = n/2 traje ${t(b.brute_force)}, ${num(Math.round(b.brute_force / b.blocks))} puta duže. Za k = 8 je odnos samo ${x(s.brute_force, s.blocks)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 10 %: ${loses.join("; ")}. Kod tako malih ulaza pomoćni niz košta više nego sama pretraga.` : "ni na jednoj merenoj veličini nije sporije od drugih za više od 10 %."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje pamti", `
          <table><thead><tr><th>rešenje</th><th>pamti između dva prozora</th><th>kad izađe najveći</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>ništa</td><td>gleda svih k ponovo</td></tr>
          <tr><td>gomila</td><td>sve brojeve do sada, osim bačenih sa vrha</td><td>skida sa vrha dok ne naiđe na neki iz prozora</td></tr>
          <tr><td>monotoni red</td><td>samo one koji još mogu da budu najveći</td><td>sledeći u redu je odmah odgovor</td></tr>
          <tr><td>blokovi</td><td>najveći za svaki rep tekućeg bloka</td><td>ništa posebno, uvek se porede dva broja</td></tr></tbody></table>`],
        ["Isto O(n), a razlika je višestruka", `
          <p>Monotoni red i blokovi imaju iste oznake i za vreme i za memoriju. Razlika je u tome šta zavisi od podataka. Kod reda od vrednosti zavisi koliko puta će se petlja okrenuti, i procesor to mora da pogađa. Kod blokova je broj koraka uvek isti, a menja se samo koji će od dva broja biti upisan.</p>
          <p>Nisu ni blokovi sasvim neosetljivi. Kad brojevi opadaju, najveći se u repu menja u svakom koraku, i na dugačkom nizu im je trebalo oko dva puta više nego za nasumične. Redu je, obrnuto, najteže baš sa nasumičnim.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Ceo niz je tu, prozor je broj elemenata:</b> blokovi.</li>
          <li><b>Merenja stižu jedno po jedno</b>, a posle svakog treba najveće: monotoni red. Blokovi bi na svakih k merenja zastali da preračunaju repove.</li>
          <li><b>Prozor je zadat vremenom</b>, „poslednjih pet minuta“, a razmaci nisu jednaki: monotoni red. Blokovi se oslanjaju na to da prozor ima uvek isti broj elemenata.</li>
          <li><b>Elementi ne izlaze redom kojim su ušli:</b> gomila.</li>
          <li><b>Prozor je od nekoliko brojeva:</b> gruba sila je dovoljna i najkraća.</li></ul>`],
        ["Srodni zadaci", `
          <p>${problem("0218", "the_skyline_problem", "The Skyline Problem")} je isto pitanje, najveće od onih koji trenutno traju, samo svaka zgrada traje različito dugo. Tamo monotoni red ne pomaže, a gomila sa lenjim brisanjem je izabrana. ${problem("0155", "min_stack", "Min Stack")} pamti najmanji dok se dodaje i skida sa istog kraja. Bacanje manjih sa kraja je isto kao kod ${concept("monotoni-stek", "monotonog steka")} u zadatku ${problem("0084", "largest_rectangle", "Largest Rectangle in Histogram")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređen skup</b> (${code("BTreeMap")} sa brojem pojavljivanja). Isto O(n log n) kao gomila, uz pravo brisanje umesto lenjog i O(k) memorije. Ideja je ista: struktura koja zna najveći.</li>
          <li><b>Tabela za proizvoljne opsege</b> (najveći za svaku dužinu 1, 2, 4, 8…). O(n log n) pripreme, pa O(1) za bilo koji opseg. Vredi kad prozori nisu iste dužine ili nisu poznati unapred.</li>
          <li><b>Blokovi sa dva cela pomoćna niza.</b> Najčešći zapis istog rešenja, ali sa O(n) dodatne memorije.</li>
          <li><b>Pamćenje mesta najvećeg</b>, uz novu pretragu samo kad on izađe. Kod nasumičnih brojeva je brzo, ali kad brojevi opadaju najveći izlazi u svakom koraku, pa je najgori slučaj isti kao kod grube sile.</li></ul>`],
      ],
    },
  });
})();
