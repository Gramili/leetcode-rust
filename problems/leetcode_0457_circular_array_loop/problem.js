// Circular Array Loop: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => (v < 0 ? "−" : "") + Math.abs(v);
  const signed = (v) => (v < 0 ? "−" : "+") + Math.abs(v);
  const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} i ${a.at(-1)}` : String(a[0]));
  const places = (n) => `${n} ${plural(n, "mesto", "mesta", "mesta")}`;
  const MAX_N = 8, LONGEST = 1000;

  // ---------- račun ----------
  const euclid = (v, n) => ((v % n) + n) % n;
  const next = (a, i) => euclid(i + a[i], a.length);
  /** Krug u koji vodi put od `start`, bez obzira na smer; mesta redom. */
  const cycleFrom = (a, start) => { const path = [start]; for (;;) { const to = next(a, path.at(-1)), at = path.indexOf(to); if (at >= 0) return path.slice(at); path.push(to); } };
  const good = (a, c) => c.length > 1 && c.every((i) => a[i] > 0 === a[c[0]] > 0);
  const firstGood = (a) => range(a.length).map((i) => cycleFrom(a, i)).find((c) => good(a, c));
  const where = (forward) => (forward ? "napred" : "nazad");
  const jump = (a, i) => `(${i} ${a[i] < 0 ? "−" : "+"} ${Math.abs(a[i])}) mod ${a.length} = ${next(a, i)}`;

  // ---------- crtanje ----------
  const CX = 215, CY = 192, R = 126, S = 44, PX = 440;
  const spot = (i, n, r = R) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / n; return [CX + r * Math.cos(t), CY + r * Math.sin(t)]; };
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "strong", size: 17, ...o });
  /**
   * Mesta po krugu, u smeru kazaljke na satu, i strelica od svakog do cilja. `look(i)` je stanje mesta,
   * `edge(i)` stanje strelice (null je sakriva), `text(i)` ono što trenutno piše u nizu.
   */
  function ring({ a }, look, { edge = () => "idle", text = (i) => show(a[i]) } = {}) {
    const n = a.length, wires = [], cells = [];
    for (let i = 0; i < n; i++) {
      const to = next(a, i), [x, y] = spot(i, n), [lx, ly] = spot(i, n, R + 47), state = edge(i), t = text(i);
      if (to !== i && state) {
        const [u, v] = spot(to, n), len = Math.hypot(u - x, v - y), dx = (u - x) / len, dy = (v - y) / len, off = 5;
        wires.push(mark.link("e" + i, x + dx * 26 - dy * off, y + dy * 26 + dx * off, u - dx * 28 - dy * off, v - dy * 28 + dx * off, { arrow: true, state }));
      }
      cells.push(mark.cell("p" + i, x - S / 2, y - S / 2, S, S, t, { round: true, size: String(t).length > 4 ? 12 : String(t).length > 2 ? 14 : 17, state: look(i) }));
      cells.push(label("i" + i, lx, ly + 5, to === i ? `${i} ↺` : i, { anchor: "middle" }));
    }
    return [...wires, ...cells];
  }
  /** Desni stubac: naslov, pa redovi. */
  const panel = (rows) => rows.flatMap((t, k) => (t == null ? [] : [k ? label("r" + k, PX, 70 + k * 30, t, { size: 15 }) : strong("r0", PX, 70, t)]));
  const result = (f) => (f.done ? [mark.cell("ans", PX, 270, 140, 46, f.answer ? "true" : "false", { size: 20, state: f.answer ? "found" : "compare" })] : []);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skokovi po nizu savijenom u krug", height: 384,
    lead: "Broj na svakom mestu kaže za koliko mesta se skače: pozitivan napred, negativan nazad, a iza poslednjeg mesta je opet prvo. Postoji li krug od <b>bar dva mesta</b> u kom su svi skokovi <b>istog smera</b>?",
    frames({ a }) {
      const n = a.length, f = [], c = firstGood(a), neg = range(n).find((i) => i + a[i] < 0 && next(a, i) !== i), long = range(n).find((i) => Math.abs(a[i]) > n && next(a, i) !== i), self = range(n).find((i) => next(a, i) === i);
      const mixed = range(n).map((i) => cycleFrom(a, i)).find((x) => x.length > 1 && !good(a, x));
      f.push({ head: "niz u krugu", say: `Niz ima ${places(n)}. Nacrtan je u krug, jer iza poslednjeg ide prvo. Spolja je redni broj mesta, a unutra broj iz niza. Sa svakog mesta vodi tačno jedna strelica.` });
      if (neg != null) f.push({ at: [neg], head: `sa mesta ${neg}`, rows: [`skok ${signed(a[neg])}, dakle nazad`, jump(a, neg)], say: `Sa mesta ${neg} se skače ${signed(a[neg])}. Zbir je ${show(neg + a[neg])}, a takvog mesta nema: brojanje se nastavlja sa kraja, i stiže se na ${next(a, neg)}. Ostatak pri deljenju mora da bude <b>od 0 do ${n - 1}</b>, a obično ${code("%")} bi ovde dalo ${show((neg + a[neg]) % n)}.` });
      if (long != null && long !== neg) f.push({ at: [long], head: `sa mesta ${long}`, rows: [`skok ${signed(a[long])}, duži od niza`, jump(a, long)], say: `Skok sme da bude duži od niza. Ceo krug od ${n} ne menja mesto, pa se računa samo ostatak: ${jump(a, long)}.` });
      if (self != null) f.push({ at: [self], bad: true, head: `mesto ${self} vodi na sebe`, rows: [`skok ${signed(a[self])} je ceo broj krugova`], say: `Skok ${signed(a[self])} se vrati na isto mesto ${self}. To je krug od jednog mesta, i on se <b>ne računa</b>.` });
      if (mixed) f.push({ at: mixed, bad: true, head: `${mixed.join(" → ")} → ${mixed[0]}`, rows: ["smer se usput menja"], say: `Ovo se vrti, ali jedan skok ide napred a drugi nazad. Smer mora da bude isti u celom krugu, pa se ni ovaj <b>ne računa</b>.` });
      f.push({ at: c ?? [], done: true, answer: !!c, head: c ? `${c.join(" → ")} → ${c[0]}` : "nema takvog kruga", rows: c ? [`${places(c.length)}, svi skokovi ${where(a[c[0]] > 0)}`] : [], say: c ? `Krug ${c.join(" → ")} → ${c[0]} ima ${places(c.length)}, a svi skokovi idu ${where(a[c[0]] > 0)}. Odgovor je <b>true</b>. Ne traži se koji je krug, nego samo da li postoji.` : "Svaki put se završi na mestu koje vodi na sebe, ili u krugu gde se smer menja. Odgovor je <b>false</b>." });
      return f;
    },
    draw(f, p) {
      const on = (i) => f.at?.includes(i), s = f.bad ? "compare" : f.done ? "found" : "active";
      return [...ring(p, (i) => (on(i) ? s : "idle"), { edge: (i) => (on(i) ? s : "idle") }), ...panel([f.head, ...(f.rows ?? [])]), ...result(f)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Primeri: ${code("[2, -1, 1, 2, 2]")} daje ${code("true")}, jer se ide 0 → 2 → 3 → 0, sve napred. ${code("[-1, -2, -3, -4, -5, 6]")} daje ${code("false")}: jedini krug je mesto 5, koje vodi na sebe. ${code("[1, -1, 5, 1, 4]")} daje ${code("true")}: 0 → 1 → 0 menja smer, ali 3 → 4 → 3 ne menja.</p>`],
      ["Šta je ovo zapravo", `
        <p>${concept("graf", "Graf")} u kom iz svakog čvora izlazi tačno jedna strelica. Ko krene odakle bilo i dovoljno dugo skače, sigurno se vrti: mesta je n, pa se posle n skokova neko ponovilo. Krug dakle <b>uvek</b> postoji. Pitanje je samo ima li među njima onog koji ispunjava oba uslova.</p>
        <p>Isto se traži u povezanoj listi, u zadacima <a href="../leetcode_0141_linked_list_cycle/index.html">141</a> i <a href="../leetcode_0142_linked_list_cycle_2/index.html">142</a>. Ovde su nova dva uslova, i to što se ne kreće sa jednog zadatog mesta, nego sa bilo kog.</p>`],
      ["Zašto sme da se stane čim se smer promeni", `
        <p>Obilazak koji je krenuo napred traži krug u kom su svi skokovi napred. Čim naiđe na skok nazad, njegov dalji put takav krug više ne može da zatvori bez tog mesta. Krug možda postoji dalje, u drugom smeru, ali njega će naći obilazak koji krene sa nekog njegovog mesta.</p>`],
      ["Zamka: ostatak negativnog broja", `
        <p>U Rustu je ${code("-1 % 5")} jednako −1, pa bi pretvaranje u ${code("usize")} dalo ogroman broj i program bi pukao. ${concept("div-euclid", "rem_euclid")} vraća ostatak od 0 naviše: za −1 i 5 to je 4. Oblik ${code("(at + step + n) % n")} nije dovoljan: za skok −1000 u nizu od 5 mesta zbir je i dalje negativan.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Mesta je od 1 do 5.000.</li>
        <li>Skokovi su od −1.000 do 1.000, i nijedan nije nula.</li>
        <li>Dodatno pitanje traži O(n) vremena i O(1) dodatne memorije.</li></ul>`],
    ],
  };

  // ---------- 1. iz svakog mesta ----------
  const each = {
    id: "iz_svakog", tab: "1. Iz svakog mesta", name: "Iz svakog mesta", file: "from_each", technique: ["Brute force", "Pigeonhole principle"], title: "Uspe li n skokova, krug postoji", height: 384,
    time: "O(n²)", space: "O(1)",
    lead: "Sa svakog mesta se kreće ispočetka i skače dok se smer ne promeni ili mesto ne pokaže na sebe. Ako uspe n skokova zaredom, neko mesto se ponovilo.",
    pro: "Ne menja niz i ne pamti ništa; brzo kad svaki put stane rano", con: "Dug put koji ne vodi u krug prolazi se ponovo sa svakog svog mesta",
    why: [["Prednost", "Brojač zamenjuje skup posećenih mesta."], ["Mana", "Ne uči iz neuspeha: mesto za koje se zna da ne valja proverava se opet."]],
    frames({ a }) {
      const n = a.length, f = [];
      let total = 0;
      f.push({ path: [], total, head: "skokova: 0", hl: ["(0..n).any(survives)"], say: `Početak može da bude bilo koje od ${n} mesta. Čim jedan uspe, ostali se ne proveravaju.` });
      for (let s = 0; s < n; s++) {
        const path = [s];
        let at = s, ok = true;
        for (let k = 1; k <= n; k++) {
          const to = next(a, at);
          total++;
          if (to === at || a[to] > 0 !== a[s] > 0) {
            ok = false;
            f.push({ s, path: [...path], stop: to, total, head: `početak: ${s}`, rows: [`smer: ${where(a[s] > 0)}`, jump(a, at), to === at ? "vodi na sebe" : "smer se menja"], hl: ["if to == at || (nums[to] > 0) != (nums[start] > 0) {"], say: `${k === 1 ? `Početak ${s}, smer ${where(a[s] > 0)}. ` : ""}${to === at ? `Mesto ${at} vodi na sebe, pa ovaj početak otpada.` : `Sa ${at} se stiže na ${to}, a tamo je ${signed(a[to])}: smer se menja, i ovaj početak otpada.`}` });
            break;
          }
          const back = path.includes(to), firstBack = back && !path.slice(0, -1).includes(at) ;
          path.push(to); at = to;
          f.push({ s, path: [...path], cur: to, k, total, head: `početak: ${s}`, rows: [`smer: ${where(a[s] > 0)}`, `skok ${k} od ${n}`, `na mestu ${to}`], hl: ["let to = next(at);", "at = to;"], say: `${k === 1 ? `Početak ${s}, smer ${where(a[s] > 0)}. ` : ""}Skok ${k}: ${jump(a, path.at(-2))}, isti smer.${firstBack && k < n ? " Ovde se već bilo, ali rešenje to ne zna, jer ne pamti put. Zato broji dalje." : ""}` });
        }
        if (ok) {
          f.push({ s, path, win: cycleFrom(a, s), total, done: true, answer: true, head: `početak: ${s}`, rows: [`uspelo svih ${n} skokova`], hl: ["for _ in 0..n {"], say: `Uspelo je ${n} ${plural(n, "skok", "skoka", "skokova")}, pa je put prošao kroz ${n + 1} mesta, a različitih ima samo ${n}. Neko se ponovilo, dakle krug postoji, i ceo je istog smera. Odgovor je <b>true</b>.` });
          return f;
        }
      }
      f.push({ path: [], total, done: true, answer: false, head: `skokova: ${total}`, hl: ["pub fn circular_array_loop"], say: `Nijedan početak nije uspeo. Odgovor je <b>false</b>, posle ${total} ${plural(total, "skoka", "skoka", "skokova")}.` });
      return f;
    },
    draw(f, p) {
      const on = (i) => f.path.includes(i), look = (i) => (f.win?.includes(i) ? "found" : i === f.stop ? "compare" : i === f.cur || (f.stop != null && i === f.path.at(-1)) ? "active" : on(i) ? "seen" : "idle");
      const used = (i) => f.path.some((v, k) => v === i && (k < f.path.length - 1 || f.stop != null));
      return [...ring(p, look, { edge: (i) => (f.win?.includes(i) ? "found" : used(i) ? "active" : "idle") }), ...panel([f.head, ...(f.rows ?? [])]), ...(f.s != null ? [label("tot", PX, 240, `skokova ukupno: ${f.total}`)] : []), ...result(f)];
    },
    article: [
      ["Ideja", `<p>Uslov o istom smeru se proverava usput, pa ostaje pitanje kad stati ako sve ide dobro. Odgovor daje ${concept("golubiji-princip", "golubiji princip")}: posle n skokova je posećeno n + 1 mesta, računajući i početak, a različitih ima n.</p>`],
      ["Zašto je tačno", `<p>Ako n skokova uspe, dva puta se bilo na istom mestu. Deo puta između ta dva puta je krug. Svi njegovi skokovi su istog smera, i nijedan ne vodi na sopstveno mesto, pa ima bar dva mesta. Obrnuto, ako dobar krug postoji, početak sa bilo kog njegovog mesta nikad ne stane.</p>`],
      ["Složenost", `<p><b>Vreme, O(n²).</b> Najgore je kad su svi skokovi +1, a poslednje mesto vraća: put od mesta i ima n − i skokova, i svi se ponavljaju. Za 5.000 mesta je to oko 12,5 miliona skokova. <b>Memorija, O(1)</b>.</p>`],
      ["Kad je dovoljno dobro", `<p>Kad putevi staju rano, na primer kad se smer često menja, svaki početak košta skok ili dva. Tada nema šta da se uštedi pamćenjem, a pamćenje i samo nešto košta.</p>`],
      ["Skup umesto brojača", `<p>Uobičajen oblik pamti posećena mesta tekućeg puta u ${concept("hashset", "HashSet")}, i staje čim se neko ponovi. Krug nađe nešto ranije, ali najgori slučaj ostaje kvadratan, a uz svaki skok ide i heširanje.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("next")} i ${code("survives")} su zatvorene funkcije koje čitaju ${code("nums")} i ${code("n")} iz okoline.</li>
        <li>${concept("any-i-all", "any")} staje na prvom početku koji uspe.</li></ul>`],
    ],
  };

  // ---------- 2. spori i brzi ----------
  const floyd = {
    id: "spori_brzi", tab: "2. Spori i brzi", name: "Spori i brzi pokazivač", file: "slow_fast", technique: ["Slow and fast pointers", "In-place modification"], title: "Brzi stigne sporog, ili se put briše", height: 384,
    time: "O(n)", space: "O(1)",
    lead: "Brzi pokazivač skače po dvaput, spori po jednom. Ako se sretnu, krug postoji. Ako brzi zapne, ceo put se popuni nulama, pa ga niko više ne prolazi.",
    pro: "Ne zavisi od toga koliko su skokovi veliki: nula u ulazu ne postoji, pa je slobodna za oznaku", con: "Kroz isti put idu i brzi i spori, a posle neuspeha još i brisanje",
    why: [["Prednost", "Odgovara na dodatno pitanje: linearno, bez dodatne memorije."], ["Mana", "Više posla po mestu od obilaska koji oznake ostavlja odmah."]],
    frames({ a }) {
      const n = a.length, f = [], x = [...a];
      let told = false;
      const step = (at, fw) => { if (x[at] === 0 || x[at] > 0 !== fw) return null; const to = next(x, at); return to === at ? null : to; };
      const reason = (at, fw) => (x[at] === 0 ? `mesto ${at} je obrisano` : x[at] > 0 !== fw ? `na mestu ${at} se smer menja` : `mesto ${at} vodi na sebe`);
      f.push({ x: [...x], head: "nums", hl: ["let mut nums = nums;"], say: "Niz sme da se menja. Nula u njemu ne postoji, pa će značiti „odavde nema kruga“." });
      for (let s = 0; s < n; s++) {
        if (x[s] === 0) { f.push({ x: [...x], s, skip: true, head: `početak: ${s}`, rows: ["obrisano, preskače se"], hl: ["if nums[at] == 0 || (nums[at] > 0) != forward {"], say: `Mesto ${s} je već obrisano. Brzi ne može ni prvi skok, pa se odmah ide dalje.` }); continue; }
        const fw = x[s] > 0;
        let slow = s, fast = s;
        f.push({ x: [...x], s, slow, fast, head: `početak: ${s}`, rows: [`smer: ${where(fw)}`, "oba na početku"], hl: ["let (mut slow, mut fast) = (start, start);"], say: `Početak ${s}, smer ${where(fw)}. Oba pokazivača kreću odavde.` });
        for (;;) {
          const m = step(fast, fw), to = m == null ? null : step(m, fw);
          if (to == null) { f.push({ x: [...x], s, slow, fast, stuck: m ?? fast, head: `početak: ${s}`, rows: [`smer: ${where(fw)}`, "brzi je zapeo:", reason(m ?? fast, fw)], hl: ["return None;", "(to != at).then_some(to)"], say: `Brzi ne može ${m == null ? "dalje" : "drugi skok"}: ${reason(m ?? fast, fw)}. Sa ovog početka kruga nema.` }); break; }
          fast = to; slow = next(x, slow);
          if (slow === fast) { f.push({ x: [...x], s, slow, fast, win: cycleFrom(a, slow), done: true, answer: true, head: `početak: ${s}`, rows: [`susret na mestu ${slow}`], hl: ["if slow == fast {"], say: `Oba su na mestu ${slow}. Brzi je do njega mogao da dođe samo tako što je obišao krug i stigao sporog s leđa. Svi skokovi su bili istog smera. Odgovor je <b>true</b>.` }); return f; }
          f.push({ x: [...x], s, slow, fast, head: `početak: ${s}`, rows: [`smer: ${where(fw)}`, `spori na ${slow}, brzi na ${fast}`], hl: ["fast = to;", "slow = (slow as i32 + nums[slow]).rem_euclid(nums.len() as i32) as usize;"], say: `Brzi ide preko ${m} na ${fast}, spori na ${slow}.` });
        }
        const gone = [], end = f.at(-1).stuck, turned = x[end] !== 0 && x[end] > 0 !== fw ? { at: end } : null;
        for (let at = s, to; (to = step(at, fw)) != null; at = to) { x[at] = 0; gone.push(at); }
        if (gone.length) { f.push({ x: [...x], s, gone, head: `početak: ${s}`, rows: [`obrisano: ${gone.join(", ")}`], hl: ["nums[at] = 0;"], say: `Isti put još jednom, i na ${gone.length === 1 ? "mesto" : "mesta"} ${list(gone)} ide nula.${told ? "" : " Odatle vodi samo ovaj put, a on ne završava u krugu."}${turned ? ` Mesto ${turned.at} ostaje: tamo se smer menja, pa ono možda pripada krugu u drugom smeru.` : ""}` }); told = true; }
      }
      f.push({ x: [...x], done: true, answer: false, head: "svi počeci su probani", hl: ["pub fn circular_array_loop"], say: "Nijedan početak nije dao susret. Odgovor je <b>false</b>." });
      return f;
    },
    draw(f, p) {
      const look = (i) => (f.win?.includes(i) ? "found" : f.gone?.includes(i) ? "compare" : i === f.stuck ? "compare" : i === f.fast || i === f.slow || (f.skip && i === f.s) ? "active" : f.x[i] === 0 ? "ghost" : "idle");
      const m = [...ring(p, look, { text: (i) => show(f.x[i]), edge: (i) => (f.win?.includes(i) ? "found" : f.x[i] === 0 ? null : "idle") }), ...panel([f.head, ...(f.rows ?? [])]), ...result(f)];
      if (f.slow != null) m.push(label("sl", PX, 216, "spori"), mark.cell("slow", PX + 56, 196, 44, 32, f.slow, { size: 16, state: "seen" }), label("fl", PX + 130, 216, "brzi"), mark.cell("fast", PX + 176, 196, 44, 32, f.fast, { size: 16, state: "active" }));
      return m;
    },
    article: [
      ["Ideja", `<p>${concept("spori-i-brzi-pokazivac", "Spori i brzi pokazivač")} otkriva krug bez pamćenja puta, kao u zadacima 141, 142, <a href="../leetcode_0202_happy_number/index.html">202</a> i <a href="../leetcode_0287_find_the_duplicate_number/index.html">287</a>. Tamo postoji jedan početak. Ovde ih je n, pa bi bez brisanja i ovo bilo O(n²).</p>`],
      ["Zašto se sretnu", `<p>Kad su oba u krugu, brzi se u svakom koraku približi sporom za jedno mesto. Razmak je manji od dužine kruga, pa posle najviše toliko koraka postane nula. Ne može da ga preskoči, jer se razmak smanjuje baš za jedan.</p>`],
      ["Zašto put sme da se obriše", `<p>Iz svakog mesta vodi tačno jedna strelica. Ko god kasnije stigne na neko od obrisanih mesta, nastavio bi <b>istim</b> putem i zapeo na istom mestu. Dakle nijedno od njih nije u dobrom krugu, i nijedan put kroz njih ne vodi u dobar krug istog smera. A put drugog smera na njima ionako staje.</p>`],
      ["Šta ne sme da se obriše", `<p>Mesto na kom se smer promenio. Za obilazak napred je ono kraj, ali možda pripada krugu nazad. U nizu ${code("[1, 1, -3, 5, -2]")} obilazak od 0 zapne na mestu 2, a baš ono je u krugu 2 → 4 → 2.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: neuspešan put dužine d košta najviše nekoliko puta d skokova, i d mesta zauvek ispadne. <b>Memorija, O(1)</b>; ulaz se menja. U Rustu funkcija dobija niz u vlasništvo, pa pozivalac to ne vidi.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("step")} vraća ${code("Option<usize>")}: sva tri razloga za stajanje su na jednom mestu.</li>
        <li>${code("and_then")} nadovezuje drugi skok samo ako je prvi uspeo.</li>
        <li>${code("(to != at).then_some(to)")} pretvara uslov u ${code("Some")} ili ${code("None")}.</li></ul>`],
    ],
  };

  // ---------- 3. oznaka obilaska ----------
  const marks = {
    id: "oznaka_obilaska", tab: "3. Oznaka obilaska", name: "Oznaka obilaska", file: "tour_marks", best: true, technique: ["Three-color DFS", "In-place modification"], title: "Svoja oznaka je krug, tuđa je ćorsokak", height: 384,
    time: "O(n)", space: "O(1)",
    lead: "Svaki obilazak na mesta kroz koja prođe upiše svoj broj, preko skoka koji je već pročitao. Ko naiđe na svoj broj, zatvorio je krug. Ko naiđe na tuđ, ušao je u deo za koji se zna da ne valja.",
    pro: "Kroz svako mesto se prođe jednom; najbrže na dugim putevima bez kruga", con: "Oslanja se na granicu iz zadatka: skok nije duži od 1.000",
    why: [["Zašto je izabrano", "Linearno i bez dodatne memorije, a skokova ima manje nego kod dva pokazivača."], ["Ključ", "Skok je posle čitanja nepotreban, pa njegovo mesto u nizu može da nosi oznaku."]],
    frames({ a }) {
      const n = a.length, f = [], x = [...a];
      let own = false, foreign = false, turn = false;
      f.push({ x: [...x], head: "nums", rows: [`oznake su od ${LONGEST + 1} naviše`], hl: ["const LONGEST: i32 = 1000;"], say: `Skokovi su od −${LONGEST} do ${LONGEST}. Sve veće od toga je slobodno, pa obilazak sa mesta s kao oznaku koristi ${LONGEST + 1} + s.` });
      for (let s = 0; s < n; s++) {
        const fw = x[s] > 0, tag = LONGEST + 1 + s;
        for (let at = s, from = null; ;) {
          const v = x[at], head = `obilazak ${s}, oznaka ${tag}`, base = { x: [...x], s, at, head }, open = from == null ? `Obilazak ${s}` : `Mesto ${at}`;
          if (v === tag) {
            f.push({ ...base, win: cycleFrom(a, at), done: true, answer: true, rows: [`na mestu ${at} je ${v}: moja`], hl: ["if step == mark {"], say: `Na mestu ${at} piše ${v}, a to je oznaka <b>baš ovog</b> obilaska. Bio je ovde i vratio se, sve vreme u istom smeru. Odgovor je <b>true</b>.` });
            return f;
          }
          if (v > LONGEST) {
            f.push({ ...base, stop: true, rows: [`na mestu ${at} je ${v}: tuđa`], hl: ["if step > LONGEST || (step > 0) != forward {"], say: `${open}: tu je ${v}, oznaka obilaska ${v - LONGEST - 1}.${foreign ? " Ćorsokak." : ` On je kroz ovo mesto prošao i kruga nije našao, a odavde vodi samo jedan put. Dakle ni ovaj ga neće naći.${from == null ? "" : " Da se pamti samo „posećeno“, ovo bi izgledalo kao krug."}`}` });
            foreign = true; break;
          }
          if (v > 0 !== fw) {
            f.push({ ...base, stop: true, rows: [`smer: ${where(fw)}`, `na mestu ${at} je ${signed(v)}: okret`], hl: ["if step > LONGEST || (step > 0) != forward {"], say: `Mesto ${at} ima ${signed(v)}, a obilazak ide ${where(fw)}. Staje se.${turn ? "" : " Oznaka se ovde <b>ne upisuje</b>: ovo mesto možda pripada krugu u drugom smeru, i kasnije će dobiti svoj obilazak."}` });
            turn = true; break;
          }
          const to = next(x, at);
          if (to === at) {
            f.push({ ...base, stop: true, rows: [`smer: ${where(fw)}`, jump(x, at), "vodi na sebe"], hl: ["if to == at {"], say: `${open}: skok ${signed(v)} vraća na isto mesto. Krug od jednog mesta se ne računa, pa se staje.` });
            break;
          }
          x[at] = tag;
          f.push({ x: [...x], s, at, went: at, head, rows: [`smer: ${where(fw)}`, jump(a, at), `na mesto ${at} ide ${tag}`], hl: ["let to = (at as i32 + step).rem_euclid(n) as usize;", "nums[at] = mark;"], say: from == null ? `Obilazak ${s}, smer ${where(fw)}. Pročita se skok ${signed(v)}, izračuna cilj ${to}, i tek onda se preko skoka upiše ${tag}.` : `Mesto ${at}: skok ${signed(v)} vodi na ${to}. Upisuje se ${tag}.` });
          from = at; at = to;
        }
      }
      f.push({ x: [...x], done: true, answer: false, head: "svi obilasci su stali", hl: ["pub fn circular_array_loop"], say: "Nijedan obilazak nije naišao na svoju oznaku. Odgovor je <b>false</b>." });
      return f;
    },
    draw(f, p) {
      const tag = LONGEST + 1 + f.s, look = (i) => (f.win?.includes(i) ? "found" : i === f.at ? (f.stop ? "compare" : "active") : f.x[i] === tag ? "seen" : f.x[i] > LONGEST ? "ghost" : "idle");
      return [...ring(p, look, { text: (i) => show(f.x[i]), edge: (i) => (f.win?.includes(i) ? "found" : f.x[i] === tag ? "active" : f.x[i] > LONGEST ? "dim" : "idle") }), ...panel([f.head, ...(f.rows ?? [])]), ...result(f)];
    },
    article: [
      ["Ideja", `<p>To je ${concept("dfs-sa-tri-boje", "obilazak sa tri boje")}, samo što je iz svakog mesta jedna strelica, pa rekurzija ne treba. Mesto bez oznake je novo. Mesto sa mojom oznakom je na tekućem putu. Mesto sa tuđom je završeno.</p>`],
      ["Zašto tuđa oznaka znači ćorsokak", `<p>Obilazak koji nađe krug odmah završi celu funkciju. Dakle svi raniji obilasci su stali bez kruga. Sa njihovih mesta vodi samo jedan put, i on se završio na okretu, na mestu koje vodi na sebe, ili na još starijoj oznaci. Ko na takvo mesto stigne kasnije, ide istim putem.</p>
        <p>Može li novi obilazak da bude suprotnog smera od onog koji je oznaku ostavio? Može, i onda bi na tom mestu ionako stao zbog okreta. Zato znak skoka posle upisa više nije potreban.</p>`],
      ["Zašto oznaka mora da nosi broj obilaska", `<p>Obično „posećeno“ ne razlikuje dva slučaja: vratio sam se na svoj put, i naišao sam na nečiji stari. Prvo je krug, drugo nije. Umesto brojeva bi mogle i dve boje, ali bi posle svakog neuspelog obilaska put morao da se prođe još jednom i prefarba. Broj obilaska to rešava sam od sebe.</p>`],
      ["Zašto se mesto okreta ne obeležava", `<p>Oznaka znači „odavde sigurno ne vodi u krug“, a za mesto okreta se to još ne zna. Ono dobija svoj obilazak kad ${code("start")} stigne do njega.</p>`],
      ["Složenost", `<p><b>Vreme, O(n)</b>: svako mesto dobije oznaku najviše jednom, a svaki obilazak napravi najviše još jedno čitanje, ono na kom stane. To je najviše 2n čitanja. <b>Memorija, O(1)</b>: oznake stoje u samom nizu.</p>`],
      ["Kad granice skoka nema", `<p>Rešenje se oslanja na to da nijedan skok nije veći od 1.000. Bez te granice oznake idu u poseban niz, i sve ostalo ostaje isto, uz O(n) memorije. Tako treba i kad ulaz ne sme da se menja. U merenju je i taj oblik.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("start")} već obeležen ranije: ${code("nums[start] > 0")} je tada tačno, jer su oznake pozitivne, ali prvi uslov u petlji to odmah prepozna kao tuđe.</li>
        <li>${concept("div-euclid", "rem_euclid")} vraća ostatak od 0 do n − 1 i za skokove nazad.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 457, title: "Circular Array Loop", difficulty: "Srednje", url: "https://leetcode.com/problems/circular-array-loop/",
    meta: {
      date: "2026-12-30",
      card: "krug-u-lancu",
      summary: "Postoji li u kružnom nizu skokova krug od bar dva mesta, sav u istom smeru.",
      topics: ["Array", "Graph", "Modular arithmetic"],
      techniques: ["Brute force", "In-place modification", "Pigeonhole principle", "Slow and fast pointers", "Three-color DFS"],
      structures: ["Vec"],
      rust: ["any and all", "const", "div_euclid", "while let"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Ćorsokaci, pa krug nazad", values: { a: "1, 1, -3, 5, -6, -9, -1, -8" } },
        { label: "LeetCode 1", values: { a: "2, -1, 1, 2, 2" } },
        { label: "LeetCode 2: mesto vodi na sebe", values: { a: "-1, -2, -3, -4, -5, 6" } },
        { label: "LeetCode 3: jedan krug menja smer", values: { a: "1, -1, 5, 1, 4" } },
        { label: "Krug iza okreta", values: { a: "1, 1, -3, 5, -2" } },
        { label: "Dug put bez kruga", values: { a: "1, 1, 1, 1, 1, 1, 1, -1" } },
        { label: "Skokovi duži od niza", values: { a: "1000, -1000, 999" } },
        { label: "Jedno mesto", values: { a: "1" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").replace(/[[\]+]/g, "").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > LONGEST || +s === 0)) throw new Error("niz: skokovi su celi brojevi od −1000 do 1000, bez nule.");
        return { a: items.map(Number) };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), top = rnd() < 0.2 ? LONGEST : 1 + Math.floor(rnd() * 10), lean = rnd();
        return { a: Array.from({ length: n }, () => (1 + Math.floor(rnd() * top)) * (rnd() < lean ? 1 : -1)) };
      },
      /** Nezavisno od scena: sa svakog mesta hodaj istim smerom; dobar krug je onaj koji se vrati na početak posle bar dva skoka. */
      valid({ a }, answer) {
        const n = a.length;
        let any = false;
        for (let s = 0; s < n; s++) {
          let at = s, k = 0;
          do { if (a[at] > 0 !== a[s] > 0) { k = -1; break; } at += a[at]; while (at < 0) at += n; while (at >= n) at -= n; k++; } while (at !== s && k <= n);
          if (at === s && k > 1) any = true;
        }
        return any === answer;
      },
    },
    scenes: [task, each, floyd, marks],
    compare: {
      nLabel: "broj mesta", race: [10, 100, 1000, 5000],
      layouts: [["chain", "dug put bez kruga"], ["circle", "jedan veliki krug"], ["turns", "smer se stalno menja"], ["random", "nasumični skokovi"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Prva tri rasporeda su u svakom pozivu zaokrenuta za slučajan broj mesta, a nasumični skokovi su svaki put drugi, od −1.000 do 1.000. U vreme ulazi i oslobađanje niza. Najveća veličina, 5.000, je i granica iz zadatka.",
      verdictTitle: "Izabrano: oznaka obilaska",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 5000, c = at("chain", N), o = at("circle", N), u = at("turns", N), r = at("random", N);
        const names = { from_each: "iz svakog mesta", slow_fast: "spori i brzi" }, kinds = { chain: "dug put", circle: "veliki krug", turns: "smer se menja", random: "nasumično" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((b) => Object.keys(names).filter((k) => b[k] < b.tour_marks * 0.97).map((k) => `${names[k]}, ${kinds[l]}, n = ${num(b.n)}: ${t(b[k])} prema ${t(b.tour_marks)}`)));
        return `<p>O(n) vremena i O(1) dodatne memorije. Za ${num(N)} mesta u najgorem merenom rasporedu ${t(Math.max(c.tour_marks, o.tour_marks, u.tour_marks, r.tour_marks))}.</p>
        <ul><li><b>Zašto ne iz svakog mesta:</b> na dugom putu bez kruga ${t(c.from_each)} prema ${t(c.tour_marks)}, dakle ${x(c.from_each, c.tour_marks)} puta duže. Na ostala tri rasporeda takve razlike nema: odnos njegovog i izabranog vremena je ${x(o.from_each, o.tour_marks)} na velikom krugu, ${x(u.from_each, u.tour_marks)} kad se smer menja i ${x(r.from_each, r.tour_marks)} na nasumičnim skokovima. Tamo se ili brzo nađe krug, ili putevi stanu rano.</li>
        <li><b>Zašto ne spori i brzi:</b> ista složenost i ista memorija, a za ${num(N)} mesta je sporije ${x(c.slow_fast, c.tour_marks)} puta na dugom putu, ${x(o.slow_fast, o.tour_marks)} na velikom krugu, ${x(u.slow_fast, u.tour_marks)} kad se smer menja i ${x(r.slow_fast, r.tour_marks)} na nasumičnim skokovima. Svaki skok je jedno deljenje, a on ih pravi više.</li>
        <li><b>Oznake u posebnom nizu</b>, bez menjanja ulaza: ${t(c.side_marks)} na dugom putu i ${t(r.side_marks)} na nasumičnim, prema ${t(c.tour_marks)} i ${t(r.tour_marks)}.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini nije više od 3 % sporije."} Kad svaki put stane posle jednog skoka, oznake se upisuju, a jedva da ih iko iskoristi.</li></ul>`;
      },
      article: [
        ["Koliko puta se prođe kroz isto mesto", `
          <table><thead><tr><th>rešenje</th><th>neuspešan put od d mesta</th><th>šta ostaje posle njega</th></tr></thead><tbody>
          <tr><td>iz svakog mesta</td><td>jednom, ali opet za svaki početak na njemu</td><td>ništa</td></tr>
          <tr><td>spori i brzi</td><td>brzi jednom, spori do pola, brisanje jednom</td><td>nule</td></tr>
          <tr><td>oznaka obilaska</td><td>jednom</td><td>broj obilaska</td></tr></tbody></table>
          <p>Kad krug postoji, brzi pokazivač pre susreta može da ga obiđe i više puta, dok obilazak sa oznakom stane čim se prvi put vrati.</p>`],
        ["Kad su dva pokazivača ipak pravi izbor", `
          <p>Kad nema gde da se upiše oznaka: sledeće stanje se <b>računa</b>, a ne čita iz niza, ili je ulaz samo za čitanje i prevelik za poseban niz oznaka. Tada nema ni brisanja, pa se provera radi za jedan početak, kao u zadatku <a href="../leetcode_0202_happy_number/index.html">202</a>.</p>`],
        ["Gde se to sreće", `
          <p>Tabela u kojoj svaki red pokazuje na najviše jedan drugi: preusmeravanja, alijasi, zamene na poslu. Provera cele tabele odjednom je baš ovaj postupak, a broj obilaska uz svaki red je dovoljan da se svaki pročita jednom.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Skup posećenih mesta za svaki početak.</b> Isti red veličine kao prvo rešenje, uz heširanje.</li>
          <li><b>Skidanje listova.</b> Mesta u koja niko ne ulazi se redom uklanjaju, pa ostanu samo krugovi. Linearno je, ali traži niz sa brojem ulaza i red, a posle toga još i proveru smera svakog kruga.</li>
          <li><b>Poseban prolaz za napred i poseban za nazad.</b> Isti obilazak dva puta, svaki put sa pola mesta. Smer se lakše proverava u istom prolazu.</li></ul>`],
      ],
    },
  });
})();
