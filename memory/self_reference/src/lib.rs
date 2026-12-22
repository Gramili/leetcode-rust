//! Self-referential struct: zašto struktura ne može da gleda u sebe.
//!
//! Veza na sopstveno polje sme da se napravi, ali posle nje struktura
//! ne može da se preseli:
//! ```compile_fail,E0505
//! struct Note<'a> { text: String, first: &'a str }
//! let mut note = Note { text: "dobar dan".into(), first: "" };
//! note.first = &note.text[..5];
//! let moved = note;
//! println!("{}", moved.first);
//! ```
//! `Rc` umesto `String`-a tu ništa ne menja:
//! ```compile_fail,E0505
//! use std::rc::Rc;
//! struct Word<'a> { text: Rc<str>, look: &'a str }
//! let mut word = Word { text: Rc::from("dobar dan"), look: "" };
//! word.look = &word.text[..5];
//! let moved = word;
//! println!("{}", moved.look);
//! ```
//! Ne može ni da se izmeni:
//! ```compile_fail,E0502
//! struct Note<'a> { text: String, first: &'a str }
//! let mut note = Note { text: "dobar dan".into(), first: "" };
//! note.first = &note.text[..5];
//! note.text.push('!');
//! println!("{}", note.first);
//! ```
//! Funkcija ne može da je vrati (javlja se i E0505):
//! ```compile_fail,E0515
//! struct Note<'a> { text: String, first: &'a str }
//! fn new<'a>(input: &str) -> Note<'a> {
//!     let text = String::from(input);
//!     let first = &text[..1];
//!     Note { first, text }
//! }
//! ```
//! Pogled ne može ni da nadživi tekst iz unutrašnjeg bloka:
//! ```compile_fail,E0597
//! let first;
//! {
//!     let text = String::from("dobar dan");
//!     first = &text[..5];
//! }
//! println!("{first}");
//! ```

pub mod range;
pub mod separate;
pub mod shared;

#[cfg(test)]
mod tests {
    use std::marker::PhantomPinned;
    use std::ops::Range;

    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(range::run("dobar dan"), "dobar dobar dan!");
        assert_eq!(separate::run("dobar dan"), "dobar|dan");
        assert_eq!(shared::run("dobar dan"), "dobar!");
    }

    #[test]
    fn one_word() {
        assert_eq!(range::run("hvala"), "hvala hvala!");
        assert_eq!(separate::run("hvala"), "hvala|");
        assert_eq!(shared::run("hvala"), "hvala!");
    }

    /// Niz u samoj vrednosti menja adresu kad se preseli, a slova
    /// `String`-a ne, jer su na heap-u.
    #[test]
    fn what_a_move_does_to_addresses() {
        let letters = *b"dobar dan...";
        let old = letters.as_ptr();
        let boxed = Box::new(letters);
        assert_ne!(boxed.as_ptr(), old);

        let text = String::from("dobar dan");
        let old = text.as_ptr();
        let boxed = Box::new(text);
        assert_eq!(boxed.as_ptr(), old);
    }

    /// Posle `push` u pun tekst traži se veće mesto.
    #[test]
    fn push_asks_for_more_room() {
        for n in 1..=9 {
            let mut text = "a".repeat(n);
            assert_eq!(text.capacity(), n);
            text.push('!');
            assert_eq!(text.capacity(), (2 * n).max(8));
        }
    }

    /// Dok stoji na jednom mestu i ne menja se, veza na sebe prolazi.
    #[test]
    fn a_still_note_compiles() {
        struct Note<'a> {
            text: String,
            first: &'a str,
        }
        let mut note = Note {
            text: "dobar dan".into(),
            first: "",
        };
        note.first = &note.text[..5];
        assert_eq!((note.first, note.text.len()), ("dobar", 9));
    }

    /// Opseg ne zna da se tekst promenio: umesto greške da pogrešnu reč.
    #[test]
    fn a_stale_range_is_silently_wrong() {
        let mut text = String::from("dobar dan");
        let first: Range<usize> = 0..5;
        text.insert(0, '-');
        assert_eq!(&text[first.clone()], "-doba");
        text.clear();
        assert_eq!(text.get(first), None);
    }

    /// `String` i `Box` su `Unpin`, pa ih `Pin` ne zadržava na mestu.
    #[test]
    fn pin_holds_only_what_is_not_unpin() {
        fn unpin<T: Unpin>() {}
        unpin::<String>();
        unpin::<Box<PhantomPinned>>();
        let mut pinned = std::pin::pin!(String::from("dobar dan"));
        let taken = std::mem::take(pinned.as_mut().get_mut());
        assert_eq!(taken, "dobar dan");
    }

    #[test]
    #[cfg(target_pointer_width = "64")]
    fn sizes() {
        assert_eq!(size_of::<Range<usize>>(), size_of::<&str>());
        assert_eq!(size_of::<std::rc::Rc<str>>(), 16);
    }
}
