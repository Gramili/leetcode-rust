// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "check_each": "/// Prođe i kroz sve brojeve koji nisu ružni, a takvih je ogromna većina.\npub fn nth_ugly_number(n: i32) -> i32 {\n    /// Provera iz zadatka 263; brojevi su ovde uvek pozitivni.\n    fn is_ugly(mut rest: i32) -> bool {\n        for p in [2, 3, 5] {\n            while rest % p == 0 {\n                rest /= p;\n            }\n        }\n        rest == 1\n    }\n\n    let mut found = 0;\n    let mut x = 0;\n    while found < n {\n        x += 1;\n        if is_ugly(x) {\n            found += 1;\n        }\n    }\n    x\n}\n",
  "count": "/// Traži se najmanji x do kog ima bar n ružnih brojeva.\npub fn nth_ugly_number(n: i32) -> i32 {\n    /// Koliko ružnih brojeva nije veće od `x`, a da se ne nabrajaju.\n    fn up_to(x: u32) -> u32 {\n        let mut total = 0;\n        let mut fives = x; // x / 5^c\n        while fives > 0 {\n            let mut rest = fives; // x / 5^c / 3^b\n            while rest > 0 {\n                // stepeni dvojke 1, 2, 4, ... koji još staju\n                total += rest.ilog2() + 1;\n                rest /= 3;\n            }\n            fives /= 5;\n        }\n        total\n    }\n\n    let n = n as u32;\n    // prvo udvostručavaj dok ih ne bude dovoljno\n    let mut high = 1;\n    while up_to(high) < n {\n        high *= 2;\n    }\n    // odgovor je iznad prethodne granice, a nije iznad ove\n    let mut low = high / 2 + 1;\n    while low < high {\n        let mid = low + (high - low) / 2;\n        if up_to(mid) < n {\n            low = mid + 1;\n        } else {\n            high = mid;\n        }\n    }\n    low as i32\n}\n",
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\n/// Svaki ružan broj osim 1 je dva, tri ili pet puta neki manji ružan.\npub fn nth_ugly_number(n: i32) -> i32 {\n    // Reverse: na vrhu treba najmanji. Kandidati prelaze i32.\n    let mut heap = BinaryHeap::from([Reverse(1_i64)]);\n    let mut last = 0;\n    let mut found = 0;\n    while let Some(Reverse(x)) = heap.pop() {\n        if x == last {\n            continue; // isti broj je stigao i drugim putem\n        }\n        last = x;\n        found += 1;\n        if found == n {\n            break;\n        }\n        heap.extend([2, 3, 5].map(|p| Reverse(p * x)));\n    }\n    last as i32\n}\n",
  "three_pointers": "/// Pokazivač kaže koji ružan broj sada čeka množenje svojim činiocem.\npub fn nth_ugly_number(n: i32) -> i32 {\n    let n = n as usize;\n    let mut ugly = Vec::with_capacity(n);\n    ugly.push(1);\n    let (mut i2, mut i3, mut i5) = (0, 0, 0);\n    // trenutni proizvod svakog pokazivača\n    let (mut by2, mut by3, mut by5) = (2, 3, 5);\n    while ugly.len() < n {\n        let next = by2.min(by3).min(by5);\n        ugly.push(next);\n        // tri zasebna uslova: isti broj ume da stigne iz dva niza\n        if by2 == next {\n            i2 += 1;\n            by2 = 2 * ugly[i2];\n        }\n        if by3 == next {\n            i3 += 1;\n            by3 = 3 * ugly[i3];\n        }\n        if by5 == next {\n            i5 += 1;\n            by5 = 5 * ugly[i5];\n        }\n    }\n    ugly[n - 1]\n}\n"
 },
 "bench": {
  "n": [
   {
    "n": 1,
    "check_each": 7.7,
    "heap": 21.6,
    "count": 7.1,
    "three_pointers": 23.6,
    "once": 30.6,
    "products": 4265.7,
    "table": 4.3,
    "multiply": 20.9
   },
   {
    "n": 10,
    "check_each": 37.8,
    "heap": 298.2,
    "count": 60.2,
    "three_pointers": 47.5,
    "once": 228.5,
    "products": 5558.8,
    "table": 4.3,
    "multiply": 61.6
   },
   {
    "n": 50,
    "check_each": 787.8,
    "heap": 1569.3,
    "count": 273.2,
    "three_pointers": 162.6,
    "once": 817.2,
    "products": 5791.1,
    "table": 4.4,
    "multiply": 252.1
   },
   {
    "n": 100,
    "check_each": 5115.7,
    "heap": 3343,
    "count": 539.7,
    "three_pointers": 342.8,
    "once": 1596.1,
    "products": 6021.6,
    "table": 4.4,
    "multiply": 485.3
   },
   {
    "n": 1000,
    "check_each": 307795988,
    "heap": 61516.2,
    "count": 5971.6,
    "three_pointers": 3257.7,
    "once": 20717.8,
    "products": 7062.5,
    "table": 4.2,
    "multiply": 4772.3
   },
   {
    "n": 1690,
    "check_each": 12736218189,
    "heap": 114532.2,
    "count": 10230.8,
    "three_pointers": 5570.4,
    "once": 39547.3,
    "products": 6805,
    "table": 4.6,
    "multiply": 7937.8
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
    ],
    [
     "Smooth numbers",
     "glatki-brojevi.html"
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Exponential search",
     "eksponencijalna-pretraga.html"
    ],
    [
     "Merging sorted arrays",
     "spajanje-sortiranih-nizova.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "BinaryHeap",
     "binaryheap.html"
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
     "BinaryHeap",
     "binaryheap.html"
    ],
    [
     "extend",
     "extend.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "Reverse",
     "reverse.html"
    ],
    [
     "while let",
     "while-let.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
