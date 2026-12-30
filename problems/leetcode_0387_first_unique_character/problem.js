// First Unique Character in a String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (folder, t) => `<a href="../leetcode_${folder}/index.html">${t}</a>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const MAX_N = 12, ABC = [..."abcdefghijklmnopqrstuvwxyz"];

  // ---------- račun ----------
  const times = (s, c) => [...s].filter((x) => x === c).length;
  /** Nezavisno od scena: prvo mesto čije slovo ceo tekst ima jednom. */
  const firstUnique = (s) => range(s.length).find((i) => times(s, s[i]) === 1) ?? -1;
  const alphabet = (s) => [...new Set(s)].sort();

  // ---------- crtanje ----------
  const STEP = 54, CW = 46, H = 44;
  const X = (i, n) => (W - n * STEP) / 2 + 4 + i * STEP, mid = (i, n) => X(i, n) + CW / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const middle = (key, y, t) => label(key, W / 2, y, t, { anchor: "middle" });
  const row = (s, y, look) => [...s].map((c, i) => mark.cell("c" + i, X(i, s.length), y, CW, H, c, { state: look(i), sub: i }));
  const verdict = (f, y) => (f.answer == null ? [] : [mark.text("v", W / 2, y, f.answer < 0 ? "odgovor: −1" : `odgovor: ${f.answer}`, { anchor: "middle", cls: "strong", size: 18 })]);
  /** Tabela sa jednim poljem za svako slovo koje se javlja u tekstu. */
  const table = (name, s, value, y, look) => {
    const abc = alphabet(s), x = (k) => 110 + k * 50;
    return [label("tn", 24, y + 24, name), ...abc.flatMap((c, k) => [label("h" + c, x(k) + 22, y - 9, c, { anchor: "middle" }), mark.cell("t" + c, x(k), y, 44, 36, value(c), { size: 16, state: look(c) })])];
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Prvo slovo koje nema dvojnika", height: 235,
    lead: "U tekstu treba naći slovo koje se javlja <b>tačno jednom</b>. Ako ih ima više, važi ono koje stoji <b>najranije</b>. Vraća se njegovo mesto, ili −1 kad takvog slova nema.",
    frames({ s }) {
      const best = firstUnique(s), alone = range(s.length).filter((i) => times(s, s[i]) === 1), f = [{ step: 0, say: `Tekst ${code(s)}. Mesta se broje od nule, a slova su samo mala engleska.` }];
      const twice = alphabet(s).filter((c) => times(s, c) > 1);
      twice.forEach((c, k) => f.push({ step: 1, key: c, done: twice.slice(0, k), say: k === 0 ? `Slovo ${code(c)} se javlja ${times(s, c)} puta. Zato otpada <b>svako</b> njegovo mesto, i prvo.` : `Otpada i ${code(c)}, na ${times(s, c)} mesta.` }));
      f.push({ step: 2, done: twice, say: alone.length ? `Bez dvojnika su ostala mesta: ${alone.join(", ")}.` : "Nijedno mesto nije ostalo." });
      f.push({ step: 3, done: twice, answer: best, say: best < 0 ? "Svako slovo ima dvojnika, pa je odgovor <b>−1</b>. Nula bi ovde bila pogrešna: ona znači „prvo slovo“." : `Najranije je mesto ${best}, slovo ${code(s[best])}, i to je odgovor. ${alone.length > 1 ? "Ostala usamljena slova nisu važna, ma gde bila u azbuci." : "Drugih kandidata nema."}` });
      return f;
    },
    draw(f, { s }) {
      return [...row(s, 60, (i) => (f.step === 3 && i === f.answer ? "found" : s[i] === f.key ? "compare" : f.done?.includes(s[i]) ? "dim" : f.step === 2 ? "active" : "idle")), ...verdict(f, 195)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>U redu stoje ljudi u majicama raznih boja. Traži se prvi čiju boju ne nosi niko drugi. Da bi se to znalo za nekoga na početku, mora da se pogleda ceo red, jer dvojnik može da stoji na samom kraju.</p>
        <pre>leetcode      ->  0    (l)
loveleetcode  ->  2    (v)
aabb          ->  -1</pre>`],
      ["Šta je teško", `<p>Pitanje ima dva dela koja vuku na različite strane. „Javlja se jednom“ zavisi od celog teksta i ne zanima ga redosled. „Prvo“ zavisi samo od redosleda. Rešenja se razlikuju po tome kako spoje ta dva odgovora.</p>`],
      ["Ograničenja", `<ul><li>Tekst ima od 1 do 100.000 slova.</li><li>Slova su mala engleska, dakle najviše 26 različitih.</li><li>Čim je tekst duži od 26, neko slovo se sigurno ponavlja, ali usamljenog može i dalje da bude.</li></ul>`],
      ["Gde su zamke", `
        <ul><li><b>Prvo u tekstu nije prvo u azbuci.</b> Tabela brojača je poređana po azbuci, pa prvi brojač jednak 1 ne mora da bude odgovor.</li>
        <li><b>Prvo pojavljivanje slova koje se ponavlja.</b> Dok se čita sleva, ${code("k")} na početku izgleda usamljeno, sve dok se ne naiđe na drugo.</li>
        <li><b>Treće pojavljivanje.</b> Ako se pri ponavljanju slovo samo obriše iz evidencije, treće izgleda kao prvo. Mora da ostane zapisano da se ponovilo.</li>
        <li><b>−1, a ne 0,</b> kad takvog slova nema.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Za svako slovo potraži dvojnika", height: 265,
    time: "O(n²)", space: "O(1)",
    lead: "Ide se sleva. Za svako mesto se ceo tekst pretraži od početka, dok se ne nađe isto slovo na nekom drugom mestu.",
    pro: "Bez ijedne pretpostavke o slovima i bez dodatne memorije", con: "Kad su dvojnici daleko, svako slovo iznova prolazi dug put",
    why: [["Prednost", "Kad je usamljeno slovo na početku, dovoljan je jedan prolaz."], ["Mana", "Isti dvojnici se pronalaze iznova, jer se ništa ne pamti."]],
    frames({ s }) {
      const f = [{ steps: 0, hl: ["pub fn first_uniq_char"], say: "Ništa se ne priprema. Uzima se mesto po mesto, sleva." }]; let steps = 0, first = true;
      for (const i of range(s.length)) {
        const j = range(s.length).find((k) => k !== i && s[k] === s[i]);
        steps += j == null ? s.length : j + 1;
        if (j == null) {
          f.push({ i, upto: s.length - 1, steps, hl: [".any(|(j, other)| j != i && other == letter);"], say: `Za ${code(s[i])} sa mesta ${i} je pregledan <b>ceo</b> tekst, i dvojnika nema.` });
          f.push({ i, upto: s.length - 1, steps, answer: i, hl: ["return i as i32;"], say: `Pošto se ide sleva, sva ranija slova su već otpala. Odgovor je ${i}, posle ${steps} pregledanih mesta.` });
          return f;
        }
        f.push({ i, j, upto: j, steps, hl: ["if !repeated {"], say: first ? `Slovo ${code(s[i])} sa mesta ${i} se traži od početka teksta, a sopstveno mesto se preskače. Dvojnik je na mestu ${j}, pa ovo slovo otpada.` : j < i ? `${code(s[i])} na mestu ${i}: dvojnik je na mestu ${j}. To se već znalo kad se proveravalo mesto ${j}, ali nije zapamćeno.` : `${code(s[i])} na mestu ${i}: dvojnik je na mestu ${j}.` });
        first = false;
      }
      f.push({ steps, answer: -1, hl: ["    -1"], say: `Svako mesto ima dvojnika. Odgovor je <b>−1</b>, posle ${steps} pregledanih mesta.` });
      return f;
    },
    draw(f, { s }) {
      return [...row(s, 60, (i) => (i === f.i ? (f.answer != null ? "found" : "active") : i === f.j ? "compare" : f.answer === -1 ? "dim" : i <= f.upto ? "seen" : "idle")), middle("st", 175, `pregledano mesta: ${f.steps}`), ...verdict(f, 235)];
    },
    article: [
      ["Ideja", `<p>Rečenica iz zadatka prevedena u dve petlje: za svako slovo pitaj ima li ga još negde. ${concept("gruba-sila", "Gruba sila")} je ovde i dobra provera za ostala rešenja, jer u njoj nema šta da se pogreši.</p>`],
      ["Zašto se traži od početka", `<p>Primamljivo je tražiti samo desno od slova. Tada bi u ${code("aa")} drugo ${code("a")} izgledalo usamljeno, jer desno od njega nema ničega. Dvojnik može da bude i levo, pa se gleda ceo tekst, a preskače samo sopstveno mesto.</p>`],
      ["Zašto je prvo nađeno i odgovor", `<p>Mesta se proveravaju sleva nadesno. Kad se prvi put desi da dvojnika nema, sva ranija mesta su ga imala, pa ranijeg odgovora nema.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²)</b> u najgorem slučaju: prva polovina teksta je od slova ${code("a")}, a druga od ${code("b")}. Svako ${code("b")} prvo pređe svih 50.000 slova ${code("a")}, dakle ukupno 2,5 milijardi koraka. Na slučajnom tekstu sa svim slovima se dvojnik obično nađe među prvih nekoliko desetina mesta. <b>Memorija, O(1)</b>.</p>`],
      ["Detalji u Rustu", `<ul><li>${concept("any-i-all", "any")} staje na prvom pogotku, pa se tekst ne čita dalje nego što treba.</li><li>${concept("enumerate", "enumerate")} stoji i u unutrašnjem prolazu, da bi sopstveno mesto moglo da se preskoči.</li><li>${concept("as-bytes", "as_bytes")} daje isečak kroz koji se više puta prolazi, a <code>String</code> ostaje ceo.</li></ul>`],
    ],
  };

  // ---------- 2. dva prolaza ----------
  const passes = {
    id: "prolazi", tab: "2. Dva prolaza", name: "Dva prolaza", file: "two_passes", technique: ["Counting", "Direct addressing"], title: "Prvo prebroj, pa čitaj ispočetka", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Prvi prolaz odgovara na „koliko puta“, za sva slova odjednom. Drugi odgovara na „koje je prvo“, jer opet ide redom kojim slova stoje u tekstu.",
    pro: "Najpoznatiji oblik: dve kratke petlje i tabela od 26 brojača", con: "Kad je usamljeno slovo na kraju ili ga nema, tekst se čita dvaput",
    why: [["Prednost", "Svaki prolaz ima jedan zadatak, pa se lako proverava."], ["Mana", "Tekst mora da može ponovo da se pročita. Za tok podataka to ne važi."]],
    frames({ s }) {
      const f = [], count = new Map(), snap = () => new Map(count);
      f.push({ count: snap(), pass: 0, hl: ["let mut count = [0_u32; 26];"], say: "Tabela ima 26 nula. Crtaju se samo slova koja se javljaju u tekstu." });
      let again = false;
      for (const i of range(s.length)) {
        const c = s[i], v = (count.get(c) ?? 0) + 1; count.set(c, v);
        f.push({ count: snap(), pass: 1, i, key: c, hl: ["count[usize::from(letter - b'a')] += 1;"], say: i === 0 ? `Prvi prolaz: ${code(c)} povećava svoj brojač. Mesto slova se ne pamti.` : v > 1 && !again ? (again = true, `${code(c)} opet, brojač je ${v}. Tek sada se zna da njegovo prvo mesto ne može da bude odgovor.`) : `${code(c)}: ${v}.` });
      }
      for (const i of range(s.length)) {
        const c = s[i], v = count.get(c);
        if (v === 1) {
          f.push({ count: snap(), pass: 2, i, key: c, answer: i, hl: ["return i as i32;"], say: `Drugi prolaz, mesto ${i}: brojač slova ${code(c)} je 1. Ide se sleva, pa je ovo najranije takvo mesto. Odgovor je ${i}.` });
          return f;
        }
        f.push({ count: snap(), pass: 2, i, key: c, hl: ["if count[usize::from(letter - b'a')] == 1 {"], say: i === 0 ? `Drugi prolaz kreće opet od početka. Za ${code(c)} je brojač ${v}, dakle nije usamljeno.` : `Mesto ${i}, ${code(c)}: ${v}. Dalje.` });
      }
      f.push({ count: snap(), pass: 3, answer: -1, hl: ["    -1"], say: "Ni drugi prolaz nije naišao na brojač 1. Odgovor je <b>−1</b>." });
      return f;
    },
    draw(f, { s }) {
      return [middle("ps", 26, ["pre čitanja", "prvi prolaz: brojanje", "drugi prolaz: traženje", "kraj"][f.pass]), ...row(s, 45, (i) => (i === f.i ? (f.answer != null ? "found" : f.pass === 2 ? "compare" : "active") : f.i != null && i < f.i ? (f.pass === 2 ? "dim" : "seen") : "idle")),
        ...table("count", s, (c) => f.count.get(c) ?? 0, 165, (c) => (c === f.key ? (f.answer != null ? "found" : f.pass === 2 ? "compare" : "active") : "idle")), ...verdict(f, 255)];
    },
    article: [
      ["Ideja", `<p>Gruba sila za svako slovo iznova pita isto. ${concept("prebrojavanje", "Prebrojavanje")} sva ta pitanja reši jednim prolazom. Posle njega je provera „da li je usamljeno“ jedno čitanje iz tabele.</p>`],
      ["Zašto drugi prolaz ide kroz tekst, a ne kroz tabelu", `<p>Tabela je po azbuci. U tekstu ${code("kolokvijum")} su usamljena slova i, j, l, m, u i v; prvi brojač jednak 1 je kod ${code("i")}, na mestu 6. Prvo u tekstu je ${code("l")}, na mestu 2. Redosled teksta postoji samo u tekstu, pa se on čita ponovo.</p>`],
      ["Zašto ne može u prvom prolazu", `<p>Dok se tekst čita prvi put, brojač 1 znači „do sada jednom“. Dvojnik možda tek dolazi. Zaključak je siguran tek kad je pročitano poslednje slovo.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: između n i 2n čitanja, zavisno od toga gde je usamljeno slovo. <b>Memorija, O(1)</b>: 26 brojača, 104 bajta.</p>`],
      ["Detalji u Rustu", `<ul><li><code>s.bytes()</code> se poziva dvaput i svaki put kreće od početka. Ništa se ne prepisuje.</li><li>Mesto se broji u bajtovima, a za mala engleska slova je to isto što i redni broj slova. Za tekst sa ${code("č")} ne bi bilo, i tada treba <code>chars().enumerate()</code>.</li><li>Tabela radi kao ${concept("direktno-adresiranje", "direktno adresiranje")}: slovo je indeks.</li></ul>`],
    ],
  };

  // ---------- 3. prvo mesto ----------
  const place = {
    id: "mesto", tab: "3. Prvo mesto", name: "Prvo mesto", file: "first_place", technique: ["Direct addressing"], title: "Umesto broja pamti gde je viđeno", height: 300,
    time: "O(n)", space: "O(1)",
    lead: "Brojač kaže „koliko“, ali zaboravi „gde“. Ako tabela umesto broja pamti mesto prvog pojavljivanja, drugi prolaz kroz tekst nije potreban: dovoljno je pogledati 26 mesta.",
    pro: "Tekst se čita samo jednom, pa sme da stiže kao tok", con: "Uvek pročita sve, i kad je usamljeno prvo slovo",
    why: [["Prednost", "Jedan prolaz, i vreme gotovo ne zavisi od toga gde je odgovor."], ["Mana", "Svako slovo se obrađuje posebno, pa se na dugačkom tekstu to skupi."]],
    frames({ s }) {
      const f = [], p = new Map(), snap = () => new Map(p), SET = "*seen = if *seen == NONE { i as i32 } else { MANY };";
      f.push({ p: snap(), hl: ["let mut place = [NONE; 26];"], say: `Svako slovo je na početku „nije viđeno“, na slici crtica. Oznake su negativni brojevi, pa se ne mogu pomešati sa mestom 0.` });
      let first = false, second = false;
      for (const i of range(s.length)) {
        const c = s[i], had = p.get(c); p.set(c, had == null ? i : "×");
        f.push({ p: snap(), i, key: c, hl: [SET], say: had == null ? (first ? `${code(c)} je novo, mesto ${i}.` : (first = true, `${code(c)} se vidi prvi put, pa se pamti njegovo mesto, ${i}.`)) : had === "×" ? `${code(c)} je već precrtano, i takvo ostaje.` : second ? `${code(c)} se ponovilo, pa se i ono precrta.` : (second = true, `${code(c)} se ponovilo. Mesto ${had} se zameni oznakom ×, <b>zauvek</b>. Kad bi se samo obrisalo, sledeće ${code(c)} bi izgledalo kao novo.`) });
      }
      const left = [...p].filter(([, v]) => v !== "×"), best = firstUnique(s);
      f.push({ p: snap(), i: s.length, pick: true, hl: ["place.into_iter().filter(|&p| p >= 0).min().unwrap_or(-1)"], say: left.length ? `Tekst je pročitan. Ostaju slova koja imaju mesto: ${left.map(([c, v]) => `${code(c)} na ${v}`).join(", ")}. Tabela je po azbuci, pa se traži <b>najmanje</b> mesto, a ne prvo.` : "Tekst je pročitan, a sva viđena slova su precrtana." });
      f.push({ p: snap(), i: s.length, pick: true, answer: best, hl: ["place.into_iter().filter(|&p| p >= 0).min().unwrap_or(-1)"], say: best < 0 ? `Nema nijednog mesta, pa ${code("min")} vrati <code>None</code>, a ${code("unwrap_or")} od njega napravi <b>−1</b>.` : `Najmanje je ${best}, slovo ${code(s[best])}. To je odgovor, a tekst je pročitan samo jednom.` });
      return f;
    },
    draw(f, { s }) {
      return [...row(s, 35, (i) => (f.answer === i ? "found" : i === f.i ? "active" : f.i != null && i < f.i ? "seen" : "idle")),
        ...table("place", s, (c) => f.p.get(c) ?? "–", 155, (c) => { const v = f.p.get(c); return f.answer != null && v === f.answer ? "found" : f.pick ? (v === "×" ? "dim" : "active") : c === f.key ? (v === "×" ? "compare" : "active") : v === "×" ? "dim" : "idle"; }),
        middle("lg", 222, "–  nije viđeno      ×  ponovilo se"), ...verdict(f, 270)];
    },
    article: [
      ["Ideja", `<p>Za svako slovo su moguća samo tri stanja: nije viđeno, viđeno jednom na mestu p, viđeno više puta. Tačan broj pojavljivanja nikome ne treba. U jedan broj po slovu staju sva tri stanja.</p>`],
      ["Zašto je tačno", `<p>Posle poslednjeg slova mesto imaju tačno ona slova koja se javljaju jednom, a to mesto je njihovo jedino. Najmanje među njima je najranije usamljeno slovo.</p>`],
      ["Zašto oznaka mora da ostane", `<p>U ${code("aaa")} prvo ${code("a")} upiše 0, drugo upiše „ponovilo se“, a treće mora to da ostavi. Pravilo koje bi na ponavljanje vratilo „nije viđeno“ dalo bi za svaki neparan broj ponavljanja pogrešan odgovor.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: n koraka i još 26 na kraju, bez obzira na to gde je odgovor. <b>Memorija, O(1)</b>: 26 brojeva po 4 bajta.</p>`],
      ["Kad slova stižu jedno po jedno", `
        <p>Pošto se tekst čita samo jednom, slova mogu da stižu i sa mreže. Tabela u svakom trenutku zna odgovor za do sada pročitano, uz pregled 26 mesta.</p>
        <p>Kad azbuka nije mala (šifre, adrese), pregled cele tabele posle svakog slova je preskup. Tada se uz mapu drži i ${concept("red", "red")} kandidata: novo slovo ide na kraj, a sa početka se izbacuju ona koja su se u međuvremenu ponovila (${concept("lenjo-brisanje", "lenjo brisanje")}). Na početku reda je uvek odgovor, a svako slovo uđe i izađe najviše jednom.</p>`],
      ["Detalji u Rustu", `<ul><li>Oznake su imenovane konstante, ${code("NONE")} i ${code("MANY")}. Vidi ${concept("const", "const")}. Čistije bi bilo <code>enum</code> sa tri slučaja, a negativni brojevi ovde drže tabelu malom.</li><li><code>min()</code> vraća <code>Option</code>, jer najmanji od nijednog ne postoji. <code>unwrap_or(-1)</code> je tačno ono što zadatak traži.</li><li>Mesto staje u <code>i32</code>: najveće je 99.999.</li></ul>`],
    ],
  };

  // ---------- 4. sa oba kraja ----------
  const ends = {
    id: "krajevi", tab: "4. Sa oba kraja", name: "Slovo po slovo, sa oba kraja", file: "both_ends", best: true, technique: [], title: "Usamljeno je ako mu je prvo mesto i poslednje", height: 300,
    time: "O(n · 26)", space: "O(1)",
    lead: "Obrnuto pitanje: ne ide se kroz tekst, nego kroz azbuku. Za svako slovo se nađe prvo pojavljivanje sleva i prvo zdesna. Ako su to ista mesta, slovo je usamljeno.",
    pro: "Slova koja se ponavljaju odmah otpadnu sa oba kraja, pa se veći deo teksta za njih i ne čita", con: "Na kratkom tekstu 26 traženja košta više od celog čitanja",
    why: [["Zašto je izabrano", "Na dugačkim tekstovima je ubedljivo najbrže, a u najnezgodnijem merenom rasporedu je izjednačeno."], ["Ključ", "Gotova pretraga jednog slova čita više bajtova odjednom, i staje na prvom pogotku."]],
    frames({ s }) {
      const FIND = "let Some(first) = s.find(letter) else {", SAME = "if s.rfind(letter) == Some(first) {", MIN = "best = best.min(first);", f = []; let best = s.length, missing = false, twice = false, once = false;
      f.push({ at: -1, best, hl: ["let mut best = s.len();"], say: `${code("best")} je najranije nađeno mesto. Kreće od dužine teksta, ${s.length}, jer toliko nijedno mesto ne može da bude, pa to znači „još ništa“.` });
      for (let k = 0; k < 26; k++) {
        const c = ABC[k], first = s.indexOf(c), last = s.lastIndexOf(c);
        if (first < 0) {
          const from = k;
          while (k < 25 && !s.includes(ABC[k + 1])) k++;
          const name = from === k ? code(ABC[k]) : `${code(ABC[from])}–${code(ABC[k])}`;
          f.push({ at: k, from, best, hl: [FIND], say: missing ? `${name}: nema.` : `${name}: ne ${from === k ? "javlja" : "javljaju"} se u tekstu. ${code("find")} mora da pročita ceo tekst da bi to utvrdio, i to je najskuplji slučaj.` });
          missing = true;
          continue;
        }
        if (first !== last) {
          f.push({ at: k, from: k, first, last, best, hl: [SAME], say: twice ? `${code(c)}: mesta ${first} i ${last}. Ponavlja se.` : `${code(c)}: sleva se nađe na mestu ${first}, a zdesna na mestu ${last}. Mesta su različita, pa se slovo ponavlja. Šta je <b>između</b> njih, nije ni gledano.` });
          twice = true;
          continue;
        }
        const better = first < best, old = best; best = Math.min(best, first);
        f.push({ at: k, from: k, first, last, alone: true, best, hl: [MIN], say: once ? (better ? `${code(c)} je usamljeno na mestu ${first}, a to je ranije od ${old}. ${code("best")} se menja.` : `${code(c)} je usamljeno na mestu ${first}, ali to nije ranije od ${old}.`) : `${code(c)}: oba traženja daju mesto ${first}. Slovo je usamljeno. Ali ide se po azbuci, a ne po tekstu, pa ovo još nije konačan odgovor.` });
        once = true;
      }
      const answer = best < s.length ? best : -1;
      f.push({ at: 26, best, answer, hl: ["if best < s.len() { best as i32 } else { -1 }"], say: answer < 0 ? `Azbuka je pregledana, a ${code("best")} je i dalje ${s.length}. Usamljenog slova nema, odgovor je <b>−1</b>.` : `Sva slova su pregledana. Najranije usamljeno je na mestu ${answer}, slovo ${code(s[answer])}.` });
      return f;
    },
    draw(f, { s }) {
      const n = s.length, y = 55;
      const marks = f.first == null ? [] : f.first === f.last ? [label("pf", mid(f.first, n), y - 12, "prvo i poslednje", { anchor: "middle" })]
        : f.last - f.first > 1 ? [label("pf", mid(f.first, n), y - 12, "prvo", { anchor: "middle" }), label("pl", mid(f.last, n), y - 12, "poslednje", { anchor: "middle" })]
          : [label("pf", X(f.first, n) + CW, y - 12, "prvo", { anchor: "end" }), label("pl", X(f.last, n), y - 12, "poslednje")];
      return [...marks, ...row(s, y, (i) => (f.answer != null ? (i === f.answer ? "found" : "idle") : i === f.first || i === f.last ? (f.alone ? "found" : "compare") : "idle")),
        ...ABC.map((c, k) => mark.cell("a" + c, 29 + k * 27, 155, 24, 28, c, { size: 14, state: k > f.at ? "idle" : k < f.from || f.at === 26 ? (s.includes(c) && times(s, c) === 1 ? "found" : "dim") : f.alone ? "found" : f.first == null ? "seen" : "compare" })),
        middle("bs", 220, f.best < n ? `best = ${f.best}` : `best = ${f.best}, još ništa`), ...verdict(f, 265)];
    },
    article: [
      ["Ideja", `<p>Slovo se javlja jednom tačno kad mu je prvo pojavljivanje ujedno i poslednje. Ta dva mesta se nađu traženjem sa dva kraja, bez brojanja. Azbuka ima samo 26 slova, pa je i najviše 26 takvih provera.</p>`],
      ["Zašto je brzo", `
        <p>Slovo koje se često ponavlja nađe se posle nekoliko koraka sleva i nekoliko zdesna. U slučajnom tekstu od 100.000 slova to je po nekoliko desetina mesta sa svake strane, a sredina se uopšte ne čita. Ceo tekst se prolazi samo za slova kojih nema i za ona usamljena, i to gotovom pretragom koja ne ide bajt po bajt, nego više njih odjednom.</p>
        <p>Rešenja sa tabelom, nasuprot tome, dodirnu svako slovo, i za svako čitaju i upisuju u tabelu.</p>`],
      ["Zašto je tačno", `<p>Za svako usamljeno slovo se nađe njegovo jedino mesto, a ${code("best")} čuva najmanje. Azbučni redosled ne smeta, jer se ne uzima prvo nađeno, nego najranije.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n · 26)</b>. Broj 26 je stalan, pa je po dužini teksta i ovo linearno, kao i tabele. Najgore je kad slova skoro da i nema: u tekstu od samo dva slova preostala 24 traženja pročitaju sve do kraja. To je raspored „dva slova“ u poređenju, i tu prednost nestaje.</p>
        <p><b>Memorija, O(1)</b>: jedan broj, bez tabele.</p>`],
      ["Kada ne pomaže", `<ul><li><b>Kratak tekst.</b> Za deset slova 26 traženja je mnogo više posla nego pročitati ih. Gubi se oko jedne mikrosekunde ili manje, ali ako se funkcija zove milion puta za kratke reči, uzmi <a href="#mesto">prvo mesto</a>.</li>
        <li><b>Velika azbuka.</b> Za Unicode ili šifre bi krugova bilo koliko i različitih vrednosti, i postupak postaje kvadratan.</li>
        <li><b>Tok.</b> Traženje zdesna traži da kraj teksta već postoji.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>${concept("str-find", "find")} i <code>rfind</code> vraćaju mesto u bajtovima, kao <code>Option&lt;usize&gt;</code>. Pošto su sva slova iz ASCII skupa, to je i redni broj slova.</li><li>${concept("let-else", "let ... else")} izdvoji slučaj kad slova nema, pa glavni deo petlje ostaje bez uvlačenja.</li><li><code>'a'..='z'</code> je opseg znakova koji uključuje i <code>z</code>. Sa <code>..</code> bi poslednje slovo bilo izostavljeno.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 387, title: "First Unique Character in a String", difficulty: "Lako", url: "https://leetcode.com/problems/first-unique-character-in-a-string/",
    meta: {
      date: "2026-12-30",
      card: "grupisanje",
      summary: "Mesto prvog slova koje se u tekstu javlja tačno jednom, ili −1.",
      topics: ["Hash table", "Strings"],
      techniques: ["Brute force", "Counting", "Direct addressing"],
      structures: ["Array", "String"],
      rust: ["any and all", "as_bytes", "const", "enumerate", "let else", "str::find"],
    },
    input: {
      fields: [{ id: "s", label: "tekst", size: 16 }],
      presets: [
        { label: "Prvo u tekstu nije prvo u azbuci", values: { s: "kolokvijum" } },
        { label: "Zamka: slovo tri puta", values: { s: "ananas" } },
        { label: "Usamljeno je tek poslednje", values: { s: "mamatatao" } },
        { label: "Nema ga", values: { s: "kuku" } },
        { label: "Dva slova, loše za grubu silu", values: { s: "eeeeeooooo" } },
        { label: "LeetCode 1", values: { s: "leetcode" } },
        { label: "LeetCode 2", values: { s: "loveleetcode" } },
        { label: "LeetCode 3", values: { s: "aabb" } },
      ],
      parse(q) {
        const s = q.s.trim();
        if (!/^[a-z]+$/.test(s)) throw new Error("Potrebno je bar jedno slovo, i samo mala engleska slova.");
        if (s.length > MAX_N) throw new Error(`Za prikaz staje najviše ${MAX_N} slova.`);
        return { s };
      },
      random(rnd) {
        const pick = (n) => Math.floor(rnd() * n), abc = 1 + pick(pick(2) ? 26 : 5);
        return { s: range(1 + pick(MAX_N)).map(() => String.fromCharCode(97 + pick(abc))).join("") };
      },
      valid: ({ s }, ans) => ans === firstUnique(s),
    },
    scenes: [task, brute, passes, place, ends],
    compare: {
      nLabel: "dužina teksta",
      layouts: [["none", "nema ga"], ["last", "na kraju"], ["first", "na početku"], ["blocks", "dva slova"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji tekst, a njegovo oslobađanje nije u merenju. Prva tri rasporeda su slučajna slova koja se ponavljaju, i usamljeno na kraju, na početku ili nigde. „Dva slova“ je prva polovina od jednog slova, a druga od drugog, bez usamljenog; gruba sila tu nije merena za 100.000.",
      verdictTitle: "Izabrano: slovo po slovo, sa oba kraja",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, e = at("none", N), l = at("last", N), a = at("first", N), b = at("blocks", N), b4 = at("blocks", 10000), ME = "both_ends";
        const names = { brute_force: "gruba sila", two_passes: "dva prolaza", first_place: "prvo mesto" }, kinds = { none: "nema ga", last: "na kraju", first: "na početku", blocks: "dva slova" };
        const loses = Object.keys(kinds).map((k) => [k, bench[k].flatMap((q) => { const [o, v] = Object.keys(names).filter((o) => q[o] != null).map((o) => [o, q[o]]).sort((p, r) => p[1] - r[1])[0]; return v < q[ME] * 0.9 ? [`n = ${num(q.n)}: ${names[o]}, ${t(v)} prema ${t(q[ME])}`] : []; })]).filter(([, v]) => v.length).map(([k, v]) => `<li>${kinds[k]}: ${v.join("; ")}</li>`);
        return `<p>Tekst od ${num(N)} slova bez usamljenog pregleda za ${t(e[ME])}, bez tabele.</p>
        <ul><li><b>Zašto ne dva prolaza:</b> ${t(e.two_passes)} kad usamljenog nema, ${x(e.two_passes, e[ME])} puta duže. Kad je na početku, ${t(a.two_passes)} prema ${t(a[ME])}.</li>
        <li><b>Zašto ne prvo mesto:</b> ${t(e.first_place)} kad ga nema i ${t(l.first_place)} kad je na kraju, prema ${t(e[ME])} i ${t(l[ME])}. To je ipak bolji izbor za kratke tekstove, za tok i za veliku azbuku.</li>
        <li><b>Zašto ne gruba sila:</b> ${t(e.brute_force)} na slučajnim slovima, a na tekstu od dva slova već za 10.000 slova ${t(b4.brute_force)} prema ${t(b4[ME])}.</li>
        <li><b>Najnezgodniji slučaj za izabrano:</b> tekst od samo dva slova, gde 24 traženja pročitaju sve. Tada ${t(b[ME])}, prema ${t(b.first_place)} za prvo mesto i ${t(b.two_passes)} za dva prolaza.</li>
        <li><b>Gde izabrano gubi</b> preko 10 %, prema najbržem od ostalih:${loses.length ? `<ul>${loses.join("")}</ul>` : " na merenim ulazima nigde."}</li></ul>`;
      },
      article: [
        ["Zašto baš ovo, kad je tabela poznatija", `
          <p>Sva tri rešenja bez kvadrata su linearna, jer je azbuka stalna. Tada odlučuje merenje. Na kratkom tekstu izabrano gubi, ali je razlika oko jedne mikrosekunde ili manja, a na najdužem dozvoljenom dobija od sedamdesetak do preko sto mikrosekundi, osim kad su u tekstu samo dva različita slova.</p>
          <p>Izbor bi bio drugačiji da ograničenje od 26 slova ne postoji. Tada tabelu zameni mapa, a postupak sa oba kraja otpada.</p>`],
        ["Kako se rešenja razlikuju", `
          <table><thead><tr><th>rešenje</th><th>kroz šta ide</th><th>koliko puta čita tekst</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>mesta</td><td>do n puta</td></tr>
          <tr><td>dva prolaza</td><td>mesta</td><td>jednom do dvaput</td></tr>
          <tr><td>prvo mesto</td><td>mesta, pa slova</td><td>tačno jednom</td></tr>
          <tr><td>sa oba kraja</td><td>slova</td><td>od skoro nimalo do 26 puta, ali brzo</td></tr></tbody></table>`],
        ["Isto pitanje u programu", `
          <p>„Prvi koji se ne ponavlja“ se traži u dnevnicima (prva greška koja se javila samo jednom), u porudžbinama i u obradi tokova. Umesto slova stoji ključ, pa je pravi oblik ${concept("hashmap", "mapa")} ključ → mesto ili „ponovljen“, dakle rešenje sa prvim mestom. Mapa ne čuva redosled ulaza, pa se i tu na kraju traži najmanje mesto.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Red kandidata.</b> Vredi samo kad odgovor treba posle <b>svakog</b> slova, i to za veliku azbuku. Ovde se pita jednom, a slova je 26. Opisan je uz <a href="#mesto">prvo mesto</a>.</li>
          <li><b>Heš mapa umesto niza.</b> Ista dva prolaza, uz računanje heša za svako slovo. Koliko to košta vidi se u zadatku ${problem("0242_valid_anagram", "Valid Anagram")}.</li>
          <li><b>Sortiranje parova (slovo, mesto).</b> Ista slova dođu jedno do drugog, ali je O(n log n) i traži kopiju teksta.</li>
          <li><b>Dve bitmaske</b>, „viđeno“ i „ponovilo se“. Memorija je 8 bajtova umesto 104, a drugi prolaz ostaje.</li></ul>`],
      ],
    },
  });
})();
