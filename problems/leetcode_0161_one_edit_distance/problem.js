// One Edit Distance: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 25, STEP = 27, Y1 = 58, Y2 = 150;
  const code = (t) => `<code>${t}</code>`;
  const q = (x) => code(`"${LC.esc(x)}"`);
  const ch = (c) => code(`'${LC.esc(c)}'`);
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;

  // ---------- zajedničko ----------
  /** Nezavisno od scena: puna tabela rastojanja izmene. */
  const table = (a, b) => {
    const d = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
      d.push([i]);
      for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0), d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
    return d;
  };
  const distance = (a, b) => table(a, b)[a.length][b.length];
  /** Duži tekst ide prvi, kao u Rust kodu. */
  const order = (s, t) => (s.length >= t.length ? { long: s, short: t, ln: "s", sn: "t" } : { long: t, short: s, ln: "t", sn: "s" });
  /** Prvo mesto gde se razlikuju, ili kraj kraćeg. */
  const firstDiff = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };

  const x = (i, n) => (W - (n * STEP - 2)) / 2 + i * STEP;
  const counter = (text) => mark.text("count", 24, 28, text, { cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  /** Jedan red znakova; `n` je dužina dužeg, da bi kolone bile poravnate. */
  const row = (key, txt, y, n, state, sub = false) => {
    const out = txt.length ? [] : [mark.text(key + "empty", x(0, n), y + 24, "(prazan)", { cls: "label", size: 15 })];
    return [...out, mark.text(key + "name", x(0, n) - 12, y + 24, key, { anchor: "end", cls: "label", size: 15 }), ...[...txt].map((c, i) => mark.cell(key + i, x(i, n), y, S, 36, c, { size: 17, sub: sub && i % 5 === 0 ? i : "", state: state(i) }))];
  };
  /** Veza od znaka `i` gornjeg reda do znaka `j` donjeg. */
  const pair = (i, j, n, state) => mark.link(`p${i}-${j}`, x(i, n) + S / 2, Y1 + 38, x(j, n) + S / 2, Y2 - 2, { state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 240,
    lead: "Data su dva teksta. Da li se jedan dobija od drugog tačno jednom izmenom: umetanjem, brisanjem ili zamenom jednog znaka?",
    frames({ s, t }) {
      const f = [], d = distance(s, t), n = Math.max(s.length, t.length), gap = Math.abs(s.length - t.length);
      f.push({ say: `${code("s")} ima ${signs(s.length)}, a ${code("t")} ${signs(t.length)}. Dozvoljene su tri vrste izmene: umetni jedan znak, obriši jedan znak, ili jedan zameni drugim.` });
      if (gap > 1) {
        f.push({ done: true, answer: false, say: `Dužine se razlikuju za ${gap}. Jedna izmena menja dužinu najviše za jedan, pa je odgovor ${code("false")} bez ikakvog čitanja.` });
        return f;
      }
      const k = firstDiff(s, t);
      if (gap === 1) {
        const wrong = [...Array(Math.min(s.length, t.length)).keys()].filter((i) => s[i] !== t[i]).length;
        f.push({ straight: true, say: `Zamka: ko poredi mesto po mesto, ${wrong ? `vidi ${wrong} ${plural(wrong, "razliku", "razlike", "razlika")}` : "ne vidi nijednu razliku"}. Ali posle umetanja ili brisanja svi kasniji znakovi se pomere za jedno mesto, pa se parovi ne poklapaju po rednom broju.` });
      }
      if (d === 0) f.push({ straight: true, done: true, answer: false, say: `Tekstovi su isti. To je nula izmena, a traži se tačno jedna, pa je odgovor ${code("false")}. I ovo je zamka: lako je napisati „najviše jedna“.` });
      else if (d === 1) f.push({ shift: gap === 1 ? k : null, mark: k, done: true, answer: true, say: gap ? `Kad se u dužem tekstu ${s.length > t.length ? code("s") : code("t")} preskoči znak ${ch((s.length > t.length ? s : t)[k])} na mestu ${k}, svi ostali parovi se poklope. Jedno brisanje (ili, gledano obrnuto, jedno umetanje), pa je odgovor ${code("true")}.` : `Razlikuje se samo par na mestu ${k}, ${ch(s[k])} i ${ch(t[k])}. Jedna zamena, pa je odgovor ${code("true")}.` });
      else f.push({ straight: !gap, shift: gap ? k : null, mark: k, done: true, answer: false, say: `Najmanje izmena je ${d}. Posle prve razlike, na mestu ${k}, ${gap ? "ni posle preskakanja jednog znaka" : "ima još razlika, pa"} ostatak se ne poklapa. Odgovor je ${code("false")}.` });
      return f;
    },
    draw(f, { s, t }) {
      const n = Math.max(s.length, t.length, 1), m = [counter(f.done ? `odgovor: ${f.answer}` : `dužine: ${s.length} i ${t.length}`)];
      const longS = s.length > t.length;
      const st = (mine, other, i, top) => {
        if (f.shift != null) { const skip = (top ? longS : !longS) && i === f.shift; if (skip) return "compare"; }
        if (f.mark != null && f.shift == null && i === f.mark) return "compare";
        if (f.straight || f.shift != null || f.mark != null) return f.done && f.answer ? "found" : "seen";
        return "idle";
      };
      m.push(...row("s", s, Y1, n, (i) => st(s, t, i, true)), ...row("t", t, Y2, n, (i) => st(t, s, i, false), true));
      if (f.straight) for (let i = 0; i < Math.min(s.length, t.length); i++) m.push(pair(i, i, n, s[i] === t[i] ? "seen" : "compare"));
      if (f.shift != null) {
        const [a, b] = longS ? [s, t] : [t, s];
        for (let j = 0; j < b.length; j++) { const i = j < f.shift ? j : j + 1; m.push(longS ? pair(i, j, n, a[i] === b[j] ? "found" : "compare") : pair(j, i, n, a[i] === b[j] ? "found" : "compare")); }
      } else if (f.mark != null && !f.straight) for (let i = 0; i < s.length; i++) m.push(pair(i, i, n, s[i] === t[i] ? "found" : "compare"));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Rastojanje izmene (Levenštajnovo rastojanje) je najmanji broj umetanja, brisanja i zamena kojima jedan tekst postaje drugi. Ovde se ne traži sam broj, nego samo da li je <b>tačno 1</b>.</p>
        <p>Primeri: <code>"ab"</code> i <code>"acb"</code> jesu (umetni <code>c</code>), <code>"1203"</code> i <code>"1213"</code> jesu (zameni jednu cifru), a <code>""</code> i <code>""</code> nisu, jer su isti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Oba teksta imaju od 0 do 10.000 znakova.</b> Prazan tekst je dozvoljen.</li>
        <li><b>Znakovi su engleska slova, mala i velika, i cifre.</b> Svaki je jedan bajt, pa se sme raditi nad <code>as_bytes()</code>.</li>
        <li>Zadatak je zaključan (premium). Tekst i ograničenja su ovde po sećanju.</li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Isti tekstovi.</b> Nula izmena nije jedna. Rešenje koje traži „najviše jednu razliku“ vraća pogrešno <code>true</code>.</li>
        <li><b>Brojanje razlika mesto po mesto.</b> Posle umetanja se svi kasniji znakovi pomere, pa <code>"abcd"</code> i <code>"xabcd"</code> imaju pet različitih parova, a samo jednu izmenu.</li>
        <li><b>Izmena na samom kraju.</b> Kad je duži tekst samo produžen za znak, razlika se ne vidi dok se kraći ne završi.</li>
        <li><b>Oduzimanje dužina.</b> <code>s.len() - t.len()</code> u Rustu pada kad je <code>t</code> duži. Zato rešenja prvo urede par po dužini.</li></ul>`],
      ["Zašto je dovoljno gledati duži tekst", `
        <p>Umetanje u <code>s</code> i brisanje iz <code>t</code> su ista izmena viđena sa dve strane. Kad duži tekst uvek stoji prvi, ostaju samo dva slučaja: iste dužine (zamena) i duži za jedan (jedan znak viška u dužem).</p>`],
      ["Šta ovde može da se uporedi", `
        <p>Opšte rastojanje izmene traži tabelu, pa kvadratno vreme. Ali pitanje „tačno jedna“ je mnogo uže: ako se zna gde je izmena, ostatak se samo uporedi. Rešenja se razlikuju po tome kako nađu to mesto.</p>`],
    ],
  };

  // ---------- 1. tabela ----------
  const C = 28, CS = 30, TOP = 74;
  const dp = {
    id: "tabela", tab: "1. Tabela izmena", name: "Tabela izmena", file: "edit_distance_dp", title: "Izračunaj celo rastojanje izmene, pa pitaj da li je 1", height: 480,
    time: "O(m · n)", space: "O(n)",
    lead: "Klasično dinamičko programiranje za rastojanje izmene. Polje (i, j) kaže koliko izmena treba od prvih i znakova iz s do prvih j iz t. Čuvaju se samo dva reda tabele.",
    pro: "Tačno rastojanje, pa se lako proširi na „najviše k izmena“", con: "Kvadratno vreme za pitanje na koje se odgovara jednim prolazom",
    why: [["Prednost", "Opšte rešenje, bez ijednog posebnog slučaja."], ["Mana", "Za dva teksta od 3.000 znakova računa devet miliona polja."]],
    frames({ s, t }) {
      const d = table(s, t), m = s.length, n = t.length, f = [];
      f.push({ r: 0, hl: ["let mut prev: Vec<usize> = (0..=t.len()).collect();"], say: `Red 0 je prazan prefiks od ${code("s")}. Do prvih j znakova iz ${code("t")} se stiže sa j umetanja, pa je red 0, 1, 2, ... ${n}.` });
      for (let i = 1; i <= m; i++) {
        const j = Math.min(i, n), v = d[i][j];
        let say;
        if (!n) say = `Red ${i}: ${code("t")} je prazan, pa je jedino polje ${i}, i toliko brisanja.`;
        else {
          const r = d[i - 1][j - 1] + (s[i - 1] !== t[j - 1] ? 1 : 0), del = d[i - 1][j] + 1, ins = d[i][j - 1] + 1;
          say = `Red ${i}, znak ${ch(s[i - 1])}. ${i === 1 ? `Svako polje je najmanje od tri: dijagonala gore levo plus 0 ili 1 (zamena), polje iznad plus 1 (brisanje), polje levo plus 1 (umetanje). ` : ""}Na primer polje (${i}, ${j}): ${s[i - 1] === t[j - 1] ? `${ch(s[i - 1])} je isto kao u ${code("t")}, pa dijagonala daje ${r}` : `zamena ${ch(s[i - 1])} u ${ch(t[j - 1])} daje ${r}`}, brisanje ${del}, umetanje ${ins}, pa je ${v}.${i === 2 ? ` Red ${i - 2} više ne postoji: posle ${code("swap")} je njegov vektor postao red ${i}.` : ""}`;
        }
        f.push({ r: i, focus: n ? [i, Math.min(i, n)] : null, hl: [n ? "cur[j + 1] = replace.min(delete).min(insert);" : "cur[0] = i + 1;"], say });
      }
      const v = d[m][n];
      f.push({ r: m, end: true, done: true, answer: v === 1, hl: ["prev[t.len()] == 1"], say: `Donji desni ugao je rastojanje celih tekstova: ${v}. ${v === 1 ? "Tačno jedna izmena, pa je odgovor true." : `To nije 1, pa je odgovor false.`} Izračunato je ${m * n} ${plural(m * n, "polje", "polja", "polja")}, iako je za odgovor bilo dovoljno pogledati svaki znak jednom.` });
      return f;
    },
    draw(f, { s, t }) {
      const d = table(s, t), m = s.length, n = t.length, X0 = (W - (n + 2) * CS) / 2 + CS, out = [counter(f.done ? `odgovor: ${f.answer}` : `red ${f.r} od ${m}`)];
      for (let j = 0; j < n; j++) out.push(mark.text("h" + j, X0 + (j + 1) * CS + C / 2, TOP - 10, t[j], { anchor: "middle", cls: "strong", size: 16 }));
      for (let i = 0; i < m; i++) out.push(mark.text("v" + i, X0 - CS + C / 2, TOP + (i + 1) * CS + C / 2 + 6, s[i], { anchor: "middle", cls: "strong", size: 16 }));
      const near = f.focus ? [[f.focus[0] - 1, f.focus[1] - 1], [f.focus[0] - 1, f.focus[1]], [f.focus[0], f.focus[1] - 1]] : [];
      for (let i = 0; i <= f.r; i++) for (let j = 0; j <= n; j++) {
        const st = f.end && i === m && j === n ? "found" : f.focus && i === f.focus[0] && j === f.focus[1] ? "active" : near.some(([a, b]) => a === i && b === j) ? "compare" : i === f.r ? "active" : i === f.r - 1 ? "seen" : "dim";
        out.push(mark.cell(`d${i}-${j}`, X0 + j * CS, TOP + i * CS, C, C, d[i][j], { size: 14, state: st }));
      }
      out.push(mark.text("lab", 24, TOP + 6, "s ↓   t →", { cls: "label", size: 15 }));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Rastojanje izmene se računa preko kraćih problema. Ako se zna koliko košta pretvaranje svih kraćih prefiksa, poslednji znak se rešava jednom od tri izmene, i bira se najjeftinija.</p>
        <pre>d[i][j] = min(d[i-1][j-1] + (s[i-1] != t[j-1]),   zamena ili ništa
              d[i-1][j] + 1,                      brisanje iz s
              d[i][j-1] + 1)                      umetanje u s</pre>`],
      ["Zašto je tačno", `
        <p>U najkraćem nizu izmena poslednji znak oba prefiksa završava na jedan od tri načina: par je ostao (ili zamenjen), znak iz <code>s</code> je obrisan, ili je znak iz <code>t</code> umetnut. Ostatak niza je onda najkraći za kraće prefikse. To je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a> u najčistijem obliku.</p>`],
      ["Dva reda umesto cele tabele", `
        <p>Polje gleda samo red iznad i polje levo. Zato su dovoljna dva vektora: <code>prev</code> i <code>cur</code>. Posle svakog reda <code>mem::swap</code> zameni njihove uloge, bez kopiranja i bez novog zauzimanja. Na slici su stariji redovi prigušeni, jer ih u memoriji više nema. Isti postupak je opisan na stranici <a href="../../concepts/jedan-red-tabele.html">jedan red tabele</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za dva teksta od 10.000 znakova to je sto miliona polja; po merenju za 3.000 znakova (oko 23 ms) procena je četvrt sekunde. Merenje zato staje na 3.000 znakova.</p>
        <p><b>Memorija, O(n)</b>, gde je n dužina <code>t</code>, a m dužina <code>s</code>: dva reda po n + 1 brojeva. Cela tabela bi za dva teksta od stotinu znakova imala deset hiljada polja.</p>`],
      ["Kada ovo ima smisla", `
        <p>Kad se traži sam broj izmena, ili „najviše k“ za k veće od 1. Za tačno jednu izmenu ovo je pucanj iz topa: tabela računa i polja daleko od dijagonale, koja nikad ne mogu biti 1.</p>
        <p>Bliže rešenje bi računalo samo pojas od tri dijagonale oko glavne i stalo čim ceo pojas pređe 1. To je opisano na kraju, u odeljku „Šta je izostavljeno“.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>usize::from(a != b)</code> pretvara <code>bool</code> u 0 ili 1, bez grananja.</li>
        <li><code>(0..=t.len()).collect()</code> pravi red 0 odjednom.</li>
        <li><code>replace.min(delete).min(insert)</code> je najmanji od tri, bez <code>std::cmp::min</code> sa ugnežđenim pozivima.</li></ul>`],
    ],
  };

  // ---------- 2. svako mesto ----------
  const brute = {
    id: "svako_mesto", tab: "2. Svako mesto", name: "Svako mesto", file: "every_position", title: "Pretpostavi da je izmena na mestu i, pa proveri", height: 240,
    time: "O(n²)", space: "O(1)",
    lead: "Duži tekst ide gore. Za svako mesto i pretpostavi se da je izmena baš tu: zamena kad su dužine iste, a izbačen znak kad je gornji duži. Zatim se uporede svi ostali znakovi iz početka.",
    pro: "Pravilo se vidi direktno u kodu, bez ikakvog zaključivanja", con: "Svako mesto ponovo čita ceo tekst, pa je najgori slučaj kvadratan",
    why: [["Prednost", "Lako se proveri da je tačno."], ["Mana", "Za tekst od 10.000 znakova sa brisanjem pri kraju čita oko 50 miliona parova."]],
    frames({ s, t }) {
      const { long, short } = order(s, t), f = [], gap = long.length - short.length;
      if (gap > 1) { f.push({ done: true, answer: false, hl: ["_ => false,"], say: `Duži tekst ima ${gap} znaka više. Jedna izmena to ne može, pa se ništa ne proverava.` }); return f; }
      if (!gap) {
        for (let i = 0; i < long.length; i++) {
          if (long[i] === short[i]) { f.push({ i, hl: ["if long[i] == short[i] {"], say: `Mesto ${i}: ${ch(long[i])} je isto u oba. Zamena tu ne bi ništa promenila, pa ovo mesto ne može biti izmena.` }); continue; }
          let k = 0; while (k < long.length && (k === i || long[k] === short[k])) k++;
          if (k === long.length) { f.push({ i, ok: true, done: true, answer: true, hl: ["pairs.all(|(k, (a, b))| k == i || a == b)"], say: `Mesto ${i}: ${ch(long[i])} i ${ch(short[i])} se razlikuju, a svi ostali parovi su jednaki. Jedna zamena, odgovor je true.` }); return f; }
          f.push({ i, bad: k, hl: ["pairs.all(|(k, (a, b))| k == i || a == b)"], say: `Mesto ${i}: zamena ${ch(long[i])} u ${ch(short[i])}? Provera ostalih ide iz početka i staje na mestu ${k}, gde se ${ch(long[k])} i ${ch(short[k])} razlikuju. Nije ovo mesto.` });
        }
        f.push({ done: true, answer: false, hl: ["0 => (0..long.len()).any(|i| {"], say: long.length ? `Nijedno mesto ne objašnjava sve razlike, pa je odgovor false.` : "Oba teksta su prazna. Nema mesta za zamenu, pa je odgovor false." });
        return f;
      }
      for (let i = 0; i < long.length; i++) {
        const rest = long.slice(0, i) + long.slice(i + 1);
        let k = 0; while (k < short.length && rest[k] === short[k]) k++;
        if (k === short.length) { f.push({ i, skip: i, ok: true, done: true, answer: true, hl: ["without.eq(short)"], say: `Bez znaka ${ch(long[i])} na mestu ${i} gornji tekst je isti kao donji. Jedan znak viška, odgovor je true.${i ? ` Pre toga je provereno ${i} ${plural(i, "mesto", "mesta", "mesta")}, i svako je čitalo iz početka.` : ""}` }); return f; }
        f.push({ i, skip: i, bad: k, hl: [i === 0 ? "let without = long[..i].iter().chain(&long[i + 1..]);" : "without.eq(short)"], say: i === 0 ? `Izbaci znak na mestu 0. ${code("chain")} spaja deo pre i deo posle njega, bez kopiranja. Poređenje sa donjim staje kod para ${k}: ${ch(rest[k])} i ${ch(short[k])}.` : `Izbaci znak na mestu ${i}. Poređenje opet ide od početka i staje na paru ${k}.` });
      }
      f.push({ done: true, answer: false, hl: ["1 => (0..long.len()).any(|i| {"], say: "Nijedno izbacivanje ne daje donji tekst, pa je odgovor false." });
      return f;
    },
    draw(f, { s, t }) {
      const { long, short } = order(s, t), n = Math.max(long.length, 1), m = [counter(f.done ? `odgovor: ${f.answer}` : `mesto i = ${f.i}`)];
      const gap = long.length - short.length;
      m.push(...row("long", long, Y1, n, (i) => (f.i == null ? (f.done ? "dim" : "idle") : i === f.i ? (f.ok ? "found" : "compare") : "idle")), ...row("short", short, Y2, n, (i) => (f.i == null ? (f.done ? "dim" : "idle") : !gap && i === f.i ? (f.ok ? "found" : "compare") : "idle"), true));
      if (f.i != null && gap <= 1) {
        for (let j = 0; j < short.length; j++) {
          const i = gap && j >= f.skip ? j + 1 : j;
          if (!gap && i === f.i) continue;
          const checked = f.ok || f.bad == null || j <= f.bad;
          m.push(pair(i, j, n, j === f.bad ? "compare" : f.ok ? "found" : checked ? "seen" : "dim"));
        }
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ako je izmena tačno jedna, negde postoji mesto i na kome se desila. Ne zna se gde, pa se proba svako. Za svaku pretpostavku se proveri ceo ostatak.</p>`],
      ["Dva slučaja", `
        <ul><li><b>Iste dužine:</b> izmena je zamena na mestu i. Znakovi na i moraju da se razlikuju (inače bi to bilo nula izmena), a svi ostali parovi da budu jednaki.</li>
        <li><b>Gornji duži za jedan:</b> izmena je znak viška na mestu i. Gornji bez njega mora da bude jednak donjem.</li></ul>`],
      ["Zašto kvadratno", `
        <p>Za svako mesto se poređenje pokreće iz početka. Kad je znak viška pri kraju, provera za mesto i pročita oko i parova pre nego što naiđe na pomeren deo. Zbir je oko n²/2.</p>
        <p>Kod zamene je kod srećniji: mesta na kojima su znakovi isti odbacuje odmah, pa u merenju sa jednom ili dve zamene radi linearno. Ali tekstovi kojima se razlikuje cela druga polovina (<code>"aaaa"</code> i <code>"aabb"</code>, u većem) opet daju kvadratno vreme.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. U merenju sa jednim brisanjem: za 10.000 znakova oko 15 milisekundi, hiljadama puta sporije od linearnih rešenja.</p>
        <p><b>Memorija, O(1).</b> Ni tekst bez znaka i se ne pravi: <code>chain</code> spaja dva dela originala.</p>`],
      ["Šta se iz ovoga uči", `
        <p>Pretpostavka „izmena je na mestu i“ je dobra, ali ne mora da se proba za svako i. Mesto izmene je <b>određeno</b>: ne može biti pre prve razlike (tu se sve poklapa), a mora biti na njoj (inače se ona ne bi objasnila). To je ideja poslednjeg rešenja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(0..n).any(|i| ...)</code> staje na prvom mestu koje uspe.</li>
        <li><code>Iterator::eq</code> poredi dva iteratora element po element i staje na prvoj razlici. Dužine ne moraju da se znaju unapred.</li>
        <li><code>all(|(k, (a, b))| k == i || a == b)</code> preskače par na mestu i bez <code>filter</code>.</li></ul>`],
    ],
  };

  // ---------- 3. početak i kraj ----------
  const ends = {
    id: "pocetak_kraj", tab: "3. Početak i kraj", name: "Početak i kraj", file: "prefix_suffix", title: "Koliko se poklapa sleva, a koliko zdesna?", height: 240,
    time: "O(n)", space: "O(1)",
    lead: "Izmeri se zajednički početak oba teksta, pa zajednički kraj. Jedna izmena znači da između njih u dužem tekstu ostaje najviše jedan znak.",
    pro: "Jedan uslov pokriva i zamenu i brisanje", con: "Čita i sa kraja kad je razlika već na početku",
    why: [["Prednost", "Nema slučajeva po dužini, osim provere da tekstovi nisu isti."], ["Mana", "Dva prolaza, i uslov koji nije očigledan na prvi pogled."]],
    frames({ s, t }) {
      const { long, short } = order(s, t), f = [], L = long.length, n = short.length;
      if (L - n > 1 || long === short) { f.push({ done: true, answer: false, hl: ["if long.len() - short.len() > 1 || long == short {"], say: L - n > 1 ? `Dužine se razlikuju za ${L - n}, pa jedna izmena ne može.` : `Tekstovi su isti: nula izmena. Bez ove provere bi uslov na kraju vratio true, jer se ceo tekst poklapa i sleva i zdesna.` }); return f; }
      f.push({ p: 0, hl: ["if long.len() - short.len() > 1 || long == short {"], say: `Dužine se razlikuju za ${L - n}, a tekstovi nisu isti. Može da bude jedna izmena.` });
      let p = 0;
      while (p < n && long[p] === short[p]) { p++; f.push({ p, hl: ["let prefix = long.iter().zip(short)"], say: p === 1 ? `${code("take_while")} broji parove sleva dok su jednaki. Prvi: ${ch(long[0])}.` : `I ${ch(long[p - 1])} se poklapa. Početak ima ${signs(p)}.` }); }
      f.push({ p, stopP: p < n, hl: ["let prefix = long.iter().zip(short)"], say: p < n ? `Na mestu ${p} su ${ch(long[p])} i ${ch(short[p])}. Zajednički početak je ${p}.` : `Kraći tekst je pročitan do kraja, pa je zajednički početak ${p}, cela njegova dužina.` });
      let k = 0;
      while (k < n && long[L - 1 - k] === short[n - 1 - k]) { k++; f.push({ p, k, hl: ["let back = long.iter().rev().zip(short.iter().rev());"], say: k === 1 ? `Sad isto zdesna: ${code("rev")} okreće oba, pa se porede poslednji znakovi. Prvi par: ${ch(long[L - 1])}.` : `I ${ch(long[L - k])} se poklapa. Kraj ima ${signs(k)}.` }); }
      f.push({ p, k, stopK: k < n, hl: ["let suffix = back.take_while(|(a, b)| a == b).count();"], say: k < n ? `Zdesna staje kod ${ch(long[L - 1 - k])} i ${ch(short[n - 1 - k])}. Zajednički kraj je ${k}.` : `Zdesna se poklopio ceo kraći tekst: kraj je ${k}. Početak i kraj sada mogu da se preklope, i to je u redu.` });
      const ok = p + k + 1 >= L;
      f.push({ p, k, done: true, answer: ok, text: `${p} + ${k} + 1 = ${p + k + 1} ${ok ? "≥" : "<"} ${L}`, hl: ["prefix + suffix + 1 >= long.len()"], say: ok ? `Početak i kraj zajedno pokrivaju sve znakove dužeg teksta osim najviše jednog. Taj jedan je izmena, pa je odgovor true.` : `Između početka i kraja u dužem tekstu ostaje ${L - p - k} ${plural(L - p - k, "znak", "znaka", "znakova")}. Za to treba više od jedne izmene, pa je odgovor false.` });
      return f;
    },
    draw(f, { s, t }) {
      const { long, short } = order(s, t), L = long.length, n = short.length, N = Math.max(L, 1), m = [counter(f.done ? `odgovor: ${f.answer}` : f.k != null ? `početak ${f.p}, kraj ${f.k}` : f.p != null ? `početak ${f.p}` : "provera")];
      const inP = (i) => f.p != null && i < f.p, inK = (i, len) => f.k != null && i >= len - f.k;
      const st = (i, len, other) => (inP(i) && inK(i, len) ? "found" : inP(i) ? "found" : inK(i, len) ? "seen" : (f.stopP && i === f.p) || (f.stopK && i === len - 1 - f.k) ? "compare" : f.done && !inP(i) && !inK(i, len) ? "active" : "idle");
      m.push(...row("long", long, Y1, N, (i) => st(i, L)), ...row("short", short, Y2, N, (i) => st(i, n), true));
      for (let i = 0; i < Math.min(f.p ?? 0, n); i++) m.push(pair(i, i, N, "found"));
      if (f.stopP) m.push(pair(f.p, f.p, N, "compare"));
      for (let j = 0; j < (f.k ?? 0); j++) m.push(mark.link(`q${j}`, x(L - 1 - j, N) + S / 2, Y1 + 38, x(n - 1 - j, N) + S / 2, Y2 - 2, { state: "seen" }));
      if (f.stopK) m.push(mark.link("qstop", x(L - 1 - f.k, N) + S / 2, Y1 + 38, x(n - 1 - f.k, N) + S / 2, Y2 - 2, { state: "compare" }));
      return [...m, ...formula(225, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Jedna izmena ostavlja netaknut sav tekst levo i desno od sebe. Dakle, zajednički početak i zajednički kraj zajedno moraju da pokriju ceo duži tekst osim jednog znaka.</p>
        <pre>long  = "kolica"     početak "kol" (3), kraj "ca" (2)
short = "kolca"      3 + 2 + 1 = 6 ≥ 6  →  true</pre>`],
      ["Zašto je tačno", `
        <ul><li><b>Iste dužine n, različiti tekstovi.</b> Prva razlika je na mestu p, pa je početak p. Jedna zamena znači da je sve posle p jednako, pa je kraj n − p − 1. Zbir plus jedan je n. Svaka druga razlika bi smanjila kraj.</li>
        <li><b>Duži ima n + 1.</b> Znak viška na mestu i postoji tačno onda kada je početak bar i, a kraj bar n − i. To je isto što i početak + kraj ≥ n, odnosno početak + kraj + 1 ≥ dužina dužeg.</li></ul>
        <p>Početak i kraj se računaju nezavisno, pa mogu i da se preklope (<code>"aa"</code> i <code>"a"</code>: oba su 1). Uslov to podnosi, jer traži „bar“, a ne „tačno“. Ovo je tehnika <a href="../../concepts/dva-prolaza-u-suprotnim-smerovima.html">dva prolaza u suprotnim smerovima</a>.</p>`],
      ["Zamka: isti tekstovi", `
        <p>Za iste tekstove su i početak i kraj cela dužina, pa uslov važi. Ali to je nula izmena. Zato se jednakost proverava na početku. To jeste još jedan prolaz, ali <code>==</code> nad isečcima ide brzim poređenjem memorije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše dva prolaza i jedno poređenje. U merenju je oko dvaput sporije od prve razlike, jer i kad je razlika rano, prolaz zdesna mora da dođe do nje.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>zip</code> staje na kraćem, pa nijedan broj ne prelazi njegovu dužinu, bez ikakve provere granica.</li>
        <li><code>iter().rev()</code> na isečku ide unazad bez kopije. <code>zip</code> dva takva iteratora poravnava tekstove po kraju.</li>
        <li><code>take_while(...).count()</code> je dužina zajedničkog dela u jednom izrazu.</li></ul>`],
    ],
  };

  // ---------- 4. prva razlika ----------
  const first = {
    id: "prva_razlika", tab: "4. Prva razlika", name: "Prva razlika", file: "first_mismatch", best: true, technique: [], title: "Do prve razlike je isto; posle nje mora da bude isto", height: 240,
    time: "O(n)", space: "O(1)",
    lead: "Parovi se porede sleva do prve razlike. Tu mora da bude jedina izmena. Ona se preskoči, u oba teksta ili samo u dužem, a ostatak se uporedi odjednom.",
    pro: "Svaki znak se pročita najviše jednom, a ostatak poredi brzo poređenje memorije", con: "Tri grane koje treba tačno napisati",
    why: [["Zašto je izabrano", "Najbrže u merenjima (za 10 znakova sa brisanjem izjednačeno sa početkom i krajem), linearno i bez dodatne memorije."], ["Zamka", "Kad razlike nema, odgovor zavisi samo od dužina."]],
    frames({ s, t }) {
      const { long, short } = order(s, t), f = [], L = long.length, n = short.length;
      if (L - n > 1) { f.push({ done: true, answer: false, hl: ["if long.len() - short.len() > 1 {"], say: `Duži tekst ima ${L - n} znaka više, pa jedna izmena ne može.` }); return f; }
      f.push({ hl: ["let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };"], say: `Duži tekst ide gore. ${L === n ? "Ovde su iste dužine, pa jedina moguća izmena je zamena." : "Gornji ima jedan znak više, pa jedina moguća izmena je znak viška u njemu."}` });
      let i = 0;
      while (i < n && long[i] === short[i]) { f.push({ i, eq: true, hl: [".position(|(a, b)| a != b)"], say: i === 0 ? `${code("position")} ide sleva i traži prvi par koji se razlikuje. ${ch(long[0])} je isto u oba.` : `${ch(long[i])} je isto.` }); i++; }
      if (i === n) {
        const ok = L === n + 1;
        f.push({ i, none: true, done: true, answer: ok, hl: ["None => long.len() == short.len() + 1,"], say: ok ? `Kraći tekst je pročitan bez ijedne razlike. Duži ima još samo jedan znak, ${ch(long[n])}: to je izmena, i odgovor je true.` : `Nema nijedne razlike, a dužine su iste: tekstovi su jednaki, nula izmena, odgovor je false.` });
        return f;
      }
      const same = L === n, a = long.slice(i + 1), b = same ? short.slice(i + 1) : short.slice(i);
      f.push({ i, diff: true, hl: [same ? "Some(i) if same_length => long[i + 1..] == short[i + 1..]," : "Some(i) => long[i + 1..] == short[i..],"], say: `Prva razlika: mesto ${i}, ${ch(long[i])} i ${ch(short[i])}. Pre nje je sve isto, pa ovo mora da bude jedina izmena. ${same ? "Dužine su iste, pa je to zamena: preskače se po jedan znak u oba teksta." : `Gornji je duži, pa je ${ch(long[i])} znak viška: preskače se samo u njemu, a donji ostaje na mestu ${i}.`}` });
      let k = 0; while (k < b.length && a[k] === b[k]) k++;
      const ok = a === b;
      f.push({ i, diff: true, rest: true, bad: ok ? null : k, done: true, answer: ok, hl: [same ? "Some(i) if same_length => long[i + 1..] == short[i + 1..]," : "Some(i) => long[i + 1..] == short[i..],"], say: ok ? `Ostatak, ${q(a)} i ${q(b)}, je isti. Poređenje isečaka radi ${code("==")} odjednom, ne znak po znak. Jedna izmena, odgovor je true.` : `Ostatak se ne poklapa: ${q(a)} prema ${q(b)}${k < Math.min(a.length, b.length) ? `, razlika već kod ${ch(a[k])} i ${ch(b[k])}` : ", nisu iste dužine"}. Bila bi potrebna druga izmena, pa je odgovor false.` });
      return f;
    },
    draw(f, { s, t }) {
      const { long, short } = order(s, t), L = long.length, n = short.length, N = Math.max(L, 1), same = L === n;
      const m = [counter(f.done ? `odgovor: ${f.answer}` : f.i != null ? `mesto ${f.i}` : "priprema")];
      const top = (i) => (f.i == null ? "idle" : i < f.i || (f.eq && i === f.i) ? "found" : i === f.i ? (f.diff ? "compare" : f.none ? "found" : "active") : f.rest ? (f.answer ? "found" : "seen") : f.none ? (f.answer ? "compare" : "found") : "idle");
      const bottom = (j) => (f.i == null ? "idle" : j < f.i || (f.eq && j === f.i) ? "found" : same && j === f.i && f.diff ? "compare" : f.rest ? (f.answer ? "found" : "seen") : f.none ? "found" : "idle");
      m.push(...row("long", long, Y1, N, top), ...row("short", short, Y2, N, bottom, true));
      const upto = f.diff ? f.i : f.i == null ? 0 : f.eq ? f.i + 1 : Math.min(f.i, n);
      for (let j = 0; j < upto; j++) m.push(pair(j, j, N, "found"));
      if (f.diff) {
        if (same) m.push(pair(f.i, f.i, N, "compare"));
        if (f.rest) {
          const a0 = f.i + 1, b0 = same ? f.i + 1 : f.i;
          for (let k = 0; k < Math.min(L - a0, n - b0); k++) m.push(pair(a0 + k, b0 + k, N, f.bad == null ? "found" : k < f.bad ? "seen" : k === f.bad ? "compare" : "dim"));
        }
        m.push(mark.pointer("skip", x(f.i, N) + S / 2, Y1 - 8, same ? "zameni" : "preskoči", { state: "compare", down: true }));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Do prve razlike su tekstovi isti, pa tamo izmene nema. Na prvoj razlici izmena mora da postoji, jer je ništa drugo ne objašnjava. Ako je to jedina izmena, posle nje sve mora da se poklopi. Mesto izmene se dakle ne pogađa, nego <b>nađe</b>.</p>`],
      ["Tri grane", `
        <ul><li><b>Iste dužine, razlika na i:</b> zamena. Uporedi <code>long[i+1..]</code> sa <code>short[i+1..]</code>.</li>
        <li><b>Duži za jedan, razlika na i:</b> znak viška je <code>long[i]</code>. Uporedi <code>long[i+1..]</code> sa <code>short[i..]</code>.</li>
        <li><b>Razlike nema:</b> kraći je početak dužeg. Jedna izmena je samo ako duži ima tačno jedan znak više; iste dužine znače iste tekstove.</li></ul>`],
      ["Zašto je tačno", `
        <p>Kod dužeg za jedan, može li znak viška biti <b>pre</b> mesta i? Tada bi se od tog mesta parovi pomerili, ali do i se sve poklapa. To znači da su znakovi pre i jednaki svojim susedima, pa izbacivanje znaka na i daje isti tekst kao izbacivanje ranijeg. Zato je dovoljno proveriti samo i.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Do razlike se ide par po par, a ostatak poredi <code>==</code> nad isečcima, koji radi kao <code>memcmp</code>, po više bajtova odjednom. Svaki znak se pročita najviše jednom.</p>
        <p><b>Memorija, O(1).</b> Isečci su pogledi u ulaz.</p>`],
      ["Gde se greši", `
        <ul><li><b><code>i + 1</code> u kraćem kod brisanja.</b> Donji tekst se ne pomera, jer znak viška postoji samo u gornjem.</li>
        <li><b>Grana bez razlike.</b> Odgovor nije uvek <code>false</code>: <code>"abc"</code> i <code>"ab"</code> su jedna izmena, a razlika se ne vidi dok se kraći ne završi.</li>
        <li><b><code>usize</code> oduzimanje.</b> <code>long.len() - short.len()</code> je bezbedno tek kad je duži prvi.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><code>position</code> vraća <code>Option&lt;usize&gt;</code>, a <code>match</code> sa uslovom <code>Some(i) if same_length</code> deli dve grane sa istim oblikom.</li>
        <li><code>long[i + 1..]</code> ne pada ni kad je <code>i</code> poslednje mesto: isečak od dužine do kraja je prazan.</li>
        <li>Upoređivanje <code>&amp;[u8] == &amp;[u8]</code> prvo proveri dužine, pa ako se razlikuju, ni ne čita sadržaj.</li></ul>`],
    ],
  };

  LC.start({
    number: 161, title: "One Edit Distance", difficulty: "Srednje", url: "https://leetcode.com/problems/one-edit-distance/",
    meta: {
      date: "2026-12-17",
      card: "slican-tekst",
      summary: "Da li se jedan tekst dobija od drugog tačno jednim umetanjem, brisanjem ili zamenom?",
      topics: ["Edit distance", "Strings"],
      techniques: ["Dynamic programming", "Forward and backward passes", "Brute force", "Rolling array"],
      structures: ["String", "Vec"],
      rust: ["as_bytes", "chain", "Slice", "match guards", "mem::swap", "position", "rev", "take_while", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 14 }, { id: "t", label: "t", size: 14 }],
      presets: [
        { label: "Brisanje u sredini", values: { s: "kolica", t: "kolca" } },
        { label: "LeetCode 1", values: { s: "ab", t: "acb" } },
        { label: "LeetCode 2: isti prazni", values: { s: "\"\"", t: "\"\"" } },
        { label: "LeetCode 3", values: { s: "1203", t: "1213" } },
        { label: "Dve izmene", values: { s: "teacher", t: "detacher" } },
        { label: "Znak viška na kraju", values: { s: "abc", t: "abcd" } },
        { label: "Isti tekstovi", values: { s: "Rust", t: "Rust" } },
      ],
      parse(v) {
        const clean = (x, k) => {
          const y = x.trim().replace(/^"(.*)"$/, "$1");
          if (y.length > 12) throw new Error(`${k}: za prikaz tekst sme da ima najviše 12 znakova.`);
          if (!/^[A-Za-z0-9]*$/.test(y)) throw new Error(`${k}: dozvoljena su samo engleska slova i cifre.`);
          return y;
        };
        return { s: clean(v.s, "s"), t: clean(v.t, "t") };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), s = Array.from({ length: r(10) }, () => "abc"[r(3)]).join("");
        let t = s;
        for (let e = r(3); e > 0; e--) {
          const at = r(t.length + 1), c = "abcd"[r(4)], kind = r(3);
          t = kind === 0 && at < t.length ? t.slice(0, at) + c + t.slice(at + 1) : kind === 1 && at < t.length ? t.slice(0, at) + t.slice(at + 1) : t.slice(0, at) + c + t.slice(at);
        }
        return { s, t: t.slice(0, 12) };
      },
      valid: ({ s, t }, ans) => ans === (distance(s, t) === 1),
    },
    scenes: [task, dp, brute, ends, first],
    compare: {
      nLabel: "dužina teksta s",
      layouts: [["replace", "jedna zamena"], ["delete", "jedno brisanje"], ["two", "dve zamene"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji par, a izmena je na slučajnom mestu. Pravljenje ulaza i oslobađanje memorije se ne mere. Tabela izmena se za 10.000 znakova ne meri: jedan poziv bi trajao oko četvrt sekunde (procena iz 3.000 znakova).",
      verdictTitle: "Izabrano: prva razlika",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : ns < 1e6 ? `${v(ns / 1000)} µs` : `${v(ns / 1e6)} ms`);
        const r = at("replace", 10000), d = at("delete", 10000), d3 = at("delete", 3000), small = ["replace", "delete", "two"].map((l) => at(l, 10));
        const loses = ["replace", "delete", "two"].flatMap((l) => bench[l].filter((x) => ["every_position", "prefix_suffix"].some((k) => x[k] < x.first_mismatch * 0.97)).map((x) => `${l}, n = ${x.n}`));
        return `<p>Jedan prolaz do prve razlike, pa brzo poređenje ostatka. Za 10.000 znakova ${t(r.first_mismatch)} sa zamenom i ${t(d.first_mismatch)} sa brisanjem.</p>
        <ul><li><b>Zašto ne početak i kraj:</b> isto linearno, ali uvek dva prolaza i provera jednakosti. Za 10.000 znakova ${t(r.prefix_suffix)}, ${v(r.prefix_suffix / r.first_mismatch)} puta duže.</li>
        <li><b>Zašto ne svako mesto:</b> sa brisanjem je kvadratno. Za 10.000 znakova ${t(d.every_position)}, ${v(d.every_position / d.first_mismatch)} puta duže. Sa zamenom slučajno radi linearno (${t(r.every_position)}), jer mesta bez razlike odbaci odmah.</li>
        <li><b>Zašto ne tabela:</b> računa ceo pravougaonik. Za 3.000 znakova ${t(d3.edit_distance_dp)}, prema ${t(d3.first_mismatch)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % na: ${loses.join("; ")}.` : `nigde za više od 3 %. Za tekst od 10 znakova sva tri rešenja bez tabele traju između ${t(Math.min(...small.map((x) => x.first_mismatch)))} i ${t(Math.max(...small.map((x) => x.every_position)))}; tu je razlika u nekoliko nanosekundi.`}</li></ul>`;
      },
      article: [
        ["Pitanje „tačno jedna“ je mnogo lakše od „koliko“", `
          <p>Opšte rastojanje izmene traži tabelu, i nema poznatog algoritma koji je u najgorem slučaju bitno brži od kvadratnog. Ali kad je granica mala, broj mogućih mesta izmene se ruši: za jednu izmenu, mesto je određeno prvom razlikom.</p>`],
        ["Isto O(n), dvostruko vreme", `
          <p>Prva razlika i početak-kraj su oba linearna. Prva razlika čita svaki znak najviše jednom, a ostatak poredi kao blok memorije. Početak-kraj čita sleva do razlike, pa zdesna do nje, i još pre toga proverava jednakost celih tekstova.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>„Da li je korisnik promašio jedan znak?“</b> Prva razlika.</li>
          <li><b>Najviše k izmena za malo k:</b> pojas širine 2k + 1 oko dijagonale tabele, sa prekidom čim ceo red pređe k. Vreme O(k · n).</li>
          <li><b>Tačan broj izmena:</b> tabela sa dva reda.</li>
          <li><b>Tekst sa našim slovima:</b> poredi po <code>chars()</code>, a ne po bajtovima, jer je <code>ž</code> dva bajta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva pokazivača sa brojačem izmena.</b> Hoda oba teksta znak po znak i dozvoljava jedan preskok. Ista ideja kao prva razlika, samo se ostatak ne poredi odjednom, nego u istoj petlji.</li>
          <li><b>Tabela samo u pojasu oko dijagonale.</b> Linearna, ali i dalje tri polja po znaku; isti odgovor kao prva razlika uz više posla.</li>
          <li><b>Pravljenje svih tekstova udaljenih jednu izmenu.</b> Za 62 moguća znaka to je oko 124 · n tekstova dužine n, pa O(n²) memorije. Nema prednosti nad drugim rešenjem.</li></ul>`],
      ],
    },
  });
})();
