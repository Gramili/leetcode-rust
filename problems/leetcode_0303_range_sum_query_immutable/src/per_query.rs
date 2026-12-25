//! Svako pitanje sabira svoj deo niza, ispočetka.
//! Priprema O(1), pitanje O(n); dodatna memorija O(1).

pub struct NumArray {
    // Niz kakav je stigao, bez ikakve pripreme.
    nums: Vec<i32>,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        // Niz se samo preuzme; brojevi se ne kopiraju.
        NumArray { nums }
    }

    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        // Oba kraja su uključena, zato ..= umesto ..
        let part = &self.nums[left as usize..=right as usize];
        part.iter().sum()
    }
}
