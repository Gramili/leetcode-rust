//! Uređen spisak viđenih: mesto za ubacivanje je baš traženi broj.

/// Ide zdesna, pa su u spisku uvek tačno brojevi desno od trenutnog.
pub fn count_smaller(nums: Vec<i32>) -> Vec<i32> {
    let mut seen: Vec<i32> = Vec::with_capacity(nums.len());
    let mut answer = vec![0; nums.len()];
    for (i, &x) in nums.iter().enumerate().rev() {
        // ispred prvog koji nije manji od x stoje svi manji
        let at = seen.partition_point(|&y| y < x);
        answer[i] = at as i32;
        // sve iza tog mesta se pomera za jedno polje
        seen.insert(at, x);
    }
    answer
}
