//! Za svako mesto se zapiše da li se do njega može stići.
//! Vreme O(n²), dodatna memorija O(n).

pub fn can_jump(nums: Vec<i32>) -> bool {
    let last = nums.len() - 1;

    // Na početku je sigurno dostižno samo mesto sa kog se kreće.
    let mut can = vec![false; nums.len()];
    can[0] = true;

    for from in 0..last {
        // Sa mesta do kog se ne stiže ne može ni da se skoči.
        if !can[from] {
            continue;
        }
        let reach = (from + nums[from] as usize).min(last);
        can[from..=reach].fill(true);
    }
    can[last]
}
