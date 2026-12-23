// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub struct Heap {\n    /// Najraniji istek je na vrhu.\n    heap: BinaryHeap<Reverse<(u64, usize)>>,\n    /// Kada ističe tajmer sa tim brojem; `None` ako nije postavljen.\n    timers: Vec<Option<u64>>,\n}\n\nimpl Heap {\n    /// Tajmeri su brojevi od 0 do `count`, bez `count`.\n    pub fn new(count: usize) -> Self {\n        Self {\n            heap: BinaryHeap::new(),\n            timers: vec![None; count],\n        }\n    }\n\n    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.\n    pub fn set(&mut self, id: usize, at: u64) {\n        self.timers[id] = Some(at);\n        self.heap.push(Reverse((at, id)));\n    }\n\n    pub fn cancel(&mut self, id: usize) {\n        // Gomila ne zna gde je zapis, pa on ostaje unutra.\n        self.timers[id] = None;\n    }\n\n    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.\n    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {\n        while let Some(&Reverse((at, id))) = self.heap.peek() {\n            if at > to {\n                break;\n            }\n            self.heap.pop();\n            // Otkazan ili pomeren tajmer se ne slaže sa zapisom.\n            if self.timers[id] == Some(at) {\n                self.timers[id] = None;\n                out.push(id);\n            }\n        }\n    }\n\n    /// Broj zapisa u gomili, zajedno sa otkazanim.\n    pub fn records(&self) -> usize {\n        self.heap.len()\n    }\n}\n",
  "levels": "/// Nema kante, odnosno nema sledećeg ni prethodnog.\nconst NONE: u32 = u32::MAX;\n\n#[derive(Clone, Copy)]\nstruct Timer {\n    at: u64,\n    bucket: u32,\n    /// Susedi u istoj kanti, da se iz nje izađe bez traženja.\n    next: u32,\n    prev: u32,\n}\n\n/// `BASE` je broj kanti na nivou, najviše 64.\npub struct Levels<const BASE: u64> {\n    now: u64,\n    /// Pre ovog trenutka nijedna kanta ne dolazi na red.\n    wake: u64,\n    /// Prvi tajmer u svakoj kanti: `BASE` za jedinice, pa `BASE` za\n    /// sledeću cifru, i tako dalje.\n    heads: Vec<u32>,\n    /// Po jedan broj za nivo: bit kaže da kanta nije prazna.\n    busy: Vec<u64>,\n    timers: Vec<Timer>,\n}\n\nimpl<const BASE: u64> Levels<BASE> {\n    pub fn new(count: usize) -> Self {\n        // Toliko cifara ima najveći trenutak, pa nema granice unapred.\n        let levels = u64::MAX.ilog(BASE) as usize + 1;\n        let idle = Timer {\n            at: 0,\n            bucket: NONE,\n            next: NONE,\n            prev: NONE,\n        };\n        Self {\n            now: 0,\n            wake: u64::MAX,\n            heads: vec![NONE; levels * BASE as usize],\n            busy: vec![0; levels],\n            timers: vec![idle; count],\n        }\n    }\n\n    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.\n    pub fn set(&mut self, id: usize, at: u64) {\n        self.cancel(id);\n        // Trenutak koji je prošao ističe na prvom sledećem koraku.\n        self.place(id as u32, at.max(self.now + 1));\n    }\n\n    fn place(&mut self, id: u32, at: u64) {\n        // Cifre se skidaju zdesna, dok ono što ostane ne bude isto.\n        let (mut level, mut width) = (0, 1);\n        let (mut mine, mut clock) = (at, self.now);\n        while mine / BASE != clock / BASE {\n            level += 1;\n            width *= BASE;\n            mine /= BASE;\n            clock /= BASE;\n        }\n        let digit = mine % BASE;\n        let bucket = (level as u64 * BASE + digit) as u32;\n        self.busy[level] |= 1 << digit;\n        // Nov tajmer staje na početak spiska te kante.\n        let next = std::mem::replace(&mut self.heads[bucket as usize], id);\n        if next != NONE {\n            self.timers[next as usize].prev = id;\n        }\n        let prev = NONE;\n        self.timers[id as usize] = Timer {\n            at,\n            bucket,\n            next,\n            prev,\n        };\n        // Kanta se otvara čim sat dobije tu cifru, sa nulama iza nje.\n        self.wake = self.wake.min(mine * width);\n    }\n\n    pub fn cancel(&mut self, id: usize) {\n        let Timer {\n            bucket, next, prev, ..\n        } = self.timers[id];\n        if bucket == NONE {\n            return;\n        }\n        self.timers[id].bucket = NONE;\n        // Susedi se povežu preko njega; ostale niko ne dira.\n        if next != NONE {\n            self.timers[next as usize].prev = prev;\n        }\n        if prev != NONE {\n            self.timers[prev as usize].next = next;\n            return;\n        }\n        self.heads[bucket as usize] = next;\n        if next == NONE {\n            let bucket = u64::from(bucket);\n            self.busy[(bucket / BASE) as usize] &= !(1 << (bucket % BASE));\n        }\n    }\n\n    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.\n    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {\n        while self.wake <= to {\n            // Najniži nivo koji nije prazan uvek dolazi prvi na red.\n            let Some(level) = self.busy.iter().position(|b| *b != 0) else {\n                self.wake = u64::MAX;\n                break;\n            };\n            let digit = self.busy[level].trailing_zeros() as u64;\n            let width = BASE.pow(level as u32);\n            // Sadašnji trenutak, sa tom cifrom i nulama iza nje.\n            let clock = self.now / width;\n            self.wake = (clock - clock % BASE + digit) * width;\n            if self.wake <= to {\n                self.now = self.wake;\n                self.open(level, digit, out);\n            }\n        }\n        self.now = self.now.max(to);\n    }\n\n    /// Isprazni kantu na koju je sat stigao.\n    fn open(&mut self, level: usize, digit: u64, out: &mut Vec<usize>) {\n        let bucket = level * BASE as usize + digit as usize;\n        let mut id = std::mem::replace(&mut self.heads[bucket], NONE);\n        self.busy[level] &= !(1 << digit);\n        while id != NONE {\n            let Timer { at, next, .. } = self.timers[id as usize];\n            self.timers[id as usize].bucket = NONE;\n            if at > self.now {\n                // Još nije vreme: ide bar jedan nivo niže.\n                self.place(id, at);\n            } else {\n                out.push(id as usize);\n            }\n            id = next;\n        }\n    }\n}\n",
  "ordered": "use std::collections::BTreeSet;\n\npub struct Ordered {\n    /// `BTreeSet` je `BTreeMap` bez vrednosti; prvi je najraniji.\n    order: BTreeSet<(u64, usize)>,\n    /// Kada ističe tajmer sa tim brojem; `None` ako nije postavljen.\n    timers: Vec<Option<u64>>,\n}\n\nimpl Ordered {\n    pub fn new(count: usize) -> Self {\n        Self {\n            order: BTreeSet::new(),\n            timers: vec![None; count],\n        }\n    }\n\n    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.\n    pub fn set(&mut self, id: usize, at: u64) {\n        self.cancel(id);\n        self.timers[id] = Some(at);\n        self.order.insert((at, id));\n    }\n\n    pub fn cancel(&mut self, id: usize) {\n        if let Some(at) = self.timers[id].take() {\n            // Par se traži od korena, iako mu znamo i vreme i broj.\n            self.order.remove(&(at, id));\n        }\n    }\n\n    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.\n    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {\n        while let Some(&(at, id)) = self.order.first() {\n            if at > to {\n                break;\n            }\n            self.order.pop_first();\n            self.timers[id] = None;\n            out.push(id);\n        }\n    }\n}\n",
  "wheel": "#[derive(Clone, Copy)]\nstruct Timer {\n    at: u64,\n    /// Koji je po redu u svojoj kanti.\n    index: usize,\n}\n\npub struct Wheel {\n    now: u64,\n    buckets: Vec<Vec<usize>>,\n    timers: Vec<Option<Timer>>,\n}\n\nimpl Wheel {\n    pub fn new(count: usize, buckets: usize) -> Self {\n        Self {\n            now: 0,\n            buckets: vec![Vec::new(); buckets],\n            timers: vec![None; count],\n        }\n    }\n\n    /// Kanta zavisi samo od ostatka, pa u istoj stoje i bliski i daleki.\n    fn bucket(&self, at: u64) -> usize {\n        (at % self.buckets.len() as u64) as usize\n    }\n\n    /// Postavi tajmer da istekne u trenutku `at`, ili ga pomeri.\n    pub fn set(&mut self, id: usize, at: u64) {\n        self.cancel(id);\n        // Trenutak koji je prošao ističe na prvom sledećem koraku.\n        let at = at.max(self.now + 1);\n        let bucket = self.bucket(at);\n        let index = self.buckets[bucket].len();\n        self.buckets[bucket].push(id);\n        self.timers[id] = Some(Timer { at, index });\n    }\n\n    pub fn cancel(&mut self, id: usize) {\n        let Some(Timer { at, index }) = self.timers[id].take() else {\n            return;\n        };\n        let bucket = self.bucket(at);\n        // Rupu popuni poslednji iz kante; red u kanti nije važan.\n        self.buckets[bucket].swap_remove(index);\n        if let Some(&moved) = self.buckets[bucket].get(index) {\n            if let Some(timer) = &mut self.timers[moved] {\n                timer.index = index;\n            }\n        }\n    }\n\n    /// Pomeri sat na `to`, i u `out` upiši sve što je isteklo.\n    pub fn advance(&mut self, to: u64, out: &mut Vec<usize>) {\n        while self.now < to {\n            self.now += 1;\n            let bucket = self.bucket(self.now);\n            // Unazad, da `swap_remove` ne bi preskočio nikoga.\n            for index in (0..self.buckets[bucket].len()).rev() {\n                let id = self.buckets[bucket][index];\n                // Ostali su iz kasnijih krugova i čekaju dalje.\n                if self.timers[id].is_some_and(|t| t.at == self.now) {\n                    self.cancel(id);\n                    out.push(id);\n                }\n            }\n        }\n    }\n}\n"
 },
 "bench": {
  "server": [
   {
    "n": 10,
    "heap": 57.85,
    "ordered": 61.56,
    "wheel": 438.11,
    "levels": 31.29
   },
   {
    "n": 100,
    "heap": 75.09,
    "ordered": 121.49,
    "wheel": 69.44,
    "levels": 21.86
   },
   {
    "n": 1000,
    "heap": 94.52,
    "ordered": 154.31,
    "wheel": 38.71,
    "levels": 23.24
   },
   {
    "n": 10000,
    "heap": 112.51,
    "ordered": 229.92,
    "wheel": 47.64,
    "levels": 23.38
   },
   {
    "n": 100000,
    "heap": 204.17,
    "ordered": 272.41,
    "wheel": 50.26,
    "levels": 34.52
   }
  ],
  "gust": [
   {
    "n": 10,
    "heap": 63.87,
    "ordered": 67.16,
    "wheel": 404614.18,
    "levels": 28.99
   },
   {
    "n": 100,
    "heap": 81.13,
    "ordered": 126.85,
    "wheel": 42727.17,
    "levels": 29.14
   },
   {
    "n": 1000,
    "heap": 98,
    "ordered": 158.47,
    "wheel": 5004.43,
    "levels": 26.04
   },
   {
    "n": 10000,
    "heap": 116.48,
    "ordered": 204.32,
    "wheel": 1391.59,
    "levels": 27.11
   },
   {
    "n": 100000,
    "heap": 197.03,
    "ordered": 221.48,
    "wheel": 965.39,
    "levels": 33.55
   }
  ],
  "isticu": [
   {
    "n": 10,
    "heap": 6957,
    "ordered": 8049.2,
    "wheel": 12427.65,
    "levels": 6127.59
   },
   {
    "n": 100,
    "heap": 736.81,
    "ordered": 1043.43,
    "wheel": 1322.53,
    "levels": 670.17
   },
   {
    "n": 1000,
    "heap": 139.17,
    "ordered": 226.39,
    "wheel": 221.06,
    "levels": 113.88
   },
   {
    "n": 10000,
    "heap": 113.17,
    "ordered": 163.45,
    "wheel": 82.6,
    "levels": 53.33
   },
   {
    "n": 100000,
    "heap": 175.51,
    "ordered": 200.96,
    "wheel": 54.84,
    "levels": 52.72
   }
  ],
  "memorija": [
   {
    "n": 10,
    "heap": 835.2,
    "ordered": 35.2,
    "wheel": 11787.2,
    "levels": 314.4
   },
   {
    "n": 100,
    "heap": 671.36,
    "ordered": 49.6,
    "wheel": 1672.32,
    "levels": 53.04
   },
   {
    "n": 1000,
    "heap": 540.29,
    "ordered": 45.86,
    "wheel": 261.54,
    "levels": 26.9
   },
   {
    "n": 10000,
    "heap": 854.86,
    "ordered": 46.04,
    "wheel": 99.35,
    "levels": 24.29
   },
   {
    "n": 100000,
    "heap": 687.09,
    "ordered": 45.69,
    "wheel": 77.4,
    "levels": 24.03
   }
  ]
 },
 "concepts": []
};
