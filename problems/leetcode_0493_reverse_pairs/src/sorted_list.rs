//! Uređen spisak ranijih brojeva: oni preko granice su na njegovom kraju.

/// O(n²) u najgorem slučaju, zbog pomeranja pri ubacivanju.
pub fn reverse_pairs(nums: Vec<i32>) -> i32 {
    let mut seen: Vec<i32> = Vec::with_capacity(nums.len());
    let mut count = 0;
    for x in nums {
        // raniji broj čini par ako je veći od ove granice
        let limit = 2 * i64::from(x);
        let small = seen.partition_point(|&y| i64::from(y) <= limit);
        count += seen.len() - small;
        // Granica nije mesto za x, pa se ono traži posebno.
        let at = seen.partition_point(|&y| y <= x);
        // sve iza tog mesta se pomera za jedno polje
        seen.insert(at, x);
    }
    count as i32
}
