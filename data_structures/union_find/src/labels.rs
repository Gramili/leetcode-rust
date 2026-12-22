//! Grupe preko oznaka: svaki element pamti ime svoje grupe.
//! Pitanje O(1), spajanje O(n).

pub struct Groups {
    /// Oznaka grupe za svaki element; isti broj znači istu grupu.
    label: Vec<usize>,
}

impl Groups {
    /// Na početku je svaki element sam, i grupa nosi njegov broj.
    pub fn new(n: usize) -> Self {
        Self {
            label: (0..n).collect(),
        }
    }

    /// Ko predstavlja grupu: odgovor je već zapisan.
    pub fn find(&mut self, x: usize) -> usize {
        self.label[x]
    }

    /// Spaja dve grupe; vraća `false` ako su već ista.
    pub fn union(&mut self, a: usize, b: usize) -> bool {
        let (old, new) = (self.label[a], self.label[b]);
        if old == new {
            return false;
        }
        // Ne zna se ko sve nosi staru oznaku, pa se prolazi ceo niz.
        for label in &mut self.label {
            if *label == old {
                *label = new;
            }
        }
        true
    }

    pub fn same(&mut self, a: usize, b: usize) -> bool {
        self.find(a) == self.find(b)
    }
}
