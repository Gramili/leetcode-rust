// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "down_from_root": "/// Kreće od celog dela korena, jer šira strana ne bi bila širina.\npub fn construct_rectangle(area: i32) -> Vec<i32> {\n    // f64 tačno čuva svaki i32, pa je i ceo deo korena tačan\n    let mut width = f64::from(area).sqrt() as i32;\n    // najkasnije kod 1 ostatak je nula, pa petlja mora da stane\n    while area % width != 0 {\n        width -= 1;\n    }\n    vec![area / width, width]\n}\n",
  "every_width": "/// Širina ne sme da pređe dužinu, a od takvih je najbolja najveća.\npub fn construct_rectangle(area: i32) -> Vec<i32> {\n    let mut best = 1;\n    for width in 1..=area {\n        // deljivo bez ostatka znači da postoji cela dužina\n        if area % width == 0 && width <= area / width {\n            // širine rastu, pa je svaka nova bliža kvadratu\n            best = width;\n        }\n    }\n    vec![area / best, best]\n}\n",
  "prime_factors": "/// Deli dok može, pa je granica koren ostatka, a ne cele površine.\npub fn construct_rectangle(area: i32) -> Vec<i32> {\n    let root = f64::from(area).sqrt() as i32;\n    // svi delioci do korena, od činilaca izvađenih do sada\n    let mut divisors = Vec::with_capacity(64);\n    divisors.push(1);\n    let mut rest = area;\n    let mut prime = 2;\n    while rest > 1 {\n        if prime * prime > rest {\n            // nema manjeg činioca, dakle ostatak je i sam prost\n            prime = rest;\n        }\n        let known = divisors.len();\n        let mut power = 1;\n        while rest % prime == 0 {\n            rest /= prime;\n            power *= prime;\n            // preveliki stepen ne može da bude deo širine\n            if power <= root {\n                for i in 0..known {\n                    let next = divisors[i] * power;\n                    if next <= root {\n                        divisors.push(next);\n                    }\n                }\n            }\n        }\n        // posle dvojke dolaze samo neparni\n        prime += if prime == 2 { 1 } else { 2 };\n    }\n    let width = divisors.into_iter().fold(1, i32::max);\n    vec![area / width, width]\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 100,
    "every_width": 413.1,
    "down_from_root": 69.5,
    "prime_factors": 118.3,
    "odd_down": 66.3
   },
   {
    "n": 1000,
    "every_width": 3788.6,
    "down_from_root": 121.1,
    "prime_factors": 152.8,
    "odd_down": 102.7
   },
   {
    "n": 10000,
    "every_width": 38075.2,
    "down_from_root": 284.4,
    "prime_factors": 216.2,
    "odd_down": 221.1
   },
   {
    "n": 100000,
    "every_width": 386042.7,
    "down_from_root": 831.9,
    "prime_factors": 356.4,
    "odd_down": 614.1
   },
   {
    "n": 1000000,
    "every_width": 3738944,
    "down_from_root": 2590.2,
    "prime_factors": 693.3,
    "odd_down": 1891.9
   },
   {
    "n": 10000000,
    "every_width": 37891854.2,
    "down_from_root": 8138.8,
    "prime_factors": 1581.2,
    "odd_down": 5948.6
   }
  ],
  "prime": [
   {
    "n": 100,
    "every_width": 403.4,
    "down_from_root": 79.1,
    "prime_factors": 87.2,
    "odd_down": 57.7
   },
   {
    "n": 1000,
    "every_width": 3788.7,
    "down_from_root": 167.5,
    "prime_factors": 139.5,
    "odd_down": 108.8
   },
   {
    "n": 10000,
    "every_width": 37505.4,
    "down_from_root": 427.3,
    "prime_factors": 277.5,
    "odd_down": 240.8
   },
   {
    "n": 100000,
    "every_width": 363918,
    "down_from_root": 1251.5,
    "prime_factors": 715.8,
    "odd_down": 650.7
   },
   {
    "n": 1000000,
    "every_width": 3675671,
    "down_from_root": 3833.8,
    "prime_factors": 2097.9,
    "odd_down": 1950.8
   },
   {
    "n": 10000000,
    "every_width": 35232673.2,
    "down_from_root": 12009.7,
    "prime_factors": 6458.3,
    "odd_down": 6055.8
   }
  ],
  "twice": [
   {
    "n": 100,
    "every_width": 416.4,
    "down_from_root": 73.9,
    "prime_factors": 89.4,
    "odd_down": 75.1
   },
   {
    "n": 1000,
    "every_width": 3770.8,
    "down_from_root": 162.5,
    "prime_factors": 128.6,
    "odd_down": 164.1
   },
   {
    "n": 10000,
    "every_width": 37339.5,
    "down_from_root": 424.9,
    "prime_factors": 226.7,
    "odd_down": 425.3
   },
   {
    "n": 100000,
    "every_width": 375619.4,
    "down_from_root": 1245,
    "prime_factors": 535.8,
    "odd_down": 1240.7
   },
   {
    "n": 1000000,
    "every_width": 3676928,
    "down_from_root": 3838.9,
    "prime_factors": 1512.7,
    "odd_down": 3820.9
   },
   {
    "n": 10000000,
    "every_width": 36490156,
    "down_from_root": 12024.7,
    "prime_factors": 4603,
    "odd_down": 12050.9
   }
  ],
  "square": [
   {
    "n": 100,
    "every_width": 404.8,
    "down_from_root": 36.8,
    "prime_factors": 122.8,
    "odd_down": 38.3
   },
   {
    "n": 1000,
    "every_width": 3591.8,
    "down_from_root": 37.4,
    "prime_factors": 155.6,
    "odd_down": 38.9
   },
   {
    "n": 10000,
    "every_width": 36898.5,
    "down_from_root": 37.4,
    "prime_factors": 216.3,
    "odd_down": 38.9
   },
   {
    "n": 100000,
    "every_width": 367053.8,
    "down_from_root": 37.4,
    "prime_factors": 360.5,
    "odd_down": 38.9
   },
   {
    "n": 1000000,
    "every_width": 4057317.5,
    "down_from_root": 37.4,
    "prime_factors": 693.7,
    "odd_down": 38.9
   },
   {
    "n": 10000000,
    "every_width": 37191275.8,
    "down_from_root": 37.4,
    "prime_factors": 1620.5,
    "odd_down": 38.9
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
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Trial division",
     "probno-deljenje.html"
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
     "f64",
     "f64.html"
    ],
    [
     "fold",
     "fold.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
