//! #[must_use]: polica sa koje ne može uvek da se uzme koliko je traženo.
//! Broj koji funkcija vrati može da se zanemari ćutke, uz upozorenje
//! sa oznakom na funkciji, ili uz upozorenje sa oznakom na tipu.
//!
//! Upozorenje nema broj greške, pa svaki doktest ispod ima par: isti
//! program, i samo jedan red drugačiji. Zanemaren `Moved` se javlja:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use pat_must_use::by_type::Shelf;
//! let mut shelf = Shelf { count: 3, limit: 8 };
//! shelf.take(5);
//! ```
//!
//! Upotrebljen ne:
//!
//! ```
//! #![deny(unused_must_use)]
//! use pat_must_use::by_type::Shelf;
//! let mut shelf = Shelf { count: 3, limit: 8 };
//! assert_eq!(shelf.take(5).done, 3);
//! ```
//!
//! Oznaka na funkciji važi samo za nju. `take` se javlja:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use pat_must_use::by_function::Shelf;
//! let mut shelf = Shelf { count: 3, limit: 8 };
//! shelf.take(5);
//! ```
//!
//! `put` bez oznake prolazi, a prolazi i sve bez ijedne oznake:
//!
//! ```
//! #![deny(unused_must_use)]
//! use pat_must_use::{by_function, silent};
//! let mut shelf = by_function::Shelf { count: 3, limit: 8 };
//! shelf.put(9);
//! let mut shelf = silent::Shelf { count: 3, limit: 8 };
//! shelf.take(5);
//! shelf.put(9);
//! ```
//!
//! Kroz upitnik prođe oznaka sa tipa:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! use pat_must_use::by_type::Moved;
//! fn take(n: u32) -> Result<Moved, String> {
//!     Ok(Moved { done: n })
//! }
//! fn run() -> Result<(), String> {
//!     take(5)?;
//!     Ok(())
//! }
//! ```
//!
//! a oznaka sa funkcije ne, jer je ona potrošena na `Result`:
//!
//! ```
//! #![deny(unused_must_use)]
//! #[must_use = "može da uzme manje"]
//! fn take(n: u32) -> Result<u32, String> {
//!     Ok(n)
//! }
//! fn run() -> Result<(), String> {
//!     take(5)?;
//!     Ok(())
//! }
//! ```
//!
//! Mesta na kojima se ni `Moved` ne javlja:
//!
//! ```
//! #![deny(unused_must_use)]
//! use pat_must_use::by_type::{Moved, Shelf};
//! struct Report {
//!     moved: Moved,
//! }
//! fn report(shelf: &mut Shelf) -> Report {
//!     Report { moved: shelf.take(1) }
//! }
//! let mut shelf = Shelf { count: 3, limit: 8 };
//! let _ = shelf.take(1);
//! drop(shelf.take(1));
//! Some(shelf.take(1));
//! shelf.take(1).done;
//! report(&mut shelf);
//! ```
//!
//! Oznaka na funkciji u trait-u važi za sve koji ga implementiraju:
//!
//! ```compile_fail
//! #![deny(unused_must_use)]
//! trait Store {
//!     #[must_use]
//!     fn take(&mut self, n: u32) -> u32;
//! }
//! struct Endless;
//! impl Store for Endless {
//!     fn take(&mut self, n: u32) -> u32 {
//!         n
//!     }
//! }
//! Endless.take(5);
//! ```

pub mod by_function;
pub mod by_type;
pub mod silent;

#[cfg(test)]
mod tests {
    use super::{by_function, by_type, silent};
    use std::io::Write;

    /// (+n je vraćanje na policu, -n uzimanje). Vraća (knjiga, polica).
    macro_rules! run {
        ($module:ident, $count:expr, $limit:expr, $moves:expr) => {{
            let mut shelf = $module::Shelf {
                count: $count,
                limit: $limit,
            };
            let moves: Vec<$module::Move> = $moves
                .iter()
                .map(|&n: &i32| match n {
                    n if n < 0 => $module::Move::Take(n.unsigned_abs()),
                    n => $module::Move::Put(n.unsigned_abs()),
                })
                .collect();
            let book = $module::day(&mut shelf, &moves);
            (book, shelf.count)
        }};
    }

    /// Ista polica, tri različite knjige.
    #[test]
    fn page_example() {
        let moves = [-5, 9, -2];
        assert_eq!(run!(silent, 3, 8, moves), (5, 6));
        assert_eq!(run!(by_function, 3, 8, moves), (7, 6));
        assert_eq!(run!(by_type, 3, 8, moves), (6, 6));
    }

    /// Dve greške se ponište, pa knjiga slučajno izgleda ispravno.
    #[test]
    fn errors_can_cancel() {
        assert_eq!(run!(silent, 3, 8, [-5, 10]), (8, 8));
        assert_eq!(run!(by_function, 3, 8, [-5, 10]), (10, 8));
    }

    /// Kad se vraćeno koristi, knjiga i polica su uvek iste.
    #[test]
    fn book_matches_shelf_for_every_day() {
        for count in 0..=4 {
            for a in -6..=6 {
                for b in -6..=6 {
                    let (book, shelf) = run!(by_type, count, 4, [a, b]);
                    assert_eq!(book, i64::from(shelf));
                    // Bez vraćanja na policu ni oznaka na `take` ne greši.
                    if a <= 0 && b <= 0 {
                        let (book, shelf) = run!(by_function, count, 4, [a, b]);
                        assert_eq!(book, i64::from(shelf));
                    }
                }
            }
        }
    }

    /// `write` sme da upiše manje; `write_all` nastavlja dok ne upiše sve.
    #[test]
    fn write_may_be_partial() {
        struct Slow(Vec<u8>);
        impl Write for Slow {
            fn write(&mut self, bytes: &[u8]) -> std::io::Result<usize> {
                let n = bytes.len().min(2);
                self.0.extend(&bytes[..n]);
                Ok(n)
            }
            fn flush(&mut self) -> std::io::Result<()> {
                Ok(())
            }
        }
        let mut once = Slow(vec![]);
        assert_eq!(once.write(b"sveska").unwrap(), 2);
        assert_eq!(once.0, b"sv");
        let mut all = Slow(vec![]);
        all.write_all(b"sveska").unwrap();
        assert_eq!(all.0, b"sveska");
    }
}
