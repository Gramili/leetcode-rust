// K-th Smallest in Lexicographical Order: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 99999;

  // ---------- račun ----------
  /** Redovi grane broja x: na svakom nivou od, do (uključivo) i koliko ih ne prelazi n. */
  const levels = (x, n) => { const out = []; for (let a = x, b = x + 1; a <= n; a *= 10, b *= 10) out.push({ from: a, to: Math.min(b - 1, n), cut: b - 1 > n, many: Math.min(b, n + 1) - a }); return out; };
  const size = (x, n) => levels(x, n).reduce((sum, l) => sum + l.many, 0);
  const next = (x, n) => { if (x * 10 <= n) return x * 10; while (x % 10 === 9 || x === n) x = Math.floor(x / 10); return x + 1; };
  const kth = (n, k) => { let x = 1, left = k - 1; while (left > 0) { const c = size(x, n); if (c <= left) { left -= c; x++; } else { left--; x *= 10; } } return x; };
  const path = (x) => [...String(x)].map((_, i, a) => Number(a.slice(0, i + 1).join("")));
  const firstOf = (x) => Math.floor(x / 10) * 10 || 1;
  /** Braća broja x: isti početak, druga poslednja cifra. */
  const siblings = (x) => { const a = firstOf(x); return range(a === 1 ? 9 : 10).map((i) => a + i); };
  const final = (x, k) => `Odgovor je <b>${x}</b>, broj na mestu ${k}.`;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const head = (t) => label("head", W / 2, 22, t, { anchor: "middle" });
  /** Red braće, sa veličinom grane ispod broja kad je `known(v)`. Kolona je poslednja cifra. */
  const row = (x, n, y, look, known = () => false) => siblings(x).map((v) => mark.cell("b" + v, 32 + (v % 10) * 70, y, 64, 34, v, { size: 15, state: v > n ? "ghost" : look(v), sub: v <= n && known(v) ? String(size(v, n)) : "" }));
  /** Tabela nivoa jedne grane: od, do, koliko. */
  const table = (x, n, y) => levels(x, n).flatMap((l, i) => [
    label("lv" + i, 60, y + i * 34 + 19, i ? `još ${i} ${plural(i, "cifra", "cifre", "cifara")}` : "samo taj broj"),
    mark.cell("lf" + i, 220, y + i * 34, 90, 28, l.from, { size: 14 }), label("ld" + i, 332, y + i * 34 + 19, "do", { anchor: "middle" }),
    mark.cell("lt" + i, 354, y + i * 34, 90, 28, l.to, { size: 14, state: l.cut ? "compare" : "idle" }),
    mark.cell("lm" + i, 500, y + i * 34, 90, 28, l.many, { size: 14, state: "active" })]);
  const COLS = 20;
  const grid = (values, y, look) => values.map((v, i) => mark.cell("o" + v, 20 + (i % COLS) * 36, y + Math.floor(i / COLS) * 30, 33, 26, v, { size: String(v).length > 4 ? 10 : 12, state: look(v, i) }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko brojeva stoji između 1 i 2", height: 330,
    lead: "Brojevi od 1 do n su poređani kao reči u rečniku. Traži se samo onaj na k-tom mestu. Pošto je n do milijardu, redosled ne može da se ispiše.",
    frames({ n, k }) {
      const f = [], shown = [1], ans = kth(n, k), nine = range(9).map((i) => i + 1).filter((v) => v <= n);
      while (shown.length < Math.min(n, 60)) shown.push(next(shown.at(-1), n));
      f.push({ view: "order", shown, head: `${numbers(n)}, poređano kao u rečniku`, say: `Odlučuje prva cifra koja se razlikuje, a kraći broj je ispred dužeg koji njime počinje.${n >= 10 ? " Zato iza 1 dolazi 10, a ne 2." : ""}${n > 60 ? " Na slici je samo prvih 60." : ""} Traži se broj na mestu ${k}, brojano od jedan.` });
      f.push({ view: "branch", x: 1, head: "grana broja 1: svi koji počinju jedinicom", say: `Od broja 1 do broja 2 u tom redosledu stoje tačno brojevi koji <b>počinju jedinicom</b>. Ne moraju da se nabroje. Sa istim brojem cifara idu jedan za drugim${n >= 10 ? ": 1, zatim od 10 do 19, zatim od 100 do 199, i tako dalje" : ""}. Ovde ih je ${size(1, n)}.` });
      const cut = nine.find((v) => v > 1 && levels(v, n).some((l) => l.cut));
      if (cut) f.push({ view: "branch", x: cut, head: `grana broja ${cut}: poslednji red je presečen`, say: `Kod broja ${cut} bi poslednji red išao i dalje, ali se kod n = ${n} prekida. Zato se kraj svakog reda ograniči sa n. Ukupno: ${levels(cut, n).map((l) => l.many).join(" + ")} = ${size(cut, n)}.` });
      f.push({ view: "nine", head: "veličine grana prve cifre", say: `Tako se za svaku prvu cifru zna koliko brojeva nosi. Zbir je ${n}, jer svaki broj ima tačno jednu prvu cifru. Sabiranjem sleva se vidi u kojoj je grani mesto ${k}, a ostale mogu da se <b>preskoče</b>.` });
      const top = path(ans)[0], before = range(top - 1).reduce((sum, i) => sum + size(i + 1, n), 0);
      f.push({ view: "nine", top, head: `mesto ${k} je u grani broja ${top}`, say: `${before ? `Pre grane broja ${top} je ${numbers(before)}` : `Grana broja ${top} je prva`}, a sa njom ${before + size(top, n)}. Mesto ${k} je zato u njoj, i to ${k - before}. po redu. Isto pitanje se zatim postavlja unutar grane.` });
      f.push({ view: "done", ans, head: "put kroz stablo cifara", answer: ans, say: `${final(ans, k)}${ans > 9 ? ` Do njega vodi put ${path(ans).join(", ")}: svaki sledeći je za jednu cifru duži.` : ""}` });
      return f;
    },
    draw(f, { n, k }) {
      if (f.view === "order") return [head(f.head), ...grid(f.shown, 60, (v, i) => (i === k - 1 ? "active" : String(v)[0] === "1" ? "seen" : "idle")), center("c", 190, k <= f.shown.length ? `mesto ${k} je plavo` : `mesto ${k} je dalje, van slike`, { size: 15 })];
      if (f.view === "branch") return [head(f.head), ...table(f.x, n, 60), center("c", 270, `${levels(f.x, n).map((l) => l.many).join(" + ")}${levels(f.x, n).length > 1 ? ` = ${size(f.x, n)}` : ""}`)];
      if (f.view === "nine") return [head(f.head), ...row(1, n, 70, (v) => (f.top == null ? "idle" : v === f.top ? "found" : v < f.top ? "seen" : "dim"), () => true), label("n", W / 2, 158, "ispod svakog: koliko brojeva počinje njime", { anchor: "middle" }), ...(f.top == null ? [] : [center("c", 210, `mesto ${k}: grana broja ${f.top}`)])];
      const p = path(f.ans);
      return [head(f.head), ...p.flatMap((v, i) => [mark.cell("p" + i, 60 + i * 130, 80, 80, 40, v, { size: 17, state: i === p.length - 1 ? "found" : "seen" }), ...(i ? [mark.link("pk" + i, 60 + (i - 1) * 130 + 82, 100, 60 + i * 130 - 3, 100, { arrow: true })] : [])]), center("c", 190, `mesto ${k} od ${n}: ${f.ans}`)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("n = 13")} redosled je ${code("1, 10, 11, 12, 13, 2, 3, …")}, pa je za ${code("k = 2")} odgovor 10. Isti redosled ceo ispisuje zadatak ${problem("0386", "lexicographical_numbers", "Lexicographical Numbers")}. Ovde se traži samo jedan njegov član.</p>`],
      ["Grana broja", `
        <p>Zamisli stablo u kom su ispod broja x svi brojevi nastali dopisivanjem jedne cifre: od 10x do 10x + 9. To je ${concept("trie", "prefiksno stablo")} zapisa, kao u zadatku ${problem("0208", "implement_trie", "Implement Trie")}, ali se ne pravi. Brojeve koji počinju sa x zovemo <b>granom</b> broja x. ${concept("leksikografski-poredak", "Leksikografski poredak")} je obilazak tog stabla: broj, pa cela njegova grana, pa sledeći brat.</p>`],
      ["Dokaz: brojanje između x i x + 1", `
        <p>Neka x i x + 1 imaju isti broj cifara. Tvrdnja: u rečničkom redosledu, od x do pred x + 1, stoji tačno grana broja x.</p>
        <ul><li><b>Svaki broj grane je tu.</b> Počinje ciframa broja x, pa nije ispred x. Od x + 1 se razlikuje najkasnije na poslednjoj od tih cifara, i tu je manji.</li>
        <li><b>Niko drugi nije tu.</b> Uzmi broj y koji ne počinje sa x. Ako se od x razlikuje na nekom mestu, ta razlika ga stavlja ispred x, ili iza cele grane. A ako je y početak broja x, kraći je, pa je ispred.</li></ul>
        <p>Koliko grana ima brojeva sa j cifara više? Broj y je takav tačno kad je y podeljeno sa 10ʲ, bez ostatka, jednako x. To su svi od ${code("x · 10ʲ")} do ${code("(x + 1) · 10ʲ − 1")}, i idu jedan za drugim. Kad se odseku oni veći od n, ostaje:</p>
        <pre>min(n + 1, (x + 1) · 10ʲ) − x · 10ʲ     dok je x · 10ʲ ≤ n</pre>
        <p>Zbir po svim j je veličina grane. Kad x + 1 ima cifru više, na primer 10 iza 9, formula i dalje radi: ${code("x + 1")} je u njoj samo granica opsega, a ne broj koji se traži u redosledu.</p>`],
      ["Zamka: množenje sa 10 izlazi iz opsega", `
        <p>n je do 1.000.000.000, i to staje u ${code("i32")}, čija je granica 2.147.483.647. Ali granice opsega se množe sa 10 dok ne pređu n. Od 500.000.000 tako nastaje pet milijardi, a to ne staje ni u ${code("i32")} ni u ${code("u32")}. U razvojnom izdanju program tada prekine rad. U optimizovanom od te vrednosti ostane 705.032.704. To je opet manje od milijarde, pa petlja nastavi i broji pogrešno. Rešenja: računati u ${code("i64")}, ili umesto ${code("x * 10 <= n")} pitati ${code("x <= n / 10")}.</p>`],
      ["Šta zadatak garantuje", `
        <p>1 ≤ k ≤ n ≤ 10⁹. Traženi broj zato uvek postoji. Mesta se broje od jedan, pa je za k = 1 odgovor uvek 1.</p>`],
    ],
  };

  // ---------- 1. redom ----------
  const TX = (d) => 122 + d * 62, TY = (level) => 40 + level * 54;
  const walk = {
    id: "redom", tab: "1. Redom", name: "Redom do k-tog", file: "walk", technique: ["Simulation", "Tree traversal"], title: "Iz svakog broja izračunaj sledeći", height: 350,
    time: "O(k)", space: "O(1)",
    lead: "Sledeći broj u rečničkom redosledu može da se izračuna iz prethodnog. Kreće se od 1 i to se ponovi k − 1 puta.",
    pro: "Kratko, bez brojanja grana; za k do 10 i n od 100 naviše najbrže od tri", con: "Za k od pola milijarde je to pola milijarde koraka",
    why: [["Prednost", "Ne zavisi od n, nego samo od k."], ["Mana", "Prođe kroz svaki broj ispred traženog, iako ga nijedan ne zanima."]],
    frames({ n, k }) {
      const f = [], total = k - 1, told = {};
      let x = 1, at = 1;
      f.push({ x, at, hl: ["let mut x = 1;"], say: `Na mestu 1 je uvek broj 1. Do mesta ${k} ${total ? `treba još ${steps(total)}` : "nema nijednog koraka"}.` });
      const FIRST = 14, LAST = 4;
      while (at < k) {
        if (at === FIRST + 1 && k - at > LAST + 1) {
          const jump = k - LAST - at;
          x = kth(n, k - LAST); at = k - LAST;
          f.push({ x, at, hl: ["for _ in 1..k {"], say: `Isto tako još ${steps(jump)}, ovde u jednom kadru, a program ih radi jedan po jedan. Stiglo se do mesta ${at}, na broj ${x}.` });
          continue;
        }
        const old = x; let up = 0, c = x;
        x = next(old, n); at++;
        if (old * 10 > n) while (c % 10 === 9 || c === n) { c = Math.floor(c / 10); up++; }
        f.push({ x, at, old, hl: old * 10 <= n ? ["x *= 10;"] : up ? ["while x % 10 == 9 || x == n {", "x += 1;"] : ["x += 1;"],
          say: old * 10 <= n ? `${told.down ? "" : `Broj ${old} ima nastavke, jer ${old * 10} nije veće od n. `}Naniže: posle ${old} dolazi ${x}, na mestu ${at}.`
            : up ? `${old} ${old === n && old % 10 !== 9 ? "je samo n, pa iza njega nema brata" : "se završava devetkom"}. ${up === 1 ? "Skida se poslednja cifra" : `Skidaju se ${up} cifre`}, ostaje ${c}, a njegov brat je ${x}. To je mesto ${at}.`
            : `${told.side ? "" : `Broj ${old} nema nastavke, pa se ide u stranu. `}Mesto ${at}: broj ${x}.` });
        told[old * 10 <= n ? "down" : "side"] = true;
      }
      f.push({ x, at, done: true, answer: x, hl: ["pub fn find_kth_number"], say: `${final(x, k)} Do njega je bilo ${steps(total)}.` });
      return f;
    },
    draw(f, { n, k }) {
      const p = path(f.x), out = [];
      p.forEach((on, level) => {
        out.push(label("tl" + level, 12, TY(level) + 20, level ? `počinju sa ${Math.floor(on / 10)}` : "jedna cifra", { size: 13 }));
        for (const v of siblings(on)) out.push(mark.cell("t" + v, TX(v % 10), TY(level), 54, 30, v, { size: 14, state: v > n ? "ghost" : v === f.x ? (f.done ? "found" : "active") : v === on || v === f.old ? "compare" : v < on ? "seen" : "idle" }));
        if (level) out.push(mark.link("tk" + level, TX(p[level - 1] % 10) + 27, TY(level - 1) + 32, TX(on % 10) + 27, TY(level) - 2, { arrow: true, state: "active" }));
      });
      return [...out, center("c", 334, `mesto ${f.at} od traženih ${k}: broj ${f.x}`, { size: 16 })];
    },
    article: [
      ["Ideja", `
        <p>Postupak je iz zadatka ${problem("0386", "lexicographical_numbers", "Lexicographical Numbers")}, bez niza u koji se upisuje. Sledeći iza x je 10x, ako nije veći od n. Inače je to brat x + 1. Ako brata nema, skida se poslednja cifra, i traži se brat onog ispred.</p>`],
      ["Zašto je tačno", `
        <p>To je obilazak stabla cifara u kom je broj ispred svojih nastavaka, a manji brat ispred većeg. Brat ne postoji u dva slučaja: iza devetke, jer bi x + 1 imao drugi početak, i iza samog n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k)</b>. Pojedini koraci skidaju više cifara, ali se svaka skinuta cifra prethodno morala dopisati, pa ih je ukupno najviše k. Kad je k blizu n, to je O(n). <b>Memorija, O(1)</b>.</p>
        <p>Za n = 10⁹ i k u sredini to je pola milijarde koraka. Ni jedan pojedinačni korak nije skup, ali ih je previše.</p>`],
      ["Kad je ipak dobro", `
        <p>Kad se traži samo prvih nekoliko: posle k koraka se staje, a n može da bude ma koliko veliko. Ili kad trebaju <b>svi</b> brojevi do k-tog, pa se ionako mora proći kroz njih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("x <= n / 10")} umesto ${code("x * 10 <= n")}: ishod je isti, a množenje ne može da izađe iz opsega. Posle te provere je ${code("x *= 10")} sigurno.</li>
        <li>${code("for _ in 1..k")} se izvrši k − 1 put. Za k = 1 je opseg prazan.</li></ul>`],
    ],
  };

  // ---------- 2. preskakanje grana ----------
  const branches = {
    id: "grane", tab: "2. Preskakanje grana", name: "Preskakanje celih grana", file: "skip_branches", technique: ["Counting", "Tree traversal"], title: "Prebroj granu, pa uđi u nju ili je preskoči", height: 370,
    time: "O(log² n)", space: "O(1)",
    lead: "Za broj x se izračuna koliko brojeva počinje njime. Ako je do traženog mesta ostalo bar toliko, cela grana se preskoči i prelazi se na x + 1. Inače je traženi u njoj, pa se ide na 10x.",
    pro: "Dva moguća koraka i jedna kratka funkcija; lako se piše i napamet", con: "Za svaku od deset braće broji granu iznova, a one se skoro ne razlikuju",
    why: [["Prednost", "Za milijardu brojeva broji najviše 88 grana."], ["Mana", "Svako brojanje prođe kroz sve nivoe ispod broja."]],
    frames({ n, k }) {
      const f = [], told = {};
      let x = 1, left = k - 1, counted = 0;
      f.push({ x, left, counted, hl: ["let mut left = i64::from(k) - 1;"], say: `Stoji se na broju 1, na prvom mestu. Do mesta ${k} treba preći još ${left}. Taj broj se smanjuje dok ne padne na nulu.` });
      while (left > 0) {
        const c = size(x, n), lv = levels(x, n);
        counted++;
        if (c <= left) {
          left -= c;
          f.push({ x, left, counted, open: x, skipped: true, before: left + c, hl: ["left -= size;", "x += 1;"], say: `Grana broja ${x} ima ${told.size ? c : `${lv.map((l) => l.many).join(" + ")}${lv.length > 1 ? ` = ${c}` : ""}`} ${plural(c, "broj", "broja", "brojeva")}. ${told.skip ? "Preskače se" : `Do traženog je ostalo ${left + c}, dakle on nije ovde. Cela grana se <b>preskače odjednom</b>`}: ${left + c} − ${c} = ${left}, i prelazi se na ${x + 1}.${left === 0 ? " Ostatak je nula, pa je to traženi." : ""}` });
          told.skip = true; x++;
        } else {
          left--;
          f.push({ x, left, counted, open: x, into: true, before: left + 1, hl: ["left -= 1;", "x *= 10;"], say: `Grana broja ${x} ima ${told.size ? c : `${lv.map((l) => l.many).join(" + ")} = ${c}`}, a ostalo je samo ${left + 1}. Traženi je <b>u ovoj grani</b>, ali nije sam ${x}. ${told.into ? "" : `Prelazi se na prvi nastavak, a to je jedno mesto dalje, pa se oduzima 1. `}Sledeći je ${x * 10}, a ostaje ${left}.${left === 0 ? " Dakle to je traženi." : ""}` });
          told.into = true; x *= 10;
        }
        told.size = true;
      }
      f.push({ x, left, counted, done: true, answer: x, hl: ["x as i32"], say: `Ostatak je nula, pa se stoji na traženom. ${final(x, k)} Prebrojano je ${counted} ${plural(counted, "grana", "grane", "grana")}${k > 1 ? `, umesto ${steps(k - 1)} jedan po jedan` : ""}.` });
      return f;
    },
    draw(f, { n }) {
      const x = f.x, out = [head(f.done ? "traženi broj" : `put: ${path(x).join(" → ")}`)];
      out.push(...row(x, n, 48, (v) => (v === x ? (f.done ? "found" : f.skipped ? "compare" : "active") : v < x ? "seen" : "idle"), (v) => v < x || v === f.open));
      if (f.open != null) out.push(...table(x, n, 122), label("d", 60, 316, f.skipped ? "grana se preskače" : "ulazi se u granu", { size: 15 }));
      const t = f.open == null ? `ostalo: ${f.left}` : f.skipped ? `ostalo: ${f.before} − ${size(x, n)} = ${f.left}` : `ostalo: ${f.before} − 1 = ${f.left}`;
      return [...out, center("c", 350, t), label("n", 740, 316, `prebrojano grana: ${f.counted}`, { anchor: "end" })];
    },
    article: [
      ["Ideja", `
        <p>Hod redom ulazi u svaku granu, i kad je unapred jasno da traženi nije u njoj. Veličina grane može da se izračuna bez ulaska, jer je to zbir nekoliko opsega. Slično se u zadatku ${problem("0400", "nth_digit", "Nth Digit")} preskaču svi brojevi iste dužine odjednom.</p>`],
      ["Zašto je tačno", `
        <p>Pre svakog koraka važi: traženi je tačno ${code("left")} mesta iza x. Od x do pred x + 1 stoji cela grana broja x i ništa drugo; dokaz je na prvoj stranici.</p>
        <ul><li>Ako grana ima najviše ${code("left")} brojeva, traženi je iza nje. Prelazak na x + 1 prelazi tačno toliko mesta.</li>
        <li>Inače je u grani. Odmah iza x stoji 10x, pa prelazak na njega prelazi jedno mesto.</li></ul>`],
      ["Zašto nikad ne izađe iz desetice", `
        <p>Kod ${code("x += 1")} nema provere da li je x devetka, iako bi iza 19 bilo 20, a to je tuđa grana. Provera nije potrebna: kad se uđe u granu broja 1, traženi je sigurno u njoj, dakle u jednoj od grana od 10 do 19. Do njega se stiže pre nego što se 19 preskoči. Isto važi i za braću veću od n, čija je grana prazna.</p>`],
      ["Složenost", `
        <p>Broj ima do log₁₀ n + 1 cifara, i na svakom nivou se broji najviše deset grana. Brojanje jedne prolazi kroz sve nivoe ispod nje. <b>Vreme, O(log² n)</b>. Za n = 10⁹ i k = 10⁹ se broji 88 grana. <b>Memorija, O(1)</b>.</p>`],
      ["Šta se radi uzalud", `
        <p>Grane braće se skoro ne razlikuju. Dok se ne dođe do cifre koju na tom mestu ima n, sve su pune i iste, a iza nje su opet sve iste, samo kraće. Sledeće rešenje to koristi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ceo račun je u ${code("i64")}. Kad je n = 10⁹, petlja u ${code("branch_size")} pomnoži milijardu sa deset pre nego što vidi da je prešla n.</li>
        <li>${concept("i64-from", "i64::from")} je pretvaranje koje ne može da izgubi vrednost. Nazad se ide sa ${code("as i32")}, što je ovde bezbedno, jer odgovor nije veći od n.</li></ul>`],
    ],
  };

  // ---------- 3. cifra po cifra ----------
  const digits = {
    id: "cifre", tab: "3. Cifra po cifra", name: "Cifra po cifra", file: "digit_by_digit", best: true, technique: ["Digit by digit", "Lexicographic order"], title: "Tri veličine grana, pa jedno deljenje", height: 300,
    time: "O(log n)", space: "O(1)",
    lead: "Među braćom postoje samo tri veličine grane: pune pre cifre koju ima n, jedna posebna kod te cifre, i za jedan nivo kraće posle nje. Zato se cifra odgovora dobija deljenjem.",
    pro: "Po nekoliko računskih radnji za svaku cifru, bez brojanja grana; za n od 100 naviše i k bilo gde najbrže od tri", con: "Tri slučaja umesto dva koraka, pa je lakše pogrešiti u pisanju",
    why: [["Zašto je izabrano", "Najbolja složenost, a za veliko n i k bilo gde višestruko brže od preskakanja grana."], ["Ključ", "Čim se put odvoji od cifara broja n, sve grane su pune, i svaka sledeća cifra je količnik."]],
    frames({ n, k }) {
      const f = [], told = {}, deep = String(n).length;
      let left = k - 1, power = 10 ** (deep - 1), full = Number("1".repeat(deep)), x = 0, lowest = 1, loose = false;
      f.push({ x: 1, left, plain: true, hl: ["let (n, mut left) = (n as u32, k as u32 - 1);"], say: `Broj n = ${n} ima ${deep} ${plural(deep, "cifru", "cifre", "cifara")}. Ispred traženog je ${left} ${plural(left, "mesto", "mesta", "mesta")}. Traži se prva cifra.` });
      for (;;) {
        const same = Math.floor(n / power) % 10, before = (same - lowest) * full, on = x * 10 + same, own = Math.floor(full / 10) + (n % power) + 1, small = Math.floor(full / 10), greater = same < 9 && small;
        f.push({ x: on, left, on, sizes: true, hl: ["let before = (same - lowest) * full;"], say: `${told.level ? `Nivo niže: cifra broja n je ovde ${same}.` : `Prva cifra broja n je ${same}.`} ${same > lowest ? `Pre nje su pune grane, svaka po ${full}, ukupno ${same - lowest} · ${full} = ${before}. ` : "Manje cifre ovde nema. "}Grana broja ${on} ima ${own}.${greater ? ` Posle nje svaka ima ${small}, za jedan nivo manje.` : ""}${told.level ? "" : " Ništa od toga se ne broji, sve sledi iz cifara broja n."}` });
        told.level = true;
        if (left < before) {
          const q = Math.floor(left / full), old = left;
          x = x * 10 + lowest + q; left %= full; loose = true;
          f.push({ x, left, chosen: true, calc: `${old} : ${full} = ${q}, ostatak ${left}`, hl: ["x = x * 10 + lowest + left / full;"], say: `Ostalo je ${old}, manje od ${before}, pa je traženi u jednoj od punih grana. Kojoj, kaže deljenje: ${old} : ${full} je ${q}, dakle preskače ih se ${q}. Cifra je ${lowest + q}, a u grani broja ${x} ostaje ${left}. <b>Put se odvojio od n</b>: dalje su sve grane pune.` });
          break;
        }
        left -= before;
        if (left >= own) {
          const old = left; left -= own;
          const q = Math.floor(left / small), r = left % small;
          x = on + 1 + q;
          f.push({ x, left: r, chosen: true, calc: `${old} − ${own} = ${left}, pa ${left} : ${small} = ${q}, ostatak ${r}`, hl: ["left -= own;", "x += 1 + left / full;"], say: `${before ? `Posle punih grana ostaje ${old}. ` : `Ostalo je ${old}. `}To je bar ${own}, pa se i grana broja ${on} preskače, i ostaje ${left}. Iza nje su sve jednake: ${left} : ${small} je ${q}, pa je traženi u grani broja ${x}, sa ostatkom ${r}. <b>Put se odvojio od n.</b>` });
          left = r; full = small; loose = true;
          break;
        }
        x = on;
        if (left === 0) { f.push({ x, left, chosen: true, calc: "ostatak je 0", hl: ["return x as i32;"], say: `${before ? `Posle punih grana ostaje 0` : "Ostatak je 0"}, a to je sam broj ${x}, prvi u svojoj grani.` }); break; }
        left--; full = small; power /= 10; lowest = 0;
        f.push({ x, left, chosen: true, calc: `${left + 1} − 1 = ${left}`, hl: ["x = x * 10 + same;"], say: `${before ? `Posle punih grana ostaje ${left + 1}` : `Ostalo je ${left + 1}`}, manje od ${own}. Traženi je u grani broja ${x}, ali nije on sam, pa se oduzima 1 i silazi nivo niže. Put i dalje ide ciframa broja n.` });
      }
      while (loose && left > 0) {
        const old = --left; full = Math.floor(full / 10);
        const q = Math.floor(left / full); x = x * 10 + q; left %= full;
        f.push({ x, left, chosen: true, even: true, calc: `${old + 1} − 1 = ${old}, pa ${old} : ${full} = ${q}, ostatak ${left}`, hl: ["x = x * 10 + left / full;"], say: `Broj ${Math.floor(x / 10)} se preskače, ostaje ${old}. ${told.even ? "" : "Svih deset nastavaka ima istu, punu granu, pa posebnog slučaja više nema. "}Svaka ima ${full}: ${old} : ${full} je ${q}, i to je sledeća cifra. Broj je sada ${x}.` });
        told.even = true;
      }
      f.push({ x, left: 0, done: true, answer: x, hl: ["pub fn find_kth_number"], say: `Ostatak je nula, pa dalje cifre nema. ${final(x, k)} Za svaku njegovu cifru je bilo dovoljno nekoliko računskih radnji.` });
      return f;
    },
    draw(f, { n }) {
      const out = [head(f.plain ? "prva cifra: od 1 do 9" : f.done ? "traženi broj" : `put: ${path(f.x).join(" → ")}`)];
      out.push(...row(f.x, n, 52, (v) => (f.plain ? "idle" : f.sizes ? (v === f.on ? "compare" : v < f.on ? "seen" : "idle") : v === f.x ? (f.done ? "found" : "active") : v < f.x ? "seen" : "idle"), () => !f.plain));
      if (!f.plain) out.push(label("n", W / 2, 140, "ispod svakog: veličina njegove grane", { anchor: "middle" }));
      if (f.sizes) {
        const [a, b] = [f.on % 10, firstOf(f.on) === 1 ? 1 : 0], own = [a > b && "pre: pune grane", `${f.on}: grana u kojoj je n`, a < 9 && f.on < n && siblings(f.on).some((v) => v > f.on && v <= n) && "posle: nivo kraće"].filter(Boolean);
        own.forEach((t, i) => out.push(label("o" + i, 130 + i * 250, 178, t, { anchor: "middle" })));
      }
      if (f.calc) out.push(center("q", 200, f.calc, { size: 18 }));
      return [...out, center("c", 262, `ostalo: ${f.left}`, { size: 16 })];
    },
    article: [
      ["Ideja", `
        <p>Uzmi n = 230 i prvu cifru. Broj 1 je manji od 2, pa svaki broj koji počinje jedinicom i ima do tri cifre postoji: 1 + 10 + 100 = 111. Od 3 do 9 nijedan trocifren ne postoji, pa je 1 + 10 = 11. Posebna je samo dvojka: 1 + 10 + 31 = 42. Tri veličine pokrivaju svu braću, na svakom nivou.</p>`],
      ["Tri veličine", `
        <p>Neka je na nekom nivou put dosad isti kao početak broja n, neka je sledeća cifra broja n jednaka d, a iza nje ima još r cifara.</p>
        <ul><li><b>Cifra manja od d:</b> svi nastavci do r cifara su manji od n. Puna grana ima 1 + 10 + … + 10ʳ, dakle broj zapisan sa r + 1 jedinica.</li>
        <li><b>Cifra veća od d:</b> sa svih r cifara bi bili veći od n, a sa jednom manje nisu. Grana ima r jedinica.</li>
        <li><b>Baš d:</b> svi kraći nivoi su puni, to je r jedinica. Na poslednjem su oni od d00…0 do n, a njih je ${code("n % 10ʳ + 1")}.</li></ul>
        <p>Test u projektu poredi ishod sa stvarno uređenim tekstovima za svako n do 400 i svako k.</p>`],
      ["Kad se put odvoji od n", `
        <p>Čim je izabrana cifra različita od d, svi nastavci na svim preostalim nivoima postoje, i sve grane su do kraja jednake. Tada je sledeća cifra količnik, a novi ostatak je ostatak deljenja. To je isto što i čitanje broja u mešovitom brojnom sistemu, gde su mesne vrednosti 1, 11, 111 i tako dalje, uz jedno oduzimanje po nivou za sam broj.</p>`],
      ["Zašto se oduzima 1 po nivou", `
        <p>Broj x stoji na početku svoje grane. Kad je ostatak nula, on je traženi. Inače je traženi među nastavcima, a oni kreću jedno mesto dalje. Bez tog oduzimanja bi svaki nivo pomerio odgovor za jedno mesto.</p>`],
      ["Nema množenja koje izlazi iz opsega", `
        <p>Najveći broj koji se pojavi je puna grana od deset nivoa, 1.111.111.111. Ona staje i u ${code("i32")} i u ${code("u32")}. Opsezi od x · 10ʲ se ne računaju, pa ${code("i64")} ovde nije potreban. Proizvod ${code("(same - lowest) * full")} je broj brojeva koji stvarno postoje, dakle nije veći od n.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(log n)</b>: najviše deset nivoa, sa po nekoliko deljenja. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("n.ilog10()")} je broj cifara manje jedan. Isto ime sa osnovom dva opisuje stranica ${concept("leading-zeros-i-ilog2", "leading_zeros and ilog2")}.</li>
        <li>${code("power + power / 9")} daje 11…1 bez petlje: devetina od 1000 je 111, a ostatak se odbacuje.</li>
        <li>${code("u32")} je dovoljan, a deljenje bez znaka je procesoru jednostavnije. ${code("left - before")} se računa tek kad je provereno da nije negativno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 440, title: "K-th Smallest in Lexicographical Order", difficulty: "Teško", url: "https://leetcode.com/problems/k-th-smallest-in-lexicographical-order/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: mesto u spisku svih brojeva od 1 do n poređanih kao tekst se u programima ne traži; stvarni spiskovi imaju rupe, a k-ti po početku reči daje uređen niz ili stablo sa brojačima",
      summary: "Koji je broj na k-tom mestu kad se brojevi od 1 do n poređaju kao reči u rečniku, za n do milijardu.",
      topics: ["Lexicographic order", "Math", "Trie"],
      techniques: ["Counting", "Digit by digit", "Lexicographic order", "Simulation", "Tree traversal"],
      structures: ["Trie"],
      rust: ["i64::from", "leading_zeros and ilog2", "pow"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 8 }, { id: "k", label: "k", size: 8 }],
      presets: [
        { label: "Presečena grana", values: { n: "230", k: "150" } },
        { label: "LeetCode 1", values: { n: "13", k: "2" } },
        { label: "LeetCode 2", values: { n: "1", k: "1" } },
        { label: "Rano odvajanje od n", values: { n: "54321", k: "12345" } },
        { label: "Put do samog n", values: { n: "2345", k: "1497" } },
        { label: "Poslednji po redu", values: { n: "1000", k: "1000" } },
        { label: "Jedna cifra", values: { n: "9", k: "6" } },
      ],
      parse(q) {
        const [n, k] = [q.n, q.k].map((t) => (/^\d+$/.test(t.trim()) ? Number(t) : 0));
        if (n < 1 || n > MAX_N) throw new Error(`n: za prikaz je ceo broj od 1 do ${MAX_N}.`);
        if (k < 1 || k > n) throw new Error("k: ceo broj od 1 do n.");
        return { n, k };
      },
      random(rnd) { const n = 1 + Math.floor(rnd() * 10 ** (1 + Math.floor(rnd() * 5)) * 0.9999); return { n, k: 1 + Math.floor(rnd() * n) }; },
      /** Nezavisno od scena: prebroje se brojevi do n čiji zapis nije iza zapisa odgovora. */
      valid({ n, k }, x) {
        const key = String(x);
        let place = 0;
        for (let v = 1; v <= n; v++) if (String(v) <= key) place++;
        return x >= 1 && x <= n && place === k;
      },
    },
    scenes: [task, walk, branches, digits],
    compare: {
      nLabel: "n",
      layouts: [["any", "k bilo gde"], ["start", "k do 10"], ["end", "k pri kraju"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačije k, i n od 90 % do 100 % navedenog. Redom do k-tog nije mereno za n preko milion, osim kad je k do 10.",
      verdictTitle: "Izabrano: cifra po cifra",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 1000000000, a = at("any", N), e = at("end", N), m = at("any", 1000000), s = at("start", N), th = at("any", 1000), names = { walk: "redom", skip_branches: "preskakanje grana" }, kinds = { any: "k bilo gde", start: "k do 10", end: "k pri kraju" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => [l, k, bench[l].filter((r) => r[k] != null && r[k] < r.digit_by_digit * 0.97)])).filter(([, , r]) => r.length).map(([l, k, r]) => { const w = r.reduce((a, b) => (b.digit_by_digit / b[k] > a.digit_by_digit / a[k] ? b : a)); return `${names[k]}, ${kinds[l]}, za n = ${r.map((v) => num(v.n)).join("; ")}${r.length > 1 ? `, najviše za n = ${num(w.n)}` : ""}: ${t(w[k])} prema ${t(w.digit_by_digit)}`; });
        return `<p>O(log n) vremena i O(1) memorije. Za n do milijardu i k bilo gde treba mu ${t(a.digit_by_digit)}.</p>
        <ul><li><b>Zašto ne redom:</b> vreme raste sa k. Već za n = 1.000 je ${t(th.walk)} prema ${t(th.digit_by_digit)}, a za milion ${t(m.walk)} prema ${t(m.digit_by_digit)}.</li>
        <li><b>Zašto ne preskakanje grana:</b> za milijardu traje ${t(a.skip_branches)}, ${x(a.skip_branches, a.digit_by_digit)} puta duže, a kad je k pri kraju ${t(e.skip_branches)} prema ${t(e.digit_by_digit)}. Obe vrednosti su ispod mikrosekunde. Za jedan poziv je zato i ono sasvim dobar izbor, a kraće je i lakše se pamti.</li>
        <li><b>Kad je k do 10:</b> za n = ${num(N)} redom traje ${t(s.walk)}, a izabrano ${t(s.digit_by_digit)}. Tih nekoliko koraka je manje posla od pripreme i deljenja po nivoima.</li>
        <li><b>Gde izabrano gubi</b> za više od 3 %: ${loses.length ? "" : "ni na jednoj merenoj veličini."}</li></ul>${loses.length ? `<ul>${loses.map((v) => `<li>${v}</li>`).join("")}</ul>` : ""}`;
      },
      article: [
        ["Šta se radi po jednoj cifri odgovora", `
          <table><thead><tr><th>rešenje</th><th>kako prolazi pored braće</th><th>za n = k = 10⁹</th></tr></thead><tbody>
          <tr><td>redom</td><td>kroz svaki broj njihovih grana</td><td>milijardu koraka</td></tr>
          <tr><td>preskakanje grana</td><td>po jedno brojanje za svakog brata</td><td>88 grana</td></tr>
          <tr><td>cifra po cifra</td><td>jedno deljenje za svu braću</td><td>najviše deset nivoa</td></tr></tbody></table>`],
        ["Isto pitanje u stablu koje se stvarno pravi", `
          <p>„Preskoči celu granu ako znaš koliko ima“ radi u svakom stablu čiji čvorovi pamte veličinu. Tako se nalazi k-ti element u uravnoteženom stablu pretrage, i k-ta reč koja počinje zadatim slovima u prefiksnom stablu. Ovde su veličine poznate bez stabla, jer su dati svi brojevi od 1 do n.</p>
          <p>Kad spisak ima rupe, na primer stvarne šifre artikala, formula ne važi. Tada je najjednostavnije urediti tekstove i uzeti k-ti.</p>`],
        ["Obrnuto pitanje", `
          <p>Na kom je mestu broj x? Za svaku dužinu zapisa se prebroje brojevi koji nisu iza njega: među kraćima oni do početka broja x, među dužima oni manji od x00…0. To je nekoliko oduzimanja. Testovi u projektu tako proveravaju oba brza rešenja, na 200.000 slučajnih parova sa n do milijardu.</p>`],
        ["Srodni zadaci", `
          <ul><li>${problem("0386", "lexicographical_numbers", "Lexicographical Numbers")} ispisuje ceo redosled, u O(n).</li>
          <li>${problem("0400", "nth_digit", "Nth Digit")} takođe preskače grupe poznate veličine i završava jednim deljenjem, ali su brojevi tamo u običnom redosledu.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje svih zapisa kao tekstova.</b> Za milijardu brojeva traži desetine gigabajta. Meri se uz zadatak 386, za n do 50.000.</li>
          <li><b>Binarna pretraga po odgovoru</b> pomoću obrnutog pitanja. Rečnički redosled nije redosled po veličini, pa bi se pretraga radila posebno za svaku dužinu zapisa. Više posla od preskakanja grana, bez ikakve dobiti.</li>
          <li><b>Preskakanje grana rekurzijom.</b> Isti račun, sa pozivom za svaki nivo.</li>
          <li><b>Pravo prefiksno stablo sa brojačima.</b> Milijardu čvorova za ono što daje jedna formula.</li></ul>`],
      ],
    },
  });
})();
