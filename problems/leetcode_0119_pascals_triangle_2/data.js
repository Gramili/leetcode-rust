// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "factorials": "pub fn get_row(row_index: i32) -> Vec<i32> {\n    let k = row_index as usize;\n\n    // Svi faktorijeli do k!. Najveći koji zatreba je 33!, broj od 37\n    // cifara. U u64 staje samo do 20!, a u u128 do 34!.\n    let mut factorial = vec![1_u128; k + 1];\n    for j in 1..=k {\n        factorial[j] = factorial[j - 1] * j as u128;\n    }\n\n    // Proizvod u imeniocu nikad nije veći od k!, pa ni on ne preliva.\n    (0..=k)\n        .map(|j| (factorial[k] / (factorial[j] * factorial[k - j])) as i32)\n        .collect()\n}\n",
  "half_row": "pub fn get_row(row_index: i32) -> Vec<i32> {\n    let k = row_index as usize;\n\n    // Oba kraja su jedinice i više se ne diraju.\n    let mut row = vec![1; k + 1];\n\n    // Za k = 33 proizvod pre deljenja stigne do 18 668 849 760. Rezultat\n    // staje u i32, a proizvod ni u u32, zato u64.\n    let mut value = 1_u64;\n    for j in 1..=k / 2 {\n        // C(k, j) = C(k, j - 1) · (k - j + 1) / j, bez ostatka.\n        value = value * (k - j + 1) as u64 / j as u64;\n\n        // Red se čita isto s obe strane, pa jedan račun puni dva mesta.\n        // Kad je k parno, u sredini su to isto mesto.\n        row[j] = value as i32;\n        row[k - j] = value as i32;\n    }\n\n    row\n}\n",
  "one_row": "pub fn get_row(row_index: i32) -> Vec<i32> {\n    let k = row_index as usize;\n\n    // Odmah puna dužina i sve jedinice. Time su oba kraja svakog reda\n    // unapred tačna, a redovi 0 i 1 potpuno gotovi.\n    let mut row = vec![1; k + 1];\n\n    for n in 2..=k {\n        // Od kraja ka početku: kad se računa mesto j, levo od njega su još\n        // brojevi iz reda iznad. Obrnuti smer bi sabirao već nove.\n        for j in (1..n).rev() {\n            row[j] += row[j - 1];\n        }\n    }\n\n    row\n}\n",
  "whole_triangle": "pub fn get_row(row_index: i32) -> Vec<i32> {\n    // Red sa indeksom 0 je vrh trougla.\n    let mut rows = vec![vec![1]];\n\n    for n in 1..=row_index as usize {\n        let above = &rows[n - 1];\n        // Na krajevima su jedinice, a svaki unutrašnji broj je zbir dva\n        // susedna iz reda iznad.\n        let mut row = vec![1; n + 1];\n        for j in 1..n {\n            row[j] = above[j - 1] + above[j];\n        }\n        rows.push(row);\n    }\n\n    // Svi ostali redovi su bili samo put do ovog i odmah se brišu.\n    rows.swap_remove(row_index as usize)\n}\n"
 },
 "bench": {
  "same": [
   {
    "n": 1,
    "whole_triangle": 124.7,
    "one_row": 35.6,
    "factorials": 80,
    "half_row": 34
   },
   {
    "n": 2,
    "whole_triangle": 151.1,
    "one_row": 34.5,
    "factorials": 94.5,
    "half_row": 37.7
   },
   {
    "n": 4,
    "whole_triangle": 306.2,
    "one_row": 41.7,
    "factorials": 127.2,
    "half_row": 45
   },
   {
    "n": 8,
    "whole_triangle": 531,
    "one_row": 63.1,
    "factorials": 187,
    "half_row": 57.7
   },
   {
    "n": 12,
    "whole_triangle": 653.5,
    "one_row": 98.9,
    "factorials": 248.6,
    "half_row": 77.4
   },
   {
    "n": 16,
    "whole_triangle": 957.4,
    "one_row": 144.5,
    "factorials": 311.5,
    "half_row": 93.9
   },
   {
    "n": 20,
    "whole_triangle": 1120,
    "one_row": 205.9,
    "factorials": 379.1,
    "half_row": 158.7
   },
   {
    "n": 26,
    "whole_triangle": 1510.3,
    "one_row": 331.1,
    "factorials": 1129.3,
    "half_row": 143.1
   },
   {
    "n": 33,
    "whole_triangle": 2079,
    "one_row": 519.3,
    "factorials": 1419.9,
    "half_row": 186.2
   }
  ],
  "mixed": [
   {
    "n": 1,
    "whole_triangle": 98.4,
    "one_row": 41.5,
    "factorials": 83.8,
    "half_row": 41.1
   },
   {
    "n": 2,
    "whole_triangle": 121.7,
    "one_row": 43.7,
    "factorials": 93,
    "half_row": 44.8
   },
   {
    "n": 4,
    "whole_triangle": 182.2,
    "one_row": 48.7,
    "factorials": 110,
    "half_row": 50.7
   },
   {
    "n": 8,
    "whole_triangle": 300.8,
    "one_row": 61.6,
    "factorials": 146.1,
    "half_row": 59.4
   },
   {
    "n": 12,
    "whole_triangle": 421.8,
    "one_row": 76,
    "factorials": 179.5,
    "half_row": 68.2
   },
   {
    "n": 16,
    "whole_triangle": 532.9,
    "one_row": 107.8,
    "factorials": 214.2,
    "half_row": 76.7
   },
   {
    "n": 20,
    "whole_triangle": 672.3,
    "one_row": 118.3,
    "factorials": 244.1,
    "half_row": 85.9
   },
   {
    "n": 26,
    "whole_triangle": 849.2,
    "one_row": 159.3,
    "factorials": 408.4,
    "half_row": 99.3
   },
   {
    "n": 33,
    "whole_triangle": 1070.5,
    "one_row": 222.1,
    "factorials": 602,
    "half_row": 116.8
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
     "Binomial coefficients",
     "binomni-koeficijenti.html"
    ],
    [
     "Factorial",
     "faktorijel.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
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
     "rev",
     "rev.html"
    ],
    [
     "swap_remove",
     "swap-remove.html"
    ]
   ]
  ]
 ]
};
