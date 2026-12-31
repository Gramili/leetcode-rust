// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copy": "pub struct Copy {\n    items: Vec<u32>,\n}\n\nimpl Copy {\n    pub fn new(items: &[u32]) -> Self {\n        Self {\n            items: items.to_vec(),\n        }\n    }\n\n    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.\n    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {\n        // Bez kopije bi izbor ispremeštao sam niz i pokvario mesta.\n        let mut part = self.items[from..to].to_vec();\n        if k >= part.len() {\n            return None;\n        }\n        // Ne uređuje sve: na mesto k dovede onog ko tu pripada.\n        let (_, found, _) = part.select_nth_unstable(k);\n        Some(*found)\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {\n        self.items[from..to].iter().filter(|v| **v < x).count()\n    }\n}\n",
  "tree": "pub struct Tree {\n    items: Vec<u32>,\n    /// `rows[j]` su mesta elemenata, a elementi idu po veličini. Unutar\n    /// svakog dela od 2^j elemenata mesta su uređena rastuće.\n    rows: Vec<Vec<u32>>,\n}\n\nimpl Tree {\n    pub fn new(items: &[u32]) -> Self {\n        let mut row: Vec<u32> = (0..items.len() as u32).collect();\n        // Stabilno: među jednakima ostaje red po mestu.\n        row.sort_by_key(|at| items[*at as usize]);\n        let mut rows = vec![row];\n        let mut size = 2;\n        while size < items.len() {\n            let mut row = rows[rows.len() - 1].clone();\n            // Spajanje dva susedna uređena spiska mesta.\n            for part in row.chunks_mut(size) {\n                part.sort();\n            }\n            rows.push(row);\n            size *= 2;\n        }\n        Self {\n            items: items.to_vec(),\n            rows,\n        }\n    }\n\n    /// Koliko elemenata iz dela `lo..hi` reda `j` ima mesto u opsegu.\n    fn inside(&self, j: usize, lo: usize, from: usize, to: usize) -> usize {\n        let hi = (lo + (1 << j)).min(self.items.len());\n        let part = &self.rows[j][lo.min(hi)..hi];\n        // Dva polovljenja: mesta su u delu uređena.\n        let before = part.partition_point(|at| (*at as usize) < from);\n        part.partition_point(|at| (*at as usize) < to) - before\n    }\n\n    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.\n    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {\n        if k >= to.checked_sub(from)? {\n            return None;\n        }\n        let (mut lo, mut left) = (0, k);\n        for j in (0..self.rows.len()).rev() {\n            let smaller = self.inside(j, lo, from, to);\n            // Manja polovina ih nema dovoljno: preskače se cela.\n            if left >= smaller {\n                left -= smaller;\n                lo += 1 << j;\n            }\n        }\n        Some(self.items[self.rows[0][lo] as usize])\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {\n        let order = &self.rows[0];\n        let less = order.partition_point(|at| self.items[*at as usize] < x);\n        // Prvih `less` elemenata su delovi po stepenima dvojke.\n        let (mut lo, mut count) = (0, 0);\n        for j in (0..self.rows.len()).rev() {\n            while lo + (1 << j) <= less {\n                count += self.inside(j, lo, from, to);\n                lo += 1 << j;\n            }\n        }\n        count\n    }\n}\n",
  "wavelet": "struct Level {\n    /// Po 64 bita, i uz njih koliko jedinica ima pre te reči.\n    words: Vec<(u64, u32)>,\n    /// Koliko nula ima ceo nivo: odatle u sledećem počinju jedinice.\n    zeros: usize,\n}\n\nimpl Level {\n    /// Koliko nula ima na prvih `end` mesta, bez obilaska.\n    fn zeros_before(&self, end: usize) -> usize {\n        let (word, before) = self.words[end / 64];\n        // Ostaju samo bitovi ispod traženog mesta.\n        let low = word & ((1 << (end % 64)) - 1);\n        end - before as usize - low.count_ones() as usize\n    }\n}\n\npub struct Wavelet {\n    /// Prvi nivo je najviši bit.\n    levels: Vec<Level>,\n    len: usize,\n}\n\nimpl Wavelet {\n    pub fn new(items: &[u32]) -> Self {\n        let most = items.iter().copied().max().unwrap_or(0);\n        let width = u32::BITS - most.leading_zeros();\n        let mut now = items.to_vec();\n        let mut levels = Vec::new();\n        for bit in (0..width).rev() {\n            let mut words = vec![(0, 0); now.len() / 64 + 1];\n            for (i, v) in now.iter().enumerate() {\n                words[i / 64].0 |= u64::from(v >> bit & 1) << (i % 64);\n            }\n            let mut before = 0;\n            for word in &mut words {\n                word.1 = before;\n                before += word.0.count_ones();\n            }\n            // Dve gomile, a unutar svake ostaje dotadašnji redosled.\n            let one = |v: &u32| v >> bit & 1 == 1;\n            let two: (Vec<_>, Vec<_>) = now.into_iter().partition(one);\n            let (ones, mut next) = two;\n            let zeros = next.len();\n            next.extend(ones);\n            now = next;\n            levels.push(Level { words, zeros });\n        }\n        let len = items.len();\n        Self { levels, len }\n    }\n\n    /// k-ti najmanji od `from` do `to`, bez `to`. Najmanji je za `k = 0`.\n    pub fn kth(&self, from: usize, to: usize, k: usize) -> Option<u32> {\n        assert!(to <= self.len, \"opseg van niza\");\n        if k >= to.checked_sub(from)? {\n            return None;\n        }\n        let (mut from, mut to, mut k, mut value) = (from, to, k, 0);\n        for level in &self.levels {\n            let (a, b) = (level.zeros_before(from), level.zeros_before(to));\n            value *= 2;\n            if k < b - a {\n                // Traženi ima nulu: opseg postaje samo ti elementi.\n                (from, to) = (a, b);\n            } else {\n                // Svi sa nulom su manji od njega, pa se preskoče.\n                k -= b - a;\n                (from, to) = (level.zeros + from - a, level.zeros + to - b);\n                value += 1;\n            }\n        }\n        Some(value)\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: u32) -> usize {\n        assert!(from <= to && to <= self.len, \"opseg van niza\");\n        let width = self.levels.len();\n        if u64::from(x) >> width > 0 {\n            // Granica ima više bitova od svakog elementa.\n            return to - from;\n        }\n        let (mut from, mut to, mut count) = (from, to, 0);\n        for (i, level) in self.levels.iter().enumerate() {\n            let (a, b) = (level.zeros_before(from), level.zeros_before(to));\n            if x >> (width - 1 - i) & 1 == 0 {\n                // Oni sa jedinicom su veći od x: više se ne gledaju.\n                (from, to) = (a, b);\n            } else {\n                // Oni sa nulom su sigurno manji, pa se odmah broje.\n                count += b - a;\n                (from, to) = (level.zeros + from - a, level.zeros + to - b);\n            }\n        }\n        count\n    }\n}\n"
 },
 "bench": {
  "medijana": [
   {
    "n": 100,
    "copy": 227.25,
    "tree": 138.23,
    "wavelet": 241.11
   },
   {
    "n": 1000,
    "copy": 1050.32,
    "tree": 268.6,
    "wavelet": 253.28
   },
   {
    "n": 10000,
    "copy": 7579.87,
    "tree": 551.75,
    "wavelet": 265.46
   },
   {
    "n": 100000,
    "copy": 72319.64,
    "tree": 1118.51,
    "wavelet": 328.02
   },
   {
    "n": 1000000,
    "copy": 910787.16,
    "tree": 2410.6,
    "wavelet": 370.47
   }
  ],
  "kratko": [
   {
    "n": 100,
    "copy": 166.55,
    "tree": 138.2,
    "wavelet": 243.69
   },
   {
    "n": 1000,
    "copy": 223.2,
    "tree": 269.33,
    "wavelet": 280.37
   },
   {
    "n": 10000,
    "copy": 226.69,
    "tree": 586.95,
    "wavelet": 314.02
   },
   {
    "n": 100000,
    "copy": 231,
    "tree": 1371,
    "wavelet": 420.57
   },
   {
    "n": 1000000,
    "copy": 238.03,
    "tree": 4247.7,
    "wavelet": 568.32
   }
  ],
  "manji": [
   {
    "n": 100,
    "copy": 31.87,
    "tree": 103.2,
    "wavelet": 230.98
   },
   {
    "n": 1000,
    "copy": 158.3,
    "tree": 187.1,
    "wavelet": 231.31
   },
   {
    "n": 10000,
    "copy": 1432.63,
    "tree": 399.36,
    "wavelet": 242.86
   },
   {
    "n": 100000,
    "copy": 14160.8,
    "tree": 1033.38,
    "wavelet": 368.78
   },
   {
    "n": 1000000,
    "copy": 145968.4,
    "tree": 4203.49,
    "wavelet": 420.04
   }
  ],
  "pravljenje": [
   {
    "n": 100,
    "copy": 2.07,
    "tree": 52.4,
    "wavelet": 184.99
   },
   {
    "n": 1000,
    "copy": 1.72,
    "tree": 80.15,
    "wavelet": 160.51
   },
   {
    "n": 10000,
    "copy": 1.66,
    "tree": 117.99,
    "wavelet": 158.65
   },
   {
    "n": 100000,
    "copy": 1.62,
    "tree": 126.67,
    "wavelet": 153.13
   },
   {
    "n": 1000000,
    "copy": 1.75,
    "tree": 167.31,
    "wavelet": 168.81
   }
  ],
  "memorija": [
   {
    "n": 100,
    "copy": 4,
    "tree": 33.92,
    "wavelet": 16.64
   },
   {
    "n": 1000,
    "copy": 4,
    "tree": 44.38,
    "wavelet": 6.14
   },
   {
    "n": 10000,
    "copy": 4,
    "tree": 60.04,
    "wavelet": 5.13
   },
   {
    "n": 100000,
    "copy": 4,
    "tree": 72.01,
    "wavelet": 5.01
   },
   {
    "n": 1000000,
    "copy": 4,
    "tree": 84,
    "wavelet": 5
   }
  ],
  "bitovi": [
   {
    "n": 4,
    "wavelet": 75.96,
    "bytes": 1
   },
   {
    "n": 8,
    "wavelet": 137.37,
    "bytes": 2
   },
   {
    "n": 16,
    "wavelet": 292.15,
    "bytes": 4
   },
   {
    "n": 24,
    "wavelet": 494.47,
    "bytes": 6
   },
   {
    "n": 32,
    "wavelet": 768.71,
    "bytes": 8
   }
  ]
 },
 "concepts": []
};
