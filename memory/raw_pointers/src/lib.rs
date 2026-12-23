//! Raw pointers: adresa bez pravila koja važe za pozajmice.
//!
//! Napraviti adresu sme svako, a čitanje kroz nju traži `unsafe`:
//! ```compile_fail,E0133
//! let value = 7;
//! let p: *const i32 = &raw const value;
//! let seen = *p;
//! ```
//! Dve pozajmice za izmenu iste vrednosti ne prolaze, a dve adrese da:
//! ```compile_fail,E0499
//! let mut value = 7;
//! let p = &mut value;
//! let q = &mut value;
//! *p += 1;
//! *q *= 2;
//! ```
//! Pozajmica drži vrednost na mestu, pa je `drop` odbijen:
//! ```compile_fail,E0505
//! let boxed = Box::new(7);
//! let p: &i32 = &*boxed;
//! drop(boxed);
//! println!("{p}");
//! ```
//! Funkcija koja vraća adresu nema šta da proveri, a sa `&` ne prolazi:
//! ```compile_fail,E0515
//! fn local() -> &'static i32 { let value = 7; &value }
//! ```
//! Pokazivač sam ne prelazi u drugu nit:
//! ```compile_fail,E0277
//! let mut value = 7;
//! let p: *mut i32 = &raw mut value;
//! std::thread::spawn(move || { let q = p; q.is_null() });
//! ```

pub mod after_drop;
pub mod handover;
pub mod leak;
pub mod non_null;
pub mod two_addresses;

#[cfg(test)]
mod tests {
    use super::*;
    use std::ptr::NonNull;
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(two_addresses::run(7), 16);
        assert_eq!(after_drop::run(7), "7, null: false");
        assert_eq!(handover::run(7), 16);
        assert_eq!(leak::run(7), 8);
        assert_eq!(non_null::run(7), "8, 16 i 8");
    }

    /// Prazno mesto kod `NonNull` je adresa nula, pa oznaka ne treba.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<*mut i32>(), 8);
        assert_eq!(size_of::<Option<*mut i32>>(), 16);
        assert_eq!(size_of::<NonNull<i32>>(), 8);
        assert_eq!(size_of::<Option<NonNull<i32>>>(), 8);
        assert_eq!(size_of::<Option<Box<i32>>>(), 8);
        // Pokazivač na tekst nosi i dužinu, isto kao &str.
        assert_eq!(size_of::<*const str>(), 16);
    }

    /// Vrednost ostaje na istoj adresi kroz oba prelaza.
    #[test]
    fn the_handover_moves_nothing() {
        let boxed = Box::new(7);
        let before: *const i32 = &raw const *boxed;
        let p = Box::into_raw(boxed);
        assert_eq!(p.cast_const(), before);
        // SAFETY: p je upravo dobijen iz into_raw.
        let back = unsafe { Box::from_raw(p) };
        assert_eq!(&raw const *back, before);
    }

    /// `into_raw` ne poziva drop, a `from_raw` vraća vlasnika koji to radi.
    #[test]
    fn only_from_raw_frees() {
        let seen = Rc::new(());
        let p = Box::into_raw(Box::new(Rc::clone(&seen)));
        assert_eq!(Rc::strong_count(&seen), 2);
        // Nestanak same adrese ne menja ništa.
        {
            let _copy = p;
        }
        assert_eq!(Rc::strong_count(&seen), 2);
        // SAFETY: p je iz into_raw, i vraća se prvi i jedini put.
        drop(unsafe { Box::from_raw(p) });
        assert_eq!(Rc::strong_count(&seen), 1);
    }

    /// `Box::leak` je isti dogovor, izrečen: ostaje do kraja programa.
    #[test]
    fn leak_says_it_out_loud() {
        let kept: &'static mut i32 = Box::leak(Box::new(7));
        *kept += 1;
        assert_eq!(*kept, 8);
        // SAFETY: adresa potiče od Box-a; vraća se da test ne curi.
        drop(unsafe { Box::from_raw(kept) });
    }

    /// `as_ref` pretvara nulu u None, ali ne ume da prepozna staru adresu.
    #[test]
    fn as_ref_only_knows_null() {
        let value = 7;
        let p: *const i32 = &raw const value;
        // SAFETY: value postoji, a druga adresa je nula.
        let (some, none) = unsafe { (p.as_ref(), std::ptr::null::<i32>().as_ref()) };
        assert_eq!((some, none), (Some(&7), None));
    }

    /// `add` broji elemente, a ne bajtove.
    #[test]
    fn add_steps_over_whole_elements() {
        let items = [3, 7, 5];
        let p = items.as_ptr();
        // SAFETY: mesto 2 je unutar niza od tri elementa.
        let last = unsafe { p.add(2) };
        assert_eq!(last.addr() - p.addr(), 8);
        // SAFETY: isto.
        assert_eq!(unsafe { *last }, 5);
    }
}
