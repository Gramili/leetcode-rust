//! Dva pokazivača nad različitim vrednostima: jednaki brojevi idu zajedno.
//! Vreme O(n log n + k²), dodatna memorija O(k), k je broj vrednosti.

pub fn three_sum_smaller(mut nums: Vec<i32>, target: i32) -> i32 {
    nums.sort_unstable();

    // Različite vrednosti redom, i koliko brojeva stoji pre svake grupe.
    // Od -100 do 100 ih je najviše 201; kad bi ih bilo više, Vec poraste.
    let room = nums.len().min(201);
    let mut values = Vec::with_capacity(room);
    let mut before = Vec::with_capacity(room + 1);
    before.push(0_i64);
    for group in nums.chunk_by(|a, b| a == b) {
        before.push(before[values.len()] + group.len() as i64);
        values.push(group[0]);
    }

    let mut count = 0;
    for i in 0..values.len() {
        let a = before[i + 1] - before[i];
        // Drugi broj sme da bude i iz iste grupe, pa l kreće od i.
        let (mut l, mut end) = (i, values.len());

        while l < end {
            if values[i] + values[l] + values[end - 1] >= target {
                end -= 1;
                continue;
            }
            // Treći je iz neke od grupa posle l, zaključno sa poslednjom.
            let more = before[end] - before[l + 1];
            if l == i {
                // Dva iz grupe i jedan veći, ili sva tri iz grupe.
                count += a * (a - 1) / 2 * more;
                count += a * (a - 1) * (a - 2) / 6;
            } else {
                // Jedan iz prve grupe, pa jedan ili dva iz druge.
                let b = before[l + 1] - before[l];
                count += a * (b * more + b * (b - 1) / 2);
            }
            l += 1;
        }
    }
    count as i32
}
