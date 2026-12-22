// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "deque_bytes": "use std::collections::VecDeque;\n\npub struct Reader<F> {\n    read4: F,\n    // Pročitani, a još nepredati znakovi; nikad ih nema više od 3 između\n    // dva poziva.\n    queue: VecDeque<u8>,\n}\n\nimpl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {\n    pub fn new(read4: F) -> Self {\n        Reader {\n            read4,\n            queue: VecDeque::with_capacity(4),\n        }\n    }\n\n    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {\n        let mut total = 0;\n        while total < n {\n            if self.queue.is_empty() {\n                let mut buf4 = [0u8; 4];\n                let got = (self.read4)(&mut buf4);\n                if got == 0 {\n                    break;\n                }\n                self.queue.extend(&buf4[..got]);\n            }\n            // Jedan znak iz reda u buf; red sigurno nije prazan.\n            buf[total] = self.queue.pop_front().unwrap();\n            total += 1;\n        }\n        total\n    }\n}\n",
  "direct_with_leftover": "pub struct Reader<F> {\n    read4: F,\n    // Nepotrošen ostatak poslednjeg kratkog čitanja: buf4[pos..len].\n    buf4: [u8; 4],\n    pos: usize,\n    len: usize,\n}\n\nimpl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {\n    pub fn new(read4: F) -> Self {\n        Reader {\n            read4,\n            buf4: [0; 4],\n            pos: 0,\n            len: 0,\n        }\n    }\n\n    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {\n        // Prvo ono što je ostalo od prethodnog poziva.\n        let mut total = (self.len - self.pos).min(n);\n        buf[..total].copy_from_slice(&self.buf4[self.pos..self.pos + total]);\n        self.pos += total;\n        // Ostatak je bio dovoljan; čest slučaj kad se traži malo.\n        if total == n {\n            return total;\n        }\n        // Ostatak je potrošen. Dok ima mesta za cela 4 znaka, read4 piše\n        // pravo u buf i nema drugog kopiranja.\n        while n - total >= 4 {\n            let chunk: &mut [u8; 4] = (&mut buf[total..total + 4]).try_into().unwrap();\n            let got = (self.read4)(chunk);\n            total += got;\n            if got < 4 {\n                return total;\n            }\n        }\n        // Za poslednjih 1 do 3 mesta čita se u bafer, a višak ostaje\n        // sledećem pozivu.\n        if total < n {\n            self.len = (self.read4)(&mut self.buf4);\n            let take = self.len.min(n - total);\n            buf[total..total + take].copy_from_slice(&self.buf4[..take]);\n            self.pos = take;\n            total += take;\n        }\n        total\n    }\n}\n",
  "leftover_array": "pub struct Reader<F> {\n    read4: F,\n    // Poslednje što je read4 doneo; važeći deo je buf4[pos..len].\n    buf4: [u8; 4],\n    pos: usize,\n    len: usize,\n}\n\nimpl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {\n    pub fn new(read4: F) -> Self {\n        Reader {\n            read4,\n            buf4: [0; 4],\n            pos: 0,\n            len: 0,\n        }\n    }\n\n    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {\n        let mut total = 0;\n        while total < n {\n            // Ostatak je potrošen: dopuni bafer iz fajla.\n            if self.pos == self.len {\n                self.len = (self.read4)(&mut self.buf4);\n                self.pos = 0;\n                // Ni jedan znak više: fajl je gotov.\n                if self.len == 0 {\n                    break;\n                }\n            }\n            // Iz bafera onoliko koliko ima, ali ne preko n.\n            let take = (self.len - self.pos).min(n - total);\n            buf[total..total + take].copy_from_slice(&self.buf4[self.pos..self.pos + take]);\n            self.pos += take;\n            total += take;\n        }\n        total\n    }\n}\n",
  "read_all_upfront": "pub struct Reader<F> {\n    read4: F,\n    file: Vec<u8>,\n    loaded: bool,\n    // Koliko je znakova već predato.\n    pos: usize,\n}\n\nimpl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {\n    pub fn new(read4: F) -> Self {\n        Reader {\n            read4,\n            file: Vec::new(),\n            loaded: false,\n            pos: 0,\n        }\n    }\n\n    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {\n        if !self.loaded {\n            let mut buf4 = [0u8; 4];\n            loop {\n                let got = (self.read4)(&mut buf4);\n                self.file.extend_from_slice(&buf4[..got]);\n                if got < 4 {\n                    break;\n                }\n            }\n            self.loaded = true;\n        }\n        // Sledećih n znakova, ili manje ako je fajl kraći.\n        let total = (self.file.len() - self.pos).min(n);\n        buf[..total].copy_from_slice(&self.file[self.pos..self.pos + total]);\n        self.pos += total;\n        total\n    }\n}\n"
 },
 "bench": {
  "small": [
   {
    "n": 10,
    "read_all_upfront": 154.9,
    "deque_bytes": 122.6,
    "leftover_array": 77.9,
    "direct_with_leftover": 101
   },
   {
    "n": 30,
    "read_all_upfront": 309.7,
    "deque_bytes": 272.6,
    "leftover_array": 193.2,
    "direct_with_leftover": 225.9
   },
   {
    "n": 100,
    "read_all_upfront": 911.4,
    "deque_bytes": 845.9,
    "leftover_array": 678.7,
    "direct_with_leftover": 760
   },
   {
    "n": 300,
    "read_all_upfront": 2331.9,
    "deque_bytes": 2491.9,
    "leftover_array": 2097.5,
    "direct_with_leftover": 2289
   },
   {
    "n": 1000,
    "read_all_upfront": 6975.4,
    "deque_bytes": 8444.8,
    "leftover_array": 7126.9,
    "direct_with_leftover": 7654.4
   },
   {
    "n": 3000,
    "read_all_upfront": 20122.6,
    "deque_bytes": 24753.1,
    "leftover_array": 20883.9,
    "direct_with_leftover": 22597.6
   },
   {
    "n": 10000,
    "read_all_upfront": 66320.1,
    "deque_bytes": 82737.7,
    "leftover_array": 70050.6,
    "direct_with_leftover": 76182.7
   }
  ],
  "mixed": [
   {
    "n": 10,
    "read_all_upfront": 101.8,
    "deque_bytes": 97,
    "leftover_array": 53.8,
    "direct_with_leftover": 46.3
   },
   {
    "n": 30,
    "read_all_upfront": 187.5,
    "deque_bytes": 200.9,
    "leftover_array": 99.3,
    "direct_with_leftover": 83.9
   },
   {
    "n": 100,
    "read_all_upfront": 467.6,
    "deque_bytes": 536.7,
    "leftover_array": 272.8,
    "direct_with_leftover": 229
   },
   {
    "n": 300,
    "read_all_upfront": 1009.4,
    "deque_bytes": 1503.6,
    "leftover_array": 774.9,
    "direct_with_leftover": 631.7
   },
   {
    "n": 1000,
    "read_all_upfront": 2519.9,
    "deque_bytes": 4905.7,
    "leftover_array": 2525.9,
    "direct_with_leftover": 2021.6
   },
   {
    "n": 3000,
    "read_all_upfront": 6958.7,
    "deque_bytes": 14675.3,
    "leftover_array": 7545.3,
    "direct_with_leftover": 5963.5
   },
   {
    "n": 10000,
    "read_all_upfront": 21857.7,
    "deque_bytes": 49112.9,
    "leftover_array": 25367.4,
    "direct_with_leftover": 20191
   }
  ],
  "large": [
   {
    "n": 10,
    "read_all_upfront": 101.1,
    "deque_bytes": 97.3,
    "leftover_array": 52.5,
    "direct_with_leftover": 43.7
   },
   {
    "n": 30,
    "read_all_upfront": 173.2,
    "deque_bytes": 194.3,
    "leftover_array": 90.9,
    "direct_with_leftover": 68.8
   },
   {
    "n": 100,
    "read_all_upfront": 423.1,
    "deque_bytes": 504.6,
    "leftover_array": 228.6,
    "direct_with_leftover": 166.2
   },
   {
    "n": 300,
    "read_all_upfront": 878.5,
    "deque_bytes": 1421.5,
    "leftover_array": 624.5,
    "direct_with_leftover": 431.7
   },
   {
    "n": 1000,
    "read_all_upfront": 2375.5,
    "deque_bytes": 4653.3,
    "leftover_array": 2045,
    "direct_with_leftover": 1426.7
   },
   {
    "n": 3000,
    "read_all_upfront": 6268.1,
    "deque_bytes": 13858.1,
    "leftover_array": 6177.5,
    "direct_with_leftover": 4221.1
   },
   {
    "n": 10000,
    "read_all_upfront": 19374.2,
    "deque_bytes": 46243.3,
    "leftover_array": 20388.4,
    "direct_with_leftover": 13876.9
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Chunked reading",
     "citanje-u-delovima.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Simulation",
     "simulacija.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Array",
     "niz.html"
    ],
    [
     "Vec",
     "vec.html"
    ],
    [
     "VecDeque",
     "vecdeque.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "copy_from_slice",
     "copy-from-slice.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "impl Fn",
     "impl-fn.html"
    ],
    [
     "try_from",
     "try-from.html"
    ]
   ]
  ]
 ]
};
