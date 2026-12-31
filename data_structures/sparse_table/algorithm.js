// Sparse table: najmanji u opsegu iz dva gotova, preklopljena komada. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const CAP = 12;
  const code = (s) => `<code>${LC.esc(s)}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? few : many);
  const count = (n, one, few, many) => `${n} ${plural(n, one, few, many)}`;
  const elems = (n) => count(n, "element", "elementa", "elemenata");
  const label = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "label", size: 14, ...o });
  const strong = (key, x, y, text, o = {}) => mark.text(key, x, y, text, { cls: "strong", size: 15, ...o });
  const concept = (page, text) => `<a href="../../concepts/${page}.html">${text}</a>`;
  const page = (path, text) => `<a href="../../${path}/index.html">${text}</a>`;
  const top = (f) => [strong("top", 8, 22, f.top), ...(f.right ? [strong("cnt", W - 12, 22, f.right, { anchor: "end" })] : [])];
  const least = (a, from, to) => Math.min(...a.slice(from, to));
  const span = (from, to) => `${from}..${to}`;
  const answerOf = (out) => `najmanji: ${out.join(" ")}`;
  const outcome = ({ nums, asks }) => asks.map((q) => least(nums, q.from, q.to));
  /** Najveći stepen dvojke koji staje u opseg, i dva komada te dužine. */
  function pieces({ from, to }) { const k = Math.floor(Math.log2(to - from)), len = 2 ** k; return { k, len, one: [from, from + len], two: [to - len, to] }; }
  const isIn = ([from, to]) => (i) => i >= from && i < to;

  // ---------- crtanje ----------
  const C = 54, X0 = 96, H = 32;
  const cx = (i) => X0 + i * C;
  /** Red polja, po jedno iznad svakog mesta; `null` se ne crta. */
  const row = (key, name, y, values, look = () => "idle", { sub = false } = {}) => [label(`${key}l`, 8, y + 21, name, { size: 13 }), ...values.flatMap((v, i) => (v == null ? [] : [mark.cell(`${key}${i}`, cx(i) + 2, y, C - 4, H, String(v), { size: 15, state: look(i), ...(sub ? { sub: String(i) } : {}) })]))];
  /** Komad niza kao traka tačno iznad elemenata koje pokriva. */
  const bar = (key, y, [from, to], text, state) => mark.cell(key, cx(from) + 2, y, (to - from) * C - 4, 28, text, { size: to - from > 1 ? 14 : 12, state });
  const drawOut = (out, y) => label("out", 8, y, out.length ? answerOf(out) : "najmanji: još nijedan");

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Dva gotova komada smeju da se preklope", height: 300,
    lead: "Niz se više ne menja, a stalno se pita za najmanji u nekom opsegu. Slika pokazuje koliko gotovih odgovora zaista treba, i zašto isti trik ne prolazi za zbir.",
    article: [
      ["Šta se traži", `
        <p>Jedna operacija: ${code("min(l, r)")} vrati najmanji element od mesta l do r, bez r, kao opseg ${code("l..r")} u Rustu. Pitanja ima mnogo, a <b>niz se ne menja</b>. Takva je svaka prošlost: cene po danima, temperature po satima, završen dnevnik merenja.</p>
        <p>U polju za unos ${code("1..8")} pita za najmanji na mestima od 1 do 7.</p>`],
      ["Šta stalan niz dozvoljava", `
        <p>Kad izmena nema, sve što se jednom izračuna važi zauvek. Zato sme unapred da se plati više, i pitanje je samo koliko i šta se čuva. ${page("algorithms/prefix_sums", "Prefiksni zbirovi")} isto to rade za zbir: jedan prolaz, pa svako pitanje jedno oduzimanje. Za najmanji oduzimanje ne postoji, što je na slici pokazano na stranici ${page("data_structures/segment_tree", "Segment tree")}.</p>`],
      ["Ključno zapažanje", `
        <p>Opseg dužine 7 ne mora da ima svoj gotov odgovor. Pokriju ga dva komada dužine 4, jedan od leve ivice, drugi do desne. Preklope se na jednom mestu, i taj element je pogledan dvaput. Najmanjem to ne smeta: ${code("min(a, a) = a")}.</p>
        <p>Stepen dvojke uvek postoji. Ako je 2ᵏ najveći koji staje u opseg dužine d, onda je 2ᵏ⁺¹ veći od d, pa je komad duži od polovine opsega. Dva takva se zato sigurno dodirnu ili preklope, i nijedno mesto ne ostane nepokriveno. Test ${code("two_pieces_cover")} to proverava za svaki opseg do 70 elemenata.</p>`],
      ["Zašto to ne važi za zbir", `
        <p>${code("a + a")} nije ${code("a")}. Element iz preklopa bi ušao dvaput, a na početnom primeru se vidi i za koliko je zbir tada pogrešan. Operacija mora da istrpi ponavljanje: najmanji, najveći, najveći zajednički delilac, logičko I i ILI. Zbir, proizvod i XOR to ne trpe. Rešenje za njih je u tabu „Dublje“.</p>`],
    ],
    frames(input) {
      const { nums, asks } = input, n = nums.length, q = asks[0], p = pieces(q), f = [];
      const other = asks[1] ?? (q.from > 0 ? { from: q.from - 1, to: q.to } : q.to < n ? { from: q.from, to: q.to + 1 } : { from: 0, to: n - 1 });
      const inQ = isIn([q.from, q.to]), inO = isIn([other.from, other.to]), len = q.to - q.from, len2 = other.to - other.from;
      const all = (n * (n + 1)) / 2, kept = Array.from({ length: n }, (_, i) => i + 1).filter((l) => Number.isInteger(Math.log2(l))), sum = kept.reduce((s, l) => s + n - l + 1, 0);
      const both = (i) => isIn(p.one)(i) && isIn(p.two)(i), twice = nums.filter((_, i) => both(i)), total = (from, to) => nums.slice(from, to).reduce((a, b) => a + b, 0);
      const real = total(q.from, q.to), wrong = total(...p.one) + total(...p.two);
      f.push({ kind: "items", look: (i) => (inQ(i) ? "compare" : "dim"), top: `najmanji u ${span(q.from, q.to)}`, right: `pročitano: ${len}`, say: `Cena po danima, i pitanje: koja je najniža od dana ${q.from} do dana ${q.to - 1}? Kad postoji samo niz, čita se svih ${elems(len)} opsega. Najmanji je <b>${least(nums, q.from, q.to)}</b>.` });
      f.push({ kind: "items", look: (i) => (inO(i) ? "compare" : "dim"), top: `sledeće pitanje: ${span(other.from, other.to)}`, right: `pročitano: ${len + len2}`, say: `Sledeće pitanje opet kreće iz početka${nums.some((_, i) => inQ(i) && inO(i)) ? ", iako je deo ovih elemenata upravo pročitan" : ""}. A niz se nije promenio, i neće. Sve što se jednom izračuna važi zauvek, pa vredi platiti unapred.` });
      f.push({ kind: "lengths", keep: () => true, top: "gotov odgovor za svaki opseg", right: `odgovora: ${all}`, say: `Najviše što može da se spremi je odgovor za <b>svaki</b> opseg. Stubac je dužina, a broj u njemu koliko opsega te dužine ima. Za ${elems(n)} je to ${all}, a za milion elemenata oko 500 milijardi. Previše.` });
      f.push({ kind: "lengths", keep: (l) => kept.includes(l), top: "samo dužine 1, 2, 4, 8...", right: `odgovora: ${sum}`, say: `Neka ostanu samo dužine koje su stepen dvojke. Umesto ${all} ostaje ${count(sum, "odgovor", "odgovora", "odgovora")}, a sa rastom niza razlika je sve veća, jer se broj stubaca povećava tek kad se niz udvostruči. Ali opseg ${span(q.from, q.to)} ima dužinu ${len}${kept.includes(len) ? ", i baš on je tu" : ", a taj stubac je izbačen"}.` });
      f.push({ kind: "cover", n: 1, look: (i) => (isIn(p.one)(i) ? "active" : inQ(i) ? "compare" : "dim"), top: `dužina ${len}, komad ${p.len}`, right: "komada: 1", say: `Najveći stepen dvojke koji staje je <b>${p.len}</b>. Komad ${span(...p.one)}, od leve ivice, ima gotov odgovor: ${least(nums, ...p.one)}. ${p.len === len ? "On je već ceo opseg." : `Nepokriveno do desne ivice: ${elems(len - p.len)}, manje od jednog komada.`}` });
      f.push({ kind: "cover", n: 2, look: (i) => (both(i) ? "found" : inQ(i) ? "active" : "dim"), top: `min(${least(nums, ...p.one)}, ${least(nums, ...p.two)}) = ${least(nums, q.from, q.to)}`, right: "komada: 2", say: `Drugi komad se ne nastavlja na prvi, nego se <b>prisloni uz desnu ivicu</b>: ${span(...p.two)}. ${p.len === len ? "Kad je dužina baš stepen dvojke, to je isti komad, pa ne treba ni poseban slučaj u kodu." : twice.length ? `U preklopu je: ${twice.join(", ")}. To je uzeto dvaput, a najmanji je i dalje ${least(nums, q.from, q.to)}: ponavljanje ga ne menja.` : "Ovde se samo dodiruju."}` });
      f.push({ kind: "cover", n: 2, sum: true, look: (i) => (both(i) ? "compare" : inQ(i) ? "seen" : "dim"), top: `isti komadi, ali zbir: ${wrong}, a treba ${real}`, right: `višak: ${wrong - real}`, say: twice.length ? `Isti komadi za zbir daju ${wrong}, a pravi zbir je ${real}. Višak je baš zbir preklopa, ${wrong - real}. Trik dakle ne važi za svaku operaciju, nego samo za one kojima <b>ponavljanje ne smeta</b>.` : `Za zbir je i ovde rezultat tačan, ali samo zato što se komadi ne preklapaju.` });
      f.push({ kind: "bars", top: "jedno pitanje kad niz ima milion elemenata", answer: answerOf(outcome(input)), say: `Na nizu od milion elemenata prolaz pročita do milion brojeva, segment tree uzme najviše 38 delova, a ovde se uvek čitaju <b>dva</b>. Zauzvrat tabela ima oko 19 miliona brojeva. Da li se to isplati, i da li može sa manje, pokazuju scene koje slede. Za unos iznad: ${answerOf(outcome(input))}.` });
      return f;
    },
    draw(f, { nums, asks }) {
      const n = nums.length, p = pieces(asks[0]);
      if (f.kind === "bars") return [...top(f), ...[["prolaz", 480, "do 1.000.000 čitanja", "compare"], ["segment tree", 8, "do 38 delova", "active"], ["dva preklopljena komada", 4, "2 čitanja", "found"]].flatMap(([name, w, text, state], i) => [label(`bn${i}`, 24, 74 + i * 78, name), mark.cell(`b${i}`, 24, 84 + i * 78, w, 32, "", { state }), strong(`bv${i}`, 36 + w, 106 + i * 78, text)])];
      if (f.kind === "lengths") { const w = Math.min(56, 660 / n), x = (W - w * n) / 2; return [...top(f), ...Array.from({ length: n }, (_, i) => { const l = i + 1, h = 26 + (n - i) * 13, on = f.keep(l); return mark.cell(`s${l}`, x + i * w + 2, 250 - h, w - 4, h, String(n - i), { size: 14, sub: String(l), state: on ? "active" : "dim" }); }), label("axis", 8, 290, "dužina opsega, a u stupcu koliko ih ima")]; }
      const items = row("a", f.sum ? "zbir" : "cena", 190, nums, f.look, { sub: true });
      if (f.kind === "items") return [...top(f), ...items];
      const say = (r) => (f.sum ? `${nums.slice(...r).reduce((a, b) => a + b, 0)}` : `${least(nums, ...r)}`);
      return [...top(f), label("p1l", 8, 85, "levi", { size: 13 }), bar("p1", 66, p.one, say(p.one), f.sum ? "seen" : "active"), ...(f.n > 1 ? [label("p2l", 8, 133, "desni", { size: 13 }), bar("p2", 114, p.two, say(p.two), f.sum ? "seen" : "active")] : []), ...items];
    },
  };

  // ---------- 1. prolaz ----------
  const scan = {
    id: "prolaz", tab: "1. Prolaz", name: "Prolaz", file: "scan", title: "Svako pitanje pročita ceo opseg", height: 200,
    time: "O(n)", space: "O(n)",
    lead: "Ništa se ne sprema. Za jedno pitanje je to najbolje što može, a za hiljadito je hiljaditi put isti posao.",
    pro: "Nema pravljenja ni dodatne memorije; susedna polja se čitaju redom, pa su kratki opsezi brzi", con: "Cena pitanja raste sa dužinom opsega, i ništa se ne koristi ponovo",
    article: [
      ["Ideja", `<p>${code("items[from..to].iter().copied().min()")} je ceo posao. Vraća ${code("Option")}, jer prazan opseg nema najmanjeg, i isti dogovor drže i ostala rešenja.</p>`],
      ["Zašto je brže nego što izgleda", `<p>Redosled poređenja ne menja najmanji, pa prevodilac sme da poredi po nekoliko brojeva jednom naredbom, a memorija se čita redom. Koliko dugo to pobeđuje strukture, piše u poređenju: na kratkim opsezima u velikom nizu prolaz ide uporedo sa njima.</p>`],
      ["Kad je dovoljno", `<ul><li>Pitanja je malo. Tabela se pravi duže nego što traje jedan prolaz.</li><li>Opsezi su kratki, do nekoliko desetina elemenata.</li><li>Niz se menja posle svakog pitanja.</li></ul>`],
      ["Kad pitanja imaju red", `<p>Ako su svi opsezi iste dužine i samo klize udesno, ne treba ni tabela: ${concept("monotoni-red", "monotoni red")} da sve odgovore jednim prolazom, uz memoriju koliko je prozor. Tabela je za opsege koji stižu bez reda.</p>`],
      ["Zamka", `<p>Petlja koja za svaki dan traži najnižu cenu od početka godine je O(n²), a izgleda kao jedan bezazlen red. Za opsege koji svi počinju na istom mestu dovoljan je niz najmanjih do sada, jedan prolaz.</p>`],
    ],
    frames({ nums, asks }) {
      const f = [], out = []; let read = 0;
      const snap = (o) => f.push({ out: [...out], right: `pročitano: ${read}`, look: () => "idle", ...o });
      snap({ top: "na početku", hl: ["items: items.to_vec(),"], say: "Čuvaju se samo elementi. Broj ispod polja je njegovo mesto." });
      asks.forEach((q, i) => {
        const len = q.to - q.from, best = least(nums, q.from, q.to), at = nums.indexOf(best, q.from);
        read += len; out.push(best);
        snap({ look: (k) => (k === at ? "found" : k >= q.from && k < q.to ? "compare" : "dim"), top: `${i + 1}. pitanje: ${span(q.from, q.to)}`, hl: ["self.items[from..to].iter().copied().min()"], say: `Čita se redom: ${nums.slice(q.from, q.to).join(", ")}. Najmanji je <b>${best}</b>, na mestu ${at}. ${i ? "" : len > 1 ? "Dok se ne stigne do kraja, ne zna se da manjeg nema." : "Opseg od jednog elementa je odmah odgovor."}` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno pročitano: ${read}`, answer: answerOf(out), hl: ["pub fn min(&self, from: usize, to: usize) -> Option<i32> {"], say: `Pročitano je ukupno ${elems(read)}, a niz ih ima ${nums.length}. Na ovako kratkom nizu to je i najjednostavnije i dovoljno.` });
      return f;
    },
    draw: (f, { nums }) => [...top(f), ...row("a", "cena", 76, nums, f.look, { sub: true }), drawOut(f.out, 176)],
  };

  // ---------- 2. segment tree ----------
  const tree = {
    id: "stablo", tab: "2. Segment tree", name: "Segment tree", file: "tree", title: "Opseg se sastavi od delova koji se ne preklapaju", height: 340,
    time: "O(log n)", space: "O(n)",
    lead: "Svako polje čuva najmanji od dva ispod sebe. Pitanje kreće od dna sa obe ivice i uzima samo delove koje roditelj ne bi mogao da uzme ceo.",
    pro: "Malo memorije i kratko pravljenje; izmena jednog elementa popravi samo put do korena", con: "Broj koraka raste sa dužinom opsega, a grananje zavisi od ivica, pa ga procesor teško pogađa",
    article: [
      ["Ideja", `<p>To je isto stablo kao na stranici ${page("data_structures/segment_tree", "Segment tree")}, samo bez odlaganja, jer izmena opsega ovde ne postoji. Zato može i bez rekurzije: listovi su na kraju niza, roditelj polja i je ${code("i / 2")}, a pitanje se penje umesto da se spušta.</p>`],
      ["Kad se polje uzima", `<p>Ivice ${code("lo")} i ${code("hi")} idu red po red naviše. Ako je ${code("lo")} neparan, to je desno dete: roditelj pokriva i levog suseda koji nije tražen, pa se polje mora uzeti odmah. Ako je paran, roditelj ga pokriva zajedno sa susedom, i odluka se ostavlja višem redu. Za desnu ivicu važi isto, u ogledalu.</p>`],
      ["Zašto se delovi ne preklapaju", `<p>Posle svakog reda ostatak opsega čine samo celi roditelji. Uzeto polje više nikad ne ulazi u račun, pa se svaki element broji tačno jednom. Zato stablo radi i za zbir, i za sve što se spaja po redu, dok sparse table radi samo tamo gde ponavljanje ne smeta.</p>`],
      ["Složenost", `<p>U svakom redu najviše dva polja, a redova je log₂ n + 1. Za milion elemenata to je najviše 38 polja, prema dva kod tabele. Memorija je dva broja po elementu, a kad dužina nije stepen dvojke, do četiri, jer se listovi dopune.</p>`],
      ["Popuna", `<p>Višak listova dobija ${code("i32::MAX")}. Nijedan član nije veći od njega, pa popuna nikad ne promeni odgovor, i na slici je zato i nema. Sme i da bude pravi član niza: tada je odgovor opet ispravno ${code("i32::MAX")}, jer se prazan opseg proverava posebno.</p>`],
      ["Kad je baš ovo pravo", `<p>Čim se niz <b>menja</b>. Izmena elementa ovde popravi dvadesetak polja, a u sparse table za milion elemenata izmena elementa iz sredine kvari oko milion polja, svaki komad koji ga sadrži.</p>`],
    ],
    frames({ nums, asks }) {
      const n = nums.length, L = leavesOf(n), t = treeOf(nums), out = [], f = []; let used = 0, told = false;
      const snap = (o) => f.push({ out: [...out], right: `uzeto delova: ${used}`, look: () => "idle", ...o });
      const cover = (i) => { let lo = i, hi = i + 1; while (lo < L) { lo *= 2; hi *= 2; } return [lo - L, Math.min(hi - L, n)]; };
      snap({ top: "na početku", hl: ["nodes[i] = nodes[2 * i].min(nodes[2 * i + 1]);"], say: `Dole su elementi, a svaka kutija iznad čuva najmanji od dve ispod sebe. ${L > n ? `Listova ima ${L}, prvi stepen dvojke koji nije manji od ${n}; višak nikad ne pobedi i ovde se ne crta.` : `Dužina ${n} je stepen dvojke, pa praznih listova nema.`}` });
      asks.forEach((q, k) => {
        let lo = q.from + L, hi = q.to + L, best = Infinity; const taken = [], cap = `${k + 1}. pitanje: ${span(q.from, q.to)}`;
        while (lo < hi) {
          const from = lo, to = hi, now = [];
          if (lo % 2) now.push(lo++);
          if (hi % 2) now.push(--hi);
          now.forEach((i) => { best = Math.min(best, t[i]); });
          used += now.length;
          const was = [...taken]; taken.push(...now);
          const text = now.length ? `Uzima se ${now.map((i) => `${span(...cover(i))} (${t[i]})`).join(" i ")}${told ? "" : ": roditelj bi zahvatio i nešto van opsega"}. ${lo < hi ? `Ostatak pokrivaju celi roditelji, red iznad. Najmanji do sada: ${best}.` : `Ostatka nema, i najmanji je <b>${best}</b>.`}` : `Nijedna ivica ne štrči: roditelji pokrivaju tačno isti deo, ${span(cover(from)[0], cover(to - 1)[1])}, pa se samo ide red naviše.`;
          if (now.length) told = true;
          snap({ look: (i) => (now.includes(i) ? "found" : was.includes(i) ? "seen" : i >= from && i < to ? "compare" : "idle"), top: cap, hl: [...(now.includes(from) && from % 2 ? ["best = best.min(self.nodes[lo]);"] : []), ...(to % 2 && now.includes(to - 1) && !(now.length === 1 && from % 2 && from === to - 1) ? ["best = best.min(self.nodes[hi]);"] : []), ...(now.length ? [] : ["lo /= 2;", "hi /= 2;"])], say: text });
          lo >>= 1; hi >>= 1;
        }
        out.push(best);
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno delova: ${used}`, answer: answerOf(out), hl: ["pub fn min(&self, from: usize, to: usize) -> Option<i32> {"], say: `Pitanja su uzela ukupno ${count(used, "deo", "dela", "delova")}. Nijedan element nije ušao dvaput. Upravo ta strogost košta: da delovi smeju da se preklope, dva bi uvek bila dovoljna.` });
      return f;
    },
    draw(f, { nums }) {
      const n = nums.length, L = leavesOf(n), t = treeOf(nums), depth = Math.log2(L), w = Math.min(C, 740 / n), x0 = (W - w * n) / 2, out = [...top(f)];
      for (let i = 1; i < 2 * L; i++) {
        const d = Math.floor(Math.log2(i)), size = 2 ** (depth - d), from = (i - 2 ** d) * size, to = Math.min(from + size, n);
        if (from >= n) continue;
        out.push(mark.cell(`n${i}`, x0 + from * w + 2, 262 - (depth - d) * 50, (to - from) * w - 4, 32, String(t[i]), { size: 15, state: f.look(i), ...(i >= L ? { sub: String(i - L) } : {}) }));
      }
      return [...out, drawOut(f.out, 332)];
    },
  };
  function leavesOf(n) { let l = 1; while (l < n) l *= 2; return l; }
  function treeOf(nums) { const L = leavesOf(nums.length), t = Array(2 * L).fill(Infinity); nums.forEach((v, i) => { t[L + i] = v; }); for (let i = L - 1; i > 0; i--) t[i] = Math.min(t[2 * i], t[2 * i + 1]); return t; }

  // ---------- 3. sparse table ----------
  const rowsOf = (items) => { const rows = [items]; for (let half = 1; 2 * half <= items.length; half *= 2) { const last = rows.at(-1); rows.push(last.slice(0, last.length - half).map((v, i) => Math.min(v, last[i + half]))); } return rows; };
  const sparse = {
    id: "tabela", tab: "3. Sparse table", name: "Sparse table", file: "sparse", title: "Dva čitanja, ma koliki opseg bio", height: 360, best: true,
    time: "O(1)", space: "O(n log n)",
    lead: "Red k čuva najmanji u svakom komadu dužine 2ᵏ. Pitanje nađe najduži komad koji staje i uzme dva takva, po jedan uz svaku ivicu.",
    pro: "Pitanje je uvek dva čitanja i jedno poređenje, bez petlje i bez grananja po ivicama", con: "Memorija raste kao n log n, a izmena jednog elementa kvari sve komade koji ga sadrže",
    article: [
      ["Ideja", `<p>${code("rows[k][i]")} je najmanji među 2ᵏ elemenata od mesta i. Red 0 je sam niz. Pitanje izračuna k iz dužine opsega, pa pročita ${code("rows[k][from]")} i ${code("rows[k][to - 2^k]")}.</p>`],
      ["Kako se red pravi iz prethodnog", `<p>Komad dužine 8 su dva komada dužine 4, jedan do drugog. Zato svako polje novog reda traži samo jedno poređenje, a ne osam. U kodu se prethodni red uparuje sa samim sobom pomerenim za pola komada: ${code("last.iter().zip(&last[half..])")}. ${concept("zip", "<code>zip</code>")} stane kad se kraći završi, i baš tako se dobije tačan broj polja, ${code("n - 2^k + 1")}, bez računanja granice.</p>`],
      ["Zašto uvek dva, a nikad tri", `<p>${code("ilog2")} daje najveći k za koji 2ᵏ staje u opseg. Kad bi dva komada ostavila rupu, u opseg bi stao i komad dvaput duži, pa k ne bi bio najveći. Isti račun pokriva i krajnost: ako je dužina tačno 2ᵏ, oba komada su isti, i nema posebnog slučaja.</p>`],
      ["Složenost", `<p>Redova je ⌊log₂ n⌋ + 1. Za milion elemenata to je 20 redova i oko 19 miliona brojeva: 76 megabajta uz 4 bajta po broju, a sam niz ima 4. Pravljenje je po jedno poređenje za svako polje. Pitanje ne zavisi ni od n ni od dužine opsega, bar po broju koraka.</p>`],
      ["Zašto ipak nije uvek isto brzo", `<p>Dva čitanja su dva nasumična mesta u memoriji. Dok cela tabela staje u keš, to je skoro besplatno. Kad ne staje, čeka se na memoriju, i pitanje poskupi iako je broj koraka isti. To se u merenju vidi kao blag rast na najvećim nizovima.</p>`],
      ["Zamke", `<ul><li><b>Prazan opseg.</b> ${code("ilog2")} od nule prekida program, vidi ${concept("leading-zeros-i-ilog2", "leading_zeros i ilog2")}. Zato se dužina prvo proveri, kroz ${code("checked_sub")} i ${code("filter")}.</li>
        <li><b>Zbir.</b> Ista tabela sa sabiranjem daje pogrešan broj čim se komadi preklope, a radi kad je dužina 2ᵏ i uzme se samo jedan. Greška zato ume da prođe kroz test sa zgodnim dužinama.</li>
        <li><b>Izmena.</b> Element iz sredine je u hiljadama komada. Tabela se tada pravi iznova, ili se uzima segment tree.</li></ul>`],
      ["Detalji u Rustu", `<ul><li>Redovi su različite dužine, pa je tabela ${code("Vec<Vec<i32>>")}. Pogrešna granica se zato prijavi kao pristup van niza, a ne kao tuđ broj iz susednog reda.</li>
        <li>${code("filter(|len| *len > 0)?")} spoji oba loša slučaja, obrnute ivice i praznu dužinu, u jedno ${code("None")}.</li></ul>`],
    ],
    frames({ nums, asks }) {
      const rows = rowsOf(nums), out = [], f = []; let read = 0, toldSame = 0;
      const snap = (o) => f.push({ out: [...out], shown: rows.length, right: `čitanja: ${read}`, look: () => "idle", ...o });
      snap({ shown: 1, top: "red 0 je sam niz", right: `polja: ${nums.length}`, hl: ["let mut rows = vec![items.to_vec()];"], say: "Komad dužine 1 je sam element, pa je prvi red gotov bez računanja." });
      let fields = nums.length;
      for (let k = 1; k < rows.length; k++) {
        const half = 2 ** (k - 1); fields += rows[k].length;
        snap({ shown: k + 1, look: (r, i) => (r === k && i === 0 ? "found" : r === k - 1 && (i === 0 || i === half) ? "active" : "idle"), top: `red ${k}: komadi dužine ${2 * half}`, right: `polja: ${fields}`, hl: ["let next = pairs.map(|(a, b)| *a.min(b)).collect();"], say: `Komad ${span(0, 2 * half)} su dve polovine iz prethodnog reda, od mesta 0 i od mesta ${half}: min(${rows[k - 1][0]}, ${rows[k - 1][half]}) = ${rows[k][0]}. ${k === 1 ? "Isto važi za svako polje, pa ceo red košta po jedno poređenje. " : ""}${rows[k].length === 1 ? "Drugi takav komad ne staje u niz." : `Poslednji komad počinje na mestu ${rows[k].length - 1}, da ne izađe iz niza.`}` });
      }
      asks.forEach((q, i) => {
        const p = pieces(q), len = q.to - q.from, a = rows[p.k][q.from], b = rows[p.k][q.to - p.len], best = Math.min(a, b), cap = `${i + 1}. pitanje: ${span(q.from, q.to)}`, same = p.len === len;
        snap({ q: [q.from, q.to], look: (r, c) => (r === p.k ? "compare" : r === 0 && c >= q.from && c < q.to ? "compare" : "idle"), top: cap, hl: ["let k = len.ilog2() as usize;", "let row = &self.rows[k];"], say: `Dužina je ${len}, a najveći stepen dvojke koji staje je ${p.len}. Odgovor je dakle u redu ${p.k}${i ? "." : ", i nijedan drugi se ne gleda."}` });
        read += 2; out.push(best);
        snap({ q: [q.from, q.to], p, look: (r, c) => (r === p.k && (c === q.from || c === q.to - p.len) ? "found" : r === 0 && c >= q.from && c < q.to ? "seen" : "idle"), top: `${cap}, min(${a}, ${b}) = ${best}`, hl: ["Some(row[from].min(row[to - (1 << k)]))"], say: same ? `Levi komad počinje na mestu ${q.from}, a desni na ${q.to} − ${p.len} = ${q.to - p.len}. ${toldSame++ ? `Opet isto polje: <b>${best}</b>.` : `To je isto polje, pročitano dvaput: <b>${best}</b>. Poseban slučaj u kodu ne treba.`}` : `Polje ${q.from} je komad ${span(...p.one)}, a polje ${q.to} − ${p.len} = ${q.to - p.len} komad ${span(...p.two)}. ${2 * p.len === len ? "Ovde se samo dodiruju." : `Preklapaju se na ${elems(2 * p.len - len)}.`} Manji od ${a} i ${b} je <b>${best}</b>.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno čitanja: ${read}`, answer: answerOf(out), hl: ["pub fn min(&self, from: usize, to: usize) -> Option<i32> {"], say: `Pitanja: ${asks.length}, čitanja: ${read}, uvek po dva. Cena je tabela od ${count(fields, "polja", "polja", "polja")} za niz od ${nums.length}.` });
      return f;
    },
    draw(f, { nums }) {
      const rows = rowsOf(nums), Y = [44, 112, 152, 192], out = [...top(f)];
      rows.slice(0, f.shown).forEach((r, k) => out.push(...row(`r${k}_`, `dužina ${2 ** k}`, Y[k], r, (i) => f.look(k, i), { sub: k === 0 })));
      if (f.p) out.push(label("c1l", 8, 259, "levi komad", { size: 13 }), bar("c1", 240, f.p.one, span(...f.p.one), "active"), label("c2l", 8, 295, "desni", { size: 13 }), bar("c2", 276, f.p.two, span(...f.p.two), "active"));
      else if (f.q) out.push(label("cl", 8, 259, "traženo", { size: 13 }), bar("c", 240, f.q, span(...f.q), "compare"));
      return [...out, drawOut(f.out, 346)];
    },
  };

  // ---------- 4. blokovi ----------
  const B = 3;
  const blocksOf = (nums) => { const n = nums.length, m = Math.ceil(n / B), low = (i) => Math.floor(i / B) * B; return { tail: nums.map((_, i) => least(nums, i, Math.min(low(i) + B, n))), head: nums.map((_, i) => least(nums, low(i), i + 1)), rows: rowsOf(Array.from({ length: m }, (_, b) => least(nums, b * B, Math.min(b * B + B, n)))) }; };
  const blocks = {
    id: "blokovi", tab: "4. Blokovi sa tabelom", name: "Blokovi sa tabelom", file: "blocks", title: "Tabela samo nad celim blokovima, a ivice posebno", height: 380,
    time: "O(1)", space: "O(n)",
    lead: "Tabela ne mora da zna svaki element, nego samo najmanji svakog bloka. Komadići na ivicama imaju svoja dva niza, a na slici je blok dužine 3 (u kodu 32).",
    pro: "Pitanje je i dalje stalan broj čitanja, a memorija ne raste sa logaritmom", con: "Više koda i tri različita puta kroz funkciju; opseg unutar jednog bloka mora da se pročita",
    article: [
      ["Ideja", `<p>U sparse table najviše mesta troše redovi, a svaki je dugačak skoro kao ceo niz. Ako se niz podeli na blokove od 32 i tabela napravi samo nad najmanjima blokova, ona ima 32 puta manje polja u redu, i pet redova manje.</p>`],
      ["Šta je sa ivicama", `<p>Opseg retko počinje na početku bloka. Zato uz svako mesto stoje još dva gotova odgovora: ${code("tail")}, najmanji od njega do kraja bloka, i ${code("head")}, najmanji od početka bloka do njega. Leva ivica uzima jedan, desna drugi, a sve između su celi blokovi.</p>`],
      ["Tri slučaja", `<ol><li>Obe ivice su u istom bloku: ${code("tail")} i ${code("head")} bi zahvatili i elemente van opsega, pa se čita redom, najviše 32 broja.</li>
        <li>Ivice su u susednim blokovima: dva čitanja, celih blokova nema.</li>
        <li>Između su celi blokovi: još dva čitanja iz tabele, preklopljena kao i ranije.</li></ol>`],
      ["Složenost", `<p>Blok je stalne dužine, pa je i prvi slučaj O(1): 32 ne raste sa n. Memorija su tri niza dužine n i tabela od oko (n / 32) · log₂(n / 32) polja. Za milion elemenata tabela je svega 0,4 broja po elementu, a sve zajedno oko 3,4, prema 19 kod cele tabele.</p>
        <p>Strogo gledano, tabela nad blokovima i dalje raste kao n log n, samo podeljena sa 32. Zato bi za O(n) na papiru blok morao da raste kao log n. Za nizove koji staju u memoriju razlike nema.</p>`],
      ["Veza sa podelom na korene", `<p>Ista podela sa blokom od √n i bez tabele je ${page("data_structures/sqrt_decomposition", "Sqrt decomposition")}: tamo se celi blokovi prolaze redom, a zauzvrat smeju i da se menjaju. Ovde se ne menjaju, pa i nad njima može da stoji gotova tabela.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("tail")} se pravi unazad kroz ${concept("chunks", "<code>chunks_mut</code>")}, pa poslednji, kraći blok ne traži poseban slučaj.</li>
        <li>Najmanji celog bloka je već na prvom mestu bloka u ${code("tail")}, i zato ga ${code("step_by(SIZE)")} samo pokupi.</li>
        <li>Poslednji traženi element je ${code("to - 1")}, a ne ${code("to")}. Zamena ta dva kvari baš opsege koji se završavaju na granici bloka, i zato test ${code("every_range")} proba svaki opseg niza do 139 elemenata.</li></ul>`],
    ],
    frames({ nums, asks }) {
      const { tail, head, rows } = blocksOf(nums), out = [], f = []; let read = 0, told = false;
      const snap = (o) => f.push({ out: [...out], right: `čitanja: ${read}`, look: () => "idle", ...o });
      snap({ shown: 1, top: "niz je podeljen na blokove", hl: ["items: items.to_vec(),"], say: `Na slici je blok dužine ${B}, da stane više njih; u kodu je 32. Blokova je ${rows[0].length}${nums.length % B ? ", a poslednji je kraći" : ""}.` });
      snap({ shown: 3, look: (w, i) => (["t", "h"].includes(w) && i < B ? "active" : "idle"), top: "do kraja bloka, i od početka bloka", hl: ["block[i - 1] = block[i - 1].min(block[i]);", "block[i] = block[i].min(block[i - 1]);"], say: `Uz svako mesto dva odgovora unutar bloka: najmanji <b>do kraja</b> bloka i najmanji <b>od početka</b>. U prvom bloku se vidi da se prvi pravi zdesna nalevo, a drugi sleva nadesno.` });
      snap({ shown: 4, look: (w, i) => (w === "b0" ? "active" : w === "t" && i % B === 0 ? "active" : "idle"), top: "sparse table nad blokovima", hl: ["let blocks: Vec<i32> = tail.iter().copied().step_by(SIZE).collect();"], say: `Prvo mesto bloka u gornjem od ta dva reda je najmanji celog bloka. Nad njima se pravi ista tabela kao u prethodnoj sceni, samo nad ${count(rows[0].length, "blokom", "bloka", "blokova")} umesto nad ${nums.length} elemenata.` });
      asks.forEach((q, k) => {
        const first = Math.floor(q.from / B), last = Math.floor((q.to - 1) / B), best = least(nums, q.from, q.to), cap = `${k + 1}. pitanje: ${span(q.from, q.to)}`, inside = (i) => i >= q.from && i < q.to;
        if (first === last) {
          read += q.to - q.from; out.push(best);
          return snap({ look: (w, i) => (w === "a" && inside(i) ? "found" : "idle"), top: `${cap}, u jednom bloku`, hl: ["if first == last {", "return self.items[from..to].iter().copied().min();"], say: `Obe ivice su u bloku ${first}. Gotovi odgovori idu do ivice bloka, pa bi mogli da zahvate i nešto van opsega. Čita se redom: ${nums.slice(q.from, q.to).join(", ")}. Najmanji je <b>${best}</b>.` });
        }
        const edges = Math.min(tail[q.from], head[q.to - 1]), whole = last - first - 1; read += 2;
        if (!whole) out.push(best);
        snap({ look: (w, i) => ((w === "t" && i === q.from) || (w === "h" && i === q.to - 1) ? "found" : w === "a" && inside(i) ? "seen" : "idle"), top: cap, hl: ["let edges = self.tail[from].min(self.head[to - 1]);", ...(whole ? [] : ["return Some(edges);"])], say: `Od mesta ${q.from} do kraja bloka ${first} najmanji je ${tail[q.from]}, a od početka bloka ${last} do mesta ${q.to - 1} je ${head[q.to - 1]}. ${told ? "" : "Oba su gotova, ma koliko komadići bili dugački. "}${whole ? `Ostaje ${count(whole, "ceo blok", "cela bloka", "celih blokova")} između.` : `Celih blokova između nema, pa je odgovor <b>${best}</b>.`}` });
        told = true;
        if (!whole) return;
        const lv = Math.floor(Math.log2(whole)), one = first + 1, two = last - 2 ** lv; read += 2; out.push(best);
        snap({ look: (w, i) => (w === `b${lv}` && (i === one || i === two) ? "found" : (w === "t" && i === q.from) || (w === "h" && i === q.to - 1) ? "seen" : w === "a" && inside(i) ? "seen" : "idle"), top: `${cap}, celi blokovi`, hl: ["Some(edges.min(row[first + 1]).min(row[last - (1 << k)]))"], say: `Celih blokova je ${whole}, pa se gleda red za ${count(2 ** lv, "blok", "bloka", "blokova")}: polje ${one}${two === one ? ", dvaput isto" : ` i polje ${two}`}. Tamo je ${Math.min(rows[lv][one], rows[lv][two])}, na ivicama ${edges}, dakle <b>${best}</b>.` });
      });
      snap({ look: () => "seen", top: "kraj", right: `ukupno čitanja: ${read}`, answer: answerOf(out), hl: ["pub fn min(&self, from: usize, to: usize) -> Option<i32> {"], say: `Čitanja je ukupno ${read}. Na ovako malom nizu ušteda u memoriji se ne vidi, jer dva pomoćna niza pojedu sve. Na velikom nizu nestaje umnožak sa logaritmom, i to je razlog za sav ovaj dodatni kod.` });
      return f;
    },
    draw(f, { nums }) {
      const { tail, head, rows } = blocksOf(nums), shown = f.shown ?? 4, out = [...top(f), ...row("a", "cena", 40, nums, (i) => f.look("a", i), { sub: true })];
      if (shown > 1) out.push(...row("t", "do kraja", 108, tail, (i) => f.look("t", i)), ...row("h", "od početka", 146, head, (i) => f.look("h", i)));
      if (shown > 3) rows.forEach((r, k) => { const y = 206 + k * 44; out.push(label(`bl${k}`, 8, y + 21, count(2 ** k, "blok", "bloka", "blokova"), { size: 13 }), ...r.map((v, b) => mark.cell(`b${k}_${b}`, cx(b * B) + 2, y, (Math.min(b * B + B, nums.length) - b * B) * C - 4, H, String(v), { size: 15, state: f.look(`b${k}`, b) }))); });
      return [...out, drawOut(f.out, 366)];
    },
  };

  // ---------- poređenje ----------
  const at = (rows, n) => rows.find((r) => r.n === n);
  const NAMES = [["scan", "prolaz"], ["tree", "segment tree"], ["sparse", "sparse table"], ["blocks", "blokovi sa tabelom"]];
  const compare = {
    nLabel: "dužina niza",
    layouts: [["nasumicno", "nasumični opsezi"], ["kratko", "opseg do 16 elemenata"], ["pravljenje", "pravljenje, po elementu"]],
    benchNote: "Nanosekunde. U prva dva rasporeda <b>po pitanju</b>, a svaki krug dobija nove, nasumične opsege, da se grananje ne nauči napamet. <b>Pravljenje</b> je po elementu niza, sa zauzimanjem memorije, bez oslobađanja. Vrednosti su nasumični <code>i32</code>. Medijana do 11 krugova od po najmanje 10 ms, <code>cargo run --release</code>, svako merenje u novom procesu. Brojke važe za ovaj računar; bitni su odnosi.",
    verdictTitle: "Izabrano: sparse table",
    verdict(bench, num) {
      const K = 1000, M = 1000000, one = (x) => num(Math.round(x * 10) / 10), r = (x) => (x < 10 ? one(x) : num(Math.round(x)));
      const t = (ns) => (ns < 1e3 ? `${r(ns)} ns` : ns < 1e6 ? `${r(ns / 1e3)} µs` : `${r(ns / 1e6)} ms`);
      const versus = (mine, other) => (other / mine >= 1.1 ? `${r(other / mine)} puta brži` : mine / other >= 1.1 ? `${r(mine / other)} puta sporiji` : "otprilike jednako brz");
      const k = at(bench.nasumicno, K), big = at(bench.nasumicno, M), mem = at(bench.memorija, M), make = at(bench.pravljenje, M);
      const beaten = (name) => ["nasumicno", "kratko"].flatMap((lay) => bench[lay].filter((x) => x[name] * 1.1 < x.sparse).map((x) => `${lay === "kratko" ? "kratki" : "nasumični"} opsezi, n = ${num(x.n)} (${t(x[name])} prema ${t(x.sparse)})`));
      const worth = (n) => { const q = at(bench.nasumicno, n), m = at(bench.pravljenje, n); return Math.ceil(((m.sparse - m.scan) * n) / (q.scan - q.sparse)); };
      const line = (name, x, show) => `<tr><td>${name}</td>${NAMES.map(([key]) => `<td>${show(x[key])}</td>`).join("")}</tr>`;
      const lost = (name) => { const list = beaten(name); return list.length ? `brži je za: ${list.join("; ")}` : "nije brži ni u jednom merenju pitanja"; };
      return `<p>Pitanje su dva čitanja i jedno poređenje, bez ijedne petlje. Na nizu od ${num(K)} elemenata troši ${t(k.sparse)}: prema segment tree-u (${t(k.tree)}) je ${versus(k.sparse, k.tree)}, a prema prolazu (${t(k.scan)}) ${versus(k.sparse, k.scan)}. Na ${num(M)} elemenata troši ${t(big.sparse)}, prema ${t(big.tree)} i ${t(big.scan)}.</p>
        <table><thead><tr><th>n = ${num(M)}</th>${NAMES.map(([, n]) => `<th>${n}</th>`).join("")}</tr></thead><tbody>
        ${line("nasumični opseg", big, t)}${line("opseg do 16", at(bench.kratko, M), t)}${line("pravljenje, po elementu", make, t)}${line("bajtova po elementu", mem, one)}</tbody></table>
        <ul><li><b>Gde gubi, memorija:</b> na ${num(M)} elemenata troši ${one(mem.sparse)} bajtova po elementu, ${one(mem.sparse / mem.blocks)} puta više od blokova sa tabelom i ${one(mem.sparse / mem.tree)} puta više od stabla.</li>
        <li><b>Prema blokovima sa tabelom:</b> ${blockText(lost("blocks"))}. Kad je niz veliki, blokovi su ozbiljna zamena: na ${num(M)} elemenata pitanje im traje ${t(big.blocks)} prema ${t(big.sparse)}, a naprave se za ${t(make.blocks)} po elementu prema ${t(make.sparse)}.</li>
        <li><b>Prema prolazu:</b> običan prolaz ${lost("scan").replace("brži je", "je brži")}.</li>
        <li><b>Koliko pitanja opravda tabelu:</b> pravljenje se prema prolazu isplati posle oko ${num(worth(K))} nasumičnih pitanja na ${num(K)} elemenata, i oko ${num(worth(M))} na ${num(M)}. Za manje od toga ne treba praviti ništa.</li></ul>`;
      function blockText(s) { return s.startsWith("brži") ? `blokovi su ${s.replace("brži je", "brži")}` : "blokovi nisu brži ni u jednom merenju pitanja"; }
    },
    article: [
      ["Kako čitati merenje", `
        <p>Prolaz raste srazmerno sa nizom, stablo sa logaritmom, a poslednja dva bi po broju koraka trebalo da budu ravna. Nisu sasvim: kad tabela preraste keš, dva čitanja sa nasumičnih mesta postanu najskuplji deo posla. Blokovi se tada izjednače sa tabelom ili je prestignu, iako čitaju četiri polja umesto dva, jer im je sve manje.</p>
        <p>Na kratkim opsezima u velikom nizu vidi se obrnuto. Prolaz čita nekoliko susednih brojeva, sve sa jednog ili dva mesta u memoriji, i nijedna struktura tu nema šta da uštedi.</p>`],
      ["Kako da izabereš", `
        <table><thead><tr><th>niz i pitanja</th><th>uzmi</th></tr></thead><tbody>
        <tr><td>malo pitanja, ili kratki opsezi</td><td>prolaz</td></tr>
        <tr><td>ne menja se, mnogo pitanja, memorija nije briga</td><td>sparse table</td></tr>
        <tr><td>ne menja se, ali je niz veliki</td><td>blokovi sa tabelom</td></tr>
        <tr><td>elementi se menjaju</td><td>${page("data_structures/segment_tree", "segment tree")}</td></tr>
        <tr><td>traži se zbir</td><td>${page("algorithms/prefix_sums", "prefiksni zbirovi")}</td></tr>
        <tr><td>opsezi su iste dužine i klize</td><td>${concept("monotoni-red", "monotoni red")}</td></tr></tbody></table>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>prolaz</th><th>segment tree</th><th>sparse table</th><th>blokovi sa tabelom</th></tr></thead><tbody>
        <tr><td>promeni jedan element</td><td>jedan upis</td><td>put do korena</td><td>pravi se iznova</td><td>popravi blok, pa tabelu iznad njega</td></tr>
        <tr><td>vrati i mesto najmanjeg</td><td>${code("min_by_key")}</td><td>u poljima par (vrednost, mesto)</td><td>u poljima samo mesto, a vrednost se čita iz niza</td><td>mesto u sva tri niza</td></tr>
        <tr><td>i najmanji i najveći</td><td>jedan prolaz za oba</td><td>par u polju</td><td>druga tabela</td><td>još jedan komplet nizova</td></tr>
        <tr><td>zbir umesto najmanjeg</td><td>radi</td><td>radi</td><td>ne radi zbog preklopa</td><td>ne radi zbog preklopa</td></tr>
        <tr><td>dopiši element na kraj</td><td>${code("push")}</td><td>radi dok ima praznih listova</td><td>po jedno polje u svaki red, O(log n)</td><td>dopuna poslednjeg bloka, i red tabele kad se blok popuni</td></tr></tbody></table>`],
      ["Gotovo u Rustu", `
        <p>Standardna biblioteka nema strukturu za najmanji u opsegu. Kod sparse table je dvadesetak redova bez ijednog posebnog slučaja, pa se obično samo prepiše.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Odgovor za svaki opseg.</b> Najbrže moguće pitanje, ali n² polja; već za sto hiljada elemenata to je 20 gigabajta.</li>
        <li><b>Blokovi od √n bez tabele.</b> Celi blokovi se prolaze redom. Vredi kad ima izmena, i zato ima svoju stranicu: ${page("data_structures/sqrt_decomposition", "Sqrt decomposition")}.</li>
        <li><b>Odgovor unutar bloka bez čitanja.</b> Uz svako mesto može da stoji maska onih koji su kandidati za najmanji, pa i opseg unutar bloka postane nekoliko operacija nad bitovima. Nije mereno ovde.</li>
        <li><b>Sva pitanja poznata unapred.</b> Tada se mogu urediti po desnoj ivici i odgovoriti jednim prolazom uz ${concept("monotoni-stek", "monotoni stek")}, bez ikakve tabele.</li></ul>`],
    ],
  };

  // ---------- dublje ----------
  const DS = [3, 1, 4, 2, 5, 1, 6, 2], DROWS = [DS, [], []];
  for (const half of [2, 4]) { const r = [...DS]; for (let s = 0; s < 8; s += 2 * half) { for (let i = s + half - 2; i >= s; i--) r[i] += r[i + 1]; for (let i = s + half + 1; i < s + 2 * half; i++) r[i] += r[i - 1]; } DROWS[Math.log2(half)] = r; }
  const NODES = { a: [240, 24], b: [130, 82], c: [370, 82], d: [60, 140], e: [200, 140], g: [370, 140], f: [200, 198] }, EDGES = [["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["c", "g"], ["e", "f"]];
  const TOUR = [..."abdbefebacgca"], DEPTH = { a: 0, b: 1, c: 1, d: 2, e: 2, g: 2, f: 3 };
  const figures = {
    "Zbir bez preklapanja": {
      label: "Zbir 2..7, dakle mesta od 2 do 6, iz dva gotova dela", height: 266,
      frames: () => [
        { n: 1, look: (k, i) => (k === 0 && i >= 2 && i <= 6 ? "compare" : "idle"), say: "Zbir mesta od 2 do 6 je 4 + 2 + 5 + 1 + 6 = 18. Dva komada dužine 4 bi se preklopila i dala više. Treba dva dela koja se <b>samo dodiruju</b>, ma gde bile ivice." },
        { n: 3, look: (k, i) => (k === 2 && (i === 3 || i === 4) ? "active" : "idle"), say: `Zato svaki red ima svoje sredine. U poslednjem je jedna, između mesta 3 i 4. Levo od nje stoji zbir <b>do sredine</b>, a desno zbir <b>od sredine</b>. Red iznad ima dve sredine, u svakoj polovini po jednu.` },
        { n: 3, bits: true, look: (k, i) => (k === 0 && (i === 2 || i === 6) ? "active" : "idle"), say: "Koja sredina razdvaja ivice? Mesto 2 je 010, a mesto 6 je 110. Prvi bit u kom se razlikuju je najviši, vrednost 4, i to je sredina na mestu 4. U kodu: <code>(from ^ last).ilog2()</code>." },
        { n: 3, bits: true, look: (k, i) => (k === 2 && (i === 2 || i === 6) ? "found" : k === 0 && i >= 2 && i <= 6 ? "seen" : "idle"), say: `U tom redu na mestu 2 piše ${DROWS[2][2]}, zbir od 2 do sredine, a na mestu 6 piše ${DROWS[2][6]}, zbir od sredine do 6. Zajedno <b>${DROWS[2][2] + DROWS[2][6]}</b>. Opet dva čitanja, a nijedan element nije uzet dvaput.` },
      ],
      draw: (f) => [...["niz", "sredine 2, 6", "sredina 4"].slice(0, f.n).flatMap((name, k) => row(`d${k}_`, name, 24 + (k ? 28 : 0) + k * 52, DROWS[k], (i) => f.look(k, i), { sub: k === 0 })), ...(f.bits ? [strong("bits", 96, 244, "2 = 010, 6 = 110, razlika 100")] : [])],
    },
    "Zajednički predak kao najmanji u opsegu": {
      label: "Najniži zajednički predak čvorova d i f", height: 320,
      frames: () => [
        { say: "Stablo sa sedam čvorova. Koji je najniži čvor koji je iznad i d i f? Penjanje od oba radi, ali u visokom stablu svako pitanje može da traje dugo." },
        { tour: true, say: "Obiđi stablo i zapiši čvor <b>svaki put kad se kroz njega prođe</b>, i pri povratku. Ispod je dubina. Stablo se ne menja, pa ni ovaj zapis." },
        { tour: true, at: [2, 5], say: "Prvi d je na mestu 2, a prvi f na mestu 5. Od jednog do drugog obilazak mora da se popne tačno do zajedničkog pretka, i nikad iznad njega." },
        { tour: true, at: [2, 5], hit: 3, say: "Zato je odgovor <b>najplići čvor između</b>: dubine su 2, 1, 2, 3, a najmanja je 1, čvor <b>b</b>. Pitanje o stablu je postalo najmanji u opsegu stalnog niza, i sparse table ga rešava sa dva čitanja." },
      ],
      draw: (f) => [
        ...EDGES.map(([p, c]) => mark.link(`e${c}`, NODES[p][0], NODES[p][1] + 30, NODES[c][0], NODES[c][1])),
        ...Object.entries(NODES).map(([k, [x, y]]) => mark.cell(`v${k}`, x - 20, y, 40, 30, k, { size: 16, state: f.hit && k === "b" ? "found" : f.at && (k === "d" || k === "f") ? "active" : "idle" })),
        ...(f.tour ? TOUR.map((k, i) => mark.cell(`t${i}`, 30 + i * 54, 262, 48, 30, k, { size: 16, sub: String(DEPTH[k]), state: i === f.hit ? "found" : f.at && (i === f.at[0] || i === f.at[1]) ? "active" : f.at && i > f.at[0] && i < f.at[1] ? "compare" : "idle" })) : []),
      ],
    },
  };
  const deep = {
    title: "Sparse table: šta sve sme da se preklopi",
    figures,
    article: [
      ["Čemu služi", `
        <p>Za mnogo pitanja nad nizom koji je završen: najniža cena između dva datuma, najslabiji signal na delu trase, najniža tačka krova između dva mesta. U algoritmima je češće skriven deo većeg posla. ${page("data_structures/suffix_array", "Suffix array")} uz sebe ima niz dužina zajedničkih početaka susednih sufiksa, a zajednički početak <b>bilo koja dva</b> je najmanji u tom nizu između njih.</p>`],
      ["Koje operacije podnose ponavljanje", `
        <table><thead><tr><th>operacija</th><th>${code("a ∘ a")}</th><th>preklop</th></tr></thead><tbody>
        <tr><td>najmanji, najveći</td><td>a</td><td>sme</td></tr>
        <tr><td>najveći zajednički delilac</td><td>a</td><td>sme</td></tr>
        <tr><td>I i ILI nad bitovima</td><td>a</td><td>sme</td></tr>
        <tr><td>zbir</td><td>2a</td><td>ne sme</td></tr>
        <tr><td>proizvod</td><td>a²</td><td>ne sme</td></tr>
        <tr><td>XOR</td><td>0</td><td>ne sme</td></tr></tbody></table>
        <p>Osobina se zove idempotentnost. Uz nju treba i da zagrade ne menjaju rezultat, jer se komad pravi od dve polovine. Kod XOR-a je greška najneprijatnija: preklopljeni elementi se tiho ponište.</p>`],
      ["Zbir bez preklapanja", `
        <p>Tabela može da se napravi i tako da se dva dela uvek samo dodiruju. Memorija je i dalje n log n, a pitanje dva čitanja, ali radi za <b>svaku</b> operaciju kod koje zagrade ne menjaju rezultat, i kad oduzimanje ne postoji, na primer za množenje matrica. Za običan zbir je preterana: tu su prefiksni zbirovi manji i jednako brzi. Kod je u ${code("lib.rs")}, modul ${code("disjoint")}, i test ga poredi sa pravim zbirom za svaki opseg.</p>`],
      ["Zajednički predak kao najmanji u opsegu", `
        <p>Obilazak zapisuje 2n − 1 čvorova, i uz svaki dubinu. Dva pitanja koja izgledaju potpuno različito tako postaju isto. Drugi put do istog cilja je ${concept("binarno-podizanje", "binarno podizanje")}: uz svaki čvor stoji predak na rastojanju 1, 2, 4, 8..., što je ista ideja stepena dvojke, samo se koraci nižu jedan za drugim umesto da se preklope.</p>`],
      ["Mesto umesto vrednosti", `
        <p>Često treba i gde je najmanji. Tada polja čuvaju mesto, a poredi se ${code("items[a] <= items[b]")}. Znak ${code("<=")} odlučuje da među jednakima pobedi levi, i to mora da bude isto pri pravljenju i pri pitanju. Pitanje tada ima dva čitanja više, jer se vrednosti čitaju iz niza.</p>`],
      ["Analogija", `
        <p>Dve lenjirske trake od po metar pokriju dasku od metar i po tako što se jedna prisloni uz levi, a druga uz desni kraj. U sredini leže jedna preko druge. Ako se traži najdublja ogrebotina, svejedno je što je deo pregledan dvaput. Ako se broje ogrebotine, one u sredini su izbrojane dvaput.</p>`],
      ["Kako se implementira", `
        <ol><li>Red 0 je kopija niza.</li><li>Sledeći red nastaje iz prethodnog, uparenog sa samim sobom pomerenim za pola komada.</li><li>Stani kad komad više ne staje u niz.</li><li>U pitanju prvo odbaci prazan opseg, pa ${code("k = len.ilog2()")}.</li><li>Uporedi sa prolazom na <b>svakom</b> opsegu kratkog niza. Greška za jedan se vidi samo na nekim dužinama.</li></ol>`],
      ["Prednosti i mane", `
        <ul><li><b>Za:</b> svako pitanje radi isti broj koraka, pa nema ulaza na kom odjednom uspori.</li>
        <li><b>Za:</b> tabela se posle pravljenja samo čita, pa je više niti može deliti kroz ${code("&Sparse")} bez brave.</li>
        <li><b>Protiv:</b> dvaput duži niz znači više nego dvaput veću tabelu.</li>
        <li><b>Protiv:</b> nijedna izmena nije jeftina.</li></ul>`],
      ["Veze sa drugim stranicama", `
        <ul><li><b>${page("data_structures/segment_tree", "Segment tree")}</b>: delovi bez preklopa, i zato smeju i zbir i izmene.</li>
        <li><b>${page("data_structures/fenwick_tree", "Fenwick tree")}</b>: zbir uz izmene, u jednom nizu.</li>
        <li><b>${page("data_structures/sqrt_decomposition", "Sqrt decomposition")}</b>: blokovi kad se niz menja.</li>
        <li><b>${page("data_structures/wavelet_tree", "Wavelet tree")}</b>: stalan niz, ali pitanje je k-ti najmanji, a ne samo prvi.</li></ul>`],
    ],
  };

  LC.start({
    title: "Sparse table", group: "Range queries", home: "data_structures/index.html", strict: true,
    summary: "Najmanji u opsegu niza koji se ne menja: dva gotova komada dužine 2ᵏ pokriju svaki opseg, i preklapanje im ne smeta, pa je pitanje O(1).",
    input: {
      fields: [{ id: "nums", label: "niz", size: 34 }, { id: "asks", label: "opsezi", size: 26 }],
      presets: [
        { label: "Najniža cena između dva dana", values: { nums: "42 38 45 31 36 29 40 33 47 35", asks: "1..8 6..10 0..4 6..7" } },
        { label: "Dužina je baš stepen dvojke", values: { nums: "8 3 9 5 7 6 4 10", asks: "0..8 2..6 1..3" } },
        { label: "Najmanji je baš u preklopu", values: { nums: "50 40 30 10 30 40 50", asks: "0..7 1..6 0..5" } },
        { label: "Svi isti: preklop se ne vidi u min, a u zbiru da", values: { nums: "7 7 7 7 7 7 7 7 7", asks: "0..9 1..8 3..6" } },
        { label: "Dugačak opseg preko četiri bloka", values: { nums: "61 17 48 23 90 35 72 11 54 29 83 40", asks: "1..11 0..12 4..8 2..5" } },
      ],
      parse(v) {
        const nums = v.nums.trim().split(/[\s,]+/).filter(Boolean).map((s) => { if (!/^\d{1,2}$/.test(s)) throw new Error("Elementi niza su celi brojevi od 0 do 99."); return Number(s); });
        if (nums.length < 4 || nums.length > CAP) throw new Error(`Za prikaz treba od 4 do ${CAP} elemenata.`);
        const asks = v.asks.trim().split(/[\s,]+/).filter(Boolean).map((s) => { const m = /^(\d+)\.\.(\d+)$/.exec(s); if (!m) throw new Error(`„${s}“ nije opseg; piše se kao 1..8.`); const q = { from: Number(m[1]), to: Number(m[2]) }; if (q.from >= q.to || q.to > nums.length) throw new Error(`Opseg „${s}“ mora da bude rastući i unutar niza; najveći je 0..${nums.length}.`); return q; });
        if (asks.length < 1 || asks.length > 5) throw new Error("Za prikaz treba od 1 do 5 opsega.");
        return { nums, asks };
      },
      random(rnd) {
        const below = (n) => Math.floor(rnd() * n), n = 4 + below(CAP - 3), high = rnd() < 0.3 ? 4 : 100;
        return { nums: Array.from({ length: n }, () => below(high)), asks: Array.from({ length: 1 + below(5) }, () => { const from = below(n); return { from, to: from + 1 + below(n - from) }; }) };
      },
      /** Nezavisno od scena: broj je u opsegu, i nijedan u opsegu nije manji. */
      valid({ nums, asks }, ans) {
        const got = ans.replace(/^najmanji: /, "").split(" ").map(Number);
        return ans.startsWith("najmanji: ") && got.length === asks.length && asks.every((q, k) => { let hit = false; for (let i = q.from; i < q.to; i++) { if (nums[i] < got[k]) return false; hit ||= nums[i] === got[k]; } return hit; });
      },
    },
    scenes: [task, scan, tree, sparse, blocks], compare, deep,
  });
})();
