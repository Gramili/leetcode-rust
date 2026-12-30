// Arithmetic Slices: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const slicesText = (n) => `${n} ${plural(n, "deo", "dela", "delova")}`;
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX_N = 10;

  // ---------- račun ----------
  const stepsOf = (a) => a.slice(1).map((v, i) => v - a[i]);
  /** Za svako mesto: koliko se ispravnih delova na njemu završava. */
  const endings = (a) => { const s = stepsOf(a); let here = 0; return a.map((_, i) => (here = i >= 2 && s[i - 1] === s[i - 2] ? here + 1 : 0)); };
  const total = (a) => endings(a).reduce((x, y) => x + y, 0);
  /** Deonice: { from, k } — prva razlika i koliko ih je jednakih zaredom. */
  const runsOf = (a) => stepsOf(a).reduce((out, v, i, s) => { if (i && s[i - 1] === v) out.at(-1).k++; else out.push({ from: i, k: 1, step: v }); return out; }, []);

  // ---------- crtanje ----------
  const longest = (a) => Math.max(...a.map((v) => show(v).length), ...stepsOf(a).map((v) => show(v).length));
  const pitch = (a) => Math.min(longest(a) > 5 ? 170 : 70, Math.floor(700 / Math.max(a.length, 1)));
  const X = (a, i) => (W - a.length * pitch(a)) / 2 + i * pitch(a), mid = (a, i) => X(a, i) + pitch(a) / 2;
  const fit = (t, w, top) => Math.min(top, Math.floor(((w - 6) / (String(t).length * 0.6)) * 2) / 2);
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Niz, sa indeksima iznad. */
  const nums = (a, look, y = 46) => a.flatMap((v, i) => [label("ix" + i, mid(a, i), y - 8, i, { anchor: "middle", size: 11 }), mark.cell("a" + i, X(a, i) + 2, y, pitch(a) - 4, 38, show(v), { size: fit(show(v), pitch(a) - 4, 18), state: look(i) })]);
  /** Razlike, svaka između svoja dva broja. */
  const steps = (a, look, y = 100) => stepsOf(a).map((v, i) => mark.cell("s" + i, X(a, i) + pitch(a) / 2 + 6, y, pitch(a) - 12, 28, look(i) === "ghost" ? "" : show(v), { size: fit(show(v), pitch(a) - 12, 15), state: look(i) }));
  const within = (from, to) => (i) => i >= from && i <= to;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Isti korak, bar tri broja", height: 250,
    lead: "Deo niza se broji ako ima bar tri uzastopna člana i ako se od svakog do sledećeg menja za isti iznos. Koliko takvih delova ima?",
    frames({ a }) {
      const n = a.length, s = stepsOf(a), ans = total(a), runs = runsOf(a).filter((r) => r.k > 1), f = [];
      f.push({ say: `Niz ima ${n} ${plural(n, "broj", "broja", "brojeva")}. Traže se samo neprekidni delovi: preskakanje nije dozvoljeno.` });
      if (n < 3) {
        f.push({ s: true, say: n === 2 ? `Postoji samo jedna razlika, ${show(s[0])}, i nema sa čim da se uporedi.` : "Nema nijedne razlike." });
      } else {
        f.push({ s: true, say: "Sve što je važno su razlike susednih brojeva. Deo je ispravan ako su sve razlike u njemu jednake, a mora da ih ima bar dve." });
        runs.slice(0, 3).forEach((r, k) => {
          f.push({ s: true, from: r.from, to: r.from + r.k, say: `Od mesta ${r.from} do ${r.from + r.k} razlika je svuda ${show(r.step)}. ${r.k === 2 ? "To su tačno tri broja, pa je tu jedan deo." : `Tu nije samo jedan deo: ispravan je i svaki kraći komad od bar tri broja, ukupno ${slicesText((r.k * (r.k - 1)) / 2)}.`}${k && runs[k - 1].from + runs[k - 1].k === r.from ? ` Broj na mestu ${r.from} pripada i prethodnoj deonici i ovoj.` : ""}` });
        });
        if (!runs.length) f.push({ s: true, look: true, say: "Nijedne dve susedne razlike nisu jednake." });
      }
      f.push({ s: n > 1, done: true, answer: ans, say: `Odgovor je <b>${ans}</b>.${n < 3 ? " Deo od manje od tri broja se ne računa, ma kakav bio." : ""}` });
      return f;
    },
    draw(f, { a }) {
      const on = f.from == null ? () => false : within(f.from, f.to);
      const m = nums(a, (i) => (f.done ? "seen" : on(i) ? "active" : "idle"));
      if (f.s) m.push(...steps(a, (i) => (f.from != null && i >= f.from && i < f.to ? "found" : f.look ? "compare" : "idle")));
      if (f.s && a.length > 1) m.push(label("l", W / 2, 154, "razlike susednih", { anchor: "middle" }));
      if (f.done) m.push(center("c", 210, `odgovor: ${f.answer}`, 20));
      else if (f.s && a.length < 3) m.push(center("c", 210, "nema dve razlike"));
      else if (f.from != null) m.push(center("c", 210, `${f.to - f.from + 1} ${plural(f.to - f.from + 1, "broj", "broja", "brojeva")}, isti korak`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U nizu ${code("[1, 2, 3, 4]")} su ispravna tri dela: ${code("[1, 2, 3]")}, ${code("[2, 3, 4]")} i ceo niz. Odgovor je 3. Za jedan jedini broj je 0.</p>
        <p>Korak sme da bude i negativan i nula: ${code("[7, 7, 7]")} je ispravan deo.</p>`],
      ["Ključno zapažanje", `
        <p>Sami brojevi nisu važni, nego razlike između njih. Zato se niz od n brojeva u mislima zameni nizom od n − 1 razlika, a pitanje postaje: koliko ima neprekidnih komada od bar dve jednake razlike? Vidi ${concept("podniz", "Subsequence and subarray")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Niz ima od 1 do 5.000 brojeva. Manje od tri broja je dozvoljen ulaz, i odgovor je tada 0.</li>
        <li>Brojevi su od −1.000 do 1.000, pa razlike staju u svaki tip.</li>
        <li>Odgovor je najviše 4.999 · 4.998 / 2 = 12.492.501, i staje u ${code("i32")}.</li></ul>`],
      ["Zamka: razlika koja ne staje", `
        <p>Rešenja na stranici rade i za ceo raspon tipa ${code("i32")}, a tada razlika ume da izađe iz njega. Za ${code("[2147483646, 2147483647, -2147483648]")} prva razlika je 1, a druga −4.294.967.295. U 32 bita se ta druga prelije i postane baš 1. Obično oduzimanje bi u razvojnom izdanju prekinulo program, a u konačnom bi tiho izbrojalo deo koji ne postoji.</p>
        <p>Zato se brojevi pre oduzimanja prevedu u ${code("i64")}. Primer je u spisku iznad scene.</p>
        <p>Uzgred, u <b>ispravnom</b> delu tako velika razlika ne može da se javi. Dva ista koraka zaredom moraju da stanu između najmanjeg i najvećeg broja, pa svaki može da bude najviše polovina tog raspona.</p>`],
    ],
  };

  // ---------- 1. provera svakog dela ----------
  const brute = {
    id: "gruba_sila", tab: "1. Provera svakog dela", name: "Provera svakog dela", file: "brute_force", technique: ["Brute force"], title: "Iz svakog početka, dok korak važi", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki početak se kraj pomera udesno. Dok je nova razlika jednaka prvoj, svaki novi kraj je još jedan ispravan deo. Prva drugačija razlika završava posao za taj početak.",
    pro: "Piše tačno ono što zadatak traži", con: "Dugačku deonicu prelazi iznova iz svakog njenog početka",
    why: [["Prednost", "Kad jednakih razlika skoro nema, staje posle jednog koraka i nije spora."], ["Mana", "Niz sa istim korakom od početka do kraja je najgori slučaj."]],
    frames({ a }) {
      const n = a.length, s = stepsOf(a), f = [];
      let sum = 0, checks = 0;
      f.push({ sum, checks, hl: ["let mut total = 0;"], say: n < 3 ? `Početak mora da ima još bar dva broja desno od sebe. U nizu od ${n} ${plural(n, "broja", "broja", "brojeva")} takvog nema, pa se petlja ne izvrši.` : `Početak može da bude svako mesto od 0 do ${n - 3}: desno od njega moraju da budu još bar dva broja.` });
      for (let i = 0; i + 2 < n; i++) {
        let e = i + 2, hits = 0;
        while (e < n && s[e - 1] === s[i]) { e++; hits++; }
        checks += hits + (e < n ? 1 : 0);
        sum += hits;
        const stop = e < n;
        f.push({ start: i, good: hits ? e - 1 : null, bad: stop ? e : null, sum, checks, hl: [...(hits ? ["total += 1;"] : []), ...(stop ? ["if step(end - 1) != wanted {"] : [])],
          say: i === 0 ? `Početak 0: prva razlika je ${show(s[0])}, i ona se traži dalje. ${hits ? `Kraj sme da bude ${hits === 1 ? `mesto 2` : `svako mesto od 2 do ${e - 1}`}, a to ${plural(hits, "je", "su", "je")} ${slicesText(hits)}.` : ""}${stop ? ` Na mestu ${e} razlika je ${show(s[e - 1])}, pa se staje: ni duži deo više ne može da valja.` : " Niz je pređen do kraja."}`
            : hits ? `Početak ${i}, korak ${show(s[i])}: ${hits === 1 ? "jedan ispravan kraj" : `ispravnih krajeva ima ${hits}`}.${stop ? ` Mesto ${e} kvari korak.` : " Staje se na kraju niza."}` : `Početak ${i}: već treći broj kvari korak, ${show(s[i])} pa ${show(s[i + 1])}. Nijedan deo.` });
      }
      f.push({ sum, checks, done: true, answer: sum, hl: ["pub fn number_of_arithmetic_slices"], say: `Ukupno <b>${sum}</b>, posle ${checks} ${plural(checks, "poređenja", "poređenja", "poređenja")} razlika.${n > 3 ? ` Različitih parova susednih razlika ima samo ${n - 2}, pa je ${checks > n - 2 ? "deo njih upoređivan više puta" : "svaki pogledan jednom"}.` : ""}` });
      return f;
    },
    draw(f, { a }) {
      const has = f.start != null, end = f.good ?? -1;
      return [...nums(a, (i) => (f.done ? "seen" : !has ? "idle" : i === f.bad ? "compare" : i === f.start ? "active" : i > f.start && i <= end ? "found" : i < f.start ? "dim" : "idle")),
        ...steps(a, (i) => (!has ? "idle" : f.bad != null && i === f.bad - 1 ? "compare" : i === f.start ? "active" : i > f.start && i < end ? "found" : i < f.start ? "dim" : "idle")),
        center("t", 190, `total = ${f.sum}`, 20), label("c", W / 2, 230, `poređenja do sada: ${f.checks}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Deo je određen početkom i krajem. Za svaki par bi trebalo proveriti sve razlike između, a to je O(n³). Ovde je to već skraćeno: kad se kraj pomeri za jedan, dovoljno je proveriti samo novu razliku.</p>`],
      ["Zašto sme da se stane", `
        <p>Ako se na nekom mestu razlika promeni, svaki duži deo sa istim početkom sadrži i to mesto. Nijedan od njih zato nije ispravan.</p>`],
      ["Kada je ovo sporo", `
        <p>Vreme zavisi od dužine deonica. Za 5.000 slučajnih brojeva skoro svaki početak odustane odmah, i posla je oko n. Za 5.000 brojeva sa istim korakom poređenja ima 12,5 miliona.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju, a <b>O(n + odgovor)</b> uvek: svako poređenje ili nađe novi deo ili završi početak. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("nums.len().saturating_sub(2)")} za kratak niz daje 0. Obično oduzimanje bi za niz od jednog broja prekinulo program u razvojnom izdanju, jer ${code("usize")} nema negativne brojeve.</li>
        <li>${concept("i64-from", "i64::from")} proširi oba broja <b>pre</b> oduzimanja. Obrnut redosled, ${code("i64::from(a - b)")}, bi proširio već pogrešan rezultat.</li></ul>`],
    ],
  };

  // ---------- 2. formula ----------
  const formula = {
    id: "deonice", tab: "2. Formula po deonici", name: "Formula po deonici", file: "run_lengths", technique: ["Grouping consecutive runs", "Arithmetic series"], title: "k jednakih razlika daje k(k − 1)/2 delova", height: 290,
    time: "O(n)", space: "O(1)",
    lead: "Razlike se čitaju redom i broji se koliko ih je jednakih zaredom. Kad se niz jednakih prekine, broj delova u njemu se dobije formulom, bez nabrajanja.",
    pro: "Jedan prolaz; usput se vide i same deonice", con: "Posebna obrada na prekidu i još jednom na kraju, a vreme zavisi od oblika ulaza",
    why: [["Prednost", "Daje i dužinu svake deonice, ako zatreba za nešto drugo."], ["Zamka", "Poslednju deonicu ne prekida ništa, pa se lako zaboravi."]],
    frames({ a }) {
      const s = stepsOf(a), f = [], ADD = "total += slices(steps);";
      let k = 0, sum = 0, from = 0, told = false, named = false;
      f.push({ k, sum, hl: ["let mut previous = None;"], say: s.length ? "Pre prvog para nema razlike sa kojom bi se poredilo. To se piše kao <code>None</code>, a ne kao nula: nula je sasvim običan korak." : "Niz nema nijedan par susednih brojeva, pa nema ni razlika." });
      s.forEach((v, i) => {
        if (i && v === s[i - 1]) { k++; const long = named; named = true; f.push({ at: i, from, k, sum, hl: ["steps += 1;"], say: `Razlika ${show(v)} je ista kao prethodna. Zaredom ih je sada ${k}${long ? "." : `, dakle ${k + 1} ${plural(k + 1, "broj", "broja", "brojeva")} sa istim korakom.`}` }); return; }
        const was = k, gain = (k * (k - 1)) / 2;
        sum += gain; k = 1; from = i;
        f.push({ at: i, from, k, sum, was: i ? was : null, hl: i ? [ADD, "steps = 1;"] : ["previous = Some(step);", "steps = 1;"],
          say: i === 0 ? `Prva razlika je ${show(v)}. Deonica je počela i ima jednu razliku.` : `Razlika je sada ${show(v)}, pa je prethodna deonica gotova. Imala je ${was} ${plural(was, "razliku", "razlike", "razlika")}: ${was} · ${was - 1} / 2 = ${gain}. ${gain ? `Toliko delova se dodaje.` : "Jedna razlika nije dovoljna ni za jedan deo."}${told ? "" : " Nova deonica počinje baš ovom razlikom, a ne sledećom."}` });
        if (i) told = true;
      });
      const gain = (k * (k - 1)) / 2;
      sum += gain;
      f.push({ last: true, from, k, sum, was: k, hl: ["total + slices(steps)"], say: s.length ? `Niz je gotov, a poslednja deonica još nije uračunata. ${k} · ${k - 1} / 2 = ${gain}. Bez ovog reda bi niz sa istim korakom od početka do kraja dao nulu.` : "Formula za nula razlika daje nulu." });
      f.push({ done: true, sum, k, answer: sum, hl: ["pub fn number_of_arithmetic_slices"], say: `Odgovor je <b>${sum}</b>. Svaka razlika je pročitana jednom.` });
      return f;
    },
    draw(f, { a }) {
      const cur = (i) => f.from != null && i >= f.from && (f.last || i <= f.at);
      const m = [...nums(a, (i) => (f.done ? "seen" : f.from != null && s0(f, i) ? "active" : "idle")), ...steps(a, (i) => (f.done ? "seen" : cur(i) ? (f.last ? "found" : i === f.at ? "compare" : "active") : f.from != null && i < f.from ? "dim" : "idle"))];
      m.push(label("kl", 190, 176, "jednakih zaredom", { anchor: "middle" }), mark.cell("k", 140, 186, 100, 44, f.done ? "" : f.k, { size: 22, state: f.done ? "ghost" : "active" }));
      m.push(label("tl", 570, 176, "total", { anchor: "middle" }), mark.cell("t", 520, 186, 100, 44, f.sum, { size: 22, state: f.done ? "found" : "idle" }));
      if (f.was != null) m.push(mark.text("fo", 380, 214, `${f.was} · ${f.was - 1} / 2 = ${(f.was * (f.was - 1)) / 2}`, { anchor: "middle", cls: "strong", size: 18 }));
      if (f.last) m.push(center("e", 268, "kraj niza zatvara poslednju deonicu", 15));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Dve deonice sa različitim korakom ne mogu da dele nijedan ispravan deo: on bi sadržao obe razlike. Zato se svaka deonica broji za sebe, a rezultati se saberu. To je ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")} po razlici.</p>`],
      ["Otkud formula", `
        <p>Deonica ima k jednakih razlika. Deo je određen prvom i poslednjom razlikom, i mora da ih ima bar dve, pa su to dve različite razlike. Parova od k stvari ima k(k − 1)/2.</p>
        <p>Isti broj se dobija i po dužini. Komada od dve razlike ima k − 1, od tri k − 2, i tako do jednog, pa je zbir 1 + 2 + … + (k − 1). To je ${concept("gausov-zbir", "Gausov zbir")}.</p>`],
      ["Zajednički broj dve deonice", `
        <p>U ${code("[1, 3, 5, 6, 7]")} broj 5 je kraj prve deonice i početak druge. Ko deli niz po <b>brojevima</b>, lako ga izgubi na jednoj strani. Podela po <b>razlikama</b> nema taj problem, jer svaka razlika pripada tačno jednoj deonici.</p>`],
      ["Zamka: kraj niza", `
        <p>Dodavanje se radi kad se korak promeni. Poslednja deonica nema šta da je prekine, pa mora da se doda posle petlje. Najgore prolazi najprostiji ulaz: niz sa istim korakom bi vratio 0.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, <b>memorija, O(1)</b>. Kad su deonice kratke, grana u petlji ide čas ovamo čas onamo, i procesor je teško predvidi. Kad deonica skoro i nema, formula se računa za skoro svaki član. U oba slučaja je na dugačkom nizu u merenju oko dvaput sporije od sledećeg rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("previous == Some(step)")} je za prvi par netačno, jer ${code("None")} nije jednako nijednoj vrednosti. Poseban slučaj zato ne postoji.</li>
        <li>${concept("windows", "windows(2)")} za prazan niz i za niz od jednog broja ne daje ništa, pa ni kratki ulazi nisu poseban slučaj.</li></ul>`],
    ],
  };
  /** Broj i pripada tekućoj deonici ako je kraj ili početak neke njene razlike. */
  function s0(f, i) { return i >= f.from && (f.last || i <= f.at + 1); }

  // ---------- 3. završava se ovde ----------
  const BAR = 13;
  const ending = {
    id: "zavrsava_se_ovde", tab: "3. Koliko se završava ovde", name: "Koliko se završava ovde", file: "ending_here", best: true, technique: ["Dynamic programming"], title: "Svi od malopre se produže, i još jedan nov", height: 340,
    time: "O(n)", space: "O(1)",
    lead: "Za svako mesto se pita samo koliko se ispravnih delova završava baš na njemu. Taj broj sledi iz prethodnog mesta: ako je korak ostao isti, za jedan je veći, a inače je nula.",
    pro: "Dva broja, jedna odluka po članu i ništa posebno na kraju", con: "Zašto je „plus jedan“ tačno, ne vidi se iz samog koda",
    why: [["Zašto je izabrano", "Najbolja složenost, a u merenju je najbrže ili među najbržima za svaki oblik ulaza."], ["Ključ", "Svaki deo ima tačno jedan kraj, pa se zbirom po krajevima broji tačno jednom."]],
    frames({ a }) {
      const s = stepsOf(a), E = endings(a), f = [];
      let sum = 0, grew = false, told = 0;
      f.push({ at: null, made: 0, sum, hl: ["let mut ending_here = 0;", "let mut total = 0;"], say: a.length < 3 ? `Manje od tri broja: ${code("windows(3)")} ne daje nijednu trojku, petlja se ne izvrši i ostaje nula.` : "Na prva dva mesta se ne završava ništa, jer deo mora da ima bar tri broja. Kreće se od mesta 2." });
      for (let i = 2; i < a.length; i++) {
        sum += E[i];
        const same = E[i] > 0;
        f.push({ at: i, made: i, sum, hl: same ? ["ending_here + 1", "total += ending_here;"] : ["if c - b == b - a {"],
          say: !same ? `Mesto ${i}: ${show(s[i - 2])} pa ${show(s[i - 1])}. Korak se promenio, pa se ovde ne završava nijedan deo. ${E[i - 1] ? "Brojač pada na nulu, a ono što je već sabrano ostaje." : "Brojač ostaje nula."}`
            : E[i] === 1 ? `Mesto ${i}: korak je dvaput ${show(s[i - 1])}. ${told++ ? "Nova trojka" : `Ovde se završava jedan deo, trojka ${list(a.slice(i - 2, i + 1))}`}. Zbir je ${sum}.`
            : `Mesto ${i}: korak je ostao ${show(s[i - 1])}. ${grew ? "" : `Svaki deo koji se završavao na mestu ${i - 1} produži se za ovaj broj, i i dalje je ispravan. Uz njih dolazi nova trojka, koja pre nije mogla da postoji. `}${E[i - 1]} + 1 = ${E[i]}, zbir ${sum}.` });
        if (E[i] > 1) grew = true;
      }
      f.push({ at: null, made: a.length, sum, done: true, answer: sum, hl: ["pub fn number_of_arithmetic_slices"], say: `Odgovor je zbir donjeg reda: <b>${sum}</b>. Taj red u programu ne postoji; pamti se samo njegov poslednji član i zbir.` });
      return f;
    },
    draw(f, { a }) {
      const E = endings(a), here = f.at == null ? 0 : E[f.at], m = nums(a, (i) => (f.done ? "seen" : f.at == null ? "idle" : i === f.at ? "compare" : here && i >= f.at - here - 1 && i < f.at ? "active" : "idle"), 40);
      m.push(...steps(a, (i) => (f.at != null && (i === f.at - 1 || i === f.at - 2) ? (here ? "found" : "compare") : f.done ? "seen" : "idle"), 88));
      for (let k = 0; k < here; k++) {
        // Kraći delovi su niže; najkraći je nov, ostali su produženi.
        const y = 130 + (here - 1 - k) * BAR;
        m.push(mark.link("b" + (f.at - 2 - k), mid(a, f.at - 2 - k), y, mid(a, f.at), y, { state: k ? "active" : "found" }));
      }
      m.push(label("el", W / 2, 252, "koliko se završava na tom mestu", { anchor: "middle" }));
      m.push(...a.map((_, i) => mark.cell("e" + i, X(a, i) + 2, 262, pitch(a) - 4, 34, i <= (f.at ?? (f.done ? a.length : 1)) ? E[i] : "", { size: 17, state: i === f.at ? "compare" : f.done && E[i] ? "found" : i <= (f.at ?? (f.done ? a.length : 1)) ? "seen" : "ghost" })));
      m.push(center("t", 326, `total = ${f.sum}`, 19));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto „koliko ih ima u celom nizu“ pita se manje: koliko ih se završava <b>baš ovde</b>. Svaki deo ima tačno jedan kraj, pa se zbirom po svim mestima svaki izbroji tačno jednom. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} sa samo jednim zapamćenim brojem, isto kao u ${concept("kadaneov-algoritam", "Kadaneovom algoritmu")}.</p>`],
      ["Zašto je tačno plus jedan", `
        <p>Neka je razlika na mestu i ista kao na mestu i − 1. Delovi koji se završavaju na i su dve vrste:</p>
        <ul><li><b>Od bar četiri broja.</b> Kad im se skine poslednji broj, ostaje ispravan deo koji se završava na i − 1. I obrnuto, svakom takvom može da se doda broj na mestu i, jer je korak ostao isti. Zato ih ima tačno koliko na mestu i − 1.</li>
        <li><b>Od tačno tri broja.</b> Takav je samo jedan.</li></ul>
        <p>Ako razlika nije ista, nijedan deo koji se završava ovde nije ispravan, jer bi svaki sadržao obe razlike.</p>`],
      ["Veza sa formulom", `
        <p>Uzmi deonicu sa k jednakih razlika. Na njenoj prvoj razlici brojač je 0, na drugoj 1, na trećoj 2, a na poslednjoj k − 1. Zbir je 0 + 1 + 2 + … + (k − 1) = k(k − 1)/2, a to je tačno formula iz prethodnog rešenja.</p>
        <p>Oba dakle računaju isti zbir. Formula čeka kraj deonice, pa ga izračuna odjednom, a ovo ga dodaje član po član. Zato ovde ne postoji zaboravljena poslednja deonica: posle svakog mesta je ${code("total")} tačan odgovor za deo niza do njega.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: n − 2 trojke, po jedno poređenje. <b>Memorija, O(1)</b>. Prevodilac od izbora „plus jedan ili nula“ ume da napravi račun bez skoka, pa vreme skoro ne zavisi od oblika ulaza.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("windows", "windows(3)")} daje sve trojke susednih brojeva. Za niz kraći od tri ne daje nijednu, pa provera dužine nije potrebna.</li>
        <li>${code("[…].map(i64::from)")} proširi sva tri broja odjednom, pre oduzimanja. ${code("map")} nad nizom stalne dužine vraća niz iste dužine, i odmah se rastavlja na ${code("a")}, ${code("b")} i ${code("c")}.</li>
        <li>${code("if")} je izraz: obe grane daju vrednost koja se upisuje u ${code("ending_here")}.</li></ul>`],
      ["Kad podaci stižu jedan po jedan", `
        <p>Potrebni su samo prethodna dva broja, brojač i zbir. Isti postupak zato radi i nad tokom merenja koji se ne čuva, i u svakom trenutku ima tačan odgovor.</p>`],
    ],
  };

  const parseNumber = (t) => { const s = t.replace(/−/g, "-"); if (!/^-?\d+$/.test(s) || +s < -2147483648 || +s > 2147483647) throw new Error(`niz: „${t}“ nije ceo broj od 32 bita.`); return +s || 0; };

  LC.start({
    strict: true,
    number: 413, title: "Arithmetic Slices", difficulty: "Srednje", url: "https://leetcode.com/problems/arithmetic-slices/",
    meta: {
      date: "2026-12-30",
      card: "najduzi-deo",
      summary: "Broj neprekidnih delova od bar tri broja u kojima je razlika susednih svuda ista.",
      topics: ["Array", "Dynamic programming", "Subsequence and subarray"],
      techniques: ["Brute force", "Grouping consecutive runs", "Arithmetic series", "Dynamic programming"],
      structures: ["Vec"],
      rust: ["i64::from", "windows"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 40 }],
      presets: [
        { label: "Tri deonice koje se dodiruju", values: { a: "1, 3, 5, 7, 8, 9, 9, 9, 9" } },
        { label: "LeetCode 1", values: { a: "1, 2, 3, 4" } },
        { label: "LeetCode 2: jedan broj", values: { a: "1" } },
        { label: "Isti korak od početka do kraja", values: { a: "9, 7, 5, 3, 1, -1, -3, -5" } },
        { label: "Nijedan deo", values: { a: "1, 2, 4, 8, 16" } },
        { label: "Zamka: razlika ne staje u 32 bita", values: { a: "2147483646, 2147483647, -2147483648" } },
      ],
      parse(q) {
        const a = q.a.split(",").map((s) => s.trim()).filter(Boolean).map(parseNumber);
        if (!a.length || a.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (a.length > 1 && fit("0".repeat(longest(a)), pitch(a) - 12, 18) < 9) throw new Error("niz: sa ovako dugačkim brojevima za prikaz ih treba manje.");
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), a = [Math.floor(rnd() * 21) - 10];
        let step = Math.floor(rnd() * 7) - 3;
        while (a.length < n) { if (rnd() < 0.35) step = Math.floor(rnd() * 7) - 3; a.push(a.at(-1) + step); }
        return { a };
      },
      /** Nezavisno od scena: svaki deo se proveri ceo. */
      valid({ a }, ans) {
        let c = 0;
        for (let i = 0; i < a.length; i++) for (let j = i + 2; j < a.length; j++) if (range(j - i).every((k) => a[i + k + 1] - a[i + k] === a[i + 1] - a[i])) c++;
        return ans === c;
      },
    },
    scenes: [task, brute, formula, ending],
    compare: {
      nLabel: "dužina niza",
      race: [10, 100, 1000, 5000],
      layouts: [["runs", "kratke deonice"], ["one", "isti korak svuda"], ["random", "slučajni brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz, a sat se čita oko celog kruga poziva. Kratke deonice imaju od 1 do 12 jednakih koraka. U vreme ulazi i oslobađanje ulaznog niza, jednako za sva rešenja.",
      verdictTitle: "Izabrano: koliko se završava ovde",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 5000, r = at("runs", N), o = at("one", N), z = at("random", N);
        const names = { brute_force: "provera svakog dela", run_lengths: "formula" }, kinds = { runs: "kratke deonice", one: "isti korak", random: "slučajni brojevi" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((q) => Object.keys(names).filter((k) => q[k] < q.ending_here * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(q.n)}: ${t(q[k])} prema ${t(q.ending_here)}`)));
        return `<p>O(n) vremena i dva broja memorije. Za ${num(N)} brojeva mu treba ${t(r.ending_here)} kad su deonice kratke, ${t(o.ending_here)} kad je korak svuda isti i ${t(z.ending_here)} za slučajne brojeve.</p>
        <ul><li><b>Zašto ne provera svakog dela:</b> za ${num(N)} brojeva sa istim korakom traje ${t(o.brute_force)}, dakle ${x(o.brute_force, o.ending_here)} puta duže. Na slučajnim brojevima je sporija samo ${x(z.brute_force, z.ending_here)} puta, jer skoro svaki početak odmah odustane. ${z.brute_force < z.run_lengths ? `Tu je brža čak i od formule: ${t(z.brute_force)} prema ${t(z.run_lengths)}.` : ""}</li>
        <li><b>Zašto ne formula:</b> ista složenost, ali za ${num(N)} brojeva sa kratkim deonicama traje ${t(r.run_lengths)}, ${x(r.run_lengths, r.ending_here)} puta duže. Kad je korak svuda isti, formula se računa samo jednom i razlika je manja: ${t(o.run_lengths)} prema ${t(o.ending_here)}.</li>
        <li><b>Gde izabrano gubi za više od 3 %:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini, ni za jedan oblik ulaza."}</li></ul>`;
      },
      article: [
        ["Isti zbir, tri redosleda", `
          <p>Sva tri rešenja broje iste parove (početak, kraj). Za deonicu sa četiri jednake razlike ih je šest:</p>
          <table><thead><tr><th>rešenje</th><th>kako sabira</th><th>za 4 razlike</th></tr></thead><tbody>
          <tr><td>provera svakog dela</td><td>po početku, jedan po jedan</td><td>3 + 2 + 1</td></tr>
          <tr><td>formula</td><td>cela deonica odjednom</td><td>4 · 3 / 2</td></tr>
          <tr><td>završava se ovde</td><td>po kraju</td><td>0 + 1 + 2 + 3</td></tr></tbody></table>
          <p>Sabiranje po kraju je bolje od sabiranja po početku samo zato što se podaci čitaju sleva: kad se stigne do kraja nekog dela, sve o njemu se već zna.</p>`],
        ["Gde se ovo koristi", `
          <p>Sam broj delova se retko traži. Prepoznavanje stalnog koraka je češće: da li su merenja stizala u jednakom razmaku, gde se u nizu rednih brojeva menja pravilo, koliko dugo je potrošnja rasla ravnomerno. Tada treba <b>najduža</b> deonica. Dobija se istim brojačem, samo se umesto zbira pamti najveća vrednost: broj članova je ${code("ending_here + 2")}, ako je brojač bar 1.</p>`],
        ["Brojanje umesto nabrajanja", `
          <p>Ista misao, „koliko se ispravnih završava ovde“, rešava i druga pitanja o delovima niza: koliko ima delova bez nule, koliko delova sa najviše k različitih vrednosti, koliko palindroma. Uslov je da se odgovor za jedno mesto lako dobije iz prethodnog.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Niz odgovora za svako mesto.</b> Isti račun, ali sa n zapamćenih brojeva od kojih se čita samo poslednji.</li>
          <li><b>Rekurzija od kraja.</b> Isti odnos zapisan naopako; za 5.000 brojeva 5.000 poziva u dubinu.</li>
          <li><b>Množenje umesto izbora</b>, ${code("(ending_here + 1) * i32::from(isti)")}. Izmereno je kao ${code("branchless")} i razlika je mala, jer prevodilac i od ${code("if")} pravi kod bez skoka.</li>
          <li><b>Delovi sa preskakanjem</b> su drugi, mnogo teži zadatak (446). Tu prethodni član više nije sused, pa jedan brojač nije dovoljan.</li></ul>`],
      ],
    },
  });
})();
