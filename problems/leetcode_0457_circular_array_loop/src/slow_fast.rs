//! Spori i brzi pokazivač, a put koji ne vodi u krug se odmah briše.
//! Vreme O(n), dodatna memorija O(1); ulazni niz se menja.

pub fn circular_array_loop(nums: Vec<i32>) -> bool {
    /// Sledeće mesto, ili `None` kad se odatle ne može dalje u smeru
    /// `forward`: obrisano je, suprotnog je smera, ili vodi na sebe.
    fn step(nums: &[i32], at: usize, forward: bool) -> Option<usize> {
        if nums[at] == 0 || (nums[at] > 0) != forward {
            return None;
        }
        let to = (at as i32 + nums[at]).rem_euclid(nums.len() as i32) as usize;
        (to != at).then_some(to)
    }

    let mut nums = nums;
    for start in 0..nums.len() {
        let forward = nums[start] > 0;
        let (mut slow, mut fast) = (start, start);
        // Dok brzi može da napravi dva koraka, spori može jedan.
        while let Some(to) =
            step(&nums, fast, forward).and_then(|middle| step(&nums, middle, forward))
        {
            fast = to;
            slow = (slow as i32 + nums[slow]).rem_euclid(nums.len() as i32) as usize;
            if slow == fast {
                return true;
            }
        }
        // Brzi je zapeo, pa ceo put vodi u ćorsokak. Nula to pamti.
        let mut at = start;
        while let Some(to) = step(&nums, at, forward) {
            nums[at] = 0;
            at = to;
        }
    }
    false
}
