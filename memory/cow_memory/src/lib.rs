//! Cow in memory: šta je na stack-u, a šta na heap-u, za oba oblika.
//!
//! Slova iza `Cow` se bez `to_mut` samo čitaju:
//! ```compile_fail,E0596
//! use std::borrow::Cow;
//! let mut c: Cow<str> = Cow::Borrowed("mapa");
//! c.make_ascii_uppercase();
//! ```
//! Ni oznaka `Owned` to ne menja, jer se gleda tip:
//! ```compile_fail,E0596
//! use std::borrow::Cow;
//! let mut c: Cow<str> = Cow::Owned(String::from("mapa"));
//! c.make_ascii_uppercase();
//! ```
//! I posle kopije tip pamti da je `s` pozajmljen:
//! ```compile_fail,E0505
//! use std::borrow::Cow;
//! let s = String::from("mapa");
//! let mut c: Cow<str> = Cow::Borrowed(&s);
//! c.to_mut().make_ascii_uppercase();
//! drop(s);
//! println!("{c}");
//! ```

pub mod cloning;
pub mod into_owned;
pub mod on_write;
pub mod then_push;
pub mod two_forms;

/// Broji traženja memorije i bajtove u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji. `realloc` je
    // podrazumevan, pa se svako povećanje vidi kao novo traženje.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (blocks, bytes) = SEEN.get();
            SEEN.set((blocks + 1, bytes + layout.size()));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat, broj blokova i bajtova.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize, usize) {
        SEEN.set((0, 0));
        let out = work();
        let (blocks, bytes) = SEEN.get();
        (out, blocks, bytes)
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::borrow::Cow;
    use std::path::Path;

    #[test]
    fn page_example() {
        assert_eq!(two_forms::run("a_b_c"), "true 24 24");
        assert_eq!(on_write::run("a_b_c"), "a-b-c true");
        assert_eq!(on_write::run("mapa"), "mapa false");
        assert_eq!(then_push::run("a_b_c"), "a_b_c! 5 10");
        assert_eq!(then_push::run("x"), "x! 1 8");
        assert_eq!(into_owned::run("a_b_c"), "a_b_c nov");
        assert_eq!(cloning::run("a_b_c"), "true false");
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_on_the_stack() {
        assert_eq!(size_of::<&str>(), 16);
        assert_eq!(size_of::<String>(), 24);
        assert_eq!(size_of::<Cow<str>>(), 24);
        assert_eq!(size_of::<Option<Cow<str>>>(), 24);
        assert_eq!(size_of::<Cow<[i32]>>(), 24);
        assert_eq!(size_of::<Cow<Path>>(), 24);
    }

    /// Raspored sa slike: oznaka stoji na mestu kapaciteta. Nije obećan,
    /// nego pročitan sa ovog prevodioca.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn the_tag_sits_where_cap_would_be() {
        // SAFETY: 24 bajta, i sva tri broja su upisana u oba oblika.
        let raw =
            |c: &Cow<str>| unsafe { std::ptr::read((c as *const Cow<str>).cast::<[usize; 3]>()) };
        let s = String::from("mapa");
        let view: Cow<str> = Cow::Borrowed(&s);
        assert_eq!(raw(&view), [1 << 63, s.as_ptr() as usize, 4]);
        let mut big = String::with_capacity(9);
        big.push_str("mapa");
        let at = big.as_ptr() as usize;
        assert_eq!(raw(&Cow::Owned(big)), [9, at, 4]);
    }

    /// Pravljenje pogleda ne traži ništa, a premeštanje `String`-a u
    /// `Owned` ostavlja slova gde jesu.
    #[test]
    fn making_a_cow_is_free() {
        let s = String::from("mapa");
        let at = s.as_ptr();
        let (view, blocks, _) = count(|| Cow::Borrowed(s.as_str()));
        assert_eq!((view.as_ptr(), blocks), (at, 0));
        let (own, blocks, _) = count(|| Cow::<str>::Owned(s));
        assert_eq!((own.as_ptr(), blocks), (at, 0));
    }

    /// Prvi `to_mut` traži jedan blok, tačno po meri; ostali nijedan.
    #[test]
    fn to_mut_asks_once() {
        let mut c = Cow::Borrowed("a_b_c");
        let (_, blocks, bytes) = count(|| c.to_mut().replace_range(1..2, "-"));
        assert_eq!((blocks, bytes), (1, 5));
        let (_, blocks, _) = count(|| c.to_mut().replace_range(3..4, "-"));
        assert_eq!((c.as_ref(), blocks), ("a-b-c", 0));
    }

    /// `to_mut` pa `push`: dva bloka. Mesto traženo unapred: jedan.
    #[test]
    fn push_after_to_mut_needs_a_second_block() {
        let mut c = Cow::Borrowed("mapa");
        let (_, blocks, bytes) = count(|| c.to_mut().push('!'));
        assert_eq!((blocks, bytes), (2, 4 + 8));
        let (c, blocks, bytes) = count(|| {
            let mut out = String::with_capacity("mapa".len() + 1);
            out.push_str("mapa");
            out.push('!');
            Cow::<str>::Owned(out)
        });
        assert_eq!((c.as_ref(), blocks, bytes), ("mapa!", 1, 5));
    }

    #[test]
    fn into_owned_copies_only_a_view() {
        let (_, blocks, _) = count(|| Cow::Borrowed("mapa").into_owned());
        assert_eq!(blocks, 1);
        let own: Cow<str> = Cow::Owned(String::from("mapa"));
        let at = own.as_ptr();
        let (s, blocks, _) = count(|| own.into_owned());
        assert_eq!((s.as_ptr(), blocks), (at, 0));
        // `to_string` kopira i ono što je već svoje.
        let own: Cow<str> = Cow::Owned(s);
        assert_eq!(count(|| own.to_string()).1, 1);
        let view: Cow<str> = Cow::Borrowed("mapa");
        assert_eq!(count(|| view.to_string()).1, 1);
    }

    #[test]
    fn clone_keeps_the_form() {
        let view: Cow<str> = Cow::Borrowed("mapa");
        let (copy, blocks, _) = count(|| view.clone());
        assert!(matches!(copy, Cow::Borrowed(_)));
        assert_eq!(blocks, 0);
        // Slobodno mesto se ne kopira, samo slova.
        let mut big = String::with_capacity(100);
        big.push_str("mapa");
        let own: Cow<str> = Cow::Owned(big);
        let (copy, blocks, bytes) = count(|| own.clone());
        assert!(matches!(copy, Cow::Owned(_)));
        assert_eq!((blocks, bytes), (1, 4));
        // Jeftina kopija vlasnika: pogled na njega.
        let (again, blocks, _) = count(|| Cow::Borrowed(own.as_ref()));
        assert_eq!((again.as_ptr(), blocks), (own.as_ptr(), 0));
    }

    /// `replace` pravi nov tekst i kad nema šta da zameni.
    #[test]
    fn replace_always_builds_a_new_text() {
        let (same, blocks, _) = count(|| "mapa".replace('_', "-"));
        assert_eq!((same.as_str(), blocks), ("mapa", 1));
    }

    /// `+=` nad praznim pogledom samo preuzme drugi pogled.
    #[test]
    fn stays_a_view_when_nothing_was_there() {
        let mut c = Cow::Borrowed("");
        let (_, blocks, _) = count(|| c += "mapa");
        assert!(matches!(c, Cow::Borrowed("mapa")));
        assert_eq!(blocks, 0);
    }

    /// Kopija nastaje i kad izmena ništa ne promeni.
    #[test]
    fn asking_is_enough_to_copy() {
        let mut c = Cow::Borrowed("MAPA");
        c.to_mut().make_ascii_uppercase();
        assert!(matches!(c, Cow::Owned(_)));
    }
}
