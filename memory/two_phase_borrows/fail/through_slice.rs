pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Metoda swap pripada isečku, a ne Vec-u.
    v.swap(0, v.len() - 1);
    format!("{v:?}")
}
