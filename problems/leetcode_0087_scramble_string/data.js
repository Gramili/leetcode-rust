// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_rows": "pub fn is_scramble(s1: String, s2: String) -> bool {\n    let (a, b) = (s1.as_bytes(), s2.as_bytes());\n    let n = a.len();\n\n    // fits[len][i] je skup: bit j je 1 ako a[i..i + len] može da postane\n    // b[j..j + len]. Slova je najviše 30, pa skup staje u jedan u32.\n    let mut fits = vec![[0_u32; 30]; n + 1];\n\n    // Deo od jednog slova odgovara tačno mestima gde je isto slovo u b.\n    for (i, &x) in a.iter().enumerate() {\n        for (j, &y) in b.iter().enumerate() {\n            fits[1][i] |= u32::from(x == y) << j;\n        }\n    }\n\n    // Duži delovi se sastavljaju od kraćih, pa se ide po dužini.\n    for len in 2..=n {\n        // Redovi kraćih se čitaju, a red ove dužine se menja.\n        let (shorter, rest) = fits.split_at_mut(len);\n        let row = &mut rest[0][..=n - len];\n\n        for k in 1..len {\n            // Levi deo ima k slova i počinje na i, a desni na i + k.\n            let lefts = &shorter[k];\n            let rights = &shorter[len - k][k..];\n            let parts = lefts.iter().zip(rights);\n            for (starts, (left, right)) in row.iter_mut().zip(parts) {\n                // Bez zamene: levi deo je na j, a desni na j + k.\n                // Pomeranje za k spušta bit j + k tačno na mesto j.\n                *starts |= left & (right >> k);\n                // Sa zamenom: desni je prvi, na j, a levi iza njega, na\n                // j + (len - k).\n                *starts |= right & (left >> (len - k));\n            }\n        }\n    }\n\n    // Ceo prvi tekst, ceo drugi: ostao je jedini mogući početak, nula.\n    fits[n][0] & 1 == 1\n}\n",
  "brute_force": "pub fn is_scramble(s1: String, s2: String) -> bool {\n    fn same(a: &[u8], b: &[u8]) -> bool {\n        // Jednaki delovi su gotovi. Ovde staje i jedno slovo: ono ne može\n        // da se podeli, pa je odgovor samo da li je isto.\n        if a == b {\n            return true;\n        }\n        let n = a.len();\n        // Oba dela moraju da imaju bar jedno slovo, pa k ide od 1 do n - 1.\n        (1..n).any(|k| {\n            let (left, right) = a.split_at(k);\n            // Bez zamene: levi deo je ostao levo, i u b ima istu dužinu.\n            let kept = same(left, &b[..k]) && same(right, &b[k..]);\n            // Sa zamenom: levi deo je otišao na kraj, pa b počinje desnim,\n            // koji ima n - k slova.\n            kept || (same(left, &b[n - k..]) && same(right, &b[..n - k]))\n        })\n    }\n\n    same(s1.as_bytes(), s2.as_bytes())\n}\n",
  "letter_balance": "pub fn is_scramble(s1: String, s2: String) -> bool {\n    /// Svako slovo ima svoja četiri bita, pa zbir pamti koliko je kojih.\n    fn weight(letter: u8) -> i128 {\n        1 << (4 * (letter - b'a'))\n    }\n\n    fn same(a: &[u8], b: &[u8]) -> bool {\n        // Jednaki delovi su gotovi; ovde staje i jedno jednako slovo.\n        if a == b {\n            return true;\n        }\n        let n = a.len();\n        // Slova početka a minus slova početka b, odnosno kraja b. Nula je\n        // znak da su slova ista.\n        let (mut kept, mut swapped) = (0, 0);\n        (1..n).any(|k| {\n            // Za sledeće k u oba dela ulazi samo po jedno novo slovo, pa\n            // se razlika dopuni, umesto da se broji ispočetka.\n            kept += weight(a[k - 1]) - weight(b[k - 1]);\n            swapped += weight(a[k - 1]) - weight(b[n - k]);\n\n            let (left, right) = a.split_at(k);\n            // U rekurziju se ulazi samo kad je razlika nula. Mešanje ne\n            // menja slova, pa je bez toga odgovor sigurno „ne“.\n            let keeps = || same(left, &b[..k]) && same(right, &b[k..]);\n            let swaps = || {\n                let (front, back) = b.split_at(n - k);\n                same(left, back) && same(right, front)\n            };\n            kept == 0 && keeps() || swapped == 0 && swaps()\n        })\n    }\n\n    same(s1.as_bytes(), s2.as_bytes())\n}\n",
  "memo": "pub fn is_scramble(s1: String, s2: String) -> bool {\n    struct Search<'a> {\n        a: &'a [u8],\n        b: &'a [u8],\n        // Za (dužina, početak u a, početak u b): odgovor, ako se već zna.\n        known: Vec<Option<bool>>,\n    }\n\n    /// Svako slovo ima svoja četiri bita, pa zbir pamti koliko je kojih.\n    fn weight(letter: u8) -> i128 {\n        1 << (4 * (letter - b'a'))\n    }\n\n    /// Da li `a[i..i + n]` može da postane `b[j..j + n]`.\n    fn same(search: &mut Search, i: usize, j: usize, n: usize) -> bool {\n        // Odgovor ne zavisi od toga odakle se ovde došlo, pa su tri broja\n        // dovoljna da ga nađu.\n        let total = search.a.len();\n        let place = (n * total + i) * total + j;\n        if let Some(answer) = search.known[place] {\n            return answer;\n        }\n\n        let (a, b) = (&search.a[i..i + n], &search.b[j..j + n]);\n        // Isto pitanje za deo: pomeraji oba početka i dužina.\n        let mut part = |from_a, from_b, len| {\n            let (i, j) = (i + from_a, j + from_b);\n            same(search, i, j, len)\n        };\n        let (mut kept, mut swapped) = (0, 0);\n        let answer = a == b\n            || (1..n).any(|k| {\n                kept += weight(a[k - 1]) - weight(b[k - 1]);\n                swapped += weight(a[k - 1]) - weight(b[n - k]);\n                // Bez zamene su oba dela u b na istom mestu kao u a, a sa\n                // zamenom je levi deo na kraju, a desni na početku.\n                let rest = n - k;\n                kept == 0 && part(0, 0, k) && part(k, k, rest)\n                    || swapped == 0 && part(0, rest, k) && part(k, 0, rest)\n            });\n\n        // I „da“ i „ne“ važe zauvek.\n        search.known[place] = Some(answer);\n        answer\n    }\n\n    let n = s1.len();\n    let mut search = Search {\n        a: s1.as_bytes(),\n        b: s2.as_bytes(),\n        known: vec![None; (n + 1) * n * n],\n    };\n    same(&mut search, 0, 0, n)\n}\n"
 },
 "bench": {
  "scrambled": [
   {
    "n": 4,
    "brute_force": 89.3,
    "letter_balance": 78.4,
    "memo": 116.1,
    "bit_rows": 123.3
   },
   {
    "n": 6,
    "brute_force": 242,
    "letter_balance": 126.3,
    "memo": 170.8,
    "bit_rows": 214.9
   },
   {
    "n": 8,
    "brute_force": 1069.2,
    "letter_balance": 182.1,
    "memo": 240.7,
    "bit_rows": 453
   },
   {
    "n": 10,
    "brute_force": 7881.7,
    "letter_balance": 243.3,
    "memo": 437.6,
    "bit_rows": 649
   },
   {
    "n": 12,
    "brute_force": null,
    "letter_balance": 311.4,
    "memo": 523.6,
    "bit_rows": 895.9
   },
   {
    "n": 16,
    "brute_force": null,
    "letter_balance": 521.4,
    "memo": 755.5,
    "bit_rows": 1509.5
   },
   {
    "n": 20,
    "brute_force": null,
    "letter_balance": 815.1,
    "memo": 995.3,
    "bit_rows": 2430.8
   },
   {
    "n": 30,
    "brute_force": null,
    "letter_balance": null,
    "memo": 2033,
    "bit_rows": 6074.4
   }
  ],
  "shuffled": [
   {
    "n": 4,
    "brute_force": 107.7,
    "letter_balance": 84.5,
    "memo": 122.6,
    "bit_rows": 122.9
   },
   {
    "n": 6,
    "brute_force": 778.7,
    "letter_balance": 136.1,
    "memo": 179.5,
    "bit_rows": 215.1
   },
   {
    "n": 8,
    "brute_force": 10463.1,
    "letter_balance": 201.2,
    "memo": 250.2,
    "bit_rows": 456.5
   },
   {
    "n": 10,
    "brute_force": 158628.7,
    "letter_balance": 289.6,
    "memo": 436.7,
    "bit_rows": 651.3
   },
   {
    "n": 12,
    "brute_force": null,
    "letter_balance": 483.2,
    "memo": 540.9,
    "bit_rows": 900.4
   },
   {
    "n": 16,
    "brute_force": null,
    "letter_balance": 1549.2,
    "memo": 806.5,
    "bit_rows": 1505
   },
   {
    "n": 20,
    "brute_force": null,
    "letter_balance": 2277.8,
    "memo": 1036,
    "bit_rows": 2455
   },
   {
    "n": 30,
    "brute_force": null,
    "letter_balance": null,
    "memo": 1812.3,
    "bit_rows": 6203.8
   }
  ],
  "blocks": [
   {
    "n": 4,
    "brute_force": 193.1,
    "letter_balance": 92.9,
    "memo": 123.1,
    "bit_rows": 141
   },
   {
    "n": 6,
    "brute_force": 1138.7,
    "letter_balance": 152.2,
    "memo": 177.3,
    "bit_rows": 214.9
   },
   {
    "n": 8,
    "brute_force": 17254.2,
    "letter_balance": 216.3,
    "memo": 248.5,
    "bit_rows": 452.5
   },
   {
    "n": 10,
    "brute_force": 158392.3,
    "letter_balance": 702.1,
    "memo": 540.8,
    "bit_rows": 650.9
   },
   {
    "n": 12,
    "brute_force": null,
    "letter_balance": 725.8,
    "memo": 623,
    "bit_rows": 891.9
   },
   {
    "n": 16,
    "brute_force": null,
    "letter_balance": 3226.9,
    "memo": 1194,
    "bit_rows": 1519.9
   },
   {
    "n": 20,
    "brute_force": null,
    "letter_balance": 13135.5,
    "memo": 2071.8,
    "bit_rows": 2438.2
   },
   {
    "n": 30,
    "brute_force": null,
    "letter_balance": null,
    "memo": 6800.1,
    "bit_rows": 6363.8
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Strings",
     "tekst.html"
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
     "Counting",
     "prebrojavanje.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Interval DP",
     "dp-po-intervalima.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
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
     "Array",
     "niz.html"
    ],
    [
     "String",
     "string.html"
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
     "as_bytes",
     "as-bytes.html"
    ],
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "Lifetimes",
     "zivotni-vek.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_at_mut",
     "split-at-mut.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
