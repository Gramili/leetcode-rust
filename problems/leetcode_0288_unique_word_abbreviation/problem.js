// Unique Word Abbreviation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: struktura se napravi jednom, a svaka scena redom odgovara na sve upite.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const wordsText = (n) => `${n} ${plural(n, "reč", "reči", "reči")}`;
  const MAX_D = 6, MAX_Q = 5;

  // ---------- račun ----------
  const short = (w) => (w.length <= 2 ? w : `${w[0]}${w.length - 2}${w.at(-1)}`);
  const unique = (a) => [...new Set(a)];
  const isUnique = (dict, w) => dict.every((d) => d === w || short(d) !== short(w));
  const listed = (out) => `[${out.join(", ")}]`;
  const letter = (c) => c.charCodeAt(0) - 97;
  const placeOf = (w) => (letter(w[0]) * 26 + letter(w.at(-1))) * 21 + w.length;

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const rowX = (n, step, w) => (i) => (W - (n * step - (step - w))) / 2 + i * step;
  /** Upiti na vrhu: tekući je istaknut, a ispod završenih stoji odgovor. */
  const strip = (f, { queries }) => queries.map((w, q) => mark.cell("q" + q, rowX(queries.length, 136, 124)(q), 14, 124, 30, w, { size: 15, state: q === f.q ? "active" : f.out[q] != null ? "seen" : "idle", sub: f.out[q] != null ? `→ ${f.out[q]}` : "" }));
  /** Rečnik u redu; ispod svake reči je njena skraćenica ili drugi natpis. */
  const DY = 106;
  const dictRow = ({ dict }, look, sub = short) => [label("dl", 20, DY - 12, "rečnik"), ...dict.map((w, i) => mark.cell("d" + i, rowX(dict.length, 120, 110)(i), DY, 110, 32, w, { size: 15, state: look(i), sub: sub(w, i) }))];
  /** Mapa kao redovi: skraćenica, pa njen sadržaj. */
  const rows = (entries, look) => [label("ml", 20, 182, "mapa: skraćenica → reči"), ...entries.flatMap(([k, list], r) => [mark.cell("k" + k, 20, 192 + r * 38, 80, 30, k, { size: 15, state: look(k) }), ...list.map((w, i) => mark.cell(`v${k}_${i}`, 116 + i * 106, 192 + r * 38, 100, 30, w, { size: 14, state: look(k) }))])];
  const HEIGHT = 430;
  /** Zajednički okvir upita: jedan ili više kadrova po upitu, pa završni kadar. */
  const finish = (f, out, extra, hl) => f.push({ ...extra, out: [...out], done: true, answer: [...out], hl, say: `Odgovori: <b>${listed(out)}</b>.` });

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ima li neka druga reč istu skraćenicu?", height: 190,
    lead: `Skraćenica reči je prvo slovo, broj izostavljenih slova i poslednje slovo: ${code("internationalization")} je ${code("i18n")}. Zadat je rečnik, a zatim stižu upiti: da li je skraćenica zadate reči <b>jedinstvena</b>, to jest da je nema nijedna <b>druga</b> reč iz rečnika?`,
    frames({ dict, queries }) {
      const f = [], out = [];
      f.push({ out: [], say: `U rečniku ${plural(dict.length, "je", "su", "je")} ${wordsText(dict.length)}, a ispod svake je njena skraćenica. Reči do dva slova nemaju šta da izostave, pa su same sebi skraćenica.` });
      queries.forEach((w, q) => {
        const same = dict.map((_, i) => i).filter((i) => short(dict[i]) === short(w)), other = same.filter((i) => dict[i] !== w), ok = !other.length;
        f.push({ q, out: [...out], same, other, say: `${code(w)} → ${code(short(w))}. ${!same.length ? "Te skraćenice u rečniku nema, pa je odgovor da." : ok ? `Skraćenica postoji, ali je ima samo ${code(w)}${same.length > 1 ? ", i to više puta" : ""}. Reč ne smeta samoj sebi, pa je odgovor da.` : `Istu ima i ${code(dict[other[0]])}, a to je druga reč. Odgovor je ne${dict.includes(w) ? ", iako je i sama u rečniku" : ""}.`}` });
        out.push(ok);
      });
      f.push({ out: [...out], done: true, answer: [...out], say: `Odgovori: <b>${listed(out)}</b>. Rečnik se zadaje jednom, a upita ima mnogo, pa vredi nešto spremiti unapred.` });
      return f;
    },
    draw: (f, input) => [...strip(f, input), ...dictRow(input, (i) => (f.other?.includes(i) ? "compare" : f.same?.includes(i) ? "found" : f.done ? "seen" : "idle"))],
    article: [
      ["Zadatak svojim rečima", `
        <p>LeetCode napravi strukturu i redom poziva njenu metodu:</p>
        <pre>["ValidWordAbbr", "isUnique", "isUnique", "isUnique", "isUnique", "isUnique"]
[[["deer", "door", "cake", "card"]], ["dear"], ["cart"], ["cane"], ["make"], ["cake"]]
izlaz: [null, false, true, false, true, true]</pre>
        <p>Zadatak je na LeetCode-u zaključan (premium), pa su tekst i ograničenja ovde po sećanju.</p>`],
      ["Dva slučaja za „da“", `
        <ul><li>Nijedna reč iz rečnika nema tu skraćenicu.</li>
        <li>Imaju je samo reči jednake zadatoj. ${code("cake")} iz primera je u rečniku, a odgovor je ipak da.</li></ul>
        <p>Drugi slučaj je mesto gde se najčešće pogreši: nije dovoljno pitati da li je skraćenica zauzeta, nego i <b>čija je</b>.</p>`],
      ["Zamka: ista reč više puta", `
        <p>Rečnik sme da ponovi reč. Dva puta ${code("cake")} je i dalje jedna reč, pa brojač pojavljivanja skraćenice daje pogrešan odgovor. Treba brojati <b>različite</b> reči.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Reči u rečniku je do 30.000, a svaka ima od 1 do 20 malih slova.</li><li>Upita je najviše 5.000, sa rečima istog oblika.</li></ul>`],
      ["Četiri načina", `
        <ol><li><b>Prolaz za svaki upit:</b> bez pripreme.</li>
        <li><b>Sve reči po skraćenici:</b> mapa sa skupovima.</li>
        <li><b>Jedan vlasnik:</b> mapa u kojoj je jedna reč, ili oznaka da ih je više.</li>
        <li><b>Tabela:</b> skraćenica je broj, pa nema ni heša ni teksta.</li></ol>`],
    ],
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz za svaki upit", name: "Prolaz za svaki upit", file: "scan", technique: ["Brute force"], title: "Uporedi sa svakom rečju iz rečnika", height: 230,
    time: "O(n · L)", space: "O(1)",
    lead: "Rečnik se samo sačuva. Upit prolazi kroz njega dok ne nađe drugu reč sa istom skraćenicom. n je broj reči u rečniku, L dužina reči, a vreme je za jedan upit.",
    pro: "Bez pripreme i bez dodatne memorije", con: "Kad sukoba nema, svaki upit pročita ceo rečnik",
    why: [["Prednost", "Za upit ili dva je najjeftinije ukupno."], ["Mana", "Odgovor „da“ je najskuplji, jer tek kraj rečnika potvrđuje da sukoba nema."]],
    frames({ dict, queries }) {
      const f = [], out = [], SAME = "a.len() == b.len() && a[0] == b[0] && a.last() == b.last()", ANY = "!(self.words.iter()).any(|w| same_abbreviation(w) && *w != word)";
      let read = 0, told = {};
      f.push({ out: [], read, hl: ["ValidWordAbbr { words: dictionary }"], say: `${code("new")} samo preuzme rečnik. Sav posao ostaje za upite.` });
      queries.forEach((w, q) => {
        let ok = true;
        for (let i = 0; i < dict.length && ok; i++) {
          const d = dict[i], same = short(d) === short(w); read++;
          ok = !(same && d !== w);
          const why = d.length !== w.length ? "dužine su različite" : d[0] !== w[0] ? "prvo slovo je različito" : "poslednje slovo je različito";
          f.push({ q, i, out: [...out], read, same, clash: !ok, hl: same ? [ANY] : [SAME], say: !same ? `${code(w)} i ${code(d)}: ${why}.${told.no ? "" : " Skraćenica se ne piše: dovoljno je uporediti dužinu i dva kraja."}` : ok ? `${code(d)} ima istu skraćenicu, ali je to ista reč. Ne smeta.` : `${code(w)} i ${code(d)} imaju istu skraćenicu, a različite su reči. Dalje se ne gleda, odgovor je ne.` });
          if (!same) told.no = true;
        }
        out.push(ok);
        if (ok) f.push({ q, out: [...out], read, hl: [ANY], say: `Rečnik je pročitan do kraja, a druge reči sa ${code(short(w))} nema. Odgovor je da.` });
      });
      finish(f, out, { read }, ["words: Vec<String>,"]);
      return f;
    },
    draw: (f, input) => [...strip(f, input), ...dictRow(input, (i) => (i === f.i ? (f.clash ? "compare" : f.same ? "found" : "active") : f.i != null && i < f.i ? "dim" : "idle")), label("rd", W / 2, 200, `pročitano reči: ${f.read}`, { anchor: "middle", size: 15 })],
    article: [
      ["Ideja", `<p>Definicija iz zadatka prepisana u uslov: postoji li reč koja ima istu skraćenicu, a nije ova. ${concept("any-i-all", "<code>any</code>")} staje čim je nađe.</p>`],
      ["Skraćenica se ne pravi", `<p>Dve skraćenice su iste tačno kad su isti dužina, prvo i poslednje slovo. Za reči od tri i više slova to direktno piše u skraćenici. Kraće reči su same sebi skraćenica, a dužina i dva kraja ih potpuno određuju. Zato je pravilo jedno za sve dužine, i nijedan novi tekst nije potreban.</p>`],
      ["Zašto je tačno", `<p>Uslov ${code("*w != word")} izuzima samu reč, ma koliko puta bila u rečniku. Sve ostalo je prolaz kroz ceo spisak.</p>`],
      ["Složenost", `<p><b>Upit, O(n · L)</b> u najgorem slučaju: tekst se poredi samo sa rečima iste skraćenice, a u nezgodnom rečniku to su skoro sve. Obično je dovoljno pogledati dužinu i dva slova. Za 30.000 reči i 5.000 upita je to do 150 miliona pogledanih reči. <b>Pravljenje, O(1)</b>, i <b>dodatna memorija, O(1)</b>.</p>`],
      ["Kada je dobar izbor", `<p>Kad se rečnik menja između upita, ili kad je upit samo jedan. Tada nema pripreme koja bi mogla da se isplati.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("a.last()")} vraća ${code("Option")}, pa se porede dva ${code("Option")}-a. Prazna reč se ne pojavljuje, inače bi ${code("a[0]")} prekinuo program.</li>
        <li>Zatvaranje ${code("same_abbreviation")} vidi ${code("word")} iz okoline, pa mu se predaje samo druga reč.</li></ul>`],
    ],
  };

  // ---------- 2. grupe ----------
  const groups = {
    id: "grupe", tab: "2. Sve reči po skraćenici", name: "Sve reči po skraćenici", file: "groups", technique: ["Hash table"], title: "Mapa od skraćenice ka skupu reči", height: HEIGHT,
    time: "O(L)", space: "O(n · L)",
    lead: "Priprema svaku reč stavi u skup pod njenom skraćenicom. Upit pogleda samo jedan skup: odgovor je da ako skupa nema, ili ako je u njemu samo zadata reč.",
    pro: "Uz odgovor se zna i koje reči su u sukobu", con: "Čuva svaku reč, iako posle druge odgovor više ne može da se promeni",
    why: [["Prednost", "Kad treba ispisati sve sporne reči, ovo je pravi oblik."], ["Mana", "Za svaku skraćenicu pravi poseban skup, i priprema je zato najskuplja."]],
    frames({ dict, queries }) {
      const f = [], out = [], G = new Map(), PUT = "groups.entry(Self::short(&word)).or_default().insert(word);";
      const snap = (o) => f.push({ G: [...G].map(([k, v]) => [k, [...v]]), out: [...out], ...o });
      snap({ built: 0, hl: ["let mut groups: HashMap<String, HashSet<String>> = HashMap::new();"], say: "Pre prvog upita se pravi mapa. Na početku je prazna." });
      const told = {};
      dict.forEach((w, i) => {
        const k = short(w), old = G.get(k), again = old?.has(w);
        if (!old) G.set(k, new Set()); G.get(k).add(w);
        snap({ built: i + 1, key: k, hl: [PUT], say: !old ? `${code(w)} → ${code(k)}. Takve skraćenice još nema, pa ${code("or_default")} napravi prazan skup, i reč uđe u njega.` : again ? `${code(w)} je opet ista reč. Skup je već ima, pa se u njemu ništa ne menja.${told.again ? "" : " Spisak bi je upisao dvaput, i kasnije bi izgledalo kao da je sporna."}` : `${code(w)} ima istu skraćenicu ${code(k)}. Skup sada ima ${wordsText(G.get(k).size)}, pa je ta skraćenica sporna.` });
        if (again) told.again = true;
      });
      queries.forEach((w, q) => {
        const k = short(w), g = G.get(k), ok = !g || (g.size === 1 && g.has(w));
        snap({ q, key: k, ok, hl: [g ? "Some(group) => group.len() == 1 && group.contains(&word)," : "None => true,"], say: !g ? `${code(w)} → ${code(k)}. Tog ključa u mapi nema. Odgovor je da.` : ok ? `${code(w)} → ${code(k)}. U skupu je jedna reč, i to baš ${code(w)}. Odgovor je da.` : g.size > 1 ? `${code(w)} → ${code(k)}. U skupu ${plural(g.size, "je", "su", "je")} ${wordsText(g.size)}, pa je bar jedna različita od zadate. Odgovor je ne.` : `${code(w)} → ${code(k)}. U skupu je samo jedna reč, ali je to ${code([...g][0])}. Odgovor je ne.` });
        out.push(ok);
      });
      finish(f, out, { G: [...G].map(([k, v]) => [k, [...v]]) }, ["groups: HashMap<String, HashSet<String>>,"]);
      return f;
    },
    draw: (f, input) => [...strip(f, input), ...dictRow(input, (i) => (f.built != null ? (i === f.built - 1 ? "active" : i < f.built ? "dim" : "idle") : "dim")), ...rows(f.G, (k) => (k !== f.key ? "idle" : f.q == null ? "active" : f.ok ? "found" : "compare"))],
    article: [
      ["Ideja", `<p>Skraćenica je ključ, a sve reči koje je imaju su vrednost. To je obično grupisanje po ključu, kao u zadatku <a href="../leetcode_0049_group_anagrams/index.html">Group Anagrams</a>. Upit umesto celog rečnika gleda jednu grupu.</p>`],
      ["Zašto skup, a ne spisak", `<p>U spisku bi ${code("cake, cake")} imalo dužinu dva, i izgledalo kao sukob. ${concept("hashset", "HashSet")} istu reč drži jednom, pa je njegova veličina broj <b>različitih</b> reči.</p>`],
      ["Zašto je tačno", `<p>Druga reč sa istom skraćenicom postoji tačno kad u grupi ima nešto osim zadate reči. Ako grupa ima bar dve različite reči, bar jedna nije zadata. Ako ima jednu, odlučuje da li je to ona.</p>`],
      ["Složenost", `<p><b>Upit, O(L)</b> u proseku: napiše se skraćenica, izračuna njen heš i najviše jednom uporedi reč. <b>Pravljenje, O(n · L)</b>. <b>Memorija, O(n · L)</b>: rečnik se premesti u skupove, a za svaku različitu skraćenicu postoji ključ i poseban skup sa svojom tabelom.</p>`],
      ["Šta je suvišno", `<p>Čim grupa ima dve reči, svaki sledeći odgovor za nju je ne. Ko su te dve i koliko ih još ima, upit nikad ne pita. Sledeće rešenje ih zato ni ne čuva.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("for word in dictionary")} predaje vlasništvo, pa se reč premesti u skup bez kopiranja.</li>
        <li>${concept("or-default", "<code>or_default</code>")} napravi prazan skup samo kad ključa nema.</li>
        <li>${code("&word[..1]")} je isečak teksta. Radi jer su reči od malih engleskih slova, a svako je jedan bajt.</li></ul>`],
    ],
  };

  // ---------- 3. jedan vlasnik ----------
  const owner = {
    id: "vlasnik", tab: "3. Jedan vlasnik", name: "Jedan vlasnik", file: "one_word", technique: ["Hash table"], title: "Jedna reč, ili oznaka da ih je više", height: HEIGHT,
    time: "O(L)", space: "O(n · L)",
    lead: "Uz skraćenicu se čuva samo jedna reč, njen vlasnik. Kad se pojavi druga reč sa istom skraćenicom, vlasnik se zameni oznakom da je sporna. Oznaka je konačna.",
    pro: "Čuva samo ono što može da utiče na odgovor", con: "I dalje pravi tekst skraćenice i računa heš za svaku reč i svaki upit",
    why: [["Prednost", "Tri moguća stanja skraćenice su tri grane koda: slobodna, sporna, zauzeta."], ["Mana", "Za svaki upit pravi nov tekst i računa njegov heš, a to je samo drugi zapis za dva slova i broj."]],
    frames({ dict, queries }) {
      const f = [], out = [], G = new Map();
      const view = () => [...G].map(([k, v]) => [k, [v ?? "više njih"]]), snap = (o) => f.push({ G: view(), out: [...out], ...o });
      snap({ built: 0, hl: ["let mut owner: HashMap<String, Option<String>> = HashMap::new();"], say: `Mapa je prazna. Vrednost će biti ${code("Some(reč)")} dok je vlasnik jedan, a ${code("None")} kad ih je više.` });
      dict.forEach((w, i) => {
        const k = short(w), known = G.get(k), had = G.has(k);
        if (!had) G.set(k, w); else if (known !== w) G.set(k, null);
        snap({ built: i + 1, key: k, hl: [!had ? "owner.insert(short, Some(word));" : known !== w && known !== null ? "*known = None;" : "if known.as_ref() != Some(&word) {"], say: !had ? `${code(w)} → ${code(k)}. Skraćenica je slobodna, i ${code(w)} postaje vlasnik.` : known === w ? `${code(w)} → ${code(k)}. Vlasnik je ista reč, pa sukoba nema.` : known === null ? `${code(w)} → ${code(k)}. Skraćenica je već sporna, i to se ne menja.` : `${code(w)} → ${code(k)}. Vlasnik je ${code(known)}, a ovo je druga reč. Skraćenica postaje sporna, i nijedna od dve se više ne pamti.` });
      });
      queries.forEach((w, q) => {
        const k = short(w), v = G.get(k), ok = !G.has(k) || v === w;
        snap({ q, key: k, ok, hl: [!G.has(k) ? "None => true," : v === null ? "Some(None) => false," : "Some(Some(w)) => *w == word,"], say: `${code(w)} → ${code(k)}. ${!G.has(k) ? "Slobodna je, pa je odgovor da." : v === null ? "Sporna je. Među dve ili više različitih reči bar jedna nije zadata, pa je odgovor ne." : ok ? "Vlasnik je baš ta reč. Odgovor je da." : `Vlasnik je ${code(v)}, druga reč. Odgovor je ne.`}` });
        out.push(ok);
      });
      finish(f, out, { G: view() }, ["owner: HashMap<String, Option<String>>,"]);
      return f;
    },
    draw: groups.draw,
    article: [
      ["Ideja", `<p>Za odgovor su važna samo tri stanja: niko nema tu skraćenicu, ima je tačno jedna reč, ili više njih. Samo u drugom stanju treba znati i koja je reč.</p>`],
      ["Zašto je oznaka konačna", `<p>Reči se iz rečnika ne brišu. Kad skraćenicu imaju dve različite reči, uvek će ih imati bar dve. Zato iz spornog stanja nema povratka, i ni ponovljen stari vlasnik ga ne menja. Česta greška je baš tu: ako se pri sukobu ključ <i>obriše</i>, treća reč bi skraćenicu ponovo zauzela.</p>`],
      ["Zašto je tačno", `<p>Sporna skraćenica znači da postoje bar dve različite reči. Zadata može da bude jednaka najviše jednoj, pa druga sigurno smeta. Kad je vlasnik jedan, sve reči sa tom skraćenicom su mu jednake, pa je dovoljno jedno poređenje.</p>`],
      ["Složenost", `<p>Ista kao kod grupa: <b>upit, O(L)</b> u proseku, <b>pravljenje, O(n · L)</b>, <b>memorija, O(n · L)</b>. Razlika je u konstanti: po skraćenici jedna reč umesto celog skupa.</p>`],
      ["Šta je još suvišno", `<p>Za svaki upit se napravi nov tekst od nekoliko znakova, pa izračuna njegov heš, pa nađe ključ, pa uporede tekstovi ključeva. A ceo taj tekst je samo drugi zapis za dva slova i jedan mali broj.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("Option<String>")} u mapi i ${code("Option")} koji vraća ${concept("get", "<code>get</code>")} se slažu jedan u drugi: ${code("None")}, ${code("Some(None)")} i ${code("Some(Some(w))")} su tri stanja, i ${concept("match", "<code>match</code>")} traži da se sva tri obrade.</li>
        <li>${code("get_mut")} daje mesto u mapi, pa se vlasnik menja bez ponovnog traženja.</li></ul>`],
    ],
  };

  // ---------- 4. tabela ----------
  const direct = {
    id: "tabela", tab: "4. Tabela", name: "Tabela", file: "table", best: true, technique: ["Direct addressing"], title: "Skraćenica je broj, a broj je mesto", height: 390,
    time: "O(L)", space: "O(1)",
    lead: "Skraćenicu određuju dva slova i dužina do 20. Zato ih je najviše 26 · 26 · 21 = 14.196, i svaka može da ima svoje mesto u nizu. U njemu stoji redni broj vlasnika, ili oznaka.",
    pro: "Upit je malo računanja, jedno čitanje i najviše jedno poređenje reči", con: "Tabela je iste veličine i za rečnik od deset reči; uslov je mala, poznata azbuka i dužina",
    why: [["Zašto je izabrano", "Ista složenost upita kao kod mapa, a u merenju nekoliko puta brže. Isto važi i za pripremu, čim rečnik nije sasvim mali."], ["Uslov", "Radi samo zato što zadatak ograničava i slova i dužinu."]],
    frames({ dict, queries }) {
      const f = [], out = [], T = new Map(), places = unique(dict.map(placeOf));
      const snap = (o) => f.push({ T: [...T], places, out: [...out], ...o });
      snap({ built: 0, hl: ["let mut owner = vec![Self::FREE; Self::PLACES];"], say: `Niz ima 14.196 mesta, i sva su slobodna. Nacrtana su samo ona koja će rečnik upotrebiti. Reči ostaju u rečniku, a u tabelu idu njihovi redni brojevi.` });
      dict.forEach((w, i) => {
        const p = placeOf(w), v = T.get(p), had = T.has(p), same = had && v !== null && dict[v] === w;
        if (!had) T.set(p, i); else if (!same) T.set(p, null);
        snap({ built: i + 1, place: p, hl: [i === 0 ? "(first * 26 + last) * 21 + n" : !had ? "Self::FREE => i as u32," : v === null ? "Self::SHARED => Self::SHARED," : same ? "known if dictionary[known as usize] == *word => known," : "_ => Self::SHARED,"], say: `${i === 0 ? `${code(w)}: prvo slovo je ${letter(w[0])}, poslednje ${letter(w.at(-1))}, dužina ${w.length}. Mesto je (${letter(w[0])} · 26 + ${letter(w.at(-1))}) · 21 + ${w.length} = ${p}.` : `${code(w)}: mesto ${p}.`} ${!had ? `Slobodno je, pa se upisuje ${i}.` : v === null ? "Već je sporno, i tako ostaje." : same ? `Tu je reč ${v}, a to je ista reč. Ništa se ne menja.` : `Tu je reč ${v}, ${code(dict[v])}, a to je druga reč. Mesto postaje sporno.`}` });
      });
      queries.forEach((w, q) => {
        const p = placeOf(w), had = T.has(p), v = T.get(p), ok = !had || (v !== null && dict[v] === w);
        snap({ q, place: p, asked: !had ? "slobodno" : v === null ? "sporno" : String(v), who: had && v !== null ? v : null, ok, hl: [!had ? "Self::FREE => true," : v === null ? "Self::SHARED => false," : "known => self.words[known as usize] == word,"], say: `${code(w)}: mesto ${p}. ${!had ? "Slobodno je. Odgovor je da, bez čitanja ijedne reči iz rečnika." : v === null ? "Sporno je. Odgovor je ne, bez čitanja ijedne reči iz rečnika." : ok ? `Tu je ${v}. Reč ${v} u rečniku je ${code(dict[v])}, ista kao zadata. Odgovor je da.` : `Tu je ${v}, a reč ${v} je ${code(dict[v])}. Druga je reč, pa je odgovor ne.`}` });
        out.push(ok);
      });
      finish(f, out, { T: [...T], places }, ["owner: Vec<u32>,"]);
      return f;
    },
    draw(f, input) {
      const T = new Map(f.T), X = rowX(f.places.length, 120, 110), hot = f.q == null ? "active" : f.ok ? "found" : "compare";
      return [...strip(f, input), ...dictRow(input, (i) => (i === f.who ? hot : f.built != null && i === f.built - 1 ? "active" : f.built != null && i >= f.built ? "idle" : "dim"), (_, i) => String(i)),
        label("tt", 20, 188, "owner: mesto → redni broj reči"), ...f.places.flatMap((p, j) => [mark.cell("p" + p, X(j), 200, 110, 34, !T.has(p) ? "" : T.get(p) === null ? "sporno" : String(T.get(p)), { size: 16, state: p === f.place ? hot : T.has(p) ? "idle" : "ghost", sub: `mesto ${p}` })]),
        ...(f.asked ? [label("ak", W / 2, 296, `upit gleda mesto ${f.place}`, { anchor: "middle" }), mark.cell("ask", W / 2 - 70, 308, 140, 36, f.asked, { size: 17, state: hot })] : [])];
    },
    article: [
      ["Ideja", `<p>${concept("direktno-adresiranje", "Direktno adresiranje")}: kad mogućih ključeva ima malo, i kad se od ključa lako dobije redni broj, mapa nije potrebna. Ovde ključ ima tri dela: 26 prvih slova, 26 poslednjih i dužinu do 20.</p>`],
      ["Kako se od tri dela dobije jedan broj", `<p>Isto kao kod cifara, samo što svako mesto ima svoju osnovu: ${code("(prvo · 26 + poslednje) · 21 + dužina")}. Osnova za dužinu je 21, jer su moguće vrednosti od 0 do 20. Sa 20 bi se reč od dvadeset slova preklopila sa susednim mestom, i dve različite skraćenice bi postale jedna.</p>`],
      ["Zašto je tačno", `<p>Dve reči dobijaju isto mesto tačno kad su im jednaki prvo slovo, poslednje slovo i dužina, a tada im je ista i skraćenica. Važi i za reči od jednog i dva slova, pa poseban slučaj ne postoji. Pravila za stanja su ista kao u prethodnom rešenju.</p>`],
      ["Oznake", `<p>Redni brojevi idu do 29.999, pa su dve najveće vrednosti tipa ${code("u32")} slobodne za „niko“ i „više njih“. Moglo bi i ${code("Option<u32>")} uz poseban znak za spor, ali bi tabela bila dvaput veća.</p>`],
      ["Složenost", `<p><b>Upit, O(L)</b>, i to samo kad je vlasnik jedan, zbog poređenja reči. Inače je dovoljno jedno čitanje. <b>Pravljenje, O(n · L)</b>: po jedno mesto za svaku reč, i poređenje sa vlasnikom. <b>Dodatna memorija, O(1)</b>: 14.196 · 4 bajta, oko 57 KB, bez obzira na rečnik. Same reči su stigle spolja, i ne kopiraju se.</p>`],
      ["Kada ovo ne važi", `<p>Sa velikim slovima, ciframa ili dužinom do 100 tabela brzo raste. Za bilo kakav tekst se vraća mapa, a kao ključ je tada bolja trojka (prvi znak, poslednji znak, dužina) nego napisana skraćenica.</p>`],
      ["Detalji u Rustu", `<ul><li>Konstante ${code("FREE")} i ${code("SHARED")} pripadaju tipu, pa se pišu kao ${code("Self::FREE")} i smeju da stoje u obrascu za ${code("match")}. Vidi ${concept("const", "const")}.</li>
        <li>U petlji se rečnik samo pozajmljuje, a u strukturu se premesti tek na kraju. Zato vlasnik može da bude redni broj, a ne referenca: struktura koja čuva referencu na svoje polje se u Rustu ne prevodi.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 288, title: "Unique Word Abbreviation", difficulty: "Srednje", url: "https://leetcode.com/problems/unique-word-abbreviation/",
    meta: {
      date: "2026-12-22",
      card: "uparivanje-po-kljucu",
      summary: "Struktura nad rečnikom koja kaže da li neka druga reč ima istu skraćenicu (prvo slovo, broj izostavljenih, poslednje slovo).",
      topics: ["Array", "Hash table", "Strings"],
      techniques: ["Brute force", "Direct addressing", "Hash table"],
      structures: ["Array", "HashMap", "HashSet", "Vec"],
      rust: ["any and all", "const", "format!", "get", "impl and methods", "match", "or_default"],
    },
    input: {
      fields: [{ id: "d", label: "rečnik", size: 36 }, { id: "q", label: "upiti", size: 30 }],
      presets: [
        { label: "Ponovljena reč u rečniku", values: { d: "door deer cake cake card", q: "dear cake cane cart make" } },
        { label: "LeetCode 1", values: { d: "deer door cake card", q: "dear cart cane make cake" } },
        { label: "Kratke reči", values: { d: "a ab aa aba", q: "a b aa aca aba" } },
        { label: "Vlasnik se vraća posle spora", values: { d: "door deer door dear", q: "door dover" } },
        { label: "Svi se razlikuju", values: { d: "luk sir hleb mleko so", q: "lak sir sol" } },
      ],
      parse(v) {
        const list = (t) => t.toLowerCase().split(/[\s,;"[\]]+/).filter(Boolean), dict = list(v.d), queries = list(v.q);
        if (!dict.length || dict.length > MAX_D) throw new Error(`rečnik: za prikaz od 1 do ${MAX_D} reči, razdvojenih razmakom.`);
        if (!queries.length || queries.length > MAX_Q) throw new Error(`upiti: za prikaz od 1 do ${MAX_Q} reči.`);
        if ([...dict, ...queries].some((w) => !/^[a-z]{1,10}$/.test(w))) throw new Error("reči: svaka ima od 1 do 10 slova, od a do z.");
        return { dict, queries };
      },
      random(rnd) {
        const pool = ["door", "deer", "dear", "cake", "cane", "card", "a", "aa", "ab", "aba", "aca"], from = Math.floor(rnd() * 7), pick = () => pool[from + Math.floor(rnd() * 5)] ?? "aba", many = (n) => Array.from({ length: n }, pick);
        return { dict: many(1 + Math.floor(rnd() * MAX_D)), queries: many(1 + Math.floor(rnd() * MAX_Q)) };
      },
      /** Nezavisno od skraćenice: traži se druga reč iste dužine i istih krajeva. */
      valid: ({ dict, queries }, ans) => ans.length === queries.length && queries.every((w, q) => ans[q] === !dict.some((d) => d !== w && d.length === w.length && d[0] === w[0] && d.at(-1) === w.at(-1))),
    },
    scenes: [task, scan, groups, owner, direct],
    compare: {
      nLabel: "broj reči u rečniku", race: [10, 100, 1000, 10000],
      layouts: [["random", "slučajna reč"], ["known", "reč iz rečnika"], ["free", "slobodna skraćenica"], ["build", "pravljenje strukture"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Reči imaju od 1 do 20 slučajnih slova. Prva tri rasporeda mere <b>jedan upit</b> nad gotovom strukturom, zajedno sa oslobađanjem zadate reči, a četvrti pravljenje strukture i njeno oslobađanje. „Slobodna skraćenica“: upiti imaju 20 slova, a u rečniku takvih nema.",
      verdictTitle: "Izabrano: tabela",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 30000, Q = 5000, r = at("random", N), b = at("build", N), total = (k) => b[k] + Q * r[k];
        const names = { scan: "prolaz", groups: "sve reči po skraćenici", one_word: "jedan vlasnik" }, kinds = { random: "slučajna reč", known: "reč iz rečnika", free: "slobodna skraćenica" };
        const lost = Object.keys(kinds).flatMap((l) => bench[l].flatMap((row) => Object.keys(names).filter((k) => row.table > row[k] * 1.05).map((k) => `${kinds[l]}, n = ${num(row.n)}: ${names[k]}`)));
        const slow = bench.build.filter((row) => row.table > row.one_word * 1.05).map((row) => num(row.n));
        return `<p>Upit nad ${num(N)} reči traje ${t(r.table)}, a sa mapama ${t(r.one_word)} i ${t(r.groups)}. Složenost je ista; razlika je u tome što nema pisanja skraćenice, heša ni poređenja ključeva.</p>
        <ul><li><b>Najveći zadatak</b>, ${num(N)} reči i ${num(Q)} upita, sa pripremom: ${t(total("table"))}, prema ${t(total("one_word"))} za jednog vlasnika, ${t(total("groups"))} za sve reči po skraćenici i ${t(total("scan"))} za prolaz.</li>
        <li><b>Zašto ne jedan vlasnik:</b> ista zamisao, a priprema je ${x(b.one_word, b.table)} puta duža. Pravi je izbor čim reči nisu samo od malih slova.</li>
        <li><b>Zašto ne sve reči po skraćenici:</b> pravi skup za svaku skraćenicu, pa je priprema ${x(b.groups, b.table)} puta duža, a upit ne dobija ništa.</li>
        <li><b>Zašto ne prolaz:</b> upit nad ${num(N)} reči traje ${t(r.scan)}, ${x(r.scan, r.table)} puta duže. Pripreme nema: ${t(b.scan)} je samo oslobađanje rečnika, koje plaćaju sva rešenja. Zato je ukupno jeftiniji dok upita ima manje od oko ${num(Math.ceil((b.table - b.scan) / (r.scan - r.table)))}.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}.` : "kod upita nigde za više od 5 %."} ${slow.length ? `U pravljenju gubi od jednog vlasnika za n = ${slow.join(", ")}, jer uvek popuni svih 14.196 mesta: ${t(at("build", 10).table)} prema ${t(at("build", 10).one_word)}.` : `Pravljenje za deset reči je blizu: ${t(at("build", 10).table)} prema ${t(at("build", 10).one_word)} za jednog vlasnika, jer se uvek popuni svih 14.196 mesta.`}</li></ul>`;
      },
      article: [
        ["Šta se čuva", `
          <table><thead><tr><th>rešenje</th><th>po skraćenici</th><th>ključ</th><th>zna i ko je u sukobu</th></tr></thead><tbody>
          <tr><td>prolaz</td><td>ništa</td><td>nema ga</td><td>da, prva takva reč</td></tr>
          <tr><td>sve reči po skraćenici</td><td>sve različite reči</td><td>tekst</td><td>da, sve</td></tr>
          <tr><td>jedan vlasnik</td><td>jedna reč ili oznaka</td><td>tekst</td><td>ne</td></tr>
          <tr><td>tabela</td><td>jedan redni broj ili oznaka</td><td>broj</td><td>ne</td></tr></tbody></table>`],
        ["Isti problem van zagonetke", `
          <p>Izveden ključ koji nije jedinstven se sreće stalno: prvih sedam znakova šifre izmene u git-u, inicijali, ime bez kvačica i razmaka, poslednje četiri cifre kartice. Kad se po takvom ključu uparuju zapisi, svaki ključ mora da zna da li je sporan. Inače poslednji upisan zapis ćutke pobedi, i podaci se pripišu pogrešnom.</p>
          <p>Oblik „jedan vlasnik ili oznaka“ je za to dovoljan. Kad sukobe treba ispisati, uzima se oblik sa svim rečima.</p>`],
        ["Kad se rečnik menja", `
          <p>Dodavanje reči je u tri strukture jedan korak. Brisanje je drugačije: iz oznake „sporno“ se ne vidi koliko je reči ostalo. Tada treba ili broj različitih reči uz svaku skraćenicu, ili drugo rešenje, koje ih sve čuva.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Mapa sa trojkom kao ključem</b>, (prvo, poslednje, dužina). Između trećeg i četvrtog rešenja: nema pisanja teksta, ali heš ostaje. Nije mereno.</li>
          <li><b>Brojač po skraćenici i skup svih reči.</b> Radi samo ako se ponovljene reči prvo izbace, i troši dve strukture umesto jedne.</li>
          <li><b>Uređen spisak skraćenica</b> i binarna pretraga. Upit bi bio O(L log n), dakle lošije složenosti od ostalih rešenja sa pripremom.</li></ul>`],
      ],
    },
  });
})();
