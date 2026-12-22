//! Prebroj svaku vrednost, pa upiši svaku najviše dvaput.
//! Vreme O(n log n), dodatna memorija O(n).

use std::collections::BTreeMap;

pub fn remove_duplicates(nums: &mut Vec<i32>) -> i32 {
    // Uređena mapa „vrednost -> koliko puta“ čita se od najmanje ka
    // najvećoj, pa rezultat izlazi u traženom redosledu.
    let mut counts = BTreeMap::new();
    for &value in nums.iter() {
        *counts.entry(value).or_insert(0) += 1;
    }

    let mut write = 0;
    for (value, count) in counts {
        // Od jednog primerka ostaje jedan, od dva ili više ostaju dva.
        let keep = count.min(2);
        nums[write..write + keep].fill(value);
        write += keep;
    }

    write as i32
}
