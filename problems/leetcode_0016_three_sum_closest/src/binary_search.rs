//! Za svaki par binarnom pretragom nađi treći broj najbliži potrebnom.
//! Vreme O(n² log n), dodatna memorija O(1).

pub fn three_sum_closest(nums: Vec<i32>, target: i32) -> i32 {
    let mut nums = nums;
    nums.sort_unstable();

    let mut best = nums[0] + nums[1] + nums[2];

    for i in 0..nums.len() {
        for j in i + 1..nums.len() {
            // Treći broj bi najbolje bilo da bude baš ovoliki.
            let need = target - nums[i] - nums[j];

            // Traži se samo desno od j, da se isto mesto ne uzme dvaput.
            let rest = &nums[j + 1..];

            // Koliko ih je manje od potrebnog? Toliko je i mesto prvog
            // broja koji nije manji.
            let at = rest.partition_point(|&x| x < need);

            // Najbliži je ili taj broj, ili onaj neposredno ispred njega.
            // Opseg je skraćen na ivicama, pa suseda može i da ne bude.
            let (from, to) = (at.saturating_sub(1), rest.len().min(at + 1));
            for x in &rest[from..to] {
                let sum = nums[i] + nums[j] + x;
                if sum.abs_diff(target) < best.abs_diff(target) {
                    best = sum;
                }
            }
        }
    }

    best
}
