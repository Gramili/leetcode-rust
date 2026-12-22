//! Po jedan brojač za svaku različitu vrednost, u heš mapi.
use std::collections::HashMap;

pub fn majority_element(nums: Vec<i32>) -> Vec<i32> {
    // Najmanji broj pojavljivanja koji je strogo više od trećine.
    let need = nums.len() / 3 + 1;
    let mut counts: HashMap<i32, usize> = HashMap::new();
    let mut result = Vec::new();
    for x in nums {
        let count = counts.entry(x).or_default();
        *count += 1;
        // Jednakost, a ne „bar toliko“: brojač kroz tu vrednost prođe samo
        // jednom, pa se isti broj ne upiše dvaput.
        if *count == need {
            result.push(x);
        }
    }
    result
}
