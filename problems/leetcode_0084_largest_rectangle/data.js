// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {\n    let mut best = 0;\n\n    // Levi kraj pravougaonika.\n    for from in 0..heights.len() {\n        // Visinu određuje najniži stub između krajeva. Dok je samo jedan\n        // stub unutra, to je on.\n        let mut lowest = heights[from];\n\n        // Desni kraj ide udesno, a najniži se usput samo dopunjava, pa za\n        // svaki novi kraj treba jedno poređenje, a ne ceo prolaz.\n        for (width, &h) in (1..).zip(&heights[from..]) {\n            lowest = lowest.min(h);\n            best = best.max(lowest * width);\n        }\n    }\n    best\n}\n",
  "divide_conquer": "pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {\n    // Vraća najveću površinu unutar datog isečka.\n    fn solve(heights: &[i32]) -> i32 {\n        // Prazan isečak nema pravougaonika i tu se rekurzija završava.\n        if heights.is_empty() {\n            return 0;\n        }\n\n        // Pravougaonik kreće od srednjeg stuba i zauzima mesta from..to.\n        let middle = heights.len() / 2;\n        let (mut from, mut to) = (middle, middle + 1);\n        let mut lowest = heights[middle];\n        let mut best = lowest;\n\n        // Širi se po jedan stub, dok ne zauzme ceo isečak.\n        while from > 0 || to < heights.len() {\n            // Uzima se viši od dva suseda, jer on manje spušta visinu.\n            // Na ivici isečka ostaje samo jedna strana.\n            let go_left = match (heights[..from].last(), heights.get(to)) {\n                (Some(left), Some(right)) => left > right,\n                (left, _) => left.is_some(),\n            };\n            let added = if go_left {\n                from -= 1;\n                heights[from]\n            } else {\n                to += 1;\n                heights[to - 1]\n            };\n            lowest = lowest.min(added);\n            best = best.max(lowest * (to - from) as i32);\n        }\n\n        // Ostali pravougaonici ne sadrže srednji stub, pa su celi sa jedne\n        // strane. Svaka strana je isti takav, upola manji zadatak.\n        let left = solve(&heights[..middle]);\n        let right = solve(&heights[middle + 1..]);\n        best.max(left).max(right)\n    }\n\n    solve(&heights)\n}\n",
  "nearest_smaller": "pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {\n    let n = heights.len();\n\n    // left[i] je prvo mesto do kog se pravougaonik visine heights[i] može\n    // proširiti ulevo. Odmah ispred njega je niži stub, ili početak niza.\n    let mut left = vec![0; n];\n    for i in 0..n {\n        let mut from = i;\n        // Ako sused nije niži, nisu ni svi koje je on već prešao. Zato se\n        // ne ide stub po stub, nego skokom na njegov levi kraj.\n        while from > 0 && heights[from - 1] >= heights[i] {\n            from = left[from - 1];\n        }\n        left[i] = from;\n    }\n\n    // right[i] je prvo mesto desno na kom stoji niži stub, ili kraj niza.\n    let mut right = vec![n; n];\n    let mut best = 0;\n    for i in (0..n).rev() {\n        let mut to = i + 1;\n        // Isto u ogledalu: skače se preko onoga što je sused već prešao.\n        while to < n && heights[to] >= heights[i] {\n            to = right[to];\n        }\n        right[i] = to;\n\n        // Oba kraja su poznata, pa je poznata i najveća širina za visinu\n        // ovog stuba.\n        best = best.max(heights[i] * (to - left[i]) as i32);\n    }\n    best\n}\n",
  "one_pass": "pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {\n    // Pravougaonici koji još mogu da rastu: od kog mesta počinju i koliko\n    // su visoki. Visine od dna ka vrhu steka nikad ne opadaju.\n    // Mesta treba najviše za sve stubove i onaj zamišljeni na kraju.\n    let mut open: Vec<(usize, i32)> = Vec::with_capacity(heights.len() + 1);\n    let mut best = 0;\n\n    // Na kraj se doda zamišljen stub visine 0. Niži je od svakog pravog,\n    // pa zatvara sve što je ostalo, i posle petlje nema šta da se dovrši.\n    for (i, h) in heights.into_iter().chain([0]).enumerate() {\n        // Ako ništa nije zatvoreno, novi pravougaonik počinje ovde.\n        let mut start = i;\n\n        while let Some(&(from, height)) = open.last() {\n            // Vrh je najviši. Ako on staje pod novi stub, staju i svi\n            // ispod njega.\n            if height <= h {\n                break;\n            }\n            open.pop();\n\n            // Viši od novog stuba ne može dalje: ide od from do i, bez i.\n            best = best.max(height * (i - from) as i32);\n\n            // Svuda gde je bio viši, novi stub staje, pa počinje ranije.\n            start = from;\n        }\n        open.push((start, h));\n    }\n    best\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 99,
    "divide_conquer": 127.9,
    "nearest_smaller": 194.7,
    "one_pass": 116.7
   },
   {
    "n": 30,
    "brute_force": 683.2,
    "divide_conquer": 521.4,
    "nearest_smaller": 503.5,
    "one_pass": 277
   },
   {
    "n": 100,
    "brute_force": 7563.4,
    "divide_conquer": 2226.1,
    "nearest_smaller": 1577,
    "one_pass": 872.4
   },
   {
    "n": 300,
    "brute_force": 66679.6,
    "divide_conquer": 7824.5,
    "nearest_smaller": 4510,
    "one_pass": 2433.6
   },
   {
    "n": 1000,
    "brute_force": 735742.3,
    "divide_conquer": 29861.5,
    "nearest_smaller": 14575.4,
    "one_pass": 7886.3
   },
   {
    "n": 10000,
    "brute_force": 73583532.3,
    "divide_conquer": 377525,
    "nearest_smaller": 148070.3,
    "one_pass": 78031.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 4540697,
    "nearest_smaller": 1876730.7,
    "one_pass": 779681.7
   }
  ],
  "hill": [
   {
    "n": 10,
    "brute_force": 99.4,
    "divide_conquer": 120.2,
    "nearest_smaller": 125.1,
    "one_pass": 86
   },
   {
    "n": 30,
    "brute_force": 680,
    "divide_conquer": 469.8,
    "nearest_smaller": 492.9,
    "one_pass": 264.3
   },
   {
    "n": 100,
    "brute_force": 7537.7,
    "divide_conquer": 2146.2,
    "nearest_smaller": 1582.9,
    "one_pass": 902.2
   },
   {
    "n": 300,
    "brute_force": 66678.4,
    "divide_conquer": 7848.7,
    "nearest_smaller": 4499.4,
    "one_pass": 2455.1
   },
   {
    "n": 1000,
    "brute_force": 735800.5,
    "divide_conquer": 29981.9,
    "nearest_smaller": 14479,
    "one_pass": 7899.8
   },
   {
    "n": 10000,
    "brute_force": 73522400.7,
    "divide_conquer": 377594.9,
    "nearest_smaller": 145309.4,
    "one_pass": 78301.1
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 4538671.3,
    "nearest_smaller": 1467364,
    "one_pass": 780089.3
   }
  ],
  "low": [
   {
    "n": 10,
    "brute_force": 99.5,
    "divide_conquer": 121.8,
    "nearest_smaller": 182.3,
    "one_pass": 110.1
   },
   {
    "n": 30,
    "brute_force": 679.8,
    "divide_conquer": 468.9,
    "nearest_smaller": 489.2,
    "one_pass": 251
   },
   {
    "n": 100,
    "brute_force": 7540.3,
    "divide_conquer": 1994.2,
    "nearest_smaller": 1419.4,
    "one_pass": 780.8
   },
   {
    "n": 300,
    "brute_force": 66688.5,
    "divide_conquer": 7096.3,
    "nearest_smaller": 4125.8,
    "one_pass": 2164.5
   },
   {
    "n": 1000,
    "brute_force": 735858.7,
    "divide_conquer": 27366,
    "nearest_smaller": 13459.6,
    "one_pass": 6903.8
   },
   {
    "n": 10000,
    "brute_force": 73568377.7,
    "divide_conquer": 347648.4,
    "nearest_smaller": 134370.4,
    "one_pass": 68076.8
   },
   {
    "n": 100000,
    "brute_force": null,
    "divide_conquer": 4234341.3,
    "nearest_smaller": 1363305.7,
    "one_pass": 681233.7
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
     "Histogram",
     "histogram.html"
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
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Nearest smaller element",
     "najblizi-manji.html"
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
     "Stack",
     "stek.html"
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
     "chain",
     "chain.html"
    ],
    [
     "enumerate",
     "enumerate.html"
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
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
