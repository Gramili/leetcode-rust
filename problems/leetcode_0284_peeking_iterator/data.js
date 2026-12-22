// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "collect_all": "pub struct PeekingIterator {\n    // Sve što je izvor imao.\n    values: Vec<i32>,\n    // Mesto prvog koji još nije vraćen.\n    next: usize,\n}\n\nimpl PeekingIterator {\n    pub fn new(source: impl Iterator<Item = i32>) -> Self {\n        // Isprazni izvor do kraja. Ako kraja nema, nema ni povratka.\n        let values = source.collect();\n        PeekingIterator { values, next: 0 }\n    }\n\n    /// Sledeći broj, ali ostaje na redu.\n    pub fn peek(&self) -> i32 {\n        // Bez pomeranja mesta: to je jedina razlika od next.\n        *self.values.get(self.next).expect(\"peek samo kad ima još\")\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.peek();\n        self.next += 1;\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.next < self.values.len()\n    }\n}\n",
  "eager": "pub struct PeekingIterator<I: Iterator<Item = i32>> {\n    // Sve posle broja koji čeka.\n    source: I,\n    // Sledeći broj, već izvađen iz izvora. None znači da je kraj.\n    upcoming: Option<i32>,\n}\n\nimpl<I: Iterator<Item = i32>> PeekingIterator<I> {\n    pub fn new(mut source: I) -> Self {\n        // Od početka važi: ono što je sledeće već je ovde.\n        let upcoming = source.next();\n        PeekingIterator { source, upcoming }\n    }\n\n    /// Sledeći broj, ali ostaje na redu. Izvor se ne dira, pa &self.\n    pub fn peek(&self) -> i32 {\n        self.upcoming.expect(\"peek samo kad ima još\")\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        let value = self.upcoming.expect(\"next samo kad ima još\");\n        // Mesto se odmah dopuni, da pravilo važi i posle poziva.\n        self.upcoming = self.source.next();\n        value\n    }\n\n    pub fn has_next(&self) -> bool {\n        self.upcoming.is_some()\n    }\n}\n",
  "lazy": "pub struct PeekingIterator<I: Iterator<Item = i32>> {\n    source: I,\n    // None: nije gledano. Some(None): gledano, i to je kraj.\n    // Some(Some(x)): gledano, x čeka da ga neko uzme.\n    peeked: Option<Option<i32>>,\n}\n\nimpl<I: Iterator<Item = i32>> PeekingIterator<I> {\n    pub fn new(source: I) -> Self {\n        // Izvor još nije ni dodirnut.\n        PeekingIterator {\n            source,\n            peeked: None,\n        }\n    }\n\n    /// Pogled koji izvor pita samo prvi put, a posle čita odloženo.\n    fn look(&mut self) -> Option<i32> {\n        *self.peeked.get_or_insert_with(|| self.source.next())\n    }\n\n    /// Sledeći broj, ali ostaje na redu. Možda vadi, pa mora &mut self.\n    pub fn peek(&mut self) -> i32 {\n        self.look().expect(\"peek samo kad ima još\")\n    }\n\n    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.\n    #[allow(clippy::should_implement_trait)]\n    pub fn next(&mut self) -> i32 {\n        // take isprazni polje: sledeći pogled opet pita izvor.\n        let value = match self.peeked.take() {\n            Some(waiting) => waiting,\n            None => self.source.next(),\n        };\n        value.expect(\"next samo kad ima još\")\n    }\n\n    pub fn has_next(&mut self) -> bool {\n        self.look().is_some()\n    }\n}\n"
 },
 "bench": {
  "ask": [
   {
    "n": 10,
    "collect_all": 27.6,
    "eager": 24.6,
    "lazy": 23.2,
    "standard": 22.2
   },
   {
    "n": 100,
    "collect_all": 68.8,
    "eager": 74.2,
    "lazy": 63.1,
    "standard": 64.4
   },
   {
    "n": 1000,
    "collect_all": 444.1,
    "eager": 529.7,
    "lazy": 438.1,
    "standard": 433.1
   },
   {
    "n": 10000,
    "collect_all": 4023.2,
    "eager": 5061.3,
    "lazy": 4024.8,
    "standard": 4098.3
   },
   {
    "n": 100000,
    "collect_all": 26220.7,
    "eager": 32619.5,
    "lazy": 24476.4,
    "standard": 24497.4
   }
  ],
  "plain": [
   {
    "n": 10,
    "collect_all": 26.5,
    "eager": 32,
    "lazy": 21.1,
    "standard": 18.9
   },
   {
    "n": 100,
    "collect_all": 108.1,
    "eager": 174,
    "lazy": 88.9,
    "standard": 87.3
   },
   {
    "n": 1000,
    "collect_all": 807.2,
    "eager": 1437.2,
    "lazy": 730,
    "standard": 725.9
   },
   {
    "n": 10000,
    "collect_all": 7812.8,
    "eager": 14302,
    "lazy": 7500.9,
    "standard": 7531.5
   },
   {
    "n": 100000,
    "collect_all": 62424.7,
    "eager": 127803.3,
    "lazy": 54508.5,
    "standard": 54201.2
   }
  ],
  "first": [
   {
    "n": 10,
    "collect_all": 1255,
    "eager": 699.3,
    "lazy": 653.1,
    "standard": 649.1
   },
   {
    "n": 100,
    "collect_all": 11407,
    "eager": 726.4,
    "lazy": 617.1,
    "standard": 619.8
   },
   {
    "n": 1000,
    "collect_all": 113863,
    "eager": 926.9,
    "lazy": 806.5,
    "standard": 811.1
   },
   {
    "n": 10000,
    "collect_all": 1140291.9,
    "eager": 2308.5,
    "lazy": 2217,
    "standard": 2203.7
   },
   {
    "n": 100000,
    "collect_all": 11336573,
    "eager": 1803.6,
    "lazy": 1831.5,
    "standard": 1709.2
   }
  ]
 },
 "concepts": [
  [
   "Teme",
   [
    [
     "Array",
     "niz.html"
    ]
   ]
  ],
  [
   "Tehnike",
   [
    [
     "Auxiliary array",
     "pomocni-niz.html"
    ]
   ]
  ],
  [
   "Strukture podataka",
   [
    [
     "Vec",
     "vec.html"
    ]
   ]
  ],
  [
   "Iz Rusta",
   [
    [
     "get",
     "get.html"
    ],
    [
     "get_or_insert_with",
     "get-or-insert-with.html"
    ],
    [
     "impl and methods",
     "impl-i-metode.html"
    ],
    [
     "impl Iterator",
     "impl-iterator.html"
    ],
    [
     "match",
     "match.html"
    ],
    [
     "peekable",
     "peekable.html"
    ],
    [
     "take",
     "take.html"
    ]
   ]
  ]
 ]
};
