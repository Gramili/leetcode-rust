// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "/// Maska `place` ima jednu jedinicu i obilazi mesta zdesna nalevo.\npub fn get_sum(a: i32, b: i32) -> i32 {\n    let (mut sum, mut carry) = (0, 0);\n    let mut place = 1;\n    // posle mesta 31 jedinica ispadne iz tipa, i maska postane nula\n    while place != 0 {\n        let (x, y) = (a & place, b & place);\n        // cifra zbira je 1 kad je među tri ulaza neparno jedinica\n        sum |= x ^ y ^ carry;\n        // prenos nastaje kad su bar dva ulaza 1; pripada mestu levo\n        carry = ((x & y) | (carry & (x ^ y))) << 1;\n        place <<= 1;\n    }\n    sum\n}\n",
  "carry_lookahead": "/// Pet koraka za svaki par brojeva, koliko god daleko prenos putovao.\npub fn get_sum(a: i32, b: i32) -> i32 {\n    // make: sa ovog mesta sigurno izlazi prenos (obe cifre su 1)\n    let mut make = a & b;\n    // pass: mesto prenos propušta dalje (tačno jedna cifra je 1)\n    let mut pass = a ^ b;\n    for reach in [1, 2, 4, 8, 16] {\n        // prenos izlazi i kad ga desna grupa napravi, a leva propusti\n        make |= pass & (make << reach);\n        // duža grupa propušta samo ako propuštaju obe njene polovine\n        pass &= pass << reach;\n    }\n    // prenos sa mesta p se dodaje na mestu p + 1\n    a ^ b ^ (make << 1)\n}\n",
  "xor_carry": "/// U svakom krugu je `sum` plus `carry` isti broj, po modulu 2^32.\npub fn get_sum(a: i32, b: i32) -> i32 {\n    let (mut sum, mut carry) = (a, b);\n    while carry != 0 {\n        // cela desna strana se računa iz starih vrednosti, pa pomoćna\n        // promenljiva ne treba. Pomeranje ulevo sme i nad negativnim\n        // brojem: bit koji izađe preko mesta 31 se samo izgubi\n        (sum, carry) = (sum ^ carry, (sum & carry) << 1);\n    }\n    sum\n}\n"
 },
 "bench": {
  "positive": [
   {
    "n": 1,
    "bit_by_bit": 39.66,
    "xor_carry": 6.72,
    "carry_lookahead": 7.78
   },
   {
    "n": 2,
    "bit_by_bit": 39.65,
    "xor_carry": 7.4,
    "carry_lookahead": 7.78
   },
   {
    "n": 4,
    "bit_by_bit": 39.66,
    "xor_carry": 9.2,
    "carry_lookahead": 7.78
   },
   {
    "n": 8,
    "bit_by_bit": 39.68,
    "xor_carry": 11.12,
    "carry_lookahead": 7.78
   },
   {
    "n": 10,
    "bit_by_bit": 39.67,
    "xor_carry": 11.77,
    "carry_lookahead": 7.78
   },
   {
    "n": 16,
    "bit_by_bit": 39.64,
    "xor_carry": 12.8,
    "carry_lookahead": 7.78
   },
   {
    "n": 24,
    "bit_by_bit": 39.65,
    "xor_carry": 13.55,
    "carry_lookahead": 7.97
   },
   {
    "n": 30,
    "bit_by_bit": 40,
    "xor_carry": 13.96,
    "carry_lookahead": 7.91
   }
  ],
  "signs": [
   {
    "n": 1,
    "bit_by_bit": 39.73,
    "xor_carry": 14.34,
    "carry_lookahead": 7.78
   },
   {
    "n": 2,
    "bit_by_bit": 39.69,
    "xor_carry": 20.14,
    "carry_lookahead": 7.78
   },
   {
    "n": 4,
    "bit_by_bit": 39.69,
    "xor_carry": 23.03,
    "carry_lookahead": 7.79
   },
   {
    "n": 8,
    "bit_by_bit": 39.65,
    "xor_carry": 23.37,
    "carry_lookahead": 7.78
   },
   {
    "n": 10,
    "bit_by_bit": 39.7,
    "xor_carry": 22.75,
    "carry_lookahead": 7.78
   },
   {
    "n": 16,
    "bit_by_bit": 39.64,
    "xor_carry": 20.01,
    "carry_lookahead": 7.78
   },
   {
    "n": 24,
    "bit_by_bit": 39.65,
    "xor_carry": 15.89,
    "carry_lookahead": 7.81
   },
   {
    "n": 30,
    "bit_by_bit": 39.71,
    "xor_carry": 14.02,
    "carry_lookahead": 7.78
   }
  ],
  "chain": [
   {
    "n": 1,
    "bit_by_bit": 39.66,
    "xor_carry": 2.53,
    "carry_lookahead": 7.78
   },
   {
    "n": 2,
    "bit_by_bit": 39.65,
    "xor_carry": 3.16,
    "carry_lookahead": 7.78
   },
   {
    "n": 4,
    "bit_by_bit": 39.65,
    "xor_carry": 4.56,
    "carry_lookahead": 7.78
   },
   {
    "n": 8,
    "bit_by_bit": 39.63,
    "xor_carry": 8.4,
    "carry_lookahead": 7.78
   },
   {
    "n": 10,
    "bit_by_bit": 39.66,
    "xor_carry": 10.4,
    "carry_lookahead": 7.78
   },
   {
    "n": 16,
    "bit_by_bit": 39.66,
    "xor_carry": 16.1,
    "carry_lookahead": 7.78
   },
   {
    "n": 24,
    "bit_by_bit": 39.67,
    "xor_carry": 23.81,
    "carry_lookahead": 7.78
   },
   {
    "n": 30,
    "bit_by_bit": 39.66,
    "xor_carry": 30.03,
    "carry_lookahead": 7.78
   }
  ],
  "plain": [
   {
    "n": 10,
    "plus": 2.22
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
     "Carry propagation",
     "prenos-cifre.html"
    ],
    [
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Doubling",
     "udvostrucavanje.html"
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
     "Binary representation",
     "binarni-zapis.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "Bit shifts",
     "pomeranje-bitova.html"
    ]
   ]
  ]
 ]
};
