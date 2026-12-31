// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "bitset": "pub struct Set {\n    words: Vec<u64>,\n}\n\nimpl Set {\n    /// Brojevi moraju da budu uređeni, bez ponavljanja.\n    pub fn from_sorted(values: &[u32]) -> Self {\n        // Dužinu određuje najveći broj, a ne koliko ih ima.\n        let len = values.last().map_or(0, |&top| top as usize / 64 + 1);\n        let mut words = vec![0; len];\n        for &value in values {\n            words[value as usize / 64] |= 1 << (value % 64);\n        }\n        Self { words }\n    }\n\n    /// `true` ako je broj nov.\n    pub fn insert(&mut self, value: u32) -> bool {\n        let at = value as usize / 64;\n        if at >= self.words.len() {\n            // Jedan velik broj zauzme mesto za sve manje od sebe.\n            self.words.resize(at + 1, 0);\n        }\n        let new = !self.contains(value);\n        self.words[at] |= 1 << (value % 64);\n        new\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        let word = self.words.get(value as usize / 64);\n        word.is_some_and(|word| word >> (value % 64) & 1 == 1)\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        // Čita se svaka reč, i kad u njoj nema nijednog člana.\n        let pairs = self.words.iter().zip(&other.words);\n        Set {\n            words: pairs.map(|(a, b)| a & b).collect(),\n        }\n    }\n\n    pub fn values(&self) -> Vec<u32> {\n        let mut out = Vec::new();\n        for (at, &word) in self.words.iter().enumerate() {\n            let mut left = word;\n            while left != 0 {\n                out.push(at as u32 * 64 + left.trailing_zeros());\n                left &= left - 1;\n            }\n        }\n        out\n    }\n\n    /// Bajtova za same podatke.\n    pub fn bytes(&self) -> usize {\n        self.words.len() * 8\n    }\n}\n",
  "ranges": "pub struct Set {\n    /// Prvi i poslednji, oba uključena. Uređeni, i nikad se ne dodiruju.\n    ranges: Vec<(u32, u32)>,\n}\n\nimpl Set {\n    /// Brojevi moraju da budu uređeni, bez ponavljanja.\n    pub fn from_sorted(values: &[u32]) -> Self {\n        // Gde razlika suseda nije jedan, tu počinje nov opseg.\n        let runs = values.chunk_by(|a, b| a + 1 == *b);\n        let ends = runs.map(|run| (run[0], run[run.len() - 1]));\n        let mut ranges: Vec<(u32, u32)> = ends.collect();\n        // Koliko će ih biti nije se znalo, pa se višak mesta vraća.\n        ranges.shrink_to_fit();\n        Self { ranges }\n    }\n\n    /// Mesto prvog opsega koji se ne završava pre broja.\n    fn find(&self, value: u32) -> usize {\n        self.ranges.partition_point(|range| range.1 < value)\n    }\n\n    /// `true` ako je broj nov.\n    pub fn insert(&mut self, value: u32) -> bool {\n        if self.contains(value) {\n            return false;\n        }\n        let at = self.find(value);\n        let (mut from, mut to) = (at, at);\n        let mut whole = (value, value);\n        // Sused koji se završava tik ispred ulazi u isti opseg.\n        if at > 0 && self.ranges[at - 1].1 + 1 == value {\n            from -= 1;\n            whole.0 = self.ranges[from].0;\n        }\n        // A tako i onaj koji počinje tik iza.\n        let next = self.ranges.get(at);\n        if let Some(next) = next.filter(|next| next.0 - 1 == value) {\n            to += 1;\n            whole.1 = next.1;\n        }\n        self.ranges.splice(from..to, [whole]);\n        true\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        let range = self.ranges.get(self.find(value));\n        range.is_some_and(|range| range.0 <= value)\n    }\n\n    pub fn intersect(&self, other: &Set) -> Set {\n        let (a, b) = (&self.ranges, &other.ranges);\n        let (mut i, mut j, mut ranges) = (0, 0, Vec::new());\n        while i < a.len() && j < b.len() {\n            let first = a[i].0.max(b[j].0);\n            let last = a[i].1.min(b[j].1);\n            if first <= last {\n                ranges.push((first, last));\n            }\n            // Dalje ide onaj čiji se opseg ranije završava.\n            if a[i].1 < b[j].1 {\n                i += 1;\n            } else {\n                j += 1;\n            }\n        }\n        Set { ranges }\n    }\n\n    pub fn values(&self) -> Vec<u32> {\n        self.ranges.iter().flat_map(|&(a, b)| a..=b).collect()\n    }\n\n    /// Bajtova za same podatke.\n    pub fn bytes(&self) -> usize {\n        self.ranges.len() * 8\n    }\n}\n",
  "roaring": "use std::cmp::Ordering;\n\nenum Chunk {\n    /// Uređena mesta u komadu, 2 bajta po članu.\n    List(Vec<u16>),\n    /// Bit za svako mesto: 8.192 bajta, ma koliko članova bilo.\n    Bits(Vec<u64>),\n    /// Prvo i poslednje mesto uzastopnih, 4 bajta po opsegu.\n    Runs(Vec<(u16, u16)>),\n}\n\n/// Komad ima 2^SHIFT brojeva.\npub struct Set<const SHIFT: u32 = 16> {\n    /// Gornji bitovi, uređeni. Komad bez članova se ne čuva.\n    keys: Vec<u32>,\n    chunks: Vec<Chunk>,\n}\n\nimpl Chunk {\n    /// Najmanji oblik za uređena mesta; `room` su bajtovi za bitove.\n    fn pack(places: Vec<u16>, room: usize) -> Chunk {\n        let runs = places.chunk_by(|a, b| a + 1 == *b).count();\n        if 4 * runs < room.min(2 * places.len()) {\n            let runs = places.chunk_by(|a, b| a + 1 == *b);\n            let ends = runs.map(|run| (run[0], run[run.len() - 1]));\n            Chunk::Runs(ends.collect())\n        } else if 2 * places.len() <= room {\n            Chunk::List(places)\n        } else {\n            Chunk::Bits(to_words(&places, room))\n        }\n    }\n\n    fn places(&self) -> Vec<u16> {\n        match self {\n            Chunk::List(places) => places.clone(),\n            Chunk::Bits(words) => to_places(words),\n            Chunk::Runs(runs) => {\n                let each = runs.iter().flat_map(|&(a, b)| a..=b);\n                each.collect()\n            }\n        }\n    }\n\n    fn has(&self, place: u16) -> bool {\n        match self {\n            Chunk::List(places) => places.binary_search(&place).is_ok(),\n            Chunk::Bits(words) => {\n                let word = words[usize::from(place / 64)];\n                word >> (place % 64) & 1 == 1\n            }\n            Chunk::Runs(runs) => {\n                let at = runs.partition_point(|run| run.1 < place);\n                runs.get(at).is_some_and(|run| run.0 <= place)\n            }\n        }\n    }\n\n    /// Dodaje mesto koga nema, i menja oblik ako je postao prevelik.\n    fn add(&mut self, place: u16, room: usize) {\n        match self {\n            Chunk::Bits(words) => {\n                words[usize::from(place / 64)] |= 1 << (place % 64);\n            }\n            Chunk::List(places) => {\n                let at = places.partition_point(|&other| other < place);\n                places.insert(at, place);\n                // Od ovog člana su bitovi manji od spiska.\n                if 2 * places.len() > room {\n                    *self = Chunk::Bits(to_words(places, room));\n                }\n            }\n            Chunk::Runs(runs) => {\n                join(runs, place);\n                // Nov opseg može da znači da je drugi oblik manji.\n                *self = shrink(std::mem::take(runs), room);\n            }\n        }\n    }\n\n    fn intersect(&self, other: &Chunk, room: usize) -> Chunk {\n        match (self, other) {\n            // Dva spiska: dva prsta, dalje ide manji.\n            (Chunk::List(a), Chunk::List(b)) => Chunk::List(common(a, b)),\n            // Spisak i bilo šta: pita se za svakog člana spiska.\n            (Chunk::List(few), rest) | (rest, Chunk::List(few)) => {\n                let both = few.iter().copied().filter(|&p| rest.has(p));\n                Chunk::List(both.collect())\n            }\n            (Chunk::Bits(a), Chunk::Bits(b)) => {\n                let both = a.iter().zip(b).map(|(a, b)| a & b);\n                from_words(both.collect(), room)\n            }\n            // Opsezi su maska: bitovi van njih se ugase.\n            (Chunk::Runs(runs), Chunk::Bits(words)) => {\n                let both = clip(words, runs);\n                from_words(both, room)\n            }\n            (Chunk::Bits(_), Chunk::Runs(_)) => other.intersect(self, room),\n            (Chunk::Runs(a), Chunk::Runs(b)) => shrink(overlap(a, b), room),\n        }\n    }\n}\n\nfn to_words(places: &[u16], room: usize) -> Vec<u64> {\n    let mut words = vec![0; room / 8];\n    for &place in places {\n        words[usize::from(place / 64)] |= 1 << (place % 64);\n    }\n    words\n}\n\nfn to_places(words: &[u64]) -> Vec<u16> {\n    let mut places = Vec::new();\n    for (at, &word) in words.iter().enumerate() {\n        let mut left = word;\n        while left != 0 {\n            places.push((at * 64) as u16 + left.trailing_zeros() as u16);\n            left &= left - 1;\n        }\n    }\n    places\n}\n\n/// Bitovi ostaju bitovi, osim kad je spisak članova manji.\nfn from_words(words: Vec<u64>, room: usize) -> Chunk {\n    let count: u32 = words.iter().map(|word| word.count_ones()).sum();\n    if 2 * count as usize <= room {\n        Chunk::List(to_places(&words))\n    } else {\n        Chunk::Bits(words)\n    }\n}\n\n/// Dodaje mesto opsezima: samo, ili spojeno sa susedima.\nfn join(runs: &mut Vec<(u16, u16)>, place: u16) {\n    let at = runs.partition_point(|run| run.1 < place);\n    let (mut from, mut to, mut whole) = (at, at, (place, place));\n    if at > 0 && runs[at - 1].1 + 1 == place {\n        from -= 1;\n        whole.0 = runs[from].0;\n    }\n    if let Some(next) = runs.get(at).filter(|run| run.0 - 1 == place) {\n        to += 1;\n        whole.1 = next.1;\n    }\n    runs.splice(from..to, [whole]);\n}\n\nfn common(a: &[u16], b: &[u16]) -> Vec<u16> {\n    let (mut i, mut j, mut out) = (0, 0, Vec::new());\n    while i < a.len() && j < b.len() {\n        if a[i] == b[j] {\n            out.push(a[i]);\n        }\n        let (x, y) = (a[i], b[j]);\n        i += usize::from(x <= y);\n        j += usize::from(y <= x);\n    }\n    out\n}\n\n/// Samo oni bitovi koje pokriva neki opseg.\nfn clip(words: &[u64], runs: &[(u16, u16)]) -> Vec<u64> {\n    let mut out = vec![0; words.len()];\n    for &(first, last) in runs {\n        let (from, to) = (usize::from(first / 64), usize::from(last / 64));\n        for at in from..=to {\n            // Prva i poslednja reč opsega se uzimaju samo delom.\n            let low = if at == from { first % 64 } else { 0 };\n            let high = if at == to { last % 64 } else { 63 };\n            out[at] |= words[at] & (!0 << low) & (!0 >> (63 - high));\n        }\n    }\n    out\n}\n\n/// Preklopljeni delovi opsega; dalje ide onaj koji se ranije završava.\nfn overlap(a: &[(u16, u16)], b: &[(u16, u16)]) -> Vec<(u16, u16)> {\n    let (mut i, mut j, mut out) = (0, 0, Vec::new());\n    while i < a.len() && j < b.len() {\n        let (first, last) = (a[i].0.max(b[j].0), a[i].1.min(b[j].1));\n        if first <= last {\n            out.push((first, last));\n        }\n        if a[i].1 < b[j].1 {\n            i += 1;\n        } else {\n            j += 1;\n        }\n    }\n    out\n}\n\n/// Opsezi ostaju opsezi samo dok su najmanji oblik.\nfn shrink(runs: Vec<(u16, u16)>, room: usize) -> Chunk {\n    let sizes = runs.iter().map(|&(a, b)| usize::from(b - a) + 1);\n    let count: usize = sizes.sum();\n    let small = 4 * runs.len() < room.min(2 * count);\n    let chunk = Chunk::Runs(runs);\n    if small {\n        chunk\n    } else {\n        Chunk::pack(chunk.places(), room)\n    }\n}\n\nimpl<const SHIFT: u32> Set<SHIFT> {\n    /// Bajtova za bitove jednog komada.\n    const ROOM: usize = {\n        assert!(SHIFT >= 6 && SHIFT <= 16);\n        (1 << SHIFT) / 8\n    };\n\n    /// Broj komada, i mesto u njemu.\n    fn split(value: u32) -> (u32, u16) {\n        (value >> SHIFT, (value & ((1 << SHIFT) - 1)) as u16)\n    }\n\n    /// Brojevi moraju da budu uređeni, bez ponavljanja.\n    pub fn from_sorted(values: &[u32]) -> Self {\n        let (mut keys, mut chunks) = (Vec::new(), Vec::new());\n        for part in values.chunk_by(|a, b| a >> SHIFT == b >> SHIFT) {\n            let places = part.iter().map(|&value| Self::split(value).1);\n            keys.push(part[0] >> SHIFT);\n            // Svaki komad bira oblik za sebe, ne gledajući ostale.\n            chunks.push(Chunk::pack(places.collect(), Self::ROOM));\n        }\n        Self { keys, chunks }\n    }\n\n    /// `true` ako je broj nov.\n    pub fn insert(&mut self, value: u32) -> bool {\n        let (key, place) = Self::split(value);\n        match self.keys.binary_search(&key) {\n            Ok(at) if self.chunks[at].has(place) => return false,\n            Ok(at) => self.chunks[at].add(place, Self::ROOM),\n            Err(at) => {\n                self.keys.insert(at, key);\n                self.chunks.insert(at, Chunk::List(vec![place]));\n            }\n        }\n        true\n    }\n\n    pub fn contains(&self, value: u32) -> bool {\n        let (key, place) = Self::split(value);\n        let found = self.keys.binary_search(&key);\n        found.is_ok_and(|at| self.chunks[at].has(place))\n    }\n\n    pub fn intersect(&self, other: &Self) -> Self {\n        let (mut i, mut j) = (0, 0);\n        let (mut keys, mut chunks) = (Vec::new(), Vec::new());\n        while i < self.keys.len() && j < other.keys.len() {\n            match self.keys[i].cmp(&other.keys[j]) {\n                // Komad koga drugi nema preskače se ceo.\n                Ordering::Less => i += 1,\n                Ordering::Greater => j += 1,\n                Ordering::Equal => {\n                    let (a, b) = (&self.chunks[i], &other.chunks[j]);\n                    let both = a.intersect(b, Self::ROOM);\n                    if both.bytes() > 0 {\n                        keys.push(self.keys[i]);\n                        chunks.push(both);\n                    }\n                    i += 1;\n                    j += 1;\n                }\n            }\n        }\n        Self { keys, chunks }\n    }\n\n    pub fn values(&self) -> Vec<u32> {\n        let mut out = Vec::new();\n        for (key, chunk) in self.keys.iter().zip(&self.chunks) {\n            let whole = |place| key << SHIFT | u32::from(place);\n            out.extend(chunk.places().into_iter().map(whole));\n        }\n        out\n    }\n\n    /// Bajtova za same podatke, bez brojeva komada.\n    pub fn bytes(&self) -> usize {\n        self.chunks.iter().map(Chunk::bytes).sum()\n    }\n\n    /// Koliko komada je spisak, bitovi, opsezi.\n    pub fn shapes(&self) -> [usize; 3] {\n        let mut count = [0; 3];\n        for chunk in &self.chunks {\n            count[match chunk {\n                Chunk::List(_) => 0,\n                Chunk::Bits(_) => 1,\n                Chunk::Runs(_) => 2,\n            }] += 1;\n        }\n        count\n    }\n}\n\nimpl Chunk {\n    fn bytes(&self) -> usize {\n        match self {\n            Chunk::List(places) => 2 * places.len(),\n            Chunk::Bits(words) => 8 * words.len(),\n            Chunk::Runs(runs) => 4 * runs.len(),\n        }\n    }\n}\n"
 },
 "bench": {
  "mesovito": [
   {
    "n": 100000,
    "bitset": 836.04,
    "ranges": 140951.72,
    "roaring": 10245.05
   },
   {
    "n": 1000000,
    "bitset": 9282.87,
    "ranges": 333239.86,
    "roaring": 20135.8
   },
   {
    "n": 10000000,
    "bitset": 126801.72,
    "ranges": 4253317,
    "roaring": 94458.14
   },
   {
    "n": 100000000,
    "bitset": 3215251,
    "ranges": 49009135,
    "roaring": 1194641.33
   }
  ],
  "retko": [
   {
    "n": 100000,
    "bitset": 890.89,
    "ranges": 893.05,
    "roaring": 934.39
   },
   {
    "n": 1000000,
    "bitset": 12000.42,
    "ranges": 7944.85,
    "roaring": 7771.49
   },
   {
    "n": 10000000,
    "bitset": 130376.71,
    "ranges": 79186.64,
    "roaring": 77564.76
   },
   {
    "n": 100000000,
    "bitset": 3261902,
    "ranges": 789001.5,
    "roaring": 772496.67
   }
  ],
  "gusto": [
   {
    "n": 100000,
    "bitset": 740.59,
    "ranges": 253113.42,
    "roaring": 9204.88
   },
   {
    "n": 1000000,
    "bitset": 10774.93,
    "ranges": 2551376,
    "roaring": 35459.75
   },
   {
    "n": 10000000,
    "bitset": 127573.29,
    "ranges": 25357948,
    "roaring": 278116.5
   },
   {
    "n": 100000000,
    "bitset": 3184942,
    "ranges": 249885017,
    "roaring": 4583090
   }
  ],
  "uzastopno": [
   {
    "n": 100000,
    "bitset": 848.7,
    "ranges": 408.02,
    "roaring": 609.72
   },
   {
    "n": 1000000,
    "bitset": 11622.61,
    "ranges": 2793.77,
    "roaring": 4405.87
   },
   {
    "n": 10000000,
    "bitset": 130534.17,
    "ranges": 27101.63,
    "roaring": 56620.8
   },
   {
    "n": 100000000,
    "bitset": 3234317,
    "ranges": 367753,
    "roaring": 631720.71
   }
  ],
  "pitanje": [
   {
    "n": 100000,
    "bitset": 11.52,
    "ranges": 36.64,
    "roaring": 26.65
   },
   {
    "n": 1000000,
    "bitset": 12.13,
    "ranges": 42.29,
    "roaring": 41.31
   },
   {
    "n": 10000000,
    "bitset": 12.58,
    "ranges": 85.2,
    "roaring": 50.79
   },
   {
    "n": 100000000,
    "bitset": 21.48,
    "ranges": 186.2,
    "roaring": 71.09
   }
  ],
  "dodavanje": [
   {
    "n": 100000,
    "bitset": 8.17,
    "ranges": 1196.46,
    "roaring": 127.03
   },
   {
    "n": 1000000,
    "bitset": 9.99,
    "ranges": 4725.42,
    "roaring": 95.54
   },
   {
    "n": 10000000,
    "bitset": 775.83,
    "ranges": 69270.63,
    "roaring": 94.77
   },
   {
    "n": 100000000,
    "bitset": 31.78,
    "ranges": 1641963.99,
    "roaring": 294.85
   }
  ],
  "sve": [
   {
    "n": 10000000,
    "vrsta": "mesovito",
    "clanova": 2098779,
    "bitset": 127097,
    "ranges": 4378886,
    "roaring": 94722.38,
    "sorted": 13437376,
    "hashed": 96533610
   },
   {
    "n": 10000000,
    "vrsta": "retko",
    "clanova": 10122,
    "bitset": 127348.88,
    "ranges": 78526.05,
    "roaring": 76995.92,
    "sorted": 67836.87,
    "hashed": 170903.72
   },
   {
    "n": 10000000,
    "vrsta": "gusto",
    "clanova": 2998052,
    "bitset": 126877.4,
    "ranges": 26634164,
    "roaring": 325811.27,
    "sorted": 25527030,
    "hashed": 224355507
   },
   {
    "n": 10000000,
    "vrsta": "uzastopno",
    "clanova": 4870658,
    "bitset": 130538.06,
    "ranges": 27018.82,
    "roaring": 56131.14,
    "sorted": 29064722,
    "hashed": 684735080
   }
  ],
  "bajtovi": [
   {
    "n": 10000000,
    "vrsta": "mesovito",
    "clanova": 2098779,
    "bitset": 1245008,
    "ranges": 3433944,
    "roaring": 268064,
    "sorted": 8395116,
    "hashed": 20971536
   },
   {
    "n": 10000000,
    "vrsta": "retko",
    "clanova": 10122,
    "bitset": 1249992,
    "ranges": 80880,
    "roaring": 29460,
    "sorted": 40488,
    "hashed": 81936
   },
   {
    "n": 10000000,
    "vrsta": "gusto",
    "clanova": 2998052,
    "bitset": 1250000,
    "ranges": 16789776,
    "roaring": 1262592,
    "sorted": 11992208,
    "hashed": 20971536
   },
   {
    "n": 10000000,
    "vrsta": "uzastopno",
    "clanova": 4870658,
    "bitset": 1249992,
    "ranges": 20080,
    "roaring": 23360,
    "sorted": 19482632,
    "hashed": 41943056
   }
  ]
 },
 "concepts": []
};
