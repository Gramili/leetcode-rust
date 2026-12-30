// Rotate Function: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const factor = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const signed = (v) => (v < 0 ? `− ${-v}` : `+ ${v}`);
  const MAX_N = 7;

  // ---------- račun ----------
  const sum = (a) => a.reduce((p, x) => p + x, 0);
  /** Mesto na kom stoji broj sa mesta i posle k koraka udesno. */
  const place = (i, k, n) => (i + k) % n;
  const F = (a, k) => sum(a.map((x, i) => place(i, k, a.length) * x));
  const all = (a) => a.map((_, k) => F(a, k));
  const top = (a) => Math.max(...all(a));
  const terms = (a, k) => range(a.length).map((p) => { const i = (p - k + a.length) % a.length; return `${p} · ${factor(a[i])}`; }).join(" + ");

  // ---------- crtanje ----------
  const CW = 76, X = (i, n) => (W - n * CW) / 2 + 40 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  const row = (key, y, name, values, look) => [label(key + "_", 16, y + 24, name), ...values.map((v, i) => mark.cell(key + i, X(i, values.length), y, CW - 4, 38, v == null ? "" : show(v), { size: 17, state: v == null ? "ghost" : look(i) }))];
  /** Red sa F(k); popunjeno je prvih `made`. */
  const results = (a, y, made, best, done) => { const v = all(a), first = v.indexOf(best); return [...row("f", y, "F(k)", v.map((x, k) => (k < made ? x : null)), (k) => (k === first && k < made ? "found" : k === made - 1 && !done ? "active" : "seen")), ...range(a.length).map((k) => label("fk" + k, mid(k, a.length), y + 54, `k = ${k}`, { anchor: "middle", size: 12 }))]; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se promeni kad se niz pomeri za jedan", height: 330,
    lead: "Niz se okreće udesno, ukrug. Za svaku od n rotacija se računa F: svaki broj se pomnoži mestom na kom tada stoji, i sve se sabere. Traži se <b>najveći</b> F.",
    frames({ a }) {
      const n = a.length, S = sum(a), last = a[n - 1], f = [];
      f.push({ k: 0, say: `Bez okretanja: F(0) = ${terms(a, 0)} = <b>${show(F(a, 0))}</b>. Prvi broj uvek stoji na mestu 0, pa ne doprinosi ništa.` });
      if (n === 1) {
        f.push({ k: 0, answer: 0, say: "Jedan broj ima samo jednu rotaciju, i stoji na mestu 0. Odgovor je <b>0</b>, ma koliki broj bio, i kad je negativan." });
        return f;
      }
      f.push({ k: 1, say: `Jedan korak udesno: poslednji broj, ${show(last)}, prelazi na početak, a ostali se pomeraju za jedno mesto. F(1) = ${terms(a, 1)} = <b>${show(F(a, 1))}</b>.` });
      f.push({ k: 1, diff: 1, say: `Šta je svakom broju promenjeno? Mesto je kod ${n === 2 ? "prvog broja" : "svih osim jednog"} poraslo za 1, pa zbir raste za sam taj broj. Broju ${show(last)} je mesto palo sa ${n - 1} na 0, dakle za ${n - 1}.` });
      f.push({ k: 1, diff: 2, say: `Bilo bi lepše da se svi ponašaju isto. Neka zato i ${show(last)} dobije svojih +1, a oduzme mu se <b>${n}</b> umesto ${n - 1}. Ukupno je isto: 1 − ${n} = −${n - 1}.` });
      f.push({ k: 1, diff: 3, say: `Sada je razlika kratka. Svi po +1 daju zbir celog niza, ${show(S)}, a oduzima se ${n} · ${factor(last)}. Dakle F(1) = F(0) + zbir − n · poslednji = ${show(F(a, 0))} ${signed(S)} − ${n} · ${factor(last)} = <b>${show(F(a, 1))}</b>, isto kao gore. Nigde nije iskorišćeno koji je to korak, pa važi za svaki.` });
      const b = top(a), k = all(a).indexOf(b);
      f.push({ list: true, answer: b, say: `Svih ${n} vrednosti: ${all(a).map(show).join(", ")}. Najveća je <b>${show(b)}</b>, za k = ${k}.${b < 0 ? " Sve su negativne, pa bi odgovor 0 bio greška." : ""} Još jedan korak bi vratio početni niz.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, S = sum(a), last = a[n - 1];
      if (f.list) return [...row("a", 40, "nums", a, () => "idle"), ...results(a, 130, n, top(a), true), middle("v", 260, `odgovor: ${show(top(a))}`, 18)];
      const m = [label("pn", 16, 30, "mesto"), ...range(n).map((p) => label("p" + p, mid(p, n), 30, p, { anchor: "middle", size: 15 })), label("an", 16, 68, "broj")];
      a.forEach((x, i) => m.push(mark.cell("a" + i, X(place(i, f.k, n), n), 44, CW - 4, 38, show(x), { size: 17, state: i === n - 1 && n > 1 ? "active" : "idle" })));
      m.push(label("mn", 16, 124, "mesto · broj"));
      a.forEach((x, i) => { const p = place(i, f.k, n); m.push(mark.cell("m" + i, X(p, n), 100, CW - 4, 38, show(p * x), { size: 17, state: i === n - 1 && n > 1 ? "active" : "seen" })); });
      m.push(middle("t", 172, `F(${f.k}) = ${show(F(a, f.k))}`));
      if (f.diff) {
        m.push(label("dn", 16, 222, "promena mesta"));
        a.forEach((_, i) => m.push(mark.cell("d" + i, X(place(i, 1, n), n), 198, CW - 4, 38, i < n - 1 ? "+1" : f.diff === 1 ? `−${n - 1}` : `+1−${n}`, { size: 15, state: i < n - 1 ? "found" : "compare" })));
      }
      if (f.diff === 3) m.push(middle("e", 274, `F(1) = F(0) + zbir − n · poslednji`), middle("e2", 304, `${show(F(a, 1))} = ${show(F(a, 0))} ${signed(S)} − ${n} · ${factor(last)}`, 16));
      if (f.answer != null) m.push(middle("v", 260, `odgovor: ${show(f.answer)}`, 18));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Brojevi stoje u krugu, a mesta su obeležena od 0 do n − 1. Krug se okreće korak po korak. U svakom položaju se svaki broj pomnoži oznakom svog mesta i sve se sabere. Koliko najviše može da ispadne?</p>
        <pre>[4, 3, 2, 6]   F(0) = 0·4 + 1·3 + 2·2 + 3·6 = 25
[6, 4, 3, 2]   F(1) = 0·6 + 1·4 + 2·3 + 3·2 = 16
[2, 6, 4, 3]   F(2) = 0·2 + 1·6 + 2·4 + 3·3 = 23
[3, 2, 6, 4]   F(3) = 0·3 + 1·2 + 2·6 + 3·4 = 26   najveće</pre>`],
      ["Odakle formula", `
        <p>Neka je S zbir svih brojeva, a L broj koji je pre koraka na kraju.</p>
        <ul><li>Svaki broj osim L se pomera sa mesta p na p + 1. Njegov doprinos raste za njega samog. Svi zajedno dodaju S − L.</li>
        <li>L se pomera sa mesta n − 1 na 0. Doprinos mu pada za (n − 1) · L.</li></ul>
        <p>Ukupno: S − L − (n − 1) · L = <b>S − n · L</b>. Zato je F(k) = F(k − 1) + S − n · L, gde je L onaj broj koji u tom koraku prelazi sa kraja na početak.</p>`],
      ["Ograničenja", `
        <ul><li>Brojeva je od 1 do 100.000, svaki od −100 do 100.</li>
        <li>Odgovor staje u 32 bita. To je rečeno za <b>najveći</b> F, a ne za svaki; vidi sledeći odeljak.</li></ul>`],
      ["Zamka: međurezultat koji ne staje", `
        <p>Neka niz ima 10.000 brojeva: prva polovina su nule, a druga −100. Tada je F(0) = −3.749.750.000, a to u <code>i32</code> ne staje. Odgovor je −1.249.750.000 i staje. Da se računa u 32 bita, F(0) bi se prelio u +545.217.296, i bio bi proglašen za najveći.</p>
        <p>Kod zbira samog po sebi prelivanje ne smeta, jer se na kraju vrati. Ovde smeta, jer se vrednosti usput <b>porede</b>. Zato oba rešenja računaju u <code>i64</code>, a u <code>i32</code> pretvaraju samo odgovor. Najviše što može da se pojavi je oko 5 · 10<sup>11</sup>.</p>`],
      ["Još dve zamke", `
        <ul><li><b>Početna vrednost najvećeg.</b> Sve vrednosti mogu da budu negativne, pa ne sme da se krene od 0.</li>
        <li><b>Smer.</b> Udesno prvo prelazi poslednji broj, pa pretposlednji. Ko ide od prvog broja, okreće ulevo. Skup rotacija je isti, ali formula za korak nije.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Svaka rotacija ispočetka", height: 350,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj koraka k se ceo zbir izračuna po definiciji. Niz se pri tome ne okreće: dovoljno je izračunati na kom bi mestu svaki broj stajao.",
    pro: "Prepisana definicija, i dobra provera za brže rešenje", con: "Za 100.000 brojeva je to deset milijardi množenja",
    why: [["Prednost", "Nema formule u kojoj može da se pogreši znak ili smer."], ["Mana", "Susedne rotacije imaju skoro isti račun, a ništa se ne prenosi."]],
    frames({ a }) {
      const n = a.length, f = [], v = all(a), ADD = "value += place as i64 * i64::from(x);", WHERE = "let place = if i + k < n { i + k } else { i + k - n };", MAX = "best = best.max(value);";
      f.push({ k: 0, upto: -1, made: 0, count: 0, value: 0, hl: ["let mut best = i64::MIN;"], say: "Najveći kreće od najmanjeg mogućeg broja, a ne od nule, jer svi zbirovi mogu da budu negativni." });
      let value = 0;
      a.forEach((x, i) => { value += i * x; f.push({ k: 0, upto: i, made: 0, count: i + 1, value, hl: [ADD], say: i === 0 ? `Bez okretanja je ${show(x)} na mestu 0, pa ne dodaje ništa.` : `${show(x)} je na mestu ${i}: ${i} · ${factor(x)} = ${show(i * x)}, zbir je ${show(value)}.` }); });
      range(n).forEach((k) => {
        const best = Math.max(...v.slice(0, k + 1));
        f.push({ k, upto: n - 1, made: k + 1, count: (k + 1) * n, value: v[k], best, hl: k ? [WHERE, MAX] : [MAX], say: k === 0 ? `F(0) = ${show(v[0])}, i to je za sada najveće.` : `k = ${k}: ${k === 1 ? `broj ${show(a[n - 1])} bi prešao kraj, pa mu se od mesta oduzme n i dobija 0. ` : ""}F(${k}) = ${terms(a, k)} = ${show(v[k])}.${v[k] === best && v.indexOf(best) === k ? " To je novo najveće." : ""}` });
      });
      f.push({ k: n - 1, upto: n - 1, made: n, count: n * n, value: null, best: top(a), done: true, answer: top(a), hl: ["    best as i32"], say: `Odgovor je <b>${show(top(a))}</b>, posle ${n} · ${n} = ${n * n} ${plural(n * n, "množenja", "množenja", "množenja")}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, on = (i) => i <= f.upto;
      return [...row("a", 20, "nums", a, (i) => (f.done ? "idle" : f.made === 0 && i === f.upto ? "active" : on(i) ? "seen" : "idle")),
        ...row("p", 74, "mesto", a.map((_, i) => (on(i) ? place(i, f.k, n) : null)), (i) => (f.made > 1 && i === n - f.k ? "compare" : "idle")),
        ...row("m", 128, "proizvod", a.map((x, i) => (on(i) ? place(i, f.k, n) * x : null)), (i) => (f.made === 0 && i === f.upto ? "active" : "seen")),
        middle("v", 204, f.done ? `odgovor: ${show(f.answer)}` : `k = ${f.k},  value = ${show(f.value)}`), ...results(a, 226, f.made, f.best, f.done), label("c", W / 2, 320, `množenja do sada: ${f.count}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `<p>Spoljna petlja bira rotaciju, a unutrašnja sabira po definiciji. Broj sa mesta i posle k koraka udesno stoji na mestu i + k, a ako to pređe kraj, na i + k − n.</p>`],
      ["Zašto se niz ne okreće stvarno", `
        <p>Moglo bi: <code>nums.rotate_right(1)</code> posle svake rotacije (vidi ${problem("0189_rotate_array", "189. Rotate Array")}). To je još n pomeranja po krugu, i traži da se ulaz menja. Umesto pomeranja brojeva dovoljno je pomeriti račun mesta.</p>`],
      ["Oduzimanje umesto ostatka", `
        <p>Uobičajen zapis je <code>(i + k) % n</code>. Pošto su i i k manji od n, njihov zbir je manji od 2n, pa je ostatak isto što i jedno oduzimanje. Pravo deljenje je mnogo skuplja instrukcija, a ovde bi se ponavljalo n · n puta.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n rotacija po n množenja. Za 10.000 brojeva je to sto miliona, a za 100.000 deset milijardi. <b>Memorija, O(1)</b>.</p>`],
      ["Šta se radi uzalud", `<p>Od rotacije do rotacije se svako mesto promeni za jedan, osim jednog. Umesto novog zbira od n članova dovoljna je razlika, i to je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>i64::MIN</code> je početna vrednost za „najveći do sada“. Zbir u i64 uvek je bar toliki.</li>
        <li>Mesto je <code>usize</code>, a broj može da bude negativan. Zato se oba pretvaraju u i64 pre množenja: mesto sa <code>as</code>, a broj sa ${concept("i64-from", "i64::from")}, koji ne može da izgubi ništa.</li></ul>`],
    ],
  };

  // ---------- 2. razlika ----------
  const diff = {
    id: "razlika", tab: "2. Razlika suseda", name: "Razlika susednih rotacija", file: "difference", best: true, technique: ["Sliding window"], title: "Sledeća rotacija iz prethodne, jednim korakom", height: 370,
    time: "O(n)", space: "O(1)",
    lead: "F(0) se izračuna po definiciji, a svaka sledeća vrednost iz prethodne: dodaj zbir celog niza i oduzmi n puta broj koji prelazi sa kraja na početak.",
    pro: "Dva prolaza i nekoliko brojeva u memoriji, ma koliko niz bio dug", con: "Formula mora prvo da se izvede, a lako se pogreši koji je broj poslednji",
    why: [["Zašto je izabrano", "Bolja složenost, a brže je već od nekoliko brojeva."], ["Ključ", "Zbir celog niza se okretanjem ne menja, pa se računa samo jednom."]],
    frames({ a }) {
      const n = a.length, v = all(a), S = sum(a), f = [], STEP = "value += sum - n * i64::from(last);", MAX = "best = best.max(value);";
      f.push({ at: -1, made: 0, sum: 0, value: 0, hl: ["let mut sum = 0;", "let mut value = 0;"], say: "Prvi prolaz računa dve stvari odjednom: običan zbir i F(0)." });
      let s = 0, val = 0;
      a.forEach((x, i) => { s += x; val += i * x; f.push({ at: i, made: 0, sum: s, value: val, first: true, hl: ["sum += i64::from(x);", "value += i as i64 * i64::from(x);"], say: i === 0 ? `Broj ${show(x)}: ulazi u zbir, a u F(0) dodaje 0 · ${factor(x)} = 0.` : `Broj ${show(x)}: zbir je ${show(s)}, a F(0) dobija ${i} · ${factor(x)} = ${show(i * x)}.` }); });
      f.push({ made: 1, sum: S, value: v[0], best: v[0], hl: ["let mut best = value;"], say: `F(0) = ${show(v[0])} je prvi kandidat za najveće.${v[0] < 0 ? " Negativan je, i baš zato se ne kreće od nule." : ""} Zbir je ${show(S)} i više se ne menja.` });
      for (let k = 1; k < n; k++) {
        const last = a[n - k], best = Math.max(...v.slice(0, k + 1));
        f.push({ last: n - k, made: k + 1, sum: S, value: v[k], best, from: v[k - 1], hl: [STEP, MAX], say: `${k === 1 ? "Drugi prolaz ide od kraja. " : ""}Sa kraja na početak prelazi ${show(last)}: ${show(v[k - 1])} ${signed(S)} − ${n} · ${factor(last)} = <b>${show(v[k])}</b>.${v[k] === best && v.indexOf(best) === k ? " Novo najveće." : ""}${last < 0 ? " Broj je negativan, pa ga oduzimanje pretvara u dobitak." : ""}` });
      }
      f.push({ made: n, sum: S, value: v[n - 1], best: top(a), done: true, answer: top(a), hl: ["    best as i32"], say: `${n === 1 ? "Drugih rotacija nema." : `Broj sa mesta 0 se ne koristi: korak sa njim bi vratio početni niz, dakle F(0).`} Odgovor je <b>${show(top(a))}</b>${n > 2 ? `, posle ${2 * n - 1} množenja umesto ${n * n}` : ""}.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = row("a", 20, "nums", a, (i) => (i === f.at ? "active" : i === f.last ? "compare" : f.last != null && i > f.last ? "dim" : f.at != null && i < f.at ? "seen" : "idle"));
      const box = (key, x, name, v, state) => [label(key + "n", x + 60, 96, name, { anchor: "middle" }), mark.cell(key, x, 104, 120, 42, v == null ? "" : show(v), { size: 19, state: v == null ? "ghost" : state })];
      m.push(...box("s", 130, "sum", f.sum, f.first ? "active" : "seen"), ...box("v", 320, "value", f.value, f.done ? "seen" : "active"), ...box("b", 510, "best", f.best, "found"));
      m.push(middle("e", 190, f.from != null ? `${show(f.from)} ${signed(f.sum)} − ${n} · ${factor(a[f.last])} = ${show(f.value)}` : f.done ? "gotovo" : f.made ? "F(0) je izračunato" : "prvi prolaz", 16));
      return [...m, ...results(a, 216, f.made, f.best, f.done), ...(f.answer != null ? [middle("ans", 330, `odgovor: ${show(f.answer)}`, 18)] : [])];
    },
    article: [
      ["Ideja", `
        <p>Umesto da se svaki F računa, računa se samo <b>razlika</b> između dva susedna. To je ${concept("klizni-prozor", "klizni prozor")} od n članova koji ide ukrug. Izvođenje je u sceni <a href="#zadatak">„Zadatak“</a>: svi dobijaju +1, a onaj koji sa kraja pređe na početak gubi n.</p>
        <p class="note">F(k) = F(k − 1) + zbir − n · nums[n − k]</p>`],
      ["Koji broj je poslednji", `
        <p>Pre prvog koraka je na kraju poslednji broj niza. Posle njega je tu pretposlednji, pa onaj pre njega. Zato drugi prolaz ide otpozadi. Broj sa mesta 0 ostaje neiskorišćen: korak sa njim bi bio n-ti, a posle n koraka niz je opet početni.</p>`],
      ["Zašto je tačno", `
        <p>F(0) je izračunat po definiciji. Ako je F(k − 1) tačan, formula dodaje tačno ono što se jednim korakom promenilo, pa je tačan i F(k). Tako su redom tačne sve vrednosti, a najveća od njih je odgovor.</p>`],
      ["Isto bez hodanja kroz rotacije", `
        <p>Kad se koraci saberu, dobije se svaka rotacija direktno. Neka niz posle okretanja počinje brojem sa mesta c, i neka je P zbir prvih c brojeva. Tada je</p>
        <p class="note">F = F(0) + n · P − c · zbir</p>
        <p>To može da se vidi i na crtežu ${concept("prefiksni-zbirovi", "prefiksnih zbirova")}. Povuče se prava od početka do kraja krive, pa se traži mesto gde je kriva najviše iznad nje. Tu treba preseći niz. Račun je isti, samo drugačije grupisan, pa nema svoju scenu. U testovima služi kao provera za najduže nizove.</p>`],
      ["Negativni brojevi i jedan element", `
        <p>Formula ne pretpostavlja znak. Kad je poslednji broj negativan, oduzimanje negativnog povećava vrednost, i to je tačno: takav broj je bolje da stoji na mestu 0. Kad je n = 1, isečak <code>nums[1..]</code> je prazan i ostaje F(0) = 0.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: dva prolaza, 2n − 1 množenje. <b>Memorija, O(1)</b>: četiri broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>nums[1..].iter().rev()</code> ide od poslednjeg do drugog broja. Za niz od jednog broja <code>1..</code> je ispravan, prazan opseg. Za prazan niz bi prekinuo program, ali zadatak garantuje bar jedan broj. Vidi ${concept("rev", "rev")}.</li>
        <li>I <code>n</code> je odmah <code>i64</code>, da se u svakom koraku ne pretvara ponovo.</li>
        <li><code>best as i32</code> na kraju je bezbedno samo zato što zadatak garantuje da odgovor staje. Bez te garancije bi išlo <code>i32::try_from</code>.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 396, title: "Rotate Function", difficulty: "Srednje", url: "https://leetcode.com/problems/rotate-function/",
    meta: {
      date: "2026-12-30",
      card: "zbir-dela-niza",
      summary: "Najveći zbir proizvoda mesta i broja, među svim rotacijama niza.",
      topics: ["Array", "Math"],
      techniques: ["Brute force", "Sliding window"],
      structures: ["Vec"],
      rust: ["enumerate", "i64::from", "i32::MIN and i32::MAX", "rev", "Slice"],
    },
    input: {
      fields: [{ id: "a", label: "nums", size: 30 }],
      presets: [
        { label: "Prva rotacija nije najbolja", values: { a: "3, -2, 5, 1, -4" } },
        { label: "LeetCode 1", values: { a: "4, 3, 2, 6" } },
        { label: "LeetCode 2: jedan broj", values: { a: "100" } },
        { label: "Svi negativni", values: { a: "-3, -5, -4" } },
        { label: "Najbolja je poslednja", values: { a: "9, 1, 1, 2" } },
        { label: "Svi isti", values: { a: "2, 2, 2, 2" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`nums: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 100)) throw new Error("nums: brojevi su celi, od −100 do 100.");
        return { a: items.map((s) => Number(s) || 0) };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), limit = 1 + pick(100);
        return { a: range(1 + pick(MAX_N)).map(() => pick(2 * limit + 1) - limit) };
      },
      /** Nezavisno od scena: niz se stvarno okreće, pa se sabira po definiciji. */
      valid({ a }, ans) {
        let now = [...a], best = -Infinity;
        for (let k = 0; k < a.length; k++) { best = Math.max(best, now.reduce((s, x, i) => s + i * x, 0)); now = [now.at(-1), ...now.slice(0, -1)]; }
        return ans === best;
      },
    },
    scenes: [task, brute, diff],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajni brojevi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz slučajnih brojeva od −100 do 100, a u vreme ulazi i njegovo oslobađanje. Gruba sila za 100.000 brojeva nije merena.",
      verdictTitle: "Izabrano: razlika susednih rotacija",
      verdict(bench, num) {
        const at = (n) => bench.random.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const loses = bench.random.filter((r) => r.brute_force != null && r.brute_force < r.difference * 0.95).map((r) => `n = ${num(r.n)}: ${t(r.brute_force)} prema ${t(r.difference)}`);
        return `<p>Bolja složenost, O(n) prema O(n²), bez dodatne memorije. Za 100.000 brojeva mu treba ${t(at(100000).difference)}.</p>
        <ul><li><b>Zašto ne gruba sila:</b> za 1.000 brojeva ${t(at(1000).brute_force)} prema ${t(at(1000).difference)}, a za 10.000 ${t(at(10000).brute_force)} prema ${t(at(10000).difference)}, ${x(at(10000).brute_force, at(10000).difference)} puta duže. Za najveće dozvoljeno n bi to bilo još oko sto puta više, dakle desetak sekundi.</li>
        <li><b>Na malim nizovima</b> je razlika mala: za jedan broj ${t(at(1).brute_force)} prema ${t(at(1).difference)}, za tri ${t(at(3).brute_force)} prema ${t(at(3).difference)}, za deset ${t(at(10).brute_force)} prema ${t(at(10).difference)}.</li>
        <li><b>Gde izabrano gubi</b> preko 5 %: ${loses.length ? `${loses.join("; ")}.` : "na merenim veličinama nigde, ni za jedan jedini broj. Oba rešenja tada rade isto, jedan prolaz."}</li></ul>`;
      },
      article: [
        ["Zašto samo dva rešenja", `
          <p>Vrednosti ima n, i svaka mora da se uporedi, a svaki broj mora bar jednom da se pročita. Ispod O(n) se dakle ne može. Između kvadrata i jednog prolaza nema trećeg načina koji bi bio suštinski drugačiji: svi brži postupci na kraju računaju istu razliku.</p>`],
        ["Isti oblik u programu", `
          <p>Ovo je <b>ponderisan zbir koji klizi</b>. Kad novija merenja vrede više od starijih, sa težinama 1, 2, … N, pri svakom novom merenju se sve težine smanje za jedan. Umesto novog sabiranja dovoljno je oduzeti običan zbir i dodati N puta novo merenje. Zato se uz ponderisani zbir drži i običan.</p>
          <p>Isti razlog stoji i iza formule ovde: kad se sve težine promene za isti iznos, zbir se promeni za taj iznos puta običan zbir.</p>`],
        ["Srodan zadatak", `
          <p>${problem("0189_rotate_array", "189. Rotate Array")} traži da se niz stvarno okrene. Ovde to nije potrebno: pita se samo za vrednost, a ona zavisi od mesta, koja mogu da se izračunaju. Okretanje je zato samo u glavi, i ulaz ostaje nepromenjen.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Zatvoren oblik</b>, F(0) + n · P − c · zbir. To je ista razlika, sabrana unapred. Prednost bi imao kad bi se pitalo za nekoliko određenih rotacija, a ne za sve: uz pripremljene ${concept("prefiksni-zbirovi", "prefiksne zbirove")} je svaka jedan račun.</li>
          <li><b>Niz dopisan sam na sebe</b>, pa prozor od n članova koji klizi. Rotacije se tada čitaju bez prelaska preko kraja, ali je potrebno još n mesta, a korak prozora je ista formula.</li>
          <li><b>Brza Furijeova transformacija.</b> Svih n vrednosti je kružna konvolucija niza sa 0, 1, … n − 1, pa može u O(n log n). To radi za bilo kakve težine. Ovde su težine uzastopni brojevi, i zato je dovoljan jedan prolaz.</li>
          <li><b>Račun u 32 bita.</b> Brojevi bi zauzimali upola manje, ali međurezultat može da se prelije i lažno postane najveći. Primer je u sceni „Zadatak“.</li></ul>`],
      ],
    },
  });
})();
