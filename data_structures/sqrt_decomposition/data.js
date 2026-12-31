// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "blocks": "pub struct Blocks {\n    items: Vec<i32>,\n    /// Isti brojevi, ali uređeni unutar svakog bloka.\n    sorted: Vec<i32>,\n    size: usize,\n}\n\nimpl Blocks {\n    /// Dužina bloka je `size`; najbolja se nalazi merenjem.\n    pub fn new(items: &[i32], size: usize) -> Self {\n        assert!(size > 0, \"blok mora da ima bar jedan element\");\n        let mut sorted = items.to_vec();\n        for block in sorted.chunks_mut(size) {\n            block.sort_unstable();\n        }\n        Self {\n            items: items.to_vec(),\n            sorted,\n            size,\n        }\n    }\n\n    /// Element na mestu `at` postaje `value`.\n    pub fn set(&mut self, at: usize, value: i32) {\n        let old = std::mem::replace(&mut self.items[at], value);\n        let from = at / self.size * self.size;\n        let to = (from + self.size).min(self.items.len());\n        // Ostali blokovi ne znaju ni za staru ni za novu vrednost.\n        let block = &mut self.sorted[from..to];\n        let out = block.partition_point(|v| *v < old);\n        let into = block.partition_point(|v| *v < value);\n        if into > out {\n            // Stara izlazi levo od nove: oni između se pomere ulevo.\n            block.copy_within(out + 1..into, out);\n            block[into - 1] = value;\n        } else {\n            // Nova ulazi levo od stare: oni između se pomere udesno.\n            block.copy_within(into..out, into + 1);\n            block[into] = value;\n        }\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {\n        let loose = |part: &[i32]| part.iter().filter(|v| **v < x).count();\n        // Prvi blok koji ceo staje, i prvi posle njih koji ne staje.\n        let first = from.div_ceil(self.size);\n        let last = to / self.size;\n        if first >= last {\n            // Nijedan blok nije ceo u opsegu.\n            return loose(&self.items[from..to]);\n        }\n        let (start, end) = (first * self.size, last * self.size);\n        let mut count = 0;\n        for block in self.sorted[start..end].chunks(self.size) {\n            // Blok je uređen, pa je broj manjih samo mesto granice.\n            count += block.partition_point(|v| *v < x);\n        }\n        count += loose(&self.items[from..start]);\n        count + loose(&self.items[end..to])\n    }\n}\n",
  "scan": "pub struct Scan {\n    items: Vec<i32>,\n}\n\nimpl Scan {\n    pub fn new(items: &[i32]) -> Self {\n        Self {\n            items: items.to_vec(),\n        }\n    }\n\n    /// Element na mestu `at` postaje `value`.\n    pub fn set(&mut self, at: usize, value: i32) {\n        self.items[at] = value;\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {\n        self.items[from..to].iter().filter(|v| **v < x).count()\n    }\n}\n",
  "tree": "pub struct Tree {\n    /// `rows[0]` je sam niz, a u svakom sledećem su delovi dvaput duži.\n    rows: Vec<Vec<i32>>,\n}\n\nimpl Tree {\n    pub fn new(items: &[i32]) -> Self {\n        let mut rows = vec![items.to_vec()];\n        let mut size = 2;\n        while size <= items.len() {\n            let mut row = rows[rows.len() - 1].clone();\n            // Dve polovine su već uređene, pa ih stabilno uređivanje spoji.\n            for part in row.chunks_mut(size) {\n                part.sort();\n            }\n            rows.push(row);\n            size *= 2;\n        }\n        Self { rows }\n    }\n\n    /// Element na mestu `at` postaje `value`.\n    pub fn set(&mut self, at: usize, value: i32) {\n        let old = self.rows[0][at];\n        for (k, row) in self.rows.iter_mut().enumerate() {\n            let from = at >> k << k;\n            let to = (from + (1 << k)).min(row.len());\n            // U svakom redu tačno jedan deo sadrži ovaj element.\n            let part = &mut row[from..to];\n            let out = part.partition_point(|v| *v < old);\n            let into = part.partition_point(|v| *v < value);\n            if into > out {\n                part.copy_within(out + 1..into, out);\n                part[into - 1] = value;\n            } else {\n                part.copy_within(into..out, into + 1);\n                part[into] = value;\n            }\n        }\n    }\n\n    /// Koliko ih je manjih od `x` na mestima od `from` do `to`, bez `to`.\n    pub fn below(&self, from: usize, to: usize, x: i32) -> usize {\n        // Ivice u delovima reda k: deo `i` pokriva od `i << k`.\n        let (mut lo, mut hi) = (from, to);\n        let mut count = 0;\n        for (k, row) in self.rows.iter().enumerate() {\n            let part = |i: usize| {\n                let whole = &row[i << k..(i + 1) << k];\n                whole.partition_point(|v| *v < x)\n            };\n            if lo >= hi {\n                break;\n            }\n            // Neparan deo je desna polovina: levu niko nije tražio.\n            if lo % 2 == 1 {\n                count += part(lo);\n                lo += 1;\n            }\n            // Isto na desnoj ivici, koja je već van opsega.\n            if hi % 2 == 1 {\n                hi -= 1;\n                count += part(hi);\n            }\n            lo /= 2;\n            hi /= 2;\n        }\n        count\n    }\n}\n"
 },
 "bench": {
  "pola": [
   {
    "n": 100,
    "scan": 17.54,
    "blocks": 48.63,
    "tree": 114.15
   },
   {
    "n": 1000,
    "scan": 64.97,
    "blocks": 83.32,
    "tree": 231.16
   },
   {
    "n": 10000,
    "scan": 569.62,
    "blocks": 203.32,
    "tree": 898.62
   },
   {
    "n": 100000,
    "scan": 5623.63,
    "blocks": 821.57,
    "tree": 5575.53
   },
   {
    "n": 1000000,
    "scan": 59107.69,
    "blocks": 3846.52,
    "tree": 61299.56
   }
  ],
  "citanje": [
   {
    "n": 100,
    "scan": 28.05,
    "blocks": 42.37,
    "tree": 58.89
   },
   {
    "n": 1000,
    "scan": 127.64,
    "blocks": 104.43,
    "tree": 119.21
   },
   {
    "n": 10000,
    "scan": 1113.1,
    "blocks": 311.46,
    "tree": 261.97
   },
   {
    "n": 100000,
    "scan": 11178.13,
    "blocks": 1431.21,
    "tree": 747.93
   },
   {
    "n": 1000000,
    "scan": 117083.31,
    "blocks": 6408.24,
    "tree": 5201.44
   }
  ],
  "izmene": [
   {
    "n": 100,
    "scan": 6.14,
    "blocks": 52.8,
    "tree": 166.65
   },
   {
    "n": 1000,
    "scan": 7.24,
    "blocks": 61.62,
    "tree": 335.46
   },
   {
    "n": 10000,
    "scan": 17.37,
    "blocks": 85.13,
    "tree": 1462.7
   },
   {
    "n": 100000,
    "scan": 122.44,
    "blocks": 194.52,
    "tree": 10241.91
   },
   {
    "n": 1000000,
    "scan": 1167.53,
    "blocks": 515.18,
    "tree": 110149.1
   }
  ],
  "memorija": [
   {
    "n": 100,
    "scan": 4,
    "blocks": 8,
    "tree": 29.92
   },
   {
    "n": 1000,
    "scan": 4,
    "blocks": 8,
    "tree": 40.38
   },
   {
    "n": 10000,
    "scan": 4,
    "blocks": 8,
    "tree": 56.04
   },
   {
    "n": 100000,
    "scan": 4,
    "blocks": 8,
    "tree": 68.01
   },
   {
    "n": 1000000,
    "scan": 4,
    "blocks": 8,
    "tree": 80
   }
  ],
  "blok": [
   {
    "n": 64,
    "n10000": 338.61,
    "n100000": 3579.81,
    "n1000000": 38935.18
   },
   {
    "n": 128,
    "n10000": 241.05,
    "n100000": 2529.17,
    "n1000000": 28830.33
   },
   {
    "n": 256,
    "n10000": 198.56,
    "n100000": 1812.41,
    "n1000000": 21620.69
   },
   {
    "n": 512,
    "n10000": 204.86,
    "n100000": 1292.25,
    "n1000000": 14412.54
   },
   {
    "n": 1024,
    "n10000": 267.79,
    "n100000": 956.43,
    "n1000000": 8700.06
   },
   {
    "n": 2048,
    "n10000": 406.09,
    "n100000": 850.29,
    "n1000000": 5621.28
   },
   {
    "n": 4096,
    "n10000": 598.87,
    "n100000": 1110.02,
    "n1000000": 3797.81
   },
   {
    "n": 8192,
    "n10000": 774.23,
    "n100000": 1791.19,
    "n1000000": 3419.31
   },
   {
    "n": 16384,
    "n10000": null,
    "n100000": 3138.53,
    "n1000000": 4459.35
   }
  ]
 },
 "concepts": []
};
