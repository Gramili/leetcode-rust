//! Holandska zastava: nule na levi kraj, dvojke na desni, u jednom prolazu.
//! Vreme O(n), dodatna memorija O(1).

pub fn sort_colors(nums: &mut Vec<i32>) {
    // [0, low) su nule, [low, mid) jedinice, [high, n) dvojke. Između mid
    // i high je ono što još nije pogledano.
    let (mut low, mut mid, mut high) = (0, 0, nums.len());

    while mid < high {
        match nums[mid] {
            0 => {
                // Sa mesta low stiže jedinica, ili sam ovaj element. Oba
                // su već pogledana, pa mid sme dalje.
                nums.swap(low, mid);
                low += 1;
                mid += 1;
            }
            1 => mid += 1,
            _ => {
                // Sa desnog kraja stiže nepogledan element, pa mid ostaje.
                high -= 1;
                nums.swap(mid, high);
            }
        }
    }
}
