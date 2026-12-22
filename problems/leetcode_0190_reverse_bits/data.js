// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_by_bit": "/// Bitovi izlaze iz ulaza zdesna i ulaze u rezultat zdesna, pa onaj koji\n/// je izašao prvi na kraju stoji najviše levo.\npub fn reverse_bits(n: i32) -> i32 {\n    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak\n    let mut rest = n as u32;\n    let mut out = 0_u32;\n    // uvek 32 kruga: i nule ispred broja moraju da pređu na drugi kraj\n    for _ in 0..32 {\n        // mesto za novi bit, pa najniži bit ostatka na to mesto\n        out = (out << 1) | (rest & 1);\n        rest >>= 1;\n    }\n    out as i32\n}\n",
  "byte_table": "/// Broj se podeli na četiri bajta. Svaki se obrne čitanjem iz tabele, a\n/// redosled bajtova se okrene pri sastavljanju.\npub fn reverse_bits(n: i32) -> i32 {\n    // računa se pri prevođenju, pa poziv zatiče gotovu tabelu\n    const REVERSED: [u8; 256] = {\n        let mut table = [0_u8; 256];\n        let mut b = 1;\n        while b < 256 {\n            // b bez poslednjeg bita je već obrnut: pomeri ga za jedno\n            // mesto, a poslednji bit dođe na prazno mesto na vrhu\n            table[b] = (table[b / 2] >> 1) | ((b as u8 & 1) << 7);\n            b += 1;\n        }\n        table\n    };\n\n    // od najvišeg bajta ka najnižem\n    let [a, b, c, d] = n.to_be_bytes();\n    // poslednji bajt dolazi na prvo mesto\n    i32::from_be_bytes([d, c, b, a].map(|byte| REVERSED[usize::from(byte)]))\n}\n",
  "swap_blocks": "/// Posle zamene blokova od k bitova svaki blok je na svom konačnom mestu,\n/// a samo je unutar njega redosled još stari.\npub fn reverse_bits(n: i32) -> i32 {\n    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak\n    let mut x = n as u32;\n    // leva i desna polovina: rotacija za pola dužine ih zameni bez maske\n    x = x.rotate_left(16);\n    // maska ima jedinice na desnom bloku svakog para blokova:\n    // levi blok siđe pa se odseče, desni se odseče pa popne\n    x = ((x >> 8) & 0x00FF_00FF) | ((x & 0x00FF_00FF) << 8);\n    x = ((x >> 4) & 0x0F0F_0F0F) | ((x & 0x0F0F_0F0F) << 4);\n    // 3 je 0011, a 5 je 0101\n    x = ((x >> 2) & 0x3333_3333) | ((x & 0x3333_3333) << 2);\n    x = ((x >> 1) & 0x5555_5555) | ((x & 0x5555_5555) << 1);\n    x as i32\n}\n"
 },
 "bench": {
  "array": [
   {
    "n": 1,
    "bit_by_bit": 4.1,
    "byte_table": 4.37,
    "swap_blocks": 4.1,
    "library": 4.1
   },
   {
    "n": 10,
    "bit_by_bit": 29.88,
    "byte_table": 31.23,
    "swap_blocks": 29.9,
    "library": 29.91
   },
   {
    "n": 100,
    "bit_by_bit": 293.98,
    "byte_table": 307.95,
    "swap_blocks": 294.85,
    "library": 295.61
   },
   {
    "n": 1000,
    "bit_by_bit": 2931.54,
    "byte_table": 3016.35,
    "swap_blocks": 2864.25,
    "library": 2941.72
   },
   {
    "n": 10000,
    "bit_by_bit": 28543.21,
    "byte_table": 30078.69,
    "swap_blocks": 28632.03,
    "library": 28649.99
   }
  ],
  "chain": [
   {
    "n": 1,
    "bit_by_bit": 4.21,
    "byte_table": 4.74,
    "swap_blocks": 4.2,
    "library": 4.24
   },
   {
    "n": 10,
    "bit_by_bit": 45.69,
    "byte_table": 55.85,
    "swap_blocks": 45.66,
    "library": 45.68
   },
   {
    "n": 100,
    "bit_by_bit": 463.44,
    "byte_table": 562.68,
    "swap_blocks": 463.48,
    "library": 463.27
   },
   {
    "n": 1000,
    "bit_by_bit": 4646,
    "byte_table": 5634.95,
    "swap_blocks": 4647.4,
    "library": 4643.44
   },
   {
    "n": 10000,
    "bit_by_bit": 46477.88,
    "byte_table": 56409.79,
    "swap_blocks": 46778.98,
    "library": 46512.79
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
     "Digit by digit",
     "cifra-po-cifra.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Divide and conquer",
     "podeli-pa-vladaj.html"
    ],
    [
     "Swapping bit groups",
     "zamena-grupa-bitova.html"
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
     "Bit shifts",
     "pomeranje-bitova.html"
    ],
    [
     "const",
     "const.html"
    ],
    [
     "from_be_bytes and to_be_bytes",
     "from-be-bytes-i-to-be-bytes.html"
    ],
    [
     "rotate_left and rotate_right",
     "rotate-left-i-rotate-right.html"
    ]
   ]
  ]
 ]
};
