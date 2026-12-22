//! LeetCode 251: Flatten 2D Vector.
//! https://leetcode.com/problems/flatten-2d-vector/
//!
//! Napravi `Vector2D(vec)` sa `next()`, koji vraća brojeve red po red, i
//! `has_next()`. Redova je od 0 do 200, u svakom od 0 do 500 brojeva
//! između -500 i 500, a poziva najviše 10^5. Dodatno: samo sa iteratorima.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `Vector2D`, a
//! `SOLUTIONS` za svaku daje funkciju koja uzme prvih `limit` brojeva.

pub mod flat_copy;
pub mod flatten;
pub mod two_indexes;

/// Napravi iterator, dopiši u niz prvih `limit` brojeva (ili sve, ako ih
/// je manje), i odbaci iterator.
pub type Runner = fn(Vec<Vec<i32>>, usize, &mut Vec<i32>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |rows: Vec<Vec<i32>>, limit: usize, out: &mut Vec<i32>| {
            let mut vector = $module::Vector2D::new(rows);
            for _ in 0..limit {
                if !vector.has_next() {
                    break;
                }
                out.push(vector.next());
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("flat_copy", runner!(flat_copy)),
    ("two_indexes", runner!(two_indexes)),
    ("flatten", runner!(flatten)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Uzor je `flatten` iz standardne biblioteke.
    fn check(rows: &[Vec<i32>], limit: usize) {
        let expected: Vec<i32> = rows.iter().flatten().copied().take(limit).collect();
        for (name, run) in SOLUTIONS {
            let mut out = Vec::new();
            run(rows.to_vec(), limit, &mut out);
            assert_eq!(out, expected, "{name}: {rows:?}, prvih {limit}");
        }
    }

    macro_rules! for_each_class {
        ($test:ident) => {
            $test!(flat_copy);
            $test!(two_indexes);
            $test!(flatten);
        };
    }

    #[test]
    fn leetcode_example() {
        // ["Vector2D","next","next","next","hasNext","hasNext","next","hasNext"]
        macro_rules! calls {
            ($module:ident) => {{
                let rows = vec![vec![1, 2], vec![3], vec![4]];
                let mut vector = $module::Vector2D::new(rows);
                assert_eq!(vector.next(), 1);
                assert_eq!(vector.next(), 2);
                assert_eq!(vector.next(), 3);
                assert!(vector.has_next());
                assert!(vector.has_next());
                assert_eq!(vector.next(), 4);
                assert!(!vector.has_next());
            }};
        }
        for_each_class!(calls);
    }

    /// Prazni redovi na početku, u sredini i na kraju, i samo prazni.
    #[test]
    fn empty_rows() {
        check(&[], 5);
        check(&[vec![]], 5);
        check(&[vec![], vec![], vec![]], 5);
        check(&[vec![], vec![], vec![7]], 5);
        check(&[vec![7], vec![], vec![]], 5);
        check(&[vec![], vec![1], vec![], vec![], vec![2, 3], vec![]], 9);
    }

    /// has_next ne troši ništa, a posle poslednjeg broja ostaje false i kad
    /// iza njega ima još praznih redova.
    #[test]
    fn has_next_is_repeatable() {
        macro_rules! calls {
            ($module:ident) => {{
                let mut vector = $module::Vector2D::new(vec![vec![], vec![-500], vec![], vec![]]);
                for _ in 0..3 {
                    assert!(vector.has_next());
                }
                assert_eq!(vector.next(), -500);
                for _ in 0..3 {
                    assert!(!vector.has_next());
                }
            }};
        }
        for_each_class!(calls);
    }

    /// next bez has_next pre njega mora da radi isto.
    #[test]
    fn next_alone() {
        macro_rules! calls {
            ($module:ident) => {{
                let rows = vec![vec![], vec![4], vec![], vec![5, 6]];
                let mut vector = $module::Vector2D::new(rows);
                let got = [vector.next(), vector.next(), vector.next()];
                assert_eq!(got, [4, 5, 6]);
            }};
        }
        for_each_class!(calls);
    }

    #[test]
    fn random_and_early_stop() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..5_000 {
            let longest = 1 + below(5);
            let rows: Vec<Vec<i32>> = (0..below(9))
                .map(|_| {
                    let length = below(longest + 1);
                    (0..length).map(|_| below(1_001) as i32 - 500).collect()
                })
                .collect();
            let n = rows.iter().map(Vec::len).sum::<usize>();
            for limit in [0, below(n + 1), n, n + 3] {
                check(&rows, limit);
            }
        }
    }

    /// Najviše što zadatak dozvoljava, i 200 praznih redova.
    #[test]
    fn largest() {
        let full: Vec<Vec<i32>> = (0..200)
            .map(|r| (0..500).map(|c| (r * 500 + c) % 1_001 - 500).collect())
            .collect();
        check(&full, 100_000);
        let mut holes = vec![vec![]; 200];
        check(&holes, 1);
        holes[199] = vec![9];
        check(&holes, 2);
    }
}
