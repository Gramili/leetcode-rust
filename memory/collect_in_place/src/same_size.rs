pub fn run(nums: &[u32]) -> String {
    let v = nums.to_vec();
    let before = v.as_ptr().addr();
    // f32 ima 4 bajta i poravnanje 4, isto kao u32.
    let out: Vec<f32> = v.into_iter().map(|x| x as f32 / 2.0).collect();
    let same = out.as_ptr().addr() == before;
    format!("{} {same}", out.capacity())
}
