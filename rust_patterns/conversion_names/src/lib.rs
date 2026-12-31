//! as_, to_ and into_ conversions: nacrt oglasa se pregleda, od njega se
//! pravi adresa, i na kraju se tekst preda arhivi. Imena koja ne kažu šta
//! rade, trait-ovi iz std, i tri prefiksa.
//!
//! Posle `into_` nacrta više nema:
//!
//! ```compile_fail,E0382
//! use pat_conversion_names::by_prefix::Draft;
//! let draft = Draft::new("Jesenji popust".into());
//! let text = draft.into_string();
//! let slug = draft.to_slug();
//! ```
//!
//! Pogled iz `as_` ne može da nadživi nacrt:
//!
//! ```compile_fail,E0505
//! use pat_conversion_names::by_prefix::Draft;
//! let draft = Draft::new("Jesenji popust".into());
//! let view = draft.as_str();
//! drop(draft);
//! assert_eq!(view, "Jesenji popust");
//! ```
//!
//! Drugi `AsRef` na istom tipu pokvari pozive koji su do tada radili:
//!
//! ```
//! struct Draft { text: String }
//! impl AsRef<str> for Draft { fn as_ref(&self) -> &str { &self.text } }
//! let draft = Draft { text: "popust".into() };
//! assert!(draft.as_ref().contains("pop"));
//! ```
//!
//! ```compile_fail,E0282
//! struct Draft { text: String }
//! impl AsRef<str> for Draft { fn as_ref(&self) -> &str { &self.text } }
//! impl AsRef<[u8]> for Draft {
//!     fn as_ref(&self) -> &[u8] { self.text.as_bytes() }
//! }
//! let draft = Draft { text: "popust".into() };
//! assert!(draft.as_ref().contains("pop"));
//! ```
//!
//! Tip koji ima `Drop` ne može da izda svoje polje:
//!
//! ```compile_fail,E0509
//! struct Draft { text: String }
//! impl Drop for Draft { fn drop(&mut self) {} }
//! impl Draft { fn into_string(self) -> String { self.text } }
//! ```
//!
//! Rešenje je da se na mestu polja ostavi prazan tekst:
//!
//! ```
//! struct Draft { text: String }
//! impl Drop for Draft { fn drop(&mut self) {} }
//! impl Draft {
//!     fn into_string(mut self) -> String {
//!         std::mem::take(&mut self.text)
//!     }
//! }
//! let draft = Draft { text: "popust".into() };
//! assert_eq!(draft.into_string(), "popust");
//! ```

pub mod by_prefix;
pub mod by_traits;
pub mod vague;

#[cfg(test)]
mod tests {
    use super::{by_prefix, by_traits, vague};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::io::{BufWriter, Write};

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve za memoriju, za svaku nit posebno.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set(a.get() + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Rezultat, i koliko je puta tražena memorija dok je nastajao.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    const TEXT: &str = "Jesenji popust 20 posto";
    const BANNED: [&str; 3] = ["besplatno", "hitno", "odmah"];

    /// Objava: adresa, tekst, zahteva za memoriju, i da li je isti blok.
    macro_rules! published {
        ($way:ident, $banned:expr) => {{
            let text = String::from(TEXT);
            let at = text.as_ptr();
            let draft = $way::Draft::new(text);
            let (page, asked) = asked(|| $way::publish(draft, $banned));
            page.map(|p| (p.slug, p.text.as_ptr() == at, p.text, asked))
        }};
    }

    /// Tri zabranjene reči kojih nema: četiri kopije ili nijedna.
    #[test]
    fn page_example() {
        let old = published!(vague, &BANNED).unwrap();
        let traits = published!(by_traits, &BANNED).unwrap();
        let new = published!(by_prefix, &BANNED).unwrap();
        for page in [&old, &traits, &new] {
            assert_eq!(page.0, "jesenji-popust-20-posto");
            assert_eq!(page.2, TEXT);
        }
        assert!(!old.1 && traits.1 && new.1);
        assert_eq!(traits.3, new.3);
        assert_eq!(old.3 - new.3, 4);
    }

    #[test]
    fn a_banned_word_stops_the_page() {
        let banned = ["hitno", "popust", "odmah"];
        assert_eq!(published!(vague, &banned).unwrap_err(), "popust");
        assert_eq!(published!(by_traits, &banned).unwrap_err(), "popust");
        assert_eq!(published!(by_prefix, &banned).unwrap_err(), "popust");
        // Dve proverene reči su dve kopije više.
        let count = |publish: &dyn Fn()| asked(publish).1;
        let old = vague::Draft::new(TEXT.into());
        let new = by_prefix::Draft::new(TEXT.into());
        let (old, new) = (Cell::new(Some(old)), Cell::new(Some(new)));
        let a = count(&|| drop(vague::publish(old.take().unwrap(), &banned)));
        let b = count(&|| drop(by_prefix::publish(new.take().unwrap(), &banned)));
        assert_eq!(a - b, 2);
    }

    /// Šta svaki prefiks obećava.
    #[test]
    fn what_each_prefix_costs() {
        let draft = by_prefix::Draft::new(TEXT.into());
        let at = draft.as_str().as_ptr();
        assert_eq!(asked(|| draft.as_str().len()), (TEXT.len(), 0));
        assert!(asked(|| draft.to_slug()).1 > 0);
        let (text, asked) = asked(|| draft.into_string());
        assert_eq!((text.as_ptr(), asked), (at, 0));
    }

    /// Jedan znak & bira između predaje i kopije.
    #[test]
    fn one_ampersand_apart() {
        struct Draft {
            text: String,
        }
        impl From<Draft> for String {
            fn from(draft: Draft) -> String {
                draft.text
            }
        }
        impl From<&Draft> for String {
            fn from(draft: &Draft) -> String {
                draft.text.clone()
            }
        }
        let draft = Draft { text: TEXT.into() };
        assert_eq!(asked(|| String::from(&draft)).1, 1);
        assert_eq!(asked(|| String::from(draft)).1, 0);
    }

    /// Figura „Šta prefiks obećava“: primeri iz std.
    #[test]
    fn standard_library_examples() {
        let text = String::from("Popust");
        let at = text.as_ptr();
        assert_eq!(asked(|| text.as_bytes().as_ptr()), (at, 0));
        assert_eq!(asked(|| text.to_lowercase()), ("popust".into(), 1));
        let (bytes, count) = asked(|| text.into_bytes());
        assert_eq!((bytes.as_ptr(), count), (at, 0));
        // Copy tip: `to_` uzima self, a vrednost ipak ostaje.
        let angle = 180.0_f64;
        assert_eq!(angle.to_radians(), std::f64::consts::PI);
        assert_eq!(angle, 180.0);
        // `into_` ne znači besplatno: ovaj prvo upiše ono što je čekalo.
        let mut out = BufWriter::new(Vec::new());
        out.write_all(b"Popust").unwrap();
        assert!(out.get_ref().is_empty());
        assert_eq!(out.into_inner().unwrap(), b"Popust");
        // A ovaj se preseli kad ima mesta viška.
        let mut spare = Vec::with_capacity(10);
        spare.push(1_u8);
        assert_eq!(asked(|| spare.into_boxed_slice()).1, 1);
    }
}
