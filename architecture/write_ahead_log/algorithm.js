// Write-ahead log: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const total = (a) => a.reduce((s, v) => s + v, 0);
  const result = (cells) => `stanje ${cells.join(" ")}; zbir ${total(cells)}`;
  /** Novi iznosi za prenos, onako kako ih računa Rust: [račun, iznos, račun, iznos]. */
  const change = (cells, [from, to, sum]) => [from, cells[from] - sum, to, cells[to] + sum];
  const move = ([from, to, sum]) => `${sum} sa ${from + 1} na ${to + 1}`;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva broja na disku, a pad ne pita dokle se stiglo", height: 330,
    lead: "Računi su brojevi u jednom fajlu. Prenos menja dva od njih. Ako program padne usred toga, u fajlu ostaju samo brojevi, bez objašnjenja.",
    article: [
      ["Šta se tačno traži", `
        <p>Prenosi idu jedan za drugim, i svaki menja dva računa. Program može da padne pre bilo kog upisa na disk. Kad se ponovo pokrene, stanje mora da bude ono <b>posle celog broja prenosa</b>: svaki prenos ili jeste urađen, ili nije.</p>
        <p>Disk piše broj po broj. Jedan broj se upiše ceo ili nikako, a dva broja ne mogu odjednom.</p>`],
      ["Zašto ovo nije isto kao kod dve baze", `
        <p>Na stranici <a href="../outbox/index.html">Transactional outbox</a> rešenje je bilo „neka oba upisa budu u istoj bazi, ona ume da ih spoji“. Ovde je pitanje <b>kako baza to ume</b>. I njoj disk nudi samo pojedinačne upise.</p>`],
      ["Zašto redosled na disku nije redosled u programu", `
        <p>Upis se prvo zadrži u memoriji sistema i diska, a na disk stigne kasnije. SQLite u svom <a href="https://www.sqlite.org/atomiccommit.html">opisu upisa</a> zato računa s tim da sistem upise i <b>ispremešta</b>. Redosled se obezbeđuje samo naredbom koja čeka da sve do tada upisano stigne na disk; u Rustu je to <code>File::sync_data</code>.</p>
        <p>U kodu na ovoj stranici disk piše redom kojim je traženo, kao da posle svakog upisa stoji ta naredba.</p>`],
    ],
    frames({ cells, moves }) {
      const m = moves[0], [i, a, j, b] = change(cells, m), rows = [[cells[i], cells[j]], [a, cells[j]], [cells[i], b], [a, b]], f = [];
      const snap = (o) => f.push({ i, j, old: rows[0], rows, n: 0, ...o });
      snap({ say: `Prenos ${code(move(m))} menja dva broja: račun ${code(i + 1)} postaje ${code(a)}, a račun ${code(j + 1)} postaje ${code(b)}. Šta sve može da se zatekne na disku posle pada?` });
      snap({ n: 1, say: `Pad pre prvog upisa. Oba broja su stara. Prenosa nije bilo, i to je u redu.` });
      snap({ n: 2, say: `Pad između dva upisa. Prvi račun je nov, drugi star. Nestalo je ${code(m[2])}.` });
      snap({ n: 3, say: `Moguće je i obrnuto. Sistem i disk smeju da ispremeštaju upise, pa drugi stigne pre prvog. Sada je ${code(m[2])} <b>nastalo ni iz čega</b>.` });
      snap({ n: 4, say: `Oba upisa su stigla. Prenos je urađen, i pad ne smeta.` });
      snap({ n: 4, look: true, say: `Program se pokrene i pročita ${code(a)} i ${code(rows[1][1])}. Da li je to prenos na pola, ili je neko uredno podigao ${code(m[2])}? Iz samih brojeva <b>ne može da se zna</b>.` });
      snap({ n: 4, end: true, answer: "ispravnih stanja: 2 od 4", say: `Od četiri moguća stanja ispravna su dva. Da bi se druga dva popravila, na disku mora <b>već da piše</b> šta je trebalo da se uradi, pre nego što je prvi račun promenjen.` });
      return f;
    },
    draw(f) {
      const X = [20, 190, 330, 480], W = [160, 130, 130, 260], m = [label("h0", 24, 34, "na disk stiglo"), label("h1", 194, 34, `račun ${f.i + 1}`), label("h2", 334, 34, `račun ${f.j + 1}`), label("h3", 484, 34, "posle pokretanja")];
      const names = ["ništa", "samo prvi", "samo drugi", "oba"], ends = ["prenosa nije bilo", "novac nestao", "novac dvaput", "prenos urađen"];
      f.rows.forEach((r, k) => {
        const y = 48 + k * 52, on = k < f.n, ok = k === 0 || k === 3, now = k === f.n - 1 && !f.end && !f.look, hot = f.look && k === 1;
        m.push(mark.cell(`n${k}`, X[0], y, W[0], 42, names[k], { size: 14, state: now || hot ? "active" : on ? "seen" : "idle" }));
        r.forEach((v, c) => m.push(mark.cell(`v${k}_${c}`, X[c + 1], y, W[c + 1], 42, on ? v : "", { size: 16, state: !on ? "ghost" : v === f.old[c] ? "idle" : "active" })));
        m.push(mark.cell(`e${k}`, X[3], y, W[3], 42, on ? (hot ? "a možda je podignuto?" : ends[k]) : "", { size: 14, state: !on ? "ghost" : ok ? "found" : "compare" }));
      });
      m.push(mark.text("sum", 380, 296, f.end ? f.answer : `na oba računa pre prenosa: ${total(f.old)}`, { anchor: "middle", size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- zajednički crtež ----------
  const DATA = { x: 16, w: 192 }, PROG = { x: 262, y: 40, w: 236, h: 64 };
  const panel = (key, x, title, cells, f, { on = [], valid = true } = {}) => [label(`${key}l`, x + 4, 36, title), mark.cell(key, x, 46, DATA.w, 5 * 42 + 6, "", { state: valid ? "idle" : "dim" }),
    ...cells.map((v, i) => mark.cell(`${key}${i}`, x + 8, 52 + i * 42, DATA.w - 16, 36, `${i + 1}: ${v}`, { size: 15, state: on.includes(i) ? "active" : !valid ? "dim" : f.end ? (f.wrong ? "compare" : "found") : "idle" }))];
  const program = (f) => box("p", PROG, f.title ?? "program", { lines: [f.note], state: f.crash ? "compare" : f.title ? "active" : "idle" });
  const bottom = (f, cells) => mark.text("sum", 380, 306, `${f.end ? f.answer : `zbir ${total(cells)}`}; upisano brojeva: ${f.written}`, { anchor: "middle", size: 14, cls: "strong" });
  const good = (cells, start) => total(cells) === total(start);

  // ---------- 1. pravo u podatke ----------
  const place = {
    id: "pravo", tab: "1. Pravo u podatke", name: "Pravo u podatke", file: "in_place", title: "Upiši jedan račun, pa drugi", height: 326,
    lead: "Novi iznosi se izračunaju u memoriji i upišu na svoja mesta. Dva upisa po prenosu, i nijedan suvišan. Pad između njih ostavi pola prenosa.",
    pro: "Najmanje upisa koje je moguće, i nikakav oporavak", con: "Pad između dva upisa ostavi pogrešno stanje koje se ne vidi i ne može da se popravi",
    article: [
      ["Šta se izgubi", `
        <p>Oba nova iznosa postoje, ali samo u memoriji programa. Prvi stigne na disk, a drugi nestane sa programom. Na disku ne ostane ni iznos koji nedostaje, ni podatak da nešto nedostaje.</p>`],
      ["Može li provera zbira", `
        <p>Kad bi se negde čuvao ukupan zbir, videlo bi se da nešto nije u redu. Ali ni tada se ne bi znalo <b>koji</b> račun da se popravi. A i zbir je treći broj na disku, pa ni on ne može da se upiše zajedno sa prva dva.</p>`],
      ["Može li prvo drugi račun", `
        <p>Može, i tada pad stvori novac umesto da ga izgubi. Kao i svuda gde su dva upisa, redosled bira kvar, a ne uklanja ga.</p>`],
      ["Kada je dovoljno", `
        <p>Kad se menja samo <b>jedan</b> broj, ili kad podaci mogu da se naprave ponovo iz nečega drugog: keš, indeks za pretragu, umanjene slike. Tada se posle pada sve obriše i izračuna ispočetka.</p>`],
    ],
    frames({ cells: start, moves, data }) {
      const cells = [...start], f = [];
      let written = 0;
      const snap = (o) => f.push({ cells: [...cells], written, note: "radi", ...o });
      snap({ hl: ["pub cells: Vec<u32>,"], say: `Levo je disk, a u sredini program. Prenosa ima ${code(moves.length)}, a zbir svih računa je ${code(total(start))} i ne sme da se promeni.` });
      moves.forEach((m, k) => {
        const [i, a, j, b] = change(cells, m), t = `prenos ${k + 1}`;
        snap({ title: t, note: move(m), mem: [i, a, j, b], hl: ["let new = [(from, left), (to, right)];"], say: k ? `Prenos ${code(k + 1)}: ${code(move(m))}. Novi iznosi su u memoriji.` : `Prenos ${code(1)}: ${code(move(m))}. Novi iznosi su izračunati, i postoje <b>samo u memoriji</b>.` });
        cells[i] = a; written++;
        if (k + 1 === data) {
          snap({ title: t, note: "prvi upis", mem: [i, a, j, b], on: [i], hl: ["self.cells[at] = value;"], say: `Račun ${code(i + 1)} je na disku. Na redu je račun ${code(j + 1)}.` });
          snap({ crash: true, title: "pad", note: "memorija nestala", hl: ["self.power.step()?;"], say: `Pad. Iznos ${code(b)} za račun ${code(j + 1)} bio je samo u memoriji. Na disku je zbir ${code(total(cells))}.` });
          snap({ note: "ponovo pokrenut", hl: ["pub fn transfer(&mut self, from: usize, to: usize, sum: u32) -> Done {"], say: `Program se pokrene i nastavi sa onim što zatekne. Ništa mu ne kaže da je prenos ostao na pola.` });
        } else {
          cells[j] = b; written++;
          snap({ title: t, note: "oba upisa", on: [i, j], hl: ["self.cells[at] = value;"], say: k ? `Oba računa su upisana.` : `Oba računa su upisana, jedan pa drugi. Između njih je bio trenutak u kome je zbir bio pogrešan.` });
        }
      });
      snap({ end: true, wrong: !good(cells, start), note: "kraj", answer: result(cells), hl: ["pub struct Bank {"], say: good(cells, start) ? `Zbir je tačan, jer pada nije bilo. Upisanih brojeva je ${code(written)}, i manje od toga ne može.` : `Zbir je ${code(total(cells))}, a treba ${code(total(start))}. Svaki sledeći prenos je radio ispravno, i samo <b>zatrpao trag</b>.` });
      return f;
    },
    draw(f) {
      const m = [...panel("d", DATA.x, "podaci na disku", f.cells, f, { on: f.on }), ...program(f), label("ml", 270, 146, "novi iznosi, samo u memoriji")];
      [0, 1].forEach((k) => m.push(mark.cell(`m${k}`, 262, 158 + k * 46, 236, 38, f.mem ? `račun ${f.mem[2 * k] + 1}: ${f.mem[2 * k + 1]}` : f.crash ? "izgubljeno" : "", { size: 15, state: f.mem ? "active" : f.crash ? "compare" : "ghost" })));
      m.push(mark.link("w", PROG.x - 3, 72, DATA.x + DATA.w + 4, 72, { arrow: true, state: f.on ? "active" : "idle" }), bottom(f, f.cells));
      return m;
    },
  };

  // ---------- 2. nov primerak pa zamena ----------
  const copy = {
    id: "primerak", tab: "2. Nov primerak", name: "Nov primerak pa zamena", file: "copy_swap", title: "Napiši sve ispočetka, pa jednim upisom proglasi novo", height: 326,
    lead: "Važeći podaci se nikad ne diraju. Pored njih se napiše ceo nov primerak, a onda jedan jedini broj kaže koji važi. Jedan broj ne može da ostane na pola.",
    pro: "Pad nikad ne ošteti važeće stanje, i oporavak ne postoji", con: "Svaki prenos prepiše sve račune, ma koliko ih bilo",
    article: [
      ["Zašto je tačno", `
        <p>Dok <code>current</code> pokazuje na stari primerak, u novi može da se piše bilo šta i da se stane bilo gde. Upis u <code>current</code> je jedan broj, pa je pre njega sve staro, a posle njega sve novo. Test <code>copy_survives_a_crash_anywhere</code> prolazi pad pre svakog upisa.</p>`],
      ["Isto to sa fajlom", `
        <p>Nov sadržaj se upiše u <code>stanje.tmp</code>, pozove se <code>sync_all</code>, pa <code>fs::rename</code> preko starog imena. Na Linuxu je zamena imena <a href="https://man7.org/linux/man-pages/man2/rename.2.html">nedeljiva</a>: ko u tom trenutku otvara fajl, dobije ili stari ili nov. Bez <code>sync_all</code> pre zamene novo ime može da pokazuje na fajl čiji sadržaj još nije stigao na disk.</p>`],
      ["Koliko košta", `
        <p>Prenos menja dva računa, a upiše ih se koliko ih ima, i još jedan broj. Za 4 računa to je 5 brojeva, a za 1000 računa 1001. Proverava ih test <code>words_written_per_transfer</code>.</p>`],
      ["Kada je baš ovo pravo", `
        <p>Podešavanja, sačuvana igra, spisak od nekoliko stotina stavki: sve što staje u jedan mali fajl i ne menja se često. Tu je ovo bolje od dnevnika. Nema formata zapisa, nema oporavka, i stari primerak je usput i rezervna kopija.</p>`],
    ],
    frames({ cells: start, moves, data }) {
      const sides = [[...start], start.map(() => 0)], f = [];
      let cur = 0, written = 0;
      const snap = (o) => f.push({ sides: sides.map((s) => [...s]), cur, written, note: "radi", ...o }), side = (k) => ["levi", "desni"][k];
      snap({ hl: ["pub copies: [Vec<u32>; 2],"], say: `Na disku su dva primerka svih računa. Važi levi, i to piše u sredini, kao poseban broj.` });
      moves.forEach((m, k) => {
        const [i, a, j, b] = change(sides[cur], m), other = 1 - cur, next = [...sides[cur]], t = `prenos ${k + 1}`;
        next[i] = a; next[j] = b;
        if (k + 1 === data) {
          sides[other][0] = next[0]; written++;
          snap({ title: t, note: move(m), on: [0], hl: ["self.copies[other][at] = value;"], say: `Prenos ${code(k + 1)}: ${code(move(m))}. Piše se ${side(other)} primerak, od prvog računa redom.` });
          snap({ crash: true, title: "pad", note: "primerak nedovršen", hl: ["for (at, value) in new.into_iter().enumerate() {"], say: `Pad posle prvog računa. ${side(other) === "levi" ? "Levi" : "Desni"} primerak je mešavina starog i novog, ali <b>on ne važi</b>.` });
          snap({ note: "ponovo pokrenut", hl: ["pub fn cells(&self) -> &[u32] {"], say: `Program pročita koji primerak važi: ${code(side(cur))}. U njemu je stanje od pre prenosa, celo. Kupac nije dobio potvrdu, pa može da pokuša opet.` });
          return;
        }
        sides[other] = next; written += next.length;
        snap({ title: t, note: move(m), on: next.map((_, x) => x), hl: ["self.copies[other][at] = value;"], say: k ? `Prenos ${code(k + 1)}: ${code(move(m))}. Prepisuju se svi računi, i oni koji se ne menjaju.` : `Prenos ${code(1)}: ${code(move(m))}. U ${side(other)} primerak se upisuju <b>svi</b> računi, iako su se promenila dva. Važi i dalje ${side(cur)}.` });
        cur = other; written++;
        snap({ title: t, note: "zamena", flip: true, hl: ["self.current = other;"], say: k ? `Jednim upisom važi ${side(cur)}.` : `Jedan upis, i važi ${side(cur)} primerak. Ovaj trenutak <b>nema sredinu</b>: ceo prenos se vidi odjednom.` });
      });
      const cells = sides[cur];
      snap({ end: true, note: "kraj", answer: result(cells), hl: ["pub struct Bank {"], say: `Zbir je ${code(total(cells))}, kao na početku. Upisanih brojeva je ${code(written)}, za ${code(cells.length)} računa. Sa 1000 računa svaki prenos bi upisao 1001.` });
      return f;
    },
    draw(f) {
      const R = 552, m = [...panel("a", DATA.x, "levi primerak", f.sides[0], f, { on: f.cur === 1 ? f.on : [], valid: f.cur === 0 }), ...panel("b", R, "desni primerak", f.sides[1], f, { on: f.cur === 0 ? f.on : [], valid: f.cur === 1 }), ...program(f)];
      m.push(label("cl", 270, 150, "na disku, jedan broj"), mark.cell("cur", 262, 160, 236, 42, `važi ${["levi", "desni"][f.cur]}`, { size: 16, state: f.flip ? "active" : "found" }));
      m.push(f.cur === 0 ? mark.link("w", 259, 181, DATA.x + DATA.w + 4, 181, { arrow: true, state: f.flip ? "active" : "idle" }) : mark.link("w", 501, 181, R - 4, 181, { arrow: true, state: f.flip ? "active" : "idle" }));
      m.push(bottom(f, f.sides[f.cur]));
      return m;
    },
  };

  // ---------- 3. dnevnik ----------
  const PLACES = 2, WORDS = 5;
  const wal = {
    id: "dnevnik", tab: "3. Dnevnik pa podaci", name: "Write-ahead log", file: "wal", title: "Prvo zapiši šta će biti, pa onda uradi", height: 326, best: true,
    lead: "Pre nego što se dirne ijedan račun, u dnevnik se upišu oba nova iznosa i kontrolni zbir. Posle pada se ceo zapis izvrši ponovo, a nedovršen se odbaci.",
    pro: "Cena prenosa ne zavisi od broja računa; pad u podacima se popravi iz dnevnika", con: "Sve se upisuje dvaput, a oporavak, kontrolni zbir i čišćenje moraju da budu tačni",
    article: [
      ["Pravilo", `
        <p>Podaci se menjaju tek kad je zapis o izmeni <b>ceo na disku</b>. Odatle ime: dnevnik ide ispred podataka. PostgreSQL to u <a href="https://www.postgresql.org/docs/current/wal-intro.html">dokumentaciji</a> navodi kao suštinu cele metode.</p>`],
      ["Zašto je tačno", `
        <p>Pad ima samo dva mesta. Ako je usred dnevnika, podaci nisu ni dirnuti, a zapis se odbaci: prenosa nije bilo. Ako je usred podataka, zapis je ceo i u njemu piše sve što treba: prenos se dovrši. Odlučuje poslednji broj zapisa, i to je opet <b>jedan upis</b>.</p>
        <p>Test <code>wal_survives_a_crash_anywhere</code> prolazi pad pre svakog upisa, i uz svaki od njih i pad pre svakog upisa u samom oporavku.</p>`],
      ["Čemu kontrolni zbir", `
        <p>Prostor za dnevnik je uvek iste veličine, pa iza nedovršenog zapisa ne stoji praznina, nego stari brojevi. Po dužini se ne vidi dokle je novo. Zbir se računa iz sva četiri broja, pa ako neki nedostaje, ne slaže se. PostgreSQL uz svaki zapis čuva <a href="https://www.postgresql.org/docs/current/wal-reliability.html">CRC-32C</a>.</p>
        <p>Zbir u ovom kodu je kratak, da se vidi ideja. Za prave podatke uzmi gotov CRC.</p>`],
      ["Checkpoint: kad dnevnik sme da se pregazi", `
        <p>Zapis je potreban samo dok njegovi iznosi nisu u podacima. Kad jesu, prostor može ponovo da se koristi. Ali stari zapisi su tada i dalje <b>ispravni</b>, i oporavak bi ih izvršio preko novijih podataka.</p>
        <p>Zato svaki krug ima broj koji ulazi u kontrolni zbir. Checkpoint poveća taj broj, jednim upisom, i svi stari zapisi odjednom prestanu da važe. SQLite isto postiže brojevima koje zove <a href="https://www.sqlite.org/fileformat2.html#walformat"><i>salt</i></a>. Test <code>old_records_do_not_come_back</code> čuva ovo pravilo.</p>`],
      ["Urađeno, a niko nije potvrdio", `
        <p>Kad pad dođe posle zapisa, prenos se u oporavku dovrši, iako kupac nije dobio odgovor. Ako pokuša opet, biće dva prenosa. Dnevnik čuva podatke, a ne razgovor sa kupcem. Za to služi ključ, na stranici <a href="../idempotency/index.html">Idempotency and retries</a>.</p>`],
      ["Detalji u Rustu", `
        <p><code>body.into_iter().chain([check])</code> spaja četiri broja i zbir u jednu petlju, pa svih pet prolazi kroz isti <code>step</code>, i nijedan upis ne može da se zaboravi u testu.</p>
        <p><code>used</code> je samo u memoriji, i posle pada mu se ne veruje. Dokle dnevnik važi, oporavak zaključi iz samih zapisa.</p>
        <p>U pravom fajlu posle petlje stoji <code>sync_data</code>, a pre checkpoint-a isto to za podatke. Bez prvog zapis možda nije na disku kad podaci već jesu, i pravilo je prekršeno.</p>`],
    ],
    frames({ cells: start, moves, data, torn }) {
      const cells = [...start], log = Array.from({ length: PLACES }, () => ({ w: Array(WORDS).fill("0"), round: 0 })), f = [];
      let round = 1, used = 0, written = 0, told = false;
      const snap = (o) => f.push({ cells: [...cells], log: log.map((r) => ({ ...r, w: [...r.w] })), round, written, note: "radi", ...o });
      const check = () => { round++; used = 0; written++; };
      const recover = () => {
        for (let p = 0; p < PLACES; p++) {
          const r = log[p];
          if (r.round !== round) { snap({ title: "oporavak", note: `zapis ${p + 1} ne važi`, stop: p, hl: ["if check != [checksum(self.round, body)] {"], say: r.torn === round ? `Kontrolni zbir se ne slaže sa brojevima ispred njega. Zapis je <b>nedovršen</b>, pa je prenos kao da nije ni počeo. Podaci nisu ni dirnuti.` : `Sledeće mesto ne pripada ovom krugu, pa se zbir ne slaže. Tu je kraj dnevnika.` }); break; }
          const [i, a, j, b] = r.body, same = cells[i] === a && cells[j] === b, last = log[p + 1]?.round !== round, back = cells[i] !== a ? [i, a] : [j, b];
          cells[i] = a; cells[j] = b; written += 2;
          snap({ title: "oporavak", note: `zapis ${p + 1} važi`, read: p, on: [i, j], hl: ["if check != [checksum(self.round, body)] {", "self.apply(body)?;"], say: same ? `Zapis ${code(p + 1)} je ceo, i njegovi iznosi se upisuju. Već su bili u podacima, ali oporavak to ne zna i <b>ne mora da zna</b>: isti broj preko istog ne menja ništa.` : !last ? `Zapis ${code(p + 1)} je ceo, pa se izvršava opet. Račun ${code(back[0] + 1)} se time nakratko vrati na stariji iznos, ${code(back[1])}, jer ga je sledeći prenos već promenio. Ispraviće ga zapis iza ovog. Zato se zapisi izvršavaju <b>redom, i svi</b>.` : `Zapis ${code(p + 1)} je ceo, pa se izvršava opet: račun ${code(i + 1)} na ${code(a)}, račun ${code(j + 1)} na ${code(b)}. Prenos koji je pao na pola je <b>dovršen</b>.` });
        }
        check();
        snap({ title: "checkpoint", note: `nov krug: ${round}`, mark: true, hl: ["self.round += 1;"], say: `Sve važno je u podacima, pa počinje krug ${code(round)}. Jednim upisom stari zapisi prestaju da važe, a mesto može da se pregazi.` });
      };
      snap({ hl: ["pub log: Vec<u32>,"], say: `Pored podataka je i dnevnik, sa mestom za ${code(PLACES)} zapisa. U svakom je pet brojeva: račun, nov iznos, račun, nov iznos, i kontrolni zbir.` });
      moves.forEach((m, k) => {
        const t = `prenos ${k + 1}`;
        if (used === PLACES) { check(); snap({ title: "checkpoint", note: `nov krug: ${round}`, mark: true, hl: ["self.checkpoint()?;"], say: `Za prenos ${code(k + 1)} nema mesta. Raniji zapisi su već u podacima, pa više ne trebaju: broj kruga postaje ${code(round)}, i piše se od početka.` }); }
        const body = change(cells, m), [i, a, j, b] = body, words = [`r${i + 1}`, a, `r${j + 1}`, b, "zbir"], row = log[used];
        if (k + 1 === torn) {
          row.w = [...words.slice(0, 3), ...row.w.slice(3)]; row.round = 0; row.torn = round; written += 3;
          snap({ title: t, note: move(m), write: used, upto: 3, hl: ["self.log[self.used] = word;"], say: `Prenos ${code(k + 1)}: ${code(move(m))}. U dnevnik su stigla tri broja od pet.` });
          snap({ crash: true, title: "pad", note: "usred zapisa", hl: ["pub struct Crash;"], say: `Pad <b>usred zapisa</b>. Iza tri nova broja stoje stari. Podaci su netaknuti, jer se do njih nije ni stiglo.` });
          recover();
          return;
        }
        log[used] = { w: words, round, body }; written += 5;
        snap({ title: t, note: move(m), write: used, upto: 5, hl: ["let body = [from as u32, new.0, to as u32, new.1];", "self.log[self.used] = word;"], say: told ? `Prenos ${code(k + 1)}: ${code(move(m))}. Zapis ide u dnevnik, sa zbirom na kraju.` : `Prenos ${code(1)}: ${code(move(m))}. Prvo u dnevnik: novi iznosi, pa kontrolni zbir. Računi su i dalje stari, ali prenos <b>od ovog trenutka važi</b>.` });
        used++;
        if (k + 1 === data) {
          cells[i] = a; written++;
          snap({ title: t, note: "prvi račun", on: [i], hl: ["self.cells[pair[0] as usize] = pair[1];"], say: `Zatim podaci. Račun ${code(i + 1)} je upisan, na redu je račun ${code(j + 1)}.` });
          snap({ crash: true, title: "pad", note: "usred podataka", hl: ["pub struct Crash;"], say: `Pad <b>usred podataka</b>, kao i u prvom rešenju. Zbir na disku je ${code(total(cells))}. Ali iznos ${code(b)} ovog puta nije bio samo u memoriji: piše u dnevniku.` });
          recover();
        } else {
          cells[i] = a; cells[j] = b; written += 2;
          snap({ title: t, note: "podaci", on: [i, j], hl: ["self.apply(&body)"], say: told ? `Oba računa su upisana.` : `Tek sada se menjaju računi. Pad između ova dva upisa više ne šteti, jer u dnevniku piše kako se završava.` });
        }
        told = true;
      });
      snap({ end: true, wrong: !good(cells, start), note: "kraj", answer: result(cells), hl: ["pub struct Bank {"], say: `Zbir je ${code(total(cells))}, kao na početku. ${data ? `Prenos ${code(data)}, prekinut usred podataka, je dovršen. ` : ""}${torn ? `Prenos ${code(torn)}, prekinut usred zapisa, nije urađen nimalo. ` : ""}Upisanih brojeva je ${code(written)}: to je cena, i <b>ne raste sa brojem računa</b>.` });
      return f;
    },
    draw(f) {
      const X = 262, m = [...panel("d", DATA.x, "podaci na disku", f.cells, f, { on: f.on }), ...program(f), label("ll", 270, 150, "dnevnik na disku")];
      f.log.forEach((r, p) => r.w.forEach((w, c) => {
        const live = r.round === f.round, fresh = f.write === p && c < f.upto;
        m.push(mark.cell(`g${p}_${c}`, X + c * 96, 160 + p * 44, 92, 36, w, { size: 14, state: fresh || f.read === p ? "active" : f.stop === p ? "compare" : live ? "seen" : "dim" }));
      }));
      m.push(mark.cell("round", 580, 54, 160, 38, `krug ${f.round}`, { size: 15, state: f.mark ? "active" : "idle" }));
      m.push(mark.link("wd", PROG.x - 3, 72, DATA.x + DATA.w + 4, 72, { arrow: true, state: f.on && f.read == null ? "active" : "idle" }), mark.link("wl", 450, PROG.y + PROG.h + 3, 450, 156, { arrow: true, state: f.write != null ? "active" : "idle" }), mark.link("wr", X - 3, 178, DATA.x + DATA.w + 4, 178, { arrow: true, state: f.read != null ? "active" : "ghost" }), mark.link("wk", PROG.x + PROG.w + 3, 72, 576, 72, { arrow: true, state: f.mark ? "active" : "idle" }));
      m.push(bottom(f, f.cells));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: write-ahead log",
    verdict: () => `<p>Posle pada je stanje uvek ispravno, a cena prenosa ne zavisi od toga koliko računa ima. Pravo u podatke gubi novac. Nov primerak je isto tako siguran, ali svaki put prepiše sve.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad je podataka malo. Za 4 računa nov primerak upiše 5 brojeva po prenosu, a dnevnik 7. Uz to nema ni oporavka ni formata zapisa. Za jedan mali fajl uzmi zamenu fajla.</li>
      <li><b>I gde još:</b> svaka izmena se upiše dvaput, u dnevnik i u podatke, a posle pada treba vreme da se dnevnik pročita. Što je checkpoint ređi, to vreme je duže.</li>
      <li><b>Kada ga ne pisati:</b> kad može da se uzme gotov. SQLite i druge baze ga već imaju, a pravu proveru, pad pre svakog upisa, teško je napisati za ceo program.</li>
      <li><b>Brzina nije merena.</b> Prebrojani su upisani brojevi, a ne vreme.</li></ul>`,
    article: [
      ["Isti padovi, tri ishoda", `
        <p>Računi su 1000, 500, 200 i 50, ukupno 1750. Drugi prenos padne usred podataka. Kod dnevnika treći uz to padne usred zapisa.</p>
        <table><thead><tr><th></th><th>pravo u podatke</th><th>nov primerak</th><th>dnevnik</th></tr></thead><tbody>
        <tr><td>drugi prenos</td><td><b>pola</b></td><td>nije urađen</td><td>dovršen u oporavku</td></tr>
        <tr><td>treći prenos</td><td>urađen</td><td>urađen</td><td>nije urađen, zapis odbačen</td></tr>
        <tr><td>stanje na kraju</td><td>750, 700, 200, 0</td><td>750, 800, 200, 0</td><td>700, 700, 300, 50</td></tr>
        <tr><td>zbir</td><td><b>1650</b></td><td>1750</td><td>1750</td></tr>
        <tr><td>upisano brojeva</td><td>5</td><td>11</td><td>22, sa dva oporavka</td></tr></tbody></table>
        <p>Sve brojke proverava test <code>page_example</code>.</p>`],
      ["Koliko se upiše po prenosu", `
        <table><thead><tr><th>računa</th><th>pravo u podatke</th><th>nov primerak</th><th>dnevnik</th></tr></thead><tbody>
        <tr><td>4</td><td>2</td><td>5</td><td>7</td></tr>
        <tr><td>1000</td><td>2</td><td>1001</td><td>7</td></tr></tbody></table>
        <p>Uz dnevnik ide i po jedan upis za svaki checkpoint. Broji ih test <code>words_written_per_transfer</code>.</p>`],
      ["Zašto je dnevnik u bazi jeftiniji nego ovde", `
        <p>U ovom kodu podaci se upisuju odmah posle zapisa. Prava baza ih ostavi u memoriji, a na disk ih iznese kasnije, po više odjednom. Sme, jer je zapis već na disku. PostgreSQL navodi da je zato upisa <b>znatno manje</b>: za potvrdu transakcije dovoljno je da na disk stigne samo dnevnik, a ne i svaki fajl koji je izmenjen. Uz to se dnevnik piše redom, pa ga je jeftinije izneti na disk nego strane razbacane po fajlovima.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>pravo u podatke</th><th>nov primerak</th><th>dnevnik</th></tr></thead><tbody>
        <tr><td>prenos menja tri računa</td><td>još jedno mesto za pad</td><td>ništa</td><td>duži zapis</td></tr>
        <tr><td>milion računa</td><td>ništa</td><td>milion upisa po prenosu</td><td>ništa</td></tr>
        <tr><td>drugi računar sa istim podacima</td><td>šalje se sve</td><td>šalje se sve</td><td>šalju se samo zapisi</td></tr>
        <tr><td>stanje od juče u podne</td><td>ne može</td><td>ne može</td><td>stara kopija i zapisi od tada, ako se čuvaju</td></tr>
        <tr><td>brzo pokretanje posle pada</td><td>odmah</td><td>odmah</td><td>češći checkpoint</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Dnevnik starih vrednosti.</b> Prvo se sačuva kako je <i>bilo</i>, pa se menja na mestu, a posle pada se staro vrati. Tako radi <a href="https://www.sqlite.org/atomiccommit.html">rollback journal</a> u SQLite-u. Ista ideja, samo se prekinut posao poništava umesto da se dovrši.</li>
        <li><b>Strana upisana dopola.</b> Ovde se broj upiše ceo ili nikako. Baza piše strane od više sektora, i pad može da ostavi pola strane. PostgreSQL zato povremeno u dnevnik stavi <a href="https://www.postgresql.org/docs/current/wal-reliability.html">celu stranu</a>.</li>
        <li><b>Više prenosa u istom trenutku.</b> Zapisi različitih transakcija su tada izmešani, i svaka ima poseban zapis o potvrdi.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Šta gde stoji, i kojim redom", height: 250,
    frames: () => [
      { on: ["m", "l"], w: "ml", say: "<b>Zapis</b> ide prvi, i ide na kraj dnevnika. Kad je ceo na disku, kupcu sme da se kaže „urađeno“." },
      { on: ["m", "d"], w: "md", say: "<b>Podaci</b> se menjaju posle, kad stignu. Od njih posle pada ne zavisi ništa." },
      { on: ["l", "d"], w: "ld", say: "<b>Oporavak</b> je jedini koji dnevnik čita. Radi pri pokretanju, pre ijednog novog prenosa." },
      { on: ["l", "k"], w: "kl", say: "<b>Checkpoint</b> kaže dokle je dnevnik nepotreban. Bez njega bi rastao zauvek, a oporavak trajao sve duže." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), wr = (k) => ({ state: f.w === k ? "active" : "idle" }), M = { x: 30, y: 90, w: 160, h: 62 }, L = { x: 320, y: 24, w: 190, h: 62 }, D = { x: 320, y: 162, w: 190, h: 62 }, K = { x: 590, y: 24, w: 150, h: 62 };
      return [...box("m", M, "program", { lines: ["nestane pri padu"], state: st("m") }), ...box("l", L, "dnevnik", { lines: ["samo se dopisuje"], state: st("l") }), ...box("d", D, "podaci", { lines: ["menjaju se na mestu"], state: st("d") }), ...box("k", K, "checkpoint", { lines: ["broj kruga"], state: st("k") }),
        ...wire("ml", M, L, wr("ml")), ...wire("md", M, D, wr("md")), ...wire("ld", L, D, wr("ld")), ...wire("kl", K, L, wr("kl"))];
    },
  };
  const repeat = {
    label: "Pad usred oporavka: „dodaj 300“ naspram „postavi na 800“", height: 230,
    frames: () => [
      { n: 0, add: 500, set: 500, say: "Na računu je 500, i treba da bude 800. Levo dnevnik pamti <b>razliku</b>, a desno <b>nov iznos</b>." },
      { n: 1, add: 800, set: 800, say: "Prvi oporavak izvrši zapis. Oba oblika daju 800, pa se u probi razlika ne vidi." },
      { n: 1, add: 800, set: 800, crash: true, say: "Pad pre kraja oporavka. Zapis je i dalje u dnevniku, i niko nije zapisao da je već izvršen." },
      { n: 2, add: 1100, set: 800, say: "Drugi oporavak ga izvrši opet. Levo je 1100: novac je nastao <b>iz ničega</b>. Desno je i dalje 800." },
      { n: 2, add: 1100, set: 800, pick: true, say: "Zato zapis nosi nov iznos. Oporavak tada sme da se ponovi koliko god puta treba, i ne mora da pamti dokle je stigao." },
    ],
    draw(f) {
      const m = [];
      for (const [k, x, t, v] of [["a", 50, "dodaj 300", f.add], ["s", 420, "postavi na 800", f.set]]) {
        const ok = v === 800, best = f.pick && k === "s";
        m.push(label(`l${k}`, x + 4, 34, "zapis u dnevniku"), mark.cell(`r${k}`, x, 44, 290, 44, t, { size: 16, state: best ? "found" : "idle" }));
        m.push(label(`q${k}`, x + 4, 120, "na računu"), mark.cell(`v${k}`, x, 130, 290, 44, v, { size: 18, state: ok ? "found" : v === 500 ? "idle" : "compare" }));
      }
      m.push(mark.text("t", 380, 212, f.crash ? "pad usred oporavka" : f.pick ? "bira se nov iznos" : `oporavaka: ${f.n}`, { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  LC.start({
    title: "Write-ahead log", group: "Data", home: "architecture/index.html", strict: true, date: "2026-12-23",
    summary: "Izmena se prvo upiše u dnevnik sa kontrolnim zbirom, pa tek onda u podatke; posle pada se ceo zapis izvrši ponovo, a nedovršen odbaci.",
    input: {
      fields: [{ id: "cells", label: "računi", size: 18 }, { id: "moves", label: "prenosi (sa>na:iznos)", size: 24 }, { id: "data", label: "pad usred podataka kod prenosa (0: ne)", size: 3 }, { id: "torn", label: "pad usred dnevnika kod (0: ne)", size: 3 }],
      presets: [
        { label: "Oba pada", values: { cells: "1000, 500, 200, 50", moves: "1>2:300, 2>3:100, 4>1:50", data: "2", torn: "3" } },
        { label: "Pad usred podataka", values: { cells: "1000, 500", moves: "1>2:300, 2>1:100", data: "1", torn: "0" } },
        { label: "Pad usred dnevnika", values: { cells: "900, 100, 400", moves: "1>2:200, 1>3:300, 3>2:50", data: "0", torn: "2" } },
        { label: "Dnevnik se napuni", values: { cells: "1000, 500, 200, 50, 700", moves: "1>2:300, 2>3:100, 4>1:50, 5>4:250", data: "0", torn: "0" } },
      ],
      parse({ cells, moves, data, torn }) {
        const c = cells.split(/[\s,]+/).filter(Boolean), bad = c.find((t) => !/^\d{1,4}$/.test(t));
        if (bad) throw new Error(`„${bad}“: iznos na računu je ceo broj od 0 do 9999.`);
        if (c.length < 2 || c.length > 5) throw new Error("Za prikaz treba od 2 do 5 računa.");
        const list = c.map(Number), out = list.map(() => 0);
        const all = moves.split(",").map((t) => t.trim()).filter(Boolean).map((t) => {
          const [, a, b, s] = t.match(/^(\d)\s*>\s*(\d)\s*:\s*(\d{1,4})$/) ?? [];
          if (!a) throw new Error(`„${t}“: prenos se piše kao 1>2:300.`);
          if (+a < 1 || +b < 1 || +a > list.length || +b > list.length || a === b) throw new Error(`„${t}“: računi su različiti, od 1 do ${list.length}.`);
          if (+s < 1) throw new Error(`„${t}“: iznos mora da bude bar 1.`);
          out[a - 1] += +s;
          return [a - 1, b - 1, +s];
        });
        if (!all.length || all.length > 4) throw new Error("Za prikaz treba od 1 do 4 prenosa.");
        const low = out.findIndex((s, i) => s > list[i]);
        if (low >= 0) throw new Error(`Sa računa ${low + 1} odlazi ukupno ${out[low]}, a na početku ima ${list[low]}.`);
        for (const v of [data, torn]) if (!/^\d$/.test(v.trim()) || +v > all.length) throw new Error(`Pad: 0 ako ga nema, ili redni broj prenosa od 1 do ${all.length}.`);
        if (+data && +data === +torn) throw new Error("Isti prenos ne može da padne i usred dnevnika i usred podataka.");
        return { cells: list, moves: all, data: +data, torn: +torn };
      },
      random(rnd) {
        const pick = (k) => Math.floor(rnd() * k), n = 2 + pick(4), count = 1 + pick(4), cells = Array.from({ length: n }, () => 400 + pick(2000));
        const moves = Array.from({ length: count }, () => { const a = pick(n), b = (a + 1 + pick(n - 1)) % n; return [a, b, 1 + pick(100)]; });
        const data = pick(count + 1), torn = pick(count + 1);
        return { cells, moves, data, torn: torn === data ? 0 : torn };
      },
      // Ko je urađen: pravo u podatke ostavi samo prvu polovinu, primerak preskoči prenos, a dnevnik ga dovrši ili odbaci.
      valid({ cells, moves, data, torn }, answer, scene) {
        if (scene.id === "zadatak") return answer === "ispravnih stanja: 2 od 4";
        const end = [...cells];
        moves.forEach(([a, b, s], k) => {
          const at = k + 1;
          if (scene.id === "primerak" && at === data) return;
          if (scene.id === "dnevnik" && at === torn) return;
          end[a] -= s;
          if (!(scene.id === "pravo" && at === data)) end[b] += s;
        });
        return answer === `stanje ${end.join(" ")}; zbir ${end.reduce((x, y) => x + y, 0)}`;
      },
    },
    scenes: [task, place, copy, wal],
    compare,
    deep: {
      title: "Write-ahead log, dublje",
      figures: { "Struktura": roles, "Rešenje": repeat },
      article: [
        ["Problem", `
          <p>Izmena koja je u programu jedna, na disku je više upisa. Nedeljiv je samo jedan upis, i to mali. Između njih postoje stanja koja program nikad nije nameravao da pokaže, a pad ih učini trajnim.</p>`],
        ["Rešenje", `
          <p>Od više upisa se napravi jedan koji odlučuje. Svi ostali se ili pripreme pre njega, na mestu koje još ne važi, ili se posle njega dovrše, koliko god puta treba.</p>
          <p>Da bi „koliko god puta“ bilo tačno, zapis mora da kaže <b>nov iznos</b>, a ne razliku. Slika pokazuje zašto, a test <code>differences_do_not_survive_repeating</code> to računa.</p>`],
        ["Analogija", `
          <p>Magacioner preslaguje police. Pre nego što išta pomeri, u svesku napiše: „kutija 7 ide na policu B, kutija 9 na policu A“, i potpiše se. Ako mu pozli na pola posla, zamena otvori svesku i dovrši po njoj. Rečenica bez potpisa je nedovršena, pa se preskače, jer po pravilu bez potpisa ništa nije ni pomereno.</p>`],
        ["Struktura", `
          <ul><li><b>Zapis</b>: novi iznosi i mesto na koje idu, sa kontrolnim zbirom na kraju.</li>
          <li><b>Dnevnik</b>: zapisi redom kojim su nastali.</li>
          <li><b>Podaci</b>: pravo stanje, koje sme da kasni za dnevnikom.</li>
          <li><b>Oporavak</b>: čita od početka do prvog neispravnog zapisa, i upisuje.</li>
          <li><b>Checkpoint</b>: tačka do koje su podaci stigli dnevnik.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podataka je mnogo, a jedna izmena dira malo njih.</li>
          <li>Izmena dira više mesta, i mora da bude cela ili nikakva.</li>
          <li>„Urađeno“ mora da važi i kad nestane struje sekundu kasnije.</li></ul>
          <p>Ne primenjuje se kad ceo sadržaj staje u mali fajl; tada je zamena fajla prostija. Ni kad baza već postoji: ona ovo radi ispod svake transakcije.</p>`],
        ["Kako se implementira", `
          <ol><li>Zapis napravi samodovoljan: iz njega samog mora da se zna šta i gde se upisuje.</li>
          <li>Na kraj stavi kontrolni zbir, i u njega uključi broj kruga.</li>
          <li>Posle zapisa pozovi <code>sync_data</code> i proveri grešku. „Urađeno“ javi tek posle toga.</li>
          <li>Podatke menjaj posle. Smeju da čekaju u memoriji.</li>
          <li>Pri pokretanju prvo oporavak, pa tek onda novi poslovi.</li>
          <li>Checkpoint: prvo <code>sync_data</code> za podatke, pa nov broj kruga. Obrnut redosled baci zapise koji su još potrebni.</li>
          <li>Napiši test koji pada pre <b>svakog</b> upisa, i u oporavku takođe. Bez njega se greška u ovom kodu otkrije tek kod korisnika.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> jedan zapis pokrije izmenu na bilo koliko mesta.</li>
          <li><b>Za:</b> dnevnik je usput i spisak izmena koji može da se pošalje drugom računaru.</li>
          <li><b>Protiv:</b> greška u oporavku se ne vidi dok pada nema, a tada je najskuplja.</li>
          <li><b>Protiv:</b> dnevnik raste dok checkpoint čeka. Ako popuni disk, staju i upisi.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../event_sourcing/index.html"><b>Event sourcing</b></a> liči spolja, ali se zapis tamo čuva zauvek i govori šta se desilo u poslu. Ovde govori koji broj ide na koje mesto, i briše se čim stigne u podatke.</li>
          <li><a href="../../data_structures/lsm_tree/index.html"><b>LSM tree</b></a> drži nove podatke u memoriji, pa mu je dnevnik jedina zaštita od pada. Tamo je to jedna slika, a ovde ceo postupak.</li>
          <li><a href="../two_phase_commit/index.html"><b>Two-phase commit</b></a>: ista tačka odluke, samo za više baza. Zapis koordinatora mora na disk pre prve poruke.</li>
          <li><a href="../outbox/index.html"><b>Transactional outbox</b></a> koristi transakciju kao gotovu stvar. Ova stranica pokazuje šta je ispod nje.</li></ul>`],
      ],
    },
  });
})();
