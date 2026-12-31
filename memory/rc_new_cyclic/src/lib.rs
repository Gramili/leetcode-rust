//! `Rc::new_cyclic`: vrednost koja od početka zna svoju adresu.
//!
//! Zatvorenje vraća gotovu vrednost, a ne `Result`, pa `?` ne može
//! unutra:
//! ```compile_fail,E0277
//! use std::rc::{Rc, Weak};
//! struct Job { id: u64, me: Weak<Job> }
//! fn read(text: &str) -> Result<Rc<Job>, std::num::ParseIntError> {
//!     Ok(Rc::new_cyclic(|me| Job {
//!         id: text.parse()?,
//!         me: me.clone(),
//!     }))
//! }
//! ```
//! Ono što može da ne uspe ide pre njega:
//! ```
//! use std::rc::{Rc, Weak};
//! struct Job { id: u64, me: Weak<Job> }
//! fn read(text: &str) -> Result<Rc<Job>, std::num::ParseIntError> {
//!     let id = text.parse()?;
//!     Ok(Rc::new_cyclic(|me| Job { id, me: me.clone() }))
//! }
//! let job = read("7").unwrap();
//! assert_eq!(job.me.upgrade().unwrap().id, 7);
//! assert!(read("x").is_err());
//! ```
//! Bez polja `me`, kad pozivalac već ima `Rc`:
//! ```
//! use std::rc::Rc;
//! struct Job { id: u64 }
//! impl Job {
//!     fn enlist(self: &Rc<Self>, queue: &mut Vec<Rc<Job>>) {
//!         queue.push(Rc::clone(self));
//!     }
//! }
//! let (job, mut queue) = (Rc::new(Job { id: 7 }), Vec::new());
//! job.enlist(&mut queue);
//! assert_eq!((queue[0].id, Rc::strong_count(&job)), (7, 2));
//! ```
//! Ali trait sa takvom metodom ne može iza `dyn`:
//! ```compile_fail,E0038
//! use std::rc::Rc;
//! trait Task { fn enlist(self: &Rc<Self>); }
//! fn all(queue: Vec<Rc<dyn Task>>) {}
//! ```
//! Sa `self: Rc<Self>` može:
//! ```
//! use std::rc::Rc;
//! trait Task { fn enlist(self: Rc<Self>); }
//! fn all(queue: Vec<Rc<dyn Task>>) {}
//! ```

pub mod cyclic;
pub mod early;
pub mod ending;
pub mod later;

/// Za svaku nit pamti koliko je blokova zadate veličine traženo i
/// vraćeno.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        static WANTED: Cell<usize> = const { Cell::new(0) };
        static SEEN: Cell<(u32, u32)> = const { Cell::new((0, 0)) };
    }

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            if layout.size() == WANTED.get() {
                let (made, freed) = SEEN.get();
                SEEN.set((made + 1, freed));
            }
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            if layout.size() == WANTED.get() {
                let (made, freed) = SEEN.get();
                SEEN.set((made, freed + 1));
            }
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Od sada broji samo blokove ove veličine.
    pub fn watch(size: usize) {
        WANTED.set(size);
        SEEN.set((0, 0));
    }

    /// Traženo i vraćeno od poslednjeg `watch`.
    pub fn seen() -> (u32, u32) {
        SEEN.get()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::size_of;
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::rc::{Rc, Weak};

    #[test]
    fn page_example() {
        assert_eq!(later::run(3), "true 3");
        assert_eq!(cyclic::run(3), "3 2 1");
        assert!(catch_unwind(|| early::run(3)).is_err());
        assert_eq!(ending::run(3), "3 true");
    }

    /// Dva brojača od po 8 bajtova, pa vrednost. RefCell dodaje 8.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn one_block_with_the_counters() {
        assert_eq!(size_of::<Weak<cyclic::Job>>(), 8);
        assert_eq!(size_of::<cyclic::Job>(), 16);
        assert_eq!(size_of::<later::Job>(), 24);
        heap::watch(16 + 16);
        let job = cyclic::Job::new(3);
        assert_eq!(heap::seen(), (1, 0));
        drop(job);
        assert_eq!(heap::seen(), (1, 1));
        heap::watch(16 + 24);
        later::run(3);
        assert_eq!(heap::seen(), (1, 1));
    }

    /// Dok zatvorenje radi, jakih veza nema, a adresa je već konačna.
    #[test]
    fn the_address_is_known_before_the_value() {
        let mut place = std::ptr::null();
        let job = Rc::new_cyclic(|me: &Weak<cyclic::Job>| {
            place = me.as_ptr();
            assert!(me.upgrade().is_none());
            let me = me.clone();
            // Slabih veza su dve, ali bez jakih brojač javlja nulu.
            assert_eq!((me.strong_count(), me.weak_count()), (0, 0));
            cyclic::Job { id: 3, me }
        });
        assert_eq!(Rc::as_ptr(&job), place);
        assert_eq!((Rc::strong_count(&job), Rc::weak_count(&job)), (1, 1));
    }

    /// Panika usred pravljenja: zauzeto mesto se vraća.
    #[test]
    fn a_panic_gives_the_place_back() {
        heap::watch(16 + 1000);
        let work = || {
            Rc::new_cyclic(|me: &Weak<[u8; 1000]>| {
                assert_eq!(heap::seen(), (1, 0));
                *me.upgrade().unwrap()
            })
        };
        assert!(catch_unwind(AssertUnwindSafe(work)).is_err());
        assert_eq!(heap::seen(), (1, 1));
    }

    /// Blok čeka i poslednju slabu vezu, ali ne i onu u samoj vrednosti.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn the_own_link_does_not_hold_the_block() {
        heap::watch(32);
        let job = cyclic::Job::new(3);
        let other = job.me.clone();
        drop(job);
        assert_eq!(heap::seen(), (1, 0));
        drop(other);
        assert_eq!(heap::seen(), (1, 1));
        drop(cyclic::Job::new(3));
        assert_eq!(heap::seen(), (2, 2));
    }

    #[derive(Clone)]
    struct Note {
        text: &'static str,
        me: Weak<Note>,
    }

    fn note() -> Rc<Note> {
        Rc::new_cyclic(|me| Note {
            text: "a",
            me: me.clone(),
        })
    }

    /// Kopija vrednosti dobije vezu ka originalu, a ne ka sebi.
    #[test]
    fn a_copy_points_to_the_original() {
        let first = note();
        let second = Rc::new(Note::clone(&first));
        let found = second.me.upgrade().unwrap();
        assert!(Rc::ptr_eq(&found, &first));
        assert!(!Rc::ptr_eq(&found, &second));
    }

    /// Slaba veza ka sebi zauvek zatvara get_mut, a make_mut preseli
    /// vrednost, pa veza ostane bez cilja.
    #[test]
    fn changing_through_rc_breaks_the_link() {
        let mut only = note();
        assert_eq!(Rc::strong_count(&only), 1);
        assert!(Rc::get_mut(&mut only).is_none());
        let before = Rc::as_ptr(&only);
        Rc::make_mut(&mut only).text = "b";
        assert_ne!(Rc::as_ptr(&only), before);
        assert_eq!(only.text, "b");
        assert!(only.me.upgrade().is_none());
        // Ni izneta vrednost više nema vlasnika.
        let out = Rc::try_unwrap(note()).ok().unwrap();
        assert!(out.me.upgrade().is_none());
    }

    /// Prazna veza ne traži memoriju i nikad ne nađe vlasnika.
    #[test]
    fn an_empty_link_costs_nothing() {
        heap::watch(size_of::<[usize; 4]>());
        let empty: Weak<cyclic::Job> = Weak::new();
        assert!(empty.upgrade().is_none());
        assert_eq!(heap::seen(), (0, 0));
    }

    /// Ispravka trećeg programa: u red tek kad je posao gotov.
    #[test]
    fn enlist_after_the_job_is_ready() {
        let mut queue = Vec::new();
        let job = cyclic::Job::new(3);
        queue.push(job.handle());
        assert_eq!((queue[0].id, Rc::strong_count(&job)), (3, 2));
    }
}
