// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "divide_conquer": "pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {\n    /// Rupe u [lo, hi], ako su u tom opsegu tačno brojevi iz `part`.\n    fn walk(part: &[i32], lo: i64, hi: i64, out: &mut Vec<Vec<i32>>) {\n        // Prazan opseg: levo ili desno od srednjeg nije ostalo ništa.\n        if lo > hi {\n            return;\n        }\n        // Nijednog broja: ceo opseg je jedna rupa.\n        if part.is_empty() {\n            out.push(vec![lo as i32, hi as i32]);\n            return;\n        }\n        // Brojevi su različiti i unutar opsega. Ako ih ima koliko i\n        // vrednosti, svaka je tu, i deo ne treba ni gledati.\n        if part.len() as i64 == hi - lo + 1 {\n            return;\n        }\n        // Srednji broj postoji, pa rupe mogu biti samo levo i desno.\n        let mid = part.len() / 2;\n        let x = i64::from(part[mid]);\n        // Prvo leva strana, da spisak ostane uređen.\n        walk(&part[..mid], lo, x - 1, out);\n        walk(&part[mid + 1..], x + 1, hi, out);\n    }\n    let mut out = Vec::new();\n    walk(&nums, i64::from(lower), i64::from(upper), &mut out);\n    out\n}\n",
  "one_pass": "pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Najmanja vrednost za koju se još ne zna da li postoji. U i64,\n    // jer upper + 1 ne mora da stane u i32.\n    let mut next = i64::from(lower);\n    // Čuvar upper + 1 zatvara i rupu posle poslednjeg broja.\n    let ends = nums.into_iter().map(i64::from);\n    for x in ends.chain([i64::from(upper) + 1]) {\n        // Sve od next do x − 1 nedostaje.\n        if x > next {\n            out.push(vec![next as i32, (x - 1) as i32]);\n        }\n        // x postoji (ili je čuvar), pa je sledeća nepoznata x + 1.\n        next = x + 1;\n    }\n    out\n}\n",
  "value_by_value": "pub fn find_missing_ranges(nums: Vec<i32>, lower: i32, upper: i32) -> Vec<Vec<i32>> {\n    let mut out = Vec::new();\n    // Početak rupe koja je sada otvorena, ako je ima.\n    let mut start: Option<i32> = None;\n    for x in lower..=upper {\n        // Niz je uređen, pa je pitanje O(log n).\n        let present = nums.binary_search(&x).is_ok();\n        match (present, start) {\n            // Prva vrednost koje nema otvara rupu.\n            (false, None) => start = Some(x),\n            // Vrednost postoji: rupa, ako je bila otvorena, ovde se\n            // završava jednu vrednost ranije.\n            (true, Some(a)) => {\n                out.push(vec![a, x - 1]);\n                start = None;\n            }\n            // Rupa se nastavlja, ili nije ni počela.\n            _ => {}\n        }\n    }\n    // Rupa koja traje do kraja opsega se zatvara na upper.\n    if let Some(a) = start {\n        out.push(vec![a, upper]);\n    }\n    out\n}\n"
 },
 "bench": {
  "every_third": [
   {
    "n": 10,
    "value_by_value": 575.7,
    "one_pass": 391.5,
    "divide_conquer": 409.6
   },
   {
    "n": 30,
    "value_by_value": 1567.1,
    "one_pass": 887.5,
    "divide_conquer": 1027.3
   },
   {
    "n": 100,
    "value_by_value": 7670.1,
    "one_pass": 4709.9,
    "divide_conquer": 5095
   },
   {
    "n": 1000,
    "value_by_value": 86822.4,
    "one_pass": 42280.6,
    "divide_conquer": 46331.2
   },
   {
    "n": 10000,
    "value_by_value": 1139152.1,
    "one_pass": 452094.9,
    "divide_conquer": 499179.5
   }
  ],
  "few_gaps": [
   {
    "n": 10,
    "value_by_value": 160.6,
    "one_pass": 98,
    "divide_conquer": 110.8
   },
   {
    "n": 30,
    "value_by_value": 337.5,
    "one_pass": 113.8,
    "divide_conquer": 123.5
   },
   {
    "n": 100,
    "value_by_value": 1144.3,
    "one_pass": 199.3,
    "divide_conquer": 145.8
   },
   {
    "n": 1000,
    "value_by_value": 15776.8,
    "one_pass": 926.5,
    "divide_conquer": 178.4
   },
   {
    "n": 10000,
    "value_by_value": 231916.3,
    "one_pass": 9557,
    "divide_conquer": 1685.7
   }
  ],
  "wide": [
   {
    "n": 10,
    "value_by_value": 2514.2,
    "one_pass": 433.9,
    "divide_conquer": 423.4
   },
   {
    "n": 30,
    "value_by_value": 8346.8,
    "one_pass": 957.4,
    "divide_conquer": 1027.7
   },
   {
    "n": 100,
    "value_by_value": 36355.1,
    "one_pass": 3837.9,
    "divide_conquer": 4321.7
   },
   {
    "n": 1000,
    "value_by_value": 529581.7,
    "one_pass": 39160.2,
    "divide_conquer": 44714.1
   },
   {
    "n": 10000,
    "value_by_value": 7404374.2,
    "one_pass": 419176.9,
    "divide_conquer": 470544.3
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
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "binary_search",
     "binary-search.html"
    ],
    [
     "chain",
     "chain.html"
    ],
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "Slice",
     "isecak.html"
    ]
   ]
  ]
 ]
};
