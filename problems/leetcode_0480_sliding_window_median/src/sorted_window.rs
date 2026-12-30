//! Prozor je stalno uređen: jedan broj se zameni, a pomeri se samo ono
//! između starog i novog mesta. O(k · n) vremena, O(k) memorije.

/// Oba mesta se nađu polovljenjem, a brojevi između pomere odjednom.
pub fn median_sliding_window(nums: Vec<i32>, k: i32) -> Vec<f64> {
    let k = k as usize;
    let mut sorted = nums[..k].to_vec();
    sorted.sort_unstable();
    let median = |sorted: &[i32]| {
        // Zbir dva i32 staje u i64, a svaki takav zbir je u f64 tačan.
        let sum = i64::from(sorted[(k - 1) / 2]) + i64::from(sorted[k / 2]);
        sum as f64 / 2.0
    };
    let mut result = Vec::with_capacity(nums.len() - k + 1);
    result.push(median(&sorted));
    // Par: ko izlazi i ko ulazi. Između njih je tačno k mesta.
    for (&old, &new) in nums.iter().zip(&nums[k..]) {
        // Prvi koji nije manji od old je baš old, jer je u prozoru.
        let from = sorted.partition_point(|&x| x < old);
        let to = sorted.partition_point(|&x| x < new);
        if from < to {
            // Rupa ostaje levo: svi do novog mesta idu za jedno ulevo.
            sorted.copy_within(from + 1..to, from);
            // Izlazak je sva mesta iza sebe smanjio za jedan.
            sorted[to - 1] = new;
        } else {
            // Rupa ostaje desno: svi od novog mesta idu udesno.
            sorted.copy_within(to..from, to + 1);
            sorted[to] = new;
        }
        result.push(median(&sorted));
    }
    result
}
