//! Owned struct instead of a lifetime parameter: server čita podešavanja
//! iz fajla i menja ih dok radi. Pogledi u tekst, namerno neoslobođen
//! tekst, i struktura koja je vlasnik svojih vrednosti.
//!
//! Pogled u polju bez oznake trajanja se ne prevodi:
//!
//! ```compile_fail,E0106
//! struct Config {
//!     host: &str,
//! }
//! ```
//!
//! Funkcija koja je tekst napravila ne može da vrati pogled u njega:
//!
//! ```compile_fail,E0515
//! struct Config<'a> {
//!     host: &'a str,
//! }
//! fn load<'a>() -> Config<'a> {
//!     let text = String::from("db1");
//!     Config { host: &text }
//! }
//! ```
//!
//! Tekst ne može da se zameni dok ga podešavanja gledaju:
//!
//! ```compile_fail,E0506
//! struct Config<'a> {
//!     host: &'a str,
//! }
//! let mut text = String::from("db1");
//! let config = Config { host: &text };
//! text = String::from("db2");
//! println!("{}", config.host);
//! ```
//!
//! Struktura sa pogledom ne može u nit koja nije ograničena:
//!
//! ```compile_fail,E0597
//! struct Config<'a> {
//!     host: &'a str,
//! }
//! let text = String::from("db1");
//! let config = Config { host: &text };
//! let work = std::thread::spawn(move || config.host.len());
//! work.join().unwrap();
//! ```
//!
//! Ista nit sa vlasnikom u polju prolazi:
//!
//! ```
//! struct Config {
//!     host: String,
//! }
//! let config = Config { host: String::from("db1") };
//! let work = std::thread::spawn(move || config.host.len());
//! assert_eq!(work.join().unwrap(), 3);
//! ```

pub mod borrowed;
pub mod leaked;
pub mod owned;

#[cfg(test)]
mod tests {
    use super::{borrowed, leaked, owned};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Broji bajtove koje je ova nit uzela a nije vratila, i zahteve.
    struct Counting;
    thread_local! {
        static HELD: Cell<isize> = const { Cell::new(0) };
        static CALLS: Cell<u32> = const { Cell::new(0) };
    }
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            HELD.with(|h| h.set(h.get() + layout.size() as isize));
            CALLS.with(|c| c.set(c.get() + 1));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            HELD.with(|h| h.set(h.get() - layout.size() as isize));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static ALLOCATOR: Counting = Counting;

    const FIRST: &str = "host=db1; user=ana; note=proba";
    const SECOND: &str = "host=db2; user=ana; note=nova baza";

    /// Tekstovi nastaju tek kad ih petlja zatraži, kao iz fajla.
    fn files(list: &[(&'static str, u32)]) -> impl Iterator<Item = (String, u32)> {
        list.iter().map(|(text, n)| (text.to_string(), *n))
    }

    fn all(list: &[(&'static str, u32)]) -> [Option<String>; 3] {
        [
            borrowed::run(files(list)),
            leaked::run(files(list)),
            owned::run(files(list)),
        ]
    }

    #[test]
    fn page_example() {
        let [a, b, c] = all(&[(FIRST, 2), (SECOND, 1)]);
        // Server sa pogledima je napravljen iznova, pa je brojač manji.
        assert_eq!(a.as_deref(), Some("ana@db2, zahteva: 1"));
        assert_eq!(b.as_deref(), Some("ana@db2, zahteva: 3"));
        assert_eq!(c, b);
    }

    #[test]
    fn one_file_and_missing_key() {
        for report in all(&[(FIRST, 4)]) {
            assert_eq!(report.as_deref(), Some("ana@db1, zahteva: 4"));
        }
        assert_eq!(all(&[("host=db1", 1)]), [None, None, None]);
        assert_eq!(all(&[]), [None, None, None]);
    }

    #[test]
    fn leaked_texts_stay() {
        let before = HELD.get();
        let report = leaked::run(files(&[(FIRST, 2), (SECOND, 1)]));
        drop(report);
        let held = HELD.get() - before;
        assert_eq!(held as usize, FIRST.len() + SECOND.len());
    }

    #[test]
    fn owned_keeps_only_values() {
        let before = HELD.get();
        let config = owned::load(FIRST.to_string()).unwrap();
        assert_eq!(HELD.get() - before, 6); // db1 i ana
        drop(config);
        assert_eq!(HELD.get(), before);
    }

    /// Čitanje: pogledi ne traže memoriju, vlasnik traži dvaput.
    #[test]
    fn requests_for_memory() {
        let text = FIRST.to_string();
        let before = CALLS.get();
        let config = borrowed::Config::parse(&text).unwrap();
        assert_eq!((config.host, config.user), ("db1", "ana"));
        assert_eq!(CALLS.get(), before);
        owned::load(text).unwrap();
        assert_eq!(CALLS.get(), before + 2);
    }

    #[test]
    fn sizes() {
        use std::mem::size_of;
        assert_eq!(size_of::<borrowed::Config>(), 32);
        assert_eq!(size_of::<owned::Config>(), 48);
    }

    /// Koliko redova bez komentara nosi oznaku trajanja.
    #[test]
    fn marked_lines() {
        let marked = |code: &str| {
            let code = code.lines().filter(|l| !l.trim().starts_with("//"));
            code.filter(|l| l.contains("'a")).count()
        };
        assert_eq!(marked(include_str!("borrowed.rs")), 10);
        assert_eq!(marked(include_str!("owned.rs")), 1);
    }

    /// Pogled u literal traje zauvek, i ne curi ništa.
    #[test]
    fn literal_needs_no_leak() {
        let config = borrowed::Config::parse(FIRST).unwrap();
        let work = std::thread::spawn(move || config.host.len());
        assert_eq!(work.join().unwrap(), 3);
    }
}
