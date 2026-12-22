//! Segment tree bez odlaganja: pitanje spoji nekoliko gotovih delova, ali
//! izmena opsega siđe do svakog elementa.
//! Izmena O(n), pitanje O(log n).

/// Šta se zna o jednom delu niza.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Part {
    pub sum: i64,
    pub min: i64,
    pub max: i64,
}

impl Part {
    /// Deo bez elemenata: spajanje sa njim ne menja ništa.
    pub const EMPTY: Self = Self {
        sum: 0,
        min: i64::MAX,
        max: i64::MIN,
    };

    fn one(item: i64) -> Self {
        Self {
            sum: item,
            min: item,
            max: item,
        }
    }

    /// Dva susedna dela postaju jedan. Oduzimanje nigde ne treba.
    fn join(self, right: Self) -> Self {
        Self {
            sum: self.sum + right.sum,
            min: self.min.min(right.min),
            max: self.max.max(right.max),
        }
    }
}

/// Opseg od prvog mesta do drugog, bez drugog.
type Span = (usize, usize);

/// Deo `lo..hi` je u čvoru `at`. Leva polovina je odmah iza njega, a desna
/// iza cele leve, koja sa m elemenata zauzima 2m - 1 mesta.
fn halves(at: usize, lo: usize, hi: usize) -> (usize, usize, usize) {
    let mid = lo + (hi - lo) / 2;
    (mid, at + 1, at + 2 * (mid - lo))
}

pub struct EagerTree {
    nodes: Vec<Part>,
    len: usize,
}

impl EagerTree {
    pub fn new(items: &[i64]) -> Self {
        let len = items.len();
        let mut tree = Self {
            nodes: vec![Part::EMPTY; (2 * len).saturating_sub(1)],
            len,
        };
        if len > 0 {
            tree.build(0, (0, len), items);
        }
        tree
    }

    fn build(&mut self, at: usize, (lo, hi): Span, items: &[i64]) -> Part {
        let part = if hi - lo == 1 {
            Part::one(items[lo])
        } else {
            let (mid, left, right) = halves(at, lo, hi);
            let first = self.build(left, (lo, mid), items);
            first.join(self.build(right, (mid, hi), items))
        };
        self.nodes[at] = part;
        part
    }

    /// Dodaje `delta` svakom elementu od `from` do `to`, bez `to`.
    pub fn change(&mut self, from: usize, to: usize, delta: i64) {
        assert!(from <= to && to <= self.len, "opseg van niza");
        if from < to {
            self.add(0, (0, self.len), (from, to), delta);
        }
    }

    fn add(&mut self, at: usize, (lo, hi): Span, goal: Span, delta: i64) {
        let (from, to) = goal;
        if hi - lo == 1 {
            // Ovde se stiže za svaki element opsega posebno.
            self.nodes[at] = Part::one(self.nodes[at].sum + delta);
            return;
        }
        let (mid, left, right) = halves(at, lo, hi);
        if from < mid {
            self.add(left, (lo, mid), goal, delta);
        }
        if to > mid {
            self.add(right, (mid, hi), goal, delta);
        }
        // Deca su tačna, pa se roditelj ponovo sastavi od njih.
        self.nodes[at] = self.nodes[left].join(self.nodes[right]);
    }

    /// Zbir, najmanji i najveći od `from` do `to`, bez `to`.
    pub fn query(&self, from: usize, to: usize) -> Part {
        assert!(from <= to && to <= self.len, "opseg van niza");
        if from == to {
            return Part::EMPTY;
        }
        self.ask(0, (0, self.len), (from, to))
    }

    fn ask(&self, at: usize, (lo, hi): Span, goal: Span) -> Part {
        let (from, to) = goal;
        if from <= lo && hi <= to {
            // Ceo deo je tražen, a odgovor za njega već piše.
            return self.nodes[at];
        }
        let (mid, left, right) = halves(at, lo, hi);
        let mut found = Part::EMPTY;
        if from < mid {
            found = found.join(self.ask(left, (lo, mid), goal));
        }
        if to > mid {
            found = found.join(self.ask(right, (mid, hi), goal));
        }
        found
    }
}
