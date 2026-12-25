//! Memory leaks: vrednost ostane bez vlasnika, a program je i dalje ispravan.
//!
//! Zaboravljena vrednost je premeštena, pa pogled na nju ne sme da postoji:
//! ```compile_fail,E0505
//! let s = String::from("mapa");
//! let look = s.as_str();
//! std::mem::forget(s);
//! println!("{look}");
//! ```
//! `Box::leak` umesto toga vraća pogled koji važi do kraja programa:
//! ```
//! let look: &'static str = Box::leak(Box::<str>::from("mapa"));
//! assert_eq!(look, "mapa");
//! ```
//! Tekst koji i sam gleda u nešto kratko ne može da postane `'static`:
//! ```compile_fail,E0597
//! let s = String::from("mapa");
//! let boxed: Box<&str> = Box::new(&s);
//! let look: &'static mut &'static str = Box::leak(boxed);
//! ```

pub mod by_hand;
pub mod forgotten;
pub mod guard;
pub mod leaked;

/// Broji šta je ova nit tražila i oslobodila.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Traženo, premešteno ili smanjeno (`realloc`), oslobođeno.
    type Seen = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a + 1, r, f)));
            unsafe { System.alloc(layout) }
        }
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r + 1, f)));
            unsafe { System.realloc(ptr, layout, size) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, r, f)| (a, r, f + 1)));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i ono što je za to vreme brojano.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::mem::{self, ManuallyDrop};
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(forgotten::run("mapa"), 8);
        assert_eq!(guard::run("mapa"), "mapa 1");
        assert_eq!(leaked::run("mapa"), 8);
        assert_eq!(by_hand::run("mapa"), "mapa 7");
    }

    /// Dva teksta tražena, a pušten je samo onaj predat funkciji `drop`.
    #[test]
    fn one_of_two_is_never_freed() {
        let (n, seen) = count(|| forgotten::run("mapa"));
        assert_eq!((n, seen), (8, (2, 0, 1)));
    }

    /// Ko nije pušten, vidi se i po brojaču vlasnika.
    #[test]
    fn forget_skips_drop() {
        let all = Rc::new(());
        drop(Rc::clone(&all));
        assert_eq!(Rc::strong_count(&all), 1);
        mem::forget(Rc::clone(&all));
        assert_eq!(Rc::strong_count(&all), 2);
    }

    /// Zaboravljen niz povlači i sve što poseduje: tri teksta i svoj blok.
    #[test]
    fn everything_inside_is_lost_too() {
        let make = || vec![String::from("a"), "b".into(), "c".into()];
        let (_, dropped) = count(|| drop(make()));
        assert_eq!(dropped.0, dropped.2);
        let (_, lost) = count(|| mem::forget(make()));
        assert_eq!(lost.0 - lost.2, 4);
    }

    /// Čuvar ne dira heap, pa brojač memorije curenje ne vidi.
    #[test]
    fn a_lost_guard_is_not_lost_memory() {
        let (_, (asked, _, freed)) = count(|| guard::run("mapa").len());
        assert_eq!(asked - freed, 0);
    }

    /// `leak` ne prepisuje slova i ništa ne oslobađa.
    #[test]
    fn leak_keeps_the_address() {
        let boxed: Box<str> = Box::from("mapa");
        let at = boxed.as_ptr();
        let (look, seen) = count(|| Box::leak(boxed));
        assert_eq!((look.as_ptr(), seen), (at, (0, 0, 0)));
        // Vraćanje vlasnika: jedini put da se mesto oslobodi.
        let back = unsafe { Box::from_raw(look as *mut str) };
        let (_, seen) = count(|| drop(back));
        assert_eq!(seen, (0, 0, 1));
    }

    /// Umotan tekst se ne pušta; odmotan se pušta kao i svaki drugi.
    #[test]
    fn only_the_unwrapped_one_is_freed() {
        let (_, seen) = count(|| {
            let _a = ManuallyDrop::new(String::from("mapa"));
        });
        assert_eq!(seen, (1, 0, 0));
        let (_, seen) = count(|| {
            let a = ManuallyDrop::new(String::from("mapa"));
            ManuallyDrop::into_inner(a);
        });
        assert_eq!(seen, (1, 0, 1));
        assert_eq!(size_of::<ManuallyDrop<String>>(), size_of::<String>());
    }

    /// Zaboravljen `drain` ne sme da ostavi niz koji pokazuje dvaput na isto.
    #[test]
    fn a_forgotten_drain_loses_elements() {
        let one = Rc::new(());
        let mut v = vec![Rc::clone(&one), Rc::clone(&one), Rc::clone(&one)];
        mem::forget(v.drain(..1));
        assert!(v.len() < 3);
        drop(v);
        // Dokumentacija ne kaže koliko ih se izgubi, samo da je dozvoljeno.
        assert!(Rc::strong_count(&one) > 1);
    }
}
