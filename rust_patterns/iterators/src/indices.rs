/// Najveći porast između dva susedna merenja, petljom po indeksu.
pub fn max_jump(v: &[i64]) -> Option<i64> {
    let mut best = None;
    // Parova je za jedan manje nego merenja.
    for i in 0..v.len() - 1 {
        let jump = v[i + 1] - v[i];
        if best.is_none_or(|b| jump > b) {
            best = Some(jump);
        }
    }
    best
}
