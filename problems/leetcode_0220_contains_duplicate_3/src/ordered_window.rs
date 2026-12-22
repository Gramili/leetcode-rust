//! Poslednjih `index_diff` brojeva stoji u uređenom skupu, pa se pita ima
//! li koga između x − t i x + t.
use std::collections::BTreeSet;

pub fn contains_nearby_almost_duplicate(nums: Vec<i32>, index_diff: i32, value_diff: i32) -> bool {
    let k = index_diff as usize;
    let mut window = BTreeSet::new();
    for (i, &x) in nums.iter().enumerate() {
        // Broj na razdaljini k + 1 je predaleko.
        if i > k {
            window.remove(&nums[i - k - 1]);
        }
        // Granice staju na ivici tipa i za najveće i32 vrednosti.
        let low = x.saturating_sub(value_diff);
        let high = x.saturating_add(value_diff);
        // Dovoljan je prvi iz opsega; ostali se i ne traže.
        if window.range(low..=high).next().is_some() {
            return true;
        }
        window.insert(x);
    }
    false
}
