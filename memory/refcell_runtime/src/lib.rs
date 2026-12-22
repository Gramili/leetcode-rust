//! RefCell at runtime: pravilo pozajmljivanja koje se proverava dok program radi.

pub mod asking;
pub mod panicking;
pub mod reading;
pub mod writing;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::{Ref, RefCell};
    use std::mem::size_of;

    #[test]
    fn page_example() {
        assert_eq!(reading::run("mapa"), "8 true");
        assert_eq!(writing::run("mapa"), "mapa!");
        assert_eq!(asking::run("mapa"), "true true");
    }

    #[test]
    #[should_panic(expected = "already borrowed")]
    fn writing_while_someone_reads_panics() {
        panicking::run("mapa");
    }

    /// Brojač je 8 bajtova uz vrednost, a čuvar su dve adrese.
    #[test]
    fn the_counter_is_eight_bytes() {
        assert_eq!(size_of::<RefCell<String>>(), size_of::<String>() + 8);
        assert_eq!(size_of::<Ref<String>>(), 16);
    }

    /// Čuvar se vraća i kad funkcija izađe panikom.
    #[test]
    fn a_panic_gives_the_borrow_back() {
        let cell = RefCell::new(0);
        let inside = std::panic::AssertUnwindSafe(|| {
            let _w = cell.borrow_mut();
            panic!("usred izmene");
        });
        assert!(std::panic::catch_unwind(inside).is_err());
        assert!(cell.try_borrow().is_ok());
    }

    /// Čuvar bez imena živi do kraja naredbe, pa ovo prolazi.
    #[test]
    fn a_nameless_guard_ends_with_the_statement() {
        let cell = RefCell::new(String::from("a"));
        cell.borrow_mut().push('!');
        cell.borrow_mut().push('!');
        assert_eq!(*cell.borrow(), "a!!");
    }
}
