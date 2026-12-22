//! HashMap broj → koliko puta je dodat. add O(1), find prolazi kroz
//! različite brojeve i za svaki traži dopunu: O(n).
use std::collections::HashMap;

pub struct TwoSum {
    counts: HashMap<i32, u32>,
}

impl TwoSum {
    pub fn new() -> Self {
        TwoSum {
            counts: HashMap::new(),
        }
    }

    pub fn add(&mut self, number: i32) {
        *self.counts.entry(number).or_insert(0) += 1;
    }

    pub fn find(&self, value: i32) -> bool {
        for (&x, &count) in &self.counts {
            // value − x u i64: za value = i32::MAX i x < 0 i32 bi se prelio.
            let need = i64::from(value) - i64::from(x);
            // Dopuna van opsega i32 sigurno nije dodata.
            let Ok(need) = i32::try_from(need) else {
                continue;
            };
            let found = if need == x {
                // Isti broj: mora biti dodat bar dvaput.
                count >= 2
            } else {
                self.counts.contains_key(&need)
            };
            if found {
                return true;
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
