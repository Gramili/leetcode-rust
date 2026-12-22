//! Jedno polovljenje: bar jedna polovina je uvek sortirana.
//! Vreme O(log n), dodatna memorija O(1).

pub fn search(nums: Vec<i32>, target: i32) -> i32 {
    // Ako broj postoji, on je u delu [low, high), bez samog high.
    let (mut low, mut high) = (0, nums.len());

    while low < high {
        let middle = low + (high - low) / 2;
        if nums[middle] == target {
            return middle as i32;
        }

        if nums[low] <= nums[middle] {
            // Od low do middle nema prekida, pa se iz krajeva vidi
            // da li je broj tu.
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

    -1
}
