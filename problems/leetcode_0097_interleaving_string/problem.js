// Interleaving String: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W, esc } = LC;
  const C = W / 2, MAX = 6, P = 42, TOP = 138;
  const code = (t) => `<code>${t}</code>`;
  const q = (t) => (t === "" ? "prazna reč" : code(esc(t)));
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const at = (i, j) => `(${i}, ${j})`;
  const yes = (v) => (v ? "da" : "ne");
  const LEN = "if s1.len() + s2.len() != s3.len() {";

  /** reach[i][j]: može li početak treće reči od i + j slova da se složi. */
  function reachable({ a, b, c }) {
    const r = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(false));
    for (let i = 0; i <= a.length; i++) for (let j = 0; j <= b.length; j++)
      r[i][j] = (!i && !j) || (i > 0 && r[i - 1][j] && a[i - 1] === c[i + j - 1]) || (j > 0 && r[i][j - 1] && b[j - 1] === c[i + j - 1]);
    return r;
  }
  /** Jedno preplitanje, kao niz polja od ugla do ugla. */
  function pathTo(v) {
    const r = reachable(v), out = [];
    let i = v.a.length, j = v.b.length;
    if (!r[i][j]) return null;
    while (i || j) { out.unshift([i, j]); if (i && r[i - 1][j] && v.a[i - 1] === v.c[i + j - 1]) i--; else j--; }
    return [[0, 0], ...out];
  }
  const wrongLength = ({ a, b, c }) => a.length + b.length !== c.length;
  const lengthFrame = (v, extra = {}) => ({ bad: true, answer: false, hl: [LEN], say: `${v.a.length} + ${v.b.length} slova nije ${v.c.length}. Svako slovo mora da se upotrebi tačno jednom, pa je odgovor <b>ne</b> bez ijednog poređenja.`, ...extra });

  // ---------- zajedničko crtanje ----------
  const word = (key, w, y, size, look, x0) => [...w].map((ch, k) => mark.cell(key + k, (x0 ?? C - (w.length * size) / 2) + k * size, y, size - 4, size - 4, ch, { size: 17, ...look(k) }));
  /** Treća reč u vrhu; `k` je slovo na redu. */
  const target = (v, k, o = {}) => [mark.text("ct", o.x ?? C, 24, "treća reč", { anchor: "middle", cls: "label", size: 13 }), ...word("c", v.c, 34, 36, (i) => ({ state: o.ok ? "found" : o.bad ? "compare" : i === k ? "active" : i < k ? "seen" : "idle" }), o.x ? o.x - v.c.length * 18 : undefined)];
  /** Tabela (m + 1) × (n + 1): red je broj slova prve reči, kolona druge. */
  function grid(v, look, x = C - ((v.b.length + 1) * 42) / 2, P = 42) {
    const out = [], S = P - 5;
    [...v.b].forEach((ch, j) => out.push(mark.text("b" + j, x + (j + 1) * P + S / 2, TOP - 12, ch, { anchor: "middle", size: 18 })));
    [...v.a].forEach((ch, i) => out.push(mark.text("a" + i, x - 14, TOP + (i + 1) * P + S / 2 + 6, ch, { anchor: "middle", size: 18 })));
    for (let i = 0; i <= v.a.length; i++) for (let j = 0; j <= v.b.length; j++) {
      const { text = "", state = "ghost" } = look(i, j) ?? {};
      out.push(mark.cell(`g${i}_${j}`, x + j * P, TOP + i * P, S, S, text, { state, size: P > 30 ? 15 : 13 }));
    }
    return out;
  }
  const HEIGHT = TOP + (MAX + 1) * P + 12;
  const counter = (t) => mark.text("count", 172, TOP - 12, t, { cls: "label", size: 13 });

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve reči upletene u jednu", height: 330,
    lead: "Može li treća reč da nastane tako što se slova prve dve pomešaju, a da slova svake od njih zadrže svoj redosled?",
    frames(v) {
      const { a, b, c } = v, f = [{ k: 0, src: [], say: `Prve dve reči su ${q(a)} i ${q(b)}, a treća ${q(c)}. Sva slova prve dve moraju da se potroše, i nijedno ne sme da preskoči ono ispred sebe u svojoj reči.` }];
      if (wrongLength(v)) return [...f, { ...lengthFrame(v), hl: undefined, src: [] }];
      const path = pathTo(v);
      let i = 0, j = 0, k = 0;
      const greedy = [];
      while (k < c.length) { if (a[i] === c[k]) { i++; greedy.push(1); } else if (b[j] === c[k]) { j++; greedy.push(2); } else break; k++; }
      if (k < c.length) f.push({ src: [...greedy], i, j, k, stuck: true, say: `Najjednostavnija ideja: uzimaj iz prve reči kad god može, inače iz druge. Posle ${k} ${plural(k, "slova", "slova", "slova")} je na redu ${code(c[k])}, a ${i < a.length ? `prva nudi ${code(a[i])}` : "prva je potrošena"} i ${j < b.length ? `druga ${code(b[j])}` : "druga je potrošena"}. <b>Zapelo je</b>${path ? ", mada rešenje postoji. Negde ranije je isto slovo trebalo uzeti iz druge reči." : ". To još ne znači da rešenja nema, jer je izbor mogao da bude drugačiji."}` });
      if (!path) return [...f, { src: [], k: 0, bad: true, answer: false, say: "Nijedan izbor ne vodi do kraja, pa je odgovor <b>ne</b>. Kako se to pouzdano utvrdi, pokazuju rešenja." }];
      const src = [];
      for (let s = 1; s < path.length; s++) {
        const one = path[s][0] > path[s - 1][0];
        src.push(one ? 1 : 2);
        f.push({ src: [...src], i: path[s][0], j: path[s][1], k: s, say: `Slovo ${code(c[s - 1])} je iz ${one ? "prve" : "druge"} reči.${s === 1 ? " Broj ispod slova kaže iz koje je." : ""}` });
      }
      f.push({ src, i: a.length, j: b.length, k: c.length, ok: true, answer: true, say: "Sva slova su potrošena redom, pa je odgovor <b>da</b>. Traži se samo da ili ne, a ne i raspored." });
      return f;
    },
    draw(f, v) {
      const used = (n) => (k) => ({ state: f.ok ? "found" : f.bad ? "compare" : k < (n ?? 0) ? "seen" : k === n && f.stuck ? "compare" : "idle" });
      const t = (key, y, s) => mark.text(key, C, y, s, { anchor: "middle", cls: "label", size: 13 });
      return [t("at", 30, "prva reč"), ...word("a", v.a, 40, 42, used(f.i)), t("bt", 112, "druga reč"), ...word("b", v.b, 122, 42, used(f.j)), t("ct", 208, "treća reč"),
        ...word("c", v.c, 218, 42, (k) => ({ state: f.ok ? "found" : f.bad ? "compare" : k < f.src.length ? (k === f.src.length - 1 && !f.stuck ? "active" : "seen") : f.stuck && k === f.k ? "compare" : "idle", sub: f.src[k] ? `${f.src[k]}.` : "" }))];
    },
    article: [
      ["Šta se traži", `
        <p>Date su tri reči. Pitanje je da li treća može da nastane ${concept("preplitanje", "preplitanjem")} prve dve: njihova slova se pomešaju, ali svaka reč zadrži svoj redosled.</p>
        <pre>prva   a a b
druga  a a c
treća  a a a c a b      da
       1 2 2 2 1 1</pre>
        <p>U originalu se govori o deljenju reči na delove koji se naizmenično slažu. To je isto pravilo: susedna slova iz iste reči čine jedan deo.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Prve dve reči imaju najviše po 100 slova, a treća najviše 200.</li>
        <li>Sva slova su mala, od a do z.</li>
        <li>Svaka reč sme da bude prazna. Tri prazne reči daju odgovor <b>da</b>.</li></ul>`],
      ["Prva provera: dužine", `
        <p>Ako zbir dužina nije jednak, odgovor je <b>ne</b>. To nije samo ubrzanje. Sva rešenja dalje računaju da se mesto u trećoj reči dobija sabiranjem potrošenih slova, a bez te provere bi čitala izvan reči ili ostavila višak neiskorišćen.</p>`],
      ["Zašto pohlepan izbor ne radi", `
        <p>Kad obe reči nude isto slovo, izbor nije svejedno. U primeru iznad je pogrešno potrošiti oba slova ${code("a")} iz prve reči, jer onda ${code("c")} iz druge ostane zarobljeno iza svog ${code("a")}.</p>
        <p>Nema ni pravila koje bi unapred reklo šta je bolje. Greška se vidi tek mnogo slova kasnije. Zato se moraju pratiti obe mogućnosti.</p>`],
      ["Gde se još greši", `
        <ul><li><b>Prebrojavanje slova.</b> Treća reč može da ima tačno ista slova, a pogrešan redosled. ${code("ab")} i ${code("cd")} ne daju ${code("bacd")}.</li>
        <li><b>Traženje prve reči kao podniza.</b> Ako se ona nađe u trećoj, ostatak ne mora da bude druga. Isto slovo može da se uzme na više načina.</li>
        <li><b>Naizmenično uzimanje.</b> Niko ne traži da se reči smenjuju slovo po slovo.</li></ul>`],
      ["Veza sa mrežom", `
        <p>Uzeti slovo iz prve reči je korak nadole, a iz druge korak udesno. Preplitanje je tada put kroz tabelu od gornjeg levog do donjeg desnog ugla, isto kao u zadatku <a href="../leetcode_0062_unique_paths/index.html">Unique Paths</a>. Razlika je što je ovde korak dozvoljen samo ako se slovo slaže. Sva četiri rešenja su crtana na toj tabeli.</p>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const LIMIT = 30;
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", title: "Uzmi iz prve, pa ako ne ide, iz druge", height: HEIGHT,
    time: "O(2ᵐ⁺ⁿ)", space: "O(m + n)",
    lead: "Za svako slovo treće reči postoje najviše dva izvora. Rekurzija proba prvi, a ako se odatle ne stigne do kraja, vrati se i proba drugi.",
    pro: "Kad su slova raznolika, izbora skoro nema i brzo je koliko i najbolje", con: "Reči sa mnogo istih slova je potpuno uspore",
    why: [["Prednost", "Nema nikakve pripreme, pa na kratkim rečima pobeđuje."], ["Mana", "Već za dva puta po deset istih slova i pogrešan kraj ima stotine hiljada poziva."]],
    frames(v) {
      if (wrongLength(v)) return [lengthFrame(v, { path: [], count: {} })];
      const { a, b, c } = v, f = [], count = {}, path = [];
      let calls = 0, drawn = 0, hidden = false, saidBoth = false, saidAgain = false, saidDead = false;
      const snap = (o) => { if (drawn++ < LIMIT) f.push({ path: path.map((p) => [...p]), count: { ...count }, calls, ...o }); else hidden = true; };
      const A = "let from_a = a.first() == Some(next) && weave(&a[1..], b, rest);", B = "from_a || (b.first() == Some(next) && weave(a, &b[1..], rest))";
      const go = (i, j) => {
        path.push([i, j]); calls++;
        const key = i + "_" + j, again = (count[key] = (count[key] ?? 0) + 1) > 1, next = c[i + j];
        if (next === undefined) { snap({ k: i + j, hl: ["let Some((next, rest)) = c.split_first() else {"], say: "Treća reč je cela složena. Uspeh se vraća kroz sve otvorene pozive, i ništa se više ne probava." }); return true; }
        const one = a[i] === next, two = b[j] === next;
        const rep = again && !saidAgain ? ` <b>Na polju ${at(i, j)} se već bilo</b>, drugim redosledom istih slova. Sve odavde se računa iznova.` : again ? " Opet polje koje je već provereno." : "";
        if (!one && !two) { snap({ k: i + j, dead: true, hl: [B], say: `Na redu je ${code(next)}, a ne nudi ga nijedna reč. Ćorsokak.${saidDead ? "" : " Vraća se na poslednje mesto gde je postojao izbor."}${rep}` }); saidDead = true; if (again) saidAgain = true; path.pop(); return false; }
        snap({ k: i + j, again, hl: [one ? A : B], say: one ? `Na redu je ${code(next)}. Nudi ga prva reč, pa se ide nadole.${two && !saidBoth ? " Nudi ga i druga, ali ona čeka svoj red." : ""}${rep}` : `Na redu je ${code(next)}. Prva reč ga ne nudi, a druga da, pa se ide udesno.${rep}` });
        if (one && two) saidBoth = true;
        if (again) saidAgain = true;
        if (one && go(i + 1, j)) return true;
        if (two) { if (one) snap({ k: i + j, hl: [B], say: `Povratak na ${at(i, j)}. Preko prve reči nije uspelo, pa se isto ${code(next)} sada uzima iz druge.` }); if (go(i, j + 1)) return true; }
        path.pop();
        return false;
      };
      const ok = go(0, 0);
      f.push({ path: path.map((p) => [...p]), count, calls, k: c.length, ok, bad: !ok, done: true, answer: ok, hl: ["weave(s1.as_bytes(), s2.as_bytes(), s3.as_bytes())"], say: `Odgovor je <b>${yes(ok)}</b>, posle ${calls} ${plural(calls, "poziva", "poziva", "poziva")}.${hidden ? " Prikazan je samo početak pretrage." : ""} Broj u polju kaže koliko puta se na njega stiglo.` });
      return f;
    },
    draw(f, v) {
      const on = new Set(f.path.map((p) => p.join("_"))), now = f.path.at(-1)?.join("_");
      return [...target(v, f.k, { ok: f.ok, bad: f.bad }), counter(f.calls ? `poziva: ${f.calls}` : ""), ...grid(v, (i, j) => { const k = i + "_" + j, n = f.count[k]; return { text: n ?? "", state: f.ok && on.has(k) ? "found" : k === now && !f.done ? (f.dead ? "compare" : "active") : on.has(k) ? "seen" : n > 1 ? "compare" : n ? "dim" : "ghost" }; })];
    },
    article: [
      ["Ideja", `
        <p>Gleda se prvo slovo treće reči. Moralo je da dođe sa početka prve ili sa početka druge reči. Ako se slaže sa prvom, uzmi ga odatle i reši isti zadatak za ostatke. Ako to ne uspe, probaj drugu. To je ${concept("rekurzija", "rekurzija")} sa ${concept("vracanje-unazad", "vraćanjem unazad")}.</p>`],
      ["Zašto je tačno", `
        <p>Poslednje preostalo pitanje je uvek isto: može li ostatak treće reči da se složi od ostataka prve dve? Prvo slovo ostatka ima samo dva moguća izvora, i oba se probaju. Zato nijedno preplitanje ne može da promakne. A kad je treća reč potrošena, zbog provere dužina su potrošene i prve dve.</p>`],
      ["Gde je skupo", `
        <p>Grananje nastaje samo kad obe reči nude isto slovo. Ako su slova raznolika, to se retko desi, i rekurzija ide skoro pravo do kraja.</p>
        <p>Najgore je kad su sva slova ista, a poslednje ne odgovara. Tada se obiđe svaki put kroz tabelu, i tek na kraju svakog se vidi da ne valja. Za dve reči po 10 slova takvih puteva ima skoro 200.000 (${concept("binomni-koeficijenti", "binomni koeficijent")}), a za dve po 100 je to broj od 59 cifara.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(2ᵐ⁺ⁿ)</b> u najgorem slučaju: po dva izbora za svako od m + n slova.</p>
        <p><b>Memorija, O(m + n)</b>: po jedan otvoren poziv za svako slovo treće reči.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("split-first", "split_first")} vraća prvo slovo i ostatak, ili ${code("None")} za praznu reč. Uz ${concept("let-else", "let else")} je to ujedno i kraj rekurzije.</li>
        <li>${code("a.first() == Some(next)")} poredi bez čitanja izvan reči: potrošena reč daje ${code("None")}, koje nije jednako nijednom slovu.</li>
        <li>${code("&&")} i ${code("||")} ne računaju desnu stranu ako je odgovor već poznat. Zato ${code("&a[1..]")} nikad ne dobije praznu reč, a druga mogućnost se ne dira ako je prva uspela.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", title: "Obeleži polja sa kojih se ne stiže", height: HEIGHT,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Redosled kojim se stiglo do polja nije bitan, nego samo koliko je slova potrošeno. Kad se sa nekog polja jednom ne uspe, na njemu se više ne gubi vreme.",
    pro: "Obilazi samo dostižna polja, i staje na prvom uspehu", con: "Cela tabela u memoriji i do dvesta otvorenih poziva",
    why: [["Prednost", "Kad je izbora malo, većinu tabele nikad ne pogleda."], ["Mana", "Na rečima sa istim slovima je najsporije posle grube sile."]],
    frames(v) {
      if (wrongLength(v)) return [lengthFrame(v, { path: [], dead: {} })];
      const { a, b, c } = v, f = [], dead = {}, path = [];
      let calls = 0, drawn = 0, hidden = false, saidHit = false, saidMark = false;
      const snap = (o) => { if (drawn++ < 36) f.push({ path: path.map((p) => [...p]), dead: { ...dead }, calls, ...o }); else hidden = true; };
      const go = (i, j) => {
        path.push([i, j]); calls++;
        const next = c[i + j], key = i + "_" + j;
        if (next === undefined) { snap({ k: i + j, hl: ["let Some(&next) = self.c.get(i + j) else {"], say: "Nema sledećeg slova, dakle sve je složeno. Uspeh se vraća do početka." }); return true; }
        if (dead[key]) { snap({ k: i + j, hit: true, hl: ["if self.dead[i][j] {"], say: `Polje ${at(i, j)} je već obeleženo.${saidHit ? "" : " Gruba sila bi odavde ponovila celu pretragu, a ovde je odgovor spreman: <b>odavde ne može</b>."}` }); saidHit = true; path.pop(); return false; }
        const one = a[i] === next, two = b[j] === next;
        if (one) { snap({ k: i + j, hl: ["if self.a.get(i) == Some(&next) && self.weave(i + 1, j) {"], say: `Potrošeno je ${i} i ${j}, pa je na redu mesto ${i + j} u trećoj reči: ${code(next)}. Prva reč ga nudi.` }); if (go(i + 1, j)) return true; }
        if (two) { snap({ k: i + j, hl: ["if self.b.get(j) == Some(&next) && self.weave(i, j + 1) {"], say: `${code(next)} iz druge reči, sa polja ${at(i, j)}.${one ? " Preko prve nije uspelo." : ""}` }); if (go(i, j + 1)) return true; }
        dead[key] = true;
        snap({ k: i + j, marked: true, hl: ["self.dead[i][j] = true;"], say: `${one || two ? "Nijedan mogući korak nije doveo do kraja" : `${code(next)} ne nudi nijedna reč`}. Polje ${at(i, j)} se obeležava.${saidMark ? "" : " Uspeh se ne pamti, jer prvi uspeh prekida celu pretragu."}` });
        saidMark = true;
        path.pop();
        return false;
      };
      const ok = go(0, 0), n = Object.keys(dead).length;
      f.push({ path: path.map((p) => [...p]), dead, calls, k: c.length, ok, bad: !ok, done: true, answer: ok, hl: ["Words { a, b, c, dead }.weave(0, 0)"], say: `Odgovor je <b>${yes(ok)}</b>. Poziva je bilo ${calls}, a obeleženih polja ${n}. ${hidden ? "Deo koraka nije prikazan. " : ""}Prazna polja nisu ni pogledana.` });
      return f;
    },
    draw(f, v) {
      const on = new Set(f.path.map((p) => p.join("_"))), now = f.path.at(-1)?.join("_");
      return [...target(v, f.k, { ok: f.ok, bad: f.bad }), counter(f.calls ? `poziva: ${f.calls}` : ""), ...grid(v, (i, j) => { const k = i + "_" + j; return { text: f.dead[k] ? "×" : "", state: f.ok && on.has(k) ? "found" : k === now && !f.done ? (f.hit || f.marked ? "compare" : "active") : on.has(k) ? "seen" : f.dead[k] ? "dim" : "ghost" }; })];
    },
    article: [
      ["Ideja", `
        <p>Do istog polja vodi mnogo puteva. Sa ${code("aa")} i ${code("aa")} se do polja (1, 1) stiže preko prve pa druge, ili druge pa prve reči. Ono što sledi ne zavisi od toga: ostaci su isti. Zato je dovoljno svako polje rešiti jednom (${concept("memoizacija", "memoizacija")}).</p>`],
      ["Zašto je stanje samo (i, j)", `
        <p>Gruba sila nosi tri ostatka, pa izgleda kao da stanje ima tri broja. Treći je višak. Ako je potrošeno i slova prve i j druge reči, složeno je tačno i + j slova treće. Tabela je zato dvodimenzionalna. Ko to ne primeti, napravi trodimenzionalnu, sto puta veću.</p>`],
      ["Zašto se pamti samo neuspeh", `
        <p>Kad jedan poziv vrati ${code("true")}, vrate ga i svi iznad njega, i pretraga je gotova. Niko više ne stigne da pita za to polje. Jedino što može da se zatraži drugi put je polje koje nije uspelo. Za razliku od zadatka <a href="../leetcode_0091_decode_ways/index.html#pamcenje">Decode Ways</a>, gde se pamti broj, ovde je dovoljan jedan ${code("bool")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Svako od (m + 1)(n + 1) polja se rešava najviše jednom. Za 100 i 100 slova to je oko 10.000 polja.</p>
        <p><b>Memorija, O(m · n)</b> za oznake, i još m + n otvorenih poziva.</p>
        <p>Kada preplitanje postoji i izbora je malo, pretraga prođe uskom stazom do kraja. Na dugim rečima je tada brže od potpune tabele, iako je pojedinačan korak skuplji. Na kratkim nije: tabela je tamo mala, pa se skuplji korak ne isplati.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Struktura ${code("Words")} drži sve što pozivi dele, da se ne bi prosleđivalo pet argumenata. Definisana je unutar funkcije, što Rust dozvoljava.</li>
        <li>${code("<'a>")} je ${concept("zivotni-vek", "životni vek")}: struktura samo pozajmljuje slova, i ne sme da nadživi reči iz kojih su.</li>
        <li>${code("let Some(&next)")} odmah kopira bajt. Da je ostala referenca na ${code("self.c")}, i to bi prošlo, jer je ${code("c")} pozajmljeno izvan strukture, ali je sa vrednošću jasnije.</li>
        <li>${concept("get", "get")} iza kraja reči vraća ${code("None")}, pa potrošena reč ne traži posebnu proveru.</li></ul>`],
    ],
  };

  // ---------- 3. jedan red ----------
  const row = {
    id: "jedan_red", tab: "3. Jedan red", name: "Jedan red tabele", file: "one_row", title: "Popuni tabelu red po red", height: HEIGHT,
    time: "O(m · n)", space: "O(n)",
    lead: "Polje je dostižno ako je dostižno gornje ili levo, i ako se odgovarajuće slovo slaže. Za to je dovoljno pamtiti jedan red.",
    pro: "Bez rekurzije, uvek isto vreme, malo memorije", con: "Računa i polja do kojih se uopšte ne može stići",
    why: [["Prednost", "Trajanje ne zavisi od slova, samo od dužina."], ["Zamka", "Slovo treće reči za polje (i, j) je na mestu i + j − 1, a ne i + j."]],
    frames(v) {
      if (wrongLength(v)) return [lengthFrame(v, { g: [] })];
      const { a, b, c } = v, r = reachable(v), m = a.length, n = b.length, f = [], slow = m * n <= 25;
      const g = [];
      const snap = (o) => f.push({ g: g.map((x) => [...x]), ...o });
      const D = "let down = row[j + 1] & (a[i] == next);", R = "let right = row[j] & (b[j] == next);";
      g.push([true]);
      snap({ i: 0, j: 0, k: -1, hl: ["row[0] = true;"], say: "Od nula slova se slaže prazna reč. Gornji levi ugao je uvek dostižan." });
      g[0] = r[0];
      if (n) snap({ i: 0, j: n, k: r[0].lastIndexOf(true), hl: ["row[j + 1] = row[j] && b[j] == c[j];"], say: `Prvi red: ništa iz prve reči, samo iz druge. Dostižno je dok se ${q(b)} i početak treće reči poklapaju, a posle prve razlike ništa.` });
      let saidDown = false, saidRight = false, saidNone = false, saidTrap = false;
      for (let i = 1; i <= m; i++) {
        g.push(slow ? [r[i][0]] : r[i]);
        snap({ i, j: slow ? 0 : n, k: slow ? i - 1 : undefined, hl: ["row[0] = row[0] && a[i] == c[i];", ...(slow ? [] : [D, R])], say: slow ? `${i}. slovo prve reči je ${code(a[i - 1])}. Prva kolona je samo od prve reči: ${r[i][0] ? "i dalje se poklapa" : "ne poklapa se"}.` : `Red za ${code(a[i - 1])}: dostižnih polja je ${r[i].filter(Boolean).length}. Zbog dužine reči se prikazuje ceo red odjednom.` });
        for (let j = 1; slow && j <= n; j++) {
          const next = c[i + j - 1], up = r[i - 1][j], le = r[i][j - 1], down = up && a[i - 1] === next, right = le && b[j - 1] === next;
          g[i].push(r[i][j]);
          let say;
          if (down && right) say = `${code(next)} može i odozgo, iz prve reči, i sleva, iz druge. Dovoljan je jedan ulaz.`;
          else if (down) { say = `Odozgo je dostižno, a ${code(a[i - 1])} je baš slovo na redu.${saidDown ? "" : " Poslednje uzeto slovo je dakle iz prve reči."}`; saidDown = true; }
          else if (right) { say = `Sleva je dostižno, a ${code(b[j - 1])} je slovo na redu.${saidRight ? "" : " Poslednje slovo je iz druge reči."}`; saidRight = true; }
          else if (up || le) { say = `Na redu je ${code(next)}, a ${up ? `odozgo bi došlo ${code(a[i - 1])}` : ""}${up && le ? " i " : ""}${le ? `sleva ${code(b[j - 1])}` : ""}. Ne slaže se.${saidTrap ? "" : " Sused je dostižan, ali korak nije dozvoljen."}`; saidTrap = true; }
          else { say = `Ni gornje ni levo polje nije dostižno${saidNone ? "." : ", pa slova nisu ni bitna."}`; saidNone = true; }
          snap({ i, j, k: i + j - 1, hl: down && !right ? [D] : right && !down ? [R] : [D, R], say: `Polje ${at(i, j)}. ${say}` });
        }
      }
      const ok = r[m][n];
      snap({ ok, bad: !ok, done: true, k: c.length, path: ok ? pathTo(v) : [], answer: ok, hl: ["row[b.len()]"], say: ok ? "Donji desni ugao je dostižan: odgovor je <b>da</b>. Istaknut je jedan put do njega." : "Donji desni ugao nije dostižan: odgovor je <b>ne</b>." });
      return f;
    },
    draw(f, v) {
      const on = new Set((f.path ?? []).map((p) => p.join("_")));
      return [...target(v, f.k, { ok: f.ok, bad: f.bad }), ...grid(v, (i, j) => {
        const x = f.g[i]?.[j], whole = f.k === undefined || f.i === 0, now = !f.done && i === f.i && (whole ? j <= f.j : j === f.j), near = !f.done && !whole && f.j > 0 && ((i === f.i - 1 && j === f.j) || (i === f.i && j === f.j - 1));
        return x === undefined ? {} : { text: x ? "da" : "ne", state: on.has(i + "_" + j) ? "found" : now ? "active" : near ? "compare" : f.done || i < f.i - 1 || (i === f.i - 1 && j < f.j) ? "dim" : "seen" };
      })];
    },
    article: [
      ["Ideja", `
        <p>Umesto pitanja „može li se odavde do kraja“, postavlja se obrnuto: <b>može li se od početka dovde?</b> Polje (i, j) znači da je prvih i + j slova treće reči složeno od i slova prve i j slova druge.</p>
        <pre>dostižno(i, j) = dostižno(i − 1, j) i prva[i − 1]  = treća[i + j − 1]
              ili dostižno(i, j − 1) i druga[j − 1] = treća[i + j − 1]</pre>`],
      ["Zašto je tačno", `
        <p>Poslednje složeno slovo je došlo iz prve ili iz druge reči. U prvom slučaju je pre njega stanje bilo (i − 1, j), a u drugom (i, j − 1). Trećeg slučaja nema. Oba polja su izračunata ranije, pa petlja nikad ne čita nešto što nije gotovo.</p>
        <p>To je ${concept("kretanje-po-mrezi", "kretanje po mreži")} udesno i nadole, kao <a href="../leetcode_0063_unique_paths_2/index.html">Unique Paths II</a>. Tamo prepreka zatvara celo polje, a ovde je zatvoren pojedinačan korak.</p>`],
      ["Kako staje u jedan red", `
        <p>Dok se računa polje j + 1 novog reda, ${code("row[j + 1]")} još drži vrednost odozgo, a ${code("row[j]")} već novu vrednost sleva. Jedan niz tako posluži za oba suseda (${concept("jedan-red-tabele", "jedan red tabele")}). Tabela se na sceni vidi cela samo radi preglednosti.</p>
        <p>U zadatku <a href="../leetcode_0072_edit_distance/index.html#jedan_red">Edit Distance</a> je trebalo sačuvati i polje dijagonalno gore. Ovde dijagonale nema, jer se slova uzimaju jedno po jedno.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za 100 i 100 slova je to 10.000 polja, svako sa dva poređenja. Vreme je isto za svaki raspored slova.</p>
        <p><b>Memorija, O(n)</b>: jedan red. Pošto je svejedno koja je reč prva, red može da bude po kraćoj.</p>`],
      ["Detalji u Rustu", `
        <ul><li>U petlji stoji ${code("&")}, a ne ${code("&&")}. Običan ${code("&&")} je skok koji procesor mora da pogodi, a ishod zavisi od slova. Sa ${code("&")} se oba poređenja uvek izračunaju i nema šta da se pogađa (${concept("pretraga-bez-grananja", "bez grananja")}).</li>
        <li>U prvoj koloni je ${code("&&")} u redu, jer se izvršava samo jednom po redu.</li>
        <li>${code("as_bytes")} daje pristup slovu po mestu. Sva slova su mala engleska, dakle po jedan bajt.</li></ul>`],
    ],
  };

  // ---------- 4. dijagonale kao bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Dijagonale kao bitovi", name: "Dijagonale kao bitovi", file: "bit_diagonals", title: "Čitaj treću reč, a sva stanja drži u jednom broju", height: 440, best: true, technique: ["Bitmask", "Shift-And", "Dynamic programming"],
    time: "O(m · n / 64)", space: "O(1)",
    lead: "Posle k slova treće reči moguća stanja leže na jednoj dijagonali tabele. Cela dijagonala staje u jedan broj, pa se jednim slovom sva stanja pomere odjednom.",
    pro: "Nekoliko operacija po slovu treće reči, bez obzira na to koliko stanja postoji", con: "Dužina reči je ograničena brojem bitova, a druga reč se čita otpozadi",
    why: [["Zašto je izabrano", "Najbolja složenost u najgorem slučaju, i najbrže ili izjednačeno čim reči imaju dvadesetak slova."], ["Zamka", "Dok jedan indeks raste, drugi opada. Zato maska druge reči mora da bude okrenuta."]],
    frames(v) {
      if (wrongLength(v)) return [lengthFrame(v, { diag: 0, rows: [], hist: [] })];
      const { a, b, c } = v, m = a.length, n = b.length, f = [];
      let used = Array.from({ length: m + 1 }, (_, i) => i === 0);
      const hist = [used], T = (t, bit, state) => ({ t, bit, state });
      const snap = (o) => f.push({ hist: [...hist], ...o });
      snap({ diag: 0, k: 0, rows: [T("used", used, "active")], hl: ["let mut used = 1_u128;"], say: `Bit i kaže: može da bude potrošeno baš i slova prve reči. Koliko je potrošeno iz druge ne mora da se pamti, jer je to <b>pročitano minus i</b>. Na početku je potrošeno nula, pa je upaljen samo bit 0.` });
      for (let k = 0; k < c.length; k++) {
        const ch = c[k], first = used.map((_, i) => a[i] === ch), from = used.map((_, i) => i > 0 && used[i - 1] && first[i - 1]), allowed = used.map((_, i) => k - i >= 0 && k - i < n && b[k - i] === ch), next = used.map((u, i) => from[i] || (u && allowed[i]));
        const before = used, few = k < 2, base = [T("used", before, "seen"), T(`prva: ${ch}`, first, "idle")];
        const list = (x) => x.flatMap((u, i) => (u ? [i] : []));
        if (few) {
          snap({ diag: k, k, rows: [...base, T("iz prve, << 1", from, "active")], hl: ["let from_first = (used & first[byte]) << 1;"], say: `Na redu je ${code(ch)}. ${list(from).length ? `Iz prve reči može ${list(from).length > 1 ? "na više mesta" : "na jednom mestu"}: bit se zadrži tamo gde prva reč ima ${code(ch)}, i pomeri za jedan, jer je potrošeno jedno slovo više.` : `Prva reč ga ne nudi ni u jednom mogućem stanju, pa odatle ne ostaje ništa.`}` });
          snap({ diag: k, k, rows: [...base, T("iz prve, << 1", from, "seen"), T(`druga: ${ch}`, allowed, "compare")], hl: [k < n ? "second[byte] >> (s2.len() - 1 - read)" : "second[byte] << (read + 1 - s2.len())"], say: `Ako se ${code(ch)} uzme iz druge reči, i se ne menja. ${k ? "Maska se pomerila za jedno mesto, jer je pročitano slovo više." : "Za stanje i je na redu njeno slovo pročitano − i. Kad i raste, to mesto opada, pa je maska druge reči napravljena otpozadi."}` });
        }
        used = next; hist.push(used);
        const s = list(used);
        snap({ diag: k + 1, k, rows: [...base, T("iz prve, << 1", from, "seen"), T(`druga: ${ch}`, allowed, "seen"), T("novi used", next, s.length ? "active" : "compare")], hl: [s.length ? "used = from_first | (used & allowed);" : "if used == 0 {"], say: s.length ? `${few ? "Obe mogućnosti se spoje." : `Slovo ${code(ch)}.`} Posle ${k + 1} ${plural(k + 1, "slova", "slova", "slova")} ${s.length === 1 ? `ostaje jedno stanje: ${at(s[0], k + 1 - s[0])}` : `${plural(s.length, "postoji", "postoje", "postoji")} ${s.length} ${plural(s.length, "stanje", "stanja", "stanja")}: ${s.map((i) => at(i, k + 1 - i)).join(", ")}`}.${k === 0 ? " U tabeli je to sledeća dijagonala." : ""}` : `Slovo ${code(ch)} ne može da se uzme ni u jednom stanju. Nijedan bit nije ostao, pa je odgovor odmah <b>ne</b>.`, ...(s.length ? {} : { bad: true, answer: false }) });
        if (!s.length) return f;
      }
      snap({ diag: c.length, k: c.length, ok: true, rows: [T("used", used, "found")], answer: true, hl: ["used = from_first | (used & allowed);"], say: `Sva slova su pročitana, a stanje postoji. Tada može da bude samo ${at(m, n)}, pa je odgovor <b>da</b>.` });
      return f;
    },
    draw(f, v) {
      // Tabela i bitovi zajedno staju u srednjih 440, koliko se vidi na telefonu.
      const n = v.a.length + 1, BP = Math.min(40, Math.floor(376 / (n + v.b.length + 1))), BS = BP - 5;
      const GX = C - (60 + (n + v.b.length + 1) * BP) / 2 + 24, BX = GX + (v.b.length + 1) * BP + 36;
      const out = [...target(v, f.k, { ok: f.ok, bad: f.bad }), ...grid(v, (i, j) => { const u = f.hist[i + j]?.[i]; return { text: u === undefined ? "" : u ? "1" : "0", state: u === undefined ? "ghost" : i + j === f.diag ? (f.ok ? "found" : u ? "active" : "seen") : u ? "seen" : "dim" }; }, GX, BP)];
      if (!f.rows.length) return out;
      for (let i = 0; i < n; i++) out.push(mark.text("ix" + i, BX + i * BP + BS / 2, 88, i, { anchor: "middle", cls: "label", size: 13 }));
      out.push(mark.text("ixl", BX - 8, 88, "i =", { anchor: "end", cls: "label", size: 13 }));
      f.rows.forEach((r, y) => { out.push(mark.text("rt" + y, BX, 112 + y * 68, r.t, { cls: "label", size: 13 })); r.bit.forEach((u, i) => out.push(mark.cell(`r${y}_${i}`, BX + i * BP, 119 + y * 68, BS, BS, u ? 1 : 0, { size: BP > 30 ? 16 : 13, state: u ? r.state : "dim" }))); });
      return out;
    },
    article: [
      ["Ideja", `
        <p>Tabela iz prethodnog rešenja može da se popunjava i ukoso. Na jednoj dijagonali su polja sa istim zbirom i + j, dakle sva stanja posle istog broja pročitanih slova. Ona ne zavise jedno od drugog, nego samo od prethodne dijagonale i od <b>istog</b> slova treće reči.</p>
        <p>Zato se cela dijagonala može izračunati odjednom. Za svako polje treba samo da ili ne, a to je jedan bit (${concept("bitmaska", "bitmaska")}).</p>
        <pre>iz prve:   (used &amp; prva[slovo]) &lt;&lt; 1     i raste za 1
iz druge:   used &amp; druga[slovo]          i ostaje isto</pre>`],
      ["Zašto je druga reč okrenuta", `
        <p>Posle k pročitanih slova stanje i znači da je iz druge reči potrošeno k − i. Na redu je njeno slovo na mestu k − i. Za susedne bitove i, i + 1, i + 2 to su mesta k, k − 1, k − 2, dakle unazad.</p>
        <p>Maska napravljena od okrenute reči već ima slova tim redom. Ostaje samo da se pomeri da se mesta poklope, a to zavisi od k. Na početku se pomera udesno, a kad k pređe dužinu druge reči, ulevo. Bitovi koji ispadnu ili uđu kao nule su baš stanja u kojima bi druga reč bila premašena.</p>`],
      ["Zašto je tačno", `
        <p>Petlja čuva tvrdnju: bit i je 1 tačno kad početak treće reči dosad pročitane dužine može da se složi od i slova prve i ostatka iz druge. Novo slovo dolazi iz prve, pa je pre njega stanje bilo i − 1, ili iz druge, pa je bilo i. Red koji spaja ta dva slučaja je pravilo iz tabele, primenjeno na sve bitove odjednom.</p>
        <p>Na kraju nema dodatne provere. Pročitano je m + n slova, najviše m iz prve i n iz druge, pa je jedino moguće stanje (m, n).</p>`],
      ["Srodno sa Shift-And i Edit Distance", `
        <p>Da druge reči nema, ostalo bi samo ${code("(used & first) << 1")}. To je ${concept("shift-and", "Shift-And")}, traženje reči u tekstu. Ovde bit sme i da sačeka na mestu, ako slovo preuzme druga reč.</p>
        <p>U zadatku <a href="../leetcode_0072_edit_distance/index.html#bitovi">Edit Distance</a> su bitovi jedna kolona tabele. Tamo polja iste kolone zavise jedno od drugog, pa je bio potreban prenos pri sabiranju. Dijagonala tu zavisnost nema, i dovoljno je pomeranje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n / 64).</b> Za svako slovo treće reči se obradi onoliko mašinskih reči koliko zauzima m bitova. Ako su bitovi po kraćoj reči, to je proizvod dužina podeljen sa 64. U granicama zadatka je m najviše 100, pa je sve u jednom ${code("u128")}: najviše 200 krugova.</p>
        <p><b>Memorija, O(1)</b>: dve tabele od po 26 brojeva, bez zauzimanja na heap-u. Za duže reči bi trebao niz brojeva umesto jednog, i prenos bita između njih.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("u128")} na procesoru sa 64 bita zauzima dva registra. Operacije ${code("&")} i ${code("|")} su po dve instrukcije, a pomeranje nekoliko.</li>
        <li>Pomeranje za više od 127 mesta bi prekinulo program u probnom prevođenju (${concept("pomeranje-bitova", "pomeranje bitova")}). Ovde je najviše 100, jer se pomera najviše za dužinu prve ili druge reči.</li>
        <li>${code("s2.len() - 1 - read")} se računa samo kad je ${code("read < s2.len()")}. Zato oduzimanje nikad ne ode ispod nule, ni za praznu drugu reč.</li>
        <li>${code("s2.bytes().rev().enumerate()")} prvo okrene, pa broji. Obrnut redosled ta dva poziva bi zadržao stare brojeve mesta.</li></ul>`],
    ],
  };

  LC.start({
    number: 97, title: "Interleaving String", difficulty: "Srednje", url: "https://leetcode.com/problems/interleaving-string/",
    meta: {
      date: "2026-12-13",
      card: "samo vežba: provera da li je tekst ispreplitan nema primenu",
      summary: "Može li treća reč da nastane mešanjem prve dve, a da slova svake zadrže redosled.",
      topics: ["Grid traversal", "Bit manipulation", "Interleaving", "Strings"],
      techniques: ["Bitmask", "Dynamic programming", "Brute force", "Rolling array", "Memoization", "Branchless search", "Recursion", "Shift-And"],
      structures: ["Matrix", "String", "Vec"],
      rust: ["as_bytes", "enumerate", "get", "let else", "Bit shifts", "rev", "split_first and split_last", "Lifetimes"],
    },
    input: {
      fields: [{ id: "a", label: "s1", size: 8 }, { id: "b", label: "s2", size: 8 }, { id: "c", label: "s3", size: 14 }],
      presets: [
        { label: "Pohlepno ne uspeva", values: { a: "aab", b: "aac", c: "aaacab" } },
        { label: "LeetCode 1", values: { a: "aabcc", b: "dbbca", c: "aadbbcbcac" } },
        { label: "LeetCode 2", values: { a: "aabcc", b: "dbbca", c: "aadbbbaccc" } },
        { label: "LeetCode 3: prazno", values: { a: "", b: "", c: "" } },
        { label: "Sve isto, loš kraj", values: { a: "aaa", b: "aaa", c: "aaaaab" } },
        { label: "Različite dužine", values: { a: "ab", b: "c", c: "abcc" } },
        { label: "Ista slova, pogrešan red", values: { a: "ab", b: "cd", c: "bacd" } },
      ],
      parse(v) {
        const out = {};
        for (const [k, name, max] of [["a", "Prva", MAX], ["b", "Druga", MAX], ["c", "Treća", 2 * MAX]]) {
          const s = v[k].trim().replace(/^"|"$/g, "");
          if (!/^[a-z]*$/.test(s)) throw new Error(`${name} reč: dozvoljena su samo mala slova od a do z.`);
          if (s.length > max) throw new Error(`${name} reč: za prikaz treba najviše ${max} slova.`);
          out[k] = s;
        }
        return out;
      },
      random(rnd) {
        const k = 1 + Math.floor(rnd() * 4), w = () => Array.from({ length: Math.floor(rnd() * (MAX + 1)) }, () => "abcd"[Math.floor(rnd() * k)]).join("");
        const a = w(), b = w();
        let i = 0, j = 0, c = "";
        while (i < a.length || j < b.length) c += j >= b.length || (i < a.length && rnd() < 0.5) ? a[i++] : b[j++];
        const how = rnd();
        if (how < 0.35 && c.length > 1) { const x = [...c], p = Math.floor(rnd() * x.length), r = Math.floor(rnd() * x.length); [x[p], x[r]] = [x[r], x[p]]; c = x.join(""); }
        else if (how < 0.42) c = c.slice(1);
        return { a, b, c };
      },
      /** Svaki izbor mesta za slova prve reči; ostala moraju da čine drugu. */
      valid({ a, b, c }, v) {
        let any = false;
        for (let m = 0; m < 1 << c.length && !any; m++) {
          let x = "", y = "";
          [...c].forEach((ch, k) => ((m >> k) & 1 ? (x += ch) : (y += ch)));
          any = x === a && y === b;
        }
        return any === v;
      },
    },
    scenes: [task, brute, memo, row, bits],
    compare: {
      nLabel: "slova u prvoj i u drugoj reči",
      layouts: [["many", "slova a, b i c"], ["distinct", "svih 26 slova"], ["dead_end", "isto slovo, loš kraj"]],
      race: [2, 5, 10],
      benchNote: "Svaki poziv dobija druge reči. Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. U prva dva rasporeda je treća reč pravo preplitanje, pa je odgovor da. U trećem su sva slova <code>a</code>, a poslednje slovo treće reči ne odgovara. Gruba sila je za duže reči merena samo na raznolikim slovima. Zadatak dozvoljava do 100 slova.",
      verdictTitle: "Izabrano: dijagonale kao bitovi",
      verdict(bench, num) {
        const find = (l, n) => bench[l].find((r) => r.n === n), x = (v) => num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)), ns = (v) => (v >= 1e6 ? `${num(Math.round(v / 1e5) / 10)} ms` : v >= 1e4 ? `${num(Math.round(v / 1e3))} µs` : `${num(Math.round(v))} ns`);
        const m = find("many", 100), d = find("dead_end", 100), t = find("dead_end", 10);
        const names = { brute_force: "gruba sila", memo: "pamćenje", one_row: "jedan red" };
        const lost = Object.entries(names).flatMap(([k, name]) => {
          const won = Object.values(bench).flat().filter((r) => r[k] != null && r[k] < r.bit_diagonals * 0.95);
          if (!won.length) return [];
          const top = won.reduce((a, b) => (b.bit_diagonals / b[k] > a.bit_diagonals / a[k] ? b : a)), sizes = won.map((r) => r.n), lo = Math.min(...sizes), hi = Math.max(...sizes);
          return `${name} prednjači na nekim ulazima sa rečima po ${lo === hi ? lo : `${lo} do ${hi}`} slova. Najveća razlika je za po ${top.n}: ${ns(top[k])} prema ${ns(top.bit_diagonals)}`;
        });
        return `<p>Najbolja složenost u najgorem slučaju, a u merenju za reči po 100 slova traje oko ${ns(m.bit_diagonals)}, kakva god slova bila.</p>
        <ul><li><b>Zašto ne jedan red:</b> za 100 slova traje ${ns(m.one_row)}, dakle ${x(m.one_row / m.bit_diagonals)} puta duže. Obilazi svih 10.000 polja jedno po jedno.</li>
        <li><b>Zašto ne pamćenje:</b> kad preplitanje postoji, ${x(m.memo / m.bit_diagonals)} puta sporije. Kad su slova ista, a kraj loš, mora da obeleži celu tabelu: ${ns(d.memo)}, ili ${x(d.memo / d.bit_diagonals)} puta duže.</li>
        <li><b>Zašto ne gruba sila:</b> već za dve reči po 10 istih slova i loš kraj traje ${ns(t.brute_force)}, a izabrano ${ns(t.bit_diagonals)}. Za po 100 slova ne bi završila nikad.</li>
        <li><b>Gde izabrano gubi:</b> ${lost.length ? `${lost.join("; ")}. Izabrano prvo mora da napravi dve tabele maski, a na kratkim rečima to košta više od samog posla.` : "u ovom merenju nigde."}</li></ul>`;
      },
      article: [
        ["Ista tabela, četiri načina obilaska", `
          <ul><li><b>Gruba sila</b> hoda putevima, i ne seća se gde je bila.</li>
          <li><b>Pamćenje</b> hoda isto tako, ali obeleži ćorsokake.</li>
          <li><b>Jedan red</b> ne hoda, nego redom popuni sva polja.</li>
          <li><b>Dijagonale</b> popune odjednom sva polja koja dele isto slovo treće reči.</li></ul>`],
        ["Kako slova menjaju sliku", `
          <p>Sa <b>svih 26 slova</b> dve reči retko nude isto slovo. Gruba sila skoro ne greši i na grafikonu ide uz samo izabrano rešenje. Ko bi merio samo to, zaključio bi da je dovoljno dobra.</p>
          <p>Sa <b>istim slovima i lošim krajem</b> njena linija ode pravo uvis već kod desetak slova. Pamćenje tada postane najsporije od preostala tri, jer za svako polje plati poziv funkcije. Jedan red i dijagonale se ne pomere: oni slova ne gledaju kao izbor, nego kao podatak.</p>`],
        ["Kad pamćenje stigne tabelu", `
          <p>Oba su O(m · n), ali na dugim rečima u kojima preplitanje postoji pamćenje bude brže od jednog reda. Ono obiđe samo polja na koja stigne, i stane čim uspe. Tabela uvek računa sva, i ona bez ikakve šanse. Ista složenost govori samo o najgorem slučaju.</p>`],
        ["Kada koje izabrati", `
          <ul><li><b>Na razgovoru:</b> jedan red. Pravilo se lako obrazloži, a kod staje u petnaestak redova. Dijagonale su dobar odgovor na pitanje „može li brže“.</li>
          <li><b>Kad brzina odlučuje:</b> dijagonale, dok obe reči imaju do 127 slova. Preko toga treba niz brojeva.</li>
          <li><b>Kad treba i samo preplitanje, a ne da ili ne:</b> pamćenje. Put do uspeha je tada upravo spisak otvorenih poziva.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Cela tabela m × n.</b> Isti račun kao jedan red, uz više memorije. Treba samo ako se traži i put.</li>
          <li><b>${concept("pretraga-u-sirinu", "Pretraga u širinu")}.</b> Skup stanja se širi slovo po slovo, dakle dijagonala po dijagonala. To je isto što i izabrano rešenje, samo sa redom čekanja umesto bitova.</li>
          <li><b>Redovi kao bitovi.</b> Moguće je, ali korak udesno zavisi od polja u istom redu, pa treba prenos pri sabiranju, kao u Edit Distance. Dijagonala isti posao obavi jednostavnije.</li>
          <li><b>Pohlepno uzimanje sa popravkom.</b> Kad obe reči nude isto slovo, nema pravila koje uvek bira dobro. Svaka popravka se svede na pamćenje.</li></ul>`],
      ],
    },
  });
})();
