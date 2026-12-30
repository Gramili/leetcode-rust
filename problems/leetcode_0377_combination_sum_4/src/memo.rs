//! Isto grananje, ali se odgovor za svaki ostatak pamti.

/// Računaju se samo ostaci do kojih se od cilja zaista stiže.
pub fn combination_sum4(nums: Vec<i32>, target: i32) -> i32 {
    fn count(nums: &[i32], rest: usize, known: &mut [Option<i32>]) -> i32 {
        if let Some(ways) = known[rest] {
            return ways;
        }
        let mut total = 0;
        for &x in nums {
            let x = x as usize;
            if x <= rest {
                // Ostatak do kog se stigne nema više rasporeda od cilja,
                // pa ovaj zbir uvek staje u i32.
                total += count(nums, rest - x, known);
            }
        }
        known[rest] = Some(total);
        total
    }

    let target = target as usize;
    let mut known = vec![None; target + 1];
    // Prazan ostatak ima jedan raspored: ne dodati ništa.
    known[0] = Some(1);
    count(&nums, target, &mut known)
}
