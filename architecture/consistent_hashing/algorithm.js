// Consistent hashing: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 14, ...o });
  const COPIES = 4;

  // ---------- isti račun kao u src/ ----------
  /** FNV-1a i završno mešanje, u 32 bita. */
  const hash = (text) => {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const byRest = (key, servers) => servers[hash(String(key)) % servers.length];
  const points = (servers, copies) => servers.flatMap((s) => Array.from({ length: copies }, (_, i) => ({ s, i, at: hash(`${s}#${i}`) }))).sort((a, b) => a.at - b.at);
  const byRing = (key, servers, copies) => { const all = points(servers, copies), h = hash(String(key)); return (all.find((p) => p.at >= h) ?? all[0]).s; };
  const score = (s, key) => hash(`${s}:${key}`);
  const byScore = (key, servers) => servers.reduce((best, s) => (best == null || score(s, key) > score(best, key) ? s : best), null);
  /** Deo kruga koji pripada serveru, u procentima. */
  const share = (server, servers, copies) => {
    const all = points(servers, copies);
    return Math.round(100 * all.reduce((sum, p, i) => sum + (p.s !== server ? 0 : all.length === 1 ? 2 ** 32 : (p.at - all.at(i - 1).at + 2 ** 32) % 2 ** 32), 0) / 2 ** 32);
  };

  const union = ({ before, after }) => [...new Set([...before, ...after])].sort();
  const count = (keys, owner, s) => keys.filter((k) => owner(k) === s).length;
  const movedOf = (input, owner) => input.keys.filter((k) => owner(k, input.before) !== owner(k, input.after));
  const say = (k, n) => `preseljeno ${k} od ${n}`;
  const event = ({ added, name }) => (added ? `stiže server ${code(name)}` : `odlazi server ${code(name)}`);
  const loads = (keys, owner, servers) => servers.map((s) => `${s} ${count(keys, owner, s)}`).join(", ");

  // ---------- 0. zadatak ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const remainders = ({ before, after, added }) => {
    const n = before.length, m = after.length, size = (n * m) / gcd(n, m), all = Array.from({ length: size }, (_, x) => ({ x, old: before[x % n], neu: after[x % m] }));
    return { size, all, moves: all.filter((r) => r.old !== r.neu).length, enough: size / (added ? m : n) };
  };
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Koliko artikala promeni server kad se promeni broj servera", height: 330,
    lead: "Keš je podeljen na više servera. Program za svaki artikal mora da zna na kom je serveru, a da nikoga ne pita. Šta se desi sa već popunjenim kešom kad stigne još jedan server?",
    article: [
      ["Šta se tačno traži", `
        <p>Funkcija koja za broj artikla i spisak servera kaže jedan server. Traži se tri stvari:</p>
        <ul><li>svaki program sa istim spiskom dobija <b>isti</b> odgovor, bez zajedničke tabele,</li>
        <li>artikli su podeljeni približno ravnomerno,</li>
        <li>kad se spisak promeni, <b>što manje</b> artikala promeni server.</li></ul>
        <p>Treća stvar je ona koja se zaboravi, jer se ne vidi dok se broj servera ne promeni.</p>`],
      ["Koliko je „što manje“", `
        <p>Nov četvrti server treba da dobije svoj deo, četvrtinu artikala. Njih neko mora da mu preda, i ispod toga ne može ako podela treba da ostane ravnomerna. Sve preko toga je selidba između servera kojima se ništa nije desilo.</p>`],
      ["Zašto je selidba skupa", `
        <p>Artikal koji je promenio server za keš više ne postoji: na novom mestu ga nema, pa se čita iz baze. Podaci na starom mestu i dalje zauzimaju memoriju, a niko ih ne traži. Ako se tako preseli većina, keš je praktično ispražnjen, i to usred rada, kad je server dodat baš zato što je opterećenje poraslo. Šta keš inače štedi, na stranici je <a href="../cache_aside/index.html">Cache-aside</a>.</p>`],
      ["Zašto se gleda samo ovoliko brojeva", `
        <p>Par ostataka se ponavlja. Za 3 i 4 servera broj 12 daje isti par kao 0, broj 13 isti kao 1, i tako u krug. Zato je račun na slici tačan za sve brojeve, a ne samo za prikazane, sve dok su hash vrednosti ravnomerno raspoređene.</p>`],
    ],
    frames(input) {
      const { size, moves, enough } = remainders(input), n = input.before.length, m = input.after.length, f = [];
      f.push({ step: 0, say: `Najprostije pravilo: hash artikla podeli se brojem servera, a ostatak bira server. Gore su hash vrednosti od 0 do ${size - 1}, a ispod je server za svaku, dok je servera ${code(n)}.` });
      f.push({ step: 1, say: `Sada ${event(input)}, pa se deli sa ${code(m)}. Isti brojevi, isto pravilo, nov red servera.` });
      f.push({ step: 2, say: `Obojena su mesta gde se ta dva reda razlikuju: ${code(moves)} od ${code(size)}. Posle toga se isti par redova ponavlja, pa odnos važi za sve brojeve.` });
      f.push({ step: 3, say: input.added ? `Novom serveru pripada njegov deo, ${code(enough)} od ${code(size)}. Toliko artikala <b>mora</b> da se preseli, ma koje pravilo bilo.` : `Sa servera koji odlazi mora da ode sve što je na njemu, ${code(enough)} od ${code(size)}. Ostali artikli nemaju razloga da se pomere.` });
      f.push({ step: 4, answer: `seli se ${moves} od ${size}, dovoljno je ${enough}`, say: `Svaki preseljen artikal je promašaj u kešu i jedno čitanje baze više. ${moves > enough ? `Seli se ${code(moves)} umesto ${code(enough)}. Traži se pravilo kod kog promena spiska ne dira artikle koji sa njom nemaju veze.` : `Ovog puta je selidba najmanja moguća, ali samo zato što je servera tako malo. Probaj sa tri ili više.`}` });
      return f;
    },
    draw(f, input) {
      const { size, all, moves, enough } = remainders(input), w = Math.min(46, Math.floor(620 / size)), x = (i) => 120 + i * w, m = [];
      m.push(label("lh", 16, 57, "hash"), label("l1", 16, 99, `servera ${input.before.length}`));
      if (f.step >= 1) m.push(label("l2", 16, 151, `servera ${input.after.length}`));
      all.forEach((r, i) => {
        const odd = f.step >= 2 && r.old !== r.neu;
        m.push(mark.text(`h${i}`, x(i) + (w - 4) / 2, 57, r.x, { anchor: "middle", size: 13 }), mark.cell(`a${i}`, x(i), 76, w - 4, 36, r.old, { size: 15, state: odd ? "seen" : f.step >= 2 ? "found" : f.step ? "idle" : "active" }));
        if (f.step >= 1) m.push(mark.cell(`b${i}`, x(i), 128, w - 4, 36, r.neu, { size: 15, state: odd ? "compare" : f.step >= 2 ? "found" : "active" }));
      });
      if (f.step >= 2) m.push(...box("mv", { x: 16, y: 206, w: 228, h: 60 }, `seli se: ${moves} od ${size}`, { lines: ["po ostatku pri deljenju"], state: "compare" }));
      if (f.step >= 3) m.push(...box("en", { x: 266, y: 206, w: 228, h: 60 }, `dovoljno: ${enough} od ${size}`, { lines: [input.added ? `deo za server ${input.name}` : `ono što je bilo na ${input.name}`], state: "found" }));
      if (f.step >= 4) m.push(...box("db", { x: 516, y: 206, w: 228, h: 60 }, `promašaji: ${Math.round((100 * moves) / size)} %`, { lines: ["pri prvom sledećem čitanju"], state: "active" }), mark.text("q", 16, 304, "traži se pravilo koje seli samo ono što mora", { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. ostatak ----------
  const modulo = {
    id: "ostatak", tab: "1. Ostatak", name: "Ostatak pri deljenju", file: "modulo", title: "hash % broj servera", height: 330,
    lead: "Jedan red koda, savršeno ravnomerna podela, i ništa ne mora da se pamti. Dok je broj servera isti.",
    pro: "Najkraće; podela je ravnomerna, bez ikakvog podešavanja", con: "Promena broja servera preseli većinu artikala, i one sa servera kojima se ništa nije desilo",
    article: [
      ["Zašto se ovako piše", `
        <p>Tako radi i heš mapa u memoriji: broj polja je poznat, ostatak bira polje. Kad mapa raste, i ona sve ponovo raspoređuje, ali to je jedan prolaz kroz sopstvenu memoriju (vidi <a href="../../data_structures/hash_map/index.html">Hash map</a>). Ovde isti taj posao ide preko mreže, dok kupci čekaju.</p>`],
      ["Gde je greška", `
        <p>Broj servera ulazi u račun za <b>svaki</b> artikal. Kad se on promeni, promeni se svaki račun. Od n ka n + 1 servera ostaje samo onoliko ostataka koliko ih je manjih od n u bloku od n · (n + 1): na 3 servera ostaje četvrtina, na 10 ostaje jedanaestina. Što više servera, to gore.</p>`],
      ["Mesto na spisku je deo računa", `
        <p>Ostatak bira <i>redni broj</i>, a ne server. Dva programa sa istim serverima, ali drugačije poređanim, tražiće isti artikal na različitim mestima. Test <code>order_of_the_list</code> to pokazuje. Iz istog razloga je odlazak servera iz sredine spiska gori od odlaska poslednjeg: svi iza njega menjaju redni broj.</p>`],
      ["Detalji u Rustu", `
        <p><code>checked_rem</code> vraća <code>None</code> kad je delilac nula, pa prazan spisak nije panika nego <code>None</code> za pozivaoca.</p>
        <p>Hash je ispisan ručno sa razlogom. <code>HashMap</code> po pravilu koristi <code>RandomState</code>, sa ključevima koji se razlikuju od mape do mape. A za <a href="https://doc.rust-lang.org/std/hash/struct.DefaultHasher.html"><code>DefaultHasher</code></a> dokumentacija kaže da algoritam nije propisan i da se na njegove vrednosti ne treba oslanjati između izdanja. Dva servera prevedena različitim izdanjima Rusta tada bi se razišla.</p>`],
      ["Kada je ovo dovoljno", `
        <p>Kad se broj delova ne menja: 256 fajlova na disku, 16 niti koje dele posao. I kad je selidba jeftina, jer se podaci ionako prave iznova.</p>`],
    ],
    frames(input) {
      const { keys, before, after, name, added } = input, n = before.length, m = after.length, f = [];
      f.push({ done: 0, hl: ["pub fn owner<'a>(key: u32, servers: &[&'a str]) -> Option<&'a str> {"], say: `Artikala je ${code(keys.length)}, a podeljeni su po ostatku: ${loads(keys, (k) => byRest(k, before), before)}. Sada ${event(input)}, i za svaki artikal se račun ponavlja.` });
      keys.forEach((k, i) => {
        const h = hash(String(k)), a = byRest(k, before), b = byRest(k, after), stay = a === b, need = added ? b === name : a === name;
        const sum = i ? `${code(h % n)} pa ${code(h % m)}` : `hash je ${code(h)}. Ostatak pri deljenju sa ${code(n)} je ${code(h % n)}, a sa ${code(m)} je ${code(h % m)}`;
        f.push({ done: i + 1, at: k, hl: [i ? "servers.get(index).copied()" : "let index = h.checked_rem(servers.len())?;"], say: `Artikal ${code(k)}: ${sum}. ${stay ? `Ostaje na ${code(a)}.` : need ? (added ? `Prelazi na nov server, i to je selidba koja ima svrhu.` : `Bio je na serveru koji odlazi, pa mora da pređe na ${code(b)}.`) : `Prelazi sa ${code(a)} na ${code(b)}, ${i < 4 ? "a ni sa jednim od njih se ništa nije desilo" : "bez potrebe"}.`}` });
      });
      const gone = movedOf(input, byRest), need = gone.filter((k) => (added ? byRest(k, after) : byRest(k, before)) === name).length;
      f.push({ done: keys.length, end: true, hl: ["let h = hash(&key.to_string()) as usize;"], answer: say(gone.length, keys.length), say: `Server je promenilo ${code(gone.length)} od ${code(keys.length)} artikala, a sa serverom ${code(name)} veze ima samo ${code(need)}. Ostalo je selidba između servera koji su isti kao pre.` });
      return f;
    },
    draw(f, input) {
      const { keys, before, after, name, added } = input, all = union(input), W = 142, m = [], used = {};
      all.forEach((s, i) => {
        const on = f.end || f.done ? after.includes(s) : before.includes(s);
        m.push(mark.cell(`S${s}`, 24 + i * W, 40, W - 14, 218, "", { state: on ? "idle" : "ghost" }), mark.text(`T${s}`, 24 + i * W + (W - 14) / 2, 28, `server ${s}`, { anchor: "middle", size: 14, cls: s === name ? "strong" : "label" }));
      });
      let moved = 0;
      keys.forEach((k, i) => {
        const a = byRest(k, before), b = byRest(k, after), here = i < f.done ? b : a, slot = (used[here] = (used[here] ?? -1) + 1), changed = i < f.done && a !== b;
        if (changed) moved++;
        const need = added ? b === name : a === name;
        m.push(mark.cell(`k${k}`, 24 + all.indexOf(here) * W + 8 + (slot % 2) * 57, 50 + Math.floor(slot / 2) * 33, 54, 28, k, { size: 14, state: k === f.at ? "active" : changed ? (need ? "found" : "compare") : i < f.done ? "seen" : "idle" }));
      });
      m.push(mark.text("sum", 24, 294, f.end ? say(moved, keys.length) : `preseljeno do sada: ${moved}`, { size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 2. krug ----------
  /** Mesta na elipsi, jednako razmaknuta po dužini luka, od leve tačke preko vrha. */
  const around = (n) => {
    const STEPS = 1440, at = (i) => { const a = Math.PI + (2 * Math.PI * i) / STEPS; return [380 + 352 * Math.cos(a), 190 + 162 * Math.sin(a)]; };
    const long = [0];
    for (let i = 1; i <= STEPS; i++) { const [x, y] = at(i), [u, v] = at(i - 1); long.push(long[i - 1] + Math.hypot(x - u, y - v)); }
    return Array.from({ length: n }, (_, k) => at(long.findIndex((d) => d >= (long[STEPS] * k) / n)));
  };
  const ring = {
    id: "krug", tab: "2. Krug", name: "Krug sa tačkama servera", file: "ring", title: "Artikal ide na prvu sledeću tačku na krugu", height: 380,
    lead: "Serveri i artikli se istom funkcijom postave na isti krug. Artikal pripada prvoj tački servera iza sebe. Broj servera u tom pravilu više ne postoji.",
    pro: "Seli se samo ono što dobija nov ili predaje stari server; traženje je binarna pretraga", con: "Sa malo tačaka je podela neravnomerna, pa server mora da ih ima mnogo; tačke se čuvaju i ponovo prave",
    article: [
      ["Ideja", `
        <p>Hash vrednosti su brojevi od 0 do 2³² − 1. Zamisli ih u krugu: posle najvećeg opet dolazi nula. Na isti krug se postave i serveri, po hash-u svog imena. Artikal ide na prvu tačku servera koja stoji na njegovom mestu ili iza njega.</p>
        <p>Na slici je redosled na krugu tačan, a razmaci nisu: tačke su razvučene da bi se videle. Stvarna veličina lukova piše u sredini, u procentima.</p>`],
      ["Zašto se seli malo", `
        <p>Nova tačka preseče jedan luk na dva dela. Artikli ispred nje sada prvo nailaze na nju, a svi ostali na istu tačku kao pre. Zato artikal može da pređe <b>samo na nov server</b>, i nikad sa jednog starog na drugi. Kod odlaska je obrnuto: pomere se samo artikli servera koji odlazi. Test <code>only_the_changed_server_is_involved</code> to proverava na 2000 artikala.</p>`],
      ["Zašto jedna tačka nije dovoljna", `
        <p>Tri tačke slučajno bačene na krug ga skoro nikad ne dele na trećine. Sa po jednom tačkom, od 10 000 artikala server C dobija 5921, a server B 1566. Ravnomeran je <i>hash</i>, ali nisu ravnomerni razmaci između tri slučajna broja.</p>
        <p>Zato svaki server dobija mnogo tačaka, takozvane virtuelne čvorove. Tada mu pripada mnogo malih lukova, pa se veliki i mali poništavaju. Sa 100 tačaka isti primer daje 3565, 3213 i 3222.</p>`],
      ["Zamke", `
        <ul><li><b>Mali pomeraj nije uvek dobar znak.</b> Sa po jednom tačkom server D od 10 000 artikala preuzme samo 530. Selidba je mala jer mu je dopao mali luk, pa nov server skoro ništa ne radi.</li>
        <li><b>Broj tačaka je deo dogovora.</b> Program koji koristi 100 i program koji koristi 200 tačaka ne slažu se oko mesta artikala.</li>
        <li><b>Tražen artikal ostaje na jednom serveru.</b> Krug deli artikle, a ne posete. Ako pola kupaca gleda isti artikal, njegov server radi pola posla.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Tačke su uređen <code>Vec</code>, a <code>partition_point</code> nađe prvu koja nije manja, binarnom pretragom. Kad takve nema, <code>.or(self.points.first())</code> zatvara krug. Isti upit <code>BTreeMap</code> daje preko <code>range</code>, i pogodniji je ako serveri stižu i odlaze često, jer se tada ne uređuje ceo spisak.</p>
        <p>Uređuju se parovi (vrednost, ime). Ako dve tačke slučajno padnu na istu vrednost, odlučuje ime, pa svi programi dobiju isti krug i kad im je spisak drugačije poređan.</p>`],
    ],
    frames(input) {
      const { keys, before, after, name, added } = input, one = (k) => byRing(k, before, 1), many = (k, s = before) => byRing(k, s, COPIES), k = keys[0], f = [];
      const wrap = !points(before, 1).some((p) => p.at >= hash(String(k)));
      f.push({ copies: 1, servers: before, hl: ["points.push((hash(&format!(\"{server}#{copy}\")), server));"], say: `Hash vrednosti su poređane u krug, a čita se od leve strane preko vrha. Uglaste oznake su serveri, po jedna tačka za svaki, a okrugle su artikli. Mesto svakome daje njegov hash.` });
      f.push({ copies: 1, servers: before, one: k, hl: ["let next = self.points.partition_point(|p| p.0 < place);"], say: `Artikal ${code(k)} ide dalje po krugu do prve tačke servera, i to je ${code(one(k))}.${wrap ? " Iza njega do kraja kruga nema nijedne, pa se nastavlja od početka." : ""}` });
      f.push({ copies: 1, servers: before, show: true, hl: ["pub fn owner(&self, key: u32) -> Option<&'a str> {"], say: `Isto za sve: ${loads(keys, one, before)}. Procenat je deo kruga ispred tačke. ${before.length > 1 ? "Mesta su slučajna, pa lukovi nisu jednaki, a sa njima ni podela." : "Jedan server drži ceo krug."}` });
      f.push({ copies: COPIES, servers: before, show: true, hl: ["for copy in 0..copies {"], say: `Zato svaki server dobija više tačaka, ovde ${code(COPIES)}. Lukova je više i manji su: ${loads(keys, many, before)}. U stvarnom programu tačaka po serveru je obično mnogo više.` });
      const gone = movedOf(input, (x, s) => many(x, s));
      f.push({ copies: COPIES, servers: after, show: true, change: true, hl: ["points.sort_unstable();"], say: `Sada ${event(input)}. ${gone.length ? `Server menjaju samo artikli ${added ? "kojima je nova tačka prva na putu" : "kojima je nestala prva tačka na putu"}: ${gone.map(code).join(", ")}. Svi ostali nailaze na istu tačku kao pre.` : `Nijedan od prikazanih artikala nije u lukovima koji su se promenili, pa svi ostaju gde su.`}` });
      f.push({ copies: COPIES, servers: after, show: true, change: true, end: true, hl: ["let point = self.points.get(next).or(self.points.first())?;"], answer: say(gone.length, keys.length), say: `Server je promenilo ${code(gone.length)} od ${code(keys.length)}${added && gone.length ? `, i to samo prelaskom na ${code(name)}` : ""}. Po ostatku pri deljenju bi ih bilo ${code(movedOf(input, byRest).length)}.` });
      return f;
    },
    draw(f, input) {
      const { keys, before, name } = input, all = union(input), m = [];
      const items = [...points(all, COPIES).map((p) => ({ ...p, server: true })), ...keys.map((k) => ({ k, at: hash(String(k)) }))].sort((a, b) => a.at - b.at || (a.server ? 1 : -1)), spots = around(items.length);
      const now = (k) => byRing(k, f.servers, f.copies), live = points(f.servers, f.copies), next = f.one && (live.find((p) => p.at >= hash(String(f.one))) ?? live[0]);
      items.forEach((it, i) => {
        const [x, y] = spots[i];
        if (it.server) {
          const on = f.servers.includes(it.s) && it.i < f.copies;
          m.push(mark.cell(`p${it.s}${it.i}`, x - 14, y - 13, 28, 26, on || (f.change && it.s === name) ? it.s : "", { size: 14, state: !on ? "ghost" : next && next.s === it.s && next.i === it.i ? "found" : f.change && it.s === name ? "active" : "seen" }));
        } else {
          const changed = f.change && byRing(it.k, before, COPIES) !== now(it.k);
          m.push(mark.cell(`k${it.k}`, x - 17, y - 11, 34, 22, it.k, { size: 12, round: true, state: f.one === it.k || changed ? "active" : f.end ? "found" : "idle" }));
        }
      });
      const top = 190 - (all.length * 28) / 2;
      if (f.show) all.forEach((s, i) => {
        const y = top + i * 28, on = f.servers.includes(s), mine = keys.filter((k) => on && now(k) === s);
        m.push(mark.text(`c${s}`, 104, y + 4, `${s}: ${on ? `${share(s, f.servers, f.copies)} %` : "nema"}`, { size: 14, cls: "strong" }), mark.text(`l${s}`, 192, y + 4, mine.join(" ") || (on ? "nijedan artikal" : ""), { size: 14 }));
      });
      else m.push(mark.text("dir", 380, 194, f.one ? `${f.one} ide na ${next.s}` : "serveri i artikli na istom krugu", { anchor: "middle", size: 15, cls: "strong" }));
      if (f.end) m.push(mark.text("sum", 380, top + all.length * 28 + 12, say(keys.filter((k) => byRing(k, before, COPIES) !== now(k)).length, keys.length), { anchor: "middle", size: 15, cls: "strong" }));
      return m;
    },
  };

  // ---------- 3. najveća ocena ----------
  const permil = (s, k) => Math.floor((score(s, k) * 1000) / 2 ** 32);
  const rendezvous = {
    id: "ocena", tab: "3. Najveća ocena", name: "Rendezvous hashing", file: "rendezvous", title: "Svaki server dobije ocenu za artikal, a najveća pobeđuje", height: 340, best: true,
    lead: "Umesto kruga: za svaki artikal izračuna se ocena svakog servera, i artikal ide onom sa najvećom. Ocena para ne zavisi ni od koga drugog, pa promena spiska ne menja tuđe ocene.",
    pro: "Dva kratka reda, ništa se ne čuva i ne podešava; podela je ravnomerna i bez virtuelnih čvorova", con: "Svako traženje računa ocenu za sve servere, pa sa stotinama servera posao raste",
    article: [
      ["Ideja", `
        <p>Hash se računa za <b>par</b> server i artikal. Time svaki artikal dobija svoj, slučajno izmešan redosled servera, a uzima se prvi. Naziv dolazi od francuske reči za ugovoren sastanak: svi klijenti, bez dogovora, dođu na isto mesto. Drugi naziv je <i>highest random weight</i>.</p>`],
      ["Zašto se seli najmanje moguće", `
        <p>Kad stigne server D, ocene za A, B i C ostaju iste. Najveća među njima je i dalje najveća, osim ako je ocena za D veća od nje. Zato artikal ili ostaje, ili ide na D. Kad server ode, artikli kojima on nije bio prvi to i ne primete, a njegovi prelaze svako na <i>svoj</i> drugi izbor, pa se rasporede po svima.</p>`],
      ["Zašto je podela ravnomerna", `
        <p>Za svaki artikal je svaki server jednako verovatan pobednik, nezavisno od ostalih artikala. Od 10 000 artikala tri servera dobijaju 3309, 3372 i 3319. Krug za ovakvu podelu traži mnogo tačaka po serveru.</p>`],
      ["Kopije dolaze same", `
        <p>Ako artikal treba da stoji na dva servera, uzmu se dve najveće ocene. Kad prvi otkaže, drugi je već onaj koji ga po pravilu nasleđuje. Na krugu za to treba preskakati tačke istog servera.</p>`],
      ["Zamke", `
        <ul><li><b>Hash mora da izmeša ime i artikal.</b> Zbir <code>hash(server) + hash(artikal)</code>, bez prelivanja, izgleda slično, a daje isti redosled servera za svaki artikal, pa sve ode jednom.</li>
        <li><b>Ista ocena.</b> <code>max_by_key</code> od jednakih vraća poslednji, pa bi odlučilo mesto na spisku. Zato je u ključu i ime.</li></ul>`],
      ["Detalji u Rustu", `
        <p>Ključ je par <code>(ocena, ime)</code>, a parovi se u Rustu porede redom, prvo po oceni. Funkcija vraća <code>Option</code>, jer najveći u praznom spisku ne postoji. Životni vek <code>'a</code> kaže da je ime pozajmljeno iz spiska servera, pa se ne kopira.</p>`],
    ],
    frames(input) {
      const { keys, before, after, name, added } = input, k = keys[0], own = byScore(k, before), gone = movedOf(input, byScore), f = [];
      f.push({ cols: 1, servers: before, hl: ["hash(&format!(\"{server}:{key}\"))"], say: `Artikal ${code(k)} dobija ocenu od svakog servera: ${before.map((s) => `${s} ${code(permil(s, k))}`).join(", ")}. Prikazani su hiljaditi delovi, a poredi se cela vrednost.` });
      f.push({ cols: 1, win: true, servers: before, hl: [".max_by_key(|server| (score(server, key), *server))"], say: `Najveću ima ${code(own)}, i artikal ide tamo. Ništa se ne upisuje: ko god ponovi isti račun, dobije isti server.` });
      if (keys.length > 1) f.push({ cols: keys.length, win: true, servers: before, hl: ["pub fn owner<'a>(key: u32, servers: &[&'a str]) -> Option<&'a str> {"], say: `Isto za sve artikle. Svaka kolona ima svog pobednika: ${loads(keys, (x) => byScore(x, before), before)}.` });
      f.push({ cols: keys.length, win: true, hold: true, change: true, servers: before, hl: ["pub fn score(server: &str, key: u32) -> u32 {"], say: added ? `Stiže server ${code(name)} i dobija svoj red ocena. Nijedan drugi broj u tabeli se <b>nije promenio</b>.` : `Odlazi server ${code(name)}, i sa njim samo njegov red ocena. Nijedan drugi broj u tabeli se <b>ne menja</b>.` });
      f.push({ cols: keys.length, win: true, change: true, servers: after, hl: [".iter()"], say: gone.length ? `${added ? `Nov server uzima samo kolone u kojima ima najveću ocenu` : `Novog pobednika traže samo kolone u kojima je ${code(name)} bio najveći`}: ${gone.map(code).join(", ")}. U ostalima je pobednik isti.` : `U ovim kolonama ${code(name)} ${added ? "nigde nema najveću ocenu" : "nigde nije bio najveći"}, pa pobednici ostaju isti.` });
      f.push({ cols: keys.length, win: true, change: true, end: true, servers: after, hl: [".copied()"], answer: say(gone.length, keys.length), say: `Server je promenilo ${code(gone.length)} od ${code(keys.length)}, a sada je podela ${loads(keys, (x) => byScore(x, after), after)}. Po ostatku pri deljenju bi se preselilo ${code(movedOf(input, byRest).length)}.` });
      return f;
    },
    draw(f, input) {
      const { keys, before, name, added } = input, all = union(input), m = [label("la", 16, 38, "artikal")], x = (i) => 104 + i * 54;
      keys.forEach((k, i) => m.push(mark.text(`h${k}`, x(i) + 25, 38, k, { anchor: "middle", size: 14, cls: i < f.cols ? "strong" : "label" })));
      all.forEach((s, r) => {
        const y = 54 + r * 42, has = f.servers.includes(s) || (f.change && s === name && added), leaving = f.change && !f.hold && s === name && !added;
        m.push(mark.text(`s${s}`, 16, y + 22, `server ${s}`, { size: 14, cls: "strong" }));
        keys.forEach((k, i) => {
          const shown = i < f.cols && has && !leaving, best = f.win && byScore(k, f.servers) === s && shown, moved = !f.hold && f.change && byScore(k, before) !== byScore(k, f.servers);
          m.push(mark.cell(`c${s}${k}`, x(i), y, 50, 34, shown ? permil(s, k) : "", { size: 14, state: !shown ? "ghost" : f.hold && s === name ? "active" : best ? (moved ? "active" : "found") : "idle" }));
        });
      });
      if (f.end) m.push(mark.text("sum", 16, 304, say(keys.filter((k) => byScore(k, before) !== byScore(k, f.servers)).length, keys.length), { size: 15, cls: "strong" }));
      else m.push(label("note", 16, 304, f.cols === 1 ? "jedan artikal, ocena za svaki server" : "u svakoj koloni pobeđuje najveća ocena"));
      return m;
    },
  };

  const compare = {
    verdictTitle: "Izabrano: rendezvous hashing",
    verdict: () => `<p>Za nekoliko servera keša daje sve što i krug: seli se samo ono što mora, i svi programi se slažu bez dogovora. Uz to je kraće, nema tačaka koje se čuvaju, i podela je ravnomerna bez podešavanja.</p>
      <ul><li><b>Gde izabrano gubi:</b> sa stotinama servera. Za svaki artikal računa ocenu svakog servera, O(n), a krug nađe tačku binarnom pretragom, O(log n) po broju tačaka.</li>
      <li><b>I gde još:</b> kad se podaci sele u celim opsezima. Na krugu serveru pripada nekoliko neprekidnih lukova, pa se zna šta treba prepisati. Kod ocena za svaki ključ mora da se računa posebno.</li>
      <li><b>Kada prostije:</b> ako se broj delova nikad ne menja, ostatak pri deljenju je kraći i ravnomeran.</li>
      <li><b>Brzina nije merena.</b> O(n) i O(log n) kažu kako posao raste, a ne ko je brži za pet servera.</li></ul>`,
    article: [
      ["Deset hiljada artikala, tri pa četiri servera", `
        <p>Dvanaest artikala sa slike je premalo da se vidi podela. Ovo su prebrojani rezultati za artikle od 1 do 10 000, a proverava ih test <code>ten_thousand_items</code>. Savršena podela bi preselila 2500.</p>
        <table><thead><tr><th></th><th>preseljeno</th><th>na tri servera (A, B, C)</th></tr></thead><tbody>
        <tr><td>ostatak</td><td><b>7478</b></td><td>3356, 3252, 3392</td></tr>
        <tr><td>krug, 1 tačka</td><td>530</td><td><b>2513, 1566, 5921</b></td></tr>
        <tr><td>krug, 4 tačke</td><td>1665</td><td>3404, 2478, 4118</td></tr>
        <tr><td>krug, 100 tačaka</td><td>2518</td><td>3565, 3213, 3222</td></tr>
        <tr><td>najveća ocena</td><td>2451</td><td>3309, 3372, 3319</td></tr></tbody></table>
        <p>Broj 530 nije uspeh nego kvar: toliko je dobio nov server, umesto 2500. Zato se selidba i podela uvek gledaju zajedno.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>ostatak</th><th>krug</th><th>najveća ocena</th></tr></thead><tbody>
        <tr><td>još jedan server</td><td>skoro sve se seli</td><td>nove tačke, seli se njegov deo</td><td>seli se njegov deo</td></tr>
        <tr><td>jedan server je duplo jači</td><td>upiši ga dvaput</td><td>dvaput više tačaka</td><td>ocena se množi težinom, posebnom formulom</td></tr>
        <tr><td>artikal na dva servera</td><td>sledeći na spisku</td><td>sledeća tačka <i>drugog</i> servera</td><td>dve najveće ocene</td></tr>
        <tr><td>petsto servera</td><td>isti račun</td><td>binarna pretraga</td><td>petsto ocena po traženju</td></tr>
        <tr><td>nov program na drugom jeziku</td><td>isti hash i isti red spiska</td><td>isti hash i isti broj tačaka</td><td>isti hash</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p><a href="https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html">Cassandra</a> raspoređuje podatke po krugu, i u dokumentaciji kreće od istog poređenja: kod ostatka pri deljenju dodavanje jednog čvora može da poništi skoro sva mesta. Njeni virtuelni čvorovi su više tačaka po računaru. <a href="https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers">Envoy</a> isti krug koristi da zahtev istog korisnika uvek šalje na isti server.</p>
        <p><a href="https://ignite.apache.org/docs/latest/data-modeling/data-partitioning">Apache Ignite</a> po pravilu koristi najveću ocenu, i to nad unapred zadatim brojem delova: ključ ide u deo, a deo na server. Tako se ocene ne računaju za svaki ključ.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Maglev.</b> Unapred popunjena tabela, pa je traženje jedno čitanje. Envoy ga nudi kao zamenu za krug, uz napomenu da nije toliko stabilan kad se serveri menjaju.</li>
        <li><b>Zajednička tabela „artikal je na serveru“.</b> Seli tačno ono što hoćeš, ali svi moraju da je čitaju i da se slože oko izmene.</li>
        <li><b>Granica opterećenja.</b> Kad je izabrani server prepun, uzme se sledeći. Rešava tražene artikle, a mesto tada više ne zavisi samo od spiska.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const agree = {
    label: "Dva programa bez dogovora, dok im je spisak isti i kad nije", height: 260,
    frames: () => [
      { a: "A B C", b: "A B C", say: "Dva programa čitaju isti keš. Svaki ima <b>svoj</b> spisak servera i svoj račun, i nikoga ne pitaju." },
      { a: "A B C", b: "A B C", on: true, say: "Artikal 301 oba traže na istom serveru. Zajednička im je samo funkcija, a ne tabela." },
      { a: "A B C D", b: "A B C", on: true, say: "Server D je dodat, a drugi program to još ne zna. Za artikal 305 prvi pita D, a drugi stari server." },
      { a: "A B C D", b: "A B C", on: true, bad: true, say: "Za to vreme isti artikal stoji na <b>dva</b> mesta. Ako prvi program obriše staru cenu na D, drugi je i dalje čita sa starog mesta." },
    ],
    draw(f) {
      const late = f.a !== f.b, key = late ? 305 : 301, pick = (s) => byScore(key, s.split(" ")), P = [{ x: 16, y: 40, w: 190, h: 60 }, { x: 16, y: 160, w: 190, h: 60 }], m = [];
      const x = (s) => 400 + "ABCD".indexOf(s) * 90;
      [f.a, f.b].forEach((list, i) => m.push(...box(`p${i}`, P[i], `program ${i + 1}`, { lines: [`servera: ${list.split(" ").length}`], state: f.on ? "active" : "idle" })));
      [..."ABCD"].forEach((s) => { const here = f.on && [f.a, f.b].some((l) => pick(l) === s); m.push(mark.cell(`s${s}`, x(s), 104, 66, 52, s, { size: 18, state: s === "D" && !late ? "ghost" : here ? (f.bad ? "compare" : "found") : "idle" })); });
      if (f.on) m.push(mark.link("w0", 210, 70, x(pick(f.a)) + 33, 100, { arrow: true, state: f.bad ? "compare" : "active" }), mark.link("w1", 210, 190, x(pick(f.b)) + 33, 160, { arrow: true, state: f.bad ? "compare" : "active" }), mark.text("k", 744, 34, `artikal ${key}`, { anchor: "end", size: 15, cls: "strong" }));
      return m;
    },
  };
  // Brojevi iz testa who_inherits_from_a_failed_server.
  const HEIR = [{ t: "krug, 1 tačka", a: [2513, 1566, 5921], b: [4079, 0, 5921] }, { t: "krug, 100 tačaka", a: [3565, 3213, 3222], b: [5021, 0, 4979] }, { t: "najveća ocena", a: [3309, 3372, 3319], b: [4918, 0, 5082] }];
  const heir = {
    label: "Ko preuzme artikle servera koji otkaže, od 10 000", height: 250,
    frames: () => [
      { k: 0, say: "Krug sa po jednom tačkom. Server B ima 1566 artikala." },
      { k: 0, out: true, say: "B otkaže. Iza njegove tačke je samo jedna, pa <b>sve</b> prelazi na A. Server C ne preuzima ništa." },
      { k: 1, say: "Krug sa po 100 tačaka. Server B ima stotinu malih lukova." },
      { k: 1, out: true, say: "Iza nekih njegovih tačaka je A, iza nekih C. Teret se <b>deli</b>: 1456 i 1757." },
      { k: 2, say: "Najveća ocena, bez ijedne tačke. Podela je već ravnomerna." },
      { k: 2, out: true, say: "Svaki artikal prelazi na svoj drugi izbor, pa se teret opet deli: 1609 i 1763." },
    ],
    draw(f) {
      const h = HEIR[f.k], now = f.out ? h.b : h.a, m = [mark.text("t", 16, 34, h.t, { size: 16, cls: "strong" })];
      ["A", "B", "C"].forEach((s, i) => {
        const y = 58 + i * 58, w = Math.max(8, now[i] / 12), more = now[i] - h.a[i];
        m.push(mark.text(`s${s}`, 16, y + 25, `server ${s}`, { size: 14 }), mark.cell(`b${s}`, 110, y, w, 38, "", { state: f.out && s === "B" ? "ghost" : f.out && more > 0 ? "active" : "seen" }), mark.text(`n${s}`, 122 + w, y + 25, f.out && s === "B" ? "otkazao" : more > 0 ? `${now[i]} (+${more})` : now[i], { size: 14, cls: "strong" }));
      });
      return m;
    },
  };

  LC.start({
    title: "Consistent hashing", group: "Data", home: "architecture/index.html", strict: true,
    summary: "Artikli se dele na servere tako da dodavanje ili odlazak jednog servera preseli samo njegov deo, a ne skoro sve.",
    input: {
      fields: [{ id: "keys", label: "artikli", size: 22 }, { id: "before", label: "serveri", size: 10 }, { id: "change", label: "promena (+D ili -B)", size: 4 }],
      presets: [
        { label: "Stiže četvrti server", values: { keys: "301-312", before: "A B C", change: "+D" } },
        { label: "Odlazi server iz sredine", values: { keys: "301-312", before: "A B C D", change: "-B" } },
        { label: "Drugi server", values: { keys: "701-712", before: "A", change: "+B" } },
        { label: "Peti server", values: { keys: "15, 27, 104, 230, 388, 512, 640, 777, 805, 999", before: "A B C D", change: "+E" } },
        { label: "Odlazi poslednji", values: { keys: "101-108", before: "A B C", change: "-C" } },
      ],
      parse({ keys, before, change }) {
        const list = [];
        for (const part of keys.split(/[\s,]+/).filter(Boolean)) {
          const r = part.match(/^(\d{1,3})(?:-(\d{1,3}))?$/);
          if (!r || +r[1] < 1 || (r[2] && +r[2] < +r[1])) throw new Error(`„${part}“: artikal je broj od 1 do 999, ili opseg kao 301-312.`);
          for (let k = +r[1]; k <= +(r[2] ?? r[1]) && list.length <= 12; k++) list.push(k);
        }
        if (!list.length || list.length > 12 || new Set(list).size !== list.length) throw new Error("Za prikaz treba od 1 do 12 različitih artikala.");
        const servers = before.trim().toUpperCase().split(/[\s,]+/).filter(Boolean), c = change.trim().toUpperCase().match(/^([+-])([A-Z])$/);
        if (servers.some((s) => !/^[A-Z]$/.test(s)) || new Set(servers).size !== servers.length || !servers.length || servers.length > 5) throw new Error("Serveri su različita slova od A do Z, najviše 5.");
        if (!c) throw new Error("Promena je +D (stiže server) ili -B (odlazi server).");
        const added = c[1] === "+", name = c[2];
        if (added && servers.includes(name)) throw new Error(`Server ${name} već postoji.`);
        if (added && servers.length > 4) throw new Error("Za prikaz ne može više od 5 servera.");
        if (!added && (!servers.includes(name) || servers.length < 2)) throw new Error(`Server ${name} ne može da ode: mora da bude na spisku, i neko mora da ostane.`);
        return { keys: list, before: servers, after: added ? [...servers, name] : servers.filter((s) => s !== name), added, name };
      },
      random(rnd) {
        const n = 1 + Math.floor(rnd() * 5), before = [..."ABCDE"].slice(0, n), added = n === 1 || (n < 5 && rnd() < 0.5), name = added ? "ABCDE"[n] : before[Math.floor(rnd() * n)], keys = new Set();
        const want = 1 + Math.floor(rnd() * 12);
        while (keys.size < want) keys.add(1 + Math.floor(rnd() * 999));
        return { keys: [...keys], before, after: added ? [...before, name] : before.filter((s) => s !== name), added, name };
      },
      // Nezavisno od scena: razmak po krugu umesto uređenih tačaka, i ocena koju niko ne nadmašuje.
      valid({ keys, before, after, added, name }, answer, scene) {
        if (scene.id === "zadatak") {
          const n = before.length, m = after.length, all = Array.from({ length: n * m }, (_, x) => before[x % n] !== after[x % m]), [, k, of, enough] = answer.match(/^seli se (\d+) od (\d+), dovoljno je (\d+)$/).map(Number);
          return k * n * m === all.filter(Boolean).length * of && enough * (added ? m : n) === of;
        }
        const near = (k, s) => s.map((x) => [Math.min(...[0, 1, 2, 3].map((i) => (hash(`${x}#${i}`) - hash(String(k))) >>> 0)), x]).sort((a, b) => a[0] - b[0])[0][1];
        const top = (k, s) => s.find((x) => s.every((y) => hash(`${y}:${k}`) <= hash(`${x}:${k}`)));
        const own = { ostatak: (k, s) => s[hash(String(k)) % s.length], krug: near, ocena: top }[scene.id], gone = keys.filter((k) => own(k, before) !== own(k, after));
        if (scene.id !== "ostatak" && gone.some((k) => (added ? own(k, after) : own(k, before)) !== name)) return false;
        return answer === `preseljeno ${gone.length} od ${keys.length}`;
      },
    },
    scenes: [task, modulo, ring, rendezvous],
    compare,
    deep: {
      title: "Consistent hashing, dublje",
      figures: { "Struktura": agree, "Rešenje": heir },
      article: [
        ["Problem", `
          <p>Podaci ne staju na jedan računar, pa se dele. Ko traži podatak mora da zna gde je, a zajednička tabela za milione ključeva je još jedan sistem koji može da stane. Zato se mesto <i>računa</i>. Tada promena broja računara menja sam račun, i pitanje je koliko odgovora se time promeni.</p>`],
        ["Rešenje", `
          <p>Izbaci broj servera iz računa. Na krugu artikal poredi svoje mesto sa tačkama, kod ocena poredi parove. U oba slučaja server koji stiže ili odlazi menja samo poređenja u kojima učestvuje.</p>
          <p>Selidba nije jedino što se menja. Kad server otkaže, bitno je i <b>ko preuzima</b> njegov teret. Slika prati istih 10 000 artikala.</p>`],
        ["Analogija", `
          <p>Poštari dele grad. Ako se ulice dele po rednom broju, „svaka treća je moja“, nov poštar menja rutu svima. Ako svako drži svoj kraj grada, nov poštar preuzme deo nečijeg kraja, a ostali nastave istim putem.</p>`],
        ["Struktura", `
          <ul><li><b>Ključ</b>: broj artikla. Od njega se traži samo da je svuda zapisan isto.</li>
          <li><b>Hash</b>: ista funkcija u svim programima, propisana, a ne ona koju biblioteka sme da promeni.</li>
          <li><b>Spisak servera</b>: jedini zajednički podatak. Imena moraju da budu postojana: server koji posle ponovnog pokretanja dobije novo ime za račun je nov server.</li>
          <li><b>Izbor</b>: tačka na krugu ili najveća ocena.</li></ul>`],
        ["Kad se primenjuje", `
          <ul><li>Podeljen keš ili baza kojoj se dodaju računari dok radi.</li>
          <li>Zahtevi istog korisnika treba da idu na isti server, jer on već ima njegove podatke u memoriji.</li>
          <li>Selidba podatka košta: promašaj, prenos preko mreže, ponovno računanje.</li></ul>
          <p>Ne primenjuje se kad svaki server ume da odgovori na svaki zahtev i ništa ne pamti. Tada je dovoljno slati redom ili onom ko ima najmanje posla.</p>`],
        ["Kako se implementira", `
          <ol><li>Izaberi hash sa propisanim algoritmom i upiši u test nekoliko poznatih vrednosti. Tako zamena biblioteke ne može neprimetno da preseli podatke.</li>
          <li>Napiši <code>owner(ključ, serveri)</code> kao čistu funkciju. Test za selidbu tada ne traži nijedan server.</li>
          <li>Prebroj podelu na stvarnim ključevima, a ne na izmišljenim.</li>
          <li>Odluči kako programi saznaju nov spisak, i šta važi dok ga nemaju svi. Slika uz „Struktura“ pokazuje taj trenutak.</li>
          <li>Kad se u keš dodaje server, neka se promašaji prvo traže na starom mestu, pa tek onda u bazi.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> nov server preuzima svoj deo, a ostali zadrže ono što već imaju u memoriji.</li>
          <li><b>Za:</b> nema tabele mesta koja bi morala da se čuva i usklađuje.</li>
          <li><b>Protiv:</b> mesto se ne bira. Ako su dva tražena artikla slučajno na istom serveru, funkcija ih ne razdvaja.</li>
          <li><b>Protiv:</b> dok svi ne dobiju nov spisak, isti artikal može da stoji na dva mesta.</li>
          <li><b>Protiv:</b> funkcija kaže gde podatak <i>treba</i> da bude. Prenos sa starog mesta na novo je poseban posao.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../cache_aside/index.html"><b>Cache-aside</b></a> kaže šta se čuva u kešu i kada se briše; ovde se bira na kom je serveru.</li>
          <li><a href="../quorum/index.html"><b>Quorum reads and writes</b></a>: kad isti podatak stoji na više servera, ova funkcija bira kojih nekoliko, a kvorum koliko njih mora da odgovori.</li>
          <li><a href="../../data_structures/hash_map/index.html"><b>Hash map</b></a> ostatak pri deljenju koristi sa pravom: njena polja su u istoj memoriji.</li>
          <li><a href="../actor_model/index.html"><b>Actor model</b></a>: kad svaki podatak ima jednog vlasnika, neko mora da kaže koji je to. Na više računara to radi ovakva funkcija.</li></ul>`],
      ],
    },
  });
})();
