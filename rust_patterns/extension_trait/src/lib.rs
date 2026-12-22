//! Extension trait for foreign types: natpis za etiketu iz neurednog teksta.
//! Slobodne funkcije, sopstveni omot, i trait koji metode dodaje tipu `str`.
//!
//! Metoda ne može da se doda direktno tuđem tipu:
//!
//! ```compile_fail,E0116
//! impl String {
//!     fn quote(&self) -> String {
//!         format!("„{self}“")
//!     }
//! }
//! ```
//!
//! Za ugrađene tipove kao `str` greška ima drugi broj:
//!
//! ```compile_fail,E0390
//! impl str {
//!     fn quote(&self) -> String {
//!         format!("„{self}“")
//!     }
//! }
//! ```
//!
//! Pravilo siročeta: tuđ trait za tuđ tip ne može:
//!
//! ```compile_fail,E0117
//! impl std::fmt::Display for Vec<u8> {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{} bajtova", self.len())
//!     }
//! }
//! ```
//!
//! Isti tuđ trait za sopstveni omot može:
//!
//! ```
//! struct Bytes(Vec<u8>);
//! impl std::fmt::Display for Bytes {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{} bajtova", self.0.len())
//!     }
//! }
//! assert_eq!(Bytes(vec![1, 2, 3]).to_string(), "3 bajtova");
//! ```
//!
//! Pravilo gleda i parametre trait-a, pa je ovo dozvoljeno iako su i
//! `From` i `String` tuđi:
//!
//! ```
//! struct Meters(u32);
//! impl From<Meters> for String {
//!     fn from(m: Meters) -> String {
//!         format!("{} m", m.0)
//!     }
//! }
//! assert_eq!(String::from(Meters(50)), "50 m");
//! ```
//!
//! Kroz omot se metode teksta ne vide:
//!
//! ```compile_fail,E0599
//! use pat_extension_trait::newtype::Label;
//! let loud = Label::new("vuna").to_uppercase();
//! ```
//!
//! Bez `use` metoda ne postoji, iako je implementacija u programu:
//!
//! ```compile_fail,E0599
//! let text = "vuna".quote();
//! ```
//!
//! ```
//! use pat_extension_trait::extension::LabelExt;
//! assert_eq!("vuna".quote(), "„vuna“");
//! ```
//!
//! `use … as _` uvozi metode, a ime ne zauzima:
//!
//! ```
//! use pat_extension_trait::extension::LabelExt as _;
//! struct LabelExt;
//! let _mine = LabelExt;
//! assert_eq!("vuna".quote(), "„vuna“");
//! ```
//!
//! Dva trait-a u opsegu sa istom metodom: prevodilac neće da bira:
//!
//! ```compile_fail,E0034
//! use pat_extension_trait::extension::LabelExt;
//! trait MailExt {
//!     fn quote(&self) -> String;
//! }
//! impl MailExt for str {
//!     fn quote(&self) -> String {
//!         format!("> {self}")
//!     }
//! }
//! let text = "vuna".quote();
//! ```
//!
//! Izbor se napiše punim imenom:
//!
//! ```
//! use pat_extension_trait::extension::LabelExt;
//! trait MailExt {
//!     fn quote(&self) -> String;
//! }
//! impl MailExt for str {
//!     fn quote(&self) -> String {
//!         format!("> {self}")
//!     }
//! }
//! assert_eq!(MailExt::quote("vuna"), "> vuna");
//! assert_eq!(LabelExt::quote("vuna"), "„vuna“");
//! ```
//!
//! Uz opštu implementaciju nema mesta za posebnu:
//!
//! ```compile_fail,E0119
//! use std::fmt::Display;
//! trait Tag {
//!     fn tag(&self) -> String;
//! }
//! impl<T: Display> Tag for T {
//!     fn tag(&self) -> String {
//!         format!("<{self}>")
//!     }
//! }
//! impl Tag for String {
//!     fn tag(&self) -> String {
//!         format!("[{self}]")
//!     }
//! }
//! ```

pub mod extension;
pub mod free;
pub mod newtype;

#[cfg(test)]
mod tests {
    use super::extension::LabelExt;
    use super::{extension, free, newtype};
    use std::fmt::Display;

    type Solution = fn(&str, usize) -> String;
    const ALL: [Solution; 3] = [free::label, newtype::label, extension::label];

    #[test]
    fn page_example() {
        for label in ALL {
            assert_eq!(label("  crvena   vuna i lan", 12), "„crvena vuna…“");
        }
    }

    #[test]
    fn edge_cases() {
        for label in ALL {
            assert_eq!(label("", 5), "„“");
            assert_eq!(label("   ", 5), "„“");
            // Tačno koliko staje: ništa se ne seče.
            assert_eq!(label("vuna", 4), "„vuna“");
            assert_eq!(label("vunaa", 4), "„vun…“");
            // Odsecanje na razmaku ne ostavlja razmak pre tri tačke.
            assert_eq!(label("crna vuna", 6), "„crna…“");
            // Naša slova se broje kao po jedan znak.
            assert_eq!(label("žćčšđ", 5), "„žćčšđ“");
            assert_eq!(label("žćčšđ", 4), "„žćč…“");
        }
    }

    #[test]
    fn order_matters() {
        let text = "  crvena   vuna i lan";
        assert_eq!(text.squeeze().shorten(12), "crvena vuna…");
        assert_eq!(text.shorten(12).squeeze(), "crvena…");
    }

    /// Svi tekstovi od šest znakova nad {a, razmak, ž}, sa svakom granicom.
    #[test]
    fn all_agree() {
        for code in 0..3usize.pow(6) {
            let text: String = (0..6)
                .map(|i| ['a', ' ', 'ž'][code / 3usize.pow(i) % 3])
                .collect();
            for limit in 1..8 {
                let want = free::label(&text, limit);
                assert_eq!(newtype::label(&text, limit), want);
                assert_eq!(extension::label(&text, limit), want);
                assert!(want.chars().count() <= limit + 2, "{want}");
            }
        }
    }

    /// Implementacija za `str` važi i za `String`, `Box<str>`, `Rc<str>`.
    #[test]
    fn one_impl_reaches_every_string() {
        let owned = String::from("vuna");
        let boxed: Box<str> = "vuna".into();
        let shared: std::rc::Rc<str> = "vuna".into();
        assert_eq!(owned.quote(), "„vuna“");
        assert_eq!(boxed.quote(), "„vuna“");
        assert_eq!(shared.quote(), "„vuna“");
    }

    /// Isto ime: sopstvena metoda tipa pobedi bez ijedne reči upozorenja.
    #[test]
    fn own_method_wins() {
        trait LenExt {
            fn len(&self) -> usize;
        }
        impl LenExt for str {
            fn len(&self) -> usize {
                self.chars().count()
            }
        }
        assert_eq!("žuto".len(), 5);
        assert_eq!(LenExt::len("žuto"), 4);
    }

    /// Izuzetak: trait koji uzima `self` stigne pre sopstvene sa `&self`.
    #[test]
    fn by_value_trait_method_comes_first() {
        struct Yarn;
        impl Yarn {
            fn kind(&self) -> &'static str {
                "sopstvena"
            }
        }
        trait KindExt: Sized {
            fn kind(self) -> &'static str;
        }
        impl KindExt for Yarn {
            fn kind(self) -> &'static str {
                "iz trait-a"
            }
        }
        let borrowed = &Yarn;
        assert_eq!(borrowed.kind(), "sopstvena");
        assert_eq!(Yarn.kind(), "iz trait-a");
    }

    /// Jedan blok za sve iteratore, kao u paketu itertools.
    #[test]
    fn blanket_over_iterator() {
        trait IterExt: Iterator {
            fn join_with(self, sep: &str) -> String
            where
                Self: Sized,
                Self::Item: Display,
            {
                let parts: Vec<String> = self.map(|x| x.to_string()).collect();
                parts.join(sep)
            }
        }
        impl<I: Iterator> IterExt for I {}

        assert_eq!((1..4).join_with(", "), "1, 2, 3");
        assert_eq!("abc".chars().join_with("-"), "a-b-c");
        assert_eq!(vec!["x", "y"].into_iter().rev().join_with("/"), "y/x");
    }

    /// Standardna biblioteka radi isto: `mode()` postoji samo uz `use`.
    #[cfg(unix)]
    #[test]
    fn std_uses_the_same_shape() {
        use std::os::unix::fs::PermissionsExt;
        let permissions = std::fs::Permissions::from_mode(0o640);
        assert_eq!(permissions.mode() & 0o777, 0o640);
    }
}
