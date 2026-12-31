//! No side effects in map: brojevi i listići za ljude u redu. Izmena u
//! `map`-u se izvrši onoliko puta i onim redom koliko lanac traži, pa
//! je pored nje ista funkcija sa petljom, i lanac koji samo računa.
//!
//! Lanac koji niko ne troši ne uradi ništa, i prevodilac to javlja:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! let mut printer = vec![];
//! [1, 2].iter().map(|n| printer.push(*n + 1));
//! ```
//!
//! Zatvorenje u `map`-u koje ne vraća ništa ima i posebno upozorenje:
//!
//! ```compile_fail
//! #![deny(map_unit_fn)]
//! #![allow(unused_must_use)]
//! let mut printer = vec![];
//! [1, 2].iter().map(|n| printer.push(*n + 1));
//! ```
//!
//! Kad zatvorenje vrati vrednost, a lanac neko troši, sve ćuti, iako
//! je izvršen samo prvi od dva koraka:
//!
//! ```
//! #![deny(warnings)]
//! let mut printer = vec![];
//! let first = [1, 2].iter().map(|n| { printer.push(*n); n * 10 }).next();
//! assert_eq!((first, printer), (Some(10), vec![1]));
//! ```
//!
//! Ćuti i kad se rezultat baci pomoću `let _`:
//!
//! ```
//! #![deny(warnings)]
//! let mut printer: Vec<i32> = vec![];
//! let _ = [1, 2].iter().map(|n| { printer.push(*n); n * 10 });
//! assert!(printer.is_empty());
//! ```
//!
//! `scan` pamti stanje između koraka, i zato ne može unazad:
//!
//! ```compile_fail,E0277
//! let sums = [3, 4].iter().scan(0, |sum, n| {
//!     *sum += n;
//!     Some(*sum)
//! });
//! let _ = sums.rev();
//! ```
//!
//! Lanac koji menja spolja uzetu promenljivu ne može da se umnoži:
//!
//! ```compile_fail,E0277
//! let mut last = 0;
//! let tickets = [1, 2].iter().map(|n| { last += 1; n + last });
//! let _ = tickets.clone();
//! ```

pub mod for_loop;
pub mod in_map;
pub mod pure_chain;

#[cfg(test)]
mod tests {
    use super::{for_loop, in_map, pure_chain};

    type Arrive = fn(&[&str], usize, &mut Vec<String>) -> Vec<String>;

    /// Vraća (tabla, listići).
    fn run(f: Arrive, names: &[&str], shown: usize) -> (Vec<String>, Vec<String>) {
        let mut printer = vec![];
        let board = f(names, shown, &mut printer);
        (board, printer)
    }

    const NAMES: [&str; 4] = ["Ana", "Boris", "Vera", "Goran"];

    #[test]
    fn page_example() {
        let (board, printer) = run(in_map::arrive, &NAMES, 2);
        assert_eq!(board, ["1 Goran", "2 Vera"]);
        assert_eq!(printer, ["1 Goran", "2 Vera"]);
        for f in [for_loop::arrive as Arrive, pure_chain::arrive] {
            let (board, printer) = run(f, &NAMES, 2);
            assert_eq!(board, ["4 Goran", "3 Vera"]);
            assert_eq!(printer, ["1 Ana", "2 Boris", "3 Vera", "4 Goran"]);
        }
    }

    /// Prvo rešenje je tačno samo kad je u redu jedan, i tabla ga
    /// prikaže, ili kad nema nikoga.
    #[test]
    fn every_size() {
        for n in 0..=4 {
            for shown in 0..=6 {
                let names = &NAMES[..n];
                let good = run(for_loop::arrive, names, shown);
                assert_eq!(good.1.len(), n);
                assert_eq!(good.0.len(), n.min(shown));
                assert_eq!(run(pure_chain::arrive, names, shown), good);
                let naive = run(in_map::arrive, names, shown);
                assert_eq!(naive.1.len(), n.min(shown));
                assert_eq!(naive == good, n == 0 || (n == 1 && shown > 0));
            }
        }
    }

    /// Koje elemente zatvorenje vidi, i kojim redom.
    macro_rules! seen {
        (|$chain:ident| $use:expr) => {{
            let mut seen = vec![];
            {
                let $chain = [1, 2, 3, 4].iter().map(|n| {
                    seen.push(*n);
                    *n
                });
                let _ = $use;
            }
            seen
        }};
    }

    #[test]
    fn who_pulls_the_chain() {
        assert_eq!(seen!(|c| c), []);
        assert_eq!(seen!(|c| c.len()), []);
        assert_eq!(seen!(|c| c.collect::<Vec<_>>()), [1, 2, 3, 4]);
        assert_eq!(seen!(|c| c.take(2).collect::<Vec<_>>()), [1, 2]);
        assert_eq!(seen!(|c| { c }.any(|n| n == 2)), [1, 2]);
        assert_eq!(seen!(|c| c.rev().collect::<Vec<_>>()), [4, 3, 2, 1]);
        // Da bi `take(2)` išao unazad, prvo mora da odbaci 4 i 3.
        let back = seen!(|c| c.take(2).rev().collect::<Vec<_>>());
        assert_eq!(back, [4, 3, 2, 1]);
        // I preskočeni se računaju.
        assert_eq!(seen!(|c| c.skip(2).collect::<Vec<_>>()), [1, 2, 3, 4]);
    }

    /// `zip` prvo pita levog. Kad desni nema više, levi je već dao
    /// jedan element koji se nigde ne vidi.
    #[test]
    fn zip_takes_one_too_many() {
        let left = seen!(|c| c.zip("ab".chars()).collect::<Vec<_>>());
        assert_eq!(left, [1, 2, 3]);
        let right = seen!(|c| "ab".chars().zip(c).collect::<Vec<_>>());
        assert_eq!(right, [1, 2]);
        // Između dva niza biblioteka unapred zna kraću dužinu.
        let slices = seen!(|c| c.zip(&['a', 'b']).collect::<Vec<_>>());
        assert_eq!(slices, [1, 2]);
    }

    /// `for_each` je potrošač: izvrši se odmah i ceo.
    #[test]
    fn for_each_runs_now() {
        let mut printer = vec![];
        (1..).take(3).for_each(|n| printer.push(n));
        assert_eq!(printer, [1, 2, 3]);
    }

    /// `inspect` vidi samo ono što ostatak lanca zatraži.
    #[test]
    fn inspect_is_lazy_too() {
        let mut log = vec![];
        let found = (1..9).inspect(|n| log.push(*n)).find(|n| n % 3 == 0);
        assert_eq!((found, log), (Some(3), vec![1, 2, 3]));
    }

    /// Kad vrednost zavisi od prethodnih, stanje drži `scan`.
    #[test]
    fn scan_keeps_the_state() {
        let sums = [3, 4, 5].iter().scan(0, |sum, n| {
            *sum += n;
            Some(*sum)
        });
        assert_eq!(sums.collect::<Vec<_>>(), [3, 7, 12]);
    }

    /// Čist lanac se računa ponovo i svaki put da isto.
    #[test]
    fn pure_chain_can_run_twice() {
        let mut calls = std::cell::Cell::new(0);
        let tickets = NAMES.iter().enumerate().map(|(i, name)| {
            calls.set(calls.get() + 1);
            format!("{} {name}", i + 1)
        });
        let ahead: Vec<_> = tickets.clone().collect();
        let mut back: Vec<_> = tickets.rev().collect();
        back.reverse();
        assert_eq!(ahead, back);
        // Cena: svaki tekst je napravljen dvaput.
        assert_eq!(*calls.get_mut(), 8);
    }
}
