// for loop: v, &v and &mut v: stanja memorije red po red. Crtež pravi LC.memory iz shared/lc.js.
(() => {
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const v = (name, value, o = {}) => ({ name, value, ...o });
  const run = (...vars) => ({ name: "run", vars });
  const str = (name, t, cap, to, o) => v(name, `ptr, len ${t.length}, cap ${cap}`, { to, ...o });
  const ON = { state: "active" }, BAD = { state: "compare" }, FREED = { freed: true };
  const listed = (a) => a.map((w) => `„${w}“`).join(", ");
  const letters = (a, i, o = {}) => ({ id: `s${i}`, title: `slova reči „${a[i]}“`, cells: [...a[i]], ...o });
  /** Niz String-ova na heap-u: `who` su redni brojevi reči koje još poseduje. */
  const buffer = (text, who, n, o = {}) => ({ id: "v", title: `niz v, mesto za ${n} String-a`, text, to: who.map((i) => `s${i}`), ...o });
  const vec = (n, o = {}) => v("v", `ptr, len ${n}, cap ${n}`, { to: "v", ...o });
  const START = "pub fn run(words: &[&str]) -> ", COLLECT = "words.iter().map(|w| w.to_string()).collect();";
  const H = 360, draw = (f) => LC.memory(f, H), LOOP = "(petlja)";
  const all = (a) => a.map((_, i) => i);
  const whole = (a, o = {}, at = -1, look = "found") => [buffer(listed(a), all(a), a.length, o), ...a.map((_, i) => letters(a, i, i === at ? { state: look } : o.freed ? FREED : {}))];
  const begin = (a, t) => [{ stack: [run()], heap: [], count: [0, 0], hl: [START], say: t },
    { stack: [run(vec(a.length, ON))], heap: whole(a), count: [a.length + 1, 0], hl: [COLLECT], say: `Niz je vlasnik ${a.length === 1 ? "jedne reči" : "svojih reči"}, a svaka reč svojih slova.` }];
  const look = (o) => v("w", "adresa", { to: "v", borrow: true, ...o });
  const shared = {
    id: "gledanje", tab: "1. for w in &v", name: "for w in &v", file: "shared", title: "Petlja gleda element po element", height: H,
    lead: "<code>w</code> je <code>&amp;String</code>, adresa elementa u nizu. Posle petlje je sve kao pre nje.",
    pro: "Niz posle petlje ostaje ceo i upotrebljiv", con: "Elementi ne mogu da se menjaju ni odnesu",
    article: [
      ["Isto što i v.iter()", `<p><code>for w in &amp;v</code> i <code>for w in v.iter()</code> rade isto. Prvi zapis je kraći, a drugi zgodniji kad se nastavlja lancem, kao u <code>v.iter().filter(...)</code>.</p>`],
      ["Šta je nacrtano", `<p><code>w</code> pokazuje na element <b>u nizu</b>, a ne na slova. Strelica vodi do niza, a istaknuta je reč čiji je element na redu.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, f = begin(a, "Prazan okvir."); let sum = 0;
      f.push({ stack: [run(vec(n), v("total", 0, ON))], heap: whole(a), count: [n + 1, 0], hl: ["let mut total = 0;"], say: `Brojač je običan broj na stack-u.` });
      a.forEach((w, i) => { sum += w.length; f.push({ stack: [run(vec(n), v("total", sum), look(ON))], heap: whole(a, {}, i), count: [n + 1, 0], hl: ["total += w.len();"], say: i ? `Isto i za ${code(w)}: adresa se pomeri na sledeći element. Zbir je ${code(sum)}.` : `${code("w")} je pogled na prvi element, ${code(w)}. Ništa se ne prepisuje i niko ne menja vlasnika. Zbir je ${code(sum)}.` }); });
      f.push({ stack: [run(vec(n, ON), v("total", sum))], heap: whole(a), count: [n + 1, 0], hl: ['format!("{total} {}", v.len())'], say: `Petlja je gotova, i sa njom pogled. ${code("v")} je i dalje tu, pa sme da se pita za dužinu.` });
      f.push({ stack: [], heap: whole(a, FREED), count: [n + 1, n + 1], answer: `${sum} ${n}`, hl: ['format!("{total} {}", v.len())'], say: `Reči i niz nestaju tek sada, na kraju funkcije, zajedno sa ${code("v")}.` });
      return f;
    },
    draw,
  };
  const mutable = {
    id: "izmena", tab: "2. for w in &mut v", name: "for w in &mut v", file: "mutable", title: "Petlja menja elemente na mestu", height: H,
    lead: "<code>w</code> je <code>&amp;mut String</code>. Reč sme da se promeni, i da joj se slova presele, a niz to ni ne primeti.",
    pro: "Izmena na mestu, bez novog niza", con: "Dok petlja traje, nizu se ne može prići sa strane",
    article: [
      ["Zašto niz ostaje miran", `<p>Reč nema slobodnog mesta, pa <code>push</code> njena slova seli na veće. Menja se adresa u elementu, a element ostaje gde je bio. Niz ima isti broj elemenata i isto mesto.</p>`],
      ["Šta ne sme", `<p>U toku petlje ne može <code>v.push(...)</code>: niz bi mogao da se preseli, a <code>w</code> bi ostao sa starom adresom. To je greška sa stranice <a href="../vec_growth/index.html">Vec growth and reallocation</a>.</p>`],
      ["Šta se na slici preskače", `<p>Staro mesto za slova je pušteno istog trenutka, pa se više ne crta. Ostaje u brojaču ispod slike.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, f = begin(a, "Prazan okvir."), now = [...a];
      const heap = (o, at) => [buffer(listed(now), all(a), n, o), ...now.map((w, i) => ({ ...letters(now, i), title: `slova reči „${a[i]}“`, cap: w === a[i] ? w.length : Math.max(8, 2 * a[i].length), ...(o.freed ? FREED : {}), ...(i === at ? { on: { [w.length - 1]: "active" } } : {}) }))];
      a.forEach((w, i) => { now[i] = `${w}!`; f.push({ stack: [run(vec(n, { state: "dim" }), look(ON))], heap: heap({}, i), count: [n + 2 + i, i + 1], hl: ["w.push('!');"], say: i ? `Sledeća reč, isti posao.` : `Znak se dodaje pravo u reč ${code(w)}. U njoj nije bilo slobodnog mesta, pa su se slova preselila na veće. Dok petlja traje, ${code("v")} je zaključano.` }); });
      f.push({ stack: [run(vec(n, ON))], heap: heap({}), count: [2 * n + 1, n], hl: ['v.join(" ")'], say: `Petlja je gotova i ${code("v")} opet sme da se koristi. Izmene su ostale.` });
      f.push({ stack: [], heap: heap(FREED), count: [2 * n + 1, 2 * n + 1], answer: now.join(" "), hl: ['v.join(" ")'], say: `Kraj: nestaju reči, pa niz.` });
      return f;
    },
    draw,
  };
  const consuming = {
    id: "trosenje", tab: "3. for w in v", name: "for w in v", file: "consuming", title: "Petlja preuzima niz i deli reči", height: 390,
    lead: "Bez <code>&amp;</code> petlja postaje vlasnik niza. Svaka reč pređe u <code>w</code>, i nestane na kraju prolaza, osim ako je neko ne sačuva.",
    pro: "Reč može da se sačuva bez kopiranja", con: "Niz posle petlje više ne postoji",
    article: [
      ["Ko drži niz dok petlja traje", `<p>Skriveni iterator, na slici „${LOOP}“. Napravi ga <code>into_iter()</code>, koji <code>for</code> poziva sam. On pamti dokle se stiglo, a kad petlja stane, oslobodi i ono što nije stiglo na red. Zato je i <code>break</code> bezbedan.</p>`],
      ["Kada je ovo pravi izbor", `<p>Kad ti niz posle ne treba, a reči ti trebaju kao cele vrednosti: prebacuješ ih u drugu kolekciju, šalješ u nit, ili čuvaš samo neke. Da je petlja išla preko <code>&amp;v</code>, za rezultat bi bio potreban <code>clone</code>.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, f = begin(a, "Prazan okvir."), kept = (i, o = {}) => (i < 0 ? v("longest", "ptr, len 0, cap 0", o) : str("longest", a[i], a[i].length, `s${i}`, o));
      f.push({ stack: [run(vec(n), kept(-1, ON))], heap: whole(a), count: [n + 1, 0], hl: ["let mut longest = String::new();"], say: `Prazan ${code("String")} ne traži memoriju, pa je dobar početak.` });
      const freed = new Set(), gone = v("v", "", { moved: true }); let best = -1;
      const heap = (i) => { const left = all(a).slice(i + 1); return [buffer(left.length ? `ostalo: ${listed(left.map((k) => a[k]))}` : "ostalo: ništa", left, n), ...a.map((_, k) => letters(a, k, freed.has(k) ? FREED : {}))]; };
      a.forEach((w, i) => {
        const it = v(LOOP, "adresa", { to: "v" });
        f.push({ stack: [run(gone, it, kept(best), str("w", w, w.length, `s${i}`, ON))], heap: heap(i), count: [n + 1, freed.size], hl: ["for w in v {"], say: i ? `Sledeća reč izlazi iz niza: ${code("w")} je vlasnik reči ${code(w)}.` : `Niz prelazi u petlju, a prva reč, ${code(w)}, iz niza u ${code("w")}. Slova se ne pomeraju; menja se samo vlasnik.` });
        if (w.length > (best < 0 ? 0 : a[best].length)) {
          const old = best; best = i; if (old >= 0) freed.add(old);
          f.push({ stack: [run(gone, it, kept(best, ON), v("w", "", { moved: true }))], heap: heap(i), count: [n + 1, freed.size], hl: ["longest = w;"], say: `Duža je od dosadašnje, pa je ${code("longest")} preuzima, bez kopiranja slova. ${old >= 0 ? `Reč ${code(a[old])} je izgubila vlasnika i odmah nestaje.` : "Pre toga nije čuvao ništa."}` });
        } else { freed.add(i); f.push({ stack: [run(gone, it, kept(best))], heap: heap(i), count: [n + 1, freed.size], hl: ["if w.len() > longest.len() {"], say: `Nije duža, pa je niko ne čuva: na kraju prolaza ${code("w")} nestaje, i sa njim njena slova.` }); }
      });
      const end = (o) => [buffer("", [], n, FREED), ...a.map((_, k) => letters(a, k, k === best ? o : FREED))];
      f.push({ stack: [run(gone, kept(best))], heap: end({}), count: [n + 1, n], hl: ["for w in v {"], say: `Reči više nema. Petlja oslobađa i sam niz, pa je od svega ostalo samo ono što je sačuvano.` });
      f.push({ stack: [{ name: "pozivalac", vars: [v("rezultat", `ptr, len ${a[best].length}, cap ${a[best].length}`, { to: `s${best}`, state: "found" })] }], heap: end({}), count: [n + 1, n], answer: a[best], hl: ["let mut longest = String::new();"], say: `${code("longest")} se vraća pozivaocu. To su ista ona slova sa početka, i nisu prepisana nijednom.` });
      return f;
    },
    draw: (f) => LC.memory(f, 390),
  };
  const ERR = "E0382: petlja je preuzela v, pa ne može da se čita";
  const wrong = {
    id: "greska", tab: "4. E0382", name: "Niz posle petlje", file: "used_after", fails: "E0382", title: "Petlja je pojela niz", height: 410,
    lead: "Najčešća greška sa petljom: napisano je <code>for w in v</code>, a niz treba i posle nje.",
    pro: "Greška se vidi pri prevođenju, a popravka je jedan znak", con: "Zapis bez <code>&amp;</code> izgleda bezazleno",
    article: [
      ["Šta prevodilac kaže", `<p><code>error[E0382]: borrow of moved value: \`v\`</code>. Uz to napiše da je <code>v</code> premešteno zbog skrivenog poziva <code>.into_iter()</code>, i predloži <code>&amp;v</code>.</p>`],
      ["Kako se popravlja", `<p>Dodaj <code>&amp;</code>: <code>for w in &amp;v</code>. Telo petlje najčešće ostaje isto, jer <code>w.len()</code> radi i na pogledu.</p>`],
    ],
    frames({ words: a }) {
      const n = a.length, f = begin(a, "Od prvog programa se razlikuje za jedan znak."), gone = (o) => v("v", "", { moved: true, ...o }); let sum = 0;
      const heap = (i, o) => { const left = all(a).slice(i + 1); return [buffer(left.length ? `ostalo: ${listed(left.map((k) => a[k]))}` : "ostalo: ništa", left, n, o), ...a.map((_, k) => letters(a, k, k < i || o?.freed ? FREED : {}))]; };
      f.push({ stack: [run(vec(n), v("total", 0, ON))], heap: whole(a), count: [n + 1, 0], hl: ["let mut total = 0;"], say: `Za sada sve izgleda isto.` });
      a.forEach((w, i) => { sum += w.length; f.push({ stack: [run(gone(), v("total", sum), v(LOOP, "adresa", { to: "v" }), str("w", w, w.length, `s${i}`, ON))], heap: heap(i), count: [n + 1, i], hl: ["total += w.len();"], say: i ? `Prethodna reč je već nestala, a sada je na redu ${code(w)}.` : `Nema ${code("&")}, pa niz prelazi u petlju, a ${code(w)} u ${code("w")}. Posle prolaza reč nestaje.` }); });
      f.push({ stack: [run(gone(BAD), v("total", sum))], heap: heap(n - 1, FREED), count: [n + 1, n + 1], error: ERR, answer: "ne prevodi se: E0382", hl: ['format!("{total} {}", v.len())'], say: `Ovde se traži dužina niza, a od njega nije ostalo ništa. Prevodilac to zna bez pokretanja, i staje.` });
      return f;
    },
    draw: (f) => LC.memory(f, 410),
  };

  LC.start({
    title: "for loop: v, &v and &mut v", group: "Ownership", home: "memory/index.html", strict: true,
    summary: "Tri zapisa iste petlje: jedan samo gleda niz, drugi ga menja, a treći ga potroši.",
    main: { param: "words", arg: ({ words }) => ({ name: "words", kind: "slice", length: words.length, lit: `["${words.join('", "')}"]`, shown: `["${words.join('", "')}"]`, value: words.join(", ") }) },
    input: {
      fields: [{ id: "words", label: "reči", size: 16 }],
      presets: [{ label: "Dve reči", values: { words: "ana, ivo" } }, { label: "Duža je druga", values: { words: "ana, marko, iva" } }, { label: "Jedna reč", values: { words: "marko" } }],
      parse({ words }) {
        const a = words.split(",").map((t) => t.trim()).filter(Boolean);
        if (!a.length || a.length > 3 || !a.every((t) => /^[a-zA-Z]{1,6}$/.test(t))) throw new Error("Od 1 do 3 reči, do 6 slova bez kvačica, odvojene zarezom.");
        return { words: a };
      },
      random: (rnd) => ({ words: Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "abcdefgh"[Math.floor(rnd() * 8)]).join("")) }),
      valid: ({ words: a }, answer, { id }) => answer === { gledanje: `${a.join("").length} ${a.length}`, izmena: a.map((w) => `${w}!`).join(" "), trosenje: a.reduce((x, y) => (y.length > x.length ? y : x)), greska: "ne prevodi se: E0382" }[id],
    },
    scenes: [shared, mutable, consuming, wrong],
    compare: {
      tab: "Pravila", verdictTitle: "Znak ispred v odlučuje ko je vlasnik",
      verdict: () => `<p>Sva tri zapisa prolaze kroz iste elemente istim redom. Razlikuju se samo po tome šta je <code>w</code>.</p>
        <table><thead><tr><th>zapis</th><th>tip za w</th><th>isto što i</th><th>niz posle petlje</th></tr></thead><tbody>
        <tr><td><code>for w in &amp;v</code></td><td><code>&amp;String</code></td><td><code>v.iter()</code></td><td>netaknut</td></tr>
        <tr><td><code>for w in &amp;mut v</code></td><td><code>&amp;mut String</code></td><td><code>v.iter_mut()</code></td><td>izmenjen</td></tr>
        <tr><td><code>for w in v</code></td><td><code>String</code></td><td><code>v.into_iter()</code></td><td>ne postoji</td></tr></tbody></table>
        <p>Počni od <code>&amp;v</code>. Znak skini tek kad ti reči trebaju kao cele vrednosti, a niz više ne.</p>`,
      article: [
        ["Povezane stranice", `<ul><li><a href="../vec_of_strings/index.html"><b>Vec of Strings</b></a>: kako je isti niz složen u memoriji.</li><li><a href="../borrowing/index.html"><b>Shared and exclusive borrows</b></a>: pravila po kojima se pogledi mešaju.</li><li><a href="../../rust_patterns/iterators/index.html"><b>Iterators</b></a>: isti poslovi bez petlje.</li><li><a href="../binding_modes/index.html"><b>Pattern binding modes</b></a>: ista tri slučaja (vrednost, <code>&amp;</code> i <code>&amp;mut</code>) u <code>match</code>-u.</li><li><a href="../../rust_patterns/into_iterator/index.html"><b>IntoIterator for your own type</b></a>: kako ista tri oblika petlje dobija sopstveni tip.</li></ul>`],
        ["Dokumentacija", `<p><a href="https://doc.rust-lang.org/std/iter/index.html#for-loops-and-intoiterator" target="_blank" rel="noopener">for and IntoIterator</a>, <a href="https://doc.rust-lang.org/std/iter/trait.IntoIterator.html" target="_blank" rel="noopener">IntoIterator</a>, <a href="https://doc.rust-lang.org/error_codes/E0382.html" target="_blank" rel="noopener">E0382</a>.</p>`],
      ],
    },
  });
})();
