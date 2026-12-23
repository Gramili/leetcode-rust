//! Interval tree: uravnoteženo stablo po početku, a svaki čvor pamti
//! najveći kraj u svom podstablu.
//! Dodavanje O(log n), pitanje O(min(n, k · log n)) za k pogodaka.

/// Termin je (početak, kraj), a kraj mu ne pripada.
type Term = (u32, u32);

struct Node {
    term: Term,
    /// Najveći kraj u podstablu, računajući i ovaj čvor.
    last: u32,
    height: u32,
    /// Levo i desno dete; nula znači da deteta nema.
    kids: [usize; 2],
}

pub struct Terms {
    /// Čvor 0 je prazan i stoji umesto svakog deteta kog nema.
    nodes: Vec<Node>,
    root: usize,
}

impl Default for Terms {
    fn default() -> Self {
        let none = Node {
            term: (0, 0),
            last: 0,
            height: 0,
            kids: [0, 0],
        };
        Self {
            nodes: vec![none],
            root: 0,
        }
    }
}

impl Terms {
    pub fn add(&mut self, term: Term) {
        self.nodes.push(Node {
            term,
            last: term.1,
            height: 1,
            kids: [0, 0],
        });
        self.root = self.hang(self.root, self.nodes.len() - 1);
    }

    /// Spušta čvor `new` u podstablo `at` i vraća njegov nov koren.
    fn hang(&mut self, at: usize, new: usize) -> usize {
        if at == 0 {
            return new;
        }
        // Po početku, a kad je početak isti, po kraju.
        let later = self.nodes[new].term >= self.nodes[at].term;
        let side = usize::from(later);
        let kid = self.hang(self.nodes[at].kids[side], new);
        self.nodes[at].kids[side] = kid;
        // Na povratku se računa iznova samo ono što je na putu.
        self.refresh(at);
        self.balance(at)
    }

    /// Visina i najveći kraj, samo iz čvora i njegova dva deteta.
    fn refresh(&mut self, at: usize) {
        let [left, right] = self.nodes[at].kids.map(|kid| &self.nodes[kid]);
        let height = 1 + left.height.max(right.height);
        let last = self.nodes[at].term.1.max(left.last).max(right.last);
        self.nodes[at].height = height;
        self.nodes[at].last = last;
    }

    /// Visine dece smeju da se razlikuju najviše za jedan.
    fn balance(&mut self, at: usize) -> usize {
        for side in [0, 1] {
            let high = self.nodes[at].kids[side];
            let other = self.nodes[at].kids[1 - side];
            if self.nodes[high].height <= self.nodes[other].height + 1 {
                continue;
            }
            // Višak je na unutrašnjoj strani: prvo ga prebaci na spoljnu.
            let tall = |kid: usize| self.nodes[kid].height;
            let kids = self.nodes[high].kids.map(tall);
            if kids[1 - side] > kids[side] {
                self.nodes[at].kids[side] = self.rotate(high, 1 - side);
            }
            return self.rotate(at, side);
        }
        at
    }

    /// Dete na strani `side` prelazi na mesto čvora `at` i vraća se.
    fn rotate(&mut self, at: usize, side: usize) -> usize {
        let up = self.nodes[at].kids[side];
        // Srednje podstablo menja roditelja, a redosled ostaje isti.
        self.nodes[at].kids[side] = self.nodes[up].kids[1 - side];
        self.nodes[up].kids[1 - side] = at;
        // Prvo onaj koji je sada niže, jer se gornji računa iz njega.
        self.refresh(at);
        self.refresh(up);
        up
    }

    /// Svi termini koji se preklapaju sa delom od `from` do `to`, po
    /// početku.
    pub fn overlapping(&self, from: u32, to: u32) -> Vec<Term> {
        let mut found = Vec::new();
        self.collect(self.root, from, to, &mut found);
        found
    }

    fn collect(&self, at: usize, from: u32, to: u32, out: &mut Vec<Term>) {
        let node = &self.nodes[at];
        // Niko ovde ne traje do početka pitanja. Važi i za prazan čvor.
        if node.last <= from {
            return;
        }
        self.collect(node.kids[0], from, to, out);
        // Ovaj počinje prekasno, a svi desno od njega još kasnije.
        if node.term.0 >= to {
            return;
        }
        if node.term.1 > from {
            out.push(node.term);
        }
        self.collect(node.kids[1], from, to, out);
    }
}
