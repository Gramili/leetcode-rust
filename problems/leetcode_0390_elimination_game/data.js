// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bits": "/// Prolaz i pomera prvog za 2^i: sleva uvek, zdesna ako je bit i u n jedan.\npub fn last_remaining(n: i32) -> i32 {\n    // jedinice na mestima 0, 2, 4...: to su prolazi sleva\n    const FROM_LEFT: i32 = 0x5555_5555;\n    // prolaza ima koliko i bitova ispod najvišeg\n    let passes = n.ilog2();\n    let below_top = (1 << passes) - 1;\n    1 + ((n | FROM_LEFT) & below_top)\n}\n",
  "mirror": "/// Ostaju 2, 4, 6..., dakle upola manji spisak, a kreće se zdesna.\npub fn last_remaining(n: i32) -> i32 {\n    /// Ko ostaje od 1, 2, ..., n kad prvi prolaz ide sleva.\n    fn survivor(n: i32) -> i32 {\n        if n == 1 {\n            return 1;\n        }\n        // koliko brojeva preživi prvi prolaz\n        let half = n / 2;\n        // igra koja kreće zdesna je ona sleva, viđena u ogledalu\n        2 * (half + 1 - survivor(half))\n    }\n    survivor(n)\n}\n",
  "remove_from_list": "/// Umesto da se čita čas s jedne, čas s druge strane, okreće se spisak.\npub fn last_remaining(n: i32) -> i32 {\n    let mut list: Vec<i32> = (1..=n).collect();\n    while list.len() > 1 {\n        // otpada prvi, treći, peti...; ostaju mesta 1, 3, 5...\n        list = list.into_iter().skip(1).step_by(2).collect();\n        // sledeći prolaz kreće s drugog kraja\n        list.reverse();\n    }\n    list[0]\n}\n",
  "track_head": "/// Preostali su uvek head, head + step, head + 2 · step i tako dalje.\npub fn last_remaining(n: i32) -> i32 {\n    let (mut head, mut step, mut left) = (1, 1, n);\n    let mut from_left = true;\n    while left > 1 {\n        // sleva prvi uvek otpada, a zdesna samo ako je preostalih neparno\n        if from_left || left % 2 == 1 {\n            head += step;\n        }\n        // između dva preostala nestao je po jedan\n        step *= 2;\n        left /= 2;\n        from_left = !from_left;\n    }\n    head\n}\n"
 },
 "bench": {
  "game": [
   {
    "n": 1,
    "remove_from_list": 17.5,
    "track_head": 2.4,
    "mirror": 2.9,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 10,
    "remove_from_list": 75,
    "track_head": 8.2,
    "mirror": 9.9,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 100,
    "remove_from_list": 247.9,
    "track_head": 11.6,
    "mirror": 13.4,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 1000,
    "remove_from_list": 1527.7,
    "track_head": 14.5,
    "mirror": 16.1,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 10000,
    "remove_from_list": 12220.5,
    "track_head": 21,
    "mirror": 26.7,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 1000000,
    "remove_from_list": 1250341.8,
    "track_head": 28,
    "mirror": 40,
    "bits": 2.3,
    "empty": 1.9
   },
   {
    "n": 1000000000,
    "remove_from_list": null,
    "track_head": 41.7,
    "mirror": 61.6,
    "bits": 2.3,
    "empty": 1.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Josephus problem",
     "josifov-problem.html"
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
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Parity",
     "parnost.html"
    ],
    [
     "Recursion",
     "rekurzija.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ],
    [
     "Symmetry",
     "simetrija.html"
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
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ]
   ]
  ]
 ]
};
