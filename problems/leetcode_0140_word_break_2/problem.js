// Word Break II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 17, MAX_WORDS = 8, MAX_LETTERS = 40, LIMIT = 36, LINES = 4;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => code(t === "" ? "prazno" : esc(t));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const sentencesOf = (n) => `${n} ${plural(n, "rečenica", "rečenice", "rečenica")}`;
  const callsOf = (n) => `${n} ${plural(n, "poziv", "poziva", "poziva")}`;
  const list = (ws) => ws.map(q).join(", ");
  const say = (s, parts) => parts.map(([a, b]) => s.slice(a, b)).join(" ");

  /** finish[i]: tekst od mesta i do kraja se rastavlja. */
  function finishes(s, words) {
    const n = s.length, fin = Array(n + 1).fill(false);
    fin[n] = true;
    for (let at = n - 1; at >= 0; at--) for (let end = at + 1; end <= n; end++) if (fin[end] && words.includes(s.slice(at, end))) fin[at] = true;
    return fin;
  }
  /** Sve rečenice, redom kojim ih nalazi vraćanje unazad. */
  function sentences(s, words) {
    const out = [], fin = finishes(s, words);
    (function go(at, parts) {
      if (at === s.length) return void out.push(parts);
      for (let end = at + 1; end <= s.length; end++) if (fin[end] && words.includes(s.slice(at, end))) go(end, [...parts, [at, end]]);
    })(0, []);
    return out;
  }

  // ---------- zajedničko crtanje ----------
  // Slovo i stoji u koloni i, a mesto k (rez pre slova k) u koloni k. Mesto n je kraj teksta.
  const geo = (n) => { const P = Math.min(54, Math.floor(720 / (n + 1))); return { P, S: P - 8 }; };
  const left = (n, i) => { const { P, S } = geo(n); return C - ((n + 1) * P - (P - S)) / 2 + i * P; };
  const letters = (s, y, state = () => "idle") => [...s].map((c, i) => mark.cell("c" + i, left(s.length, i), y, geo(s.length).S, 40, c, { state: state(i), sub: i }));
  const pieces = (s, parts, y, state = () => "seen") => parts.map(([a, b], k) => mark.cell(`p${a}_${b}`, left(s.length, a), y, (b - a - 1) * geo(s.length).P + geo(s.length).S, 30, s.slice(a, b), { state: state(k), size: 15 }));
  const spots = (s, y, val, state, key = "k") => Array.from({ length: s.length + 1 }, (_, k) => mark.cell(key + k, left(s.length, k), y, geo(s.length).S, 34, val(k), { state: state(k), size: 15, sub: k === s.length ? "kraj" : "" }));
  function dict(words, y, state = () => "idle") {
    const w = words.map((x) => x.length * 10 + 20), gap = 8, total = w.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    let x = C - total / 2;
    return [mark.text("dl", C, y - 8, "rečnik", { anchor: "middle", cls: "label", size: 13 }), ...words.map((word, i) => { const m = mark.cell("w" + i, x, y, w[i], 30, word, { state: state(i), size: 15 }); x += w[i] + gap; return m; })];
  }
  /** Nađene rečenice, najviše LINES redova. */
  function found(lines, y) {
    const shown = lines.slice(0, LINES).map((t, k) => mark.text("r" + k, C, y + 20 + k * 20, `„${t}“`, { anchor: "middle", size: 15 }));
    const more = lines.length > LINES ? [mark.text("rmore", C, y + 20 + LINES * 20, `i još ${lines.length - LINES}`, { anchor: "middle", cls: "label", size: 13 })] : [];
    return [mark.text("rl", C, y, lines.length ? `nađeno: ${sentencesOf(lines.length)}` : "nađeno: ništa", { anchor: "middle", cls: "label", size: 13 }), ...shown, ...more];
  }
  const mid = (key, y, t, o = {}) => mark.text(key, C, y, t, { anchor: "middle", ...o });
  const label = (key, y, t) => mid(key, y, t, { cls: "label", size: 13 });
  const counter = (t) => mark.text("count", C, 18, t, { anchor: "middle", cls: "label", size: 13 });
  const yes = (v) => (v === null || v === undefined ? "" : v ? "da" : "ne");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Sve rečenice koje se kriju u tekstu bez razmaka", height: 370,
    lead: "Kao u zadatku 139, ali se ne pita samo da li može: treba vratiti svaki način da se tekst iseče na reči iz rečnika, kao rečenice sa razmacima.",
    frames({ s, words }) {
      const f = [], all = sentences(s, words), lines = [];
      f.push({ parts: [], lines: [], say: `Dato je ${q(s)} i rečnik ${list(words)}. Svaki raspored razmaka u kom je svaki komad reč iz rečnika je jedna rečenica odgovora.` });
      const fin = finishes(s, words);
      const dead = []; // početak koji je reč, a iza njega se ne stiže do kraja
      for (let at = 0; at < s.length && !dead.length; at++) for (let end = at + 1; end <= s.length; end++) if (words.includes(s.slice(at, end)) && !fin[end] && all.some((p) => p.some(([a]) => a === at))) { dead.push([at, end]); break; }
      for (const p of all.slice(0, 5)) { lines.push(say(s, p)); f.push({ parts: p, lines: [...lines], good: true, say: `${q(say(s, p))}: svaki komad je reč iz rečnika. To je ${lines.length}. rečenica.` }); }
      if (dead.length) { const [a, b] = dead[0]; f.push({ parts: [[a, b]], lines: [...lines], bad: b, say: `Zamka: ${q(s.slice(a, b))} je reč, ali od mesta ${b} ostaje ${q(s.slice(b))}, i to se ne rastavlja. Pretraga koja to ne zna unapred uđe u ovu slepu ulicu i tamo traći vreme.` }); }
      f.push({ parts: [], lines: all.map((p) => say(s, p)), ok: true, answer: all.map((p) => say(s, p)), say: all.length ? `Ukupno <b>${sentencesOf(all.length)}</b>. Redosled u odgovoru nije bitan.` : "Nijedan raspored ne stiže do kraja, pa je odgovor <b>prazan spisak</b>." });
      return f;
    },
    draw: (f, { s, words }) => [...letters(s, 40, (i) => (f.bad !== undefined && i >= f.bad ? "compare" : f.good ? "found" : f.parts.some(([a, b]) => i >= a && i < b) ? "active" : "idle")),
      ...pieces(s, f.parts, 104, () => (f.good ? "found" : "active")),
      ...dict(words, 176, (i) => (f.parts.some(([a, b]) => s.slice(a, b) === words[i]) ? (f.good ? "found" : "active") : "idle")),
      ...found(f.lines, 236)],
    article: [
      ["Šta se traži", `
        <p>Dat je tekst ${code("s")} i rečnik. Treba vratiti sve načine da se u tekst ubace razmaci tako da svaki deo bude reč iz rečnika. Redosled rečenica nije bitan.</p>
        <pre>"catsanddog", ["cat","cats","and","sand","dog"]
  -> ["cats and dog", "cat sand dog"]
"pineapplepenapple", ["apple","pen","applepen","pine","pineapple"]
  -> ["pine apple pen apple", "pineapple pen apple", "pine applepen apple"]
"catsandog", ["cats","dog","sand","and","cat"]
  -> []</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 20 znakova, a rečnik od 1 do 1.000 različitih reči, svaka do 10 slova.</li>
        <li>Sve je od malih slova engleske azbuke.</li>
        <li>Odgovor nema više od 10⁵ rečenica.</li></ul>
        <p>Tekst je kratak baš zato što odgovor može da bude ogroman: za ${code("aaa…a")} od 20 slova i reči ${code("a")} i ${code("aa")} rečenica ima 10.946.</p>`],
      ["Šta je teško", `
        <p>Samo ispisivanje odgovora košta onoliko koliko ima rečenica, i to se ne može izbeći. Teško je <b>ne raditi ništa više od toga</b>. Pretraga koja ne zna unapred gde je slepa ulica može da potroši milione koraka na tekst koji nema nijednu rečenicu, kao ${code('"aaa…ab"')}.</p>`],
      ["Veza sa zadatkom 139", `
        <p><a href="../leetcode_0139_word_break/index.html">Word Break</a> pita samo „da li“. Taj odgovor je ovde alat: tabela koja za svako mesto kaže da li se ostatak rastavlja omogućava da pretraga ulazi samo tamo odakle sigurno stiže do kraja. Tako radi izabrano rešenje.</p>`],
      ["Gde se ovo sreće", `
        <p>Razdvajanje heštegova i imena domena (${code("expertsexchange")}), predlozi u pretrazi kad korisnik zaboravi razmak, i tekst na jezicima bez razmaka. Tamo se iz svih rasporeda bira najverovatniji, ali prvi korak je isti: znati koje rasporede rečnik uopšte dozvoljava.</p>`],
    ],
  };

  // ---------- 1. vraćanje unazad ----------
  const back = {
    id: "vracanje", tab: "1. Vraćanje unazad", name: "Vraćanje unazad", file: "backtracking", title: "Probaj svaku reč, pa se vrati i probaj sledeću", height: 370,
    time: "O(n · 2ⁿ)", space: "O(n)",
    lead: "Rečenica se gradi reč po reč. Na svakom mestu se proba svaki početak ostatka koji je u rečniku; posle povratka se reč skida i proba sledeća.",
    pro: "Najkraće i najprirodnije rešenje", con: "Ne zna za slepe ulice, pa ih obilazi sve, i kad rečenica nema",
    why: [["Prednost", "Kad skoro svaki put vodi do rečenice, nema šta da se uštedi, pa je brzo kao ostala."], ["Mana", "Za <code>aaa…ab</code> od 20 slova radi desetine milisekundi, a odgovor je prazan."]],
    frames({ s, words }) {
      const f = [], n = s.length, longest = Math.max(...words.map((w) => w.length)), lines = [];
      let calls = 0, drawn = 0, hidden = false, saidPop = false, saidDead = false;
      const snap = (o) => { if (drawn++ < LIMIT) f.push({ calls, lines: [...lines], ...o }); else hidden = true; };
      (function walk(at, parts) {
        calls++;
        if (at === n) { lines.push(say(s, parts)); snap({ parts, at, good: true, hl: ["out.push(path.join(\" \"));"], say: `Stiglo se do kraja: ${q(say(s, parts))} je rečenica.` }); return; }
        let any = false;
        for (let end = at + 1; end <= Math.min(n, at + longest); end++) {
          const w = s.slice(at, end);
          if (!words.includes(w)) continue;
          any = true;
          snap({ parts: [...parts, [at, end]], at, end, hl: ["if words.contains(word) {"], say: `Od mesta ${at}: ${q(w)} je reč. Dodaje se rečenici i nastavlja od mesta ${end}.` });
          walk(end, [...parts, [at, end]]);
          snap({ parts, at, pop: true, hl: ["path.pop();"], say: `Povratak na mesto ${at}. ${q(w)} se skida${saidPop ? "" : ", da bi se probala duža reč sa istog mesta. Isti niz se koristi za sve rečenice, pa se ne kopira"}.` });
          saidPop = true;
        }
        if (!any) { snap({ parts, at, dead: true, hl: ["for end in at + 1..=s.len().min(at + longest) {"], say: `Od mesta ${at} nijedan početak ostatka ${q(s.slice(at))} nije reč. Slepa ulica.${saidDead ? "" : " Ovo rešenje to saznaje tek kad stigne ovde, i to svaki put iznova."}` }); saidDead = true; }
      })(0, []);
      f.push({ parts: [], calls, lines: [...lines], ok: true, answer: [...lines], hl: ["walk(&s, 0, &words, longest, &mut Vec::new(), &mut out);"], say: `Gotovo: <b>${sentencesOf(lines.length)}</b>, uz ${callsOf(calls)}.${hidden ? " Prikazan je samo početak pretrage." : ""}` });
      return f;
    },
    draw: (f, { s, words }) => [counter(`poziva: ${f.calls}`), ...letters(s, 40, (i) => (f.ok ? "idle" : f.dead && i >= f.at ? "compare" : f.good ? "found" : f.end !== undefined && i >= f.at && i < f.end ? "active" : f.parts.some(([a, b]) => i >= a && i < b) ? "seen" : "idle")),
      ...pieces(s, f.parts, 104, (k) => (f.good ? "found" : f.end !== undefined && k === f.parts.length - 1 ? "active" : "seen")),
      ...dict(words, 176, (i) => (f.end !== undefined && s.slice(f.at, f.end) === words[i] ? "active" : "idle")),
      ...found(f.lines, 236)],
    article: [
      ["Ideja", `
        <p>${concept("vracanje-unazad", "Vraćanje unazad")}: rečenica se gradi reč po reč, a ${code("path")} je ono što je do sada izabrano. Na mestu ${code("at")} se proba svaki komad ${code("s[at..end]")} koji je u rečniku. Kad se stigne do kraja teksta, ${code("path")} je jedna rečenica.</p>`],
      ["Zašto je tačno", `
        <p>Svaka rečenica je niz reči, i svaka počinje na mestu gde se prethodna završila. Pretraga na svakom mestu proba svaku moguću sledeću reč, pa obiđe svaki takav niz tačno jednom. Dve rečenice se razlikuju u nekoj reči, pa se i pretraga za njih rastaje na tom mestu.</p>`],
      ["Gde gubi vreme", `
        <p>U ${code('"aaa…ab"')} sa rečima ${code("a")} do ${code("aaaaaaaaaa")} svaki raspored slova ${code("a")} je put kroz pretragu, a svaki se završi na ${code("b")}. Takvih puteva je oko 2ⁿ⁻², a odgovor je prazan. Pretraga ne pamti da se iz mesta 19 ne stiže nigde, pa to otkriva iznova na svakom putu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 2ⁿ)</b> u najgorem slučaju: do 2ⁿ⁻¹ puteva, a spajanje rečenice košta n. Za 20 slova u zamci to je oko 260.000 puteva bez ijedne rečenice.</p>
        <p><b>Memorija, O(n)</b> za otvorene pozive i ${code("path")}, ne računajući odgovor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("path: Vec<&str>")} drži isečke ulaznog teksta, ne kopije. Životni vek ${code("'a")} kaže da isečci žive koliko i ${code("s")}.</li>
        <li>${concept("push-i-pop", "push i pop")} su ceo „korak napred“ i „korak nazad“.</li>
        <li>${concept("join-i-concat", "join")} spaja reči sa razmakom tek kad je rečenica cela.</li>
        <li>Skup je ${code("HashSet<&str>")}, pa ${code("contains(word)")} prima isečak bez pravljenja novog ${code("String")}-a.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Pamćenje rečenica", file: "memo", title: "Za svako mesto zapiši sve rečenice ostatka", height: 380,
    time: "O(n² · r)", space: "O(n² · r)",
    lead: "Sve rečenice od mesta k do kraja zavise samo od k. Kad se jednom sastave, čuvaju se, a svako sledeće pitanje za k ih samo produži rečju ispred.",
    pro: "Slepa ulica se otkrije jednom: prazan spisak se zapiše", con: "Čuva rečenice za svaki ostatak, pa se tekst kopira iznova",
    why: [["Prednost", "Zamka <code>aaa…ab</code> više nije eksponencijalna."], ["Mana", "Kad rečenica ima mnogo, svaka se sastavlja kroz <code>format!</code> na svakom nivou; u merenju je najsporije sa mnogo rečenica."]],
    frames({ s, words }) {
      const f = [], n = s.length, longest = Math.max(...words.map((w) => w.length)), known = Array(n).fill(null);
      let calls = 0, reads = 0, saidRead = false, saidEmpty = false;
      const snap = (o) => { if (f.length < LIMIT) f.push({ calls, reads, known: known.map((k) => (k ? k.length : null)), ...o }); };
      const tails = (at) => {
        calls++;
        if (known[at] !== null) { reads++; snap({ at, read: true, hl: ["known[at].as_deref().unwrap_or_default()"], say: `Mesto ${at} je već rešeno: ${sentencesOf(known[at].length)}. Samo se čita.${saidRead ? "" : " Vraćanje unazad bi ponovo obišlo ceo ostatak."}` }); saidRead = true; return known[at]; }
        const out = [];
        for (let end = at + 1; end <= Math.min(n, at + longest); end++) {
          const w = s.slice(at, end);
          if (!words.includes(w)) continue;
          if (end === n) { out.push(w); snap({ at, end, hl: ["found.push(word.to_string());"], say: `${q(w)} ide do samog kraja, pa je sama za sebe rečenica ostatka od mesta ${at}.` }); continue; }
          snap({ at, end, hl: ["for tail in tails(s, end, words, longest, known) {"], say: `Od mesta ${at}: ${q(w)} je reč. Traže se sve rečenice od mesta ${end}, pa se svaka produži sa ${q(w)}.` });
          for (const t of tails(end)) out.push(`${w} ${t}`);
        }
        known[at] = out;
        snap({ at, wrote: true, lines: out, hl: ["known[at] = Some(found);"], say: `Mesto ${at}: zapisuje se ${out.length ? sentencesOf(out.length) : "<b>prazan spisak</b>"}.${!out.length && !saidEmpty ? " I prazan spisak se pamti: do ove slepe ulice se više nikad ne ide ponovo." : ""}` });
        if (!out.length) saidEmpty = true;
        return out;
      };
      const a = tails(0);
      f.push({ calls, reads, known: known.map((k) => (k ? k.length : null)), at: 0, lines: a, ok: true, answer: [...a], hl: ["tails(&s, 0, &words, longest, &mut known).to_vec()"], say: `Odgovor su rečenice za mesto 0: <b>${sentencesOf(a.length)}</b>. Poziva je bilo ${calls}, od toga ${reads} samo čitanje.` });
      return f;
    },
    draw: (f, { s, words }) => [counter(`poziva: ${f.calls}, pročitano: ${f.reads}`), ...letters(s, 40, (i) => (f.ok ? "idle" : f.end !== undefined && i >= f.at && i < f.end ? "active" : i >= f.at ? "seen" : "idle")),
      label("kl", 120, "broj rečenica od tog mesta do kraja"),
      ...spots(s, 132, (k) => (k === s.length ? "" : f.known[k] ?? ""), (k) => (k === f.at && !f.ok ? (f.read ? "found" : f.wrote ? "active" : "compare") : k === s.length || f.known[k] !== null ? (f.known[k] === 0 ? "dim" : "seen") : "ghost")),
      ...dict(words, 210, (i) => (f.end !== undefined && s.slice(f.at, f.end) === words[i] ? "active" : "idle")),
      ...found(f.lines ?? [], 262)],
    article: [
      ["Ideja", `
        <p>Rečenice ostatka od mesta k ne zavise od toga kako se do k stiglo. Zato se mogu sastaviti jednom i zapisati: ${concept("memoizacija", "memoizacija")}, ali umesto broja ili „da/ne“ pamti se ceo spisak rečenica.</p>
        <pre>rečenice(k) = za svaku reč s[k..e]:  reč + " " + svaka iz rečenice(e)</pre>`],
      ["Prazan spisak je odgovor", `
        <p>${code("None")} znači „nije računato“, a ${code("Some(vec![])")} „nema nijedne rečenice“. Baš taj drugi slučaj spašava zamku ${code('"aaa…ab"')}: svako mesto se jednom proglasi slepom ulicom i posle se samo čita.</p>`],
      ["Zašto je tačno", `
        <p>Spisak za mesto k sadrži tačno one rečenice čija je prva reč neki ${code("s[k..e]")} iz rečnika, a ostatak rečenica za mesto e. To je ista podela kao kod vraćanja unazad, samo se ostaci ne obilaze iznova.</p>`],
      ["Složenost i gde je skupo", `
        <p><b>Vreme i memorija, O(n² · r)</b>, gde je r broj rečenica u odgovoru. Svako mesto čuva najviše r rečenica dužine do 2n, a mesta ima n.</p>
        <p>Pravi trošak je kopiranje. Rečenica od deset reči nastaje kroz deset ${code("format!")}-a: na svakom nivou se pravi nov, duži tekst. Za ${code("aaa…a")} od 20 slova to je u merenju najsporije rešenje, sporije i od vraćanja unazad.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija vraća ${code("&'m [String]")}, pozajmicu iz ${code("known")}, pa se zapisani spisak ne kopira pri čitanju.</li>
        <li>${code("as_deref()")} pravi od ${code("&Option<Vec<String>>")} jedan ${code("Option<&[String]>")}, a ${code("unwrap_or_default()")} daje prazan isečak ako ga nema.</li>
        <li>Pozajmica za pisanje se predaje rekurzivnom pozivu i vraća pre sledećeg; zato ${code("for tail in tails(...)")} prolazi, a čitanje ${code("known")} u istoj petlji ne bi.</li></ul>`],
    ],
  };

  // ---------- 3. odsecanje ----------
  const pruned = {
    id: "odsecanje", tab: "3. Odsecanje", name: "Odsecanje slepih ulica", file: "pruned", title: "Prvo saznaj odakle se stiže do kraja, pa ulazi samo tamo", height: 420, best: true, technique: ["DP over prefixes", "Pruning", "Backtracking"],
    time: "O(n · (L + r))", space: "O(n)",
    lead: "Tabela iz zadatka 139, računata od kraja, kaže za svako mesto da li se ostatak rastavlja. Vraćanje unazad zatim ulazi samo u ta mesta, pa nijedan korak nije uzaludan.",
    pro: "Svaki korak pretrage je deo neke rečenice; najbrže u merenju", con: "Dva prolaza umesto jednog",
    why: [["Zašto je izabrano", "Najbolja složenost zajedno sa vezama unazad, a brže od njih na svim merenim dužinama osim najkraćih: nema spiskova veza ni okretanja reči."], ["Zamka", "Bez tabele bi ovo bilo obično vraćanje unazad, a ono u zamci <code>aaa…ab</code> radi milionima koraka."]],
    frames({ s, words }) {
      const f = [], n = s.length, longest = Math.max(...words.map((w) => w.length)), fin = Array(n + 1).fill(null), lines = [];
      fin[n] = true;
      f.push({ fin: [...fin], lines: [], hl: ["finish[n] = true;"], say: "Prvi prolaz ide od kraja. Prazan ostatak se uvek rastavlja, pa je finish[n] <b>da</b>." });
      for (let at = n - 1; at >= 0; at--) {
        let hit = null;
        for (let end = at + 1; end <= Math.min(n, at + longest) && hit === null; end++) if (fin[end] && words.includes(s.slice(at, end))) hit = end;
        fin[at] = hit !== null;
        f.push({ fin: [...fin], at, hit, lines: [], hl: ["finish[at] = (at + 1..=last).any(fits);"], say: hit !== null ? `Mesto ${at}: ${q(s.slice(at, hit))} je reč, a od mesta ${hit} se stiže do kraja. finish[${at}] je <b>da</b>.` : `Mesto ${at}: nijedna reč odavde ne vodi do mesta sa <b>da</b>. Ovo je slepa ulica.` });
      }
      if (!fin[0]) {
        f.push({ fin: [...fin], at: 0, lines: [], ok: true, answer: [], hl: ["if finish[0] {"], say: "finish[0] je <b>ne</b>: ceo tekst se ne rastavlja. Pretraga se uopšte ne pokreće, i odgovor je prazan spisak." });
        return f;
      }
      let saidSkip = false;
      (function walk(at, parts) {
        for (let end = at + 1; end <= Math.min(n, at + longest); end++) {
          const w = s.slice(at, end);
          if (!words.includes(w)) continue;
          if (!fin[end]) { if (!saidSkip) { f.push({ fin: [...fin], parts, at, end, skip: true, lines: [...lines], hl: ["if !finish[end] || !words.contains(&s[at..end]) {"], say: `${q(w)} jeste reč, ali finish[${end}] je <b>ne</b>. Pretraga tu ne ulazi: zna unapred da odatle nema nijedne rečenice.` }); saidSkip = true; } continue; }
          const next = [...parts, [at, end]];
          if (end === n) { lines.push(say(s, next)); f.push({ fin: [...fin], parts: next, at, end, good: true, lines: [...lines], hl: ["out.push(line.clone());"], say: `${q(w)} stiže do kraja: ${q(say(s, next))} je rečenica.` }); }
          else { f.push({ fin: [...fin], parts: next, at, end, lines: [...lines], hl: ["line.push_str(&s[at..end]);"], say: `${q(w)} je reč, i od mesta ${end} se sigurno stiže do kraja. Dodaje se rečenici.` }); walk(end, next); }
        }
      })(0, []);
      f.push({ fin: [...fin], lines: [...lines], ok: true, answer: [...lines], hl: ["walk(0, longest, &s, &words, &finish, &mut line, &mut out);"], say: `Gotovo: <b>${sentencesOf(lines.length)}</b>, i nijedan korak pretrage nije završio u slepoj ulici.` });
      return f.length > LIMIT ? [...f.slice(0, LIMIT - 1), f.at(-1)] : f;
    },
    draw(f, { s, words }) {
      const n = s.length, { S } = geo(n), x = (k) => left(n, k) + S / 2, second = f.parts !== undefined;
      return [...letters(s, 40, (i) => (f.ok ? "idle" : second ? (f.skip && i >= f.at && i < f.end ? "compare" : f.good ? "found" : f.parts.some(([a, b]) => i >= a && i < b) ? (i >= f.at ? "active" : "seen") : "idle") : f.at !== undefined && i >= f.at && i < (f.hit ?? f.at + 1) ? (f.hit !== null ? "active" : "compare") : "idle")),
        ...(second ? pieces(s, f.parts, 104, (k) => (f.good ? "found" : k === f.parts.length - 1 ? "active" : "seen")) : []),
        ...(!second && f.hit !== null && f.hit !== undefined ? [mark.arc(`a${f.at}_${f.hit}`, x(f.at), x(f.hit), 194, { state: "found", lift: 36 })] : []),
        label("fl", 152, "finish[k]: od mesta k se stiže do kraja"),
        ...spots(s, 196, (k) => yes(f.fin[k]), (k) => (!second && k === f.at && !f.ok ? (f.fin[k] ? "found" : "compare") : second && f.skip && k === f.end ? "compare" : f.fin[k] === null ? "ghost" : f.fin[k] ? "seen" : "dim")),
        ...dict(words, 262, (i) => (f.end !== undefined && s.slice(f.at, f.end) === words[i] ? (f.skip ? "compare" : "active") : "idle")),
        ...(second || f.ok ? found(f.lines, 312) : [])];
    },
    article: [
      ["Ideja", `
        <p>Vraćanje unazad gubi vreme samo u slepim ulicama: na mestima iz kojih se ne stiže do kraja. Da li se iz mesta k stiže do kraja je tačno pitanje iz <a href="../leetcode_0139_word_break/index.html">zadatka 139</a>, i odgovor za sva mesta se dobija jednim prolazom od kraja. Pretraga onda reč ${code("s[at..end]")} uzima samo ako je ${code("finish[end]")} tačno. To je ${concept("odsecanje", "odsecanje")} sa savršenim podatkom: odsečeno je tačno ono što ne vodi nikud.</p>`],
      ["Zašto ništa nije uzaludno", `
        <p>Pretraga ulazi samo u mesta sa ${code("finish")} = da. Iz takvog mesta postoji bar jedna reč koja vodi u drugo takvo mesto, i tako do kraja. Zato svaki put koji pretraga započne završi rečenicom. Broj koraka je najviše broj rečenica puta broj reči u rečenici.</p>`],
      ["Prvi prolaz", `
        <p>${code("finish[at]")} je tačno ako postoji reč ${code("s[at..end]")} takva da je ${code("finish[end]")} tačno. Ide se od kraja, pa je ${code("finish[end]")} za end &gt; at već poznat. To je ${concept("dp-nad-prefiksima", "DP nad prefiksima")} okrenut naopako: nad ostacima umesto nad početcima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · (L + r))</b>, gde je L najduža reč, a r broj rečenica. Prvi prolaz proba najviše L reči po mestu. Druga faza ima najviše n koraka po rečenici, a na svakom proba najviše L krajeva. Kad rečenica nema, posle prvog prolaza je kraj: za ${code("aaa…ab")} od 20 slova je to oko dve mikrosekunde, a vraćanje unazad radi desetine milisekundi.</p>
        <p><b>Memorija, O(n)</b>: niz ${code("finish")} i jedna rečenica u izradi, ne računajući odgovor.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Rečenica se gradi u jednom ${code("String")}-u. ${code("push_str")} dodaje reč, a ${code("truncate(mark)")} je vraća na staru dužinu. Ništa se ne zauzima iznova, a ${code("clone")} se pravi samo za gotovu rečenicu.</li>
        <li>${code("String::with_capacity(2 * n)")} zauzme dovoljno za najdužu rečenicu: n slova i manje od n razmaka.</li>
        <li>${code("walk")} ima sedam parametara, koliko clippy dozvoljava bez upozorenja. Struktura sa poljima bi bila čistija, ali duža za kopiranje na LeetCode.</li></ul>`],
    ],
  };

  // ---------- 4. veze unazad ----------
  const links = {
    id: "veze", tab: "4. Veze unazad", name: "DP nad prefiksima sa vezama", file: "prefix_links", title: "Za svaki kraj reči zapamti odakle se do njega stiže", height: 420,
    time: "O(n · (L + r))", space: "O(n · L)",
    lead: "Prolaz od početka beleži, za svako dostižno mesto, sve početke reči koje se tu završavaju. Rečenice se zatim čitaju od kraja, idući vezama unazad do mesta 0.",
    pro: "Ista složenost kao odsecanje, a veze su gotov graf svih rečenica", con: "Spiskovi veza i okretanje reči na kraju koštaju",
    why: [["Prednost", "Isti graf se može upotrebiti i za brojanje rečenica ili najbolju rečenicu, bez ponovne pretrage."], ["Mana", "Malo sporije od odsecanja: pravi n + 1 spiskova i svaku rečenicu okreće pre spajanja."]],
    frames({ s, words }) {
      const f = [], n = s.length, longest = Math.max(...words.map((w) => w.length)), starts = Array.from({ length: n + 1 }, () => []), lines = [];
      f.push({ starts: starts.map((x) => [...x]), lines: [], hl: ["let mut starts: Vec<Vec<usize>> = vec![Vec::new(); n + 1];"], say: "Za svako mesto se pravi prazan spisak početaka. Mesto 0 je dostižno samo po sebi; ostala postaju dostižna kad dobiju bar jednu vezu." });
      for (let end = 1; end <= n; end++) {
        for (let start = Math.max(0, end - longest); start < end; start++) if ((start === 0 || starts[start].length) && words.includes(s.slice(start, end))) starts[end].push(start);
        if (starts[end].length) f.push({ starts: starts.map((x) => [...x]), end, lines: [], hl: ["starts[end].push(start);"], say: `Do mesta ${end} vodi ${starts[end].map((a) => q(s.slice(a, end))).join(" i ")}, iz ${starts[end].length > 1 ? "mesta" : "mesta"} ${starts[end].join(" i ")}.${starts[end].length > 1 ? " Dve veze znače da se rečenice ovde granaju." : ""}` });
      }
      if (!starts[n].length) {
        f.push({ starts: starts.map((x) => [...x]), lines: [], ok: true, answer: [], hl: ["if !starts[n].is_empty() {"], say: "Kraj teksta nema nijednu vezu: do njega se ne stiže. Odgovor je prazan spisak." });
        return f;
      }
      let saidRev = false;
      (function read(end, path) {
        if (end === 0) { const t = [...path].reverse().join(" "); lines.push(t); f.push({ starts: starts.map((x) => [...x]), path: [...path], at: 0, lines: [...lines], good: true, hl: ["let words: Vec<&str> = path.iter().rev().copied().collect();"], say: `Stiglo se do mesta 0: ${q(t)}.${saidRev ? "" : " Reči su skupljane od poslednje ka prvoj, pa se pre spajanja okreću."}` }); saidRev = true; return; }
        for (const a of starts[end]) {
          const p = [...path, s.slice(a, end)];
          f.push({ starts: starts.map((x) => [...x]), path: p, at: a, from: end, lines: [...lines], hl: ["read(s, start, starts, path, out);"], say: `Sa mesta ${end} veza vodi nazad na ${a}: reč ${q(s.slice(a, end))}.` });
          read(a, p);
        }
      })(n, []);
      f.push({ starts: starts.map((x) => [...x]), lines: [...lines], ok: true, answer: [...lines], hl: ["read(&s, n, &starts, &mut Vec::new(), &mut out);"], say: `Gotovo: <b>${sentencesOf(lines.length)}</b>. Svaka veza vodi do mesta 0, jer su upisane samo veze iz dostižnih mesta.` });
      return f.length > LIMIT ? [...f.slice(0, LIMIT - 1), f.at(-1)] : f;
    },
    draw(f, { s, words }) {
      const n = s.length, { S } = geo(n), x = (k) => left(n, k) + S / 2, reading = f.path !== undefined;
      const span = (k) => { if (!reading) return false; let e = n; for (const w of f.path) { if (k < e && k >= e - w.length) return true; e -= w.length; } return false; };
      const arcs = f.starts.flatMap((st, e) => st.map((a) => mark.arc(`a${a}_${e}`, x(a), x(e), 150, { state: reading ? (a === f.at && e === f.from ? "active" : "dim") : e === f.end ? "found" : "seen", lift: 30 })));
      return [...letters(s, 40, (i) => (f.ok ? "idle" : f.good ? "found" : span(i) ? "active" : !reading && f.end !== undefined && i < f.end && f.starts[f.end].some((a) => i >= a) ? "seen" : "idle")),
        ...arcs,
        label("sl", 222, "dostižno mesto: ima bar jednu vezu"),
        ...spots(s, 152, (k) => (k === 0 || f.starts[k].length ? f.starts[k].length || "" : ""), (k) => (reading && k === f.at ? "active" : !reading && k === f.end ? "found" : k === 0 || f.starts[k].length ? "seen" : "ghost")),
        ...dict(words, 262, (i) => (reading && f.path.at(-1) === words[i] && !f.good ? "active" : "idle")),
        ...found(f.lines, 312)];
    },
    article: [
      ["Ideja", `
        <p>${concept("dp-nad-prefiksima", "DP nad prefiksima")} iz zadatka 139 pamti samo „da li se stiže do mesta k“. Ovde se pamti i <b>odakle</b>: spisak svih početaka reči koje se završavaju u k, i to samo iz mesta do kojih se stiže. To je graf unazad, isti kakav se pravi u zadatku <a href="../leetcode_0126_word_ladder_2/index.html">Word Ladder II</a>.</p>`],
      ["Zašto nema slepih ulica", `
        <p>Veza se upisuje samo iz dostižnog mesta, a mesto je dostižno samo ako ima vezu (ili je 0). Zato iz svakog mesta sa vezom put unazad uvek stiže do 0. Čitanje od kraja nikad ne zalazi u ćorsokak, isto kao odsecanje, samo s druge strane.</p>`],
      ["Šta graf još može", `
        <p>Kad je graf gotov, broj rečenica se dobija sabiranjem po mestima, bez ispisivanja. Isto tako i najkraća rečenica, ili ona sa najčešćim rečima. Zato je ovo oblik koji se koristi kad se iz svih rasporeda bira najbolji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · (L + r))</b>. Prvi prolaz proba najviše L početaka po mestu. Čitanje ima najviše n koraka po rečenici.</p>
        <p><b>Memorija, O(n · L)</b>: na svakom mestu najviše L veza.</p>
        <p>U merenju je malo sporije od odsecanja: pravi n + 1 malih spiskova, a svaku rečenicu okreće pre spajanja.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![Vec::new(); n + 1]")} pravi n + 1 praznih spiskova; prazan ${code("Vec")} ne zauzima memoriju dok se u njega ne upiše.</li>
        <li>${code("path.iter().rev().copied()")} daje reči od prve ka poslednjoj, kao ${code("&str")}, bez kopiranja teksta.</li>
        <li>${code("saturating_sub")} ne pada ispod nule kad je kraj bliži početku od L.</li></ul>`],
    ],
  };

  LC.start({
    number: 140, title: "Word Break II", difficulty: "Teško", url: "https://leetcode.com/problems/word-break-ii/",
    meta: {
      date: "2026-12-17",
      card: "rastavljanje-na-reci",
      summary: "Sve rečenice koje nastaju kad se tekst bez razmaka iseče na reči iz rečnika.",
      topics: ["Recursion", "Strings"],
      techniques: ["DP over prefixes", "Memoization", "Pruning", "Backtracking"],
      structures: ["HashSet", "String", "Vec"],
      rust: ["join and concat", "push and pop", "with_capacity", "Slice", "Lifetimes"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 18 }, { id: "w", label: "rečnik", size: 36 }],
      presets: [
        { label: "Slepa ulica: an", values: { s: "catsanddog", w: "cat, cats, and, sand, dog, an" } },
        { label: "LeetCode 1: catsanddog", values: { s: "catsanddog", w: "cat, cats, and, sand, dog" } },
        { label: "LeetCode 2: pineapplepenapple", values: { s: "pineapplepenapple", w: "apple, pen, applepen, pine, pineapple" } },
        { label: "LeetCode 3: catsandog", values: { s: "catsandog", w: "cats, dog, sand, and, cat" } },
        { label: "Zamka: aaa…ab", values: { s: "aaaaaab", w: "a, aa, aaa" } },
        { label: "Mnogo rečenica", values: { s: "aaaaa", w: "a, aa" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/^"|"$/g, "");
        if (!/^[a-z]+$/.test(s)) throw new Error("s: bar jedno malo slovo a–z, bez razmaka.");
        if (s.length > MAX) throw new Error(`s: za prikaz najviše ${MAX} slova.`);
        const words = [...new Set(v.w.replace(/[[\]"']/g, " ").split(/[\s,]+/).filter(Boolean))];
        if (!words.length) throw new Error("rečnik: bar jedna reč.");
        if (words.some((w) => !/^[a-z]+$/.test(w))) throw new Error("rečnik: samo mala slova a–z.");
        if (words.some((w) => w.length > 10)) throw new Error("rečnik: reč ima najviše 10 slova.");
        if (words.length > MAX_WORDS) throw new Error(`rečnik: za prikaz najviše ${MAX_WORDS} reči.`);
        if (words.join("").length > MAX_LETTERS) throw new Error(`rečnik: za prikaz najviše ${MAX_LETTERS} slova ukupno.`);
        return { s, words };
      },
      random(rnd) {
        const letters = "ab".slice(0, 1 + Math.floor(rnd() * 2)) + (rnd() < 0.3 ? "c" : "");
        const word = (most) => Array.from({ length: 1 + Math.floor(rnd() * most) }, () => letters[Math.floor(rnd() * letters.length)]).join("");
        const words = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => word(4)))];
        return { s: word(12), words };
      },
      /** Svi načini da se postave rezovi među slova, pa poređenje skupova. */
      valid({ s, words }, v) {
        const want = [];
        for (let m = 0; m < 1 << (s.length - 1); m++) {
          const parts = [];
          let from = 0;
          for (let i = 1; i <= s.length; i++) if (i === s.length || (m >> (i - 1)) & 1) { parts.push(s.slice(from, i)); from = i; }
          if (parts.every((p) => words.includes(p))) want.push(parts.join(" "));
        }
        return Array.isArray(v) && v.length === want.length && [...v].sort().join("|") === want.sort().join("|");
      },
    },
    scenes: [task, back, memo, pruned, links],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["sentence", "kratke reči, malo rečenica"], ["many", "aaa…a: mnogo rečenica"], ["trap", "aaa…ab: nijedna"]],
      race: [8, 16, 20],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Za svaku dužinu se smenjuje 8 različitih ulaza. Kratke reči: 25 reči od 2 do 5 slova iz azbuke od 4, a tekst je slepljen od njih i odsečen. Mnogo rečenica: <code>aaa…a</code> i reči <code>a</code> i <code>aa</code>, za 20 slova 10.946 rečenica. Nijedna: <code>aaa…ab</code> i reči <code>a</code> do deset slova <code>a</code>. U poslednja dva rečnik ima i 20 nasumičnih reči drugih slova. Kopiranje ulaza i oslobađanje rečnika i odgovora se ne mere. Zadatak dozvoljava do 20 slova.",
      verdictTitle: "Izabrano: odsecanje slepih ulica",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const us = (v) => (v < 1000 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const t = at("trap", 20), m = at("many", 20), sn = at("sentence", 20);
        const names = { backtracking: "vraćanje unazad", memo: "pamćenje", prefix_links: "veze unazad" }, kinds = { sentence: "kratke reči", many: "mnogo rečenica", trap: "nijedna" };
        const lost = Object.entries(bench).flatMap(([l, rows]) => rows.flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.pruned * 0.9).map((k) => `${kinds[l]}, n = ${r.n}: ${names[k]} ${us(r[k])} prema ${us(r.pruned)}`)));
        return `<p>Najbolja složenost, O(n · (L + r)), i najkraće vreme na sva tri rasporeda za 20 slova. Svaki korak pretrage je deo neke rečenice.</p>
        <ul><li><b>Zašto ne vraćanje unazad:</b> kad rečenica nema, obilazi sve slepe ulice. Za ${code("aaa…ab")} od 20 slova traje ${us(t.backtracking)}, a izabrano ${us(t.pruned)}: ${x(t.backtracking, t.pruned)} puta duže. I sa 10.946 rečenica je ${x(m.backtracking, m.pruned)} puta sporije, jer spaja reči iz niza umesto da dopisuje jedan tekst.</li>
        <li><b>Zašto ne pamćenje:</b> slepe ulice reši jednom, ali rečenice sastavlja kopiranjem na svakom nivou. Sa mnogo rečenica je ${x(m.memo, m.pruned)} puta sporije (${us(m.memo)}).</li>
        <li><b>Zašto ne veze unazad:</b> ista složenost. Sa mnogo rečenica su skoro izjednačeni (${us(m.prefix_links)} prema ${us(m.pruned)}), ali kad rečenica nema, veze traju ${x(t.prefix_links, t.pruned)} puta duže: prvi prolaz pravi spiskove veza, a odsecanju je dovoljan niz istinitosnih vrednosti.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? lost.join("; ") + ". To su najkraći tekstovi, gde dva prolaza koštaju više nego što donose." : "nigde za više od 10 %."} Na kratkim rečima i 20 slova traje ${us(sn.pruned)}.</li></ul>`;
      },
      article: [
        ["Ista pretraga, različito znanje o slepim ulicama", `
          <table><thead><tr><th>rešenje</th><th>slepa ulica</th><th>rečenica se sastavlja</th></tr></thead><tbody>
          <tr><td>vraćanje unazad</td><td>otkriva je svaki put iznova</td><td>${code("join")} na kraju puta</td></tr>
          <tr><td>pamćenje</td><td>jednom, pa prazan spisak</td><td>${code("format!")} na svakom nivou</td></tr>
          <tr><td>odsecanje</td><td>zna unapred, ne ulazi</td><td>dopisivanje u jedan tekst</td></tr>
          <tr><td>veze unazad</td><td>ne upisuje je ni u graf</td><td>okretanje, pa ${code("join")}</td></tr></tbody></table>`],
        ["Zašto se meri i bez rečenica", `
          <p>Veličina odgovora je donja granica za sva rešenja: 10.946 rečenica se mora ispisati. Razlika se vidi tek kad odgovor ne može da sakrije posao. U rasporedu bez rečenica vraćanje unazad radi milionima koraka, a ostala tri završe za nekoliko mikrosekundi. To je razlog što zadatak dozvoljava samo 20 slova.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Uvek kad se traže sve rečenice:</b> odsecanje. Kratko je, a ne može da zaluta.</li>
          <li><b>Kad se iz svih bira najbolja ili se samo broje:</b> veze unazad. Graf se napravi jednom, a nad njim se broji ili bira bez ispisivanja.</li>
          <li><b>Na razgovoru:</b> vraćanje unazad, pa odmah primedba o zamci ${code("aaa…ab")} i tabela iz zadatka 139 kao ispravka.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pamćenje rečenica od početka umesto od kraja.</b> Isti spiskovi, samo za početke; isti trošak kopiranja.</li>
          <li><b>Trie umesto skupa.</b> U zadatku 139 je skinuo jedan faktor L, ali ovde su reči do 10 slova, tekst do 20, a posao određuje broj rečenica.</li>
          <li><b>Vraćanje unazad sa pamćenjem samo „da/ne“ usput.</b> To je odsecanje bez prvog prolaza: tabela se puni dok se pretražuje. Ista složenost, a kod je zamršeniji.</li></ul>`],
      ],
    },
  });
})();
