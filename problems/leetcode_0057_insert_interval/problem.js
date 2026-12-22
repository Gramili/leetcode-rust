// Insert Interval: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const TOP = 18; // najveći broj na osi
  const code = (t) => `<code>${t}</code>`;
  const show = (a) => code(`[${a[0]}, ${a[1]}]`);
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const count = (n, a, b, c) => `${n} ${plural(n, a, b, c)}`;
  const acc = (n) => count(n, "interval", "intervala", "intervala");
  const join = (a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];

  /** Nezavisna provera: oboji osu u polovinama, pa pročitaj obojene delove. */
  function paintAxis(intervals) {
    const on = Array(2 * TOP + 3).fill(false), out = [];
    for (const [s, e] of intervals) for (let x = 2 * s; x <= 2 * e; x++) on[x] = true;
    for (let x = 0, from = -1; x < on.length; x++) {
      if (on[x] && from < 0) from = x;
      if (!on[x] && from >= 0) { out.push([from / 2, (x - 1) / 2]); from = -1; }
    }
    return out;
  }

  // ---------- crtanje ----------
  const U = 37, LEFT = 44, LIST = 66, NEW = 124, AXIS = 180, OUT = 222, HEIGHT = 272;
  const X = (v) => LEFT + v * U;
  const label = (a) => (a[0] === a[1] ? `${a[0]}` : `${a[0]}–${a[1]}`);
  /** Traka od početka do kraja; tačka dobije najmanju vidljivu širinu. */
  const span = (a) => { const w = Math.max((a[1] - a[0]) * U, 10); return { x: (X(a[0]) + X(a[1])) / 2 - w / 2, w }; };
  const bar = (key, a, y, state) => { const { x, w } = span(a); return mark.cell(key, x, y, w, 24, "", { size: 14, state, sub: label(a) }); };
  const side = (key, y, text) => mark.text(key, X(0) - 14, y, text, { cls: "label", size: 13 });
  function axis() {
    const o = [mark.link("axis", X(0) - 14, AXIS, X(TOP) + 14, AXIS)];
    for (let v = 0; v <= TOP; v++) o.push(mark.text("t" + v, X(v), AXIS + 17, String(v), { anchor: "middle", cls: "label", size: 13 }));
    return o;
  }
  /** Sredina mesta k u spisku; mesto iza poslednjeg je malo desno od njega. */
  const spot = (list, k) => (k < list.length ? (X(list[k][0]) + X(list[k][1])) / 2 : list.length ? Math.min(X(list.at(-1)[1]) + 22, W - 20) : X(0));
  /**
   * Gore je spisak, ispod njega nov interval (koji se možda već proširio),
   * a ispod ose rezultat. `out` je spisak {id, at}.
   */
  function board(f, { intervals }) {
    const now = f.now, o = [...axis()];
    if (f.count) o.push(mark.text("count", X(0) - 14, 20, f.count, { cls: "label", size: 14 }));
    if (f.text) o.push(mark.text("formula", W / 2 + 20, 20, f.text, { anchor: "middle", cls: "strong", size: 17 }));
    intervals.forEach((a, i) => o.push(bar("iv" + i, a, LIST, f.done ? "seen" : (f.mark && f.mark[i]) || "idle")));
    if (now) o.push(bar("new", now, NEW, f.done ? "seen" : f.newState || "active"));
    if (f.out) { o.push(side("ol", OUT - 6, f.outName || "result")); f.out.forEach((g) => o.push(bar("out" + g.id, g.at, OUT, f.done ? "found" : g.state || "seen"))); }
    if (f.from != null && f.from === f.to) o.push(mark.pointer("from", spot(intervals, f.from), LIST - 6, "from = to", { down: true }));
    else {
      if (f.from != null) o.push(mark.pointer("from", spot(intervals, f.from), LIST - 6, "from", { down: true }));
      if (f.to != null) o.push(mark.pointer("to", spot(intervals, f.to), LIST - 6, "to", { down: true }));
    }
    return o;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: HEIGHT, fromLeft: true,
    lead: "Intervali su <b>već poređani i razdvojeni</b>. Ubaci nov tako da to ostane tačno: sve što dodiruje treba da se spoji sa njim.",
    frames({ intervals, fresh }) {
      const out = paintAxis([...intervals, fresh]), touched = intervals.map((a) => a[1] >= fresh[0] && a[0] <= fresh[1]), k = touched.filter(Boolean).length;
      const f = [{ now: fresh, say: intervals.length ? `Gore je dati spisak, poređan s leva nadesno. Nijedna dva se ne dodiruju. Ispod njega je nov interval, ${show(fresh)}.` : `Dati spisak je prazan, i to je dozvoljeno. Nov interval je ${show(fresh)}.` }];
      f.push({ now: fresh, mark: Object.fromEntries(touched.map((t, i) => [i, t ? "found" : "idle"])), say: k ? `Nov dodiruje ${acc(k)}. Oni su uvek jedan do drugog, jer je spisak poređan. Svi ostali su ili celi levo ili celi desno, i neće se promeniti.` : "Nov ne dodiruje nijedan, pa se samo stavi na svoje mesto. I ovaj slučaj mora da radi, a lako se zaboravi." });
      f.push({ now: fresh, out: out.map((at, id) => ({ id, at })), done: true, answer: out, say: `Rezultat ima ${acc(out.length)}: ${out.map(show).join(", ")}. Opet su poređani i razdvojeni.` });
      return f;
    },
    draw: board,
    article: [
      ["Zadatak svojim rečima", `
        <p>Imaš uredan spisak zauzetih termina: poređani su po vremenu i nijedna dva se ne dodiruju. Stiže još jedan. Treba ga dodati tako da spisak ostane isto tako uredan.</p>
        <p>To je nastavak zadatka <a href="../leetcode_0056_merge_intervals/index.html">Merge Intervals</a>. Tamo je ulaz bio izmešan, i najveći deo posla je bilo uređivanje. Ovde je to već urađeno, pa je pitanje koliko se od toga može iskoristiti.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Od 0 do 10.000 intervala.</b> Prazan spisak je dozvoljen. Tada je rezultat samo nov interval.</li>
        <li><b>Spisak je poređan po početku i nema preklapanja.</b> Iz toga sledi još nešto: i <b>krajevi</b> su poređani. Drugo i treće rešenje počivaju na tome.</li>
        <li><b>Granice su od 0 do 100.000</b>, a početak nije veći od kraja.</li>
        <li><b>Dodir spaja</b>, kao i u prethodnom zadatku: <code>[1, 3]</code> i <code>[3, 5]</code> postaju <code>[1, 5]</code>.</li></ul>`],
      ["Tri dela", `
        <p>Nov interval deli spisak na tri dela, uvek ovim redom:</p>
        <pre>levi:     kraj &lt; početak novog       ostaju isti
srednji:  dodiruju nov                spajaju se u jedan
desni:    početak &gt; kraj novog       ostaju isti</pre>
        <p>Bilo koji od njih može da bude prazan. Kad je prazan srednji, nov interval se samo umeće. Sva rešenja na neki način nalaze granice ova tri dela.</p>`],
    ],
  };

  // ---------- 1. dodaj pa sortiraj ----------
  const append = {
    id: "dodaj_sortiraj", tab: "1. Dodaj, pa spoji sve", name: "Dodaj, pa spoji sve", file: "append_merge", title: "Svedi na prethodni zadatak", height: HEIGHT, fromLeft: true,
    time: "O(n log n)", space: "O(n)",
    lead: "Nov interval se doda na kraj, pa se ceo spisak sortira i spoji kao u zadatku 56. Ispravno je, ali ne koristi to što je spisak već uređen.",
    pro: "Nema šta da se pogreši ako već imaš rešenje zadatka 56", con: "Sortira i ponovo poredi sve, iako se menja samo nekoliko susednih",
    why: [["Prednost", "Jedan red više od zadatka koji je već rešen."], ["Mana", "Najvrednija informacija u ulazu se ne koristi."]],
    frames({ intervals, fresh }) {
      const n = intervals.length, f = [], all = [...intervals, fresh], order = all.map((_, i) => i).sort((a, b) => all[a][0] - all[b][0]);
      const out = [];
      let asked = 0;
      f.push({ now: fresh, count: `intervala: ${n + 1}`, hl: ["intervals.push(new_interval);"], say: `Nov interval ${show(fresh)} ide na kraj. Spisak ih sada ima ${n + 1}, i samo poslednji možda nije na svom mestu.` });
      f.push({ now: fresh, count: `intervala: ${n + 1}`, hl: ["intervals.sort_unstable_by_key(|it| it[0]);"], say: `Posle sortiranja je nov na mestu ${order.indexOf(n)}. Na slici se ništa ne pomera, jer osa već pokazuje redosled.` });
      let first = true, saidJoin = false, saidGap = false;
      order.forEach((i) => {
        const a = all[i], last = out.at(-1), mk = Object.fromEntries(intervals.map((_, k) => [k, k === i ? "active" : order.indexOf(k) < order.indexOf(i) ? "dim" : "idle"]));
        const base = { now: fresh, mark: mk, newState: i === n ? "active" : order.indexOf(n) < order.indexOf(i) ? "dim" : "idle" };
        const snap = (o) => f.push({ ...base, out: out.map((g) => ({ ...g })), outName: "merged", count: `poređenja: ${asked}`, ...o });
        if (last) asked++;
        if (last && a[0] <= last.at[1]) {
          const old = last.at;
          last.at = join(old, a);
          snap({ text: `${a[0]} ≤ ${old[1]} ?  da`, out: out.map((g) => ({ ...g, state: g === last ? "found" : "seen" })), hl: ["Some(group) if it[0] <= group[1] => group[1] = group[1].max(it[1]),"], say: `${show(a)} počinje na ${a[0]}, a poslednji spojen traje do ${old[1]}. ${last.at[1] > old[1] ? `Kraj se pomera na ${last.at[1]}.` : `Kraj ostaje ${old[1]}.`}${saidJoin ? "" : " Uzima se veći od dva kraja."}` });
          saidJoin = true;
        } else {
          out.push({ id: out.length, at: [...a] });
          snap({ text: last ? `${a[0]} ≤ ${last.at[1]} ?  ne` : "", out: out.map((g, k) => ({ ...g, state: k === out.length - 1 ? "found" : "seen" })), hl: ["_ => merged.push(it),"], say: first ? `${show(a)} je prvi.` : `${show(a)} počinje posle ${last.at[1]}, pa ide zasebno.${saidGap || order.indexOf(n) < order.indexOf(i) || i === n ? "" : " Ovo poređenje je suvišno: da su dva data intervala razdvojena, znalo se od početka."}` });
          if (!first && i !== n && order.indexOf(n) > order.indexOf(i)) saidGap = true;
        }
        first = false;
      });
      f.push({ now: fresh, done: true, outName: "merged", out: out.map((g) => ({ ...g })), count: "gotovo", answer: out.map((g) => g.at), hl: ["_ => merged.push(it),"], say: `Rezultat ima ${acc(out.length)}. Sortirani su i upoređeni svi, a promenila se samo okolina novog.` });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Zadatak 56 ume da spoji bilo kakav spisak. Zato je dovoljno da se nov interval doda na kraj i sve preda njemu. Svođenje na već rešen zadatak je uvek dobar prvi korak: odmah postoji ispravno rešenje, i sa njim mogu da se porede brža.</p>`],
      ["Šta se baca", `
        <p>Pre dodavanja je spisak bio savršeno uređen. Na pogrešnom mestu je najviše jedan element, a sortiranje to ne zna. Ono ume da prepozna niz koji je <b>ceo</b> uređen, ali je ovde poslednji uglavnom manji od prethodnih, pa kreće od početka.</p>
        <p>Isto je i sa spajanjem: proverava svaka dva suseda, iako za stare susede odgovor znamo unapred.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog sortiranja. Za 10.000 intervala to je oko 130.000 poređenja, da bi se jedan stavio na svoje mesto.</p>
        <p><b>Memorija, O(n)</b> za nov niz spojenih.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/last-mut.html">last_mut</a> daje poslednji spojen interval, i on sme da se menja. Vraća <code>None</code> dok je niz prazan, pa prvi interval ne traži poseban slučaj.</li>
        <li><code>for it in intervals</code> uzima intervale u vlasništvo, pa se u rezultat sele, a ne kopiraju.</li>
        <li>Sve je u istoj funkciji, jer LeetCode prima samo nju.</li></ul>`],
    ],
  };

  // ---------- 2. tri dela ----------
  const three = {
    id: "tri_dela", tab: "2. Tri dela", name: "Tri dela", file: "three_parts", title: "Levi, pa spojeni, pa desni", height: HEIGHT, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Jedan prolaz kroz spisak. Levi se prepišu, srednji se utope u nov interval, a desni se prepišu iza njega.",
    pro: "Linearno, bez sortiranja, i čita se kao opis zadatka", con: "Prepisuje i one koji se ne menjaju, a takvih je obično najviše",
    why: [["Prednost", "Ulaz može da stiže deo po deo; nikad se ne gleda unazad."], ["Ključ", "Nov se upiše tek kad se zna da više nikog ne dodiruje."]],
    frames({ intervals, fresh }) {
      const n = intervals.length, f = [], out = [];
      let now = [...fresh], i = 0, read = 0;
      const snap = (o) => f.push({ now: [...now], out: out.map((g) => ({ ...g })), count: `pogledano: ${read}`, mark: Object.fromEntries(intervals.map((_, k) => [k, k < i ? "dim" : k === i ? "active" : "idle"])), ...o });
      const LEFT_ = "while let Some(it) = rest.next_if(|it| it[1] < start) {", MID = "while let Some(it) = rest.next_if(|it| it[0] <= end) {";
      snap({ mark: {}, hl: ["let (mut start, mut end) = (new_interval[0], new_interval[1]);"], say: `Nov interval ${show(fresh)} se pamti kao <code>start</code> i <code>end</code>. Oni mogu da se menjaju, jer nov može da poraste.` });
      let said = false;
      while (i < n && intervals[i][1] < now[0]) {
        read++;
        out.push({ id: "iv" + i, at: intervals[i], state: "found" });
        snap({ text: `${intervals[i][1]} < ${now[0]} ?  da`, hl: [LEFT_, "result.push(it);"], say: `${show(intervals[i])} se završava pre ${now[0]}.${said ? " I on ostaje isti." : " Ceo je levo od novog, pa se prepisuje kakav jeste."}` });
        out.at(-1).state = "seen";
        said = true; i++;
      }
      if (i < n) { read++; snap({ text: `${intervals[i][1]} < ${now[0]} ?  ne`, hl: [LEFT_], say: `${show(intervals[i])} se ne završava pre ${now[0]}, pa je levi deo gotov. <code>next_if</code> ga nije uzeo, i sledeća petlja kreće baš od njega.` }); }
      else snap({ mark: Object.fromEntries(intervals.map((_, k) => [k, "dim"])), hl: [LEFT_], say: n ? "Više nema nikoga, dakle svi su bili levo od novog." : "Spisak je prazan, pa petlja ne uradi ništa." });
      said = false;
      while (i < n && intervals[i][0] <= now[1]) {
        const old = [...now], a = intervals[i];
        now = join(now, a);
        snap({ text: `${a[0]} ≤ ${old[1]} ?  da`, hl: ["start = start.min(it[0]);", "end = end.max(it[1]);"], say: `${show(a)} počinje najkasnije na ${old[1]}, pa dodiruje nov. ${now[0] === old[0] && now[1] === old[1] ? `Ceo je unutar njega, i ${show(now)} se ne menja.` : `Zajedno su ${show(now)}.`}${said ? "" : " Ne upisuje se još: možda dodiruje i sledeći."}` });
        said = true; i++;
        if (i < n) read++;
      }
      if (i < n) snap({ text: `${intervals[i][0]} ≤ ${now[1]} ?  ne`, hl: [MID], say: `${show(intervals[i])} počinje tek posle ${now[1]}. Srednji deo je gotov${said ? "" : ", i prazan je: nov nikoga ne dodiruje"}.` });
      out.push({ id: "new", at: [...now], state: "found" });
      snap({ newState: "dim", hl: ["result.push(vec![start, end]);"], say: `${show(now)} je konačan i ide u rezultat. Tačno jednom, i kad je spojio više njih i kad nije nijedan.` });
      out.at(-1).state = "seen";
      const right = n - i;
      for (; i < n; i++) out.push({ id: "iv" + i, at: intervals[i], state: "found" });
      snap({ newState: "dim", hl: ["result.extend(rest);"], say: right ? `Preostalo je još desnih: ${right}. Prepisuju se bez poređenja, jer svi počinju posle novog.` : "Desnih nema, pa <code>extend</code> ne dodaje ništa." });
      snap({ done: true, count: "gotovo", answer: out.map((g) => g.at), hl: ["result.extend(rest);"], say: `Rezultat ima ${acc(out.length)}. Svaki je pogledan najviše jednom, ali je svaki i prepisan.` });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Spisak se sastoji od levih, srednjih i desnih, uvek tim redom. Zato su dovoljne tri petlje jedna za drugom, koje zajedno prođu kroz spisak jednom.</p>
        <p>Nov interval se pamti u dva broja. Dok traje srednji deo, oni rastu. Tek kad naiđe prvi koji počinje posle <code>end</code>, zna se da je rast završen, i tada se upisuje.</p>`],
      ["Zašto je tačno", `
        <p>Krajevi u spisku rastu. Ako se neki interval ne završava pre novog, ne završava se ni nijedan posle njega, pa iza prve petlje nema više levih. Isto važi za početke i kraj druge petlje: kad jedan počinje posle <code>end</code>, počinju i svi iza njega.</p>
        <p>Menja li se odluka jer <code>end</code> raste? Ne. Raste samo do kraja nekog datog intervala, a sledeći dati počinje strogo posle tog kraja, jer su bili razdvojeni.</p>`],
      ["Zamke", `
        <ul><li><b>Nov koji ide na kraj.</b> U obliku sa jednom petljom i oznakom „već upisan“ lako se zaboravi upis posle petlje. Ovde se upisuje na jednom mestu, pa tog slučaja nema.</li>
        <li><b>Prazan spisak.</b> Obe petlje se preskoče, i ostaje samo upis novog.</li>
        <li><b>Poređenje sa starim krajem.</b> Druga petlja mora da gleda <code>end</code> koji raste. Ovde bi radila i sa početnim krajem, ali samo zato što su dati razdvojeni.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: svaki interval se jednom pogleda ili jednom preseli. <b>Memorija, O(n)</b> za nov niz. Sele se samo zaglavlja vektora, po 24 bajta, a brojevi ostaju gde su bili.</p>`],
      ["Detalji u Rustu", `
        <ul><li><a href="../../concepts/peekable.html">peekable</a> omogućava da se sledeći element pogleda, a ne potroši. <code>next_if</code> ga uzme samo ako ispunjava uslov. Običan iterator bi prvi interval koji ne odgovara već izvadio, pa bi morao posebno da se pamti.</li>
        <li><a href="../../concepts/while-let.html">while let</a> ponavlja petlju dok <code>next_if</code> vraća <code>Some</code>.</li>
        <li><code>result.extend(rest)</code> preuzima sve što je ostalo, uključujući i onaj koji je samo pogledan.</li>
        <li><code>with_capacity(n + 1)</code>: rezultat ne može da ima više od toga, pa se memorija traži jednom.</li></ul>`],
    ],
  };

  // ---------- 3. dve pretrage ----------
  const two = {
    id: "dve_pretrage", tab: "3. Dve pretrage", name: "Dve pretrage", file: "two_searches", title: "Nađi granice srednjeg dela, pa ga zameni", height: HEIGHT, fromLeft: true, best: true, technique: ["Binary search"],
    time: "O(n)", space: "O(1)",
    lead: "I krajevi i počeci su poređani, pa se obe granice srednjeg dela nalaze polovljenjem. Zatim se ceo taj deo zameni jednim intervalom.",
    pro: "Pogleda samo tridesetak intervala od 10.000, i menja spisak u mestu", con: "Kad ništa ne spaja na samom početku, svi ostali se pomeraju za jedno mesto",
    why: [["Zašto je izabrano", "Radi samo na delu koji se menja; od dužeg spiska se skoro ništa ne čita."], ["Ključ", "Od svih koji se spajaju bitni su samo prvi i poslednji."]],
    frames({ intervals, fresh }) {
      const n = intervals.length, f = [];
      let now = [...fresh], read = 0;
      const snap = (o) => f.push({ now: [...now], count: `pogledano: ${read}`, ...o });
      const C1 = "let from = intervals.partition_point(|it| it[1] < new_interval[0]);", C2 = "let to = intervals.partition_point(|it| it[0] <= new_interval[1]);";
      /** Obično polovljenje: granica je u [lo, hi]. */
      function boundary(yes, hl, textOf, sayOf, extra) {
        let lo = 0, hi = n, first = true;
        while (lo < hi) {
          const m = (lo + hi) >> 1, ok = yes(intervals[m]);
          read++;
          snap({ ...extra, mark: Object.fromEntries(intervals.map((_, k) => [k, k === m ? "compare" : k >= lo && k < hi ? "active" : "dim"])), text: textOf(intervals[m], ok), hl: [hl], say: sayOf(intervals[m], ok, first, hi - lo === 1) });
          first = false;
          if (ok) lo = m + 1; else hi = m;
        }
        return lo;
      }
      if (!n) snap({ hl: [C1], say: "Spisak je prazan. Obe pretrage vraćaju 0, i ništa se ne čita." });
      const from = boundary((a) => a[1] < fresh[0], C1, (a, ok) => `${a[1]} < ${fresh[0]} ?  ${ok ? "da" : "ne"}`, (a, ok, first) => `${first ? `Prvo pitanje: koliko se njih završava <b>pre</b> ${fresh[0]}? Krajevi rastu, pa se može poloviti. ` : ""}${show(a)} se završava na ${a[1]}. ${ok ? "Levo je od novog, a sa njim i svi pre njega." : "Nije levo od novog, pa ni oni posle njega nisu."}`, {});
      if (n) snap({ from, mark: Object.fromEntries(intervals.map((_, k) => [k, k < from ? "dim" : "idle"])), hl: [C1], say: `Levih ima ${from}, pa je ${code(`from = ${from}`)}. ${from ? "Oni se više ne diraju." : "Nijedan nije ceo levo."}` });
      const to = boundary((a) => a[0] <= fresh[1], C2, (a, ok) => `${a[0]} ≤ ${fresh[1]} ?  ${ok ? "da" : "ne"}`, (a, ok, first) => `${first ? `Drugo pitanje: koliko ih počinje <b>najkasnije</b> na ${fresh[1]}? ` : ""}${show(a)} počinje na ${a[0]}. ${ok ? "Nije desno od novog, kao ni svi pre njega." : "Ceo je desno od novog, i svi posle njega su desno."}`, { from });
      const mid = Object.fromEntries(intervals.map((_, k) => [k, k >= from && k < to ? "found" : "dim"]));
      const k = to - from;
      if (n) snap({ from, to, mark: mid, hl: [C2], say: k ? `${code(`to = ${to}`)}. Nov dodiruju oni od mesta ${from} do ${to - 1}, dakle ${k === 1 ? "samo jedan" : `njih ${k}`}.` : `${code(`to = ${to}`)}, isto kao <code>from</code>. Između njih nema nikoga, pa nov ne dodiruje nijedan.` });
      if (k) {
        const old = now;
        now = join(join(now, intervals[from]), intervals[to - 1]);
        snap({ from, to, mark: Object.fromEntries(intervals.map((_, j) => [j, j === from || j === to - 1 ? "found" : j > from && j < to - 1 ? "seen" : "dim"])), hl: ["new_interval[0] = new_interval[0].min(intervals[from][0]);", "new_interval[1] = new_interval[1].max(intervals[to - 1][1]);"], say: `Početak je manji od ${old[0]} i ${intervals[from][0]}, a kraj veći od ${old[1]} i ${intervals[to - 1][1]}. Nov postaje ${show(now)}.${k > 2 ? " Oni u sredini se i ne čitaju: sigurno su unutra." : ""}` });
      }
      const out = [...intervals.slice(0, from), now, ...intervals.slice(to)];
      const list = out.map((at, j) => ({ id: j < from ? "iv" + j : j === from ? "new" : "iv" + (j - from - 1 + to), at, state: j === from ? "found" : "seen" }));
      const moved = n - to;
      snap({ from, to, mark: mid, out: list, outName: "intervals", hl: ["intervals.splice(from..to, [new_interval]);"], say: `${k ? `<code>splice</code> izbaci ${k === 1 ? "taj jedan" : `tih ${k}`} i na isto mesto stavi ${show(now)}.` : `Opseg je prazan, pa <code>splice</code> samo umetne ${show(now)} na mesto ${from}.`} ${!moved ? "Desno nema nikoga, pa se ništa ne pomera." : k === 1 ? "Broj mesta je isti, pa se desni ni ne pomeraju." : `Desnih ima ${moved}, i pomeraju se odjednom.`}` });
      snap({ now, mark: {}, done: true, count: "gotovo", out: list.map((g) => ({ ...g })), outName: "intervals", answer: out, hl: ["intervals.splice(from..to, [new_interval]);"], say: `Rezultat ima ${acc(out.length)}. Za 10.000 intervala bi obe pretrage zajedno pogledale tridesetak.` });
      return f;
    },
    draw: board,
    article: [
      ["Ideja", `
        <p>Od tri dela menja se samo srednji. Ako se zna gde počinje i gde se završava, levi i desni ne moraju ni da se pogledaju. Te dve granice su:</p>
        <pre>from = koliko se njih završava pre početka novog
to   = koliko ih počinje najkasnije na kraju novog

mesta 0 .. from    levi, ostaju
mesta from .. to   dodiruju nov, zamenjuju se jednim
mesta to .. n      desni, ostaju</pre>
        <p>Oba pitanja imaju oblik „prvo da, pa ne“, jer su i krajevi i počeci poređani. Za to postoji <a href="../../concepts/partition-point.html">partition_point</a>: binarna pretraga koja vraća mesto na kom odgovor prelazi sa „da“ na „ne“.</p>`],
      ["Zašto su bitna samo dva krajnja", `
        <p>Spojeni interval mora da pokrije nov i sve srednje. Najmanji početak među srednjima ima prvi, a najveći kraj ima poslednji, jer je spisak poređan. Zato se čitaju samo <code>intervals[from]</code> i <code>intervals[to - 1]</code>, makar ih između bilo i hiljadu.</p>`],
      ["Kad je srednji deo prazan", `
        <p>Tada je <code>from == to</code>. Na primer, <code>[6, 7]</code> između <code>[3, 5]</code> i <code>[10, 12]</code>: jedan se završava ranije i jedan počinje ranije, pa su obe granice 1.</p>
        <p>Uslov <code>if from &lt; to</code> je tu neophodan. Bez njega bi se čitao <code>intervals[from]</code>, koji uopšte ne dodiruje nov, ili i ne postoji. Sama zamena ne traži poseban slučaj: kad se zameni prazan opseg, to je umetanje.</p>
        <p>Da li <code>from</code> može da bude veće od <code>to</code>? Ne može. Ko se završava pre početka novog, taj i počinje pre njegovog kraja, pa je svaki levi uračunat i u <code>to</code>.</p>`],
      ["Složenost", `
        <p><b>Traženje, O(log n).</b> Za 10.000 intervala su to dve pretrage od po četrnaestak koraka.</p>
        <p><b>Zamena, O(n) u najgorem slučaju.</b> Kad se broj mesta promeni, svi desni se pomeraju. Zato je ukupno O(n), isto kao kod tri dela. Razlika je u tome šta je jedan korak: ovde se ceo desni deo preseli jednim prepisivanjem memorije, 24 bajta po intervalu, bez ijednog poređenja. A kad se spaja tačno jedan, ne pomera se ništa.</p>
        <p>Još nešto ulazi u račun: intervali koji nestaju moraju da se oslobode, jedan po jedan. Kad nov proguta pola spiska, to je najveći deo posla.</p>
        <p><b>Memorija, O(1)</b>, osim kad spisak mora da poraste za jedno mesto.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Animacija prikazuje obično polovljenje. <code>partition_point</code> u standardnoj biblioteci može da pogleda malo drugačija mesta, ali je broj koraka sličan, a rezultat isti.</li>
        <li><a href="../../concepts/splice.html">splice</a> zamenjuje opseg drugim elementima, bez obzira na to da li ih je isto. Vraća izbačene. Ovde se taj rezultat odbaci, i zamena se tada izvrši.</li>
        <li><code>[new_interval]</code> je niz od jednog elementa, i interval se u njega preseli. Nov <code>Vec</code> se zato ne pravi.</li>
        <li><code>mut intervals</code> znači da funkcija menja ono što je dobila. Pozivalac je spisak predao, pa to niko spolja ne vidi.</li></ul>`],
    ],
  };

  LC.start({
    number: 57, title: "Insert Interval", difficulty: "Srednje", url: "https://leetcode.com/problems/insert-interval/",
    meta: {
      date: "2026-12-13",
      card: "spajanje-opsega",
      summary: "Ubaci interval u uređen spisak razdvojenih i spoji sve što dodiruje.",
      topics: ["Intervals", "Array"],
      techniques: ["Binary search", "In-place modification", "Sorting"],
      structures: ["Vec"],
      rust: ["partition_point", "splice", "peekable", "last_mut", "while let", "match guards", "with_capacity"],
    },
    input: {
      fields: [{ id: "intervals", label: "intervals", size: 32 }, { id: "fresh", label: "newInterval", size: 6 }],
      presets: [
        { label: "LeetCode 2: spaja tri", values: { intervals: "1-2, 3-5, 6-7, 8-10, 12-16", fresh: "4-8" } },
        { label: "LeetCode 1", values: { intervals: "1-3, 6-9", fresh: "2-5" } },
        { label: "Ne dodiruje nikoga", values: { intervals: "1-2, 4-5, 10-12, 15-16", fresh: "7-8" } },
        { label: "Pre svih", values: { intervals: "4-5, 7-9, 12-14", fresh: "0-2" } },
        { label: "Posle svih, dodir", values: { intervals: "1-3, 6-9, 11-13", fresh: "13-17" } },
        { label: "Unutar postojećeg", values: { intervals: "0-1, 3-11, 14-15", fresh: "5-8" } },
        { label: "Prazan spisak", values: { intervals: "", fresh: "5-7" } },
      ],
      parse(v) {
        const read = (text, name) => {
          if (!/^[\d\s,;[\]()–-]*$/.test(text)) throw new Error(`${name}: piši kao 1-3, 6-9 ili [1,3],[6,9], bez negativnih brojeva.`);
          const x = (text.match(/\d+/g) || []).map(Number);
          if (x.length % 2) throw new Error(`${name}: svaki interval ima početak i kraj.`);
          if (x.some((t) => t > TOP)) throw new Error(`${name}: za prikaz brojevi treba da budu od 0 do ${TOP}.`);
          const out = Array.from({ length: x.length / 2 }, (_, k) => [x[2 * k], x[2 * k + 1]]), bad = out.find(([a, b]) => a > b);
          if (bad) throw new Error(`${name}: početak ne sme da bude veći od kraja (${bad[0]}-${bad[1]}).`);
          return out;
        };
        const intervals = read(v.intervals, "intervals"), fresh = read(v.fresh, "newInterval");
        if (fresh.length !== 1) throw new Error("newInterval: treba tačno jedan interval.");
        if (intervals.some((a, i) => i && a[0] <= intervals[i - 1][1])) throw new Error("intervals: moraju da budu poređani i razdvojeni.");
        return { intervals, fresh: fresh[0] };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), intervals = [];
        for (let x = r(4); x <= TOP && intervals.length < 7; x += 1 + r(4)) { const e = Math.min(TOP, x + r(4)); if (r(5)) intervals.push([x, e]); x = e; }
        const s = r(TOP + 1);
        return { intervals, fresh: [s, Math.min(TOP, s + r(9))] };
      },
      valid: ({ intervals, fresh }, ans) => JSON.stringify(ans) === JSON.stringify(paintAxis([...intervals, fresh])),
    },
    scenes: [task, append, three, two],
    compare: {
      nLabel: "broj intervala u spisku",
      layouts: [["short", "kratak nov interval"], ["long", "nov proguta pola spiska"], ["first", "nov dolazi pre svih"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako merenje je u posebnom procesu i prolazi kroz više različitih spiskova. Granice su od 0 do 100.000, najviše što zadatak dozvoljava. Oslobađanje intervala koji nestanu se meri, jer ga radi samo rešenje. Oslobađanje rezultata se ne meri.",
      verdictTitle: "Izabrano: dve pretrage",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const t = (ns) => (ns < 1e3 ? `${round(ns)} ns` : ns < 1e6 ? `${round(ns / 1e3)} µs` : `${round(ns / 1e6)} ms`), x = (r, f) => round(r[f] / r.two_searches);
        const s = at("short", 10000), l = at("long", 10000), p = at("first", 10000), names = { short: "kratak nov", long: "nov proguta pola", first: "nov pre svih" };
        const lost = Object.entries(bench).flatMap(([k, rows]) => rows.filter((r) => r.two_searches > r.three_parts * 1.05).map((r) => `za ${num(r.n)} (${names[k]}) ${t(r.two_searches)} prema ${t(r.three_parts)}`));
        return `<p>Gleda samo onaj deo spiska koji se menja. Za 10.000 intervala, najviše što zadatak dozvoljava, kratak nov interval se ubaci za ${t(s.two_searches)}, a ne traži se ni nov niz.</p>
        <ul><li><b>Zašto ne tri dela:</b> ista složenost, ali svaki interval prođe kroz petlju i preseli se u nov niz. Za 10.000 je to ${x(s, "three_parts")} puta duže, a kad nov proguta pola spiska ${x(l, "three_parts")} puta. Ako intervali stižu redom, jedan po jedan, to je ipak pravo rešenje, jer za polovljenje treba ceo spisak.</li>
        <li><b>Zašto ne dodaj pa spoji sve:</b> sortira spisak koji je već uređen. Za 10.000 je ${x(s, "append_merge")} puta sporije.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `kad se nov samo umetne ispred svih: ${lost.join("; ")}. Tada spisak mora da poraste i svi da se pomere, a tri dela odmah uzmu dovoljno mesta. ` : "u merenju nigde. "}Za 10.000 intervala su i u tom rasporedu ${p.two_searches < p.three_parts * 0.97 ? "dve pretrage brže" : "oba praktično jednaka"}: ${t(p.two_searches)} prema ${t(p.three_parts)}.</li></ul>`;
      },
      article: [
        ["Koliko se koristi ono što je dato", `
          <p>Tri rešenja se najviše razlikuju po tome koliko veruju ulazu:</p>
          <table><thead><tr><th></th><th>šta koristi</th><th>šta pogleda</th></tr></thead><tbody>
          <tr><td>Dodaj, pa spoji sve</td><td>ništa</td><td>sve, više puta</td></tr>
          <tr><td>Tri dela</td><td>da je poređano</td><td>sve do kraja novog, jednom</td></tr>
          <tr><td>Dve pretrage</td><td>da je poređano i da se može skočiti na sredinu</td><td>tridesetak mesta</td></tr></tbody></table>
          <p>Kad zadatak kaže da je ulaz uređen, to je skoro uvek nagoveštaj. Vredi se zapitati šta bi još moglo da se preskoči.</p>`],
        ["Ista složenost, različito vreme", `
          <p>Tri dela i dve pretrage su u najgorem slučaju O(n). Razlika je u ceni jednog koraka. Pomeranje desnog dela je jedno prepisivanje memorije, a procesor to radi po više intervala odjednom. Petlja ih uzima jedan po jedan, sa proverom za svaki.</p>
          <p>Za još bolju složenost spisak ne bi smeo da bude niz. U uređenom stablu, kao što je <code>BTreeMap</code>, umetanje je O(log n), uz brisanje onih koji se spajaju. Ali LeetCode daje i traži <code>Vec</code>, pa bi samo pretvaranje koštalo O(n).</p>`],
        ["Kako čitati grafikon", `
          <p>U rasporedu „kratak nov interval“ linija izabranog rešenja raste mnogo sporije od ostalih. Raste ipak, jer desni ponekad moraju da se pomere.</p>
          <p>U rasporedu „nov proguta pola spiska“ sve linije rastu uporedo. Tu se oslobađa pola intervala, i taj posao je svima isti.</p>
          <p>„Nov dolazi pre svih“ je najgori slučaj za dve pretrage: ništa se ne spaja, a svi se pomeraju. Zato su tu najbliže trima delovima.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Spisak je u memoriji:</b> dve pretrage.</li>
          <li><b>Razgovor za posao:</b> tri dela su dobar prvi odgovor, jer se lako objašnjavaju. Zatim pomeni da se granice mogu naći polovljenjem.</li>
          <li><b>Ubacuje se mnogo njih odjednom:</b> dodaj ih sve, pa jednom uradi <a href="../leetcode_0056_merge_intervals/index.html">Merge Intervals</a>.</li>
          <li><b>Ubacuje se stalno, a spisak je ogroman:</b> <code>BTreeMap</code> od početka ka kraju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Jedna petlja sa tri grane.</b> Najčešći oblik ovog zadatka: za svaki interval se pita da li je levo, desno ili dodiruje. To su tri dela u jednoj petlji, samo što se tri pitanja postavljaju iznova za svaki.</li>
          <li><b>Prolaz redom, pa zamena u mestu.</b> Granice se nađu hodanjem umesto polovljenjem. U probnom merenju je bilo malo brže na spiskovima do tridesetak intervala, a oko dva puta sporije za 10.000.</li>
          <li><b><a href="../../concepts/pokretna-linija.html">Pokretna linija</a> i tabela po mestima.</b> Rešavaju i neuređen spisak, pa ovde rade suvišan posao. Objašnjeni su u zadatku <a href="../leetcode_0056_merge_intervals/index.html#dogadjaji">Merge Intervals</a>.</li>
          <li><b>Umetanje, pa spajanje samo oko tog mesta.</b> Binarnom pretragom se nađe mesto, nov se umetne, pa se spaja sa susedima dok ima šta. Svako spajanje bi tražilo novo pomeranje, osim ako se prvo nađe ceo opseg. A to su onda dve pretrage.</li></ul>`],
      ],
    },
  });
})();
