//! Vec se drži uređenim: add umeće na pravo mesto, find steže sa oba
//! kraja. add O(n), find O(n).

pub struct TwoSum {
    sorted: Vec<i32>,
}

impl TwoSum {
    pub fn new() -> Self {
        TwoSum { sorted: Vec::new() }
    }

    pub fn add(&mut self, number: i32) {
        // Prvo mesto sa većim brojem: tu broj ulazi, a niz ostaje uređen.
        let at = self.sorted.partition_point(|&x| x <= number);
        // Umetanje pomera sve desno od mesta, jednim kopiranjem.
        self.sorted.insert(at, number);
    }

    pub fn find(&self, value: i32) -> bool {
        if self.sorted.len() < 2 {
            return false;
        }
        let (mut l, mut r) = (0, self.sorted.len() - 1);
        while l < r {
            let sum = self.sorted[l] + self.sorted[r];
            if sum == value {
                return true;
            }
            // Premalo: levi ne stiže ni sa najvećim. Previše: obrnuto.
            if sum < value {
                l += 1;
            } else {
                r -= 1;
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
