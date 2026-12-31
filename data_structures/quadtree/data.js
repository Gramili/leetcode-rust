// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "grid": "pub type Point = [u32; 2];\n\npub struct Grid {\n    at: Vec<Option<Point>>,\n    /// Ćelije red po red. Mesto stoji uz broj, da se `at` ne čita.\n    cells: Vec<Vec<(u32, Point)>>,\n    /// Ćelija u redu ima 2^across.\n    across: u32,\n    /// Stranica ćelije je 2^shift.\n    shift: u32,\n}\n\nimpl Grid {\n    /// Mapa je 2^bits × 2^bits, a ćelija 2^shift × 2^shift.\n    pub fn new(bits: u32, shift: u32) -> Self {\n        assert!(shift <= bits && bits < 32);\n        let across = bits - shift;\n        Self {\n            at: Vec::new(),\n            cells: vec![Vec::new(); 1 << (2 * across)],\n            across,\n            shift,\n        }\n    }\n\n    /// Redni broj ćelije: pomeranje bita umesto deljenja.\n    fn cell(&self, [x, y]: Point) -> usize {\n        let (col, row) = (x >> self.shift, y >> self.shift);\n        ((row as usize) << self.across) + col as usize\n    }\n\n    /// Nov predmet, ili novo mesto postojećeg.\n    pub fn put(&mut self, id: u32, point: Point) {\n        let slot = id as usize;\n        if slot >= self.at.len() {\n            self.at.resize(slot + 1, None);\n        }\n        let to = self.cell(point);\n        if let Some(old) = self.at[slot] {\n            let from = self.cell(old);\n            let list = &mut self.cells[from];\n            let place = list.iter().position(|item| item.0 == id);\n            let place = place.expect(\"predmet je u svojoj ćeliji\");\n            if from == to {\n                // Mali korak najčešće ostane u istoj ćeliji.\n                list[place].1 = point;\n                self.at[slot] = Some(point);\n                return;\n            }\n            list.swap_remove(place);\n        }\n        self.cells[to].push((id, point));\n        self.at[slot] = Some(point);\n    }\n\n    pub fn remove(&mut self, id: u32) {\n        let place = self.at.get_mut(id as usize);\n        if let Some(old) = place.and_then(Option::take) {\n            let from = self.cell(old);\n            self.cells[from].retain(|item| item.0 != id);\n        }\n    }\n\n    /// Predmeti između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {\n        let mut out = Vec::new();\n        // Pravougaonik sme da viri preko ivice mape, a ćelija tamo nema.\n        let last = (1_u32 << (self.across + self.shift)) - 1;\n        let to = high.map(|x| x.min(last) >> self.shift);\n        let from = low.map(|x| x >> self.shift);\n        for row in from[1]..=to[1] {\n            for col in from[0]..=to[0] {\n                let c = ((row as usize) << self.across) + col as usize;\n                for &(id, p) in &self.cells[c] {\n                    // Ćelija na ivici ima i predmeta koji su spolja.\n                    if inside(p, low, high) {\n                        out.push(id);\n                    }\n                }\n            }\n        }\n        out\n    }\n}\n\nfn inside(p: Point, low: Point, high: Point) -> bool {\n    (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a])\n}\n",
  "quad": "pub type Point = [u32; 2];\n\nenum Node {\n    /// Predmeti u ovom kvadratu; mesto stoji uz broj.\n    Leaf(Vec<(u32, Point)>),\n    /// Četiri deteta stoje jedno do drugog, počev od ovog mesta.\n    Split(u32),\n}\n\npub struct Quadtree {\n    /// Koren je na mestu 0 i pokriva celu mapu.\n    nodes: Vec<Node>,\n    /// Četvorke koje su ostale prazne posle spajanja.\n    free: Vec<u32>,\n    at: Vec<Option<Point>>,\n    side: u32,\n    cap: usize,\n}\n\nimpl Quadtree {\n    /// Mapa je 2^bits × 2^bits, a u kvadrat staje `cap` predmeta.\n    pub fn new(bits: u32, cap: usize) -> Self {\n        assert!(bits < 32 && cap > 0);\n        Self {\n            nodes: vec![Node::Leaf(Vec::new())],\n            free: Vec::new(),\n            at: Vec::new(),\n            side: 1 << bits,\n            cap,\n        }\n    }\n\n    /// List u kom je tačka, i stranica njegovog kvadrata.\n    fn leaf(&self, point: Point) -> (usize, u32) {\n        let (mut node, mut side) = (0, self.side);\n        while let Node::Split(kids) = self.nodes[node] {\n            side /= 2;\n            node = kids as usize + quarter(point, side);\n        }\n        (node, side)\n    }\n\n    /// Nov predmet, ili novo mesto postojećeg.\n    pub fn put(&mut self, id: u32, point: Point) {\n        assert!(point.iter().all(|&x| x < self.side), \"van mape\");\n        let slot = id as usize;\n        if slot >= self.at.len() {\n            self.at.resize(slot + 1, None);\n        }\n        if let Some(old) = self.at[slot] {\n            let (node, side) = self.leaf(old);\n            // Isti kvadrat: svi biti iznad stranice su jednaki.\n            if (0..2).all(|a| (old[a] ^ point[a]) < side) {\n                if let Node::Leaf(items) = &mut self.nodes[node] {\n                    for item in items.iter_mut().filter(|i| i.0 == id) {\n                        item.1 = point;\n                    }\n                }\n                self.at[slot] = Some(point);\n                return;\n            }\n            self.take(0, self.side, id, old);\n        }\n        self.at[slot] = Some(point);\n        self.insert(id, point);\n    }\n\n    pub fn remove(&mut self, id: u32) {\n        let place = self.at.get_mut(id as usize);\n        if let Some(old) = place.and_then(Option::take) {\n            self.take(0, self.side, id, old);\n        }\n    }\n\n    fn insert(&mut self, id: u32, point: Point) {\n        let (mut node, mut side) = self.leaf(point);\n        if let Node::Leaf(items) = &mut self.nodes[node] {\n            items.push((id, point));\n        }\n        // Prepun može da bude samo kvadrat u koji je nov predmet ušao.\n        while let Node::Leaf(items) = &mut self.nodes[node] {\n            // Kvadrat 1 × 1 se ne deli: u njemu su sve na istom mestu.\n            if items.len() <= self.cap || side == 1 {\n                break;\n            }\n            side /= 2;\n            let mut parts = [const { Vec::new() }; 4];\n            for item in std::mem::take(items) {\n                parts[quarter(item.1, side)].push(item);\n            }\n            let kids = self.four(parts);\n            self.nodes[node] = Node::Split(kids);\n            node = kids as usize + quarter(point, side);\n        }\n    }\n\n    /// Smesti četiri lista jedan do drugog i vrati mesto prvog.\n    fn four(&mut self, parts: [Vec<(u32, Point)>; 4]) -> u32 {\n        let leaves = parts.map(Node::Leaf);\n        if let Some(kids) = self.free.pop() {\n            for (k, leaf) in leaves.into_iter().enumerate() {\n                self.nodes[kids as usize + k] = leaf;\n            }\n            return kids;\n        }\n        let kids = self.nodes.len() as u32;\n        self.nodes.extend(leaves);\n        kids\n    }\n\n    /// Izbaci predmet i javi da li je čvor posle toga list.\n    fn take(&mut self, node: usize, side: u32, id: u32, p: Point) -> bool {\n        let kids = match &mut self.nodes[node] {\n            Node::Leaf(items) => {\n                items.retain(|item| item.0 != id);\n                return true;\n            }\n            Node::Split(kids) => *kids as usize,\n        };\n        let child = kids + quarter(p, side / 2);\n        self.take(child, side / 2, id, p) && self.merge(node, kids)\n    }\n\n    /// Četiri skoro prazna lista postaju jedan.\n    fn merge(&mut self, node: usize, kids: usize) -> bool {\n        let mut total = 0;\n        for kid in &self.nodes[kids..kids + 4] {\n            match kid {\n                Node::Leaf(items) => total += items.len(),\n                Node::Split(_) => return false,\n            }\n        }\n        // Tek na pola granice: inače bi jedan nemiran predmet na ivici\n        // svakim korakom delio i spajao isti kvadrat.\n        if total * 2 > self.cap {\n            return false;\n        }\n        let mut all = Vec::with_capacity(total);\n        for kid in &mut self.nodes[kids..kids + 4] {\n            if let Node::Leaf(items) = kid {\n                all.append(&mut std::mem::take(items));\n            }\n        }\n        self.nodes[node] = Node::Leaf(all);\n        self.free.push(kids as u32);\n        true\n    }\n\n    /// Predmeti između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {\n        let mut out = Vec::new();\n        self.collect(0, [0, 0], self.side, (low, high), &mut out);\n        out\n    }\n\n    fn collect(\n        &self,\n        node: usize,\n        corner: Point,\n        side: u32,\n        (low, high): (Point, Point),\n        out: &mut Vec<u32>,\n    ) {\n        let end = corner.map(|x| x + (side - 1));\n        // Bez dodira: ništa ispod ovog čvora se ne čita.\n        if (0..2).any(|a| end[a] < low[a] || high[a] < corner[a]) {\n            return;\n        }\n        // Ceo unutra: uzmi sve, bez ijednog poređenja mesta.\n        if (0..2).all(|a| low[a] <= corner[a] && end[a] <= high[a]) {\n            return self.gather(node, out);\n        }\n        match &self.nodes[node] {\n            Node::Leaf(items) => {\n                for &(id, p) in items {\n                    if (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a]) {\n                        out.push(id);\n                    }\n                }\n            }\n            Node::Split(kids) => {\n                let half = side / 2;\n                for k in 0..4 {\n                    // Isti red kao u `quarter`: bit 0 je desno, bit 1 gore.\n                    let step = [(k & 1) * half, (k >> 1) * half];\n                    let from = [corner[0] + step[0], corner[1] + step[1]];\n                    let kid = (*kids + k) as usize;\n                    self.collect(kid, from, half, (low, high), out);\n                }\n            }\n        }\n    }\n\n    /// Svi predmeti ispod čvora.\n    fn gather(&self, node: usize, out: &mut Vec<u32>) {\n        match &self.nodes[node] {\n            Node::Leaf(items) => out.extend(items.iter().map(|i| i.0)),\n            Node::Split(kids) => {\n                for kid in *kids..kids + 4 {\n                    self.gather(kid as usize, out);\n                }\n            }\n        }\n    }\n\n    /// Kvadrati koji se ne dele dalje: ugao, stranica i broj predmeta.\n    pub fn squares(&self) -> Vec<(Point, u32, usize)> {\n        let mut out = Vec::new();\n        let mut open = vec![(0, [0, 0], self.side)];\n        while let Some((node, [x, y], side)) = open.pop() {\n            match &self.nodes[node] {\n                Node::Leaf(items) => out.push(([x, y], side, items.len())),\n                Node::Split(kids) => {\n                    let (k, h) = (*kids as usize, side / 2);\n                    open.push((k, [x, y], h));\n                    open.push((k + 1, [x + h, y], h));\n                    open.push((k + 2, [x, y + h], h));\n                    open.push((k + 3, [x + h, y + h], h));\n                }\n            }\n        }\n        out\n    }\n}\n\n/// Koja četvrtina: po jedan bit od x i od y, onaj koji vredi `half`.\nfn quarter([x, y]: Point, half: u32) -> usize {\n    usize::from(x & half != 0) + 2 * usize::from(y & half != 0)\n}\n",
  "scan": "pub type Point = [u32; 2];\n\n#[derive(Default)]\npub struct Scan {\n    /// Mesto predmeta sa brojem id; `None` ako ga nema na mapi.\n    at: Vec<Option<Point>>,\n}\n\nimpl Scan {\n    /// Nov predmet, ili novo mesto postojećeg.\n    pub fn put(&mut self, id: u32, point: Point) {\n        let slot = id as usize;\n        if slot >= self.at.len() {\n            self.at.resize(slot + 1, None);\n        }\n        self.at[slot] = Some(point);\n    }\n\n    pub fn remove(&mut self, id: u32) {\n        if let Some(place) = self.at.get_mut(id as usize) {\n            *place = None;\n        }\n    }\n\n    /// Predmeti između uglova `low` i `high`, sa ivicama.\n    pub fn within(&self, low: Point, high: Point) -> Vec<u32> {\n        let mut out = Vec::new();\n        for (id, place) in (0..).zip(&self.at) {\n            // Svaki se pita, ma koliko daleko bio.\n            if place.is_some_and(|p| inside(p, low, high)) {\n                out.push(id);\n            }\n        }\n        out\n    }\n}\n\nfn inside(p: Point, low: Point, high: Point) -> bool {\n    (0..2).all(|a| low[a] <= p[a] && p[a] <= high[a])\n}\n"
 },
 "bench": {
  "ravnomerno": [
   {
    "n": 100,
    "scan": 529.86,
    "grid": 318.96,
    "fine": 2270781.5,
    "kd": 395.85,
    "quad": 337.65
   },
   {
    "n": 1000,
    "scan": 3231.07,
    "grid": 450.31,
    "fine": 277066.94,
    "kd": 713.52,
    "quad": 689.18
   },
   {
    "n": 10000,
    "scan": 29516.14,
    "grid": 588.39,
    "fine": 37174.25,
    "kd": 901.54,
    "quad": 800.19
   },
   {
    "n": 100000,
    "scan": 295187.56,
    "grid": 772.11,
    "fine": 8560.13,
    "kd": 1039.62,
    "quad": 1048.38
   },
   {
    "n": 1000000,
    "scan": 3243739.5,
    "grid": 829.77,
    "fine": 2964.41,
    "kd": 1185.28,
    "quad": 1148.24
   }
  ],
  "grozd": [
   {
    "n": 100,
    "scan": 509.33,
    "grid": 409.99,
    "fine": 328.4,
    "kd": 371.53,
    "quad": 480.77
   },
   {
    "n": 1000,
    "scan": 3239.22,
    "grid": 2504.16,
    "fine": 482.59,
    "kd": 716.98,
    "quad": 855.05
   },
   {
    "n": 10000,
    "scan": 29482.86,
    "grid": 22576.86,
    "fine": 955.87,
    "kd": 886.45,
    "quad": 985.41
   },
   {
    "n": 100000,
    "scan": 294334.25,
    "grid": 115458.75,
    "fine": 4376.33,
    "kd": 1014.09,
    "quad": 1158.87
   },
   {
    "n": 1000000,
    "scan": 3238152.5,
    "grid": 396794.5,
    "fine": 37460.15,
    "kd": 1136.03,
    "quad": 1313.07
   }
  ],
  "siroko": [
   {
    "n": 100,
    "scan": 654.9,
    "grid": 516.61,
    "fine": 568.54,
    "kd": 611.09,
    "quad": 598.03
   },
   {
    "n": 1000,
    "scan": 6235.17,
    "grid": 5460.01,
    "fine": 2491.03,
    "kd": 4269.9,
    "quad": 2829.27
   },
   {
    "n": 10000,
    "scan": 60540.34,
    "grid": 53503.66,
    "fine": 18655.19,
    "kd": 47778.63,
    "quad": 13786.21
   },
   {
    "n": 100000,
    "scan": 608869,
    "grid": 453327.94,
    "fine": 177507.12,
    "kd": 362678.91,
    "quad": 160420.97
   },
   {
    "n": 1000000,
    "scan": 6440409,
    "grid": 3441624.25,
    "fine": 2125555,
    "kd": 5301081,
    "quad": 3343886.75
   }
  ],
  "mesano": [
   {
    "n": 100,
    "scan": 545.66,
    "grid": 510,
    "fine": 453.7,
    "kd": 5148.67,
    "quad": 642.25
   },
   {
    "n": 1000,
    "scan": 3260.54,
    "grid": 2868.76,
    "fine": 552.61,
    "kd": 69578.28,
    "quad": 1020.67
   },
   {
    "n": 10000,
    "scan": 29493.23,
    "grid": 25756.11,
    "fine": 1069.94,
    "kd": 948636.88,
    "quad": 1190.18
   },
   {
    "n": 100000,
    "scan": 345682.31,
    "grid": 137091.98,
    "fine": 5023.11,
    "kd": 11403827,
    "quad": 1535.91
   },
   {
    "n": 1000000,
    "scan": 3165452,
    "grid": 454318.81,
    "fine": 43070.61,
    "kd": 124167208,
    "quad": 2183.82
   }
  ],
  "pomeranje": [
   {
    "n": 100,
    "scan": 26.91,
    "grid": 72.2,
    "fine": 36.53,
    "kd": 41.18,
    "quad": 69.18
   },
   {
    "n": 1000,
    "scan": 26.69,
    "grid": 349.36,
    "fine": 48.94,
    "kd": 61.78,
    "quad": 97.09
   },
   {
    "n": 10000,
    "scan": 26.78,
    "grid": 3110.44,
    "fine": 91,
    "kd": 93.88,
    "quad": 134.37
   },
   {
    "n": 100000,
    "scan": 26.58,
    "grid": 16382.88,
    "fine": 432.08,
    "kd": 96.99,
    "quad": 208.63
   },
   {
    "n": 1000000,
    "scan": 22.71,
    "grid": null,
    "fine": null,
    "kd": 106.39,
    "quad": 473.06
   }
  ],
  "memorija": [
   {
    "n": 100,
    "scan": 15.36,
    "grid": 46.08,
    "fine": 1006675.2,
    "kd": 16,
    "quad": 51.84
   },
   {
    "n": 1000,
    "scan": 12.29,
    "grid": 31.3,
    "fine": 100693.63,
    "kd": 16,
    "quad": 35.9
   },
   {
    "n": 10000,
    "scan": 19.66,
    "grid": 49.68,
    "fine": 10105.79,
    "kd": 16,
    "quad": 42.16
   },
   {
    "n": 100000,
    "scan": 15.73,
    "grid": 53.08,
    "fine": 1039.19,
    "kd": 16,
    "quad": 41.61
   },
   {
    "n": 1000000,
    "scan": 12.58,
    "grid": 33.5,
    "fine": 126.8,
    "kd": 16,
    "quad": 35.67
   }
  ]
 },
 "concepts": []
};
