// Valid Phone Numbers: kadrovi i crtanje. Shell zadatak; motor u shared/lc.js, provera u scripts/dev/shell_check.mjs.
(() => {
  const { mark, esc } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  /** Oblik imenice uz broj: 1 red, 2 reda, 5 redova. */
  const noun = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const rowsWord = (n) => `${n} ${noun(n, "red", "reda", "redova")}`;
  /** Razmak mora da se vidi: u polju je to znak ␣, a u spisku samo na ivici reda. */
  const visible = (c) => (c === " " ? "␣" : c);
  const edge = (l) => (l === "" ? "(prazan red)" : l.replace(/^ | $/g, "␣"));
  const quote = (l) => code(l === "" ? "(prazan red)" : esc(edge(l)));

  // ---------- račun ----------
  const SHAPES = ["000-000-0000", "(000) 000-0000"];
  const digit = (c) => c >= "0" && c <= "9";
  const fits = (want, c) => (want === "0" ? digit(c) : want === c);
  const shapeOf = (l) => [...l].map((c) => (digit(c) ? "0" : c)).join("");
  /** Mesto (od 0) i dužina prvog dela reda koji liči na broj, ili null. To nalazi obrazac bez sidara. */
  function inside(l) {
    for (let i = 0; i < l.length; i++) for (const s of SHAPES) if (i + s.length <= l.length && [...s].every((w, k) => fits(w, l[i + k]))) return { from: i, len: s.length };
    return null;
  }
  // Automat: stanje → spisak [znak, sledeće stanje], gde je "0" bilo koja cifra.
  const NEXT = { S: [["0", "D1"], ["(", "P1"]], D1: [["0", "D2"]], D2: [["0", "D3"]], D3: [["-", "M0"]], P1: [["0", "P2"]], P2: [["0", "P3"]], P3: [["0", "P4"]], P4: [[")", "P5"]], P5: [[" ", "M0"]], M0: [["0", "M1"]], M1: [["0", "M2"]], M2: [["0", "M3"]], M3: [["-", "M4"]], M4: [["0", "M5"]], M5: [["0", "M6"]], M6: [["0", "M7"]], M7: [["0", "M8"]], M8: [] };
  const WANTS = { "0": "cifra", "-": "crtica", "(": "otvorena zagrada", ")": "zatvorena zagrada", " ": "razmak" };
  const wanted = (s) => (NEXT[s].length ? NEXT[s].map(([c]) => WANTS[c]).join(" ili ") : "kraj reda");
  /** Stanja kroz koja red prolazi, i `at`: koliko je znakova pročitano pre nego što je stao. */
  function walk(l) {
    const states = ["S"];
    for (const c of l) { const t = NEXT[states.at(-1)].find(([w]) => fits(w, c)); if (!t) break; states.push(t[1]); }
    const at = states.length - 1;
    return { states, at, ok: at === l.length && states.at(-1) === "M8" };
  }

  // ---------- raspored ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  /** Red teksta kao niz polja, po jedno za svaki znak. */
  const chars = (key, x, y, l, look, step = 24) => [...l].map((c, i) => mark.cell(`${key}_${i}`, x + i * step, y, step - 2, 24, visible(c), { size: 13, state: look(i) }));
  /** Spisak redova u poljima iste širine. rows je [{ id, t }]. */
  const column = (key, x, y, w, title, rows, look = () => "found", RH = 26) => [label(`${key}t`, x, y, title), ...rows.map((r, i) => mark.cell(`${key}${r.id}`, x, y + 10 + i * RH, w, RH - 4, edge(r.t), { size: 12, state: look(r, i) }))];
  const asList = (lines) => lines.map((t, id) => ({ id, t }));
  const EMPTY = [
    { blank: true, say: "Fajl je prazan: nema nijednog reda koji bi mogao da bude ispravan." },
    { blank: true, out: true, answer: [], say: "Izlaz je prazan. To nije greška: skripta ne ispisuje nikakvu poruku." },
  ];
  const drawEmpty = (f) => [...column("in", 16, 30, 150, "file.txt", []), ...(f.out ? column("out", 300, 30, 150, "izlaz (prazan)", []) : [])];

  // ---------- 0. zadatak ----------
  const X0 = 84, Y0 = 150;
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Nije dovoljno da red sadrži broj, mora ceo da bude broj", height: 330, fromLeft: true,
    lead: "U fajlu je po jedan telefonski broj u redu. Ispiši samo redove u obliku <code>xxx-xxx-xxxx</code> ili <code>(xxx) xxx-xxxx</code>, gde je <code>x</code> cifra.",
    article: [
      ["Zadatak svojim rečima", `
        <p>Fajl se zove ${code("file.txt")}. Svaki red je jedan pokušaj da se zapiše broj telefona. Dozvoljena su tačno dva oblika, a razmak posle zatvorene zagrade je deo drugog. Ispravni redovi se ispisuju nepromenjeni, istim redom kao u fajlu. Koliko se sećamo teksta, razmaka na početku i na kraju reda u testovima nema.</p>`],
      ["Ključno zapažanje", `
        <p>Ima dva pitanja koja lako zamenimo jedno drugim:</p>
        <ul><li><b>Sadrži li red ispravan broj?</b> Da, i ${code("123-456-78901")} ga sadrži: prvih dvanaest znakova je ispravno.</li>
        <li><b>Da li je red ispravan broj?</b> Ne, jer ima jednu cifru viška.</li></ul>
        <p>Zadatak pita drugo. Alati za pretragu teksta podrazumevano odgovaraju na prvo, i zbog toga je ovo najčešća greška.</p>`],
      ["Prvo loše mesto je dovoljno", `
        <p>Red se čita sleva nadesno. U svakom trenutku se zna šta sme da dođe: na početku cifra ili zagrada, posle tri cifre crtica, i tako dalje. Čim stigne nešto drugo, red je neispravan i ostatak ne mora da se gleda. Nikad ne treba vraćanje unazad. Zato i izabrano rešenje može da radi kao ${concept("konacni-automat", "konačni automat")}.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Bez sidara</b> ${code("^")} i ${code("$")}: prolaze i redovi koji broj samo sadrže.</li>
        <li><b>Obična zagrada u obrascu.</b> ${code("(")} tamo znači „početak grupe“, a ne znak iz teksta.</li>
        <li><b>Zaboravljen razmak.</b> ${code("(123)456-7890")} nije ispravan oblik.</li></ul>`],
      ["Kako se ovde proverava", `
        <p>Sve tri skripte su pokrenute u bash-u 5.2, sa GNU grep 3.8 i mawk 1.3.4, nad primerima sa stranice i nad slučajnim fajlovima, a izlaz je upoređen sa animacijom. Tekst zadatka je napisan po sećanju i na LeetCode nije poslato ništa. Vreme nije mereno.</p>`],
    ],
    frames({ lines }) {
      if (!lines.length) return EMPTY;
      const runs = lines.map(walk), hits = lines.map(inside), good = lines.filter((_, i) => runs[i].ok), fake = lines.map((_, i) => i).filter((i) => hits[i] && !runs[i].ok), bad = lines.map((_, i) => i).filter((i) => !runs[i].ok);
      const base = { lines, runs, hits, fake };
      const f = [{ ...base, step: 0, say: `Gore su dva dozvoljena oblika, a dole fajl, znak po znak. Nula u obliku znači „bilo koja cifra“, a znak ␣ je razmak. I on mora da bude na svom mestu.` }];
      f.push({ ...base, step: 1, say: hits.some(Boolean) ? `Prva pomisao je da se potraži red koji <b>sadrži</b> takav broj. To ispunjava ${rowsWord(hits.filter(Boolean).length)}: obojen je deo koji se poklapa.` : "Nijedan red čak ni ne sadrži ispravan broj, pa će i izlaz biti prazan." });
      if (fake.length) f.push({ ...base, step: 2, say: `Ali ${fake.length > 1 ? "među njima su i redovi" : "među njima je i red"} ${list(fake.map((i) => quote(lines[i])))}. Uz ispravan deo tu ima i znakova viška, pa red kao celina nije broj. „Sadrži“ i „jeste“ su dva pitanja.` });
      const b = bad[0];
      f.push({ ...base, step: 3, say: bad.length ? `Zato se red čita od početka do kraja, i traži se <b>prvo mesto koje ne odgovara</b>. Kod ${quote(lines[b])} je to ${runs[b].at < lines[b].length ? `${runs[b].at + 1}. znak, ${code(esc(visible(lines[b][runs[b].at])))}` : "kraj reda, koji je došao prerano"}. Na tom mestu se očekuje ${wanted(runs[b].states.at(-1))}. Ostatak ne mora ni da se gleda.` : "Kad se redovi čitaju od početka do kraja, nigde nema mesta koje ne odgovara: svaki red je ceo broj." });
      f.push({ ...base, step: 4, good, answer: good, say: good.length ? `Ostaju redovi koji su od prvog do poslednjeg znaka jedan od dva oblika: ${list(good.map(quote))}.` : "Nijedan red nije ceo ispravan, pa je izlaz prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { lines, runs, hits, step, fake } = f;
      const m = SHAPES.flatMap((s, k) => [label(`s${k}`, 16, 47 + k * 32, `oblik ${k + 1}`), ...chars(`sh${k}`, X0, 30 + k * 32, s, () => "seen")]);
      m.push(label("ft", 16, Y0 - 16, "file.txt"));
      lines.forEach((l, i) => {
        const y = Y0 + i * 28, { at, ok } = runs[i], hit = hits[i], inHit = (k) => hit && k >= hit.from && k < hit.from + hit.len;
        m.push(label(`n${i}`, 16, y + 17, `red ${i + 1}`));
        if (l === "") m.push(label(`e${i}`, X0, y + 17, "(prazan red)"));
        m.push(...chars(`c${i}`, X0, y, l, (k) => (step === 0 ? "idle" : step === 1 ? (inHit(k) ? "active" : hit ? "idle" : "dim") : step === 2 ? (!fake.includes(i) ? "dim" : inHit(k) ? "active" : "compare") : step === 3 ? (k < at ? "seen" : k === at ? "compare" : "dim") : ok ? "found" : "dim")));
        if (step === 3 && !ok && at === l.length && l !== "") m.push(mark.cell(`k${i}`, X0 + l.length * 24, y, 22, 24, "?", { size: 13, state: "compare" }));
        const note = step === 1 ? (hit ? "sadrži broj" : "ne sadrži") : step === 2 ? (fake.includes(i) ? "ima i viška" : "") : step === 3 ? (ok ? "ceo je broj" : at < l.length ? `staje na ${at + 1}. znaku` : "prerano se završava") : step === 4 ? (ok ? "ispisuje se" : "") : "";
        if (note) m.push(mark.text(`v${i}`, 520, y + 17, note, { size: 14, cls: ok && step >= 3 ? "strong" : undefined }));
      });
      return m;
    },
  };

  // ---------- 1. grep ----------
  // Dve grane se razdvajaju na početku i sastaju u M0; dalje je put zajednički.
  const SY = 170, SPOT = { S: [24, SY], D1: [99, SY - 46], D2: [174, SY - 46], D3: [249, SY - 46], ...Object.fromEntries([1, 2, 3, 4, 5].map((k) => [`P${k}`, [24 + 50 * k, SY + 46]])), ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [`M${k}`, [324 + 50 * k, SY]])) };
  const EDGES = Object.entries(NEXT).flatMap(([a, ts]) => ts.map(([c, b]) => [a, b, c]));
  function machine(visited, now, verdict) {
    const R = 14, used = new Set(visited.slice(1).map((s, i) => `${visited[i]}>${s}`)), m = [];
    for (const [a, b, c] of EDGES) {
      const [x1, y1] = SPOT[a], [x2, y2] = SPOT[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, on = used.has(`${a}>${b}`);
      m.push(mark.link(`l${a}${b}`, x1 + ux * (R + 1), y1 + uy * (R + 1), x2 - ux * (R + 2), y2 - uy * (R + 2), { arrow: true, state: on ? "seen" : "idle" }));
      const flat = y1 === y2, side = !flat && x1 < 150 ? -1 : 1;
      m.push(mark.text(`w${a}${b}`, (x1 + x2) / 2 + (flat ? 0 : side * 11), (y1 + y2) / 2 + (flat ? -7 : y2 > y1 === x1 < 150 ? 10 : -5), c === "0" ? "c" : visible(c), { anchor: "middle", size: 13, onWire: true }));
    }
    for (const [s, [x, y]] of Object.entries(SPOT)) m.push(mark.cell(`q${s}`, x - R, y - R, 2 * R, 2 * R, s === "S" ? "^" : s === "M8" ? "$" : "", { round: true, size: 14, state: s === now ? verdict ?? "active" : visited.includes(s) ? "seen" : "idle" }));
    return m;
  }
  const grep = {
    id: "grep", tab: "1. grep -E", name: "grep -E", file: "grep_ere", best: true, technique: ["Regular expressions", "Finite automaton"],
    title: "Obrazac je automat koji guta znak po znak", height: 440, fromLeft: true, time: "O(n · L)", space: "O(L)",
    lead: "Krug je stanje, a strelica znak koji sme da dođe. <code>c</code> je bilo koja cifra. Red prolazi samo ako se u poslednji krug stigne baš kad se red završi.",
    pro: "Jedna naredba napravljena baš za ovo; svaki znak se pogleda najviše jednom, a prvi pogrešan odmah završi red", con: "Obrazac je gust: jedno zaboravljeno sidro ili kosa crta promeni značenje, bez ikakve poruke",
    why: [["Prednost", "Ceo uslov je na jednom mestu, a novi oblik broja je još jedna grana u zagradama."], ["Mana", "Greška u obrascu ne prijavljuje ništa, samo ispiše pogrešne redove."]],
    article: [
      ["Ideja", `
        <p>${concept("regularni-izrazi", "Regularni izraz")} opisuje kako tekst izgleda, a ${code("grep")} ispisuje redove koji tome odgovaraju. Oba oblika se završavaju isto, sa ${code("[0-9]{3}-[0-9]{4}")}, pa se razlikuje samo početak: ${code("[0-9]{3}-")} ili ${code("\\([0-9]{3}\\) ")}. Između njih je znak ${code("|")}, „ili“.</p>`],
      ["Obrazac, deo po deo", `
        <table><thead><tr><th>deo</th><th>šta znači</th></tr></thead><tbody>
        <tr><td>${code("^")}</td><td>ovde je početak reda</td></tr>
        <tr><td>${code("( ... | ... )")}</td><td>grupa: jedan od dva početka</td></tr>
        <tr><td>${code("[0-9]{3}")}</td><td>tačno tri cifre</td></tr>
        <tr><td>${code("\\(")} i ${code("\\)")}</td><td>prave zagrade, kao znakovi u tekstu</td></tr>
        <tr><td>razmak posle ${code("\\)")}</td><td>običan razmak, obavezan</td></tr>
        <tr><td>${code("$")}</td><td>ovde je kraj reda</td></tr></tbody></table>`],
      ["Zašto je tačno", `
        <p>Automat ima strelicu samo za ono što sme da dođe. Do kruga ${code("$")} vode tačno dva puta, jedan za svaki oblik, i svaki troši tačno onoliko znakova koliko oblik ima. Zato red koji tamo stigne, i pri tome nema više nijedan znak, mora da bude jedan od ta dva oblika. I obrnuto, ispravan red uvek ima strelicu za svaki svoj znak.</p>
        <p>Ovde iz svakog kruga za dati znak vodi najviše jedna strelica, pa nema pogađanja: prvi znak već odlučuje između gornje i donje grane.</p>`],
      ["Složenost", `
        <p>Za n redova dužine najviše L to je O(n · L). Ali ni najduži red ne košta mnogo: kako je obrazac vezan za početak, posle najviše petnaest znakova se zna ishod. Ceo red mora ipak da se pročita, da bi se našao sledeći. Memorija je jedan red.</p>`],
      ["Zamke", `
        <ul><li><b>Bez ${code("^")} i ${code("$")}</b> prolaze i ${code("123-456-78901")} i ${code("1234-567-8901")}. Umesto oba sidra može i opcija: ${code("grep -xE")} traži da se poklopi ceo red.</li>
        <li><b>${code("(")} bez kose crte.</b> ${code("([0-9]{3}) ")} je samo grupa, pa obrazac prima ${code("123 456-7890")}, a odbija ${code("(123) 456-7890")}. Greške nema, samo je rezultat naopak.</li>
        <li><b>${code("|")} bez grupe.</b> ${code("^A-|\\(A\\) B$")} se deli na ${code("^A-")} i ${code("\\(A\\) B$")}. Tada prolazi i ${code("123-x")}, jer svako sidro važi samo za svoju polovinu.</li>
        <li><b>Bez ${code("-E")}</b> važi stariji zapis, gde je sve obrnuto: ${code("(")} je običan znak, a grupa je ${code("\\(")}. Isti obrazac tada ne nađe ništa.</li>
        <li><b>${code("\\d")}</b> za cifru ${code("grep -E")} ne poznaje. Radi tek sa ${code("grep -P")}, koga nema svuda.</li></ul>`],
      ["Kad je fajl došao sa Windows-a", `
        <p>Tamo se red završava sa dva znaka, ${code("\\r\\n")}. Za ${code("grep")} je ${code("\\r")} poslednji znak reda, pa ispred ${code("$")} stoji nešto što obrazac ne očekuje i nijedan red ne prođe, a na ekranu sve izgleda ispravno. Lek je ${code("tr -d '\\r'")} pre provere.</p>`],
    ],
    frames({ lines }) {
      const hl = ["grep -E"];
      if (!lines.length) return EMPTY.map((f) => ({ ...f, hl }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ lines, visited: [], now: "S", hl, say: `Grep od obrasca napravi ovakvu mrežu. Iz kruga ${code("^")} vode dve strelice: cifra u gornju granu, zagrada u donju. Grane se sastaju, jer je ostatak broja isti.` }], out = [];
      lines.forEach((l, r) => {
        const w = walk(l), first = r === 0;
        // Prvi red ide znak po znak; kasnije se uzastopne cifre gutaju u jednom koraku.
        for (let i = 0; i < w.at;) {
          let j = i + 1;
          if (!first && digit(l[i])) while (j < w.at && digit(l[j])) j++;
          const piece = l.slice(i, j), to = w.states[j], joined = to === "M0", up = to[0] === "D";
          const say = i === 0 ? `${first ? "Prvi red" : `Red ${r + 1}`}, ${quote(l)}. ${piece === "(" ? once("paren", `Počinje zagradom, pa ide donjom granom. U obrascu je to ${code("\\(")}, znak iz teksta.`, "Opet zagrada, dakle donja grana.") : once("dash", "Prvi znak je cifra, pa se ide gornjom granom. Zagrada više nije moguća.", `${up ? "Cifre" : "Početak"}, pa opet gornja grana.`)}`
            : joined ? (piece === " " ? "Razmak posle zagrade je obavezan. Ovde se grane sastaju." : once("join", "Posle tri cifre dolazi crtica. Ovde se grane sastaju, i dalje je svejedno kojim se putem došlo.", "Crtica, i opet smo na zajedničkom putu."))
              : to === "M8" ? once("last", `${piece.length > 1 ? "Još četiri cifre" : `Cifra ${piece}`}, i to je krug ${code("$")}. Odavde nema nijedne strelice, pa mora da dođe kraj reda.`, `Cifre ${piece}, i stiže se u krug ${code("$")}.`)
                : piece.length > 1 ? `Cifre ${piece}: ${piece.length} strelice sa oznakom c.` : piece === "-" ? "Crtica, baš gde je treba." : piece === ")" ? "Zatvorena zagrada, baš gde je treba." : once("digit", `Cifra ${piece}: za strelicu nije važno koja je, samo da jeste cifra.`, `Cifra ${piece}, korak dalje.`);
          f.push({ lines, r, from: i, to: j, visited: w.states.slice(0, j + 1), now: to, out: [...out], hl, say });
          i = j;
        }
        const s = w.states.at(-1), c = l[w.at];
        if (w.ok) out.push(r);
        f.push({ lines, r, from: w.at, to: w.at, visited: w.states, now: s, verdict: w.ok ? "found" : "compare", out: [...out], hl,
          say: w.ok ? once("ok", `Red se završio, a automat je u krugu ${code("$")}. Oba uslova su ispunjena, pa se red ispisuje.`, `Kraj reda u krugu ${code("$")}: ispisuje se.`)
            : c === undefined ? `${l === "" ? `Red ${r + 1} je prazan` : "Red se završio"}, a automat još nije u krugu ${code("$")}; očekuje se ${wanted(s)}. Red ne prolazi.`
              : s === "M8" ? `Broj je ceo, ali u redu ima još: ${code(esc(visible(c)))}. Iz kruga ${code("$")} nema strelice, pa red ne prolazi. Baš to radi sidro ${code("$")}.`
                : `${w.at === 0 ? `Red ${r + 1}, ${quote(l)}. ` : ""}Došao je znak ${code(esc(visible(c)))}, a očekuje se ${wanted(s)}. Takve strelice nema, pa je red odmah odbijen.` });
      });
      const loose = lines.map((_, i) => i).filter((i) => inside(lines[i])), extra = loose.filter((i) => !out.includes(i)), answer = out.map((i) => lines[i]);
      f.push({ lines, visited: [], now: null, out, loose, hl, say: extra.length ? `A bez ${code("^")} i ${code("$")}? Grep bi smeo da krene od bilo kog znaka i da stane čim stigne u poslednji krug. Prošlo bi i ${list(extra.map((i) => quote(lines[i])))}.` : `Bez ${code("^")} i ${code("$")} bi grep smeo da krene od bilo kog znaka i da stane pre kraja reda. U ovom fajlu to slučajno daje isti izlaz.` });
      f.push({ lines, visited: [], now: null, out, answer, hl, say: answer.length ? `Izlaz je ${rowsWord(answer.length)}, istim redom kao u fajlu. Nijedan red nije čitan dvaput.` : "Nijedan red nije stigao do kraja automata, pa je izlaz prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { lines, r, out = [] } = f, m = [label("lt", 16, 28, r == null ? "red koji se čita" : `red ${r + 1}`)];
      if (r != null) {
        m.push(...chars("c", 16, 38, lines[r], (i) => (i < f.from ? "seen" : i < f.to ? "active" : i === f.from && f.verdict === "compare" ? "compare" : f.verdict === "compare" ? "dim" : "idle")));
        if (f.verdict) m.push(mark.cell("kraj", 16 + lines[r].length * 24 + 8, 38, 92, 24, f.verdict === "found" ? "prolazi" : "ne prolazi", { size: 13, state: f.verdict }));
      }
      m.push(label("leg", 600, 28, "c = cifra, ␣ = razmak"), ...machine(f.visited, f.now, f.verdict));
      m.push(...column("in", 16, 262, 160, "file.txt", asList(lines), (x, i) => (i === r ? "active" : f.answer || r == null ? "idle" : i < r ? "seen" : "idle")));
      m.push(...column("out", 290, 262, 160, "izlaz", out.map((i) => ({ id: i, t: lines[i] })), (x) => (f.answer || x.id === r ? "found" : "seen")));
      if (f.loose) m.push(...column("lo", 560, 262, 160, "bez ^ i $", f.loose.map((i) => ({ id: i, t: lines[i] })), (x) => (out.includes(x.id) ? "seen" : "compare")));
      return m;
    },
  };

  // ---------- 2. oblik ----------
  const shape = {
    id: "oblik", tab: "2. Oblik reda", name: "Oblik reda u awk-u", file: "digit_shape", technique: ["awk", "Canonical form"],
    title: "Svaku cifru pretvori u nulu, pa uporedi ceo tekst", height: 250, fromLeft: true, time: "O(n · L)", space: "O(L)",
    lead: "Koje su cifre, nije važno, nego samo gde stoje. Kad se sve zamene nulom, ispravan red može da izgleda na samo dva načina.",
    pro: "Nema sidara ni kosih crta: dozvoljeni oblici stoje u skripti doslovno, onako kako izgledaju", con: "Radi samo kad je svaki deo tačno zadate dužine; „jedna ili više cifara“ ovako ne može",
    why: [["Prednost", "Poređenje dva teksta je samo po sebi poređenje celih tekstova, pa višak ne može da promakne."], ["Mana", "Prepravi svaki red do kraja, i kad se već po prvom znaku vidi da ne valja."]],
    article: [
      ["Ideja", `
        <p>Brojeva u dozvoljenom obliku ima po deset milijardi za svaki oblik, ali se razlikuju samo po ciframa. Ako se svaka cifra zameni istim znakom, svi postanu isti tekst: ${code("000-000-0000")} ili ${code("(000) 000-0000")}. To je ${concept("kanonski-oblik", "kanonski oblik")}: umesto da se proverava pravilo, uporedi se zajednički predstavnik.</p>`],
      ["Zašto baš nula", `
        <p>Znak kojim se cifra menja mora i sam da bude cifra. Da je izabrano slovo, recimo ${code("d")}, red u kom doslovno piše ${code("ddd-ddd-dddd")} bi posle zamene izgledao isto kao pravi broj i prošao bi. Nula u obliku može da nastane samo od cifre, jer se i nula menja nulom. Zato zabune nema.</p>`],
      ["Zašto je tačno", `
        <p>Zamena ne menja dužinu reda ni mesto nijednog znaka. Oblik je zato jednak ${code("000-000-0000")} tačno kad su na tim mestima cifre, na četvrtom i osmom crtica, i kad nema više ničega. Poređenje ${code("==")} gleda cele tekstove, pa je „od početka do kraja“ već u njemu.</p>`],
      ["Kako radi awk", `
        <p>${concept("awk", "awk")} za svaki red izvrši blok u vitičastim zagradama, a zatim uslov iza njega. Uslov bez radnje znači „ako je tačan, ispiši red“. Ispisuje se ${code("$0")}, dakle originalan red, i baš zato se menja kopija ${code("shape")}. Da je napisano ${code('gsub(/[0-9]/, "0")')} bez trećeg argumenta, ispisale bi se nule.</p>`],
      ["Složenost i granice", `
        <p>Svaki red se prepiše jednom: O(n · L) vremena i jedan red memorije. Za oblike promenljive dužine ovo ne pomaže. Oblik „predbroj od jedne do tri cifre“ bi tražio tri teksta, a u obrascu je to ${code("{1,3}")}.</p>
        <p>Isti postupak je koristan i kad oblici <i>nisu</i> poznati: oblik svakog reda, pa ${code("sort | uniq -c")}, pokaže kako sve ljudi upisuju telefon i koliko često.</p>`],
    ],
    frames({ lines }) {
      const G = "gsub(", C = "shape ==";
      if (!lines.length) return EMPTY.map((f) => ({ ...f, hl: [C] }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ lines, upTo: 0, out: [], hl: [C], say: "Dva dozvoljena oblika su običan tekst, napisan sa nulama. U njima nijedan znak nema posebno značenje, ni zagrada." }], out = [];
      lines.forEach((l, r) => {
        const s = shapeOf(l), k = SHAPES.indexOf(s);
        if (r === 0) f.push({ lines, r, upTo: 1, out: [], hl: [G], say: `Prvi red, ${quote(l)}: svaka cifra u kopiji postaje nula, a ostali znakovi ostaju gde su bili. Dobija se ${quote(s)}.` });
        if (k >= 0) out.push(r);
        const near = SHAPES.find((x) => x.replace(" ", "") === s || s.startsWith(x) || s.endsWith(x));
        f.push({ lines, r, k, judged: true, upTo: r + 1, out: [...out], hl: [C], say: k >= 0 ? once("ok", `Kopija je jednaka ${k ? "drugom" : "prvom"} obliku, pa se ispisuje red. I to originalan, sa svojim ciframa.`, `Red ${r + 1}: ${quote(s)} je ${k ? "drugi" : "prvi"} oblik, pa se red ispisuje.`)
          : `Red ${r + 1}: ${quote(s)} nije jednak nijednom od dva. ${near ? (s.length > near.length ? `Jedan oblik jeste deo ovog teksta, ali se porede <b>celi</b> tekstovi, pa višak smeta i bez sidra.` : "Nedostaje samo razmak, i to je dovoljno da tekstovi budu različiti.") : once("no", "Ne traži se koji znak smeta; tekstovi su ili isti ili nisu.", "")}`.trimEnd() });
      });
      const answer = out.map((i) => lines[i]);
      f.push({ lines, upTo: lines.length, out, trap: true, hl: [G], say: `Zašto nula, a ne slovo? Da se cifre menjaju slovom ${code("d")}, red u kom doslovno piše ${code("ddd-ddd-dddd")} bi izgledao kao ispravan broj. Nula u kopiji uvek potiče od cifre.` });
      f.push({ lines, upTo: lines.length, out, answer, hl: [C], say: answer.length ? `Izlaz je ${rowsWord(answer.length)}: ${list(answer.map(quote))}.` : "Nijedna kopija nije jednaka dozvoljenom obliku, pa je izlaz prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { lines, r, out } = f, Y = 30, y = (i) => Y + 21 + i * 26;
      const m = column("in", 16, Y, 150, "red", asList(lines), (_, i) => (i === r ? "active" : f.answer ? (out.includes(i) ? "found" : "dim") : i < f.upTo ? "seen" : "idle"));
      m.push(...column("sh", 196, Y, 150, "shape", asList(lines.slice(0, f.upTo).map(shapeOf)), (_, i) => (i === r ? (!f.judged ? "active" : f.k >= 0 ? "found" : "compare") : f.answer ? "dim" : "seen")));
      m.push(...column("ok", 396, Y, 150, "dozvoljeni oblici", asList(SHAPES), (_, i) => (f.judged && i === f.k ? "found" : "idle")));
      if (f.judged && f.k >= 0) m.push(mark.link("isti", 348, y(r), 393, y(f.k), { arrow: true, state: "found" }));
      if (f.trap) m.push(...column("tr", 396, 130, 150, "da je znak d", [{ id: 0, t: "ddd-ddd-dddd" }], () => "compare"), label("tn", 396, 182, "nije broj, a prošao bi"));
      m.push(...column("out", 590, Y, 150, "izlaz", out.map((i) => ({ id: i, t: lines[i] })), (x) => (f.answer || x.id === r ? "found" : "seen")));
      return m;
    },
  };

  // ---------- 3. šablon ljuske ----------
  const glob = {
    id: "sablon", tab: "3. Šablon u bash-u", name: "Petlja i case", file: "glob_loop", technique: ["Wildcard matching"],
    title: "Jedan element šablona, jedan znak", height: 330, fromLeft: true, time: "O(n · L)", space: "O(L)",
    lead: "Bash ume da poredi tekst sa šablonom i bez ijednog drugog programa. Šablon za imena fajlova uvek pokriva ceo tekst, pa sidra nema.",
    pro: "Ne pokreće nijedan program, pa može da stoji usred skripte, za proveru jedne promenljive", con: "Petlja u ljusci je spora za veliki fajl, a čitanje reda ima tri zamke koje treba znati",
    why: [["Prednost", "Za jedan podatak, na primer argument skripte, dovoljan je samo <code>case</code>."], ["Mana", "Nema „ponovi tri puta“: svaka cifra u šablonu mora da se navede."]],
    article: [
      ["Ideja", `
        <p>Isti zapis kojim se biraju fajlovi, kao u ${code("ls slika[0-9].png")}, radi i u naredbi ${code("case")}. ${code("[0-9]")} pokriva tačno jedan znak, i to cifru; običan znak pokriva samog sebe. Pošto ovde nema zvezdice, svaki element šablona uzima tačno jedan znak teksta. Više o tome: ${concept("dzokeri-u-obrascu", "džokeri u obrascu")}.</p>`],
      ["Zašto je tačno", `
        <p>${code("case")} traži da šablon pokrije ceo tekst. Dvanaest elemenata zato može da pokrije samo tekst od dvanaest znakova, i to ako svaki znak odgovara svom elementu. Pravilo je obrnuto nego kod ${code("grep")}-a: tamo se sidra dodaju da bi se tražio ceo red, a ovde bi se dodavala zvezdica da bi se dozvolio višak.</p>`],
      ["Navodnici menjaju značenje", `
        <p>U ${code('"("$d3") "$d3-$d3$d')} su zagrade i razmak pod navodnicima, pa su obični znakovi. Promenljive nisu: bash ih zameni njihovim sadržajem, pa ${code("[0-9]")} ostaje šablon. Da su i one pod navodnicima, tražio bi se tekst u kom doslovno piše ${code("[0-9]")}.</p>`],
      ["Čitanje reda: tri zamke", `
        <ul><li><b>Bez ${code("IFS=")}</b> naredba ${code("read")} odseče razmake sa oba kraja. Red sa razmakom na kraju bi se tako „popravio“ i prošao.</li>
        <li><b>Bez ${code("-r")}</b> obrnuta kosa crta nestaje iz teksta.</li>
        <li><b>Poslednji red bez znaka za novi red.</b> ${code("read")} ga upiše u ${code("line")}, ali javi kraj fajla, pa bi petlja stala pre nego što ga proveri. Zato je tu ${code("|| [[ -n $line ]]")}.</li></ul>`],
      ["Zašto LC_ALL=C", `
        <p>Opseg ${code("[0-9]")} zavisi od podešavanja jezika. Provereno ovde: sa ${code("en_US.UTF-8")} bash u taj opseg uvrsti i arapsku cifru ${code("٣")}, a sa ${code("C")} samo deset običnih.</p>`],
      ["Složenost", `
        <p>Svaki znak se uporedi najviše jednom po šablonu, pa je to O(n · L), uz jedan red u memoriji. Red veličine je isti kao kod ${code("grep")}-a, ali ovde svaki red prolazi kroz tumač bash-a. Koliko je to sporije, nije mereno.</p>`],
    ],
    frames({ lines }) {
      const R = "while IFS=", P = "$d3-$d3-$d3$d |";
      if (!lines.length) return EMPTY.map((f) => ({ ...f, hl: [R] }));
      const told = {}, once = (k, long, short) => { const t = told[k] ? short : long; told[k] = true; return t; };
      const f = [{ lines, out: [], hl: ["d='[0-9]'", P], say: "Šablon se piše element po element, i svaki pokriva tačno jedan znak. Prvi oblik ih ima dvanaest, a drugi četrnaest." }], out = [];
      const first = (s, l) => { for (let i = 0; i < Math.max(s.length, l.length); i++) if (i >= l.length || i >= s.length || !fits(s[i], l[i])) return i; return -1; };
      lines.forEach((l, r) => {
        const stop = SHAPES.map((s) => first(s, l)), k = stop.indexOf(-1);
        if (k >= 0) out.push(r);
        const best = stop[1] > stop[0] ? 1 : 0, at = stop[best], s = SHAPES[best];
        f.push({ lines, r, stop, k, out: [...out], hl: k >= 0 ? [P, "printf"] : [P], say: k >= 0 ? `Red ${r + 1}, ${quote(l)}: ${once("ok", `${k ? "drugi" : "prvi"} šablon pokriva svaki znak, i nijedan ne ostaje. Red se ispisuje.`, `pokriva ga ${k ? "drugi" : "prvi"} šablon, i to ceo.`)}${k ? " Prvi šablon je pao već na zagradi." : ""}`
          : `Red ${r + 1}, ${quote(l)}: ${at >= s.length ? `svih ${s.length} elemenata je potrošeno, a u tekstu ima još znakova. Šablon mora da pokrije <b>ceo</b> tekst, pa red ne prolazi.` : at >= l.length ? `tekst je gotov, a u šablonu je ostalo još elemenata. Red ne prolazi.` : `${best ? "drugi" : "prvi"} šablon stigne do ${at + 1}. znaka. Tu se očekuje ${WANTS[s[at]]}, a stoji ${code(esc(visible(l[at])))}.`}` });
      });
      const answer = out.map((i) => lines[i]);
      f.push({ lines, out, answer, hl: ["done < file.txt"], say: answer.length ? `Kraj fajla, pa i kraj petlje. ${noun(answer.length, "Ispisan", "Ispisana", "Ispisano")} ${noun(answer.length, "je", "su", "je")} ${rowsWord(answer.length)}, redom kao u fajlu.` : "Kraj fajla. Nijedan red nije pokriven nijednim šablonom, pa je izlaz prazan." });
      return f;
    },
    draw(f) {
      if (f.blank) return drawEmpty(f);
      const { lines, r, out } = f, l = r == null ? "" : lines[r], X = 100;
      const m = [label("lt", 16, 43, r == null ? "red" : `red ${r + 1}`), ...chars("c", X, 26, l, (i) => (f.k >= 0 ? "found" : "active"))];
      SHAPES.forEach((s, k) => {
        const y = 64 + k * 34, at = f.stop?.[k];
        m.push(label(`st${k}`, 16, y + 17, `šablon ${k + 1}`), ...chars(`s${k}`, X, y, s.replaceAll("0", "c"), (i) => (r == null ? "idle" : at === -1 ? "found" : i < at ? "seen" : i === at ? "compare" : "dim")));
        if (r != null && at >= s.length) m.push(mark.cell(`v${k}`, X + s.length * 24, y, 60, 24, "višak", { size: 13, state: "compare" }));
      });
      m.push(label("leg", 520, 170, "c je [0-9], jedna cifra"));
      m.push(...column("in", 16, 160, 160, "file.txt", asList(lines), (_, i) => (i === r ? "active" : r != null && i < r ? "seen" : "idle")));
      m.push(...column("out", 290, 160, 160, "izlaz", out.map((i) => ({ id: i, t: lines[i] })), (x) => (f.answer || x.id === r ? "found" : "seen")));
      return m;
    },
  };

  LC.start({
    number: 193, title: "Valid Phone Numbers", difficulty: "Lako", url: "https://leetcode.com/problems/valid-phone-numbers/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: provera oblika teksta je gotova u svakom jeziku (regularni izraz sa sidrima), a pravi brojevi telefona traže posebnu biblioteku",
      summary: "Iz fajla ispiši redove koji su ceo telefonski broj u jednom od dva oblika. „Sadrži broj“ i „jeste broj“ su dva različita pitanja.",
      topics: ["Shell scripting", "Strings"],
      techniques: ["Regular expressions", "Finite automaton", "awk", "Canonical form", "Wildcard matching"],
      structures: ["String"],
      rust: [],
    },
    input: {
      fields: [{ id: "redovi", label: "file.txt (redovi razdvojeni sa |)", size: 78 }],
      presets: [
        { label: "Dva ispravna i tri zamke", values: { redovi: "987-123-4567 | (123) 456-7890 | 123 456 7890 | (123)456-7890 | 123-456-78901" } },
        { label: "Primer iz zadatka", values: { redovi: "987-123-4567 | 123 456 7890 | (123) 456-7890" } },
        { label: "Višak sa obe strane", values: { redovi: "1987-123-4567 | tel (123) 456-7890 | 123-456-7890x | 123-456-789" } },
        { label: "Razmak na kraju reda", values: { redovi: "123-456-7890  | 123-456-7890" } },
        { label: "Jedan ispravan red", values: { redovi: "555-555-5555" } },
        { label: "Prazan fajl", values: { redovi: "" } },
      ],
      parse({ redovi }) {
        // Oko znaka | stoji po jedan razmak koji ne pripada redu; svaki sledeći je deo reda.
        const parts = redovi.trim() === "" ? [] : redovi.split("|"), lines = parts.map((s, i) => (i ? s.replace(/^ /, "") : s)).map((s, i) => (i < parts.length - 1 ? s.replace(/ $/, "") : s));
        if (lines.length > 6) throw new Error("Za prikaz najviše 6 redova.");
        for (const l of lines) {
          if (l.length > 18) throw new Error("Red može da ima najviše 18 znakova.");
          if (/[^\x20-\x7e]/.test(l)) throw new Error("Dozvoljeni su samo obični znakovi sa tastature.");
        }
        return { lines, file: lines.map((l) => `${l}\n`).join("") };
      },
      random(rnd) {
        const pick = (a) => a[Math.floor(rnd() * a.length)], d = () => String(Math.floor(rnd() * 10));
        const line = () => {
          let s = pick(SHAPES).replace(/0/g, d);
          if (rnd() < 0.6) { const i = Math.floor(rnd() * (s.length + 1)), how = rnd(); s = how < 0.35 ? s.slice(0, i) + s.slice(i + 1) : how < 0.7 ? s.slice(0, i) + pick(["-", " ", "(", ")", "x", d(), "\\"]) + s.slice(i) : s.slice(0, i) + pick(["-", " ", "d", d()]) + s.slice(i + 1); }
          return rnd() < 0.05 ? "" : s;
        };
        const lines = Array.from({ length: Math.floor(rnd() * 7) }, line);
        return { lines, file: lines.map((l) => `${l}\n`).join("") };
      },
      // Nezavisno od scena: JavaScript regularni izraz.
      valid: ({ lines }, answer) => JSON.stringify(answer) === JSON.stringify(lines.filter((l) => /^(?:\(\d{3}\) |\d{3}-)\d{3}-\d{4}$/.test(l))),
    },
    sh: { file: "file.txt", ordered: true },
    scenes: [task, grep, shape, glob],
    compare: {
      verdictTitle: "Izabrano: grep -E sa sidrima",
      verdict: () => `<p>Sve tri skripte ispisuju isto, i sve imaju istu složenost. ${code("grep -E")} je izabran jer mu je filtriranje redova jedini posao: cela skripta je jedan obrazac.</p>
        <ul><li><b>Prema obliku u awk-u:</b> odustaje na prvom lošem znaku, a awk prepravi ceo red pa tek onda poredi.</li>
        <li><b>Prema petlji u bash-u:</b> nema čitanja reda po red u ljusci, pa ni zamki sa razmacima i poslednjim redom.</li>
        <li><b>Gde izabrano gubi:</b> najlakše se pogrešno napiše. U awk-u oblici stoje doslovno, i tamo ne može da se zaboravi ni sidro ni kosa crta.</li>
        <li><b>Vreme nije mereno</b>, pa se o brzini ništa i ne tvrdi.</li></ul>`,
      article: [
        ["Razlike na jednom mestu", `
          <table><thead><tr><th></th><th>grep -E</th><th>oblik u awk-u</th><th>case u bash-u</th></tr></thead><tbody>
          <tr><td>ceo red</td><td>mora da se traži: ${code("^")} i ${code("$")}</td><td>sam od sebe (${code("==")})</td><td>sam od sebe</td></tr>
          <tr><td>zagrada kao znak</td><td>${code("\\(")}</td><td>${code("(")}</td><td>${code('"("')}</td></tr>
          <tr><td>„tri cifre“</td><td>${code("[0-9]{3}")}</td><td>${code("000")}</td><td>${code("[0-9]")} triput</td></tr>
          <tr><td>„jedna do tri cifre“</td><td>${code("[0-9]{1,3}")}</td><td>tri teksta</td><td>tri šablona</td></tr>
          <tr><td>pokreće program</td><td>da</td><td>da</td><td>ne</td></tr>
          <tr><td>poslednji red bez novog reda</td><td>radi</td><td>radi</td><td>traži dodatak</td></tr></tbody></table>`],
        ["Ista greška, drugačiji izgled", `
          <p>Kod obrasca se višak propusti kad se nešto <i>zaboravi</i> (sidro). Kod šablona se propusti kad se nešto <i>doda</i> (zvezdica). Bezbednije je ono gde greška traži dodatno kucanje, ali obrazac ume mnogo više. Zato uz svaki obrazac treba proveriti bar jedan red koji je ispravan i još nešto preko toga.</p>`],
        ["Kako se obrazac proverava", `
          <p>Najkorisniji su redovi koji se od ispravnog razlikuju za jedan znak: znak viška na početku, na kraju, bez razmaka posle zagrade, sa kosom crtom umesto crtice. Nasumičan tekst skoro svaki obrazac odbije, pa ne govori ništa. Ovde su tako pravljeni i slučajni fajlovi za proveru: ispravan broj, pa jedna izmena.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>${code("sed -nE '/obrazac/p'")} i ${code("awk '/obrazac/'")}.</b> Isti obrazac u drugom programu. U starijem mawk-u (1.3.4 iz 2020, kakav je ovde) postoji i dodatna zamka: ${code("{3}")} ne znači ponavljanje, nego doslovno taj tekst, pa ne prođe nijedan red.</li>
          <li><b>${code("grep -P")} sa ${code("\\d")}.</b> Kraće, ali opcija ne postoji u svakom ${code("grep")}-u.</li>
          <li><b>${code("[[ $line =~ obrazac ]]")}.</b> Regularni izraz u samom bash-u. I njemu trebaju sidra, pa spaja zamke prvog i trećeg rešenja.</li>
          <li><b>Dve naredbe ${code("grep")}, za svaki oblik po jedna.</b> Svaka je ispravna, ali se time izgubi redosled iz fajla. Ispravno je dva puta ${code("-e")} u istoj naredbi.</li></ul>`],
      ],
    },
  });
})();
