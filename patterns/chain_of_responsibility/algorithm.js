// Chain of Responsibility (GoF): kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram, W } = LC;
  const { box, wire, token } = diagram;
  const KEYS = ["ana", "marko"], LIMIT = 100;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (r) => `${r.path} ${r.key === "-" ? "bez ključa" : `${r.key} ${r.used}`}`;
  /** Karika koja odgovara na zahtev (0 do 3) i njen odgovor, kao u src/handlers.rs. */
  const solve = (r) => !KEYS.includes(r.key) ? [0, "401 ključ"] : r.used >= LIMIT ? [1, "429 kvota"] : r.path === "/cene" ? [2, "200 keš"]
    : r.path === "/izvoz" ? [3, "200 podaci"] : [3, "404 putanja"];
  /** Isto po src/branches.rs: grana po putanji, a u /izvoz nema kvote. */
  const naive = (r) => r.path === "/cene" ? solve(r)[1] : r.path !== "/izvoz" ? "404 putanja" : KEYS.includes(r.key) ? "200 podaci" : "401 ključ";
  const codes = (list) => list.map((a) => a.slice(0, 3)).join(", ");
  const good = (a) => (a.startsWith("200") ? "found" : "active");

  // Zahtevi su redovi, karike su kolone. Linija u redu pokazuje dokle je zahtev stigao.
  const X0 = 184, SPAN = 552, ROW = (i) => 142 + i * 44;
  const cols = (n, gap) => { const w = (SPAN - (n - 1) * gap) / n; return Array.from({ length: n }, (_, i) => ({ x: X0 + i * (w + gap), y: 50, w, h: 50 })); };
  const lane = (m, i, r, at, stop, answer, pass, now) => {
    m.push(mark.text(`q${i}`, 24, ROW(i) + 5, label(r), { size: 13, cls: at != null && !answer ? "strong" : "" }));
    if (at == null) return;
    let from = 168;
    for (let c = 0; c <= at; c++) {
      const x = stop[c].x + stop[c].w / 2, last = c === at && answer, t = last ? answer : pass, half = diagram.width(t, 13) / 2 + 8;
      m.push(mark.link(`l${i}_${c}`, from, ROW(i), x - half - 2, ROW(i), { arrow: true, state: now ? "active" : "idle" }));
      m.push(token(`t${i}_${c}`, x, ROW(i), t, { state: last ? good(answer) : "seen" }));
      from = x + half + 1;
    }
  };

  // ---------- 0. zadatak ----------
  const WHY = ["ključ nije poznat", "potrošeno je sve", "cenovnik je već spreman", "odgovara sama putanja"];
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Ko odgovara na zahtev", height: 330,
    lead: "Svaki zahtev prolazi iste provere: da li je ključ poznat, da li je potrošena kvota, da li odgovor već stoji u kešu. Prva koja ima šta da kaže završava posao. Novih provera će biti još.",
    article: [
      ["Šta se tačno traži", `
        <p>Zahtev ima tri podatka: putanju, ime vlasnika ključa i broj poziva koje je taj vlasnik danas već potrošio. Pravila važe ovim redom:</p>
        <ol><li>nepoznat ključ dobija <code>401</code>;</li><li>ko je potrošio 100 ili više poziva dobija <code>429</code>;</li><li><code>/cene</code> se vraća iz keša, <code>200</code>;</li><li>sve ostalo traži putanju: <code>/izvoz</code> daje podatke, a nepoznata putanja <code>404</code>.</li></ol>
        <p>Na svaki zahtev odgovara <b>tačno jedno</b> pravilo, i posle njega se ostala ne gledaju.</p>`],
      ["Zašto je redosled deo zahteva", `
        <p>Keš i ključ gledaju različite podatke, pa na prvi pogled mogu bilo kojim redom. Ne mogu. Keš odgovara na osnovu putanje i za ime ne pita, pa ako stoji ispred provere ključa, cenovnik dobija i onaj ko ključ nema. Nijedna od dve provere pri tome nije pogrešna; pogrešan je njihov raspored.</p>`],
      ["Šta raste", `
        <p>Pravila su zajednička za sve putanje. Ako svaka putanja nosi svoj prepis, broj mesta je proizvod: 2 putanje × 3 pravila je 6 mesta, a sa jednom putanjom i jednim pravilom više to je već 3 × 4 = 12. Na svakom od njih pravilo može da se zaboravi, i to se ne vidi dok neko ne pošalje baš takav zahtev.</p>`],
    ],
    frames(input) {
      const f = [{ n: 0, say: `Zahteva je ${input.length}. U svakom piše putanja, vlasnik ključa i broj već potrošenih poziva; dozvoljeno je ${code(LIMIT)}.` }];
      input.forEach((r, i) => { const [c, a] = solve(r); f.push({ n: i + 1, say: [
        `${code(label(r))}: ključ nije na spisku, pa je odgovor ${code(a)}. Kvota i keš se i ne gledaju.`,
        `${code(label(r))}: ključ je u redu, ali je potrošeno ${code(r.used)} od ${code(LIMIT)}. Odgovor je ${code(a)}.`,
        `${code(label(r))}: ključ i kvota su u redu, a cenovnik već stoji u kešu. Podaci se ne traže ponovo.`,
        `${code(label(r))}: nijedna provera nema zamerku, pa odlučuje putanja: ${code(a)}.`][c] }); });
      f.push({ view: "order", say: `Da li redosled provera sme da se promeni? Probni zahtev ${code("/cene bez ključa")} uz redosled „ključ pa keš“ staje na prvoj proveri.` });
      f.push({ view: "order", both: true, say: `Uz obrnut redosled keš odgovara prvi, jer gleda samo putanju. <b>Podatke je dobio neko bez ključa.</b>` });
      f.push({ view: "grid", rows: 2, cols: 3, say: `Druga nevolja je broj mesta. Ako svaka putanja sama zove svoje provere, dve putanje i tri pravila su ${code(6)} mesta.` });
      f.push({ view: "grid", rows: 3, cols: 4, answer: codes(input.map((r) => solve(r)[1])), say: `Jedna nova putanja i jedno novo pravilo („u toku je održavanje“) dižu broj na ${code(12)}. Tražimo oblik u kome se pravilo piše jednom, a redosled čita sa jednog mesta.` });
      return f;
    },
    draw(f, input) {
      const m = [];
      if (f.view === "order") {
        const line = (k, y, a, b, stop, ans, st, note) => {
          const q = { x: 24, y, w: 150, h: 50 }, p = { x: 240, y, w: 120, h: 50 }, r = { x: 420, y, w: 120, h: 50 };
          m.push(...box(`${k}q`, q, "/cene", { lines: ["bez ključa"] }), ...box(`${k}a`, p, a, { state: st }), ...box(`${k}b`, r, b, { state: "dim" }),
            ...wire(`${k}1`, q, p, { state: "active" }), ...wire(`${k}2`, p, r, { state: "ghost" }),
            token(`${k}t`, 300, y + 74, ans, { state: st }), mark.text(`${k}n`, 360, y + 79, note, { size: 13 }));
        };
        m.push(mark.text("h", 24, 32, "redosled: ključ, keš", { cls: "label", size: 14 }));
        line("u", 46, "ključ", "keš", 0, "401 ključ", "active", "staje ovde, kako i treba");
        if (f.both) { m.push(mark.text("h2", 24, 186, "redosled: keš, ključ", { cls: "label", size: 14 })); line("v", 200, "keš", "ključ", 0, "200 keš", "compare", "ključ niko nije proverio"); }
        return m;
      }
      if (f.view === "grid") {
        const rules = ["ključ", "kvota", "keš", "održavanje"], paths = ["/cene", "/izvoz", "/nalozi"];
        m.push(mark.text("h", 24, 32, "mesta na kojima piše neka provera", { cls: "label", size: 14 }));
        for (let r = 0; r < f.rows; r++) {
          const isNew = r === 2;
          m.push(mark.text(`p${r}`, 24, 84 + r * 62, paths[r], { size: 14, cls: "strong" }));
          for (let c = 0; c < f.cols; c++) m.push(mark.cell(`g${r}_${c}`, 120 + c * 130, 56 + r * 62, 118, 44, rules[c], { size: 14, state: isNew || c === 3 ? "compare" : "idle" }));
        }
        m.push(mark.text("sum", 120, 274, `${f.rows} × ${f.cols} = ${f.rows * f.cols} mesta`, { size: 18, cls: "strong" }));
        return m;
      }
      m.push(mark.text("h", 24, 32, "zahtev", { cls: "label", size: 14 }), mark.text("h2", 290, 32, "odgovor", { cls: "label", size: 14 }), mark.text("h3", 440, 32, "razlog", { cls: "label", size: 14 }));
      input.forEach((r, i) => {
        const y = 48 + i * 66, b = { x: 24, y, w: 190, h: 50 }, [c, a] = solve(r), on = i < f.n, now = i === f.n - 1;
        m.push(...box(`r${i}`, b, r.path, { lines: [r.key === "-" ? "bez ključa" : `${r.key}, potrošeno ${r.used}`], state: now ? "active" : on ? "seen" : "idle" }));
        if (on) m.push(mark.link(`w${i}`, 217, y + 25, 274, y + 25, { arrow: true, state: now ? "active" : "idle" }), token(`a${i}`, 332, y + 25, a, { state: good(a) }),
          mark.text(`y${i}`, 440, y + 30, WHY[c], { size: 13 }));
      });
      return m;
    },
  };

  // ---------- 1. grane po putanji ----------
  const G = { "/cene": { x: 330, y: 40, w: 406, h: 78 }, "/izvoz": { x: 330, y: 130, w: 406, h: 78 }, _: { x: 330, y: 220, w: 406, h: 40 } };
  const arm = (r) => (r.path in G ? r.path : "_");
  const IN = { "/cene": ["ključ", "kvota", "keš"], "/izvoz": ["ključ", "", "podaci"] };
  const spot = (p, i) => ({ x: 342 + i * 130, y: G[p].y + 34, w: 122, h: 34 });
  const branches = {
    id: "grane", tab: "1. Bez obrasca", name: "Grane po putanji", file: "branches", title: "Svaka putanja sama zove svoje provere", height: 330,
    time: "O(p)", space: "O(1)",
    lead: "Prirodan početak: <code>match</code> po putanji, pa u svakoj grani provere koje toj putanji trebaju. Provere se prepisuju iz prethodne grane, i jednom se prepiše manje nego što treba.",
    pro: "Sve o jednoj putanji piše na jednom mestu, bez ijednog novog tipa", con: "Isto pravilo stoji u svakoj grani; zaboravljeno pravilo ne daje ni grešku ni upozorenje",
    article: [
      ["Zašto se ovako počinje", `
        <p>Dok postoji samo <code>/cene</code>, ovo je najkraći i najčitljiviji oblik: tri provere, tri <code>return</code>, redosled se vidi odozgo nadole. Putanja <code>/izvoz</code> je dodata kasnije. Ko ju je pisao, znao je da treba ključ, a za kvotu nije mislio, jer ona „već postoji“. Postoji, ali u funkciji <code>prices</code>.</p>`],
      ["Zašto greška ostaje nevidljiva", `
        <p>Nijedan red u <code>export</code> nije pogrešan. Greška je red kojeg <b>nema</b>, a njega ne vidi ni prevodilac, ni čitalac te funkcije, ni test napisan za nju. Primeti se tek kad neko sa potrošenom kvotom preuzme izvoz, dakle kad kvota zatreba.</p>`],
      ["Druga razlika: nepoznata putanja", `
        <p>Grana <code>_</code> vraća <code>404</code> pre bilo kakve provere ključa. Onaj ko nema ključ tako može da ispita koje putanje postoje: nepostojeće daju <code>404</code>, a postojeće <code>401</code>. U lancu ključ dolazi prvi, pa obe daju <code>401</code>. Probaj primer „Nepoznata putanja“.</p>`],
      ["Šta bi bila popravka", `
        <p>Zajedničke provere mogu da se izvuku ispred <code>match</code>-a, i to je dobra izmena: za dva pravila koja važe za sve, ne treba ništa više. Takav niz <code>if</code> naredbi jeste lanac, samo zapisan u jednoj funkciji. Karike imaju smisla kad pravila pišu različiti ljudi, kad svako ima svoja podešavanja, ili kad različiti delovi programa traže različit spisak.</p>`],
      ["Složenost", `
        <p>Najviše p provera po zahtevu, i bez dodatne memorije. Trošak nije u brzini nego u broju mesta: putanje puta pravila.</p>`],
    ],
    frames(input) {
      const f = [{ n: 0, hl: ["match r.path {"], say: "Prvo se bira grana po putanji. Provere su unutra, u svakoj funkciji njen prepis." }], out = [];
      input.forEach((r, i) => {
        const p = arm(r), a = naive(r), [c, want] = solve(r);
        f.push({ n: i, go: i, out: [...out], hl: [p === "_" ? '_ => (404, "putanja"),' : p === "/cene" ? '"/cene" => prices(r),' : '"/izvoz" => export(r),'], say: p === "_" ? `${code(r.path)} nije ni jedna ni druga, pa ide u granu ${code("_")}.` : `${code(label(r))} ide u ${code(p === "/cene" ? "prices" : "export")}.` });
        out.push(a);
        const at = a.startsWith("401") ? 0 : a.startsWith("429") ? 1 : 2;
        f.push({ n: i, go: i, at: p === "_" ? -1 : at, out: [...out], hl: [p === "_" ? '_ => (404, "putanja"),' : p === "/cene" ? ["if !KEYS.contains(&r.key) {", "if r.used >= LIMIT {", '(200, "keš")'][at] : ["if !known {", "", '(200, "podaci")'][at]],
          say: a === want ? `Odgovor je ${code(a)}, kako i treba.` : p === "_" ? `Odgovor je ${code(a)}, a ${code(want.startsWith("401") ? "ključ" : "kvota")} nije ni pogledan. Treba ${code(want)}.`
            : `Ključ je dobar i odmah idu podaci. Potrošeno je ${code(r.used)}, ali <b>ovde kvotu niko ne gleda</b>. Treba ${code(want)}.` });
      });
      const bad = input.filter((r) => solve(r)[1] !== naive(r)).length;
      f.push({ n: input.length, out, end: true, answer: codes(out), hl: ["fn export(r: &Request) -> Response {"], say: bad
        ? `Pogrešnih odgovora: ${code(bad)}. Nijedan napisan red nije loš. Nedostaje red koji je trebalo prepisati, a na to niko ne upozorava.`
        : `Svi odgovori su ovog puta tačni, ali u ${code("export")} kvote i dalje nema. Zahtev ${code("/izvoz marko 100")} bi prošao.` });
      return f;
    },
    draw(f, input) {
      const m = [mark.text("h", 24, 28, "zahtevi", { cls: "label", size: 14 }), mark.text("h2", 330, 28, "match r.path", { cls: "label", size: 14 })];
      const cur = f.go == null ? null : arm(input[f.go]);
      for (const [p, name] of [["/cene", "prices"], ["/izvoz", "export"]]) {
        m.push(mark.cell(`g${p}`, G[p].x, G[p].y, G[p].w, G[p].h, "", { state: cur === p && f.at == null ? "active" : "idle" }), mark.text(`gt${p}`, G[p].x + 12, G[p].y + 22, `${p} => ${name}(r)`, { size: 13, cls: "strong" }));
        IN[p].forEach((t, i) => {
          const b = spot(p, i);
          const lost = p === "/izvoz" && i === 1;
          const here = cur === p && f.at != null, slip = lost && (f.end || (here && f.at === 2 && input[f.go].used >= LIMIT));
          m.push(mark.cell(`c${p}${i}`, b.x, b.y, b.w, b.h, lost ? (slip ? "nema kvote" : "") : t, { size: 13, state: lost ? (slip ? "compare" : "ghost") : here && f.at === i ? (t === "keš" || t === "podaci" ? "found" : "active") : here && i < f.at ? "seen" : "idle" }));
        });
      }
      m.push(...box("g_", G._, "_ => 404", { size: 13, state: cur === "_" ? "active" : "idle" }));
      input.forEach((r, i) => {
        const b = { x: 24, y: 40 + i * 57, w: 170, h: 46 };
        m.push(...box(`r${i}`, b, r.path, { size: 13, lines: [r.key === "-" ? "bez ključa" : `${r.key}, potrošeno ${r.used}`], state: f.go === i ? "active" : i < f.n ? "seen" : "idle" }));
        if (f.go === i) { const g = G[cur]; m.push(mark.link("go", 197, b.y + 23, g.x - 3, g.y + g.h / 2, { arrow: true, state: "active" })); }
      });
      m.push(mark.text("ol", 24, 296, "odgovori", { cls: "label", size: 14 }));
      (f.out ?? []).forEach((a, i) => {
        const want = solve(input[i])[1], x = 160 + i * 150;
        m.push(token(`o${i}`, x, 291, a, { state: a === want ? good(a) : "compare" }));
        if (a !== want) m.push(mark.text(`ow${i}`, x, 324, `treba ${want.slice(0, 3)}`, { anchor: "middle", size: 13, cls: "strong" }));
      });
      return m;
    },
  };

  // ---------- 2. karike ----------
  const LINKS = ["Auth", "Quota", "Cache", "Routes"], DOES = ["zna ključeve", "zna granicu", "zna spremno", "zna putanje"];
  const PASS = ["let next = self.next.as_ref();", "return self.next.handle(r);", "false => self.next.handle(r),"];
  const STOP = ['return (401, "ključ");', '(429, "kvota")', 'true => (200, "keš"),'];
  const handlers = {
    id: "karike", tab: "2. Chain of Responsibility", name: "Karike sa „sledećim“", file: "handlers", title: "Svaka provera je karika koja drži sledeću", height: 330,
    time: "O(k)", space: "O(k)",
    lead: "Karika ima dva izbora: da odgovori, ili da zahtev preda sledećoj. Ne zna ko je sledeći, ni koliko ih ima. Onaj ko šalje zahtev drži samo prvu.",
    pro: "Karika može da radi i posle sledeće (meri, menja odgovor); lanac bez kraja ne može da se sastavi", con: "Karika koja zaboravi da prosledi tiho prekida lanac; sastavljanje ide unazad",
    article: [
      ["Ideja", `
        <p>Svako pravilo postaje zaseban tip iza <code>trait Handler</code>, i svako nosi samo svoja podešavanja: <code>Auth</code> spisak ključeva, <code>Quota</code> granicu, <code>Cache</code> spremne putanje. Zajedničko im je jedino polje <code>next</code>.</p>
        <p>Posledica je da <code>/izvoz</code> više <b>nema gde</b> da zaboravi kvotu. Do putanje se stiže tek pošto su sve prethodne karike propustile zahtev.</p>`],
      ["Zašto je odgovor uvek tačno jedan", `
        <p>Karika ili vrati svoj odgovor, ili vrati ono što je vratila sledeća. Poslednja, <code>Routes</code>, nema sledeću i uvek odgovori. Zato lanac od k karika, gledano od kraja, uvek vraća tačno jedan odgovor, i to prve karike koja nije prosledila.</p>`],
      ["Zamke", `
        <ul><li><b>Zaboravljeno prosleđivanje.</b> Karika koja u nekoj grani vrati svoj odgovor umesto <code>self.next.handle(r)</code> prekida lanac za sve iza sebe. U jezicima gde metoda ne mora ništa da vrati to prolazi bez glasa; u Rustu svaka grana mora da vrati <code>Response</code>, pa je greška bar vidljiva u kodu.</li>
        <li><b>Zahtev koji niko ne uzme.</b> Uz <code>next: Option&lt;Box&lt;dyn Handler&gt;&gt;</code>, kako se obično prevodi primer iz knjige, svaka karika mora da smisli šta radi kad sledeće nema. Ovde <code>next</code> nije <code>Option</code>, a kraj lanca je tip bez tog polja. Nedovršen lanac se ne prevodi.</li>
        <li><b>Redosled.</b> <code>Cache</code> ispred <code>Auth</code> odaje podatke. Tip karike to ne sprečava; test u <code>lib.rs</code> pokazuje baš taj slučaj.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Lanac je povezana lista u kojoj svaki čvor ima drugi tip, pa između njih mora da stoji <code>Box&lt;dyn Handler&gt;</code>. Karika poseduje sledeću, i zato se gradi od kraja: <code>Routes</code> mora da postoji pre nego što uđe u <code>Cache</code>.</p>
        <p>Mogao bi i generički oblik, <code>Auth&lt;Quota&lt;Cache&lt;Routes&gt;&gt;&gt;</code>, bez ijedne kutije. Tada je ceo lanac jedan tip, pa se ne može birati tokom rada.</p>`],
      ["Složenost", `
        <p>Za k karika najviše k poziva po zahtevu. Pozivi su ugnežđeni, pa i stek raste do dubine na kojoj je neko odgovorio.</p>`],
    ],
    frames(input) {
      const f = [["Routes", "next: Box::new(Routes),", "Kreće se od kraja. Routes nema sledeću kariku i na svaki zahtev ima odgovor."], ["Cache", "next: Box::new(cache),", "Cache dobija gotov Routes i ide u Quota kao njena sledeća karika."], ["Quota", "next: Box::new(quota),", "Quota sa svime iza sebe postaje sledeća karika za Auth."], ["Auth", "pub fn chain() -> Box<dyn Handler> {", "Auth je na početku. Klijent dobija samo nju, kao Box<dyn Handler>, i ne zna da iza nje ima još karika."]]
        .map(([n, hl, t], i) => ({ built: i + 1, hl: [hl], say: t.replace(/\b(Routes|Cache|Quota|Auth|Box<dyn Handler>)/g, (x) => code(x)) }));
      const told = new Set();
      input.forEach((r, i) => { const [at, a] = solve(r); for (let c = 0; c <= at; c++) {
        const first = !told.has(c) ; if (c < at) told.add(c);
        f.push({ built: 4, r: i, c, hl: [c < at ? PASS[c] : c === 3 ? (a.startsWith("404") ? '_ => (404, "putanja"),' : '"/cene" | "/izvoz" => (200, "podaci"),') : STOP[c]],
          say: c < at ? [`${code(label(r))}: ključ je poznat. ${first ? `${code("Auth")} nema odgovor i predaje zahtev karici u polju ${code("next")}, koja god da je.` : "Ide dalje."}`, `Potrošeno je ${code(r.used)}, manje od ${code(LIMIT)}.${first ? ` ${code("Quota")} propušta, a ne zna da je iza nje keš.` : ""}`, `${code(r.path)} nije u kešu, pa odlučuje poslednja karika.`][c]
            : at === 3 ? `${code("Routes")} odgovara ${code(a)}. Odgovor se istim putem vraća kroz sve karike do klijenta.`
              : `${code(LINKS[c])} odgovara ${code(a)} i ne zove ${code("next")}. ${["Kvota, keš i putanje nisu ni saznali za zahtev.", r.path === "/izvoz" ? "Baš ovaj zahtev su grane propustile." : "Keš se i ne pita.", "Do podataka se nije ni stiglo."][c]}` });
      } });
      const asked = input.reduce((s, r) => s + solve(r)[0] + 1, 0);
      f.push({ built: 4, r: input.length, asked, answer: codes(input.map((r) => solve(r)[1])), hl: ["pub trait Handler {"], say: `Svi zahtevi imaju odgovor. Pitano je karika: ${code(asked)}, a ne ${code(input.length * 4)}, jer svaka linija staje kod prve koja ima šta da kaže.` });
      return f;
    },
    draw(f, input) {
      const h = cols(4, 28), m = [mark.text("k", 24, 80, "klijent", { size: 14, cls: "strong" })];
      h.forEach((b, i) => {
        if (i < 4 - f.built) return;
        const [at] = f.r != null && f.r < input.length ? solve(input[f.r]) : [];
        m.push(...box(`h${i}`, b, LINKS[i], { lines: [DOES[i]], state: f.r == null ? (i === 4 - f.built ? "active" : "seen") : f.c === i ? (i === at ? "found" : "active") : "idle" }));
        if (i < 3) m.push(...wire(`n${i}`, b, h[i + 1], { state: f.c === i && i < at ? "active" : "idle" }));
      });
      if (f.built === 4) m.push(mark.link("kw", 92, 75, X0 - 3, 75, { arrow: true, state: f.r === undefined ? "active" : "idle" }), mark.text("nx", 24, 32, "strelica između karika je polje next", { cls: "label", size: 14 }));
      else m.push(mark.text("nx", 24, 32, `sastavljanje od kraja, karika: ${f.built}`, { cls: "label", size: 14 }));
      input.forEach((r, i) => { const [at, a] = solve(r); lane(m, i, r, f.r == null || i > f.r ? null : i < f.r ? at : f.c, h, i < (f.r ?? -1) || f.c === at ? a : null, "dalje", i === f.r); });
      if (f.asked) m.push(mark.text("as", 24, 318, `pitano karika: ${f.asked} od ${input.length * 4}`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. niz funkcija ----------
  const ASK = ['(!known).then_some((401, "ključ"))', '(r.used >= limit).then_some((429, "kvota"))', 'ready.then_some((200, "keš"))', 'found.then_some((200, "podaci"))'];
  const FN = ["auth", "quota", "cache", "routes"];
  const links = {
    id: "funkcije", tab: "3. Niz funkcija", name: "Niz funkcija", file: "links", title: "Karika vraća Option, a petlja traži prvi Some", height: 330,
    time: "O(k)", space: "O(k)", best: true,
    lead: "Ako karika samo odgovara ili odustaje, ne mora da zna za sledeću. Dovoljno je da kaže <code>None</code>, a <code>find_map</code> pita redom.",
    pro: "Redosled se čita iz niza odozgo nadole; karika se testira sama; prosleđivanje ne može da se zaboravi", con: "Karika ne vidi odgovor onih iza sebe, pa ne može da ga meri ni menja",
    article: [
      ["Šta je uprošćeno", `
        <p>U prethodnom rešenju svaka karika radi dve stvari: svoju proveru i prosleđivanje. Prosleđivanje je u svima isto. Ovde ga radi jedna petlja, a karici ostaje samo provera. Odgovor je <code>Some</code>, a „nije moje“ je <code>None</code>.</p>`],
      ["Zašto je rezultat isti", `
        <p><code>find_map</code> zove funkcije redom i staje na prvom <code>Some</code>. To je tačno pravilo lanca: odgovor daje prva karika koja nije prosledila. Test u <code>lib.rs</code> poredi oba rešenja na svim kombinacijama putanje, ključa i potrošnje, a drugi test broji pozive i potvrđuje da se karike iza odgovora ne zovu.</p>`],
      ["Kraj lanca", `
        <p>Kad svi kažu <code>None</code>, <code>find_map</code> vrati <code>None</code>, i tip te primora da odlučiš šta dalje. Ovde <code>unwrap_or</code> daje <code>404</code>. Zato i <code>routes</code> za nepoznatu putanju mirno vraća <code>None</code>, a i prazan niz ima ishod.</p>`],
      ["Gde prestaje da važi", `
        <p>Karika koja treba nešto da uradi <b>posle</b> ostalih ne može ovako: da izmeri trajanje, da u svaki odgovor upiše zaglavlje, da ponovi neuspeo zahtev. Ona mora da drži poziv sledeće u ruci, a to je drugo rešenje.</p>`],
      ["Detalji u Rustu", `
        <p><code>bool::then_some(x)</code> daje <code>Some(x)</code> ili <code>None</code>, pa je cela karika jedan izraz. Vrednost se izračuna uvek, i kad je uslov netačan; ako je skupa, ide <code>then(|| …)</code>.</p>
        <p><code>Box&lt;dyn Fn&gt;</code> je potreban jer svako zatvorenje ima svoj tip i nosi svoja podešavanja (<code>move</code>). Da karike nemaju podešavanja, dovoljan bi bio niz <code>[fn(&amp;Request) -&gt; Option&lt;Response&gt;; 4]</code>, bez alokacija. Za dve ili tri stalne karike može i bez niza: <code>auth(r).or_else(|| quota(r)).or_else(|| cache(r))</code>.</p>`],
      ["Složenost", `
        <p>Za k karika najviše k poziva po zahtevu. Pozivi idu jedan za drugim, a ne jedan u drugom, pa stek ne raste.</p>`],
    ],
    frames(input) {
      const f = [{ hl: ["pub fn links() -> Vec<Link> {"], say: `Lanac je običan niz. Redosled je redosled elemenata: ${FN.map(code).join(", ")}. Između karika nema nikakve veze.` },
        { r: -1, hl: [".find_map(|link| link(r))"], say: `${code("find_map")} zove karike redom i staje na prvoj koja vrati ${code("Some")}. Prosleđivanje je samo ovde, na jednom mestu.` }];
      input.forEach((r, i) => { const [at, a] = solve(r); for (let c = 0; c <= at; c++) {
        const lost = a.startsWith("404") && c === 3;
        f.push({ r: i, c, hl: lost ? [ASK[3], '.unwrap_or((404, "putanja"))'] : [ASK[c]], say: c < at ? `${code(`${FN[c]}(${label(r)})`)} vraća ${code("None")}${i ? "." : ": nije njeno, petlja pita sledeću."}`
          : lost ? `I ${code("routes")} kaže ${code("None")}. Niz je potrošen, pa odgovor daje ${code("unwrap_or")}: ${code(a)}.` : `${code(FN[c])} vraća ${code(`Some(${a})`)}. Petlja staje${c < 3 ? ", ostale se ne zovu" : ""}.` });
      } });
      const answer = codes(input.map((r) => solve(r)[1]));
      f.push({ r: input.length, answer, hl: ["pub fn handle(links: &[Link], r: &Request) -> Response {"], say: "Isti odgovori kao kod karika sa poljem <code>next</code>, a nijedna funkcija ne pominje drugu." });
      f.push({ r: input.length, extra: true, answer, hl: ['auth(vec!["ana", "marko"]),'], say: `Novo pravilo „održavanje“ je jedna funkcija i jedan red u nizu, na mestu koje treba. Ovim zahtevima ono kaže ${code("None")}, pa se njihovi odgovori ne menjaju.` });
      return f;
    },
    draw(f, input) {
      const n = f.extra ? 5 : 4, h = cols(n, 10), order = f.extra ? ["auth", "maint", "quota", "cache", "routes"] : FN, map = f.extra ? [0, 2, 3, 4] : [0, 1, 2, 3];
      const m = [mark.text("nx", X0 - 8, 28, "links: Vec<Link>", { cls: "label", size: 14 }), mark.cell("vec", X0 - 8, 40, SPAN + 16, 70, "", { state: "idle" })];
      order.forEach((name, i) => {
        const at = f.r >= 0 && f.r < input.length ? solve(input[f.r])[0] : null, on = f.c != null && i === f.c;
        m.push(...box(`h${name}`, h[i], name, { lines: name === "maint" ? ["održavanje"] : [`[${i}]`], state: name === "maint" ? "active" : on ? (i === at ? "found" : "active") : "idle" }));
      });
      if (f.r != null) m.push(...box("loop", { x: 24, y: 50, w: 110, h: 50 }, "find_map", { lines: ["redom"], state: f.r === -1 ? "active" : "idle" }), mark.link("lw", 137, 75, X0 - 11, 75, { arrow: true, state: "active" }));
      input.forEach((r, i) => {
        const [at, a] = solve(r), done = i < (f.r ?? -1), show = f.r == null || i > f.r ? null : done ? at : f.c;
        lane(m, i, r, show == null ? null : done && f.extra ? map[at] : show, h, done || f.c === at ? a : null, "None", i === f.r);
      });
      return m;
    },
  };

  // ---------- poređenje ----------
  const compare = {
    nLabel: "", layouts: [],
    verdictTitle: "Izabrano: niz funkcija",
    verdict: () => `<p>Grane otpadaju jer pravilo mora da se prepiše u svaku putanju, i u <code>/izvoz</code> nije prepisana kvota. Karike i niz funkcija daju iste odgovore. Pošto svako pravilo ovde samo odgovara ili odustaje, niz je kraći, redosled se čita odozgo nadole, i nema prosleđivanja koje može da se zaboravi.</p>
      <ul><li><b>Gde izabrano gubi:</b> čim neka karika treba da radi i <i>posle</i> ostalih (meri trajanje, dopiše zaglavlje, ponovi zahtev), <code>find_map</code> ne pomaže. Tada uzmi karike sa poljem <code>next</code>.</li>
      <li><b>Kad ne treba nijedno:</b> dva pravila koja važe uvek i za sve su dve <code>if</code> naredbe na početku funkcije.</li>
      <li><b>Brzina nije merena.</b> Sva tri rade najviše nekoliko poređenja po zahtevu.</li></ul>`,
    article: [
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>grane</th><th>karike</th><th>niz funkcija</th></tr></thead><tbody>
        <tr><td>novo pravilo u sredini</td><td>red u svakoj funkciji</td><td>nov tip, i dve izmene u <code>chain</code></td><td>nova funkcija i red u nizu</td></tr>
        <tr><td>nova putanja</td><td>nova funkcija sa prepisanim proverama</td><td>samo <code>Routes</code></td><td>samo <code>routes</code></td></tr>
        <tr><td>drugi redosled pravila</td><td>izmena u svakoj funkciji</td><td>preslagivanje u <code>chain</code></td><td>zamena redova u nizu</td></tr>
        <tr><td>drugi spisak pravila za probno okruženje</td><td>zastavica kroz sve grane</td><td>još jedna funkcija kao <code>chain</code></td><td>još jedan niz</td></tr>
        <tr><td>izmeri trajanje celog zahteva</td><td>oko <code>handle</code></td><td>još jedna karika na početku</td><td>ne može kao karika; oko <code>handle</code></td></tr>
        <tr><td>ispis: koja pravila su uključena</td><td>čitanje koda</td><td>nova metoda u <code>Handler</code></td><td>uz funkciju u niz dodati i ime</td></tr></tbody></table>`],
      ["Gde se ovo sreće", `
        <p>U standardnoj biblioteci najkraći lanac je <code>Option::or_else</code>: <code>iz_argumenta().or_else(iz_okoline).or_else(iz_fajla)</code> uzima prvo podešavanje koje postoji, a sledeći izvor pita samo ako prethodni nema ništa. Duži, dinamičan oblik je <code>Iterator::find_map</code>.</p>
        <p>Veb okviri koriste oblik sa „sledećim“. U paketu <code>axum</code>, međusloj napravljen sa <code>middleware::from_fn</code> dobija zahtev i vrednost tipa <code>Next</code>; ili vrati svoj odgovor, ili pozove <code>next.run(request).await</code>. Tamo je taj oblik neophodan, jer međusloj sme da menja i odgovor na povratku.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Sledeća karika kao <code>Option</code>.</b> Najbliže knjizi, ali svaka karika onda mora da obradi i slučaj kad sledeće nema.</li>
        <li><b>Generički lanac</b> <code>Auth&lt;Quota&lt;…&gt;&gt;</code>. Ista ideja bez kutija, uz lanac poznat pri prevođenju.</li>
        <li><b>Provere izvučene ispred <code>match</code>-a.</b> Dobra popravka prvog rešenja; opisana je tamo.</li></ul>`],
    ],
  };

  // ---------- figure za tab „Dublje“ ----------
  const S = { client: { x: 20, y: 30, w: 130, h: 54 }, trait: { x: 300, y: 30, w: 200, h: 54 }, link: { x: 180, y: 170, w: 200, h: 72 }, last: { x: 470, y: 170, w: 170, h: 72 } };
  const structure = {
    label: "Uloge u obrascu Chain of Responsibility", height: 268,
    frames: () => [
      { on: ["client", "trait"], w: "c", say: "<b>Klijent</b> drži jedan <code>Handler</code>, prvi u lancu, i od njega dobija odgovor. Ko je stvarno odgovorio ne vidi." },
      { on: ["link", "trait"], w: "l", say: "<b>ConcreteHandler</b> implementira <code>Handler</code> i nosi svoja podešavanja. Isprekidana strelica znači „implementira“." },
      { on: ["link", "trait"], w: "n", say: "Ključna veza: karika <b>drži</b> sledeću u polju <code>next</code>, i to kao <code>Handler</code>, a ne po imenu. Zato se svaka može umetnuti ispred svake." },
      { on: ["last", "trait"], w: "e", say: "Poslednja karika je <code>Handler</code> bez polja <code>next</code>. Pošto drugačije ne može da se završi, svaki lanac ima kraj koji odgovara." },
    ],
    draw(f) {
      const st = (k) => (f.on.includes(k) ? "active" : "idle"), w = (k, d) => (f.w === k ? "active" : d), bottom = S.trait.y + S.trait.h + 3;
      return [
        ...box("client", S.client, "klijent", { state: st("client") }), ...box("trait", S.trait, "trait Handler", { lines: ["handle(&Request)"], state: st("trait") }),
        ...box("link", S.link, "Auth", { lines: ["keys, next", "Quota, Cache isto"], state: st("link") }), ...box("last", S.last, "Routes", { lines: ["bez polja next", "kraj lanca"], state: st("last") }),
        ...wire("c", S.client, S.trait, { state: w("c", "idle") }),
        mark.link("l", 345, 168, 345, bottom, { arrow: true, state: w("l", "ghost") }),
        mark.link("e", 485, 168, 485, bottom, { arrow: true, state: w("e", "ghost") }),
        mark.link("n1", 220, 168, 220, 122, { state: w("n", "idle") }), mark.link("n2", 220, 122, 315, 122, { state: w("n", "idle") }), mark.link("n3", 315, 122, 315, bottom, { arrow: true, state: w("n", "idle") }),
        mark.text("nn", 178, 148, "next", { size: 13, cls: "strong" }),
      ];
    },
  };
  const A = { x: 24, y: 60, w: 120, h: 60 }, B = { x: 290, y: 60, w: 160, h: 60 }, C = { x: 590, y: 60, w: 146, h: 60 };
  const choices = {
    label: "Šta karika sme da uradi sa zahtevom", height: 196,
    frames: () => [
      { name: "Auth", does: "odgovori sama", fwd: false, back: "401", calls: "sledeća se ne zove", say: "Karika <b>odgovori</b> i time završi posao. Sledeća ne sazna da je zahtev postojao." },
      { name: "Auth", does: "prosledi", fwd: "isti zahtev", back: "isti odgovor", calls: "niz funkcija ume i ovo", say: "Karika <b>prosledi</b> zahtev, i odgovor samo vrati. Prva dva slučaja su sve što niz funkcija i <code>find_map</code> umeju." },
      { name: "Header", does: "prosledi izmenjeno", fwd: "+ jezik", back: "isti odgovor", calls: "samo sa poljem next", say: "Karika može da prosledi <b>dopunjen</b> zahtev, na primer sa podešenim jezikom korisnika." },
      { name: "Timer", does: "meri oko poziva", fwd: "isti zahtev", back: "+ trajanje", calls: "samo sa poljem next", say: "Može i da sačeka odgovor sledećih i <b>dopuni ga</b>. Za to mora da drži njihov poziv u ruci, pa joj treba polje <code>next</code>. Ovde je lanac već vrlo blizu dekoratoru." },
    ],
    draw(f) {
      const m = [...box("a", A, "klijent"), ...box("b", B, f.name, { lines: [f.does], state: "active" }), ...box("c", C, "sledeća", { state: f.fwd ? "seen" : "ghost" }),
        ...wire("ab", A, B, { state: "active", shift: -14 }), ...wire("ba", B, A, { state: "active", shift: -14 }),
        mark.text("bk", 217, 138, f.back, { anchor: "middle", size: 12 }), mark.text("cl", B.x + 80, 176, f.calls, { anchor: "middle", size: 14, cls: "strong" })];
      if (f.fwd) m.push(...wire("bc", B, C, { state: "active", shift: -14 }), ...wire("cb", C, B, { state: "active", shift: -14 }), mark.text("fw", 520, 50, f.fwd, { anchor: "middle", size: 12 }));
      return m;
    },
  };

  LC.start({
    title: "Chain of Responsibility", group: "Behavioral", home: "patterns/index.html", strict: true,
    summary: "Zahtev ide od karike do karike dok neko ne odgovori; pošiljalac ne zna ko će to biti.",
    input: {
      fields: [{ id: "list", label: "zahtevi (putanja ključ potrošeno)", size: 58 }],
      presets: [
        { label: "Po jedan za svaku kariku", values: { list: "/cene - 0; /izvoz marko 100; /cene ana 7; /izvoz ana 7" } },
        { label: "Nepoznata putanja", values: { list: "/tajna - 0; /tajna ana 5" } },
        { label: "Tačno na granici", values: { list: "/izvoz ana 99; /izvoz ana 100; /cene marko 100" } },
        { label: "Samo keš", values: { list: "/cene ana 0; /cene marko 99" } },
      ],
      parse({ list }) {
        const out = list.split(";").map((s) => s.trim()).filter(Boolean).map((s) => {
          const m = /^(\/[a-z]{1,6}) ([a-z]{1,6}|-) (\d{1,3})$/.exec(s.replace(/\s+/g, " "));
          if (!m) throw new Error(`„${s}“: piši putanja ključ potrošeno, na primer /cene ana 7. Bez ključa je crtica.`);
          return { path: m[1], key: m[2], used: Number(m[3]) };
        });
        if (!out.length || out.length > 4) throw new Error("Za prikaz od jednog do četiri zahteva, razdvojena znakom ;");
        return out;
      },
      random: (rnd) => { const of = (a) => a[Math.floor(rnd() * a.length)]; return Array.from({ length: 1 + Math.floor(rnd() * 4) }, () => ({ path: of(["/cene", "/izvoz", "/drugo"]), key: of(["ana", "marko", "-", "pera"]), used: of([0, 50, 99, 100, 999]) })); },
      // Grane se proveravaju po svom pravilu: putanja pre svega, a u /izvoz nema kvote.
      valid(input, answer, scene) {
        const bad = scene.id === "grane";
        return answer === input.map(({ path, key, used }) => {
          const known = path === "/cene" || path === "/izvoz";
          if (bad && !known) return 404;
          if (key !== "ana" && key !== "marko") return 401;
          if (used > 99 && !(bad && path === "/izvoz")) return 429;
          return known ? 200 : 404;
        }).join(", ");
      },
    },
    scenes: [task, branches, handlers, links],
    compare,
    deep: {
      title: "Chain of Responsibility, dublje",
      figures: { "Struktura": structure, "Rešenje": choices },
      article: [
        ["Problem", `
          <p>Zahtev stiže na jedno mesto, a na njega može da odgovori više delova programa. Koji će to biti zavisi od samog zahteva: zbog ključa ga odbija jedan, zbog kvote drugi, a podatke daje treći. Pošiljalac to unapred ne zna, i ne bi trebalo da zna.</p>
          <p>Ako pošiljalac ipak bira, u njega se useli znanje o svim pravilima i njihovom redosledu. Ako ga svako odredište bira za sebe, isto znanje se prepiše na više mesta i počne da se razilazi.</p>`],
        ["Rešenje", `
          <p>Pravila poređaj u niz kroz koji zahtev putuje. Svako odlučuje samo o sebi: odgovaram, ili nije moje. Prvi odgovor je konačan. Spisak pravila i njihov redosled su podatak na jednom mestu, a ne raspored <code>if</code> naredbi po programu.</p>
          <p>Koliko slobode karika ima zavisi od toga da li drži sledeću. Slika pokazuje četiri mogućnosti i koja od njih traži polje <code>next</code>.</p>`],
        ["Analogija", `
          <p>Poziv korisničkoj podršci. Prvi se javlja automat i rešava pitanja o radnom vremenu. Ako ne ume, prebacuje na operatera, a ovaj na tehničara. Zove se uvek isti broj, i kvar može da prijavi i neko ko ne zna da tehničar postoji. Poznata je i mana: ako te svi samo prebacuju, na kraju pričaš sa praznom linijom. Zato poslednji mora da odgovori.</p>`],
        ["Struktura", `
          <ul><li><b>Handler</b>: <code>trait Handler</code> sa jednom metodom.</li>
          <li><b>ConcreteHandler</b>: <code>Auth</code>, <code>Quota</code>, <code>Cache</code>. Svaka ima svoja podešavanja i polje <code>next</code>.</li>
          <li><b>Kraj lanca</b>: <code>Routes</code>. Knjiga mu ne daje posebno ime, ali vredi da bude poseban tip.</li>
          <li><b>Klijent</b>: drži prvu kariku. Sastavljanje radi <code>chain</code>, na jednom mestu.</li></ul>
          <p>U trećem rešenju <code>Handler</code> je tip funkcije <code>Link</code>, a polje <code>next</code> je zamenio niz.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Više pravila može da odgovori, odgovara samo jedno, a redosled je bitan.</li>
          <li>Spisak pravila nije isti svuda: proba, proizvodnja i interni pristup traže različite provere.</li>
          <li>Pravila dodaju i drugi delovi programa, a ne smeju da diraju postojeća.</li></ul>
          <p>Ne primenjuje se kad se iz zahteva odmah vidi ko odgovara. Tada je <code>match</code> po putanji ili mapa kraća i odmah pokazuje ko je nadležan. Zato i <code>Routes</code> unutra koristi <code>match</code>, a ne novi lanac.</p>`],
        ["Kako se implementira", `
          <ol><li>Pitaj se da li ijedna karika radi nešto posle ostalih. Ako ne, uzmi funkciju koja vraća <code>Option</code> i <code>find_map</code>.</li>
          <li>Ako da, napravi trait sa jednom metodom i kariku sa poljem <code>next: Box&lt;dyn Handler&gt;</code>.</li>
          <li>Kraj lanca napravi kao poseban tip bez <code>next</code>, umesto <code>Option</code> u svakoj karici.</li>
          <li>Podešavanja daj karici pri pravljenju, a ne kroz zahtev.</li>
          <li>Sastavi lanac u jednoj funkciji, i tu komentarom zapiši zašto je redosled takav.</li>
          <li>Testiraj svaku kariku samu, pa zatim <b>redosled</b>: zahtev na koji dve karike žele da odgovore, kao <code>/cene</code> bez ključa.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> kvota piše jednom i važi i za putanju koja se doda sutra.</li>
          <li><b>Za:</b> novo pravilo ulazi na tačno određeno mesto, bez izmene suseda.</li>
          <li><b>Protiv:</b> iz koda se ne vidi ko je odgovorio. Zato ovde odgovor uz broj nosi i razlog.</li>
          <li><b>Protiv:</b> pravilo važi za sve putanje. Izuzetak („<code>/zdravlje</code> ne troši kvotu“) mora u samu kariku ili u poseban lanac.</li>
          <li><b>Protiv:</b> karike počnu da zavise jedna od druge, kao keš od ključa, a ta zavisnost postoji samo u redosledu.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../decorator/index.html"><b>Decorator</b></a> ima isti oblik, objekat koji drži sledeći. Tamo svaki sloj po pravilu zove unutrašnji i doda svoje, a ovde karika sme da odgovori umesto ostalih.</li>
          <li><a href="../command/index.html"><b>Command</b></a> se dopunjuje sa lancem: zahtev kao vrednost može da se pusti kroz niz karika i sačuva.</li>
          <li><a href="../mediator/index.html"><b>Mediator</b></a> i <a href="../observer/index.html"><b>Observer</b></a> takođe rastavljaju pošiljaoca od primaoca. Posmatrači poruku dobiju svi, a u lancu je dobija jedan po jedan, dok neko ne odgovori.</li>
          <li><a href="../composite/index.html"><b>Composite</b></a> daje gotov lanac: događaj u stablu prozora ide od deteta ka roditelju dok ga neko ne obradi.</li></ul>`],
        ["Više na refactoring.guru", `
          <p>Isti obrazac sa ilustracijama i primerima u drugim jezicima: <a href="https://refactoring.guru/design-patterns/chain-of-responsibility" target="_blank" rel="noopener">Chain of Responsibility</a>.</p>`],
      ],
    },
  });
})();
