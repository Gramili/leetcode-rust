// Count of Smaller Numbers After Self: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const list = (a) => `[${a.map(show).join(", ")}]`;
  const MAX_N = 8, MAX_SPAN = 10;

  // ---------- račun ----------
  const byDefinition = (a) => a.map((x, i) => a.slice(i + 1).filter((y) => y < x).length);
  const total = (a) => a.reduce((s, v) => s + v, 0);
  const low = (i) => i & -i;

  // ---------- crtanje ----------
  const CW = 72, X = (i, n) => (W - n * CW) / 2 + i * CW + 2, mid = (i, n) => X(i, n) + (CW - 4) / 2;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  const box = (key, at, n, y, v, state, o = {}) => mark.cell(key, X(at, n), y, CW - 4, 38, v == null ? "" : show(v), { size: 17, state: v == null ? "ghost" : state, ...o });
  /** Red polja; null je prazno mesto. Ime reda stoji iznad, levo. */
  const row = (key, y, name, values, look) => [label(key + "l", 24, y - 8, name), ...values.map((v, i) => box(key + i, i, values.length, y, v, look(i)))];
  const index = (n, y) => range(n).map((i) => label("ix" + i, mid(i, n), y, i, { anchor: "middle", size: 11 }));

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko je manjih ostalo desno", height: 270,
    lead: "Za svaki broj niza treba prebrojati koliko je brojeva <b>desno</b> od njega <b>strogo manje</b>.",
    frames({ a }) {
      const n = a.length, A = byDefinition(a), f = [];
      f.push({ say: `Niz ima ${numbers(n)}, pa i odgovor ima toliko. Svako mesto gleda samo ono što je desno od njega.` });
      const twin = range(n).find((i) => a.indexOf(a[i], i + 1) > 0);
      const picked = [...new Set([0, twin, n - 1].filter((i) => i != null))].sort((p, q) => p - q);
      for (const i of picked) {
        const right = a.slice(i + 1), small = right.filter((y) => y < a[i]);
        f.push({ at: i, say: !right.length ? `Poslednji broj nema ničega desno od sebe, pa je njegov odgovor uvek 0.`
          : `Mesto ${i}, broj ${show(a[i])}: desno ${small.length ? `${plural(small.length, "je manji", "su manja", "je manjih")} ${small.map(show).join(", ")}, dakle odgovor je ${small.length}` : "nema nijednog manjeg, pa je odgovor 0"}.${i === twin ? ` Desno stoji još jedan broj ${show(a[i])}, ali on <b>nije manji</b> i ne računa se.` : ""}` });
      }
      f.push({ pairs: true, say: `Zbir svih odgovora je ${total(A)}. To je broj parova koji stoje pogrešnim redom, veći pa manji. Takav par se zove <b>inverzija</b>, a ovde se traži po jedan sabirak za svako mesto.` });
      f.push({ done: true, answer: A, say: `Odgovor je <b>${list(A)}</b>.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, A = byDefinition(a);
      const look = (i) => (f.at == null ? "idle" : i === f.at ? "active" : i < f.at ? "dim" : a[i] < a[f.at] ? "found" : "seen");
      const known = f.pairs || f.done;
      return [...row("a", 40, "nums", a, look), ...index(n, 92), ...row("r", 142, "odgovor", A.map((v, i) => (known || i === f.at ? v : null)), () => (f.done ? "found" : "seen")),
        center("c", 228, f.done ? "gotovo" : f.pairs ? `${A.join(" + ")} = ${total(A)}` : f.at == null ? "manji i desno, oba uslova zajedno" : `manjih desno od mesta ${f.at}: ${A[f.at]}`)];
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Za ${code("[5, 2, 6, 1]")} odgovor je ${code("[2, 1, 1, 0]")}. Desno od 5 su 2, 6 i 1, a manji su 2 i 1. Desno od 2 je manji samo 1, i isto tako desno od 6. Za ${code("[-1, -1]")} odgovor je ${code("[0, 0]")}, jer jednak broj nije manji.</p>`],
      ["Dva uslova odjednom", `
        <p>Broj se računa samo ako je i <b>desno</b> i <b>manji</b>. Teškoća je što su to dva različita poretka: po mestu i po vrednosti. Ceo posao se svodi na to da se jedan od njih potroši redosledom obilaska, pa da ostane samo drugi.</p>
        <ul><li>Ko ide zdesna nalevo, u svakom trenutku je video tačno ono što je desno. Ostaje pitanje „koliko je viđenih manje od x“.</li>
        <li>Ko sortira spajanjem, u svakom spajanju zna da je cela desna polovina desno od leve. I tu ostaje samo poređenje vrednosti.</li></ul>`],
      ["Šta su inverzije", `
        <p>Par mesta i &lt; j u kom je levi broj veći zove se inverzija. Zbir svih odgovora je njihov ukupan broj, i on meri koliko je niz daleko od uređenog. Opširnije je na stranici ${concept("inverzije", "Inversions")}.</p>`],
      ["Granice iz zadatka", `
        <p>Niz ima od 1 do 100.000 brojeva, svaki od −10.000 do 10.000. Parova može da bude skoro pet milijardi, pa ne smeju da se broje jedan po jedan. Različitih vrednosti ima najviše 20.001, i to izabrano rešenje koristi.</p>
        <p>Najveći odgovor za jedno mesto je 99.999, pa staje u ${code("i32")}. <b>Zbir</b> svih ne bi stao, ali ga zadatak ne traži.</p>`],
      ["Zamke", `
        <ul><li><b>Jednaki brojevi.</b> „Manji“ je strogo. U svakom rešenju postoji jedno poređenje koje to odlučuje, i pogrešan znak u njemu se na nizu bez ponavljanja uopšte ne vidi.</li>
        <li><b>Odgovor ide na polazno mesto.</b> Kad se brojevi usput premeštaju, uz svaki mora da ide i podatak odakle je.</li></ul>`],
    ],
  };

  // ---------- 1. gruba sila ----------
  const brute = {
    id: "gruba_sila", tab: "1. Gruba sila", name: "Gruba sila", file: "brute_force", technique: ["Brute force"], title: "Za svako mesto ceo ostatak niza", height: 270,
    time: "O(n²)", space: "O(1)",
    lead: "Za svaki broj se prođe sve što je desno od njega i prebroji ono što je manje. Ništa se ne pamti za sledeće mesto.",
    pro: "Prepisan tekst zadatka; na nizu do stotinak brojeva niko nije brži", con: "Za 100.000 brojeva je to pet milijardi poređenja",
    why: [["Prednost", "Bez ijedne pomoćne strukture. Prevodilac poređenja radi po nekoliko odjednom."], ["Mana", "Posao raste sa kvadratom dužine, a susedna mesta gledaju skoro iste brojeve."]],
    frames({ a }) {
      const n = a.length, f = [], made = [];
      let count = 0;
      f.push({ made: [], count, hl: ["let mut answer = Vec::with_capacity(nums.len());"], say: "Odgovor je prazan. Mesta se obrađuju sleva nadesno, svako nezavisno od ostalih." });
      for (let i = 0; i < n; i++) {
        let small = 0;
        for (let j = i + 1; j < n; j++) {
          count++;
          if (a[j] < a[i]) small++;
          if (i === 0) f.push({ made: [], count, at: 0, upto: j, now: j, small, hl: ["nums[i + 1..].iter().filter(|&&y| y < x).count();"], say: a[j] < a[0] ? `${show(a[j])} &lt; ${show(a[0])}: manji je, pa je do sada ${small}.` : a[j] === a[0] ? `${show(a[j])} je jednak, a ne manji. Broj ostaje ${small}.` : `${show(a[j])} je veći od ${show(a[0])}. Broj ostaje ${small}.` });
        }
        made.push(small);
        f.push({ made: [...made], count, at: i, upto: n - 1, small, hl: ["answer.push(smaller as i32);"], say: i === n - 1 ? `Desno od poslednjeg mesta je prazan deo niza, i u njemu je 0 manjih. Za to ne treba poseban uslov.` : i === 0 ? `Prvi odgovor je ${small}, posle ${n - 1} ${plural(n - 1, "poređenja", "poređenja", "poređenja")}.` : `Mesto ${i} kreće ispočetka. Desno je još ${numbers(n - 1 - i)}, a manjih od ${show(a[i])} ima ${small}.` });
      }
      f.push({ made, count, done: true, answer: made, hl: ["pub fn count_smaller"], say: `Odgovor je <b>${list(made)}</b>, posle ${n} · ${n - 1} / 2 = ${count} poređenja.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      const look = (i) => (f.at == null ? (f.done ? "seen" : "idle") : i === f.at ? "active" : i < f.at ? "dim" : i > f.upto ? "idle" : a[i] < a[f.at] ? "found" : i === f.now ? "compare" : "seen");
      return [...row("a", 40, "nums", a, look), ...index(n, 92), ...row("r", 142, "answer", range(n).map((i) => f.made[i] ?? null), (i) => (f.done || i === f.at ? "found" : "seen")),
        center("p", 218, f.done ? "gotovo" : f.at == null ? "nijedno mesto nije obrađeno" : `manjih desno od mesta ${f.at}: ${f.small}`), label("c", W / 2, 250, `poređenja do sada: ${f.count}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>${code("nums[i + 1..]")} je tačno ono što je desno od mesta i. Kroz njega se prođe jednom i prebroje oni koji zadovoljavaju ${code("y < x")}.</p>`],
      ["Zašto je tačno", `
        <p>Rešenje je definicija iz zadatka, zapisana kodom. Zato u testovima služi i kao provera za ostala.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b>: n · (n − 1) / 2 poređenja. Za 10.000 brojeva je to 50 miliona, a za 100.000 pet milijardi. <b>Memorija, O(1)</b> pored odgovora.</p>`],
      ["Zašto je na malom nizu ipak najbrže", `
        <p>Unutrašnja petlja nema grananja: poređenje daje 0 ili 1, i to se sabira. Prevodilac je zato pretvori u naredbe koje porede više brojeva odjednom. Ostala rešenja za svaki broj rade nekoliko skokova ili premeštanja, i na sto brojeva to košta više od celog ovog posla.</p>`],
      ["Detalji u Rustu", `
        <ul><li>Za poslednje mesto je ${code("nums[n..]")} prazan ${concept("isecak", "isečak")}, a ne greška. Granica sme da bude jednaka dužini.</li>
        <li>${code("|&&y| y < x")}: ${code("iter")} daje referencu, a ${code("filter")} na nju dodaje još jednu, pa se u obrascu skidaju obe.</li></ul>`],
    ],
  };

  // ---------- 2. uređen spisak ----------
  const sorted = {
    id: "uredjen_spisak", tab: "2. Uređen spisak", name: "Uređen spisak", file: "sorted_list", technique: ["Binary search"], title: "Mesto ubacivanja je broj manjih", height: 340,
    time: "O(n²)", space: "O(n)",
    lead: "Ide se zdesna nalevo, a viđeni brojevi se drže uređeni. Tada je pitanje „koliko je manjih“ isto što i „gde bi ovaj broj stao“, a to nalazi binarna pretraga.",
    pro: "Kratko, i radi za svaki tip koji ume da se poredi", con: "Ubacivanje pomera sve iza sebe, pa je najgori slučaj i dalje kvadratan",
    why: [["Prednost", "Pretraga je O(log n), a na opadajućem nizu se ništa ne pomera."], ["Mana", "Na rastućem nizu svaki novi broj ide na početak i pomera ceo spisak."]],
    frames({ a }) {
      const n = a.length, f = [], seen = [], made = Array(n).fill(null);
      let moved = 0, told = false;
      f.push({ seen: [], made: [...made], moved, hl: ["Vec::with_capacity(nums.len());"], say: "Spisak viđenih je prazan. Kreće se od poslednjeg mesta, da bi u spisku uvek bilo tačno ono što je desno." });
      for (let i = n - 1; i >= 0; i--) {
        const at = seen.filter((j) => a[j] < a[i]).length, same = seen.some((j) => a[j] === a[i]);
        made[i] = at;
        f.push({ seen: [...seen], made: [...made], moved, at: i, cut: at, hl: ["seen.partition_point(|&y| y < x);"], say: !seen.length ? `Mesto ${i}: spisak je prazan, pa je odgovor 0.` : `Mesto ${i}, broj ${show(a[i])}: ispred njega u spisku ${at ? `${plural(at, "staje", "staju", "staje")} ${at}` : "ne staje nijedan"}, i to je odgovor.${same ? ` Jednaki ostaju <b>iza</b>, pa se ne broje.` : ""}` });
        const push = seen.length - at;
        moved += push;
        seen.splice(at, 0, i);
        f.push({ seen: [...seen], made: [...made], moved, at: i, put: at, hl: ["seen.insert(at, x);"], say: push ? `${show(a[i])} se ubacuje na mesto ${at}, a ${numbers(push)} iza njega ${plural(push, "se pomera", "se pomeraju", "se pomera")} udesno.${told ? "" : " To je skupi deo ovog rešenja."}` : `${show(a[i])} ide na kraj spiska, pa se ništa ne pomera.` });
        told ||= push > 0;
      }
      f.push({ seen: [...seen], made: [...made], moved, done: true, answer: made, hl: ["pub fn count_smaller"], say: `Odgovor je <b>${list(made)}</b>. Ukupno pomeranja: ${moved}. Usput je ceo niz i uređen, ali to ovde nikome ne treba.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length;
      const m = [...row("a", 40, "nums", a, (i) => (i === f.at ? "active" : f.seen.includes(i) ? "seen" : "idle")), ...index(n, 92), label("sl", 24, 134, "seen: viđeni, uređeno")];
      for (const p of range(n)) if (p >= f.seen.length) m.push(box("e" + p, p, n, 142, null));
      f.seen.forEach((j, p) => m.push(box("s" + j, p, n, 142, a[j], f.cut != null ? (p < f.cut ? "found" : "seen") : f.put != null ? (p === f.put ? "active" : p > f.put ? "compare" : "seen") : "seen")));
      m.push(...row("r", 222, "answer", f.made, (i) => (f.done || i === f.at ? "found" : "seen")));
      m.push(center("c", 304, f.done ? "gotovo" : f.cut != null ? `manjih od ${show(a[f.at])}: ${f.cut}` : f.put != null ? `ubačen na mesto ${f.put}` : "spisak je prazan"), label("k", W / 2, 330, `pomeranja do sada: ${f.moved}`, { anchor: "middle" }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Obilazak zdesna potroši uslov „desno“: u spisku je samo ono što je već viđeno. Pošto je spisak uređen, svi manji od x stoje na njegovom početku, pa je njihov broj upravo mesto prvog koji nije manji. To mesto nalazi ${concept("binarna-pretraga", "binarna pretraga")}, u Rustu ${concept("partition-point", "partition_point")}.</p>`],
      ["Zašto je tačno", `
        <p>Pre obrade mesta i spisak sadrži tačno brojeve sa mesta i + 1 do kraja, u rastućem redosledu. Pretraga vraća koliko njih ispunjava ${code("y < x")}. Zatim se x ubaci baš na to mesto, pa spisak ostaje uređen i spreman za i − 1.</p>`],
      ["Zamka: jednaki brojevi", `
        <p>Uslov mora da bude ${code("y < x")}. Sa ${code("y <= x")} bi se među manje ubrojali i jednaki. Ne valja ni ${code("binary_search")}: kad ima više jednakih, sme da vrati mesto <b>bilo kog</b> od njih.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n²)</b> u najgorem slučaju. Pretraga je O(log n), ali ubacivanje pomera sve iza sebe. Na rastućem nizu od 100.000 brojeva je to skoro pet milijardi pomeranja. Pomeranje je kopiranje celog bloka memorije, pa je mnogo brže od pojedinačnih poređenja, ali raste isto.</p>
        <p><b>Memorija, O(n)</b> za spisak.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${concept("vec-insert", "Vec::insert")} dozvoljava i mesto jednako dužini; to je tada isto što i ${code("push")}.</li>
        <li>${code("enumerate().rev()")} ide od kraja, a brojevi mesta ostaju pravi. Obrnut red, ${code("rev().enumerate()")}, brojao bi od nule sa pogrešne strane.</li></ul>`],
      ["Može li uređen skup iz biblioteke", `
        <p>${concept("btreeset", "BTreeSet")} ubacuje u O(log n), ali ne ume da kaže <b>koliko</b> je elemenata ispred zadatog, osim da ih izbroji. Za to bi čvorovi morali da pamte i veličine svojih podstabala. Zato se ovde ne može samo zameniti ${code("Vec")}.</p>`],
    ],
  };

  // ---------- 3. sortiranje spajanjem ----------
  const merge = {
    id: "spajanje", tab: "3. Sortiranje spajanjem", name: "Sortiranje spajanjem", file: "merge_sort", technique: ["Merge sort"], title: "Prebroj ko je preskočen dok se polovine spajaju", height: 400,
    time: "O(n log n)", space: "O(n)",
    lead: "Niz se sortira spajanjem, sa jednim dodatkom. Kad levi broj ode u spoj, zna se koliko je desnih otišlo pre njega. Svi oni su manji, a bili su desno.",
    pro: "O(n log n) za svaki ulaz i svaki tip koji ume da se poredi; ne zavisi od veličine brojeva", con: "Svaki broj se premešta u svakom prolazu, zajedno sa svojim mestom",
    why: [["Prednost", "Ne traži ništa od vrednosti, pa radi i za velike i za decimalne brojeve i za tekst."], ["Mana", "Na dugačkom nizu je sporije od izabranog."]],
    frames({ a }) {
      const n = a.length, f = [], made = Array(n).fill(0);
      let from = range(n), half = 1, first = true, told = false;
      const snap = (o) => f.push({ from: [...from], made: [...made], half, out: [], ...o });
      snap({ hl: ["nums.into_iter().zip(0..).collect();"], say: `Uz svaki broj ide mesto na kom je bio u ulazu. Brojevi će se premeštati, a odgovor mora da se upiše na polazno mesto. Svi odgovori kreću od 0.` });
      while (half < n) {
        const out = [];
        snap({ open: true, hl: ["while half < n {"], say: half === 1 ? "Prvi prolaz: svaki broj sam za sebe je uređen, pa se spajaju susedi, po jedan sa po jednim." : `Uređeni su delovi od po ${half}. Sada se spajaju po dva takva, u delove do ${2 * half}. U svakom paru je ceo desni deo bio <b>desno</b> i u ulazu.` });
        for (let start = 0; start < n; start += 2 * half) {
          const L = from.slice(start, start + half), R = from.slice(start + half, start + 2 * half);
          let i = 0, j = 0;
          while (i < L.length || j < R.length) {
            const left = j === R.length || (i < L.length && a[L[i]] <= a[R[j]]);
            const x = left ? L[i] : R[j], y = left ? R[j] : L[i];
            let say;
            if (left) {
              made[x] += j;
              say = !R.length ? `Ovaj deo nema desnu polovinu. ${show(a[x])} se samo prepiše.`
                : j ? `${y == null ? "Desna polovina je prazna, pa ide levi" : "Levi"} ${show(a[x])}${y == null ? "" : ` odlazi pre desnog ${show(a[y])}`}. Pre njega ${plural(j, "je otišao", "su otišla", "je otišlo")} ${j} ${plural(j, "desni", "desna", "desnih")}, ${plural(j, "i on je manji", "i sva su manja", "i svi su manji")}. ${first ? "Zato se njegov odgovor uveća za toliko" : "Odgovor"}: ${made[x] - j} + ${j} = ${made[x]}.`
                  : a[x] === a[y] ? `Jednaki su, ${show(a[x])} i ${show(a[y])}. Prvo ide <b>levi</b>, pa ga jednak desni ne uveća.` : `Levi ${show(a[x])} je manji od desnog ${show(a[y])} i ide prvi. Nijedan desni ga nije pretekao, pa mu se ne dodaje ništa.`;
              if (j) first = false;
              i++;
            } else {
              say = i < L.length ? `Desni ${show(a[x])} je strogo manji od levog ${show(a[y])}, pa ide prvi.${told ? "" : " Odgovori se sada ne menjaju: uvećaće se kad levi brojevi budu odlazili."}` : `Levih više nema, pa ostaje desni ${show(a[x])}. Njegov odgovor se ne menja.`;
              told = true;
              j++;
            }
            out.push(x);
            snap({ out: [...out], block: [start, half], gone: j, now: x, left, hl: left ? ["answer[left[i].1] += j as i32;"] : ["*slot = right[j];"], say });
          }
        }
        from = out;
        half *= 2;
      }
      snap({ end: true, answer: [...made], hl: ["pub fn count_smaller"], say: `Niz je uređen, a odgovor je <b>${list(made)}</b>. ${n === 1 ? "Jedan broj nema sa čim da se spoji, pa nije bilo nijednog prolaza." : `Prolaza je bilo ${Math.ceil(Math.log2(n))}, i u svakom je svaki broj premešten jednom.`}` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, m = [label("fl", 24, 32, "from: uređeni delovi"), label("tl", 24, 148, "to: spojeno")];
      const [start, half] = f.block ?? [-1, 0];
      f.from.forEach((j, p) => {
        const at = f.out.indexOf(j), sub = `mesto ${j}`;
        if (at >= 0) { m.push(box("f" + p, p, n, 40, null)); return; }
        const inBlock = f.block && p >= start && p < start + 2 * half;
        m.push(box("v" + j, p, n, 40, a[j], f.end ? "seen" : inBlock ? (p < start + half ? "active" : "compare") : f.open ? (Math.floor(p / f.half) % 2 ? "compare" : "active") : "idle", { sub }));
      });
      for (const p of range(n)) {
        const j = f.out[p];
        m.push(j == null ? box("t" + p, p, n, 156, null) : box("v" + j, p, n, 156, a[j], j === f.now ? (f.left ? "found" : "compare") : "seen", { sub: `mesto ${j}` }));
      }
      m.push(center("c", 252, f.end ? "gotovo" : f.block ? `iz desne polovine je otišlo: ${f.gone}` : f.open ? `polovine dužine ${f.half}` : "svaki broj pamti svoje mesto"));
      m.push(...row("r", 300, "answer, po mestu iz ulaza", f.made, (i) => (f.end || (i === f.now && f.left) ? "found" : "seen")), ...index(n, 354));
      return m;
    },
    article: [
      ["Ideja", `
        <p>${concept("sortiranje-spajanjem", "Sortiranje spajanjem")} stalno spaja dva uređena dela, a sve iz desnog dela je i u ulazu bilo desno od svega iz levog. Uslov „desno“ je time ispunjen za ceo deo odjednom. Kad levi broj ode u spoj, pre njega je otišlo tačno onoliko desnih koliko ih je manje od njega.</p>`],
      ["Zašto se svaki par broji tačno jednom", `
        <p>Dva mesta su na početku u različitim delovima, a na kraju u istom. Postoji tačno jedan prolaz u kom se njihovi delovi spajaju, i tada je jedno u levoj, a drugo u desnoj polovini. Ako je levi broj veći, desni ode pre njega i uveća mu odgovor za jedan. Pre toga se nisu poredili, a posle toga su u istom delu i više se ne broje.</p>`],
      ["Zamka: jednaki brojevi", `
        <p>Kod jednakih mora prvo da ode levi, znak je ${code("<=")}. Sa ${code("<")} bi desni otišao ranije i ubrojao se kao manji. Isti znak čini i da sortiranje bude stabilno.</p>`],
      ["Zašto ide i mesto, a ne samo vrednost", `
        <p>Posle prvog prolaza broj više nije na svom mestu. Vrednost sama ne govori čiji je odgovor, jer može da se ponovi. Zato se premeštaju parovi (vrednost, mesto). Kad se traži samo ukupan broj inverzija, mesta ne trebaju: dovoljno je sabirati u jednu promenljivu, tipa ${code("i64")}.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n log n)</b> za svaki ulaz: za 100.000 brojeva 17 prolaza, oko 1,7 miliona premeštanja. <b>Memorija, O(n)</b>: dva niza parova, za 100.000 brojeva oko 3 MB.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("chunks(2 * half)")} i ${code("chunks_mut(2 * half)")} daju iste delove dva niza, a ${concept("zip", "zip")} ih uparuje. Poslednji deo je kraći kad se dužina ne deli tačno.</li>
        <li>${code("half.min(block.len())")}: bez toga bi ${concept("split-at", "split_at")} na kratkom poslednjem delu prekinuo program.</li>
        <li>Na kraju prolaza se dva niza samo zamene, sa ${concept("mem-swap", "mem::swap")}, bez kopiranja.</li></ul>`],
    ],
  };

  // ---------- 4. Fenvikovo stablo ----------
  const fenwick = {
    id: "fenwick", tab: "4. Fenvikovo stablo", name: "Fenvikovo stablo", file: "fenwick", best: true, technique: ["Fenwick tree"], title: "Koliko je viđeno manjih, u nekoliko sabiranja", height: 430,
    time: "O(R + n log R)", space: "O(R)",
    lead: "Ide se zdesna, a za svaku moguću vrednost se zna koliko puta je viđena. Fenvikovo stablo te brojeve drži sabrane po delovima, pa zbir svega ispod x traži najviše 15 čitanja.",
    pro: "Najbrže na dugačkom nizu, i raspored ulaza ga skoro ne menja", con: "Popunjava polje za svaku moguću vrednost, i kad je niz sasvim kratak",
    why: [["Zašto je izabrano", "Na dugačkom nizu najkraće traje, bez obzira na raspored, a stablo ne raste sa dužinom niza."], ["Ključ", "Vrednosti su ograničene na 20.001, pa smeju da budu mesta u nizu."]],
    frames({ a }) {
      const n = a.length, min = Math.min(...a), m = Math.max(...a) - min + 1, tree = Array(m + 1).fill(0), made = Array(n).fill(null), f = [];
      const snap = (o) => f.push({ tree: [...tree], made: [...made], seen: [], ...o });
      const covers = (i) => (low(i) === 1 ? show(min + i - 1) : `${show(min + i - low(i))} do ${show(min + i - 1)}`);
      let reads = 0, told = false;
      snap({ from: n, hl: ["let mut tree = vec![0; (high - low) as usize + 2];"], say: `Vrednosti su od ${show(min)} do ${show(min + m - 1)}, pa stablo ima ${m} ${plural(m, "polje", "polja", "polja")}. Svako broji viđene brojeve iz opsega koji pokriva. Još ništa nije viđeno.` });
      for (let i = n - 1; i >= 0; i--) {
        const below = a[i] - min, ask = [], put = [];
        for (let k = below; k > 0; k &= k - 1) ask.push(k);
        for (let k = below + 1; k <= m; k += low(k)) put.push(k);
        made[i] = total(ask.map((k) => tree[k]));
        reads += ask.length;
        snap({ from: i + 1, at: i, ask, hl: ["*slot += tree[i];", "i &= i - 1;"], say: !ask.length ? `Mesto ${i}: ${show(a[i])} je najmanja vrednost, pa ispod nje nema šta da se sabere. Odgovor je 0.` : `Mesto ${i}, broj ${show(a[i])}: treba zbir za vrednosti od ${show(min)} do ${show(a[i] - 1)}. ${ask.length === 1 ? `Pokriva ga jedno polje, ${covers(ask[0])}` : `Pokrivaju ga polja ${ask.map(covers).join(", pa ")}`}: ${ask.length > 1 ? `${ask.map((k) => tree[k]).join(" + ")} = ` : ""}${made[i]}.${!told && made[i] && a.indexOf(a[i], i + 1) > 0 ? ` Ranije viđeni ${show(a[i])} nije u tom zbiru.` : ""}` });
        for (const k of put) tree[k]++;
        snap({ from: i, at: i, put, hl: ["tree[i] += 1;", "i += i & i.wrapping_neg();"], say: told ? `Beleži se ${show(a[i])}: ${plural(put.length, "uvećava", "uvećavaju", "uvećava")} se ${put.length} ${plural(put.length, "polje", "polja", "polja")}.` : `Tek posle pitanja se beleži i ${show(a[i])}. Uvećava se svako polje čiji opseg sadrži tu vrednost: ${put.map(covers).join(", pa ")}.` });
        told = true;
      }
      f.push({ tree: [...tree], made: [...made], from: 0, done: true, answer: made, hl: ["pub fn count_smaller"], say: `Odgovor je <b>${list(made)}</b>, posle ${reads} ${plural(reads, "čitanja", "čitanja", "čitanja")} iz stabla. Nijedan broj nije pomeren.` });
      return f;
    },
    draw(f, { a }) {
      const n = a.length, min = Math.min(...a), m = Math.max(...a) - min + 1, cw = 64, x0 = (W - m * cw) / 2;
      const out = [...row("a", 36, "nums", a, (i) => (i === f.at ? "active" : i >= f.from ? "seen" : "idle")), ...index(n, 88), label("tl", 24, 118, "tree: svako polje pokriva vrednosti ispod sebe")];
      for (let i = 1; i <= m; i++) {
        const level = Math.log2(low(i));
        out.push(mark.cell("t" + i, x0 + (i - low(i)) * cw + 2, 228 - level * 34, low(i) * cw - 4, 30, f.tree[i], { size: 15, state: f.ask?.includes(i) ? "found" : f.put?.includes(i) ? "active" : f.tree[i] ? "seen" : "idle" }));
      }
      for (let v = 0; v < m; v++) out.push(mark.text("v" + v, x0 + v * cw + cw / 2, 278, show(min + v), { anchor: "middle", size: 14 }));
      out.push(label("vl", W / 2, 298, "vrednosti", { anchor: "middle", size: 12 }));
      out.push(...row("r", 336, "answer", f.made, (i) => (f.done || i === f.at ? "found" : "seen")));
      out.push(center("c", 410, f.done ? "gotovo" : f.ask ? `viđeno manjih od ${show(a[f.at])}: ${f.made[f.at]}` : f.put ? `zabeležen je ${show(a[f.at])}` : "još ništa nije viđeno"));
      return out;
    },
    article: [
      ["Ideja", `
        <p>Kao i kod uređenog spiska, obilazak zdesna potroši uslov „desno“. Razlika je u tome kako se pamti ono što je viđeno. Umesto da brojevi stoje poređani, za svaku moguću vrednost postoji brojač. „Koliko je manjih od x“ je tada zbir svih brojača ispod x.</p>
        <p>Obični brojači bi se brzo uvećavali, a sporo sabirali. ${concept("fenvikovo-stablo", "Fenvikovo stablo")} i jedno i drugo radi u O(log R) koraka, gde je R broj mogućih vrednosti.</p>`],
      ["Zašto je tačno", `
        <p>Pre obrade mesta i u stablu su zabeleženi tačno brojevi desno od njega. Vrednost x ima ispred sebe ${code("x - low")} mogućih vrednosti, i zbir tolikog početka broji sve viđene od najmanje do x − 1. Sam x nije uključen, pa ni njemu jednaki.</p>
        <p>Beleženje mora da bude <b>posle</b> pitanja. Ovde bi i obrnuto dalo isti broj, jer x ne ulazi u svoj zbir, ali bi za „manje ili jednako“ broj prebrojao sam sebe.</p>`],
      ["Koja polja se čitaju", `
        <p>Dužina opsega koji polje pokriva je najniža jedinica njegovog rednog broja. Kod čitanja se ta jedinica briše (${concept("brisanje-najnizeg-bita", "i &= i - 1")}), a kod upisa dodaje. Zato na slici zelena polja zajedno prekriju sve vrednosti levo od x, bez rupe i bez preklapanja. Kako struktura radi iznutra, korak po korak je na stranici <a href="../../data_structures/fenwick_tree/index.html">Fenwick tree</a>.</p>`],
      ["Zašto od najmanje vrednosti", `
        <p>Vrednosti mogu da budu negativne, a mesta u nizu ne. Oduzimanjem najmanje one kreću od 0. Uzgred, kad su svi brojevi između 1.000 i 1.100, stablo ima samo 101 polje, a ne 20.001.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(R + n log R)</b>: prvo se popuni R polja nulama, a zatim svaki broj traži najviše 15 čitanja i 15 upisa. <b>Memorija, O(R)</b>: najviše 20.002 broja, oko 80 KB, ma koliko niz bio dugačak.</p>
        <p>Popunjavanje je razlog što ovo rešenje gubi na kratkim nizovima: za deset brojeva sa celog opsega pripremi dvadeset hiljada polja.</p>`],
      ["Kad vrednosti nisu ograničene", `
        <p>Za brojeve do milijardu ovakvo stablo ne bi stalo u memoriju. Tada se svaka vrednost prvo zameni svojim rednim brojem među različitim vrednostima. To je ${concept("sazimanje-koordinata", "sažimanje koordinata")}, i stablo tada ima najviše n polja. Koliko to košta, izmereno je uz poređenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li>${code("let … else")} obrađuje prazan niz: nema najmanje vrednosti, pa se odmah vraća prazan odgovor. Vidi ${concept("let-else", "let else")}.</li>
        <li>${code("iter_mut().zip(&nums).rev()")} ide od poslednjeg para, i daje mesto odgovora zajedno sa brojem.</li>
        <li>${code("i & i.wrapping_neg()")} je najniža jedinica. Obična negacija za ${code("usize")} ne postoji; vidi ${concept("wrapping-neg", "wrapping_neg")}.</li></ul>`],
    ],
  };

  LC.start({
    strict: true,
    number: 315, title: "Count of Smaller Numbers After Self", difficulty: "Teško", url: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/",
    meta: {
      date: "2026-12-25",
      card: "neslaganje-redosleda",
      summary: "Za svaki broj niza prebroj koliko je brojeva desno od njega strogo manje.",
      topics: ["Array", "Inversions", "Sorting"],
      techniques: ["Binary search", "Brute force", "Fenwick tree", "Merge sort"],
      structures: ["Fenwick tree", "Vec"],
      rust: ["chunks", "enumerate", "fold", "let else", "mem::swap", "partition_point", "rev", "split_at", "Vec::insert", "wrapping_neg", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "niz", size: 34 }],
      presets: [
        { label: "Sa ponavljanjem", values: { a: "5, 2, 6, 1, 2, 5" } },
        { label: "LeetCode 1", values: { a: "5, 2, 6, 1" } },
        { label: "LeetCode 2: jedan broj", values: { a: "-1" } },
        { label: "LeetCode 3: jednaki", values: { a: "-1, -1" } },
        { label: "Opadajući: najviše inverzija", values: { a: "8, 7, 6, 5, 4, 3, 2, 1" } },
        { label: "Rastući: nijedna", values: { a: "-3, -1, 0, 2, 4, 5" } },
      ],
      parse(q) {
        const items = q.a.replace(/−/g, "-").split(",").map((s) => s.trim()).filter(Boolean);
        if (!items.length || items.length > MAX_N) throw new Error(`niz: za prikaz treba od 1 do ${MAX_N} brojeva, razdvojenih zarezom.`);
        if (items.some((s) => !/^-?\d+$/.test(s) || Math.abs(+s) > 10000)) throw new Error("niz: brojevi su celi, od −10.000 do 10.000.");
        const a = items.map((s) => Number(s) || 0);
        if (Math.max(...a) - Math.min(...a) >= MAX_SPAN) throw new Error(`niz: najveći i najmanji broj smeju da se razlikuju najviše za ${MAX_SPAN - 1}, da bi stablo stalo na sliku. Rust kod tu granicu nema.`);
        return { a };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * MAX_N), span = 1 + Math.floor(rnd() * MAX_SPAN), base = Math.floor(rnd() * 40) - 25;
        return { a: range(n).map(() => base + Math.floor(rnd() * span)) };
      },
      /** Nezavisno od scena: pravo po tekstu zadatka. */
      valid: ({ a }, ans) => String(ans) === String(byDefinition(a)),
    },
    scenes: [task, brute, sorted, merge, fenwick],
    compare: {
      nLabel: "dužina niza",
      layouts: [["random", "slučajno"], ["rising", "rastuće"], ["falling", "opadajuće"]],
      race: [100, 1000, 10000],
      benchNote: "Medijana 15 merenja (za 100.000 brojeva 7), <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv dobija drugačiji niz. Vrednosti su slučajne iz celog dozvoljenog opsega, pa stablo ima oko 20.000 polja i za kratak niz. U vreme ulazi i oslobađanje ulaznog niza. Gruba sila za 100.000 brojeva nije merena.",
      verdictTitle: "Izabrano: Fenvikovo stablo",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 100000, r = at("random", N), up = at("rising", N), down = at("falling", N), b = at("random", 10000), s = at("random", 10);
        const names = { brute_force: "gruba sila", sorted_list: "uređen spisak", merge_sort: "sortiranje spajanjem" }, kinds = { random: "slučajan niz", rising: "rastući", falling: "opadajući" };
        const loses = Object.keys(kinds).map((l) => { const parts = Object.keys(names).map((k) => { const ns = bench[l].filter((q) => q[k] != null && q[k] < q.fenwick * 0.95).map((q) => num(q.n)); return ns.length ? `${names[k]} za n = ${ns.join(", ")}` : ""; }).filter(Boolean); return parts.length ? `<li>${kinds[l]}: ${parts.join("; ")}</li>` : ""; }).join("");
        return `<p>Za ${num(N)} slučajnih brojeva traje ${t(r.fenwick)}, za rastuće ${t(up.fenwick)}, a za opadajuće ${t(down.fenwick)}.</p>
        <ul><li><b>Zašto ne sortiranje spajanjem:</b> na istih ${num(N)} slučajnih brojeva traje ${t(r.merge_sort)}, ${x(r.merge_sort, r.fenwick)} puta duže. Ono je prvi izbor kad vrednosti nisu ograničene ili nisu celi brojevi.</li>
        <li><b>Zašto ne uređen spisak:</b> ${t(r.sorted_list)} na slučajnom nizu i ${t(up.sorted_list)} na rastućem. Na opadajućem ne pomera skoro ništa i traje ${t(down.sorted_list)}, ali ulaz ne biramo mi.</li>
        <li><b>Zašto ne gruba sila:</b> već za 10.000 brojeva ${t(b.brute_force)}, ${x(b.brute_force, b.fenwick)} puta duže.</li>
        <li><b>Gde izabrano gubi:</b> na kratkim nizovima. Za 10 slučajnih brojeva traje ${t(s.fenwick)}, a gruba sila ${t(s.brute_force)}, jer se prvo popuni oko dvadeset hiljada polja. Od njega su bili brži:<ul>${loses}</ul></li></ul>`;
      },
      article: [
        ["Kako se troše dva uslova", `
          <table><thead><tr><th>rešenje</th><th>„desno“</th><th>„manji“</th><th>najskuplji korak</th></tr></thead><tbody>
          <tr><td>gruba sila</td><td>deo niza iza mesta</td><td>poređenje sa svakim</td><td>n · (n − 1) / 2 poređenja</td></tr>
          <tr><td>uređen spisak</td><td>obilazak zdesna</td><td>binarna pretraga</td><td>pomeranje pri ubacivanju</td></tr>
          <tr><td>sortiranje spajanjem</td><td>desna polovina je desno</td><td>redosled u spajanju</td><td>premeštanje svih brojeva, log₂ n puta</td></tr>
          <tr><td>Fenvikovo stablo</td><td>obilazak zdesna</td><td>zbir početka</td><td>najviše 15 čitanja i 15 upisa po broju</td></tr></tbody></table>`],
        ["Zašto je stablo brže od spajanja", `
          <p>Oba imaju logaritam, ali ne isti. Spajanje svaki broj sa njegovim mestom prepiše jednom za svaki prolaz, a na slučajnom nizu procesor ne može da pogodi koja polovina daje sledeći. Stablo menja nekoliko polja u nizu od 80 KB, a sam ulaz ne dira.</p>`],
        ["Sažimanje koordinata", `
          <p>Isto stablo može da se napravi nad rednim brojevima različitih vrednosti. Tada je O(n log n) bez obzira na veličinu brojeva, ali traži sortiranje i po jednu binarnu pretragu za svaki broj. Izmereno je uz ostala: na dugačkim nizovima je oko tri do četiri puta sporije od izabranog, a na nizu od deset brojeva brže, jer nema dvadeset hiljada polja za popunjavanje. Kad opseg nije poznat, to je prava varijanta.</p>`],
        ["Gde se isto pitanje javlja", `
          <ul><li><b>Poređenje dva redosleda.</b> Dva spiska istih stavki, na primer dve verzije rezultata pretrage: broj parova oko kojih se ne slažu je broj inverzija.</li>
          <li><b>Pretecanja.</b> Startni redosled i redosled na cilju: koliko je ko pretekao.</li>
          <li><b>Rang u trenutku dolaska.</b> Za svaki novi rezultat, koliko je ranijih bilo boljih.</li></ul>
          <p>Više o tome je na stranici ${concept("inverzije", "Inversions")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Segmentno stablo.</b> Radi isto što i Fenvikovo, sa dvostruko više polja. Potrebno je kad se traži najveći ili najmanji, a ovde se samo sabira.</li>
          <li><b>Stablo pretrage sa veličinama podstabala.</b> Bez uravnotežavanja na uređenom nizu postaje lanac i O(n²). Sa njim je O(n log n), uz mnogo više koda i čvorove razbacane po memoriji.</li>
          <li><b>Brojači po blokovima.</b> Umesto stabla, zbirovi za blokove od oko 150 vrednosti: upis u dva koraka, čitanje u najviše tristotinak. Srednji put između običnih brojača i stabla; vidi ${concept("podela-na-blokove", "podelu na blokove")}. Nije mereno.</li></ul>`],
      ],
    },
  });
})();
