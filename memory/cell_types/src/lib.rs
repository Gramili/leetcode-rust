//! Cell and OnceCell: izmena kroz deljeni pogled bez brojača pozajmica.
//!
//! `get` pravi kopiju, pa traži `Copy`; `String` to nije:
//! ```compile_fail,E0599
//! use std::cell::Cell;
//! let cell = Cell::new(String::from("mapa"));
//! let copy = cell.get();
//! ```
//! Pogled na `Cell` ne sme u drugu nit, a ni pogled na `OnceCell`:
//! ```compile_fail,E0277
//! use std::cell::Cell;
//! let cell = Cell::new(1);
//! std::thread::scope(|scope| {
//!     scope.spawn(|| cell.set(2));
//! });
//! ```
//! ```compile_fail,E0277
//! use std::cell::OnceCell;
//! let cell = OnceCell::new();
//! std::thread::scope(|scope| {
//!     scope.spawn(|| cell.set(2));
//! });
//! ```
//! Ceo `Cell` sme, jer tada za njega zna samo jedna nit:
//! ```
//! use std::cell::Cell;
//! let cell = Cell::new(1);
//! let other = std::thread::spawn(move || {
//!     cell.set(2);
//!     cell.get()
//! });
//! assert_eq!(other.join().unwrap(), 2);
//! ```
//! Popunjen `OnceCell` može da se isprazni samo kroz `&mut`, dakle ne dok ga
//! neko gleda:
//! ```compile_fail,E0502
//! use std::cell::OnceCell;
//! let mut cell = OnceCell::new();
//! let a = cell.get_or_init(|| String::from("mapa"));
//! cell.take();
//! println!("{a}");
//! ```

pub mod lost;
pub mod moving;
pub mod number;
pub mod once;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::{Cell, OnceCell, RefCell};
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(number::run("mapa"), "10 10");
        assert_eq!(moving::run("mapa"), "mapa!");
        assert_eq!(lost::run("mapa"), "mapa!");
        assert_eq!(once::run("mapa"), "mapa mapa true");
    }

    /// Uz vrednost ne stoji ništa, za razliku od `RefCell`-a.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn no_counter_next_to_the_value() {
        assert_eq!(size_of::<Cell<usize>>(), 8);
        assert_eq!(size_of::<Cell<String>>(), 24);
        assert_eq!(size_of::<RefCell<String>>(), 32);
        assert_eq!(size_of::<OnceCell<String>>(), 24);
        assert_eq!(size_of::<OnceCell<usize>>(), 16);
    }

    /// Slova se ne sele ni kad izlaze ni kad se vraćaju.
    #[test]
    fn take_and_set_keep_the_address() {
        let cell = Cell::new(String::from("mapa"));
        let s = cell.take();
        let at = s.as_ptr();
        cell.set(s);
        let back = cell.into_inner();
        assert_eq!(back.as_ptr(), at);
    }

    /// Dok je tekst napolju, svi drugi vide prazan. Tiho, bez panike.
    #[test]
    fn the_cell_is_empty_in_between() {
        let cell = Cell::new(String::from("mapa"));
        let out = cell.take();
        let seen = cell.take();
        assert_eq!((out.as_str(), seen.as_str()), ("mapa", ""));
        // Prazan ne drži mesto, a prvi `push` traži osam bajtova.
        assert_eq!(seen.capacity(), 0);
        let mut seen = seen;
        seen.push('?');
        assert_eq!(seen.capacity(), 8);
    }

    /// `set` pušta staru vrednost, a `replace` je vraća.
    #[test]
    fn set_drops_and_replace_returns() {
        let old = Rc::new(());
        let cell = Cell::new(Some(Rc::clone(&old)));
        cell.set(None);
        assert_eq!(Rc::strong_count(&old), 1);
        cell.set(Some(Rc::clone(&old)));
        let back = cell.replace(None);
        assert_eq!((back.is_some(), Rc::strong_count(&old)), (true, 2));
    }

    /// Isti raspored sa `RefCell`-om ne izgubi izmenu, nego padne.
    #[test]
    fn ref_cell_would_panic_instead() {
        let cell = RefCell::new(String::from("mapa"));
        let mut first = cell.borrow_mut();
        first.push('!');
        let second = || cell.borrow_mut().push('?');
        assert!(catch_unwind(AssertUnwindSafe(second)).is_err());
    }

    #[test]
    fn one_place_for_every_reader() {
        let cell = OnceCell::new();
        let a: &String = cell.get_or_init(|| String::from("mapa"));
        let b = cell.get_or_init(|| unreachable!("već je popunjena"));
        assert!(std::ptr::eq(a, b));
        assert_eq!(cell.set("x".to_string()), Err("x".to_string()));
        assert_eq!(a, "mapa");
    }

    /// Zatvorenje koje puni istu ćeliju izaziva paniku.
    #[test]
    fn filling_itself_panics() {
        let cell: OnceCell<i32> = OnceCell::new();
        let inside = || *cell.get_or_init(|| *cell.get_or_init(|| 1) + 1);
        assert!(catch_unwind(AssertUnwindSafe(inside)).is_err());
    }

    /// Kroz `&mut` nema šta da se čuva, pa su obični pogledi dozvoljeni.
    #[test]
    fn exclusive_access_needs_no_cell() {
        let mut cell = Cell::new(String::from("mapa"));
        cell.get_mut().push('!');
        assert_eq!(cell.into_inner(), "mapa!");
        let mut once = OnceCell::from(1);
        assert_eq!((once.take(), once.get()), (Some(1), None));
    }
}
