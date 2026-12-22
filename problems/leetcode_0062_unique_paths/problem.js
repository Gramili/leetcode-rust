// Unique Paths: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 46, P = 50, Y = 40, H = 392, OY = 322;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const paths = (n) => `${n} ${plural(n, "put", "puta", "puteva")}`;
  const steps = (n) => `${n} ${plural(n, "korak", "koraka", "koraka")}`;
  const spot = (r, c) => `(${r}, ${c})`;

  /** Svi putevi kao nizovi polja; prvo nadole, kao u rešenjima. */
  function allPaths(m, n) {
    const out = [], walk = (r, c, way) => {
      const here = [...way, [r, c]];
      if (r === m - 1 && c === n - 1) return out.push(here);
      if (r + 1 < m) walk(r + 1, c, here);
      if (c + 1 < n) walk(r, c + 1, here);
    };
    walk(0, 0, []);
    return out;
  }
  /** C(a, b) preko faktorijela, nezavisno od scena. */
  const choose = (a, b) => { let x = 1n, y = 1n; for (let i = 1; i <= b; i++) { x *= BigInt(a - b + i); y *= BigInt(i); } return Number(x / y); };

  // ---------- zajedničko crtanje ----------
  const left = (n) => C - (n * P - (P - S)) / 2;
  /** Tabela m x n; look(r, c) vraća { text, state }. */
  function table(m, n, look) {
    const x0 = left(n), out = [];
    for (let c = 0; c < n; c++) out.push(mark.text("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", cls: "label", size: 13 }));
    for (let r = 0; r < m; r++) {
      out.push(mark.text("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", cls: "label", size: 13 }));
      for (let c = 0; c < n; c++) {
        const { text = "", state = "idle" } = look(r, c);
        out.push(mark.cell(`v${r},${c}`, x0 + c * P, Y + r * P, S, S, text, { state, size: String(text).length > 2 ? 15 : 18 }));
      }
    }
    return out;
  }
  const note = (key, y, t) => mark.text(key, 20, y, t, { cls: "label", size: 15 });
  const line = (t, o = {}) => mark.text("line", C, OY + 48, t, { anchor: "middle", size: 17, ...o });
  /** Put kao niz koraka, polje po polje. */
  const arrows = (way) => way.slice(1).map(([r], i) => (r > way[i][0] ? "↓" : "→"));
  const strip = (way, o = {}) => {
    const a = arrows(way), w = 38, x0 = C - (a.length * w - 4) / 2;
    return a.map((t, i) => mark.cell("s" + i, x0 + i * w, OY - 22, 34, 34, t, { state: t === "↓" ? "compare" : "seen", size: 18, ...o }));
  };

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko različitih puteva vodi do cilja", height: H,
    lead: "Robot stoji u gornjem levom uglu tabele sa m redova i n kolona. Ume da ide samo udesno i nadole. Na koliko različitih načina može da stigne u donji desni ugao?",
    frames({ m, n }) {
      const all = allPaths(m, n), total = all.length, f = [], pick = [...new Set([0, Math.floor(total / 2), total - 1])];
      f.push({ way: [], say: `Tabela ima m = ${m} ${plural(m, "red", "reda", "redova")} i n = ${n} ${plural(n, "kolonu", "kolone", "kolona")}. Start je gore levo, cilj dole desno.` });
      pick.forEach((k, i) => f.push({ way: all[k], say: i === 0
        ? (m + n === 2 ? "Start je ujedno i cilj. Put bez ijednog koraka se broji kao jedan." : `Jedan put: ${arrows(all[k]).join(" ")}. Ima ${steps(m + n - 2)}, od toga ${m - 1} nadole i ${n - 1} udesno.`)
        : `${i === pick.length - 1 ? "Još jedan" : "Drugi"} put: ${arrows(all[k]).join(" ")}. Opet ${m - 1} nadole i ${n - 1} udesno, samo <b>drugim redom</b>. Duži ni kraći put ne postoji, jer se nazad ne može.` }));
      f.push({ way: [], total, answer: total, say: `Ukupno ${plural(total, "postoji", "postoje", "postoji")} ${paths(total)}. Traži se samo broj, a ne i spisak, i na tome počivaju sva brza rešenja.` });
      return f;
    },
    draw: (f, { m, n }) => [...table(m, n, (r, c) => { const on = f.way.some(([a, b]) => a === r && b === c); return { text: !r && !c ? "S" : r === m - 1 && c === n - 1 ? "C" : "", state: on ? "active" : f.total && r === m - 1 && c === n - 1 ? "found" : "idle" }; }), ...strip(f.way), ...(f.total ? [line(`ukupno: ${f.total}`)] : [])],
    article: [
      ["Šta se traži", `
        <p>Broj različitih puteva od gornjeg levog do donjeg desnog polja. Dva puta su različita ako se bar u jednom koraku razlikuju. Dozvoljena su samo dva koraka: jedno polje udesno ili jedno polje nadole.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>m = 3, n = 7   ->  28
m = 3, n = 2   ->  3     → ↓ ↓    ↓ ↓ →    ↓ → ↓</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>m i n su od 1 do 100.</li>
        <li>Odgovor nije veći od 2 · 10<sup>9</sup>, pa staje u ${code("i32")}. Tabela 100 × 100 se zato ne pojavljuje: puteva kroz nju ima više nego atoma na Zemlji. Kvadratna tabela sme da bude najviše 17 × 17, a tabela sa 100 kolona najviše 7 redova.</li></ul>`],
      ["Zašto je broj puteva važan", `
        <p>Svako rešenje koje puteve <b>obilazi</b> jedan po jedan radi bar onoliko koliko ih ima. Za najveće dozvoljene odgovore to su dve milijarde. Rešenje mora da ih broji u grupama, a da ih nikad ne ispiše.</p>`],
      ["Gde se greši", `
        <ul><li><b>Broj polja nije broj koraka.</b> Kroz m redova se prolazi sa m − 1 koraka nadole. Ova razlika za jedan kvari i petlju i formulu.</li>
        <li><b>Jedan red ili jedna kolona.</b> Put je tada tačno jedan, a ne nula.</li>
        <li><b>Prelivanje.</b> Odgovor staje u ${code("i32")}, ali međurezultat u formuli ne mora.</li></ul>`],
      ["Četiri načina", `
        <ol><li>Obiđi sve puteve.</li>
        <li>Isto, ali zapamti odgovor za svako polje.</li>
        <li>Popuni tabelu od starta, a čuvaj samo jedan njen red.</li>
        <li>Primeti da je put samo izbor mesta za korake nadole, i izračunaj broj izbora formulom.</li></ol>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Na svakom polju probaj oba smera", height: H,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Broj puteva kroz tabelu je broj puteva posle koraka nadole plus broj puteva posle koraka udesno. Rekurzija to pravilo prati doslovno.",
    pro: "Četiri reda koda, direktno iz opisa", con: "Ista polja računa iznova za svaki put koji do njih vodi",
    why: [["Prednost", "Pravilo iz ovog rešenja koriste i sledeća dva."], ["Mana", "Posla ima onoliko koliko i puteva."]],
    frames({ m, n }) {
      const f = [], asked = Array.from({ length: m }, () => Array(n).fill(0));
      let calls = 0, found = 0;
      const SHOW = 12, EDGE = "if rows == 1 || cols == 1 {";
      const total = choose(m + n - 2, m - 1);
      const snap = (o) => f.push({ asked: asked.map((r) => [...r]), calls, found, ...o });
      const walk = (r, c, way) => {
        const here = [...way, [r, c]];
        asked[r][c]++; calls++;
        if (r === m - 1 || c === n - 1) {
          found++;
          const rest = [];
          for (let a = r + (c === n - 1 ? 1 : 0), b = c + (c === n - 1 ? 0 : 1); a < m && b < n; c === n - 1 ? a++ : b++) rest.push([a, b]);
          if (found <= SHOW || found === total) snap({ way: here, rest, hl: [EDGE], say: found === 1
            ? `${m === 1 || n === 1 ? "Tabela ima samo jedan red ili kolonu" : "Stiglo se do ivice, i ostala je samo jedna kolona ili jedan red"}. Dalje se ide pravo do cilja, pa je to tačno <b>jedan</b> put i funkcija vraća 1.`
            : found === total ? `Poslednji, ${found}. put. Do njega je napravljeno ${calls} ${plural(calls, "poziv", "poziva", "poziva")}.`
            : `Nov put, ${found}. po redu. ${found === 2 ? "Rekurzija se vratila jedno polje i probala drugi smer." : found === 5 ? "Primeti da se prolazi kroz ista polja kao malopre." : `Ivica na ${spot(r, c)}, vraća se 1.`}` });
          else if (found === SHOW + 1) snap({ way: [], rest: [], hl: ["down + right"], say: `Tako se nastavlja, put po put. Ostalih ${total - SHOW - 1} ${plural(total - SHOW - 1, "put je preskočen", "puta je preskočeno", "puteva je preskočeno")} u prikazu, ali ne i u računu.` });
          return;
        }
        if (f.length < 2) snap({ way: here, rest: [], hl: ["let down = paths(rows - 1, cols);"], say: `Polje ${spot(r, c)}. ${f.length ? "Opet isto pitanje, samo za manju tabelu." : "Koliko puteva vodi odavde do cilja? Prvi korak je nadole ili udesno, trećeg nema. Prvo se do kraja ispita smer nadole."}` });
        walk(r + 1, c, here);
        walk(r, c + 1, here);
      };
      walk(0, 0, []);
      const most = Math.max(...asked.flat());
      snap({ way: [], rest: [], counts: true, answer: found, hl: ["down + right"], say: `Zbir je <b>${found}</b>. Broj u polju govori koliko puta je to polje pitano. ${most > 1 ? `Jedno je pitano čak ${most} puta, a odgovor je svaki put bio isti. Ukupno ${calls} poziva za tabelu od ${m * n} polja.` : "Ovde se ništa nije ponovilo, jer je tabela mala."}` });
      return f;
    },
    draw(f, { m, n }) {
      const at = (list, r, c) => list.some(([a, b]) => a === r && b === c), last = f.way.at(-1);
      return [...table(m, n, (r, c) => ({ text: f.counts ? f.asked[r][c] || "·" : "", state: f.counts ? (f.asked[r][c] > 1 ? "compare" : "seen") : last && last[0] === r && last[1] === c ? "active" : at(f.way, r, c) ? "active" : at(f.rest, r, c) ? "found" : "idle" })),
        note("calls", 60, `poziva: ${f.calls}`), note("found", 84, `puteva: ${f.found}`), ...strip([...f.way, ...f.rest]), ...(f.counts ? [line("broj u polju: koliko puta je pitano", { cls: "label" })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Od starta postoje dva prva koraka. Svi putevi koji počinju nadole nastavljaju kroz tabelu sa jednim redom manje, a svi koji počinju udesno kroz tabelu sa jednom kolonom manje.</p>
        <pre>putevi(m, n) = putevi(m − 1, n) + putevi(m, n − 1)
putevi(1, n) = putevi(m, 1) = 1</pre>
        <p>Funkciji zato ne treba mesto u tabeli, nego samo koliko je redova i kolona ostalo.</p>`],
      ["Zašto je tačno", `
        <p>Nijedan put ne može da bude u obe grupe, jer im se prvi korak razlikuje, a nijedan nije izostavljen, jer trećeg smera nema. Broj u celini je zato običan zbir. Ovaj argument, „podeli po prvom koraku“, stoji iza svih rešenja osim poslednjeg.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ᵐ⁺ⁿ).</b> To je gornja granica: najviše dva izbora u svakom koraku. Tačnije, poziva ima dvaput više nego puteva, manje jedan. Za 10 × 10 je puteva 48.620, a poziva 97.239. Za 17 × 17 je to preko milijardu poziva.</p>
        <p><b>Memorija, O(m + n).</b> Istovremeno je otvoreno onoliko poziva koliko put ima koraka.</p>`],
      ["Gde je višak posla", `
        <p>Poslednji kadar pokazuje koliko je puta svako polje pitano. Do polja u sredini vodi mnogo puteva, i svaki od njih postavi <b>isto pitanje</b>: koliko puteva ide odavde do cilja? Odgovor ne zavisi od toga kako se dotle stiglo. To je tačno uslov pod kojim ${concept("memoizacija", "pamćenje")} pomaže.</p>`],
      ["Detalji u Rustu", `
        <p>Funkcija ${code("paths")} je napisana unutar glavne, pa se celo rešenje kopira odjednom. Unutrašnja ${code("fn")} ne vidi promenljive spoljne funkcije; ovde joj i ne trebaju, jer dobija sve kroz parametre.</p>
        <p>${code("down + right")} je poslednji izraz bez tačke-zareza, pa je to povratna vrednost. Više o samom obliku: ${concept("rekurzija", "Rekurzija")}.</p>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Svakom polju postavi pitanje samo jednom", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Ista rekurzija, ali sa tabelom odgovora. Čim je broj puteva od nekog polja do cilja poznat, upisuje se i više se ne računa.",
    pro: "Pravilo ostaje isto, dodaju se samo čitanje i upis", con: "Cela tabela u memoriji i poziv funkcije za svako polje",
    why: [["Prednost", "Broj puteva više ne utiče na vreme, samo broj polja."], ["Mana", "Za svaki sabirak se plaća poziv funkcije."]],
    frames({ m, n }) {
      const f = [], known = Array.from({ length: m }, () => Array(n).fill(0));
      let calls = 0, hits = 0, told = 0;
      const snap = (o) => f.push({ known: known.map((r) => [...r]), calls, hits, ...o });
      const walk = (r, c, open) => {
        calls++;
        if (r === m - 1 || c === n - 1) {
          if (told++ === 0) snap({ at: [r, c], open, edge: true, hl: ["if row == known.len() - 1 || col == known[0].len() - 1 {"], say: `Polje ${spot(r, c)} je na ivici. Odatle se ide samo pravo, pa je odgovor 1 i ne mora ni da se pamti.${m > 1 && n > 1 ? " Ivica se dalje neće posebno prikazivati." : ""}` });
          return 1;
        }
        if (known[r][c]) {
          hits++;
          snap({ at: [r, c], open, hit: true, hl: ["if known[row][col] != 0 {"], say: `Polje ${spot(r, c)} je već izračunato: ${known[r][c]}. ${hits === 1 ? "Gruba sila bi odavde ponovo obišla sve do cilja, a ovde se broj samo <b>pročita</b>." : "Samo se pročita."}` });
          return known[r][c];
        }
        if (f.length < 2) snap({ at: [r, c], open, hl: ["let down = paths(row + 1, col, known);"], say: f.length ? `Isto za ${spot(r, c)}: prvo nadole.` : `Počinje se od starta. Odgovor još nije poznat, pa se prvo pita polje ispod, a tek onda desno.` });
        const inside = [...open, [r, c]], down = walk(r + 1, c, inside), right = walk(r, c + 1, inside);
        known[r][c] = down + right;
        snap({ at: [r, c], open, done: true, hl: ["known[row][col] = down + right;"], say: `Za ${spot(r, c)} su poznata oba suseda: ispod ${down}, desno ${right}. Upisuje se ${down} + ${right} = <b>${down + right}</b>.` });
        return known[r][c];
      };
      const total = walk(0, 0, []);
      snap({ ok: true, answer: total, hl: ["paths(0, 0, &mut known)"], say: `Na startu piše <b>${total}</b>, i to je odgovor. Poziva je bilo ${calls}${hits ? `, a ${hits} ${plural(hits, "put je", "puta je", "puta je")} odgovor samo pročitan` : ""}.` });
      return f;
    },
    draw(f, { m, n }) {
      return [...table(m, n, (r, c) => {
        const here = f.at && f.at[0] === r && f.at[1] === c, edge = r === m - 1 || c === n - 1, v = f.known[r][c];
        return { text: v || (edge ? 1 : ""), state: here ? (f.hit ? "found" : "active") : f.ok && !r && !c ? "found" : f.open?.some(([a, b]) => a === r && b === c) ? "compare" : v ? "seen" : edge ? "dim" : "idle" };
      }), note("calls", 60, `poziva: ${f.calls}`), note("hits", 84, `pročitano: ${f.hits}`), line(f.open?.length ? "narandžasto: pozivi koji čekaju odgovor" : "", { cls: "label" })];
    },
    article: [
      ["Ideja", `
        <p>Broj puteva od polja do cilja zavisi samo od polja. Zato se pored rekurzije vodi tabela ${code("known")}, i funkcija pre računanja pogleda u nju. Ovo je ${concept("memoizacija", "memoizacija")}, odnosno ${concept("dinamicko-programiranje", "dinamičko programiranje")} odozgo nadole.</p>
        <p>Da bi imalo gde da se upiše, funkcija sada prima mesto u tabeli, a ne samo broj preostalih redova i kolona.</p>`],
      ["Zašto je tačno", `
        <p>Pravilo je isto kao u gruboj sili, a upisan broj je onaj koji bi gruba sila ponovo dobila. Ništa se u međuvremenu ne menja: tabela nema prepreka koje se pomeraju i funkcija ne zavisi od pređenog puta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako unutrašnje polje se računa jednom i pri tome postavi dva pitanja. Za 10 × 10 je to najviše 163 poziva umesto 97.239.</p>
        <p><b>Memorija, O(m · n).</b> Jedan broj po polju, i još do m + n otvorenih poziva.</p>`],
      ["Nula kao „ne znam“", `
        <p>Od svakog polja vodi bar jedan put, pa 0 nikad nije pravi odgovor. Zato sme da znači „nije računato“. Čim u tabelu uđu prepreke, kao u zadatku Unique Paths II, nula postaje sasvim običan odgovor i za „ne znam“ mora da se uzme ${code("Option")}.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela se prosleđuje kao ${code("&mut [Vec<i32>]")}, ${concept("isecak", "isečak")} redova. Unutrašnja ${code("fn")} ne vidi spoljne promenljive, pa mora kroz parametar.</li>
        <li>Pozivi za ${code("down")} i ${code("right")} su u zasebnim redovima. Svaki pozajmi tabelu dok traje, pa se pozajmice ne preklapaju.</li>
        <li>Broj redova i kolona se čita iz same tabele: ${code("known.len()")} i ${code("known[0].len()")}.</li></ul>`],
    ],
  };

  // ---------- 3. jedan red ----------
  const row = {
    id: "jedan_red", tab: "3. Jedan red", name: "Jedan red tabele", file: "one_row", title: "Saberi odozgo i sleva, red po red", height: H,
    time: "O(m · n)", space: "O(n)",
    lead: "U polje se stiže odozgo ili sleva, pa je broj puteva do njega zbir ta dva broja. Pošto treba samo red iznad, u memoriji stoji jedan red.",
    pro: "Dve petlje i jedno sabiranje; radi i kad tabela ima prepreke", con: "I dalje računa svako polje",
    why: [["Prednost", "Isti oblik koda rešava čitavu porodicu zadataka sa mrežom."], ["Mana", "Za široku tabelu radi mnogo više nego formula."]],
    frames({ m, n }) {
      const f = [], ways = Array(n).fill(1), done = [[...ways]], ADD = "ways[col] += ways[col - 1];";
      const snap = (o) => f.push({ ways: [...ways], done: done.map((r) => [...r]), ...o });
      snap({ r: 0, hl: ["let mut ways = vec![1; n as usize];"], say: `Red ${code("ways")} za početak opisuje gornji red tabele. Do svakog njegovog polja vodi jedan put: pravo udesno.` });
      for (let r = 1; r < m; r++) {
        done.push([1]);
        if (r === 1 || n === 1) snap({ r, c: 0, hl: ["for _ in 1..m {"], say: `Prelazi se na red ${r}. U ${code("ways")} je još uvek ceo red ${r - 1}. Prva kolona ostaje 1, jer se u nju stiže samo pravo nadole.` });
        for (let c = 1; c < n; c++) {
          const above = ways[c]; ways[c] += ways[c - 1]; done[r].push(ways[c]);
          snap({ r, c, hl: [ADD], say: `${spot(r, c)}: odozgo ${above}, sleva ${ways[c - 1]}, ukupno <b>${ways[c]}</b>.${r === 1 && c === 1 ? ` Broj „odozgo“ je stari sadržaj istog mesta u ${code("ways")}, a „sleva“ je upravo upisan. Zato jedan red glumi celu tabelu.` : r === 2 && c === 1 ? " Stari broj se pregazi, i više nikome ne treba." : ""}` });
        }
      }
      snap({ r: m - 1, c: n - 1, ok: true, answer: ways[n - 1], hl: ["ways[ways.len() - 1]"], say: `Poslednje polje reda je cilj: <b>${ways[n - 1]}</b>. ${m > 1 && n > 1 ? `Bilo je ${(m - 1) * (n - 1)} ${plural((m - 1) * (n - 1), "sabiranje", "sabiranja", "sabiranja")}, a u memoriji samo ${n} ${plural(n, "broj", "broja", "brojeva")}.` : "Sabiranja nije ni bilo."}` });
      return f;
    },
    draw(f, { m, n }) {
      const x0 = left(n);
      return [...table(m, n, (r, c) => {
        const v = f.done[r]?.[c] ?? "", here = r === f.r && c === f.c;
        return { text: v, state: f.ok ? (here ? "found" : "dim") : here ? "active" : c > 0 && f.c > 0 && r === f.r - 1 && c === f.c || (f.c > 0 && r === f.r && c === f.c - 1) ? "compare" : r < f.r - 1 || (r === f.r - 1 && c < f.c) ? "dim" : v === "" ? "ghost" : "seen" };
      }),
      mark.text("wl", x0 - 11, OY + 5, "ways", { anchor: "end", size: 15 }),
      ...f.ways.map((v, c) => mark.cell("w" + c, x0 + c * P, OY - 18, S, 36, v, { size: v > 99 ? 14 : 16, state: f.ok && c === n - 1 ? "found" : !f.ok && c === f.c ? "active" : f.c > 0 && c === f.c - 1 && !f.ok ? "compare" : "idle" })),
      line("u memoriji je samo red ways; bledo je već zaboravljeno", { cls: "label", size: 14 })];
    },
    article: [
      ["Ideja", `
        <p>Ovde se pitanje okreće. Ne „koliko puteva ide odavde do cilja“, nego „koliko puteva <b>stiže dovde</b>“. Poslednji korak pre polja je bio nadole ili udesno, pa je odgovor zbir broja iznad i broja levo.</p>
        <p>Polja se popunjavaju redom kojim se čita tekst. Tada su oba potrebna broja uvek gotova i rekurzija ne treba.</p>`],
      ["Od tabele do jednog reda", `
        <p>Polje zavisi samo od reda iznad i od suseda u istom redu. Sve starije je višak. Zato se čuva jedan red i prepisuje preko sebe:</p>
        <pre>pre upisa:    ways[col]     = broj iz reda iznad
              ways[col − 1] = broj iz ovog reda, upravo upisan
posle upisa:  ways[col]     = zbir</pre>
        <p>Ista ušteda se javlja u mnogim zadacima, i ima svoju stranicu: ${concept("jedan-red-tabele", "Jedan red tabele")}.</p>`],
      ["Zašto je smer važan", `
        <p>Ide se sleva nadesno, jer levi sused mora da bude <b>nov</b>. Da se ide zdesna nalevo, sabrala bi se dva broja iz gornjeg reda i rezultat bi bio pogrešan, a da program ništa ne prijavi. U nekim drugim zadacima treba upravo suprotno, na primer kod ${concept("problem-ranca", "problema ranca")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Tačno (m − 1)(n − 1) sabiranja. Za 7 × 100 je to 594.</p>
        <p><b>Memorija, O(n).</b> Jedan red. Ako je m manje od n, tabela može da se položi na stranu, jer je broj puteva isti, pa je dovoljno min(m, n) brojeva. To ovde nije urađeno, da kod ostane isti kao u zadatku sa preprekama.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![1; n as usize]")} pravi red jedinica. Dužina mora da bude ${code("usize")}, a LeetCode daje ${code("i32")}.</li>
        <li>${code("for _ in 1..m")}: broj reda se nigde ne koristi, pa umesto imena stoji donja crta.</li>
        <li>Nijedan međuzbir nije veći od konačnog odgovora, jer svaki put do nekog polja može da se produži do cilja. Zato je ${code("i32")} dovoljan u celom računu.</li></ul>`],
    ],
  };

  // ---------- 4. formula ----------
  const formula = {
    id: "formula", tab: "4. Formula", name: "Formula", file: "binomial", best: true, technique: [], title: "Put je samo izbor mesta za korake nadole", height: H,
    time: "O(min(m, n))", space: "O(1)",
    lead: "Svaki put ima isti broj koraka nadole i udesno. Razlikuje se samo kojim redom dolaze, a takvih redosleda ima C(m + n − 2, m − 1).",
    pro: "Nekoliko množenja i deljenja, bez tabele", con: "Ne radi čim tabela dobije prepreke ili cene",
    why: [["Zašto ovo", "Posao zavisi samo od kraće strane, a memorije skoro da i nema."], ["Kada ne", "Formula broji samo puteve kroz praznu tabelu. Za prepreke vidi Unique Paths II."]],
    frames({ m, n }) {
      const f = [], few = Math.min(m, n) - 1, many = Math.max(m, n) - 1, all = allPaths(m, n), total = m + n - 2;
      const FEW = "let few = (m.min(n) - 1) as u64;", MUL = "ways = ways * (many + k) / k;";
      f.push({ way: all[0], k: -1, hl: [FEW, "let many = (m.max(n) - 1) as u64;"], say: total ? `Jedan put, zapisan kao niz koraka. Svaki put ima tačno ${m - 1} ↓ i ${n - 1} →, dakle ukupno ${steps(total)}.` : "Start je i cilj. Nijedan korak ne treba, pa je put samo jedan." });
      if (all.length > 1) f.push({ way: all[Math.floor(all.length / 2)], k: -1, hl: [FEW], say: `Drugi put su isti koraci na drugim mestima. Kad se kaže <b>na kojim mestima</b> stoje ↓, sve ostalo je →, i put je potpuno određen. Pitanje postaje: na koliko načina se bira ${m - 1} od ${total} mesta?` });
      let ways = 1;
      f.push({ way: [], k: 0, ways, calc: `C(${many}, 0) = 1`, hl: ["let mut ways = 1;"], say: `${few ? `Dovoljno je birati mesta za ređu vrstu koraka, a njih je ${few}. ` : "Druge vrste koraka uopšte nema. "}Počinje se od tabele sa samo ${m <= n ? "jednim redom" : "jednom kolonom"}: kroz nju vodi 1 put.` });
      for (let k = 1; k <= few; k++) {
        const before = ways, product = ways * (many + k); ways = product / k;
        f.push({ way: [], k, ways, calc: `${before} · ${many + k} / ${k} = ${ways}`, hl: [MUL], say: `k = ${k}: ${before} · ${many + k} = ${product}, pa podeljeno sa ${k} je <b>${ways}</b>. ${k === 1 ? `To je broj puteva kroz tabelu ${m <= n ? "sa dva reda" : "sa dve kolone"}. Prvo se množi, pa deli, i zato deljenje uvek izađe bez ostatka.` : `Toliko puteva vodi kroz ${m <= n ? plural(k + 1, "prvi", "prva", "prvih") : plural(k + 1, "prvu", "prve", "prvih")} ${k + 1} ${m <= n ? plural(k + 1, "red", "reda", "redova") : plural(k + 1, "kolonu", "kolone", "kolona")}.`}` });
      }
      f.push({ way: [], k: few, ways, ok: true, calc: `C(${total}, ${few}) = ${ways}`, answer: ways, hl: ["ways as i32"], say: `Odgovor je C(${total}, ${few}) = <b>${ways}</b>. ${few ? `Trebalo je ${few} ${plural(few, "krug", "kruga", "krugova")} petlje, a nijedno polje tabele nije posećeno.` : "Petlja nije napravila nijedan krug."}` });
      return f;
    },
    draw(f, { m, n }) {
      const wide = m <= n, value = (k) => choose(Math.max(m, n) - 1 + k, k);
      return [...table(m, n, (r, c) => {
        if (f.way.length) return { state: f.way.some(([a, b]) => a === r && b === c) ? "active" : "idle" };
        const k = wide ? r : c, end = wide ? c === n - 1 : r === m - 1;
        return { text: end && k <= f.k ? value(k) : "", state: k > f.k ? "ghost" : end && k === f.k ? (f.ok ? "found" : "active") : end && k === f.k - 1 ? "compare" : "seen" };
      }), ...strip(f.way), ...(f.calc ? [mark.text("calc", C, OY + 6, f.calc, { anchor: "middle", size: 22 })] : []),
      line(f.calc ? "račun prati samo polja uz ivicu, sve do cilja" : "", { cls: "label" })];
    },
    article: [
      ["Ideja", `
        <p>Zapiši put kao niz strelica. Za tabelu 3 × 7 je to uvek 2 puta ↓ i 6 puta →, ukupno 8 znakova:</p>
        <pre>↓ → → → ↓ → → →
→ → ↓ → → → → ↓</pre>
        <p>Put je potpuno određen izborom mesta za strelice nadole. Broj izbora k mesta od ukupno a zove se ${concept("binomni-koeficijenti", "binomni koeficijent")} i piše C(a, k). Ovde je to C(8, 2) = 28.</p>`],
      ["Zašto je tačno", `
        <p>Svakom putu odgovara jedan izbor mesta, i svakom izboru jedan put: gde je mesto izabrano ide se nadole, gde nije udesno, i na kraju se uvek stigne tačno u cilj. Kad se dve grupe ovako uparuju bez ostatka, brojevi su im jednaki. To je jedini argument koji treba, i ne pominje nijedno polje tabele.</p>`],
      ["Kako se računa", `
        <p>Faktorijeli iz školske formule bi se odmah prelili: 32! ima 36 cifara. Zato se ide korak po korak:</p>
        <pre>C(many + k, k) = C(many + k − 1, k − 1) · (many + k) / k</pre>
        <p>Posle svakog koraka je u ${code("ways")} pravi binomni koeficijent, dakle ceo broj. Zato deljenje nema ostatka, pod uslovom da je <b>posle</b> množenja. Izraz ${code("(many + k) / k * ways")} bi odsekao decimale i dao pogrešan broj.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(min(m, n)).</b> Jedno množenje i jedno deljenje po koraku. Za 7 × 100 je to 6 koraka, a tabela bi imala 594 sabiranja. Za 17 × 17 je 16 koraka prema 256 sabiranja.</p>
        <p>Deljenje je ipak mnogo skuplje od sabiranja, posebno kad brojevi pređu 32 bita. Kod kvadratnih tabela je zato prednost mala ili je nema; poređenje to pokazuje.</p>
        <p><b>Memorija, O(1).</b> Tri broja.</p>`],
      ["Zamke", `
        <ul><li><b>Prelivanje.</b> Odgovor staje u ${code("i32")}, ali proizvod pre deljenja ne mora. Za 17 × 17 poslednji korak množi 300.540.195 sa 32, što je blizu 10 milijardi.</li>
        <li><b>Računanje u ${code("f64")}.</b> Često se vidi i rešenje sa decimalnim brojevima i zaokruživanjem. Za ove veličine radi, ali mora da se dokaže da greška ne pređe pola; ceo broj tu brigu nema.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("m.min(n)")} i ${code("m.max(n)")} rade na običnim brojevima, bez uvoza.</li>
        <li>${code("1..=few")} je opseg koji uključuje i kraj. Kad je ${code("few")} nula, petlja se ne izvrši nijednom.</li>
        <li>Tip promenljive ${code("ways")} nije napisan. Rust ga zaključuje iz množenja sa ${code("u64")}.</li>
        <li>${code("ways as i32")} na kraju seče na 32 bita. To je bezbedno samo zato što zadatak ograničava odgovor.</li></ul>`],
    ],
  };

  LC.start({
    number: 62, title: "Unique Paths", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-paths/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: broj puteva kroz praznu mrežu je samo formula",
      summary: "Na koliko načina se, samo udesno i nadole, stiže iz gornjeg levog u donji desni ugao tabele.",
      topics: ["Binomial coefficients", "Combinations", "Grid traversal", "Math", "Recursion"],
      techniques: ["Dynamic programming", "Brute force", "Rolling array", "Memoization", "Recursion"],
      structures: ["Matrix", "Vec"],
      rust: ["Slice"],
    },
    input: {
      fields: [{ id: "m", label: "m", size: 4 }, { id: "n", label: "n", size: 4 }],
      presets: [
        { label: "4 reda, 5 kolona", values: { m: "4", n: "5" } },
        { label: "LeetCode 1", values: { m: "3", n: "7" } },
        { label: "LeetCode 2", values: { m: "3", n: "2" } },
        { label: "Najveća za prikaz", values: { m: "5", n: "7" } },
        { label: "Jedan red", values: { m: "1", n: "6" } },
        { label: "Jedno polje", values: { m: "1", n: "1" } },
      ],
      parse(v) {
        const get = (k, top) => { const t = v[k].trim(); if (!/^\d+$/.test(t)) throw new Error(`${k}: potreban je ceo broj.`); if (+t < 1 || +t > top) throw new Error(`${k}: za prikaz treba broj od 1 do ${top}.`); return +t; };
        return { m: get("m", 5), n: get("n", 7) };
      },
      random: (rnd) => ({ m: 1 + Math.floor(rnd() * 5), n: 1 + Math.floor(rnd() * 7) }),
      valid: ({ m, n }, v) => v === choose(m + n - 2, m - 1),
    },
    scenes: [task, brute, memo, row, formula],
    compare: {
      nLabel: "broj kolona",
      layouts: [["low", "7 redova, n kolona"], ["square", "kvadratna, n × n"]],
      race: [4, 8, 12],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaka tabela je merena uspravno i položeno, pa je prikazan prosek. Veličine idu do najveće čiji odgovor staje u granicu zadatka. Gruba sila nije merena preko dva miliona puteva.",
      verdictTitle: "Izabrano: formula",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), ns = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const w = at("low", 100), q = at("square", 17), t = at("square", 12), tiny = at("square", 2), lost = Math.max(...Object.values(bench).flat().map((r) => r.binomial / r.one_row));
        return `<p>Ima najbolju složenost: posao zavisi samo od kraće strane. Za tabelu 7 × 100 traje ${ns(w.binomial)} ns, a tabela sa jednim redom ${ns(w.one_row)} ns, dakle ${x(w.one_row / w.binomial)} puta duže.</p>
        <ul><li><b>Gde prednosti nema:</b> kod kvadratnih tabela. Za 17 × 17, najveću dozvoljenu, formula traje ${ns(q.binomial)} ns, a jedan red ${ns(q.one_row)} ns. Sabiranja ima 16 puta više, ali je svako mnogo jeftinije od deljenja.${lost > 1.02 ? ` Najviše što formula igde u merenju gubi od jednog reda je ${num(Math.round((lost - 1) * 100))} %.` : ""}</li>
        <li><b>Zašto ne jedan red:</b> nikad nije osetno brži, a za duguljaste tabele mnogo zaostaje. Ipak, njega vredi zapamtiti: radi i kad u tabeli postoje prepreke ili cene, a formula ne.</li>
        <li><b>Zašto ne pamćenje:</b> ista složenost kao jedan red, ali uz poziv funkcije za svako polje. Za 17 × 17 traje ${ns(q.memo)} ns.</li>
        <li><b>Zašto ne gruba sila:</b> za 12 × 12 traje ${num(Math.round(t.brute_force / 1e4) / 100)} ms, a formula ${ns(t.binomial)} ns.${tiny.brute_force < tiny.binomial ? ` Brža je samo za 2 × 2, i to ${ns(tiny.brute_force)} prema ${ns(tiny.binomial)} ns.` : ""}</li></ul>`;
      },
      article: [
        ["Kako se rešenja nadovezuju", `
          <p>Prva tri rešenja koriste isto pravilo, „podeli po jednom koraku“, i razlikuju se samo po tome koliko puta ga primene.</p>
          <ul><li><b>Gruba sila</b> ga primeni za svaki put.</li>
          <li><b>Pamćenje</b> ga primeni jednom za svako polje.</li>
          <li><b>Jedan red</b> takođe, ali bez rekurzije i bez cele tabele.</li>
          <li><b>Formula</b> ga ne primenjuje uopšte. Ona menja pitanje: ne gleda polja, nego redosled koraka.</li></ul>`],
        ["Paskalov trougao na boku", `
          <p>Pogledaj popunjenu tabelu u rešenju sa jednim redom. Svaki broj je zbir gornjeg i levog, a tako se gradi i Paskalov trougao, samo zakrenut za 45 stepeni. Zato su dva rešenja zapravo isti brojevi: jedno ih gradi sabiranjem, a drugo skače pravo na traženi.</p>`],
        ["Složenost i stvarno vreme", `
          <p>Na grafikonu za kvadratne tabele linije formule i jednog reda se gotovo dodiruju, iako jedna raste kao n, a druga kao n². Razlog je to što n ne može da bude veliko: preko 17 odgovor više ne staje u granicu zadatka. Bolja složenost ovde ne stigne da se pokaže, a kod tabele sa 7 redova stigne.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela m × n.</b> Isti račun kao jedan red, samo sa više memorije.</li>
          <li><b>Pamćenje u mapi.</b> Ključ bi bio par brojeva. Polja su gusta i poznata unapred, pa je tabela i jednostavnija i brža.</li>
          <li><b>Ispisivanje svih puteva.</b> To traži ${concept("vracanje-unazad", "vraćanje unazad")} i vreme srazmerno broju puteva. Zadatak traži samo broj.</li>
          <li><b>Gotova tabela odgovora.</b> Moguća je, jer dozvoljenih parova nema mnogo, ali ne objašnjava ništa.</li></ul>`],
      ],
    },
  });
})();
