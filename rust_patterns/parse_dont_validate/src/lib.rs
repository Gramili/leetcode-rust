//! Parse, don't validate: adrese stižu kroz tri ulaza, a noću se na njih
//! šalje. Provera koja vraća `bool`, provera kod upotrebe, i tip `Email`.
//!
//! Zaboravljena provera se ne prevodi, jer tekst nije `Email`:
//!
//! ```compile_fail,E0308
//! use pat_parse_dont_validate::with_type::email::Email;
//! let mut addresses: Vec<Email> = Vec::new();
//! let line = "ivo.test.rs";
//! addresses.push(line.to_string());
//! ```
//!
//! Ni zaobići se ne može: polje se van modula ne vidi, pa se `Email` ne
//! može ni napraviti ni promeniti mimo njegovih funkcija.
//!
//! ```compile_fail,E0423
//! use pat_parse_dont_validate::with_type::email::Email;
//! let forged = Email("ivo.test.rs".to_string());
//! ```
//!
//! ```compile_fail,E0616
//! use pat_parse_dont_validate::with_type::email::Email;
//! let mut email = Email::parse("ana@test.rs").unwrap();
//! email.0.clear();
//! ```
//!
//! Privatnost važi po modulu, a ne po tipu. U istom modulu ovo prolazi:
//!
//! ```
//! mod contacts {
//!     pub struct Email(String);
//!     pub fn forge() -> usize {
//!         let mut email = Email("ivo.test.rs".to_string());
//!         email.0.clear();
//!         email.0.len()
//!     }
//! }
//! assert_eq!(contacts::forge(), 0);
//! ```

pub mod at_use;
pub mod with_bool;
pub mod with_type;

#[cfg(test)]
mod tests {
    use super::with_type::email::{Email, EmailError};
    use super::{at_use, with_bool, with_type};
    use std::panic::{AssertUnwindSafe, catch_unwind};

    const BAD: &str = "ivo.test.rs";

    /// Ista loša adresa: podrška je odbije, uvoz je propusti, a noću
    /// slanje padne pre adrese koja je ispravna.
    #[test]
    fn page_example() {
        let mut contacts = with_bool::Contacts::default();
        assert!(contacts.from_form("ana@test.rs"));
        assert!(!contacts.from_desk(BAD));
        assert!(contacts.from_file(BAD));
        assert!(contacts.from_file("mia@test.rs"));
        let mut sent = Vec::new();
        let night = catch_unwind(AssertUnwindSafe(|| {
            contacts.send_all(|_, address| sent.push(address.to_string()));
        }));
        let message = *night.unwrap_err().downcast::<String>().unwrap();
        assert_eq!(message, "adresa je proverena na ulazu");
        assert_eq!(sent, ["ana@test.rs"]);

        let mut contacts = at_use::Contacts::default();
        for text in ["ana@test.rs", BAD, BAD, "mia@test.rs"] {
            contacts.add(text);
        }
        let mut sent = 0;
        assert_eq!(contacts.send_all(|_, _| sent += 1), [BAD, BAD]);
        assert_eq!(sent, 2);

        let mut contacts = with_type::Contacts::default();
        assert_eq!(contacts.from_form("ana@test.rs"), Ok(()));
        assert_eq!(contacts.from_desk(BAD), Err(EmailError::MissingAt));
        assert_eq!(contacts.from_file(BAD), Err(EmailError::MissingAt));
        assert_eq!(contacts.from_file("mia@test.rs"), Ok(()));
        let mut sent = Vec::new();
        contacts.send_all(|server, address| {
            sent.push(format!("{server}: {address}"));
        });
        assert_eq!(sent, ["test.rs: ana@test.rs", "test.rs: mia@test.rs"]);
    }

    /// Loša adresa koja ima @ ne obori slanje, nego ode na pogrešno mesto.
    #[test]
    fn bad_address_with_at_is_sent_silently() {
        let mut contacts = with_bool::Contacts::default();
        contacts.from_file("a@b@c");
        contacts.from_file("ana@");
        let mut servers = Vec::new();
        contacts.send_all(|server, _| servers.push(server.to_string()));
        assert_eq!(servers, ["b@c", ""]);
    }

    /// Sve tri provere se slažu na svim kratkim tekstovima, i `server`
    /// nikad ne padne nad onim što je `parse` pustio.
    #[test]
    fn same_rule_everywhere() {
        let mut texts = vec![String::new()];
        for _ in 0..5 {
            let longer = texts
                .iter()
                .flat_map(|t| ['a', '@', '.'].map(|c| format!("{t}{c}")));
            let longer: Vec<_> = longer.collect();
            texts.extend(longer);
        }
        for text in &texts {
            let parsed = Email::parse(text);
            assert_eq!(parsed.is_ok(), with_bool::is_valid(text), "{text}");
            let mut contacts = at_use::Contacts::default();
            contacts.add(text);
            let skipped = contacts.send_all(|_, _| ()).len();
            assert_eq!(parsed.is_ok(), skipped == 0, "{text}");
            if let Ok(email) = parsed {
                assert_eq!(email.as_str(), text);
                assert!(text.ends_with(email.server()));
            }
        }
    }

    #[test]
    fn every_reason() {
        let reason = |text| Email::parse(text).unwrap_err().to_string();
        assert_eq!(reason("ivo"), "nema @");
        assert_eq!(reason("@test.rs"), "prazno ispred @");
        assert_eq!(reason("ivo@"), "prazno iza @");
        assert_eq!(reason("a@b@c"), "više od jednog @");
    }

    /// Omotač ne zauzima ništa preko teksta koji nosi.
    #[test]
    fn wrapper_adds_no_memory() {
        assert_eq!(size_of::<Email>(), size_of::<String>());
    }

    /// NonEmpty sa slike u „Dublje“: prvi element je posebno polje.
    #[test]
    fn non_empty() {
        struct NonEmpty<T> {
            first: T,
            rest: Vec<T>,
        }
        impl<T> NonEmpty<T> {
            fn parse(items: Vec<T>) -> Option<NonEmpty<T>> {
                let mut items = items.into_iter();
                let first = items.next()?;
                let rest = items.collect();
                Some(NonEmpty { first, rest })
            }
            fn first(&self) -> &T {
                &self.first
            }
        }
        let list = NonEmpty::parse(vec![7, 3]).unwrap();
        assert_eq!((list.first(), list.rest.len()), (&7, 1));
        assert!(NonEmpty::<i32>::parse(vec![]).is_none());
    }

    /// Dve zamke iz teksta: `Default` i `&mut` prave adresu mimo `parse`.
    #[test]
    fn leaks() {
        #[derive(Default)]
        struct Email(String);
        impl Email {
            fn as_mut(&mut self) -> &mut String {
                &mut self.0
            }
        }
        assert_eq!(Email::default().0, "");
        let mut email = Email("ana@test.rs".to_string());
        email.as_mut().clear();
        assert_eq!(email.0, "");
    }

    /// `FromStr` je isti ulaz pod standardnim imenom.
    #[test]
    fn from_str_gives_parse() {
        struct Address(Email);
        impl std::str::FromStr for Address {
            type Err = EmailError;
            fn from_str(text: &str) -> Result<Address, EmailError> {
                Email::parse(text).map(Address)
            }
        }
        let address: Address = "ana@test.rs".parse().unwrap();
        assert_eq!(address.0.server(), "test.rs");
        assert!("ana".parse::<Address>().is_err());
    }

    /// Isti obrazac u standardnoj biblioteci.
    #[test]
    fn standard_library() {
        use std::net::SocketAddr;
        use std::num::NonZeroU32;
        assert!(String::from_utf8(vec![0xff]).is_err());
        assert!(NonZeroU32::new(0).is_none());
        assert_eq!(size_of::<Option<NonZeroU32>>(), size_of::<u32>());
        assert_eq!(100 / NonZeroU32::new(8).unwrap(), 12);
        assert!("10.0.0.1".parse::<SocketAddr>().is_err());
        let address: SocketAddr = "10.0.0.1:80".parse().unwrap();
        assert_eq!(address.port(), 80);
    }
}
