// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    /// Najveća zarada od ostatka dana; `paid` je cena akcije u ruci.\n    fn best(days: &[i32], paid: Option<i32>) -> i32 {\n        let Some((&price, rest)) = days.split_first() else {\n            // Dani su prošli; akcija koja ostane u ruci ne vredi ništa.\n            return 0;\n        };\n        let wait = best(rest, paid);\n        let trade = match paid {\n            None => best(rest, Some(price)),\n            Some(cost) => price - cost + best(rest, None),\n        };\n        wait.max(trade)\n    }\n    best(&prices, None)\n}\n",
  "rises": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    prices\n        .windows(2)\n        // Pad se preskače: tog dana se akcija ne drži.\n        .map(|day| (day[1] - day[0]).max(0))\n        .sum()\n}\n",
  "states": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    // Prvog dana: ili se ništa ne kupi, ili se kupi po prvoj ceni.\n    let (mut free, mut hold) = (0, -prices[0]);\n\n    for &price in &prices[1..] {\n        // Oba nova stanja se računaju iz jučerašnjih.\n        (free, hold) = (free.max(hold + price), hold.max(free - price));\n    }\n    free\n}\n",
  "valleys_peaks": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let last = prices.len() - 1;\n    let (mut day, mut total) = (0, 0);\n\n    while day < last {\n        // Silazi dok cena pada ili stoji: tu je dno doline.\n        while day < last && prices[day + 1] <= prices[day] {\n            day += 1;\n        }\n        let valley = prices[day];\n        // Penji se dok cena raste: tu je vrh.\n        while day < last && prices[day + 1] > prices[day] {\n            day += 1;\n        }\n        total += prices[day] - valley;\n    }\n    total\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 5305.6,
    "valleys_peaks": 61.2,
    "states": 24,
    "rises": 16.2
   },
   {
    "n": 20,
    "brute_force": 5441855.5,
    "valleys_peaks": 113.2,
    "states": 40.9,
    "rises": 22.2
   },
   {
    "n": 100,
    "brute_force": null,
    "valleys_peaks": 502.8,
    "states": 178.7,
    "rises": 45.5
   },
   {
    "n": 300,
    "brute_force": null,
    "valleys_peaks": 1477.2,
    "states": 526.2,
    "rises": 119.9
   },
   {
    "n": 1000,
    "brute_force": null,
    "valleys_peaks": 4895,
    "states": 1747.6,
    "rises": 361.1
   },
   {
    "n": 3000,
    "brute_force": null,
    "valleys_peaks": 14618.1,
    "states": 5230.5,
    "rises": 1035.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "valleys_peaks": 49102.4,
    "states": 17361.3,
    "rises": 3435
   },
   {
    "n": 30000,
    "brute_force": null,
    "valleys_peaks": 147205.2,
    "states": 51510.7,
    "rises": 9968.9
   }
  ],
  "walk": [
   {
    "n": 10,
    "brute_force": 5300,
    "valleys_peaks": 64.2,
    "states": 24,
    "rises": 16.2
   },
   {
    "n": 20,
    "brute_force": 5442176.1,
    "valleys_peaks": 120.9,
    "states": 40.8,
    "rises": 22.1
   },
   {
    "n": 100,
    "brute_force": null,
    "valleys_peaks": 548.3,
    "states": 178.8,
    "rises": 46.1
   },
   {
    "n": 300,
    "brute_force": null,
    "valleys_peaks": 1624.7,
    "states": 527.3,
    "rises": 119.7
   },
   {
    "n": 1000,
    "brute_force": null,
    "valleys_peaks": 5388.6,
    "states": 1747.3,
    "rises": 361.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "valleys_peaks": 16135.2,
    "states": 5230.5,
    "rises": 1036.2
   },
   {
    "n": 10000,
    "brute_force": null,
    "valleys_peaks": 53885.2,
    "states": 17360.1,
    "rises": 3432.9
   },
   {
    "n": 30000,
    "brute_force": null,
    "valleys_peaks": 161207.7,
    "states": 51531.7,
    "rises": 9997.1
   }
  ],
  "falling": [
   {
    "n": 10,
    "brute_force": 5298.5,
    "valleys_peaks": 25.2,
    "states": 24,
    "rises": 16.3
   },
   {
    "n": 20,
    "brute_force": 5441128.7,
    "valleys_peaks": 40.9,
    "states": 40.9,
    "rises": 21.6
   },
   {
    "n": 100,
    "brute_force": null,
    "valleys_peaks": 158.6,
    "states": 178.7,
    "rises": 45.6
   },
   {
    "n": 300,
    "brute_force": null,
    "valleys_peaks": 447.4,
    "states": 526.5,
    "rises": 119.4
   },
   {
    "n": 1000,
    "brute_force": null,
    "valleys_peaks": 1456.1,
    "states": 1744.2,
    "rises": 361.3
   },
   {
    "n": 3000,
    "brute_force": null,
    "valleys_peaks": 4330.8,
    "states": 5231.4,
    "rises": 1037.6
   },
   {
    "n": 10000,
    "brute_force": null,
    "valleys_peaks": 14395.1,
    "states": 17343.9,
    "rises": 3420
   },
   {
    "n": 30000,
    "brute_force": null,
    "valleys_peaks": 42606.9,
    "states": 51702.7,
    "rises": 9981.1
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Greedy",
     "pohlepni-izbor.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "State machine DP",
     "dp-sa-stanjima.html"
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
     "let else",
     "let-else.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "Slice",
     "isecak.html"
    ],
    [
     "split_first and split_last",
     "split-first.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "windows",
     "windows.html"
    ]
   ]
  ]
 ]
};
