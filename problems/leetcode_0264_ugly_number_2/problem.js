// Ugly Number II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const MAX_N = 15, P = [2, 3, 5];

  // ---------- račun ----------
  const isUgly = (x) => { for (const p of P) while (x % p === 0) x /= p; return x === 1; };
  /** Prvih n ružnih brojeva. */
  const first = (n) => { const out = []; for (let x = 1; out.length < n; x++) if (isUgly(x)) out.push(x); return out; };
  const from = (x) => P.filter((p) => x % p === 0);
  /** Redni broj rečima za prva mesta, inače sa tačkom. */
  const nth = (n) => `${n}.`;
  const and = (list) => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} i ${list.at(-1)}`);

  // ---------- crtanje ----------
  const CW = 46, X = (i, n) => (W - n * CW) / 2 + i * CW + 1, mid = (i, n) => X(i, n) + 22;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 18, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Red od n mesta; popunjena su prva `made`. */
  const seq = (y, n, made, look, title) => [label("st", X(0, n), y - 10, title), ...range(n).map((i) => mark.cell("u" + i, X(i, n), y, 44, 36, i < made ? first(n)[i] : "", { size: 16, state: i < made ? look(i) : "ghost" }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svaki ružan broj potiče od manjeg", height: 310,
    lead: "Ružan je pozitivan broj koji nema drugih prostih činilaca osim 2, 3 i 5. Poređani po veličini počinju sa 1, 2, 3, 4, 5, 6, 8. Koji je n-ti?",
    frames({ n }) {
      const u = first(n), last = u[n - 1], f = [], twice = u.filter((x) => from(x).length > 1), gone = last - n;
      f.push({ line: true, say: `Brojevi od 1 do ${Math.max(last, 10)}, a istaknuti su ružni. ${gone ? `Do broja ${last} ${plural(gone, "je ispao", "su ispala", "je ispalo")} ${gone} ${plural(gone, "broj", "broja", "brojeva")}.` : "Do traženog još nijedan nije ispao."} Dalje se proređuju: do sto ih je 34, a do milion samo 507.` });
      if (n > 1) {
        const x = twice.at(-1) ?? last, ps = from(x);
        f.push({ x, say: `Uzmi ${x}. Deljiv je sa ${and(ps)}. Kad se podeli, dobije se ${and(ps.map((p) => x / p))}, a i to ${ps.length > 1 ? "su ružni brojevi" : "je ružan broj"}, samo manji. Tako je za svaki osim jedinice: deljenjem se nijedan zabranjen činilac ne pojavi.` });
        f.push({ grid: true, say: "Isto to za sve odjednom. Kolona je ružan broj, a popunjeno polje kaže da je on 2, 3 ili 5 puta neki raniji. Prazna je samo kolona jedinice. Niz zato može da se <b>napravi od samog sebe</b>, bez ijedne provere." });
        f.push({ grid: true, trap: true, say: twice.length ? `Zamka: ${plural(twice.length, "istaknuta kolona ima", "istaknute kolone imaju", "istaknute kolone imaju")} više od jednog polja (${twice.join(", ")}). ${plural(twice.length, "Taj broj nastaje", "Ti brojevi nastaju", "Ti brojevi nastaju")} na više načina, a u nizu sme${plural(twice.length, "", "ju", "ju")} da stoj${plural(twice.length, "i", "e", "e")} samo jednom.` : "Do ovde svaka kolona ima po jedno polje. Već 6 bi imalo dva, 2 · 3 i 3 · 2, a u nizu sme da stoji samo jednom." });
      }
      f.push({ done: true, answer: last, say: `Odgovor je <b>${last}</b>. To je ${nth(n)} ružan broj po veličini. Jedinica se broji kao prva.` });
      return f;
    },
    draw(f, { n }) {
      const u = first(n), last = u[n - 1];
      if (f.line) return [label("a", 20, 60, "ružni su istaknuti"), ...range(Math.max(last, 10)).map((i) => mark.cell("n" + (i + 1), 20 + i * 30, 74, 28, 34, i + 1, { size: 14, state: isUgly(i + 1) ? (i + 1 === last ? "active" : "found") : "ghost" })), center("c", 170, `traži se ${nth(n)} istaknuti`, 17)];
      if (f.x) {
        const at = u.indexOf(f.x), ps = from(f.x), ids = ps.map((p) => u.indexOf(f.x / p));
        return [...seq(130, n, n, (i) => (i === at ? "active" : ids.includes(i) ? "compare" : "seen"), "ružni brojevi po veličini"), ...ids.map((i, k) => mark.arc("r" + ps[k], mid(i, n), mid(at, n), 128, { state: "compare" })), ...ids.map((i, k) => label("m" + ps[k], mid(i, n), 186, `· ${ps[k]}`, { anchor: "middle" })), center("c", 240, `${f.x} = ${ps.map((p) => `${p} · ${f.x / p}`).join(" = ")}`)];
      }
      if (f.grid) return [...seq(50, n, n, (i) => (f.trap && from(u[i]).length > 1 ? "compare" : "seen"), "ružni brojevi po veličini"), ...P.flatMap((p, r) => [...u.map((x, i) => (x % p ? mark.cell(`g${p}_${i}`, X(i, n), 104 + r * 48, 44, 36, "", { state: "dim" }) : mark.cell(`g${p}_${i}`, X(i, n), 104 + r * 48, 44, 36, `${p}·${x / p}`, { size: 13, state: f.trap && from(x).length > 1 ? "compare" : "active" })))]), center("c", 284, f.trap ? "više polja u koloni: isti broj više puta" : "svaki broj osim 1 ima bar jedno polje", 16)];
      return [...seq(90, n, n, (i) => (i === n - 1 ? "found" : "seen"), "ružni brojevi po veličini"), ...range(n).map((i) => label("ix" + i, mid(i, n), 146, i + 1, { anchor: "middle", size: 12 })), center("d", 210, `${nth(n)} ružan broj je ${last}`, 20)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za n = 10 je odgovor 12: redom su 1, 2, 3, 4, 5, 6, 8, 9, 10, 12. Izostali su 7 i 11. Šta je ružan broj i kako se prepoznaje, razrađeno je u prethodnom zadatku, <a href="../leetcode_0263_ugly_number/index.html">Ugly Number</a>. Ovde se to uzima kao poznato, a pitanje je kako da se do n-tog stigne bez obilaska svih brojeva.</p>`],
      ["Ključno zapažanje", `
        <p>Ako je x ružan i veći od 1, deljiv je bar jednim od 2, 3 i 5. Količnik nema nijedan nov prost činilac, pa je i on ružan, a manji je od x. Znači da je svaki ružan broj 2, 3 ili 5 puta neki koji u nizu stoji <b>pre</b> njega. Sve što treba za sledeći član već je poznato.</p>`],
      ["Koliko su retki", `
        <p>Do hiljadu ih je 86, do milion 507, a do najvećeg <code>i32</code> 1.691. Zadatak dozvoljava n do 1690, dakle skoro sve koji uopšte staju u tip. Poslednji dozvoljeni odgovor je 2.123.366.400. Više o tome je na stranici ${concept("glatki-brojevi", "Smooth numbers")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>n je od 1 do 1690.</li>
        <li>Odgovor staje u <code>i32</code>. Ali <b>kandidati</b> ne moraju: petostruki ružan broj ume da bude i preko deset milijardi.</li></ul>`],
      ["Zamka: isti broj na više načina", `
        <p>6 je 2 · 3 i 3 · 2, a 30 je 2 · 15, 3 · 10 i 5 · 6. Među prvih 1690 ružnih brojeva ih je čak 1.627 koji nastaju na bar dva načina. Rešenje koje to previdi neke brojeve prebroji dvaput, i vrati premali odgovor.</p>`],
    ],
  };

  // ---------- 1. provera redom ----------
  const each = {
    id: "provera", tab: "1. Provera redom", name: "Provera redom", file: "check_each", technique: ["Brute force"], title: "Proveri svaki broj i broji pogotke", height: 300,
    time: "O(K)", space: "O(1)",
    lead: "Brojevi se uzimaju redom od 1. Za svaki se skidaju činioci 2, 3 i 5, i ako ostane 1, brojač poraste. K u složenosti je sam odgovor.",
    pro: "Dve kratke petlje; za prvih desetak brojeva je i među najbržima", con: "Za n = 1690 prođe kroz preko dve milijarde brojeva",
    why: [["Prednost", "Koristi samo ono što već postoji iz prethodnog zadatka."], ["Mana", "Posao zavisi od veličine odgovora, a ne od n. Odgovor raste mnogo brže."]],
    frames({ n }) {
      const u = first(n), last = u[n - 1], f = [];
      let found = 0;
      f.push({ x: 0, found, hl: ["let mut found = 0;"], say: `Traži se ${nth(n)} ružan broj. Brojač kreće od nule, a prvi broj koji se proverava je 1.` });
      for (let x = 1; x <= last; x++) {
        const ok = isUgly(x), chain = [x];
        for (const p of P) while (chain.at(-1) % p === 0) chain.push(chain.at(-1) / p);
        if (ok) found++;
        const rest = chain.at(-1);
        f.push({ x, found, chain, hl: [ok ? "found += 1;" : "if is_ugly(x) {"], say: ok ? `${x === 1 ? "Jedinica nema šta da se deli, i ružna je." : `${x} se deljenjem svede na 1${chain.length > 2 ? "" : " posle samo jednog"}.`} Ružnih je sada ${found}.` : `${x} se zaustavi na ${rest}. ${x === 7 ? "Prvi promašaj: posao je urađen, a brojač stoji." : "Nije ružan."}` });
      }
      f.push({ x: last, found, done: true, answer: last, hl: ["while found < n {"], say: `Brojač je stigao do ${n}, i odgovor je <b>${last}</b>. ${last > n ? `Provereno je ${last} ${plural(last, "broj", "broja", "brojeva")}, a ${last - n} uzalud.` : "Ovde nijedna provera nije bila uzaludna."} Za n = 1000 bi ih bilo 51.200.000.` });
      return f;
    },
    draw(f, { n }) {
      const last = first(n)[n - 1], many = Math.max(last, 10);
      const m = [label("a", 20, 44, "brojevi redom"), ...range(many).map((i) => mark.cell("n" + (i + 1), 20 + i * 30, 56, 28, 34, i + 1, { size: 14, state: f.done && i + 1 === last ? "found" : i + 1 === f.x ? (isUgly(f.x) ? "active" : "compare") : i + 1 < f.x ? (isUgly(i + 1) ? "found" : "ghost") : "idle" }))];
      if (f.done) m.push(center("d", 170, `odgovor: ${last}`, 20));
      else if (f.chain) m.push(label("cl", 20, 130, "deli dok može"), ...f.chain.map((v, i) => mark.cell("c" + i, 20 + i * 80, 142, 54, 38, v, { size: 18, state: i < f.chain.length - 1 ? "seen" : v === 1 ? "found" : "compare" })), ...f.chain.slice(1).map((_, i) => mark.text("w" + i, 87 + i * 80, 167, "→", { anchor: "middle", size: 18 })));
      m.push(center("k", 250, `found = ${f.found} od ${n}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Najdirektnije čitanje zadatka. Provera je doslovno ona iz zadatka <a href="../leetcode_0263_ugly_number/index.html#skidanje">Ugly Number</a>, a oko nje je petlja koja broji.</p>`],
      ["Zašto je tačno", `
        <p>Brojevi se obilaze po veličini i nijedan se ne preskače. Broj kod kog brojač dostigne n ima tačno n − 1 ružnih ispred sebe, dakle on je n-ti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(K)</b>, gde je K odgovor. Pojedinačna provera ima u proseku manje od dva deljenja, pa se gubi u konstanti. <b>Memorija, O(1).</b></p>
        <p>Nevolja je odnos K i n. Za n = 100 je K = 1.536, za n = 1000 je 51.200.000, a za n = 1690 je 2.123.366.400.</p>`],
      ["Zašto brža provera ne pomaže", `
        <p>Provera može da se ubrza, ali milijarde brojeva i dalje moraju da se obiđu. Između dva poslednja dozvoljena ružna broja je skoro četrnaest miliona drugih. Rešenje mora da ih <b>preskoči</b>, a to može samo ako ih nikad ne napravi.</p>`],
      ["Kada je ipak dobro", `
        <p>Među prvih dvadeset brojeva je četrnaest ružnih, pa se na početku malo toga baca. Nema ni memorije koja se zauzima. Za tako malo n je u merenju ovo među najbržima. Uz to je pouzdan uzor za proveru ostalih rešenja.</p>`],
    ],
  };

  // ---------- 2. hip ----------
  const heap = {
    id: "hip", tab: "2. Hip", name: "Hip", file: "heap", technique: [], title: "Najmanji kandidat izlazi, tri nova ulaze", height: 330,
    time: "O(n log n)", space: "O(n)",
    lead: "U hipu čekaju kandidati za sledeći ružan broj. Najmanji se skine, a njegov dvostruki, trostruki i petostruki se dodaju. Isti broj koji stigne drugi put se preskoči.",
    pro: "Pravi samo ružne brojeve, a kod se lako proširi na drugi spisak činilaca", con: "U hip ulaze tri kandidata za svaki izvađeni, pa on raste, i mnogi su duplikati",
    why: [["Prednost", "Ne mora da se smisli kojim redom brojevi nastaju: o tome brine hip."], ["Mana", "Za n = 1690 se vadi 4.364 puta, a 2.674 su ponavljanja."]],
    frames({ n }) {
      const f = [];
      let h = [{ id: "s", v: 1 }], last = 0, found = 0, same = 0;
      const sorted = () => [...h].sort((a, b) => a.v - b.v || (a.id < b.id ? -1 : 1));
      const snap = (o) => f.push({ heap: sorted(), found, last, ...o });
      snap({ hl: ["BinaryHeap::from([Reverse(1_i64)])"], say: "U hipu je samo jedinica, ružan broj od kog nastaju svi ostali." });
      for (;;) {
        const top = sorted()[0], x = top.v;
        h = h.filter((e) => e !== top);
        if (x === last) {
          same++;
          snap({ out: top, dup: true, hl: ["if x == last {"], say: same === 1 ? `Opet ${x}. U hip je ušao dvaput: kao ${from(x)[0]} · ${x / from(x)[0]} i kao ${from(x)[1]} · ${x / from(x)[1]}. Jednaki su u hipu uvek jedan za drugim, pa je dovoljno uporediti sa poslednjim. <b>Preskače se.</b>` : `${x} je već upisan. Preskače se.` });
          continue;
        }
        last = x; found++;
        const end = found === n;
        snap({ out: top, hl: ["while let Some(Reverse(x)) = heap.pop() {"], say: found === 1 ? "Najmanji je jedinica, i ona je prvi ružan broj." : `Najmanji je ${x}. ${end ? `To je ${nth(n)} po redu, pa njegovi proizvodi više nisu potrebni.` : found === 2 ? `Sve što još nije u hipu veće je od njega, pa je baš on ${nth(found)} ružan broj.` : `To je ${nth(found)} ružan broj.`}` });
        if (end) break;
        h.push(...P.map((p) => ({ id: `${p}x${x}`, v: p * x, fresh: x })));
        snap({ out: top, now: x, hl: ["heap.extend([2, 3, 5].map(|p| Reverse(p * x)));"], say: found === 1 ? "Dodaju se 2 · 1, 3 · 1 i 5 · 1. Svaki je veći od broja koji je izašao, pa ništa što je već upisano ne može da zakasni." : `Ulaze ${P.map((p) => p * x).join(", ")}.` });
      }
      f.push({ heap: sorted(), found, last, done: true, answer: last, hl: ["last as i32"], say: `Odgovor je <b>${last}</b>. ${h.length ? `U hipu je ostalo ${h.length} ${plural(h.length, "kandidat koji nije bio potreban", "kandidata koja nisu bila potrebna", "kandidata koji nisu bili potrebni")}.` : "Hip je prazan, jer je odgovor bio već prvi broj."}` });
      return f;
    },
    draw(f, { n }) {
      const m = [...seq(40, n, f.found, (i) => (f.done && i === n - 1 ? "found" : i === f.found - 1 && !f.dup ? "active" : "seen"), "upisani ružni brojevi")];
      if (f.out && !f.done) m.push(label("ol", 300, 126, "x", { anchor: "end", size: 16 }), mark.cell("h" + f.out.id, 312, 100, 60, 40, f.out.v, { size: 20, state: f.dup ? "compare" : "active" }), label("ot", 386, 126, f.dup ? "isto što i last" : f.now ? "daje tri nova" : "najmanji u hipu"));
      if (f.done) m.push(center("d", 126, `odgovor: ${f.last}`, 20));
      m.push(label("hl", 31, 176, `hip, prikazan po veličini: ${f.heap.length}`));
      f.heap.forEach((e, i) => m.push(mark.cell("h" + e.id, 31 + (i % 14) * 50, 188 + Math.floor(i / 14) * 46, 46, 38, e.v, { size: 16, state: f.done ? "dim" : f.now && e.fresh === f.now ? "active" : i === 0 ? "compare" : "idle" })));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Iz svakog ružnog broja nastaju tri nova. Nevolja je redosled: iz 2 nastaje 10 pre nego što iz 3 nastane 6. ${concept("binaryheap", "Hip")} to rešava sam, jer uvek daje najmanjeg među svima koji čekaju.</p>`],
      ["Zašto se nijedan ne preskoči", `
        <p>Neka je x sledeći ružan broj po redu. On je 2, 3 ili 5 puta neki manji, a svi manji su već izvađeni. Kad je taj izvađen, x je dodat. Zato je x sigurno u hipu, a ničeg manjeg što nije već upisano nema.</p>`],
      ["Kako se prepoznaje duplikat", `
        <p>Jednaki brojevi iz hipa izlaze jedan za drugim, jer između njih nema ničega. Dovoljno je uporediti sa poslednjim upisanim. ${concept("hashset", "Skup")} viđenih, koji se često sreće, radi isto, ali uz svaki broj čuva i njegov heš.</p>`],
      ["Zamka: tip kandidata", `
        <p>Odgovor staje u <code>i32</code>, a kandidati ne. Za n = 1690 najveći dodati broj je 10.546.875.000. Zato je u hipu <code>i64</code>, i tek se na kraju pretvara u <code>i32</code>.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b>: za svaki upisani broj tri dodavanja i najviše tri vađenja. <b>Memorija, O(n)</b>: dodaje se tri, a skida u proseku manje. Za n = 1690 na kraju u hipu ostane 704.</p>`],
      ["Kako izbeći duplikate", `
        <p>Dovoljno je dogovoriti se da svaki broj nastaje samo na jedan način: prvo se množi dvojkama, zatim trojkama, pa peticama. Broj deljiv sa 5 tada daje samo svoj petostruki, broj deljiv sa 3 trostruki i petostruki, a stepen dvojke sva tri. Provera <code>x == last</code> više nije potrebna. Taj oblik je izmeren uz ostale, i nekoliko puta je brži od ovog, ali je i dalje sporiji od tri pokazivača.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>BinaryHeap</code> na vrhu drži najveći, pa se brojevi umotaju u ${concept("reverse", "Reverse")}.</li>
        <li><code>while let Some(Reverse(x))</code> u jednom potezu skine i odmota broj. Vidi ${concept("while-let", "while let")}.</li>
        <li><code>heap.extend(...)</code> prima niz od tri kandidata odjednom. Vidi ${concept("extend", "extend")}.</li></ul>`],
    ],
  };

  // ---------- 3. prebrojavanje ----------
  /** Stepeni dvojke puta `base` koji ne prelaze x. */
  const twosOf = (base, x) => { const out = []; for (let v = base; v <= x; v *= 2) out.push(v); return out; };
  const upTo = (x) => range(3).flatMap((c) => range(4).map((b) => twosOf(3 ** b * 5 ** c, x).length)).reduce((a, b) => a + b, 0);
  const counting = {
    id: "prebrojavanje", tab: "3. Prebrojavanje", name: "Prebrojavanje", file: "count", technique: ["Binary search", "Exponential search"], title: "Pogodi broj, pa izbroj koliko ih je do njega", height: 380,
    time: "O(n)", space: "O(1)",
    lead: "Koliko ružnih brojeva ima do x može da se izračuna bez nabrajanja. Čim to postoji, odgovor se traži polovljenjem: najmanji x do kog ih ima bar n.",
    pro: "Ne pamti nijedan ružan broj; daje i odgovor na pitanje koliko ih ima do date granice", con: "Za svako pogađanje broji sve ispočetka, pa je za veliko n sporije od tri pokazivača",
    why: [["Prednost", "Jedino rešenje osim početnog koje ne zauzima memoriju."], ["Mana", "Dve ideje koje treba dokazati, umesto jedne petlje."]],
    frames({ n }) {
      const f = [];
      let high = 1;
      for (;;) {
        const t = upTo(high), enough = t >= n;
        f.push({ x: high, t, low: null, high, hl: ["while up_to(high) < n {"], say: `${high === 1 ? `Prvo se traži granica do koje ih ima bar ${n}. ` : ""}Do ${high} ${plural(t, "je", "su", "je")} ${t} ${plural(t, "ružan broj", "ružna broja", "ružnih brojeva")}. ${enough ? "To je dovoljno, i granica je nađena." : "Premalo, pa se granica udvostruči."}` });
        if (enough) break;
        high *= 2;
      }
      const base = high >= 3 ? 3 : 1, list = twosOf(base, high);
      f.push({ x: high, t: upTo(high), low: null, high, focus: base, hl: ["total += rest.ilog2() + 1;"], say: `Kako se broji: u polju su brojevi ${base === 3 ? "3 · 1, 3 · 2, 3 · 4…" : "1, 2, 4, 8…"}, svaki dvostruko veći od prethodnog. ${high} / ${base} je ${Math.floor(high / base)}, i do toga ima ${list.length} ${plural(list.length, "stepen", "stepena", "stepena")} dvojke. Broj cifara u binarnom zapisu to kaže odmah, pa se brojevi u polju ne nabrajaju.` });
      let low = Math.floor(high / 2) + 1;
      if (low < high) f.push({ x: high, t: upTo(high), low, high, hl: ["let mut low = high / 2 + 1;"], say: `Do ${high / 2} ih je bilo premalo, a do ${high} dovoljno. Odgovor je dakle od ${low} do ${high}.` });
      while (low < high) {
        const m = low + Math.floor((high - low) / 2), t = upTo(m), few = t < n;
        const was = [low, high];
        if (few) low = m + 1; else high = m;
        f.push({ x: m, t, low: was[0], high: was[1], hl: ["if up_to(mid) < n {", few ? "low = mid + 1;" : "high = mid;"], say: `Sredina je ${m}, a do nje ${plural(t, "je", "su", "je")} ${t}. ${few ? "Premalo, pa je odgovor veći" : `Dovoljno, pa je odgovor ${m} ili manji`}: ${low === high ? `ostaje samo ${low}` : `od ${low} do ${high}`}.` });
      }
      f.push({ x: low, t: upTo(low), low, high, done: true, answer: low, hl: ["low as i32"], say: `Ostao je jedan broj, <b>${low}</b>. Do njega ih ima ${upTo(low)}, a do ${low - 1} samo ${low > 1 ? upTo(low - 1) : 0}. Zato je baš on ružan i ${nth(n)} po redu, iako to nigde nije posebno provereno.` });
      return f;
    },
    draw(f, { n }) {
      const GX = 82, m = [label("h", 20, 24, `ružni brojevi do ${f.x}: red je stepen petice, kolona stepen trojke`)];
      range(4).forEach((b) => m.push(label("cb" + b, GX + b * 168 + 81, 50, `3^${b} = ${3 ** b}`, { anchor: "middle", size: 13 })));
      range(3).forEach((c) => {
        m.push(label("rc" + c, 20, 82 + c * 50, `5^${c}`, { size: 13 }));
        range(4).forEach((b) => { const base = 3 ** b * 5 ** c, list = twosOf(base, f.x); m.push(mark.cell(`g${c}_${b}`, GX + b * 168, 58 + c * 50, 162, 40, list.join(" "), { size: 15, state: !list.length ? "ghost" : f.focus === base ? "active" : f.done && list.includes(f.x) ? "found" : "seen" })); });
      });
      m.push(center("t", 240, `ukupno ${f.t}, a treba ${n}: ${f.t < n ? "premalo" : "dovoljno"}`));
      const N = Math.max(f.high, 16) > 16 ? 32 : 16, step = N === 32 ? 22.5 : 45;
      m.push(label("sl", 20, 280, f.low == null ? "još se traži gornja granica" : "gde odgovor još može da bude"));
      range(N).forEach((i) => { const v = i + 1, inside = f.low == null ? v <= f.high : v >= f.low && v <= f.high; m.push(mark.cell("s" + v, 20 + i * step, 292, step - 2, 30, v, { size: N === 32 ? 12 : 15, state: f.done && v === f.x ? "found" : v === f.x ? "active" : inside ? "idle" : "dim" })); });
      if (f.done) m.push(center("d", 360, `odgovor: ${f.x}`, 20));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Zadatak se okrene. Umesto „koji je n-ti“ pita se „koliko ih ima do x“. Broj ružnih do x samo raste kad raste x, pa se granica na kojoj prvi put dostigne n nađe ${concept("binarna-pretraga", "binarnom pretragom")}. To je pretraga po odgovoru, a ne po nizu.</p>`],
      ["Kako se broji bez nabrajanja", `
        <p>Svaki ružan broj je 2<sup>a</sup> · 3<sup>b</sup> · 5<sup>c</sup>, na jedan jedini način. Za izabrane b i c, dvojki sme da bude onoliko koliko staje u x / (3<sup>b</sup> · 5<sup>c</sup>). Ako je taj količnik q, stepeni 1, 2, 4… do q ima ⌊log₂ q⌋ + 1. Pošto je zapis jedinstven, isti broj se nikad ne broji dvaput, i zamka sa duplikatima ovde ne postoji.</p>`],
      ["Zašto je nađeni broj ružan", `
        <p>Do x ih ima bar n, a do x − 1 manje od n. Broj se dakle promenio baš na x, a to može samo ako je x i sam ružan. Drugih ružnih na tom mestu nema, pa do x ima tačno n.</p>`],
      ["Zašto uzastopno deljenje daje pravi količnik", `
        <p>Umesto da se računa x / 15, deli se prvo sa 5 pa sa 3, i svaki put odbaci ostatak. Rezultat je isti: 100 / 5 / 3 je 20 / 3 = 6, a i 100 / 15 je 6. Za cele pozitivne brojeve to uvek važi. Tako stepeni trojke i petice ne moraju ni da se računaju, i ništa ne može da se prelije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>, iako se petlja po n nigde ne vidi. Parova (b, c) ima srazmerno kvadratu logaritma odgovora, a pogađanja srazmerno logaritmu. Zajedno je to treći stepen logaritma, a baš toliko ima i ružnih brojeva do odgovora, dakle n. Za n = 1690 su to 62 brojanja i ukupno 6.098 obrađenih parova. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("leading-zeros-i-ilog2", "ilog2")} je jedna naredba procesora. Za nulu prekida program, i zato petlja ide dok je <code>rest &gt; 0</code>.</li>
        <li>Tip je <code>u32</code>, a ne <code>i32</code>: za najveće n udvostručavanje stigne do 2<sup>31</sup>.</li>
        <li>Prvi deo je ${concept("eksponencijalna-pretraga", "eksponencijalna pretraga")}. Bez nje bi se polovilo od najvećeg <code>i32</code> i za n = 1.</li></ul>`],
    ],
  };

  // ---------- 4. tri pokazivača ----------
  const LANE = [92, 118, 144], BX = (k) => 50 + k * 230;
  const three = {
    id: "tri_pokazivaca", tab: "4. Tri pokazivača", name: "Tri pokazivača", file: "three_pointers", best: true, technique: ["Dynamic programming", "Merging sorted arrays"], title: "Tri uređena niza koji nastaju usput", height: 310,
    time: "O(n)", space: "O(n)",
    lead: "Dvostruki ružni brojevi su i sami uređeni po veličini, a isto važi i za trostruke i petostruke. Dovoljno je pamtiti dokle se u svakom od ta tri niza stiglo, i uvek uzeti najmanji od tri sledeća.",
    pro: "Nekoliko poređenja po broju, nijedan suvišan kandidat; najbrže za svako veće n", con: "Mora da pamti sve dosadašnje brojeve, i lako se pogreši kod jednakih",
    why: [["Zašto je izabrano", "Najbolja složenost, i najmanje vreme čim n nije sasvim malo."], ["Ključ", "Kandidata ima tri, a ne tri za svaki izvađeni broj."]],
    frames({ n }) {
      const u = [1], at = [0, 0, 0], f = [];
      let told = false;
      const val = () => P.map((p, k) => p * u[at[k]]), snap = (o) => f.push({ made: u.length, at: [...at], u: [...u], val: o.val ?? val(), ...o });
      snap({ hl: ["ugly.push(1);"], say: "Prvi ružan broj je 1. Sva tri pokazivača stoje na njemu, jer još nijedan broj nije pomnožen ni sa 2, ni sa 3, ni sa 5." });
      while (u.length < n) {
        const v = val(), next = Math.min(...v), hit = P.filter((_, k) => v[k] === next), i = u.length + 1;
        u.push(next);
        snap({ val: v, next, hl: ["let next = by2.min(by3).min(by5);", "ugly.push(next);"], say: i === 2 ? `Kandidati su 2 · 1, 3 · 1 i 5 · 1. Najmanji je 2, i on je sledeći ružan broj. Nijedan drugi ne može da bude manji: ostali nastaju iz istih nizova, ali kasnije.` : hit.length > 1 ? `Najmanji je ${next}, i nude ga ${hit.length === 2 ? "dva pokazivača" : "sva tri pokazivača"} odjednom: ${hit.map((p) => `${p} · ${next / p}`).join(" i ")}. Upisuje se jednom.` : `Od ${v.join(", ")} najmanji je ${next}.` });
        if (u.length === n) break;
        P.forEach((p, k) => { if (v[k] === next) at[k]++; });
        const now = val();
        snap({ moved: hit, hl: hit.map((p) => `by${p} = ${p} * ugly[i${p}];`), say: hit.length > 1 ? (told ? `Pomeraju se svi koji su ga dali: ×${hit.join(" i ×")}.` : (told = true, `Pomeraju se <b>oba</b>. Da se pomerio samo ×${hit[0]}, pokazivač ×${hit[1]} bi u sledećem krugu opet ponudio ${next}, i broj bi bio upisan dvaput. Zato su tri uslova odvojena, bez ${code("else")}.`)) : i === 2 ? `Broj je došao od ×2, pa se samo on pomera: sledeći koji čeka množenje sa 2 je ${u[at[0]]}, i daje ${now[0]}. Druga dva čekaju svoj red.` : `Pomera se samo ×${hit[0]}: sada nudi ${hit[0]} · ${u[at[P.indexOf(hit[0])]]} = ${now[P.indexOf(hit[0])]}.` });
      }
      f.push({ made: n, at: [...at], u: [...u], val: null, done: true, answer: u[n - 1], hl: ["ugly[n - 1]"], say: `Upisano je ${n} ${plural(n, "broj", "broja", "brojeva")}, i poslednji je odgovor: <b>${u[n - 1]}</b>. ${n > 1 ? `Za svaki je bilo dovoljno pogledati tri kandidata, i ništa nije upisano dvaput.` : "Petlja se nije izvršila nijednom."}` });
      return f;
    },
    draw(f, { n }) {
      const m = [...seq(40, n, f.made, (i) => (f.done && i === n - 1 ? "found" : i === f.made - 1 && f.next ? "active" : !f.done && f.at.includes(i) ? "compare" : "seen"), "ugly")];
      if (f.done) return [...m, center("d", 150, `odgovor: ${f.u[n - 1]}`, 20)];
      P.forEach((p, k) => {
        const hit = f.next ? f.val[k] === f.next : f.moved?.includes(p);
        m.push(mark.cell("p" + p, X(f.at[k], n), LANE[k], 44, 22, `×${p}`, { size: 13, state: hit ? "active" : "idle" }));
        m.push(label("bl" + p, BX(k), 200, `by${p}`), mark.cell("b" + p, BX(k), 210, 200, 42, `${p} · ${f.u[f.at[k]]} = ${f.val[k]}`, { size: 18, state: f.next ? (hit ? "found" : "idle") : hit ? "active" : "seen" }));
      });
      m.push(center("c", 288, f.next ? `najmanji: ${f.next}` : f.moved ? `pomeren: ${f.moved.map((p) => `×${p}`).join(" i ")}` : "sva tri kreću od prvog broja", 17));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Napiši tri niza: svi ružni puta 2, svi puta 3 i svi puta 5. Svaki je uređen, jer je uređen i niz od kog nastaje. Zajedno sadrže sve ružne brojeve osim jedinice. Traženi niz je njihovo ${concept("spajanje-sortiranih-nizova", "spajanje")}, a za spajanje su potrebni samo počeci: tri broja.</p>
        <p>Neobično je jedino to što nizovi u početku ne postoje. Nastaju iz istog niza koji se upravo pravi.</p>`],
      ["Zašto potreban broj uvek već postoji", `
        <p>Pokazivač stoji na broju koji, pomnožen, daje kandidata većeg od svega upisanog. Sam taj broj je manji od svog proizvoda, a do poslednjeg upisanog su upisani svi. Zato pokazivač nikad ne pretekne kraj niza: posle svakog upisa ima šta da pročita.</p>`],
      ["Veza sa dinamičkim programiranjem", `
        <p>To je ${concept("dinamicko-programiranje", "dinamičko programiranje")}: i-ti ružan broj se računa iz ranijih, a svaki se računa jednom. Pravilo je „najmanji od 2 · u, 3 · u i 5 · u koji je veći od poslednjeg“. Pokazivači samo pamte gde se poslednji put stalo, da se ne bi tražilo iz početka.</p>`],
      ["Zamka: jednaki kandidati", `
        <p>Sa <code>if … else if … else</code> bi se kod broja 6 pomerio samo jedan pokazivač. Drugi bi opet ponudio 6, i niz bi bio 1, 2, 3, 4, 5, 6, 6, 8… Za n = 6 to još ne smeta, a za n = 7 bi odgovor bio 6 umesto 8. Prvi LeetCode primer, n = 10, tu grešku otkriva.</p>`],
      ["Zašto se ništa ne prelije", `
        <p>Kandidat je uvek prvi veći od poslednjeg upisanog u svom nizu, a ne bilo koji. Zato je tek malo veći od njega. Poslednji dozvoljeni broj, 2.123.366.400, deljiv je i sa 2, i sa 3, i sa 5, pa se posle njega pomere sva tri pokazivača, i svaki ponudi 2.125.764.000. I to staje u <code>i32</code>. Test prolazi kroz svih 1690 vrednosti u razvojnoj verziji, koja bi prelivanje prijavila.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: po dva poređenja za izbor i tri za pomeranje. <b>Memorija, O(n)</b>: svi dosadašnji brojevi, za najveće n manje od 7 KB. Brojevi pre najsporijeg pokazivača, ×5, više se ne čitaju i mogli bi da se odbace, ali je to još uvek O(n).</p>`],
      ["Detalji u Rustu", `
        <ul><li>Proizvodi se pamte u <code>by2</code>, <code>by3</code> i <code>by5</code>, i računaju ponovo samo kad se pokazivač pomeri. Kad se sva tri množe u svakom krugu, kod je kraći za tri reda, ali je u merenju za najveće n sporiji.</li>
        <li>${concept("with-capacity", "with_capacity")} odmah zauzme svih n mesta, pa <code>push</code> nikad ne premešta niz.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 264, title: "Ugly Number II", difficulty: "Srednje", url: "https://leetcode.com/problems/ugly-number-ii/",
    meta: {
      date: "2026-12-22",
      card: "samo vežba: redom po veličini takvi brojevi u programima ne trebaju, a prvu pogodnu dužinu za Furijeovu transformaciju daje gotova funkcija; spajanje uređenih izvora ima svoju karticu, a ovde se nizovi prave iz istog niza",
      summary: "Koji je n-ti po veličini broj bez drugih prostih činilaca osim 2, 3 i 5.",
      topics: ["Dynamic programming", "Math", "Smooth numbers"],
      techniques: ["Binary search", "Brute force", "Dynamic programming", "Exponential search", "Merging sorted arrays"],
      structures: ["BinaryHeap", "Vec"],
      rust: ["BinaryHeap", "Reverse", "extend", "leading_zeros and ilog2", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "n", label: "n", size: 6 }],
      presets: [
        { label: "LeetCode 1: 10, sa zamkom kod 6", values: { n: "10" } },
        { label: "LeetCode 2: 1", values: { n: "1" } },
        { label: "Zamka: odmah posle 6", values: { n: "7" } },
        { label: "Najviše za prikaz", values: { n: "15" } },
      ],
      parse(q) {
        const s = q.n.trim();
        if (!/^\d+$/.test(s) || +s < 1 || +s > MAX_N) throw new Error(`n: za prikaz ceo broj od 1 do ${MAX_N}; zadatak dozvoljava do 1690.`);
        return { n: Number(s) };
      },
      random: (rnd) => ({ n: 1 + Math.floor(rnd() * MAX_N) }),
      /** Nezavisno od scena: odgovor je ružan, a manjih ružnih ima n − 1. */
      valid({ n }, ans) {
        const all = new Set();
        for (let c = 1; c <= 1000; c *= 5) for (let b = c; b <= 1000; b *= 3) for (let a = b; a <= 1000; a *= 2) all.add(a);
        return all.has(ans) && [...all].filter((x) => x < ans).length === n - 1;
      },
    },
    scenes: [task, each, heap, counting, three],
    compare: {
      nLabel: "koji ružan broj se traži",
      race: [10, 50, 100, 1000],
      layouts: [["n", "svako n"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Ulaz je samo broj n, pa su svi pozivi iste veličine isti, i procesor ume da nauči njihov tok. Provera redom za n = 1690 merena je samo jednom, jer traje više sekundi.",
      verdictTitle: "Izabrano: tri pokazivača",
      verdict(bench, num) {
        const at = (n) => bench.n.find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : v < 1e9 ? `${num(Math.round(v / 1e5) / 10)} ms` : `${num(Math.round(v / 1e8) / 10)} s`);
        const k = "three_pointers", top = at(1690), th = at(1000), ten = at(10);
        const names = { check_each: "provera redom", heap: "hip", count: "prebrojavanje" };
        const gaps = bench.n.flatMap((r) => Object.keys(names).filter((s) => r[s] != null && r[s] < r[k]).map((s) => ({ what: `${names[s]}, n = ${num(r.n)}`, a: r[s], b: r[k] })));
        const text = (g) => `${g.what}: ${t(g.a)} prema ${t(g.b)}`, big = gaps.filter((g) => g.a < g.b * 0.9), small = gaps.filter((g) => g.a >= g.b * 0.9).sort((g, h) => g.a / g.b - h.a / h.b)[0];
        const loses = big.length ? `${big.map(text).join("; ")}. Ostali zaostaci su ispod 10 %.` : small ? `nigde za 10 % ili više. Najveći zaostatak: ${text(small)}.` : "od rešenja sa stranice ni na jednoj merenoj veličini.";
        return `<p>O(n), i za najveće dozvoljeno n, 1690, treba mu ${t(top[k])}.</p>
        <ul><li><b>Zašto ne provera redom:</b> za n = 1000 traje ${t(th.check_each)}, a za 1690 čak ${t(top.check_each)}. Vreme prati veličinu odgovora, a ne n.</li>
        <li><b>Zašto ne hip:</b> za n = 1690 je ${x(top.heap, top[k])} puta sporiji (${t(top.heap)}). Kad se napravi tako da svaki broj uđe tačno jednom, spusti se na ${t(top.once)}, i dalje ${x(top.once, top[k])} puta više.</li>
        <li><b>Zašto ne prebrojavanje:</b> složenost je ista, a memorije troši manje. Za n = 1690 traje ${t(top.count)}, dakle ${x(top.count, top[k])} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses} Kod sasvim malog n se dobar deo vremena potroši na zauzimanje niza.</li>
        <li><b>Zapamćeni proizvodi:</b> oblik koji sva tri množi u svakom krugu za n = 1690 traje ${t(top.multiply)}, a za n = 10 ${t(ten.multiply)} prema ${t(ten[k])}.</li></ul>`;
      },
      article: [
        ["Šta svako rešenje obilazi", `
          <table><thead><tr><th>rešenje</th><th>šta obilazi</th><th>za n = 1690</th><th>duplikati</th></tr></thead><tbody>
          <tr><td>provera redom</td><td>sve brojeve do odgovora</td><td>2.123.366.400</td><td>nema ih</td></tr>
          <tr><td>hip</td><td>kandidate, sa ponavljanjem</td><td>4.364 vađenja</td><td>preskaču se pri vađenju</td></tr>
          <tr><td>prebrojavanje</td><td>parove (trojke, petice) za svako pogađanje</td><td>6.098 parova</td><td>ne mogu da nastanu</td></tr>
          <tr><td>tri pokazivača</td><td>same ružne brojeve</td><td>1.690</td><td>pomeraju se svi jednaki</td></tr></tbody></table>`],
        ["Hip i pokazivači su ista ideja", `
          <p>Oba prave ružne brojeve iz manjih i uvek uzimaju najmanji. Hip drži <b>sve</b> kandidate koji su ikad nastali. Tri pokazivača primećuju da se unutar istog činioca redosled zna unapred: 2 · 8 ne može da dođe pre 2 · 6. Zato od svakog niza čeka samo prvi. Isto je kod ${concept("spajanje-sortiranih-nizova", "spajanja više uređenih nizova")}: u obzir dolaze samo počeci.</p>`],
        ["Ako činilaca ima više", `
          <p>LeetCode ima i opštiji zadatak, u kom se spisak činilaca zadaje (Super Ugly Number). Pokazivača je tada onoliko koliko i činilaca, pa svaki korak traži najmanji među njima. Kad ih je mnogo, njih drži hip, i dve ideje se spoje: u hipu je po jedan kandidat za svaki činilac.</p>`],
        ["Ako se pita mnogo puta", `
          <p>Dozvoljenih vrednosti je samo 1690. Niz se može napraviti jednom, pa čitati, a u Rustu ga prevodilac može izračunati i unapred, funkcijom <code>const fn</code>. Takvo čitanje je izmereno i traje nekoliko nanosekundi. Unutra je isti postupak sa tri pokazivača, samo je izvršen pre pokretanja programa, pa zato ovde nije posebno rešenje.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi proizvodi, pa izbor n-tog.</b> Tri petlje naprave svih 1.691 ružnih <code>i32</code>, a ${concept("izbor-k-tog-elementa", "izbor k-tog")} nađe traženi. Posao je isti za svako n, pa je za malo n višestruko sporije. Za najveće n je u merenju blizu tri pokazivača. Radi samo zato što se granica zna unapred.</li>
          <li><b>Hip bez ponavljanja.</b> Opisan je uz drugo rešenje i izmeren u poređenju.</li>
          <li><b>Hip i skup viđenih.</b> Ista složenost kao hip, uz još jednu strukturu.</li>
          <li><b>Petostruke odvojeno od ostalih.</b> Prvo se naprave brojevi samo od 2 i 3, pa se njima dodaju petice. Duplikata tada nema, ali kod nije kraći, a broj poređenja je sličan.</li></ul>`],
      ],
    },
  });
})();
