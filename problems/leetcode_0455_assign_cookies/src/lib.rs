//! LeetCode 455: Assign Cookies.
//! https://leetcode.com/problems/assign-cookies/
//!
//! Dete i traži kolač veličine bar `g[i]`, a kolač j je veličine `s[j]`.
//! Svako dete dobija najviše jedan kolač. Koliko dece najviše može da bude
//! zadovoljno? Dece je od 1 do 3·10^4, kolača od 0 do 3·10^4, a vrednosti
//! su od 1 do 2^31 − 1.

pub mod each_cookie;
pub mod smallest_enough;
pub mod two_pointers;

pub type Solution = fn(Vec<i32>, Vec<i32>) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("each_cookie", each_cookie::find_content_children),
    ("smallest_enough", smallest_enough::find_content_children),
    ("two_pointers", two_pointers::find_content_children),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(g: &[i32], s: &[i32], expected: i32) {
        for (name, solve) in SOLUTIONS {
            let (few_g, few_s) = (&g[..g.len().min(20)], &s[..s.len().min(20)]);
            let got = solve(g.to_vec(), s.to_vec());
            assert_eq!(got, expected, "{name}: {few_g:?}, {few_s:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3], &[1, 1], 1);
        check(&[1, 2], &[1, 2, 3], 2);
    }

    #[test]
    fn borders() {
        check(&[1], &[], 0);
        check(&[2], &[1], 0);
        check(&[2], &[2], 1);
        check(&[i32::MAX], &[i32::MAX], 1);
        check(&[i32::MAX, 1], &[i32::MAX - 1, i32::MAX], 2);
        // jednaki sa obe strane
        check(&[3, 3, 3, 3], &[3, 3, 2, 3], 3);
        // kolača više nego dece, i obrnuto
        check(&[5], &[9, 9, 9], 1);
        check(&[9, 9, 9], &[9], 1);
        // prvi dovoljan umesto najmanjeg dovoljnog bi dao 3
        check(&[5, 2, 7, 3, 9, 4], &[8, 5, 1, 4, 3], 4);
    }

    /// Uzor bez pravila: za svako dete svaki slobodan kolač ili nijedan.
    fn expected(g: &[i32], s: &[i32]) -> i32 {
        let sets = 1_usize << s.len();
        // best[skup potrošenih kolača] za decu do sada; −1 je nedostižno
        let mut best = vec![-1; sets];
        best[0] = 0;
        for &need in g {
            let mut next = best.clone();
            for (used, &so_far) in best.iter().enumerate() {
                for (j, &size) in s.iter().enumerate() {
                    if so_far >= 0 && size >= need && used >> j & 1 == 0 {
                        let with = &mut next[used | 1 << j];
                        *with = (*with).max(so_far + 1);
                    }
                }
            }
            best = next;
        }
        best.into_iter().max().unwrap()
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }
        fn numbers(&mut self, n: usize, top: usize) -> Vec<i32> {
            (0..n).map(|_| 1 + self.below(top) as i32).collect()
        }
    }

    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        for _ in 0..10_000 {
            let (m, n, top) = (1 + rng.below(7), rng.below(8), 1 + rng.below(12));
            let (g, s) = (rng.numbers(m, top), rng.numbers(n, top));
            check(&g, &s, expected(&g, &s));
        }
    }

    /// Najviše dece i kolača. Kvadratno rešenje se proverava na desetini.
    #[test]
    fn largest() {
        for n in [3_000, 30_000] {
            large(n);
        }
    }

    fn large(n: usize) {
        let check = |g: &[i32], s: &[i32], expected: i32| {
            for (name, solve) in &SOLUTIONS[usize::from(n > 3_000)..] {
                assert_eq!(solve(g.to_vec(), s.to_vec()), expected, "{name}: {n}");
            }
        };
        let most = i32::MAX as usize;
        // svakom detetu tačno njegov kolač, u obrnutom redu
        let up: Vec<i32> = (1..=n as i32).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        check(&up, &down, n as i32);
        // svi kolači za jedan premali za najzahtevnije dete
        check(&vec![i32::MAX; n], &vec![i32::MAX - 1; n], 0);
        let mut rng = Rng(42);
        let (g, s) = (rng.numbers(n, most), rng.numbers(n, most));
        // Uzor za veliko n: Holov uslov. Broj dece bez kolača je najveći
        // manjak, preko svih granica „deca koja traže bar x“.
        let mut lack = 0;
        let (mut a, mut b) = (g.clone(), s.clone());
        a.sort_unstable();
        b.sort_unstable();
        for (i, &x) in a.iter().enumerate() {
            let children = n - i;
            let cookies = n - b.partition_point(|&size| size < x);
            lack = lack.max(children.saturating_sub(cookies));
        }
        check(&g, &s, (n - lack) as i32);
    }
}
