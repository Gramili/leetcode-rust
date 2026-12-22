// Minimum Window Substring: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = 32, STEP = 36, TY = 66, RY = 142, BY = 214, HEIGHT = 336;
  // Scene bez srednjeg reda su niže, a tabela slova im je bliža tekstu.
  const LOW = { by: 156, height: 278 };
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;

  const needOf = (t) => { const m = new Map(); for (const c of t) m.set(c, (m.get(c) ?? 0) + 1); return m; };
  /** Razlika traženo minus nađeno, za svako traženo slovo. */
  const balanceOf = (part, t) => new Map([...needOf(t)].map(([c, n]) => [c, n - [...part].filter((x) => x === c).length]));
  const covers = (part, t) => [...balanceOf(part, t).values()].every((v) => v <= 0);
  /** Po definiciji: najkraći deo, a među jednako dugim prvi sleva. */
  const answerOf = ({ s, t }) => { for (let len = 1; len <= s.length; len++) for (let a = 0; a + len <= s.length; a++) if (covers(s.slice(a, a + len), t)) return [a, a + len]; return null; };
  const show = (s, best) => (best ? s.slice(...best) : "");

  // ---------- zajedničko crtanje ----------
  const left = (s) => (W - s.length * STEP + STEP - C) / 2;
  const counter = (text) => mark.text("count", 24, 30, text, { cls: "label", size: 15 });
  const note = (text, height = HEIGHT) => (text ? [mark.text("note", W / 2, height - 14, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const bestMark = (s, best) => mark.text("best", W - 24, 30, `najkraći: ${best ? `${show(s, best)} (${best[1] - best[0]})` : "još nema"}`, { anchor: "end", cls: "label", size: 15 });
  /** Tekst i okvir prozora [l, r). */
  function text(s, t, f) {
    const x0 = left(s), m = [], need = needOf(t);
    if (f.r > f.l) m.push(mark.cell("win", x0 + f.l * STEP - 4, TY - 4, (f.r - f.l) * STEP - STEP + C + 8, C + 8, "", { state: f.hit ? "found" : f.bad ? "compare" : "active" }));
    [...s].forEach((c, i) => {
      const inside = i >= f.l && i < f.r;
      m.push(mark.cell("c" + i, x0 + i * STEP, TY, C, C, c, { sub: i, size: 18, state: i === f.here ? "active" : inside ? (f.hit ? "found" : need.has(c) ? "seen" : "idle") : f.r > f.l && i < f.l ? "dim" : f.skip && !need.has(c) ? "dim" : "idle" }));
    });
    return m;
  }
  /** Tražena slova i stanje svakog u prozoru. */
  function table(t, balance, by = BY) {
    const items = [...needOf(t)], w = 74, x0 = (W - items.length * (w + 8) + 8) / 2 + (items.length < 7 ? 40 : 0);
    return [...(items.length < 7 ? [mark.text("tl", x0 - 16, by + 25, balance ? "u prozoru" : "traži se", { anchor: "end", cls: "label", size: 15 })] : []),
      ...items.map(([c, n], i) => {
        const v = balance?.get(c);
        return mark.cell("b" + i, x0 + i * (w + 8), by, w, 38, v == null ? `${c} ${n}×` : c, { size: 18, sub: v == null ? "" : v > 0 ? `fali ${v}` : v < 0 ? `višak ${-v}` : "tačno", state: v == null ? "idle" : v > 0 ? "compare" : v < 0 ? "seen" : "found" });
      })];
  }
  const missingOf = (balance) => [...balance.values()].reduce((a, v) => a + Math.max(0, v), 0);
  const END = (s, best) => (best ? `Najkraći deo je ${code(show(s, best))}, dužine ${best[1] - best[0]}.` : `Nijedan deo nema sva tražena slova, pa je rezultat prazan tekst.`);
  const last = (s, best, o) => ({ l: best?.[0] ?? 0, r: best?.[1] ?? 0, hit: !!best, best, answer: show(s, best), text: `odgovor: "${show(s, best)}"`, ...o });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Najkraći deo teksta koji ima sva slova", height: LOW.height,
    lead: "Dati su tekstovi <code>s</code> i <code>t</code>. Nađi najkraći <b>neprekidan</b> deo teksta <code>s</code> u kom se svako slovo iz <code>t</code> javlja bar onoliko puta koliko i u <code>t</code>. Ako takvog nema, vrati prazan tekst.",
    frames({ s, t }) {
      const f = [], best = answerOf({ s, t }), need = needOf(t), twice = [...need].find(([, n]) => n > 1), kinds = new Set(t);
      f.push({ l: 0, r: 0, say: `Traže se slova ${[...need].map(([c, n]) => `${code(c)} ${n}×`).join(", ")}. Redosled nije bitan, a između njih sme da bude bilo šta.${twice ? ` Slovo ${code(twice[0])} mora da se pojavi ${twice[1]} puta, jer toliko puta stoji u ${code("t")}.` : ""}` });
      // Zamka: deo koji ima svako slovo, ali ne dovoljno puta.
      let trap = null;
      for (let len = 1; len <= s.length && !trap; len++) for (let a = 0; a + len <= s.length && !trap; a++) { const p = s.slice(a, a + len); if ([...kinds].every((c) => p.includes(c)) && !covers(p, t)) trap = [a, a + len]; }
      if (trap) f.push({ l: trap[0], r: trap[1], bad: true, bal: true, say: `Zamka: deo ${code(show(s, trap))} ima svako traženo slovo, ali ne dovoljno puta. Nije dovoljno pitati da li se slovo pojavljuje, nego i koliko puta.` });
      if (best) {
        let first = null;
        for (let r = 1; r <= s.length && !first; r++) if (covers(s.slice(0, r), t)) { let l = 0; while (covers(s.slice(l + 1, r), t)) l++; first = [l, r]; }
        if (first[1] - first[0] > best[1] - best[0]) f.push({ l: first[0], r: first[1], bal: true, hit: true, best: first, say: `Prvi deo sleva koji ispunjava uslov je ${code(show(s, first))}, dužine ${first[1] - first[0]}. Prvi nađen ne mora da bude i najkraći, pa se ide dalje.` });
        f.push({ l: best[0], r: best[1], bal: true, hit: true, best, say: `Deo ${code(show(s, best))} ima sve što treba, a dug je samo ${best[1] - best[0]}. ${[...show(s, best)].some((c) => !need.has(c)) ? "Slova koja se ne traže smeju da stoje između, ali i ona produžavaju deo." : "Kraći ne postoji."}` });
      }
      f.push(last(s, best, { bal: !!best, say: `${END(s, best)}${t.length > s.length ? ` ${code("t")} je duže od ${code("s")}, pa se to vidi odmah.` : ""}` }));
      return f;
    },
    draw: (f, { s, t }) => [counter(`traži se: ${t}`), bestMark(s, f.best), ...text(s, t, f), ...table(t, f.bal ? balanceOf(s.slice(f.l, f.r), t) : null, LOW.by), ...note(f.text, LOW.height)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli duguljast prozorčić kroz koji se vidi deo teksta. Treba da bude što uži, ali da se kroz njega vide sva slova sa spiska <code>t</code>. Ako je neko slovo na spisku dvaput, mora i da se vidi dvaput.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>s = "ADOBECODEBANC", t = "ABC"  ->  "BANC"
s = "a",             t = "a"    ->  "a"
s = "a",             t = "aa"   ->  ""</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Oba teksta imaju od 1 do 100.000 slova.</b> Sve delove nije moguće isprobati, jer ih ima oko pet milijardi.</li>
        <li><b>Slova su mala i velika engleska</b>, i razlikuju se. Svako je jedan bajt, pa može da služi kao indeks u tabeli.</li>
        <li><b>Najkraći deo je jedinstven</b>, ako postoji. Rešenja ovde u slučaju više jednako dugih vraćaju prvi sleva, pa rade i bez te garancije.</li></ul>
        <p>Zadatak traži i da se razmisli o vremenu O(m + n), gde su to dužine dva teksta.</p>`],
      ["Kako se proverava jedan deo", `
        <p>Za svako slovo se vodi razlika: koliko ga treba, manje koliko ga ima. Pozitivan broj znači da ga fali, nula da ga je tačno dovoljno, a negativan da ga ima viška. To je ${concept("prebrojavanje", "prebrojavanje")}, sa jednom tabelom umesto dve.</p>
        <p>Da se posle svakog slova ne bi pregledala cela tabela, uz nju se drži i jedan broj, <b>ukupan manjak</b>. Kad je on nula, deo je potpun. Njega koriste sva četiri rešenja.</p>`],
      ["Četiri rešenja", `
        <ol><li>Gruba sila: od svakog početka čitaj dok se sve ne skupi.</li>
        <li>Pretraga dužine: pogađaj dužinu prepolovljavanjem i proveri svaku jednim prolazom.</li>
        <li>Klizni prozor: desni kraj skuplja, levi odbacuje višak.</li>
        <li>Samo tražena slova: isti prozor, ali po spisku mesta na kojima stoji nešto traženo.</li></ol>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Skup umesto brojanja.</b> Skup slova ne razlikuje jedno A od dva.</li>
        <li><b>Smanjivanje manjka i kad slova već ima dovoljno.</b> Treće A ne sme da nadoknadi B koje fali.</li>
        <li><b>Beleženje dužine pre skraćivanja sleva.</b> Prozor je tada potpun, ali nije najkraći.</li>
        <li><b>Pravljenje novog teksta za svaki bolji deo.</b> Dovoljno je zapamtiti početak i kraj, a tekst iseći jednom, na kraju.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Od svakog mesta čitaj dok se sve ne skupi", height: LOW.height,
    time: "O(n²)", space: "O(k)",
    lead: "Najkraći deo negde počinje. Zato se proba svaki početak, i od njega se čita udesno do prvog mesta na kom su skupljena sva slova.",
    pro: "Nema šta da se pogreši, a za kratak prozor staje rano", con: "Susedni počeci ponovo čitaju skoro ista slova",
    why: [["Prednost", "Polazište za ostala rešenja i provera u testovima."], ["Mana", "Kad je neko slovo retko, od svakog početka se čita skoro do kraja."]],
    frames({ s, t }) {
      const f = []; let best = null, reads = 0, told = 0, fail = false;
      f.push({ l: 0, r: 0, reads, best, hl: ["need[usize::from(c)] += 1;"], say: `Prvo se prebroji koliko se kog slova traži. Svaki početak će krenuti od kopije ove tabele.` });
      for (let a = 0; a < s.length; a++) {
        let e = a; while (e < s.length && !covers(s.slice(a, e + 1), t)) e++;
        const ok = e < s.length, r = Math.min(e + 1, s.length), better = ok && (!best || r - a < best[1] - best[0]);
        reads += r - a; if (better) best = [a, r];
        f.push({ l: a, r, bal: true, hit: better, bad: !ok, reads, best, text: ok ? `dužina ${r - a}` : `fali ${missingOf(balanceOf(s.slice(a, r), t))}`, hl: ok ? ["if missing == 0 {", ...(better ? ["best = Some((start, end + 1));"] : ["break;"])] : ["for start in 0..text.len() {"],
          say: ok ? `Početak ${a}: sve je skupljeno tek na mestu ${e}, pa je deo ${code(s.slice(a, r))} dug ${r - a}. ${better ? "To je najkraći do sada." : `Nije kraći od ${best[1] - best[0]}.`}${told++ ? "" : ` Dalje udesno deo može samo da bude duži, pa ${code("break")} prelazi na sledeći početak.`}` : `Početak ${a}: tekst se završio pre nego što je sve skupljeno. ${fail ? "Isto kao malopre." : `Svaki sledeći početak ima još manje slova, pa ni oni ne mogu da uspeju. Ovaj kod to ne primećuje.`}` });
        if (!ok) fail = true;
      }
      f.push(last(s, best, { reads, bal: !!best, hl: ["best.map_or(String::new()"], say: `Probani su svi počeci, uz ${reads} ${plural(reads, "pročitano slovo", "pročitana slova", "pročitanih slova")} za tekst od ${s.length}. ${END(s, best)}` }));
      return f;
    },
    draw: (f, { s, t }) => [counter(`pročitano: ${f.reads}`), bestMark(s, f.best), ...text(s, t, f), ...table(t, f.bal ? balanceOf(s.slice(f.l, f.r), t) : null, LOW.by), ...note(f.text, LOW.height)],
    article: [
      ["Ideja", `
        <p>Deo teksta određuju početak i kraj. Za dati početak nema smisla gledati sve krajeve: kad su jednom sva slova skupljena, svaki dalji kraj daje samo duži deo. Zato od svakog početka postoji tačno jedan kandidat.</p>
        <p>Kandidata ima najviše n, i pamti se najkraći.</p>`],
      ["Zašto je tačno", `
        <p>Najkraći deo počinje na nekom mestu. Kad petlja dođe do tog mesta, zaustavi se na prvom kraju na kom je sve skupljeno. To je baš kraj najkraćeg dela, jer bi raniji kraj dao još kraći, a takav ne postoji.</p>`],
      ["Gde je rasipanje", `
        <p>Počeci 0 i 1 čitaju gotovo ista slova i dva puta ih broje od nule. Razlikuju se samo za slovo na mestu 0. Klizni prozor uklanja tačno to ponavljanje.</p>
        <p>Postoji i drugo: čim od nekog početka tekst ponestane, svi kasniji počeci sigurno propadaju. Dodatni <code>break</code> bi to iskoristio, ali ne bi promenio najgori slučaj.</p>`],
      ["Složenost", `
        <p>Neka s ima n slova, a k je broj različitih znakova. <b>Vreme, O(n²).</b> Najgore je kad je neko slovo retko, pa se od svakog početka čita skoro do kraja. Za 100.000 slova to je oko pet milijardi koraka.</p>
        <p>Kad su tražena slova česta, svaki početak stane brzo, i vreme raste skoro linearno. Oba slučaja se vide u poređenju.</p>
        <p><b>Memorija, O(k)</b>: tabela od 128 brojeva, i njena kopija za svaki početak.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[0; 128]</code> je običan niz na stack-u. <code>let mut balance = need</code> ga <b>kopira</b>, jer je niz brojeva tip koji se kopira sam. Sa <code>Vec</code> bi bio potreban <code>clone</code>.</li>
        <li>${concept("is-some-and-i-is-none-or", "<code>is_none_or</code>")} čita se „još nema najboljeg, ili je ovaj kraći“.</li>
        <li><code>enumerate().skip(start)</code>, tim redom: prvo numeracija, pa preskakanje, i indeksi ostaju pravi. Obrnuto bi krenuli od nule.</li>
        <li><code>map_or(String::new(), …)</code> na kraju: prazan tekst ako ništa nije nađeno, inače isečen deo.</li></ul>`],
    ],
  };

  // ---------- 2. pretraga dužine ----------
  const byLength = {
    id: "duzina", tab: "2. Pretraga dužine", name: "Pretraga dužine", file: "search_length", title: "Pogodi dužinu, pa je proveri", height: HEIGHT,
    time: "O(n log n)", space: "O(k)",
    lead: "Ako neki deo dužine 5 ima sva slova, ima ih i neki deo dužine 6. Zato dužine mogu da se pretražuju prepolovljavanjem, a svaka se proveri prozorom te stalne dužine.",
    pro: "Prozor stalne dužine je jednostavan: jedno slovo uđe, jedno izađe", con: "Tekst se čita iznova za svaku isprobanu dužinu",
    why: [["Prednost", "Ista ideja radi za svako „najkraće što prolazi“, i kad nema kliznog prozora."], ["Mana", "Za 100.000 slova ima do sedamnaest prolaza umesto jednog."]],
    frames({ s, t }) {
      const f = [], fit = (len) => { for (let e = 0; e < s.length; e++) { const a = Math.max(0, e + 1 - len); if (covers(s.slice(a, e + 1), t)) return a; } return null; };
      const n = s.length, at = fit(n);
      f.push({ l: 0, r: n, bal: true, hit: at != null, bad: at == null, best: null, low: 1, high: n + 1, mid: n, hl: ["first_fit(text, letters, text.len())"], say: `Prvo se proverava ceo tekst, najduži mogući deo. ${at != null ? "On ima sva slova, pa odgovor postoji." : "Ni on nema sva slova, pa ih nema ni nijedan kraći."}` });
      if (at == null) return [...f, last(s, null, { low: n + 1, high: n + 1, hl: ["return String::new();"], say: END(s, null) })];
      let start = at, low = t.length, high = n, told = 0;
      f.push({ l: 0, r: 0, low, high, best: [start, start + high], hl: ["let (mut low, mut high)"], say: `Donji red prikazuje dužine. Deo mora da ima bar ${letters(low)}, koliko ih ima ${code("t")}, pa su kraće otpale. Dužina ${high} sigurno prolazi. Traži se najkraća koja prolazi.` });
      while (low < high) {
        const mid = Math.floor((low + high) / 2), got = fit(mid);
        if (!told) { const l = Math.min(1, n - mid); f.push({ l, r: l + mid, bal: true, low, high, mid, best: [start, start + high], hl: ["if end >= len {", "let middle = (low + high) / 2;"], say: `Između ${low} i ${high} se proba ${mid}. Prozor te dužine klizi kroz ceo tekst: zdesna uđe jedno slovo, sleva jedno izađe. Dužina se ne menja, pa nema odlučivanja koji kraj treba pomeriti.` }); }
        if (got != null) {
          start = got; high = mid;
          f.push({ l: got, r: got + mid, bal: true, hit: true, low, high, mid, best: [start, start + high], hl: ["Some(at) => (start, high) = (at, middle),"], say: `Dužina ${mid} prolazi: deo ${code(s.slice(got, got + mid))} ima sve. ${told ? "Duže se više ne gledaju." : "Odgovor je ta dužina ili neka kraća, pa sve duže otpadaju."}` });
        } else {
          low = mid + 1;
          f.push({ l: n - mid, r: n, bal: true, bad: true, low, high, mid, best: [start, start + high], hl: ["None => low = middle + 1,"], say: `Dužina ${mid} ne prolazi nigde, ni na poslednjem mestu. ${told ? "Zato ne prolazi ni nijedna kraća." : "Kad bi neka kraća prolazila, produžena do ove dužine bi prolazila i ona. Zato otpadaju i sve kraće."}` });
        }
        told++;
      }
      const best = [start, start + high];
      f.push(last(s, best, { bal: true, low, high, hl: ["s[start..start + high].to_string()"], say: `Ostala je samo dužina ${high}, posle ${told} ${plural(told, "isprobane dužine", "isprobane dužine", "isprobanih dužina")}. ${END(s, best)}` }));
      return f;
    },
    draw(f, { s, t }) {
      const x0 = left(s);
      return [counter(f.mid ? `dužina: ${f.mid}` : ""), bestMark(s, f.best), ...text(s, t, f),
        mark.text("ll", x0, RY - 6, "dužine", { cls: "label", size: 13 }),
        ...[...s].map((_, i) => { const len = i + 1; return mark.cell("d" + i, x0 + i * STEP, RY, C, 28, len, { size: 14, state: len === f.mid && f.answer == null ? (f.bad ? "compare" : f.hit ? "found" : "active") : len < f.low ? "dim" : len >= f.high ? "found" : "idle" }); }),
        ...table(t, f.bal ? balanceOf(s.slice(f.l, f.r), t) : null), ...note(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Umesto „koji je deo najkraći“ pita se „postoji li deo dužine L“. Na to pitanje je lako odgovoriti, a odgovori za sve dužine imaju pravilan oblik: prvo same ne, pa same da.</p>
        <p>Kad je tako, granica između ne i da se nalazi ${concept("binarna-pretraga", "binarnom pretragom")}. Ne pretražuje se niz, nego <b>opseg mogućih odgovora</b>.</p>`],
      ["Zašto smeju da se odbace sve kraće", `
        <p>Uzmi deo koji ima sva slova i produži ga za jedno mesto, levo ili desno. Nijedno slovo se ne izgubi, pa i dalje ima sva. Dakle, ako prolazi dužina L, prolazi i L + 1, dokle god tekst ima toliko slova.</p>
        <p>Obrnuto čitano: ako L ne prolazi, ne prolazi ni ništa kraće. Bez ove osobine prepolovljavanje ne bi bilo ispravno, i uvek je treba proveriti pre upotrebe.</p>`],
      ["Prozor stalne dužine", `
        <p>Za datu dužinu prozor samo klizi. U svakom koraku jedno slovo uđe i jedno izađe, a manjak se popravi za oba. To je najjednostavniji oblik ${concept("klizni-prozor", "kliznog prozora")}.</p>
        <p>Na samom početku, dok prozor još nije pun, slova samo ulaze. Ako se sve skupi već tada, početak je nula, i to obezbeđuje <code>saturating_sub</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n).</b> Jedna provera je prolaz kroz tekst, a dužina se prepolovi u svakom krugu. Za 100.000 slova to je do 17 provera, dakle do 1,7 miliona koraka.</p>
        <p>Provera koja uspe često stane rano. Neuspešna uvek ide do kraja teksta.</p>
        <p><b>Memorija, O(k)</b>, za jednu tabelu po proveri.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Funkcija <code>first_fit</code> vraća <code>Option&lt;usize&gt;</code>: početak prvog dela koji prolazi, ili ništa. Tako ista provera daje i odgovor da ili ne, i mesto.</li>
        <li><code>Some(at) =&gt; (start, high) = (at, middle)</code> menja dve postojeće promenljive odjednom. To je dodela razlaganjem, bez <code>let</code>.</li>
        <li><code>(low + high) / 2</code> ovde ne može da prekorači tip, jer su obe dužine najviše 100.000.</li>
        <li>${concept("let-else", "<code>let … else</code>")} na početku odmah završi slučaj bez rešenja, pa ostatak funkcije zna da <code>start</code> postoji.</li></ul>`],
      ["Kada je ovo prava alatka", `
        <p>Ovde postoji nešto brže, ali oblik razmišljanja vredi zapamtiti. Mnogi zadaci traže najmanju brzinu, najmanji kapacitet ili najkraće vreme koje je dovoljno. Kad se lako proverava da li je neka vrednost dovoljna, a veća je uvek bar jednako dobra, prepolovljavanje završava posao.</p>`],
    ],
  };

  // ---------- 3. klizni prozor ----------
  const sliding = {
    id: "prozor", tab: "3. Klizni prozor", name: "Klizni prozor", file: "sliding_window", best: true, technique: ["Sliding window", "Counting"], title: "Desni kraj skuplja, levi odbacuje", height: LOW.height,
    time: "O(n)", space: "O(k)",
    lead: "Prozor se širi udesno dok ne skupi sve. Od tada se posle svakog novog slova sleva odbacuje sve čega ima viška, i tako se za svaki kraj dobije najkraći mogući deo.",
    pro: "Jedan prolaz i jedna mala tabela, bez obzira na ulaz", con: "Levi kraj prolazi i kroz slova koja se ne traže",
    why: [["Zašto je izabrano", "Najbolja složenost i najmanje memorije, a ne zavisi mnogo od toga kakav je tekst."], ["Zamka", "Levo se odbacuje samo ono čega ima viška. Ako se odbaci slovo kog je tačno dovoljno, prozor više nije potpun."]],
    frames({ s, t }) {
      const f = [], need = needOf(t); let l = 0, best = null, full = false, strip = false, noise = false, extra = false;
      f.push({ l: 0, r: 0, bal: true, best, hl: ["balance[usize::from(c)] += 1;", "let mut missing = t.len();"], say: `Tabela na početku kaže koliko svakog slova fali, a ${code("missing")} je njihov zbir: ${t.length}. Prozor je prazan.` });
      for (let i = 0; i < s.length; i++) {
        const c = s[i], before = balanceOf(s.slice(l, i), t), was = missingOf(before), now = balanceOf(s.slice(l, i + 1), t), miss = missingOf(now);
        const what = !need.has(c) ? `${code(c)}. Ne traži se${noise ? "" : ", pa samo produžava prozor, a manjak ostaje isti"}.` : before.get(c) > 0 ? `${code(c)}. Falilo je, pa ukupan manjak pada na ${miss}.` : `${code(c)}. Već ga ima dovoljno. ${extra ? "Manjak se ne menja." : "Postaje višak, a manjak se ne menja: jedno slovo ne može da zameni drugo."}`;
        if (!need.has(c)) noise = true; else if (before.get(c) <= 0) extra = true;
        let a = l; while (miss === 0 && covers(s.slice(a + 1, i + 1), t)) a++;
        if (miss > 0) { f.push({ l, r: i + 1, here: i, bal: true, best, text: `fali ${miss}`, hl: ["*count -= 1;", ...(miss < was ? ["missing -= 1;"] : []), "if missing > 0 {"], say: `Ulazi ${what}${full ? "" : " Dok nešto fali, levi kraj stoji."}` }); continue; }
        const better = !best || i + 1 - a < best[1] - best[0], len = i + 1 - a;
        if (a > l) {
          f.push({ l, r: i + 1, here: i, bal: true, best, text: "potpun, ali ima viška", hl: ["*count -= 1;", "while balance[usize::from(text[left])] < 0 {"], say: `Ulazi ${what} ${full ? "Prozor ostaje potpun." : "Prozor je prvi put potpun i od sada će takav i ostati."} Na levom kraju stoji ${code(s[l])}${need.has(s[l]) ? `, a njega ima viška` : ", koje se ne traži"}.` });
          l = a; if (better) best = [l, i + 1];
          f.push({ l, r: i + 1, bal: true, hit: better, best, text: `dužina ${len}`, hl: ["left += 1;", ...(better ? ["best = Some((left, right + 1));"] : [])], say: `Sleva izlazi sve suvišno, i levi kraj staje na ${code(s[l])}, mesto ${l}. ${strip ? "" : `Tog slova ima tačno koliko treba, pa ne sme da izađe. Kraćeg dela koji se završava na mestu ${i} zato nema. `}Dužina je ${len}${better ? ", najkraće do sada." : `, a najkraći ima ${best[1] - best[0]}.`}` });
          strip = true;
        } else {
          if (better) best = [l, i + 1];
          f.push({ l, r: i + 1, here: better ? null : i, bal: true, hit: better, best, text: `dužina ${len}`, hl: ["*count -= 1;", "while balance[usize::from(text[left])] < 0 {", ...(better ? ["best = Some((left, right + 1));"] : [])], say: `Ulazi ${what} ${full ? "" : "Prozor je potpun. "}Levi kraj stoji na ${code(s[l])}, kog je tačno dovoljno, pa nema šta da se odbaci.${better ? ` Dužina ${len} je najkraća do sada.` : ""}` });
        }
        full = true;
      }
      f.push(last(s, best, { bal: !!best, hl: ["best.map_or(String::new()"], say: `Tekst je pročitan jednom. ${END(s, best)} ${best ? "Tek sada se taj deo kopira u rezultat." : ""}` }));
      return f;
    },
    draw: (f, { s, t }) => { const b = f.bal ? balanceOf(s.slice(f.l, f.r), t) : null; return [counter(b ? `missing = ${missingOf(b)}` : ""), bestMark(s, f.best), ...text(s, t, f), ...table(t, b, LOW.by), ...note(f.text, LOW.height)]; },
    article: [
      ["Ideja", `
        <p>Gruba sila za svaki <b>početak</b> traži najbliži kraj. Ovde se za svaki <b>kraj</b> traži najbliži početak. Korist je u tome što se taj početak, kad se kraj pomeri udesno, nikad ne vraća ulevo.</p>
        <p>Zato se prozor ne gradi iznova. Desni kraj doda slovo, a levi izbaci ono što više nije potrebno. To je ${concept("klizni-prozor", "klizni prozor")} promenljive dužine.</p>`],
      ["Zašto levi kraj ne ide nazad", `
        <p>Za neki kraj je deo od početka L potpun, i L je najdalji takav početak. Kad se kraj pomeri udesno, deo od L ima sva slova kao i pre, i još jedno. Dakle L je i dalje dobar početak, a možda postoji i neki dalji. Bliži ne treba ni gledati, jer daju duži deo.</p>`],
      ["Šta tačno znače brojevi u tabeli", `
        <p>Vrednost za slovo je „koliko ga treba manje koliko ga ima“. Za slova koja se ne traže počinje od nule, i čim uđu u prozor, postaje negativna. Zato pravilo „odbaci dok je broj negativan“ važi za obe vrste suvišnih slova: za nepotrebna i za prekobrojna. Posebna provera da li se slovo traži ne postoji.</p>
        <p>Petlja <code>while</code> uvek stane. Najkasnije staje na traženom slovu kog je tačno dovoljno, a takvo u potpunom prozoru mora da postoji.</p>`],
      ["Dva prozora, dva pravila", `
        <p>U zadatku <a href="../leetcode_0003_longest_substring/index.html">Longest Substring</a> se traži <b>najduži</b> deo, i levi kraj se pomera kad prozor <b>prestane</b> da bude ispravan. Ovde se traži <b>najkraći</b>, pa se levi kraj pomera <b>dok jeste</b> ispravan. Ista tehnika, obrnut trenutak.</p>
        <p>U zadatku <a href="../leetcode_0030_concatenation_substring/index.html">Substring with Concatenation</a> je dužina unapred poznata, pa je pravilo još strože: viška ne sme da bude uopšte.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Petlja je u petlji, ali se levi kraj u <b>celom</b> programu pomeri najviše n puta. Svako slovo uđe jednom i izađe najviše jednom. Za 100.000 slova to je najviše 200.000 pomeranja. Uz to se jednom pročita i <code>t</code>, pa je ukupno O(m + n); ovde se <code>t</code> ne računa, jer duže od <code>s</code> ionako nema rešenja.</p>
        <p><b>Memorija, O(k)</b>: tabela od 128 brojeva, bez obzira na dužinu teksta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>let count = &amp;mut balance[…]</code> jednom nađe mesto, pa ga i čita i menja.</li>
        <li><code>balance</code> ima tip <code>[i32; 128]</code>, iako nigde ne piše. Kad ništa drugo ne određuje tip, Rust za cele brojeve uzima <code>i32</code>. Ovde je to i potrebno, jer brojevi idu ispod nule.</li>
        <li>Najbolji deo je <code>Option&lt;(usize, usize)&gt;</code>. Tekst se iseče samo na kraju, pa se <code>String</code> pravi jednom.</li>
        <li><code>s[a..b]</code> seče po bajtovima. Ovde je to bezbedno, jer su sva slova od jednog bajta. Kod teksta sa š ili č bi sečenje usred slova prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 4. samo tražena slova ----------
  const needed = {
    id: "trazena", tab: "4. Samo tražena slova", name: "Samo tražena slova", file: "needed_only", title: "Preskoči sve što se ne traži", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Slova koja se ne traže nikad ne menjaju odgovor na pitanje da li je prozor potpun. Zato se prvo zapišu samo mesta traženih slova, a prozor ide po tom spisku.",
    pro: "Kad su tražena slova retka, levi kraj skače preko velikih praznina", con: "Spisak košta memoriju, i ne isplati se kad su tražena slova česta",
    why: [["Prednost", "Na dugom tekstu sa malo traženih slova je najbrže."], ["Mana", "Kad se skoro sve traži, spisak je samo dodatni posao."]],
    frames({ s, t }) {
      const need = needOf(t), spots = [...s].map((c, i) => i).filter((i) => need.has(s[i])), f = [], base = { skip: true, spots };
      f.push({ l: 0, r: 0, bal: true, best: null, skip: true, spots: [], hl: ["balance[usize::from(c)] += 1;"], say: `Traže se samo slova ${[...need.keys()].map(code).join(", ")}. Ostala su izbledela: ona mogu samo da produže deo, a nikad da ga učine potpunim.` });
      f.push({ ...base, l: 0, r: 0, bal: true, best: null, hl: [".filter(|&(_, c)| balance[usize::from(c)] > 0)"], say: spots.length ? `Jednim prolazom se zapišu mesta traženih slova. Od ${letters(s.length)} ostaje ${spots.length}. Uz svako se pamti i pravo mesto, jer se dužina računa po njemu.` : "Nijedno slovo teksta se ne traži, pa je spisak prazan i petlja nema šta da radi." });
      let q = 0, best = null, full = false, jumped = false;
      spots.forEach((i, p) => {
        const l0 = spots[q], bal = (a) => balanceOf(s.slice(a, i + 1), t), miss = missingOf(bal(l0)), from = q;
        if (miss > 0) { f.push({ ...base, l: l0, r: i + 1, here: i, q, p, bal: true, best, text: `fali ${miss}`, hl: ["for &(right, c) in &spots {", "if missing > 0 {"], say: `Sledeće mesto sa spiska je ${i}, slovo ${code(s[i])}. ${p && i - spots[p - 1] > 1 && !jumped ? `Mesta između ${spots[p - 1]} i ${i} nisu ni pogledana. ` : ""}Još fali ${miss}.` }); if (p && i - spots[p - 1] > 1) jumped = true; return; }
        while (covers(s.slice(spots[q] + 1, i + 1), t)) q++;
        const a = spots[q], better = !best || i + 1 - a < best[1] - best[0]; if (better) best = [a, i + 1];
        f.push({ ...base, l: a, r: i + 1, here: better ? null : i, q, p, bal: true, hit: better, best, text: `${i} + 1 − ${a} = ${i + 1 - a}`, hl: ["while balance[usize::from(spots[left].1)] < 0 {", "let start = spots[left].0;", ...(better ? ["best = Some((start, right + 1));"] : [])], say: `Mesto ${i}, slovo ${code(s[i])}. ${full ? "" : "Prozor je potpun. "}${q > from ? `Levi kraj odbacuje višak i prelazi sa mesta ${l0} pravo na ${a}${a - l0 > q - from ? `, u ${q - from} ${plural(q - from, "koraku", "koraka", "koraka")} umesto ${a - l0}` : ""}.` : `Na levom kraju, mestu ${a}, nema viška.`} Dužina je ${i + 1 - a}${better ? ", najkraće do sada." : "."}` });
        full = true;
      });
      f.push(last(s, best, { ...base, bal: !!best, hl: ["best.map_or(String::new()"], say: `Spisak je prođen jednom. ${END(s, best)}` }));
      return f;
    },
    draw(f, { s, t }) {
      const x0 = left(s), b = f.bal ? balanceOf(s.slice(f.l, f.r), t) : null;
      return [counter(b ? `missing = ${missingOf(b)}` : ""), bestMark(s, f.best), ...text(s, t, f),
        ...(f.spots.length ? [mark.text("ll", x0, RY - 6, "spisak mesta", { cls: "label", size: 13 })] : []),
        ...f.spots.map((i, k) => mark.cell("d" + i, x0 + k * STEP, RY, C, 28, i, { size: 14, state: f.answer != null || f.q == null ? "idle" : k === f.p || k === f.q ? (f.hit ? "found" : "active") : k > f.q && k < f.p ? "seen" : k < f.q ? "dim" : "idle" })),
        ...table(t, b), ...note(f.text)];
    },
    article: [
      ["Ideja", `
        <p>Najkraći potpun deo uvek počinje i završava se traženim slovom. Da nije tako, krajnje slovo bi moglo da se odbaci i deo bi bio kraći. Dakle, krajevi prozora treba da staju samo na traženim slovima.</p>
        <p>Zato se tekst prvo profiltrira. Spisak <code>spots</code> sadrži parove mesto i slovo, a oba kraja prozora su <b>redni brojevi u tom spisku</b>.</p>`],
      ["Zašto je tačno", `
        <p>Da li je deo potpun zavisi samo od traženih slova u njemu. Niz odluka, koje slovo ulazi i koje izlazi, isti je kao kod običnog kliznog prozora. Preskočeni su samo koraci u kojima se ništa važno ne bi desilo.</p>
        <p>Dužina se i dalje računa iz pravih mesta u tekstu, <code>right + 1 - start</code>. Računanje iz rednih brojeva bi bilo česta greška.</p>`],
      ["Zašto je filter i provera", `
        <p>Tabela <code>balance</code> u trenutku filtriranja još nije menjana, pa pozitivan broj znači „ovo slovo se traži“. Kasnije isti uslov više ne bi važio. Zato <code>collect</code> mora da se završi pre petlje, i to se vidi i u tipu: <code>spots</code> je gotov <code>Vec</code>, a ne lenj niz.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, jer filter mora da pročita ceo tekst. Dobitak je u onome što sledi: prozor radi samo sa traženim slovima. Ako je traženo svako dvestoto, petlje sa uslovima se izvrše dvesta puta ređe.</p>
        <p><b>Memorija, O(n)</b>, u najgorem slučaju. Svaki par zauzima 16 bajtova, pa za 100.000 slova od kojih se sva traže spisak ima 1,6 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>s.bytes().enumerate().filter(…).collect()</code> je ceo prvi prolaz. Tip u potpisu promenljive kaže u šta se skuplja.</li>
        <li><code>filter(|&amp;(_, c)| …)</code>: zatvorenje dobija referencu na par, a šablon odmah izvadi slovo.</li>
        <li><code>for &amp;(right, c) in &amp;spots</code> prolazi kroz spisak bez trošenja, jer se <code>spots</code> čita i kroz levi kraj.</li>
        <li><code>spots[left].1</code> je slovo, a <code>spots[left].0</code> mesto. Za duži kod bi imena polja u strukturi bila čitljivija.</li></ul>`],
      ["Kada se isplati", `
        <p>LeetCode ovo pominje kao poboljšanje za slučaj kad je <code>t</code> kratko, a <code>s</code> dugačko i puno drugih slova. Uslov je bitan. Ako je traženo svako treće slovo, spisak samo dodaje posao: piše se u memoriju, a malo toga se preskoči.</p>`],
    ],
  };

  LC.start({
    number: 76, title: "Minimum Window Substring", difficulty: "Teško", url: "https://leetcode.com/problems/minimum-window-substring/",
    meta: {
      date: "2026-12-13",
      card: "najduzi-deo",
      summary: "Nađi najkraći deo teksta koji sadrži sva slova drugog teksta, sa ponavljanjima.",
      topics: ["Hash table", "Strings"],
      techniques: ["Binary search", "Direct addressing", "Two pointers", "Brute force", "Sliding window", "Counting"],
      structures: ["Array", "String", "Vec"],
      rust: ["as_bytes", "enumerate", "is_some_and and is_none_or", "let else", "match"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 21 }, { id: "t", label: "t", size: 7 }],
      presets: [
        { label: "Isto slovo dvaput", values: { s: "AXBACDBAAB", t: "AAB" } },
        { label: "LeetCode 1", values: { s: "ADOBECODEBANC", t: "ABC" } },
        { label: "LeetCode 2", values: { s: "a", t: "a" } },
        { label: "LeetCode 3: nema dovoljno", values: { s: "a", t: "aa" } },
        { label: "Malo traženih slova", values: { s: "KxxxxxKxxLxxxxxxKLx", t: "KL" } },
        { label: "Velika i mala slova", values: { s: "aAbBAb", t: "AB" } },
        { label: "Samo ceo tekst", values: { s: "BaaacaaB", t: "BB" } },
      ],
      parse(v) {
        const s = v.s.trim().replace(/"/g, ""), t = v.t.trim().replace(/"/g, "");
        if (!/^[a-zA-Z]{1,20}$/.test(s)) throw new Error("s: za prikaz je potrebno od 1 do 20 engleskih slova.");
        if (!/^[a-zA-Z]{1,10}$/.test(t)) throw new Error("t: za prikaz je potrebno od 1 do 10 engleskih slova.");
        if (new Set(t).size > 8) throw new Error("t: za prikaz je dozvoljeno najviše 8 različitih slova.");
        return { s, t };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), kinds = 1 + int(6), word = (n, k = kinds) => Array.from({ length: n }, () => "aBcDex"[int(k)]).join("");
        return { s: word(1 + int(16)), t: word(1 + int(5), Math.max(1, kinds - int(3))) };
      },
      /** Dovoljna je bilo koja najkraća; poredi se sa proverom po definiciji. */
      valid(input, ans) { const best = answerOf(input); return best ? ans.length === best[1] - best[0] && input.s.includes(ans) && covers(ans, input.t) : ans === ""; },
    },
    scenes: [task, brute, byLength, sliding, needed],
    compare: {
      nLabel: "dužina teksta s",
      layouts: [["common", "tražena slova česta"], ["late", "slovo samo na krajevima"], ["rare", "tražena slova retka"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svaki poziv sa drugačijim tekstom. <b>Česta:</b> nasumična slova A–Z, a traži se deset, od toga šest različitih. <b>Na krajevima:</b> jedno traženo slovo je samo na prvom i poslednjem mestu. <b>Retka:</b> traženo je oko svako dvestoto slovo. Gruba sila za 100.000 slova nije merena, jer bi jedan poziv trajao sekundama.",
      verdictTitle: "Izabrano: klizni prozor",
      verdict(bench, num) {
        const at = (l, n = 100000) => bench[l].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => `${num(v < 1e5 ? Math.round(v / 100) / 10 : Math.round(v / 1e3))} µs`;
        const c = at("common"), r = at("rare"), e = at("late"), small = at("rare", 1000), x = (row, k) => round(row[k] / row.sliding_window);
        const worst = (k) => Math.max(c[k], r[k], e[k]);
        return `<p>Dva rešenja čitaju tekst jednom: klizni prozor i prozor samo kroz tražena slova. Izabran je prvi. U najtežem izmerenom rasporedu za 100.000 slova traje ${us(worst("sliding_window"))}, a drugi ${us(worst("needed_only"))}. Uz to mu je dovoljna tabela od 128 brojeva, dok drugi pamti spisak koji može da zauzme i šesnaest puta više od samog teksta.</p>
        <ul><li><b>Gde izabrano gubi:</b> kad su tražena slova retka. Ako je traženo svako dvestoto, prozor samo kroz tražena slova je ${round(r.sliding_window / r.needed_only)} puta brži za 100.000 slova (${us(r.needed_only)} prema ${us(r.sliding_window)}), a za hiljadu slova ${round(small.sliding_window / small.needed_only)} puta. Ako su ti takvi podaci uobičajeni, uzmi njega.</li>
        <li><b>Zašto onda ne on:</b> kad jedno slovo drži prozor širokim a ostala su česta, ${x(e, "needed_only")} puta je sporiji, a na običnom tekstu ${x(c, "needed_only")} puta.</li>
        <li><b>Zašto ne pretraga dužine:</b> čita tekst iznova za svaku dužinu. Za 100.000 slova je sporija ${x(c, "search_length")} do ${x(r, "search_length")} puta.</li>
        <li><b>Zašto ne gruba sila:</b> za 10.000 slova i traženo slovo samo na krajevima joj treba ${round(at("late", 10000).brute_force / 1e6)} ms, ${x(at("late", 10000), "brute_force")} puta više.</li></ul>`;
      },
      article: [
        ["Isti podaci, četiri načina da se iskoriste", `
          <p>Sva rešenja drže istu tabelu i isti ukupan manjak. Razlikuju se po tome šta zadrže kad se pređe na sledeći kandidat.</p>
          <ul><li><b>Gruba sila</b> baci sve i kreće od nule.</li>
          <li><b>Pretraga dužine</b> zadrži prozor dok klizi, ali ga baci kad promeni dužinu.</li>
          <li><b>Klizni prozor</b> ne baca ništa: i dužina i sadržaj se menjaju usput.</li>
          <li><b>Samo tražena slova</b> uz to unapred izbaci mesta na kojima nema odluke.</li></ul>`],
        ["Zašto raspored toliko menja sliku", `
          <p>Kad su <b>tražena slova česta</b>, prozor je kratak, i od svakog početka se sve skupi posle nekoliko desetina slova. Gruba sila je tu spora, ali joj vreme ne raste kvadratno.</p>
          <p>Kad je <b>jedno slovo samo na krajevima</b>, jedini potpun deo je ceo tekst. Gruba sila od svakog početka čita do kraja, i njena linija postaje dvostruko strmija.</p>
          <p>Kad su <b>tražena slova retka</b>, većina teksta je nebitna. Filter je kratka petlja čiji se uslov skoro uvek isto završi, a to procesor dobro pogađa. Klizni prozor kroz ista slova prolazi dvaput, jednom svakim krajem, i svaki put menja tabelu.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Opšti slučaj i razgovor za posao:</b> klizni prozor. Kratak je, a obrazloženje zašto levi kraj ne ide nazad je ono što se od tebe očekuje.</li>
          <li><b>Kratko <code>t</code>, dugačko <code>s</code> puno drugih znakova:</b> samo tražena slova.</li>
          <li><b>Tekst stiže deo po deo:</b> klizni prozor kome treba samo tekst od levog kraja nadalje.</li>
          <li><b>Slova van ASCII-ja:</b> tabela od 128 mesta više ne važi. Treba ${concept("hashmap", "HashMap")} sa znakovima, uz isti postupak.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poređenje cele tabele u svakom koraku.</b> Umesto ukupnog manjka se proverava svako slovo. Radi, ali je svaki korak do 52 puta skuplji. To je klizni prozor bez dobrog brojača.</li>
          <li><b>Prozor koji se nikad ne skraćuje.</b> Kad se jednom nađe deo dužine L, prozor se dalje samo pomera, i smanjuje kad može. To je varijanta kliznog prozora sa istim brojem koraka, a teže se objašnjava.</li>
          <li><b>HashMap umesto niza.</b> Ista ideja uz računanje heša za svako slovo. Za 128 mogućih znakova ${concept("direktno-adresiranje", "direktno adresiranje")} je i brže i kraće.</li>
          <li><b>Spisak mesta za svako slovo posebno.</b> Za svaki kraj se nađe koliko unazad mora da se ide po svakom slovu. Posla ima k puta više nego kod prozora.</li></ul>`],
      ],
    },
  });
})();
