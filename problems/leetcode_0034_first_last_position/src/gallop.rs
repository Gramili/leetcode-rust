//! Početak grupe polovljenjem, a kraj skokovima 1, 2, 4, 8...
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn search_range(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Prvo mesto na kom broj nije manji od traženog.
    let first = nums.partition_point(|&x| x < target);
    if nums.get(first) != Some(&target) {
        return vec![-1, -1];
    }

    // Skači sve dalje od početka, dok se vidi isti broj.
    let rest = &nums[first..];
    let mut step = 1;
    while step < rest.len() && rest[step] == target {
        step *= 2;
    }

    // Kraj je između poslednjeg uspešnog skoka i prvog neuspešnog.
    let from = step / 2;
    let to = step.min(rest.len());
    let count = from + rest[from..to].partition_point(|&x| x == target);

    vec![first as i32, (first + count - 1) as i32]
}
