//! Za svaku sredinu najmanji levo, pa prolaz udesno za broj između.
//! Vreme O(n²), dodatna memorija O(1).

pub fn find132pattern(nums: Vec<i32>) -> bool {
    // Najmanji broj levo od sredine; pre prvog nema nijednog.
    let mut lowest = i32::MAX;
    for (j, &high) in nums.iter().enumerate() {
        if lowest < high {
            // Najmanji levo ostavlja najširi razmak, pa druge ne treba
            // ni probati.
            let between = |&x: &i32| lowest < x && x < high;
            if nums[j + 1..].iter().any(between) {
                return true;
            }
        }
        lowest = lowest.min(high);
    }
    false
}
