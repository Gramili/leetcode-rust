//! Grupe preko roditelja: svaka grupa je stablo, a koren je predstavnik.
//! Spajanje je jedan upis, ali do korena može da bude O(n) koraka.

pub struct Groups {
    /// Roditelj svakog elementa; koren je roditelj sam sebi.
    parent: Vec<usize>,
}

impl Groups {
    /// Na početku je svaki element koren svog stabla.
    pub fn new(n: usize) -> Self {
        Self {
            parent: (0..n).collect(),
        }
    }

    /// Ko predstavlja grupu: penje se dok ne stigne do korena.
    pub fn find(&mut self, mut x: usize) -> usize {
        while self.parent[x] != x {
            x = self.parent[x];
        }
        x
    }

    /// Spaja dve grupe; vraća `false` ako su već ista.
    pub fn union(&mut self, a: usize, b: usize) -> bool {
        let (a, b) = (self.find(a), self.find(b));
        if a == b {
            return false;
        }
        // Jedan upis, i svi ispod prvog korena su promenili grupu.
        self.parent[a] = b;
        true
    }

    pub fn same(&mut self, a: usize, b: usize) -> bool {
        self.find(a) == self.find(b)
    }
}
