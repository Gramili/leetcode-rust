pub fn run(nums: &[i32]) -> String {
    let mut v = nums.to_vec();
    let mut parts = v.chunks_mut(2);
    // Oba komada su živa u isto vreme.
    if let (Some(a), Some(b)) = (parts.next(), parts.next()) {
        a.swap_with_slice(b);
    }
    // Ono što nije dato stoji u iteratoru.
    if let Some(rest) = parts.next() {
        rest[0] = 0;
    }
    format!("{v:?}")
}
