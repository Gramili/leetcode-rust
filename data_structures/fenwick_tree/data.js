// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "fenwick": "pub struct Fenwick {\n    /// Polja se broje od 1; polje 0 se ne koristi.\n    tree: Vec<i64>,\n}\n\n/// Najniži upaljen bit, kao broj: za 12 (1100) to je 4 (100).\nfn low_bit(i: usize) -> usize {\n    i & i.wrapping_neg()\n}\n\nimpl Fenwick {\n    pub fn new(items: &[i64]) -> Self {\n        let mut tree = vec![0];\n        tree.extend_from_slice(items);\n        for i in 1..tree.len() {\n            // Polje je gotovo, pa svoj zbir preda prvom širem od sebe.\n            let wider = i + low_bit(i);\n            if wider < tree.len() {\n                tree[wider] += tree[i];\n            }\n        }\n        Self { tree }\n    }\n\n    /// Dodaje `delta` elementu na mestu `at`.\n    pub fn add(&mut self, at: usize, delta: i64) {\n        let mut i = at + 1;\n        while i < self.tree.len() {\n            self.tree[i] += delta;\n            // Sledeće polje koje takođe pokriva ovaj element.\n            i += low_bit(i);\n        }\n    }\n\n    /// Zbir prvih `count` elemenata.\n    pub fn prefix(&self, count: usize) -> i64 {\n        let (mut i, mut total) = (count, 0);\n        while i > 0 {\n            total += self.tree[i];\n            // Ovaj deo je uračunat; nastavlja se tačno ispred njega.\n            i -= low_bit(i);\n        }\n        total\n    }\n\n    /// Zbir elemenata od `from` do `to`, bez `to`.\n    pub fn sum(&self, from: usize, to: usize) -> i64 {\n        self.prefix(to) - self.prefix(from)\n    }\n}\n",
  "plain": "pub struct Sums {\n    items: Vec<i64>,\n}\n\nimpl Sums {\n    pub fn new(items: &[i64]) -> Self {\n        Self {\n            items: items.to_vec(),\n        }\n    }\n\n    /// Dodaje `delta` elementu na mestu `at`.\n    pub fn add(&mut self, at: usize, delta: i64) {\n        self.items[at] += delta;\n    }\n\n    /// Zbir elemenata od `from` do `to`, bez `to`.\n    pub fn sum(&self, from: usize, to: usize) -> i64 {\n        // Ništa nije izračunato unapred, pa se čita svaki element.\n        self.items[from..to].iter().sum()\n    }\n}\n",
  "prefix": "pub struct Sums {\n    /// `prefix[i]` je zbir prvih i elemenata, pa je `prefix[0]` nula.\n    prefix: Vec<i64>,\n}\n\nimpl Sums {\n    pub fn new(items: &[i64]) -> Self {\n        let mut prefix = vec![0];\n        let mut total = 0;\n        for item in items {\n            total += item;\n            prefix.push(total);\n        }\n        Self { prefix }\n    }\n\n    /// Dodaje `delta` elementu na mestu `at`.\n    pub fn add(&mut self, at: usize, delta: i64) {\n        // Element ulazi u svaki duži prefiks, pa se svi ispravljaju.\n        for total in &mut self.prefix[at + 1..] {\n            *total += delta;\n        }\n    }\n\n    /// Zbir elemenata od `from` do `to`, bez `to`.\n    pub fn sum(&self, from: usize, to: usize) -> i64 {\n        self.prefix[to] - self.prefix[from]\n    }\n}\n"
 },
 "bench": {
  "pola": [
   {
    "n": 10,
    "plain": 8.54,
    "prefix": 8.92,
    "fenwick": 10.69,
    "segment": 15.16
   },
   {
    "n": 100,
    "plain": 12.13,
    "prefix": 14.48,
    "fenwick": 14.75,
    "segment": 27.01
   },
   {
    "n": 1000,
    "plain": 39.63,
    "prefix": 70.15,
    "fenwick": 17.71,
    "segment": 39.35
   },
   {
    "n": 10000,
    "plain": 360.4,
    "prefix": 721.74,
    "fenwick": 21.47,
    "segment": 57.09
   },
   {
    "n": 100000,
    "plain": 4844.83,
    "prefix": 10614.8,
    "fenwick": 29.37,
    "segment": 71.87
   },
   {
    "n": 1000000,
    "plain": 53208.36,
    "prefix": 117050.86,
    "fenwick": 65.13,
    "segment": 148.52
   }
  ],
  "citanje": [
   {
    "n": 10,
    "plain": 13.42,
    "prefix": 3.65,
    "fenwick": 11.96,
    "segment": 19.81
   },
   {
    "n": 100,
    "plain": 20.57,
    "prefix": 3.81,
    "fenwick": 17.16,
    "segment": 41.28
   },
   {
    "n": 1000,
    "plain": 75.5,
    "prefix": 4.9,
    "fenwick": 20.83,
    "segment": 64.18
   },
   {
    "n": 10000,
    "plain": 712.71,
    "prefix": 18.31,
    "fenwick": 24.36,
    "segment": 88.62
   },
   {
    "n": 100000,
    "plain": 9771.99,
    "prefix": 220.06,
    "fenwick": 31.89,
    "segment": 113.73
   },
   {
    "n": 1000000,
    "plain": 110659.72,
    "prefix": 2652.27,
    "fenwick": 105.78,
    "segment": 199.77
   }
  ],
  "pravljenje": [
   {
    "n": 10,
    "plain": 3.7,
    "prefix": 28.14,
    "fenwick": 11.68,
    "segment": 24.79
   },
   {
    "n": 100,
    "plain": 4.77,
    "prefix": 6.6,
    "fenwick": 4.94,
    "segment": 10.15
   },
   {
    "n": 1000,
    "plain": 3.66,
    "prefix": 4.71,
    "fenwick": 4.28,
    "segment": 6.88
   },
   {
    "n": 10000,
    "plain": 3.33,
    "prefix": 5.42,
    "fenwick": 4.06,
    "segment": 6.43
   },
   {
    "n": 100000,
    "plain": 4.72,
    "prefix": 3.72,
    "fenwick": 6.17,
    "segment": 9.06
   },
   {
    "n": 1000000,
    "plain": 5.36,
    "prefix": 3.35,
    "fenwick": 5.89,
    "segment": 5.12
   }
  ]
 },
 "concepts": []
};
