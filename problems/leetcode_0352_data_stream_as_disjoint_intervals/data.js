// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bit_table": "const VALUES: usize = 10_001;\n// U poslednjoj reči uvek ostaje nula iza najveće vrednosti,\n// pa se i poslednji opseg negde završi.\nconst WORDS: usize = VALUES / 64 + 1;\n\npub struct SummaryRanges {\n    // Bit v % 64 u reči v / 64 kaže da li je broj v stigao.\n    words: [u64; WORDS],\n}\n\nimpl SummaryRanges {\n    // Default nije potreban; LeetCode zove samo new.\n    #[allow(clippy::new_without_default)]\n    pub fn new() -> Self {\n        SummaryRanges { words: [0; WORDS] }\n    }\n\n    pub fn add_num(&mut self, value: i32) {\n        let v = value as usize;\n        // Ponovljen broj upisuje jedinicu preko jedinice.\n        self.words[v / 64] |= 1 << (v % 64);\n    }\n\n    pub fn get_intervals(&self) -> Vec<Vec<i32>> {\n        let mut ranges = Vec::new();\n        let mut open = None; // početak opsega koji još traje\n        let mut before = 0; // bit neposredno ispred ove reči\n        for (w, &word) in self.words.iter().enumerate() {\n            // Jedinica tamo gde se bit razlikuje od prethodnog:\n            // tu opseg počinje, ili je prvi broj iza njega.\n            let mut edges = word ^ (word << 1 | before);\n            if edges == 0 {\n                continue; // sve nule ili sve jedinice: ništa novo\n            }\n            before = word >> 63;\n            while edges != 0 {\n                let v = (w * 64) as i32 + edges.trailing_zeros() as i32;\n                match open.take() {\n                    None => open = Some(v),\n                    Some(start) => ranges.push(vec![start, v - 1]),\n                }\n                edges &= edges - 1; // skini najnižu jedinicu\n            }\n        }\n        ranges\n    }\n}\n",
  "number_set": "use std::collections::BTreeSet;\n\n#[derive(Default)]\npub struct SummaryRanges {\n    // Skup sam odbacuje ponovljen broj i drži ostale uređene.\n    numbers: BTreeSet<i32>,\n}\n\nimpl SummaryRanges {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, value: i32) {\n        self.numbers.insert(value);\n    }\n\n    pub fn get_intervals(&self) -> Vec<Vec<i32>> {\n        let mut ranges: Vec<Vec<i32>> = Vec::new();\n        // Brojevi stižu od najmanjeg, pa se gleda samo poslednji opseg.\n        for &x in &self.numbers {\n            match ranges.last_mut() {\n                // Nadovezuje se tačno na njegov kraj: opseg se produži.\n                Some(last) if last[1] + 1 == x => last[1] = x,\n                // Između je rupa, ili opsega još nema: počinje nov.\n                _ => ranges.push(vec![x, x]),\n            }\n        }\n        ranges\n    }\n}\n",
  "range_map": "use std::collections::BTreeMap;\n\n#[derive(Default)]\npub struct SummaryRanges {\n    // početak -> kraj; između svaka dva opsega fali bar jedan broj.\n    ranges: BTreeMap<i32, i32>,\n}\n\nimpl SummaryRanges {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, value: i32) {\n        // Poslednji opseg koji počinje na broju ili pre njega.\n        let mut start = value;\n        if let Some((&s, &end)) = self.ranges.range(..=value).next_back() {\n            if end >= value {\n                return; // broj je već u opsegu\n            }\n            if end == value - 1 {\n                start = s; // nadovezuje se na levog suseda\n            }\n        }\n        // Desni sused može da počne samo na value + 1. Ako postoji,\n        // briše se, a njegov kraj postaje kraj zajedničkog opsega.\n        let end = self.ranges.remove(&(value + 1)).unwrap_or(value);\n        // Nov ključ, ili nov kraj za levog suseda.\n        self.ranges.insert(start, end);\n    }\n\n    pub fn get_intervals(&self) -> Vec<Vec<i32>> {\n        self.ranges.iter().map(|(&s, &e)| vec![s, e]).collect()\n    }\n}\n",
  "sorted_ranges": "#[derive(Default)]\npub struct SummaryRanges {\n    // (početak, kraj), uređeni; između svaka dva fali bar jedan broj.\n    ranges: Vec<(i32, i32)>,\n}\n\nimpl SummaryRanges {\n    pub fn new() -> Self {\n        Self::default()\n    }\n\n    pub fn add_num(&mut self, value: i32) {\n        // Preskaču se svi koji se završe pre suseda value - 1.\n        let at = self.ranges.partition_point(|r| r.1 < value - 1);\n        match self.ranges.get(at).copied() {\n            Some((start, end)) if start <= value => {\n                if end >= value {\n                    return; // broj je već u opsegu\n                }\n                // Kraj je tačno value - 1. Možda se dodiruje i sledeći.\n                match self.ranges.get(at + 1).copied() {\n                    Some((next, far)) if next == value + 1 => {\n                        // Rupa od jednog broja je popunjena: dva u jedan.\n                        self.ranges[at].1 = far;\n                        self.ranges.remove(at + 1);\n                    }\n                    _ => self.ranges[at].1 = value,\n                }\n            }\n            // Opseg počinje odmah iza broja: početak se pomera ulevo.\n            Some((start, _)) if start == value + 1 => {\n                self.ranges[at].0 = value;\n            }\n            // Nema suseda: nov opseg, a svi iza njega se pomere.\n            _ => self.ranges.insert(at, (value, value)),\n        }\n    }\n\n    pub fn get_intervals(&self) -> Vec<Vec<i32>> {\n        self.ranges.iter().map(|r| vec![r.0, r.1]).collect()\n    }\n}\n"
 },
 "bench": {
  "rare": [
   {
    "n": 10,
    "number_set": 647.7,
    "sorted_ranges": 552.9,
    "range_map": 746.1,
    "bit_table": 706.2,
    "union_find": 11379.6
   },
   {
    "n": 100,
    "number_set": 9775.2,
    "sorted_ranges": 8061,
    "range_map": 14203.8,
    "bit_table": 5393.5,
    "union_find": 18406.3
   },
   {
    "n": 1000,
    "number_set": 156216.8,
    "sorted_ranges": 159464.2,
    "range_map": 251042.6,
    "bit_table": 87397.4,
    "union_find": 143487.1
   },
   {
    "n": 5000,
    "number_set": 1990326.2,
    "sorted_ranges": 1800629.2,
    "range_map": 2186465.8,
    "bit_table": 1314959.5,
    "union_find": 1807787.5
   },
   {
    "n": 30000,
    "number_set": 14125473,
    "sorted_ranges": 8776942,
    "range_map": 11335311,
    "bit_table": 6109485,
    "union_find": 7690264
   }
  ],
  "each": [
   {
    "n": 10,
    "number_set": 2428.2,
    "sorted_ranges": 1865.5,
    "range_map": 2245.1,
    "bit_table": 4302.3,
    "union_find": 99021
   },
   {
    "n": 100,
    "number_set": 177874.7,
    "sorted_ranges": 201126,
    "range_map": 257691.2,
    "bit_table": 272329.2,
    "union_find": 1222197.3
   },
   {
    "n": 300,
    "number_set": 1502794.2,
    "sorted_ranges": 1978436.7,
    "range_map": 2434547.3,
    "bit_table": 1560096.2,
    "union_find": 5646017.7
   },
   {
    "n": 1000,
    "number_set": 15491431,
    "sorted_ranges": 20359828,
    "range_map": 25597248,
    "bit_table": 14509581,
    "union_find": 36885349
   },
   {
    "n": 3000,
    "number_set": 185880419,
    "sorted_ranges": 146657527,
    "range_map": 172101132,
    "bit_table": 163260987,
    "union_find": 226351383
   }
  ],
  "apart": [
   {
    "n": 10,
    "number_set": 551.1,
    "sorted_ranges": 567.4,
    "range_map": 583.7,
    "bit_table": 557.3,
    "union_find": 11101.9
   },
   {
    "n": 100,
    "number_set": 8131.9,
    "sorted_ranges": 8352.8,
    "range_map": 9557.7,
    "bit_table": 3611.1,
    "union_find": 16243.6
   },
   {
    "n": 1000,
    "number_set": 131705.5,
    "sorted_ranges": 238360.1,
    "range_map": 250218.5,
    "bit_table": 86465.1,
    "union_find": 129482.9
   },
   {
    "n": 5000,
    "number_set": 2570679,
    "sorted_ranges": 5473192.2,
    "range_map": 2659460.2,
    "bit_table": 2235282.5,
    "union_find": 2346132.8
   },
   {
    "n": 30000,
    "number_set": 33252943,
    "sorted_ranges": 24241206,
    "range_map": 24795929,
    "bit_table": 30593028,
    "union_find": 30950459
   }
  ],
  "runs": [
   {
    "n": 10,
    "number_set": 2578.6,
    "sorted_ranges": 1781.8,
    "range_map": 2304.4,
    "bit_table": 4140.4,
    "union_find": 99051
   },
   {
    "n": 100,
    "number_set": 78178.2,
    "sorted_ranges": 24060.5,
    "range_map": 33179.3,
    "bit_table": 64137.7,
    "union_find": 1000883.9
   },
   {
    "n": 1000,
    "number_set": 2604490.8,
    "sorted_ranges": 250375.7,
    "range_map": 336192.4,
    "bit_table": 560619.8,
    "union_find": 9723537.7
   },
   {
    "n": 3000,
    "number_set": 20759824.3,
    "sorted_ranges": 743034,
    "range_map": 1019213.7,
    "bit_table": 1689086.5,
    "union_find": 26786563.2
   },
   {
    "n": 9000,
    "number_set": 177082561,
    "sorted_ranges": 3175666.5,
    "range_map": 4036278.5,
    "bit_table": 7005504.5,
    "union_find": 53550545
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Intervals",
     "intervali.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Binary search",
     "binarna-pretraga.html"
    ],
    [
     "Clearing the lowest set bit",
     "brisanje-najnizeg-bita.html"
    ],
    [
     "Direct addressing",
     "direktno-adresiranje.html"
    ],
    [
     "Grouping consecutive runs",
     "grupisanje-uzastopnih.html"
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
    ],
    [
     "BTreeMap",
     "btreemap.html"
    ],
    [
     "BTreeSet",
     "btreeset.html"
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
     "Default",
     "default.html"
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
     "last_mut",
     "last-mut.html"
    ],
    [
     "match guards",
     "match-sa-uslovom.html"
    ],
    [
     "partition_point",
     "partition-point.html"
    ],
    [
     "trailing_zeros and count_ones",
     "trailing-zeros-i-count-ones.html"
    ],
    [
     "Vec::insert",
     "vec-insert.html"
    ],
    [
     "Vec::remove",
     "vec-remove.html"
    ]
   ]
  ]
 ]
};
