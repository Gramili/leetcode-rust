// Partition Equal Subset Sum: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const list = (a) => (a.length < 2 ? String(a[0]) : `${a.slice(0, -1).join(", ")} i ${a.at(-1)}`);
  const never = (told, key, t) => (told[key] ? "" : ((told[key] = true), t));
  const MAX_COUNT = 7, MAX_TOTAL = 37;

  // ---------- račun ----------
  const down = (nums) => [...nums].sort((a, b) => b - a);
  /** Mesta brojeva koji zajedno daju tačno `goal`, ili null. */
  function choice(nums, goal) {
    for (let mask = 0; mask < 1 << nums.length; mask++) {
      const at = range(nums.length).filter((i) => (mask >> i) & 1);
      if (sum(at.map((i) => nums[i])) === goal) return at;
    }
    return null;
  }
  const yes = (ok) => (ok ? "može" : "ne može");

  // ---------- crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size: 17, ...o });
  /** Brojevi u jednom redu; `look` kaže stanje svakog, a `under` natpis ispod. */
  const row = (nums, y, look, under = () => "") => nums.map((v, i) => mark.cell("p" + i, (W - nums.length * 58 + 10) / 2 + i * 58, y, 48, 34, v, { size: 18, state: look(i), sub: under(i) }));
  /** Traka dugačka `length`, a svaki broj u njoj širok koliko i vredi. Kad brojevi prelaze, kraj trake pokazuje strelica ispod. */
  function bar(key, y, length, unit, parts, state) {
    const x0 = 40, end = x0 + length * unit;
    const m = sum(parts) > length ? [mark.link(key + "dn", end, y + 54, end, y + 41, { state: "compare", arrow: true })] : [mark.cell(key + "box", x0 - 2, y - 2, length * unit + 2, 42, "", { state: "ghost" })];
    let at = 0;
    parts.forEach((c, i) => { m.push(mark.cell(`${key}${i}`, x0 + at * unit, y, c * unit - 2, 38, c, { size: c * unit < 26 ? 13 : 18, state, over: true })); at += c; });
    return m;
  }
  const unitFor = (total) => Math.min(36, 680 / total);
  /** Polje za svaki zbir od 0 do polovine. */
  const step = (half) => Math.min(46, 730 / (half + 1));
  const SX = (s, half) => (W - (half + 1) * step(half) + 4) / 2 + s * step(half);
  const cells = (key, y, half, look) => range(half + 1).map((s) => { const o = look(s); return mark.cell(key + s, SX(s, half), y, step(half) - 4, 30, o.text ?? "", { size: 16, state: o.state }); });
  const ruler = (y, half, from = "") => range(half + 1).map((s) => label("r" + from + s, SX(s, half) + step(half) / 2 - 2, y, s, { anchor: "middle", size: 12 }));

  /** Neparan zbir: isti kraj za sva rešenja, pre ikakvog traženja. */
  const odd = (nums, hl) => [
    { odd: 1, hl: ["let total: i32 = nums.iter().sum();"], say: `Zbir svih brojeva je ${sum(nums)}, a to je neparno.` },
    { odd: 2, done: true, answer: false, hl, say: `Dve jednake grupe bi zajedno imale paran zbir, pa podela <b>ne postoji</b>. Traženje uopšte ne počinje.` },
  ];
  const ODD = ["if total % 2 != 0 {"];
  const drawOdd = (f, nums) => [...row(nums, 40, () => (f.done ? "dim" : "idle")), center("c", 130, f.done ? "odgovor: ne može" : `zbir: ${sum(nums)}, neparan`, { size: f.done ? 22 : 17 })];

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dve jednake grupe, ili jedna grupa sa pola zbira", height: 310,
    lead: "Dati su prirodni brojevi. Mogu li da se razvrstaju u <b>dve grupe sa istim zbirom</b>? Svaki broj mora u tačno jednu od njih, a grupe ne moraju da imaju jednako članova.",
    frames({ nums }) {
      const total = sum(nums), half = total / 2, f = [{ say: `Treba podeliti ${nums.length} ${plural(nums.length, "broj", "broja", "brojeva")}. Svaki ide levo ili desno, pa mogućih podela ima 2 na ${nums.length}, dakle ${2 ** nums.length}. Za 200 brojeva bi ih bilo više nego što se ikad može isprobati.` }];
      if (total % 2) {
        f.push({ total: true, say: `Zbir je ${total}. Kad bi obe grupe imale zbir x, ukupno bi bilo 2x, a to je paran broj.` });
        f.push({ total: true, done: true, answer: false, say: `${total} je neparan, pa je odgovor <b>ne može</b>. Brojevi pojedinačno nisu ni pogledani.` });
        return f;
      }
      f.push({ total: true, say: `Zbir je ${total}, dakle paran. Svaka grupa bi morala da ima tačno polovinu, <b>${half}</b>.` });
      const biggest = Math.max(...nums);
      if (biggest > half) {
        f.push({ total: true, bars: [[biggest], []], states: ["compare", "seen"], say: `Broj ${biggest} mora u neku grupu, a sam je veći od polovine. Strelica pokazuje dokle ide polovina. Ta grupa bi imala previše, ma gde bili ostali.` });
        f.push({ total: true, bars: [[biggest], nums.filter((_, i) => i !== nums.indexOf(biggest))], states: ["compare", "seen"], done: true, answer: false, say: `Odgovor je <b>ne može</b>. Svi ostali zajedno imaju samo ${total - biggest}.` });
        return f;
      }
      let left = half;
      const picked = range(nums.length).sort((a, b) => nums[b] - nums[a]).filter((i) => nums[i] <= left && ((left -= nums[i]), true)), greedy = picked.map((i) => nums[i]);
      const at = left ? choice(nums, half) : picked;
      f.push({ total: true, bars: [greedy, []], states: [left ? "compare" : "found", "seen"], say: `Prva pomisao: puni jednu grupu od najvećeg broja, i uzmi svaki koji staje. ${left ? `To daje ${greedy.length > 1 ? `${greedy.join(" + ")} = ` : "samo "}${half - left}, i ${left === 1 ? "fali još 1" : `fale još ${left}`}. Nijedan preostali broj ne staje. Znači li to da podele nema?` : `Ovde to odmah daje ${greedy.length > 1 ? `${greedy.join(" + ")} = ` : "tačno "}${half}. Ne uspeva uvek: probaj početni primer.`}` });
      if (at) {
        const one = at.map((i) => nums[i]), two = nums.filter((_, i) => !at.includes(i));
        if (left) f.push({ total: true, bars: [one, []], states: ["found", "seen"], say: `Ne znači. Zbir ${one.join(" + ")} je tačno ${half}. Najveći broj, ${biggest}, ${one.includes(biggest) ? "jeste u toj grupi, ali uz druge brojeve" : "nije u toj grupi"}.` });
        f.push({ total: true, bars: [one, two], states: ["found", "seen"], say: `O drugoj grupi ne treba posebno misliti. Od ukupnih ${total} je ostalo ${total} − ${half} = ${half}, pa ona <b>uvek</b> ispadne tačna. Zato je dovoljno pitati: da li neki brojevi daju ${half}?` });
      } else f.push({ total: true, bars: [[], []], states: ["idle", "seen"], say: `Ako bi postojala jedna grupa sa zbirom ${half}, druga bi imala ${total} − ${half} = ${half}, pa bi podela bila gotova. Zato je dovoljno pitati: da li neki brojevi daju ${half}? Ovde nijedan izbor ne daje.` });
      f.push({ total: true, bars: at ? [at.map((i) => nums[i]), nums.filter((_, i) => !at.includes(i))] : [[], []], states: ["found", at ? "found" : "seen"], done: true, answer: !!at, say: at ? "Odgovor je <b>može</b>. Traži se samo da ili ne, a ne i sama podela." : "Odgovor je <b>ne može</b>, iako je zbir paran i nijedan broj nije prevelik. Ta dva uslova su potrebna, ali nisu dovoljna." });
      return f;
    },
    draw(f, { nums }) {
      const total = sum(nums), u = unitFor(total), m = [...row(nums, 14, () => "idle")];
      if (f.total) m.push(center("t", 84, total % 2 ? `zbir je ${total}` : `zbir je ${total}, polovina ${total / 2}`));
      if (f.bars) f.bars.forEach((parts, g) => m.push(label("g" + g, 40, 118 + g * 80, g ? "druga grupa" : "prva grupa"), ...bar("b" + g, 128 + g * 80, total / 2, u, parts, f.states[g])));
      if (f.done) m.push(center("d", f.bars ? 290 : 150, `odgovor: ${yes(f.answer)}`, { size: 22 }));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Od brojeva 1, 5, 11 i 5 mogu da se naprave grupe 11 i 1 + 5 + 5, pa je odgovor ${code("true")}. Od 1, 2, 3 i 5 ne može, jer je zbir 11. Brojeva ima najviše 200, a svaki je od 1 do 100. Ukupan zbir je zato najviše 20.000, a polovina 10.000.</p>`],
      ["Zašto je dovoljna polovina", `
        <p>Neka je ukupan zbir S. Ako neki brojevi zajedno daju S/2, svi ostali daju S − S/2, a to je opet S/2. I obrnuto, svaka ispravna podela sadrži takvu grupu. Pitanje o <b>dve</b> grupe je tako postalo pitanje o <b>jednoj</b>: postoji li izbor sa zadatim zbirom.</p>
        <p>To je ${concept("problem-ranca", "problem ranca")}, u obliku gde svaki predmet postoji u jednom primerku, a ranac mora da se popuni tačno.</p>`],
      ["Šta se vidi bez traženja", `
        <ul><li><b>Neparan zbir.</b> Odgovor je odmah „ne može“. Kod slučajnih brojeva je to oko polovine svih ulaza.</li>
        <li><b>Broj veći od polovine.</b> I tada je odgovor „ne može“. Rešenja na ovoj stranici to ne proveravaju posebno: takav broj nikad ne stane, a svi ostali zajedno su manji od polovine, pa se odgovor dobije sam.</li>
        <li><b>Samo jedan broj.</b> Veći je od svoje polovine, pa je pokriven prethodnim slučajem.</li></ul>`],
      ["Zašto pohlepno punjenje greši", `
        <p>Uz 5, 3, 3, 3, 2 i 2 polovina je 9. Punjenje od najvećeg uzme 5 i 3, pa stane na 8. Ni druga poznata ideja ne prolazi: kad se svaki broj, od najvećeg, stavi u trenutno lakšu grupu, na kraju su zbirovi 10 i 8. A podela postoji: 3 + 3 + 3 i 5 + 2 + 2.</p>
        <p>Jedan rani izbor pokvari sve posle njega, i to se ne vidi dok se ne stigne do kraja. Više o tome: ${concept("pohlepni-izbor", "Pohlepni izbor")}.</p>`],
      ["Zašto uopšte može brzo", `
        <p>Izbora ima 2 na n, ali <b>različitih zbirova</b> do polovine ima najviše 10.001. Mnogo izbora daje isti zbir, a za ono što sledi je bitan samo zbir. Tri rešenja od četiri to koriste, svako na svoj način.</p>`],
    ],
  };

  // ---------- 1. uzmi ili preskoči ----------
  const word = (v) => (v === 1 ? "fali još 1" : `fali još ${v}`);
  function walk(nums, half) {
    const s = down(nums), out = [], dec = s.map(() => null);
    const go = (i, left, rest, how) => {
      const base = { dec: [...dec], i, left, rest, how, prev: s[i - 1] };
      if (!left) { out.push({ ...base, kind: "found" }); return true; }
      if (rest < left) { out.push({ ...base, kind: "cut" }); return false; }
      out.push({ ...base, kind: "go" });
      const v = s[i];
      if (v <= left) { dec[i] = "take"; if (go(i + 1, left - v, rest - v, "take")) return true; }
      dec[i] = v <= left ? "skip" : "big";
      const ok = go(i + 1, left, rest - v, dec[i]);
      if (!ok) dec[i] = null;
      return ok;
    };
    const ok = go(0, half, sum(s), "start");
    return { s, out, ok };
  }
  const search = {
    id: "rekurzija", tab: "1. Uzmi ili preskoči", name: "Uzmi ili preskoči", file: "search", technique: ["Backtracking", "Pruning"], title: "Za svaki broj dve mogućnosti, i povratak kad ne uspe", height: 300,
    time: "O(2ⁿ)", space: "O(n)",
    lead: "Brojevi se urede od najvećeg. Za svaki se prvo proba da <b>uđe</b> u grupu, a ako tako ne uspe, da se <b>preskoči</b>. Kad fali nula, grupa je gotova.",
    pro: "Kad podela postoji i ima dosta sitnih brojeva, nađe je skoro odmah; ne pravi nikakvu tabelu", con: "Kad podele nema, broj koraka raste eksponencijalno: svaki novi broj ih približno udvostruči",
    why: [["Prednost", "Za slučajne brojeve gotovo da i nema povratka, pa radi kao pohlepni postupak."], ["Mana", "Uz 30 parnih brojeva i neparnu polovinu već traje primetno dugo, a dozvoljeno ih je 200."]],
    frames({ nums }) {
      if (sum(nums) % 2) return odd(nums, ODD);
      const half = sum(nums) / 2, { s, out, ok } = walk(nums, half), f = [], told = {};
      f.push({ dec: s.map(() => null), i: -1, left: half, rest: sum(s), calls: 0, hl: ["nums.sort_unstable_by(|a, b| b.cmp(a));"], say: `Brojevi od najvećeg: ${s.join(", ")}. Treba skupiti ${half}. Krupni idu prvi, jer se za njih najranije vidi da ne staju, a sitni kasnije lakše popune ostatak.` });
      out.forEach((e, k) => {
        const how = e.how === "take" ? `Uzet je ${e.prev}, ${e.left ? word(e.left) : "i ne fali ništa"}.` : e.how === "skip" ? `Sa ${e.prev} nije uspelo, pa se proba <b>bez</b> njega. I dalje ${word(e.left)}.` : e.how === "big" ? `${e.prev} ne staje, jer ${word(e.left)}, pa se samo preskoči.` : `Kreće se od najvećeg broja, a ${word(e.left)}.`;
        const hl = e.kind === "found" ? ["if left == 0 {"] : e.kind === "cut" ? ["if rest < left {"] : e.how === "take" ? ["(num <= left && fill(others, left - num, rest - num))"] : e.how === "start" ? ["fill(&nums, total / 2, total)"] : ["|| fill(others, left, rest - num)"];
        f.push({ ...e, calls: k + 1, hl, say: `${how}${e.kind === "cut" ? ` ${e.rest ? `Preostali brojevi zajedno daju samo ${e.rest}` : "Brojeva više nema"}, pa se odavde ne može.${never(told, "cut", " Grana se napušta, i vraćamo se na poslednji broj koji je bio uzet.")}` : ""}` });
      });
      f.push({ ...out.at(-1), kind: ok ? "found" : "none", calls: out.length, done: true, answer: ok, hl: [ok ? "return true;" : "if rest < left {"], say: ok ? `Grupa je puna: odgovor je <b>može</b>, posle ${out.length} ${plural(out.length, "poziva", "poziva", "poziva")}. Uspeh se vraća kroz sve pozive, bez daljeg isprobavanja.` : `Probane su sve mogućnosti koje su dolazile u obzir, i nijedna nije uspela. Odgovor je <b>ne može</b>, posle ${out.length} poziva.` });
      return f;
    },
    draw(f, { nums }) {
      if (f.odd) return drawOdd(f, nums);
      const s = down(nums), half = sum(s) / 2, taken = s.filter((_, i) => f.dec[i] === "take");
      const m = [...row(s, 20, (i) => (f.kind === "none" ? "dim" : f.dec[i] === "take" ? (f.kind === "found" ? "found" : "seen") : f.dec[i] ? "dim" : i === f.i && f.kind === "go" ? "active" : "idle"), (i) => (f.kind === "none" ? "" : f.dec[i] === "take" ? "da" : f.dec[i] ? "ne" : ""))];
      m.push(label("l", 40, 112, "grupa koja se puni"), ...bar("b", 122, half, unitFor(half + 2), f.kind === "none" ? [] : taken, f.kind === "found" ? "found" : f.kind === "cut" ? "compare" : "seen"));
      m.push(label("k1", 40, 196, f.kind === "none" ? "nijedan izbor nije uspeo" : `fali: ${f.left}`, { size: 16 }), label("k2", 280, 196, f.kind === "none" ? "" : `preostali zajedno: ${f.rest}`, { size: 16 }), label("k3", 560, 196, `poziva: ${f.calls}`, { size: 16 }));
      m.push(center("d", 256, f.done ? `odgovor: ${yes(f.answer)}` : f.kind === "found" ? "tačno polovina" : f.kind === "cut" ? "ne može, nazad" : f.i < 0 ? "od najvećeg ka najmanjem" : `odluka o broju ${s[f.i]}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Za prvi broj postoje samo dve mogućnosti: u grupi je ili nije. U oba slučaja ostaje isti takav zadatak, sa jednim brojem manje. To je ${concept("rekurzija", "rekurzija")}, a pošto se neuspela odluka poništava, i ${concept("vracanje-unazad", "vraćanje unazad")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki izbor brojeva odgovara tačno jednom nizu odluka „da“ i „ne“. Bez preskakanja bi se prošli svi. Napuštaju se samo grane u kojima ni svi preostali brojevi zajedno ne daju dovoljno, a tu uspeha sigurno nema. To je ${concept("odsecanje", "odsecanje")}.</p>`],
      ["Kada je brzo", `
        <p>Kad je mnogo brojeva i raznih veličina, uzimanje najvećeg koji staje skoro uvek uspe, ili pogreši tek kod poslednjih nekoliko. Povratak je tada kratak. Za 200 slučajnih brojeva je zato potrebno obično između sto i dvesta poziva, dakle ni po jedan po broju.</p>`],
      ["Kada eksplodira", `
        <p>Kad podele <b>nema</b>, a to se ne vidi unapred. Najgori ulaz: svi brojevi parni, a polovina neparna, na primer 2, 4, 6 i 10. Zbir je 22, polovina 11, a od parnih brojeva se neparan zbir ne može napraviti. Rekurzija to ne zna, pa proba skoro sve. Za svakih deset brojeva više posao poraste stotinama puta, i to se vidi u merenju.</p>
        <p>Ista pitanja se pri tome ponavljaju: „mogu li brojevi od petog nadalje da daju 11“ stigne mnogo različitih puta, i svaki put se računa iznova. Sledeće rešenje popravlja baš to.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva. <b>Vreme, O(2ⁿ)</b> u najgorem slučaju. <b>Memorija, O(n)</b> za dubinu rekurzije, najviše 201 poziv.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("&&")} i ${code("||")} ne računaju desnu stranu kad je leva već odlučila. Zato se grana „bez broja“ uopšte ne poziva ako je prva uspela.</li>
        <li>${concept("split-first", "split_first")} uz ${concept("let-else", "let else")} odvaja prvi broj od ostalih. Grana ${code("else")} se ovde nikad ne izvrši: bez brojeva je ${code("rest")} nula, pa je već prethodni uslov prekinuo poziv. Prevodilac to ne može da zna, i traži da se obradi.</li></ul>`],
    ],
  };

  // ---------- 2. pamćenje ----------
  function recall(nums, half) {
    const s = down(nums), out = [], failed = new Set(), key = (i, l) => `${i}.${l}`;
    const go = (i, left, how) => {
      const base = { i, left, how, prev: s[i - 1], failed: [...failed] };
      if (!left) { out.push({ ...base, kind: "found" }); return true; }
      if (i === s.length) { out.push({ ...base, kind: "end" }); return false; }
      if (failed.has(key(i, left))) { out.push({ ...base, kind: "hit" }); return false; }
      out.push({ ...base, kind: "go" });
      const v = s[i], ok = (v <= left && go(i + 1, left - v, "take")) || go(i + 1, left, v <= left ? "skip" : "big");
      if (!ok) failed.add(key(i, left));
      return ok;
    };
    const ok = go(0, half, "start");
    return { s, out, ok, failed: [...failed] };
  }
  const ROW = 30;
  const memo = {
    id: "pamcenje", tab: "2. Pamćenje", name: "Rekurzija sa pamćenjem", file: "memo", technique: ["Memoization"], title: "Isto pitanje se nikad ne rešava dvaput", height: 340,
    time: "O(n · K)", space: "O(n · K)",
    lead: "Ista rekurzija, uz jednu belešku. Pitanje je određeno sa dva broja: <b>od kog mesta</b> se bira i <b>koliko fali</b>. Kad jednom propadne, upiše se, i sledeći put se odmah odgovori „ne može“.",
    pro: "Eksponencijalni broj koraka postane najviše n · K, a dobar redosled od najvećeg ostaje", con: "Tabela ima polje za svako mesto i svaki zbir: za najveći ulaz oko 2 MB",
    why: [["Prednost", "Obilazi samo stanja do kojih se stvarno stiže, i staje čim uspe."], ["Mana", "Kad podele nema, obiđe gotovo sva stanja, i svako košta jedan poziv funkcije."]],
    frames({ nums }) {
      if (sum(nums) % 2) return odd(nums, ODD);
      const half = sum(nums) / 2, { s, out, ok, failed } = recall(nums, half), f = [], told = {};
      let hits = 0;
      f.push({ i: -1, failed: [], hits, hl: ["let mut failed = vec![false; nums.len() * width];"], say: `Red tabele je mesto od kog se bira, a kolona koliko još fali. Na početku nijedno pitanje nije propalo, pa je sve prazno.` });
      out.forEach((e) => {
        const how = e.how === "take" ? `Uzet je ${e.prev}, ${e.left ? word(e.left) : "i ne fali ništa"}.` : e.how === "skip" ? `Bez broja ${e.prev}: ${word(e.left)}.` : e.how === "big" ? `${e.prev} ne staje, preskače se; ${word(e.left)}.` : `Prvo pitanje: mogu li svi brojevi, od prvog nadalje, da daju ${half}?`;
        if (e.kind === "hit") hits++;
        const more = e.kind === "hit" ? ` To pitanje je već propalo: od broja ${s[e.i]} nadalje se ne može skupiti ${e.left}.${never(told, "hit", " Do njega se sada stiglo drugim putem, ali odgovor ne zavisi od puta. Cela grana se preskače.")}` : e.kind === "end" ? ` Brojeva više nema, pa ne može.${never(told, "end", " Neuspeh se upisuje za svako pitanje iz kog se vraćamo.")}` : "";
        const hl = e.kind === "found" ? ["if left == 0 {"] : e.kind === "hit" || e.kind === "end" ? ["if at == nums.len() || failed[at * width + left] {"] : e.how === "take" ? ["fill(nums, at + 1, left - num, width, failed)"] : e.how === "start" ? ["fill(&nums, 0, half, width, &mut failed)"] : ["|| fill(nums, at + 1, left, width, failed);"];
        f.push({ ...e, hits, hl, say: `${how}${more}` });
      });
      f.push({ ...out.at(-1), kind: ok ? "found" : "none", failed, hits, done: true, answer: ok, hl: ok ? ["return true;"] : ["failed[at * width + left] = !found;"], say: ok ? `Odgovor je <b>može</b>. Neuspelih pitanja je upisano ${failed.length}, a ${hits ? `beleška je ${hits} ${plural(hits, "put", "puta", "puta")} zamenila celu granu` : "nijedno se nije ponovilo"}.` : `Propalo je i prvo pitanje, pa je odgovor <b>ne može</b>. Neuspelih pitanja je upisano ${failed.length}, a ${hits ? `beleška je ${hits} ${plural(hits, "put", "puta", "puta")} zamenila celu granu` : "nijedno se nije ponovilo"}.` });
      return f;
    },
    draw(f, { nums }) {
      if (f.odd) return drawOdd(f, nums);
      const s = down(nums), half = sum(s) / 2, w = Math.min(40, 660 / (half + 1)), x = (l) => 70 + l * w, bad = new Set(f.failed), m = [label("h", 14, 20, "broj"), ...range(half + 1).map((l) => label("c" + l, x(l) + w / 2 - 2, 20, l, { anchor: "middle", size: 12 }))];
      s.forEach((v, i) => {
        m.push(mark.cell("n" + i, 14, 28 + i * ROW, 40, ROW - 4, v, { size: 16, state: f.done ? "idle" : i === f.i ? "active" : "idle" }));
        range(half + 1).forEach((l) => { const now = i === f.i && l === f.left, no = bad.has(`${i}.${l}`); m.push(mark.cell(`m${i}.${l}`, x(l), 28 + i * ROW, w - 4, ROW - 4, no ? "×" : "", { size: 14, state: now && !f.done ? (f.kind === "hit" ? "compare" : f.kind === "found" ? "found" : "active") : no ? "seen" : "ghost" })); });
      });
      m.push(center("d", 276, f.done ? `odgovor: ${yes(f.answer)}` : f.kind === "found" ? "ne fali ništa" : f.kind === "hit" ? "već poznato: ne može" : f.kind === "end" ? `brojeva nema, a fali ${f.left}` : f.i < 0 ? "tabela je prazna" : `od broja ${s[f.i]} nadalje, fali ${f.left}`, { size: f.done ? 22 : 17 }));
      m.push(label("lg", W / 2, 324, `kolona: koliko fali; × znači da se odatle ne može; ponovljenih pitanja: ${f.hits}`, { anchor: "middle", size: 13 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Odgovor na pitanje „mogu li brojevi od mesta i nadalje da daju x“ ne zavisi od toga kako se do njega došlo. Zato se računa jednom. To je ${concept("memoizacija", "pamćenje rezultata")}.</p>`],
      ["Zašto se pamti samo neuspeh", `
        <p>Uspeh se ne traži dvaput: čim jedna grana uspe, svi pozivi se redom završe, i postupak je gotov. Zato je po pitanju dovoljna jedna vrednost, „ovde se već zna da ne može“.</p>`],
      ["Zašto nestaje eksplozija", `
        <p>Različitih pitanja ima najviše n puta K + 1, gde je K polovina zbira. Svako se obradi jednom i pozove najviše dva sledeća. Za 200 brojeva i polovinu 10.000 je to najviše dva miliona pitanja, umesto 2 na 200.</p>`],
      ["Kako stoji prema tabeli", `
        <p>U najgorem slučaju su pitanja ista kao polja u sledećem rešenju. Razlika je što se ovde obilaze samo ona do kojih se stiže. Kad podela postoji i nađe se rano, to je mali deo. Kad je nema, obiđu se skoro sva, a poziv funkcije je skuplji od jednog koraka petlje.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva, a K polovina ukupnog zbira. <b>Vreme, O(n · K). Memorija, O(n · K)</b>: jedan bajt po pitanju, a uz to rekurzija do dubine 201.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Tabela je jedan niz, a polje reda ${code("at")} i kolone ${code("left")} je na mestu ${code("at * width + left")}. Jedan niz je jedno zauzimanje memorije, umesto n.</li>
        <li>Funkcija unutar funkcije ne vidi promenljive spolja, pa ${code("nums")}, ${code("width")} i ${code("failed")} idu kao parametri.</li>
        <li>U izrazu ${code("a || b")} obe strane menjaju istu tabelu. To je dozvoljeno, jer se ${code("&mut")} pozajmica za levu stranu završi pre nego što počne desna.</li></ul>`],
    ],
  };

  // ---------- 3. jedan red ----------
  /** Stanje reda posle svakog broja, do prvog dolaska do polovine. */
  function rows(nums, half) {
    const out = [], can = range(half + 1).map((s) => s === 0);
    for (let k = 0; k < nums.length && !can[half]; k++) {
      const v = nums[k], before = [...can], wrong = [...can], moves = [];
      for (let s = half; s >= v; s--) if (can[s - v]) { moves.push(s); can[s] = true; }
      for (let s = v; s <= half; s++) if (wrong[s - v]) wrong[s] = true;
      out.push({ k, v, before, after: [...can], wrong, moves, fresh: moves.filter((s) => !before[s]) });
    }
    return { out, ok: can[half], can };
  }
  const fresh = (e) => `${e.fresh.length > 1 ? "Novi zbirovi" : "Nov zbir"}: ${list([...e.fresh].reverse())}.`;
  const table = {
    id: "tabela", tab: "3. Red unazad", name: "Jedan red, unazad", file: "table", technique: ["Dynamic programming", "Knapsack", "Rolling array"], title: "Koji zbirovi mogu, broj po broj", height: 330,
    time: "O(n · K)", space: "O(K)",
    lead: "Polje s kaže da li neki od <b>dosadašnjih</b> brojeva daju zbir s. Novi broj v dodaje zbir s ako je s − v već mogao. Red se obilazi od polovine <b>naniže</b>, da isti broj ne bi ušao dvaput.",
    pro: "Isti posao za svaki ulaz iste veličine, i najkraći kod od svih brzih rešenja", con: "Zbir po zbir: za svaki broj prelazi do 10.000 polja, i kad je većina prazna",
    why: [["Prednost", "Nema rekurzije ni eksplozije, a memorija je jedan red."], ["Mana", "Polje čuva samo da ili ne, a zauzima ceo bajt i ceo korak petlje. Bitovi rade isto, po 64 odjednom."]],
    frames({ nums }) {
      if (sum(nums) % 2) return odd(nums, ODD);
      const half = sum(nums) / 2, { out, ok, can } = rows(nums, half), f = [], told = {};
      f.push({ after: range(half + 1).map((s) => s === 0), k: -1, hl: ["can[0] = true;"], say: `Bez ijednog broja može samo zbir 0. Traži se da se popuni poslednje polje, ${half}.` });
      out.forEach((e) => {
        const bad = range(half + 1).filter((s) => e.wrong[s] && !e.after[s]);
        const say = e.v > half ? `Broj ${e.v} je veći od polovine. Opseg od ${e.v} do ${half} je prazan, pa se ne menja ništa.`
          : `Broj ${e.v}. ${never(told, "how", `Svako popunjeno polje daje i zbir za ${e.v} veći.`)} ${e.fresh.length ? fresh(e) : "Nijedan nov zbir."}`;
        f.push({ ...e, hl: ["can[s] |= can[s - num];"], say });
        if (bad.length) f.push({ ...e, bad, hl: ["for s in (num..=half).rev() {"], say: `${never(told, "dir", `Zašto unazad? Kad se računa polje s, polje s − ${e.v} je levo od njega i <b>još nije menjano</b>, pa govori šta se moglo bez ovog broja. Naviše bi već bilo promenjeno, i ${e.v} bi moglo da se sabere samo sa sobom. `)}Donji red pokazuje šta bi bilo da je <b>ovaj krug</b> išao naviše: kao ${bad.length > 1 ? "mogući bi se upisali i zbirovi" : "moguć bi se upisao i zbir"} ${list(bad)}, a to se bez drugog primerka broja ${e.v} ne može dobiti.${bad.includes(half) ? ` ${bad.length > 1 ? "Među njima je i" : "To je baš"} polovina, pa bi ${ok ? "petlja stala prerano, bez pravog razloga" : "odgovor bio pogrešan"}.` : ""}` });
      });
      const last = out.at(-1);
      f.push({ after: can, k: last.k, done: true, answer: ok, hl: ok ? ["if can[half] {"] : ["let mut can = vec![false; half + 1];"], say: ok ? `Polje ${half} je popunjeno, pa je odgovor <b>može</b>.${last.k < nums.length - 1 ? ` ${nums.length - 1 - last.k === 1 ? "Poslednji broj nije ni pogledan" : `Poslednjih ${nums.length - 1 - last.k} brojeva nije ni pogledano`}: jednom moguć zbir ostaje moguć.` : ""}` : `Brojeva više nema, a polje ${half} je ostalo prazno. Odgovor je <b>ne može</b>.` });
      return f;
    },
    draw(f, { nums }) {
      if (f.odd) return drawOdd(f, nums);
      const half = sum(nums) / 2, mid = (s) => SX(s, half) + step(half) / 2 - 2, m = row(nums, 10, (i) => (i === f.k && !f.done ? "active" : i <= f.k ? "seen" : "idle"));
      const line = (key, y, can, look) => cells(key, y, half, (s) => ({ text: can[s] ? "✓" : "", state: look(s) }));
      const end = (s, on) => (s === half && f.done ? (f.answer ? "found" : "compare") : on ? "seen" : "ghost");
      if (f.moves) {
        m.push(label("ra", 20, 74, "pre"), ...ruler(92, half), ...line("o", 98, f.before, (s) => (f.moves.includes(s + f.v) ? "active" : f.before[s] ? "seen" : "ghost")));
        f.moves.forEach((s) => m.push(mark.link("l" + s, mid(s - f.v), 130, mid(s), 174, { arrow: true, state: f.fresh.includes(s) ? "active" : "dim" })));
      } else m.push(...ruler(170, half));
      m.push(...line("f", 176, f.after, (s) => (f.fresh?.includes(s) ? "found" : end(s, f.after[s]))), label("rb", 20, 228, f.moves ? "posle" : "mogući zbirovi"));
      if (f.bad) m.push(...line("w", 246, f.wrong, (s) => (f.bad.includes(s) ? "compare" : f.wrong[s] ? "seen" : "ghost")), label("rw", 20, 298, "pogrešno, kad bi petlja išla naviše"));
      else m.push(center("d", 290, f.done ? `odgovor: ${yes(f.answer)}` : f.k < 0 ? "bez brojeva: samo zbir 0" : f.v > half ? `${f.v} ne staje` : `polje s čita polje s − ${f.v}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Umesto da se pita „kako doći do polovine“, pamti se <b>sve do čega se može doći</b>. Sa svakim novim brojem taj skup poraste: ostaju svi stari zbirovi, i dodaju se stari uvećani za novi broj. To je ${concept("dinamicko-programiranje", "dinamičko programiranje")} nad zbirovima.</p>`],
      ["Zašto je tačno", `
        <p>Posle k brojeva polje s je popunjeno tačno kad neki od njih daju s. Za sledeći broj v postoje dve mogućnosti. Ili v nije u izboru, pa je s moralo da može i ranije. Ili jeste, pa su ostali dali s − v, opet bez v. Polje s je zato ${code("staro[s] || staro[s − v]")}.</p>`],
      ["Zašto unazad", `
        <p>U formuli su obe vrednosti <b>stare</b>. Pošto postoji samo jedan red, stare vrednosti se prepisuju novim, pa je važno ko je kad na redu. Pri obilasku od većeg ka manjem, kad se računa s, promenjena su samo polja desno od s. Polje s − v je levo, dakle još staro.</p>
        <p>Naviše bi s − v već bilo novo, i možda već sadrži v. Primer je 2, 2, 3 i 5, sa polovinom 6. Prva dvojka bi naviše popunila 2, 4 i 6, i odgovor bi bio „može“. A podela ne postoji. Takva petlja rešava drugi zadatak, onaj gde svakog broja ima koliko god treba: <a href="../leetcode_0322_coin_change/index.html#tabela">Coin Change</a>.</p>`],
      ["Jedan red umesto cele tabele", `
        <p>Formula čita samo prethodni red, pa ostali ne moraju da se čuvaju. Kad se uz to pazi na smer, ne treba ni taj prethodni. O tome govori ${concept("jedan-red-tabele", "Rolling array")}.</p>`],
      ["Rani prekid", `
        <p>Popunjeno polje se nikad ne isprazni. Čim se popuni polovina, odgovor je poznat, i ostali brojevi ne moraju da se gledaju. Kad podele nema, prekida nema, i rade se svi.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva, a K polovina ukupnog zbira. <b>Vreme, O(n · K)</b>: najviše 200 puta 10.000, dakle dva miliona koraka. <b>Memorija, O(K)</b>: 10.001 bajt.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("(num..=half).rev()")} za broj veći od polovine ne da nijedan član, pa poseban uslov ne treba. ${concept("rev", "rev")} ne pravi niz, nego samo ide sa drugog kraja.</li>
        <li>${code("s - num")} ne može da bude negativno, jer opseg počinje od ${code("num")}. Za ${code("usize")} bi to prekinulo program.</li></ul>`],
    ],
  };

  // ---------- 4. bitovi ----------
  const bits = {
    id: "bitovi", tab: "4. Bitovi", name: "Zbirovi kao bitovi", file: "bits", best: true, technique: ["Bitmask", "Dynamic programming", "Knapsack"], title: "Svi zbirovi porastu za broj, jednim pomeranjem", height: 330,
    time: "O(n · K / 64)", space: "O(K)",
    lead: "Red iz prethodnog rešenja čuva samo da ili ne, pa polje može da bude <b>jedan bit</b>. „Dodaj v svakom zbiru“ je tada pomeranje celog reda za v mesta, a obrađuje se po 64 zbira odjednom.",
    pro: "Ista sigurnost kao kod tabele, uz mnogo manje koraka; ceo red za najveći ulaz staje u 157 reči od 64 bita", con: "Pomeranje preko granice reči traži dva prolaza, i na tome se lako pogreši",
    why: [["Zašto je izabrano", "Najmanje koraka u najgorem slučaju, i nema ulaza na kom posao iznenada poraste."], ["Kada gubi", "Kad ima mnogo raznih brojeva i podela postoji, rekurzija je nađe brže."]],
    frames({ nums }) {
      if (sum(nums) % 2) return odd(nums, ODD);
      const half = sum(nums) / 2, { out, ok, can } = rows(nums, half), f = [], told = {};
      f.push({ after: range(half + 1).map((s) => s === 0), k: -1, hl: ["can[0] = 1;"], say: `Bit s je 1 kad je zbir s moguć. Na početku je upaljen samo bit 0. Na slici je bit 0 levo, pa se sabiranje vidi kao pomeranje <b>udesno</b>.` });
      out.forEach((e) => {
        const from = range(half + 1).filter((s) => e.before[s]), lost = from.filter((s) => s + e.v > half);
        f.push({ ...e, part: 1, hl: ["old[..used].copy_from_slice(&can[..used]);", "*to |= from << shift;"], say: `Broj ${e.v}: kopija reda se pomeri za ${e.v}. ${never(told, "how", "Svaki upaljen bit pređe sa zbira s na zbir za toliko veći, svi odjednom. ")}${e.moves.length ? `${lost.length ? `Šta pređe ${half}, na slici ispada, jer za odgovor nije važno.` : "Ovde sve ostaje unutar polovine."}` : `Sve pređe ${half}, pa od toga nema koristi.`}` });
        f.push({ ...e, part: 2, hl: ["let mut can = vec![0_u64; words];"], say: `${never(told, "or", "Novi red je stari <b>ili</b> pomereni: ko je mogao ranije može i dalje. ")}${e.fresh.length ? fresh(e) : "Nijedan nov zbir."}${never(told, "dir", " Smer ovde nije važan, jer se čita kopija od pre ovog broja.")}` });
      });
      const last = out.at(-1);
      f.push({ after: can, k: last.k, done: true, answer: ok, hl: ["if can[half / 64] >> (half % 64) & 1 == 1 {"], say: ok ? `Bit ${half} je upaljen, pa je odgovor <b>može</b>.${last.k < nums.length - 1 ? " Dalje se ne ide." : ""} Urađeno je ${out.length} ${plural(out.length, "pomeranje", "pomeranja", "pomeranja")}, a tabela bi za isto prešla polje po polje.` : `Svi brojevi su obrađeni, a bit ${half} je ostao ugašen. Odgovor je <b>ne može</b>.` });
      return f;
    },
    draw(f, { nums }) {
      if (f.odd) return drawOdd(f, nums);
      const half = sum(nums) / 2, m = row(nums, 10, (i) => (i === f.k && !f.done ? "active" : i <= f.k ? "seen" : "idle"));
      const line = (key, y, on, look) => cells(key, y, half, (s) => ({ text: on(s) ? 1 : 0, state: look(s) }));
      m.push(...ruler(76, half));
      if (f.part) {
        m.push(...line("o", 82, (s) => f.before[s], (s) => (f.before[s] ? "active" : "idle")), label("lo", 20, 130, "pre broja"));
        m.push(...line("v", 146, (s) => f.moves.includes(s), (s) => (f.moves.includes(s) ? "compare" : "idle")), label("lv", 20, 194, `pomereno za ${f.v}`));
      }
      if (f.part !== 1) m.push(...line("f", 210, (s) => f.after[s], (s) => (s === half && f.done ? (f.answer ? "found" : "compare") : f.fresh?.includes(s) ? "found" : f.after[s] ? "seen" : "idle")), label("lf", 20, 258, f.part ? "pre | pomereno" : "mogući zbirovi"));
      m.push(center("d", 306, f.done ? `odgovor: ${yes(f.answer)}` : f.part === 1 ? `can << ${f.v}` : f.part === 2 ? `can |= can << ${f.v}` : `traži se bit ${half}`, { size: f.done ? 22 : 17 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Skup mogućih zbirova je ${concept("bitmaska", "bitmaska")} od K + 1 bita, raspoređena u reči od po 64. Formula ${code("novo[s] = staro[s] || staro[s − v]")} za sve s odjednom je ${code("can |= can << v")}. Sama tabela je ista kao u prethodnom rešenju, samo drugačije zapisana.</p>`],
      ["Zašto broj ne ulazi dvaput", `
        <p>Pomera se <b>kopija</b> reda od pre ovog broja. U njoj v još nije učestvovalo, pa ne može da se sabere sa sobom. Kod jednog reda je to obezbeđivao smer petlje. Može i ovde bez kopije, ako se reči obilaze od poslednje ka prvoj. Mereno je i to: do 20 brojeva je brže, a od 50 naviše sporije, osim kad prevelik broj odmah prekine račun.</p>`],
      ["Pomeranje preko granice reči", `
        <p>Za v = 100 se preskoči jedna cela reč, a unutar reči se pomeri za 36. Bitovi koji ispadnu gore pripadaju sledećoj reči, i zato postoji drugi prolaz: ${code("from >> (64 − shift)")}. Kad je ${code("shift")} nula, on mora da se preskoči, jer pomeranje za 64 mesta u Rustu nije dozvoljeno, i u razvojnoj verziji prekida program.</p>`],
      ["Prazne reči se ne diraju", `
        <p>Posle prvih nekoliko brojeva najveći mogući zbir je njihov zbir, ${code("most")}. Sve iza njega su nule, i njihovo pomeranje ne menja ništa. Zato se kopira i pomera samo prvih ${code("used")} reči. Sledeći broj im doda najviše dve nove.</p>`],
      ["Bitovi iznad polovine", `
        <p>U poslednjoj reči ima mesta i za nekoliko zbirova većih od K. Oni mogu da se upale, i to ne smeta: gleda se samo bit K, a iz većeg zbira se ne može vratiti na manji.</p>`],
      ["Složenost", `
        <p>Neka je n broj brojeva, a K polovina ukupnog zbira. <b>Vreme, O(n · K / 64)</b>: za najveći ulaz najviše 200 · 157, oko 31.000 obrađenih reči u jednom prolazu, umesto dva miliona polja. <b>Memorija, O(K)</b>, i to u bitovima: dva reda po 1.256 bajtova.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("skip(jump)")} i ${concept("zip", "zip")} zajedno odrede kraj petlje: staje se čim jednoj strani ponestane reči. Zato ništa ne može da se upiše van niza, ni za broj veći od polovine.</li>
        <li>${concept("copy-from-slice", "copy_from_slice")} prepiše deo reda bez novog zauzimanja memorije. Oba dela moraju da budu iste dužine, i zato je s obe strane ${code("[..used]")}.</li>
        <li>Rust nema ugrađen tip za proizvoljno dug niz bitova. Zato se ${concept("pomeranje-bitova", "pomeranje")} piše ručno, reč po reč.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 416, title: "Partition Equal Subset Sum", difficulty: "Srednje", url: "https://leetcode.com/problems/partition-equal-subset-sum/",
    meta: {
      date: "2026-12-30",
      card: "izbor-do-zbira",
      summary: "Da li brojevi mogu da se podele na dve grupe sa jednakim zbirom.",
      topics: ["Array", "Dynamic programming"],
      techniques: ["Backtracking", "Bitmask", "Dynamic programming", "Knapsack", "Memoization", "Pruning", "Rolling array"],
      structures: ["Vec"],
      rust: ["copy_from_slice", "let else", "rev", "split_first and split_last", "zip"],
    },
    input: {
      fields: [{ id: "nums", label: "nums", size: 24 }],
      presets: [
        { label: "Najveći prvo ne uspeva", values: { nums: "3, 5, 2, 3, 2, 3" } },
        { label: "LeetCode 1", values: { nums: "1, 5, 11, 5" } },
        { label: "LeetCode 2: neparan zbir", values: { nums: "1, 2, 3, 5" } },
        { label: "Naviše bi bilo pogrešno", values: { nums: "2, 2, 3, 5" } },
        { label: "Broj veći od polovine", values: { nums: "1, 2, 9" } },
        { label: "Rekurzija se muči", values: { nums: "2, 4, 4, 6, 8, 10" } },
        { label: "Samo jedan broj", values: { nums: "2" } },
      ],
      parse(v) {
        const t = v.nums.split(/[\s,]+/).filter(Boolean);
        if (!t.length || t.length > MAX_COUNT || t.some((x) => !/^\d{1,2}$/.test(x) || +x < 1)) throw new Error(`nums: za prikaz treba od 1 do ${MAX_COUNT} prirodnih brojeva.`);
        if (sum(t.map(Number)) > MAX_TOTAL) throw new Error(`nums: za prikaz zbir sme da bude najviše ${MAX_TOTAL}.`);
        return { nums: t.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_COUNT), most = Math.floor(MAX_TOTAL / n);
        return { nums: range(n).map(() => 1 + Math.floor(rnd() * most)) };
      },
      /** Nezavisno od scena: svaka podela na dve grupe, preko razlike njihovih zbirova. */
      valid({ nums }, got) {
        let gaps = new Set([0]);
        for (const v of nums) gaps = new Set([...gaps].flatMap((g) => [g + v, g - v]));
        return got === gaps.has(0);
      },
    },
    scenes: [task, search, memo, table, bits],
    compare: {
      nLabel: "brojeva",
      race: [10, 20, 30],
      layouts: [["any", "slučajni brojevi"], ["none", "podele nema"], ["big", "jedan prevelik broj"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K; svaki poziv dobija druge brojeve, a sat se čita oko cele serije. Slučajni brojevi su od 1 do 100, uz paran zbir. Kad podele nema, svi su parni, a polovina zbira neparna. Kod trećeg rasporeda je jedan broj veći od svih ostalih zajedno, a ostali su jedinice; to je moguće samo do stotinak brojeva, pa je mereno do 50. Rekurzija bez podele za više od 30 brojeva nije merena, a za 30 je uzeta medijana tri merenja.",
      verdictTitle: "Izabrano: zbirovi kao bitovi",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const a = at("any", 200), z = at("none", 200), names = { search: "rekurzija", memo: "pamćenje", table: "red unazad" }, where = { any: "slučajni brojevi", none: "podele nema", big: "jedan prevelik broj" };
        const loses = Object.keys(where).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] != null && r[k] < r.bits * 0.9).map((k) => `${names[k]}, ${where[l]}, n = ${r.n}: ${t(r[k])} prema ${t(r.bits)}`)));
        return `<p>Najmanje koraka u najgorem slučaju, O(n · K / 64). Za 200 brojeva traje ${t(a.bits)} kad su slučajni, a ${t(z.bits)} kad podele nema.</p>
        <ul><li><b>Zašto ne rekurzija:</b> kad podele nema, za 10, 20 i 30 brojeva traje redom ${[10, 20, 30].map((n) => t(at("none", n).search)).join(", ")}. Bitovi za tih 30 trebaju ${t(at("none", 30).bits)}. Za 200 brojeva rekurzija ne bi završila.</li>
        <li><b>Zašto ne pamćenje:</b> eksplozije nema, ali za 200 brojeva bez podele traje ${t(z.memo)}, ${x(z.memo, z.bits)} puta duže od bitova.</li>
        <li><b>Zašto ne red unazad:</b> ista tabela, polje po polje: ${t(z.table)} kad podele nema, ${x(z.table, z.bits)} puta duže. Napisan tako da se čita jedan deo a piše drugi traje ${t(z.table_split)}, i dalje ${x(z.table_split, z.bits)} puta duže.</li>
        <li><b>Koliko donosi preskakanje praznih reči:</b> kad se uvek prelazi ceo niz, 200 slučajnih brojeva traje ${t(a.whole)}, a ovako ${t(a.bits)}. Bez kopije, od poslednje reči ka prvoj, traje ${t(a.in_place)}.</li>
        <li><b>Gde izabrano gubi za više od 10 %:</b> ${loses.length ? loses.join("; ") : "ni na jednom merenom ulazu"}.</li></ul>`;
      },
      article: [
        ["Od čega zavisi posao", `
          <table><thead><tr><th>rešenje</th><th>teško je kad</th><th>lako je kad</th></tr></thead><tbody>
          <tr><td>uzmi ili preskoči</td><td>podele nema, a brojevi su raznih veličina</td><td>ima mnogo sitnih brojeva, ili je jedan prevelik</td></tr>
          <tr><td>pamćenje</td><td>podele nema, a zbir je veliki</td><td>podela se nađe rano</td></tr>
          <tr><td>red unazad</td><td>zbir je veliki</td><td>zbir je mali</td></tr>
          <tr><td>bitovi</td><td>zbir je veliki, ali 64 puta blaže</td><td>zbir je mali</td></tr></tbody></table>`],
        ["Ako su brojevi ogromni", `
          <p>Tabela i bitovi zavise od <b>vrednosti</b> zbira, a ne od broja brojeva. Za brojeve od milijardu tabela bi imala milijarde polja. Tada je bolja rekurzija, ili podela brojeva na dve polovine čiji se zbirovi posle upare (${concept("susret-na-sredini", "Meet in the middle")}). Za ovaj problem se ne zna postupak koji je brz i za mnogo brojeva i za ogromne vrednosti.</p>`],
        ["Ako treba i sama podela", `
          <p>Jedan red kaže samo da li može. Za sam izbor treba zapamtiti red posle svakog broja, pa ići unazad: ako je zbir bio moguć i bez poslednjeg broja, on se preskače, a inače uzima. U bitovima je i to malo: 201 red po 1.256 bajtova, oko 250 KB.</p>`],
        ["Srodni zadaci", `
          <p><a href="../leetcode_0322_coin_change/index.html">Coin Change</a> ima istu tabelu, ali se svaki broj sme uzeti više puta, pa petlja ide naviše. U <a href="../leetcode_0377_combination_sum_4/index.html">Combination Sum IV</a> se broji i redosled, pa je zbir u spoljnoj petlji. Najopštiji oblik, sa težinom i vrednošću, je u algoritmu <a href="../../algorithms/knapsack/index.html">Knapsack</a>.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Pohlepno punjenje.</b> Nije tačno; prva scena pokazuje zašto.</li>
          <li><b>Tabela sa n redova.</b> Isti račun kao jedan red, a n puta više memorije.</li>
          <li><b>Spajanje jednakih brojeva.</b> Tri ista broja v mogu da se zamene sa v i 2v, a mogući zbirovi ostaju isti. Kad se mnogo brojeva ponavlja, pomeranja je tada manje. Za 200 raznih brojeva do 100 dobitak je mali, a kod se udvostruči.</li>
          <li><b>Skup zbirova u hash tabeli.</b> Isto što i red unazad, a upis zbira je skuplji od upisa jednog polja. Isplati se samo kad je zbirova malo, a vrednosti su ogromne.</li></ul>`],
      ],
    },
  });
})();
