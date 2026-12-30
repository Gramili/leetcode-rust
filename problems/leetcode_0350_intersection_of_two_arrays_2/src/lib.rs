//! LeetCode 350: Intersection of Two Arrays II.
//! https://leetcode.com/problems/intersection-of-two-arrays-ii/
//!
//! Vrati zajedničke brojeve dva niza, svaki onoliko puta koliko se javlja
//! u oba (manji od dva broja pojavljivanja), bilo kojim redom. Dužine su od
//! 1 do 1000, vrednosti od 0 do 1000.

pub mod count_table;
pub mod crossing_out;
pub mod gallop;
pub mod hash_map;
pub mod two_pointers;

pub type Solution = fn(Vec<i32>, Vec<i32>) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 5] = [
    ("crossing_out", crossing_out::intersect),
    ("two_pointers", two_pointers::intersect),
    ("gallop", gallop::intersect),
    ("hash_map", hash_map::intersect),
    ("count_table", count_table::intersect),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Red u odgovoru nije važan, pa se poredi uređen. Presek je isti i kad
    /// nizovi zamene mesta.
    fn check(a: &[i32], b: &[i32], expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            for (x, y) in [(a, b), (b, a)] {
                let mut got = solve(x.to_vec(), y.to_vec());
                got.sort_unstable();
                assert_eq!(got, expected, "{name}: {x:?} {y:?}");
            }
        }
    }

    /// Uzor po definiciji: za svaku vrednost manji od dva broja.
    fn expected(a: &[i32], b: &[i32]) -> Vec<i32> {
        let times = |nums: &[i32], v: i32| nums.iter().filter(|x| **x == v).count();
        (0..=1_000)
            .flat_map(|v| vec![v; times(a, v).min(times(b, v))])
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 2, 1], &[2, 2], &[2, 2]);
        check(&[4, 9, 5], &[9, 4, 9, 8, 4], &[4, 9]);
    }

    #[test]
    fn edges() {
        check(&[7], &[7], &[7]);
        check(&[7], &[8], &[]);
        check(&[3; 20], &[3; 5], &[3; 5]);
        check(&[0, 1000, 0, 1000], &[1000, 0, 0, 0], &[0, 0, 1000]);
        check(&[1, 3, 5], &[2, 4, 6], &[]);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let spread = [3, 20, 1_001][below(3) as usize];
            let mut nums = |longest| {
                let n = 1 + below(longest);
                (0..n).map(|_| below(spread) as i32).collect::<Vec<i32>>()
            };
            let (a, b) = (nums(8), nums(60));
            check(&a, &b, &expected(&a, &b));
        }
    }

    #[test]
    fn longest() {
        let all: Vec<i32> = (1..=1_000).collect();
        let mut back = all.clone();
        back.reverse();
        check(&all, &back, &all);
        check(&[1_000; 1_000], &[1_000; 1_000], &[1_000; 1_000]);
        check(&[0; 1_000], &[1_000; 1_000], &[]);
        let few: Vec<i32> = (0..1_000).map(|i| i % 7).collect();
        let many: Vec<i32> = (0..1_000).map(|i| i % 300).collect();
        check(&few, &many, &expected(&few, &many));
    }

    /// Dodatno pitanje: drugi niz ne staje u memoriju, pa stiže u delovima.
    /// Brojači prvog su jedino što ostaje između dva dela.
    #[test]
    fn second_array_in_chunks() {
        let a: Vec<i32> = (0..1_000).map(|i| i * 7 % 400).collect();
        let b: Vec<i32> = (0..1_000).map(|i| i * 13 % 700).collect();
        for size in [1, 64, 999, 1_000] {
            let mut left = [0_u16; 1001];
            for &x in &a {
                left[x as usize] += 1;
            }
            let mut answer = Vec::new();
            for chunk in b.chunks(size) {
                for &x in chunk {
                    if left[x as usize] > 0 {
                        left[x as usize] -= 1;
                        answer.push(x);
                    }
                }
            }
            answer.sort_unstable();
            assert_eq!(answer, expected(&a, &b), "delovi od {size}");
        }
    }
}
