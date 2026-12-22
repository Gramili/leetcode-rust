// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fee_search": "/// Vreme O(n log C), gde je C najveća cena; dodatna memorija O(1).\npub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {\n    /// Najveća zarada kad svaka trgovina košta `fee`, i koliko je\n    /// trgovina za nju najmanje potrebno. Broj trgovina je ovde negativan,\n    /// pa običan `max` nad parom kod iste zarade bira manje trgovina.\n    fn with_fee(prices: &[i32], fee: i32) -> (i32, i32) {\n        let (mut free, mut hold) = ((0, 0), (i32::MIN / 2, 0));\n        for &price in prices {\n            free = free.max((hold.0 + price, hold.1));\n            hold = hold.max((free.0 - price - fee, free.1 - 1));\n        }\n        (free.0, -free.1)\n    }\n\n    // kad je kazna kao najveća cena, nijedna trgovina se ne isplati\n    let dearest = prices.iter().fold(0, |top, &p| top.max(p));\n    let (mut low, mut high) = (0, dearest);\n    while low < high {\n        let fee = low + (high - low) / 2;\n        // veća kazna nikad ne traži više trgovina\n        if with_fee(&prices, fee).1 <= k {\n            high = fee;\n        } else {\n            low = fee + 1;\n        }\n    }\n    // najmanja dovoljna kazna; naplaćeno se na kraju vrati\n    with_fee(&prices, low).0 + low * k\n}\n",
  "states": "/// Vreme O(n · min(k, n/2)), dodatna memorija O(min(k, n/2)).\npub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {\n    // svaka trgovina troši bar dva dana, pa više od n/2 ne treba\n    let trades = (k as usize).min(prices.len() / 2);\n    // hold[t]: kupljeno t + 1 put, a prodato t puta; pre prvog dana\n    // je to nemoguće, i svaka prava vrednost će biti veća\n    let mut hold = vec![i32::MIN / 2; trades];\n    // free[t]: završeno je najviše t trgovina; bez trgovine ima 0\n    let mut free = vec![0; trades + 1];\n    for price in prices {\n        // prodaja zatvara trgovinu t i prelazi u free[t + 1]\n        for (cash, &held) in free[1..].iter_mut().zip(&hold) {\n            *cash = (*cash).max(held + price);\n        }\n        // kupovina otvara trgovinu t novcem koji je ostao posle t njih\n        for (held, &cash) in hold.iter_mut().zip(&free) {\n            *held = (*held).max(cash - price);\n        }\n    }\n    free[trades]\n}\n",
  "valley_peak": "/// Vreme O(n), dodatna memorija O(n).\npub fn max_profit(k: i32, prices: Vec<i32>) -> i32 {\n    let k = k as usize;\n    // par dolina i vrh zauzima dva dana; samo poslednji može jedan\n    let pairs = prices.len().div_ceil(2);\n    // otvorene trgovine (dolina, vrh), svaka unutar one ispod sebe\n    let mut open: Vec<(i32, i32)> = Vec::with_capacity(pairs);\n    let mut gains = Vec::with_capacity(pairs);\n    let mut days = prices.into_iter().peekable();\n    while let Some(mut valley) = days.next() {\n        // siđi do dna, pa se popni do vrha\n        while let Some(lower) = days.next_if(|&p| p <= valley) {\n            valley = lower;\n        }\n        let mut peak = valley;\n        while let Some(higher) = days.next_if(|&p| p >= peak) {\n            peak = higher;\n        }\n        // cena je pala ispod stare doline: ta trgovina je završena\n        while let Some((low, high)) = open.pop_if(|last| last.0 >= valley) {\n            gains.push(high - low);\n        }\n        // novi vrh je viši: produži staru trgovinu do njega, a prekid\n        // na padu između njih zapiši kao poseban dobitak\n        while let Some((low, high)) = open.pop_if(|last| last.1 <= peak) {\n            gains.push(high - valley);\n            valley = low;\n        }\n        open.push((valley, peak));\n    }\n    gains.extend(open.iter().map(|(low, high)| high - low));\n    // redosled nije važan, samo koji su među k najvećih\n    if k < gains.len() {\n        gains.select_nth_unstable_by(k, |a, b| b.cmp(a));\n        gains.truncate(k);\n    }\n    gains.iter().sum()\n}\n"
 },
 "bench": {
  "k2": [
   {
    "n": 10,
    "states": 148.3,
    "fee_search": 690.3,
    "valley_peak": 167.5
   },
   {
    "n": 30,
    "states": 293.2,
    "fee_search": 1539.8,
    "valley_peak": 401.6
   },
   {
    "n": 100,
    "states": 775.3,
    "fee_search": 4136,
    "valley_peak": 1157.2
   },
   {
    "n": 300,
    "states": 2292.8,
    "fee_search": 11215.3,
    "valley_peak": 3042.8
   },
   {
    "n": 1000,
    "states": 7073.6,
    "fee_search": 35247.7,
    "valley_peak": 9619.2
   }
  ],
  "k10": [
   {
    "n": 10,
    "states": 182.4,
    "fee_search": 609.5,
    "valley_peak": 172.5
   },
   {
    "n": 30,
    "states": 463.6,
    "fee_search": 1707.2,
    "valley_peak": 343.3
   },
   {
    "n": 100,
    "states": 1373.6,
    "fee_search": 4789,
    "valley_peak": 1184.8
   },
   {
    "n": 300,
    "states": 4027.1,
    "fee_search": 12365,
    "valley_peak": 3121
   },
   {
    "n": 1000,
    "states": 14088.2,
    "fee_search": 36351.2,
    "valley_peak": 9714.3
   }
  ],
  "k100": [
   {
    "n": 10,
    "states": 238.6,
    "fee_search": 860.6,
    "valley_peak": 184.2
   },
   {
    "n": 30,
    "states": 667.5,
    "fee_search": 1684.1,
    "valley_peak": 320.1
   },
   {
    "n": 100,
    "states": 3151.1,
    "fee_search": 5376.4,
    "valley_peak": 972
   },
   {
    "n": 300,
    "states": 17219.9,
    "fee_search": 16116.5,
    "valley_peak": 2862.7
   },
   {
    "n": 1000,
    "states": 58753,
    "fee_search": 48787.2,
    "valley_peak": 10201.3
   }
  ],
  "walk": [
   {
    "n": 10,
    "states": 180.6,
    "fee_search": 673.2,
    "valley_peak": 147.8
   },
   {
    "n": 30,
    "states": 678.8,
    "fee_search": 1947.1,
    "valley_peak": 299.9
   },
   {
    "n": 100,
    "states": 3373.9,
    "fee_search": 6086.3,
    "valley_peak": 881.5
   },
   {
    "n": 300,
    "states": 17224.6,
    "fee_search": 17874.5,
    "valley_peak": 2484
   },
   {
    "n": 1000,
    "states": 56547,
    "fee_search": 59292.4,
    "valley_peak": 9066.8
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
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
     "Lagrangian relaxation",
     "kazna-umesto-ogranicenja.html"
    ],
    [
     "Monotonic stack",
     "monotoni-stek.html"
    ],
    [
     "Quickselect",
     "izbor-k-tog-elementa.html"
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
     "Stack",
     "stek.html"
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
     "extend",
     "extend.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "i32::MIN and i32::MAX",
     "min-max.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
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
