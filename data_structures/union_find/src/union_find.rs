//! Union-Find: stabla roditelja, uz dva pravila koja ih drže plitkim.
//! Skoro O(1) po pozivu u proseku, O(log n) u najgorem.

pub struct UnionFind {
    /// Roditelj svakog elementa; koren je roditelj sam sebi.
    parent: Vec<usize>,
    /// Broj članova grupe; važi samo u polju korena.
    size: Vec<usize>,
}

impl UnionFind {
    pub fn new(n: usize) -> Self {
        Self {
            parent: (0..n).collect(),
            size: vec![1; n],
        }
    }

    /// Ko predstavlja grupu, uz skraćivanje pređenog puta.
    pub fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            // Drugo pravilo: element se preveže na dedu, i tamo se skače.
            self.parent[x] = self.parent[self.parent[x]];
            x = self.parent[x];
        }
        x
    }

    /// Spaja dve grupe; vraća `false` ako su već ista.
    pub fn union(&mut self, a: usize, b: usize) -> bool {
        let (mut big, mut small) = (self.find(a), self.find(b));
        if big == small {
            return false;
        }
        // Prvo pravilo: manja grupa ide pod veću, nikad obrnuto.
        if self.size[big] < self.size[small] {
            (big, small) = (small, big);
        }
        self.parent[small] = big;
        self.size[big] += self.size[small];
        true
    }

    pub fn same(&mut self, a: usize, b: usize) -> bool {
        self.find(a) == self.find(b)
    }

    /// Broj članova grupe u kojoj je x.
    pub fn size_of(&mut self, x: usize) -> usize {
        let root = self.find(x);
        self.size[root]
    }
}
