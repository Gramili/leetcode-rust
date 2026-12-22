//! Enum, dyn or generics for dispatch: filteri iz podešavanja, redom.
//! Generička funkcija, `Box<dyn Filter>` i `enum` sa `match`.
//!
//! Generički spisak prima samo jednu vrstu:
//!
//! ```compile_fail,E0308
//! use pat_dispatch::generic::{Plus, Times, run};
//! run(&[Plus(3), Times(2)], 4);
//! ```
//!
//! `impl Filter` kao povratni tip je takođe jedan jedini tip:
//!
//! ```compile_fail,E0308
//! use pat_dispatch::generic::{Filter, Plus, Times};
//! fn make(add: bool) -> impl Filter {
//!     if add { Plus(3) } else { Times(2) }
//! }
//! ```
//!
//! Goli `dyn Filter` nema poznatu veličinu, pa mora iza pokazivača:
//!
//! ```compile_fail,E0277
//! use pat_dispatch::dynamic::{Filter, Plus};
//! let all: Vec<dyn Filter> = Vec::new();
//! ```
//!
//! Metoda koja vraća `Self` ne može u tabelu:
//!
//! ```compile_fail,E0038
//! trait Copyable {
//!     fn copy(&self) -> Self;
//! }
//! fn all(items: &[Box<dyn Copyable>]) {}
//! ```
//!
//! Ne može ni generička metoda:
//!
//! ```compile_fail,E0038
//! trait Feed {
//!     fn feed<T: Into<i64>>(&self, x: T);
//! }
//! fn all(items: &[Box<dyn Feed>]) {}
//! ```
//!
//! Sa `where Self: Sized` trait opet sme u `dyn`, ali bez te metode:
//!
//! ```
//! trait Copyable {
//!     fn size(&self) -> usize;
//!     fn copy(&self) -> Self
//!     where
//!         Self: Sized;
//! }
//! struct Note(String);
//! impl Copyable for Note {
//!     fn size(&self) -> usize {
//!         self.0.len()
//!     }
//!     fn copy(&self) -> Self {
//!         Note(self.0.clone())
//!     }
//! }
//! let all: Vec<Box<dyn Copyable>> = vec![Box::new(Note("ab".into()).copy())];
//! assert_eq!(all[0].size(), 2);
//! ```
//!
//! Zaboravljena grana se ne prevodi:
//!
//! ```compile_fail,E0004
//! use pat_dispatch::closed::Filter;
//! fn name(filter: &Filter) -> &str {
//!     match filter {
//!         Filter::Plus(_) => "plus",
//!         Filter::Times(_) => "puta",
//!     }
//! }
//! ```

pub mod closed;
pub mod dynamic;
pub mod generic;

#[cfg(test)]
mod tests {
    use super::{closed, dynamic, generic};

    fn all_three(lines: &[String], start: i64) -> (i64, i64, i64) {
        let (mut plus, mut times, mut at_most) = (vec![], vec![], vec![]);
        for line in lines {
            match closed::parse(line).unwrap() {
                closed::Filter::Plus(n) => plus.push(generic::Plus(n)),
                closed::Filter::Times(n) => times.push(generic::Times(n)),
                closed::Filter::AtMost(n) => at_most.push(generic::AtMost(n)),
            }
        }
        let boxed: Vec<_> = lines.iter().flat_map(|l| dynamic::parse(l)).collect();
        let kinds: Vec<_> = lines.iter().flat_map(|l| closed::parse(l)).collect();
        (
            generic::run_grouped(&plus, &times, &at_most, start),
            dynamic::run(&boxed, start),
            closed::run(&kinds, start),
        )
    }

    fn lines(all: &[&str]) -> Vec<String> {
        all.iter().map(|l| l.to_string()).collect()
    }

    /// Grupisanje po vrsti menja redosled, pa i rezultat.
    #[test]
    fn page_example() {
        let all = lines(&["plus 3", "puta 2", "najviše 20", "plus 1"]);
        assert_eq!(all_three(&all, 4), (16, 15, 15));
    }

    /// Svih 259 spiskova do tri koraka: dyn i enum se uvek slažu.
    #[test]
    fn dyn_and_enum_agree() {
        let steps = [
            "plus 3",
            "plus 1",
            "puta 2",
            "puta 5",
            "najviše 9",
            "najviše 4",
        ];
        let mut all: Vec<Vec<String>> = vec![vec![]];
        let mut from = 0;
        for _ in 0..3 {
            let to = all.len();
            for i in from..to {
                for step in steps {
                    let mut next = all[i].clone();
                    next.push(step.to_string());
                    all.push(next);
                }
            }
            from = to;
        }
        assert_eq!(all.len(), 259);
        for list in &all {
            let (_, boxed, kinds) = all_three(list, 4);
            assert_eq!(boxed, kinds);
        }
    }

    #[test]
    fn bad_lines() {
        for line in ["", "plus", "plus x", "minus 3"] {
            assert!(dynamic::parse(line).is_none());
            assert!(closed::parse(line).is_none());
        }
    }

    /// Nova vrsta izvan modula radi bez ijedne izmene u njemu.
    #[test]
    fn dyn_is_open() {
        struct Negate;
        impl dynamic::Filter for Negate {
            fn apply(&self, x: i64) -> i64 {
                -x
            }
        }
        let all: Vec<Box<dyn dynamic::Filter>> = vec![Box::new(dynamic::Plus(3)), Box::new(Negate)];
        assert_eq!(dynamic::run(&all, 4), -7);
    }

    /// Veličine koje stranica navodi; važe za 64-bitni računar.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        assert_eq!(size_of::<generic::Plus>(), 8);
        assert_eq!(size_of::<Box<generic::Plus>>(), 8);
        assert_eq!(size_of::<Box<dyn dynamic::Filter>>(), 16);
        assert_eq!(size_of::<closed::Filter>(), 16);
    }

    /// Enum je velik koliko i njegova najveća grana.
    #[test]
    fn enum_pays_for_the_biggest() {
        #[allow(dead_code, clippy::large_enum_variant)]
        enum Uneven {
            Small(u8),
            Big([u8; 1000]),
        }
        assert!(size_of::<Uneven>() > 1000);
    }
}
