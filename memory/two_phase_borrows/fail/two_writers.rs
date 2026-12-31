pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Argument ne čita niz, nego ga menja.
    v.push(v.pop().unwrap_or(0));
    format!("{v:?}")
}
