// Multi-key ordering: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const MAX = 5;
  /** Ključevi: širina kolone u tabeli i poređenje koje daje negativan broj kad `a` ide ispred `b`. */
  const KEYS = {
    priority: { w: 74, serbian: "hitnost", cmp: (a, b) => b.priority - a.priority },
    day: { w: 52, serbian: "dan", cmp: (a, b) => a.day - b.day },
    name: { w: 104, serbian: "naziv", cmp: (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) },
  };
  const RIGHT = ["priority", "day", "name"], MOVED = ["name", "priority", "day"];
  const rule = (keys) => (a, b) => { for (const k of keys) { const c = KEYS[k].cmp(a, b); if (c) return c; } return 0; };
  const sorted = (list, keys) => [...list].sort(rule(keys));
  const show = (t) => `${t.priority} ${t.day} ${t.name}`;
  const answer = (list) => list.map(show).join(", ");
  const word = (c) => (c < 0 ? "Less" : c > 0 ? "Greater" : "Equal");

  /**
   * Umetanje kakvo sort radi za kratke nizove: nova prijava se poredi sa onom iznad sebe i penje se dok ide ispred.
   * Vraća svako poređenje sa redom u tom trenutku, i konačan red.
   */
  const insertion = (list, keys) => {
    const now = [...list], steps = [], less = rule(keys);
    for (let i = 1; i < now.length; i++) for (let at = i; at > 0; at--) {
      const a = now[at], b = now[at - 1], c = less(a, b);
      steps.push({ rows: [...now], a, b, at, result: c });
      if (c >= 0) break;
      [now[at - 1], now[at]] = [a, b];
    }
    return { steps, rows: now };
  };

  const ROW = 46, TOP = 44;
  /** Levo: prijave u trenutnom redu. Kolone idu redom kojim su polja napisana. */
  const table = (f, columns) => {
    const m = [];
    let x = 16;
    for (const k of columns) {
      const { w } = KEYS[k];
      m.push(label(`h_${k}`, x, 32, k, { size: 13 }));
      f.rows.forEach((t, i) => m.push(mark.cell(`${k}${t.id}`, x, TOP + i * ROW, w, 38, t[k], { size: 14, state: f.look?.(t, i) ?? "idle" })));
      x += w + 4;
    }
    return m;
  };
  /** Desno: ključevi jedan ispod drugog, vrednosti obe prijave i odgovor svakog ključa. `asked` je broj ključeva koji su dali odgovor. */
  const ladder = (f, keys, { value = (t, k) => t[k], names = (k) => k, skipped = "nije pitan", built = false } = {}) => {
    const m = [];
    if (f.a) m.push(label("ha", 434, 32, "a"), label("hb", 540, 32, "b"));
    m.push(label("hk", 316, 32, "ključ"), label("hr", 646, 32, "odgovor"));
    keys.forEach((k, i) => {
      const y = TOP + i * 52, on = f.a && i < f.asked, c = on ? KEYS[k].cmp(f.a, f.b) : null, last = on && i === f.asked - 1;
      m.push(mark.cell(`k_${k}`, 316, y, 110, 40, names(k), { size: 14, state: last ? "active" : f.mark === k ? "compare" : "idle" }));
      if (!f.a) return;
      const full = on || built;
      m.push(mark.cell(`a_${k}`, 434, y, 98, 40, full ? value(f.a, k) : "", { size: 14, state: on ? "seen" : full ? "idle" : "ghost" }), mark.cell(`b_${k}`, 540, y, 98, 40, full ? value(f.b, k) : "", { size: 14, state: on ? "seen" : full ? "idle" : "ghost" }));
      if (on) m.push(mark.cell(`r_${k}`, 646, y, 98, 40, word(c), { size: 14, state: c ? "found" : "idle" }));
      else if (f.result != null) m.push(mark.cell(`r_${k}`, 646, y, 98, 40, skipped, { size: 14, state: "ghost" }));
    });
    if (f.a && f.result != null) m.push(...box("end", { x: 316, y: 206, w: 428, h: 40 }, f.result < 0 ? "a ide ispred b, pa se menjaju" : f.result > 0 ? "a ostaje iza b" : "jednake su, a ostaje iza b", { size: 15, state: f.result < 0 ? "found" : "seen" }));
    if (f.foot) m.push(mark.text("foot", 316, 288, f.foot, { size: 14 }));
    return m;
  };
  const pairLook = (s) => (t) => (t.id === s.a.id ? "active" : t.id === s.b.id ? "compare" : "idle");
  /** Kako je par odlučen: prvi ključ na kom se razlikuju. */
  const decided = (a, b, keys) => { const i = keys.findIndex((k) => KEYS[k].cmp(a, b)); return { i, key: keys[i], asked: i < 0 ? keys.length : i + 1 }; };
  const quote = (t, k) => code(t[k]);

  // ---------- 0. zadatak ----------
  const RULES = [["1. hitnost", "veća ide prva"], ["2. dan", "raniji ide prvi"], ["3. naziv", "po abecedi"]];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koja prijava kvara se rešava prva", height: 300,
    lead: "Služba održavanja dobija prijave. Prvo idu hitnije, među jednako hitnima starije, a ako je i to isto, odlučuje naziv.",
    article: [
      ["Šta se tačno traži", `
        <p>Svaka prijava ima hitnost od 1 do 5, dan u mesecu kada je otvorena i naziv. Hitnost 5 je najveća i ide prva. Kad dve prijave imaju istu hitnost, prva je ona koja duže čeka, dakle ona sa manjim danom. Kad se i dan poklopi, gleda se naziv po abecedi.</p>
        <p>Treći ključ na prvi pogled ništa ne znači: svejedno je da li se prvo popravlja disk ili server. Ali bez njega redosled dve takve prijave zavisi od toga kojim su redom stigle iz baze, pa se spisak na ekranu promeni i kad se nijedna prijava nije promenila.</p>`],
      ["Šta je ovde zaista teško", `
        <p>Dve stvari, i obe prevodilac ne vidi. Prva je <b>red ključeva</b>: naziv pre hitnosti je jednako ispravan program, samo sa besmislenim spiskom. Druga je <b>smer</b>: hitnost ide naniže, a ostala dva naviše. Pogrešan smer takođe daje uredan spisak, sa najmanje hitnom prijavom na vrhu.</p>
        <p>Zato se rešenja ovde ne porede po tome da li umeju da poređaju, jer umeju sva. Pitanje je gde pravilo piše, i šta mora da se desi da bi se promenilo slučajno.</p>`],
    ],
    frames(input) {
      const { tickets } = input, f = [];
      const open = (keys) => { let n = 0; tickets.forEach((a, i) => tickets.slice(i + 1).forEach((b) => { if (!rule(keys)(a, b)) n++; })); return n; };
      const tied = (keys) => (t) => (tickets.some((o) => o !== t && !rule(keys)(o, t)) ? "compare" : "found");
      const all = sorted(tickets, RIGHT), up = [...tickets].sort((a, b) => -KEYS.priority.cmp(a, b) || rule(["day", "name"])(a, b));
      f.push({ rows: tickets, on: 0, open: open([]), say: `Prijave su u redu u kom su stigle, ukupno ${code(tickets.length)}. Nijedno pravilo još nije primenjeno.` });
      ["Prvo hitnost", "Zatim dan", "Na kraju naziv"].forEach((what, i) => {
        const keys = RIGHT.slice(0, i + 1), n = open(keys);
        f.push({ rows: sorted(tickets, keys), on: i + 1, look: tied(keys), open: n, say: `${what}, ${RULES[i][1]}. ${n ? `Parova koje ${i ? "ova pravila zajedno" : "ovo pravilo"} ne razdvaja: ${code(n)}. Oni ostaju kako su stigli.` : i < 2 ? "Više nema parova bez odluke, pa preostala pravila za ove podatke ništa ne menjaju." : "Svaki par sada ima odluku, pa isti skup prijava uvek daje isti spisak."}` });
      });
      f.push({ rows: up, on: 3, wrong: true, look: (t, i) => (t === all[i] ? "idle" : "compare"), open: open(RIGHT), say: `Ovako bi izgledalo da sva tri ključa idu naviše. Na vrhu je ${code(up[0].name)} sa hitnošću ${code(up[0].priority)}. ${up[0].priority < all[0].priority ? "Spisak je uredan, ali pogrešan." : "Ovde se slučajno ne vidi, jer su sve prijave jednako hitne."}` });
      f.push({ rows: all, on: 3, look: () => "found", done: true, open: open(RIGHT), answer: answer(all), say: `Ispravan spisak počinje sa ${code(all[0].name)}, a završava sa ${code(all.at(-1).name)}. Tri ključa i dva smera treba negde zapisati. Gde, da ih sutrašnja izmena ne pokvari?` });
      return f;
    },
    draw(f) {
      const m = table(f, RIGHT);
      m.push(label("hp", 400, 32, "pravila"));
      RULES.forEach(([a, b], i) => {
        const bad = f.wrong && i === 0;
        m.push(...box(`p${i}`, { x: 400, y: TOP + i * 62, w: 344, h: 50 }, a, { lines: [bad ? "ovde pogrešno: manja ide prva" : b], state: bad ? "compare" : f.done ? "found" : i === f.on - 1 && !f.wrong ? "active" : i < f.on ? "seen" : "idle" }));
      });
      m.push(mark.text("open", 400, 262, `parova bez odluke: ${f.open}`, { size: 16, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. izveden Ord ----------
  const derived = {
    id: "izveden", tab: "1. derive(Ord)", name: "derive(Ord)", file: "derived", title: "Redosled prijava zavisi od redosleda polja", height: 310,
    lead: "Izveden <code>Ord</code> poredi polja od prvog ka poslednjem. Radilo je mesecima, a onda je neko naziv premestio na vrh strukture.",
    pro: "Nijedan red poređenja; tip odmah može u BTreeSet i BinaryHeap", con: "Premešteno polje promeni redosled, a program se prevodi bez upozorenja",
    article: [
      ["Kako izveden Ord poredi", `
        <p>Za strukturu <code>derive(Ord)</code> pravi poređenje po poljima <b>onim redom kojim su napisana</b>. Prvo polje koje se razlikuje odlučuje, a ostala se ne gledaju. To piše i u dokumentaciji za <code>Ord</code>. Struktura <code>{ priority, day, name }</code> je zato tačno pravilo iz zadatka, pod uslovom da hitnost ide naniže.</p>
        <p>Za smer služi omotač <code>std::cmp::Reverse</code>: njegov <code>Ord</code> je obrnut, pa je <code>Reverse(5)</code> manje od <code>Reverse(1)</code> i ide ispred.</p>`],
      ["Kako je nastala greška", `
        <p>Polja u strukturi inače ne nose značenje. Zapis <code>Ticket { name, day, priority }</code> daje istu vrednost ma kojim redom polja u njemu stajala, a prevodilac ih u memoriji ionako raspoređuje kako mu odgovara. Zato premeštanje naziva na vrh izgleda kao ulepšavanje, i tako ga vidi i onaj ko pregleda izmenu.</p>
        <p>Samo jedna stvar u projektu taj red čita kao pravilo, a to je red sa <code>derive</code>. On nije ni promenjen, pa se u izmeni i ne vidi.</p>`],
      ["Šta bi je uhvatilo", `
        <ul><li><b>Test sa dve prijave</b>, gde manje hitna ima naziv ranije u abecedi. Jedna provera <code>assert!(urgent &lt; other)</code> je dovoljna.</li>
        <li><b>Komentar iznad prvog polja</b> koji kaže da red polja određuje redosled na ekranu. Pomaže, ali ga niko ne proverava.</li></ul>`],
      ["Zamke", `
        <ul><li><b>Novo polje samo uđe u poredak.</b> Dodata napomena ili broj telefona postaju još jedan ključ, na mestu gde su napisani.</li>
        <li><b>Isto važi za enum.</b> Izveden poredak ide po redu varijanti, pa je <code>enum Level { Low, Normal, High }</code> od najmanje ka najvećoj. Varijanta dodata na kraj postaje najveća.</li>
        <li><b><code>Reverse</code> ostaje u tipu.</b> Svako ko čita hitnost sada piše <code>ticket.priority.0</code>, iako ga redosled ne zanima.</li>
        <li><b>Tip ima samo jedan <code>Ord</code>.</b> Drugi ekran, sa redom po nazivu, ne može da ga dobije na isti način.</li></ul>`],
      ["Kada je derive pravi izbor", `
        <p>Kad je poredak deo značenja tipa i svi bi ga pogodili bez objašnjenja: verzija sa poljima <code>major</code>, <code>minor</code>, <code>patch</code>, ili datum sa godinom, mesecom i danom. Tu bi drugačiji red polja i čitaocu izgledao pogrešno, pa ga niko neće premestiti radi lepote.</p>`],
    ],
    frames(input) {
      const { tickets } = input, f = [], { steps, rows } = insertion(tickets, MOVED), right = sorted(tickets, RIGHT);
      f.push({ rows: tickets, keys: RIGHT, asked: 0, foot: "juče: hitnost, dan, naziv", hl: ["#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]"], say: `Nigde ne piše kako se porede dve prijave. To kaže ${code("derive")}: polje po polje, odozgo nadole. Juče je prva bila hitnost i spisak je bio dobar.` });
      f.push({ rows: tickets, keys: MOVED, asked: 0, mark: "name", foot: "danas: naziv je prvo polje", hl: ["pub name: String,"], say: `Neko je naziv premestio na vrh, da se lakše čita. Program se prevodi bez upozorenja, a naziv je upravo postao glavni ključ.` });
      steps.forEach((s) => {
        const d = decided(s.a, s.b, MOVED);
        f.push({ ...s, keys: MOVED, asked: d.asked, look: pairLook(s), foot: "danas: naziv je prvo polje", hl: [d.key === "priority" ? "pub priority: Reverse<u8>," : d.key === "day" ? "pub day: u8," : "pub name: String,"],
          say: d.key === "name" ? `${quote(s.a, "name")} i ${quote(s.b, "name")}: odlučio je naziv, i hitnosti ${code(s.a.priority)} i ${code(s.b.priority)} niko nije pogledao.` : d.key ? `Naziv je isti, pa se tek sada gleda dalje. Odlučuje ${KEYS[d.key].serbian}: ${quote(s.a, d.key)} i ${quote(s.b, d.key)}.` : `Sva tri polja su ista. Prijave su jednake i ostaju kako su stigle.` });
      });
      const same = answer(rows) === answer(right), top = right[0], place = rows.findIndex((t) => show(t) === show(top)) + 1;
      f.push({ rows, keys: MOVED, asked: 0, mark: "name", foot: same ? "isto kao ispravan spisak, slučajno" : `najhitnija je na mestu: ${place}`, look: (t, i) => (show(t) === show(right[i]) ? "found" : "compare"), answer: answer(rows), hl: ["tickets.sort();"],
        say: same ? `Spisak je ispao ispravan, ali samo zato što se kod ovih prijava abeceda i hitnost poklapaju.` : `Spisak je po abecedi. ${place > 1 ? `Prijava ${code(top.name)}, koja treba da bude prva, sada je na mestu ${code(place)}.` : "Prva je slučajno dobra, ali ostale nisu."} Red ${code("tickets.sort()")} niko nije dirao.` });
      return f;
    },
    draw: (f) => [...table(f, f.keys), ...ladder(f, f.keys, { skipped: "nije gledan" })],
  };

  // ---------- 2. torka ----------
  const tuple = {
    id: "torka", tab: "2. Torka", name: "sort_by_key sa torkom", file: "tuple", title: "Od svake prijave se napravi ključ", height: 310,
    lead: "Torke se porede član po član, sleva nadesno. Pravilo tako stane u jedan red, na mestu gde se ređa.",
    pro: "Najkraći zapis; red i smer ključeva se čitaju sleva nadesno", con: "Naziv se kopira za svako poređenje, i kad o redosledu odluči već hitnost",
    article: [
      ["Ideja", `
        <p>Umesto da se poredi prijava, od nje se napravi vrednost koja se već poredi kako treba. <code>(Reverse(t.priority), t.day, t.name.clone())</code> je torka sa tri člana, a <code>Ord</code> za torke radi kao i za izvedenu strukturu: prvi član koji se razlikuje odlučuje.</p>
        <p>Razlika prema prvom rešenju je gde pravilo stoji. Red članova ovde ne služi ničemu drugom, pa ga niko neće promeniti radi lepšeg izgleda. Struktura <code>Ticket</code> može da se preuredi kako god.</p>`],
      ["Zašto kopija", `
        <p>Prirodno bi bilo napisati <code>&amp;t.name</code>. To se ne prevodi: <code>lifetime may not live long enough</code>. Potpis <code>sort_by_key</code> kaže da ključ ima jedan tip <code>K</code> za sve prijave, a pozajmica iz prijave važi samo dok traje poziv zatvorenja. Ključ zato ne može da pokazuje u prijavu, nego mora da ima svoj tekst.</p>`],
      ["Koliko puta", `
        <p><code>sort_by_key</code> ključeve ne pamti. Za svako poređenje napravi oba, pa na četiri prijave iz početnog primera, sa 6 poređenja, napravi 12 ključeva i 12 kopija naziva. Test <code>how_many_keys_are_built</code> to broji, a za 1000 prijava potvrđuje preko 10.000.</p>
        <p><code>sort_by_cached_key</code> pravi po jedan ključ za svaku prijavu i drži ih u posebnom nizu. Isti test za 1000 prijava izbroji tačno 1000.</p>`],
      ["Kada je ovo najbolje", `
        <p>Kad su svi ključevi brojevi, datumi ili drugi tipovi sa <code>Copy</code>. Tada nema kopiranja teksta ni pozajmice, i <code>sort_by_key(|t| (Reverse(t.priority), t.day))</code> je i najkraći i najčitljiviji oblik na ovoj stranici.</p>`],
      ["Zamke", `
        <ul><li><b>Minus umesto <code>Reverse</code>.</b> <code>-t.priority</code> ne radi za tipove bez znaka, a kod <code>i32</code> za najmanji broj prekorači opseg.</li>
        <li><b><code>Reverse</code> oko cele torke</b> okreće sve članove, ne samo prvi.</li>
        <li><b>Duga torka gubi nazive.</b> Kod petog člana je teško reći šta je šta, jer je vidljiv samo položaj.</li></ul>`],
    ],
    frames(input) {
      const { tickets } = input, f = [], { steps, rows } = insertion(tickets, RIGHT);
      const foot = (n) => `ključeva: ${2 * n}, kopija naziva: ${2 * n}`;
      f.push({ rows: tickets, asked: 0, foot: foot(0), hl: ["pub struct Ticket {"], say: `Tip ne zna ništa o redosledu, pa raspored polja ne menja ništa. Pravilo je na jednom mestu, u torki.` });
      f.push({ rows: tickets, asked: 0, mark: "priority", foot: foot(0), hl: ["Reverse(t.priority)"], say: `${code("Reverse")} okreće samo hitnost. Dan i naziv idu naviše, kako jesu.` });
      steps.forEach((s, i) => {
        const d = decided(s.a, s.b, RIGHT), early = d.key && d.key !== "name";
        f.push({ ...s, asked: d.asked, look: pairLook(s), foot: foot(i + 1), hl: [d.key === "priority" ? "Reverse(t.priority)" : d.key === "day" ? "t.day" : "t.name.clone()"],
          say: `Za ${quote(s.a, "name")} i ${quote(s.b, "name")} prvo nastaju dva cela ključa. ${d.key ? `Odlučuje ${KEYS[d.key].serbian}: ${quote(s.a, d.key)} i ${quote(s.b, d.key)}.` : "Sva tri člana su ista, pa su prijave jednake."}${early ? " Obe kopije naziva su napravljene uzalud." : ""}` });
      });
      const wasted = steps.filter((s) => !["name", undefined].includes(decided(s.a, s.b, RIGHT).key)).length;
      f.push({ rows, asked: 0, look: () => "found", foot: foot(steps.length), answer: answer(rows), hl: ["tickets.sort_by_key("], say: `Spisak je ispravan. Poređenja je bilo ${code(steps.length)}, a kopija naziva ${code(2 * steps.length)}. Od toga nepotrebnih: ${code(2 * wasted)}, jer su ranije odlučili hitnost ili dan.` });
      return f;
    },
    draw: (f) => [...table(f, RIGHT), ...ladder(f, RIGHT, { value: (t, k) => (k === "priority" ? `Reverse(${t[k]})` : t[k]), skipped: "uzalud", built: true })],
  };

  // ---------- 3. lanac ----------
  const HL = { priority: "b.priority.cmp(&a.priority)", day: "a.day.cmp(&b.day)", name: "a.name.cmp(&b.name)" };
  const chained = {
    id: "lanac", tab: "3. then_with", name: "cmp i then_with", file: "chained", title: "Sledeće pitanje samo ako je prethodno nerešeno", height: 310, best: true,
    lead: "Svaki ključ daje <code>Ordering</code>, a <code>then_with</code> ih nadovezuje: dok je odgovor <code>Equal</code>, pita se sledeći.",
    pro: "Pravilo ima ime, ne zavisi od rasporeda polja i ništa ne kopira", con: "Novo polje se ne uključuje samo; zamenjene strane a i b treba primetiti",
    article: [
      ["Ideja", `
        <p>Poređenje dve vrednosti ima tri odgovora: <code>Less</code>, <code>Greater</code> i <code>Equal</code>. Prva dva su odluka, a treći znači „ne umem da ih razdvojim, pitaj dalje“. Metoda <code>then_with</code> je baš to: ako je levo odluka, vraća nju, a ako je <code>Equal</code>, poziva zatvorenje i vraća njegov odgovor.</p>
        <p>Funkcija <code>by_urgency</code> se zato čita kao pravilo iz zadatka, red po red.</p>`],
      ["Zašto ne then", `
        <p>Postoji i <code>then</code>, koji prima gotov <code>Ordering</code>. Njegov argument se izračuna uvek, i kad je hitnost već odlučila. Za dva broja je to svejedno. Za tekst ili ključ koji se računa, <code>then_with</code> posao preskoči. Test <code>then_with_is_lazy</code> to potvrđuje: zatvorenje koje bi palo iza <code>Less</code> se ne pozove.</p>`],
      ["Smer po ključu", `
        <p>Hitnost ide naniže, pa su joj strane zamenjene: <code>b.priority.cmp(&amp;a.priority)</code>. Isto se može napisati i kao <code>a.priority.cmp(&amp;b.priority).reverse()</code>, što je duže, ali se teže previdi. Važno je da se okrene samo taj ključ. Šta se desi kad <code>reverse</code> stoji na kraju lanca, pokazuje slika u tabu „Dublje“.</p>`],
      ["Pozajmice ovde ne smetaju", `
        <p><code>sort_by</code> funkciji daje <code>&amp;Ticket</code> i <code>&amp;Ticket</code>, a od nje uzima samo <code>Ordering</code>. Ništa što pokazuje u prijavu ne izlazi iz funkcije, pa nazivi mogu da se uporede na mestu, bez ijedne kopije.</p>`],
      ["Isto pravilo na tipu", `
        <p>Za <code>BTreeSet</code>, ključ <code>BTreeMap</code>-e i <code>BinaryHeap</code> potreban je <code>Ord</code> na tipu. Tada se <code>cmp</code> svodi na <code>by_urgency(self, other)</code>, a <code>partial_cmp</code> na <code>Some(self.cmp(other))</code>. Pravilo ostaje na jednom mestu, i opet ne zavisi od reda polja. Test <code>the_rule_moves_to_a_type</code> tako puni i skup i gomilu.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljen ključ.</b> Novo polje niko ne traži. Ako dve različite prijave daju <code>Equal</code>, sortiran niz ih ostavi u zatečenom redu, a skup drugu odbaci.</li>
        <li><b>Zamenjene strane na pogrešnom ključu.</b> <code>b.day.cmp(&amp;a.day)</code> se prevodi i daje najnovije prve. To hvata samo test.</li>
        <li><b><code>sort_unstable_by</code></b> jednakim prijavama ne čuva zatečeni red. Kad poslednji ključ razdvaja sve, razlike nema.</li></ul>`],
    ],
    frames(input) {
      const { tickets } = input, f = [], { steps, rows } = insertion(tickets, RIGHT);
      let asked = 0;
      f.push({ rows: tickets, asked: 0, foot: "pitanja: 0, kopija naziva: 0", hl: ["pub fn by_urgency(a: &Ticket, b: &Ticket) -> Ordering {"], say: `Pravilo je obična funkcija sa imenom. Dobija dve prijave i kaže koja ide prva. ${code("sort_by")} je zove za svaki par koji poredi.` });
      steps.forEach((s, n) => {
        const d = decided(s.a, s.b, RIGHT);
        for (let i = 0; i < d.asked; i++) {
          const k = RIGHT[i], c = KEYS[k].cmp(s.a, s.b), end = i === d.asked - 1;
          asked++;
          f.push({ ...s, result: end ? s.result : null, asked: i + 1, look: pairLook(s), foot: `pitanja: ${asked}, kopija naziva: 0`, hl: [HL[k]],
            say: `${i ? "" : `${quote(s.a, "name")} i ${quote(s.b, "name")}. `}${KEYS[k].serbian[0].toUpperCase()}${KEYS[k].serbian.slice(1)} ${quote(s.a, k)} i ${quote(s.b, k)}: ${code(word(c))}. ${c ? (i === 2 ? "Odlučio je poslednji ključ." : n ? "Dalje se ne pita." : `Dalje se ne pita, a ostala zatvorenja se i ne pozovu.`) : end ? "Ni poslednji ključ ih ne razdvaja, pa ostaju kako su stigle." : n ? "Pita se sledeći ključ." : `To nije odluka, pa ${code("then_with")} pita sledeći ključ.`}` });
        }
      });
      const most = steps.length * 3;
      f.push({ rows, asked: 0, look: () => "found", foot: `pitanja: ${asked}, kopija naziva: 0`, answer: answer(rows), hl: ["tickets.sort_by(by_urgency);"], say: `Spisak je ispravan. Od najviše ${code(most)} pitanja postavljeno je ${code(asked)}, a nijedan naziv nije kopiran. Polja u ${code("Ticket")} mogu da promene mesto, a redosled ostaje isti.` });
      return f;
    },
    draw: (f) => [...table(f, RIGHT), ...ladder(f, RIGHT, { names: (k) => (k === "priority" ? "priority ↓" : `${k} ↑`) })],
  };

  const compare = {
    verdictTitle: "Izabrano: cmp i then_with",
    verdict: () => `<p>Izveden <code>Ord</code> otpada za ovaj zadatak, jer pravilo o kome služba odlučuje krije u rasporedu polja, a on se menja iz sasvim drugih razloga. Torka i lanac su oba tačni i oba pravilo pišu otvoreno. Lanac je izabran zato što je treći ključ tekst: on ga poredi na mestu, a torka mora da ga kopira.</p>
      <ul><li><b>Gde izabrano gubi:</b> kad su svi ključevi <code>Copy</code>, na primer samo hitnost i dan. Tada je torka u <code>sort_by_key</code> kraća, a smer se vidi iz reči <code>Reverse</code>, bez poređenja ko je <code>a</code>, a ko <code>b</code>.</li>
      <li><b>I gde još:</b> kad je poredak značenje samog tipa, kao kod verzije ili datuma. Tu je <code>derive</code> pošteniji: jedan je, važi svuda, i uz izveden <code>Eq</code> se sa jednakošću uvek slaže.</li>
      <li><b>Nijedno ne štiti od pogrešnog smera.</b> Za to treba test sa dve prijave različite hitnosti.</li>
      <li><b>Brzina nije merena.</b> Prebrojane su samo kopije ključa.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>derive(Ord)</th><th>torka</th><th>then_with</th></tr></thead><tbody>
        <tr><td>polja strukture dobiju drugačiji raspored</td><td>redosled se promeni, bez poruke</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>novo polje „sprat“, bez uticaja na redosled</td><td>postane ključ na mestu gde je napisano</td><td>ništa</td><td>ništa</td></tr>
        <tr><td>„sprat“ treba da bude drugi ključ</td><td>polje na drugo mesto</td><td>još jedan član torke</td><td>još jedan red u lancu</td></tr>
        <tr><td>drugi ekran, red po nazivu</td><td>tip ima jedan <code>Ord</code>, pa treba omotač ili drugi oblik</td><td>druga torka na tom mestu</td><td>druga funkcija</td></tr>
        <tr><td>najnovije prve umesto najstarijih</td><td><code>Reverse</code> u tipu, i <code>.0</code> svuda gde se čita dan</td><td><code>Reverse</code> u torki</td><td>zamenjene strane u jednom redu</td></tr>
        <tr><td>ključ postane decimalan broj</td><td>ne prevodi se (E0277)</td><td>ne prevodi se bez omotača</td><td><code>total_cmp</code> u tom redu</td></tr></tbody></table>
        <p>Za poslednji red vidi <a href="../total_order/index.html">Total order for floats</a>.</p>`],
      ["Iz standardne biblioteke", `
        <p><code>std::net::SocketAddrV4</code> ima poredak sa dva ključa: prvo adresa, pa port. Tako <code>10.0.0.1:443</code> ide ispred <code>10.0.0.2:80</code>, iako je port veći. To je primer poretka koji pripada samom tipu, i potvrđuje ga test <code>socket_address_is_a_two_key_order</code>.</p>
        <p>Isto pravilo, prvi član koji se razlikuje odlučuje, važi i za torke, nizove i <code>Vec</code>. Kod spiskova različite dužine, ako je kraći početak dužeg, kraći je manji.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Više sortiranja zaredom.</b> <code>sort</code> čuva red jednakih, pa se isti spisak dobije i kad se sortira prvo po nazivu, zatim po danu i na kraju po hitnosti. Radi, ali ključevi se čitaju unazad, i sa <code>sort_unstable</code> prestane da važi.</li>
        <li><b>Niz uslova <code>if a.priority != b.priority</code>.</b> Ista ideja kao lanac, napisana ručno. Greši se na istom mestu, a duža je.</li>
        <li><b>Jedan broj od svih ključeva,</b> na primer <code>hitnost * 100 - dan</code>. Radi dok neki ključ ne izađe iz opsega koji je neko pretpostavio, a tekst u njega ne može da uđe.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const consumers = {
    label: "Ko čita odgovor Equal", height: 260,
    frames: () => [
      { say: "Pravilo kome je zaboravljen naziv. Prijave <code>server</code> i <code>disk</code> imaju istu hitnost i isti dan, pa za njih kaže <code>Equal</code>." },
      { sort: ["server", "disk"], say: "<code>sort_by</code> to čita kao „ostavi ih kako su stigle“. Obe prijave su tu, samo red između njih zavisi od ulaza." },
      { sort: ["server", "disk"], set: ["server"], say: "<code>BTreeSet</code> isti odgovor čita kao „to već imam“. <code>insert</code> vrati <code>false</code>, i prijave <code>disk</code> više nema." },
      { full: true, sort: ["disk", "server"], set: ["disk", "server"], say: "Sa trećim ključem odgovor je <code>Greater</code>, i oba mesta čuvaju obe prijave. Zato poslednji ključ treba da razlikuje sve što nije isto." },
    ],
    draw(f) {
      const R = { x: 16, y: 88, w: 222, h: 76 }, S = { x: 380, y: 34, w: 150, h: 70 }, B = { x: 380, y: 160, w: 150, h: 70 };
      const m = [
        ...box("r", R, f.full ? "hitnost, dan, naziv" : "hitnost, dan", { lines: ["server prema disk:", f.full ? "Greater" : "Equal"], state: f.full ? "found" : "compare" }),
        ...box("s", S, "sort_by", { lines: ["zadrži red"], state: f.sort ? "active" : "idle" }), ...box("b", B, "BTreeSet", { lines: ["zadrži jednu"], state: f.set ? "active" : "idle" }),
        ...wire("rs", R, S, { state: f.sort ? "active" : "idle" }), ...wire("rb", R, B, { state: f.set ? "active" : "idle" }),
      ];
      (f.sort ?? []).forEach((t, i) => m.push(mark.cell(`s_${t}`, 566 + i * 90, 50, 82, 38, t, { size: 14, state: f.full ? "found" : "seen" })));
      (f.set ?? []).forEach((t, i) => m.push(mark.cell(`b_${t}`, 566 + i * 90, 176, 82, 38, t, { size: 14, state: f.full ? "found" : "seen" })));
      if (f.set?.length === 1) m.push(mark.cell("lost", 656, 176, 82, 38, "disk", { size: 14, state: "compare" }), label("lostt", 697, 236, "odbačena", { anchor: "middle" }));
      return m;
    },
  };
  const T = { lift: "hitnost 5, dan 9", disk: "hitnost 5, dan 2", boja: "hitnost 1, dan 4" };
  const reverse = {
    label: "Šta tačno okreće reverse", height: 230,
    frames: () => [
      { text: "a.priority.cmp(&b.priority).then(a.day.cmp(&b.day))", order: ["boja", "disk", "lift"], bad: ["boja", "disk", "lift"], say: "Bez okretanja je najmanje hitna prijava prva. Treba okrenuti hitnost, a dan ostaviti." },
      { text: "a.priority.cmp(&b.priority).then(a.day.cmp(&b.day)).reverse()", order: ["lift", "disk", "boja"], bad: ["lift", "disk"], say: "<code>reverse</code> na kraju okreće gotov odgovor, dakle oba ključa. Hitne jesu gore, ali je novija prijava, dan 9, ispred starije." },
      { text: "a.priority.cmp(&b.priority).reverse().then(a.day.cmp(&b.day))", order: ["disk", "lift", "boja"], bad: [], say: "Odmah iza prvog ključa okreće samo njega. Dan i dalje ide naviše, i starija prijava je prva." },
      { text: "b.priority.cmp(&a.priority).then(a.day.cmp(&b.day))", order: ["disk", "lift", "boja"], bad: [], short: true, say: "Zamenjene strane daju isto, kraće. Zato vredi komentar pored tog reda: jedno slovo nosi celo pravilo." },
    ],
    draw: (f) => [
      mark.cell("e", 16, 24, 728, 44, f.text, { size: 15, state: f.bad.length ? "compare" : "active" }), label("l", 16, 104, "spisak, prva prijava je levo"),
      ...f.order.flatMap((t, i) => box(`t_${t}`, { x: 16 + i * 248, y: 122, w: 232, h: 70 }, t, { lines: [T[t]], size: 15, small: 13, state: f.bad.includes(t) ? "compare" : "found" })),
    ],
  };

  LC.start({
    title: "Multi-key ordering", group: "Traits and dispatch", home: "rust_patterns/index.html", strict: true,
    summary: "Redosled po više ključeva: derive(Ord) ga krije u rasporedu polja, torka kopira tekst, a cmp i then_with ga pišu otvoreno.",
    input: {
      fields: [{ id: "tickets", label: "hitnost, dan i naziv", size: 46 }],
      presets: [
        { label: "Dve se razlikuju samo po nazivu", values: { tickets: "3 7 server, 1 2 boja, 3 4 mreza, 3 7 disk" } },
        { label: "Različita hitnost", values: { tickets: "2 9 lift, 5 9 server, 4 1 brava" } },
        { label: "Ista hitnost", values: { tickets: "3 12 lift, 3 5 server, 3 8 disk, 3 5 brava" } },
        { label: "Abeceda i hitnost se slažu", values: { tickets: "4 3 disk, 5 3 brava, 1 3 server" } },
        { label: "Dve iste prijave", values: { tickets: "2 6 disk, 5 1 server, 2 6 disk" } },
      ],
      parse({ tickets }) {
        const list = tickets.split(",").map((t) => t.trim()).filter(Boolean).map((t, id) => {
          const hit = /^([1-5])\s+(\d{1,2})\s+([a-z]{1,8})$/.exec(t);
          if (!hit || Number(hit[2]) < 1 || Number(hit[2]) > 31) throw new Error(`„${t}“: piši hitnost od 1 do 5, dan od 1 do 31 i naziv malim slovima bez kvačica, na primer „3 7 server“.`);
          return { id, priority: Number(hit[1]), day: Number(hit[2]), name: hit[3] };
        });
        if (list.length < 2 || list.length > MAX) throw new Error(`Za prikaz: od 2 do ${MAX} prijava, odvojenih zarezom.`);
        return { tickets: list };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), some = ["boja", "disk", "lift", "mreza", "server"];
        return { tickets: Array.from({ length: 2 + pick(MAX - 1) }, (_, id) => ({ id, priority: 1 + pick(5), day: 1 + pick(4), name: some[pick(5)] })) };
      },
      // Izveden Ord ređa po nazivu, jer je tako premešten; od njega se to i traži. Provera ide preko teksta, a ne istim poređenjem.
      valid({ tickets }, got, scene) {
        const two = (n) => String(n).padStart(2, "0");
        const key = scene.id === "izveden" ? (t) => `${t.name.padEnd(9)}${9 - t.priority}${two(t.day)}` : (t) => `${9 - t.priority}${two(t.day)}${t.name}`;
        const want = tickets.map((t) => [key(t), `${t.priority} ${t.day} ${t.name}`]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
        return got === want.map((x) => x[1]).join(", ");
      },
    },
    scenes: [task, derived, tuple, chained],
    compare,
    deep: {
      title: "Multi-key ordering, dublje",
      figures: { "Struktura": consumers, "Rešenje": reverse },
      article: [
        ["Problem", `
          <p>Skoro nijedan spisak u stvarnom programu nije uređen po jednom ključu. Čim prvi ključ ima jednake vrednosti, neko mora da kaže šta dalje, a svaki ključ ima i svoj smer. Kad to pravilo nigde ne piše izričito, promeni ga onaj ko misli da menja nešto drugo.</p>`],
        ["Rešenje", `
          <p>Pravilo zapiši kao funkciju koja vraća <code>Ordering</code>, po jedan red za svaki ključ, i smer odredi na tom ključu, a ne na celom lancu. Slika pokazuje isti <code>reverse</code> na dva mesta u lancu i dva različita spiska.</p>`],
        ["Analogija", `
          <p>Tabela na takmičenju. Prvo se gledaju bodovi, i više je bolje. Kod istih bodova odlučuje vreme, i manje je bolje. Kod istog vremena ide žreb ili prezime. Pravilnik ključeve nabraja redom i za svaki kaže smer. Niko ih ne izvodi iz toga kojim su redom kolone odštampane na listiću.</p>`],
        ["Struktura", `
          <ul><li><b>Ključ</b>: vrednost koja se poredi, sa svojim smerom.</li>
          <li><b><code>Ordering</code></b>: odgovor jednog ključa. <code>Equal</code> znači da ključ nije odlučio.</li>
          <li><b><code>then_with</code></b>: spaja odgovore i pita dalje samo posle <code>Equal</code>.</li>
          <li><b>Potrošač</b>: <code>sort_by</code>, <code>min_by</code>, <code>BTreeSet</code> ili <code>BinaryHeap</code>. Svaki konačan <code>Equal</code> čita na svoj način, kao na slici.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Spiskovi za ljude: prijave, porudžbine, rang-liste, rezultati pretrage.</li>
          <li>Red po prioritetu, gde kod istog prioriteta treba da izađe onaj ko duže čeka.</li>
          <li>Svaki izlaz koji se poredi u testu ili čuva u fajlu: poslednji ključ koji razdvaja sve čini ga ponovljivim.</li></ul>
          <p>Nije potrebno kad je ključ jedan i jedinstven, na primer broj porudžbine. Tu je dovoljan <code>sort_by_key(|o| o.id)</code>.</p>`],
        ["Kako se primenjuje", `
          <ol><li>Napiši pravilo rečima, sa smerom uz svaki ključ, i pitaj šta kad su svi jednaki.</li>
          <li>Prevedi ga red po red: prvi ključ <code>cmp</code>, svaki sledeći <code>then_with</code>.</li>
          <li>Za ključ koji ide naniže zameni strane ili dodaj <code>reverse()</code> odmah iza njega, i to napiši u komentaru.</li>
          <li>Funkciji daj ime po pravilu, <code>by_urgency</code>, a ne po mestu gde se koristi.</li>
          <li>Kad pravilo treba skupu ili gomili, napiši <code>impl Ord</code> koji je zove, i proveri da <code>Eq</code> kaže jednako tačno onda kad i <code>cmp</code>.</li>
          <li>U testu za svaki ključ imaj par koji se razlikuje samo po njemu.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pravilo o hitnosti se menja samo tamo gde piše, i u izmeni se vidi kao izmena pravila.</li>
          <li><b>Za:</b> isti tip može da ima više poredaka, svaki kao svoju funkciju.</li>
          <li><b>Za:</b> tekst se poredi na mestu, bez kopija.</li>
          <li><b>Protiv:</b> novo polje se lako zaboravi, jer ga ništa ne traži. Kod <code>derive</code> je obrnuto: uđe i kad ne treba.</li>
          <li><b>Protiv:</b> <code>a</code> i <code>b</code> se razlikuju za jedno slovo, i pogrešan smer izgleda isto kao ispravan.</li></ul>`],
        ["Veze sa drugim stranicama", `
          <ul><li><a href="../total_order/index.html"><b>Total order for floats</b></a>: kad jedan od ključeva nije ceo broj, i kad poređenje sme da nema odgovor.</li>
          <li><a href="../hash_eq_contract/index.html"><b>Hash and Eq that agree</b></a>: isti zahtev da se dva trait-a slože, za mape bez reda.</li>
          <li><a href="../newtype/index.html"><b>Newtype</b></a>: omotač preko tuđeg ili zajedničkog tipa, kad mu za jednu gomilu treba drugačiji <code>Ord</code>.</li>
          <li><a href="../../data_structures/binary_heap/index.html"><b>Binary heap</b></a>: gde se <code>Ord</code> sa tipa koristi pri svakom umetanju.</li>
          <li><a href="../../concepts/ordering.html"><b>Ordering</b></a>, <a href="../../concepts/reverse.html"><b>Reverse</b></a> i <a href="../../concepts/sort-by.html"><b>sort_by</b></a>: osnove na kojima ovo stoji.</li><li><a href="../cached_sort_key/index.html"><b>Cached sort key</b></a>: kad je ključ skup, pravi se jednom po elementu umesto u svakom poređenju.</li></ul>`],
        ["Dokumentacija", `
          <p><a href="https://doc.rust-lang.org/std/cmp/trait.Ord.html#derivable" target="_blank" rel="noopener">Ord, odeljak Derivable</a>, <a href="https://doc.rust-lang.org/std/cmp/enum.Ordering.html#method.then_with" target="_blank" rel="noopener">Ordering::then_with</a>, <a href="https://doc.rust-lang.org/std/cmp/struct.Reverse.html" target="_blank" rel="noopener">Reverse</a> i <a href="https://doc.rust-lang.org/std/primitive.slice.html#method.sort_by_key" target="_blank" rel="noopener">slice::sort_by_key</a>.</p>`],
      ],
    },
  });
})();
