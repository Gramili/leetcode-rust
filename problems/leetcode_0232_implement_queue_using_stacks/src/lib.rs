//! LeetCode 232: Implement Queue using Stacks.
//! https://leetcode.com/problems/implement-queue-using-stacks/
//!
//! Napravi red (`push`, `pop`, `peek`, `empty`) od samo dva steka, i to od
//! običnih radnji steka: stavi na vrh, skini i pogledaj vrh, veličina i da
//! li je prazan. Vrednosti su od 1 do 9, poziva je najviše 100, a `pop` i
//! `peek` se zovu samo nad nepraznim redom. Dodatno pitanje: da li svaka
//! naredba može da bude O(1) u proseku?
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `MyQueue`, a
//! `SOLUTIONS` za svaku daje funkciju koja izvršava ceo spisak naredbi.

pub mod eager_push;
pub mod lazy_transfer;
pub mod round_trip;

/// Red nad `VecDeque`. Nije rešenje, jer ne koristi stekove, nego merilo
/// koliko samo ograničenje košta.
pub mod plain {
    use std::collections::VecDeque;

    #[derive(Default)]
    pub struct MyQueue(VecDeque<i32>);

    impl MyQueue {
        pub fn new() -> Self {
            Self::default()
        }

        pub fn push(&mut self, x: i32) {
            self.0.push_back(x);
        }

        pub fn pop(&mut self) -> i32 {
            self.0.pop_front().unwrap()
        }

        pub fn peek(&self) -> i32 {
            *self.0.front().unwrap()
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
    Peek,
    Empty,
}

/// Napravi red, izvrši naredbe i vrati rezultate svih osim `push`, redom;
/// `empty` daje 1 ili 0.
pub type Runner = fn(&[Op]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |ops: &[Op]| -> Vec<i32> {
            let mut queue = $module::MyQueue::new();
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Push(x) => queue.push(x),
                    Op::Pop => out.push(queue.pop()),
                    Op::Peek => out.push(queue.peek()),
                    Op::Empty => out.push(i32::from(queue.empty())),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("eager_push", runner!(eager_push)),
    ("round_trip", runner!(round_trip)),
    ("lazy_transfer", runner!(lazy_transfer)),
];

/// Merilo, u `bench.json` pod imenom `plain`.
pub const PLAIN: (&str, Runner) = ("plain", runner!(plain));

#[cfg(test)]
mod tests {
    use super::*;
    use Op::*;

    fn check(ops: &[Op], expected: &[i32]) {
        for (name, run) in SOLUTIONS.into_iter().chain([PLAIN]) {
            assert_eq!(run(ops), expected, "{name}: {ops:?}");
        }
    }

    /// Uzor bez ijednog reda i steka: čelo je indeks koji se pomera.
    fn check_against_index(ops: &[Op]) {
        let (mut items, mut front, mut expected) = (Vec::new(), 0, Vec::new());
        for &op in ops {
            match op {
                Push(x) => items.push(x),
                Pop => {
                    expected.push(items[front]);
                    front += 1;
                }
                Peek => expected.push(items[front]),
                Empty => expected.push(i32::from(front == items.len())),
            }
        }
        check(ops, &expected);
    }

    #[test]
    fn leetcode_example() {
        check(&[Push(1), Push(2), Peek, Pop, Empty], &[1, 1, 0]);
    }

    #[test]
    fn small_and_tricky() {
        check(&[Empty], &[1]);
        // Pogled ne sme da skine: dva puta isto, pa tek onda skidanje.
        check(&[Push(7), Peek, Peek, Pop, Empty], &[7, 7, 7, 1]);
        // Upis dok izlazni stek još nije prazan: 3 ne sme ispred 2.
        let ops = [Push(1), Push(2), Pop, Push(3), Pop, Pop, Empty];
        check(&ops, &[1, 2, 3, 1]);
        // Isprazni se pa se puni ponovo.
        let ops = [Push(5), Pop, Empty, Push(6), Push(8), Peek, Pop, Pop];
        check(&ops, &[5, 1, 6, 6, 8]);
        // Svi elementi u izlaznom steku, ulazni prazan: red nije prazan.
        check(&[Push(4), Push(9), Peek, Empty, Pop, Empty], &[4, 0, 4, 0]);
    }

    /// Svaki dozvoljen raspored do devet naredbi `push`, `pop` i `peek`.
    #[test]
    fn every_short_sequence() {
        fn extend(ops: &mut Vec<Op>, pushed: i32, size: usize) {
            check_against_index(ops);
            if ops.len() == 9 {
                return;
            }
            ops.push(Push(pushed + 1));
            extend(ops, pushed + 1, size + 1);
            ops.pop();
            if size > 0 {
                for (op, left) in [(Pop, size - 1), (Peek, size)] {
                    ops.push(op);
                    extend(ops, pushed, left);
                    ops.pop();
                }
            }
        }
        extend(&mut Vec::new(), 0, 0);
    }

    #[test]
    fn random_at_the_limit() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut next = move |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        for _ in 0..3_000 {
            let (pushes, mut size) = (1 + next(4), 0);
            let ops: Vec<Op> = (0..100)
                .map(|_| match next(4 + pushes) {
                    0 | 1 if size > 0 => {
                        size -= 1;
                        Pop
                    }
                    2 if size > 0 => Peek,
                    3 => Empty,
                    _ => {
                        size += 1;
                        Push(1 + next(9) as i32)
                    }
                })
                .collect();
            check_against_index(&ops);
        }
    }
}
