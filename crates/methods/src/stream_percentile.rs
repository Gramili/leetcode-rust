//! Percentil toka koji nema kraja, uz stalnu memoriju: brojači u korpama
//! čije granice rastu za isti procenat.

/// Približni percentili pozitivnih vrednosti (trajanja, veličine, cene).
///
/// Greška je zadat deo same vrednosti, i to za svaki percentil podjednako.
/// Brojači sa više mašina ili iz više minuta smeju da se saberu.
#[derive(Debug, Clone, PartialEq)]
pub struct Percentiles {
    counts: Vec<u64>,
    low: f64,
    ratio: f64,
    step: f64,
    first: i32,
    total: u64,
    min: f64,
    max: f64,
}

impl Percentiles {
    /// `error` 0,01 znači: odgovor je najviše 1 % od tačnog. Greška važi
    /// od `low` do `high`; vrednosti van toga padaju u krajnje korpe.
    ///
    /// # Panics
    /// Kad `error` nije između 0 i 1, ili granice nisu 0 < low < high.
    pub fn new(error: f64, low: f64, high: f64) -> Self {
        assert!(error > 0.0 && error < 1.0, "greška je između 0 i 1");
        assert!(0.0 < low && low < high && high.is_finite(), "loše granice");
        let ratio = (1.0 + error) / (1.0 - error);
        let step = ratio.ln();
        let first = (low.ln() / step).ceil() as i32;
        let last = (high.ln() / step).ceil() as i32;
        Self {
            counts: vec![0; (last - first + 1) as usize],
            low,
            ratio,
            step,
            first,
            total: 0,
            min: f64::INFINITY,
            max: f64::NEG_INFINITY,
        }
    }

    /// NaN se preskače: nema mesto ni u jednoj korpi.
    pub fn add(&mut self, value: f64) {
        if value.is_nan() {
            return;
        }
        let steps = (value.max(self.low).ln() / self.step).ceil();
        let bin = (steps as i32).saturating_sub(self.first).max(0) as usize;
        let last = self.counts.len() - 1;
        self.counts[bin.min(last)] += 1;
        self.total += 1;
        self.min = self.min.min(value);
        self.max = self.max.max(value);
    }

    /// Najmanje merenje od kog bar `percent` odsto nije veće, približno.
    pub fn percentile(&self, percent: f64) -> Option<f64> {
        let rank = percent.clamp(0.0, 100.0) * self.total as f64 / 100.0;
        let rank = (rank.ceil() as u64).max(1);
        let mut seen = 0;
        let bin = self.counts.iter().position(|count| {
            seen += count;
            seen >= rank
        })?;
        // Sredina korpe, od koje su obe ivice jednako daleko u procentima.
        let edge = self.ratio.powi(bin as i32 + self.first);
        Some((edge * 2.0 / (1.0 + self.ratio)).clamp(self.min, self.max))
    }

    /// Brojači i krajnje vrednosti, za slanje drugom serveru ili čuvanje.
    pub fn parts(&self) -> (&[u64], f64, f64) {
        (&self.counts, self.min, self.max)
    }

    /// Obrnuto od `parts`, uz istu grešku i granice kao na onoj strani.
    /// `None` kad broj korpi ne odgovara.
    ///
    /// # Panics
    /// Kao `new`.
    pub fn from_parts(
        (error, low, high): (f64, f64, f64),
        (counts, min, max): (Vec<u64>, f64, f64),
    ) -> Option<Self> {
        let mut whole = Self::new(error, low, high);
        if counts.len() != whole.counts.len() {
            return None;
        }
        whole.total = counts.iter().sum();
        (whole.counts, whole.min, whole.max) = (counts, min, max);
        Some(whole)
    }

    /// Dodaje sve što je drugi video. `false`, bez izmene, kad im korpe
    /// nisu iste: brojevi iz različitih korpi se ne sabiraju.
    #[must_use]
    pub fn merge(&mut self, other: &Self) -> bool {
        let same = self.ratio == other.ratio
            && self.first == other.first
            && self.low == other.low
            && self.counts.len() == other.counts.len();
        if same {
            for (mine, theirs) in self.counts.iter_mut().zip(&other.counts) {
                *mine += theirs;
            }
            self.total += other.total;
            self.min = self.min.min(other.min);
            self.max = self.max.max(other.max);
        }
        same
    }

    pub fn len(&self) -> u64 {
        self.total
    }

    pub fn is_empty(&self) -> bool {
        self.total == 0
    }

    /// Najveća viđena vrednost, tačno.
    pub fn max(&self) -> Option<f64> {
        (self.total > 0).then_some(self.max)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn values(seed: u64, count: usize) -> Vec<f64> {
        let mut x = seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1;
        let mut next = || {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            (x >> 11) as f64 / (1u64 << 53) as f64
        };
        // Od 0,1 do 100.000, sa dugačkim repom.
        (0..count)
            .map(|_| 10f64.powf(next() * next() * 6.0 - 1.0))
            .collect()
    }

    #[test]
    fn error_stays_within_the_promise() {
        for seed in 1..60 {
            let mut all = values(seed, 1 + seed as usize * 17);
            let mut live = Percentiles::new(0.01, 0.1, 1e5);
            all.iter().for_each(|&v| live.add(v));
            all.sort_by(f64::total_cmp);
            for percent in [0.0, 1.0, 50.0, 90.0, 99.0, 99.9, 100.0] {
                let rank = (percent * all.len() as f64 / 100.0).ceil() as usize;
                let want = all[rank.max(1) - 1];
                let got = live.percentile(percent).unwrap();
                let off = (got - want).abs() / want;
                assert!(off <= 0.01 + 1e-9, "{percent}: {got}, a ne {want}");
            }
        }
    }

    #[test]
    fn merged_parts_equal_the_whole() {
        let all = values(7, 5_000);
        let mut whole = Percentiles::new(0.02, 0.1, 1e5);
        all.iter().for_each(|&v| whole.add(v));
        let mut sum = Percentiles::new(0.02, 0.1, 1e5);
        for part in all.chunks(700) {
            let mut one = Percentiles::new(0.02, 0.1, 1e5);
            part.iter().for_each(|&v| one.add(v));
            // Kao da je stigao sa drugog servera.
            let (counts, min, max) = one.parts();
            let sent = (counts.to_vec(), min, max);
            let one = Percentiles::from_parts((0.02, 0.1, 1e5), sent).unwrap();
            assert!(sum.merge(&one));
        }
        assert_eq!(sum, whole);
        let other = Percentiles::new(0.01, 0.1, 1e5);
        assert!(!sum.merge(&other));
        let sent = (other.parts().0.to_vec(), 1.0, 1.0);
        assert_eq!(Percentiles::from_parts((0.02, 0.1, 1e5), sent), None);
        assert_eq!(sum, whole);
    }

    #[test]
    fn edges() {
        let mut live = Percentiles::new(0.01, 1.0, 1000.0);
        assert_eq!(live.percentile(50.0), None);
        assert_eq!(live.max(), None);
        live.add(f64::NAN);
        assert!(live.is_empty());
        // Van granica: broji se, ali odgovor ostaje među viđenim.
        for value in [-5.0, 0.0, f64::INFINITY, 5e9] {
            live.add(value);
        }
        assert_eq!(live.len(), 4);
        assert!(live.percentile(100.0).unwrap() >= 990.0);
        assert!(live.percentile(1.0).unwrap() <= 1.01);
        let mut one = Percentiles::new(0.01, 1.0, 1000.0);
        one.add(42.0);
        assert_eq!(one.percentile(95.0), Some(42.0));
    }
}
