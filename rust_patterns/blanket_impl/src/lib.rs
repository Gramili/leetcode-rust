//! Blanket implementation: polje u CSV redu za svaki tip koji ume da se
//! ispiše. Poseban `impl` za svaki tip, jedan opšti, i obična funkcija.
//!
//! Kad se `impl` piše tip po tip, zaboravljen tip ne prolazi:
//!
//! ```compile_fail,E0277
//! use pat_blanket_impl::per_type::row;
//! row(&[&3, &true]);
//! ```
//!
//! Funkcija prima samo ono što ima `Display`:
//!
//! ```compile_fail,E0277
//! use pat_blanket_impl::{blanket::Stock, function::row};
//! row(&[&3, &Stock { on_hand: 7, reserved: 2 }]);
//! ```
//!
//! Izuzetak za tip koji opšti `impl` već pokriva:
//!
//! ```compile_fail,E0119
//! use std::fmt::Display;
//! trait Field { fn field(&self) -> String; }
//! impl<T: Display> Field for T {
//!     fn field(&self) -> String { self.to_string() }
//! }
//! impl Field for bool {
//!     fn field(&self) -> String { "da".to_string() }
//! }
//! ```
//!
//! `Option` danas nema `Display`, ali bi mogao da ga dobije:
//!
//! ```compile_fail,E0119
//! use std::fmt::Display;
//! trait Field { fn field(&self) -> String; }
//! impl<T: Display> Field for T {
//!     fn field(&self) -> String { self.to_string() }
//! }
//! impl<T: Field> Field for Option<T> {
//!     fn field(&self) -> String { String::new() }
//! }
//! ```
//!
//! Dva opšta `impl`-a, po dva različita uslova:
//!
//! ```compile_fail,E0119
//! use std::fmt::{Debug, Display};
//! trait Field { fn field(&self) -> String; }
//! impl<T: Display> Field for T {
//!     fn field(&self) -> String { self.to_string() }
//! }
//! impl<T: Debug> Field for T {
//!     fn field(&self) -> String { format!("{self:?}") }
//! }
//! ```
//!
//! Pravilo siročeta: ni trait ni tip nisu naši.
//!
//! ```compile_fail,E0117
//! impl std::fmt::Display for Vec<u32> {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{}", self.len())
//!     }
//! }
//! ```
//!
//! Ni opšti `impl` tuđeg trait-a nije dozvoljen:
//!
//! ```compile_fail,E0210
//! trait Field { fn field(&self) -> String; }
//! impl<T: Field> std::fmt::Display for T {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         f.write_str(&self.field())
//!     }
//! }
//! ```
//!
//! Isto pravilo u std: ko ima `Display`, ima i `ToString`, i ne može
//! da napiše svoj.
//!
//! ```compile_fail,E0119
//! struct Name;
//! impl std::fmt::Display for Name {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         f.write_str("ime")
//!     }
//! }
//! impl ToString for Name {
//!     fn to_string(&self) -> String { "ime".to_string() }
//! }
//! ```
//!
//! Tuđ tip sa `Display` i svojim `impl`-om: uz trait bez opšteg `impl`-a
//! radi, a kad ga biblioteka naknadno doda, prestane da se prevodi.
//!
//! ```
//! use pat_blanket_impl::per_type::Field;
//! struct Price(u32);
//! impl std::fmt::Display for Price {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{} din", self.0)
//!     }
//! }
//! impl Field for Price {
//!     fn field(&self) -> String { self.0.to_string() }
//! }
//! assert_eq!(Price(90).field(), "90");
//! ```
//!
//! ```compile_fail,E0119
//! use pat_blanket_impl::blanket::Field;
//! struct Price(u32);
//! impl std::fmt::Display for Price {
//!     fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
//!         write!(f, "{} din", self.0)
//!     }
//! }
//! impl Field for Price {
//!     fn field(&self) -> String { self.0.to_string() }
//! }
//! ```

pub mod blanket;
pub mod function;
pub mod per_type;

#[cfg(test)]
mod tests {
    use super::{blanket, function, per_type};

    #[test]
    fn page_example() {
        let want = "\"Vuna, plava\",3,\",\",5";
        let stock = blanket::Stock {
            on_hand: 7,
            reserved: 2,
        };
        assert_eq!(blanket::row(&[&"Vuna, plava", &3, &',', &stock]), want);
        // Znak bez navodnika napravi kolonu više.
        let stock = per_type::Stock {
            on_hand: 7,
            reserved: 2,
        };
        let wrong = per_type::row(&[&"Vuna, plava", &3, &',', &stock]);
        assert_eq!(wrong, "\"Vuna, plava\",3,,,5");
        // Bez zaliha i funkcija daje isto što i opšti impl.
        let short = "\"Vuna, plava\",3,\",\"";
        assert_eq!(function::row(&[&"Vuna, plava", &3, &',']), short);
    }

    #[test]
    fn all_agree_on_text_and_numbers() {
        for text in ["", "lan", "a,b", "5\" cev", "dva\nreda", "\""] {
            for (n, x) in [(0u32, 0.5), (7, 1250.5), (u32::MAX, -1.0)] {
                let want = blanket::row(&[&text, &n, &x]);
                assert_eq!(per_type::row(&[&text, &n, &x]), want);
                assert_eq!(function::row(&[&text, &n, &x]), want);
            }
        }
        assert_eq!(blanket::row(&[&"5\" cev"]), "\"5\"\" cev\"");
    }

    /// Tipovi koje niko nije pominjao: iz std, i napisan posle trait-a.
    #[test]
    fn covers_types_nobody_listed() {
        use blanket::Field;
        use std::net::Ipv4Addr;
        struct Sizes(Vec<u32>);
        impl std::fmt::Display for Sizes {
            fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
                let all: Vec<_> = self.0.iter().map(u32::to_string).collect();
                f.write_str(&all.join(","))
            }
        }
        assert_eq!(true.field(), "true");
        assert_eq!("a,b".field(), "\"a,b\"");
        assert_eq!(Ipv4Addr::LOCALHOST.field(), "127.0.0.1");
        assert_eq!(String::from("lan").field(), "lan");
        assert_eq!(Sizes(vec![38, 40]).field(), "\"38,40\"");
    }

    /// Izlaz za tip koji ima Display, a treba mu drugačije polje: omotač
    /// bez Display-a.
    #[test]
    fn wrapper_as_the_way_out() {
        struct YesNo(bool);
        impl blanket::Field for YesNo {
            fn field(&self) -> String {
                String::from(if self.0 { "da" } else { "ne" })
            }
        }
        assert_eq!(blanket::row(&[&true, &YesNo(true)]), "true,da");
    }

    /// Isti oblik u std: From daje Into, Iterator daje IntoIterator.
    #[test]
    fn same_shape_in_std() {
        struct Meters(u32);
        impl From<u32> for Meters {
            fn from(value: u32) -> Self {
                Meters(value)
            }
        }
        let length: Meters = 5.into();
        assert_eq!(length.0, 5);
        fn total(all: impl IntoIterator<Item = u32>) -> u32 {
            all.into_iter().sum()
        }
        assert_eq!(total([1, 2, 3].into_iter().map(|x| x * 2)), 12);
    }
}
