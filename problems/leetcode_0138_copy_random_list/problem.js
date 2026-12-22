// Copy List with Random Pointer: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const S = 58, CW = 44, CH = 40, TOP = 100, LOW = 250;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (p) => `[${p.map(([v, r]) => `[${v},${r ?? "null"}]`).join(",")}]`;
  const target = (p, i) => p[i][1];
  /** Opis random veze čvora i: „ka #2“ ili „nigde“. */
  const toWhere = (p, i) => (target(p, i) == null ? "nigde (null)" : target(p, i) === i ? "na samog sebe" : `ka #${target(p, i)}`);

  // ---------- zajedničko crtanje ----------
  // Mesta su na koracima od S: original i je na mestu 2i u gornjem redu. Kopija i je ispod njega,
  // ili, dok su liste isprepletane, u gornjem redu na mestu 2i + 1. Kraj liste je na mestu 2n.
  const left = (n) => (W - (2 * n * S + CW)) / 2;
  /** Gornji levi ugao polja za ključ: "o3" original, "c3" kopija, "none"/"cnone" kraj liste. */
  function place(key, f, n) {
    if (key === "none") return { x: left(n) + 2 * n * S, y: TOP };
    if (key === "cnone") return { x: left(n) + 2 * n * S, y: LOW };
    const i = Number(key.slice(1));
    if (key[0] === "o") return { x: left(n) + 2 * i * S, y: TOP };
    return (f.top || []).includes(i) ? { x: left(n) + (2 * i + 1) * S, y: TOP } : { x: left(n) + 2 * i * S, y: LOW };
  }
  /** Strelica `next` od polja do polja, odsečena na ivicama. */
  function arrow(key, a, b, state) {
    const ax = a.x + CW / 2, ay = a.y + CH / 2, bx = b.x + CW / 2, by = b.y + CH / 2, dx = bx - ax, dy = by - ay;
    const t = Math.min((CW / 2 + 4) / Math.abs(dx || 1e-9), (CH / 2 + 4) / Math.abs(dy || 1e-9));
    return mark.link(key, ax + t * dx, ay + t * dy, bx - t * dx, by - t * dy, { arrow: true, state });
  }
  /**
   * Ceo crtež. Kadar nosi: `copies` (indeksi napravljenih kopija), `links` (parovi ključeva za next),
   * `rand` (parovi za random), `top` (kopije u gornjem redu), `cur`, `look`, `lookCopy`.
   */
  function scene(f, p) {
    const n = p.length, m = [];
    if (!n) return [mark.text("e", W / 2, 150, "prazna lista: None", { anchor: "middle", cls: "label", size: 15 })];
    m.push(mark.text("lo", 14, TOP - 52, "original", { cls: "label", size: 14 }));
    if ((f.copies || []).length && (f.copies || []).some((i) => !(f.top || []).includes(i))) m.push(mark.text("lc", 14, LOW - 52, "kopija", { cls: "label", size: 14 }));
    const look = (key) => {
      const i = Number(key.slice(1));
      if (key[0] === "o") return i === f.cur ? "active" : i === f.look ? "compare" : "idle";
      return i === f.cur && f.mine ? "active" : i === f.lookCopy ? "compare" : f.done || (f.fixed || []).includes(i) ? "found" : "seen";
    };
    for (const [a, b] of f.links || []) m.push(arrow(`n${a}`, place(a, f, n), place(b, f, n), a[0] === "c" ? "seen" : "idle"));
    for (const [a, b] of f.rand || []) {
      const pa = place(a, f, n), pb = place(b, f, n), hot = (a === "o" + f.cur && f.look != null) || (a === "c" + f.cur && f.mine);
      const state = hot ? "active" : a[0] === "c" ? "found" : "dim";
      if (pa.y === pb.y) {
        m.push(mark.arc(`r${a}`, pa.x + CW / 2 - 6, pb.x + CW / 2 + 6, pa.y - 2, { state }));
        m.push(mark.pointer(`p${a}`, pb.x + CW / 2 + 6, pb.y - 2, "", { down: true, state }));
      } else m.push(arrow(`r${a}`, pa, pb, hot ? state : "dim")); // dok se razdvaja, između redova
    }
    const ends = new Set((f.links || []).map(([, b]) => b));
    if (ends.has("none")) m.push(mark.cell("none", place("none", f, n).x, TOP + 6, CW, CH - 12, "None", { size: 12, state: "ghost" }));
    if (ends.has("cnone")) m.push(mark.cell("cnone", place("cnone", f, n).x, LOW + 6, CW, CH - 12, "None", { size: 12, state: "ghost" }));
    const size = (v) => (String(v).length > 4 ? 12 : String(v).length > 2 ? 15 : 18);
    for (const i of range(n)) m.push(mark.cell("o" + i, place("o" + i, f, n).x, TOP, CW, CH, p[i][0], { size: size(p[i][0]), sub: `#${i}`, state: look("o" + i) }));
    for (const i of f.copies || []) {
      const at = place("c" + i, f, n), up = (f.top || []).includes(i);
      m.push(mark.cell("c" + i, at.x, at.y, CW, CH, p[i][0], { size: size(p[i][0]), sub: up ? "" : `#${i}′`, state: look("c" + i) }));
      if (up) m.push(mark.text("t" + i, at.x + CW / 2, TOP + CH + 17, `#${i}′`, { anchor: "middle", cls: "label", size: 13 }));
    }
    return m;
  }
  /** Veze originala: i -> i + 1, poslednji -> None. */
  const chain = (n, pre = "o", end = "none") => range(n).map((i) => [pre + i, i + 1 < n ? pre + (i + 1) : end]);
  const randoms = (p, pre = "o", only = range(p.length)) => only.filter((i) => target(p, i) != null).map((i) => [pre + i, pre + target(p, i)]);
  const strip = (key, y, name, items, look, text, w = 72) => [
    mark.text("l" + key, 14, y + 20, name, { cls: "label", size: 14 }),
    ...items.map((v, k) => mark.cell(key === "s" ? `s${k}` : `${key}${v}`, 120 + k * (w + 8), y, w, 30, text(v, k), { size: 13, state: look(v, k) })),
  ];
  const answer = (p) => p.map(([v, r]) => [v, r]);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Svaki čvor liste uz <code>next</code> ima i <code>random</code>: vezu ka bilo kom čvoru iste liste, ili ni ka jednom. Treba napraviti duboku kopiju, u kojoj i <code>next</code> i <code>random</code> vode na nove čvorove.",
    frames({ p }) {
      const n = p.length, all = range(n);
      if (!n) return [{ say: "Lista je prazna: <code>head</code> je <code>None</code>, pa je i kopija <code>None</code>.", answer: [] }];
      const f = [], base = { links: chain(n), rand: randoms(p) };
      f.push({ ...base, rand: [], say: `Lista ima ${nodes(n)}. Do sada je to obična lista: svaki čvor zna samo sledećeg. Zapis ${code(show(p))} uz vrednost daje i <b>mesto</b> čvora na koji pokazuje random.` });
      const back = all.find((i) => target(p, i) != null && target(p, i) <= i);
      f.push({ ...base, cur: back ?? 0, look: back != null ? target(p, back) : null, say: `Sada i random veze. ${back != null ? `Čvor #${back} pokazuje ${toWhere(p, back)}${target(p, back) === back ? "" : ", dakle unazad"}. Kopija koja ide samo napred, čvor po čvor, tada još ne zna gde je kopija cilja. ` : ""}Vrednosti ${new Set(p.map(([v]) => v)).size < n ? "se ovde ponavljaju, pa čvor ne može da se prepozna po vrednosti, nego samo po adresi" : "ne moraju da budu različite, pa čvor ne sme da se prepoznaje po vrednosti"}.` });
      f.push({ ...base, copies: all, links: [...chain(n), ...chain(n, "c", "cnone")], rand: [...randoms(p), ...randoms(p, "c")], done: true, answer: answer(p), say: `Kopija: ${nodes(n)}, iste vrednosti, i random svake kopije vodi na <b>kopiju</b> cilja. Ako bi random kopije vodio u original, zapis bi izgledao isto, ali kopija ne bi bila samostalna. Original mora da ostane nepromenjen.` });
      return f;
    },
    draw: scene,
    article: [
      ["Zadatak svojim rečima", `
        <p>Lista se zapisuje kao niz parova ${code("[vrednost, random]")}, gde je random mesto čvora (brojano od nule) ili ${code("null")}. Primeri sa LeetCode-a:</p>
        <pre>[[7,null],[13,0],[11,4],[10,2],[1,0]]   ->  isto, novi čvorovi
[[1,1],[2,1]]                           ->  isto
[[3,null],[3,0],[3,null]]               ->  isto</pre>
        <p>Odgovor je dakle uvek isti zapis. Proverava se nešto drugo: da je svaki čvor nov i da nijedna veza ne vodi u original.</p>`],
      ["Šta je teško", `
        <p>Lista bez random veze se kopira u jednom prolazu. Random sme da pokazuje unapred, unazad ili na sam čvor, pa kad se pravi kopija čvora, kopija njegovog cilja možda još ne postoji. Treba nekako odgovoriti na pitanje <b>„koja je kopija ovog čvora?“</b>.</p>
        <p>Vrednost ne pomaže, jer se može ponavljati (treći primer). Čvor se prepoznaje samo po adresi. Lista sa random vezama je u stvari ${concept("graf", "graf")}: svaki čvor ima dve izlazne grane.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 0 do 1.000.</li>
        <li>Vrednosti su od −10.000 do 10.000 i smeju da se ponavljaju.</li>
        <li>${code("random")} je ${code("null")} ili pokazuje na čvor iz iste liste.</li></ul>`],
      ["Rust na LeetCode-u", `
        <p>LeetCode ovaj zadatak nema u Rustu. Čvor je ovde ${code("RandomNode { val, next: Option&lt;Rc&lt;RefCell&lt;..&gt;&gt;&gt;, random: Option&lt;Weak&lt;RefCell&lt;..&gt;&gt;&gt; }")}, a potpis ${code("fn copy_random_list(head: RandomList) -> RandomList")}. Dugme „Kopiraj za LeetCode“ zato daje kod koji se tamo ne može predati.</p>
        <p>${code("next")} je vlasnik sledećeg čvora, a ${code("random")} je ${concept("weak", "Weak")}, slaba veza. Random sme da pokazuje unazad ili na sam čvor; da je jaka veza, takav krug se nikad ne bi oslobodio.</p>`],
    ],
  };

  // ---------- 1. mapa ----------
  const map = {
    id: "mapa", tab: "1. Mapa", name: "Mapa adresa", file: "hash_map", title: "Prvo kopije, pa random kroz mapu", height: 390,
    time: "O(n)", space: "O(n)",
    lead: "Prvi prolaz napravi kopiju svakog čvora, ulanča ih i upiše u mapu adresa original → kopija. Drugi prolaz za svaki random samo pita mapu gde je kopija cilja.",
    pro: "Najočigledniji put: svaki korak je jedno pitanje mapi", con: "Heš za svaki čvor dvaput, i mapa velika kao lista",
    why: [["Prednost", "Original se ne dira ni privremeno."], ["Mana", "Mapa traži memoriju srazmernu listi, i heširanje adrese za svaki čvor."]],
    frames({ p }) {
      const n = p.length, f = [], copies = [], links = chain(n), rand = randoms(p), fixed = [];
      const snap = (o) => f.push({ copies: [...copies], links: [...links], rand: [...rand], fixed: [...fixed], ...o });
      snap({ hl: ["let mut copies = HashMap::new();"], say: `Mapa ${code("copies")} vodi iz <b>adrese</b> originala u njegovu kopiju. Vrednost ne može da bude ključ, jer se ${n ? "može ponavljati" : "ovde ni nema"}.${n ? "" : " Lista je prazna, pa se nijedan prolaz ne izvrši."}` });
      for (const i of range(n)) {
        copies.push(i);
        if (i) links.push([`c${i - 1}`, `c${i}`]);
        snap({ cur: i, mine: true, hl: [i ? "Some(tail) => tail.borrow_mut().next = Some(Rc::clone(&copy))," : "copies.insert(Rc::as_ptr(&node), Rc::clone(&copy));"], say: i === 0 ? `Prvi prolaz. Kopija čvora #0 nastaje i ulazi u mapu pod adresom originala. Random se još ne dira: kopija cilja možda još ne postoji.` : `Kopija #${i}′ ulazi u mapu i kači se iza #${i - 1}′. Tako lanac ${code("next")} kopije raste uporedo sa originalom.` });
      }
      if (n) links.push([`c${n - 1}`, "cnone"]);
      for (const i of range(n)) {
        const t = target(p, i);
        if (t != null) rand.push([`c${i}`, `c${t}`]);
        fixed.push(i);
        snap({ cur: i, mine: t != null, look: t, lookCopy: t, hl: [t != null ? "copy.borrow_mut().random = Some(Rc::downgrade(partner));" : "if let Some(target) = &node.random {"], say: t == null ? `#${i} nema random, pa ni #${i}′ neće imati.` : `${i === 0 ? "Drugi prolaz, sve kopije postoje. " : ""}#${i} pokazuje ${toWhere(p, i)}. Mapa za adresu cilja daje #${t}′, i ${code("random")} kopije postaje slaba veza ka njoj.${t < i ? " Cilj je iza, ali to ne smeta: mapa ima sve." : ""}` });
      }
      snap({ done: true, answer: answer(p), hl: ["while let (Some(node), Some(copy)) = (at, twin) {"], say: n ? `Oba prolaza su gotova. Original nije menjan, a svaki random kopije vodi na kopiju. Mapa sada ima ${nodes(n)} i oslobađa se.` : "Vraća se <code>None</code>." });
      return f;
    },
    draw(f, { p }) {
      const m = scene(f, p);
      if (p.length) m.push(...strip("m", 340, "copies", f.copies, (i) => (i === f.cur || i === f.look ? "active" : "seen"), (i) => `#${i} → #${i}′`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Klasična ${concept("mapa-starih-na-nove", "mapa starih na nove")}, u dva prolaza. U prvom se pravi kopija svakog čvora, redom, pa se i ${code("next")} kopije složi usput. Random se ostavlja za kasnije, jer kopija cilja možda još ne postoji. U drugom prolazu postoje sve, pa je svaki random jedno pitanje mapi.</p>`],
      ["Zašto adresa", `
        <p>Ključ mora da razlikuje čvorove. Vrednost to ne može, jer ${code("[[3,null],[3,0],[3,null]]")} ima tri čvora sa vrednošću 3. Adresa može: dva različita čvora nikad nemaju istu. U Rustu je to ${code("Rc::as_ptr(&node)")} za original, a ${code("Weak::as_ptr")} za random koji na njega pokazuje. Obe daju isti pokazivač, a da se nijedan brojač ne dira.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog prolaza mapa ima tačno n parova, po jedan za svaki original, i kopije su ulančane istim redom. U drugom prolazu se original i kopija prolaze uporedo, pa je u svakom koraku ${code("copy")} baš kopija od ${code("node")}. Random originala vodi na čvor iz iste liste, dakle na neki ključ iz mape.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Za 1.000 čvorova: 1.000 upisa i najviše 1.000 čitanja iz mape.</p>
        <p><b>Memorija, O(n)</b> za mapu: po par adresa za svaki čvor, plus prazna mesta u tabeli.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Ključ je ${code("*const RefCell&lt;RandomNode&gt;")}, sirov pokazivač. Sme da bude ključ, jer se samo poredi i hešira, nikad ne čita.</li>
        <li>${code("copies[&key]")} pada ako ključa nema. Ovde ga uvek ima, jer random vodi u istu listu.</li>
        <li>${code("Rc::downgrade")} od kopije pravi slabu vezu. Vidi ${concept("weak", "Weak")}.</li>
        <li>${code("match &last")}: prva kopija postaje početak rezultata, a svaka sledeća se kači na prethodnu.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const rec = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Lista sa random vezom je graf", height: 430,
    time: "O(n)", space: "O(n)",
    lead: "Kopija čvora je nov čvor čiji su next i random kopije next-a i random-a originala. Ista funkcija ih pravi, uz mapu, tačno kao kod kopiranja grafa.",
    pro: "Isti kod radi za bilo koji graf, ne samo za listu", con: "Poziv po čvoru: za 1.000 čvorova 1.000 otvorenih poziva",
    why: [["Prednost", "Nema posebnog prolaza za random: sve veze se obrađuju isto."], ["Mana", "Najsporije od četiri, i dubina rekurzije raste sa dužinom liste."]],
    frames({ p }) {
      const n = p.length, f = [], copies = [], links = chain(n), rand = randoms(p), stack = [], fixed = [];
      const snap = (o) => f.push({ copies: [...copies], links: [...links], rand: [...rand], stack: [...stack], fixed: [...fixed], ...o });
      if (!n) return [{ hl: ["head.map(|first| copy(&first, &mut copies))"], say: "Lista je prazna, pa <code>map</code> nad <code>None</code> ne poziva ništa.", answer: [] }];
      const made = new Set();
      const copy = (i, why) => {
        stack.push(i);
        if (made.has(i)) {
          snap({ look: i, lookCopy: i, hl: ["return Rc::clone(done);"], say: `${why} Kopija #${i}′ već postoji u mapi, pa se samo vraća. ${stack.slice(0, -1).includes(i) ? "Poziv za taj čvor je još otvoren: bez mape bi ovo bio beskonačan krug." : ""}` });
          stack.pop();
          return;
        }
        made.add(i); copies.push(i);
        snap({ cur: i, mine: true, hl: ["copies.insert(Rc::as_ptr(node), Rc::clone(&fresh));"], say: `${why} Nova kopija #${i}′, i odmah u mapu, pre bilo kog suseda. ${i + 1 < n ? `Prvo se kopira ostatak liste, od #${i + 1}.` : "Iza nema nikoga."}` });
        if (i + 1 < n) copy(i + 1, `Iz #${i} preko next.`);
        const t = target(p, i);
        if (t != null) copy(t, `Iz #${i} preko random, ${toWhere(p, i)}.`);
        links.push([`c${i}`, i + 1 < n ? `c${i + 1}` : "cnone"]);
        if (t != null) rand.push([`c${i}`, `c${t}`]);
        fixed.push(i);
        snap({ cur: i, mine: true, look: t, lookCopy: t, hl: ["twin.next = next;", "twin.random = random;"], say: `Obe kopije suseda su tu, pa #${i}′ dobija ${code("next")} ${i + 1 < n ? `#${i + 1}′` : "None"} i ${code("random")} ${t == null ? "None" : `#${t}′`}. Poziv se vraća.` });
        stack.pop();
      };
      copy(0, "Poziv za glavu liste.");
      snap({ done: true, answer: answer(p), hl: ["head.map(|first| copy(&first, &mut copies))"], say: `Prvi poziv vraća kopiju glave. Rekurzija je išla ${n} ${plural(n, "poziv", "poziva", "poziva")} duboko, jer se ceo lanac ${code("next")} otvori pre prvog random-a.` });
      return f;
    },
    draw(f, { p }) {
      const m = scene(f, p);
      if (p.length) {
        m.push(...strip("m", 340, "copies", f.copies, (i) => (i === f.cur ? "active" : "seen"), (i) => `#${i} → #${i}′`));
        m.push(...strip("s", 388, "pozivi", f.stack, (i, k) => (k === f.stack.length - 1 ? "active" : "seen"), (i) => `#${i}`, 44));
      }
      return m;
    },
    article: [
      ["Ideja", `
        <p>Čvor ima dve izlazne veze, ${code("next")} i ${code("random")}, pa je lista ${concept("graf", "graf")}. Graf se kopira ${concept("pretraga-u-dubinu", "pretragom u dubinu")} sa ${concept("mapa-starih-na-nove", "mapom starih na nove")}: napravi kopiju, upiši je u mapu, pa ista funkcija napravi kopije oba suseda. Isto rešenje je u <a href="../leetcode_0133_clone_graph/index.html#dubina">Clone Graph</a>.</p>`],
      ["Zašto prvo next", `
        <p>Redosled nije bitan za tačnost, ali je bitan za oblik rekurzije. Ovde se prvo prati ${code("next")}, pa se lanac otvori do kraja: n poziva jedan u drugom. Kad se vrate, sve kopije postoje, pa svaki poziv za random samo nađe gotovu kopiju u mapi. Da je prvo random, dubina bi zavisila od toga kuda random vodi, ali bi u najgorem slučaju opet bila n.</p>`],
      ["Zašto je tačno", `
        <p>Kopija nastaje samo kad adresa nije u mapi, i odmah se upiše. Dakle svaki čvor ima jednu kopiju. Iz glave se preko ${code("next")} stiže do svakog čvora, pa svi dobiju kopiju. Obe veze svake kopije se postave na kopije ciljeva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Najviše dva poziva po čvoru: jedan preko ${code("next")}, jedan preko ${code("random")}.</p>
        <p><b>Memorija, O(n)</b> za mapu, i još n otvorenih poziva. Za 1.000 čvorova je to nekoliko desetina kilobajta steka, što je bezbedno. Za milion čvorova bi program ostao bez steka.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("copy")} je funkcija u funkciji, a mapa joj se predaje kao ${code("&mut")} parametar.</li>
        <li>${code("Weak::upgrade")} daje ${code("Rc")} cilja, jer rekurzivni poziv traži čvor, a ne slabu vezu. Vidi ${concept("weak", "Weak")}.</li>
        <li>Original je pozajmljen za čitanje dok traju pozivi; drugi pozivi ga takođe samo čitaju. Kopija se pozajmljuje za pisanje tek posle oba poziva, pa se pozajmice ne sudaraju.</li>
        <li>Kopija koja nastane preko random-a nema vlasnika osim mape, dok je ne preuzme ${code("next")} prethodnika. Zato mapa drži jake veze (${code("Rc")}), a ne slabe.</li></ul>`],
    ],
  };

  // ---------- 3. uređene adrese ----------
  /** Izmišljene adrese: alokator ih ne daje redom, pa je raspored ovde namerno izmešan. */
  const ranks = (n) => range(n).sort((a, b) => ((a * 37 + 11) % 64) - ((b * 37 + 11) % 64));
  const address = (n, i) => `0x${(0x100 + 0x40 * ranks(n).indexOf(i)).toString(16)}`;
  const sorted = {
    id: "adrese", tab: "3. Uređene adrese", name: "Uređene adrese", file: "sorted_addresses", title: "Bez heša: adrese po redu, pa binarna pretraga", height: 390,
    time: "O(n log n)", space: "O(n)",
    lead: "Čvorovi idu u niz, pa i-ti original ima i-tu kopiju. Da bi se za random našao indeks cilja, adrese se urede, a cilj se traži binarnom pretragom.",
    pro: "Nizovi umesto heša: na merenju drugo po brzini, a na listi bez random veza ponekad i najbrže", con: "Lošija složenost, O(n log n), zbog uređivanja",
    why: [["Prednost", "Kopije se zauzimaju jedna za drugom, i sve sem uređivanja je čitanje niza."], ["Mana", "Tri niza, i složenost lošija od ostalih."]],
    frames({ p }) {
      const n = p.length, f = [], links = chain(n), rand = randoms(p), copies = [], fixed = [];
      let held = 0, places = [];
      const snap = (o) => f.push({ copies: [...copies], links: [...links], rand: [...rand], fixed: [...fixed], held, places: [...places], ...o });
      for (const i of range(n)) {
        held = i + 1;
        snap({ cur: i, hl: ["originals.push(node);"], say: i === 0 ? `Prvo se svi originali stave u niz ${code("originals")}, redom. Posle toga je „koji je ovo čvor“ isto što i „na kom je mestu u nizu“.` : `#${i} u niz.` });
      }
      places = ranks(n);
      if (n) snap({ hl: ["places.sort_unstable();"], say: `Niz ${code("places")} ima parove (adresa, mesto), uređene po adresi. Adrese na slici su izmišljene: alokator ih ne mora davati redom, pa je red mesta izmešan.` });
      copies.push(...range(n));
      if (n) snap({ hl: [".map(|copy| Rc::new(RefCell::new(copy)))"], say: `Sve kopije nastaju odjednom, u nizu ${code("copies")}, bez ikakvih veza. Kopija na mestu i pripada originalu na mestu i.` });
      for (const i of range(n)) {
        const t = target(p, i);
        links.push([`c${i}`, i + 1 < n ? `c${i + 1}` : "cnone"]);
        if (t != null) rand.push([`c${i}`, `c${t}`]);
        fixed.push(i);
        snap({ cur: i, mine: true, look: t, lookCopy: t, hl: t == null ? ["copy.next = copies.get(i + 1).cloned();"] : ["let spot = places.partition_point(|&(a, _)| a < address);"], say: t == null ? `#${i}′ dobija ${code("next")} iz niza. Random nema.` : `#${i}′ dobija ${code("next")}, a za random se traži adresa ${address(n, t)} među uređenim adresama. Binarna pretraga je nađe na mestu ${places.indexOf(t)}, a uz nju piše indeks #${t}. Random kopije je dakle #${t}′.` });
      }
      snap({ done: true, answer: answer(p), hl: ["copies.into_iter().next()"], say: n ? "Rezultat je prva kopija iz niza. Kad niz nestane, kopije ostaju žive, jer ih drže veze <code>next</code> jedna od druge." : "Lista je prazna, pa je i niz kopija prazan, i vraća se <code>None</code>." });
      return f;
    },
    draw(f, { p }) {
      const n = p.length, m = scene(f, p);
      if (!n) return m;
      if (f.places.length) m.push(...strip("a", 340, "places", f.places, (i) => (i === f.look ? "active" : "seen"), (i) => `${address(n, i)}:#${i}`, 76));
      else m.push(...strip("h", 340, "originals", range(f.held), (i) => (i === f.cur ? "active" : "seen"), (i) => `#${i}`, 44));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Mapa iz prvog rešenja odgovara na pitanje „koja je kopija čvora sa ovom adresom“. Na to se može odgovoriti i bez heša. Kad su originali u nizu po redu, kopija na istom mestu je njihov par. Ostaje da se za random, koji zna samo adresu cilja, nađe mesto u nizu. Za to se adrese jednom urede, i svaka se traži ${concept("binarna-pretraga", "binarnom pretragom")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki original je u nizu tačno jednom, pa je svaka adresa u ${code("places")} tačno jednom. ${code("partition_point")} vraća prvo mesto čija adresa nije manja od tražene; adresa sigurno postoji, pa je baš to ona. Uz nju stoji indeks originala, a to je i indeks kopije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> zbog uređivanja; svaka od n pretraga je još O(log n). Za 1.000 čvorova to je oko 10.000 poređenja, što je i dalje malo.</p>
        <p><b>Memorija, O(n):</b> tri niza, svaki n članova.</p>
        <p>U merenju je složenost lošija, a vreme bolje od mape: poređenje dva broja je jeftinije od heširanja, a nizovi su jedan za drugim u memoriji. Na listi bez ijednog random-a je na nekim dužinama i nešto brže od preplitanja, jer tada posao čine samo dva prolaza kroz nizove.</p>`],
      ["Kada je ovo dobar izbor", `
        <p>Kada je struktura velika i već treba da se prođe redom, a heš nije dostupan ili je spor. Isti postupak rade baze podataka kad spajaju dve tabele uređivanjem (sort-merge join) umesto heša.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("Rc::as_ptr(node) as usize")} pretvara adresu u broj, koji se može uređivati.</li>
        <li>${code("sort_unstable")} je dovoljno: adrese su različite, pa stabilnost ne znači ništa.</li>
        <li>${code("copies.get(i + 1).cloned()")} daje ${code("None")} za poslednji čvor, pa kraj liste ne traži posebnu granu.</li>
        <li>${code("copies.into_iter().next()")} uzme prvu kopiju; ostale ostaju žive jer ih drže ${code("next")} veze.</li></ul>`],
    ],
  };

  // ---------- 4. preplitanje ----------
  const weave = {
    id: "preplitanje", tab: "4. Preplitanje", name: "Preplitanje", file: "interleave", best: true, technique: ["Interleaved copies"], title: "Kopija odmah iza originala", height: 330,
    time: "O(n)", space: "O(1)",
    lead: "Svaka kopija se privremeno ubaci u samu listu, odmah iza svog originala. Tada je kopija bilo kog čvora njegov next, pa random kopije nalazi bez mape. Na kraju se liste razdvoje.",
    pro: "Bez mape: lista sama čuva par original–kopija", con: "Original se privremeno menja, pa ga niko ne sme čitati dok traje",
    why: [["Prednost", "Najbrže na merenju sa random vezama, i jedino bez dodatne memorije."], ["Zamka", "Random se postavlja u posebnom prolazu: kad bi se razdvajalo usput, random unazad bi našao već razdvojen čvor."]],
    frames({ p }) {
      const n = p.length, f = [], copies = [], top = [], fixed = [];
      let links = chain(n), rand = randoms(p);
      const snap = (o) => f.push({ copies: [...copies], top: [...top], links: [...links], rand: [...rand], fixed: [...fixed], ...o });
      if (!n) return [{ hl: ["let first = head.as_ref().and_then(|node| node.borrow().next.clone());"], say: "Lista je prazna: nema šta da se umetne ni razdvoji, a <code>first</code> je <code>None</code>.", answer: [] }];
      const next = (i) => (i + 1 < n ? `o${i + 1}` : "none");
      for (const i of range(n)) {
        copies.push(i); top.push(i);
        links = links.filter(([a]) => a !== `o${i}`).concat([[`o${i}`, `c${i}`], [`c${i}`, next(i)]]);
        snap({ step: 1, cur: i, mine: true, hl: ["original.next = Some(copy);"], say: i === 0 ? `Prvi prolaz: kopija #0′ staje između #0 i ${i + 1 < n ? "#1" : "kraja"}. Kopija pokazuje tamo gde je original pokazivao, a original na kopiju.` : `I #${i}′ staje iza svog originala.${i === n - 1 ? " Lista je sada dvostruko duža, i za svaki original X važi: X.next je kopija od X." : ""}` });
      }
      for (const i of range(n)) {
        const t = target(p, i);
        if (t != null) rand.push([`c${i}`, `c${t}`]);
        fixed.push(i);
        snap({ step: 2, cur: i, mine: t != null, look: t, lookCopy: t, hl: [t != null ? "copy.borrow_mut().random = partner;" : "if let Some(target) = target {"], say: t == null ? `#${i} nema random, pa ga ni #${i}′ nema.` : `${i === 0 ? "Drugi prolaz. " : ""}#${i} pokazuje ${toWhere(p, i)}. Kopija cilja je odmah iza njega, #${t}.next = #${t}′. Bez mape, bez pretrage.${t < i ? " Cilj je iza, i njegov next je i dalje kopija, jer se još ništa nije razdvajalo." : ""}` });
      }
      for (const i of range(n)) {
        top.splice(top.indexOf(i), 1);
        links = links.filter(([a]) => a !== `o${i}` && a !== `c${i}`).concat([[`o${i}`, next(i)], [`c${i}`, i + 1 < n ? `c${i + 1}` : "cnone"]]);
        snap({ step: 3, cur: i, mine: true, hl: [i + 1 < n ? "copy.next = next.borrow().next.clone();" : "original.next = after.clone();"], say: i === 0 ? `Treći prolaz, razdvajanje. #0 opet pokazuje na ${i + 1 < n ? "#1" : "kraj"}, a #0′ ${i + 1 < n ? "preskače #1 i pokazuje na #1′" : "na kraj"}. Glava kopije je zapamćena pre ovog prolaza.` : `#${i} se vraća na staro, a #${i}′ ${i + 1 < n ? `prelazi na #${i + 1}′` : "postaje kraj kopije"}.` });
      }
      snap({ done: true, answer: answer(p), hl: ["let first = head.as_ref().and_then(|node| node.borrow().next.clone());"], say: `Dve odvojene liste. Original ima iste veze kao na početku, a kopija je vraćena preko ${code("first")}, koji je zapamćen pre razdvajanja. Dodatna memorija: nekoliko promenljivih.` });
      return f;
    },
    draw(f, { p }) {
      const m = scene(f, p);
      if (p.length) m.push(mark.text("count", W / 2, 24, f.done ? "gotovo" : ["", "1. umetni kopije", "2. random kopija", "3. razdvoji"][f.step], { anchor: "middle", cls: "label", size: 15 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Mapa original → kopija može da stane u samu listu. Ako je kopija svakog čvora odmah iza njega, onda je „kopija od X“ isto što i ${code("X.next")}. To je ${concept("preplitanje-kopija", "preplitanje kopija")}, u tri prolaza:</p>
        <ol><li><b>Umetni</b> kopiju iza svakog originala.</li>
        <li><b>Random:</b> ${code("X.next.random = X.random.next")}.</li>
        <li><b>Razdvoji</b> liste i vrati originalu njegove veze.</li></ol>`],
      ["Zašto tri prolaza, a ne dva", `
        <p>Primamljivo je postaviti random i razdvajati u istom prolazu. Ne može: random sme da pokazuje <b>unazad</b>. Ako je čvor iza već razdvojen, njegov ${code("next")} je ponovo original, a ne kopija, pa bi random kopije pokazao u original. Zato se razdvaja tek kad su svi random postavljeni.</p>`],
      ["Zašto je tačno", `
        <p>Posle prvog prolaza za svaki original X važi ${code("X.next = X′")}. Drugi prolaz menja samo ${code("random")} kopija, pa to ostaje tačno, i ${code("Y.next")} za cilj Y je zaista Y′. U trećem prolazu original dobija ${code("X′.next")}, a to je njegov stari ${code("next")}; kopija dobija ${code("next")} sledećeg originala, a to je kopija sledećeg.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n).</b> Tri prolaza kroz listu od 2n čvorova.</p>
        <p><b>Memorija, O(1)</b> pored same kopije: nekoliko promenljivih, bez mape i bez niza.</p>
        <p>Na merenju je najbrže kad lista ima random veze. Kad random veza uopšte nema, uređene adrese su otprilike isto brze, na nekim dužinama i malo brže; vidi poređenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("original.next.take()")} skine stari ${code("next")}, pa ga kopija preuzme. Vidi ${concept("take", "take")}.</li>
        <li>U drugom prolazu se original pozajmljuje za čitanje, a kopija za pisanje. I kad random pokazuje na sam čvor, ${code("target")} je original, a piše se u kopiju, pa se pozajmice ne sudaraju.</li>
        <li>${code("random")} je ${concept("weak", "Weak")}, pa umetnute kopije ne prave krug jakih veza: lista je i dalje jedini vlasnik.</li>
        <li>${code("first")} se uzme pre trećeg prolaza, jer posle njega glava originala više ne pokazuje na kopiju.</li></ul>`],
    ],
  };

  LC.start({
    number: 138, title: "Copy List with Random Pointer", difficulty: "Srednje", url: "https://leetcode.com/problems/copy-list-with-random-pointer/",
    meta: {
      date: "2026-12-17",
      card: "kopija-sa-vezama",
      summary: "Napravi duboku kopiju liste u kojoj čvor ima i vezu ka bilo kom čvoru iste liste.",
      topics: ["Graph", "Linked list"],
      techniques: ["Binary search", "In-place modification", "Old-to-new map", "Interleaved copies", "Depth-first search", "Recursion", "Sorting"],
      structures: ["HashMap", "Linked list", "Vec"],
      rust: ["Rc and RefCell", "Weak", "borrow and borrow_mut", "partition_point", "take"],
    },
    input: {
      fields: [{ id: "p", label: "lista [val, random]", size: 34 }],
      presets: [
        { label: "LeetCode 1", values: { p: "[[7,null],[13,0],[11,4],[10,2],[1,0]]" } },
        { label: "LeetCode 2", values: { p: "[[1,1],[2,1]]" } },
        { label: "LeetCode 3", values: { p: "[[3,null],[3,0],[3,null]]" } },
        { label: "Prazna", values: { p: "[]" } },
        { label: "Sam na sebe", values: { p: "[[5,0]]" } },
        { label: "Svi na poslednji", values: { p: "[[1,3],[2,3],[3,3],[4,3]]" } },
        { label: "Unazad", values: { p: "[[-10000,5],[2,4],[3,3],[4,2],[5,1],[10000,0]]" } },
      ],
      parse(q) {
        let p;
        try { p = JSON.parse(q.p.trim()); } catch { throw new Error("lista: zapis treba da izgleda kao [[7,null],[13,0]]."); }
        if (!Array.isArray(p) || !p.every((x) => Array.isArray(x) && x.length === 2)) throw new Error("lista: svaki čvor je par [vrednost, random].");
        if (p.length > 6) throw new Error("lista: za prikaz treba najviše 6 čvorova.");
        p.forEach(([v, r], i) => {
          if (!Number.isInteger(v) || Math.abs(v) > 10000) throw new Error(`čvor #${i}: vrednost mora da bude ceo broj od −10.000 do 10.000.`);
          if (r !== null && !(Number.isInteger(r) && r >= 0 && r < p.length)) throw new Error(`čvor #${i}: random mora da bude null ili mesto od 0 do ${p.length - 1}.`);
        });
        return { p };
      },
      random: (rnd) => {
        const n = Math.floor(rnd() * 7);
        return { p: range(n).map(() => [Math.floor(rnd() * 21) - 10, rnd() < 0.25 ? null : Math.floor(rnd() * n)]) };
      },
      /** Nezavisno od scena: kopija ima iste vrednosti i iste random, redom. */
      valid: ({ p }, ans) => JSON.stringify(ans) === JSON.stringify(p),
    },
    scenes: [task, map, rec, sorted, weave],
    compare: {
      nLabel: "dužina liste", race: [3, 10, 30, 100, 300, 1000],
      layouts: [["random", "nasumičan random"], ["none", "bez random-a"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Pravljenje ulaza i oslobađanje obe liste se ne mere.",
      verdictTitle: "Izabrano: preplitanje",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), us = (v) => num(Math.round(v / 10) / 100);
        const names = { random: "nasumičan random", none: "bez random-a" };
        const r = at("random", 1000), z = at("none", 1000);
        const loses = Object.keys(names).flatMap((l) => bench[l].flatMap((row) => { const best = Math.min(row.hash_map, row.recursive, row.sorted_addresses); return best < row.interleave * 0.97 ? [`${names[l]}, n = ${row.n} (${Math.round((1 - best / row.interleave) * 100)} %)`] : []; }));
        return `<p>Jedino rešenje bez dodatne memorije, O(1), i uz to najbrže na listama sa random vezama. Za 1.000 čvorova, koliko zadatak najviše dozvoljava, traje ${us(r.interleave)} µs.</p>
        <ul><li><b>Zašto ne mapa:</b> ista složenost, O(n), ali heširanje adrese za svaki čvor i mapa velika kao lista. Za 1.000 čvorova ${x(r.hash_map, r.interleave)} puta sporije.</li>
        <li><b>Zašto ne rekurzija:</b> ista mapa, i još poziv po čvoru. Najsporije: ${x(r.recursive, r.interleave)} puta.</li>
        <li><b>Zašto ne uređene adrese:</b> lošija složenost, O(n log n), i tri pomoćna niza. Ipak je na merenju blizu: za 1.000 čvorova sa random vezama ${x(r.sorted_addresses, r.interleave)} puta sporije, a bez random veza ${us(z.sorted_addresses)} prema ${us(z.interleave)} µs.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `drugo rešenje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}. To su liste bez ijednog random-a, gde uređene adrese rade samo dva prolaza kroz nizove, a preplitanje i dalje tri prolaza kroz dvostruko dužu listu.` : "ni na jednom merenom ulazu nije sporije od drugih za više od 3 %."}</li></ul>`;
      },
      article: [
        ["Četiri odgovora na isto pitanje", `
          <p>Sva rešenja moraju da odgovore: <b>koja je kopija čvora na koji pokazuje random?</b></p>
          <table><thead><tr><th>rešenje</th><th>odgovor čuva</th><th>vreme</th><th>memorija</th></tr></thead><tbody>
          <tr><td>mapa</td><td>HashMap adresa → kopija</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>rekurzija</td><td>ista mapa, i stek poziva</td><td>O(n)</td><td>O(n)</td></tr>
          <tr><td>uređene adrese</td><td>uređen niz adresa, pa indeks</td><td>O(n log n)</td><td>O(n)</td></tr>
          <tr><td>preplitanje</td><td>sama lista: kopija je X.next</td><td>O(n)</td><td>O(1)</td></tr></tbody></table>`],
        ["Zašto je heš ovde skup", `
          <p>Ključ je adresa, a ona se hešira podrazumevanim, sigurnim hešom (SipHash). Za 1.000 čvorova to je 2.000 heširanja. Uređivanje 1.000 brojeva je jeftinije nego što O(n log n) sugeriše, jer je poređenje dva broja jedna instrukcija. Zato rešenje lošije složenosti pobeđuje mapu.</p>`],
        ["Cena preplitanja", `
          <p>Preplitanje ne zauzima ništa sa strane, ali tri puta prolazi kroz listu od 2n čvorova i menja original. Kad random veza nema, drugi prolaz je prazan hod, i uređene adrese ga dostignu ili malo pretiču. Sa random vezama, a takve su liste u ovom zadatku, preplitanje vodi.</p>`],
        ["Veza sa drugim zadacima", `
          <ul><li><a href="../leetcode_0133_clone_graph/index.html#dubina">Clone Graph</a> je isti zadatak za graf. Preplitanje tamo ne radi, jer čvor sa više suseda nema jedno „sledeće“ mesto, pa ostaje mapa (ili niz po vrednosti).</li>
          <li>Ista lista bez random-a bi se kopirala jednim prolazem; vidi ${concept("povezana-lista", "Povezana lista")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mapa u jednom prolazu.</b> Kopija cilja se pravi čim se prvi put pomene, preko ${code("entry")}. Isti posao kao mapa u dva prolaza, uz više grananja.</li>
          <li><b>Mapa adresa → indeks, pa niz kopija.</b> Kombinacija prvog i trećeg rešenja: heš ostaje, a dobija se samo raspored kopija u nizu.</li>
          <li><b>Rekurzija koja prvo prati random.</b> Ista ideja, drugačija dubina; vidi odeljak „Zašto prvo next“.</li>
          <li><b>Privremeno pamćenje indeksa u vrednosti čvora.</b> Moguće u drugim jezicima, ali menja podatke originala i zahteva da vrednost primi indeks. Preplitanje radi isto preko veze, bez diranja vrednosti.</li></ul>`],
      ],
    },
  });
})();
