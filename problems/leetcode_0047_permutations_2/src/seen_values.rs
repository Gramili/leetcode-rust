//! Zamene u mestu: na jedno mesto svaka vrednost dolazi samo jednom.
//! Vreme O(n² · K), dodatna memorija O(n).

pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.
    fn arrange(
        nums: &mut Vec<i32>,
        from: usize, // prvo mesto o kom se još odlučuje
        found: &mut Vec<Vec<i32>>,
    ) {
        if from + 1 >= nums.len() {
            found.push(nums.clone());
            return;
        }
        for i in from..nums.len() {
            // Ista vrednost je već bila na ovom mestu.
            if nums[from..i].contains(&nums[i]) {
                continue;
            }
            nums.swap(from, i); // dovedi izabranog
            arrange(nums, from + 1, found);
            nums.swap(from, i); // vrati kako je bilo
        }
    }

    let mut found = Vec::new();
    arrange(&mut nums, 0, &mut found);
    found
}
