// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "levels": "/// U jednoj reči je `2^SHIFT` bitova, a `SHIFT` je najviše 6.\npub struct Levels<const SHIFT: u32> {\n    /// Nivo 0 su sami brojevi. Bit `i` u nivou iznad kaže da reč `i` ispod\n    /// nije nula. Poslednji nivo je jedna reč.\n    levels: Vec<Vec<u64>>,\n}\n\nimpl<const SHIFT: u32> Levels<SHIFT> {\n    /// Skup za brojeve od 0 do ispod `2^bits`.\n    pub fn new(bits: u32) -> Self {\n        const { assert!(SHIFT >= 1 && SHIFT <= 6) };\n        let (mut levels, mut left) = (Vec::new(), bits);\n        while left > SHIFT {\n            left -= SHIFT;\n            levels.push(vec![0; 1 << left]);\n        }\n        levels.push(vec![0]);\n        Levels { levels }\n    }\n\n    /// Reč u kojoj je mesto, i bit u njoj.\n    fn split(at: usize) -> (usize, usize) {\n        (at >> SHIFT, at & ((1 << SHIFT) - 1))\n    }\n\n    /// Najmanji član koji nije manji od `from`.\n    pub fn next(&self, from: u32) -> Option<u32> {\n        let mut at = from as usize;\n        for (height, level) in self.levels.iter().enumerate() {\n            let (word, bit) = Self::split(at);\n            // Bitovi ispod traženog mesta otpadaju pomeranjem.\n            let rest = level.get(word)? >> bit;\n            if rest != 0 {\n                at += rest.trailing_zeros() as usize;\n                // Naniže se u svakoj reči uzima najniži bit.\n                for lower in self.levels[..height].iter().rev() {\n                    let first = lower[at].trailing_zeros() as usize;\n                    at = at << SHIFT | first;\n                }\n                return Some(at as u32);\n            }\n            // U ovoj reči nema više ničega: koja je sledeća neprazna?\n            at = word + 1;\n        }\n        None\n    }\n\n    /// Vraća `false` ako je broj već u skupu.\n    pub fn insert(&mut self, value: u32) -> bool {\n        let mut at = value as usize;\n        for level in &mut self.levels {\n            let (word, bit) = Self::split(at);\n            let before = level[word];\n            level[word] |= 1 << bit;\n            if before != 0 {\n                // Reč ni pre nije bila prazna, pa se iznad sve već zna. Bit\n                // može da postoji samo u prvom nivou.\n                return before >> bit & 1 == 0;\n            }\n            at = word;\n        }\n        true\n    }\n\n    /// Vraća `false` ako broja nije ni bilo.\n    pub fn remove(&mut self, value: u32) -> bool {\n        let mut at = value as usize;\n        for level in &mut self.levels {\n            let (word, bit) = Self::split(at);\n            if level[word] >> bit & 1 == 0 {\n                // Samo u prvom nivou: iznad je bit neprazne reči upaljen.\n                return false;\n            }\n            level[word] &= !(1 << bit);\n            if level[word] != 0 {\n                // Reč nije ostala prazna, pa se iznad ništa ne menja.\n                return true;\n            }\n            at = word;\n        }\n        true\n    }\n}\n",
  "sorted": "#[derive(Default)]\npub struct Sorted {\n    values: Vec<u32>,\n}\n\nimpl Sorted {\n    /// Najmanji član koji nije manji od `from`.\n    pub fn next(&self, from: u32) -> Option<u32> {\n        let at = self.values.partition_point(|&value| value < from);\n        // Ako su svi manji, `at` je iza kraja, i odgovora nema.\n        self.values.get(at).copied()\n    }\n\n    /// Vraća `false` ako je broj već u skupu.\n    pub fn insert(&mut self, value: u32) -> bool {\n        let Err(at) = self.values.binary_search(&value) else {\n            return false;\n        };\n        // Svi veći se pomeraju za jedno mesto.\n        self.values.insert(at, value);\n        true\n    }\n\n    /// Vraća `false` ako broja nije ni bilo.\n    pub fn remove(&mut self, value: u32) -> bool {\n        let Ok(at) = self.values.binary_search(&value) else {\n            return false;\n        };\n        self.values.remove(at);\n        true\n    }\n}\n",
  "veb": "/// Skup brojeva ispod `2^bits`. Raspon do `BASE` bitova je jedna reč.\npub struct VanEmdeBoas<const BASE: u32> {\n    bits: u32,\n    root: Part<BASE>,\n}\n\nstruct Part<const BASE: u32> {\n    /// Mali raspon: jedan bit po broju. U velikom se ne koristi.\n    word: u64,\n    /// Veliki raspon; pravi se tek kad u njega nešto stigne.\n    big: Option<Box<Big<BASE>>>,\n}\n\nstruct Big<const BASE: u32> {\n    /// Najmanji član stoji samo ovde, i nije ni u jednoj kanti. Kad je\n    /// `min > max`, skup je prazan.\n    min: u32,\n    /// Najveći je i ovde i u svojoj kanti.\n    max: u32,\n    /// Redni brojevi kanti koje nisu prazne.\n    summary: Part<BASE>,\n    clusters: Vec<Part<BASE>>,\n}\n\n/// Kanta i mesto u njoj, kad mesto ima `low` bitova.\nfn split(value: u32, low: u32) -> (usize, u32) {\n    ((value >> low) as usize, value & ((1 << low) - 1))\n}\n\nimpl<const BASE: u32> Part<BASE> {\n    const EMPTY: Self = Part { word: 0, big: None };\n\n    /// Najmanji i najveći, bez ulaska u kante.\n    fn ends(&self, bits: u32) -> Option<(u32, u32)> {\n        if bits <= BASE {\n            let word = self.word;\n            let last = || 63 - word.leading_zeros();\n            return (word != 0).then(|| (word.trailing_zeros(), last()));\n        }\n        let big = self.big.as_ref()?;\n        (big.min <= big.max).then_some((big.min, big.max))\n    }\n\n    fn next(&self, from: u32, bits: u32) -> Option<u32> {\n        if bits <= BASE {\n            let rest = self.word >> from;\n            return (rest != 0).then(|| from + rest.trailing_zeros());\n        }\n        let (min, max) = self.ends(bits)?;\n        if from <= min {\n            return Some(min);\n        }\n        if from > max {\n            return None;\n        }\n        // Odgovor sigurno postoji, i u nekoj je kanti.\n        let (big, low) = (self.big.as_ref()?, bits / 2);\n        let (high, rest) = split(from, low);\n        let own = &big.clusters[high];\n        if own.ends(low).is_some_and(|(_, last)| rest <= last) {\n            // Sledeći je u istoj kanti: jedini dalji korak.\n            return Some((high as u32) << low | own.next(rest, low)?);\n        }\n        // Inače je prvi u sledećoj nepraznoj, a prvi se zna bez ulaska.\n        let high = big.summary.next(high as u32 + 1, bits - low)?;\n        let (first, _) = big.clusters[high as usize].ends(low)?;\n        Some(high << low | first)\n    }\n\n    fn insert(&mut self, mut value: u32, bits: u32) -> bool {\n        if bits <= BASE {\n            let before = self.word;\n            self.word |= 1 << value;\n            return before != self.word;\n        }\n        let ends = self.ends(bits);\n        let big = self.big.get_or_insert_with(|| {\n            Box::new(Big {\n                min: 0,\n                max: 0,\n                summary: Self::EMPTY,\n                clusters: Vec::new(),\n            })\n        });\n        if ends.is_none() {\n            // Prvi član: dva upisa, i nijedna kanta se ne dira.\n            (big.min, big.max) = (value, value);\n            return true;\n        }\n        if value == big.min {\n            return false;\n        }\n        if value < big.min {\n            // Nov najmanji ostaje ovde, a stari ide u svoju kantu.\n            std::mem::swap(&mut value, &mut big.min);\n        }\n        big.max = big.max.max(value);\n        let low = bits / 2;\n        if big.clusters.is_empty() {\n            let kinds = 1 << (bits - low);\n            big.clusters.resize_with(kinds, || Self::EMPTY);\n        }\n        let (high, rest) = split(value, low);\n        let own = &mut big.clusters[high];\n        if own.ends(low).is_none() {\n            // Kanta je bila prazna, pa je upis u nju gotov u jednom koraku.\n            big.summary.insert(high as u32, bits - low);\n        }\n        own.insert(rest, low)\n    }\n\n    fn remove(&mut self, mut value: u32, bits: u32) -> bool {\n        if bits <= BASE {\n            let before = self.word;\n            self.word &= !(1 << value);\n            return before != self.word;\n        }\n        let Some((min, max)) = self.ends(bits) else {\n            return false;\n        };\n        let Some(big) = &mut self.big else {\n            return false;\n        };\n        if value < min || value > max {\n            return false;\n        }\n        if min == max {\n            // Bio je jedini: skup je prazan, a kante ostaju za sledeći put.\n            (big.min, big.max) = (1, 0);\n            return true;\n        }\n        let low = bits / 2;\n        if value == min {\n            // Nov najmanji izlazi iz svoje kante i dolazi ovde.\n            let first = |part: &Self, bits| part.ends(bits).map(|e| e.0);\n            let high = first(&big.summary, bits - low).unwrap_or(0);\n            let rest = first(&big.clusters[high as usize], low);\n            value = high << low | rest.unwrap_or(0);\n            big.min = value;\n        }\n        let (high, rest) = split(value, low);\n        let own = &mut big.clusters[high];\n        if !own.remove(rest, low) {\n            return false;\n        }\n        if own.ends(low).is_none() {\n            big.summary.remove(high as u32, bits - low);\n        }\n        if value == max {\n            // Najveći je sada u poslednjoj nepraznoj kanti, ako takve ima.\n            let last = big.summary.ends(bits - low).and_then(|(_, high)| {\n                let (_, last) = big.clusters[high as usize].ends(low)?;\n                Some(high << low | last)\n            });\n            big.max = last.unwrap_or(big.min);\n        }\n        true\n    }\n}\n\nimpl<const BASE: u32> VanEmdeBoas<BASE> {\n    pub fn new(bits: u32) -> Self {\n        const { assert!(BASE >= 1 && BASE <= 6) };\n        assert!(bits <= 32);\n        let root = Part::EMPTY;\n        VanEmdeBoas { bits, root }\n    }\n\n    /// Najmanji član koji nije manji od `from`.\n    pub fn next(&self, from: u32) -> Option<u32> {\n        self.root.next(from, self.bits)\n    }\n\n    /// Vraća `false` ako je broj već u skupu.\n    pub fn insert(&mut self, value: u32) -> bool {\n        self.root.insert(value, self.bits)\n    }\n\n    /// Vraća `false` ako broja nije ni bilo.\n    pub fn remove(&mut self, value: u32) -> bool {\n        self.root.remove(value, self.bits)\n    }\n}\n"
 },
 "bench": {
  "usko": [
   {
    "n": 1000,
    "sorted": 22.32,
    "std": 60.29,
    "veb_knjiga": 39.69,
    "veb": 27,
    "levels": 10.59
   },
   {
    "n": 10000,
    "sorted": 31.19,
    "std": 82.51,
    "veb_knjiga": 74.02,
    "veb": 32.99,
    "levels": 10.96
   },
   {
    "n": 100000,
    "sorted": 52.63,
    "std": 120.97,
    "veb_knjiga": 136.92,
    "veb": 30.52,
    "levels": 6.79
   },
   {
    "n": 1000000,
    "sorted": 109.71,
    "std": 204.42,
    "veb_knjiga": 211.81,
    "veb": 24.7,
    "levels": 4.65
   }
  ],
  "siroko": [
   {
    "n": 1000,
    "sorted": 22.35,
    "std": 60.65,
    "veb_knjiga": 55.41,
    "veb": 38.39,
    "levels": 47.63
   },
   {
    "n": 10000,
    "sorted": 31.23,
    "std": 82.65,
    "veb_knjiga": 94.35,
    "veb": 50.75,
    "levels": 51.84
   },
   {
    "n": 100000,
    "sorted": 52.83,
    "std": 120.26,
    "veb_knjiga": 155.01,
    "veb": 87.54,
    "levels": 60.3
   },
   {
    "n": 1000000,
    "sorted": 106.66,
    "std": 201.81,
    "veb_knjiga": 494.41,
    "veb": 297.59,
    "levels": 72.59
   }
  ],
  "izmena_usko": [
   {
    "n": 1000,
    "sorted": 222.35,
    "std": 159.06,
    "veb_knjiga": 170.9,
    "veb": 88.39,
    "levels": 27.15
   },
   {
    "n": 10000,
    "sorted": 1371.46,
    "std": 203.09,
    "veb_knjiga": 298.43,
    "veb": 85.4,
    "levels": 35.13
   },
   {
    "n": 100000,
    "sorted": 17367.41,
    "std": 294.08,
    "veb_knjiga": 597.26,
    "veb": 75.99,
    "levels": 24.93
   },
   {
    "n": 1000000,
    "sorted": 219034.69,
    "std": 525.84,
    "veb_knjiga": 548.67,
    "veb": 75.41,
    "levels": 26.3
   }
  ],
  "izmena_siroko": [
   {
    "n": 1000,
    "sorted": 221.11,
    "std": 160.55,
    "veb_knjiga": 277.94,
    "veb": 136.49,
    "levels": 106.14
   },
   {
    "n": 10000,
    "sorted": 1345.03,
    "std": 203.14,
    "veb_knjiga": 404.8,
    "veb": 213.62,
    "levels": 105.11
   },
   {
    "n": 100000,
    "sorted": 17827.77,
    "std": 293.71,
    "veb_knjiga": 909.74,
    "veb": 602.33,
    "levels": 137.03
   },
   {
    "n": 1000000,
    "sorted": 217150.16,
    "std": 528.34,
    "veb_knjiga": 1432.07,
    "veb": 795.26,
    "levels": 203.16
   }
  ],
  "memorija_usko": [
   {
    "n": 1000,
    "sorted": 4.1,
    "std": 11.66,
    "veb_knjiga": 266.8,
    "veb": 177.39,
    "levels": 133.26
   },
   {
    "n": 10000,
    "sorted": 6.55,
    "std": 11.61,
    "veb_knjiga": 200.18,
    "veb": 59.04,
    "levels": 13.33
   },
   {
    "n": 100000,
    "sorted": 5.24,
    "std": 11.62,
    "veb_knjiga": 140.42,
    "veb": 5.9,
    "levels": 1.33
   },
   {
    "n": 1000000,
    "sorted": 4.19,
    "std": 11.62,
    "veb_knjiga": 44.39,
    "veb": 0.59,
    "levels": 0.13
   }
  ],
  "memorija_siroko": [
   {
    "n": 1000,
    "sorted": 4.1,
    "std": 11.66,
    "veb_knjiga": 1317.28,
    "veb": 1202.19,
    "levels": 545392.87
   },
   {
    "n": 10000,
    "sorted": 6.55,
    "std": 11.61,
    "veb_knjiga": 543.4,
    "veb": 441.7,
    "levels": 54539.29
   },
   {
    "n": 100000,
    "sorted": 5.24,
    "std": 11.62,
    "veb_knjiga": 1369.85,
    "veb": 1317.52,
    "levels": 5453.93
   },
   {
    "n": 1000000,
    "sorted": 4.19,
    "std": 11.62,
    "veb_knjiga": 451.18,
    "veb": 342.96,
    "levels": 545.39
   }
  ]
 },
 "concepts": []
};
