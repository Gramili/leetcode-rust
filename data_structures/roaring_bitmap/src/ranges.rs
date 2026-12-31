//! Spisak opsega: uzastopni brojevi su jedan zapis, prvi i poslednji.
//! Presek O(broj opsega), pitanje O(log), memorija 8 bajtova po opsegu.

pub struct Set {
    /// Prvi i poslednji, oba uključena. Uređeni, i nikad se ne dodiruju.
    ranges: Vec<(u32, u32)>,
}

impl Set {
    /// Brojevi moraju da budu uređeni, bez ponavljanja.
    pub fn from_sorted(values: &[u32]) -> Self {
        // Gde razlika suseda nije jedan, tu počinje nov opseg.
        let runs = values.chunk_by(|a, b| a + 1 == *b);
        let ends = runs.map(|run| (run[0], run[run.len() - 1]));
        let mut ranges: Vec<(u32, u32)> = ends.collect();
        // Koliko će ih biti nije se znalo, pa se višak mesta vraća.
        ranges.shrink_to_fit();
        Self { ranges }
    }

    /// Mesto prvog opsega koji se ne završava pre broja.
    fn find(&self, value: u32) -> usize {
        self.ranges.partition_point(|range| range.1 < value)
    }

    /// `true` ako je broj nov.
    pub fn insert(&mut self, value: u32) -> bool {
        if self.contains(value) {
            return false;
        }
        let at = self.find(value);
        let (mut from, mut to) = (at, at);
        let mut whole = (value, value);
        // Sused koji se završava tik ispred ulazi u isti opseg.
        if at > 0 && self.ranges[at - 1].1 + 1 == value {
            from -= 1;
            whole.0 = self.ranges[from].0;
        }
        // A tako i onaj koji počinje tik iza.
        let next = self.ranges.get(at);
        if let Some(next) = next.filter(|next| next.0 - 1 == value) {
            to += 1;
            whole.1 = next.1;
        }
        self.ranges.splice(from..to, [whole]);
        true
    }

    pub fn contains(&self, value: u32) -> bool {
        let range = self.ranges.get(self.find(value));
        range.is_some_and(|range| range.0 <= value)
    }

    pub fn intersect(&self, other: &Set) -> Set {
        let (a, b) = (&self.ranges, &other.ranges);
        let (mut i, mut j, mut ranges) = (0, 0, Vec::new());
        while i < a.len() && j < b.len() {
            let first = a[i].0.max(b[j].0);
            let last = a[i].1.min(b[j].1);
            if first <= last {
                ranges.push((first, last));
            }
            // Dalje ide onaj čiji se opseg ranije završava.
            if a[i].1 < b[j].1 {
                i += 1;
            } else {
                j += 1;
            }
        }
        Set { ranges }
    }

    pub fn values(&self) -> Vec<u32> {
        self.ranges.iter().flat_map(|&(a, b)| a..=b).collect()
    }

    /// Bajtova za same podatke.
    pub fn bytes(&self) -> usize {
        self.ranges.len() * 8
    }
}
