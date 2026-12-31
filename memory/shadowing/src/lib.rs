//! Shadowing: novo ime preko starog, a stara vrednost i dalje postoji.
//!
//! Kad se vrednost pri tome premesti, stare više nema, i ostaje samo jedna:
//! ```
//! let list = vec![3, 1, 2];
//! let mut list = list;
//! list.sort();
//! let list = list;
//! assert_eq!(list, [1, 2, 3]);
//! ```
//!
//! Poslednji red je vratio zabranu izmene:
//! ```compile_fail,E0596
//! let mut list = vec![3, 1, 2];
//! list.sort();
//! let list = list;
//! list.push(4);
//! ```
//!
//! Ime sakriveno u unutrašnjem bloku se vraća kad se blok završi:
//! ```
//! let s = "napolju";
//! {
//!     let s = "unutra";
//!     assert_eq!(s, "unutra");
//! }
//! assert_eq!(s, "napolju");
//! ```

pub mod assigned;
pub mod guard;
pub mod hidden;
pub mod in_loop;
pub mod view;

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn page_example() {
        assert_eq!(hidden::run("  luk "), "6 12");
        assert_eq!(view::run("  luk "), "luk!");
        assert_eq!(assigned::run("  luk "), "kraj 6");
        assert_eq!(in_loop::run("  luk "), "1l1u1k 0");
    }

    #[test]
    #[should_panic(expected = "already borrowed")]
    fn a_hidden_guard_still_holds() {
        guard::run("  luk ");
    }

    /// Tri popravke sa stranice: bez čuvara u promenljivoj, sa `drop`, i u bloku.
    #[test]
    fn the_guard_is_gone() {
        let cell = RefCell::new(String::from("luk"));
        let look = cell.borrow().len();
        cell.borrow_mut().push('!');
        assert_eq!(look, 3);

        let look = cell.borrow();
        let size = look.len();
        drop(look);
        cell.borrow_mut().push('!');
        assert_eq!(size, 4);

        let look = {
            let look = cell.borrow();
            look.len()
        };
        cell.borrow_mut().push('!');
        assert_eq!((look, cell.borrow().as_str()), (5, "luk!!!"));
    }

    /// Upiše svoje ime kad nestane.
    struct Item<'a>(&'static str, &'a RefCell<Vec<&'static str>>);

    impl Drop for Item<'_> {
        fn drop(&mut self) {
            self.1.borrow_mut().push(self.0);
        }
    }

    /// Sakrivena vrednost nestaje na kraju bloka, posle one koja ju je sakrila.
    #[test]
    fn hiding_drops_nothing() {
        let log = RefCell::new(Vec::new());
        {
            let _x = Item("prvi", &log);
            let _x = Item("drugi", &log);
            assert!(log.borrow().is_empty());
        }
        assert_eq!(log.take(), ["drugi", "prvi"]);
    }

    /// Kod dodele se prvo napravi nova vrednost, pa tek onda nestane stara.
    #[test]
    fn assignment_drops_the_old_value() {
        let log = RefCell::new(Vec::new());
        let make = |name| {
            log.borrow_mut().push("pravi se nova");
            Item(name, &log)
        };
        let mut x = Item("prva", &log);
        assert_eq!(x.0, "prva");
        x = make("druga");
        assert_eq!(*log.borrow(), ["pravi se nova", "prva"]);
        drop(x);
    }

    /// Dve promenljive istog imena imaju svaka svoje mesto, dok im se adrese gledaju.
    #[test]
    fn two_places_for_one_name() {
        let x = 5;
        let first: *const i32 = std::hint::black_box(&x);
        let old = &x;
        let x = 6;
        assert_ne!(first, std::hint::black_box(&x) as *const i32);
        assert_eq!((*old, x), (5, 6));
    }
}
