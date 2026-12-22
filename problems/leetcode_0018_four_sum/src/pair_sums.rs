//! Četvorka je par i još jedan par: zbirove parova čuva heš mapa.
//! Vreme O(n³) u proseku, dodatna memorija O(n²).

use std::collections::{HashMap, HashSet};

pub fn four_sum(nums: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    let mut nums = nums;
    nums.sort_unstable();

    let target = i64::from(target);
    // Za svaki zbir: različiti parovi vrednosti koji ga daju.
    let mut pairs: HashMap<i64, Vec<(i32, i32)>> = HashMap::new();
    let mut found = HashSet::new();

    for c in 0..nums.len() {
        // Broj c je treći. U mapi su samo parovi levo od njega, pa se
        // nijedno mesto u nizu ne može upotrebiti dvaput.
        for d in c + 1..nums.len() {
            let need = target - i64::from(nums[c]) - i64::from(nums[d]);
            if let Some(lower) = pairs.get(&need) {
                for &(a, b) in lower {
                    found.insert([a, b, nums[c], nums[d]]);
                }
            }
        }

        // Za sledeće krugove i c može da bude drugi broj u paru.
        for a in 0..c {
            let pair = (nums[a], nums[c]);
            let same_sum = pairs
                .entry(i64::from(pair.0) + i64::from(pair.1))
                .or_default();
            // Niz je sortiran, pa isti parovi stižu jedan za drugim.
            if same_sum.last() != Some(&pair) {
                same_sum.push(pair);
            }
        }
    }

    found.into_iter().map(Vec::from).collect()
}
