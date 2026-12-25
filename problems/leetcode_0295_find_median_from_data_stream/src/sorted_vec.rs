//! Niz je stalno uređen: novi broj se ubaci na svoje mesto.
//! add_num O(n), find_median O(1); memorija O(n).

#[derive(Default)]
pub struct MedianFinder {
    // Uvek od najmanjeg ka najvećem.
    sorted: Vec<i32>,
}

impl MedianFinder {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, num: i32) {
        // Mesto se nađe polovljenjem: ispred su svi manji od num.
        let place = self.sorted.partition_point(|&x| x < num);
        // Sve od tog mesta do kraja se pomeri za jedno udesno.
        self.sorted.insert(place, num);
    }

    pub fn find_median(&self) -> f64 {
        let n = self.sorted.len();
        // Kad je n neparan, oba mesta su isto, pa je prosek taj broj.
        let lower = self.sorted[(n - 1) / 2];
        let upper = self.sorted[n / 2];
        f64::from(lower + upper) / 2.0
    }
}
