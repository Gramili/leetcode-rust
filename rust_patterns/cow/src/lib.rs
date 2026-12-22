//! Cow instead of always cloning: sređivanje komentara za HTML stranu.
//! Uvek nov `String`, `Cow`, i dopisivanje u bafer pozivaoca.
//!
//! Rezultat pozajmljuje ulaz, pa ulaz ne sme da nestane pre njega:
//!
//! ```compile_fail,E0505
//! use pat_cow::cow::escape;
//! let text = String::from("hvala");
//! let clean = escape(&text);
//! drop(text);
//! println!("{clean}");
//! ```
//!
//! `into_owned` prekida vezu i tek tada plaća kopiju:
//!
//! ```
//! use pat_cow::cow::escape;
//! let text = String::from("hvala");
//! let clean: String = escape(&text).into_owned();
//! drop(text);
//! assert_eq!(clean, "hvala");
//! ```
//!
//! Tekst napravljen u samoj funkciji ne može da se vrati kao pogled:
//!
//! ```compile_fail,E0515
//! use std::borrow::Cow;
//! fn shout(text: &str) -> Cow<'_, str> {
//!     let big = text.to_uppercase();
//!     Cow::Borrowed(&big)
//! }
//! ```

pub mod always;
pub mod buffer;
pub mod cow;

#[cfg(test)]
mod tests {
    use super::{always, buffer, cow};
    use std::borrow::Cow;

    fn texts(all: &[&str]) -> Vec<String> {
        all.iter().map(|t| t.to_string()).collect()
    }

    fn owned(all: &[Cow<str>]) -> usize {
        all.iter().filter(|t| matches!(t, Cow::Owned(_))).count()
    }

    #[test]
    fn page_example() {
        let input = texts(&["radi super", "a < b", "hvala", "R&D tim"]);
        let want = ["radi super", "a &lt; b", "hvala", "R&amp;D tim"];
        assert_eq!(always::escape_all(&input), want);
        let clean = cow::escape_all(&input);
        assert_eq!(clean, want);
        assert_eq!(owned(&clean), 2);
        assert_eq!(buffer::page(&input), want.join("\n") + "\n");
    }

    /// Pogled pokazuje na isto mesto u memoriji, a `String` na novo.
    #[test]
    fn borrowed_is_the_same_memory() {
        let text = String::from("hvala");
        assert_eq!(cow::escape(&text).as_ptr(), text.as_ptr());
        let copy = always::escape(&text);
        assert_ne!(copy.as_ptr(), text.as_ptr());
    }

    /// Svi tekstovi do pet znakova nad četiri slova, i jedno naše slovo.
    #[test]
    fn all_agree() {
        let mut all = vec![String::new()];
        let mut from = 0;
        for _ in 0..5 {
            let to = all.len();
            for i in from..to {
                for c in ['a', 'š', '<', '&'] {
                    all.push(format!("{}{c}", all[i]));
                }
            }
            from = to;
        }
        for text in &all {
            let want = text.replace('&', "&amp;").replace('<', "&lt;");
            assert_eq!(always::escape(text), want);
            let clean = cow::escape(text);
            assert_eq!(clean, want);
            assert_eq!(matches!(clean, Cow::Borrowed(_)), want == *text);
            let mut out = String::new();
            buffer::escape_into(&mut out, text);
            assert_eq!(out, want);
        }
    }

    /// Obrnut redosled zamena pokvari već zamenjeno.
    #[test]
    fn replace_order_matters() {
        let wrong = "a < b".replace('<', "&lt;").replace('&', "&amp;");
        assert_eq!(wrong, "a &amp;lt; b");
    }

    #[test]
    fn escaping_twice_is_wrong() {
        assert_eq!(cow::escape(&cow::escape("a < b")), "a &amp;lt; b");
    }

    /// Prvi `to_mut` pravi kopiju, drugi radi nad njom.
    #[test]
    fn to_mut_copies_once() {
        let text = String::from("hvala");
        let mut cow = Cow::Borrowed(text.as_str());
        cow.to_mut().make_ascii_uppercase();
        let first = cow.as_ptr();
        assert_ne!(first, text.as_ptr());
        cow.to_mut().make_ascii_lowercase();
        assert_eq!(cow.as_ptr(), first);
        assert_eq!(text, "hvala");
    }

    /// Kod `Owned` se `into_owned` samo predaje, bez nove memorije.
    #[test]
    fn into_owned_moves_an_owned_text() {
        let cow = cow::escape("a < b");
        let before = cow.as_ptr();
        let text = cow.into_owned();
        assert_eq!(text.as_ptr(), before);
    }

    #[test]
    fn same_size_as_string() {
        assert_eq!(size_of::<Cow<str>>(), size_of::<String>());
    }

    #[test]
    fn from_the_standard_library() {
        let good = String::from_utf8_lossy(b"hvala");
        assert!(matches!(good, Cow::Borrowed("hvala")));
        let bad = String::from_utf8_lossy(b"hva\xFFla");
        assert!(matches!(bad, Cow::Owned(_)));
    }
}
