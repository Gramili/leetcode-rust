// Read N Characters Given read4 II - Call Multiple Times: kadrovi i crtanje.
// Motor i oznake su u shared/lc.js. Zadatak je premium na LeetCode-u i nema
// Rust verziju; potpis je naš prevod. Ulaz je fajl i spisak n za uzastopne
// pozive, a svaka scena izvršava pozive redom nad svojom strukturom.
(() => {
  const { mark, esc } = LC;
  const code = (t) => `<code>${esc(String(t))}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const chars = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const q = (t) => code(`"${t}"`);

  // ---------- zajedničko ----------
  const X0 = 96, FY = 50, SY = 124, CY = 184, OY = 246;
  const fx = (i) => X0 + i * 27 + Math.floor(i / 4) * 8;
  const label = (key, y, text, x = 24) => mark.text(key, x, y, text, { cls: "label", size: 14 });
  const read4 = (file, pos) => Math.min(4, file.length - pos);
  /** Nezavisno od scena: svaki poziv vraća min(n, koliko je ostalo). */
  const expected = ({ file, queries }) => { let left = file.length; return queries.map((n) => { const got = Math.min(n, left); left -= got; return got; }); };
  const answerText = (a) => `[${a.join(", ")}]`;

  /**
   * f.used, f.chunk: pročitano iz fajla i poslednji komad read4.
   * f.st: stanje strukture: { kind: "b4" | "queue" | "vec", cells, from, to, hot, note }.
   * f.counts: povratne vrednosti završenih poziva; f.cur: poziv koji traje.
   * f.out: predati znakovi, [{ c, call }]; f.hot: [od, do) u f.out koji su upravo predati.
   */
  function scene(f, { file, queries }) {
    const m = [mark.text("count", 24, 22, f.top, { cls: "label", size: 15 })];
    m.push(label("lf", FY + 22, "fajl"));
    [...file].forEach((c, i) => m.push(mark.cell("f" + i, fx(i), FY, 25, 34, c, { size: 16, sub: i % 4 ? "" : i, state: f.chunk && i >= f.chunk[0] && i < f.chunk[1] ? "active" : i < (f.used ?? 0) ? "seen" : "idle" })));
    const st = f.st;
    if (st && st.kind === "b4") {
      m.push(label("ls", SY + 22, "buf4"));
      for (let k = 0; k < 4; k++) m.push(mark.cell("s" + k, X0 + k * 34, SY, 30, 34, st.cells[k] ?? "", { size: 16, state: st.hot && k >= st.hot[0] && k < st.hot[1] ? "found" : k >= st.from && k < st.to ? "active" : st.cells[k] ? "dim" : "ghost" }));
      m.push(mark.text("sn", X0 + 4 * 34 + 12, SY + 22, st.note ?? `pos = ${st.from}, len = ${st.to}`, { cls: "label", size: 14 }));
    } else if (st && st.kind === "queue") {
      m.push(label("ls", SY + 22, "queue"));
      st.cells.forEach((c, k) => m.push(mark.cell("q" + c.id, X0 + k * 34, SY, 30, 34, c.c, { size: 16, state: "active" })));
      if (!st.cells.length) m.push(mark.text("sn", X0, SY + 22, "(prazan)", { cls: "label", size: 14 }));
    } else if (st && st.kind === "vec") {
      m.push(mark.text("ls", X0, SY - 8, `file: Vec, ${chars(st.cells.length)}, pos = ${st.from}`, { cls: "label", size: 13 }));
      st.cells.forEach((c, k) => m.push(mark.cell("v" + k, X0 + k * 27, SY, 25, 34, c, { size: 16, state: st.hot && k >= st.hot[0] && k < st.hot[1] ? "found" : k < st.from ? "dim" : "active" })));
    }
    m.push(label("lc", CY + 18, "pozivi"));
    queries.forEach((n, k) => m.push(mark.cell("c" + k, X0 + k * 92, CY, 86, 28, f.counts[k] != null ? `read ${n} → ${f.counts[k]}` : `read ${n}`, { size: 12, state: k === f.cur ? "active" : f.counts[k] != null ? "seen" : "idle" })));
    m.push(label("lo", OY + 22, "predato"));
    let x = X0, prev = 0;
    f.out.forEach((e, k) => { if (e.call !== prev) { x += 10; prev = e.call; } m.push(mark.cell("o" + k, x, OY, 25, 34, e.c, { size: 16, sub: k === 0 || f.out[k - 1].call !== e.call ? `#${e.call + 1}` : "", state: f.hot && k >= f.hot[0] && k < f.hot[1] ? "active" : f.done ? "found" : "seen" })); x += 27; });
    return m;
  }
  const top = (k, calls) => `read4: ${k} ${plural(k, "poziv", "poziva", "poziva")}, read: ${calls}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 310, fromLeft: true,
    lead: "Isto kao 157: fajl se čita samo kroz <code>read4</code>, koji donosi po 4 znaka. Ali <code>read(buf, n)</code> se sada poziva <b>više puta</b>, i svaki poziv nastavlja tamo gde je prethodni stao. <b>Premium zadatak</b>, bez Rust verzije na LeetCode-u.",
    frames(input) {
      const { file, queries } = input, f = [], ex = expected(input), out = [], counts = [];
      f.push({ top: `fajl: ${chars(file.length)}`, counts: [], out: [], say: `Fajl ima ${chars(file.length)}. Biće ${queries.length} ${plural(queries.length, "poziv", "poziva", "poziva")} funkcije ${code("read")}, redom sa n = ${queries.join(", ")}.` });
      let at = 0, trapTold = false;
      queries.forEach((n, k) => {
        const got = ex[k], from = out.length;
        for (let j = 0; j < got; j++) out.push({ c: file[at + j], call: k });
        counts[k] = got;
        const cross = !trapTold && got && Math.floor(at / 4) !== Math.floor((at + got) / 4) && (at + got) % 4 !== 0 && at + got < file.length;
        f.push({ top: `poziv ${k + 1}`, used: at + got, cur: k, counts: [...counts], out: [...out], hot: [from, out.length], say: `Poziv ${k + 1}, n = ${n}: ${got ? `vraća ${got} i predaje ${q(file.slice(at, at + got))}, znakove ${at}–${at + got - 1}` : "fajl je potrošen, vraća 0"}.${got < n && got ? ` Traženo je ${n}, ali više nema.` : ""}${cross ? ` Zamka: ${code("read4")} je doneo i ${q(file.slice(at + got, Math.min(file.length, 4 * Math.ceil((at + got) / 4))))}, a to pripada sledećem pozivu. Ne sme da se izgubi.` : ""}` });
        if (cross) trapTold = true;
        at += got;
      });
      f.push({ top: `odgovor: ${answerText(counts)}`, used: at, counts: [...counts], out: [...out], done: true, answer: [...counts], say: `Odgovor je ${code(answerText(counts))}, a predati znakovi redom daju ${q(file.slice(0, at))}, početak fajla bez rupa i ponavljanja. Teško je to što ${code("read4")} ne ume da vrati znak u fajl: višak jednog poziva mora da sačeka u samoj strukturi.` });
      return f;
    },
    draw: scene,
    article: [
      ["Zadatak svojim rečima", `
        <p>Kao u <a href="../leetcode_0157_read_n_chars_read4/index.html">zadatku 157</a>: <code>read4(buf4)</code> upiše do 4 sledeća znaka fajla i vrati koliko ih je bilo, a treba napisati <code>read(buf, n)</code>, koje upiše najviše n znakova u <code>buf</code> i vrati koliko ih je upisalo.</p>
        <p>Razlika je što se <code>read</code> sada poziva više puta nad istim fajlom. Drugi poziv mora da nastavi tačno iza poslednjeg znaka koji je prvi predao. Kad prvi traži 1 znak, <code>read4</code> mu donese 4; ostala 3 moraju da sačekaju drugi poziv.</p>`],
      ["Premium zadatak i Rust potpis", `
        <p>Zadatak je na LeetCode-u zaključan (premium) i nema Rust verziju. U Javi rešenje je klasa koja nasleđuje <code>Reader4</code> i ima <code>int read(char[] buf, int n)</code>; stanje između poziva su polja te klase. Ovde je to struktura:</p>
        <pre>pub struct Reader&lt;F&gt; { read4: F, /* stanje */ }

impl&lt;F: FnMut(&amp;mut [u8; 4]) -&gt; usize&gt; Reader&lt;F&gt; {
    pub fn new(read4: F) -&gt; Self
    pub fn read(&amp;mut self, buf: &amp;mut [u8], n: usize) -&gt; usize
}</pre>
        <p>Struktura drži izvor, kao <code>BufReader::new(izvor)</code> u standardnoj biblioteci. Ovaj potpis <b>nije LeetCode-ov</b>.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Fajl ima od 1 do 500 znakova</b>, slova i cifre.</li>
        <li><b>Najviše 10 poziva</b>, svaki sa 1 ≤ n ≤ 500.</li>
        <li><b><code>buf</code> ima mesta za bar n znakova.</b></li></ul>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Lokalni bafer.</b> Rešenje iz 157 sa baferom u funkciji radi za jedan poziv, a već kod <code>read 1, read 2</code> gubi znakove.</li>
        <li><b>Ostatak se mora potrošiti prvi.</b> Pre novog <code>read4</code> treba predati ono što čeka.</li>
        <li><b>Kraj fajla nije trajno stanje strukture</b>, ali pozivi posle kraja moraju da vraćaju 0 i ništa da ne pokvare.</li></ul>`],
      ["Gde se ovo sreće", `
        <p>Svaki čitač toka sa svojim baferom: <code>BufReader</code>, čitač redova iz mreže, parser poruka iz soketa. Vidi <a href="../../concepts/citanje-u-delovima.html">čitanje u delovima</a>.</p>`],
    ],
  };

  /** Pokreće pozive redom; `step(n, k, emit)` radi jedan poziv i vraća broj predatih. */
  function runCalls(input, step) {
    const f = [], counts = [], out = [];
    const ctx = { f, counts, out, k4: 0, pos: 0, file: input.file };
    input.queries.forEach((n, k) => { ctx.cur = k; ctx.n = n; counts[k] = step(ctx, n, k); });
    return { f, counts, out, used: ctx.pos };
  }
  const give = (ctx, text) => { const from = ctx.out.length; for (const c of text) ctx.out.push({ c, call: ctx.cur }); return [from, ctx.out.length]; };
  const snap = (ctx, extra) => ({ top: top(ctx.k4, ctx.cur + 1), used: ctx.pos, cur: ctx.cur, counts: [...ctx.counts], out: [...ctx.out], ...extra });
  const finish = (r, extra) => { r.f.push({ used: r.used, ...extra, counts: r.counts, out: r.out, cur: null, done: true, answer: [...r.counts], top: `odgovor: ${answerText(r.counts)}` }); return r.f; };

  // ---------- 1. ceo fajl ----------
  const all = {
    id: "ceo_fajl", tab: "1. Ceo fajl", name: "Ceo fajl pri prvom pozivu", file: "read_all_upfront", title: "Prvi poziv pročita sve, ostali samo prepisuju", height: 310, fromLeft: true,
    time: "O(m)", space: "O(m)",
    lead: "Prvi poziv zove <code>read4</code> dok fajl ne presuši i sve čuva u <code>Vec</code>. Posle toga je svaki poziv samo prepis sledećeg dela, uz pamćenje dokle se stiglo. Ovde je m dužina fajla.",
    pro: "Bez računa sa ostatkom; posle prvog poziva jedno kopiranje", con: "Pamti ceo fajl, i prvi poziv čita sve i kad traži jedan znak",
    why: [["Prednost", "Najkraći kod; za hiljade sitnih poziva (preko ograničenja zadatka) u merenju i najbrže."], ["Mana", "O(m) memorije, i ne radi za izvor koji nema kraj (mreža, cev)."]],
    frames(input) {
      let cells = [], loaded = false, told = false;
      const r = runCalls(input, (ctx, n, k) => {
        if (!loaded) {
          while (true) {
            const got = read4(ctx.file, ctx.pos); ctx.k4++;
            const was = cells.length; cells = [...cells, ...ctx.file.slice(ctx.pos, ctx.pos + got)]; ctx.pos += got;
            ctx.f.push(snap(ctx, { chunk: [ctx.pos - got, ctx.pos], st: { kind: "vec", cells, from: 0 }, hl: ["self.file.extend_from_slice(&buf4[..got]);"], say: ctx.k4 === 1 ? `Prvi poziv, n = ${n}. ${code("loaded")} je ${code("false")}, pa se fajl čita do kraja, komad po komad, u ${code("Vec")}. Prvi komad: ${q(cells.slice(was).join(""))}.` : got === 4 ? "Još 4." : `${got ? `Poslednji komad, ${chars(got)}` : "Prazan komad"}: fajl je ceo u memoriji, ${chars(cells.length)}.` }));
            if (got < 4) break;
          }
          loaded = true;
        }
        const from = r0(ctx), total = Math.min(cells.length - from, n);
        const hot = give(ctx, cells.slice(from, from + total).join(""));
        ctx.counts[k] = total;
        ctx.f.push(snap(ctx, { st: { kind: "vec", cells, from: from + total, hot: [from, from + total] }, hot, hl: ["buf[..total].copy_from_slice(&self.file[self.pos..self.pos + total]);"], say: `Poziv ${k + 1}, n = ${n}: ${total ? `prepisuje se ${chars(total)} od mesta ${from}, ${code(`min(${cells.length - from}, ${n})`)}` : "od mesta " + from + " nema ništa, pa se vraća 0"}.${!told && k ? ` ${code("read4")} se više ne poziva.` : ""}` }));
        if (k) told = true;
        return total;
      });
      function r0(ctx) { return ctx.out.length; }
      return finish(r, { st: { kind: "vec", cells, from: r.out.length }, hl: ["let total = (self.file.len() - self.pos).min(n);"], say: `Odgovor je ${code(answerText(r.counts))}. Ceo fajl je ostao u memoriji do kraja, iako je ${r.out.length < cells.length ? `predato samo ${r.out.length} od ${cells.length} znakova` : "svaki znak predat samo jednom"}.` });
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>Ostatak između poziva je teži deo zadatka. Ako se ceo fajl pročita odjednom, ostatka nema: postoji samo vektor i mesto <code>pos</code> do kog je predato. Svaki poziv prepiše sledećih min(n, preostalo) znakova i pomeri <code>pos</code>.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog poziva je vektor tačno ceo fajl, a <code>file[..pos]</code> je ono što je već predato. Poziv predaje <code>file[pos..pos + total]</code>, dakle tačno nastavak.</p>`],
      ["Šta je loše", `
        <ul><li>Prvi poziv traje koliko i čitanje celog fajla, i kad traži jedan znak.</li>
        <li>Memorija je O(m). Za fajl od 500 znakova to nije ništa, ali za fajl od gigabajta jeste.</li>
        <li>Izvor koji nema kraj, kao mrežna veza, ovako se nikad ne bi pročitao do kraja: prvi poziv bi čekao zauvek.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme:</b> prvi poziv O(m), svaki sledeći O(n).</p>
        <p><b>Memorija, O(m).</b></p>`],
      ["Detalji u Rustu", `
        <ul><li><code>loaded</code> je potreban jer prazan vektor ne razlikuje „još nije čitano“ od „fajl je prazan“. Moglo bi i <code>Option&lt;Vec&lt;u8&gt;&gt;</code>.</li>
        <li><code>(self.read4)(&amp;mut buf4)</code>: zagrade su potrebne, jer bi <code>self.read4(…)</code> tražio metodu, a ne polje sa zatvorenjem.</li></ul>`],
    ],
  };

  // ---------- 2. red ----------
  const queue = {
    id: "red", tab: "2. Red znakova", name: "VecDeque znak po znak", file: "deque_bytes", title: "Komad u red, iz reda znak po znak", height: 310, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Svaki komad iz <code>read4</code> ide u <code>VecDeque</code>, a <code>read</code> uzima znak po znak sa početka reda. Šta ostane u redu, čeka sledeći poziv samo od sebe.",
    pro: "Ostatak se čuva bez ikakvog računa: red to radi sam", con: "Znak po znak, uz proveru praznog reda: u merenju najsporije za veće pozive",
    why: [["Prednost", "Najlakše za ispravno napisati: nema indeksa pos i len."], ["Mana", "Za pozive od stotinak znakova u merenju dva do tri puta sporije od izabranog."]],
    frames(input) {
      let qd = [], id = 0, told = false;
      const r = runCalls(input, (ctx, n, k) => {
        let total = 0;
        if (qd.length) ctx.f.push(snap(ctx, { st: { kind: "queue", cells: qd }, hl: ["pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {"], say: `Poziv ${k + 1}, n = ${n}. U redu već čeka ${q(qd.map((e) => e.c).join(""))} od prošlog poziva, pa se to predaje prvo.` }));
        while (total < n) {
          if (!qd.length) {
            const got = read4(ctx.file, ctx.pos); ctx.k4++;
            if (!got) { ctx.f.push(snap(ctx, { st: { kind: "queue", cells: qd }, hl: ["if got == 0 {"], say: `Red je prazan, a ${code("read4")} vraća 0: fajl je gotov. Poziv ${k + 1} vraća ${total}.` })); break; }
            qd = [...qd, ...[...ctx.file.slice(ctx.pos, ctx.pos + got)].map((c) => ({ c, id: id++ }))]; ctx.pos += got;
            ctx.f.push(snap(ctx, { chunk: [ctx.pos - got, ctx.pos], st: { kind: "queue", cells: qd }, hl: ["self.queue.extend(&buf4[..got]);"], say: `${total ? "Red je ispražnjen, a" : `Poziv ${k + 1}, n = ${n}. Red je prazan, pa`} ${code("read4")} donosi ${q(qd.map((e) => e.c).join(""))}, i sve ide na kraj reda.` }));
          }
          const take = Math.min(qd.length, n - total), taken = qd.slice(0, take);
          qd = qd.slice(take); total += take;
          const hot = give(ctx, taken.map((e) => e.c).join(""));
          ctx.counts[k] = total;
          ctx.f.push(snap(ctx, { st: { kind: "queue", cells: qd }, hot, hl: ["buf[total] = self.queue.pop_front().unwrap();"], say: `${code("pop_front")} ${take === 1 ? "skida jedan znak" : `se poziva ${take} puta, za svaki znak posebno`}: ${q(taken.map((e) => e.c).join(""))}.${qd.length && total === n ? ` Poziv je dobio svih ${n}, a ${q(qd.map((e) => e.c).join(""))} ostaje u redu${told ? "" : ": red je polje strukture, pa preživi do sledećeg poziva"}.` : ""}` }));
          if (qd.length && total === n) told = true;
        }
        ctx.counts[k] = total;
        return total;
      });
      return finish(r, { st: { kind: "queue", cells: qd }, hl: ["while total < n {"], say: `Odgovor je ${code(answerText(r.counts))}. Red nikad nije imao više od 4 znaka, ali je svaki znak prošao kroz ${code("extend")} i kroz ${code("pop_front")} posebno.` });
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>Ostatak je, po definiciji, red: znakovi su stigli određenim redom i tim redom treba da izađu, delom sada, delom kasnije. <a href="../../concepts/vecdeque.html"><code>VecDeque</code></a> daje upravo to, i sam pamti šta je u njemu.</p>`],
      ["Zašto je tačno", `
        <p>Red uvek sadrži znakove koje je <code>read4</code> doneo, a niko još nije predao, i to po redu iz fajla. Poziv uzima sa početka, a dopunjava na kraju samo kad je red prazan, pa se redosled ne može pokvariti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> po pozivu, ali sa većom konstantom: svaki znak prolazi kroz <code>extend</code> i kroz <code>pop_front</code>, i svaki put se proverava da li je red prazan.</p>
        <p><b>Memorija, O(1)</b>: red ne raste preko 4.</p>`],
      ["Kada je dobar izbor", `
        <p>Kad se znakovi ionako obrađuju jedan po jedan (parser koji gleda znak po znak), red je prirodan i cena po znaku je ista kao i kod ostalih. Za prepisivanje velikih komada je pogrešan alat.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>extend(&amp;buf4[..got])</code> radi jer <code>VecDeque&lt;u8&gt;</code> ume da se dopuni iz iteratora referenci na bajtove.</li>
        <li><code>pop_front().unwrap()</code> ne može da padne: pre njega je proveren prazan red i dopunjen.</li>
        <li>Može i <code>drain(..take)</code> sa <code>copy_from_slice</code> preko <code>as_slices</code>, ali je to već drugo rešenje sa težim zapisom.</li></ul>`],
    ],
  };

  // ---------- 3. bafer u strukturi ----------
  const array = {
    id: "bafer", tab: "3. Bafer u strukturi", name: "Bafer od 4 u strukturi", file: "leftover_array", title: "buf4, pos i len žive između poziva", height: 310, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Rešenje iz 157 sa baferom, ali bafer i dva broja (<code>pos</code>, <code>len</code>) su polja strukture. Važeći ostatak je <code>buf4[pos..len]</code>. Bafer se dopunjava samo kad je potrošen.",
    pro: "Klasično rešenje; kopira u komadima i ne čita ništa unapred", con: "Svaki znak se kopira dvaput, kroz bafer",
    why: [["Prednost", "Jedno pravilo za sve: prazan bafer se dopuni, pun se troši."], ["Mana", "Kao i u 157, dvostruko kopiranje: u merenju za veće pozive traje trećinu do polovinu duže od izabranog."]],
    frames(input) {
      let b4 = [], pos = 0, len = 0, told = false;
      const r = runCalls(input, (ctx, n, k) => {
        let total = 0;
        if (pos < len) ctx.f.push(snap(ctx, { st: { kind: "b4", cells: b4, from: pos, to: len }, hl: ["pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {"], say: `Poziv ${k + 1}, n = ${n}. U baferu je od prošlog poziva ostalo ${q(b4.slice(pos, len).join(""))}, mesta ${pos}–${len - 1}.` }));
        while (total < n) {
          if (pos === len) {
            const got = read4(ctx.file, ctx.pos); ctx.k4++;
            b4 = [...ctx.file.slice(ctx.pos, ctx.pos + got)]; len = got; pos = 0; ctx.pos += got;
            if (!got) { ctx.f.push(snap(ctx, { st: { kind: "b4", cells: b4, from: 0, to: 0, note: "len = 0" }, hl: ["if self.len == 0 {"], say: `${total ? "Bafer je potrošen, a" : `Poziv ${k + 1}, n = ${n}:`} ${code("read4")} vraća 0. Fajl je gotov, poziv vraća ${total}.` })); break; }
            ctx.f.push(snap(ctx, { chunk: [ctx.pos - got, ctx.pos], st: { kind: "b4", cells: b4, from: 0, to: len }, hl: ["self.len = (self.read4)(&mut self.buf4);"], say: `${total ? "Bafer je potrošen, pa" : `Poziv ${k + 1}, n = ${n}. ${k ? "Ostatka nema" : "Bafer je prazan"} (pos = len), pa`} ${code("read4")} puni ${code("self.buf4")}: ${q(b4.join(""))}, ${code("len")} = ${len}.` }));
          }
          const take = Math.min(len - pos, n - total), hot = give(ctx, b4.slice(pos, pos + take).join(""));
          total += take; ctx.counts[k] = total;
          const was = pos; pos += take;
          ctx.f.push(snap(ctx, { st: { kind: "b4", cells: b4, from: pos, to: len, hot: [was, pos] }, hot, hl: ["buf[total..total + take].copy_from_slice(&self.buf4[self.pos..self.pos + take]);"], say: `${code(`min(${len - was}, ${n - total + take})`)} = ${take}: prepisuje se ${q(b4.slice(was, pos).join(""))}.${pos < len && total === n ? ` Poziv je gotov, a ${q(b4.slice(pos, len).join(""))} ostaje u baferu${told ? "" : `, sa ${code("pos")} = ${pos}. Pošto su ${code("buf4")}, ${code("pos")} i ${code("len")} polja strukture, sledeći poziv ga nalazi`}.` : ""}` }));
          if (pos < len && total === n) told = true;
        }
        ctx.counts[k] = total;
        return total;
      });
      return finish(r, { st: { kind: "b4", cells: b4, from: pos, to: len }, hl: ["while total < n {"], say: `Odgovor je ${code(answerText(r.counts))}. Između poziva je u baferu čekalo najviše 3 znaka.` });
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>U 157 je bafer bio lokalna promenljiva, pa je ostatak nestajao sa krajem poziva. Ovde je bafer polje strukture, i uz njega dva broja: <code>pos</code>, prvi nepredat znak, i <code>len</code>, koliko je <code>read4</code> poslednji put doneo. Važeći ostatak je <code>buf4[pos..len]</code>.</p>`],
      ["Zašto je tačno", `
        <p>Struktura drži pravilo: <code>buf4[pos..len]</code> su znakovi koje je <code>read4</code> doneo, a niko još nije predao. Krug petlje ili predaje deo tog ostatka, ili ga, kad je potrošen (<code>pos == len</code>), zameni sledećim komadom. Zato se znakovi predaju tačno redom iz fajla.</p>`],
      ["Kraj fajla", `
        <p>Kad <code>read4</code> vrati 0, petlja staje. Sledeći poziv opet zatekne <code>pos == len</code>, opet pozove <code>read4</code> i opet dobije 0, pa vrati 0. Nije potrebna posebna oznaka „fajl je gotov“.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> po pozivu: najviše ⌈n/4⌉ + 1 poziva <code>read4</code>, i svaki znak se kopira dvaput.</p>
        <p><b>Memorija, O(1)</b>: 4 bajta i dva broja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>&amp;mut self</code> u <code>read</code> je ono što omogućava pamćenje: metoda sme da menja polja strukture.</li>
        <li><code>(self.read4)(&amp;mut self.buf4)</code> pozajmljuje dva različita polja iste strukture, jedno kao zatvorenje i jedno kao bafer. Prevodilac to dozvoljava, jer zna da se polja ne preklapaju.</li></ul>`],
    ],
  };

  // ---------- 4. direktno ----------
  const direct = {
    id: "direktno", tab: "4. Pravo u buf", name: "Ostatak, pa pravo u buf", file: "direct_with_leftover", best: true, technique: ["Simulation"], title: "Prvo ostatak, pa cele četvorke pravo u buf", height: 310, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Poziv prvo preda ostatak iz bafera. Zatim, dok do n ima mesta za cela 4 znaka, <code>read4</code> piše pravo u <code>buf</code>. Samo poslednji, nepotpun komad ide kroz bafer, a njegov višak čeka sledeći poziv.",
    pro: "Svaki znak se kopira jednom, osim onih koji prelaze granicu poziva", con: "Tri dela koda; za sasvim sitne pozive nema prednosti",
    why: [["Zašto je izabrano", "Ista složenost, a u merenju najbrže kad pozivi traže bar desetak znakova."], ["Zamka", "Posle direktnog čitanja bafer je prazan; pos i len se postavljaju tek u poslednjem delu."]],
    frames(input) {
      let b4 = [], pos = 0, len = 0, told = false;
      const r = runCalls(input, (ctx, n, k) => {
        let total = Math.min(len - pos, n);
        if (total) {
          const hot = give(ctx, b4.slice(pos, pos + total).join("")), was = pos; pos += total; ctx.counts[k] = total;
          ctx.f.push(snap(ctx, { st: { kind: "b4", cells: b4, from: pos, to: len, hot: [was, pos] }, hot, hl: ["buf[..total].copy_from_slice(&self.buf4[self.pos..self.pos + total]);"], say: `Poziv ${k + 1}, n = ${n}. Prvo ostatak iz bafera: ${q(b4.slice(was, pos).join(""))}.${pos < len ? ` Ni on nije potrošen do kraja, jer je n malo.` : ""}` }));
        } else ctx.f.push(snap(ctx, { st: { kind: "b4", cells: b4, from: pos, to: len }, hl: ["let mut total = (self.len - self.pos).min(n);"], say: `Poziv ${k + 1}, n = ${n}. Ostatka nema (${code("pos == len")}), pa je ${code("total")} na početku 0.` }));
        let ended = false;
        while (n - total >= 4) {
          const got = read4(ctx.file, ctx.pos); ctx.k4++; ctx.pos += got;
          const hot = give(ctx, ctx.file.slice(ctx.pos - got, ctx.pos)); total += got; ctx.counts[k] = total;
          ctx.f.push(snap(ctx, { chunk: [ctx.pos - got, ctx.pos], st: { kind: "b4", cells: b4, from: pos, to: len }, hot, hl: ["let got = (self.read4)(chunk);"], say: `Do n fali ${n - total + got} ≥ 4, pa ${code("read4")} piše pravo u ${code("buf")}: ${got ? q(ctx.file.slice(ctx.pos - got, ctx.pos)) : "ništa"}${got < 4 ? `, ${got} < 4, fajl je gotov` : ""}.${told ? "" : " Bafer se ne dira, pa nema ni drugog kopiranja."}` }));
          told = true;
          if (got < 4) { ended = true; break; }
        }
        if (!ended && total < n) {
          const got = read4(ctx.file, ctx.pos); ctx.k4++;
          b4 = [...ctx.file.slice(ctx.pos, ctx.pos + got)]; len = got; ctx.pos += got;
          const take = Math.min(len, n - total), hot = give(ctx, b4.slice(0, take).join("")); pos = take; total += take; ctx.counts[k] = total;
          ctx.f.push(snap(ctx, { chunk: [ctx.pos - got, ctx.pos], st: { kind: "b4", cells: b4, from: pos, to: len, hot: [0, take] }, hot, hl: ["let take = self.len.min(n - total);"], say: `Do n fali još ${n - total + take} < 4, pa komad ide u bafer: ${got ? q(b4.join("")) : "prazan, fajl je gotov"}.${take ? ` Predaje se ${q(b4.slice(0, take).join(""))}` : ""}${len > take ? `, a ${q(b4.slice(take).join(""))} ostaje, sa ${code("pos")} = ${take}, ${code("len")} = ${len}` : ""}.` }));
        }
        ctx.counts[k] = total;
        return total;
      });
      return finish(r, { st: { kind: "b4", cells: b4, from: pos, to: len }, hl: ["self.pos = take;"], say: `Odgovor je ${code(answerText(r.counts))}. Kroz bafer su prošli samo znakovi na granici poziva, najviše 3 po pozivu; svi ostali su upisani pravo na svoje mesto.` });
    },
    draw: scene,
    article: [
      ["Ideja", `
        <p>Spoj dve stvari: bafer u strukturi iz trećeg rešenja, i direktan upis iz zadatka 157. Bafer je potreban samo na granici, kad <code>read4</code> donese više nego što poziv sme da uzme. Sve između ide bez njega.</p>`],
      ["Tri dela poziva", `
        <ol><li><b>Ostatak:</b> min(len − pos, n) znakova iz bafera. Posle toga je ili bafer prazan, ili je n već ispunjeno.</li>
        <li><b>Cele četvorke:</b> dok je n − total ≥ 4, <code>read4</code> piše pravo u <code>buf[total..total + 4]</code>. Kratak komad znači kraj fajla, i poziv se odmah vraća.</li>
        <li><b>Rep:</b> fali 1 do 3 znaka. Komad ide u bafer, predaje se koliko fali, a <code>pos</code> i <code>len</code> pamte višak.</li></ol>`],
      ["Zašto je tačno", `
        <p>U drugi deo se ulazi samo ako je bafer prazan: ako nije, prvi deo bi ili ispraznio bafer, ili ispunio n, pa bi n − total bilo 0. Zato direktan upis nikad ne preskoči znakove koji čekaju. U trećem delu se bafer potpuno zamenjuje, a to je bezbedno iz istog razloga.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b> po pozivu: najviše ⌊n/4⌋ + 1 poziva <code>read4</code>. Kopiranje kroz bafer je najviše 3 + 3 znaka po pozivu.</p>
        <p><b>Memorija, O(1)</b>.</p>`],
      ["Kada nema prednosti", `
        <p>Kad svaki poziv traži 1 do 3 znaka, drugi deo se nikad ne izvrši, i ovo je treće rešenje sa jednom proverom više. U merenju je tada sporije za oko 7 do 15 %, a za fajl od 10 znakova i za četvrtinu; tačne brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>(&amp;mut buf[total..total + 4]).try_into().unwrap()</code> pravi <code>&amp;mut [u8; 4]</code> od dela <code>buf</code>; vidi <a href="../../concepts/try-from.html">try_from</a>.</li>
        <li>Generički parametar <code>F</code> sa <code>FnMut</code> granicom znači da je poziv <code>read4</code> poznat prevodiocu i može da se ugradi; vidi <a href="../../concepts/impl-fn.html">impl Fn</a>.</li></ul>`],
    ],
  };

  LC.start({
    number: 158, title: "Read N Characters Given read4 II - Call Multiple Times", difficulty: "Teško", url: "https://leetcode.com/problems/read-n-characters-given-read4-ii-call-multiple-times/",
    meta: {
      date: "2026-12-17",
      card: "citanje-u-delovima",
      summary: "Čitanje po n znakova iz izvora koji daje po 4, više puta zaredom, bez gubljenja ostatka. Premium zadatak.",
      topics: ["Chunked reading"],
      techniques: ["Simulation"],
      structures: ["Array", "Vec", "VecDeque"],
      rust: ["copy_from_slice", "impl Fn", "impl and methods", "try_from"],
    },
    input: {
      fields: [{ id: "file", label: "fajl", size: 22 }, { id: "queries", label: "n po pozivima", size: 16 }],
      presets: [
        { label: "Ostatak prelazi u sledeći poziv", values: { file: "abcdefghijklmn", queries: "1 6 2 9" } },
        { label: "LeetCode 1", values: { file: "abc", queries: "1 2 1" } },
        { label: "LeetCode 2", values: { file: "abc", queries: "4 1" } },
        { label: "Po jedan znak", values: { file: "abcdef", queries: "1 1 1 1 1 1" } },
        { label: "Velik pa mali", values: { file: "abcdefghijk", queries: "7 1 5" } },
      ],
      parse(v) {
        const file = v.file.replace(/^"(.*)"$/, "$1");
        if (!/^[A-Za-z0-9]{1,20}$/.test(file)) throw new Error("fajl: za prikaz od 1 do 20 slova ili cifara.");
        const queries = v.queries.replace(/[[\],]/g, " ").trim().split(/\s+/).map(Number);
        if (!queries.length || queries.length > 6 || queries.some((n) => !Number.isInteger(n) || n < 1 || n > 12)) throw new Error("n po pozivima: za prikaz od 1 do 6 brojeva, svaki od 1 do 12.");
        return { file, queries };
      },
      random(rnd) {
        const r = (k) => Math.floor(rnd() * k), len = 1 + r(20), calls = 1 + r(6);
        return { file: Array.from({ length: len }, () => "abcdefgh0123"[r(12)]).join(""), queries: Array.from({ length: calls }, () => 1 + r(r(2) ? 4 : 12)) };
      },
      valid: (input, ans) => JSON.stringify(ans) === JSON.stringify(expected(input)),
    },
    scenes: [task, all, queue, array, direct],
    compare: {
      nLabel: "dužina fajla",
      layouts: [["small", "pozivi po 1 do 3 znaka"], ["mixed", "pozivi po 1 do 50 znakova"], ["large", "pozivi po 100 do 500 znakova"]],
      benchNote: "Vreme čitanja celog fajla nizom poziva <code>read</code>, uz pravljenje strukture. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki krug dobija drugi fajl i druge dužine poziva. Zadatak dozvoljava fajl do 500 znakova i do 10 poziva; veći fajlovi i više poziva su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: ostatak, pa pravo u buf",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), v = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), t = (ns) => (ns < 1000 ? `${v(ns)} ns` : `${v(ns / 1000)} µs`);
        const L = at("large", 300), M = at("mixed", 300), S = at("small", 10), S2 = at("small", 10000);
        const others = ["read_all_upfront", "deque_bytes", "leftover_array"];
        const loses = ["small", "mixed", "large"].flatMap((l) => bench[l].flatMap((r) => { const best = others.reduce((a, b) => (r[a] < r[b] ? a : b)); return r[best] < r.direct_with_leftover * 0.97 ? [`${l === "small" ? "pozivi 1–3" : l === "mixed" ? "pozivi 1–50" : "pozivi 100–500"}, fajl ${r.n}: ${t(r.direct_with_leftover)} prema ${t(r[best])} (${best === "read_all_upfront" ? "ceo fajl" : best === "deque_bytes" ? "red" : "bafer u strukturi"})`] : []; }));
        return `<p>Čita samo koliko treba, drži najviše 3 znaka između poziva, i skoro svaki znak upiše jednom. Za fajl od 300 znakova i pozive od 100 do 500 znakova ${t(L.direct_with_leftover)}.</p>
        <ul><li><b>Zašto ne bafer u strukturi:</b> ista ideja, ali svaki znak ide kroz bafer. Kod istog ulaza ${t(L.leftover_array)}, ${v(L.leftover_array / L.direct_with_leftover)} puta duže; kod poziva od 1 do 50 znakova ${v(M.leftover_array / M.direct_with_leftover)} puta.</li>
        <li><b>Zašto ne red:</b> znak po znak. Kod poziva od 100 do 500 znakova ${v(L.deque_bytes / L.direct_with_leftover)} puta sporije.</li>
        <li><b>Zašto ne ceo fajl:</b> O(m) memorije, i prvi poziv čita sve. Kod velikih poziva ${t(L.read_all_upfront)}, ${v(L.read_all_upfront / L.direct_with_leftover)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % na: ${loses.join("; ")}.` : "nigde za više od 3 %."} Kod poziva od 1 do 3 znaka direktan upis se nikad ne desi, pa je izabrano samo bafer u strukturi sa jednom proverom više (fajl od 10 znakova: ${t(S.direct_with_leftover)} prema ${t(S.leftover_array)}). Kad takvih poziva ima hiljade, preko ograničenja zadatka, ceo fajl unapred pobeđuje jer posle prvog poziva samo prepisuje (${t(S2.read_all_upfront)} prema ${t(S2.direct_with_leftover)} za 10.000 znakova).</li></ul>`;
      },
      article: [
        ["Gde je stanje", `
          <p>Sva četiri rešenja moraju da pamte nešto između poziva. Razlikuju se po tome šta:</p>
          <table><thead><tr><th>rešenje</th><th>pamti</th><th>kopija po znaku</th><th>memorija</th></tr></thead><tbody>
          <tr><td>ceo fajl</td><td>ceo fajl i mesto</td><td>3</td><td>O(m)</td></tr>
          <tr><td>red</td><td>do 3 znaka u <code>VecDeque</code></td><td>3, znak po znak</td><td>O(1)</td></tr>
          <tr><td>bafer u strukturi</td><td><code>buf4</code>, <code>pos</code>, <code>len</code></td><td>2</td><td>O(1)</td></tr>
          <tr><td>pravo u buf</td><td><code>buf4</code>, <code>pos</code>, <code>len</code></td><td>1, osim na granici</td><td>O(1)</td></tr></tbody></table>`],
        ["U pravom programu", `
          <p>Ovo je <code>BufReader</code> u malom: drži bafer, i kad je zahtev veći od bafera, a bafer prazan, čita pravo u odredište, baš kao izabrano rešenje. Ko piše čitač poruka iz mreže, ne treba da piše ovo sam; vidi <a href="../../concepts/citanje-u-delovima.html">čitanje u delovima</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Bafer od 4 sa prepisom petljom</b>, znak po znak, umesto <code>copy_from_slice</code>. Isto što i treće rešenje.</li>
          <li><b>Kružni bafer sa početkom i dužinom.</b> Za 4 mesta isto što i <code>pos</code> i <code>len</code>, a duže.</li>
          <li><b>Ostatak u <code>Vec</code> sa <code>drain</code>.</b> Isto što i red, sa skupljim brisanjem sa početka.</li></ul>`],
      ],
    },
  });
})();
