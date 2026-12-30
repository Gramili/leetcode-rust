//! Svi parovi: XOR svaka dva broja, i pamti najveći.

/// Ceo račun za jedan par je jedna naredba, ali parova je n²/2.
pub fn find_maximum_xor(nums: Vec<i32>) -> i32 {
    // broj sa samim sobom daje 0, pa je to i odgovor za jedan broj
    let mut best = 0;
    for (i, &a) in nums.iter().enumerate() {
        // redosled u paru nije važan, pa se gleda samo ono desno
        for &b in &nums[i + 1..] {
            best = best.max(a ^ b);
        }
    }
    best
}
