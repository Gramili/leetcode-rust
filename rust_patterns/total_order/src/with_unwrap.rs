/// Uređuje merenja od najmanjeg ka najvećem.
pub fn sorted(values: &[f64]) -> Vec<f64> {
    let mut all = values.to_vec();
    // „Dva broja se uvek mogu uporediti“, pa Option izgleda suvišno.
    all.sort_by(|a, b| a.partial_cmp(b).unwrap());
    all
}
