use std::cmp::Ordering;

/// Uređuje merenja od najmanjeg ka najvećem.
pub fn sorted(values: &[f64]) -> Vec<f64> {
    let mut all = values.to_vec();
    // Bez pada: ono što se ne može uporediti proglasi se jednakim.
    all.sort_by(|a, b| a.partial_cmp(b).unwrap_or(Ordering::Equal));
    all
}
