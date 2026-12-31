// Sortiranje umetanjem i spajanjem: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 44, P = 54, AREA = 110;
  const left = (i, n) => AREA + (W - 24 - AREA - (n * P - (P - S))) / 2 + i * P;
  const order = (nums) => nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b] || a - b);
  const sortedText = (nums) => [...nums].sort((a, b) => a - b).join(", ");
  const list = (a) => `[${a.join(", ")}]`;
  const label = (key, y, text) => mark.text(key, 24, y, text, { cls: "label", size: 14 });
  // Jednaki brojevi dobijaju slova a, b, c po redosledu na ulazu, da se vidi da li ga zadržavaju.
  const letters = (nums) => nums.map((v, i) => (nums.filter((x) => x === v).length > 1 ? "abcdefgh"[nums.slice(0, i).filter((x) => x === v).length] : ""));
  const inversions = (nums) => nums.map((v, i) => nums.slice(i + 1).filter((x) => x < v).length);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta znači sortirati, i koliko je niz daleko od toga", height: 310,
    lead: "Dat je niz brojeva. Poređaj ih od najmanjeg do najvećeg, u istom nizu, i to tako da jednaki zadrže redosled koji su imali.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Funkcija dobija niz i menja ga <b>na mestu</b>: posle poziva u njemu su isti brojevi, ali rastućim redom. Ništa se ne dodaje i ništa ne nestaje, menja se samo raspored.</p>
        <pre>[7, 4, 9, 4, 8, 2, 6, 1]  →  [1, 2, 4, 4, 6, 7, 8, 9]</pre>`],
      ["Kako se meri nered", `
        <p>Dva elementa stoje <b>naopako</b> ako je levi veći od desnog. Takav par zove se inverzija. Sortiran niz nema nijednu, a niz poređan obrnuto ima sve moguće: <code>n · (n − 1) / 2</code>. Za 8 elemenata to je 28, a za 100.000 skoro pet milijardi.</p>
        <p>Taj broj odmah govori i koliko posla čeka najprostija rešenja. Zamena dva <b>susedna</b> elementa popravlja tačno jednu inverziju, pa svako rešenje koje pomera po jedno mesto mora da napravi bar onoliko pomeranja koliko inverzija ima. Da bi se prošlo jeftinije, elementi moraju da preskaču više mesta odjednom.</p>`],
      ["Zapažanje na kom počiva brže rešenje", `
        <p>Pretpostavi da su leva i desna polovina već sortirane, svaka za sebe. Gde je tada najmanji element? Samo na <b>dva</b> mesta: na početku leve ili na početku desne. Uzmeš manji od njih, i pitanje se ponovi. Spajanje dve sortirane polovine zato traži najviše <code>n − 1</code> poređenja.</p>`],
      ["Šta je stabilnost", `
        <p>Brojevi 4 i 4 se ne razlikuju, pa je svejedno koji je prvi. Ali često se sortiraju zapisi po jednom polju: porudžbine po datumu, a da unutar istog dana ostanu po vremenu prijema. Sortiranje je <b>stabilno</b> ako jednaki zadrže ulazni redosled. U animaciji jednaki brojevi nose slova <code>a</code>, <code>b</code>, pa se to može pratiti.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, f = [], inv = inversions(nums), total = inv.reduce((a, b) => a + b, 0), ids = nums.map((_, i) => i), done = order(nums), lt = letters(nums), h = Math.floor(n / 2);
      f.push({ at: ids, say: `Visina stubića prati veličinu broja. Sortiran niz izgleda kao stepenište koje se penje udesno. Ovaj ${total ? "zasad ne izgleda tako" : "već izgleda tako"}.` });
      if (total) {
        const k = inv.indexOf(Math.max(...inv)), small = ids.filter((i) => i > k && nums[i] < nums[k]);
        f.push({ at: ids, who: k, small, say: `Broj <code>${nums[k]}</code> desno od sebe ima ${small.length} ${small.length === 1 ? "manji broj" : "manjih"}. Svaki takav par stoji naopako. U celom nizu naopakih parova ima <b>${total}</b>, od najviše mogućih ${(n * (n - 1)) / 2}.` });
      }
      f.push({ at: done, say: total ? `Sortirati znači premestiti ih tako da naopakih parova više nema. Brojevi su isti, promenila su se samo mesta.` : `Nema nijednog naopakog para, pa nema šta da se premešta. Dobro rešenje bi to trebalo brzo da primeti.` });
      const dup = ids.filter((i) => lt[i]);
      if (dup.length) {
        const v = nums[dup[0]], same = ids.filter((i) => nums[i] === v);
        f.push({ at: done, same, say: `Broj <code>${v}</code> se javlja ${same.length} puta. Slovo ispod kaže koji je bio prvi na ulazu. Tražimo da tako i ostane: <code>a</code> levo od <code>b</code>. To svojstvo se zove <b>stabilnost</b>.` });
      }
      if (n > 1) {
        const L = ids.slice(0, h).sort((a, b) => nums[a] - nums[b] || a - b), R = ids.slice(h).sort((a, b) => nums[a] - nums[b] || a - b);
        f.push({ at: [...L, ...R], heads: [L[0], R[0]], half: h, say: `Pomoćno pitanje: šta ako je neko već sortirao levu i desnu polovinu? Najmanji od svih je tada <code>${nums[L[0]]}</code> ili <code>${nums[R[0]]}</code>, i treba uporediti samo ta dva. Na tome počiva drugo rešenje.` });
      }
      f.push({ at: done, done: true, answer: sortedText(nums), say: `Cilj: <code>${list(sortedText(nums).split(", "))}</code>. Prvo rešenje dolazi do njega popravljajući par po par, a drugo tako što sortira polovine i spaja ih.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, lt = letters(nums), distinct = [...new Set(nums)].sort((a, b) => a - b), BASE = 250, m = [];
      f.at.forEach((e, slot) => {
        const h = 34 + distinct.indexOf(nums[e]) * 22;
        const state = f.done ? "found" : e === f.who || f.heads?.includes(e) || f.same?.includes(e) ? "active" : f.small?.includes(e) ? "compare" : f.who != null || f.same || f.heads ? "seen" : "idle";
        m.push(mark.cell("e" + e, left(slot, n), BASE - h, S, h, nums[e], { state, size: 18, sub: lt[e] }));
      });
      if (f.half) {
        const a = left(0, n), b = left(f.half, n), w = (k) => k * P - (P - S);
        m.push(mark.text("lh", a + w(f.half) / 2, 292, "leva, sortirana", { anchor: "middle", cls: "label", size: 14 }), mark.text("rh", b + w(n - f.half) / 2, 292, "desna, sortirana", { anchor: "middle", cls: "label", size: 14 }));
        m.push(mark.link("halfline", b - 5, 60, b - 5, 270, { state: "compare" }));
      }
      return m;
    },
  };

  // ---------- 1. umetanje ----------
  const insertion = {
    id: "umetanje", tab: "1. Umetanje", name: "Umetanje", file: "insertion", title: "Umetanje: kao karte u ruci", height: 380,
    time: "O(n²)", space: "O(1)",
    lead: "Levi deo je stalno sortiran. Sledeći element se izvadi, veći od njega se pomere za jedno mesto, i on sedne u rupu koja je ostala.",
    pro: "Bez dodatne memorije; nenadmašno na kratkom i na skoro sortiranom nizu", con: "Svaki element putuje mesto po mesto, pa duplo duži niz traži četiri puta više vremena",
    article: [
      ["Ideja", `
        <p>Ovako većina ljudi ređa karte. U ruci je već sređeni deo, uzmeš sledeću, i guraš je ulevo dok ne naiđe na manju ili jednaku. Na početku je sređeni deo samo prva karta, a na kraju cela ruka.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog kruga važi: prvih <code>i</code> elemenata je sortirano. U krugu se <code>x</code> spusti na mesto gde levo od njega nema većeg, a desno su tačno oni koje smo pomerili, dakle veći. Posle kruga je sortirano prvih <code>i + 1</code>, i tako do kraja.</p>
        <p>Pomeraju se samo <b>strogo</b> veći. Na jednakom petlja staje, pa <code>b</code> nikad ne prođe ispred <code>a</code>. Da piše <code>&gt;=</code>, brojevi bi i dalje bili sortirani, ali stabilnosti ne bi bilo.</p>`],
      ["Složenost", `
        <p><b>Vreme zavisi od nereda.</b> Broj pomeranja je tačno broj inverzija iz zadatka.</p>
        <ul><li>već sortiran niz: nijedno pomeranje, samo <code>n − 1</code> poređenje, dakle <b>O(n)</b>;</li>
        <li>slučajan niz: u proseku <code>n²/4</code>, što je za 100.000 elemenata oko 2,5 milijarde;</li>
        <li>obrnut niz: <code>n · (n − 1) / 2</code>, najgori slučaj, <b>O(n²)</b>.</li></ul>
        <p><b>Memorija O(1)</b>: samo element koji je trenutno izvađen.</p>`],
      ["Kada je baš ovo pravi izbor", `
        <ul><li><b>Kratki nizovi</b>, do nekoliko desetina elemenata. Nema rekurzije ni dodatne memorije, pa je brže od „pametnijih“.</li>
        <li><b>Skoro sortirani podaci</b>: dnevnik u kom poneki zapis kasni, ili lista u koju je dodato nekoliko novih. Ako je svaki element najviše <code>k</code> mesta od svog, posao je O(n · k).</li></ul>
        <p>Zato ga ozbiljne biblioteke i dalje koriste: velike nizove dele drugim postupkom, a kratke komade sređuju umetanjem.</p>`],
      ["Zamke i detalji u Rustu", `
        <ul><li><b>Redosled u uslovu.</b> <code>hole &gt; 0</code> mora da bude prvo. Obrnuto bi za <code>hole = 0</code> izračunalo <code>0 − 1</code>, što kod tipa <code>usize</code> ruši program u probnoj verziji.</li>
        <li><b>Rupa umesto zamena.</b> Da se susedni elementi menjaju sa <code>v.swap</code>, svaki korak bi bio dva upisa umesto jednog.</li>
        <li><b><code>let x = v[i]</code> kopira broj</b>, jer je <code>i64</code> tip <code>Copy</code>. Za <code>String</code> to ne bi prošlo: vrednost ne sme da se iznese iz niza i ostavi rupa, pa se tada koristi <code>swap</code> ili <code>rotate_right</code>.</li></ul>`],
    ],
    frames({ nums }) {
      const n = nums.length, lt = letters(nums), at = nums.map((_, i) => i), moves = Array(n).fill(0), f = [];
      let comps = 0;
      const snap = (o) => f.push({ at: [...at], moves: [...moves], comps, ...o });
      const total = () => moves.reduce((a, b) => a + b, 0);
      snap({ sorted: 1, hl: ["for i in 1..v.len() {"], say: `Jedan element je sam po sebi sortiran, pa je sređeni deo na početku samo <code>${nums[0]}</code>. ${n > 1 ? "Ostale ubacujemo redom." : "Drugih nema, pa petlja nema šta da radi."}` });
      for (let i = 1; i < n; i++) {
        const e = at[i], x = nums[e];
        let hole = i;
        at[i] = null;
        snap({ sorted: i, x: e, hole, hl: ["let x = v[i];"], say: i === 1 ? `Vadimo sledeći, <code>${x}</code>. Na njegovom mestu ostaje rupa. Ona će putovati ulevo dok ne dođe gde <code>${x}</code> treba da sedne.` : `Vadimo <code>${x}</code>. Levo od rupe je ${i} sortiranih.` });
        while (hole > 0) {
          comps++;
          const b = at[hole - 1];
          if (nums[b] <= x) break;
          at[hole] = b; at[hole - 1] = null; hole--; moves[e]++;
          snap({ sorted: i, x: e, hole, moved: b, hl: ["while hole > 0 && v[hole - 1] > x {", "v[hole] = v[hole - 1];"], say: `<code>${nums[b]} &gt; ${x}</code>, pa <code>${nums[b]}</code> prelazi u rupu, a rupa se pomera ulevo.${total() === 1 ? " Ovim je popravljen tačno jedan naopak par." : ""}` });
        }
        at[hole] = e;
        const stop = hole > 0 ? nums[at[hole - 1]] : null;
        snap({ sorted: i + 1, placed: e, hl: ["v[hole] = x;"], say: `${stop === null ? "Stigli smo do početka niza, levo više nema nikog." : stop === x ? `Levo je jednak broj, <code>${stop}</code>, i njega ne preskačemo: tako <code>${lt[e]}</code> ostaje iza <code>${lt[at[hole - 1]]}</code>.` : `Levo je <code>${stop}</code>, a to nije veće.`} <code>${x}</code> seda ovde${moves[e] ? ` posle ${moves[e]} ${moves[e] === 1 ? "pomeranja" : "pomeranja"}` : ", bez ijednog pomeranja"}.` });
      }
      snap({ sorted: n, done: true, answer: at.map((e) => nums[e]).join(", "), hl: [], say: `Niz je sortiran, uz ${comps} ${comps === 1 ? "poređenje" : "poređenja"} i ${total()} pomeranja. Stubići ispod pokazuju koliko je mesta prešao koji element: zbir je tačno broj naopakih parova iz zadatka.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, lt = letters(nums), Y = 116, m = [label("v", Y + 27, "niz"), label("ml", 350, "pomeranja")];
      if (f.x != null) {
        m.push(label("xl", 59, "izvađen x"), mark.cell("hole", left(f.hole, n), Y, S, S, "", { state: "ghost" }));
        m.push(mark.cell("e" + f.x, left(f.hole, n), 32, S, S, nums[f.x], { state: "active", size: 18, sub: lt[f.x] }));
      }
      f.at.forEach((e, slot) => {
        if (e === null) return;
        const state = f.done || e === f.placed ? "found" : e === f.moved ? "compare" : slot < f.sorted || (f.x != null && slot <= f.sorted) ? "seen" : "idle";
        m.push(mark.cell("e" + e, left(slot, n), Y, S, S, nums[e], { state, size: 18, sub: lt[e] }));
      });
      const span = f.sorted + (f.x != null ? 1 : 0);
      m.push(mark.cell("sorted", left(0, n), 188, span * P - (P - S), 8, "", { state: "found" }), label("sl", 197, "sortirano"));
      f.moves.forEach((c, i) => {
        if (c) m.push(mark.cell("m" + i, left(i, n), 340 - c * 17, S, c * 17, c, { size: 13, state: f.x === i ? "active" : "compare" }));
        m.push(mark.text("mt" + i, left(i, n) + S / 2, 358, `${nums[i]}${lt[i]}`, { anchor: "middle", cls: "label", size: 13 }));
      });
      m.push(mark.text("comps", W - 24, 22, `poređenja: ${f.comps}, pomeranja: ${f.moves.reduce((a, b) => a + b, 0)}`, { anchor: "end", cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- 2. spajanje ----------
  /** Delovi niza na svakom nivou deljenja: [[[0, 8]], [[0, 4], [4, 8]], ...]. */
  function levels(n) {
    const out = [[[0, n]]];
    while (out.at(-1).some(([a, b]) => b - a > 1)) out.push(out.at(-1).flatMap(([a, b]) => (b - a > 1 ? [[a, a + Math.floor((b - a) / 2)], [a + Math.floor((b - a) / 2), b]] : [[a, b]])));
    return out;
  }
  const ROW = (d) => 48 + d * 82;
  function place(lv, d, slot, n) {
    const gap = 14, before = lv[d].findIndex(([a, b]) => a <= slot && slot < b), width = n * P - (P - S) + (lv[d].length - 1) * gap;
    return AREA + (W - 24 - AREA - width) / 2 + slot * P + before * gap;
  }

  const merge = {
    id: "spajanje", tab: "2. Spajanje", name: "Spajanje", file: "merge_sort", title: "Spajanje: podeli do kraja, pa spajaj naviše", height: 380,
    time: "O(n log n)", space: "O(n)", best: true,
    lead: "Niz se deli na pola dok ne ostanu pojedinačni elementi, a zatim se po dva sortirana dela spajaju u jedan. Jedini pravi posao je u spajanju.",
    pro: "O(n log n) za svaki ulaz; stabilno", con: "Pomoćni niz dužine n; na kratkom nizu sporije od umetanja",
    article: [
      ["Ideja: podeli pa vladaj", `
        <p>Sortirati osam elemenata je teško, a spojiti dva već sortirana dela od po četiri je lako. Zato problem guramo naniže: polovine sortiramo istim postupkom, njihove polovine opet, sve dok ne stignemo do jednog elementa, koji je sortiran sam po sebi. Onda se vraćamo naviše i spajamo.</p>
        <p>Na crtežu je red niže jedan nivo rekurzije. To je samo prikaz: u memoriji deljenje ne pomera ništa, svi delovi su isečci istog niza.</p>`],
      ["Zašto je spajanje tačno", `
        <p>Dok spajamo, oba dela su sortirana, pa je najmanji preostali element uvek na početku jednog od njih. Uzimanjem manjeg od dva početka u izlaz uvek ide najmanji od svih preostalih, i izlaz raste sortiran.</p>
        <p>Da je cela rekurzija tačna, sledi odozdo: jedan element je sortiran, a ako su obe polovine sortirane, spojeni deo je takođe.</p>`],
      ["Zašto je stabilno", `
        <p>U uslovu stoji <code>v[i] &lt;= v[j]</code>. Kod jednakih uzima se <b>levi</b>, a on je i na ulazu bio levo. Samo jedan znak, <code>&lt;</code> umesto <code>&lt;=</code>, pokvario bi stabilnost, a da nijedan test sa običnim brojevima to ne primeti.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n log n), za svaki ulaz.</b> Nivoa ima ⌈log₂ n⌉, a na svakom se ukupno prepiše <code>n</code> elemenata. Za 8 elemenata to su 3 nivoa, a za 100.000 njih 17, dakle oko 1,7 miliona prepisivanja umesto 2,5 milijarde pomeranja kod umetanja.</p>
        <p><b>Memorija O(n)</b> za pomoćni niz, plus O(log n) za rekurziju. Dubina od sedamnaest poziva nije opasna za stek.</p>`],
      ["Zamke", `
        <ul><li><b>Novi niz na svakom nivou.</b> Uobičajen prvi pokušaj pravi <code>to_vec()</code> za obe polovine, pa se memorija traži oko <code>2n</code> puta. Ovde postoji jedan pomoćni niz za sve.</li>
        <li><b>Zašto isti pomoćni niz ne smeta polovinama?</b> Zato što se koristi tek kad su oba rekurzivna poziva gotova i kad je njihov sadržaj već prepisan nazad.</li>
        <li><b>Kad jedan deo ostane prazan</b>, sa njim više ne sme da se poredi. Zato uslov prvo proverava <code>j == n</code> i <code>i &lt; mid</code>, a tek onda čita vrednosti.</li></ul>`],
      ["Detalji u Rustu", `
        <p><code>&amp;mut v[..mid]</code> pozajmljuje samo levu polovinu, i pozajmica prestaje čim se poziv završi, pa odmah potom sme da se pozajmi desna. Da su nam obe trebale <b>istovremeno</b>, na primer za dve niti, išlo bi <code>v.split_at_mut(mid)</code>.</p>
        <p>U stvarnom programu piše se <code>v.sort()</code>. To je stabilno sortiranje koje takođe spaja sortirane delove, uz još nekoliko postupaka i mnogo doterivanja. Kad stabilnost nije važna, <code>v.sort_unstable()</code> ne traži dodatnu memoriju.</p>`],
      ["Gde spajanje vredi i van sortiranja", `
        <p>Spajanje čita oba dela samo unapred, redom. Zato radi i kad podaci ne staju u memoriju: sortiraju se komadi, upišu na disk, pa spoje čitanjem red po red. Isti korak spaja i dnevnike sa više servera u jedan vremenski sled.</p>`],
    ],
    frames({ nums }) {
      const n = nums.length, lv = levels(n), f = [], arr = nums.map((_, i) => i), depth = Array(n).fill(0);
      const vals = (a, b) => arr.slice(a, b).map((e) => nums[e]);
      let comps = 0, splits = 0, small = 0;
      const snap = (o) => f.push({ arr: [...arr], depth: [...depth], comps, ...o });
      snap({ seg: [0, n], hl: ["let mut scratch = vec![0; v.len()];"], say: `Pre početka zauzmemo jedan pomoćni niz od ${n} mesta, za sva spajanja. ${n > 1 ? "Zatim niz počinjemo da delimo." : "Sa jednim elementom nema šta da se deli."}` });
      const rec = (d, a, b) => {
        if (b - a <= 1) return;
        const mid = a + Math.floor((b - a) / 2);
        for (let i = a; i < b; i++) depth[i] = d + 1;
        splits++;
        snap({ seg: [a, b], hl: d === 0 ? ["let mid = n / 2;"] : ["sort_part(&mut v[..mid], scratch);", "sort_part(&mut v[mid..], scratch);"], say: splits === 1
          ? `Delimo na pola: ${mid - a} i ${b - mid}. Svaku polovinu sortiramo <b>istim ovim postupkom</b>. Vrednosti se pri deljenju ne menjaju; red niže samo znači jedan poziv dublje.`
          : b - a === 2 ? `Deo <code>${list(vals(a, b))}</code> delimo na dva pojedinačna elementa. Svaki je sam po sebi sortiran, i tu deljenje staje.`
            : b - a === 3 ? `Deo od tri elementa deli se na ${mid - a} i ${b - mid}. Neparna dužina ništa ne kvari.`
              : `Isto i ovde: <code>${list(vals(a, b))}</code> na ${mid - a} i ${b - mid}.` });
        rec(d + 1, a, mid);
        rec(d + 1, mid, b);
        // Spajanje: elementi se penju u red iznad, uvek manji od dva početka.
        const L = arr.slice(a, mid), R = arr.slice(mid, b);
        let i = 0, j = 0;
        const up = {};
        const state = (o) => {
          const spots = {};
          L.forEach((e, k) => { if (!(e in up)) spots[e] = [d + 1, a + k]; });
          R.forEach((e, k) => { if (!(e in up)) spots[e] = [d + 1, mid + k]; });
          Object.entries(up).forEach(([e, k]) => { spots[e] = [d, a + k]; });
          snap({ seg: [a, b], spots, target: [d, a, b], heads: [L[i], R[j]].filter((e) => e != null), ...o });
        };
        const pair = b - a === 2;
        if (!pair) state({ hl: ["let (mut i, mut j) = (0, mid);"], say: `Obe polovine su sortirane: <code>${list(L.map((e) => nums[e]))}</code> i <code>${list(R.map((e) => nums[e]))}</code>. Spajamo ih u red iznad. Za svako mesto gledamo samo dva istaknuta početka.` });
        for (let k = 0; k < b - a; k++) {
          const l = L[i], r = R[j], both = l != null && r != null, takeLeft = r == null || (l != null && nums[l] <= nums[r]);
          if (both) comps++;
          const e = takeLeft ? L[i++] : R[j++];
          up[e] = k;
          if (pair && k === 0) {
            small++;
            up[takeLeft ? R[j++] : L[i++]] = 1;
            state({ last: e, hl: ["if j == n || (i < mid && v[i] <= v[j]) {"], say: nums[l] === nums[r] ? `<code>${nums[l]}</code> i <code>${nums[r]}</code> su jednaki, pa prednost ima levi. Redosled sa ulaza je sačuvan.` : takeLeft ? `<code>${nums[l]} &lt; ${nums[r]}</code>: već su u dobrom redu, i tako se i penju.` : `<code>${nums[r]} &lt; ${nums[l]}</code>: desni je manji, pa u spojeni deo ulazi prvi.${small === 1 ? " Ovo je najmanje moguće spajanje, dva dela od po jednog elementa." : ""}` });
            break;
          }
          state({ last: e, hl: ["if j == n || (i < mid && v[i] <= v[j]) {", takeLeft ? "*slot = v[i];" : "*slot = v[j];"], say: both
            ? nums[l] === nums[r] ? `Na oba početka je <code>${nums[l]}</code>. Kod jednakih uzimamo levi, i time čuvamo stabilnost.` : `Počeci su <code>${nums[l]}</code> i <code>${nums[r]}</code>. Manji je <code>${nums[e]}</code>, i on ide gore. Ništa drugo ne treba porediti, jer su svi iza njih veći ili jednaki.`
            : `${l == null ? "Leva" : "Desna"} polovina je prazna, pa <code>${nums[e]}</code> prelazi <b>bez poređenja</b>.` });
        }
        const merged = Object.keys(up).map(Number).sort((x, y) => up[x] - up[y]);
        merged.forEach((e, k) => { arr[a + k] = e; depth[a + k] = d; });
      };
      rec(0, 0, n);
      const worst = (n * (n - 1)) / 2;
      snap({ done: true, answer: arr.map((e) => nums[e]).join(", "), hl: n > 1 ? ["v.copy_from_slice(&scratch[..n]);"] : ["if n <= 1 {"], say: n > 1 ? `Spojeni niz se prepiše iz pomoćnog nazad i posao je gotov, uz ${comps} ${comps === 1 ? "poređenje" : "poređenja"}. Umetanje bi za niz ove dužine u najgorem slučaju tražilo ${worst}, a razlika sa dužinom naglo raste.` : `Jedan element je već sortiran, pa se funkcija odmah vraća.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, lv = levels(n), lt = letters(nums), m = [];
      lv.forEach((_, d) => m.push(label("lv" + d, ROW(d) + 27, d === 0 ? "ceo niz" : `nivo ${d}`)));
      if (f.target) {
        const [d, a, b] = f.target;
        for (let s = a; s < b; s++) m.push(mark.cell("g" + s, place(lv, d, s, n), ROW(d), S, S, "", { state: "ghost" }));
      }
      f.arr.forEach((e, slot) => {
        const [d, s] = f.spots?.[e] ?? [f.depth[slot], slot], here = f.done || (slot >= f.seg[0] && slot < f.seg[1]);
        const state = f.done ? "found" : e === f.last ? "found" : f.heads?.includes(e) ? "compare" : !here ? "dim" : f.target && d === f.target[0] ? "seen" : "idle";
        m.push(mark.cell("e" + e, place(lv, d, s, n), ROW(d), S, S, nums[e], { state, size: 18, sub: lt[e] }));
      });
      m.push(mark.text("comps", W - 24, 22, `poređenja: ${f.comps}`, { anchor: "end", cls: "strong", size: 15 }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj elemenata niza",
    layouts: [["slucajan", "slučajan"], ["sortiran", "već sortiran"], ["obrnut", "obrnut"]],
    benchNote: "Medijana 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, mereno dvaput. Nanosekunde važe za ovaj računar; bitni su odnosi. Svaki krug sortira više različitih nizova, a vreme kopiranja ulaza je odbijeno.",
    verdictTitle: "Izabrano: spajanje",
    verdict(bench, num) {
      const big = at(bench.slucajan, 100000), tiny = at(bench.slucajan, 10), h = at(bench.slucajan, 100), s = at(bench.sortiran, 100000), worst = at(bench.obrnut, 100000);
      const r = (x) => num(Math.round(x * 10) / 10);
      return `<p>Na 100.000 slučajnih brojeva umetanje traje ${r(big.insertion / 1e9)} s, a spajanje ${r(big.merge_sort / 1e6)} ms, oko <b>${num(Math.round(big.insertion / big.merge_sort / 10) * 10)} puta</b> manje. Na obrnutom nizu je razlika još veća: ${r(worst.insertion / 1e9)} s prema ${r(worst.merge_sort / 1e6)} ms.</p>
        <ul><li><b>Gde gubi, kratki nizovi:</b> na 10 slučajnih brojeva umetanje je ${r(tiny.merge_sort / tiny.insertion)} puta brže, a na 100 još uvek ${r(h.merge_sort / h.insertion)} puta. Tek na 1.000 spajanje ubedljivo vodi.</li>
        <li><b>Gde gubi, već sortirani nizovi:</b> na 100.000 sortiranih brojeva umetanje završi za ${num(Math.round(s.insertion / 1000))} µs, a spajanje za ${r(s.merge_sort / 1e6)} ms. Naše spajanje ne proverava da li je posao već urađen.</li>
        <li><b>U stvarnom programu piši <code>v.sort()</code>:</b> na 100.000 slučajnih je ${r(big.merge_sort / big.std)} puta brže od našeg spajanja, na sortiranom prati umetanje, a i ono je stabilno.</li></ul>
        <p>Spajanje je izabrano jer ima najbolji <b>najgori slučaj</b>: nema rasporeda ulaza koji bi ga pokvario.</p>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Promeni raspored ulaza iznad grafikona i prati liniju umetanja. Na slučajnom i obrnutom nizu ona je strma: deset puta duži niz, sto puta više vremena. Na sortiranom je blaga. Linija spajanja se skoro ne pomera, i to je cela njegova prednost, ali i mana.</p>`],
      ["Zašto je spajanje brže na sortiranom nego na slučajnom nizu", `
        <p>Broj prepisivanja je isti, a vreme je ipak upola manje. Na sortiranom ulazu uslov „levi ili desni“ ima pravilan obrazac, pa procesor unapred pogađa granu. Na slučajnom promaši otprilike svaki drugi put, a svaki promašaj košta više od samog poređenja.</p>`],
      ["Kako se ova dva rešenja spajaju u jedno", `
        <p>Merenje samo predlaže poboljšanje: deli kao spajanje, ali kad deo padne ispod dvadesetak elemenata, ne deli dalje nego ga sredi umetanjem. Uz to, ako je poslednji u levoj polovini manji ili jednak prvom u desnoj, spajanje se može preskočiti, pa već sortiran niz postaje O(n). Slične postupke koriste i biblioteke.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sortiranje mehurićima i izborom.</b> Takođe O(n²), a od umetanja lošija: mehurići rade zamene umesto pomeranja, a izbor radi isti posao i na sortiranom nizu.</li>
        <li><b><a href="../quicksort/index.html">Quicksort</a>.</b> Bez pomoćnog niza i često najbrži, ali nije stabilan, a loš izbor ključnog elementa daje O(n²).</li>
        <li><b><a href="../heapsort/index.html">Heapsort</a>.</b> O(n log n) i O(1) memorije, ali nestabilan i skače po memoriji.</li>
        <li><b>Sortiranje brojanjem.</b> Bez poređenja, O(n + k), kad su vrednosti mali celi brojevi: <a href="../counting_radix_sort/index.html"><b>Counting and radix sort</b></a>.</li>
        <li><b>Umetanje podrobnije.</b> Binarno traženje mesta, veći razmaci i granica do koje umetanje pobeđuje: <a href="../insertion_sort/index.html"><b>Insertion sort</b></a>.</li></ul>`],
    ],
  };

  LC.start({
    title: "Merge sort", group: "Sorting",
    summary: "Sortiraj tako što polovine sortiraš istim postupkom, pa ih spojiš: O(n log n) za svaki ulaz, i jednaki zadrže redosled.",
    input: {
      fields: [{ id: "nums", label: "nums", size: 30 }],
      presets: [
        { label: "Izmešan, sa dve četvorke", values: { nums: "7, 4, 9, 4, 8, 2, 6, 1" } },
        { label: "Obrnut redosled", values: { nums: "8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Već sortiran (umetanje je brže)", values: { nums: "1, 2, 3, 4, 5, 6, 7, 8" } },
        { label: "Neparna dužina", values: { nums: "5, 1, 4, 2, 3" } },
        { label: "Sve jednako", values: { nums: "3, 3, 3, 3" } },
      ],
      parse({ nums }) {
        const a = nums.split(/[\s,;[\]]+/).filter(Boolean).map((s) => { if (!/^[-−]?\d{1,2}$/.test(s)) throw new Error(`„${s}“ nije ceo broj od najviše 2 cifre.`); return parseInt(s.replace("−", "-"), 10); });
        if (a.length < 1 || a.length > 8) throw new Error("Za prikaz treba između 1 i 8 brojeva.");
        return { nums: a };
      },
      // Za scripts/dev/build_algorithms.mjs: slučajni nizovi, često sa ponavljanjima.
      random(rnd) {
        const spread = rnd() < 0.5 ? 5 : 60;
        return { nums: Array.from({ length: 1 + Math.floor(rnd() * 8) }, () => Math.floor(rnd() * spread) - 2) };
      },
      valid: ({ nums }, ans) => ans === sortedText(nums),
    },
    scenes: [task, insertion, merge],
    compare,
  });
})();
