// Interval tree: stablo po početku termina, a svaki čvor pamti najveći kraj ispod sebe. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC, { box } = LC.diagram;
  const code = (s) => `<code>${LC.esc(String(s))}</code>`;
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const top = (left, right) => [label("top", 8, 22, left), ...(right ? [strong("cnt", W - 12, 22, right, { anchor: "end" })] : [])];

  // ---------- termini: { s, e, id }, a pitanje je { ask, s, e } ----------
  const name = (t) => `${t.s}–${t.e}`;
  const order = (list) => [...list].sort((a, b) => a.s - b.s || a.e - b.e || a.id - b.id);
  const hits = (t, q) => t.s < q.e && t.e > q.s;
  const names = (list) => (list.length ? list.map(name).join(", ") : "nijedan");
  const answerOf = (results) => results.map(({ q, found }) => `${name(q)}: ${order(found).map(name).join(" ") || "nema"}`).join("; ");
  const solve = (ops) => { const all = [], out = []; for (const o of ops) if (o.ask) out.push({ q: o, found: all.filter((t) => hits(t, o)) }); else all.push(o); return out; };
  const soFar = (results) => (results.length ? answerOf(results) : "odgovori: još nijedan");
  const most = (list) => Math.max(0, ...list.map((t) => t.e));

  // ---------- vremenska linija ----------
  const TX = 100, HOUR = 27, TY = 52, ROW = 24;
  /** Red po terminu, a pitanje je uspravna traka preko svih redova. */
  function drawTimeline(list, q, { look = () => "idle", rows = 9, y0 = TY, note = () => "" } = {}) {
    const out = [];
    for (let h = 0; h <= 24; h += 2) out.push(label("h" + h, TX + h * HOUR, y0 - 8, String(h), { anchor: "middle", size: 12 }));
    if (q) out.push(mark.cell("ask", TX + q.s * HOUR, y0, (q.e - q.s) * HOUR, rows * ROW + 4, "", { state: "ghost", over: true }));
    list.forEach((t, i) => {
      const y = y0 + 4 + i * ROW, right = note(t, i);
      out.push(mark.text("n" + t.id, 8, y + 15, name(t), { size: 14 }), mark.cell("t" + t.id, TX + t.s * HOUR + 1, y, (t.e - t.s) * HOUR - 2, ROW - 5, "", { state: look(t, i) }));
      if (right) out.push(label("r" + t.id, TX - 4, y + 15, right, { anchor: "end", size: 12 }));
    });
    return out;
  }

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Početke je lako urediti, a krajevi se ne daju", height: 330,
    lead: "Sale, smene, dežurstva: termini stalno stižu, a između njih se pita koji se preklapaju sa zadatim. Slika pokazuje zašto uređivanje po početku reši samo pola pitanja, i koji jedan broj reši drugu polovinu.",
    article: [
      ["Šta se traži", `
        <p>Dve operacije, proizvoljno izmešane: ${code("add")} doda termin, a ${code("overlapping(from, to)")} vrati sve dosadašnje termine koji sa tim delom vremena imaju nešto zajedničko. U polju za unos ${code("9-11")} dodaje termin od 9 do 11 časova, a ${code("?12-14")} pita ko se preklapa sa vremenom od 12 do 14.</p>
        <p>Termini smeju da se preklapaju i među sobom, i to je suština: različite sale, različiti ljudi, dugačka smena preko više kratkih sastanaka.</p>`],
      ["Kada se dva termina preklapaju", `
        <p>Lakše je reći kada se <b>ne</b> preklapaju: jedan se završio pre nego što drugi počne. Ostalo je preklapanje, i svodi se na dva poređenja: ${code("start < to && end > from")}. Kraj terminu ne pripada, pa 9–11 i 11–12 mogu jedan za drugim u istoj sali. Isto pravilo ima i opseg ${code("9..11")} u Rustu. Više o ovakvim podacima je u pojmu ${concept("intervali", "intervali")}.</p>`],
      ["Ključno zapažanje", `
        <p>Uslov ima dve polovine. Prva gleda samo početke, pa kad su termini po njima uređeni, jedno polovljenje odseče sve koji počinju prekasno. Druga gleda krajeve, a oni u tom redosledu skaču: rani termin može da traje do uveče.</p>
        <p>Za odbacivanje cele grupe ipak nisu potrebni svi krajevi, nego samo <b>najveći</b>. Ako je najveći kraj u grupi pre početka pitanja, niko iz nje ne dolazi u obzir. Pitanje je samo kako izabrati grupe, a to je razlika između druge i treće scene.</p>`],
      ["Šta ovo nije", `
        <p>${page("data_structures/segment_tree", "Segment tree")} i ${page("data_structures/fenwick_tree", "Fenwick tree")} odgovaraju na pitanja o <b>mestima</b> niza: koliki je zbir ili najmanji od mesta l do mesta r. Tamo su mesta poznata unapred, a menjaju se vrednosti na njima. Ovde niza nema. Čuvaju se sami opsezi, a odgovor je spisak opsega. Ko pita „koliko sala treba u 14 časova“, treba onu prvu vrstu ili ${concept("pokretna-linija", "pokretnu liniju")}; ko pita „koji termini smetaju“, treba ovu.</p>`],
    ],
    frames({ ops }) {
      const at = ops.findLastIndex((o) => o.ask), q = ops[at], list = ops.slice(0, at).filter((o) => !o.ask), sorted = order(list), f = [], n = list.length;
      const late = list.filter((t) => t.s >= q.e), over = list.filter((t) => t.e <= q.s), found = list.filter((t) => hits(t, q)), cut = sorted.length - late.length, answer = answerOf(solve(ops));
      const groups = []; for (let i = 0; i < n; i += 3) groups.push(sorted.slice(i, i + 3));
      const gone = groups.filter((g) => most(g) <= q.s), kept = sorted.slice(0, cut), mixed = kept.some((t, i) => t.e <= q.s && kept.slice(0, i).some((x) => x.e > q.s));
      f.push({ list, top: "termini redom kojim su stigli", right: `termina: ${n}`, say: `Svaki red je jedan termin, a dužina trake je njegovo trajanje. Redosled je onaj kojim su stizali, pa ne govori ništa o vremenu.` });
      f.push({ list, q, look: (t) => (hits(t, q) ? "found" : "idle"), top: `ko se preklapa sa ${name(q)}?`, right: `preklapa se: ${found.length}`, say: `Pitanje je isprekidana traka od ${q.s} do ${q.e}. Preklapa se svako ko u nju makar malo uđe: ${names(order(found))}. Da se to utvrdi ovako, pogledani su svi termini, njih ${n}.` });
      f.push({ list, q, look: (t) => (t.s >= q.e ? "compare" : t.e <= q.s ? "seen" : "idle"), top: "dva razloga da se termin ne preklapa", right: `prekasno: ${late.length}, završeno: ${over.length}`, say: `Termin otpada samo iz dva razloga: počinje tek kad se pitanje završi (narandžasti, ima ih ${late.length}), ili se završio pre njegovog početka (sivi, ima ih ${over.length}). Trećeg nema.` });
      f.push({ list: sorted, q, look: (t) => (t.s >= q.e ? "compare" : "idle"), top: "isti termini, uređeni po početku", right: `odsečeno odjednom: ${late.length}`, say: late.length ? `Uređeni po početku: svi koji počinju prekasno stoje zajedno, na dnu. Granicu nalazi jedno polovljenje, pa svi otpadaju odjednom.` : "Uređeni po početku: svi koji bi počinjali prekasno stajali bi zajedno, na dnu, i otpali bi jednim polovljenjem. Ovde takvih nema." });
      f.push({ list: sorted, q, look: (t) => (t.s >= q.e ? "dim" : t.e <= q.s ? "seen" : "found"), top: "a oni koji su već gotovi", right: `razbacani su: ${mixed ? "da" : "ovog puta ne"}`, say: mixed ? `Druga polovina uslova ne ide tako lako. Završeni termini (sivi) su izmešani sa onima koji još traju, jer kraj ne prati početak: neko ko je rano počeo može dugo da traje.` : `Druga polovina uslova: ko se već završio (sivi). Ovog puta stoje zajedno, ali to niko ne garantuje. Dovoljan je jedan rani termin koji traje do uveče, i raspored se pokvari.` });
      f.push({ list: sorted, q, look: (t, i) => (most(groups[Math.floor(i / 3)]) <= q.s ? "dim" : "active"), note: (t, i) => (i % 3 === 0 ? `do ${most(groups[i / 3])}` : ""), top: "za celu grupu je dovoljan jedan broj: najveći kraj", right: `preskočeno grupa: ${gone.length}`, say: `Zato se uz svaku grupu pamti samo najveći kraj. Ovde su grupe po tri susedna termina, a broj piše uz prvi od njih. ${gone.length ? `Grupa čiji je najveći kraj najviše ${q.s} preskače se cela, jednim poređenjem. Takvih je ${gone.length}.` : `Ako bi najveći kraj neke grupe bio najviše ${q.s}, cela bi otpala jednim poređenjem. Ovde takve nema, jer svaka ima bar jednog ko traje duže.`} Kad stigne nov termin, menja se samo broj njegove grupe.` });
      f.push({ list: sorted, q, look: (t) => (hits(t, q) ? "found" : "dim"), answer, top: "odgovor na sva pitanja", right: "", say: `Tačan odgovor, za svako pitanje iz unosa redom, je: ${answer}. Ostaje da se grupe izaberu tako da ih ima malo za pregled, a da i dodavanje bude jeftino.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTimeline(f.list, f.q, { look: f.look, note: f.note }), label("ax", 8, 316, "gore su časovi u danu; kraj terminu ne pripada")],
  };

  // ---------- 1. spisak ----------
  const scan = {
    id: "spisak", tab: "1. Spisak", name: "Spisak", file: "scan", title: "Dodavanje je jedan upis, a pitanje gleda sve", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Termini stoje redom kojim su stigli. Svako pitanje proveri oba uslova za svaki od njih.",
    pro: "Dodavanje ne može da bude jeftinije, a nema šta da se pokvari", con: "Svako pitanje čita sve termine, i kad se ne preklapa nijedan",
    article: [
      ["Ideja", `<p>Dva poređenja po terminu, u petlji. Ovo je i merilo za ostala dva rešenja: uslov ${code("start < to && end > from")} je definicija, a sve drugo je način da se on ne proverava za svakoga.</p>`],
      ["Kad je dovoljno", `<ul><li>Termina je do stotinak. Razlika se tada meri desetinama ili stotinama nanosekundi.</li><li>Pita se retko, a dodaje često.</li><li>Odgovor i onako sadrži velik deo termina, pa nema mnogo šta da se preskoči. Tada je u merenju na velikim spiskovima brži i od stabla, ali ne i od uređenog niza.</li></ul>`],
      ["Zamka: provera pri svakom dodavanju", `<p>Najčešća upotreba je „dodaj termin samo ako je slobodno“. To je jedno pitanje po dodavanju, pa je za n termina O(n²) ukupno. Uvoz godišnjeg rasporeda sa 100.000 termina je već oko pet milijardi provera.</p>`],
      ["Zamka: jednako ili strogo", `<p>Sa ${code("start <= to")} termini 9–11 i 11–12 bi se smatrali preklopljenim, i zadnji sat ne bi mogao da se zauzme. Test uz kod proverava dodir na obe strane, a ostalo poredi sa merilom koje ide minut po minut i ne koristi ova dva poređenja.</p>`],
    ],
    frames({ ops }) {
      const list = [], results = [], f = []; let looked = 0, asked = 0;
      const snap = (o) => f.push({ list: [...list], q: null, results: [...results], right: `provera: ${looked}`, look: () => "idle", ...o });
      ops.forEach((o, i) => {
        if (!o.ask) { list.push(o); if (ops[i + 1] && !ops[i + 1].ask) return; const fresh = []; for (let k = i; k >= 0 && !ops[k].ask; k--) fresh.unshift(ops[k]); return snap({ look: (t) => (fresh.includes(t) ? "active" : "idle"), top: `novih termina: ${fresh.length}`, hl: ["self.items.push(term);"], say: `${fresh.length === 1 ? `Stiže ${name(fresh[0])} i dopisuje se na kraj.` : `Stižu ${names(fresh)}. Svaki se samo dopiše na kraj.`} Ništa se ne poredi i ništa se ne pomera.` }); }
        const found = [];
        list.forEach((t, k) => {
          looked++; if (hits(t, o)) found.push(t);
          if (asked && k < list.length - 1) return;
          const seen = list.slice(0, k + 1), why = t.s >= o.e ? `počinje u ${t.s}, a pitanje se završava u ${o.e}. Ne preklapa se` : t.e <= o.s ? `završava se u ${t.e}, a pitanje počinje u ${o.s}. Ne preklapa se` : `počinje pre ${o.e} i završava se posle ${o.s}. <b>Preklapa se</b>`;
          snap({ q: o, look: (x) => (found.includes(x) ? "found" : x === t ? "active" : seen.includes(x) ? "seen" : "idle"), top: `ko se preklapa sa ${name(o)}?`, hl: ["start < to && end > from"], say: asked ? `${asked === 1 ? "Drugo pitanje ne zna ništa iz prvog" : "Ni treće pitanje ne zna ništa iz prethodnih"}: opet se gledaju svi, njih ${list.length}. Preklapa se: ${names(order(found))}.` : `${name(t)} ${why}.` });
        });
        asked++; results.push({ q: o, found });
      });
      snap({ look: () => "seen", top: "kraj", answer: answerOf(results), right: `ukupno provera: ${looked}`, hl: ["pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {"], say: `Ukupno provera: ${looked}. Kod vraća termine redom kojim su dodati, a ovde su radi poređenja ispisani po početku.` });
      return f;
    },
    draw: (f) => [...top(f.top, f.right), ...drawTimeline(f.list, f.q, { look: f.look }), label("res", 8, 322, soFar(f.results), { size: 13 })],
  };

  // ---------- 2. uređen niz ----------
  const CW = 80, cx = (i) => 22 + i * CW;
  const drawArray = (f) => {
    const out = [...top(f.top, f.right), label("l1", 22, 64, "termini, po početku")];
    f.list.forEach((t, i) => out.push(mark.cell("t" + t.id, cx(i), 76, CW - 8, 38, name(t), { size: 15, state: f.look(i, t) }), mark.cell("m" + t.id, cx(i), 166, CW - 8, 34, String(f.last[i]), { size: 15, sub: String(i), state: f.lookLast(i) })));
    out.push(label("l2", 22, 154, "najveći kraj od početka niza do tog mesta"));
    for (const [key, i, y] of [["left", f.left, 246], ["right", f.right2, 268]]) if (i != null) out.push(...[[70, 50], [160, 46]].map(([y0, h], k) => mark.cell(`b${key}${k}`, cx(i) - (key === "left" ? 7 : 4), y0, 3, h, "", { state: key === "left" ? "active" : "compare", over: true })), label("bl" + key, cx(i) - 4, y, `${key} = ${i}`, { size: 13, anchor: i > 7 ? "end" : "start" }));
    return [...out, label("res", 8, 322, soFar(f.results), { size: 13 })];
  };
  const sorted = {
    id: "uredjen", tab: "2. Uređen niz", name: "Uređen niz", file: "sorted", title: "Dva polovljenja, i sve između njih", height: 340,
    time: "O(n)", space: "O(n)",
    lead: "Niz je uređen po početku, a uz svaki termin stoji najveći kraj od početka niza do njega. Taj drugi niz nikad ne opada, pa može da se polovi.",
    pro: "Termini su jedan do drugog u memoriji, pa je čitanje najbrže od svih dok nema dugačkih termina", con: "Dodavanje pomera ostatak niza, a jedan dugačak rani termin pokvari levu granicu za sva kasnija pitanja",
    article: [
      ["Ideja", `<p>Desna granica je jednostavna: ${code("partition_point")} po početku nađe prvi termin koji počinje prekasno. Za levu treba nešto što se u tom redosledu menja samo u jednom smeru. Krajevi to nisu, ali <b>najveći kraj do tog mesta</b> jeste. Funkcija je opisana u pojmu ${concept("partition-point", "<code>partition_point</code>")}.</p>`],
      ["Zašto se levo ništa ne propusti", `<p>Ako je najveći kraj do mesta i najviše ${code("from")}, onda se svako od prvih i + 1 termina završio na vreme. Prvo mesto gde to više ne važi je leva granica. Desno od nje smeju da postoje i završeni termini, pa se tamo svaki kraj još jednom proveri.</p>`],
      ["Zamka: jedan dugačak termin", `<p>Najveći kraj „pamti“ svakog ko je bio levo. Termin koji počne ujutru i traje do uveče podigne ga za sve iza sebe, pa leva granica ostane na njemu, i pregleda se sve od jutra do pitanja. Rezultat je i dalje tačan, samo je posao opet O(n). U merenju je taj raspored zaseban, sa samo jednim takvim terminom.</p>`],
      ["Cena dodavanja", `<p>Mesto se nađe polovljenjem, a zatim se u oba niza pomeri sve desno od njega. Ispravka najvećih krajeva staje čim naiđe na neki koji je već dovoljno veliki, pa je obično kratka.</p>`],
      ["Kad su svi termini poznati unapred", `<p>${code("Terms::from")} ih uredi jednom i napravi najveće krajeve jednim prolazom, O(n log n). Ako se posle toga ništa ne dodaje, glavna mana ovog rešenja nestaje.</p>`],
      ["Detalji u Rustu", `<p>${code("at.checked_sub(1).map_or(0, ...)")} pokriva umetanje na sam početak, gde levog suseda nema. Prazan izbor ${code("items[left..right]")} je dozvoljen i kad su granice jednake: ${code("left")} se traži samo do ${code("right")}, pa nikad nije veća.</p>`],
    ],
    frames({ ops }) {
      const list = [], results = [], f = []; let moved = 0, looked = 0, adds = 0, asked = 0;
      const lasts = () => { let m = 0; return list.map((t) => (m = Math.max(m, t.e))); };
      const snap = (o) => f.push({ list: [...list], last: lasts(), results: [...results], right: `pomereno: ${moved}, pregledano: ${looked}`, look: () => "idle", lookLast: () => "idle", ...o });
      for (const o of ops) {
        if (!o.ask) {
          const at = list.filter((t) => t.s < o.s || (t.s === o.s && t.e <= o.e)).length, before = lasts(), tail = list.length - at; list.splice(at, 0, o); moved += tail;
          const after = lasts(), fixed = after.map((v, i) => i > at && v !== before[i - 1]), k = fixed.filter(Boolean).length;
          snap({ look: (i) => (i === at ? "active" : i > at ? "compare" : "idle"), lookLast: (i) => (i === at ? "active" : fixed[i] ? "compare" : "idle"), top: `dodaje se ${name(o)}`, hl: ["self.items.insert(at, term);", ...(k || after[at] === o.e ? ["*last = term.1;"] : [])], say: `${name(o)} ide na mesto ${at}. ${tail ? `Udesno se pomera termina: ${tail}.` : "Iza njega nema nikoga, pa se ništa ne pomera."} ${after[at] === o.e ? `Najveći kraj do njega je njegov, ${o.e}` : `Najveći kraj do njega ostaje ${after[at]}, jer neko levo traje duže`}${k ? `, i ispravlja se još mesta desno: ${k}` : ""}.${adds ? "" : " Donji red se čita ovako: niko od početka niza do tog mesta ne traje duže od upisanog broja."}` });
          adds++; continue;
        }
        const last = lasts(), right = list.filter((t) => t.s < o.e).length, left = last.slice(0, right).filter((v) => v <= o.s).length, cap = `ko se preklapa sa ${name(o)}?`;
        snap({ right2: right, look: (i) => (i >= right ? "dim" : "idle"), top: cap, hl: ["partition_point(|&(start, _)| start < to)"], say: `Prvo desna granica: prvi termin koji počinje u ${o.e} ili kasnije. ${right < list.length ? `To je mesto ${right}, pa termina otpada: ${list.length - right}.` : "Takvog nema, pa je granica na kraju niza."}` });
        snap({ right2: right, left, look: (i) => (i >= right || i < left ? "dim" : "active"), lookLast: (i) => (i < left ? "compare" : i === left && left < right ? "active" : "idle"), top: cap, hl: ["partition_point(|&last| last <= from)"], say: `Zatim leva, po donjem redu: ${!right ? "u levom delu nema nikoga, pa nema šta ni da se odseče." : left ? `svi pre mesta ${left} su gotovi najkasnije u ${o.s}, pa otpada termina: ${left}.` : `već prvi broj, ${last[0]}, veći je od ${o.s}, pa se levo ne odseca <b>ništa</b>.${right > 1 ? ` Razlog je jedan termin, ${name(list[0])}.` : ""}`}` });
        const found = list.slice(left, right).filter((t) => t.e > o.s), extra = right - left - found.length; looked += right - left; results.push({ q: o, found });
        snap({ right2: right, left, look: (i, t) => (i < left || i >= right ? "dim" : found.includes(t) ? "found" : "compare"), top: cap, hl: [".filter(|&&(_, end)| end > from)"], say: `Između granica je termina: ${right - left}. Svakom se proveri još samo kraj. Preklapa se: ${names(found)}.${extra ? ` Pregledano uzalud: ${extra}.${asked ? "" : " Oni su davno gotovi, ali ih najveći kraj ispred njih zaklanja."}` : " Nijedan nije pregledan uzalud."}` });
        asked++;
      }
      snap({ look: () => "seen", lookLast: () => "seen", top: "kraj", answer: answerOf(results), hl: ["pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {"], say: `Pri dodavanju je pomereno termina: ${moved}, a pri pitanjima pregledano: ${looked}. Oba broja umeju da rastu srazmerno sa n: prvi kad termini ne stižu po vremenu, a drugi čim se pojavi dugačak termin.` });
      return f;
    },
    draw: drawArray,
  };

  // ---------- 3. stablo, isti postupci kao u Rustu ----------
  /** Čvor 0 stoji umesto deteta kog nema. `seen` se zove posle svake promene. */
  function makeTree(seen = () => {}) {
    const nodes = [{ t: null, last: 0, height: 0, kids: [0, 0] }], tree = { nodes, root: 0 };
    const refresh = (at) => { const x = nodes[at], [l, r] = x.kids.map((k) => nodes[k]); x.height = 1 + Math.max(l.height, r.height); x.last = Math.max(x.t.e, l.last, r.last); };
    const rotate = (at, side) => { const up = nodes[at].kids[side]; nodes[at].kids[side] = nodes[up].kids[1 - side]; nodes[up].kids[1 - side] = at; refresh(at); refresh(up); return up; };
    tree.add = (t) => {
      nodes.push({ t, last: t.e, height: 1, kids: [0, 0] });
      const fresh = nodes.length - 1, path = [], sides = [];
      for (let at = tree.root; at;) { const x = nodes[at], side = t.s > x.t.s || (t.s === x.t.s && t.e >= x.t.e) ? 1 : 0; path.push(at); sides.push(side); at = x.kids[side]; }
      const link = (i, at) => { if (i < 0) tree.root = at; else nodes[path[i]].kids[sides[i]] = at; };
      link(path.length - 1, fresh);
      const raised = path.filter((at) => nodes[at].last < t.e); raised.forEach((at) => { nodes[at].last = t.e; });
      seen("put", { fresh, path: [...path], raised });
      for (let i = path.length - 1; i >= 0; i--) {
        const at = path[i]; refresh(at);
        for (const side of [0, 1]) {
          const high = nodes[at].kids[side], other = nodes[at].kids[1 - side];
          if (nodes[high].height <= nodes[other].height + 1) continue;
          const kids = nodes[high].kids.map((k) => nodes[k].height);
          if (kids[1 - side] > kids[side]) { const up = rotate(high, 1 - side); nodes[at].kids[side] = up; seen("inner", { up, down: high }); }
          const up = rotate(at, side); link(i - 1, up); seen("rotate", { up, down: at });
          break;
        }
      }
    };
    /** Obilazak za pitanje, istim redom kao `collect`. */
    tree.ask = (q, look) => { const go = (at) => { if (!at) return; const x = nodes[at]; if (x.last <= q.s) return look("skip", at); look("enter", at); go(x.kids[0]); look("check", at); if (x.t.s < q.e) go(x.kids[1]); }; go(tree.root); };
    tree.below = (at) => (at ? [at, ...tree.below(nodes[at].kids[0]), ...tree.below(nodes[at].kids[1])] : []);
    tree.shape = () => { const out = []; const go = (at, depth, up) => { if (!at) return; const x = nodes[at]; out.push({ at, t: x.t, last: x.last, depth, up }); x.kids.forEach((k) => go(k, depth + 1, at)); }; go(tree.root, 0, 0); return out; };
    return tree;
  }
  const BOXW = 70, BOXH = 38, PITCH = 64;
  /** Kolona je mesto termina među svima iz unosa, pa se čvor pomera samo gore i dole. */
  function drawTree(shape, all, { look = () => "idle", y0 = 40 } = {}) {
    const by = new Map(shape.map((n) => [n.at, n])), x = (n) => (W - (all.length * 82 - 12)) / 2 + all.indexOf(n.t) * 82, y = (n) => y0 + n.depth * PITCH;
    return shape.flatMap((n) => {
      const up = by.get(n.up);
      return [...(up ? [mark.link("w" + n.t.id, x(up) + BOXW / 2, y(up) + BOXH, x(n) + BOXW / 2, y(n), { state: look(n) === "dim" ? "dim" : "idle" })] : []), ...box("k" + n.t.id, { x: x(n), y: y(n), w: BOXW, h: BOXH }, name(n.t), { lines: [`do ${n.last}`], state: look(n) })];
    });
  }
  const treeScene = {
    id: "stablo", tab: "3. Interval tree", name: "Interval tree", file: "tree", title: "Svako podstablo zna do kada najduže traje", height: 392, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Uravnoteženo stablo uređeno po početku. U svakom čvoru je termin, a ispod njega „do“: najveći kraj u celom njegovom podstablu.",
    pro: "I dodavanje i pitanje su kratki, a dugačak termin ne kvari ništa osim puta do sebe", con: "Kad odgovor sadrži velik deo termina, skakanje po čvorovima je sporije i od običnog prolaza; za podatke koji se ne menjaju uređen niz je brži",
    article: [
      ["Ideja", `<p>Grupe iz zadatka su ovde podstabla. ${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")} po početku već daje ugnežđene grupe svih veličina, pa svaka dobije svoj broj ${code("last")}. Cela dopuna običnog stabla je jedno polje i jedan red u ${code("refresh")}.</p>`],
      ["Pitanje: dva poređenja, dve odsečene strane", `
        <p>U svakom čvoru se pitaju dve stvari:</p>
        <ul><li>${code("node.last <= from")}: niko u celom podstablu ne traje do pitanja, pa se ono preskače zajedno sa čvorom;</li>
        <li>${code("node.term.0 >= to")}: ovaj počinje prekasno, a desno od njega svi počinju još kasnije, pa se desna strana ne gleda.</li></ul>
        <p>Obilazak ide levo, čvor, desno, pa odgovor izlazi uređen po početku, bez dodatnog uređivanja.</p>`],
      ["Zašto je najveći kraj uvek tačan", `
        <p>Računa se iz čvora i njegova dva deteta. Pri dodavanju se podstablo menja samo čvorovima na putu od korena do novog lista, i samo oni se računaju iznova, u povratku iz rekurzije.</p>
        <p>${concept("rotacija-stabla", "Rotacija")} zameni mesta dvama čvorovima. Zato ${code("rotate")} osveži baš njih, prvo donji, jer se gornji računa iz njega. Gornji dobije isti skup termina koji je pre imao onaj drugi, pa se iznad rotacije ništa ne menja.</p>`],
      ["Ravnoteža", `
        <p>Termini često stižu po vremenu, a u običnom stablu bi od toga nastao lanac. Ovde se visine dece razlikuju najviše za jedan (AVL pravilo). Popravka je jedna ili dve rotacije po dodavanju. Umesto toga može i ${page("data_structures/red_black_tree", "red-black tree")}: broj ${code("last")} se održava na isti način, u rotaciji i na putu naviše.</p>`],
      ["Složenost", `
        <p>Dodavanje je O(log n): stablo od milion termina ima najviše 28 nivoa. Pitanje koje nađe k termina je O(min(n, k · log n)), uz najmanje O(log n). Kad se ne preklapa niko, to je jedan ili dva puta od korena do dna. Kad se preklapaju skoro svi, obiđe se celo stablo.</p>
        <p>Čvor zauzima 32 bajta, a termin sam 8, pa je memorije četiri puta više nego u spisku.</p>`],
      ["Detalji u Rustu", `
        <p>Čvorovi su u jednom ${code("Vec")}, a deca su indeksi, kao na stranici ${page("rust_patterns/arena_indices", "Arena indices")}. Čvor 0 je prazan i ima ${code("last")} jednak nuli, pa uslov ${code("node.last <= from")} zaustavi silazak i kad deteta nema, bez posebne provere.</p>
        <p>Rekurzija je ovde bezbedna baš zbog ravnoteže: dubina joj je najviše visina stabla. Test dodaje sto hiljada termina uzlazno, silazno i sto hiljada istih.</p>`],
      ["Zamke", `
        <ul><li><b>Osvežavanje posle rotacije.</b> Ako se ${code("last")} ne izračuna iznova, stablo i dalje izgleda uredno i nalazi skoro sve, a povremeno preskoči podstablo koje nije smelo.</li>
        <li><b>Isti početak.</b> Više termina sme da počne istovremeno. Novi ide desno od jednakih, a rotacija može da ga prebaci levo. Pitanje to ne remeti, jer gleda obe strane čim je početak manji od ${code("to")}.</li>
        <li><b>Produženje termina.</b> Kraj ne sme da se promeni samo u čvoru: treba osvežiti sve iznad njega. Najjednostavnije je obrisati termin i dodati ga ponovo.</li></ul>`],
    ],
    frames({ ops }) {
      const results = [], f = []; let read = 0, rot = 0, puts = 0, asked = 0, shownSkip = false, o = null;
      const nm = (at) => name(tree.nodes[at].t);
      const snap = (x) => f.push({ shape: tree.shape(), results: [...results], right: `pročitano čvorova: ${read}, rotacija: ${rot}`, look: () => "idle", ...x });
      const tree = makeTree((kind, d) => {
        const cap = `dodaje se ${name(o)}`;
        if (kind === "put") {
          const up = d.path.at(-1);
          snap({ look: (n) => (n.at === d.fresh ? "active" : d.raised.includes(n.at) ? "compare" : d.path.includes(n.at) ? "seen" : "idle"), top: cap, hl: up ? ["let kid = self.hang(self.nodes[at].kids[side], new);", "self.balance(at)"] : ["if at == 0 {"], say: !up ? `Prvi termin je koren. Ispod imena piše „do ${tree.nodes[d.fresh].last}“: najveći kraj u njegovom podstablu, a tu je zasad samo on.` : `${name(o)} silazi po početku i staje ispod ${nm(up)}. ${d.raised.length ? `Traje duže nego iko dosad u nekim podstablima na putu, pa „do“ raste na ${o.e} u ${d.raised.length === 1 ? "čvoru" : "čvorovima"} ${d.raised.map(nm).join(", ")}.` : `Na putu već svuda piše bar ${o.e}, pa se nijedan „do“ ne menja.`}` });
          puts++; return;
        }
        rot++;
        snap({ look: (n) => (n.at === d.up ? "active" : n.at === d.down ? "compare" : "idle"), top: cap, hl: kind === "inner" ? ["self.nodes[at].kids[side] = self.rotate(high, 1 - side);"] : ["return self.rotate(at, side);"], say: kind === "inner" ? `Jedna strana je previsoka, i to na unutrašnjoj grani. Zato se prvo ${nm(d.up)} popne iznad ${nm(d.down)}, da grana postane prava.` : `Jedna strana je bila viša za dva, pa se ${nm(d.up)} popne iznad ${nm(d.down)}. Redosled po početku je isti. Zbog rotacije se „do“ računa iznova samo u ta dva čvora: ${tree.nodes[d.down].last} u donjem i ${tree.nodes[d.up].last} u gornjem.` });
      });
      for (o of ops) {
        if (!o.ask) { tree.add(o); continue; }
        const q = o, cap = `ko se preklapa sa ${name(q)}?`, found = [], seen = new Set(), dead = new Set(); let from = read;
        const look = (now) => { const [s, d, h] = [new Set(seen), new Set(dead), [...found]]; return (n) => (h.includes(n.t) ? "found" : n.at === now ? (d.has(n.at) ? "compare" : "active") : d.has(n.at) ? "dim" : s.has(n.at) ? "seen" : "idle"); };
        tree.ask(q, (kind, at) => {
          const x = tree.nodes[at], [l, r] = x.kids;
          if (kind === "skip") { read++; const all = tree.below(at); all.forEach((k) => dead.add(k)); snap({ look: look(at), top: cap, hl: ["if node.last <= from {"], say: `Kod ${name(x.t)} piše „do ${x.last}“, a pitanje počinje u ${q.s}. ${all.length > 1 ? `Niko u ovom podstablu ne traje dotle, pa se preskače <b>celo</b>, termina: ${all.length}.` : "Gotov je pre toga, pa otpada."}${shownSkip || all.length === 1 ? "" : " Nijedan drugi kraj u njemu nije pročitan."}` }); if (all.length > 1) shownSkip = true; return; }
          if (kind === "enter") { read++; seen.add(at); if (l && !asked) snap({ look: look(at), top: cap, hl: ["self.collect(node.kids[0], from, to, out);"], say: `Kod ${name(x.t)} piše „do ${x.last}“, a to je posle ${q.s}. Neko u ovom podstablu još traje, pa se ne sme preskočiti. Prvo se ide levo.` }); return; }
          const late = x.t.s >= q.e, hit = !late && x.t.e > q.s;
          if (hit) found.push(x.t);
          if (late) tree.below(r).forEach((k) => dead.add(k));
          snap({ look: look(at), top: cap, hl: late ? ["if node.term.0 >= to {"] : hit ? ["out.push(node.term);"] : ["if node.term.1 > from {"], say: late ? `${name(x.t)} počinje u ${x.t.s}, a pitanje se završava u ${q.e}. ${r ? "Desno od njega svi počinju još kasnije, pa se ta strana ne gleda." : "Prekasno."}` : hit ? `${name(x.t)} počinje pre ${q.e} i traje posle ${q.s}: <b>preklapa se</b>.${r ? " Sada desna strana." : ""}` : `${name(x.t)} je sam gotov u ${x.t.e}, pa ne ulazi. ${x.last > x.t.e ? `Broj ${x.last} je došao od nekoga ispod njega.` : ""}` });
        });
        results.push({ q, found });
        const total = tree.nodes.length - 1;
        snap({ look: (n) => (found.includes(n.t) ? "found" : "dim"), top: cap, right: `pročitano ovog puta: ${read - from} od ${total}`, hl: ["self.collect(self.root, from, to, &mut found);"], say: `Odgovor na ${name(q)}: ${names(found)}. Pročitano čvorova: ${read - from} od ${total}.${asked ? "" : " Na ovako malom stablu ušteda je mala; ona raste sa brojem termina, jer se preskaču sve veća podstabla."}` });
        asked++;
      }
      snap({ look: () => "seen", top: "kraj", answer: answerOf(results), right: `ukupno pročitano čvorova: ${read}`, hl: ["pub fn overlapping(&self, from: u32, to: u32) -> Vec<Term> {"], say: `Dodato termina: ${puts}, rotacija: ${rot}. Odgovori: ${answerOf(results)}. Termin koji dugo traje utiče samo na čvorove iznad sebe, a ne na sve koji počinju posle njega.` });
      return f;
    },
    draw: (f, { ops }) => [...top(f.top, f.right), ...drawTree(f.shape, order(ops.filter((o) => !o.ask)), { look: f.look }), label("res", 8, 378, soFar(f.results), { size: 13 })],
  };

  // ---------- poređenje ----------
  const row = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj termina",
    layouts: [["mesano", "nov termin, pa pitanje"], ["kratki", "samo pitanja"], ["dugacak", "samo pitanja, uz jedan dugačak termin"], ["sirok", "pitanje obuhvata pola termina"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. Termini traju od 1 do 30 minuta, stižu izmešani, i u proseku je po jedan na svakih 10 minuta. Pitanje traje 30 minuta, pa nađe nekoliko termina, osim u poslednjem rasporedu. Dugačak termin je samo jedan: počinje prvi i traje do kraja. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Interval tree",
    verdict(bench, num) {
      const K = 100000, M = 1000000, r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.15 ? `${r(other / mine)} puta brže` : mine / other >= 1.15 ? `${r(mine / other)} puta sporije` : "otprilike jednako brzo");
      const mix = row(bench.mesano, K), long = row(bench.dugacak, K), short = row(bench.kratki, K), wide = row(bench.sirok, K);
      const small = bench.mesano.filter((x) => x.sorted < x.tree).map((x) => x.n);
      return `<p>Interval tree je jedini od tri kod kog ni dodavanje ni pitanje ne rastu srazmerno sa brojem termina. Kad se na ${num(K)} termina naizmenično dodaje i pita, troši ${t(mix.tree)} po operaciji: u odnosu na uređen niz (${t(mix.sorted)}) to je ${versus(mix.tree, mix.sorted)}, a u odnosu na spisak (${t(mix.scan)}) ${versus(mix.tree, mix.scan)}.</p>
        <p>Drugi razlog je dugačak termin. Dovoljan je jedan, i uređen niz na ${num(K)} termina po pitanju troši ${t(long.sorted)} umesto ${t(short.sorted)}, a stablo ${t(long.tree)}.</p>
        <ul><li><b>Gde gubi, termini se ne menjaju:</b> kad se samo pita, i svi termini su kratki, stablo je u odnosu na uređen niz ${versus(short.tree, short.sorted)} na ${num(K)} termina (${t(short.tree)} prema ${t(short.sorted)}), a ${versus(row(bench.kratki, 1000).tree, row(bench.kratki, 1000).sorted)} na ${num(1000)}.</li>
        <li><b>Gde gubi, širok odgovor:</b> kad pitanje obuhvata polovinu od ${num(K)} termina, stablo troši ${t(wide.tree)}, običan spisak ${t(wide.scan)}, a uređen niz ${t(wide.sorted)}. Čvorovi su razbacani po memoriji, pa čitanje svih košta mnogo više od prolaza kroz niz.</li>
        <li><b>Malo termina:</b> ${small.length ? `kad se dodaje i pita naizmenično, uređen niz je brži za n do ${num(small.at(-1))}` : "u mešovitom rasporedu uređen niz nije brži ni na jednoj merenoj veličini"}. Na ${num(100)} termina su brojke ${t(row(bench.mesano, 100).scan)}, ${t(row(bench.mesano, 100).sorted)} i ${t(row(bench.mesano, 100).tree)}, redom kao u scenama.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>U mešovitom rasporedu spisak gubi na pitanjima, a uređen niz na dodavanjima. Stablo nema skup deo, pa mu linija raste sporo, uglavnom zato što veće stablo ne staje u brzu memoriju.</p>
        <p>Rasporedi „samo pitanja“ i „uz jedan dugačak termin“ razlikuju se u <b>jednom</b> jedinom terminu. Razlika između njihovih linija za uređen niz je cela cena te zamke.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>termini</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>do stotinak</td><td>spisak i dva poređenja</td></tr>
        <tr><td>među sobom se nikad ne preklapaju (jedna sala)</td><td>${code("BTreeMap")} od početka ka kraju; objašnjenje je u tabu „Dublje“</td></tr>
        <tr><td>svi su poznati unapred, približno iste dužine</td><td>uređen niz</td></tr>
        <tr><td>dodaju se stalno, dužine su razne</td><td>interval tree</td></tr>
        <tr><td>traži se samo koliko ih je istovremeno</td><td>${concept("pokretna-linija", "pokretna linija")}, ili ${page("data_structures/segment_tree", "segment tree")} kad se menja</td></tr>
        <tr><td>podaci su u bazi</td><td>indeks za opsege, na primer GiST u PostgreSQL-u</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>spisak</th><th>uređen niz</th><th>interval tree</th></tr></thead><tbody>
        <tr><td>otkaži termin</td><td>prolaz, pa ${code("swap_remove")}</td><td>pomeranje, i novi najveći krajevi od tog mesta do kraja</td><td>brisanje iz stabla i ${code("refresh")} na putu naviše; ovde nije napisano</td></tr>
        <tr><td>reci samo ima li ijedan</td><td>${code("any")}, staje na prvom</td><td>isto, unutar granica</td><td>jedan silazak, O(log n); slika u tabu „Dublje“</td></tr>
        <tr><td>uz termin ide i sala</td><td>još jedno polje i jedno poređenje</td><td>poseban niz po sali</td><td>posebno stablo po sali, u ${code("HashMap")}-i</td></tr>
        <tr><td>ko sve traje u trenutku t</td><td>pitanje od t do t + 1</td><td>isto</td><td>isto</td></tr>
        <tr><td>termin se svake nedelje ponavlja</td><td>pravilo se računa pri pitanju</td><td>ponavljanja se upisuju unapred, do nekog datuma</td><td>isto kao kod niza</td></tr></tbody></table>`],
      ["Gde se sreće", `
        <p>Dokumentacija jezgra Linuksa uz svoje crveno-crno stablo pokazuje baš ovu dopunu kao primer: čvor pamti najveći kraj među potomcima, i prvi preklopljeni opseg se nalazi u O(log n). PostgreSQL isti problem rešava pravilom ${code("EXCLUDE USING GIST (room WITH =, during WITH &&)")}, koje odbija preklopljenu rezervaciju iste sale. Tamo je i podrazumevano pravilo isto kao ovde: početak pripada opsegu, a kraj ne.</p>
        <p><a href="https://docs.kernel.org/core-api/rbtree.html">Augmented rbtrees</a>, <a href="https://www.postgresql.org/docs/current/rangetypes.html">Range types</a>.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uređen niz sa najvećim krajem po blokovima.</b> Grupe iz scene „Zadatak“, bez stabla od čvorova. Tako radi paket ${code("rust-lapper")}: blokovi od po 32 termina i stablo najvećih krajeva iznad njih. Dugačak termin mu ne smeta, a podaci ostaju jedan do drugog. Nije meren ovde.</li>
        <li><b>Stablo sa sredinama.</b> U čvoru je trenutak, i svi termini koji ga sadrže, uređeni i po početku i po kraju. Pitanje „ko traje u trenutku t“ je tada O(log n + k). Struktura se pravi za poznat raspon i teže se menja, a i nju neki zovu interval tree.</li>
        <li><b>Podela vremena na kante.</b> Spisak termina za svaki dan. Odlično kad su termini kratki; dugačak termin mora da se upiše u svaki dan koji traje.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const T = (s, e, id) => ({ s, e, id });
  const SEVEN = [T(1, 3, 0), T(2, 4, 1), T(6, 7, 2), T(9, 12, 3), T(10, 11, 4), T(14, 18, 5), T(15, 16, 6)];
  const seven = () => { const t = makeTree(); for (const i of [3, 1, 5, 0, 2, 4, 6]) t.add(SEVEN[i]); return t.shape(); };
  const by = (map) => (n) => map[name(n.t)] ?? "idle";
  const DAY = [T(8, 10, 0), T(11, 12, 1), T(14, 17, 2)];
  const figures = {
    "Ima li ijedan: jedan silazak": {
      label: "Da li je slobodno od 4 do 5?", height: 250,
      frames: () => [
        { t: "od korena nadole", m: {}, say: "Pri zakazivanju spisak ne treba, dovoljno je znati ima li <b>bar jedan</b> termin koji smeta. Tada se u svakom čvoru bira samo jedna strana." },
        { t: "levo piše do 7, a to je posle 4", m: { "9–12": "active", "2–4": "compare" }, say: "Levo podstablo ima nekoga ko traje do 7, dakle posle početka pitanja. Pravilo je: <b>čim levo neko traje dovoljno dugo, idi levo</b>, i desno se više ne vraćaj." },
        { t: "levo piše do 3, sam se završava u 4", m: { "9–12": "seen", "2–4": "active", "1–3": "compare" }, say: "Kod 2–4 levo niko ne stiže do 4, a ni on sam, jer mu kraj ne pripada. Zato se sada ide desno." },
        { t: "počinje u 6: slobodno je", m: { "9–12": "seen", "2–4": "seen", "6–7": "active" }, say: "6–7 počinje posle pitanja, i nema dece. Odgovor je: <b>slobodno je</b>, posle tri čvora." },
        { t: "zašto desna strana nije ni gledana", m: { "9–12": "dim", "10–11": "dim", "14–18": "dim", "15–16": "dim", "6–7": "found" }, say: "Levo se išlo zbog termina 6–7. On traje posle 4, a ne smeta, dakle počinje u 5 ili kasnije. Svi desno od korena počinju <b>još kasnije od njega</b>, pa ni oni ne smetaju. Isto važi u svakom čvoru." },
      ],
      draw: (f) => [strong("t", 8, 22, f.t), ...drawTree(seven(), SEVEN, { look: by(f.m), y0: 44 })],
    },
    "Šta rotacija menja": {
      label: "9–11 se penje iznad 13–15, a tri podstabla ostaju cela", height: 300,
      frames: () => [
        { up: false, say: "Pre rotacije: 13–15 je gore. A, B i C su cela podstabla, i za svako se zna samo njegov najveći kraj: 21, 16 i 18. Termin koji traje do 21 je u A, pa 21 piše i u 9–11 i u 13–15." },
        { up: true, stale: true, say: "9–11 se popeo, a B je promenilo roditelja. Broj u donjem čvoru je sada <b>pogrešan</b>: piše 21, a A više nije ispod njega. Pitanje koje počinje u 19 bi tu silazilo uzalud. U obrnutom slučaju, kad je broj premali, preskočilo bi termin koji smeta." },
        { up: true, say: "Prvo se osveži donji: 15, 16 iz B i 18 iz C daju 18. Zatim gornji: 11, 21 iz A i 18 iz donjeg daju 21. Drugim redosledom bi gornji čitao zastareo broj." },
        { up: true, whole: true, say: "Gornji čvor obuhvata iste termine kao gornji pre rotacije, pa mu je i broj isti: 21. Zato roditelj iznad njih ne primećuje ništa, i računaju se iznova <b>tačno dva</b> broja." },
      ],
      draw(f) {
        const B = (key, x, y, t, line, state, w = 110) => box(key, { x, y, w, h: 44 }, t, { lines: [line], state });
        const L = (key, x1, y1, x2, y2) => mark.link(key, x1, y1, x2, y2);
        const spots = f.up ? { lo: [270, 40], hi: [420, 130], a: [150, 130], b: [330, 224], c: [520, 224] } : { hi: [380, 40], lo: [230, 130], a: [120, 224], b: [310, 224], c: [500, 130] };
        const wires = f.up ? [["lo", "a"], ["lo", "hi"], ["hi", "b"], ["hi", "c"]] : [["hi", "lo"], ["hi", "c"], ["lo", "a"], ["lo", "b"]];
        const kid = f.whole ? "dim" : "seen";
        return [...wires.map(([p, k]) => L(`w${k}`, spots[p][0] + 55, spots[p][1] + 44, spots[k][0] + 55, spots[k][1])),
          ...B("hi", ...spots.hi, "13–15", f.up && !f.stale ? "do 18" : "do 21", f.stale ? "compare" : f.whole ? "idle" : "active"), ...B("lo", ...spots.lo, "9–11", "do 21", f.stale ? "idle" : f.whole ? "found" : "active"),
          ...B("a", ...spots.a, "A", "do 21", kid), ...B("b", ...spots.b, "B", "do 16", kid), ...B("c", ...spots.c, "C", "do 18", kid)];
      },
    },
    "Jedna sala: dovoljan je BTreeMap": {
      label: "Termini se među sobom ne preklapaju", height: 170,
      frames: () => [
        { say: "U jednoj sali se dva termina nikad ne preklapaju. Zato krajevi idu <b>istim redom</b> kao počeci, i nema dugačkog termina koji zaklanja ostale." },
        { q: T(12, 14, 9), hot: 1, ok: true, say: "Može li 12–14? Uzme se poslednji koji počinje pre 14, a to je 11–12. Završava se u 12, pa ne smeta. Svi pre njega su se završili još ranije, a svi posle počinju u 14 ili kasnije. <b>Slobodno je</b>, a pogledan je samo jedan." },
        { q: T(9, 13, 9), hot: 1, say: "Može li 9–13? Poslednji koji počinje pre 13 je opet 11–12, a on se završava posle 9. <b>Zauzeto je</b>. Da smeta i 8–10, za odgovor nije važno." },
      ],
      draw: (f) => [label("t", 8, 22, f.q ? `novi termin: ${name(f.q)}` : "zauzeto u jednoj sali"),
        ...Array.from({ length: 13 }, (_, i) => label("h" + i, TX + i * 2 * HOUR, 50, String(i * 2), { anchor: "middle", size: 12 })),
        ...DAY.map((t, i) => mark.cell("d" + i, TX + t.s * HOUR + 1, 60, (t.e - t.s) * HOUR - 2, 32, "", { state: f.hot === i ? (f.ok ? "active" : "compare") : f.q ? "dim" : "seen" })),
        ...(f.q ? [mark.cell("q", TX + f.q.s * HOUR + 1, 108, (f.q.e - f.q.s) * HOUR - 2, 32, name(f.q), { size: 14, state: f.ok ? "found" : "compare" })] : [])],
    },
  };
  const deep = {
    title: "Jedan dodatni broj po podstablu", figures,
    article: [
      ["Čemu služi", `
        <p>Za pitanja o opsezima koji se slobodno preklapaju i stalno menjaju: rezervacije i smene, zauzeti delovi datoteke, delovi snimka na kojima se nešto čuje, oznake u tekstu. Zajedničko im je da je svaki podatak par početak i kraj, a pitanje je opet takav par.</p>`],
      ["Ima li ijedan: jedan silazak", `
        <p>${code("overlapping")} mora da vrati sve, pa ume da ide na obe strane. Kad je dovoljan jedan odgovor, bira se samo jedna, i cena je O(log n) i u najgorem slučaju. Uz to je nađeni termin baš prvi po početku. Test uz kod ovo pravilo poredi sa običnim prolazom na nekoliko hiljada pitanja. Metoda nije u kodu, da struktura ostane kratka.</p>`],
      ["Šta rotacija menja", `
        <p>Ista tehnika radi za svaki podatak koji se računa samo iz čvora i njegove dece: broj čvorova, zbir, najmanji, najveći. Broj čvorova tako daje „koji je po redu“. Ne radi za podatak koji zavisi od onoga iznad, na primer za dubinu čvora: rotacija bi je promenila celom podstablu.</p>`],
      ["Jedna sala: dovoljan je BTreeMap", `
        <p>Pre nego što se napravi stablo sa najvećim krajem, vredi proveriti treba li uopšte. Za jednu salu, jedan stub za punjenje ili jednu osobu preklapanja nema po pravilu, pa je ${code("map.range(..to).next_back()")} ceo upit. U testu uz kod ${code("BTreeMap")} i interval tree daju isti odgovor za 5.000 pokušaja zakazivanja.</p>`],
      ["Analogija", `
        <p>Poslovna zgrada noću. Na ulazu svakog krila i svakog sprata piše do kada tamo radi poslednji zaposleni. Čuvar koji u 22 časa traži ko je još tu ne kuca na vrata krila na kom piše 18. Kad neko ostane duže, promeni se samo natpis na njegovom spratu, krilu i ulazu.</p>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${page("data_structures/red_black_tree", "Red-black tree")}</b>: drugi način da se drži ravnoteža; dopuna je ista.</li>
        <li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: uz svaki <b>deo niza</b> stoji gotov odgovor. Ovde uz svako podstablo termina.</li>
        <li><b>${page("data_structures/kd_tree", "K-d tree")}</b>: termin je i tačka (početak, kraj), a pitanje traži sve tačke u jednom uglu ravni.</li>
        <li>Zadaci ${`<a href="../../problems/leetcode_0056_merge_intervals/index.html">56</a>`}, ${`<a href="../../problems/leetcode_0057_insert_interval/index.html">57</a>`} i ${`<a href="../../problems/leetcode_0253_meeting_rooms_2/index.html">253</a>`}: isti podaci, ali svi poznati unapred, pa je dovoljan jedan prolaz.</li>
        <li><a href="../r_tree/index.html"><b>R-tree</b></a>: isto pitanje o preklapanju, ali u dve ose.</li></ul>`],
    ],
  };

  const MAX = 9;
  LC.start({
    title: "Interval tree", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Koji se termini preklapaju sa zadatim, dok se termini dodaju: uravnoteženo stablo po početku u kome svaki čvor pamti najveći kraj u svom podstablu.",
    input: {
      fields: [{ id: "ops", label: "redom", size: 58 }],
      presets: [
        { label: "Jedan traje ceo dan", values: { ops: "15-17 12-13 9-11 18-19 8-9 7-20 10-12 ?12-14 13-14 9-10 ?16-18" } },
        { label: "Kratki termini: uređen niz je dovoljan", values: { ops: "8-9 13-14 10-11 9-10 16-18 12-13 14-15 ?13-15 ?9-10" } },
        { label: "Dodir nije preklapanje", values: { ops: "9-11 11-12 12-14 14-16 8-9 ?11-12 ?16-17" } },
        { label: "Uzlazno: stablo se samo ispravlja", values: { ops: "1-2 3-4 5-6 7-8 9-10 11-12 13-14 ?5-8 15-16 ?15-20" } },
        { label: "Odgovor su skoro svi", values: { ops: "3-9 1-20 5-12 8-10 6-7 2-15 4-24 ?6-9" } },
      ],
      parse(v) {
        const ops = v.ops.trim().split(/[\s,]+/).filter(Boolean).map((text, id) => {
          const m = /^(\?)?(\d{1,2})[-–](\d{1,2})$/.exec(text), [s, e] = m ? [Number(m[2]), Number(m[3])] : [];
          if (!m || e > 24) throw new Error(`„${text}“ nije ni termin (9-11) ni pitanje (?12-14); časovi su celi, od 0 do 24.`);
          if (s >= e) throw new Error(`„${text}“: početak mora da bude pre kraja.`);
          return m[1] ? { ask: true, s, e, id } : { s, e, id };
        });
        const terms = ops.filter((o) => !o.ask), first = ops.findIndex((o) => o.ask), asks = ops.length - terms.length;
        if (terms.length < 2 || terms.length > MAX) throw new Error(`Za prikaz treba od 2 do ${MAX} termina.`);
        if (asks < 1 || asks > 3) throw new Error("Za prikaz treba od 1 do 3 pitanja, na primer ?12-14.");
        if (first < 2) throw new Error("Bar dva termina treba da budu ispred prvog pitanja.");
        return { ops };
      },
      random(rnd) {
        const int = (n) => Math.floor(rnd() * n), any = () => { const s = int(24), len = rnd() < 0.25 ? 24 : 4; return { s, e: Math.min(24, s + 1 + int(len)) }; };
        const n = 2 + int(MAX - 1), ops = Array.from({ length: n }, any), sortedFirst = rnd() < 0.3;
        if (sortedFirst) ops.sort((a, b) => a.s - b.s);
        for (let k = 1 + int(3); k > 0; k--) ops.splice(2 + int(ops.length - 1), 0, { ask: true, ...any() });
        return { ops: ops.map((o, id) => ({ ...o, id })) };
      },
      /** Nezavisno od scena: sat po sat, bez poređenja granica. */
      valid({ ops }, ans) {
        const hours = (o) => Array.from({ length: o.e - o.s }, (_, i) => o.s + i), out = [];
        ops.forEach((q, i) => {
          if (!q.ask) return;
          const found = ops.slice(0, i).filter((t) => !t.ask && hours(t).some((h) => hours(q).includes(h))).sort((a, b) => a.s * 100 + a.e - b.s * 100 - b.e);
          out.push(`${q.s}–${q.e}: ${found.map((t) => `${t.s}–${t.e}`).join(" ") || "nema"}`);
        });
        return ans === out.join("; ");
      },
    },
    scenes: [task, scan, sorted, treeScene],
    compare,
    deep,
  });
})();
