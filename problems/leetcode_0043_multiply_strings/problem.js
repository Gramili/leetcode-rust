// Multiply Strings: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const C = W / 2, S = 38, P = 44;
  const code = (t) => `<code>${t}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const low = (t) => [...t].reverse().map(Number); // cifre od jedinica
  const product = (a, b) => String(BigInt(a) * BigInt(b));

  /** Polje koje je p-to sdesna, kad je ukupno `cols` kolona na sredini scene. */
  const colX = (p, cols, pitch = P) => C + (cols * pitch) / 2 - (p + 1) * pitch + (pitch - S) / 2;
  const label = (key, y, t, cols, pitch = P) => mark.text("l" + key, Math.max(70, C - (cols * pitch) / 2 - 12), y + S / 2 + 5, t, { anchor: "end", cls: "label", size: 13 });
  const formula = (y, t) => mark.text("formula", C, y, t ?? "", { anchor: "middle", size: 17, cls: "strong" });
  const counter = (n) => mark.text("count", W - 20, 22, `množenja: ${n}`, { anchor: "end", cls: "label", size: 13 });
  /** Red polja poravnat udesno; `digits` ide od jedinica. */
  const line = (key, digits, y, cols, state, o = {}) => digits.flatMap((d, p) => (d == null ? [] : [mark.cell(`${key}${p}`, colX(p + (o.shift ?? 0), cols), y, S, S, d, { state: state(p), sub: o.sub?.(p), size: 18 })]));

  // ---------- zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Pomnoži brojeve koji ne staju ni u jedan tip", height: 250,
    lead: "Dva nenegativna broja su zadata kao <b>tekst</b>, do 200 cifara svaki. Vrati njihov proizvod, takođe kao tekst.",
    frames({ a, b }) {
      const r = product(a, b);
      return [
        { say: `Brojevi su ${a} i ${b}, ali zapisani znak po znak. Znak <code>'5'</code> nije broj 5, nego znak sa kodom 53, pa iz svakog prvo treba izvući vrednost.` },
        { say: `Dužine su ${a.length} i ${b.length}, pa proizvod ima najviše ${a.length + b.length} ${plural(a.length + b.length, "cifru", "cifre", "cifara")}. Za dva broja od po 200 cifara to je 400, a u najveći ugrađeni tip, <code>u128</code>, staje ih 39.`, room: true },
        { say: `Proizvod je <b>${r}</b>. Ovako mali brojevi bi mogli i direktno, ali postupak mora da radi za svaku dužinu.`, r, answer: r },
      ];
    },
    draw(f, { a, b }) {
      const n = a.length + b.length;
      return [label("a", 30, "num1", n), label("b", 78, "num2", n), label("r", 160, "proizvod", n), ...line("a", low(a), 30, n, () => "idle"), ...line("b", low(b), 78, n, () => "idle"),
        mark.link("rule", C - (n * P) / 2, 137, C + (n * P) / 2, 137, { state: "idle" }),
        ...(f.r ? line("r", low(f.r), 160, n, () => "found") : f.room ? line("r", Array(n).fill(""), 160, n, () => "ghost") : [])];
    },
    article: [
      ["Šta se traži", `
        <p>Zadatak izričito zabranjuje dve prečice: gotovu biblioteku za velike brojeve i pretvaranje celog teksta u broj. Drugo i ne bi uspelo, jer broj od 200 cifara ne staje ni u jedan ugrađeni tip.</p>
        <p>Ograničenja sa sajta: od 1 do 200 cifara, bez vodećih nula, osim kad je sam broj nula.</p>`],
      ["Gde su zamke", `
        <ul><li><b>Nula.</b> Proizvod 0 · 52 je „0“, a ne „00“ i ne prazan tekst. Brisanje vodećih nula mora da stane pre poslednje.</li>
        <li><b>Dužina rezultata.</b> Broj od m i broj od n cifara daju m + n ili m + n − 1 cifru (osim kad je jedan od njih nula).</li>
        <li><b>Prenos koji ide daleko.</b> Za 999 · 999 skoro svako mesto prenosi dalje.</li></ul>`],
      ["Zašto se vežba nešto što svaki jezik ima", `
        <p>Ovako rade biblioteke za velike brojeve, samo u osnovi 2⁶⁴ umesto 10. Na njima počiva šifrovanje. Ovaj zadatak pokazuje i koliko izbor osnove menja brzinu: isti postupak je sa krupnijim „ciframa“ desetinama puta brži.</p>`],
    ],
  };

  // ---------- 1. red po red ----------
  const rows = {
    id: "red_po_red", tab: "1. Red po red", name: "Red po red", file: "row_by_row", title: "Množenje kao na papiru", height: 300,
    time: "O(m · n)", space: "O(m + n)",
    lead: "Za svaku cifru drugog broja se napiše red: prvi broj puta ta cifra. Svaki red je pomeren za jedno mesto, i svi se saberu.",
    pro: "Poznato iz škole, i svaki deo može da se proveri posebno", con: "Svaka cifra se obrađuje dvaput: pri množenju i pri sabiranju",
    why: [["Prednost", "Dva jednostavna koraka, svaki u svojoj funkciji."], ["Mana", "Za svaku cifru nastaje novi red, koji se odmah baca."]],
    frames({ a, b }) {
      const A = low(a), B = low(b), n = a.length + b.length, f = [];
      let total = [], count = 0;
      const snap = (o) => f.push({ total: [...total], count, ...o });
      snap({ hl: ["let (a, b) = (digits(&num1), digits(&num2));"], say: "Tekst se pretvara u cifre, i to od jedinica naviše. Prenos ide u tom smeru, pa je tako zgodnije. Na slici je redosled uobičajen, sa jedinicama desno." });
      B.forEach((d, s) => {
        const row = []; let carry = 0;
        A.forEach((x, i) => {
          const p = x * d + carry, was = carry; row.push(p % 10); carry = Math.floor(p / 10); count++;
          if (s === 0) snap({ s, i, row: [...row], carry, text: `${x} · ${d}${was ? ` + ${was}` : ""} = ${p}`, hl: ["let product = d * digit + carry;", "row.push(product % 10);", "carry = product / 10;"], say: `${x} · ${d}${was ? `, plus ${was} iz prethodnog mesta,` : ""} je ${p}. Piše se ${p % 10}${carry ? `, a ${carry} se pamti za sledeće mesto` : ", i ništa se ne prenosi"}.` });
        });
        row.push(carry);
        if (s === 0) snap({ s, row: [...row], hl: ["row.push(carry);"], say: `Na kraj reda ide poslednji prenos, ${carry}. Red je ${a} · ${d} = ${+a * d}.${carry === 0 ? " Vodeća nula za sada ostaje." : ""}` });
        else snap({ s, row: [...row], hl: ["let row = times_digit(&a, digit);"], say: `Sledeća cifra je ${d}: ${a} · ${d} = ${+a * d}. Pošto ona vredi ${10 ** s} puta više, red je pomeren za ${s} ${plural(s, "mesto", "mesta", "mesta")} ulevo.` });
        while (total.length < s + row.length) total.push(0);
        let c = 0;
        for (let i = s; i < total.length; i++) { const t = total[i] + row[i - s] + c; total[i] = t % 10; c = Math.floor(t / 10); }
        snap({ s, row: [...row], added: true, hl: ["add_shifted(&mut total, &row, shift);"], say: `${s === 0 ? "Zbir je bio prazan, pa je sada jednak prvom redu." : `Red se dodaje na zbir. Sada je u njemu ${a} · ${b.slice(b.length - s - 1)} = ${+a * +b.slice(b.length - s - 1)}.`}` });
      });
      const r = product(a, b), cut = total.length - r.length;
      snap({ done: true, keep: r.length, answer: r, hl: ["while total.len() > 1 && total.last() == Some(&0) {", "total.iter().rev().map(|&d| char::from(b'0' + d)).collect()"], say: `${cut ? `Vodećih nula ima ${cut}, i one se brišu${r === "0" ? ", ali jedna mora da ostane" : ""}.` : "Vodećih nula nema."} Cifre se okrenu i pretvore u znakove: <b>${r}</b>.` });
      return f;
    },
    draw(f, { a, b }) {
      const n = a.length + b.length, A = low(a), B = low(b);
      const m = [counter(f.count), label("a", 26, "num1", n), label("b", 72, "num2", n), label("row", 142, "row", n), label("t", 206, "total", n),
        ...line("a", A, 26, n, (p) => (p === f.i ? "active" : "idle")), ...line("b", B, 72, n, (p) => (p === f.s ? "active" : p < f.s || f.done ? "seen" : "idle")), mark.link("rule", C - (n * P) / 2, 126, C + (n * P) / 2, 126)];
      if (f.row && !f.done) m.push(...line("row", f.row, 142, n, (p) => (p === f.i ? "compare" : "idle"), { shift: f.s }));
      m.push(...line("t", f.total, 206, n, (p) => (f.done ? (p < f.keep ? "found" : "dim") : f.added ? "active" : "seen")));
      if (f.carry) m.push(mark.text("carry", 40, 168, `prenos ${f.carry}`, { size: 14 }));
      return [...m, formula(282, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Broj 834 je 800 + 30 + 4, pa je proizvod zbir tri jednostavnija proizvoda. Množenje jednom cifrom je lako, a množenje sa 10 ili 100 je samo pomeranje ulevo.</p>
        <pre>    1205
   · 834
   -----
    4820      1205 · 4
   3615       1205 · 3, pomereno za 1
  9640        1205 · 8, pomereno za 2
 -------
 1004970</pre>`],
      ["Zašto je dovoljan mali tip", `
        <p>Najveći proizvod dve cifre je 81, a najveći prenos 8, pa međurezultat nikad ne prelazi 89. Staje u <code>u8</code>. Isto važi za sabiranje: 9 + 9 + 1 = 19.</p>`],
      ["Zašto poslednji prenos može da se zanemari", `
        <p>Zbir prvih nekoliko redova je proizvod broja ${code("num1")} i nekoliko poslednjih cifara broja ${code("num2")}. Takav proizvod nema više cifara nego što oba činioca imaju zajedno, a toliko mesta je u ${code("total")} već napravljeno. Zato na kraju sabiranja nema šta da se prenese.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Za dva broja od 200 cifara je to 40.000 množenja i isto toliko sabiranja.</p>
        <p><b>Memorija, O(m + n).</b> Zbir i jedan red. Kad bi se svi redovi čuvali do kraja, bilo bi O(m · n).</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>text.bytes().rev()</code> daje bajtove od kraja. Cifre su u tekstu po jedan bajt, pa je to bezbedno.</li>
        <li>${concept("char-from", "char::from")} vraća bajt u znak, a <code>collect</code> od znakova pravi <code>String</code>.</li></ul>`],
    ],
  };

  // ---------- 2. mesto i + j ----------
  const positions = {
    id: "mesto_i_j", tab: "2. Mesto i + j", name: "Mesto i + j", file: "positions", title: "Svaki proizvod zna svoje mesto", height: 270,
    time: "O(m · n)", space: "O(m + n)",
    lead: "Ne pišu se redovi. Proizvod cifara sa mesta i i j se odmah dodaje na mesto i + j + 1 u rezultatu, a prenos na mesto levo od njega.",
    pro: "Jedan niz, dve petlje i nijedan međured", con: "I dalje ide cifru po cifru, pa za 200 cifara radi 40.000 koraka",
    why: [["Prednost", "Najkraći zapis školskog množenja."], ["Ključ", "Mesto proizvoda zavisi samo od zbira i + j."]],
    frames({ a, b }) {
      const m = a.length, n = b.length, cells = Array(m + n).fill(0), f = [];
      let count = 0;
      const snap = (o) => f.push({ cells: [...cells], count, ...o });
      snap({ hl: ["let mut cells = vec![0_u8; a.len() + b.len()];"], say: `Proizvod brojeva od ${m} i ${n} ${plural(n, "cifre", "cifre", "cifara")} ima najviše ${m + n}. Toliko mesta se odmah napravi. Ovde se mesta broje sleva, od najviše cifre.` });
      for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
        const p = a[i] * b[j], was = cells[i + j + 1], sum = was + p; count++;
        cells[i + j + 1] = sum % 10; cells[i + j] += Math.floor(sum / 10);
        const big = cells[i + j];
        snap({ i, j, text: `${a[i]} · ${b[j]}${was ? ` + ${was}` : ""} = ${sum}`, hl: ["let sum = cells[i + j + 1] + product;", "cells[i + j + 1] = sum % 10;", "cells[i + j] += sum / 10;"], say: `${count === 1 ? "Kreće se od poslednjih cifara. " : j === n - 1 ? `Sledeća cifra prvog broja, ${a[i]}. Sve se pomera za jedno mesto ulevo. ` : ""}${a[i]} · ${b[j]} = ${p}${was ? `, a na mestu ${i + j + 1} je već ${was}, pa je zbir ${sum}` : ""}. Na mestu ${i + j + 1} ostaje ${sum % 10}, a na mesto ${i + j} se dodaje ${Math.floor(sum / 10)}.${big > 9 ? ` Tamo je sada ${big}, što nije cifra. To je u redu: sledeći korak obrađuje baš to mesto.` : ""}` });
      }
      const r = product(a, b), zeros = m + n - r.length;
      snap({ done: true, keep: zeros, answer: r, hl: ["let start = cells.iter().position(|&d| d != 0);", ".map(|&d| char::from(b'0' + d))"], say: `${r === "0" ? "Sva mesta su nule. <code>position</code> ne nalazi ništa, pa se uzima poslednje mesto i ostaje jedna nula." : zeros ? `Prvih ${zeros === 1 ? "mesto je nula, pa se preskače" : `${zeros} mesta su nule, pa se preskaču`}.` : "Prvo mesto nije nula, pa se uzima ceo niz."} Rezultat je <b>${r}</b>, posle ${count} ${plural(count, "množenja", "množenja", "množenja")}.` });
      return f;
    },
    draw(f, { a, b }) {
      const m = a.length, n = b.length, t = m + n, rev = (x) => [...x].reverse();
      return [counter(f.count), label("a", 26, "num1", t), label("b", 90, "num2", t), label("c", 172, "cells", t),
        ...line("a", low(a), 26, t, (p) => (m - 1 - p === f.i ? "active" : "idle"), { sub: (p) => m - 1 - p }), ...line("b", low(b), 90, t, (p) => (n - 1 - p === f.j ? "active" : "idle"), { sub: (p) => n - 1 - p }),
        ...line("c", rev(f.cells), 172, t, (p) => { const at = t - 1 - p; return f.done ? (at >= f.keep ? "found" : "dim") : f.i == null ? "ghost" : at === f.i + f.j + 1 ? "found" : at === f.i + f.j ? "compare" : "idle"; }, { sub: (p) => t - 1 - p }),
        formula(256, f.text)];
    },
    article: [
      ["Ideja", `
        <p>Na papiru se redovi pišu zato da bi se mesta poravnala. Ali gde koji proizvod pripada se zna unapred. Cifra koja je p mesta od kraja vredi 10<sup>p</sup>. Proizvod cifara sa p i q mesta od kraja vredi 10<sup>p+q</sup>, pa ide na mesto p + q od kraja.</p>
        <p>Kad se mesta broje sleva, isto pravilo glasi: cifre sa i i j daju broj na mestima i + j (desetica) i i + j + 1 (jedinica).</p>`],
      ["Zašto je tačno", `
        <p>Proizvod zbirova je zbir svih pojedinačnih proizvoda. Svaki par cifara se obradi tačno jednom i doda na svoje mesto, pa je na kraju zbir potpun. Prenos samo premešta deset jedinica u jednu višu, i vrednost se ne menja.</p>`],
      ["Broj veći od 9 na mestu i + j", `
        <p>Red <code>cells[i + j] += sum / 10</code> ne proverava da li je rezultat i dalje cifra. Na tom mestu je bilo najviše 9, a dodaje se najviše 9, dakle do 18.</p>
        <p>U sledećem koraku je j manje za jedan, pa isto mesto postaje i + j + 1. Tada se na njega doda proizvod, najviše 18 + 81 = 99, i ostane jedna cifra. Za poslednji korak u redu nema sledećeg, ali je tada mesto i + j prvi put upotrebljeno. Na njemu je bila nula, pa prenos od najviše 9 staje.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Isti broj množenja kao red po red, ali bez posebnog sabiranja.</p>
        <p><b>Memorija, O(m + n).</b> Samo rezultat.</p>`],
      ["Zašto nije mnogo brže od prethodnog", `
        <p>Najskuplje je isto u oba: za svaki par cifara ide jedno deljenje sa 10. Štedi se sabiranje i zauzimanje redova, a to je manji deo posla. Pravo ubrzanje dolazi tek kad se smanji broj parova.</p>`],
    ],
  };

  // ---------- 3. Karacuba ----------
  const BW = 214, BOX = (i) => C + (i - 1) * (BW + 16) - BW / 2;
  const karatsuba = {
    id: "karacuba", tab: "3. Karacuba", name: "Karacubin algoritam", file: "karatsuba", title: "Tri množenja umesto četiri", height: 300,
    time: "O(n^1,59)", space: "O(n)",
    lead: "Oba broja se preseku na pola. Umesto četiri proizvoda polovina dovoljna su tri, jer se četvrti dobija oduzimanjem. Isto se ponovi za svaku polovinu.",
    pro: "Jedino rešenje ispod O(m · n): za hiljade cifara je najbrže", con: "Do 200 cifara je priprema skuplja od uštede, a kod je najduži",
    why: [["Prednost", "Za dvostruko duže brojeve ima tri puta, a ne četiri puta više posla."], ["Mana", "Isplati se tek kad brojevi imaju hiljade cifara."]],
    frames({ a, b }) {
      const len = Math.max(a.length, b.length), A = a.padStart(len, "0"), B = b.padStart(len, "0"), r = product(a, b), f = [];
      const snap = (o) => f.push({ A, B, len, half: 0, box: [], ...o });
      const OUT = 'write!(text, "{cell:0width$}").unwrap();';
      snap({ hl: ["let mut cells = product(&blocks(&num1, len), &blocks(&num2, len));"], say: `Oba broja dobijaju istu dužinu${a.length !== b.length ? ", tako što se kraći dopuni nulama sleva" : ""}. U kodu je jedno mesto blok od šest cifara, a ovde samo jedna cifra, da bi se postupak video na kratkom broju.` });
      if (len < 2) {
        snap({ count: 1, box: [null, `${A} · ${B} = ${r}`, null], on: 1, hl: ["if n <= 32 {", "*cell += x * y;"], say: "Brojevi su prekratki za podelu, pa se množe na običan način. I u kodu je tako: deli se tek kad ima više od 32 bloka." });
        snap({ count: 1, box: [null, `${A} · ${B} = ${r}`, null], r, ok: true, answer: r, hl: [OUT], say: `Rezultat je <b>${r}</b>.` });
        return f;
      }
      const half = Math.floor(len / 2), cut = (t) => [t.slice(0, len - half), t.slice(len - half)], [ah, al] = cut(A), [bh, bl] = cut(B);
      const lo = +al * +bl, hi = +ah * +bh, as = +al + +ah, bs = +bl + +bh, both = as * bs, mid = both - lo - hi, box = [null, null, null];
      const go = (o) => snap({ half, box: [...box], ...o });
      go({ hl: ["let (a_low, a_high) = a.split_at(half);", "let (b_low, b_high) = b.split_at(half);"], say: `Svaki broj se seče na viši i niži deo: ${+A} = ${+ah} · 10${half > 1 ? `<sup>${half}</sup>` : ""} + ${+al}. Običan račun bi sada tražio četiri proizvoda: viši sa višim, niži sa nižim, i dva unakrsna.` });
      box[2] = `${+al} · ${+bl} = ${lo}`;
      go({ on: 2, part: "low", count: 1, hl: ["let low = product(a_low, b_low);"], say: `Prvo množenje: niži delovi, ${+al} · ${+bl} = ${lo}. U kodu se i ono radi istim postupkom, sve dok delovi ne postanu kratki.` });
      box[0] = `${+ah} · ${+bh} = ${hi}`;
      go({ on: 0, part: "high", count: 2, hl: ["let high = product(a_high, b_high);"], say: `Drugo množenje: viši delovi, ${+ah} · ${+bh} = ${hi}.` });
      box[1] = `${as} · ${bs} = ${both}`;
      go({ on: 1, part: "all", count: 3, hl: ["let both = product(&sum(a_low, a_high), &sum(b_low, b_high));"], say: `Treće množenje: zbirovi delova, (${+ah} + ${+al}) · (${+bh} + ${+bl}) = ${both}. Kad se zagrade pomnože, unutra su sva četiri proizvoda: oba unakrsna, i još dva koja već znamo.` });
      box[1] = `${both} − ${hi} − ${lo} = ${mid}`;
      go({ on: 1, count: 3, hl: ["out[i + half] += x;"], say: `Kad se poznata dva oduzmu, ostaje ${mid}. To je zbir unakrsnih proizvoda, ${+ah} · ${+bl} + ${+al} · ${+bh}, a nijedan od njih nije računat.` });
      go({ count: 3, text: `${hi} · 10^${2 * half} + ${mid} · 10^${half} + ${lo}`, hl: ["out[i] += x;", "out[i + 2 * half] += x;"], say: `Delovi se sabiraju na svojim mestima: viši je pomeren za ${2 * half} ${plural(2 * half, "mesto", "mesta", "mesta")}, srednji za ${half}, a niži ostaje. Pomeranje nije množenje, nego samo drugi početak u nizu.` });
      go({ count: 3, r, ok: true, answer: r, hl: ["let sum = *cell + carry;", OUT], say: `Na kraju se jednom prođe sa prenosom i broj se ispiše: <b>${r}</b>. Umesto četiri množenja polovina bila su dovoljna tri.` });
      return f;
    },
    draw(f) {
      const { len, half, A, B } = f, gap = half ? 26 : 0, x = (p) => C + (len * P + gap) / 2 - (p + 1) * P + 3 - (half && p >= half ? gap : 0);
      const part = (p) => (f.part === "all" ? "active" : f.part === "low" && p < half ? "active" : f.part === "high" && p >= half ? "active" : "idle");
      const row = (key, t, y) => [...t].reverse().map((d, p) => mark.cell(key + p, x(p), y, S, S, d, { state: part(p), size: 18 }));
      const m = [counter(f.count ?? 0), mark.text("la", C - (len * P + gap) / 2 - 14, 55, "num1", { anchor: "end", cls: "label", size: 13 }), mark.text("lb", C - (len * P + gap) / 2 - 14, 101, "num2", { anchor: "end", cls: "label", size: 13 }), ...row("a", A, 30), ...row("b", B, 76)];
      const names = ["viši delovi", "srednji deo", "niži delovi"];
      if (half) m.push(mark.text("hh", (x(len - 1) + x(half) + S) / 2, 20, "viši", { anchor: "middle", cls: "label", size: 13 }), mark.text("hl", (x(half - 1) + x(0) + S) / 2, 20, "niži", { anchor: "middle", cls: "label", size: 13 }));
      for (let i = 0; i < 3; i++) if (half || i === 1) {
        m.push(mark.text("n" + i, BOX(i) + BW / 2, 150, half ? names[i] : "proizvod", { anchor: "middle", cls: "label", size: 13 }));
        const t = f.box[i] ?? "";
        m.push(mark.cell("p" + i, BOX(i), 158, BW, 38, t, { size: t.length > 20 ? 13 : 15, state: f.box[i] == null ? "ghost" : f.on === i ? "active" : "seen" }));
      }
      m.push(formula(224, f.text));
      if (f.r) m.push(mark.cell("res", C - 150, 240, 300, 42, f.r, { state: "found", size: 20 }));
      return m;
    },
    article: [
      ["Ideja", `
        <p>Preseci oba broja na pola. Ako je B vrednost mesta na kom se seče, važi:</p>
        <pre>(a₁·B + a₀) · (b₁·B + b₀)
  = a₁b₁ · B²  +  (a₁b₀ + a₀b₁) · B  +  a₀b₀</pre>
        <p>Tu su četiri proizvoda, pa se time još ništa ne dobija. Anatolij Karacuba je 1960. primetio da srednji zbir može i ovako:</p>
        <pre>a₁b₀ + a₀b₁ = (a₁ + a₀)·(b₁ + b₀) − a₁b₁ − a₀b₀</pre>
        <p>Dva proizvoda sa desne strane su već izračunata. Jedno množenje je zamenjeno sa nekoliko sabiranja, a sabiranje dugih brojeva je mnogo jeftinije. Više o tome na stranici ${concept("karacubin-algoritam", "Karacubin algoritam")}.</p>`],
      ["Odakle eksponent 1,59", `
        <p>Za dvostruko duže brojeve ima tri puta više malih množenja. Posle k polovljenja ih je 3<sup>k</sup>, a k je log₂ n. Zato je ukupno n<sup>log₂ 3</sup>, a log₂ 3 je približno 1,585. Običan postupak ima četiri puta više, dakle n².</p>`],
      ["Zašto se ne polovi do kraja", `
        <p>Svaka podela pravi nove nizove, dva zbira i nekoliko prolaza. Za kratke brojeve je to skuplje od množenja koje se uštedi. Zato se ispod određene dužine prelazi na obično množenje. Ovde je granica 32 bloka, dakle 192 cifre.</p>
        <p>Zadatak dozvoljava najviše 200 cifara. To su 34 bloka, pa se polovi samo jednom. Prednost ovog postupka na tom ulazu praktično ni ne stigne da se pojavi.</p>`],
      ["Zašto su blokovi kraći", `
        <p>Mesta se do samog kraja sabiraju bez prenosa. Zbirovi polovina pri svakom polovljenju mogu da budu dvostruko veći, a množe se međusobno. Sa blokovima od osam cifara bi to za duge brojeve prešlo <code>i64</code>, a sa šest ima mesta do oko pedeset hiljada cifara.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(n^1,59)</b>, gde je n dužina dužeg broja. Kraći se dopunjava nulama, pa je postupak loš kad su dužine veoma različite. Biblioteke tada duži broj seku na delove veličine kraćeg.</p>
        <p><b>Memorija, O(n).</b> Pomoćni nizovi su na svakom nivou upola kraći, a živi su samo na jednoj grani.</p>`],
    ],
  };

  // ---------- 4. blokovi ----------
  const BP = 108, BS = 100;
  const blocks = {
    id: "blokovi", tab: "4. Blokovi", name: "Blokovi od osam cifara", file: "blocks", title: "Krupnije cifre, manje parova", height: 290, best: true, technique: ["Long multiplication", "Carry propagation"],
    time: "O(m · n)", space: "O(m + n)",
    lead: "Isti postupak kao mesto i + j, ali „cifra“ je blok od osam cifara. Broj od 200 cifara je tada samo 25 blokova, pa parova ima 625 umesto 40.000.",
    pro: "Za duge brojeve desetinama puta brže od računa po ciframa", con: "Mora da se pazi da zbir proizvoda stane u <code>u64</code>, i na nule pri ispisu",
    why: [["Zašto je izabrano", "Za dozvoljene dužine je ubedljivo najbrže, i kad su brojevi jednako dugi i kad nisu."], ["Zamka", "Blok 49 u sredini broja se ispisuje kao 00000049."]],
    frames({ a, b }) {
      const cut = (t) => { const o = []; for (let e = t.length; e > 0; e -= 2) o.push(+t.slice(Math.max(0, e - 2), e)); return o; };
      const A = cut(a), B = cut(b), cells = Array(A.length + B.length).fill(0), f = [];
      let count = 0;
      const snap = (o) => f.push({ A, B, cells: [...cells], count, ...o });
      snap({ hl: ["number.as_bytes().rchunks(SIZE).map(value).collect()"], say: `Brojevi se seku na blokove <b>od kraja</b>, da bi mesta bila poravnata. U kodu blok ima osam cifara, a ovde dve, da bi ih na kratkom primeru bilo više. Osnova je zato 100 umesto 100.000.000.` });
      A.forEach((x, i) => B.forEach((y, j) => {
        const was = cells[i + j]; cells[i + j] += x * y; count++;
        snap({ i, j, text: `${x} · ${y}${was ? ` + ${was}` : ""} = ${cells[i + j]}`, hl: ["*cell += x * y;"], say: `${count === 1 ? "Blok se množi kao jedna cifra. " : ""}${x} · ${y} = ${x * y}, i ide na mesto ${i} + ${j} = ${i + j}${was ? `, gde je već ${was}` : ""}.${count === 1 ? " Broj je veći od osnove, ali se <b>ne prenosi</b> odmah: u <code>u64</code> ima dovoljno mesta da se prvo sabere sve." : ""}` });
      }));
      let carry = 0;
      cells.forEach((v, p) => {
        const sum = v + carry, was = carry; cells[p] = sum % 100; carry = Math.floor(sum / 100);
        snap({ at: p, fixed: p + 1, text: `${sum} = ${carry} · 100 + ${sum % 100}`, hl: ["let sum = *cell + carry;", "*cell = sum % BASE;", "carry = sum / BASE;"], say: `${p === 0 ? "Svi proizvodi su sabrani. Tek sada ide prenos, jednom po mestu. " : ""}${was ? `${v} + ${was} = ${sum}` : sum}: ostaje ${sum % 100}, a dalje ide ${carry}.${p === cells.length - 1 ? " Iz poslednjeg mesta nikad nema prenosa." : ""}` });
      });
      let keep = cells.length; while (keep > 1 && cells[keep - 1] === 0) keep--;
      if (keep < cells.length) snap({ fixed: cells.length, keep, hl: ["while cells.len() > 1 && cells.last() == Some(&0) {"], say: `Vodeći ${cells.length - keep === 1 ? "blok je nula, pa se izbacuje" : "blokovi su nule, pa se izbacuju"}.${keep === 1 && cells[0] === 0 ? " Poslednji ostaje i kad je nula." : ""}` });
      const r = product(a, b), pad = cells.slice(0, keep - 1).some((v) => v < 10);
      snap({ fixed: cells.length, keep, done: true, r, answer: r, hl: ['write!(text, "{cell:0width$}").unwrap();'], say: `Blokovi se ispisuju od najvišeg. Prvi ide kakav jeste, a svaki sledeći sa tačno dve cifre${pad ? `. Ovde je to važno: bez dopunjavanja nulama bi ispalo ${cells.slice(0, keep).reverse().join("")}` : " (u kodu osam)"}. Rezultat je <b>${r}</b>.` });
      return f;
    },
    draw(f) {
      const t = f.cells.length, x = (p) => C + (t * BP) / 2 - (p + 1) * BP + (BP - BS) / 2 + 24;
      const row = (key, v, y, state, show = (d) => d) => v.map((d, p) => mark.cell(key + p, x(p), y, BS, 36, show(d, p), { size: 18, sub: p, state: state(p) }));
      const lab = (key, y, s) => mark.text("l" + key, 56, y + 23, s, { anchor: "end", cls: "label", size: 13 });
      return [counter(f.count), lab("a", 30, "a"), lab("b", 94, "b"), lab("c", 176, "cells"), ...row("a", f.A, 30, (p) => (p === f.i ? "active" : "idle")), ...row("b", f.B, 94, (p) => (p === f.j ? "active" : "idle")),
        ...row("c", f.cells, 176, (p) => (f.keep != null && p >= f.keep ? "dim" : f.done ? "found" : p === f.at || p === f.i + f.j ? "found" : p < f.fixed ? "seen" : f.i == null && f.at == null ? "ghost" : "idle"), (d, p) => (f.done && p < f.keep - 1 ? String(d).padStart(2, "0") : d)),
        formula(272, f.done ? f.r : f.text)];
    },
    article: [
      ["Ideja", `
        <p>Ništa u školskom množenju ne zavisi od toga što je osnova baš 10. Procesor množi osmocifrene brojeve jednako brzo kao jednocifrene, pa je šteta davati mu po jednu cifru.</p>
        <p>Zato se broj zapisuje u osnovi 100.000.000. Svaki blok od osam cifara je jedna „cifra“. Broj blokova je osam puta manji, a broj parova <b>64 puta</b> manji. Postupak je isti kao na stranici ${concept("mnozenje-na-papiru", "Množenje na papiru")}.</p>`],
      ["Zašto baš osam cifara", `
        <p>Proizvod dva bloka je manji od 10¹⁶. U <code>u64</code> staje 1,8 · 10¹⁹, pa može da se sabere 1.844 takvih proizvoda pre nego što ponestane mesta. Za 200 cifara ih na jednom mestu ima najviše 25.</p>
        <p>Sa blokovima od devet cifara bi proizvod bio do 10¹⁸. Stalo bi ih samo 18, pa bi prenos morao da ide odmah, sa deljenjem u svakom koraku. Deljenje je mnogo sporije od množenja, pa manji blok ovde daje brži program.</p>`],
      ["Prenos na kraju", `
        <p>Prva petlja samo množi i sabira. Druga jednom prođe kroz sva mesta i svako svede na jedan blok. Umesto 625 deljenja ih je 50.</p>
        <p>Redosled sabiranja i prenosa ne menja vrednost broja. Mesto privremeno sadrži više nego što sme, kao kad bi pisalo „12 desetica“, a to je i dalje 120.</p>`],
      ["Zamke", `
        <ul><li><b>Nule u sredini.</b> Blok 49 iza prvog mora da se ispiše kao <code>00000049</code>. Bez toga se broj skrati, i greška se vidi samo na nekim ulazima.</li>
        <li><b>Sečenje od kraja.</b> Nepotpun sme da bude samo <b>najviši</b> blok. Obično <code>chunks</code> bi ostavilo nepotpun na kraju, tamo gde su jedinice.</li>
        <li><b>Granica od 1.844 bloka.</b> To je oko 14.750 cifara u kraćem broju. Za duže bi prenos morao povremeno da se uradi i usput. Zadatak staje na 200.</li></ul>`],
      ["Složenost", `
        <p><b>Vreme, O(m · n).</b> Blokovi broj koraka dele sa 64, a to je stalan činilac i u zapisu složenosti se ne vidi. U merenju se vidi, i te kako.</p>
        <p><b>Memorija, O(m + n).</b> Blokovi oba broja, mesta za rezultat i sam tekst.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>rchunks</code> je par metode ${concept("chunks", "chunks")} koji broji od kraja.</li>
        <li><code>{cell:0width$}</code> u ${concept("format", "format!")} znači: dopuni nulama do širine iz promenljive <code>width</code>. Za prvi blok je širina 1, pa se ne dopunjava ništa.</li>
        <li><code>write!</code> dopisuje pravo na kraj teksta. <code>format!</code> bi za svaki blok napravio novi <code>String</code>.</li>
        <li><code>zip</code> u prvoj petlji zameni proveru granica: oba niza se prolaze zajedno, dok kraći ne istekne.</li></ul>`],
    ],
  };

  LC.start({
    number: 43, title: "Multiply Strings", difficulty: "Srednje", url: "https://leetcode.com/problems/multiply-strings/",
    meta: {
      date: "2026-12-13", card: "samo vežba: velike brojeve množi gotova biblioteka", summary: "Pomnoži dva broja od do 200 cifara koji su zadati kao tekst.",
      topics: ["Math", "Strings"],
      techniques: ["Digit by digit", "Karatsuba algorithm", "Long multiplication", "Divide and conquer", "Carry propagation", "Simulation"],
      structures: ["Array", "String", "Vec"],
      rust: ["as_bytes", "char::from", "chunks", "const", "format!", "with_capacity", "zip"],
    },
    input: {
      fields: [{ id: "num1", label: "num1", size: 8 }, { id: "num2", label: "num2", size: 8 }],
      presets: [
        { label: "Nule u sredini rezultata", values: { num1: "1205", num2: "834" } },
        { label: "LeetCode 1", values: { num1: "2", num2: "3" } },
        { label: "LeetCode 2", values: { num1: "123", num2: "456" } },
        { label: "Najveći prenosi", values: { num1: "9999", num2: "9999" } },
        { label: "Različite dužine", values: { num1: "31416", num2: "7" } },
        { label: "Množenje nulom", values: { num1: "502", num2: "0" } },
      ],
      parse(v) {
        const one = (id) => {
          const t = v[id].trim().replace(/^["']|["']$/g, "");
          if (!/^\d+$/.test(t)) throw new Error(`${id}: dozvoljene su samo cifre.`);
          if (t.length > 1 && t[0] === "0") throw new Error(`${id}: broj ne sme da počne nulom.`);
          if (t.length > 5) throw new Error(`${id}: za prikaz treba najviše 5 cifara.`);
          return t;
        };
        return { a: one("num1"), b: one("num2") };
      },
      random(rnd) { const one = () => { const k = 1 + Math.floor(rnd() * 5); return String(Math.floor(rnd() * 10 ** k)); }; return { a: one(), b: one() }; },
      valid: ({ a, b }, v) => v === product(a, b),
    },
    scenes: [task, rows, positions, karatsuba, blocks],
    compare: {
      nLabel: "broj cifara",
      layouts: [["equal", "oba broja po n cifara"], ["short", "n cifara puta deset"]],
      benchNote: "Medijana 15 merenja, <code>cargo run --release</code>, Intel i7-3930K. Svaki poziv množi druge nasumične brojeve, a svako rešenje se meri u posebnom procesu. Zadatak dozvoljava najviše 200 cifara; duži brojevi pokazuju šta se dešava posle toga. Rešenja po ciframa nisu merena kad bi imala više od četiri miliona parova.",
      verdictTitle: "Izabrano: blokovi od osam cifara",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), us = (v) => num(Math.round(v / 100) / 10), x = (a, b) => { const q = a / b; return num(q < 10 ? Math.round(q * 10) / 10 : Math.round(q)); };
        const r = at("equal", 200), s = at("short", 200), t = at("equal", 10), over = bench.equal.find((q) => q.karatsuba < q.blocks && q.n > 200), last = bench.equal.at(-1);
        const early = bench.equal.filter((q) => q.n <= 200 && q.karatsuba < q.blocks * 0.97);
        return `<p>Za dva broja od po 200 cifara, najviše što zadatak dozvoljava, traje ${us(r.blocks)} µs. Isti račun cifru po cifru traje ${us(r.positions)} µs, dakle ${x(r.positions, r.blocks)} puta duže, iako je postupak isti.</p>
        <ul><li><b>Zašto ne red po red:</b> ${x(r.row_by_row, r.blocks)} puta sporije. Uz množenje ima i posebno sabiranje, i za svaku cifru zauzima novi red.</li>
        <li><b>Zašto ne mesto i + j:</b> najkraći kod i dobar prvi odgovor. Ali za svaki par cifara radi jedno deljenje, a parova je 40.000.</li>
        <li><b>Zašto ne Karacuba, kad ima bolju složenost:</b> zato što ulaz ima granicu. Za 200 cifara traje ${us(r.karatsuba)} µs, ${x(r.karatsuba, r.blocks)} puta duže, a kad je drugi broj kratak ${x(s.karatsuba, s.blocks)} puta. ${over ? `Prvi put pobeđuje na ${num(over.n)} cifara.` : "Ni na najdužim merenim brojevima ne pobeđuje."}</li>
        <li><b>Gde izabrano gubi:</b> ${early.length ? `u dozvoljenim dužinama na ${early.map((q) => num(q.n)).join(", ")} cifara, od Karacube. ` : "u dozvoljenim dužinama nigde. "}${last.karatsuba < last.blocks ? `Za ${num(last.n)} cifara je Karacuba ${x(last.blocks, last.karatsuba)} puta brža, i razlika dalje raste.` : ""} Za kratke brojeve je prednost manja: za 10 cifara ${x(t.positions, t.blocks)} puta prema mestu i + j.</li></ul>`;
      },
      article: [
        ["Bolja složenost koja ne pomaže", `
          <p>Na ovim stranicama prednost obično ima rešenje sa boljom složenošću. Ovde je napravljen izuzetak, i vredi reći zašto.</p>
          <p>Složenost opisuje kako vreme raste kad ulaz raste bez kraja. Zadatak ima granicu od 200 cifara, a to je 25 blokova. Za tako male brojeve rast još nije važan, nego cena jednog koraka. Karacuba tu ima ista mala množenja kao i blokovi, a uz njih i dodatne nizove i sabiranja.</p>
          <p>Kad bi granica bila deset hiljada cifara, izbor bi bio drugačiji. Iste dve linije na grafikonu to pokazuju.</p>`],
        ["Koliko vredi osnova", `
          <table><thead><tr><th>rešenje</th><th>„cifra“</th><th>mesta za 200 cifara</th><th>parova</th></tr></thead><tbody>
          <tr><td>red po red, mesto i + j</td><td>jedna cifra</td><td>200</td><td>40.000</td></tr>
          <tr><td>Karacuba</td><td>šest cifara</td><td>34</td><td>3 · 17² = 867</td></tr>
          <tr><td>blokovi</td><td>osam cifara</td><td>25</td><td>625</td></tr></tbody></table>
          <p>Karacuba ima više parova od blokova, jer mora da koristi kraće blokove. Sa blokovima iste dužine bi ih imao manje, ali bi međurezultati prešli opseg tipa.</p>`],
        ["Brojevi različite dužine", `
          <p>Izaberi raspored „n cifara puta deset“. Drugi broj je kratak, pa obično množenje ima samo n · 10 parova, i sve tri obične varijante rastu pravolinijski. Karacuba kraći broj dopuni nulama do dužine dužeg, i onda vredno množi nule. Zato na dugim brojevima postane najsporija.</p>`],
        ["Kada koje rešenje", `
          <ul><li><b>Razgovor za posao:</b> mesto i + j. Deset redova, a objašnjenje je kratko. Blokove pomeni kao poboljšanje.</li>
          <li><b>Ovaj zadatak, ako je brzina važna:</b> blokovi.</li>
          <li><b>Hiljade cifara:</b> Karacuba, a u pravom programu gotova biblioteka, na primer <code>num-bigint</code>, koja sama bira postupak prema dužini.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Brza Furijeova transformacija.</b> Množi u približno O(n log n). Isplati se tek za desetine hiljada cifara, i traži mnogo više koda.</li>
          <li><b>Tom-Kukov algoritam.</b> Seče na tri dela umesto na dva. Uopštenje Karacube, koje pobeđuje tek za još duže brojeve.</li>
          <li><b>Kolona po kolona.</b> Za svako mesto rezultata se odmah saberu svi parovi koji na njega idu. Isti parovi kao kod mesta i + j, samo drugim redom.</li>
          <li><b>Sabiranje prvog broja onoliko puta koliko kaže drugi.</b> Za broj od 200 cifara to ne bi završilo nikad.</li>
          <li><b>Blokovi od 18 cifara sa <code>u128</code>.</b> Parova je još manje, ali procesor nema deljenje tipa <code>u128</code>, pa ga prevodilac zamenjuje pozivom funkcije. Kod postaje osetljiviji, a za 200 cifara nema mnogo šta da se dobije. Ova varijanta nije merena.</li></ul>`],
      ],
    },
  });
})();
