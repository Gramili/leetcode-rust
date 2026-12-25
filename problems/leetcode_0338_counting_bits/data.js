// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "doubling": "pub fn count_bits(n: i32) -> Vec<i32> {\n    let mut answer = vec![0; n as usize + 1];\n    // Gotovo je prvih `done` mesta; `done` je uvek stepen dvojke.\n    let mut done = 1;\n    while done < answer.len() {\n        let (ready, rest) = answer.split_at_mut(done);\n        // Broj done + i je i, sa još jednom jedinicom na vrhu. Kad ispred\n        // kraja nema mesta za ceo komad, zip stane sam.\n        for (new, old) in rest.iter_mut().zip(ready) {\n            *new = *old + 1;\n        }\n        done *= 2;\n    }\n    answer\n}\n",
  "each_number": "pub fn count_bits(n: i32) -> Vec<i32> {\n    /// Koliko jedinica ima jedan broj.\n    fn ones(mut rest: u32) -> i32 {\n        let mut count = 0;\n        while rest != 0 {\n            // gasi tačno jednu jedinicu, onu krajnju desno\n            rest &= rest - 1;\n            count += 1;\n        }\n        count\n    }\n\n    // Raspon uključuje i nulu i n, pa je brojeva n + 1.\n    (0..=n as u32).map(ones).collect()\n}\n",
  "half": "pub fn count_bits(n: i32) -> Vec<i32> {\n    let mut answer = vec![0; n as usize + 1];\n    // Mesto 0 ostaje nula: od njega kreću svi ostali.\n    for i in 1..answer.len() {\n        // i / 2 je isti zapis bez poslednje cifre, a ona je i % 2.\n        answer[i] = answer[i / 2] + (i % 2) as i32;\n    }\n    answer\n}\n",
  "neighbour": "pub fn count_bits(n: i32) -> Vec<i32> {\n    let mut ones = 0;\n    let mut answer = Vec::with_capacity(n as usize + 1);\n    // Nula nema prethodnog broja, a jedinica u njoj nema.\n    answer.push(0);\n    for i in 1..=n {\n        // Dodavanje 1 pretvori jedinice sa kraja u nule, i prvu nulu u 1.\n        // Koliko ih je nestalo, toliko nula sada stoji na kraju broja i.\n        ones += 1 - i.trailing_zeros() as i32;\n        answer.push(ones);\n    }\n    answer\n}\n"
 },
 "bench": {
  "all": [
   {
    "n": 1,
    "each_number": 26.4,
    "neighbour": 32,
    "half": 39.4,
    "doubling": 43.6,
    "library": 33.9,
    "clear_lowest": 38.5,
    "pairs": 38.7
   },
   {
    "n": 10,
    "each_number": 40.7,
    "neighbour": 43.8,
    "half": 48.2,
    "doubling": 59.1,
    "library": 45.1,
    "clear_lowest": 54.1,
    "pairs": 50.4
   },
   {
    "n": 100,
    "each_number": 245.5,
    "neighbour": 185.9,
    "half": 150.4,
    "doubling": 136.5,
    "library": 113.6,
    "clear_lowest": 206.2,
    "pairs": 179.1
   },
   {
    "n": 1000,
    "each_number": 3258.5,
    "neighbour": 1603.4,
    "half": 597.1,
    "doubling": 271.8,
    "library": 762,
    "clear_lowest": 1187,
    "pairs": 873.1
   },
   {
    "n": 10000,
    "each_number": 42677.3,
    "neighbour": 15511.4,
    "half": 5647.1,
    "doubling": 2317.9,
    "library": 7012.3,
    "clear_lowest": 11733.9,
    "pairs": 8547.7
   },
   {
    "n": 100000,
    "each_number": 546033,
    "neighbour": 155360.1,
    "half": 60067.2,
    "doubling": 36169,
    "library": 69871.8,
    "clear_lowest": 120519.5,
    "pairs": 88980.4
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
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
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
