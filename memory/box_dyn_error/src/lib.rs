//! `Box<dyn Error>`: šta upitnik napravi na heap-u, i kako se do
//! prave greške dolazi nazad.
//!
//! Rezultat sa ovakvom greškom ne sme iz niti u nit:
//! ```compile_fail,E0277
//! use std::error::Error;
//! fn read(text: &str) -> Result<u32, Box<dyn Error>> {
//!     Ok(text.parse()?)
//! }
//! let other = std::thread::spawn(|| read("500 kg"));
//! ```
//! Sa `Send + Sync` sme:
//! ```
//! use std::error::Error;
//! type Failure = Box<dyn Error + Send + Sync>;
//! fn read(text: &str) -> Result<u32, Failure> {
//!     Ok(text.parse()?)
//! }
//! let other = std::thread::spawn(|| read("500 kg"));
//! assert!(other.join().unwrap().is_err());
//! // Uži tip postaje širi običnom dodelom.
//! let error: Box<dyn Error> = read("500 kg").unwrap_err();
//! assert_eq!(error.to_string(), "invalid digit found in string");
//! ```
//! Upitnik tu dodelu ne radi:
//! ```compile_fail,E0277
//! use std::error::Error;
//! fn read() -> Result<u32, Box<dyn Error + Send + Sync>> {
//!     Err("ne".into())
//! }
//! fn all() -> Result<u32, Box<dyn Error>> {
//!     Ok(read()?)
//! }
//! ```
//! `Box<dyn Error>` ni sam nije `Error`:
//! ```compile_fail,E0277
//! use std::error::Error;
//! fn show(error: impl Error) -> String { error.to_string() }
//! let error: Box<dyn Error> = "ima razmak".into();
//! show(error);
//! ```
//! Pogled na ono unutra jeste:
//! ```
//! use std::error::Error;
//! fn show(error: &dyn Error) -> String { error.to_string() }
//! let error: Box<dyn Error> = "ima razmak".into();
//! assert_eq!(show(&*error), "ima razmak");
//! ```
//! Ni `String` nije `Error`, pa ne može ni da se traži:
//! ```compile_fail,E0277
//! use std::error::Error;
//! let error: Box<dyn Error> = "ima razmak".into();
//! error.is::<String>();
//! ```

pub mod downcast;
pub mod from_text;
pub mod passed_up;
pub mod question_mark;
pub mod success;

/// Broji traženja memorije i bajtove u svojoj niti.
#[cfg(test)]
mod heap {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local! {
        static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) };
    }

    struct Counting;
    // SAFETY: sav posao radi `System`; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (blocks, bytes) = SEEN.get();
            SEEN.set((blocks + 1, bytes + layout.size()));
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
    use super::downcast::TooLong;
    use super::heap::count;
    use super::*;
    use std::error::Error;
    use std::mem::{size_of, size_of_val};
    use std::num::ParseIntError;

    type Boxed = Box<dyn Error>;

    fn read(text: &str) -> Result<u32, Boxed> {
        Ok(text.parse::<u32>()?)
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn page_example() {
        let text = "500 kg";
        assert_eq!(success::run(text), "500 16");
        let message = "invalid digit found in string";
        assert_eq!(question_mark::run(text), message);
        assert_eq!(from_text::run(text), "ima razmak false");
        assert_eq!(downcast::run(text), "6 2");
        assert_eq!(passed_up::run(text), "true");
    }

    /// Uspeh ne traži ništa, a greška tačno onoliko koliko je velika.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn only_failure_asks_for_memory() {
        assert_eq!(count(|| read("500")).1, 0);
        let (_, blocks, bytes) = count(|| read("500 kg"));
        assert_eq!((blocks, bytes), (1, size_of::<ParseIntError>()));
        assert_eq!(size_of::<ParseIntError>(), 1);
        let make = || -> Boxed { Box::new(TooLong { limit: 2, got: 6 }) };
        let (_, blocks, bytes) = count(make);
        assert_eq!((blocks, bytes), (1, 16));
    }

    /// Rečenica: slova, i posebno String koji ih drži.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn text_costs_two_blocks() {
        let make = || -> Boxed { "ima razmak".into() };
        let (error, blocks, bytes) = count(make);
        assert_eq!((blocks, bytes), (2, 10 + 24));
        assert_eq!(size_of_val(&*error), 24);
        // Gotov String donosi svoja slova, pa ostaje samo jedan blok.
        let ready = String::from("ima razmak");
        let (_, blocks, bytes) = count(|| Boxed::from(ready));
        assert_eq!((blocks, bytes), (1, 24));
    }

    /// Greška koja nema šta da čuva ne traži ni blok.
    #[test]
    fn an_empty_error_asks_for_nothing() {
        #[derive(Debug)]
        struct Closed;
        impl std::fmt::Display for Closed {
            fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
                f.write_str("zatvoreno")
            }
        }
        impl Error for Closed {}
        let make = || -> Boxed { Box::new(Closed) };
        let (error, blocks, _) = count(make);
        assert_eq!((error.to_string().as_str(), blocks), ("zatvoreno", 0));
    }

    /// Kroz deset funkcija prolazi isti blok.
    #[test]
    fn passing_up_does_not_box_again() {
        fn deep(level: u32, text: &str) -> Result<u32, Boxed> {
            if level == 0 {
                return read(text);
            }
            let n = deep(level - 1, text)?;
            Ok(n + 1)
        }
        assert_eq!(count(|| deep(10, "500 kg")).1, 1);
    }

    /// Pogrešan tip vrati isti Box, a pravi zadrži isti blok.
    #[test]
    fn downcast_keeps_the_block() {
        let error: Boxed = Box::new(TooLong { limit: 2, got: 6 });
        let place = (&raw const *error).cast::<u8>();
        let (own, blocks, _) = count(|| {
            let back = error.downcast::<ParseIntError>().unwrap_err();
            back.downcast::<TooLong>().unwrap()
        });
        assert_eq!(blocks, 0);
        assert_eq!((&raw const *own).cast::<u8>(), place);
        assert_eq!(own.to_string(), "znakova 6, a sme 2");
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes_in_the_table() {
        assert_eq!(size_of::<Boxed>(), 16);
        assert_eq!(size_of::<Result<u32, Boxed>>(), 16);
        assert_eq!(size_of::<Result<(), Boxed>>(), 16);
        assert_eq!(size_of::<Result<u32, ParseIntError>>(), 8);
        assert_eq!(size_of::<Box<TooLong>>(), 8);
    }
}
