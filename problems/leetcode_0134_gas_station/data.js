// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {\n    let n = gas.len();\n\n    'start: for start in 0..n {\n        let mut tank = 0;\n        // Stanice redom od početne, pa preko kraja niza nazad do nje.\n        for i in (start..n).chain(0..start) {\n            tank += gas[i] - cost[i];\n            // Gorivo je nestalo pre sledeće stanice: ovaj početak ne valja.\n            if tank < 0 {\n                continue 'start;\n            }\n        }\n        return start as i32;\n    }\n    -1\n}\n",
  "lowest_point": "pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {\n    // Zbir razlika od stanice 0, kao da se krenulo sa praznim rezervoarom\n    // i smelo da se ide u minus.\n    let mut sum = 0;\n    // Najmanji zbir do sada i stanica posle koje je dostignut.\n    let (mut lowest, mut after) = (0, 0);\n\n    for (i, (&g, &c)) in gas.iter().zip(&cost).enumerate() {\n        sum += g - c;\n        // Strogo manje: kod jednakih ostaje raniji, a to je isto mesto\n        // na krugu kao i kasniji.\n        if sum < lowest {\n            lowest = sum;\n            after = i + 1;\n        }\n    }\n    // Ukupno gorivo mora da pokrije ceo put, inače kruga nema.\n    if sum < 0 {\n        return -1;\n    }\n    // Posle poslednje stanice se kreće od stanice 0.\n    (after % gas.len()) as i32\n}\n",
  "reset": "pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {\n    // Višak goriva na celom krugu, i u rezervoaru od sadašnjeg početka.\n    let (mut total, mut tank) = (0, 0);\n    let mut start = 0;\n\n    for (i, (&g, &c)) in gas.iter().zip(&cost).enumerate() {\n        let gain = g - c;\n        total += gain;\n        tank += gain;\n        // Od `start` se ne stiže do i + 1, a ni od stanica između.\n        if tank < 0 {\n            start = i + 1;\n            tank = 0;\n        }\n    }\n    // Ako goriva ukupno ima dovoljno, poslednji početak je dobar.\n    if total >= 0 { start as i32 } else { -1 }\n}\n",
  "two_ends": "pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {\n    let n = gas.len();\n    // Deo puta ide od `start` preko kraja niza do `end`, bez `end`.\n    // Počinje kao samo poslednja stanica.\n    let mut start = n - 1;\n    let mut end = 0;\n    let mut tank = gas[start] - cost[start];\n\n    while end < start {\n        if tank >= 0 {\n            // Ima goriva: put se produži napred za jednu stanicu.\n            tank += gas[end] - cost[end];\n            end += 1;\n        } else {\n            // Nema: početak se pomeri unazad, pa ta stanica donese svoje.\n            start -= 1;\n            tank += gas[start] - cost[start];\n        }\n    }\n    // Deo je sada ceo krug, a `tank` je ukupan višak goriva.\n    if tank >= 0 { start as i32 } else { -1 }\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 57.6,
    "lowest_point": 33,
    "two_ends": 44.4,
    "reset": 31.6
   },
   {
    "n": 30,
    "brute_force": 166.9,
    "lowest_point": 59.8,
    "two_ends": 96.9,
    "reset": 66.2
   },
   {
    "n": 100,
    "brute_force": 543.1,
    "lowest_point": 158.3,
    "two_ends": 232.2,
    "reset": 192.1
   },
   {
    "n": 300,
    "brute_force": 2030.9,
    "lowest_point": 430.4,
    "two_ends": 607.1,
    "reset": 555.7
   },
   {
    "n": 1000,
    "brute_force": 8672.4,
    "lowest_point": 1354,
    "two_ends": 1787,
    "reset": 1796.5
   },
   {
    "n": 3000,
    "brute_force": 40585.1,
    "lowest_point": 3985.4,
    "two_ends": 5107.1,
    "reset": 5365
   },
   {
    "n": 10000,
    "brute_force": null,
    "lowest_point": 13142.9,
    "two_ends": 16480.6,
    "reset": 17761.1
   },
   {
    "n": 30000,
    "brute_force": null,
    "lowest_point": 38666,
    "two_ends": 48104,
    "reset": 52656
   },
   {
    "n": 100000,
    "brute_force": null,
    "lowest_point": 128741.8,
    "two_ends": 158628,
    "reset": 175333.8
   }
  ],
  "deficit": [
   {
    "n": 10,
    "brute_force": 126.4,
    "lowest_point": 30.3,
    "two_ends": 45.5,
    "reset": 31.6
   },
   {
    "n": 30,
    "brute_force": 429.4,
    "lowest_point": 57.5,
    "two_ends": 98.6,
    "reset": 66.5
   },
   {
    "n": 100,
    "brute_force": 1755.3,
    "lowest_point": 152.8,
    "two_ends": 231.3,
    "reset": 191
   },
   {
    "n": 300,
    "brute_force": 7508,
    "lowest_point": 413.7,
    "two_ends": 601.1,
    "reset": 546.8
   },
   {
    "n": 1000,
    "brute_force": 37161.9,
    "lowest_point": 1316.5,
    "two_ends": 1771.9,
    "reset": 1780.9
   },
   {
    "n": 3000,
    "brute_force": 181124.5,
    "lowest_point": 3909.7,
    "two_ends": 5082.5,
    "reset": 5311.7
   },
   {
    "n": 10000,
    "brute_force": null,
    "lowest_point": 12978.2,
    "two_ends": 16455.8,
    "reset": 17691.8
   },
   {
    "n": 30000,
    "brute_force": null,
    "lowest_point": 38666,
    "two_ends": 48216.7,
    "reset": 52654.2
   },
   {
    "n": 100000,
    "brute_force": null,
    "lowest_point": 128767.9,
    "two_ends": 158780.8,
    "reset": 175345.4
   }
  ],
  "halves": [
   {
    "n": 10,
    "brute_force": 61.9,
    "lowest_point": 33,
    "two_ends": 49.5,
    "reset": 31.6
   },
   {
    "n": 30,
    "brute_force": 197.1,
    "lowest_point": 60,
    "two_ends": 115.5,
    "reset": 66.5
   },
   {
    "n": 100,
    "brute_force": 973.2,
    "lowest_point": 156.7,
    "two_ends": 301.8,
    "reset": 191
   },
   {
    "n": 300,
    "brute_force": 7519.9,
    "lowest_point": 419.4,
    "two_ends": 895.6,
    "reset": 548.4
   },
   {
    "n": 1000,
    "brute_force": 71929.5,
    "lowest_point": 1322.9,
    "two_ends": 2682.4,
    "reset": 1784.1
   },
   {
    "n": 3000,
    "brute_force": 544742.3,
    "lowest_point": 3922.2,
    "two_ends": 8087.5,
    "reset": 5330.5
   },
   {
    "n": 10000,
    "brute_force": null,
    "lowest_point": 12963.9,
    "two_ends": 26502.5,
    "reset": 17704.5
   },
   {
    "n": 30000,
    "brute_force": null,
    "lowest_point": 38688.8,
    "two_ends": 77036.1,
    "reset": 52491.9
   },
   {
    "n": 100000,
    "brute_force": null,
    "lowest_point": 128798.4,
    "two_ends": 255170,
    "reset": 175316.2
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
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Prefix sums",
     "prefiksni-zbirovi.html"
    ],
    [
     "Simulation",
     "simulacija.html"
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
     "chain",
     "chain.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "Loop labels",
     "oznaka-petlje.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
