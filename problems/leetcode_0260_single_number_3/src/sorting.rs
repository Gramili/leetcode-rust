//! Sortiranje, pa jedan prolaz u kom se parovi preskaču.
//! Vreme O(n log n), dodatna memorija O(1).

pub fn single_number(mut nums: Vec<i32>) -> Vec<i32> {
    nums.sort_unstable();

    let mut singles = Vec::with_capacity(2);
    let mut i = 0;
    while i < nums.len() {
        // `get` na kraju niza vraća None, pa poslednji broj nema para.
        if nums.get(i + 1) == Some(&nums[i]) {
            i += 2;
        } else {
            singles.push(nums[i]);
            i += 1;
        }
    }
    singles
}
