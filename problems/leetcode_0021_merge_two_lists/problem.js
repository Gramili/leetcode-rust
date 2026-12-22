// Merge Two Sorted Lists: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 44, CH = 40, STEP = 64, X0 = 38, MAX = 5;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? few : many);
  const nodes = (n) => `${n} ${plural(n, "čvor", "čvora", "čvorova")}`;
  const arrows = (d) => (d.length ? `<code>${d.join(" → ")}</code>` : "prazna lista");

  // Čvor se kroz kadrove prepoznaje po poreklu: a0 je prvi iz prve liste, b2 treći iz druge.
  const ids = (name, v) => v.map((_, i) => name + i);
  const val = (input, id) => input[id[0]][+id.slice(1)];
  const values = (input, list) => list.map((id) => val(input, id));
  /** Redosled čvorova u rezultatu; kod jednakih vrednosti prvo iz prve liste. */
  function merged(input) {
    const a = ids("a", input.a), b = ids("b", input.b), out = [];
    while (a.length && b.length) out.push((val(input, a[0]) <= val(input, b[0]) ? a : b).shift());
    return [...out, ...a, ...b];
  }

  const X = (c) => X0 + c * STEP, mid = (c) => X(c) + CW / 2;
  const label = (key, y, text) => mark.text(key, 14, y, text, { cls: "label", size: 15 });
  const counter = (text) => mark.text("count", W / 2, 26, text, { anchor: "middle", cls: "label", size: 15 });
  const formula = (y, text) => (text ? [mark.text("formula", W / 2, y, text, { anchor: "middle", cls: "strong", size: 18 })] : []);

  /** Niz čvorova u jednom redu, od kolone start. Strelice i kraj liste su po želji. */
  function chain(name, input, list, y, { start = 0, state = () => "idle", link = () => true, none = true, sub } = {}) {
    const m = [];
    list.forEach((id, i) => {
      const c = start + i, t = String(val(input, id));
      m.push(mark.cell(id, X(c), y, CW, CH, t, { size: t.length > 3 ? 15 : 18, state: state(id, i), sub: sub?.(id, i) }));
      if (link(id, i) && (none || i + 1 < list.length)) m.push(mark.link("l" + id, X(c) + CW + 2, y + CH / 2, X(c + 1) - 3, y + CH / 2, { arrow: true }));
    });
    if (none) m.push(mark.cell("none" + name, X(start + list.length), y + 5, CW, CH - 10, "None", { size: 13, state: state(null, list.length) === "active" ? "active" : "ghost" }));
    return m;
  }

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Šta se traži", height: 330,
    lead: "Date su dve povezane liste, obe već uređene od manjeg ka većem. Poveži njihove čvorove u jednu uređenu listu i vrati njen početak.",
    frames(input) {
      const { a, b } = input, out = values(input, merged(input)), f = [];
      f.push({ say: `Prva lista je ${arrows(a)}, a druga ${arrows(b)}. Svaka je već uređena. Rezultat treba da sadrži sve čvorove iz obe, opet po redu.` });
      if (a.length && b.length) {
        f.push({ heads: true, text: `najmanji je ${Math.min(a[0], b[0])}`, say: `Najmanji broj od svih može da bude samo na jednom od dva mesta: na početku prve ili na početku druge liste. Sve ostalo stoji iza nečeg manjeg ili jednakog. Dovoljno je dakle uporediti ${a[0]} i ${b[0]}, a ne svih ${a.length + b.length}.` });
        f.push({ heads: true, again: true, text: "uzmi manji, pa ponovi", say: "Kad se taj čvor skloni, ostaju opet dve uređene liste, samo kraće. Isto pitanje se postavi ponovo, i tako dok se jedna ne isprazni." });
      } else f.push({ say: a.length || b.length ? "Jedna lista je prazna, pa je odgovor druga, cela. Zadatak dozvoljava prazne liste, i to je prvo mesto na kom program može da se prekine ako prvi čvor uzme bez provere." : "Obe liste su prazne. Odgovor je tada prazna lista, <code>None</code>." });
      f.push({ done: true, answer: out, say: `Rezultat je ${arrows(out)}. To su <b>isti čvorovi</b>, samo drugačije povezani: menjaju se polja <code>next</code>, a nov čvor se ne pravi nijedan.` });
      return f;
    },
    draw(f, input) {
      const a = ids("a", input.a), b = ids("b", input.b);
      if (f.done) return [counter("rezultat"), ...chain("a", input, merged(input), 130, { state: () => "found" })];
      const s = (_, i) => (f.heads && i === 0 ? "compare" : f.again ? "dim" : "idle");
      return [label("la", 62, "list1"), ...chain("a", input, a, 74, { state: s }), label("lb", 168, "list2"), ...chain("b", input, b, 180, { state: s }), ...formula(290, f.text)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Na stolu su dve gomile karata, svaka uređena tako da je najmanja gore. Treba napraviti jednu uređenu gomilu. Niko ne bi pomešao obe i krenuo iz početka. Pogledaju se dve gornje karte, uzme se manja i stavi na novu gomilu, i tako do kraja.</p>
        <p>Primeri sa LeetCode-a:</p>
        <pre>1 → 2 → 4  i  1 → 3 → 4   ->  1 → 1 → 2 → 3 → 4 → 4
prazna     i  prazna      ->  prazna
prazna     i  0           ->  0</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li><b>Svaka lista ima od 0 do 50 čvorova.</b> Obe smeju da budu prazne.</li>
        <li><b>Obe su uređene neopadajuće.</b> To znači od manjeg ka većem, ali jednake vrednosti smeju da se ponavljaju, i unutar jedne liste i između njih.</li>
        <li><b>Vrednosti su od −100 do 100.</b></li></ul>`],
      ["Zašto uređenost toliko vredi", `
        <p>Kad bi liste bile izmešane, za najmanji broj bi trebalo pogledati sve čvorove. Ovako su kandidata uvek samo dva. Svako poređenje zato zauvek smesti jedan čvor, i ukupno ih je manje nego čvorova.</p>
        <p>Isti postupak radi i nad nizovima. Deo je sortiranja spajanjem i mnogih drugih zadataka, pa ima svoju stranicu: <a href="../../concepts/spajanje-sortiranih-nizova.html">Spajanje sortiranih nizova</a>.</p>`],
      ["Gde se najčešće greši", `
        <ul><li><b>Prazna lista.</b> Nema prvi čvor, pa nema ni šta da se poredi.</li>
        <li><b>Zaboravljen ostatak.</b> Kad se jedna lista isprazni, u drugoj obično još ima čvorova. I oni idu u rezultat.</li>
        <li><b>Jednake vrednosti.</b> Nijedna ne sme da nestane. Ako su oba početka 2, u rezultatu moraju da budu dve dvojke.</li></ul>`],
    ],
  };

  // ---------- 1. sortiranje ----------
  const sorting = {
    id: "sortiranje", tab: "1. Sortiranje", name: "Sortiranje čvorova", file: "sort_nodes", title: "Skupi sve čvorove, pa ih sortiraj", height: 350,
    time: "O((m + n) log(m + n))", space: "O(m + n)",
    lead: "Uređenost ulaza se zanemari. Svi čvorovi se prebace u niz, niz se sortira, pa se čvorovi ponovo povežu.",
    pro: "Nema razmišljanja o dve liste, i isti kod radi za ma koliko njih", con: "Baca ono što je zadatak poklonio: da su liste već uređene",
    why: [["Prednost", "Teško je pogrešiti, pa je dobro za proveru drugih rešenja."], ["Mana", "Dodatni niz i sortiranje nečega što je već skoro sortirano."]],
    frames(input) {
      const a = ids("a", input.a), b = ids("b", input.b), all = [...a, ...b], sorted = merged(input), n = all.length, f = [];
      const base = { left: { a, b }, row: [] };
      f.push({ ...base, hl: ["let mut nodes = Vec::new();"], say: "Pravi se prazan niz. U njega će ući sami čvorovi, odnosno njihove adrese, a ne kopije brojeva." });
      for (const [name, list] of [["prve", a], ["druge", b]]) {
        const before = f.at(-1);
        if (!list.length) { f.push({ ...before, hl: ["list = node.next.take();"], say: `U ${name === "prve" ? "prvoj" : "drugoj"} listi nema čvorova, pa se petlja ne izvrši nijednom. Prazna lista ne traži posebnu proveru.` }); continue; }
        f.push({ left: { ...before.left, [list[0][0]]: [] }, row: [...before.row, ...list], fresh: list[0][0], hl: ["list = node.next.take();", "nodes.push(node);"], say: name === "prve" ? `Čvorovi ${name} liste se otkače jedan po jedan. <code>take</code> izvadi ostatak liste iz čvora, pa čvor u nizu više ne drži ništa iza sebe.` : `Iza njih u niz ulaze i čvorovi ${name} liste. Niz sada ima dva uređena dela, jedan iza drugog.` });
      }
      f.push({ left: { a: [], b: [] }, row: sorted, sorted: true, hl: ["nodes.sort_by_key(|node| node.val);"], say: n ? `Sortiranje sada sve uredi po vrednosti. <code>sort_by_key</code> je <b>stabilno</b>: čvorovi sa istom vrednošću zadrže međusobni redosled, pa su prvo oni iz prve liste.` : "Niz je prazan, pa sortiranje nema šta da radi." });
      for (let i = n - 1; i >= 0; i--) f.push({ left: { a: [], b: [] }, row: sorted, sorted: true, built: i, hl: ["node.next = head;", "head = Some(node);"], say: i === n - 1 ? `Povezuje se od poslednjeg. <code>pop</code> daje ${val(input, sorted[i])}, i iza njega je kraj liste.` : i === 0 ? `Poslednji izlazi ${val(input, sorted[0])} i postaje početak liste.` : `Čvor ${val(input, sorted[i])} pokazuje na već sastavljen deo.` });
      const out = values(input, sorted);
      f.push({ left: { a: [], b: [] }, row: sorted, sorted: true, built: 0, done: true, answer: out, hl: ["while let Some(mut node) = nodes.pop()"], say: `Niz je prazan, i vraća se ${arrows(out)}.${n > 2 ? " Rezultat je tačan, ali sortiranje nigde nije pitalo da li je ulaz možda već uređen." : ""}` });
      return f;
    },
    draw(f, input) {
      const m = [label("la", 52, "list1"), label("lb", 132, "list2"), label("lr", 232, f.built != null ? "rezultat" : f.sorted ? "nodes, sortirano" : "nodes")];
      m.push(...chain("a", input, f.left.a, 62), ...chain("b", input, f.left.b, 142));
      const linked = (i) => f.built != null && i >= f.built;
      m.push(...chain("r", input, f.row, 244, { none: f.built != null, link: (_, i) => linked(i), sub: f.built == null ? (_, i) => i : null, state: (id, i) => (f.done || linked(i) ? "found" : id && (f.fresh === id[0]) ? "active" : f.sorted && f.built == null ? "compare" : "seen") }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Ako se ne zna ništa pametnije, uvek može ovako: sve na jednu gomilu, pa sortiraj. Zadatak se tako svede na nešto što biblioteka već ume. Isti kod bi radio i kad liste uopšte ne bi bile uređene.</p>`],
      ["Zašto je tačno", `
        <p>Niz sadrži sve čvorove iz obe liste i nijedan drugi. Sortiranje ih samo ispremešta. Povezivanje od poslednjeg ka prvom daje svakom čvoru vezu ka onom koji je u nizu odmah iza njega, pa je redosled u listi isti kao u nizu.</p>`],
      ["Šta se ovde baca", `
        <p>Opšte sortiranje mora da računa na bilo kakav redosled, i zato traži oko (m + n) · log(m + n) poređenja. Za dve liste od po 50 čvorova to je red veličine nekoliko stotina. Spajanje istih lista traži najviše 99.</p>
        <p>Zanimljivo je da biblioteka to delimično ispravi sama. Metoda <code>sort_by_key</code> u Rustu traži u nizu delove koji su već uređeni, pa ih spaja. Kad su liste dovoljno duge, ona dakle iznutra radi baš ono što je trebalo uraditi i bez nje. Ostaje ipak cena niza i dva dodatna prolaza.</p>`],
      ["Složenost", `
        <p><b>Vreme, O((m + n) log(m + n))</b>, gde su m i n dužine lista. Otkačivanje i povezivanje su linearni, a najskuplje je sortiranje.</p>
        <p><b>Memorija, O(m + n)</b> za niz adresa. I samo sortiranje sme da zauzme pomoćni prostor.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>for mut list in [list1, list2]</code> prolazi kroz niz od dve liste i preuzima ih redom. Tako ista petlja služi za obe.</li>
        <li><code>sort_by_key(|node| node.val)</code> dobija referencu na čvor i vraća ono po čemu se poredi. Sami čvorovi se ne pomeraju u memoriji, menjaju se samo adrese u nizu.</li>
        <li><code>sort_unstable_by_key</code> bi dalo isti spisak brojeva, ali ne čuva redosled jednakih i ne koristi uređene delove.</li></ul>`],
    ],
  };

  // ---------- 2. rekurzija ----------
  const recursive = {
    id: "rekurzija", tab: "2. Rekurzija", name: "Rekurzija", file: "recursive", title: "Manji početak, pa sve ostalo spojeno", height: 400,
    time: "O(m + n)", space: "O(m + n)",
    lead: "Prvi čvor rezultata je manji od dva početka. Iza njega ide spoj svega što preostane, a to je isti zadatak sa jednim čvorom manje.",
    pro: "Kod je doslovan prevod definicije i skoro se sam napiše", con: "Za svaki čvor jedan poziv čeka na steku, pa dužina ima granicu",
    why: [["Prednost", "Tri slučaja i nijedna pomoćna promenljiva."], ["Mana", "Stek raste sa dužinom lista, a upis veze čeka povratak."]],
    frames(input) {
      const order = merged(input), a = ids("a", input.a), b = ids("b", input.b), f = [];
      let path = [];
      f.push({ a: [...a], b: [...b], path: [], hl: ["merge(list1, list2)"], say: "Funkcija <code>merge</code> dobija dve uređene liste i obećava da će vratiti jednu, takođe uređenu. Kako se obećanje ispunjava za kraće liste, za sada nije važno." });
      while (a.length && b.length) {
        const va = val(input, a[0]), vb = val(input, b[0]), first = va <= vb, id = first ? a[0] : b[0], shown = { a: [...a], b: [...b] };
        (first ? a : b).shift();
        const depth = path.length;
        f.push({ ...shown, path: [...path], cmp: true, text: `${va} ${first ? "≤" : ">"} ${vb}`, hl: ["if a.val <= b.val", first ? "a.next = merge(a.next.take(), Some(b));" : "b.next = merge(Some(a), b.next.take());"],
          say: depth === 0 ? `Porede se počeci, ${va} i ${vb}. ${first ? (va === vb ? "Jednaki su, pa se uzima onaj iz prve liste." : `Manji je ${va}.`) : `Manji je ${vb}, iz druge liste.`} On je sigurno prvi u rezultatu. Šta dolazi iza njega ne zna se dok se ostatak ne spoji, pa se poziva ista funkcija.`
            : va === vb ? `Oba početka su ${va}. Uslov je <code>&lt;=</code>, pa ide onaj iz prve liste, a drugi čeka sledeći poziv.` : `${first ? va : vb} je manji od ${first ? vb : va}, pa ide sledeći${first ? "" : ", iz druge liste"}. Opet se poziva <code>merge</code> za ostatak.` });
        path = [...path, id];
      }
      const rest = [...a, ...b], where = a.length ? "druga" : "prva";
      f.push({ a: [], b: [], path, rest, hl: ["(None, rest) | (rest, None) => rest"], say: `${path.length ? `Na steku je sada ${path.length} ${plural(path.length, "poziv koji čeka", "poziva koja čekaju", "poziva koji čekaju")}. ` : ""}${rest.length ? `Sada je ${where} lista prazna, pa nema šta da se poredi. Vraća se ostatak one druge, ${arrows(values(input, rest))}, ceo i bez ijednog novog koraka.` : "Obe liste su prazne, pa se vraća <code>None</code>."}` });
      for (let i = path.length - 1; i >= 0; i--) f.push({ a: [], b: [], path, rest, back: i, hl: [path[i][0] === "a" ? "a.next = merge(a.next.take(), Some(b));" : "b.next = merge(Some(a), b.next.take());"], say: i === path.length - 1 ? `Počinje povratak. Čvor ${val(input, path[i])} je čekao svoj ostatak, i sada ga dobija u polje <code>next</code>.` : i === 0 ? `I prvi poziv je dočekao odgovor: ${val(input, path[0])} pokazuje na sve ostalo.` : `Čvor ${val(input, path[i])} se povezuje sa već spojenim delom i vraća se dalje.` });
      const out = values(input, order);
      f.push({ a: [], b: [], path, rest, back: 0, done: true, answer: out, hl: ["merge(list1, list2)"], say: `Vraća se ${arrows(out)}.${path.length ? ` Čvorovi su izabrani pri silasku, a povezani pri povratku, od kraja ka početku.` : " Nije bio potreban nijedan dalji poziv."}` });
      return f;
    },
    draw(f, input) {
      const m = [counter(f.done ? "gotovo" : `poziva koji čekaju: ${f.back ?? f.path.length}`), label("la", 58, "list1"), label("lb", 142, "list2"), label("lr", 242, f.back != null || f.rest ? "rezultat, povezuje se od kraja" : "izabrani čvorovi koji čekaju svoj ostatak")];
      const s = (id, i) => (f.cmp && id && i === 0 ? "compare" : "idle");
      m.push(...chain("a", input, f.a, 68, { state: s }), ...chain("b", input, f.b, 152, { state: s }));
      const row = [...f.path, ...(f.rest ?? [])], from = f.back ?? f.path.length;
      m.push(...chain("r", input, row, 254, { none: !!f.rest, link: (_, i) => !!f.rest && i >= from, state: (id, i) => (f.done ? "found" : i === f.back ? "active" : i >= from ? "found" : "seen") }));
      return [...m, ...formula(360, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Spoj dve uređene liste može da se opiše jednom rečenicom: <b>manji od dva početka, a iza njega spoj svega ostalog</b>. Rečenica koristi pojam koji opisuje, i to je rekurzija. Svaki poziv ima za jedan čvor manje posla, pa se mora stići do prazne liste.</p>`],
      ["Tri slučaja", `
        <ul><li><b>Jedna lista je prazna.</b> Odgovor je druga. Ona je već uređena, pa s njom nema nikakvog posla.</li>
        <li><b>Prvi čvor prve liste je manji ili jednak.</b> On ide na početak, a spajaju se njegov ostatak i cela druga lista.</li>
        <li><b>Prvi čvor druge liste je manji.</b> Isto, samo obrnuto.</li></ul>
        <p>Slučaj „obe su prazne“ ne mora posebno: tada je <code>rest</code> jednako <code>None</code>, i to se vrati.</p>`],
      ["Zašto je tačno", `
        <p>Izabrani čvor nije veći ni od jednog drugog: od ostatka svoje liste jer je ona uređena, a od druge liste jer nije veći od njenog početka. Ako poziv za ostatak vrati uređenu listu, onda je uređena i lista kojoj je ispred dodat taj čvor. Za praznu listu tvrdnja važi sama po sebi, pa važi za svaku dužinu.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Svaki poziv smesti jedan čvor. Čim se jedna lista potroši, posao je gotov, pa poziva može da bude i manje nego čvorova.</p>
        <p><b>Memorija, O(m + n)</b> za pozive koji čekaju. Za najviše 100 čvorova, koliko zadatak dozvoljava, to nije važno. Za listu od milion čvorova bi se stack programa prepunio, a takva greška ne može da se uhvati.</p>`],
      ["Zašto je na najmanjim listama brza", `
        <p>Funkcija ima samo nekoliko naredbi, a vrednosti koje prenosi staju u registre procesora. Zato na listama od desetak čvorova ne zaostaje za rešenjem čvor po čvor, a ume da bude i brža. Zaostaje tek kad se pozivi naslažu duboko, jer povratak još jednom obilazi sve što je silazak prošao.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>match (list1, list2)</code> od dve liste napravi par i odmah ga rastavi. Time su obe preuzete, pa grane smeju da ih menjaju i vraćaju. Vidi <a href="../../concepts/match.html">match</a>.</li>
        <li><code>(None, rest) | (rest, None)</code> su dva oblika u jednoj grani. Dozvoljeno je jer oba daju promenljivu istog imena i tipa.</li>
        <li><code>a.next.take()</code> preda ostatak pozivu, a u čvoru ostavi <code>None</code>. Nova vrednost stiže kad se poziv vrati.</li>
        <li><code>Some(b)</code> ponovo umota čvor koji je <code>match</code> raspakovao. Ništa se ne zauzima, jer je to ista adresa.</li>
        <li>Unutrašnja funkcija postoji zbog LeetCode-a: tamo je spoljna metoda, pa bi sebe morala da zove preko <code>Self::</code>.</li></ul>`],
    ],
  };

  // ---------- 3. čvor po čvor ----------
  const byNode = {
    id: "cvor_po_cvor", tab: "3. Čvor po čvor", name: "Čvor po čvor", file: "node_by_node", title: "Skidaj manji početak i stavljaj ga na kraj", height: 400,
    time: "O(m + n)", space: "O(1)",
    lead: "Isti izbor kao u rekurziji, ali petljom. Rezultat se puni od početka, a jedna referenca stalno pamti prazno mesto na njegovom kraju.",
    pro: "Uobičajeno rešenje; radi za liste svake dužine bez dodatne memorije", con: "Svaki čvor se otkači i ponovo zakači, čak i kad već stoji gde treba",
    why: [["Prednost", "Svaki krug radi isto, pa je lako proveriti da nijedan čvor nije izgubljen."], ["Mana", "Po čvoru četiri upisa: u listu, u čvor, u rezultat i u tail."]],
    frames(input) {
      const a = ids("a", input.a), b = ids("b", input.b), row = [], f = [];
      const snap = (o) => f.push({ a: [...a], b: [...b], row: [...row], moves: row.length, ...o });
      snap({ hl: ["let mut tail = &mut head;"], say: "Rezultat je na početku prazan. <code>tail</code> ne pokazuje na čvor, nego na <b>prazno mesto</b> u koje će sledeći čvor ući. Za sada je to sam <code>head</code>." });
      while (a.length && b.length) {
        const va = val(input, a[0]), vb = val(input, b[0]), first = va <= vb, n = row.length;
        snap({ cmp: true, text: `${va} ${first ? "≤" : ">"} ${vb}`, hl: ["let from = if a.val <= b.val", first ? "&mut list1" : "&mut list2"], say: n === 0 ? `Porede se počeci, ${va} i ${vb}. <code>from</code> postaje referenca na listu iz koje se uzima, ovde na ${first ? "prvu" : "drugu"}. Ostatak koda zato ne mora da se piše dvaput.` : va === vb ? `Oba početka su ${va}. Uzima se iz prve liste, a isti broj iz druge dolazi na red odmah posle.` : `${va} ${first ? "je manje od" : "je veće od"} ${vb}, pa se uzima iz ${first ? "prve" : "druge"} liste.` });
        row.push((first ? a : b).shift());
        snap({ fresh: true, hl: ["let mut node = from.take().unwrap();", "*from = node.next.take();", "tail = &mut tail.insert(node).next;"], say: n === 0 ? `Čvor ${val(input, row[n])} se skida sa liste, a u njoj ostaje njen ostatak. Čvor ulazi u prazno mesto, i novo prazno mesto je njegovo polje <code>next</code>.` : `Čvor ${val(input, row[n])} ide na kraj rezultata, a <code>tail</code> za njim.` });
      }
      const rest = [...a, ...b], moves = row.length, out = values(input, [...row, ...rest]);
      a.length = 0; b.length = 0; row.push(...rest);
      f.push({ a: [], b: [], row, moves, rest: rest.length, done: true, answer: out, hl: ["*tail = list1.or(list2);"], say: rest.length ? `Jedna lista je prazna. ${rest.length === 1 ? "U drugoj je ostao jedan čvor" : `U drugoj je ostalo ${nodes(rest.length)}`}: ${arrows(values(input, rest))}. Već ${plural(rest.length, "je uređen i nije manji", "su uređeni i nisu manji", "su uređeni i nisu manji")} ni od čega u rezultatu, pa se nadovežu <b>jednim upisom</b>. Vraća se ${arrows(out)}.` : "Obe liste su prazne, pa <code>or</code> daje <code>None</code>. Vraća se prazna lista." });
      return f;
    },
    draw(f, input) {
      const m = [counter(`premeštenih čvorova: ${f.moves}`), label("la", 58, "list1"), label("lb", 142, "list2"), label("lr", 242, "rezultat")];
      const s = (id, i) => (f.cmp && id && i === 0 ? "compare" : "idle");
      m.push(...chain("a", input, f.a, 68, { state: s }), ...chain("b", input, f.b, 152, { state: s }));
      const n = f.row.length, done = f.done;
      m.push(...chain("r", input, f.row, 254, { state: (id, i) => (id == null ? (done ? "ghost" : "active") : done ? "found" : f.fresh && i === n - 1 ? "active" : "seen") }));
      if (!done) m.push(mark.pointer("tail", mid(n), 304, "tail", { state: "active" }));
      return [...m, ...formula(376, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Tri gomile karata: dve ulazne i jedna za rezultat. U svakom krugu se gledaju gornje karte ulaznih gomila, i manja prelazi na treću. Kad se jedna ulazna gomila potroši, druga se cela stavi na kraj.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog kruga važe dve stvari: rezultat je uređen, i nijedan čvor u njemu nije veći od onih koji su ostali. Na početku je rezultat prazan, pa to očigledno važi. Krug premesti najmanji od preostalih čvorova na kraj, pa obe tvrdnje važe i posle njega.</p>
        <p>Kad se jedna lista isprazni, ostatak druge je uređen i nije manji ni od čega u rezultatu. Zato sme da se nadoveže bez poređenja.</p>`],
      ["Prazno mesto umesto poslednjeg čvora", `
        <p>U mnogim jezicima se pamti poslednji čvor rezultata, a ispred liste se doda lažni čvor, da prvi ne bi bio poseban slučaj. Ovde se umesto toga pamti <b>mesto</b> tipa <code>Option&lt;Box&lt;ListNode&gt;&gt;</code>. I <code>head</code> i svako polje <code>next</code> su takva mesta, pa je prvi čvor isti kao svaki drugi. Postupak je opisan na stranici <a href="../../concepts/dodavanje-na-kraj-liste.html">Dodavanje na kraj liste</a>.</p>`],
      ["Koliko se radi uzalud", `
        <p>Pogledaj dva uzastopna čvora koja dolaze iz iste liste. Oni su u ulazu već bili povezani, i u rezultatu će opet biti povezani. Ovo rešenje tu vezu ipak prekine, pa je napravi ponovo. Sledeće rešenje upravo to izbegava.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Svaki krug premesti jedan čvor. Krugova je najviše m + n − 1, jer se poslednji čvor uvek nadoveže bez poređenja.</p>
        <p><b>Memorija, O(1).</b> Nekoliko referenci, i nijedan nov čvor.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>while let (Some(a), Some(b)) = (&list1, &list2)</code> traje dok obe liste imaju čvor. <code>a</code> i <code>b</code> su samo pogledi, i poslednji put se koriste u poređenju. Zato odmah posle njega sme da nastane <code>&mut list1</code>.</li>
        <li><code>from</code> je referenca na samu promenljivu sa listom. Kad se kroz nju upiše ostatak, menja se <code>list1</code> ili <code>list2</code>.</li>
        <li><code>tail.insert(node)</code> upiše čvor u prazno mesto i odmah vrati referencu na njega. Vidi <a href="../../concepts/option-insert.html">Option::insert</a>.</li>
        <li><code>list1.or(list2)</code> daje prvu listu ako nije prazna, inače drugu. Ovde je bar jedna sigurno prazna.</li></ul>`],
    ],
  };

  // ---------- 4. zamena ostataka ----------
  const swapping = {
    id: "zamena", tab: "4. Zamena ostataka", name: "Zamena ostataka", file: "swap_tails", best: true, technique: ["Merging sorted arrays", "In-place modification"], title: "Hodaj po listi, i skreni samo kad moraš", height: 350,
    time: "O(m + n)", space: "O(1)",
    lead: "Čvorovi koji su već dobro povezani se ne diraju. Ide se po jednoj listi, a kad druga ima manji broj, ostaci dve liste zamene mesta i hod se nastavi.",
    pro: "Upisuje samo tamo gde rezultat prelazi iz jedne liste u drugu", con: "Teže se smisli: liste usput menjaju uloge",
    why: [["Prednost", "Niz uzastopnih čvorova iz iste liste se samo pređe, bez ijednog upisa."], ["Na šta paziti", "Posle zamene <code>list2</code> više nije druga lista, nego ostatak koji trenutno čeka."]],
    frames(input) {
      let rest = ids("a", input.a), other = ids("b", input.b), passed = [], steps = 0, swaps = 0;
      const f = [];
      const snap = (o) => f.push({ passed: [...passed], rest: [...rest], other: [...other], steps, swaps, ...o });
      snap({ hl: ["let mut slot = &mut list1;"], say: "Rezultat se gradi u prvoj listi. <code>slot</code> je mesto do kog je sve sređeno, i na početku je to sam početak liste. Druga lista stoji sa strane i čeka." });
      while (other.length) {
        const vo = val(input, other[0]);
        while (rest.length && val(input, rest[0]) <= vo) {
          const v = val(input, rest[0]);
          passed.push(rest.shift()); steps++;
          snap({ hl: ["while slot.as_ref().is_some_and(|node| node.val <= other.val)", "slot = &mut slot.as_mut().unwrap().next;"], text: `${v} ≤ ${vo}`, say: steps === 1 ? `${v} nije veće od ${vo}, koje čeka u drugoj listi. Čvor je dakle već na svom mestu. <code>slot</code> prelazi iza njega, a ništa se ne upisuje.` : v === vo ? `${v} i ${vo} su jednaki. Uslov je <code>&lt;=</code>, pa se i preko ovog samo pređe.` : `I ${v} je dovoljno malo. Samo se ide dalje.` });
        }
        snap({ cmp: true, text: rest.length ? `${val(input, rest[0])} > ${vo}` : "ova lista je potrošena", hl: ["while slot.as_ref().is_some_and(|node| node.val <= other.val)"], say: rest.length ? `Ispod <code>slot</code> je ${val(input, rest[0])}, a u drugoj listi čeka manji, ${vo}. Dalje po ovoj listi se ne sme.` : `Po ovoj listi se stiglo do kraja, a u drugoj ${other.length === 1 ? "čeka još jedan čvor" : "još čeka ostatak"}. Za prazno mesto uslov nije ispunjen, pa petlja staje i bez posebne provere.` });
        [rest, other] = [other, rest]; swaps++;
        snap({ swapped: true, hl: ["std::mem::swap(slot, &mut list2);"], say: swaps === 1 ? `Ostaci menjaju mesta. ${passed.length ? `Čvor ${val(input, passed.at(-1))} sada pokazuje na ${vo}` : `Rezultat sada počinje sa ${vo}`}, a ${other.length ? `ono što je bilo tu, od ${val(input, other[0])} nadalje, čeka u <code>list2</code>` : "u <code>list2</code> je došlo prazno mesto"}. Jedan potez je premestio ceo ostatak, ma koliko bio dugačak.` : other.length ? `Opet zamena: nastavlja se od ${vo}, a čeka ostatak od ${val(input, other[0])}.` : `Zamena donosi ostatak od ${vo}, a u <code>list2</code> odlazi <code>None</code>.` });
      }
      passed = [...passed, ...rest]; const left = rest.length; rest = [];
      const out = values(input, passed);
      snap({ done: true, answer: out, hl: ["while let Some(other) = &list2"], say: `<code>list2</code> je prazna, pa je posao gotov.${left && swaps ? ` Preko ${left === 1 ? "poslednjeg čvora se nije ni prešlo" : `poslednjih ${nodes(left)} se nije ni prešlo`}, jer ${left === 1 ? "je" : "su"} već na mestu.` : ""} Vraća se ${arrows(out)}. ${swaps ? `Za ${nodes(out.length)} ${plural(swaps, "bila je dovoljna", "bile su dovoljne", "bilo je dovoljno")} ${swaps} ${plural(swaps, "zamena", "zamene", "zamena")}.` : "Nije bila potrebna nijedna zamena."}` });
      return f;
    },
    draw(f, input) {
      const at = f.passed.length, m = [counter(`pređeno čvorova: ${f.steps} · zamena: ${f.swaps}`), label("la", 66, "list1: sređeno do mesta slot, a iza njega ostatak po kom se ide"), label("lb", 204, "list2: ostatak koji čeka")];
      m.push(...chain("a", input, [...f.passed, ...f.rest], 80, { state: (id, i) => (f.done ? (id ? "found" : "ghost") : i < at ? "found" : i === at ? (f.cmp && id ? "compare" : "active") : "idle") }));
      m.push(...chain("b", input, f.other, 216, { start: f.done ? 0 : at, state: (id, i) => (id && i === 0 ? "compare" : "idle") }));
      if (!f.done) m.push(mark.pointer("slot", mid(at), 128, "slot", { state: "active" }));
      return [...m, ...formula(320, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Zamisli dve staze sa brojevima, od kojih svaka raste. Ideš po jednoj i usput pogledaš prvi broj na drugoj. Dok je broj pred tobom manji ili jednak, samo hodaš. Kad postane veći, skretnica se prebaci: prelaziš na drugu stazu, a ostatak dosadašnje sada čeka.</p>
        <p>Rezultat je put kojim je prošao hodač. Veza se menja samo na mestima gde se skrenulo, jer su svi ostali čvorovi već bili povezani kako treba.</p>`],
      ["Zašto je tačno", `
        <p>Pred svaki krug spoljne petlje važi: sve do mesta <code>slot</code> je uređeno i nije veće ni od čega što je ostalo, ni pod <code>slot</code> ni u <code>list2</code>. Unutrašnja petlja prelazi preko čvora samo ako on nije veći od početka druge liste, a od ostatka svoje nije veći jer je ona uređena. Time je on zaista sledeći po redu.</p>
        <p>Zamena ne menja ništa u delu koji je gotov. Ona samo kaže koji ostatak se nastavlja.</p>`],
      ["Zašto petlja mora da se završi", `
        <p>Posle zamene pod <code>slot</code> dolazi čvor koji je čekao, a u <code>list2</code> odlazi nešto <b>strogo veće</b> od njega, ili ništa. Zato se u sledećem krugu preko bar jednog čvora sigurno pređe. Čvorova je konačno mnogo, pa ni zamena ne može da bude beskonačno.</p>
        <p>Ako je u <code>list2</code> otišao <code>None</code>, spoljna petlja odmah staje. Tako je rešen i kraj liste i slučaj kad je prva lista od početka prazna.</p>`],
      ["Koliko zamena ima", `
        <p>Onoliko koliko puta rezultat pređe iz jedne liste u drugu. Ako je jedna lista cela ispred druge, dovoljna je jedna ili dve, ma koliko čvorova bilo. Najgore je kad se brojevi strogo smenjuju, na primer 1, 3, 5 i 2, 4, 6. Tada je zamena skoro koliko i čvorova, ali ih ni tada nije više nego premeštanja u prethodnom rešenju.</p>`],
      ["Jednake vrednosti", `
        <p>Pošto liste usput menjaju uloge, između dva jednaka broja ne dolazi uvek prvo onaj iz prve liste. Ovde to niko ne može da primeti, jer čvor osim broja nema ništa. Kad bi uz broj stajao još neki podatak, i kad bi prvenstvo prve liste bilo važno, trebalo bi uzeti rešenje čvor po čvor. Ono redosled jednakih čuva.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m + n).</b> Preko svakog čvora se pređe najviše jednom, a zamena ima najviše za jednu više nego pređenih čvorova. Za dve liste od po 50 to je najviše stotinak koraka.</p>
        <p><b>Memorija, O(1).</b> Jedna referenca. Nijedan čvor se ne pravi, a većina se i ne menja.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>std::mem::swap(slot, &mut list2)</code> zameni sadržaj dva mesta istog tipa. U mestu stoji samo adresa, pa je to nekoliko naredbi, bez obzira na dužinu liste. Vidi <a href="../../concepts/mem-swap.html">mem::swap</a>.</li>
        <li><code>is_some_and(|node| ...)</code> je tačno samo ako čvor postoji <b>i</b> zadovoljava uslov. Na kraju liste zato daje netačno, i petlja staje.</li>
        <li><code>slot.as_ref()</code> i <code>slot.as_mut()</code> od reference na <code>Option</code> prave <code>Option</code> sa referencom, pa se ništa ne iznosi iz liste. Vidi <a href="../../concepts/as-mut-i-as-ref.html">as_mut i as_ref</a>.</li>
        <li>Referenca <code>other</code> gleda u <code>list2</code>. Poslednji put se koristi u uslovu unutrašnje petlje, pa je odmah posle nje <code>&mut list2</code> dozvoljeno.</li>
        <li>Na kraju se vraća <code>list1</code>. To je ona ista promenljiva u koju je <code>slot</code> prvo gledao, pa drži početak celog rezultata.</li></ul>`],
      ["Šta poneti iz ovog zadatka", `
        <p>Kad je ulaz već uređen, traži postupak koji to koristi. Kod lista se uz to pitaj koje veze zaista moraju da se promene. Ovo spajanje je gotov deo za zadatak <a href="../leetcode_0023_merge_k_lists/index.html">Merge k Sorted Lists</a>, u kom lista ima do deset hiljada.</p>`],
    ],
  };

  const sortedRandom = (rnd, max, range) => Array.from({ length: Math.floor(rnd() * (max + 1)) }, () => Math.floor(rnd() * (2 * range + 1)) - range).sort((x, y) => x - y);

  LC.start({
    number: 21, title: "Merge Two Sorted Lists", difficulty: "Lako", url: "https://leetcode.com/problems/merge-two-sorted-lists/",
    meta: {
      date: "2026-12-13",
      card: "spajanje-uredjenih",
      summary: "Spoji dve sortirane povezane liste u jednu sortiranu.",
      topics: ["Linked list", "Recursion"],
      techniques: ["Merging sorted arrays", "Appending to a list tail", "In-place modification", "Recursion", "Sorting"],
      structures: ["Linked list", "Vec"],
      rust: ["Option<Box<T>>", "&mut Option", "as_mut and as_ref", "match", "mem::swap", "Option::insert", "take", "while let"],
    },
    input: {
      fields: [{ id: "a", label: "list1", size: 14 }, { id: "b", label: "list2", size: 14 }],
      presets: [
        { label: "Delovi iz iste liste", values: { a: "1, 2, 8, 9", b: "2, 3, 4, 7" } },
        { label: "LeetCode 1", values: { a: "1, 2, 4", b: "1, 3, 4" } },
        { label: "LeetCode 2: obe prazne", values: { a: "", b: "" } },
        { label: "LeetCode 3: prva prazna", values: { a: "", b: "0" } },
        { label: "Stalno smenjivanje", values: { a: "1, 3, 5, 7, 9", b: "2, 4, 6, 8, 10" } },
        { label: "Jedna cela ispred druge", values: { a: "6, 7, 8", b: "-3, 0, 1, 5" } },
        { label: "Sve jednako", values: { a: "5, 5", b: "5, 5, 5" } },
      ],
      parse(q) {
        const list = (text, name) => {
          const v = text.split(/[\s,;[\]>→]+/).filter(Boolean).map((t) => { if (!/^-?\d+$/.test(t) || Math.abs(+t) > 100) throw new Error(`${name}: „${t}“ nije broj od -100 do 100.`); return +t; });
          if (v.length > MAX) throw new Error(`${name}: za prikaz može najviše ${MAX} čvorova.`);
          if (v.some((x, i) => i && v[i - 1] > x)) throw new Error(`${name}: brojevi moraju da budu poređani od manjeg ka većem.`);
          return v;
        };
        return { a: list(q.a, "list1"), b: list(q.b, "list2") };
      },
      random(rnd) {
        const range = rnd() < 0.5 ? 3 : 100;
        return { a: sortedRandom(rnd, MAX, range), b: sortedRandom(rnd, MAX, range) };
      },
      /** Nezavisno od scena: sve zajedno, pa obično sortiranje. */
      valid: ({ a, b }, ans) => String(ans) === String([...a, ...b].sort((x, y) => x - y)),
    },
    scenes: [task, sorting, recursive, byNode, swapping],
    compare: {
      nLabel: "ukupan broj čvorova",
      layouts: [["random", "nasumične vrednosti"], ["blocks", "po deset iz iste liste"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svako rešenje se meri u novom procesu, da raspored čvorova u memoriji ne zavisi od prethodnog merenja. Na osi je ukupan broj čvorova, po pola u svakoj listi. Pravljenje ulaza i oslobađanje rezultata se ne mere. Zadatak dozvoljava najviše 100 čvorova; duže liste su tu da se vidi kako vreme raste.",
      verdictTitle: "Izabrano: zamena ostataka",
      verdict(bench, num) {
        const at = (layout, n) => bench[layout].find((r) => r.n === n), round = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v));
        const ratio = (layout, n, f) => { const r = at(layout, n); return r[f] / r.swap_tails; };
        const x = (layout, n, f) => round(ratio(layout, n, f)), small = at("random", 10), near = ratio("random", 100, "node_by_node");
        return `<p>Ima najbolju složenost, ne traži dodatnu memoriju i menja najmanje veza. Za 100 čvorova, što je granica zadatka, kad po deset uzastopnih dolazi iz iste liste, izmereno je ${x("blocks", 100, "node_by_node")} puta brže od rešenja čvor po čvor, ${x("blocks", 100, "recursive")} puta od rekurzije i ${x("blocks", 100, "sort_nodes")} puta od sortiranja.</p>
        <ul><li><b>Zašto ne sortiranje:</b> lošija složenost i dodatni niz, a odbacuje jedino što zadatak garantuje.</li>
        <li><b>Zašto ne rekurzija:</b> kod je najlepši, ali poziva ima koliko i čvorova, pa dužina liste ima granicu.</li>
        <li><b>Zašto ne čvor po čvor:</b> isti broj poređenja, uz upise i tamo gde je veza već dobra. Ako ti je lakše za pamćenje, slobodno ga koristi.</li>
        <li><b>Gde izbor nije očigledan:</b> kad su vrednosti nasumične, liste se stalno smenjuju, pa uštede skoro nema. Za 100 čvorova je rešenje čvor po čvor tada ${near > 1.05 ? `samo ${round(near)} puta sporije` : near < 0.95 ? `${round(1 / near)} puta brže` : "praktično jednako brzo"}. ${small.recursive < 0.95 * small.swap_tails ? `Na samo deset čvorova je najbrža rekurzija: ${round(small.recursive)} prema ${round(small.swap_tails)} ns.` : `Na samo deset čvorova rekurzija traži ${round(small.recursive)} ns, a izabrano rešenje ${round(small.swap_tails)} ns.`}</li></ul>`;
      },
      article: [
        ["Kako čitati ova četiri rešenja", `
          <p>Poslednja tri rade isto: porede dva početka i uzimaju manji. Razlikuju se po tome <b>kada</b> i <b>koliko</b> veza upisuju. Rekurzija ih sve upiše pri povratku, od kraja ka početku. Čvor po čvor ih sve upiše usput. Zamena ostataka upiše samo one koje se zaista menjaju.</p>
          <p>Bolja složenost od O(m + n) nije moguća kad se liste smenjuju, jer tada svaki čvor mora da se pogleda.</p>`],
        ["Šta pokazuju dva rasporeda", `
          <p>U rasporedu „po deset iz iste liste“ skretanja su retka, pa izabrano rešenje uglavnom samo hoda. Procesor uz to lako pogađa da će se hod nastaviti, i unapred dovlači sledeći čvor.</p>
          <p>U rasporedu „nasumične vrednosti“ se ne zna iz koje liste dolazi sledeći broj. Sva tri rešenja tada plaćaju istu cenu, pogrešno predviđeno grananje, i razlika među njima se smanji.</p>`],
        ["Zašto vreme raste i brže od broja čvorova", `
          <p>Svaki čvor je poseban komad memorije. Dok je čvorova malo, svi stanu u najbrži deo memorije procesora. Kad ih ima na hiljade, sledeći čvor sve češće mora da se čeka. To ne menja složenost, ali nagib linije na grafikonu na desnoj strani bude malo strmiji od jedan.</p>`],
        ["Kako da izabereš u praksi", `
          <ul><li><b>Dve uređene liste:</b> zamena ostataka, ili čvor po čvor ako je važno da jednaki iz prve liste ostanu ispred.</li>
          <li><b>Kratak kod na razgovoru za posao:</b> rekurzija, uz rečenicu o dubini steka.</li>
          <li><b>Više od dve liste:</b> vidi zadatak <a href="../leetcode_0023_merge_k_lists/index.html#poredjenje">23</a>.</li>
          <li><b>Stvaran program:</b> verovatno dva <code>Vec</code>-a umesto lista. Postupak je isti, a elementi stoje jedan do drugog, pa je sve brže.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Lažni čvor ispred rezultata.</b> Varijanta rešenja čvor po čvor, u kojoj se umesto praznog mesta pamti poslednji čvor. U Rustu ne donosi ništa, a traži jedan čvor viška.</li>
          <li><b>Umetanje čvorova druge liste u prvu, jedan po jedan.</b> Za svaki se traži mesto u prvoj listi. Ako se traženje nastavlja tamo gde je stalo, to je rešenje čvor po čvor. Ako svaki put kreće od početka, složenost je O(m · n).</li>
          <li><b>Nova lista od prepisanih brojeva.</b> Isto poređenje, ali se za svaki broj zauzima nov čvor, a stari se oslobađa. Zadatak traži da se povežu postojeći.</li></ul>`],
      ],
    },
  });
})();
