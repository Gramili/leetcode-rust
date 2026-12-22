//! Reborrowing: kraća pozajmica napravljena kroz postojeću.
//!
//! `let r2 = r` bez napisanog tipa premešta pozajmicu:
//! ```compile_fail,E0382
//! let mut s = String::from("hvala");
//! let r = &mut s;
//! let r2 = r;
//! r2.push('!');
//! r.push('?');
//! ```
//! Isto važi za `Some(r)`, jer je i `Some` opšti:
//! ```compile_fail,E0382
//! let mut s = String::from("hvala");
//! let r = &mut s;
//! let maybe = Some(r);
//! if let Some(x) = maybe {
//!     x.push('!');
//! }
//! r.push('?');
//! ```
//! I `for x in r` predaje `r` petlji:
//! ```compile_fail,E0382
//! let mut v = vec![1, 2];
//! let r = &mut v;
//! for x in r {
//!     *x += 1;
//! }
//! r.push(3);
//! ```
//! Dok se kraća pozajmica koristi, duža ne sme ni da čita:
//! ```compile_fail,E0502
//! let mut s = String::from("hvala");
//! let r = &mut s;
//! let short = &mut *r;
//! let n = r.len();
//! short.push('!');
//! println!("{n}");
//! ```
//! Vlasnik čeka i dok traje pogled za čitanje, jer je nastao kroz `r`:
//! ```compile_fail,E0502
//! let mut s = String::from("hvala");
//! let r = &mut s;
//! let look = &*r;
//! let n = s.len();
//! println!("{look} {n}");
//! ```
//! Kroz `&` ne može da se napravi `&mut`:
//! ```compile_fail,E0596
//! let mut s = String::from("hvala");
//! let look = &s;
//! let r: &mut String = &mut *look;
//! ```

pub mod by_hand;
pub mod fields;
pub mod passed;
pub mod shorter;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(passed::run("hvala"), "hvala!?");
        assert_eq!(shorter::run("hvala"), "hvala!? 7");
        assert_eq!(fields::run("hvala"), "I: HVALA");
        assert_eq!(by_hand::run("hvala"), "hvala!!");
    }

    #[test]
    fn short_and_long() {
        assert_eq!(passed::run("a"), "a!?");
        assert_eq!(shorter::run("memorija"), "memorija!? 10");
        assert_eq!(fields::run("OK"), "I: OK");
    }

    /// Kraća pozajmica nosi istu adresu: vodi do `s`, a ne do `r`.
    #[test]
    fn a_reborrow_has_the_same_address() {
        fn address(words: &mut String) -> *const String {
            words
        }
        let mut s = String::from("hvala");
        let owner: *const String = &s;
        let r = &mut s;
        assert_eq!(address(r), owner);
        assert_eq!(address(&mut *r), owner);
        assert_eq!(address(r), owner);
    }

    /// Napisan tip je dovoljan da `let` napravi kraću pozajmicu.
    #[test]
    fn a_written_type_reborrows() {
        let mut s = String::from("hvala");
        let r = &mut s;
        let r2: &mut String = r;
        r2.push('!');
        r.push('?');
        assert_eq!(s, "hvala!?");
    }

    /// Dok traje `&*r`, i `r` sme da čita.
    #[test]
    fn a_shared_reborrow_lets_r_read() {
        let mut s = String::from("hvala");
        let r = &mut s;
        let look = &*r;
        let n = r.len();
        assert_eq!((look.as_str(), n), ("hvala", 5));
        r.push('?');
        assert_eq!(s, "hvala?");
    }

    /// Predata pozajmica nestane sa funkcijom, pa je vlasnik slobodan.
    #[test]
    fn the_owner_is_free_after_a_moved_borrow() {
        fn mark(mut out: impl std::fmt::Write) {
            let _ = out.write_char('!');
        }
        let mut s = String::from("hvala");
        let r = &mut s;
        mark(r);
        s.push('?');
        assert_eq!(s, "hvala!?");
    }

    /// Polje strukture ima poznat tip, pa i ono dobija kraću.
    #[test]
    fn a_struct_field_reborrows() {
        struct Pen<'a> {
            on: &'a mut String,
        }
        let mut s = String::from("hvala");
        let r = &mut s;
        let pen = Pen { on: r };
        pen.on.push('!');
        r.push('?');
        assert_eq!(s, "hvala!?");
    }

    /// `&mut T` je dovoljno: opšti je samo tip iza njega.
    #[test]
    fn a_generic_behind_mut_reborrows() {
        fn touch<T>(_: &mut T) {}
        let mut s = String::from("hvala");
        let r = &mut s;
        touch(r);
        r.push('?');
        assert_eq!(s, "hvala?");
    }

    /// Mesto za dva znaka je traženo unapred, pa slova ne idu nikud.
    #[test]
    fn two_marks_fit_in_place() {
        let mut s = String::with_capacity("hvala".len() + 2);
        s.push_str("hvala");
        assert_eq!(s.capacity(), 7);
        let before = s.as_ptr();
        s.push('!');
        s.push('?');
        assert_eq!((s.as_ptr(), s.capacity()), (before, 7));
    }

    /// Slika greške E0499: bez mesta viška `push` traži veći blok.
    #[test]
    fn a_full_string_grows() {
        for (n, cap) in [(1, 8), (4, 8), (5, 10), (8, 16)] {
            let mut s = "a".repeat(n);
            assert_eq!(s.capacity(), n);
            s.push('!');
            assert_eq!(s.capacity(), cap);
        }
    }
}
