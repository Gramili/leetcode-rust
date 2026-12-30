// Diagonal Traverse: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const problem = (n, dir, t, scene) => `<a href="../leetcode_${n}_${dir}/index.html${scene ? `#${scene}` : ""}">${t}</a>`;
  const code = (t) => `<code>${t}</code>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const numbers = (n) => `${n} ${plural(n, "broj", "broja", "brojeva")}`;
  const ROWS = 5, COLS = 6, S = 42, P = 46, Y = 62, H = 380, OY = 332;

  // ---------- račun ----------
  /** Polja jedne dijagonale odozgo nadole; polje je [red, kolona]. */
  const cellsOf = (m, sum) => m.flatMap((row, r) => (sum - r >= 0 && sum - r < row.length ? [[r, sum - r]] : []));
  const sums = (m) => Array.from({ length: m.length + m[0].length - 1 }, (_, i) => i);
  const inOrder = (m, sum) => (sum % 2 ? cellsOf(m, sum) : cellsOf(m, sum).reverse());
  const path = (m) => sums(m).flatMap((s) => inOrder(m, s));
  const id = ([r, c]) => `${r}.${c}`;
  const val = (m, [r, c]) => m[r][c];
  const vals = (m, cells) => cells.map((p) => val(m, p)).join(", ");
  const way = (sum) => (sum % 2 ? "naniže" : "naviše");

  // ---------- zajedničko crtanje ----------
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 15, ...o });
  const head = (a, b) => [label("tl", W / 2 - 14, 24, a, { anchor: "end" }), mark.text("tr", W / 2 + 14, 24, b, { cls: "strong", size: 16 })];
  const midX = (m) => (W - (m[0].length * P - 4)) / 2;
  const size = (v) => (String(v).length > 2 ? 14 : 18);
  function grid(m, look, x0 = midX(m)) {
    const out = [];
    m[0].forEach((_, c) => out.push(label("c" + c, x0 + c * P + S / 2, Y - 9, c, { anchor: "middle", size: 13 })));
    m.forEach((row, r) => {
      out.push(label("r" + r, x0 - 11, Y + r * P + S / 2 + 5, r, { anchor: "end", size: 13 }));
      row.forEach((v, c) => out.push(mark.cell(`v${r}.${c}`, x0 + c * P, Y + r * P, S, S, v, { size: size(v), state: look([r, c]) })));
    });
    return out;
  }
  /** Rezultat na dnu; poslednjih `fresh` brojeva je upravo dodato. */
  function result(m, n, fresh, ok) {
    const all = path(m), x0 = (W - (all.length * 24 - 2)) / 2;
    return [label("ol", 20, OY - 10, "order"), ...all.map((p, k) => mark.cell("o" + k, x0 + k * 24, OY, 22, 26, k < n ? val(m, p) : "", { size: 11, state: k >= n ? "ghost" : ok || k >= n - fresh ? "found" : "seen" }))];
  }
  const side = (key, y, t, o = {}) => label(key, 20, y, t, o);

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Tabela po dijagonalama, cik-cak", height: H,
    lead: "Kreni iz gornjeg levog ugla i pročitaj sve brojeve po dijagonalama. Prva se čita naviše, sledeća naniže, i tako naizmenično do donjeg desnog ugla.",
    frames({ m }) {
      const f = [], all = path(m), last = sums(m).at(-1); let n = 0;
      f.push({ n, sum: null, title: `${m.length} × ${m[0].length}`, say: `Tabela ima ${m.length} ${plural(m.length, "red", "reda", "redova")} i ${m[0].length} ${plural(m[0].length, "kolonu", "kolone", "kolona")}. Dijagonala o kojoj je reč ide od donjeg levog ka gornjem desnom polju. Na svakoj takvoj je zbir reda i kolone isti.` });
      for (const s of sums(m)) {
        const cells = inOrder(m, s); n += cells.length;
        f.push({ n, sum: s, fresh: cells.length, title: `red + kolona = ${s}`, say: cells.length === 1
          ? `Zbir ${s} ima samo jedno polje, ${code(val(m, cells[0]))}${s === 0 ? ". Ono je prva dijagonala" : s === last ? ", poslednji ugao" : ", pa smer ovde ne menja ništa"}.`
          : `Zbir ${s} je ${s % 2 ? "neparan, čita se naniže" : "paran, čita se naviše"}: ${vals(m, cells)}.${s === 1 ? " Dijagonala ima onoliko koliko i mogućih zbirova, od 0 do " + last + "." : ""}` });
      }
      f.push({ n, sum: null, ok: true, answer: all.map((p) => val(m, p)), title: "gotovo", say: `Pročitano je svih ${numbers(n)}, svaki jednom, kroz ${last + 1} ${plural(last + 1, "dijagonalu", "dijagonale", "dijagonala")}. Rešenja se razlikuju po tome kako znaju gde dijagonala počinje i gde se završava.` });
      return f;
    },
    draw: (f, { m }) => { const seen = new Set(path(m).slice(0, f.n).map(id)); return [...head("dijagonala", f.title), ...grid(m, (p) => (f.ok || p[0] + p[1] === f.sum ? "found" : seen.has(id(p)) ? "seen" : "idle")), ...(f.sum != null ? [side("way", 80, `smer: ${way(f.sum)}`)] : []), ...result(m, f.n, f.fresh ?? 0, f.ok)]; },
    article: [
      ["Zadatak svojim rečima", `
        <pre>1 2 3
4 5 6    ->  1 2 4 7 5 3 6 8 9
7 8 9

1 2
3 4      ->  1 2 3 4</pre>
        <p>Isti redosled koristi JPEG kad blok od 8 × 8 brojeva pretvara u niz: najvažniji su u gornjem levom uglu, a cik-cak ih stavi na početak.</p>`],
      ["Glavno zapažanje", `<p>Korak naviše po dijagonali smanji red za jedan, a poveća kolonu za jedan. Zbir ostaje isti. Zato su polja jedne dijagonale tačno ona sa istim zbirom reda i kolone, a dijagonala ima m + n − 1. Vidi ${concept("obilazak-po-dijagonalama", "Diagonal traversal")}.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Tabela ima od 1 do 10.000 redova i od 1 do 10.000 kolona, ali <b>ukupno najviše 10.000 brojeva</b>.</li><li>Brojevi su od −100.000 do 100.000.</li></ul>
        <p>Tekst i ograničenja su napisani po sećanju.</p>`],
      ["Zamke", `
        <ul><li><b>Smer počinje naviše.</b> Dijagonala sa zbirom 0 ima jedno polje, pa se greška vidi tek na sledećoj.</li>
        <li><b>Uglovi.</b> U gornjem desnom i donjem levom uglu važe dva pravila odjednom, i redosled provera odlučuje.</li>
        <li><b>Tabela koja nije kvadrat.</b> Dijagonale tada ne počinju i ne prestaju da rastu na istom mestu, a kvadratni primer to ne otkriva.</li>
        <li><b>Jedan red ili jedna kolona.</b> Rezultat je tabela kakva jeste.</li></ul>`],
      ["Srodni zadaci", `<p>Isti posao drugim redom je spirala, ${problem("0054", "spiral_matrix", "zadatak 54")} i ${problem("0059", "spiral_matrix_2", "zadatak 59")}. Cik-cak pisanje teksta po redovima, gde se smer takođe menja na ivici, je ${problem("0006", "zigzag", "zadatak 6")}.</p>`],
    ],
  };

  // ---------- 1. grupe ----------
  const group = {
    id: "grupe", tab: "1. Grupe po zbiru", name: "Grupe po zbiru", file: "group_by_sum", technique: ["Direct addressing", "Diagonal traversal"], title: "Čitaj redom, a razvrstaj po zbiru", height: H,
    time: "O(m · n)", space: "O(m · n)",
    lead: "Tabela se čita običnim redom. Svaki broj ide u grupu čiji je broj zbir reda i kolone. Grupe se zatim nadovežu, a parne se pre toga obrnu.",
    pro: "Nema ni jedne granice koju treba računati: dijagonala nastaje sama", con: "Po jedan spisak za svaku dijagonalu, i svaki broj se prepisuje dvaput",
    why: [["Prednost", "Uz drugačiji broj grupa radi i kad redovi nisu iste dužine."], ["Mana", "Mnogo malih spiskova koji rastu, i to je skuplje od samih brojeva."]],
    frames({ m }) {
      const f = [], g = sums(m).map(() => []); let n = 0;
      const snap = (o) => f.push({ g: g.map((x) => [...x]), n, fresh: 0, out: -1, ...o });
      snap({ title: "prazne grupe", hl: ["let mut groups = vec![Vec::new(); rows + cols - 1];"], say: `Zbirovi idu od 0 do ${g.length - 1}, pa treba ${g.length} ${plural(g.length, "grupa", "grupe", "grupa")}.` });
      m.forEach((row, r) => { row.forEach((_, c) => g[r + c].push([r, c])); snap({ row: r, title: `red ${r}`, hl: ["groups[r + c].push(value);"], say: `Red ${r}: ${row.length === 1 ? `broj ide u grupu ${r}` : `brojevi idu redom u grupe od ${r} do ${r + row.length - 1}`}. ${r === 0 ? "Kolona se poveća za jedan, pa i zbir." : "Svaki staje na kraj svoje grupe, iza brojeva iz viših redova."}` }); });
      g.forEach((cells, s) => {
        if (s % 2 === 0) cells.reverse();
        n += cells.length;
        snap({ out: s, fresh: cells.length, title: `grupa ${s}`, hl: s % 2 ? ["order.extend(group);"] : ["group.reverse();", "order.extend(group);"], say: `Grupa ${s} je ${s % 2 ? "neparna: čita se odozgo nadole, a tim redom je i punjena" : cells.length === 1 ? "parna, ali sa jednim brojem nema šta da se obrne" : "parna, pa se prvo obrne: treba odozdo naviše"}. U rezultat ${plural(cells.length, "ide", "idu", "ide")} ${vals(m, cells)}.` });
      });
      snap({ out: g.length, ok: true, answer: path(m).map((p) => val(m, p)), title: "gotovo", hl: ["pub fn find_diagonal_order"], say: `Sve grupe su prepisane. Svaki broj je upisan dvaput: jednom u grupu, jednom u rezultat.` });
      return f;
    },
    draw(f, { m }) {
      const gx = 470, out = [label("gl", gx - 12, 40, "zbir", { anchor: "end", size: 13 }), label("gn", gx, 40, "grupa", { size: 13 })];
      f.g.forEach((cells, s) => {
        const y = 48 + s * 26;
        out.push(label("gi" + s, gx - 12, y + 16, s, { anchor: "end", size: 13 }));
        cells.forEach((p, k) => out.push(mark.cell("g" + id(p), gx + k * 34, y, 31, 22, val(m, p), { size: 12, state: s === f.out ? "found" : s < f.out ? "dim" : p[0] === f.row ? "active" : "seen" })));
      });
      return [...head("korak", f.title), ...grid(m, (p) => (f.ok || p[0] + p[1] === f.out ? "found" : p[0] === f.row ? "active" : f.out >= 0 ? "dim" : p[0] < (f.row ?? -1) ? "seen" : "idle"), 60), ...out, ...result(m, f.n, f.fresh, f.ok)];
    },
    article: [
      ["Ideja", `<p>Umesto pitanja „koja su polja ove dijagonale“, svako polje kaže kojoj dijagonali pripada. Zbir je mali ceo broj, pa može odmah da bude mesto grupe u spisku: ${concept("direktno-adresiranje", "direktno adresiranje")}.</p>`],
      ["Zašto su grupe već uređene", `<p>Redovi se čitaju odozgo nadole, a iz jednog reda u jednu grupu ide najviše jedan broj. Zato je svaka grupa poređana po redovima. To je baš redosled „naniže“, pa neparne grupe ne treba dirati, a parne samo obrnuti.</p>`],
      ["Kako čita, a kako piše", `<p>Čitanje je najbolje moguće: red po red, onako kako brojevi i stoje u memoriji. Pisanje je loše, jer svaki sledeći broj ide u drugi spisak, na drugo mesto u memoriji. Uz to svaki spisak raste, pa se više puta seli.</p>`],
      ["Bez spiskova", `<p>Dužine dijagonala se znaju unapred, pa bi svaki broj mogao pravo na svoje mesto u rezultatu. Tada ostaje čitanje red po red, a nestaju spiskovi. Taj oblik je izmeren u poređenju kao „red po red, pravo na mesto“.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>. <b>Memorija, O(m · n)</b> pored rezultata, i m + n − 1 zasebnih spiskova.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("vec![Vec::new(); k]")} pravi k praznih spiskova. Prazan spisak ne zauzima ništa dok u njega ne uđe prvi broj.</li><li>${code("groups.into_iter()")} predaje grupe u vlasništvo, pa se svaka oslobodi čim se prepiše: ${concept("into-iter", "into_iter")}.</li></ul>`],
    ],
  };

  // ---------- 2. hod ----------
  const walk = {
    id: "hod", tab: "2. Hod po tabeli", name: "Hod po tabeli", file: "walk", technique: ["Simulation", "Diagonal traversal"], title: "Korak po korak, a na ivici promena smera", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Pamti se samo trenutno polje. Dok je paran zbir ide se gore-desno, a dok je neparan dole-levo. Na ivici se pređe na susedno polje, i time na sledeću dijagonalu.",
    pro: "Bez ijedne pomoćne strukture, i prati opis zadatka", con: "Na svakom polju se pita da li je ivica, iako najčešće nije",
    why: [["Prednost", "Na tabeli sa samo četiri reda ili četiri kolone je približno ravnopravno sa izabranim, a ponekad i brže."], ["Zamka", "U uglu važe dve ivice odjednom. Redosled provera nije svejedan."]],
    frames({ m }) {
      const rows = m.length, cols = m[0].length, all = path(m), f = [], told = {};
      all.forEach(([r, c], k) => {
        const up = (r + c) % 2 === 0, next = all[k + 1], here = `Polje (${r}, ${c}), zbir ${r + c}, ${up ? "paran: naviše" : "neparan: naniže"}.`;
        if (!next) { f.push({ k, title: `polje (${r}, ${c})`, hl: ["order.push(mat[r][c]);"], say: `${here} To je poslednji broj, ${val(m, [r, c])}. Broj koraka je zadat unapred, pa petlja ovde staje i bez posebne provere.` }); return; }
        const kind = up ? (c + 1 === cols ? "right" : r === 0 ? "top" : "in") : r + 1 === rows ? "bottom" : c === 0 ? "left" : "in";
        const corner = up ? c + 1 === cols && r === 0 : r + 1 === rows && c === 0;
        const line = { right: "if c + 1 == cols {", top: "} else if r == 0 {", bottom: "} else if r + 1 == rows {", left: "} else if c == 0 {" }[kind] ?? (up ? "(r, c) = (r - 1, c + 1);" : "(r, c) = (r + 1, c - 1);");
        const why = { right: "Desno više nema kolone, pa se silazi za jedan red.", top: "Iznad nema reda, pa se ide za jednu kolonu udesno.", bottom: "Ispod nema reda, pa se ide za jednu kolonu udesno.", left: "Levo nema kolone, pa se silazi za jedan red.", in: up ? "Red se smanji, kolona poveća." : "Red se poveća, kolona smanji." }[kind];
        const extra = kind !== "in" && corner && !told.corner && rows > 1 && cols > 1 ? (told.corner = true, ` Ovo je i ugao: ${up ? "ni iznad nema reda, ali korak udesno bi izašao iz tabele" : "ni levo nema kolone, ali korak naniže bi izašao iz tabele"}. Zato se ${up ? "desna ivica proverava pre gornje" : "donja ivica proverava pre leve"}.`) : kind !== "in" && !told.turn ? (told.turn = true, " Zbir se time poveća za jedan, pa se i smer promenio sam.") : "";
        f.push({ k, next, title: `polje (${r}, ${c})`, hl: ["order.push(mat[r][c]);", line], say: `${here} ${why}${extra}` });
      });
      f.push({ k: all.length - 1, ok: true, answer: all.map((p) => val(m, p)), title: "gotovo", hl: ["for _ in 0..rows * cols"], say: `${plural(all.length, "Napravljen je", "Napravljena su", "Napravljeno je")} ${all.length} ${plural(all.length, "krug", "kruga", "krugova")} petlje, po jedan za svako polje, i rezultat je potpun.` });
      return f;
    },
    draw(f, { m }) {
      const all = path(m), at = all[f.k], seen = new Set(all.slice(0, f.k).map(id)), x0 = midX(m), out = [...head("hod", f.title), ...grid(m, (p) => (f.ok ? "found" : id(p) === id(at) ? "active" : f.next && id(p) === id(f.next) ? "compare" : seen.has(id(p)) ? "seen" : "idle"))];
      if (f.next) {
        const [dr, dc] = [f.next[0] - at[0], f.next[1] - at[1]], cx = x0 + at[1] * P + S / 2, cy = Y + at[0] * P + S / 2;
        out.push(mark.link("step", cx + dc * 17, cy + dr * 15, cx + dc * (P - 17), cy + dr * (P - 15), { arrow: true, state: "compare" }));
      }
      return [...out, side("sum", 80, f.ok ? "" : `r + c = ${at[0] + at[1]}`), side("way", 104, f.ok ? "" : `smer: ${way(at[0] + at[1])}`), ...result(m, f.k + 1, 1, f.ok)];
    },
    article: [
      ["Ideja", `<p>Ovo je ${concept("simulacija", "simulacija")}: radi se ono što bi uradio prst na papiru. Trenutno polje i smer su sve što treba da se zna.</p>`],
      ["Smer se ne pamti", `<p>Unutar dijagonale se zbir ne menja, a prelaskom na sledeću poraste za jedan. Parnost zbira se tako menja baš onda kad i smer, i dovoljno je pogledati ${code("(r + c) % 2")}. Promenljiva za smer bi radila isto, ali bi mogla da se razmimoiđe sa mestom.</p>`],
      ["Uglovi i redosled provera", `
        <p>Naviše se izlazi preko gornje ili desne ivice. U gornjem desnom uglu važi oboje, a ispravan je samo korak <b>naniže</b>, jer udesno nema ničega. Zato se desna ivica pita prva.</p>
        <p>Naniže je isto sa donjom i levom ivicom: u donjem levom uglu je ispravan samo korak udesno, pa se donja pita prva. Obrnut redosled bi izašao iz tabele.</p>`],
      ["Kako čita memoriju", `<p>Svako sledeće polje je u drugom redu, a svaki red je u ${code("Vec<Vec<i32>>")} zaseban komad memorije. Za svaki broj se zato prvo čita gde je red, pa tek onda broj.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>: jedan broj i do tri provere po polju. <b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("(r, c) = (r - 1, c + 1)")} menja oba odjednom. Provera ${code("r == 0")} je pre toga već isključila oduzimanje ispod nule, koje bi kod ${code("usize")} u debug izdanju zaustavilo program.</li><li>Posle poslednjeg polja mesto izađe iz tabele, ali se više ne čita, jer je broj krugova zadat.</li></ul>`],
    ],
  };

  // ---------- 3. granice ----------
  const bounds = {
    id: "granice", tab: "3. Granice dijagonale", name: "Granice dijagonale", file: "diagonal_bounds", best: true, technique: ["Diagonal traversal"], title: "Prvi i poslednji red se znaju unapred", height: H,
    time: "O(m · n)", space: "O(1)",
    lead: "Za svaki zbir se izračuna u kom redu dijagonala počinje i u kom se završava. Između njih se red povećava, a kolona smanjuje, i nema nijedne provere ivice.",
    pro: "Ivica se rešava jednom po dijagonali, a ne na svakom polju; uglovi nisu poseban slučaj", con: "Za vrlo velike tabele skače po redovima, pa brzinu gubi na memoriji",
    why: [["Zašto je izabrano", "Na kvadratnoj tabeli od 10.000 brojeva, koliko zadatak dozvoljava, osetno je brže od oba ostala rešenja."], ["Gde nije najbolje", "Kad tabela ima samo četiri reda ili četiri kolone, dijagonale su kratke, i hod je približno jednako brz, ponekad i brži."]],
    frames({ m }) {
      const rows = m.length, cols = m[0].length, f = [], all = path(m), last = rows + cols - 2; let n = 0;
      f.push({ n, sum: null, title: "zbirovi", hl: ["for sum in 0..rows + cols - 1 {"], say: `Zbir ide od 0 do ${last}. Za svaki treba samo dva broja: najviši i najniži red u kom dijagonala ima polje.` });
      for (const s of sums(m)) {
        const top = Math.max(0, s - (cols - 1)), bottom = Math.min(s, rows - 1), cells = inOrder(m, s), cut = top > 0, low = s > rows - 1; n += cells.length;
        f.push({ n, sum: s, fresh: cells.length, top, bottom, title: `red + kolona = ${s}`, hl: ["let top = sum.saturating_sub(cols - 1);", "let bottom = sum.min(rows - 1);", s % 2 ? "order.extend(down);" : "order.extend(down.rev());"],
          say: `${top === bottom ? `Samo red ${top}` : `Redovi od ${top} do ${bottom}`}${cut ? `: red ${top - 1} bi tražio kolonu ${s - top + 1}, a poslednja je ${cols - 1}` : ""}${low ? `${cut ? ", dok" : ":"} ${cut ? `reda ${rows} nema` : `reda ${rows} nema, pa se staje na ${bottom}`}` : ""}. ${top === bottom ? `Kolona je ${s - top}` : `Kolone su od ${s - top} do ${s - bottom}`}. ${cells.length === 1 ? `Broj je ${vals(m, cells)}.` : `Zbir je ${s % 2 ? "neparan, pa se čita odozgo" : "paran, pa se čita odozdo"}: ${vals(m, cells)}.`}` });
      }
      f.push({ n, sum: null, ok: true, answer: all.map((p) => val(m, p)), title: "gotovo", hl: ["pub fn find_diagonal_order"], say: `Svih ${numbers(n)} je prepisano. Granice su računate ${last + 1} ${plural(last + 1, "put", "puta", "puta")}, a provere po poljima nije bilo.` });
      return f;
    },
    draw(f, { m }) {
      const seen = new Set(path(m).slice(0, f.n).map(id)), x0 = midX(m), out = [...head("granice", f.title), ...grid(m, (p) => (f.ok || p[0] + p[1] === f.sum ? "found" : seen.has(id(p)) ? "seen" : "idle"))];
      if (f.sum != null) {
        out.push(side("tp", 80, `top = ${f.top}`), side("bt", 104, `bottom = ${f.bottom}`), side("way", 136, `smer: ${way(f.sum)}`));
        out.push(mark.cell("span", x0 + m[0].length * P + 8, Y + f.top * P, 10, (f.bottom - f.top) * P + S, "", { state: "active" }));
      }
      return [...out, ...result(m, f.n, f.fresh ?? 0, f.ok)];
    },
    article: [
      ["Ideja", `<p>Hod na svakom polju pita da li je na ivici. A gde je ivica, zna se čim se zna zbir. Zato se granice izračunaju pre dijagonale, a unutra ostane samo prepisivanje. Tehnika je opisana na stranici ${concept("obilazak-po-dijagonalama", "Diagonal traversal")}.</p>`],
      ["Odakle granice", `
        <p>U redu r dijagonala sa zbirom s ima kolonu s − r. Ta kolona mora da postoji, dakle da bude od 0 do n − 1:</p>
        <pre>s − r ≤ n − 1   ->   r ≥ s − (n − 1)
s − r ≥ 0       ->   r ≤ s</pre>
        <p>Red uz to mora da bude od 0 do m − 1. Kad se uslovi spoje, prvi red je veći od 0 i s − (n − 1), a poslednji manji od s i m − 1.</p>`],
      ["Zašto nema posebnih slučajeva", `<p>Jedan red: najniži red je uvek 0, pa svaka dijagonala ima jedno polje. Jedna kolona: prvi red je s, i poslednji je s. Uglovi se ne pominju nigde, jer se između dve dijagonale ništa ne prelazi: svaka se računa iz svog zbira.</p>`],
      ["Šta se dobija u brzini", `<p>Prevodilac unapred zna koliko brojeva dijagonala ima, pa ${code("extend")} jednom obezbedi mesto i dalje samo upisuje. Kod hoda svako polje ima do tri provere, a na ivici procesor uz to ume pogrešno da pogodi šta sledi. Što su dijagonale duže, to je ivica ređa i prednost veća.</p>`],
      ["Kad je tabela velika", `<p>Susedna polja dijagonale su u različitim redovima, dakle daleko u memoriji. Dok je tabela mala, svi redovi su u brzom kešu procesora, i to ne smeta. Za milion brojeva smeta: tada je brže čitati red po red, i pisati svaki broj pravo na njegovo mesto. Zadatak dozvoljava sto puta manju tabelu, i na njoj je odnos obrnut. Brojke su u poređenju.</p>`],
      ["Složenost", `<p><b>Vreme, O(m · n)</b>, uz m + n − 1 računanja granica. <b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `<ul><li>${code("saturating_sub")} umesto negativnog broja daje 0, što je baš „veći od 0 i razlike“.</li><li>${code("down")} je opis prolaza koji se još nije izvršio. Zato isti opis može da se pusti i unazad, sa ${concept("rev", "rev")}, bez drugog zapisa petlje.</li><li>${code("mat[top..=bottom]")} je ${concept("isecak", "isečak")} redova. Granica redova se tako proveri jednom, a kolone se proveravaju pri čitanju svakog broja.</li></ul>`],
    ],
  };

  const read = (t) => t.split(";").map((r) => r.replace(/−/g, "-").split(/[\s,]+/).filter(Boolean)).filter((r) => r.length);

  LC.start({
    strict: true,
    number: 498, title: "Diagonal Traverse", difficulty: "Srednje", url: "https://leetcode.com/problems/diagonal-traverse/",
    meta: {
      date: "2026-12-30",
      card: "samo vežba: čitanje tabele po dijagonalama se u programima retko piše; cik-cak redosled iz slikovnih formata je gotova tabela od 64 mesta u biblioteci",
      summary: "Pročitaj tabelu po dijagonalama, naizmenično naviše i naniže.",
      topics: ["Array", "Matrix"],
      techniques: ["Diagonal traversal", "Direct addressing", "Simulation"],
      structures: ["Matrix", "Vec"],
      rust: ["enumerate", "extend", "into_iter", "rev", "Slice", "swap and reverse", "with_capacity"],
    },
    input: {
      fields: [{ id: "m", label: "mat (redovi odvojeni sa ;)", size: 34 }],
      presets: [
        { label: "Širi nego viši", values: { m: "1 2 3 4; 5 6 7 8; 9 10 11 12" } },
        { label: "LeetCode 1", values: { m: "1 2 3; 4 5 6; 7 8 9" } },
        { label: "LeetCode 2", values: { m: "1 2; 3 4" } },
        { label: "Viši nego širi", values: { m: "1 2; 3 4; 5 6; 7 8; 9 10" } },
        { label: "Jedan red", values: { m: "3 1 4 1 5" } },
        { label: "Jedna kolona", values: { m: "2; 7; 1; 8" } },
        { label: "Jedno polje", values: { m: "-5" } },
      ],
      parse(v) {
        const m = read(v.m);
        if (!m.length || m.length > ROWS || m.some((r) => r.length > COLS)) throw new Error(`mat: za prikaz treba od 1 do ${ROWS} redova i od 1 do ${COLS} kolona.`);
        if (m.some((r) => r.length !== m[0].length)) throw new Error("mat: svi redovi moraju da budu iste dužine.");
        if (m.flat().some((x) => !/^-?\d{1,2}$/.test(x))) throw new Error("mat: za prikaz brojevi su celi, od −99 do 99.");
        return { m: m.map((r) => r.map((x) => Number(x) || 0)) };
      },
      random(rnd) {
        const rows = 1 + Math.floor(rnd() * ROWS), cols = 1 + Math.floor(rnd() * COLS);
        return { m: Array.from({ length: rows }, () => Array.from({ length: cols }, () => Math.floor(rnd() * 199) - 99 || 1)) };
      },
      /** Nezavisno od scena: polja uređena po zbiru, a u zbiru po redu, rastuće ili opadajuće. */
      valid({ m }, ans) {
        const cells = m.flatMap((row, r) => row.map((v, c) => ({ v, s: r + c, r }))).sort((a, b) => a.s - b.s || (a.s % 2 ? a.r - b.r : b.r - a.r));
        return ans.length === cells.length && cells.every((x, i) => x.v === ans[i]);
      },
    },
    scenes: [task, group, walk, bounds],
    compare: {
      nLabel: "broj polja",
      layouts: [["square", "kvadrat"], ["wide", "četiri reda"], ["tall", "četiri kolone"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Zadatak dozvoljava do 10.000 polja; veće tabele su merene da se vidi uticaj memorije. U vreme ulazi i oslobađanje ulazne tabele, jednako za sva rešenja: kad ima četiri kolone, redova je mnogo, i to je velik deo vremena.",
      verdictTitle: "Izabrano: granice dijagonale",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const N = 10000, Q = at("square", N), V = at("wide", N), T = at("tall", N), B = at("square", 1000000), mine = "diagonal_bounds";
        const kinds = { square: "kvadrat", wide: "četiri reda", tall: "četiri kolone" }, names = { group_by_sum: "grupe po zbiru", walk: "hod po tabeli" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((k) => r[k] < r[mine] * 0.97).map((k) => `${names[k]}, ${kinds[l]}, ${num(r.n)} polja: ${t(r[k])} prema ${t(r[mine])}`)));
        return `<p>O(m · n) vremena, bez dodatne memorije i bez provera po poljima. Za kvadrat od ${num(N)} polja mu treba ${t(Q[mine])}.</p>
        <ul><li><b>Zašto ne grupe po zbiru:</b> spiskovi po dijagonalama. Za ${num(N)} polja je sporije ${x(Q.group_by_sum, Q[mine])} puta na kvadratu, a ${x(V.group_by_sum, V[mine])} puta na četiri reda, gde je dijagonala mnogo, a svaka je kratka.</li>
        <li><b>Zašto ne hod po tabeli:</b> na kvadratu od ${num(N)} polja je sporiji ${x(Q.walk, Q[mine])} puta, jer na svakom polju pita za ivicu. Na četiri reda je ${t(V.walk)} prema ${t(V[mine])}, a na četiri kolone ${t(T.walk)} prema ${t(T[mine])}.</li>
        <li><b>Velika tabela:</b> čitanje red po red uz upis pravo na mesto traje ${t(B.row_order)} za kvadrat od milion polja, prema ${t(B[mine])} kod izabranog. Za ${num(N)} polja je ${t(Q.row_order)} prema ${t(Q[mine])}, dakle obrnuto.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "od rešenja sa stranice ni na jednoj merenoj veličini."}</li></ul>`;
      },
      article: [
        ["Ko šta pita", `
          <table><thead><tr><th>rešenje</th><th>čita</th><th>piše</th><th>provera ivice</th></tr></thead><tbody>
          <tr><td>grupe po zbiru</td><td>red po red</td><td>u m + n − 1 spiskova, pa u rezultat</td><td>nema</td></tr>
          <tr><td>hod po tabeli</td><td>po dijagonali</td><td>redom</td><td>na svakom polju</td></tr>
          <tr><td>granice dijagonale</td><td>po dijagonali</td><td>redom</td><td>jednom po dijagonali</td></tr></tbody></table>`],
        ["Raspored u memoriji", `
          <p>Tabela je spisak redova, i svaki red je zaseban komad memorije. Unutar reda su brojevi jedan do drugog, i procesor ih donosi po šesnaest odjednom. Hod po dijagonali od tih šesnaest odmah iskoristi samo jedan.</p>
          <p>Dok je tabela mala, ostalih petnaest sačeka u kešu, i sledeće dijagonale ih iskoriste. Kad je tabela velika, budu izbačeni pre toga i moraju da se donose ponovo. Zato se na kvadratu od milion polja redosled brzina okrene u korist čitanja red po red.</p>`],
        ["Isti račun na drugim mestima", `
          <ul><li><b>Dinamičko programiranje po dijagonalama.</b> Polja iste dijagonale kod rastojanja izmene ne zavise jedno od drugog, pa mogu da se računaju uporedo.</li>
          <li><b>Druga vrsta dijagonale.</b> Od gornjeg levog ka donjem desnom polju je ista <b>razlika</b> reda i kolone, a ne zbir.</li>
          <li><b>Redovi različite dužine.</b> Granice tada ne važe, i ostaju grupe po zbiru.</li></ul>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Uređivanje polja po zbiru.</b> Tačno, ali O(m · n log(m · n)). Koristi se kao provera u testovima.</li>
          <li><b>Čitanje svake dijagonale naniže u pomoćni spisak, pa obrtanje.</b> Isto što i izabrano, uz jedno prepisivanje više. Obrnut prolaz to daje besplatno.</li>
          <li><b>Red po red, pravo na mesto.</b> Mereno i navedeno gore. Bolje je za ogromne tabele, a u granicama zadatka na kvadratu sporije, uz teži račun mesta.</li></ul>`],
      ],
    },
  });
})();
