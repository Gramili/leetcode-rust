// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "brute_force": "/// Redom preseca sve brojeve opsega.\npub fn range_bitwise_and(left: i32, right: i32) -> i32 {\n    let mut common = left;\n    // `..=` ume da stane i kad je right najveći broj tipa; ručno\n    // `x += 1` bi posle njega prešlo opseg\n    for x in left..=right {\n        common &= x;\n        // ugašen bit se više ne pali, pa je nula konačna\n        if common == 0 {\n            break;\n        }\n    }\n    common\n}\n",
  "clear_lowest": "/// Jedan krug ugasi jednu jedinicu koja sigurno nije u odgovoru.\npub fn range_bitwise_and(left: i32, right: i32) -> i32 {\n    let mut high = right;\n    // uslov je `>`, a ne `!=`: odgovor ume da bude manji od left, i\n    // tada se sa njim nikad ne bi izjednačio\n    while high > left {\n        // high - 1 je isto u opsegu, a na mestu najniže jedinice\n        // broja high ima nulu; zato ona mora da se ugasi\n        high &= high - 1;\n    }\n    high\n}\n",
  "highest_difference": "/// Bez petlje: XOR nađe razlike, a vodeće nule mesto najviše od njih.\npub fn range_bitwise_and(left: i32, right: i32) -> i32 {\n    // jedinica tamo gde se krajevi razlikuju\n    let different = left ^ right;\n    // koliko najnižih bitova se gasi: sve od najviše razlike nadesno.\n    // Za jednake krajeve su sve 32 nule vodeće, pa se ne gasi ništa\n    let cleared = i32::BITS - different.leading_zeros();\n    // -1 su same jedinice, a pomeranje ulevo zdesna dopiše nule\n    left & (-1 << cleared)\n}\n",
  "shift_both": "/// Odbacuje najniže bitove sve dok se krajevi razlikuju.\npub fn range_bitwise_and(left: i32, right: i32) -> i32 {\n    let (mut low, mut high) = (left, right);\n    let mut dropped = 0;\n    // poredi se ceo ostatak, a ne samo poslednji bit: jednak poslednji\n    // bit ne znači ništa dok iznad njega postoji razlika\n    while low != high {\n        low >>= 1;\n        high >>= 1;\n        dropped += 1;\n    }\n    // zajednički početak se vraća na svoje mesto, a za odbačenim\n    // bitovima ostaju nule\n    low << dropped\n}\n"
 },
 "bench": {
  "exact": [
   {
    "n": 1,
    "brute_force": 4.45,
    "shift_both": 2.15,
    "clear_lowest": 1.91,
    "highest_difference": 3.98
   },
   {
    "n": 2,
    "brute_force": 9.73,
    "shift_both": 2.55,
    "clear_lowest": 5.47,
    "highest_difference": 3.98
   },
   {
    "n": 4,
    "brute_force": 23.37,
    "shift_both": 3.81,
    "clear_lowest": 7.09,
    "highest_difference": 3.98
   },
   {
    "n": 8,
    "brute_force": 230.08,
    "shift_both": 6.34,
    "clear_lowest": 10.1,
    "highest_difference": 3.98
   },
   {
    "n": 12,
    "brute_force": 3506.26,
    "shift_both": 8.81,
    "clear_lowest": 12.57,
    "highest_difference": 3.98
   },
   {
    "n": 16,
    "brute_force": 52224.65,
    "shift_both": 11.31,
    "clear_lowest": 14.91,
    "highest_difference": 3.98
   },
   {
    "n": 24,
    "brute_force": null,
    "shift_both": 16.37,
    "clear_lowest": 19.63,
    "highest_difference": 3.99
   },
   {
    "n": 30,
    "brute_force": null,
    "shift_both": 20.17,
    "clear_lowest": 22.77,
    "highest_difference": 3.97
   }
  ],
  "mixed": [
   {
    "n": 1,
    "brute_force": 4.44,
    "shift_both": 2.16,
    "clear_lowest": 1.91,
    "highest_difference": 3.98
   },
   {
    "n": 2,
    "brute_force": 8.6,
    "shift_both": 5.87,
    "clear_lowest": 3.76,
    "highest_difference": 3.98
   },
   {
    "n": 4,
    "brute_force": 16.17,
    "shift_both": 8.04,
    "clear_lowest": 6.9,
    "highest_difference": 3.98
   },
   {
    "n": 8,
    "brute_force": 63.06,
    "shift_both": 9.88,
    "clear_lowest": 9.13,
    "highest_difference": 3.98
   },
   {
    "n": 12,
    "brute_force": 592.34,
    "shift_both": 11.31,
    "clear_lowest": 10.52,
    "highest_difference": 3.99
   },
   {
    "n": 16,
    "brute_force": 6187.92,
    "shift_both": 12.37,
    "clear_lowest": 11.65,
    "highest_difference": 4
   },
   {
    "n": 24,
    "brute_force": null,
    "shift_both": 14.69,
    "clear_lowest": 13.92,
    "highest_difference": 3.99
   },
   {
    "n": 30,
    "brute_force": null,
    "shift_both": 16.74,
    "clear_lowest": 15.54,
    "highest_difference": 3.99
   }
  ],
  "dense": [
   {
    "n": 1,
    "brute_force": 4.48,
    "shift_both": 2.16,
    "clear_lowest": 1.92,
    "highest_difference": 3.99
   },
   {
    "n": 2,
    "brute_force": 7.69,
    "shift_both": 2.56,
    "clear_lowest": 2.54,
    "highest_difference": 3.98
   },
   {
    "n": 4,
    "brute_force": 28.48,
    "shift_both": 3.81,
    "clear_lowest": 3.79,
    "highest_difference": 4
   },
   {
    "n": 8,
    "brute_force": 446.45,
    "shift_both": 6.31,
    "clear_lowest": 6.3,
    "highest_difference": 3.98
   },
   {
    "n": 12,
    "brute_force": 7000.44,
    "shift_both": 8.82,
    "clear_lowest": 8.82,
    "highest_difference": 3.98
   },
   {
    "n": 16,
    "brute_force": 112178.76,
    "shift_both": 11.38,
    "clear_lowest": 12.84,
    "highest_difference": 3.98
   },
   {
    "n": 24,
    "brute_force": null,
    "shift_both": 16.32,
    "clear_lowest": 19.54,
    "highest_difference": 3.98
   },
   {
    "n": 30,
    "brute_force": null,
    "shift_both": 20.09,
    "clear_lowest": 25.47,
    "highest_difference": 3.99
   }
  ],
  "longest": [
   {
    "n": 30,
    "brute_force": 1832231543
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary representation",
     "binarni-zapis.html"
    ],
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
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
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "XOR",
     "xor.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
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
     "leading_zeros and ilog2",
     "leading-zeros-i-ilog2.html"
    ]
   ]
  ]
 ]
};
