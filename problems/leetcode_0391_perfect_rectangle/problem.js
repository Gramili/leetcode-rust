// Perfect Rectangle: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const sg = (v) => String(v).replace("-", "−");
  const pt = (p) => `(${sg(p[0])}, ${sg(p[1])})`;
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const MAX_X = 5, MAX_Y = 3, MAX_N = 8;
  const name = (i) => "ABCDEFGH"[i];
  const names = (list) => list.map((i) => `<b>${name(i)}</b>`).join(", ");

  // ---------- račun ----------
  const area = (r) => (r[2] - r[0]) * (r[3] - r[1]);
  const sumOf = (a) => a.reduce((s, r) => s + area(r), 0);
  const hull = (a) => [Math.min(...a.map((r) => r[0])), Math.min(...a.map((r) => r[1])), Math.max(...a.map((r) => r[2])), Math.max(...a.map((r) => r[3]))];
  const covers = (r, x, y) => r[0] <= x && x < r[2] && r[1] <= y && y < r[3];
  /** Jedinična polja obuhvata: [x, y, koliko ih pokriva]. */
  const cells = (a) => { const [l, b, r, t] = hull(a); return range(l, r).flatMap((x) => range(b, t).map((y) => [x, y, a.filter((q) => covers(q, x, y)).length])); };
  const four = (r) => [[r[0], r[1]], [r[0], r[3]], [r[2], r[1]], [r[2], r[3]]];
  const before = (p, q) => p[0] - q[0] || p[1] - q[1];
  /** Različita temena uređena po x, pa po y: { p, n }. */
  const corners = (a) => a.flatMap(four).sort(before).reduce((out, p) => { const last = out.at(-1); if (last && !before(last.p, p)) last.n++; else out.push({ p, n: 1 }); return out; }, []);
  const same = (p, q) => p[0] === q[0] && p[1] === q[1];
  const cross = (p, q) => Math.max(p[0], q[0]) < Math.min(p[2], q[2]) && Math.max(p[1], q[1]) < Math.min(p[3], q[3]);

  // ---------- crtanje ----------
  const U = 40, X0 = 44, Y0 = 34, PX = 478, H = 350;
  const X = (x) => X0 + (x + MAX_X) * U, Y = (y) => Y0 + (MAX_Y - y) * U;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 15, ...o });
  const box = (key, r, state) => mark.cell(key, X(r[0]), Y(r[3]), (r[2] - r[0]) * U, (r[3] - r[1]) * U, "", { over: true, state });
  /** Slovo stoji u jediničnom polju koje deli sa što manje drugih, pa ga ivice ne seku. */
  function letters(a) {
    const used = new Map(), out = [];
    a.forEach((r, i) => {
      const mx = (r[0] + r[2] - 1) / 2, my = (r[1] + r[3] - 1) / 2;
      const spots = range(r[0], r[2]).flatMap((x) => range(r[1], r[3]).map((y) => ({ x, y, k: `${x},${y}` })));
      const cost = (s) => (used.get(s.k) ?? 0) * 100 + a.filter((q) => covers(q, s.x, s.y)).length * 10 + Math.abs(s.x - mx) + Math.abs(s.y - my);
      const s = spots.sort((p, q) => cost(p) - cost(q))[0], n = used.get(s.k) ?? 0;
      used.set(s.k, n + 1);
      if (n < 4) out.push(mark.text("n" + i, X(s.x) + (n % 2 ? 28 : 12), Y(s.y + 1) + (n > 1 ? 32 : 16), name(i), { anchor: "middle", size: 12, cls: "strong" }));
    });
    return out;
  }
  const axes = (a) => { const [l, b, r, t] = hull(a); return [...range(l, r + 1).map((x) => label("tx" + x, X(x), Y(b) + 26, sg(x), { anchor: "middle", size: 12 })), ...range(b, t + 1).map((y) => label("ty" + y, X(l) - 14, Y(y) + 4, sg(y), { anchor: "end", size: 12 }))]; };
  const dot = (p, state) => mark.cell(`d${p[0]},${p[1]}`, X(p[0]) - 6, Y(p[1]) - 6, 12, 12, "", { round: true, over: true, state });
  /** Slika ulaza. look(i) je stanje pločice; `nums` umesto slova piše koliko je puta svako polje pokriveno. */
  function plane(a, { look = () => "idle", outer = "ghost", nums } = {}) {
    const order = a.map((_, i) => i).sort((i, j) => (look(i) === "idle" || look(i) === "seen" ? 0 : 1) - (look(j) === "idle" || look(j) === "seen" ? 0 : 1));
    return [box("outer", hull(a), outer), ...order.map((i) => box("r" + i, a[i], look(i))),
      ...(nums ? cells(a).flatMap(([x, y, n]) => [...(n === 1 ? [] : [box(`c${x},${y}`, [x, y, x + 1, y + 1], n ? "compare" : "ghost")]), mark.text(`v${x},${y}`, X(x) + U / 2, Y(y) - U / 2 + 5, n, { anchor: "middle", size: 14, cls: n === 1 ? "label" : "strong" })]) : letters(a)), ...axes(a)];
  }
  const notes = (list = [], y = 64) => list.map((t, i) => (i ? label("p" + i, PX, y + i * 26, t) : strong("p0", PX, y, t)));

  // ---------- 0. zadatak ----------
  /** Slike koje ne zavise od ulaza: jedna pločica triput, tri položaja tačke, i dokaz polje po polje. */
  const mini = (key, x, y, w, h, t, state, o = {}) => mark.cell(key, x, y, w, h, t, { state, over: true, ...o });
  const small = (key, x, y, state) => mark.cell(key, x - 7, y - 7, 14, 14, "", { round: true, over: true, state });
  const triple = () => [...range(0, 3).map((i) => mini("t" + i, 80 + i * 14, 80 + i * 14, 240, 130, "", ["seen", "idle", "active"][i])), label("tt", 80, 64, "tri ista pravougaonika, razmaknuta samo na slici"),
    ...[[94, 94], [94, 224], [334, 94], [334, 224]].map(([x, y], i) => small("q" + i, x, y, "compare"))];
  const around = () => [["teme", "pokriva 1 od 4", [1]], ["sredina ivice", "pokriva 2 od 4", [1, 3]], ["unutrašnjost", "pokriva 4 od 4", [0, 1, 2, 3]]].flatMap(([title, text, on], k) => {
    const x = 60 + k * 240, y = 90, s = 70;
    return [strong("h" + k, x + s, 66, title, { anchor: "middle" }), ...range(0, 4).map((q) => mini(`g${k}_${q}`, x + (q % 2) * s, y + (q > 1 ? s : 0), s, s, on.includes(q) ? "1" : "0", on.includes(q) ? "active" : "ghost", { size: 17 })),
      small("m" + k, x + s, y + s, on.length % 2 ? "compare" : "seen"), label("w" + k, x + s, y + 2 * s + 28, text, { anchor: "middle" }), label("z" + k, x + s, y + 2 * s + 52, on.length % 2 ? "neparno" : "parno", { anchor: "middle" })];
  });
  const chain = (step) => {
    const x0 = 60, y0 = 270, s = 56, out = [];
    for (let i = -1; i < 4; i++) for (let j = -1; j < 3; j++) {
      const inside = i >= 0 && j >= 0, known = !inside || i + j <= step;
      out.push(mini(`k${i}_${j}`, x0 + (i + 1) * s, y0 - (j + 1) * s, s, s, inside ? (known ? "1" : "?") : "0", inside ? (known ? "found" : "idle") : "ghost", { size: 17 }));
    }
    out.push(small("k", x0 + s, y0, "compare"));
    return out;
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Površina i temena, tek zajedno", height: H,
    lead: "Dati su pravougaonici sa stranama uporednim sa osama. Da li zajedno <b>tačno</b> popunjavaju jedan veliki pravougaonik: bez rupe i bez preklapanja?",
    frames({ a }) {
      const f = [], [l, b, r, t] = hull(a), whole = (r - l) * (t - b), sum = sumOf(a), map = cells(a), gap = map.filter((c) => !c[2]).length, more = map.reduce((s, c) => s + Math.max(0, c[2] - 1), 0), ok = !gap && !more;
      const odd = corners(a).filter((c) => c.n % 2), outer = four([l, b, r, t]), extra = odd.filter((c) => !outer.some((p) => same(p, c.p))), missing = outer.filter((p) => !odd.some((c) => same(c.p, p)));
      f.push({ note: [`${a.length} ${plural(a.length, "pravougaonik", "pravougaonika", "pravougaonika")}`, "isprekidano: obuhvat"], say: `Ako odgovor uopšte može da bude „da“, veliki pravougaonik se zna unapred. To je <b>obuhvat</b>: od najmanjeg do najvećeg x i od najmanjeg do najvećeg y, ovde od ${pt([l, b])} do ${pt([r, t])}. Pitanje je samo da li je popunjen tačno jednom.` });
      f.push({ outer: "active", note: [`zbir površina: ${sum}`, `obuhvat: ${r - l} · ${t - b} = ${whole}`, sum === whole ? "slaže se" : "ne slaže se"], say: `Prva provera je površina. Zbir svih je ${sum}, a obuhvat ima ${whole}. ${sum === whole ? `Slaže se. ${ok ? "To je potrebno, ali <b>nije dovoljno</b>." : "Izgleda kao da je odgovor „da“, a nije."}` : `Ne slaže se, pa je odgovor već poznat: ${sum < whole ? "nešto sigurno nije pokriveno" : "nešto je sigurno pokriveno više puta"}. Ostatak pokazuje zašto kod nekih ulaza ova provera nije dovoljna.`}` });
      f.push({ nums: true, note: [ok ? "svuda tačno jednom" : `rupa: ${gap}, višak: ${more}`, "broj u polju: koliko", "ga pravougaonika pokriva"], say: ok ? "U svakom polju piše koliko ga pravougaonika pokriva. Svuda je 1, i to je ono što se traži. Program ne sme da broji polja: kod najvećih koordinata ih je 40 milijardi." : `U svakom polju piše koliko ga pravougaonika pokriva. Nepokrivenih polja ima ${gap}, a viška od preklapanja ${more}. ${gap === more ? "<b>Jednako je veliko, pa se u zbiru površina poništi.</b> Površina vidi samo razliku ta dva broja." : "Površina vidi samo razliku ta dva broja."}` });
      f.push({ triple: true, note: ["samo temena", "teme svakog ugla: 3 puta", "neparna: baš četiri ugla", "površina: 3 puta prevelika"], say: "Druga provera gleda <b>temena</b>: koja se javljaju neparan broj puta. Smeju to da budu samo četiri ugla obuhvata. Ni ona sama nije dovoljna: isti pravougaonik naveden tri puta je prolazi, a površina je triput prevelika. Svaka provera dakle propušta nešto što druga hvata." });
      f.push({ around: true, say: "Zašto baš neparan broj? Oko svake tačke su četiri četvrtine. Pravougaonik kome je tačka teme pokriva jednu od njih, onaj kome je na ivici dve, a onaj kome je unutra sve četiri. Zato je broj temena u tački <b>iste parnosti</b> kao zbir pokrivenosti četiri četvrtine oko nje." });
      f.push({ odd: true, nums: true, note: [`neparnih temena: ${odd.length}`, extra.length ? `viška: ${extra.length}, prvo ${pt(extra[0].p)}` : missing.length ? "nedostaje ugao" : "baš četiri ugla", ...(extra.length && missing.length ? [`uglova nedostaje: ${missing.length}`] : [])], say: extra.length ? `Na ulazu: istaknuto je svako teme koje se javlja neparan broj puta. Teme ${pt(extra[0].p)} nije ugao obuhvata, a neparno je. Zbir četiri broja oko njega je neparan, pa oni <b>ne mogu svi da budu 1</b>. Tu nešto nije u redu, i odgovor je „ne“.` : missing.length ? `Ugao ${pt(missing[0])} nije među neparnim temenima. U ispravnom slaganju bi tu bilo tačno jedno teme.` : `Na ulazu: istaknuto je svako teme koje se javlja neparan broj puta. To su baš četiri ugla obuhvata. Sva ostala se javljaju dva ili četiri puta.` });
      f.push({ chain: 0, note: ["dokaz, polje po polje", "spolja je svuda 0", "ugao je neparan", "znači: prvo polje je neparno"], say: "A obrnuto: zašto su četiri neparna ugla dokaz? Pođi od donjeg levog. Spolja nema ničega, pa su tri četvrtine oko ugla 0. Ugao je neparan, dakle četvrta je neparna. Na slici piše 1, a moglo bi da bude i 3." });
      f.push({ chain: 9, note: ["i tako redom", "ostale tačke su parne", "tri poznata polja", "određuju četvrto", "svako je neparno: bar 1"], say: "Dalje svaka tačka ima tri već poznata polja, i njena parnost određuje četvrto. Unutra i na ivicama su sve tačke parne, pa neparnost prelazi sa polja na polje. <b>Svako polje je pokriveno neparan broj puta, dakle bar jednom.</b> Rupe nema. A kad je zbir površina tačno jednak obuhvatu, ni viška ne može da bude." });
      f.push({ done: true, answer: ok, note: [ok ? "odgovor: da" : "odgovor: ne", `površina: ${sum === whole ? "slaže se" : "ne slaže se"}`, `temena: ${extra.length || missing.length ? "ne slažu se" : "slažu se"}`], say: ok ? "Odgovor je <b>da</b>. Obe provere prolaze." : `Odgovor je <b>ne</b>. ${sum === whole ? "Površina se slaže, a temena ne." : extra.length || missing.length ? "Ovde ga hvataju obe provere." : "Temena se slažu, a površina ne."}` });
      return f;
    },
    draw(f, { a }) {
      if (f.triple) return [...triple(), ...notes(f.note)];
      if (f.around) return around();
      if (f.chain != null) return [...chain(f.chain), ...notes(f.note)];
      const [l, b, r, t] = hull(a), good = (p) => four([l, b, r, t]).some((q) => same(p, q));
      return [...plane(a, { outer: f.outer, nums: f.nums, look: () => (f.done ? (f.answer ? "found" : "compare") : f.nums ? "seen" : "idle") }), ...(f.odd ? corners(a).filter((c) => c.n % 2).map((c) => dot(c.p, good(c.p) ? "found" : "compare")) : []), ...notes(f.note)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Zamisli pločice na podu. Svaka je zadata donjim levim i gornjim desnim uglom, ${code("[x1, y1, x2, y2]")}. Treba reći da li su složene u jedan pun pravougaonik. Za</p>
        <pre>[[1,1,3,3],[3,1,4,2],[3,2,4,4],[1,3,2,4],[2,3,3,4]]  -> true
[[1,1,2,3],[1,3,2,4],[3,1,4,2],[3,2,4,4]]            -> false, ostaje pukotina
[[1,1,3,3],[3,1,4,2],[1,3,2,4],[2,2,4,4]]            -> false, dve se preklapaju</pre>`],
      ["Zašto površina nije dovoljna", `
        <p>Zbir površina je zbir pokrivenosti svih mesta. Obuhvat je broj mesta. Kad su jednaki, prosečna pokrivenost je 1, a to je tačno i kad je neko mesto pokriveno dvaput, a drugo nijednom. Početni primer je takav.</p>`],
      ["Zašto ni temena nisu dovoljna", `
        <p>Parnost ne razlikuje jedan od tri. Isti pravougaonik tri puta daje neparna samo svoja četiri ugla, i oni jesu uglovi obuhvata. Površina to odmah odbija.</p>`],
      ["Zašto su zajedno dovoljne", `
        <ol><li>Broj temena u tački ima istu ${concept("parnost", "parnost")} kao zbir pokrivenosti četiri polja oko nje. Pravougaonik na taj zbir dodaje 0, 1, 2 ili 4, a 1 tačno kad mu je tačka teme.</li>
        <li>Van obuhvata je pokrivenost 0. Idući od donjeg levog ugla, tri polja oko tačke su poznata, i parnost tačke određuje četvrto. Zato raspored neparnih temena <b>jednoznačno</b> određuje parnost svakog polja.</li>
        <li>Ispravno slaganje ima neparna baš četiri ugla, a svako polje pokriveno jednom, dakle neparno. Ko ima ista neparna temena, ima i iste parnosti: svako polje je neparno, pa je bar 1.</li>
        <li>Zbir pokrivenosti je jednak broju polja, a nijedna nije manja od 1. Zato nijedna nije ni veća od 1.</li></ol>
        <p>„Polje“ ovde ne mora da bude veličine 1. Dovoljno je produžiti sve ivice u prave, pa su polja delovi između njih. Dokaz zato važi za sve koordinate, a u programu nema nijednog polja.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Pravougaonika ima od 1 do 20.000.</li>
        <li>Koordinate su celi brojevi od −10<sup>5</sup> do 10<sup>5</sup>, i svaki pravougaonik ima površinu: x1 &lt; x2 i y1 &lt; y2.</li>
        <li>Jedna površina je najviše 200.000 · 200.000 = 4 · 10<sup>10</sup>. To <b>ne staje u ${code("i32")}</b>, čija je granica oko 2,1 · 10<sup>9</sup>. Zbir svih je najviše 8 · 10<sup>14</sup>, i u ${code("i64")} staje lako.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Četiri neparna temena, ali ne ona prava.</b> Za ${code("[0,0,1,1], [2,0,3,1], [2,0,3,1]")} površina je 3, koliko i obuhvat, a neparna su tačno četiri temena. Ipak je odgovor „ne“: to su uglovi prvog kvadrata, a ne obuhvata. Nije dovoljno prebrojati ih.</li>
        <li><b>Dodir nije preklapanje.</b> Susedne pločice dele ivicu, i to je uredno.</li>
        <li><b>Isti pravougaonik dvaput</b> poništi svoja temena, kao da ga nema. Tada grešku hvata površina.</li></ul>`],
    ],
  };

  // ---------- 1. svaki par ----------
  const pairs = {
    id: "svaki_par", tab: "1. Svaki par", name: "Svaki par", file: "every_pair", title: "Površina, pa svaki par na preklapanje", height: H,
    time: "O(n²)", space: "O(1)",
    lead: "Prvo se uporede površine. Ako se slažu, ostaje da se proveri da se nikoja dva ne preklapaju, a to se radi za svaki par.",
    pro: "Ništa ne pamti, i pokaže koja se dva preklapaju; najbrže za svega nekoliko pravougaonika", con: "Za odgovor „da“ mora da pogleda baš svaki par, 200 miliona za 20.000",
    why: [["Prednost", "Tačnost se vidi odmah: bez preklapanja i sa pravom površinom nema mesta za rupu."], ["Mana", "Dvostruko više pravougaonika je četiri puta duže."]],
    frames({ a }) {
      const f = [], [l, b, r, t] = hull(a), whole = (r - l) * (t - b), sum = sumOf(a);
      let count = 0, near = false;
      f.push({ count, note: [`total = ${sum}`], hl: ["total += i64::from(r[2] - r[0]) * i64::from(r[3] - r[1]);"], say: `Jedan prolaz nađe obuhvat, od ${pt([l, b])} do ${pt([r, t])}, i sabere površine: ${sum}. Račun je u ${code("i64")}, jer kod najvećih koordinata već jedna površina ne staje u 32 bita.` });
      if (sum !== whole) {
        f.push({ count, done: true, answer: false, note: ["odgovor: ne", `${sum} ≠ ${whole}`], hl: ["if total != whole"], say: `Obuhvat ima površinu ${whole}, a zbir je ${sum}. Odgovor je <b>ne</b>, i nijedan par nije pogledan.` });
        return f;
      }
      f.push({ count, outer: "active", note: [`${sum} = ${whole}`, "sada parovi"], hl: ["let whole ="], say: `Obuhvat ima ${whole}, isto toliko. Ako se nikoja dva ne preklapaju, zbir površina je tačno ono što je pokriveno. Tada je pokriven ceo obuhvat. Ostaje da se provere parovi.` });
      for (let i = 1; i < a.length; i++) for (let j = 0; j < i; j++) {
        count++;
        const [p, q] = [a[i], a[j]], w = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), h = Math.min(p[3], q[3]) - Math.max(p[1], q[1]), bad = w > 0 && h > 0;
        const why = w < 0 || h < 0 ? `razdvojeni su po ${w < 0 ? "x" : "y"}` : `${w === 0 ? "po x" : "po y"} se samo dodiruju`;
        f.push({ i, j, bad, count, note: [`${name(i)} i ${name(j)}`, `zajedničko po x: ${w > 0 ? w : "ništa"}`, `zajedničko po y: ${h > 0 ? h : "ništa"}`], hl: ["a[0].max(b[0]) < a[2].min(b[2]) && a[1].max(b[1]) < a[3].min(b[3])"], say: bad ? `${names([i])} i ${names([j])} imaju zajednički deo na <b>obe</b> ose, ${w} po x i ${h} po y. To je preklapanje, površine ${w * h}. A pošto se zbir slagao, negde drugde mora da postoji isto tolika rupa.` : `${names([i])} i ${names([j])}: ${why}, pa nema preklapanja.${!near && (w === 0 || h === 0) && w >= 0 && h >= 0 ? (near = true, " Zato je poređenje strogo, <code>&lt;</code>: zajednička ivica nije greška.") : ""}` });
        if (bad) { f.push({ i, j, bad, count, done: true, answer: false, note: ["odgovor: ne", `pogledano parova: ${count}`], hl: ["pairs.all(|(i, a)| !rectangles[..i].iter().any(|b| overlap(a, b)))"], say: `Prvo preklapanje prekida pretragu. Odgovor je <b>ne</b>, posle ${count} od ${(a.length * (a.length - 1)) / 2} ${plural((a.length * (a.length - 1)) / 2, "para", "para", "parova")}.` }); return f; }
      }
      f.push({ count, done: true, answer: true, note: ["odgovor: da", `pogledano parova: ${count}`], hl: ["pub fn is_rectangle_cover"], say: `Nema preklapanja, a površina je prava, pa je odgovor <b>da</b>. ${count ? `Pogledan je svaki od ${count} ${plural(count, "para", "para", "parova")}. ` : "Sa jednim pravougaonikom parova ni nema. "}Kad je odgovor „da“, ranije ne može da se stane.` });
      return f;
    },
    draw(f, { a }) {
      return [...plane(a, { outer: f.outer, look: (i) => (f.done && !f.bad ? (f.answer ? "found" : "compare") : i === f.i ? "active" : i === f.j ? "compare" : "idle") }), ...(f.bad ? [box("both", [Math.max(a[f.i][0], a[f.j][0]), Math.max(a[f.i][1], a[f.j][1]), Math.min(a[f.i][2], a[f.j][2]), Math.min(a[f.i][3], a[f.j][3])], "ghost")] : []), ...notes(f.note), label("cnt", PX, 230, `parova do sada: ${f.count}`)];
    },
    article: [
      ["Ideja", `<p>Obuhvat je jedini kandidat. Popunjen je tačno jednom kad važi dvoje: nema preklapanja, i površine se slažu. Drugo je jedan prolaz, a za prvo se ovde pita svaki par.</p>`],
      ["Zašto je tačno", `<p>Ako se nikoja dva ne preklapaju, zbir površina je površina onoga što je pokriveno. Kad je jednaka obuhvatu, nepokriveni deo ima površinu nula. A rupa između pravougaonika uvek ima neku površinu, pa je nema.</p><p>Provere ne smeju da se rade napola: samo „nema preklapanja“ propušta rupe, a samo površina propušta početni primer.</p>`],
      ["Preklapanje dva pravougaonika", `<p>Zajednički deo ide od većeg početka do manjeg kraja, posebno po x i posebno po y. Mora da postoji na obe ose. To je ${problem("0223", "rectangle_area", "presek", "Rectangle Area")}, samo što se ovde ne traži koliki je, nego da li ga ima. Vidi ${concept("intervali", "Intervali")}.</p>`],
      ["Zamke", `<ul><li><b>Nestroga nejednakost.</b> Sa ${code("<=")} bi svaka dva suseda bila „preklopljena“, i nijedno ispravno slaganje ne bi prošlo.</li><li><b>Poređenje sa samim sobom.</b> Pravougaonik se sa sobom uvek preklapa. Zato se gledaju samo raniji, ${code("rectangles[..i]")}, a ne svi. Isti pravougaonik naveden dvaput ostaje prava greška.</li></ul>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 parova. Za 20.000 ih je dvesta miliona. Najgori slučaj nije redak ulaz, nego <b>svaki ispravan</b>. <b>Memorija, O(1).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${code("i64::from(...)")} stoji oko svakog činioca pre množenja. ${code("i64::from(širina * visina)")} bi množilo u 32 bita i tek onda proširilo pogrešan broj. Vidi ${concept("i64-from", "i64::from")}.</li><li>${concept("any-i-all", "any i all")} staju čim je odgovor poznat, pa „ne“ ume da bude brzo.</li></ul>`],
    ],
  };

  // ---------- 2. pokretna linija ----------
  const sweep = {
    id: "linija", tab: "2. Pokretna linija", name: "Pokretna linija", file: "sweep_line", title: "Na svakom x mora da bude pokrivena cela visina", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Uspravna linija ide sleva nadesno i pamti odsečke koje upravo seče. Novi odsečak ne sme da zahvati nijedan otvoren, a posle svake stanice svi zajedno moraju da ispune celu visinu.",
    pro: "Kaže i gde je greška, na kom x i kod kog pravougaonika; površina ne mora ni da se računa", con: "Najviše koda, a kad je odgovor „da“ dva do tri puta sporije od temena",
    why: [["Prednost", "Jedino rešenje koje uz „ne“ može da kaže i gde. Staje na prvoj grešci."], ["Mana", "Uređen skup po odsečku košta više nego jedno uređivanje običnih brojeva."]],
    frames({ a }) {
      const f = [], [, low, end, high] = hull(a), full = high - low, stops = [...new Set(a.flatMap((r) => [r[0], r[2]]))].sort((p, q) => p - q);
      const byY = (p, q) => a[p][1] - a[q][1] || a[p][3] - a[q][3];
      let open = [], told = false, full1 = false, gone = [];
      const snap = (o) => f.push({ open: [...open], gone: [...gone], covered: open.reduce((s, i) => s + a[i][3] - a[i][1], 0), full, ...o });
      snap({ note: [`događaja: ${2 * a.length}`, `stanica: ${stops.length}`], hl: ["events.sort_unstable();"], say: `Svaki pravougaonik se otvara na svojoj levoj ivici i zatvara na desnoj, dakle ${2 * a.length} ${plural(2 * a.length, "događaj", "događaja", "događaja")}. Uređuju se po x. Između dve stanice se ne menja ništa, pa linija staje samo na ${stops.length} ${plural(stops.length, "mestu", "mesta", "mesta")}.` });
      for (const x of stops) {
        const shut = open.filter((i) => a[i][2] === x), start = a.map((_, i) => i).filter((i) => a[i][0] === x).sort(byY);
        if (shut.length) {
          open = open.filter((i) => !shut.includes(i)); gone = [...gone, ...shut];
          const say = `x = ${sg(x)}: ${plural(shut.length, "zatvara", "zatvaraju", "zatvara")} se ${names(shut)}.${told ? "" : (told = true, " Zatvaranja idu <b>pre</b> otvaranja. Obrnuto bi susedna pločica naletela na odsečak kome je tu ionako kraj.")}`;
          if (!start.length && x === end) { snap({ x, done: true, answer: true, note: ["odgovor: da"], hl: ["if stop[0].0 != end && covered != high - low {"], say: `${say} To je desna ivica obuhvata, i sme da ostane prazno. Nigde nije bilo ni preklapanja ni rupe, pa je odgovor <b>da</b>.` }); return f; }
          snap({ x, note: [`x = ${sg(x)}`, "zatvaranje"], hl: ["open.remove(&y1);"], say });
        }
        for (const [k, i] of start.entries()) {
          const hit = open.find((j) => a[j][1] < a[i][3] && a[i][1] < a[j][3]);
          if (hit != null) {
            snap({ x, bad: i, hit, note: [`x = ${sg(x)}`, `${name(i)} zahvata ${name(hit)}`], hl: ["if below.is_some_and(|(_, &top)| top > y1) {"], say: `x = ${sg(x)}: ${names([i])} traži visinu od ${sg(a[i][1])} do ${sg(a[i][3])}, a ${names([hit])} već drži od ${sg(a[hit][1])} do ${sg(a[hit][3])}. Preklapaju se. Dovoljno je pogledati <b>jedan</b> otvoren odsečak: poslednji koji počinje ispod ${sg(a[i][3])}.` });
            snap({ x, bad: i, hit, done: true, answer: false, note: ["odgovor: ne", "preklapanje", `na x = ${sg(x)}`], hl: ["pub fn is_rectangle_cover"], say: `Odgovor je <b>ne</b>, i zna se gde: na x = ${sg(x)}, ${names([i])} preko ${names([hit])}. Desno od toga ništa nije ni pogledano.` });
            return f;
          }
          open = [...open, i].sort(byY);
          const covered = open.reduce((s, j) => s + a[j][3] - a[j][1], 0), last = k === start.length - 1;
          snap({ x, now: i, note: [`x = ${sg(x)}`, `otvara se ${name(i)}`], hl: ["open.insert(y1, y2);", "covered += y2 - y1;"], say: `x = ${sg(x)}: otvara se ${names([i])}, od ${sg(a[i][1])} do ${sg(a[i][3])}, i ne dira nijedan otvoren. Pokriveno je ${covered} od ${full}.${last && covered === full ? (full1 ? " Cela visina, opet bez rupe." : (full1 = true, " Odsečci se ne preklapaju, a zbir im je cela visina, dakle <b>između njih nema rupe</b>.")) : ""}` });
        }
        const covered = open.reduce((s, j) => s + a[j][3] - a[j][1], 0);
        if (covered !== full) {
          snap({ x, hole: true, done: true, answer: false, note: ["odgovor: ne", `rupa odmah desno od ${sg(x)}`, `pokriveno ${covered} od ${full}`], hl: ["if stop[0].0 != end && covered != high - low {"], say: `Svi događaji na x = ${sg(x)} su obrađeni, a pokriveno je ${covered} od ${full}. Odmah desno od linije zato postoji rupa. Odgovor je <b>ne</b>.` });
          return f;
        }
      }
      return f;
    },
    draw(f, { a }) {
      const [, low, , high] = hull(a), bar = (key, i, x, state) => mark.cell(key, x, Y(a[i][3]), 40, (a[i][3] - a[i][1]) * U, name(i), { size: 15, state });
      const look = (i) => (i === f.bad ? "compare" : i === f.now ? "active" : f.open.includes(i) ? (f.done && !f.answer && i !== f.hit ? "seen" : "active") : f.done && f.answer ? "found" : f.gone.includes(i) ? "seen" : "idle");
      return [...plane(a, { look }), ...(f.x == null ? [] : [mark.link("line", X(f.x), Y(high) - 14, X(f.x), Y(low) + 10, { state: "compare" })]),
        mark.cell("full", PX, Y(high), 40, (high - low) * U, "", { over: true, state: f.hole ? "compare" : "ghost" }), ...f.open.map((i) => bar("o" + i, i, PX, i === f.now ? "active" : i === f.hit ? "compare" : "found")), ...(f.bad == null ? [] : [bar("new", f.bad, PX + 52, "compare")]),
        label("ol", PX, 312, "otvoreni odsečci"), ...f.note.map((t, i) => (i ? label("p" + i, 584, 64 + i * 26, t, { size: 13 }) : strong("p0", 584, 64, t))), label("cov", 584, 170, f.x == null ? `visina: ${f.full}` : `pokriveno: ${f.covered} od ${f.full}`, { size: 13 })];
    },
    article: [
      ["Ideja", `<p>Pravougaonik se pokretnoj liniji vidi kao odsečak koji se pojavi na levoj ivici i nestane na desnoj. Pitanje iz ravni tako postaje pitanje o osi y, ponovljeno na svakoj stanici: da li su otvoreni odsečci tačno popunili visinu? Vidi ${concept("pokretna-linija", "Pokretna linija")}.</p>`],
      ["Zašto je tačno", `<p>Odsečci se menjaju samo na stanicama, pa slika odmah desno od stanice važi sve do sledeće. Ako se otvoreni ne preklapaju, a svi su unutar iste visine, zbir dužina im je pokriveni deo. Kad je zbir jednak visini, rupe nema. Ako to važi desno od svake stanice osim poslednje, važi svuda.</p>`],
      ["Zašto je dovoljan jedan sused", `<p>Otvoreni odsečci se međusobno ne preklapaju, pa su im i krajevi uređeni kao počeci. Od svih koji počinju ispod gornjeg kraja novog, najviše dopire poslednji. Ako se i on završi do donjeg kraja novog, završili su se i svi pre njega.</p>`],
      ["Zatvaranje pre otvaranja", `<p>Kad se jedna pločica završava na x = 3, a druga tu počinje na istoj visini, to je običan dodir. Redosled obezbeđuje samo uređivanje: ${code("false")} je manje od ${code("true")}, pa zatvaranja stoje ispred. Provera pokrivenosti ide tek kad su obrađeni <b>svi</b> događaji sa istim x.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje 2n događaja, pa po jedna pretraga i jedna izmena uređene mape za svaki. <b>Memorija, O(n)</b>: događaji i otvoreni odsečci. Najviše ih je u mapi kad su to trake preko cele širine: tada je svih n otvoreno istovremeno.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("btreemap", "BTreeMap")} čuva početak → kraj. ${code("range(..y2).next_back()")} je poslednji koji počinje ispod y2.</li><li>${code("open.remove(&y1)")} je siguran, jer dva otvorena odsečka ne mogu imati isti početak: to bi već bilo preklapanje.</li><li>${concept("chunk-by", "chunk_by")} grupiše sve događaje jedne stanice.</li><li>Dužine su najviše 200.000, pa je ${code("i32")} dovoljan. Površina se nigde ne računa.</li></ul>`],
    ],
  };

  // ---------- 3. temena ----------
  const parity = {
    id: "temena", tab: "3. Površina i temena", name: "Površina i temena", file: "corners", best: true, technique: ["Parity", "Sorting", "Bit packing"], title: "Neparna smeju da budu samo četiri ugla", height: H,
    time: "O(n log n)", space: "O(n)",
    lead: "Saberi površine i skupi sva temena. Kad se temena urede, ista stoje jedno do drugog, pa se vidi koja se javljaju neparan broj puta. To moraju da budu baš četiri ugla obuhvata.",
    pro: "Jedno uređivanje običnih brojeva, bez ijedne posebne strukture; najbrže kad pravougaonika ima stotinu i više", con: "Kaže samo „ne“, a ne i gde je greška; zašto je tačno se ne vidi iz koda",
    why: [["Zašto je izabrano", "Ista složenost kao pokretna linija, a od stotinu pravougaonika naviše najbrže na svakom merenom rasporedu."], ["Ključ", "Neparna temena dokazuju da nema rupe, a površina da nema viška."]],
    frames({ a }) {
      const f = [], [l, b, r, t] = hull(a), whole = (r - l) * (t - b), sum = sumOf(a), all = corners(a), want = four([l, b, r, t]);
      const snap = (o) => f.push({ upto: 0, got: 0, ...o });
      snap({ note: [`temena: ${4 * a.length}`, `različitih: ${all.length}`], hl: ["corners.extend([point(x1, y1), point(x1, y2)]);", "corners.extend([point(x2, y1), point(x2, y2)]);"], say: `Jedan prolaz: obuhvat, zbir površina, i četiri temena svakog pravougaonika, ukupno ${4 * a.length}. Teme se pamti kao <b>jedan</b> broj od 64 bita: x u gornjoj polovini, plus y.` });
      if (sum !== whole) {
        snap({ done: true, answer: false, note: ["odgovor: ne", `${sum} ≠ ${whole}`], hl: ["if total != i64::from(r - l) * i64::from(t - b) {"], say: `Zbir površina je ${sum}, a obuhvat ima ${whole}. Odgovor je <b>ne</b>, i temena se ni ne uređuju.` });
        return f;
      }
      snap({ outer: true, note: ["površina se slaže", `${sum} = ${whole}`], hl: ["if total != i64::from(r - l) * i64::from(t - b) {"], say: `Zbir površina je ${sum}, koliko i obuhvat. Prosečna pokrivenost je dakle 1. Još ne znači da je svuda 1.` });
      let got = 0, i = 0, told = false;
      while (i < all.length) {
        const x = all[i].p[0], hits = [];
        let k = i, bad = null;
        for (; k < all.length && all[k].p[0] === x; k++) if (all[k].n % 2) { if (got < 4 && same(all[k].p, want[got])) { hits.push(all[k].p); got++; } else { bad = all[k]; k++; break; } }
        const even = all.slice(i, k).filter((c) => c.n % 2 === 0), pre = `Temena sa x = ${sg(x)}. `;
        const evenText = even.length ? ` ${plural(even.length, "Parno je", "Parna su", "Parnih je")} ${even.length < 5 ? even.map((c) => pt(c.p)).join(", ") : even.length}${told ? "" : (told = true, ": u ispravnom slaganju se u svakoj tački koja nije ugao sretnu dva ili četiri temena")}.` : "";
        i = k;
        if (bad) {
          const next = want[got];
          snap({ upto: i, got, bad: bad.p, note: [next ? `očekivano: ${pt(next)}` : "sva četiri su nađena", `došlo: ${pt(bad.p)}`, `javlja se: ${bad.n} ${plural(bad.n, "put", "puta", "puta")}`], hl: [".filter(|same| same.len() % 2 == 1)"], say: `${pre}${pt(bad.p)} se javlja ${bad.n} ${plural(bad.n, "put", "puta", "puta")}, dakle neparno. ${next ? `Sledeće neparno teme je moralo da bude ${pt(next)}.` : "A sva četiri ugla su već prošla."} Oko te tačke pokrivenost nije svuda ista kao u ispravnom slaganju.` });
          snap({ upto: i, got, bad: bad.p, done: true, answer: false, note: ["odgovor: ne", `teme viška: ${pt(bad.p)}`], hl: ["odd.eq([point(l, b), point(l, t), point(r, b), point(r, t)])"], say: `${code("eq")} staje na prvoj razlici. Odgovor je <b>ne</b>. Površina se slagala, a temena ne: negde je preklapanje, a negde isto tolika rupa.` });
          return f;
        }
        snap({ upto: i, got, x, note: [`x = ${sg(x)}`, `neparnih do sada: ${got}`], hl: hits.length ? ["odd.eq([point(l, b), point(l, t), point(r, b), point(r, t)])"] : [".chunk_by(|p, q| p == q)"], say: `${pre}${hits.length ? `${plural(hits.length, "Neparno je", "Neparna su", "Neparna su")} ${hits.map(pt).join(" i ")}, i to ${plural(hits.length, "je baš sledeći očekivani ugao", "su baš očekivani uglovi", "su baš očekivani uglovi")}.` : ""}${evenText}` });
      }
      if (got === 4) snap({ upto: i, got, done: true, answer: true, note: ["odgovor: da", "površina: slaže se", "neparna: četiri ugla"], hl: ["pub fn is_rectangle_cover"], say: "Neparna su bila baš četiri ugla, i nijedno više. Zato je svako mesto pokriveno bar jednom, a zbog površine ne više od jednom. Odgovor je <b>da</b>." });
      else snap({ upto: i, got, done: true, answer: false, note: ["odgovor: ne", `nedostaje ugao ${pt(want[got])}`], hl: ["odd.eq([point(l, b), point(l, t), point(r, b), point(r, t)])"], say: `Temena su potrošena, a ugao ${pt(want[got])} nije nađen među neparnim. Odgovor je <b>ne</b>.` });
      return f;
    },
    draw(f, { a }) {
      const all = corners(a), want = four(hull(a)), good = (p) => want.slice(0, f.got).some((q) => same(p, q));
      const state = (c, i) => (f.bad && same(c.p, f.bad) ? "compare" : i >= f.upto ? "idle" : good(c.p) ? "found" : "seen");
      return [...plane(a, { outer: f.outer ? "active" : "ghost", look: () => (f.done && f.answer ? "found" : "idle") }), ...all.map((c, i) => dot(c.p, state(c, i))), ...notes(f.note),
        label("wl", PX, 186, "neparna moraju redom da budu:"), ...want.map((p, i) => mark.cell("w" + i, PX + (i % 2) * 124, 200 + Math.floor(i / 2) * 44, 116, 36, pt(p), { size: 15, state: i < f.got ? "found" : f.done && !f.answer && i === f.got && f.upto ? "compare" : "ghost" }))];
    },
    article: [
      ["Ideja", `<p>Kad se pločice slože kako treba, u svakoj unutrašnjoj tački se temena sretnu po dva ili po četiri, a sama ostanu samo četiri spoljna ugla. Rešenje proverava baš to, i uz to površinu. Dokaz da je to dovoljno je u sceni <a href="#zadatak">Zadatak</a>.</p>`],
      ["Šta koja provera donosi", `
        <table><thead><tr><th>ulaz</th><th>površina</th><th>temena</th></tr></thead><tbody>
        <tr><td>preklapanje i isto tolika rupa</td><td>prolazi</td><td>odbija</td></tr>
        <tr><td>isti pravougaonik tri puta</td><td>odbija</td><td>prolazi</td></tr>
        <tr><td>jedan preko sredine ispravnog slaganja, naveden dvaput</td><td>odbija</td><td>prolazi</td></tr>
        <tr><td>samo rupa u sredini</td><td>odbija</td><td>odbija</td></tr></tbody></table>
        <p>Pokriveno neparan broj puta znači bar jednom, pa temena isključuju rupu. Višak isključuje tek površina.</p>`],
      ["Zašto se uređuje, a ne pamti u skupu", `<p>Uobičajeno rešenje drži ${concept("hashset", "HashSet")}: teme koga nema se doda, a ono koje je tu se izbriše. Na kraju ostanu neparna. Isti račun, očekivano O(n). U merenju je bilo oko dva puta sporije, jer svako teme traži dva računanja heša i skok u memoriji. Uređivanje običnih brojeva ide redom kroz jedan niz.</p>`],
      ["Teme kao jedan broj", `<p>${code("(x << 32) + y")} razlikuje svaka dva temena: y je po veličini manje od 2<sup>31</sup>, pa ne može da nadoknadi razliku u x. Redosled je po x, pa po y, i sa negativnim koordinatama. Zato i očekivana četiri ugla mogu da se napišu redom: levi donji, levi gornji, desni donji, desni gornji. Vidi ${concept("pakovanje-u-bite", "Pakovanje u bite")}.</p>`],
      ["Zamke", `<ul><li><b>Samo prebrojati neparna.</b> Mogu da budu četiri, a pogrešna. Zato se poredi i koja su.</li><li><b>Površina u ${code("i32")}.</b> Uzmi najveći dozvoljen kvadrat i preko njega dva ista kvadrata stranice 65.536. Višak je 2 · 2<sup>32</sup>, a 32 bita taj višak ne vide. Temena dva ista se ponište, pa bi obe provere pogrešno prošle.</li><li><b>„Neparno“ nije „jednom“.</b> Dokaz traži samo parnost, pa ugao koji se javi tri puta ne mora posebno da se odbija. To uradi površina.</li></ul>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje 4n brojeva, sve ostalo je O(n). <b>Memorija, O(n)</b>: 32 bajta po pravougaoniku, za 20.000 oko 640 KB. Kad se površina ne slaže, uređivanja nema i vreme je O(n).</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("chunk-by", "chunk_by")} vraća isečke jednakih, a dužina isečka je koliko puta se teme javlja.</li><li>${code("odd.eq([...])")} poredi dva niza član po član i traži i istu dužinu. Neparna se ne skupljaju u ${code("Vec")}, i stane se na prvoj razlici.</li><li>Teme je ${code("i64")}, pa radi i za negativno x: pomeranje ulevo tu množi sa 2<sup>32</sup> i čuva znak.</li></ul>`],
    ],
  };

  LC.start({
    number: 391, title: "Perfect Rectangle", difficulty: "Teško", url: "https://leetcode.com/problems/perfect-rectangle/", strict: true,
    meta: {
      date: "2026-12-30",
      card: "tacno-pokrivanje",
      summary: "Da li dati pravougaonici zajedno tačno popunjavaju jedan pravougaonik, bez rupe i bez preklapanja.",
      topics: ["Array", "Intervals", "Math", "Sorting"],
      techniques: ["Bit packing", "Brute force", "Parity", "Sorting", "Sweep line"],
      structures: ["BTreeMap", "Vec"],
      rust: ["any and all", "chunk_by", "extend", "i64::from", "is_some_and and is_none_or", "with_capacity"],
    },
    input: {
      fields: [{ id: "a", label: "pravougaonici x1 y1 x2 y2", size: 56 }],
      presets: [
        { label: "Preklapanje i rupa se ponište", values: { a: "-5 -2 -3 0; -5 0 -3 2; -3 -2 0 2; 0 0 2 2; 3 -2 5 2; -1 -2 3 0" } },
        { label: "LeetCode 1, spušten za 1", values: { a: "1 0 3 2; 3 0 4 1; 3 1 4 3; 1 2 2 3; 2 2 3 3" } },
        { label: "LeetCode 2: pukotina, spušten za 1", values: { a: "1 0 2 2; 1 2 2 3; 3 0 4 1; 3 1 4 3" } },
        { label: "LeetCode 3: preklapanje, spušten za 1", values: { a: "1 0 3 2; 3 0 4 1; 1 2 2 3; 2 1 4 3" } },
        { label: "Isti pravougaonik tri puta", values: { a: "-2 -1 2 2; -2 -1 2 2; -2 -1 2 2" } },
        { label: "Četiri pogrešna temena", values: { a: "0 0 1 1; 2 0 3 1; 2 0 3 1" } },
        { label: "Vrtlog", values: { a: "-3 -3 1 -1; 1 -3 3 1; -1 1 3 3; -3 -1 -1 3; -1 -1 1 1" } },
        { label: "Jedan pravougaonik", values: { a: "-4 -1 3 2" } },
      ],
      parse(q) {
        const a = q.a.replace(/−/g, "-").split(";").map((s) => s.trim()).filter(Boolean).map((s) => s.split(/[\s,]+/).map(Number));
        if (!a.length || a.length > MAX_N) throw new Error(`Za prikaz treba od 1 do ${MAX_N} pravougaonika, razdvojenih tačkom i zarezom.`);
        for (const r of a) {
          if (r.length !== 4 || r.some((v) => !Number.isInteger(v))) throw new Error("Svaki pravougaonik su četiri cela broja: x1 y1 x2 y2.");
          if (r[0] >= r[2] || r[1] >= r[3]) throw new Error("Mora da bude x1 < x2 i y1 < y2.");
          if (r[0] < -MAX_X || r[2] > MAX_X || r[1] < -MAX_Y || r[3] > MAX_Y) throw new Error(`Za prikaz je x od −${MAX_X} do ${MAX_X}, a y od −${MAX_Y} do ${MAX_Y}.`);
        }
        return { a: a.map((r) => r.map((v) => v || 0)) };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), span = (m) => { const p = pick(2 * m) - m; return [p, p + 1 + pick(m - p)]; };
        const [l, r] = span(MAX_X), [b, t] = span(MAX_Y), n = 1 + pick(MAX_N - 1), a = [[l, b, r, t]];
        for (let tries = 0; tries < 60 && a.length < n; tries++) {
          const i = pick(a.length), k = pick(2), q = a[i];
          if (q[k + 2] - q[k] < 2) continue;
          const at = q[k] + 1 + pick(q[k + 2] - q[k] - 1), second = [...q];
          q[k + 2] = at; second[k] = at; a.push(second);
        }
        for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
        const kind = pick(5), at = pick(a.length);
        if (kind === 1) a[at] = [...a[pick(a.length)]];
        if (kind === 2) { const [x, u] = span(MAX_X), [y, v] = span(MAX_Y); a[at] = [x, y, u, v]; }
        if (kind === 3) a.push([...a[at]]);
        return { a };
      },
      /** Nezavisno od scena: svako jedinično polje obuhvata je pokriveno tačno jednom. */
      valid: ({ a }, ans) => ans === cells(a).every((c) => c[2] === 1),
    },
    scenes: [task, pairs, sweep, parity],
    compare: {
      nLabel: "broj pravougaonika", race: [4, 20, 100, 1024],
      layouts: [["cuts", "slučajno isečen"], ["grid", "mreža"], ["strips", "trake preko cele širine"], ["cancel", "mreža sa zamenjenim poljem"]],
      benchNote: "Medijana 11 merenja (svaki par od 10.000 naviše: 3), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji, izmešan ulaz, a njegovo oslobađanje je u vremenu. U prva tri rasporeda je odgovor „da“, i to je najgori slučaj za rešenje „svaki par“. Kod traka linija drži svih n odsečaka odjednom. U četvrtom je jedno polje mreže zamenjeno kopijom drugog, pa se površina slaže, a odgovor je „ne“.",
      verdictTitle: "Izabrano: površina i temena",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 20000, kinds = { cuts: "slučajno isečen", grid: "mreža", strips: "trake", cancel: "zamenjeno polje" }, names = { every_pair: "svaki par", sweep_line: "pokretna linija" };
        const c = at("cuts", N), s = at("strips", N), e = at("cancel", N), few = at("cuts", 4);
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.corners * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(r.n)}: ${t(r[k])} prema ${t(r.corners)}`)));
        return `<p>O(n log n) vremena, u jednom uređivanju običnih brojeva. Za ${num(N)} slučajno isečenih pravougaonika mu treba ${t(c.corners)}.</p>
        <ul><li><b>Zašto ne pokretna linija:</b> ista složenost, a ${x(c.sweep_line, c.corners)} puta sporije na slučajno isečenom, ${x(s.sweep_line, s.corners)} puta na trakama. I kad stane na prvoj grešci, ${t(e.sweep_line)} prema ${t(e.corners)}. Pravi je izbor kad treba reći i <b>gde</b> je greška.</li>
        <li><b>Zašto ne svaki par:</b> za ${num(N)} pravougaonika ${t(c.every_pair)}, dakle ${x(c.every_pair, c.corners)} puta sporije.</li>
        <li><b>Zašto ne skup temena:</b> isti račun preko heš skupa traje ${t(c.corner_set)}, ${x(c.corner_set, c.corners)} puta duže, iako je očekivano O(n).</li>
        <li><b>Da li bi pomoglo uređivanje bez poređenja:</b> koordinate su ograničene, pa može i radiks u tri prolaza, O(n). Za ${num(N)} traje ${t(c.radix)}, a za četiri pravougaonika ${t(few.radix)} umesto ${t(few.corners)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Za svega nekoliko pravougaonika je najbrže uporediti ih sve, jer nema šta da se zauzme ni uredi.</li></ul>`;
      },
      article: [
        ["Tri načina da se isključi greška", `
          <table><thead><tr><th>rešenje</th><th>rupa</th><th>preklapanje</th><th>kaže gde</th></tr></thead><tbody>
          <tr><td>svaki par</td><td>površina</td><td>poređenje svakog para</td><td>koja dva se preklapaju</td></tr>
          <tr><td>pokretna linija</td><td>visina na svakoj stanici</td><td>jedan sused u uređenoj mapi</td><td>x i odsečak</td></tr>
          <tr><td>površina i temena</td><td>neparna temena</td><td>površina</td><td>ne</td></tr></tbody></table>
          <p>Kod prvog i trećeg su uloge zamenjene. Svaki par direktno isključuje preklapanje, pa površina isključi rupu. Temena isključe rupu, pa površina isključi preklapanje.</p>`],
        ["Kako izabrati u praksi", `
          <ul><li><b>Samo da ili ne:</b> površina i temena.</li>
          <li><b>Čovek treba da ispravi podatke:</b> pokretna linija. „Tabela cena nije potpuna“ nije korisna poruka, a „od 10. marta za količine od 50 do 100 cene nema“ jeste.</li>
          <li><b>Nekoliko pravougaonika:</b> svaki par, bez ikakve strukture.</li>
          <li><b>Samo jedna osa</b> (smene u danu, razredi po iznosu): nema temena ni linije. Uredi po početku i proveri da svaki počinje tačno gde se prethodni završio.</li></ul>`],
        ["Srodni zadaci", `
          <p>Ista linija, ali sa pitanjem koja je zgrada najviša: ${problem("0218", "the_skyline_problem", "skup", "The Skyline Problem")}. Preklapanje dva pravougaonika je ${problem("0223", "rectangle_area", "presek", "Rectangle Area")}. Provera da li svaka tačka ima svoj par, opet uređivanjem umesto heš skupa, je ${problem("0356", "line_reflection", "uredjivanje", "Line Reflection")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Heš skup temena.</b> Ista ideja kao izabrano rešenje, samo druga struktura. Izmeren je i naveden iznad.</li>
          <li><b>Parnost kroz XOR.</b> Kad bi se svakom temenu dodelio slučajan broj od 64 bita, XOR svih bi bio jedan broj, bez ikakve memorije. Greši sa neznatnom verovatnoćom, ali greši, a zadatak traži tačan odgovor. Vidi ${concept("xor", "XOR")}.</li>
          <li><b>Bojenje polja.</b> Do 40 milijardi mesta. Ovde služi samo da na malim koordinatama proveri ostala rešenja.</li>
          <li><b>Sažimanje koordinata.</b> Mreža između ivica ima do 40.000 · 40.000 polja, i dalje previše. Za nekoliko desetina pravougaonika je dobra, kao u zadatku ${problem("0223", "rectangle_area", "polja", "Rectangle Area")}.</li></ul>`],
      ],
    },
  });
})();
