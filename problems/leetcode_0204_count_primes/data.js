// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "linear_sieve": "/// Za svaki broj i precrtava i · p, za proste p do najmanjeg činioca i.\npub fn count_primes(n: i32) -> i32 {\n    if n < 3 {\n        return 0;\n    }\n    let n = n as usize;\n    // mesto i je broj 2i + 1, kao i u običnom situ\n    let mut crossed = vec![false; n / 2];\n    let mut odd_primes = Vec::new();\n    for i in (3..n).step_by(2) {\n        if !crossed[i / 2] {\n            odd_primes.push(i);\n        }\n        for &p in &odd_primes {\n            if i * p >= n {\n                break;\n            }\n            crossed[i * p / 2] = true;\n            // p je najmanji činilac broja i. Za sledeći prost q bi\n            // i · q imao manji činilac p, pa nije na redu ovde\n            if i % p == 0 {\n                break;\n            }\n        }\n    }\n    // još jedan za broj 2\n    odd_primes.len() as i32 + 1\n}\n",
  "segmented_sieve": "/// Precrtava blok po blok, i pamti dokle je stigao svaki prost broj.\npub fn count_primes(n: i32) -> i32 {\n    // blok staje u najbržu memoriju procesora i pokriva 65.536 brojeva\n    const BLOCK: usize = 1 << 15;\n    if n < 3 {\n        return 0;\n    }\n    let n = n as usize;\n    // mesto i je broj 2i + 1\n    let half = n / 2;\n    let mut crossed = vec![false; BLOCK.min(half)];\n\n    // Prvi blok je obično sito. Koren iz n je mnogo manji od bloka, pa\n    // se tu nađu svi prosti brojevi kojima se precrtava.\n    let mut marks = Vec::new();\n    let mut p = 3;\n    while p * p < n {\n        if !crossed[p / 2] {\n            let mut at = p * p / 2;\n            while at < crossed.len() {\n                crossed[at] = true;\n                at += p;\n            }\n            // `at` je prvi umnožak iza bloka: odatle se nastavlja\n            marks.push((p, at));\n        }\n        p += 2;\n    }\n    // mesto 0 je broj 1, i broji se umesto broja 2\n    let mut count = crossed.iter().filter(|&&gone| !gone).count();\n\n    for start in (BLOCK..half).step_by(BLOCK) {\n        // ista memorija za svaki blok; poslednji ume da bude kraći\n        let block = &mut crossed[..BLOCK.min(half - start)];\n        block.fill(false);\n        for (p, next) in &mut marks {\n            // mesto u bloku; u promenljivoj, da se ne upisuje u marks\n            // posle svakog precrtavanja\n            let mut at = *next - start;\n            while at < block.len() {\n                block[at] = true;\n                at += *p;\n            }\n            *next = start + at;\n        }\n        count += block.iter().filter(|&&gone| !gone).count();\n    }\n    count as i32\n}\n",
  "sieve": "/// Precrta umnoške svakog prostog broja, pa prebroji šta je ostalo.\npub fn count_primes(n: i32) -> i32 {\n    // ispod 3 nema neparnog prostog, a ni broja 2 (2 < 2 ne važi)\n    if n < 3 {\n        return 0;\n    }\n    let n = n as usize;\n    // mesto i je broj 2i + 1, pa je mesto broja m jednako m / 2\n    let mut crossed = vec![false; n / 2];\n    let mut p = 3;\n    // složen broj ispod n ima činilac ispod korena iz n\n    while p * p < n {\n        if !crossed[p / 2] {\n            // manji umnošci imaju manji činilac i već su precrtani;\n            // korak p po mestima je 2p po brojevima: samo neparni\n            for slot in crossed[p * p / 2..].iter_mut().step_by(p) {\n                *slot = true;\n            }\n        }\n        p += 2;\n    }\n    // na mestu 0 je broj 1: nije prost, ali se broji umesto broja 2,\n    // koji u nizu nema svoje mesto\n    crossed.iter().filter(|&&gone| !gone).count() as i32\n}\n",
  "trial_division": "/// Broji brojeve ispod n koje ne deli ništa od 2 do korena.\npub fn count_primes(n: i32) -> i32 {\n    let is_prime = |k: i32| {\n        // ako je k = a · b, manji činilac nije veći od korena iz k;\n        // `<=`, jer kvadrat prostog broja deli samo njegov koren\n        (2..).take_while(|d| d * d <= k).all(|d| k % d != 0)\n    };\n    // opseg 2..n je prazan za n do 2, pa poseban slučaj ne treba\n    (2..n).filter(|&k| is_prime(k)).count() as i32\n}\n"
 },
 "bench": {
  "time": [
   {
    "n": 100,
    "trial_division": 1033.3,
    "sieve": 77.3,
    "linear_sieve": 527.1,
    "segmented_sieve": 118.7
   },
   {
    "n": 1000,
    "trial_division": 23397.7,
    "sieve": 430.3,
    "linear_sieve": 4026.9,
    "segmented_sieve": 510.2
   },
   {
    "n": 10000,
    "trial_division": 556322.9,
    "sieve": 3591.4,
    "linear_sieve": 42296.5,
    "segmented_sieve": 3352.1
   },
   {
    "n": 65536,
    "trial_division": 7010984.4,
    "sieve": 23011,
    "linear_sieve": 326758.3,
    "segmented_sieve": 23135.2
   },
   {
    "n": 100000,
    "trial_division": 12491321.9,
    "sieve": 59033.5,
    "linear_sieve": 532866.1,
    "segmented_sieve": 42034.6
   },
   {
    "n": 1000000,
    "trial_division": 302649320.5,
    "sieve": 1044128.6,
    "linear_sieve": 5167513.5,
    "segmented_sieve": 623337.9
   },
   {
    "n": 2000000,
    "trial_division": 798729076,
    "sieve": 2358739,
    "linear_sieve": 10588817,
    "segmented_sieve": 1315136.9
   },
   {
    "n": 5000000,
    "trial_division": 2902041984,
    "sieve": 6532669.5,
    "linear_sieve": 26517998,
    "segmented_sieve": 3449618
   }
  ],
  "memory": [
   {
    "n": 100,
    "trial_division": 0,
    "sieve": 50,
    "linear_sieve": 434,
    "segmented_sieve": 114
   },
   {
    "n": 1000,
    "trial_division": 0,
    "sieve": 500,
    "linear_sieve": 3572,
    "segmented_sieve": 884
   },
   {
    "n": 10000,
    "trial_division": 0,
    "sieve": 5000,
    "linear_sieve": 29576,
    "segmented_sieve": 5768
   },
   {
    "n": 65536,
    "trial_division": 0,
    "sieve": 32768,
    "linear_sieve": 131072,
    "segmented_sieve": 34304
   },
   {
    "n": 100000,
    "trial_division": 0,
    "sieve": 50000,
    "linear_sieve": 246608,
    "segmented_sieve": 34304
   },
   {
    "n": 1000000,
    "trial_division": 0,
    "sieve": 500000,
    "linear_sieve": 2072864,
    "segmented_sieve": 38912
   },
   {
    "n": 2000000,
    "trial_division": 0,
    "sieve": 1000000,
    "linear_sieve": 4145728,
    "segmented_sieve": 38912
   },
   {
    "n": 5000000,
    "trial_division": 0,
    "sieve": 2500000,
    "linear_sieve": 8791456,
    "segmented_sieve": 45056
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
     "Sieve",
     "sito.html"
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
     "any and all",
     "any-i-all.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "fill",
     "fill.html"
    ],
    [
     "push and pop",
     "push-i-pop.html"
    ],
    [
     "step_by",
     "step-by.html"
    ],
    [
     "take_while",
     "take-while.html"
    ]
   ]
  ]
 ]
};
