// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "full_table": "/// Koliko ima prostih brojeva do n, zajedno sa n.\npub fn count(n: usize) -> usize {\n    if n < 2 {\n        return 0;\n    }\n    // Mesto m odgovara broju m, zato je dužina n + 1.\n    let mut crossed = vec![false; n + 1];\n    let mut p = 2;\n    // Najmanji činilac složenog broja nije veći od njegovog korena.\n    while p * p <= n {\n        if !crossed[p] {\n            // Manji umnošci imaju činilac manji od p i već su precrtani.\n            let mut multiple = p * p;\n            while multiple <= n {\n                crossed[multiple] = true;\n                multiple += p;\n            }\n        }\n        p += 1;\n    }\n    // Brojevi 0 i 1 nisu prosti, a niko ih nije precrtao.\n    crossed[2..].iter().filter(|&&gone| !gone).count()\n}\n",
  "odd_bits": "/// Koliko ima prostih brojeva do n, zajedno sa n.\npub fn count(n: usize) -> usize {\n    if n < 2 {\n        return 0;\n    }\n    // Bit i predstavlja broj 2i + 1, a osam bitova staje u bajt.\n    let slots = n.div_ceil(2);\n    let mut crossed = vec![0u8; slots.div_ceil(8)];\n    let mut p = 3;\n    while p * p <= n {\n        let own = p / 2;\n        if crossed[own / 8] & (1 << (own % 8)) == 0 {\n            // Skok za p bitova je skok za 2p brojeva: parne preskače.\n            let mut slot = p * p / 2;\n            while slot < slots {\n                crossed[slot / 8] |= 1 << (slot % 8);\n                slot += p;\n            }\n        }\n        p += 2;\n    }\n    // Bit 0 je broj 1. Nije prost, ali se broji umesto broja 2.\n    let gone: usize = crossed.iter().map(|b| b.count_ones() as usize).sum();\n    slots - gone\n}\n",
  "segmented": "/// Koliko ima prostih brojeva do n, zajedno sa n.\npub fn count(n: usize) -> usize {\n    count_in_blocks(n, 32 * 1024)\n}\n\n/// Isto, sa zadatom dužinom segmenta u bajtovima.\npub fn count_in_blocks(n: usize, bytes: usize) -> usize {\n    if n < 2 {\n        return 0;\n    }\n    // Bit i predstavlja broj 2i + 1.\n    let slots = n.div_ceil(2);\n    // Uz svaki prost do korena pamti se njegov sledeći umnožak.\n    let mut marks: Vec<(usize, usize)> = odd_primes(n.isqrt())\n        .into_iter()\n        .map(|p| (p, p * p / 2))\n        .collect();\n\n    let mut block = vec![0u8; bytes.min(slots.div_ceil(8))];\n    let bits = block.len() * 8;\n    let mut count = slots;\n    for start in (0..slots).step_by(bits) {\n        // Ista memorija za svaki deo; poslednji ume da bude kraći.\n        block.fill(0);\n        let len = bits.min(slots - start);\n        for (p, next) in &mut marks {\n            let mut at = *next - start;\n            while at < len {\n                block[at / 8] |= 1 << (at % 8);\n                at += *p;\n            }\n            // Prvi umnožak iza ovog dela čeka naredni.\n            *next = start + at;\n        }\n        let gone: u32 = block.iter().map(|b| b.count_ones()).sum();\n        count -= gone as usize;\n    }\n    count\n}\n\n/// Neparni prosti brojevi do `limit`, običnim sitom.\nfn odd_primes(limit: usize) -> Vec<usize> {\n    let mut crossed = vec![false; limit + 1];\n    let mut primes = Vec::new();\n    for p in (3..=limit).step_by(2) {\n        if !crossed[p] {\n            primes.push(p);\n            for multiple in (p * p..=limit).step_by(2 * p) {\n                crossed[multiple] = true;\n            }\n        }\n    }\n    primes\n}\n",
  "trial_division": "/// Koliko ima prostih brojeva do n, zajedno sa n.\npub fn count(n: usize) -> usize {\n    // Kao delioci trebaju samo prosti brojevi do korena iz n.\n    let root = n.isqrt();\n    let mut divisors: Vec<usize> = Vec::new();\n    let mut count = 0;\n    for m in 2..=n {\n        let mut prime = true;\n        for &p in &divisors {\n            // Složen broj ima činilac do svog korena; dalje se ne traži.\n            if p * p > m {\n                break;\n            }\n            if m % p == 0 {\n                prime = false;\n                break;\n            }\n        }\n        if prime {\n            count += 1;\n            if m <= root {\n                divisors.push(m);\n            }\n        }\n    }\n    count\n}\n"
 },
 "bench": {
  "redom": [
   {
    "n": 100,
    "trial_division": 1048.7,
    "full_table": 159.1,
    "odd_bits": 89.6,
    "segmented": 206.6
   },
   {
    "n": 1000,
    "trial_division": 15588.8,
    "full_table": 1501.4,
    "odd_bits": 840.1,
    "segmented": 1244.1
   },
   {
    "n": 10000,
    "trial_division": 256143.3,
    "full_table": 15750.8,
    "odd_bits": 9612.7,
    "segmented": 10586.5
   },
   {
    "n": 100000,
    "trial_division": 4058311,
    "full_table": 212112.8,
    "odd_bits": 110201.4,
    "segmented": 120541.7
   },
   {
    "n": 1000000,
    "trial_division": 71482861,
    "full_table": 3004755.2,
    "odd_bits": 1249468.6,
    "segmented": 1336984.1
   },
   {
    "n": 10000000,
    "trial_division": 1409406831,
    "full_table": 36637904,
    "odd_bits": 15640741,
    "segmented": 14688153
   },
   {
    "n": 100000000,
    "trial_division": null,
    "full_table": 1091073708,
    "odd_bits": 181101088,
    "segmented": 158836439
   },
   {
    "n": 1000000000,
    "trial_division": null,
    "full_table": null,
    "odd_bits": 4447695453,
    "segmented": 1702391690
   }
  ],
  "segment": [
   {
    "n": 1,
    "segmented": 2397269799
   },
   {
    "n": 8,
    "segmented": 1774753951
   },
   {
    "n": 32,
    "segmented": 1703811705
   },
   {
    "n": 128,
    "segmented": 1788407179
   },
   {
    "n": 1024,
    "segmented": 2061724236
   },
   {
    "n": 8192,
    "segmented": 2142658042
   },
   {
    "n": 65536,
    "segmented": 4545064771
   }
  ]
 },
 "concepts": []
};
