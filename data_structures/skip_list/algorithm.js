// Skip list: uređena lista sa brzim trakama. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CW = 38, P = 64, X0 = 64, H = 32, LP = 36, Y0 = 220, HEIGHT = 318, SEED = 312, MAX = 20;
  const code = (s) => `<code>${s}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const times = (n) => `${n} ${plural(n, "poređenje", "poređenja", "poređenja")}`;
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const ARENA = "../../rust_patterns/arena_indices/index.html", BTREE = "../b_tree/index.html";

  // ---------- model ----------
  /** Isti generator kao u Rustu: xorshift nad 32 bita. */
  function coins() {
    let r = SEED;
    return () => {
      r ^= r << 13; r ^= r >>> 17; r ^= r << 5;
      return { height: Math.min(31 - Math.clz32(r & -r) + 1, MAX), bits: (r >>> 0).toString(2).padStart(32, "0").slice(-5) };
    };
  }
  const sorted = (keys) => [...keys].sort((a, b) => a - b);
  /** Čvorovi sa visinama iz generatora, po redu dodavanja; `id` je redni broj u `nodes` (0 je ulaz). */
  const towers = (keys) => { const toss = coins(); return keys.map((key, i) => ({ id: i + 1, key, ...toss() })); };
  const inOrder = (nodes) => [...nodes].sort((a, b) => a.key - b.key);
  const ENTRY = { id: 0, key: -Infinity, height: Infinity };
  const levelsOf = (nodes) => Math.max(0, ...nodes.map((n) => n.height));
  /** Ko je iza čvora na nivou. */
  const after = (nodes, node, level) => inOrder(nodes).find((n) => n.key > node.key && n.height > level);
  /** Put pretrage, korak po korak: `go` je skok udesno, inače silazak. */
  function search(nodes, key) {
    const steps = [], before = [];
    let at = ENTRY, cmp = 0;
    for (let level = levelsOf(nodes) - 1; level >= 0; level--) {
      for (;;) {
        const next = after(nodes, at, level), go = !!next && next.key < key;
        if (next) cmp++;
        steps.push({ level, at, next, go, cmp });
        if (!go) break;
        at = next;
      }
      before[level] = at;
    }
    const next = nodes.length ? after(nodes, at, 0) : undefined;
    return { steps, before, cmp, hit: next && next.key === key ? next : null };
  }
  const edge = (level, from) => `${level}_${from.id}`;
  const walked = (steps) => Object.fromEntries(steps.filter((s) => s.go).map((s) => [edge(s.level, s.at), "active"]));
  const answerOf = ({ keys, find }) => `${sorted(keys).join(" ")}; ${find}: ${keys.includes(find) ? "ima" : "nema"}`;

  // ---------- crtež ----------
  const colX = (i) => X0 + i * P, levelY = (l) => Y0 - (l + 1) * LP;
  /**
   * Kule: donji red su ključevi, iznad je po jedno polje za svaki nivo. `look(node, level)` daje stanje polja
   * (nivo -1 je ključ), `edges` stanje strelica, `sub(node)` natpis ispod ključa.
   */
  function picture(nodes, { levels = levelsOf(nodes), look = () => "idle", edges = {}, sub = () => undefined } = {}) {
    const row = [ENTRY, ...inOrder(nodes)], out = [];
    for (let l = 0; l < levels; l++) out.push(label("lv" + l, 8, levelY(l) + 21, `nivo ${l}`));
    row.forEach((n, i) => {
      const x = colX(i), tall = Math.min(n.height, levels);
      out.push(mark.cell("k" + n.id, x, Y0, CW, H, n.id ? String(n.key) : "ulaz", { size: n.id ? 17 : 13, state: look(n, -1), sub: sub(n) }));
      for (let l = 0; l < tall; l++) {
        out.push(mark.cell(`t${n.id}_${l}`, x, levelY(l), CW, H, "", { state: look(n, l) }));
        const j = row.findIndex((m, k) => k > i && m.height > l);
        if (j > 0) out.push(mark.link(`e${edge(l, n)}`, x + CW, levelY(l) + H / 2, colX(j) - 2, levelY(l) + H / 2, { arrow: true, state: edges[edge(l, n)] ?? "idle" }));
      }
    });
    return out;
  }
  const top = (left, right) => [...(left ? [label("top", 8, 30, left)] : []), ...(right ? [mark.text("cnt", W - 12, 30, right, { anchor: "end", size: 15, cls: "strong" })] : [])];
  const foot = (text) => (text ? [label("foot", 8, 302, text)] : []);

  // ---------- zadatak ----------
  const perfect = (keys, limit) => sorted(keys).map((key, i) => { const at = i + 1; return { id: keys.indexOf(key) + 1, key, height: Math.min(limit, 31 - Math.clz32(at & -at) + 1) }; });
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Kako preskočiti deo povezane liste", height: HEIGHT,
    lead: "Uređenoj listi se dodaju brze trake. Pretraga postane kratka, ali jedno dodavanje pokvari sve trake. Na slici se vidi i zašto, i koja izmena pravila to popravlja.",
    article: [
      ["Šta se traži", `
        <p>Uređen skup brojeva sa četiri operacije: dodaj, obriši, proveri da li postoji, i prođi redom. ${concept("btreeset", "BTreeSet")} u Rustu to već radi. Ovde je pitanje kako se takva struktura pravi od ničega, i to od najprostijeg mogućeg dela: ${concept("povezana-lista", "povezane liste")}.</p>
        <p>Unos je spisak ključeva redom kojim se dodaju, i jedan ključ koji se na kraju traži. Odgovor su ključevi po veličini i da li traženi postoji.</p>`],
      ["Zašto uređenost listi ne pomaže", `
        <p>U uređenom nizu ${concept("binarna-pretraga", "binarna pretraga")} gleda u sredinu i odbacuje polovinu. Lista nema sredinu: do nje se stiže samo preko svih čvorova ispred. Uređenost dozvoljava samo da se stane ranije, kad naiđe veći ključ, a to u proseku skrati put na pola. I dalje je O(n).</p>
        <p>Rešenje je da se do sredine napravi prečica. Druga lista, iznad prve, vezuje svaki drugi čvor; treća svaki četvrti. Pretraga ide najvišom dok može, pa siđe. Sa dovoljno traka se na svakoj odbaci pola ostatka, i to <b>jeste</b> binarna pretraga, samo zapisana vezama umesto računanjem mesta.</p>`],
      ["Ključno zapažanje", `
        <p>„Svaki drugi“ je pravilo o <b>mestu</b> u listi. Kad se na početak doda jedan ključ, svima iza njega se mesto pomeri za jedan: parni postanu neparni, i skoro svaka kula ima pogrešnu visinu. Popravka je O(n), pa je prečica bila uzaludna.</p>
        <p>Ali pretrazi ne treba baš svaki drugi. Dovoljno je da ih gore bude <b>oko</b> polovine i da su <b>približno</b> ravnomerno raspoređeni. To se dobija i bez gledanja u mesto: svaki ključ jednom baci novčić i zadrži visinu zauvek. Tuđe dodavanje je onda ne menja.</p>
        <p>To je cela ideja: tačno pravilo koje je skupo za održavanje menja se pravilom koje važi u proseku i koje niko ne mora da održava.</p>`],
      ["Šta se time gubi", `
        <p>Garancija. ${concept("uravnotezeno-stablo", "Uravnoteženo stablo")} ima O(log n) za svaki ulaz, a ovde je O(log n) samo očekivano: ako svi novčići padnu isto, struktura je obična lista. Koliko je to verovatno, piše u tabu „Dublje“.</p>`],
    ],
    frames(input) {
      const { keys, find } = input, f = [], n = keys.length;
      const go = (nodes) => { const s = search(nodes, find); return { nodes, edges: walked(s.steps), cmp: s.cmp, seen: [0, ...s.steps.filter((x) => x.go).map((x) => x.next.id)], stop: s.steps.at(-1).next?.id }; };
      const flat = perfect(keys, 1), first = search(flat, find).cmp;
      f.push({ nodes: flat, top: "uređena lista", say: `Uređena lista, ključeva: ${n}. Traži se <b>${find}</b>. Svaki čvor zna samo ko je sledeći, pa se ne može skočiti na sredinu kao u nizu.` });
      f.push({ ...go(flat), top: "jedna traka", say: `Pretraga ide od ulaza, čvor po čvor, dok ne naiđe na ključ koji nije manji od ${find}. Za to treba ${times(first)}. Dvaput duža lista bi u proseku tražila dvaput više.` });
      let last = first, limit = 1;
      while (2 ** limit <= n) {
        limit++;
        const g = go(perfect(keys, limit)), every = 2 ** (limit - 1);
        f.push({ ...g, top: `${limit} trake, tačno raspoređene`, say: limit === 2 ? `Iznad je dodata traka koja staje na <b>svakom drugom</b> čvoru. Ide se gore dok sledeći ključ nije prevelik, pa se siđe i nastavi od istog mesta. Sada: ${times(g.cmp)}${g.cmp < last ? `, ranije ${last}` : g.cmp > last ? `, dok je bez trake bilo ${last}: na kratkom putu silazak ume da košta više nego što uštedi` : ", isto kao bez nje"}.` : `Još jedna traka, za <b>svaki ${every}.</b> čvor: ${times(g.cmp)}${g.cmp > last ? `, jedno više nego pre: za ovoliko ključeva bi ih bilo dosta i bez nje` : ""}. Svaka nova traka skoči dvaput dalje od prethodne, pa za n ključeva treba oko log n traka, i na svakoj najviše korak-dva.` });
        last = g.cmp;
      }
      const extra = Math.min(...keys) - 1, old = perfect(keys, limit), more = perfect([...keys, extra], limit);
      const broken = more.filter((m) => m.key !== extra && old.find((o) => o.key === m.key).height !== m.height).map((m) => m.id);
      f.push({ nodes: more, fresh: n + 1, broken, top: `dodat je ${extra}`, say: `Dodaje se ${extra}, na početak. „Svaki drugi“ zavisi od <b>mesta</b>, a mesto se promenilo svima iza njega. Da bi pravilo ostalo tačno, visinu mora da promeni ${broken.length} od ${n} starih čvorova (označeni su). To je O(n) po dodavanju, isto kao da se lista ceo put prelazi.` });
      f.push({ nodes: towers(keys), top: "visine iz novčića", say: "Zato se pravilo menja: visina ne zavisi od mesta nego od <b>novčića</b>. Svaki ključ ga baca kad stigne, i ide sprat više dok pada glava. U proseku je gore opet oko polovine čvorova, samo nisu baš svaki drugi." });
      f.push({ nodes: towers([...keys, extra]), fresh: n + 1, top: `dodat je ${extra}`, answer: answerOf(input), say: `Isti ključ ${extra} se opet dodaje na početak. Sada se menja <b>samo njegova kula</b>; sve ostale su kakve su bile. Skup iz unosa je ${sorted(keys).join(", ")}, a ${find} ${keys.includes(find) ? "postoji" : "ne postoji"}.` });
      return f;
    },
    draw(f) {
      const look = (n, l) => (f.fresh === n.id && n.id ? "active" : f.broken?.includes(n.id) ? "compare" : f.stop === n.id && l < 1 && n.id ? "compare" : f.seen?.includes(n.id) && l < 0 ? "seen" : "idle");
      return [...top(f.top, f.cmp != null ? `poređenja: ${f.cmp}` : f.broken ? `promenjeno kula: ${f.broken.length}` : f.fresh ? "promenjeno starih kula: 0" : ""), ...picture(f.nodes, { look, edges: f.edges })];
    },
  };

  // ---------- zajednički kadrovi za oba rešenja ----------
  /** `make(keys)` daje čvorove, `lines` redove koda, `added`, `step` i `end` tekst. */
  function play(input, { make, lines, start, added, step, end }) {
    const { keys, find } = input, f = [];
    let total = 0;
    f.push({ nodes: [], top: "prazno", total, hl: lines.start, say: start });
    keys.forEach((key, i) => {
      const before = make(keys.slice(0, i)), nodes = make(keys.slice(0, i + 1)), s = search(before, key), node = nodes[i];
      total += s.cmp;
      const edges = {};
      for (let l = 0; l < node.height; l++) { edges[edge(l, node)] = "found"; edges[edge(l, s.before[l] ?? ENTRY)] = "found"; }
      f.push({ nodes, fresh: node.id, edges: { ...walked(s.steps), ...edges }, top: `dodaje se ${key}`, total, hl: lines.add(node), say: added({ key, i, node, cmp: s.cmp, left: s.before[0] ?? ENTRY, right: after(nodes, node, 0) }) });
    });
    const nodes = make(keys), s = search(nodes, find);
    s.steps.forEach((x, i) => f.push({ nodes, at: x.at.id, level: x.level, next: x.next?.id, edges: walked(s.steps.slice(0, i + 1)), top: `traži se ${find}`, cmp: x.cmp, total, hl: lines.step(x), say: step(x, find, i === 0) }));
    f.push({ nodes, hit: s.hit?.id, at: s.hit ? undefined : s.before[0].id, level: 0, edges: walked(s.steps), top: s.hit ? `${find} postoji` : `${find} ne postoji`, done: true, cmp: s.cmp, total, hl: lines.end, answer: answerOf(input), say: end(s, input, total) });
    return f;
  }
  function drawPlay(f) {
    const look = (n, l) => {
      if (f.hit === n.id && n.id) return "found";
      if (f.fresh === n.id) return "active";
      if (f.at === n.id && (l === f.level || l < 0)) return "active";
      if (!f.done && f.next === n.id && n.id && (l === f.level || l < 0)) return "compare";
      return "idle";
    };
    return [...top(f.top, f.cmp != null ? `poređenja u pretrazi: ${f.cmp}` : `poređenja za dodavanje, ukupno: ${f.total}`),
      ...picture(f.nodes, { look, edges: f.edges, sub: (n) => `#${n.id}` }),
      ...foot("#broj je mesto čvora u nizu nodes: redosled dodavanja, a ne redosled po veličini")];
  }
  const where = (n) => (n.id ? `ključa ${n.key}` : "ulaza");

  // ---------- 1. uređena lista ----------
  const list = {
    id: "lista", tab: "1. Uređena lista", name: "Uređena lista", file: "sorted_list", title: "Jedna traka, čvor po čvor", height: HEIGHT,
    time: "O(n)", space: "O(n)",
    lead: "Čvorovi stoje u jednom Vec-u redom kojim su stigli, a redosled po veličini drže samo veze. Dodavanje ne pomera ništa, ali mesto mora da se nađe hodanjem.",
    pro: "Najmanje memorije i najkraći kod; promena su dva upisa, ma gde bila", con: "Do mesta se stiže samo hodanjem, pa je svaka operacija O(n)",
    article: [
      ["Ideja", `
        <p>Svaki čvor ima ključ i redni broj sledećeg. Ispred svih stoji poseban čvor bez ključa, „ulaz“. Zbog njega svaki pravi čvor ima prethodnika, pa dodavanje na početak i brisanje prvog nisu posebni slučajevi.</p>
        <p>Sve operacije počinju isto: nađi poslednji čvor sa <b>manjim</b> ključem (${code("before")}). Odgovor na „da li postoji“ je čvor odmah iza njega. Dodavanje ubacuje novi čvor između ta dva, a brisanje ga preskoči.</p>`],
      ["Redni brojevi umesto pokazivača", `
        <p>Svi čvorovi su u jednom ${code("Vec&lt;Node&gt;")}, a „pokazivač“ je mesto u njemu. Time nestaju ${code("Box")}, ${code("Option")} i pitanje ko koga poseduje: sve poseduje ${code("Vec")}. Dobici i cena su opisani na stranici <a href="${ARENA}">Arena indices</a>.</p>
        <ul><li><b>Oslobađanje je jedan korak.</b> Lista od ${code("Box")}-ova se briše rekurzivno, čvor po čvor, i kad je dugačka može da prepuni stack. Ovde se oslobodi jedan ${code("Vec")}, dakle jedan komad heap-a.</li>
        <li><b>Obrisano mesto mora da se pamti.</b> Iz sredine ${code("Vec")}-a se ne izbacuje, jer bi se svi brojevi iza pomerili. Zato se oslobođena mesta vezuju u drugu listu, kroz isto polje ${code("next")}.</li>
        <li><b>Prevodilac ne čuva od zastarelog broja.</b> Ko negde sačuva broj čvora koji je posle obrisan, može da dobije tuđ ključ. Zato brojevi ne izlaze iz strukture.</li></ul>`],
      ["Zašto je tačno", `
        <p>Pre svake operacije važi: idući od ulaza, ključevi strogo rastu. Dodavanje ubacuje ključ posle svih manjih i pre prvog koji nije manji, pa i dalje rastu. Brisanje izbaci jedan član rastućeg niza, a ostatak i dalje raste.</p>`],
      ["Zamke", `
        <ul><li><b>Redosled upisa pri dodavanju.</b> Prvo novi čvor dobije ${code("next")}, pa tek onda prethodnik pokaže na njega. Obrnuto bi se ostatak liste izgubio pre nego što ga iko zapamti.</li>
        <li><b>Najmanji broj kao oznaka.</b> Ulaz ima ${code("i32::MIN")} u polju za ključ, ali se on nikad ne poredi. Da se poredi, pravi ključ ${code("i32::MIN")} bi se pomešao sa ulazom; jedan test proverava baš to.</li></ul>`],
      ["Složenost", `
        <p>Pretraga prođe u proseku pola liste. Za 1.000 ključeva to je oko 500 poređenja, a za 10.000 oko 5.000. Pravljenje cele liste je zbir svih tih hodanja, dakle O(n²). Memorija je 8 bajtova po ključu: četiri za ključ i četiri za vezu.</p>
        <p>U merenju pretraga raste i brže od broja poređenja. Susedi u listi nisu susedi u memoriji, pa duža lista češće čeka memoriju; to se na slici vidi iz brojeva ispod ključeva.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("u32")} umesto ${code("usize")} prepolovi vezu. Ograničenje je oko četiri milijarde čvorova.</li>
        <li>${code("u32::MAX")} znači „nema“. ${code("Option&lt;u32&gt;")} bi bio čitljiviji, ali zauzima 8 bajtova umesto 4.</li>
        <li>${code("std::iter::from_fn")} pravi iterator od zatvorenja koje pamti dokle je stiglo, bez posebnog tipa.</li></ul>`],
    ],
    frames: (input) => play(input, {
      make: (keys) => towers(keys).map((n) => ({ ...n, height: 1 })),
      lines: {
        start: ["let head = Node {"],
        add: () => ["let node = Node { key, next };", "self.nodes[at as usize].next = id;"],
        step: (x) => (x.go ? ["at = next;"] : ["if next == NONE || self.nodes[next as usize].key >= key {"]),
        end: ["self.holder(self.before(key), key).is_some()"],
      },
      start: "Na početku postoji samo ulaz, čvor bez ključa. Zbog njega će i najmanji ključ imati prethodnika.",
      added: ({ key, i, cmp, left, right }) => (i === 0 ? `Prvi ključ, ${key}. Nema sa čim da se poredi: ulaz dobija vezu ka njemu. U nizu ${code("nodes")} je na mestu 1.` : `Dodaje se ${key}. Hodanjem od ulaza, za ${times(cmp)}, nađeno je mesto posle ${where(left)}${right ? ` i pre ključa ${right.key}` : ", na kraju"}. ${i === 1 ? "Čvor se u <code>nodes</code> dopisuje na kraj; redosled po veličini čuvaju samo veze, i menjaju se dve." : "Opet se menjaju samo dve veze."}`),
      step: (x, find, first) => (x.go ? `${first ? "Pretraga kreće od ulaza. " : ""}Sledeći je ${x.next.key}, manji od ${find}: ide se na njega.${first ? " Ništa se ne preskače, jer čvor zna samo za prvog sledećeg." : ""}` : x.next ? `Sledeći je ${x.next.key}, a to nije manje od ${find}. Iza njega su samo još veći, pa se ovde staje.` : `Iza ${where(x.at)} nema više ničega: kraj liste.`),
      end: (s, { keys, find }, total) => `${s.hit ? `Na mestu gde se stalo je baš ${find}: <b>ima ga</b>` : `Na mestu gde bi ${find} morao da bude ga nema: <b>ne postoji</b>`}. Pretraga: ${times(s.cmp)}, a ključeva je ${keys.length}. Sva dodavanja zajedno: ${total}.`,
    }),
    draw: drawPlay,
  };

  // ---------- 2. skip list ----------
  const skip = {
    id: "skip", tab: "2. Skip list", name: "Skip list", file: "skip_list", title: "Kule iz novčića: udesno dok može, pa nadole", height: HEIGHT, best: true,
    time: "O(log n)", space: "O(n)",
    lead: "Svaki čvor pri dodavanju dobije nasumičnu visinu i postoji na toliko nivoa. Pretraga skače gornjim trakama i silazi kad bi preskočila cilj.",
    pro: "Logaritamska pretraga, dodavanje i brisanje bez ikakvog uravnotežavanja; menjaju se samo veze oko jednog čvora", con: "O(log n) je očekivano, a ne zagarantovano; skok često vodi na udaljeno mesto u memoriji",
    article: [
      ["Ideja", `
        <p>Nivo 0 je obična uređena lista sa svim ključevima. Nivo 1 je lista sa oko polovine njih, nivo 2 sa oko četvrtine. Čvor visine 3 postoji na nivoima 0, 1 i 2, i na svakom ima svoju vezu ka sledećem.</p>
        <p>Pretraga počinje na najvišem nivou. Ako je sledeći ključ manji od traženog, skoči na njega. Ako nije, ili ga nema, siđi nivo niže i nastavi <b>iz istog čvora</b>. Na nivou 0 se završi tačno ispred mesta gde ključ treba da bude.</p>`],
      ["Novčić i njegov generator", `
        <p>Visina je 1 plus broj uzastopnih glava. Umesto da se baca više puta, uzme se jedan nasumičan ${code("u32")}: svaki njegov bit je jedno bacanje, a broj nula na kraju je broj glava. ${code("trailing_zeros")} to prebroji. Zato …100 znači visinu 3.</p>
        <p>Generator je xorshift sa stalnim početkom. Isti niz dodavanja zato uvek daje iste kule, pa su test, animacija i merenje ponovljivi. Za podatke koje bira neko nepoznat to nije dobro: ko zna početak, zna i visine, pa može da briše baš visoke čvorove dok ne ostane obična lista. Tada početak treba da bude nasumičan, kao kod ${code("HashMap")} u standardnoj biblioteci.</p>`],
      ["Zašto je tačno", `
        <p>Visine ne utiču na odgovor, samo na brzinu. Skok udesno se pravi isključivo na ključ koji je <b>manji</b> od traženog, pa se cilj nikad ne preskoči. Nivo 0 sadrži sve ključeve, a tamo se staje pred prvim koji nije manji. I kad bi generator uvek vraćao 1, rezultat bi bio isti, samo spor.</p>`],
      ["Zašto dodavanje ne kvari ništa", `
        <p>Pretraga za svaki nivo zapamti čvor iz kog se sišlo (${code("path")}). To su tačno čvorovi čije veze prelaze preko novog mesta. Novi čvor se na svakom svom nivou ubaci iza zapamćenog, kao u običnoj listi. Prosečno su to dva nivoa, dakle četiri upisa.</p>
        <p>Nema ni rotacija ni deljenja. Kod <a href="${BTREE}">B-stabla</a> i ${concept("uravnotezeno-stablo", "uravnoteženih stabala")} promena ume da se proširi do korena; ovde nikad ne izađe iz jedne kule i njenih prethodnika.</p>`],
      ["Zamke", `
        <ul><li><b>Vraćanje na početak nivoa.</b> Posle silaska se nastavlja iz istog čvora. Ako se krene od ulaza, svi skokovi su bili uzalud.</li>
        <li><b>Nov najviši nivo.</b> Čvor može da bude viši od svih. Za te nivoe ${code("path")} ostaje na ulazu, jer je niz popunjen sa ${code("HEAD")}; to je razlog što ulaz ima svih 20 veza.</li>
        <li><b>Početno stanje 0.</b> Xorshift iz nule daje samo nule. Početak zato ne sme da bude 0.</li>
        <li><b>Novčić pre provere.</b> Baca se tek kad je jasno da ključ ne postoji. U suprotnom bi i neuspela dodavanja menjala kasnije kule.</li></ul>`],
      ["Složenost", `
        <p>Nivoa je oko log₂ n, a na svakom su u proseku dva koraka; dokaz je u tabu „Dublje“. Za milion ključeva to je oko 40 koraka naspram 500.000 u listi. Najgori slučaj je i dalje O(n), samo je krajnje neverovatan.</p>
        <p>Veza ima 1 + 1/2 + 1/4 + … = 2 po čvoru. Zajedno sa ključem, visinom i početkom veza, to je oko 20 bajtova po ključu. Obična lista ima 8.</p>`],
      ["Detalji u Rustu", `
        <ul><li><b>Veze svih čvorova su u jednom ${code("Vec&lt;u32&gt;")}.</b> Čvorovi su različitih visina, a struktura u Rustu ima stalnu veličinu. ${code("Vec")} u svakom čvoru bi značio po jedno zauzimanje heap-a za svaki ključ.</li>
        <li><b>Obrisana mesta su razvrstana po visini</b>, pa novi čvor visine 2 uzima staro mesto sa tačno dve veze. Nema ni traženja ni cepanja.</li>
        <li>${code("[const { Vec::new() }; MAX]")} pravi niz praznih ${code("Vec")}-ova, iako ${code("Vec")} nije ${code("Copy")}: izraz u ${code("const")} bloku sme da se ponovi.</li></ul>`],
    ],
    frames: (input) => play(input, {
      make: towers,
      lines: {
        start: ["links: vec![NONE; MAX],", "random: 312,"],
        add: () => ["let height = self.toss();", "self.links[new] = self.links[left];", "self.links[left] = id;"],
        step: (x) => (x.go ? ["at = next;"] : ["if next == NONE || self.nodes[next as usize].key >= key {", "path[level] = at;"]),
        end: ["self.holder(self.before(key)[0], key).is_some()"],
      },
      start: "Na početku postoji samo ulaz. On ima vezu na svakom nivou, ali dok nema ključeva nijedna ne vodi nikud, pa se nivoi i ne crtaju.",
      added: ({ key, i, node, cmp, left, right }) => {
        const h = node.height, coin = `Generator je dao broj koji se završava na ${code("…" + node.bits)}`;
        const tall = h === 1 ? "bez nule na kraju, pa je visina 1" : `nula na kraju: ${h - 1}, pa je visina ${h}`;
        return `${i === 0 ? `Prvi ključ, ${key}. ` : `Dodaje se ${key}, posle ${where(left)}${right ? ` i pre ključa ${right.key}` : ""} (${times(cmp)}). `}${coin}; ${tall}.${h > 1 ? " Čvor se uvezuje na svakom svom nivou, iza čvora iz kog se tu sišlo." : i === 1 ? " Menjaju se samo veze oko njega; tuđe kule ostaju kakve su." : ""}`;
      },
      step: (x, find, first) => `${first ? `Kreće se od ulaza, sa najvišeg nivoa (${x.level}). ` : ""}${x.go ? `Sledeći na nivou ${x.level} je ${x.next.key}, manji od ${find}: skače se na njega.` : `${x.next ? `Sledeći na nivou ${x.level} je ${x.next.key}, a to nije manje od ${find}` : `Na nivou ${x.level} iza ${where(x.at)} nema više ničega`}, pa se ${x.level ? "silazi u istom čvoru" : "ovde staje: ovo je najniži nivo"}.`}`,
      end: (s, { keys, find }, total) => { const plain = search(towers(keys).map((n) => ({ ...n, height: 1 })), find).cmp; return `${s.hit ? `Odmah iza je baš ${find}: <b>ima ga</b>` : `Odmah iza nije ${find}: <b>ne postoji</b>`}. Pretraga: ${times(s.cmp)}, a u običnoj listi na istom ulazu ${plain}.${s.cmp >= plain ? " Na ovako malo ključeva silazak sa nivoa na nivo pojede dobitak; on se vidi tek kad ih je više." : ""} Sva dodavanja zajedno: ${total}.`; },
    }),
    draw: drawPlay,
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const compare = {
    nLabel: "broj ključeva u skupu",
    layouts: [["trazenje", "pretraga"], ["dodavanje", "dodavanje, nasumičan red"], ["uzlazno", "dodavanje, uzlazan red"]],
    benchNote: "Nanosekunde <b>po jednoj operaciji</b>. Medijana do 15 krugova od po najmanje 8 ms, <code>cargo run --release</code>, svaki skup u novom procesu. Ključevi su <code>i32</code>; u pretrazi pola traženih ne postoji. Dodavanje je vreme pravljenja celog skupa podeljeno brojem ključeva. Lista preko 10.000 ključeva nije merena, jer raste sa n. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: Skip list",
    verdict(bench, num) {
      const r = (x) => num(x < 10 ? Math.round(x * 10) / 10 : Math.round(x)), N = 10000, M = 1000000;
      const find = at(bench.trazenje, N), big = at(bench.trazenje, M), add = at(bench.dodavanje, N), small = at(bench.dodavanje, 100), up = at(bench.uzlazno, M), mix = at(bench.dodavanje, M);
      const versus = (mine, other) => (mine <= other ? `${r(other / mine)} puta brži` : `${r(mine / other)} puta sporiji`);
      return `<p>Skip list je jedino od dva rešenja koje radi u očekivanom O(log n). Na ${num(N)} ključeva je u pretrazi ${versus(find.skip_list, find.sorted_list)} od liste (${r(find.skip_list)} ns prema ${r(find.sorted_list)} ns), a u dodavanju ${versus(add.skip_list, add.sorted_list)}.</p>
        <ul><li><b>Mali skup:</b> na 100 ključeva je pri dodavanju nasumičnim redom ${versus(small.skip_list, small.sorted_list)} od obične liste. Kula, novčić i pamćenje puta imaju svoju cenu i kad nema mnogo šta da se preskoči.</li>
        <li><b>Prema biblioteci:</b> od ${code("BTreeSet")}-a je u pretrazi ${versus(find.skip_list, find.std)} na ${num(N)} ključeva, i ${versus(big.skip_list, big.std)} na ${num(M)}. Skip list za skoro svako poređenje ide na drugo mesto u memoriji, a B-stablo ih većinu obavi u istom čvoru.</li>
        <li><b>Redosled je važan zbog memorije:</b> dodavanje ${num(M)} ključeva traje ${r(up.skip_list)} ns po ključu kad stižu uzlazno, a ${r(mix.skip_list)} ns kad stižu nasumično. Visine su iste u oba slučaja, ali su susedi u listi samo u prvom i susedi u memoriji.</li>
        <li><b>U stvarnom programu</b>, u jednoj niti, uzmi ${code("BTreeSet")} ili ${code("BTreeMap")}. Skip list ima smisla kad više niti istovremeno menja uređen skup, jer promena dira samo veze oko jednog čvora.</li></ul>`;
    },
    article: [
      ["Kako čitati merenje", `
        <p>Linija obične liste raste za desetak puta, ili više, sa svakim deset puta većim skupom. Linija skip liste u pretrazi raste polako dok skup staje u brzu memoriju procesora, a onda strmije. Taj prelom nije u algoritmu: broj koraka za deset puta veći skup poraste za samo nekoliko, ali svaki od njih češće čeka glavnu memoriju.</p>`],
      ["Zašto je BTreeSet brži", `
        <p>Pretraga u skip listi na milion ključeva ima oko 40 koraka, i mnogi čitaju čvor koji može da bude bilo gde. B-stablo u jednom čvoru drži više ključeva jedan do drugog, pa jedno čekanje posluži za više poređenja. Kako je to napravljeno, pokazuje stranica <a href="${BTREE}">B-tree</a>.</p>
        <p>Ova izvedba je uz to pisana da bude čitljiva. Ključ je u jednom ${code("Vec")}-u a veze u drugom, pa skok često čita dva udaljena mesta. Čvor u kome su ključ i veze zajedno bi trebalo da ima manje čekanja; to nije mereno.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>uređena lista</th><th>skip list</th></tr></thead><tbody>
        <tr><td>svi ključevi od a do b</td><td>hodanje do a, pa redom</td><td>pretraga do a za O(log n), pa redom nivoom 0</td></tr>
        <tr><td>koji je po redu ovaj ključ</td><td>brojanje usput</td><td>uz svaku vezu pamtiti koliko čvorova preskače, i sabirati</td></tr>
        <tr><td>vrednost uz ključ</td><td>polje u čvoru</td><td>polje u čvoru</td></tr>
        <tr><td>kretanje i unazad</td><td>još jedna veza po čvoru</td><td>još jedna veza, samo na nivou 0</td></tr>
        <tr><td>više niti odjednom</td><td>moguće, ali O(n)</td><td>moguće, i to je čest razlog zašto se koristi</td></tr></tbody></table>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Uređen niz i stabla.</b> Uređen niz, binarno stablo i B-stablo imaju svoju stranicu: <a href="${BTREE}">B-tree</a>.</li>
        <li><b>Novčić koji pada na glavu jednom u četiri.</b> Veza je tada oko 1,33 po čvoru umesto 2, a očekivani broj koraka ostaje približno isti: nivoa je upola manje, ali je na svakom dvaput više koraka. Ista ideja, jedan drugačiji broj.</li>
        <li><b>Tačne visine.</b> Postoji i skip list bez slučajnosti, koja visine popravlja pri svakoj promeni. Time se vraća posao koji je novčić uklonio.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const SAMPLE = (() => { const toss = coins(), count = Array(MAX).fill(0); for (let i = 0; i < 1024; i++) { const { height } = toss(); for (let l = 0; l < height; l++) count[l]++; } return count; })();
  const tallest = (input) => { const nodes = towers(input.keys); return nodes.find((n) => n.height === levelsOf(nodes)); };
  const figures = {
    "Koliko ima nivoa": {
      label: "Koliko od 1.024 ključa dostigne koji nivo", height: 300,
      frames: () => Array.from({ length: 8 }, (_, l) => ({
        upto: l,
        say: l === 0 ? "Na nivou 0 su svi. Ovo su stvarne visine koje je isti generator dao za 1.024 dodavanja, a ne račun." : l === 1 ? `Na nivou 1 su samo oni kojima je prvi novčić pao na glavu. Očekivano je 512, a ispalo je ${SAMPLE[1]}.` : l === 7 ? `Na nivou 7 je ostalo ${SAMPLE[7]}, a očekivano je 8. Posle još tri prepolovljenja ostaje oko jedan ključ: zato je korisnih nivoa oko log₂ 1.024 = 10. Dvaput više ključeva doda samo jedan nivo.` : `Nivo ${l}: opet oko polovine prethodnog, ${SAMPLE[l]} prema očekivanih ${1024 >> l}.`,
      })),
      draw: (f) => [label("h1", 80, 22, "ključeva na nivou"), label("h2", W - 20, 22, "stvarno / očekivano", { anchor: "end" }),
        ...SAMPLE.slice(0, f.upto + 1).flatMap((n, l) => { const y = 36 + l * 32; return [label("l" + l, 12, y + 18, `nivo ${l}`), mark.cell("b" + l, 80, y, Math.max(3, n * 0.5), 24, "", { state: l === f.upto ? "active" : "seen" }), mark.text("n" + l, W - 20, y + 18, `${n} / ${1024 >> l}`, { anchor: "end", size: 15, cls: "strong" })]; })],
    },
    "Zašto je pretraga O(log n)": {
      label: "Isti put, gledan unazad", height: HEIGHT,
      frames(input) {
        const nodes = towers(input.keys), s = search(nodes, input.find), moves = [];
        for (const x of s.steps) if (x.go) moves.push({ edge: edge(x.level, x.at), at: x.at.id, level: x.level }); else if (x.level) moves.push({ at: x.at.id, level: x.level });
        const f = [{ nodes, edges: {}, at: s.before[0].id, level: 0, up: 0, left: 0, say: `Pretraga za ${input.find} se završila ovde, na nivou 0. Put se sada prelazi <b>unazad</b>, do ulaza na najvišem nivou, jer se tako lakše broji.` }];
        const edges = {};
        let up = 0, left = 0;
        for (const m of moves.reverse()) {
          if (m.edge) { edges[m.edge] = "active"; left++; } else up++;
          f.push({ nodes, edges: { ...edges }, at: m.at, level: m.level, up, left, say: m.edge ? `Ova kula se završava na nivou ${m.level}, pa se gore ne može. Ide se <b>levo</b>, vezom kojom se i došlo.` : m.at ? `Kula ide i na nivo ${m.level}, pa se ide <b>gore</b>. Za svaki čvor to zavisi od jednog novčića: šansa je pola-pola.` : `Stiglo se do ulaza, a on postoji na svim nivoima. Ostaje samo da se ide <b>gore</b>, na nivo ${m.level}.` });
        }
        f.push({ nodes, edges: { ...edges }, at: 0, level: levelsOf(nodes) - 1, up, left, over: true, say: `Koraka gore: ${up}, koraka levo: ${left}. Gore može samo onoliko puta koliko ima nivoa. Pošto je svaki korak sa verovatnoćom 1/2 korak gore, u proseku na jedan korak gore dolazi jedan levo. Ukupno oko 2 · log₂ n, ma kakvi bili ključevi.` });
        return f.length < 3 ? [f[0], { ...f[0], mid: true, say: "Ovde nema nijednog koraka unazad: traži se od ulaza, a nivo je samo jedan." }, f.at(-1)] : f;
      },
      draw: (f) => [...top(f.over ? "kraj: ulaz, najviši nivo" : f.mid ? "samo jedan nivo" : "unazad", `gore: ${f.up}, levo: ${f.left}`), ...picture(f.nodes, { edges: f.edges, look: (n, l) => (n.id === f.at && l === f.level ? (f.over ? "found" : "active") : "idle") })],
    },
    "Brisanje": {
      label: "Brisanje najviše kule", height: HEIGHT,
      frames(input) {
        const nodes = towers(input.keys), gone = tallest(input), s = search(nodes, gone.key), f = [];
        const kept = nodes.filter((n) => n !== gone), left = s.before.map((n) => n.id);
        f.push({ nodes, gone: gone.id, cut: 0, left, say: `Briše se ${gone.key}, najviša kula, visine ${gone.height}. Pretraga je za svaki njen nivo zapamtila ko je ispred.` });
        for (let l = 0; l < gone.height; l++) f.push({ nodes, gone: gone.id, cut: l + 1, left, say: `Nivo ${l}: ispred je ${left[l] ? `čvor ${s.before[l].key}` : "ulaz"}. ${after(nodes, gone, l) ? `Njegova veza sada preskače obrisani čvor i vodi na ${after(nodes, gone, l).key}.` : "Iza obrisanog na ovom nivou nema ničega, pa ni njegova veza više ne vodi nikud."}${l ? "" : " Svaki nivo je obična lista, pa je i brisanje isto kao u njoj."}` });
        const lower = levelsOf(nodes) - levelsOf(kept);
        f.push({ nodes: kept, all: levelsOf(nodes), say: `Čvora više nema, a nijedna druga kula nije promenila visinu. ${lower ? `Na vrhu je ostalo praznih nivoa: ${lower}, pa sledeća pretraga počinje niže.` : "Najviši nivo i dalje ima ključeve, pa visina strukture ostaje ista."} Mesto u <code>nodes</code> čeka sledeći čvor visine ${gone.height}.` });
        return f;
      },
      draw(f) {
        if (f.cut == null) return [...top("gotovo"), ...picture(f.nodes, { levels: f.all })];
        const row = [ENTRY, ...inOrder(f.nodes)], i = row.findIndex((n) => n.id === f.gone);
        const cut = (l) => l >= 0 && l < f.cut, edges = {};
        for (let l = 0; l < f.cut; l++) edges[`${l}_${f.left[l]}`] = edges[`${l}_${f.gone}`] = "cut";
        const look = (n, l) => (n.id === f.gone ? "compare" : cut(l) && f.left[l] === n.id ? "active" : "idle");
        // Prevezani nivoi: polje obrisanog čvora i obe stare strelice nestaju, a nova prolazi tuda.
        const out = picture(f.nodes, { edges, look }).filter((m) => m.state !== "cut" && !(m.key.startsWith(`t${f.gone}_`) && cut(Number(m.key.split("_")[1]))));
        for (let l = 0; l < f.cut; l++) {
          const a = row.findIndex((n) => n.id === f.left[l]), b = row.findIndex((n, k) => k > i && n.height > l);
          if (b > 0) out.push(mark.link(`e${l}_${f.left[l]}`, colX(a) + CW, levelY(l) + H / 2, colX(b) - 2, levelY(l) + H / 2, { arrow: true, state: "found" }));
        }
        return [...top("briše se", `prevezano nivoa: ${f.cut}`), ...out];
      },
    },
    "Kako leži u memoriji": {
      label: "Dva niza umesto kutija i pokazivača", height: 262,
      frames({ keys }) {
        const all = towers(keys), f = [];
        for (let n = 0; n <= keys.length; n++) {
          const nodes = all.slice(0, n), first = {}, links = [];
          let used = MAX;
          for (const t of nodes) { first[t.id] = used; used += t.height; }
          for (const t of [ENTRY, ...nodes]) for (let l = 0; l < Math.min(t.height, 4); l++) links.push({ id: t.id, to: after(nodes, t, l)?.id ?? null });
          const old = f.at(-1)?.links ?? [], t = nodes.at(-1), changed = links.map((x, i) => i < old.length && old[i].to !== x.to);
          f.push({ nodes, first, links, fresh: t?.id, changed, say: n === 0 ? "Gore su čvorovi, dole veze. Ulaz ima 20 veza; ovde su nacrtane prve četiri, a ostalih 16 je izostavljeno. Tačka znači da veza ne vodi nikud." : n === 1 ? `Ključ ${t.key} dobija mesto 1, a njegove veze idu na kraj donjeg niza. U vezama ulaza je označeno ono što se promenilo: sada piše 1, broj novog čvora.` : `Ključ ${t.key}, visina ${t.height}: čvor i njegove veze idu na kraj. Promenjenih starih veza: ${changed.filter(Boolean).length}, po jedna za svaki nivo. Ništa se ne pomera, pa svi ranije upisani brojevi i dalje važe.` });
        }
        return f;
      },
      draw(f) {
        const out = [label("a", 8, 24, "nodes: ključ, visina, gde počinju veze"), label("b", 8, 176, "links: redni broj sledećeg čvora, od nivoa 0 naviše")], row = [ENTRY, ...f.nodes];
        row.forEach((n, i) => [n.id ? String(n.key) : "ulaz", `v ${n.id ? n.height : MAX}`, `od ${n.id ? f.first[n.id] : 0}`].forEach((t, r) => out.push(mark.cell(`n${i}_${r}`, 16 + i * 73, 36 + r * 30, 64, 28, t, { size: r ? 13 : 16, state: n.id && n.id === f.fresh ? "active" : "idle", sub: r === 2 ? `#${i}` : undefined }))));
        f.links.forEach((x, i) => out.push(mark.cell("l" + i, 16 + i * 33, 190, 31, 30, x.to == null ? "·" : String(x.to), { size: 15, state: x.id && x.id === f.fresh ? "active" : f.changed[i] ? "found" : x.id % 2 ? "seen" : "idle" })));
        let from = 0;
        for (const n of row) { out.push(mark.text("g" + n.id, 16 + from * 33 + 15, 240, `#${n.id}`, { anchor: "middle", size: 13 })); from += Math.min(n.height, 4); }
        return out;
      },
    },
  };
  const deep = {
    title: "Zašto novčić zamenjuje uravnotežavanje", figures,
    article: [
      ["Koliko ima nivoa", `
        <p>Ključ stigne do nivoa ${code("k")} ako mu je novčić ${code("k")} puta zaredom pao na glavu, a to je verovatnoća 1/2ᵏ. Od ${code("n")} ključeva ih zato na nivou ${code("k")} očekivano ima ${code("n / 2ᵏ")}. Kad ${code("k")} pređe log₂ n, taj broj padne ispod jedan: viših nivoa skoro da nema.</p>
        <p>Koliko je verovatno da kula ipak bude mnogo viša? Da bar jedan od ${code("n")} ključeva stigne do nivoa 2 · log₂ n, verovatnoća je najviše ${code("n · 1/n² = 1/n")}. Za milion ključeva to je jedan prema milion. Granica ${code("MAX = 20")} postavljena je na oko log₂ miliona: sa više ključeva gornji nivo bude gušći, pa se na njemu hoda duže, ali rezultat ostaje tačan.</p>`],
      ["Zašto je pretraga O(log n)", `
        <p>Unapred gledano, put je težak za račun, jer zavisi od toga koji su čvorovi visoki. Unazad je lako. Stoji se u čvoru na nekom nivou i pita se: da li kula ide još više? Na to je odgovorio jedan novčić, nezavisno od svega ranije. Ako ide, pretraga je odozgo i sišla, pa se unazad ide gore. Ako ne ide, došlo se sleva.</p>
        <p>Korak gore ima dakle šansu 1/2, i u proseku treba dva koraka za jedan nivo. Nivoa je oko log₂ n, pa je očekivano oko <b>2 · log₂ n</b>. U računu se nigde ne pominju ključevi ni njihov redosled: uzlazan ulaz, koji binarno stablo pretvori u listu, ovde ne menja broj koraka.</p>
        <p>Očekivanje je nad bacanjima, a ne nad podacima. Nema lošeg ulaza, postoji samo loša sreća. To važi dok onaj ko šalje podatke ne zna kako su novčići pali.</p>`],
      ["Brisanje", `
        <p>Pretraga za ključem koji se briše ostavi u ${code("path")} po jedan čvor za svaki nivo, i baš ti čvorovi pokazuju na njega. Svaki nivo je obična lista, pa se na svakom uradi isto: prethodnik preuzme vezu obrisanog.</p>
        <p>To je velika razlika prema stablima. U binarnom stablu čvor sa dva deteta treba zameniti sledećim po veličini, a u <a href="${BTREE}">B-stablu</a> čvor koji ostane premalo popunjen treba dopuniti od suseda ili spojiti. Ovde nema ničega što bi trebalo nadoknaditi: ostali su svoje visine dobili nezavisno od obrisanog.</p>`],
      ["Kako leži u memoriji", `
        <p>Uobičajena izvedba u jeziku C zauzme na heap-u za svaki čvor komad tačno za njegovu visinu, sa vezama na kraju strukture. U Rustu bi to tražilo ${code("unsafe")}. Ovde su sve veze u jednom ${code("Vec&lt;u32&gt;")}, a čvor pamti odakle njegove počinju: veza na nivou ${code("l")} je ${code("links[first + l]")}.</p>
        <p>Nova kula se dopisuje na kraj, pa stari brojevi ostaju važeći i kad se ${code("Vec")} pri rastu preseli na drugo mesto na heap-u. To je ista ideja kao u obrascu <a href="${ARENA}">Arena indices</a>. Obrisana kula ostaje na svom mestu i čeka u spisku za svoju visinu. Ako takva visina dugo ne dođe, zauzimaju se nova mesta, pa memorija može da bude nešto veća od najnužnije: test sa 200.000 zamena na 1.000 ključeva proverava da ostaje ispod 1.400 mesta.</p>`],
      ["Analogija", `
        <p>Brzi i obični voz na istoj pruzi. Brzi staje samo na nekim stanicama. Putnik ide brzim dok sledeća stanica nije predaleko, pa na istom peronu pređe na običan. Nova stanica se može otvoriti tako da na njoj staje samo običan voz, a red vožnje brzog niko ne dira. Granica poređenja: prave stanice su velike sa razlogom, a ovde o tome odlučuje novčić.</p>`],
      ["Kad se primenjuje", `
        <ul><li><b>Više niti menja isti uređen skup.</b> Dodavanje su dve izmene po nivou, uvek oko jednog čvora, pa može i bez zaključavanja celine. Java za to ima ${code("ConcurrentSkipListMap")}, a u Rustu postoji paket ${code("crossbeam-skiplist")} (nije proban ovde).</li>
        <li><b>Uređen deo baze koji se drži u memoriji.</b> LevelDB i RocksDB tako čuvaju najnovije upise pre nego što ih prebace na disk: treba im brzo dodavanje i prolaz po redu.</li>
        <li><b>Rang lista.</b> Redis svoj uređen skup drži u skip listi i uz svaku vezu pamti koliko čvorova preskače, pa se rang nalazi za O(log n).</li>
        <li><b>Ne</b> za običan program u jednoj niti: tu je ${concept("btreeset", "BTreeSet")} prvi izbor, i brojke iz poređenja pokazuju zašto.</li></ul>`],
      ["Veze sa drugim strukturama", `
        <ul><li><b>${concept("povezana-lista", "Povezana lista")}</b> je skip list sa jednim nivoom.</li>
        <li><b><a href="${BTREE}">B-stablo</a></b>: ako se ključevi između dve više kule zamisle kao jedan čvor, skip list liči na B-stablo čija je širina čvora nasumična. Kod B-stabla su ti ključevi i u memoriji zajedno, i otuda razlika u brzini.</li>
        <li><b>${concept("binarno-stablo-pretrage", "Binarno stablo pretrage")}</b> bez uravnotežavanja zavisi od redosleda dodavanja. Skip list zavisi samo od novčića.</li>
        <li>Strukturu je objavio William Pugh 1990. godine, pod naslovom „Skip lists: a probabilistic alternative to balanced trees“.</li>
        <li><a href="../treap/index.html"><b>Treap</b></a>: isti novčić, ali u stablu: visina zavisi od slučaja, a ne od redosleda dodavanja.</li></ul>`],
    ],
  };

  LC.start({
    title: "Skip list", group: "Ordered sets", home: "data_structures/index.html", strict: true,
    summary: "Uređen skup od povezane liste: svaki čvor dobije nasumičnu visinu, gornje trake preskaču, i pretraga je očekivano O(log n) bez ikakvog uravnotežavanja.",
    input: {
      fields: [{ id: "keys", label: "dodaju se", size: 26 }, { id: "find", label: "traži se", size: 4 }],
      presets: [
        { label: "Devet ključeva, izmešano", values: { keys: "30 70 10 90 50 40 80 20 60", find: "80" } },
        { label: "Isti ključevi, uzlazno", values: { keys: "10 20 30 40 50 60 70 80 90", find: "80" } },
        { label: "Ključa nema", values: { keys: "30 70 10 90 50 40 80 20 60", find: "65" } },
        { label: "Veći od svih", values: { keys: "8 3 5 1 9 2", find: "12" } },
        { label: "Prvi po veličini: lista je brža", values: { keys: "40 20 60 30 50 10", find: "10" } },
        { label: "Samo dva ključa", values: { keys: "7 4", find: "7" } },
      ],
      parse(v) {
        const read = (s) => { if (!/^\d{1,2}$/.test(s) || Number(s) < 1) throw new Error("Ključevi su celi brojevi od 1 do 99."); return Number(s); };
        const keys = v.keys.trim().split(/[\s,]+/).filter(Boolean).map(read);
        if (keys.length < 2 || keys.length > 9) throw new Error("Za prikaz treba od 2 do 9 ključeva.");
        if (new Set(keys).size !== keys.length) throw new Error("Ključevi u skupu su različiti; isti broj je upisan dvaput.");
        return { keys, find: read(v.find.trim()) };
      },
      random(rnd) {
        const n = 2 + Math.floor(rnd() * 8), keys = new Set();
        while (keys.size < n) keys.add(1 + Math.floor(rnd() * 99));
        const list = [...keys];
        return { keys: list, find: rnd() < 0.6 ? list[Math.floor(rnd() * n)] : 1 + Math.floor(rnd() * 99) };
      },
      /** Nezavisno od scena: odgovor se čita nazad i poredi sa skupom iz unosa. */
      valid({ keys, find }, ans) {
        const [all, rest] = ans.split("; "), got = all.split(" ").map(Number), set = new Set(keys);
        return got.length === set.size && got.every((k, i) => set.has(k) && (!i || got[i - 1] < k)) && rest === `${find}: ${set.has(find) ? "ima" : "nema"}`;
      },
    },
    scenes: [task, list, skip],
    compare,
    deep,
  });
})();
