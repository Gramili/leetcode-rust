pub fn run(nums: &[u32]) -> String {
    let v = nums.to_vec();
    let before = v.as_ptr().addr();
    // Opet 4 bajta, ali niz bajtova ima poravnanje 1.
    let out: Vec<[u8; 4]> = v.into_iter().map(u32::to_le_bytes).collect();
    let same = out.as_ptr().addr() == before;
    format!("{} {same}", out.capacity())
}
