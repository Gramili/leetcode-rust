// Arithmetic Slices II - Subsequence: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const subs = (n) => `${n} ${plural(n, "podniz", "podniza", "podnizova")}`;
  const MAX_N = 8, MAX_TRIES = 60;

  // ---------- račun ----------
  /** Svi podnizovi od bar dva člana sa stalnim korakom, redom kojim ih nalazi nabrajanje. */
  function chains(a) {
    const out = [], extend = (c, step) => { out.push(c); for (let k = c.at(-1) + 1; k < a.length; k++) if (a[k] - a[c.at(-1)] === step) extend([...c, k], step); };
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) extend([i, j], a[j] - a[i]);
    return out;
  }
  const strong = (a) => chains(a).filter((c) => c.length > 2);
  const spell = (a, c) => c.map((i) => show(a[i])).join(", ");

  // ---------- crtanje ----------
  const widest = (a) => Math.max(...a.map((v) => show(v).length)), widestStep = (a) => Math.max(1, ...a.flatMap((v, i) => a.slice(0, i).map((w) => show(v - w).length)));
  const pitch = (a) => (widestStep(a) > 5 ? Math.min(172, 720 / a.length) : 86);
  const X = (a, i) => (W - a.length * pitch(a)) / 2 + i * pitch(a), mid = (a, i) => X(a, i) + pitch(a) / 2;
  const fit = (len, w, top) => Math.min(top, Math.floor(((w - 6) / (len * 0.6)) * 2) / 2);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Niz; ispod svakog broja je njegovo mesto. */
  const nums = (a, y, look) => a.flatMap((v, i) => [mark.cell("a" + i, X(a, i) + 3, y, pitch(a) - 6, 38, show(v), { size: fit(show(v).length, pitch(a) - 6, 19), state: look(i) }), label("ix" + i, mid(a, i), y + 54, i, { anchor: "middle", size: 11 })]);
  /** Lukovi iznad niza, od člana do sledećeg člana podniza. */
  const hops = (a, c, y, state, key = "h") => c.slice(1).map((j, k) => mark.arc(`${key}${c[k]}_${j}`, mid(a, c[k]) + 5, mid(a, j) - 5, y - 3, { lift: Math.min(56, 14 + (j - c[k]) * 9), state }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti korak, uz dozvoljeno preskakanje", height: 260,
    lead: "Iz niza se bira bar tri broja, ne nužno jedan do drugog, ali bez promene redosleda. Izbor se broji ako je razlika od svakog izabranog do sledećeg ista. Koliko takvih izbora ima?",
    frames({ a }) {
      const all = strong(a), f = [], n = a.length;
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Ispod svakog je njegovo mesto, od nule. Podniz je izbor <b>mesta</b>, sleva nadesno.` });
      if (n < 3) { f.push({ done: true, answer: 0, say: `Podniz mora da ima bar tri člana, a niz ima ${n}. Odgovor je <b>0</b>.` }); return f; }
      const skip = all.find((c) => c.some((i, k) => k && i > c[k - 1] + 1)), first = skip ?? all[0];
      if (first) f.push({ chain: first, good: true, say: `Mesta ${first.join(", ")}: brojevi ${spell(a, first)}. Korak je svuda ${show(a[first[1]] - a[first[0]])}, pa se ovaj izbor broji.${skip ? " Ono između je preskočeno, i ne smeta." : ""}` });
      const twin = first && all.find((c) => c !== first && spell(a, c) === spell(a, first));
      if (twin) f.push({ chain: twin, good: true, say: `Mesta ${twin.join(", ")} daju iste brojeve, ${spell(a, twin)}. Izbor mesta je drugačiji, pa se <b>broji posebno</b>. Ponovljeni brojevi zato brzo povećavaju odgovor.` });
      const long = all.find((c) => c.length > 3 && c !== first && c !== twin);
      if (long) f.push({ chain: long, good: true, say: `I duži se broje: ${spell(a, long)}. Svaki njegov početak od bar tri člana je takođe jedan izbor.` });
      const wrong = range(n - 2).map((i) => [i, i + 1, i + 2]).find((c) => a[c[1]] - a[c[0]] !== a[c[2]] - a[c[1]]);
      if (wrong && !(first && twin && long)) f.push({ chain: wrong, bad: true, say: `Mesta ${wrong.join(", ")}: korak je prvo ${show(a[wrong[1]] - a[wrong[0]])}, pa ${show(a[wrong[2]] - a[wrong[1]])}. Nije isti, i ovo se ne broji.` });
      f.push({ chain: [0, 1], weak: true, say: `Samo dva broja uvek imaju „isti korak“, jer je korak jedan jedini. Takav podniz se <b>ne broji</b>. Ipak će biti važan: iz svakog ispravnog, kad mu se skida kraj, na kraju ostane baš ovakav par.` });
      f.push({ done: true, answer: all.length, say: `Odgovor je <b>${all.length}</b>. ${all.length ? `Po dužini: ${[...new Set(all.map((c) => c.length))].sort((x, y) => x - y).map((l) => `${all.filter((c) => c.length === l).length} od ${l} člana`.replace(/(\d+) člana$/, (_, l2) => `${l2} ${plural(+l2, "člana", "člana", "članova")}`)).join(", ")}.` : "Nijedna tri broja nemaju isti korak."}` });
      return f;
    },
    draw(f, { a }) {
      const c = f.chain ?? [], state = f.good ? "found" : f.bad || f.weak ? "compare" : "active";
      return [...hops(a, c, 100, state), ...nums(a, 100, (i) => (c.includes(i) ? state : f.done ? "seen" : "idle")),
        ...(c.length ? [center("s", 196, `${f.weak || f.bad ? "" : "korak "}${c.slice(1).map((j, k) => show(a[j] - a[c[k]])).filter((s, k, all) => f.bad || k === 0).join(" pa ")}${f.weak ? ": samo jedan korak" : ""}`), center("v", 228, f.good ? "broji se" : "ne broji se", 16)] : f.done ? [center("s", 206, `odgovor: ${f.answer}`, 20)] : [])];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U ${code("[2, 4, 6, 8, 10]")} ima 7 takvih izbora: šest uz korak 2 i još jedan uz korak 4, ${code("[2, 6, 10]")}. U ${code("[7, 7, 7, 7, 7]")} ih je 16, jer valja svaki izbor od bar tri mesta.</p>`],
      ["Razlika od zadatka 413", `
        <p>${problem("0413", "arithmetic_slices", "Arithmetic Slices")} traži isto, ali samo za <b>neprekidne</b> delove. Tamo je prethodni član uvek sused, pa je dovoljan jedan brojač. Ovde prethodni može da bude bilo koji raniji broj, i svaki od njih daje drugi korak. Zato uz svako mesto treba više brojača, po jedan za svaki korak. Vidi ${concept("podniz", "Subsequence and subarray")}.</p>`],
      ["Slabi podnizovi", `
        <p>Nazovimo <b>slabim</b> svaki podniz sa stalnim korakom koji ima bar <b>dva</b> člana. Slab od tri ili više je pravi, i broji se. Slab od tačno dva je samo zametak.</p>
        <p>Zašto uopšte brojati ono što se ne traži? Zato što se slabi lako produžavaju: <b>slab podniz kome se na kraj doda broj sa istim korakom uvek ima bar tri člana</b>, dakle postaje pravi. A svaki pravi nastaje tako, i to na tačno jedan način: skini mu poslednji član i ostaje slab. Odgovor je zato broj svih produžavanja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Brojeva je od 1 do 1.000, i svaki može da bude bilo koji u ${code("i32")}.</li>
        <li>Odgovor staje u ${code("i32")}. To ograničava i ulaz: k jednakih brojeva daje 2<sup>k</sup> − 1 − k − k(k − 1)/2 podnizova, pa se nijedna vrednost ne ponavlja više od 31 put.</li></ul>`],
      ["Zamka: razlika ne staje u 32 bita", `
        <p>Najveća razlika dva broja iz ${code("i32")} je skoro 2<sup>32</sup>. U ${code("[2147483646, 2147483647, −2147483648]")} druga razlika je −4.294.967.295, i u 32 bita postane 1, ista kao prva. Obično oduzimanje bi u razvojnom izdanju prekinulo program, a u konačnom izbrojalo podniz koji ne postoji.</p>
        <p>Može i ovako: tolika razlika sigurno nije korak nijednog pravog podniza, jer dva takva koraka ne staju između najmanjeg i najvećeg broja. Takav par sme da se preskoči. Rešenja ovde računaju u ${code("i64")}, pa izuzetak nije potreban.</p>`],
      ["Zamka: brojač sa slabima", `
        <p>Obećano je da <b>odgovor</b> staje u ${code("i32")}, a ne i broj slabih. Parova ima do 499.500, pa zbir ume da pređe 2<sup>31</sup>. Zato su brojači ${code("u32")}: odgovor plus svi parovi u njih uvek staje.</p>`],
    ],
  };

  // ---------- 1. nabrajanje ----------
  const brute = {
    id: "nabrajanje", tab: "1. Nabrajanje", name: "Nabrajanje", file: "enumerate_all", technique: ["Backtracking", "Brute force"], title: "Svaki par započne, a svaki pogodak produži", height: 270,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Prva dva broja određuju korak. Zatim se udesno traži svaki broj koji taj korak nastavlja, a od svakog nađenog se traži dalje.",
    pro: "Pravo iz definicije, i u svakom trenutku se zna o kom se podnizu radi", con: "Broji jedan po jedan, a odgovor sme da bude i dve milijarde",
    why: [["Prednost", "Bez pomoćne tabele, pa je na desetak slučajnih brojeva brzo. Može i da ispiše sve nađene."], ["Mana", "I kad ničega nema, tri petlje jedna u drugoj."]],
    frames({ a }) {
      const all = chains(a), f = [], pairs = all.filter((c) => c.length === 2).length;
      let total = 0, tries = 0, told = false, deep = false;
      f.push({ total, tries, hl: ["let mut total = 0;"], say: a.length > 1 ? `Svaki par mesta je mogući početak. Parova je ${pairs}.` : "Jedan broj ne daje nijedan par, pa nema ni početka." });
      for (const c of all) {
        tries++;
        const step = a[c[1]] - a[c[0]], last = c.at(-1), next = range(a.length).filter((k) => k > last && a[k] - a[last] === step), want = show(a[last] + step);
        const more = next.length ? `Desno od mesta ${last} ${next.length === 1 ? `jeste, na mestu ${next[0]}` : `ga ima na ${next.length} mesta, ${next.join(", ")}, i svako se prati posebno`}.` : last === a.length - 1 ? "Desno nema više ničega." : "Desno ga nema.";
        if (c.length === 2) {
          f.push({ chain: c, total, tries, hl: ["total += extend(&nums, second, step(&nums, first, second));"], say: `Par ${spell(a, c)}, korak ${show(step)}: traži se ${want}. ${more}${told ? "" : " Sam par se ne računa."}` });
          told = true;
        } else {
          total++;
          f.push({ chain: c, total, tries, good: true, hl: ["found += 1 + extend(nums, next, wanted);"], say: `${spell(a, c)} je ispravan. ${deep ? "" : "Računa se odmah, a zatim se i od njega traži dalje. "}Sledeći bi bio ${want}. ${more}` });
          deep = true;
        }
      }
      f.push({ done: true, total, tries, answer: total, hl: ["pub fn number_of_arithmetic_slices"], say: `Odgovor je <b>${total}</b>. Svaki ispravan podniz je bio posećen posebno, i još ${pairs} ${plural(pairs, "par", "para", "parova")}, ukupno ${tries}.` });
      return f;
    },
    draw(f, { a }) {
      const c = f.chain ?? [], state = f.good ? "found" : "active";
      return [...hops(a, c, 90, state), ...nums(a, 90, (i) => (c.includes(i) ? state : f.done ? "seen" : c.length && i < c.at(-1) ? "dim" : "idle")), center("t", 190, `total = ${f.total}`, 20), label("n", W / 2, 226, `posećeno podnizova, sa parovima: ${f.tries}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Čim su izabrana prva dva broja, korak je poznat i dalje nema slobode: sledeći mora da bude tačno za korak dalji. Zato se ne isprobava svih 2<sup>n</sup> izbora, nego samo oni koji već imaju stalan korak. To je ${concept("vracanje-unazad", "vraćanje unazad")} koje nikad ne zađe u pogrešan izbor.</p>`],
      ["Zašto je tačno", `
        <p>Ispravan podniz ima jedinstvena prva dva mesta, pa sledeće, pa sledeće. Tim putem ga funkcija nađe, i to jednom.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b>: kad su svi brojevi jednaki, ispravan je skoro svaki izbor, a za svaki se pređe ostatak niza. Na dozvoljenim ulazima granicu određuje odgovor: posla je oko n · (parovi + odgovor).</p>
        <p>I kad je odgovor nula ostaju tri petlje, dakle O(n³): za 1.000 brojeva je to 166 miliona provera. <b>Memorija, O(n)</b>: dubina rekurzije je dužina podniza.</p>`],
      ["Gde se posao ponavlja", `
        <p>Pogledaj podnizove koji se završavaju istim brojem i imaju isti korak. Svaki od njih se produžava <b>na potpuno isti način</b>, a ovde se nastavak za svaki traži iznova. Dovoljno je znati koliko ih je, i to je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("step")} i ${code("extend")} su funkcije unutar funkcije. One ne vide promenljive okolne funkcije, pa im se ${code("nums")} prosleđuje.</li>
        <li>${concept("i64-from", "i64::from")} proširi brojeve <b>pre</b> oduzimanja.</li></ul>`],
    ],
  };

  // ---------- 2. tabela koraka ----------
  /** Tabele koraka: za svako mesto spisak [korak, broj slabih], po redu nastajanja. */
  function stepMaps(a) {
    const at = a.map(() => new Map()), moves = [];
    a.forEach((x, i) => { for (let j = 0; j < i; j++) { const d = x - a[j], longer = at[j].get(d) ?? 0; at[i].set(d, (at[i].get(d) ?? 0) + longer + 1); moves.push({ i, j, d, longer, tables: at.map((m) => [...m]) }); } });
    return moves;
  }
  const RH = 28;
  const maps = {
    id: "tabela_koraka", tab: "2. Tabela koraka", name: "Tabela koraka", file: "step_maps", technique: ["Dynamic programming", "Hash table"], title: "Koliko se podnizova sa ovim korakom završava ovde", height: 400,
    time: "O(n²)", space: "O(n²)",
    lead: "Uz svako mesto ide heš tabela: za svaki korak, koliko se slabih podnizova sa njim tu završava. Za svaki raniji broj se pročita jedan brojač, i upiše jedan.",
    pro: "Posao zavisi samo od n, a ne od toga koliki je odgovor", con: "Pola miliona upisa u heš tabele, a skoro nijedan se kasnije ne pročita",
    why: [["Prednost", "Kratko, i vrednosti ne moraju da se uređuju unapred."], ["Mana", "Pamti i korake koje ništa u nizu ne može da nastavi."]],
    frames({ a }) {
      const f = [], n = a.length;
      let total = 0, weak = false, grown = false, merged = false;
      f.push({ total, tables: a.map(() => []), hl: ["let mut total = 0;"], say: `Ispod svakog broja će nastati njegova tabela, u obliku ${code("korak: koliko")}. Broje se <b>slabi</b> podnizovi, od bar dva člana.${n < 2 ? " Prvi broj nema prethodnika, pa mu tabela ostaje prazna." : ""}` });
      for (const m of stepMaps(a)) {
        total += m.longer;
        const cnt = new Map(m.tables[m.i]).get(m.d), old = cnt - m.longer - 1;
        let say = `Mesto ${m.i} iza mesta ${m.j}: ${show(a[m.i])} posle ${show(a[m.j])}, korak ${show(m.d)}. `;
        if (!m.longer) { say += weak ? "Tog koraka tamo nema, nastaje samo nov par." : `Uz mesto ${m.j} tog koraka nema, pa ništa nije produženo. Nastaje samo par, a on je <b>slab</b>: upisuje se u tabelu, a u zbir ne ide.`; weak = true; }
        else { say += `Uz mesto ${m.j} piše ${m.longer}: ${grown ? "" : `toliko slabih se tamo završava sa korakom ${show(m.d)}. Svaki dobija još jedan član, pa sigurno ima bar tri, i `}<b>zbir raste za ${m.longer}</b>. U tabelu ide ${m.longer} + 1${grown ? "" : ", jer je i sam par nov slab podniz"}.`; grown = true; }
        if (old) { say += merged ? ` Brojač je već bio ${old}.` : ` Taj korak je ovde već postojao (${old}), preko ranijeg istog broja, pa se <b>sabira</b>.`; merged = true; }
        f.push({ ...m, total, hl: ["let longer = earlier.get(&step).copied().unwrap_or(0);", ...(m.longer ? ["total += longer;"] : []), "*here.entry(step).or_insert(0) += longer + 1;"], say });
      }
      const last = f.at(-1).tables, sum = last.flat().reduce((s, [, c]) => s + c, 0), pairs = (n * (n - 1)) / 2;
      f.push({ done: true, total, tables: last, answer: total, hl: ["total as i32"], say: `Odgovor je <b>${total}</b>. ${pairs ? `Provera: slabih je u svim tabelama zajedno ${sum}, a parova ${pairs}, i ${sum} − ${pairs} = ${total}.` : "Nijedan par ne postoji."}` });
      return f;
    },
    draw(f, { a }) {
      const w = pitch(a) - 6, size = fit(widestStep(a) + 4, w, 14), out = [];
      if (f.i != null) out.push(...hops(a, [f.j, f.i], 76, f.longer ? "found" : "active"));
      out.push(...nums(a, 76, (i) => (i === f.i ? "active" : i === f.j ? "compare" : f.done ? "seen" : "idle")));
      f.tables.forEach((t, i) => t.forEach(([d, c], r) => {
        const read = i === f.j && d === f.d, wrote = i === f.i && d === f.d;
        out.push(mark.cell(`t${i}_${d}`, X(a, i) + 3, 142 + r * RH, w, RH - 4, `${show(d)}: ${c}`, { size, state: read ? "compare" : wrote ? (f.longer ? "found" : "active") : f.i != null && i < f.i ? "seen" : f.done ? "seen" : "idle" }));
      }));
      return [...out, center("t", 376, `total = ${f.total}`, 20)];
    },
    article: [
      ["Ideja", `
        <p>Za produžavanje podniza su važna samo dva podatka: gde se završava i koliki mu je korak. Svi sa ista dva podatka mogu da se spoje u jedan broj. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} sa stanjem (mesto, korak).</p>
        <p>Koraka može da bude ogromno mnogo, ali se uz jedno mesto pojavi najviše onoliko koliko ima ranijih brojeva. Zato je tabela ${concept("hashmap", "HashMap")}, a ne niz.</p>`],
      ["Zašto se broje slabi", `
        <p>Kad bi tabela pamtila samo prave podnizove, nijedan nikad ne bi nastao: podniz od tri člana produžava par, a par se ne bi nigde zapisao. Kad pamti i parove, pravilo je isto za sve dužine:</p>
        <ul><li>brojač ranijeg mesta ulazi u <b>zbir</b>, jer sa novim brojem svaki ima bar tri člana;</li>
        <li>isti taj broj <b>plus jedan</b> ulazi u tabelu novog mesta, a jedan je sam par.</li></ul>
        <p>Slabi se tako odvajaju sami. U zbir se dodaje ono što je pročitano, a ne ono što je upisano.</p>`],
      ["Zašto se svaki broji jednom", `
        <p>Pravi podniz ima jedno poslednje i jedno pretposlednje mesto. Ulazi u zbir samo kad petlja stigne baš do tog para mesta, i to u brojaču onih koji se završavaju na pretposlednjem.</p>`],
      ["Zamka: upis umesto sabiranja", `
        <p>U ${code("[1, 1, 2, 3]")} se do mesta 2 korakom 1 stiže sa dva različita mesta. Drugi upis mora da se doda na prvi. Ko samo upiše vrednost, izgubi jedan od dva podniza 1, 2, 3.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> očekivano: po jedno čitanje i jedan upis za svaki par mesta. Za 1.000 brojeva je to 499.500 parova. <b>Memorija, O(n²)</b>: do toliko upisa, po 16 bajtova i još bajt oznake, uz prazna mesta koja heš tabela drži.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela novog mesta se pravi posebno, kao ${code("here")}, i tek na kraju dodaje u ${code("ending")}. Tako se ranije tabele slobodno čitaju dok se ova menja.</li>
        <li>${concept("entry", "entry(step).or_insert(0)")} jednom nađe mesto i vrati vezu ka brojaču.</li>
        <li>${concept("zip", "zip")} spaja broj sa njegovom tabelom, i sam stane pre tekućeg mesta, jer ${code("ending")} ima samo ranije.</li></ul>`],
    ],
  };

  // ---------- 3. tabela po vrednostima ----------
  const GY = 176;
  const grid = (u) => { const cw = Math.min(110, Math.floor(424 / u)); return { cw, x0: 132, w: cw * u }; };
  const table = {
    id: "tabela_vrednosti", tab: "3. Tabela po vrednostima", name: "Tabela po vrednostima", file: "value_table", best: true, technique: ["Dynamic programming", "Coordinate compression", "Two pointers"], title: "Koliko podnizova čeka baš ovaj broj", height: 420,
    time: "O(n²)", space: "O(n²)",
    lead: "Umesto koraka se pamti <b>koja vrednost bi nastavila podniz</b>. Red tabele je vrednost koja se čeka, a kolona poslednji član. Kad broj stigne, svi iz njegovog reda dobijaju još jedan član.",
    pro: "Bez heširanja, i pamti samo podnizove koje neka vrednost iz niza može da nastavi", con: "Najviše ideja odjednom: uređene vrednosti, čekanje i dva pokazivača",
    why: [["Zašto je izabrano", "Ista složenost kao tabela koraka, a u merenju za 1.000 brojeva više puta brže."], ["Ključ", "Prethodni i sledeći član su jednako udaljeni od srednjeg, pa im je zbir dvostruki srednji."]],
    frames({ a }) {
      const v = [...new Set(a)].sort((x, y) => x - y), u = v.length, wait = v.map(() => v.map(() => 0)), seen = v.map(() => 0), f = [];
      let total = 0, read = false, met = false, self = false;
      const snap = (o) => f.push({ wait: wait.map((r) => [...r]), seen: [...seen], total, cells: [], ...o });
      const BASE = "let b = values.partition_point(|&v| v < x);", SUM = "total += waiting[b * u..][..u].iter().sum::<u32>();";
      snap({ hl: ["values.dedup();", "let mut waiting = vec![0_u32; u * u];"], say: `Različitih vrednosti je ${u}, i uređene su. Red kaže <b>koji se broj čeka</b>, a kolona koji je poslednji član. Poslednji član i sledeći zajedno određuju korak, pa on ne mora da se piše.` });
      a.forEach((x, i) => {
        const b = v.indexOf(x), sum = wait[b].reduce((s, c) => s + c, 0);
        total += sum;
        snap({ i, b, row: true, gain: sum, hl: [BASE, SUM], say: sum ? `Stiže ${show(x)}. U njegovom redu ${plural(sum, "čeka", "čekaju", "čeka")} ${subs(sum)}. ${read ? `Zbir raste za ${sum}.` : `Svi su slabi, dakle imaju bar dva člana, a sada dobijaju još jedan. Zato <b>ceo red ide u zbir</b>.`}` : i === 0 ? `Stiže ${show(x)}. Niko ga ne čeka, jer pre njega nema ničega.` : `Stiže ${show(x)}. Njegov red je prazan: niko ga ne čeka.` });
        if (sum) read = true;
        let l = 0, r = u - 1;
        while (l < r) {
          const s = v[l] + v[r];
          if (s === 2 * x) {
            const up = wait[b][l] + seen[l], down = wait[b][r] + seen[r];
            if (up || down) {
              const cells = [], parts = [], src = [];
              const add = (from, to, c) => { if (!c) return; const w = wait[b][from], s2 = seen[from]; wait[to][b] += c; cells.push([to, b]); if (w) src.push([b, from]); parts.push(`${show(v[from])} pa ${show(x)} čeka ${show(v[to])}: ${met ? `${w} + ${s2}` : `${w} ${plural(w, "produžen", "produžena", "produženih")} i ${s2} ${plural(s2, "nov par", "nova para", "novih parova")}`}`); };
              add(l, r, up); add(r, l, down);
              snap({ i, b, cells, src, ends: [l, r], hl: ["let sum = i64::from(values[l]) + i64::from(values[r]);", ...(up ? ["waiting[r * u + b] += waiting[b * u + l] + seen[l];"] : []), ...(down ? ["waiting[l * u + b] += waiting[b * u + r] + seen[r];"] : [])], say: `${met ? "" : `Ko ide pre ${show(x)}, a ko posle? Moraju da budu jednako udaljeni, dakle da zajedno daju ${show(2 * x)}. Dva pokazivača nađu `}${show(v[l])} + ${show(v[r])} = ${show(2 * x)}. ${parts.join("; ")}. Upisuje se u kolonu ${show(x)}.` });
              met = true;
            }
          }
          if (s <= 2 * x) l++;
          if (s >= 2 * x) r--;
        }
        if (seen[b]) {
          const w = wait[b][b];
          wait[b][b] = 2 * w + seen[b];
          snap({ i, b, cells: [[b, b]], ends: [b], hl: ["waiting[b * u + b] = 2 * waiting[b * u + b] + seen[b];"], say: `${show(x)} se već ${seen[b] === 1 ? "pojavio" : `pojavio ${seen[b]} ${plural(seen[b], "put", "puta", "puta")}`}, pa postoji i korak nula. ${self ? `${w} starih, ${w} produženih i ${seen[b]} ${plural(seen[b], "nov par", "nova para", "novih parova")}` : `Stari podnizovi (${w}) i dalje čekaju, isto toliko ih je produženo, i ${plural(seen[b], "nastaje", "nastaju", "nastaje")} ${seen[b]} ${plural(seen[b], "nov par", "nova para", "novih parova")}`}: ukupno ${wait[b][b]}.` });
          self = true;
        }
        seen[b]++;
      });
      const left = wait.flat().reduce((s, c) => s + c, 0);
      snap({ done: true, answer: total, hl: ["total as i32"], say: `Odgovor je <b>${total}</b>. ${left ? "Ono što je ostalo u tabeli čeka broj koji više nije stigao, ili je već jednom uračunato pri dolasku." : "Tabela je ostala prazna, jer nijedan par nema nastavak među vrednostima iz niza."}` });
      return f;
    },
    draw(f, { a }) {
      const v = [...new Set(a)].sort((x, y) => x - y), u = v.length, { cw, x0 } = grid(u), size = Math.max(...v.map((x) => show(x).length)), out = [];
      const has = (xs, r, c) => (xs ?? []).some(([p, q]) => p === r && q === c);
      out.push(...a.map((x, i) => mark.cell("a" + i, X(a, i) + 3, 30, pitch(a) - 6, 36, show(x), { size: fit(show(x).length, pitch(a) - 6, 18), state: i === f.i ? "active" : f.done || i < f.i ? "seen" : "idle" })));
      out.push(label("lc", x0, 98, "poslednji član"), label("ls", 20, GY - 13, "viđeno puta"), label("lr", 20, GY - 47, "čeka se"));
      v.forEach((x, c) => {
        const end = f.ends?.includes(c);
        out.push(mark.cell("c" + c, x0 + c * cw + 2, 106, cw - 4, 28, show(x), { size: fit(size, cw - 4, 15), state: c === f.b ? "active" : end ? "compare" : "idle" }));
        out.push(mark.text("s" + c, x0 + c * cw + cw / 2, GY - 13, f.seen[c], { anchor: "middle", size: 14, cls: "label" }));
        out.push(mark.cell("r" + c, 20, GY + c * 27, 96, 24, show(x), { size: fit(size, 96, 15), state: f.row && c === f.b ? "active" : end ? "compare" : "idle" }));
      });
      f.wait.forEach((row, r) => row.forEach((n, c) => out.push(mark.cell(`w${r}_${c}`, x0 + c * cw + 2, GY + r * 27, cw - 4, 24, n || "", { size: 14, state: has(f.cells, r, c) ? "active" : f.row && r === f.b ? (n ? "found" : "compare") : has(f.src, r, c) ? "compare" : n ? "seen" : "ghost" }))));
      out.push(label("tl", 660, 200, "total", { anchor: "middle" }), mark.cell("t", 600, 210, 120, 44, f.total, { size: 21, state: f.done || f.gain ? "found" : "idle" }));
      if (f.row) out.push(label("g", 660, 280, f.gain ? `ceo red: + ${f.gain}` : "red je prazan", { anchor: "middle" }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Tabela koraka uz svaki par mesta zapiše brojač, i kad ga posle niko neće pročitati. Na slučajnim brojevima je to skoro uvek. Pitanje se zato okrene: umesto „koliki je korak“ pita se <b>„koji broj bi ovo nastavio“</b>. Ako takvog broja u nizu nema, ne upisuje se ništa.</p>
        <p>Pošto se čeka uvek neka vrednost iz niza, vrednosti se unapred urede i zamene rednim brojevima (${concept("sazimanje-koordinata", "sažimanje koordinata")}). Tabela je tada običan niz od u · u brojeva, gde je u broj različitih vrednosti.</p>`],
      ["Šta tačno piše u tabeli", `
        <p>U redu b i koloni a stoji koliko ima podnizova od bar dva člana, među dosad pročitanim brojevima, kojima je poslednji član a, a sledeći bi morao da bude b. Korak je b − a, pa je potpuno određen.</p>
        <p>Isti poslednji član može da stoji na više mesta. Ovde su svi zajedno, jer se produžavaju isto. Zato ponovljeni brojevi ovom rešenju ne prave dodatni posao.</p>`],
      ["Zašto je tačno", `
        <p>Kad stigne x, svaki podniz iz njegovog reda dobije x na kraj i postane pravi. Drugih pravih koji se završavaju baš ovde nema: takvom, kad mu se skine x, ostaje slab podniz koji je čekao x.</p>
        <p>Novi slabi koji se završavaju na x imaju pretposlednji član y. To su oni koji su sa y na kraju čekali x, i još po jedan par za svako dosadašnje pojavljivanje broja y. Oni sada čekaju 2x − y.</p>`],
      ["Dva pokazivača umesto traženja", `
        <p>Za svaku vrednost y treba naći 2x − y. To su dve vrednosti čiji je zbir 2x, a vrednosti su uređene, pa ih ${concept("dva-pokazivaca", "dva pokazivača")} nađu sve u jednom prolazu. Svaki nađen par radi u oba smera: manji pa x čeka veći, a veći pa x čeka manji.</p>
        <p>Pokazivači se uvek sretnu na samom x. Dok je levi na x a desni nije, zbir je veći od 2x i pomera se desni; obrnuto važi isto. Zato ${code("r")} nikad ne ode ispod nule, a korak nula se obradi posle petlje.</p>`],
      ["Korak nula", `
        <p>Tu su prethodni, tekući i sledeći ista vrednost. Podnizovi koji su čekali x i dalje čekaju x, jer sme da se uzme i neki kasniji. Uz njih su isti ti, produženi, i novi parovi. Zato se broj udvostruči i još se doda ${code("seen[b]")}. Odatle eksponencijalan rast kod jednakih brojeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · u)</b>, a u je najviše n, dakle <b>O(n²)</b>. Za svaki broj se sabere jedan red i jednom pređu vrednosti. <b>Memorija, O(u²)</b>, najviše O(n²): za 1.000 različitih brojeva 4 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![0_u32; u * u]")} je jedan komad memorije. Red b je isečak od ${code("b * u")}, pa se sabira redom, bez skakanja.</li>
        <li>${code("l += usize::from(sum <= twice)")} pomera pokazivač bez grananja. Kad je zbir tačan, pomere se oba.</li>
        <li>${concept("partition-point", "partition_point")} nađe redni broj vrednosti. Ona sigurno postoji, pa pogrešan slučaj ne mora da se obrađuje.</li></ul>`],
    ],
  };

  const parseNumber = (t) => { const s = t.replace(/−/g, "-"); if (!/^-?\d+$/.test(s) || +s < -2147483648 || +s > 2147483647) throw new Error(`niz: „${t}“ nije ceo broj od 32 bita.`); return +s || 0; };

  LC.start({
    strict: true,
    number: 446, title: "Arithmetic Slices II - Subsequence", difficulty: "Teško", url: "https://leetcode.com/problems/arithmetic-slices-ii-subsequence/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: broj svih podnizova sa stalnim korakom se u programima ne traži; za merenja u jednakom razmaku je dovoljan neprekidan deo (kartica najduzi-deo)",
      summary: "Broj podnizova od bar tri člana sa istim korakom, kad članovi smeju da se preskaču.",
      topics: ["Array", "Dynamic programming", "Subsequence and subarray"],
      techniques: ["Backtracking", "Brute force", "Coordinate compression", "Dynamic programming", "Hash table", "Sorting", "Two pointers"],
      structures: ["HashMap", "Matrix", "Vec"],
      rust: ["dedup", "entry", "i64::from", "partition_point", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Preskakanje i ponovljen broj", values: { a: "1, 2, 3, 3, 5, 7" } },
        { label: "LeetCode 1", values: { a: "2, 4, 6, 8, 10" } },
        { label: "LeetCode 2: svi jednaki", values: { a: "7, 7, 7, 7, 7" } },
        { label: "Naniže, sa smetnjama", values: { a: "9, 4, 6, 0, 3, -4, 0" } },
        { label: "Nijedan", values: { a: "1, 2, 4, 8, 16" } },
        { label: "Zamka: razlika ne staje u 32 bita", values: { a: "2147483646, 2147483647, -2147483648" } },
        { label: "Dva broja", values: { a: "3, 5" } },
      ],
      parse(q) {
        const a = q.a.split(",").map((s) => s.trim()).filter(Boolean).map(parseNumber);
        if (!a.length || a.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        const u = new Set(a).size;
        if (fit(widestStep(a) + 4, pitch(a) - 6, 14) < 8 || fit(widest(a), grid(u).cw - 4, 15) < 8) throw new Error("niz: sa ovako dugačkim brojevima za prikaz ih treba manje.");
        if (chains(a).length > MAX_TRIES) throw new Error("niz: podnizova sa istim korakom je previše za prikaz. Smanji broj ponovljenih.");
        return { a };
      },
      random(rnd) {
        for (;;) {
          const n = 1 + Math.floor(rnd() * MAX_N), top = 2 + Math.floor(rnd() * 11), low = Math.floor(rnd() * 8);
          const a = Array.from({ length: n }, () => Math.floor(rnd() * top) - low || 0);
          if (chains(a).length <= MAX_TRIES) return { a };
        }
      },
      /** Nezavisno od scena: svaki izbor mesta se proveri ceo. */
      valid({ a }, ans) {
        let count = 0;
        for (let set = 0; set < 1 << a.length; set++) {
          const c = a.filter((_, i) => (set >> i) & 1);
          if (c.length > 2 && c.every((x, k) => k < 2 || x - c[k - 1] === c[1] - c[0])) count++;
        }
        return ans === count;
      },
    },
    scenes: [task, brute, maps, table],
    compare: {
      nLabel: "dužina niza",
      race: [10, 30, 100, 300],
      layouts: [["random", "slučajni brojevi"], ["steps", "isti korak svuda"], ["repeats", "svaki oko četiri puta"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Slučajni brojevi su iz celog raspona <code>i32</code>, pa ispravnih podnizova skoro nema. U trećem obliku su brojevi od 0 do n / 4. Nabrajanje za 1.000 brojeva nije mereno.",
      verdictTitle: "Izabrano: tabela po vrednostima",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1000, r = at("random", N), s = at("steps", N), p = at("repeats", N), m = at("steps", 300), z = at("random", 300);
        const kinds = { random: "slučajni brojevi", steps: "isti korak", repeats: "ponovljeni" }, names = { enumerate_all: "nabrajanje", step_maps: "tabela koraka" };
        const loses = Object.keys(names).flatMap((k) => Object.keys(kinds).flatMap((l) => bench[l].filter((q) => q[k] != null && q[k] < q.value_table * 0.97).map((q) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.value_table)}`)));
        return `<p>O(n²) vremena i memorije. Za ${num(N)} brojeva mu treba ${t(r.value_table)} kad su slučajni, ${t(s.value_table)} kad je korak svuda isti i ${t(p.value_table)} kad se svaki ponavlja oko četiri puta.</p>
        <ul><li><b>Zašto ne tabela koraka:</b> ista složenost, a za ${num(N)} brojeva traje ${t(r.step_maps)}, ${t(s.step_maps)} i ${t(p.step_maps)}, dakle ${x(r.step_maps, r.value_table)}, ${x(s.step_maps, s.value_table)} i ${x(p.step_maps, p.value_table)} puta duže. Za svaki par mesta računa dva heša, a brojači su mu razbacani po hiljadu tabela.</li>
        <li><b>Zašto ne nabrajanje:</b> za 300 brojeva sa istim korakom traje ${t(m.enumerate_all)} prema ${t(m.value_table)}. I kad ničega nema, na 300 slučajnih brojeva, traje ${t(z.enumerate_all)} prema ${t(z.value_table)}.</li>
        <li><b>Bez heširanja razlika, ali po parovima mesta</b> (oblik opisan ispod): za ${num(N)} slučajnih brojeva ${t(r.place_pairs)}, sa istim korakom ${t(s.place_pairs)}, a sa ponovljenim ${t(p.place_pairs)}.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}. Za tako mali niz uređivanje i tabela koštaju više od samog traženja.` : "ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Šta je stanje", `
          <p>Sva rešenja produžavaju podnizove na isti način. Razlikuju se po tome koje podnizove smatraju istim.</p>
          <table><thead><tr><th>rešenje</th><th>zajedno su svi sa istim…</th><th>brojača najviše</th></tr></thead><tbody>
          <tr><td>nabrajanje</td><td>ničim, svaki je za sebe</td><td>nijedan, ali do 2ⁿ poseta</td></tr>
          <tr><td>tabela koraka</td><td>poslednjim mestom i korakom</td><td>n(n − 1)/2</td></tr>
          <tr><td>parovi mesta</td><td>poslednja dva mesta</td><td>n²</td></tr>
          <tr><td>tabela po vrednostima</td><td>poslednjom i sledećom vrednošću</td><td>u², za u različitih vrednosti</td></tr></tbody></table>`],
        ["Tabela po parovima mesta", `
          <p>Česta varijanta pamti ${code("ways[j][i]")}: koliko pravih podnizova ima poslednja dva mesta j i i. Vrednost pre njih mora da bude ${code("2 * nums[j] - nums[i]")}, a njena mesta daje heš tabela „vrednost → mesta“, napravljena jednom na početku. Razlike se ne heširaju, a brojači su u običnom nizu.</p>
          <p>Slabi podnizovi se tu vide drugačije: za svako mesto k prethodnika dodaje se ${code("ways[k][j] + 1")}, gde je jedan baš trojka k, j, i.</p>
          <p>Mana su ponovljeni brojevi. Za svaki par se prolaze sva mesta prethodnika, pa je vreme O(n² · k), gde je k najveći broj ponavljanja. Zbog granice na odgovor k ne prelazi 31. Tabela po vrednostima je isti račun, u kom su jednaki brojevi unapred spojeni.</p>`],
        ["Čekanje umesto traženja", `
          <p>Obrt „ko mene čeka“ umesto „koga ja nastavljam“ vredi i van ovog zadatka. U zadatku ${problem("0001", "two_sum", "Two Sum")} može da se zapiše koji broj bi dopunio zbir, pa svaki novi samo pogleda da li ga neko čeka. Isto rade i programi koji uparuju zahteve i odgovore: zahtev ostavi zapis šta čeka.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svih 2ⁿ izbora.</b> Tako rade testovi, za najviše deset brojeva. Nabrajanje sa stranice je isto to bez izbora koji su već pogrešni.</li>
          <li><b>Tabela po parovima mesta</b>, opisana iznad. Merena je, a scenu nema jer je izabrano rešenje ista ideja sa manje stanja.</li>
          <li><b>Druga heš funkcija.</b> Ubrzala bi tabelu koraka, ali bi i dalje svaki par zauzimao svoje mesto. Nije merena.</li>
          <li><b>Preskakanje prevelikih razlika</b>, da bi ključ bio ${code("i32")}. Ispravno je, a dobitak je samo manji ključ.</li></ul>`],
      ],
    },
  });
})();
