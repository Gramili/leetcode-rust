pub fn run(nums: &[i32]) -> String {
    let mut v = nums.to_vec();
    let mid = v.len() / 2;
    // Jedna pozajmica celog niza, a iz nje dva dela.
    let (left, right) = v.split_at_mut(mid);
    left[0] += right[0];
    // Mesta u desnom delu se broje od nule.
    right[0] = 0;
    format!("{v:?}")
}
