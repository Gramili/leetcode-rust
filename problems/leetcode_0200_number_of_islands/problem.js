// Number of Islands: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t) => `<a href="../leetcode_${n}_${dir}/index.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const fields = (n) => `${n} ${plural(n, "polje", "polja", "polja")}`;
  const isles = (n) => `${n} ${plural(n, "ostrvo", "ostrva", "ostrva")}`;
  const links = (n) => `${n} ${plural(n, "veza", "veze", "veza")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);
  const spot = ([r, c]) => `(${r}, ${c})`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const has = (list, r, c) => !!list?.some((p) => same(p, [r, c]));

  // ---------- račun, nezavisan od scena ----------
  const MAX_R = 5, MAX_C = 7;
  const isLand = (g, r, c) => g[r]?.[c] === "1";
  const landCells = (g) => g.flatMap((row, r) => row.flatMap((v, c) => (v === "1" ? [[r, c]] : [])));
  /** Veze između susednih polja kopna, svaka jednom: od polja ka gornjem i levom susedu. */
  const bonds = (g) => landCells(g).flatMap(([r, c]) => [[r - 1, c], [r, c - 1]].filter(([a, b]) => isLand(g, a, b)).map((p) => [p, [r, c]]));
  /** Grupe polja po zadatim vezama, redom prvog polja. Najmanja oznaka se širi dok se išta menja. */
  function groups(g, pairs) {
    const cells = landCells(g), label = new Map(cells.map((p, i) => [String(p), i]));
    for (let changed = true; changed;) {
      changed = false;
      for (const [a, b] of pairs) { const low = Math.min(label.get(String(a)), label.get(String(b))); for (const p of [a, b]) if (label.get(String(p)) !== low) { label.set(String(p), low); changed = true; } }
    }
    return cells.flatMap((p, i) => (label.get(String(p)) === i ? [cells.filter((q) => label.get(String(q)) === i)] : []));
  }
  const corners = (g) => landCells(g).flatMap(([r, c]) => [[r - 1, c - 1], [r - 1, c + 1]].filter(([a, b]) => isLand(g, a, b)).map((p) => [p, [r, c]]));

  // ---------- zajedničko crtanje ----------
  const S = 38, P = 50, X = 80, Y = 72, PANEL = 590;
  const at = (r, c) => [X + c * P, Y + r * P];
  /** Mreža. `look(r, c)` daje { text, state } za polje; `frame` crta i okvir od vode. */
  function grid(g, look, frame = false) {
    const rows = g.length, cols = g[0].length, out = [], off = frame ? P : 0;
    for (let c = 0; c < cols; c++) out.push(mark.text("c" + c, at(0, c)[0] + S / 2, Y - 10 - off, c, { anchor: "middle", cls: "label", size: 12 }));
    for (let r = 0; r < rows; r++) out.push(mark.text("r" + r, X - 9 - off, at(r, 0)[1] + S / 2 + 4, r, { anchor: "end", cls: "label", size: 12 }));
    if (frame) for (let r = -1; r <= rows; r++) for (let c = -1; c < cols; c++) if (r < 0 || r === rows || c < 0) out.push(mark.cell(`f${r}_${c}`, ...at(r, c), S, S, "0", { size: 13, state: "ghost" }));
    g.forEach((row, r) => row.forEach((v, c) => { const o = look(r, c); out.push(mark.cell(`g${r}_${c}`, ...at(r, c), S, S, o.text ?? v, { size: String(o.text ?? v).length > 2 ? 13 : 17, state: o.state })); }));
    return out;
  }
  /** Crtica u razmaku između dva susedna polja; kod dijagonale od ugla do ugla. */
  function bond([a, b], state) {
    const [ax, ay] = at(...a), [bx, by] = at(...b), dr = b[0] - a[0], dc = b[1] - a[1], m = S / 2, e = m - (dr && dc ? 4 : 0);
    return mark.link(`b${a}_${b}`, ax + m + dc * e, ay + m + dr * e, bx + m - dc * e, by + m - dr * e, { state });
  }
  /** Redovi teksta desno od mreže; prvi je istaknut. */
  const panel = (lines, y = 120) => lines.map((t, i) => mark.text("p" + i, PANEL, y + i * 30, t, { anchor: "middle", cls: i ? "label" : "strong", size: i ? 14 : 20 }));

  // ---------- zadatak ----------
  const LETTERS = "ABCDEFGHIJKLMNOPQR";
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta je jedno ostrvo", height: 340,
    lead: "Mreža ima polja 1 (kopno) i 0 (voda). Ostrvo je kopno povezano gore, dole, levo ili desno. Treba prebrojati ostrva.",
    frames({ g }) {
      const land = landCells(g), all = bonds(g), isle = groups(g, all), f = [], few = 5;
      const snap = (o) => f.push({ named: [], ...o });
      snap({ lines: [fields(g.length * g[0].length)], say: `Mreža ${g.length} × ${g[0].length}. ${land.length ? `Kopno je na ${land.length} ${plural(land.length, "mestu", "mesta", "mesta")}, ali koliko je to ostrva ne piše nigde: nijedno polje ne zna kom ostrvu pripada.` : "Kopna nema, pa nema ni ostrva."}` });
      snap({ draw: true, lines: [`polja kopna: ${land.length}`, `veza: ${all.length}`], say: all.length ? `Crtica spaja dva polja kopna koja se dodiruju celom stranicom. Njih je ${all.length}. Ostrvo je sve što se preko crtica može obići.` : land.length ? "Nijedna dva polja kopna se ne dodiruju stranicom, pa je svako polje ostrvo za sebe." : "Nema ni veza." });
      isle.slice(0, few).forEach((cells, i) => snap({ draw: true, named: isle.slice(0, i + 1), on: i, lines: [isles(i + 1)], say: `Ostrvo ${LETTERS[i]} ima ${fields(cells.length)}. ${cells.length === 1 ? (isle.findIndex((x) => x.length === 1) === i ? "I jedno jedino polje je ostrvo." : "Opet ostrvo od jednog polja.") : i === 0 ? `Polje ${spot(cells[0])} i polje ${spot(cells.at(-1))} su na istom ostrvu, iako se ne dodiruju: povezuju ih polja između.` : ""}` }));
      if (isle.length > few) snap({ draw: true, named: isle, lines: [isles(isle.length)], say: `Na isti način i ostala: ukupno ${isles(isle.length)}.` });
      const diag = corners(g), joined = groups(g, [...all, ...diag]);
      if (joined.length < isle.length) snap({ draw: true, diag, named: isle, lines: [isles(isle.length), `sa dijagonalama bi bilo ${joined.length}`], say: `<b>Dodir uglom nije veza.</b> Kad bi se računale i dijagonale, ostrva bi bilo ${joined.length}. Na ovo se najlakše pogreši na oko, a i u kodu, ako se u susede ubaci svih osam polja okolo.` });
      const kept = [], extra = [];
      for (const b of all) (groups(g, [...kept, b]).length < groups(g, kept).length ? kept : extra).push(b);
      if (land.length) snap({ draw: true, extra, named: isle, lines: [`${land.length} − ${all.length} = ${land.length - all.length}`, extra.length ? `a ostrva je ${isle.length}` : "toliko je i ostrva"], say: extra.length ? `Može li bez obilaska: polja minus veze? Ovde je to ${land.length} − ${all.length} = ${land.length - all.length}, a ostrva je ${isle.length}. ${extra.length === 1 ? "Istaknuta veza" : "Istaknute veze"} zatvara${extra.length === 1 ? "" : "ju"} krug: spaja${extra.length === 1 ? "" : "ju"} polja koja su <b>već bila povezana</b>. Računa se samo veza koja spoji dva različita ostrva.` : `Ovde nijedna veza ne zatvara krug, pa polja minus veze daje tačno ${isle.length}. Već kvadrat 2 × 2 to kvari: četiri polja i četiri veze, a jedno ostrvo.` });
      snap({ done: true, draw: true, named: isle, answer: isle.length, lines: [`odgovor: ${isle.length}`], say: `Odgovor je ${isle.length}. Sva rešenja rade jedno od dva: ili svako ostrvo obiđu čim naiđu na njegovo prvo polje, ili broje samo veze koje zaista nešto spoje.` });
      return f;
    },
    draw(f, { g }) {
      const name = (r, c) => f.named.findIndex((cells) => has(cells, r, c));
      return [...(f.draw ? bonds(g).map((b) => bond(b, f.extra?.some((x) => String(x) === String(b)) ? "active" : "seen")) : []), ...(f.diag ?? []).map((b) => bond(b, "active")),
        ...grid(g, (r, c) => { if (g[r][c] !== "1") return { state: "dim" }; const i = name(r, c); return i < 0 ? { state: "idle" } : { text: LETTERS[i], state: f.done ? "found" : f.on === i ? "active" : f.extra?.some((x) => has(x, r, c)) || f.diag?.some((x) => has(x, r, c)) ? "compare" : "seen" }; }),
        ...panel(f.lines)];
    },
    article: [
      ["Šta se traži", `
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 1 1 1 0        1 1 0 0 0
1 1 0 1 0        1 1 0 0 0
1 1 0 0 0        0 0 1 0 0
0 0 0 0 0        0 0 0 1 1
-> 1             -> 3</pre>
        <p>U drugom primeru se srednje ostrvo uglom dodiruje sa oba susedna, i ipak su tri.</p>`],
      ["Mreža je graf", `
        <p>Polja kopna su čvorovi, a dodir stranicom je veza. Ostrvo je tada povezan deo ${concept("graf", "grafa")}, i pitanje „koliko ima ostrva“ je pitanje „koliko ima povezanih delova“. Veze se ne čuvaju nigde: računaju se iz mesta polja, kao uvek kod ${concept("kretanje-po-mrezi", "kretanja po mreži")}.</p>`],
      ["Dva načina da se broji", `
        <ul><li><b>Obiđi ostrvo.</b> Prvo polje na koje se naiđe donosi plus jedan, a onda se celo ostrvo skloni s puta, da ga preostala polja ne donesu ponovo.</li>
        <li><b>Broj veze.</b> Svako polje kopna donosi plus jedan. Svaka veza koja spoji dva do tada odvojena ostrva donosi minus jedan. Veza unutar istog ostrva ne donosi ništa.</li></ul>
        <p>Drugi način izgleda zaobilazno, ali ima osobinu koju prvi nema: mrežu sme da čita redom i da je zaboravlja.</p>`],
      ["Zamke", `
        <ul><li><b>Dijagonala.</b> Samo četiri suseda.</li>
        <li><b>Polja minus veze.</b> Tačno je samo dok nema nijednog zatvorenog kruga. Početni primer ga ima, u desnom delu.</li>
        <li><b>Znakovi, a ne brojevi.</b> U mreži su ${code("'1'")} i ${code("'0'")}, tipa ${code("char")}. Poređenje sa ${code("1")} se u Rustu ne prevodi.</li>
        <li><b>Rekurzija.</b> Cela mreža sme da bude jedno ostrvo od 90.000 polja. Koliko to košta piše kod prvog rešenja.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Redova i kolona je od 1 do 300, pa mreža nikad nije prazna i ima najviše 90.000 polja.</li>
        <li>Svaki red je jednako dug, i svako polje je ${code("'0'")} ili ${code("'1'")}.</li>
        <li>Najviše ostrva ima šahovska tabla: 45.000.</li></ul>`],
    ],
  };

  // ---------- 1. poplava ----------
  const SHOW = 11;
  const flood = {
    id: "poplava", tab: "1. Poplava", name: "Poplava", file: "flood", title: "Potopi svako nađeno ostrvo", height: 450, best: true, technique: ["Flood fill", "Depth-first search"],
    time: "O(m · n)", space: "O(m · n)",
    lead: "Mreža se čita redom. Prvo polje kopna na koje se naiđe je novo ostrvo: broji se, pa se odmah potopi celo, polje po polje preko suseda. Ono što je potopljeno ne može da se broji drugi put.",
    pro: "Svako polje se obradi jednom, a okvir od vode uklanja sve provere ivice", con: "Pravi kopiju mreže, a stek ume da naraste do polovine broja polja",
    why: [["Zašto ovo", "Jedino ima zaista linearno vreme, i najbrže je na nasumičnoj mreži i na velikim ostrvima."], ["Kada ne", "Kad je skoro svako ostrvo jedno polje, ili kad mreža stiže red po red."]],
    frames({ g }) {
      const rows = g.length, cols = g[0].length, f = [], sunk = [], stack = [], order = [];
      let count = 0, late = false, corner = false, water = false;
      const snap = (o) => f.push({ sunk: [...sunk], stack: [...stack], count, ...o });
      snap({ hl: ["let mut land = vec![false; (rows + 2) * width];", "land[(r + 1) * width + c + 1] = cell == '1';"], say: `Mreža se prepiše u jedan niz, uokvirena vodom. Sada svako polje ima sva četiri suseda, i nijedan ne pada van niza. Zato se nigde dalje ne proverava da li je polje na ivici.` });
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        if (!isLand(g, r, c) || has(sunk, r, c)) continue;
        const passed = sunk.length && landCells(g).some((p) => (p[0] < r || (p[0] === r && p[1] < c)) && has(sunk, ...p));
        count++; sunk.push([r, c]); stack.push([r, c]); order.push([r, c]);
        snap({ at: [r, c], fresh: true, hl: ["islands += 1;", "land[first] = false;", "stack.push(first as u32);"], say: count === 1 ? `Čita se red po red. Prvo kopno je ${spot([r, c])}, i to je prvo ostrvo. Polje se odmah potopi i ide na stek, da se pogledaju njegovi susedi.` : `Čitanje se nastavlja gde je stalo${passed ? ", a potopljena polja se preskaču kao voda" : ""}. ${spot([r, c])} je još suvo, dakle nije deo nijednog ranijeg ostrva: to je ostrvo broj ${count}.` });
        while (stack.length) {
          const [a, b] = stack.pop(), around = [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]], added = [];
          const waiting = around.filter((p) => has(stack, ...p));
          for (const p of around) if (isLand(g, ...p) && !has(sunk, ...p)) { sunk.push(p); stack.push(p); order.push(p); added.push(p); }
          const off = [[a - 1, b - 1], [a - 1, b + 1], [a + 1, b - 1], [a + 1, b + 1]].find((p) => isLand(g, ...p) && !has(sunk, ...p) && !groups(g, bonds(g)).some((x) => has(x, a, b) && has(x, ...p)));
          const edge = around.filter(([x, y]) => x < 0 || y < 0 || x >= rows || y >= cols).length;
          let more = "";
          if (waiting.length && !late) { late = true; more = ` ${spot(waiting[0])} je takođe sused, ali je već potopljen i već čeka na steku. <b>Da se polje potapa tek kad se skine, sada bi na stek ušlo drugi put.</b>`; }
          else if (off && !corner) { corner = true; more = ` Kopno na ${spot(off)} dodiruje se samo uglom, pa ostaje suvo.`; }
          else if (edge && !water) { water = true; more = " Susedi u okviru su voda, pa ne traže poseban slučaj."; }
          snap({ at: [a, b], look: around, added, hl: ["while let Some(at) = stack.pop() {", "for next in [at - width, at + width, at - 1, at + 1] {", ...(added.length ? ["land[next] = false;", "stack.push(next as u32);"] : [])], say: `Sa vrha steka: ${spot([a, b])}. ${added.length ? `${added.length === 1 ? "Suvi sused je" : "Suvi susedi su"} ${join(added.map(spot))}: ${added.length === 1 ? "potapa se i ide" : "potapaju se i idu"} na stek.` : "Nijedan sused nije suv."}${more}${!stack.length ? ` Stek je prazan: ostrvo ${count} je celo potopljeno.` : ""}` });
        }
      }
      snap({ done: true, answer: count, hl: ["for first in width..land.len() - width {"], say: count ? `Pročitana je cela mreža i nigde nema suvog kopna. Ostrva je ${count}. Na steku je ukupno bilo ${sunk.length} ${plural(sunk.length, "polje", "polja", "polja")}: koliko ima kopna, svako tačno jednom.` : "Pročitana je cela mreža, a kopna nema. Ostrva je 0." });
      return f;
    },
    draw(f, { g }) {
      const cut = Math.max(0, f.stack.length - SHOW), shown = f.stack.slice(cut), x0 = (W - SHOW * 50 + 4) / 2;
      return [...grid(g, (r, c) => {
        if (g[r][c] !== "1") return { state: f.look && has(f.look, r, c) ? "idle" : "dim" };
        const wet = has(f.sunk, r, c);
        return { text: wet ? "0" : "1", state: f.at && same(f.at, [r, c]) ? "active" : has(f.added, r, c) ? "found" : has(f.stack, r, c) ? "compare" : wet ? "seen" : "idle" };
      }, true),
      ...panel([`ostrva: ${f.count}`, `potopljeno: ${f.sunk.length} od ${landCells(g).length}`, ...(f.fresh ? ["novo ostrvo"] : f.done ? ["sve je potopljeno"] : [])]),
      mark.text("ls", W / 2, 390, `stek, vrh je desno${cut ? `; levo ih je još ${cut}` : ""}`, { anchor: "middle", cls: "label", size: 14 }),
      ...(shown.length ? shown.map((p, i) => mark.cell("s" + p, x0 + i * 50, 402, 46, 34, `${p[0]},${p[1]}`, { size: 14, state: has(f.added, ...p) ? "found" : "compare" })) : [mark.text("es", W / 2, 424, "prazan", { anchor: "middle", size: 13 })])];
    },
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("popunjavanje-oblasti", "popunjavanje oblasti")}, isto kao kofa sa bojom u programu za crtanje, samo što se ostrva ne boje nego potapaju. Broji se samo prvo polje svakog ostrva. Sva ostala nestanu pre nego što na njih dođe red.</p>`],
      ["Zašto je tačno", `
        <p>Poplava ide samo preko veza, pa ne može da pređe na drugo ostrvo. A stigne do svakog polja svog ostrva: kad neko polje siđe sa steka, svi njegovi suvi susedi uđu. Kad bi neko polje istog ostrva ostalo suvo, na putu od početka do njega bi negde bila dva suseda, prvi potopljen a drugi suv. To je nemoguće: kad je prvi skinut sa steka, potopio je sve svoje suve susede.</p>
        <p>Zato svako ostrvo doda tačno jedan: ne nula, jer se na njegovo prvo polje mora naići, i ne dva, jer posle toga više ne postoji.</p>`],
      ["Kada se polje potapa", `
        <p>Pre stavljanja na stek, a ne posle skidanja. Razlika se vidi čim ostrvo ima kvadrat 2 × 2: do četvrtog polja se stiže sa dve strane. Ako se potapa tek pri skidanju, uđe dvaput.</p>
        <p>Odgovor bi i tada mogao da bude tačan, ali bi spisak bio mnogo duži. Na mreži 300 × 300 od samog kopna je prebrojano: pretraga sa redom koja potapa pri skidanju u red stavi 179.400 polja umesto 90.000.</p>`],
      ["Zašto ne rekurzija", `
        <p>${concept("pretraga-u-dubinu", "Pretraga u dubinu")} se najkraće piše rekurzijom: potopi polje, pa pozovi sebe za četiri suseda. Ali dubina poziva prati ostrvo, a ne mrežu. Kad je cela mreža 300 × 300 kopno, poziva jedan u drugom ima 90.000.</p>
        <p>Probano je na ovom računaru, u verziji ${code("--release")}: takva rekurzija prepuni stack niti od 2 MB, koliko Rust daje novoj niti, i od 4 MB, a na 8 MB prođe. Prepunjen stack se ne hvata kao greška, nego ceo program stane. ${concept("stek", "Stek")} u nizu na heap-u nema to ograničenje.</p>`],
      ["Okvir od vode", `
        <p>Uobičajeno rešenje pre svakog suseda pita da li postoji: četiri uslova po polju. Ovde je oko mreže dodata voda, pa odgovor „nije kopno“ stiže sam od sebe.</p>
        <p>Desno od poslednje kolone nije dodato ništa, jer u jednom nizu iza kraja reda odmah dolazi početno polje sledećeg reda, a ono je okvir. Jedna kolona vode zato služi i levoj i desnoj ivici.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako polje se jednom pročita, najviše jednom uđe na stek, i tada pogleda četiri suseda.</p>
        <p><b>Memorija, O(m · n).</b> Kopija mreže 300 × 300 ima 90.902 bajta, po jedan za polje. Najduži stek je na mreži od samog kopna, gde je prebrojano 44.851 polje, oko polovine. Po četiri bajta je to oko 180 KB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ulazna mreža je niz nizova od ${code("char")}, a ${code("char")} u Rustu zauzima četiri bajta. Kopija od ${code("bool")} je četiri puta manja i cela je u jednom komadu.</li>
        <li>${code("for next in [at - width, ...]")} ide kroz niz od četiri broja na steku, bez zauzimanja memorije.</li>
        <li>Oduzimanje ${code("at - width")} ne može da ode ispod nule: petlja kreće od ${code("width")}, a u okviru nikad nema kopna.</li>
        <li>Na steku su ${code("u32")}, a ne ${code("usize")}, pa je upola kraći.</li></ul>`],
    ],
  };

  // ---------- 2. spajanje skupova ----------
  /** Disjunktni skupovi kao u Rust kodu: manji ide pod veći, a kod jednakih pobeđuje prvi. */
  function sets(n) {
    const parent = Array.from({ length: n }, (_, i) => i), size = Array(n).fill(1);
    const find = (x) => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
    return { find, union(a, b) { a = find(a); b = find(b); if (a === b) return false; if (size[a] < size[b]) [a, b] = [b, a]; parent[b] = a; size[a] += size[b]; return true; } };
  }
  const unionFind = {
    id: "skupovi", tab: "2. Spajanje skupova", name: "Spajanje skupova", file: "union_find", title: "Svako polje je ostrvo dok se ne spoji", height: 350,
    time: "O(m · n · α(m · n))", space: "O(m · n)",
    lead: "Svako polje kopna doda jedno ostrvo. Svaka veza gore ili levo pokuša da spoji dva ostrva, i ako su zaista bila dva, broj se smanji za jedan.",
    pro: "Ne menja mrežu i ne obilazi je: odgovor je tačan posle svakog pročitanog polja", con: "Dva cela broja za svako polje mreže, i traženje predstavnika pri svakoj vezi",
    why: [["Prednost", "Najbrže kad je skoro svako ostrvo jedno polje. Isti kod radi i kad se kopno dodaje naknadno."], ["Mana", "Kad je sve kopno, najsporije je: veza ima skoro dvaput više nego polja."]],
    frames({ g }) {
      const cols = g[0].length, uf = sets(g.length * cols), read = [], good = [], bad = [], f = [];
      let count = 0, saidBad = false, saidTwo = false, saidAlone = false;
      const id = ([r, c]) => r * cols + c;
      const snap = (o) => f.push({ root: Object.fromEntries(read.map((p) => [String(p), uf.find(id(p))])), good: [...good], bad: [...bad], count, ...o });
      snap({ hl: ["let mut parent: Vec<u32> = (0..cells as u32).collect();"], lines: ["#k: pripada polju broj k"], say: `Polje (r, c) ima redni broj r · ${cols} + c. Svaka grupa povezanih polja ima predstavnika, i na slici će na svakom polju pisati njegov broj. Na početku je svako polje samo svoj predstavnik.` });
      for (const p of landCells(g)) {
        const [r, c] = p, up = [r - 1, c], left = [r, c - 1], won = [], lost = [], hl = ["islands += 1;"], before = count;
        read.push(p); count++;
        const names = [];
        for (const [q, line] of [[up, "islands -= union(&mut parent, &mut size, here - cols, here);"], [left, "islands -= union(&mut parent, &mut size, here - 1, here);"]]) {
          if (!isLand(g, ...q)) continue;
          hl.push(line); names.push(uf.find(id(q)));
          if (uf.union(id(q), id(p))) { won.push(q); good.push([q, p]); count--; } else { lost.push(q); bad.push([q, p]); }
        }
        if (lost.length) hl.push("return 0;");
        let say = `${spot(p)}, broj ${id(p)}: plus jedno ostrvo. `;
        if (!won.length) { say += saidAlone ? "Ni gore ni levo nema kopna." : "Ni gore ni levo nema kopna, pa zasad ostaje samo. Ono što je desno i dole će samo pogledati nazad ka njemu."; saidAlone = true; }
        else if (won.length === 2) { say += `Gore je grupa #${names[0]}, levo grupa #${names[1]}, i obe veze spajaju. Minus dva: ${saidTwo ? "opet su dva starija ostrva postala jedno." : "<b>dva ostrva koja su izgledala odvojeno su sve vreme bila jedno</b>, i broj ostrva pada."}`; saidTwo = true; }
        else if (lost.length) { say += `Veza ${spot(won[0])} spaja, minus jedan. Veza ${spot(lost[0])} ne spaja: oba polja već imaju istog predstavnika. ${saidBad ? "Opet zatvoren krug, bez promene." : "<b>To je krug, i ne sme ponovo da smanji broj.</b>"}`; saidBad = true; }
        else say += `${won[0][0] === r ? "Levo" : "Gore"} je kopno iz grupe #${names[0]}. Spajaju se, minus jedan.`;
        snap({ at: p, won, lost, hl, lines: [`${before} + 1${won.length ? ` − ${won.length}` : ""} = ${count}`, ...(lost.length ? ["jedna veza nije spojila ništa"] : [])], say });
      }
      snap({ done: true, answer: count, lines: [`odgovor: ${count}`, `${read.length} − ${good.length} = ${count}`], hl: ["if a == b {"], say: `Polja kopna je ${read.length}, a veza koje su zaista spajale ${good.length}. Ostrva je ${read.length} − ${good.length} = ${count}. ${bad.length ? `Preostale veze (${bad.length}) su zatvarale krugove i nisu brojane.` : "Krugova nije bilo, pa je svaka veza spajala."}` });
      return f;
    },
    draw: (f, { g }) => [...f.good.map((b) => bond(b, f.at && same(b[1], f.at) ? "active" : "found")), ...f.bad.map((b) => bond(b, "compare")),
      ...grid(g, (r, c) => { const root = f.root[`${r},${c}`]; return g[r][c] !== "1" ? { state: "dim" } : root == null ? { state: "idle" } : { text: `#${root}`, state: f.done ? "found" : f.at && same(f.at, [r, c]) ? "active" : has([...(f.won ?? []), ...(f.lost ?? [])], r, c) ? "compare" : "seen" }; }),
      ...panel([`ostrva: ${f.count}`, ...f.lines])],
    article: [
      ["Ideja", `
        <p>Umesto da se ostrvo obiđe, prati se koja su polja za sada poznata kao povezana. ${concept("disjunktni-skupovi", "Disjunktni skupovi")} za to imaju dve radnje: ${code("find")} kaže ko predstavlja grupu, a ${code("union")} spoji dve grupe.</p>
        <p>Broj ostrva se vodi usput. Nigde se na kraju ne prebrojava koliko je predstavnika ostalo.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog pročitanog polja brojač je jednak broju ostrva u do tada pročitanom delu mreže. Novo polje je prvo samo svoje ostrvo, dakle plus jedan. Veza ka polju iz druge grupe pretvara dva ostrva u jedno, dakle minus jedan. Veza ka polju iz iste grupe ne menja ništa.</p>
        <p>Dovoljno je gledati gore i levo. Svaka veza ima dva kraja, i onaj koji se čita kasnije vidi onog ranijeg baš gore ili levo od sebe.</p>`],
      ["Zašto se broj ne samo povećava", `
        <p>Ostrvo u obliku slova U izgleda kao dva dok se ne stigne do njegovog dna. U početnom primeru su to polja (0, 0) i (0, 2): posle prvog reda su dva ostrva, a polje (1, 2) ih spoji. Zato rešenje koje samo broji nova ostrva, bez spajanja, daje previše.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · α(m · n)).</b> Funkcija α je inverzna Akermanova, i za svaki zamisliv broj polja je najviše 4. Cena je u praksi drugde: ${code("find")} skače po nizu, a svaka veza ga zove dvaput.</p>
        <p><b>Memorija, O(m · n)</b>: za 300 × 300 dva niza od po 90.000 brojeva, 720.000 bajtova. I polja vode imaju svoje mesto, iako im ne treba.</p>`],
      ["Zamke", `
        <ul><li><b>Smanjivanje pri svakoj vezi.</b> To je „polja minus veze“ iz prve scene, i puca na prvom krugu.</li>
        <li><b>Poređenje roditelja umesto predstavnika.</b> Dva polja mogu da imaju različite roditelje a istog predstavnika.</li>
        <li><b>Levi sused preko ivice.</b> Polje pre prvog u redu je poslednje iz prethodnog. Bez uslova ${code("c > 0")} bi se spojila dva polja sa suprotnih ivica mreže.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("union")} vraća 1 ili 0, pa se rezultat samo oduzme. Sa ${code("bool")} bi bio potreban još jedan uslov za svaku vezu.</li>
        <li>${code("parent")} i ${code("size")} se predaju kao dva ${code("&mut [u32]")}, a ne kao struktura. Tako su pomoćne funkcije unutar glavne, i ceo blok radi na LeetCode-u.</li>
        <li>${concept("enumerate", "enumerate")} daje broj reda uz red, pa se provere granica pri čitanju polja svode na jednu, za red iznad.</li></ul>`],
    ],
  };

  // ---------- 3. red po red ----------
  const twoRows = {
    id: "dva-reda", tab: "3. Red po red", name: "Red po red", file: "two_rows", title: "Pamti se samo prethodni red", height: 350,
    time: "O(m · n · α(n))", space: "O(n)",
    lead: "Novi red dodiruje samo red iznad sebe. Zato je od svega pročitanog dovoljno znati koja su polja gornjeg reda već povezana. Sve pre njega može da se zaboravi.",
    pro: "Memorija zavisi samo od broja kolona, pa mreža može da stiže red po red iz fajla", con: "Najviše koda, i na nasumičnoj mreži najsporije od tri",
    why: [["Prednost", "Za mrežu 300 × 300 dovoljno je oko 17 KB."], ["Mana", "Zna koliko je ostrva, ali ne i koja polja čine koje."]],
    frames({ g }) {
      const cols = g[0].length, f = [], WATER = null;
      let above = Array(cols).fill(WATER), count = 0, saidNew = false, saidBoth = false, saidLoop = false, saidName = false;
      const snap = (o) => f.push({ count, ...o });
      snap({ row: -1, above: [...above], now: Array(cols).fill(WATER), hl: ["let mut above = vec![WATER; cols];"], say: `Pamte se dva reda, gornji i trenutni. Na svakom polju kopna piše broj njegove grupe: <b>isti broj znači da su polja već povezana</b>, negde u redovima koji su pročitani. Iznad prvog reda je voda.` });
      g.forEach((row, r) => {
        const uf = sets(2 * cols), now = Array(cols).fill(WATER), view = (list) => list.map((x) => (x === WATER ? WATER : uf.find(x)));
        const runs = [];
        row.forEach((v, c) => { if (v === "1") { if (c && row[c - 1] === "1") runs.at(-1)[1] = c; else runs.push([c, c]); } });
        if (!runs.length) snap({ row: r, above: [...above], now: [...now], hl: ["now[c] = WATER;"], say: `Red ${r} je sav pod vodom. Sve što je bilo iznad je završeno, i ništa više ne može da mu se doda.` });
        for (const [from, to] of runs) {
          const before = count, joined = [], again = [];
          count++;
          for (let c = from; c <= to; c++) {
            now[c] = cols + from;
            if (above[c] === WATER) continue;
            const name = above[c];
            if (uf.union(above[c], now[c])) { joined.push([c, name]); count--; } else again.push(c);
          }
          const loop = again.filter((c) => !(c > from && above[c - 1] !== WATER));
          const where = from === to ? `kolona ${from}` : `kolone ${from} do ${to}`;
          let say = `Red ${r}, ${where}: nov niz kopna, pa plus jedno ostrvo. `;
          if (!joined.length) { say += saidNew ? "Iznad njega nema kopna." : "Iznad njega nema kopna, pa ostaje novo."; saidNew = true; }
          else if (joined.length === 1) say += `Iznad je grupa ${joined[0][1]}, dakle to nije novo ostrvo nego nastavak starog: minus jedan.`;
          else { say += `Iznad su grupe ${join(joined.map((j) => j[1]))}, a niz dodiruje ${joined.length === 2 ? "obe" : "sve"}: minus ${joined.length}. ${saidBoth ? "Opet su spojena starija ostrva." : `<b>${joined.length === 2 ? "Dva ostrva su postala" : "Više ostrva je postalo"} jedno</b>, iako se u gornjem redu ne dodiruju.`}`; saidBoth = true; }
          if (again.length && !saidLoop) { saidLoop = true; say += loop.length ? ` U koloni ${loop[0]} je iznad ista grupa još jednom: to je krug, bez promene.` : ` U koloni ${again[0]} je iznad opet ista grupa, pa ta veza ne menja ništa.`; }
          snap({ row: r, from, to, above: view(above), now: view(now), touch: [...joined.map((j) => j[0]), ...again], sum: `${before} + 1${joined.length ? ` − ${joined.length}` : ""} = ${count}`, hl: ["now[c] = cols + c;", "islands += 1;", ...(to > from ? ["now[c] = now[c - 1];"] : []), ...(joined.length ? ["islands -= 1;"] : again.length ? ["if a != b {"] : [])], say });
        }
        const roots = view(now), first = {};
        above = roots.map((x, c) => (x === WATER ? WATER : (first[x] ??= c)));
        if (runs.length) {
          const kept = new Set(above.filter((x) => x !== WATER)).size;
          snap({ row: r, renamed: true, above: Array(cols).fill(WATER), now: [...above], hl: ["*group = first[root];", "std::mem::swap(&mut above, &mut now);"], say: `Grupe reda ${r} dobijaju nova imena, po svojoj prvoj koloni: ${kept === 1 ? `ostaje jedna, ${[...new Set(above.filter((x) => x !== WATER))][0]}` : `${join([...new Set(above.filter((x) => x !== WATER))])}`}. ${saidName ? "Red iznad se zaboravlja." : `Tako brojevi nikad ne prelaze ${cols - 1}, ma koliko redova bilo. Ovaj red postaje gornji, a prethodni se zaboravlja.`}` });
          saidName = true;
        }
      });
      snap({ row: g.length, done: true, above: [...above], now: Array(cols).fill(WATER), answer: count, hl: ["for row in &grid {"], say: `Nema više redova. Ostrva je ${count}, a u svakom trenutku su bila zapamćena samo dva reda od po ${cols} ${plural(cols, "broj", "broja", "brojeva")} i nekoliko kratkih pomoćnih nizova, bez obzira na to što mreža ima ${g.length} ${plural(g.length, "red", "reda", "redova")}.` });
      return f;
    },
    draw(f, { g }) {
      const cols = g[0].length, w = 40, x0 = PANEL - (cols * 44 - 4) / 2;
      const strip = (key, y, label, list, look) => [mark.text("l" + key, PANEL, y - 10, label, { anchor: "middle", cls: "label", size: 14 }), ...list.map((v, c) => mark.cell(`${key}${c}`, x0 + c * 44, y, w, 34, v == null ? "·" : v, { size: 15, state: v == null ? "ghost" : look(c) }))];
      const inRun = (c) => f.from != null && c >= f.from && c <= f.to;
      return [...grid(g, (r, c) => {
        const land = g[r][c] === "1";
        if (f.done) return { state: "dim" };
        if (r < f.row - 1 || (f.renamed && r < f.row)) return { text: "", state: "ghost" };
        if (!land) return { state: r === f.row && !f.renamed ? "idle" : "dim" };
        return { state: r === f.row ? (f.renamed ? "seen" : inRun(c) ? "active" : "idle") : r === f.row - 1 ? (f.touch?.includes(c) ? "compare" : "seen") : "idle" };
      }),
      ...panel([`ostrva: ${f.count}`], 80),
      ...strip("a", 124, "gornji red: grupe", f.above, (c) => (f.touch?.includes(c) ? "compare" : "seen")),
      ...strip("n", 204, f.renamed ? "trenutni red, nova imena" : "trenutni red: grupe", f.now, (c) => (inRun(c) ? "active" : f.renamed ? "found" : "seen")),
      ...(f.sum ? [mark.text("sum", PANEL, 276, f.sum, { anchor: "middle", cls: "strong", size: 18 })] : [])];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje čita mrežu redom, a ipak za svako polje do kraja čuva kome pripada. Ali polje iz reda 5 nikad više neće biti sused ničemu: red 6 je pročitan, a redovi posle njega ga ne dodiruju. Važno je samo <b>kako su međusobno povezana polja poslednjeg reda</b>.</p>
        <p>To je ista ušteda kao ${concept("jedan-red-tabele", "jedan red tabele")} kod dinamičkog programiranja: kad odgovor zavisi samo od prethodnog reda, ostali se ne čuvaju.</p>`],
      ["Kako se obrađuje red", `
        <ol><li>Svaki neprekidan niz kopna u redu je novo ostrvo: plus jedan.</li>
        <li>Za svako polje niza koje iznad sebe ima kopno, spoji grupu niza sa grupom iznad. Minus jedan ako su bile različite.</li>
        <li>Grupama u ovom redu daj nova imena, po prvoj koloni u kojoj se pojavljuju, i pređi na sledeći red.</li></ol>
        <p>Unutar niza se veze levo-desno i ne broje: niz od k polja je odmah jedno ostrvo, a ne k ostrva i k − 1 spajanje.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog reda važi dvoje. Brojač je broj ostrva u pročitanom delu. Dva polja poslednjeg reda imaju isti broj tačno kad su povezana kroz pročitani deo. Sledeći red se dotiče samo tih polja, pa su mu ove dve stvari dovoljne da oba pravila održi.</p>
        <p>Ako grupa nema nijedno polje u novom redu, njeno ostrvo je završeno. Ništa ne treba uraditi: u brojaču već jeste.</p>`],
      ["Zašto nova imena", `
        <p>Bez preimenovanja bi svaki red trošio nove brojeve, i tabela roditelja bi rasla sa mrežom. Sa njim gornje grupe uvek staju u brojeve od 0 do n − 1, a nizovi novog reda uzimaju od n do 2n − 1, pa su nizovi stalne dužine.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n · α(n)).</b> Uz svako polje idu i prolazi koji pripremaju pomoćne nizove i dele nova imena, pa je stalni deo posla veći nego kod ostalih.</p>
        <p><b>Memorija, O(n).</b> Pet kratkih nizova, za 300 kolona ukupno 16.800 bajtova. Spajanje skupova za istu mrežu traži 720.000. Broj redova ne igra nikakvu ulogu.</p>`],
      ["Zamke", `
        <ul><li><b>Samo levi i gornji broj, bez spajanja.</b> Ako se pri susretu dve grupe samo prepiše jedna od njih, polja desno u gornjem redu ostanu sa starim brojem, i ostrvo se broji dvaput.</li>
        <li><b>Niz koji dodiruje tri grupe.</b> Jedan širok niz sme da spoji proizvoljno mnogo ostrva odjednom. Probaj primer „Češalj“.</li>
        <li><b>Ista grupa dvaput iznad.</b> Ostrvo u obliku obrnutog slova U ima dva kraka. Kad ih novi red dotakne oba, smanjuje se jednom.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("const WATER: usize = usize::MAX")} je vrednost koja nikad nije ime grupe. ${code("Option<usize>")} bi bio čitljiviji, ali zauzima 16 bajtova umesto 8.</li>
        <li>${concept("fill", "fill")} vrati pomoćne nizove na početnu vrednost bez novog zauzimanja memorije.</li>
        <li>${concept("mem-swap", "mem::swap")} zameni uloge dva reda. Ne prepisuju se brojevi, nego samo tri broja kojima je svaki opisan: adresa, dužina i zauzeto mesto.</li>
        <li>Mreža se čita kroz ${code("&grid")}. Ako bi redovi stizali iz fajla, petlja bi ostala ista, samo bi se umesto ${code("&grid")} prolazilo kroz čitač.</li></ul>`],
    ],
  };

  LC.start({
    number: 200, title: "Number of Islands", difficulty: "Srednje", url: "https://leetcode.com/problems/number-of-islands/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "povezane-oblasti",
      summary: "Broj ostrva u mreži kopna i vode; ostrvo je kopno povezano gore, dole, levo i desno.",
      topics: ["Graph", "Grid traversal", "Matrix"],
      techniques: ["Union-Find", "Rolling array", "Flood fill", "Depth-first search"],
      structures: ["Union-Find", "Matrix", "Stack", "Vec"],
      rust: ["const", "enumerate", "fill", "mem::swap", "push and pop", "while let"],
    },
    input: {
      fields: [{ id: "g", label: "redovi mreže, razdvojeni razmakom", size: 40 }],
      presets: [
        { label: "Slovo U, ugao i krug", values: { g: "101001 111010 000110 100110" } },
        { label: "LeetCode 1", values: { g: "11110 11010 11000 00000" } },
        { label: "LeetCode 2", values: { g: "11000 11000 00100 00011" } },
        { label: "Češalj", values: { g: "1010101 1010101 1111111" } },
        { label: "Šahovska tabla", values: { g: "10101 01010 10101" } },
        { label: "Prsten i ostrvo u jezeru", values: { g: "11111 10001 10101 10001 11111" } },
        { label: "Sve kopno", values: { g: "1111 1111 1111" } },
        { label: "Samo voda", values: { g: "000 000" } },
      ],
      parse(q) {
        const rows = q.g.trim().split(/[\s,;/]+/).filter(Boolean);
        if (!rows.length) throw new Error("mreža: treba bar jedan red.");
        if (rows.some((r) => !/^[01]+$/.test(r))) throw new Error("mreža: svaki red je niz znakova 0 i 1.");
        if (rows.some((r) => r.length !== rows[0].length)) throw new Error("mreža: svi redovi moraju da budu jednako dugi.");
        if (rows.length > MAX_R || rows[0].length > MAX_C) throw new Error(`mreža: za prikaz treba najviše ${MAX_R} redova i ${MAX_C} kolona.`);
        return { g: rows.map((r) => [...r]) };
      },
      random(rnd) {
        const rows = 1 + Math.floor(rnd() * MAX_R), cols = 1 + Math.floor(rnd() * MAX_C), land = 0.3 + rnd() * 0.6;
        return { g: Array.from({ length: rows }, () => Array.from({ length: cols }, () => (rnd() < land ? "1" : "0"))) };
      },
      /** Nezavisno od scena: rekurzivno potapanje na kopiji. */
      valid({ g }, ans) {
        const left = g.map((r) => [...r]);
        const sink = (r, c) => left[r]?.[c] === "1" && ((left[r][c] = "0"), sink(r + 1, c), sink(r - 1, c), sink(r, c + 1), sink(r, c - 1), true);
        return ans === g.flatMap((row, r) => row.filter((_, c) => sink(r, c))).length;
      },
    },
    scenes: [task, flood, unionFind, twoRows],
    compare: {
      nLabel: "strana mreže",
      layouts: [["random", "nasumično, 60 % kopna"], ["land", "sve kopno"], ["comb", "češalj"], ["checker", "šahovska tabla"]],
      race: [10, 30, 100, 300],
      benchNote: "Mreža je kvadratna, n × n. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv u grupi dobija drugačiju nasumičnu mrežu. Češalj su uspravni zupci razdvojeni vodom, spojeni tek u poslednjem redu.",
      verdictTitle: "Izabrano: poplava",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10);
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const names = { union_find: "spajanje skupova", two_rows: "red po red" }, kinds = { random: "nasumično", land: "sve kopno", comb: "češalj", checker: "šahovska tabla" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => { const rows = bench[l].filter((b) => b[s] < b.flood * 0.95); return rows.length ? [`${names[s]}, ${kinds[l]}: ${rows.map((b) => `${t(b[s])} prema ${t(b.flood)} za n = ${num(b.n)}`).join(", ")}`] : []; }));
        const r = at("random", 300), l = at("land", 300), c = at("checker", 100);
        return `<p>Jedino poplava ima zaista linearno vreme. Na nasumičnoj mreži 300 × 300, najvećoj po zadatku, treba joj ${t(r.flood)}, a kad je sve kopno ${t(l.flood)}.</p>
        <ul><li><b>Zašto ne spajanje skupova:</b> na istoj nasumičnoj mreži je ${x(r.union_find, r.flood)} puta sporije, a kad je sve kopno ${x(l.union_find, l.flood)} puta. Svaka veza traži predstavnika za oba kraja, a u celom kopnu veza ima skoro dvaput više nego polja.</li>
        <li><b>Zašto ne red po red:</b> ${x(r.two_rows, r.flood)} puta sporije na nasumičnoj mreži i ${x(l.two_rows, l.flood)} puta na samom kopnu. Dobija samo na memoriji: 16.800 bajtova, a poplava za kopiju i najduži stek uzme oko 270 KB.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednoj merenoj mreži nije sporije od ostala dva za više od 5 %."} ${c.union_find < c.flood ? "Na šahovskoj tabli nema nijedne veze, pa spajanje skupova nikad ne zove <code>find</code>, a poplava svako polje i dalje stavi na stek i pogleda mu sva četiri suseda." : ""}</li></ul>`;
      },
      article: [
        ["Obilazak ili brojanje veza", `
          <table><thead><tr><th>rešenje</th><th>plus jedan</th><th>kako izbegne da broji dvaput</th><th>šta pamti</th></tr></thead><tbody>
          <tr><td>poplava</td><td>prvo suvo polje</td><td>potopi ostatak ostrva</td><td>kopiju mreže i stek</td></tr>
          <tr><td>spajanje skupova</td><td>svako polje kopna</td><td>minus jedan za vezu koja spaja</td><td>kome pripada svako polje</td></tr>
          <tr><td>red po red</td><td>svaki niz kopna u redu</td><td>minus jedan za vezu koja spaja</td><td>kako je povezan poslednji red</td></tr></tbody></table>
          <p>Poplava skače po mreži, pa joj cela mreža mora biti pri ruci. Druga dva je čitaju redom. Od njih samo treće tu osobinu i iskoristi.</p>`],
        ["Složenost i stvarno vreme", `
          <p>Faktor α je najviše 4, pa na papiru razlike skoro i nema. Merenje pokazuje gde je: poplava svako polje kopna jednom stavi na stek i pogleda četiri bajta oko njega. Spajanje za svaku vezu dvaput traži predstavnika i pri tome čita i upisuje brojeve sa raznih mesta u nizu od 360.000 bajtova.</p>
          <p>Zato odnos zavisi od oblika. Što je više veza, to poplava više dobija, a kad veza nema, gubi.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Gotova mreža, jedno pitanje:</b> poplava. Uz to lako odgovara i na pitanja o pojedinačnom ostrvu: veličina, obim, dodiruje li ivicu, kao u zadatku ${problem("0130", "surrounded_regions", "Surrounded Regions")}.</li>
          <li><b>Kopno se dodaje jedno po jedno, a posle svakog se pita koliko je ostrva:</b> spajanje skupova. Poplava bi svaki put krenula ispočetka.</li>
          <li><b>Mreža je veća od memorije, ili stiže red po red:</b> red po red.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poplava u širinu.</b> Isto rešenje sa ${concept("vecdeque", "redom")} umesto steka. U probnom merenju je na većim mrežama bila sporija od steka. Često se kaže da joj je memorija samo O(min(m, n)). To važi na otvorenom kopnu: na mreži 300 × 300 od samog kopna u redu je čekalo najviše 300 polja. Nije pravilo: na razgranatom ostrvu od 259 × 259, gde se svaki krak stalno deli na dva, kad se krene iz njegove sredine čeka 4.096 polja.</li>
          <li><b>Rekurzivna poplava.</b> Ista ideja, a na najvećoj dozvoljenoj mreži zavisi od veličine steka. Vidi odeljak „Zašto ne rekurzija“.</li>
          <li><b>Poplava po celim nizovima.</b> Sa steka se skida polje, pa se potopi ceo vodoravni niz kopna oko njega. U probnom merenju je bila osetno brža kad je sve kopno, a sporija na češlju i šahovskoj tabli. Koda je više, a najgori slučaj nije bolji.</li>
          <li><b>Potapanje u samoj mreži</b>, bez kopije. Štedi memoriju, ali vraća proveru ivice za svakog suseda. U probnom merenju je na mrežama od 100 × 100 naviše bilo sporije.</li></ul>`],
      ],
    },
  });
})();
