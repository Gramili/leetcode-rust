//! LeetCode 456: 132 Pattern.
//! https://leetcode.com/problems/132-pattern/
//!
//! Postoje li mesta i < j < k za koja je `nums[i] < nums[k] < nums[j]`?
//! Brojeva je od 1 do 2·10^5, a vrednosti su od −10^9 do 10^9.

pub mod all_triples;
pub mod lowest_left;
pub mod monotonic_stack;
pub mod ordered_right;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("all_triples", all_triples::find132pattern),
    ("lowest_left", lowest_left::find132pattern),
    ("ordered_right", ordered_right::find132pattern),
    ("monotonic_stack", monotonic_stack::find132pattern),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check_with(solutions: &[(&str, Solution)], nums: &[i32], expected: bool) {
        for (name, solve) in solutions {
            let shown = &nums[..nums.len().min(20)];
            assert_eq!(solve(nums.to_vec()), expected, "{name}: {shown:?}");
        }
    }

    fn check(nums: &[i32], expected: bool) {
        check_with(&SOLUTIONS, nums, expected);
    }

    #[test]
    fn leetcode_examples() {
        check(&[1, 2, 3, 4], false);
        check(&[3, 1, 4, 2], true);
        check(&[-1, 3, 2, 0], true);
    }

    #[test]
    fn borders() {
        const MOST: i32 = 1_000_000_000;
        check(&[7], false);
        check(&[1, 3], false);
        check(&[1, 3, 2], true);
        check(&[2, 3, 1], false);
        // jednaki brojevi nisu obrazac
        check(&[1, 2, 2], false);
        check(&[1, 3, 1], false);
        check(&[2, 2, 2, 2], false);
        check(&[1, 3, 3, 1], false);
        // krajnje dozvoljene vrednosti
        check(&[-MOST, MOST, MOST - 1], true);
        check(&[-MOST, MOST, -MOST], false);
        // preko dozvoljenog: ceo i32, jer su oznake Option, a ne broj
        check(&[i32::MIN, i32::MAX, i32::MIN + 1], true);
        check(&[i32::MIN, i32::MAX, i32::MIN], false);
        check(&[i32::MAX, i32::MIN, i32::MAX], false);
        // najmanji levo je tek posle prvog mogućeg para
        check(&[7, 8, 2, 3, 9, 4, 1, 7], true);
        // tri različite vrednosti, ali nikad tim redom
        check(&[5, 6, 3, 4, 1, 2], false);
    }

    /// Svi nizovi do dužine 6 sa vrednostima od 0 do 4.
    #[test]
    fn every_short() {
        for n in 1..=6 {
            for code in 0..5_u32.pow(n) {
                let nums: Vec<i32> = (0..n).map(|i| (code / 5_u32.pow(i) % 5) as i32).collect();
                check(&nums, all_triples::find132pattern(nums.clone()));
            }
        }
    }

    struct Rng(u64);
    impl Rng {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }
    }

    /// Slučajan raspored brojeva 0..n bez ijednog obrasca: kad najveći stoji
    /// na mestu p, svi levo od njega moraju da budu veći od svih desno.
    fn without_pattern(n: usize, rng: &mut Rng) -> Vec<i32> {
        let mut nums = vec![0; n];
        // (prvo mesto, broj mesta, najmanja vrednost)
        let mut parts = vec![(0, n, 0)];
        while let Some((at, len, low)) = parts.pop() {
            if len == 0 {
                continue;
            }
            let before = rng.below(len);
            let after = len - 1 - before;
            nums[at + before] = (low + len - 1) as i32;
            parts.push((at, before, low + after));
            parts.push((at + before + 1, after, low));
        }
        nums
    }

    /// Slučajni, i oni bez obrasca u koje je ubačena jedna razmena.
    #[test]
    fn random() {
        let mut rng = Rng(0x9E37_79B9_7F4A_7C15);
        let mut found = [0, 0];
        for round in 0..20_000 {
            let n = 3 + rng.below(18);
            let mut nums = without_pattern(n, &mut rng);
            if round % 3 > 0 {
                let (a, b) = (rng.below(n), rng.below(n));
                nums.swap(a, b);
            }
            if round % 3 == 2 {
                nums.iter_mut().for_each(|x| *x /= 2);
            }
            let want = all_triples::find132pattern(nums.clone());
            found[usize::from(want)] += 1;
            assert!(round % 3 > 0 || !want, "{nums:?}");
            check(&nums, want);
        }
        assert!(found.iter().all(|&times| times > 2_000), "{found:?}");
    }

    /// Najduži niz. Kvadratno i kubno rešenje se proveravaju na kraćem.
    #[test]
    fn largest() {
        let n = 200_000;
        let quick = &SOLUTIONS[2..];
        let mut up: Vec<i32> = (0..n).collect();
        check_with(quick, &up, false);
        let mut down: Vec<i32> = (0..n).rev().collect();
        check_with(quick, &down, false);
        // jedini obrazac je na samom kraju, odnosno na samom početku
        up.swap(n as usize - 1, n as usize - 2);
        check_with(quick, &up, true);
        down[..3].copy_from_slice(&[n, n + 2, n + 1]);
        check_with(quick, &down, true);
        let mut rng = Rng(42);
        check_with(quick, &without_pattern(n as usize, &mut rng), false);
        check_with(&SOLUTIONS[1..], &without_pattern(5_000, &mut rng), false);
        check(&without_pattern(400, &mut rng), false);
    }
}
