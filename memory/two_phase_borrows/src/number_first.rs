pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Prvo se pročita broj, pa se tek onda traži izmena.
    let last = v.len() - 1;
    v.swap(0, last);
    let n = v.len();
    Vec::push(&mut v, n);
    format!("{v:?}")
}
