// Wildcard Matching: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const q = (t) => (t === "" ? "prazan tekst" : `„${esc(t)}“`);
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const yes = (v) => (v ? "da" : "ne");
  const fits = (x, c) => c !== undefined && (x === "?" || x === c);
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const letters = (n) => `${n} ${plural(n, "slovo", "slova", "slova")}`;
  const wants = (x) => (x === "?" ? "bilo koje slovo" : `slovo ${esc(x)}`);
  const counter = (text) => mark.text("count", W / 2, 26, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);
  const left = (key, x, y, text) => mark.text(key, x, y, text, { anchor: "end", cls: "label", size: 14 });

  /** Jedna ispravna podela: za svaki znak obrasca [od, do) u tekstu, ili null. */
  function cover(s, p, i = 0, j = 0) {
    if (j === p.length) return i === s.length ? [] : null;
    if (p[j] !== "*") { const r = fits(p[j], s[i]) && cover(s, p, i + 1, j + 1); return r ? [[i, i + 1], ...r] : null; }
    for (let e = i; e <= s.length; e++) { const r = cover(s, p, e, j + 1); if (r) return [[i, e], ...r]; }
    return null;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 320,
    lead: "Dat je tekst <code>s</code> i obrazac <code>p</code>. Da li obrazac opisuje <b>ceo</b> tekst? Upitnik zamenjuje tačno jedno slovo, a zvezdica bilo koji niz slova, i prazan.",
    frames({ s, p }) {
      const f = [], c = cover(s, p), star = p.indexOf("*"), ask = p.indexOf("?");
      f.push({ say: `Gore je obrazac ${p ? code(p) : "bez ijednog znaka"}, a dole ${s ? `tekst ${q(s)}` : "prazan tekst"}. Ovako se obično zadaju imena fajlova: <code>*.txt</code> su svi fajlovi sa tim završetkom, ma kako počinjali.` });
      if (ask >= 0) f.push({ hi: ask, say: "Upitnik stoji umesto tačno jednog slova, bilo kog. Ne sme da ostane bez slova." });
      if (star >= 0) f.push({ hi: star, say: `Zvezdica stoji <b>sama za sebe</b>. Može da pokrije nula slova, jedno, ili ceo ostatak teksta. To je razlika prema zadatku 10, gde ${code("a*")} znači „nula ili više slova a“.` });
      else f.push({ say: "U ovom obrascu nema zvezdice, pa svaki znak troši tačno jedno slovo. Tada je dovoljno porediti redom." });
      if (c) {
        const k = [...p].findIndex((x, j) => x === "*" && c[j][0] === c[j][1]);
        f.push({ cover: c, answer: "true", text: "true", say: `Obrazac opisuje ceo tekst, pa je odgovor <code>true</code>. Linije pokazuju koji znak pokriva koja slova.${k >= 0 ? " Zvezdica bez linije ne pokriva ništa, i to je dozvoljeno." : ""} Nekad postoji više ispravnih podela, a dovoljna je jedna.` });
      } else f.push({ bad: true, answer: "false", text: "false", say: "Kako god da se slova podele, ili neko slovo ostane nepokriveno, ili neki znak ostane bez svog slova. Odgovor je <code>false</code>. Nije dovoljno da se poklopi samo deo teksta." });
      return f;
    },
    draw(f, { s, p }) {
      const PW = 62, px = (j) => (W - p.length * PW) / 2 + j * PW, sx = (i) => (W - s.length * PW) / 2 + i * PW, m = [];
      [...p].forEach((x, j) => {
        const c = f.cover?.[j];
        m.push(mark.cell("p" + j, px(j) + 4, 50, PW - 8, 48, x, { size: 22, state: c ? (c[0] === c[1] ? "ghost" : "found") : j === f.hi ? "active" : "idle" }));
        if (c) for (let i = c[0]; i < c[1]; i++) m.push(mark.link(`l${j}_${i}`, px(j) + PW / 2, 102, sx(i) + PW / 2, 186, { state: "found" }));
      });
      [...s].forEach((c, i) => m.push(mark.cell("s" + i, sx(i) + 4, 190, PW - 8, 48, c, { size: 22, state: f.cover ? "found" : f.bad ? "compare" : "idle" })));
      if (!s) m.push(mark.text("none", W / 2, 218, "prazan tekst", { anchor: "middle", cls: "label", size: 16 }));
      return [...m, left("lp", px(0) - 14, 79, "obrazac"), ...(s ? [left("ls", sx(0) - 14, 219, "tekst")] : []), ...formula(290, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Obrazac je opis teksta, sa tri vrste znakova:</p>
        <ul><li>slovo opisuje samo sebe;</li>
        <li>upitnik <code>?</code> opisuje bilo koje <b>jedno</b> slovo;</li>
        <li>zvezdica <code>*</code> opisuje <b>bilo koji niz</b> slova, i prazan.</li></ul>
        <p>Funkcija vraća <code>true</code> samo ako obrazac opisuje ceo tekst, od prvog do poslednjeg slova. Ovakvi znakovi se zovu <a href="../../concepts/dzokeri-u-obrascu.html">džokeri</a>.</p>`],
      ["Razlika prema zadatku 10", `
        <p>U zadatku <a href="../leetcode_0010_regular_expression/index.html">Regular Expression Matching</a> zvezdica menja značenje znaka ispred sebe. Ovde ne zavisi ni od čega. Ta razlika deluje mala, a menja ceo zadatak:</p>
        <table><thead><tr><th>Obrazac</th><th>U zadatku 10</th><th>Ovde</th></tr></thead><tbody>
        <tr><td><code>a*</code></td><td>prazan tekst, <code>a</code>, <code>aaa</code></td><td><code>a</code>, <code>ab</code>, <code>abcd</code></td></tr>
        <tr><td><code>*</code></td><td>neispravan</td><td>svaki tekst</td></tr>
        <tr><td>jedno bilo koje slovo</td><td><code>.</code></td><td><code>?</code></td></tr>
        <tr><td>bilo koji niz slova</td><td><code>.*</code></td><td><code>*</code></td></tr></tbody></table>
        <p>Tamo zvezdica sme da uzima samo određena slova, pa odluka jedne utiče na sledeću. Ovde može da uzme sve. Zato pohlepno rešenje, koje tamo ne radi, ovde radi.</p>`],
      ["Šta zadatak dozvoljava", `
        <ul><li><b>Do 2.000 znakova</b> i u tekstu i u obrascu. To je sto puta više nego u zadatku 10, pa proizvod dužina doseže četiri miliona.</li>
        <li><b>Oba mogu da budu prazna.</b> Prazan obrazac opisuje samo prazan tekst. Prazan tekst opisuju prazan obrazac i obrazac od samih zvezdica.</li>
        <li><b>Više zvezdica zaredom</b> je dozvoljeno, i znači isto što i jedna.</li></ul>`],
      ["Gde je teškoća", `
        <p>Slova i upitnici se porede redom, bez odlučivanja. Jedino pitanje je koliko slova uzima svaka zvezdica. Tri zvezdice u tekstu od 2.000 slova mogu da se podele na više od milijardu načina. Rešenja se razlikuju po tome koliko tih podela stvarno pogledaju.</p>`],
    ],
  };

  // Tabela: red po slovu teksta, kolona po znaku obrasca.
  const CW = 66, RH = 33, Y0 = 92;
  function grid(m, n, rows, cols, corner, cell, at) {
    const x = (j) => (W - (n + 1) * CW) / 2 + 26 + j * CW, y = (i) => Y0 + i * RH, o = [];
    const head = (key, hx, hy, text, hot) => mark.text(key, hx, hy, text, { anchor: "middle", cls: hot ? "strong" : "label", size: text.length > 1 ? 14 : hot ? 20 : 18 });
    o.push(left("hp", x(0) - 12, 58, corner[0]), left("hs", x(0) - 12, 80, corner[1]));
    for (let j = 0; j <= n; j++) o.push(head("c" + j, x(j) + CW / 2 - 3, 72, cols(j), at && j === at.j));
    for (let i = 0; i <= m; i++) {
      o.push(head("r" + i, x(0) - 30, y(i) + 21, rows(i), at && i === at.i));
      for (let j = 0; j <= n; j++) { const c = cell(i, j); o.push(mark.cell(`t${i}_${j}`, x(j), y(i), CW - 6, RH - 5, c.text, { size: 15, state: c.state })); }
    }
    return o;
  }

  // ---------- 1. rekurzija ----------
  const LIMIT = 60;
  const recursive = {
    id: "rekurzija", tab: "1. Rekurzija", name: "Rekurzija", file: "recursive", title: "Neka svaka zvezdica proba sve dužine", height: 405,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Skrati obrazac za jedan znak, a za ostatak pozovi istu funkciju. Broj u polju pokazuje koliko puta je to pitanje postavljeno.",
    pro: "Kod doslovno prati pravila i ne pravi nikakvu tabelu", con: "Ista pitanja rešava iznova, pa sa više zvezdica naglo uspori",
    why: [["Prednost", "Svako pravilo iz zadatka je jedna grana u <code>match</code>."], ["Mana", "Posle neuspeha vraća i one zvezdice čija promena ne može da pomogne."]],
    frames({ s, p }) {
      const m = s.length, n = p.length, f = [], asked = {}, stack = [];
      let calls = 0, star = true;
      const ask = (i, j) => `${s.slice(i) || "(prazno)"}   ↔   ${p.slice(j) || "(prazno)"}`;
      const snap = (o) => f.length < LIMIT && f.push({ asked: { ...asked }, stack: stack.map((k) => k.join()), calls, ...o });
      (function go(i, j, from) {
        const k = `${i},${j}`, x = p[j];
        calls++;
        asked[k] = (asked[k] || 0) + 1;
        stack.push([i, j]);
        const fit = fits(x, s[i]), leaf = j === n || (x !== "*" && !fit), again = asked[k];
        const came = from === "start" ? `Početno pitanje: da li ${p ? code(p) : "prazan obrazac"} opisuje ceo tekst ${q(s)}? ` : from === "none" ? "Zvezdica za početak ne uzima ništa, pa se preskače. "
          : from === "take" ? `Bez slova ${esc(s[i - 1])} nije uspelo, pa ga zvezdica uzima i ostaje gde je bila. ` : `Znak ${code(p[j - 1])} odgovara slovu ${esc(s[i - 1])}, pa se oba skraćuju. `;
        const what = j === n ? (i === m ? "Potrošeni su i obrazac i tekst. To je uspeh." : `Obrazac je potrošen, a ostalo je ${q(s.slice(i))}. Odgovor je „ne“.`)
          : leaf ? (i === m ? `${code(x)} traži ${wants(x)}, a teksta nema. Odgovor je „ne“.` : `${code(x)} ne odgovara slovu ${esc(s[i])}. Odgovor je „ne“.`)
          : x === "*" ? (star ? "Sledeća je zvezdica. Ne zna se koliko slova treba da uzme, pa se proba redom, počev od nule." : "Opet zvezdica: prvo proba bez ijednog slova.") : `Sledeći znak, ${code(x)}, odgovara slovu ${esc(s[i])}.`;
        if (x === "*") star = false;
        snap({ i, j, again, win: j === n && i === m, text: ask(i, j), hl: from === "start" ? ["    matches(s.as_bytes(), p.as_bytes())"] : j === n ? ["(_, []) => s.is_empty()"] : i === m && x !== "*" ? ["([], _) => false"] : from === "take" ? ["matches(&s[1..], p)"] : x === "*" ? ["let nothing = matches(s, rest)"] : ["let fits = *x == b'?' || x == c"],
          say: came + what + (again === 2 ? ` <b>Ovo pitanje je već rešeno</b>, drugim putem, ali funkcija to ne pamti.` : again > 2 ? ` Isto pitanje, ${again}. put.` : "") });
        const ans = j === n ? i === m : x === "*" ? go(i, j + 1, "none") || (i < m && go(i + 1, j, "take")) : fit && go(i + 1, j + 1, "step");
        stack.pop();
        return ans;
      })(0, 0, "start");
      const ans = cover(s, p) !== null, distinct = Object.keys(asked).length, cut = calls - f.length;
      f.push({ done: true, asked: { ...asked }, stack: [], calls, answer: String(ans), text: String(ans), hl: ["    matches(s.as_bytes(), p.as_bytes())"],
        say: `${cut > 0 ? `Preostalih ${cut} poziva je preskočeno u prikazu. ` : ""}${ans ? "Jedna podela je uspela, i <code>true</code> se vraća kroz sve pozive." : "Sve podele su isprobane i nijedna ne uspeva."} Poziva je bilo ${calls}, a različitih pitanja ${distinct}.${calls > distinct ? " Razlika je ponovljen posao, i raste sa svakom novom zvezdicom." : " Ovde se ništa nije ponovilo. Sa više zvezdica bi bilo drugačije."}` });
      return f;
    },
    draw(f, { s, p }) {
      const m = s.length, n = p.length;
      return [counter(`poziva: ${f.calls} · različitih pitanja: ${Object.keys(f.asked).length}`),
        ...grid(m, n, (i) => s[i] ?? "kraj", (j) => p[j] ?? "kraj", ["obrazac od:", "tekst od:"], (i, j) => {
          const k = `${i},${j}`, c = f.asked[k], here = !f.done && i === f.i && j === f.j;
          return { text: c || "", state: here ? (f.win ? "found" : f.again > 1 ? "compare" : "active") : f.stack.includes(k) ? "seen" : f.done && c > 1 ? "compare" : c ? "idle" : "ghost" };
        }, f.done ? null : f), ...formula(388, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Gleda se samo početak obrasca. Ostatak je isti zadatak, samo kraći:</p>
        <ol><li><b>Obrazac je prazan:</b> opisuje samo prazan tekst.</li>
        <li><b>Prvi znak je zvezdica:</b> ili ne uzima ništa, ili uzima jedno slovo i ostaje na istom mestu.</li>
        <li><b>Prvi znak je slovo ili upitnik:</b> mora da odgovara prvom slovu, pa se oba skraćuju.</li></ol>
        <p>„Uzmi jedno i ostani“ pokriva sve dužine. Tri slova se uzimaju tako što se tri puta uzme po jedno.</p>`],
      ["Kako čitati tabelu", `
        <p>Red kaže od kog slova počinje ostatak teksta, a kolona od kog znaka počinje ostatak obrasca. Preskakanje zvezdice je korak udesno, uzimanje slova korak nadole, a slovo ili upitnik koji odgovara korak ukoso.</p>
        <p>Siva polja su pozivi koji čekaju. Broj veći od jedan znači da je isto pitanje rešavano više puta.</p>`],
      ["Zašto naglo uspori", `
        <p>Kad iza poslednje zvezdice ne uspe nijedno mesto, funkcija se vraća na <b>pretposlednju</b>, daje joj jedno slovo više, i iz početka isprobava sva mesta za poslednju. Pa zatim isto za onu pre nje. Broj pokušaja se množi sa svakom zvezdicom.</p>
        <p>Ispostavlja se da je taj povratak na ranije zvezdice potpuno nepotreban. Objašnjenje je uz <a href="#poslednja_zvezdica">treće rešenje</a>.</p>`],
      ["Složenost", `
        <p><b>Vreme, najviše O(2<sup>m + n</sup>).</b> Svaki poziv pravi najviše dva nova, a svaki skraćuje tekst ili obrazac. To je gornja granica; stvaran broj je manji, ali i dalje raste neprihvatljivo. Sa jednom ili dve zvezdice je rešenje sasvim brzo.</p>
        <p><b>Memorija, O(m + n)</b> za pozive koji čekaju. Za 2.000 i 2.000 znakova to je do 4.000 poziva u dubinu, što stek još podnosi.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>match (s, p)</code> gleda oba isečka odjednom. Grane se čitaju redom, pa zvezdica mora da dođe pre opštije grane sa <code>[x, rest @ ..]</code>.</li>
        <li><a href="../../concepts/sabloni-isecaka.html">Šablon isečka</a> <code>[c, after @ ..]</code> uspeva samo ako ima bar jedno slovo. Zato poslednja grana, <code>([], _)</code>, obuhvata tačno slučaj kad teksta više nema.</li>
        <li><code>nothing || (...)</code>: desna strana se računa samo ako leva nije uspela.</li></ul>`],
    ],
  };

  // ---------- 2. tabela u jednom redu ----------
  const dpRow = {
    id: "jedan_red", tab: "2. Jedan red", name: "Tabela u jednom redu", file: "dp_row", title: "Koji počeci obrasca opisuju pročitani tekst?", height: 405,
    time: "O(m · n)", space: "O(n)",
    lead: "Tekst se čita slovo po slovo. Za svaki početak obrasca se pamti da li opisuje baš ono što je do sada pročitano.",
    pro: "Broj koraka ne zavisi od broja zvezdica; kratak kod", con: "Uvek računa sva polja, i kad je odgovor očigledan",
    why: [["Prednost", "Najsigurnije rešenje ako pravila treba menjati: svako pravilo je jedna grana."], ["Mana", "Za 2.000 i 2.000 znakova uvek četiri miliona polja."]],
    frames({ s, p }) {
      const m = s.length, n = p.length, v = {}, f = [];
      const snap = (o) => f.push({ v: { ...v }, ...o });
      v["0,0"] = true;
      snap({ i: 0, j: 0, ok: true, hl: ["row[0] = true"], text: "(prazno)   ↔   (prazno)   →   da", say: "Kolona kaže koliko je znakova obrasca uzeto, a red koliko je slova pročitano. Prazan obrazac opisuje prazan tekst, pa gore levo piše „da“." });
      let lead = 0;
      for (let j = 0; j < n; j++) { v[`0,${j + 1}`] = v[`0,${j}`] && p[j] === "*"; if (v[`0,${j + 1}`]) lead++; }
      if (n) snap({ i: 0, row: true, hl: ["row[j + 1] = row[j] && p[j] == b'*'"], say: `Prvi red: ništa još nije pročitano. ${lead ? "Zvezdica sme da bude prazna, pa „da“ ostaje dok su na početku same zvezdice." : "Prvi znak obrasca traži slovo, pa je ostatak reda „ne“."}` });
      let star = false, plain = false;
      for (let i = 1; i <= m; i++) {
        const c = s[i - 1];
        v[`${i},0`] = false;
        for (let j = 1; j <= n; j++) {
          const x = p[j - 1], l = v[`${i},${j - 1}`], up = v[`${i - 1},${j}`], d = v[`${i - 1},${j - 1}`], fit = fits(x, c), ok = x === "*" ? l || up : d && fit;
          v[`${i},${j}`] = ok;
          let say = j === 1 ? `Pročitano je ${q(s.slice(0, i))}. ${i === 1 ? "Prazan obrazac to ne opisuje, pa je prva kolona „ne“. " : ""}` : "";
          if (x === "*") {
            say += `Zvezdica gleda levo („${yes(l)}“) i gore („${yes(up)}“): „${yes(ok)}“.${star ? "" : " Levo znači da ne uzima ništa. Gore znači da je obrazac već važio pre ovog slova, pa ga zvezdica samo doda svojima."}`;
            star = true;
          } else {
            say += !fit ? `${code(x)} ne odgovara slovu ${esc(c)}: „ne“.` : `${code(x)} odgovara slovu ${esc(c)}, pa odlučuje polje gore levo: „${yes(d)}“.${plain ? "" : " Tamo je odgovor pre ovog znaka i pre ovog slova. U nizu je ta vrednost već prepisana, pa se čuva u <code>diagonal</code>."}`;
            if (fit) plain = true;
          }
          snap({ i, j, ok, dep: x === "*" ? [`${i},${j - 1}`, `${i - 1},${j}`] : fit ? [`${i - 1},${j - 1}`] : [], text: `${s.slice(0, i)}   ↔   ${p.slice(0, j)}   →   ${yes(ok)}`, hl: x === "*" ? ["row[j] || old"] : ["diagonal && (p[j] == b'?' || p[j] == c)"], say });
        }
      }
      const ans = v[`${m},${n}`];
      snap({ i: m, j: n, done: true, ok: ans, answer: String(ans), text: String(ans), hl: ["    row[n]"], say: `Dole desno je odgovor za ceo tekst i ceo obrazac: ${code(ans)}. Izračunato je ${(m + 1) * (n + 1)} polja, a u memoriji je sve vreme bio samo jedan red.` });
      return f;
    },
    draw(f, { s, p }) {
      const m = s.length, n = p.length;
      return [counter(f.done ? "gotovo" : `pročitano slova: ${f.i}`),
        ...grid(m, n, (i) => (i ? s[i - 1] : "ništa"), (j) => (j ? p[j - 1] : "ništa"), ["obrazac do:", "tekst do:"], (i, j) => {
          const k = `${i},${j}`, v = f.v[k], here = i === f.i && (f.row ? j > 0 : j === f.j);
          const kept = i === f.i || (i === f.i - 1 && j > f.j);
          return { text: v == null ? "" : yes(v), state: v == null ? "ghost" : here ? (v ? "found" : "compare") : f.dep?.includes(k) ? "active" : kept ? "seen" : "dim" };
        }, f.row ? null : f), ...formula(388, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Pitanje za svako polje: <b>da li prvih j znakova obrasca opisuje prvih i slova?</b> Odgovor zavisi samo od suseda koji su već izračunati:</p>
        <pre>zvezdica      →  levo  ili  gore
slovo ili ?   →  odgovara  i  gore levo</pre>
        <p>To je <a href="../../concepts/dinamicko-programiranje.html">dinamičko programiranje</a>. Iz istog pitanja nastaju i rekurzija sa pamćenjem i cela tabela. Njihove scene su u <a href="../leetcode_0010_regular_expression/index.html#pamcenje">zadatku 10</a>, a ovde je odmah prikazan oblik koji troši najmanje memorije.</p>`],
      ["Zašto zvezdica gleda gore", `
        <p>„Gore“ je isti početak obrasca, sa zvezdicom na kraju, ali jedno slovo ranije. Ako je tada važio, zvezdica može da produži za jedno slovo, ma koje ono bilo. Nije važno koliko ih je već uzela. Zato petlja po dužini zvezdice nije potrebna.</p>`],
      ["Kako je dovoljan jedan red", `
        <p>Dok se računa <code>row[j + 1]</code>, levo od njega su nove vrednosti, a na njemu i desno još stare, iz prethodnog reda. Zvezdici trebaju levo novo i gore staro, i oba su tu. Slovu treba gore levo, a to je upravo prepisano, pa se pre toga sačuva.</p>
        <p>Polja koja više ne postoje u memoriji su u animaciji izbledela.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za najveći dozvoljeni ulaz četiri miliona polja, bez obzira na sadržaj. Nema loših obrazaca, ali nema ni dobrih: i tekst koji se ne poklopi već u prvom slovu prolazi kroz celu tabelu.</p>
        <p><b>Memorija, O(n).</b></p>`],
    ],
  };

  // ---------- 3. poslednja zvezdica ----------
  const SW = 64, cellX = (i, n) => (W - n * SW) / 2 + i * SW, mid = (i, n) => cellX(i, n) + SW / 2;
  const lastStar = {
    id: "poslednja_zvezdica", tab: "3. Poslednja zvezdica", name: "Poslednja zvezdica", file: "last_star", title: "Kad zapne, popravlja samo poslednja zvezdica", height: 360,
    time: "O(m · n)", space: "O(1)",
    lead: "Dva pokazivača idu kroz tekst i obrazac. Kad se ne poklope, poslednja viđena zvezdica uzme jedno slovo više, i nastavlja se iza nje.",
    pro: "Na običnim ulazima jedan prolaz, bez ikakve dodatne memorije", con: "Kad pokušaji dugo uspevaju pa propadnu, ista slova čita iznova",
    why: [["Prednost", "Dvadesetak redova i četiri broja. Ako pišeš napamet, uzmi ovo."], ["Mana", "Najgori slučaj je i dalje proizvod dužina."]],
    frames({ s, p }) {
      const m = s.length, n = p.length, f = [];
      let i = 0, j = 0, star = null, reads = 0, saidFit = false, saidBack = false;
      const snap = (o) => f.push({ i, j, star, reads, ...o });
      snap({ hl: ["let (mut i, mut j) = (0, 0)"], say: "Pokazivač <code>i</code> čita tekst, a <code>j</code> obrazac. Zvezdica još nije viđena, pa nema ni mesta za povratak." });
      while (i < m) {
        const x = p[j];
        if (x === "*") {
          j++; star = [j, i];
          snap({ hl: ["star = Some((j, i))"], say: `Zvezdica na mestu ${j - 1}. Za početak ne uzima ništa. Zapamti se gde se vraća: u obrascu odmah iza nje, a u tekstu na mesto ${i}.${j === n ? " Iza nje nema ničega, pa će uzeti sve do kraja." : ""}` });
        } else if (fits(x, s[i])) {
          reads++;
          const say = `${code(x)} odgovara slovu ${esc(s[i])}. Oba idu dalje.${saidFit ? "" : " Nikakva odluka ovde nije potrebna: slovo i upitnik uvek troše tačno jedno slovo."}`;
          snap({ ok: true, text: `${s[i]} ↔ ${x}`, hl: ["} else if p.get(j).is_some_and(|&x| x == b'?' || x == s[i]) {"], say });
          saidFit = true; i++; j++;
        } else {
          reads++;
          const why = j === n ? `Obrazac je potrošen, a slovo ${esc(s[i])} je ostalo.` : `${code(x)} ne odgovara slovu ${esc(s[i])}.`;
          if (!star) { snap({ bad: true, text: "false", answer: "false", hl: ["return false;"], say: `${why} Zvezdice pre ovog mesta nema, pa ne postoji ništa što bi se moglo promeniti. Odgovor je <code>false</code>.` }); return f; }
          const had = i - star[1];
          snap({ bad: true, text: j === n ? `${s[i]} ↔ kraj obrasca` : `${s[i]} ≠ ${x}`, hl: ["} else if let Some((after, taken)) = star {"], say: `${why} Zvezdica je uzela premalo.${had ? ` Poklapanje posle nje (${letters(had)}) se odbacuje.` : ""}` });
          j = star[0]; i = star[1] + 1; star = [j, i];
          snap({ back: true, hl: ["star = Some((after, i))"], say: `Poslednja zvezdica uzima i slovo ${esc(s[i - 1])}, a proverava se ponovo od mesta ${i} u tekstu.${saidBack ? "" : " <b>Ranije zvezdice se ne diraju.</b> Komad pre ove zvezdice je već našao najranije mesto. Da je stao kasnije, ovoj bi ostalo manje teksta, a ne više."}` });
          saidBack = true;
        }
      }
      const rest = p.slice(j), ok = /^\**$/.test(rest);
      snap({ done: true, ok, answer: String(ok), text: String(ok), hl: ["p[j..].iter().all(|&x| x == b'*')"], say: `Tekst je potrošen${m ? "" : " pre nego što je i počeo"}. ${!rest ? "Potrošen je i obrazac" : ok ? "U obrascu su ostale samo zvezdice, a one smeju da budu prazne" : `U obrascu je ostalo ${code(rest)}, a to traži još slova`}. Odgovor je ${code(ok)}.${reads ? ` Poređenja slova je bilo ${reads}, a slova u tekstu ${m}.` : ""}` });
      return f;
    },
    draw(f, { s, p }) {
      const m = s.length, n = p.length, o = [counter(`poređenja slova: ${f.reads}`)], TY = 92, PY = 220;
      [...s].forEach((c, i) => {
        const st = f.done ? (f.ok ? "found" : "seen") : i === f.i && (f.ok || f.bad) ? (f.ok ? "found" : "compare") : i >= f.i ? "idle" : f.star && i >= f.star[1] ? "found" : "seen";
        o.push(mark.cell("s" + i, cellX(i, m) + 4, TY, SW - 8, 46, c, { size: 22, sub: i, state: st }));
      });
      [...p].forEach((x, j) => {
        const st = f.done ? (j < f.j || x === "*" ? (f.ok ? "found" : "seen") : "compare") : f.star && j === f.star[0] - 1 ? "active" : j === f.j && (f.ok || f.bad) ? (f.ok ? "found" : "compare") : j >= f.j ? "idle" : f.star && j >= f.star[0] ? "found" : "seen";
        o.push(mark.cell("p" + j, cellX(j, n) + 4, PY, SW - 8, 46, x, { size: 22, state: st }));
      });
      if (m) o.push(left("lt", cellX(0, m) - 12, TY + 28, "tekst"));
      if (n) o.push(left("lp", cellX(0, n) - 12, PY + 28, "obrazac"));
      if (!f.done) {
        if (m) o.push(mark.pointer("i", mid(f.i, m), TY - 6, "i", { down: true, state: "active" }));
        o.push(mark.pointer("j", mid(f.j, n), PY + 52, "j", { state: "active" }));
        if (f.star && m) o.push(mark.link("star", mid(f.star[0] - 1, n), PY - 4, cellX(f.star[1], m), TY + 70, { arrow: true, state: "active" }));
      }
      return [...o, ...formula(345, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Dok nema zvezdice, sve je određeno. Na zvezdici se zapamti mesto, i nastavi kao da je prazna. Ako se kasnije ne poklopi, vrati se na zapamćeno mesto i daj zvezdici <b>jedno slovo više</b>.</p>
        <p>Strelica u animaciji pokazuje od kog slova se trenutno proverava ostatak obrasca iza zvezdice.</p>`],
      ["Zašto je dovoljna poslednja zvezdica", `
        <p>Ovo je suština zadatka. Rekurzija se posle neuspeha vraća i na ranije zvezdice. Ovde ne, jer to ne može da pomogne.</p>
        <p>Obrazac izgleda ovako: komad, zvezdica, komad, zvezdica, komad. Do poslednje zvezdice se stiglo tako što je svaki komad pre nje našao <b>najranije</b> mesto na kom može da stane. Kad bi neki ranije komad stao kasnije, poslednjoj zvezdici bi ostao kraći deo teksta. Sve što ona tada može da uradi, može i sada, a sada ima i više izbora.</p>
        <p>Zato nijedna ranija odluka ne mora da se menja. To je <a href="../../concepts/pohlepni-izbor.html">pohlepni izbor</a> koji može da se dokaže.</p>`],
      ["Zašto ovo ne radi u zadatku 10", `
        <p>Tamo zvezdica uzima samo određena slova. U obrascu <code>a*b*</code> poslednja zvezdica ne sme da uzme slovo a. Ako ranija uzme premalo, poslednja ne može to da nadoknadi. Dokaz iznad se oslanja baš na to da zvezdica može da proguta bilo šta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Obično je mnogo manje, jer pokušaj propadne na prvom ili drugom slovu, pa je to praktično jedan prolaz.</p>
        <p>Najgori je tekst u kom svaki pokušaj dugo uspeva. Za <code>aaaa…a</code> i <code>*aaa…ab*</code> svako mesto u tekstu poredi skoro ceo komad, pa tek na slovu b propadne. Za 2.000 slova i komad od 1.000 to je oko milion poređenja.</p>
        <p><b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>p.get(j)</code> vraća <code>None</code> kad je obrazac potrošen. Bez toga bi <code>p[j]</code> prekinuo program u slučaju kad je tekst duži.</li>
        <li><code>Option&lt;(usize, usize)&gt;</code> čuva oba mesta zajedno. Ne može da se desi da je jedno zapamćeno, a drugo ne.</li>
        <li>Redosled grana je bitan: zvezdica u obrascu se proverava pre poređenja slova.</li></ul>`],
    ],
  };

  // ---------- 4. komadi ----------
  const DEMO = 4;
  const pieces = {
    id: "komadi", tab: "4. Komadi i bitovi", name: "Komadi i bitovi", file: "star_pieces", best: true, technique: ["Greedy", "Shift-And"], title: "Obrazac je niz komada koje treba naći redom", height: 400,
    time: "O(m · n / 64)", space: "O(n)",
    lead: "Zvezdice dele obrazac na komade. Prvi i poslednji imaju stalno mesto, a ostali se traže redom, svaki što ranije. Kad obično traženje zapinje, 64 pokušaja napreduju odjednom, kao bitovi jednog broja.",
    pro: "Brzo i na običnim ulazima i u najgorem slučaju", con: "Najduži kod; rad sa bitovima traži pažnju",
    why: [["Zašto je izabrano", "Jedino nema ulaz na kom se zaglavi, a na običnim ide zajedno sa najbržim."], ["Ključ", "Komad koji stane najranije ostavlja najviše teksta ostalima."]],
    frames({ s, p }) {
      const m = s.length, n = p.length, f = [], done = new Set(), got = new Set();
      const snap = (o) => f.push({ done: new Set(done), got: new Set(got), ...o });
      const end = (ans, say, hl, o = {}) => { snap({ finish: true, answer: String(ans), text: String(ans), say, hl, ...o }); return f; };
      const same = (part, at) => { let k = 0; while (k < part.length && fits(part[k], s[at + k])) k++; return k; };
      const first = p.indexOf("*"), last = p.lastIndexOf("*");
      if (first < 0) {
        const ok = m === n && same(p, 0) === n;
        if (ok) for (let k = 0; k < n; k++) { done.add(k); got.add(k); }
        return end(ok, `Zvezdice nema, pa svaki znak troši tačno jedno slovo. ${m !== n ? `Dužine su ${n} i ${m}, dakle različite, i odgovor je <code>false</code> bez ijednog poređenja.` : ok ? "Dužine su iste i svi znakovi odgovaraju. Odgovor je <code>true</code>." : `Dužine su iste, ali na mestu ${same(p, 0)} znak ne odgovara slovu. Odgovor je <code>false</code>.`}`, ["return s.len() == p.len() && fits(p, s)"]);
      }
      const head = p.slice(0, first), tail = p.slice(last + 1);
      snap({ split: true, hl: ["let (head, tail) = (&p[..first], &p[last + 1..]);"], say: `Zvezdice dele obrazac na komade. Prvi, ${head ? code(head) : "ovde prazan"}, mora da stoji na samom početku teksta. Poslednji, ${tail ? code(tail) : "ovde prazan"}, mora da stoji na samom kraju. Samo komadi između zvezdica smeju da se pomeraju.` });
      if (m < head.length + tail.length) return end(false, `Prvi i poslednji komad zajedno traže ${letters(head.length + tail.length)}, a tekst ih ima ${m}. Morali bi da se preklope, a isto slovo ne sme da se potroši dvaput. Odgovor je <code>false</code>.`, ["if s.len() < head.len() + tail.len() {"]);
      for (const [part, at, from, name] of [[head, 0, 0, "Početak"], [tail, m - tail.length, last + 1, "Kraj"]]) {
        if (!part) continue;
        const k = same(part, at), ok = k === part.length;
        if (ok) for (let t = 0; t < k; t++) { done.add(from + t); got.add(at + t); }
        const say = `${name} teksta i komad ${code(part)}: ${ok ? "odgovaraju. Ta slova su potrošena i više se ne gledaju." : `na mestu ${at + k} stoji ${esc(s[at + k])}, a traži se ${wants(part[k])}. Taj komad nema gde drugde da stoji, pa je odgovor odmah <code>false</code>.`}`;
        if (!ok) return end(false, say, ["if !fits(head, front) || !fits(tail, end) {"], { part, at, k });
        snap({ part, at, k, ok, hl: ["if !fits(head, front) || !fits(tail, end) {"], say });
      }
      let pos = head.length, j = first, said = false;
      const stop = m - tail.length;
      for (const part of p.slice(first, last).split("*")) {
        const from = j; j += part.length + 1;
        if (!part) continue;
        const len = part.length, cells = (t) => { for (let k = 0; k < len; k++) { done.add(from + k); got.add(t + k); } };
        let start = pos, wasted = 0, found = -1;
        while (wasted <= DEMO) {
          if (start + len > stop) return end(false, `Za komad ${code(part)} je ostalo ${stop - start > 0 ? `samo ${letters(stop - start)}` : "nula slova"}, a treba mu ${len}. Svi komadi pre njega su već na najranijim mestima, pa mu se više teksta ne može osloboditi. Odgovor je <code>false</code>.`, ["let part = text.get(start..start + len)?"], { from, len });
          const k = same(part, start), ok = k === len;
          if (!ok) wasted += k;
          const intro = start === pos ? `Komad ${code(part)} se traži ${said ? "" : "u onome što je ostalo, "}od mesta ${start}. ` : "";
          if (ok) cells(start);
          snap({ from, len, part, at: start, k, ok, wasted, hl: ok ? ["return Some(start + len)"] : ["wasted += same"], say: intro + (ok ? `Na mestu ${start} odgovaraju svi znakovi. Uzima se <b>prvo</b> mesto koje odgovara, jer ostavlja najviše teksta komadima iza njega.` : k ? `Na mestu ${start} se ${plural(k, "poklopilo", "poklopila", "poklopilo")} ${letters(k)}, pa je zapelo: ${esc(s[start + k])} nije ${esc(part[k])}. Uzalud pročitanih slova je ukupno ${wasted}.` : `Na mestu ${start} ne odgovara ni prvo slovo.`) });
          said = true;
          if (ok) { found = start; break; }
          start++;
        }
        if (found < 0) {
          snap({ from, len, bits: { part, row: [], moved: [], tries: Array(len).fill(0) }, next: start, hl: ["let mut tries = vec![0_u64; words];"], say: `Previše slova se čita uzalud, pa se menja način. Svaki započet pokušaj postaje jedan <b>bit</b>: polje pod k-tim znakom kaže da se komad poklopio zaključno sa tim znakom. Svi pokušaji staju u jedan broj. <i>U prikazu se prelazi već posle ${DEMO} slova, a u kodu kasnije, kad ih bude više od 16 po pregledanom mestu.</i>` });
          let tries = Array(len).fill(0), tell = 0;
          for (let i = start; i < stop; i++) {
            const moved = tries.map((_, k) => (k ? tries[k - 1] : 1)), row = [...part].map((x) => +fits(x, s[i]));
            tries = moved.map((b, k) => b & row[k]);
            const alive = tries.reduce((a, b) => a + b, 0), hit = tries[len - 1] === 1;
            if (hit) { found = i - len + 1; cells(found); }
            snap({ from, len, read: i, bits: { part, row, moved, tries, c: s[i], hit }, hl: hit ? ["return Some(start + i + 1)"] : ["*word = moved & accept"],
              say: `Slovo ${esc(s[i])}. ${tell++ ? "" : "Svi pokušaji se pomere za jedno mesto, a na prvo dođe nova jedinica, jer i odavde može da počne komad. Ostaju samo oni kojima slovo odgovara. "}${hit ? `Poslednji bit je jedan: ceo komad je nađen, od mesta ${found}.` : alive ? `${plural(alive, "Živ je", "Živa su", "Živo je")} ${alive} ${plural(alive, "pokušaj", "pokušaja", "pokušaja")}.` : "Nijedan pokušaj nije preživeo. Već od sledećeg slova kreće nov."}` });
            if (hit) break;
          }
          if (found < 0) return end(false, `Tekst je potrošen, a poslednji bit nije postao jedan. Komada ${code(part)} nema u ostatku, pa je odgovor <code>false</code>.`, ["None => return false"], { from, len });
        }
        pos = found + len;
      }
      for (let k = first; k <= last; k++) done.add(k);
      return end(true, `Svi komadi su našli mesto, bez preklapanja. ${pos < stop || got.size < m ? "Slova između njih pokrivaju zvezdice." : "Zvezdicama nije ostalo nijedno slovo, a to im je dozvoljeno."} Odgovor je <code>true</code>.`, ["    true"]);
    },
    draw(f, { s, p }) {
      const m = s.length, n = p.length, o = [counter(f.finish ? "gotovo" : f.bits ? "pokušaji kao bitovi" : f.wasted != null ? `uzalud pročitano slova: ${f.wasted}` : "komadi obrasca")];
      [...p].forEach((x, j) => {
        const st = f.finish ? (f.answer === "true" ? "found" : f.done.has(j) ? "seen" : "idle") : x === "*" ? "ghost" : f.from != null && j >= f.from && j < f.from + f.len ? "active" : f.done.has(j) ? "found" : "idle";
        o.push(mark.cell("p" + j, cellX(j, n) + 4, 48, SW - 8, 38, x, { size: 20, state: st }));
      });
      o.push(left("lp", cellX(0, n) - 12, 72, "obrazac"));
      [...s].forEach((c, i) => {
        const here = f.read === i || (f.part && i >= f.at && i < f.at + f.part.length);
        const st = f.got.has(i) ? "found" : f.finish ? (f.answer === "true" ? "seen" : "idle") : here ? (f.part && i === f.at + f.k ? "compare" : "active") : f.next != null && i < f.next ? "dim" : "idle";
        o.push(mark.cell("s" + i, cellX(i, m) + 4, 130, SW - 8, 42, c, { size: 22, sub: i, state: f.finish && f.part && i === f.at + f.k ? "compare" : st }));
      });
      if (m) o.push(left("ls", cellX(0, m) - 12, 156, "tekst"));
      if (f.part) [...f.part].forEach((x, k) => o.push(mark.cell("c" + k, cellX(f.at + k, m) + 4, 212, SW - 8, 42, x, { size: 22, state: k < f.k ? "found" : k === f.k ? "compare" : "idle" })));
      if (f.bits) {
        const b = f.bits, len = b.part.length, x = (k) => cellX(k, len) + 4;
        const line = (key, y, label, vals, state) => {
          if (!vals.length) return;
          o.push(left("l" + key, x(0) - 14, y + 22, label));
          vals.forEach((v, k) => o.push(mark.cell(key + k, x(k), y, SW - 8, 33, String(v), { size: 18, state: state(v, k) })));
        };
        line("c", 208, "komad", [...b.part], () => "idle");
        line("m", 250, "pomereno", b.moved, (v) => (v ? "seen" : "ghost"));
        line("a", 292, b.c ? `prima ${b.c}` : "", b.row, (v) => (v ? "seen" : "ghost"));
        line("t", 334, "pokušaji", b.tries, (v, k) => (!v ? "ghost" : b.hit && k === len - 1 ? "found" : "active"));
      }
      return [...o, ...(f.bits ? [] : formula(330, f.text))];
    },
    article: [
      ["Ideja", `
        <p>Obrazac <code>ab*cd?e*f</code> se pročita kao rečenica: <i>počni sa ab, zatim negde dalje neka bude cd?e, i završi sa f</i>. Zvezdice tu ne rade ništa, samo razdvajaju komade.</p>
        <pre>ab  *  cd?e  *  f
^      ^^^^     ^
početak         kraj
       prvo mesto na kom stane, iza početka</pre>
        <p>Ostaje poznat zadatak: naći reč u tekstu. Samo što reč može da sadrži upitnike.</p>`],
      ["Zašto prvo mesto", `
        <p>Isti razlog kao kod <a href="#poslednja_zvezdica">poslednje zvezdice</a>. Ako komad može da stane na više mesta, najranije ostavlja najduži ostatak teksta. Sve što bi uspelo posle kasnijeg mesta, uspeva i posle ranijeg.</p>
        <p>Poslednji komad ne učestvuje u tome: njegovo mesto je kraj teksta. Zato se proveri odmah, i njegova slova se skinu pre traženja. Time se spreči i greška u kojoj bi dva komada potrošila isto slovo, na primer <code>a*a</code> i tekst <code>a</code>.</p>`],
      ["Prvo obično, pa tek onda bitovi", `
        <p>Obično traženje je na pravim tekstovima skoro uvek najbrže: pokušaj propadne na prvom slovu, i ide se dalje. Loše je samo kad pokušaji dugo uspevaju.</p>
        <p>Zato se broji koliko je slova pročitano uzalud. Dok ih je u proseku do 16 po pregledanom mestu, nastavlja se. Kad ih bude više, prelazi se na bitove, i to od mesta do kog se stiglo. Obično traženje tako ukupno potroši najviše srazmerno dužini teksta, i najgori slučaj mu je oduzet.</p>
        <p>Kratki komadi, do 16 znakova, nikad ne stignu do bitova.</p>`],
      ["Kako bitovi pretražuju", `
        <p>Postupak se zove <a href="../../concepts/shift-and.html">Shift-And</a>. Za komad <code>aab</code> se unapred zapiše koji znak prima koje slovo:</p>
        <pre>komad       a a b
prima a     1 1 0
prima b     0 0 1</pre>
        <p>Broj <code>tries</code> pamti sve započete pokušaje. Za svako slovo teksta: pomeri sve za jedan, ubaci novu jedinicu na početak, i zadrži samo one kojima slovo odgovara. Tri naredbe pomere 64 pokušaja odjednom. Upitnik ne pravi nikakav problem: on je jedinica u svakom redu.</p>
        <p>Kad bit poslednjeg znaka postane jedan, komad se završava baš na tom slovu.</p>`],
      ["Komad duži od 64 znaka", `
        <p>Tada jedan broj nije dovoljan, pa ih je više zaredom. Pokušaj koji izađe sa vrha jednog broja mora da uđe na dno sledećeg. Taj bit nosi <code>carry</code>, isto kao prenos kod sabiranja.</p>
        <p>U kodu se najviši bit pročita iz <b>stare</b> vrednosti, pre nego što se upiše nova.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n / 64)</b> u najgorem slučaju, uz O(m + n) za sve ostalo. Za 2.000 slova i komad od 1.000 znakova je to 16 brojeva po slovu, dakle oko 32.000 koraka umesto milion. Deljenje sa 64 se inače ne piše u složenosti, jer je stalan činilac. Ovde je napisano, jer je ono jedina razlika između ova dva najgora slučaja.</p>
        <p><b>Memorija, O(n).</b> Za svaka 64 znaka komada 26 redova po jedan broj, i to samo ako se stigne do bitova.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/split.html">split</a> na isečku deli obrazac na komade bez ijednog kopiranja. Dve zvezdice zaredom daju prazan komad između sebe, pa se on preskače.</li>
        <li><code>text.get(start..start + len)?</code> spaja dve stvari: ako komad ne može da stane, <code>get</code> vrati <code>None</code>, a <a href="../../concepts/operator-upitnik.html">upitnik</a> odmah izađe iz funkcije sa tom vrednošću.</li>
        <li><code>zip(row)</code> staje kad ponestane brojeva u <code>tries</code>, iako je <code>row</code> duži. Zato kraj reda nije potrebno navesti.</li>
        <li><code>x..=x</code> je opseg od jednog slova. Tako upitnik i obično slovo prolaze kroz istu petlju.</li></ul>`],
    ],
  };

  LC.start({
    number: 44, title: "Wildcard Matching", difficulty: "Teško", url: "https://leetcode.com/problems/wildcard-matching/",
    meta: {
      date: "2026-12-13",
      card: "sablon-sa-zvezdicom",
      summary: "Da li obrazac sa upitnikom i zvezdicom opisuje ceo tekst?",
      topics: ["Strings", "Recursion", "Wildcard matching"],
      techniques: ["Recursion", "Dynamic programming", "Greedy", "Two pointers", "Shift-And"],
      structures: ["Vec"],
      rust: ["any and all", "Slice patterns", "as_bytes", "split", "Bit shifts", "let else", "? operator", "take_while", "rposition", "zip"],
    },
    input: {
      fields: [{ id: "s", label: "s", size: 10 }, { id: "p", label: "p", size: 10 }],
      presets: [
        { label: "Prvi pokušaj nije pravi", values: { s: "aabaabc", p: "a*aab*c" } },
        { label: "Skoro pogodak, pa bitovi", values: { s: "aaaaaab", p: "*aaab*" } },
        { label: "Isto, ali slova b nema", values: { s: "aaaaaaa", p: "*aaab*" } },
        { label: "LeetCode 1: premalo obrasca", values: { s: "aa", p: "a" } },
        { label: "LeetCode 2: samo zvezdica", values: { s: "aa", p: "*" } },
        { label: "LeetCode 3: upitnik", values: { s: "cb", p: "?a" } },
        { label: "Isto slovo dvaput", values: { s: "a", p: "a*a" } },
        { label: "Prazan tekst", values: { s: "", p: "**" } },
      ],
      parse(v) {
        const s = v.s.trim(), p = v.p.trim();
        if (!/^[a-z]{0,7}$/.test(s)) throw new Error("s: za prikaz treba najviše 7 malih engleskih slova.");
        if (!/^[a-z?*]{0,7}$/.test(p)) throw new Error("p: za prikaz treba najviše 7 znakova: mala engleska slova, ? i *.");
        return { s, p };
      },
      random(rnd) {
        const text = (len, from) => Array.from({ length: len }, () => from[Math.floor(rnd() * from.length)]).join("");
        return { s: text(Math.floor(rnd() * 8), "aaab"), p: text(Math.floor(rnd() * 8), "aab?***") };
      },
      // Ugrađeni regularni izrazi su nezavisna provera: ? je [a-z], a * je [a-z]*.
      valid: ({ s, p }, ans) => ans === String(new RegExp(`^${p.replace(/\*+/g, "*").replace(/[?*]/g, (x) => (x === "?" ? "[a-z]" : "[a-z]*"))}$`).test(s)),
    },
    scenes: [task, recursive, dpRow, lastStar, pieces],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["usual", "običan tekst"], ["repeat", "skoro pogodak svuda"], ["stars", "mnogo zvezdica"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje prolazi kroz 64 različita ulaza. „Običan tekst“ ima četiri slova, a obrazac je nastao od njega. „Skoro pogodak svuda“ je tekst od samih a i obrazac <code>*aa…ab*</code> upola kraći od teksta. „Mnogo zvezdica“ ima zvezdicu na svaka četiri slova teksta, a na kraju obrasca slovo koga u tekstu nema; rekurzija tu nije merena iznad 20 slova. Zadatak dozvoljava najviše 2.000.",
      verdictTitle: "Izabrano: komadi i bitovi",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), us = (v) => `${round(v / 1000)} µs`;
        const u = at("usual", 2000), r = at("repeat", 2000), s = at("stars", 20), worst = Math.max(...["usual", "repeat", "stars"].map((l) => at(l, 2000).star_pieces));
        const names = { usual: "običan tekst", repeat: "skoro pogodak svuda", stars: "mnogo zvezdica" }, gap = (x) => x.star_pieces / x.last_star;
        const [l, most] = Object.entries(bench).flatMap(([k, rows]) => rows.map((x) => [k, x])).reduce((a, b) => (gap(b[1]) > gap(a[1]) ? b : a)), pct = Math.round((gap(most) - 1) * 100);
        return `<p>Jedino rešenje kome nijedan ulaz ne smeta. Za 2.000 slova najduže traje ${us(worst)}. Tekst u kom svaki pokušaj skoro uspe je poslednju zvezdicu usporio na ${us(r.last_star)}, a ovo rešenje na ${us(r.star_pieces)}, dakle ${round(r.last_star / r.star_pieces)} puta manje.</p>
        <ul><li><b>Zašto ne poslednja zvezdica:</b> na običnom tekstu su blizu, ${us(u.last_star)} prema ${us(u.star_pieces)} za 2.000 slova. Prava razlika je samo u najgorem slučaju. Poslednja zvezdica je mnogo kraća, i za ograničenja ovog zadatka sasvim dovoljna. Ako pišeš napamet, uzmi nju.</li>
        <li><b>Zašto ne tabela:</b> uvek računa sva polja, pa za 2.000 slova traje ${round(u.dp_row / 1e6)} ms, ${round(u.dp_row / u.star_pieces)} puta duže.</li>
        <li><b>Zašto ne rekurzija:</b> na običnom tekstu je brza, ${us(u.recursive)}, ali sa mnogo zvezdica već za 20 slova traži ${us(s.recursive)}, a izabrano rešenje ${round(s.star_pieces)} ns. Za nekoliko desetina slova ne bi završila.</li>
        <li><b>Gde izabrano gubi:</b> ${pct > 2 ? `od poslednje zvezdice najviše zaostaje ${pct} %, za ${num(most.n)} slova i raspored „${names[l]}“: ${round(most.star_pieces)} prema ${round(most.last_star)} ns` : "u merenju ni na jednom ulazu nije primetno sporije od poslednje zvezdice"}. Prava cena je dužina koda.</li></ul>`;
      },
      article: [
        ["Dva puta od iste rekurzije", `
          <p>Rekurzija je spora zato što se isto pitanje rešava više puta. Može se popraviti na dva načina.</p>
          <p><b>Zapamti odgovore.</b> Tabela radi tako, i ne traži nikakvo razumevanje zadatka. Isti postupak rešava i zadatak 10, i stotine drugih.</p>
          <p><b>Dokaži da neka pitanja ne treba ni postaviti.</b> Poslednja zvezdica i komadi rade tako. Potreban je dokaz koji važi samo za ovakvu zvezdicu, ali zauzvrat nestane cela tabela.</p>`],
        ["Tri rasporeda, tri pobednika i gubitnika", `
          <p>Prebacuj raspored iznad grafikona i gledaj samo liniju poslednje zvezdice. Na običnom tekstu je pri dnu. Kad svaki pokušaj skoro uspe, penje se uporedo sa tabelom, jer tada zaista radi posao cele tabele. Kod nje je proizvod dužina stvarnost, a ne samo gornja granica.</p>
          <p>Rekurzija u istom rasporedu ide zajedno sa njom: zvezdica je samo jedna koja nešto odlučuje, pa rade isto. Razdvoji ih tek treći raspored, gde zvezdica ima mnogo.</p>`],
        ["Zašto najgori slučaj nije izmišljen", `
          <p>Obrazac često stiže spolja, na primer iz polja za pretragu. Dovoljno je da neko namerno pošalje tekst od istih slova, i jedan zahtev potroši onoliko vremena koliko i više od sto običnih. Za 2.000 znakova je to još podnošljivo, a za duže tekstove raste sa kvadratom dužine.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Razgovor za posao i ovaj zadatak:</b> poslednja zvezdica, uz objašnjenje zašto se ranije ne diraju.</li>
          <li><b>Obrasci i tekstovi stižu spolja:</b> komadi i bitovi.</li>
          <li><b>Pravila će se menjati</b>, na primer zvezdica koja ne sme da pređe preko tačke: tabela u jednom redu.</li>
          <li><b>Imena fajlova u stvarnom programu:</b> biblioteke <code>glob</code> ili <code>globset</code>.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Rekurzija sa pamćenjem i cela tabela.</b> Ista pitanja kao tabela u jednom redu, samo sa više memorije. Obe imaju scenu u zadatku <a href="../leetcode_0010_regular_expression/index.html#pamcenje">10</a>.</li>
          <li><b>Skup mogućih mesta (automat).</b> U zadatku 10 je <a href="../leetcode_0010_regular_expression/index.html#automat">izabran</a>. Ovde posle svake zvezdice u skupu stalno ostaje i ona, pa skup raste, a dokaz o poslednjoj zvezdici kaže da su ta ranija mesta suvišna.</li>
          <li><b>Ceo obrazac u bitovima.</b> Ista tehnika, bez deljenja na komade: i zvezdice su bitovi. Radi, ali kroz sve brojeve prolazi za svako slovo, i kad je jasno da je važan samo jedan komad.</li>
          <li><b><a href="../../concepts/kmp.html">Knut-Moris-Pratov algoritam</a> za komade.</b> Bez upitnika bi svaki komad našao u linearnom vremenu. Sa upitnikom ne radi: „odgovara“ više nije jednakost, pa se iz pročitanog ne može zaključiti kako se komad preklapa sam sa sobom.</li>
          <li><b>Ranije odustajanje kad slova nema dovoljno.</b> Dobra provera, ali ne menja najgori slučaj.</li></ul>`],
      ],
    },
  });
})();
