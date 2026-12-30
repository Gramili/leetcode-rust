//! Uređen niz gotovih opsega; mesto za nov broj se nalazi polovljenjem.
//! add_num O(k), get_intervals O(k); memorija O(k), k je broj opsega.

#[derive(Default)]
pub struct SummaryRanges {
    // (početak, kraj), uređeni; između svaka dva fali bar jedan broj.
    ranges: Vec<(i32, i32)>,
}

impl SummaryRanges {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn add_num(&mut self, value: i32) {
        // Preskaču se svi koji se završe pre suseda value - 1.
        let at = self.ranges.partition_point(|r| r.1 < value - 1);
        match self.ranges.get(at).copied() {
            Some((start, end)) if start <= value => {
                if end >= value {
                    return; // broj je već u opsegu
                }
                // Kraj je tačno value - 1. Možda se dodiruje i sledeći.
                match self.ranges.get(at + 1).copied() {
                    Some((next, far)) if next == value + 1 => {
                        // Rupa od jednog broja je popunjena: dva u jedan.
                        self.ranges[at].1 = far;
                        self.ranges.remove(at + 1);
                    }
                    _ => self.ranges[at].1 = value,
                }
            }
            // Opseg počinje odmah iza broja: početak se pomera ulevo.
            Some((start, _)) if start == value + 1 => {
                self.ranges[at].0 = value;
            }
            // Nema suseda: nov opseg, a svi iza njega se pomere.
            _ => self.ranges.insert(at, (value, value)),
        }
    }

    pub fn get_intervals(&self) -> Vec<Vec<i32>> {
        self.ranges.iter().map(|r| vec![r.0, r.1]).collect()
    }
}
