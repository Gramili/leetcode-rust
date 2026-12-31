// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "grid": "/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.\npub type Rect = [[u32; 2]; 2];\n\n#[derive(Clone)]\npub struct Grid {\n    rects: Vec<Rect>,\n    /// Ćelije red po red, svaka sa brojevima pravougaonika.\n    cells: Vec<Vec<u32>>,\n    /// U redu ima 2^across ćelija, a stranica ćelije je 2^shift.\n    across: u32,\n    shift: u32,\n}\n\nimpl Grid {\n    /// Mapa je 2^bits × 2^bits.\n    pub fn new(rects: &[Rect], bits: u32, shift: u32) -> Self {\n        let across = bits - shift;\n        let mut grid = Self {\n            rects: Vec::with_capacity(rects.len()),\n            cells: vec![Vec::new(); 1 << (2 * across)],\n            across,\n            shift,\n        };\n        for rect in rects {\n            grid.add(*rect);\n        }\n        grid\n    }\n\n    /// Kolona i red ćelije; preko ivice mape važi poslednja.\n    fn cell(&self, point: [u32; 2]) -> [u32; 2] {\n        point.map(|x| (x >> self.shift).min((1 << self.across) - 1))\n    }\n\n    pub fn add(&mut self, rect: Rect) {\n        let id = self.rects.len() as u32;\n        self.rects.push(rect);\n        let [from, to] = rect.map(|corner| self.cell(corner));\n        for row in from[1]..=to[1] {\n            for col in from[0]..=to[0] {\n                // Dugačak pravougaonik ostavlja mnogo kopija svog broja.\n                self.cells[((row << self.across) + col) as usize].push(id);\n            }\n        }\n    }\n\n    /// Brojevi pravougaonika koji dodiruju `window`.\n    pub fn touching(&self, window: &Rect) -> Vec<u32> {\n        let mut out = Vec::new();\n        let [from, to] = window.map(|corner| self.cell(corner));\n        for row in from[1]..=to[1] {\n            for col in from[0]..=to[0] {\n                let at = (row << self.across) + col;\n                for &id in &self.cells[at as usize] {\n                    let rect = &self.rects[id as usize];\n                    if !touch(rect, window) {\n                        continue;\n                    }\n                    // Isti broj je u više ćelija, a javlja se samo iz one\n                    // u kojoj počinje zajednički deo.\n                    let low = [0, 1].map(|k| rect[0][k].max(window[0][k]));\n                    if self.cell(low) == [col, row] {\n                        out.push(id);\n                    }\n                }\n            }\n        }\n        out\n    }\n}\n\n/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.\nfn touch(a: &Rect, b: &Rect) -> bool {\n    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])\n}\n",
  "grown": "/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.\npub type Rect = [[u32; 2]; 2];\n\n/// Okvir i broj: u listu broj pravougaonika, a iznad lista broj čvora.\ntype Entry = (Rect, u32);\n\n#[derive(Clone)]\nstruct Node {\n    leaf: bool,\n    entries: Vec<Entry>,\n}\n\n#[derive(Clone)]\npub struct GrownTree {\n    nodes: Vec<Node>,\n    root: usize,\n    count: u32,\n    /// Najviše zapisa u čvoru.\n    max: usize,\n}\n\nimpl GrownTree {\n    pub fn new(rects: &[Rect], max: usize) -> Self {\n        assert!(max >= 2);\n        let root = Node {\n            leaf: true,\n            entries: Vec::new(),\n        };\n        let mut tree = Self {\n            nodes: vec![root],\n            root: 0,\n            count: 0,\n            max,\n        };\n        for rect in rects {\n            tree.add(*rect);\n        }\n        tree\n    }\n\n    pub fn add(&mut self, rect: Rect) {\n        let id = self.count;\n        self.count += 1;\n        if let Some(sibling) = self.insert(self.root, (rect, id)) {\n            // Koren se podelio: nov koren iznad oba dela. Samo ovako stablo\n            // dobija nivo, pa su svi listovi uvek na istoj dubini.\n            let old = (self.bounds(self.root), self.root as u32);\n            self.nodes.push(Node {\n                leaf: false,\n                entries: vec![old, sibling],\n            });\n            self.root = self.nodes.len() - 1;\n        }\n    }\n\n    /// Vraća nov čvor ako se ovaj podelio.\n    fn insert(&mut self, at: usize, new: Entry) -> Option<Entry> {\n        if self.nodes[at].leaf {\n            self.nodes[at].entries.push(new);\n        } else {\n            let best = self.choose(at, &new.0);\n            let child = self.nodes[at].entries[best].1 as usize;\n            let sibling = self.insert(child, new);\n            // Okvir na putu mora da obuhvati i novog.\n            self.nodes[at].entries[best].0 = self.bounds(child);\n            self.nodes[at].entries.extend(sibling);\n        }\n        (self.nodes[at].entries.len() > self.max).then(|| self.split(at))\n    }\n\n    /// Grupa čiji okvir najmanje poraste; kad je isto, manja od njih.\n    fn choose(&self, at: usize, rect: &Rect) -> usize {\n        let cost = |i: usize| {\n            let old = &self.nodes[at].entries[i].0;\n            let area = area(old);\n            (self::area(&join(old, rect)) - area, area)\n        };\n        let all = 0..self.nodes[at].entries.len();\n        all.min_by_key(|&i| cost(i)).expect(\"čvor nije prazan\")\n    }\n\n    /// Poređa zapise po jednoj osi i preseče tamo gde se okviri dva dela\n    /// najmanje preklapaju; kad je isto, gde im je površina manja.\n    fn split(&mut self, at: usize) -> Entry {\n        let mut all = std::mem::take(&mut self.nodes[at].entries);\n        // Nijedan deo ne sme da ostane skoro prazan.\n        let least = self.max.div_ceil(3);\n        let mut best = ((u64::MAX, u64::MAX), 0, 0);\n        for axis in 0..2 {\n            sort(&mut all, axis);\n            for cut in least..=all.len() - least {\n                let (a, b) = (around(&all[..cut]), around(&all[cut..]));\n                let cost = (shared(&a, &b), area(&a) + area(&b));\n                if cost < best.0 {\n                    best = (cost, axis, cut);\n                }\n            }\n        }\n        let (_, axis, cut) = best;\n        sort(&mut all, axis);\n        let rest = all.split_off(cut);\n        let sibling = (around(&rest), self.nodes.len() as u32);\n        let leaf = self.nodes[at].leaf;\n        self.nodes[at].entries = all;\n        self.nodes.push(Node {\n            leaf,\n            entries: rest,\n        });\n        sibling\n    }\n\n    fn bounds(&self, node: usize) -> Rect {\n        around(&self.nodes[node].entries)\n    }\n\n    /// Brojevi pravougaonika koji dodiruju `window`.\n    pub fn touching(&self, window: &Rect) -> Vec<u32> {\n        let mut out = Vec::new();\n        self.collect(self.root, window, &mut out);\n        out\n    }\n\n    fn collect(&self, at: usize, window: &Rect, out: &mut Vec<u32>) {\n        let node = &self.nodes[at];\n        for (rect, id) in &node.entries {\n            if !touch(rect, window) {\n                continue;\n            }\n            if node.leaf {\n                out.push(*id);\n            } else {\n                // Okviri se preklapaju, pa ovakvih grana može biti više.\n                self.collect(*id as usize, window, out);\n            }\n        }\n    }\n\n    /// Grupe u listovima, za proveru i crtež.\n    pub fn groups(&self) -> Vec<Vec<u32>> {\n        let (mut out, mut open) = (Vec::new(), vec![self.root]);\n        while let Some(at) = open.pop() {\n            let ids = self.nodes[at].entries.iter().map(|e| e.1);\n            if self.nodes[at].leaf {\n                out.push(ids.collect());\n            } else {\n                open.extend(ids.rev().map(|id| id as usize));\n            }\n        }\n        out\n    }\n}\n\nfn sort(entries: &mut [Entry], axis: usize) {\n    entries.sort_by_key(|(r, id)| (r[0][axis] + r[1][axis], *id));\n}\n\n/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.\nfn touch(a: &Rect, b: &Rect) -> bool {\n    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])\n}\n\n/// Najmanji okvir oko oba.\nfn join(a: &Rect, b: &Rect) -> Rect {\n    let low = [0, 1].map(|k| a[0][k].min(b[0][k]));\n    [low, [0, 1].map(|k| a[1][k].max(b[1][k]))]\n}\n\nfn around(entries: &[Entry]) -> Rect {\n    let none = [[u32::MAX; 2], [0; 2]];\n    entries.iter().fold(none, |all, (r, _)| join(&all, r))\n}\n\n/// Broj polja; koordinate su ispod 2^31, pa proizvod uvek staje.\nfn area(r: &Rect) -> u64 {\n    let side = |k: usize| u64::from(r[1][k] - r[0][k] + 1);\n    side(0) * side(1)\n}\n\n/// Broj zajedničkih polja dva okvira.\nfn shared(a: &Rect, b: &Rect) -> u64 {\n    let side = |k: usize| {\n        let (from, to) = (a[0][k].max(b[0][k]), a[1][k].min(b[1][k]));\n        u64::from((to + 1).saturating_sub(from))\n    };\n    side(0) * side(1)\n}\n",
  "packed": "/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.\npub type Rect = [[u32; 2]; 2];\n\npub struct PackedTree {\n    /// Broj pravougaonika na svakom mestu najnižeg nivoa.\n    ids: Vec<u32>,\n    /// `levels[0]` su sami pravougaonici, a svaki sledeći nivo ima jedan\n    /// okvir za svakih `max` zapisa ispod sebe.\n    levels: Vec<Vec<Rect>>,\n    max: usize,\n}\n\nimpl PackedTree {\n    pub fn new(rects: &[Rect], max: usize) -> Self {\n        assert!(max >= 2);\n        // Dvostruka sredina; deljenje sa 2 ne menja red.\n        let middle = |id: u32, axis: usize| {\n            let r = &rects[id as usize];\n            u64::from(r[0][axis]) + u64::from(r[1][axis])\n        };\n        let mut ids: Vec<u32> = (0..rects.len() as u32).collect();\n        ids.sort_by_key(|&id| (middle(id, 0), id));\n        // Koliko traka, toliko i grupa u traci: polja ispadnu kvadratna.\n        let groups = rects.len().div_ceil(max);\n        let strips = (groups as f64).sqrt().ceil() as usize;\n        for strip in ids.chunks_mut((strips * max).max(1)) {\n            strip.sort_by_key(|&id| (middle(id, 1), id));\n        }\n        let bottom = ids.iter().map(|&id| rects[id as usize]).collect();\n        let mut levels: Vec<Vec<Rect>> = vec![bottom];\n        // Nivo po nivo, dok ne ostane jedan okvir oko svega.\n        while levels[levels.len() - 1].len() > 1 {\n            let below = &levels[levels.len() - 1];\n            levels.push(below.chunks(max).map(around).collect());\n        }\n        Self { ids, levels, max }\n    }\n\n    /// Brojevi pravougaonika koji dodiruju `window`.\n    pub fn touching(&self, window: &Rect) -> Vec<u32> {\n        let mut out = Vec::new();\n        let top = self.levels.len() - 1;\n        self.collect([top, 0], window, &mut out);\n        out\n    }\n\n    /// `at` je nivo, i mesto na njemu od kog grupa počinje.\n    fn collect(&self, at: [usize; 2], window: &Rect, out: &mut Vec<u32>) {\n        let [level, from] = at;\n        let rects = &self.levels[level];\n        let to = rects.len().min(from + self.max);\n        for (i, rect) in (from..).zip(&rects[from..to]) {\n            if !touch(rect, window) {\n                continue;\n            }\n            if level == 0 {\n                out.push(self.ids[i]);\n            } else {\n                // Mesto grupe ispod se računa, ne čuva.\n                self.collect([level - 1, i * self.max], window, out);\n            }\n        }\n    }\n\n    /// Grupe na najnižem nivou, za proveru i crtež.\n    pub fn groups(&self) -> Vec<Vec<u32>> {\n        self.ids.chunks(self.max).map(<[u32]>::to_vec).collect()\n    }\n}\n\n/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.\nfn touch(a: &Rect, b: &Rect) -> bool {\n    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])\n}\n\n/// Najmanji okvir oko cele grupe.\nfn around(group: &[Rect]) -> Rect {\n    let mut all = group[0];\n    for r in group {\n        for k in 0..2 {\n            all[0][k] = all[0][k].min(r[0][k]);\n            all[1][k] = all[1][k].max(r[1][k]);\n        }\n    }\n    all\n}\n",
  "scan": "/// Donji levi i gornji desni ugao; ivice pripadaju pravougaoniku.\npub type Rect = [[u32; 2]; 2];\n\n#[derive(Clone)]\npub struct Scan {\n    rects: Vec<Rect>,\n}\n\nimpl Scan {\n    pub fn new(rects: &[Rect]) -> Self {\n        let rects = rects.to_vec();\n        Self { rects }\n    }\n\n    pub fn add(&mut self, rect: Rect) {\n        self.rects.push(rect);\n    }\n\n    /// Brojevi pravougaonika koji dodiruju `window`.\n    pub fn touching(&self, window: &Rect) -> Vec<u32> {\n        let mut out = Vec::new();\n        for (id, rect) in (0..).zip(&self.rects) {\n            if touch(rect, window) {\n                out.push(id);\n            }\n        }\n        out\n    }\n}\n\n/// Dodiruju se ako se po obe ose nijedan ne završava pre drugog.\nfn touch(a: &Rect, b: &Rect) -> bool {\n    (0..2).all(|k| a[0][k] <= b[1][k] && b[0][k] <= a[1][k])\n}\n"
 },
 "bench": {
  "sitni": [
   {
    "n": 100,
    "scan": 418.55,
    "grid": 288.64,
    "grown": 213,
    "packed": 230.76
   },
   {
    "n": 1000,
    "scan": 4230.01,
    "grid": 599.62,
    "grown": 633.49,
    "packed": 577.45
   },
   {
    "n": 10000,
    "scan": 30631.63,
    "grid": 865.63,
    "grown": 942.14,
    "packed": 840.96
   },
   {
    "n": 100000,
    "scan": 273553.31,
    "grid": 1182.27,
    "grown": 1444.32,
    "packed": 866.74
   },
   {
    "n": 1000000,
    "scan": 3106021,
    "grid": 1595.52,
    "grown": 2549,
    "packed": 1277.86
   }
  ],
  "putevi": [
   {
    "n": 100,
    "scan": 419.54,
    "grid": 313.36,
    "grown": 211.55,
    "packed": 230.72
   },
   {
    "n": 1000,
    "scan": 4185.1,
    "grid": 616.7,
    "grown": 729.56,
    "packed": 634.11
   },
   {
    "n": 10000,
    "scan": 30580.62,
    "grid": 1047.14,
    "grown": 1635.84,
    "packed": 1891.1
   },
   {
    "n": 100000,
    "scan": 293369.69,
    "grid": 1565.07,
    "grown": 3564.23,
    "packed": 3521.51
   },
   {
    "n": 1000000,
    "scan": 3732690,
    "grid": 2195.99,
    "grown": 6464.26,
    "packed": 7617.47
   }
  ],
  "oblasti": [
   {
    "n": 100,
    "scan": 435.02,
    "grid": 337.12,
    "grown": 225.14,
    "packed": 236.53
   },
   {
    "n": 1000,
    "scan": 4259.88,
    "grid": 947.61,
    "grown": 896.4,
    "packed": 781.09
   },
   {
    "n": 10000,
    "scan": 30294.18,
    "grid": 1532.28,
    "grown": 1624.68,
    "packed": 1576.44
   },
   {
    "n": 100000,
    "scan": 281100.16,
    "grid": 2027.45,
    "grown": 2352.73,
    "packed": 1825.88
   },
   {
    "n": 1000000,
    "scan": 2875784.5,
    "grid": 2680.11,
    "grown": 3734.16,
    "packed": 3228.65
   }
  ],
  "grozd": [
   {
    "n": 100,
    "scan": 423.74,
    "grid": 405.02,
    "grown": 216.12,
    "packed": 214.29
   },
   {
    "n": 1000,
    "scan": 4194.31,
    "grid": 4628.85,
    "grown": 691.24,
    "packed": 564.94
   },
   {
    "n": 10000,
    "scan": 30621.27,
    "grid": 15176.83,
    "grown": 1528.67,
    "packed": 835.12
   },
   {
    "n": 100000,
    "scan": 283282.59,
    "grid": 28444.85,
    "grown": 2516.67,
    "packed": 892.81
   },
   {
    "n": 1000000,
    "scan": 3339837.5,
    "grid": 130958.34,
    "grown": 4785.06,
    "packed": 1524.3
   }
  ],
  "dodavanje": [
   {
    "n": 100,
    "scan": 1131.4,
    "grid": 977.6,
    "grown": 977.8,
    "packed": 7109.6
   },
   {
    "n": 1000,
    "scan": 5431.96,
    "grid": 1053.14,
    "grown": 1352.04,
    "packed": 85555.08
   },
   {
    "n": 10000,
    "scan": 31037.03,
    "grid": 1213.78,
    "grown": 1792.03,
    "packed": 1071498.88
   },
   {
    "n": 100000,
    "scan": 284314.91,
    "grid": 1686.93,
    "grown": 2584.12,
    "packed": 14126165
   },
   {
    "n": 1000000,
    "scan": 6358492,
    "grid": 5479.45,
    "grown": 5690.73,
    "packed": 207306878
   }
  ],
  "pravljenje": [
   {
    "n": 100,
    "scan": 0.75,
    "grid": 54.56,
    "grown": 219.57,
    "packed": 57.46
   },
   {
    "n": 1000,
    "scan": 0.46,
    "grid": 51.88,
    "grown": 450.22,
    "packed": 71.27
   },
   {
    "n": 10000,
    "scan": 0.83,
    "grid": 81.38,
    "grown": 625.82,
    "packed": 105.54
   },
   {
    "n": 100000,
    "scan": 2.22,
    "grid": 129.16,
    "grown": 838.69,
    "packed": 138.63
   },
   {
    "n": 1000000,
    "scan": 2.54,
    "grid": 175.03,
    "grown": 1164.95,
    "packed": 206.44
   }
  ],
  "memorija": [
   {
    "n": 100,
    "scan": 16,
    "grid": 41.92,
    "grown": 50.32,
    "packed": 22.96
   },
   {
    "n": 1000,
    "scan": 16,
    "grid": 31.5,
    "grown": 43.14,
    "packed": 21.26
   },
   {
    "n": 10000,
    "scan": 16,
    "grid": 39.79,
    "grown": 42.46,
    "packed": 21.1
   },
   {
    "n": 100000,
    "scan": 16,
    "grid": 49.22,
    "grown": 44.47,
    "packed": 21.07
   },
   {
    "n": 1000000,
    "scan": 16,
    "grid": 33.74,
    "grown": 43.51,
    "packed": 21.07
   }
  ]
 },
 "concepts": []
};
