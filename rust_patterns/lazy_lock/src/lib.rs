//! LazyLock instead of static mut: tabela poreskih stopa, jedna za ceo
//! program. `static mut` koji se popuni pri prvom pozivu, `LazyLock` sa
//! istim ponašanjem bez `unsafe`, i `OnceLock` kad tekst stiže spolja.
//!
//! `HashMap` ne može da se napravi pri prevođenju. Poruka uz ovu grešku
//! sama predloži `LazyLock`:
//!
//! ```compile_fail,E0015
//! use std::collections::HashMap;
//! static RATES: HashMap<&str, u32> = HashMap::from([("hleb", 10)]);
//! ```
//!
//! Pogled na `static mut` je u izdanju 2024 odbijen (`static_mut_refs`),
//! i kad se `&` ne vidi:
//!
//! ```compile_fail,edition2024
//! static mut NAMES: Vec<String> = Vec::new();
//! let count = unsafe { NAMES.len() };
//! ```
//!
//! U izdanju 2021 isti red je samo upozorenje:
//!
//! ```edition2021
//! static mut NAMES: Vec<String> = Vec::new();
//! let count = unsafe { NAMES.len() };
//! assert_eq!(count, 0);
//! ```
//!
//! Kroz `LazyLock` se vrednost samo čita:
//!
//! ```compile_fail,E0596
//! use std::sync::LazyLock;
//! static NAMES: LazyLock<Vec<u8>> = LazyLock::new(Vec::new);
//! NAMES.push(1);
//! ```
//!
//! Funkcija za popunjavanje ne može da ponese vrednost iz `main`-a:
//!
//! ```compile_fail,E0308
//! use std::sync::LazyLock;
//! let text = String::from("hleb 10");
//! let size: LazyLock<usize> = LazyLock::new(|| text.len());
//! ```
//!
//! Tip koji ne sme među niti ne postaje bezbedan zato što je u bravi:
//!
//! ```compile_fail,E0277
//! use std::{rc::Rc, sync::LazyLock};
//! static NAME: LazyLock<Rc<str>> = LazyLock::new(|| Rc::from("hleb"));
//! ```
//!
//! Prazan `Vec` i `BTreeMap` mogu odmah, pa menjanoj vrednosti treba samo
//! brava, bez `LazyLock`-a:
//!
//! ```
//! use std::{collections::BTreeMap, sync::Mutex};
//! static SEEN: Mutex<BTreeMap<String, u32>> = Mutex::new(BTreeMap::new());
//! *SEEN.lock().unwrap().entry("hleb".into()).or_default() += 1;
//! assert_eq!(SEEN.lock().unwrap()["hleb"], 1);
//! ```

pub mod lazy_lock;
pub mod once_lock;
pub mod static_mut;

#[cfg(test)]
mod tests {
    use super::{lazy_lock, once_lock, static_mut};
    use std::panic::catch_unwind;
    use std::sync::atomic::{AtomicU32, Ordering::SeqCst};
    use std::sync::{Barrier, LazyLock, OnceLock};
    use std::thread;
    use std::time::Duration;

    const TEXT: &str = "hleb 10\nknjiga 10\nlampa 20";

    /// Jedini test koji dira `static_mut` i `once_lock`: testovi idu
    /// uporedo, a prvi od ta dva sme samo jedna nit.
    #[test]
    fn page_example() {
        for (name, rate) in [
            ("hleb", Some(10)),
            ("lampa", Some(20)),
            ("knjiga", Some(10)),
            ("sir", None),
        ] {
            assert_eq!(static_mut::rate(name), rate);
            assert_eq!(lazy_lock::rate(name), rate);
        }

        // Pre `install` nema odgovora; posle njega drugi nema dejstva.
        assert!(catch_unwind(|| once_lock::rate("hleb")).is_err());
        assert!(once_lock::install(TEXT));
        assert_eq!(once_lock::rate("lampa"), Some(20));
        assert!(!once_lock::install("lampa 99"));
        assert_eq!(once_lock::rate("lampa"), Some(20));
        assert_eq!(once_lock::rate("sir"), None);
    }

    /// Osam niti odjednom, a pravljenje traje: jedno pravljenje, i svi
    /// gledaju istu vrednost.
    #[test]
    fn lazy_builds_once_and_others_wait() {
        static MADE: AtomicU32 = AtomicU32::new(0);
        static NAMES: LazyLock<Vec<u32>> = LazyLock::new(|| {
            thread::sleep(Duration::from_millis(20));
            MADE.fetch_add(1, SeqCst);
            vec![1, 2, 3]
        });
        let start = Barrier::new(8);
        let seen: Vec<usize> = thread::scope(|s| {
            let look = || {
                start.wait();
                NAMES.as_ptr() as usize
            };
            let all: Vec<_> = (0..8).map(|_| s.spawn(look)).collect();
            all.into_iter().map(|t| t.join().unwrap()).collect()
        });
        assert_eq!(MADE.load(SeqCst), 1);
        assert!(seen.iter().all(|&at| at == seen[0]));
    }

    /// Dok niko ne pristupi, funkcija se ne zove.
    #[test]
    fn untouched_lazy_costs_nothing() {
        static MADE: AtomicU32 = AtomicU32::new(0);
        static NAME: LazyLock<u32> = LazyLock::new(|| MADE.fetch_add(1, SeqCst) + 7);
        assert_eq!(MADE.load(SeqCst), 0);
        assert_eq!(*NAME, 7);
        assert_eq!((*NAME, MADE.load(SeqCst)), (7, 1));
    }

    /// Panika u pravljenju: svaki sledeći pristup puca, bez ponavljanja.
    #[test]
    fn failed_build_stays_failed() {
        static TRIES: AtomicU32 = AtomicU32::new(0);
        static NAME: LazyLock<u32> = LazyLock::new(|| {
            TRIES.fetch_add(1, SeqCst);
            panic!("tabela nije ispravna")
        });
        assert!(catch_unwind(|| *NAME).is_err());
        assert!(catch_unwind(|| *NAME).is_err());
        assert_eq!(TRIES.load(SeqCst), 1);
    }

    /// `OnceLock` posle panike ostaje prazan, pa može da se pokuša opet.
    #[test]
    fn once_lock_can_retry() {
        let cell = OnceLock::new();
        assert!(catch_unwind(|| *cell.get_or_init(|| panic!("fajl"))).is_err());
        assert_eq!(cell.get_or_init(|| 5), &5);
        // Drugi tekst se ćutke ne gleda.
        assert_eq!(cell.get_or_init(|| 6), &5);
    }

    /// Mala i poznata tabela: `match` radi isto, bez ikakvog stanja.
    #[test]
    fn small_table_as_match() {
        const fn rate(name: &str) -> Option<u32> {
            match name.as_bytes() {
                b"hleb" | b"knjiga" => Some(10),
                b"lampa" => Some(20),
                _ => None,
            }
        }
        for name in ["hleb", "knjiga", "lampa", "sir"] {
            assert_eq!(rate(name), lazy_lock::rate(name));
        }
    }
}
