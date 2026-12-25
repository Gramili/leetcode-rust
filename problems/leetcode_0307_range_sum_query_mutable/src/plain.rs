//! Čuvaju se samo brojevi, a svaki zbir se sabira kad neko pita.
//! Izmena O(1), zbir O(n); memorija O(n).

pub struct NumArray {
    nums: Vec<i32>,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        NumArray { nums }
    }

    /// Mesto dobija novu vrednost; nijedan drugi podatak ne zavisi od njega.
    pub fn update(&mut self, index: i32, val: i32) {
        self.nums[index as usize] = val;
    }

    /// Zbir od left do right, a right pripada delu.
    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        self.nums[left as usize..=right as usize].iter().sum()
    }
}
