// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "backtracking": "/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.\npub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {\n    /// Da li pobeđuje onaj ko je sada na potezu. Bit i u `used` kaže da je\n    /// broj i + 1 potrošen, a `left` je koliko još nedostaje do cilja.\n    fn wins(n: i32, used: u32, left: i32) -> bool {\n        for i in 0..n {\n            if used >> i & 1 == 1 {\n                continue; // svaki broj sme samo jednom\n            }\n            let pick = i + 1;\n            // cilj je dostignut ovim potezom, ili protivnik posle njega gubi\n            if pick >= left || !wins(n, used | 1 << i, left - pick) {\n                return true;\n            }\n        }\n        // svaki slobodan broj vodi u protivnikovu pobedu\n        false\n    }\n\n    let n = max_choosable_integer;\n    if desired_total <= 0 {\n        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen\n    }\n    if n * (n + 1) / 2 < desired_total {\n        return false; // ni svi brojevi zajedno ne stižu do cilja\n    }\n    wins(n, 0, desired_total)\n}\n",
  "memo": "/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.\npub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {\n    const WIN: u8 = 1;\n    const LOSS: u8 = 2;\n\n    /// `known[used]` je 0 dok ishod nije poznat. Koliko još nedostaje ne\n    /// ulazi u ključ: to je cilj manje zbir potrošenih, a njih daje `used`.\n    fn wins(n: i32, used: usize, left: i32, known: &mut [u8]) -> bool {\n        if known[used] != 0 {\n            return known[used] == WIN;\n        }\n        let mut answer = false;\n        // od najvećeg: ako ijedan broj završava partiju, prvi to pokaže\n        for i in (0..n).rev() {\n            if used >> i & 1 == 1 {\n                continue; // svaki broj sme samo jednom\n            }\n            let pick = i + 1;\n            if pick >= left || !wins(n, used | 1 << i, left - pick, known) {\n                answer = true;\n                break;\n            }\n        }\n        known[used] = if answer { WIN } else { LOSS };\n        answer\n    }\n\n    let n = max_choosable_integer;\n    if desired_total <= 0 {\n        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen\n    }\n    if n * (n + 1) / 2 < desired_total {\n        return false; // ni svi brojevi zajedno ne stižu do cilja\n    }\n    // jedan bajt za svaki od 2ⁿ skupova\n    let mut known = vec![0; 1 << n];\n    wins(n, 0, desired_total, &mut known)\n}\n",
  "packed_table": "/// Da li prvi igrač sigurno prvi stiže do zadatog zbira.\npub fn can_i_win(max_choosable_integer: i32, desired_total: i32) -> bool {\n    /// Brojevi 1–6 biraju bit u reči, a ostali biraju reč.\n    const LOW: usize = 6;\n    /// WITHOUT[i]: bitovi (skupovi) u kojima broj i + 1 nije potrošen.\n    const WITHOUT: [u64; LOW] = [\n        0x5555_5555_5555_5555,\n        0x3333_3333_3333_3333,\n        0x0F0F_0F0F_0F0F_0F0F,\n        0x00FF_00FF_00FF_00FF,\n        0x0000_FFFF_0000_FFFF,\n        0x0000_0000_FFFF_FFFF,\n    ];\n\n    /// OPEN[left]: skupovi malih brojeva sa zbirom manjim od `left`.\n    /// SIZED[k]: skupovi od tačno k malih brojeva.\n    const TABLES: ([u64; 23], [u64; LOW + 1]) = {\n        let (mut open, mut sized) = ([0; 23], [0; LOW + 1]);\n        let mut set = 0_usize;\n        while set < 64 {\n            let (mut sum, mut size, mut i) = (0, 0, 0);\n            while i < LOW {\n                if set >> i & 1 == 1 {\n                    sum += i + 1;\n                    size += 1;\n                }\n                i += 1;\n            }\n            sized[size] |= 1 << set;\n            // isti skup važi i za svako veće `left`\n            while sum < 22 {\n                sum += 1;\n                open[sum] |= 1 << set;\n            }\n            set += 1;\n        }\n        (open, sized)\n    };\n    const OPEN: [u64; 23] = TABLES.0;\n    const SIZED: [u64; LOW + 1] = TABLES.1;\n\n    struct Table {\n        n: usize,\n        /// Bit je 1 kad iz tog skupa pobeđuje onaj ko je na potezu.\n        wins: Vec<u64>,\n    }\n\n    impl Table {\n        /// O brojevima većim od `next` je odlučeno: `word` su oni potrošeni,\n        /// a `left` je koliko posle njih nedostaje do cilja.\n        fn fill(&mut self, next: usize, word: usize, left: i32) {\n            if left <= 0 {\n                return; // partija je gotova, i ko je na potezu je izgubio\n            }\n            if next > LOW {\n                // Prvo veći skup, jer potez uvek vodi u veći.\n                let bit = 1 << (next - LOW - 1);\n                self.fill(next - 1, word | bit, left - next as i32);\n                self.fill(next - 1, word, left);\n                return;\n            }\n            // u ovim skupovima partija još traje (1 + 2 + … + 6 = 21)\n            let open = OPEN[left.min(22) as usize];\n            // Potez velikim brojem: druga, već gotova reč, na istom bitu.\n            let mut row = 0;\n            let mut free = self.wins.len() - 1 - word;\n            while free != 0 {\n                row |= !self.wins[word | 1 << free.trailing_zeros()];\n                free &= free - 1; // sledeći slobodan broj\n            }\n            row &= open;\n            // Potez malim brojem ostaje u reči; veći skupovi idu prvi.\n            let low = self.n.min(LOW);\n            for size in (0..low).rev() {\n                if row == open {\n                    break; // svaki skup u reči je već pobeda\n                }\n                let mut better = 0;\n                for (i, without) in WITHOUT.iter().enumerate().take(low) {\n                    better |= (!row >> (1 << i)) & without;\n                }\n                row |= better & SIZED[size] & open;\n            }\n            self.wins[word] = row;\n        }\n    }\n\n    let n = max_choosable_integer as usize;\n    if desired_total <= 0 {\n        return true; // po dogovoru sa LeetCode-a: cilj je već ispunjen\n    }\n    if n * (n + 1) / 2 < desired_total as usize {\n        return false; // ni svi brojevi zajedno ne stižu do cilja\n    }\n    let mut table = Table {\n        n,\n        wins: vec![0; 1 << n.saturating_sub(LOW)],\n    };\n    table.fill(n, 0, desired_total);\n    table.wins[0] & 1 == 1\n}\n"
 },
 "bench": {
  "half": [
   {
    "n": 5,
    "backtracking": 93.1,
    "memo": 77,
    "packed_table": 54.9,
    "byte_table": 177.1
   },
   {
    "n": 8,
    "backtracking": 1899.2,
    "memo": 606.8,
    "packed_table": 153.4,
    "byte_table": 1552.3
   },
   {
    "n": 10,
    "backtracking": 37440.2,
    "memo": 1815.8,
    "packed_table": 410.6,
    "byte_table": 10837.3
   },
   {
    "n": 12,
    "backtracking": 512679.6,
    "memo": 22922.6,
    "packed_table": 1345.4,
    "byte_table": 60103.1
   },
   {
    "n": 15,
    "backtracking": null,
    "memo": 154103.8,
    "packed_table": 10071.4,
    "byte_table": 578030.2
   },
   {
    "n": 20,
    "backtracking": null,
    "memo": 9417720.5,
    "packed_table": 323973.4,
    "byte_table": 22230607.5
   }
  ],
  "full": [
   {
    "n": 5,
    "backtracking": 163.6,
    "memo": 171.3,
    "packed_table": 54.8,
    "byte_table": 210.5
   },
   {
    "n": 8,
    "backtracking": 7805.3,
    "memo": 1425.3,
    "packed_table": 152.1,
    "byte_table": 1961.9
   },
   {
    "n": 10,
    "backtracking": 99174.1,
    "memo": 5042.2,
    "packed_table": 574,
    "byte_table": 16323
   },
   {
    "n": 12,
    "backtracking": 1466996.2,
    "memo": 15553.1,
    "packed_table": 2163.7,
    "byte_table": 98473.5
   },
   {
    "n": 15,
    "backtracking": null,
    "memo": 49543.4,
    "packed_table": 17892.4,
    "byte_table": 970658.8
   },
   {
    "n": 20,
    "backtracking": null,
    "memo": 1070719,
    "packed_table": 629465.9,
    "byte_table": 34400165.8
   }
  ],
  "small": [
   {
    "n": 5,
    "backtracking": 76.8,
    "memo": 87.8,
    "packed_table": 57.7,
    "byte_table": 173.4
   },
   {
    "n": 8,
    "backtracking": 277.2,
    "memo": 135.7,
    "packed_table": 83.1,
    "byte_table": 900
   },
   {
    "n": 10,
    "backtracking": 624.7,
    "memo": 161.2,
    "packed_table": 136.9,
    "byte_table": 3087.7
   },
   {
    "n": 12,
    "backtracking": 1312.9,
    "memo": 251,
    "packed_table": 203.1,
    "byte_table": 11393.9
   },
   {
    "n": 15,
    "backtracking": null,
    "memo": 1010.1,
    "packed_table": 423.4,
    "byte_table": 87860.4
   },
   {
    "n": 20,
    "backtracking": null,
    "memo": 40900.4,
    "packed_table": 4549.6,
    "byte_table": 3238380.8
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
     "Dynamic programming",
     "dinamicko-programiranje.html"
    ],
    [
     "Game theory",
     "teorija-igara.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Arithmetic series",
     "gausov-zbir.html"
    ],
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
     "Bit packing",
     "pakovanje-u-bite.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Memoization",
     "memoizacija.html"
    ],
    [
     "Minimax",
     "minimaks.html"
    ],
    [
     "Pruning",
     "odsecanje.html"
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
     "const",
     "const.html"
    ],
    [
     "enumerate",
     "enumerate.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "rev",
     "rev.html"
    ],
    [
     "take",
     "take.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ]
   ]
  ]
 ]
};
