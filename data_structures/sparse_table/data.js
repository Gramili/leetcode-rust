// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "/// Dužina bloka. Opseg unutar jednog bloka se pročita ceo.\nconst SIZE: usize = 32;\n\npub struct Blocks {\n    items: Vec<i32>,\n    /// Najmanji od početka bloka do ovog mesta, zajedno sa njim.\n    head: Vec<i32>,\n    /// Najmanji od ovog mesta do kraja bloka.\n    tail: Vec<i32>,\n    /// Sparse table nad blokovima: `rows[k][b]` pokriva 2^k blokova.\n    rows: Vec<Vec<i32>>,\n}\n\nimpl Blocks {\n    pub fn new(items: &[i32]) -> Self {\n        let (mut head, mut tail) = (items.to_vec(), items.to_vec());\n        for block in head.chunks_mut(SIZE) {\n            for i in 1..block.len() {\n                block[i] = block[i].min(block[i - 1]);\n            }\n        }\n        for block in tail.chunks_mut(SIZE) {\n            for i in (1..block.len()).rev() {\n                block[i - 1] = block[i - 1].min(block[i]);\n            }\n        }\n        // Najmanji celog bloka već piše na njegovom prvom mestu u `tail`.\n        let blocks: Vec<i32> = tail.iter().copied().step_by(SIZE).collect();\n        let mut rows = vec![blocks];\n        let mut half = 1;\n        while 2 * half <= rows[0].len() {\n            let last = &rows[rows.len() - 1];\n            let pairs = last.iter().zip(&last[half..]);\n            let next = pairs.map(|(a, b)| *a.min(b)).collect();\n            rows.push(next);\n            half *= 2;\n        }\n        Self {\n            items: items.to_vec(),\n            head,\n            tail,\n            rows,\n        }\n    }\n\n    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.\n    pub fn min(&self, from: usize, to: usize) -> Option<i32> {\n        if from >= to {\n            return None;\n        }\n        let (first, last) = (from / SIZE, (to - 1) / SIZE);\n        if first == last {\n            // Nijedna ivica bloka nije pređena, pa gotovog odgovora nema.\n            return self.items[from..to].iter().copied().min();\n        }\n        let edges = self.tail[from].min(self.head[to - 1]);\n        let whole = last - first - 1;\n        if whole == 0 {\n            return Some(edges);\n        }\n        // Celi blokovi između: dva preklopljena komada, kao i ranije.\n        let k = whole.ilog2() as usize;\n        let row = &self.rows[k];\n        Some(edges.min(row[first + 1]).min(row[last - (1 << k)]))\n    }\n}\n",
  "scan": "pub struct Scan {\n    items: Vec<i32>,\n}\n\nimpl Scan {\n    pub fn new(items: &[i32]) -> Self {\n        Self {\n            items: items.to_vec(),\n        }\n    }\n\n    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.\n    pub fn min(&self, from: usize, to: usize) -> Option<i32> {\n        // Redom kroz susedna polja, bez ijednog skoka po memoriji.\n        self.items[from..to].iter().copied().min()\n    }\n}\n",
  "sparse": "pub struct Sparse {\n    /// `rows[k][i]` je najmanji među 2^k elemenata od mesta `i`.\n    rows: Vec<Vec<i32>>,\n}\n\nimpl Sparse {\n    pub fn new(items: &[i32]) -> Self {\n        let mut rows = vec![items.to_vec()];\n        let mut half = 1;\n        while 2 * half <= items.len() {\n            let last = &rows[rows.len() - 1];\n            // Komad je dvaput duži od prethodnog: dve njegove polovine.\n            let pairs = last.iter().zip(&last[half..]);\n            let next = pairs.map(|(a, b)| *a.min(b)).collect();\n            rows.push(next);\n            half *= 2;\n        }\n        Self { rows }\n    }\n\n    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.\n    pub fn min(&self, from: usize, to: usize) -> Option<i32> {\n        let len = to.checked_sub(from).filter(|len| *len > 0)?;\n        // Najveći stepen dvojke koji staje: komad je duži od pola opsega.\n        let k = len.ilog2() as usize;\n        let row = &self.rows[k];\n        // Jedan komad od leve ivice, drugi do desne.\n        Some(row[from].min(row[to - (1 << k)]))\n    }\n}\n",
  "tree": "pub struct Tree {\n    /// Koren je polje 1, a deca polja `i` su `2i` i `2i + 1`.\n    nodes: Vec<i32>,\n    /// Broj listova: prvi stepen dvojke koji nije manji od dužine niza.\n    leaves: usize,\n}\n\nimpl Tree {\n    pub fn new(items: &[i32]) -> Self {\n        let leaves = items.len().next_power_of_two();\n        // Najveća moguća vrednost nikad ne pobedi, pa popunjava višak.\n        let mut nodes = vec![i32::MAX; 2 * leaves];\n        nodes[leaves..leaves + items.len()].copy_from_slice(items);\n        for i in (1..leaves).rev() {\n            nodes[i] = nodes[2 * i].min(nodes[2 * i + 1]);\n        }\n        Self { nodes, leaves }\n    }\n\n    /// Najmanji od `from` do `to`, bez `to`. Prazan opseg nema najmanjeg.\n    pub fn min(&self, from: usize, to: usize) -> Option<i32> {\n        if from >= to {\n            return None;\n        }\n        let (mut lo, mut hi) = (from + self.leaves, to + self.leaves);\n        let mut best = i32::MAX;\n        while lo < hi {\n            // Desno dete: roditelj pokriva i levo, koje nije traženo.\n            if lo % 2 == 1 {\n                best = best.min(self.nodes[lo]);\n                lo += 1;\n            }\n            // Isto na desnoj ivici, koja je već van opsega.\n            if hi % 2 == 1 {\n                hi -= 1;\n                best = best.min(self.nodes[hi]);\n            }\n            // Ostatak pokrivaju celi roditelji, jedan red iznad.\n            lo /= 2;\n            hi /= 2;\n        }\n        Some(best)\n    }\n}\n"
 },
 "bench": {
  "nasumicno": [
   {
    "n": 10,
    "scan": 13.82,
    "tree": 20.17,
    "sparse": 6.41,
    "blocks": 14.19
   },
   {
    "n": 100,
    "scan": 27.64,
    "tree": 37.65,
    "sparse": 6.45,
    "blocks": 15.16
   },
   {
    "n": 1000,
    "scan": 105.26,
    "tree": 58.81,
    "sparse": 6.31,
    "blocks": 9.09
   },
   {
    "n": 10000,
    "scan": 871.23,
    "tree": 79.76,
    "sparse": 8.15,
    "blocks": 8.65
   },
   {
    "n": 100000,
    "scan": 9184.81,
    "tree": 104.88,
    "sparse": 13.9,
    "blocks": 14.55
   },
   {
    "n": 1000000,
    "scan": 94312.79,
    "tree": 135.49,
    "sparse": 32.01,
    "blocks": 28.37
   }
  ],
  "kratko": [
   {
    "n": 10,
    "scan": 14.41,
    "tree": 17.88,
    "sparse": 6.63,
    "blocks": 14.26
   },
   {
    "n": 100,
    "scan": 18.8,
    "tree": 25.04,
    "sparse": 6.39,
    "blocks": 16.93
   },
   {
    "n": 1000,
    "scan": 18.33,
    "tree": 24.53,
    "sparse": 6.45,
    "blocks": 16.99
   },
   {
    "n": 10000,
    "scan": 18.53,
    "tree": 24.67,
    "sparse": 7.59,
    "blocks": 17.19
   },
   {
    "n": 100000,
    "scan": 20.95,
    "tree": 25.91,
    "sparse": 12.11,
    "blocks": 19.95
   },
   {
    "n": 1000000,
    "scan": 24.74,
    "tree": 31.37,
    "sparse": 26.23,
    "blocks": 29.46
   }
  ],
  "pravljenje": [
   {
    "n": 10,
    "scan": 4.03,
    "tree": 12.43,
    "sparse": 26.65,
    "blocks": 29.82
   },
   {
    "n": 100,
    "scan": 2.12,
    "tree": 6.44,
    "sparse": 14.54,
    "blocks": 13.51
   },
   {
    "n": 1000,
    "scan": 1.74,
    "tree": 4.93,
    "sparse": 16.7,
    "blocks": 6.04
   },
   {
    "n": 10000,
    "scan": 1.65,
    "tree": 7.69,
    "sparse": 20.74,
    "blocks": 9.1
   },
   {
    "n": 100000,
    "scan": 1.63,
    "tree": 6.2,
    "sparse": 24.1,
    "blocks": 8.79
   },
   {
    "n": 1000000,
    "scan": 1.79,
    "tree": 4.41,
    "sparse": 28.67,
    "blocks": 10.27
   }
  ],
  "memorija": [
   {
    "n": 10,
    "scan": 4,
    "tree": 12.8,
    "sparse": 21.2,
    "blocks": 14.8
   },
   {
    "n": 100,
    "scan": 4,
    "tree": 10.24,
    "sparse": 25.12,
    "blocks": 13.28
   },
   {
    "n": 1000,
    "scan": 4,
    "tree": 8.19,
    "sparse": 36.33,
    "blocks": 12.73
   },
   {
    "n": 10000,
    "scan": 4,
    "tree": 13.11,
    "sparse": 49.49,
    "blocks": 12.96
   },
   {
    "n": 100000,
    "scan": 4,
    "tree": 10.49,
    "sparse": 62.77,
    "blocks": 13.34
   },
   {
    "n": 1000000,
    "scan": 4,
    "tree": 8.39,
    "sparse": 75.81,
    "blocks": 13.74
   }
  ]
 },
 "concepts": []
};
