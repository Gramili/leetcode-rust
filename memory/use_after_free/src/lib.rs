//! Use after free: šta se vidi kroz staru adresu kad je mesto već dato nekom drugom.
//!
//! Nijedan program ovde ne čita oslobođenu memoriju. Tuđe se čita samo u
//! modelu, gde je ceo prostor jedan živ niz bajtova.
//!
//! Pogled drži vlasnika na mestu:
//! ```compile_fail,E0505
//! let note = String::from("sastanak");
//! let view = note.as_str();
//! drop(note);
//! println!("{view}");
//! ```
//! Predlog iz te poruke, `clone` bez imena, daje sledeću grešku:
//! ```compile_fail,E0716
//! let note = String::from("sastanak");
//! let view = note.clone().as_str();
//! drop(note);
//! println!("{view}");
//! ```
//! Isto važi za pogled u Rc:
//! ```compile_fail,E0505
//! let note = std::rc::Rc::new(*b"sastanak");
//! let view: &[u8; 8] = &note;
//! drop(note);
//! println!("{view:?}");
//! ```
//! Kopija sa imenom je ispravna popravka:
//! ```
//! let note = String::from("sastanak");
//! let copy = note.clone();
//! drop(note);
//! assert_eq!(copy, "sastanak");
//! ```

pub mod filled;
pub mod same_place;
pub mod stale_read;
pub mod stale_write;
pub mod weak;

/// Broji šta je ova nit tražila i vratila od pravog alokatora.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Broj traženja, broj vraćanja, i veličina poslednjeg traženog bloka.
    type Seen = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, 0)) });

    struct Watching;
    unsafe impl GlobalAlloc for Watching {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, f, _)| (a + 1, f, layout.size())));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, f, n)| (a, f + 1, n)));
            unsafe { System.dealloc(ptr, layout) }
        }
        // Promena veličine nije nov blok, pa se ne broji.
        unsafe fn realloc(&self, ptr: *mut u8, layout: Layout, size: usize) -> *mut u8 {
            unsafe { System.realloc(ptr, layout, size) }
        }
    }
    #[global_allocator]
    static WATCHING: Watching = Watching;

    /// Izvrši posao i vrati rezultat i ono što je za to vreme viđeno.
    pub fn watch<T>(work: impl FnOnce() -> T) -> (T, Seen) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::heap::watch;
    use super::*;
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(stale_read::run("tajna"), "tajnanak, lozinka na 0");
        assert_eq!(stale_write::run("tajna"), "*ajna, ista: false");
        assert_eq!(filled::run("tajna"), "########, lozinka na 8");
        assert_eq!(weak::run("tajna"), "postoji: false, isto mesto: false");
    }

    /// Za ovaj alokator i izdanje bez optimizacije. Jezik to ne obećava, a
    /// sa optimizacijom prevodilac sme da izbaci oba bloka.
    #[test]
    fn a_new_box_lands_on_the_old_place() {
        if cfg!(debug_assertions) {
            for text in ["a", "tajna", "mesecina"] {
                assert_eq!(same_place::run(text), "isto mesto: true");
            }
        }
    }

    /// Lozinka od osam slova prekrije celu belešku, a kraća ostavi rep.
    #[test]
    fn the_tail_of_the_old_word_stays() {
        assert_eq!(stale_read::run("a"), "aastanak, lozinka na 0");
        assert_eq!(stale_read::run("mesecina"), "mesecina, lozinka na 0");
    }

    /// Čekanje u redu samo odlaže: drugi zahtev ipak dobije staro mesto.
    #[test]
    fn waiting_in_line_only_delays() {
        let mut pool = filled::Pool::empty();
        let note = pool.put(b"sastanak");
        pool.release(note);
        assert_eq!(pool.put(b"tajna"), 8);
        assert_eq!(pool.read(note, 8), "########");
        assert_eq!(pool.put(b"drugi"), note);
        assert_eq!(pool.read(note, 8), "drugi###");
    }

    /// Slabi pokazivač ne drži vrednost, ali drži blok.
    #[test]
    fn a_weak_keeps_the_block() {
        let note = Rc::new(*b"sastanak");
        let old = Rc::downgrade(&note);
        let (_, (_, freed, _)) = watch(|| drop(note));
        assert_eq!((freed, old.strong_count()), (0, 0));
        let (_, (_, freed, _)) = watch(|| drop(old));
        assert_eq!(freed, 1);
        // Bez slabog se blok vraća odmah.
        let alone = Rc::new(*b"sastanak");
        let (_, (_, freed, _)) = watch(|| drop(alone));
        assert_eq!(freed, 1);
    }

    /// Dva brojača od po osam bajtova, pa osam slova.
    #[test]
    fn an_rc_block_is_wider() {
        let (note, (asked, _, size)) = watch(|| Rc::new(*b"sastanak"));
        assert_eq!((asked, size, note.len()), (1, 24, 8));
        let (_, (.., size)) = watch(|| Box::new(*b"sastanak"));
        assert_eq!(size, 8);
    }

    /// Brojač sa slike, i još jedan blok za tekst rezultata.
    #[test]
    fn counts_from_the_page() {
        let asked = |f: fn(&str) -> String| watch(|| f("tajna")).1;
        for f in [
            same_place::run,
            stale_read::run,
            stale_write::run,
            filled::run,
            weak::run,
        ] {
            let (asked, freed, _) = asked(f);
            assert_eq!((asked, freed), (3, 2));
        }
    }
}
