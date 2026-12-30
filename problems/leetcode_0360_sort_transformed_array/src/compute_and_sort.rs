//! Izračunaj sve vrednosti, pa ih uredi kao da se o njima ništa ne zna.

/// Uređenost ulaza se ne koristi: posle računanja je ionako izgubljena.
pub fn sort_transformed_array(nums: Vec<i32>, a: i32, b: i32, c: i32) -> Vec<i32> {
    // najviše 100 · 100² + 100 · 100 + 100, pa staje u i32
    let mut values: Vec<i32> = nums.iter().map(|x| a * x * x + b * x + c).collect();
    values.sort_unstable();
    values
}
