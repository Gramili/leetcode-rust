// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "binary_search": "/// Za istu dužinu veća osnova znači veći broj, pa sme da se polovi.\npub fn smallest_good_base(n: String) -> String {\n    let n: u64 = n.parse().unwrap();\n    // vrednost zapisa od power + 1 jedinica; ako je ogromna, staje na MAX\n    let ones = |base: u64, power: u32| {\n        (0..power).fold(1_u64, |sum, _| sum.saturating_mul(base).saturating_add(1))\n    };\n    let bits = n.ilog2() + 1;\n    // više cifara znači manja osnova, zato od najduže dužine\n    for power in (2..bits).rev() {\n        // low je sigurno dovoljno mala, a high sigurno prevelika osnova\n        let (mut low, mut high) = (1, 1_u64 << bits.div_ceil(power));\n        while high - low > 1 {\n            let middle = (low + high) / 2;\n            if ones(middle, power) <= n {\n                low = middle;\n            } else {\n                high = middle;\n            }\n        }\n        // najveća osnova koja ne prelazi n mora da ga pogodi tačno\n        if low > 1 && ones(low, power) == n {\n            return low.to_string();\n        }\n    }\n    // dve jedinice: osnova n - 1 uvek važi\n    (n - 1).to_string()\n}\n",
  "every_base": "/// Prva osnova koja prođe je i najmanja.\npub fn smallest_good_base(n: String) -> String {\n    let n: u64 = n.parse().unwrap();\n    // ostatak je poslednja cifra, a količnik broj bez nje\n    let only_ones = |base: u64| {\n        let mut rest = n;\n        while rest % base == 1 {\n            rest /= base;\n        }\n        // sve cifre su skinute, i svaka je bila jedinica\n        rest == 0\n    };\n    // petlja sigurno staje: u osnovi n - 1 je zapis uvek „11“\n    let mut base = 2;\n    while !only_ones(base) {\n        base += 1;\n    }\n    base.to_string()\n}\n",
  "root": "/// Koren daje kandidata, a sabiranje celih brojeva proveri da li je tačan.\npub fn smallest_good_base(n: String) -> String {\n    let n: u64 = n.parse().unwrap();\n    let log = (n as f64).ln();\n    // više cifara znači manja osnova, zato od najduže dužine\n    for power in (2..=n.ilog2()).rev() {\n        // koren preko logaritma; kad dobra osnova postoji, koren je daleko\n        // od celog broja, pa greška tipa f64 ne može da je promeni\n        let base = (log / f64::from(power)).exp() as u64;\n        // 1, pa 11, pa 111 u toj osnovi; zbir je ispod 2n i staje u u64\n        let ones = (0..power).fold(1, |sum, _| sum * base + 1);\n        if ones == n {\n            return base.to_string();\n        }\n    }\n    // dve jedinice: osnova n - 1 uvek važi\n    (n - 1).to_string()\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 10,
    "every_base": 85.3,
    "binary_search": 63.8,
    "root": 89.3,
    "powf": 102.3,
    "integer_root": 88.5,
    "sqrt_cut": 57.8
   },
   {
    "n": 100,
    "every_base": 376,
    "binary_search": 172.5,
    "root": 147.5,
    "powf": 225.7,
    "integer_root": 343.4,
    "sqrt_cut": 105.4
   },
   {
    "n": 1000,
    "every_base": 3208.4,
    "binary_search": 373.7,
    "root": 225.3,
    "powf": 369,
    "integer_root": 769.7,
    "sqrt_cut": 214.8
   },
   {
    "n": 10000,
    "every_base": 31829.8,
    "binary_search": 683.2,
    "root": 313.2,
    "powf": 516.5,
    "integer_root": 1486,
    "sqrt_cut": 493.6
   },
   {
    "n": 100000,
    "every_base": 318919,
    "binary_search": 1102.7,
    "root": 401.4,
    "powf": 720.5,
    "integer_root": 2435.5,
    "sqrt_cut": 1300.6
   },
   {
    "n": 1000000,
    "every_base": 3271003.7,
    "binary_search": 1721.7,
    "root": 696.7,
    "powf": 886,
    "integer_root": 3433.9,
    "sqrt_cut": 3831.7
   },
   {
    "n": 1000000000,
    "every_base": null,
    "binary_search": 3601.4,
    "root": 811.8,
    "powf": 1339.9,
    "integer_root": 8241.1,
    "sqrt_cut": 115239.4
   },
   {
    "n": 1000000000000,
    "every_base": null,
    "binary_search": 6365.5,
    "root": 1225.2,
    "powf": 1958.6,
    "integer_root": 16796.7,
    "sqrt_cut": null
   },
   {
    "n": 1000000000000000000,
    "every_base": null,
    "binary_search": 14172.4,
    "root": 2411,
    "powf": 3553,
    "integer_root": 45621.3,
    "sqrt_cut": null
   }
  ],
  "repunit": [
   {
    "n": 10,
    "every_base": 71.6,
    "binary_search": 66,
    "root": 82.8,
    "powf": 86.8,
    "integer_root": 72.5,
    "sqrt_cut": 72
   },
   {
    "n": 100,
    "every_base": 110.7,
    "binary_search": 105.3,
    "root": 109.5,
    "powf": 131.1,
    "integer_root": 182,
    "sqrt_cut": 111.4
   },
   {
    "n": 1000,
    "every_base": 139.7,
    "binary_search": 166.5,
    "root": 136.5,
    "powf": 175.8,
    "integer_root": 326.9,
    "sqrt_cut": 140.9
   },
   {
    "n": 10000,
    "every_base": 182.2,
    "binary_search": 266.5,
    "root": 168,
    "powf": 226.5,
    "integer_root": 573.2,
    "sqrt_cut": 182.2
   },
   {
    "n": 100000,
    "every_base": 244.6,
    "binary_search": 394.5,
    "root": 201.5,
    "powf": 278.1,
    "integer_root": 888.7,
    "sqrt_cut": 246.6
   },
   {
    "n": 1000000,
    "every_base": 348.8,
    "binary_search": 522.1,
    "root": 227.6,
    "powf": 319,
    "integer_root": 1207.1,
    "sqrt_cut": 353.4
   },
   {
    "n": 1000000000,
    "every_base": null,
    "binary_search": 1052.4,
    "root": 315.8,
    "powf": 458.5,
    "integer_root": 2564,
    "sqrt_cut": 2063.6
   },
   {
    "n": 1000000000000,
    "every_base": null,
    "binary_search": 1944.5,
    "root": 454.6,
    "powf": 667.9,
    "integer_root": 5288.4,
    "sqrt_cut": null
   },
   {
    "n": 1000000000000000000,
    "every_base": null,
    "binary_search": 4030.9,
    "root": 795.8,
    "powf": 1117.8,
    "integer_root": 13325.9,
    "sqrt_cut": null
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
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
     "Binary search on the answer",
     "pretraga-po-odgovoru.html"
    ],
    [
     "Brute force",
     "gruba-sila.html"
    ],
    [
     "Geometric series",
     "geometrijski-zbir.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "String",
     "string.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "f64",
     "f64.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "parse",
     "parse.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "saturating_mul",
     "saturating-mul.html"
    ]
   ]
  ]
 ]
};
