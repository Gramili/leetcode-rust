//! Na mesto izbačenog broja dolazi poslednji, pa se niz skrati za jedan.
//! Vreme O(n), dodatna memorija O(1). Redosled se menja.

pub fn remove_element(nums: &mut Vec<i32>, val: i32) -> i32 {
    let mut i = 0;

    while i < nums.len() {
        if nums[i] == val {
            // Poslednji broj prelazi na mesto i. Ništa se ne pomera.
            nums.swap_remove(i);
            // Mesto i ostaje isto: broj koji je stigao sa kraja
            // još nije proveren.
        } else {
            i += 1;
        }
    }

    nums.len() as i32
}
