// Ranac 0/1: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const NAMES = "ABCDE", SX = 200;
  const name = (i) => NAMES[i];
  const N = (i) => `<code>${name(i)}</code>`;
  const V = (x) => `<code>${x}</code>`;
  const plural = (k, one, few, many) => (k % 10 === 1 && k % 100 !== 11 ? one : [2, 3, 4].includes(k % 10) && ![12, 13, 14].includes(k % 100) ? few : many);
  const range = (n, from = 0) => Array.from({ length: n }, (_, i) => i + from);
  const sumW = (input, set) => set.reduce((s, i) => s + input.items[i][0], 0);
  const sumV = (input, set) => set.reduce((s, i) => s + input.items[i][1], 0);
  const setName = (set, empty = "ništa") => (set.length ? set.map(name).join("+") : empty);
  const setWords = (set, empty = "ništa") => (set.length ? set.map(N).join(", ") : empty);
  const plus = (input, set, k) => (set.length > 1 ? `${set.map((i) => input.items[i][k]).join(" + ")} = ` : "") + set.reduce((s, i) => s + input.items[i][k], 0);
  const answerText = (input, set) => `vrednost ${sumV(input, set)}, predmeti: ${set.length ? set.map(name).join(", ") : "nijedan"}`;
  const label = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "label", size: 13, ...o });
  const strong = (k, x, y, text, o = {}) => mark.text(k, x, y, text, { cls: "strong", size: 13, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const P39 = "../../problems/leetcode_0039_combination_sum/index.html#tabela", P40 = "../../problems/leetcode_0040_combination_sum_2/index.html#tabela";
  /** Korisna nosivost: više od zbira svih težina nema šta da popuni. Isto radi i Rust kod. */
  const useful = (input) => Math.min(input.W, sumW(input, range(input.items.length)));

  // ---------- nezavisna provera: svi podskupovi ----------
  const memo = new WeakMap();
  function truth(input) {
    if (memo.has(input)) return memo.get(input);
    let best = [];
    const fits = [];
    for (let bits = 0; bits < 1 << input.items.length; bits++) {
      const set = range(input.items.length).filter((i) => (bits >> i) & 1);
      if (sumW(input, set) > input.W) continue;
      fits.push(set);
      if (sumV(input, set) > sumV(input, best)) best = set;
    }
    const t = { best, fits };
    memo.set(input, t);
    return t;
  }

  // ---------- zajedničko crtanje ----------
  /** Piksela po kilogramu, isto za ranac i za predmete: zato se slikom vidi šta staje. */
  const unit = (input) => Math.min(38, 460 / Math.max(1, input.W, ...input.items.map((x) => x[0])));
  const block = (input, key, i, x, y, o = {}) => {
    const w = input.items[i][0], width = w ? w * unit(input) - 2 : 24;
    return mark.cell(key, x + 1, y, width, 24, width >= 66 ? `${name(i)}, ${w} kg` : name(i), { size: 14, ...o });
  };
  /**
   * Ranac kao traka dužine W. `set` se ređa sleva, `far` zdesna. Predmeti bez težine stoje iza trake, jer ne troše mesto.
   * `ids` razdvaja više primeraka istog predmeta (pogrešan smer petlje).
   */
  function strip(input, key, y, title, set, { state = "seen", far = [], W = input.W, sub, ...o } = {}) {
    const u = unit(input), all = [...set, ...far], used = sumW(input, all), m = [];
    m.push(label(key + "l", 24, y + 13, title), strong(key + "s", 24, y + 30, sub ?? `${used} kg, vredi ${sumV(input, all)}`));
    m.push(mark.cell(key + "box", SX, y, Math.max(6, W * u), 32, "", { state: o.box ?? "idle" }));
    let at = SX, end = SX + W * u, free = SX + Math.max(6, W * u) + 8;
    const put = (i, k, st) => {
      if (!input.items[i][0]) { m.push(block(input, `${key}b${k}`, i, free, y + 4, { state: st })); free += 28; return; }
      const width = input.items[i][0] * u;
      if (k[0] === "f") { end -= width; m.push(block(input, `${key}b${k}`, i, end, y + 4, { state: st })); } else { m.push(block(input, `${key}b${k}`, i, at, y + 4, { state: st })); at += width; }
    };
    set.forEach((i, n) => put(i, o.repeat ? `${i}_${n}` : String(i), state));
    far.forEach((i) => put(i, "f" + i, o.farState ?? state));
    const gap = W - used, px = gap * u;
    if (gap > 0) m.push(label(key + "gap", (at + end) / 2, y + 21, px >= 96 ? `prazno ${gap} kg` : `${gap} kg`, { anchor: "middle", state: "dim" }));
    return m;
  }
  /** Predmeti jedan ispod drugog, u istoj razmeri kao ranac. */
  const shelfHeight = (input) => 16 + input.items.length * 30;
  function shelf(input, { st = {}, ratio } = {}) {
    return input.items.flatMap(([w, v], i) => {
      const y = 14 + i * 30, m = [strong("it" + i, 24, y + 17, `${name(i)}: ${w} kg, vredi ${v}`), block(input, "sh" + i, i, SX, y, { state: st[i] ?? "idle" })];
      if (ratio) m.push(label("ra" + i, SX + (w ? w * unit(input) : 26) + 10, y + 17, w ? `${(v / w).toFixed(2).replace(".", ",")} po kg` : "ne troši mesto"));
      return m;
    });
  }

  // ---------- 0. zadatak ----------
  function greedy(input, order) {
    const set = [];
    let room = input.W;
    for (const i of order) if (input.items[i][0] <= room) { set.push(i); room -= input.items[i][0]; }
    return set;
  }
  const byRatio = ({ items }) => range(items.length).sort((a, b) => items[b][1] * items[a][0] - items[a][1] * items[b][0] || a - b);
  const byValue = ({ items }) => range(items.length).sort((a, b) => items[b][1] - items[a][1] || a - b);
  /** Dva izbora iz prvih k predmeta koji ostavljaju isto mesto. Prednost ima slučaj u kom sledeći predmet još staje. */
  function meeting(input) {
    const n = input.items.length, { fits } = truth(input);
    let found = null;
    for (let k = 2; k < n; k++) {
      const sets = fits.filter((s) => s.every((i) => i < k));
      for (const a of sets) for (const b of sets) {
        if (a === b || sumW(input, a) !== sumW(input, b) || !sumW(input, a) || sumV(input, a) <= sumV(input, b)) continue;
        const room = input.W - sumW(input, a), score = (input.items[k][0] <= room ? 10 : 0) + (a.length !== b.length ? 5 : 0) + k;
        if (!found || score > found.score) found = { k, a, b, room, score };
      }
    }
    return found;
  }

  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži: najvredniji izbor koji staje", height: 420,
    lead: "Ranac nosi najviše W kilograma. Svaki predmet ima težinu i vrednost, i postoji u <b>jednom</b> primerku. Koje predmete uzeti da ukupna vrednost bude najveća?",
    article: [
      ["Zadatak svojim rečima", `
        <p>Predmet se uzima ceo ili se ne uzima, i to najviše jednom. Zato se ovaj oblik zove ranac <b>0/1</b>: u svakom predmetu je skriveno jedno pitanje sa odgovorom da ili ne. Ranac ne mora da bude pun. Vraća se najveća vrednost, ali i <b>koji</b> su predmeti uzeti, jer bez toga niko ne ume da se spakuje.</p>
        <pre>nosivost 12 kg
A: 4 kg, 19    B: 7 kg, 26    C: 3 kg, 12    D: 2 kg, 9
odgovor: B, C i D, ukupno 12 kg i vrednost 47</pre>
        <p>Isti zadatak se sreće kao izbor projekata u okviru budžeta, fajlova za disk određene veličine ili poslova za mašinu sa ograničenim vremenom. „Težina“ je ono čega ima malo, a „vrednost“ ono što želimo.</p>`],
      ["Zašto ne najvredniji po kilogramu", `
        <p>Pravilo zvuči neoborivo: prvo ono što najviše vredi po kilogramu. U početnom primeru uzme <code>A</code>, <code>D</code> i <code>C</code>, dobije 40 i ostavi <b>3 kg praznog mesta</b>. Ni pravilo „najvredniji prvo“ ne valja: daje 45.</p>
        <p>Pravilo gleda svaki predmet za sebe, a gubitak nastaje iz toga kako se predmeti <b>slažu zajedno</b>. Prazno mesto vredi nula po kilogramu, i to pravilo ne računa. Greška pri tome nema granicu: sa predmetima od 1 kg i vrednosti 2, i od 1.000 kg i vrednosti 1.000, u ranac od 1.000 kg pravilo stavi onaj mali. Više o tome kad pohlepno sme: ${concept("pohlepni-izbor", "Pohlepni izbor")}.</p>`],
      ["Zapažanje na kom sve počiva", `
        <p>Uzmi bilo koji predmet, recimo <code>A</code>. Najbolji izbor ga ili sadrži ili ne sadrži, treće ne postoji. U oba slučaja ostaje <b>isto pitanje</b>, samo manje: ostali predmeti, i onoliko mesta koliko je preostalo.</p>
        <pre>najbolje(A B C D, 12 kg) = veće od
    najbolje(B C D, 12 kg)          preskoči A
    najbolje(B C D,  8 kg) + 19     uzmi A</pre>
        <p>Preostalo pitanje ne pamti kako se do njega došlo. Ako je posle prva tri predmeta ostalo 5 kg, za dalje je svejedno da li je u rancu <code>B</code> ili <code>A</code> i <code>C</code>. Dovoljno je zadržati vredniji od ta dva izbora i pitanje rešiti <b>jednom</b>.</p>
        <p>Zato je važno prebrojati pitanja, a ne izbore. Izbora ima do <code>2ⁿ</code>. Različitih pitanja ima najviše <code>n · (W + 1)</code>, jer je mesto ceo broj od 0 do W. Odatle potiče ceo algoritam.</p>`],
      ["Na šta paziti", `
        <ul><li><b>Predmet teži od ranca.</b> Nikad ne staje, ali ne sme ni da pokvari račun: <code>W − w</code> bi sa neoznačenim brojevima prekinulo program.</li>
        <li><b>Predmet težine 0.</b> Ne troši mesto, pa se uvek isplati ako nešto vredi, i u rancu nosivosti 0. I on ulazi samo jednom.</li>
        <li><b>Nosivost veća od zbira svih težina.</b> Sve staje. Tabelu ne treba praviti šire od tog zbira.</li>
        <li><b>Više jednako dobrih izbora.</b> Vrednost je jedna, a izbora sa tom vrednošću može da bude više. Rešenja smeju da vrate različite.</li>
        <li><b>Težine nisu celi brojevi.</b> Tada nema „kolone za 5 kg“. Kilogrami sa dve decimale mogu da se pretvore u dekagrame, ali nosivost 12 postaje 1.200, i toliko puta više posla.</li></ul>`],
    ],
    frames(input) {
      const { items, W } = input, n = items.length, f = [], { best, fits } = truth(input);
      f.push({ strips: [["ranac", `ranac: ${W} kg`, [], { sub: "prazan" }]], say: `Gore su predmeti, dole ranac, i sve je u <b>istoj razmeri</b>: dužina bloka je njegova težina, a dužina trake je nosivost od ${W} kg. Izbor staje ako blokovi stanu u traku. Koji izbor najviše vredi?` });
      const g = greedy(input, byRatio(input)), gv = greedy(input, byValue(input)), gap = W - sumW(input, g), top = byRatio(input)[0];
      const same = (a, b) => a.length === b.length && a.every((i) => b.includes(i));
      f.push({ ratio: true, st: { [top]: "active" }, strips: [["g", "po kilogramu", g.slice(0, 1), {}]], say: g.length
        ? `Prva ideja: kreni od onoga što <b>najviše vredi po kilogramu</b>. To je ${N(top)}${items[top][0] ? `, sa ${V((items[top][1] / items[top][0]).toFixed(2).replace(".", ","))} po kilogramu` : ", koji uopšte ne troši mesto"}.${items[top][0] > W ? ` On ne staje, pa prelazimo na sledeći, ${N(g[0])}.` : ""}`
        : `Prva ideja: kreni od onoga što <b>najviše vredi po kilogramu</b>. Ali ${n === 1 ? `jedini predmet je duži` : `svi predmeti su duži`} od trake, pa ništa ne staje.` });
      const ok = sumV(input, g) === sumV(input, best);
      if (g.length) {
        const left = range(n).filter((i) => !g.includes(i));
        f.push({ ratio: true, st: Object.fromEntries(g.map((i) => [i, "seen"])), strips: [["g", "po kilogramu", g, { state: ok ? "seen" : "compare" }]], done: true, say: `Istim redom dalje, dok nešto staje: ${setWords(g)}. Vrednost je <code>${plus(input, g, 1)}</code>.${gap && left.length ? ` Ostalo je <b>${gap} kg praznog mesta</b>, u koje ne staje ništa od preostalog.` : gap ? " Ranac nije pun, ali predmeta više nema." : " Ranac je pun."}` });
      }
      if (!ok) {
        if (!same(g, gv) && sumV(input, gv) !== sumV(input, best)) f.push({ ratio: true, st: Object.fromEntries(gv.map((i) => [i, "active"])), strips: [["g", "po kilogramu", g, { state: "compare" }], ["gv", "najvredniji prvo", gv, { state: "compare" }]], say: `Drugo pravilo, „najvredniji prvo“, uzme ${setWords(gv)} i dobije ${V(sumV(input, gv))}. Da li je to najviše?` });
        const without = !best.includes(top), freeBest = W - sumW(input, best);
        f.push({ ratio: true, st: Object.fromEntries(best.map((i) => [i, "found"])), strips: [["g", "po kilogramu", g, { state: "compare" }], ...(!same(g, gv) && sumV(input, gv) !== sumV(input, best) ? [["gv", "najvredniji prvo", gv, { state: "compare" }]] : []), ["b", "najbolje", best, { state: "found" }]], say: `Nije: izbor ${setWords(best)} staje i vredi <code>${plus(input, best, 1)}</code>. ${without ? `Predmet ${N(top)}, najbolji po kilogramu, <b>uopšte nije u najboljem izboru</b>. ` : ""}${freeBest < gap ? `Ovi predmeti zajedno bolje popunjavaju traku: prazno je ${freeBest} kg umesto ${gap}.` : "Pravilo gleda svaki predmet za sebe, a ovde odlučuje kako se slažu zajedno."}` });
      } else if (g.length) {
        f.push({ st: Object.fromEntries(g.map((i) => [i, "found"])), strips: [["b", "najbolje", best, { state: "found" }]], say: `U ovom primeru je pravilo pogodilo: boljeg izbora nema. Ali to ne znamo iz samog pravila, nego tek kad se proveri sve ostalo. Na početnom primeru isto pravilo greši.` });
      }
      const [w0] = items[0], rest = range(n - 1, 1);
      f.push({ st: { 0: "active" }, strips: [...(w0 <= W ? [["y", "uzmi A", [0], { state: "active" }]] : []), ["z", "preskoči A", [], {}]], say: `Zato odlučujemo <b>predmet po predmet</b>. ${w0 <= W ? `Za ${N(0)} postoje samo dve mogućnosti. Ako ga uzmemo, ostaje ${W - w0} kg mesta; ako ga preskočimo, ostaje ${W} kg.` : `${N(0)} je teži od ranca, pa može samo da se preskoči.`} ${rest.length ? `Posle toga je pitanje <b>isto kao na početku</b>, samo za ${setWords(rest)} i toliko mesta.` : "Drugih predmeta nema, pa je to sve."}` });
      const hit = meeting(input);
      if (hit) {
        const dim = Object.fromEntries(range(n).map((i) => [i, i < hit.k ? "dim" : "active"]));
        f.push({ st: dim, strips: [["m1", `izbor ${setName(hit.a)}`, hit.a, {}], ["m2", `izbor ${setName(hit.b)}`, hit.b, {}]], say: `Pogledajmo dva različita izbora iz ${setWords(range(hit.k))}. Oba teže ${sumW(input, hit.a)} kg, pa oba ostavljaju ${hit.room} kg i isto pitanje: ${n - hit.k > 1 ? "šta od" : "da li"} ${setWords(range(n - hit.k, hit.k))} staje u ${hit.room} kg?` });
        f.push({ st: dim, strips: [["m1", `izbor ${setName(hit.a)}`, hit.a, { state: "found" }], ["m2", `izbor ${setName(hit.b)}`, hit.b, { state: "compare" }]], say: `Nastavak je isti za oba, pa izbor koji vredi ${sumV(input, hit.b)} nikad ne može da prestigne onaj koji vredi ${sumV(input, hit.a)}. <b>Slabiji smemo odmah da zaboravimo</b>, a pitanje da rešimo jednom.` });
      }
      const counts = range(n + 1).map((k) => { const sets = fits.filter((s) => s.every((i) => i < k)); return [sets.length, new Set(sets.map((s) => sumW(input, s))).size]; });
      const [all, rooms] = counts[n];
      f.push({ counts, say: `Brojimo izbore koji staju posle svakog predmeta, i ispod njih <b>različite ostatke mesta</b>. Na kraju izbora ima ${all}, a ostataka ${rooms}. ${all > rooms ? "Razlika su izbori koji vode u isto pitanje." : "Ovde se ostaci ne ponavljaju, jer je izbora malo."} Izbora može da bude do <code>2ⁿ</code>, a ostataka nikad više od <code>W + 1 = ${W + 1}</code>.` });
      f.push({ counts, st: Object.fromEntries(best.map((i) => [i, "found"])), strips: [["b", "odgovor", best, { state: "found" }]], answer: answerText(input, best), say: `Odgovor je ${best.length ? `${setWords(best)}: ${sumW(input, best)} kg i vrednost ${V(sumV(input, best))}` : "prazan ranac, vrednost 0"}. Sledeća rešenja ga traže tako što za svaki predmet uporede „uzmi“ i „preskoči“, a razlikuju se po tome koliko puta reše isto pitanje.` });
      return f;
    },
    draw(f, input) {
      const y = shelfHeight(input) + 18, m = shelf(input, f);
      (f.strips ?? []).forEach(([key, title, set, o], i) => m.push(...strip(input, key, y + i * 44, title, set, o)));
      if (f.counts) {
        const y1 = y + (f.strips ? 64 : 10);
        m.push(label("cl0", 24, y1 + 12, "posle predmeta"), label("cl1", 24, y1 + 42, "izbora koji staju"), label("cl2", 24, y1 + 76, "različitih ostataka"));
        f.counts.forEach(([a, b], k) => m.push(label("ch" + k, SX + k * 62 + 27, y1 + 12, k ? name(k - 1) : "start", { anchor: "middle" }),
          mark.cell("ca" + k, SX + k * 62, y1 + 22, 54, 28, a, { size: 14, state: a > b ? "compare" : "idle" }), mark.cell("cb" + k, SX + k * 62, y1 + 56, 54, 28, b, { size: 14, state: "found" })));
      }
      return m;
    },
  };

  // ---------- 1. svi podskupovi ----------
  /** Drvo odluka: levo je „uzmi“, desno „preskoči“. Svaki čvor zna preostalo mesto i šta je uzeto. */
  const trees = new WeakMap();
  function decisions(input) {
    if (trees.has(input)) return trees.get(input);
    const { items, W } = input, nodes = [], leaves = [];
    const go = (d, room, set, parent, took) => {
      const me = { id: nodes.length, d, room, set, parent, took, kids: [] };
      nodes.push(me);
      if (d === items.length) { me.slot = leaves.length; leaves.push(me); return me; }
      if (items[d][0] <= room) me.kids.push(go(d + 1, room - items[d][0], [...set, d], me, true));
      me.kids.push(go(d + 1, room, set, me, false));
      me.slot = (me.kids[0].slot + me.kids.at(-1).slot) / 2;
      return me;
    };
    go(0, W, [], null, null);
    const step = Math.min(58, 640 / leaves.length), x0 = 108 + (640 - step * leaves.length) / 2;
    for (const v of nodes) { v.x = x0 + (v.slot + 0.5) * step; v.y = 30 + v.d * 46; }
    const t = { nodes, leaves, w: Math.min(34, step - 2) };
    trees.set(input, t);
    return t;
  }
  const pathTo = (v) => { const p = []; for (; v; v = v.parent) p.unshift(v); return p; };

  const subsets = {
    id: "podskupovi", tab: "1. Svi podskupovi", name: "Svi podskupovi", file: "subsets", title: "Svi podskupovi: isprobaj obe mogućnosti", height: 392,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Za svaki predmet probaj „uzmi“, pa „preskoči“, i tako do poslednjeg. Svaki put do dna drveta je jedan izbor. Najbolji se pamti.",
    pro: "Ne zavisi od nosivosti, radi i sa decimalnim težinama, i jedva troši memoriju", con: "Svaki novi predmet udvostruči posao; isto pitanje rešava iz početka",
    article: [
      ["Ideja", `
        <p>Ovo je zapažanje iz zadatka, prevedeno u kod bez ikakve dorade. Funkcija <code>decide</code> odgovara na pitanje „šta sa predmetom <code>i</code>, ako je ostalo toliko mesta“. Prvo ga uzme, ako staje, i pređe na sledeći. Zatim ga vrati i pređe na sledeći bez njega. Kad predmeta više nema, jedan izbor je potpun i poredi se sa najboljim dosad.</p>
        <p>Opšti oblik ovog postupka je ${concept("vracanje-unazad", "vraćanje unazad")}. Ovde je posebno samo to što svaka odluka ima tačno dve mogućnosti.</p>`],
      ["Zašto je tačno", `
        <p>Svaki izbor koji staje odgovara tačno jednom putu od vrha do dna: na svakom nivou se ide levo ako je predmet u izboru, a desno ako nije. Preskaču se samo putevi na kojima je neki predmet već prevršio nosivost. Težine nisu negativne, pa takav izbor ne može kasnije da se „popravi“.</p>`],
      ["Gde se gubi vreme", `
        <p>Pogledaj obeležene čvorove pred kraj animacije. Imaju isti broj u sebi i na istom su nivou: isti preostali predmeti i isto mesto. Ispod njih je <b>do poslednjeg čvora isto drvo</b>, samo rešeno dva puta. Sa 4 predmeta to je sitnica, a sa 40 je skoro sav posao.</p>
        <p>Rešenje je da se odgovor zapamti uz par (predmet, mesto). Kad se to uradi za sve parove redom, dobija se tabela iz sledeće scene.</p>`],
      ["Složenost", `
        <p><b>Vreme O(2ⁿ).</b> Za 20 predmeta najviše oko milion izbora, za 30 milijarda, za 40 bilion. Kad ranac primi samo deo predmeta, deo drveta otpadne, ali udvostručavanje ostaje.</p>
        <p><b>Memorija O(n).</b> Pamte se samo odluke na trenutnom putu i najbolji izbor, jer je dubina poziva jednaka broju predmeta.</p>`],
      ["Kada je ipak u redu", `
        <p>Do petnaestak predmeta ovo je sasvim upotrebljivo, i to bez ijednog uslova: nosivost sme da bude ogromna, a težine decimalne, jer se ništa ne koristi kao redni broj kolone. Na stranici sa poređenjem se vidi da za 10 predmeta bude brže i od tabele. Služi i kao provera: testovi na ovoj stranici sva rešenja porede baš sa svim podskupovima.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>struct Search</code> unutar funkcije</b> drži ono što se menja kroz pozive. Bez nje bi <code>decide</code> imao dva parametra više, oba promenljiva.</li>
        <li><b><code>push</code> pa <code>pop</code></b>: isti vektor služi za ceo put, pa se novi ne pravi na svakom koraku. Kopira se samo kad se nađe bolji izbor.</li>
        <li><b><code>let Some(&amp;(w, v)) = ... else</code></b> spaja dva posla: proveri da li predmeta još ima i odmah ga rastavi na težinu i vrednost.</li>
        <li><b>Provera <code>w &lt;= room</code> pre oduzimanja</b> čuva od <code>room - w</code> ispod nule, što bi sa <code>usize</code> prekinulo program.</li></ul>`],
    ],
    frames(input) {
      const { items, W } = input, n = items.length, { nodes, leaves } = decisions(input), f = [];
      let best = [];
      f.push({ upTo: 0, on: [0], best, cur: null, hl: ["search.decide(0, capacity, 0);"], say: `Na vrhu je početno pitanje: svi predmeti i ${W} kg mesta. Broj u svakom čvoru je <b>preostalo mesto</b>. Levo ide odluka „uzmi“, a desno „preskoči“.` });
      leaves.forEach((leaf, k) => {
        const p = pathTo(leaf), value = sumV(input, leaf.set), better = value > sumV(input, best);
        let turn = "";
        const misses = [];
        if (k) {
          const before = pathTo(leaves[k - 1]), d = p.findIndex((v, i) => v !== before[i]) - 1;
          turn = `Nazad do odluke o ${N(d)}: sada ga preskačemo. `;
          for (let i = d + 1; i < n; i++) if (!p[i + 1].took) misses.push(i);
        } else for (let i = 0; i < n; i++) if (!p[i + 1].took) misses.push(i);
        const no = misses.length ? `${setWords(misses)} više ne ${misses.length > 1 ? "staju" : "staje"}. ` : "";
        const what = `${leaf.set.length ? `Izbor ${setWords(leaf.set)}` : "Prazan izbor"} vredi ${V(value)}`;
        const was = sumV(input, best);
        if (better) best = leaf.set;
        f.push({ upTo: leaf.id, on: p.map((v) => v.id), best, cur: leaf.set, leaf: leaf.id, hl: better ? ["self.best = (value, self.taken.clone());"] : ["if value > self.best.0 {"],
          say: `${turn}${no}${what}${better ? (k ? `, više od dosadašnjih ${V(was)}. Pamtimo ga.` : ". Prvi je, pa je zasad i najbolji.") : value === was && k ? ", koliko i najbolji. Ništa se ne menja." : k ? `, manje od ${V(was)}.` : "."}${k === 0 && n > 1 ? " Na dnu je vrednost celog izbora." : ""}` });
      });
      const last = nodes.length - 1, groups = new Map();
      for (const v of nodes) if (v.d < n && v.d > 0) { const key = `${v.d}_${v.room}`; groups.set(key, [...(groups.get(key) ?? []), v]); }
      const twice = [...groups.values()].filter((g) => g.length > 1).sort((a, b) => a[0].d - b[0].d || b.length - a.length)[0];
      if (twice) f.push({ upTo: last, on: [], twins: twice.map((v) => v.id), best, cur: null, hl: ["fn decide(&mut self, i: usize, room: usize, value: u64) {"], say: `Obeleženi čvorovi su <b>isto pitanje</b>: predmeti od ${N(twice[0].d)} nadalje i ${twice[0].room} kg mesta. Do njih se došlo izborima ${twice.map((v) => `<code>${setName(v.set)}</code>`).join(" i ")}. Drvo ispod njih je isto, a obišli smo ga ${twice.length} puta.` });
      f.push({ upTo: last, on: [], win: best.join(), best, cur: null, answer: answerText(input, best), hl: ["search.best"], say: `Obiđenih izbora: ${leaves.length}. Najviše vredi ${best.length ? setWords(best) : "prazan ranac"}: ${V(sumV(input, best))}. ${twice ? "Sledeće rešenje isto pitanje rešava samo jednom." : "Ovde se nijedno pitanje o preostalim predmetima nije ponovilo, jer je izbora malo. Čim ih bude više od W + 1, ponavljanja mora da bude."}` });
      return f;
    },
    draw(f, input) {
      const { nodes, w } = decisions(input), n = input.items.length, m = [], on = new Set(f.on);
      m.push(label("leg", 24, 18, "levo: uzmi, desno: preskoči"));
      for (let d = 0; d < n; d++) m.push(label("lv" + d, 24, 30 + d * 46 + 40, `${name(d)}, ${input.items[d][0]} kg`));
      m.push(label("lvn", 24, 30 + n * 46 + 17, "vrednost"));
      for (const v of nodes) {
        if (v.id > f.upTo) continue;
        const leaf = v.d === n, hot = on.has(v.id), win = f.win !== undefined && leaf && v.set.join() === f.win;
        if (v.parent) m.push(mark.link("e" + v.id, v.parent.x, v.parent.y + 25, v.x, v.y - 1, { state: hot ? "active" : "idle" }));
        m.push(mark.cell("n" + v.id, v.x - w / 2, v.y, w, 24, leaf ? sumV(input, v.set) : v.room, { size: 12, state: win ? "found" : f.twins?.includes(v.id) ? "compare" : hot ? "active" : leaf ? "seen" : "idle" }));
      }
      const y = 30 + n * 46 + 42;
      if (f.cur) m.push(...strip(input, "c", y, "ovaj izbor", f.cur, { state: "active" }));
      m.push(...strip(input, "b", y + 42, "najbolji dosad", f.best, { state: "found" }));
      return m;
    },
  };

  // ---------- 2. i 3. zajednička mreža ----------
  const CX = 128;
  const colW = (cols) => Math.min(46, (752 - CX) / cols);
  const colX = (cols, j) => CX + j * colW(cols);
  const mid = (cols, j) => colX(cols, j) + (colW(cols) - 4) / 2;
  const header = (cols, y) => [label("hm", 24, y, "mesta, kg"), ...range(cols).map((j) => label("h" + j, mid(cols, j), y, j, { anchor: "middle" }))];
  const rowCells = (key, cols, y, values, state, h = 28) => values.map((x, j) => mark.cell(`${key}${j}`, colX(cols, j), y, colW(cols) - 4, h, x ?? "", { size: h < 24 ? 12 : 14, state: state(j) }));
  const tag = (input, i) => `${name(i)}: ${input.items[i][0]} kg, ${input.items[i][1]}`;
  const nextRow = (old, [w, v]) => old.map((x, j) => (j >= w ? Math.max(x, old[j - w] + v) : x));
  const trimmed = (input, W) => (W < input.W ? ` Svi predmeti zajedno teže ${W} kg, pa su kolone preko toga izostavljene: imale bi isti broj kao poslednja.` : "");

  const TY = (i) => 46 + i * 40;
  const table = {
    id: "tabela", tab: "2. Tabela", name: "Tabela predmeti × nosivost", file: "table", title: "Tabela: svako pitanje reši jednom", height: 348,
    time: "O(n · W)", space: "O(n · W)",
    lead: "Red je broj predmeta o kojima je odlučeno, a kolona je mesto. Svako polje poredi „preskoči“ i „uzmi“ pomoću reda iznad. Kad je tabela puna, iz nje se unazad pročita i šta je uzeto.",
    pro: "Vidi se svako međupitanje; uzeti predmeti se čitaju bez ikakvog dodatnog pamćenja", con: "Najviše memorije: po jedan broj za svaki predmet i svaki kilogram",
    article: [
      ["Ideja", `
        <p>Polje u redu <code>i</code> i koloni <code>room</code> odgovara na pitanje: koliko najviše vredi izbor iz <b>prvih <code>i</code> predmeta</b>, ako ima <code>room</code> mesta? Predmet koji se uvodi ima dve mogućnosti, i obe se čitaju iz reda iznad:</p>
        <pre>preskoči   rows[i][room]
uzmi       rows[i][room − w] + v,  ako je room ≥ w</pre>
        <p>Veći broj ide u polje. Prvi red je pun nula: bez predmeta nema ni vrednosti. Opšti pristup je opisan na stranici ${concept("dinamicko-programiranje", "Dinamičko programiranje")}, a srodna pitanja (da li se ranac može popuniti tačno, na koliko načina) na stranici ${concept("problem-ranca", "Problem ranca")}.</p>`],
      ["Zašto je tačno", `
        <p>Ako je red iznad tačan, tačan je i novi. Najbolji izbor za dato mesto ili ne sadrži novi predmet, pa je to najbolji izbor iz ranijih, ili ga sadrži. Tada ostali deo izbora staje u <code>room − w</code> i mora da bude najbolji mogući za toliko mesta: kad bi postojao bolji, zamenili bismo ga i dobili bolji ceo izbor. Red bez predmeta je očigledno tačan, pa su tačni svi.</p>
        <p>Polje zato mora da znači „<b>najviše</b> toliko mesta“, a ne „tačno toliko“. Tada ranac ne mora da bude pun, i odgovor je uvek u poslednjoj koloni.</p>`],
      ["Put unazad do predmeta", `
        <p>Tabela čuva samo vrednosti, ali odluke se iz njih vide. Krećemo iz donjeg desnog polja. Ako je broj iznad isti, predmet iz tog reda nije bio potreban i idemo pravo gore. Ako je različit, vrednost je mogla da poraste <b>samo zato što je predmet uzet</b>: upišemo ga i pomerimo se levo za njegovu težinu.</p>
        <p>To je <code>n</code> koraka, dakle besplatno u odnosu na popunjavanje. Cena je što cela tabela mora da ostane u memoriji do kraja.</p>`],
      ["Složenost: O(n · W) nije polinomno", `
        <p>Ovo je najčešće pogrešno shvaćena stvar kod ranca. Formula izgleda kao običan kvadrat, ali <code>W</code> nije <b>broj podataka</b>, nego <b>vrednost</b> jednog podatka. Nosivost 1.000.000 zauzima na ulazu sedam cifara. Dopiši joj jednu nulu: ulaz je duži za jedan znak, a posao je deset puta veći.</p>
        <pre>W = 1.000         4 cifre      n · 1.001 polja
W = 1.000.000     7 cifara     n · 1.000.001 polja
W = 10¹²          13 cifara    n · 1.000.000.000.001 polja</pre>
        <p>U broju bitova <code>b</code>, potrebnih da se W zapiše, posao je <code>n · 2ᵇ</code>: eksponencijalan po dužini ulaza. Takvi algoritmi se zovu <b>pseudopolinomijalni</b>. Ranac je NP-težak problem, i ova tabela tome ne protivreči. Sortiranje je drugačije: brojevi smeju da budu ogromni, a broj poređenja zavisi samo od toga koliko ih ima. Merenje je na stranici sa poređenjem.</p>
        <p><b>Memorija</b> je isto O(n · W). Za 100 predmeta i nosivost 1.000.000 to je oko 800 MB.</p>`],
      ["Zamke", `
        <ul><li><b>Predmet teži od ranca.</b> Opseg <code>w..=capacity</code> je tada prazan, pa red ostane prepisan. Da petlja ide kroz sva mesta i računa <code>room - w</code>, morala bi da ima proveru.</li>
        <li><b>Predmet težine 0.</b> Čita polje tačno iznad i doda vrednost. Pošto čita red <b>iznad</b>, ne može da se doda dva puta.</li>
        <li><b>Jedna kolona manje.</b> Nosivost W ima <code>W + 1</code> mogućih ostataka, jer je i nula ostatak.</li>
        <li><b>Prelivanje.</b> Zbir vrednosti mora da stane u tip. Hiljadu predmeta od po pet miliona već ne staje u <code>u32</code>, zato su vrednosti <code>u64</code>. Zbir težina se ovde računa sa <code>saturating_add</code>, pa se zaustavi na najvećem broju umesto da krene od nule.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>capacity.min(total)</code></b> seče kolone koje ničemu ne služe. Zahvaljujući tome radi i poziv sa <code>usize::MAX</code>, kad predmeti zajedno teže malo.</li>
        <li><b><code>above.clone()</code></b> odjednom reši „preskoči“ za ceo red, pa petlja ide samo tamo gde predmet staje.</li>
        <li><b><code>let above = &amp;rows[i]</code></b> pozajmljuje red iz tabele, a <code>rows.push(row)</code> dolazi tek kad pozajmica više nije potrebna. Obrnut redosled prevodilac ne dozvoljava, jer bi <code>push</code> mogao da premesti sve redove.</li></ul>`],
    ],
    frames(input) {
      const { items } = input, n = items.length, W = useful(input), rows = [Array(W + 1).fill(0)], f = [];
      let lostTold = false;
      const snap = (o) => f.push({ rows: rows.map((r) => [...r]), ...o });
      snap({ hl: ["let mut rows = vec![vec![0; capacity + 1]];"], say: `Prvi red: dok nema predmeta, svaki ranac vredi 0. Kolona je mesto, od 0 do ${W} kg.${trimmed(input, W)} Svaki sledeći red uvodi jedan predmet.` });
      items.forEach(([w, v], i) => {
        const old = rows[i], full = nextRow(old, items[i]);
        if (w > W) { rows.push(full); snap({ cur: i + 1, copied: W + 1, hl: ["let mut row = above.clone();"], say: `${N(i)} teži ${w} kg i ne staje ni u ceo ranac. Ceo red je prepisan odozgo, a petlja za „uzmi“ se nijednom ne izvrši.` }); return; }
        const filled = (upTo) => full.map((x, j) => (j < upTo ? x : null));
        if (w > 0) { rows.push(filled(w)); snap({ cur: i + 1, copied: w, hl: ["let mut row = above.clone();"], say: `Uvodimo ${N(i)}: ${w} kg, vrednost ${v}. ${w === 1 ? "U koloni 0 nema mesta za njega, pa je broj prepisan" : `U kolonama od 0 do ${w - 1} nema mesta za njega, pa su brojevi prepisani`} iz reda iznad.` }); rows.pop(); }
        const wins = range(W + 1 - w, w).filter((j) => old[j - w] + v > old[j]), losses = range(W + 1 - w, w).filter((j) => old[j - w] + v < old[j] && old[j - w] > 0);
        const show = (j) => {
          const a = old[j], b = old[j - w] + v, win = b > a;
          rows.push(filled(j + 1));
          snap({ cur: i + 1, copied: w, tgt: [i + 1, j], src: [[i, j], [i, j - w]], win, note: `preskoči: ${a}    uzmi: ${old[j - w]} + ${v} = ${b}`, hl: win ? ["if with > row[room] {", "row[room] = with;"] : ["let with = above[room - w] + v;", "if with > row[room] {"],
            say: `Kolona ${j}. Bez ${N(i)} vredi ${V(a)}, polje tačno iznad. Sa njim ostaje ${j - w} kg, a ${w ? `za toliko mesta raniji predmeti daju ${V(old[j - w])}` : `raniji predmeti daju i dalje ${V(old[j])}, jer ${N(i)} ne troši mesto`}: ukupno <code>${old[j - w]} + ${v} = ${b}</code>. ${win ? "Uzimamo ga." : `${b === a ? "Isto je" : "Manje je"}, pa ostaje ${V(a)}: <b>predmet staje, a ipak se ne isplati</b>.`}` });
          rows.pop();
        };
        if (!lostTold && losses.length) { show(losses[0]); lostTold = true; }
        if (wins.length) show(wins.at(-1)); else if (!losses.length) show(W);
        rows.push(full);
        const c = wins.length;
        snap({ cur: i + 1, copied: w, rowDone: true, hl: ["rows.push(row);"], say: `Red je gotov. ${c ? `${N(i)} je popravio ${c} ${plural(c, "polje", "polja", "polja")}${i === 0 ? ", a to su sva u koja staje" : ""}.` : `${N(i)} nije popravio nijedno polje.`} ${i < n - 1 ? (i === 0 ? "Sledeći predmet gleda samo ovaj red, a ne i ranije." : "") : `U poslednjoj koloni je najveća vrednost: ${V(full[W])}.`}` });
      });
      let room = W;
      const path = [], set = [];
      for (let i = n - 1; i >= 0; i--) {
        const a = rows[i + 1][room], b = rows[i][room], took = a !== b, w = items[i][0], from = room;
        path.push([i + 1, room]);
        if (took) { set.unshift(i); room -= w; }
        snap({ path: [...path], up: [i, from], took, set: [...set], hl: took ? ["taken.push(i);", "room -= items[i].0;"] : ["if rows[i + 1][room] != rows[i][room] {"], say: `${i === n - 1 ? "Sada unazad, da saznamo šta je uzeto. " : ""}Red ${N(i)}, kolona ${from}: ovde je ${V(a)}, a iznad ${V(b)}. ${took ? `Broj je porastao, dakle ${N(i)} je <b>uzet</b>. Ostaje ${from} − ${w} = ${room} kg.` : `Isto je i bez njega, dakle ${N(i)} <b>nije uzet</b>. Mesto ostaje ${room} kg.`}` });
      }
      snap({ path: [...path, [0, room]], set, done: true, hl: ["(rows[items.len()][capacity], taken)"], answer: answerText(input, set), say: `Stigli smo do reda bez predmeta. Uzeto je: ${setWords(set)}, ukupno ${sumW(input, set)} kg i vrednost ${V(rows[n][W])}. Popunjeno je ${n} × ${W + 1} = ${n * (W + 1)} polja, svako jednom.` });
      return f;
    },
    draw(f, input) {
      const cols = useful(input) + 1, n = input.items.length, m = header(cols, 34), on = new Map((f.path ?? []).map(([i, j]) => [`${i}_${j}`, true]));
      f.rows.forEach((row, i) => {
        m.push(label("rl" + i, 24, TY(i) + 19, i ? tag(input, i - 1) : "bez predmeta", { size: 12 }));
        m.push(...rowCells(`t${i}_`, cols, TY(i), row, (j) => {
          if (on.has(`${i}_${j}`)) return "found";
          if (f.up && f.up[0] === i && f.up[1] === j) return "compare";
          if (f.path) return "idle";
          if (f.tgt && f.tgt[0] === i && f.tgt[1] === j) return f.win ? "found" : "active";
          if (f.src?.some(([a, b]) => a === i && b === j)) return "compare";
          if (i === f.cur) return row[j] == null ? "dim" : j < f.copied || row[j] === f.rows[i - 1][j] ? "seen" : "active";
          return "idle";
        }));
      });
      if (f.tgt) f.src.forEach(([i, j], k) => {
        if (k && f.src[0][1] === j) return;
        const x = mid(cols, j), to = mid(cols, f.tgt[1]) + (k ? -8 : 8 * (f.src[0][1] !== f.src[1][1]));
        m.push(mark.link("a" + k, k ? x : to, TY(i) + 29, to, TY(i + 1) - 2, { arrow: true, state: (k === 1) === f.win || f.src[0][1] === f.src[1][1] ? "found" : "compare" }));
      });
      const y = TY(n + 1) + 12;
      if (f.note) m.push(strong("note", CX, y + 14, f.note, { size: 15 }));
      if (f.set) m.push(...strip(input, "b", y, "uzeto", f.set, { state: "found" }));
      return m;
    },
  };

  // ---------- 3. jedan red ----------
  const RY = 46, BY = (i) => 112 + i * 24;
  const oneRow = {
    id: "jedan-red", tab: "3. Jedan red", name: "Jedan red i bitovi", file: "one_row", title: "Jedan red: naniže, i po jedan bit za svaku odluku", height: 384, best: true,
    time: "O(n · W)", space: "O(W) brojeva i n · W bitova",
    lead: "Novi red čita samo red iznad, pa je dovoljan jedan, koji se prepisuje. Dve stvari se tada moraju paziti: smer kojim se ide, i kako na kraju znati šta je uzeto.",
    pro: "Isti posao kao tabela, uz višestruko manje memorije; vreme zavisi samo od n i W, a ne od samih podataka", con: "Smer petlje je zamka bez upozorenja; za malo predmeta i veliku nosivost podela na pola je mnogo brža",
    article: [
      ["Ideja", `
        <p>U tabeli svaki red čita samo red iznad, i to polje iznad i polje levo od njega. Zato je dovoljan jedan red. Pre uvođenja predmeta u njemu su stari brojevi, a posle novi. Isti potez je opisan na stranici ${concept("jedan-red-tabele", "Jedan red tabele")}; ovde je važno ono što je kod ranca posebno: smer i predmeti.</p>`],
      ["Zašto naniže", `
        <p>Polje <code>room</code> čita polje <code>room − w</code>, koje je levo. Kad se ide od veće nosivosti ka manjoj, levo polje u tom trenutku <b>još nije menjano</b>: ono opisuje ranac bez ovog predmeta, baš kao red iznad u tabeli.</p>
        <p>Kad se ide naviše, levo polje je malopre promenjeno i možda već sadrži isti predmet. On onda uđe još jednom, i još jednom. U početnom primeru bi <code>A</code> od 4 kg ušao tri puta u ranac od 12 kg i dao 57 umesto 47. Program pri tome ne prijavi ništa, a odgovor izgleda kao odlična vest.</p>`],
      ["Pogrešan smer je tačan odgovor na drugo pitanje", `
        <p>Ako svakog predmeta ima <b>koliko god hoćeš</b>, petlja naviše je upravo ono što treba: kad se računa <code>room</code>, predmet sme da se doda i na izbor koji ga već ima. To je neograničeni ranac. Isti smer rešava plaćanje kovanicama, gde svake ima dovoljno, samo se umesto najveće vrednosti traži najmanji broj komada.</p>
        <p>U zbirci su oba smera jedan do drugog: <a href="${P39}">Combination Sum</a> sme da ponavlja broj i ide naviše, a <a href="${P40}">Combination Sum II</a> ne sme i ide naniže.</p>
        <p>Najkraća provera je jedan predmet i ranac dvostruko veći od njega. Ako se dobije dvostruka vrednost, smer je pogrešan.</p>`],
      ["Kako znati šta je uzeto", `
        <p>Red na kraju zna samo vrednost; raniji brojevi su pregaženi. Ali za put unazad vrednosti i ne trebaju, nego samo odgovor na pitanje „da li je predmet <code>i</code> uzet kad je bilo <code>room</code> mesta“. To je jedan bit. Tabela za to troši broj od 64 bita, pa su odluke 64 puta manje od nje.</p>
        <p>Bit se upisuje samo kad predmet <b>popravi</b> polje. Put unazad je isti kao kod tabele, samo što umesto poređenja dva broja čita bit. Ako je dovoljna sama vrednost, bitovi se izostave i ostane jedan red.</p>`],
      ["Složenost", `
        <p><b>Vreme O(n · W)</b>, isto kao tabela i sa istom manom: W je vrednost, a ne dužina ulaza, pa deset puta veća nosivost znači deset puta više posla.</p>
        <p><b>Memorija</b> za 100 predmeta i nosivost 1.000.000: red zauzima 8 MB, a bitovi 12,5 MB. Tabela bi za isto tražila oko 800 MB.</p>`],
      ["Zamke", `
        <ul><li><b>Predmet težine 0</b> je osetljiv baš ovde: <code>room − 0</code> je isto polje. Pošto se svako polje posećuje jednom, vrednost se doda jednom, u oba smera.</li>
        <li><b>Bit iz ranijeg predmeta.</b> Svaki predmet ima svoj red bitova. Jedan zajednički red „ko je poslednji popravio polje“ zvuči štedljivije, ali daje pogrešan izbor. U početnom primeru je <code>D</code> poslednji popravio i mesto 12 i mesto 10, pa bi se na putu unazad pročitao dva puta. Bitovi za <code>C</code> i dalje znaju kako je mesto 10 izgledalo <b>pre</b> nego što je <code>D</code> došao.</li>
        <li><b>Opadajući opseg.</b> <code>(capacity..=w)</code> se u Rustu ne vrti unazad, nego nijednom. Piše se <code>(w..=capacity).rev()</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><b><code>chunks_exact_mut(words)</code></b> deli jedan dugačak niz bitova na redove, po jedan za predmet, pa <code>zip</code> svakom predmetu da njegov. Jedan niz je jedna rezervacija memorije umesto <code>n</code> malih.</li>
        <li><b><code>1 &lt;&lt; (room % 64)</code></b> je bit unutar reči, a <code>room / 64</code> kaže u kojoj je reči. O tome više: ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</li>
        <li><b>Prioritet operatora</b>: u Rustu <code>&gt;&gt;</code> ide pre <code>&amp;</code>, a <code>&amp;</code> pre <code>==</code>, pa <code>x &gt;&gt; k &amp; 1 == 1</code> znači ono što izgleda. U jeziku C poređenje ide pre <code>&amp;</code>: tamo je <code>x &amp; 4 == 4</code> isto što i <code>x &amp; (4 == 4)</code>.</li></ul>`],
    ],
    frames(input) {
      const { items } = input, n = items.length, W = useful(input), f = [], bits = [];
      let row = Array(W + 1).fill(0);
      const snap = (o) => f.push({ row: [...row], bits: bits.map((b) => [...b]), ...o });
      snap({ name: "bez predmeta", hl: ["let mut best = vec![0; capacity + 1];"], say: `Jedan red umesto cele tabele: za svako mesto od 0 do ${W} kg najveća vrednost. Na početku su svuda nule.${trimmed(input, W)}` });
      let trap = items.findIndex(([w, v]) => w > 0 && v > 0 && 2 * w <= W), explained = false;
      // Zamka je najjasnija na prvom predmetu: pre njega su u redu same nule.
      if (trap !== 0) trap = -1;
      items.forEach(([w, v], i) => {
        const old = [...row], full = nextRow(old, items[i]), flag = full.map((x, j) => (x > old[j] ? 1 : 0)), title = `uvodi se ${name(i)}`;
        if (w > W) { bits.push(flag); snap({ name: `posle ${name(i)}`, bitRow: i, hl: ["for room in (w..=capacity).rev() {"], say: `${N(i)} teži ${w} kg i ne staje. Opseg <code>w..=capacity</code> je prazan, pa se red ne menja, a svi bitovi ostaju 0.` }); return; }
        const wins = range(W + 1 - w, w).filter((j) => flag[j]).reverse();
        const step = (j, extra = "") => {
          row = old.map((x, k) => (k >= j ? full[k] : x));
          bits[i] = flag.map((x, k) => (k >= j ? x : 0));
          const a = old[j], b = old[j - w] + v;
          snap({ name: title, tgt: j, src: j - w, doneFrom: j, win: b > a, bitRow: i, hl: b > a ? ["best[room] = with;", "taken[room / 64] |= 1 << (room % 64);"] : ["if with > best[room] {"],
            say: `${N(i)}, mesto ${j}: ${w ? `čitamo mesto ${j - w}, gde je ${V(old[j - w])}` : `težina je 0, pa čitamo isto mesto, gde je ${V(a)}`}. Uz ${N(i)} je to <code>${old[j - w]} + ${v} = ${b}</code>, prema ${V(a)} bez njega. ${b > a ? "Bolje je, pa upisujemo broj i bit 1." : "Nije bolje, pa broj ostaje, a bit je 0."}${extra}` });
        };
        if (!wins.length) step(W);
        else {
          const why = !explained && w ? ` Levo polje u ovom krugu <b>još nije menjano</b>, jer idemo zdesna nalevo: to je i dalje ranac bez ${N(i)}.` : "";
          step(wins[0], why);
          if (why) explained = true;
          if (i === trap) step(W - w, ` Ovo polje je malopre poslužilo za mesto ${W}, i tek sada se menja. Zato ${N(i)} ni tamo ni ovde nije mogao da uđe dva puta.`);
        }
        row = full; bits[i] = flag;
        snap({ name: `posle ${name(i)}`, bitRow: i, fresh: flag, hl: ["for room in (w..=capacity).rev() {"], say: `${N(i)} je gotov. Popravljenih polja: ${flag.filter(Boolean).length}${i ? "." : ", i baš tamo su jedinice. Stari brojevi su pregaženi, ali bitovi pamte odluku za svako mesto."}` });
        if (i !== trap) return;
        // Isti predmet, ali petlja naviše.
        const up = [...old], times = Array(W + 1).fill(0);
        const upTo = (end) => { for (let j = w; j <= end; j++) if (up[j - w] + v > old[j] && !times[j]) { up[j] = up[j - w] + v; times[j] = times[j - w] + 1; } };
        upTo(w);
        snap({ name: `posle ${name(i)}`, wrong: [...up], wTgt: w, wSrc: 0, copies: 1, hl: ["// Naniže: best[room - w] tada još ne zna za ovaj predmet."], say: `A šta bi bilo da idemo <b>naviše</b>? Donji red radi isto, samo od manjeg mesta ka većem. Mesto ${w} čita mesto 0 i dobija ${V(v)}. Zasad je sve u redu.` });
        const end = (k) => ((k + 1) * w > W ? " Za zadatak u kom svakog predmeta ima koliko hoćeš ovo je tačan odgovor. Za naš nije, jer je primerak samo jedan. Nastavljamo sa gornjim redom." : "");
        for (let k = 2; k * w <= W; k++) {
          upTo(k * w);
          snap({ name: `posle ${name(i)}`, wrong: [...up], wTgt: k * w, wSrc: (k - 1) * w, copies: k, hl: ["// Naniže: best[room - w] tada još ne zna za ovaj predmet."], say: k === 2
            ? `Mesto ${2 * w} čita mesto ${w}, a ono je <b>malopre promenjeno</b> i već sadrži ${N(i)}. Upisuje se <code>${v} + ${v} = ${2 * v}</code>, i isti predmet je u rancu dva puta.${end(k)}`
            : `Mesto ${k * w} čita mesto ${(k - 1) * w}, i predmet ulazi ${k}. put: <code>${k * v}</code>.${end(k)}` });
        }
      });
      let room = W;
      const set = [], read = [];
      for (let i = n - 1; i >= 0; i--) {
        const took = bits[i][room] === 1, from = room;
        read.push([i, from, took]);
        if (took) { set.unshift(i); room -= items[i][0]; }
        snap({ name: "posle svih", read: [...read], set: [...set], hl: took ? ["taken.push(i);", "room -= items[i].0;"] : ["if bits[i * words + room / 64] >> (room % 64) & 1 == 1 {"], say: `${i === n - 1 ? `U poslednjem polju je ${V(row[W])}. Šta je uzeto, čitamo iz bitova, od poslednjeg predmeta. ` : ""}${N(i)}, mesto ${from}: bit je ${took ? 1 : 0}. ${took ? `Uzet je, i ostaje ${from} − ${items[i][0]} = ${room} kg.` : "Nije uzet, mesto se ne menja."}` });
      }
      snap({ name: "posle svih", read, set, done: true, answer: answerText(input, set), hl: ["(best[capacity], taken)"], say: `Uzeto je: ${setWords(set)}. Vrednost je ${V(row[W])}, isto kao iz tabele. Umesto ${(n + 1) * (W + 1)} ${plural((n + 1) * (W + 1), "broja", "broja", "brojeva")} zapamćeno je ${W + 1} ${plural(W + 1, "broj", "broja", "brojeva")} i ${n * (W + 1)} ${plural(n * (W + 1), "bit", "bita", "bitova")}.` });
      return f;
    },
    draw(f, input) {
      const cols = useful(input) + 1, n = input.items.length, m = header(cols, 34), c = (j) => mid(cols, j);
      m.push(label("rn", 24, RY + 19, f.name));
      m.push(...rowCells("r", cols, RY, f.row, (j) => {
        if (f.tgt === j) return f.win ? "found" : "active";
        if (f.src === j) return "compare";
        if (f.set) return j === cols - 1 ? "found" : "idle";
        if (f.doneFrom != null) return j > f.doneFrom ? "seen" : "idle";
        return f.fresh?.[j] ? "active" : "idle";
      }));
      if (f.tgt != null && f.src !== f.tgt) m.push(mark.arc("arc", c(f.src), c(f.tgt), RY + 31, { lift: -13, state: "compare" }));
      f.bits.forEach((b, i) => {
        m.push(label("bl" + i, 24, BY(i) + 15, `${name(i)} uzet?`, { state: f.wrong ? "dim" : "idle" }));
        m.push(...rowCells(`b${i}_`, cols, BY(i), b, (j) => {
          const r = f.read?.find(([a, at]) => a === i && at === j);
          if (r) return !f.done && r === f.read.at(-1) ? "active" : r[2] ? "found" : "compare";
          return f.wrong || (f.read && !b[j]) ? "dim" : i === f.bitRow && b[j] ? "active" : b[j] ? "seen" : "idle";
        }, 20));
      });
      const y = BY(n) + 14;
      if (f.wrong) {
        m.push(label("wn", 24, y + 19, "naviše, loše"));
        m.push(...rowCells("w", cols, y, f.wrong, (j) => (j === f.wTgt ? "compare" : j === f.wSrc ? "active" : j < f.wTgt ? "seen" : "idle")));
        m.push(mark.arc("warc", c(f.wSrc), c(f.wTgt), y + 31, { lift: -13, state: "compare" }));
        m.push(...strip(input, "x", y + 56, `mesto ${f.wTgt}`, Array(f.copies).fill(0), { state: "compare", repeat: true, W: f.wTgt }));
      }
      if (f.set) m.push(...strip(input, "s", y + 8, "uzeto", f.set, { state: "found" }));
      return m;
    },
  };

  // ---------- 4. podela na pola ----------
  const LX = [60, 420], LW = 190, HY = (k) => 48 + k * 28;
  const halves = {
    id: "polovine", tab: "4. Podela na pola", name: "Podela na pola", file: "halves", title: "Podela na pola: spisak izbora umesto kolona", height: 372,
    time: "O(n · 2^(n/2))", space: "O(2^(n/2))",
    lead: "Predmeti se podele u dve polovine, i za svaku se ispišu svi izbori. Svaki ceo izbor je jedan levi i jedan desni. Za svaki levi se traži najbolji desni koji još staje, i to jednim prolazom.",
    pro: "Nosivost sme da bude ogromna; za nekoliko desetina predmeta daleko najbrže", con: "Najgori slučaj i dalje raste eksponencijalno; ovaj zapis prima najviše 128 predmeta",
    article: [
      ["Ideja", `
        <p>Tabela ne može kad je nosivost 10¹², jer bi imala toliko kolona. A svih podskupova od 40 predmeta ima bilion. Između ta dva zida stoji jednostavna računica: 2⁴⁰ je bilion, ali 2²⁰ je samo milion. Polovina predmeta ima <b>koren</b> od broja svih izbora.</p>
        <p>Zato napravimo spisak izbora za prvih 20 predmeta i spisak za drugih 20. Svaki mogući ranac je jedan izbor iz prvog i jedan iz drugog spiska. Ostaje da se dobro upare, a da se ne probaju svi parovi, jer bi ih opet bilo bilion. Na engleskom se ovo zove <i>meet in the middle</i>.</p>`],
      ["Odbacivanje bezvrednih izbora", `
        <p>Ako u istoj polovini jedan izbor teži 6 kg i vredi 20, a drugi teži 5 kg i vredi 23, prvi nikad nije potreban: gde god stane on, staje i drugi, i vredi više. Takav izbor se briše. Na stranici ${concept("pareto-front", "Pareto front")} je isto pravilo opisano za druge zadatke.</p>
        <p>Kad se to uradi, spisak je uređen po težini, a <b>istim redom raste i vrednost</b>. Tu osobinu uparivanje koristi. Usput, u spisku su tada sve težine različite, pa ih nema ni više od <code>W + 1</code>: spisak ostaje kratak i kad je predmeta mnogo, a nosivost mala.</p>`],
      ["Uparivanje jednim prolazom", `
        <p>Za levi izbor od <code>x</code> kg traži se desni od najviše <code>W − x</code> kg. Pošto vrednost raste sa težinom, najbolji je <b>najteži koji staje</b>. Kako idemo ka sve težim levim, mesta je sve manje, pa desni pokazivač može samo da se spušta ka lakšima. Oba spiska se pređu po jednom, kao kod ${concept("dva-pokazivaca", "dva pokazivača")}.</p>
        <p>Nijedan par koji bi mogao da pobedi nije preskočen: desni izbori iznad pokazivača ne staju uz trenutni levi, a pogotovo neće uz sledeći, koji je još teži.</p>`],
      ["Složenost", `
        <p><b>Najgori slučaj O(n · 2^(n/2))</b>: za 40 predmeta spiskovi do po milion izbora umesto biliona. <b>Memorija</b> je isto toliko, O(2^(n/2)), i ona je ovde prava granica: za 60 predmeta bi u najgorem slučaju trebalo po milijardu izbora u svakoj polovini.</p>
        <p>U praksi odlučuje koliko se izbora odbaci. Kad vrednosti nemaju veze sa težinama, ostane ih vrlo malo. Kad je <b>vrednost jednaka težini</b>, nijedan nije bolji od drugog i ostanu skoro svi. Razlika je u merenju vrlo velika, i piše u poređenju.</p>`],
      ["Zamke", `
        <ul><li><b>Dva izbora iste težine.</b> Uređuju se tako da vredniji ide prvi, pa drugi ispadne kao bezvredan. Obrnut redosled bi ostavio oba.</li>
        <li><b>Prelivanje težina.</b> Ovo rešenje se koristi baš kad su brojevi ogromni. Zato se ne računa <code>weight + w &lt;= capacity</code>, nego <code>w &lt;= capacity - weight</code>. Leva strana u prvom obliku može da pređe najveći broj, a druga nikad ne ide ispod nule, jer svaki izbor na spisku već staje.</li>
        <li><b>Prazan izbor mora da ostane.</b> Težak 0 kg, on garantuje da pokazivač uvek ima gde da stane.</li>
        <li><b>Decimalne težine.</b> Ne smetaju ideji, jer se težina ne koristi kao redni broj. U Rustu se tada poredi sa <code>total_cmp</code>.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li><b>Izbor je jedan bit po predmetu</b>, u <code>u64</code> za svaku polovinu. Spisak od milion vektora bi bio i sporiji i mnogo veći. Otuda granica od 128 predmeta, koju proverava <code>assert!</code>.</li>
        <li><b><code>sort_by</code> umesto <code>sort_unstable_by</code></b>: posle dodavanja spisak je već sastavljen od dva uređena dela, stari i onaj sa novim predmetom. Stabilno sortiranje u standardnoj biblioteci koristi delove koji su već uređeni, pa ih praktično samo spoji.</li>
        <li><b><code>Some(x) &gt; None</code></b> je u Rustu uvek tačno. Zato prvi izbor prolazi kroz <code>retain</code> bez posebnog uslova, i kad vredi 0.</li>
        <li><b><code>for k in 0..list.len()</code></b> izračuna dužinu jednom, pre petlje. Novi izbori koje petlja dodaje zato ne ulaze u nju, i predmet se ne doda dva puta.</li></ul>`],
    ],
    frames(input) {
      const { items, W } = input, n = items.length, h = Math.floor(n / 2), parts = [range(h), range(n - h, h)], f = [];
      const sides = [[[]], [[]]];
      const snap = (o) => f.push({ sides: sides.map((s) => s.map((set) => ({ set, look: "idle" }))), ...o });
      snap({ hl: ["let (first, second) = items.split_at(items.len() / 2);"], say: `Levo će biti svi izbori iz prve polovine (${setWords(parts[0], "prazna je")}), a desno iz druge (${setWords(parts[1])}). Na početku je u oba spiska samo prazan izbor. Nosivost od ${W} kg se nigde ne pretvara u kolone.` });
      let cutTold = false;
      parts.forEach((part, s) => part.forEach((i) => {
        const [w] = items[i], old = sides[s], added = old.filter((set) => w <= W - sumW(input, set)).map((set) => [...set, i]), skipped = old.length - added.length;
        // Isto kao sort_by: stabilno, pa je pri izjednačenju stariji izbor prvi.
        const all = [...old, ...added].sort((a, b) => sumW(input, a) - sumW(input, b) || sumV(input, b) - sumV(input, a));
        let most = -1;
        const keep = all.filter((set) => { const v = sumV(input, set); if (v <= most) return false; most = v; return true; });
        sides[s] = all;
        const bad = all.filter((set) => !keep.includes(set));
        const look = (marked) => sides.map((x, k) => x.map((set) => ({ set, look: k !== s ? "idle" : marked && bad.includes(set) ? "compare" : added.includes(set) ? "active" : "idle" })));
        snap({ sides: look(false), busy: s, adds: `${added.length ? "+ " : ""}${name(i)}${added.length ? "" : " ne staje"}`, hl: added.length ? ["list.push((weight + w, value + v, bits | 1 << i));"] : ["if w <= capacity - weight {"], say: added.length
          ? `${i === part[0] && !s ? `${N(i)}: svaki izbor sa spiska se ponovi, ovog puta sa ${N(i)}` : `${N(i)} se dodaje svakom izboru sa spiska`}. Novih je ${added.length}${skipped ? `, a ${skipped} ${plural(skipped, "je izostao, jer prelazi", "su izostala, jer prelaze", "je izostalo, jer prelazi")} ${W} kg` : ""}.${old.length > 1 ? " Spisak ostaje uređen po težini." : ""}`
          : `${N(i)} teži ${w} kg i ne staje ni u prazan ranac, pa se spisak ne menja.` });
        if (bad.length) {
          const b = bad[0], a = keep.filter((set) => sumW(input, set) <= sumW(input, b) && sumV(input, set) >= sumV(input, b)).at(-1);
          snap({ sides: look(true), busy: s, adds: "višak", hl: ["list.retain(|choice| {"], say: `Izbor <code>${setName(b, "prazan")}</code> (${sumW(input, b)} kg, ${sumV(input, b)}) nije ni lakši ni vredniji od <code>${setName(a, "prazan")}</code> (${sumW(input, a)} kg, ${sumV(input, a)}).${cutTold ? "" : " Gde god bi stao on, stao bi i ovaj drugi, i ne bi bilo gore."} Brišemo ${bad.length === 1 ? "ga" : `${bad.length} takva`}.` });
          cutTold = true;
        }
        sides[s] = keep;
      }));
      const [L, R] = sides;
      let r = R.length - 1, best = [[], []], has = false, movedTold = false;
      L.forEach((left, k) => {
        const room = W - sumW(input, left), from = r;
        while (sumW(input, R[r]) > room) r--;
        const set = [...left, ...R[r]], value = sumV(input, set), was = sumV(input, best.flat()), better = value > was;
        if (better) { best = [left, R[r]]; has = true; }
        snap({ sides: [L.map((x, j) => ({ set: x, look: j === k ? "active" : j < k ? "dim" : "idle" })), R.map((x, j) => ({ set: x, look: j === r ? "active" : j > r ? "dim" : "idle" }))], pair: [left, R[r]], best: has ? best : null,
          hl: better ? ["best = (value + right[r].1, bits, right[r].2);"] : from !== r ? ["while right[r].0 > capacity - weight {"] : ["if value + right[r].1 > best.0 {"],
          say: `${left.length ? `Levi izbor <code>${setName(left)}</code>` : "Prazan levi izbor"} ostavlja ${room} kg. ${from !== r ? `Desno se spuštamo do najtežeg koji staje: <code>${setName(R[r], "prazan")}</code>.` : `Najteži desni koji staje je ${k ? "i dalje " : ""}<code>${setName(R[r], "prazan")}</code>.`}${k === 0 ? " Pošto vrednost raste sa težinom, on je i najvredniji koji staje." : from !== r && k < L.length - 1 && !movedTold ? (movedTold = true, " Preskočeni desni više ne trebaju: svaki sledeći levi je još teži, pa uz njega ne bi stali.") : ""} Zajedno <code>${sumV(input, left)} + ${sumV(input, R[r])} = ${value}</code>${better ? (was ? `, više od ${V(was)}.` : ", zasad najbolje.") : was ? `, a već imamo ${V(was)}.` : "."}` });
      });
      const set = best.flat();
      snap({ sides: [L, R].map((s, k) => s.map((x) => ({ set: x, look: x === best[k] || (!x.length && !best[k].length) ? "found" : "dim" }))), best, over: true, answer: answerText(input, set), hl: ["(best.0, taken)"], say: `Najbolji par je <code>${setName(best[0], "prazan")}</code> i <code>${setName(best[1], "prazan")}</code>: ${sumW(input, set)} kg, vrednost ${V(sumV(input, set))}. Uporedili smo ${L.length} ${plural(L.length, "par", "para", "parova")}, a mogućih je ${L.length} × ${R.length} = ${L.length * R.length}.` });
      return f;
    },
    draw(f, input) {
      const n = input.items.length, h = Math.floor(n / 2), m = [];
      f.sides.forEach((side, s) => {
        const part = s ? range(n - h, h) : range(h);
        m.push(label("ht" + s, LX[s], 22, `${s ? "druga" : "prva"} polovina: ${part.length ? part.map(name).join(", ") : "prazna"}`, { size: 14, state: f.busy === s ? "active" : "idle" }));
        if (f.busy === s) m.push(strong("add" + s, LX[s] + LW + 14, HY(0) + 5, f.adds));
        side.forEach(({ set, look }, k) => m.push(mark.cell(`h${s}_${set.join("") || "x"}`, LX[s], HY(k) - 12, LW, 25, `${setName(set, "prazan")}: ${sumW(input, set)} kg, ${sumV(input, set)}`, { size: 13, state: look })));
      });
      const y = HY(1 << (n - h)) + 4;
      if (f.pair) m.push(...strip(input, "p", y, "ovaj par", f.pair[0], { state: "active", far: f.pair[1], farState: "seen" }));
      if (f.best) m.push(...strip(input, "b", y + (f.over ? 0 : 42), f.over ? "odgovor" : "najbolji dosad", f.best[0], { state: "found", far: f.best[1] }));
      return m;
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj predmeta",
    race: [10, 20],
    layouts: [["mala", "nosivost 1.000"], ["velika", "nosivost 1.000.000"], ["ista", "nosivost 100.000, vrednost jednaka težini"]],
    benchNote: "Medijana 11 krugova od po najmanje 8 ms (dugi se mere 3 puta), <code>cargo run --release</code>, 8 različitih ulaza u krug. Nanosekunde važe za ovaj računar; bitni su odnosi. Težine su slučajne, i zajedno u proseku dva puta veće od nosivosti, pa staje otprilike polovina predmeta. Svi podskupovi su mereni do 25 predmeta, podela na pola do 100, a tabela dok je manja od 200 MB.",
    verdictTitle: "Izabrano: jedan red sa bitom za svaku odluku",
    verdict(bench, num) {
      const r = (x) => num(x >= 100 ? Math.round(x) : Math.round(x * 10) / 10), time = (x) => (x == null ? "ne može" : x >= 1e9 ? `${r(x / 1e9)} s` : x >= 1e6 ? `${r(x / 1e6)} ms` : x >= 1e3 ? `${r(x / 1e3)} µs` : `${r(x)} ns`);
      const size = (x) => (x == null ? "ne može" : x >= 1e6 ? `${r(x / 1e6)} MB` : x >= 1e3 ? `${r(x / 1e3)} KB` : `${x} B`);
      const small = at(bench.mala, 100), thousand = at(bench.mala, 1000), big = at(bench.velika, 20), ten = at(bench.mala, 10), many = at(bench.velika, 30), hard = at(bench.ista, 100), wide = at(bench.velika, 100), cap = bench.nosivost, huge = at(bench.ogromna, 40), huge20 = at(bench.ogromna, 20);
      const cell = (row, k) => `<td>${row[k] == null ? "nije mereno" : `${time(row[k])}, ${size(row[k + "_bytes"])}`}</td>`;
      const line = (title, row) => `<tr><td>${title}</td>${["subsets", "table", "one_row", "halves"].map((k) => cell(row, k)).join("")}</tr>`;
      const grow = cap.slice(1).map((x, i) => x.one_row / cap[i].one_row);
      return `<p>Izabran je jedan red jer <b>unapred obećava vreme za svaki broj predmeta</b>: O(n · W), bez obzira na to kakvi su podaci. Radi isti posao kao tabela, a za 1.000 predmeta i nosivost 1.000 troši ${size(thousand.one_row_bytes)} umesto ${size(thousand.table_bytes)}. Tu traje ${time(thousand.one_row)}, a tabela ${time(thousand.table)}. Podela na pola ovoliko predmeta ne prima. Ali ovaj izbor <b>često nije najbrži</b>, i razlika ume da bude ogromna.</p>
        <p>Vreme i najveća zauzeta memorija po pozivu:</p>
        <div class="scroll"><table><thead><tr><th>ulaz</th><th>svi podskupovi</th><th>tabela</th><th>jedan red</th><th>podela na pola</th></tr></thead><tbody>
        ${line("10 predmeta, W = 1.000", ten)}${line("100 predmeta, W = 1.000", small)}${line("1.000 predmeta, W = 1.000", thousand)}${line("20 predmeta, W = 1.000.000", big)}${line("100 predmeta, W = 100.000, vrednost = težina", hard)}</tbody></table></div>
        <ul><li><b>Gde izabrano gubi, malo predmeta:</b> za 30 predmeta i nosivost 1.000.000 podela na pola traje ${time(many.halves)}, a jedan red ${time(many.one_row)}, dakle ${num(Math.round(many.one_row / many.halves))} puta duže. Za 10 predmeta i nosivost 1.000 brži su i obični podskupovi: ${time(ten.subsets)} prema ${time(ten.one_row)}. Do nekoliko desetina predmeta uzmi podelu na pola.</li>
        <li><b>Gde još gubi, velika nosivost i slučajni podaci:</b> za 100 predmeta i nosivost 1.000.000 podela na pola traje ${time(wide.halves)}, a jedan red ${time(wide.one_row)}. Skoro svi izbori se odbace kao bezvredni, pa spiskovi ostanu kratki. To je osobina ovih podataka, a ne obećanje.</li>
        <li><b>Gde gubi podela na pola:</b> kad predmeta ima više, a izbori se ne odbacuju lako. Za 100 predmeta kojima je vrednost jednaka težini i nosivosti 100.000 traje ${time(hard.halves)} i zauzme ${size(hard.halves_bytes)}, a jedan red ${time(hard.one_row)} i ${size(hard.one_row_bytes)}. Sporija je i za 100 slučajnih predmeta kad je nosivost samo 1.000: ${time(small.halves)} prema ${time(small.one_row)}.</li>
        <li><b>Nosivost 10¹²:</b> tabela i jedan red ne mogu ni da počnu. Podela na pola za 40 predmeta traje ${time(huge.halves)}, a kad je vrednost jednaka težini ${time(huge.same)} i ${size(huge.same_bytes)}. Svi podskupovi već za 20 predmeta traže ${time(huge20.subsets)}.</li></ul>
        <p><b>O(n · W) na delu.</b> Predmeta je uvek 30, a nosivost svaki put dobije još jednu nulu. Jedan red uspori ${r(Math.min(...grow))} do ${r(Math.max(...grow))} puta po jednoj dopisanoj cifri, a podela na pola se skoro ne menja:</p>
        <div class="scroll"><table><thead><tr><th>nosivost</th><th>cifara</th><th>jedan red</th><th>samo vrednost, bez bitova</th><th>podela na pola</th></tr></thead><tbody>
        ${cap.map((x) => `<tr><td>${num(x.n)}</td><td>${String(x.n).length}</td><td>${time(x.one_row)}, ${size(x.one_row_bytes)}</td><td>${time(x.value)}, ${size(x.value_bytes)}</td><td>${time(x.halves)}</td></tr>`).join("")}</tbody></table></div>`;
    },
    article: [
      ["Kako izabrati", `
        <table><thead><tr><th>situacija</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do petnaestak predmeta, i treba nešto kratko</td><td>svi podskupovi</td></tr>
        <tr><td>do oko 40 predmeta, bilo kakva nosivost</td><td>podela na pola</td></tr>
        <tr><td>do stotinak predmeta, a vrednosti nemaju veze sa težinama</td><td>probaj podelu na pola na svojim podacima</td></tr>
        <tr><td>mnogo predmeta, nosivost do nekoliko miliona</td><td>jedan red; bez bitova ako je dovoljna vrednost</td></tr>
        <tr><td>treba odgovor za svaki broj prvih predmeta i svaku nosivost</td><td>tabela, jer su u njoj svi</td></tr>
        <tr><td>svakog predmeta ima koliko hoćeš</td><td>jedan red, petlja naviše</td></tr>
        <tr><td>sme da se uzme i deo predmeta</td><td>pohlepno po kilogramu</td></tr>
        <tr><td>mnogo predmeta i ogromna nosivost</td><td>tačan odgovor nema garanciju brzine; približan (vidi ispod) ili rešavač za celobrojno programiranje</td></tr></tbody></table>`],
      ["Kad pohlepno sme: deo predmeta", `
        <p>Ako predmet sme da se iseče (zlato u prahu, brašno, sati rada), pravilo „najvredniji po kilogramu“ je <b>tačno</b>. Uzimaju se celi predmeti tim redom, a od prvog koji ne staje uzme se tačno onoliko koliko je ostalo mesta.</p>
        <p>Razlog je zamena. Ako je u rancu kilogram nečega slabijeg, a boljeg još ima, zamena tog kilograma ne smanjuje vrednost, i težina ostaje ista. Kod celih predmeta baš ta zamena ne postoji: kilogram predmeta <code>B</code> ne može da se izvadi.</p>
        <pre>početni primer, sme da se seče:
A (4 kg) + D (2 kg) + C (3 kg) + 3 kg od B  =  19 + 9 + 12 + 3 · 26/7  ≈  51,1</pre>
        <p>Praznog mesta nema, a rezultat je veći od 47. Nije slučajno: celi predmeti su poseban slučaj sečenja, pa je ovaj broj uvek <b>gornja granica</b> za pravi zadatak. Na njemu počiva grananje sa ogradom, pomenuto niže.</p>`],
      ["Decimalne i ogromne težine", `
        <p>Tabela i jedan red koriste težinu kao redni broj kolone, pa traže cele brojeve. Decimalne se množe dok ne postanu cele: 2,35 kg i nosivost 12 kg su 235 i 1.200. Posla je tada sto puta više.</p>
        <p>Zaokruživanje je opasno na jednu stranu. Ako se težina zaokruži naniže, izbor koji „staje“ u tabelu možda ne staje u ranac. Ako se uvek zaokružuje <b>naviše</b>, a nosivost naniže, izbor sigurno staje, ali možda nije najbolji. Podskupovi i podela na pola rade i bez zaokruživanja.</p>
        <p>Ponekad pomaže i deljenje: ako su sve težine deljive sa 50, podeli i njih i nosivost sa 50, ostatak odbaci, i tabela je pedeset puta uža.</p>`],
      ["Težak problem, a ipak se rešava", `
        <p>Ranac 0/1 je NP-težak: za njega se ne zna postupak koji bi uvek bio brz i po broju predmeta i po <b>dužini zapisa</b> brojeva. Nijedno rešenje sa ove stranice to ne obara. Svako plaća na drugom mestu: jedan red po vrednosti broja W, podela na pola po broju predmeta.</p>
        <p>Praktičan zaključak je da pitanje „koliko je ovo teško“ nema jedan odgovor. Budžet od 5.000 evra i 200 projekata je sitnica za jedan red, ako se računa u evrima. Isti budžet računat u parama je već sto puta veći posao.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Tabela po vrednosti.</b> Kad su težine ogromne, a vrednosti male, uloge se zamene: polje <code>v</code> čuva <b>najmanju težinu</b> kojom se dobija vrednost <code>v</code>. Vreme je O(n · zbir vrednosti), a nosivost ne utiče. Odgovor je najveće <code>v</code> čija težina staje. Ista je ideja, pa nema svoju scenu. Kad je obrnuto, vrednosti velike a težine male, redovna tabela je već pravi izbor: veličina vrednosti na broj polja uopšte ne utiče.</li>
        <li><b>Približno rešenje.</b> Ako se u tabeli po vrednosti vrednosti podele i zaokruže naniže, ona postane uska, a greška ostane ograničena. Tako se dobija odgovor slabiji od najboljeg za najviše unapred zadat procenat, u polinomnom vremenu (engleski FPTAS).</li>
        <li><b>Pamćenje uz rekurziju.</b> Prvo rešenje sa zapamćenim odgovorima za par (predmet, mesto). Računa samo pitanja do kojih se stigne, ali ih čuva u heš tabeli, sa istom granicom O(n · W). To je isti račun kao tabela, drugim redom.</li>
        <li><b>Grananje sa ogradom</b> (<i>branch and bound</i>). Svi podskupovi, ali se grana napusti kad joj ni gornja granica, izračunata sečenjem predmeta, ne prelazi najbolji nađeni izbor. Najgori slučaj ostaje O(2ⁿ). Ovde je umesto njega uzeta podela na pola, jer ona daje i garanciju.</li>
        <li><b>Jedan spisak bez podele na pola.</b> Isto odbacivanje bezvrednih izbora može da se radi nad svim predmetima odjednom (Nemhauser i Ullmann). Nestaje uparivanje, ali najgori slučaj je spisak od 2ⁿ, a ne 2^(n/2).</li>
        <li><b>Dva reda umesto jednog.</b> Stari i novi, pa zamena. Smer petlje tada nije bitan, a red zauzima dvostruko više. Dobar je izbor dok se proverava ispravnost.</li>
        <li><b>Ograničen broj komada.</b> Ako predmeta ima <code>k</code>, zamene ga paketi od 1, 2, 4... komada, i ostatak. Svaki broj od 0 do k može da se složi od njih, pa je i dalje ranac 0/1, sa <code>log k</code> predmeta umesto <code>k</code>.</li></ul>`],
    ],
  };

  LC.start({
    title: "Knapsack", group: "Dynamic programming", strict: true,
    summary: "Najvredniji izbor predmeta koji staje u ranac, svaki najviše jednom: za svaki predmet uporedi „uzmi“ i „preskoči“, a isto preostalo pitanje reši samo jednom.",
    input: {
      fields: [{ id: "items", label: "predmeti (kg vrednost)", size: 34 }, { id: "capacity", label: "nosivost", size: 4 }],
      presets: [
        { label: "Pohlepno ovde greši", values: { items: "4 19, 7 26, 3 12, 2 9", capacity: "12" } },
        { label: "Predmet od 0 kg i predmet teži od ranca", values: { items: "3 10, 0 4, 11 40, 5 20, 4 17", capacity: "9" } },
        { label: "Sve staje, nosivost je veća od zbira", values: { items: "3 8, 2 5, 4 6", capacity: "14" } },
        { label: "Ništa ne staje", values: { items: "5 20, 7 30, 4 9", capacity: "3" } },
        { label: "Vrednost jednaka težini", values: { items: "6 6, 5 5, 4 4, 7 7", capacity: "13" } },
        { label: "Teži, a slabiji: podela na pola ga odbaci", values: { items: "3 14, 4 9, 2 11, 5 12, 3 8", capacity: "10" } },
        { label: "Nosivost 0", values: { items: "2 10, 0 3", capacity: "0" } },
      ],
      parse({ items, capacity }) {
        const all = items.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^(\d{1,2})\s+(\d{1,2})$/.exec(s);
          if (!m) throw new Error(`„${s}“: predmet se piše kao „4 19“, težina pa vrednost, celi brojevi.`);
          if (Number(m[1]) > 14) throw new Error(`„${s}“: za prikaz je težina najviše 14.`);
          return [Number(m[1]), Number(m[2])];
        });
        if (!all.length || all.length > 5) throw new Error("Za prikaz treba između 1 i 5 predmeta.");
        if (all.filter(([w]) => !w).length > 2) throw new Error("Za prikaz su dozvoljena najviše 2 predmeta težine 0.");
        if (all.reduce((s, [, v]) => s + v, 0) > 99) throw new Error("Za prikaz zbir vrednosti može da bude najviše 99.");
        if (!/^\d{1,2}$/.test(capacity.trim()) || Number(capacity) > 14) throw new Error("Nosivost je ceo broj od 0 do 14.");
        return { items: all, W: Number(capacity) };
      },
      // Za scripts/dev/build_algorithms.mjs.
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 5), heavy = 2 + Math.floor(rnd() * 13);
        const items = Array.from({ length: n }, () => [1 + Math.floor(rnd() * heavy), Math.floor(rnd() * 20)]);
        for (let k = Math.floor(rnd() * 5) - 2; k > 0; k--) items[Math.floor(rnd() * n)][0] = 0;
        return { items, W: Math.floor(rnd() * 15) };
      },
      // Najveća vrednost se proverava nabrajanjem svih podskupova, a izbor još i sabiranjem.
      valid(input, ans) {
        const m = /^vrednost (\d+), predmeti: (.+)$/.exec(ans);
        if (!m) return false;
        const set = m[2] === "nijedan" ? [] : m[2].split(", ").map((x) => NAMES.indexOf(x));
        return new Set(set).size === set.length && set.every((i) => i >= 0 && i < input.items.length) && sumW(input, set) <= input.W
          && sumV(input, set) === Number(m[1]) && Number(m[1]) === sumV(input, truth(input).best);
      },
    },
    scenes: [task, subsets, table, oneRow, halves],
    compare,
  });
})();
