// Delete Node in a Linked List: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const arrows = (d) => code(d.join(" → "));
  const range = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const without = (v, k) => v.filter((_, i) => i !== k);

  // ---------- crtanje ----------
  // Čvor ima vrednost i usko polje next. Promenljiva je takvo isto polje, samo bez vrednosti, i stoji levo.
  const VW = 42, PW = 14, H = 40, BOX = 50, LEFT = 14, Y = 104, LOW = 208;
  const X = (c) => 90 + c * 82;
  const portX = (c) => (c < 0 ? LEFT + BOX / 2 : X(c) + VW + PW / 2), midX = (c) => X(c) + (VW + PW) / 2;
  const size = (x) => (String(x).length > 4 ? 12 : String(x).length > 3 ? 13 : String(x).length > 2 ? 16 : 18);
  const counter = (t) => mark.text("count", W / 2, 24, t, { anchor: "middle", cls: "label", size: 15 });
  const box = (i, y, value, state = "idle", port = state) => [mark.cell("a" + i, X(i), y, VW, H, value, { size: size(value), state }), mark.cell("ap" + i, X(i) + VW, y, PW, H, "", { state: port })];
  const variable = (name, y, state) => [mark.text("l" + name, LEFT, y - 8, name, { cls: "label", size: 14 }), mark.cell("v" + name, LEFT, y, BOX, H, "", { state })];
  const wire = (i, y, to, state) => mark.link("w" + i, portX(i), y + H / 2, X(to) - 4, y + H / 2, { arrow: true, state });
  const none = (c, y, key = "") => mark.cell("none" + key, X(c), y + 6, 46, H - 12, "None", { size: 13, state: "ghost" });
  /** Niz kutija u jednom redu: `ids` su njihova mesta, strelice idu od jedne do sledeće, a poslednja do kolone `end`. */
  const chain = (y, vals, ids, end, { look = () => "idle", port = look, line = () => undefined } = {}) => ids.flatMap((i, j) => [...box(i, y, vals[i], look(i), port(i)), wire(i, y, ids[j + 1] ?? end, line(i))]);
  /** Cela lista sa promenljivom head. Lista uvek počinje od mesta 0, jer se data kutija nikad ne uklanja. */
  const list = (vals, ids, end, o = {}) => [...variable("head", Y, o.look?.(-1)), wire(-1, Y, 0, o.line?.(-1)), ...chain(Y, vals, ids, end, o), none(end, Y)];
  const pointer = (i, text = "node", state = "active") => mark.pointer("p" + text, midX(i), Y - 8, text, { down: true, state });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Strelica koju treba promeniti je van domašaja", height: 290, fromLeft: true,
    lead: "Izbriši čvor iz povezane liste. Početak liste nije dat, nego samo čvor koji treba da nestane. Nikad nije poslednji.",
    frames({ v, k }) {
      const n = v.length, before = k ? `u čvoru ${v[k - 1]}` : `u promenljivoj ${code("head")}`, out = without(v, k), f = [];
      f.push({ t: `izbriši ${v[k]}`, say: `Lista je ${arrows(v)}. Funkcija dobija samo ${code("node")}, čvor sa vrednošću ${v[k]}.` });
      f.push({ t: "šta se vidi iz node", blind: true, say: `Strelice vode samo unapred. Iz datog čvora se stiže do ${v[k + 1]} i dalje, a ono ispred njega se ne vidi i ne može da se promeni.` });
      f.push({ t: "prava strelica je ispred", into: true, say: `Da bi kutija zaista nestala iz liste, mora da se preusmeri strelica koja u nju <b>ulazi</b>. A ona je ${before}, dakle van domašaja. Zato dati čvor ne može da „nestane“.` });
      f.push({ t: "strelica koja jeste na dohvat", next: true, say: `Ključno zapažanje: jednu strelicu ipak držimo, onu koja <b>izlazi</b> iz datog čvora. Ona ulazi u sledeći, ${v[k + 1]}. Sledeći dakle može da se preskoči.` });
      f.push({ t: "nestaje sledeća kutija", swap: true, say: `Samo što ${v[k + 1]} treba da ostane. Zato se ta vrednost prvo preseli u datu kutiju. Briše se <b>vrednost</b> ${v[k]}, a uklanja se <b>kutija</b> koja je bila iza nje. Čitano od početka, razlika se ne vidi.` });
      f.push({ t: "ko je pamtio sledeću kutiju", swap: true, holder: true, say: `Zamka: razlika se vidi ako je neko drugi pamtio kutiju čvora ${v[k + 1]}. Ona više nije u listi. U jezicima sa pokazivačima on sada gleda u izbačen ili oslobođen čvor. Rust sa ${code("&amp;mut")} garantuje da takvog nema.` });
      f.push({ t: "da je dat poslednji čvor", last: true, say: `Zamka: za poslednji čvor, ${v[n - 1]}, ovo ne radi. Iza njega nema šta da se useli, a ${code("None")} mora da se upiše u strelicu ispred. Zato zadatak obećava da čvor nije poslednji.` });
      f.push({ t: "rezultat", done: true, answer: out, say: `Od početka se čita ${arrows(out)}. Vrednosti ${v[k]} više nema, a ostale su istim redom.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, all = range(0, n), m = [counter(f.t)];
      if (f.swap || f.done) {
        const now = v.map((x, i) => (i === k ? v[k + 1] : x)), ids = without(all, k + 1);
        m.push(...list(now, ids, n, { look: (i) => (f.done && i >= 0 ? "found" : i === k ? "found" : "idle"), line: (i) => (i === k && !f.done ? "active" : undefined) }));
        if (!f.done) m.push(pointer(k), ...box(k + 1, LOW - 14, v[k + 1], "dim"));
        if (f.holder) m.push(mark.link("other", X(k + 1) - 40, LOW + 6, X(k + 1) - 4, LOW + 6, { arrow: true, state: "active" }), mark.text("otherT", X(k + 1) - 46, LOW + 11, "još neko", { anchor: "end", cls: "label", size: 14 }));
        return m;
      }
      const at = f.last ? n - 1 : k, seen = (i) => (f.blind && i < k ? "dim" : i === at ? "active" : f.next && i === k + 1 ? "compare" : "idle");
      const line = (i) => (f.blind && i < k ? "dim" : (f.into || f.last) && i === at - 1 ? "active" : f.next && i === k ? "active" : undefined);
      const port = (i) => ((f.into || f.last) && i === at - 1 ? "active" : seen(i));
      return [...m, ...list(v, all, n, { look: (i) => (i < 0 ? port(i) : seen(i)), port, line }), pointer(at)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri sa LeetCode-a, gde je drugi broj vrednost datog čvora:</p>
        <pre>4 → 5 → 1 → 9, čvor 5   ->  4 → 1 → 9
4 → 5 → 1 → 9, čvor 1   ->  4 → 5 → 9</pre>
        <p>Zadatak sam kaže da se pod brisanjem ne misli na oslobađanje baš te kutije. Traži se troje: date vrednosti više nema u listi, čvorova je za jedan manje, a ostale vrednosti su istim redom.</p>`],
      ["Rust oblik ovde nije sa LeetCode-a", `
        <p>LeetCode za ovaj zadatak ne nudi Rust, pa kopirano rešenje tamo nema gde da se zalepi. Potpis iz drugih jezika je ${code("void deleteNode(ListNode node)")}: dobija se jedan čvor i ništa se ne vraća. Najbliži prevod je:</p>
        <pre>pub fn delete_node(node: &amp;mut ListNode)</pre>
        <p>Pozivalac pozajmi jedan čvor za izmenu. Kroz tu referencu se vide njegova vrednost i sve iza njega, a ništa ispred, baš kao u originalu. Uobičajeni potpis za liste, ${code("Option&lt;Box&lt;ListNode>>")}, ovde ne odgovara: on bi značio da funkcija dobija listu u vlasništvo, a čvor usred liste već ima vlasnika, svog prethodnika.</p>`],
      ["Kako izgleda pravo brisanje", `
        <p>Da je dat prethodnik, posao bi bio jedna strelica: ${code("previous.next = node.next")}. U Rustu se to najlepše vidi kad se umesto čvora pozajmi <b>mesto</b> u kom on stoji, ${code("&amp;mut Option&lt;Box&lt;ListNode>>")}. To mesto je polje ${code("next")} prethodnika, ili sama promenljiva ${code("head")}. Tako radi zadatak ${problem("0203", "remove_linked_list_elements", "zadatak", "203")}. Ovde tog mesta nema, i to je ceo zadatak.</p>`],
      ["Zamke", `
        <ul><li><b>Promena same promenljive.</b> ${code("node = node.next")} u većini jezika samo pomeri lokalni pokazivač. Lista ostane kakva je bila.</li>
        <li><b>Poslednji čvor.</b> Ne može da se obriše bez prethodnika. Zadatak ga isključuje, a kod to treba i da proveri.</li>
        <li><b>Tuđi pokazivači.</b> Posle brisanja data kutija nosi drugu vrednost, a sledeća kutija je van liste. Ko je pamtio bilo koju od te dve, vidi nešto neočekivano.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Čvorova je od 2 do 1.000.</li><li>Vrednosti su od −1.000 do 1.000 i sve su različite.</li><li>Dati čvor je u listi i nije poslednji.</li></ul>`],
    ],
  };

  // ---------- 1. pomeranje svih vrednosti ----------
  const shift = {
    id: "pomeranje", tab: "1. Pomeranje vrednosti", name: "Pomeranje vrednosti", file: "shift_values", title: "Kao brisanje iz niza: svi se pomere za jedno mesto", height: 270, fromLeft: true,
    time: "O(n)", space: "O(1)",
    lead: "Svaki čvor od datog nadalje dobije vrednost sledećeg. Na kraju poslednja vrednost stoji dvaput, pa se poslednji čvor odseče.",
    pro: "Prva ideja koja padne na pamet kome je niz bliži od liste", con: "Prepisuje sve do kraja, iako je dovoljna jedna vrednost",
    why: [["Prednost", "Lako se proverava: isto što i pomeranje u nizu."], ["Mana", "Posao raste sa brojem čvorova iza datog, i svi oni promene vrednost."]],
    frames({ v, k }) {
      const n = v.length, f = [], now = [...v];
      f.push({ now: [...now], cur: k, moved: 0, hl: ["let mut current = node;"], say: `Dat je čvor ${v[k]}. Iza njega ${plural(n - 1 - k, "je", "su", "je")} ${n - 1 - k} ${plural(n - 1 - k, "čvor", "čvora", "čvorova")}, ${n - 2 === k ? "i predaće" : "i svaki će predati"} svoju vrednost mestu ispred.` });
      for (let i = k; i < n - 1; i++) {
        const old = now[i]; now[i] = now[i + 1];
        f.push({ now: [...now], cur: i, twice: true, moved: i - k + 1, hl: ["current.val = next.val;"], say: i === k ? `${now[i]} se prepisuje preko ${old}. Tražena vrednost je time već nestala, ali ${now[i]} sada stoji dvaput.` : `${now[i]} dolazi jedno mesto ranije. Duplikat se time samo pomerio udesno.` });
      }
      f.push({ now: [...now], cur: n - 2, moved: n - 1 - k, cut: true, hl: ["current.next = None;"], say: `Iza duplikata nema više nikoga, pa on sme da nestane. Strelica ka njemu je u čvoru do kog se upravo stiglo, i zato može da se prekine.` });
      f.push({ now: [...now], moved: n - 1 - k, done: true, answer: without(v, k), hl: ["if next.next.is_none() {"], say: `Rezultat je ${arrows(without(v, k))}, uz ${n - 1 - k} ${plural(n - 1 - k, "prepisanu vrednost", "prepisane vrednosti", "prepisanih vrednosti")}. Da je lista imala hiljadu čvorova, bilo bi ih skoro hiljadu.` });
      return f;
    },
    draw(f, { v }) {
      const n = v.length, gone = f.cut || f.done, ids = range(0, gone ? n - 1 : n);
      const m = [counter(f.done ? "gotovo" : `prepisanih vrednosti: ${f.moved}`), ...list(f.now, ids, n - (gone ? 1 : 0), { look: (i) => (i < 0 ? "idle" : f.done ? "found" : i === f.cur ? "active" : f.twice && i === f.cur + 1 ? "compare" : "idle") })];
      if (f.cur != null) m.push(pointer(f.cur, "current"));
      if (f.cut) m.push(...box(n - 1, LOW - 14, f.now[n - 1], "dim"));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Brisanje iz ${concept("vec", "niza")} pomeri sve iza obrisanog mesta za jedno ulevo, pa skrati niz. Isto može i u listi. Čvorovi i strelice ostaju gde jesu, a pomeraju se samo vrednosti. Postupak ima svoju stranicu: ${concept("pomeranje-vrednosti", "Pomeranje vrednosti")}.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog koraka važi: ispred duplikata je sve kako treba da bude na kraju, a iza njega kako je bilo na početku. Kad duplikat stigne do poslednjeg čvora, iza njega nema ničega, pa je ostalo da se on odseče.</p>`],
      ["Gde je suvišan posao", `
        <p>Već posle prvog prepisivanja date vrednosti nema, i u listi je samo jedan duplikat, dva čvora zaredom sa istom vrednošću. Ovo rešenje ga gura do kraja da bi ga tamo odseklo. A mogao je da se preskoči odmah, jer je strelica ka njemu u čvoru u kom se upravo stoji. U nizu to ne može, jer rupa u sredini nije dozvoljena, a u listi rupa ne postoji.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: jedno prepisivanje za svaki čvor iza datog. U najgorem slučaju, kad se briše prvi od 1.000, to je 999 prepisivanja. <b>Memorija, O(1)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Dva jednaka na kraju.</b> Ako se poslednji čvor ne odseče, lista ostane iste dužine, sa poslednjom vrednošću dvaput.</li>
        <li><b>Korak predaleko.</b> Petlja mora da stane na <i>pretposlednjem</i> čvoru. Ko stigne do poslednjeg, opet nema strelicu ka njemu.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>Sledeći se prvo pogleda sa ${code("as_deref")}, samo za čitanje, pa se na njega pređe sa ${concept("as-deref-mut", "as_deref_mut")}. Vrednost mora da se prepiše pre prelaska, jer se posle njega na stari čvor više ne može.</li>
        <li>${code("current.next = None")} oslobodi poslednji čvor istog trenutka, jer mu je to bio jedini vlasnik.</li></ul>`],
    ],
  };

  // ---------- 2. useljenje sledećeg ----------
  const copy = {
    id: "kopija", tab: "2. Useljenje sledećeg", name: "Useljenje sledećeg", file: "copy_next", best: true, technique: ["Node skipping"], title: "Sadržaj sledećeg prelazi ovamo, a njegova kutija nestaje", height: 290, fromLeft: true,
    time: "O(1)", space: "O(1)",
    lead: "Sledeći čvor se izvadi iz liste, a sve što je u njemu, vrednost i strelica, upiše se u dati čvor. Dužina liste nije važna.",
    pro: "Dve izmene, ma kolika bila lista", con: "Ne radi za poslednji čvor, i seli vrednost, što je skupo ako je velika",
    why: [["Zašto je izabrano", "Isti broj koraka za dva čvora i za hiljadu."], ["Zamka", "Nestaje kutija sledećeg čvora, a ne data. To je važno svakome ko pamti čvorove."]],
    frames({ v, k }) {
      const n = v.length, a = v[k], b = v[k + 1], tail = k + 2 < n, f = [];
      f.push({ s: 0, hl: ["node: &mut ListNode,"], say: `Dat je čvor ${a}. Menja se samo njegov sadržaj: polje sa vrednošću i polje ${code("next")}.` });
      f.push({ s: 1, hl: ["let next = node.next.take().expect(\"čvor nije poslednji\");"], say: `${code("take")} izvadi sledeći čvor i ostavi ${code("None")}. Sada ga drži promenljiva ${code("next")}${tail ? `, i sa njim sve iza, od ${v[k + 2]} nadalje. Lista je na trenutak prekinuta, ali ništa nije izgubljeno` : ". Iza njega nema nikoga"}.` });
      f.push({ s: 2, hl: ["*node = *next;"], say: `Jedna dodela prenosi ceo sadržaj kutije, a to su dve stvari. Prva je vrednost: ${b} se upisuje preko ${a}. To je trenutak kad se ${a} zaista briše.` });
      f.push({ s: 3, hl: ["*node = *next;"], say: `Druga je strelica: dati čvor sada pokazuje na ${tail ? `${v[k + 2]}, i ponovo drži ceo ostatak` : code("None") + ", jer iza sledećeg nije bilo nikoga"}. Kutija iz koje se selilo je prazna.` });
      f.push({ s: 4, answer: without(v, k), hl: ["pub fn delete_node("], say: `Prazna kutija se oslobađa na kraju funkcije. Rezultat je ${arrows(without(v, k))}. Nijedan čvor ispred ${k ? "" : "(ovde ih i nema) "}ni dalje iza nije ni pogledan.` });
      return f;
    },
    draw(f, { v, k }) {
      const n = v.length, { s } = f, now = v.map((x, i) => (i === k && s >= 2 ? v[k + 1] : x)), tail = range(k + 2, n), m = [counter(["dat je samo node", "1. izvadi sledeći", "2. preseli vrednost", "3. preseli strelicu", "gotovo"][s])];
      const look = (i) => (i < 0 ? "idle" : s === 4 ? "found" : i === k ? (s >= 2 ? "found" : "active") : "idle");
      if (s === 0) m.push(...list(now, range(0, n), n, { look }));
      else if (s >= 3) m.push(...list(now, [...range(0, k + 1), ...tail], n, { look, line: (i) => (s === 3 && i === k ? "active" : undefined) }));
      else {
        // Sledeći čvor i ostatak su u promenljivoj next, u donjem redu.
        m.push(...list(now, range(0, k + 1), k + 1, { look }), ...variable("next", LOW), mark.link("wnext", portX(-1), LOW + H / 2, X(k + 1) - 4, LOW + H / 2, { arrow: true }));
        m.push(...chain(LOW, v, [k + 1, ...tail], n, { look: (i) => (i === k + 1 ? (s === 2 ? "dim" : "compare") : "idle"), port: (i) => (i === k + 1 ? "compare" : "idle") }), none(n, LOW, "next"));
      }
      if (s === 3) m.push(...variable("next", LOW), mark.link("wnext", portX(-1), LOW + H / 2, X(k + 1) - 4, LOW + H / 2, { arrow: true }), mark.cell("a" + (k + 1), X(k + 1), LOW, VW, H, "", { state: "ghost" }), mark.cell("ap" + (k + 1), X(k + 1) + VW, LOW, PW, H, "", { state: "ghost" }));
      if (s < 4) m.push(pointer(k));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Nije važno <i>koja</i> kutija nestane, nego da niz vrednosti bude ispravan. Data kutija ne može da nestane, jer strelica ka njoj nije na dohvat. Sledeća može. Zato data preuzme ulogu sledeće, a sledeća se preskoči. Vidi ${concept("preskakanje-cvora", "Preskakanje čvora")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre: …, dati, sledeći, ostatak. Posle preseljenja data kutija ima vrednost sledećeg i strelicu na ostatak, pa se čita: …, sledeći, ostatak. Nestala je tačno jedna vrednost, data, i tačno jedna kutija. Ono ispred nije ni dodirnuto, a strelica koja ulazi u datu kutiju i dalje važi, jer je kutija ostala na istoj adresi.</p>`],
      ["Šta se zapravo oslobađa", `
        <p>Kutija sledećeg čvora. Test ${code("which_box_disappears")} proverava adrese: posle brisanja drugog čvora u listi od pet nedostaje treća adresa, a druga je i dalje tu, sa drugom vrednošću.</p>`],
      ["Velika vrednost", `
        <p>Preseljenje kopira ceo sadržaj čvora, bajt po bajt. Za ceo broj je to ništa, a za strukturu od nekoliko kilobajta upisanu pravo u čvor traje duže nego sve ostalo. Brojke su u poređenju. Ako čvor umesto same strukture drži ${code("Box")}, ${code("String")} ili ${code("Vec")}, seli se samo adresa sa još koji podatak, ma koliko sadržaj bio velik.</p>
        <p>U jeziku C++ ima još jedna razlika: dodela ${code("node->val = node->next->val")} pravi <b>kopiju</b> teksta ili niza. Rust ga ovde premešta, jer je sledeći čvor u našem vlasništvu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(1)</b>: jedno čitanje sledećeg čvora, jedan upis i jedno oslobađanje. <b>Memorija, O(1)</b>.</p>`],
      ["Zamke", `
        <ul><li><b>Poslednji čvor.</b> ${code("take")} vrati ${code("None")} i ${code("expect")} prekine program sa porukom. Bolje to nego da vrednost tiho ostane u listi.</li>
        <li><b>Zapamćeni čvorovi.</b> Ako u programu postoji spisak „ključ, njegov čvor“, kao u ${concept("lru-kes", "LRU kešu")}, posle ovog brisanja zapis za sledeći ključ pokazuje na pogrešnu kutiju i mora da se popravi. Zato se tamo koristi dvostruko povezana lista, u kojoj svaki čvor zna svog prethodnika.</li></ul>`],
      ["Detalji u Rustu", `
        <ul><li>${code("*node = *next")}: zvezdica desno iznosi ceo ${code("ListNode")} iz ${concept("option-box", "Box")}-a, a leva ga upisuje kroz referencu. Posebne dodele za ${code("val")} i ${code("next")} rade isto.</li>
        <li>Bez ${concept("take", "take")} bi prevodilac odbio da se čvor iznese: polje iza pozajmljene reference ne sme da ostane prazno, makar i na tren.</li>
        <li>Stari sadržaj čvora se pri dodeli oslobađa. Pošto mu je ${code("next")} već ispražnjen, sa njim ne odlazi ostatak liste.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 237, title: "Delete Node in a Linked List", difficulty: "Srednje", url: "https://leetcode.com/problems/delete-node-in-a-linked-list/",
    meta: {
      date: "2026-12-20",
      card: "samo vežba: povezane liste su retke, a zadatak počiva na tome da prethodnik nije dat; u programu se on zna ili se element briše iz Vec-a",
      summary: "Izbriši čvor iz povezane liste kad je dat samo on, bez početka liste.",
      topics: ["Linked list"],
      techniques: ["Shifting values", "Node skipping"],
      structures: ["Linked list"],
      rust: ["as_deref_mut", "Option<Box<T>>", "take"],
    },
    input: {
      fields: [{ id: "v", label: "lista", size: 26 }, { id: "node", label: "čvor (vrednost)", size: 6 }],
      presets: [
        { label: "Šest čvorova", values: { v: "4, 5, 1, 9, 3, 8", node: "5" } },
        { label: "LeetCode 1", values: { v: "4, 5, 1, 9", node: "5" } },
        { label: "LeetCode 2", values: { v: "4, 5, 1, 9", node: "1" } },
        { label: "Prvi čvor", values: { v: "7, 2, 6, 3, 9, 1, 8", node: "7" } },
        { label: "Pretposlednji čvor", values: { v: "6, 0, -3, 12, 5", node: "12" } },
        { label: "Dva čvora", values: { v: "-1000, 1000", node: "-1000" } },
      ],
      parse(q) {
        const num = (t, name) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 1000) throw new Error(`${name}: „${LC.esc(t)}“ nije broj od −1000 do 1000.`); return +t; };
        const v = q.v.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => num(t, "lista"));
        if (v.length < 2 || v.length > 7) throw new Error("lista: za prikaz treba od 2 do 7 čvorova.");
        if (new Set(v).size < v.length) throw new Error("lista: po zadatku su sve vrednosti različite.");
        const k = v.indexOf(num(q.node.trim(), "čvor"));
        if (k < 0) throw new Error("čvor: te vrednosti nema u listi.");
        if (k === v.length - 1) throw new Error("čvor: po zadatku nije poslednji, jer bez prethodnika ne može da se obriše.");
        return { v, k };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 6), v = [];
        while (v.length < n) { const x = rnd() < 0.1 ? (rnd() < 0.5 ? -1000 : 1000) : Math.floor(rnd() * 41) - 20; if (!v.includes(x)) v.push(x); }
        return { v, k: Math.floor(rnd() * (n - 1)) };
      },
      /** Nezavisno od scena: isto brisanje iz niza. */
      valid({ v, k }, ans) { const want = [...v]; want.splice(k, 1); return JSON.stringify(ans) === JSON.stringify(want); },
    },
    scenes: [task, shift, copy],
    compare: {
      nLabel: "dužina liste", race: [10, 30, 100, 300, 1000],
      layouts: [["in_order", "čvorovi redom u memoriji"], ["scattered", "čvorovi razbacani"]],
      benchNote: "Vreme jednog brisanja, uvek prvog čvora, dakle najgori slučaj za pomeranje. Pošto brisanje traje kratko, iz svake liste ih se obriše desetina zaredom, pa je lista za to vreme nešto kraća od n. Oslobađanje uklonjene kutije se meri, pravljenje listi ne. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako merenje u novom procesu.",
      verdictTitle: "Izabrano: useljenje sledećeg",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => num(Math.round((a / b) * 10) / 10), ns = (v) => num(Math.round(v * 10) / 10), r0 = (v) => num(Math.round(v));
        const a = at("in_order", 1000), b = at("scattered", 1000), t = at("in_order", 10), V = (n) => at("value", n), big = V(16384), kb = V(1024), small = V(4);
        const loses = ["in_order", "scattered"].flatMap((l) => bench[l].filter((r) => r.shift_values < r.copy_next * 0.97).map((r) => `n = ${num(r.n)}: ${ns(r.shift_values)} prema ${ns(r.copy_next)} ns`));
        return `<p>Jedino ne zavisi od dužine liste: za 10 čvorova ${ns(t.copy_next)} ns, za 1.000 čvorova ${ns(a.copy_next)} ns, a kad su čvorovi razbacani ${ns(b.copy_next)} ns. U to ulazi i oslobađanje uklonjene kutije, koje plaćaju oba rešenja.</p>
        <ul><li><b>Zašto ne pomeranje vrednosti:</b> za 10 čvorova je ${x(t.shift_values, t.copy_next)} puta sporije, a za 1.000 čvorova ${r0(a.shift_values)} ns, dakle ${r0(a.shift_values / a.copy_next)} puta. Promeni i vrednost svakog čvora iza datog, pa kvari više tuđih pokazivača.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `pomeranje je brže za više od 3 % na ovim ulazima: ${loses.join("; ")}.` : "ni na jednom merenom ulazu nije sporije od pomeranja."} Kad iza datog stoji samo jedan čvor, oba rade isto.</li>
        <li><b>Cena velike vrednosti:</b> preseljenje je posebno upoređeno sa pravim brisanjem, koje ima prethodnika i menja samo strelicu. Sa vrednošću od 4 bajta je to ${ns(small.copy_next)} prema ${ns(small.unlink)} ns, sa 1.024 bajta ${r0(kb.copy_next)} prema ${r0(kb.unlink)} ns, a sa 16.384 bajta ${r0(big.copy_next)} prema ${r0(big.unlink)} ns. Za velike vrednosti se dakle isplati da čvor drži ${code("Box")}, ili da se prethodnik ipak pamti.</li></ul>`;
      },
      article: [
        ["Šta se menja u listi", `
          <table><thead><tr><th>način</th><th>šta mora da se zna</th><th>promenjenih vrednosti</th><th>kutija koja nestaje</th></tr></thead><tbody>
          <tr><td>pomeranje vrednosti</td><td>samo čvor</td><td>sve iza datog</td><td>poslednja</td></tr>
          <tr><td>useljenje sledećeg</td><td>samo čvor</td><td>jedna</td><td>sledeća</td></tr>
          <tr><td>pravo brisanje</td><td>prethodnik</td><td>nijedna</td><td>data</td></tr></tbody></table>
          <p>Treći red nije rešenje ovog zadatka, jer prethodnika nema. Tu je da se vidi šta prva dva zaobilaze.</p>`],
        ["Zašto samo dva rešenja", `
          <p>Iz datog čvora se vide samo on i oni iza njega. Nešto od vrednosti zato mora da se pomeri jedno mesto ulevo, i pitanje je samo koliko njih: jedna ili sve. Druge mogućnosti nema, osim da se promeni sama lista.</p>`],
        ["Da li to treba raditi u programu", `
          <p>Retko. Trik menja sadržaj čvora koji neko drugi možda pamti, i ne radi za poslednji. Ako se često briše iz sredine, bolji izbor je jedan od ovih:</p>
          <ul><li><b>${code("Vec")}</b>: ${concept("swap-remove", "swap_remove")} briše u O(1) ako redosled nije važan, a ${concept("retain", "retain")} briše mnogo njih u jednom prolazu.</li>
          <li><b>Prolaz kroz listu sa mestom umesto čvora</b>, kao u zadatku ${problem("0203", "remove_linked_list_elements", "zadatak", "203")}.</li>
          <li><b>Dvostruko povezana lista</b>, kad čvor mora da se obriše sam, kao u ${concept("lru-kes", "LRU kešu")}.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Oznaka „obrisan“ u čvoru.</b> Radi i za poslednji čvor i ne kvari tuđe pokazivače, ali svaki čitalac mora da zna da takve čvorove preskoči. Ovde bi promenila tip koji zadatak zadaje.</li>
          <li><b>Traženje prethodnika od početka.</b> Tačno i za poslednji čvor, ali početak liste nije dat.</li></ul>`],
      ],
    },
  });
})();
