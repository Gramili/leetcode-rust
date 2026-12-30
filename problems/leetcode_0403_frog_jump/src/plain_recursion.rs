//! Rekurzija bez pamćenja: sa svakog kamena probaj sve dozvoljene skokove.

/// Na velikom broju kamenova bliskih jedan drugom traje predugo.
pub fn can_cross(stones: Vec<i32>) -> bool {
    /// Može li se do kraja sa kamena `at`, na koji se stiglo skokom `jump`?
    fn cross(at: usize, jump: i32, stones: &[i32]) -> bool {
        if at == stones.len() - 1 {
            return true;
        }
        for next in at + 1..stones.len() {
            // razlika uvek staje u i32, a zbir mesta i skoka ne mora
            let gap = stones[next] - stones[at];
            if gap > jump + 1 {
                break; // svi dalji kamenovi su još dalje
            }
            if gap >= jump - 1 && cross(next, gap, stones) {
                return true;
            }
        }
        false
    }

    // „stiglo se skokom 0“: sledeći sme da bude samo 1
    cross(0, 0, &stones)
}
