//! Uzorak stalne veličine (Algoritam R): percentil se čita iz uzorka.
//! add O(1), percentile O(k log k), memorija O(k); k je veličina uzorka.

pub struct Sample {
    kept: Vec<f64>,
    size: usize,
    seen: u64,
    /// Stanje generatora slučajnih brojeva.
    seed: u64,
}

impl Sample {
    pub fn new(size: usize, seed: u64) -> Self {
        Self {
            kept: Vec::with_capacity(size),
            size,
            seen: 0,
            // Xorshift iz nule nikad ne bi izašao.
            seed: seed.max(1),
        }
    }

    pub fn add(&mut self, value: f64) {
        self.seen += 1;
        if self.kept.len() < self.size {
            self.kept.push(value);
            return;
        }
        // Nova ostaje sa šansom k / seen, i tada zameni jednu staru.
        let at = self.random() % self.seen;
        if at < self.size as u64 {
            self.kept[at as usize] = value;
        }
    }

    /// Percentil u hiljaditim delovima: 950 je p95.
    pub fn percentile(&self, permille: usize) -> Option<f64> {
        // Kopija, jer mesto u uzorku mora da ostane slučajno.
        let mut values = self.kept.clone();
        values.sort_by(f64::total_cmp);
        let rank = (values.len() * permille).div_ceil(1000);
        values.get(rank.saturating_sub(1)).copied()
    }

    fn random(&mut self) -> u64 {
        self.seed ^= self.seed << 13;
        self.seed ^= self.seed >> 7;
        self.seed ^= self.seed << 17;
        self.seed >> 11
    }
}
