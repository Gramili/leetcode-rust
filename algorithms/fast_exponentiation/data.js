// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "high_bit": "/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).\npub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {\n    let base = base % modulus;\n    let mut result = 1 % modulus;\n    // Vodeće nule bi samo kvadrirale jedinicu, pa se preskaču.\n    let bits = u64::BITS - exponent.leading_zeros();\n    for place in (0..bits).rev() {\n        // Nov bit na kraju udvostruči dosadašnji izložilac...\n        result = multiply(result, result, modulus);\n        if exponent >> place & 1 == 1 {\n            // ...a jedinica mu doda još jedan činilac.\n            result = multiply(result, base, modulus);\n        }\n    }\n    result\n}\n\n/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.\nfn multiply(a: u64, b: u64, modulus: u64) -> u64 {\n    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64\n}\n",
  "low_bit": "/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).\npub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {\n    let mut square = base % modulus;\n    let mut result = 1 % modulus;\n    let mut rest = exponent;\n    while rest > 0 {\n        // Bit kaže da li ovaj kvadrat ulazi u proizvod.\n        if rest & 1 == 1 {\n            result = multiply(result, square, modulus);\n        }\n        rest >>= 1;\n        // Iza poslednjeg bita novi kvadrat nikom ne treba.\n        if rest > 0 {\n            square = multiply(square, square, modulus);\n        }\n    }\n    result\n}\n\n/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.\nfn multiply(a: u64, b: u64, modulus: u64) -> u64 {\n    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64\n}\n",
  "one_by_one": "/// Ostatak broja `base` na `exponent` pri deljenju sa `modulus` (bar 1).\npub fn power_mod(base: u64, exponent: u64, modulus: u64) -> u64 {\n    let base = base % modulus;\n    // Prazan proizvod je 1, a po modulu 1 je i to 0.\n    let mut result = 1 % modulus;\n    for _ in 0..exponent {\n        // Ostatak posle svakog množenja, da broj ne naraste.\n        result = multiply(result, base, modulus);\n    }\n    result\n}\n\n/// Proizvod dva ostatka ume da ima 128 bita, i kad oba staju u 64.\nfn multiply(a: u64, b: u64, modulus: u64) -> u64 {\n    (u128::from(a) * u128::from(b) % u128::from(modulus)) as u64\n}\n"
 },
 "bench": {
  "slucajan": [
   {
    "n": 2,
    "one_by_one": 71.5,
    "low_bit": 71.7,
    "high_bit": 85.2
   },
   {
    "n": 4,
    "one_by_one": 354,
    "low_bit": 164.7,
    "high_bit": 178.6
   },
   {
    "n": 8,
    "one_by_one": 5812.4,
    "low_bit": 353.6,
    "high_bit": 365.1
   },
   {
    "n": 12,
    "one_by_one": 93120.6,
    "low_bit": 540.4,
    "high_bit": 553
   },
   {
    "n": 16,
    "one_by_one": 1500118.8,
    "low_bit": 726.9,
    "high_bit": 741.1
   },
   {
    "n": 20,
    "one_by_one": 23629316,
    "low_bit": 916.8,
    "high_bit": 933.8
   },
   {
    "n": 32,
    "one_by_one": null,
    "low_bit": 1474.3,
    "high_bit": 1493.8
   },
   {
    "n": 48,
    "one_by_one": null,
    "low_bit": 2211.3,
    "high_bit": 2235.8
   },
   {
    "n": 64,
    "one_by_one": null,
    "low_bit": 2962.6,
    "high_bit": 2991.1
   }
  ],
  "jedinice": [
   {
    "n": 2,
    "one_by_one": 84.5,
    "low_bit": 84.1,
    "high_bit": 98.6
   },
   {
    "n": 4,
    "one_by_one": 452.1,
    "low_bit": 204.4,
    "high_bit": 220.3
   },
   {
    "n": 8,
    "one_by_one": 7802.5,
    "low_bit": 444.3,
    "high_bit": 463.7
   },
   {
    "n": 12,
    "one_by_one": 125347.9,
    "low_bit": 690,
    "high_bit": 712.4
   },
   {
    "n": 16,
    "one_by_one": 2005742.5,
    "low_bit": 930.2,
    "high_bit": 955.4
   },
   {
    "n": 20,
    "one_by_one": 32166852,
    "low_bit": 1170.6,
    "high_bit": 1200.1
   },
   {
    "n": 32,
    "one_by_one": null,
    "low_bit": 1891.5,
    "high_bit": 1930.1
   },
   {
    "n": 48,
    "one_by_one": null,
    "low_bit": 2852.6,
    "high_bit": 2905.5
   },
   {
    "n": 64,
    "one_by_one": null,
    "low_bit": 3814.4,
    "high_bit": 3877.5
   }
  ],
  "dvojka": [
   {
    "n": 2,
    "one_by_one": 55.3,
    "low_bit": 55.8,
    "high_bit": 67.8
   },
   {
    "n": 4,
    "one_by_one": 238.8,
    "low_bit": 117.8,
    "high_bit": 128.4
   },
   {
    "n": 8,
    "one_by_one": 3915.7,
    "low_bit": 241.3,
    "high_bit": 249.8
   },
   {
    "n": 12,
    "one_by_one": 62664.3,
    "low_bit": 365,
    "high_bit": 371.5
   },
   {
    "n": 16,
    "one_by_one": 1003436.5,
    "low_bit": 488.5,
    "high_bit": 492.6
   },
   {
    "n": 20,
    "one_by_one": 16045870.5,
    "low_bit": 616,
    "high_bit": 614.4
   },
   {
    "n": 32,
    "one_by_one": null,
    "low_bit": 987.2,
    "high_bit": 984.1
   },
   {
    "n": 48,
    "one_by_one": null,
    "low_bit": 1481.5,
    "high_bit": 1470.2
   },
   {
    "n": 64,
    "one_by_one": null,
    "low_bit": 1976.3,
    "high_bit": 1956.4
   }
  ],
  "mali": [
   {
    "n": 2,
    "one_by_one": 43.2,
    "low_bit": 44.7,
    "high_bit": 57.1
   },
   {
    "n": 4,
    "one_by_one": 161.7,
    "low_bit": 82.8,
    "high_bit": 94.5
   },
   {
    "n": 8,
    "one_by_one": 2592.5,
    "low_bit": 166,
    "high_bit": 177.2
   },
   {
    "n": 12,
    "one_by_one": 40998.4,
    "low_bit": 243.7,
    "high_bit": 256
   },
   {
    "n": 16,
    "one_by_one": 703286.6,
    "low_bit": 324.1,
    "high_bit": 340.4
   },
   {
    "n": 20,
    "one_by_one": 13503424.5,
    "low_bit": 401.9,
    "high_bit": 419
   },
   {
    "n": 32,
    "one_by_one": null,
    "low_bit": 639.2,
    "high_bit": 666.2
   },
   {
    "n": 48,
    "one_by_one": null,
    "low_bit": 949.2,
    "high_bit": 983.4
   },
   {
    "n": 64,
    "one_by_one": null,
    "low_bit": 1269.3,
    "high_bit": 1314.2
   }
  ],
  "obican": [
   {
    "n": 5,
    "loop": 4.2,
    "squaring": 6.4,
    "std": 4.5
   },
   {
    "n": 10,
    "loop": 9,
    "squaring": 9.5,
    "std": 5.4
   },
   {
    "n": 20,
    "loop": 16.2,
    "squaring": 11.3,
    "std": 6.4
   },
   {
    "n": 40,
    "loop": 26.2,
    "squaring": 13.1,
    "std": 7.7
   }
  ]
 },
 "concepts": []
};
