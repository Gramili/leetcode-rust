// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "scan": "/// Termin je (početak, kraj), a kraj mu ne pripada: 9–10 i 10–11 se ne\n/// preklapaju. Početak je uvek pre kraja.\n#[derive(Default)]\npub struct Terms {\n    items: Vec<(u32, u32)>,\n}\n\nimpl Terms {\n    pub fn add(&mut self, term: (u32, u32)) {\n        self.items.push(term);\n    }\n\n    /// Svi termini koji se preklapaju sa delom od `from` do `to`, redom\n    /// kojim su dodati.\n    pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {\n        // Preklapanje: počeo je pre kraja pitanja, a završava se posle\n        // njegovog početka.\n        self.items\n            .iter()\n            .filter(|&&(start, end)| start < to && end > from)\n            .copied()\n            .collect()\n    }\n}\n",
  "sorted": "/// Termin je (početak, kraj), a kraj mu ne pripada.\n#[derive(Default)]\npub struct Terms {\n    items: Vec<(u32, u32)>,\n    /// `last[i]` je najveći kraj među prvih i + 1 termina, pa nikad ne\n    /// opada.\n    last: Vec<u32>,\n}\n\nimpl Terms {\n    pub fn add(&mut self, term: (u32, u32)) {\n        // Jednaki termini stoje jedan do drugog, novi iza starih.\n        let at = self.items.partition_point(|&item| item <= term);\n        self.items.insert(at, term);\n        // Isti kraj koji važi levo od novog; ispravlja se odmah zatim.\n        let before = at.checked_sub(1).map_or(0, |i| self.last[i]);\n        self.last.insert(at, before);\n        for last in &mut self.last[at..] {\n            // Odavde nadesno neko već traje bar toliko.\n            if *last >= term.1 {\n                break;\n            }\n            *last = term.1;\n        }\n    }\n\n    /// Svi termini koji se preklapaju sa delom od `from` do `to`, po\n    /// početku.\n    pub fn overlapping(&self, from: u32, to: u32) -> Vec<(u32, u32)> {\n        // Od `right` nadesno svi počinju prekasno.\n        let right = self.items.partition_point(|&(start, _)| start < to);\n        // Levo od `left` su se svi do jednog završili pre pitanja.\n        let left = self.last[..right].partition_point(|&last| last <= from);\n        self.items[left..right]\n            .iter()\n            .filter(|&&(_, end)| end > from)\n            .copied()\n            .collect()\n    }\n}\n\n/// Svi termini odjednom: jedno uređivanje i jedan prolaz.\nimpl From<Vec<(u32, u32)>> for Terms {\n    fn from(mut items: Vec<(u32, u32)>) -> Self {\n        items.sort_unstable();\n        let mut most = 0;\n        let last = items\n            .iter()\n            .map(|&(_, end)| {\n                most = end.max(most);\n                most\n            })\n            .collect();\n        Self { items, last }\n    }\n}\n",
  "tree": "/// Termin je (početak, kraj), a kraj mu ne pripada.\ntype Term = (u32, u32);\n\nstruct Node {\n    term: Term,\n    /// Najveći kraj u podstablu, računajući i ovaj čvor.\n    last: u32,\n    height: u32,\n    /// Levo i desno dete; nula znači da deteta nema.\n    kids: [usize; 2],\n}\n\npub struct Terms {\n    /// Čvor 0 je prazan i stoji umesto svakog deteta kog nema.\n    nodes: Vec<Node>,\n    root: usize,\n}\n\nimpl Default for Terms {\n    fn default() -> Self {\n        let none = Node {\n            term: (0, 0),\n            last: 0,\n            height: 0,\n            kids: [0, 0],\n        };\n        Self {\n            nodes: vec![none],\n            root: 0,\n        }\n    }\n}\n\nimpl Terms {\n    pub fn add(&mut self, term: Term) {\n        self.nodes.push(Node {\n            term,\n            last: term.1,\n            height: 1,\n            kids: [0, 0],\n        });\n        self.root = self.hang(self.root, self.nodes.len() - 1);\n    }\n\n    /// Spušta čvor `new` u podstablo `at` i vraća njegov nov koren.\n    fn hang(&mut self, at: usize, new: usize) -> usize {\n        if at == 0 {\n            return new;\n        }\n        // Po početku, a kad je početak isti, po kraju.\n        let later = self.nodes[new].term >= self.nodes[at].term;\n        let side = usize::from(later);\n        let kid = self.hang(self.nodes[at].kids[side], new);\n        self.nodes[at].kids[side] = kid;\n        // Na povratku se računa iznova samo ono što je na putu.\n        self.refresh(at);\n        self.balance(at)\n    }\n\n    /// Visina i najveći kraj, samo iz čvora i njegova dva deteta.\n    fn refresh(&mut self, at: usize) {\n        let [left, right] = self.nodes[at].kids.map(|kid| &self.nodes[kid]);\n        let height = 1 + left.height.max(right.height);\n        let last = self.nodes[at].term.1.max(left.last).max(right.last);\n        self.nodes[at].height = height;\n        self.nodes[at].last = last;\n    }\n\n    /// Visine dece smeju da se razlikuju najviše za jedan.\n    fn balance(&mut self, at: usize) -> usize {\n        for side in [0, 1] {\n            let high = self.nodes[at].kids[side];\n            let other = self.nodes[at].kids[1 - side];\n            if self.nodes[high].height <= self.nodes[other].height + 1 {\n                continue;\n            }\n            // Višak je na unutrašnjoj strani: prvo ga prebaci na spoljnu.\n            let tall = |kid: usize| self.nodes[kid].height;\n            let kids = self.nodes[high].kids.map(tall);\n            if kids[1 - side] > kids[side] {\n                self.nodes[at].kids[side] = self.rotate(high, 1 - side);\n            }\n            return self.rotate(at, side);\n        }\n        at\n    }\n\n    /// Dete na strani `side` prelazi na mesto čvora `at` i vraća se.\n    fn rotate(&mut self, at: usize, side: usize) -> usize {\n        let up = self.nodes[at].kids[side];\n        // Srednje podstablo menja roditelja, a redosled ostaje isti.\n        self.nodes[at].kids[side] = self.nodes[up].kids[1 - side];\n        self.nodes[up].kids[1 - side] = at;\n        // Prvo onaj koji je sada niže, jer se gornji računa iz njega.\n        self.refresh(at);\n        self.refresh(up);\n        up\n    }\n\n    /// Svi termini koji se preklapaju sa delom od `from` do `to`, po\n    /// početku.\n    pub fn overlapping(&self, from: u32, to: u32) -> Vec<Term> {\n        let mut found = Vec::new();\n        self.collect(self.root, from, to, &mut found);\n        found\n    }\n\n    fn collect(&self, at: usize, from: u32, to: u32, out: &mut Vec<Term>) {\n        let node = &self.nodes[at];\n        // Niko ovde ne traje do početka pitanja. Važi i za prazan čvor.\n        if node.last <= from {\n            return;\n        }\n        self.collect(node.kids[0], from, to, out);\n        // Ovaj počinje prekasno, a svi desno od njega još kasnije.\n        if node.term.0 >= to {\n            return;\n        }\n        if node.term.1 > from {\n            out.push(node.term);\n        }\n        self.collect(node.kids[1], from, to, out);\n    }\n}\n"
 },
 "bench": {
  "mesano": [
   {
    "n": 100,
    "scan": 216.97,
    "sorted": 96.46,
    "tree": 137.98
   },
   {
    "n": 1000,
    "scan": 1303.23,
    "sorted": 190.14,
    "tree": 245.65
   },
   {
    "n": 10000,
    "scan": 11316.81,
    "sorted": 1121.82,
    "tree": 374.56
   },
   {
    "n": 100000,
    "scan": 107633.87,
    "sorted": 14704.3,
    "tree": 926.37
   },
   {
    "n": 1000000,
    "scan": 1134160.78,
    "sorted": 167945.31,
    "tree": 1051.38
   }
  ],
  "kratki": [
   {
    "n": 100,
    "scan": 317.36,
    "sorted": 87.39,
    "tree": 130.44
   },
   {
    "n": 1000,
    "scan": 2532.93,
    "sorted": 107.36,
    "tree": 180.64
   },
   {
    "n": 10000,
    "scan": 25194.19,
    "sorted": 167.52,
    "tree": 299.12
   },
   {
    "n": 100000,
    "scan": 266545.03,
    "sorted": 324.26,
    "tree": 460.72
   },
   {
    "n": 1000000,
    "scan": 2559624.9,
    "sorted": 534.54,
    "tree": 1204.29
   }
  ],
  "dugacak": [
   {
    "n": 100,
    "scan": 381,
    "sorted": 156.75,
    "tree": 175.1
   },
   {
    "n": 1000,
    "scan": 3015.84,
    "sorted": 459,
    "tree": 262.66
   },
   {
    "n": 10000,
    "scan": 25365.64,
    "sorted": 3301.04,
    "tree": 374.94
   },
   {
    "n": 100000,
    "scan": 267367.35,
    "sorted": 31637.43,
    "tree": 607.55
   },
   {
    "n": 1000000,
    "scan": 2564429.7,
    "sorted": 313724,
    "tree": 1345.11
   }
  ],
  "sirok": [
   {
    "n": 100,
    "scan": 389.64,
    "sorted": 293.7,
    "tree": 660.39
   },
   {
    "n": 1000,
    "scan": 5098.38,
    "sorted": 1101.73,
    "tree": 4484.55
   },
   {
    "n": 10000,
    "scan": 52874.96,
    "sorted": 9660.85,
    "tree": 70887.2
   },
   {
    "n": 100000,
    "scan": 526074.8,
    "sorted": 100753.38,
    "tree": 963825.7
   },
   {
    "n": 1000000,
    "scan": 5381058,
    "sorted": 1025506.5,
    "tree": 29414505.9
   }
  ]
 },
 "concepts": []
};
