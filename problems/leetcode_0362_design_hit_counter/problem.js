// Design Hit Counter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const hits = (n) => `${n} ${plural(n, "pogodak", "pogotka", "pogodaka")}`;
  const MAX_N = 10, SPAN = 300;

  // ---------- račun ----------
  /** Za svako pitanje: indeksi ranijih pogodaka koji su u prozoru. */
  const play = (calls) => calls.map(({ t, ask }, i) => ({ t, ask, i, inside: calls.flatMap((c, j) => (j < i && !c.ask && t - c.t < SPAN ? [j] : [])), before: calls.filter((c, j) => j < i && !c.ask).length }));
  const from = (t) => Math.max(1, t - SPAN + 1);

  // ---------- crtanje ----------
  const CW = 72, X = (i, n) => (W - n * CW) / 2 + 2 + i * CW, LX = 22;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  /** Pozivi na vrhu, sa sekundom ispod, a ispod pitanja njihovi odgovori. */
  const stream = (f, { calls }) => {
    const n = calls.length, state = (i) => (f.inside && i < f.at && !calls[i].ask ? (f.inside.includes(i) ? "found" : "dim") : f.at == null ? (f.done ? "seen" : "ghost") : i === f.at ? "active" : i > f.at ? "ghost" : "seen");
    let k = 0;
    return [label("st", X(0, n), 22, "pozivi redom, ispod je sekunda"),
      ...calls.map(({ t, ask }, i) => mark.cell("s" + i, X(i, n), 32, CW - 4, 34, ask ? "get" : "hit", { size: 15, sub: String(t), state: state(i) })),
      ...calls.flatMap(({ ask }, i) => { if (!ask) return []; const v = f.out[k++]; return [mark.cell("r" + i, X(i, n), 94, CW - 4, 30, v ?? "", { size: 16, state: v == null ? "ghost" : f.done || i === f.at ? "found" : "seen" })]; })];
  };
  /** Red zapisa { key, text, sub, state }. */
  const shelf = (key, y, name, list) => [label(key + "l", LX, y, name), ...(list.length ? [] : [label(key + "e", LX, y + 32, "prazno", { size: 13 })]), ...list.map((e, i) => mark.cell(key + e.key, LX + i * CW, y + 10, CW - 4, 34, e.text, { size: 15, ...(e.sub == null ? {} : { sub: String(e.sub) }), state: e.state ?? "idle" }))];
  const intro = (say, hl, o = {}) => ({ out: [], line: "…", say, hl, ...o });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko pogodaka u poslednjih pet minuta", height: 200,
    lead: "Brojač dobija dve vrste poziva. <code>hit</code> javlja da se u toj sekundi nešto desilo, a <code>get</code> pita koliko je toga bilo u <b>poslednjih 300 sekundi</b>, računajući i tekuću.",
    frames({ calls }) {
      const out = [], told = {}, f = [intro("Pozivi stižu redom. Vremena se ne smanjuju, ali u istoj sekundi sme da bude više poziva, i između dva poziva sme da prođe koliko god.")];
      for (const s of play(calls)) {
        if (!s.ask) {
          const same = s.i && calls[s.i - 1].t === s.t && !calls[s.i - 1].ask;
          f.push({ at: s.i, out: [...out], line: `pogodak u ${s.t}. sekundi`, say: `Pogodak u ${s.t}. sekundi.${same && !told.same ? " Ista sekunda kao malopre, i <b>oba se broje</b>." : !told.last ? ` Broji se dok pitanje ne dođe iz ${s.t + SPAN}. sekunde ili kasnije.` : ""}` });
          if (same) told.same = true;
          told.last = true;
          continue;
        }
        out.push(s.inside.length);
        const old = s.before - s.inside.length, edge = calls.find((c, j) => j < s.i && !c.ask && s.t - c.t === SPAN), last = calls.find((c, j) => j < s.i && !c.ask && s.t - c.t === SPAN - 1);
        let note = "";
        if (edge && !told.edge) { note = ` Pogodak iz ${edge.t}. sekunde je star tačno 300 i <b>ne broji se</b>.`; told.edge = true; }
        else if (last && !told.in) { note = ` Pogodak iz ${last.t}. sekunde je star 299 i još se broji.`; told.in = true; }
        f.push({ at: s.i, out: [...out], inside: s.inside, line: `prozor: od ${from(s.t)} do ${s.t}`, say: `Pitanje u ${s.t}. sekundi gleda od ${from(s.t)} do ${s.t}. Unutra ${plural(s.inside.length, "je", "su", "je")} ${hits(s.inside.length)}${old ? `, a ${old} ${plural(old, "je prestareo", "su prestarela", "je prestarelo")}` : ""}.${note}` });
      }
      f.push({ done: true, out, answer: out, line: `odgovori: ${out.join(", ")}`, say: `Odgovori su <b>${out.join(", ")}</b>. Pogoci iz iste sekunde ulaze u prozor zajedno i izlaze zajedno, pa se ne moraju razlikovati: za svaku sekundu je dovoljan <b>jedan broj</b>. A sekundi u prozoru je najviše 300.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 168, f.line)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("HitCounter")} ima dve funkcije, i obe dobijaju sekundu u kojoj su pozvane:</p>
        <pre>hit(1), hit(2), hit(3)
get_hits(4)    -> 3
hit(300)
get_hits(300)  -> 4    prozor je od 1 do 300
get_hits(301)  -> 3    prozor je od 2 do 301</pre>
        <p>Isti brojač stoji iza svakog „broj zahteva u poslednjih pet minuta“ na ekranu za nadzor servera.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vremena ne opadaju, od 1 do dve milijarde.</li>
        <li>Poziva je najviše 300, obe vrste zajedno.</li></ul>
        <p>Sa tako malo poziva prolazi svako rešenje. Pravo pitanje je dodatno, i postavlja se uz zadatak: <b>šta ako u jednoj sekundi stigne ogroman broj pogodaka?</b> Zato se ovde uz vreme gleda i koliko rešenje pamti.</p>`],
      ["Zamka: granica od 300 sekundi", `<p>Pogodak iz sekunde s važi za pitanja od s do s + 299. Uslov da je istekao je ${code("sada - s >= 300")}. Ko napiše ${code("> 300")}, broji 301 sekundu, i u primeru iznad za ${code("get_hits(301)")} dobije 4 umesto 3.</p>`],
      ["Zamka: duga pauza", `<p>Ako posle niza pogodaka deset minuta nema ničega, sve je isteklo odjednom. Rešenje koje po pozivu izbacuje najviše jedan zapis, ili koje misli da je vreme poraslo za najviše 300, tada vrati prevelik broj.</p>`],
      ["Zašto je važno da vremena ne opadaju", `<p>Što je jednom isteklo, ostaje isteklo. Zato sme da se obriše i nikad više ne pogleda. Kad bi pitanje moglo da se odnosi i na prošlost, morali bi da se čuvaju svi pogoci.</p>`],
    ],
  };

  // ---------- 1. svaki pogodak ----------
  const all = {
    id: "svaki_pogodak", tab: "1. Svaki pogodak", name: "Red svih pogodaka", file: "all_hits", technique: ["Sliding window"], title: "Jedan zapis za jedan pogodak", height: 266,
    time: "O(1)", space: "O(n)",
    lead: "U redu stoji sekunda svakog pogotka, najstariji napred. Pitanje prvo skine sa početka sve što je isteklo, a onda pročita dužinu reda.",
    pro: "Najkraće, a kad je pogodaka malo i pitanja retka, i brže od izabranog", con: "Milion pogodaka u prozoru je milion zapisa; dok niko ne pita, ni istekli ne odlaze",
    why: [["Prednost", "Dva poziva biblioteke i jedan uslov, nema šta da se pobrka."], ["Mana", "Memoriju određuje promet, a ne prozor. To je baš ono na šta dodatno pitanje cilja."]],
    frames({ calls }) {
      const out = [], told = {}, f = [intro("Red je prazan. Za svaki pogodak u njega ulazi jedan broj: sekunda.", ["hits: VecDeque<i32>,"], { q: [] })];
      let q = [], most = 0;
      for (const s of play(calls)) {
        if (!s.ask) {
          const twin = q.some((e) => e.text === s.t);
          q = [...q, { key: s.i, text: s.t }]; most = Math.max(most, q.length);
          f.push({ at: s.i, out: [...out], q: q.map((e) => ({ ...e, state: e.key === s.i ? "active" : "idle" })), line: `u redu: ${q.length}`, hl: ["self.hits.push_back(timestamp);"], say: `${s.t} ide na kraj reda.${twin && !told.twin ? " Isti broj je već tu, ali svaki pogodak ima svoj zapis." : told.end ? "" : " Vremena ne opadaju, pa je red sam od sebe uređen."}` });
          if (twin) told.twin = true;
          told.end = true;
          continue;
        }
        const gone = q.filter((e) => s.t - e.text >= SPAN);
        if (gone.length) {
          f.push({ at: s.i, out: [...out], q: q.map((e) => ({ ...e, state: gone.includes(e) ? "compare" : "idle" })), line: `ističe sve do ${s.t - SPAN}. sekunde`, hl: ["while self.hits.front().is_some_and(|t| timestamp - t >= 300) {", "self.hits.pop_front();"], say: `Sada je ${s.t}, pa ${plural(gone.length, "ističe", "ističu", "ističe")} ${hits(gone.length)} sa početka: ${gone.map((e) => `${s.t} − ${e.text} = ${s.t - e.text}`).join(", ")}.${told.gone ? "" : gone.length < q.length ? " Staje se na prvom koji još važi, jer su iza njega samo noviji." : " Red ostaje prazan."}` });
          told.gone = true;
          q = q.filter((e) => !gone.includes(e));
        }
        out.push(q.length);
        f.push({ at: s.i, out: [...out], q: q.map((e) => ({ ...e, state: "found" })), line: `odgovor: ${q.length}`, hl: ["self.hits.len() as i32"], say: `${gone.length ? "Sada je u redu" : "Ništa nije isteklo. U redu je"} tačno ono što je u prozoru, pa je odgovor njegova dužina, ${q.length}.` });
      }
      f.push({ done: true, out, answer: out, q, line: `najviše zapisa odjednom: ${most}`, hl: ["pub fn hit(&mut self, timestamp: i32) {"], say: `Odgovori su <b>${out.join(", ")}</b>. Zapisa je najviše bilo ${most}. Svaki pogodak ima svoj, pa bi za milion pogodaka u pet minuta red imao milion zapisa.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("e", 202, "hits: sekunda svakog pogotka, najstariji je levo", f.q)],
    article: [
      ["Ideja", `<p>To je ${concept("klizni-prozor", "klizni prozor")} po vremenu. Novi pogoci ulaze na jednom kraju, istekli izlaze na drugom, a ${concept("vecdeque", "VecDeque")} oba kraja radi u O(1).</p>`],
      ["Zašto je tačno", `<p>Vremena ne opadaju, pa je red uređen. Istekli su zato uvek na početku, jedan do drugog. Kad na početku stoji pogodak koji još važi, važe i svi iza njega. Posle čišćenja je u redu tačno ono što se traži.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu u proseku. Jedno pitanje može da skine i sve zapise, ali se svaki skida samo jednom. <b>Memorija, O(n)</b>, n je broj pogodaka u prozoru. U testu uz zadatak tri miliona pogodaka u 300 sekundi zauzimaju 16,8 MB, a sledeće rešenje za iste pogotke drži 4 KB.</p>`],
      ["Šta kad niko ne pita", `<p>Čišćenje je samo u ${code("get_hits")}. Program koji stalno beleži, a retko pita, za to vreme čuva i davno istekle pogotke. Lek je da se čisti i u ${code("hit")}, ali to ne menja glavnu manu: jedan zapis za jedan pogodak.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("front()")} vraća ${code("Option")}, a ${concept("is-some-and-i-is-none-or", "is_some_and")} spaja „ima ga“ i „istekao je“ u jedan uslov. Prazan red zato sam prekida petlju.</li><li>${code("get_hits")} prima ${code("&mut self")}, jer pitanje menja red.</li></ul>`],
    ],
  };

  // ---------- 2. parovi ----------
  const pairs = {
    id: "parovi", tab: "2. Parovi po sekundi", name: "Red parova i tekući zbir", file: "second_counts", best: true, technique: ["Grouping consecutive runs", "Sliding window"], title: "Jedan zapis za jednu sekundu", height: 330,
    time: "O(1)", space: "O(w)",
    lead: "Pogoci iz iste sekunde dele jedan zapis: sekundu i broj. Uz red se čuva i zbir svih brojeva, pa se odgovor ne sabira, nego čita.",
    pro: "Najviše 300 zapisa, ma koliki bio promet; pitanje ne prolazi kroz njih", con: "Dva podatka moraju da se slažu: red i zbir",
    why: [["Zašto ovo", "Jedino od tri ima i O(1) po pozivu i memoriju koju određuje prozor, a ne promet."], ["Ključ", "Pogoci iz iste sekunde uvek ističu zajedno, pa je dovoljan njihov broj."]],
    frames({ calls }) {
      const out = [], told = {}, f = [intro("Red je prazan, a zbir je nula. U zapisu će stajati broj pogodaka, a ispod njega sekunda.", ["seconds: VecDeque<(i32, i32)>,", "total: i32,"], { q: [], total: 0 })];
      let q = [], total = 0, most = 0;
      const cells = (look) => q.map((e) => ({ key: e.s, text: e.n, sub: e.s, state: look(e) }));
      for (const s of play(calls)) {
        if (!s.ask) {
          const last = q.at(-1), same = last?.s === s.t, stale = q.filter((e) => s.t - e.s >= SPAN).length;
          total++;
          q = same ? [...q.slice(0, -1), { s: s.t, n: last.n + 1 }] : [...q, { s: s.t, n: 1 }];
          most = Math.max(most, q.length);
          const note = stale && !told.stale ? ` ${plural(stale, "Istekli zapis sa početka još stoji", "Istekli zapisi sa početka još stoje", "Istekli zapisi sa početka još stoje")}, i ${plural(stale, "ubraja", "ubrajaju", "ubrajaju")} se u zbir. To ne smeta: skinuće ih prvo pitanje.` : "";
          if (note) told.stale = true;
          f.push({ at: s.i, out: [...out], q: cells((e) => (e.s === s.t ? "active" : "idle")), total, hot: true, line: same ? `ista sekunda: ${last.n} + 1 = ${last.n + 1}` : `nova sekunda: ${s.t}`, hl: same ? ["*count += 1", "self.total += 1;"] : ["self.seconds.push_back((timestamp, 1));", "self.total += 1;"], say: `${same ? `Poslednji zapis je baš ${s.t}. sekunda, pa mu se samo broj poveća na ${last.n + 1}. ${told.same ? "" : "<b>Red se ne produžava.</b> "}` : `Sekunde ${s.t} još nema, pa dobija svoj zapis, sa brojem 1. ${told.fresh ? "" : "Dovoljno je pogledati poslednji zapis: starija sekunda ne može ponovo da stigne. "}`}Zbir je ${total}.${note}` });
          if (same) told.same = true; else told.fresh = true;
          continue;
        }
        const gone = q.filter((e) => s.t - e.s >= SPAN), lost = gone.reduce((a, e) => a + e.n, 0);
        if (gone.length) {
          f.push({ at: s.i, out: [...out], q: cells((e) => (gone.includes(e) ? "compare" : "idle")), total, line: `${total} − ${lost} = ${total - lost}`, hl: ["self.seconds.pop_front();", "self.total -= count;"], say: `Sada je ${s.t}, pa ${plural(gone.length, "ističe", "ističu", "ističe")} ${gone.map((e) => `${e.s}. sekunda sa ${e.n} ${plural(e.n, "pogotkom", "pogotka", "pogodaka")}`).join(" i ")}. ${told.gone ? "" : "Cela sekunda izlazi odjednom. "}Zbir se smanji: ${total} − ${lost} = ${total - lost}.` });
          told.gone = true;
          q = q.filter((e) => !gone.includes(e)); total -= lost;
        }
        out.push(total);
        f.push({ at: s.i, out: [...out], q: cells(() => "found"), total, hot: true, line: `odgovor: ${total}`, hl: gone.length ? ["pub fn get_hits(&mut self, timestamp: i32) -> i32 {"] : ["if now - second < 300 {"], say: `${gone.length ? "Ostalo je samo ono što je u prozoru." : q.length ? `Najstariji zapis, ${q[0].s}. sekunda, još važi, pa ništa ne izlazi.` : "Red je prazan."} Odgovor je zbir, ${total}, bez ijednog sabiranja.` });
      }
      f.push({ done: true, out, answer: out, q: cells(() => "seen"), total, line: `najviše zapisa odjednom: ${most}`, hl: ["fn forget_old(&mut self, now: i32) {"], say: `Odgovori su <b>${out.join(", ")}</b>. Zapisa je najviše bilo ${most}, za ${hits(calls.filter((c) => !c.ask).length)}. Kad bi u svakoj sekundi bilo i po deset hiljada pogodaka, zapisa bi i dalje bilo najviše 300.` });
      return f;
    },
    draw: (f, input) => [...stream(f, input), center("c", 164, f.line), ...shelf("e", 202, "seconds: broj pogodaka, a ispod je sekunda", f.q), label("tl", LX, 301, "total"), mark.cell("t", 70, 279, 80, 34, f.total, { size: 17, state: f.hot ? "found" : "idle" })],
    article: [
      ["Ideja", `<p>Dva pogotka iz iste sekunde ulaze u prozor zajedno i izlaze zajedno. Nijedno pitanje ne može da ih razdvoji, pa ne vredi čuvati ih odvojeno. Umesto dva zapisa ostaje jedan, sa brojem dva. Isto sažimanje se kod tekstova zove <i>run-length encoding</i>; vidi ${concept("grupisanje-uzastopnih", "grupisanje uzastopnih")}.</p>`],
      ["Zašto je poslednji zapis dovoljan", `<p>Vremena ne opadaju. Ako za tekuću sekundu već postoji zapis, on je sigurno poslednji. Zato ne treba ni mapa ni traženje: gleda se samo kraj reda.</p>`],
      ["Zašto zapisa nema više od 300", `
        <p>Pitanja sama čiste red, ali šta ako niko ne pita? Kad treba dodati novu sekundu, a u redu ih je već 300, sve su različite i sve ranije od nove. Najstarija je zato stara bar 300 sekundi i sigurno je istekla. Tada se pozove čišćenje, i ono izbaci bar jedan zapis.</p>
        <p>Isti uslov čuva i brzinu. Prvi oblik ovog rešenja je čistio pri svakom pogotku, i na retkom toku je pogodak zbog toga bio oko dva puta sporiji. Čišćenje tek kad je zaista potrebno taj trošak uklanja, a granica od 300 ostaje.</p>`],
      ["Zašto je zbir tačan", `<p>${code("total")} je uvek zbir brojeva koji su u redu: raste kad zapis ili broj poraste, i smanji se tačno za broj zapisa koji izlazi. Između dva pitanja u njemu mogu da budu i istekli pogoci, ali ${code("get_hits")} ih skine pre nego što vrati odgovor.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu u proseku: svaka sekunda jednom uđe i jednom izađe. Jedno pitanje posle duge pauze može da skine svih 300 zapisa, ali ih je neko pre toga morao upisati. <b>Memorija, O(w)</b>, w je dužina prozora. Za 300 sekundi je to 4 KB, i za tri stotine i za tri miliona pogodaka.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("back_mut()")} daje poslednji zapis tako da može da se menja. ${concept("match-sa-uslovom", "Uslov u match")} proverava da li je to baš tekuća sekunda.</li><li>${code("Some(&(second, count))")} kopira oba broja iz reda. Zato pozajmica prestaje odmah, i ${code("pop_front")} sme da se pozove u istoj petlji. Vidi ${concept("while-let", "while let")}.</li><li>Razlika dva vremena staje u ${code("i32")}, jer su oba između 1 i dve milijarde. Oblik ${code("second + 300 <= now")} bi ovde takođe stao, ali bi za vremena blizu gornje granice tipa prekoračio.</li></ul>`],
    ],
  };

  // ---------- 3. kružni bafer ----------
  const SX = 100, SW = 64;
  const ring = {
    id: "kruzni_bafer", tab: "3. Kružni bafer", name: "Kružni bafer od 300 mesta", file: "ring_buffer", technique: ["Direct addressing"], title: "Svaka sekunda ima svoje mesto", height: 316,
    time: "O(w)", space: "O(w)",
    lead: "Sekunda t piše na mesto <code>t % 300</code>. Kad posle 300 sekundi dođe red na isto mesto, stara sekunda je baš tada istekla, pa se piše preko nje.",
    pro: "Pogodak je uvek jedan upis, bez čišćenja, a memorija je zauzeta jednom", con: "Svako pitanje prolazi kroz svih 300 mesta, i kad je pogodaka troje",
    why: [["Prednost", "Nijedan pogodak nikad ne traje duže od ostalih. To vredi kad se stalno beleži, a retko pita."], ["Mana", "Kad su pitanja česta, 300 sabiranja po pitanju je najveći deo posla."]],
    frames({ calls }) {
      const used = [...new Set(calls.filter((c) => !c.ask).map((c) => c.t % SPAN))].sort((a, b) => a - b), slots = new Map(used.map((m) => [m, null])), out = [], told = {};
      const snap = (look) => used.map((m) => ({ m, ...(slots.get(m) ?? { s: 0, n: 0 }), state: look(m, slots.get(m)) }));
      const f = [intro("Mesta je 300, za svaki ostatak pri deljenju sa 300 po jedno. Nacrtana su samo ona na koja ovaj primer piše. Svuda je broj 0, dakle nema pogodaka.", ["slots: vec![(0, 0); 300],"], { slots: snap(() => "ghost") })];
      for (const s of play(calls)) {
        const idle = (e) => (e ? "idle" : "ghost");
        if (!s.ask) {
          const m = s.t % SPAN, old = slots.get(m), same = old?.s === s.t;
          slots.set(m, same ? { s: s.t, n: old.n + 1 } : { s: s.t, n: 1 });
          f.push({ at: s.i, out: [...out], slots: snap((x, e) => (x === m ? "active" : idle(e))), line: `${s.t} % 300 = ${m}`, hl: same ? ["slot.1 += 1;"] : ["*slot = (timestamp, 1);"], say: `${s.t} pri deljenju sa 300 daje ostatak ${m}. ${same ? `Tu već piše ${s.t}, pa se samo broj poveća na ${old.n + 1}.` : old ? `Tu piše ${old.s}. sekunda, a to je pre ${s.t - old.s} sekundi, dakle istekla je. <b>Nova ide preko nje</b>, i broj kreće od 1.` : `Mesto je prazno, pa se upisuje sekunda i broj 1.`}` });
          continue;
        }
        const good = used.filter((m) => slots.get(m) && s.t - slots.get(m).s < SPAN), stale = used.filter((m) => slots.get(m) && !good.includes(m)), sum = good.reduce((a, m) => a + slots.get(m).n, 0);
        out.push(sum);
        const why = stale.length && !told.stale ? ` ${stale.length === 1 ? `Na mestu ${stale[0]} još stoji` : `Na mestima ${stale.join(", ")} još stoje`} ${stale.map((m) => `${slots.get(m).s}. sekunda`).join(" i ")}, jer posle toga niko tu nije pisao. <b>Zato se uz broj čuva i sekunda</b>: po njoj se vidi da ne važi.` : stale.length ? ` Istekle sekunde (${stale.map((m) => slots.get(m).s).join(", ")}) se preskaču.` : "";
        if (stale.length) told.stale = true;
        f.push({ at: s.i, out: [...out], slots: snap((x, e) => (!e ? "ghost" : good.includes(x) ? "found" : "dim")), line: good.length ? `${good.map((m) => slots.get(m).n).join(" + ")}${good.length > 1 ? ` = ${sum}` : ""}` : "ništa ne važi: 0", hl: [".filter(|(second, _)| timestamp - second < 300)", ".sum()"], say: `Prolazi se kroz svih 300 mesta i sabiraju se brojevi čija je sekunda u prozoru od ${from(s.t)} do ${s.t}. Zbir je ${sum}.${why}` });
      }
      const asks = out.length;
      f.push({ done: true, out, answer: out, slots: snap((_, e) => (e ? "seen" : "ghost")), line: `pročitano mesta: ${asks} · 300 = ${asks * SPAN}`, hl: ["pub fn get_hits(&self, timestamp: i32) -> i32 {"], say: `Odgovori su <b>${out.join(", ")}</b>. Pogoci su bili po jedan upis, ali ${plural(asks, "je pitanje pročitalo", "su pitanja pročitala", "je pitanja pročitalo")} ukupno ${asks * SPAN} mesta, a zauzeto ih je ${used.length}.` });
      return f;
    },
    draw(f, input) {
      const m = [...stream(f, input), center("c", 164, f.line), label("t0", LX, 208, "mesto"), label("t1", LX, 238, "sekunda"), label("t2", LX, 280, "broj")];
      f.slots.forEach((e, i) => { const x = SX + i * SW; m.push(label("m" + e.m, x + 30, 208, String(e.m), { anchor: "middle" }), mark.cell("a" + e.m, x, 218, SW - 4, 30, String(e.s), { size: 14, state: e.state }), mark.cell("b" + e.m, x, 258, SW - 4, 34, String(e.n), { size: 17, state: e.state })); });
      return m;
    },
    article: [
      ["Ideja", `<p>Prozor ima tačno 300 sekundi, i toliko mesta je uvek dovoljno. ${concept("kruzni-bafer", "Kružni bafer")} ovde nema pokazivač na sledeće mesto, nego mesto određuje samo vreme: ${code("t % 300")}. To je ujedno i ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto se dve važeće sekunde nikad ne sudare", `<p>Isti ostatak imaju samo sekunde koje se razlikuju za 300, 600, 900 i tako dalje. U prozoru od 300 uzastopnih sekundi zato svaka ima svoj ostatak. Ko na mestu zatekne drugu sekundu, zna da je ona stara bar 300 i sme da je obriše.</p>`],
      ["Zašto se pamti i sekunda", `<p>Mesto se obriše tek kad neko na njega piše. Posle pauze od deset minuta u baferu i dalje stoje svi stari brojevi. Bez zapisane sekunde bi se sabrali kao da su sveži. Provera pri čitanju zamenjuje čišćenje, pa duga pauza ne traži nikakav poseban posao.</p>`],
      ["Složenost", `<p><b>Vreme:</b> pogodak je O(1) i u najgorem slučaju, a pitanje O(w), uvek svih w = 300 mesta. U tabeli je zato O(w). Pošto je 300 stalan broj, često se kaže da je i to O(1), ali se u merenju razlika lepo vidi. <b>Memorija, O(w)</b>: 300 parova po 8 bajtova, 2.400 bajtova, od prvog do poslednjeg poziva.</p>`],
      ["Isti bafer sa tekućim zbirom", `<p>I ovde može da se čuva zbir. Tada mesta moraju da se prazne kako vreme teče: pri svakom pozivu se obiđu sekunde između prethodnog i ovog poziva, i njihovi brojevi oduzmu. Na gustom toku je to najbrže od svega, a na retkom najsporije, jer svaka preskočena sekunda košta po jedan korak. Brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("get_hits")} prima samo ${code("&self")}: pitanje ništa ne menja. Kad više niti samo čita, ne smetaju jedna drugoj.</li><li>${code("timestamp as usize % 300")}: pretvaranje ide pre ostatka, a vreme je uvek pozitivno. Za negativno bi ${code("as usize")} dalo ogroman broj.</li><li>Prazno mesto je ${code("(0, 0)")}. Dok je vreme manje od 300, nulta sekunda prođe proveru, ali doda nulu.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 362, title: "Design Hit Counter", difficulty: "Srednje", url: "https://leetcode.com/problems/design-hit-counter/",
    meta: {
      date: "2026-12-29",
      card: "maksimum-u-prozoru",
      summary: "Brojač koji u svakom trenutku kaže koliko je pogodaka bilo u poslednjih 300 sekundi. Premium zadatak.",
      topics: ["Queue", "Sliding window"],
      techniques: ["Direct addressing", "Grouping consecutive runs", "Sliding window"],
      structures: ["Ring buffer", "Vec", "VecDeque"],
      rust: ["Default", "impl and methods", "is_some_and and is_none_or", "match guards", "sum and product", "while let"],
    },
    input: {
      fields: [{ id: "calls", label: "sekunda i hit ili get", size: 64 }],
      presets: [
        { label: "Granica, ista sekunda i pauza", values: { calls: "1 hit, 2 hit, 2 hit, 300 get, 301 get, 301 hit, 302 get, 900 hit, 900 get" } },
        { label: "LeetCode primer", values: { calls: "1 hit, 2 hit, 3 hit, 4 get, 300 hit, 300 get, 301 get" } },
        { label: "Nalet u jednoj sekundi", values: { calls: "7 hit, 7 hit, 7 hit, 7 get, 7 hit, 7 hit, 7 get, 306 get, 307 get" } },
        { label: "Isto mesto u baferu", values: { calls: "5 hit, 5 hit, 305 hit, 305 get, 605 hit, 605 get, 1505 hit, 1505 get" } },
        { label: "Niko dugo ne pita", values: { calls: "10 hit, 200 hit, 400 hit, 600 hit, 800 hit, 1000 hit, 1200 hit, 1200 get" } },
        { label: "Pitanje pre prvog pogotka", values: { calls: "1 get, 50 hit, 349 get, 350 get, 5000 get" } },
      ],
      parse(q) {
        const items = q.calls.split(",").map((t) => t.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`pozivi: za prikaz treba od 1 do ${MAX_N} poziva, razdvojenih zarezom.`);
        const calls = items.map((t) => {
          const m = /^(\d{1,5})\s+(hit|get)$/.exec(t);
          if (!m || +m[1] < 1) throw new Error(`pozivi: „${LC.esc(t)}“ nije sekunda od 1 do 99999 i reč hit ili get.`);
          return { t: +m[1], ask: m[2] === "get" };
        });
        if (calls.some((c, i) => i && c.t < calls[i - 1].t)) throw new Error("pozivi: vremena ne smeju da se smanjuju.");
        if (!calls.some((c) => c.ask)) throw new Error("pozivi: treba bar jedan get, inače nema odgovora.");
        return { calls };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), step = [2, 60, 200, 302, 700][r(5)], n = 3 + r(MAX_N - 2);
        let t = 1 + r(400);
        return { calls: Array.from({ length: n }, (_, i) => ({ t: (t += r(step)), ask: i === n - 1 || r(3) === 0 })) };
      },
      /** Nezavisno od scena: za svako pitanje se obiđe svih 300 sekundi i prebroje pogoci u svakoj. */
      valid({ calls }, got) {
        const count = {}, want = [];
        for (const { t, ask } of calls) { if (!ask) { count[t] = (count[t] ?? 0) + 1; continue; } let s = 0; for (let x = t - 299; x <= t; x++) s += count[x] ?? 0; want.push(s); }
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, all, pairs, ring],
    compare: {
      nLabel: "pogodaka u 300 sekundi", race: [10, 1000, 100000],
      layouts: [["reads", "posle svakog pogotka jedno pitanje"], ["writes", "jedno pitanje na sto pogodaka"], ["short", "najviše 300 poziva, kao u zadatku"]],
      benchNote: "Vreme je <b>po pozivu</b>, sa pravljenjem i odbacivanjem strukture. U prva dva rasporeda struktura dobije 30.000 poziva, a u trećem 300, najviše što zadatak dozvoljava. Razmaci između pogodaka su slučajni. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: red parova i tekući zbir",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => `${num(Math.round(v * 10) / 10)} ns`;
        const names = { all_hits: "red svih pogodaka", ring_buffer: "kružni bafer" }, kinds = { reads: "česta pitanja", writes: "retka pitanja", short: "300 poziva" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((o) => o[v] < o.second_counts * 0.95); if (!rows.length) return []; const w = rows.reduce((a, b) => (b.second_counts / b[v] > a.second_counts / a[v] ? b : a)); return [`${names[v]}, ${kinds[k]}, za ${rows.map((o) => num(o.n)).join(", ")} pogodaka u prozoru (najviše ${x(w.second_counts, w[v])} puta, kod ${num(w.n)}: ${t(w[v])} prema ${t(w.second_counts)})`]; }));
        const r = at("reads", 1000), sparse = at("writes", 10), dense = at("reads", 100000);
        return `<p>O(1) po pozivu, a memoriju određuje prozor: najviše 300 zapisa. Sa 1.000 pogodaka u prozoru i pitanjem posle svakog, jedan poziv traje ${t(r.second_counts)}.</p>
        <ul><li><b>Zašto ne red svih pogodaka:</b> po brzini su blizu, ${t(r.all_hits)} prema ${t(r.second_counts)} u istom merenju. Odlučuje memorija: za tri miliona pogodaka u prozoru on drži 16,8 MB, a parovi 4 KB.</li>
        <li><b>Zašto ne kružni bafer:</b> pitanje uvek čita svih 300 mesta. Kad su pitanja česta, prosečan poziv je ${t(r.ring_buffer)}, ${x(r.ring_buffer, r.second_counts)} puta duže.</li>
        <li><b>Kružni bafer sa tekućim zbirom</b> (nema svoju scenu): na gustom toku je ${t(dense.ring_total)} prema ${t(dense.second_counts)}, a na retkom, sa deset pogodaka u 300 sekundi, ${t(sparse.ring_total)} prema ${t(sparse.second_counts)}, jer prazni i sekunde u kojima se ništa nije desilo.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>
        <p>Za sam zadatak, sa najviše 300 poziva, sva tri su dovoljno brza. Izbor odgovara na dodatno pitanje: šta kad pogodaka bude ogromno mnogo.</p>`;
      },
      article: [
        ["Ko šta pamti", `
          <table><thead><tr><th>rešenje</th><th>jedan zapis je</th><th>300 pogodaka</th><th>3.000.000 pogodaka</th></tr></thead><tbody>
          <tr><td>red svih pogodaka</td><td>jedan pogodak</td><td>2.048 B</td><td>16.777.216 B</td></tr>
          <tr><td>red parova</td><td>jedna sekunda sa pogocima</td><td>4.096 B</td><td>4.096 B</td></tr>
          <tr><td>kružni bafer</td><td>jedna sekunda, i prazna</td><td>2.400 B</td><td>2.400 B</td></tr></tbody></table>
          <p>Izmereno u testu uz zadatak, sa pogocima ravnomerno raspoređenim na 300 sekundi. Red raste udvostručavanjem, pa drži i nešto praznih mesta.</p>`],
        ["Kada je kružni bafer bolji izbor", `<p>Kad se beleži stalno, a pita jednom u minut, na primer kad sistem za nadzor povremeno pokupi brojeve. Tada je važno da pogodak nikad ne traje duže nego inače, a 300 sabiranja jednom u minut ne znače ništa. Uz to se memorija zauzme jednom, na početku.</p>`],
        ["Duži prozor i grublje korpe", `<p>Za poslednja 24 sata bi sekundi bilo 86.400. Tada se obično broji po minutima: 1.440 zapisa, ali je granica prozora tačna samo na minut. Isti kompromis prave brojači za ograničavanje broja zahteva; vidi stranicu <a href="../../architecture/rate_limiter/index.html#klizni">Rate limiter</a>.</p>`],
        ["Kad pogoci stižu iz više niti", `<p>Struktura tada stoji iza brave, a vreme treba pročitati dok je brava zaključana. Inače nit sa ranijim vremenom može da stigne posle one sa kasnijim, i red više nije uređen. Kružni bafer to podnosi bolje, ali i on zakasneli pogodak može da upiše preko novije sekunde.</p>`],
        ["Srodni zadaci", `<p>${problem("0359", "logger_rate_limiter", "red_i_skup", "Logger Rate Limiter")} ima isti prozor po vremenu, ali pita da li je baš ta poruka skoro viđena. ${problem("0346", "moving_average_from_data_stream", "kruzni_bafer", "Moving Average from Data Stream")} ima prozor zadat brojem podataka, pa kružni bafer tamo nema praznih mesta i pobeđuje. ${problem("0239", "sliding_window_maximum", "monotoni", "Sliding Window Maximum")} umesto broja traži najveću vrednost.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Kružni bafer sa tekućim zbirom.</b> Izmeren je, i brojke su iznad. Najgori poziv prazni 300 mesta, i to se kod retkih pogodaka dešava stalno.</li>
          <li><b>Svi pogoci u nizu i binarna pretraga.</b> Ništa se ne briše, pa može da se pita i za prošlost. Memorija raste dok program radi.</li>
          <li><b>Mapa sekunda → broj.</b> Isto što i parovi, uz heširanje koje ničemu ne služi, jer sekunde ionako stižu redom.</li></ul>`],
      ],
    },
  });
})();
