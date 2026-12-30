// Longest Substring with At Least K Repeating Characters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const kindsOf = (n) => `${n} ${plural(n, "vrsta", "vrste", "vrsta")}`;
  const list = (t) => [...t].map(code).join(", ");
  const S = 48, GAP = 8, Y = 74, MAX = { s: 12, k: 6 };
  const left = (i, n) => (W - (n * (S + GAP) - GAP)) / 2 + i * (S + GAP);

  // ---------- račun ----------
  const tally = (t) => [...t].reduce((m, c) => ((m[c] = (m[c] ?? 0) + 1), m), {});
  const good = (t, k) => t.length > 0 && Object.values(tally(t)).every((v) => v >= k);
  const rareIn = (t, k) => { const c = tally(t); return Object.keys(c).filter((x) => c[x] < k); };
  /** Prvi najduži ispravan deo, po definiciji: [početak, dužina]. */
  const LONGEST = (s, k) => {
    let best = [0, 0];
    for (let from = 0; from < s.length; from++) for (let to = from + 1; to <= s.length; to++) if (to - from > best[1] && good(s.slice(from, to), k)) best = [from, to - from];
    return best;
  };
  /** Komadi između retkih slova, i prazni: [početak, kraj). */
  const cut = (s, l, r, rare) => { const out = []; let from = l; for (let i = l; i <= r; i++) if (i === r || rare.includes(s[i])) { out.push([from, i]); from = i + 1; } return out; };

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const top = (a, b) => [label("tl", W / 2 - 14, 30, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 30, b, { cls: "strong", size: 16 })];
  const note = (y, t) => mark.text("note", W / 2, y, t, { anchor: "middle", cls: "strong", size: 16 });
  /** Tekst kao red polja, a deo [l, r) kao okvir iza njih. look(i) menja stanje jednog slova. */
  function row(s, f, look) {
    const n = s.length, has = f.l != null && f.r > f.l, inside = (i) => has && i >= f.l && i < f.r;
    return [...(has ? [mark.cell("part", left(f.l, n) - 4, Y - 4, (f.r - f.l) * (S + GAP) - GAP + 8, S + 8, "", { state: f.answer || f.good ? "found" : "active" })] : []),
      ...[...s].map((c, i) => mark.cell("c" + i, left(i, n), Y, S, S, c, { sub: i, size: 20, state: f.answer ? (inside(i) ? "found" : "dim") : look?.(i) ?? (f.l != null && !inside(i) ? "dim" : "idle") }))];
  }
  /** Brojači slova iz `part`, redom kojim se slova javljaju u celom tekstu. */
  function countRow(s, part, k, y, title) {
    const chars = [...new Set(s)], c = tally(part), w = 44, x0 = (W - chars.length * (w + 10) + 10) / 2;
    return [label("cl", W / 2, y, title, { anchor: "middle" }), ...chars.map((x, i) => mark.cell("k" + x, x0 + i * (w + 10), y + 12, w, 36, c[x] ?? 0, { size: 17, sub: x, state: !c[x] ? "ghost" : c[x] >= k ? "found" : "compare" }))];
  }
  const answerFrame = (s, k) => { const [l, len] = LONGEST(s, k); return { l, r: l + len, answer: [len] }; };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako slovo iz dela bar k puta", height: 290,
    lead: "Dat je tekst <code>s</code> i broj <code>k</code>. Vrati dužinu najduže podniske u kojoj se <b>svako slovo koje se u njoj javlja</b>, javlja bar k puta.",
    frames({ s, k }) {
      const n = s.length, f = [], [from, len] = LONGEST(s, k), rare = rareIn(s, k), counts = tally(s), rest = cut(s, 0, n, rare).filter(([a, b]) => b > a);
      f.push({ say: `Traži se neprekidan deo. Slovo kojeg u njemu uopšte nema ne smeta. Smeta samo ono koje je tu, a ima ga manje od ${k}.` });
      f.push({ stairs: true, say: `Zašto ne običan ${concept("klizni-prozor", "klizni prozor")}? Drugi tekst, ${code("aabbc")}, za k = 2: ${code("aa")} je ispravno, ${code("aab")} nije, ${code("aabb")} opet jeste, ${code("aabbc")} nije. <b>Produžavanje i kvari i popravlja</b>, pa levi kraj ne zna kada da krene.` });
      f.push({ counts: true, say: `Zato prvo pogled na ceo tekst. ${rare.length ? `${rare.length === 1 ? "Slova" : "Slova koja nemaju bar k komada su"} ${list(rare.join(""))}${rare.length === 1 ? ` ima samo ${counts[rare[0]]}` : ""}. Ni jedan deo ne može da ga ima više od celog teksta. Zato <b>takvo slovo ne sme ni u jedan ispravan deo</b>.` : `Svakog slova ima bar ${k}, pa je ispravan ceo tekst, i duže od toga ne postoji.`}` });
      if (rare.length) {
        const second = rest.map(([a, b]) => s.slice(a, b)).find((t) => rareIn(t, k).some((c) => counts[c] >= k)), c = second && rareIn(second, k).find((x) => counts[x] >= k);
        f.push({ counts: true, cut: rare, say: `Tekst se zato ${rare.length === 1 ? "na njemu" : "na njima"} preseče. ${rest.length ? `Odgovor je ceo u jednom od komada: ${rest.map(([a, b]) => code(s.slice(a, b))).join(", ")}.` : "Ne ostaje ništa, pa je odgovor 0."}${second ? ` Ali ni oni nisu gotovi: slova ${code(c)} u celom tekstu ima ${counts[c]}, a u komadu ${code(second)} samo ${tally(second)[c]}. Isto pitanje mora da se postavi ponovo, za svaki komad.` : ""}` });
      }
      f.push({ l: from, r: from + len, answer: [len], say: len ? `Najduži ispravan deo je ${code(s.slice(from, from + len))}, od indeksa ${from} do ${from + len - 1}. Vraća se dužina, <b>${len}</b>.` : "Nijedan deo nije ispravan. Vraća se <b>0</b>." });
      return f;
    },
    draw(f, { s, k }) {
      if (f.stairs) return [...top("k = 2", "drugi tekst"), ...["aa", "aab", "aabb", "aabbc"].flatMap((t, j) => [...[..."aabbc"].map((c, i) => mark.cell(`z${j}_${i}`, 210 + i * 46, 50 + j * 54, 40, 40, c, { size: 18, state: i >= t.length ? "ghost" : good(t, 2) ? "found" : "compare" })), label("zt" + j, 460, 76 + j * 54, good(t, 2) ? "ispravno" : `malo: ${rareIn(t, 2).join(", ")}`)])];
      return [...top(`k = ${k}`, f.answer ? `odgovor: ${f.answer[0]}` : f.cut ? "preseci na retkim" : f.counts ? "ima li čega premalo" : "ceo tekst"), ...row(s, f, (i) => (f.counts && rareIn(s, k).includes(s[i]) ? (f.cut ? "ghost" : "compare") : "idle")), ...(f.counts ? countRow(s, s, k, 186, "koliko kojeg slova ima u celom tekstu") : [])];
    },
    article: [
      ["Šta se traži", `
        <pre>s = "aaabb",  k = 3  ->  3    ("aaa")
s = "ababbc", k = 2  ->  5    ("ababb")</pre>
        <p>U drugom primeru je ${code("a")} dvaput, a ${code("b")} triput. Slovo ${code("c")} je samo jedno, i sa njim deo ne bi bio ispravan.</p>`],
      ["Zašto običan prozor ne radi", `
        <p>Klizni prozor traži jednu osobinu: ako je deo neispravan, neispravno je i svako njegovo produženje. Tada odbačen početak ostaje odbačen. Tako je u zadacima ${problem("0003", "longest_substring", "3", "poslednji_polozaj")} i ${problem("0340", "longest_k_distinct", "340", "prozor")}.</p>
        <p>Ovde nije tako. ${code("aab")} je neispravno, a ${code("aabb")} jeste ispravno. Ni obrnuto ne važi, kao u zadatku ${problem("0076", "minimum_window", "76", "prozor")}, gde produženje ispravnog dela ostaje ispravno: ${code("aa")} je ispravno, a ${code("aab")} nije. Kad je prozor neispravan, ne zna se da li treba da raste ili da se skuplja.</p>`],
      ["Dva izlaza", `
        <ul><li><b>Slovo kojeg je premalo.</b> Ako ga u celom delu ima manje od k, nema ga dovoljno ni u jednom manjem. Na njemu se deo preseče.</li>
        <li><b>Zadat broj različitih slova.</b> Ako se unapred kaže „tačno tri vrste“, uslov „najviše tri vrste“ jeste monoton, i prozor opet radi. Vrsta je najviše 26, pa se proba svaki broj.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 10.000 slova, samo mala engleska.</li>
        <li>k je od 1 do 100.000. <b>Može da bude veće od teksta</b>, i tada je odgovor 0.</li>
        <li>Za k = 1 je ispravan svaki deo, pa je odgovor cela dužina.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Jedno sečenje nije dovoljno.</b> Slovo kojeg u celom tekstu ima dovoljno, posle sečenja može da ostane u različitim komadima, u svakom premalo.</li>
        <li><b>Uslov važi samo za prisutna slova.</b> Brojač nula nije „manje od k“, nego „ne tiče nas se“.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Iz svakog početka do kraja teksta", height: 290,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki početak se slova dodaju do kraja teksta. Usput se vodi samo jedan broj: koliko je slova prisutno, a ima ih manje od k.",
    pro: "Tačnost se vidi odmah, i svaki korak je O(1); kad je ispravan skoro ceo tekst, brzo stane", con: "Kad ispravnog dela nema, prolazi se svih n² / 2 delova",
    why: [["Prednost", "Dobra provera za ostala rešenja, i jedina koja ne traži nikakav dokaz."], ["Mana", "Od početka ne sme da se odustane kad se deo pokvari, jer može da se popravi."]],
    frames({ s, k }) {
      const n = s.length, f = [];
      let best = 0, reads = 0, none = 0, told = false;
      f.push({ best, hl: ["for start in 0..bytes.len()"], say: `Početak ide redom. Za svaki se brojači prave iznova, a ${code("short")} kaže koliko je prisutnih slova sa premalo komada. Deo je ispravan tačno kad je ${code("short")} nula.` });
      for (let i = 0; i < n; i++) {
        if (n - i <= best) {
          f.push({ best, l: i, r: n, stop: true, hl: ["if bytes.len() - start <= best"], say: `Od ${i} do kraja ima još ${letters(n - i)}, a već je nađeno ${best}. Ni jedan preostali početak ne može da bude bolji, pa se staje.` });
          break;
        }
        const ends = []; for (let r = i + 1; r <= n; r++) if (good(s.slice(i, r), k)) ends.push(r);
        reads += n - i;
        const far = ends.at(-1), better = far && far - i > best;
        if (better) best = far - i;
        const holes = far && far - i >= ends.length + k && !told;
        f.push({ best, l: i, r: n, ends, hl: better ? ["best = best.max(i + 1);"] : ["short += 1;", "short -= 1;"], say: ends.length ? `Od ${i}: ispravno je do ${plural(ends.length, "mesta", "mesta", "mesta")} ${ends.map((e) => e - 1).join(", ")}. Najduže je ${code(s.slice(i, far))}, dužine ${far - i}${better ? ", najviše do sada" : ""}.${holes ? (told = true, " Između je bilo i neispravnih, i posle njih opet ispravnih. Zato petlja ne sme da stane na prvom neispravnom.") : ""}` : none++ ? `Od ${i}: opet nijedan ispravan deo.` : `Od ${i}: do kraja teksta stalno nekog slova ima premalo. Nijedan deo sa ovim početkom nije ispravan.` });
      }
      f.push({ best, ...answerFrame(s, k), hl: ["pub fn longest_substring"], say: `Najduže je <b>${best}</b>, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")} za ${letters(n)}.` });
      return f;
    },
    draw(f, { s, k }) {
      return [...top(`k = ${k}`, `najduže do sada: ${f.best}`), ...row(s, f, (i) => (f.l == null ? "idle" : i < f.l ? "dim" : f.stop ? "ghost" : f.ends?.includes(i + 1) ? "found" : "idle")), ...(f.answer || f.l == null || f.stop ? [] : countRow(s, s.slice(f.l), k, 176, "brojači kad se stigne do kraja teksta")),
        ...(f.answer ? [] : [label("lg", W / 2, 270, "zeleno u tekstu: tu se završava ispravan deo", { anchor: "middle", size: 14 })])];
    },
    article: [
      ["Ideja", `<p>Delova ima oko n² / 2. Za svaki početak se deo produžava slovo po slovo, pa se provera ne radi ispočetka. Vidi ${concept("gruba-sila", "Gruba sila")}.</p>`],
      ["Jedan broj umesto 26 provera", `<p>Posle svakog slova bi moglo da se prođe kroz svih 26 brojača. Dovoljno je pratiti ${code("short")}. Kad se slovo javi prvi put, poraste za jedan. Kad stigne do k, padne za jedan. Za k = 1 se oba dogode u istom koraku, i ostane nula.</p>`],
      ["Zašto ne sme da se stane", `<p>U zadatku ${problem("0340", "longest_k_distinct", "340", "gruba_sila")} gruba sila stane čim deo postane neispravan. Ovde to ne sme: ${code("aab")} nije ispravno, a sledeće ${code("b")} ga popravi.</p>`],
      ["Kada ipak staje ranije", `<p>Ako do kraja teksta nema više slova nego što je već nađeno, gotovo je. Kad je ispravan ceo tekst, to se vidi već kod drugog početka, i cela gruba sila je jedan prolaz.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>. Najgore je kad ispravnog dela nema: 10.000 slova je pedeset miliona koraka. <b>Memorija, O(1)</b>: 26 brojača.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("as-bytes", "as_bytes")} daje slova kao bajtove, a ${code("byte - b'a'")} je mesto u tabeli, od 0 do 25. Vidi ${concept("direktno-adresiranje", "Direktno adresiranje")}.</li><li>Tabela se pravi unutar petlje, pa je za svaki početak prazna.</li></ul>`],
    ],
  };

  // ---------- 2. prozor ----------
  const windows = {
    id: "prozor", tab: "2. Prozor po broju vrsta", name: "Prozor po broju vrsta", file: "window_per_count", title: "Uz zadat broj vrsta prozor opet radi", height: 300,
    time: "O(n · 26)", space: "O(1)",
    lead: "Ne zna se koliko različitih slova ima najduži deo, ali ih je od 1 do 26. Za svaki taj broj ide po jedan klizni prozor sa najviše toliko vrsta.",
    pro: "Bez rekurzije, i vreme skoro ne zavisi od sadržaja", con: "Prolaza ima onoliko koliko i vrsta, i kad je odgovor očigledan već posle prvog",
    why: [["Prednost", "Pokazuje kako se nemonoton uslov svede na monoton: dodaj podatak koji nedostaje, i probaj sve njegove vrednosti."], ["Mana", "Za 26 vrsta se tekst pročita 26 puta, a na običnom tekstu deljenje isti posao završi u jednom do tri prolaza."]],
    frames({ s, k }) {
      const n = s.length, f = [], kinds = new Set(s).size, limit = Math.min(kinds, Math.floor(n / k)), total = LONGEST(s, k)[1];
      let best = 0;
      const run = (t) => { const steps = []; let l = 0, top = 0, at = 0; for (let r = 0; r < n; r++) { const old = l; while (new Set(s.slice(l, r + 1)).size > t) l++; const part = s.slice(l, r + 1), ok = good(part, k); if (ok && part.length > top) { top = part.length; at = l; } steps.push({ l, r: r + 1, gone: l - old, ok, part }); } return { steps, top, at }; };
      const runs = Array.from({ length: limit }, (_, i) => run(i + 1)), detail = Math.max(0, runs.findIndex((x) => x.top === total && total > 0));
      f.push({ best, target: 0, limit, hl: ["let kinds = present.iter().filter(|x| **x).count();"], say: `U tekstu ${plural(kinds, "je", "su", "je")} ${kindsOf(kinds)} slova. Za t vrsta po ${k} ${plural(k, "komad", "komada", "komada")} treba bar t · ${k} mesta, pa je ${limit ? `dovoljno probati t od 1 do ${limit}` : "i jedna vrsta previše, i nijedan prolaz nije potreban"}.` });
      runs.forEach(({ steps, top, at }, i) => {
        const t = i + 1;
        if (i !== detail) {
          const better = top > best; best = Math.max(best, top);
          f.push({ best, target: t, limit, l: at, r: at + top, good: top > 0, none: !top, hl: ["for target in 1..=kinds.min(bytes.len() / k)"], say: `Ceo prolaz za t = ${t}${i < detail ? ", ukratko" : ", po istom postupku"}: ${top ? `najduži ispravan prozor je ${code(s.slice(at, at + top))}, dužine ${top}${better ? ", najviše do sada" : ", što nije bolje"}.` : `nijedan prozor sa najviše ${t} ${plural(t, "vrstom", "vrste", "vrsta")} nije ispravan.`}` });
          return;
        }
        let told = false, hole = false;
        steps.forEach((st) => {
          const better = st.ok && st.r - st.l > best, d = new Set(st.part).size, enough = Object.values(tally(st.part)).filter((v) => v >= k).length, c = s[st.r - 1];
          if (better) best = st.r - st.l;
          let say = st.r === 1 ? `Prolaz za t = ${t}, korak po korak. Ulazi ${code(c)}.` : `Ulazi ${code(c)}.`;
          if (st.gone) say += ` Vrsta je previše, pa levi kraj izbaci ${letters(st.gone)}.${told ? "" : (told = true, ` Ovo je običan prozor „najviše ${t}“: neispravno po broju vrsta ostaje neispravno i kad se produži.`)}`;
          say += ` U prozoru ${plural(d, "je", "su", "je")} ${kindsOf(d)}, a dovoljno ih ima ${enough}.`;
          say += st.ok ? ` Isto je, pa je ${code(st.part)} ispravno, dužine ${st.r - st.l}${better ? ", najviše do sada" : ""}.` : hole ? "" : (hole = true, " <b>Još nije ispravno, ali levi kraj miruje</b>: uslov po kome se on pomera je samo broj vrsta.");
          f.push({ best, target: t, limit, l: st.l, r: st.r, good: st.ok, part: st.part, d, enough, hl: st.gone ? ["while distinct > target", "left += 1;"] : better ? ["if enough == distinct", "best = best.max(right + 1 - left);"] : ["distinct += usize::from(*count == 1);", "enough += usize::from(*count == k);"], say });
        });
      });
      f.push({ best, target: limit, limit, ...answerFrame(s, k), hl: ["pub fn longest_substring"], say: `Najduže je <b>${best}</b>. ${limit ? `Prolaza je bilo ${limit}, svaki kroz ${letters(n)}. Najbolji deo ima neki broj vrsta, i u baš tom prolazu nije mogao da bude propušten.` : `Tekst je kraći od k = ${k}.`}` });
      return f;
    },
    draw(f, { s, k }) {
      return [...top(f.target ? `t = ${f.target} od ${f.limit}, k = ${k}` : `k = ${k}`, `najduže do sada: ${f.best}`), ...row(s, f, (i) => (f.part == null ? (f.none ? "seen" : f.l != null && i >= f.l && i < f.r ? "idle" : f.l != null ? "dim" : "idle") : i < f.l ? "dim" : i >= f.r ? "ghost" : "idle")),
        ...(f.part != null ? [...countRow(s, f.part, k, 176, "koliko kojeg slova ima u prozoru"), note(280, `vrsta: ${f.d}, dovoljno ih ima: ${f.enough}`)] : f.answer ? [] : [note(200, !f.target ? `prolaza: ${f.limit}` : f.none ? "ispravnog prozora nema" : `najduži ispravan: ${f.r - f.l}`)])];
    },
    article: [
      ["Ideja", `<p>Uslov „svako prisutno slovo bar k puta“ sam ne kaže kada levi kraj treba da se pomeri. Zato se zada još jedan podatak: koliko je različitih slova u traženom delu. Tada levi kraj ima jasno pravilo, a zadati uslov se samo proverava na svakom koraku.</p>`],
      ["Zašto uz stalan broj vrsta radi", `<p>„Najviše t različitih slova“ se produžavanjem samo gubi. To je zadatak ${problem("0340", "longest_k_distinct", "340", "prozor")}, i za njega prozor važi. Uslov sa k komada ne utiče na kretanje prozora, nego samo na to da li se dužina upisuje.</p>`],
      ["Zašto ništa ne promakne", `<p>Neka najduži ispravan deo ide od a do b i ima t vrsta. U prolazu za to t, kad desni kraj stigne na b, prozor je najduži deo sa najviše t vrsta koji se tu završava. On zato sadrži ceo traženi deo, i nema nijednu vrstu više od njega. Može da ima samo još primeraka istih slova, pa je i sam ispravan. Pošto dužeg ispravnog nema, to je baš on.</p>`],
      ["Dva brojača", `<p>${code("distinct")} je broj vrsta u prozoru, a ${code("enough")} broj vrsta sa bar k komada. Prvi se menja kad brojač pređe između 0 i 1, a drugi kad pređe između k − 1 i k. Prozor je ispravan kad su jednaki. Bez njih bi se na svakom koraku prolazilo kroz 26 mesta.</p>`],
      ["Složenost", `<p><b>Vreme, O(26 · n)</b>: jedan prolaz je O(n), jer se nijedan kraj ne vraća, a prolaza je najviše 26. Kad je k veliko, ima ih manje: za t vrsta treba bar t · k mesta. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${code("usize::from(*count == 1)")} pretvara poređenje u 0 ili 1, bez skoka.</li><li>Pri izlasku se poredi <b>pre</b> smanjenja: ako je komada bilo tačno k, posle toga ih više nije dovoljno.</li><li>${code("bytes.len() / k")} je 0 kad je k veće od teksta. Opseg ${code("1..=0")} je prazan, pa se vraća 0 bez posebnog slučaja.</li></ul>`],
    ],
  };

  // ---------- 3. podeli pa vladaj ----------
  const LEVEL = 256, STEP = 18;
  const split = {
    id: "deljenje", tab: "3. Podeli na retkim slovima", name: "Podeli na retkim slovima", file: "split", best: true, technique: ["Divide and conquer", "Recursion", "Counting"], title: "Slovo kojeg je premalo seče tekst na komade", height: 390,
    time: "O(n · 26)", space: "O(1)",
    lead: "Prebroj slova u delu. Ako nekog ima manje od k, ono ne može ni u jedan ispravan deo, pa se tu preseče. Za svaki komad se postavi isto pitanje.",
    pro: "Najbrže na svakom merenom rasporedu; najčešće je dovoljno nekoliko prolaza", con: "Postoje tekstovi na kojima se spušta svih 26 nivoa, i tada je prednost mala",
    why: [["Zašto je izabrano", "Ista granica u najgorem slučaju kao prozor, a na običnom tekstu desetinama puta brže."], ["Ključ", "Svako sečenje zauvek izbaci bar jednu vrstu slova, pa dubina ne može da pređe 26."]],
    frames({ s, k }) {
      const f = [], bars = [];
      let best = 0, deepest = 0, toldAgain = false;
      const snap = (o) => f.push({ best, bars: bars.map((b) => ({ ...b })), ...o });
      const walk = (l, r, depth) => {
        const part = s.slice(l, r), bar = { l, r, depth, state: "active" };
        bars.push(bar); deepest = Math.max(deepest, depth + 1);
        if (part.length < k) {
          bar.state = "ghost";
          snap({ l, r, hl: ["if part.len() < k {"], say: `Komad ${code(part)} ima ${letters(part.length)}, manje od k = ${k}. Tu ne staje ni jedna vrsta, pa vraća 0 bez brojanja.` });
          return 0;
        }
        const rare = rareIn(part, k), c = tally(part), whole = tally(s), again = rare.find((x) => whole[x] >= k);
        if (!rare.length) {
          bar.state = "found";
          const better = part.length > best; best = Math.max(best, part.length);
          snap({ l, r, part, good: true, hl: ["if !part.iter().any(rare)", "return part.len();"], say: `${depth ? "Komad" : "Ceo tekst"} ${code(part)}: svakog slova ima bar ${k}. Ispravan je ceo, i ne deli se dalje. Vraća ${part.length}${better && depth ? ", najviše do sada" : ""}.` });
          return part.length;
        }
        snap({ l, r, part, rare, hl: ["counts[usize::from(byte - b'a')] += 1;", "let rare = |byte: &u8| counts[usize::from(byte - b'a')] < k;"], say: `${depth ? `Komad ${code(part)}` : `Ceo tekst, ${letters(part.length)}`}: premalo ima ${plural(rare.length, "slova", "slova", "slova")} ${rare.map((x) => `${code(x)} (${c[x]})`).join(", ")}.${again && !toldAgain ? (toldAgain = true, ` Slova ${code(again)} u celom tekstu ima ${whole[again]}, a ovde samo ${c[again]}. <b>Zato se broji ponovo za svaki komad</b>, a ne jednom na početku.`) : ""}` });
        const pieces = cut(s, l, r, rare).filter(([a, b]) => b > a);
        bar.state = "seen";
        snap({ l, r, part, rare, cut: true, hl: ["let pieces = part.split(rare);"], say: pieces.length ? `Preseče se na svakom retkom slovu, i ono se odbaci. ${plural(pieces.length, "Ostaje", "Ostaju", "Ostaje")} ${pieces.map(([a, b]) => code(s.slice(a, b))).join(", ")}, a u ${plural(pieces.length, "njemu", "njima", "njima")} najviše ${kindsOf(new Set(part).size - rare.length)} slova umesto ${new Set(part).size}.` : "Retka su sva slova, pa posle sečenja ostaju samo prazni komadi. Ovaj deo vraća 0." });
        return Math.max(0, ...pieces.map(([a, b]) => walk(a, b, depth + 1)));
      };
      walk(0, s.length, 0);
      snap({ ...answerFrame(s, k), hl: ["longest(s.as_bytes(), k as usize) as i32"], say: `Najveći broj koji se vratio je <b>${best}</b>. Deljenje je išlo ${deepest} ${plural(deepest, "nivo", "nivoa", "nivoa")} u dubinu, a na svakom nivou se svako slovo broji najviše jednom.` });
      return f;
    },
    draw(f, { s, k }) {
      const n = s.length;
      return [...top(`k = ${k}`, `najduže do sada: ${f.best}`), ...row(s, f, (i) => (i < f.l || i >= f.r ? "dim" : f.rare?.includes(s[i]) ? (f.cut ? "ghost" : "compare") : "idle")), ...(f.part != null ? countRow(s, f.part, k, 166, "koliko kojeg slova ima u ovom delu") : []),
        ...f.bars.map((b) => mark.cell(`b${b.depth}_${b.l}`, left(b.l, n), LEVEL + b.depth * STEP, (b.r - b.l) * (S + GAP) - GAP, STEP - 6, "", { state: b.state })), label("lv", W / 2, 382, "svaki red je jedan nivo deljenja", { anchor: "middle", size: 13 })];
    },
    article: [
      ["Ideja", `<p>Umesto pitanja „gde počinje najduži deo“ postavlja se pitanje „preko čega sigurno ne može“. Slovo kojeg u delu ima manje od k je takva prepreka: svaki manji deo ga ima isto toliko ili manje. Ispravan deo je zato ceo između dve prepreke.</p>`],
      ["Zašto je tačno", `<p>Ako retkih slova nema, ceo deo je ispravan, a duži u njemu ne postoji. Ako ih ima, nijedan ispravan deo ne sadrži nijedno od njih, pa je svaki unutar jednog komada. Najveći odgovor među komadima je zato odgovor za ceo deo. Ostalo je ${concept("podeli-pa-vladaj", "podeli pa vladaj")}.</p>`],
      ["Zašto se dubina zaustavlja na 26", `<p>Slovo na kome se seče postoji u delu, a ne postoji ni u jednom njegovom komadu. Zato komad ima bar jednu vrstu manje. Deo sa 26 vrsta daje komade sa najviše 25, i tako redom do jedne. Deo sa jednom vrstom je ili ceo ispravan ili kraći od k. Nivoa je dakle najviše 26, ma koliko tekst bio dug.</p>`],
      ["Tačna složenost", `
        <p>Komadi istog nivoa se ne preklapaju, pa se na jednom nivou svako slovo pročita stalan broj puta: jednom za brojanje, i najviše po jednom za proveru i sečenje. Ukupno <b>O(D · n)</b>, gde je D broj različitih slova, dakle najviše 26 · n. Za stalnu azbuku je to O(n), a ne O(n²) kao kod deljenja koje može da odseče jedno po jedno mesto.</p>
        <p>Granica se i dostiže. Za k = 2 uzmi mnogo ${code("a")}, pa ${code("bcbdcedfe…")}. U celom tekstu je jedino poslednje novo slovo samo jednom. Kad se na njemu preseče, usamljeno ostane prethodno, i svaki put otpadne jedna vrsta, a ostane skoro ceo tekst. To je raspored „lestvica“ u merenju.</p>
        <p><b>Memorija, O(1)</b>: tabela od 26 brojača po nivou, dakle najviše oko 5 KB na stack-u. Slova se ne kopiraju.</p>`],
      ["Zamke", `<ul><li><b>Sečenje samo na jednom retkom slovu</b> je tačno, ali daje više nivoa nego što treba. Ovde se seče na svima odjednom.</li><li><b>Brojanje samo jednom, za ceo tekst.</b> U komadu slova može da bude premalo iako ga ukupno ima dovoljno.</li><li><b>Prazni komadi.</b> Dva retka slova zaredom daju prazan komad. Provera ${code("part.len() < k")} ga odmah vrati, jer je k bar 1.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("split", "split")} nad isečkom prima uslov, i vraća poglede u isti tekst. Razdvajač ne ulazi ni u jedan komad.</li><li>${code("rare")} je zatvorena funkcija koja samo čita brojače. Zato može da se preda dvaput, i u ${code("any")} i u ${code("split")}.</li><li>${code("longest")} je unutar glavne funkcije, da bi kopirano rešenje radilo. ${concept("rekurzija", "Rekurzija")} je ovde bezbedna za stack, jer dubina ne zavisi od dužine teksta.</li></ul>`],
    ],
  };

  LC.start({
    number: 395, title: "Longest Substring with At Least K Repeating Characters", difficulty: "Srednje", url: "https://leetcode.com/problems/longest-substring-with-at-least-k-repeating-characters/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "najduzi-deo",
      summary: "Nađi dužinu najduže podniske u kojoj se svako prisutno slovo javlja bar k puta.",
      topics: ["Recursion", "Sliding window", "Strings"],
      techniques: ["Brute force", "Counting", "Direct addressing", "Divide and conquer", "Recursion", "Sliding window"],
      structures: ["Array", "String"],
      rust: ["any and all", "as_bytes", "enumerate", "Slice", "split"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 16 }, { id: "k", label: "k", size: 3 }],
      presets: [
        { label: "Deli se dvaput", values: { s: "cdedcabbaab", k: "2" } },
        { label: "LeetCode 1", values: { s: "aaabb", k: "3" } },
        { label: "LeetCode 2", values: { s: "ababbc", k: "2" } },
        { label: "Lestvica: vrsta po vrsta", values: { s: "aaabcbdcedfe", k: "2" } },
        { label: "Dovoljno samo u celini", values: { s: "aabcabb", k: "3" } },
        { label: "Ceo tekst", values: { s: "abcabcabc", k: "3" } },
        { label: "k veće od teksta", values: { s: "aabb", k: "5" } },
      ],
      parse(v) {
        const s = v.s.trim(), k = Number(v.k);
        if (!s.length) throw new Error("Tekst ima bar jedno slovo.");
        if (s.length > MAX.s) throw new Error(`Za prikaz je dozvoljeno najviše ${MAX.s} slova.`);
        if (!/^[a-z]+$/.test(s)) throw new Error("Dozvoljena su samo mala engleska slova.");
        if (!/^\d+$/.test(String(v.k).trim()) || k < 1 || k > MAX.k) throw new Error(`Za prikaz je k ceo broj od 1 do ${MAX.k}.`);
        return { s, k };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX.s), many = 1 + Math.floor(rnd() * 7);
        return { s: Array.from({ length: n }, () => "abcdefg"[Math.floor(rnd() * (1 + Math.floor(rnd() * many)))]).join(""), k: 1 + Math.floor(rnd() * (rnd() < 0.7 ? 3 : MAX.k)) };
      },
      /** Nezavisno od scena: od najduže dužine naniže, da li postoji ispravan deo. */
      valid({ s, k }, [ans]) {
        for (let len = s.length; len > 0; len--) for (let i = 0; i + len <= s.length; i++) {
          const part = s.slice(i, i + len);
          if ([...part].every((c) => part.split(c).length - 1 >= k)) return ans === len;
        }
        return ans === 0;
      },
    },
    scenes: [task, brute, windows, split],
    compare: {
      nLabel: "broj slova", race: [10, 100, 1000, 10000],
      layouts: [["mixed", "slučajno, k je prosek"], ["small_k", "slučajno, k = 2"], ["ladder", "lestvica, k = 2"], ["none", "nijedno slovo nema k"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst od 26 vrsta slova (za 10 slova tri vrste). „Lestvica“ je najgori slučaj za deljenje: svako sečenje izbaci jednu vrstu i ostavi skoro ceo tekst. „Nijedno slovo nema k“ je najgore za grubu silu: odgovor je 0, pa ne može ranije da stane. Prozoru je najgore kad proba svaki broj vrsta, na slučajnom tekstu.",
      verdictTitle: "Izabrano: podeli na retkim slovima",
      verdict(bench, num) {
        const N = 10000, at = (l, n = N) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const m = at("mixed"), two = at("small_k"), l = at("ladder"), z = at("none"), kinds = { mixed: "k je prosek", small_k: "k = 2", ladder: "lestvica", none: "nijedno nema k" }, names = { brute_force: "gruba sila", window_per_count: "prozor" };
        const loses = Object.keys(kinds).flatMap((q) => bench[q].flatMap((r) => Object.keys(names).filter((c) => r[c] < r.split * 0.97).map((c) => `${names[c]}, ${kinds[q]}, n = ${num(r.n)}: ${t(r[c])} prema ${t(r.split)}`)));
        return `<p>Najviše 26 nivoa, a na slučajnom tekstu obično jedan do tri. Za ${num(N)} slučajnih slova mu treba ${t(m.split)} kad je k prosečan broj komada, i ${t(two.split)} kad je k = 2.</p>
        <ul><li><b>Zašto ne prozor po broju vrsta:</b> ista granica, O(26 · n), ali je prozor plaća skoro uvek, a deljenje samo na posebno sastavljenom tekstu. Razlika je ${x(m.window_per_count, m.split)} puta kad je k prosek i ${x(two.window_per_count, two.split)} puta za k = 2.</li>
        <li><b>Najgori slučaj za deljenje:</b> na lestvici mu treba ${t(l.split)}, ${x(l.split, two.split)} puta više nego kad se ne deli. Prozoru za isti tekst treba ${t(l.window_per_count)}.</li>
        <li><b>Zašto ne gruba sila:</b> kad ispravnog dela nema, ${t(z.brute_force)} prema ${t(z.split)}, dakle ${x(z.brute_force, z.split)} puta. Kad je ispravan skoro ceo tekst, stane odmah i razlika je mala: ${t(two.brute_force)} prema ${t(two.split)} za k = 2.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini i rasporedu nije sporije za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Dva načina da se izbegne nemonoton uslov", `
          <table><thead><tr><th>rešenje</th><th>šta uradi sa uslovom</th><th>prolaza kroz tekst</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>proverava ga za svaki deo</td><td>do n / 2</td></tr>
          <tr><td>prozor po broju vrsta</td><td>doda mu monoton uslov, i proba svih 26</td><td>onoliko koliko ima vrsta</td></tr>
          <tr><td>podeli na retkim slovima</td><td>koristi mesta preko kojih ispravan deo ne može</td><td>onoliko koliko ima nivoa</td></tr></tbody></table>
          <p>Kod prozora je broj prolaza poznat unapred. Kod deljenja zavisi od teksta, i skoro uvek je manji.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Uslov oblika „svega što je tu mora da bude dovoljno“:</b> deljenje. Radi i kad vrste nisu slova, nego šifre proizvoda ili senzori, sa brojačima u ${concept("hashmap", "HashMap")}. Dubina je tada najviše broj vrsta, a njih može da bude mnogo.</li>
          <li><b>Vrsta je mnogo:</b> oba rešenja gube granicu 26 · n. Prozoru tada ostaje n / k prolaza, a deljenju oprez sa dubinom rekurzije.</li>
          <li><b>Uslov oblika „najviše k različitih“:</b> monoton je, i dovoljan je jedan prozor, zadatak ${problem("0340", "longest_k_distinct", "340", "stalni_prozor")}.</li></ul>`],
        ["Srodni zadaci", `
          <p>Tri prozora sa tri različita uslova. U zadatku ${problem("0003", "longest_substring", "3", "poslednji_polozaj")} se ispravnost produžavanjem samo gubi, pa se traži najduži deo. U zadatku ${problem("0076", "minimum_window", "76", "prozor")} se produžavanjem samo dobija, pa se traži najkraći. Ovde ne važi ni jedno ni drugo.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Deljenje na prvom retkom slovu, na dva dela.</b> Ista ideja, i tačna, ali dubina tada zavisi od broja retkih slova, a ne od broja vrsta. Na tekstu punom retkih slova to može da bude hiljade poziva u dubinu.</li>
          <li><b>Stek umesto rekurzije.</b> Isti komadi, istim redom. Sa dubinom do 26 nema šta da se dobije.</li>
          <li><b>Prefiksni brojači za svako slovo.</b> Broj svakog slova u bilo kom delu bez čitanja dela, ali uz tabelu od 26 · n brojeva, koju treba prvo popuniti. To je već cena najgoreg slučaja izabranog rešenja.</li></ul>`],
      ],
    },
  });
})();
