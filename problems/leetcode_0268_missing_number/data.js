// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "gauss_sum": "/// Razlika dva zbira je baš broj koji nije sabran.\npub fn missing_number(nums: Vec<i32>) -> i32 {\n    let n = nums.len() as i32;\n    // 0 + 1 + ... + n, bez petlje; n * (n + 1) je uvek paran broj\n    let expected = n * (n + 1) / 2;\n    // za n do 10.000 zbir je najviše 50.005.000, pa staje u i32\n    expected - nums.iter().sum::<i32>()\n}\n",
  "own_place": "/// Broj v ide na mesto v. Za najveći, n, mesto ne postoji.\npub fn missing_number(mut nums: Vec<i32>) -> i32 {\n    let n = nums.len();\n    for i in 0..n {\n        // zamena donese nov broj na mesto i, pa se gleda i on;\n        // staje se na pravom broju, ili na broju n, koji nema gde\n        while nums[i] as usize != i && (nums[i] as usize) < n {\n            let home = nums[i] as usize;\n            nums.swap(i, home);\n        }\n    }\n    // broj n je završio tamo gde bi stajao onaj koji nedostaje\n    let gap = nums.iter().zip(0..).position(|(&x, i)| x != i);\n    gap.unwrap_or(n) as i32\n}\n",
  "seen_table": "/// Broj je ujedno i mesto u tabeli, pa heš nije potreban.\npub fn missing_number(nums: Vec<i32>) -> i32 {\n    // mogućih brojeva je n + 1: od 0 do n, uključujući oba kraja\n    let mut seen = vec![false; nums.len() + 1];\n    for x in nums {\n        seen[x as usize] = true;\n    }\n    // tačno jedno polje je ostalo prazno, i njegovo mesto je odgovor\n    let gap = seen.iter().position(|&s| !s);\n    gap.expect(\"jedan broj uvek nedostaje\") as i32\n}\n",
  "sorting": "/// Posle uređivanja na mestu i stoji baš i, sve do prve rupe.\npub fn missing_number(mut nums: Vec<i32>) -> i32 {\n    nums.sort_unstable();\n    // do rupe se broj i mesto slažu, a od nje je svaki broj veći za 1\n    let gap = nums.iter().zip(0..).position(|(&x, i)| x != i);\n    // rupe nema: tu su svi od 0 do n - 1, pa nedostaje n\n    gap.unwrap_or(nums.len()) as i32\n}\n",
  "xor": "/// Mesta su 0..n, a brojevi 0..=n bez jednog. Par nema samo on.\npub fn missing_number(nums: Vec<i32>) -> i32 {\n    // broj n nema svoje mesto u nizu, pa se dodaje na početku\n    let n = nums.len() as i32;\n    nums.iter().zip(0..).fold(n, |acc, (&x, i)| acc ^ i ^ x)\n}\n"
 },
 "bench": {
  "shuffled": [
   {
    "n": 10,
    "sorting": 110.2,
    "seen_table": 51.3,
    "own_place": 80.5,
    "xor": 10.6,
    "gauss_sum": 10.8
   },
   {
    "n": 30,
    "sorting": 207.8,
    "seen_table": 66.8,
    "own_place": 189.9,
    "xor": 16,
    "gauss_sum": 14.3
   },
   {
    "n": 100,
    "sorting": 884.1,
    "seen_table": 134.6,
    "own_place": 533.1,
    "xor": 26.6,
    "gauss_sum": 20.9
   },
   {
    "n": 300,
    "sorting": 3059.2,
    "seen_table": 325,
    "own_place": 1425.8,
    "xor": 66.7,
    "gauss_sum": 47.9
   },
   {
    "n": 1000,
    "sorting": 11601.2,
    "seen_table": 1048.8,
    "own_place": 4522.4,
    "xor": 172.5,
    "gauss_sum": 133.5
   },
   {
    "n": 3000,
    "sorting": 38927.6,
    "seen_table": 2870.7,
    "own_place": 13392.1,
    "xor": 504.1,
    "gauss_sum": 388.9
   },
   {
    "n": 10000,
    "sorting": 145092.6,
    "seen_table": 9370.6,
    "own_place": 48211.9,
    "xor": 1864.1,
    "gauss_sum": 1434.1
   }
  ],
  "sorted": [
   {
    "n": 10,
    "sorting": 25.1,
    "seen_table": 46.4,
    "own_place": 37.5,
    "xor": 10.6,
    "gauss_sum": 10.4,
    "half": 23
   },
   {
    "n": 30,
    "sorting": 47.9,
    "seen_table": 64.9,
    "own_place": 104.3,
    "xor": 16,
    "gauss_sum": 14.3,
    "half": 30.9
   },
   {
    "n": 100,
    "sorting": 111,
    "seen_table": 133.7,
    "own_place": 304.2,
    "xor": 27.1,
    "gauss_sum": 21.5,
    "half": 41.9
   },
   {
    "n": 300,
    "sorting": 278.7,
    "seen_table": 312.2,
    "own_place": 860.1,
    "xor": 66,
    "gauss_sum": 47.7,
    "half": 59.9
   },
   {
    "n": 1000,
    "sorting": 863,
    "seen_table": 935.1,
    "own_place": 2795.6,
    "xor": 169.9,
    "gauss_sum": 130.4,
    "half": 95.9
   },
   {
    "n": 3000,
    "sorting": 2526.7,
    "seen_table": 2738.6,
    "own_place": 8349.4,
    "xor": 489.9,
    "gauss_sum": 384.5,
    "half": 173.3
   },
   {
    "n": 10000,
    "sorting": 8331.9,
    "seen_table": 9120.2,
    "own_place": 30232.6,
    "xor": 1881.6,
    "gauss_sum": 1501.7,
    "half": 373.5
   }
  ],
  "shifted": [
   {
    "n": 10,
    "sorting": 16.1,
    "seen_table": 37.5,
    "own_place": 39.4,
    "xor": 10.6,
    "gauss_sum": 10.4,
    "half": 10.6
   },
   {
    "n": 30,
    "sorting": 37.1,
    "seen_table": 47.9,
    "own_place": 118.7,
    "xor": 16,
    "gauss_sum": 14.3,
    "half": 11.4
   },
   {
    "n": 100,
    "sorting": 78.9,
    "seen_table": 100.4,
    "own_place": 417.2,
    "xor": 26.7,
    "gauss_sum": 21.1,
    "half": 15
   },
   {
    "n": 300,
    "sorting": 192.8,
    "seen_table": 231.1,
    "own_place": 1242,
    "xor": 67.1,
    "gauss_sum": 47.5,
    "half": 23.7
   },
   {
    "n": 1000,
    "sorting": 595.6,
    "seen_table": 663,
    "own_place": 3968,
    "xor": 172.2,
    "gauss_sum": 130.3,
    "half": 47.4
   },
   {
    "n": 3000,
    "sorting": 1727.9,
    "seen_table": 1955,
    "own_place": 12110.3,
    "xor": 491.7,
    "gauss_sum": 385.3,
    "half": 118.1
   },
   {
    "n": 10000,
    "sorting": 5712.6,
    "seen_table": 6392.8,
    "own_place": 39725.7,
    "xor": 1858.8,
    "gauss_sum": 1493,
    "half": 282.3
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
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Arithmetic series",
     "gausov-zbir.html"
    ],
    [
     "Cyclic sort",
     "ciklicna-zamena.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "In-place modification",
     "izmena-u-mestu.html"
    ],
    [
     "Sorting",
     "sortiranje.html"
    ],
    [
     "XOR",
     "xor.html"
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
     "fold",
     "fold.html"
    ],
    [
     "position",
     "position.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
