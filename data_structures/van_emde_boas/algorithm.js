// Van Emde Boas stablo: raspon se deli na koren raspona kanti, a upit ulazi samo u jednu. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const U = 256, SIDE = 16, MOST = 8;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 13, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (left, right) => [strong("top", 8, 24, left), ...(right ? [strong("cnt", W - 8, 24, right, { anchor: "end" })] : [])];
  const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const nextOf = (list, x) => { const r = list.filter((v) => v >= x); return r.length ? Math.min(...r) : null; };
  const answerOf = ({ list, x }) => String(nextOf(list, x) ?? "nema");
  const verdictText = (input) => { const a = nextOf(input.list, input.x); return a === null ? "Odgovora nema" : `Odgovor je ${a}`; };
  const row = (v) => v >> 4, col = (v) => v & 15;

  // ---------- tabla 16 × 16 i kolona desno ----------
  const GX = 34, GY = 62, CW = 24, CHH = 19, SX = 436, PX = 490, PW = 262, GH = GY + SIDE * CHH + 32;
  /** `look[v]` je stanje polja, `rows[r]` stanje celog reda, `side[r]` polje u koloni desno. */
  function board({ members, look = {}, rows = {}, side, sideLook = {}, sideName }) {
    const out = [];
    for (let v = 0; v < U; v++) {
      const on = members.includes(v), state = look[v] ?? (on ? "found" : rows[row(v)] ?? "dim");
      out.push(mark.cell("c" + v, GX + col(v) * CW, GY + row(v) * CHH, CW - 2, CHH - 2, on || look[v] ? String(v) : "", { size: 11, state }));
    }
    for (let r = 0; r < SIDE; r++) out.push(label("r" + r, GX - 8, GY + r * CHH + 13, String(r), { anchor: "end", size: 12 }));
    if (side) {
      out.push(label("sn", SX + 11, GY - 10, sideName, { anchor: "middle" }));
      for (let r = 0; r < SIDE; r++) out.push(mark.cell("s" + r, SX, GY + r * CHH, CW - 2, CHH - 2, side.includes(r) ? "1" : "", { size: 11, state: sideLook[r] ?? (side.includes(r) ? "found" : "dim") }));
    }
    return out;
  }
  const rowsOf = (list) => [...new Set(list.map(row))];

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koji je sledeći, od ovog broja naviše?", height: GH,
    lead: "Skup brojeva iz unapred poznatog raspona, ovde od 0 do 255. Slika pokazuje koliko bi trajalo hodanje po praznim poljima, i šta se menja kad se raspon preseče na redove.",
    article: [
      ["Šta se traži", `
        <p>${code("insert(broj)")}, ${code("remove(broj)")} i ${code("next(x)")}: najmanji član skupa koji <b>nije manji</b> od x. Ako je x i sam u skupu, odgovor je x. Ako su svi manji, odgovora nema. Raspon se zna unapred.</p>
        <p>Isto pitanje pod drugim imenima: koji je sledeći zakazani trenutak, koji je sledeći slobodan broj, koji je sledeći red u tabeli koji prolazi filter.</p>`],
      ["Zašto ne heš skup", `
        <p>${page("data_structures/hash_map", "Heš")} odgovara samo na pitanje da li je baš taj broj tu. Za sledećeg bi morao da se pita broj po broj, a praznina između dva člana može da bude duga koliko i raspon.</p>`],
      ["Dva načina da se izbegne hodanje", `
        <p>Prvi je da se pamte samo članovi, uređeni, pa se među njima traži poređenjem. Cena tada raste sa <b>brojem članova</b>. Drugi je da se koristi to što su brojevi iz poznatog raspona: broj je ujedno i mesto. Cena tada zavisi samo od <b>raspona</b>, i ista je za deset i za deset miliona članova.</p>`],
      ["Ključno zapažanje", `
        <p>U redu od 16 polja, gornja četiri bita broja su redni broj reda, a donja četiri mesto u redu. Odgovor je ili u istom redu, ili je <b>prvi u sledećem nepraznom redu</b>. A „koji je sledeći neprazan red“ je isto pitanje, samo na šesnaest umesto na 256 brojeva.</p>`],
    ],
    frames(input) {
      const { list, x } = input, ans = nextOf(list, x), f = [], end = ans ?? U, steps = end - x, r = row(x), same = ans !== null && row(ans) === r, base = { members: list };
      const here = { [x]: "active" }, walk = Object.fromEntries(Array.from({ length: Math.max(0, end - x) }, (_, i) => [x + i, "compare"])), hit = ans === null ? {} : { [ans]: "active" };
      const last = Math.max(...list.filter((v) => row(v) === r), -1);
      f.push({ ...base, top: "raspon od 0 do 255", right: `članova: ${list.length}`, say: `Polje za svaki broj, po 16 u redu. Zauzeto ih je ${list.length}, i u njima piše broj.` });
      f.push({ ...base, look: here, top: `koji je sledeći, od ${x}?`, right: `red ${r}, mesto ${col(x)}`, say: `Traži se najmanji član koji nije manji od ${x}. ${list.includes(x) ? "On je i sam u skupu, pa je odgovor odmah tu. Ostale slike pokazuju šta bi bilo za druge brojeve." : "On sam nije u skupu."}` });
      f.push({ ...base, look: { ...walk, ...hit }, top: "polje po polje", right: `praznih usput: ${steps}`, say: `Najprostije je ići redom dok se ne naiđe na zauzeto. Ovde se pređe ${count(steps, "prazno polje", "prazna polja", "praznih polja")}${ans === null ? ", i to do samog kraja" : ""}. U rasponu od 32 bita praznina može da ima i četiri milijarde polja.` });
      f.push({ ...base, rows: { [r]: "idle" }, look: here, top: `${x} = ${r} · 16 + ${col(x)}`, right: `red ${r}`, say: `Broj se preseče na dva dela: ${r} kaže koji je red, a ${col(x)} koje mesto u njemu. ${last < 0 ? "U tom redu nema nijednog člana." : last < x ? `Poslednji član u tom redu je ${last}, a to je pre ${x}.` : `U tom redu ima članova i od ${x} nadalje, pa je odgovor tu.`} Ako se za svaki red zna <b>poslednji član</b>, to se vidi bez hodanja po redu.` });
      const full = rowsOf(list), nr = full.filter((q) => q > r).sort((a, b) => a - b)[0];
      f.push({ ...base, side: full, sideName: "ima?", sideLook: nr === undefined || same ? {} : { [nr]: "active" }, look: here, top: "koji redovi nisu prazni", right: `nepraznih: ${full.length} od 16`, say: `Desno je uz svaki red zapisano da li ima ijednog člana. ${same ? "Ovog puta ne treba, jer je odgovor u istom redu. Kad nije" : "Pošto u ovom redu odgovora nema"}, pitanje postaje: koji je sledeći neprazan red? To je <b>isto pitanje</b>, samo na 16 brojeva.` });
      f.push({ ...base, side: full, sideName: "ima?", look: hit, top: ans === null ? "nijedan nije dovoljno veliki" : `sledeći je ${ans}`, right: ans === null ? "" : `red ${row(ans)}`, answer: answerOf(input), say: `${verdictText(input)}. Umesto jednog velikog pitanja ostala su dva manja: jedno u redu i jedno među redovima. Ako se deljenje ponovi i na njima, a svaki put se postave <b>oba</b>, pitanja se udvostručuju, i od uštede ne ostane ništa. Može li uvek da se postavi samo jedno?` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), label("hd", GX, GY - 10, "broj je 16 · red + mesto"), ...board(f), label("lg", GX, GH - 8, "levo je redni broj reda; u zauzetom polju piše broj")],
  };

  // ---------- 1. uređen niz ----------
  const AW = 86, AX = 28;
  const sorted = {
    id: "niz", tab: "1. Uređen niz", name: "Uređen niz", file: "sorted", title: "Samo članovi, uređeni, a traži se polovljenjem", height: 250,
    time: "O(log n)", space: "O(n)",
    lead: "Prazna polja se i ne pamte. Traženje polovi broj članova, ali upis pomera sve veće za jedno mesto.",
    pro: "Četiri bajta po članu i nekoliko redova koda; raspon ne mora da se zna", con: "Upis i brisanje pomeraju ostatak niza",
    article: [
      ["Ideja", `
        <p>Članovi stoje u ${concept("vec", "<code>Vec</code>")}-u, od najmanjeg do najvećeg. ${concept("partition-point", "<code>partition_point</code>")} polovljenjem nađe koliko ih je manjih od x, i baš na tom mestu stoji odgovor.</p>`],
      ["Zašto je tačno", `
        <p>Uslov „manji od x“ je u uređenom nizu tačan na početku, a od nekog mesta nadalje netačan. Prvo mesto na kom nije tačan je najmanji član koji nije manji od x. Ako takvog mesta nema, ${code("get")} vrati ${code("None")}.</p>`],
      ["Cena izmene", `
        <p>Mesto se nađe brzo, ali novi član mora da stane između dva postojeća. Svi veći se pomeraju, u proseku pola niza. Za hiljadu članova je to sitnica, a za milion su to dva megabajta po jednom upisu.</p>`],
      ["Kad je dovoljno", `
        <p>Kad se skup napuni jednom, a posle se samo pita. Tada je teško naći nešto jednostavnije ili manje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("binary_search")} vraća ${code("Ok(mesto)")} ako broj postoji, a ${code("Err(mesto)")} gde bi trebalo da stoji. Upisu treba drugo, a brisanju prvo.</li>
        <li>${code("let Err(at) = … else")} u jednom redu kaže šta se očekuje, a šta prekida funkciju: ${concept("let-else", "let-else")}.</li></ul>`],
    ],
    frames(input) {
      const { list, x } = input, f = [], a = [];
      f.push({ a: [], top: "prazan skup", right: "članova: 0", hl: ["values: Vec<u32>,"], say: "Niz na početku nema ništa. Raspon se nigde ne spominje." });
      for (const v of list) {
        const at = a.filter((y) => y < v).length, moved = a.length - at; a.splice(at, 0, v);
        f.push({ a: [...a], look: Object.fromEntries(a.map((y, i) => [y, i === at ? "active" : i > at ? "compare" : "idle"])), top: `upisuje se ${v}`, right: `pomereno: ${moved}`, hl: ["self.values.insert(at, value);"], say: moved ? `${v} ide na mesto ${at}. ${plural(moved, "Pomera", "Pomeraju", "Pomera")} se ${count(moved, "veći član", "veća člana", "većih članova")}.` : `${v} je najveći do sada, pa ide na kraj, bez pomeranja.` });
      }
      let lo = 0, hi = a.length, n = 0;
      while (lo < hi) {
        const mid = (lo + hi) >> 1, less = a[mid] < x; n++;
        f.push({ a: [...a], look: Object.fromEntries(a.map((y, i) => [y, i === mid ? "active" : i < lo || i >= hi ? "dim" : "idle"])), mid, top: `koji je sledeći, od ${x}?`, right: `poređenja: ${n}`, hl: ["let at = self.values.partition_point(|&value| value < from);"], say: `Na sredini je ${a[mid]}. ${less ? `Manji je od ${x}, pa otpada zajedno sa svima levo.` : `Nije manji od ${x}, pa je on odgovor ili je odgovor levo od njega.`}` });
        if (less) lo = mid + 1; else hi = mid;
      }
      f.push({ a: [...a], look: Object.fromEntries(a.map((y, i) => [y, i === lo ? "found" : "dim"])), top: "granica je nađena", right: `poređenja: ${n}`, answer: answerOf(input), hl: ["self.values.get(at).copied()"], say: `${lo < a.length ? `Na mestu ${lo} je <b>${a[lo]}</b>` : "Granica je iza poslednjeg člana, pa odgovora <b>nema</b>"}. Za milion članova bi poređenja bilo dvadesetak. To što su brojevi iz malog raspona ničim nije iskorišćeno.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...Array.from({ length: MOST }, (_, i) => label("i" + i, AX + i * (AW + 2) + AW / 2, 146, String(i), { anchor: "middle" })), ...f.a.map((v, i) => mark.cell("a" + v, AX + i * (AW + 2), 84, AW, 40, String(v), { size: 16, state: f.look[v] })), ...(f.mid !== undefined ? [label("m", AX + f.mid * (AW + 2) + AW / 2, 72, "sredina", { anchor: "middle" })] : []), label("lg", AX, 210, f.a.length ? "ispod je mesto u nizu" : "niz je prazan")],
  };

  // ---------- 2. van Emde Boas ----------
  // Isto kao veb.rs sa BASE = 2: raspon od dva bita je reč, a veći ima min, max, sažetak i kante.
  const part = (bits) => (bits <= 2 ? { bits, set: new Set() } : { bits, min: null, max: null, summary: null, kids: [] });
  const ends = (p) => (p.bits <= 2 ? (p.set.size ? [Math.min(...p.set), Math.max(...p.set)] : null) : p.min === null ? null : [p.min, p.max]);
  const range = (p) => 2 ** p.bits;
  function put(p, v, name, log) {
    if (p.bits <= 2) { p.set.add(v); log.push({ name, range: range(p), text: `reč: pali se bit ${v}` }); return; }
    if (p.min === null) { p.min = p.max = v; log.push({ name, range: range(p), text: `bilo je prazno: min = max = ${v}`, quick: true }); return; }
    const low = p.bits >> 1; let swap = "";
    if (v < p.min) { swap = `min je sada ${v}, dalje ide ${p.min}`; [v, p.min] = [p.min, v]; }
    p.max = Math.max(p.max, v);
    const hi = v >> low, lo = v & (2 ** low - 1), kid = (p.kids[hi] ??= part(low)), fresh = !ends(kid);
    log.push({ name, range: range(p), text: swap || `u kantu ${hi}, na mesto ${lo}`, kid: hi, fresh });
    if (fresh) put((p.summary ??= part(p.bits - low)), hi, "sažetak", log);
    put(kid, lo, `kanta ${hi}`, log);
  }
  function ask(p, x, name, log) {
    const step = (o) => log.push({ name, range: range(p), x, ...o }), e = ends(p);
    if (p.bits <= 2) { const r = nextOf([...p.set], x); step({ kind: "word", text: r === null ? "reč: nema više bitova" : `reč: prvi upaljen bit je ${r}`, got: r }); return r; }
    if (!e) { step({ kind: "none", text: "prazno", got: null }); return null; }
    if (x <= e[0]) { step({ kind: "min", text: `min je ${e[0]}, i to je odgovor`, got: e[0] }); return e[0]; }
    if (x > e[1]) { step({ kind: "none", text: `max je ${e[1]}, dakle nema`, got: null }); return null; }
    const low = p.bits >> 1, hi = x >> low, lo = x & (2 ** low - 1), kid = p.kids[hi], ke = kid && ends(kid);
    if (ke && lo <= ke[1]) { step({ kind: "own", text: `kanta ${hi} ima max ${ke[1]}: ulazi se`, hi, lo, max: ke[1] }); return hi * 2 ** low + ask(kid, lo, `kanta ${hi}`, log); }
    step({ kind: "over", text: ke ? `kanta ${hi} ima max ${ke[1]}: preskače se` : `kanta ${hi} je prazna: preskače se`, hi, lo, max: ke?.[1] });
    const h = ask(p.summary, hi + 1, "sažetak", log), first = ends(p.kids[h])[0];
    log.push({ name, range: range(p), kind: "first", text: `kanta ${h} ima min ${first}`, h, first, got: h * 2 ** low + first });
    return h * 2 ** low + first;
  }
  const veb = {
    id: "veb", tab: "2. Van Emde Boas", name: "Van Emde Boas", file: "veb", title: "Uvek samo jedno pitanje, na upola manje bitova", height: GH,
    time: "O(log log U), U je raspon", space: "O(U)",
    lead: "Raspon se deli na onoliko kanti koliko svaka ima mesta, a kanta je ista struktura, samo manja. Uz svaku su najmanji i najveći član, pa se unapred zna u koju stranu se ide.",
    pro: "Najmanje koraka od svih: za brojeve od 32 bita samo tri deljenja do jedne reči", con: "Mnogo sitnih delova na heap-u, i najviše koda; dno mora da bude reč da bi se isplatilo",
    article: [
      ["Ideja", `
        <p>Broj od osam bitova se preseče na pola: gornja četiri bita su kanta, a donja četiri mesto u njoj. Kanta je opet skup brojeva, samo od četiri bita, i u njoj se radi isto. <b>Sažetak</b> je skup rednih brojeva nepraznih kanti, i on je ista struktura.</p>
        <p>Svaki deo pamti i svoj najmanji i najveći član. To su dva broja, a od njih zavisi cela brzina.</p>`],
      ["Zašto je dovoljno jedno pitanje", `
        <p>Kad se traži sledeći od x, prvo se pogleda najveći član njegove kante. Ako nije manji od traženog mesta, odgovor je <b>sigurno u toj kanti</b>, i ulazi se samo u nju. Ako jeste, u toj kanti odgovora sigurno nema, pa se pita samo sažetak: koja je sledeća neprazna kanta. Njen najmanji član se već zna, i u nju se ne ulazi.</p>
        <p>U oba slučaja ostaje jedno pitanje, na upola manje bitova.</p>`],
      ["Složenost", `
        <p>Broj bitova se polovi: 32, 16, 8, 4, 2, 1. Broj polovljenja je logaritam broja bitova, a broj bitova je logaritam raspona, i otuda dvostruki logaritam. Broj članova se nigde ne pojavljuje.</p>
        <p>U kodu se staje na šest bitova, jer reč od 64 bita na to pitanje odgovara jednom naredbom. Brojevi od 32 bita zato prođu kroz tri deljenja: 32, 16 i 8 bitova, pa reč.</p>`],
      ["Zašto najmanji nije u kanti", `
        <p>Najmanji član stoji samo uz svoj deo, i u kante se ne upisuje. Zahvaljujući tome je upis u praznu kantu gotov odmah. Kad se upisuje u praznu kantu, mora da se upiše i u sažetak, pa bi bez ovoga to bila dva puna silaska. Ovako je jedan od njih uvek trenutan. Isto važi za brisanje, i vidi se u tabu „Dublje“.</p>`],
      ["Koliko memorije", `
        <p>Neprazan deo pravi niz za sve svoje kante odjednom. Za 32 bita je to na vrhu 65.536 mesta, i za skup od dva člana. Kante se pune tek kad u njih nešto stigne, pa redak skup ne zauzme ceo raspon, ali po članu troši mnogo.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("BASE")} je ${page("rust_patterns/const_generics", "parametar tipa koji je broj")}: na slici je 2, u merenju 6, a „iz knjige“ je 1. Kod je isti.</li>
        <li>Tip sadrži samog sebe, pa mora preko ${code("Box")}-a. ${code("Option")} oko njega znači da prazan deo ne zauzima ništa na heap-u.</li>
        <li>Prazan skup je ${code("min > max")}, umesto posebne oznake. Kad se skup isprazni, kante se ne oslobađaju, da ih sledeći upis ne bi pravio ponovo.</li></ul>`],
    ],
    frames(input) {
      const { list, x } = input, f = [], root = part(8), told = {};
      const snap = (members, o) => { const s = root.summary ? [...Array(16).keys()].filter((h) => root.kids[h] && ends(root.kids[h])) : []; f.push({ members, side: s, sideName: "sažetak", look: {}, log: [], e: ends(root), ...o, look: { ...(root.min === null ? {} : { [root.min]: "seen" }), ...o.look } }); };
      snap([], { top: "prazan skup", right: "", hl: ["let root = Part::EMPTY;"], say: "Red je jedna kanta od 16 brojeva. Desno od table je sažetak: koje kante nisu prazne. Najmanji i najveći član celog raspona stoje posebno." });
      list.forEach((v, i) => {
        const log = [], old = root.min; put(root, v, "ceo raspon", log);
        const first = log[0], swapped = old !== null && v < old, goes = swapped ? old : v, quick = log.at(-1).quick;
        const say = old === null ? `${v} je prvi. Upisuje se samo kao najmanji i najveći, i <b>nijedna kanta se ne dira</b>. Na tabli je zato drugačije obojen.`
          : `${swapped ? `${v} je manji od najmanjeg, pa zauzima njegovo mesto, a u kantu ide stari najmanji, ${old}. ` : ""}${goes} = ${row(goes)} · 16 + ${col(goes)}. ${first.fresh ? `Kanta ${row(goes)} je bila prazna, pa se upisuje i u sažetak.${quick && !told.quick ? " Zato upis u samu kantu ne ide dublje: prazna kanta samo zapamti najmanji i najveći." : ""}` : `Kanta ${row(goes)} već ima članova, pa se <b>sažetak ne menja</b>. Ide se samo u kantu.`}`;
        if (first.fresh && quick) told.quick = true;
        const hl = old === null ? ["(big.min, big.max) = (value, value);"] : [...(swapped ? ["std::mem::swap(&mut value, &mut big.min);"] : []), ...(first.fresh ? ["big.summary.insert(high as u32, bits - low);"] : []), "own.insert(rest, low)"];
        snap(list.slice(0, i + 1), { look: { [v]: "active", ...(swapped ? { [old]: "active" } : {}) }, sideLook: old !== null && first.fresh ? { [row(goes)]: "active" } : {}, log, top: `upisuje se ${v}`, right: `poziva: ${log.length}`, hl, say });
      });
      const log = [], ans = ask(root, x, "ceo raspon", log), here = { [x]: "active" };
      log.forEach((s, i) => {
        const sofar = log.slice(0, i + 1), deep = s.name !== "ceo raspon", look = { ...here }, sideLook = {};
        let say, hl;
        if (s.kind === "min") { say = `${deep ? `U delu „${s.name}“ se traži od ${s.x}. ` : ""}Najmanji član je ${s.got}, a on nije manji od ${s.x}. Gotovo, bez ulaska u kante.`; hl = ["if from <= min {"]; }
        else if (s.kind === "none") { say = `Najveći član je ${ends(root)[1]}, a traži se od ${s.x}. Odgovora nema, i to se vidi iz prvog broja.`; hl = ["if from > max {"]; }
        else if (s.kind === "word") { say = `Raspon od ${s.range} broja je jedna reč. Prvi upaljen bit od mesta ${s.x} nadalje je ${s.got}, i to se dobija bez daljeg deljenja.`; hl = ["return (rest != 0).then(|| from + rest.trailing_zeros());"]; }
        else if (s.kind === "own") { say = `${deep ? `U delu „${s.name}“: ` : ""}${s.x} = ${s.hi} · ${Math.sqrt(s.range)} + ${s.lo}. Kanta ${s.hi} ima najveći član na mestu ${s.max}, a on nije pre mesta ${s.lo}. Odgovor je zato sigurno u njoj, i <b>sažetak se ne pita</b>.`; hl = ["return Some((high as u32) << low | own.next(rest, low)?);"]; }
        else if (s.kind === "over") { say = `${deep ? `U delu „${s.name}“: ` : ""}${s.x} = ${s.hi} · ${Math.sqrt(s.range)} + ${s.lo}. ${s.max === undefined ? `Kanta ${s.hi} je prazna` : `Kanta ${s.hi} ima najveći član na mestu ${s.max}, a to je pre mesta ${s.lo}`}. U nju se zato <b>ne ulazi</b>, nego se sažetak pita za sledeću nepraznu kantu.`; hl = ["let high = big.summary.next(high as u32 + 1, bits - low)?;"]; if (!deep) sideLook[s.hi] = "compare"; }
        else { say = `${deep ? `U delu „${s.name}“: s` : "S"}ledeća neprazna je kanta ${s.h}. Njen najmanji član je na mestu ${s.first}, i to već piše uz nju: ${s.h} · ${Math.sqrt(s.range)} + ${s.first} = ${s.got}.`; hl = ["Some(high << low | first)"]; if (!deep) { sideLook[s.h] = "active"; look[s.got] = "active"; } }
        snap(list, { look, sideLook, log: sofar, top: `koji je sledeći, od ${x}?`, right: `koraka: ${i + 1}`, hl, say });
      });
      const calls = log.filter((s) => s.kind !== "first").length;
      snap(list, { look: ans === null ? {} : { [ans]: "active" }, log, top: ans === null ? "odgovora nema" : `odgovor je ${ans}`, right: `poziva: ${calls}`, answer: answerOf(input), hl: ["pub fn next(&self, from: u32) -> Option<u32> {"], say: `${verdictText(input)}, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}. Nijedan poziv nije napravio dva nova, i zato ih je najviše onoliko koliko puta broj bitova može da se prepolovi.` });
      return f;
    },
    draw(f) {
      const names = f.log.map((s, i) => [label("pn" + i, PX, GY + 42 + i * 48, `${s.name}, ${count(s.range, "broj", "broja", "brojeva")}${s.x === undefined ? "" : s.kind === "first" ? "" : `, od ${s.x}`}`), mark.cell("pc" + i, PX, GY + 48 + i * 48, PW, 24, s.text, { size: 12, state: i === f.log.length - 1 ? "active" : "idle" })]).flat();
      return [...top(f.top, f.right), label("hd", GX, GY - 10, "red je kanta, broj je 16 · kanta + mesto"), ...board(f), label("pm", PX, GY + 12, f.e ? `ceo raspon: min ${f.e[0]}, max ${f.e[1]}` : "ceo raspon: prazan"), ...names, label("lg", GX, GH - 8, "drugačije obojen je najmanji: on nije ni u jednoj kanti")];
    },
  };

  // ---------- 3. nivoi ----------
  const levels = {
    id: "nivoi", tab: "3. Bitovi u nivoima", name: "Bitovi u nivoima", file: "levels", title: "Reč bitova, a iznad nje bit koji kaže da reč nije prazna", height: GH, best: true,
    time: "O(log₆₄ U), U je raspon", space: "O(U)",
    lead: "Jedan bit po broju. Prazne reči se preskaču pomoću još jednog niza bitova iznad, u kom je bit za celu reč. Na slici reč ima 16 bitova, a u stvarnom kodu 64.",
    pro: "Najbrže u gustom rasponu; malo koda, bez pokazivača, i jedva više od jednog bita po broju", con: "Memorija je unapred cela, i za prazan skup; za 32 bita je to pola gigabajta",
    article: [
      ["Ideja", `
        <p>Najniži nivo je ${page("data_structures/bitset", "Bitset")}: bit za svaki broj. Nivo iznad ima bit za svaku <b>reč</b> ispod, upaljen kad reč nije nula. Tako do jedne reči na vrhu. To je ista podela kao kod van Emde Boas stabla, samo što se bitovi broja ne polove, nego se uvek odseče šest.</p>`],
      ["Naviše pa naniže", `
        <p>U reči u kojoj je x odbace se bitovi ispod njega. Ako je nešto ostalo, najniži upaljen bit je odgovor. Ako nije, pitanje se prenosi nivo iznad: koja je prva neprazna reč <b>posle</b> ove. Kad se na nekom nivou nađe, silazi se, i u svakoj reči se uzima najniži bit.</p>`],
      ["Zašto je tačno", `
        <p>Upaljen bit iznad znači da u toj reči ima bar jedan bit, pa silazak nikad ne stigne u prazno. Naviše se ide samo kad u reči nema ničega od traženog mesta nadalje, a sledeća reč sadrži samo veće brojeve. Zato je njen najniži bit najmanji koji dolazi u obzir.</p>`],
      ["Zašto izmena najčešće staje odmah", `
        <p>Nivo iznad se menja samo kad reč iz prazne postane neprazna, ili obrnuto. U gustom skupu se to retko dešava, pa je upis jedna reč u memoriji.</p>`],
      ["Složenost", `
        <p>Za raspon od milion brojeva, 20 bitova, postoje četiri nivoa. Za svih 32 bita ih je šest. Van Emde Boas stablo tu ima manje koraka, ali se razlika svodi na nekoliko čitanja, dok su ovde koraci jeftiniji: nema pokazivača, a mesto u nivou se računa iz samog broja.</p>`],
      ["Memorija", `
        <p>Bit po broju, a svi nivoi iznad zajedno dodaju oko jedan i po odsto. Za 20 bitova je to 133 kilobajta. Za 32 bita je 545 megabajta, i za skup od dva člana. Linux doduše fizičku memoriju obično dodeli tek stranicama koje se dirnu, ali se na to ne treba oslanjati.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("trailing-zeros-i-count-ones", "<code>trailing_zeros</code>")} je mesto najnižeg upaljenog bita. Za nulu vrati 64, i zato se prvo proverava ${code("rest != 0")}.</li>
        <li>${code("level.get(word)?")} pokriva i kraj: kad je sledeća reč iza poslednje, odgovora nema.</li>
        <li>${code("const { assert!(…) }")} proverava ${code("SHIFT")} pri prevođenju, pa pogrešna širina ne može ni da se pokrene.</li></ul>`],
    ],
    frames(input) {
      const { list, x } = input, f = [], told = {};
      const word = (m, r) => Array.from({ length: 16 }, (_, i) => (m.includes(r * 16 + i) ? 1 : 0));
      const snap = (members, o) => f.push({ members, side: rowsOf(members), sideName: "nivo 1", look: {}, ...o });
      snap([], { top: "dva nivoa", right: "reč ima 16 bitova", hl: ["levels.push(vec![0; 1 << left]);"], say: "Red je sada jedna reč, i u njoj 16 bitova. Kolona desno je nivo iznad: jedna jedina reč, sa po jednim bitom za svaki red. Sva memorija postoji od početka." });
      list.forEach((v, i) => {
        const was = list.slice(0, i), fresh = !was.some((y) => row(y) === row(v)), now = list.slice(0, i + 1);
        snap(now, { look: { [v]: "active" }, sideLook: fresh ? { [row(v)]: "active" } : {}, panel: [{ name: `reč ${row(v)}`, bits: word(now, row(v)), at: col(v) }], top: `upisuje se ${v}`, right: `izmenjeno reči: ${fresh ? 2 : 1}`, hl: [fresh ? "level[word] |= 1 << bit;" : "return before >> bit & 1 == 0;"], say: fresh ? `${v} = ${row(v)} · 16 + ${col(v)}: pali se bit ${col(v)} u reči ${row(v)}. ${told.a ? "Reč je bila prazna, pa i bit iznad." : "Ta reč je do sada bila nula, pa se pali i njen bit u nivou iznad."}` : `${v} = ${row(v)} · 16 + ${col(v)}. Reč ${row(v)} ni pre nije bila prazna, pa se nivo iznad <b>ne dira</b>.` });
        if (fresh) told.a = true;
      });
      const r = row(x), here = { [x]: "active" }, own = word(list, r), a = own.findIndex((b, i) => b && i >= col(x)), P = [{ name: `reč ${r}, od mesta ${col(x)}`, bits: own, from: col(x), hit: a }];
      let reads = 1;
      snap(list, { look: { ...here, ...(a >= 0 ? { [r * 16 + a]: "active" } : {}) }, panel: P, top: `koji je sledeći, od ${x}?`, right: `pročitano reči: ${reads}`, hl: ["let rest = level.get(word)? >> bit;", ...(a >= 0 ? ["at += rest.trailing_zeros() as usize;"] : [])], say: `Čita se reč ${r}, i odbace se bitovi pre mesta ${col(x)}. ${a >= 0 ? `Najniži od preostalih je na mestu ${a}, dakle ${r} · 16 + ${a} = ${r * 16 + a}. Više reči nije ni trebalo.` : "Ništa nije ostalo, a svih šesnaest polja je provereno odjednom."}` });
      if (a < 0) {
        const up = word(rowsOf(list), 0), h = up.findIndex((b, i) => b && i > r); reads++;
        P.push({ name: `nivo 1, od mesta ${r + 1}`, bits: up, from: r + 1, hit: h });
        snap(list, { look: here, sideLook: h >= 0 ? { [h]: "active" } : {}, panel: [...P], top: "naviše: koja reč nije prazna?", right: `pročitano reči: ${r === 15 ? 1 : reads}`, hl: ["at = word + 1;"], say: r === 15 ? "Ovo je bila poslednja reč, pa iza nje nema ničega." : `Pitanje se prenosi nivo iznad: prvi upaljen bit od mesta ${r + 1}. ${h >= 0 ? `To je ${h}, a sve prazne reči do nje su preskočene.` : "Nema ga, pa su sve dalje reči prazne."}` });
        if (h >= 0) {
          const w = word(list, h), lo = w.indexOf(1); reads++; P.push({ name: `reč ${h}, od početka`, bits: w, from: 0, hit: lo });
          snap(list, { look: { [h * 16 + lo]: "active" }, sideLook: { [h]: "active" }, panel: [...P], top: "naniže: najniži bit u toj reči", right: `pročitano reči: ${reads}`, hl: ["let first = lower[at].trailing_zeros() as usize;"], say: `U reči ${h} se uzima najniži bit, na mestu ${lo}: ${h} · 16 + ${lo} = ${h * 16 + lo}. Reč sigurno nije prazna, jer to kaže bit iznad nje.` });
        }
      }
      const total = r === 15 && a < 0 ? 1 : reads, ans = nextOf(list, x);
      snap(list, { look: ans === null ? {} : { [ans]: "active" }, panel: P, top: ans === null ? "odgovora nema" : `odgovor je ${ans}`, right: `ukupno reči: ${total}`, done: true, answer: answerOf(input), hl: ["pub fn next(&self, from: u32) -> Option<u32> {"], say: `${verdictText(input)}, a broj pročitanih reči je ${total}. Sa rečima od 64 bita isti ovaj raspon ima četiri reči i jednu iznad njih, a raspon od milion brojeva samo dva nivoa više.` });
      return f;
    },
    draw(f) {
      const p = (f.panel ?? []).flatMap((q, k) => [label("wn" + k, PX, GY + 24 + k * 78, q.name), ...q.bits.map((b, i) => mark.cell(`w${k}_${i}`, PX + i * 16, GY + 32 + k * 78, 15, 24, String(b), { size: 12, state: i === q.at || i === q.hit ? "active" : q.from !== undefined && i < q.from ? "dim" : b ? "found" : "idle" }))]);
      return [...top(f.top, f.right), label("hd", GX, GY - 10, "red je reč, broj je 16 · reč + bit"), ...board(f), ...p, label("lg", GX, GH - 8, f.panel ? "reč je desno ispisana od najnižeg bita; prigušeni su odbačeni" : "svako polje je jedan bit")];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["sorted", "uređen niz"], ["std", "BTreeSet"], ["veb_knjiga", "vEB do 1 bita"], ["veb", "vEB do reči"], ["levels", "nivoi"]];
  const compare = {
    nLabel: "broj članova skupa",
    layouts: [["usko", "sledeći, 20 bitova"], ["siroko", "sledeći, 32 bita"], ["izmena_usko", "izmena, 20 bitova"], ["izmena_siroko", "izmena, 32 bita"]],
    benchNote: "Nanosekunde <b>po upitu</b> za sledećeg od nasumičnog broja naviše, a kod izmene <b>po paru</b>: izađe nasumičan član i uđe nov broj. Članovi su nasumični, iz raspona od 20 bitova (oko milion brojeva) ili od 32 bita. „vEB do 1 bita“ je van Emde Boas stablo koje deli dok ne ostane jedan bit, a „do reči“ staje na 64 broja. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu, izmene posle jednog prolaza bez merenja (osim kod uređenog niza). Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: bitovi u nivoima",
    verdict(bench, fmt) {
      const N = 100000, S = 1000, B = 1000000, r = (x) => fmt(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : `${r(ns / 1e3)} µs`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brži` : mine / other >= 1.1 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brzi");
      const get = (key, n = N) => at(bench[key], n), tr = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([k]) => `<td>${show(x[k])}</td>`).join("")}</tr>`;
      const a = get("usko"), b = get("siroko"), bB = get("siroko", B), bS = get("siroko", S), total = (key, n, kind) => { const x = get(`memorija_${key}`, n)[kind] * n; return x < 1e6 ? `${r(x / 1e3)} KB` : `${r(x / 1e6)} MB`; };
      return `<p>Van Emde Boas stablo ima manje koraka kad raspon raste, ali u merenju to ne odlučuje. Raspon je ovde najviše 32 bita, pa je broj koraka u oba slučaja mala stalna granica: do četiri dela prema šest nivoa. Zato odlučuje izmereno vreme. U rasponu od 20 bitova, sa ${fmt(N)} članova, nivoi su od njega <b>${versus(a.levels, a.veb)}</b>, od uređenog niza ${versus(a.levels, a.sorted)}, a od ${code("BTreeSet")}-a ${versus(a.levels, a.std)}.</p>
        <table><thead><tr><th>n = ${fmt(N)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${tr("sledeći, 20 bitova", a, t)}${tr("sledeći, 32 bita", b, t)}${tr("izmena, 20 bitova", get("izmena_usko"), t)}${tr("izmena, 32 bita", get("izmena_siroko"), t)}${tr("bajtova po članu, 20 bitova", get("memorija_usko"), r)}${tr("bajtova po članu, 32 bita", get("memorija_siroko"), r)}</tbody></table>
        <ul><li><b>Gde gubi, redak skup u širokom rasponu:</b> za ${fmt(S)} članova od 32 bita nivoi zauzmu ${total("siroko", S, "levels")}, a van Emde Boas stablo ${total("siroko", S, "veb")}. Tada su prema njemu i ${versus(bS.levels, bS.veb)}: ${t(bS.levels)} prema ${t(bS.veb)}.</li>
        <li><b>Ako se skup ne menja:</b> uređen niz u širokom rasponu nalazi sledećeg za ${t(b.sorted)}, nivoi za ${t(b.levels)}, i to sa ${r(get("memorija_siroko").sorted)} bajtova po članu. Izmena ga na ${fmt(B)} članova košta ${t(get("izmena_siroko", B).sorted)}.</li>
        <li><b>Čisto van Emde Boas stablo</b>, koje deli do jednog bita, u rasponu od 20 bitova traži za ${t(a.veb_knjiga)}, a ono koje staje na reči za ${t(a.veb)}. Zaustavljanje na reči je ovde donelo više nego sama podela.</li>
        <li><b>U stvarnom programu:</b> raspon do nekoliko miliona i mnogo izmena, uzmi nivoe. Širok raspon ili nepoznat, uzmi ${code("BTreeSet")}: na ${fmt(B)} članova od 32 bita nalazi za ${t(bB.std)}, a van Emde Boas stablo za ${t(bB.veb)}.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U užem rasponu vreme nivoa <b>opada</b> kad članova ima više. Što je skup gušći, češće je odgovor već u prvoj reči. Kod uređenog niza i ${code("BTreeSet")}-a je obrnuto, jer njihova cena raste sa brojem članova.</p>
        <p>U širokom rasponu van Emde Boas stablo sa više članova usporava, iako je broj koraka isti. Razlog je memorija: svaki deo je poseban blok na heap-u, i kad ih je mnogo, gotovo svaki korak čeka na čitanje iz glavne memorije.</p>`],
      ["Kad bi dvostruki logaritam pobedio", `
        <p>Kad bi raspon bio mnogo veći od 32 bita. Za 64 bita nivoi imaju jedanaest koraka, a van Emde Boas stablo pet. Ali bit po broju je tada nemoguć, a i niz kanti na vrhu bi imao četiri milijarde mesta. Kante bi morale u heš mapu, a to je već druga struktura.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređen niz</th><th>van Emde Boas</th><th>nivoi</th></tr></thead><tbody>
        <tr><td>prethodni umesto sledećeg</td><td>mesto pre granice</td><td>isto, sa zamenjenim min i max; najmanji se proverava posebno</td><td>isto, sa ${code("leading_zeros")}</td></tr>
        <tr><td>vrednost uz svaki broj</td><td>drugi niz, pomera se zajedno</td><td colspan="2">poseban niz po broju, ili mapa</td></tr>
        <tr><td>koliko članova je manje od x</td><td>gotovo, to je mesto</td><td>broj članova u svakom delu</td><td>zbirovi po rečima; vidi ${page("data_structures/bitset", "Bitset")}</td></tr>
        <tr><td>presek dva skupa</td><td>spajanje</td><td>član po član</td><td>${code("&")} po rečima, pa se nivoi iznad obnove</td></tr></tbody></table>`],
      ["Odakle ideja", `
        <p>Strukturu je 1975. opisao Peter van Emde Boas, u radu „Preserving order in a forest in less than logarithmic time“. Naslov kaže šta je bilo novo: uređen skup u kom je operacija jeftinija od logaritma.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>${code("BTreeSet")}</b> je u merenju kao mera, a kako radi iznutra je na stranici ${page("data_structures/b_tree", "B-tree")}. U standardnoj biblioteci se pitanje piše ${code("skup.range(x..).next()")}.</li>
        <li><b>Kante u heš mapi</b>, da memorija zavisi od broja članova, a ne od raspona. Svaki korak tada plaća i heš.</li>
        <li><b>Samo jedan nivo bitova</b>, sa hodanjem po rečima. U gustom skupu je i to dovoljno, a u retkom prelazi hiljade praznih reči.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const figures = {
    "Zašto dva pitanja nisu malo više od jednog": {
      label: "Koliko pitanja se postavi na kom nivou, za broj od 16 bitova", height: 300,
      frames: () => [
        { n: 1, say: "Broj od 16 bitova. Prvo pitanje je uvek jedno." },
        { n: 2, say: "Posle prvog deljenja ostaje po osam bitova. Levo se postavi samo jedno pitanje, a desno i kanti i sažetku." },
        { n: 3, say: "Desno svako od dva postavi po dva nova, pa ih je četiri." },
        { n: 5, say: "Do jednog bita: levo je pet pitanja ukupno, a desno 31. To je onoliko koliko bi trebalo i <b>bez deljenja</b>, bit po bit, pa još i više. Zato je jedino važno da se nikad ne pita dvaput." },
      ],
      draw(f) {
        const out = [strong("a", 90, 26, "jedno pitanje"), strong("b", 330, 26, "oba pitanja")];
        for (let d = 0; d < f.n; d++) {
          const y = 44 + d * 46, n = 2 ** d, w = 400 / n;
          out.push(label("l" + d, 8, y + 20, count(16 / n, "bit", "bita", "bitova")), mark.cell("o" + d, 90, y, 110, 30, "1", { size: 14, state: "found" }));
          for (let i = 0; i < n; i++) out.push(mark.cell(`t${d}_${i}`, 330 + i * w, y, w - 3, 30, i || n > 1 ? "" : "1", { size: 14, state: "compare" }));
        }
        return [...out, label("s1", 90, 290, `ukupno: ${f.n}`), label("s2", 330, 290, `ukupno: ${2 ** f.n - 1}`)];
      },
    },
    "Kako se briše najmanji": {
      label: "Skup 2, 5, 7, 13 u rasponu od 16, četiri kante po četiri broja", height: 270,
      frames: () => [
        { min: 2, k: { 1: [5, 7], 3: [13] }, say: "Najmanji, 2, stoji samo sa strane. Kanta 0 je zato prazna, i u sažetku su samo kante 1 i 3." },
        { min: null, k: { 1: [5, 7], 3: [13] }, hot: 5, say: "Briše se 2. Novi najmanji se nađe bez pretrage: prva kanta iz sažetka je 1, a njen najmanji član je 5." },
        { min: 5, k: { 1: [7], 3: [13] }, say: "5 izlazi iz kante i ide sa strane. Kanta 1 i dalje ima člana, pa se <b>sažetak ne menja</b>. Dublje se išlo samo jednom, u kantu." },
        { min: 7, k: { 3: [13] }, say: "Sada se briše 5, i na red dolazi 7. On je u kanti 1 bio jedini, pa je njegovo brisanje iz kante <b>trenutno</b>. Kanta je ostala prazna, i dublje se ide samo u sažetak." },
      ],
      draw(f) {
        const all = Object.values(f.k).flat();
        return [label("m", 16, 40, "sa strane"), mark.cell("min", 110, 20, 70, 32, f.min === null ? "?" : String(f.min), { size: 16, state: f.min === null ? "compare" : "seen" }), label("sn", 640, 72, "sažetak", { anchor: "middle" }),
          ...[0, 1, 2, 3].flatMap((k) => [label("k" + k, 16, 104 + k * 44, `kanta ${k}`), ...[0, 1, 2, 3].map((i) => { const v = k * 4 + i, on = all.includes(v); return mark.cell("c" + v, 110 + i * 110, 84 + k * 44, 104, 32, on ? String(v) : "", { size: 15, state: f.hot === v ? "active" : on ? "found" : "dim" }); }), mark.cell("s" + k, 605, 84 + k * 44, 70, 32, f.k[k] ? "1" : "", { size: 15, state: f.k[k] ? "found" : "dim" })])];
      },
    },
  };
  const deep = {
    title: "Van Emde Boas: polovi bitove, a ne članove", figures,
    article: [
      ["Problem", `
        <p>Binarna pretraga polovi <b>broj članova</b>. Posle svakog poređenja ih ostane upola manje, i brže od toga poređenjem ne ide. Ali broj nije samo nešto što se poredi: on ima bitove, i oni kažu gde stoji. Ako se u svakom koraku prepolovi <b>broj bitova</b>, od 32 se do jednog stigne za pet koraka.</p>`],
      ["Zašto dva pitanja nisu malo više od jednog", `
        <p>Podela na kante i sažetak sama po sebi ne donosi ništa. Prirodan postupak je: pitaj kantu, a ako nema odgovora, pitaj sažetak. U najgorem slučaju su to dva pitanja na polovini bitova. Udvostručavanje pitanja i polovljenje bitova se tačno potru, i ostaje onoliko koraka koliko ima bitova.</p>
        <p>Najmanji i najveći član postoje samo zbog toga: oni kažu odgovor na „ima li ga u kanti“ pre nego što se u kantu uđe.</p>`],
      ["Kako se briše najmanji", `
        <p>Brisanje može da dirne i kantu i sažetak, ali sažetak samo kad je kanta ostala prazna. A kanta ostaje prazna samo ako je izbrisani bio jedini, i tada je brisanje iz nje gotovo u jednom koraku. Opet je samo jedan od dva posla pravi.</p>
        <p>Najveći član se lako zaboravi: ako je izbrisan baš on, novi se čita iz poslednje neprazne kante, a ako nijedna nije ostala, jednak je najmanjem.</p>`],
      ["Analogija", `
        <p>Traženje sledeće otvorene prodavnice u gradu. Ako na uglu ulice piše do kog broja ima otvorenih, odmah se zna da li vredi ući u nju. Ako ne vredi, pita se samo za sledeću ulicu, a na njenom uglu piše i broj prve otvorene. Ni u jednom slučaju se ne obilaze obe.</p>`],
      ["Kako se implementira", `
        <ol><li>Prvo napravi dno: reč, sa ${code("trailing_zeros")}. Sve ostalo mora da radi i kad je to dno široko dva bita, jer se tako u testu prolazi kroz sve grane.</li>
        <li>Upis i ${code("next")} napiši pre brisanja, i proveri ih na svakom podskupu od osam brojeva: ima ih samo 256.</li>
        <li>Brisanje proveri u talasima: skup se napuni, pa isprazni, pa opet napuni. Greške u najvećem članu se vide tek posle pražnjenja.</li>
        <li>Neparan broj bitova se deli na nejednake delove. Sažetak dobija veći, i to mora da piše na svakom mestu gde se silazi.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> broj koraka ne zavisi ni od broja članova ni od njihovog rasporeda.</li>
        <li><b>Za:</b> najmanji i najveći član se znaju odmah, pa može da služi i kao red sa prioritetom za cele brojeve.</li>
        <li><b>Protiv:</b> radi samo za cele brojeve iz ograničenog raspona.</li>
        <li><b>Protiv:</b> memorija zavisi od raspona. Pravljenje samo onih delova koji trebaju to ublažava, ali ne uklanja.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/bitset", "Bitset")}</b>: šta sve jedna reč uradi odjednom.</li>
        <li><b>${page("data_structures/adaptive_radix_tree", "Adaptive radix tree")}</b>: isto hodanje po delovima broja, ali memorija prati broj članova.</li>
        <li><b>${page("data_structures/b_tree", "B-tree")}</b> i <b>${page("data_structures/skip_list", "Skip list")}</b>: uređen skup za bilo koji tip koji ume da se poredi.</li>
        <li><b>${page("data_structures/timing_wheel", "Timing wheel")}</b>: sledeći zakazani trenutak, kad se vreme samo pomera unapred.</li></ul>`],
    ],
  };

  LC.start({
    title: "Van Emde Boas tree", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Skup celih brojeva iz poznatog raspona, sa pitanjem ko je sledeći: podela na kante i sažetak polovi bitove u svakom koraku, a u praksi je pretiču bitovi u nivoima po 64.",
    input: {
      fields: [{ id: "list", label: "članovi (0 do 255)", size: 40 }, { id: "x", label: "od broja", size: 6 }],
      presets: [
        { label: "Sledeći je tek nekoliko redova dalje", values: { list: "35 3 38 200 201 44 130", x: "45" } },
        { label: "Sledeći je u istom redu", values: { list: "35 3 38 200 201 44 130", x: "36" } },
        { label: "Svaki upis je nov najmanji", values: { list: "240 180 120 77 30 9", x: "78" } },
        { label: "Svi su manji", values: { list: "12 7 99 100", x: "101" } },
        { label: "Broj je i sam u skupu", values: { list: "64 80 65 79", x: "79" } },
      ],
      parse(v) {
        const one = (s) => { if (!/^\d{1,3}$/.test(s) || Number(s) >= U) throw new Error(`„${s}“ nije ceo broj od 0 do 255.`); return Number(s); };
        const list = v.list.trim().split(/[\s,]+/).filter(Boolean).map(one);
        if (!list.length || list.length > MOST) throw new Error(`Za prikaz treba od 1 do ${MOST} brojeva.`);
        if (new Set(list).size !== list.length) throw new Error("Isti broj je upisan dvaput.");
        return { list, x: one(v.x.trim()) };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), n = 1 + below(MOST), near = rnd() < 0.5, from = below(200), set = new Set();
        while (set.size < n) set.add(near ? from + below(50) : below(U));
        const list = [...set];
        return { list, x: rnd() < 0.6 ? Math.min(255, Math.max(0, list[below(n)] - 2 + below(5))) : below(U) };
      },
      /** Nezavisno od scena: odgovor je član, nije manji od x, i između njih nema nijednog. */
      valid({ list, x }, ans) {
        if (ans === "nema") return list.every((v) => v < x);
        const a = Number(ans); return list.includes(a) && a >= x && !list.some((v) => v >= x && v < a);
      },
    },
    scenes: [task, sorted, veb, levels], compare, deep,
  });
})();
