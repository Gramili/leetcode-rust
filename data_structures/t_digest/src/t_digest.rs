//! T-digest: tok sažet u grupe (prosek, broj), sitne na krajevima, a krupne
//! u sredini. add O(log δ) u proseku, percentile O(δ), memorija O(δ).

use std::f64::consts::PI;

pub struct TDigest {
    /// Par (prosek, broj vrednosti), uređeno po proseku.
    groups: Vec<(f64, f64)>,
    /// Nove vrednosti koje još nisu raspoređene po grupama.
    fresh: Vec<f64>,
    /// Koliko novih se čeka pre raspoređivanja.
    batch: usize,
    /// Finoća: grupa ima najviše δ + 1.
    delta: f64,
    count: f64,
    min: f64,
    max: f64,
}

impl TDigest {
    pub fn new(delta: u32, batch: usize) -> Self {
        assert!(delta >= 4 && batch > 0);
        Self {
            // Mesto i za grupe i za nove dok se raspoređuju.
            groups: Vec::with_capacity(delta as usize + 1 + batch),
            fresh: Vec::with_capacity(batch),
            batch,
            delta: f64::from(delta),
            count: 0.0,
            min: f64::INFINITY,
            max: f64::NEG_INFINITY,
        }
    }

    pub fn add(&mut self, value: f64) {
        // NaN bi pokvario prosek grupe, i to se kasnije ne bi videlo.
        assert!(value.is_finite());
        self.count += 1.0;
        self.min = self.min.min(value);
        self.max = self.max.max(value);
        self.fresh.push(value);
        if self.fresh.len() == self.batch {
            self.settle();
        }
    }

    /// Dokle sme grupa koja počinje na udelu `from`: jedan korak po luku
    /// polukruga, koji uz krajeve pređe mnogo manji deo prečnika.
    fn limit(&self, from: f64) -> f64 {
        let step = 2.0 * PI / self.delta;
        let angle = (2.0 * from - 1.0).clamp(-1.0, 1.0).asin();
        ((angle + step).min(PI / 2.0).sin() + 1.0) / 2.0
    }

    fn settle(&mut self) {
        if !self.fresh.is_empty() {
            self.arrange();
        }
    }

    /// Rasporedi nove vrednosti: uredi sve, pa spajaj susede dok smeju.
    fn arrange(&mut self) {
        let new = self.fresh.drain(..).map(|value| (value, 1.0));
        self.groups.extend(new);
        self.groups.sort_by(|a, b| a.0.total_cmp(&b.0));
        // Koliko je vrednosti u već završenim grupama.
        let mut before = 0.0;
        let mut most = self.limit(0.0) * self.count;
        // Mesto grupe koja se upravo puni; piše se preko pročitanih.
        let mut at = 0;
        for i in 1..self.groups.len() {
            let (mean, size) = self.groups[i];
            let open = &mut self.groups[at];
            let together = open.1 + size;
            if before + together <= most {
                // Staje: prosek se pomeri srazmerno veličini.
                open.0 += (mean - open.0) * size / together;
                open.1 = together;
                continue;
            }
            // Ne staje: grupa je gotova, a sledeća kreće iza nje.
            before += open.1;
            most = self.limit(before / self.count) * self.count;
            at += 1;
            self.groups[at] = (mean, size);
        }
        self.groups.truncate(at + 1);
    }

    /// Percentil u hiljaditim delovima: 950 je p95.
    pub fn percentile(&mut self, permille: u32) -> Option<f64> {
        self.settle();
        if self.groups.is_empty() {
            return None;
        }
        let part = self.count * f64::from(permille) / 1000.0;
        // Sredina traženog mesta: prvo je na 0,5, a poslednje na n - 0,5.
        let place = part.ceil().max(1.0) - 0.5;
        let (mut left, mut before) = ((0.5, self.min), 0.0);
        for &(mean, size) in &self.groups {
            // Prosek grupe stoji na sredini njenih mesta.
            let right = (before + size / 2.0, mean);
            if place <= right.0 {
                return Some(Self::between(left, right, place));
            }
            left = right;
            before += size;
        }
        let end = (self.count - 0.5, self.max);
        Some(Self::between(left, end, place))
    }

    /// Prava linija između dve poznate tačke (mesto, vrednost).
    fn between(left: (f64, f64), right: (f64, f64), place: f64) -> f64 {
        if right.0 <= left.0 {
            return right.1;
        }
        let part = (place - left.0) / (right.0 - left.0);
        left.1 + (right.1 - left.1) * part
    }

    /// Spoji sažetak sa drugog servera; njegove vrednosti ne trebaju.
    pub fn merge(&mut self, other: &TDigest) {
        self.fresh.extend_from_slice(&other.fresh);
        self.groups.extend_from_slice(&other.groups);
        self.count += other.count;
        self.min = self.min.min(other.min);
        self.max = self.max.max(other.max);
        // Isti postupak kao za nove, samo što stižu cele grupe.
        self.arrange();
    }

    /// Grupe kao (prosek, broj), za prikaz i proveru.
    pub fn groups(&mut self) -> &[(f64, f64)] {
        self.settle();
        &self.groups
    }
}
