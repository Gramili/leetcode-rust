//! Uređen spisak ranijih zbirova: broj onih u opsegu je razlika dva mesta.

/// O(n²) u najgorem slučaju, zbog pomeranja pri ubacivanju.
pub fn count_range_sum(nums: Vec<i32>, lower: i32, upper: i32) -> i32 {
    let (lower, upper) = (i64::from(lower), i64::from(upper));
    let mut seen = Vec::with_capacity(nums.len() + 1);
    // pre prvog broja zbir je 0
    seen.push(0);
    let (mut sum, mut count) = (0, 0);
    for x in nums {
        sum += i64::from(x);
        // Deo je dobar ako je raniji zbir od sum - upper do
        // sum - lower, sa oba kraja.
        let from = seen.partition_point(|&s| s < sum - upper);
        let to = seen.partition_point(|&s| s <= sum - lower);
        count += to - from;
        // sve iza tog mesta se pomera za jedno polje
        let at = seen.partition_point(|&s| s < sum);
        seen.insert(at, sum);
    }
    count as i32
}
