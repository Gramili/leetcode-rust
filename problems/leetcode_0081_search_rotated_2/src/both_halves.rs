//! Podeli pa vladaj: uređen deo reši odmah, a ostale podeli na dva.
//! Vreme O(n) u najgorem slučaju, obično O(log² n). Memorija O(log n).

pub fn search(nums: Vec<i32>, target: i32) -> bool {
    fn inside(part: &[i32], target: i32) -> bool {
        // Prazan deo nema ni prvi ni poslednji broj.
        let (Some(&first), Some(&last)) = (part.first(), part.last()) else {
            return false;
        };

        // Iza prekida nijedan broj nije veći od onih ispred njega. Ako je
        // poslednji ipak veći od prvog, prekida ovde nema.
        if first < last {
            return part.binary_search(&target).is_ok();
        }

        // Svi brojevi dela su ili >= first ili <= last. Između je rupa.
        if last < target && target < first {
            return false;
        }

        if part.len() == 1 {
            return first == target;
        }

        // Ne zna se gde je prekid, pa se gledaju obe polovine. Operator ||
        // drugu preskače ako je broj nađen u prvoj.
        let (left, right) = part.split_at(part.len() / 2);
        inside(left, target) || inside(right, target)
    }

    inside(&nums, target)
}
