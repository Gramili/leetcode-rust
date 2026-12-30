// Moving Average from Data Stream: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  /** Najviše tri decimale, sa zarezom; prosek se u kodu ne zaokružuje. */
  const show = (v) => String(Math.round(v * 1000) / 1000).replace("-", "−").replace(".", ",");
  const factor = (v) => (v < 0 ? `(${show(v)})` : show(v));
  const plus = (a) => a.map((v, i) => (i ? factor(v) : show(v))).join(" + ");
  const MAX_N = 9, MAX_K = 6;

  // ---------- račun ----------
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const startOf = (i, k) => Math.max(0, i + 1 - k);
  const windowAt = (a, i, k) => a.slice(startOf(i, k), i + 1);
  const averages = (a, k) => a.map((_, i) => { const w = windowAt(a, i, k); return sum(w) / w.length; });
  const list = (a) => a.map(show).join("; ");

  // ---------- crtanje ----------
  const CW = 78, X = (i, n) => (W - n * CW) / 2 + 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const fit = (t, w = CW - 4) => Math.min(17, Math.floor((w - 6) / (String(t).length * 0.6)));
  const cell = (key, x, y, v, o) => mark.cell(key, x, y, CW - 4, 38, v, { size: fit(v), ...o });
  /** Tok na vrhu: at je broj koji je upravo stigao, ispred su prošli, iza njega budući. */
  const stream = (f, { a, k }) => [label("st", X(0, a.length), 24, "tok brojeva"), ...a.map((v, i) => cell("s" + i, X(i, a.length), 34, show(v), { state: f.done ? "seen" : f.at == null || i > f.at ? "ghost" : i === f.at ? "active" : i >= startOf(f.at, k) ? "seen" : i === startOf(f.at, k) - 1 ? "compare" : "dim" }))];
  /** Vraćeni proseci na dnu, svaki ispod broja sa kojim je nastao. */
  const results = (f, { a, k }, y) => { const all = averages(a, k); return [label("rl", X(0, a.length), y - 10, "vraćeni proseci"), ...a.map((_, i) => cell("r" + i, X(i, a.length), y, i < f.made ? show(all[i]) : "", { state: i >= f.made ? "ghost" : f.done || i === f.at ? "found" : "seen" }))]; };
  const box = (key, x, y, w, name, v, state = "idle") => [label(key + "_n", x, y - 8, name, { size: 13 }), mark.cell(key, x, y, w, 36, v, { size: fit(v, w), state })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prosek poslednjih k, a ne svih", height: 280,
    lead: "Brojevi stižu jedan po jedan. Posle svakog treba vratiti prosek poslednjih <code>size</code> brojeva. Dok ih je stiglo manje, prosek je od onih koji postoje.",
    frames({ a, k }) {
      const n = a.length, all = averages(a, k), f = [];
      f.push({ made: 0, say: `Širina prozora je ${k}. Tok je ovde dug ${numbers(n)}, ali struktura to ne zna: svaki poziv ${code("next(val)")} donosi jedan broj i odmah traži odgovor.` });
      a.forEach((v, i) => {
        const w = windowAt(a, i, k), full = i + 1 >= k;
        const say = i === 0 ? `Stiže ${show(v)}. Prozor ima jedan broj, pa je prosek ${show(all[0])}.${k > 1 ? ` <b>Ne deli se sa ${k}</b>, jer ostali još ne postoje.` : " Širina je 1, pa je prosek uvek poslednji broj."}`
          : i + 1 < k ? `Stiže ${show(v)}. U prozoru ${plural(i + 1, "je", "su", "je")} ${numbers(i + 1)}: (${plus(w)}) / ${w.length} = ${show(all[i])}.`
          : i + 1 === k ? `Stiže ${show(v)}, i prozor je prvi put pun: (${plus(w)}) / ${k} = ${show(all[i])}. Od sada je delilac uvek ${k}.`
          : i === k ? `Stiže ${show(v)}, a najstariji, ${show(a[i - k])}, ispada: ${k > 1 ? `(${plus(w)}) / ${k}` : show(v)} = ${show(all[i])}. ${k > 1 ? `Prozor se promenio za <b>dva broja</b>: jedan je ušao, jedan izašao. ${k > 2 ? `Ostali, njih ${k - 1}, već su bili sabrani.` : "Drugi je već bio sabran."}` : ""}`
          : `Uđe ${show(v)}, izađe ${show(a[i - k])}. Prosek je ${show(all[i])}.`;
        f.push({ at: i, made: i + 1, full, say });
      });
      f.push({ made: n, done: true, answer: all, say: `Vraćeno je redom: <b>${list(all)}</b>.` });
      return f;
    },
    draw(f, inp) {
      const { a, k } = inp, n = a.length, m = [...stream(f, inp), ...results(f, inp, 208)];
      if (f.at != null) {
        const from = startOf(f.at, k), x1 = X(from, n), x2 = X(f.at, n) + CW - 4;
        m.push(mark.link("w", x1, 84, x2, 84, { state: "active" }), center("c", 124, `prozor: ${numbers(f.at + 1 - from)} od najviše ${k}`), label("d", W / 2, 152, `zbir ${show(sum(windowAt(a, f.at, k)))}, deli se sa ${f.at + 1 - from}`, { anchor: "middle" }));
      } else m.push(center("c", 124, f.done ? "tok je završen" : `širina prozora: ${k}`));
      return m;
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("MovingAverage")} sa dve funkcije: ${code("new(size)")} zadaje širinu, a ${code("next(val)")} primi broj i vrati prosek.</p>
        <pre>MovingAverage(3)
next(1)  -> 1         1 / 1
next(10) -> 5.5       (1 + 10) / 2
next(3)  -> 4.66667   (1 + 10 + 3) / 3
next(5)  -> 6         (10 + 3 + 5) / 3</pre>
        <p>To je pokretni prosek, uobičajen način da se izgladi nemirna merna veličina: temperatura, opterećenje servera, cena.</p>`],
      ["Ključno zapažanje", `
        <p>Dva susedna prozora se razlikuju u samo dva broja, ma koliko bili široki. Kad se zbir pamti, dovoljno je dodati novi i oduzeti najstariji. Zato je pravo pitanje <b>kako zapamtiti najstariji</b>, dok ne dođe red da izađe.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Širina je od 1 do 1.000.</li>
        <li>Brojevi su celi, od −100.000 do 100.000.</li>
        <li>Poziva ${code("next")} je najviše 10.000.</li></ul>
        <p>Zbir prozora je najviše 100 miliona, pa bi stao i u ${code("i32")}. Rešenja koriste ${code("i64")}, da isti kod radi i za veće brojeve.</p>`],
      ["Zamka: prozor koji još nije pun", `
        <p>U prvih ${code("size − 1")} poziva delilac nije širina, nego koliko je brojeva stiglo. Greška se na primeru iz zadatka vidi odmah: 1 / 3 umesto 1. Kad je širina velika, a tok kratak, svi odgovori su takvi.</p>`],
      ["Zamka: šta se pamti između poziva", `
        <p>Primamljivo je pamtiti prosek i popravljati ga: ${code("prosek += (novi - stari) / size")}. Deljenje se tada zaokruži u svakom koraku, i greška <b>ostane u prosecima koji slede</b>. U testu uz ovaj zadatak (širina 7, 10.000 slučajnih brojeva) je tako 9.970 od 9.993 proseka različito od tačnog. Razlika je sitna, ali poređenje na jednakost ne prolazi, a sama od sebe se ne ispravlja.</p>
        <p>Zbir celih brojeva je uvek tačan. Kad se on pamti, zaokruži se samo jedno deljenje, i to iznova za svaki odgovor.</p>`],
    ],
  };

  // ---------- 1. saberi ponovo ----------
  const again = {
    id: "saberi_ponovo", tab: "1. Saberi ponovo", name: "Saberi ponovo", file: "sum_again", technique: ["Brute force"], title: "Svaki put poslednjih k, ispočetka", height: 330,
    time: "O(k)", space: "O(n)",
    lead: "Svi brojevi se čuvaju u nizu. Za svaki poziv se uzme poslednjih k i sabere. Između poziva se ne pamti ništa izračunato.",
    pro: "Nema stanja koje može da se pokvari; za sasvim uzak prozor brzo koliko i ostala", con: "Posao raste sa širinom, a u memoriji ostaju i brojevi koji više nikad neće trebati",
    why: [["Prednost", "Radi i za ono što ne ume da se oduzme, na primer za najveći broj u prozoru."], ["Mana", "Za širinu 1.000 je po pozivu do 1.000 sabiranja, od kojih je 998 već urađeno."]],
    frames(inp) {
      const { a, k } = inp, all = averages(a, k), f = []; let work = 0;
      f.push({ made: 0, work, hl: ["values: Vec::new(),"], say: "Na početku je niz prazan. Širina se samo zapamti." });
      a.forEach((v, i) => {
        const w = windowAt(a, i, k);
        f.push({ at: i, made: i, work, push: true, hl: ["self.values.push(val);"], say: i === 0 ? `Broj ${show(v)} se dopiše na kraj niza.` : `Dopiše se ${show(v)}.${i === k ? ` Broj ${show(a[0])} više nije u prozoru, ali ostaje u nizu.` : ""}` });
        work += w.length;
        f.push({ at: i, made: i + 1, work, hl: ["let start = self.values.len().saturating_sub(self.size);", "let sum: i64 = window.iter().map(|&x| i64::from(x)).sum();"], say: i === 0 && k > 1 ? `Prozor bi počinjao na mestu 1 − ${k}, a to ne postoji. ${code("saturating_sub")} umesto toga daje 0. Deli se dužinom isečka, dakle sa 1.` : `${plus(w)} = ${show(sum(w))}, podeljeno sa ${w.length} je ${show(all[i])}.${i === k && k > 2 ? ` Od toga je ${plus(w.slice(0, -1))} sabrano i u prethodnom pozivu.` : ""}` });
      });
      f.push({ made: a.length, work, done: true, answer: all, hl: ["sum as f64 / window.len() as f64"], say: `Proseci su <b>${list(all)}</b>. Za ${numbers(a.length)} je pročitano ${work} ${plural(work, "sabirak", "sabirka", "sabiraka")}, a u nizu ih je ostalo ${a.length}, iako je dovoljno ${Math.min(k, a.length)}.` });
      return f;
    },
    draw(f, inp) {
      const { a, k } = inp, n = a.length, m = [...stream(f, inp), ...results(f, inp, 262)], w = f.at == null ? [] : windowAt(a, f.at, k);
      if (f.at != null && !f.push) m.push(mark.link("w", X(startOf(f.at, k), n), 84, X(f.at, n) + CW - 4, 84, { state: "active" }), center("c", 128, `${plus(w)}${w.length > 1 ? ` = ${show(sum(w))}` : ""}`, { size: 15 }));
      else m.push(center("c", 128, f.done ? "gotovo" : f.push ? "broj je dopisan u values" : "values: prazno"));
      m.push(label("wk", W / 2, 168, `sabiraka pročitano do sada: ${f.work}`, { anchor: "middle" }), label("mem", W / 2, 194, `brojeva u memoriji: ${f.at == null ? (f.done ? n : 0) : f.at + 1}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `<p>Doslovno čitanje zadatka: uzmi poslednjih k i izračunaj prosek. Isečak sa kraja niza je prozor, i on se nigde ne pamti.</p>`],
      ["Zašto je tačno", `<p>Posle upisa niz sadrži sve brojeve redom, pa je deo od ${code("len − size")} do kraja baš poslednjih ${code("size")}. Kad ih je manje, ${code("saturating_sub")} spusti početak na nulu, i prozor je ceo niz. Delilac je dužina isečka, pa je u oba slučaja tačan.</p>`],
      ["Složenost", `<p><b>Vreme, O(k)</b> po pozivu, gde je k širina. Za 10.000 poziva i širinu 1.000 je to oko 10 miliona sabiranja. <b>Memorija, O(n)</b>: svi brojevi od početka toka. Kod toka koji se ne završava, to jednom pojede svu memoriju.</p>`],
      ["Zašto ipak nije tako sporo", `<p>Isečak je neprekidan, pa procesor sabira po nekoliko brojeva odjednom. Zato vreme ne raste sto puta kad se prozor proširi sto puta. Do širine od nekoliko brojeva se razlika prema ostalima gubi u ceni deljenja, koje rade svi. Brojke su u poređenju.</p>`],
      ["Kada je ovo dobar izbor", `<p>Kad su brojevi decimalni i prozor je uzak. Tekući zbir decimalnih brojeva nagomilava grešku, a sabiranje ispočetka ne. I kad se umesto zbira traži nešto bez obrnute operacije.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("sum()")} traži da mu se kaže tip rezultata, pa piše ${code("let sum: i64")}. Vidi ${concept("sum-i-product", "sum i product")}.</li>
        <li>${concept("i64-from", "i64::from")} proširi svaki sabirak <b>pre</b> sabiranja. Pretvaranje gotovog zbira bi zakasnilo.</li></ul>`],
    ],
  };

  // ---------- 2. prefiksni zbirovi ----------
  const prefix = {
    id: "prefiksni_zbirovi", tab: "2. Prefiksni zbirovi", name: "Prefiksni zbirovi", file: "prefix_sums", technique: ["Prefix sums"], title: "Zbir od početka, minus zbir pre prozora", height: 390,
    time: "O(1)", space: "O(n)",
    lead: "Umesto brojeva se pamti koliko je sve ukupno bilo posle svakog od njih. Zbir prozora je razlika dva takva zbira.",
    pro: "Jedno oduzimanje za prozor bilo koje širine, pa širina može da se menja i naknadno", con: "Niz raste dok traje tok, i zbir od početka jednog dana prestane da staje u tip",
    why: [["Prednost", "Iz istog niza se dobija prosek bilo kog dela toka, a ne samo poslednjeg."], ["Mana", "Za 10.000 poziva 80 KB, a prozoru širine 3 trebaju tri broja."]],
    frames(inp) {
      const { a, k } = inp, all = averages(a, k), S = [0], f = [];
      const snap = (o) => f.push({ sums: [...S], ...o });
      snap({ made: 0, hl: ["sums: vec![0],"], say: "U nizu je na početku jedna nula: zbir pre prvog broja. Zahvaljujući njoj prvi prozor ima šta da oduzme, bez posebnog slučaja." });
      a.forEach((v, i) => {
        S.push(S[i] + v);
        snap({ at: i, made: i, push: true, hl: ["let total = self.sums[before] + i64::from(val);", "self.sums.push(total);"], say: i === 0 ? `Stiže ${show(v)}: ukupno je 0 + ${factor(v)} = ${show(S[1])}.` : `${show(S[i])} + ${factor(v)} = ${show(S[i + 1])}, i to je zbir svih od početka.` });
        const s = startOf(i, k), c = i + 1 - s;
        snap({ at: i, made: i + 1, from: s, hl: ["let start = (before + 1).saturating_sub(self.size);", "(total - self.sums[start]) as f64 / count as f64"], say: s === 0 ? `Prozor kreće od početka toka, pa se oduzima nula: ${show(S[i + 1])} / ${c} = ${show(all[i])}.` : `Pre prozora ${plural(s, "je", "su", "je")} ${numbers(s)}, sa zbirom ${show(S[s])}. Prozor je ${show(S[i + 1])} − ${factor(S[s])} = ${show(S[i + 1] - S[s])}, a prosek ${show(all[i])}.${s === 1 ? " Koliko je brojeva u prozoru, nije važno: oduzimanje je uvek jedno." : ""}` });
      });
      snap({ made: a.length, done: true, answer: all, hl: ["let count = before + 1 - start;"], say: `Proseci su <b>${list(all)}</b>. Svaki poziv je jedno sabiranje i jedno oduzimanje, ali se niz ne smanjuje: ${numbers(a.length + 1)} za prozor širine ${k}.` });
      return f;
    },
    draw(f, inp) {
      const { a } = inp, n = a.length, m = [...stream(f, inp), ...results(f, inp, 322)], w = 72, x0 = (W - (n + 1) * w) / 2 + 2, top = f.sums.length - 1;
      m.push(label("sl", x0, 126, "sums: zbir pre prvog, posle prvog, posle drugog..."), ...f.sums.map((v, i) => mark.cell("p" + i, x0 + i * w, 136, w - 4, 36, show(v), { size: fit(show(v), w - 4), sub: i, state: f.done ? "seen" : f.from != null && i === f.from ? "compare" : i === top && f.at != null ? "active" : "seen" })));
      m.push(center("c", 236, f.from != null ? `${show(f.sums[top])} − ${factor(f.sums[f.from])} = ${show(f.sums[top] - f.sums[f.from])}` : f.done ? "gotovo" : f.push ? "nov zbir je dopisan" : "zbir ničega je 0"));
      m.push(label("d", W / 2, 266, f.from != null ? `deli se sa ${top - f.from}` : `zbirova u memoriji: ${f.sums.length}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `<p>${concept("prefiksni-zbirovi", "Prefiksni zbirovi")} odgovaraju na pitanje „koliko je ukupno od–do“ jednim oduzimanjem. Obično se prave odjednom, nad gotovim nizom. Ovde se dopisuju kako brojevi stižu, i to ništa ne kvari: nov zbir zavisi samo od prethodnog.</p>`],
      ["Zašto je tačno", `<p>${code("sums[i]")} je zbir prvih i brojeva. Prozor čine brojevi od mesta ${code("start")} do kraja, pa je njegov zbir ukupan zbir manje zbir prvih ${code("start")}. Kad prozor nije pun, ${code("start")} je 0, i oduzima se nula koja je stavljena na početak.</p>`],
      ["Šta se ovim dobija povrh zadatka", `<p>Širina ne mora da bude poznata unapred. Iz istog niza mogu da se izvuku i prosek poslednjih 5 i prosek poslednjih 200, ili prosek između dva davna trenutka. Ostala dva brza rešenja znaju samo za jednu širinu.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu, u proseku: ${code("Vec")} se povremeno preseli u veću memoriju, i taj poziv traje duže. <b>Memorija, O(n)</b>: po 8 bajtova za svaki primljen broj.</p>`],
      ["Zamka: zbir od početka raste", `<p>Prozor je mali, ali se oduzimaju dva zbira od početka toka. U ovom zadatku su najviše milijarda. Kod dugog toka većih brojeva ${code("i32")} se brzo prelije. Sa decimalnim brojevima je gore: kad ukupan zbir postane ogroman, sitne cifre novog broja se izgube, i razlika dva velika zbira je netačna.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("before")} je uvek bar 0, jer niz nikad nije prazan. Zato ${code("len() - 1")} ne može da ode ispod nule.</li>
        <li>${code("as f64")} dolazi posle oduzimanja. Obrnuto bi oduzimalo već zaokružene brojeve.</li></ul>`],
    ],
  };

  // ---------- 3. red ----------
  const queue = {
    id: "red", tab: "3. Red i tekući zbir", name: "Red i tekući zbir", file: "queue", technique: ["Sliding window"], title: "Na kraj uđe nov, sa početka izađe najstariji", height: 400,
    time: "O(1)", space: "O(k)",
    lead: "U redu su samo brojevi iz prozora, a uz red se pamti njihov zbir. Svaki poziv doda jedan broj i najviše jedan skine.",
    pro: "Piše se tačno onako kako se zadatak priča, a dužina reda je sama delilac", con: "Svaki poziv vodi računa o oba kraja reda, iako se u punom prozoru menjaju zajedno",
    why: [["Prednost", "Prirodno se proširuje na prozor zadat vremenom: skidaj sve što je prestarelo."], ["Mana", "Red iznutra već radi ono što poslednje rešenje radi direktno."]],
    frames(inp) {
      const { a, k } = inp, all = averages(a, k), f = [], q = []; let total = 0;
      const snap = (o) => f.push({ q: [...q], total, ...o });
      snap({ made: 0, hl: ["window: VecDeque::with_capacity(size),"], say: `Red je prazan, a memorija za ${numbers(k)} je odmah zauzeta. Više od toga nikad neće trebati.` });
      a.forEach((v, i) => {
        if (q.length === k) { const old = q.shift(); total -= a[old]; snap({ at: i, made: i, out: old, hl: ["let oldest = self.window.pop_front()", "self.sum -= i64::from(oldest);"], say: i === k ? `Red je pun, pa pre nego što ${show(v)} uđe, mora da izađe najstariji. To je ${show(a[old])}, sa početka, i oduzima se od zbira: ostaje ${show(total)}. Prvi ušao, prvi izlazi.` : `Izlazi ${show(a[old])}, i ostaje ${show(total)}.` }); }
        q.push(i); total += v;
        snap({ at: i, made: i + 1, hl: ["self.window.push_back(val);", "self.sum += i64::from(val);", "self.sum as f64 / self.window.len() as f64"], say: i === 0 ? `Uđe ${show(v)}, i zbir je ${show(total)}. Deli se dužinom reda, a ona je 1. Prozor koji nije pun zato ne traži poseban slučaj.` : `Uđe ${show(v)}: zbir ${show(total)}, podeljen sa ${q.length}, je ${show(all[i])}.` });
      });
      snap({ made: a.length, done: true, answer: all, hl: ["pub fn next(&mut self, val: i32) -> f64 {"], say: `Proseci su <b>${list(all)}</b>. U redu nikad nije bilo više od ${numbers(k)}, ma koliko tok bio dug.` });
      return f;
    },
    draw(f, inp) {
      const { a, k } = inp, m = [...stream(f, inp), ...results(f, inp, 332)], w = 80, x0 = 40;
      m.push(label("ql", x0, 126, "window: početak je levo"), ...range(k).map((j) => mark.cell(`e${j}`, x0 + j * w, 138, w - 4, 40, "", { state: "ghost" })),
        ...f.q.map((id, j) => mark.cell("q" + id, x0 + j * w + 3, 141, w - 10, 34, show(a[id]), { size: fit(show(a[id]), w - 10), state: f.out == null && id === f.at ? "active" : "seen" })));
      m.push(...box("sum", x0, 224, 130, "sum", show(f.total), f.at != null ? "active" : "idle"), ...box("len", x0 + 160, 224, 130, "window.len()", f.q.length));
      m.push(label("o", x0 + 320, 248, f.out != null ? `izašao: ${show(a[f.out])}` : f.done ? "gotovo" : f.at != null ? `ušao: ${show(a[f.at])}` : "red je prazan", { size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("klizni-prozor", "klizni prozor")} stalne širine nad tokom. Niza u kom bi dva indeksa pokazivala ivice nema, pa se sadržaj prozora čuva posebno. Red je za to pravi oblik: izlazi onaj ko je najduže tu. Vidi ${concept("vecdeque", "VecDeque")}.</p>`],
      ["Zašto je tačno", `<p>Posle svakog poziva važi: u redu je poslednjih k brojeva (ili svi, ako ih je manje), redom kojim su stigli, a ${code("sum")} je njihov zbir. Dodavanje menja i red i zbir, skidanje takođe, i nijedna druga funkcija ih ne dira.</p>`],
      ["Prvo skini, pa dodaj", `<p>Moglo bi i obrnuto: dodaj, pa ako ih je k + 1, skini. Rezultat je isti, ali red na trenutak ima jedan broj više. Pošto je memorija zauzeta za tačno k, takav red bi morao da se preseli u veću. Greška se ne vidi ni po čemu, osim po dvostrukoj memoriji.</p>`],
      ["Zašto oduzimanje ne kvari zbir", `<p>Celi brojevi se sabiraju tačno, pa oduzimanje broja koji je ranije dodat vraća baš prethodno stanje. Kod ${concept("f64", "f64")} to ne važi: ${code("1e16 + 1.0 - 1e16")} je 0, a ne 1. Zato je ${code("sum")} ceo broj, a u ${code("f64")} se prelazi tek pri deljenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu: najviše jedno skidanje, jedno dodavanje i jedno deljenje. <b>Memorija, O(k)</b>, zauzeta jednom.</p>`],
      ["Prozor zadat vremenom", `<p>„Prosek poslednjih pet minuta“ nema stalan broj članova. Tada u redu stoje parovi (vreme, broj), a umesto jednog ${code("if")} ide petlja: skidaj sa početka dok je najstariji prestareo. Ovaj oblik to podnosi bez drugih izmena, a kružni bafer stalne veličine ne.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("pop_front()")} vraća ${code("Option")}, jer red može da bude prazan. Ovde je upravo provereno da ima k ≥ 1 elemenata, pa je ${code("expect")} na mestu.</li><li>${concept("with-capacity", "with_capacity")} zauzme memoriju u konstruktoru, pa u ${code("next")} nema zauzimanja.</li></ul>`],
    ],
  };

  // ---------- 4. kružni bafer ----------
  const CX = 230, CY = 214, RX = 128, RY = 78;
  const ring = {
    id: "kruzni_bafer", tab: "4. Kružni bafer", name: "Kružni bafer", file: "ring_buffer", best: true, technique: ["Sliding window"], title: "Nov broj ide preko najstarijeg", height: 440,
    time: "O(1)", space: "O(k)",
    lead: "Tačno k mesta u krug i jedan pokazivač. Na mestu na koje pokazuje stoji broj koji treba da izađe, i baš tu treba upisati nov. Izlazak i ulazak su jedan upis.",
    pro: "Ništa se ne pomera i ništa se ne zauzima posle konstruktora; kod je isti za pun i za nepun prozor", con: "Širina je zauvek ista, i mora se pamtiti koliko je mesta zaista popunjeno",
    why: [["Zašto je izabrano", "O(1) po pozivu i O(k) memorije, i u punom prozoru najmanje ili praktično isto vreme kao ostala O(1) rešenja."], ["Ključ", "Najstariji broj je uvek na mestu na koje ide sledeći, pa ga ne treba tražiti."]],
    frames(inp) {
      const { a, k } = inp, all = averages(a, k), f = [], slots = Array(k).fill(0), who = Array(k).fill(null); let at = 0, count = 0, total = 0;
      const snap = (o) => f.push({ slots: [...slots], who: [...who], p: at, count, total, ...o });
      snap({ made: 0, hl: ["slots: vec![0; size as usize],"], say: `${plural(k, "Zauzeto je", "Zauzeta su", "Zauzeto je")} ${k} ${plural(k, "mesto", "mesta", "mesta")}, i na svakom je nula. Te nule nisu brojevi iz toka, nego popuna: dok prozor nije pun, one se oduzimaju i ništa ne menjaju.` });
      a.forEach((v, i) => {
        const old = slots[at], real = who[at] != null, here = at;
        slots[at] = v; who[at] = i; total += v - old;
        snap({ at: i, made: i, old, hot: here, hl: ["let old = std::mem::replace(&mut self.slots[self.at], val);", "self.sum += i64::from(val) - i64::from(old);"], say: i === 0 ? `Broj ${show(v)} se upiše na mesto 0, a odande izađe nula. Zbir je 0 + ${factor(v)} − 0 = ${show(total)}.` : !real ? `Mesto ${here} je još bilo prazno, pa opet izlazi nula. Zbir je ${show(total)}.` : i === k ? `Pokazivač je obišao krug i stoji na mestu ${here}. Tu je ${show(old)}, <b>najstariji</b> broj u prozoru. ${show(v)} se upiše preko njega, a zbir se popravi za razliku: ${show(total - v + old)} + ${factor(v)} − ${factor(old)} = ${show(total)}. Ostali brojevi se ne pomeraju.` : `Preko ${show(old)} ide ${show(v)}: ${show(total - v + old)} + ${factor(v)} − ${factor(old)} = ${show(total)}.` });
        at = at + 1 === k ? 0 : at + 1; count = Math.min(count + 1, k);
        snap({ at: i, made: i + 1, ready: true, hl: at === 0 ? ["self.at = 0;", "self.count = (self.count + 1).min(self.slots.len());"] : ["self.at += 1;", "self.count = (self.count + 1).min(self.slots.len());"], say: `${at === 0 ? (k === 1 ? "Mesto je samo jedno, pa se pokazivač odmah vraća na njega." : `Iza mesta ${k - 1} dolazi mesto 0.`) : `Pokazivač ide na mesto ${at}.`} ${count < k ? `Pravih brojeva je ${count}, a ne ${k}, pa je prosek ${show(total)} / ${count} = ${show(all[i])}.` : i + 1 === k ? `Prozor je pun, i ${code("count")} više ne raste: ${show(total)} / ${k} = ${show(all[i])}.` : `Prosek je ${show(total)} / ${k} = ${show(all[i])}.`}` });
      });
      snap({ made: a.length, done: true, answer: all, hl: ["pub fn next(&mut self, val: i32) -> f64 {"], say: `Proseci su <b>${list(all)}</b>. Mesta za brojeve je bilo ${k}, od prvog do poslednjeg poziva. Redosled brojeva u krugu nije redosled dolaska, ali zbiru to nije važno.` });
      return f;
    },
    draw(f, inp) {
      const { a, k } = inp, m = [...stream(f, inp), ...results(f, inp, 374)];
      const spot = (j) => { const t = -Math.PI / 2 + (j / k) * 2 * Math.PI; return [CX + RX * Math.cos(t), CY + RY * Math.sin(t)]; };
      range(k).forEach((j) => {
        const [x, y] = spot(j), v = show(f.slots[j]), empty = f.who[j] == null;
        m.push(mark.cell("z" + j, x - 34, y - 17, 68, 34, v, { size: fit(v, 68), state: empty ? "ghost" : f.hot === j ? "active" : f.done ? "found" : "seen" }));
      });
      if (!f.done) { const [x, y] = spot(f.p); m.push(mark.link("at", CX, CY, CX + (x - CX) * 0.6, CY + (y - CY) * 0.6, { arrow: true, state: "active" })); }
      const c = f.at == null ? "idle" : f.ready ? "seen" : "active";
      m.push(...box("sum", 440, 136, 130, "sum", show(f.total), c), ...box("cnt", 600, 136, 110, "count", f.count, f.ready ? "active" : "idle"), ...box("pat", 440, 206, 130, "at", f.p, f.ready ? "active" : "idle"), ...box("old", 600, 206, 110, "old: izašao", f.old == null ? "" : show(f.old), f.old == null ? "ghost" : "compare"));
      m.push(label("e", 440, 274, f.ready ? `${show(f.total)} / ${f.count} = ${show(f.total / f.count)}` : f.done ? "gotovo" : f.at != null ? "upis na mesto na koje strelica pokazuje" : "strelica pokazuje gde ide sledeći", { size: 14 }));
      return m;
    },
    article: [
      ["Ideja", `<p>U punom prozoru jedan broj izlazi, a jedan ulazi. Broj mesta je dakle stalan, i nov može tačno na mesto onoga ko izlazi. Kad se mesta popunjavaju redom i ukrug, najstariji je uvek sledeći na putu. To je ${concept("kruzni-bafer", "kružni bafer")}.</p>`],
      ["Zašto je na tom mestu baš najstariji", `<p>Pokazivač obiđe svih k mesta pre nego što se vrati na isto. Broj na koji sada pokazuje upisan je pre tačno k poziva, a svi ostali posle njega. Od poslednjih k brojeva sa novim, on je jedini koji više ne spada u prozor.</p>`],
      ["Nepun prozor bez posebnog slučaja", `<p>Dok nije stiglo k brojeva, na mestu na koje pokazivač dođe stoji nula. Oduzimanje nule ne menja zbir, pa isti redovi koda rade i tada. Jedino delilac mora da zna istinu, i zato postoji ${code("count")}.</p>
        <p>Nula iz toka i nula iz popune izgledaju isto, i prozor ih ne razlikuje. Ne treba ni da ih razlikuje: ${code("count")} broji pozive, a ne vrednosti. Greška bi bila brojati mesta koja nisu nula.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> po pozivu, bez ijednog dužeg: niz se ne seli i ne raste. <b>Memorija, O(k)</b>, sa tačno k brojeva od 4 bajta. Za širinu 1.000 je to 4 KB.</p>`],
      ["Uslov ili ostatak pri deljenju", `<p>Sledeće mesto se često piše kao ${code("(at + 1) % size")}. Isto je tačno, i u probi sa širinom 100 je bilo jednako brzo: deljenje celih brojeva ne mora da se sačeka da bi se izračunao prosek. Ovde je uslov ${code("if")} zato što se iz njega čita šta se dešava na kraju kruga. Treći način, maska, traži da broj mesta bude stepen dvojke; vidi stranicu ${`<a href="../../data_structures/ring_buffer/index.html">Ring buffer</a>`}.</p>`],
      ["Zamke", `
        <ul><li><b>Prvo upiši, pa oduzmi.</b> Kad se nov broj upiše pre nego što se stari pročita, oduzme se pogrešan. ${concept("mem-replace", "mem::replace")} oba koraka radi odjednom, pa redosled ne može da se pobrka.</li>
        <li><b>Čitanje redom.</b> Ko želi brojeve po redosledu dolaska, ne sme da krene od mesta 0, nego od ${code("at")}, pa ukrug.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("vec![0; size as usize]")} pravi tačno toliko mesta. LeetCode širinu daje kao ${code("i32")}, a dužine su u Rustu ${code("usize")}.</li>
        <li>${code("i64::from(val) - i64::from(old)")} proširuje pre oduzimanja. Razlika dva ${code("i32")} ne mora da stane u ${code("i32")}, iako u ovom zadatku staje.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 346, title: "Moving Average from Data Stream", difficulty: "Lako", url: "https://leetcode.com/problems/moving-average-from-data-stream/",
    meta: {
      date: "2026-12-29",
      card: "maksimum-u-prozoru",
      summary: "Brojevi stižu jedan po jedan, a posle svakog se vraća prosek poslednjih k.",
      topics: ["Queue", "Sliding window"],
      techniques: ["Brute force", "Prefix sums", "Sliding window"],
      structures: ["Ring buffer", "Vec", "VecDeque"],
      rust: ["f64", "i64::from", "impl and methods", "mem::replace", "sum and product", "with_capacity"],
    },
    input: {
      fields: [{ id: "k", label: "size", size: 4 }, { id: "a", label: "tok brojeva", size: 34 }],
      presets: [
        { label: "Prozor se puni, pa klizi", values: { k: "3", a: "4, 10, -2, 7, 1, 6" } },
        { label: "LeetCode primer", values: { k: "3", a: "1, 10, 3, 5" } },
        { label: "Prozor se nikad ne napuni", values: { k: "6", a: "8, 2, 5" } },
        { label: "Nule su pravi brojevi", values: { k: "4", a: "0, 6, 0, 0, 2, 0" } },
        { label: "Širina 1", values: { k: "1", a: "5, -5, 9" } },
        { label: "Najveće vrednosti", values: { k: "2", a: "100000, 100000, -100000, -100000" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((t) => t.trim()).filter(Boolean), k = Number(q.k.trim());
        if (!Number.isInteger(k) || k < 1 || k > MAX_K) throw new Error(`size: za prikaz je dozvoljeno od 1 do ${MAX_K}.`);
        if (!items.length || items.length > MAX_N) throw new Error(`tok: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((t) => !/^-?\d+$/.test(t) || Math.abs(+t) > 100000)) throw new Error("tok: brojevi su celi, od −100.000 do 100.000.");
        return { k, a: items.map((t) => Number(t) || 0) };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), top = [1, 10, 100000][r(3)];
        return { k: 1 + r(MAX_K), a: Array.from({ length: 1 + r(MAX_N) }, () => r(2 * top + 1) - top || 0) };
      },
      /** Nezavisno od scena: svaki prosek puta broj članova mora da bude zbir. */
      valid({ a, k }, ans) {
        if (ans.length !== a.length) return false;
        return ans.every((v, i) => { let s = 0, c = 0; for (let j = i; j >= 0 && c < k; j--, c++) s += a[j]; return Math.abs(v * c - s) < 1e-6; });
      },
    },
    scenes: [task, again, prefix, queue, ring],
    compare: {
      nLabel: "širina prozora",
      layouts: [["full", "10.000 poziva"], ["start", "samo dok se prozor puni"]],
      race: [10, 100, 1000],
      benchNote: "Vreme po jednom pozivu <code>next</code>, sa uračunatim pravljenjem i odbacivanjem strukture. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. U prvom rasporedu kroz strukturu prođe 10.000 brojeva, najviše što zadatak dozvoljava. U drugom ih prođe samo onoliko kolika je širina.",
      verdictTitle: "Izabrano: kružni bafer",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns`;
        const m = at("full", 1000), s = at("full", 3), h = at("full", 100);
        const names = { sum_again: "saberi ponovo", prefix_sums: "prefiksni zbirovi", queue: "red" }, kinds = { full: "10.000 poziva", start: "punjenje" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r.ring_buffer * 0.95).map((k) => `${names[k]}, ${kinds[l]}, širina ${num(r.n)}: ${t(r[k])} prema ${t(r.ring_buffer)}`)));
        return `<p>O(1) po pozivu i O(k) memorije. Za širinu 1.000 jedan poziv traje ${t(m.ring_buffer)}, praktično isto kao za širinu 10 (${t(at("full", 10).ring_buffer)}).</p>
        <ul><li><b>Zašto ne saberi ponovo:</b> za širinu 1.000 je ${t(m.sum_again)}, ${x(m.sum_again, m.ring_buffer)} puta sporije, a za 100 je ${t(h.sum_again)}. Kod širine 3 razlike skoro nema: ${t(s.sum_again)} prema ${t(s.ring_buffer)}.</li>
        <li><b>Zašto ne prefiksni zbirovi:</b> po vremenu su tu (${t(m.prefix_sums)}), ali memorija raste sa brojem poziva, a ne sa širinom.</li>
        <li><b>Zašto ne red:</b> iste je složenosti i po vremenu i po memoriji, i razlika je mala: ${t(m.queue)} prema ${t(m.ring_buffer)} za širinu 1.000. ${code("VecDeque")} je i sam kružni bafer. Ako se širina menja, ili je prozor zadat vremenom, red je bolji izbor.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni na jednom merenom ulazu za više od 5 %."}</li></ul>
        <p>Tri O(1) rešenja su toliko blizu jer kod svih najviše traje isto: jedno deljenje decimalnih brojeva.</p>`;
      },
      article: [
        ["Kako svako zna šta je izašlo iz prozora", `
          <table><thead><tr><th>rešenje</th><th>šta pamti</th><th>kako nađe najstariji</th></tr></thead><tbody>
          <tr><td>saberi ponovo</td><td>sve brojeve</td><td>ne traži ga, sabira ispočetka</td></tr>
          <tr><td>prefiksni zbirovi</td><td>sve zbirove</td><td>uopšte ne, oduzme sve pre prozora</td></tr>
          <tr><td>red</td><td>k brojeva i zbir</td><td>na početku reda</td></tr>
          <tr><td>kružni bafer</td><td>k brojeva i zbir</td><td>na mestu gde ide nov</td></tr></tbody></table>`],
        ["Decimalna merenja", `
          <p>U stvarnim podacima su brojevi često decimalni, i tekući zbir tada polako odluta od tačnog. Tri izlaza:</p>
          <ul><li><b>Pretvori u cele.</b> Temperatura u stotim delovima stepena, iznos u parama. Tada sve odavde važi bez izmene.</li>
          <li><b>Saberi ispočetka s vremena na vreme</b>, na primer svaki put kad pokazivač u kružnom baferu dođe na mesto 0. To je k sabiranja na k poziva, dakle i dalje O(1) u proseku.</li>
          <li><b>Ne oduzimaj uopšte.</b> Podela na blokove, kao u zadatku <a href="../leetcode_0239_sliding_window_maximum/index.html#blokovi">Sliding Window Maximum</a>, dobije prozor samo sabiranjem.</li></ul>`],
        ["Srodno pitanje: najveći umesto proseka", `
          <p>Zbir ima obrnutu operaciju, pa ko izađe, oduzme se. Najveći broj to nema. Kad on izađe, iz zapamćenog se ne vidi ko je sledeći. Zato zadatak 239 traži ${concept("monotoni-red", "monotoni red")}, a ne samo jedan broj uz prozor.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pamćenje proseka umesto zbira.</b> Greška zaokruživanja se nagomilava; vidi zamku na prvom tabu.</li>
          <li><b>Običan niz sa <code>remove(0)</code>.</b> Radi, ali svaki poziv pomera ceo prozor, pa je opet O(k).</li>
          <li><b>Eksponencijalni prosek</b>, ${code("prosek = 0,9 · prosek + 0,1 · nov")}. Ne pamti nijedan broj i u praksi je čest, ali to je druga veličina: stari brojevi nikad ne izađu do kraja, samo sve manje znače.</li></ul>`],
      ],
    },
  });
})();
