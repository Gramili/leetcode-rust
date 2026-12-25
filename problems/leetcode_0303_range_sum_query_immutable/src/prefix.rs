//! Zbirovi od početka; svaki deo je razlika dva od njih.
//! Priprema O(n), pitanje O(1); memorija O(n).

pub struct NumArray {
    // sums[k] je zbir prvih k brojeva, pa ih ima n + 1.
    sums: Vec<i32>,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        let mut sums = Vec::with_capacity(nums.len() + 1);
        let mut sum = 0;
        // Zbir nula brojeva. Zbog njega left = 0 nije poseban slučaj.
        sums.push(0);
        for x in nums {
            sum += x;
            sums.push(sum);
        }
        NumArray { sums }
    }

    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        // Sve do kraja dela, zajedno sa mestom right...
        let through = self.sums[right as usize + 1];
        // ...bez onoga što stoji ispred mesta left.
        let before = self.sums[left as usize];
        through - before
    }
}
