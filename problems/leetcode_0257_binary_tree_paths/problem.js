// Binary Tree Paths: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, tree } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const signs = (n) => `${n} ${plural(n, "znak", "znaka", "znakova")}`;
  const wrote = (n) => `${plural(n, "Upisan je", "Upisana su", "Upisano je")} ${signs(n)}`;
  const nodesOf = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const pathsN = (n) => `${n} ${plural(n, "put", "puta", "puteva")}`;

  // ---------- račun ----------
  const MAX_NODES = 11, MAX_LEVELS = 5, SIZE = 36, PLACE = { y: 62, dy: 54, dx: 56 };
  const kids = (n) => [n.left, n.right].filter(Boolean);
  const isLeaf = (n) => !n.left && !n.right;
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
  const joined = (path) => path.map((n) => n.val).join("->");
  const ids = (path) => path.map((n) => n.id);
  const verdict = (found) => `Odgovor: ${code(`[${found.map((t) => `"${t}"`).join(", ")}]`)}.`;

  // ---------- crtanje ----------
  const note = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "label", size: 14, ...o });
  const counter = (t) => note("count", 24, t, { size: 15 });
  const drawTree = (root, f) => tree.marks(root, { ...PLACE, size: SIZE, look: (n) => ({ size: String(n.val).length > 3 ? 12 : 16, state: f.at === n.id ? "active" : f.hit?.includes(n.id) ? "found" : f.wait?.includes(n.id) ? "compare" : f.seen?.includes(n.id) ? "seen" : "idle" }) });
  /** Tekst kao niz znakova; `keep` je broj znakova koji ostaju, a oni iza njega su odsečeni. */
  function letters(y, label, text, look) {
    const step = 25, left = (W - Math.max(1, text.length) * step + 3) / 2;
    return [note("lt", y - 9, label), ...[...text].map((c, i) => mark.cell("c" + i, left + i * step, y, step - 3, 32, c, { size: 15, state: look(i) }))];
  }
  function values(y, label, path) {
    const step = 58, left = (W - Math.max(1, path.length) * step + 4) / 2;
    return [note("lt", y - 9, label), ...path.map((n, i) => mark.cell("v" + i, left + i * step, y, step - 4, 32, n.val, { size: 16, state: "active" }))];
  }
  /** Nađeni putevi, po dva u redu. */
  function results(y, found, fresh = -1) {
    return [note("lf", y - 9, found.length ? `paths: ${pathsN(found.length)}` : "paths: još ništa"), ...found.map((t, i) => { const line = Math.floor(i / 2), inRow = Math.min(2, found.length - line * 2); return mark.cell("f" + i, (W - inRow * 316 + 8) / 2 + (i % 2) * 316, y + line * 36, 308, 31, `"${t}"`, { size: 15, state: i === fresh ? "found" : "seen" }); })];
  }
  const HEIGHT = 515;

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svi putevi do listova, kao tekst", height: HEIGHT,
    lead: "Dato je binarno stablo. Za svaki list napiši put od korena do njega kao tekst, sa <code>-&gt;</code> između vrednosti.",
    frames({ root }) {
      const f = [], found = [], first = { shared: true };
      let last = [];
      f.push({ found: [], text: "", say: `Listova, dakle čvorova bez ijednog deteta, ima ${tree.inorder(root).filter(isLeaf).length}. Toliko će biti i puteva, jer do svakog čvora od korena vodi tačno jedan.` });
      const go = (n, above) => {
        const path = [...above, n], text = joined(path);
        if (isLeaf(n)) {
          let same = 0;
          while (same < Math.min(last.length, path.length) && last[same] === path[same]) same++;
          const common = joined(path.slice(0, same));
          found.push(text);
          f.push({ at: n.id, wait: ids(path), found: [...found], fresh: found.length - 1, text, keep: last.length ? common.length : 0, say: `Do lista ${n.val}: ${code(text)}.${path.length === 1 ? " Koren je ujedno i list, pa strelice nema." : !last.length ? ` To je ${signs(text.length)}, iako put ima ${nodesOf(path.length)}: ${path.some((x) => x.val < 0) ? "minus, cifre i strelica se broje svaki posebno" : "i strelice se broje"}.` : first.shared ? ` Početak, ${code(common)}, je isti kao u prethodnom putu. Pitanje je hoće li se ispisivati ponovo.` : ` Zajedničko sa prethodnim je ${code(common)}.`}` });
          if (last.length) first.shared = false;
          last = path;
        }
        for (const k of kids(n)) go(k, path);
      };
      go(root, []);
      const single = tree.inorder(root).find((n) => kids(n).length === 1);
      if (single) f.push({ at: single.id, found: [...found], text: "", say: `Pazi na čvor ${single.val}: ima samo jedno dete, pa nije list. Kroz prazno mesto ne vodi nijedan put, i on sam se ne upisuje kao kraj.` });
      f.push({ done: true, found: [...found], answer: found, text: "", hit: tree.inorder(root).filter(isLeaf).map((n) => n.id), say: `${verdict(found)} Redosled nije važan, a ovde ide sleva nadesno.` });
      return f;
    },
    draw: (f, { root }) => [counter("za svaki list po jedan tekst"), ...drawTree(root, f), ...letters(333, f.text ? `${signs(f.text.length)}${f.keep ? `, od toga ${f.keep} istih kao malopre` : ""}` : "tekst puta", f.text, (i) => (i < f.keep ? "compare" : "active")), ...results(402, f.found, f.fresh)],
    article: [
      ["Zadatak svojim rečima", `
        <p>Obiđi stablo i za svaki list vrati jedan tekst.</p>
        <pre>[1, 2, 3, null, 5]  ->  ["1->2->5", "1->3"]
[1]                 ->  ["1"]</pre>
        <p>Kad je koren jedini čvor, on je i list, pa je put samo njegov broj, bez strelice.</p>`],
      ["Šta je novo u odnosu na niz brojeva", `
        <p>U zadatku <a href="../leetcode_0113_path_sum_2/index.html">Path Sum II</a> je put bio niz brojeva, pa jedan čvor zauzima jedno mesto. U tekstu zauzima od jednog do šest znakova: strelica, možda minus, i cifre. Zato pri povratku nije dovoljno skinuti poslednji element, nego treba znati <b>koliko</b> skinuti.</p>`],
      ["Gde se troši vreme", `
        <p>Sam obilazak je jeftin. Košta pravljenje teksta: pretvaranje brojeva u cifre, zauzimanje memorije i prepisivanje onoga što je već jednom napisano. Rešenja se razlikuju samo po tome.</p>`],
      ["Zamke", `
        <ul><li><b>Čvor sa jednim detetom nije list.</b> Vidi ${concept("put-od-korena-do-lista", "Put od korena do lista")}.</li>
        <li><b>Strelica na početku ili na kraju.</b> Ide samo između dva broja, pa ispred korena ne sme da stoji.</li>
        <li><b>Minus iza strelice.</b> ${code("1->-2")} izgleda čudno, ali je ispravno.</li></ul>`],
      ["Šta zadatak garantuje", `
        <ul><li>Stablo ima od 1 do 100 čvorova.</li>
        <li>Vrednosti su od −100 do 100.</li>
        <li>Putevi smeju da se vrate bilo kojim redosledom.</li></ul>
        <p>Najduži mogući tekst je zato lanac od 100 čvorova sa vrednošću −100: 100 · 4 + 99 · 2 = 598 znakova.</p>`],
    ],
  };

  // ---------- 1. kopija ----------
  const copies = {
    id: "kopije", tab: "1. Kopija teksta", name: "Kopija teksta", file: "text_copies", technique: ["Root-to-leaf path"], title: "Svako dete dobije svoj tekst", height: HEIGHT,
    time: "O(n · h)", space: "O(h²)",
    lead: "Svaki poziv ima sopstveni tekst celog puta. Za svako dete se napravi nov: sve odozgo, strelica i broj deteta.",
    pro: "Najkraći kod, i pri povratku nema šta da se popravlja", con: "Isti početak se prepisuje za svaki čvor ispod njega",
    why: [["Prednost", "Tekst na listu je već gotov i ide pravo u rezultat."], ["Mana", "Za svaki čvor se zauzima nova memorija, i za one koji nisu listovi."]],
    frames({ root }) {
      const f = [], found = [], open = [], seen = [], COPY = 'visit(&child, format!("{path}->{}", child.val), paths);', PUSH = "paths.push(path);", start = "visit(&root, root.val.to_string(), &mut paths);";
      let written = 0, saidCopy = false, saidLeaf = false, copied = 0;
      const snap = (o) => f.push({ written, found: [...found], wait: [...open], seen: [...seen], ...o });
      snap({ text: "", old: 0, hl: ["let mut paths = Vec::new();"], say: "Rezultat je prazan. Prvi tekst će dobiti koren." });
      const go = (n, above) => {
        const text = above ? `${above}->${n.val}` : String(n.val), leaf = isLeaf(n);
        written += text.length;
        copied += above.length;
        open.push(n.id);
        if (leaf) found.push(text);
        snap({ at: n.id, text, old: above.length, fresh: leaf ? found.length - 1 : -1, hit: leaf ? [...open] : [], hl: [above ? COPY : start, ...(leaf ? [PUSH] : [])], say: `${above ? `Za ${n.val} se pravi nov tekst. ${signs(above.length)} se ${plural(above.length, "prepisuje", "prepisuju", "prepisuje")} od roditelja, a ${plural(text.length - above.length, "nov je", "nova su", "novih je")} samo ${text.length - above.length}.` : `Koren postaje tekst ${code(text)}.`}${above && !saidCopy ? " Roditeljev tekst ostaje netaknut, jer može da zatreba i drugom detetu." : ""}${leaf ? ` ${n.val} je list${saidLeaf ? ", i tekst ide u rezultat." : ", pa se tekst samo preda rezultatu. Nova kopija ne treba."}` : ""}` });
        if (above) saidCopy = true;
        if (leaf) saidLeaf = true;
        for (const k of kids(n)) go(k, text);
        open.pop(); seen.push(n.id);
      };
      go(root, "");
      snap({ text: "", old: 0, done: true, answer: found, hl: ["pub fn binary_tree_paths"], say: `${wrote(written)}. ${copied ? `Od toga je ${copied} samo prepisano iz teksta roditelja. ` : ""}${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`upisano znakova: ${f.written}`), ...drawTree(root, f), ...letters(333, f.text ? `path, tekst samo ovog poziva: ${signs(f.text.length)}` : "path", f.text, (i) => (i < f.old ? "compare" : "active")), ...results(402, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Kad naniže putuje broj, svako dete dobije svoju kopiju, i drugo dete zatekne isto ono što je zateklo prvo. Ovde se isto radi sa celim tekstom. Kod je kratak baš zato što niko nikome ne menja podatke.</p>`],
      ["Zašto je tačno", `
        <p>Tekst na ulasku je put do tog čvora. Za koren je to njegov broj. Ako važi za roditelja, dodavanjem strelice i broja važi i za dete. Na listu je zato baš ono što treba vratiti.</p>`],
      ["Šta košta", `
        <p>Čvor na dubini d dobije tekst sa svih d brojeva iznad sebe. Kod lanca od 100 čvorova sa vrednošću −100 je konačan tekst dug 598 znakova, a zajedno se upiše 4 + 10 + 16 + … + 598 = 30.100. Traži se jedan put, a pravi se sto tekstova.</p>
        <p>Uz to svaki ${code("format!")} zauzima novu memoriju, a kod malog stabla je i to primetan deo vremena.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · h)</b>: za svaki čvor najviše cela visina. Dužina jednog broja je ograničena na četiri znaka, pa se ne računa. <b>Memorija, O(h²)</b>: dok se radi na dnu, žive su kopije svih predaka.</p>`],
      ["Kada je dovoljno dobro", `
        <p>Za plitko stablo i nekoliko desetina čvorova, i kad se svaka grana obrađuje nezavisno od drugih, na primer u drugoj niti.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code('format!("{path}->{}", child.val)')} čita roditeljev tekst i pravi nov. Vidi ${concept("format", "format!")}.</li>
        <li>${code("path: String")} se predaje u vlasništvo, pa na listu ${code("paths.push(path)")} samo premesti tekst, bez kopiranja znakova.</li>
        <li>Zbog toga iza mora ${code("return")}: posle predaje ${code("path")} više ne postoji, i prevodilac bi odbio petlju koja ga čita.</li></ul>`],
    ],
  };

  // ---------- 2. brojevi do lista ----------
  const joinScene = {
    id: "brojevi", tab: "2. Brojevi do lista", name: "Brojevi do lista", file: "join_values", technique: ["Backtracking", "Root-to-leaf path"], title: "Tekst nastaje tek na kraju puta", height: HEIGHT,
    time: "O(n + h · K)", space: "O(h)",
    lead: "Zajednički niz brojeva prati put: na ulasku se broj doda, na izlasku skine. Tek na listu se od niza napravi tekst.",
    pro: "Povratak je običan pop, a oblik teksta se bira na jednom mestu", con: "Isti broj se pretvara u cifre za svaki list ispod sebe",
    why: [["Prednost", "Ako zatreba drugačiji znak između brojeva, menja se samo red sa join."], ["Mana", "Za svaki broj na putu nastaje mali tekst, pa se svi zajedno još jednom prepisuju."]],
    frames({ root }) {
      const f = [], found = [], path = [], seen = [], ADD = "path.push(node.val);", PARTS = "let parts: Vec<String> = path.iter().map(i32::to_string).collect();", JOIN = 'paths.push(parts.join("->"));';
      let written = 0, turned = 0, saidPop = false, saidLeaf = false;
      const snap = (o) => f.push({ written, found: [...found], path: [...path], wait: ids(path), seen: [...seen], ...o });
      snap({ hl: ["visit(&root.borrow(), &mut Vec::new(), &mut paths);"], say: "Put je prazan niz brojeva. Dok se silazi, nijedan znak se ne piše." });
      const go = (n) => {
        path.push(n);
        const leaf = isLeaf(n), text = joined(path);
        if (leaf) { found.push(text); written += text.length + path.reduce((s, x) => s + String(x.val).length, 0); turned += path.length; }
        snap({ at: n.id, fresh: leaf ? found.length - 1 : -1, hit: leaf ? ids(path) : [], hl: leaf ? [ADD, PARTS, JOIN] : [ADD], say: leaf ? `${n.val} je list. Sada se ${path.length === 1 ? "broj pretvara u cifre" : `${path.length === 2 ? "oba broja pretvaraju u cifre i spajaju" : path.length < 5 ? `sva ${path.length} broja pretvaraju u cifre i spajaju` : `svih ${path.length} brojeva pretvara u cifre i spaja`} strelicama`}: ${code(text)}.${saidLeaf && path.length > 1 ? ` ${root.val} se pretvara ponovo, iako se nije promenio.` : ""}` : `Broj ${n.val} se dodaje na put.` });
        if (leaf) saidLeaf = true;
        for (const k of kids(n)) go(k);
        path.pop(); seen.push(n.id);
        snap({ at: n.id, left: true, hl: ["path.pop();"], say: `${n.val} je gotov i skida se.${saidPop ? "" : " Jedan čvor je jedan broj u nizu, ma koliko cifara imao, pa je jedno skidanje uvek dovoljno."}` });
        saidPop = true;
      };
      go(root);
      snap({ done: true, answer: found, hl: ["pub fn binary_tree_paths"], say: `Čvorova ima ${tree.inorder(root).length}, a pretvaranja u cifre je bilo ${turned}. ${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`upisano znakova: ${f.written}`), ...drawTree(root, f), ...values(333, f.path.length ? "path, niz brojeva zajednički za sve pozive" : "path je prazan", f.path), ...results(402, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Ovo je ${concept("vracanje-unazad", "vraćanje unazad")} iz zadatka <a href="../leetcode_0113_path_sum_2/index.html#vracanje">Path Sum II</a>, bez ijedne izmene u obilasku. Podaci i njihov prikaz su razdvojeni: naniže putuju brojevi, a tekst je samo oblik u kom se rezultat predaje.</p>`],
      ["Zašto je tačno", `
        <p>Kad se poziv završi, niz je isti kao kad je počeo: jedno dodavanje i jedno skidanje, a deca između ostave niz kakav su zatekla. Zato je na listu u nizu tačno put od korena do njega.</p>`],
      ["Šta košta", `
        <p>Koren je na putu do svakog lista, pa se njegov broj pretvara u cifre onoliko puta koliko ima listova. Svaki put se zauzme i mali tekst za svaki broj, pa niz tih tekstova, pa konačan tekst. Kad listova ima mnogo, to pojede uštedu od preskočenih kopija.</p>
        <p>Kad je put samo jedan, svaki broj se pretvori jednom, i tada je ovo mnogo brže od kopiranja.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h · K)</b>, gde je K broj listova: obilazak, i za svaki list ceo put. To je isti red kao i dužina izlaza. <b>Memorija, O(h)</b> bez rezultata.</p>`],
      ["Kada je ovo bolji izbor", `
        <p>Kad se brojevi sa puta koriste i za nešto drugo osim ispisa, kad treba više različitih oblika teksta, ili kad se u tekst pretvara samo mali deo puteva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("map(i32::to_string)")} prosledi samu metodu umesto zatvorenja. Radi jer ${code("iter()")} daje ${code("&i32")}, a baš to metoda prima.</li>
        <li>${code('parts.join("->")')} unapred izračuna ukupnu dužinu i zauzme je odjednom. Vidi ${concept("join-i-concat", "join i concat")}.</li>
        <li>Niz brojeva ne može direktno: ${code("join")} sa tekstom između radi samo nad tekstovima.</li></ul>`],
    ],
  };

  // ---------- 3. zajednički tekst ----------
  const shared = {
    id: "zajednicki", tab: "3. Zajednički tekst", name: "Zajednički tekst", file: "shared_text", best: true, technique: ["Backtracking", "Root-to-leaf path"], title: "Dopiši, siđi, skrati na staru dužinu", height: HEIGHT,
    time: "O(n + h · K)", space: "O(h)",
    lead: "Postoji samo jedan tekst. Svaki čvor zapamti njegovu dužinu, dopiše sebe, pusti decu, i na kraju skrati tekst na zapamćenu dužinu.",
    pro: "Svaki broj se pretvara u cifre tačno jednom, a kopira se samo gotov put", con: "Skraćivanje mora da se izvrši na svakom izlasku, i kod lista",
    why: [["Zašto je izabrano", "Najbolja složenost i po vremenu i po memoriji, i najbrže čim stablo nije sasvim malo."], ["Ključ", "Pamti se dužina pre dopisivanja, pa nije važno koliko je znakova dodato."]],
    frames({ root }) {
      const f = [], found = [], open = [], seen = [], LEN = "let before = text.len();", ARROW = 'text.push_str("->");', NUM = "text.push_str(&node.val.to_string());", PUSH = "paths.push(text.clone());", CUT = "text.truncate(before);";
      let written = 0, saidCut = false, saidLeaf = false, saidMany = false;
      const snap = (o) => f.push({ written, found: [...found], wait: [...open], seen: [...seen], ...o });
      snap({ text: "", keep: 0, old: 0, hl: ["visit(&root.borrow(), &mut String::new(), &mut paths);"], say: "Postoji jedan prazan tekst, i svi pozivi će pisati u njega." });
      const go = (n, above) => {
        const text = above ? `${above}->${n.val}` : String(n.val), leaf = isLeaf(n), added = text.length - above.length;
        written += added + (leaf ? text.length : 0);
        open.push(n.id);
        if (leaf) found.push(text);
        snap({ at: n.id, text, keep: text.length, old: above.length, before: above.length, fresh: leaf ? found.length - 1 : -1, hit: leaf ? [...open] : [], hl: [LEN, ...(above ? [ARROW] : []), NUM, ...(leaf ? [PUSH] : [])], say: `${above ? `Čvor ${n.val} zapamti dužinu ${above.length}, pa dopiše ${signs(added)}: ${code(`->${n.val}`)}. Ništa od ranije se ne prepisuje.` : `Koren zapamti dužinu 0 i upiše ${code(text)}. Strelice nema, jer ispred njega nema ničega.`}${leaf ? ` To je list, pa u rezultat ide <b>kopija</b> teksta${saidLeaf ? "." : ", jer će se ovaj odmah dalje menjati."}` : ""}` });
        if (leaf) saidLeaf = true;
        for (const k of kids(n)) go(k, text);
        open.pop(); seen.push(n.id);
        const many = added !== 1 && above && !saidMany;
        snap({ at: n.id, text, keep: above.length, old: above.length, before: above.length, hl: [CUT], say: `${n.val} je gotov, pa se tekst skraćuje na ${above.length}. ${above ? `Ostaje ${code(above)}.` : "Opet je prazan, kao na početku."}${many ? ` ${added === 3 ? "Otpala su 3 znaka" : `Odjednom ${plural(added, "je otpao", "su otpala", "je otpalo")} ${signs(added)}`}, a nije trebalo ni znati koliko ih je.` : ""}${saidCut ? "" : " Znakovi se ne brišu jedan po jedan, nego se samo dužina postavi na staru."}` });
        saidCut = true;
        if (many) saidMany = true;
      };
      go(root, "");
      snap({ text: "", keep: 0, old: 0, done: true, answer: found, hl: ["pub fn binary_tree_paths"], say: `${wrote(written)}, zajedno sa kopijama u rezultatu. Svaki broj je pretvoren u cifre tačno jednom. ${verdict(found)}` });
      return f;
    },
    draw: (f, { root }) => [counter(`upisano znakova: ${f.written}`), ...drawTree(root, f), ...letters(333, f.text ? (f.keep < f.text.length ? `text se skraćuje na before = ${f.before}` : `text, jedan za sve pozive; before = ${f.before}`) : "text je prazan", f.text, (i) => (i >= f.keep ? "ghost" : i < f.old ? "seen" : "active")), ...results(402, f.found, f.fresh)],
    article: [
      ["Ideja", `
        <p>Pozivi se otvaraju i zatvaraju istim redom kojim čvorovi ulaze na put i silaze sa njega. Zato je dovoljan jedan tekst za sve. Razlika od niza brojeva je što čvor ne zauzima uvek isto mesta, pa se umesto broja dodatih znakova pamti <b>dužina pre dodavanja</b>.</p>
        <p>Svaki poziv tu dužinu drži u svojoj promenljivoj ${code("before")}. Skup tih promenljivih je, u stvari, stek dužina, samo što ga vodi sama rekurzija.</p>`],
      ["Zašto je tačno", `
        <p>Tvrdnja: kad se poziv završi, tekst je isti kao kad je počeo. Deca, po istoj tvrdnji, ostave tekst kakav su zatekla, dakle put do ovog čvora. ${code("truncate(before)")} zatim skine ono što je čvor sam dodao. Kod lista dece nema, pa važi odmah.</p>
        <p>Posledica je da na listu u tekstu stoji baš put od korena do njega.</p>`],
      ["Zašto ne brojati cifre", `
        <p>Moglo bi i unazad: izračunaj koliko cifara broj ima, dodaj jedan za minus i dva za strelicu, pa toliko puta ${code("pop")}. Za nulu i za negativne brojeve se lako pogreši, a koren nema strelicu. Zapamćena dužina pokriva sve to bez ijednog posebnog slučaja, i radi i kad umesto brojeva stoje imena.</p>`],
      ["Gde se najčešće pogreši", `
        <ul><li><b>Izlazak pre skraćivanja.</b> ${code("return")} odmah posle upisa lista ostavi njegov broj u tekstu, i sledeći put ga ima u sredini.</li>
        <li><b>Dužina uzeta prekasno.</b> Ako se ${code("before")} pročita posle strelice, ona ostane, i sledeće dete dobije dve.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(n + h · K).</b> Dopisivanje je zajedno O(n), jer svaki čvor piše samo sebe. Kopija na svakom od K listova je duga koliko i put, a to je i dužina izlaza, pa manje ne može.</p>
        <p><b>Memorija, O(h)</b> bez rezultata: jedan tekst, najviše 598 znakova, i otvoreni pozivi.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("truncate", "truncate")} samo smanji dužinu. Zauzeta memorija ostaje, pa sledeća grana piše po istom mestu bez novog zahteva.</li>
        <li>${code("text.clone()")} zauzme tačno onoliko koliko je tekst dug, a ne koliko zajednički bafer ima mesta.</li>
        <li>${code("push_str(&node.val.to_string())")} za svaki broj napravi mali privremeni tekst. ${code('write!(text, "{}", node.val)')} to izbegava, ali je u merenju ipak bio nešto sporiji. Vidi ${concept("format", "format!")}.</li>
        <li>${code("visit(&child.borrow(), text, paths)")}: čvor je pozajmljen dok traje poziv, a tekst se prosleđuje bez novog ${code("&mut")}, jer već jeste takva veza.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 257, title: "Binary Tree Paths", difficulty: "Lako", url: "https://leetcode.com/problems/binary-tree-paths/",
    meta: {
      date: "2026-12-22",
      card: "stablo",
      summary: "Svi putevi od korena do lista, svaki kao tekst sa strelicama između vrednosti.",
      topics: ["Binary tree", "Recursion", "Strings"],
      techniques: ["Backtracking", "Depth-first search", "Recursion", "Root-to-leaf path"],
      structures: ["Binary tree", "String", "Vec"],
      rust: ["borrow and borrow_mut", "clone", "format!", "if let", "join and concat", "push and pop", "Rc and RefCell", "truncate"],
    },
    input: {
      fields: [{ id: "t", label: "stablo, po nivoima", size: 40 }],
      presets: [
        { label: "Brojevi različite dužine", values: { t: "5, -12, 8, 4, 100, null, 7, null, -3" } },
        { label: "LeetCode 1", values: { t: "1, 2, 3, null, 5" } },
        { label: "LeetCode 2: samo koren", values: { t: "1" } },
        { label: "Najduži tekst na slici", values: { t: "-100, -100, null, -100, null, -100, null, -100" } },
        { label: "Zajednički dugačak početak", values: { t: "10, 20, null, 30, null, 40, 50, 1, 2, 3, 4" } },
        { label: "Isti putevi", values: { t: "0, 0, 0" } },
        { label: "Puno stablo", values: { t: "1, 2, 3, 4, 5, 6, 7" } },
      ],
      parse(q) {
        let root;
        try { root = tree.parse(q.t.replace(/−/g, "-")); } catch (e) { throw new Error(`stablo: ${e.message}.`); }
        const all = tree.inorder(root);
        if (!all.length) throw new Error("stablo: potreban je bar jedan čvor.");
        if (all.length > MAX_NODES) throw new Error(`stablo: za prikaz treba najviše ${MAX_NODES} čvorova.`);
        if (height(root) > MAX_LEVELS) throw new Error(`stablo: za prikaz treba najviše ${MAX_LEVELS} nivoa.`);
        if (all.some((n) => Math.abs(n.val) > 100)) throw new Error("stablo: vrednosti su od −100 do 100.");
        return { root };
      },
      random(rnd) {
        const r = (n) => Math.floor(rnd() * n), top = [1, 9, 100][r(3)], skip = rnd() * 0.5;
        let room = r(MAX_NODES);
        const make = (depth) => ({ val: r(2 * top + 1) - top, depth }), root = make(1), waiting = [root];
        for (const n of waiting) for (const side of ["left", "right"]) if (room > 0 && n.depth < MAX_LEVELS && rnd() >= skip) { room--; waiting.push(n[side] = make(n.depth + 1)); }
        return { root: tree.parse(tree.format(root)) };
      },
      /** Nezavisno od scena: od svakog čvora bez dece se ide ka korenu; redosled puteva nije bitan. */
      valid({ root }, ans) {
        const up = new Map([[root, null]]), want = [];
        for (const n of up.keys()) for (const k of [n.left, n.right]) if (k) up.set(k, n);
        for (const n of up.keys()) if (!n.left && !n.right) { let t = `${n.val}`; for (let x = up.get(n); x; x = up.get(x)) t = `${x.val}->${t}`; want.push(t); }
        return want.length === ans.length && want.sort().join(";") === [...ans].sort().join(";");
      },
    },
    scenes: [task, copies, joinScene, shared],
    compare: {
      nLabel: "broj čvorova", race: [3, 10, 30, 100],
      layouts: [["random", "nasumično"], ["balanced", "podeljeno popola"], ["chain", "lanac"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, i svaki poziv dobija drugo stablo, sa vrednostima od −100 do 100. Pravljenje rezultata se meri, a njegovo oslobađanje i pravljenje stabla ne. Zadatak dozvoljava do 100 čvorova.",
      verdictTitle: "Izabrano: zajednički tekst",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const N = 100, r = at("random", N), c = at("chain", N), s = at("random", 3);
        const names = { text_copies: "kopija teksta", join_values: "brojevi do lista" }, kinds = { random: "nasumično", balanced: "podeljeno popola", chain: "lanac" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((o) => Object.keys(names).filter((k) => o[k] < o.shared_text * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(o.n)}: ${t(o[k])} prema ${t(o.shared_text)}`)));
        return `<p>Najbolja složenost, i svaki broj se pretvara u tekst samo jednom. Za ${num(N)} čvorova nasumičnog stabla treba mu ${t(r.shared_text)}.</p>
        <ul><li><b>Zašto ne kopija teksta:</b> pravi nov tekst za svaki čvor. Za ${num(N)} čvorova je odnos ${x(r.text_copies, r.shared_text)} na nasumičnom stablu i ${x(c.text_copies, c.shared_text)} kod lanca, gde se traži jedan put, a napravi ih se sto.</li>
        <li><b>Zašto ne brojevi do lista:</b> složenost je ista, ali se isti broj pretvara u cifre za svaki list ispod sebe. Odnos je ${x(r.join_values, r.shared_text)} na nasumičnom stablu, a ${x(c.join_values, c.shared_text)} kod lanca, gde je list samo jedan.</li>
        <li><b>Kad je stablo malo, razlika je mala:</b> za 3 čvora su vremena ${t(s.text_copies)}, ${t(s.join_values)} i ${t(s.shared_text)}, redom kao na stranici.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `za više od 3 % ovde: ${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije više od 3 % sporije od drugih."}</li>
        <li><b>Isti postupak drugačije napisan:</b> bez rekurzije, sa stekom, ${t(r.length_stack)}. Sa ${code("write!")} umesto ${code("to_string")}, ${t(r.write_macro)}. Izabrano ${t(r.shared_text)}.</li></ul>`;
      },
      article: [
        ["Šta se piše više puta", `
          <table><thead><tr><th>rešenje</th><th>pretvaranja u cifre</th><th>prepisivanja početka puta</th><th>pri povratku</th></tr></thead><tbody>
          <tr><td>kopija teksta</td><td>jedno po čvoru</td><td>za svaki čvor</td><td>ništa</td></tr>
          <tr><td>brojevi do lista</td><td>jedno po čvoru i listu ispod njega</td><td>za svaki list</td><td>skine se jedan broj</td></tr>
          <tr><td>zajednički tekst</td><td>jedno po čvoru</td><td>za svaki list</td><td>dužina se vrati na staru</td></tr></tbody></table>
          <p>Prepisivanje za svaki list ne može da se izbegne, jer rezultat traži poseban tekst za svaki. Sve ostalo može.</p>`],
        ["Pravilo za zajednički bafer", `
          <p>Zapamti dužinu, dopiši, pozovi, skrati. Isti oblik važi kad god se tekst gradi po granama, a delovi nisu iste dužine:</p>
          <ul><li>pune putanje fajlova pri obilasku foldera;</li>
          <li>ključevi oblika ${code("korisnik.adresa.grad")} pri obilasku ugnježdenog JSON-a;</li>
          <li>uvlačenje pri ispisu hijerarhije.</li></ul>
          <p>Za podatke gde je svaki korak jedan element dovoljan je ${concept("push-i-pop", "push i pop")}.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Mnogo puteva, ili dug zajednički početak:</b> zajednički tekst.</li>
          <li><b>Put treba i kao podatak, a ne samo kao tekst:</b> brojevi do lista.</li>
          <li><b>Malo stablo, i kod koji mora da bude što kraći:</b> kopija teksta.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Stek umesto rekurzije.</b> Uz svaki čvor na steku stoji dužina teksta njegovog roditelja, i ${code("truncate")} se zove pre upisa, a ne posle. Ista ideja je opisana kod <a href="../leetcode_0113_path_sum_2/index.html#dubina">steka sa dubinom</a>. Potrebna je tek kad dubina nije ograničena, a ovde je najviše 100.</li>
          <li><b>Obilazak po nivoima</b> sa tekstom uz svaki čvor u redu. To je kopija teksta sa drugim redosledom, i u memoriji istovremeno drži tekstove celog nivoa.</li>
          <li><b>Deca vraćaju spiskove, a roditelj se dopiše ispred.</b> Dopisivanje na početak pomera ceo tekst, i to za svaki list na svakom nivou. Testovi ga koriste kao uzor, jer sa rešenjima nema ništa zajedničko.</li></ul>`],
      ],
    },
  });
})();
