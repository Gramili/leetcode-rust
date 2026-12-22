//! LeetCode 225: Implement Stack using Queues.
//! https://leetcode.com/problems/implement-stack-using-queues/
//!
//! Napravi stek (`push`, `pop`, `top`, `empty`) od samo dva reda, i to od
//! običnih radnji reda: dodaj na kraj, skini i pogledaj čelo, veličina i
//! da li je prazan. Vrednosti su od 1 do 9, poziva je najviše 100, a `pop`
//! i `top` se zovu samo nad nepraznim stekom. Dodatno pitanje: da li može
//! sa samo jednim redom?
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `MyStack`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvršava ceo spisak naredbi.

pub mod lazy_pop;
pub mod nested;
pub mod rotate;
pub mod small_and_large;

/// Običan stek nad `Vec`-om. Nije rešenje, jer ne koristi redove, nego
/// merilo koliko samo ograničenje košta.
pub mod plain {
    #[derive(Default)]
    pub struct MyStack(Vec<i32>);

    impl MyStack {
        pub fn new() -> Self {
            Self::default()
        }

        pub fn push(&mut self, x: i32) {
            self.0.push(x);
        }

        pub fn pop(&mut self) -> i32 {
            self.0.pop().unwrap()
        }

        pub fn top(&self) -> i32 {
            *self.0.last().unwrap()
        }

        pub fn empty(&self) -> bool {
            self.0.is_empty()
        }
    }
}

/// Jedna naredba posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Push(i32),
    Pop,
    Top,
    Empty,
}

/// Napravi stek, izvrši naredbe i vrati rezultate svih osim `push`, redom;
/// `empty` daje 1 ili 0.
pub type Runner = fn(&[Op]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |ops: &[Op]| -> Vec<i32> {
            let mut stack = $module::MyStack::new();
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Push(x) => stack.push(x),
                    Op::Pop => out.push(stack.pop()),
                    Op::Top => out.push(stack.top()),
                    Op::Empty => out.push(i32::from(stack.empty())),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("lazy_pop", runner!(lazy_pop)),
    ("rotate", runner!(rotate)),
    ("small_and_large", runner!(small_and_large)),
    ("nested", runner!(nested)),
];

/// Merilo, u `bench.json` pod imenom `plain`.
pub const PLAIN: (&str, Runner) = ("plain", runner!(plain));

#[cfg(test)]
mod tests {
    use super::*;
    use Op::*;

    fn check(ops: &[Op], expected: &[i32]) {
        for (name, run) in SOLUTIONS {
            assert_eq!(run(ops), expected, "{name}");
        }
    }

    /// Uzor je običan stek.
    fn check_against_plain(ops: &[Op]) {
        check(ops, &PLAIN.1(ops));
    }

    #[test]
    fn leetcode_example() {
        check(&[Push(1), Push(2), Top, Pop, Empty], &[2, 2, 0]);
    }

    #[test]
    fn small_and_tricky() {
        check(&[Empty], &[1]);
        check(&[Push(7), Top, Pop, Empty], &[7, 7, 1]);
        // Isprazni se pa se puni ponovo: ništa staro ne sme da ostane.
        let ops = [Push(1), Push(2), Pop, Pop, Empty, Push(3), Top, Push(4)];
        check(&ops, &[2, 1, 1, 3]);
        // Vrh se čita odmah posle skidanja.
        let ops = [Push(5), Push(6), Push(7), Pop, Top, Push(8), Pop, Top, Pop];
        check(&ops, &[7, 6, 8, 6, 6]);
        // Dve jednake vrednosti su dva elementa.
        check(&[Push(2), Push(2), Pop, Empty, Pop, Empty], &[2, 0, 2, 1]);
    }

    /// Sve veličine oko mesta gde se mali i veliki red spajaju.
    #[test]
    fn every_depth() {
        for depth in 1..=100 {
            let mut ops: Vec<Op> = (1..=depth).map(Push).collect();
            ops.extend((0..depth).flat_map(|_| [Top, Pop, Empty]));
            check_against_plain(&ops);
        }
    }

    #[test]
    fn random_against_plain() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (pushes, mut depth) = (1 + next(4), 0);
            let ops: Vec<Op> = (0..100)
                .map(|_| match next(4 + pushes) {
                    0 | 1 if depth > 0 => {
                        depth -= 1;
                        Pop
                    }
                    2 if depth > 0 => Top,
                    3 => Empty,
                    _ => {
                        depth += 1;
                        Push(1 + next(9) as i32)
                    }
                })
                .collect();
            check_against_plain(&ops);
        }
    }

    /// Daleko preko ograničenja: redova u redu ima 200.000, pa bi njihovo
    /// rekurzivno brisanje prepunilo stack poziva.
    #[test]
    fn deep_nested_drop() {
        let ops: Vec<Op> = (0..200_000).map(Push).collect();
        assert_eq!(runner!(nested)(&ops), []);
    }
}
