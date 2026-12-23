//! Zero-sized types: vrednosti od 0 bajtova i šta sa njima rade zbirke.
//!
//! Parametar koji se ne koristi ne prolazi:
//! ```compile_fail,E0392
//! struct Id<T> {
//!     raw: usize,
//! }
//! ```
//! Dva Id-a sa istim bajtovima su dva tipa:
//! ```compile_fail,E0308
//! use std::marker::PhantomData;
//! struct User;
//! struct Order;
//! struct Id<T> {
//!     raw: usize,
//!     kind: PhantomData<T>,
//! }
//! fn open(id: Id<User>) -> usize {
//!     id.raw
//! }
//! let order: Id<Order> = Id { raw: 3, kind: PhantomData };
//! open(order);
//! ```
//! Redni broj koji pamti da pripada tekstu ne sme da ga nadživi:
//! ```compile_fail,E0505
//! use std::marker::PhantomData;
//! struct Place<'a> {
//!     at: usize,
//!     of: PhantomData<&'a str>,
//! }
//! fn find(s: &str) -> Place<'_> {
//!     Place { at: s.len() - 1, of: PhantomData }
//! }
//! let s = String::from("hvala");
//! let place = find(&s);
//! drop(s);
//! println!("{}", place.at);
//! ```
//! `PhantomData<T>` preuzima od `T` i to sme li u drugu nit:
//! ```compile_fail,E0277
//! use std::{marker::PhantomData, rc::Rc};
//! struct Id<T> {
//!     raw: usize,
//!     kind: PhantomData<T>,
//! }
//! fn send(_: impl Send) {}
//! send(Id::<Rc<u8>> { raw: 3, kind: PhantomData });
//! ```

pub mod boxed;
pub mod counting;
pub mod set_by_hand;
pub mod typed_id;
pub mod values;

/// Broji traženja memorije i tražene bajtove u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Counting;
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

    /// Izvrši posao i vrati rezultat, broj traženja i zbir bajtova.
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
    use std::collections::{HashMap, HashSet};
    use std::marker::PhantomData;
    use std::rc::Rc;

    #[test]
    fn page_example() {
        for n in 0..=5 {
            assert_eq!(values::run(n), 8);
            assert_eq!(counting::run(n), format!("{n} true"));
            assert_eq!(boxed::run(n), 24);
            assert_eq!(set_by_hand::run(n), "true false 8");
            assert_eq!(typed_id::run(n), "true 16");
        }
    }

    #[test]
    fn zero_bytes() {
        assert_eq!(size_of::<()>(), 0);
        assert_eq!(size_of::<values::Marker>(), 0);
        assert_eq!(size_of::<[u64; 0]>(), 0);
        assert_eq!(size_of::<[(); 1000]>(), 0);
        assert_eq!(size_of::<PhantomData<String>>(), 0);
        assert_eq!(size_of_val(&|x: usize| x + 1), 0);
        assert_eq!(size_of::<typed_id::Id<String>>(), 8);
    }

    /// Nula bajtova, a poravnanje ostaje i može da poveća strukturu.
    #[test]
    fn an_empty_array_still_aligns() {
        assert_eq!(align_of::<[u64; 0]>(), 8);
        assert_eq!(size_of::<(u8, [u64; 0])>(), 8);
        assert_eq!(size_of::<(u8, ())>(), 1);
        assert_eq!(size_of::<(u8, PhantomData<u64>)>(), 1);
    }

    #[test]
    fn result_without_a_value() {
        assert_eq!(size_of::<Result<(), Box<u8>>>(), 8);
        let check = |n: &i32| if *n > 0 { Ok(()) } else { Err(*n) };
        assert_eq!([3, 5].iter().try_for_each(check), Ok(()));
        assert_eq!([3, -5].iter().try_for_each(check), Err(-5));
    }

    #[test]
    fn a_vec_of_units_never_asks() {
        let (marks, blocks, _) = count(|| {
            let mut marks = vec![(); 1_000_000];
            marks.push(());
            marks
        });
        assert_eq!((marks.len(), blocks), (1_000_001, 0));
        assert_eq!(marks.iter().map(|()| 1).sum::<usize>(), 1_000_001);
        assert_eq!(size_of_val(&marks), 24);
        // Adresa nije nula, ali tamo ničega nema.
        assert_eq!(marks.as_ptr() as usize, 1);
        assert_eq!(Vec::<()>::new().capacity(), usize::MAX);
        // Program sa slike: samo bytes traži, jednom, 8 bajtova.
        for n in 1..=5 {
            let (_, blocks, bytes) = count(|| {
                let mut v = Vec::new();
                for i in 0..n {
                    v.push(i as u8);
                }
                v
            });
            assert_eq!((blocks, bytes), (1, 8));
        }
    }

    /// drop se izvrši za svaki element, iako nijedan nema bajtove.
    #[test]
    fn units_with_drop_are_still_dropped() {
        use std::cell::Cell;
        thread_local!(static GONE: Cell<usize> = const { Cell::new(0) });
        struct Guard;
        impl Drop for Guard {
            fn drop(&mut self) {
                GONE.set(GONE.get() + 1);
            }
        }
        let guards: Vec<Guard> = (0..3).map(|_| Guard).collect();
        assert_eq!(size_of::<Guard>(), 0);
        drop(guards);
        assert_eq!(GONE.get(), 3);
    }

    #[test]
    fn box_of_unit_does_not_ask_but_rc_does() {
        let (empty, blocks, _) = count(|| Box::new(()));
        assert_eq!((blocks, size_of_val(&empty)), (0, 8));
        assert_eq!(&raw const *empty as usize, 1);
        let (_, blocks, bytes) = count(|| Rc::new(()));
        assert_eq!((blocks, bytes), (1, 16));
        let (_, blocks, bytes) = count(|| boxed::run(3));
        assert_eq!((blocks, bytes), (2, 8 + 16));
        // Closure koji ništa ne hvata ni kao Box<dyn Fn> ne traži mesto.
        let (add, blocks, _) = count(|| Box::new(|x: usize| x + 1) as Box<dyn Fn(usize) -> usize>);
        assert_eq!((add(4), blocks, size_of_val(&add)), (5, 0, 16));
        let (_, blocks, _) = count(|| {
            let k = add(0);
            Box::new(move |x| x + k) as Box<dyn Fn(usize) -> usize>
        });
        assert_eq!(blocks, 1);
    }

    /// Skup i mapa sa () traže isto; mapa sa bool traži 4 × 8 više.
    #[test]
    fn a_set_is_a_map_without_values() {
        assert_eq!(size_of::<HashSet<usize>>(), size_of::<HashMap<usize, ()>>());
        let (_, blocks, unit) = count(|| HashMap::from([(3usize, ())]));
        let (_, _, set) = count(|| HashSet::from([3usize]));
        let (_, _, flag) = count(|| HashMap::from([(3usize, true)]));
        assert_eq!(blocks, 1);
        assert_eq!(unit, set);
        // 4 mesta po 8 bajtova, pa kontrolni bajtovi.
        assert_eq!((unit, flag), (4 * 8 + 4 + 16, 4 * 16 + 4 + 16));
        let (_, blocks, _) = count(HashMap::<usize, ()>::new);
        assert_eq!(blocks, 0);
        assert_eq!(size_of::<(usize, bool)>(), 16);
    }

    /// `fn() -> T` pominje T, a ne preuzima od njega zabranu za niti.
    #[test]
    fn a_function_pointer_marker_is_send() {
        struct Key<T> {
            raw: usize,
            kind: PhantomData<fn() -> T>,
        }
        fn send(x: impl Send) -> usize {
            size_of_val(&x)
        }
        let key = Key::<Rc<u8>> {
            raw: 3,
            kind: PhantomData,
        };
        assert_eq!((key.raw, size_of_val(&key.kind)), (3, 0));
        assert_eq!(send(key), 8);
    }
}
