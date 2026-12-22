// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "heap": "pub struct Heap<T> {\n    /// Deca polja i su na 2i + 1 i 2i + 2; strelice se nigde ne čuvaju.\n    items: Vec<T>,\n}\n\nimpl<T: Ord> Heap<T> {\n    pub fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    /// Najveći, bez vađenja.\n    pub fn peek(&self) -> Option<&T> {\n        self.items.first()\n    }\n\n    pub fn push(&mut self, item: T) {\n        // Kraj niza je jedino mesto koje stablu ne pravi rupu.\n        self.items.push(item);\n        let mut at = self.items.len() - 1;\n        // Pravilo može da bude narušeno samo između njega i roditelja.\n        while at > 0 {\n            let up = (at - 1) / 2;\n            if self.items[at] <= self.items[up] {\n                break;\n            }\n            self.items.swap(at, up);\n            at = up;\n        }\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        if self.items.is_empty() {\n            return None;\n        }\n        // Vrh izlazi, a na njegovo mesto dolazi poslednji iz niza.\n        let top = self.items.swap_remove(0);\n        self.sink(0);\n        Some(top)\n    }\n\n    /// Spušta element dok ispod sebe ima nekog većeg.\n    fn sink(&mut self, mut at: usize) {\n        loop {\n            let mut child = 2 * at + 1;\n            if child >= self.items.len() {\n                break;\n            }\n            // Gore sme samo veće dete: ono mora da bude iznad drugog.\n            let next = self.items.get(child + 1);\n            if next.is_some_and(|other| *other > self.items[child]) {\n                child += 1;\n            }\n            if self.items[child] <= self.items[at] {\n                break;\n            }\n            self.items.swap(at, child);\n            at = child;\n        }\n    }\n}\n\nimpl<T: Ord> Default for Heap<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T: Ord> From<Vec<T>> for Heap<T> {\n    /// Svi odjednom, u O(n): od poslednjeg roditelja ka vrhu.\n    fn from(items: Vec<T>) -> Self {\n        let mut heap = Self { items };\n        // Druga polovina su listovi; oni nemaju kuda da tonu.\n        for at in (0..heap.items.len() / 2).rev() {\n            heap.sink(at);\n        }\n        heap\n    }\n}\n",
  "sorted": "pub struct Line<T> {\n    /// Od najmanjeg do najvećeg, pa je najveći tamo gde je vađenje jeftino.\n    items: Vec<T>,\n}\n\nimpl<T: Ord> Line<T> {\n    pub fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    pub fn push(&mut self, item: T) {\n        // Mesto se nađe polovljenjem: prvo na kom stoji nešto veće.\n        let at = self.items.partition_point(|other| *other <= item);\n        // Sve od tog mesta do kraja pomeri se za jedno polje udesno.\n        self.items.insert(at, item);\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        // Sa kraja niza se uzima bez pomeranja.\n        self.items.pop()\n    }\n}\n\nimpl<T: Ord> Default for Line<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T: Ord> From<Vec<T>> for Line<T> {\n    /// Kad svi stignu zajedno, jedno uređivanje zameni n ubacivanja.\n    fn from(mut items: Vec<T>) -> Self {\n        items.sort_unstable();\n        Self { items }\n    }\n}\n",
  "unsorted": "pub struct Bag<T> {\n    items: Vec<T>,\n}\n\nimpl<T: Ord> Bag<T> {\n    pub fn new() -> Self {\n        Self { items: Vec::new() }\n    }\n\n    pub fn push(&mut self, item: T) {\n        // Redosled se ne čuva, pa novi staje na prvo slobodno mesto.\n        self.items.push(item);\n    }\n\n    pub fn pop(&mut self) -> Option<T> {\n        // O elementima se ne zna ništa, pa najveći može da bude svuda.\n        let mut best = 0;\n        for i in 1..self.items.len() {\n            if self.items[i] > self.items[best] {\n                best = i;\n            }\n        }\n        if self.items.is_empty() {\n            return None;\n        }\n        // Rupu popuni poslednji, da se ostali ne bi pomerali.\n        Some(self.items.swap_remove(best))\n    }\n}\n\nimpl<T: Ord> Default for Bag<T> {\n    fn default() -> Self {\n        Self::new()\n    }\n}\n\nimpl<T> From<Vec<T>> for Bag<T> {\n    /// Niz je već ispravan takav kakav je.\n    fn from(items: Vec<T>) -> Self {\n        Self { items }\n    }\n}\n"
 },
 "bench": {
  "stalno": [
   {
    "n": 10,
    "unsorted": 28.58,
    "sorted": 25.16,
    "heap": 20.24,
    "four": 28.4,
    "one_by_one": null,
    "std": 19.16
   },
   {
    "n": 100,
    "unsorted": 161.15,
    "sorted": 48.08,
    "heap": 37.05,
    "four": 54.14,
    "one_by_one": null,
    "std": 30.49
   },
   {
    "n": 1000,
    "unsorted": 1294.94,
    "sorted": 202.23,
    "heap": 55.48,
    "four": 77.67,
    "one_by_one": null,
    "std": 36.14
   },
   {
    "n": 10000,
    "unsorted": 12734.45,
    "sorted": 2055.56,
    "heap": 74.17,
    "four": 106.46,
    "one_by_one": null,
    "std": 56.36
   },
   {
    "n": 100000,
    "unsorted": 125907.28,
    "sorted": 26627.78,
    "heap": 101.62,
    "four": 141.67,
    "one_by_one": null,
    "std": 108.97
   },
   {
    "n": 1000000,
    "unsorted": 1333690.38,
    "sorted": 236980.86,
    "heap": 147,
    "four": 190.37,
    "one_by_one": null,
    "std": 251.99
   }
  ],
  "deset": [
   {
    "n": 10,
    "unsorted": 178.72,
    "sorted": 101.5,
    "heap": 136.43,
    "four": 190.84,
    "one_by_one": 333.51,
    "std": 125.91
   },
   {
    "n": 100,
    "unsorted": 1667.38,
    "sorted": 1055.97,
    "heap": 1131.99,
    "four": 1118.09,
    "one_by_one": 2340.95,
    "std": 700.08
   },
   {
    "n": 1000,
    "unsorted": 13261.15,
    "sorted": 14303.46,
    "heap": 8183.03,
    "four": 7840.77,
    "one_by_one": 15927.81,
    "std": 5166.02
   },
   {
    "n": 10000,
    "unsorted": 126381.45,
    "sorted": 169206.25,
    "heap": 79433.48,
    "four": 64756.89,
    "one_by_one": 175992.53,
    "std": 50303.73
   },
   {
    "n": 100000,
    "unsorted": 1262232.25,
    "sorted": 2038619.75,
    "heap": 822375.88,
    "four": 647344.75,
    "one_by_one": 1480082.75,
    "std": 565180.44
   },
   {
    "n": 1000000,
    "unsorted": 13672091,
    "sorted": 25105459,
    "heap": 8138312,
    "four": 6609386.5,
    "one_by_one": 14584662,
    "std": 5622437.5
   }
  ],
  "talas": [
   {
    "n": 10,
    "unsorted": 31.24,
    "sorted": 27.94,
    "heap": 29.39,
    "four": 31.5,
    "one_by_one": null,
    "std": 29.92
   },
   {
    "n": 100,
    "unsorted": 96.81,
    "sorted": 38.55,
    "heap": 43.39,
    "four": 48.16,
    "one_by_one": null,
    "std": 32.15
   },
   {
    "n": 1000,
    "unsorted": 667.36,
    "sorted": 98.81,
    "heap": 58.31,
    "four": 70.34,
    "one_by_one": null,
    "std": 40.03
   },
   {
    "n": 10000,
    "unsorted": 6419.47,
    "sorted": 719.24,
    "heap": 76.46,
    "four": 95.88,
    "one_by_one": null,
    "std": 52.24
   },
   {
    "n": 100000,
    "unsorted": null,
    "sorted": 9519.76,
    "heap": 102.45,
    "four": 128.55,
    "one_by_one": null,
    "std": 90.38
   },
   {
    "n": 1000000,
    "unsorted": null,
    "sorted": null,
    "heap": 141.8,
    "four": 179.66,
    "one_by_one": null,
    "std": 178.15
   }
  ]
 },
 "concepts": []
};
