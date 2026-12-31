// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "displace": "use std::cmp::Reverse;\n\n/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.\nfn hash(word: &str) -> u64 {\n    let start = 0xCBF2_9CE4_8422_2325;\n    let mut h: u64 = word.bytes().fold(start, |h, byte| {\n        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)\n    });\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Gornja 32 bita su razlomak od 0 do 1, a množe se veličinom.\nfn scale(x: u64, size: usize) -> usize {\n    (((x >> 32) * size as u64) >> 32) as usize\n}\n\n/// Mesto od 0 do `size`. Drugo seme daje sasvim drugačiji raspored.\nfn spot(hash: u64, seed: u32, size: usize) -> usize {\n    let x = (hash ^ u64::from(seed)).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    scale((x ^ (x >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93), size)\n}\n\n/// Za svako mesto redni broj reči koja ga je uzela.\ntype Taken = [Option<usize>];\n\n/// Toliko reči je u proseku u jednoj kanti.\nconst PER_BUCKET: usize = 3;\n/// Najviši bit: ostatak nije seme, nego gotovo mesto.\nconst DIRECT: u32 = 1 << 31;\n\npub struct Map<'a> {\n    seeds: Vec<u32>,\n    /// Tačno onoliko mesta koliko i reči, nijedno prazno.\n    slots: Vec<(&'a str, u32)>,\n}\n\nimpl<'a> Map<'a> {\n    /// `None` ako se neka reč ponavlja.\n    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {\n        let all: Vec<u64> = pairs.iter().map(|p| hash(p.0)).collect();\n        let count = pairs.len().div_ceil(PER_BUCKET);\n        let mut buckets = vec![Vec::new(); count];\n        for (i, &h) in all.iter().enumerate() {\n            buckets[scale(h, count)].push(i);\n        }\n        // Najveće prvo, dok je tabela još prazna.\n        let mut order: Vec<usize> = (0..count).collect();\n        order.sort_by_key(|&b| Reverse(buckets[b].len()));\n\n        let mut seeds = vec![0; count];\n        let mut taken = vec![None; pairs.len()];\n        let mut free = 0;\n        for b in order {\n            match buckets[b].as_slice() {\n                [] => break,\n                // Jedna reč: uzmi prvo slobodno mesto i zapiši ga.\n                &[only] => {\n                    while taken[free].is_some() {\n                        free += 1;\n                    }\n                    taken[free] = Some(only);\n                    seeds[b] = DIRECT | free as u32;\n                }\n                // Dve iste reči ne razdvaja nijedno seme, pa granica treba.\n                keys => {\n                    let fits = |&s: &u32| place(keys, s, &all, &mut taken);\n                    seeds[b] = (1..1 << 20).find(fits)?;\n                }\n            }\n        }\n        // Mesta je koliko i reči, pa su na kraju sva popunjena.\n        let mut slots = Vec::with_capacity(pairs.len());\n        for i in taken {\n            slots.push(pairs[i?]);\n        }\n        Some(Self { seeds, slots })\n    }\n\n    pub fn get(&self, word: &str) -> Option<u32> {\n        let h = hash(word);\n        let seed = *self.seeds.get(scale(h, self.seeds.len()))?;\n        let at = if seed & DIRECT == 0 {\n            spot(h, seed, self.slots.len())\n        } else {\n            (seed ^ DIRECT) as usize\n        };\n        let (key, value) = self.slots[at];\n        // Nepoznata reč uvek padne na nečije mesto, pa poređenje ostaje.\n        (key == word).then_some(value)\n    }\n\n    /// Broj mesta; jednak je broju reči.\n    pub fn places(&self) -> usize {\n        self.slots.len()\n    }\n}\n\n/// Smesti sve reči kante, ili vrati tabelu kakva je bila.\nfn place(keys: &[usize], seed: u32, all: &[u64], t: &mut Taken) -> bool {\n    let at = |i: usize| spot(all[i], seed, all.len());\n    for (done, &i) in keys.iter().enumerate() {\n        if t[at(i)].is_some() {\n            keys[..done].iter().for_each(|&j| t[at(j)] = None);\n            return false;\n        }\n        t[at(i)] = Some(i);\n    }\n    true\n}\n",
  "fks": "/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.\nfn hash(word: &str) -> u64 {\n    let start = 0xCBF2_9CE4_8422_2325;\n    let mut h: u64 = word.bytes().fold(start, |h, byte| {\n        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)\n    });\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Mesto od 0 do `size`. Drugo seme daje sasvim drugačiji raspored.\nfn spot(hash: u64, seed: u32, size: usize) -> usize {\n    let x = (hash ^ u64::from(seed)).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    let x = (x ^ (x >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    // Gornja 32 bita su razlomak od 0 do 1, a množe se veličinom.\n    (((x >> 32) * size as u64) >> 32) as usize\n}\n\npub struct Map<'a> {\n    /// Seme prvog nivoa.\n    salt: u32,\n    /// Za svaku kantu prvo mesto i seme. Na kraju je jedna suvišna.\n    rooms: Vec<(usize, u32)>,\n    slots: Vec<Option<(&'a str, u32)>>,\n}\n\nimpl<'a> Map<'a> {\n    /// `None` ako se neka reč ponavlja.\n    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {\n        let n = pairs.len();\n        let hashes: Vec<u64> = pairs.iter().map(|p| hash(p.0)).collect();\n        // Zbir kvadrata je u proseku ispod 2n, pa se 4n brzo nađe.\n        let (salt, buckets) = (0..1_000).find_map(|salt| {\n            let mut buckets = vec![Vec::new(); n];\n            for (i, &h) in hashes.iter().enumerate() {\n                buckets[spot(h, salt, n)].push(i);\n            }\n            let squares = buckets.iter().map(|b| b.len().pow(2));\n            let total: usize = squares.sum();\n            (total <= 4 * n).then_some((salt, buckets))\n        })?;\n        let mut rooms = Vec::with_capacity(n + 1);\n        let mut slots = Vec::new();\n        for bucket in &buckets {\n            let (start, size) = (slots.len(), bucket.len().pow(2));\n            slots.resize(start + size, None);\n            // U k² mesta bar svako drugo seme prolazi bez sudara.\n            let seed = (0..1_000).find(|&seed| {\n                let room = &mut slots[start..];\n                room.fill(None);\n                bucket.iter().all(|&i| {\n                    let at = spot(hashes[i], seed, size);\n                    room[at].replace(pairs[i]).is_none()\n                })\n            })?;\n            rooms.push((start, seed));\n        }\n        rooms.push((slots.len(), 0));\n        slots.shrink_to_fit();\n        Some(Self { salt, rooms, slots })\n    }\n\n    pub fn get(&self, word: &str) -> Option<u32> {\n        let h = hash(word);\n        let bucket = spot(h, self.salt, self.rooms.len() - 1);\n        let &(start, seed) = self.rooms.get(bucket)?;\n        let &(end, _) = self.rooms.get(bucket + 1)?;\n        let room = &self.slots[start..end];\n        let (key, value) = (*room.get(spot(h, seed, room.len()))?)?;\n        (key == word).then_some(value)\n    }\n\n    /// Broj mesta drugog nivoa, i praznih.\n    pub fn places(&self) -> usize {\n        self.slots.len()\n    }\n}\n",
  "one_seed": "/// FNV-1a, pa mešanje, da i donji bitovi zavise od svih slova.\nfn hash(word: &str) -> u64 {\n    let start = 0xCBF2_9CE4_8422_2325;\n    let mut h: u64 = word.bytes().fold(start, |h, byte| {\n        (h ^ u64::from(byte)).wrapping_mul(0x0100_0000_01B3)\n    });\n    h = (h ^ (h >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    h ^ (h >> 32)\n}\n\n/// Mesto od 0 do `size`. Drugo seme daje sasvim drugačiji raspored.\nfn spot(hash: u64, seed: u32, size: usize) -> usize {\n    let x = (hash ^ u64::from(seed)).wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    let x = (x ^ (x >> 32)).wrapping_mul(0xD6E8_FEB8_6659_FD93);\n    // Gornja 32 bita su razlomak od 0 do 1, a množe se veličinom.\n    (((x >> 32) * size as u64) >> 32) as usize\n}\n\npub struct Map<'a> {\n    seed: u32,\n    slots: Vec<Option<(&'a str, u32)>>,\n}\n\nimpl<'a> Map<'a> {\n    /// `None` ako se neka reč ponavlja.\n    pub fn new(pairs: &[(&'a str, u32)]) -> Option<Self> {\n        let size = pairs.len() * pairs.len();\n        // Dve iste reči se sudare sa svakim semenom, pa granica treba.\n        (0..1_000).find_map(|seed| {\n            let mut slots = vec![None; size];\n            for &(word, value) in pairs {\n                let slot = &mut slots[spot(hash(word), seed, size)];\n                if slot.replace((word, value)).is_some() {\n                    // Sudar: ovo seme ne valja, probaj sledeće.\n                    return None;\n                }\n            }\n            Some(Self { seed, slots })\n        })\n    }\n\n    pub fn get(&self, word: &str) -> Option<u32> {\n        let at = spot(hash(word), self.seed, self.slots.len());\n        let (key, value) = (*self.slots.get(at)?)?;\n        // Mesto je jedino moguće, ali na njemu može da bude druga reč.\n        (key == word).then_some(value)\n    }\n\n    /// Broj mesta, i praznih.\n    pub fn places(&self) -> usize {\n        self.slots.len()\n    }\n}\n"
 },
 "bench": {
  "ima": [
   {
    "n": 10,
    "one_seed": 31524.2,
    "fks": 41356.8,
    "displace": 32138.8,
    "sorted": 58817.5,
    "std_fast": 31443.7,
    "std": 49017.4,
    "by_match": null
   },
   {
    "n": 100,
    "one_seed": 31916.5,
    "fks": 40597.4,
    "displace": 33068.6,
    "sorted": 88836.4,
    "std_fast": 32011.2,
    "std": 49522.4,
    "by_match": null
   },
   {
    "n": 1000,
    "one_seed": 33966.9,
    "fks": 41150.9,
    "displace": 34434.5,
    "sorted": 129711,
    "std_fast": 32640.3,
    "std": 49988.8,
    "by_match": null
   },
   {
    "n": 10000,
    "one_seed": null,
    "fks": 53111.3,
    "displace": 43469.7,
    "sorted": 265233.7,
    "std_fast": 40088.8,
    "std": 58766.5,
    "by_match": null
   },
   {
    "n": 100000,
    "one_seed": null,
    "fks": 113596.5,
    "displace": 73730.3,
    "sorted": 555853.3,
    "std_fast": 74014,
    "std": 96327.6,
    "by_match": null
   },
   {
    "n": 1000000,
    "one_seed": null,
    "fks": 249967.7,
    "displace": 186503,
    "sorted": 1325304.4,
    "std_fast": 194339,
    "std": 254129.6,
    "by_match": null
   }
  ],
  "nema": [
   {
    "n": 10,
    "one_seed": 29402.1,
    "fks": 44270.9,
    "displace": 33742.4,
    "sorted": 57553.4,
    "std_fast": 28686.7,
    "std": 45750.9,
    "by_match": null
   },
   {
    "n": 100,
    "one_seed": 28675.3,
    "fks": 45701.2,
    "displace": 33323.6,
    "sorted": 91093.1,
    "std_fast": 30148.2,
    "std": 48420.2,
    "by_match": null
   },
   {
    "n": 1000,
    "one_seed": 34063.2,
    "fks": 47100.4,
    "displace": 32958.6,
    "sorted": 128727.8,
    "std_fast": 28407.5,
    "std": 46559.2,
    "by_match": null
   },
   {
    "n": 10000,
    "one_seed": null,
    "fks": 54356.7,
    "displace": 38434.6,
    "sorted": 268184.4,
    "std_fast": 30138.1,
    "std": 47080,
    "by_match": null
   },
   {
    "n": 100000,
    "one_seed": null,
    "fks": 94001.7,
    "displace": 64027.8,
    "sorted": 539389.2,
    "std_fast": 47804,
    "std": 63257.1,
    "by_match": null
   },
   {
    "n": 1000000,
    "one_seed": null,
    "fks": 169824.9,
    "displace": 138877.2,
    "sorted": 1385757.8,
    "std_fast": 94246.7,
    "std": 82251.6,
    "by_match": null
   }
  ],
  "pravljenje": [
   {
    "n": 10,
    "one_seed": 22.2,
    "fks": 68,
    "displace": 62,
    "sorted": 33.5,
    "std_fast": 27.5,
    "std": 39.4,
    "by_match": null
   },
   {
    "n": 100,
    "one_seed": 193,
    "fks": 82.8,
    "displace": 97.4,
    "sorted": 44.8,
    "std_fast": 29.9,
    "std": 39.4,
    "by_match": null
   },
   {
    "n": 1000,
    "one_seed": 3224.8,
    "fks": 117.6,
    "displace": 158,
    "sorted": 84.8,
    "std_fast": 27.3,
    "std": 42.7,
    "by_match": null
   },
   {
    "n": 10000,
    "one_seed": null,
    "fks": 168.3,
    "displace": 178.3,
    "sorted": 127.4,
    "std_fast": 30.6,
    "std": 47.4,
    "by_match": null
   },
   {
    "n": 100000,
    "one_seed": null,
    "fks": 282.4,
    "displace": 244.8,
    "sorted": 185,
    "std_fast": 39,
    "std": 59.6,
    "by_match": null
   },
   {
    "n": 1000000,
    "one_seed": null,
    "fks": 464.4,
    "displace": 535.4,
    "sorted": 353.6,
    "std_fast": 70,
    "std": 90,
    "by_match": null
   }
  ],
  "kljucne": [
   {
    "n": 38,
    "one_seed": 24984.5,
    "fks": 37264.3,
    "displace": 27685.8,
    "sorted": 84395.8,
    "std_fast": 26746.1,
    "std": 43304.7,
    "by_match": 26391.2
   }
  ],
  "memorija": [
   {
    "n": 10,
    "one_seed": 240,
    "fks": 56,
    "displace": 25.6,
    "sorted": 24,
    "std_fast": 41.6,
    "std": 41.6,
    "by_match": null
   },
   {
    "n": 100,
    "one_seed": 2400,
    "fks": 70.4,
    "displace": 25.4,
    "sorted": 24,
    "std_fast": 32.2,
    "std": 32.2,
    "by_match": null
   },
   {
    "n": 1000,
    "one_seed": 24000,
    "fks": 63.8,
    "displace": 25.3,
    "sorted": 24,
    "std_fast": 51.2,
    "std": 51.2,
    "by_match": null
   },
   {
    "n": 10000,
    "one_seed": null,
    "fks": 64,
    "displace": 25.3,
    "sorted": 24,
    "std_fast": 41,
    "std": 41,
    "by_match": null
   },
   {
    "n": 100000,
    "one_seed": null,
    "fks": 64,
    "displace": 25.3,
    "sorted": 24,
    "std_fast": 32.8,
    "std": 32.8,
    "by_match": null
   },
   {
    "n": 1000000,
    "one_seed": null,
    "fks": 64,
    "displace": 25.3,
    "sorted": 24,
    "std_fast": 52.4,
    "std": 52.4,
    "by_match": null
   }
  ]
 },
 "concepts": []
};
