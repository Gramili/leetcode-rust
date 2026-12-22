//! Od svakog početka sabiraj dok se cilj ne dostigne.

pub fn min_sub_array_len(target: i32, nums: Vec<i32>) -> i32 {
    let mut best = usize::MAX;
    for start in 0..nums.len() {
        let mut sum = 0;
        for (i, &x) in nums[start..].iter().enumerate() {
            sum += x;
            if sum >= target {
                // Prvi pogodak od ovog početka je i najkraći: svaki duži
                // deo samo dodaje elemente.
                best = best.min(i + 1);
                break;
            }
        }
    }
    // Cilj nije dostignut ni od jednog početka.
    if best == usize::MAX { 0 } else { best as i32 }
}
