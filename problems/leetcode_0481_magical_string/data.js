// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "expand": "/// Svaki krug od početka teksta napravi nov, oko 1,5 puta duži početak.\npub fn magical_string(n: i32) -> i32 {\n    let n = n as usize;\n    let mut text = String::from(\"122\");\n    while text.len() < n {\n        let mut longer = String::new();\n        // prva grupa su jedinice, druga dvojke, i tako naizmenično\n        for (length, digit) in text.chars().zip(['1', '2'].iter().cycle()) {\n            longer.push(*digit);\n            if length == '2' {\n                longer.push(*digit);\n            }\n        }\n        // stari tekst je početak novog, pa se ništa ne gubi\n        text = longer;\n    }\n    let ones = text.chars().take(n).filter(|&c| c == '1');\n    ones.count() as i32\n}\n",
  "levels": "/// Bit i oba broja opisuje i-tu stepenicu, dakle jednog čitaoca teksta.\npub fn magical_string(n: i32) -> i32 {\n    // bit 1: stepenica je u grupi dvojki; bit 0: u grupi jedinica\n    let mut twos = u64::MAX;\n    // bit 1: u toj grupi ima još jedna neizdata cifra\n    let mut more = u64::MAX;\n    // „122“ je već napisano, a svaka stepenica stoji ispred druge dvojke\n    let (mut written, mut ones, mut digit) = (3, 1, 1);\n    while written < n {\n        // niže stepenice, sve do prve koja još ima šta da izda\n        let empty = (more - 1) & !more;\n        // svaka od njih je završila grupu, pa prelazi na drugu cifru\n        twos ^= empty;\n        // prva puna izda svoju cifru\n        more &= more - 1;\n        // dužinu nove grupe kaže cifra iznad: kod dvojke ostaje još jedna\n        more |= (twos >> 1) & empty;\n\n        // cifra najniže stepenice je dužina sledeće grupe u tekstu\n        let length = 1 + (twos & 1) as i32;\n        written += length;\n        if digit == 1 {\n            ones += length;\n        }\n        digit = 3 - digit;\n    }\n    // poslednja grupa je prešla granicu; ako je od jedinica, jedna je višak\n    if written > n && digit == 2 {\n        ones -= 1;\n    }\n    ones\n}\n",
  "two_pointers": "/// Jedan prolaz; jedinice se broje dok se grupe upisuju.\npub fn magical_string(n: i32) -> i32 {\n    let n = n as usize;\n    if n <= 3 {\n        // „1“, „12“ i „122“ imaju po jednu jedinicu\n        return 1;\n    }\n    // mesto više, jer poslednja grupa sme da pređe granicu za jedan\n    let mut text = vec![0_u8; n + 1];\n    text[..3].copy_from_slice(&[1, 2, 2]);\n    let (mut read, mut write) = (2, 3);\n    let mut digit = 1;\n    let mut ones = 1;\n    while write < n {\n        let length = usize::from(text[read]);\n        // uvek se upišu dve; ako je grupa od jedne, drugu će prepisati\n        // sledeća grupa, a dotle je niko ne čita\n        text[write] = digit;\n        text[write + 1] = digit;\n        // digit & 1 je 1 za jedinicu, a 0 za dvojku\n        ones += length * usize::from(digit & 1);\n        read += 1;\n        write += length;\n        digit = 3 - digit;\n    }\n    // poslednja grupa je prešla granicu; ako je od jedinica, jedna je višak\n    if write > n && digit == 2 {\n        ones -= 1;\n    }\n    ones as i32\n}\n"
 },
 "bench": {
  "text": [
   {
    "n": 10,
    "expand": 166.3,
    "two_pointers": 37.8,
    "levels": 15.7,
    "queue": 57.5,
    "front": 63.8
   },
   {
    "n": 30,
    "expand": 569.4,
    "two_pointers": 63.8,
    "levels": 57.9,
    "queue": 141.9,
    "front": 100.5
   },
   {
    "n": 100,
    "expand": 1651.2,
    "two_pointers": 140.3,
    "levels": 189.9,
    "queue": 395.4,
    "front": 200.2
   },
   {
    "n": 1000,
    "expand": 11155.4,
    "two_pointers": 927.9,
    "levels": 1860.2,
    "queue": 3293.8,
    "front": 1235.6
   },
   {
    "n": 10000,
    "expand": 84898.7,
    "two_pointers": 8642.1,
    "levels": 18807.7,
    "queue": 31612.1,
    "front": 11500.9
   },
   {
    "n": 30000,
    "expand": 248391,
    "two_pointers": 31843.9,
    "levels": 69290.8,
    "queue": 114541.5,
    "front": 42181
   },
   {
    "n": 100000,
    "expand": 1005748.7,
    "two_pointers": 90639.1,
    "levels": 195766,
    "queue": 321571.8,
    "front": 119747.4
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Strings",
     "tekst.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Lazy evaluation",
     "lenjo-izracunavanje.html"
    ],
    [
     "Read and write pointers",
     "citanje-i-pisanje.html"
    ],
    [
     "Repeated passes",
     "ponavljanje-prolaza.html"
    ],
    [
     "Two pointers",
     "dva-pokazivaca.html"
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
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "cycle",
     "cycle.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "zip",
     "zip.html"
    ]
   ]
  ]
 ]
};
