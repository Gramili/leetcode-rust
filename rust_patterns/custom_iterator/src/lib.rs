//! Custom iterator instead of returning a Vec: termini koji se ponavljaju
//! bez kraja, kao ceo niz do nekog roka, kao struktura koja pamti dokle se
//! stiglo, i kao zatvorenje u `from_fn`.
//!
//! Bez `IntoIterator` za `&Repeat` petlja `for` ne ume da ga obiđe:
//!
//! ```compile_fail,E0277
//! struct Repeat {
//!     start: u32,
//! }
//! let rule = Repeat { start: 3 };
//! for day in &rule {}
//! ```
//!
//! Ako je samo pravilo iterator, petlja ga potroši, pa druge nema:
//!
//! ```compile_fail,E0382
//! struct Repeat {
//!     day: u32,
//! }
//! impl Iterator for Repeat {
//!     type Item = u32;
//!     fn next(&mut self) -> Option<u32> {
//!         self.day += 7;
//!         Some(self.day)
//!     }
//! }
//! let rule = Repeat { day: 3 };
//! for day in rule {
//!     if day > 20 {
//!         break;
//!     }
//! }
//! let again = rule.take(2);
//! ```
//!
//! `impl Iterator` nema ime, pa ne može da stane u `type IntoIter`:
//!
//! ```compile_fail,E0658
//! struct Repeat {
//!     start: u32,
//! }
//! impl<'a> IntoIterator for &'a Repeat {
//!     type Item = u32;
//!     type IntoIter = impl Iterator<Item = u32>;
//!     fn into_iter(self) -> Self::IntoIter {
//!         std::iter::once(self.start)
//!     }
//! }
//! ```
//!
//! Dok obilazak traje, pravilo ne može da se menja:
//!
//! ```compile_fail,E0502
//! use pat_custom_iterator::position::Repeat;
//! let mut rule = Repeat { start: 3, gaps: vec![], skip: vec![] };
//! let mut days = rule.days();
//! rule.skip.push(10);
//! days.next();
//! ```
//!
//! U izdanju 2021 bez `+ '_` potpis prećuti pozajmicu (u 2024 je podrazumevana):
//!
//! ```compile_fail,E0700,edition2021
//! fn days(skip: &Vec<u32>) -> impl Iterator<Item = u32> {
//!     (0..30).filter(move |day| !skip.contains(day))
//! }
//! ```
//!
//! Bez `move` bi zatvorenje gledalo promenljivu funkcije koja se završava:
//!
//! ```compile_fail,E0373
//! fn numbers() -> impl Iterator<Item = u32> {
//!     let mut n = 0;
//!     std::iter::from_fn(|| {
//!         n += 1;
//!         Some(n)
//!     })
//! }
//! ```

pub mod closure;
pub mod eager;
pub mod position;

#[cfg(test)]
mod tests {
    use super::{closure, eager, position};
    use std::cell::Cell;
    use std::iter::{from_fn, successors};
    use std::num::NonZeroU32;
    use std::sync::mpsc::channel;

    fn gaps(list: &[u32]) -> Vec<NonZeroU32> {
        list.iter().filter_map(|&g| NonZeroU32::new(g)).collect()
    }

    type Input<'a> = (u32, &'a [u32], &'a [u32]);

    fn run_eager((start, g, skip): Input, from: u32, n: usize) -> Vec<u32> {
        let rule = eager::Repeat {
            start,
            gaps: gaps(g),
            skip: skip.to_vec(),
        };
        eager::upcoming(&rule, from, n)
    }

    fn by_position((start, g, skip): Input) -> position::Repeat {
        position::Repeat {
            start,
            gaps: gaps(g),
            skip: skip.to_vec(),
        }
    }

    fn by_closure((start, g, skip): Input) -> closure::Repeat {
        closure::Repeat {
            start,
            gaps: gaps(g),
            skip: skip.to_vec(),
        }
    }

    const PAGE: Input = (3, &[3, 4], &[20, 27]);

    /// Drugi termin je posle roka, pa ga niz tiho izostavi.
    #[test]
    fn page_example() {
        assert_eq!(run_eager(PAGE, 22, 2), [24]);
        assert_eq!(position::upcoming(&by_position(PAGE), 22, 2), [24, 31]);
        assert_eq!(closure::upcoming(&by_closure(PAGE), 22, 2), [24, 31]);
    }

    /// Bez razmaka: jedan termin, pa `None`, i posle toga samo `None`.
    #[test]
    fn single_event_ends_and_stays_ended() {
        let rule = by_position((12, &[], &[]));
        let mut days = rule.days();
        assert_eq!(days.next(), Some(12));
        assert_eq!([days.next(), days.next()], [None, None]);

        let rule = by_closure((12, &[], &[]));
        let mut days = closure::days(&rule);
        assert_eq!(days.next(), Some(12));
        assert_eq!([days.next(), days.next()], [None, None]);
        assert_eq!(run_eager((12, &[], &[]), 5, 2), [12]);
    }

    /// Kraj opsega: niz dana se završi, a ne prelije u nulu.
    #[test]
    fn stops_at_the_end_of_u32() {
        let edge: Input = (u32::MAX - 5, &[4], &[]);
        let expected = [u32::MAX - 5, u32::MAX - 1];
        assert_eq!(position::upcoming(&by_position(edge), 0, 9), expected);
        assert_eq!(closure::upcoming(&by_closure(edge), 0, 9), expected);
    }

    /// Dva obilaska istog pravila ne smetaju jedan drugom.
    #[test]
    fn for_loop_borrows_the_rule() {
        let rule = by_position(PAGE);
        let mut seen = Vec::new();
        for day in &rule {
            if day > 12 {
                break;
            }
            seen.push(day);
        }
        assert_eq!(seen, [3, 6, 10]);
        let (mut a, mut b) = (rule.days(), rule.days());
        a.next();
        assert_eq!((a.next(), b.next()), (Some(6), Some(3)));
    }

    /// Adapteri niko nije pisao: dolaze uz `next`.
    #[test]
    fn adapters_come_for_free() {
        let rule = by_position(PAGE);
        assert_eq!(rule.days().find(|day| day % 2 == 1), Some(3));
        assert_eq!(rule.days().step_by(2).nth(1), Some(10));
        let pairs: Vec<_> = rule.days().zip(1..).take(2).collect();
        assert_eq!(pairs, [(3, 1), (6, 2)]);
    }

    /// Lanac pogleda 3, 10, 17 i 24, i tu stane: pravilo nema kraj.
    #[test]
    fn work_stops_with_the_caller() {
        let looked = Cell::new(0);
        let found: Vec<u32> = successors(Some(3), |day| Some(day + 7))
            .inspect(|_| looked.set(looked.get() + 1))
            .skip_while(|&day| day < 12)
            .take(2)
            .collect();
        assert_eq!((found, looked.get()), (vec![17, 24], 4));
    }

    /// Stalan razmak ne traži ništa svoje: `step_by` je dovoljan.
    #[test]
    fn constant_gap_is_step_by() {
        let days: Vec<u32> = (3..=u32::MAX).step_by(7).take(3).collect();
        assert_eq!(days, [3, 10, 17]);
    }

    /// `next` posle `None` sme da nastavi; `fuse` to zaustavi.
    #[test]
    fn none_is_not_always_the_end() {
        let (send, receive) = channel();
        let mut inbox = receive.try_iter();
        assert_eq!(inbox.next(), None);
        send.send(7).unwrap();
        assert_eq!(inbox.next(), Some(7));

        let mut inbox = receive.try_iter().fuse();
        assert_eq!(inbox.next(), None);
        send.send(8).unwrap();
        assert_eq!(inbox.next(), None);
        // Poruka nije nestala, samo je ovaj obilazak završen.
        assert_eq!(receive.try_recv(), Ok(8));
    }

    /// Odbrojavanje sa tačnim `size_hint`-om i bez njega.
    struct Known(u32);
    impl Iterator for Known {
        type Item = u32;
        fn next(&mut self) -> Option<u32> {
            self.0 = self.0.checked_sub(1)?;
            Some(self.0)
        }
        fn size_hint(&self) -> (usize, Option<usize>) {
            (self.0 as usize, Some(self.0 as usize))
        }
    }
    impl ExactSizeIterator for Known {}

    #[test]
    fn size_hint_reserves_once() {
        let mut left = 10_u32;
        let unknown = from_fn(move || {
            left = left.checked_sub(1)?;
            Some(left)
        });
        assert_eq!(unknown.size_hint(), (0, None));
        assert_eq!(unknown.collect::<Vec<u32>>().capacity(), 16);
        // Usput: 4, pa 8, pa 16 mesta.
        for (n, places) in [(1_u32, 4), (4, 4), (5, 8), (8, 8), (9, 16)] {
            let mut left = n;
            let some = from_fn(move || {
                left = left.checked_sub(1)?;
                Some(left)
            });
            assert_eq!(some.collect::<Vec<u32>>().capacity(), places);
        }
        assert_eq!(Known(10).len(), 10);
        assert_eq!(Known(10).collect::<Vec<u32>>().capacity(), 10);

        let rule = by_position(PAGE);
        assert_eq!(rule.days().size_hint(), (0, None));
        assert_eq!(rule.days().take(2).size_hint(), (0, Some(2)));
    }

    /// Lenja rešenja se slažu uvek, a niz samo dok je sve unutar roka.
    #[test]
    fn all_agree_inside_the_horizon() {
        for start in 0..8 {
            for g in [&[3][..], &[3, 4], &[5, 1, 9], &[]] {
                for skip in [&[][..], &[6, 7, 10], &[3]] {
                    for from in 0..40 {
                        let input = (start, g, skip);
                        let a = position::upcoming(&by_position(input), from, 3);
                        let b = closure::upcoming(&by_closure(input), from, 3);
                        assert_eq!(a, b);
                        let near: Vec<u32> = a.into_iter().filter(|&d| d <= 30).collect();
                        assert_eq!(run_eager(input, from, 3), near);
                    }
                }
            }
        }
    }
}
