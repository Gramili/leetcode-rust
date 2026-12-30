// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "forward_bits": "/// Svaki kamen pamti kojim se skokovima do njega stiže, i najduži od njih.\npub fn can_cross(stones: Vec<i32>) -> bool {\n    let n = stones.len();\n    // na kamen i se ne stiže skokom dužim od i: po kamenu je dosta n bitova\n    let words = n / 64 + 1;\n    let mut came = vec![0_u64; n * words];\n    let mut longest = vec![0_usize; n];\n    let mut allowed = vec![0_u64; words];\n    // „stiglo se skokom 0“: sledeći sme da bude samo 1\n    came[0] = 1;\n    let mut farthest = 0;\n    for from in 0..n - 1 {\n        // dovde niko nije stigao, a ni preko ovog kamena\n        if from > farthest {\n            return false;\n        }\n        let top = longest[from] + 1;\n        let row = &came[from * words..][..words];\n        // isti, za jedan duži i za jedan kraći: ceo red odjednom\n        for w in 0..=top / 64 {\n            allowed[w] = row[w] | row[w] << 1 | row[w] >> 1;\n            // bit sa ivice prelazi u susednu reč\n            if w > 0 {\n                allowed[w] |= row[w - 1] >> 63;\n            }\n            if w + 1 < words {\n                allowed[w] |= row[w + 1] << 63;\n            }\n        }\n        for to in from + 1..n {\n            let gap = (stones[to] - stones[from]) as usize;\n            if gap > top {\n                break; // i svi dalji kamenovi su predaleko\n            }\n            // dovoljno blizu, ali te dužine možda nema\n            if allowed[gap / 64] >> (gap % 64) & 1 == 1 {\n                came[to * words + gap / 64] |= 1 << (gap % 64);\n                longest[to] = longest[to].max(gap);\n                farthest = farthest.max(to);\n            }\n        }\n        if farthest == n - 1 {\n            return true;\n        }\n    }\n    false\n}\n",
  "memo": "use std::collections::{HashMap, HashSet};\n\n/// Isti par se ispituje samo jednom, pa je posla najviše O(n²).\npub fn can_cross(stones: Vec<i32>) -> bool {\n    fn cross(\n        at: usize,\n        jump: i32,\n        stones: &[i32],\n        index: &HashMap<i32, usize>,\n        tried: &mut HashSet<(usize, i32)>,\n    ) -> bool {\n        if at == stones.len() - 1 {\n            return true;\n        }\n        // par koji je već u skupu ranije nije uspeo\n        if !tried.insert((at, jump)) {\n            return false;\n        }\n        // prvo najduži: tako se pre stiže do kraja, ako put postoji\n        for next in [jump + 1, jump, jump - 1] {\n            if next < 1 {\n                continue; // mora napred\n            }\n            // žaba nikad nije dalje od 1 + 2 + ... + (n - 1), zbir staje\n            let place = stones[at] + next;\n            if index\n                .get(&place)\n                .is_some_and(|&to| cross(to, next, stones, index, tried))\n            {\n                return true;\n            }\n        }\n        false\n    }\n\n    // mesto u reci -> redni broj kamena\n    let index = stones.iter().enumerate().map(|(i, &s)| (s, i)).collect();\n    cross(0, 0, &stones, &index, &mut HashSet::new())\n}\n",
  "plain_recursion": "/// Na velikom broju kamenova bliskih jedan drugom traje predugo.\npub fn can_cross(stones: Vec<i32>) -> bool {\n    /// Može li se do kraja sa kamena `at`, na koji se stiglo skokom `jump`?\n    fn cross(at: usize, jump: i32, stones: &[i32]) -> bool {\n        if at == stones.len() - 1 {\n            return true;\n        }\n        for next in at + 1..stones.len() {\n            // razlika uvek staje u i32, a zbir mesta i skoka ne mora\n            let gap = stones[next] - stones[at];\n            if gap > jump + 1 {\n                break; // svi dalji kamenovi su još dalje\n            }\n            if gap >= jump - 1 && cross(next, gap, stones) {\n                return true;\n            }\n        }\n        false\n    }\n\n    // „stiglo se skokom 0“: sledeći sme da bude samo 1\n    cross(0, 0, &stones)\n}\n",
  "table": "/// Kamenovi se obrađuju redom, a za svaki se gleda odakle se stiže.\npub fn can_cross(stones: Vec<i32>) -> bool {\n    let n = stones.len();\n    // na kamen i se ne stiže skokom dužim od i, pa je n + 1 kolona dosta\n    let mut reached = vec![vec![false; n + 1]; n];\n    reached[0][0] = true;\n    for to in 1..n {\n        for from in (0..to).rev() {\n            let gap = (stones[to] - stones[from]) as usize;\n            // odavde je najduži skok from + 1, a dalje unazad je razmak\n            // sve veći, a dozvoljeni skok sve manji\n            if gap > from + 1 {\n                break;\n            }\n            // prethodni skok je bio za jedan kraći, isti, ili za jedan duži\n            let before = &reached[from][gap - 1..=(gap + 1).min(n)];\n            if before.contains(&true) {\n                reached[to][gap] = true;\n            }\n        }\n    }\n    reached[n - 1].contains(&true)\n}\n"
 },
 "bench": {
  "dense": [
   {
    "n": 10,
    "plain_recursion": 262.7,
    "memo": 3308,
    "table": 400.9,
    "forward_bits": 260.1,
    "sets": 2677.8
   },
   {
    "n": 20,
    "plain_recursion": 33386.8,
    "memo": 12472.9,
    "table": 948.1,
    "forward_bits": 633.9,
    "sets": 10063.1
   },
   {
    "n": 30,
    "plain_recursion": 8141414,
    "memo": 25496.3,
    "table": 1773.4,
    "forward_bits": 923.6,
    "sets": 19422.6
   },
   {
    "n": 40,
    "plain_recursion": 938352465,
    "memo": 36669.8,
    "table": 2790.6,
    "forward_bits": 1225.3,
    "sets": 32106.9
   },
   {
    "n": 100,
    "plain_recursion": null,
    "memo": 163848.3,
    "table": 15594.8,
    "forward_bits": 4206.7,
    "sets": 134629.9
   },
   {
    "n": 500,
    "plain_recursion": null,
    "memo": 2335970.5,
    "table": 299717.8,
    "forward_bits": 50982.7,
    "sets": 1586192
   },
   {
    "n": 2000,
    "plain_recursion": null,
    "memo": 21236077,
    "table": 5059891,
    "forward_bits": 387765.9,
    "sets": 13088866
   }
  ],
  "ramp": [
   {
    "n": 10,
    "plain_recursion": 198,
    "memo": 3163.9,
    "table": 436.9,
    "forward_bits": 253.9,
    "sets": 2634.9
   },
   {
    "n": 20,
    "plain_recursion": 7620.8,
    "memo": 11028.2,
    "table": 958.1,
    "forward_bits": 602.1,
    "sets": 9252.7
   },
   {
    "n": 30,
    "plain_recursion": 1101394.8,
    "memo": 24955,
    "table": 1677,
    "forward_bits": 894.2,
    "sets": 18855.7
   },
   {
    "n": 40,
    "plain_recursion": 75828030,
    "memo": 36507.7,
    "table": 2740.3,
    "forward_bits": 1269.2,
    "sets": 32046.3
   },
   {
    "n": 100,
    "plain_recursion": null,
    "memo": 165295.2,
    "table": 17356.1,
    "forward_bits": 4456.5,
    "sets": 134926.7
   },
   {
    "n": 500,
    "plain_recursion": null,
    "memo": 2293614,
    "table": 302637.9,
    "forward_bits": 57770.1,
    "sets": 1705929
   },
   {
    "n": 2000,
    "plain_recursion": null,
    "memo": 21730181,
    "table": 5094949,
    "forward_bits": 438695.1,
    "sets": 14617268
   }
  ],
  "yes": [
   {
    "n": 10,
    "plain_recursion": 83.1,
    "memo": 889,
    "table": 441.2,
    "forward_bits": 258.6,
    "sets": 3440.5
   },
   {
    "n": 20,
    "plain_recursion": 159.1,
    "memo": 1646,
    "table": 1014,
    "forward_bits": 568.5,
    "sets": 9578.6
   },
   {
    "n": 30,
    "plain_recursion": 214.1,
    "memo": 2915.2,
    "table": 2038.2,
    "forward_bits": 784.7,
    "sets": 14674.1
   },
   {
    "n": 40,
    "plain_recursion": 300.1,
    "memo": 3579.3,
    "table": 3305,
    "forward_bits": 1282.6,
    "sets": 22861.2
   },
   {
    "n": 100,
    "plain_recursion": null,
    "memo": 9392.8,
    "table": 16659.6,
    "forward_bits": 3503.3,
    "sets": 65146.7
   },
   {
    "n": 500,
    "plain_recursion": null,
    "memo": 54872.9,
    "table": 169197.4,
    "forward_bits": 16428.3,
    "sets": 277068.5
   },
   {
    "n": 2000,
    "plain_recursion": null,
    "memo": 230486.7,
    "table": 2518841,
    "forward_bits": 65126,
    "sets": 501950.8
   }
  ],
  "line": [
   {
    "n": 10,
    "plain_recursion": 78.5,
    "memo": 858.9,
    "table": 411.2,
    "forward_bits": 252.7,
    "sets": 3381
   },
   {
    "n": 20,
    "plain_recursion": 140.2,
    "memo": 1321.7,
    "table": 956,
    "forward_bits": 634.2,
    "sets": 10916.4
   },
   {
    "n": 30,
    "plain_recursion": 187.5,
    "memo": 2787.7,
    "table": 1692.7,
    "forward_bits": 891.8,
    "sets": 20833
   },
   {
    "n": 40,
    "plain_recursion": 239,
    "memo": 2790.3,
    "table": 2722,
    "forward_bits": 1127,
    "sets": 33849.5
   },
   {
    "n": 100,
    "plain_recursion": 532.6,
    "memo": 5265.3,
    "table": 17182,
    "forward_bits": 4279.2,
    "sets": 139474.9
   },
   {
    "n": 500,
    "plain_recursion": 2404.7,
    "memo": 29234.8,
    "table": 299455.9,
    "forward_bits": 43880,
    "sets": 1614860
   },
   {
    "n": 2000,
    "plain_recursion": 10596.4,
    "memo": 65184.9,
    "table": 5054164,
    "forward_bits": 377918.6,
    "sets": 13330296
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Depth-first search",
     "pretraga-u-dubinu.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "HashMap",
     "hashmap.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Matrix",
     "matrica.html"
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
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
