//! LeetCode 155: Min Stack. https://leetcode.com/problems/min-stack/
//!
//! Napravi stek sa `push(val)`, `pop()`, `top()` i `get_min()`, gde
//! `get_min` vraća najmanji element na steku. Sve četiri operacije treba
//! da budu O(1). `pop`, `top` i `get_min` se zovu samo nad nepraznim
//! stekom; vrednosti su ceo opseg `i32`, a poziva je najviše 3 · 10⁴.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `MinStack`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvršava ceo spisak naredbi.

pub mod btree_counts;
pub mod min_diff;
pub mod pair_stack;
pub mod scan_min;

/// Jedna naredba posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Push(i32),
    Pop,
    Top,
    GetMin,
}

/// Napravi stek, izvrši sve naredbe i vrati rezultate svih `top` i
/// `get_min` poziva, redom.
pub type Runner = fn(&[Op]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |ops: &[Op]| -> Vec<i32> {
            let mut stack = $module::MinStack::new();
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Push(val) => stack.push(val),
                    Op::Pop => stack.pop(),
                    Op::Top => out.push(stack.top()),
                    Op::GetMin => out.push(stack.get_min()),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("scan_min", runner!(scan_min)),
    ("btree_counts", runner!(btree_counts)),
    ("pair_stack", runner!(pair_stack)),
    ("min_diff", runner!(min_diff)),
];

/// Prevodi LeetCode zapis (`["MinStack","push","getMin"]`, `[[],[1],[]]`)
/// u naredbe.
pub fn from_leetcode(names: &[&str], args: &[&[i32]]) -> Vec<Op> {
    assert_eq!(names[0], "MinStack");
    names[1..]
        .iter()
        .zip(&args[1..])
        .map(|(name, a)| match *name {
            "push" => Op::Push(a[0]),
            "pop" => Op::Pop,
            "top" => Op::Top,
            "getMin" => Op::GetMin,
            other => panic!("nepoznata naredba {other}"),
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Očigledno tačan uzor: najmanji se svaki put traži iznova.
    fn reference(ops: &[Op]) -> Vec<i32> {
        let mut stack = Vec::new();
        let mut out = Vec::new();
        for &op in ops {
            match op {
                Op::Push(v) => stack.push(v),
                Op::Pop => {
                    stack.pop();
                }
                Op::Top => out.push(*stack.last().unwrap()),
                Op::GetMin => out.push(*stack.iter().min().unwrap()),
            }
        }
        out
    }

    fn check(ops: &[Op], expected: &[i32]) {
        for (name, run) in SOLUTIONS {
            assert_eq!(run(ops), expected, "{name}: {ops:?}");
        }
    }

    #[test]
    fn leetcode_example() {
        let ops = from_leetcode(
            &[
                "MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin",
            ],
            &[&[], &[-2], &[0], &[-3], &[], &[], &[], &[]],
        );
        // LeetCode izlaz bez null vrednosti: getMin, top, getMin.
        check(&ops, &[-3, 0, -2]);
    }

    #[test]
    fn single_element() {
        use Op::*;
        check(&[Push(7), Top, GetMin, Pop, Push(-1), GetMin], &[7, 7, -1]);
    }

    /// Najmanji je na steku dvaput: posle jednog pop mora da ostane.
    #[test]
    fn repeated_minimum_survives_one_pop() {
        use Op::*;
        let ops = [Push(0), Push(1), Push(0), GetMin, Pop, GetMin, Pop, GetMin];
        check(&ops, &[0, 0, 0]);
        let ops = [Push(2), Push(2), Push(2), Pop, Pop, GetMin, Top];
        check(&ops, &[2, 2]);
    }

    /// Krajnje vrednosti: razlika ne staje u i32.
    #[test]
    fn extreme_values() {
        use Op::*;
        let (lo, hi) = (i32::MIN, i32::MAX);
        let ops = [
            Push(hi),
            Push(lo),
            GetMin,
            Top,
            Pop,
            GetMin,
            Top,
            Push(lo),
            Push(hi),
            Top,
            GetMin,
            Pop,
            Pop,
            GetMin,
        ];
        check(&ops, &[lo, lo, hi, hi, hi, lo, hi]);
    }

    #[test]
    fn falling_then_rising() {
        let mut ops: Vec<Op> = (0..50).rev().map(Op::Push).collect();
        ops.extend((0..50).flat_map(|_| [Op::GetMin, Op::Top, Op::Pop]));
        check(&ops, &reference(&ops));
        let mut ops: Vec<Op> = (0..50).map(Op::Push).collect();
        ops.extend((0..50).flat_map(|_| [Op::GetMin, Op::Top, Op::Pop]));
        check(&ops, &reference(&ops));
    }

    /// Stek se isprazni i napuni iznova: ništa ne sme da ostane od ranije.
    #[test]
    fn empty_and_refill() {
        use Op::*;
        let ops = [Push(-5), Pop, Push(3), GetMin, Push(4), GetMin, Top];
        check(&ops, &[3, 3, 4]);
    }

    fn random_ops(seed: u64, len: usize, spread: u64) -> Vec<Op> {
        let mut s = seed;
        let mut next = move || {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            s
        };
        let mut depth = 0usize;
        let mut ops = Vec::with_capacity(len);
        while ops.len() < len {
            let r = next();
            let op = match r % 5 {
                _ if depth == 0 => Op::Push(0),
                0 | 1 => Op::Push(0),
                2 => Op::Pop,
                3 => Op::Top,
                _ => Op::GetMin,
            };
            let op = match op {
                Op::Push(_) => {
                    depth += 1;
                    // Malo raspon daje mnogo jednakih vrednosti.
                    let v = (r >> 20) % spread;
                    Op::Push(if spread == u64::MAX {
                        (r >> 16) as i32
                    } else {
                        v as i32 - (spread / 2) as i32
                    })
                }
                Op::Pop => {
                    depth -= 1;
                    op
                }
                _ => op,
            };
            ops.push(op);
        }
        ops
    }

    #[test]
    fn random_against_reference() {
        for seed in 1..400u64 {
            let spread = [3, 10, 1000, u64::MAX][seed as usize % 4];
            let ops = random_ops(seed * 7919, 80, spread);
            check(&ops, &reference(&ops));
        }
    }

    /// Najveće ograničenje: 3 · 10⁴ poziva, vrednosti iz celog opsega i32.
    #[test]
    fn largest_inputs() {
        let ops = random_ops(12345, 30_000, u64::MAX);
        check(&ops, &reference(&ops));
        // Sve push pa sve getMin i pop: najdublji mogući stek.
        let mut ops: Vec<Op> = (0..15_000).map(|i| Op::Push(i32::MAX - i)).collect();
        ops.extend((0..7_500).flat_map(|_| [Op::GetMin, Op::Pop]));
        check(&ops, &reference(&ops));
    }
}
