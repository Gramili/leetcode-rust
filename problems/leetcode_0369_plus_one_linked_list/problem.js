// Plus One Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(t)}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const arrows = (d) => code(d.join(" → "));

  // ---------- račun ----------
  const MAX = 6;
  /** Koliko devetki ima na kraju. */
  const tail = (v) => { let t = 0; while (t < v.length && v[v.length - 1 - t] === 9) t++; return t; };
  const plusOne = (v) => String(BigInt(v.join("")) + 1n).split("").map(Number);

  // ---------- crtanje ----------
  // Čvor ima cifru i usko polje next. Nov čvor ispred broja ima id −1, ostali svoj redni broj u ulazu.
  const VW = 42, PW = 14, NH = 40, X = (c) => 60 + c * 84, mid = (c) => X(c) + VW / 2;
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const label = (key, x, y, t) => mark.text("l" + key, x, y, t, { cls: "label", size: 14 });
  const formula = (y, t) => (t ? [mark.text("formula", W / 2, y, t, { anchor: "middle", cls: "strong", size: 17 })] : []);
  /** Lista od spiska čvorova { id, d, state }, od kolone `from`, sa praznim krajem. */
  function list(items, y, { from = 0, title = "head" } = {}) {
    const m = [];
    if (items.length) m.push(label("head", X(from), y - 10, title));
    items.forEach(({ id, d, state = "idle" }, j) => {
      const c = from + j;
      m.push(mark.cell("a" + id, X(c), y, VW, NH, d, { size: 18, state }), mark.cell("p" + id, X(c) + VW, y, PW, NH, "", { state }), mark.link("w" + id, X(c) + VW + PW / 2, y + NH / 2, X(c + 1) - 4, y + NH / 2, { arrow: true }));
    });
    m.push(mark.cell("none", X(from + items.length), y + 6, 46, NH - 12, "None", { size: 13, state: "ghost" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prenos ide nalevo, a strelice nadesno", height: 200, fromLeft: true,
    lead: "Broj je zapisan kao povezana lista cifara, od najviše ka najnižoj. Dodaj mu jedan i vrati listu cifara zbira.",
    frames({ v }) {
      const n = v.length, t = tail(v), out = plusOne(v), f = [], grown = out.length > n, now = v.map((d, id) => ({ id, d }));
      f.push({ t: `broj ${v.join("")}`, items: now, say: `Lista ${arrows(v)} je broj ${v.join("")}. Prvi čvor je najviša cifra, a jedinice su u poslednjem.` });
      f.push({ t: "jedan se dodaje na kraju", items: now.map((x) => ({ ...x, state: x.id === n - 1 ? "active" : "idle" })), say: `Jedan se dodaje poslednjoj cifri, ${v[n - 1]}. Do nje se stiže tek kad se prođe cela lista${n > 1 ? ", a nazad strelica nema" : ""}.` });
      if (t) f.push({ t: `${t} ${plural(t, "devetka", "devetke", "devetki")} na kraju`, items: now.map((x) => ({ ...x, state: x.id >= n - t ? "compare" : "idle" })), say: `${t === 1 ? "Ona je devetka" : `Na kraju ${plural(t, "je", "su", "je")} ${t} ${plural(t, "devetka", "devetke", "devetki")}`}. 9 + 1 = 10, pa se piše nula, a jedinica prenosi <b>nalevo</b>, suprotno od strelica.` });
      f.push({ t: t < n ? "ovde prenos staje" : "prenos izlazi iz broja", items: now.map((x) => ({ ...x, state: x.id >= n - t ? "compare" : x.id === n - 1 - t ? "found" : "idle" })), text: t < n ? `${v[n - 1 - t]} + 1 = ${v[n - 1 - t] + 1}` : "", say: t < n ? `Prenos upija ${v[n - 1 - t]}, poslednja cifra koja nije 9. Levo od nje se ništa ne menja${v.slice(0, n - 1 - t).includes(9) ? ", ni devetka koja tamo stoji" : ""}.` : "Nema cifre koja bi upila prenos. Zato rezultat ima cifru više, i lista dobija nov čvor na početku." });
      f.push({ t: "rezultat", done: true, answer: out, items: out.map((d, i) => ({ id: grown ? i - 1 : i, d, state: i >= out.length - t - 1 ? "found" : "idle" })), say: `Rezultat je ${arrows(out)}.${grown ? " Ovo je jedini slučaj u kom se dužina menja." : ""}` });
      return f;
    },
    draw: (f) => [counter(f.t), ...list(f.items, 80), ...formula(175, f.text)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Isto što i <a href="../leetcode_0066_plus_one/index.html">Plus One</a>, samo što su cifre u čvorovima liste, a ne u nizu.</p>
        <pre>1 → 2 → 3    ->  1 → 2 → 4
0            ->  1
9 → 9        ->  1 → 0 → 0</pre>`],
      ["Zašto je lista teža od niza", `
        <p>Kod niza se krene od poslednje cifre i ide nalevo dok ima devetki. Kod liste se poslednja cifra vidi poslednja, a do prethodne više nema puta. Tri rešenja su tri načina da se to nadoknadi: okreni strelice, zapamti put u pozivima, ili unapred zapamti jedino mesto na koje će trebati da se vratiš.</p>
        <p>U zadatku <a href="../leetcode_0002_add_two_numbers/index.html">Add Two Numbers</a> tog problema nema, jer su tamo cifre poređane od jedinica.</p>`],
      ["Zamke", `
        <ul><li><b>Devetka koja nije na kraju.</b> U broju 2949 prva devetka ostaje devetka, jer prenos stane na četvorci.</li>
        <li><b>Same devetke.</b> 99 + 1 = 100, i tada je početak liste nov čvor. Funkcija zato mora da vrati početak, a ne samo da izmeni listu.</li>
        <li><b>Nula.</b> Lista sa jednom nulom daje listu sa jedinicom.</li>
        <li><b>Pretvaranje u broj.</b> Cifara ima do 100, a u ${code("u128")} staje najviše 39.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 1 do 100, a cifre su od 0 do 9.</li>
        <li>Vodećih nula nema, osim kad je sam broj nula.</li></ul>`],
    ],
  };

  // ---------- 1. obrtanje ----------
  const reverse = {
    id: "obrtanje", tab: "1. Obrni, pa vrati", name: "Dva obrtanja", file: "reverse_twice", technique: ["Carry propagation", "In-place modification", "Reversing a linked list"], title: "Okreni strelice u smeru prenosa", height: 210, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Kad se lista obrne, prva cifra su jedinice, i prenos ide u smeru strelica. Posle dodavanja se lista još jednom obrne.",
    pro: "Dodavanje postaje isto kao u zadatku sa ciframa od jedinica", con: "Dvaput se menja svaka veza, i kad se promeni samo jedna cifra",
    why: [["Prednost", "Sastavljeno od dva poznata dela, bez dodatne memorije."], ["Mana", "Tri puta kroz listu, od toga dvaput uz upis u svaki čvor."]],
    frames({ v }) {
      const n = v.length, f = [], items = v.map((d, id) => ({ id, d }));
      const snap = (o, at = -1, state = "active") => f.push({ items: items.map((x, i) => ({ ...x, state: i === at ? state : i < at || o.passed > i ? "seen" : "idle" })), ...o });
      snap({ t: "ulaz", hl: ["fn reverse(head: Option<Box<ListNode>>)"], say: `Lista je ${arrows(v)}. Prvo se obrće: svaka strelica se okrene, a čvorovi ostaju isti.` });
      items.reverse();
      snap({ t: "obrnuto: jedinice su prve", hl: ["let mut digits = reverse(head);", "let mut spot = &mut digits;"], say: `Sada je prva cifra ${items[0].d}, dakle jedinice. ${code("spot")} pokazuje na nju.` });
      let i = 0;
      while (i < n && items[i].d === 9) {
        items[i].d = 0;
        snap({ t: "prenos: 1", text: "9 + 1 = 10", hl: ["node.val = 0;", "spot = &mut node.next;"], say: i === 0 ? "Devetka postaje nula, a jedinica ide dalje. Dalje je sada nadesno, kuda vode i strelice." : "Još jedna devetka: opet nula, i prenos ide dalje." }, i);
        i++;
      }
      if (i < n) {
        items[i].d++;
        snap({ t: "prenos je upijen", text: `${items[i].d - 1} + 1 = ${items[i].d}`, hl: ["spot.get_or_insert_with(|| Box::new(ListNode::new(0))).val += 1;"], say: `${items[i].d - 1} nije devetka, pa samo poraste na ${items[i].d}. Petlja je stala, i ostale cifre se ne diraju.` }, i, "found");
      } else {
        items.push({ id: -1, d: 1 });
        snap({ t: "nov čvor na kraju", text: "0 + 1 = 1", hl: ["spot.get_or_insert_with(|| Box::new(ListNode::new(0))).val += 1;"], say: "Cifara više nema, a prenos je ostao. Na prazno mesto dolazi nov čvor sa nulom, koja odmah poraste na jedan." }, i, "found");
      }
      items.reverse();
      const out = items.map((x) => x.d);
      f.push({ t: "ponovo obrnuto", items: items.map((x) => ({ ...x, state: "found" })), done: true, answer: out, hl: ["reverse(digits)"], say: `Lista se još jednom obrne, i cifre su opet od najviše. Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw: (f) => [counter(f.t), ...list(f.items, 80), ...formula(180, f.text)],
    article: [
      ["Ideja", `
        <p>Jedina smetnja je smer. ${concept("obrtanje-povezane-liste", "Obrtanje povezane liste")} ga promeni u O(n) i bez dodatne memorije, i posle toga ostaje obično ${concept("prenos-cifre", "prenošenje cifre")}. Na kraju se redosled vrati.</p>`],
      ["Zašto je tačno", `
        <p>Obrnuta lista predstavlja isti broj, sa ciframa od jedinica. Prenos prolazi kroz devetke sa početka te liste, a to su devetke sa kraja broja. Drugo obrtanje vrati polazni redosled, a nov čvor, ako ga ima, sa kraja dođe na početak, gde i treba da bude najviša cifra.</p>`],
      ["Isti trik u drugim zadacima", `
        <p>Obrtanje kao priprema se koristi kad god lista mora da se čita od kraja, na primer kod provere palindroma. Vidi <a href="../leetcode_0206_reverse_linked_list/index.html">zadatak 206</a>, gde je obrtanje pokazano korak po korak.</p>`],
      ["Zamka: usput je lista naopako", `
        <p>Dok funkcija radi, cela lista je okrenuta. Ovde to niko ne vidi, jer funkcija listu poseduje. Kad bi je u isto vreme čitao neko drugi, video bi pogrešan broj. Druga dva rešenja strelice ne diraju.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva puna obrtanja i prolaz kroz devetke. Za 100 cifara su to 200 okretanja strelica, i kad se menja samo poslednja cifra. <b>Memorija, O(1)</b>: nekoliko veza, i nov čvor samo kad su sve devetke.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("spot")} je ${concept("mut-option", "&mut Option")}, dakle mesto na kom čvor stoji. Zato isti red radi i kad čvora nema.</li>
        <li>${concept("get-or-insert-with", "get_or_insert_with")} vrati postojeći čvor, a ako je mesto prazno, prvo upiše nov. Time „poslednja cifra“ i „nova cifra“ nisu dva slučaja.</li>
        <li>${code("while let Some(node) = spot")} sa izlaskom iz sredine ovde ne prolazi: kompajler smatra da je ${code("spot")} pozajmljen i posle petlje. Zato se prvo proveri sa ${code("as_ref()")}, pa se tek onda uzme ${code("as_mut()")}.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", technique: ["Carry propagation", "Recursion"], title: "Pozivi se vraćaju nalevo", height: 260, fromLeft: true,
    time: "O(n)", space: "O(n)",
    lead: "Svaki čvor prvo pusti da se jedan doda ostatku iza njega. Ostatak javi da li je iz njega izašao prenos. Pozivi se zatvaraju od kraja ka početku, baš kuda ide i prenos.",
    pro: "Najkraći opis: dodaj ostatku, pa pogledaj da li je nešto ostalo", con: "Po jedan otvoren poziv za svaku cifru",
    why: [["Prednost", "Lista se menja na mestu, a strelice ostaju iste."], ["Mana", "Memorija raste sa dužinom, a preduga lista prepuni stack."]],
    frames({ v }) {
      const n = v.length, f = [], d = [...v], calls = [];
      const snap = (o) => f.push({ items: d.map((x, id) => ({ id, d: x, state: id === o.at ? (o.good ? "found" : "active") : calls[id] === "čeka" ? "compare" : calls[id] ? "seen" : "idle" })), calls: [...calls], ...o });
      snap({ t: "otvorenih poziva: 0", hl: ["let mut head = head;"], say: `Lista je ${arrows(v)}. Za svaki čvor će biti otvoren jedan poziv, i ispod njega piše šta je vratio.` });
      for (let i = 0; i < n; i++) { calls[i] = "čeka"; snap({ t: `otvorenih poziva: ${i + 1}`, at: i, hl: ["if !add(&mut node.next) {"], say: i === 0 ? `Poziv za ${v[i]} još ne zna da li će se njegova cifra promeniti. Prvo pita ostatak.` : i === n - 1 ? `I poslednja cifra, ${v[i]}, prvo pita šta je iza nje.` : `Poziv za ${v[i]} takođe čeka.` }); }
      calls[n] = "true";
      snap({ t: `otvorenih poziva: ${n + 1}`, hl: ["let Some(node) = spot else { return true };"], say: `Iza poslednje cifre nema ničega. Ovde ulazi jedinica koju dodajemo: poziv odmah vraća ${code("true")}, kao da je prenos došao zdesna.` });
      let carry = true, calm = false;
      for (let i = n - 1; i >= 0; i--) {
        if (!carry) { calls[i] = "false"; snap({ t: `otvorenih poziva: ${i}`, at: i, hl: ["return false;"], say: calm ? `I ${d[i]} ostaje.` : `Prenosa nema, pa ${d[i]} ostaje ${d[i]}${d[i] === 9 ? ", iako je devetka" : ""}. Poziv samo prosleđuje ${code("false")}.` }); calm = true; continue; }
        if (d[i] === 9) { d[i] = 0; calls[i] = "true"; snap({ t: `otvorenih poziva: ${i}`, at: i, hl: ["if node.val == 9 {", "node.val = 0;"], say: `Prenos je stigao do devetke. Ona postaje nula, a prethodnom pozivu se javlja ${code("true")}.` }); } else { d[i]++; carry = false; calls[i] = "false"; snap({ t: `otvorenih poziva: ${i}`, at: i, good: true, hl: ["node.val += 1;"], say: `${d[i] - 1} upija prenos i postaje ${d[i]}. Od ovog mesta se vraća ${code("false")}.` }); }
      }
      const out = carry ? [1, ...d] : d;
      f.push({ t: "gotovo", done: true, answer: out, items: out.map((x, i) => ({ id: carry ? i - 1 : i, d: x, state: "found" })), hl: carry ? ["if add(&mut head) {", "head = Some(Box::new(ListNode { val: 1, next: head }));"] : ["if add(&mut head) {"], say: `${carry ? "Prenos je izašao i iz prve cifre, pa ispred dolazi nov čvor sa jedinicom." : "Prvi poziv je vratio <code>false</code>, pa nov čvor nije potreban."} Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw: (f) => [counter(f.t), ...list(f.items, 80), ...(f.calls?.length ? [label("calls", X(0), 170, "poziv je vratio"), ...f.calls.map((c, i) => mark.cell("c" + i, X(i), 180, 56, 30, c, { size: 13, state: c === "čeka" ? "ghost" : c === "true" ? "active" : "seen" }))] : [])],
    article: [
      ["Ideja", `
        <p>Lista je cifra i ostatak. Dodavanje jedinice celom broju je dodavanje jedinice ostatku, a cifra se menja samo ako iz ostatka izađe prenos. ${concept("rekurzija", "Rekurzija")} time dobija nazad ono što lista nema: put od kraja ka početku.</p>`],
      ["Šta znači povratna vrednost", `
        <p>${code("true")} znači „iz mog dela je izašla jedinica, neko levo mora da je primi“. Prazna lista vraća ${code("true")}, jer je jedinica koju dodajemo isto što i prenos koji ulazi u poslednju cifru. Zato poslednja cifra nije poseban slučaj.</p>`],
      ["Zašto je tačno", `
        <p>Dokaz ide po dužini. Za praznu listu se samo prosledi jedinica. Ako je ostatak ispravno uvećan i prijavljen prenos, ostaju tri slučaja: prenosa nema, i cifra je dobra; prenos stigne na cifru manju od 9, i ona poraste; prenos stigne na devetku, i ona postane nula, a prenos ide dalje.</p>`],
      ["Šta je na stack-u", `
        <p>Svi pozivi su istovremeno otvoreni, i svaki pamti mesto svog čvora. To je isti podatak koji bi dale strelice nalevo. Za 100 cifara je to malo. Za listu od nekoliko stotina hiljada čvorova program bi pao, a grešku ne bi bilo moguće uhvatiti.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedan poziv po cifri i još jedan za kraj. Svi se i vraćaju, i kad se prenos odmah izgubi. <b>Memorija, O(n)</b>: otvoreni pozivi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("add")} prima ${concept("mut-option", "&mut Option")} i menja cifru na mestu. Posle poziva ${code("add(&mut node.next)")} se ${code("node")} opet sme koristiti, jer je pozajmica trajala samo koliko i poziv.</li>
        <li>${code("ListNode { val: 1, next: head }")} preuzima celu listu, a ${code("head")} odmah dobija novu vrednost, pa kompajler nema primedbi.</li></ul>`],
    ],
  };

  // ---------- 3. poslednja koja nije 9 ----------
  const keepLast = {
    id: "poslednja", tab: "3. Poslednja koja nije 9", name: "Poslednja cifra koja nije 9", file: "last_not_nine", best: true, technique: ["Carry propagation", "Dummy head node", "In-place modification"], title: "Zapamti jedino mesto na koje se vraćaš", height: 240, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Prenos uvek stane na poslednjoj cifri koja nije 9, a sve iza nje su devetke i postaju nule. To mesto može da se nađe idući samo unapred.",
    pro: "Bez obrtanja i bez rekurzije, a menja samo cifre koje se zaista menjaju", con: "Preko devetki u sredini broja prelazi dvaput",
    why: [["Zašto je izabrano", "O(1) memorije, i jedino od rešenja bez rekurzije ne menja nijednu strelicu."], ["Zamka", "Kad su sve cifre devetke, takve cifre nema. Zato se ispred broja stavi nula."]],
    frames({ v }) {
      const n = v.length, f = [], d = [0, ...v];
      const snap = (o) => f.push({ items: d.map((x, i) => ({ id: i - 1, d: x, state: o.now === i ? (o.good ? "found" : "active") : i === o.keep ? "compare" : "idle" })), ...o });
      let keep = 0;
      snap({ t: "nula ispred broja", keep, hl: ["let mut front = ListNode { val: 0, next: head };", "let mut keep = &mut front;"], say: `Ispred broja se stavi nula: vrednost ostaje ista, a cifra koja nije 9 sada sigurno postoji. ${code("keep")} kreće od nje.` });
      let skipped = false, moved = false;
      for (;;) {
        let a = keep + 1;
        while (a <= n && d[a] === 9) {
          snap({ t: "pogled unapred", keep, now: a, ahead: a, hl: ["while let Some(node) = ahead.filter(|node| node.val == 9) {", "steps += 1;"], say: skipped ? `Opet devetka, i ${code("ahead")} ide dalje.` : `Ispred je devetka. Još se ne zna da li je na kraju broja, pa ${code("keep")} čeka, a ${code("ahead")} gleda dalje.` });
          skipped = true;
          a++;
        }
        if (a > n) {
          snap({ t: "kraj liste", keep, ahead: a, hl: ["if ahead.is_none() {"], say: `${code("ahead")} je stigao do kraja${n > keep ? ", i usput su bile same devetke" : ""}. ${keep ? `Znači, ${d[keep]} je poslednja cifra koja nije 9.` : "U broju nema druge cifre, pa ostaje nula sa početka."}` });
          break;
        }
        const from = keep;
        keep = a;
        snap({ t: "keep ide napred", keep, now: a, hl: ["keep = keep.next.as_deref_mut().unwrap();"], say: `${d[a]} nije devetka, pa ${code("keep")} prelazi na nju${a - from > 1 ? `, ${a - from} koraka napred. ${a - from === 2 ? "Devetka između nije" : "Devetke između nisu"} na kraju broja i ostaje${a - from === 2 ? "" : "u"} kakv${a - from === 2 ? "a jeste" : "e jesu"}` : moved ? "" : ". Prenos sigurno neće stići levo od nje"}.` });
        moved = true;
      }
      d[keep]++;
      snap({ t: "cifra raste", keep, now: keep, good: true, hl: ["keep.val += 1;"], say: `${d[keep] - 1} postaje ${d[keep]}. Ovde se prenos zaustavlja.` });
      for (let i = keep + 1; i <= n; i++) { d[i] = 0; snap({ t: "devetke postaju nule", keep, now: i, good: true, hl: ["node.val = 0;"], say: i === keep + 1 ? "Iza nje su same devetke, i svaka postaje nula. Ovde se ništa ne proverava." : "I ova." }); }
      const grown = d[0] === 1, out = grown ? d : d.slice(1);
      f.push({ t: "gotovo", done: true, answer: [...out], from: grown ? 0 : 1, items: out.map((x, i) => ({ id: grown ? i - 1 : i, d: x, state: "found" })), hl: grown ? ["return Some(Box::new(front));"] : ["front.next"], say: `${grown ? "Nula sa početka je porasla, pa ostaje kao nova najviša cifra." : "Nula ispred broja nije porasla, pa se vraća ono iza nje."} Rezultat je ${arrows(out)}.` });
      return f;
    },
    draw(f) {
      const m = [counter(f.t), ...list(f.items, 80, { from: f.from ?? 0, title: f.done ? "rezultat" : "front" })];
      if (!f.done) m.push(mark.pointer("keep", mid(f.keep), 126, "keep", { state: "compare" }));
      if (f.ahead != null) m.push(mark.pointer("ahead", mid(f.ahead), 126, "ahead", { state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Povratak nalevo je potreban samo do jednog mesta: do cifre na kojoj prenos stane. A to je <b>poslednja cifra koja nije 9</b>. Ona može da se nađe i idući sleva: svaki put kad se naiđe na cifru manju od 9, ona je nov kandidat, a stari se zaboravi.</p>`],
      ["Zašto je tačno", `
        <p>Iza nađene cifre su do kraja same devetke. Dodata jedinica prvu zdesna pretvori u nulu, pa sledeću, i tako do nađene cifre. Ona je manja od 9, pa poraste za jedan i prenosa više nema. Levo od nje se ništa ne menja.</p>`],
      ["Nula ispred broja", `
        <p>Za 999 takve cifre nema. Umesto posebnog slučaja se ispred broja stavi nula, kao ${concept("cuvar-na-pocetku-liste", "čuvar na početku liste")}. Broj 0999 je isti broj, a prenos ima gde da stane. Na kraju se samo pogleda da li je ta nula porasla.</p>
        <p>U Rustu je ${code("front")} obična promenljiva na stack-u, pa se za nju ne zauzima ništa. Na heap se seli jedino kad ostaje u rezultatu.</p>`],
      ["Jedan prolaz, i zašto je u Rustu malo drugačiji", `
        <p>U drugim jezicima jedan pokazivač ide do kraja, a drugi pamti poslednju cifru koja nije 9. Rust to ne dozvoljava: kroz ${code("keep")} će se pisati, a dok takva veza postoji, niko drugi ne sme da čita čvorove iza nje.</p>
        <p>Zato se ovde smenjuju. ${code("ahead")} je pozajmljen iz ${code("keep")}, samo za čitanje, i pređe preko devetki. Kad njegov posao prestane, ${code("keep")} sme da krene za njim. Preko običnih cifara je to i dalje jedan prolaz, a devetke u sredini broja se pročitaju dvaput.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: nijedan čvor se ne posećuje više od dva puta. Devetku pročita ${code("ahead")}, pa preko nje pređe ili ${code("keep")}, ili petlja koja upisuje nule. <b>Memorija, O(1)</b>: dve veze i jedan brojač.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("as_deref")} daje vezu za čitanje, a ${concept("as-deref-mut", "as_deref_mut")} za izmenu; obe vode do čvora, preskačući ${code("Box")}.</li>
        <li>${code("ahead.filter(|node| node.val == 9)")} od ${code("Some")} napravi ${code("None")} kad cifra nije 9. Petlja zato ima jedan uslov umesto dva.</li>
        <li>${code("unwrap()")} ne može da prekine program: ${code("ahead")} je upravo prošao istim putem i našao čvor.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 369, title: "Plus One Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/plus-one-linked-list/",
    meta: {
      date: "2026-12-29",
      card: "samo vežba: velike brojeve uvećava gotova biblioteka, a cifre se u programu ne drže u povezanoj listi",
      summary: "Dodaj jedan broju čije su cifre u povezanoj listi, od najviše ka najnižoj.",
      topics: ["Linked list", "Math", "Recursion"],
      techniques: ["Carry propagation", "Dummy head node", "In-place modification", "Recursion", "Reversing a linked list"],
      structures: ["Linked list"],
      rust: ["&mut Option", "as_deref_mut", "as_mut and as_ref", "get_or_insert_with", "is_some_and and is_none_or", "let else", "Option<Box<T>>", "take", "while let"],
    },
    input: {
      fields: [{ id: "v", label: "cifre", size: 24 }],
      presets: [
        { label: "Devetka u sredini i na kraju", values: { v: "2, 9, 4, 9, 9" } },
        { label: "LeetCode 1", values: { v: "1, 2, 3" } },
        { label: "LeetCode 2: nula", values: { v: "0" } },
        { label: "Same devetke", values: { v: "9, 9, 9" } },
        { label: "Devetke koje ostaju", values: { v: "1, 9, 9, 9, 5" } },
        { label: "Jedna devetka", values: { v: "9" } },
      ],
      parse(q) {
        const v = q.v.split(/[\s,;[\]>→-]+/).filter(Boolean).map((t) => { if (!/^\d$/.test(t)) throw new Error(`cifre: „${LC.esc(t)}“ nije cifra od 0 do 9.`); return +t; });
        if (!v.length) throw new Error("cifre: treba bar jedna.");
        if (v.length > MAX) throw new Error(`cifre: za prikaz treba najviše ${MAX}.`);
        if (v.length > 1 && v[0] === 0) throw new Error("cifre: broj ne počinje nulom, osim kad je sam nula.");
        return { v };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX), v = Array.from({ length: n }, () => (rnd() < 0.5 ? 9 : Math.floor(rnd() * 10)));
        if (n > 1 && !v[0]) v[0] = 1;
        return { v };
      },
      /** Nezavisno od scena: razlika dva cela broja je jedan, i dužina je ona koju broj zaista ima. */
      valid: ({ v }, answer) => Number(answer.join("")) - Number(v.join("")) === 1 && String(Number(answer.join(""))).length === answer.length,
    },
    scenes: [task, reverse, recursive, keepLast],
    compare: {
      nLabel: "broj cifara", race: [10, 30, 100, 1000],
      layouts: [["random", "nasumične cifre"], ["scattered", "nasumične, čvorovi razbacani"], ["nines", "same devetke"], ["stopped", "1, pa devetke, pa 5"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, a svaki poziv dobija drugačiju listu. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava do 100 cifara; 1.000 je tu da se vidi kuda raste. „Razbacani“ znači da su čvorovi u memoriji povezani nasumičnim redom.",
      verdictTitle: "Izabrano: poslednja cifra koja nije 9",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 100) / 100), t = (v) => `${num(Math.round(v))} ns`;
        const other = { reverse_twice: "dva obrtanja", recursive: "rekurzija" }, kinds = { random: "nasumično", scattered: "razbacano", nines: "same devetke", stopped: "1, devetke, 5" };
        const [r, s, m, k] = Object.keys(kinds).map((l) => at(l, 100));
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(other).filter((q) => o[q] < o.last_not_nine * 0.97).map((q) => `${other[q]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[q])} prema ${t(o.last_not_nine)}`)));
        return `<p>Sva tri rešenja su O(n), i razlike nisu velike, jer najviše košta da se do svakog čvora prvi put dođe. Izabrano ne troši dodatnu memoriju, ne dira strelice, i za 100 nasumičnih cifara traje ${t(r.last_not_nine)}.</p>
        <ul><li><b>Zašto ne dva obrtanja:</b> u svaki čvor se dvaput upisuje. Za 100 cifara je odnos ${x(r.reverse_twice, r.last_not_nine)} na nasumičnim, ${x(s.reverse_twice, s.last_not_nine)} na razbacanim, ${x(m.reverse_twice, m.last_not_nine)} na samim devetkama i ${x(k.reverse_twice, k.last_not_nine)} kad je iza devetki 5.</li>
        <li><b>Zašto ne rekurzija:</b> O(n) memorije, a predugačka lista obori program. Odnosi su ${x(r.recursive, r.last_not_nine)}, ${x(s.recursive, s.last_not_nine)}, ${x(m.recursive, m.last_not_nine)} i ${x(k.recursive, k.last_not_nine)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? loses.join("; ") : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih"}.</li></ul>`;
      },
      article: [
        ["Tri načina da se stigne nalevo", `
          <table><thead><tr><th>rešenje</th><th>put nazad je</th><th>menja se</th><th>memorija</th></tr></thead><tbody>
          <tr><td>dva obrtanja</td><td>okrenute strelice</td><td>sve strelice, dvaput</td><td>O(1)</td></tr>
          <tr><td>rekurzija</td><td>otvoreni pozivi</td><td>samo cifre</td><td>O(n)</td></tr>
          <tr><td>poslednja koja nije 9</td><td>jedno zapamćeno mesto</td><td>samo cifre</td><td>O(1)</td></tr></tbody></table>
          <p>Treće rešenje troši najmanje zato što se prvo pitalo <b>koliko daleko nazad uopšte treba</b>. Odgovor je: na tačno jedno mesto, i ono se prepozna u prolazu.</p>`],
        ["Zašto rekurzija ovde nije spora", `
          <p>Rekurzija svaki čvor poseti dvaput, pri odlasku i pri povratku, ali se u povratku čvor nalazi u brzoj memoriji. Na kratkim brojevima i na samim devetkama ume da bude i brža od izabranog. Razlog da se ne uzme nije vreme, nego memorija koja raste sa dužinom.</p>`],
        ["Isti zadatak nad nizom", `
          <p>Kad su cifre u nizu, sve ovo nije potrebno: kreće se od kraja i staje na prvoj cifri koja nije 9, obično odmah. To je <a href="../leetcode_0066_plus_one/index.html">zadatak 66</a>. Lista uvek mora da se prođe cela, i kad se menja samo poslednja cifra.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek čvorova ili niz cifara.</b> Cifre se prepišu u niz, uvećaju kao u zadatku 66 i vrate u listu. Isto što i rekurzija, samo je put nazad u nizu.</li>
          <li><b>Dva odvojena prolaza.</b> Prvi samo izbroji na kom je mestu poslednja cifra koja nije 9, a drugi ode do nje. Kod je nešto jednostavniji. U probnom merenju je na kratkim brojevima bio brži, a na 100 razbacanih čvorova sporiji od izabranog.</li>
          <li><b>Dva pokazivača sa ${code("unsafe")}.</b> Pravi jedan prolaz kao u jeziku C. Dobija se samo na devetkama u sredini, a gubi se provera kompajlera.</li></ul>`],
      ],
    },
  });
})();
