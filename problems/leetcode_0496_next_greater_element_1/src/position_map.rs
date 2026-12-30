//! Mapa mesta: gde broj stoji zna se odmah, a udesno se i dalje ide.
use std::collections::HashMap;

/// Prvi prolaz pamti mesta, pa pitanje kreće odmah iza svog broja.
pub fn next_greater_element(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    // brojevi su različiti, pa svaki ima tačno jedno mesto
    let numbered = nums2.iter().copied().zip(0..);
    let places: HashMap<i32, usize> = numbered.collect();
    nums1
        .iter()
        .map(|x| {
            let after = places[x] + 1;
            // za broj bez većeg se stiže do samog kraja
            let found = nums2[after..].iter().find(|y| *y > x);
            found.copied().unwrap_or(-1)
        })
        .collect()
}
