// Regular Expression Matching: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const CW = 66, RH = 36, Y0 = 100;
  const q = (t) => (t === "" ? "prazan tekst" : `„${esc(t)}“`);
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const yes = (v) => (v ? "da" : "ne");

  /** Obrazac kao spisak delova: znak i, možda, zvezdica koja mu pripada. */
  function partsOf(p) {
    const out = [];
    for (let j = 0; j < p.length; j += out.at(-1).star ? 2 : 1) out.push({ ch: p[j], star: p[j + 1] === "*", j });
    return out;
  }
  const name = (t) => t.ch + (t.star ? "*" : "");
  const restP = (parts, t) => parts.slice(t).map(name).join("");
  const fits = (s, i, t) => i < s.length && (t.ch === "." || t.ch === s[i]);
  const wants = (t) => (t.ch === "." ? "bilo koje slovo" : `slovo ${esc(t.ch)}`);

  /** Nezavisna provera: do kojih mesta u tekstu se stiže posle svakog dela. */
  function reach(s, parts) {
    let now = new Set([0]);
    const all = [now];
    for (const t of parts) {
      const next = new Set(t.star ? now : []);
      if (t.star) { for (let i = 0; i < s.length; i++) if (next.has(i) && fits(s, i, t)) next.add(i + 1); }
      else for (const i of now) if (fits(s, i, t)) next.add(i + 1);
      all.push(now = next);
    }
    return all;
  }
  const isMatch = (s, parts) => reach(s, parts).at(-1).has(s.length);
  /** Jedna ispravna podela: za svaki deo obrasca [od, do) u tekstu. */
  function cover(s, parts) {
    const go = (i, t) => {
      if (t === parts.length) return i === s.length ? [] : null;
      const k = parts[t];
      if (k.star) for (let e = i; ; e++) { const r = go(e, t + 1); if (r) return [[i, e], ...r]; if (!fits(s, e, k)) return null; }
      const r = fits(s, i, k) && go(i + 1, t + 1);
      return r ? [[i, i + 1], ...r] : null;
    };
    return go(0, 0);
  }

  const counter = (text) => mark.text("count", W / 2, 34, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  // Tabela pitanja: red je ostatak teksta, kolona ostatak obrasca.
  const tx = (t, T) => (W - (T + 1) * CW) / 2 + 22 + t * CW, ty = (i) => Y0 + i * RH;
  /** cell(i, t) vraća { text, state }. */
  function grid({ s, parts }, cell, at) {
    const T = parts.length, m = [];
    const head = (key, x, y, text, hot) => mark.text(key, x, y, text, { anchor: "middle", cls: hot ? "strong" : "label", size: text === "kraj" ? 14 : hot ? 20 : 18 });
    m.push(mark.text("hp", tx(0, T) - 12, 64, "obrazac od:", { anchor: "end", cls: "label", size: 14 }), mark.text("hs", tx(0, T) - 12, 90, "tekst od:", { anchor: "end", cls: "label", size: 14 }));
    for (let t = 0; t <= T; t++) m.push(head("c" + t, tx(t, T) + CW / 2 - 3, 80, t < T ? name(parts[t]) : "kraj", at && t === at.t));
    for (let i = 0; i <= s.length; i++) {
      m.push(head("r" + i, tx(0, T) - 26, ty(i) + 23, i < s.length ? s[i] : "kraj", at && i === at.i));
      for (let t = 0; t <= T; t++) { const c = cell(i, t); m.push(mark.cell(`t${i}_${t}`, tx(t, T), ty(i), CW - 6, RH - 5, c.text, { size: 15, state: c.state })); }
    }
    return m;
  }

  /**
   * Izvršava rekurziju i beleži događaje. `memo` uključuje pamćenje.
   * Kad ih ima više od `limit`, beleženje staje, a brojanje se nastavlja.
   */
  function trace({ s, parts }, memo, limit) {
    const T = parts.length, asked = {}, known = {}, events = [], stack = [];
    let calls = 0, hits = 0;
    const log = (type, i, t, o = {}) => { if (events.length < limit) events.push({ type, i, t, calls, hits, asked: { ...asked }, known: { ...known }, stack: stack.map((k) => k.join()), ...o }); };
    function go(i, t, from) {
      const key = `${i},${t}`;
      calls++;
      if (memo && t < T && key in known) { hits++; log("hit", i, t, { from }); return known[key]; }
      asked[key] = (asked[key] || 0) + 1;
      stack.push([i, t]);
      const part = parts[t], fit = t < T && fits(s, i, part);
      let ans;
      if (t === T || (!part.star && !fit)) { ans = t === T && i === s.length; known[key] = ans; log("call", i, t, { from, leaf: true, ans }); }
      else {
        log("call", i, t, { from });
        ans = part.star ? go(i, t + 1, "skip") || (fit && go(i + 1, t, "take")) : go(i + 1, t + 1, "step");
        known[key] = ans;
        if (memo) log("store", i, t, { ans });
      }
      stack.pop();
      return ans;
    }
    const ans = go(0, 0, "start");
    return { events, ans, calls, hits, asked, known, distinct: Object.keys(asked).length };
  }

  /** Objašnjenje jednog poziva; isto za rekurziju sa pamćenjem i bez njega. */
  function tell(e, { s, parts }, first) {
    const T = parts.length, part = parts[e.t], rest = s.slice(e.i);
    const came = e.from === "start" ? `Početno pitanje: da li obrazac ${code(restP(parts, 0))} opisuje ceo tekst ${q(s)}? `
      : e.from === "skip" ? `Deo ${code(name(parts[e.t - 1]))} ne uzima ništa i preskače se. `
      : e.from === "take" ? `Preskakanje dela ${code(name(part))} nije uspelo, pa se vraća na to pitanje i taj deo sada uzima slovo ${esc(s[e.i - 1])}. `
      : `Znak ${code(parts[e.t - 1].ch)} odgovara slovu ${esc(s[e.i - 1])}, pa se i tekst i obrazac skraćuju. `;
    if (e.t === T) return came + (e.ans ? "Potrošeni su i obrazac i tekst. To je uspeh." : `Obrazac je potrošen, a od teksta je ostalo ${q(rest)}. Odgovor je „ne“, jer mora da se pokrije ceo tekst.`);
    if (e.leaf) return came + (e.i === s.length ? `Teksta više nema, a ${code(part.ch)} traži tačno jedno slovo. Odgovor je „ne“.` : `Znak ${code(part.ch)} ne odgovara slovu ${esc(s[e.i])}. Odgovor je „ne“.`);
    return came + (part.star ? (first ? `Sledeći deo je ${code(name(part))}: nula ili više puta ${wants(part)}. Ne zna se koliko, pa se isprobava redom, prvo nula.` : `Sledeći je ${code(name(part))}, i opet se prvo proba nula ponavljanja.`) : `Sledeći je običan znak ${code(part.ch)}, i on odgovara.`);
  }
  const ask = ({ s, parts }, i, t) => `${s.slice(i) || "(prazno)"}   ↔   ${restP(parts, t) || "(prazno)"}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 350,
    lead: "Dat je tekst <code>s</code> i obrazac <code>p</code>. Da li obrazac opisuje <b>ceo</b> tekst? Tačka zamenjuje bilo koje jedno slovo, a zvezdica znači nula ili više ponavljanja znaka ispred nje.",
    frames(input) {
      const { s, p, parts } = input, ok = isMatch(s, parts), star = parts.find((t) => t.star), f = [];
      f.push({ raw: true, say: `Gore je obrazac ${code(p)}, znak po znak, a dole tekst ${q(s)}. Obrazac nije tekst koji se traži, nego opis: govori kakav tekst sme da bude.` });
      f.push({ say: star ? `Zvezdica ne stoji sama. Ona se odnosi na <b>znak ispred sebe</b> i sa njim čini jedan deo. Zato su delovi ovog obrasca: ${parts.map((t) => code(name(t))).join(", ")}.` : `U ovom obrascu nema zvezdica, pa je svaki znak poseban deo i troši tačno jedno slovo.` });
      if (star) f.push({ hi: parts.indexOf(star), say: `Deo ${code(name(star))} znači: nula ili više puta ${wants(star)}. Opisuje ${star.ch === "." ? "prazan tekst, ali i svaki drugi tekst, jer svako ponavljanje tačke sme da bude drugo slovo" : `${["prazan tekst", star.ch, star.ch.repeat(2), star.ch.repeat(3)].map((t, k) => (k ? code(t) : t)).join(", ")} i tako dalje`}.` });
      f.push({ hi: star ? parts.indexOf(star) : null, say: `Zamka: sama zvezdica <b>nije „bilo šta“</b>, kao kod imena fajlova (<code>*.txt</code>). Obrazac <code>a*</code> ne opisuje tekst <code>ab</code>, jer b nije ponavljanje slova a. „Bilo šta“ se ovde piše <code>.*</code>.` });
      if (ok) {
        const c = cover(s, parts), zero = c.findIndex(([a, b]) => a === b);
        f.push({ cover: c, answer: "true", text: "true", say: `Obrazac opisuje ceo tekst, pa je odgovor <code>true</code>. Linije pokazuju koji deo pokriva koja slova.${zero >= 0 ? ` Deo ${code(name(parts[zero]))} ne pokriva nijedno slovo, i to je dozvoljeno.` : ""} Može da postoji i više ispravnih podela, a dovoljna je jedna.` });
      } else {
        const last = parts.at(-1), end = s.length - 1;
        const why = !last.star && !fits(s, end, last) ? `Poslednji deo, ${code(last.ch)}, mora da pokrije tačno jedno slovo, i to poslednje. A to je ${esc(s[end])}. Zato je svejedno kako zvezdice podele ostatak.`
          : "Kako god da se slova podele, ili neko ostane nepokriveno, ili neki deo obrasca ostane bez slova.";
        f.push({ bad: true, answer: "false", text: "false", say: `Obrazac ne opisuje ceo tekst, pa je odgovor <code>false</code>. ${why} Nije dovoljno da se poklopi samo početak teksta.` });
      }
      return f;
    },
    draw(f, { s, p, parts }) {
      const m = [counter(f.raw ? `znakova u obrascu: ${p.length}` : `delova u obrascu: ${parts.length}`)], T = parts.length, n = s.length;
      const SW = 52, half = 34, total = parts.reduce((a, t) => a + (t.star ? 2 * half : 46) + 12, -12);
      let x = (W - total) / 2;
      const mids = [];
      parts.forEach((t, k) => {
        const w = t.star ? 2 * half : 46, c = f.cover?.[k], st = c ? (c[0] === c[1] ? "ghost" : "found") : k === f.hi ? "active" : "idle";
        // Dok je obrazac „sirov“, zvezdica je odvojena od svog znaka.
        m.push(mark.cell("p" + k, x, 70, f.raw && t.star ? half - 4 : w, 50, f.raw ? t.ch : name(t), { size: 22, state: st, sub: "" }));
        if (f.raw && t.star) m.push(mark.cell("star" + k, x + half + 4, 70, half - 4, 50, "*", { size: 22 }));
        mids.push(x + w / 2);
        x += w + 12;
      });
      const sx = (i) => (W - (n * (SW + 12) - 12)) / 2 + i * (SW + 12);
      f.cover?.forEach(([a, b], k) => { for (let i = a; i < b; i++) m.push(mark.link(`l${k}_${i}`, mids[k], 124, sx(i) + SW / 2, 206, { state: "found" })); });
      [...s].forEach((ch, i) => m.push(mark.cell("s" + i, sx(i), 210, SW, 50, ch, { size: 22, state: f.cover ? "found" : f.bad ? "compare" : "idle" })));
      m.push(mark.text("lp", (W - total) / 2 - 18, 100, "obrazac", { anchor: "end", cls: "label", size: 14 }), mark.text("ls", sx(0) - 18, 240, "tekst", { anchor: "end", cls: "label", size: 14 }), ...formula(315, f.text));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Regularni izrazi su mali jezik za opisivanje teksta. Ovde se pravi njegov najmanji deo, sa samo tri pravila:</p>
        <ul><li>slovo opisuje samo sebe;</li>
        <li>tačka <code>.</code> opisuje bilo koje <b>jedno</b> slovo;</li>
        <li>zvezdica <code>*</code> kaže da se znak ispred nje ponavlja <b>nula ili više</b> puta.</li></ul>
        <p>Funkcija vraća <code>true</code> samo ako obrazac opisuje ceo tekst, od prvog do poslednjeg slova.</p>`],
      ["Šta tačno znači zvezdica", `
        <p>Najviše grešaka nastaje ovde. Zvezdica menja značenje znaka ispred sebe, pa se <code>x*</code> uvek čita kao celina:</p>
        <table><thead><tr><th>Obrazac</th><th>Opisuje</th><th>Ne opisuje</th></tr></thead><tbody>
        <tr><td><code>a*</code></td><td>prazan tekst, <code>a</code>, <code>aaa</code></td><td><code>ab</code>, <code>b</code></td></tr>
        <tr><td><code>a*b</code></td><td><code>b</code>, <code>ab</code>, <code>aab</code></td><td><code>a</code>, <code>acb</code></td></tr>
        <tr><td><code>.*</code></td><td>svaki tekst, i prazan</td><td>ništa</td></tr>
        <tr><td><code>.*z</code></td><td>sve što se završava na z</td><td><code>xy</code></td></tr></tbody></table>
        <p>Kod <code>.*</code> se ponavlja tačka, a ne slovo koje je ona prvo pokrila. Zato svako ponavljanje sme da bude drugo slovo, i <code>.*</code> opisuje <code>ab</code>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Tekst i obrazac imaju od 1 do 20 znakova.</b> Deluje malo, ali je dovoljno da naivna rekurzija postane vrlo spora.</li>
        <li><b>Tekst sadrži samo mala engleska slova</b>, a obrazac još i tačku i zvezdicu.</li>
        <li><b>Ispred svake zvezdice stoji znak koji može da se ponavlja.</b> Obrazac ne počinje zvezdicom i nema dve zaredom, pa se neispravan obrazac ne mora obrađivati.</li></ul>`],
      ["Zašto ne može prosto sleva nadesno", `
        <p>Bez zvezdica je zadatak lak: porede se znak i slovo, jedan po jedan. Sa zvezdicom se ne zna koliko slova treba uzeti. Za tekst <code>aaa</code> i obrazac <code>a*a</code>, pohlepno uzimanje svih slova a ostavlja poslednji znak bez svog slova. Zvezdica mora da uzme dva, a jedno da ostavi.</p>
        <p>Koliko treba uzeti zavisi od onoga što tek dolazi. Zato se isprobavaju mogućnosti, a rešenja se razlikuju po tome kako izbegavaju da isto isprobavaju više puta.</p>`],
      ["Jedno pitanje sa dva broja", `
        <p>Prva četiri rešenja postavljaju isto pitanje: <b>da li ostatak obrasca od mesta j opisuje ceo ostatak teksta od mesta i?</b> Kako se slova troše redom, oba ostatka su uvek završeci početnih tekstova, pa su za njihov opis dovoljna dva broja.</p>
        <p>Različitih pitanja zato ima najviše (m + 1) · (n + 1), gde je m dužina teksta, a n dužina obrasca. Za 20 i 20 to je 441. U njihovim scenama je svako pitanje jedno polje tabele. Peto rešenje polazi sa druge strane: ide od početka teksta i prati dokle se u obrascu moglo stići.</p>`],
    ],
  };

  // ---------- 1. rekurzija ----------
  const LIMIT = 60;
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Isprobaj obe mogućnosti za svaku zvezdicu", height: 440,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Uzmi prvi deo obrasca, odluči šta radi sa početkom teksta, a ostatak prepusti istoj funkciji. Broj u polju pokazuje koliko puta je to pitanje postavljeno.",
    pro: "Kod skoro doslovno prati pravila; bez zvezdica je najbrža", con: "Ista pitanja rešava iznova, pa sa više zvezdica naglo uspori",
    why: [["Prednost", "Šabloni isečaka imenuju delove obrasca, pa nema računanja indeksa."], ["Mana", "Do istog ostatka se stiže raznim putevima, a funkcija to ne primećuje."]],
    frames(input) {
      const tr = trace(input, false, LIMIT), f = [];
      let star = true;
      for (const e of tr.events) {
        const again = e.asked[`${e.i},${e.t}`], part = input.parts[e.t];
        const hl = e.t === input.parts.length ? ["[] => s.is_empty()"] : e.leaf || !part.star ? ["[x, rest @ ..] =>"] : e.from === "take" ? ["|| (fits(s, *x)"] : ["matches(s, rest)"];
        f.push({ ...e, hl: e.from === "start" ? ["matches(s.as_bytes(), p.as_bytes())"] : hl, again, text: ask(input, e.i, e.t),
          say: tell(e, input, part?.star && star) + (again === 2 ? ` <b>Ali ovo pitanje je već rešeno</b>, drugim putem. Funkcija to ne zna, pa ga rešava iz početka${e.leaf ? "" : ", sa svim pozivima ispod njega"}.` : again > 2 ? ` Isto pitanje se postavlja ${again}. put.` : "") });
        if (part?.star) star = false;
      }
      const cut = tr.calls - tr.events.length;
      f.push({ done: true, asked: tr.asked, known: tr.known, stack: [], calls: tr.calls, answer: String(tr.ans), text: String(tr.ans), hl: ["matches(s.as_bytes(), p.as_bytes())"],
        say: `${cut > 0 ? `Preostalih ${cut} poziva je preskočeno u prikazu. ` : ""}${tr.ans ? "Jedna podela je uspela, i <code>true</code> se vraća kroz sve pozive." : "Sve mogućnosti su isprobane i nijedna ne uspeva."} Odgovor je ${code(tr.ans)}. Poziva je bilo ${tr.calls}, a različitih pitanja ${tr.distinct}.${tr.calls > tr.distinct ? " Razlika je ponovljen posao, i raste veoma brzo sa brojem zvezdica." : " Na ovom ulazu nema ponavljanja, pa ovde pamćenje ne bi ništa uštedelo."}` });
      return f;
    },
    draw(f, input) {
      return [counter(`poziva: ${f.calls} · različitih pitanja: ${Object.keys(f.asked).length}`),
        ...grid(input, (i, t) => {
          const k = `${i},${t}`, n = f.asked[k], here = !f.done && i === f.i && t === f.t;
          return { text: n || "", state: here ? (f.again > 1 ? "compare" : f.ans ? "found" : "active") : f.stack.includes(k) ? "seen" : f.done && n > 1 ? "compare" : n ? "idle" : "ghost" };
        }, f.done ? null : f), ...formula(418, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pogledaj samo početak obrasca. Postoje tri slučaja, i svaki vodi do istog zadatka sa kraćim ostatkom:</p>
        <ol><li><b>Obrazac je prazan.</b> Opisuje samo prazan tekst.</li>
        <li><b>Prvi znak nema zvezdicu.</b> Mora da odgovara prvom slovu. Ako odgovara, oba se skraćuju za jedan.</li>
        <li><b>Prvi znak ima zvezdicu.</b> Ili se preskače ceo deo <code>x*</code>, ili se potroši jedno slovo, a <code>x*</code> ostaje.</li></ol>`],
      ["Zašto su dve mogućnosti dovoljne", `
        <p>Zvezdica može da uzme nula, jedno, dva ili više slova, pa deluje da za sve to treba petlja. Nije potrebna. „Uzmi jedno i ostani na istom mestu“ se ponavlja kroz rekurziju: dva slova se uzimaju tako što se dva puta uzme po jedno, pa se zatim preskoči.</p>
        <pre>a* i „aab“:  uzmi a  →  uzmi a  →  preskoči a*, ostaje „b“</pre>
        <p>Bitno je da posle uzimanja obrazac ostaje <b>ceo</b>, sa <code>x*</code> na početku. Ko ga tada skrati, dobio je zvezdicu koja znači „nula ili jedno“.</p>`],
      ["Kako čitati tabelu", `
        <p>Red kaže od kog slova počinje ostatak teksta, a kolona od kog dela počinje ostatak obrasca. Preskakanje dela <code>x*</code> je korak udesno. Uzimanje slova je korak nadole. Običan znak ide ukoso, jer troši i slovo i deo obrasca.</p>
        <p>Sivo obojena polja su pozivi koji čekaju na steku. Broj veći od 1 znači da se do istog polja stiglo različitim putevima i da je posao ponovljen.</p>`],
      ["Složenost", `
        <p><b>Vreme, najviše O(2<sup>m + n</sup>).</b> Svaki poziv pravi najviše dva nova, a svaki od njih skraćuje bar jedan ostatak. Dubina je zato najviše m + n + 1, pa poziva ne može biti više od dvostrukog broja 2<sup>m + n</sup>. To je gornja granica, a stvaran broj je manji, jer se jedan put često odmah završi.</p>
        <p>Rast je ipak ubrzan. Za dvadeset slova a i obrazac od devet puta <code>a*</code>, pa <code>b</code>, poziva ima preko 24 miliona, iako različitih pitanja ima samo nekoliko stotina.</p>
        <p><b>Memorija, O(m + n)</b> za pozive koji čekaju na steku.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>[x, b'*', rest @ ..]</code> je <a href="../../concepts/sabloni-isecaka.html">šablon isečka</a>: prvi element nazovi x, drugi mora da bude zvezdica, a sve ostalo je <code>rest</code>. Indeks van granica ne može ni da se napiše.</li>
        <li>Redosled grana je bitan. Grana sa zvezdicom mora da bude pre opštije <code>[x, rest @ ..]</code>, inače ne bi nikad došla na red.</li>
        <li><code>&s[1..]</code> je bezbedno samo zato što <code>fits</code> prvo potvrdi da slovo postoji. Znak <code>&&</code> desnu stranu računa tek kad je leva tačna.</li></ul>`],
      ["Kada je dovoljno dobra", `
        <p>Ako obrazac nema zvezdica, ili ih ima jednu ili dve, ponavljanja skoro da nema. Tada je ovo i najkraći i najbrži kod. Problem nastaje kad više zvezdica može da uzima ista slova, pa se broj mogućih podela množi.</p>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Rekurzija sa pamćenjem", name: "Rekurzija sa pamćenjem", file: "memo", title: "Svako pitanje reši samo jednom", height: 440,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Ista rekurzija, uz tabelu odgovora. Pre računanja se pogleda da li je pitanje već rešeno.",
    pro: "Rešava samo pitanja do kojih se zaista stigne", con: "Cela tabela u memoriji, uz pozive na steku",
    why: [["Prednost", "Mala izmena, a vreme više ne raste eksponencijalno."], ["Mana", "Tabela se pravi cela unapred, i kad je potrebno samo nekoliko polja."]],
    frames(input) {
      const tr = trace(input, true, Infinity), { s, parts } = input, f = [{ type: "intro", asked: {}, known: {}, stack: [], calls: 0, hits: 0, hl: ["let mut memo: Memo"], say: "Tabela je na početku prazna. Polje će dobiti „da“ ili „ne“ tek kad se na to pitanje odgovori. U Rustu je to <code>Option&lt;bool&gt;</code>: <code>None</code> znači da odgovor još nije poznat, i to nije isto što i „ne“." }];
      let star = true, stored = false, hit = false;
      for (const e of tr.events) {
        const part = parts[e.t], o = { ...e, text: ask(input, e.i, e.t) };
        if (e.type === "hit") {
          f.push({ ...o, hl: ["return known;"], say: `${e.from === "take" ? `Deo ${code(name(part))} uzima slovo ${esc(s[e.i - 1])}.` : e.from === "skip" ? `Deo ${code(name(parts[e.t - 1]))} se preskače.` : "Oba ostatka se skraćuju."} Za pitanje koje sledi odgovor već postoji u tabeli: „${yes(e.known[`${e.i},${e.t}`])}“.${hit ? " Opet se samo pročita." : " Vraća se odmah, a svi pozivi koji bi ispod njega nastali sada ne postoje. Tu je cela ušteda."}` });
          hit = true;
        } else if (e.type === "store") {
          f.push({ ...o, hl: ["memo[i][j] = Some(answer)"], say: `Za ${q(s.slice(e.i))} i ${code(restP(parts, e.t))} odgovor je „${yes(e.ans)}“${e.ans ? "" : part.star ? (fits(s, e.i, part) ? ", jer nijedna od dve mogućnosti nije uspela" : `, jer preskakanje nije uspelo, a ${e.i < s.length ? `slovo ${esc(s[e.i])} ne može da se uzme` : "slova za uzimanje više nema"}`) : ""}. Upisuje se u tabelu.${stored ? "" : " Pamti se i „ne“. Upravo ti neuspesi se inače ponavljaju."}` });
          stored = true;
        } else {
          f.push({ ...o, hl: e.t === parts.length ? ["if j == p.len()"] : part.star ? ["go(s, p, i, j + 2, memo)"] : ["fits && go(s, p, i + 1, j + 1, memo)"], say: tell(e, input, part?.star && star) });
          if (part?.star) star = false;
        }
      }
      const plain = trace(input, false, 0).calls;
      f.push({ done: true, asked: tr.asked, known: tr.known, stack: [], calls: tr.calls, hits: tr.hits, answer: String(tr.ans), text: String(tr.ans), hl: ["go(s, p, 0, 0, &mut memo)"],
        say: `Odgovor je ${code(tr.ans)}. Poziva je bilo ${tr.calls}, od toga je ${tr.hits} samo pročitalo tabelu. Bez pamćenja ih je ${plain}.${plain === tr.calls ? " Na ovom ulazu se ništa ne ponavlja, pa razlike nema." : ""} Prazna polja su pitanja do kojih se nije ni stiglo.` });
      return f;
    },
    draw(f, input) {
      return [counter(`poziva: ${f.calls} · pročitano iz tabele: ${f.hits}`),
        ...grid(input, (i, t) => {
          const k = `${i},${t}`, v = f.known[k], here = !f.done && i === f.i && t === f.t;
          return { text: v == null ? (f.stack.includes(k) ? "?" : "") : yes(v), state: here ? (f.type === "hit" || v ? "found" : v === false ? "compare" : "active") : f.stack.includes(k) ? "seen" : f.done && i === 0 && t === 0 ? (v ? "found" : "compare") : v == null ? "ghost" : "idle" };
        }, f.i == null ? null : f), ...formula(418, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Odgovor na pitanje (i, j) zavisi samo od ta dva broja, a ne i od puta kojim se do njega stiglo. Zato ga je dovoljno izračunati jednom i zapisati. To je <a href="../../concepts/memoizacija.html">memoizacija</a>.</p>
        <p>Rekurzija ostaje ista. Dodata su samo dva reda: na početku se proveri tabela, a na kraju se u nju upiše odgovor.</p>`],
      ["Zašto Option&lt;bool&gt;", `
        <p>Polje ima tri moguća stanja: nepoznato, da i ne. Sa običnim <code>bool</code> bi nepoznato i „ne“ izgledali isto, pa se neuspela pitanja ne bi prepoznala kao rešena. A baš ona se najčešće ponavljaju, jer se posle neuspeha isprobava dalje.</p>`],
      ["Zašto indeksi umesto isečaka", `
        <p>Prethodno rešenje je funkciji davalo skraćene isečke. Oni su zgodni za čitanje, ali nisu zgodan ključ za tabelu. Dva broja jesu: postaju red i kolona.</p>
        <p>Tabela ima red više od broja slova, za prazan ostatak teksta. I tada pitanje ima smisla, jer <code>a*</code> opisuje i prazan tekst. Za prazan ostatak obrasca kolona nije potrebna: odgovor se zna odmah.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako od najviše (m + 1) · n pitanja se računa jednom, uz najviše dva nova poziva. Za 20 i 20 znakova to je najviše 420 pitanja, umesto miliona poziva.</p>
        <p><b>Memorija, O(m · n)</b> za tabelu i još O(m + n) za stek.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela se prosleđuje kao <code>&mut Memo</code>. Unutrašnja funkcija ne vidi promenljive spoljašnje, pa sve što joj treba mora da dobije kao parametar.</li>
        <li><code>type Memo = ...</code> samo daje kraće ime dugačkom tipu. Novi tip se time ne pravi.</li>
        <li><code>if let Some(known) = memo[i][j]</code> proverava i čita odjednom. <code>Option&lt;bool&gt;</code> se kopira, pa u tabeli ostaje isto.</li>
        <li><code>p.get(j + 1) == Some(&b'*')</code> ne može da izađe iz obrasca. Na poslednjem znaku <code>get</code> vraća <code>None</code>, što nije jednako zvezdici.</li></ul>`],
    ],
  };

  // ---------- 3. cela tabela ----------
  const dpTable = {
    id: "tabela", tab: "3. Cela tabela", name: "Cela tabela", file: "dp_table", title: "Popuni odgovore od najkraćih ostataka", height: 440,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Ista pitanja, obrnut redosled: prvo najkraći ostaci, pa sve duži. Svako polje tada samo pročita jedno ili dva koja su već popunjena.",
    pro: "Bez rekurzije; zavisnosti se jasno vide, pa je najlakše proveriti kod", con: "U memoriji drži sve redove, a čita samo poslednja dva",
    why: [["Prednost", "Dve obične petlje i jedno pravilo. Svako polje može da se odštampa i proveri."], ["Mana", "Računa sva polja, i ona do kojih rekurzija nikad ne bi stigla."]],
    frames(input) {
      const { s, parts } = input, m = s.length, T = parts.length, v = {}, f = [];
      const snap = (o) => f.push({ v: { ...v }, ...o });
      for (let i = 0; i <= m; i++) v[`${i},${T}`] = i === m;
      snap({ i: m, t: T, ok: true, hl: ["table[m][n] = true"], text: "(prazno)   ↔   (prazno)   →   da", say: "Prvo se popuni ono što se zna bez računa. Prazan obrazac opisuje prazan tekst, pa u donjem desnom uglu piše „da“. U ostatku poslednje kolone je „ne“: tekst je ostao, a obrasca nema. Te vrednosti su tu od pravljenja tabele." });
      let star = false, plain = false, row = m + 1;
      for (let i = m; i >= 0; i--) for (let t = T - 1; t >= 0; t--) {
        const k = parts[t], fit = fits(s, i, k), skip = v[`${i},${t + 1}`], below = v[`${i + 1},${t}`], diag = v[`${i + 1},${t + 1}`];
        const ok = !!(k.star ? skip || (fit && below) : fit && diag);
        v[`${i},${t}`] = ok;
        let say = i !== row ? (i === m ? "Red „kraj“: teksta više nema. " : `Red „${esc(s[i])}“: ostatak teksta je ${q(s.slice(i))}. `) : "";
        row = i;
        if (k.star) {
          say += `${code(name(k))} pita desno (preskoči)${fit ? ` i ispod (uzmi ${esc(s[i])})` : ""}: ${fit && !skip ? `„${yes(skip)}“ i „${yes(below)}“` : `„${yes(skip)}“`}. Odgovor je „${yes(ok)}“.`;
          if (!star) { say += " Za deo sa zvezdicom je dovoljno da uspe jedna od te dve mogućnosti."; star = true; }
        } else {
          say += fit ? `${code(k.ch)} odgovara slovu ${esc(s[i])}, pa se prepisuje polje dole desno: „${yes(diag)}“.${plain ? "" : " Ukoso se ide zato što se i tekst i obrazac skraćuju za jedan."}` : i === m ? `${code(k.ch)} traži slovo, a teksta nema: „ne“.` : `${code(k.ch)} ne odgovara slovu ${esc(s[i])}: „ne“.`;
          if (fit) plain = true;
        }
        snap({ i, t, ok, dep: k.star ? [`${i},${t + 1}`, ...(fit && !skip ? [`${i + 1},${t}`] : [])] : fit ? [`${i + 1},${t + 1}`] : [],
          text: `${ask(input, i, t)}   →   ${yes(ok)}`, hl: k.star ? ["table[i][j + 2] || (fits && table[i + 1][j])"] : ["fits && table[i + 1][j + 1]"], say });
      }
      const ans = v["0,0"];
      snap({ done: true, i: 0, t: 0, answer: String(ans), text: String(ans), hl: ["    table[0][0]"], say: `Odgovor je u gornjem levom uglu: ${code(ans)}. Primeti da je svaki red čitao samo sebe i red ispod. Sve niže od toga više nikom nije trebalo, a ostalo je u memoriji. Sledeće rešenje uklanja baš to.` });
      return f;
    },
    draw(f, input) {
      return [counter(f.done ? "gotovo" : `red ${f.i}`),
        ...grid(input, (i, t) => {
          const k = `${i},${t}`, v = f.v[k], here = i === f.i && t === f.t;
          return { text: v == null ? "" : yes(v), state: here ? (f.ok ?? v ? "found" : "compare") : f.dep?.includes(k) ? "active" : v == null ? "ghost" : "idle" };
        }, f), ...formula(418, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Rekurzija kreće od velikog pitanja i spušta se do malih. Može i obrnuto: prvo odgovori na najmanja, pa od njih gradi veća. Tada nema poziva koji čekaju, nego samo dve petlje i čitanje gotovih vrednosti. To je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a> odozdo nagore.</p>
        <p>Pravila su ista kao u rekurziji, samo „pozovi“ postaje „pročitaj“:</p>
        <pre>x*       →  odgovor desno,  ili  (x odgovara  i  odgovor ispod)
običan   →  x odgovara  i  odgovor dole desno</pre>`],
      ["Zašto od kraja ka početku", `
        <p>Pitanje govori o <b>ostacima</b>. Ostatak posle uzetog slova počinje na i + 1, a posle preskočenog dela obrasca na većem j. Svako polje dakle zavisi od polja sa većim indeksima. Kad petlje idu unazad, ona su već popunjena.</p>
        <p>Može se krenuti i od početka, ako se pitanje postavi za početne delove umesto za ostatke. Rezultat je isti. Ovde je zadržano pitanje iz rekurzije, da se rešenja lakše porede.</p>`],
      ["Red i kolona više", `
        <p>Tabela ima m + 1 red i n + 1 kolonu. Dodatni red je za prazan ostatak teksta, a dodatna kolona za prazan ostatak obrasca. Bez njih bi svaka ivica tražila poseban uslov. Zadatak bi i tada bio isti, ali bi kod imao tri dodatna <code>if</code>.</p>`],
      ["Poređenje sa pamćenjem", `
        <p>Obe tabele imaju ista polja i iste vrednosti. Pamćenje popuni samo polja do kojih se stigne iz početnog pitanja, a petlja sva. Zauzvrat petlja nema cenu poziva i ne mora da pita da li je odgovor već poznat, pa joj je dovoljan <code>bool</code> umesto <code>Option&lt;bool&gt;</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Tačno (m + 1) · n polja se računa, bez obzira na sadržaj. Za 20 i 20 to je 420.</p>
        <p><b>Memorija, O(m · n)</b> za celu tabelu.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>vec![vec![false; n + 1]; m + 1]</code> pravi niz redova. Početno <code>false</code> je ujedno tačan odgovor za celu poslednju kolonu osim ugla.</li>
        <li><code>table[i][j] = if ... { } else { };</code>: u Rustu je <code>if</code> izraz, pa može da stoji desno od znaka jednakosti.</li>
        <li><code>fits && table[i + 1][j]</code>: ako slovo ne odgovara, desna strana se ne računa. Za <code>i = m</code> je <code>fits</code> uvek netačno, pa se red ispod poslednjeg nikad ne čita.</li></ul>`],
    ],
  };

  // ---------- 4. jedan red ----------
  const dpRow = {
    id: "jedan_red", tab: "4. Jedan red", name: "Tabela u jednom redu", file: "dp_row", title: "Ista tabela, ali samo jedan red u memoriji", height: 440,
    time: "O(m · n)", space: "O(n)",
    lead: "Pri popunjavanju tabele svaki red čita samo sebe i red ispod. Zato je dovoljan jedan niz, koji se prepisuje iznova za svako slovo.",
    pro: "Bez rekurzije; memorija zavisi samo od dužine obrasca", con: "Računa i pitanja koja ne utiču na odgovor",
    why: [["Prednost", "Dve ugnežđene petlje sa predvidljivim brojem koraka, koliko god zvezdica bilo."], ["Cena", "Redosled računanja i promenljivu diagonal treba pažljivo obrazložiti."]],
    frames(input) {
      const { s, parts } = input, m = s.length, T = parts.length, v = {}, f = [];
      const snap = (o) => f.push({ v: { ...v }, ...o });
      snap({ hl: ["let mut row"], say: "Tabela pitanja je ista, ali se popunjava od kraja: odozdo nagore i zdesna nalevo. Svako pitanje zavisi samo od kraćih ostataka, a oni su dole i desno, pa će uvek biti spremni." });
      let sawStar = false, sawPlain = false, sawBoth = false;
      for (let i = m; i >= 0; i--) {
        v[`${i},${T}`] = i === m;
        snap({ i, t: T, ok: i === m, text: `${s.slice(i) || "(prazno)"}   ↔   (prazno)   →   ${yes(i === m)}`, hl: ["row[n] = i == m"], say: i === m ? "Prvi red: od teksta nije ostalo ništa. Prazan obrazac opisuje prazan tekst, pa ovde piše „da“." : `Nov red, ostatak teksta je ${q(s.slice(i))}. Prazan obrazac ne opisuje neprazan tekst, pa piše „ne“.${i === m - 1 ? " Vrednosti iz reda ispod se prepisuju: u memoriji postoji samo jedan red." : ""}` });
        for (let t = T - 1; t >= 0; t--) {
          const k = parts[t], fit = fits(s, i, k), skip = v[`${i},${t + 1}`], below = v[`${i + 1},${t}`], diag = v[`${i + 1},${t + 1}`];
          const ok = k.star ? skip || (fit && below) : fit && diag;
          v[`${i},${t}`] = !!ok;
          let say;
          if (k.star) {
            const no = i === m ? "Uzeti slovo ne može, jer teksta nema." : `Uzeti slovo ne može, jer ${esc(s[i])} nije ${esc(k.ch)}.`;
            say = `Deo ${code(name(k))}. ` + (skip ? `Ako ne uzme ništa, ostaje pitanje desno, a tamo piše „da“. To je dovoljno.` : `Preskakanje: desno piše „ne“. ${fit ? `Uzimanje slova ${esc(s[i])}: ispod, gde je tekst za slovo kraći, piše „${yes(below)}“.` : no}`) + ` Odgovor je „${yes(ok)}“.`;
            if (!sawStar) { say += " Ovo su iste dve mogućnosti kao u rekurziji, samo se odgovori čitaju umesto da se traže."; sawStar = true; }
            if (fit && !sawBoth) { say += " Vrednost ispod je stara vrednost baš ovog polja u redu, <code>old</code>."; sawBoth = true; }
          } else {
            say = !fit ? (i === m ? `Znak ${code(k.ch)} traži jedno slovo, a teksta nema. Odgovor je „ne“.` : `Znak ${code(k.ch)} ne odgovara slovu ${esc(s[i])}. Odgovor je „ne“.`)
              : `Znak ${code(k.ch)} odgovara slovu ${esc(s[i])}, pa odlučuje polje dole desno, gde su oba ostatka kraća. Tamo piše „${yes(diag)}“.${sawPlain ? "" : " U redu je ta vrednost već prepisana, pa je sačuvana u promenljivoj <code>diagonal</code>."}`;
            if (fit) sawPlain = true;
          }
          snap({ i, t, ok, dep: k.star ? [`${i},${t + 1}`, ...(fit && !skip ? [`${i + 1},${t}`] : [])] : fit ? [`${i + 1},${t + 1}`] : [],
            text: `${ask(input, i, t)}   →   ${yes(ok)}`, hl: k.star ? ["row[j + 2] || (fits && old)"] : ["fits && diagonal"], say });
        }
      }
      const ans = v["0,0"];
      snap({ done: true, answer: String(ans), text: String(ans), hl: ["    row[0]"], say: `Gornje levo polje je odgovor za ceo tekst i ceo obrazac: ${code(ans)}. Izračunato je ${(m + 1) * (T + 1)} polja, svako jednom, a istovremeno je u memoriji bio samo jedan red.` });
      return f;
    },
    draw(f, input) {
      const cur = f.i ?? -1;
      return [counter(f.i == null ? "" : f.done ? "" : `i = ${f.i}`),
        ...grid(input, (i, t) => {
          const k = `${i},${t}`, v = f.v[k], here = !f.done && i === f.i && t === f.t;
          // Stari red živi dok se ne prepiše; desno od trenutnog polja više ne postoji.
          const kept = i === cur || (i === cur + 1 && t <= f.t) || (f.done && i === 0);
          const state = here ? (f.ok ? "found" : "compare") : f.dep?.includes(k) ? "active" : v == null ? "ghost" : f.done && i === 0 && t === 0 ? (v ? "found" : "compare") : kept ? "seen" : "dim";
          return { text: v == null ? "" : yes(v), state };
        }, f.i == null ? null : f), ...formula(418, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pravila i redosled su isti kao kod <a href="#tabela">cele tabele</a>. Menja se samo gde se odgovori čuvaju. Dok se računa red i, potreban je još samo red i + 1, a svi ispod njega su završili svoj posao.</p>
        <p>Ne trebaju ni dva niza. Ako se prepisuje u istom, zdesna nalevo, u svakom trenutku je desni deo niza nov, a levi još star. Bitno je samo znati koja vrednost je koja.</p>`],
      ["Kako je dovoljan jedan red", `
        <p>Za red i potrebni su samo on sam i red i + 1. Zato se jedan niz prepisuje. U trenutku kad se računa <code>row[j]</code>:</p>
        <ul><li>desno od j su već <b>nove</b> vrednosti, iz istog reda: tu je odgovor za preskakanje, <code>row[j + 2]</code>;</li>
        <li>na samom j je još <b>stara</b> vrednost, iz reda ispod: to je odgovor za uzimanje slova;</li>
        <li>stara vrednost sa j + 1 je upravo prepisana, pa se pre toga sačuva u <code>diagonal</code>.</li></ul>
        <p>U animaciji su polja koja više ne postoje u memoriji izbledela.</p>`],
      ["Šta je sa mestima na kojima je zvezdica", `
        <p>Petlja ide kroz sve znakove obrasca, pa i kroz same zvezdice. Na tim mestima ne počinje nijedan deo, pa upisana vrednost nema smisla. Ne smeta, jer se nigde ne koristi: deo <code>x*</code> čita <code>row[j + 2]</code>, dakle mesto iza zvezdice. U animaciji su ta mesta izostavljena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Tačno (m + 1) · (n + 1) polja, bez obzira na sadržaj. Za najveći ulaz iz zadatka, 20 i 20, to je 441 polje.</p>
        <p><b>Memorija, O(n).</b> Jedan niz od n + 1 polja i dve pomoćne promenljive. Dužina teksta na memoriju ne utiče, a nema ni rekurzije koja bi trošila stack.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>row[j] = if ... { } else { };</code>: u Rustu je <code>if</code> izraz, pa može da stoji desno od znaka jednakosti. Obe grane moraju da daju isti tip.</li>
        <li><code>i < m && (p[j] == s[i] || ...)</code>: prvi uslov štiti pristup <code>s[i]</code>, jer u prvom prolazu i pokazuje iza kraja teksta.</li>
        <li><code>row[j + 2]</code> ne izlazi iz niza. Ako je na j + 1 zvezdica, onda je j + 2 najviše n, a niz ima n + 1 mesto.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Put od spore rekurzije do brze petlje uvek ima iste korake. Prvo napiši rekurziju i utvrdi od čega odgovor zavisi. Zatim zapamti odgovore. Na kraju, ako je redosled zavisnosti jasan, popuni tabelu petljom i odbaci redove koji više ne trebaju.</p>
        <p>Isti oblik imaju zadaci <a href="../leetcode_0044_wildcard_matching/index.html">44 (Wildcard Matching)</a>, gde zvezdica zaista znači „bilo šta“, 72 (Edit Distance) i 1143 (Longest Common Subsequence).</p>`],
    ],
  };

  // ---------- 5. automat ----------
  const nfa = {
    id: "automat", tab: "5. Automat", name: "Automat", file: "nfa", best: true, technique: ["Finite automaton"], title: "Budi na svim mogućim mestima odjednom", height: 440,
    time: "O(m · n)", space: "O(n)",
    lead: "Tekst se čita jednom, slovo po slovo. Umesto da se bira jedna mogućnost pa vraća nazad, pamte se <b>sva</b> mesta u obrascu do kojih se moglo stići.",
    pro: "Radi samo sa dostižnim mestima, pa je bez zvezdica skoro linearan", con: "Drugačiji način razmišljanja: skup mesta umesto jednog pitanja",
    why: [["Prednost", "Nema vraćanja unazad, a staje čim nijedno mesto ne ostane."], ["Cena", "Treba održavati spisak bez ponavljanja, u rastućem redu."]],
    frames(input) {
      const { s, parts } = input, T = parts.length, f = [];
      const label = (t) => (t === T ? "kraj" : code(name(parts[t])));
      const add = (t, set) => { const fresh = []; while (!set.length || set.at(-1) < t) { set.push(t); fresh.push(t); if (t === T || !parts[t].star) break; t++; } return fresh; };
      let now = [];
      const first = add(0, now);
      const snap = (o) => f.push({ now: [...now], next: [], links: [], ...o });
      snap({ read: 0, fresh: first, start: true, hl: ["add(p, 0, &mut places)"], say: `Mesto u obrascu znači „odavde nastavljam“. Pre prvog slova se stoji na početku, ${label(0)}. ${first.length > 1 ? `Deo sa zvezdicom sme da se preskoči bez ijednog slova, pa se istovremeno stoji i na: ${first.slice(1).map(label).join(", ")}.` : "Taj deo ne sme da se preskoči, pa je to jedino mesto."}` });
      let saidStay = false, saidStep = false, saidDup = false;
      for (let i = 0; i < s.length; i++) {
        const next = [], links = [];
        for (const t of now) {
          const base = { read: i, at: t };
          if (t === T || !fits(s, i, parts[t])) {
            snap({ ...base, next: [...next], links: [...links], no: true, hl: ["if p.get(j).is_some_and"], say: t === T ? `Sa mesta „kraj“ se ne može dalje: obrazac je potrošen, a slovo ${esc(s[i])} je ostalo. Ta mogućnost se gasi.` : `Mesto ${label(t)} ne prima slovo ${esc(s[i])}. Ta mogućnost se gasi, bez ikakvog vraćanja.` });
            continue;
          }
          const star = parts[t].star, to = star ? t : t + 1, fresh = add(to, next);
          links.push([t, to]);
          let say = `Mesto ${label(t)} prima slovo ${esc(s[i])}. `;
          if (star) { say += saidStay ? "Ostaje se na istom delu. " : "Zvezdica dozvoljava još ponavljanja, pa se ostaje na istom delu. "; saidStay = true; }
          else { say += saidStep ? `Prelazi se na ${label(to)}. ` : `Običan znak je time potrošen, pa se prelazi na sledeće mesto, ${label(to)}. `; saidStep = true; }
          if (!fresh.length) { say += saidDup ? "Već je u spisku." : "To mesto je već u spisku, pa se ne dodaje ponovo. Ovde bi obična rekurzija isti posao radila još jednom."; saidDup = true; }
          else if (fresh.length > 1) say += `Preskakanjem se odatle stiže i na: ${fresh.slice(1).map(label).join(", ")}.`;
          snap({ ...base, next: [...next], links: [...links], fresh, hl: ["add(p, if starred(p, j) { j } else { j + 1 }, &mut next)"], say });
        }
        now = next;
        if (!now.length) { snap({ read: i + 1, hl: ["return false;"], answer: "false", text: "false", say: `Posle slova ${esc(s[i])} nije ostalo nijedno mesto. Nijedan nastavak teksta to ne može da popravi, pa se odmah vraća <code>false</code>.` }); return f; }
        snap({ read: i + 1, swapped: true, hl: ["std::mem::swap(&mut places, &mut next)"], say: `Slovo ${esc(s[i])} je pročitano. Moguća mesta su sada: ${now.map(label).join(", ")}. ${i ? "" : "Novi spisak postaje trenutni, a stari se prazni i koristi ponovo, pa se memorija ne zauzima za svako slovo."}` });
      }
      const ok = now.includes(T);
      snap({ read: s.length, done: true, answer: String(ok), text: String(ok), hl: ["places.last() == Some(&p.len())"], say: ok ? `Tekst je pročitan, a među mogućim mestima je i „kraj“. Bar jedan način je potrošio i ceo obrazac, pa je odgovor <code>true</code>.` : `Tekst je pročitan, ali „kraj“ nije među mogućim mestima. U svakoj mogućnosti je ostao deo obrasca koji traži još slova, pa je odgovor <code>false</code>.` });
      return f;
    },
    draw(f, { s, parts }) {
      const T = parts.length, SW = 84, x = (t) => (W - (T + 1) * SW) / 2 + 24 + t * SW, o = [];
      const label = (t) => (t === T ? "kraj" : name(parts[t]));
      o.push(counter(f.done || f.answer ? "gotovo" : `pročitano slova: ${f.read} od ${s.length}`));
      [...s].forEach((c, i) => o.push(mark.cell("s" + i, (W - s.length * 54) / 2 + i * 54, 56, 46, 42, c, { size: 20, state: i < f.read ? "dim" : i === f.read && f.at != null ? "active" : "idle" })));
      o.push(mark.text("lnow", 10, 168, "sada", { cls: "label", size: 14 }), mark.text("lnext", 10, 300, "posle", { cls: "label", size: 14 }));
      for (let t = 0; t <= T; t++) {
        const on = f.now.includes(t), hit = f.next.includes(t);
        o.push(mark.cell("n" + t, x(t), 140, SW - 18, 46, label(t), { size: t === T ? 15 : 19, state: f.done && t === T ? (on ? "found" : "compare") : t === f.at ? (f.no ? "compare" : "active") : on ? "seen" : "ghost" }));
        o.push(mark.cell("x" + t, x(t), 272, SW - 18, 46, label(t), { size: t === T ? 15 : 19, state: f.fresh?.includes(t) && !f.start ? "found" : hit ? "seen" : "ghost" }));
      }
      f.links.forEach(([a, b]) => o.push(mark.link(`l${a}`, x(a) + SW / 2 - 9, 190, x(b) + SW / 2 - 9, 266, { arrow: true, state: a === f.at ? "active" : "idle" })));
      return [...o, ...formula(400, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Kad bi obrazac čitao čovek, prstom bi pokazivao dokle je stigao. Kod zvezdice ne zna da li da ostane ili da pređe dalje. Rekurzija izabere jedno, pa se vrati ako nije uspelo. Ovde se stavi <b>više prstiju</b>: po jedan na svako mesto na kom bi se moglo biti.</p>
        <p>Za svako slovo se svi prsti pomere odjednom. Ko ne može da primi slovo, nestaje. Ako na kraju teksta bar jedan stoji na kraju obrasca, obrazac opisuje tekst.</p>`],
      ["Zašto je to automat", `
        <p>Mesta u obrascu su stanja, a slova određuju prelaze. Iz jednog stanja može da se ide na više strana, pa se ovo zove nedeterministički konačni automat, skraćeno NFA. Običan automat, kao u zadatku <a href="../leetcode_0008_atoi/index.html#automat">String to Integer</a>, uvek ima tačno jedno trenutno stanje.</p>
        <p>Postupak je 1968. opisao Ken Thompson. Na istoj ideji počivaju biblioteke koje garantuju vreme bez eksponencijalnog rasta, među njima i Rustova <code>regex</code>. Osnove su na stranici <a href="../../concepts/konacni-automat.html">Konačni automat</a>.</p>`],
      ["Koraci bez slova", `
        <p>Deo <code>x*</code> sme da ne uzme ništa. Čim se stigne na njega, stiglo se i iza njega, a da nijedno slovo nije pročitano. Funkcija <code>add</code> zato posle svakog dela sa zvezdicom doda i sledeće mesto, i nastavlja dok ne naiđe na običan znak ili na kraj.</p>
        <p>Ko to zaboravi, dobije zvezdicu koja znači „jedno ili više“.</p>`],
      ["Kako se izbegavaju duplikati", `
        <p>Do istog mesta se može stići na više načina, a u spisku treba da bude jednom. Zato nije potreban skup. Mesta se obrađuju rastućim redom, i svako dodaje samo mesta koja nisu manja od njega.</p>
        <p>Ako je mesto koje se dodaje manje ili jednako poslednjem u spisku, ono je već tamo: ubačeno je u istom nizu preskakanja koji je doveo i do poslednjeg. Jedno poređenje je dovoljno, a spisak ostaje sortiran. Zbog toga je i kraj obrasca, ako je dostignut, uvek poslednji.</p>`],
      ["Veza sa tabelom", `
        <p>Tabela za svako mesto pita da li se odatle <b>može stići do kraja</b>. Automat pita da li se od početka <b>može stići do tog mesta</b>. Pitanja su kao u ogledalu, i oba daju isti odgovor.</p>
        <p>Razlika je u radu: tabela popunjava sva polja, a automat radi samo sa mestima koja su dostižna. Bez zvezdica je to uvek jedno jedino mesto.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n)</b> u najgorem slučaju, kad su skoro sva mesta stalno moguća. Takav je obrazac <code>a*a*a*…b</code>. Bez zvezdica je O(m + n), a ako se tekst rano ne poklopi, posao se tu i završava.</p>
        <p><b>Memorija, O(n).</b> Dva spiska mesta, i oba se zauzimaju samo jednom.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>places.last() &lt; Some(&amp;j)</code> poredi dva <code>Option</code>. <code>None</code> je manje od svakog <code>Some</code>, pa prazan spisak ne traži poseban slučaj.</li>
        <li><code>std::mem::swap(&amp;mut places, &amp;mut next)</code> zameni spiskove bez kopiranja. <code>next.clear()</code> briše sadržaj, ali zadržava zauzetu memoriju.</li>
        <li><code>is_some_and</code> spaja dva pitanja: da li znak postoji i da li odgovara. Na kraju obrasca <code>p.get(j)</code> je <code>None</code>, pa je odgovor „ne“.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Postoje dva puta od spore rekurzije. Jedan pamti odgovore: rekurzija, pamćenje, tabela, jedan red. Drugi menja pitanje: umesto da se isprobavaju putevi jedan po jedan, prati se <b>skup svih mesta</b> do kojih se može stići. Takvo razmišljanje pomaže i kod grafova, gde se zove pretraga u širinu.</p>`],
    ],
  };

  LC.start({
    number: 10, title: "Regular Expression Matching", difficulty: "Teško", url: "https://leetcode.com/problems/regular-expression-matching/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: za regularne izraze se koristi gotova biblioteka",
      summary: "Da li obrazac sa tačkom i zvezdicom opisuje ceo tekst?",
      topics: ["Strings", "Recursion"],
      techniques: ["Recursion", "Memoization", "Dynamic programming", "Finite automaton"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice patterns", "as_bytes", "if let", "mem::swap"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 10 }, { id: "p", label: "p", size: 12 }],
      presets: [
        { label: "Mnogo zvezdica, bez uspeha", values: { s: "aac", p: "c*a*a*b" } },
        { label: "LeetCode 1: premalo obrasca", values: { s: "aa", p: "a" } },
        { label: "LeetCode 2: zvezdica", values: { s: "aa", p: "a*" } },
        { label: "LeetCode 3: bilo šta", values: { s: "ab", p: ".*" } },
        { label: "Nula ponavljanja", values: { s: "aab", p: "c*a*b" } },
        { label: "Zvezdica nije „bilo šta“", values: { s: "ab", p: "a*" } },
        { label: "Zvezdica mora da stane", values: { s: "aaa", p: "a*a" } },
        { label: "Tačka i zvezdica usred obrasca", values: { s: "xabz", p: "x.*z" } },
      ],
      parse(v) {
        const s = v.s.trim(), p = v.p.trim();
        if (!/^[a-z]{1,6}$/.test(s)) throw new Error("s: za prikaz treba od 1 do 6 malih engleskih slova.");
        if (!/^[a-z.*]+$/.test(p)) throw new Error("p: dozvoljena su mala engleska slova, tačka i zvezdica, bar jedan znak.");
        if (p[0] === "*" || p.includes("**")) throw new Error("p: ispred svake zvezdice mora da stoji slovo ili tačka.");
        const parts = partsOf(p);
        if (parts.length > 7) throw new Error("p: za prikaz treba najviše 7 delova (slovo sa zvezdicom je jedan deo).");
        return { s, p, parts };
      },
      random(rnd) {
        const s = Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "aab"[Math.floor(rnd() * 3)]).join("");
        const p = Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => "aab."[Math.floor(rnd() * 4)] + (rnd() < 0.5 ? "*" : "")).join("");
        return { s, p, parts: partsOf(p) };
      },
      // Ugrađeni regularni izrazi podržavaju ista tri pravila, pa su nezavisna provera.
      valid: ({ s, p }, ans) => ans === String(new RegExp(`^(?:${p})$`).test(s)),
    },
    scenes: [task, recursive, memo, dpTable, dpRow, nfa],
    compare: {
      nLabel: "dužina teksta i obrasca",
      layouts: [["stars", "mnogo zvezdica"], ["plain", "bez zvezdica"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. U rasporedu „mnogo zvezdica“ tekst su sama slova a, a obrazac <code>a*a*…a*b</code>, pa se isprobava sve. Rekurzija tu nije merena iznad 20 znakova. Zadatak dozvoljava najviše 20.",
      verdictTitle: "Izabrano: automat",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const a = at("stars", 20), b = at("plain", 20), c = at("plain", 1000), pct = Math.round(Math.abs(a.nfa / a.dp_row - 1) * 100);
        return `<p>Radi samo sa mestima do kojih se zaista može stići, a nikad se ne vraća unazad. Za 20 znakova i mnogo zvezdica je ${round(a.recursive / a.nfa)} puta brži od obične rekurzije i praktično izjednačen sa tabelom u jednom redu (razlika je ${num(pct)} %). Bez zvezdica je od nje ${round(b.dp_row / b.nfa)} puta brži za 20 znakova, a ${round(c.dp_row / c.nfa)} puta za 1.000.</p>
        <ul><li><b>Zašto ne obična rekurzija:</b> za 20 znakova i mnogo zvezdica joj treba ${round(a.recursive / 1e6)} ms, i svaka dodatna zvezdica višestruko povećava vreme.</li>
        <li><b>Zašto ne pamćenje:</b> i ono rešava samo dostižna pitanja, ali pravi celu tabelu i troši stack.</li>
        <li><b>Zašto ne tabela, cela ili u jednom redu:</b> ista granica u najgorem slučaju, ali uvek računa sva polja. Ako je automat težak za praćenje, jedan red je odlična zamena.</li>
        <li><b>Gde izabrano rešenje gubi:</b> kad zvezdica nema, rekurzija samo jednom prođe kroz tekst i ne pravi nijedan spisak, pa je za 20 znakova ${round(b.nfa / b.recursive)} puta brža.</li></ul>`;
      },
      article: [
        ["Pet rešenja, dva pitanja", `
          <p>Prva četiri odgovaraju na isto pitanje: da li se od ovog mesta može stići do kraja? Rekurzija ga rešava svaki put iznova. Pamćenje zapisuje odgovore. Tabela ih računa redom, bez poziva, a jedan red usput zaboravlja ono što više ne treba.</p>
          <p>Automat pita obrnuto: do kojih mesta se može stići od početka? Zato ne mora da računa ništa o mestima do kojih ne dolazi.</p>`],
        ["Kako izgleda eksponencijalan rast", `
          <p>Na grafikonu sa mnogo zvezdica linija rekurzije se penje skoro uspravno. Sa 10 na 20 znakova ulaz se udvostruči, a vreme poraste hiljadama puta. Kod ostalih rešenja poraste samo nekoliko puta.</p>
          <p>Ovo nije samo školski problem. Biblioteke za regularne izraze koje rade vraćanjem unazad imaju istu slabost: zlonamerno izabran tekst može da ih zaustavi na neodređeno vreme. Rustova biblioteka <code>regex</code> zato, kao i izabrano rešenje, prati skup mogućih mesta i garantuje vreme srazmerno proizvodu dužine teksta i veličine obrasca.</p>`],
        ["Kada lošija složenost pobeđuje", `
          <p>Izaberi raspored „bez zvezdica“. Rekurzija je tada ubedljivo najbrža, jer nema šta da se ponavlja: ide ukoso kroz tabelu i dodirne samo m + 1 polje. Automat je odmah iza nje, jer stalno prati samo jedno mesto. Tabele računaju sva polja, pa za duge tekstove gube i od pamćenja, koje rešava samo pitanja do kojih se stigne.</p>
          <p>Izbor zavisi od toga šta se želi izbeći. Ako obrasci stižu spolja, važnije je da najgori slučaj bude bezopasan nego da najlakši bude najbrži.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Obrasci su nepoznati ili imaju više zvezdica:</b> automat, ili tabela u jednom redu ako je važnija jednostavnost.</li>
          <li><b>Pravila su složena, a redosled računanja nije očigledan:</b> rekurzija sa pamćenjem. Dobija se skoro bez razmišljanja.</li>
          <li><b>Obrasci su kratki i sopstveni, sa najviše jednom zvezdicom:</b> obična rekurzija.</li>
          <li><b>Stvaran program:</b> biblioteka <code>regex</code>. Ona podržava mnogo više pravila i testirana je.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Deterministički automat (DFA).</b> Svaki skup mesta postaje jedno stanje, pa svako slovo traži samo jedno čitanje tabele. Isplati se kad se isti obrazac primenjuje na mnogo teksta, ali priprema može da napravi ogroman broj stanja.</li>
          <li><b>Skup mesta u bitovima jednog broja.</b> Sa najviše 20 znakova svi prsti staju u <code>u32</code>, i pomeraju se odjednom. Ideja je ista, a kod važi samo za kratke obrasce.</li>
          <li><b>Pohlepno uzimanje sa vraćanjem.</b> To je rekurzija zapisana petljom, sa istim najgorim slučajem.</li></ul>`],
      ],
    },
  });
})();
