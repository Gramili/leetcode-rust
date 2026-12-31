pub fn run(nums: &[usize]) -> String {
    let mut v = nums.to_vec();
    // Isti poziv, samo je &mut napisano rukom.
    Vec::push(&mut v, v.len());
    format!("{v:?}")
}
