//! Svi dodati brojevi u Vec; find proba svaki par. add O(1), find O(n²).

pub struct TwoSum {
    numbers: Vec<i32>,
}

impl TwoSum {
    pub fn new() -> Self {
        TwoSum {
            numbers: Vec::new(),
        }
    }

    pub fn add(&mut self, number: i32) {
        self.numbers.push(number);
    }

    pub fn find(&self, value: i32) -> bool {
        let n = self.numbers.len();
        for i in 0..n {
            for j in i + 1..n {
                // Zbir dva broja iz [−10⁵, 10⁵] staje u i32.
                if self.numbers[i] + self.numbers[j] == value {
                    return true;
                }
            }
        }
        false
    }
}

impl Default for TwoSum {
    fn default() -> Self {
        Self::new()
    }
}
