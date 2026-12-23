//! Rc<str>, Box<str> and String: isti tekst u četiri oblika.
//!
//! Tekst iza `Rc<str>` ne može da se produži:
//! ```compile_fail,E0599
//! use std::rc::Rc;
//! let mut a: Rc<str> = Rc::from("mapa");
//! a.push('!');
//! ```
//! Ni slova se ne menjaju bez pitanja koliko je vlasnika:
//! ```compile_fail,E0596
//! use std::rc::Rc;
//! let mut a: Rc<str> = Rc::from("mapa");
//! a.make_ascii_uppercase();
//! ```
//! `Rc` ne ide u drugu nit; za to je `Arc<str>`:
//! ```compile_fail,E0277
//! use std::rc::Rc;
//! let a: Rc<str> = Rc::from("mapa");
//! std::thread::spawn(move || println!("{a}"));
//! ```
//! ```
//! use std::sync::Arc;
//! let a: Arc<str> = Arc::from("mapa");
//! let b = Arc::clone(&a);
//! let n = std::thread::spawn(move || b.len()).join().unwrap();
//! assert_eq!((n, &*a), (4, "mapa"));
//! ```

pub mod boxed_str;
pub mod converting;
pub mod copies;
pub mod copy_on_write;
pub mod one_hop;
pub mod shared;

/// Broji traženja i bajtove u svojoj niti, i pamti poslednji blok.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    #[derive(Clone, Copy, Debug, Default, PartialEq)]
    pub struct Seen {
        pub blocks: usize,
        pub bytes: usize,
        /// Adresa i veličina poslednjeg traženog bloka.
        pub last: (usize, usize),
    }
    const NONE: Seen = Seen {
        blocks: 0,
        bytes: 0,
        last: (0, 0),
    };
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new(NONE) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let at = unsafe { System.alloc(layout) };
            let s = SEEN.get();
            SEEN.set(Seen {
                blocks: s.blocks + 1,
                bytes: s.bytes + layout.size(),
                last: (at as usize, layout.size()),
            });
            at
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i ono što je tražio.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set(NONE);
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::count;
    use super::*;
    use std::collections::{HashMap, HashSet};
    use std::rc::Rc;
    use std::sync::Arc;

    #[test]
    fn page_example() {
        assert_eq!(boxed_str::run("mapa"), "mapa! 3 16");
        assert_eq!(boxed_str::run("banana"), "banana! 5 16");
        assert_eq!(one_hop::run("mapa"), "8 16 true");
        assert_eq!(copies::run("mapa"), "12 false");
        assert_eq!(shared::run("mapa"), "3 true");
        assert_eq!(converting::run("mapa"), "mapa false");
        assert_eq!(copy_on_write::run("mapa"), "MAPA mapa");
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_on_the_stack() {
        assert_eq!(size_of::<String>(), 24);
        assert_eq!(size_of::<Box<str>>(), 16);
        assert_eq!(size_of::<Rc<String>>(), 8);
        assert_eq!(size_of::<Rc<str>>(), 16);
        assert_eq!(size_of::<Arc<str>>(), 16);
        assert_eq!(size_of::<Option<Rc<str>>>(), 16);
    }

    /// Dva brojača, pa slova od mesta 16, zaokruženo na 8.
    #[test]
    fn counters_and_letters_in_one_block() {
        for word in ["a", "mapa", "banana", "osamslov"] {
            let (one, seen) = count(|| Rc::<str>::from(word));
            assert_eq!((seen.blocks, seen.bytes), (1, 24));
            assert_eq!(one.as_ptr() as usize - seen.last.0, 16);
        }
        let (_, seen) = count(|| Rc::<str>::from("devetslov"));
        assert_eq!(seen.bytes, 32);
        // Isto za Arc.
        let (one, seen) = count(|| Arc::<str>::from("mapa"));
        assert_eq!((seen.blocks, seen.bytes), (1, 24));
        assert_eq!(one.as_ptr() as usize - seen.last.0, 16);
        // Rc<String>: 4 bajta slova, i 16 + 24 za brojače i String.
        let (_, seen) = count(|| Rc::new(String::from("mapa")));
        assert_eq!((seen.blocks, seen.bytes, seen.last.1), (2, 44, 40));
    }

    #[test]
    fn cloning_letters_or_a_counter() {
        let s = String::from("mapa");
        assert_eq!(count(|| s.clone()).1.bytes, 4);
        let b: Box<str> = "mapa".into();
        assert_eq!(count(|| b.clone()).1.bytes, 4);
        let r: Rc<str> = "mapa".into();
        let (r2, seen) = count(|| Rc::clone(&r));
        assert_eq!(seen.blocks, 0);
        assert!(Rc::ptr_eq(&r, &r2));
        assert_eq!(count(|| copies::run("mapa").len()).1.blocks, 3 + 1);
    }

    /// String u Rc<str>: nov blok. String u Rc<String>: slova ostaju.
    #[test]
    fn what_each_conversion_asks_for() {
        let s = String::from("mapa");
        let at = s.as_ptr();
        let (r, seen) = count(|| Rc::new(s));
        assert_eq!((r.as_ptr(), seen.blocks, seen.bytes), (at, 1, 40));

        let s = String::from("mapa");
        let at = s.as_ptr();
        let (r, seen) = count(|| Rc::<str>::from(s));
        assert_ne!(r.as_ptr(), at);
        assert_eq!((seen.blocks, seen.bytes), (1, 24));

        // Bez viška prazan hod: Box<str> i nazad, sve na istom mestu.
        let s = String::from("mapa");
        let at = s.as_ptr();
        let (b, seen) = count(|| s.into_boxed_str());
        assert_eq!((b.as_ptr(), seen.blocks), (at, 0));
        let (s, seen) = count(|| b.into_string());
        assert_eq!((s.as_ptr(), seen.blocks), (at, 0));

        // I Box<str> mora u nov blok, jer nema mesta za brojače.
        let b = s.into_boxed_str();
        let at = b.as_ptr();
        let (r, seen) = count(|| Rc::<str>::from(b));
        assert_ne!(r.as_ptr(), at);
        assert_eq!(seen.blocks, 1);
    }

    #[test]
    fn push_leaves_spare_room() {
        for n in 1..=6 {
            let mut s = "a".repeat(n);
            s.push('!');
            assert_eq!(s.capacity(), (2 * n).max(8));
        }
    }

    /// Jedan vlasnik: na mestu. Dva: kopija. Samo slaba veza: opet nov
    /// blok, a slaba veza ostaje bez teksta.
    #[test]
    fn make_mut_copies_only_when_shared() {
        let mut a: Rc<str> = "mapa".into();
        let at = a.as_ptr();
        let (_, seen) = count(|| Rc::make_mut(&mut a).make_ascii_uppercase());
        assert_eq!((&*a, a.as_ptr(), seen.blocks), ("MAPA", at, 0));

        let b = Rc::clone(&a);
        assert!(Rc::get_mut(&mut a).is_none());
        let (_, seen) = count(|| Rc::make_mut(&mut a).make_ascii_lowercase());
        assert_eq!((&*a, &*b, seen.blocks, seen.bytes), ("mapa", "MAPA", 1, 24));
        assert_eq!((Rc::strong_count(&a), Rc::strong_count(&b)), (1, 1));

        let weak = Rc::downgrade(&a);
        let at = a.as_ptr();
        Rc::make_mut(&mut a);
        assert_ne!(a.as_ptr(), at);
        assert!(weak.upgrade().is_none());
    }

    /// Duži tekst je nov tekst; stari vlasnici zadržavaju stari.
    #[test]
    fn a_longer_text_is_a_new_text() {
        let mut a: Rc<str> = "mapa".into();
        let b = Rc::clone(&a);
        a = Rc::from(format!("{a}!"));
        assert_eq!((&*a, &*b), ("mapa!", "mapa"));
    }

    /// Računica sa stranice: 1000 reči od pet slova, bajtovi sa niza i
    /// iz blokova zajedno.
    #[test]
    fn a_thousand_words() {
        fn list<T>(make: impl Fn(usize) -> T) -> (Vec<T>, usize, usize) {
            let (list, seen) = count(|| {
                let mut list = Vec::with_capacity(1000);
                for i in 0..1000 {
                    list.push(make(i));
                }
                list
            });
            (list, seen.blocks, seen.bytes)
        }
        let (_, blocks, bytes) = list(|_| String::from("hvala"));
        assert_eq!((blocks, bytes), (1001, 29_000));
        let (_, blocks, bytes) = list(|_| Box::<str>::from("hvala"));
        assert_eq!((blocks, bytes), (1001, 21_000));
        let one: Rc<str> = "hvala".into();
        let (_, blocks, bytes) = list(|_| one.clone());
        assert_eq!((blocks + 1, bytes + 24), (2, 16_024));
        // Sve različite: svaka ima svoj blok sa brojačima.
        let (_, blocks, bytes) = list(|_| Rc::<str>::from("hvala"));
        assert_eq!((blocks, bytes), (1001, 40_000));
    }

    /// Svaka različita reč jednom; ostale su samo još jedan vlasnik.
    fn intern(seen: &mut HashSet<Rc<str>>, word: &str) -> Rc<str> {
        if let Some(old) = seen.get(word) {
            return Rc::clone(old);
        }
        let new: Rc<str> = Rc::from(word);
        seen.insert(Rc::clone(&new));
        new
    }

    #[test]
    fn interning() {
        let mut seen = HashSet::new();
        let list: Vec<Rc<str>> = "da ne da da ne"
            .split(' ')
            .map(|w| intern(&mut seen, w))
            .collect();
        assert_eq!((list.len(), seen.len()), (5, 2));
        assert!(Rc::ptr_eq(&list[0], &list[3]));
        // Tri u spisku, i jedan u skupu.
        assert_eq!(Rc::strong_count(&list[0]), 4);
    }

    /// Mapa sa ključem Rc<str> se pita običnim &str.
    #[test]
    fn lookup_by_str() {
        let map = HashMap::from([(Rc::<str>::from("mapa"), 4)]);
        assert_eq!(map.get("mapa"), Some(&4));
    }
}
