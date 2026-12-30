// Design Twitter: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
// Zadatak sa klasom: ulaz je spisak naredbi, a svaka scena ih izvršava redom.
(() => {
  const { mark } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, scene, t) => `<a href="../leetcode_${n}_${dir}/index.html#${scene}">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const posts = (n) => `${n} ${plural(n, "objava", "objave", "objava")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const USERS = [1, 2, 3, 4], MAX_OPS = 14, MAX_POSTS = 10, MAX_TOP = 5;

  // ---------- račun ----------
  const NAMES = { post: "post_tweet", feed: "get_news_feed", follow: "follow", unfollow: "unfollow" };
  const opCode = (o) => `${NAMES[o.name]}(${o.b == null ? o.a : `${o.a}, ${o.b}`})`;
  const newest = (list) => [...list].sort((p, q) => q.t - p.t);
  /** Stanje posle svake naredbe: sve objave, ko koga prati, i odgovor ako je naredba pregled. */
  function run({ ops, top }) {
    const log = [], follows = Object.fromEntries(USERS.map((u) => [u, []]));
    return ops.map((o) => {
      const had = o.name.endsWith("follow") && follows[o.a].includes(o.b);
      if (o.name === "post") log.push({ id: o.b, u: o.a, t: log.length + 1 });
      if (o.name === "follow" && !had) follows[o.a] = [...follows[o.a], o.b].sort();
      if (o.name === "unfollow") follows[o.a] = follows[o.a].filter((u) => u !== o.b);
      const s = { o, had, log: [...log], follows: { ...follows } };
      if (o.name === "feed") {
        s.authors = [...new Set([o.a, ...follows[o.a]])];
        s.all = s.authors.flatMap((u) => log.filter((p) => p.u === u));
        s.feed = newest(s.all).slice(0, top);
      }
      return s;
    });
  }
  const answers = (steps) => steps.filter((s) => s.feed).map((s) => s.feed.map((p) => p.id));
  const show = (list) => `[${list.join(", ")}]`;

  // ---------- crtanje ----------
  const HEIGHT = 456, ROW = 74, STEP = 57, PX = 136;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const head = (f) => [label("op0", 16, 26, f.count), mark.text("op", 160, 26, f.op, { cls: "strong", size: 17 })];
  const follow = (list) => (list.length ? `prati ${list.join(", ")}` : "ne prati nikoga");
  /** Korisnici jedan ispod drugog, svako sa svojim objavama; `look(p)` je stanje objave. */
  const people = (f) => [label("ph", PX, 58, "objave po autoru, ispod svake je vreme"), ...USERS.flatMap((u, r) => {
    const y = ROW + r * STEP;
    return [mark.text("u" + u, 16, y + 13, `korisnik ${u}`, { cls: f.who?.includes(u) ? "strong" : "", size: 14 }), label("f" + u, 16, y + 33, follow(f.follows[u])),
      ...f.log.filter((p) => p.u === u).map((p, i) => mark.cell("p" + p.id, PX + i * 38, y, 34, 30, p.id, { size: 15, sub: String(p.t), state: f.look?.(p) ?? "idle" }))];
  })];
  const row = (key, y, name, list, look, sub = (p) => String(p.t)) => [label(key + "l", 16, y, name), ...list.map((p, i) => mark.cell(key + p.id, 16 + i * 70, y + 10, 62, 30, p.id, { size: 15, sub: sub(p), state: look(p, i) }))];
  const result = (f, y) => (f.res ? [label("rl", 16, y, f.res.title), ...f.res.list.map((p, i) => mark.cell("r" + i, 16 + i * 70, y + 10, 62, 30, p.id, { size: 15, state: f.res.fresh === i ? "active" : "found" }))] : []);
  const drawPeople = (f) => [...head(f), ...people(f), ...(f.aux ? row("x", 320, f.aux.title, f.aux.list, f.aux.look) : []), ...result(f, 404)];

  // ---------- tekst zajednički rešenjima ----------
  const opSay = (s, told) => {
    const { o, had } = s, p = s.log.at(-1);
    if (o.name === "post") return `Korisnik ${o.a} objavljuje ${o.b}, u trenutku ${p.t}.`;
    if (o.name === "follow") return o.a === o.b ? `Korisnik ${o.a} zaprati sebe. Svoje objave ionako vidi, pa ne smeju da se pojave dvaput.` : had ? `Korisnik ${o.a} već prati korisnika ${o.b}. Skup ne prima isti broj dvaput, i ništa se ne menja.` : `Korisnik ${o.a} od sada prati korisnika ${o.b}.`;
    const first = !told.none;
    if (!had) told.none = true;
    if (had && o.a === o.b) return `Korisnik ${o.a} više ne prati sebe. Svoje objave vidi i dalje, jer se one dodaju posebno.`;
    return had ? `Korisnik ${o.a} više ne prati korisnika ${o.b}.` : `Korisnik ${o.a} i ne prati korisnika ${o.b}. ${first ? "To nije greška: naredba samo ne uradi ništa." : "Ništa se ne menja."}`;
  };
  const RECORD = { post: "self.posts[user_id as usize].push((self.clock, tweet_id));", follow: "self.following[follower_id as usize].insert(followee_id);", unfollow: "self.following[follower_id as usize].remove(&followee_id);" };
  /** Kadrovi rešenja: `read(s, base)` daje kadrove pregleda, a `write(s)` dodatak ostalim naredbama. */
  function solve(input, { start, read, write = () => ({}), end }) {
    const steps = run(input), told = {}, f = [];
    f.push({ count: "početak", op: "Twitter::new()", log: [], follows: Object.fromEntries(USERS.map((u) => [u, []])), ...start });
    steps.forEach((s, i) => {
      const base = { count: `naredba ${i + 1} od ${steps.length}`, op: opCode(s.o), log: s.log, follows: s.follows, who: [s.o.a] };
      if (s.feed) { f.push(...read(s, told).map((g) => ({ ...base, who: s.authors, ...g }))); return; }
      const fresh = s.o.name === "post" ? s.log.at(-1) : null;
      f.push({ ...base, fresh, look: (p) => (p === fresh ? "active" : "idle"), hl: [RECORD[s.o.name]], say: opSay(s, told), ...write(s, told) });
    });
    const out = answers(steps), last = steps.at(-1);
    f.push({ count: "kraj", op: `pregleda: ${out.length}`, log: last.log, follows: last.follows, answer: out, hl: ["pub fn get_news_feed(&self, user_id: i32) -> Vec<i32> {"], ...end(steps, out) });
    return f;
  }
  const title = (s) => `pregled korisnika ${s.o.a}, najnovija prva`;
  const listed = (out) => out.map(show).join(", pa ");

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Deset najnovijih, od svih koje pratim", height: HEIGHT,
    lead: "Korisnici objavljuju, prate jedni druge i prestaju da prate. Na zahtev treba vratiti <b>deset najnovijih</b> objava korisnika i svih koje on prati, najnoviju prvu.",
    frames(input) {
      const { top } = input;
      return solve(input, {
        start: { say: `Četiri korisnika, i još niko ništa nije objavio. Da bi se na slici videlo šta otpada, pregled ovde prikazuje ${top} umesto deset. Ostalo je isto kao u zadatku.` },
        read(s, told) {
          const drop = s.all.length - s.feed.length;
          const say = !s.all.length ? "Ni korisnik ni oni koje prati nemaju nijednu objavu. Pregled je prazan, i to je ispravan odgovor."
            : `U obzir ${plural(s.all.length, "dolazi", "dolaze", "dolazi")} ${posts(s.all.length)}. Gledaju se ${s.authors.length > 1 ? `njegove i one od korisnika ${s.authors.slice(1).join(", ")}` : "samo njegove"}. ${drop ? `Najnovije ${top} idu u pregled, a starije otpadaju.` : `To je najviše ${top}, pa idu sve.`}${told.feed ? "" : " Svoje objave korisnik uvek vidi, iako sebe ne prati."}`;
          told.feed = true;
          return [{ look: (p) => (s.feed.includes(p) ? "found" : s.all.includes(p) ? "compare" : "dim"), res: { title: title(s), list: s.feed }, say }];
        },
        end: (steps, out) => ({ look: () => "seen", say: `Vraćeno je ${listed(out)}. Objave svakog autora su već poređane po vremenu, jer tako i nastaju. <b>Rešenja se razlikuju po tome da li to koriste.</b>` }),
      }).map(({ hl, ...f }) => f);
    },
    draw: drawPeople,
    article: [
      ["Zadatak svojim rečima", `
        <p>Klasa ima četiri naredbe:</p>
        <ul><li>${code("post_tweet(user, tweet)")}: korisnik objavljuje poruku sa zadatim brojem;</li>
        <li>${code("follow(a, b)")}: a od sada prati b;</li>
        <li>${code("unfollow(a, b)")}: a više ne prati b;</li>
        <li>${code("get_news_feed(user)")}: deset najnovijih objava, njegovih i onih koje prati, od najnovije ka starijima.</li></ul>
        <pre>post_tweet(1, 5)      get_news_feed(1) -> [5]
follow(1, 2)          post_tweet(2, 6)
get_news_feed(1) -> [6, 5]
unfollow(1, 2)        get_news_feed(1) -> [5]</pre>`],
      ["Šta zadatak garantuje", `
        <ul><li>Korisnici su brojevi od 1 do 500.</li>
        <li>Brojevi objava su od 0 do 10.000, i svaki se pojavi samo jednom.</li>
        <li>Svih poziva zajedno je najviše 30.000.</li></ul>
        <p>Broj objave ne govori kada je nastala: objava 3 može da bude novija od objave 900. Zato svako rešenje mora samo da pamti redosled.</p>`],
      ["Zamka: praćenje samog sebe", `<p>Svoje objave korisnik vidi i bez praćenja. Ako se u kodu to reši tako što korisnik zaprati sebe, onda ${code("unfollow(1, 1)")} sakrije njegove objave. Ako se svoje objave dodaju posebno, onda ih ${code("follow(1, 1)")} udvoji. Novija verzija teksta kaže da niko neće pratiti sebe, ali rešenja ovde rade ispravno i kad se to desi.</p>`],
      ["Zamka: otkazivanje nečega čega nema", `<p>${code("unfollow")} sme da stigne i kad korisnik ne prati tog drugog, ili ne prati nikoga. Tada ne treba da se desi ništa. Kod koji podrazumeva da veza postoji ovde pada ili pokvari brojeve.</p>`],
      ["Zamka: pregled se računa po sadašnjem stanju", `<p>Kad korisnik nekoga zaprati, vidi i njegove ranije objave. Kad prestane da ga prati, nestaju i one koje je već video, a na njihovo mesto se <b>vraćaju starije</b> objave ostalih. Ko drži gotove preglede, mora posebno da misli na to.</p>`],
    ],
  };

  // ---------- 1. skupi pa uredi ----------
  const collect = {
    id: "skupi_pa_uredi", tab: "1. Skupi pa uredi", name: "Skupi pa uredi", file: "collect_sort", technique: ["Sorting"], title: "Sve objave praćenih u jedan niz, pa uređivanje", height: HEIGHT,
    time: "O(n log n)", space: "O(n)",
    lead: "Svaki korisnik ima svoj niz objava. Za pregled se svi potrebni nizovi prepišu u jedan, uredi se po vremenu, i uzme se prvih deset.",
    pro: "Najkraći kod, i svaka naredba osim pregleda je jedan upis", con: "Uređuje i hiljade starih objava, a uzima samo deset",
    why: [["Prednost", "Teško je pogrešiti, pa je dobar uzor za proveru ostalih."], ["Mana", "Cena pregleda raste sa svim što su praćeni ikada napisali."]],
    frames(input) {
      let sum = 0;
      return solve(input, {
        start: { hl: ["posts: vec![Vec::new(); PLACES],"], say: "Svaki korisnik dobija prazan niz objava i prazan skup praćenih. Broj korisnika je mesto u nizu, pa se ništa ne traži." },
        read(s, told) {
          sum += s.all.length;
          if (!s.all.length) return [{ look: () => "dim", res: { title: `${title(s)}: prazan`, list: [] }, hl: ["let mut all = self.posts[user_id as usize].clone();"], say: "Nema šta da se skupi, i pregled je prazan." }];
          const drop = s.all.length - s.feed.length, mixed = s.all.some((p, i) => i && p.t < s.all[i - 1].t), both = [
            { look: (p) => (s.all.includes(p) ? "compare" : "dim"), aux: { title: "all: redom kojim su nizovi prepisani", list: s.all, look: () => "compare" }, hl: ["let mut all = self.posts[user_id as usize].clone();", "all.extend_from_slice(&self.posts[author as usize]);"], say: `${plural(s.all.length, "Prepisuje", "Prepisuju", "Prepisuje")} se ${posts(s.all.length)}: ${s.authors.length > 1 ? `prvo svoje, pa od korisnika ${s.authors.slice(1).join(", ")}` : "samo svoje"}.${told.mixed || !mixed ? "" : " Vremena zato idu bez reda, iako je svaki niz za sebe uređen."}` },
            { look: (p) => (s.feed.includes(p) ? "found" : s.all.includes(p) ? "compare" : "dim"), aux: { title: "all: posle uređivanja, najnovija prva", list: newest(s.all), look: (p, i) => (i < input.top ? "found" : "ghost") }, res: { title: title(s), list: s.feed }, hl: ["all.sort_unstable_by(|a, b| b.cmp(a));", "all.iter().take(FEED).map(|&(_, id)| id).collect()"], say: `Posle uređivanja se uzima početak: ${show(s.feed.map((p) => p.id))}. ${drop ? `${posts(drop)[0].toUpperCase()}${posts(drop).slice(1)} ${plural(drop, "je prepisana i uređena", "su prepisane i uređene", "je prepisano i uređeno")} uzalud.` : "Ovaj put ništa nije suvišno."}` }];
          if (mixed) told.mixed = true;
          return both;
        },
        end: (steps, out) => ({ look: () => "seen", say: `Vraćeno je ${listed(out)}. Za to je prepisano ukupno ${posts(sum)}. Nijedan pregled ne pamti šta je uredio prethodni.` }),
      });
    },
    draw: drawPeople,
    article: [
      ["Ideja", `<p>Pregled je definisan kao „sve objave, uređene, pa prvih deset“, i ovde se radi tačno to. Podaci su raspoređeni po autoru, jer se po autoru i traže.</p>`],
      ["Zašto je tačno", `<p>U niz ulaze sve objave korisnika i svih koje prati, svaka jednom. Uređivanje ih poređa od najnovije, pa prvih deset jesu deset najnovijih. Vreme je redni broj objave, različit za svaku, pa jednakih nema i redosled je jedinstven.</p>`],
      ["Složenost", `<p><b>Vreme, O(n log n)</b> po pregledu, gde je n broj svih objava korisnika i praćenih. Uz 10.000 objava i korisnika koji prati sve, to je oko 130.000 poređenja za deset brojeva. Ostale naredbe su O(1). <b>Memorija, O(n)</b>, i još jednom toliko dok se pregled računa.</p>`],
      ["Sitno ubrzanje koje mnogo znači", `<p>Od jednog autora u pregled ne može da uđe više od deset objava. Dovoljno je dakle prepisati samo poslednjih deset iz svakog niza. Tada je posao ograničen brojem praćenih, a ne brojem objava. Poslednja dva rešenja počinju od istog zapažanja.</p>`],
      ["Detalji u Rustu", `<ul><li>Niz parova se poredi prvo po vremenu, pa ${code("b.cmp(a)")} daje najnovije napred. Vidi ${concept("sort-by", "sort_by")}.</li><li>${code("extend_from_slice")} prepisuje ceo niz odjednom.</li><li>${code("get_news_feed")} prima ${code("&self")}: pregled ništa ne menja.</li></ul>`],
    ],
  };

  // ---------- 2. jedan dnevnik ----------
  const LX = (i) => 16 + i * 184;
  const global = {
    id: "dnevnik", tab: "2. Jedan dnevnik", name: "Jedan dnevnik, od kraja", file: "global_log", technique: [], title: "Sve objave u jednom nizu, a čita se od kraja", height: 290,
    time: "O(n)", space: "O(n)",
    lead: "Objave svih korisnika idu u isti niz, redom kako nastaju. Pregled ide od kraja, preskače tuđe, i staje kad skupi deset.",
    pro: "Ne treba ni uređivanje ni vreme; ko prati skoro sve, stiže do deset posle nekoliko koraka", con: "Ko prati malo njih, ili one koji retko pišu, čita dnevnik cele mreže",
    why: [["Prednost", "Redosled je već u nizu, pa se samo bira."], ["Mana", "Cena zavisi od tuđih objava, onih koje korisnik neće ni videti."]],
    frames(input) {
      let sum = 0;
      const W = { post: "self.log.push((user_id, tweet_id));" };
      return solve(input, {
        start: { hl: ["log: Vec::new(),"], say: "Postoji samo jedan niz za sve. Mesto u njemu je ujedno i vreme: što dalje, to novije." },
        write: (s) => (s.o.name === "post" ? { hl: [W.post], say: `Korisnik ${s.o.a} objavljuje ${s.o.b}. Upisuje se na kraj zajedničkog niza, zajedno sa autorom.` } : {}),
        read(s, told) {
          const back = [...s.log].reverse(), wanted = (p) => s.authors.includes(p.u);
          const last = s.feed.length === input.top ? back.indexOf(s.feed.at(-1)) + 1 : back.length, read = back.slice(0, last), skipped = read.filter((p) => !wanted(p));
          sum += last;
          const say = !back.length ? "Dnevnik je prazan, pa je i pregled prazan."
            : `Od kraja ${plural(last, "je pročitana", "su pročitane", "je pročitano")} ${posts(last)}${skipped.length ? `, od toga ${skipped.length} ${plural(skipped.length, "tuđa", "tuđe", "tuđih")}` : ", i sve su tražene"}. ${s.feed.length === input.top ? `Skupljeno je ${input.top}, i tu se staje${last < back.length ? `; starije, njih ${back.length - last}, niko nije ni pogledao` : ""}.` : `Skupljeno je samo ${s.feed.length}, pa se stiglo do početka. ${told.all ? "" : "<b>Kad nema dovoljno objava, čita se sve.</b>"}`}`;
          if (s.feed.length < input.top) told.all = true;
          return [{ look: (p) => (s.feed.includes(p) ? "found" : read.includes(p) ? "compare" : "dim"), res: { title: `${title(s)}${s.feed.length ? "" : ": prazan"}`, list: s.feed }, hl: [".rev()", ".filter(|(author, _)| wanted(author))", ".take(FEED)"], say }];
        },
        end: (steps, out) => ({ look: () => "seen", say: `Vraćeno je ${listed(out)}, uz ${sum} ${plural(sum, "pročitanu objavu", "pročitane objave", "pročitanih objava")}. Ovde su svi blizu kraja dnevnika. U mreži gde drugi pišu mnogo više, isti pregled bi išao hiljadama mesta unazad.` }),
      });
    },
    draw: (f) => [...head(f), ...USERS.flatMap((u, i) => [mark.text("u" + u, LX(i), 62, `korisnik ${u}`, { cls: f.who?.includes(u) ? "strong" : "", size: 14 }), label("f" + u, LX(i), 82, follow(f.follows[u]))]),
      ...row("p", 122, "log: jedan niz za sve, najnovija je desno, a ispod je autor", f.log, (p) => f.look?.(p) ?? "idle", (p) => `kor. ${p.u}`), ...result(f, 214)],
    article: [
      ["Ideja", `<p>Objave nastaju jedna za drugom, pa je zajednički niz već uređen po vremenu. Umesto da se traži i uređuje, dovoljno je ići od kraja i pitati „da li pratim ovog autora?“. Skup praćenih na to odgovara u jednom koraku.</p>`],
      ["Zašto je tačno", `<p>Prolaz ide od najnovije ka starijima i ne preskače nijednu traženu. Prvih deset na koje naiđe zato jesu deset najnovijih, i to već u traženom redosledu.</p>`],
      ["Kada je najbrže", `<p>Kad je velik deo skorašnjih objava od praćenih. Ko prati polovinu mreže, u proseku nađe deset objava posle dvadeset pročitanih, ma koliko objava bilo ukupno. U merenju je zato za mnogo praćenih brže i od gomile.</p>`],
      ["Kada je najsporije", `<p>Ko prati jednu osobu od pet stotina, u proseku čita pet stotina objava za svaku pronađenu. Još gore je kad praćeni imaju manje od deset objava: tada nema gde da se stane, i <b>svaki</b> pregled čita ceo dnevnik. Novi korisnik koji ne prati nikoga je baš takav.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b> po pregledu, gde je n broj objava cele mreže, do 10.000. Ostale naredbe su O(1). <b>Memorija, O(n)</b>: jedan par brojeva po objavi, najmanje od svih rešenja.</p>`],
      ["Detalji u Rustu", `<ul><li>Lanac ${code("rev, filter, take")} je lenj: ${code("take")} posle deset pogodaka prekida ceo prolaz. Vidi ${concept("take", "take")} i ${concept("rev", "rev")}.</li><li>Svoje objave su poseban uslov, ${code("*a == user_id")}, pa ne zavise od praćenja.</li></ul>`],
    ],
  };

  // ---------- 3. gomila ----------
  const merge = {
    id: "gomila", tab: "3. Spajanje gomilom", name: "Spajanje gomilom", file: "heap_merge", best: true, technique: ["Merging sorted arrays"], title: "Od svakog autora samo sledeća objava", height: HEIGHT,
    time: "O(k)", space: "O(n)",
    lead: "Niz svakog autora je već uređen. U gomili zato čeka samo po jedna objava od svakog, njegova najnovija neuzeta. Deset puta se uzme vrh, a na njegovo mesto dođe prethodna istog autora.",
    pro: "Pregled zavisi samo od broja praćenih, a ne od broja objava; sve ostale naredbe su jedan upis", con: "Pri svakom pregledu se obiđu svi praćeni, i kad se od prošlog puta ništa nije promenilo",
    why: [["Zašto ovo", "Od svih rešenja ima najblaži najgori slučaj, i nema stanje koje mora da se popravlja."], ["Ključ", "Najnovija od svih je sigurno među najnovijima pojedinačnih autora."]],
    frames(input) {
      let took = 0, seen = 0;
      return solve(input, {
        start: { hl: ["posts: vec![Vec::new(); PLACES],"], say: "Podaci su isti kao u prvom rešenju: niz objava i skup praćenih za svakog korisnika. Drugačiji je samo pregled." },
        read(s, told) {
          const left = Object.fromEntries(s.authors.map((u) => [u, s.log.filter((p) => p.u === u)])), out = [], frames = [];
          const heap = () => newest(s.authors.map((u) => left[u].at(-1)).filter(Boolean));
          const snap = (o) => { const now = heap(); frames.push({ look: (p) => (out.includes(p) ? "found" : now.includes(p) ? "compare" : s.all.includes(p) ? "seen" : "dim"), aux: { title: "heap: po jedna od svakog autora, vrh je levo", list: now, look: (p, i) => (i ? "compare" : "active") }, res: { title: title(s), list: [...out], fresh: out.length - 1 }, ...o }); };
          look: for (;;) {
            if (!heap().length) { frames.push({ look: () => "dim", res: { title: `${title(s)}: prazan`, list: [] }, hl: ["let Some(mut top) = heap.peek_mut() else {"], say: "Niko nema nijednu objavu, pa je gomila prazna, a sa njom i pregled." }); break look; }
            snap({ hl: [".filter_map(|&a| self.posts[a as usize].split_last())"], say: `U gomilu ide poslednja objava svakog autora: ${heap().map((p) => p.id).join(", ")}.${told.heap ? "" : " Starije ne moraju ni da se pogledaju, jer ispred svake stoji novija istog autora."}` });
            told.heap = true; seen += heap().length;
            while (out.length < input.top && heap().length) {
              const p = heap()[0], next = left[p.u].at(-2);
              left[p.u] = left[p.u].slice(0, -1); out.push(p); took++;
              const full = out.length === input.top, tail = full ? ` Pregled ima ${input.top}, i tu se staje.` : heap().length ? "" : " Gomila je prazna, pa se staje i pre punog pregleda.";
              snap({ hl: ["feed.push(id);", next ? "Some(next) => *top = next," : "PeekMut::pop(top);"], say: `Vrh je ${p.id}, i ide u pregled. ${next ? `Na njegovo mesto dolazi prethodna objava korisnika ${p.u}, a to je ${next.id}.` : `Korisnik ${p.u} nema starijih, pa gomila ostaje bez njega.`}${tail}` });
            }
            break;
          }
          return frames;
        },
        end: (steps, out) => ({ look: () => "seen", say: `Vraćeno je ${listed(out)}. U gomilu je na početku pregleda ušlo ukupno ${seen}, a uzeto je ${took}. ${out.every((l) => l.length === input.top) ? "Da svaki autor ima još hiljadu starijih objava, broj koraka bi ostao isti." : "Gomila se ispraznila pre punog pregleda, pa ni tada nije bilo suvišnog čitanja."}` }),
      });
    },
    draw: drawPeople,
    article: [
      ["Ideja", `<p>Ovo je ${concept("spajanje-sortiranih-nizova", "spajanje uređenih nizova")}, isto kao u zadatku ${problem("0023", "merge_k_lists", "hip", "Merge k Sorted Lists")}, sa dve razlike. Nizovi se čitaju od kraja, jer se traže najnovije. I spajanje se <b>ne završava</b>: posle deset uzetih nema razloga da se nastavi.</p>`],
      ["Zašto je tačno", `<p>Posmatrajmo sve objave koje još nisu uzete. Najnovija među njima je i najnovija kod svog autora, a ta je u gomili. Zato je vrh ${concept("binaryheap", "gomile")} uvek najnovija neuzeta objava. Kad se uzme, na njeno mesto dođe sledeća istog autora, i tvrdnja opet važi.</p>`],
      ["Zašto se gomila pravi odjednom", `<p>Ubacivanje k članova jednog po jednog košta do O(k log k). Kad su svi poznati unapred, ${code("collect")} ih stavi u niz i uredi u gomilu u O(k). Zatim svako od deset uzimanja košta O(log k). Pošto je deset stalan broj, ceo pregled je O(k).</p>`],
      ["Složenost", `<p><b>Vreme, O(k)</b> po pregledu, gde je k broj praćenih, najviše 499. Ostale naredbe su O(1). <b>Memorija, O(n)</b> za sve objave, a gomila u toku pregleda ima najviše k + 1 članova.</p>`],
      ["Zamena vrha umesto vađenja i ubacivanja", `<p>${code("pop")} pa ${code("push")} bi dvaput prolazio kroz gomilu. ${code("peek_mut")} daje vrh koji sme da se prepiše, i gomila se popravi jednom, kad pristup prestane. Ako autor nema više objava, ${code("PeekMut::pop")} izbaci vrh iz istog tog pristupa.</p>`],
      ["Zamka: svoje objave", `<p>Korisnik se dodaje posebno, preko ${code("chain")}, a iz skupa praćenih se preskače ako je u njemu. Tako svako ulazi u gomilu tačno jednom, i ${code("follow(1, 1)")} ništa ne kvari.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("split_last")} vraća poslednji član i isečak svega pre njega. Taj par je ceo zapis u gomili: objava, i dokle se stiglo u nizu. Nikakav indeks se ne pamti. Vidi ${concept("split-first", "split_first i split_last")}.</li><li>Parovi se porede redom po delovima, a vreme je prvi deo. Vremena su različita, pa do poređenja isečaka nikad ne dođe.</li><li>${concept("let-else", "let else")} izlazi iz petlje kad je gomila prazna.</li></ul>`],
    ],
  };

  // ---------- 4. gotovi pregledi ----------
  const RX = 548;
  const ready = {
    id: "gotovi_pregledi", tab: "4. Gotovi pregledi", name: "Gotovi pregledi", file: "ready_feeds", technique: ["Simulation"], title: "Objava se odmah upiše svim pratiocima", height: 330,
    time: "O(k)", space: "O(n)",
    lead: "Svaki korisnik ima svoj pregled, uvek spreman. Posao se seli sa čitanja na pisanje: nova objava ide u pregled autora i svakog pratioca.",
    pro: "Pregled se samo prepiše, pa je najbolje kad se mnogo više čita nego piše", con: "Objava onoga koga prate mnogi je mnogo upisa, a otkazivanje praćenja traži pravljenje pregleda ispočetka",
    why: [["Prednost", "Čitanje ne zavisi ni od broja objava ni od broja praćenih."], ["Mana", "Isti podatak stoji na mnogo mesta, i svaka promena praćenja mora da ga popravi."]],
    frames(input) {
      const { top } = input, feeds = Object.fromEntries(USERS.map((u) => [u, []]));
      let wrote = 0, before = null;
      const snap = () => Object.fromEntries(USERS.map((u) => [u, feeds[u]]));
      const build = (s, u) => newest(s.log.filter((p) => p.u === u || s.follows[u].includes(p.u))).slice(0, top);
      return solve(input, {
        start: { feeds: snap(), hl: ["feeds: vec![Vec::new(); PLACES],"], say: `Desno je gotov pregled svakog korisnika, sa najviše ${top} ${plural(top, "mestom", "mesta", "mesta")}. Pored skupa praćenih, u kodu postoji i obrnut skup: ko prati mene.` },
        write(s, told) {
          const { o, had } = s;
          if (o.name === "post") {
            const p = s.log.at(-1), readers = USERS.filter((u) => u === o.a || s.follows[u].includes(o.a)), full = readers.filter((u) => feeds[u].length === top);
            for (const u of readers) feeds[u] = [p, ...feeds[u]].slice(0, top);
            wrote += readers.length;
            return { feeds: snap(), touched: readers, hl: full.length ? ["feed.remove(0);", "feed.push(post);"] : ["feed.push(post);"], say: `Korisnik ${o.a} objavljuje ${o.b}. ${readers.length === 1 ? "Niko ga drugi ne prati, pa ide samo u njegov pregled." : `Upis ide u ${readers.length} pregleda: kod korisnika ${readers.join(", ")}.`}${full.length ? ` Gde je već bilo ${top}, najstarija ispada.` : ""}` };
          }
          if (o.a === o.b || (o.name === "follow") === had) return { feeds: snap(), hl: o.name === "follow" ? ["if follower_id == followee_id || !list.insert(followee_id) {"] : ["if !list.remove(&followee_id) {"] };
          before = feeds[o.a]; feeds[o.a] = build(s, o.a);
          const back = feeds[o.a].filter((p) => !before.includes(p)), gone = before.filter((p) => !feeds[o.a].includes(p));
          if (o.name === "follow") return { feeds: snap(), touched: [o.a], hl: ["self.add_author(follower_id, followee_id);"], say: !s.log.some((p) => p.u === o.b) ? `${opSay(s, told)} Taj još ništa nije objavio, pa se pregled ne menja, ali se u obrnutom skupu zna ko ga prati.` : `${opSay(s, told)} Njegove ranije objave ulaze u pregled${back.length ? `: ${back.map((p) => p.id).join(", ")}` : ", ali ovde nijedna nije dovoljno nova"}.${gone.length ? ` Zbog njih ${plural(gone.length, "ispada", "ispadaju", "ispada")} ${gone.map((p) => p.id).join(", ")}.` : ""}` };
          return { feeds: snap(), touched: [o.a], hl: ["self.feeds[follower_id as usize].clear();", "self.add_author(follower_id, author);"], say: `${opSay(s, told)} Pregled se pravi ispočetka.${gone.length ? ` ${plural(gone.length, "Nestaje", "Nestaju", "Nestaje")} ${gone.map((p) => p.id).join(", ")}.` : ""}${back.length ? ` <b>${plural(back.length, "Vraća", "Vraćaju", "Vraća")} se ${back.map((p) => p.id).join(", ")}</b>, ranije ${plural(back.length, "istisnuta", "istisnute", "istisnutih")}. Samo brisanje njegovih objava to ne bi vratilo.` : ""}` };
        },
        read: (s) => [{ feeds: snap(), reading: s.o.a, hl: ["feed.iter().rev().map(|&(_, id)| id).collect()"], say: `Pregled već postoji, i samo se prepiše: ${show(s.feed.map((p) => p.id))}. Nije pogledan nijedan autor i nijedan niz objava.` }],
        end: (steps, out) => ({ feeds: snap(), look: () => "seen", say: `Vraćeno je ${listed(out)}. ${plural(steps.at(-1).log.length, "Objava", "Objave", "Objava")}, njih ${steps.at(-1).log.length}, ${plural(steps.at(-1).log.length, "upisana je", "upisane su", "upisano je")} u preglede ukupno ${wrote} puta. Kad autora prati milion ljudi, jedna objava je milion upisa.` }),
      });
    },
    draw: (f, { top }) => [...head(f), ...people(f), label("gh", RX, 58, "gotov pregled"), ...USERS.flatMap((u, r) => range(top).map((i) => { const p = f.feeds[u][i], y = ROW + r * STEP; return mark.cell(`g${u}_${i}`, RX + i * 40, y, 36, 30, p ? p.id : "", { size: 15, state: !p ? "ghost" : f.reading === u ? "found" : f.fresh === p && f.touched?.includes(u) ? "active" : f.touched?.includes(u) ? "compare" : "idle" }); }))],
    article: [
      ["Ideja", `<p>Ako se pregled traži mnogo češće nego što se menja, isplati se izračunati ga unapred. Posao tada ne nestaje, nego prelazi na onoga ko objavljuje. Isti izbor postoji kod svake zapamćene vrednosti: brže čitanje, a skuplja i osetljivija izmena.</p>`],
      ["Zašto je dovoljno deset", `<p>Pregled čuva samo deset objava. Nova je uvek najnovija od svih, pa ide na kraj, a ako je mesta nestalo, ispada najstarija. Uređivanje pri objavi nije potrebno.</p>`],
      ["Zamka: otkazivanje praćenja", `<p>Kad korisnik prestane da prati nekoga, nije dovoljno izbaciti njegove objave. U pregledu tada ostane manje od deset, a objave koje su ranije ispale zbog njega u pregledu više ne postoje. Zato se pregled pravi ispočetka iz nizova objava, i zato ti nizovi i dalje moraju da se čuvaju.</p>`],
      ["Zamka: dvostruko praćenje", `<p>Kod ostalih rešenja drugi ${code("follow")} ne menja ništa, jer skup ne prima isto dvaput. Ovde bi, bez provere, iste objave ušle u pregled još jednom. Zato se gleda šta je vratio ${code("insert")}.</p>`],
      ["Složenost", `<p>Pregled je O(1). Objava je O(p), gde je p broj pratilaca, a otkazivanje O(k), k je broj preostalih praćenih, i to sa uređivanjem dvadesetak objava za svakog. U tabeli stoji najskuplja naredba, <b>O(k)</b>. <b>Memorija, O(n)</b> za objave, i još deset objava po korisniku.</p>`],
      ["Šta rade velike mreže", `<p>Često se opisuje spoj ova dva rešenja: za obične autore se objava upiše pratiocima unapred, a za one sa ogromnim brojem pratilaca se dodaje tek pri čitanju. Ovde to nije mereno. U zadatku sa 500 korisnika takvih autora nema.</p>`],
      ["Detalji u Rustu", `<ul><li>Pregled čuva najnoviju na kraju, pa je dodavanje ${code("push")}, a izbacivanje ${code("remove(0)")}. Za deset članova je pomeranje jeftino.</li><li>U ${code("unfollow")} se praćeni prepišu u ${code("Vec")}, jer ${code("add_author")} traži ceo ${code("self")}, a skup je njegov deo.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 355, title: "Design Twitter", difficulty: "Srednje", url: "https://leetcode.com/problems/design-twitter/",
    meta: {
      date: "2026-12-29",
      card: "spajanje-uredjenih",
      summary: "Korisnici objavljuju i prate jedni druge: vrati deset najnovijih objava korisnika i onih koje prati.",
      topics: ["Hash table", "Sorting"],
      techniques: ["Merging sorted arrays", "Simulation", "Sorting"],
      structures: ["BinaryHeap", "HashSet", "Vec"],
      rust: ["BinaryHeap", "chain", "impl and methods", "let else", "rev", "sort_by", "split_first and split_last", "take", "Vec::drain"],
    },
    input: {
      fields: [{ id: "top", label: "dužina pregleda (u zadatku 10)", size: 3 }, { id: "ops", label: "naredbe", size: 60 }],
      presets: [
        { label: "Istisnuta objava se vraća", values: { top: "3", ops: "post(1,11) post(2,21) post(3,31) post(2,22) follow(1,2) follow(1,3) unfollow(1,4) feed(1) post(3,32) unfollow(1,2) feed(1)" } },
        { label: "LeetCode primer", values: { top: "3", ops: "post(1,5) feed(1) follow(1,2) post(2,6) feed(1) unfollow(1,2) feed(1)" } },
        { label: "Prati samog sebe", values: { top: "3", ops: "post(1,7) follow(1,1) post(1,8) feed(1) unfollow(1,1) feed(1)" } },
        { label: "Praćeni dugo ćuti", values: { top: "2", ops: "post(2,21) follow(1,2) post(3,31) post(4,41) post(3,32) post(4,42) post(3,33) feed(1)" } },
        { label: "Prazan pregled", values: { top: "2", ops: "feed(1) follow(1,2) feed(1) post(2,9) feed(1) feed(2)" } },
        { label: "Svi prate istog", values: { top: "2", ops: "follow(1,4) follow(2,4) follow(3,4) post(4,40) post(4,41) post(1,10) post(4,42) feed(1) feed(3)" } },
      ],
      parse(q) {
        const top = Number(q.top), ops = [], seen = new Set();
        if (!Number.isInteger(top) || top < 1 || top > MAX_TOP) throw new Error(`dužina pregleda: za prikaz od 1 do ${MAX_TOP}.`);
        const rest = q.ops.replace(/(post|feed|follow|unfollow)\s*\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)/g, (_, name, a, b) => {
          if ((name === "feed") !== (b == null)) throw new Error(`${name}: ${name === "feed" ? "traži samo korisnika" : "traži dva broja"}.`);
          if (!USERS.includes(+a) || (name.endsWith("follow") && !USERS.includes(+b))) throw new Error("korisnici: za prikaz od 1 do 4.");
          if (name === "post") { if (+b > 99) throw new Error("objave: za prikaz brojevi od 0 do 99."); if (seen.has(+b)) throw new Error(`objave: broj ${+b} je upotrebljen dvaput.`); seen.add(+b); }
          ops.push(b == null ? { name, a: +a } : { name, a: +a, b: +b });
          return " ";
        });
        if (/[^\s,;]/.test(rest)) throw new Error("naredbe: post(k,o), follow(k,k), unfollow(k,k) i feed(k), odvojene razmakom.");
        if (ops.length > MAX_OPS || seen.size > MAX_POSTS) throw new Error(`naredbe: za prikaz najviše ${MAX_OPS}, i od toga ${MAX_POSTS} objava.`);
        if (!ops.some((o) => o.name === "feed")) throw new Error("naredbe: treba bar jedan feed.");
        return { top, ops };
      },
      random(rnd) {
        const r = (t) => Math.floor(rnd() * t), ids = range(100), ops = [], count = 1 + r(MAX_OPS - 1), user = () => 1 + r(4);
        let made = 0;
        while (ops.length < count) {
          const k = r(10);
          if (k < 4 && made < MAX_POSTS) { made++; ops.push({ name: "post", a: user(), b: ids.splice(r(ids.length), 1)[0] }); } else if (k < 7) ops.push({ name: "follow", a: user(), b: user() });
          else if (k < 8) ops.push({ name: "unfollow", a: user(), b: user() });
          else ops.push({ name: "feed", a: user() });
        }
        return { top: 1 + r(MAX_TOP), ops: [...ops, { name: "feed", a: user() }] };
      },
      /** Nezavisno od scena: jedan spisak objava čitan od kraja i skup veza „ko>koga“. */
      valid({ top, ops }, got) {
        const links = new Set(), all = [], want = [];
        for (const { name, a, b } of ops) {
          if (name === "post") all.unshift([a, b]);
          if (name === "follow") links.add(`${a}>${b}`);
          if (name === "unfollow") links.delete(`${a}>${b}`);
          if (name === "feed") want.push(all.filter(([u]) => u === a || links.has(`${a}>${u}`)).slice(0, top).map(([, id]) => id));
        }
        return JSON.stringify(got) === JSON.stringify(want);
      },
    },
    scenes: [task, collect, global, merge, ready],
    compare: {
      nLabel: "praćenih po korisniku", race: [10, 100, 300],
      layouts: [["mixed", "sve četiri naredbe podjednako"], ["read", "devet pregleda na jednu objavu"], ["write", "devet objava na jedan pregled"], ["quiet", "samo pregledi, praćeni davno ne pišu"]],
      benchNote: "Vreme je <b>po pozivu</b>, u proseku za navedenu mešavinu od 2.000 poziva. Medijana 5 merenja, <code>cargo run --release</code>, Intel i7-3930K, svako rešenje u novom procesu. Mreža ima 500 korisnika i 5.000 objava napisanih pre merenja. Svako prati n korisnika, i svakoga prati n njih. U poslednjem rasporedu je poslednjih 4.000 objava od korisnika koje niko od čitalaca ne prati.",
      verdictTitle: "Izabrano: spajanje gomilom",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : `${num(Math.round(v / 100) / 10)} µs`);
        const names = { collect_sort: "skupi pa uredi", global_log: "jedan dnevnik", ready_feeds: "gotovi pregledi" }, kinds = { mixed: "podjednako", read: "mnogo pregleda", write: "mnogo objava", quiet: "praćeni ćute" };
        const loses = Object.keys(kinds).flatMap((k) => Object.keys(names).flatMap((v) => { const rows = bench[k].filter((o) => o[v] < o.heap_merge * 0.95); if (!rows.length) return []; const w = rows.reduce((a, b) => (b.heap_merge / b[v] > a.heap_merge / a[v] ? b : a)); return [`<li>${names[v]}, raspored „${kinds[k]}“, za ${rows.length === bench[k].length ? "svaki mereni broj praćenih" : `${rows.map((o) => num(o.n)).join(", ")} praćenih`}: najviše ${x(w.heap_merge, w[v])} puta, kod ${num(w.n)} (${t(w[v])} prema ${t(w.heap_merge)})</li>`]; }));
        const worst = (v) => Math.max(...Object.keys(kinds).flatMap((k) => bench[k].map((o) => o[v])));
        const m = at("mixed", 10), r = at("read", 100), q = at("quiet", 10), g = at("mixed", 100);
        return `<p>Gomila nije najbrža svuda, ali se nigde ne ponaša onako loše kao ostala rešenja u svom najgorem rasporedu. Najsporiji prosek u celom merenju joj je ${t(worst("heap_merge"))}, prema ${t(worst("ready_feeds"))} za gotove preglede, ${t(worst("global_log"))} za jedan dnevnik i ${t(worst("collect_sort"))} za skupljanje i uređivanje.</p>
        <ul><li><b>Zašto ne skupi pa uredi:</b> sa 10 praćenih i svim naredbama podjednako je ${t(m.collect_sort)} prema ${t(m.heap_merge)}. Sa 100 praćenih i mnogo pregleda je ${t(r.collect_sort)} prema ${t(r.heap_merge)}.</li>
        <li><b>Zašto ne jedan dnevnik:</b> kad praćeni davno ne pišu, svaki pregled čita ceo dnevnik: ${t(q.global_log)} prema ${t(q.heap_merge)}. Kad se prati velik deo mreže, dnevnik je brži od gomile.</li>
        <li><b>Zašto ne gotovi pregledi:</b> čitanje je kod njih najjeftinije, ali se praćenje i otkazivanje plaćaju. Kad su sve naredbe podjednako česte, sa 100 praćenih je ${t(g.ready_feeds)} prema ${t(g.heap_merge)}. Uz to drže isti podatak na više mesta, pa je kod najduži i najosetljiviji.</li></ul>
        <p><b>Gde izabrano gubi za više od 5 %:</b></p><ul>${loses.length ? loses.join("") : "<li>ni na jednom merenom rasporedu</li>"}</ul>
        <p>Zadatak ne kaže koliko se često koja naredba poziva. Ako se zna da se skoro samo čita, gotovi pregledi su bolji izbor.</p>`;
      },
      article: [
        ["Kada se radi posao", `
          <table><thead><tr><th>rešenje</th><th>objava</th><th>pregled</th><th>otkazivanje praćenja</th></tr></thead><tbody>
          <tr><td>skupi pa uredi</td><td>1 upis</td><td>sve objave praćenih, uređene</td><td>1 brisanje</td></tr>
          <tr><td>jedan dnevnik</td><td>1 upis</td><td>od kraja dok se ne skupi deset</td><td>1 brisanje</td></tr>
          <tr><td>spajanje gomilom</td><td>1 upis</td><td>k početaka i deset uzimanja</td><td>1 brisanje</td></tr>
          <tr><td>gotovi pregledi</td><td>upis svakom pratiocu</td><td>prepisivanje deset</td><td>pregled ispočetka</td></tr></tbody></table>`],
        ["Prvih deset nije isto što i sve uređeno", `<p>Najvažnija ušteda ne dolazi od gomile, nego od toga što se <b>staje posle deset</b>. Dva zadatka srodna ovom to pokazuju sa različitih strana: ${problem("0023", "merge_k_lists", "hip", "Merge k Sorted Lists")} spaja do kraja, a ${problem("0347", "top_k_frequent_elements", "gomila", "Top K Frequent Elements")} traži prvih k iz neuređenog. Ovde je ulaz uređen, a traži se samo početak, pa se koriste obe osobine.</p>`],
        ["Dokle važi zaključak", `<p>Izmereno je u memoriji, sa 500 korisnika. U pravoj mreži objave stoje u bazi, i svaki praćeni autor može da bude posebno čitanje sa diska ili drugog servera. Tada je obilazak svih praćenih mnogo skuplji nego ovde, i gotovi pregledi postaju privlačniji.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Povezana lista objava po autoru.</b> Česta u rešenjima na drugim jezicima, sa najnovijom napred. Ideja je ista kao kod gomile, a niz čitan od kraja daje isto bez pokazivača.</li>
          <li><b>Spajanje u parovima</b>, kao u zadatku 23. Dobro je kad treba ceo spoj; ovde bi spajalo i objave koje niko neće videti.</li>
          <li><b>Poslednjih deset od svakog, pa podela oko desetog mesta.</b> O(k) kao i gomila, ali prepisuje do deset puta više objava.</li>
          <li><b>${code("HashMap")} umesto niza po korisniku.</b> Potreban je kad brojevi korisnika nisu mali. Ovde idu do 500, pa je mesto u nizu dovoljno, vidi ${concept("direktno-adresiranje", "direktno adresiranje")}.</li></ul>`],
      ],
    },
  });
})();
