// Remove Duplicate Letters: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const b = (t) => `<b>${LC.esc(String(t))}</b>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const MAX_N = 10;

  // ---------- račun ----------
  const distinct = (s) => [...new Set(s)].sort();
  const lastOf = (s) => Object.fromEntries([...s].map((c, i) => [c, i]));
  const word = (s, picks) => picks.map((i) => s[i]).join("");
  /** Mesta slova iz odgovora, pohlepno; koristi ih scena zadatka. */
  const answerPicks = (s) => {
    const last = lastOf(s), out = [];
    let start = 0;
    while (Object.keys(last).length) {
      const limit = Math.min(...Object.values(last));
      let at = limit;
      for (let i = limit; i >= start; i--) if (s[i] in last && s[i] <= s[at]) at = i;
      out.push(at); delete last[s[at]]; start = at + 1;
    }
    return out;
  };
  /** Svi izbori po jednog pojavljivanja, redom kojim ih pravi rekurzija. */
  const choices = (s) => {
    const out = [];
    const go = (i, picks, taken) => {
      if (i === s.length) { out.push(picks); return; }
      if (taken.includes(s[i])) return go(i + 1, picks, taken);
      go(i + 1, [...picks, i], taken + s[i]);
      if (s.includes(s[i], i + 1)) go(i + 1, picks, taken);
    };
    go(0, [], "");
    return out;
  };

  // ---------- crtanje ----------
  const CW = 56, CH = 44, X = (i, n) => (W - n * CW) / 2 + i * CW, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size });
  /** Ulazni tekst; ispod svakog slova je mesto, a `marks` dodaje „posl.“ gde je slovo poslednji put. */
  const source = (s, y, look, last = false) => [...s].flatMap((c, i) => [
    mark.cell("s" + i, X(i, s.length), y, CW - 4, CH, c, { size: 21, state: look(i) }),
    label("ix" + i, mid(i, s.length), y + CH + 15, i, { anchor: "middle", size: 11 }),
    ...(last && lastOf(s)[c] === i ? [label("la" + i, mid(i, s.length), y + CH + 30, "posl.", { anchor: "middle", size: 11 })] : []),
  ]);
  const LEFT = 236;
  /** Red slova koja su već izabrana, od leve ivice. `keys` povezuje slovo kroz kadrove. */
  const strip = (key, y, name, letters, look = () => "seen", keys = letters.map((_, i) => i)) => [label(key + "_n", LEFT - 16, y + 28, name, { anchor: "end" }), ...letters.map((c, i) => mark.cell(key + keys[i], LEFT + i * 48, y, 44, CH, c, { size: 20, state: look(i) }))];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako slovo jednom, a reč što manja", height: 290,
    lead: "Iz teksta se brišu ponovljena slova, tako da svako ostane <b>tačno jednom</b>. Redosled preostalih se ne menja. Od svih reči koje tako mogu da nastanu traži se leksikografski najmanja.",
    frames({ s }) {
      const all = distinct(s), picks = answerPicks(s), ans = word(s, picks), sorted = all.join(""), f = [];
      f.push({ say: `Tekst ima ${s.length} ${plural(s.length, "slovo", "slova", "slova")}, a različitih je ${all.length}: ${list(all)}. Odgovor zato ima tačno ${all.length} ${plural(all.length, "slovo", "slova", "slova")}, ma šta se brisalo.` });
      const tryPicks = [];
      let from = 0;
      for (const c of all) { const i = s.indexOf(c, from); if (i < 0) break; tryPicks.push(i); from = i + 1; }
      const stuck = tryPicks.length < all.length;
      f.push({ picks: tryPicks, row: tryPicks.map((i) => s[i]), name: "abecedni red", bad: stuck, say: stuck ? `Najmanja zamisliva reč bi bila ${b(sorted)}, sva slova po abecedi. Ali slova smeju samo da se brišu, ne i da se premeštaju. Posle ${b(word(s, tryPicks))} desno više nema slova ${b(all[tryPicks.length])}, pa ta reč ne može da nastane.` : `Najmanja zamisliva reč je ${b(sorted)}, sva slova po abecedi. U ovom tekstu ona zaista može da nastane samo brisanjem, pa bolje od toga nema.` });
      for (const [name, pick, title] of [["prvi primerci", all.map((c) => s.indexOf(c)), "Zadrži svaki put prvi primerak"], ["poslednji primerci", all.map((c) => s.lastIndexOf(c)), "Zadrži svaki put poslednji primerak"]]) {
        const own = pick.sort((x, y) => x - y), w = word(s, own);
        f.push({ picks: own, row: [...w], name, say: `${title}: nastaje ${b(w)}. ${w === ans ? "Ovde je to slučajno i najmanja reč, ali kao pravilo ne važi za svaki tekst." : `Reč je dozvoljena, ali postoji i manja, pa to pravilo ne važi.`}` });
      }
      f.push({ picks, row: [...ans], name: "odgovor", done: true, answer: ans, say: `Odgovor je ${b(ans)}. ${stuck ? "Na svakom mestu stoji najmanje slovo posle kog se sva preostala još mogu naći." : "Ostala pojavljivanja su obrisana."}` });
      return f;
    },
    draw(f, { s }) {
      const m = source(s, 50, (i) => (!f.picks ? "idle" : f.picks.includes(i) ? (f.done ? "found" : "active") : "ghost"));
      if (f.row) m.push(...strip("r", 160, f.name, f.row, () => (f.done ? "found" : "active")));
      if (f.bad) { const x = LEFT + f.row.length * 48; m.push(mark.cell("bad", x, 160, 44, CH, "?", { size: 20, state: "compare" })); }
      m.push(center("c", 256, f.done ? "najmanja reč koja može da nastane brisanjem" : f.row ? (f.bad ? "sledećeg slova desno više nema" : f.name === "abecedni red" ? "sva slova po abecedi, bez premeštanja" : "dozvoljena reč, ali da li najmanja?") : `različitih slova: ${distinct(s).length}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("bcabc")} odgovor je ${code("abc")}, a za ${code("cbacdcbc")} je ${code("acdb")}. Duplikati se izbacuju, ali se bira <b>koji</b> primerak slova ostaje. Od tog izbora zavisi redosled.</p>
        <p>Isti zadatak postoji i kao 1081, Smallest Subsequence of Distinct Characters.</p>`],
      ["Šta znači leksikografski najmanja", `
        <p>Kao u rečniku: odlučuje prvo mesto na kom se dve reči razlikuju. Pošto svi kandidati imaju istu dužinu, slučaj „jedna je početak druge“ ne postoji. Zato je prvo slovo važnije od svih ostalih zajedno, drugo od svih iza njega, i tako redom. Vidi ${concept("leksikografski-poredak", "Lexicographic order")}.</p>`],
      ["Zamka: sortiranje nije odgovor", `
        <p>Reč od sortiranih slova je donja granica, ali često ne može da nastane. U ${code("cbacdcbc")} slovo d postoji samo na mestu 4. Posle njega a više nema, pa a mora ispred, a b sme i iza. Odgovor je zato ${code("acdb")}, a ne ${code("abcd")}: uz b sa mesta 1 slovo a ne bi moglo da bude prvo.</p>`],
      ["Druga zamka: zadrži prvo pojavljivanje", `
        <p>Uobičajeno izbacivanje duplikata pomoću skupa zadržava prvi primerak. Za ${code("bcabc")} to daje ${code("bca")}, a tačno je ${code("abc")}. Ni „zadrži poslednje“ ne važi uvek: za ${code("abab")} daje ${code("ab")}, ali za ${code("abcacb")} daje ${code("acb")}, a tačno je ${code("abc")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tekst ima od 1 do 10.000 malih engleskih slova.</li>
        <li>Odgovor nikad nije prazan i nema više od 26 slova. Zato memorija može da bude stalna, ma koliko tekst bio dugačak.</li></ul>`],
    ],
  };

  // ---------- 1. svi izbori ----------
  const every = {
    id: "svi_izbori", tab: "1. Svi izbori", name: "Svi izbori", file: "one_of_each", technique: ["Backtracking", "Brute force"], title: "Od svakog slova po jedno, na sve načine", height: 330,
    time: "O(1,45ⁿ)", space: "O(n)",
    lead: "Od svakog slova se zadrži jedno pojavljivanje. Rekurzija prođe sve takve izbore, a pamti se najmanja reč.",
    pro: "Neposredno sledi iz teksta zadatka, pa služi kao provera ostalih", con: "Broj izbora je proizvod brojeva pojavljivanja, i raste eksponencijalno",
    why: [["Prednost", "Nema nikakvog zaključivanja koje bi moglo da bude pogrešno."], ["Mana", "Za 100 nasumičnih slova cele azbuke izbora ima oko 4²⁶, dakle više miliona milijardi."]],
    frames({ s }) {
      const all = choices(s), f = [], count = {};
      for (const c of s) count[c] = (count[c] ?? 0) + 1;
      const parts = distinct(s).map((c) => count[c]);
      f.push({ picks: [], k: 0, best: "", hl: ["let mut best = Vec::new();"], say: `Slova se javljaju ovoliko puta: ${distinct(s).map((c) => `${c} ${count[c]}`).join(", ")}. Od svakog ostaje jedno, pa izbora ima ${parts.length > 1 ? `${parts.join(" · ")} = ` : ""}${all.length}.` });
      f.push({ picks: [0], k: 0, best: "", hl: ["path.push(letter);"], say: `Rekurzija ide sleva. Prvo zadrži slovo ${b(s[0])} sa mesta 0.${s.includes(s[0], 1) ? ` Svako kasnije ${s[0]} tada otpada.` : " Drugog primerka nema, pa se preskakanje neće ni probati."}` });
      let best = null, told = false;
      all.forEach((picks, k) => {
        const w = word(s, picks), better = best === null || w < best, old = best;
        if (better) best = w;
        let say;
        if (k === 0) say = `Kad se svako slovo zadrži čim se pojavi, nastane ${b(w)}. To je prva reč, pa je zasad i najbolja.`;
        else {
          const lead = told ? "" : "Sada se vraća unazad i poslednje slovo koje ima još primeraka preskače. ";
          told = true;
          say = `${lead}${picks.length === 1 ? `Mesto ${picks[0]} daje` : `Mesta ${picks.join(", ")} daju`} ${b(w)}. ${better ? `To je manje od ${old}, pa je nova najbolja.` : w === old ? "Ista reč je već nađena sa drugih mesta." : `Nije manje od ${old}.`}`;
        }
        f.push({ picks, k: k + 1, best, better, hl: [better ? "best.clone_from(path);" : "if best.is_empty() || *path < *best {"], say });
      });
      f.push({ picks: [], k: all.length, best, done: true, answer: best, hl: ["String::from_utf8(best)"], say: `${all.length === 1 ? "Drugih izbora nema" : `Izbora je bilo ${all.length}, i svi su pregledani`}. Najmanja reč je ${b(best)}.` });
      return f;
    },
    draw(f, { s }) {
      const total = choices(s).length;
      return [...source(s, 40, (i) => (f.done || !f.picks.length ? "idle" : f.picks.includes(i) ? "active" : "ghost")),
        ...strip("p", 134, "path", f.picks.map((i) => s[i]), () => "active"),
        ...strip("b", 204, "best", [...f.best], () => (f.better || f.done ? "found" : "seen")),
        center("c", 296, `izbor ${f.k} od ${total}`)];
    },
    article: [
      ["Ideja", `
        <p>Odgovor je određen time koji primerak svakog slova ostaje. Rekurzija čita tekst sleva i za svako slovo koje još nema proba dve grane: zadrži ga, ili ga preskoči. Ovo je ${concept("vracanje-unazad", "Backtracking")} u najprostijem obliku.</p>`],
      ["Kada sme da se preskoči", `
        <p>Samo ako se isto slovo javlja još negde kasnije. Zato svaka grana stigne do kraja sa svim slovima, i na kraju nema šta da se proverava. Bez tog uslova bi nastajale i reči kojima neko slovo nedostaje, a one su kraće, pa bi u poređenju često pobedile.</p>`],
      ["Zašto je tačno", `
        <p>Svaka dozvoljena reč odgovara bar jednom izboru mesta, a svaki izbor se prođe tačno jednom. Ista reč ume da nastane iz više izbora: u početnom primeru ${code("badc")} nastaje dvaput. To kvari samo brzinu.</p>`],
      ["Složenost", `
        <p>Izbora ima koliko i proizvod brojeva pojavljivanja. Za zadatu dužinu je taj proizvod najveći kad se svako slovo javlja po tri puta, i tada je 3<sup>n/3</sup>, oko 1,442<sup>n</sup>. Sa još oko n koraka po izboru ostaje <b>ispod O(1,45ⁿ)</b>.</p>
        <p>Pošto slova ima samo 26, od nekih 80 slova nadalje rast više nije eksponencijalan, ali je broj već tada 3<sup>26</sup>, oko dve i po hiljade milijardi. <b>Memorija, O(n)</b>: toliko je duboka rekurzija.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rest.split_first()</code> odvoji prvo slovo od ostatka, a na kraju teksta vrati <code>None</code>. Tako nema indeksa. Vidi ${concept("split-first", "split_first")} i ${concept("let-else", "let else")}.</li>
        <li>Skup uzetih slova je ${concept("bitmaska", "bitmaska")} koja se prosleđuje kao kopija, pa pri povratku nema šta da se poništi. Poništava se samo <code>path</code>.</li>
        <li>Nizovi bajtova se u Rustu porede leksikografski, pa je <code>*path &lt; *best</code> baš poređenje iz zadatka.</li>
        <li><code>clone_from</code> prepisuje u već zauzetu memoriju, umesto da traži novu.</li></ul>`],
    ],
  };

  // ---------- 2. slovo po slovo ----------
  const byLetter = {
    id: "slovo_po_slovo", tab: "2. Slovo po slovo", name: "Slovo po slovo", file: "letter_by_letter", technique: ["Greedy"], title: "Najmanje slovo koje još sme da bude sledeće", height: 330,
    time: "O(n · 26)", space: "O(σ)",
    lead: "Odgovor se gradi sleva. Sledeće slovo je najmanje među onima posle kojih se sva preostala još mogu naći. Zatim se isto pitanje postavi za ostatak teksta.",
    pro: "Pohlepno pravilo se vidi neposredno, i lako se dokazuje", con: "Isti deo teksta može da se pregleda i do 26 puta",
    why: [["Prednost", "Svaki krug daje jedno konačno slovo odgovora; ništa se ne vraća."], ["Mana", "Kad su sve granice pri kraju teksta, svaki krug ponovo čita skoro sve."]],
    frames({ s }) {
      const last = lastOf(s), f = [], picks = [];
      let start = 0, read = 0;
      f.push({ picks: [], read, hl: ["last[slot(i)] = i;"], say: "Prvo se za svako slovo zapamti njegovo poslednje mesto, na slici „posl.“. Posle tog mesta slovo više ne može da se uzme." });
      while (Object.keys(last).length) {
        const limit = Math.min(...Object.values(last)), left = Object.keys(last).sort(), first = !picks.length;
        f.push({ picks: [...picks], start, limit, read, hl: ["let limit = last.into_iter().min().unwrap_or(DONE);"], say: first ? `Preostala su sva slova: ${list(left)}. Najranije nestaje ${b(s[limit])}, na mestu ${limit}. Prvo slovo odgovora zato mora da bude na mestu ${limit} ili levo od njega. Inače bi ${s[limit]} ostalo neuzeto.` : left.length === 1 ? `Ostalo je samo ${b(left[0])}, pa je njegovo poslednje mesto, ${limit}, ujedno i granica.` : `Preostala su slova ${list(left)}. Najranije nestaje ${b(s[limit])}, na mestu ${limit}, pa je tu nova granica. Kreće se od mesta ${start}.` });
        let at = limit;
        for (let i = limit; i >= start; i--) if (s[i] in last && s[i] <= s[at]) at = i;
        read += limit - start + 1;
        const same = range(limit + 1).filter((i) => i >= start && s[i] === s[at]).length;
        picks.push(at); delete last[s[at]];
        f.push({ picks: [...picks], start, limit, at, read, hl: ["answer.push(char::from(s[at]));"], say: `${start === limit ? `Dozvoljeno je samo mesto ${at}, pa se uzima ${b(s[at])}.` : `Od mesta ${start} do ${limit} najmanje preostalo slovo je ${b(s[at])}, na mestu ${at}.`}${same > 1 ? " Ima ga više puta, a uzima se prvo: iza njega ostaje najviše teksta za dalje." : ""}${first && at > 0 ? " Sve levo od njega otpada zauvek." : ""}` });
        start = at + 1;
      }
      const ans = word(s, picks);
      f.push({ picks, read, done: true, answer: ans, hl: ["return answer;"], say: `Nijedno slovo nije preostalo. Odgovor je ${b(ans)}. U traženju ${plural(read, "je pročitano", "su pročitana", "je pročitano")} ${read} ${plural(read, "mesto", "mesta", "mesta")}, a tekst ih ima ${s.length}. ${read > s.length ? "Neka su čitana više puta." : "Ovde su granice bile blizu. Kad su sve pri kraju teksta, svaki krug čita skoro ceo tekst iznova."}` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, taken = f.picks.filter((i) => i !== f.at).map((i) => s[i]);
      const look = (i) => (f.done ? (f.picks.includes(i) ? "found" : "ghost") : i === f.at ? "found" : f.start == null ? (lastOf(s)[s[i]] === i ? "compare" : "idle") : i < f.start || taken.includes(s[i]) ? "ghost" : i === f.limit ? "compare" : i < f.limit ? "active" : "idle");
      const m = source(s, 60, look, true);
      if (f.start != null) m.push(mark.pointer("start", mid(f.start, n), 54, "start", { down: true, state: "active" }), mark.pointer("limit", mid(f.limit, n), 142, "limit", { state: "compare" }));
      m.push(...strip("r", 206, "answer", f.picks.map((i) => s[i]), (i) => (f.done || f.picks[i] === f.at ? "found" : "seen"), f.picks));
      m.push(center("c", 296, `pročitano mesta u traženju: ${f.read}`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prvo slovo odgovora je najvažnije, pa neka bude što manje. Ali ne sme bilo koje: iza njega mora da se nađe bar po jedan primerak svih ostalih. To važi tačno za mesta do najranijeg „poslednjeg mesta“ među preostalim slovima. Dakle: nađi granicu, uzmi najmanje slovo do nje, ponovi za ostatak.</p>`],
      ["Zašto je pohlepni izbor tačan", `
        <p>Uzmi dve dozvoljene reči koje se slažu do nekog mesta, a na njemu jedna ima manje slovo. Ona je manja, ma šta bilo dalje. Zato se na svakom mestu sme uzeti najmanje moguće, bez brige o nastavku; jedini uslov je da nastavak <b>postoji</b>, a baš to obezbeđuje granica. Vidi ${concept("pohlepni-izbor", "Greedy")}.</p>`],
      ["Zašto prvo od jednakih", `
        <p>Kad se najmanje slovo javlja više puta pre granice, uzima se prvo. Sve što može da se napravi iza kasnijeg primerka može i iza ranijeg, a obrnuto ne važi. Kod ${code("abab")} to ne menja reč, a kod ${code("abcacb")} menja: iza prvog a stoji ${code("bc")}, a iza drugog samo ${code("cb")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 26)</b>: svaki krug daje jedno slovo, pa ih ima najviše 26, a u svakom se u najgorem slučaju čita skoro ceo tekst. To se zaista dešava kad su sva poslednja mesta pri kraju: početak ${code("bcdef…z")}, zatim hiljade slova bez a, pa a na samom kraju.</p>
        <p><b>Memorija, O(σ)</b>, gde je σ = 26 veličina azbuke: tabela poslednjih mesta i sam odgovor.</p>`],
      ["Može i da se stane ranije", `
        <p>Ako se naiđe na najmanje slovo koje je uopšte preostalo, bolje ne postoji, i pretraga kruga može da stane. Na nasumičnom tekstu to ukloni skoro sav ponovljeni rad. Najgori slučaj ostaje, jer najmanje preostalo slovo ume da stoji tek iza granice. Taj oblik je izmeren uz ostale; brojke su u poređenju.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>DONE</code> je <code>usize::MAX</code>, pa slova koja su gotova sama ispadaju iz minimuma. Isti znak pokriva i slovo kog nema i slovo koje je već uzeto.</li>
        <li><code>min_by_key</code> od jednakih vraća <b>prvi</b> element, a <code>max_by_key</code> poslednji. Ovde se na to oslanja tačnost.</li>
        <li><code>expect</code> ne može da padne: na mestu <code>limit</code> uvek stoji preostalo slovo.</li></ul>`],
    ],
  };

  // ---------- 3. monotoni stek ----------
  const stack = {
    id: "stek", tab: "3. Monotoni stek", name: "Monotoni stek", file: "stack", best: true, technique: ["Monotonic stack", "Greedy"], title: "Veće slovo odlazi ako će ga biti kasnije", height: 330,
    time: "O(n)", space: "O(σ)",
    lead: "Slova se redom stavljaju na stek. Pre nego što se novo stavi, sa vrha se skida svako veće koje se javlja još negde kasnije. Na kraju je na steku odgovor.",
    pro: "Svako slovo teksta se obradi jednom, a na steku nikad nema više od 26", con: "Zašto je skidanje bezbedno nije očigledno, i traži dva uslova odjednom",
    why: [["Zašto je izabrano", "Jedino je linearno bez činioca 26, i u merenju najbrže ili skoro najbrže na svim ulazima."], ["Ključ", "Skida se samo slovo koje je veće <b>i</b> koje će se opet pojaviti."]],
    frames({ s }) {
      const last = lastOf(s), total = Object.keys(last).length, f = [], st = [];
      const POP = "stack.pop();", PUSH = "stack.push(b);", STOP = "if top < b || last[slot(top)] < i {", SKIP = "if used & (1 << slot(b)) != 0 {";
      let popTold = false, keepTold = false, skipTold = false, lastTold = false;
      f.push({ st: [], hl: ["last[slot(b)] = i;"], say: `Za svako slovo se zapamti poslednje mesto, na slici „posl.“. Različitih slova ima ${total}, i toliko će ih na kraju biti na steku.` });
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (st.some((j) => s[j] === c)) {
          f.push({ st: [...st], at: i, skip: true, hl: [SKIP], say: skipTold ? `Slovo ${b(c)} je već na steku, preskače se.` : `Slovo ${b(c)} je već na steku i preskače se. ${s[st.at(-1)] === c ? "Na samom je vrhu, pa bi zamena starog primerka novim dala istu reč." : `Odmah iznad njega je veće slovo, ${b(s[st[st.findIndex((j) => s[j] === c) + 1]])}. Kad bi se ${c} premestilo na kraj, na njegovo mesto bi došlo to veće, i reč bi bila veća.`}` });
          skipTold = true;
          continue;
        }
        while (st.length && s[st.at(-1)] > c && last[s[st.at(-1)]] > i) {
          const out = st.pop(), o = s[out];
          f.push({ st: [...st], at: i, out, hl: [POP], say: popTold ? `${b(o)} je veće od ${b(c)}, a ima ga još na mestu ${last[o]}. Skida se.` : `Stiže ${b(c)}, a na vrhu je veće slovo ${b(o)}. Pošto ${o} postoji i kasnije, na mestu ${last[o]}, sme da se skine: vratiće se iza ${c}. Reč sa ${c} na tom mestu je manja, ma šta dalje bilo.` });
          popTold = true;
        }
        const top = st.length ? s[st.at(-1)] : null;
        st.push(i);
        const full = st.length === total;
        let why;
        if (top === null) why = `Stek je prazan, pa ${b(c)} ide na dno.`;
        else if (top < c) { why = keepTold ? `Na vrhu je manje slovo, ${b(top)}. Zato ${b(c)} samo ide iznad.` : `Na vrhu je ${b(top)}, manje od ${b(c)}. Bez njega bi reč bila veća, pa ostaje, a ${c} ide iznad.`; keepTold = true; }
        else { why = lastTold ? `${b(top)} je veće od ${b(c)}, ali ga posle ovog mesta nema. Ostaje, a ${c} ide iznad.` : `Na vrhu je ${b(top)}, veće od ${b(c)}. Ipak se ne skida: poslednji put se javlja na mestu ${last[top]}, i više ga ne bi bilo. Zato ${c} mora iza njega.`; lastTold = true; }
        f.push({ st: [...st], at: i, pushed: true, hl: [top === null || top < c ? PUSH : STOP], say: why });
        if (full) {
          const rest = s.length - 1 - i;
          f.push({ st: [...st], end: i, full: true, hl: ["if stack.len() == distinct {"], say: `Na steku ${plural(total, "je", "su", "je")} ${total === 1 ? "jedino slovo" : `${total < 5 ? "sva" : "svih"} ${total} slova`}. ${rest ? `Do kraja teksta ${plural(rest, "ostaje", "ostaju", "ostaje")} još ${rest} ${plural(rest, "slovo", "slova", "slova")}, a ${rest === 1 ? "i ono bi samo bilo preskočeno, pa se ne čita" : "svako bi samo bilo preskočeno, pa se ne čitaju"}.` : "Tekst je pročitan do kraja."}` });
          break;
        }
      }
      const ans = word(s, st);
      f.push({ st: [...st], done: true, answer: ans, hl: ["String::from_utf8(stack)"], say: `Stek od dna ka vrhu je odgovor: ${b(ans)}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, seen = f.at ?? f.end ?? (f.done ? n : -1);
      const look = (i) => (f.done ? (f.st.includes(i) ? "found" : "ghost") : i === f.at ? (f.skip ? "ghost" : "active") : i === f.out ? "compare" : f.st.includes(i) ? "seen" : i < seen || f.full ? "ghost" : "idle");
      const m = source(s, 60, look, true);
      if (f.at != null) m.push(mark.pointer("i", mid(f.at, n), 54, "i", { down: true, state: "active" }));
      const cells = f.out == null ? f.st : [...f.st, f.out];
      m.push(...strip("k", 176, "stek, dno je levo", cells.map((i) => s[i]), (i) => (f.done || f.full ? "found" : cells[i] === f.out ? "compare" : f.pushed && i === cells.length - 1 ? "active" : f.skip && s[cells[i]] === s[f.at] ? "compare" : "seen"), cells));
      m.push(center("c", 276, f.done ? "gotovo" : f.full ? "sva slova su na steku" : f.at == null ? "stek je prazan" : f.skip ? `„${s[f.at]}“ već stoji na steku` : f.out != null ? `„${s[f.out]}“ se skida, vraća se kasnije` : `na stek ide „${s[f.at]}“`));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje svaki put iznova traži najmanje slovo. Ovo ide jednom sleva i <b>popravlja</b> ono što je već složilo. Kad stigne manje slovo, veća ispred njega smetaju. Ona koja se javljaju i kasnije mogu da se skinu i vrate iza njega. Pošto uvek smeta ono sa kraja, dovoljan je stek. Ovo je ${concept("monotoni-stek", "Monotonic stack")} sa dodatnim uslovom.</p>`],
      ["Dva uslova za skidanje", `
        <ul><li><b>Slovo na vrhu je veće od novog.</b> Skidanje manjeg bi reč pogoršalo.</li>
        <li><b>Slovo na vrhu se javlja i kasnije.</b> Bez toga bi zauvek nestalo, a mora da ostane jednom.</li></ul>
        <p>Čim jedan ne važi, staje se. Ispod vrha se ne gleda: da bi se došlo do nižeg slova, vrh bi morao da ode, a to ne sme ili se ne isplati. Zbog drugog uslova stek nije uvek uređen. U odgovoru ${code("acdb")} slovo d ostaje ispod manjeg b.</p>`],
      ["Zašto je tačno", `
        <p>Posle svakog slova važi: na steku je <b>najmanji početak odgovora</b> koji može da se složi od pročitanog dela, a svako pročitano slovo je ili na steku ili se javlja i kasnije. Skidanje većeg slova smanjuje reč baš na tom mestu, a sva mesta ispred ostaju ista. Slovo koje je skinuto javlja se kasnije, pa dopuna i dalje postoji.</p>`],
      ["Zašto se ponovljeno slovo preskače", `
        <p>Slovo c je već na steku, i opet je naišlo. Neka je odmah iznad njega slovo y. Ako je y manje od c, tada je c ostalo ispod njega samo zato što se nije ponavljalo, a ovo ponavljanje to opovrgava. Dakle y je veće od c. Kad bi se c premestilo na kraj, na njegovo mesto bi došlo y, i reč bi bila veća. Ako iznad nema ničega, premeštanje ništa ne menja.</p>
        <p>Uz to se skida i kasnije pravilno. Uslov „javlja se kasnije“ gleda poslednje mesto u celom tekstu, a ne koliko je primeraka preskočeno.</p>`],
      ["Kad može da se stane", `
        <p>Čim su sva različita slova na steku, svako sledeće bi samo bilo preskočeno. Novog slova više nema, a skidanje pokreće samo novo slovo. Zato petlja stane. Na nasumičnom tekstu se to desi rano, i tada vreme skoro u potpunosti čini prvi prolaz, onaj za poslednja mesta.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n)</b>: dva prolaza. Unutrašnja petlja skida samo ono što je stavljeno, a svako mesto teksta stavi najviše jedno slovo, pa je skidanja ukupno najviše n. <b>Memorija, O(σ)</b>: tabela od 26 mesta i stek od najviše 26 slova, i za 10.000 slova teksta.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>used</code> je ${concept("bitmaska", "bitmaska")} od 26 bitova: da li je slovo na steku. Bez nje bi za svako slovo trebalo pretražiti stek.</li>
        <li><code>while let Some(&amp;top) = stack.last()</code> gleda vrh bez skidanja, a sama se završi na praznom steku. Vidi ${concept("while-let", "while let")}.</li>
        <li><code>last[slot(top)] &lt; i</code> znači da slova više nema. Jednakost ne može da nastupi, jer na mestu i stoji drugo slovo.</li>
        <li>${concept("from-utf8", "String::from_utf8")} preuzima isti niz bajtova, bez kopiranja.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 316, title: "Remove Duplicate Letters", difficulty: "Srednje", url: "https://leetcode.com/problems/remove-duplicate-letters/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: najmanja reč od po jednog primerka svakog slova je zagonetka; u programima se iz duplikata zadržava prvi ili poslednji zapis, a to je na kartici bez-duplikata",
      summary: "Izbaci ponovljena slova tako da svako ostane jednom, a reč bude leksikografski najmanja.",
      topics: ["Strings", "Lexicographic order", "Stack", "Subsequence and subarray"],
      techniques: ["Backtracking", "Brute force", "Bitmask", "Greedy", "Monotonic stack"],
      structures: ["Bitmask", "Stack", "String", "Vec"],
      rust: ["as_bytes", "char::from", "const", "enumerate", "let else", "push and pop", "split_first and split_last", "String::from_utf8", "while let", "with_capacity"],
    },
    input: {
      fields: [{ id: "s", label: "tekst", size: 18 }],
      presets: [
        { label: "LeetCode 2: d postoji samo jednom", values: { s: "cbacdcbc" } },
        { label: "LeetCode 1", values: { s: "bcabc" } },
        { label: "Zamka: ni prvo ni poslednje", values: { s: "abcacb" } },
        { label: "Skidanje više slova zaredom", values: { s: "edcbabcde" } },
        { label: "Ništa ne sme da se skine", values: { s: "dcab" } },
        { label: "Jedno slovo", values: { s: "aaaa" } },
      ],
      parse(q) {
        const s = q.s.trim().replace(/^"|"$/g, "");
        if (!/^[a-z]+$/.test(s)) throw new Error("tekst: dozvoljena su samo mala engleska slova, od a do z.");
        if (s.length > MAX_N) throw new Error(`tekst: za prikaz je dozvoljeno najviše ${MAX_N} slova.`);
        return { s };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), letters = 1 + Math.floor(rnd() * 6);
        return { s: Array.from({ length: n }, () => "abcdefgh"[Math.floor(rnd() * letters)]).join("") };
      },
      /** Nezavisno od scena: svi podskupovi mesta sa svakim slovom tačno jednom. */
      valid({ s }, ans) {
        const all = distinct(s).join("");
        let best = null;
        for (let m = 1; m < 1 << s.length; m++) {
          const w = [...s].filter((_, i) => (m >> i) & 1);
          if (w.length === all.length && [...w].sort().join("") === all && (best === null || w.join("") < best)) best = w.join("");
        }
        return ans === best;
      },
    },
    scenes: [task, every, byLetter, stack],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["random", "nasumična slova"], ["late", "slovo a tek na kraju"], ["few", "samo a, b i c"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst. „Slovo a tek na kraju“ počinje sa b, c, d… z, zatim idu nasumična slova osim a, a poslednje je a. „Svi izbori“ su mereni samo dok je broj izbora podnošljiv: do 10 slova, a sa tri različita do 100.",
      verdictTitle: "Izabrano: monotoni stek",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (p, q) => { const v = p / q; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const times = (p, q) => { const v = x(p, q); return `${v} ${/(^|[^1])1$/.test(v) && !v.includes(",") ? "put" : "puta"}`; };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, r = at("random", N), l = at("late", N), w = at("few", 100);
        const names = { one_of_each: "svi izbori", letter_by_letter: "slovo po slovo" }, kinds = { random: "nasumična slova", late: "slovo a tek na kraju", few: "tri slova" };
        const worse = (keys) => Object.keys(kinds).flatMap((k) => bench[k].flatMap((q) => Object.keys(keys).filter((c) => q[c] != null && q[c] < q.stack * 0.97).map((c) => `${keys[c] ? `${keys[c]}, ` : ""}${kinds[k]}, n = ${num(q.n)}: ${t(q[c])} prema ${t(q.stack)}`)));
        const lost = worse(names), early = worse({ early_exit: "" });
        return `<p>O(n) vremena i stalna memorija. Za ${num(N)} nasumičnih slova traje ${t(r.stack)}, a za isto toliko kad je a tek na kraju ${t(l.stack)}.</p>
        <ul><li><b>Zašto ne svi izbori:</b> već za 100 slova, i to samo tri različita, traje ${t(w.one_of_each)} prema ${t(w.stack)}.</li>
        <li><b>Zašto ne slovo po slovo:</b> ${times(r.letter_by_letter, r.stack)} sporije za ${num(N)} nasumičnih slova i ${times(l.letter_by_letter, l.stack)} kad je a tek na kraju. Isti deo teksta čita iznova za svako slovo odgovora.</li>
        <li><b>Gde izabrano gubi:</b> od rešenja sa stranice ${lost.length ? `${lost.join("; ")}.` : "ni na jednom merenom ulazu."}</li>
        <li><b>Slovo po slovo sa ranijim prekidom</b> nema svoju scenu. ${early.length ? `Od steka je bilo brže ovde: ${early.join("; ")}.` : "Ni ono nigde nije bilo brže od steka."} Kad je a tek na kraju, prekid ne pomaže: ${t(l.early_exit)} prema ${t(l.stack)} za ${num(N)} slova.</li></ul>`;
      },
      article: [
        ["Isto pravilo, tri načina", `
          <table><thead><tr><th>rešenje</th><th>šta radi</th><th>koliko puta pročita tekst</th></tr></thead><tbody>
          <tr><td>svi izbori</td><td>napravi svaku dozvoljenu reč, pa poredi</td><td>jednom za svaki izbor</td></tr>
          <tr><td>slovo po slovo</td><td>unapred gleda dokle sme, pa uzme najmanje</td><td>do 26 puta, plus jednom za poslednja mesta</td></tr>
          <tr><td>monotoni stek</td><td>uzme odmah, a ispravi kad naiđe manje</td><td>najviše dvaput</td></tr></tbody></table>`],
        ["Dva pogleda na pohlepni izbor", `
          <p>Drugo i treće rešenje donose istu odluku u različitom trenutku. Prvo od njih <b>čeka</b>: ne izabere slovo dok ne pregleda sve do granice. Stek <b>ne čeka</b>: stavi slovo odmah, a povuče odluku ako se pokaže da je moglo bolje. Povlačenje je jeftino, jer se svako slovo povuče najviše jednom po stavljanju. Otuda nestaje činilac 26.</p>`],
        ["Gde se isti stek javlja", `
          <p>Pravilo „skini veće sa kraja dok sme“ rešava i druge zadatke u kojima se brisanjem pravi najmanja reč ili broj. Menja se samo to šta znači „sme“. Ovde je to „javlja se i kasnije“. Kad treba obrisati tačno k cifara da broj bude najmanji, to je „ostalo je još brisanja“.</p>
          <p>U zadatku <a href="../leetcode_0084_largest_rectangle/index.html">84</a> stek nema takvo ograničenje, pa je uvek uređen. U zadatku <a href="../leetcode_0239_sliding_window_maximum/index.html">239</a> se skida i sa drugog kraja, jer elementi zastarevaju.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brojanje preostalih umesto poslednjeg mesta.</b> Za svako slovo se drži koliko ga još ima, i broj se smanjuje pri čitanju. Uslov „ima ga još“ je isti, a stek radi isto. Poslednje mesto se ne menja tokom drugog prolaza, pa ima manje posla.</li>
          <li><b>Rekurzija nad ostatkom.</b> Nađe se prvo slovo, iz ostatka se obrišu svi njegovi primerci, i funkcija pozove samu sebe. To je „slovo po slovo“, uz novi tekst u svakom krugu.</li>
          <li><b>Spiskovi mesta za svako slovo.</b> Granica i najmanje slovo se tada nalaze bez čitanja teksta, u najviše 26 · 26 koraka. Ali spiskovi moraju da se naprave, a to je opet prolaz kroz ceo tekst i O(n) memorije. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
