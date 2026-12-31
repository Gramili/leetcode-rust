//! Variance: kada pogled koji traje duže sme na mesto kraćeg, i ko o tome odlučuje.
//!
//! Kroz `&` sme, i kroz vrednost koja se cela preda:
//! ```
//! fn view<'x, 's, 'l: 's>(x: &'x &'l str) -> &'x &'s str { x }
//! fn owner<'s, 'l: 's>(x: Vec<&'l str>) -> Vec<&'s str> { x }
//! fn boxed<'s, 'l: 's>(x: Box<&'l str>) -> Box<&'s str> { x }
//! assert_eq!(*view(&"nema"), "nema");
//! assert_eq!(owner(vec!["nema"]).len(), 1);
//! assert_eq!(*boxed(Box::new("nema")), "nema");
//! ```
//!
//! Kroz `&mut` ne sme. Ova poruka nema oznaku, a kaže „mutable references are invariant“:
//! ```compile_fail
//! fn view<'x, 's, 'l: 's>(x: &'x mut &'l str) -> &'x mut &'s str { x }
//! ```
//!
//! Vek samog `&mut` se skraćuje slobodno; zadat je samo tip iza njega:
//! ```
//! fn outer<'s, 'l: 's>(x: &'l mut String) -> &'s mut String { x }
//! let mut s = String::from("a");
//! outer(&mut s).push('b');
//! assert_eq!(s, "ab");
//! ```
//!
//! Ne sme ni kroz `Cell`, `RefCell` i `Mutex`, iako je spolja običan `&`:
//! ```compile_fail
//! use std::cell::Cell;
//! fn view<'x, 's, 'l: 's>(x: &'x Cell<&'l str>) -> &'x Cell<&'s str> { x }
//! ```
//! ```compile_fail
//! use std::cell::RefCell;
//! fn view<'x, 's, 'l: 's>(x: &'x RefCell<&'l str>) -> &'x RefCell<&'s str> { x }
//! ```
//! ```compile_fail
//! use std::sync::Mutex;
//! fn view<'x, 's, 'l: 's>(x: &'x Mutex<&'l str>) -> &'x Mutex<&'s str> { x }
//! ```
//! ```compile_fail,E0597
//! use std::cell::Cell;
//! fn replace<'a>(kept: &Cell<&'a str>, word: &'a str) { kept.set(word); }
//! let label: Cell<&'static str> = Cell::new("nema");
//! {
//!     let s = String::from("riba");
//!     replace(&label, &s);
//! }
//! println!("{}", label.get());
//! ```
//!
//! Kod argumenta funkcije je smer obrnut: ko prima svaki kratak pogled, prima i dug:
//! ```
//! fn wider<'s, 'l: 's>(x: fn(&'s str) -> usize) -> fn(&'l str) -> usize { x }
//! assert_eq!(wider(str::len)("nema"), 4);
//! ```
//! ```compile_fail
//! fn narrower<'s, 'l: 's>(x: fn(&'l str) -> usize) -> fn(&'s str) -> usize { x }
//! ```
//!
//! Sirovi pokazivači: `*const T` i `NonNull<T>` kao `&T`, a `*mut T` kao `&mut T`:
//! ```
//! use std::ptr::NonNull;
//! fn read<'s, 'l: 's>(x: *const &'l str) -> *const &'s str { x }
//! fn either<'s, 'l: 's>(x: NonNull<&'l str>) -> NonNull<&'s str> { x }
//! assert!(read(std::ptr::null()).is_null());
//! assert_eq!(either(NonNull::dangling()), NonNull::dangling());
//! ```
//! ```compile_fail
//! fn write<'s, 'l: 's>(x: *mut &'l str) -> *mut &'s str { x }
//! ```
//!
//! `Look` i `Slot` sa stranice, sa ispravnom oznakom. Čitač se skraćuje, pisac ne:
//! ```
//! use mem_variance::reader::Look;
//! fn view<'x, 's, 'l: 's>(x: Look<'x, &'l str>) -> Look<'x, &'s str> { x }
//! assert_eq!(*view(Look::new(&"nema")).get(), "nema");
//! ```
//! ```compile_fail
//! use std::{marker::PhantomData, ptr::NonNull};
//! struct Slot<'a, T> { at: NonNull<T>, kind: PhantomData<&'a mut T> }
//! fn view<'x, 's, 'l: 's>(x: Slot<'x, &'l str>) -> Slot<'x, &'s str> { x }
//! ```
//! Isti `Slot` sa pogrešnom oznakom se prevede. Zato se ovaj primer samo prevodi, a ne
//! pokreće: posle bloka bi `label` gledao u oslobođenu memoriju.
//! ```no_run
//! use std::{marker::PhantomData, ptr::NonNull};
//! struct Slot<'a, T> { at: NonNull<T>, kind: PhantomData<&'a T> }
//! impl<'a, T> Slot<'a, T> {
//!     fn new(of: &'a mut T) -> Self {
//!         Slot { at: NonNull::from(of), kind: PhantomData }
//!     }
//!     // SAFETY: ne važi! Sa ovom oznakom `value` sme da bude pogled koji traje prekratko.
//!     fn set(&mut self, value: T) { unsafe { *self.at.as_ptr() = value } }
//! }
//! fn replace<'a>(mut kept: Slot<'_, &'a str>, word: &'a str) { kept.set(word); }
//! let mut label: &'static str = "nema";
//! {
//!     let s = String::from("riba");
//!     replace(Slot::new(&mut label), &s);
//! }
//! println!("{label}");
//! ```
//!
//! `Look` drži pozajmicu iako u njemu nema nijednog pogleda:
//! ```compile_fail,E0505
//! let s = String::from("riba");
//! let look = mem_variance::reader::Look::new(&s);
//! drop(s);
//! println!("{}", look.get());
//! ```
//! Bez `PhantomData` oznaka `'a` ne bi imala na šta da se odnosi:
//! ```compile_fail,E0392
//! struct Look<'a, T> { at: std::ptr::NonNull<T> }
//! ```
//!
//! Greška iz drugog programa nestaje i kad `label` postane vlasnik:
//! ```
//! let mut label = String::from("nema");
//! {
//!     let s = "riba".to_uppercase();
//!     label = s;
//! }
//! assert_eq!(label, "RIBA");
//! ```

pub mod reader;
pub mod same_life;
pub mod through_shared;

#[cfg(test)]
mod tests {
    use super::*;
    use std::marker::PhantomData;

    #[test]
    fn page_example() {
        assert_eq!(through_shared::run("riba"), "nema, nema");
        assert_eq!(through_shared::run("palenta"), "PALENTA, nema");
        assert_eq!(same_life::run("riba"), "RIBA!");
        assert_eq!(reader::run("riba"), "nema, nema");
        assert_eq!(reader::run("palenta"), "PALENTA, nema");
    }

    /// `PhantomData` ne zauzima ništa, koji god tip nosio.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn the_marker_takes_no_space() {
        assert_eq!(size_of::<PhantomData<&mut String>>(), 0);
        assert_eq!(size_of::<PhantomData<[u64; 100]>>(), 0);
        assert_eq!(size_of::<reader::Look<&str>>(), 8);
        assert_eq!(size_of::<&&str>(), 8);
    }

    /// `Look` stoji na mestu običnog pogleda: ista adresa, ista vrednost.
    #[test]
    fn look_points_where_the_borrow_does() {
        let word = String::from("riba");
        let look = reader::Look::new(&word);
        assert!(std::ptr::eq(look.get(), &word));
    }
}
