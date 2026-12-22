// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bitset": "#[derive(Default)]\npub struct Set {\n    words: Vec<u64>,\n}\n\nimpl Set {\n    pub fn from_values(values: &[u32]) -> Self {\n        let mut set = Self::default();\n        // Od najvećeg broja, da se niz reči zauzme samo jednom.\n        if let Some(&top) = values.iter().max() {\n            set.words = vec![0; top as usize / 64 + 1];\n        }\n        for &value in values {\n            set.insert(value);\n        }\n        set\n    }\n\n    /// Vraća da li je broj bio nov, kao i `HashSet::insert`.\n    pub fn insert(&mut self, value: u32) -> bool {\n        let (word, bit) = (value as usize / 64, 1u64 << (value % 64));\n        if word >= self.words.len() {\n            self.words.resize(word + 1, 0);\n        }\n        let new = self.words[word] & bit == 0;\n        self.words[word] |= bit;\n        new\n    }\n\n    pub fn remove(&mut self, value: u32) {\n        if let Some(word) = self.words.get_mut(value as usize / 64) {\n            *word &= !(1u64 << (value % 64));\n        }\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        // Reč van niza je isto što i reč puna nula.\n        let word = self.words.get(value as usize / 64);\n        word.is_some_and(|word| word >> (value % 64) & 1 == 1)\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        // `zip` staje kod kraćeg niza, i to je ovde tačno: dalje je\n        // jedan od skupova prazan.\n        let pairs = self.words.iter().zip(&other.words);\n        Set {\n            words: pairs.map(|(a, b)| a & b).collect(),\n        }\n    }\n\n    pub fn union(&self, other: &Set) -> Set {\n        // Polazi se od dužeg, jer rep dužeg mora da ostane u uniji.\n        let (long, short) = if self.words.len() >= other.words.len() {\n            (self, other)\n        } else {\n            (other, self)\n        };\n        let mut words = long.words.clone();\n        for (word, more) in words.iter_mut().zip(&short.words) {\n            *word |= more;\n        }\n        Set { words }\n    }\n\n    pub fn len(&self) -> usize {\n        let ones = self.words.iter().map(|word| word.count_ones());\n        ones.sum::<u32>() as usize\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.words.iter().all(|&word| word == 0)\n    }\n\n    /// Brojevi redom, od najmanjeg.\n    pub fn values(&self) -> Vec<u32> {\n        let mut out = Vec::with_capacity(self.len());\n        for (at, &word) in self.words.iter().enumerate() {\n            let mut left = word;\n            while left != 0 {\n                // Broj nula na desnom kraju je mesto najniže jedinice.\n                out.push(at as u32 * 64 + left.trailing_zeros());\n                // Ta jedinica se gasi, pa je sledeća na redu.\n                left &= left - 1;\n            }\n        }\n        out\n    }\n}\n",
  "chunked": "use std::cmp::Ordering;\n\nenum Block {\n    /// Uređena mesta unutar bloka, po dva bajta.\n    Few(Vec<u16>),\n    /// Po jedan bit za svako mesto u bloku.\n    Many(Vec<u64>),\n}\n\npub struct Set {\n    /// Blok ima 2^shift brojeva; kod Roaring-a je shift uvek 16.\n    shift: u32,\n    /// Redni brojevi nepraznih blokova, uređeni, i njihov sadržaj.\n    keys: Vec<u32>,\n    blocks: Vec<Block>,\n}\n\n/// Broj mesta do kog spisak nije veći od bitova: 16 bitova po mestu.\nfn limit(shift: u32) -> usize {\n    (1 << shift) / 16\n}\n\n/// Bitovi za spisak mesta.\nfn to_words(places: &[u16], shift: u32) -> Vec<u64> {\n    let mut words = vec![0; (1 << shift) / 64];\n    for &place in places {\n        words[usize::from(place / 64)] |= 1 << (place % 64);\n    }\n    words\n}\n\n/// Mesta svih jedinica, redom.\nfn to_places(words: &[u64]) -> Vec<u16> {\n    let mut places = Vec::new();\n    for (at, &word) in words.iter().enumerate() {\n        let mut left = word;\n        while left != 0 {\n            places.push((at * 64) as u16 + left.trailing_zeros() as u16);\n            left &= left - 1;\n        }\n    }\n    places\n}\n\n/// Bira manji oblik za bitove; prazan blok se ne čuva.\nfn from_words(words: Vec<u64>, shift: u32) -> Option<Block> {\n    let count: u32 = words.iter().map(|word| word.count_ones()).sum();\n    match count as usize {\n        0 => None,\n        n if n <= limit(shift) => Some(Block::Few(to_places(&words))),\n        _ => Some(Block::Many(words)),\n    }\n}\n\nimpl Block {\n    fn has(&self, place: u16) -> bool {\n        let (word, bit) = (usize::from(place / 64), place % 64);\n        match self {\n            Block::Few(places) => places.binary_search(&place).is_ok(),\n            Block::Many(words) => words[word] >> bit & 1 == 1,\n        }\n    }\n\n    fn words(&self, shift: u32) -> Vec<u64> {\n        match self {\n            Block::Few(places) => to_words(places, shift),\n            Block::Many(words) => words.clone(),\n        }\n    }\n\n    fn intersect(&self, other: &Block, shift: u32) -> Option<Block> {\n        match (self, other) {\n            // Oba su puna: reč po reč, pa se obliku ponovo bira veličina.\n            (Block::Many(a), Block::Many(b)) => {\n                let both = a.iter().zip(b).map(|(a, b)| a & b);\n                from_words(both.collect(), shift)\n            }\n            // Bar jedan je kratak: prolazi se kroz njega, a pita drugi.\n            (Block::Few(few), rest) | (rest, Block::Few(few)) => {\n                let both = few.iter().copied().filter(|&p| rest.has(p));\n                let places: Vec<u16> = both.collect();\n                (!places.is_empty()).then_some(Block::Few(places))\n            }\n        }\n    }\n\n    fn union(&self, other: &Block, shift: u32) -> Option<Block> {\n        let mut words = self.words(shift);\n        match other {\n            Block::Few(places) => {\n                for &place in places {\n                    words[usize::from(place / 64)] |= 1 << (place % 64);\n                }\n            }\n            Block::Many(more) => {\n                words.iter_mut().zip(more).for_each(|(a, b)| *a |= b);\n            }\n        }\n        from_words(words, shift)\n    }\n}\n\nimpl Set {\n    fn empty(shift: u32) -> Self {\n        assert!((6..=16).contains(&shift));\n        Self {\n            shift,\n            keys: Vec::new(),\n            blocks: Vec::new(),\n        }\n    }\n\n    fn push(&mut self, key: u32, block: Option<Block>) {\n        if let Some(block) = block {\n            self.keys.push(key);\n            self.blocks.push(block);\n        }\n    }\n\n    pub fn from_values(values: &[u32], shift: u32) -> Self {\n        let mut sorted = values.to_vec();\n        sorted.sort_unstable();\n        sorted.dedup();\n        let mut set = Self::empty(shift);\n        // Uzastopni brojevi sa istim gornjim bitovima su jedan blok.\n        for run in sorted.chunk_by(|a, b| a >> shift == b >> shift) {\n            let low = |value: &u32| (value & ((1 << shift) - 1)) as u16;\n            let places: Vec<u16> = run.iter().map(low).collect();\n            let block = if places.len() <= limit(shift) {\n                Block::Few(places)\n            } else {\n                Block::Many(to_words(&places, shift))\n            };\n            set.push(run[0] >> shift, Some(block));\n        }\n        set\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        let place = (value & ((1 << self.shift) - 1)) as u16;\n        let found = self.keys.binary_search(&(value >> self.shift));\n        found.is_ok_and(|at| self.blocks[at].has(place))\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        assert_eq!(self.shift, other.shift);\n        let (mut i, mut j) = (0, 0);\n        let mut out = Self::empty(self.shift);\n        while i < self.keys.len() && j < other.keys.len() {\n            match self.keys[i].cmp(&other.keys[j]) {\n                // Blok koji drugi nema preskače se ceo, bez čitanja.\n                Ordering::Less => i += 1,\n                Ordering::Greater => j += 1,\n                Ordering::Equal => {\n                    let (a, b) = (&self.blocks[i], &other.blocks[j]);\n                    out.push(self.keys[i], a.intersect(b, self.shift));\n                    i += 1;\n                    j += 1;\n                }\n            }\n        }\n        out\n    }\n\n    pub fn union(&self, other: &Set) -> Set {\n        assert_eq!(self.shift, other.shift);\n        let (mut i, mut j) = (0, 0);\n        let mut out = Self::empty(self.shift);\n        while i < self.keys.len() || j < other.keys.len() {\n            // Kad je jedan skup potrošen, njegov ključ je veći od svih.\n            let a = self.keys.get(i).copied().unwrap_or(u32::MAX);\n            let b = other.keys.get(j).copied().unwrap_or(u32::MAX);\n            let nothing = Block::Few(Vec::new());\n            let left = if a <= b { &self.blocks[i] } else { &nothing };\n            let right = if b <= a { &other.blocks[j] } else { &nothing };\n            out.push(a.min(b), left.union(right, self.shift));\n            i += usize::from(a <= b);\n            j += usize::from(b <= a);\n        }\n        out\n    }\n\n    pub fn values(&self) -> Vec<u32> {\n        let mut out = Vec::new();\n        for (key, block) in self.keys.iter().zip(&self.blocks) {\n            let full = |place: u16| key << self.shift | u32::from(place);\n            match block {\n                Block::Few(places) => {\n                    out.extend(places.iter().map(|&place| full(place)));\n                }\n                Block::Many(words) => {\n                    out.extend(to_places(words).into_iter().map(full));\n                }\n            }\n        }\n        out\n    }\n\n    /// Koliko blokova je spisak, a koliko bitovi.\n    pub fn shapes(&self) -> (usize, usize) {\n        let few = |block: &&Block| matches!(block, Block::Few(_));\n        let few = self.blocks.iter().filter(few).count();\n        (few, self.blocks.len() - few)\n    }\n}\n",
  "hashed": "use std::collections::HashSet;\n\npub struct Set {\n    items: HashSet<u32>,\n}\n\nimpl Set {\n    pub fn from_values(values: &[u32]) -> Self {\n        Self {\n            items: values.iter().copied().collect(),\n        }\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        self.items.contains(&value)\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        // Biblioteka sama prolazi kroz manji skup, a pita veći.\n        let both = self.items.intersection(&other.items);\n        Set {\n            items: both.copied().collect(),\n        }\n    }\n\n    pub fn union(&self, other: &Set) -> Set {\n        let any = self.items.union(&other.items);\n        Set {\n            items: any.copied().collect(),\n        }\n    }\n\n    /// Redosled je proizvoljan, pa za uređen ispis mora i sortiranje.\n    pub fn values(&self) -> Vec<u32> {\n        let mut out: Vec<u32> = self.items.iter().copied().collect();\n        out.sort_unstable();\n        out\n    }\n}\n",
  "sorted": "use std::cmp::Ordering;\n\npub struct Set {\n    items: Vec<u32>,\n}\n\nimpl Set {\n    pub fn from_values(values: &[u32]) -> Self {\n        let mut items = values.to_vec();\n        items.sort_unstable();\n        items.dedup();\n        Self { items }\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        self.items.binary_search(&value).is_ok()\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        let (a, b) = (&self.items, &other.items);\n        let (mut i, mut j, mut items) = (0, 0, Vec::new());\n        while i < a.len() && j < b.len() {\n            match a[i].cmp(&b[j]) {\n                // Manji broj više nema para: sve dalje u drugom je veće.\n                Ordering::Less => i += 1,\n                Ordering::Greater => j += 1,\n                Ordering::Equal => {\n                    items.push(a[i]);\n                    i += 1;\n                    j += 1;\n                }\n            }\n        }\n        Set { items }\n    }\n\n    pub fn union(&self, other: &Set) -> Set {\n        let (a, b) = (&self.items, &other.items);\n        let mut items = Vec::with_capacity(a.len() + b.len());\n        let (mut i, mut j) = (0, 0);\n        while i < a.len() && j < b.len() {\n            let next = a[i].min(b[j]);\n            items.push(next);\n            // Kad su jednaki, pomeraju se oba, pa nema duplikata.\n            i += usize::from(a[i] == next);\n            j += usize::from(b[j] == next);\n        }\n        // Od jednog skupa je ostao rep, i on ide ceo.\n        items.extend_from_slice(&a[i..]);\n        items.extend_from_slice(&b[j..]);\n        Set { items }\n    }\n\n    pub fn values(&self) -> Vec<u32> {\n        self.items.clone()\n    }\n}\n"
 },
 "bench": {
  "presek": [
   {
    "n": 100,
    "hashed": 1344.618,
    "sorted": 334.814,
    "bitset": 9755.205,
    "chunked": 579.764
   },
   {
    "n": 1000,
    "hashed": 13814.327,
    "sorted": 3229.865,
    "bitset": 10354.011,
    "chunked": 9984.225
   },
   {
    "n": 10000,
    "hashed": 150639.203,
    "sorted": 98003.266,
    "bitset": 10578.937,
    "chunked": 180062.766
   },
   {
    "n": 100000,
    "hashed": 2572565.5,
    "sorted": 1069331.25,
    "bitset": 11112.952,
    "chunked": 111983.938
   },
   {
    "n": 500000,
    "hashed": 30919601,
    "sorted": 5279289,
    "bitset": 10500.983,
    "chunked": 26585.449
   }
  ],
  "unija": [
   {
    "n": 100,
    "hashed": 6834.495,
    "sorted": 773.523,
    "bitset": 12546.265,
    "chunked": 32111.781
   },
   {
    "n": 1000,
    "hashed": 80262.812,
    "sorted": 7599.983,
    "bitset": 12697.467,
    "chunked": 50193.516
   },
   {
    "n": 10000,
    "hashed": 788155.312,
    "sorted": 75391.617,
    "bitset": 12003.248,
    "chunked": 159111.406
   },
   {
    "n": 100000,
    "hashed": 9115169,
    "sorted": 719587.625,
    "bitset": 12583.979,
    "chunked": 29399.836
   },
   {
    "n": 500000,
    "hashed": 42144992,
    "sorted": 2885893,
    "bitset": 12527.373,
    "chunked": 29329.178
   }
  ],
  "pitanje": [
   {
    "n": 100,
    "hashed": 24866.922,
    "sorted": 16838.975,
    "bitset": 6815.024,
    "chunked": 27402.635
   },
   {
    "n": 1000,
    "hashed": 25342.826,
    "sorted": 24119.711,
    "bitset": 6875.757,
    "chunked": 31265.68
   },
   {
    "n": 10000,
    "hashed": 24088.611,
    "sorted": 35547.75,
    "bitset": 6897.445,
    "chunked": 38401.828
   },
   {
    "n": 100000,
    "hashed": 29557.652,
    "sorted": 57303.34,
    "bitset": 6919.781,
    "chunked": 14947.351
   },
   {
    "n": 500000,
    "hashed": 34245.383,
    "sorted": 93838.641,
    "bitset": 6879.405,
    "chunked": 14558.81
   }
  ],
  "prolaz": [
   {
    "n": 100,
    "hashed": 886.959,
    "sorted": 29.051,
    "bitset": 44560.109,
    "chunked": 253.086
   },
   {
    "n": 1000,
    "hashed": 10854.061,
    "sorted": 108.836,
    "bitset": 54782.355,
    "chunked": 1100.458
   },
   {
    "n": 10000,
    "hashed": 152177.812,
    "sorted": 1448.437,
    "bitset": 105434.453,
    "chunked": 9702.826
   },
   {
    "n": 100000,
    "hashed": 1823117.625,
    "sorted": 24526.598,
    "bitset": 204931.594,
    "chunked": 357668.125
   },
   {
    "n": 500000,
    "hashed": 10173912,
    "sorted": 257972.375,
    "bitset": 542059.75,
    "chunked": 1640517.875
   }
  ],
  "memorija": [
   {
    "n": 100,
    "hashed": 656,
    "sorted": 400,
    "bitset": 130952,
    "chunked": 776
   },
   {
    "n": 1000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 130952,
    "chunked": 2576
   },
   {
    "n": 10000,
    "hashed": 81936,
    "sorted": 40000,
    "bitset": 131072,
    "chunked": 20576
   },
   {
    "n": 100000,
    "hashed": 655376,
    "sorted": 400000,
    "bitset": 131072,
    "chunked": 131648
   },
   {
    "n": 500000,
    "hashed": 5242896,
    "sorted": 2000000,
    "bitset": 131072,
    "chunked": 131648
   }
  ],
  "retko": [
   {
    "n": 10000,
    "hashed": 20786.998,
    "sorted": 3287.24,
    "bitset": 85.406,
    "chunked": 23539.184
   },
   {
    "n": 100000,
    "hashed": 16809.104,
    "sorted": 3299.788,
    "bitset": 686.934,
    "chunked": 20306.861
   },
   {
    "n": 1000000,
    "hashed": 16261.857,
    "sorted": 3274.844,
    "bitset": 10840.829,
    "chunked": 12080.315
   },
   {
    "n": 10000000,
    "hashed": 16232.531,
    "sorted": 3911.091,
    "bitset": 126108.641,
    "chunked": 6888.579
   },
   {
    "n": 100000000,
    "hashed": 16250.809,
    "sorted": 3810.222,
    "bitset": 2976822,
    "chunked": 6647.317
   }
  ],
  "retko_memorija": [
   {
    "n": 10000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 1248,
    "chunked": 2144
   },
   {
    "n": 100000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 12504,
    "chunked": 2144
   },
   {
    "n": 1000000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 124992,
    "chunked": 2576
   },
   {
    "n": 10000000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 1249088,
    "chunked": 11216
   },
   {
    "n": 100000000,
    "hashed": 10256,
    "sorted": 4000,
    "bitset": 12493152,
    "chunked": 38864
   }
  ]
 },
 "concepts": []
};
