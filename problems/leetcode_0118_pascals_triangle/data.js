// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "along_row": "pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {\n    let mut rows = Vec::with_capacity(num_rows as usize);\n\n    for n in 0..num_rows {\n        // Svaki red počinje jedinicom i ne gleda red iznad sebe.\n        let mut row = Vec::with_capacity(n as usize + 1);\n        let mut value = 1;\n        row.push(value);\n\n        for k in 1..=n {\n            // C(n, k) = C(n, k - 1) · (n - k + 1) / k. Za 30 redova je\n            // najveći proizvod 1 163 381 400, pa još staje u i32.\n            value = value * (n - k + 1) / k;\n            row.push(value);\n        }\n        rows.push(row);\n    }\n\n    rows\n}\n",
  "brute_force": "pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {\n    /// Broj na mestu `col` u redu `row`; i redovi i mesta kreću od nule.\n    fn value(row: i32, col: i32) -> i32 {\n        // Ivice trougla su uvek jedinice. Tu se rekurzija zaustavlja.\n        if col == 0 || col == row {\n            return 1;\n        }\n        // Zbir dva broja iz reda iznad. Oba se računaju od početka, iako\n        // su već ranije izračunata za prethodni red odgovora.\n        let left = value(row - 1, col - 1);\n        let right = value(row - 1, col);\n        left + right\n    }\n\n    (0..num_rows)\n        // Red broj `row` ima mesta od 0 do `row`, dakle row + 1 broj.\n        .map(|row| (0..=row).map(|col| value(row, col)).collect())\n        .collect()\n}\n",
  "each_cell": "pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {\n    /// C(n, k), broj načina da se od n stvari izabere k.\n    fn choose(n: i32, k: i32) -> i32 {\n        // C(n, k) = C(n, n - k), pa se bira kraći račun.\n        let k = k.min(n - k);\n        // Posle kruga i vrednost je C(n - k + i, i), dakle ceo broj. Zato\n        // deljenje nema ostatka, ali samo ako dolazi posle množenja.\n        (1..=k).fold(1, |value, i| value * (n - k + i) / i)\n    }\n\n    // Nijedan broj ne zavisi od drugog, pa bi mogli bilo kojim redom.\n    (0..num_rows)\n        .map(|n| (0..=n).map(|k| choose(n, k)).collect())\n        .collect()\n}\n",
  "from_previous": "pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {\n    let num_rows = num_rows as usize;\n    let mut rows: Vec<Vec<i32>> = Vec::with_capacity(num_rows);\n\n    // Vrh trougla. Zadatak traži bar jedan red.\n    rows.push(vec![1]);\n\n    for n in 1..num_rows {\n        // Red iznad je već gotov deo odgovora, pa se samo čita.\n        let above = &rows[n - 1];\n\n        // Dužina se zna unapred: jedan broj više nego u redu iznad.\n        let mut row = Vec::with_capacity(n + 1);\n        row.push(1);\n        // Red od n brojeva ima n - 1 susednih parova. Svaki par daje jedan\n        // unutrašnji broj.\n        row.extend(above.windows(2).map(|pair| pair[0] + pair[1]));\n        row.push(1);\n\n        rows.push(row);\n    }\n\n    rows\n}\n"
 },
 "bench": {
  "rows": [
   {
    "n": 1,
    "brute_force": 68.1,
    "each_cell": 62,
    "along_row": 61.5,
    "from_previous": 59.4
   },
   {
    "n": 2,
    "brute_force": 102.2,
    "each_cell": 99.3,
    "along_row": 95.1,
    "from_previous": 95.9
   },
   {
    "n": 5,
    "brute_force": 281.7,
    "each_cell": 218.3,
    "along_row": 217.8,
    "from_previous": 192.4
   },
   {
    "n": 10,
    "brute_force": 4327.1,
    "each_cell": 693.5,
    "along_row": 611.9,
    "from_previous": 371.1
   },
   {
    "n": 15,
    "brute_force": 123303.4,
    "each_cell": 1449.4,
    "along_row": 947.7,
    "from_previous": 386.2
   },
   {
    "n": 20,
    "brute_force": 3985182.5,
    "each_cell": 3298.7,
    "along_row": 1663.5,
    "from_previous": 534.5
   },
   {
    "n": 25,
    "brute_force": null,
    "each_cell": 6530,
    "along_row": 2562,
    "from_previous": 691.4
   },
   {
    "n": 30,
    "brute_force": null,
    "each_cell": 11605.5,
    "along_row": 3767,
    "from_previous": 817.4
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
     "Math",
     "matematika.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "extend",
     "extend.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "windows",
     "windows.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
