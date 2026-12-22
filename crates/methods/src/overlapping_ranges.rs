//! Opsezi (početak, kraj) koji se preklapaju ili dodiruju postaju jedan.

/// Uredi i spoji, u istom nizu. O(n log n), bez dodatne memorije.
pub fn merge_ranges<T: Ord + Copy>(ranges: &mut Vec<(T, T)>) {
    // Posle uređivanja opseg može da se dodiruje samo sa poslednjim spojenim.
    ranges.sort_unstable();
    ranges.dedup_by(|next, kept| {
        // Za opsege koji smeju da se dodiruju bez spajanja ovde stavi `<`.
        let touches = next.0 <= kept.1;
        if touches {
            // `max`, jer sledeći može ceo da stane u prethodni.
            kept.1 = kept.1.max(next.1);
        }
        touches
    });
}

/// Ubaci jedan opseg u spisak koji je već uređen i spojen.
/// O(log n) za traženje mesta, a pomeranje ostatka je jedno kopiranje.
pub fn insert_range<T: Ord + Copy>(merged: &mut Vec<(T, T)>, new: (T, T)) {
    // Ako dodir nije preklapanje, oba poređenja se menjaju: `<=` pa `<`.
    // Svi pre `first` se završavaju pre novog, a svi od `last` počinju posle.
    let first = merged.partition_point(|r| r.1 < new.0);
    let last = merged.partition_point(|r| r.0 <= new.1);
    let mut joined = new;
    if first < last {
        joined.0 = joined.0.min(merged[first].0);
        joined.1 = joined.1.max(merged[last - 1].1);
    }
    merged.splice(first..last, [joined]);
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn merges_and_inserts() {
        let mut ranges = vec![(8, 9), (1, 5), (2, 3), (5, 6)];
        merge_ranges(&mut ranges);
        assert_eq!(ranges, [(1, 6), (8, 9)]);
        insert_range(&mut ranges, (7, 7));
        assert_eq!(ranges, [(1, 6), (7, 7), (8, 9)]);
        insert_range(&mut ranges, (6, 8));
        assert_eq!(ranges, [(1, 9)]);
        insert_range(&mut ranges, (20, 30));
        insert_range(&mut ranges, (-5, -2));
        assert_eq!(ranges, [(-5, -2), (1, 9), (20, 30)]);
    }

    #[test]
    fn inserting_one_by_one_equals_merging_all() {
        let mut state = 7_u32;
        let mut next = || {
            state = state.wrapping_mul(1_103_515_245).wrapping_add(12_345);
            (state >> 16) % 200
        };
        for _ in 0..200 {
            let all: Vec<_> = (0..20)
                .map(|_| {
                    let a = next();
                    (a, a + next() % 9)
                })
                .collect();
            let (mut together, mut one_by_one) = (all.clone(), Vec::new());
            merge_ranges(&mut together);
            all.iter().for_each(|&r| insert_range(&mut one_by_one, r));
            assert_eq!(together, one_by_one);
        }
    }
}
