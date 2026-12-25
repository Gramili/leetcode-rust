//! Zbirovi od početka do svakog mesta: pitanje je jedno oduzimanje.
//! Izmena O(n), zbir O(1); memorija O(n).

pub struct NumArray {
    // sums[k] je zbir prvih k brojeva, pa je sums[0] nula.
    sums: Vec<i32>,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        let mut sums = Vec::with_capacity(nums.len() + 1);
        let mut total = 0;
        sums.push(total);
        for x in nums {
            total += x;
            sums.push(total);
        }
        NumArray { sums }
    }

    pub fn update(&mut self, index: i32, val: i32) {
        let at = index as usize;
        // Stara vrednost se ne čuva, ali se vidi iz dva susedna zbira.
        let delta = val - (self.sums[at + 1] - self.sums[at]);
        // Broj ulazi u svaki duži zbir, pa se svi menjaju za isto.
        for sum in &mut self.sums[at + 1..] {
            *sum += delta;
        }
    }

    /// Zbir od left do right, a right pripada delu.
    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        self.sums[right as usize + 1] - self.sums[left as usize]
    }
}
