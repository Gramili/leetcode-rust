//! Pamti sve brojeve, i za svaki poziv saberi poslednjih size ispočetka.
//! Jedan poziv je O(k), a memorija O(n).

pub struct MovingAverage {
    // Širina prozora, k.
    size: usize,
    // Svi brojevi od početka toka, pa i oni koji više nikad neće trebati.
    values: Vec<i32>,
}

impl MovingAverage {
    pub fn new(size: i32) -> Self {
        MovingAverage {
            size: size as usize,
            values: Vec::new(),
        }
    }

    pub fn next(&mut self, val: i32) -> f64 {
        self.values.push(val);
        // Dok brojeva nema dovoljno, razlika bi bila negativna. Tada
        // prozor počinje od nule i obuhvata sve što je stiglo.
        let start = self.values.len().saturating_sub(self.size);
        let window = &self.values[start..];
        let sum: i64 = window.iter().map(|&x| i64::from(x)).sum();
        // Deli se onim koliko brojeva stvarno ima, a ne širinom.
        sum as f64 / window.len() as f64
    }
}
