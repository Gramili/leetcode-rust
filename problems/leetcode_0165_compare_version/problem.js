// Compare Version Numbers: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 25, STEP = 27, Y1 = 56, Y2 = 168;
  const code = (t) => `<code>${t}</code>`;
  const q = (x) => code(`"${LC.esc(x)}"`);
  const sign = (x) => (x < 0 ? -1 : x > 0 ? 1 : 0);
  const word = (k) => `${k + 1}. reviziji`;

  // ---------- zajedničko ----------
  /** Revizije jedne verzije: mesto u tekstu, tekst i vrednost. */
  const revs = (v) => { const out = []; let a = 0; for (const p of v.split(".")) { out.push({ a, b: a + p.length, text: p, val: Number(p) }); a += p.length + 1; } return out; };
  /** Nezavisno od scena: brojevi dopunjeni nulama do iste dužine. */
  const expected = (v1, v2) => { const a = revs(v1).map((r) => r.val), b = revs(v2).map((r) => r.val); for (let k = 0; k < Math.max(a.length, b.length); k++) { const d = (a[k] ?? 0) - (b[k] ?? 0); if (d) return sign(d); } return 0; };
  /** Do koje revizije se stiže i šta je odluka; isto za sva rešenja koja idu redom. */
  const walk = (v1, v2) => { const a = revs(v1), b = revs(v2), steps = []; for (let k = 0; k < Math.max(a.length, b.length); k++) { const x = a[k]?.val ?? 0, y = b[k]?.val ?? 0; steps.push({ k, x, y, ra: a[k], rb: b[k] }); if (x !== y) return { steps, answer: x < y ? -1 : 1 }; } return { steps, answer: 0 }; };

  const n0 = (v1, v2) => Math.max(v1.length, v2.length);
  const x = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const row = (key, v, y, n, state) => [mark.text(key + "name", x(0, n) - 12, y + 24, key === "a" ? "version1" : "version2", { anchor: "end", cls: "label", size: 14 }), ...[...v].map((c, i) => mark.cell(key + i, x(i, n), y, S, 36, c, { size: 17, state: state(i) }))];
  /** Traka ispod (gore) ili iznad (dole) revizije, sa vrednošću koju je rešenje pročitalo. */
  const bar = (key, r, n, top, state, label) => {
    const y = top ? Y1 + 44 : Y2 - 8, out = [mark.link(key + "bar", x(r.a, n), y, x(r.b - 1, n) + S, y, { state })];
    if (label != null) out.push(mark.text(key + "val", (x(r.a, n) + x(r.b - 1, n) + S) / 2, top ? y + 20 : y - 9, label, { anchor: "middle", cls: "strong", size: 16 }));
    return out;
  };
  /** Revizija koje nema: prazno mesto iza kraja teksta, koje vredi nula. */
  const missing = (key, v, n, top) => mark.text(key + "miss", x(v.length, n) + 8, (top ? Y1 : Y2) + 24, "(0)", { cls: "label", size: 15 });
  /** Crtež za rešenja koja idu revizija po revizija. */
  const pairs = (f, v1, v2, label) => {
    const n = n0(v1, v2), a = revs(v1), b = revs(v2), m = [];
    const cur = f.k, inside = (r, i) => r && i >= r.a && i < r.b;
    const st = (rs) => (i) => { const k = rs.findIndex((r) => inside(r, i)); return k < 0 ? (f.done ? "dim" : "idle") : k < cur ? "seen" : k === cur ? (f.diff ? "compare" : f.same ? "found" : "active") : f.done ? "dim" : "idle"; };
    m.push(...row("a", v1, Y1, n, st(a)), ...row("b", v2, Y2, n, st(b)));
    for (let k = 0; k <= (cur ?? -1); k++) {
      const s = k < cur ? "seen" : f.diff ? "compare" : f.same ? "found" : "active";
      if (a[k]) m.push(...bar("a" + k, a[k], n, true, s, label(a[k], k, true)));
      else if (k === cur) m.push(missing("a", v1, n, true));
      if (b[k]) m.push(...bar("b" + k, b[k], n, false, s, label(b[k], k, false)));
      else if (k === cur) m.push(missing("b", v2, n, false));
    }
    return m;
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 250,
    lead: "Verzija je niz brojeva razdvojenih tačkom. Uporedi dve verzije broj po broj, sleva. Vodeće nule se ne računaju, a broja koji nedostaje vredi kao 0. Vrati -1, 0 ili 1.",
    frames({ v1, v2 }) {
      const f = [], a = revs(v1), b = revs(v2), w = walk(v1, v2), last = w.steps.at(-1);
      f.push({ say: `Svaki deo između tačaka je revizija. ${q(v1)} ima ${a.length}, a ${q(v2)} ${b.length}.` });
      const zero = [...a, ...b].find((r) => r.text.length > 1 && r.text[0] === "0");
      const textTrap = w.steps.find((s) => s.ra && s.rb && s.x !== s.y && (s.ra.text < s.rb.text) !== (s.x < s.y));
      f.push({ all: true, say: `Revizije se porede kao brojevi, ne kao tekst.${zero ? ` Zato je ${q(zero.text)} isto što i ${zero.val}.` : ""}${textTrap ? ` I zato je ${textTrap.x} > ${textTrap.y} iako je ${q(textTrap.ra.text)} ${textTrap.ra.text < textTrap.rb.text ? "manje" : "veće"} kao tekst.` : ""}` });
      if (a.length !== b.length) f.push({ all: true, short: true, say: `Kraćoj verziji nedostaju revizije. One vrede kao 0, pa je ${q("1.0")} isto što i ${q("1")}.` });
      f.push({ k: last.k, diff: w.answer !== 0, same: !w.answer, done: true, answer: w.answer, say: w.answer ? `Prva razlika je u ${word(last.k)}: ${last.x} ${w.answer < 0 ? "<" : ">"} ${last.y}. Kasnije revizije se ne gledaju, pa je odgovor ${w.answer}.` : `Sve revizije su jednake, i odgovor je 0.` });
      return f;
    },
    draw(f, { v1, v2 }) {
      const n = n0(v1, v2), a = revs(v1), b = revs(v2), m = [counter(f.done ? `odgovor: ${f.answer}` : `revizija: ${a.length} i ${b.length}`)];
      if (f.all) {
        m.push(...row("a", v1, Y1, n, (i) => (v1[i] === "." ? "ghost" : "idle")), ...row("b", v2, Y2, n, (i) => (v2[i] === "." ? "ghost" : "idle")));
        a.forEach((r, k) => m.push(...bar("a" + k, r, n, true, "active", r.val)));
        b.forEach((r, k) => m.push(...bar("b" + k, r, n, false, "active", r.val)));
        if (f.short) m.push(missing(a.length < b.length ? "a" : "b", a.length < b.length ? v1 : v2, n, a.length < b.length));
        return m;
      }
      if (f.k == null) return [...m, ...row("a", v1, Y1, n, () => "idle"), ...row("b", v2, Y2, n, () => "idle")];
      return [...m, ...pairs(f, v1, v2, (r) => r.val)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Verzije programa se zapisuju kao <code>1.2.10</code>. Redosled je: prvo se poredi prvi broj, pa ako je isti, drugi, i tako dalje. Ovo nije poređenje teksta: <code>1.10</code> je novije od <code>1.9</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Svaka verzija ima od 1 do 500 znakova</b>, samo cifre i tačke.</li>
        <li><b>Verzija je ispravna:</b> nema praznih revizija, dve tačke zaredom ni tačke na krajevima.</li>
        <li><b>Svaka revizija staje u 32-bitni ceo broj</b>, iako može da ima vodeće nule.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Poređenje teksta.</b> <code>"10" &lt; "9"</code> kao tekst, jer se gleda prvi znak.</li>
        <li><b>Vodeće nule.</b> <code>01</code> i <code>001</code> su ista revizija.</li>
        <li><b>Različit broj revizija.</b> <code>1.0</code> i <code>1</code> su jednake, a <code>1.0.1</code> je veća od <code>1</code>. Ko stane na kraju kraće verzije, pogreši.</li></ul>`],
      ["Šta ovde može da se uporedi", `
        <p>Sva rešenja su linearna. Razlikuju se po tome da li prave spisak, da li koriste gotovo pretvaranje teksta u broj, i da li broj uopšte računaju.</p>`],
    ],
  };

  // ---------- 1. vektori ----------
  const VA = 232, VB = 280, VW = 46;
  const collect = {
    id: "vektori", tab: "1. Vektori", name: "Vektori brojeva", file: "split_collect", title: "Obe verzije u vektor, skini nule, uporedi vektore", height: 330,
    time: "O(n)", space: "O(n)",
    lead: "Svaka verzija se podeli na tačkama, delovi postanu brojevi i stanu u vektor. Nule sa kraja se skinu, a zatim se vektori uporede onako kako ih Rust poredi sam: element po element.",
    pro: "Najkraći kod: sva pravila rešava biblioteka", con: "Pravi dva vektora i pročita obe verzije do kraja, i kad je razlika u prvoj reviziji",
    why: [["Prednost", "Poređenje vektora je već leksikografsko, pa se ne piše nijedna petlja poređenja."], ["Mana", "Dva zauzimanja memorije po pozivu."]],
    frames({ v1, v2 }) {
      const f = [], a = revs(v1).map((r) => r.val), b = revs(v2).map((r) => r.val);
      f.push({ va: a.length, hl: ["let numbers = version.split('.').map(|part| part.parse().unwrap());"], say: `${code("split('.')")} deli ${q(v1)} na ${a.length} ${a.length === 1 ? "deo" : "dela"}, a ${code("parse")} svaki pretvara u broj. Vodeće nule pri tome nestaju same: ${code('"02".parse()')} je 2.` });
      let ta = a.length;
      while (ta > 0 && a[ta - 1] === 0) { ta--; f.push({ va: a.length, ta, hl: ["parts.pop();"], say: `Na kraju je 0. Nula na kraju ne menja verziju, pa se skida. Bez toga bi [1, 0] bilo veće od [1], jer je duže.` }); }
      f.push({ va: a.length, ta, vb: b.length, hl: ["let mut parts: Vec<u32> = numbers.collect();"], say: `Isto za ${q(v2)}: vektor od ${b.length} ${b.length === 1 ? "broja" : "brojeva"}.` });
      let tb = b.length;
      while (tb > 0 && b[tb - 1] === 0) { tb--; f.push({ va: a.length, ta, vb: b.length, tb, hl: ["parts.pop();"], say: "I ovde se skida nula sa kraja." }); }
      const A = a.slice(0, ta), B = b.slice(0, tb);
      let k = 0;
      while (k < A.length && k < B.length && A[k] === B[k]) { f.push({ va: a.length, ta, vb: b.length, tb, k, eq: true, hl: ["match revisions(&version1).cmp(&revisions(&version2)) {"], say: k === 0 ? `${code("cmp")} nad vektorima poredi element po element, kao reči u rečniku. Prvi: ${A[0]} i ${B[0]}, isti.` : `${A[k]} i ${B[k]}, isti.` }); k++; }
      const ans = k < A.length && k < B.length ? sign(A[k] - B[k]) : sign(A.length - B.length);
      const hl = ans < 0 ? "Ordering::Less => -1," : ans > 0 ? "Ordering::Greater => 1," : "Ordering::Equal => 0,";
      f.push({ va: a.length, ta, vb: b.length, tb, k, done: true, answer: ans, hl: [hl], say: k < A.length && k < B.length ? `${A[k]} ${ans < 0 ? "<" : ">"} ${B[k]}, pa je ceo vektor ${ans < 0 ? "manji" : "veći"} i odgovor je ${ans}.` : A.length === B.length ? `Vektori su isti, pa su i verzije iste: 0.` : `Kraći vektor je početak dužeg, pa je kraći manji. Odgovor je ${ans}. Zato su nule morale da se skinu: ono što preostane iza je sigurno veće od nule.` });
      return f;
    },
    draw(f, { v1, v2 }) {
      const n = n0(v1, v2), a = revs(v1), b = revs(v2), m = [counter(f.done ? `odgovor: ${f.answer}` : f.k != null ? `poređenje, mesto ${f.k}` : "pretvaranje")];
      m.push(...row("a", v1, Y1, n, (i) => (f.vb == null ? "active" : "seen")), ...row("b", v2, Y2 - 40, n, (i) => (f.vb != null && f.k == null ? "active" : f.vb != null ? "seen" : "idle")));
      const vec = (key, list, y, len, trim) => {
        const out = [mark.text(key + "lab", 24, y + 24, key === "va" ? "revisions(version1)" : "revisions(version2)", { cls: "label", size: 13 })];
        const left = (W - list.length * (VW + 6)) / 2 + 60;
        list.forEach((r, k) => out.push(mark.cell(key + k, left + k * (VW + 6), y, VW, 34, r.val, { size: 16, state: k >= (trim ?? len) ? "ghost" : f.k == null ? "idle" : k < f.k || (f.eq && k === f.k) ? "found" : k === f.k ? "compare" : f.done ? "dim" : "idle" })));
        return out;
      };
      if (f.va != null) m.push(...vec("va", a, VA, f.va, f.ta));
      if (f.vb != null) m.push(...vec("vb", b, VB, f.vb, f.tb));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Pravila zadatka su tačno pravila poređenja vektora brojeva, uz jednu dopunu: nule na kraju se ne računaju. Kad se verzije prevedu u vektore i nule skinu, ostatak radi <code>Ord</code> za <code>Vec</code>.</p>`],
      ["Zašto skidanje nula", `
        <p>Rust poredi vektore element po element, a kad je jedan početak drugog, kraći je manji. To je skoro pravilo zadatka, osim što zadatak kaže da revizija koje nema vredi 0. Posle skidanja nula sa kraja, sve što duži vektor ima viška je bar jedna revizija veća od nule, pa je on zaista veći.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n),</b> ali uvek za obe verzije cele, i kad je razlika u prvoj reviziji. U merenju je uglavnom najsporije: za verzije od 500 znakova oko 5 µs, četiri do osam puta duže od izabranog.</p>
        <p><b>Memorija, O(n),</b> dva vektora po četiri bajta za svaku reviziju.</p>`],
      ["Zamke", `
        <ul><li><code>parse().unwrap()</code> pada na reviziji koja ne staje u <code>u32</code>. Zadatak to isključuje, ali stvarne verzije (datumi kao <code>20261217</code>) se približe granici.</li>
        <li>Skidanje nula mora da bude <code>while</code>, ne <code>if</code>: <code>1.0.0</code> ima dve.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>parts.last() == Some(&amp;0)</code> poredi <code>Option&lt;&amp;u32&gt;</code> bez raspakivanja.</li>
        <li><code>Ordering</code> ima vrednosti -1, 0 i 1, pa bi radilo i <code>as i32</code>; <code>match</code> je ovde samo jasniji.</li></ul>`],
    ],
  };

  // ---------- 2. iteratori ----------
  const lazy = {
    id: "iteratori", tab: "2. Dva iteratora", name: "Dva iteratora", file: "split_lazy", title: "Revizija po revizija, bez spiska", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Dva iteratora podele verzije na tačkama, ali deo po deo, kad se zatraži. Iz oba se uzme po revizija, pretvori u broj i uporedi. Iterator koji se ranije završi daje nule.",
    pro: "Staje na prvoj razlici i ništa ne zauzima", con: "Svako pretvaranje teksta u broj proverava znak, preliv i greške, i to košta",
    why: [["Prednost", "Isti kod kao sa vektorima, ali bez spiska."], ["Mana", "Ugrađeni parse je opšti, pa je sporiji od ručnog sabiranja cifara."]],
    frames({ v1, v2 }) {
      const f = [], w = walk(v1, v2);
      w.steps.forEach((s, i) => {
        const last = i === w.steps.length - 1 && w.answer !== 0;
        f.push({ k: s.k, diff: last, same: !last, hl: [i === 0 ? "let (a, b) = (left.next(), right.next());" : "match number(a).cmp(&number(b)) {"], say: `${i === 0 ? `${code("next")} iz oba iteratora daje prvi deo. ` : ""}${s.ra ? q(s.ra.text) : `${code("None")} (prva verzija je gotova)`} i ${s.rb ? q(s.rb.text) : `${code("None")} (druga verzija je gotova)`}: ${s.x} i ${s.y}. ${last ? `Razlikuju se, pa je ovo odluka.` : !s.ra || !s.rb ? "Revizija koje nema vredi 0." : "Isti, ide se dalje."}` });
      });
      if (w.answer) f.push({ k: w.steps.at(-1).k, diff: true, done: true, answer: w.answer, hl: [w.answer < 0 ? "Ordering::Less => return -1," : "Ordering::Greater => return 1,"], say: `${w.steps.at(-1).x} ${w.answer < 0 ? "<" : ">"} ${w.steps.at(-1).y}, pa je odgovor ${w.answer}. Ostatak teksta se nije ni delio.` });
      else f.push({ k: w.steps.length, done: true, answer: 0, hl: ["return 0;"], say: "Oba iteratora vraćaju None. Sve revizije su bile jednake, pa je odgovor 0." });
      return f;
    },
    draw(f, { v1, v2 }) { return [counter(f.done ? `odgovor: ${f.answer}` : `revizija ${f.k + 1}`), ...pairs(f, v1, v2, (r) => r.val)]; },
    article: [
      ["Ideja", `
        <p>Spisak revizija nije potreban: odluka se donosi na prvoj razlici. <code>split</code> vraća lenj iterator koji deli tek kad se zatraži sledeći deo, pa se tekst čita samo do odluke.</p>`],
      ["Kako se rešava različita dužina", `
        <p>Petlja traje dok bar jedan iterator ima delova. Kad jedan vrati <code>None</code>, <code>map_or(0, ...)</code> ga pretvori u nulu, i poređenje ide dalje kao da je verzija dopunjena nulama. Nule se ne skidaju, nego dodaju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, a često manje, jer se staje na razlici. <b>Memorija, O(1).</b></p>
        <p>U merenju je brže od vektora kad je razlika negde u sredini, a kad su verzije jednake je samo malo brže, a sa dopunskim nulama isto brzo: tada i ono čita sve. Najveći deo vremena odlazi na <code>parse</code>.</p>`],
      ["Zašto je parse skup", `
        <p><code>str::parse::&lt;u32&gt;</code> proverava da li je tekst prazan, da li počinje znakom, da li je svaki znak cifra i da li se broj prelio. Ovde su sve te provere već garantovane zadatkom, ali biblioteka to ne zna.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>fn number</code> je unutar glavne funkcije, da bi kopiranje na LeetCode radilo.</li>
        <li><code>loop</code> sa <code>return</code> iz grana je ovde prirodniji od <code>while</code>, jer se uslov kraja zna tek posle dva poziva <code>next</code>.</li></ul>`],
    ],
  };

  // ---------- 3. kao tekst ----------
  const text = {
    id: "kao_tekst", tab: "3. Kao tekst", name: "Poređenje teksta", file: "text_compare", title: "Bez vodećih nula: prvo dužina, pa tekst", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Broj se ne računa. Posle skidanja vodećih nula, broj sa više cifara je veći. Kad su iste dužine, redosled teksta je isti kao redosled brojeva.",
    pro: "Radi za revizije proizvoljne dužine, bez preliva", con: "Skidanje nula i dva poređenja po reviziji, pa nije brže od računanja broja",
    why: [["Prednost", "Jedino rešenje kome ne smeta revizija od 30 cifara."], ["Mana", "U merenju dva do šest puta sporije od ručnog čitanja cifara; za 500 znakova četiri do šest."]],
    frames({ v1, v2 }) {
      const f = [], w = walk(v1, v2);
      const z = (r) => (r ? r.text.replace(/^0+/, "") : "");
      w.steps.forEach((s, i) => {
        const a = z(s.ra), b = z(s.rb), last = i === w.steps.length - 1 && w.answer !== 0, byLen = a.length !== b.length;
        f.push({ k: s.k, diff: last, same: !last, hl: [i === 0 ? `part.unwrap_or("").trim_start_matches('0')` : "match a.len().cmp(&b.len()).then_with(|| a.cmp(b)) {"], say: `${i === 0 ? "Vodeće nule se skidaju, pa ostaju samo značajne cifre. " : ""}${q(a)} i ${q(b)}${!s.ra || !s.rb ? " (revizija koje nema je prazan tekst)" : ""}. ${byLen ? `Dužine su ${a.length} i ${b.length}: duži zapis je veći broj, i tekst se ni ne gleda.` : a === b ? "Isti tekst, isti broj." : `Ista dužina, pa odlučuje prvi različit znak: ${a < b ? "prvi" : "drugi"} je manji.`}` });
      });
      if (w.answer) f.push({ k: w.steps.at(-1).k, diff: true, done: true, answer: w.answer, hl: [w.answer < 0 ? "Ordering::Less => return -1," : "Ordering::Greater => return 1,"], say: `Odgovor je ${w.answer}. Ni jedan broj nije izračunat.` });
      else f.push({ k: w.steps.length, done: true, answer: 0, hl: ["return 0;"], say: "Sve revizije su iste, odgovor je 0." });
      return f;
    },
    draw(f, { v1, v2 }) { return [counter(f.done ? `odgovor: ${f.answer}` : `revizija ${f.k + 1}`), ...pairs(f, v1, v2, (r) => `"${r.text.replace(/^0+/, "")}"`)]; },
    article: [
      ["Ideja", `
        <p>Za brojeve bez vodećih nula važi: više cifara znači veći broj, a pri istom broju cifara redosled je isti kao kod teksta (<a href="../../concepts/leksikografski-poredak.html">leksikografski</a>). Tako se porede brojevi bilo koje dužine, bez ijednog računanja.</p>`],
      ["Zašto je tačno", `
        <p>Broj sa k cifara bez vodeće nule je između 10<sup>k−1</sup> i 10<sup>k</sup> − 1, pa je svaki takav manji od svakog sa k + 1 cifara. Pri istoj dužini, prvi različit znak je i prva različita cifra, a ona odlučuje jer vredi više od svih desno od nje.</p>`],
      ["Zamka: nula", `
        <p><code>"000"</code> posle skidanja nula postaje prazan tekst. To je ispravno: prazan tekst je najkraći, kao što je nula najmanja, i isti je kao prazan tekst revizije koje nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n), memorija O(1).</b> U merenju je otprilike isto kao rešenje sa <code>parse</code>: ono što se uštedi na računanju, potroši se na skidanje nula i dva poređenja.</p>`],
      ["Kada je ovo pravo rešenje", `
        <p>Kad revizije mogu da budu duže od 9 cifara, na primer kad se kao verzija koristi datum sa vremenom (<code>20261217153000</code>) ili heš. Rešenja sa <code>u32</code> bi tu pukla ili tiho pogrešila.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>trim_start_matches('0')</code> vraća pogled u isti tekst, bez kopiranja.</li>
        <li><code>a.len().cmp(&amp;b.len()).then_with(|| a.cmp(b))</code> spaja dva kriterijuma: drugi se računa samo kad je prvi <code>Equal</code>.</li>
        <li>Pomoćna je <code>fn digits</code>, a ne zatvaranje: zatvaranje koje vraća referencu na svoj argument ne može da opiše vezu životnih vekova.</li></ul>`],
    ],
  };

  // ---------- 4. cifra po cifra ----------
  const scan = {
    id: "cifre", tab: "4. Cifra po cifra", name: "Cifra po cifra", file: "digit_scan", best: true, technique: ["Digit by digit", "Two pointers"], title: "Dva indeksa; broj se sabira dok ne dođe tačka", height: 250,
    time: "O(n)", space: "O(1)",
    lead: "Svaka verzija ima svoj indeks. Iz svake se pročita broj do tačke (vrednost puta 10 plus cifra), brojevi se uporede, i tako dok bar jedna verzija ima još teksta.",
    pro: "Najbrže: jedno množenje i sabiranje po cifri, bez podele i provera", con: "Ručni indeksi, i oslanja se na to da revizija staje u u32",
    why: [["Zašto je izabrano", "U svim merenjima dva do pet puta brže od najbržeg od ostalih, bez memorije."], ["Zamka", "Indeks posle kraja vraća nulu, kao revizija koje nema."]],
    frames({ v1, v2 }) {
      const f = [], w = walk(v1, v2);
      w.steps.forEach((s, i) => {
        const last = i === w.steps.length - 1 && w.answer !== 0;
        const build = (r) => (r ? (r.text.length > 1 ? `${[...r.text].map((c, j) => (j ? `· 10 + ${c}` : c)).join(" ")}` : r.text) : "kraj, 0");
        f.push({ k: s.k, same: false, hl: [i === 0 ? "value = value * 10 + u32::from(version[*at] - b'0');" : "let (x, y) = (revision(a, &mut i), revision(b, &mut j));"], say: `${i === 0 ? `${code("revision")} čita cifre do tačke i od njih slaže broj: vrednost puta 10 plus nova cifra. Vodeće nule tako ostaju nula. ` : ""}Prva verzija: ${build(s.ra)} = ${s.x}. Druga: ${build(s.rb)} = ${s.y}.` });
        f.push({ k: s.k, diff: last, same: !last, hl: [last ? "return if x < y { -1 } else { 1 };" : "while i < a.len() || j < b.len() {"], say: last ? `${s.x} ${s.x < s.y ? "<" : ">"} ${s.y}: odluka.` : `${s.x} = ${s.y}. Indeksi su posle tačke, i petlja ide dalje dok bar jedna verzija ima teksta.` });
      });
      if (w.answer) f.push({ k: w.steps.at(-1).k, diff: true, done: true, answer: w.answer, hl: ["return if x < y { -1 } else { 1 };"], say: `Odgovor je ${w.answer}. Ostatak teksta se ne čita.` });
      else f.push({ k: w.steps.length, done: true, answer: 0, hl: ["while i < a.len() || j < b.len() {"], say: "Oba indeksa su prešla kraj, a sve revizije su bile iste. Odgovor je 0." });
      return f;
    },
    draw(f, { v1, v2 }) { return [counter(f.done ? `odgovor: ${f.answer}` : `revizija ${f.k + 1}`), ...pairs(f, v1, v2, (r) => r.val)]; },
    article: [
      ["Ideja", `
        <p>Sve što treba je vrednost jedne revizije iz svake verzije. Ona se dobija u istom prolazu kojim se traži tačka, <a href="../../concepts/cifra-po-cifra.html">cifru po cifru</a>: <code>value = value * 10 + cifra</code>. Ni deljenje teksta, ni proveravanje, ni spisak.</p>`],
      ["Kako se rešava različita dužina", `
        <p>Kad je indeks već iza kraja, <code>while</code> u <code>revision</code> se ne izvrši ni jednom, pa funkcija vrati 0. Petlja spolja traje dok <b>bar jedna</b> verzija ima teksta, pa se kraća sama dopunjava nulama.</p>`],
      ["Zašto se indeks pomera i posle kraja", `
        <p><code>*at += 1</code> preskače tačku. Na kraju poslednje revizije tačke nema, pa indeks ode jedno mesto iza dužine. To ne smeta: sve provere su <code>&lt;</code>, pa se iza kraja ništa ne čita.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, uz staju na prvoj razlici. <b>Memorija, O(1).</b> U merenju: za jednake verzije od 500 znakova oko 1,3 µs, prema oko 5 µs kod ostalih.</p>`],
      ["Zamke", `
        <ul><li><b>Preliv.</b> Revizija veća od <code>u32::MAX</code> bi u probnom prevodu prekinula program, a u konačnom tiho dala pogrešan broj. Zadatak to isključuje; inače je potrebno rešenje sa poređenjem teksta.</li>
        <li><b><code>i &lt; a.len() || j &lt; b.len()</code></b>, a ne <code>&amp;&amp;</code>: sa <code>&amp;&amp;</code> bi <code>1.0.1</code> i <code>1</code> bili jednaki.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>u32::from(bajt - b'0')</code> pretvara cifru u broj bez <code>as</code>.</li>
        <li>Pomoćna <code>fn revision</code> prima <code>&amp;mut usize</code>, pa pomera indeks pozivaoca. Mogla bi i da vraća par (vrednost, novi indeks).</li></ul>`],
    ],
  };

  LC.start({
    number: 165, title: "Compare Version Numbers", difficulty: "Srednje", url: "https://leetcode.com/problems/compare-version-numbers/",
    meta: {
      date: "2026-12-17",
      card: "poredjenje-verzija",
      summary: "Uporedi dve verzije oblika 1.02.3 revizija po revizija.",
      topics: ["Lexicographic order", "Strings"],
      techniques: ["Digit by digit", "Two pointers"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "Ordering", "parse", "split", "trim"],
    },
    input: {
      fields: [{ id: "v1", label: "version1", size: 18 }, { id: "v2", label: "version2", size: 18 }],
      presets: [
        { label: "Vodeća nula i 10 prema 9", values: { v1: "1.02.10", v2: "1.2.9.0" } },
        { label: "LeetCode 1", values: { v1: "1.2", v2: "1.10" } },
        { label: "LeetCode 2: vodeće nule", values: { v1: "1.01", v2: "1.001" } },
        { label: "LeetCode 3: nule na kraju", values: { v1: "1.0", v2: "1.0.0.0" } },
        { label: "Revizija posle nula", values: { v1: "1.0.0.1", v2: "1" } },
        { label: "Razlika u prvoj", values: { v1: "0.1", v2: "1.1" } },
      ],
      parse(v) {
        const clean = (s, k) => {
          const y = s.trim().replace(/^"(.*)"$/, "$1");
          if (y.length > 20) throw new Error(`${k}: za prikaz verzija sme da ima najviše 20 znakova.`);
          if (!/^\d+(\.\d+)*$/.test(y)) throw new Error(`${k}: verzija su cifre razdvojene tačkom, na primer 1.02.3.`);
          if (y.split(".").some((p) => p.replace(/^0+/, "").length > 9)) throw new Error(`${k}: revizija mora da stane u 32-bitni broj (najviše 9 značajnih cifara ovde).`);
          return y;
        };
        return { v1: clean(v.v1, "version1"), v2: clean(v.v2, "version2") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k);
        const make = () => Array.from({ length: 1 + r(4) }, () => "0".repeat(r(3) === 0 ? 1 : 0) + [0, 1, 2, 10, 9][r(5)]).join(".");
        return { v1: make(), v2: make() };
      },
      valid: ({ v1, v2 }, ans) => ans === expected(v1, v2),
    },
    scenes: [task, collect, lazy, text, scan],
    compare: {
      nLabel: "dužina verzije",
      race: [10, 100, 500],
      layouts: [["equal", "jednake verzije"], ["differ", "razlika na slučajnom mestu"], ["zeros", "druga dopunjena nulama"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji par; revizije su od 0 do 9999, ponekad sa vodećim nulama. Najveća dužina je 500, kao u zadatku. Pravljenje ulaza i oslobađanje memorije se ne mere.",
      verdictTitle: "Izabrano: cifra po cifra",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const e = at("equal", 500), d = at("differ", 500), z = at("zeros", 500);
        const loses = Object.entries(bench).flatMap(([l, rows]) => rows.filter((x) => ["split_collect", "split_lazy", "text_compare"].some((k) => x[k] < x.digit_scan * 0.97)).map((x) => `${l}, n = ${x.n}`));
        return `<p>Jedan prolaz kroz obe verzije, bez spiska i bez <code>parse</code>. Za jednake verzije od 500 znakova ${t(e.digit_scan)}.</p>
        <ul><li><b>Zašto ne dva iteratora:</b> isti put kroz tekst, ali <code>split</code> i <code>parse</code> rade opšti posao. Za 500 znakova ${t(e.split_lazy)}, ${v(e.split_lazy / e.digit_scan)} puta duže.</li>
        <li><b>Zašto ne poređenje teksta:</b> otprilike isto kao iteratori, ${t(e.text_compare)}. Vredi tek kad revizija ne staje u broj.</li>
        <li><b>Zašto ne vektori:</b> pravi dva spiska i uvek čita sve. Sa razlikom na slučajnom mestu ${t(d.split_collect)}, prema ${t(d.digit_scan)}, ${v(d.split_collect / d.digit_scan)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % na: ${loses.join("; ")}.` : `nigde. Ni kad je druga verzija dopunjena nulama: ${t(z.digit_scan)} prema ${t(Math.min(z.split_collect, z.split_lazy, z.text_compare))} kod najbržeg od ostalih.`}</li></ul>`;
      },
      article: [
        ["Sva su O(n), a razlika je u radu po znaku", `
          <p>Rešenja čitaju isti tekst. Izabrano po cifri radi jedno množenje i sabiranje. Ostala uz to traže tačku posebnim prolazom (<code>split</code>), proveravaju svaki znak (<code>parse</code>) ili skidaju nule i porede dvaput.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Prave verzije programa</b> (semver <code>1.4.0-beta.2+build</code>) imaju pravila za oznake iza crtice. Za njih postoji gotova biblioteka <code>semver</code> (nije merena ovde).</li>
          <li><b>Samo brojevi sa tačkama, mnogo poređenja</b> (sortiranje spiska izdanja): pretvori svaku verziju jednom u vektor brojeva bez nula na kraju, pa sortiraj vektore. Pretvaranje se plaća jednom, a ne pri svakom poređenju.</li>
          <li><b>Jedno poređenje:</b> cifra po cifra.</li>
          <li><b>Revizije mogu biti duge:</b> poređenje teksta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b><code>zip</code> sa dopunom</b> (<code>chain(repeat(0))</code>). Isto što i dva iteratora, samo drugačije napisano.</li>
          <li><b>Dopuna kraće verzije nulama u tekstu, pa poređenje.</b> Pravi nove tekstove i i dalje mora da poravna revizije.</li>
          <li><b>Rekurzija po revizijama.</b> Ista petlja, sa dubinom steka umesto brojača.</li></ul>`],
      ],
    },
  });
})();
