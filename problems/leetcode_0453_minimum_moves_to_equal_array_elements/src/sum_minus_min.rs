//! Zbir umanjen za n puta najmanji, u jednom prolazu.
//! Vreme O(n), dodatna memorija O(1).

pub fn min_moves(nums: Vec<i32>) -> i32 {
    let n = nums.len() as i32;
    let (mut sum, mut min) = (0_i32, i32::MAX);
    for x in nums {
        // Zbir ide i do 10^14 i sme da se prelije: kad odgovor staje u
        // 32 bita, tih 32 bita su na kraju tačna.
        sum = sum.wrapping_add(x);
        min = min.min(x);
    }
    // Svaki broj se spušta do najmanjeg: zbir svih x - min.
    sum.wrapping_sub(n.wrapping_mul(min))
}
