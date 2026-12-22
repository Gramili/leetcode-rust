//! Skokovi: kraj opsega se traži koracima 1, 2, 4, 8..., pa polovljenjem.

pub fn summary_ranges(nums: Vec<i32>) -> Vec<String> {
    let mut ranges = Vec::new();
    let mut start = 0;
    while start < nums.len() {
        let rest = &nums[start..];
        // Bez rupe je vrednost porasla tačno koliko i mesto. Razlika može
        // da bude veća od i32::MAX, a abs_diff je vraća kao u32.
        let joined = |at: usize| rest[at].abs_diff(rest[0]) as usize == at;
        let mut step = 1;
        while step < rest.len() && joined(step) {
            step *= 2;
        }
        // `good` je u opsegu, `bad` nije (ili je iza kraja niza).
        let (mut good, mut bad) = (step / 2, step.min(rest.len()));
        while bad - good > 1 {
            let middle = (good + bad) / 2;
            if joined(middle) {
                good = middle;
            } else {
                bad = middle;
            }
        }
        let (first, last) = (rest[0], rest[good]);
        ranges.push(if good == 0 {
            first.to_string()
        } else {
            format!("{first}->{last}")
        });
        start += bad;
    }
    ranges
}
