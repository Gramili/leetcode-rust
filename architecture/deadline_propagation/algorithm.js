// Deadline propagation: kadrovi i crtanje. Motor i oznake su u shared/lc.js.
(() => {
  const { mark, diagram } = LC;
  const { box, wire } = diagram;
  const code = (t) => `<code>${LC.esc(String(t))}</code>`;
  const label = (key, x, y, t, o = {}) => mark.text(key, x, y, t, { cls: "label", size: 13, ...o });
  const NAMES = ["prodavnica", "porudžbine", "popusti", "cenovnik"], N = NAMES.length;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  // ---------- račun ----------
  /** Za svaki servis: kad je pozvan, do kada sme (`stop`), i do kada je radio. `gone` je kad kupac dobije odgovor ili grešku. */
  const simulate = (kind, { works, patience }) => {
    const calls = [];
    let now = 0, finished = true, refused = null;
    for (let i = 0; i < N; i++) {
      const left = patience - now;
      if (kind === "propagated" && left < works[i]) { refused = { i, at: now, left, need: works[i] }; finished = false; break; }
      const allowed = kind === "own" ? patience : kind === "shares" ? Math.floor((patience * (N - i)) / N) : left, stop = now + allowed, end = now + works[i];
      calls.push({ i, from: now, to: Math.min(end, stop), stop, allowed, cut: end > stop });
      if (end > stop) { finished = false; break; }
      now = end;
    }
    const first = Math.min(...calls.map((c) => c.stop)), ok = finished && now <= first, gone = ok || refused ? now : first;
    // Servis čeka onog ispod sebe dok on ne završi, ili dok mu ne istekne sopstveni rok.
    let back = refused ? refused.at : calls.length ? calls.at(-1).to : 0;
    for (const c of [...calls].reverse()) { c.until = c === calls.at(-1) && !refused ? c.to : Math.min(c.stop, back); back = c.until; }
    return { calls, ok, gone, refused, late: ok ? 0 : sum(calls.map((c) => Math.max(0, c.to - Math.max(c.from, gone)))) };
  };
  const line = (r) => `kupac: ${r.ok ? "odgovor" : "greška"} u ${r.gone}. s; rad posle toga: ${r.late} s`;

  // ---------- lanac kroz vreme ----------
  const X = 156, rowY = (i) => 70 + i * 50;
  const scale = ({ works, patience }) => Math.min(40, Math.floor(588 / Math.max(sum(works), patience)));
  const axis = (S, end, now) => {
    const m = [label("ax", X - 14, 20, "sekunda", { anchor: "end" })], step = S < 24 ? 4 : 2;
    for (let t = 0; t <= end; t += step) if (now == null || Math.abs(t - now) * S > 26) m.push(label(`t${t}`, X + t * S, 20, t, { anchor: "middle", size: 12 }));
    if (now != null) m.push(mark.cell("now", X + now * S - 13, 6, 26, 20, now, { size: 13, state: "active" }));
    return m;
  };
  const bar = (key, S, a, b, y, h, text, state) => { const w = (b - a) * S - 2; return b > a ? [mark.cell(key, X + a * S, y, w, h, text.length * 7.8 <= w ? text : "", { size: 13, state })] : []; };
  const chain = (kind, f, input) => {
    const r = simulate(kind, input), S = scale(input), end = Math.max(sum(input.works), input.patience), t = f.t < 0 ? 0 : f.t, m = axis(S, end, f.t < 0 ? null : f.t);
    m.push(label("cl", X - 14, 49, "kupac", { anchor: "end" }), ...bar("c", S, 0, f.t < 0 ? input.patience : Math.min(t, r.gone), 34, 24, f.t < 0 ? `čeka najviše ${input.patience} s` : "čeka", f.t < 0 ? "ghost" : "seen"));
    if (f.t >= r.gone && !r.ok) m.push(...bar("cg", S, r.gone, Math.max(t, r.gone), 34, 24, "otišao", "ghost"));
    NAMES.forEach((name, i) => {
      const c = r.calls[i], y = rowY(i), on = c && c.from <= t && f.t >= 0, no = r.refused?.i === i && f.t >= r.refused.at;
      const busy = on && t < c.to, state = no ? "compare" : !on ? "idle" : busy ? (t >= r.gone && !r.ok ? "compare" : "active") : "seen";
      const what = kind === "own" ? `rok ${input.patience} s` : kind === "shares" ? `rok ${Math.floor((input.patience * (N - i)) / N)} s` : on ? `ostalo ${c.allowed} s` : no ? `ostalo ${r.refused.left} s` : "ostalo ?";
      m.push(...box(`n${i}`, { x: 14, y, w: 128, h: 42 }, name, { lines: [what], state }));
      if (no) { const text = `treba ${r.refused.need} s, a ostalo je ${r.refused.left}: ne počinje`, right = X + r.refused.at * S + 10 + text.length * 7.9 < 756; m.push(mark.text("no", right ? X + r.refused.at * S + 10 : 750, y + 26, text, { size: 13, cls: "strong", anchor: right ? "start" : "end" })); }
      if (!on) return;
      const cut = r.ok ? c.to : Math.min(c.to, Math.max(c.from, r.gone));
      m.push(...bar(`w${i}`, S, c.from, Math.min(t, cut), y + 4, 34, `radi ${Math.min(t, cut) - c.from} s`, f.end && r.ok ? "found" : "active"));
      m.push(...bar(`l${i}`, S, cut, Math.min(t, c.to), y + 4, 34, `uzalud ${Math.min(t, c.to) - cut} s`, "compare"));
      m.push(...bar(`q${i}`, S, c.to, Math.min(t, c.until), y + 4, 34, "čeka", "ghost"));
    });
    if (f.end) m.push(mark.text("sum", 14, 292, line(r), { size: 14, cls: "strong" }));
    return m;
  };
  /** Kadar po svakom trenutku u kom neko počne, odustane ili završi. */
  const story = (kind, input, tell) => {
    const r = simulate(kind, input), last = r.calls.at(-1), times = [...new Set([...r.calls.map((c) => c.from), r.gone, ...(last ? [last.to] : [])])].sort((a, b) => a - b);
    return { r, f: times.map((t) => ({ t, ...tell({ t, r, start: r.calls.find((c) => c.from === t), leaves: !r.ok && t === r.gone, done: last && t === last.to })})) };
  };

  // ---------- 0. zadatak ----------
  const task = {
    id: "zadatak", tab: "Zadatak", title: "Svako stigne na vreme, a kupac ne dočeka", height: 306,
    lead: "Stranica sa cenom prolazi kroz četiri servisa. Svaki prvo uradi svoje, pa pozove sledeći. Kupac čeka zadati broj sekundi, a onda odlazi.",
    article: [
      ["Šta se tačno traži", `
        <p>Lanac je <b>prodavnica → porudžbine → popusti → cenovnik</b>. Za svaki servis je zadato koliko danas radi. Odgovor nastaje tek u cenovniku, na dnu, i vraća se odmah kroz ceo lanac. Vraćanje i mreža ovde ne troše vreme, da bi se videlo samo ono što se bira.</p>
        <p>Meri se dvoje: šta kupac dobije i kada, i koliko se sekundi u lancu radi <b>posle toga</b>, kad više nema kome da se odgovori.</p>`],
      ["Zašto niko ne primeti kvar", `
        <p>Svaki tim gleda svoj servis. Svaki servis radi kraće od roka, pa su svi brojevi u redu. Kupac čeka zbir, a zbir ne pripada nikome.</p>
        <p>Zato se kvar vidi samo sa vrha, kao „stranica se ponekad ne otvori“, i u bazi, kao opterećenje koje ničemu ne služi.</p>`],
      ["Zašto je rad uzalud važan", `
        <p>Kad bi posle odlaska kupca ostalo samo malo potrošene struje, ne bi vredelo truda. Ali cenovnik koji radi za nekog ko je otišao <b>ne radi</b> za nekog ko još čeka. Kad je gužva, ta sekunda je baš ona koja je nedostajala sledećem kupcu. Slika je uz odeljak „Rešenje“ u tabu „Dublje“.</p>`],
      ["Vreme je ulaz", `
        <p>Sekunde su zadate, nijedno rešenje ne čita sat i ne spava. Zato svaki ishod na slici ima test sa istim brojevima.</p>`],
    ],
    frames({ works, patience }) {
      const f = [{ k: 0, say: `Kupac čeka najviše ${code(`${patience} s`)}. Četiri servisa, svaki sa svojim poslom. Prvo ih treba pogledati jednog po jednog.` }];
      NAMES.forEach((name, i) => f.push({ k: i + 1, say: `${name[0].toUpperCase()}${name.slice(1)}: ${code(`${works[i]} s`)}. ${works[i] <= patience ? `Sam za sebe ${works[i] * 2 <= patience ? "daleko ispod granice" : "ispod granice"}.` : "Već ovaj sam prelazi granicu."}` }));
      const total = sum(works), each = works.every((w) => w <= patience);
      f.push({ k: N, chain: true, say: `Ali sledeći počinje tek kad prethodni završi. Poređani jedan za drugim traju ${code(`${total} s`)}.` });
      f.push({ k: N, chain: true, end: true, answer: `zbir ${total} s, kupac čeka ${patience} s`, say: total > patience
        ? `Kupac odlazi u ${code(patience)}. sekundi. ${each ? "Nijedan servis <b>nije prekoračio</b> granicu, a zbir jeste." : ""} Pitanje je ko će to reći onima koji još rade.`
        : `Danas zbir staje, i ostaje ${code(`${patience - total} s`)}. Dovoljno je da jedan uspori za više od toga, pa da kupac ode.` });
      return f;
    },
    draw(f, input) {
      const { works, patience } = input, S = scale(input), m = axis(S, Math.max(sum(works), patience), null);
      m.push(label("cl", X - 14, 49, "kupac", { anchor: "end" }), ...bar("c", S, 0, patience, 34, 24, `čeka ${patience} s`, "seen"));
      let at = 0;
      NAMES.forEach((name, i) => {
        const from = f.chain ? at : 0, to = from + works[i], cut = Math.max(from, Math.min(to, patience));
        at += works[i];
        m.push(...box(`n${i}`, { x: 14, y: rowY(i), w: 128, h: 42 }, name, { state: i === f.k - 1 && !f.chain ? "active" : i < f.k ? "seen" : "idle" }));
        if (i >= f.k) return;
        m.push(...bar(`w${i}`, S, from, cut, rowY(i) + 4, 34, `${cut - from} s`, i === f.k - 1 && !f.chain ? "active" : "found"), ...bar(`l${i}`, S, cut, to, rowY(i) + 4, 34, `${to - cut} s`, "compare"));
      });
      if (f.end) m.push(mark.text("sum", 14, 292, `zbir ${sum(works)} s, kupac čeka ${patience} s`, { size: 14, cls: "strong" }));
      return m;
    },
  };

  // ---------- 1. isti rok za svakog ----------
  const naive = (kind, input, t) => {
    const { r, f } = story(kind, input, ({ t: at, r: q, start, leaves, done }) => {
      const say = [], hl = [], under = start?.i ?? null, last = q.calls.at(-1);
      if (leaves) { say.push(t.leaves(q, at)); hl.push("gives_up = gives_up.min(stop);"); }
      if (start) { say.push(t.start(start, q, at)); hl.push(under ? "now = end;" : t.stop); }
      if (done && q.ok) { say.push(`Cenovnik završava u ${code(at)}. sekundi, i odgovor stiže do kupca.`); hl.push("true => Ok(now),"); }
      else if (done && last.cut) { say.push(leaves && q.gone === last.stop ? `Posao od ${code(`${input.works[last.i]} s`)} staje <b>nedovršen</b>, posle ${code(`${last.to - last.from} s`)}.` : `${upper(NAMES[last.i])}: sopstveni rok je istekao, pa posao staje <b>nedovršen</b>, posle ${code(`${last.to - last.from} s`)}.`); hl.push("if end > stop {"); }
      else if (done) { say.push(`Cenovnik završava u ${code(at)}. sekundi. Cena je tačna, a <b>nema ko da je primi</b>.`); hl.push("spans.push((now, end.min(stop)));"); }
      return { hl: [...new Set(hl)], say: say.join(" ") };
    });
    f.unshift({ t: -1, hl: [t.stop], say: t.intro });
    f.push({ t: f.at(-1).t, end: true, answer: line(r), hl: ["false => Err(gives_up),"], say: t.end(r) });
    return f;
  };
  const upper = (s) => s[0].toUpperCase() + s.slice(1);
  const own = {
    id: "svako-svoj", tab: "1. Svako svoj rok", name: "Isti rok za svaki servis", file: "own_timeout", title: "Isti broj u svakom servisu, meren od njegovog poziva", height: 306,
    lead: "Svaki poziv ima rok, i to je već dobro: niko ne čeka večno. Ali svako svoj meri od nule, pa cenovnik na dnu misli da ima celo vreme pred sobom.",
    pro: "Jedan broj u podešavanjima; niko ne čeka beskonačno", con: "Donji servisi počinju i završavaju skup posao za kupca koji je otišao",
    article: [
      ["Zašto se ovako piše", `
        <p>Rok je podešavanje klijenta kojim se poziva sledeći servis. Podrazumevana vrednost je ista u celom programu, a često dolazi iz iste zajedničke biblioteke. Svaki servis za sebe je zaštićen, i nijedan ne zna gde je u lancu.</p>`],
      ["Šta se dešava kad kupac ode", `
        <p>Prodavnica odustane prva, jer je najranije počela da meri. Ona prestane da <b>čeka</b>. Servisi ispod nje ne dobiju nikakvu vest: popusti čekaju cenovnik, cenovnik računa. Rok kod onoga ko zove ne zaustavlja onoga ko radi.</p>
        <p>Isto važi i unutar jednog programa. Test <code>caller_timeout_does_not_stop_the_worker</code> pusti nit, prestane da je čeka posle roka, i nit posao svejedno uradi do kraja.</p>`],
      ["Kraći rok za sve", `
        <p>Ako svako dobije dve sekunde umesto osam, otpadne svaki servis kome nekad treba tri. Broj koji je dovoljan najsporijem servisu uvek je prevelik za zbir.</p>`],
      ["Kada je dovoljno", `
        <p>Kad je lanac dugačak jedan poziv. Tada je rok pozivaoca ujedno i rok kupca, i nema šta da se prenosi.</p>`],
    ],
    frames: (input) => naive("own", input, {
      stop: "let stop = now + patience;",
      intro: `Svaki servis ima isti rok, ${code(`${input.patience} s`)}, i meri ga od trenutka kad je <b>on</b> pozvan.`,
      start: (c, q, at) => `${upper(NAMES[c.i])}: posao od ${code(`${input.works[c.i]} s`)}, a sme da traje do ${code(c.stop)}. sekunde.${c.i && !q.ok ? (at >= q.gone ? " Kupca <b>više nema</b>, a posao svejedno počinje." : c.stop > input.patience ? ` Kupac će otići u ${code(input.patience)}, ali to ovde niko ne zna.` : "") : ""}`,
      leaves: (q, at) => `${upper(NAMES[q.calls.find((c) => c.stop === at).i])} odustaje u ${code(at)}. sekundi i kupac dobija grešku.${q.late ? " Servisi ispod nisu obavešteni i nastavljaju." : ""}`,
      end: (q) => q.ok ? `Kupac je dočekao odgovor. Dok je sve ovako brzo, isti rok za svakog ne smeta.` : q.late ? `Posle odlaska kupca radilo se još ${code(`${q.late} s`)}. ${q.calls.at(-1).cut ? `${upper(NAMES[q.calls.at(-1).i])} staje tek na sopstvenom roku, a on je počeo da teče kasnije od kupčevog.` : "Niko nije prekršio svoj rok, i nijedan dnevnik rada ne kaže da je posao bio uzalud."}` : `Kupac nije dobio odgovor, a uzalud se posle toga nije radilo samo zato što je zapelo na samom početku.`,
    }),
    draw: (f, input) => chain("own", f, input),
  };

  // ---------- 2. podeljeni rokovi ----------
  const shares = {
    id: "podeljeno", tab: "2. Podeljeni rokovi", name: "Rok podeljen unapred", file: "shares", title: "Što dublje, to kraći rok", height: 306,
    lead: "Ako niži servis mora da stane pre višeg, neka mu rok bude kraći: ceo, tri četvrtine, pola, četvrtina. Brojevi se izaberu jednom i upišu u podešavanja.",
    pro: "Donji servisi staju ranije, bez ikakve izmene poziva", con: "Podela ne zna kako je dan počeo: seče i zahtev koji bi stigao, i propusti onaj koji neće",
    article: [
      ["Ideja", `
        <p>Razumno je da rok spoljnog poziva bude duži od roka unutrašnjeg. Tako unutrašnji istekne prvi, pa spoljni dobije jasnu grešku umesto da i sam istekne. Ovde se rok deli po dubini, <code>patience · (4 − dubina) / 4</code>.</p>`],
      ["Šta je popravljeno", `
        <p>Cenovnik više ne radi pet sekundi, nego najviše dve. Na početnom primeru uzalud ode dve sekunde umesto četiri.</p>`],
      ["Prva greška: brz početak", `
        <p>Primer „Brz početak“: prva tri servisa završe za tri sekunde, a cenovniku treba četiri. Kupac čeka osam, pa bi odgovor stigao u sedmoj. Ali cenovniku u podešavanjima piše dve, i on u petoj sekundi odustane. Zahtev je propao <b>zbog zaštite</b>, a ne zbog sporosti.</p>`],
      ["Druga greška: spor početak", `
        <p>Kad porudžbine potroše pet sekundi, cenovnik i dalje dobije svoje dve, iako je kupcu ostala jedna. Podela unapred pretpostavlja kako će vreme biti potrošeno. Istina se zna tek dok se troši.</p>`],
      ["Održavanje", `
        <p>Dubina servisa nije osobina servisa. Ako cenovnik sutra pozove neko drugi, direktno, isti broj je pogrešan. A novi servis u sredini lanca menja brojeve svima ispod sebe.</p>`],
    ],
    frames: (input) => naive("shares", input, {
      stop: "let stop = now + share(patience, depth, works.len());",
      intro: `Rokovi su podeljeni unapred: ${[0, 1, 2, 3].map((i) => code(`${Math.floor((input.patience * (N - i)) / N)} s`)).join(", ")}. Svako ih i dalje meri od svog poziva.`,
      start: (c, q, at) => `${upper(NAMES[c.i])}: posao od ${code(`${input.works[c.i]} s`)}, a njegov deo je ${code(`${c.allowed} s`)}, do ${code(c.stop)}. sekunde.${!q.ok && c.i && at >= q.gone ? " Kupcu je već javljena greška, a posao počinje." : c.cut && sum(input.works) <= input.patience ? ` Kupac čeka do ${code(input.patience)}, ali <b>podeljeni rok to ne zna</b>.` : ""}`,
      leaves: (q, at) => `${upper(NAMES[q.calls.find((c) => c.stop === at).i])}: deo je potrošen u ${code(at)}. sekundi, i greška ide do kupca.`,
      end: (q) => q.ok ? `Svako je stao u svoj deo, i kupac ima odgovor.` : sum(input.works) <= input.patience ? `Zahtev bi trajao ${code(`${sum(input.works)} s`)}, kraće nego što kupac čeka, a <b>ipak je odbijen</b>. Podela nije znala da je početak bio brz.` : q.late ? `Uzalud se radilo ${code(`${q.late} s`)}${q.late < simulate("own", input).late ? `, manje od ${code(`${simulate("own", input).late} s`)} kod istog roka za svakog` : ""}. Niko nije znao koliko je vremena <b>stvarno</b> ostalo.` : `Kupac nije dobio odgovor, a posle toga se nije radilo.`,
    }),
    draw: (f, input) => chain("shares", f, input),
  };

  // ---------- 3. rok koji putuje ----------
  const propagated = {
    id: "putuje", tab: "3. Rok koji putuje", name: "Deadline propagation", file: "propagated", title: "Uz svaki poziv ide i koliko je vremena ostalo", height: 306, best: true,
    lead: "Rok postavlja samo onaj na vrhu. Svaki servis oduzme svoj deo i pošalje ostatak dalje. Pre skupog posla pogleda da li ostatak uopšte može da bude dovoljan.",
    pro: "Posao koji ne može da stigne i ne počinje; brz početak ostavlja više vremena dnu", con: "Svaki servis u lancu mora da prenese ostatak; procena trajanja ume da omane",
    article: [
      ["Ideja", `
        <p>Postoji samo jedan rok, kupčev. Ostali su isti taj rok, umanjen za ono što je već potrošeno. Zato se ne podešava nigde, nego putuje uz poziv, kao i svaki drugi podatak o zahtevu.</p>`],
      ["Dve provere, a ne jedna", `
        <p>Provera „da li je rok <b>prošao</b>“ odbije samo zahtev koji je već propao. Provera „da li ostatak <b>može da bude dovoljan</b>“ odbije i onaj koji će propasti. Na početnom primeru cenovniku ostane jedna sekunda za posao od pet: rok nije prošao, a posao nema smisla početi.</p>
        <p>Razlika se najviše vidi kad ima reda. Test <code>queue_of_abandoned_requests</code> pušta osam zahteva kroz jednog radnika: bez provere na vreme stignu 3, sa prvom proverom opet 3, a sa drugom 6.</p>`],
      ["Zašto je tačno", `
        <p>Kad je procena jednaka stvarnom trajanju, servis počinje samo posao koji završi do roka. Zato posle roka ne radi niko, a zahtev čiji zbir staje u kupčevo vreme uvek prođe. Test <code>propagated_is_exact</code> to proverava za svih 6561 lanaca sa poslovima od 1 do 9 i za svaki rok od 4 do 12.</p>`],
      ["Kad procena omane", `
        <p>U kodu su zato dva broja: <code>usual</code>, koliko posao obično traje, i <code>work</code>, koliko traje danas. Premala procena pusti posao da počne, ali on staje na roku, a ne kad završi. Prevelika odbije zahtev koji bi stigao. Zato za procenu uzmi trajanje koje je <b>skoro uvek</b> potrebno, a ne najgore izmereno. Na slici su oba broja ista.</p>`],
      ["Zaustaviti posao je poseban posao", `
        <p>Red <code>step.work.min(left)</code> ovde stane na vreme sam od sebe. U pravom programu to neko mora da napiše: dug račun podeli na delove i između njih pogleda koliko je ostalo, a upitu ka bazi prosledi ostatak kao njegov rok.</p>`],
      ["Detalji u Rustu", `
        <p>Unutar programa se rok čuva kao <code>Instant</code>, a ostatak je <code>deadline.saturating_duration_since(now)</code>, koji posle isteka daje nulu umesto greške. <code>Instant</code> nema smisla na drugom računaru, pa se šalje <code>Duration</code>.</p>
        <p>U async kodu <a href="https://docs.rs/tokio/latest/tokio/time/fn.timeout.html" target="_blank" rel="noopener"><code>tokio::time::timeout</code></a> po isteku odbaci zadatak koji je čekao. Dokumentacija ima i upozorenje: ako taj zadatak računa bez ijednog <code>await</code>, rok se za to vreme i ne proverava. A ono što je već poslato drugom servisu odbacivanje ne zaustavlja; za to mora da putuje rok.</p>`],
    ],
    frames(input) {
      const { r, f } = story("propagated", input, ({ t, r: q, start, done }) => {
        const no = q.refused?.at === t ? q.refused : null;
        if (no) return { hl: ["if left < step.usual {"], say: `${upper(NAMES[no.i])}: ostalo je ${code(`${no.left} s`)}, a posao obično traje ${code(`${no.need} s`)}. Ne može da stigne, pa <b>i ne počinje</b>. Greška ide kupcu odmah.` };
        if (start) return { hl: [start.i ? "left -= worked;" : "let worked = step.work.min(left);"], say: `${upper(NAMES[start.i])}: uz poziv piše da je ostalo ${code(`${start.allowed} s`)}. Posao traje ${code(`${input.works[start.i]} s`)}, dakle staje.${start.i < N - 1 ? ` Dalje ide ${code(`${start.allowed - input.works[start.i]} s`)}.` : ""}` };
        return { hl: ["let reply = Ok(now);"], say: done ? `Cenovnik je gotov u ${code(t)}. sekundi, i odgovor stiže kupcu koji još čeka.` : "" };
      });
      const a = simulate("own", input), b = simulate("shares", input);
      f.unshift({ t: -1, hl: ["pub fn run(steps: &[Step], patience: u32) -> Outcome {"], say: `Rok je jedan, ${code(`${input.patience} s`)}, i kreće od kupca. Ispod imena servisa pisaće koliko mu je vremena <b>ostavljeno</b>.` });
      f.push({ t: f.at(-1).t, end: true, answer: line(r), hl: ["now += worked;"], say: r.ok
        ? `Odgovor u ${code(r.gone)}. sekundi.${b.ok ? " Niko nije morao da odbije ništa." : ` Podeljeni rokovi su isti zahtev odbili u ${code(b.gone)}. sekundi.`}`
        : `Kupac i ovako nema cenu, ali zna to u ${code(r.gone)}. sekundi, a ne u ${code(a.gone)}. Posle toga ne radi <b>niko</b>${a.late ? `, a kod istog roka za svakog radilo se još ${code(`${a.late} s`)}` : ""}.` });
      return f;
    },
    draw: (f, input) => chain("propagated", f, input),
  };

  const compare = {
    verdictTitle: "Izabrano: rok koji putuje uz poziv",
    verdict: () => `<p>Jedino rešenje u kom servis na dnu zna istinu: koliko kupac još čeka. Zato ne počinje posao koji ne može da stigne, i ne odbija posao koji može. Isti rok za svakog greši u prvom, a podeljeni rokovi umeju da pogreše u oba.</p>
      <ul><li><b>Gde izabrano gubi:</b> mora da ga podrži <b>svaki</b> servis u lancu. Jedan koji ostatak ne prosledi prekine lanac, i svi ispod njega opet kreću od punog roka. Isti broj svuda radi i kad se menja samo jedan servis.</li>
      <li><b>I gde još:</b> kod loše procene. Ako za posao od 4 sekunde piše da obično traje 6, odbije se zahtev koji bi stigao sa sekundom viška. Bez dobrog merenja koristi samo proveru da li je rok prošao.</li>
      <li><b>Ne ubrzava ništa.</b> Kupac čiji zbir ne staje ne dobija cenu ni ovde. Dobija samo raniju grešku, i ne troši vreme drugima.</li>
      <li><b>Kada prostije:</b> jedan servis i jedna baza. Tu je dovoljan običan rok na upitu.</li>
      <li><b>Brzina nije merena.</b> Sekunde su zadate, a ne sa sata.</li></ul>`,
    article: [
      ["Četiri dana, tri roka", `
        <p>Kupac svaki put čeka 8 sekundi.</p>
        <table><thead><tr><th>posao po servisima</th><th>svako svoj</th><th>podeljeno</th><th>rok koji putuje</th></tr></thead><tbody>
        <tr><td>1, 5, 1, 5: spore porudžbine</td><td>greška u 8, još <b>4 s</b> rada</td><td>greška u 7, još <b>2 s</b> rada</td><td>greška u 7, 0 s</td></tr>
        <tr><td>1, 1, 1, 4: brz početak</td><td>odgovor u 7</td><td><b>greška u 5</b></td><td>odgovor u 7</td></tr>
        <tr><td>1, 1, 1, 1: sve brzo</td><td>odgovor u 4</td><td>odgovor u 4</td><td>odgovor u 4</td></tr>
        <tr><td>9, 1, 1, 1: zapelo na početku</td><td>greška u 8</td><td>greška u 8</td><td>greška odmah, u 0</td></tr></tbody></table>
        <p>Podebljano je ono što taj način tog dana plati. Brojeve proveravaju testovi <code>page_example</code>, <code>shares_cut_a_good_request</code>, <code>everything_fast</code> i <code>slow_from_the_start</code>.</p>`],
      ["Šta se menja kad stigne zahtev", `
        <table><thead><tr><th>zahtev</th><th>svako svoj</th><th>podeljeno</th><th>rok koji putuje</th></tr></thead><tbody>
        <tr><td>kupac čeka 5 s umesto 8</td><td>broj u svakom servisu</td><td>broj u svakom servisu</td><td>jedan broj, na vrhu</td></tr>
        <tr><td>nov servis u sredini lanca</td><td>još jedan isti broj</td><td>nova podela za sve ispod</td><td>ništa, ako prenosi ostatak</td></tr>
        <tr><td>isti cenovnik zove i noćni posao, bez žurbe</td><td>isti rok kao za kupca</td><td>dubina je drugačija, pa i broj</td><td>posao pošalje svoj, duži rok</td></tr>
        <tr><td>dva pokušaja ka cenovniku</td><td>rok ga ne zna, pa čeka dvaput</td><td>podeli još jednom</td><td>drugi pokušaj samo ako staje u ostatak</td></tr>
        <tr><td>koliko se radi uzalud</td><td>ne može da se sazna</td><td>ne može da se sazna</td><td>servis zna da je rok prošao, pa ume da izbroji</td></tr></tbody></table>`],
      ["Iz stvarnih sistema", `
        <p><a href="https://grpc.io/docs/guides/deadlines/" target="_blank" rel="noopener">gRPC</a> ima rok ugrađen u svaki poziv, ali ga podrazumevano <b>ne postavlja</b>. U jezicima Java i Go ga servis koji zove dalje prenosi sam, a u C++ to mora da se uključi. Kad rok prođe, poziv se na serveru otkaže, a posao koji je server pokrenuo mora da zaustavi sam program.</p>
        <p>Google u knjizi <a href="https://sre.google/sre-book/addressing-cascading-failures/" target="_blank" rel="noopener">Site Reliability Engineering</a> savetuje da se rok prenosi umesto da se izmišlja za svaki poziv, i da se pre svake faze obrade proveri koliko ga je ostalo. Dodaje i da odlazni rok treba malo skratiti, da ostane vremena za povratak odgovora.</p>`],
      ["Šta je izostavljeno", `
        <ul><li><b>Otkazivanje porukom.</b> Ko odustane, javi onima ispod da stanu. Dopunjuje rok: stiže i kad kupac zatvori stranicu pre roka. Ali poruka može da se izgubi, a rok je već tamo.</li>
        <li><b>Zbir procena unapred.</b> Prodavnica bi mogla da sabere uobičajena trajanja svih servisa ispod i odbije odmah. Tada mora da ih poznaje, i zavisi od toga kako su drugi napravljeni.</li>
        <li><b>Delimičan odgovor.</b> Kad vremena nema, pokaži cenu bez popusta. To je često najbolje za kupca, i tek rok koji putuje kaže <i>kada</i> na to preći.</li></ul>`],
    ],
  };

  // ---------- figure ----------
  const roles = {
    label: "Ko šta radi sa rokom", height: 230,
    frames: () => [
      { on: 0, left: ["8 s", "", ""], say: "<b>Vrh</b> postavlja rok, jedini u celom lancu. Samo on zna koliko kupac čeka." },
      { on: 1, left: ["8 s", "2 s", ""], say: "<b>Sredina</b> svoj rok ne bira. Primi ostatak, oduzme šta je potrošila, i pošalje dalje." },
      { on: 2, left: ["8 s", "2 s", "1 s"], say: "<b>Dno</b> radi najskuplji posao, pa je tu provera najvrednija: staje li 5 s u 1 s?" },
      { on: 2, left: ["8 s", "2 s", "1 s"], no: true, say: "Ne staje. Greška se vraća istim putem, a baza nije ni pitana." },
      { on: 1, left: ["8 s", "?", "8 s"], broke: true, say: "Ako sredina ostatak <b>zaboravi</b> da prosledi, dno opet uzima svoj puni rok. Greške nema nigde, samo se zaštita tiho izgubi." },
    ],
    draw(f) {
      const at = [16, 216, 416], what = [["postavlja rok"], ["prenosi ostatak"], ["proverava"]], m = [], b = at.map((x) => ({ x, y: 90, w: 140, h: 56 })), D = { x: 616, y: 90, w: 128, h: 56 };
      ["prodavnica", "popusti", "cenovnik"].forEach((n, i) => {
        m.push(...box(`b${i}`, b[i], n, { lines: what[i], state: f.broke && i ? "compare" : i === f.on ? (f.no ? "compare" : "active") : f.left[i] ? "seen" : "idle" }));
        if (f.left[i]) m.push(mark.cell(`l${i}`, at[i] + 30, 44, 80, 30, f.left[i], { size: 14, state: f.left[i] === "?" || (f.broke && i === 2) ? "compare" : i === f.on ? "active" : "seen" }));
        if (i) m.push(...wire(`w${i}`, b[i - 1], b[i], { state: i === f.on ? "active" : "idle" }));
      });
      m.push(...box("d", D, "baza", { lines: [f.no ? "nije pitana" : f.broke ? "radi uzalud" : "skup upit"], state: f.broke ? "compare" : f.no ? "found" : "idle" }), ...wire("wd", b[2], D, { state: f.broke ? "compare" : f.no ? "ghost" : "idle" }));
      m.push(label("h", 16, 28, "ostalo vremena"));
      if (f.no) m.push(mark.link("e2", 486, 166, 286, 166, { arrow: true, state: "compare" }), mark.link("e1", 282, 166, 86, 166, { arrow: true, state: "compare" }), label("e", 286, 190, "greška, odmah", { anchor: "middle" }));
      return m;
    },
  };
  /** Jedan radnik, zahtev svake 2 s, posao 3 s, kupac čeka 5 s. Isto kao `queue` u lib.rs. */
  const queue = (start) => { let free = 0; return Array.from({ length: 8 }, (_, i) => { const now = Math.max(free, i * 2), until = i * 2 + 5; if (!start(now, until)) return null; free = now + 3; return { i, from: now, ok: free <= until }; }); };
  const QUEUES = { blind: queue(() => true), expired: queue((now, until) => now < until), fits: queue((now, until) => now + 3 <= until) };
  const good = (k) => QUEUES[k].filter((x) => x?.ok).length;
  const line8 = {
    label: "Osam zahteva, jedan radnik: posao 3 s, kupac čeka 5 s", height: 224,
    frames: () => [
      { say: "Zahtev stiže svake dve sekunde, a obrada traje tri. Red zato polako raste, i pitanje je na koga se troši radnik." },
      { k: "blind", say: `Bez provere: prva tri zahteva stignu, a onda <b>nijedan</b>. Radnik je stalno zauzet, i svaki odgovor zakasni. Na vreme: ${good("blind")} od 8.` },
      { k: "expired", say: `Provera da li je rok <b>prošao</b> odbije samo jedan. Ostali počnu pred sam kraj roka i opet zakasne. Na vreme: ${good("expired")} od 8.` },
      { k: "fits", say: `Provera da li ostatak <b>može da bude dovoljan</b> odbije dva, i time oslobodi vreme za sledeće. Na vreme: ${good("fits")} od 8, sa istim radnikom.` },
    ],
    draw(f) {
      const x = (t) => 96 + t * 26, m = [label("s", 82, 24, "sekunda", { anchor: "end" }), label("a", 82, 63, "stižu", { anchor: "end" }), label("w", 82, 113, "radnik", { anchor: "end" })];
      for (let t = 0; t <= 24; t += 4) m.push(label(`t${t}`, x(t), 24, t, { anchor: "middle", size: 12 }));
      for (let i = 0; i < 8; i++) { const q = f.k ? QUEUES[f.k][i] : undefined; m.push(mark.cell(`q${i}`, x(i * 2), 42, 46, 32, `z${i + 1}`, { size: 13, state: q === undefined ? "idle" : q === null ? "ghost" : q.ok ? "found" : "compare" })); }
      if (f.k) {
        for (const q of QUEUES[f.k]) if (q) m.push(mark.cell(`r${q.i}`, x(q.from), 92, 76, 34, `z${q.i + 1}`, { size: 13, state: q.ok ? "found" : "compare" }));
        const no = QUEUES[f.k].flatMap((q, i) => (q ? [] : [`z${i + 1}`]));
        m.push(mark.text("no", 96, 160, `odbijeni: ${no.join(", ") || "niko"}`, { size: 14 }), mark.text("ok", 96, 194, `na vreme: ${good(f.k)} od 8`, { size: 15, cls: "strong" }));
      }
      return m;
    },
  };
  const clocks = {
    label: "Trenutak ili ostatak, kad satovi ne pokazuju isto", height: 236,
    frames: () => [
      { a: "12:00:02", sent: "rok 12:00:08", say: "Prodavnica je potrošila dve sekunde i šalje <b>trenutak</b> isteka po svom satu. Kupcu je ostalo šest sekundi." },
      { a: "12:00:02", sent: "rok 12:00:08", b: "12:00:07", got: "ostalo 1 s", bad: true, say: "Sat u cenovniku žuri pet sekundi. Po njemu je ostala jedna, pa odbija posao koji bi <b>stigao</b>." },
      { a: "12:00:02", sent: "rok 12:00:08", b: "11:59:57", got: "ostalo 11 s", bad: true, say: "Sat koji kasni pet sekundi greši na drugu stranu: cenovnik misli da ima jedanaest, i radi za kupca koji je otišao." },
      { a: "12:00:02", sent: "ostalo 6 s", b: "11:59:57", got: "ostalo 6 s", say: "Kad se šalje <b>ostatak</b>, satovi nisu važni. Cenovnik šest sekundi meri od prijema, po svom. Ne vidi se jedino vreme puta kroz mrežu." },
    ],
    draw(f) {
      const A = { x: 24, y: 70, w: 180, h: 70 }, B = { x: 556, y: 70, w: 180, h: 70 };
      return [...box("a", A, "prodavnica", { lines: [`sat: ${f.a}`], state: "active" }), ...box("b", B, "cenovnik", { lines: f.b ? [`sat: ${f.b}`] : [], state: f.b ? (f.bad ? "compare" : "found") : "idle" }),
        ...wire("w", A, B, { label: f.sent, labelSize: 14, state: "active" }),
        mark.text("g", 646, 176, f.got ?? "", { size: 15, cls: "strong", anchor: "middle" }), label("t", 24, 214, "stvarno je kupcu ostalo 6 s")];
    },
  };

  LC.start({
    title: "Deadline propagation", group: "Reliability", home: "architecture/index.html", strict: true,
    summary: "Kupac je otišao, a servisi na dnu lanca i dalje rade; kad uz poziv putuje preostalo vreme, posao koji ne može da stigne i ne počinje.",
    input: {
      fields: [{ id: "works", label: "sekundi rada po servisu", size: 14 }, { id: "patience", label: "kupac čeka", size: 3 }],
      presets: [
        { label: "Spore porudžbine", values: { works: "1 5 1 5", patience: "8" } },
        { label: "Brz početak", values: { works: "1 1 1 4", patience: "8" } },
        { label: "Sve brzo", values: { works: "1 1 1 1", patience: "8" } },
        { label: "Spor cenovnik", values: { works: "1 1 1 9", patience: "8" } },
        { label: "Zapelo na početku", values: { works: "9 1 1 1", patience: "8" } },
      ],
      parse({ works, patience }) {
        const all = works.split(/[\s,]+/).filter(Boolean), bad = all.find((t) => !/^[1-9]$/.test(t));
        if (bad) throw new Error(`„${bad}“: rad servisa je ceo broj od 1 do 9 sekundi.`);
        if (all.length !== N) throw new Error(`Servisa je ${N}: ${NAMES.join(", ")}.`);
        if (!/^\d{1,2}$/.test(patience.trim()) || +patience < 4 || +patience > 12) throw new Error("Kupac čeka od 4 do 12 sekundi.");
        return { works: all.map(Number), patience: +patience };
      },
      random: (rnd) => ({ works: Array.from({ length: N }, () => 1 + Math.floor(rnd() * (rnd() < 0.5 ? 3 : 9))), patience: 4 + Math.floor(rnd() * 9) }),
      // Nezavisno: sekundu po sekundu. U svakoj radi najviše jedan servis, a greška nastaje prvog trenutka kad nekome istekne rok.
      valid({ works, patience }, answer, scene) {
        const total = works.reduce((a, b) => a + b, 0);
        if (scene.id === "zadatak") return answer === `zbir ${total} s, kupac čeka ${patience} s`;
        const started = [0];
        let i = 0, done = 0, gone = null, ok = false, late = 0;
        const allowed = (k) => (scene.id === "podeljeno" ? Math.floor((patience * (4 - k)) / 4) : patience);
        for (let t = 0; t < 60; t++) {
          if (scene.id === "putuje") { if (done === 0 && t + works[i] > patience) { gone = t; break; } }
          else {
            if (gone === null && started.some((s, k) => t >= s + allowed(k))) gone = t;
            if (t >= started[i] + allowed(i)) break;
          }
          if (gone !== null) late++;
          if (++done < works[i]) continue;
          done = 0;
          if (++i === 4) { ok = gone === null && (scene.id === "putuje" || started.every((s, k) => t + 1 <= s + allowed(k))); if (gone === null) gone = ok ? t + 1 : Math.min(...started.map((s, k) => s + allowed(k))); break; }
          started.push(t + 1);
        }
        return answer === `kupac: ${ok ? "odgovor" : "greška"} u ${gone}. s; rad posle toga: ${late} s`;
      },
    },
    scenes: [task, own, shares, propagated],
    compare,
    deep: {
      title: "Deadline propagation, dublje",
      figures: { "Struktura": roles, "Rešenje": line8, "Kako rok putuje": clocks },
      article: [
        ["Problem", `
          <p>Rok je osobina <b>zahteva</b>, a u većini programa je zapisan kao osobina <b>poziva</b>. Zahtev ima jednog kupca i jedno strpljenje. Poziva ima onoliko koliko lanac ima karika, i svaki dobije svoj broj, koji sa kupcem nema veze.</p>
          <p>Dok je sve brzo, razlika se ne vidi. Kad jedan servis uspori, svi ispod njega počnu da rade za ljude koji su otišli. Usporio je jedan, a opterećeni su svi.</p>`],
        ["Rešenje", `
          <p>Vrati rok tamo gde pripada: jedan po zahtevu, prenet uz svaki poziv. Tada servis na dnu ume da izabere na koga troši vreme. Na slici taj izbor udvostruči broj dobrih odgovora, bez ijednog dodatnog radnika.</p>
          <p>Slabija provera ovde ne pomaže nijednom zahtevu. Zahtev koji počne sekundu pre isteka troši isto kao onaj koji počne na vreme.</p>`],
        ["Analogija", `
          <p>Putnik kaže taksisti: „Avion poleće za sat.“ Ako taksista usput stane po gorivo, na šalteru više nije važno koliko prijava <i>inače</i> traje, nego koliko je ostalo do poletanja. Službenik koji to pita odmah kaže da se torba više ne prima. Onaj koji ne pita, uredno izmeri i obeleži torbu za avion koji je otišao, dok iza stoje putnici za sledeći.</p>`],
        ["Struktura", `
          <ul><li><b>Vrh</b>: postavlja rok prema onome ko čeka. Kupac pred ekranom, telefon, noćni posao, svako ima drugi.</li>
          <li><b>Sredina</b>: prenosi ostatak, i kad ga sama ne koristi.</li>
          <li><b>Dno</b>: proverava pre skupog koraka, i staje kad vreme istekne.</li>
          <li><b>Procena</b>: <code>usual</code>, iz merenja, za svaki skup korak.</li></ul>`],
        ["Kako rok putuje", `
          <p>Dva oblika: trenutak isteka, ili preostalo vreme. Unutar jednog programa je bolji trenutak, jer se zapiše jednom i ne mora da se smanjuje. Između računara je bolji ostatak, jer trenutak pretpostavlja da svi satovi pokazuju isto.</p>
          <p>gRPC radi baš tako: program zadaje trenutak, a kroz mrežu ide preostalo vreme. Cena je što se vreme puta ne oduzme. Zato se ostatak pre slanja malo skrati.</p>`],
        ["Kad se primenjuje", `
          <ul><li>Zahtev prolazi kroz dva ili više servisa, ili kroz red u kom može da čeka.</li>
          <li>Neki korak je skup, i odgovor posle roka ne vredi ništa.</li></ul>
          <p>Ne primenjuje se na posao koji <b>mora</b> da se završi, ma ko čekao. Započeta naplata se ne prekida zato što je kupac zatvorio stranicu. Kod nje rok sme da spreči početak, a posle toga se ide do kraja, ili se vraća unazad kao na stranici <a href="../saga/index.html">Saga</a>.</p>`],
        ["Kako se implementira", `
          <ol><li>Na ulazu u sistem zapiši rok, čim zahtev stigne, a ne kad dođe na red.</li>
          <li>Prenesi ga kao deo konteksta zahteva, uz broj zahteva i prijavljenog korisnika. Funkcija koja zove dalje neka ga <b>traži</b> kao parametar, pa zaboravljanje ne može da se prevede.</li>
          <li>Ako poziv stigne bez roka, dodeli mu najduži dozvoljen. Beskonačno ne sme da postoji.</li>
          <li>Pre svakog skupog koraka proveri ostatak, i kad je zahtev čekao u redu.</li>
          <li>Prosledi ostatak i bazi, i svakom tuđem servisu.</li>
          <li>Broji odbijene po servisu. Kad cenovnik počne da odbija, spor je neko iznad njega.</li></ol>`],
        ["Prednosti i mane", `
          <ul><li><b>Za:</b> pod gužvom se radi samo ono što još ima smisla, pa više kupaca dobije odgovor.</li>
          <li><b>Za:</b> strpljenje se menja na jednom mestu, i svaki pozivalac može da ima svoje.</li>
          <li><b>Protiv:</b> još jedan podatak koji svi moraju da prenose. Gde se izgubi, greške nema, samo zaštite nema.</li>
          <li><b>Protiv:</b> greška nastaje na dnu, a uzrok je gore. U poruci zato treba da piše koliko je vremena ostavljeno.</li>
          <li><b>Protiv:</b> posao prekinut na pola mora da bude bezbedan za prekid. Kod čitanja jeste, kod upisa tek uz transakciju.</li></ul>`],
        ["Veze sa drugim obrascima", `
          <ul><li><a href="../bulkhead/index.html"><b>Bulkhead</b></a> ograniči koliko poziva čeka spor servis; rok ograniči koliko dugo svaki od njih čeka. Pregrada bez roka zauvek žrtvuje svoja mesta.</li>
          <li><a href="../retry_backoff/index.html"><b>Retry with backoff and jitter</b></a>: pokušaji i pauze moraju da stanu u ostatak. Inače se ponavlja za kupca koji je otišao.</li>
          <li><a href="../circuit_breaker/index.html"><b>Circuit breaker</b></a>: istekli rokovi su greške koje on broji. Odbijanje zato što je ostatak premali <b>nije</b> greška servisa i ne upisuje se.</li>
          <li><a href="../../rust_patterns/flexible_params/index.html"><b>Flexible parameters</b></a>: rok neka ipak ostane obavezan parametar, a ne <code>Option</code>, da ne bi mogao da se preskoči.</li><li><a href="../../rust_patterns/cancellation/index.html"><b>Cooperative cancellation</b></a>: kako jedna petlja stane na pola, i šta vrati od onoga što je do tada urađeno.</li></ul>`],
      ],
    },
  });
})();
