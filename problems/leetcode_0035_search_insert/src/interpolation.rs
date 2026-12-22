//! Interpolaciona pretraga: mesto se proceni iz same vrednosti.
//! Vreme O(n) u najgorem slučaju, dodatna memorija O(1).

pub fn search_insert(nums: Vec<i32>, target: i32) -> i32 {
    let (mut low, mut high) = (0, nums.len() - 1);

    // Van opsega nema šta da se procenjuje.
    if target <= nums[low] {
        return 0;
    }
    if target > nums[high] {
        return nums.len() as i32;
    }

    // Dalje uvek važi: nums[low] < target <= nums[high].
    while high - low > 1 {
        let (a, b) = (i64::from(nums[low]), i64::from(nums[high]));

        // Koliki deo puta od a do b je prešao target, toliki deo puta
        // od low do high treba preći i po mestima.
        let part = (i64::from(target) - a) * (high - low) as i64 / (b - a);

        // Bar jedno mesto od svakog kraja, da se opseg uvek smanji.
        let guess = (low + part as usize).clamp(low + 1, high - 1);

        if nums[guess] < target {
            low = guess;
        } else {
            high = guess;
        }
    }

    high as i32
}
