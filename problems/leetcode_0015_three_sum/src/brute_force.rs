//! Gruba sila: isprobaj sve trojke, a ponovljene odbaci pomoću skupa.
//! Vreme O(n³), dodatna memorija O(1) ako se rezultat ne računa.

use std::collections::BTreeSet;

pub fn three_sum(nums: Vec<i32>) -> Vec<Vec<i32>> {
    let mut nums = nums;

    // Posle sortiranja svaka trojka sama izlazi rastuće poređana, pa iste
    // vrednosti uvek daju i isti zapis: [-1, 0, 1], a nikad [0, -1, 1].
    nums.sort_unstable();

    // Skup prima svaku trojku samo jednom.
    let mut found = BTreeSet::new();

    // i < j < k: svaki izbor tri mesta se isproba tačno jednom.
    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            for k in j + 1..nums.len() {
                if nums[i] + nums[j] + nums[k] == 0 {
                    found.insert([nums[i], nums[j], nums[k]]);
                }
            }
        }
    }

    // LeetCode traži niz nizova, a ne skup.
    found.into_iter().map(Vec::from).collect()
}
