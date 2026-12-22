// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "forest": "pub struct Groups {\n    /// Roditelj svakog elementa; koren je roditelj sam sebi.\n    parent: Vec<usize>,\n}\n\nimpl Groups {\n    /// Na početku je svaki element koren svog stabla.\n    pub fn new(n: usize) -> Self {\n        Self {\n            parent: (0..n).collect(),\n        }\n    }\n\n    /// Ko predstavlja grupu: penje se dok ne stigne do korena.\n    pub fn find(&mut self, mut x: usize) -> usize {\n        while self.parent[x] != x {\n            x = self.parent[x];\n        }\n        x\n    }\n\n    /// Spaja dve grupe; vraća `false` ako su već ista.\n    pub fn union(&mut self, a: usize, b: usize) -> bool {\n        let (a, b) = (self.find(a), self.find(b));\n        if a == b {\n            return false;\n        }\n        // Jedan upis, i svi ispod prvog korena su promenili grupu.\n        self.parent[a] = b;\n        true\n    }\n\n    pub fn same(&mut self, a: usize, b: usize) -> bool {\n        self.find(a) == self.find(b)\n    }\n}\n",
  "labels": "pub struct Groups {\n    /// Oznaka grupe za svaki element; isti broj znači istu grupu.\n    label: Vec<usize>,\n}\n\nimpl Groups {\n    /// Na početku je svaki element sam, i grupa nosi njegov broj.\n    pub fn new(n: usize) -> Self {\n        Self {\n            label: (0..n).collect(),\n        }\n    }\n\n    /// Ko predstavlja grupu: odgovor je već zapisan.\n    pub fn find(&mut self, x: usize) -> usize {\n        self.label[x]\n    }\n\n    /// Spaja dve grupe; vraća `false` ako su već ista.\n    pub fn union(&mut self, a: usize, b: usize) -> bool {\n        let (old, new) = (self.label[a], self.label[b]);\n        if old == new {\n            return false;\n        }\n        // Ne zna se ko sve nosi staru oznaku, pa se prolazi ceo niz.\n        for label in &mut self.label {\n            if *label == old {\n                *label = new;\n            }\n        }\n        true\n    }\n\n    pub fn same(&mut self, a: usize, b: usize) -> bool {\n        self.find(a) == self.find(b)\n    }\n}\n",
  "union_find": "pub struct UnionFind {\n    /// Roditelj svakog elementa; koren je roditelj sam sebi.\n    parent: Vec<usize>,\n    /// Broj članova grupe; važi samo u polju korena.\n    size: Vec<usize>,\n}\n\nimpl UnionFind {\n    pub fn new(n: usize) -> Self {\n        Self {\n            parent: (0..n).collect(),\n            size: vec![1; n],\n        }\n    }\n\n    /// Ko predstavlja grupu, uz skraćivanje pređenog puta.\n    pub fn find(&mut self, mut x: usize) -> usize {\n        while self.parent[x] != x {\n            // Drugo pravilo: element se preveže na dedu, i tamo se skače.\n            self.parent[x] = self.parent[self.parent[x]];\n            x = self.parent[x];\n        }\n        x\n    }\n\n    /// Spaja dve grupe; vraća `false` ako su već ista.\n    pub fn union(&mut self, a: usize, b: usize) -> bool {\n        let (mut big, mut small) = (self.find(a), self.find(b));\n        if big == small {\n            return false;\n        }\n        // Prvo pravilo: manja grupa ide pod veću, nikad obrnuto.\n        if self.size[big] < self.size[small] {\n            (big, small) = (small, big);\n        }\n        self.parent[small] = big;\n        self.size[big] += self.size[small];\n        true\n    }\n\n    pub fn same(&mut self, a: usize, b: usize) -> bool {\n        self.find(a) == self.find(b)\n    }\n\n    /// Broj članova grupe u kojoj je x.\n    pub fn size_of(&mut self, x: usize) -> usize {\n        let root = self.find(x);\n        self.size[root]\n    }\n}\n"
 },
 "bench": {
  "nasumicno": [
   {
    "n": 10,
    "labels": 26.65,
    "forest": 19.06,
    "union_find": 20.48,
    "by_size": 29.64,
    "shorten": 15.7
   },
   {
    "n": 100,
    "labels": 85.82,
    "forest": 26.99,
    "union_find": 21.83,
    "by_size": 25.91,
    "shorten": 19.42
   },
   {
    "n": 1000,
    "labels": 454.57,
    "forest": 65.73,
    "union_find": 15.98,
    "by_size": 20.3,
    "shorten": 17.48
   },
   {
    "n": 10000,
    "labels": 4519.42,
    "forest": 580.62,
    "union_find": 18.72,
    "by_size": 28.97,
    "shorten": 20.05
   },
   {
    "n": 100000,
    "labels": 59602.54,
    "forest": 20419.01,
    "union_find": 27.42,
    "by_size": 33.33,
    "shorten": 34.46
   },
   {
    "n": 1000000,
    "labels": null,
    "forest": null,
    "union_find": 150.65,
    "by_size": 149.5,
    "shorten": 88.6
   }
  ],
  "zvezda": [
   {
    "n": 10,
    "labels": 14.74,
    "forest": 14.73,
    "union_find": 13.37,
    "by_size": 13.32,
    "shorten": 13.23
   },
   {
    "n": 100,
    "labels": 55.25,
    "forest": 99.08,
    "union_find": 15.64,
    "by_size": 15.91,
    "shorten": 10.14
   },
   {
    "n": 1000,
    "labels": 454.92,
    "forest": 948.11,
    "union_find": 9.2,
    "by_size": 8.97,
    "shorten": 9.79
   },
   {
    "n": 10000,
    "labels": 4335.35,
    "forest": 9441.19,
    "union_find": 14.64,
    "by_size": 14.62,
    "shorten": 6.66
   },
   {
    "n": 100000,
    "labels": 49830.48,
    "forest": null,
    "union_find": 14.14,
    "by_size": 13.94,
    "shorten": 6.61
   },
   {
    "n": 1000000,
    "labels": null,
    "forest": null,
    "union_find": 10,
    "by_size": 11.61,
    "shorten": 7.36
   }
  ],
  "pitanja": [
   {
    "n": 10,
    "labels": 4.74,
    "forest": 16.39,
    "union_find": 14.36,
    "by_size": 15.57,
    "shorten": 14.41
   },
   {
    "n": 100,
    "labels": 4.75,
    "forest": 23.27,
    "union_find": 14.33,
    "by_size": 16.12,
    "shorten": 14.39
   },
   {
    "n": 1000,
    "labels": 4.75,
    "forest": 24.55,
    "union_find": 14.37,
    "by_size": 15.89,
    "shorten": 14.43
   },
   {
    "n": 10000,
    "labels": 4.76,
    "forest": 32.4,
    "union_find": 15.73,
    "by_size": 19.63,
    "shorten": 15.73
   },
   {
    "n": 100000,
    "labels": 8.31,
    "forest": 65.78,
    "union_find": 20.23,
    "by_size": 25.93,
    "shorten": 20.15
   },
   {
    "n": 1000000,
    "labels": null,
    "forest": null,
    "union_find": 30.53,
    "by_size": 37.7,
    "shorten": 31.82
   }
  ]
 },
 "concepts": []
};
