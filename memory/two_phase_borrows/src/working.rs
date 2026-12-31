pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Metoda traži pravo izmene, a argument čita isti niz.
    v.push(v.len());
    format!("{v:?}")
}
