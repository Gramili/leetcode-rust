//! Polovljenje: bar jedna polovina je uređena, ali se to ne vidi uvek.
//! Vreme O(n) u najgorem slučaju, obično O(log n). Memorija O(1).

pub fn search(nums: Vec<i32>, target: i32) -> bool {
    // Ako broj postoji, on je u delu [low, high), bez samog high.
    let (mut low, mut high) = (0, nums.len());

    while low < high {
        let middle = low + (high - low) / 2;
        if nums[middle] == target {
            return true;
        }

        // Oba kraja i sredina su isti. Prekid može da bude sa bilo koje
        // strane, pa nijedna polovina ne sme da se odbaci.
        if nums[low] == nums[middle] && nums[middle] == nums[high - 1] {
            // Sredina nije traženi broj, pa nisu ni krajevi. Oni otpadaju,
            // i to je sve što se iz ovog kruga saznalo.
            low += 1;
            high -= 1;
            continue;
        }

        if nums[low] <= nums[middle] {
            // Od low do middle nema prekida, pa krajevi govore sve.
            if nums[low] <= target && target < nums[middle] {
                high = middle;
            } else {
                low = middle + 1;
            }
        } else {
            // Prekid je levo, dakle desno od middle je sve uređeno.
            if nums[middle] < target && target <= nums[high - 1] {
                low = middle + 1;
            } else {
                high = middle;
            }
        }
    }

    false
}
