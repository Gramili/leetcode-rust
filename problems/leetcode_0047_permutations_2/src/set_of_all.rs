//! Gruba sila: napravi svih n! redosleda, a skup odbaci ponovljene.
//! Vreme O(n · n!), dodatna memorija O(n · K).

use std::collections::HashSet;

pub fn permute_unique(mut nums: Vec<i32>) -> Vec<Vec<i32>> {
    /// Levo od mesta from je izabrano; od njega nadesno se tek bira.
    fn arrange(
        nums: &mut Vec<i32>,
        from: usize, // prvo mesto o kom se još odlučuje
        found: &mut HashSet<Vec<i32>>,
    ) {
        if from + 1 >= nums.len() {
            // Pitanje ide bez kopije: nju pravi samo nov redosled.
            if !found.contains(nums) {
                found.insert(nums.clone());
            }
            return;
        }
        for i in from..nums.len() {
            nums.swap(from, i); // dovedi izabranog
            arrange(nums, from + 1, found);
            nums.swap(from, i); // vrati kako je bilo
        }
    }

    let mut found = HashSet::new();
    arrange(&mut nums, 0, &mut found);
    found.into_iter().collect()
}
