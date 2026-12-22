//! Prefiksni zbirovi: zbir raspona [l, r] za više upita nad istim nizom.
//! `per_query` sabira svaki raspon iz početka; `prefix` jednom napravi zbirove
//! od početka niza, pa svaki upit traje O(1).

pub mod per_query;
pub mod prefix;

pub type Solver = fn(&[i64], &[(usize, usize)]) -> Vec<i64>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 2] = [
    ("per_query", per_query::range_sums),
    ("prefix", prefix::range_sums),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Zbir raspona računan direktno, kao referenca za oba rešenja.
    fn brute(nums: &[i64], queries: &[(usize, usize)]) -> Vec<i64> {
        queries
            .iter()
            .map(|&(l, r)| nums[l..=r].iter().sum())
            .collect()
    }

    #[test]
    fn examples() {
        let nums = [3, -1, 4, 1, -5, 9];
        let queries = [(0, 5), (1, 3), (4, 4), (2, 2)];
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(&nums, &queries), vec![11, 4, -5, 4], "{name}");
        }
    }

    /// Svaki raspon nad malim nizom, sa negativnim i nultim vrednostima.
    #[test]
    fn every_range() {
        for n in 1..=12usize {
            let nums: Vec<i64> = (0..n as i64).map(|k| (k * 7) % 11 - 5).collect();
            let queries: Vec<(usize, usize)> =
                (0..n).flat_map(|l| (l..n).map(move |r| (l, r))).collect();
            let expected = brute(&nums, &queries);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(&nums, &queries), expected, "{name}: n={n}");
            }
        }
    }

    #[test]
    fn no_queries() {
        for (name, solve) in SOLUTIONS {
            assert!(solve(&[1, 2, 3], &[]).is_empty(), "{name}");
        }
    }
}
