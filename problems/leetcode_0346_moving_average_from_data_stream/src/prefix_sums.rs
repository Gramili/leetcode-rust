//! Prefiksni zbirovi: zbir prozora je razlika dva zbira od početka.
//! Jedan poziv je O(1), a memorija O(n).

pub struct MovingAverage {
    // Širina prozora, k.
    size: usize,
    // sums[i] je zbir prvih i brojeva; sums[0] je zbir ničega.
    sums: Vec<i64>,
}

impl MovingAverage {
    pub fn new(size: i32) -> Self {
        MovingAverage {
            size: size as usize,
            // Nula na početku, da i prvi prozor ima šta da oduzme.
            sums: vec![0],
        }
    }

    pub fn next(&mut self, val: i32) -> f64 {
        // Koliko je brojeva stiglo pre ovog.
        let before = self.sums.len() - 1;
        let total = self.sums[before] + i64::from(val);
        self.sums.push(total);
        // Prozor čine brojevi od start do kraja.
        let start = (before + 1).saturating_sub(self.size);
        let count = before + 1 - start;
        (total - self.sums[start]) as f64 / count as f64
    }
}
