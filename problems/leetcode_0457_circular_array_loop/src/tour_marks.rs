//! Svaki obilazak ostavlja svoj broj na mestima kroz koja prođe.
//! Vreme O(n), dodatna memorija O(1); ulazni niz se menja.

pub fn circular_array_loop(nums: Vec<i32>) -> bool {
    /// Koraci su od -1000 do 1000, pa je sve veće slobodno za oznake.
    const LONGEST: i32 = 1000;

    let mut nums = nums;
    let n = nums.len() as i32;
    for start in 0..nums.len() {
        let forward = nums[start] > 0;
        let mark = LONGEST + 1 + start as i32;
        let mut at = start;
        loop {
            let step = nums[at];
            if step == mark {
                // Moja oznaka: ovaj obilazak je već bio ovde. Krug.
                return true;
            }
            if step > LONGEST || (step > 0) != forward {
                // Tuđa oznaka je ćorsokak, a drugi znak je okret.
                break;
            }
            let to = (at as i32 + step).rem_euclid(n) as usize;
            if to == at {
                break;
            }
            // Korak je pročitan i više ne treba, pa oznaka ide preko njega.
            nums[at] = mark;
            at = to;
        }
    }
    false
}
