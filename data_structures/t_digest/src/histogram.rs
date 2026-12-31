//! Histogram sa korpama iste širine: pamti se samo koliko ih je u kojoj.
//! add O(1), percentile O(k), memorija O(k); k je broj korpi.

pub struct Histogram {
    /// Poslednja korpa hvata sve od gornje granice naviše.
    counts: Vec<u64>,
    width: f64,
    total: u64,
}

impl Histogram {
    /// `bins` korpi po `width`, od nule, i još jedna za sve preko toga.
    pub fn new(width: f64, bins: usize) -> Self {
        assert!(width > 0.0);
        Self {
            counts: vec![0; bins + 1],
            width,
            total: 0,
        }
    }

    pub fn add(&mut self, value: f64) {
        // Pretvaranje u usize negativne vrednosti svodi na nulu.
        let bin = (value / self.width) as usize;
        let last = self.counts.len() - 1;
        self.counts[bin.min(last)] += 1;
        self.total += 1;
    }

    /// Percentil u hiljaditim delovima: 950 je p95.
    pub fn percentile(&self, permille: u64) -> Option<f64> {
        let rank = (self.total * permille).div_ceil(1000).max(1);
        let mut seen = 0;
        // Ide se redom po korpama dok se ne nabroji dovoljno njih.
        let bin = self.counts.iter().position(|count| {
            seen += count;
            seen >= rank
        })?;
        if bin == self.counts.len() - 1 {
            // Zna se samo da je bar tolika.
            return Some(bin as f64 * self.width);
        }
        // Sredina korpe: greška je najviše pola širine.
        Some((bin as f64 + 0.5) * self.width)
    }

    pub fn merge(&mut self, other: &Histogram) {
        assert_eq!(self.width, other.width);
        assert_eq!(self.counts.len(), other.counts.len());
        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {
            *mine += theirs;
        }
        self.total += other.total;
    }
}
