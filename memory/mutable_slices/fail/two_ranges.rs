pub fn run(nums: &[i32]) -> String {
    let mut v = nums.to_vec();
    let mid = v.len() / 2;
    let left = &mut v[..mid];
    // Drugi deo, a prevodilac vidi samo: opet ceo v.
    let right = &mut v[mid..];
    left[0] += right[0];
    format!("{v:?}")
}
