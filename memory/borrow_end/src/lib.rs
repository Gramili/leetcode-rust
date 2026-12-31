//! Where a borrow ends: dokle traje pogled, i šta ga produži.
//!
//! Vrednost sa `Drop` se koristi i na kraju bloka, pa `s` ne može da ode:
//! ```compile_fail,E0505
//! struct Note<'a>(&'a str);
//! impl Drop for Note<'_> {
//!     fn drop(&mut self) {
//!         println!("{}", self.0);
//!     }
//! }
//! let s = String::from("hvala");
//! let note = Note(&s);
//! let n = note.0.len();
//! drop(s);
//! println!("{n}");
//! ```
//! Isto važi i kad je takva vrednost u nizu:
//! ```compile_fail,E0502
//! struct Note<'a>(&'a str);
//! impl Drop for Note<'_> {
//!     fn drop(&mut self) {
//!         println!("{}", self.0);
//!     }
//! }
//! let mut s = String::from("hvala");
//! let all = vec![Note(&s)];
//! let n = all.len();
//! s.push('!');
//! println!("{n}");
//! ```
//! `_note` je promenljiva i živi do kraja bloka:
//! ```compile_fail,E0502
//! struct Note<'a>(&'a str);
//! impl Drop for Note<'_> {
//!     fn drop(&mut self) {
//!         println!("{}", self.0);
//!     }
//! }
//! let mut s = String::from("hvala");
//! let _note = Note(&s);
//! s.push('!');
//! ```
//! Iz potpisa `impl Fn` se ne vidi da nema šta da se uradi na kraju:
//! ```compile_fail,E0502
//! fn sizer<'a>(s: &'a str) -> impl Fn() -> usize + 'a {
//!     move || s.len()
//! }
//! let mut s = String::from("hvala");
//! let size = sizer(&s);
//! let n = size();
//! s.push('!');
//! println!("{n}");
//! ```
//! Iterator iza `Box<dyn ...>`:
//! ```compile_fail,E0502
//! let mut v = vec![1, 2];
//! let mut it: Box<dyn Iterator<Item = &i32>> = Box::new(v.iter());
//! let first = it.next().copied();
//! v.push(3);
//! println!("{first:?}");
//! ```
//! Čuvar iz `RefCell`-a:
//! ```compile_fail,E0502
//! use std::cell::RefCell;
//! let mut cell = RefCell::new(1);
//! let guard = cell.borrow();
//! let n = *guard;
//! *cell.get_mut() += n;
//! ```
//! `drain` do kraja bloka drži `&mut`:
//! ```compile_fail,E0499
//! let mut v = vec![1, 2];
//! let mut taken = v.drain(..);
//! let first = taken.next();
//! v.push(3);
//! println!("{first:?}");
//! ```
//! Petlja: poslednja upotreba je u sledećem krugu, iznad `push`-a:
//! ```compile_fail,E0502
//! let mut s = String::from("hvala");
//! let view = s.as_str();
//! for _ in 0..2 {
//!     println!("{view}");
//!     s.push('!');
//! }
//! ```
//! Pogled koji se u jednoj grani vraća važi i u drugoj:
//! ```compile_fail,E0506
//! struct Cache {
//!     name: Option<String>,
//! }
//! impl Cache {
//!     fn get(&mut self) -> &String {
//!         if let Some(x) = &self.name {
//!             return x;
//!         }
//!         self.name = Some(String::from("Iva"));
//!         self.name.as_ref().unwrap()
//!     }
//! }
//! ```

pub mod branches;
pub mod dropped_first;
pub mod last_use;

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;
    use std::rc::Rc;

    #[test]
    fn page_example() {
        assert_eq!(last_use::run("hvala"), "hvala! 5");
        assert_eq!(branches::run("hvala"), "hvala: 5");
        assert_eq!(branches::run("ok"), "ok!");
        assert_eq!(dropped_first::run("hvala"), "hvala! 5");
    }

    /// Pun tekst se pri `push` seli, i stara adresa više ne važi.
    #[test]
    fn a_full_string_grows() {
        for n in 1..=8 {
            let mut s = "a".repeat(n);
            assert_eq!(s.capacity(), n);
            s.push('!');
            assert_eq!(s.capacity(), (2 * n).max(8));
        }
    }

    /// Ovi tipovi oslobađaju svoje mesto, ali pogled ne produžavaju.
    #[test]
    fn std_containers_do_not_extend_the_borrow() {
        let mut s = String::from("hvala");
        let v: Vec<&str> = s.split(',').collect();
        let b = Box::new(s.as_str());
        let r = Rc::new(s.as_str());
        let o = Some(s.as_str());
        let m = HashMap::from([(s.as_str(), 1)]);
        let closure = Box::new(|| s.len());
        let n = v.len() + b.len() + r.len() + m.len() + closure();
        assert!(o.is_some());
        s.push('!');
        assert_eq!((s.as_str(), n), ("hvala!", 17));
    }

    /// Obična struktura sa pogledom, bez svog `drop`, takođe ne smeta.
    #[test]
    fn a_struct_without_drop_ends_early() {
        struct Plain<'a> {
            on: &'a str,
        }
        let mut s = String::from("hvala");
        let plain = Plain { on: &s };
        let n = plain.on.len();
        s.push('!');
        assert_eq!((s.as_str(), n), ("hvala!", 5));
    }

    /// Unutrašnji blok je druga popravka: `size` nestaje na njegovom kraju.
    #[test]
    fn a_block_ends_it_too() {
        let mut s = String::from("hvala");
        let n = {
            let size: Box<dyn Fn() -> usize + '_> = Box::new(|| s.len());
            size()
        };
        s.push('!');
        assert_eq!((s.as_str(), n), ("hvala!", 5));
    }

    /// `&dyn` ne poseduje ništa, pa nema šta ni da nestane.
    #[test]
    fn a_dyn_reference_ends_at_last_use() {
        let mut s = String::from("hvala");
        let size: &dyn Fn() -> usize = &|| s.len();
        let n = size();
        s.push('!');
        assert_eq!((s.as_str(), n), ("hvala!", 5));
    }

    /// `let _ =` nije promenljiva: vrednost nestaje na kraju reda.
    #[test]
    fn an_underscore_ends_at_the_semicolon() {
        struct Note<'a>(&'a str);
        impl Drop for Note<'_> {
            fn drop(&mut self) {
                assert_eq!(self.0, "hvala");
            }
        }
        let mut s = String::from("hvala");
        let _ = Note(&s);
        s.push('!');
        assert_eq!(s, "hvala!");
    }

    /// Nov pogled u istoj promenljivoj: stari u sledeći krug ne prelazi.
    #[test]
    fn a_fresh_view_each_round() {
        let mut s = String::from("ok");
        let mut view = s.as_str();
        let mut total = 0;
        for _ in 0..2 {
            total += view.len();
            s.push('!');
            view = s.as_str();
        }
        assert_eq!((view, total), ("ok!!", 5));
    }

    /// Popravka za uslovan povratak: prvo pitaj, pa tek onda pozajmi.
    #[test]
    fn ask_first_then_borrow() {
        fn get(name: &mut Option<String>) -> &String {
            if name.is_none() {
                *name = Some(String::from("Iva"));
            }
            name.as_ref().unwrap()
        }
        assert_eq!(get(&mut None), "Iva");
        assert_eq!(get(&mut Some(String::from("Ana"))), "Ana");
        assert_eq!(None.get_or_insert_with(|| String::from("Iva")), "Iva");
    }
}
