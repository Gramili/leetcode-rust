// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "chunks": "/// Komad ima najviše `MAX` bajtova; `MAX` je bar 6.\npub struct Chunks<const MAX: usize = 1024> {\n    /// Uvek bar jedan komad, makar i prazan.\n    pieces: Vec<String>,\n}\n\nimpl<const MAX: usize> Chunks<MAX> {\n    pub fn new(text: &str) -> Self {\n        let mut pieces = Vec::new();\n        chop(text, MAX, &mut pieces);\n        Self { pieces }\n    }\n\n    /// Redni broj komada i mesto u njemu.\n    fn find(&self, mut at: usize) -> (usize, usize) {\n        let last = self.pieces.len() - 1;\n        for (i, piece) in self.pieces[..last].iter().enumerate() {\n            if at <= piece.len() {\n                return (i, at);\n            }\n            // Traženo mesto je dalje, pa se ovaj komad samo preskoči.\n            at -= piece.len();\n        }\n        (last, at)\n    }\n\n    pub fn char_at(&self, at: usize) -> Option<char> {\n        let (i, inner) = self.find(at);\n        // Kraj jednog komada je isto mesto kao početak sledećeg.\n        let mut rest = self.pieces[i].get(inner..)?.chars();\n        let next = || self.pieces.get(i + 1)?.chars().next();\n        rest.next().or_else(next)\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        let (i, inner) = self.find(at);\n        self.pieces[i].insert_str(inner, text);\n        if self.pieces[i].len() > MAX {\n            // Prevelik komad se podeli, a opisi svih iza njega se pomere.\n            let mut parts = Vec::new();\n            chop(&self.pieces[i], MAX, &mut parts);\n            self.pieces.splice(i..=i, parts);\n        }\n    }\n\n    /// Seče tekst na mestu `at` i vraća redni broj komada koji tu počinje.\n    fn split(&mut self, at: usize) -> usize {\n        let (i, inner) = self.find(at);\n        if inner == 0 {\n            return i;\n        }\n        let rest = self.pieces[i].split_off(inner);\n        if !rest.is_empty() {\n            self.pieces.insert(i + 1, rest);\n        }\n        i + 1\n    }\n\n    /// Vadi bajtove od `from` do `to`. Celi komadi izlaze bez prepisivanja.\n    pub fn cut(&mut self, from: usize, to: usize) -> Vec<String> {\n        let first = self.split(from);\n        let last = self.split(to);\n        let out = self.pieces.drain(first..last).collect();\n        self.merge(first, first);\n        out\n    }\n\n    pub fn paste(&mut self, at: usize, pieces: Vec<String>) {\n        let first = self.split(at);\n        let last = first + pieces.len();\n        self.pieces.splice(first..first, pieces);\n        self.merge(first, last);\n    }\n\n    /// Spaja susede koji zajedno staju u jedan, da se tekst ne usitni.\n    fn merge(&mut self, first: usize, last: usize) {\n        for i in (first.saturating_sub(1)..=last + 1).rev() {\n            if i == 0 || i >= self.pieces.len() {\n                continue;\n            }\n            if self.pieces[i - 1].len() + self.pieces[i].len() <= MAX {\n                let next = self.pieces.remove(i);\n                self.pieces[i - 1].push_str(&next);\n            }\n        }\n        if self.pieces.is_empty() {\n            self.pieces.push(String::new());\n        }\n    }\n\n    pub fn pieces(&self) -> impl Iterator<Item = &str> {\n        self.pieces.iter().map(String::as_str)\n    }\n\n    pub fn text(&self) -> String {\n        self.pieces.concat()\n    }\n}\n\n/// Polovi tekst dok svaki deo ne stane u `max` bajtova.\nfn chop(text: &str, max: usize, out: &mut Vec<String>) {\n    if text.len() <= max {\n        return out.push(text.to_string());\n    }\n    let mut half = text.len() / 2;\n    // Usred znaka se ne seče, nego tek iza njega.\n    while !text.is_char_boundary(half) {\n        half += 1;\n    }\n    chop(&text[..half], max, out);\n    chop(&text[half..], max, out);\n}\n",
  "rope": "use std::mem::take;\n\n/// Komad ima najviše `MAX` bajtova; `MAX` je bar 6.\npub struct Rope<const MAX: usize = 1024> {\n    root: Tree<MAX>,\n}\n\nenum Tree<const MAX: usize> {\n    Leaf(String),\n    Node(Box<Node<MAX>>),\n}\n\nstruct Node<const MAX: usize> {\n    left: Tree<MAX>,\n    right: Tree<MAX>,\n    /// Bajtova u levom delu: po ovom broju se bira strana.\n    weight: usize,\n    /// Bajtova u oba dela zajedno.\n    len: usize,\n    height: u32,\n}\n\nimpl<const MAX: usize> Default for Tree<MAX> {\n    fn default() -> Self {\n        Tree::Leaf(String::new())\n    }\n}\n\nimpl<const MAX: usize> Rope<MAX> {\n    pub fn new(text: &str) -> Self {\n        Self {\n            root: Tree::build(text),\n        }\n    }\n\n    pub fn char_at(&self, mut at: usize) -> Option<char> {\n        let mut tree = &self.root;\n        loop {\n            match tree {\n                Tree::Leaf(piece) => {\n                    return piece.get(at..)?.chars().next();\n                }\n                Tree::Node(node) if at < node.weight => tree = &node.left,\n                Tree::Node(node) => {\n                    // Desno se mesta broje iznova, bez levog dela.\n                    at -= node.weight;\n                    tree = &node.right;\n                }\n            }\n        }\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        self.root.insert(at, text);\n    }\n\n    /// Vadi bajtove od `from` do `to`. Vraća ih kao nov rope.\n    pub fn cut(&mut self, from: usize, to: usize) -> Self {\n        // Kraj se seče prvi, da mesto `from` ostane isto.\n        let (rest, after) = take(&mut self.root).split(to);\n        let (before, middle) = rest.split(from);\n        self.root = Tree::join(before, after);\n        Self { root: middle }\n    }\n\n    pub fn paste(&mut self, at: usize, piece: Self) {\n        let (before, after) = take(&mut self.root).split(at);\n        self.root = Tree::join(Tree::join(before, piece.root), after);\n    }\n\n    /// Obilazi komade redom, bez pravljenja celog teksta.\n    pub fn each_piece(&self, mut see: impl FnMut(&str)) {\n        self.root.visit(&mut see);\n    }\n\n    pub fn text(&self) -> String {\n        let mut all = String::with_capacity(self.root.len());\n        self.each_piece(|piece| all.push_str(piece));\n        all\n    }\n\n    /// Najduži put od korena do komada, u koracima.\n    pub fn height(&self) -> u32 {\n        self.root.height()\n    }\n}\n\nimpl<const MAX: usize> Tree<MAX> {\n    fn len(&self) -> usize {\n        match self {\n            Tree::Leaf(piece) => piece.len(),\n            Tree::Node(node) => node.len,\n        }\n    }\n\n    fn height(&self) -> u32 {\n        match self {\n            Tree::Leaf(_) => 0,\n            Tree::Node(node) => node.height,\n        }\n    }\n\n    /// Polovi tekst dok svaki deo ne stane u jedan komad.\n    fn build(text: &str) -> Self {\n        if text.len() <= MAX {\n            return Tree::Leaf(text.to_string());\n        }\n        let mut half = text.len() / 2;\n        // Usred znaka se ne seče, nego tek iza njega.\n        while !text.is_char_boundary(half) {\n            half += 1;\n        }\n        let (left, right) = text.split_at(half);\n        Self::join(Self::build(left), Self::build(right))\n    }\n\n    fn insert(&mut self, at: usize, text: &str) {\n        match self {\n            Tree::Leaf(piece) => {\n                // Pomera se samo ostatak ovog komada.\n                piece.insert_str(at, text);\n                if piece.len() > MAX {\n                    *self = Self::build(piece);\n                }\n            }\n            Tree::Node(node) => {\n                if at <= node.weight {\n                    node.left.insert(at, text);\n                    // Levi deo je duži, pa je i njegova težina veća.\n                    node.weight += text.len();\n                } else {\n                    node.right.insert(at - node.weight, text);\n                }\n                node.len += text.len();\n                let (a, b) = (node.left.height(), node.right.height());\n                node.height = a.max(b) + 1;\n                if a.abs_diff(b) > 1 {\n                    // Jedna strana je previsoka, pa se spoje iznova.\n                    let left = take(&mut node.left);\n                    *self = Self::join(left, take(&mut node.right));\n                }\n            }\n        }\n    }\n\n    /// Prvih `at` bajtova, i sve ostalo.\n    fn split(self, at: usize) -> (Self, Self) {\n        match self {\n            Tree::Leaf(mut piece) => {\n                // Jedino mesto gde se slova prepisuju.\n                let rest = piece.split_off(at);\n                (Tree::Leaf(piece), Tree::Leaf(rest))\n            }\n            Tree::Node(node) => {\n                let Node {\n                    left,\n                    right,\n                    weight,\n                    ..\n                } = *node;\n                if at <= weight {\n                    let (before, after) = left.split(at);\n                    // Desni deo ostaje ceo, i samo se prikači.\n                    (before, Self::join(after, right))\n                } else {\n                    let (before, after) = right.split(at - weight);\n                    (Self::join(left, before), after)\n                }\n            }\n        }\n    }\n\n    /// Spaja dva stabla bilo kojih visina u jedno uravnoteženo.\n    fn join(left: Self, right: Self) -> Self {\n        if left.len() == 0 {\n            return right;\n        }\n        if right.len() == 0 {\n            return left;\n        }\n        let (a, b) = (left.height(), right.height());\n        match (left, right) {\n            (Tree::Node(tall), right) if a > b + 1 => {\n                // Niže stablo silazi niz desnu ivicu višeg.\n                Self::balance(tall.left, Self::join(tall.right, right))\n            }\n            (left, Tree::Node(tall)) if b > a + 1 => {\n                Self::balance(Self::join(left, tall.left), tall.right)\n            }\n            (left, right) => Self::node(left, right),\n        }\n    }\n\n    /// Čvor nad dva dela čije se visine razlikuju najviše za dva.\n    fn balance(left: Self, right: Self) -> Self {\n        let (a, b) = (left.height(), right.height());\n        match (left, right) {\n            (Tree::Node(l), right) if a > b + 1 => match l.right {\n                // Unutrašnji deo je viši, pa se on podeli na dve strane.\n                Tree::Node(m) if m.height > l.left.height() => {\n                    let left = Self::node(l.left, m.left);\n                    Self::node(left, Self::node(m.right, right))\n                }\n                inner => Self::node(l.left, Self::node(inner, right)),\n            },\n            (left, Tree::Node(r)) if b > a + 1 => match r.left {\n                Tree::Node(m) if m.height > r.right.height() => {\n                    let left = Self::node(left, m.left);\n                    Self::node(left, Self::node(m.right, r.right))\n                }\n                inner => Self::node(Self::node(left, inner), r.right),\n            },\n            (left, right) => Self::node(left, right),\n        }\n    }\n\n    fn node(left: Self, right: Self) -> Self {\n        let (weight, len) = (left.len(), left.len() + right.len());\n        let height = left.height().max(right.height()) + 1;\n        match (left, right) {\n            // Dva kratka komada postaju jedan, da se tekst ne usitni.\n            (Tree::Leaf(mut a), Tree::Leaf(b)) if len <= MAX => {\n                a.push_str(&b);\n                Tree::Leaf(a)\n            }\n            (left, right) => Tree::Node(Box::new(Node {\n                left,\n                right,\n                weight,\n                len,\n                height,\n            })),\n        }\n    }\n\n    fn visit(&self, see: &mut impl FnMut(&str)) {\n        match self {\n            Tree::Leaf(piece) => see(piece),\n            Tree::Node(node) => {\n                node.left.visit(see);\n                node.right.visit(see);\n            }\n        }\n    }\n}\n",
  "string": "pub struct Text {\n    text: String,\n}\n\nimpl Text {\n    pub fn new(text: &str) -> Self {\n        Self {\n            text: text.to_string(),\n        }\n    }\n\n    pub fn char_at(&self, at: usize) -> Option<char> {\n        // Mesto je redni broj bajta, pa se do njega dolazi odmah.\n        self.text.get(at..)?.chars().next()\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        // Ceo ostatak prvo ide udesno, za dužinu novog teksta.\n        self.text.insert_str(at, text);\n    }\n\n    /// Vadi bajtove od `from` do `to` i vraća ih kao poseban tekst.\n    pub fn cut(&mut self, from: usize, to: usize) -> String {\n        // Isečak se prepiše napolje, a ostatak dođe na njegovo mesto.\n        self.text.drain(from..to).collect()\n    }\n\n    pub fn paste(&mut self, at: usize, piece: String) {\n        self.text.insert_str(at, &piece);\n    }\n\n    pub fn as_str(&self) -> &str {\n        &self.text\n    }\n\n    pub fn text(&self) -> String {\n        self.text.clone()\n    }\n}\n"
 },
 "bench": {
  "izmene": [
   {
    "n": 1000,
    "string": 36.997,
    "chunks": 83.027,
    "rope": 59.635,
    "gap": 19.776
   },
   {
    "n": 10000,
    "string": 158.314,
    "chunks": 116.796,
    "rope": 299.7,
    "gap": 91.699
   },
   {
    "n": 100000,
    "string": 1564.299,
    "chunks": 219.937,
    "rope": 489.182,
    "gap": 1191.678
   },
   {
    "n": 1000000,
    "string": 22322,
    "chunks": 1167.226,
    "rope": 616.922,
    "gap": 18955.396
   },
   {
    "n": 10000000,
    "string": 241817.477,
    "chunks": 20219.322,
    "rope": 788.055,
    "gap": 269577.124
   }
  ],
  "kucanje": [
   {
    "n": 1000,
    "string": 34.496,
    "chunks": 70.24,
    "rope": 52.927,
    "gap": 10.458
   },
   {
    "n": 10000,
    "string": 148.632,
    "chunks": 56.269,
    "rope": 139.072,
    "gap": 10.497
   },
   {
    "n": 100000,
    "string": 1544.856,
    "chunks": 150.875,
    "rope": 234.156,
    "gap": 10.498
   },
   {
    "n": 1000000,
    "string": 22579.457,
    "chunks": 777.3,
    "rope": 331.233,
    "gap": 10.399
   },
   {
    "n": 10000000,
    "string": 237525.359,
    "chunks": 17493.91,
    "rope": 484.253,
    "gap": 10.515
   }
  ],
  "premestanje": [
   {
    "n": 1000,
    "string": 728.673,
    "chunks": 349.206,
    "rope": 216.99
   },
   {
    "n": 10000,
    "string": 5708.496,
    "chunks": 571.64,
    "rope": 1244.047
   },
   {
    "n": 100000,
    "string": 58530.137,
    "chunks": 1265.061,
    "rope": 2050.26
   },
   {
    "n": 1000000,
    "string": 619505.562,
    "chunks": 7506.685,
    "rope": 3170.462
   },
   {
    "n": 10000000,
    "string": 6764287,
    "chunks": 137413.641,
    "rope": 4982.939
   }
  ],
  "znak": [
   {
    "n": 1000,
    "string": 3.487,
    "chunks": 5.223,
    "rope": 3.068
   },
   {
    "n": 10000,
    "string": 3.433,
    "chunks": 16.613,
    "rope": 18.899
   },
   {
    "n": 100000,
    "string": 3.766,
    "chunks": 53.422,
    "rope": 34.012
   },
   {
    "n": 1000000,
    "string": 4.355,
    "chunks": 294.744,
    "rope": 57.814
   },
   {
    "n": 10000000,
    "string": 4.469,
    "chunks": 5890.371,
    "rope": 159.2
   }
  ],
  "prolaz": [
   {
    "n": 1000,
    "string": 461.71,
    "chunks": 463.049,
    "rope": 461.299
   },
   {
    "n": 10000,
    "string": 4534.722,
    "chunks": 4624.44,
    "rope": 4668.703
   },
   {
    "n": 100000,
    "string": 45179.102,
    "chunks": 46273.32,
    "rope": 47085.188
   },
   {
    "n": 1000000,
    "string": 453514.031,
    "chunks": 461510.5,
    "rope": 477623.375
   },
   {
    "n": 10000000,
    "string": 4538903.5,
    "chunks": 4762419,
    "rope": 5365958
   }
  ],
  "memorija": [
   {
    "n": 1000,
    "string": 2,
    "chunks": 2.096,
    "rope": 2
   },
   {
    "n": 10000,
    "string": 2,
    "chunks": 1.647,
    "rope": 1.581
   },
   {
    "n": 100000,
    "string": 2,
    "chunks": 1.92,
    "rope": 1.64
   },
   {
    "n": 1000000,
    "string": 2,
    "chunks": 1.425,
    "rope": 1.576
   },
   {
    "n": 10000000,
    "string": 2,
    "chunks": 1.105,
    "rope": 1.153
   }
  ],
  "komadi": [
   {
    "n": 64,
    "izmene": 772.149,
    "prolaz": 667117.562,
    "memorija": 2.257
   },
   {
    "n": 256,
    "izmene": 660.195,
    "prolaz": 535455.688,
    "memorija": 1.481
   },
   {
    "n": 1024,
    "izmene": 611.413,
    "prolaz": 474489.438,
    "memorija": 1.576
   },
   {
    "n": 4096,
    "izmene": 700.033,
    "prolaz": 458895.938,
    "memorija": 1.691
   },
   {
    "n": 16384,
    "izmene": 1221.482,
    "prolaz": 455410.594,
    "memorija": 1.474
   }
  ]
 },
 "concepts": []
};
