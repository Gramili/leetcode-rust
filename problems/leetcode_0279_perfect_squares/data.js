// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "four_squares": "use std::cmp::Ordering;\n\n/// Oblik broja odlučuje da li je odgovor 4; za ostalo jedan prolaz.\npub fn num_squares(n: i32) -> i32 {\n    // Broj 4m i broj m imaju isti odgovor, pa se četvorke skidaju.\n    let mut core = n;\n    while core % 4 == 0 {\n        core /= 4;\n    }\n    // Ležandr: tri kvadrata nisu dovoljna samo ovde.\n    if core % 8 == 7 {\n        return 4;\n    }\n\n    // Da li je core = a * a + b * b? Mali koren raste, veliki opada.\n    let (mut a, mut b) = (0, f64::from(core).sqrt() as i32);\n    while a <= b {\n        match (a * a + b * b).cmp(&core) {\n            // nula nije sabirak: tada je core sam jedan kvadrat\n            Ordering::Equal => return if a == 0 { 1 } else { 2 },\n            Ordering::Less => a += 1,\n            Ordering::Greater => b -= 1,\n        }\n    }\n    // Nije jedan, nisu dva i ne moraju četiri.\n    3\n}\n",
  "layers": "/// Sloj po sloj; sloj u kom se pojavi nula je odgovor.\npub fn num_squares(n: i32) -> i32 {\n    let n = n as usize;\n    let mut seen = vec![false; n + 1];\n    // brojevi do kojih se stiže sa tačno `count` oduzimanja\n    let mut layer = vec![n];\n    for count in 1.. {\n        let mut next = Vec::new();\n        for &from in &layer {\n            for root in (1..).take_while(|root| root * root <= from) {\n                let rest = from - root * root;\n                if rest == 0 {\n                    // prvi dolazak do nule je i najkraći\n                    return count;\n                }\n                // broj iz ranijeg sloja se odavde ne može popraviti\n                if !seen[rest] {\n                    seen[rest] = true;\n                    next.push(rest);\n                }\n            }\n        }\n        layer = next;\n    }\n    unreachable!(\"oduzimanjem jedinica se uvek stigne do nule\")\n}\n",
  "table": "/// Poslednji sabirak je neki kvadrat, a ostatak je već rešen.\npub fn num_squares(n: i32) -> i32 {\n    let n = n as usize;\n    // fewest[i] je odgovor za i; zbir nula ne traži nijedan kvadrat\n    let mut fewest = vec![0; n + 1];\n    for i in 1..=n {\n        // svaki kvadrat koji staje u i, i najbolje što ostaje posle njega\n        let rests = (1..)\n            .map(|root| root * root)\n            .take_while(|&square| square <= i)\n            .map(|square| fewest[i - square]);\n        // jedinica uvek staje, pa spisak nikad nije prazan\n        fewest[i] = 1 + rests.min().unwrap_or(0);\n    }\n    fewest[n]\n}\n"
 },
 "bench": {
  "any": [
   {
    "n": 30,
    "table": 144.1,
    "layers": 288.4,
    "four_squares": 20.1,
    "roots": 19.8,
    "ready": 2.1
   },
   {
    "n": 100,
    "table": 692.5,
    "layers": 609.5,
    "four_squares": 24.9,
    "roots": 29.7,
    "ready": 2.1
   },
   {
    "n": 500,
    "table": 7540.6,
    "layers": 2993,
    "four_squares": 43.7,
    "roots": 61.4,
    "ready": 2.3
   },
   {
    "n": 1000,
    "table": 20738.9,
    "layers": 5889.9,
    "four_squares": 48.5,
    "roots": 77.3,
    "ready": 2.1
   },
   {
    "n": 5000,
    "table": 237217.4,
    "layers": 39917.5,
    "four_squares": 89,
    "roots": 160.9,
    "ready": 2.1
   },
   {
    "n": 10000,
    "table": 660779.8,
    "layers": 100734.7,
    "four_squares": 117.9,
    "roots": 225.1,
    "ready": 2.1
   }
  ],
  "three": [
   {
    "n": 30,
    "table": 139.2,
    "layers": 319.6,
    "four_squares": 21.8,
    "roots": 18.8,
    "ready": 2.1
   },
   {
    "n": 100,
    "table": 734.4,
    "layers": 798.3,
    "four_squares": 27.1,
    "roots": 32.8,
    "ready": 2.1
   },
   {
    "n": 500,
    "table": 7471.4,
    "layers": 2942.4,
    "four_squares": 49.6,
    "roots": 77.5,
    "ready": 2.1
   },
   {
    "n": 1000,
    "table": 20699,
    "layers": 5406.7,
    "four_squares": 63,
    "roots": 106.6,
    "ready": 2.1
   },
   {
    "n": 5000,
    "table": 240057.2,
    "layers": 30491.9,
    "four_squares": 123.3,
    "roots": 231.4,
    "ready": 2.1
   },
   {
    "n": 10000,
    "table": 651969.3,
    "layers": 63836.4,
    "four_squares": 165.3,
    "roots": 325.3,
    "ready": 2.1
   }
  ],
  "four": [
   {
    "n": 30,
    "table": 151,
    "layers": 468.7,
    "four_squares": 2.9,
    "roots": 3.1,
    "ready": 2.1
   },
   {
    "n": 100,
    "table": 730.8,
    "layers": 1230.8,
    "four_squares": 4.7,
    "roots": 4.8,
    "ready": 2.1
   },
   {
    "n": 500,
    "table": 7540.5,
    "layers": 7399.3,
    "four_squares": 5.1,
    "roots": 5.4,
    "ready": 2.1
   },
   {
    "n": 1000,
    "table": 20965.1,
    "layers": 16748.9,
    "four_squares": 4.4,
    "roots": 4.7,
    "ready": 2.1
   },
   {
    "n": 5000,
    "table": 241958.5,
    "layers": 126097.3,
    "four_squares": 4.4,
    "roots": 4.7,
    "ready": 2.1
   },
   {
    "n": 10000,
    "table": 680155.4,
    "layers": 300221.6,
    "four_squares": 4.3,
    "roots": 4.6,
    "ready": 2.1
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
     "Math",
     "matematika.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Breadth-first search",
     "pretraga-u-sirinu.html"
    ],
    [
     "Knapsack",
     "problem-ranca.html"
    ],
    [
     "Lagrange's four-square theorem",
     "cetiri-kvadrata.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "f64",
     "f64.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Ordering",
     "ordering.html"
    ],
    [
     "take_while",
     "take-while.html"
    ]
   ]
  ]
 ]
};
