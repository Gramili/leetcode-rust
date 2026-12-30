// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_side": "pub fn is_convex(points: Vec<Vec<i32>>) -> bool {\n    let n = points.len();\n    for i in 0..n {\n        // Stranica od temena i do sledećeg; posle poslednjeg ide prvo.\n        let (a, b) = (&points[i], &points[(i + 1) % n]);\n        let (dx, dy) = (b[0] - a[0], b[1] - a[1]);\n        let (mut left, mut right) = (false, false);\n        for p in &points {\n            // Znak proizvoda kaže sa koje je strane prave tačka p.\n            let side = dx * (p[1] - a[1]) - dy * (p[0] - a[0]);\n            left |= side > 0;\n            right |= side < 0;\n        }\n        // Temena sa obe strane: prava seče poligon.\n        if left && right {\n            return false;\n        }\n    }\n    true\n}\n",
  "hull": "pub fn is_convex(points: Vec<Vec<i32>>) -> bool {\n    type Point = (i32, i32);\n    /// Jedna polovina omotača: tačke stižu redom, a one posle kojih bi se\n    /// skrenulo udesno se izbace.\n    fn half(points: impl Iterator<Item = Point>) -> usize {\n        let mut chain: Vec<Point> = Vec::new();\n        for p in points {\n            while let [.., a, b] = chain[..] {\n                let (dx, dy) = (b.0 - a.0, b.1 - a.1);\n                // Strogo manje: tačka na samoj stranici ostaje.\n                if dx * (p.1 - b.1) - dy * (p.0 - b.0) < 0 {\n                    chain.pop();\n                } else {\n                    break;\n                }\n            }\n            chain.push(p);\n        }\n        chain.len()\n    }\n    let mut sorted: Vec<_> = points.iter().map(|p| (p[0], p[1])).collect();\n    // Sleva udesno, a na istom x odozdo nagore.\n    sorted.sort_unstable();\n    let lower = half(sorted.iter().copied());\n    let upper = half(sorted.iter().rev().copied());\n    // Krajnje levo i krajnje desno teme su u obe polovine.\n    lower + upper - 2 == points.len()\n}\n",
  "turns": "pub fn is_convex(points: Vec<Vec<i32>>) -> bool {\n    // Pretposlednje i poslednje teme prethode prvom: krug je zatvoren od\n    // početka, bez ostatka pri deljenju u petlji.\n    let [.., a, b] = &points[..] else { return true };\n    let (mut a, mut b) = (a, b);\n    let (mut left, mut right) = (false, false);\n    for c in &points {\n        // Vektori dve uzastopne stranice, a → b i b → c.\n        let (x1, y1) = (b[0] - a[0], b[1] - a[1]);\n        let (x2, y2) = (c[0] - b[0], c[1] - b[1]);\n        let turn = x1 * y2 - y1 * x2;\n        // Nula znači pravo, i ne menja ništa.\n        left |= turn > 0;\n        right |= turn < 0;\n        if left && right {\n            return false;\n        }\n        (a, b) = (b, c);\n    }\n    true\n}\n"
 },
 "bench": {
  "convex": [
   {
    "n": 3,
    "every_side": 50.1,
    "hull": 140.1,
    "turns": 34.5
   },
   {
    "n": 10,
    "every_side": 282.1,
    "hull": 344,
    "turns": 85.5
   },
   {
    "n": 30,
    "every_side": 2044.4,
    "hull": 1168.1,
    "turns": 236.3
   },
   {
    "n": 100,
    "every_side": 21364.3,
    "hull": 4062.3,
    "turns": 743.1
   },
   {
    "n": 1000,
    "every_side": 2121352.4,
    "hull": 37670.5,
    "turns": 7135.8
   },
   {
    "n": 10000,
    "every_side": 235912791,
    "hull": 421774,
    "turns": 71490.9
   }
  ],
  "last": [
   {
    "n": 3,
    "every_side": 50.2,
    "hull": 137.8,
    "turns": 34.6
   },
   {
    "n": 10,
    "every_side": 235.4,
    "hull": 347.8,
    "turns": 84.6
   },
   {
    "n": 30,
    "every_side": 1918.7,
    "hull": 1118.3,
    "turns": 234.9
   },
   {
    "n": 100,
    "every_side": 20995.6,
    "hull": 3603,
    "turns": 732.1
   },
   {
    "n": 1000,
    "every_side": 2134921.9,
    "hull": 37159.2,
    "turns": 7046.4
   },
   {
    "n": 10000,
    "every_side": 237910432,
    "hull": 428053.8,
    "turns": 71512.9
   }
  ],
  "first": [
   {
    "n": 3,
    "every_side": 51,
    "hull": 138.6,
    "turns": 34.3
   },
   {
    "n": 10,
    "every_side": 69.9,
    "hull": 356.9,
    "turns": 60.2
   },
   {
    "n": 30,
    "every_side": 188.4,
    "hull": 1130.6,
    "turns": 139.6
   },
   {
    "n": 100,
    "every_side": 598.6,
    "hull": 3615.4,
    "turns": 375.2
   },
   {
    "n": 1000,
    "every_side": 5740,
    "hull": 37072.4,
    "turns": 3423.3
   },
   {
    "n": 10000,
    "every_side": 57317.8,
    "hull": 423182.5,
    "turns": 34071.9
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
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Convex hull",
     "konveksni-omotac.html"
    ],
    [
     "Cross product",
     "vektorski-proizvod.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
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
     "let else",
     "let-else.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "Slice patterns",
     "sabloni-isecaka.html"
    ],
    [
     "while let",
     "while-let.html"
    ]
   ]
  ]
 ]
};
