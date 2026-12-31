/// Pomeraj ulevo je isti broj, samo sa minusom.
pub fn run(n: u32) -> String {
    let right = n;
    let left = -right;
    format!("{left} {right}")
}
