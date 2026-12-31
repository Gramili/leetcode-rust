//! CString and foreign code: tekst sa nulom na kraju, i ko ga poseduje dok ga C čita.
//!
//! Adresa teksta iz Rusta nije ono što C funkcija traži. Na ovoj platformi
//! je `c_char` isto što i `i8`; gde je `u8`, ovo bi se prevelo:
//! ```compile_fail,E0308
//! use std::ffi::c_char;
//! unsafe extern "C" { fn strlen(s: *const c_char) -> usize; }
//! let n = unsafe { strlen("hvala".as_ptr()) };
//! ```
//! `CStr` sa imenom ne može da nadživi svoj `CString`:
//! ```compile_fail,E0505
//! use std::ffi::{CStr, CString};
//! let name = CString::new("hvala").unwrap();
//! let view: &CStr = name.as_c_str();
//! drop(name);
//! println!("{view:?}");
//! ```
//! Ni pogled na `CString` bez imena:
//! ```compile_fail,E0716
//! use std::ffi::{CStr, CString};
//! let view: &CStr = CString::new("hvala").unwrap().as_c_str();
//! println!("{view:?}");
//! ```
//! Upozorenje o adresi bez vlasnika može da se pretvori u grešku:
//! ```compile_fail
//! #![deny(dangling_pointers_from_temporaries)]
//! let p = std::ffi::CString::new("hvala").unwrap().as_ptr();
//! ```
//! Nula u samom zapisu `c"..."` se ne prevodi:
//! ```compile_fail
//! let s = c"hva\0la";
//! ```

pub mod from_buffer;
pub mod inner_zero;
pub mod literal;
// Upozorenje je tema tog programa, i kroz p se ne čita ništa.
#[allow(dangling_pointers_from_temporaries)]
pub mod no_owner;
pub mod zero_end;

/// Broji šta je ova nit tražila i vratila od pravog alokatora.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Broj traženja, broj vraćanja, i veličina poslednjeg traženog bloka.
    type Seen = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Seen> = const { Cell::new((0, 0, 0)) });

    // Prvi bajt bloka u trenutku vraćanja, kad test to zatraži.
    thread_local!(static PEEK: Cell<Option<u8>> = const { Cell::new(None) });

    struct Watching;
    unsafe impl GlobalAlloc for Watching {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            SEEN.with(|s| s.update(|(a, f, _)| (a + 1, f, layout.size())));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            SEEN.with(|s| s.update(|(a, f, n)| (a, f + 1, n)));
            if PEEK.get().is_some() {
                // SAFETY: blok još nije vraćen, a test ga je celog popunio.
                PEEK.set(Some(unsafe { *ptr }));
            }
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

    /// Prvi bajt bloka koji posao vrati, pogledan pre nego što ga dobije sistem.
    pub fn first_byte_when_freed(work: impl FnOnce()) -> Option<u8> {
        PEEK.set(Some(b'?'));
        work();
        PEEK.take()
    }
}

#[cfg(test)]
mod tests {
    use super::heap::{first_byte_when_freed, watch};
    use super::*;
    use std::ffi::{CStr, CString};

    #[test]
    fn page_example() {
        assert_eq!(zero_end::run("hvala"), "slova 5, bajtova 6");
        let answer = "slika: true, nula na mestu 5";
        assert_eq!(inner_zero::run("hvala"), answer);
        assert_eq!(from_buffer::run("hvala"), "hvala, od 12 zauzeto 6");
        assert_eq!(literal::run("hvala"), "hvala je kraj: false");
        assert_eq!(literal::run("kraj"), "kraj je kraj: true");
    }

    /// Za alokator na ovom računaru. Jezik to ne obećava.
    #[test]
    fn the_next_text_takes_the_place() {
        for text in ["a", "hvala", "mesecina"] {
            let answer = "p vodi u tekst drugi: true";
            assert_eq!(no_owner::run(text), answer);
        }
    }

    /// Od `&str` jedan blok, odmah sa mestom za nulu.
    #[test]
    fn one_block_with_room_for_the_zero() {
        let (name, (asked, _, size)) = watch(|| CString::new("hvala").unwrap());
        assert_eq!((asked, size), (1, 6));
        assert_eq!(name.as_bytes_with_nul(), b"hvala\0");
        assert_eq!(name.as_bytes(), b"hvala");
        let (_, (asked, _, size)) = watch(|| CString::new("").unwrap());
        assert_eq!((asked, size), (1, 1));
    }

    /// `CString` pri nestajanju upiše nulu na početak, a `String` ne dira slova.
    #[test]
    fn a_dying_cstring_empties_itself() {
        let name = CString::new("hvala").unwrap();
        assert_eq!(first_byte_when_freed(|| drop(name)), Some(0));
        let plain = String::from("hvala");
        assert_eq!(first_byte_when_freed(|| drop(plain)), Some(b'h'));
    }

    /// Bez imena je u redu ako se adresa potroši u istoj naredbi.
    #[test]
    fn a_nameless_text_lives_through_the_call() {
        unsafe extern "C" {
            fn strlen(s: *const std::ffi::c_char) -> usize;
        }
        // SAFETY: tekst bez imena živi do tačke i zareza.
        let n = unsafe { strlen(CString::new("hvala").unwrap().as_ptr()) };
        assert_eq!(n, 5);
    }

    /// I standardna biblioteka odbija nulu u imenu datoteke.
    #[test]
    fn std_refuses_a_zero_in_a_path() {
        let error = std::fs::File::open("hvala\0.png").unwrap_err();
        assert_eq!(error.kind(), std::io::ErrorKind::InvalidInput);
    }

    /// Kapaciteta nema, i `&CStr` nosi dužinu zajedno sa nulom.
    #[test]
    fn sizes() {
        assert_eq!(size_of::<CString>(), 16);
        assert_eq!(size_of::<&CStr>(), 16);
        assert_eq!(size_of_val(c"hvala"), 6);
        assert_eq!(c"hvala".count_bytes(), 5);
    }

    /// Posle greške se bajtovi vraćaju, u istom bloku.
    #[test]
    fn the_error_gives_the_bytes_back() {
        let path = String::from("hvala\0.png");
        let place = path.as_ptr();
        let (error, (asked, freed, _)) = watch(|| CString::new(path).unwrap_err());
        assert_eq!((asked, freed, error.nul_position()), (0, 0, 5));
        let back = error.into_vec();
        assert_eq!((back.as_ptr(), back.len()), (place, 10));
    }

    /// Koliko bi C video: samo do prve nule.
    #[test]
    fn reading_stops_at_the_first_zero() {
        let seen = CStr::from_bytes_until_nul(b"hvala\0.png\0").unwrap();
        assert_eq!(seen, c"hvala");
        assert!(CStr::from_bytes_until_nul(b"bez nule").is_err());
        // Ovaj oblik traži da je nula samo na kraju.
        let whole = [&b"hvala"[..], b"\0.png\0"].concat();
        assert!(CStr::from_bytes_with_nul(&whole).is_err());
    }

    /// C ne obećava UTF-8, pa `to_str` ume da odbije.
    #[test]
    fn foreign_text_may_not_be_utf8() {
        let latin2 = c"\xb9ta";
        assert!(latin2.to_str().is_err());
        assert_eq!(latin2.to_string_lossy(), "\u{fffd}ta");
        assert_eq!(c"šta".to_str(), Ok("šta"));
        assert_eq!((c"šta".count_bytes(), "šta".chars().count()), (4, 3));
    }

    /// `into_raw` i `from_raw`: ista adresa, i vlasnik se vrati.
    #[test]
    fn ownership_leaves_and_returns() {
        let name = CString::new("hvala").unwrap();
        let place = name.as_ptr();
        let (p, (_, freed, _)) = watch(|| name.into_raw());
        assert_eq!((p.cast_const(), freed), (place, 0));
        // SAFETY: p je iz into_raw, dužina nije menjana, vraća se jednom.
        let back = unsafe { CString::from_raw(p) };
        assert_eq!(back.as_c_str(), c"hvala");
    }

    /// Brojač sa slike, i još jedan blok za tekst rezultata.
    #[test]
    fn counts_from_the_page() {
        type Program = fn(&str) -> String;
        let programs: [(Program, usize); 5] = [
            (zero_end::run, 1),
            (inner_zero::run, 1),
            (no_owner::run, 2),
            (from_buffer::run, 1),
            (literal::run, 1),
        ];
        for (f, blocks) in programs {
            let (_, (asked, freed, _)) = watch(|| f("hvala"));
            assert_eq!((asked, freed), (blocks + 1, blocks));
        }
    }
}
