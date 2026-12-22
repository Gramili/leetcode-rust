//! LeetCode 284: Peeking Iterator.
//! https://leetcode.com/problems/peeking-iterator/
//!
//! Dat je iterator nad celim brojevima. Napravi `PeekingIterator` koji uz
//! `next()` i `has_next()` ima i `peek()`: vraća sledeći broj, a ne pomera
//! se. Brojeva je od 1 do 1000, vrednosti su od 1 do 1000, poziva najviše
//! 1000, a `next` i `peek` se zovu samo kad broj postoji. Dodatno: kako bi
//! izgledalo za bilo koji tip, a ne samo za cele brojeve?
//!
//! Izvor je ovde bilo koji Rust iterator. On nema `has_next`, nego samo
//! `next` koji vraća `Option`, pa se za kraj ne može pitati bez vađenja.

pub mod collect_all;
pub mod eager;
pub mod lazy;

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Call {
    Next,
    Peek,
    HasNext,
}

/// Napravi iterator nad datim izvorom, izvrši pozive redom i vrati njihove
/// rezultate. `has_next` daje 1 ili 0.
pub type Runner = fn(&mut dyn Iterator<Item = i32>, &[Call]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |source: &mut dyn Iterator<Item = i32>, calls: &[Call]| {
            #[allow(unused_mut)]
            let mut iterator = $module::PeekingIterator::new(source);
            let answer = |call: &Call| match call {
                Call::Next => iterator.next(),
                Call::Peek => iterator.peek(),
                Call::HasNext => i32::from(iterator.has_next()),
            };
            calls.iter().map(answer).collect()
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("collect_all", runner!(collect_all)),
    ("eager", runner!(eager)),
    ("lazy", runner!(lazy)),
];

#[cfg(test)]
mod tests {
    use super::*;
    use Call::{HasNext, Next, Peek};

    /// Prost oblik: niz i mesto u njemu.
    fn simple(values: &[i32], calls: &[Call]) -> Vec<i32> {
        let mut at = 0;
        let mut out = Vec::new();
        for call in calls {
            out.push(match call {
                HasNext => i32::from(at < values.len()),
                _ => values[at],
            });
            at += usize::from(*call == Next);
        }
        out
    }

    fn check(values: &[i32], calls: &[Call]) {
        let expected = simple(values, calls);
        for (name, run) in SOLUTIONS {
            let got = run(&mut values.iter().copied(), calls);
            assert_eq!(got, expected, "{name}: {values:?} {calls:?}");
        }
    }

    #[test]
    fn leetcode_example() {
        let calls = [Next, Peek, Next, Next, HasNext];
        assert_eq!(simple(&[1, 2, 3], &calls), [1, 2, 2, 3, 0]);
        check(&[1, 2, 3], &calls);
    }

    #[test]
    fn repeated_questions() {
        check(&[7], &[Peek, Peek, HasNext, Peek, Next, HasNext, HasNext]);
        check(&[], &[HasNext, HasNext]);
        check(&[5, 5], &[HasNext, Next, Peek, Next, HasNext]);
        check(&[1, 2], &[Next, Next, HasNext]);
        check(&[1, 2], &[]);
    }

    /// Koliko puta je svako rešenje pozvalo `next` izvora.
    #[test]
    fn how_much_is_read() {
        let reads = |calls: &[Call]| {
            SOLUTIONS.map(|(_, run)| {
                let mut count = 0;
                let mut left = 1..=100;
                let mut source = std::iter::from_fn(|| {
                    count += 1;
                    left.next()
                });
                run(&mut source, calls);
                count
            })
        };
        // Redom: sve unapred, jedan unapred, tek na pitanje.
        assert_eq!(reads(&[]), [101, 1, 0]);
        assert_eq!(reads(&[Next, Next]), [101, 3, 2]);
        assert_eq!(reads(&[Next, Next, Peek, HasNext, Peek]), [101, 3, 3]);
    }

    /// Tri stanja polja staju u isto mesta kao i dva.
    #[test]
    fn nested_option_costs_nothing() {
        assert_eq!(size_of::<Option<i32>>(), 8);
        assert_eq!(size_of::<Option<Option<i32>>>(), 8);
    }

    /// Beskonačan izvor: sve unapred ovde nikad ne bi završilo.
    #[test]
    fn endless_source() {
        let mut early = eager::PeekingIterator::new((1..).map(|x| x * x));
        assert_eq!([early.next(), early.peek(), early.next()], [1, 4, 4]);
        let mut late = lazy::PeekingIterator::new((1..).map(|x| x * x));
        assert_eq!([late.next(), late.peek(), late.next()], [1, 4, 4]);
    }

    /// Dodatno pitanje, u obliku koji stoji na stranici: bilo koji tip, bez
    /// kopiranja vrednosti.
    #[test]
    fn any_type() {
        struct Peeking<I: Iterator> {
            source: I,
            upcoming: Option<I::Item>,
        }
        impl<I: Iterator> Peeking<I> {
            fn new(mut source: I) -> Self {
                let upcoming = source.next();
                Peeking { source, upcoming }
            }
            fn peek(&self) -> Option<&I::Item> {
                self.upcoming.as_ref()
            }
        }
        impl<I: Iterator> Iterator for Peeking<I> {
            type Item = I::Item;
            fn next(&mut self) -> Option<I::Item> {
                std::mem::replace(&mut self.upcoming, self.source.next())
            }
        }
        let names = ["Ana", "Bora", "Ceca"].map(String::from);
        let mut names = Peeking::new(names.into_iter());
        assert_eq!(names.peek().map(String::as_str), Some("Ana"));
        assert_eq!(names.next().as_deref(), Some("Ana"));
        assert_eq!(names.by_ref().collect::<Vec<_>>(), ["Bora", "Ceca"]);
        assert!(names.peek().is_none() && names.next().is_none());
    }

    #[test]
    fn random_calls() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..20_000 {
            let values: Vec<i32> = (0..below(12)).map(|_| 1 + below(1_000) as i32).collect();
            let mut left = values.len();
            let mut calls = Vec::new();
            for _ in 0..below(30) {
                calls.push(match below(3) {
                    0 if left > 0 => Next,
                    1 if left > 0 => Peek,
                    _ => HasNext,
                });
                left -= usize::from(calls.last() == Some(&Next));
            }
            check(&values, &calls);
        }
    }

    #[test]
    fn largest() {
        let values: Vec<i32> = (1..=1_000).collect();
        check(&values, &[Next; 1_000]);
        check(&values, &[Peek; 1_000]);
        let calls: Vec<Call> = [HasNext, Peek, Next].repeat(1_000);
        check(&values, &calls);
    }
}
