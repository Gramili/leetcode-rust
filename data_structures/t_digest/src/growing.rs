//! Histogram sa korpama koje rastu: svaka je šira od prethodne za isti
//! procenat, pa je i greška procenat vrednosti, isti za sve percentile.
//! add O(1), percentile O(k), memorija O(k); k je broj korpi.

pub struct Growing {
    counts: Vec<u64>,
    /// Najmanja vrednost koja se razlikuje od nule.
    low: f64,
    /// Redni broj prve korpe; korpa i pokriva (ratio^(i-1), ratio^i].
    first: i32,
    ratio: f64,
    /// Prirodni logaritam od `ratio`, izračunat jednom.
    step: f64,
    total: u64,
}

impl Growing {
    /// Greška je najviše `error` (0.01 je 1 %) za vrednosti od `low` do
    /// `high`; manje idu u prvu korpu, a veće u poslednju.
    pub fn new(error: f64, low: f64, high: f64) -> Self {
        assert!(0.0 < error && error < 1.0 && 0.0 < low && low < high);
        let ratio = (1.0 + error) / (1.0 - error);
        let step = ratio.ln();
        let first = (low.ln() / step).ceil() as i32;
        let last = (high.ln() / step).ceil() as i32;
        Self {
            counts: vec![0; (last - first + 1) as usize],
            low,
            first,
            ratio,
            step,
            total: 0,
        }
    }

    pub fn add(&mut self, value: f64) {
        // Koliko puta treba pomnožiti sa ratio da se stigne do vrednosti.
        let steps = value.max(self.low).ln() / self.step;
        let bin = (steps.ceil() as i32).saturating_sub(self.first);
        let last = self.counts.len() - 1;
        self.counts[(bin.max(0) as usize).min(last)] += 1;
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
        let high = self.ratio.powi(bin as i32 + self.first);
        // Od ove tačke su obe ivice korpe udaljene za isti procenat.
        Some(high * 2.0 / (1.0 + self.ratio))
    }

    pub fn merge(&mut self, other: &Growing) {
        // Korpe moraju da znače isto na svim serverima.
        assert_eq!(self.ratio, other.ratio);
        assert_eq!(self.first, other.first);
        assert_eq!(self.counts.len(), other.counts.len());
        for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {
            *mine += theirs;
        }
        self.total += other.total;
    }
}
