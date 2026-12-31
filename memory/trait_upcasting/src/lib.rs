//! Trait upcasting: od `Box<dyn Device>` do `Box<dyn Named>`, kad je
//! `Named` jedan od traitova koje `Device` traži.
//!
//! Nazad ne može istim putem:
//! ```compile_fail,E0308
//! trait Named { fn name(&self) -> String; }
//! trait Device: Named { fn hours(&self) -> u64; }
//! fn back(named: Box<dyn Named>) -> Box<dyn Device> { named }
//! ```
//! Ni kad je pokazivač već u nečemu, na primer u `Option`:
//! ```compile_fail,E0308
//! trait Named { fn name(&self) -> String; }
//! trait Device: Named { fn hours(&self) -> u64; }
//! type Kept = Option<Box<dyn Device>>;
//! fn up(kept: Kept) -> Option<Box<dyn Named>> { kept }
//! ```
//! Tada se pretvara ono unutra:
//! ```
//! trait Named { fn name(&self) -> String; }
//! trait Device: Named { fn hours(&self) -> u64; }
//! type Kept = Option<Box<dyn Device>>;
//! fn up(kept: Kept) -> Option<Box<dyn Named>> {
//!     kept.map(|device| device as Box<dyn Named>)
//! }
//! assert!(up(None).is_none());
//! ```
//! Podrazumevano telo metode ne zna veličinu za `Self`:
//! ```compile_fail,E0277
//! trait Named { fn name(&self) -> String; }
//! trait Device: Named {
//!     fn as_named(&self) -> &dyn Named { self }
//! }
//! ```
//! Zato se ranije pisao pomoćni trait sa jednim `impl`-om za sve:
//! ```
//! trait Named: AsNamed { fn name(&self) -> String; }
//! trait AsNamed { fn as_named(&self) -> &dyn Named; }
//! impl<T: Named> AsNamed for T {
//!     fn as_named(&self) -> &dyn Named { self }
//! }
//! trait Device: Named { fn hours(&self) -> u64; }
//! struct Lamp;
//! impl Named for Lamp { fn name(&self) -> String { "lampa".into() } }
//! impl Device for Lamp { fn hours(&self) -> u64 { 4 } }
//! let device: &dyn Device = &Lamp;
//! assert_eq!(device.as_named().name(), "lampa");
//! ```
//! `Send` sme usput da otpadne:
//! ```
//! trait Named { fn name(&self) -> String; }
//! trait Device: Named { fn hours(&self) -> u64; }
//! type Shared = Box<dyn Device + Send + Sync>;
//! fn up(device: Shared) -> Box<dyn Named> { device }
//! ```

pub mod boxed;
pub mod by_method;
pub mod to_any;
pub mod unknown;

/// Broji traženja memorije u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        static MADE: Cell<usize> = const { Cell::new(0) };
    }

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            MADE.set(MADE.get() + 1);
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat i broj traženja.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = MADE.get();
        let out = work();
        (out, MADE.get() - before)
    }
}

#[cfg(test)]
mod tests {
    use super::boxed::{Device, Lamp, Named, Power};
    use super::heap::count;
    use super::*;
    use std::any::Any;
    use std::mem::{size_of, transmute_copy};
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(boxed::run(3), "lampa 12");
        assert_eq!(unknown::run(3), "lampa ventilator 33");
        assert_eq!(by_method::run(3), "lampa 12");
        assert_eq!(to_any::run(3), "None Some(3)");
    }

    /// Oba dela pokazivača: podatak i tabela.
    fn parts<T: ?Sized>(view: &T) -> [*const (); 2] {
        assert_eq!(size_of::<&T>(), size_of::<[*const (); 2]>());
        // SAFETY: veličine su iste, a delovi se samo porede. Raspored
        // nije obećan; test čuva sliku za ovo izdanje.
        unsafe { transmute_copy(&view) }
    }

    /// Pretvaranje ne dira blok i ne traži memoriju.
    #[test]
    fn the_block_stays() {
        let device: Box<dyn Device> = Box::new(Lamp { watts: 3 });
        let [data, table] = parts(&*device);
        let (named, made) = count(move || -> Box<dyn Named> { device });
        assert_eq!(made, 0);
        assert_eq!(parts(&*named)[0], data);
        assert_ne!(parts(&*named)[1], table);
        assert_eq!(size_of::<Box<dyn Device>>(), 16);
        assert_eq!(size_of::<Box<dyn Named>>(), 16);
        assert_eq!(size_of::<Box<Lamp>>(), 8);
    }

    /// Prvi trait sa spiska je početak iste tabele, pa se ni drugi deo
    /// pokazivača ne menja.
    #[test]
    fn the_first_parent_shares_the_table() {
        let device: &dyn Device = &Lamp { watts: 3 };
        let power: &dyn Power = device;
        assert_eq!(parts(power), parts(device));
        assert_eq!(power.watts(), 3);
        let device: &dyn to_any::Device = &to_any::Lamp { watts: 3 };
        let any: &dyn Any = device;
        assert_eq!(parts(any), parts(device));
    }

    /// Tabela za Device: na četvrtom mestu je `watts`, a za Named je
    /// na istom mestu `name`. Posle metoda stoji adresa druge tabele.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn what_is_in_the_table() {
        let device: &dyn Device = &Lamp { watts: 3 };
        let named: &dyn Named = device;
        let read = |table: *const (), i: usize| {
            // SAFETY: tabela ovog izdanja ima bar toliko polja.
            unsafe { *table.cast::<*const ()>().add(i) }
        };
        let (from, to) = (parts(device)[1], parts(named)[1]);
        // Uništavanje, veličina i poravnanje su u obe na početku.
        for table in [from, to] {
            assert_eq!(read(table, 1) as usize, size_of::<Lamp>());
            assert_eq!(read(table, 2) as usize, align_of::<Lamp>());
        }
        assert_eq!(read(from, 4), read(to, 3));
        assert_eq!(read(from, 5), to);
        assert_ne!(read(from, 3), read(to, 3));
    }

    /// Ispravka četvrtog programa. Ovo izdanje zadrži i isti niz.
    #[test]
    fn one_by_one_works() {
        let one = |watts| -> Box<dyn Device> { Box::new(Lamp { watts }) };
        let devices = vec![one(3), one(30)];
        let place = devices.as_ptr().cast::<()>();
        type Names = Vec<Box<dyn Named>>;
        let up = |device| device as Box<dyn Named>;
        let work = || -> Names { devices.into_iter().map(up).collect() };
        let (names, made) = count(work);
        assert_eq!(names[1].name(), "lampa");
        assert_eq!((made, names.as_ptr().cast::<()>()), (0, place));
    }

    /// Rc se pretvara isto, i brojač je zajednički.
    #[test]
    fn rc_keeps_its_counters() {
        let device: Rc<dyn Device> = Rc::new(Lamp { watts: 3 });
        let named: Rc<dyn Named> = device.clone();
        assert_eq!(Rc::strong_count(&device), 2);
        assert_eq!(named.name(), "lampa");
        assert_eq!(device.hours(), 4);
    }

    /// Kutija se nađe kao Any, ali kao kutija.
    #[test]
    fn a_box_is_any_too() {
        type Kept = Box<dyn to_any::Device>;
        let device: Kept = Box::new(to_any::Lamp { watts: 3 });
        let outer: &dyn Any = &device;
        assert!(outer.is::<Kept>());
        assert!(!outer.is::<to_any::Lamp>());
        let any: Box<dyn Any> = device;
        assert_eq!(any.downcast::<to_any::Lamp>().unwrap().watts, 3);
    }
}
