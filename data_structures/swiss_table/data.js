// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "linear": "/// Množenje izmeša bitove, a gornja polovina se doda donjoj.\nfn mix(key: u64) -> u64 {\n    let h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    h ^ (h >> 32)\n}\n\n/// `None` je prazno mesto.\npub struct Map {\n    slots: Vec<Option<(u64, u64)>>,\n    len: usize,\n}\n\nimpl Map {\n    /// Mesta je stepen dvojke, a puno sme da bude sedam osmina.\n    pub fn with_capacity(keys: usize) -> Self {\n        let slots = (keys * 8).div_ceil(7).next_power_of_two().max(8);\n        Self {\n            slots: vec![None; slots],\n            len: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    /// Mesto ključa, ili prvo prazno, ako ključa nema.\n    fn find(&self, key: u64) -> usize {\n        let mask = self.slots.len() - 1;\n        let mut at = mix(key) as usize & mask;\n        while let Some((other, _)) = self.slots[at] {\n            if other == key {\n                break;\n            }\n            // Tuđ ključ ne kaže ništa o našem, pa se ide dalje.\n            at = (at + 1) & mask;\n        }\n        at\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        Some(self.slots[self.find(key)]?.1)\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        let mut at = self.find(key);\n        if let Some(pair) = &mut self.slots[at] {\n            return Some(std::mem::replace(&mut pair.1, value));\n        }\n        if (self.len + 1) * 8 > self.slots.len() * 7 {\n            self.grow();\n            at = self.find(key);\n        }\n        self.slots[at] = Some((key, value));\n        self.len += 1;\n        None\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let mask = self.slots.len() - 1;\n        let mut hole = self.find(key);\n        let (_, value) = self.slots[hole].take()?;\n        self.len -= 1;\n        let mut at = (hole + 1) & mask;\n        // Rupa bi prekinula potragu, pa je popuni neko iza nje.\n        while let Some((next, _)) = self.slots[at] {\n            let from = mix(next) as usize & mask;\n            let (far, gap) = (at.wrapping_sub(from), at.wrapping_sub(hole));\n            // Sme samo onaj kome rupa nije ispred početnog mesta.\n            if far & mask >= gap & mask {\n                self.slots[hole] = self.slots[at].take();\n                hole = at;\n            }\n            at = (at + 1) & mask;\n        }\n        Some(value)\n    }\n\n    fn grow(&mut self) {\n        let bigger = vec![None; self.slots.len() * 2];\n        let old = std::mem::replace(&mut self.slots, bigger);\n        for (key, value) in old.into_iter().flatten() {\n            let at = self.find(key);\n            self.slots[at] = Some((key, value));\n        }\n    }\n}\n",
  "robin_hood": "/// Množenje izmeša bitove, a gornja polovina se doda donjoj.\nfn mix(key: u64) -> u64 {\n    let h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    h ^ (h >> 32)\n}\n\n/// `None` je prazno mesto.\npub struct Map {\n    slots: Vec<Option<(u64, u64)>>,\n    len: usize,\n}\n\nimpl Map {\n    /// Mesta je stepen dvojke, a puno sme da bude sedam osmina.\n    pub fn with_capacity(keys: usize) -> Self {\n        let slots = (keys * 8).div_ceil(7).next_power_of_two().max(8);\n        Self {\n            slots: vec![None; slots],\n            len: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    /// Koliko je mesto `at` udaljeno od početnog mesta ključa.\n    fn distance(&self, key: u64, at: usize) -> usize {\n        at.wrapping_sub(mix(key) as usize) & (self.slots.len() - 1)\n    }\n\n    fn find(&self, key: u64) -> Option<usize> {\n        let mask = self.slots.len() - 1;\n        let mut at = mix(key) as usize & mask;\n        let mut far = 0;\n        while let Some((other, _)) = self.slots[at] {\n            if other == key {\n                return Some(at);\n            }\n            // Naš ključ bi ovog istisnuo, dakle nije ubačen.\n            if self.distance(other, at) < far {\n                return None;\n            }\n            at = (at + 1) & mask;\n            far += 1;\n        }\n        None\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        Some(self.slots[self.find(key)?]?.1)\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        if let Some(at) = self.find(key) {\n            let old = self.slots[at].replace((key, value));\n            return old.map(|pair| pair.1);\n        }\n        if (self.len + 1) * 8 > self.slots.len() * 7 {\n            let bigger = vec![None; self.slots.len() * 2];\n            let old = std::mem::replace(&mut self.slots, bigger);\n            old.into_iter().flatten().for_each(|pair| self.place(pair));\n        }\n        self.place((key, value));\n        self.len += 1;\n        None\n    }\n\n    /// Ključ sigurno nije u tabeli, a praznog mesta ima.\n    fn place(&mut self, mut pair: (u64, u64)) {\n        let mask = self.slots.len() - 1;\n        let mut at = mix(pair.0) as usize & mask;\n        let mut far = 0;\n        while let Some(other) = self.slots[at] {\n            let near = self.distance(other.0, at);\n            if near < far {\n                // Bliži ustupa mesto, i sada on traži novo.\n                self.slots[at] = Some(pair);\n                (pair, far) = (other, near);\n            }\n            at = (at + 1) & mask;\n            far += 1;\n        }\n        self.slots[at] = Some(pair);\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let mask = self.slots.len() - 1;\n        let mut hole = self.find(key)?;\n        let (_, value) = self.slots[hole].take()?;\n        self.len -= 1;\n        loop {\n            let at = (hole + 1) & mask;\n            match self.slots[at] {\n                // Svi iza rupe se pomere za jedno mesto unazad.\n                Some((next, _)) if self.distance(next, at) > 0 => {\n                    self.slots[hole] = self.slots[at].take();\n                    hole = at;\n                }\n                // Prazno, ili neko na svom mestu: niz je gotov.\n                _ => return Some(value),\n            }\n        }\n    }\n}\n",
  "swiss": "/// Bajt praznog i bajt obrisanog mesta; puno mesto ima najviši bit 0.\nconst EMPTY: u8 = 0b1111_1111;\nconst DELETED: u8 = 0b1000_0000;\n/// Najniži i najviši bit svakog od osam bajtova.\nconst LOW: u64 = 0x0101_0101_0101_0101;\nconst HIGH: u64 = 0x8080_8080_8080_8080;\n\n/// Množenje izmeša bitove, a gornja polovina se doda donjoj.\nfn mix(key: u64) -> u64 {\n    let h = key.wrapping_mul(0x9E37_79B9_7F4A_7C15);\n    h ^ (h >> 32)\n}\n\n/// Najviših sedam bitova heša. Grupa se bira po najnižim.\nfn tag_of(hash: u64) -> u8 {\n    (hash >> 57) as u8\n}\n\n/// Obeleži bajtove jednake sa `tag`. Pravi pogodak ne promaši nikad, a\n/// ponekad obeleži i bajt iznad njega; to ispravi poređenje ključa.\npub fn matching(word: u64, tag: u8) -> u64 {\n    // Jednak bajt postaje nula.\n    let diff = word ^ (LOW * u64::from(tag));\n    diff.wrapping_sub(LOW) & !diff & HIGH\n}\n\n/// Samo prazno mesto ima oba najviša bita 1.\nfn empties(word: u64) -> u64 {\n    word & (word << 1) & HIGH\n}\n\npub struct Map {\n    /// Osam bajtova jedne grupe u jednom broju.\n    tags: Vec<u64>,\n    /// Osam parova po grupi. Da li par važi, kaže njegov bajt.\n    pairs: Vec<(u64, u64)>,\n    len: usize,\n    /// Koliko praznih mesta još sme da se potroši.\n    fresh: usize,\n}\n\nimpl Map {\n    /// Mesta je stepen dvojke, a puno sme da bude sedam osmina.\n    pub fn with_capacity(keys: usize) -> Self {\n        let slots = (keys * 8).div_ceil(7).next_power_of_two().max(8);\n        Self {\n            tags: vec![u64::MAX; slots / 8],\n            pairs: vec![(0, 0); slots],\n            len: 0,\n            fresh: slots / 8 * 7,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.len\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len == 0\n    }\n\n    /// Broj svih mesta, i praznih.\n    pub fn slots(&self) -> usize {\n        self.pairs.len()\n    }\n\n    /// Bajt mesta `at`.\n    pub fn tag(&self, at: usize) -> u8 {\n        (self.tags[at / 8] >> (at % 8 * 8)) as u8\n    }\n\n    fn set_tag(&mut self, at: usize, tag: u8) {\n        let shift = at % 8 * 8;\n        let word = &mut self.tags[at / 8];\n        *word = *word & !(0xFF << shift) | u64::from(tag) << shift;\n    }\n\n    fn find(&self, key: u64) -> Option<usize> {\n        let (hash, mask) = (mix(key), self.tags.len() - 1);\n        let mut group = hash as usize & mask;\n        let mut step = 0;\n        loop {\n            let word = self.tags[group];\n            let mut hits = matching(word, tag_of(hash));\n            while hits != 0 {\n                let at = group * 8 + hits.trailing_zeros() as usize / 8;\n                // Tek sada se čita par.\n                if self.pairs[at].0 == key {\n                    return Some(at);\n                }\n                // Ugasi najnižu jedinicu i probaj sledeći bajt.\n                hits &= hits - 1;\n            }\n            // Da je ključ ubačen, zauzeo bi ovo prazno mesto.\n            if empties(word) != 0 {\n                return None;\n            }\n            // Koraci 1, 2, 3... obiđu sve grupe, jer ih je 2 na k.\n            step += 1;\n            group = (group + step) & mask;\n        }\n    }\n\n    pub fn get(&self, key: u64) -> Option<u64> {\n        Some(self.pairs[self.find(key)?].1)\n    }\n\n    /// Vraća staru vrednost, ako je ključ već postojao.\n    pub fn insert(&mut self, key: u64, value: u64) -> Option<u64> {\n        if let Some(at) = self.find(key) {\n            return Some(std::mem::replace(&mut self.pairs[at].1, value));\n        }\n        let hash = mix(key);\n        let mut at = self.free_slot(hash);\n        if self.fresh == 0 && self.tag(at) == EMPTY {\n            self.rebuild();\n            at = self.free_slot(hash);\n        }\n        self.put(at, key, value);\n        None\n    }\n\n    /// Mesto `at` je slobodno, a ključa sigurno nema u tabeli.\n    fn put(&mut self, at: usize, key: u64, value: u64) {\n        // Obrisano mesto je već jednom potrošeno.\n        self.fresh -= usize::from(self.tag(at) == EMPTY);\n        self.set_tag(at, tag_of(mix(key)));\n        self.pairs[at] = (key, value);\n        self.len += 1;\n    }\n\n    /// Prvo mesto na putu ključa koje je prazno ili obrisano.\n    fn free_slot(&self, hash: u64) -> usize {\n        let mask = self.tags.len() - 1;\n        let mut group = hash as usize & mask;\n        let mut step = 0;\n        loop {\n            // I prazno i obrisano imaju najviši bit 1.\n            let free = self.tags[group] & HIGH;\n            if free != 0 {\n                return group * 8 + free.trailing_zeros() as usize / 8;\n            }\n            step += 1;\n            group = (group + step) & mask;\n        }\n    }\n\n    pub fn remove(&mut self, key: u64) -> Option<u64> {\n        let at = self.find(key)?;\n        // Ako u grupi ima praznog, niko preko nje nije prešao.\n        if empties(self.tags[at / 8]) != 0 {\n            self.set_tag(at, EMPTY);\n            self.fresh += 1;\n        } else {\n            self.set_tag(at, DELETED);\n        }\n        self.len -= 1;\n        Some(self.pairs[at].1)\n    }\n\n    /// Nova tabela bez obrisanih; veća samo ako ključeva ima mnogo.\n    fn rebuild(&mut self) {\n        let slots = self.pairs.len();\n        let room = if self.len * 2 >= slots {\n            slots\n        } else {\n            slots / 2\n        };\n        let old = std::mem::replace(self, Self::with_capacity(room));\n        for at in (0..slots).filter(|&at| old.tag(at) < DELETED) {\n            let (key, value) = old.pairs[at];\n            self.put(self.free_slot(mix(key)), key, value);\n        }\n    }\n}\n"
 },
 "bench": {
  "promasaj_pun": [
   {
    "n": 128,
    "linear": 32653.2,
    "robin_hood": 27690.5,
    "swiss": 27043.4,
    "std_fast": 13663,
    "std": 30766.9
   },
   {
    "n": 1024,
    "linear": 53353.8,
    "robin_hood": 32551.2,
    "swiss": 28768.8,
    "std_fast": 20511.3,
    "std": 36901
   },
   {
    "n": 8192,
    "linear": 64427.5,
    "robin_hood": 35112,
    "swiss": 30007.8,
    "std_fast": 22939.2,
    "std": 35997.8
   },
   {
    "n": 65536,
    "linear": 74672.3,
    "robin_hood": 43384.2,
    "swiss": 31703,
    "std_fast": 25100.5,
    "std": 38792.9
   },
   {
    "n": 1048576,
    "linear": 129013.1,
    "robin_hood": 84800.4,
    "swiss": 40789.6,
    "std_fast": 31218.7,
    "std": 49076
   }
  ],
  "pogodak_pun": [
   {
    "n": 128,
    "linear": 20231.2,
    "robin_hood": 24854.9,
    "swiss": 16939.1,
    "std_fast": 10139.1,
    "std": 26156.9
   },
   {
    "n": 1024,
    "linear": 23754.1,
    "robin_hood": 29331.8,
    "swiss": 16987.6,
    "std_fast": 11327.1,
    "std": 26978.2
   },
   {
    "n": 8192,
    "linear": 25615.4,
    "robin_hood": 32297.2,
    "swiss": 17254,
    "std_fast": 11860.6,
    "std": 27364.8
   },
   {
    "n": 65536,
    "linear": 31380.6,
    "robin_hood": 41176.4,
    "swiss": 20867.3,
    "std_fast": 14750.6,
    "std": 34054.1
   },
   {
    "n": 1048576,
    "linear": 57807.9,
    "robin_hood": 80754.7,
    "swiss": 33145.2,
    "std_fast": 21550.4,
    "std": 54505.3
   }
  ],
  "promasaj_pola": [
   {
    "n": 128,
    "linear": 21798.5,
    "robin_hood": 21775.2,
    "swiss": 13155.3,
    "std_fast": 10610.4,
    "std": 25939.7
   },
   {
    "n": 1024,
    "linear": 20106.2,
    "robin_hood": 20043,
    "swiss": 13480.5,
    "std_fast": 9780.9,
    "std": 26579.1
   },
   {
    "n": 8192,
    "linear": 22189.3,
    "robin_hood": 21920,
    "swiss": 12968,
    "std_fast": 9227.2,
    "std": 26253.9
   },
   {
    "n": 65536,
    "linear": 26904.3,
    "robin_hood": 26235.9,
    "swiss": 13100.3,
    "std_fast": 9781.8,
    "std": 26563.8
   },
   {
    "n": 1048576,
    "linear": 43857.3,
    "robin_hood": 37871.1,
    "swiss": 15044.3,
    "std_fast": 12154.8,
    "std": 31178.6
   }
  ],
  "pogodak_pola": [
   {
    "n": 128,
    "linear": 11878.3,
    "robin_hood": 12422,
    "swiss": 13354,
    "std_fast": 10007.7,
    "std": 25708
   },
   {
    "n": 1024,
    "linear": 13706.4,
    "robin_hood": 13938.3,
    "swiss": 13439.7,
    "std_fast": 10212.4,
    "std": 25666.2
   },
   {
    "n": 8192,
    "linear": 14687.7,
    "robin_hood": 15275.1,
    "swiss": 13536.9,
    "std_fast": 10314.3,
    "std": 25912.5
   },
   {
    "n": 65536,
    "linear": 17264.2,
    "robin_hood": 17632.2,
    "swiss": 17514.3,
    "std_fast": 12703.6,
    "std": 32339.2
   },
   {
    "n": 1048576,
    "linear": 31711.8,
    "robin_hood": 29678.6,
    "swiss": 28477.3,
    "std_fast": 16751.8,
    "std": 48392.3
   }
  ],
  "smena": [
   {
    "n": 128,
    "linear": 87108.3,
    "robin_hood": 94153.2,
    "swiss": 45267.1,
    "std_fast": 35034,
    "std": 64885.2
   },
   {
    "n": 1024,
    "linear": 96247.8,
    "robin_hood": 107544.6,
    "swiss": 46645,
    "std_fast": 36424.4,
    "std": 61268.9
   },
   {
    "n": 8192,
    "linear": 102712.7,
    "robin_hood": 114820.8,
    "swiss": 48804.8,
    "std_fast": 38488.2,
    "std": 64584.3
   },
   {
    "n": 65536,
    "linear": 120912,
    "robin_hood": 134625.3,
    "swiss": 59402.1,
    "std_fast": 50640.5,
    "std": 83445.7
   },
   {
    "n": 1048576,
    "linear": 225567,
    "robin_hood": 237839.9,
    "swiss": 115595.6,
    "std_fast": 96379.9,
    "std": 140786.3
   }
  ],
  "punjenje": [
   {
    "n": 128,
    "linear": 15761.2,
    "robin_hood": 23177.5,
    "swiss": 32159,
    "std_fast": 19570.9,
    "std": 47893.2
   },
   {
    "n": 1024,
    "linear": 28430.3,
    "robin_hood": 44534.3,
    "swiss": 34891.8,
    "std_fast": 19040.1,
    "std": 46529.4
   },
   {
    "n": 8192,
    "linear": 56024,
    "robin_hood": 85296.8,
    "swiss": 45100.6,
    "std_fast": 30787.7,
    "std": 56480.7
   },
   {
    "n": 65536,
    "linear": 66235.2,
    "robin_hood": 97246.5,
    "swiss": 50942.1,
    "std_fast": 39857.6,
    "std": 62999.3
   },
   {
    "n": 1048576,
    "linear": 104294.4,
    "robin_hood": 152488.6,
    "swiss": 58721.2,
    "std_fast": 43708.1,
    "std": 63948
   }
  ],
  "memorija": [
   {
    "n": 128,
    "linear": 27.4,
    "robin_hood": 27.4,
    "swiss": 19.4,
    "std_fast": 19.6,
    "std": 19.6
   },
   {
    "n": 1024,
    "linear": 27.4,
    "robin_hood": 27.4,
    "swiss": 19.4,
    "std_fast": 19.4,
    "std": 19.4
   },
   {
    "n": 8192,
    "linear": 27.4,
    "robin_hood": 27.4,
    "swiss": 19.4,
    "std_fast": 19.4,
    "std": 19.4
   },
   {
    "n": 65536,
    "linear": 27.4,
    "robin_hood": 27.4,
    "swiss": 19.4,
    "std_fast": 19.4,
    "std": 19.4
   },
   {
    "n": 1048576,
    "linear": 27.4,
    "robin_hood": 27.4,
    "swiss": 19.4,
    "std_fast": 19.4,
    "std": 19.4
   }
  ],
  "memorija_smena": [
   {
    "n": 128,
    "linear": 32,
    "robin_hood": 32,
    "swiss": 45.3,
    "std_fast": 45.5,
    "std": 45.5
   },
   {
    "n": 1024,
    "linear": 32,
    "robin_hood": 32,
    "swiss": 45.3,
    "std_fast": 45.4,
    "std": 45.4
   },
   {
    "n": 8192,
    "linear": 32,
    "robin_hood": 32,
    "swiss": 45.3,
    "std_fast": 45.3,
    "std": 45.3
   },
   {
    "n": 65536,
    "linear": 32,
    "robin_hood": 32,
    "swiss": 45.3,
    "std_fast": 45.3,
    "std": 45.3
   },
   {
    "n": 1048576,
    "linear": 32,
    "robin_hood": 32,
    "swiss": 45.3,
    "std_fast": 45.3,
    "std": 45.3
   }
  ]
 },
 "concepts": []
};
