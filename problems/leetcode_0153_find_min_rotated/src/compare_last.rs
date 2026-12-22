//! Polovljenje uz poređenje sredine sa poslednjim brojem dela.
//! Vreme O(log n), dodatna memorija O(1).

pub fn find_min(nums: Vec<i32>) -> i32 {
    // Najmanji je uvek u delu [low, high], sa oba kraja.
    let (mut low, mut high) = (0, nums.len() - 1);

    while low < high {
        let middle = low + (high - low) / 2;
        if nums[middle] > nums[high] {
            // Od sredine do kraja niz negde opada, dakle tamo je prekid,
            // a sredina je ispred njega i ne može biti najmanja.
            low = middle + 1;
        } else {
            // Od sredine do kraja niz raste, pa je sredina najmanja u tom
            // delu. Ona ostaje, a sve desno od nje otpada.
            high = middle;
        }
    }
    nums[low]
}
