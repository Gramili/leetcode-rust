// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Skida poslednju cifru svakog broja dok ne ostane ništa.\npub fn count_digit_one(n: i32) -> i32 {\n    let mut total = 0;\n    // nula nema jedinicu, pa brojanje sme da krene od 1\n    for number in 1..=n {\n        let mut rest = number;\n        while rest > 0 {\n            // broje se cifre, a ne brojevi: 11 ovde dođe na red dvaput\n            if rest % 10 == 1 {\n                total += 1;\n            }\n            rest /= 10;\n        }\n    }\n    total\n}\n",
  "by_lead": "/// Brojevi do n se podele na blokove po vodećoj cifri broja n.\npub fn count_digit_one(n: i32) -> i32 {\n    let mut total = 0;\n    let mut rest = n;\n    while rest > 0 {\n        // koliko cifara ima iza vodeće, i koliko je brojeva u bloku\n        let lower = rest.ilog10();\n        let block = 10_i32.pow(lower);\n        let (lead, tail) = (rest / block, rest % block);\n        // svaka od nižih cifara je jedinica u desetini bloka; prvo se\n        // deli, jer 9 · 10^9 ne staje u i32\n        total += lead * (block / 10 * lower as i32);\n        // vodeća jedinica: ceo blok, ili samo brojevi do kraja opsega\n        total += if lead == 1 { tail + 1 } else { block };\n        // ostatak opsega su isti brojevi kao od 0 do tail\n        rest = tail;\n    }\n    total\n}\n",
  "by_place": "/// Brojač od 0 do n: na svakom mestu se cifre vrte u krug.\npub fn count_digit_one(n: i32) -> i32 {\n    // i64, jer za n = 10^9 vrednost mesta na kraju postane 10^10\n    let mut high = i64::from(n);\n    let (mut low, mut place, mut total) = (0, 1, 0);\n    while high > 0 {\n        // cifra prelazi sa leve strane na mesto koje se gleda\n        let digit = high % 10;\n        high /= 10;\n        // svaki pun krug ima `place` brojeva sa jedinicom na tom mestu\n        total += high * place;\n        // poslednji krug je stao na cifri `digit`\n        total += match digit {\n            // do jedinice nije ni stigao\n            0 => 0,\n            // stao je usred nje: završeci od 0 do low\n            1 => low + 1,\n            // prošao je celu\n            _ => place,\n        };\n        low += digit * place;\n        place *= 10;\n    }\n    total as i32\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "brute_force": 25.7,
    "by_lead": 12.8,
    "by_place": 7.6
   },
   {
    "n": 100,
    "brute_force": 307.9,
    "by_lead": 22.6,
    "by_place": 11.2
   },
   {
    "n": 1000,
    "brute_force": 4298.9,
    "by_lead": 32.6,
    "by_place": 15.4
   },
   {
    "n": 10000,
    "brute_force": 56571.4,
    "by_lead": 44.4,
    "by_place": 20.1
   },
   {
    "n": 100000,
    "brute_force": 684543.6,
    "by_lead": 52.9,
    "by_place": 24.3
   },
   {
    "n": 1000000,
    "brute_force": 7271516,
    "by_lead": 63.3,
    "by_place": 28.4
   },
   {
    "n": 10000000,
    "brute_force": 101630959,
    "by_lead": 73.7,
    "by_place": 33
   },
   {
    "n": 100000000,
    "brute_force": null,
    "by_lead": 84.7,
    "by_place": 37.6
   },
   {
    "n": 1000000000,
    "brute_force": null,
    "by_lead": 97.2,
    "by_place": 45.8
   }
  ],
  "small": [
   {
    "n": 10,
    "brute_force": 8.9,
    "by_lead": 11.6,
    "by_place": 9.8
   },
   {
    "n": 100,
    "brute_force": 77.3,
    "by_lead": 22.3,
    "by_place": 17.6
   },
   {
    "n": 1000,
    "brute_force": 1079.6,
    "by_lead": 32.1,
    "by_place": 25.1
   },
   {
    "n": 10000,
    "brute_force": 14606.6,
    "by_lead": 40.2,
    "by_place": 32.8
   },
   {
    "n": 100000,
    "brute_force": 186280.8,
    "by_lead": 50.2,
    "by_place": 40.5
   },
   {
    "n": 1000000,
    "brute_force": 2192838.5,
    "by_lead": 59.7,
    "by_place": 48
   },
   {
    "n": 10000000,
    "brute_force": 33924150,
    "by_lead": 69.4,
    "by_place": 55.9
   },
   {
    "n": 100000000,
    "brute_force": null,
    "by_lead": 79.6,
    "by_place": 66
   },
   {
    "n": 1000000000,
    "brute_force": null,
    "by_lead": 89.4,
    "by_place": 74.5
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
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
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "i64::from",
     "i64-from.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "match",
     "match.html"
    ]
   ]
  ]
 ]
};
