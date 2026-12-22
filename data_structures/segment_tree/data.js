// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "eager": "/// Šta se zna o jednom delu niza.\n#[derive(Clone, Copy, Debug, PartialEq, Eq)]\npub struct Part {\n    pub sum: i64,\n    pub min: i64,\n    pub max: i64,\n}\n\nimpl Part {\n    /// Deo bez elemenata: spajanje sa njim ne menja ništa.\n    pub const EMPTY: Self = Self {\n        sum: 0,\n        min: i64::MAX,\n        max: i64::MIN,\n    };\n\n    fn one(item: i64) -> Self {\n        Self {\n            sum: item,\n            min: item,\n            max: item,\n        }\n    }\n\n    /// Dva susedna dela postaju jedan. Oduzimanje nigde ne treba.\n    fn join(self, right: Self) -> Self {\n        Self {\n            sum: self.sum + right.sum,\n            min: self.min.min(right.min),\n            max: self.max.max(right.max),\n        }\n    }\n}\n\n/// Opseg od prvog mesta do drugog, bez drugog.\ntype Span = (usize, usize);\n\n/// Deo `lo..hi` je u čvoru `at`. Leva polovina je odmah iza njega, a desna\n/// iza cele leve, koja sa m elemenata zauzima 2m - 1 mesta.\nfn halves(at: usize, lo: usize, hi: usize) -> (usize, usize, usize) {\n    let mid = lo + (hi - lo) / 2;\n    (mid, at + 1, at + 2 * (mid - lo))\n}\n\npub struct EagerTree {\n    nodes: Vec<Part>,\n    len: usize,\n}\n\nimpl EagerTree {\n    pub fn new(items: &[i64]) -> Self {\n        let len = items.len();\n        let mut tree = Self {\n            nodes: vec![Part::EMPTY; (2 * len).saturating_sub(1)],\n            len,\n        };\n        if len > 0 {\n            tree.build(0, (0, len), items);\n        }\n        tree\n    }\n\n    fn build(&mut self, at: usize, (lo, hi): Span, items: &[i64]) -> Part {\n        let part = if hi - lo == 1 {\n            Part::one(items[lo])\n        } else {\n            let (mid, left, right) = halves(at, lo, hi);\n            let first = self.build(left, (lo, mid), items);\n            first.join(self.build(right, (mid, hi), items))\n        };\n        self.nodes[at] = part;\n        part\n    }\n\n    /// Dodaje `delta` svakom elementu od `from` do `to`, bez `to`.\n    pub fn change(&mut self, from: usize, to: usize, delta: i64) {\n        assert!(from <= to && to <= self.len, \"opseg van niza\");\n        if from < to {\n            self.add(0, (0, self.len), (from, to), delta);\n        }\n    }\n\n    fn add(&mut self, at: usize, (lo, hi): Span, goal: Span, delta: i64) {\n        let (from, to) = goal;\n        if hi - lo == 1 {\n            // Ovde se stiže za svaki element opsega posebno.\n            self.nodes[at] = Part::one(self.nodes[at].sum + delta);\n            return;\n        }\n        let (mid, left, right) = halves(at, lo, hi);\n        if from < mid {\n            self.add(left, (lo, mid), goal, delta);\n        }\n        if to > mid {\n            self.add(right, (mid, hi), goal, delta);\n        }\n        // Deca su tačna, pa se roditelj ponovo sastavi od njih.\n        self.nodes[at] = self.nodes[left].join(self.nodes[right]);\n    }\n\n    /// Zbir, najmanji i najveći od `from` do `to`, bez `to`.\n    pub fn query(&self, from: usize, to: usize) -> Part {\n        assert!(from <= to && to <= self.len, \"opseg van niza\");\n        if from == to {\n            return Part::EMPTY;\n        }\n        self.ask(0, (0, self.len), (from, to))\n    }\n\n    fn ask(&self, at: usize, (lo, hi): Span, goal: Span) -> Part {\n        let (from, to) = goal;\n        if from <= lo && hi <= to {\n            // Ceo deo je tražen, a odgovor za njega već piše.\n            return self.nodes[at];\n        }\n        let (mid, left, right) = halves(at, lo, hi);\n        let mut found = Part::EMPTY;\n        if from < mid {\n            found = found.join(self.ask(left, (lo, mid), goal));\n        }\n        if to > mid {\n            found = found.join(self.ask(right, (mid, hi), goal));\n        }\n        found\n    }\n}\n",
  "lazy": "/// Šta se zna o jednom delu niza.\n#[derive(Clone, Copy, Debug, PartialEq, Eq)]\npub struct Part {\n    pub sum: i64,\n    pub min: i64,\n    pub max: i64,\n}\n\nimpl Part {\n    /// Deo bez elemenata: spajanje sa njim ne menja ništa.\n    pub const EMPTY: Self = Self {\n        sum: 0,\n        min: i64::MAX,\n        max: i64::MIN,\n    };\n\n    fn one(item: i64) -> Self {\n        Self {\n            sum: item,\n            min: item,\n            max: item,\n        }\n    }\n\n    /// Dva susedna dela postaju jedan. Oduzimanje nigde ne treba.\n    fn join(self, right: Self) -> Self {\n        Self {\n            sum: self.sum + right.sum,\n            min: self.min.min(right.min),\n            max: self.max.max(right.max),\n        }\n    }\n}\n\n#[derive(Clone, Copy)]\nstruct Node {\n    /// Tačno za ceo deo, i kad deca još ne znaju za poslednje izmene.\n    part: Part,\n    /// Dug: koliko treba dodati svakom elementu ispod ovog čvora.\n    owed: i64,\n}\n\n/// Opseg od prvog mesta do drugog, bez drugog.\ntype Span = (usize, usize);\n\n/// Deo `lo..hi` je u čvoru `at`. Leva polovina je odmah iza njega, a desna\n/// iza cele leve, koja sa m elemenata zauzima 2m - 1 mesta.\nfn halves(at: usize, lo: usize, hi: usize) -> (usize, usize, usize) {\n    let mid = lo + (hi - lo) / 2;\n    (mid, at + 1, at + 2 * (mid - lo))\n}\n\npub struct SegmentTree {\n    nodes: Vec<Node>,\n    len: usize,\n}\n\nimpl SegmentTree {\n    pub fn new(items: &[i64]) -> Self {\n        let len = items.len();\n        let empty = Node {\n            part: Part::EMPTY,\n            owed: 0,\n        };\n        let mut tree = Self {\n            nodes: vec![empty; (2 * len).saturating_sub(1)],\n            len,\n        };\n        if len > 0 {\n            tree.build(0, (0, len), items);\n        }\n        tree\n    }\n\n    fn build(&mut self, at: usize, (lo, hi): Span, items: &[i64]) -> Part {\n        let part = if hi - lo == 1 {\n            Part::one(items[lo])\n        } else {\n            let (mid, left, right) = halves(at, lo, hi);\n            let first = self.build(left, (lo, mid), items);\n            first.join(self.build(right, (mid, hi), items))\n        };\n        self.nodes[at].part = part;\n        part\n    }\n\n    /// Ispravi ceo deo od `size` elemenata, a deci samo zapiše dug.\n    fn cover(&mut self, at: usize, size: usize, delta: i64) {\n        let node = &mut self.nodes[at];\n        node.part.sum += delta * size as i64;\n        node.part.min += delta;\n        node.part.max += delta;\n        node.owed += delta;\n    }\n\n    /// Preda dug deci, pre nego što iko pogleda ispod ovog čvora.\n    fn settle(&mut self, at: usize, lo: usize, hi: usize) {\n        let owed = std::mem::take(&mut self.nodes[at].owed);\n        if owed != 0 {\n            let (mid, left, right) = halves(at, lo, hi);\n            self.cover(left, mid - lo, owed);\n            self.cover(right, hi - mid, owed);\n        }\n    }\n\n    /// Dodaje `delta` svakom elementu od `from` do `to`, bez `to`.\n    pub fn change(&mut self, from: usize, to: usize, delta: i64) {\n        assert!(from <= to && to <= self.len, \"opseg van niza\");\n        if from < to {\n            self.add(0, (0, self.len), (from, to), delta);\n        }\n    }\n\n    fn add(&mut self, at: usize, (lo, hi): Span, goal: Span, delta: i64) {\n        let (from, to) = goal;\n        if from <= lo && hi <= to {\n            // Ceo deo je u opsegu: dovoljan je ovaj čvor.\n            self.cover(at, hi - lo, delta);\n            return;\n        }\n        self.settle(at, lo, hi);\n        let (mid, left, right) = halves(at, lo, hi);\n        if from < mid {\n            self.add(left, (lo, mid), goal, delta);\n        }\n        if to > mid {\n            self.add(right, (mid, hi), goal, delta);\n        }\n        // Deca su tačna, pa se roditelj ponovo sastavi od njih.\n        let first = self.nodes[left].part;\n        self.nodes[at].part = first.join(self.nodes[right].part);\n    }\n\n    /// Zbir, najmanji i najveći od `from` do `to`, bez `to`. Traži `&mut`,\n    /// jer usput predaje dugove.\n    pub fn query(&mut self, from: usize, to: usize) -> Part {\n        assert!(from <= to && to <= self.len, \"opseg van niza\");\n        if from == to {\n            return Part::EMPTY;\n        }\n        self.ask(0, (0, self.len), (from, to))\n    }\n\n    fn ask(&mut self, at: usize, (lo, hi): Span, goal: Span) -> Part {\n        let (from, to) = goal;\n        if from <= lo && hi <= to {\n            return self.nodes[at].part;\n        }\n        self.settle(at, lo, hi);\n        let (mid, left, right) = halves(at, lo, hi);\n        let mut found = Part::EMPTY;\n        if from < mid {\n            found = found.join(self.ask(left, (lo, mid), goal));\n        }\n        if to > mid {\n            found = found.join(self.ask(right, (mid, hi), goal));\n        }\n        found\n    }\n}\n",
  "plain": "pub struct Plain {\n    items: Vec<i64>,\n}\n\nimpl Plain {\n    pub fn new(items: &[i64]) -> Self {\n        Self {\n            items: items.to_vec(),\n        }\n    }\n\n    /// Dodaje `delta` svakom elementu od `from` do `to`, bez `to`.\n    pub fn change(&mut self, from: usize, to: usize, delta: i64) {\n        for item in &mut self.items[from..to] {\n            *item += delta;\n        }\n    }\n\n    pub fn sum(&self, from: usize, to: usize) -> i64 {\n        self.items[from..to].iter().sum()\n    }\n\n    /// Za prazan deo najmanji ne postoji, pa je rezultat `None`.\n    pub fn min(&self, from: usize, to: usize) -> Option<i64> {\n        self.items[from..to].iter().copied().min()\n    }\n\n    pub fn max(&self, from: usize, to: usize) -> Option<i64> {\n        self.items[from..to].iter().copied().max()\n    }\n}\n"
 },
 "bench": {
  "opseg": [
   {
    "n": 10,
    "plain": 12.63,
    "eager": 63.71,
    "lazy": 67.73,
    "fenwick": null
   },
   {
    "n": 100,
    "plain": 36.8,
    "eager": 326.1,
    "lazy": 176.81,
    "fenwick": null
   },
   {
    "n": 1000,
    "plain": 234.88,
    "eager": 2372.11,
    "lazy": 310.05,
    "fenwick": null
   },
   {
    "n": 10000,
    "plain": 2278.19,
    "eager": 22768.37,
    "lazy": 453.62,
    "fenwick": null
   },
   {
    "n": 100000,
    "plain": 24741.7,
    "eager": 233495.92,
    "lazy": 634.04,
    "fenwick": null
   },
   {
    "n": 1000000,
    "plain": 247800.48,
    "eager": 2623978.12,
    "lazy": 1129.74,
    "fenwick": null
   }
  ],
  "kratko": [
   {
    "n": 10,
    "plain": 14.73,
    "eager": 64.2,
    "lazy": 66.02,
    "fenwick": null
   },
   {
    "n": 100,
    "plain": 18.72,
    "eager": 139.45,
    "lazy": 139.65,
    "fenwick": null
   },
   {
    "n": 1000,
    "plain": 18.75,
    "eager": 180.55,
    "lazy": 188.37,
    "fenwick": null
   },
   {
    "n": 10000,
    "plain": 19.51,
    "eager": 229.08,
    "lazy": 240.93,
    "fenwick": null
   },
   {
    "n": 100000,
    "plain": 24.11,
    "eager": 253.19,
    "lazy": 263.39,
    "fenwick": null
   },
   {
    "n": 1000000,
    "plain": 28.88,
    "eager": 480.93,
    "lazy": 541.01,
    "fenwick": null
   }
  ],
  "zbir": [
   {
    "n": 10,
    "plain": 11.2,
    "eager": 54.37,
    "lazy": 57.29,
    "fenwick": 13.66
   },
   {
    "n": 100,
    "plain": 18.55,
    "eager": 276.64,
    "lazy": 154.86,
    "fenwick": 21.06
   },
   {
    "n": 1000,
    "plain": 76.01,
    "eager": 2035.7,
    "lazy": 264.7,
    "fenwick": 27.47
   },
   {
    "n": 10000,
    "plain": 757.49,
    "eager": 19565.69,
    "lazy": 391.73,
    "fenwick": 36.45
   },
   {
    "n": 100000,
    "plain": 9985.61,
    "eager": 207270.08,
    "lazy": 531.68,
    "fenwick": 69.96
   },
   {
    "n": 1000000,
    "plain": 124026.82,
    "eager": 2581450.35,
    "lazy": 1127.7,
    "fenwick": 198.16
   }
  ],
  "tacka": [
   {
    "n": 10,
    "plain": 8.62,
    "eager": 44.03,
    "lazy": 54.64,
    "fenwick": 10.6
   },
   {
    "n": 100,
    "plain": 11.16,
    "eager": 85.05,
    "lazy": 104.69,
    "fenwick": 12.63
   },
   {
    "n": 1000,
    "plain": 36.24,
    "eager": 136.85,
    "lazy": 167.91,
    "fenwick": 15.38
   },
   {
    "n": 10000,
    "plain": 314.35,
    "eager": 228.94,
    "lazy": 278.03,
    "fenwick": 21.74
   },
   {
    "n": 100000,
    "plain": 4842.85,
    "eager": 321.06,
    "lazy": 385.73,
    "fenwick": 27.58
   },
   {
    "n": 1000000,
    "plain": 44996.32,
    "eager": 483.34,
    "lazy": 635.91,
    "fenwick": 40.64
   }
  ]
 },
 "concepts": []
};
