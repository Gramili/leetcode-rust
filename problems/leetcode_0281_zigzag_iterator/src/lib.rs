//! LeetCode 281: Zigzag Iterator.
//! https://leetcode.com/problems/zigzag-iterator/
//!
//! Napravi `ZigzagIterator(v1, v2)` sa `next()`, koji vraća brojeve
//! naizmenično iz dva niza, i `has_next()`. Kad se jedan niz potroši, dalje
//! idu samo brojevi drugog. Nizovi imaju od 0 do 1000 brojeva, zajedno bar
//! jedan, a brojevi su bilo koji `i32`. Dodatno: šta ako nizova ima k?
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `ZigzagIterator`, a
//! `SOLUTIONS` za svaku daje funkciju koja uzme prvih `limit` brojeva.

pub mod all_first;

pub mod cursor;
pub mod queue;
pub mod rounds;

/// Napravi iterator nad k nizova, dopiši prvih `limit` brojeva (ili sve,
/// ako ih je manje), i odbaci iterator.
pub type Runner = fn(Vec<Vec<i32>>, usize, &mut Vec<i32>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |lists: Vec<Vec<i32>>, limit: usize, out: &mut Vec<i32>| {
            let mut iterator = $module::ZigzagIterator::from_lists(lists);
            for _ in 0..limit {
                if !iterator.has_next() {
                    break;
                }
                out.push(iterator.next());
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("all_first", runner!(all_first)),
    ("cursor", runner!(cursor)),
    ("queue", runner!(queue)),
    ("rounds", runner!(rounds)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost oblik: svaki broj dobije (mesto u nizu, broj niza), pa se
    /// uredi po tome.
    fn simple(lists: &[Vec<i32>]) -> Vec<i32> {
        let mut all = Vec::new();
        for (which, list) in lists.iter().enumerate() {
            for (place, &value) in list.iter().enumerate() {
                all.push((place, which, value));
            }
        }
        all.sort_unstable();
        all.into_iter().map(|(_, _, value)| value).collect()
    }

    fn check(lists: &[Vec<i32>], limit: usize) {
        let mut expected = simple(lists);
        expected.truncate(limit);
        for (name, run) in SOLUTIONS {
            let mut out = Vec::new();
            run(lists.to_vec(), limit, &mut out);
            assert_eq!(out, expected, "{name}: {lists:?}, prvih {limit}");
        }
    }

    macro_rules! for_each_class {
        ($test:ident) => {
            $test!(all_first);
            $test!(cursor);
            $test!(queue);
            $test!(rounds);
        };
    }

    /// Kroz `new(v1, v2)`, kako LeetCode zove.
    #[test]
    fn leetcode_examples() {
        macro_rules! calls {
            ($module:ident) => {{
                let take_all = |v1: &[i32], v2: &[i32]| {
                    let mut iterator = $module::ZigzagIterator::new(v1.to_vec(), v2.to_vec());
                    let mut out = Vec::new();
                    while iterator.has_next() {
                        out.push(iterator.next());
                    }
                    out
                };
                assert_eq!(take_all(&[1, 2], &[3, 4, 5, 6]), [1, 3, 2, 4, 5, 6]);
                assert_eq!(take_all(&[1], &[]), [1]);
                assert_eq!(take_all(&[], &[1]), [1]);
            }};
        }
        for_each_class!(calls);
    }

    /// Primer uz dodatno pitanje: tri niza.
    #[test]
    fn follow_up() {
        let lists = [vec![1, 2, 3], vec![4, 5, 6, 7], vec![8, 9]];
        assert_eq!(simple(&lists), [1, 4, 8, 2, 5, 9, 3, 6, 7]);
        check(&lists, 9);
    }

    #[test]
    fn empty_lists() {
        check(&[], 3);
        check(&[vec![], vec![]], 3);
        check(&[vec![], vec![], vec![5, 6], vec![]], 9);
        check(&[vec![1], vec![], vec![], vec![2, 3, 4]], 9);
        check(&[vec![i32::MIN, i32::MAX], vec![0, -1, i32::MIN]], 9);
    }

    /// has_next ne troši ništa, a next sme da se zove i bez njega.
    #[test]
    fn calls_in_any_order() {
        macro_rules! calls {
            ($module:ident) => {{
                let mut iterator = $module::ZigzagIterator::new(vec![], vec![4, 5]);
                for _ in 0..3 {
                    assert!(iterator.has_next());
                }
                assert_eq!([iterator.next(), iterator.next()], [4, 5]);
                for _ in 0..3 {
                    assert!(!iterator.has_next());
                }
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
        for round in 0..6_000 {
            let k = if round % 2 == 0 { 2 } else { below(8) };
            let longest = 1 + below(9);
            let lists: Vec<Vec<i32>> = (0..k)
                .map(|_| {
                    let length = below(longest + 1);
                    (0..length).map(|_| below(2_001) as i32 - 1_000).collect()
                })
                .collect();
            let n = lists.iter().map(Vec::len).sum::<usize>();
            for limit in [0, below(n + 1), n, n + 3] {
                check(&lists, limit);
            }
        }
    }

    /// Najviše što zadatak dozvoljava, i mnogo kratkih uz jedan dugačak.
    #[test]
    fn largest() {
        let full = |from: i32| (from..from + 1_000).collect::<Vec<i32>>();
        check(&[full(0), full(5_000)], 2_000);
        check(&[full(0), vec![]], 2_000);
        check(&[vec![7], full(0)], 2_000);
        let mut lists = vec![vec![1]; 1_000];
        lists[500] = full(10);
        check(&lists, 3_000);
    }
}
