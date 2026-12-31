//! Sačuvaj sve, pa uredi: tačan percentil.
//! add O(1), percentile O(n log n) posle novih vrednosti, memorija O(n).

#[derive(Default)]
pub struct Sorted {
    values: Vec<f64>,
    /// Da li je `values` uređeno od poslednjeg dodavanja.
    ready: bool,
}

impl Sorted {
    pub fn add(&mut self, value: f64) {
        self.values.push(value);
        self.ready = false;
    }

    /// Percentil u hiljaditim delovima: 950 je p95.
    pub fn percentile(&mut self, permille: usize) -> Option<f64> {
        if !self.ready {
            // Uređuje se tek kad neko pita, i to jednom za sva pitanja.
            self.values.sort_by(f64::total_cmp);
            self.ready = true;
        }
        // Najmanja vrednost od koje bar toliki deo nije veći.
        let rank = (self.values.len() * permille).div_ceil(1000);
        self.values.get(rank.saturating_sub(1)).copied()
    }

    pub fn merge(&mut self, other: &Sorted) {
        // Drugi server mora da pošalje svaku svoju vrednost.
        self.values.extend_from_slice(&other.values);
        self.ready = false;
    }
}
