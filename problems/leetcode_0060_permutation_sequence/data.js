// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "from_the_right": "pub fn get_permutation(n: i32, k: i32) -> String {\n    let n = n as usize;\n    let mut order = vec![0_u8; n];\n    let mut skip = k as usize - 1;\n\n    for base in 1..=n {\n        // Sledeća cifra zapisa: koliko brojeva desno je manje.\n        let smaller = (skip % base) as u8;\n        skip /= base;\n\n        // Desni deo je redosled brojeva 0, 1, 2... Novi broj se ubacuje\n        // među njih, pa se svi od njega naviše pomere za jedan.\n        let at = n - base;\n        for later in &mut order[at + 1..] {\n            *later += u8::from(*later >= smaller);\n        }\n        order[at] = smaller;\n    }\n\n    order.iter().map(|d| char::from(b'1' + d)).collect()\n}\n",
  "next_order": "pub fn get_permutation(n: i32, k: i32) -> String {\n    // Prvi redosled: cifre od 1 do n, od najmanje do najveće.\n    let mut digits: Vec<u8> = (b'1'..=b'9').take(n as usize).collect();\n\n    for _ in 1..k {\n        // Poslednje mesto iza kog stoji veća cifra. Postoji, jer\n        // zadatak garantuje da k nije veće od broja redosleda.\n        let rise = digits.windows(2).rposition(|pair| pair[0] < pair[1]);\n        let i = rise.expect(\"k je najviše n!\");\n\n        // Najmanja veća cifra iz repa dolazi na mesto i, a rep se obrne.\n        let j = digits.iter().rposition(|&d| d > digits[i]).unwrap();\n        digits.swap(i, j);\n        digits[i + 1..].reverse();\n    }\n\n    digits.into_iter().map(char::from).collect()\n}\n",
  "packed_digits": "pub fn get_permutation(n: i32, k: i32) -> String {\n    let n = n as u32;\n    // Svaka heksadecimalna cifra je jedna preostala cifra. Najmanja je\n    // na najnižem mestu. Višak iznad n se nikad ne pročita.\n    let mut rest = 0x9_8765_4321_u64;\n    let mut order = String::with_capacity(n as usize);\n\n    let mut skip = k as u32 - 1;\n    let mut block: u32 = (1..=n).product();\n\n    for count in (1..=n).rev() {\n        block /= count;\n        // Mesto cifre, pretvoreno u broj bitova.\n        let shift = 4 * (skip / block);\n        skip %= block;\n\n        // Pročitaj četiri bita sa tog mesta.\n        let digit = (rest >> shift & 0xF) as u8;\n        order.push(char::from(b'0' + digit));\n\n        // Sve iznad se spusti za jedno mesto, a sve ispod ostaje.\n        let below = (1 << shift) - 1;\n        rest = (rest >> 4 & !below) | (rest & below);\n    }\n\n    order\n}\n",
  "skip_blocks": "pub fn get_permutation(n: i32, k: i32) -> String {\n    let n = n as usize;\n    // Cifre koje još nisu upotrebljene, od najmanje do najveće.\n    let mut rest: Vec<char> = ('1'..='9').take(n).collect();\n    let mut order = String::with_capacity(n);\n\n    // Koliko redosleda treba preskočiti, i koliko ih ima ukupno.\n    let mut skip = k as usize - 1;\n    let mut block: usize = (1..=n).product();\n\n    for count in (1..=n).rev() {\n        // Redosledi se po prvoj cifri dele na count jednakih blokova.\n        block /= count;\n        // Broj celih blokova koji se preskaču je mesto cifre u spisku.\n        order.push(rest.remove(skip / block));\n        // Ostatak je mesto unutar izabranog bloka.\n        skip %= block;\n    }\n\n    order\n}\n"
 },
 "bench": {
  "random": [
   {
    "n": 1,
    "next_order": 76.4,
    "skip_blocks": 72.2,
    "from_the_right": 68.9,
    "packed_digits": 44.1
   },
   {
    "n": 2,
    "next_order": 79.1,
    "skip_blocks": 93.7,
    "from_the_right": 78.9,
    "packed_digits": 52
   },
   {
    "n": 3,
    "next_order": 93.5,
    "skip_blocks": 105.4,
    "from_the_right": 87.2,
    "packed_digits": 61.2
   },
   {
    "n": 4,
    "next_order": 157.4,
    "skip_blocks": 138.4,
    "from_the_right": 89.4,
    "packed_digits": 70.2
   },
   {
    "n": 5,
    "next_order": 447,
    "skip_blocks": 161,
    "from_the_right": 104.4,
    "packed_digits": 80.1
   },
   {
    "n": 6,
    "next_order": 2137.9,
    "skip_blocks": 182.1,
    "from_the_right": 108.7,
    "packed_digits": 93.3
   },
   {
    "n": 7,
    "next_order": 13062.1,
    "skip_blocks": 208.7,
    "from_the_right": 131.2,
    "packed_digits": 104.2
   },
   {
    "n": 8,
    "next_order": 98662.9,
    "skip_blocks": 233.3,
    "from_the_right": 145.7,
    "packed_digits": 116.4
   },
   {
    "n": 9,
    "next_order": 932697.6,
    "skip_blocks": 251.5,
    "from_the_right": 151.8,
    "packed_digits": 131.3
   }
  ],
  "last": [
   {
    "n": 1,
    "next_order": 75.9,
    "skip_blocks": 73.7,
    "from_the_right": 70.5,
    "packed_digits": 44.3
   },
   {
    "n": 2,
    "next_order": 84.8,
    "skip_blocks": 81.5,
    "from_the_right": 77.5,
    "packed_digits": 53.4
   },
   {
    "n": 3,
    "next_order": 110.8,
    "skip_blocks": 103.7,
    "from_the_right": 87.6,
    "packed_digits": 61.9
   },
   {
    "n": 4,
    "next_order": 230.1,
    "skip_blocks": 125.1,
    "from_the_right": 106,
    "packed_digits": 77.5
   },
   {
    "n": 5,
    "next_order": 806.8,
    "skip_blocks": 140.8,
    "from_the_right": 117.1,
    "packed_digits": 89.4
   },
   {
    "n": 6,
    "next_order": 4451.4,
    "skip_blocks": 155.6,
    "from_the_right": 128.5,
    "packed_digits": 100.9
   },
   {
    "n": 7,
    "next_order": 30637.3,
    "skip_blocks": 170.4,
    "from_the_right": 141,
    "packed_digits": 113.1
   },
   {
    "n": 8,
    "next_order": 207891.5,
    "skip_blocks": 176.4,
    "from_the_right": 131.5,
    "packed_digits": 116
   },
   {
    "n": 9,
    "next_order": 1863253.4,
    "skip_blocks": 189.5,
    "from_the_right": 153.4,
    "packed_digits": 121.6
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Bit manipulation",
     "operacije-nad-bitovima.html"
    ],
    [
     "Factorial",
     "faktorijel.html"
    ],
    [
     "Factorial number system",
     "faktorijelni-brojni-sistem.html"
    ],
    [
     "Lexicographic order",
     "leksikografski-poredak.html"
    ],
    [
     "Math",
     "matematika.html"
    ],
    [
     "Permutations",
     "permutacije.html"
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
     "Quickselect",
     "izbor-k-tog-elementa.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "String",
     "string.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "char::from",
     "char-from.html"
    ],
    [
     "rposition",
     "rposition.html"
    ],
    [
     "sum and product",
     "sum-i-product.html"
    ],
    [
     "swap and reverse",
     "swap-i-reverse.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ],
    [
     "with_capacity",
     "with-capacity.html"
    ]
   ]
  ]
 ]
};
