//! Uređena mapa od početka opsega ka njegovom kraju.
//! add_num O(log k), get_intervals O(k); memorija O(k), k je broj opsega.

use std::collections::BTreeMap;

#[derive(Default)]
pub struct SummaryRanges {
    // početak -> kraj; između svaka dva opsega fali bar jedan broj.
    ranges: BTreeMap<i32, i32>,
}

impl SummaryRanges {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, value: i32) {
        // Poslednji opseg koji počinje na broju ili pre njega.
        let mut start = value;
        if let Some((&s, &end)) = self.ranges.range(..=value).next_back() {
            if end >= value {
                return; // broj je već u opsegu
            }
            if end == value - 1 {
                start = s; // nadovezuje se na levog suseda
            }
        }
        // Desni sused može da počne samo na value + 1. Ako postoji,
        // briše se, a njegov kraj postaje kraj zajedničkog opsega.
        let end = self.ranges.remove(&(value + 1)).unwrap_or(value);
        // Nov ključ, ili nov kraj za levog suseda.
        self.ranges.insert(start, end);
    }

    pub fn get_intervals(&self) -> Vec<Vec<i32>> {
        self.ranges.iter().map(|(&s, &e)| vec![s, e]).collect()
    }
}
