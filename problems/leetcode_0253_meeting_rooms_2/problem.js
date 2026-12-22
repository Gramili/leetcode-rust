// Meeting Rooms II: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const meetings = (n) => `${n} ${plural(n, "sastanak", "sastanka", "sastanaka")}`;
  const rooms = (n) => `${n} ${plural(n, "soba", "sobe", "soba")}`;
  const roomsAcc = (n) => `${n} ${plural(n, "sobu", "sobe", "soba")}`;
  const MAX_N = 7, MAX_T = 30;

  // ---------- račun ----------
  const span = (m) => `${m.s}–${m.e}`;
  const byStart = (ms) => [...ms].sort((a, b) => a.s - b.s || a.e - b.e || a.i - b.i);
  const runningAt = (ms, t) => ms.filter((m) => m.s <= t && t < m.e);
  const peak = (ms) => Math.max(...ms.map((m) => runningAt(ms, m.s).length));
  /** Kao gomila u kodu: sastanak dobije sobu koja se prva prazni, ako je prazna, inače novu. */
  function assign(ms) {
    const free = [], room = new Map();
    for (const m of byStart(ms)) {
      const first = free.reduce((b, t, i) => (b < 0 || t < free[b] ? i : b), -1), r = first >= 0 && free[first] <= m.s ? first : free.length;
      free[r] = m.e; room.set(m, r);
    }
    return { room, count: free.length };
  }

  // ---------- crtanje ----------
  const X0 = 100, TOP = 24, LANE = 26, U = (ms) => 624 / Math.max(...ms.map((m) => m.e));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  const small = { cls: "label", size: 14 };
  const axis = (ms, base) => [mark.link("axis", X0 - 4, base + 2, X0 + 628, base + 2, {}), ...[...new Set(ms.flatMap((m) => [m.s, m.e]))].map((t) => mark.text("x" + t, X0 + t * U(ms), base + 18, t, { anchor: "middle", size: 12, cls: "label" }))];
  /** Trake sastanaka; `lane` kaže u kom su redu, `names` šta piše levo od redova. */
  function board(ms, look, { lane = (m) => ms.indexOf(m), lanes = ms.length, names = null, at = null } = {}) {
    const u = U(ms), base = TOP + lanes * LANE;
    return [...ms.map((m) => mark.cell("m" + m.i, X0 + m.s * u, TOP + lane(m) * LANE, (m.e - m.s) * u, 20, "", { over: true, state: look(m) })),
      ...(names ?? ms.map((m) => [`n${m.i}`, span(m), lane(m)])).map(([key, t, row]) => label(key, 20, TOP + row * LANE + 15, t, { size: 13 })), ...axis(ms, base),
      ...(at == null ? [] : [mark.link("line", X0 + at * u, TOP - 12, X0 + at * u, base, { state: "active" })])];
  }
  const below = (ms) => TOP + ms.length * LANE + 28;
  /** Red polja sa imenom levo. */
  const strip = (key, y, name, items, w = 46) => [label(key + "_n", 20, y + 21, name, { size: 13 }), ...items.map((o, i) => mark.cell(key + (o.key ?? i), X0 + i * w, y, w - 4, 32, o.t, { size: String(o.t).length > 3 ? 12 : 16, state: o.state, sub: o.sub }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Broj soba je najveća gužva", height: 300,
    lead: "Svaki sastanak traži sobu od početka do kraja. Koliko soba je najmanje potrebno da se svi održe? Ispostavlja se da odgovor zavisi od samo jednog trenutka u danu.",
    frames({ ms }) {
      const f = [], top = peak(ms), at = byStart(ms).find((m) => runningAt(ms, m.s).length === top).s, { count } = assign(ms);
      f.push({ say: `Na spisku ${plural(ms.length, "je", "su", "je")} ${meetings(ms.length)}. Sa ${roomsAcc(ms.length)} bi sigurno išlo, ali to je obično previše: soba se posle sastanka oslobodi za sledeći.` });
      f.push({ at, say: `Trenutak ${at}: tada ${plural(top, "traje", "traju", "traje")} ${meetings(top)}. Dva sastanka ne mogu u istu sobu u isto vreme, pa <b>treba bar</b> ${rooms(top)}.` });
      const meet = ms.map((m) => [m, ms.filter((o) => o !== m && o.s < m.e && m.s < o.e).length]).sort((a, b) => b[1] - a[1])[0];
      if (meet[1] + 1 > top) f.push({ who: meet[0], say: `Česta greška je da se broji sa koliko se drugih sastanak preklapa. ${span(meet[0])} se preklapa sa ${meet[1]}, ali <b>ne sa svima istovremeno</b>: dok neki od njih počnu, drugi se već završe. Važno je koliko ih traje u istom trenutku.` });
      f.push({ rooms: true, say: `A da li je toliko i <b>dovoljno</b>? Sastanci se dodeljuju redom po početku, i nova soba se otvara samo kad su sve zauzete. Kad se otvori soba broj ${top}, u ostalima se upravo nešto održava${top > 1 ? `, dakle tada traje baš ${meetings(top)}` : ""}. Više od najveće gužve zato nikad ne treba.` });
      f.push({ rooms: true, done: true, answer: count, say: `Odgovor je <b>${count}</b>. Potrebno je bar toliko i dovoljno je toliko, pa je pitanje o sobama postalo pitanje o vremenu: koliko sastanaka najviše traje istovremeno.` });
      return f;
    },
    draw(f, { ms }) {
      const { room, count } = assign(ms), hit = (m) => m !== f.who && m.s < f.who.e && f.who.s < m.e;
      const look = (m) => (f.done ? "found" : f.rooms ? "seen" : f.who ? (m === f.who ? "active" : hit(m) ? "compare" : "dim") : f.at != null ? (m.s <= f.at && f.at < m.e ? "compare" : "dim") : "idle");
      const o = f.rooms ? { lane: (m) => room.get(m), lanes: count, names: Array.from({ length: count }, (_, r) => ["r" + r, `soba ${r + 1}`, r]) } : { at: f.at };
      const note = f.done ? rooms(count) : f.rooms ? null : f.at != null ? `u trenutku ${f.at} istovremeno: ${runningAt(ms, f.at).length}` : f.who ? `preklapa se sa ${ms.filter(hit).length}, a soba treba ${count}` : null;
      return [...board(ms, look, o), ...(note ? [center("note", below(ms) + 26, note)] : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Za ${code("[[0, 30], [5, 10], [15, 20]]")} odgovor je 2: prvi sastanak drži jednu sobu ceo dan, a ostala dva mogu jedan za drugim u drugoj. Za ${code("[[7, 10], [2, 4]]")} je dovoljna jedna.</p>
        <p>Ovo je nastavak zadatka ${problem("0252", "meeting_rooms", "", "Meeting Rooms")}. Tamo je pitanje da li je dovoljna jedna soba. Tu su susedi po početku bili dovoljni, a ovde nisu: treba brojati, a ne samo naći sudar.</p>`],
      ["Zašto je odgovor baš najveća gužva", `
        <p>Tvrdnja ima dva dela. <b>Manje ne može</b>: u trenutku najveće gužve svaki od tih sastanaka mora da bude u svojoj sobi.</p>
        <p><b>Više ne treba</b>: neka se sobe dele redom po početku, a nova otvara samo kad nema slobodne. U trenutku otvaranja su sve ranije otvorene sobe zauzete, pa istovremeno traje toliko sastanaka koliko ima soba, računajući i novu. Broj soba zato nikad ne pređe najveću gužvu.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Sastanaka je od 1 do 10.000, a vremena su od 0 do 1.000.000.</li>
        <li>Početak je uvek pre kraja, a spisak nije uređen.</li>
        <li>Traži se samo broj, a ne i raspored po sobama. Dva od četiri rešenja koriste baš to.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Dodir.</b> Sastanak koji počinje u trenutku kad se drugi završava može u istu sobu. Kraj zato mora da se obradi pre početka.</li>
        <li><b>Preklapanje sa mnogima nije gužva.</b> Dugačak sastanak može da se preklapa sa deset drugih koji idu jedan za drugim. Sobe su tada dovoljne dve.</li>
        <li><b>Gužva samo na početku nekog sastanka.</b> Između dva početka broj može samo da opadne, pa je dovoljno gledati početke. To koristi gruba sila.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Prebroj na svakom početku", name: "Gruba sila po počecima", file: "brute_force", technique: ["Brute force"], title: "Ko sve traje kad neko počne", height: 300,
    time: "O(n²)", space: "O(1)",
    lead: "Broj istovremenih može da poraste samo kad neki sastanak počne. Zato se za svaki početak prebroje svi koji tada traju, i uzme najveći broj.",
    pro: "Prevod definicije u kod; ne traži ni uređivanje ni memoriju", con: "Za 10.000 sastanaka je to sto miliona provera",
    why: [["Prednost", "Vidi se da je tačno, pa služi kao uzor za ostale."], ["Mana", "Na svakom početku se ponovo pitaju i oni koji su davno gotovi."]],
    frames({ ms }) {
      const f = []; let best = 0, told = false;
      f.push({ best, hl: ["let mut rooms = 0;"], say: `Na slici je ${meetings(ms.length)}. Za svaki se postavlja uspravna linija na njegov početak i broje se trake koje preseca.` });
      ms.forEach((m, i) => {
        const on = runningAt(ms, m.s), grew = on.length > best, touch = ms.filter((x) => x.e === m.s); best = Math.max(best, on.length);
        f.push({ at: m.s, now: m, best, seen: i + 1, hl: grew ? ["rooms = rooms.max(running);"] : [".filter(|m| m[0] <= now && now < m[1])"], say: `Početak ${m.s}: ${plural(on.length, "traje", "traju", "traje")} ${on.map(span).join(", ")}, ukupno ${on.length}. ${grew ? "To je najviše do sada." : `Najviše je i dalje ${best}.`}${touch.length && !told ? ` ${span(touch[0])} se ne računa: završava se baš tada, a uslov je ${code("now < kraj")}, strogo manje.` : ""}` });
        if (touch.length) told = true;
      });
      f.push({ best, done: true, answer: best, hl: ["rooms as i32"], say: `Odgovor je <b>${best}</b>, posle ${ms.length} · ${ms.length} = ${ms.length ** 2} provera.` });
      return f;
    },
    draw: (f, { ms }) => [...board(ms, (m) => (f.at == null ? (f.done ? "seen" : "idle") : m.s <= f.at && f.at < m.e ? (m === f.now ? "active" : "compare") : "dim"), { at: f.at }), center("c", below(ms) + 26, f.done ? rooms(f.best) : `najviše do sada: ${f.best}`, f.done ? {} : small)],
    article: [
      ["Ideja", `<p>Broj istovremenih sastanaka se kroz dan menja, ali raste samo na počecima. Najveća vrednost je zato dostignuta baš na nekom početku, i dovoljno je pogledati n trenutaka umesto cele ose.</p>`],
      ["Zašto je tačno", `<p>Uzmi trenutak najveće gužve i vrati se unazad do poslednjeg početka. Na tom putu niko nije počeo, pa su svi koji traju u gužvi trajali i tada. Broj na tom početku je dakle bar toliki.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b>: n početaka puta n sastanaka. <b>Memorija, O(1)</b>.</p>`],
      ["Šta se radi uzalud", `<p>Na dva bliska početka traju skoro isti sastanci. Ostala rešenja zato ne broje ispočetka: idu kroz vreme i pamte samo promenu.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("filter")} dobija referencu na element iteratora, a ovde je i sam element referenca. ${code("m[0]")} ipak radi, jer se kroz reference pri indeksiranju prolazi samo.</li>
        <li>${code("count()")} vraća ${code("usize")}, pa se u ${code("i32")} pretvara tek na kraju.</li></ul>`],
    ],
  };

  // ---------- 2. gomila ----------
  const heapScene = {
    id: "gomila", tab: "2. Gomila soba", name: "Gomila soba po kraju", file: "room_heap", technique: ["Greedy", "Sorting"], title: "Pitaj samo sobu koja se prva prazni", height: 380,
    time: "O(n log n)", space: "O(n)",
    lead: "Sastanci ulaze redom po početku. Gomila čuva kada se koja soba prazni, a na vrhu je najranija. Ako ni ona nije slobodna, nije nijedna.",
    pro: "Zaista dodeljuje sobe, pa se uz malo dopune vidi ko je gde", con: "Kad mnogo sastanaka traje istovremeno, gomila je velika i svaki korak je skuplji",
    why: [["Prednost", "Kad treba i raspored, a ne samo broj, ovo je pravo rešenje."], ["Mana", "Pamti koji kraj pripada kojoj sobi, a zadatak to ne pita."]],
    frames({ ms }) {
      const f = [], order = byStart(ms), placed = new Map(), heap = []; let count = 0, told = false;
      const snap = (o) => f.push({ placed: new Map(placed), count, heap: heap.map((h) => ({ ...h })), ...o });
      const up = () => heap.sort((a, b) => a.e - b.e || a.r - b.r);
      snap({ hl: ["meetings.sort_unstable_by_key(|meeting| meeting.0);"], say: `Sastanci su uređeni po početku: ${order.map(span).join(", ")}. Nijedna soba još nije otvorena.` });
      for (const m of order) {
        const top = heap[0];
        if (top && top.e <= m.s) {
          const was = top.e; placed.set(m, top.r); top.e = m.e; const r = top.r; up();
          snap({ now: m, r, hl: ["rooms.pop();", "rooms.push(Reverse(end));"], say: `${span(m)}: prva se prazni soba ${r + 1}, u ${was}${was === m.s ? ", tačno kad ovaj počinje" : ""}. Ulazi u nju, a u gomili ${was} postaje ${m.e}. Broj soba ostaje ${count}.` });
        } else {
          placed.set(m, count); heap.push({ e: m.e, r: count }); count++; const r = count - 1; up();
          snap({ now: m, r, hl: [top ? "if rooms.peek().is_some_and(|free_at| free_at.0 <= start) {" : "let mut rooms: BinaryHeap<Reverse<i32>> = BinaryHeap::new();"], say: top ? `${span(m)}: najranije se prazni soba ${top.r + 1}, u ${top.e}, a to je posle ${m.s}.${told ? "" : " Ostale se prazne još kasnije, pa ih ne treba ni pitati."} Otvara se soba ${count}.` : `${span(m)}: nema nijedne sobe, pa se otvara prva. U gomilu ide trenutak kad se prazni, ${m.e}.` });
          if (top) told = true;
        }
      }
      snap({ done: true, answer: count, hl: ["rooms.len() as i32"], say: `U gomili ${plural(count, "je", "su", "je")} ${rooms(count)}, i to je odgovor: <b>${count}</b>. Gomila nikad ne opada: skine se najviše jedan kraj, a uvek se doda nov.` });
      return f;
    },
    draw(f, { ms }) {
      const n = f.count, lanes = Math.max(1, assign(ms).count), done = [...f.placed.keys()], u = U(ms), y = TOP + lanes * LANE + 48;
      const left = byStart(ms).filter((m) => !f.placed.has(m));
      return [...done.map((m) => mark.cell("m" + m.i, X0 + m.s * u, TOP + f.placed.get(m) * LANE, (m.e - m.s) * u, 20, "", { over: true, state: f.done ? "found" : m === f.now ? "active" : "seen" })),
        ...Array.from({ length: lanes }, (_, r) => label("r" + r, 20, TOP + r * LANE + 15, r < n ? `soba ${r + 1}` : "–", { size: 13 })), ...axis(ms, TOP + lanes * LANE),
        ...(f.now ? [mark.link("line", X0 + f.now.s * u, TOP - 12, X0 + f.now.s * u, TOP + lanes * LANE, { state: "active" })] : []),
        ...strip("h", y, "gomila", f.heap.length ? f.heap.map((h) => ({ key: "r" + h.r, t: h.e, sub: `s. ${h.r + 1}`, state: f.done ? "found" : h.r === f.r ? "active" : "seen" })) : [{ key: "none", t: "–", state: "ghost" }]),
        ...strip("w", y + 66, "čekaju", left.length ? left.map((m) => ({ key: "m" + m.i, t: span(m), state: "idle" })) : [{ key: "none", t: "–", state: "ghost" }], 64)];
    },
    article: [
      ["Ideja", `<p>Ovako bi radila osoba na prijavnici. Kad neko dođe, pogleda se koja se soba prva prazni. Ako je već prazna, ulazi tamo, a ako nije, otvara se nova. Ostale sobe nema smisla pitati, jer se prazne još kasnije.</p>`],
      ["Zašto je tačno", `<p>Nova soba se otvori samo kad je i najraniji kraj posle početka novog sastanka. Tada su sve otvorene sobe zauzete u istom trenutku, pa bez nove zaista ne može. Broj soba je zato uvek jednak najvećoj dosadašnjoj gužvi.</p>`],
      ["Zašto je dovoljan jedan pop", `<p>U trenutku novog početka može da bude slobodno i više soba. Skida se ipak samo jedna, ona koja će biti ponovo zauzeta. Ostale ostaju u gomili sa svojim starim krajem. Time gomila ne pamti „zauzete“, nego <b>sve otvorene</b> sobe, i njena dužina na kraju je odgovor.</p>
        <p>Drugi oblik skida sve završene i uz to pamti najveću dužinu. Tačan je i on, samo ima jednu promenljivu više.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: uređivanje, pa za svaki sastanak najviše jedno skidanje i jedno dodavanje. <b>Memorija, O(n)</b>: spisak parova i gomila, koja u najgorem slučaju ima sve sastanke.</p>`],
      ["Kad treba i raspored", `<p>Dovoljno je da se uz kraj čuva i broj sobe: ${code("Reverse((kraj, soba))")}. Tačno to radi praktičan oblik ovog rešenja u zbirci metoda, funkcija ${code("assign")}. Animacija takođe crta sobe tako, a kod sa stranice pamti samo krajeve, jer se traži samo broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("binaryheap", "BinaryHeap")} na vrhu drži najveći. Omotač ${code("Reverse")} okreće poređenje, pa na vrh dođe najraniji kraj. Vidi ${concept("reverse", "Reverse")}.</li>
        <li>${code("peek()")} daje ${code("Option<&Reverse<i32>>")}, a sam broj je ${code("free_at.0")}.</li>
        <li>Umesto ${code("pop")} i ${code("push")} može ${code("peek_mut")}, koji zameni vrh na mestu.</li></ul>`],
    ],
  };

  // ---------- 3. promene na osi ----------
  const diff = {
    id: "promene", tab: "3. Promene na osi", name: "Promene na osi vremena", file: "difference_array", technique: ["Difference array", "Prefix sums"], title: "Na početku plus jedan, na kraju minus jedan", height: 400,
    time: "O(n + h)", space: "O(h)",
    lead: "Za svaki trenutak se upiše samo promena: koliko sastanaka tada počne, manje koliko se završi. Jedan prolaz sleva sabira promene, i zbir je u svakom trenutku broj sastanaka koji traju.",
    pro: "Bez uređivanja i bez poređenja sastanaka; za hiljade sastanaka na kratkoj osi ubedljivo najbrže", con: "Prolazi celu osu: za vreme do 1.000.000 je sporije i od uređivanja",
    why: [["Prednost", "Hiljade sastanaka u minutima jednog dana, uz niz od 1.441 broja."], ["Mana", "Cena zavisi od najkasnijeg kraja, i kad je sastanak samo jedan."]],
    frames({ ms }) {
      const f = [], last = Math.max(...ms.map((m) => m.e)), change = Array(last + 1).fill(0); let running = 0, best = 0, told = false;
      f.push({ change: [...change], hl: ["let mut change = vec![0_i32; last as usize + 1];"], say: `Najkasniji kraj je ${last}, pa ima ${last + 1} ${plural(last + 1, "mesto", "mesta", "mesta")}, od 0 do ${last}. Svuda piše 0: ništa se još ne menja.` });
      ms.forEach((m, i) => {
        const both = change[m.s] < 0 || change[m.e] > 0; change[m.s]++; change[m.e]--;
        f.push({ change: [...change], now: m, hl: ["change[meeting[0] as usize] += 1;", "change[meeting[1] as usize] -= 1;"], say: `${span(m)}: na mestu ${m.s} plus jedan, na mestu ${m.e} minus jedan.${i === 0 && m.e - m.s > 1 ? " Mesta između se ne diraju, ma koliko sastanak trajao." : ""}${both && !told ? " Na istom mestu se jedan završava, a drugi počinje, i promene se ponište. Zato dodir ne traži novu sobu." : ""}` });
        if (both) told = true;
      });
      const sums = [];
      change.forEach((d, t) => {
        running += d; sums.push(running); const grew = running > best; best = Math.max(best, running);
        if (d) f.push({ change: [...change], sums: [...sums], at: t, best, hl: grew ? ["running += delta;", "rooms = rooms.max(running);"] : ["running += delta;"], say: `Mesto ${t}: promena ${d > 0 ? "+" + d : "−" + -d}, pa sada ${plural(running, "traje", "traju", "traje")} ${running}. ${grew ? "Najviše do sada." : running ? `Najviše je ${best}.` : t === last ? "Svi su završeni." : "Trenutno nema nikoga."}` });
      });
      f.push({ change: [...change], sums: [...sums], best, done: true, answer: best, hl: ["for delta in change {"], say: `Odgovor je <b>${best}</b>. Sastanci nisu ni uređivani ni poređeni: ${2 * ms.length} ${plural(2 * ms.length, "upis", "upisa", "upisa")} i jedan prolaz kroz ${last + 1} ${plural(last + 1, "mesto", "mesta", "mesta")}.` });
      return f;
    },
    draw(f, { ms }) {
      const y = below(ms) + 26, n = f.change.length, w = Math.min(27, 648 / n), x = (t) => 90 + t * w, sg = (d) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "");
      return [...board(ms, (m) => (m === f.now ? "active" : f.at != null ? (m.s <= f.at && f.at < m.e ? "compare" : "dim") : f.done ? "seen" : "idle"), { at: f.at }),
        label("cl", 20, y + 18, "change", { size: 13 }), ...f.change.map((d, t) => mark.cell("c" + t, x(t), y, w - 2, 26, sg(d), { size: 12, state: t === f.at || (f.now && (t === f.now.s || t === f.now.e)) ? "active" : d ? "seen" : "ghost" })),
        ...f.change.map((_, t) => label("i" + t, x(t) + w / 2 - 1, y + 40, t, { anchor: "middle", size: 10 })),
        ...(f.sums ? [label("sl", 20, y + 72, "zbir", { size: 13 }), ...f.sums.map((v, t) => mark.cell("s" + t, x(t), y + 54, w - 2, 26, v, { size: 13, state: t === f.at ? "active" : f.done && v === f.best ? "found" : v ? "seen" : "ghost" }))] : [])];
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("niz-razlika", "niz razlika")}. Umesto da se svakom trenutku sastanka doda jedan, zapišu se samo dve promene: gde nešto počinje i gde prestaje. Ostatak uradi sabiranje sleva nadesno.</p>`],
      ["Zašto je tačno", `<p>Zbir promena do trenutka t je broj sastanaka koji su do tada počeli, manje broj onih koji su se do tada završili. To su tačno oni koji u t traju. Kraj se pri tom računa kao završen već na svom mestu, pa sastanak ne zauzima sobu u trenutku kraja.</p>`],
      ["Zašto ovde nema pitanja o redosledu", `<p>Kod uređenih događaja mora da se pazi da kraj dođe pre početka kad padnu u isti trenutak. Ovde se oba upisuju na isto mesto i saberu pre nego što se zbir pogleda, pa je dodir rešen sam od sebe.</p>`],
      ["Veza sa zadatkom 252", `<p>Tamo ${problem("0252", "meeting_rooms", "osa", "treće rešenje")} popunjava svako polje sastanka, a sme jer staje čim nađe zauzeto, pa ukupno ne upiše više od h polja. Ovde sastanci smeju da se preklapaju, i popunjavanje bi bilo O(n · h). Zato se upisuju samo krajevi.</p>`],
      ["Složenost", `<p><b>Vreme, O(n + h)</b>, <b>memorija, O(h)</b>, gde je h najkasniji kraj. Za 1.000.000 je to niz od 4 MB, koji se napravi i ceo pročita, i kad je sastanaka deset. Za minute jednog dana je 1.441 broj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Niz je duži za jedan, jer i mesto ${code("last")} dobija promenu. Bez toga bi upis kraja izašao iz niza i prekinuo program.</li>
        <li>Promene su ${code("i32")}, a ne ${code("u32")}: na mestu gde se više njih završava broj je negativan.</li>
        <li>Zbir usput može da se napiše i sa ${concept("scan", "scan")}, pa ${code("max()")}. Petlja ovde jasnije pokazuje dve promenljive.</li></ul>`],
    ],
  };

  // ---------- 4. dva uređena niza ----------
  const twoArrays = {
    id: "dva_niza", tab: "4. Počeci i krajevi odvojeno", name: "Počeci i krajevi odvojeno", file: "two_sorted_arrays", best: true, technique: ["Sorting", "Sweep line", "Two pointers"], title: "Nije važno ko je izašao, nego da je neko izašao", height: 390,
    time: "O(n log n)", space: "O(n)",
    lead: "Počeci se urede za sebe, krajevi za sebe. Na svakom početku se pita samo jedno: da li se do tada završio neki sastanak čija soba još nije preuzeta?",
    pro: "Dva niza običnih brojeva, bez gomile; ne zavisi od dužine ose", con: "Zna samo broj soba, a ne i ko je u kojoj",
    why: [["Zašto ovo", "Najbrže kad mnogo sastanaka traje istovremeno. Kad ih je malo, gomila je za hiljade sastanaka nešto brža."], ["Kada ne", "Kad treba raspored po sobama (gomila), ili kad je osa kratka (promene)."]],
    frames({ ms }) {
      const f = [], S = ms.map((m) => m.s).sort((a, b) => a - b), E = ms.map((m) => m.e).sort((a, b) => a - b); let open = 0, reused = 0, told = false;
      f.push({ raw: true, open, reused, hl: ["let pairs = intervals.iter().map(|m| (m[0], m[1]));"], say: "Svaki sastanak se rastavi na dva broja. Počeci idu u jedan niz, a krajevi u drugi." });
      f.push({ open, reused, hl: ["starts.sort_unstable();", "ends.sort_unstable();"], say: `Svaki niz se uredi za sebe. Početak i kraj na istom mestu više <b>ne pripadaju istom sastanku</b>, i to ne smeta: za broj soba je važno samo da se neka ispraznila.` });
      S.forEach((s, i) => {
        const e = E[reused];
        if (e <= s) {
          reused++;
          f.push({ i, j: reused - 1, open, reused, take: true, hl: ["reused += 1;"], say: `Početak ${s}: najraniji neiskorišćen kraj je ${e}${e === s ? ", dakle u istom trenutku" : ""}. Ta soba je prazna i preuzima se. Broj soba ostaje ${open}.${e === s && !told ? " Zbog dodira je uslov „manje ili jednako“." : ""}` });
          if (e === s) told = true;
        } else {
          open++;
          f.push({ i, j: reused, open, reused, hl: ["rooms += 1;"], say: `Početak ${s}: najraniji neiskorišćen kraj je ${e}, a to je tek posle. ${open === 1 ? "Nijedna soba još nije otvorena, pa se otvara prva." : `Nijedna otvorena soba nije slobodna, pa se otvara nova, ${open}. po redu.`}` });
        }
      });
      f.push({ open, reused, done: true, answer: open, hl: ["pub fn min_meeting_rooms(intervals: Vec<Vec<i32>>) -> i32 {"], say: `Svaki početak je ili otvorio sobu (${open}) ili preuzeo postojeću (${reused}). Odgovor je <b>${open}</b>. ${ms.length - reused === 1 ? "Kraj koji nije iskorišćen je onaj" : "Krajevi koji nisu iskorišćeni su oni"} posle kojih niko nije tražio sobu.` });
      return f;
    },
    draw(f, { ms }) {
      const n = ms.length, y = below(ms) + 24, S = ms.map((m) => m.s), E = ms.map((m) => m.e); if (!f.raw) { S.sort((a, b) => a - b); E.sort((a, b) => a - b); }
      const at = f.i != null ? S[f.i] : null;
      return [...board(ms, (m) => (at != null ? (m.s <= at && at < m.e ? "compare" : "dim") : f.done ? "seen" : "idle"), { at }),
        ...strip("s", y, "starts", S.map((t, i) => ({ t, state: i === f.i ? "active" : f.done || i < f.i ? "seen" : "idle" }))),
        ...strip("e", y + 48, "ends", E.map((t, j) => ({ t, state: j === f.j ? (f.take ? "found" : "compare") : j < f.reused ? "ghost" : "idle" }))),
        label("q1", 470, y + 21, f.raw ? "red po red kao na spisku" : f.i != null ? (f.take ? `${E[f.j]} ≤ ${at}: ima slobodne` : `${E[f.j]} > ${at}: nema slobodne`) : "svaki niz uređen za sebe"),
        mark.text("q2", 470, y + 60, `soba: ${f.open}`, { size: 17, cls: "strong" }), label("q3", 570, y + 60, `preuzimanja: ${f.reused}`)];
    },
    article: [
      ["Ideja", `<p>Gomila pamti koja se soba kada prazni. Zadatak to ne pita. Ako se zaboravi ko je gde, ostaje pitanje sa dva brojača: koliko ih je do sada počelo, i koliko se završilo. Za to su dovoljna dva uređena niza brojeva i po jedan pokazivač u svakom. To je ${concept("pokretna-linija", "pokretna linija")} čiji su događaji podeljeni u dva spiska.</p>`],
      ["Zašto sme da se zaboravi ko je čiji", `
        <p>Broj sastanaka koji traju u trenutku t je broj početaka do t manje broj krajeva do t. Ni u jednom od ta dva broja se ne vidi koji kraj pripada kom početku. Zamene li se krajevi dva sastanka, zbir ostaje isti u svakom trenutku.</p>
        <p>Jedino što sme da zabrine je kraj koji dođe pre svog početka. To se ne dešava: do trenutka t se ne može završiti više sastanaka nego što ih je počelo.</p>`],
      ["Šta tačno broji reused", `<p>Pokazivač stoji na najranijem kraju koji nije preuzet. Na svakom početku se pomeri najviše za jedan, jer jedan sastanak traži jednu sobu. Zato ${code("rooms")} nije broj sastanaka koji sada traju, nego broj soba otvorenih do sada, i ne opada. Kraj koji je prošao a nije iskorišćen je prazna soba koja čeka.</p>`],
      ["Zašto indeks ne izlazi iz niza", `<p>Pre i-tog početka je obrađeno i početaka, pa je ${code("reused")} najviše i, a to je manje od n. Čim je ${code("reused")} jednak i, svi raniji su iskorišćeni, a naredni kraj po redu je veći od tekućeg početka, jer bi inače više sastanaka završilo nego počelo.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b>: dva uređivanja, pa jedan prolaz. <b>Memorija, O(n)</b>: dva niza, za 10.000 sastanaka 80 KB.</p>`],
      ["Zamke", `
        <ul><li><b>Uslov ${code("<=")}.</b> Sa ${code("<")} bi svaki dodir otvorio novu sobu.</li>
        <li><b>${code("while")} umesto ${code("if")}.</b> Kad bi se preskočili svi prošli krajevi, a broj soba samo povećavao, prazne sobe bi se zaboravljale i broj bi bio prevelik. Petlja je u redu samo ako se broje sastanci koji traju i uz to pamti najveći.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("unzip()")} jednim prolazom od parova napravi dva niza. To je obrnuto od ${concept("zip", "zip")}.</li>
        <li>${code("sort_unstable")} ne čuva redosled jednakih, a kod običnih brojeva se to ne može ni primetiti. Vidi ${concept("sortiranje", "Sorting")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 253, title: "Meeting Rooms II", difficulty: "Srednje", url: "https://leetcode.com/problems/meeting-rooms-ii/",
    meta: {
      date: "2026-12-22",
      card: "najvece-istovremeno",
      summary: "Najmanji broj soba za sve sastanke, odnosno koliko ih najviše traje istovremeno.",
      topics: ["Array", "Intervals"],
      techniques: ["Brute force", "Difference array", "Greedy", "Prefix sums", "Sorting", "Sweep line", "Two pointers"],
      structures: ["BinaryHeap", "Vec"],
      rust: ["BinaryHeap", "is_some_and and is_none_or", "Reverse", "sort_unstable_by_key", "zip"],
    },
    input: {
      fields: [{ id: "m", label: "sastanci (početak kraj; …)", size: 48 }],
      presets: [
        { label: "Sobe se preuzimaju, sa dodirom", values: { m: "5 9; 1 5; 10 14; 2 8; 3 4; 8 12" } },
        { label: "LeetCode 1", values: { m: "0 30; 5 10; 15 20" } },
        { label: "LeetCode 2", values: { m: "7 10; 2 4" } },
        { label: "Zamka: preklapa se sa četiri, a sobe su dve", values: { m: "0 20; 1 4; 5 8; 9 12; 13 18" } },
        { label: "Svi u nizu, jedna soba", values: { m: "8 12; 0 4; 4 8; 12 16" } },
        { label: "Svi istovremeno", values: { m: "1 9; 2 8; 3 7; 4 6" } },
      ],
      parse(q) {
        const rows = q.m.replace(/\]\s*,?\s*\[/g, ";").replace(/[[\]]/g, "").split(";").map((t) => t.trim()).filter(Boolean);
        if (!rows.length || rows.length > MAX_N) throw new Error(`sastanci: za prikaz treba od 1 do ${MAX_N}.`);
        return { ms: rows.map((t, i) => {
          const p = t.split(/[\s,–-]+/);
          if (p.length !== 2 || p.some((x) => !/^\d{1,2}$/.test(x))) throw new Error(`sastanci: „${t}“ treba da bude dva cela broja, početak i kraj.`);
          const [s, e] = p.map(Number);
          if (s >= e || e > MAX_T) throw new Error(`sastanci: kod „${t}“ početak mora da bude pre kraja, a kraj najviše ${MAX_T}.`);
          return { i, s, e };
        }) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = 4 + r(MAX_T - 3), long = 1 + r(top);
        return { ms: Array.from({ length: 1 + r(MAX_N) }, (_, i) => { const s = r(top); return { i, s, e: Math.min(top, s + 1 + r(long)) }; }) };
      },
      /** Nezavisno od scena: za svaki deo vremena prebroj ko ga traži. */
      valid: ({ ms }, ans) => ans === Math.max(...Array.from({ length: MAX_T }, (_, t) => ms.filter((m) => m.s <= t && t < m.e).length)),
    },
    scenes: [task, brute, heapScene, diff, twoArrays],
    compare: {
      nLabel: "broj sastanaka",
      layouts: [["few", "kratki, malo istovremenih"], ["many", "dugi, mnogo istovremenih"], ["day", "minuti jednog dana, osa 1.440"]],
      race: [10, 100, 1000],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija druge sastanke. U prva dva rasporeda su vremena do 1.000.000. U vreme ulazi i oslobađanje ulaznog spiska, jednako za sva rešenja.",
      verdictTitle: "Izabrano: počeci i krajevi odvojeno",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, f = at("few", N), m = at("many", N), d = at("day", N), s = at("few", 10);
        const names = { brute_force: "gruba sila", room_heap: "gomila", difference_array: "promene" }, kinds = { few: "malo istovremenih", many: "mnogo istovremenih", day: "minuti dana" };
        // Po rešenju i rasporedu jedan red: na kojim veličinama, i gde je razlika najveća.
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).map((k) => [l, k, bench[l].filter((r) => r[k] < r.two_sorted_arrays * 0.95)])).filter(([, , rs]) => rs.length)
          .map(([l, k, rs]) => { const w = rs.reduce((p, q) => (q[k] / q.two_sorted_arrays < p[k] / p.two_sorted_arrays ? q : p)); return `${names[k]}, ${kinds[l]}, za n = ${rs.map((r) => num(r.n)).join(", ")}${rs.length > 1 ? `, a najviše za ${num(w.n)}` : ""}: ${t(w[k])} prema ${t(w.two_sorted_arrays)}`; });
        return `<p>O(n log n) bez obzira na to koliki su brojevi i koliko se sastanaka preklapa. Za ${num(N)} sastanaka mu treba ${t(f.two_sorted_arrays)} kad ih malo traje istovremeno, a ${t(m.two_sorted_arrays)} kad ih je mnogo.</p>
        <ul><li><b>Zašto ne gomila:</b> kad mnogo sastanaka traje istovremeno, gomila je velika, i za ${num(N)} je to ${t(m.room_heap)} prema ${t(m.two_sorted_arrays)}. Kad ih je malo istovremenih, ostane sićušna: ${t(f.room_heap)} prema ${t(f.two_sorted_arrays)}. Gomila tada uređuje jedan niz, a izabrano rešenje dva.</li>
        <li><b>Zašto ne promene na osi:</b> cena im je dužina ose. Sa vremenom do 1.000.000 i za deset sastanaka treba ${t(s.difference_array)}, a izabranom ${t(s.two_sorted_arrays)}. Kad su vremena minuti jednog dana, za ${num(N)} sastanaka su ${x(d.two_sorted_arrays, d.difference_array)} puta <b>brže</b>: ${t(d.difference_array)} prema ${t(d.two_sorted_arrays)}.</li>
        <li><b>Zašto ne gruba sila:</b> za ${num(N)} sastanaka traje ${t(f.brute_force)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 5 %."}</li></ul>`;
      },
      article: [
        ["Šta koje rešenje zna na kraju", `
          <table><thead><tr><th>rešenje</th><th>broj soba</th><th>ko je u kojoj</th><th>gužva kroz ceo dan</th><th>cena zavisi od</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>da</td><td>ne</td><td>samo na počecima</td><td>n²</td></tr>
          <tr><td>gomila</td><td>da</td><td>da, uz broj sobe</td><td>ne</td><td>n i broja istovremenih</td></tr>
          <tr><td>promene na osi</td><td>da</td><td>ne</td><td>da, za svaki trenutak</td><td>dužine ose</td></tr>
          <tr><td>počeci i krajevi</td><td>da</td><td>ne</td><td>ne</td><td>n</td></tr></tbody></table>`],
        ["Isti podaci, tri pitanja", `
          <ul><li>${problem("0252", "meeting_rooms", "", "Meeting Rooms")} pita da li je dovoljna jedna soba. Tu su dovoljni susedi po početku.</li>
          <li>Ovaj zadatak pita koliko ih treba. Susedi više nisu dovoljni, jer gužvu prave i sastanci koji su davno počeli.</li>
          <li>${problem("0218", "the_skyline_problem", "", "The Skyline Problem")} pita šta je u svakom trenutku najviše. Broj nije dovoljan, pa linija nosi gomilu visina.</li></ul>
          <p>Svaki put se traži malo više, i svaki put se pamti malo više: ništa, brojač, gomila.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Potreban je broj soba, vozila ili radnika:</b> počeci i krajevi.</li>
          <li><b>Treba i raspored:</b> gomila, sa brojem sobe uz kraj.</li>
          <li><b>Vreme je u minutima ili danima, a zapisa mnogo:</b> promene na osi. Uz to se dobije i ceo grafikon zauzetosti.</li>
          <li><b>Zapisi stižu uživo:</b> nijedno. Dovoljan je brojač koji raste na početku i opada na kraju.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Svi događaji u jednom nizu.</b> Parovi (trenutak, +1 ili −1), uređeni zajedno. Ista linija kao kod izabranog, ali uređuje 2n parova umesto dva puta po n brojeva. Izmereno je kao dodatak: u svim merenim rasporedima je bilo sporije, osim što je za deset sastanaka razlika mala.</li>
          <li><b>Gomila iz koje se skidaju sve prazne sobe.</b> Isto rešenje, uz posebnu promenljivu za najveći broj.</li>
          <li><b>Uređena mapa trenutak → promena.</b> Između promena na osi i događaja: pamti samo trenutke u kojima se nešto menja, pa dužina ose nije važna. Radi kao događaji, uz skuplji upis.</li></ul>`],
      ],
    },
  });
})();
