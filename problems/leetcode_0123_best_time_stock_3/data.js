// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "every_split": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    /// Najveća zarada od jedne trgovine (zadatak 121).\n    fn one_trade(days: &[i32]) -> i32 {\n        let (mut cheapest, mut best) = (i32::MAX, 0);\n        for &price in days {\n            cheapest = cheapest.min(price);\n            best = best.max(price - cheapest);\n        }\n        best\n    }\n\n    // Granica 0 znači da je leva strana prazna: samo jedna trgovina.\n    (0..prices.len())\n        .map(|split| {\n            let (left, right) = prices.split_at(split);\n            one_trade(left) + one_trade(right)\n        })\n        .max()\n        .unwrap_or(0)\n}\n",
  "k_table": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    const TRADES: usize = 2;\n    // row[day]: najveća zarada do tog dana sa najviše t trgovina.\n    let mut row = vec![0; prices.len()];\n\n    for _ in 0..TRADES {\n        // Najbolje „zarada pre kupovine minus cena kupovine“ do sada.\n        let mut ready = i32::MIN;\n        let mut next = vec![0; prices.len()];\n        for (day, &price) in prices.iter().enumerate() {\n            ready = ready.max(row[day] - price);\n            let previous = if day > 0 { next[day - 1] } else { 0 };\n            next[day] = previous.max(ready + price);\n        }\n        row = next;\n    }\n    row.last().copied().unwrap_or(0)\n}\n",
  "prefix_suffix": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    let n = prices.len();\n    // until[i]: najbolja jedna trgovina koja se završi najkasnije dana i.\n    let mut until = vec![0; n];\n    let (mut cheapest, mut best) = (i32::MAX, 0);\n    for (day, &price) in prices.iter().enumerate() {\n        cheapest = cheapest.min(price);\n        best = best.max(price - cheapest);\n        until[day] = best;\n    }\n\n    // Zdesna: najbolja trgovina koja počne najranije dana `day`.\n    let (mut dearest, mut after, mut total) = (i32::MIN, 0, 0);\n    for (day, &price) in prices.iter().enumerate().rev() {\n        dearest = dearest.max(price);\n        after = after.max(dearest - price);\n        total = total.max(until[day] + after);\n    }\n    total\n}\n",
  "states": "pub fn max_profit(prices: Vec<i32>) -> i32 {\n    // Pre prvog dana se ne može držati akcija; MIN to označava.\n    let (mut buy1, mut sell1) = (i32::MIN, 0);\n    let (mut buy2, mut sell2) = (i32::MIN, 0);\n\n    for &price in &prices {\n        // Svako stanje čita prethodno u lancu, već ažurirano za danas.\n        buy1 = buy1.max(-price);\n        sell1 = sell1.max(buy1 + price);\n        buy2 = buy2.max(sell1 - price);\n        sell2 = sell2.max(buy2 + price);\n    }\n    sell2\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_split": 205.3,
    "prefix_suffix": 74,
    "k_table": 132.8,
    "states": 36.2
   },
   {
    "n": 30,
    "every_split": 2041.1,
    "prefix_suffix": 142.8,
    "k_table": 231.5,
    "states": 87.2
   },
   {
    "n": 100,
    "every_split": 14306.5,
    "prefix_suffix": 413.5,
    "k_table": 889.4,
    "states": 264.8
   },
   {
    "n": 300,
    "every_split": 101717.5,
    "prefix_suffix": 1206.3,
    "k_table": 2548.2,
    "states": 785.8
   },
   {
    "n": 1000,
    "every_split": 1031438,
    "prefix_suffix": 3956.4,
    "k_table": 8479.2,
    "states": 2593.8
   },
   {
    "n": 3000,
    "every_split": 8998324.4,
    "prefix_suffix": 12236.4,
    "k_table": 25532.8,
    "states": 7746.6
   },
   {
    "n": 10000,
    "every_split": null,
    "prefix_suffix": 48999.2,
    "k_table": 92331.5,
    "states": 25715.2
   },
   {
    "n": 30000,
    "every_split": null,
    "prefix_suffix": 148453.5,
    "k_table": 276907.1,
    "states": 76991.2
   },
   {
    "n": 100000,
    "every_split": null,
    "prefix_suffix": 490602.4,
    "k_table": 918455.5,
    "states": 256174
   }
  ],
  "walk": [
   {
    "n": 10,
    "every_split": 214.8,
    "prefix_suffix": 72.5,
    "k_table": 128.6,
    "states": 36.1
   },
   {
    "n": 30,
    "every_split": 2261.6,
    "prefix_suffix": 143.3,
    "k_table": 228.9,
    "states": 87.3
   },
   {
    "n": 100,
    "every_split": 16148.8,
    "prefix_suffix": 407.1,
    "k_table": 609.7,
    "states": 265
   },
   {
    "n": 300,
    "every_split": 106771.6,
    "prefix_suffix": 1132.7,
    "k_table": 1694.9,
    "states": 786.7
   },
   {
    "n": 1000,
    "every_split": 1046483.4,
    "prefix_suffix": 3713.8,
    "k_table": 5590.3,
    "states": 2595.6
   },
   {
    "n": 3000,
    "every_split": 9057169.8,
    "prefix_suffix": 11060.8,
    "k_table": 16695.3,
    "states": 7744.8
   },
   {
    "n": 10000,
    "every_split": null,
    "prefix_suffix": 36814.5,
    "k_table": 55563.8,
    "states": 25708.2
   },
   {
    "n": 30000,
    "every_split": null,
    "prefix_suffix": 148182.9,
    "k_table": 268194.9,
    "states": 76744.3
   },
   {
    "n": 100000,
    "every_split": null,
    "prefix_suffix": 491370.6,
    "k_table": 919607.8,
    "states": 255187.6
   }
  ],
  "falling": [
   {
    "n": 10,
    "every_split": 167,
    "prefix_suffix": 72,
    "k_table": 128.8,
    "states": 36.2
   },
   {
    "n": 30,
    "every_split": 1886.7,
    "prefix_suffix": 143.4,
    "k_table": 230,
    "states": 87.1
   },
   {
    "n": 100,
    "every_split": 14706.5,
    "prefix_suffix": 408,
    "k_table": 608.3,
    "states": 265.5
   },
   {
    "n": 300,
    "every_split": 100907.4,
    "prefix_suffix": 1133.3,
    "k_table": 1693.2,
    "states": 785.7
   },
   {
    "n": 1000,
    "every_split": 1002750.9,
    "prefix_suffix": 3726.9,
    "k_table": 5588,
    "states": 2589.7
   },
   {
    "n": 3000,
    "every_split": 8817744.5,
    "prefix_suffix": 11104.6,
    "k_table": 16690.7,
    "states": 7743.7
   },
   {
    "n": 10000,
    "every_split": null,
    "prefix_suffix": 36876.9,
    "k_table": 55693.8,
    "states": 25767.6
   },
   {
    "n": 30000,
    "every_split": null,
    "prefix_suffix": 148488.4,
    "k_table": 268369.5,
    "states": 76933.9
   },
   {
    "n": 100000,
    "every_split": null,
    "prefix_suffix": 492199.9,
    "k_table": 924164.8,
    "states": 255213.8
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
     "Forward and backward passes",
     "dva-prolaza-u-suprotnim-smerovima.html"
    ],
    [
     "Prefix maxima",
     "prefiksni-maksimumi.html"
    ],
    [
     "Rolling array",
     "jedan-red-tabele.html"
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
     "const",
     "const.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "split_at",
     "split-at.html"
    ]
   ]
  ]
 ]
};
