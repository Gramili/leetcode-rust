//! Temporaries: vrednost bez imena, gde stoji i kada nestaje.
//!
//! Pogled ne sme da nadživi vrednost bez imena:
//! ```compile_fail,E0716
//! let s = String::from("hvala").as_str();
//! s.len();
//! ```
//! Ni kad pogled prođe kroz funkciju:
//! ```compile_fail,E0716
//! fn same(s: &String) -> &String { s }
//! let s = same(&String::from("hvala"));
//! s.len();
//! ```
//! Ni kad se promenljivoj dodeli kasnije, jer to nije `let`:
//! ```compile_fail,E0716
//! let s;
//! s = &String::from("hvala");
//! s.len();
//! ```
//!
//! Poslednji izraz funkcije, izdanje 2021 pa 2024:
//! ```compile_fail,E0597,edition2021
//! fn size() -> usize {
//!     let cell = std::cell::RefCell::new(String::from("hvala"));
//!     cell.borrow().len()
//! }
//! ```
//! ```edition2024
//! fn size() -> usize {
//!     let cell = std::cell::RefCell::new(String::from("hvala"));
//!     cell.borrow().len()
//! }
//! assert_eq!(size(), 5);
//! ```
//! Obrnut slučaj, pogled iznet iz unutrašnjeg bloka:
//! ```edition2021
//! let n = { &String::from("hvala") }.len();
//! assert_eq!(n, 5);
//! ```
//! ```compile_fail,E0716,edition2024
//! let n = { &String::from("hvala") }.len();
//! ```
//!
//! `if let`, izdanje 2021 pa 2024. Čuvar u grani `else`:
//! ```edition2021
//! let cell = std::cell::RefCell::new(None::<String>);
//! if let Some(_) = cell.borrow().as_ref() {
//!     unreachable!();
//! } else {
//!     assert!(cell.try_borrow_mut().is_err());
//! };
//! ```
//! ```edition2024
//! let cell = std::cell::RefCell::new(None::<String>);
//! if let Some(_) = cell.borrow().as_ref() {
//!     unreachable!();
//! } else {
//!     assert!(cell.try_borrow_mut().is_ok());
//! }
//! ```
//! `match` i običan `if` su isti u oba:
//! ```edition2021
//! let cell = std::cell::RefCell::new(None::<String>);
//! match cell.borrow().as_ref() {
//!     Some(_) => unreachable!(),
//!     None => assert!(cell.try_borrow_mut().is_err()),
//! };
//! if cell.borrow().is_none() {
//!     assert!(cell.try_borrow_mut().is_ok());
//! }
//! ```
//! ```edition2024
//! let cell = std::cell::RefCell::new(None::<String>);
//! match cell.borrow().as_ref() {
//!     Some(_) => unreachable!(),
//!     None => assert!(cell.try_borrow_mut().is_err()),
//! };
//! if cell.borrow().is_none() {
//!     assert!(cell.try_borrow_mut().is_ok());
//! }
//! ```

pub mod arguments;
pub mod extended;
pub mod if_let;
pub mod one_line;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::{Cell, RefCell};

    /// Ovaj paket je u izdanju 2024, pa if_let ovde ne pada.
    #[test]
    fn page_example() {
        assert_eq!(one_line::run("hvala"), "hvala true");
        assert_eq!(one_line::run("ok"), "ok false");
        assert_eq!(arguments::run("hvala"), "hvala 8");
        assert_eq!(extended::run("hvala"), "hvala 5");
        assert_eq!(if_let::run("hvala"), "hvala 5");
    }

    /// Kapacitet sa slike u prvom programu.
    #[test]
    fn uppercase_asks_for_exactly_enough() {
        for t in ["a", "ok", "hvala", "memorija"] {
            assert_eq!(t.to_uppercase().capacity(), t.len());
        }
    }

    /// Upiše svoje ime kad nestane.
    struct Loud<'a>(&'static str, &'a RefCell<Vec<&'static str>>);

    impl Loud<'_> {
        fn see(&self) -> &Self {
            self
        }
        fn id(&self) -> usize {
            self.0.len()
        }
    }

    impl Drop for Loud<'_> {
        fn drop(&mut self) {
            self.1.borrow_mut().push(self.0);
        }
    }

    fn both(a: &Loud, b: &Loud) -> usize {
        a.id() + b.id()
    }

    /// U jednoj naredbi vrednosti bez imena nestaju unazad, na njenom kraju.
    #[test]
    fn nameless_values_drop_backwards_at_the_semicolon() {
        let log = RefCell::new(Vec::new());
        let n = both(&Loud("a", &log), &Loud("b", &log));
        assert_eq!((n, log.take()), (2, vec!["b", "a"]));
    }

    /// Znak & odmah iza = produži život do kraja bloka.
    #[test]
    fn let_and_extends_to_the_end_of_the_block() {
        let log = RefCell::new(Vec::new());
        {
            let x = &Loud("bez", &log);
            let _y = Loud("sa", &log);
            assert!(log.borrow().is_empty());
            assert_eq!(x.id(), 3);
        }
        // Isti red kao da vrednost ima ime.
        assert_eq!(log.take(), ["sa", "bez"]);
        // Metoda između & i vrednosti: nestaje na kraju reda.
        let _ = Loud("x", &log).see().id();
        assert_eq!(log.take(), ["x"]);
    }

    /// Produžava i & unutar strukture, torke i grana if-a.
    #[test]
    fn where_else_it_extends() {
        struct View<'a> {
            s: &'a String,
        }
        let view = View {
            s: &String::from("hvala"),
        };
        let pair = (&String::from("ok"), 1);
        let short = view.s.len() < 3;
        let one = if short {
            &String::from("da")
        } else {
            &String::from("ne")
        };
        assert_eq!((view.s.len(), pair.0.len() + pair.1), (5, 3));
        assert_eq!(one, "ne");
    }

    /// Donja crta nije promenljiva, a _x jeste.
    #[test]
    fn underscore_is_not_a_name() {
        let log = RefCell::new(Vec::new());
        {
            let _ = Loud("crta", &log);
            assert_eq!(log.take(), ["crta"]);
            let _x = Loud("ime", &log);
            assert!(log.borrow().is_empty());
        }
        assert_eq!(log.take(), ["ime"]);
    }

    /// Konstanta nije privremena: stoji u programu.
    #[test]
    fn a_constant_lives_forever() {
        fn seven() -> &'static u32 {
            &7
        }
        assert_eq!(*seven(), 7);
    }

    /// Uslov običnog if-a i while-a se završi pre tela, match ne.
    #[test]
    fn which_conditions_end_early() {
        let cell = RefCell::new(String::from("a"));
        if cell.borrow().len() == 1 {
            cell.borrow_mut().push('b');
        }
        while cell.borrow().len() < 4 {
            cell.borrow_mut().push('c');
        }
        assert_eq!(*cell.borrow(), "abcc");
        let busy = Cell::new(false);
        match cell.borrow().len() {
            4 => busy.set(cell.try_borrow_mut().is_err()),
            _ => unreachable!(),
        }
        assert!(busy.get());
    }

    /// Kod `*mesto = vrednost` prvo se računa desna strana, pa tek mesto.
    #[test]
    fn the_right_side_comes_first() {
        let (cell, log) = (RefCell::new(0), RefCell::new(Vec::new()));
        *{
            log.borrow_mut().push("mesto");
            cell.borrow_mut()
        } = {
            log.borrow_mut().push("vrednost");
            7
        };
        assert_eq!(log.take(), ["vrednost", "mesto"]);
        assert_eq!(cell.take(), 7);
    }

    /// Popravka koja radi u svim izdanjima: vrednost u svoj let.
    #[test]
    fn name_the_value_then_branch() {
        let cell = RefCell::new(None::<String>);
        let found = cell.borrow().as_ref().map(String::len);
        let n = if let Some(n) = found {
            n
        } else {
            *cell.borrow_mut() = Some(String::from("hvala"));
            5
        };
        assert_eq!((n, cell.take().as_deref()), (5, Some("hvala")));
    }
}
