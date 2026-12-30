// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.\npub fn makesquare(matchsticks: Vec<i32>) -> bool {\n    /// `room[i]` je koliko još fali strani i, a `last` je strana na koju\n    /// je otišao prethodni štapić.\n    fn place(sticks: &[i32], at: usize, room: &mut [i32; 4], last: usize) -> bool {\n        // zbir je tačno četiri strane, pa kad su svi smešteni, sve su pune\n        let Some(&len) = sticks.get(at) else {\n            return true;\n        };\n        // Jednaki štapići su zamenljivi: dovoljno je da idu redom po\n        // stranama, nikad na stranu pre one na kojoj je prethodni.\n        let same = at > 0 && sticks[at - 1] == len;\n        let from = if same { last } else { 0 };\n        for i in from..4 {\n            // Ne staje, ili je strana sa istim ostatkom već probana: ista\n            // je po svemu što je važno, pa bi i ishod bio isti.\n            if room[i] < len || room[from..i].contains(&room[i]) {\n                continue;\n            }\n            room[i] -= len;\n            if place(sticks, at + 1, room, i) {\n                return true;\n            }\n            room[i] += len; // povuci izbor\n        }\n        false\n    }\n\n    let total: i32 = matchsticks.iter().sum();\n    if total % 4 != 0 {\n        return false;\n    }\n    let mut sticks = matchsticks;\n    // dugi prvi: za njih ima najmanje mesta, pa se greška vidi ranije\n    sticks.sort_unstable_by(|a, b| b.cmp(a));\n    place(&sticks, 0, &mut [total / 4; 4], 0)\n}\n",
  "halves": "/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.\npub fn makesquare(matchsticks: Vec<i32>) -> bool {\n    let total: i32 = matchsticks.iter().sum();\n    if total % 4 != 0 {\n        return false;\n    }\n    let side = total / 4;\n    let all = (1_usize << matchsticks.len()) - 1;\n    let mut sums = vec![0; all + 1];\n    // half[set]: skup može da se podeli na dve cele strane\n    let mut half = vec![false; all + 1];\n    let mut sides: Vec<usize> = Vec::new();\n    for set in 1..=all {\n        // isti skup bez najnižeg štapića je manji broj, pa je već sabran\n        let low = set.trailing_zeros() as usize;\n        sums[set] = sums[set & (set - 1)] + matchsticks[low];\n        if sums[set] != side {\n            continue;\n        }\n        for &other in &sides {\n            // zajednički štapić ne može da bude na dve strane\n            if other & set != 0 {\n                continue;\n            }\n            let two = other | set;\n            half[two] = true;\n            // ostatak je druga polovina, ako je već nađena\n            if half[all ^ two] {\n                return true;\n            }\n        }\n        sides.push(set);\n    }\n    false\n}\n",
  "remembered": "/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.\npub fn makesquare(matchsticks: Vec<i32>) -> bool {\n    struct Search {\n        sticks: Vec<i32>, // od najdužeg\n        side: i32,\n        // failed[used] = k: uz iskorišćene `used`, nastavak nekim od\n        // poslednjih k štapića je već proban, i nije uspeo\n        failed: Vec<u8>,\n    }\n\n    impl Search {\n        /// Strani koja se puni fali `room`, a dopunjuju je samo štapići od\n        /// mesta `from` nadalje. Bit i u `used`: štapić i je iskorišćen.\n        fn fill(&mut self, used: usize, from: usize, room: i32) -> bool {\n            let n = self.sticks.len();\n            if room == 0 {\n                if used + 1 == 1 << n {\n                    return true; // svi štapići su na svom mestu\n                }\n                // Najduži slobodan mora na neku od preostalih strana, a one\n                // su sve prazne i jednake. Zato baš on počinje sledeću.\n                let first = used.trailing_ones() as usize;\n                let room = self.side - self.sticks[first];\n                return self.fill(used | 1 << first, first + 1, room);\n            }\n            // poslednjih `known` je već probano sa istim skupom\n            let known = self.failed[used] as usize;\n            let mut last_len = 0;\n            for i in from..n - known {\n                let len = self.sticks[i];\n                // zauzet, predugačak, ili jednak onom koji nije uspeo\n                if used >> i & 1 == 1 || len > room || len == last_len {\n                    continue;\n                }\n                if self.fill(used | 1 << i, i + 1, room - len) {\n                    return true;\n                }\n                // Tačno je popunio stranu, a nije uspelo: ni sitniji na\n                // njegovom mestu ne bi, jer bi mogli da se zamene.\n                if len == room {\n                    break;\n                }\n                last_len = len;\n            }\n            self.failed[used] = known.max(n - from) as u8;\n            false\n        }\n    }\n\n    let total: i32 = matchsticks.iter().sum();\n    let side = total / 4;\n    let mut sticks = matchsticks;\n    sticks.sort_unstable_by(|a, b| b.cmp(a));\n    // ne deli se sa četiri, ili je jedan štapić duži od cele strane\n    if total % 4 != 0 || sticks[0] > side {\n        return false;\n    }\n    let failed = vec![0; 1 << sticks.len()];\n    // prazan skup, i nijedna započeta strana\n    Search {\n        sticks,\n        side,\n        failed,\n    }\n    .fill(0, 0, 0)\n}\n",
  "subset_table": "/// Da li od svih štapića može da se složi kvadrat, bez lomljenja.\npub fn makesquare(matchsticks: Vec<i32>) -> bool {\n    let total: i32 = matchsticks.iter().sum();\n    if total % 4 != 0 {\n        return false;\n    }\n    let side = total / 4;\n    let all = (1_usize << matchsticks.len()) - 1;\n    // Bit i u broju `set` kaže da je štapić i iskorišćen. Strane se pune\n    // redom, a built[set] je dužina započete strane; -1: ne može.\n    let mut built = vec![-1; all + 1];\n    built[0] = 0;\n    for set in 0..all {\n        let done = built[set];\n        if done < 0 {\n            continue; // do ovog skupa se ne stiže bez prelaska strane\n        }\n        for (i, &len) in matchsticks.iter().enumerate() {\n            // samo slobodan štapić koji ne prelazi kraj strane\n            if set >> i & 1 == 0 && done + len <= side {\n                // puna strana je 0: sledeći štapić počinje novu\n                built[set | 1 << i] = (done + len) % side;\n            }\n        }\n    }\n    built[all] == 0\n}\n"
 },
 "bench": {
  "yes": [
   {
    "n": 6,
    "backtracking": 104,
    "subset_table": 1316,
    "halves": 228,
    "remembered": 107,
    "no_memory": 78,
    "table_first": 172
   },
   {
    "n": 9,
    "backtracking": 185,
    "subset_table": 12802,
    "halves": 839,
    "remembered": 207,
    "no_memory": 152,
    "table_first": 1778
   },
   {
    "n": 12,
    "backtracking": 428,
    "subset_table": 98350,
    "halves": 4743,
    "remembered": 518,
    "no_memory": 296,
    "table_first": 15834
   },
   {
    "n": 15,
    "backtracking": 1659,
    "subset_table": 1025141,
    "halves": 34830,
    "remembered": 1498,
    "no_memory": 457,
    "table_first": 168858
   }
  ],
  "any": [
   {
    "n": 6,
    "backtracking": 77,
    "subset_table": 332,
    "halves": 217,
    "remembered": 82,
    "no_memory": 62,
    "table_first": 164
   },
   {
    "n": 9,
    "backtracking": 199,
    "subset_table": 4239,
    "halves": 1115,
    "remembered": 187,
    "no_memory": 120,
    "table_first": 1097
   },
   {
    "n": 12,
    "backtracking": 1743,
    "subset_table": 39755,
    "halves": 7329,
    "remembered": 669,
    "no_memory": 401,
    "table_first": 9120
   },
   {
    "n": 15,
    "backtracking": 21560,
    "subset_table": 562982,
    "halves": 45992,
    "remembered": 3788,
    "no_memory": 2333,
    "table_first": 98670
   }
  ],
  "near": [
   {
    "n": 6,
    "backtracking": 118,
    "subset_table": 184,
    "halves": 204,
    "remembered": 96,
    "no_memory": 68,
    "table_first": 123
   },
   {
    "n": 9,
    "backtracking": 2955,
    "subset_table": 1180,
    "halves": 1106,
    "remembered": 241,
    "no_memory": 165,
    "table_first": 690
   },
   {
    "n": 12,
    "backtracking": 78251,
    "subset_table": 10848,
    "halves": 7281,
    "remembered": 483,
    "no_memory": 250,
    "table_first": 4638
   },
   {
    "n": 15,
    "backtracking": 2602725,
    "subset_table": 98414,
    "halves": 58348,
    "remembered": 2207,
    "no_memory": 937,
    "table_first": 42683
   }
  ],
  "spread": [
   {
    "n": 6,
    "backtracking": 107,
    "subset_table": 513,
    "halves": 258,
    "remembered": 105,
    "no_memory": 76,
    "table_first": 137
   },
   {
    "n": 9,
    "backtracking": 445,
    "subset_table": 7430,
    "halves": 1154,
    "remembered": 316,
    "no_memory": 218,
    "table_first": 936
   },
   {
    "n": 12,
    "backtracking": 569,
    "subset_table": 86063,
    "halves": 8056,
    "remembered": 2096,
    "no_memory": 1535,
    "table_first": 15136
   },
   {
    "n": 15,
    "backtracking": 31007,
    "subset_table": 780679,
    "halves": 61397,
    "remembered": 35526,
    "no_memory": 41924,
    "table_first": 127494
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Subsets",
     "podskupovi.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Backtracking",
     "vracanje-unazad.html"
    ],
    [
     "Bitmask",
     "bitmaska.html"
    ],
    [
     "Bitmask DP",
     "dp-nad-podskupovima.html"
    ],
    [
     "Complement lookup",
     "trazenje-dopune.html"
    ],
    [
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
    ],
    [
     "Skipping duplicates",
     "preskakanje-duplikata.html"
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
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "let else",
     "let-else.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
