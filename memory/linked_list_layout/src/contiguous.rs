/// Isti brojevi i isti zbir, u jednom bloku.
pub fn run(values: &[i32]) -> i32 {
    let v = values.to_vec();
    let mut sum = 0;
    for x in &v {
        // Sledeći je uvek četiri bajta dalje.
        sum += x;
    }
    sum
}
