//! Interior mutability: list sa formulama koji pamti izračunato.
//! Obično `&mut self`, `RefCell` sa dugom i sa kratkom pozajmicom,
//! i `OnceCell` po polju.
//!
//! Kroz `&self` se obično polje ne menja, ni dodelom ni metodom:
//!
//! ```compile_fail,E0594
//! struct Sheet { computed: u32 }
//! impl Sheet {
//!     fn value(&self) { self.computed += 1; }
//! }
//! ```
//!
//! ```compile_fail,E0596
//! use std::collections::BTreeMap;
//! struct Sheet { cache: BTreeMap<String, i64> }
//! impl Sheet {
//!     fn value(&self) { self.cache.insert("a".to_string(), 5); }
//! }
//! ```
//!
//! Uz `&mut self` dva čitaoca ne mogu istovremeno da drže list:
//!
//! ```compile_fail,E0499
//! use pat_interior_mutability::exclusive::Sheet;
//! struct Reader<'a> { sheet: &'a mut Sheet }
//! let mut sheet = Sheet::new(&[("a", "5")]);
//! let report = Reader { sheet: &mut sheet };
//! let chart = Reader { sheet: &mut sheet };
//! report.sheet.value("a");
//! chart.sheet.value("a");
//! ```
//!
//! Uz `&self` mogu:
//!
//! ```
//! use pat_interior_mutability::write_once::Sheet;
//! struct Reader<'a> { sheet: &'a Sheet }
//! let sheet = Sheet::new(&[("a", "5")]);
//! let report = Reader { sheet: &sheet };
//! let chart = Reader { sheet: &sheet };
//! assert_eq!(report.sheet.value("a"), chart.sheet.value("a"));
//! assert_eq!(sheet.computed(), 1);
//! ```
//!
//! Formula pozajmljena iz lista smeta pozivu koji traži ceo list:
//!
//! ```compile_fail,E0502
//! use std::collections::BTreeMap;
//! struct Sheet { formulas: BTreeMap<String, String>, computed: u32 }
//! impl Sheet {
//!     fn count(&mut self) { self.computed += 1; }
//!     fn value(&mut self, name: &str) {
//!         for _part in self.formulas[name].split('+') {
//!             self.count();
//!         }
//!     }
//! }
//! ```
//!
//! `RefCell` i `Cell` ne mogu da se dele među nitima:
//!
//! ```compile_fail,E0277
//! use std::cell::RefCell;
//! let total = RefCell::new(0);
//! std::thread::scope(|s| {
//!     s.spawn(|| *total.borrow_mut() += 1);
//! });
//! ```
//!
//! ```compile_fail,E0277
//! let total = std::cell::Cell::new(0);
//! std::thread::scope(|s| {
//!     s.spawn(|| total.set(1));
//! });
//! ```
//!
//! Globalna promenljiva mora da bude `Sync`; `OnceLock` jeste, `OnceCell` nije:
//!
//! ```
//! use std::sync::OnceLock;
//! static NAME: OnceLock<String> = OnceLock::new();
//! assert_eq!(NAME.get_or_init(|| "list".to_string()), "list");
//! ```
//!
//! ```compile_fail,E0277
//! use std::cell::OnceCell;
//! static NAME: OnceCell<String> = OnceCell::new();
//! ```

pub mod exclusive;
pub mod long_borrow;
pub mod short_borrow;
pub mod write_once;

#[cfg(test)]
mod tests {
    use super::{exclusive, long_borrow, short_borrow, write_once};
    use std::cell::{Cell, OnceCell, RefCell};
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::atomic::{AtomicU32, Ordering};
    use std::sync::{Mutex, OnceLock, RwLock};

    const ROWS: [(&str, &str); 4] = [("a", "5"), ("b", "a + 2"), ("c", "a + b"), ("d", "b + c")];
    const ASKED: [&str; 3] = ["a", "d", "c"];

    /// Tekst panike koju izazove `work`.
    fn panic_text(work: impl FnOnce()) -> String {
        let cause = catch_unwind(AssertUnwindSafe(work)).expect_err("očekivana je panika");
        match cause.downcast::<String>() {
            Ok(text) => *text,
            Err(cause) => cause.downcast_ref::<&str>().unwrap().to_string(),
        }
    }

    #[test]
    fn page_example() {
        let good = [Some(5), Some(19), Some(12)];
        let mut first = exclusive::Sheet::new(&ROWS);
        assert_eq!(ASKED.map(|n| first.value(n)), good);
        assert_eq!(first.computed(), 4);

        let third = short_borrow::Sheet::new(&ROWS);
        assert_eq!(ASKED.map(|n| third.value(n)), good);
        assert_eq!(third.computed(), 4);

        let fourth = write_once::Sheet::new(&ROWS);
        assert_eq!(ASKED.map(|n| fourth.value(n)), good);
        assert_eq!(fourth.computed(), 4);
    }

    /// Duga pozajmica prođe na broju, a pukne na prvoj formuli sa drugim poljem.
    #[test]
    fn long_borrow_panics_on_a_reference() {
        let sheet = long_borrow::Sheet::new(&ROWS);
        assert_eq!(sheet.value("a"), Some(5));
        assert_eq!(sheet.computed(), 1);
        let text = panic_text(|| {
            sheet.value("d");
        });
        assert!(text.contains("already borrowed"), "{text}");
        // Ne pomaže ni to što je `a` već u kešu: puca i `b`.
        panic_text(|| {
            sheet.value("b");
        });
        // Razmotavanje je pustilo čuvare, pa list i dalje radi.
        assert_eq!(sheet.value("a"), Some(5));
    }

    /// Tri ispravna rešenja daju isto na svim malim listovima.
    #[test]
    fn same_answers_on_many_sheets() {
        let pool = ["1", "2", "a", "b", "a + b", "b + b + 3", "x"];
        for b in ["1", "a", "a + a", "x"] {
            for c in pool {
                for d in ["c", "c + b", "a + c + 7"] {
                    let rows = [("a", "4"), ("b", b), ("c", c), ("d", d)];
                    let mut one = exclusive::Sheet::new(&rows);
                    let two = short_borrow::Sheet::new(&rows);
                    let three = write_once::Sheet::new(&rows);
                    for name in ["d", "c", "b", "a", "d", "x"] {
                        let want = one.value(name);
                        assert_eq!(two.value(name), want);
                        assert_eq!(three.value(name), want);
                    }
                }
            }
        }
    }

    #[test]
    fn new_formula_clears_old_values() {
        let mut sheet = write_once::Sheet::new(&ROWS);
        assert_eq!(sheet.value("d"), Some(19));
        sheet.set("a", "10");
        assert_eq!(sheet.value("d"), Some(34));
        assert_eq!(sheet.computed(), 8);
    }

    /// Brojač pozajmica: više čitalaca, ili jedan pisac.
    #[test]
    fn borrow_counter() {
        let cell = RefCell::new(1);
        let one = cell.borrow();
        let two = cell.borrow();
        assert!(cell.try_borrow_mut().is_err());
        drop(one);
        assert!(cell.try_borrow_mut().is_err());
        drop(two);
        let write = cell.borrow_mut();
        assert!(cell.try_borrow().is_err());
        drop(write);
        assert!(cell.try_borrow_mut().is_ok());
    }

    /// Poruke koje stranica navodi.
    #[test]
    fn panic_messages() {
        let cell = RefCell::new(1);
        let text = panic_text(|| {
            let _write = cell.borrow_mut();
            let _read = cell.borrow();
        });
        assert!(text.contains("already mutably borrowed"), "{text}");
        let text = panic_text(|| {
            let _read = cell.borrow();
            let _write = cell.borrow_mut();
        });
        assert!(text.contains("already borrowed"), "{text}");
    }

    /// `match` drži čuvara kroz sve grane; vrednost u svom `let` ne drži.
    #[test]
    fn guard_in_match() {
        let cell = RefCell::new(Some(1));
        match *cell.borrow() {
            Some(_) => assert!(cell.try_borrow_mut().is_err()),
            None => unreachable!(),
        }
        let value = *cell.borrow();
        if value.is_some() {
            assert!(cell.try_borrow_mut().is_ok());
        }
    }

    /// Cell radi i bez Copy: vrednost se iznese, izmeni i vrati.
    #[test]
    fn cell_moves_values() {
        let names = Cell::new(vec!["ana"]);
        let mut list = names.take();
        list.push("iva");
        names.set(list);
        assert_eq!(names.replace(Vec::new()), ["ana", "iva"]);
        assert_eq!(names.into_inner().len(), 0);
    }

    #[test]
    fn once_is_written_once() {
        let cell = OnceCell::new();
        assert_eq!(cell.set(1), Ok(()));
        assert_eq!(cell.set(2), Err(2));
        assert_eq!(*cell.get_or_init(|| 3), 1);
        let lock: OnceLock<i32> = OnceLock::new();
        assert_eq!(lock.get(), None);
        assert_eq!(*lock.get_or_init(|| 7), 7);
    }

    /// Ako računanje pukne, mesto ostaje prazno i sme ponovo.
    #[test]
    fn once_stays_empty_after_panic() {
        let cell: OnceCell<i32> = OnceCell::new();
        panic_text(|| {
            cell.get_or_init(|| panic!("nema mreže"));
        });
        assert_eq!(*cell.get_or_init(|| 4), 4);
    }

    /// Isti posao sa više niti: atomik broji, brava čuva mapu.
    #[test]
    fn threads_need_the_sync_twins() {
        let count = AtomicU32::new(0);
        let names = Mutex::new(Vec::new());
        std::thread::scope(|s| {
            for id in 0..4 {
                let (count, names) = (&count, &names);
                s.spawn(move || {
                    for _ in 0..100 {
                        count.fetch_add(1, Ordering::Relaxed);
                    }
                    names.lock().unwrap().push(id);
                });
            }
        });
        assert_eq!(count.load(Ordering::Relaxed), 400);
        assert_eq!(names.lock().unwrap().len(), 4);
    }

    /// Brava je zauzeta i za sopstvenu nit; RwLock pušta više čitalaca.
    #[test]
    fn locks_when_busy() {
        let lock = Mutex::new(1);
        let guard = lock.lock().unwrap();
        assert!(lock.try_lock().is_err());
        drop(guard);
        assert!(lock.try_lock().is_ok());
        let cell = RwLock::new(1);
        let _one = cell.read().unwrap();
        assert!(cell.try_read().is_ok());
        assert!(cell.try_write().is_err());
    }

    /// Sa `&mut` brojač pozajmica nije ni potreban.
    #[test]
    fn get_mut_skips_the_counter() {
        let mut cell = RefCell::new(1);
        *cell.get_mut() += 1;
        assert_eq!(cell.into_inner(), 2);
        // Na 64 bita brojač je još osam bajtova.
        if cfg!(target_pointer_width = "64") {
            assert_eq!(size_of::<RefCell<i64>>(), 16);
            assert_eq!(size_of::<Cell<i64>>(), 8);
        }
    }
}
