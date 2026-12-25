// Sparse Matrix Multiplication: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, W } = LC;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const concept = (page, t) => `<a href="../../concepts/${page}.html">${t}</a>`;
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const show = (v) => String(v).replace("-", "−");
  const factor = (v) => (v < 0 ? `(${show(v)})` : String(v));
  const MAX = 4;

  // ---------- račun ----------
  const product = (a, b) => a.map((row) => b[0].map((_, j) => row.reduce((s, x, k) => s + x * b[k][j], 0)));
  const count = (t) => t.flat().filter((x) => x !== 0).length;
  /** Proizvodi u kojima nijedan činilac nije nula. */
  const useful = (a, b) => a.reduce((s, row) => s + row.reduce((q, x, k) => q + (x ? count([b[k]]) : 0), 0), 0);
  const total = (a, b) => a.length * b.length * b[0].length;
  const zeros = (a, b) => a.map(() => b[0].map(() => 0));
  const copy = (t) => t.map((r) => [...r]);
  const products = (n) => `${n} ${plural(n, "množenje", "množenja", "množenja")}`;
  const list = (r) => `[${r.map(show).join(", ")}]`;

  // ---------- crtanje ----------
  const S = 42, Y = 56, XA = 44, XB = 292, XR = 540;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const center = (key, y, t, size = 17, o = {}) => mark.text(key, W / 2, y, t, { anchor: "middle", cls: "strong", size, ...o });
  /** Tabela sa brojevima redova i kolona; null je prazno mesto. */
  const table = (key, x, name, t, look) => [
    label(key + "_", x, 20, name), ...t[0].map((_, c) => label(`${key}c${c}`, x + c * S + 20, Y - 8, c, { anchor: "middle", size: 11 })),
    ...t.map((_, r) => label(`${key}r${r}`, x - 7, Y + r * S + 24, r, { anchor: "end", size: 11 })),
    ...t.flatMap((row, r) => row.map((v, c) => mark.cell(`${key}${r}_${c}`, x + c * S, Y + r * S, S - 2, S - 2, v == null ? "" : show(v), { size: 15, state: v == null ? "ghost" : look(r, c, v) }))),
  ];
  const three = (a, b, r, la, lb, lr) => [...table("a", XA, "mat1", a, la), ...table("b", XB, "mat2", b, lb), ...table("r", XR, "rezultat", r, lr)];
  const plain = (r, c, v) => (v === 0 ? "dim" : "idle");

  // ---------- 0. zadatak ----------
  /** Polje rezultata za prvi prikaz: ono sa najviše korisnih proizvoda. */
  const pick = (a, b) => { let best = [0, 0, -1]; a.forEach((row, i) => b[0].forEach((_, j) => { const n = row.filter((x, k) => x && b[k][j]).length; if (n > best[2]) best = [i, j, n]; })); return best; };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Skoro svako množenje je sa nulom", height: 300,
    lead: "Pomnoži dve tabele brojeva. Obe su <b>retke</b>: skoro sva polja su nule. Broj kolona prve je jednak broju redova druge.",
    frames({ a, b }) {
      const f = [], R = product(a, b), [i, j] = pick(a, b), all = total(a, b), good = useful(a, b), used = range(b.length).filter((k) => a.some((r) => r[k]));
      f.push({ say: `Prva tabela ima ${a.length} × ${b.length} polja, a druga ${b.length} × ${b[0].length}. Rezultat će imati ${a.length} × ${b[0].length}: redove prve i kolone druge. Nule su prigušene.` });
      f.push({ i, j, say: `Polje (${i}, ${j}) rezultata je red ${i} prve puta kolona ${j} druge: ${a[i].map((x, k) => `${show(x)} · ${factor(b[k][j])}`).join(" + ")} = ${show(R[i][j])}. ${a[i].some((x, k) => x && b[k][j]) && R[i][j] === 0 ? "Zamka: brojevi se ponište. Nula u rezultatu ne znači da nije bilo šta da se množi." : "Proizvod sa nulom ne menja zbir."}` });
      f.push({ counted: true, say: `Tako za svako polje, i ukupno je ${a.length} · ${b.length} · ${b[0].length} = ${products(all)}. Oba činioca su različita od nule samo u ${good}. Sve ostalo je posao koji ništa ne menja.` });
      f.push({ used, say: `Broj iz <b>kolone k</b> prve tabele se uvek množi samo brojevima iz <b>reda k</b> druge. ${used.length ? `Ovde su to redovi ${used.join(", ")}.` : "Ovde u prvoj nema nijednog."} Zato jedna nula u prvoj tabeli odjednom uklanja ceo red proizvoda.` });
      f.push({ done: true, answer: R, say: `Rezultat je <b>${R.map(list).join(", ")}</b>. Rešenja se razlikuju po tome koliko nula uspeju da zaobiđu.` });
      return f;
    },
    draw(f, { a, b }) {
      const R = product(a, b), none = R.map((r) => r.map(() => null));
      const shown = f.done ? R : f.i != null ? R.map((r, i) => r.map((v, j) => (i === f.i && j === f.j ? v : null))) : none;
      const m = three(a, b, shown,
        (r, c, v) => (f.i === r ? "active" : f.used?.includes(c) && v ? "active" : plain(r, c, v)),
        (r, c, v) => (f.j === c ? "compare" : f.used?.includes(r) ? "compare" : plain(r, c, v)), () => "found");
      m.push(center("c", 262, f.done ? "gotovo" : f.counted ? `množenja: ${total(a, b)}, a korisnih ${useful(a, b)}` : f.i != null ? `red ${f.i} puta kolona ${f.j}` : f.used ? "kolona k prve ide uz red k druge" : `${a.length} × ${b.length} puta ${b.length} × ${b[0].length}`));
      return m;
    },
    article: [
      ["Zadatak svojim rečima", `
        <p>Polje (i, j) rezultata se dobija tako što se red i prve tabele spari sa kolonom j druge, parovi pomnože, a proizvodi saberu. LeetCode primer je ${code("[[1,0,0],[-1,0,3]]")} puta ${code("[[7,0,0],[0,0,0],[0,0,1]]")}, a rezultat ${code("[[7,0,0],[-7,0,3]]")}.</p>`],
      ["Ključno zapažanje", `
        <p>U zbiru za polje (i, j) stoje proizvodi ${code("mat1[i][k] · mat2[k][j]")}. Srednji indeks k je isti u oba činioca. Zato je ${code("mat1[i][k]")} vezan za ceo <b>red</b> k druge tabele, i ni za šta drugo. Ako je nula, taj red u tom trenutku nikome ne treba.</p>`],
      ["Šta zadatak garantuje", `
        <ul><li>Prva tabela je m × k, druga k × n, a sve tri mere su od 1 do 100.</li>
        <li>Brojevi su od −100 do 100, pa je svako polje rezultata najviše 100 · 100 · 100 = 1.000.000 po veličini i staje u <code>i32</code>.</li>
        <li>Koliko je nula, zadatak ne kaže. Rešenje mora da bude tačno i kad ih nema.</li></ul>`],
      ["Zamka: nula u rezultatu", `
        <p>Iz proizvoda različitih od nule zbir ipak može da bude nula: 2 · 3 + 3 · (−2) = 0. Zato se „polje je nula“ ne sme koristiti kao znak „ovde još ništa nije upisano“. Rešenja sa stranice samo sabiraju, pa tu grešku ne mogu da naprave.</p>`],
      ["Gde se ovo sreće", `
        <p>Tabela „korisnik × film“ ima milione redova i stotine hiljada kolona, a svaki korisnik je ocenio nekoliko desetina filmova. Isto važi za reči u dokumentima i za veze u grafu. Tamo se nule uopšte i ne čuvaju; vidi ${concept("retka-matrica", "Sparse matrix")}.</p>`],
    ],
  };

  // ---------- 1. po definiciji ----------
  const definition = {
    id: "definicija", tab: "1. Po definiciji", name: "Po definiciji", file: "by_definition", technique: ["Brute force"], title: "Red puta kolona, polje po polje", height: 300,
    time: "O(k · m · n)", space: "O(1)",
    lead: "Za svako polje rezultata se prođe red prve i kolona druge tabele, pomnoži se par po par i sabere. Nule se množe kao i svaki drugi broj.",
    pro: "Direktan prevod definicije, tačan za svaku tabelu", con: "Množi sve, i kroz drugu tabelu ide niz kolonu, što je sporo za memoriju",
    why: [["Prednost", "Svako polje rezultata je nezavisan račun."], ["Mana", "Vreme je isto i kad su obe tabele prazne."]],
    frames({ a, b }) {
      const f = [], R = product(a, b), out = R.map((r) => r.map(() => null));
      let n = 0, first = true;
      f.push({ out: copy(out), n, hl: ["let cols = mat2[0].len();"], say: `Rezultat ima ${a.length} · ${b[0].length} ${plural(a.length * b[0].length, "polje", "polja", "polja")}. Svako traži ${products(b.length)}.` });
      R.forEach((row, i) => row.forEach((v, j) => {
        if (first) range(b.length).forEach((k) => {
          n++;
          f.push({ out: copy(out), n, i, j, k, sum: range(k + 1).reduce((s, q) => s + a[0][q] * b[q][0], 0), hl: ["pairs.map(|(a, other)| a * other[col]).sum::<i32>()"], say: `${k === 0 ? "Prvi par za polje (0, 0): " : ""}${show(a[0][k])} · ${factor(b[k][0])} = ${show(a[0][k] * b[k][0])}.${a[0][k] && b[k][0] ? "" : " Jedan činilac je nula, pa zbir ostaje isti."}` });
        });
        else n += b.length;
        out[i][j] = v;
        const good = a[i].filter((x, k) => x && b[k][j]).length;
        f.push({ out: copy(out), n, i, j, sum: v, full: true, hl: [".map(|row| (0..cols).map(|col| cell(row, col)).collect())"], say: `Polje (${i}, ${j}) je ${show(v)}. ${first ? `Od ${b.length} ${plural(b.length, "proizvoda", "proizvoda", "proizvoda")} ${good ? `${good} ${plural(good, "nije nula", "nisu nula", "nije nula")}` : "svi su nula"}.` : good ? `Korisnih parova: ${good}.` : "Svi parovi imaju nulu."}` });
        first = false;
      }));
      f.push({ out: copy(out), n, done: true, answer: R, hl: ["pub fn multiply"], say: `Gotovo, posle ${products(n)}. Samo ${useful(a, b)} od njih ${plural(useful(a, b), "je imalo", "su imala", "je imalo")} oba činioca različita od nule.` });
      return f;
    },
    draw: (f, { a, b }) => [...three(a, b, f.out,
      (r, c, v) => (r === f.i && (f.full || c === f.k) ? "active" : plain(r, c, v)), (r, c, v) => (c === f.j && (f.full || r === f.k) ? "compare" : plain(r, c, v)), (r, c) => (f.done || (r === f.i && c === f.j) ? "found" : "seen")),
    center("s", 254, f.done ? "gotovo" : f.sum == null ? "još ništa nije izračunato" : `zbir za (${f.i}, ${f.j}): ${show(f.sum)}`), label("n", W / 2, 284, `množenja do sada: ${f.n}`, { anchor: "middle" })],
    article: [
      ["Ideja", `
        <p>Dve petlje biraju polje rezultata, a treća sabira proizvode. U Rustu je treća skrivena u ${concept("zip", "zip")}: i-ti broj reda ide uz i-ti red druge tabele, a iz njega se uzima samo jedna kolona.</p>`],
      ["Zašto je tačno", `
        <p>Doslovno je definicija množenja matrica. Baš zato služi kao uzor u testovima.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · m · n).</b> Za tri mere po 100 je to milion množenja, bez obzira na sadržaj. <b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Zašto je sporo i kad nula nema", `
        <p>Druga tabela se čita <b>niz kolonu</b>. Susedni brojevi kolone su u različitim redovima, a svaki red je poseban niz na heap-u. Procesor zato za svaki broj odlazi na drugo mesto, i ne može da množi više parova jednom naredbom. Isti broj množenja, drugim redosledom, u merenju traje višestruko kraće; to je sledeće rešenje.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>cell</code> je zatvorenje koje vidi <code>mat2</code>, pa mu se prosleđuju samo red i broj kolone.</li>
        <li>${concept("sum-i-product", "sum")} mora da zna tip zbira, i zato piše <code>sum::&lt;i32&gt;()</code>.</li></ul>`],
    ],
  };

  // ---------- 2. preskoči nule ----------
  const skip = {
    id: "preskoci_nule", tab: "2. Preskoči nule", name: "Preskoči nule", file: "skip_zeros", best: true, technique: [], title: "Jedan broj puta ceo red", height: 300,
    time: "O(k · m · n)", space: "O(1)",
    lead: "Prolazi se kroz prvu tabelu. Nula se preskače, a svaki drugi broj množi ceo odgovarajući red druge tabele i dodaje ga redu rezultata.",
    pro: "Jedna provera uštedi ceo red; radi dobro i kad nula nema", con: "Nule u drugoj tabeli i dalje množi",
    why: [["Zašto je izabrano", "U granicama zadatka je najbrže ili skoro najbrže za svaki udeo nula, bez ikakve dodatne strukture."], ["Ključ", "Petlje po kolonama i po srednjem indeksu su zamenile mesta."]],
    frames({ a, b }) {
      const f = [], out = zeros(a, b);
      let n = 0, skipped = 0, added = 0;
      f.push({ out: copy(out), n, hl: ["let mut result = vec![vec![0; mat2[0].len()]; mat1.len()];"], say: "Rezultat kreće od samih nula. Polja se neće računati jedno po jedno, nego će se u njih postepeno dodavati." });
      a.forEach((row, i) => row.forEach((x, k) => {
        if (!x) {
          skipped++;
          f.push({ out: copy(out), n, i, k, skip: true, hl: ["if a == 0 {"], say: skipped === 1 ? `Na mestu (${i}, ${k}) je nula. Množila bi ceo red ${k} druge tabele, i dodala ${b[0].length} ${plural(b[0].length, "nulu", "nule", "nula")}. <b>Preskače se</b>, a red ${k} se i ne čita.` : `(${i}, ${k}) je nula, preskače se.` });
          return;
        }
        added++; n += b[0].length;
        out[i] = out[i].map((v, j) => v + x * b[k][j]);
        f.push({ out: copy(out), n, i, k, hl: ["*sum += a * b;"], say: added === 1 ? `Na mestu (${i}, ${k}) je ${show(x)}. Kolona ${k} znači red ${k} druge tabele: ${show(x)} · ${list(b[k])} se dodaje redu ${i} rezultata. Dobija se ${list(out[i])}.` : `${show(x)} puta red ${k}, ${list(b[k])}, ide u red ${i}: ${list(out[i])}.` });
      }));
      f.push({ out: copy(out), n, done: true, answer: copy(out), hl: ["pub fn multiply"], say: `Gotovo, uz ${products(n)} umesto ${total(a, b)}. ${n > useful(a, b) ? `Korisnih je i dalje ${useful(a, b)}: ostatak su nule iz druge tabele.` : "Nijedno nije bilo uzaludno."}` });
      return f;
    },
    draw: (f, { a, b }) => [...three(a, b, f.out,
      (r, c, v) => (r === f.i && c === f.k ? (f.skip ? "compare" : "active") : plain(r, c, v)), (r, c, v) => (r === f.k && !f.skip ? "active" : plain(r, c, v)), (r) => (f.done ? "found" : r === f.i && !f.skip ? "found" : "seen")),
    center("s", 254, f.done ? "gotovo" : f.i == null ? "sve kreće od nule" : f.skip ? `red ${f.k} druge tabele se ne čita` : `${show(a[f.i][f.k])} · red ${f.k} → red ${f.i} rezultata`), label("n", W / 2, 284, `množenja do sada: ${f.n}`, { anchor: "middle" })],
    article: [
      ["Ideja", `
        <p>Umesto pitanja „od čega se sastoji ovo polje rezultata“, pita se „kome sve doprinosi ovaj broj“. Broj ${code("mat1[i][k]")} doprinosi celom redu i rezultata, i to tačno svojim umnoškom reda k druge tabele. Ako je nula, doprinosa nema.</p>`],
      ["Zašto je tačno", `
        <p>Sabiraju se isti proizvodi kao u definiciji, samo drugim redom, a sabiranje celih brojeva ne zavisi od reda. Izostavljeni su samo oni u kojima je prvi činilac nula, i njihov zbir je nula.</p>`],
      ["Zašto nije dovoljno proveriti u najdubljoj petlji", `
        <p>Čest je pokušaj da se u rešenje po definiciji doda uslov „ako je neki činilac nula, preskoči“. Time se izbegne množenje, ali ne i dolazak do njega: petlja i dalje prođe svih k · m · n parova, a provera košta koliko i množenje. Ušteda postoji samo ako se provera izvede <b>pre</b> petlje po kolonama.</p>`],
      ["Drugi dobitak: čitanje po redovima", `
        <p>Najdublja petlja ide duž jednog reda druge tabele i jednog reda rezultata. Oba su neprekidna u memoriji, pa procesor čita unapred, a prevodilac množi više brojeva jednom naredbom. Zato je ovo znatno brže od definicije i kad nula uopšte nema.</p>`],
      ["Složenost", `
        <p><b>Vreme, O(k · m · n)</b> u najgorem slučaju, kad nula nema. Tačnije je m · k provera i po n množenja za svaki broj različit od nule. Za tri mere po 100 i 5 % popunjenih polja je to 10.000 provera i oko 50.000 množenja, umesto milion. <b>Memorija, O(1)</b> pored rezultata.</p>`],
      ["Detalji u Rustu", `
        <ul><li><code>mat1.iter().zip(&amp;mut result)</code> daje red prve tabele zajedno sa redom rezultata u koji sme da se piše. Vidi ${concept("zip", "zip")}.</li>
        <li>Nigde nema indeksa, pa nema ni provere granica u najdubljoj petlji.</li></ul>`],
    ],
  };

  // ---------- 3. sažeti redovi ----------
  const pack = (b) => { const entries = [], starts = [0]; b.forEach((row) => { row.forEach((v, c) => { if (v) entries.push([c, v]); }); starts.push(entries.length); }); return { entries, starts }; };
  const sparse = {
    id: "sazeti_redovi", tab: "3. Sažeti redovi", name: "Sažeti redovi", file: "compressed_rows", technique: [], title: "Druga tabela bez ijedne nule", height: 400,
    time: "O(k · m · n)", space: "O(k · n)",
    lead: "Prvo se iz druge tabele izdvoje samo brojevi različiti od nule, uz broj kolone. Zatim svaki broj iz prve množi samo te.",
    pro: "Množi samo ono što nije nula; na velikim i retkim tabelama najbrže ili među najbržima", con: "Priprema traje koliko i ušteda na ovako malim tabelama, a bez nula je višestruko sporije",
    why: [["Prednost", "Množenja ima tačno koliko i korisnih parova."], ["Mana", "Upis ide na razbacana mesta, pa se brojevi obrađuju jedan po jedan."]],
    frames({ a, b }) {
      const f = [], out = zeros(a, b), { entries, starts } = pack(b);
      let n = 0, told = false;
      f.push({ e: 0, s: 1, out: copy(out), n, hl: ["let mut starts = vec![0];"], say: `Pre množenja se druga tabela sažima. Prvi red počinje na mestu 0 u nizu ${code("entries")}, koji je još prazan.` });
      b.forEach((row, r) => { const c = count([row]); f.push({ e: starts[r + 1], s: r + 2, row: r, out: copy(out), n, hl: ["entries.push((col, b));", "starts.push(entries.len());"], say: `${c ? `Red ${r}: ${plural(c, "upisuje se", "upisuju se", "upisuje se")} ${c} ${plural(c, "par", "para", "parova")} kolona:broj, ${entries.slice(starts[r], starts[r + 1]).map(([q, v]) => `${q}:${show(v)}`).join(", ")}.` : `Red ${r} je prazan, i ne upisuje se ništa.`} Sledeći red počinje na mestu ${starts[r + 1]}.${!c && r ? " Dva ista broja zaredom znače prazan red." : ""}` }); });
      a.forEach((row, i) => {
        if (!row.some(Boolean)) { f.push({ e: entries.length, s: starts.length, i, none: true, out: copy(out), n, hl: ["if a == 0 {"], say: `Red ${i} prve tabele ima samo nule. Red ${i} rezultata ostaje kakav je.` }); return; }
        row.forEach((x, k) => {
          if (!x) return;
          const part = entries.slice(starts[k], starts[k + 1]);
          part.forEach(([c, v]) => { out[i][c] += x * v; });
          n += part.length;
          f.push({ e: entries.length, s: starts.length, i, k, out: copy(out), n, hl: ["for &(col, b) in &entries[starts[k]..starts[k + 1]] {"], say: `${told ? "" : `Nule u prvoj se preskaču kao i ranije. `}(${i}, ${k}) je ${show(x)}, a red ${k} su mesta od ${starts[k]} do ${starts[k + 1]}, bez poslednjeg: ${part.length ? `${part.map(([c, v]) => `${show(x)} · ${factor(v)} u kolonu ${c}`).join(", ")}.` : "nijedno. Nema šta da se množi."}` });
          told = true;
        });
      });
      f.push({ e: entries.length, s: starts.length, out: copy(out), n, done: true, answer: copy(out), hl: ["pub fn multiply"], say: `Gotovo, uz ${products(n)}: tačno onoliko koliko ima parova bez nule. Priprema je za to pročitala ${b.flat().length} ${plural(b.flat().length, "polje", "polja", "polja")} druge tabele.` });
      return f;
    },
    draw(f, { a, b }) {
      const { entries, starts } = pack(b), inside = (q) => f.k != null && q >= starts[f.k] && q < starts[f.k + 1];
      return [...three(a, b, f.out, (r, c, v) => (r === f.i && (f.none || c === f.k) ? (f.none ? "compare" : "active") : plain(r, c, v)), (r, c, v) => (r === f.row ? (v ? "active" : "compare") : plain(r, c, v)), (r) => (f.done || (r === f.i && !f.none) ? "found" : "seen")),
        label("el", 22, 250, "entries (kolona:broj)"), ...entries.map(([c, v], q) => mark.cell("e" + q, 22 + q * 44, 258, 42, 32, q < f.e ? `${c}:${show(v)}` : "", { size: 13, state: q >= f.e ? "ghost" : inside(q) || (f.row != null && q >= starts[f.row]) ? "active" : "seen" })),
        label("sl", 22, 318, "starts (gde koji red počinje)"), ...starts.map((v, q) => mark.cell("s" + q, 22 + q * 44, 326, 42, 32, q < f.s ? v : "", { size: 14, state: q >= f.s ? "ghost" : f.k != null && (q === f.k || q === f.k + 1) ? "compare" : f.row != null && q === f.row + 1 ? "active" : "seen" })),
        label("n", W / 2, 386, `množenja do sada: ${f.n}`, { anchor: "middle" })];
    },
    article: [
      ["Ideja", `
        <p>Prethodno rešenje preskače nule u prvoj tabeli, a u drugoj ne može: da bi se videlo da je nula, mora da se pročita. Zato se druga pročita jednom, unapred, i od nje ostane samo ono što vredi. Svaki njen red se posle koristi do m puta, i nijednom se ne naiđe na nulu.</p>`],
      ["Kako izgleda sažet zapis", `
        <p>Svi parovi (kolona, broj) stoje u jednom nizu, red za redom. Drugi niz, <code>starts</code>, kaže gde koji red počinje. Red k su mesta od ${code("starts[k]")} do ${code("starts[k + 1]")}. Taj raspored se zove CSR (compressed sparse row) i razrađen je na stranici ${concept("retka-matrica", "Sparse matrix")}.</p>`],
      ["Zašto je tačno", `
        <p>Svaki proizvod bez nule se doda tačno jednom, u kolonu koja je uz broj zapisana. Izostavljeni su samo proizvodi u kojima je bar jedan činilac nula.</p>`],
      ["Zamka: jedan početak više nego redova", `
        <p><code>starts</code> ima jedan član više nego što tabela ima redova. Bez njega bi za poslednji red trebalo posebno pravilo. Prazan red ne traži ništa: početak i kraj su mu isti, i isečak je prazan.</p>`],
      ["Složenost", `
        <p><b>Vreme</b>: k · n za pripremu, m · k provera i po jedno množenje za svaki koristan par. Kad nula nema, to je i dalje O(k · m · n). Za tri mere po 100 i 5 % popunjenih je oko 2.500 množenja. <b>Memorija, O(k · n)</b> u najgorem slučaju, a inače srazmerna broju zapisanih parova.</p>`],
      ["Zašto manje množenja nije uvek brže", `
        <p>Kod punog reda procesor jednom naredbom obradi četiri susedna broja. Ovde je svaki upis na drugom mestu, <code>sums[col]</code>, pa ide jedan po jedan i uz proveru granica. Preskočeno množenje se zato isplati tek kad ih se preskoči mnogo.</p>`],
    ],
  };

  LC.start({
    strict: true,
    number: 311, title: "Sparse Matrix Multiplication", difficulty: "Srednje", url: "https://leetcode.com/problems/sparse-matrix-multiplication/",
    meta: {
      date: "2026-12-25",
      card: "samo vežba: za velike retke tabele postoje gotove biblioteke, a isti račun nad zapisima (korisnik, uloga, pravo) je spajanje po ključu i sabiranje, za koje kartice već postoje",
      summary: "Pomnoži dve tabele u kojima su skoro sva polja nule.",
      topics: ["Array", "Matrix"],
      techniques: ["Brute force"],
      structures: ["Matrix", "Sparse matrix", "Vec"],
      rust: ["Slice", "enumerate", "sum and product", "zip"],
    },
    input: {
      fields: [{ id: "a", label: "mat1", size: 30 }, { id: "b", label: "mat2", size: 30 }],
      presets: [
        { label: "Prazan red i zbir koji se poništi", values: { a: "2 0 0 3; 0 0 0 0; 0 4 0 0", b: "3 0 0; 0 0 5; 0 7 0; -2 0 1" } },
        { label: "LeetCode 1", values: { a: "1 0 0; -1 0 3", b: "7 0 0; 0 0 0; 0 0 1" } },
        { label: "LeetCode 2: jedna nula", values: { a: "0", b: "0" } },
        { label: "Bez ijedne nule", values: { a: "1 2; 3 4", b: "5 6; 7 8" } },
        { label: "Kolona puta red", values: { a: "1; 0; 3; -2", b: "4 0 5 0" } },
      ],
      parse(q) {
        const read = (s, name) => {
          const t = s.replace(/−/g, "-").split(";").map((r) => r.trim().split(/[\s,]+/).filter(Boolean));
          if (t.length > MAX || t.some((r) => !r.length || r.length > MAX)) throw new Error(`${name}: za prikaz od 1 do ${MAX} reda i kolone; redove razdvaja tačka-zarez.`);
          if (t.some((r) => r.length !== t[0].length)) throw new Error(`${name}: svi redovi moraju da budu iste dužine.`);
          if (t.flat().some((x) => !/^-?\d$/.test(x))) throw new Error(`${name}: za prikaz celi brojevi od −9 do 9; zadatak dozvoljava do 100.`);
          return t.map((r) => r.map((x) => Number(x) || 0));
        };
        const a = read(q.a, "mat1"), b = read(q.b, "mat2");
        if (a[0].length !== b.length) throw new Error(`mat1 ima ${a[0].length} kolona, pa mat2 mora da ima toliko redova, a ima ${b.length}.`);
        return { a, b };
      },
      random(rnd) {
        const size = () => 1 + Math.floor(rnd() * MAX), [m, k, n] = [size(), size(), size()], share = rnd();
        const fill = (r, c) => range(r).map(() => range(c).map(() => (rnd() < share ? Math.floor(rnd() * 19) - 9 || 0 : 0)));
        return { a: fill(m, k), b: fill(k, n) };
      },
      /** Nezavisno od scena: za svaki vektor x važi (AB)x = A(Bx); jedinični vektori daju svaku kolonu. */
      valid({ a, b }, ans) {
        const times = (t, x) => t.map((r) => r.reduce((s, v, i) => s + v * x[i], 0));
        return ans.length === a.length && ans.every((r) => r.length === b[0].length) && b[0].every((_, j) => { const x = b[0].map((_, i) => (i === j ? 1 : 0)), want = times(a, times(b, x)); return ans.every((r, i) => r[j] === want[i]); });
      },
    },
    scenes: [task, definition, skip, sparse],
    compare: {
      nLabel: "strana kvadratne tabele",
      layouts: [["p5", "5 % popunjeno"], ["p1", "1 % popunjeno"], ["p30", "30 % popunjeno"], ["p100", "bez nula"]],
      benchNote: "Medijana 11 merenja, <code>cargo run --release</code>, Intel i7-3930K. Obe tabele su kvadratne, slučajne i nove za svaki poziv. U vreme ulazi i njihovo oslobađanje, jednako za sva rešenja. Zadatak dozvoljava stranu do 100; 300 je dodato da se vidi šta biva dalje.",
      verdictTitle: "Izabrano: preskoči nule",
      verdict(bench, num) {
        const at = (l, n) => bench[l].find((r) => r.n === n), x = (a, b) => { const v = a / b; return num(v < 10 ? Math.round(v * 10) / 10 : Math.round(v)); };
        const t = (v) => (v < 1e3 ? `${num(Math.round(v))} ns` : v < 1e6 ? `${num(Math.round(v / 100) / 10)} µs` : `${num(Math.round(v / 1e5) / 10)} ms`);
        const k = "skip_zeros", s = at("p5", 100), d = at("p100", 100), v = at("p1", 100), big = at("p5", 300), mid = at("p30", 100);
        const names = { by_definition: "po definiciji", compressed_rows: "sažeti redovi" }, kinds = { p1: "1 %", p5: "5 %", p30: "30 %", p100: "bez nula" };
        const loses = Object.keys(kinds).flatMap((l) => bench[l].flatMap((r) => Object.keys(names).filter((q) => r[q] < r[k] * 0.97).map((q) => `${names[q]}, ${kinds[l]}, n = ${r.n}: ${t(r[q])} prema ${t(r[k])}`)));
        return `<p>Složenost u najgorem slučaju je ista kod sva tri, pa odlučuje merenje. Za stranu 100 i 5 % popunjenih polja izabranom treba ${t(s[k])}.</p>
        <ul><li><b>Zašto ne po definiciji:</b> tada traje ${t(s.by_definition)}, ${x(s.by_definition, s[k])} puta duže. Čak i bez ijedne nule je ${x(d.by_definition, d[k])} puta sporije, samo zato što ide niz kolone.</li>
        <li><b>Zašto ne sažeti redovi:</b> za stranu 100 traju ${t(v.compressed_rows)} prema ${t(v[k])} sa 1 % popunjenih, ${t(s.compressed_rows)} prema ${t(s[k])} sa 5 %, i ${t(mid.compressed_rows)} prema ${t(mid[k])} sa 30 %. Bez nula su ${x(d.compressed_rows, d[k])} puta sporiji. Uz to troše dodatnu memoriju.</li>
        <li><b>Gde izabrano gubi:</b> ${loses.length ? `${loses.join("; ")}.` : "ni na jednoj merenoj veličini."} Preko granice zadatka, za stranu 300 i 5 %, odnos je ${t(big[k])} prema ${t(big.compressed_rows)} za sažete redove.</li>
        <li><b>Koliko košta sama provera nule:</b> isti redosled petlji bez nje, za stranu 100 i bez nula, traje ${t(d.reordered)} prema ${t(d[k])}. Sa 5 % popunjenih je ${t(s.reordered)}.</li></ul>`;
      },
      article: [
        ["Koliko množenja ostaje", `
          <table><thead><tr><th>rešenje</th><th>množenja</th><th>tri mere po 100, 5 % popunjeno</th></tr></thead><tbody>
          <tr><td>po definiciji</td><td>sva</td><td>1.000.000</td></tr>
          <tr><td>preskoči nule</td><td>n za svaki broj iz prve</td><td>oko 50.000</td></tr>
          <tr><td>sažeti redovi</td><td>samo parovi bez nule</td><td>oko 2.500, uz 10.000 pročitanih polja za pripremu</td></tr></tbody></table>
          <p>Između drugog i trećeg je dvadeset puta manje množenja, a vremena su blizu. Kad je red dugačak samo sto brojeva, množenje celog reda je par desetina naredbi.</p>`],
        ["Kad bi trebalo uzeti sažete redove", `
          <p>Kad su tabele mnogo veće od ovih. Tada se cela tabela sa nulama i ne pravi: milion redova puta milion kolona ne staje u memoriju, a spisak popunjenih polja staje. Tada je i rezultat sažet. U ovom zadatku ulaz već stiže kao puna tabela, pa se svako polje mora pročitati bar jednom.</p>`],
        ["Isti račun u bazi podataka", `
          <p>Ako je retka tabela zapisana kao redovi (red, kolona, broj), množenje je jedan upit: spoje se dve tabele po srednjem indeksu, grupiše se po (red, kolona) i sabere proizvod. Baza pri tome radi isto što i treće rešenje. Vidi ${concept("spajanje-tabela", "spajanje tabela")}.</p>`],
        ["Šta je izostavljeno", `
          <ul><li><b>Poseban niz za svaki red.</b> <code>Vec&lt;Vec&lt;(usize, i32)&gt;&gt;</code> umesto jednog dugačkog niza. Ista ideja, izmerena uz ostale; brzina je slična, a zauzimanja memorije ima onoliko koliko i redova.</li>
          <li><b>Dva pokazivača.</b> Sažmu se redovi prve i <b>kolone</b> druge tabele, pa se za svako polje rezultata dva spiska prolaze uporedo. Za svako polje mora da se krene ispočetka, i kad zajedničkih mesta nema. U merenju je višestruko sporije od izabranog.</li>
          <li><b>Heš mapa sa ključem (red, kolona).</b> Radi, ali svako čitanje računa heš, a redosled po redovima, koji je ovde presudan, se gubi.</li>
          <li><b>Štrasenov postupak.</b> Manje množenja od O(n³) za pune tabele, ali se isplati tek za mnogo veće, i nule ne koristi.</li></ul>`],
      ],
    },
  });
})();
