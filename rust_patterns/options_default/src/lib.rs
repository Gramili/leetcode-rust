//! Options struct with Default: veza sa bazom ima četiri podešavanja, a dva
//! su `bool`. Zamenjena mesta se prevedu; imena uz vrednosti to ne daju.
//!
//! Zamena mesta različitog tipa se vidi pri prevođenju:
//!
//! ```compile_fail,E0308
//! use pat_options_default::positional::connect;
//! connect("db.local", true, 30, false, 3);
//! ```
//!
//! Izostavljen argument takođe:
//!
//! ```compile_fail,E0061
//! pat_options_default::positional::connect("db.local", 30, true, 3);
//! ```
//!
//! Dva `bool` zamenjena mesta prolaze:
//!
//! ```
//! use pat_options_default::positional::connect;
//! let (tls, compress) = (true, false);
//! let text = connect("db.local", 30, compress, tls, 3);
//! assert!(text.contains("tls false"));
//! ```
//!
//! Pogrešno ime polja se javi:
//!
//! ```compile_fail,E0560
//! use pat_options_default::options::Options;
//! let o = Options { timeuot: 30, ..Options::default() };
//! ```
//!
//! Bez `..` moraju da se navedu sva polja:
//!
//! ```compile_fail,E0063
//! use pat_options_default::options::Options;
//! let o = Options { tls: true };
//! ```
//!
//! Dok oznake nema, i tuđ paket sme da piše dve tačke:
//!
//! ```
//! use pat_options_default::options::Options;
//! let o = Options { retries: 3, ..Options::default() };
//! assert_eq!((o.timeout, o.tls), (10, true));
//! ```
//!
//! Uz `#[non_exhaustive]` ne sme, ni sa svim poljima ni sa `..`:
//!
//! ```compile_fail,E0639
//! use pat_options_default::library::Options;
//! let o = Options { retries: 3, ..Options::default() };
//! ```
//!
//! ```compile_fail,E0639
//! use pat_options_default::library::Options;
//! let o = Options { timeout: 1, tls: true, compress: false, retries: 3 };
//! ```
//!
//! Dodela polja i dalje radi, i to je oblik koji ostaje:
//!
//! ```
//! use pat_options_default::library::{Options, connect};
//! let mut o = Options::default();
//! o.retries = 3;
//! assert!(connect("db.local", &o).ends_with("timeout 10, retries 3"));
//! ```
//!
//! Čitanje traži `..`, jer polja može da bude još:
//!
//! ```compile_fail,E0638
//! use pat_options_default::library::Options;
//! let Options { timeout, tls, compress, retries } = Options::default();
//! ```
//!
//! U svom paketu rastavljanje bez `..` hvata zaboravljeno polje:
//!
//! ```compile_fail,E0027
//! struct Options { timeout: u32, retries: u32 }
//! fn connect(options: &Options) -> u32 {
//!     let Options { timeout } = options;
//!     *timeout
//! }
//! ```
//!
//! Privatno polje zatvara dve tačke i bez te oznake:
//!
//! ```compile_fail,E0451
//! mod db {
//!     #[derive(Default)]
//!     pub struct Options { pub retries: u32, secret: u32 }
//! }
//! let o = db::Options { retries: 3, ..Default::default() };
//! ```
//!
//! Vrednost posle `..` se troši ako se iz nje uzme polje bez `Copy`:
//!
//! ```compile_fail,E0382
//! #[derive(Default)]
//! struct Options { user: String, retries: u32 }
//! let base = Options::default();
//! let one = Options { retries: 3, ..base };
//! println!("{}", base.user);
//! ```

pub mod library;
pub mod options;
pub mod positional;

#[cfg(test)]
mod tests {
    use super::{library, options, positional};

    const GOOD: &str = "db.local: tls true, compress false, timeout 30, retries 3";

    /// Primer sa stranice: isti zahtev, a samo jedan poziv gubi tls.
    #[test]
    fn page_example() {
        assert_eq!(
            positional::open_database(),
            "db.local: tls false, compress true, timeout 30, retries 3"
        );
        assert_eq!(options::open_database(), GOOD);
        assert_eq!(library::open_database(), GOOD);
    }

    /// Od 24 rasporeda četiri vrednosti prevode se 4, a tačan je jedan.
    #[test]
    fn orders_that_compile() {
        // Tip svakog mesta u potpisu: broj, bool, bool, broj.
        let number = [true, false, false, true];
        let (mut all, mut compile) = (0, 0);
        for code in 0..256usize {
            let order: Vec<usize> = (0..4).map(|i| code >> (2 * i) & 3).collect();
            if (0..4).any(|v| !order.contains(&v)) {
                continue;
            }
            all += 1;
            compile += usize::from((0..4).all(|i| number[i] == number[order[i]]));
        }
        assert_eq!((all, compile), (24, 4));
    }

    /// Redosled imena u zapisu ne menja ništa.
    #[test]
    fn order_of_names_does_not_matter() {
        let a = options::Options {
            tls: false,
            retries: 5,
            ..Default::default()
        };
        let b = options::Options {
            retries: 5,
            tls: false,
            ..Default::default()
        };
        assert_eq!(a, b);
    }

    /// Zamka: `derive` daje nulu i `false`, a ne razumne vrednosti.
    #[test]
    fn derived_default_is_all_zero() {
        #[derive(Default, Debug, PartialEq)]
        struct Options {
            timeout: u32,
            tls: bool,
        }
        let zero = Options {
            timeout: 0,
            tls: false,
        };
        assert_eq!(Options::default(), zero);
        let ours = options::Options::default();
        assert_eq!((ours.timeout, ours.tls), (10, true));
    }

    /// Posle `..` može bilo koja vrednost istog tipa, ne samo podrazumevana.
    #[test]
    fn rest_from_another_value() {
        let main = options::Options {
            timeout: 30,
            retries: 3,
            ..Default::default()
        };
        let slow = options::Options {
            timeout: 120,
            ..main.clone()
        };
        assert_eq!((slow.timeout, slow.retries), (120, 3));
        assert_eq!(main.timeout, 30);
    }

    /// Standardni graditelj: `create` bez `write` se odbija tek na kraju.
    #[test]
    #[allow(clippy::suspicious_open_options)]
    fn open_options_checks_the_pair() {
        let path = std::env::temp_dir().join("pat_options_default_nema");
        let pair = std::fs::OpenOptions::new()
            .read(true)
            .create(true)
            .open(path);
        let kind = pair.map(|_| ()).unwrap_err().kind();
        assert_eq!(kind, std::io::ErrorKind::InvalidInput);
    }

    /// Izraz posle `..` napravi celu vrednost, pa se navedeno polje baci.
    #[test]
    fn default_is_built_whole() {
        use std::cell::Cell;
        thread_local!(static BUILT: Cell<u32> = const { Cell::new(0) });
        struct Name(&'static str);
        impl Default for Name {
            fn default() -> Name {
                BUILT.with(|b| b.set(b.get() + 1));
                Name("app")
            }
        }
        #[derive(Default)]
        struct Options {
            name: Name,
            retries: u32,
        }
        let o = Options {
            name: Name("web"),
            ..Default::default()
        };
        assert_eq!((o.name.0, o.retries), ("web", 0));
        assert_eq!(BUILT.with(Cell::get), 1);
    }
}
