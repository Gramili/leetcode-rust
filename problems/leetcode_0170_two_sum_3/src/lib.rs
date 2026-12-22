//! LeetCode 170: Two Sum III - Data structure design.
//! https://leetcode.com/problems/two-sum-iii-data-structure-design/
//!
//! Napravi strukturu `TwoSum` sa `add(number)`, koja dodaje broj, i
//! `find(value)`, koja kaže da li postoje dva dodata broja (na različitim
//! mestima) sa zbirom `value`. Brojevi su u [−10⁵, 10⁵], `value` je ceo
//! opseg `i32`, a poziva je najviše 10⁴.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `TwoSum`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvršava ceo spisak naredbi.

pub mod all_pairs;
pub mod count_map;
pub mod pair_sums;
pub mod sorted_vec;

/// Jedna naredba posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Add(i32),
    Find(i32),
}

/// Napravi strukturu, izvrši sve naredbe i vrati rezultate svih `find`.
pub type Runner = fn(&[Op]) -> Vec<bool>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |ops: &[Op]| -> Vec<bool> {
            let mut two_sum = $module::TwoSum::new();
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Add(number) => two_sum.add(number),
                    Op::Find(value) => out.push(two_sum.find(value)),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("all_pairs", runner!(all_pairs)),
    ("sorted_vec", runner!(sorted_vec)),
    ("count_map", runner!(count_map)),
    ("pair_sums", runner!(pair_sums)),
];

/// Prevodi LeetCode zapis (`["TwoSum","add","find"]`, `[[],[1],[2]]`)
/// u naredbe.
pub fn from_leetcode(names: &[&str], args: &[&[i32]]) -> Vec<Op> {
    assert_eq!(names[0], "TwoSum");
    names[1..]
        .iter()
        .zip(&args[1..])
        .map(|(name, a)| match *name {
            "add" => Op::Add(a[0]),
            "find" => Op::Find(a[0]),
            other => panic!("nepoznata naredba {other}"),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Nezavisan uzor: uređena mapa broj → broj primeraka, račun u i64.
    fn reference(ops: &[Op]) -> Vec<bool> {
        let mut counts = std::collections::BTreeMap::<i64, u32>::new();
        let mut out = Vec::new();
        for &op in ops {
            match op {
                Op::Add(x) => *counts.entry(i64::from(x)).or_default() += 1,
                Op::Find(v) => out.push(counts.iter().any(|(&a, &c)| {
                    let b = i64::from(v) - a;
                    if b == a {
                        c >= 2
                    } else {
                        counts.contains_key(&b)
                    }
                })),
            }
        }
        out
    }

    fn check(ops: &[Op], expected: &[bool]) {
        for (name, run) in SOLUTIONS {
            assert_eq!(run(ops), expected, "{name}: {ops:?}");
        }
    }

    #[test]
    fn leetcode_example() {
        let ops = from_leetcode(
            &["TwoSum", "add", "add", "add", "find", "find"],
            &[&[], &[1], &[3], &[5], &[4], &[7]],
        );
        check(&ops, &[true, false]);
    }

    /// Polovina se traži dvaput: jedan primerak nije dovoljan.
    #[test]
    fn same_number_needs_two_copies() {
        use Op::*;
        check(&[Add(3), Find(6), Add(3), Find(6)], &[false, true]);
        check(&[Add(0), Find(0), Add(0), Find(0)], &[false, true]);
        check(&[Find(0), Find(5)], &[false, false]);
        check(&[Add(5), Find(5), Find(10)], &[false, false]);
    }

    /// value iz celog opsega i32: value − x ne staje u i32.
    #[test]
    fn extreme_values() {
        use Op::*;
        let ops = [
            Add(-100_000),
            Add(100_000),
            Add(-100_000),
            Find(i32::MAX),
            Find(i32::MIN),
            Find(0),
            Find(-200_000),
            Find(200_000),
            Find(-200_001),
        ];
        check(&ops, &[false, false, true, true, false, false]);
    }

    fn random_ops(seed: u64, len: usize, spread: u64) -> Vec<Op> {
        let mut s = seed;
        let mut next = move || {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            s
        };
        let half = (spread / 2) as i64;
        (0..len)
            .map(|_| {
                let r = next();
                let v = ((r >> 8) % spread) as i64 - half;
                if r % 3 == 0 {
                    Op::Find((2 * v + (r >> 40) as i64 % 3 - 1) as i32)
                } else {
                    Op::Add(v as i32)
                }
            })
            .collect()
    }

    #[test]
    fn random_against_reference() {
        for seed in 1..400u64 {
            let spread = [3, 10, 100, 200_001][seed as usize % 4];
            let ops = random_ops(seed * 7919, 60, spread);
            check(&ops, &reference(&ops));
        }
    }

    /// Najveće ograničenje: 10⁴ poziva. Svi parovi su ovde O(n²) po
    /// find, pa se njihov odgovor proverava samo na manjem ulazu iznad.
    #[test]
    fn largest_inputs() {
        let mut long = vec![random_ops(12345, 10_000, 200_001)];
        let mut ops: Vec<Op> = (0..2_000).map(|i| Op::Add(i * 100 - 100_000)).collect();
        ops.extend((0..2_000).map(|i| Op::Find(i * 97 - 90_000)));
        long.push(ops);
        for ops in long {
            let expected = reference(&ops);
            for (name, run) in SOLUTIONS.iter().filter(|(name, _)| *name != "all_pairs") {
                assert_eq!(run(&ops), expected, "{name}");
            }
        }
    }
}
