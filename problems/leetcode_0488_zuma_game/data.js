// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bounded_search": "use std::collections::HashSet;\n\n/// Najmanje kuglica iz ruke kojima se tabla isprazni, ili -1.\npub fn find_min_step(board: String, hand: String) -> i32 {\n    /// Najviše kuglica u redu: 16 sa table i 5 iz ruke, dakle 63 bita.\n    const MOST: usize = 21;\n\n    /// Više nego što ruka ikad ima: grupa ne može da se dopuni.\n    const NEVER: u32 = 99;\n\n    /// Boja kao broj od 1 do 5. Nula znači da kuglice nema.\n    fn color(ball: u8) -> u32 {\n        match ball {\n            b'R' => 1,\n            b'Y' => 2,\n            b'B' => 3,\n            b'G' => 4,\n            _ => 5,\n        }\n    }\n\n    /// Ubaci kuglicu na bit `at`, pa ukloni sve što zbog toga nestaje.\n    fn shoot(row: u64, mut at: u32, ball: u32) -> u64 {\n        let below = |bit: u32| (1_u64 << bit) - 1;\n        let raised = (row >> at) << (at + 3); // mesto za novu kuglicu\n        let mut row = raised | u64::from(ball) << at | row & below(at);\n        loop {\n            let color = row >> at & 7;\n            let (mut from, mut to) = (at, at + 3);\n            while from > 0 && row >> (from - 3) & 7 == color {\n                from -= 3;\n            }\n            while row >> to & 7 == color {\n                to += 3;\n            }\n            if to - from < 9 {\n                return row; // manje od tri iste: lanac se završava\n            }\n            row = (row >> to) << from | row & below(from);\n            if from == 0 {\n                return row; // na ivici nema šta da se spoji\n            }\n            at = from - 3;\n        }\n    }\n\n    /// Koliko kuglica nedostaje i kad bi grupe smele da čekaju. Pravo\n    /// igranje nikad ne prođe sa manje.\n    fn missing(mut row: u64, hand: u32) -> u32 {\n        // deonice: boja i koliko istih stoji zajedno (jedna ili dve)\n        let mut runs = [(0, 0); MOST];\n        let mut n = 0;\n        while row != 0 {\n            let ball = row & 7;\n            if n > 0 && runs[n - 1].0 == ball {\n                runs[n - 1].1 += 1;\n            } else {\n                runs[n] = (ball, 1);\n                n += 1;\n            }\n            row >>= 3;\n        }\n        // cost[l][r][k]: deonice l..r, a uz deonicu l je već k istih\n        let mut cost = [[[0; 3]; MOST + 1]; MOST + 1];\n        for l in (0..n).rev() {\n            let (ball, size) = runs[l];\n            let have = hand >> (3 * ball) & 7;\n            for r in l + 1..=n {\n                for k in 0..3 {\n                    let group = (k + size).min(3);\n                    // grupa se zatvara: dopuni je do tri, ako ima čime\n                    let short = 3 - group as u32;\n                    let mut best = if short <= have {\n                        short + cost[l + 1][r][0]\n                    } else {\n                        NEVER\n                    };\n                    // ili čeka sledeću istu, a između se prvo očisti\n                    for m in l + 2..r {\n                        if runs[m].0 == ball {\n                            let between = cost[l + 1][m][0];\n                            best = best.min(between + cost[m][r][group.min(2)]);\n                        }\n                    }\n                    cost[l][r][k] = best;\n                }\n            }\n        }\n        cost[0][n][0]\n    }\n\n    /// Stanja (tabla, ruka) iz kojih se u ovom krugu ne stiže do cilja.\n    type Failed = HashSet<(u64, u32)>;\n\n    /// Može li `row` da se isprazni sa najviše `left` kuglica iz `hand`.\n    fn clears(row: u64, hand: u32, left: u32, failed: &mut Failed) -> bool {\n        if row == 0 {\n            return true;\n        }\n        if left == 0 || failed.contains(&(row, hand)) {\n            return false;\n        }\n        if missing(row, hand) <= left {\n            let mut at = 0;\n            loop {\n                // poslednje mesto je iza table, gde su svi bitovi nula\n                let here = (row >> at & 7) as u32;\n                let before = if at == 0 {\n                    0\n                } else {\n                    (row >> (at - 3) & 7) as u32\n                };\n                for ball in 1..=5 {\n                    // uz istu boju je svejedno gde: samo početak deonice\n                    if hand >> (3 * ball) & 7 == 0 || ball == before {\n                        continue;\n                    }\n                    let rest = hand - (1 << (3 * ball));\n                    let after = shoot(row, at, ball);\n                    if clears(after, rest, left - 1, failed) {\n                        return true;\n                    }\n                }\n                if here == 0 {\n                    break;\n                }\n                at += 3;\n            }\n        }\n        failed.insert((row, hand));\n        false\n    }\n\n    let row = board\n        .bytes()\n        .fold(0, |row, b| row << 3 | u64::from(color(b)));\n    let most = hand.len() as u32;\n    let hand = hand.bytes().fold(0, |hand, b| hand + (1 << (3 * color(b))));\n    // Prvo jednom kuglicom, pa sa dve...: prvi uspeh je najmanji broj.\n    let mut failed = Failed::new();\n    for used in missing(row, hand).max(1)..=most {\n        failed.clear(); // neuspeh važi samo za isti broj kuglica\n        if clears(row, hand, used, &mut failed) {\n            return used as i32;\n        }\n    }\n    -1\n}\n",
  "breadth_first": "use std::collections::HashSet;\n\n/// Najmanje kuglica iz ruke kojima se tabla isprazni, ili -1.\npub fn find_min_step(board: String, hand: String) -> i32 {\n    /// Ubaci kuglicu na mesto `at`, pa ukloni sve što zbog toga nestaje.\n    fn shoot(board: &[u8], at: usize, ball: u8) -> Vec<u8> {\n        let mut row = board.to_vec();\n        row.insert(at, ball);\n        let mut at = at;\n        // `at` je uvek u deonici koja se jedina upravo promenila\n        while at < row.len() {\n            let color = row[at];\n            let (mut from, mut to) = (at, at + 1);\n            while from > 0 && row[from - 1] == color {\n                from -= 1;\n            }\n            while to < row.len() && row[to] == color {\n                to += 1;\n            }\n            if to - from < 3 {\n                break; // premalo istih: ovde se lanac završava\n            }\n            row.drain(from..to);\n            // spoj leve i desne strane; na samom početku nema šta da se spoji\n            if from == 0 {\n                break;\n            }\n            at = from - 1;\n        }\n        row\n    }\n\n    // Redosled u ruci nije važan, pa se ruka drži uređena.\n    let mut hand = hand.into_bytes();\n    hand.sort_unstable();\n    let start = (board.into_bytes(), hand);\n    let mut seen = HashSet::from([start.clone()]);\n    let mut level = vec![start];\n    let mut used = 0;\n    while !level.is_empty() {\n        used += 1;\n        let mut next = Vec::new();\n        for (row, hand) in &level {\n            for k in 0..hand.len() {\n                if k > 0 && hand[k] == hand[k - 1] {\n                    continue; // ista boja je već isprobana\n                }\n                let mut rest = hand.clone();\n                let ball = rest.remove(k);\n                for at in 0..=row.len() {\n                    let after = shoot(row, at, ball);\n                    if after.is_empty() {\n                        return used; // prvi put na cilju: manje ne može\n                    }\n                    if rest.is_empty() {\n                        continue; // nema više čime da se igra\n                    }\n                    let state = (after, rest.clone());\n                    if !seen.contains(&state) {\n                        seen.insert(state.clone());\n                        next.push(state);\n                    }\n                }\n            }\n        }\n        level = next;\n    }\n    -1\n}\n",
  "pruned_breadth_first": "use std::collections::HashSet;\n\n/// Najmanje kuglica iz ruke kojima se tabla isprazni, ili -1.\npub fn find_min_step(board: String, hand: String) -> i32 {\n    /// Ubaci kuglicu na mesto `at`, pa ukloni sve što zbog toga nestaje.\n    fn shoot(board: &[u8], at: usize, ball: u8) -> Vec<u8> {\n        let mut row = board.to_vec();\n        row.insert(at, ball);\n        let mut at = at;\n        // `at` je uvek u deonici koja se jedina upravo promenila\n        while at < row.len() {\n            let color = row[at];\n            let (mut from, mut to) = (at, at + 1);\n            while from > 0 && row[from - 1] == color {\n                from -= 1;\n            }\n            while to < row.len() && row[to] == color {\n                to += 1;\n            }\n            if to - from < 3 {\n                break; // premalo istih: ovde se lanac završava\n            }\n            row.drain(from..to);\n            // spoj leve i desne strane; na samom početku nema šta da se spoji\n            if from == 0 {\n                break;\n            }\n            at = from - 1;\n        }\n        row\n    }\n\n    /// Vredi li probati ovo mesto. Treći uslov nije dokazan, nego proveren.\n    fn worth(row: &[u8], at: usize, ball: u8) -> bool {\n        let left = at.checked_sub(1).map(|i| row[i]);\n        let right = row.get(at).copied();\n        if left == Some(ball) {\n            return false; // isto bi se dobilo i na početku te deonice\n        }\n        // na početku svoje deonice, ili kao pregrada usred tuđeg para\n        right == Some(ball) || left.is_some() && left == right\n    }\n\n    // Redosled u ruci nije važan, pa se ruka drži uređena.\n    let mut hand = hand.into_bytes();\n    hand.sort_unstable();\n    let start = (board.into_bytes(), hand);\n    let mut seen = HashSet::from([start.clone()]);\n    let mut level = vec![start];\n    let mut used = 0;\n    while !level.is_empty() {\n        used += 1;\n        let mut next = Vec::new();\n        for (row, hand) in &level {\n            for k in 0..hand.len() {\n                if k > 0 && hand[k] == hand[k - 1] {\n                    continue; // ista boja je već isprobana\n                }\n                let mut rest = hand.clone();\n                let ball = rest.remove(k);\n                for at in 0..=row.len() {\n                    if !worth(row, at, ball) {\n                        continue;\n                    }\n                    let after = shoot(row, at, ball);\n                    if after.is_empty() {\n                        return used; // prvi put na cilju: manje ne može\n                    }\n                    if rest.is_empty() {\n                        continue; // nema više čime da se igra\n                    }\n                    let state = (after, rest.clone());\n                    if !seen.contains(&state) {\n                        seen.insert(state.clone());\n                        next.push(state);\n                    }\n                }\n            }\n        }\n        level = next;\n    }\n    -1\n}\n"
 },
 "bench": {
  "solvable": [
   {
    "n": 4,
    "breadth_first": 133174.2,
    "pruned_breadth_first": 15877.5,
    "bounded_search": 1224.4
   },
   {
    "n": 8,
    "breadth_first": 356011.5,
    "pruned_breadth_first": 82712,
    "bounded_search": 3640.2
   },
   {
    "n": 12,
    "breadth_first": 2282649.8,
    "pruned_breadth_first": 448734.4,
    "bounded_search": 10730.9
   },
   {
    "n": 16,
    "breadth_first": 9392526.1,
    "pruned_breadth_first": 1546463,
    "bounded_search": 36022.7
   }
  ],
  "pairs": [
   {
    "n": 4,
    "breadth_first": 406613.4,
    "pruned_breadth_first": 38740.9,
    "bounded_search": 226.2
   },
   {
    "n": 8,
    "breadth_first": 2235448.1,
    "pruned_breadth_first": 336325.9,
    "bounded_search": 61891.6
   },
   {
    "n": 12,
    "breadth_first": 11478084.8,
    "pruned_breadth_first": 1684174.4,
    "bounded_search": 570374.4
   },
   {
    "n": 16,
    "breadth_first": 22164068.8,
    "pruned_breadth_first": 2733156.4,
    "bounded_search": 1009052.1
   }
  ],
  "mixed": [
   {
    "n": 4,
    "breadth_first": 3445406.2,
    "pruned_breadth_first": 61169.2,
    "bounded_search": 276.5
   },
   {
    "n": 8,
    "breadth_first": 18274328.1,
    "pruned_breadth_first": 235938.4,
    "bounded_search": 514.6
   },
   {
    "n": 12,
    "breadth_first": 116095964.1,
    "pruned_breadth_first": 1044992.4,
    "bounded_search": 1205.8
   },
   {
    "n": 16,
    "breadth_first": 271317111.6,
    "pruned_breadth_first": 1524778.4,
    "bounded_search": 2443.1
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Graph",
     "graf.html"
    ],
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Iterative deepening",
     "iterativno-produbljivanje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "String",
     "string.html"
    ],
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "get",
     "get.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Vec::drain",
     "drain.html"
    ]
   ]
  ]
 ]
};
