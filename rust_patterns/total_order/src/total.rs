/// Uređuje merenja od najmanjeg ka najvećem. Vrednost koja nije broj
/// ide na kraj, a ako ima znak minus, na početak.
pub fn sorted(values: &[f64]) -> Vec<f64> {
    let mut all = values.to_vec();
    // Svake dve vrednosti imaju odgovor, pa nema ni Option.
    all.sort_by(f64::total_cmp);
    all
}
