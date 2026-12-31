// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "counting": "/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.\nfn hash(word: &str) -> u64 {\n    let start = 0xCBF2_9CE4_8422_2325;\n    let mut h: u64 = word.bytes().fold(start, |h, byte| {\n        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)\n    });\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Najveći broj koji staje u četiri bita.\nconst FULL: u8 = 15;\n\npub struct Filter {\n    /// U svakom bajtu su dva brojača.\n    pairs: Vec<u8>,\n    k: u64,\n}\n\nimpl Filter {\n    /// `counters` se zaokruži na umnožak od 16, a `k` je najviše 16.\n    pub fn new(counters: usize, k: u64) -> Self {\n        Self {\n            pairs: vec![0; counters.div_ceil(16).max(1) * 8],\n            k: k.clamp(1, 16),\n        }\n    }\n\n    /// Mesta jedne reči. Korak je neparan, pa se nijedno ne ponovi.\n    fn places(&self, word: &str) -> impl Iterator<Item = usize> + use<> {\n        let (h, all) = (hash(word), self.pairs.len() as u64 * 2);\n        let step = (h >> 32) | 1;\n        (0..self.k).map(move |i| ((h % all + i * step) % all) as usize)\n    }\n\n    fn count(&self, at: usize) -> u8 {\n        self.pairs[at / 2] >> (at % 2 * 4) & 15\n    }\n\n    pub fn insert(&mut self, word: &str) {\n        for at in self.places(word) {\n            // Pun brojač ostaje pun: više ne zna koliko ih je bilo.\n            if self.count(at) < FULL {\n                self.pairs[at / 2] += 1 << (at % 2 * 4);\n            }\n        }\n    }\n\n    /// `false` je sigurno, a `true` znači samo „možda“.\n    pub fn contains(&self, word: &str) -> bool {\n        self.places(word).all(|at| self.count(at) > 0)\n    }\n\n    /// Samo za reč koja je zaista dodata. Vraća `false` ako sigurno nije.\n    pub fn remove(&mut self, word: &str) -> bool {\n        let found = self.contains(word);\n        for at in self.places(word).filter(|_| found) {\n            if self.count(at) < FULL {\n                self.pairs[at / 2] -= 1 << (at % 2 * 4);\n            }\n        }\n        found\n    }\n}\n",
  "cuckoo": "/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.\nfn hash(word: &str) -> u64 {\n    let start = 0xCBF2_9CE4_8422_2325;\n    let mut h: u64 = word.bytes().fold(start, |h, byte| {\n        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)\n    });\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Posle toliko seljenja se smatra da mesta nema.\nconst MOST_MOVES: usize = 500;\n\n/// `SLOTS` je broj mesta u jednoj kanti; uobičajeno je 4.\npub struct Filter<const SLOTS: usize> {\n    /// Nula je prazno mesto, pa nijedan otisak nije nula.\n    buckets: Vec<[u16; SLOTS]>,\n    /// Koliko bitova heša čini otisak, od 1 do 16.\n    bits: u32,\n}\n\nimpl<const SLOTS: usize> Filter<SLOTS> {\n    /// Broj kanti mora da bude stepen dvojke, pa mesta može biti i više.\n    pub fn new(places: usize, bits: u32) -> Self {\n        let buckets = places.div_ceil(SLOTS).next_power_of_two();\n        Self {\n            buckets: vec![[0; SLOTS]; buckets],\n            bits: bits.clamp(1, 16),\n        }\n    }\n\n    /// Otisak su najviši bitovi heša, a kanta zavisi od najnižih.\n    fn mark_and_bucket(&self, word: &str) -> (u16, usize) {\n        let h = hash(word);\n        let mark = (h >> (64 - self.bits)) as u16;\n        (mark.max(1), h as usize & (self.buckets.len() - 1))\n    }\n\n    /// Druga moguća kanta. Pozvana za nju, vraća onu prvu.\n    fn other(&self, bucket: usize, mark: u16) -> usize {\n        let jump = u64::from(mark).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n        bucket ^ ((jump >> 32) as usize & (self.buckets.len() - 1))\n    }\n\n    /// `false` je sigurno, a `true` znači samo „možda“.\n    pub fn contains(&self, word: &str) -> bool {\n        let (mark, first) = self.mark_and_bucket(word);\n        let second = self.other(first, mark);\n        let holds = |bucket: usize| self.buckets[bucket].contains(&mark);\n        holds(first) || holds(second)\n    }\n\n    /// Vraća `false` kad nema mesta; filter tada ostaje kakav je bio.\n    pub fn insert(&mut self, word: &str) -> bool {\n        let (mut mark, first) = self.mark_and_bucket(word);\n        let second = self.other(first, mark);\n        if self.put(first, mark) || self.put(second, mark) {\n            return true;\n        }\n        let mut bucket = second;\n        for step in 0..MOST_MOVES {\n            // Zauzmi tuđe mesto, a istisnuti ide u svoju drugu kantu.\n            let slot = step % SLOTS;\n            std::mem::swap(&mut self.buckets[bucket][slot], &mut mark);\n            bucket = self.other(bucket, mark);\n            if self.put(bucket, mark) {\n                return true;\n            }\n        }\n        // Isti put unazad: svaki otisak se vraća odakle je izbačen.\n        for step in (0..MOST_MOVES).rev() {\n            bucket = self.other(bucket, mark);\n            let slot = step % SLOTS;\n            std::mem::swap(&mut self.buckets[bucket][slot], &mut mark);\n        }\n        false\n    }\n\n    /// Upiše otisak na prazno mesto kante, ako ga ima.\n    fn put(&mut self, bucket: usize, mark: u16) -> bool {\n        let slots = &mut self.buckets[bucket];\n        let Some(free) = slots.iter_mut().find(|slot| **slot == 0) else {\n            return false;\n        };\n        *free = mark;\n        true\n    }\n\n    /// Samo za reč koja je zaista dodata. Vraća `false` ako sigurno nije.\n    pub fn remove(&mut self, word: &str) -> bool {\n        let (mark, first) = self.mark_and_bucket(word);\n        for bucket in [first, self.other(first, mark)] {\n            let mut slots = self.buckets[bucket].iter_mut();\n            if let Some(slot) = slots.find(|slot| **slot == mark) {\n                // Briše se jedan primerak, a isti takvi ostaju.\n                *slot = 0;\n                return true;\n            }\n        }\n        false\n    }\n\n    /// Broj mesta, i praznih.\n    pub fn places(&self) -> usize {\n        self.buckets.len() * SLOTS\n    }\n}\n"
 },
 "bench": {
  "nema": [
   {
    "n": 1024,
    "counting": 72742.6953,
    "cuckoo": 29820.1406,
    "plain": 79852.4688,
    "exact": 44434.293
   },
   {
    "n": 4096,
    "counting": 72114.1562,
    "cuckoo": 29799.6836,
    "plain": 78950.0391,
    "exact": 44511.4922
   },
   {
    "n": 16384,
    "counting": 72671.2266,
    "cuckoo": 30213.1133,
    "plain": 80236.5703,
    "exact": 44898.0547
   },
   {
    "n": 131072,
    "counting": 76730.5234,
    "cuckoo": 30856.5176,
    "plain": 84577.4062,
    "exact": 46316.3555
   },
   {
    "n": 1048576,
    "counting": 82348.6172,
    "cuckoo": 32841.5625,
    "plain": 91211.4141,
    "exact": 48470.9492
   }
  ],
  "ima": [
   {
    "n": 1024,
    "counting": 83293.0547,
    "cuckoo": 40489.0273,
    "plain": 240467.4844,
    "exact": 47438.6641
   },
   {
    "n": 4096,
    "counting": 82254.2266,
    "cuckoo": 40625.7031,
    "plain": 240433.6719,
    "exact": 51216.1562
   },
   {
    "n": 16384,
    "counting": 82198.5781,
    "cuckoo": 41532.7695,
    "plain": 241242.2656,
    "exact": 59557.3594
   },
   {
    "n": 131072,
    "counting": 82472.4688,
    "cuckoo": 45726.5586,
    "plain": 243506.5312,
    "exact": 86838.3984
   },
   {
    "n": 1048576,
    "counting": 82862.5781,
    "cuckoo": 52092.9453,
    "plain": 244257.2812,
    "exact": 204268.8438
   }
  ],
  "dodavanje": [
   {
    "n": 1024,
    "counting": 54981.5796,
    "cuckoo": 25561.9934,
    "plain": 131978.304,
    "exact": 181103.1576
   },
   {
    "n": 4096,
    "counting": 57260.9009,
    "cuckoo": 35178.1331,
    "plain": 133137.7116,
    "exact": 207974.1699
   },
   {
    "n": 16384,
    "counting": 57997.4691,
    "cuckoo": 37119.0063,
    "plain": 133433.252,
    "exact": 196151.6113
   },
   {
    "n": 131072,
    "counting": 61314.856,
    "cuckoo": 45151.0417,
    "plain": 137719.6533,
    "exact": 306472.2656
   },
   {
    "n": 1048576,
    "counting": 65796.9137,
    "cuckoo": 56806.5898,
    "plain": 143641.4591,
    "exact": 532512.675
   }
  ],
  "smena": [
   {
    "n": 1024,
    "counting": 185216.3594,
    "cuckoo": 55175.8906,
    "plain": null,
    "exact": 114985.0547
   },
   {
    "n": 4096,
    "counting": 190299.2031,
    "cuckoo": 64188.1797,
    "plain": null,
    "exact": 122040.8125
   },
   {
    "n": 16384,
    "counting": 188773.7031,
    "cuckoo": 66681.6016,
    "plain": null,
    "exact": 132366.9375
   },
   {
    "n": 131072,
    "counting": 193644.8594,
    "cuckoo": 71952.1406,
    "plain": null,
    "exact": 169672.0781
   },
   {
    "n": 1048576,
    "counting": 193331.6875,
    "cuckoo": 79073.9141,
    "plain": null,
    "exact": 232797.4531
   }
  ],
  "popunjenost": [
   {
    "n": 500,
    "counting": 187559.1875,
    "cuckoo": 66899.2969,
    "plain": null,
    "exact": 121403.0078
   },
   {
    "n": 750,
    "counting": 191225.6562,
    "cuckoo": 69819.375,
    "plain": null,
    "exact": 135698.3906
   },
   {
    "n": 900,
    "counting": 184537.6406,
    "cuckoo": 69798.1016,
    "plain": null,
    "exact": 126366.375
   },
   {
    "n": 950,
    "counting": 184749.3281,
    "cuckoo": 160352.0938,
    "plain": null,
    "exact": 126323.8125
   }
  ],
  "memorija": [
   {
    "n": 1024,
    "counting": 17.0667,
    "cuckoo": 17.0667,
    "plain": 17.0667,
    "exact": 515.0917
   },
   {
    "n": 4096,
    "counting": 17.0667,
    "cuckoo": 17.0667,
    "plain": 17.0667,
    "exact": 514.8417
   },
   {
    "n": 16384,
    "counting": 17.0667,
    "cuckoo": 17.0667,
    "plain": 17.0667,
    "exact": 514.6958
   },
   {
    "n": 131072,
    "counting": 17.0667,
    "cuckoo": 17.0667,
    "plain": 17.0667,
    "exact": 514.6803
   },
   {
    "n": 1048576,
    "counting": 17.0667,
    "cuckoo": 17.0667,
    "plain": 17.0667,
    "exact": 514.6279
   }
  ],
  "lazni": [
   {
    "n": 1024,
    "counting": 13.013,
    "cuckoo": 0.0118,
    "plain": 0.0329,
    "exact": 0
   },
   {
    "n": 4096,
    "counting": 12.7574,
    "cuckoo": 0.0116,
    "plain": 0.0265,
    "exact": 0
   },
   {
    "n": 16384,
    "counting": 12.9748,
    "cuckoo": 0.0107,
    "plain": 0.0293,
    "exact": 0
   },
   {
    "n": 131072,
    "counting": 12.8347,
    "cuckoo": 0.0121,
    "plain": 0.0274,
    "exact": 0
   },
   {
    "n": 1048576,
    "counting": 12.8839,
    "cuckoo": 0.0121,
    "plain": 0.0272,
    "exact": 0
   }
  ]
 },
 "concepts": []
};
