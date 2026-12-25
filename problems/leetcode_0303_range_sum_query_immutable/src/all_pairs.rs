//! Odgovor na svako moguće pitanje, izračunat unapred.
//! Priprema O(n²), pitanje O(1); memorija O(n²).

pub struct NumArray {
    // Redovi tabele jedan za drugim: prvo svi delovi koji počinju na
    // mestu 0, pa svi koji počinju na mestu 1, i tako redom.
    answers: Vec<i32>,
    n: usize,
}

impl NumArray {
    pub fn new(nums: Vec<i32>) -> Self {
        let n = nums.len();
        let mut answers = Vec::with_capacity(n * (n + 1) / 2);
        for left in 0..n {
            let mut sum = 0;
            for x in &nums[left..] {
                // Duži deo je prethodni i još jedan broj.
                sum += x;
                answers.push(sum);
            }
        }
        NumArray { answers, n }
    }

    pub fn sum_range(&self, left: i32, right: i32) -> i32 {
        let (left, right) = (left as usize, right as usize);
        // Redovi iznad imaju n, n - 1, n - 2... polja: zbir uzastopnih.
        let row = left * (2 * self.n + 1 - left) / 2;
        self.answers[row + (right - left)]
    }
}
