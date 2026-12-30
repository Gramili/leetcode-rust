// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_table": "use std::collections::VecDeque;\n\npub struct SnakeGame {\n    width: i32,\n    height: i32,\n    food: Vec<Vec<i32>>,\n    // Koliko je pojedeno, ujedno i mesto sledeće hrane u spisku.\n    score: usize,\n    // Redosled: glava napred, rep pozadi.\n    body: VecDeque<(i32, i32)>,\n    // Po jedan bit za svako polje table, 64 bita u jednom broju.\n    taken: Vec<u64>,\n}\n\nimpl SnakeGame {\n    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {\n        let cells = width as usize * height as usize;\n        let mut taken = vec![0; cells.div_ceil(64)];\n        // Zmija na početku zauzima samo polje (0, 0).\n        taken[0] = 1;\n        SnakeGame {\n            width,\n            height,\n            food,\n            score: 0,\n            body: VecDeque::from([(0, 0)]),\n            taken,\n        }\n    }\n\n    /// Broj u kom je bit tog polja, i maska koja izdvaja baš njega.\n    fn spot(&self, (row, col): (i32, i32)) -> (usize, u64) {\n        let cell = row as usize * self.width as usize + col as usize;\n        (cell / 64, 1 << (cell % 64))\n    }\n\n    pub fn make_a_move(&mut self, direction: String) -> i32 {\n        // Gde bi glava stala.\n        let (mut row, mut col) = self.body[0];\n        match direction.as_str() {\n            \"U\" => row -= 1,\n            \"D\" => row += 1,\n            \"L\" => col -= 1,\n            _ => col += 1,\n        }\n        // Ovo mora pre računanja mesta u tabeli: kolona -1 bi pogodila\n        // poslednje polje prethodnog reda.\n        if row < 0 || row == self.height || col < 0 || col == self.width {\n            return -1;\n        }\n        let next_food = self.food.get(self.score);\n        if next_food.is_some_and(|f| f[0] == row && f[1] == col) {\n            // Pojedeno: rep ostaje i u redu i u tabeli.\n            self.score += 1;\n        } else if let Some(tail) = self.body.pop_back() {\n            // Rep se briše pre provere, pa glava sme na njegovo polje.\n            let (word, bit) = self.spot(tail);\n            self.taken[word] &= !bit;\n        }\n        let (word, bit) = self.spot((row, col));\n        if self.taken[word] & bit != 0 {\n            return -1;\n        }\n        self.taken[word] |= bit;\n        self.body.push_front((row, col));\n        self.score as i32\n    }\n}\n",
  "hash_set": "use std::collections::{HashSet, VecDeque};\nuse std::hash::{BuildHasherDefault, Hasher};\n\n/// Prost heš za jedan broj: pomnoži neparnim, pa spusti gornje bitove\n/// dole. Dovoljan je, jer ključeve pravi igra, a ne neko spolja.\n#[derive(Default)]\nstruct Mix(u64);\n\nimpl Hasher for Mix {\n    fn finish(&self) -> u64 {\n        self.0\n    }\n    fn write(&mut self, _: &[u8]) {\n        unreachable!(\"ključevi su samo u32\")\n    }\n    fn write_u32(&mut self, x: u32) {\n        let h = u64::from(x).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n        self.0 = h ^ (h >> 29);\n    }\n}\n\npub struct SnakeGame {\n    width: i32,\n    height: i32,\n    food: Vec<Vec<i32>>,\n    // Koliko je pojedeno, ujedno i mesto sledeće hrane u spisku.\n    score: usize,\n    // Redosled: glava napred, rep pozadi.\n    body: VecDeque<(i32, i32)>,\n    // Ista ta polja, bez redosleda, za brzo pitanje da li je zauzeto.\n    taken: HashSet<u32, BuildHasherDefault<Mix>>,\n}\n\nimpl SnakeGame {\n    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {\n        // Zmija na početku zauzima samo polje (0, 0), a ono ima broj 0.\n        let taken = HashSet::from_iter([0]);\n        SnakeGame {\n            width,\n            height,\n            food,\n            score: 0,\n            body: VecDeque::from([(0, 0)]),\n            taken,\n        }\n    }\n\n    /// Polje kao jedan broj. Najviše ih je 10^8, pa u32 dostaje.\n    fn cell(&self, (row, col): (i32, i32)) -> u32 {\n        (row * self.width + col) as u32\n    }\n\n    pub fn make_a_move(&mut self, direction: String) -> i32 {\n        // Gde bi glava stala.\n        let (mut row, mut col) = self.body[0];\n        match direction.as_str() {\n            \"U\" => row -= 1,\n            \"D\" => row += 1,\n            \"L\" => col -= 1,\n            _ => col += 1,\n        }\n        if row < 0 || row == self.height || col < 0 || col == self.width {\n            return -1;\n        }\n        let next_food = self.food.get(self.score);\n        if next_food.is_some_and(|f| f[0] == row && f[1] == col) {\n            // Pojedeno: rep ostaje i u redu i u skupu.\n            self.score += 1;\n        } else if let Some(tail) = self.body.pop_back() {\n            // Rep mora da izađe iz skupa pre nego što glava uđe. Obrnuto\n            // bi, kad je to isto polje, izbrisalo upravo upisanu glavu.\n            self.taken.remove(&self.cell(tail));\n        }\n        // Upis i provera su jedan poziv: false znači da je već zauzeto.\n        if !self.taken.insert(self.cell((row, col))) {\n            return -1;\n        }\n        self.body.push_front((row, col));\n        self.score as i32\n    }\n}\n",
  "scan_queue": "use std::collections::VecDeque;\n\npub struct SnakeGame {\n    width: i32,\n    height: i32,\n    // Hrana se pojavljuje ovim redom, uvek samo jedna po jedna.\n    food: Vec<Vec<i32>>,\n    // Koliko je pojedeno. To je i mesto sledeće hrane u spisku.\n    score: usize,\n    // Polja zmije kao (red, kolona): glava je napred, rep pozadi.\n    body: VecDeque<(i32, i32)>,\n}\n\nimpl SnakeGame {\n    pub fn new(width: i32, height: i32, food: Vec<Vec<i32>>) -> Self {\n        SnakeGame {\n            width,\n            height,\n            food,\n            score: 0,\n            body: VecDeque::from([(0, 0)]),\n        }\n    }\n\n    pub fn make_a_move(&mut self, direction: String) -> i32 {\n        // Gde bi glava stala.\n        let (mut row, mut col) = self.body[0];\n        match direction.as_str() {\n            \"U\" => row -= 1,\n            \"D\" => row += 1,\n            \"L\" => col -= 1,\n            _ => col += 1,\n        }\n        if row < 0 || row == self.height || col < 0 || col == self.width {\n            return -1;\n        }\n        let next_food = self.food.get(self.score);\n        if next_food.is_some_and(|f| f[0] == row && f[1] == col) {\n            // Pojedeno: rep ostaje na mestu, i zmija je duža za jedno.\n            self.score += 1;\n        } else {\n            // Rep odlazi pre provere, pa glava sme na njegovo polje.\n            self.body.pop_back();\n        }\n        // Prolaz kroz sva preostala polja.\n        if self.body.contains(&(row, col)) {\n            return -1;\n        }\n        self.body.push_front((row, col));\n        self.score as i32\n    }\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 1,
    "scan_queue": 31.05,
    "hash_set": 52.85,
    "bit_table": 35.13
   },
   {
    "n": 3,
    "scan_queue": 32.69,
    "hash_set": 52.03,
    "bit_table": 32.38
   },
   {
    "n": 10,
    "scan_queue": 41.19,
    "hash_set": 50.47,
    "bit_table": 32.61
   },
   {
    "n": 30,
    "scan_queue": 87.52,
    "hash_set": 50.98,
    "bit_table": 33.14
   },
   {
    "n": 51,
    "scan_queue": 120.04,
    "hash_set": 49.62,
    "bit_table": 33.67
   },
   {
    "n": 300,
    "scan_queue": 283.5,
    "hash_set": 60.01,
    "bit_table": 33.65
   },
   {
    "n": 1000,
    "scan_queue": 696.49,
    "hash_set": 54.14,
    "bit_table": 35.05
   }
  ],
  "large": [
   {
    "n": 1,
    "scan_queue": 31.04,
    "hash_set": 52.91,
    "bit_table": 147.45
   },
   {
    "n": 3,
    "scan_queue": 33.05,
    "hash_set": 51.91,
    "bit_table": 147.17
   },
   {
    "n": 10,
    "scan_queue": 42.55,
    "hash_set": 50.83,
    "bit_table": 205.56
   },
   {
    "n": 30,
    "scan_queue": 70.61,
    "hash_set": 49.15,
    "bit_table": 150.36
   },
   {
    "n": 51,
    "scan_queue": 84.45,
    "hash_set": 49.16,
    "bit_table": 151.82
   },
   {
    "n": 300,
    "scan_queue": 319.54,
    "hash_set": 58.37,
    "bit_table": 146.35
   },
   {
    "n": 1000,
    "scan_queue": 1007.03,
    "hash_set": 53.45,
    "bit_table": 150.91
   }
  ],
  "down": [
   {
    "n": 1,
    "scan_queue": 30.64,
    "hash_set": 56.98,
    "bit_table": 159.01
   },
   {
    "n": 3,
    "scan_queue": 32.18,
    "hash_set": 51.85,
    "bit_table": 157.75
   },
   {
    "n": 10,
    "scan_queue": 40.38,
    "hash_set": 55.17,
    "bit_table": 184.9
   },
   {
    "n": 30,
    "scan_queue": 59.88,
    "hash_set": 49.37,
    "bit_table": 156.61
   },
   {
    "n": 51,
    "scan_queue": 71.7,
    "hash_set": 49.89,
    "bit_table": 156.57
   },
   {
    "n": 300,
    "scan_queue": 231.08,
    "hash_set": 52.93,
    "bit_table": 159.13
   },
   {
    "n": 1000,
    "scan_queue": 656.92,
    "hash_set": 55.64,
    "bit_table": 166.26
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
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Matrix",
     "matrica.html"
    ],
    [
     "Queue",
     "red.html"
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
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Hash table",
     "hes-tabela.html"
    ],
    [
     "Simulation",
     "simulacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "HashSet",
     "hashset.html"
    ],
    [
     "Vec",
     "vec.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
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
     "Hasher and BuildHasherDefault",
     "hasher-i-buildhasherdefault.html"
    ],
    [
     "if let",
     "if-let.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "is_some_and and is_none_or",
     "is-some-and-i-is-none-or.html"
    ],
    [
     "match",
     "match.html"
    ]
   ]
  ]
 ]
};
