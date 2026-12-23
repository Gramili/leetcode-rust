// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "indexed": "pub struct IndexedHeap {\n    /// Par (rok, ključ). Nijedno dete nije manje od svog roditelja.\n    heap: Vec<(u64, usize)>,\n    /// Za svaki ključ njegovo mesto u `heap`, ili `ABSENT`.\n    place: Vec<usize>,\n}\n\nconst ABSENT: usize = usize::MAX;\n\nimpl IndexedHeap {\n    pub fn new(keys: usize) -> Self {\n        Self {\n            heap: Vec::new(),\n            place: vec![ABSENT; keys],\n        }\n    }\n\n    /// Najraniji, bez vađenja.\n    pub fn peek(&self) -> Option<(u64, usize)> {\n        self.heap.first().copied()\n    }\n\n    /// Trenutni rok ključa, ako čeka.\n    pub fn get(&self, key: usize) -> Option<u64> {\n        self.heap.get(self.place[key]).map(|item| item.0)\n    }\n\n    /// Ubaci ključ, ili mu promeni rok ako već čeka.\n    pub fn set(&mut self, key: usize, due: u64) {\n        let mut at = self.place[key];\n        if at == ABSENT {\n            // Nov ključ staje na kraj, kao u svakoj gomili.\n            at = self.heap.len();\n            self.heap.push((due, key));\n        }\n        self.repair(at, (due, key));\n    }\n\n    pub fn remove(&mut self, key: usize) -> Option<u64> {\n        let at = self.place[key];\n        let due = self.get(key)?;\n        self.place[key] = ABSENT;\n        let last = self.heap.pop()?;\n        // Rupu popuni poslednji, osim ako je baš on izbačen.\n        if at < self.heap.len() {\n            self.repair(at, last);\n        }\n        Some(due)\n    }\n\n    pub fn pop(&mut self) -> Option<(u64, usize)> {\n        let first = self.peek()?;\n        self.remove(first.1);\n        Some(first)\n    }\n\n    /// Jedini upis u gomilu: mesto se beleži u istom koraku.\n    fn put(&mut self, at: usize, item: (u64, usize)) {\n        self.heap[at] = item;\n        self.place[item.1] = at;\n    }\n\n    /// Nađe mesto za `item`, počevši od rupe na mestu `at`.\n    fn repair(&mut self, mut at: usize, item: (u64, usize)) {\n        let start = at;\n        while at > 0 {\n            let up = (at - 1) / 2;\n            if self.heap[up] <= item {\n                break;\n            }\n            // Roditelj silazi, a rupa se penje.\n            self.put(at, self.heap[up]);\n            at = up;\n        }\n        // Ko se popeo, sigurno nema ispod sebe nikog manjeg.\n        while at >= start {\n            let mut child = 2 * at + 1;\n            if child >= self.heap.len() {\n                break;\n            }\n            let next = self.heap.get(child + 1);\n            if next.is_some_and(|other| *other < self.heap[child]) {\n                child += 1;\n            }\n            if item <= self.heap[child] {\n                break;\n            }\n            // Manje dete se penje, a rupa silazi.\n            self.put(at, self.heap[child]);\n            at = child;\n        }\n        self.put(at, item);\n    }\n}\n",
  "lazy": "use std::cmp::Reverse;\nuse std::collections::BinaryHeap;\n\npub struct Lazy {\n    /// `Reverse` okreće poređenje, pa je na vrhu najraniji rok.\n    heap: BinaryHeap<Reverse<(u64, usize)>>,\n    /// Važeći rok svakog ključa; `None` kad ključ ne čeka.\n    due: Vec<Option<u64>>,\n}\n\nimpl Lazy {\n    pub fn new(keys: usize) -> Self {\n        Self {\n            heap: BinaryHeap::new(),\n            due: vec![None; keys],\n        }\n    }\n\n    /// Ubaci ključ, ili mu promeni rok ako već čeka.\n    pub fn set(&mut self, key: usize, due: u64) {\n        // Isti rok ne pravi nov zapis.\n        if self.due[key] != Some(due) {\n            self.due[key] = Some(due);\n            self.heap.push(Reverse((due, key)));\n        }\n    }\n\n    pub fn remove(&mut self, key: usize) -> Option<u64> {\n        // Zapis ostaje u gomili, ali se više ni sa čim ne slaže.\n        self.due[key].take()\n    }\n\n    pub fn pop(&mut self) -> Option<(u64, usize)> {\n        while let Some(Reverse((due, key))) = self.heap.pop() {\n            // Važi samo zapis koji se slaže sa trenutnim rokom.\n            if self.due[key] == Some(due) {\n                self.due[key] = None;\n                return Some((due, key));\n            }\n        }\n        None\n    }\n\n    /// Broj zapisa u gomili, zajedno sa zastarelim.\n    pub fn records(&self) -> usize {\n        self.heap.len()\n    }\n}\n",
  "scan": "pub struct Scan {\n    /// Mesto u nizu je ključ. `None`: taj ključ trenutno ne čeka.\n    due: Vec<Option<u64>>,\n}\n\nimpl Scan {\n    /// Ključevi su brojevi od 0 do `keys`, bez `keys`.\n    pub fn new(keys: usize) -> Self {\n        Self {\n            due: vec![None; keys],\n        }\n    }\n\n    /// Ubaci ključ, ili mu promeni rok ako već čeka.\n    pub fn set(&mut self, key: usize, due: u64) {\n        self.due[key] = Some(due);\n    }\n\n    pub fn remove(&mut self, key: usize) -> Option<u64> {\n        self.due[key].take()\n    }\n\n    /// Izvadi ključ sa najranijim rokom; među jednakima manji ključ.\n    pub fn pop(&mut self) -> Option<(u64, usize)> {\n        let waiting = self.due.iter().enumerate();\n        // O redosledu se ne zna ništa, pa se gledaju svi.\n        let first = waiting\n            .filter_map(|(key, due)| Some(((*due)?, key)))\n            .min()?;\n        self.due[first.1] = None;\n        Some(first)\n    }\n}\n",
  "tree": "use std::collections::BTreeSet;\n\npub struct Tree {\n    /// Uvek uređeno, prvo po roku, pa po ključu.\n    order: BTreeSet<(u64, usize)>,\n    /// Trenutni rok ključa: bez njega se stari par ne bi mogao naći.\n    due: Vec<Option<u64>>,\n}\n\nimpl Tree {\n    pub fn new(keys: usize) -> Self {\n        Self {\n            order: BTreeSet::new(),\n            due: vec![None; keys],\n        }\n    }\n\n    /// Ubaci ključ, ili mu promeni rok ako već čeka.\n    pub fn set(&mut self, key: usize, due: u64) {\n        // Par se ne sme menjati u mestu: izašao bi iz reda.\n        if let Some(old) = self.due[key].replace(due) {\n            self.order.remove(&(old, key));\n        }\n        self.order.insert((due, key));\n    }\n\n    pub fn remove(&mut self, key: usize) -> Option<u64> {\n        let due = self.due[key].take()?;\n        self.order.remove(&(due, key));\n        Some(due)\n    }\n\n    pub fn pop(&mut self) -> Option<(u64, usize)> {\n        let first = self.order.pop_first()?;\n        self.due[first.1] = None;\n        Some(first)\n    }\n}\n"
 },
 "bench": {
  "izmene": [
   {
    "n": 10,
    "scan": 5.71,
    "lazy": 45.27,
    "tidy": 31.3,
    "std": null,
    "tree": 58.86,
    "indexed": 20.61
   },
   {
    "n": 100,
    "scan": 17.06,
    "lazy": 60.18,
    "tidy": 38.04,
    "std": null,
    "tree": 133.84,
    "indexed": 29.65
   },
   {
    "n": 1000,
    "scan": 132.89,
    "lazy": 100.7,
    "tidy": 40.07,
    "std": null,
    "tree": 149.61,
    "indexed": 29.15
   },
   {
    "n": 10000,
    "scan": 1078.58,
    "lazy": 147.54,
    "tidy": 44.5,
    "std": null,
    "tree": 185.39,
    "indexed": 34.85
   },
   {
    "n": 100000,
    "scan": null,
    "lazy": 226.61,
    "tidy": 69.09,
    "std": null,
    "tree": 265.19,
    "indexed": 51.82
   }
  ],
  "retko": [
   {
    "n": 10,
    "scan": 14.35,
    "lazy": 19.51,
    "tidy": 20.15,
    "std": null,
    "tree": 34.84,
    "indexed": 17.46
   },
   {
    "n": 100,
    "scan": 78.83,
    "lazy": 28.32,
    "tidy": 28.41,
    "std": null,
    "tree": 53.13,
    "indexed": 28.09
   },
   {
    "n": 1000,
    "scan": 627.13,
    "lazy": 36.2,
    "tidy": 36.98,
    "std": null,
    "tree": 63.62,
    "indexed": 39.15
   },
   {
    "n": 10000,
    "scan": 6134.39,
    "lazy": 56.66,
    "tidy": 57.06,
    "std": null,
    "tree": 78.69,
    "indexed": 53.69
   },
   {
    "n": 100000,
    "scan": null,
    "lazy": 92.54,
    "tidy": 93.64,
    "std": null,
    "tree": 106.59,
    "indexed": 79.54
   }
  ],
  "dijkstra": [
   {
    "n": 10,
    "scan": 38.52,
    "lazy": 67.08,
    "tidy": 69.27,
    "std": 59.68,
    "tree": 100.32,
    "indexed": 51.62
   },
   {
    "n": 100,
    "scan": 257.94,
    "lazy": 112.4,
    "tidy": 115.26,
    "std": 103.1,
    "tree": 173.8,
    "indexed": 95.1
   },
   {
    "n": 1000,
    "scan": 1161.33,
    "lazy": 173.48,
    "tidy": 176.97,
    "std": 160.96,
    "tree": 273.97,
    "indexed": 149.41
   },
   {
    "n": 10000,
    "scan": 23103.46,
    "lazy": 270.46,
    "tidy": 274.49,
    "std": 251.05,
    "tree": 368.7,
    "indexed": 222.72
   },
   {
    "n": 100000,
    "scan": null,
    "lazy": 449.61,
    "tidy": 435.16,
    "std": 393.26,
    "tree": 523.92,
    "indexed": 322.38
   }
  ],
  "memorija": [
   {
    "n": 10,
    "scan": 16,
    "lazy": 220.8,
    "tidy": 118.4,
    "std": null,
    "tree": 35.2,
    "indexed": 33.6
   },
   {
    "n": 100,
    "scan": 16,
    "lazy": 179.84,
    "tidy": 56.96,
    "std": null,
    "tree": 51.52,
    "indexed": 28.48
   },
   {
    "n": 1000,
    "scan": 16,
    "lazy": 147.07,
    "tidy": 48.77,
    "std": null,
    "tree": 45.47,
    "indexed": 24.38
   },
   {
    "n": 10000,
    "scan": 16,
    "lazy": 120.86,
    "tidy": 68.43,
    "std": null,
    "tree": 44.65,
    "indexed": 34.21
   },
   {
    "n": 100000,
    "scan": 16,
    "lazy": 183.77,
    "tidy": 57.94,
    "std": null,
    "tree": 44.29,
    "indexed": 28.97
   }
  ]
 },
 "concepts": []
};
