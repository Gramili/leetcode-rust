pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Argument nije broj, nego pogled na isti niz.
    v.extend_from_slice(&v);
    format!("{v:?}")
}
