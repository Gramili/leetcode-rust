pub fn run(nums: &[i32]) -> i32 {
    let mut v = nums.to_vec();
    // Ništa još nije pročitano, ali lanac već gleda u v.
    let it = v.iter().map(|x| x * 2);
    v.push(7);
    it.sum()
}
