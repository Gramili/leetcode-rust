//! LeetCode 307: Range Sum Query - Mutable.
//! https://leetcode.com/problems/range-sum-query-mutable/
//!
//! Dat je niz `nums`. Napravi strukturu sa dve operacije, izmešane bilo
//! kojim redom: `update(index, val)` upisuje novu vrednost, a
//! `sum_range(left, right)` vraća zbir od `left` do `right`, sa oba kraja.
//! Brojeva je od 1 do 30.000, vrednosti od -100 do 100, a poziva obe
//! funkcije zajedno najviše 30.000.

pub mod blocks;
pub mod fenwick;
pub mod plain;
pub mod prefix;
pub mod segment;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    /// Mesto i nova vrednost.
    Update(i32, i32),
    /// Od, do, sa oba kraja.
    Sum(i32, i32),
}

/// Napravi strukturu, izvrši pozive redom i vrati sve tražene zbirove.
pub type Runner = fn(Vec<i32>, &[Call]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |nums: Vec<i32>, calls: &[Call]| {
            let mut array = $module::NumArray::new(nums);
            let mut sums = Vec::new();
            for &call in calls {
                match call {
                    Call::Update(index, val) => array.update(index, val),
                    Call::Sum(left, right) => sums.push(array.sum_range(left, right)),
                }
            }
            sums
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 5] = [
    ("plain", runner!(plain)),
    ("prefix", runner!(prefix)),
    ("blocks", runner!(blocks)),
    ("segment", runner!(segment)),
    ("fenwick", runner!(fenwick)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use Call::{Sum, Update};

    /// Prost oblik: svaki zbir iz početka, u `i64`.
    fn simple(nums: &[i32], calls: &[Call]) -> Vec<i32> {
        let mut now = nums.to_vec();
        let mut out = Vec::new();
        for &call in calls {
            match call {
                Update(index, val) => now[index as usize] = val,
                Sum(left, right) => {
                    let mut total = 0i64;
                    for i in left..=right {
                        total += i64::from(now[i as usize]);
                    }
                    out.push(i32::try_from(total).unwrap());
                }
            }
        }
        out
    }

    fn check(nums: &[i32], calls: &[Call]) {
        let expected = simple(nums, calls);
        for (name, run) in SOLUTIONS {
            let got = run(nums.to_vec(), calls);
            assert!(got == expected, "{name}, n = {}", nums.len());
        }
    }

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }
        fn value(&mut self) -> i32 {
            self.below(201) as i32 - 100
        }
        fn calls(&mut self, n: usize, count: usize) -> Vec<Call> {
            (0..count)
                .map(|_| {
                    let (a, b) = (self.below(n) as i32, self.below(n) as i32);
                    match self.below(2) {
                        0 => Update(a, self.value()),
                        _ => Sum(a.min(b), a.max(b)),
                    }
                })
                .collect()
        }
    }

    #[test]
    fn leetcode_example() {
        let calls = [Sum(0, 2), Update(1, 2), Sum(0, 2)];
        assert_eq!(simple(&[1, 3, 5], &calls), [9, 8]);
        check(&[1, 3, 5], &calls);
    }

    #[test]
    fn edges() {
        check(&[7], &[Sum(0, 0), Update(0, -7), Sum(0, 0)]);
        check(&[1, 2], &[]);
        check(&[1, 2], &[Sum(1, 1), Sum(0, 0), Sum(0, 1)]);
        // Ista vrednost, pa više izmena istog mesta: računa se poslednja.
        let calls = [Update(1, 5), Update(1, 5), Update(1, 9), Sum(0, 2)];
        check(&[1, 5, 2], &calls);
    }

    /// Svaki deo svakog kratkog niza, pre i posle izmene svakog mesta.
    #[test]
    fn every_range_of_short_arrays() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for n in 1..=40 {
            let nums: Vec<i32> = (0..n).map(|_| random.value()).collect();
            let all = |calls: &mut Vec<Call>| {
                for left in 0..n {
                    calls.extend((left..n).map(|right| Sum(left, right)));
                }
            };
            let mut calls = Vec::new();
            all(&mut calls);
            for at in 0..n {
                calls.push(Update(at, random.value()));
                all(&mut calls);
            }
            check(&nums, &calls);
        }
    }

    #[test]
    fn random_calls() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..3_000 {
            let n = 1 + random.below(200);
            let nums: Vec<i32> = (0..n).map(|_| random.value()).collect();
            let calls = random.calls(n, 40);
            check(&nums, &calls);
        }
    }

    /// Dva puta kroz Fenwick tree se uvek sretnu na istom polju, pa se
    /// ostatak ne mora ni dodati ni oduzeti.
    #[test]
    fn paths_meet() {
        for from in 0..600usize {
            for to in from..600 {
                let (mut lo, mut hi) = (from, to);
                while hi > lo {
                    hi &= hi - 1;
                }
                while lo > hi {
                    lo &= lo - 1;
                }
                assert_eq!(lo, hi, "{from}..{to}");
            }
        }
    }

    /// Brojevi iz tabele na stranici: koliko polja u najgorem slučaju dira
    /// jedan poziv nad 30.000 brojeva. Za zbirove su to granice nađene
    /// pregledom svih delova, a test proverava samo da je broj dostignut.
    #[test]
    fn worst_counts() {
        let n = 30_000usize;
        let fenwick_sum = |mut lo: usize, mut hi: usize| {
            let mut count = 0;
            while lo != hi {
                let far = if hi > lo { &mut hi } else { &mut lo };
                *far &= *far - 1;
                count += 1;
            }
            count
        };
        let segment_sum = |lo: usize, hi: usize| {
            let (mut lo, mut hi, mut count) = (lo + n, hi + n, 0);
            while lo < hi {
                count += lo % 2 + hi % 2;
                lo = lo.div_ceil(2);
                hi /= 2;
            }
            count
        };
        let size = 174;
        let block_sum = |lo: usize, hi: usize| {
            let (first, last) = (lo.div_ceil(size), hi / size);
            assert!(first < last);
            first * size - lo + last - first + hi - last * size
        };
        assert_eq!(fenwick_sum(16_383, 24_575), 28);
        assert_eq!(segment_sum(2_769, 27_343), 27);
        assert_eq!(block_sum(1, 29_927), 516);
        let add_steps = |at: usize| {
            std::iter::successors(Some(at + 1), |i| Some(i + (i & i.wrapping_neg())))
                .take_while(|&i| i <= n)
                .count()
        };
        assert_eq!((0..n).map(add_steps).max(), Some(15));
        let climb = |at: usize| (at + n).ilog2() + 1;
        assert_eq!((0..n).map(climb).max(), Some(16));
    }

    #[test]
    fn largest() {
        let n = 30_000;
        // Najveći mogući zbir je tri miliona, pa i32 ima dovoljno mesta.
        let ends = [
            Sum(0, n - 1),
            Update(0, -100),
            Update(n - 1, -100),
            Sum(0, n - 1),
        ];
        assert_eq!(simple(&vec![100; n as usize], &ends)[0], 3_000_000);
        check(&vec![100; n as usize], &ends);
        check(&vec![-100; n as usize], &ends);
        let mut random = Random(77);
        let nums: Vec<i32> = (0..n).map(|_| random.value()).collect();
        let calls = random.calls(n as usize, 3_000);
        check(&nums, &calls);
    }
}
