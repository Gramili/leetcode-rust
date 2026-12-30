// Insert Delete GetRandom O(1): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const reservoir = (scene, t) => `<a href="../../algorithms/reservoir_sampling/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_CALLS = 14, MAX_SIZE = 8, TABLE = 13;
  const show = (v) => String(v).replace("-", "−");
  const list = (v) => v.map(show).join(", ");
  const members = (n) => `${n} ${plural(n, "član", "člana", "članova")}`;

  // ---------- generator: isti postupak kao `below` u src/*.rs ----------
  const MASK = (1n << 64n) - 1n;
  function generator(seed) {
    let state = BigInt(seed);
    return (n) => {
      const big = BigInt(n);
      for (;;) {
        state = (state + 0x9E3779B97F4A7C15n) & MASK;
        let z = state;
        z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & MASK;
        z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & MASK;
        z ^= z >> 31n;
        const wide = z * big, low = wide & MASK;
        if (low >= big || low >= (1n << 64n) % big) return Number(wide >> 64n);
      }
    };
  }

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 16, ...o });
  const CW = 54, CX = (i, n) => (W - n * CW) / 2 + 2 + i * CW, SHORT = { insert: "ins", remove: "rem", random: "rnd" };
  /** Pozivi na vrhu, odgovori ispod njih. */
  const strip = (f, { calls }) => {
    const n = calls.length, at = f.done ? n : f.at ?? -1;
    return [label("cl", 12, 18, "pozivi, a ispod su odgovori"),
      ...calls.map(({ op, x }, i) => mark.cell("c" + i, CX(i, n), 26, CW - 4, 28, op === "random" ? "rnd" : `${SHORT[op]} ${show(x)}`, { size: 11, state: i === at ? "active" : i < at ? "seen" : "ghost" })),
      ...calls.map((_, i) => mark.cell("o" + i, CX(i, n), 58, CW - 4, 24, i < f.out.length ? show(f.out[i]) : "", { size: 12, state: i >= f.out.length ? "ghost" : f.out[i] === false ? "compare" : i === at ? "found" : "idle" }))];
  };
  const NW = 62, X = (i) => 40 + i * NW, mid = (i) => X(i) + (NW - 6) / 2;
  /** Niz članova; svaki nosi svoju vrednost kao key, pa se vidi kad se premesti. */
  const array = (y, values, look) => values.map((v, i) => mark.cell("v" + v, X(i), y, NW - 6, 38, show(v), { size: 16, sub: String(i), state: look(v, i) }));
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skup iz kog se izvlači kao iz šešira", height: 220,
    lead: "Skup celih brojeva sa tri poziva: dodaj, izbaci i <b>izvuci slučajnog</b>, tako da svaki član ima istu šansu. Sva tri treba da budu O(1) u proseku.",
    frames({ calls, seed }) {
      const below = generator(seed), set = [], out = [], told = {}, f = [{ out: [], set: [], line: "skup je prazan", say: `Skup je na početku prazan. ${code("insert")} i ${code("remove")} odgovaraju da li se nešto promenilo, a ${code("get_random")} vraća člana i ne izbacuje ga.` }];
      calls.forEach(({ op, x }, i) => {
        let line, say, hit = x, state = "found";
        if (op === "insert") {
          const fresh = !set.includes(x);
          if (fresh) set.push(x); else state = "compare";
          out.push(fresh); line = `${show(x)} ${fresh ? "je dodat" : "je već tu"}`;
          say = fresh ? `${show(x)} nije u skupu, pa se dodaje. Skup sada ima ${members(set.length)}.` : `${show(x)} je već u skupu, pa je odgovor ${code("false")}. Isti broj ne sme da bude unutra dvaput${never(told, "twice", ", jer bi tada imao i dvostruku šansu")}.`;
        } else if (op === "remove") {
          const at = set.indexOf(x);
          out.push(at >= 0); if (at >= 0) set.splice(at, 1);
          line = `${show(x)} ${at >= 0 ? "je izbačen" : "nije u skupu"}`;
          say = at >= 0 ? `${show(x)} izlazi iz skupa. ${set.length ? `${plural(set.length, "Ostaje", "Ostaju", "Ostaje")} ${members(set.length)}, i šansa svakog raste na ${code(`1/${set.length}`)}.` : "Skup je opet prazan."}` : `${show(x)} nije u skupu, pa je odgovor ${code("false")} i ništa se ne menja.`;
        } else {
          hit = set[below(set.length)]; state = "active";
          out.push(hit); line = `izvučen je ${show(hit)}, šansa 1/${set.length}`;
          say = `Izvlači se jedan od ${set.length}. Ispao je ${show(hit)}, a svaki drugi je imao istu šansu, ${code(`1/${set.length}`)}.${never(told, "draw", " Izvučeni ostaje u skupu, pa sme da ispadne i sledeći put.")}`;
        }
        f.push({ at: i, out: [...out], set: [...set], hit, state, line, say });
      });
      f.push({ done: true, out, answer: out, set: [...set], line: `na kraju: ${members(set.length)}`, say: `Dodavanje i izbacivanje traže da se broj <b>nađe po vrednosti</b>. Izvlačenje traži da se nađe <b>po rednom broju</b>. Nijedna obična struktura ne radi brzo i jedno i drugo.` });
      return f;
    },
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("s", 40, 146, "skup"), ...(f.set.length ? [] : [label("se", 40, 176, "prazan", { size: 13 })]),
      ...f.set.map((v, i) => mark.cell("v" + v, X(i), 156, NW - 6, 38, show(v), { size: 16, state: v === f.hit ? f.state : "idle" }))],
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ${code("RandomizedSet")} ima tri funkcije. ${code("insert(x)")} vraća ${code("true")} ako x nije bio u skupu, ${code("remove(x)")} vraća ${code("true")} ako jeste, a ${code("get_random()")} vraća jednog člana, svakog sa istom šansom:</p>
        <pre>insert(1)     -> true
remove(2)     -> false     nije ni bio unutra
insert(2)     -> true
get_random()  -> 1 ili 2, svaki u pola slučajeva
remove(1)     -> true
insert(2)     -> false     već je unutra
get_random()  -> 2         jedini član</pre>
        <p>Vrednosti su bilo koji ${code("i32")}, poziva je najviše 200.000, a izvlačenje se nikad ne traži iz praznog skupa.</p>`],
      ["Gde se to sreće", `<p>Slučajan server od onih koji trenutno rade, slučajan protivnik među prijavljenima, slučajan zapis koji se izbacuje iz keša. Članovi stalno dolaze i odlaze, a izvlači se često.</p>`],
      ["Šta tačno znači ista šansa", `<p>U svakom izvlačenju svaki od n članova mora da ima šansu tačno 1/n. Nije dovoljno da rezultat „izgleda nasumično“. Pristrasno pravilo se na nekoliko izvlačenja ne primeti, pa mora da se dokaže ili izmeri na mnogo njih. Kartica ${code("Ista šansa")} pokazuje jedno pravilo koje izgleda dobro, a nije.</p>`],
      ["Slučajni brojevi bez spoljnog paketa", `<p>LeetCode za Rust nudi paket ${code("rand")}. Ovde se, kao i na stranici ${reservoir("zadatak", "Reservoir sampling")}, koristi kratak sopstveni generator: jedan broj ${code("u64")} kao stanje, i nekoliko množenja. Animacija kreće od zadatog semena, pa isti ulaz uvek daje iste brojeve. Više o tome je na stranici ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
    ],
  };

  // ---------- 1. samo heš skup ----------
  const place = (v) => ((v % TABLE) + TABLE) % TABLE;
  const GONE = "x";
  const setOnly = {
    id: "hes_skup", tab: "1. Heš skup", name: "Samo heš skup", file: "hash_set_only", technique: ["Hash table"], title: "Skup nema redne brojeve", height: 230,
    time: "O(n)", space: "O(n)",
    lead: "Dodavanje i izbacivanje su upravo ono što heš skup radi. Ali on ne zna ko mu je treći po redu, pa se za izvlačenje članovi <b>broje redom</b> kroz celu tabelu.",
    pro: "Najmanje koda, i dva od tri poziva su gotova", con: "Izvlačenje prolazi i kroz prazna mesta, i posle velikog brisanja je i dalje sporo",
    why: [["Prednost", "Kad se izvlači retko, a dodaje i izbacuje stalno, ovo je dovoljno."], ["Mana", "Vreme izvlačenja zavisi od veličine tabele, a tabela se brisanjem ne smanjuje."]],
    frames({ calls, seed }) {
      const below = generator(seed), table = Array(TABLE).fill(null), out = [], told = {}; let sum = 0, draws = 0;
      const f = [{ out: [], table: [...table], look: {}, line: "…", hl: ["values: HashSet<i32>,"], say: `Na slici je mala tabela sa ${TABLE} mesta. Broj ide na mesto koje je ostatak pri deljenju sa ${TABLE}, a ako je zauzeto, na prvo sledeće slobodno. Pravi ${code("HashSet")} mesto bira drugačije, ali je i u njemu red članova <b>slučajan i sa rupama</b>.` }];
      const find = (v) => { for (let k = 0, i = place(v); k < TABLE; k++, i = (i + 1) % TABLE) { if (table[i] === v) return i; if (table[i] === null) return -1; } return -1; };
      calls.forEach(({ op, x }, i) => {
        let line, say, hl, look = {};
        if (op === "insert") {
          let at = find(x); const fresh = at < 0;
          if (fresh) { at = place(x); while (table[at] !== null && table[at] !== GONE) at = (at + 1) % TABLE; table[at] = x; }
          look[at] = fresh ? "found" : "compare"; out.push(fresh); hl = ["self.values.insert(val)"]; line = `mesto ${at}`;
          say = fresh ? `${show(x)} dolazi na mesto ${at}${at === place(x) ? "" : `, jer je ${place(x)} zauzeto`}.${never(told, "calc", " To se izračuna iz samog broja, bez pregledanja ostalih.")}` : `${show(x)} je nađen na mestu ${at}, dakle već postoji: ${code("false")}.`;
        } else if (op === "remove") {
          const at = find(x);
          out.push(at >= 0); hl = ["self.values.remove(&val)"];
          if (at >= 0) { table[at] = GONE; look[at] = "compare"; } else look[place(x)] = "active";
          line = at >= 0 ? `mesto ${at} je oslobođeno` : `${show(x)} nije nađen`;
          say = at >= 0 ? `${show(x)} se briše sa mesta ${at}. ${never(told, "gone", " Ostaje oznaka da je tu neko bio, jer bi se inače prekinulo traženje onih koji su se zbog njega pomerili. <b>Tabela ostaje iste veličine.</b>") || " Mesto ostaje u tabeli, samo označeno kao obrisano."}` : `Traženje kreće od mesta ${place(x)} i ${show(x)} ne nalazi: ${code("false")}.`;
        } else {
          const n = table.filter((v) => typeof v === "number").length, k = below(n); let left = k, at = 0;
          for (;; at++) { if (typeof table[at] === "number" && left-- === 0) break; }
          for (let j = 0; j < at; j++) look[j] = "compare";
          look[at] = "found"; sum += at + 1; draws++;
          out.push(table[at]); hl = ["let k = self.below(self.values.len());", "members.nth(k)"]; line = `k = ${k}, pregledano mesta: ${at + 1}`;
          say = `Od ${n} je izabran redni broj ${k}, brojeći od nule. ${never(told, "walk", "Tabela ne zna gde je taj, pa se ide od početka i broje se samo puna mesta. ")}Pregledano je ${at + 1} ${plural(at + 1, "mesto", "mesta", "mesta")} da bi se stiglo do ${show(table[at])}.`;
        }
        f.push({ at: i, out: [...out], table: [...table], look, line, hl, say });
      });
      f.push({ done: true, out, answer: out, table: [...table], look: {}, line: "kraj", hl: ["let mut members = self.values.iter().copied();"], say: draws ? `Za ${draws} ${plural(draws, "izvlačenje", "izvlačenja", "izvlačenja")} pregledano je ${sum} ${plural(sum, "mesto", "mesta", "mesta")}. Izbor je pošten, jer svaki član ima svoj redni broj. Samo je spor.` : "Izvlačenja nije bilo, pa se ni mana nije videla." });
      return f;
    },
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("t", 25, 146, "tabela: crtica je obrisano mesto"),
      ...f.table.map((v, i) => mark.cell("t" + i, 25 + i * 55, 158, 50, 36, v === null ? "" : v === GONE ? "–" : show(v), { size: 15, sub: String(i), state: f.look[i] ?? (typeof v === "number" ? "idle" : "ghost") }))],
    article: [
      ["Ideja", `<p>${concept("hashset", "HashSet")} dodaje, briše i proverava u O(1) u proseku, i vraća baš one odgovore koje zadatak traži. Ostaje izvlačenje: izabere se slučajan redni broj k, pa se kroz ${code("iter()")} stigne do k-tog člana.</p>`],
      ["Zašto je pošteno", `<p>Dok se skup ne menja, prolaz kroz njega uvek ide istim redom. Zato svaki član ima tačno jedan redni broj od 0 do n − 1, a svi redni brojevi imaju istu šansu. Nije važno što taj red izgleda nasumično i što je u svakom pokretanju programa drugačiji.</p>`],
      ["Zašto ne samo prvi iz prolaza", `<p>Primamljivo je uzeti ${code("iter().next()")}, jer je red „ionako slučajan“. Ali taj red se bira jednom, pri pravljenju skupa. Dok se skup ne promeni, svako izvlačenje bi vratilo istog člana.</p>`],
      ["Zamka: tabela pamti najveću veličinu", `<p>Prolaz ne zavisi samo od broja članova, nego i od broja mesta. Skup koji je nekad imao 10.000 članova, a sada ih ima deset, i dalje ima tabelu za 10.000. U merenju je to poseban raspored. Pomaže ${code("shrink_to_fit")}, ali on premešta sve članove, pa ne sme da se zove posle svakog brisanja.</p>`],
      ["Složenost", `<p><b>Vreme:</b> dodavanje i izbacivanje O(1) u proseku, izvlačenje O(n), tačnije srazmerno najvećoj veličini do sada. <b>Memorija, O(n).</b></p>`],
      ["Detalji u Rustu", `<ul><li>${code("nth(k)")} troši k članova i vraća sledećeg. Zato je pogodan za jedno izvlačenje, ali ne može da skoči.</li><li>${code("copied()")} od pozajmica pravi brojeve, pa funkcija vraća ${code("i32")}, a ne pozajmicu iz skupa.</li></ul>`],
    ],
  };

  // ---------- 2. samo niz ----------
  const listOnly = {
    id: "niz", tab: "2. Samo niz", name: "Samo niz", file: "list_only", technique: ["Brute force"], title: "Niz ima redne brojeve, ali ne zna ko je gde", height: 260,
    time: "O(n)", space: "O(n)",
    lead: "Članovi stoje u nizu jedan do drugog, bez rupa. Izvlačenje je sada jedno čitanje. Zato se za dodavanje i izbacivanje broj mora <b>potražiti</b>.",
    pro: "Najmanje memorije, a do stotinak članova i najbrže", con: "Svako dodavanje pregleda ceo niz, da isti broj ne uđe dvaput",
    why: [["Prednost", "Za male skupove poređenje nekoliko susednih brojeva košta manje od jednog heša."], ["Mana", "Sve što je dobijeno kod izvlačenja, izgubljeno je kod dodavanja."]],
    frames({ calls, seed }) {
      const below = generator(seed), a = [], out = [], told = {}; let sum = 0;
      const f = [{ out: [], a: [], look: {}, line: "…", hl: ["values: Vec<i32>,"], say: `Umesto tabele sa rupama, niz u kom su članovi jedan do drugog. Mesta 0 do n − 1 su uvek popunjena, pa je slučajno mesto isto što i slučajan član.` }];
      calls.forEach(({ op, x }, i) => {
        const look = {}; let line, say, hl;
        if (op === "insert") {
          const at = a.indexOf(x), steps = at < 0 ? a.length : at + 1;
          sum += steps; a.forEach((v, j) => { if (j < steps) look[v] = "compare"; });
          if (at < 0) { a.push(x); look[x] = "found"; }
          out.push(at < 0); line = `poređenja: ${steps}, ukupno ${sum}`; hl = at < 0 ? ["self.values.push(val);"] : ["if self.values.contains(&val) {"];
          say = at < 0 ? `${steps ? (steps === 1 ? `Jedini član nije ${show(x)}.` : `Pregledano je svih ${steps}, i ${show(x)} nije među njima.`) : "Niz je prazan, nema šta da se pregleda."} Dopisuje se na kraj.${steps ? never(told, "ins", " Baš uspešno dodavanje mora da pregleda sve.") : ""}` : `${show(x)} je nađen na mestu ${at}, pa se ne dodaje.`;
        } else if (op === "remove") {
          const at = a.indexOf(x), steps = at < 0 ? a.length : at + 1;
          sum += steps; a.forEach((v, j) => { if (j < steps) look[v] = "compare"; });
          out.push(at >= 0); line = `poređenja: ${steps}, ukupno ${sum}`; hl = at < 0 ? ["let Some(hole) = self.values.iter().position(|&x| x == val) else {"] : ["self.values.swap_remove(hole);"];
          if (at < 0) say = steps ? `${steps === 1 ? "Pregledan je jedini član" : `Pregledano je svih ${steps}`}, a ${show(x)} nije nađen: ${code("false")}.` : `Niz je prazan, pa ${show(x)} nema gde da bude: ${code("false")}.`;
          else {
            const last = a.at(-1); a[at] = last; a.pop();
            if (last !== x) look[last] = "found";
            say = `${show(x)} je nađen na mestu ${at}. ${last === x ? "To je poslednji, pa se niz samo skrati." : `Na njegovo mesto prelazi poslednji, ${show(last)}, i niz se skrati.${never(told, "swap", " Redosled se menja, ali skup redosled ni nema.")}`}`;
          }
        } else {
          const k = below(a.length); out.push(a[k]); look[a[k]] = "found"; line = `k = ${k}`; hl = ["let k = self.below(self.values.len());", "self.values[k]"];
          say = `Slučajno mesto od 0 do ${a.length - 1} je ${k}, a na njemu je ${show(a[k])}.${never(told, "rnd", " Jedno čitanje, bez obzira na veličinu niza.")}`;
        }
        f.push({ at: i, out: [...out], a: [...a], look, line, hl, say });
      });
      f.push({ done: true, out, answer: out, a: [...a], look: {}, line: `poređenja ukupno: ${sum}`, hl: ["values: Vec<i32>,"], say: `Izvlačenje je bilo besplatno, a poređenja je bilo ${sum}, sva pri dodavanju i izbacivanju. Tačno obrnuto od heš skupa: jedan zna <b>gde je ko</b>, drugi zna <b>ko je na kom mestu</b>.` });
      return f;
    },
    draw: (f, input) => [...strip(f, input), center("l", 116, f.line), label("s", 40, 146, "values: bez rupa, ispod je mesto"), ...(f.a.length ? [] : [label("se", 40, 176, "prazan", { size: 13 })]), ...array(158, f.a, (v) => f.look[v] ?? "idle")],
    article: [
      ["Ideja", `<p>Za izvlačenje je potreban red bez rupa: tada je slučajan broj od 0 do n − 1 odmah i član. Običan ${concept("vec", "Vec")} to daje sam, pod uslovom da se rupa posle brisanja zatvori.</p>`],
      ["Kako se rupa zatvara", `<p>${code("remove")} bi sve iza rupe pomerio za jedno mesto. ${concept("swap-remove", "swap_remove")} umesto toga na upražnjeno mesto stavi poslednjeg. To menja redosled, ali skup redosled nema, pa se ništa ne gubi.</p>`],
      ["Zašto provera pre dodavanja", `<p>Da isti broj uđe dvaput, imao bi dva mesta i dvostruku šansu. A posle jednog izbacivanja bi i dalje bio unutra. Zato svako dodavanje mora da pregleda ceo niz, i to je cena koju mapa u sledećem rešenju uklanja.</p>`],
      ["Kada je ovo najbolje", `<p>Dok ih je malo. Brojevi su u memoriji jedan do drugog, pa procesor nekoliko desetina uporedi pre nego što se izračuna jedan heš. U merenju sa mešanim pozivima niz je brži od oba druga rešenja dok skup ne pređe stotinak članova; tačne brojke su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme:</b> izvlačenje O(1), dodavanje i izbacivanje O(n). Za 100.000 dodavanja različitih brojeva to je pet milijardi poređenja. <b>Memorija, O(n):</b> četiri bajta po članu, uz rezervu niza.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("position", "position")} vraća mesto, a ${code("contains")} samo da li postoji, pa se svaki koristi tamo gde treba.</li><li>${code("swap_remove")} na poslednjem mestu radi isto što i ${code("pop")}, pa poseban slučaj nije potreban.</li></ul>`],
    ],
  };

  // ---------- 3. niz i mapa ----------
  const both = {
    id: "niz_i_mapa", tab: "3. Niz i mapa", name: "Niz i mapa mesta", file: "list_and_places", best: true, technique: ["Hash table"], title: "Mapa kaže gde je ko, a rupu popuni poslednji", height: 350,
    time: "O(1)", space: "O(n)",
    lead: "Članovi su u nizu bez rupa, a mapa uz svakog pamti <b>na kom je mestu</b>. Pri izbacivanju poslednji član pređe u rupu, i mapi se javi njegovo novo mesto.",
    pro: "Sva tri poziva su O(1) u proseku, a izvlačenje je jedno čitanje iz niza", con: "Svaki broj je zapisan dvaput, a niz i mapa moraju da se slažu posle svakog poziva",
    why: [["Zašto ovo", "Jedino od rešenja kome vreme ne raste sa brojem članova ni za jedan poziv."], ["Ključ", "Redosled u skupu nije važan, pa rupu sme da popuni bilo ko, a najjeftiniji je poslednji."]],
    frames({ calls, seed }) {
      const below = generator(seed), a = [], out = [], told = {};
      const f = [{ out: [], a: [], map: [], look: {}, line: "…", hl: ["values: Vec<i32>,", "place: HashMap<i32, usize>,"], say: `Dve strukture za isti skup. Niz odgovara na pitanje „ko je na mestu k“, a mapa na pitanje „na kom mestu je x“. Posle svakog poziva moraju da govore isto.` }];
      const map = () => a.map((v, i) => [v, i]);
      calls.forEach(({ op, x }, i) => {
        const look = {}, at = a.indexOf(x);
        if (op === "insert") {
          if (at < 0) a.push(x);
          look[x] = at < 0 ? "found" : "compare"; out.push(at < 0);
          f.push({ at: i, out: [...out], a: [...a], map: map(), look, line: at < 0 ? `${show(x)} → mesto ${a.length - 1}` : `${show(x)} je već na mestu ${at}`, hl: at < 0 ? ["spot.insert(self.values.len());", "self.values.push(val);"] : ["let Entry::Vacant(spot) = self.place.entry(val) else {"], say: at < 0 ? `Mapa ne zna za ${show(x)}, pa se dodaje na kraj niza, na mesto ${a.length - 1}, i isto to mesto se upisuje u mapu.${never(told, "ins", " Niz se pri tome ne pregleda.")}` : `Mapa već ima ${show(x)}, na mestu ${at}. Odgovor je ${code("false")}, a niz se i ne dodiruje.` });
        } else if (op === "remove" && at < 0) {
          out.push(false);
          f.push({ at: i, out: [...out], a: [...a], map: map(), look, line: `${show(x)} nije u mapi`, hl: ["let Some(hole) = self.place.remove(&val) else {"], say: `Mapa ne zna za ${show(x)}, pa nema šta da se izbaci: ${code("false")}. Jedno traženje, i gotovo.` });
        } else if (op === "remove") {
          const last = a.at(-1), end = a.length - 1;
          look[x] = "compare"; if (last !== x) look[last] = "active";
          f.push({ at: i, out: [...out], a: [...a], map: map().filter(([v]) => v !== x), look, jump: last === x ? null : [end, at], line: `rupa je na mestu ${at}`, hl: ["let Some(hole) = self.place.remove(&val) else {"], say: `${show(x)} se vadi iz mape, i ona usput kaže gde je u nizu: na mestu <b>${at}</b>. ${last === x ? "To je baš poslednje mesto u nizu." : `Tu će ostati rupa, a popuniće je poslednji član, ${show(last)}.${never(told, "why", " Bilo ko drugi bi iza sebe ostavio novu rupu.")}`}` });
          a[at] = last; a.pop(); out.push(true);
          f.push({ at: i, out: [...out], a: [...a], map: map(), look: last === x ? {} : { [last]: "found" }, line: last === x ? "niz je samo skraćen" : `${show(last)} → mesto ${at}`, hl: last === x ? ["if let Some(&moved) = self.values.get(hole) {"] : ["self.values.swap_remove(hole);", "self.place.insert(moved, hole);"], say: last === x ? `<b>Zamka: izbačen je poslednji.</b> Niko se nije premestio, i mesto ${at} više ne postoji. Zato se u mapu ne upisuje ništa. Bez te provere bi se ${show(x)} vratio u mapu, iako ga u nizu nema.` : `${show(last)} je prešao na mesto ${at}, niz je kraći za jedan, a mapi je javljeno novo mesto.${never(told, "tell", ` Da to izostane, mapa bi ga i dalje tražila na mestu ${end}, kog više nema.`)}` });
        } else {
          const k = below(a.length); out.push(a[k]); look[a[k]] = "found";
          f.push({ at: i, out: [...out], a: [...a], map: map(), look, pick: k, line: `k = ${k}, šansa 1/${a.length}`, hl: ["let k = self.below(self.values.len());", "self.values[k]"], say: `Slučajno mesto od 0 do ${a.length - 1} je ${k}, a tu je ${show(a[k])}. ${never(told, "rnd", "Rupa nema, pa svako mesto daje tačno jednog člana, i svaki član ima tačno jedno mesto. Mapa za ovo ne treba.")}`.trim() });
        }
      });
      f.push({ done: true, out, answer: out, a: [...a], map: map(), look: {}, line: `na kraju: ${members(a.length)}`, hl: ["if let Some(&moved) = self.values.get(hole) {"], say: `Nijedan poziv nije prošao kroz niz. Izbacivanje je najviše što se radi: jedno traženje u mapi, jedno premeštanje i jedan upis u mapu, i za osam članova i za sto hiljada.` });
      return f;
    },
    draw(f, input) {
      const m = [...strip(f, input), center("l", 112, f.line), label("s", 40, 142, "values: članovi, a ispod je mesto"), ...(f.a.length ? [] : [label("se", 40, 204, "prazan", { size: 13 })]), ...array(184, f.a, (v) => f.look[v] ?? "idle")];
      if (f.jump) m.push(mark.arc("j", mid(f.jump[0]), mid(f.jump[1]), 182, { state: "active", lift: 26 }));
      m.push(label("p", 40, 270, "place: član, a ispod je njegovo mesto u nizu"), ...(f.map.length ? [] : [label("pe", 40, 304, "prazna", { size: 13 })]));
      // Mapa nema redosled; crta se po vrednosti, da se ne bi mešala sa nizom.
      [...f.map].sort((p, q) => p[0] - q[0]).forEach(([v, i], k) => m.push(mark.cell("m" + v, X(k), 282, NW - 6, 34, show(v), { size: 15, sub: `→ ${i}`, state: f.look[v] ?? "idle" })));
      return m;
    },
    article: [
      ["Ideja", `<p>Heš skup brzo nalazi po vrednosti, a niz po mestu. Umesto izbora jednog od njih, drže se oba. ${concept("hashmap", "HashMap")} uz broj čuva njegovo mesto, i time je „pronađi u nizu“ postalo jedno traženje.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog poziva važi pravilo: u nizu je svaki član tačno jednom, i za svakog x u mapi stoji mesto na kom je x.</p>
        <ul><li><b>Dodavanje</b> upisuje novog na kraj, na mesto koje je jednako staroj dužini. Ostali se ne pomeraju.</li>
        <li><b>Izbacivanje</b> menja mesto samo jednom članu, poslednjem, i baš njemu se mapa ispravi.</li>
        <li><b>Izvlačenje</b> ne menja ništa osim stanja generatora.</li></ul>`],
      ["Zašto je izbor i posle izbacivanja ravnomeran", `
        <p>Niz sa n članova nema rupa ni ponavljanja. Zato je veza između mesta 0 do n − 1 i članova jedan na jedan. Mesto k se bira sa šansom tačno 1/n, pa i svaki član ima šansu 1/n.</p>
        <p>Izbacivanje pomeša redosled, ali to ne smeta. Pravilo nigde ne kaže <b>koji</b> član je na kom mestu, nego samo da svaki ima jedno. Ni prethodna izvlačenja ne utiču: novo k se bira iznova, bez obzira na to kako je niz do tada nastao. Slika tog dokaza je u sledećoj kartici.</p>`],
      ["Zamka: izbacivanje poslednjeg", `
        <p>Često se napiše ovako: izvadi x iz mape, uzmi poslednjeg iz niza, upiši mu mesto rupe, skrati niz. Kad je x baš poslednji, treći korak ga <b>vrati u mapu</b>. Kasnije ${code("insert(x)")} odgovori ${code("false")}, iako x nije u skupu, a ${code("remove")} čita mesto kog nema.</p>
        <p>Ovde se prvo skrati niz, pa se pogleda ko je sada na mestu rupe. Ako nema nikoga, nije se ni premestio niko.</p>`],
      ["Složenost", `<p><b>Vreme, O(1)</b> u proseku za sva tri poziva. Izvlačenje ne dira mapu. Dodavanje povremeno udvostruči niz ili mapu, i taj jedan poziv je O(n), ali se to na sve pozive raspodeli. <b>Memorija, O(n):</b> za 100.000 članova oko 2,75 MB, prema 0,52 MB za sam niz i 0,66 MB za sam heš skup. Skoro sve odlazi na mapu.</p>`],
      ["Brža ili manja mapa", `<p>Mesto ne mora da bude ${code("usize")}. Sa ${code("u32")} jedan zapis u mapi pada sa 16 na 8 bajtova, jer nestaje i prazan prostor za poravnanje. Ovde je ostavljen ${code("usize")}, jer ne traži pretvaranje na svakom mestu. Više se dobija kratkom heš funkcijom, vidi ${concept("hasher-i-buildhasherdefault", "Hasher i BuildHasherDefault")}; izmereno je u poređenju.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("entry", "Entry::Vacant")} drži nađeno slobodno mesto u mapi, pa provera i upis koriste isto heširanje.</li><li>${code("values.get(hole)")} vraća ${code("None")} kad je izbačen poslednji, i zamka se rešava jednim ${concept("if-let", "if let")}.</li><li>${code("RandomState::new().hash_one(0)")} daje seme koje sistem bira pri pokretanju, pa program bez spoljnog paketa svaki put izvlači drugačije.</li></ul>`],
    ],
  };

  // ---------- 4. ista šansa ----------
  /** Niz koji se posle izbacivanja ne zatvara: mesta sa članovima i rupe, u poslednjem trenutku kad skup nije prazan. */
  function withHoles(calls) {
    const slots = []; let best = null;
    for (const { op, x } of calls) {
      const at = slots.indexOf(x);
      if (op === "insert" && at < 0) slots.push(x);
      if (op === "remove" && at >= 0) slots[at] = null;
      if (slots.some((v) => v !== null)) best = [...slots];
    }
    return best;
  }
  const answers = ({ calls, seed }) => listOnly.frames({ calls, seed }).at(-1).answer;
  const fair = {
    id: "ista_sansa", tab: "Ista šansa", title: "Zašto rupa kvari izbor, a premeštanje ne", height: 420,
    lead: "Šta ako se izbačeni samo precrta, a ko pogodi rupu uzme <b>prvog desno</b> od nje? Uvek se dobije neki član, pa greška ne upada u oči. Šanse ipak više nisu iste.",
    frames(input) {
      const slots = withHoles(input.calls), m = slots.length, holes = slots.filter((v) => v === null).length, dense = slots.filter((v) => v !== null), n = dense.length;
      const next = (i) => { while (slots[i % m] === null) i++; return i % m; }, hits = Array(m).fill(0);
      range(m).forEach((i) => hits[next(i)]++);
      const top = Math.max(...hits), lucky = slots[hits.indexOf(top)], f = [], base = { slots, dense, hits, next: range(m).map(next) };
      f.push({ ...base, stage: 0, say: `Isti pozivi, ali bez zatvaranja rupa: ${holes ? `od ${m} ${plural(m, "mesta", "mesta", "mesta")} ${plural(holes, "prazno je", "prazna su", "prazno je")} ${holes}, a ${plural(n, "član je", "člana su", "članova je")} ${n}` : `ovde nijedna rupa nije ni nastala, i svih ${m} mesta je popunjeno`}. Bira se slučajno mesto, svako sa šansom ${code(`1/${m}`)}.` });
      if (holes) f.push({ ...base, stage: 1, say: `Rupa ne može da bude odgovor, pa se sa nje ide desno do prvog člana, a sa kraja se nastavlja od početka. Lukovi pokazuju čijem članu pripadne koja rupa.` });
      f.push({ ...base, stage: 2, say: top > 1 ? `Kad se mesta prebroje, ${show(lucky)} dobija ${top} od ${m}, a trebalo bi da svako ima ${code(`1/${n}`)}. ${n === 1 ? "Ovde je član jedini, pa greška ne smeta." : "<b>Ko stoji iza rupe, nosi i njenu šansu.</b> Što je više brisanja jedno do drugog, to je razlika veća."}` : `Svako ima tačno jedno mesto, pa je ovde i ovo pravilo pošteno. Test bez brisanja zato ne bi ništa otkrio.` });
      f.push({ ...base, stage: 3, say: `Dole je isti skup posle premeštanja: ${members(n)} na mestima 0 do ${n - 1}, bez rupa. Broj mogućih mesta je sada tačno broj članova.` });
      f.push({ ...base, stage: 4, answer: answers(input), say: `Svako mesto daje jednog člana, i svaki član ima jedno mesto, pa svi imaju ${code(`1/${n}`)}. <b>Ko je na kom mestu, nije važno</b>: ma kako da su izbacivanja pomešala redosled, stupci ostaju isti.` });
      return f;
    },
    draw(f) {
      const m = f.slots.length, n = f.dense.length, w = 52, x0 = (k) => (W - k * w) / 2 + 2, H = 56, scale = H / Math.max(...f.hits.map((h) => h / m), 1 / n);
      const mx = (i) => x0(m) + i * w + (w - 4) / 2, out = [label("a", 12, 20, "sa rupama: ko pogodi rupu, uzima prvog desno")];
      f.slots.forEach((v, i) => out.push(mark.cell("s" + i, x0(m) + i * w, 74, w - 4, 34, v === null ? "" : show(v), { size: 14, state: v === null ? "ghost" : f.stage >= 2 && f.hits[i] > 1 ? "compare" : "idle" })));
      if (f.stage >= 1) f.next.forEach((to, i) => { if (to !== i) out.push(mark.arc("h" + i, mx(i), mx(to), 72, { state: "compare", lift: 18 + Math.min(20, Math.abs(to - i) * 3) })); });
      const bar = (key, x, y, p, t, state) => [mark.cell(key, x, y, w - 4, Math.max(2, p * scale), "", { state }), mark.text(key + "t", x + (w - 4) / 2, y + p * scale + 17, t, { anchor: "middle", size: 12 })];
      if (f.stage >= 2) f.slots.forEach((v, i) => { if (v !== null) out.push(...bar("p" + i, x0(m) + i * w, 116, f.hits[i] / m, `${f.hits[i]}/${m}`, Math.abs(f.hits[i] / m - 1 / n) < 1e-9 ? "found" : f.hits[i] / m > 1 / n ? "compare" : "active")); });
      if (f.stage >= 3) {
        out.push(label("b", 12, 236, "bez rupa: poslednji je prešao na upražnjeno mesto"));
        f.dense.forEach((v, i) => out.push(mark.cell("d" + i, x0(n) + i * w, 250, w - 4, 34, show(v), { size: 14, state: "idle" })));
      }
      if (f.stage >= 4) f.dense.forEach((v, i) => out.push(...bar("q" + i, x0(n) + i * w, 292, 1 / n, `1/${n}`, "found")));
      return out;
    },
    article: [
      ["Dokaz u jednoj rečenici", `<p>Ako je mesto izabrano ravnomerno, a veza između mesta i članova je jedan na jedan, onda je i član izabran ravnomerno. Oba uslova su potrebna. Prvi daje generator, drugi daje pravilo da niz nema rupa ni ponavljanja.</p>`],
      ["Zašto pogrešno pravilo prolazi testove", `<p>Uvek vraća člana skupa, nikad ne vraća izbačenog, i posle dovoljno poziva izađu svi. Test koji proverava samo to je zadovoljan. Tek brojanje pokaže razliku. U testu ${code("holes_fail_the_same_check")} je izvučeno 50.000 puta iz pet članova sa tri rupe, i odstupanje je više desetina puta iznad granice koju ispravan izbor skoro nikad ne pređe.</p>`],
      ["Kako se rupe rešavaju pošteno", `<p>Rupa može i da ostane, ako se posle promašaja <b>baca ponovo</b>. Tada svaki član ima tačno jedno mesto koje se računa, pa su šanse iste. Prosečan broj bacanja je broj mesta podeljen sa brojem članova. Kad je pola mesta prazno, to su dva bacanja, ali posle velikog brisanja može da ih bude hiljadu, osim ako se niz povremeno zbije.</p>`],
      ["Šta je sa pristrasnošću generatora", `<p>Ako se slučajan broj svede na opseg sa ${code("% n")}, neka mesta su malo verovatnija i pre nego što se dođe do članova. Funkcija ${code("below")} zato višak odbacuje i baca ponovo. Kako to radi, sa malim brojevima, piše na stranici ${concept("slucajni-brojevi", "Random numbers")}.</p>`],
      ["Srodna provera", `<p>Isto pitanje, da li svako ima jednaku šansu, na drugom problemu obrađuje ${reservoir("zamka", "Reservoir sampling")}: tamo članovi stižu iz toka nepoznate dužine, pa se mesto ne može izabrati unapred.</p>`],
    ],
  };

  const ex = "insert 40, insert 15, insert 72, insert 33, insert 15, random, remove 15, random, remove 72, remove 15, random, insert 8, random";
  LC.start({
    strict: true,
    number: 380, title: "Insert Delete GetRandom O(1)", difficulty: "Srednje", url: "https://leetcode.com/problems/insert-delete-getrandom-o1/",
    meta: {
      date: "2026-12-30",
      card: "slucajan-clan",
      summary: "Skup u kom su dodavanje, izbacivanje i izvlačenje slučajnog člana O(1).",
      topics: ["Array", "Hash table", "Random numbers"],
      techniques: ["Brute force", "Hash table"],
      structures: ["HashMap", "HashSet", "Vec"],
      rust: ["Default", "entry", "if let", "impl and methods", "let else", "position", "swap_remove", "wrapping_add", "wrapping_neg"],
    },
    input: {
      fields: [{ id: "calls", label: "pozivi", size: 64 }, { id: "seed", label: "seme", size: 6 }],
      presets: [
        { label: "Izbacivanje iz sredine i sa kraja", values: { calls: ex, seed: "4" } },
        { label: "LeetCode primer", values: { calls: "insert 1, remove 2, insert 2, random, remove 1, insert 2, random", seed: "1" } },
        { label: "Izbacivanje jedinog", values: { calls: "insert 5, remove 5, remove 5, insert 5, random", seed: "1" } },
        { label: "Mnogo rupa zaredom", values: { calls: "insert 10, insert 20, insert 30, insert 40, insert 50, insert 60, remove 20, remove 30, remove 40, random, random, random", seed: "7" } },
        { label: "Negativni i nula", values: { calls: "insert -7, insert 0, insert 7, remove -7, random, insert -7, random, remove 7, random", seed: "2" } },
      ],
      parse(q) {
        const parts = q.calls.toLowerCase().split(/[,;]+/).map((t) => t.trim()).filter(Boolean), inside = new Set();
        if (!parts.length || parts.length > MAX_CALLS) throw new Error(`pozivi: od 1 do ${MAX_CALLS}, razdvojeni zarezom.`);
        const calls = parts.map((t) => {
          const m = /^(insert|remove|random)(?:\s+(-?\d+))?$/.exec(t);
          if (!m || (m[1] === "random") !== (m[2] == null)) throw new Error(`pozivi: „${LC.esc(t)}“ nije insert broj, remove broj ni random.`);
          if (m[1] === "random") { if (!inside.size) throw new Error("pozivi: random iz praznog skupa nije dozvoljen."); return { op: "random" }; }
          const x = Number(m[2]) || 0;
          if (x < -99 || x > 999) throw new Error("pozivi: za prikaz su brojevi od −99 do 999.");
          if (m[1] === "insert") inside.add(x); else inside.delete(x);
          if (inside.size > MAX_SIZE) throw new Error(`pozivi: za prikaz u skupu može da bude najviše ${MAX_SIZE} brojeva odjednom.`);
          return { op: m[1], x };
        });
        if (calls.every((c) => c.op !== "insert")) throw new Error("pozivi: potreban je bar jedan insert.");
        const seed = Number(q.seed);
        if (!Number.isInteger(seed) || seed < 0 || seed > 999999) throw new Error("seme: ceo broj od 0 do 999999.");
        return { calls, seed };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), kinds = [2, 5, 12][r(3)], values = range(kinds).map((i) => i * 37 - 60), inside = new Set(), calls = [], count = 1 + r(MAX_CALLS);
        while (calls.length < count) {
          const x = values[r(kinds)], op = calls.length === 0 ? "insert" : ["insert", "insert", "remove", "random"][r(4)];
          if (op === "random") { if (inside.size) calls.push({ op }); continue; }
          if (op === "insert" && !inside.has(x) && inside.size === MAX_SIZE) continue;
          if (op === "insert") inside.add(x); else inside.delete(x);
          calls.push({ op, x });
        }
        return { calls, seed: r(1000) };
      },
      /** Nezavisno od scena: dodavanje i izbacivanje moraju da se slože sa skupom, a izvučeni da bude njegov član. */
      valid({ calls }, got) {
        const set = new Set();
        return got.length === calls.length && calls.every(({ op, x }, i) => {
          if (op === "random") return set.has(got[i]);
          const had = set.has(x);
          if (op === "insert") { set.add(x); return got[i] === !had; }
          set.delete(x);
          return got[i] === had;
        });
      },
    },
    scenes: [task, setOnly, listOnly, both, fair],
    compare: {
      nLabel: "članova skupa",
      layouts: [["mixed", "izbaci, dodaj, izvuci"], ["draw", "samo izvlačenje"], ["shrunk", "izvlačenje, skup je bio 10.000"]],
      benchNote: "Vreme je <b>po pozivu</b>. U prvom rasporedu se u krug izbaci slučajan član, doda nov i izvuče jedan, pa skup ostaje iste veličine. U trećem je skup prvo imao 10.000 članova, pa je izbacivanjem sveden na n. Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu.",
      verdictTitle: "Izabrano: niz i mapa mesta",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(v < 20 ? Math.round(v * 10) / 10 : Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { hash_set_only: "heš skup", list_only: "samo niz" }, kinds = { mixed: "mešano", draw: "samo izvlačenje", shrunk: "smanjen skup" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((r) => r[v] < r.list_and_places * 0.95); return rows.length ? [`${names[v]}, ${kinds[k]}: ${rows.map((r) => `n = ${num(r.n)} (${t(r[v])} prema ${t(r.list_and_places)})`).join(", ")}`] : []; }));
        const big = at("mixed", 100000), d = at("draw", 100000), s = at("shrunk", 10), small = at("mixed", 10);
        return `<p>Jedino rešenje kod kog su sva tri poziva O(1) u proseku. Sa 100.000 članova poziv u mešanom radu traje ${t(big.list_and_places)}, a sa deset ${t(small.list_and_places)}.</p>
        <ul><li><b>Zašto ne samo heš skup:</b> jedno izvlačenje iz 100.000 članova traje ${t(d.hash_set_only)}, prema ${t(d.list_and_places)}. Kad se skup sa 10.000 smanji na deset, i dalje je ${t(s.hash_set_only)}, jer prolazi kroz staru tabelu.</li>
        <li><b>Zašto ne samo niz:</b> izvlači jednako brzo, ali svako dodavanje i izbacivanje traži broj redom. Za 100.000 članova je u mešanom radu ${t(big.list_only)}, ${x(big.list_only, big.list_and_places)} puta duže.</li>
        <li><b>Gde izabrano gubi za više od 5 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}. Gubi i u memoriji: oko pet puta više od samog niza.</li>
        <li><b>Koliko košta heširanje:</b> isti niz i mapa sa kratkom heš funkcijom, jednim množenjem, traju u mešanom radu ${t(small.quick_hash)} za deset članova i ${t(at("mixed", 1000).quick_hash)} za hiljadu, prema ${t(small.list_and_places)} i ${t(at("mixed", 1000).list_and_places)}. Podrazumevana funkcija je ostavljena zato što vrednosti bira korisnik: kratku može namerno da navede na sudare.</li></ul>
        <p>Ako se unapred zna da članova neće biti više od nekoliko desetina, običan niz je i brži i prostiji.</p>`;
      },
      article: [
        ["Ko šta radi brzo", `
          <table><thead><tr><th>rešenje</th><th>dodaj</th><th>izbaci</th><th>izvuci</th></tr></thead><tbody>
          <tr><td>samo heš skup</td><td>O(1)</td><td>O(1)</td><td>O(n)</td></tr>
          <tr><td>samo niz</td><td>O(n)</td><td>O(n)</td><td>O(1)</td></tr>
          <tr><td>niz i mapa mesta</td><td>O(1)</td><td>O(1)</td><td>O(1)</td></tr></tbody></table>
          <p>Prva dva se tačno dopunjuju. Treće ih spaja, a cena je što svaka izmena mora da prođe kroz oba.</p>`],
        ["Opšti postupak: indeks sa strane", `<p>Ista zamisao radi kad god jedna struktura drži podatke poređane po nečemu, a treba ih naći po ključu: uz nju stoji mapa ključ → mesto, i svako premeštanje se javi mapi. Tako radi ${problem("0146", "lru_cache", "zadatak", "LRU Cache")}, gde mapa pokazuje na karike liste, i <a href="../../data_structures/indexed_heap/index.html">hip sa indeksom</a>, gde pokazuje na mesto u hipu.</p>`],
        ["Kad neko sa strane pamti mesto", `<p>Premeštanje poslednjeg menja mesto članu koji nije ni pomenut u pozivu. Zato se mesto nikad ne daje korisniku. Ako mu treba nešto što ostaje isto, rešenje je drugačije: rupe ostaju, a slobodna mesta se vezuju u ${concept("spisak-slobodnih", "spisak slobodnih")}, kao u zadatku ${problem("0379", "design_phone_directory", "spisak", "Design Phone Directory")}. Tada izvlačenje mora da baca ponovo kad pogodi rupu.</p>`],
        ["Kad isti broj sme više puta", `<p>Ako skup dozvoljava ponavljanje, a šansa treba da bude srazmerna broju ponavljanja, niz ostaje isti, a mapa uz svaki broj čuva <b>sva</b> njegova mesta. Pri izbacivanju se uzme bilo koje od njih. To je zadatak ${problem("0381", "insert_delete_getrandom_o1_duplicates_allowed", "veze", "381")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Precrtan član i ponovno bacanje.</b> Pošteno je, ali traži povremeno zbijanje niza, da rupa ne bude previše. Zamena sa poslednjim isto postiže bez tog posla.</li>
          <li><b>Sopstvena heš tabela iz koje se baca pravo na mesto.</b> Bila bi dovoljna jedna struktura, jer je i tu svaki član na tačno jednom mestu. ${code("HashSet")} iz biblioteke ne daje pristup mestu, a tabela bi morala i da se smanjuje posle brisanja, inače bi bacanja bilo sve više.</li>
          <li><b>Uređeno stablo sa brojem članova u grani.</b> Nalazi k-tog u O(log n) i čuva redosled, koji ovde niko ne traži.</li></ul>`],
      ],
    },
  });
})();
