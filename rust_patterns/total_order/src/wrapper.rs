use std::cmp::Ordering;
use std::collections::BTreeMap;

/// Decimalan broj sa potpunim poretkom, za ključ i za gomilu.
#[derive(Debug, Clone, Copy)]
pub struct Total(pub f64);

impl Ord for Total {
    fn cmp(&self, other: &Self) -> Ordering {
        self.0.total_cmp(&other.0)
    }
}

// Ostala tri se svode na cmp, da sva četiri kažu isto.
impl PartialOrd for Total {
    fn partial_cmp(&self, other: &Self) -> Option<Ordering> {
        Some(self.cmp(other))
    }
}

impl PartialEq for Total {
    fn eq(&self, other: &Self) -> bool {
        self.cmp(other) == Ordering::Equal
    }
}

impl Eq for Total {}

/// Koliko puta se koja vrednost javlja, po veličini.
pub fn counted(values: &[f64]) -> BTreeMap<Total, usize> {
    let mut counts = BTreeMap::new();
    for &value in values {
        *counts.entry(Total(value)).or_insert(0) += 1;
    }
    counts
}

/// Uređuje merenja tako što mapu pročita redom.
pub fn sorted(values: &[f64]) -> Vec<f64> {
    let mut all = Vec::with_capacity(values.len());
    for (Total(value), count) in counted(values) {
        all.extend(std::iter::repeat_n(value, count));
    }
    all
}
