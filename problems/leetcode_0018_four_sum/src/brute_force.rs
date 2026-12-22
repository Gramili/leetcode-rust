//! Gruba sila: isprobaj sve četvorke, a ponovljene odbaci pomoću skupa.
//! Vreme O(n⁴), dodatna memorija O(1) ako se rezultat ne računa.

use std::collections::BTreeSet;

pub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    let mut nums = nums;
    nums.sort_unstable();

    let target = i64::from(target);
    let mut found = BTreeSet::new();

    for a in 0..nums.len() {
        for b in a + 1..nums.len() {
            for c in b + 1..nums.len() {
                for d in c + 1..nums.len() {
                    // Zbir četiri broja do milijardu ne staje u i32, pa se
                    // svaki proširi pre sabiranja, a ne tek zbir.
                    let four = [nums[a], nums[b], nums[c], nums[d]];
                    if four.map(i64::from).iter().sum::<i64>() == target {
                        found.insert(four);
                    }
                }
            }
        }
    }

    found.into_iter().map(Vec::from).collect()
}
