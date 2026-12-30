// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "corners": "/// Vreme O(n log n), dodatna memorija O(n).\npub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {\n    // Teme kao jedan broj: x u gornjoj polovini, y se doda. Dva različita\n    // temena daju različite brojeve i kad su koordinate negativne.\n    let point = |x: i32, y: i32| (i64::from(x) << 32) + i64::from(y);\n\n    // Najmanji pravougaonik koji obuhvata sve: levo, dole, desno, gore.\n    let (mut l, mut b) = (i32::MAX, i32::MAX);\n    let (mut r, mut t) = (i32::MIN, i32::MIN);\n    let mut total = 0;\n    let mut corners = Vec::with_capacity(4 * rectangles.len());\n    for tile in &rectangles {\n        let (x1, y1, x2, y2) = (tile[0], tile[1], tile[2], tile[3]);\n        (l, b) = (l.min(x1), b.min(y1));\n        (r, t) = (r.max(x2), t.max(y2));\n        // Jedna površina ume da bude 4 · 10^10, a i32 staje do 2 · 10^9.\n        total += i64::from(x2 - x1) * i64::from(y2 - y1);\n        corners.extend([point(x1, y1), point(x1, y2)]);\n        corners.extend([point(x2, y1), point(x2, y2)]);\n    }\n    if total != i64::from(r - l) * i64::from(t - b) {\n        return false;\n    }\n\n    // Posle uređivanja ista temena stoje jedno do drugog.\n    corners.sort_unstable();\n    let odd = corners\n        .chunk_by(|p, q| p == q)\n        .filter(|same| same.len() % 2 == 1)\n        .map(|same| same[0]);\n    // Neparna moraju da budu baš četiri spoljna ugla, istim redom.\n    odd.eq([point(l, b), point(l, t), point(r, b), point(r, t)])\n}\n",
  "every_pair": "/// Vreme O(n²), dodatna memorija O(1).\npub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {\n    // Najmanji pravougaonik koji obuhvata sve: [levo, dole, desno, gore].\n    let mut outer = [i32::MAX, i32::MAX, i32::MIN, i32::MIN];\n    let mut total = 0;\n    for r in &rectangles {\n        outer = [\n            outer[0].min(r[0]),\n            outer[1].min(r[1]),\n            outer[2].max(r[2]),\n            outer[3].max(r[3]),\n        ];\n        // Jedna površina ume da bude 4 · 10^10, a i32 staje do 2 · 10^9.\n        total += i64::from(r[2] - r[0]) * i64::from(r[3] - r[1]);\n    }\n    let (width, height) = (outer[2] - outer[0], outer[3] - outer[1]);\n    let whole = i64::from(width) * i64::from(height);\n    if total != whole {\n        return false;\n    }\n    let overlap = |a: &[i32], b: &[i32]| {\n        // Zajednički deo mora da postoji na obe ose. Stroga nejednakost:\n        // zajednička ivica nije preklapanje.\n        a[0].max(b[0]) < a[2].min(b[2]) && a[1].max(b[1]) < a[3].min(b[3])\n    };\n    let mut pairs = rectangles.iter().enumerate();\n    pairs.all(|(i, a)| !rectangles[..i].iter().any(|b| overlap(a, b)))\n}\n",
  "sweep_line": "use std::collections::BTreeMap;\n\n/// Vreme O(n log n), dodatna memorija O(n).\npub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {\n    // Svaki pravougaonik ima dva događaja: (x, otvara li se, dole, gore).\n    // Pošto je false < true, na istom x zatvaranja dolaze pre otvaranja.\n    let mut events = Vec::with_capacity(2 * rectangles.len());\n    let (mut low, mut high) = (i32::MAX, i32::MIN);\n    for r in &rectangles {\n        events.push((r[0], true, r[1], r[3]));\n        events.push((r[2], false, r[1], r[3]));\n        (low, high) = (low.min(r[1]), high.max(r[3]));\n    }\n    events.sort_unstable();\n    let end = events.last().map_or(0, |e| e.0);\n\n    // Odsečci koje linija upravo seče: početak -> kraj, bez preklapanja.\n    let mut open: BTreeMap<i32, i32> = BTreeMap::new();\n    let mut covered = 0;\n    for stop in events.chunk_by(|a, b| a.0 == b.0) {\n        for &(_, starts, y1, y2) in stop {\n            if !starts {\n                open.remove(&y1);\n                covered -= y2 - y1;\n                continue;\n            }\n            // Prvi odsečak koji počinje ispod y2 je jedini mogući sused:\n            // ako se završava iznad y1, preklapaju se.\n            let below = open.range(..y2).next_back();\n            if below.is_some_and(|(_, &top)| top > y1) {\n                return false;\n            }\n            open.insert(y1, y2);\n            covered += y2 - y1;\n        }\n        // Desno od ove linije mora da bude pokrivena cela visina, osim\n        // na desnoj ivici, gde se sve zatvara.\n        if stop[0].0 != end && covered != high - low {\n            return false;\n        }\n    }\n    true\n}\n"
 },
 "bench": {
  "cuts": [
   {
    "n": 4,
    "every_pair": 110,
    "sweep_line": 361.3,
    "corners": 199.2,
    "corner_set": 810.4,
    "radix": 5593.2
   },
   {
    "n": 20,
    "every_pair": 1207.3,
    "sweep_line": 3010.7,
    "corners": 1180,
    "corner_set": 3880,
    "radix": 6462.1
   },
   {
    "n": 100,
    "every_pair": 18822.9,
    "sweep_line": 20486.9,
    "corners": 7269.1,
    "corner_set": 22477.3,
    "radix": 11591.3
   },
   {
    "n": 1024,
    "every_pair": 1213292.8,
    "sweep_line": 259734.7,
    "corners": 85361.2,
    "corner_set": 193171.5,
    "radix": 80837.3
   },
   {
    "n": 10000,
    "every_pair": 106117970,
    "sweep_line": 2794526.5,
    "corners": 1040531.5,
    "corner_set": 1912672.7,
    "radix": 1091094
   },
   {
    "n": 20000,
    "every_pair": 444892537,
    "sweep_line": 5715669,
    "corners": 2204047,
    "corner_set": 4136845,
    "radix": 2173633
   }
  ],
  "grid": [
   {
    "n": 4,
    "every_pair": 96.6,
    "sweep_line": 362.8,
    "corners": 189.1,
    "corner_set": 869.5,
    "radix": 5638.8
   },
   {
    "n": 20,
    "every_pair": 1071.3,
    "sweep_line": 2817.8,
    "corners": 1159.7,
    "corner_set": 4184.3,
    "radix": 6779.1
   },
   {
    "n": 100,
    "every_pair": 14731.1,
    "sweep_line": 17492.5,
    "corners": 7439.2,
    "corner_set": 19335.5,
    "radix": 12762.9
   },
   {
    "n": 1024,
    "every_pair": 980205.1,
    "sweep_line": 219562.4,
    "corners": 85115.5,
    "corner_set": 201565,
    "radix": 81912
   },
   {
    "n": 10000,
    "every_pair": 101546805,
    "sweep_line": 2411989.5,
    "corners": 1108221.8,
    "corner_set": 1829751.7,
    "radix": 1125908.2
   },
   {
    "n": 20000,
    "every_pair": 415844815,
    "sweep_line": 4945916,
    "corners": 2135501.5,
    "corner_set": 4100180,
    "radix": 2187461
   }
  ],
  "strips": [
   {
    "n": 4,
    "every_pair": 94.4,
    "sweep_line": 382.1,
    "corners": 180,
    "corner_set": 863.5,
    "radix": 5613.2
   },
   {
    "n": 20,
    "every_pair": 820.1,
    "sweep_line": 2713.1,
    "corners": 1187.9,
    "corner_set": 4083.8,
    "radix": 7354.5
   },
   {
    "n": 100,
    "every_pair": 16386.5,
    "sweep_line": 19685.4,
    "corners": 8558.5,
    "corner_set": 22678.1,
    "radix": 14092.8
   },
   {
    "n": 1024,
    "every_pair": 1535672.1,
    "sweep_line": 280255.4,
    "corners": 100720.1,
    "corner_set": 222608.1,
    "radix": 104769.2
   },
   {
    "n": 10000,
    "every_pair": 154025054,
    "sweep_line": 3176435,
    "corners": 1191276.5,
    "corner_set": 2231319.5,
    "radix": 1228587.8
   },
   {
    "n": 20000,
    "every_pair": 526726774,
    "sweep_line": 5653793,
    "corners": 2151390,
    "corner_set": 4262134,
    "radix": 2245915.5
   }
  ],
  "cancel": [
   {
    "n": 4,
    "every_pair": 97.7,
    "sweep_line": 178.2,
    "corners": 160.7,
    "corner_set": 786,
    "radix": 5572.2
   },
   {
    "n": 20,
    "every_pair": 755.3,
    "sweep_line": 2152.2,
    "corners": 1079.6,
    "corner_set": 3695,
    "radix": 6851.9
   },
   {
    "n": 100,
    "every_pair": 9301,
    "sweep_line": 12951.1,
    "corners": 8130.2,
    "corner_set": 20976.1,
    "radix": 13538.8
   },
   {
    "n": 1024,
    "every_pair": 620711,
    "sweep_line": 150301.4,
    "corners": 95171.9,
    "corner_set": 213540.8,
    "radix": 86225.2
   },
   {
    "n": 10000,
    "every_pair": 40265426.5,
    "sweep_line": 1633414,
    "corners": 1133974.5,
    "corner_set": 2143637.5,
    "radix": 1187173.5
   },
   {
    "n": 20000,
    "every_pair": 143632694,
    "sweep_line": 3309336,
    "corners": 2339602.5,
    "corner_set": 4346917,
    "radix": 2365023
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
     "Intervals",
     "intervali.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Parity",
     "parnost.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "Sweep line",
     "pokretna-linija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BTreeMap",
     "btreemap.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "chunk_by",
     "chunk-by.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
