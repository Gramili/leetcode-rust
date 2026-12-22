// Implement Stack using Queues: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je spisak naredbi, a svaka scena ih izvršava redom nad svojim redovima.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? "#" + scene : ""}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const moves = (n) => `${n} ${plural(n, "premeštanje", "premeštanja", "premeštanja")}`;
  const join = (xs) => (xs.length < 2 ? String(xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} i ${xs.at(-1)}`);

  // ---------- račun ----------
  const MAX_OPS = 12;
  const depth = (ops) => { let d = 0, most = 1; for (const o of ops) { d += o.op === "push" ? 1 : o.op === "pop" ? -1 : 0; most = Math.max(most, d); } return most; };
  const answerText = (out) => `[null, ${out.map((v) => v ?? "null").join(", ")}]`;

  // ---------- crtanje ----------
  const OW = 56, OG = 4, SW = 44, SG = 4, ROW1 = 128, ROW2 = 224, NAME = 132;
  const strip = (f, ops) => ops.map((o, i) => mark.cell("op" + i, (W - (ops.length * (OW + OG) - OG)) / 2 + i * (OW + OG), 14, OW, 30, o.op === "push" ? `push ${o.val}` : o.op, {
    size: 12, state: i === f.at ? "active" : i < (f.at ?? (f.before ? 0 : ops.length)) ? "seen" : "idle", sub: f.out?.[i] != null ? `${f.out[i]}` : "" }));
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const slotX = (k) => NAME + k * (SW + SG);
  /** Jedan red: čelo je levo, kraj desno. Element ima isti ključ u svim redovima, pa se vidi kako putuje. */
  function queue(key, y, name, items, slots, look, { front = "čelo" } = {}) {
    const out = [label("n" + key, NAME - 14, y + 26, name, { anchor: "end" })];
    for (let k = 0; k < slots; k++) out.push(mark.cell(`${key}${k}`, slotX(k), y, SW, 40, "", { state: "ghost" }));
    items.forEach((e, k) => out.push(mark.cell("e" + e.id, slotX(k), y, SW, 40, e.val, { size: 17, ...look(e, k) })));
    if (items.length) out.push(mark.pointer("f" + key, slotX(0) + SW / 2, y - 8, front, { down: true }));
    return out;
  }
  const gone = (f) => (f.gone ? [label("gt", NAME - 14, 320, "skinut", { anchor: "end" }), mark.cell("e" + f.gone.id, NAME, 298, SW, 34, f.gone.val, { size: 16, state: "found" })] : []);
  const note = (f) => (f.note ? [label("nt", W - 30, 320, f.note, { anchor: "end" })] : []);
  /** Boja elementa: ono što se pomera, pa vrh steka. */
  const shade = (f) => (e) => ({ state: e.id === f.hit ? "active" : e.id === f.top ? "compare" : "idle", sub: e.id === f.top ? "vrh" : "" });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Vrh steka je na pogrešnom kraju reda", height: 340,
    lead: "Napravi stek koristeći najviše dva reda. Iz reda se uzima samo sa čela, a stek mora da vrati ono što je stiglo poslednje.",
    frames({ ops }) {
      const f = [], out = ops.length ? run(ops) : [], es = ops.filter((o) => o.op === "push").slice(0, 4).map((o, id) => ({ id, val: o.val })), n = es.length, last = es.at(-1);
      const snap = (o) => f.push({ before: true, stack: es, line: es, ...o });
      if (n < 2) snap({ say: n ? `U stek i u red ulazi samo ${last.val}. Dok je element jedan, stek i red se ponašaju isto.` : "Nema nijednog upisa, pa su i stek i red prazni." });
      else {
        snap({ say: `Isti upisi, ${join(es.map((e) => e.val))}, u stek i u red. Sadržaj je isti. Razlika je u tome odakle se uzima.` });
        snap({ hit: last.id, wrong: es[0].id, say: `Stek sada mora da vrati ${last.val}, poslednji upisan. Red nudi ${es[0].val}, prvi upisan. <b>Vrh steka je na kraju reda, a do kraja se ne može.</b> Jedino što red dozvoljava je da se ono sa čela skine i ponovo stavi na kraj.` });
        const turned = [last, ...es.slice(0, -1)];
        snap({ line: turned, hit: last.id, say: `Ako se to uradi ${n - 1} ${plural(n - 1, "put", "puta", "puta")}, ${last.val} stiže na čelo. Red se okrenuo kao točak: niko nije preskočen, samo se početak pomerio.` });
        if (n > 2) {
          snap({ stack: es.slice(0, -1), line: turned.slice(1), hit: es[n - 2].id, wrong: es[0].id, say: `Ali jedno okretanje nije dovoljno. Kad se ${last.val} skine, stek čeka ${es[n - 2].val}, a na čelu je ${es[0].val}. Stariji su <b>među sobom</b> i dalje u pogrešnom redu, pa bi se okretalo pri svakom skidanju.` });
        }
        const back = [...es].reverse();
        snap({ line: back, hit: last.id, top: true, say: `Cilj je zato <b>obrnut</b> red: najnoviji na čelu, najstariji na kraju. Tada su stek i red ista stvar, i skidanje ne traži ništa.` });
        const fresh = { id: 99, val: last.val === 9 ? 1 : last.val + 1 };
        snap({ stack: [...es, fresh], line: [...back, fresh], hit: 99, say: `Kako ostaje obrnut kad stigne nov, recimo ${fresh.val}? Uđe na kraj, jedino mesto gde može. Svi ispred njega su već u dobrom redu.` });
        snap({ stack: [...es, fresh], line: [fresh, ...back], hit: 99, top: true, say: `Svi stari, njih ${n}, pređu sa čela na kraj. Međusobni red im se ne menja, a novi je na čelu. <b>Ako je red bio obrnut pre upisa, obrnut je i posle.</b> Zato se okreće posle svakog upisa, a ne jednom na kraju.` });
      }
      f.push({ stack: null, line: null, out, answer: out, say: `Naredbe iz primera treba da vrate ${code(answerText(out))}. Prvi ${code("null")} je za konstruktor, a ${code("push")} ne vraća ništa.` });
      return f;
    },
    draw(f, { ops }) {
      const list = (t) => (e) => ({ state: e.id === f.hit ? "found" : e.id === f.wrong && t ? "active" : "idle" });
      if (!f.line) { let st = []; ops.forEach((o, id) => { if (o.op === "push") st.push({ id, val: o.val }); else if (o.op === "pop") st.pop(); }); return [...strip(f, ops), label("l", W / 2, 110, "rezultat svake naredbe je ispod nje", { anchor: "middle" }), ...queue("a", 180, "ostalo na steku", st.map((e) => ({ ...e, id: "s" + e.id })), Math.max(1, st.length), () => ({ state: "seen" }), { front: "dno" })]; }
      return [...strip(f, ops),
        ...queue("a", ROW1, "stek", f.stack.map((e) => ({ ...e, id: "s" + e.id })), 5, (e) => ({ state: e.id === "s" + f.hit ? "found" : "idle" }), { front: "dno" }),
        ...queue("b", ROW2, "red", f.line, 5, list(true)),
        label("r1", slotX(5) + 12, ROW1 + 26, "uzima se zdesna"), label("r2", slotX(5) + 12, ROW2 + 26, f.top ? "čelo je vrh steka" : "uzima se sleva")];
    },
    article: [
      ["Šta se traži", `
        <p>Struktura ${code("MyStack")} sa četiri naredbe: ${code("push(x)")}, ${code("pop()")}, ${code("top()")} i ${code("empty()")}. LeetCode ih poziva redom:</p>
        <pre>["MyStack", "push", "push", "top", "pop", "empty"]
[[],        [1],    [2],    [],    [],    []]
izlaz: [null, null, null, 2, 2, false]</pre>
        <p>Sme da se koriste najviše dva ${concept("red", "reda")}, i samo obične radnje reda: dodaj na kraj, skini sa čela, pogledaj čelo, veličina, da li je prazan.</p>`],
      ["Zašto je to uopšte teško", `
        <p>${concept("stek", "Stek")} uzima sa istog kraja na koji dodaje, a red sa suprotnog. Jedini način da se redosled promeni je da se elementi skidaju i ponovo stavljaju. Svako rešenje zato plaća premeštanje, a razlikuju se po tome <b>kada</b> ga plaćaju i <b>koliko elemenata</b> pomere.</p>`],
      ["Okretanje čuva međusobni red", `
        <p>Kad se sa čela reda skida i odmah vraća na kraj, elementi idu ukrug. Iz 1 2 3 može da nastane 2 3 1 ili 3 1 2, ali nikad 3 2 1. Zato se obrnut redosled ne može napraviti jednim okretanjem na kraju, nego samo upis po upis, dok je stari deo već obrnut.</p>`],
      ["Zamke", `
        <ul><li><b>Okretanje za jedan previše.</b> Pomera se onoliko elemenata koliko ih je bilo <i>pre</i> upisa. Ako se pomeri i novi, vratio se na kraj.</li>
        <li><b>Skriveno varanje.</b> ${code("VecDeque")} ima i ${code("pop_back")}, i sa njim je zadatak jedan red. Ali to nije radnja reda.</li>
        <li><b>${code("top")} ne sme da menja sadržaj.</b> Ako se vrh traži premeštanjem, sve mora da se vrati kako je bilo.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Vrednosti su od 1 do 9, a poziva je najviše 100. Za toliko je brzo svako rešenje.</li>
        <li>${code("pop")} i ${code("top")} se zovu samo nad nepraznim stekom.</li>
        <li>Dodatno pitanje: može li sa samo jednim redom? Može, i to je drugo rešenje.</li></ul>`],
      ["Obrnut zadatak", `
        <p>Red od dva steka je zadatak ${problem("0232", "implement_queue_using_stacks", "lenjo", "Implement Queue using Stacks")}. Nije simetričan: presipanje iz steka u stek <i>obrne</i> redosled, pa se tamo svaki element pomeri najviše jednom. Presipanje iz reda u red ga ne menja, i zato je ovde teže.</p>`],
    ],
  };
  /** Nezavisan uzor: običan niz. Vraća LeetCode izlaz bez konstruktora. */
  function run(ops) {
    const st = [];
    return ops.map((o) => (o.op === "push" ? (st.push(o.val), null) : o.op === "pop" ? st.pop() : o.op === "top" ? st.at(-1) : !st.length));
  }

  // ---------- 1. skupo skidanje ----------
  const lazy = {
    id: "skupo-skidanje", tab: "1. Skupo skidanje", name: "Skupo skidanje", file: "lazy_pop", title: "Upis odmah, a posao tek kad se skida", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Elementi čekaju redom kojim su stigli. Kad treba skinuti vrh, svi ispred njega se presele u drugi red. Vreme gore je za <code>pop</code>; ostale naredbe su O(1).",
    pro: "push je najjeftiniji mogući, a premešta se samo ako se zaista skida", con: "Svaki pop premešta sve, i već sledeći počinje ispočetka",
    why: [["Prednost", "Dobro kad se mnogo upisuje, a skida retko ili nikad."], ["Mana", "Posao jednog skidanja ne pomaže sledećem."]],
    frames({ ops }) {
      let q = [], spare = [], last = null, id = 0, total = 0, saidAgain = false; const out = [], f = [];
      const snap = (o) => f.push({ q: [...q], spare: [...spare], last, top: last?.id, out: [...out], note: `ukupno: ${moves(total)}`, ...o });
      snap({ before: true, hl: ["spare: VecDeque::new(),"], say: `Dva prazna reda. U ${code("queue")} su uvek svi elementi, a ${code("spare")} je prazan između dve naredbe. Kraj reda ne sme da se čita, pa se vrednost sa vrha pamti i posebno, u ${code("last")}.` });
      ops.forEach((o, at) => {
        if (o.op === "push") { last = { id: id++, val: o.val }; q.push(last); out[at] = null; snap({ at, hit: last.id, hl: ["self.queue.push_back(x);", "self.last = x;"], say: `${code(`push(${o.val})`)}: na kraj, i gotovo.${id === 1 ? " Nijedan drugi element se ne dira." : ""}` }); return; }
        if (o.op === "top") { out[at] = last.val; snap({ at, hit: last.id, hl: ["pub fn top(&self) -> i32 {"], say: `${code("top()")} vraća zapamćeno ${last.val}.` }); return; }
        if (o.op === "empty") { out[at] = !q.length; snap({ at, hl: ["self.queue.is_empty()"], say: `${code("empty()")}: red ${q.length ? "nije prazan, pa false" : "je prazan, pa true"}.` }); return; }
        const was = q.length;
        while (q.length > 1) {
          last = q.shift(); spare.push(last); total++;
          snap({ at, hit: last.id, top: q.at(-1).id, hl: ["self.last = older;", "self.spare.push_back(older);"], say: spare.length === 1 ? `${code("pop()")}: traži se ${q.at(-1).val}, a ispred ${was === 2 ? "je još jedan" : `ih je ${was - 1}`}. ${last.val} prelazi u drugi red.` : `${last.val} prelazi${q.length === 1 ? `. Prešao je poslednji, pa će on biti sledeći vrh: ${code("last")} je ${last.val}` : ""}.` });
        }
        const top = q.shift(); [q, spare] = [spare, q]; out[at] = top.val; if (!q.length) last = null;
        snap({ at, gone: top, hl: ["let top = self.queue.pop_front().unwrap();", "std::mem::swap(&mut self.queue, &mut self.spare);"], say: `${top.val} je ostao sam, dakle na čelu, i skida se. Redovi zamene uloge${was > 2 ? ", a elementi su opet <b>istim</b> redom kao pre." : "."}${was > 2 && !saidAgain ? (saidAgain = true, " Sledeći pop zato mora sve ponovo.") : ""}` });
      });
      snap({ answer: out, done: true, hl: ["queue: VecDeque<i32>,"], say: `Izlaz: ${code(answerText(out))}. Ukupno ${moves(total)}, sva pri skidanju.` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops);
      return [...strip(f, ops), ...queue("a", ROW1, "queue", f.q, d, shade(f)), ...queue("b", ROW2, "spare", f.spare, d, shade(f)), ...gone(f), ...note(f), label("lt", 300, 320, `last: ${f.last?.val ?? "–"}`)];
    },
    article: [
      ["Ideja", `
        <p>Upis je prirodna radnja reda, pa se ne dira. Vrh steka je na kraju, i do njega se dolazi tako što se svi ispred sklone u drugi red. Ostane jedan element, i on je istovremeno kraj i čelo.</p>`],
      ["Zašto je tačno", `
        <p>Presipanje iz reda u red čuva redosled: ko je bio ispred, i dalje je ispred. Zato posle svakog ${code("pop")} elementi ponovo stoje redom kojim su stigli, i isto pravilo važi za sledeći poziv.</p>`],
      ["Zašto se vrh pamti posebno", `
        <p>${code("top")} bi bez toga morao da presipa sve, pročita poslednji, pa vrati i njega. Dovoljno je zapamtiti vrednost: posle upisa je to novi element, a posle skidanja onaj koji je prešao poslednji, jer je bio odmah ispod vrha.</p>`],
      ["Složenost", `
        <p><b>${code("push")}, ${code("top")} i ${code("empty")} su O(1), ${code("pop")} je O(n).</b> Pražnjenje steka od n elemenata premešta n · (n − 1) / 2: za 50 elemenata 1.225 puta.</p>
        <p><b>Memorija, O(n)</b>: dva reda, od kojih je jedan uvek prazan, ali čuva zauzeto mesto.</p>`],
      ["Zamke", `
        <ul><li><b>Prazan red posle poslednjeg skidanja.</b> ${code("last")} tada sadrži staru vrednost. Ne smeta, jer se ${code("top")} ne zove nad praznim stekom.</li>
        <li><b>Kopiranje umesto zamene.</b> Ako se elementi posle skidanja presipaju nazad, posao je dvostruk. Dovoljno je da redovi zamene uloge.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("mem-swap", "mem::swap")} zameni dva reda bez dodirivanja elemenata. Sa dva polja iste strukture radi direktno, jer su to dve različite pozajmice.</li>
        <li>${code("pop_front().unwrap()")} je ovde bezbedan: petlja je upravo proverila dužinu, a zadatak ne zove ${code("pop")} nad praznim.</li></ul>`],
    ],
  };

  // ---------- 2. okretanje ----------
  const rotate = {
    id: "okretanje", tab: "2. Okretanje pri upisu", name: "Okretanje pri upisu", file: "rotate", title: "Posle svakog upisa red se okrene do novog", height: 350,
    time: "O(n)", space: "O(n)",
    lead: "Novi uđe na kraj, a svi stariji pređu sa čela iza njega. Red je zato uvek obrnut, i vrh steka stoji na čelu. Vreme gore je za <code>push</code>; ostale naredbe su O(1).",
    pro: "Samo jedan red i jedno pravilo; pop i top su obične radnje reda", con: "Svaki upis pomeri sve što je do tada na steku",
    why: [["Prednost", "Odgovor na dodatno pitanje: jedan red je dovoljan."], ["Mana", "Upis u dubok stek košta kao njegova dubina, i kad se element odmah skida."]],
    frames({ ops }) {
      let q = [], id = 0, total = 0; const out = [], f = [];
      const snap = (o) => f.push({ q: [...q], top: q[0]?.id, out: [...out], note: `ukupno: ${moves(total)}`, ...o });
      snap({ before: true, hl: ["queue: VecDeque::new(),"], say: "Jedan prazan red. Pravilo koje važi pre i posle svake naredbe: na čelu je vrh steka, a iza njega sve stariji." });
      ops.forEach((o, at) => {
        if (o.op === "push") {
          const e = { id: id++, val: o.val }, older = q.length, top = q[0]?.id; q.push(e); out[at] = null;
          snap({ at, hit: e.id, top: older ? top : e.id, hl: ["let older = self.queue.len();", "self.queue.push_back(x);"], say: older ? `${code(`push(${o.val})`)}: ulazi na kraj, a ispred ${older === 1 ? "je jedan stariji" : `${older < 5 ? "su" : "je"} ${older} ${plural(older, "starija", "starija", "starijih")}`}. ${older === 1 ? "Toliko puta se red okreće." : "Svi treba da pređu iza njega."}` : `${code(`push(${o.val})`)}: jedini element je odmah i na čelu.` });
          for (let i = 0; i < older; i++) {
            const m = q.shift(); q.push(m); total++;
            snap({ at, hit: m.id, top: i === older - 1 ? e.id : top, hl: ["let front = self.queue.pop_front().unwrap();", "self.queue.push_back(front);"], say: `${m.val} sa čela na kraj.${i === older - 1 ? ` ${e.val} je stigao na čelo${older > 1 ? ", a iza njega su stariji istim redom kao pre" : ""}.` : ""}` });
          }
          return;
        }
        if (o.op === "top") { out[at] = q[0].val; snap({ at, hit: q[0].id, hl: ["*self.queue.front().unwrap()"], say: `${code("top()")} čita čelo: ${q[0].val}.` }); return; }
        if (o.op === "empty") { out[at] = !q.length; snap({ at, hl: ["self.queue.is_empty()"], say: `${code("empty()")}: red ${q.length ? "nije prazan, pa false" : "je prazan, pa true"}.` }); return; }
        const e = q.shift(); out[at] = e.val;
        snap({ at, gone: e, hl: ["pub fn pop(&mut self) -> i32 {"], say: `${code("pop()")} skida čelo, ${e.val}.${q.length ? ` Sledeći vrh, ${q[0].val}, već je na čelu i ništa se ne pomera.` : " Stek je prazan."}` });
      });
      snap({ answer: out, done: true, hl: ["queue: VecDeque<i32>,"], say: `Izlaz: ${code(answerText(out))}. Ukupno ${moves(total)}, sva pri upisu.` });
      return f;
    },
    draw: (f, { ops }) => [...strip(f, ops), ...queue("a", 160, "queue", f.q, depth(ops), shade(f)), ...gone(f), ...note(f)],
    article: [
      ["Ideja", `
        <p>Umesto da se vrh traži, stalno se drži na mestu gde je red jedino i može da ga da. To je ${concept("stek-preko-reda", "stek preko reda")} u najkraćem obliku.</p>`],
      ["Zašto je tačno", `
        <p>Pretpostavi da je pre upisa red obrnut: vrh, pa sve stariji. Novi ide na kraj. Onda svih k starih prelazi iza njega, jedan po jedan, pa su opet istim redom, samo posle novog. Novi je najmlađi i na čelu je, dakle red je ponovo obrnut. ${code("pop")} skida čelo i ostatak ostaje obrnut. Prazan red je obrnut sam po sebi.</p>`],
      ["Tačno k okretanja", `
        <p>Broj se uzima <b>pre</b> upisa. Sa k − 1 bi na čelu bio najstariji, a sa k + 1 prethodni vrh, dok bi novi otišao na kraj. Greška se ne vidi dok je na steku samo jedan element.</p>`],
      ["Složenost", `
        <p><b>${code("push")} je O(n), ostalo O(1).</b> Upis n elemenata premešta n · (n − 1) / 2 puta: za 50 elemenata 1.225, isto kao pražnjenje kod prethodnog rešenja. Razlika je u tome ko plaća, a ne koliko.</p>
        <p><b>Memorija, O(n)</b>: samo jedan red.</p>`],
      ["Varijanta sa dva reda", `
        <p>Često se vidi i ovako: novi uđe u prazan pomoćni red, svi stari se presele iza njega, pa redovi zamene uloge. Rezultat i broj premeštanja su isti. Drugi red ne donosi ništa.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vecdeque", "VecDeque")} ima i ${code("rotate_left")}, koji bi ovo uradio u jednom pozivu. Zadatak ga ne dozvoljava, jer to nije radnja reda.</li>
        <li>${code("for _ in 0..older")}: donja crta kaže da broj kruga nije potreban.</li>
        <li>${code("impl Default")} je tu zbog Clippy-ja, koji ga traži uz ${code("new()")} bez argumenata. Vidi ${concept("default", "Default")}.</li></ul>`],
    ],
  };

  // ---------- 3. mali i veliki ----------
  const split = {
    id: "mali-i-veliki", tab: "3. Mali i veliki red", name: "Mali i veliki red", file: "small_and_large", title: "Okreći samo mali red, a veliki diraj retko", height: 350, best: true, technique: ["Stack using a queue"],
    time: "O(√n)", space: "O(n)",
    lead: "Oba reda su obrnuta. Novi elementi se okreću samo u malom, a kad mali preraste koren velikog, spoje se. Vreme gore je prosek za <code>push</code>; ostale naredbe su uvek O(1).",
    pro: "Upis u dubok stek ne dira većinu elemenata, a skidanje je i dalje jedan korak", con: "Pojedinačan upis koji pokrene spajanje je O(n)",
    why: [["Zašto ovo", "Jedino od rešenja sa dva reda čije vreme po naredbi ne raste srazmerno dubini."], ["Kada ne", "Za stek od desetak elemenata je okretanje jednako dobro, a kraće."]],
    frames({ ops }) {
      let small = [], large = [], id = 0, total = 0, saidWhy = false, saidRest = false; const out = [], f = [];
      const snap = (o) => f.push({ small: [...small], large: [...large], top: (small[0] ?? large[0])?.id, out: [...out], note: `ukupno: ${moves(total)}`, ...o });
      snap({ before: true, hl: ["small: VecDeque::new(),", "large: VecDeque::new(),"], say: `Dva prazna reda. Svi iz ${code("small")} su noviji od svih iz ${code("large")}, a u oba je najnoviji na čelu. Vrh steka je zato čelo malog, ili velikog ako je mali prazan.` });
      ops.forEach((o, at) => {
        if (o.op === "push") {
          const e = { id: id++, val: o.val }, newer = small.length, top = (small[0] ?? large[0] ?? e).id; small.push(e); out[at] = null;
          const merge = small.length ** 2 > large.length, size = small.length, rule = `${size} · ${size} = ${size * size}`;
          snap({ at, hit: e.id, top: newer ? top : e.id, hl: ["self.small.push_back(x);"], say: `${code(`push(${o.val})`)} ide u mali red. ${newer ? `U njemu ${newer === 1 ? "je već jedan" : `su već ${newer}`}, pa se toliko puta okreće.` : large.length ? `Mali je bio prazan, pa nema šta da se okreće${saidRest ? "." : `: <b>${large.length === 1 ? "element" : "elementi"} u velikom se ne ${large.length === 1 ? "dira" : "diraju"}</b>.`}` : "Nema šta da se okreće."}` });
          if (!newer && large.length) saidRest = true;
          for (let i = 0; i < newer; i++) { const m = small.shift(); small.push(m); total++; snap({ at, hit: m.id, top: i === newer - 1 ? e.id : top, hl: ["let front = self.small.pop_front().unwrap();", "self.small.push_back(front);"], say: `${m.val} sa čela na kraj malog.${i === newer - 1 ? ` ${e.val} je na čelu.` : ""}` }); }
          if (merge) {
            const k = large.length; small.push(...large); large = []; total += k;
            const moved = small.slice(size).map((x) => x.id);
            if (k) snap({ at, moved, hl: ["if self.small.len() * self.small.len() > self.large.len() {", "while let Some(older) = self.large.pop_front() {", "self.small.push_back(older);"], say: `U malom ${plural(size, "je", "su", "je")} ${size}, a ${rule} je više od ${k}, koliko ih je u velikom. Stariji se nadovežu iza novijih. ${saidWhy ? "" : "Pošto su oba reda bila obrnuta, i spojeni je obrnut, bez ikakvog okretanja."}` });
            [small, large] = [large, small];
            snap({ at, moved: [], hl: ["std::mem::swap(&mut self.small, &mut self.large);"], say: k ? `Redovi zamene uloge: spojeni je sada veliki, a mali kreće od nule.${saidWhy ? "" : " Sledeće spajanje dolazi tek kad se mali ponovo dovoljno napuni."}` : `Veliki je prazan, pa ${rule} odmah prelazi 0: ${e.val} postaje veliki red.` });
            if (k) saidWhy = true;
          }
          return;
        }
        const from = small.length ? small : large, name = small.length ? "malog" : "velikog";
        if (o.op === "top") { out[at] = from[0].val; snap({ at, hit: from[0].id, hl: ["*self.small.front().or(self.large.front()).unwrap()"], say: `${code("top()")} čita čelo ${name}: ${from[0].val}.${small.length ? "" : " Mali je prazan."}` }); return; }
        if (o.op === "empty") { out[at] = !from.length; snap({ at, hl: ["self.small.is_empty() && self.large.is_empty()"], say: `${code("empty()")}: ${from.length ? "bar jedan red nije prazan, pa false" : "oba su prazna, pa true"}.` }); return; }
        const e = from.shift(); out[at] = e.val;
        snap({ at, gone: e, hl: name === "malog" ? ["let newest = self.small.pop_front();"] : ["newest.unwrap_or_else(|| self.large.pop_front().unwrap())"], say: `${code("pop()")} skida čelo ${name}, ${e.val}.${name === "malog" ? "" : " Mali je prazan, pa je vrh steka u velikom."} Ništa se ne premešta.` });
      });
      snap({ answer: out, done: true, hl: ["small: VecDeque<i32>,", "large: VecDeque<i32>,"], say: `Izlaz: ${code(answerText(out))}. Ukupno ${moves(total)}. Sa dubinom razlika prema okretanju raste: za 100 upisa je 882 prema 4.950.` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), look = (e) => (f.moved?.includes(e.id) ? { ...shade(f)(e), state: "active" } : shade(f)(e));
      return [...strip(f, ops), ...queue("a", ROW1, "small", f.small, d, look), ...queue("b", ROW2, "large", f.large, d, look), ...gone(f), ...note(f)];
    },
    article: [
      ["Ideja", `
        <p>Okretanje je skupo samo zato što se pri svakom upisu dira ceo stek. Ako se noviji elementi drže odvojeno, u malom redu, okreće se samo on. A dok je mali red pun, ${code("pop")} i ${code("top")} rade nad njim i za veliki i ne znaju.</p>
        <p>Mali red ne sme da raste bez kraja, inače bi se i on skupo okretao. Zato se povremeno nadoveže na veliki.</p>`],
      ["Zašto je tačno", `
        <p>Dva pravila važe posle svake naredbe: oba reda su obrnuta (najnoviji na čelu), i sve u malom je novije od svega u velikom. Kad se veliki nadoveže iza malog, dobije se jedan obrnut red, jer se svi iz malog nalaze ispred svih starijih. Vrh je zato uvek čelo prvog nepraznog.</p>`],
      ["Zašto baš koren", `
        <p>Dve cene vuku na suprotne strane. Sa malim redom od najviše k elemenata jedan upis okreće do k, a spajanje, koje pomera ceo veliki, dolazi na svakih k upisa, dakle oko n / k po upisu. Zbir k + n / k je najmanji kad je k = √n, i tada je oko 2√n.</p>
        <p>Koren se nigde ne računa: ${code("small · small > large")} je isto pitanje, samo u celim brojevima.</p>`],
      ["Složenost", `
        <p><b>${code("push")} je O(√n) u proseku, ostalo uvek O(1).</b> U proseku znači: ma kakav bio redosled naredbi, ukupan posao je srazmeran broju upisa puta √n. Pojedinačan upis koji pokrene spajanje jeste O(n), ali pre njega je moralo da prođe dovoljno jeftinih.</p>
        <p>Prebrojano: 100 upisa zaredom premesti 882 elemenata, a okretanje 4.950. Za 3.000 upisa je to 159.253 prema 4.498.500.</p>
        <p><b>Memorija, O(n)</b>: svaki element je u tačno jednom redu.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled pri spajanju.</b> Veliki se nadovezuje iza malog, nikad obrnuto: u protivnom bi stariji stali ispred novijih.</li>
        <li><b>Provera posle okretanja.</b> Pre spajanja mali mora već da bude obrnut, zajedno sa novim elementom.</li>
        <li><b>Prazan mali red nije prazan stek.</b> ${code("empty")} pita oba.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("self.small.front().or(self.large.front())")}: ${code("Option::or")} daje prvi ako postoji, inače drugi. Piše tačno pravilo „mali, pa veliki“.</li>
        <li>${code("unwrap_or_else")} prima funkciju, pa se veliki red dira samo ako je mali bio prazan. Običan ${code("unwrap_or")} bi sa njega skinuo element svaki put.</li>
        <li>${concept("while-let", "while let")} prazni veliki red bez brojanja, i ostavlja ga praznog i spremnog za ${concept("mem-swap", "zamenu")}.</li></ul>`],
    ],
  };

  // ---------- 4. red u redu ----------
  const nested = {
    id: "red-u-redu", tab: "4. Red u redu", name: "Red u redu", file: "nested", title: "Ceo stari red je jedan element novog", height: 350,
    time: "O(1)", space: "O(n)",
    lead: "Novi red ima samo dva elementa: vrh, i ceo prethodni red. Ništa se ne premešta, pa je sve O(1). Ali redova ima koliko i elemenata, a zadatak dozvoljava dva.",
    pro: "Svaka naredba je O(1), i u najgorem slučaju", con: "Krši ograničenje zadatka, i za svaki upis zauzima memoriju",
    why: [["Prednost", "Pokazuje gde je prava prepreka: u broju redova, a ne u tome što su redovi."], ["Mana", "Nije rešenje po pravilima. Ispod maske je povezana lista."]],
    frames({ ops }) {
      let q = [], id = 0, most = 0, saidOpen = false; const out = [], f = [];
      const snap = (o) => { most = Math.max(most, q.length + 1); f.push({ q: [...q], top: q[0]?.id, out: [...out], note: `redova sada: ${q.length + 1}`, ...o }); };
      snap({ before: true, hl: ["queue: VecDeque::new(),"], say: "Jedan prazan red. Element reda ovde može da bude broj ili ceo drugi red." });
      ops.forEach((o, at) => {
        if (o.op === "push") { const old = q.length; q = [{ id: id++, val: o.val }, ...q]; out[at] = null; snap({ at, hit: q[0].id, hl: ["let below = std::mem::take(&mut self.queue);", "self.queue.push_back(Item::Value(x));", "self.queue.push_back(Item::Below(below));"], say: `${code(`push(${o.val})`)}: nov red dobija ${o.val}, pa ceo stari red ${old ? `sa ${old} ${plural(old, "brojem", "broja", "brojeva")}` : "(prazan)"} kao jedan element.${old === 1 ? " <b>Unutra se ništa nije pomerilo.</b>" : ""}` }); return; }
        if (o.op === "top") { out[at] = q[0].val; snap({ at, hit: q[0].id, hl: ["Some(Item::Value(x)) => *x,"], say: `${code("top()")} čita čelo spoljnog reda: ${q[0].val}.` }); return; }
        if (o.op === "empty") { out[at] = !q.length; snap({ at, hl: ["self.queue.is_empty()"], say: `${code("empty()")}: spoljni red ${q.length ? "ima elemente, pa false" : "je prazan, pa true"}.` }); return; }
        const e = q[0]; q = q.slice(1); out[at] = e.val;
        snap({ at, gone: e, hl: ["(Some(Item::Value(x)), Some(Item::Below(below))) => {", "self.queue = below;"], say: saidOpen ? `${code("pop()")}: skida se ${e.val}, a red iza njega postaje spoljni.` : `${code("pop()")}: skida se ${e.val}, pa i drugi element, a to je ceo prethodni red. On postaje spoljni, tačno onakav kakav je bio pre tog upisa.` }); saidOpen = true;
      });
      snap({ answer: out, done: true, hl: ["queue: VecDeque<Item>,"], say: `Izlaz: ${code(answerText(out))}. Nijedno premeštanje, ali je u jednom trenutku postojalo ${most} ${plural(most, "red", "reda", "redova")}. Zadatak traži najviše dva.` });
      return f;
    },
    draw(f, { ops }) {
      const d = depth(ops), y0 = 104, H = 140, right = 60 + d * 50 + 70, n = f.q.length;
      const box = (key, i, state) => mark.cell(key, 60 + i * 50, y0 + i * 4, right - 4 * i - (60 + i * 50), H - 8 * i, "", { state });
      return [...strip(f, ops), label("q", 60, y0 - 10, "queue"), ...f.q.map((e, i) => box("b" + e.id, i, "seen")), box("bx", n, "ghost"),
        ...f.q.map((e, i) => mark.cell("e" + e.id, 60 + i * 50 + 6, y0 + H / 2 - 15, 36, 30, e.val, { size: 16, state: e.id === f.hit ? "active" : e.id === f.top ? "compare" : "idle" })), ...gone(f), ...note(f)];
    },
    article: [
      ["Ideja", `
        <p>Premeštanje postoji da bi novi stigao ispred starih. Ako su svi stari upakovani u <b>jedan</b> element, dovoljno je da novi uđe prvi, a paket iza njega. Skidanje je raspakivanje: ${code("pop_front")} dvaput, i ono što je drugo izašlo je stek od pre upisa.</p>`],
      ["Da li je to po pravilima", `
        <p>Koriste se samo obične radnje reda: dodaj na kraj, skini sa čela, pogledaj čelo. Ali zadatak kaže „samo dva reda“, a ovde ih ima n + 1. Zato ovo nije izabrano, iako mu je složenost najbolja.</p>
        <p>Kad bi se ograničenje svelo samo na to <i>kako</i> se red koristi, zadatak bi bio O(1). To znači da težina dolazi od broja redova.</p>`],
      ["Šta je ovo zapravo", `
        <p>Svaki red ima vrednost i vezu ka sledećem, dakle čvor ${concept("povezana-lista", "povezane liste")}, samo skuplji. Stek nad povezanom listom radi upravo ovako: novi čvor pokaže na stari početak.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b> za svaku naredbu. Stari red se ne kopira: premešta se samo njegov opis (adresa, početak, dužina i zauzeto mesto). <b>Memorija, O(n)</b>, ali po jedno zauzimanje za svaki upis, a ne povremeno kao kod običnog reda.</p>`],
      ["Zamka: brisanje", `
        <p>Kad se stek obriše, spoljni red briše svoj sadržaj, a to je red, koji briše svoj, i tako u dubinu. Rust to radi rekurzijom i za vrlo dubok stack prepuni stack poziva, pa program stane. Zato rešenje ima ${concept("drop", "Drop")} koji skida sloj po sloj. Test to proverava sa 200.000 elemenata. Za 100 poziva iz zadatka ne bi bio potreban.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("enum", "enum")} ${code("Item")} je način da u istom redu stoje broj i red. Tip sadrži sam sebe, a to sme jer ${code("VecDeque")} svoj sadržaj drži na heap-u, pa mu je veličina poznata.</li>
        <li>${concept("mem-take", "mem::take")} izvadi stari red iz ${code("&mut self")} i ostavi prazan. Običan premeštaj prevodilac ne dozvoljava, jer bi polje ostalo bez vrednosti.</li>
        <li>${code("unreachable!")} označava slučajeve koji po zadatku ne postoje. Ako se ipak dese, program stane sa porukom umesto da vrati izmišljen broj.</li></ul>`],
    ],
  };

  LC.start({
    number: 225, title: "Implement Stack using Queues", difficulty: "Lako", url: "https://leetcode.com/problems/implement-stack-using-queues/", strict: true,
    meta: {
      date: "2026-12-20",
      card: "samo vežba: stek je u svakom jeziku gotov (u Rustu Vec), i nema razloga da se pravi od redova",
      summary: "Stek sa push, pop, top i empty, napravljen od najviše dva reda.",
      topics: ["Queue", "Stack"],
      techniques: ["Stack using a queue"],
      structures: ["Stack", "VecDeque"],
      rust: ["Default", "Drop", "enum", "impl and methods", "match", "mem::swap", "mem::take", "while let"],
    },
    input: {
      fields: [{ id: "ops", label: "naredbe", size: 60 }],
      presets: [
        { label: "Upisi i skidanja izmešani", values: { ops: "push(1) push(2) push(3) push(4) top pop push(5) push(6) top pop pop empty" } },
        { label: "LeetCode 1", values: { ops: "push(1) push(2) top pop empty" } },
        { label: "Sve unutra, pa sve napolje", values: { ops: "push(7) push(3) push(9) push(5) pop pop pop pop empty" } },
        { label: "Upiši pa odmah skini", values: { ops: "push(4) push(8) push(2) push(6) pop push(6) pop push(6) pop top" } },
        { label: "Samo upisi", values: { ops: "push(1) push(2) push(3) push(4) push(5) push(6) push(7) push(8) top" } },
        { label: "Isprazni pa ponovo", values: { ops: "push(5) pop empty push(3) push(8) pop top" } },
      ],
      parse({ ops }) {
        const list = [], re = /(push)\s*\(\s*(-?\d+)\s*\)|(pop|top|empty)(?:\s*\(\s*\))?/gi;
        let d = 0;
        const rest = ops.replace(re, (_, push, val, other) => {
          if (push) {
            if (+val < 1 || +val > 9) throw new Error("push: po zadatku su vrednosti od 1 do 9.");
            list.push({ op: "push", val: +val }); d++;
          } else {
            const op = other.toLowerCase();
            if (!d && op !== "empty") throw new Error(`${op}: stek je prazan, a zadatak to ne dozvoljava.`);
            list.push({ op }); if (op === "pop") d--;
          }
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: oblik je push(x), pop, top ili empty, odvojeni razmakom.");
        if (!list.length || list.length > MAX_OPS) throw new Error(`naredbe: za prikaz od 1 do ${MAX_OPS} naredbi.`);
        return { ops: list };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_OPS), ops = [], bias = 0.35 + rnd() * 0.5; let d = 0;
        while (ops.length < n) {
          const r = rnd();
          if (r < bias) { ops.push({ op: "push", val: 1 + Math.floor(rnd() * 9) }); d++; } else if (d && rnd() < 0.6) { ops.push({ op: "pop" }); d--; } else ops.push({ op: d && rnd() < 0.6 ? "top" : "empty" });
        }
        return { ops };
      },
      valid: ({ ops }, ans) => JSON.stringify(ans) === JSON.stringify(run(ops)),
    },
    scenes: [task, lazy, rotate, split, nested],
    compare: {
      nLabel: "najveća dubina steka", race: [10, 30, 100, 1000, 3000],
      layouts: [["fill", "sve unutra, pa sve napolje"], ["swing", "upis i skidanje naizmenično"]],
      benchNote: "Vreme po jednoj naredbi, uz pravljenje i brisanje steka. „Sve unutra, pa sve napolje“: n puta <code>push</code>, pa n puta <code>top</code> i <code>pop</code>. „Naizmenično“: prvo n upisa, pa 2n puta <code>push</code>, <code>top</code>, <code>pop</code> na toj dubini. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Zadatak dozvoljava najviše 100 poziva, pa su veće dubine tu samo da pokažu rast.",
      verdictTitle: "Izabrano: mali i veliki red",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v * 10) / 10);
        const kinds = { fill: "sve unutra pa napolje", swing: "naizmenično" }, names = { lazy_pop: "skupo skidanje", rotate: "okretanje" };
        const loses = Object.keys(kinds).flatMap((l) => Object.keys(names).flatMap((s) => bench[l].filter((b) => b[s] < b.small_and_large * 0.95).map((b) => `${names[s]}, ${kinds[l]}, n = ${num(b.n)}: ${ns(b[s])} prema ${ns(b.small_and_large)} ns`)));
        const f = at("fill", 100), s = at("swing", 100), F = at("fill", 3000), S = at("swing", 3000);
        return `<p>Od rešenja koja poštuju „najviše dva reda“ jedino ovo nema naredbu koja u proseku košta O(n). Na dubini 100 traje ${ns(f.small_and_large)} ns po naredbi kad se stek napuni pa isprazni, i ${ns(s.small_and_large)} ns kad se upisi i skidanja smenjuju.</p>
        <ul><li><b>Zašto ne okretanje:</b> na dubini 100 je ${x(f.rotate, f.small_and_large)} i ${x(s.rotate, s.small_and_large)} puta sporije, a na 3.000 već ${x(F.rotate, F.small_and_large)} i ${x(S.rotate, S.small_and_large)} puta. Kraće je i traži jedan red, pa je za dodatno pitanje iz zadatka pravi odgovor.</li>
        <li><b>Zašto ne skupo skidanje:</b> na dubini 100 je ${x(f.lazy_pop, f.small_and_large)} i ${x(s.lazy_pop, s.small_and_large)} puta sporije. Isplati se samo kad se skoro nikad ne skida.</li>
        <li><b>Zašto ne red u redu:</b> krši broj redova. Vreme mu ne zavisi od dubine, ${ns(f.nested)} ns na 100 i ${ns(F.nested)} ns na 3.000, pa na velikoj dubini pobeđuje.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 5 %: ${loses.join("; ")}.` : "ni od jednog rešenja sa dva reda nije sporije za više od 5 %."}</li>
        <li><b>Koliko košta samo ograničenje:</b> običan stek nad ${code("Vec")}-om, bez ijednog reda, na dubini 100 traje ${ns(f.plain)} i ${ns(s.plain)} ns. Izabrano je ${x(f.small_and_large, f.plain)} i ${x(s.small_and_large, s.plain)} puta sporije od njega, a na dubini 3.000 ${x(F.small_and_large, F.plain)} i ${x(S.small_and_large, S.plain)} puta. U programu se zato stek uvek pravi od ${code("Vec")}-a.</li></ul>`;
      },
      article: [
        ["Ko plaća premeštanje", `
          <table><thead><tr><th>rešenje</th><th>push</th><th>pop</th><th>top</th><th>redova</th></tr></thead><tbody>
          <tr><td>skupo skidanje</td><td>O(1)</td><td>O(n)</td><td>O(1)</td><td>2</td></tr>
          <tr><td>okretanje</td><td>O(n)</td><td>O(1)</td><td>O(1)</td><td>1</td></tr>
          <tr><td>mali i veliki</td><td>O(√n) u proseku</td><td>O(1)</td><td>O(1)</td><td>2</td></tr>
          <tr><td>red u redu</td><td>O(1)</td><td>O(1)</td><td>O(1)</td><td>n + 1</td></tr></tbody></table>`],
        ["Zašto prva dva nisu ista", `
          <p>Kad se stek napuni pa isprazni, oba premeste tačno n · (n − 1) / 2 elemenata. Razlikuju se kad su naredbe izmešane. Na dubini n upis pa skidanje košta oba po oko n premeštanja, svaki put. Ali ako se samo upisuje, skupo skidanje ne premesti nijedan element, a ako se posle punjenja samo skida, okretanje je sve već platilo.</p>`],
        ["Trik sa korenom", `
          <p>Ista ideja se sreće i drugde: mali deo koji se jeftino menja, veliki koji se retko dira, i povremeno spajanje. Tako rade baze koje nove zapise drže u maloj uređenoj tabeli u memoriji, a zatim ih spajaju sa velikom na disku. Veličina malog dela je uvek pogodba između cene jedne izmene i cene spajanja.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Stvaran program:</b> nijedno. ${code("Vec")} je ${concept("stek", "stek")}.</li>
          <li><b>Zadatak na razgovoru:</b> prvo okretanje, jer je najkraće i radi sa jednim redom. Zatim mali i veliki red, kao odgovor na „može li brže“.</li>
          <li><b>Samo dva reda i mnogo naredbi:</b> mali i veliki.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Dva reda sa prebacivanjem pri upisu.</b> Novi u prazan red, stari iza njega, pa zamena. Isti broj premeštanja kao okretanje, sa jednim redom više.</li>
          <li><b>Skupo skidanje bez zapamćenog vrha.</b> Ista ideja, samo što i ${code("top")} postaje O(n).</li>
          <li><b>Skupo skidanje sa jednim redom.</b> Umesto u drugi red, prvih n − 1 se vrti u istom. Radi jednako, a ${code("spare")} nestaje.</li></ul>`],
      ],
    },
  });
})();
