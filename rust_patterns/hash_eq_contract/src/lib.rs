//! Hash and Eq that agree: zaglavlja u kojima `Content-Type` i
//! `content-type` znače isto. Izveden Hash, ručni Hash i sređen ključ.
//!
//! Bez `Hash` ključ ne može u mapu, pa se `derive` lako doda napamet:
//!
//! ```compile_fail,E0277
//! use std::collections::HashMap;
//! #[derive(PartialEq, Eq)]
//! struct Name(String);
//! let mut headers = HashMap::new();
//! headers.insert(Name("Host".to_string()), 1);
//! ```
//!
//! Ručno napisan ključ se ne može tražiti golim tekstom:
//!
//! ```compile_fail,E0308
//! let headers = pat_hash_eq_contract::by_hand::collect(&[("Host", "a.rs")]);
//! headers.get("host");
//! ```

pub mod by_hand;
pub mod derived;
pub mod normalized;

#[cfg(test)]
mod tests {
    use super::{by_hand, derived, normalized};
    use std::borrow::Borrow;
    use std::hash::{BuildHasher, DefaultHasher, Hash, Hasher, RandomState};

    const PAIRS: [(&str, &str); 3] = [
        ("Content-Type", "json"),
        ("Host", "a.rs"),
        ("content-type", "html"),
    ];

    fn hash_of<T: Hash + ?Sized>(value: &T) -> u64 {
        let mut hasher = DefaultHasher::new();
        value.hash(&mut hasher);
        hasher.finish()
    }

    #[test]
    fn page_example() {
        let headers = by_hand::collect(&PAIRS);
        assert_eq!(by_hand::find(&headers, "CONTENT-TYPE"), Some("html"));
        assert_eq!(headers.len(), 2);

        let headers = normalized::collect(&PAIRS);
        assert_eq!(normalized::find(&headers, "CONTENT-TYPE"), Some("html"));
        assert_eq!(headers.len(), 2);
        assert_eq!(normalized::host(&headers), Some("a.rs"));
    }

    /// Mapa pri svakom pravljenju dobije drugo seme. Ključ se skoro nikad
    /// ne nađe, ali ponekad se delovi heša poklope, pa se ipak nađe.
    #[test]
    fn derived_depends_on_luck() {
        let mut found = 0;
        for _ in 0..20_000 {
            let headers = derived::collect(&[("Content-Type", "json")]);
            found += usize::from(derived::find(&headers, "content-type").is_some());
        }
        assert!(found > 0 && found < 1_000, "{found}");
    }

    /// Isto napisano ime se nađe uvek, pa takav test ne otkriva kvar.
    #[test]
    fn derived_works_with_the_same_spelling() {
        for _ in 0..1_000 {
            let headers = derived::collect(&PAIRS);
            assert_eq!(derived::find(&headers, "Host"), Some("a.rs"));
        }
    }

    /// Sam ugovor, bez mape: ovakav test vredi napisati za svaki ključ.
    #[test]
    fn equal_keys_have_equal_hashes() {
        let words = ["Host", "HOST", "host", "hos", "Accept", "aCCEPT", ""];
        let state = RandomState::new();
        for a in words {
            for b in words {
                let same = a.eq_ignore_ascii_case(b);
                let (x, y) = (normalized::Name::new(a), normalized::Name::new(b));
                assert_eq!(x == y, same);
                if same {
                    assert_eq!(state.hash_one(&x), state.hash_one(&y));
                }
                // Ručni ključ se pravi samo kroz mapu, pa se tako i proverava.
                let headers = by_hand::collect(&[(a, "1")]);
                assert_eq!(by_hand::find(&headers, b).is_some(), same);
            }
        }
    }

    /// `insert` zameni vrednost, a ključ ostavi kakav je bio.
    #[test]
    fn first_spelling_stays() {
        let headers = by_hand::collect(&PAIRS);
        let spelled = headers.keys().map(by_hand::Name::as_str);
        let mut spelled: Vec<_> = spelled.collect();
        spelled.sort();
        assert_eq!(spelled, ["Content-Type", "Host"]);
        assert!(headers.values().any(|v| v == "html"));
    }

    /// Borrow<str>: heš ključa i heš njegovog teksta su isti, a tekst sa
    /// velikim slovima je drugi tekst.
    #[test]
    fn borrow_contract() {
        let name = normalized::Name::new("Host");
        let text: &str = name.borrow();
        assert_eq!(hash_of(&name), hash_of(text));
        let headers = normalized::collect(&PAIRS);
        assert!(headers.contains_key("host"));
        assert!(!headers.contains_key("Host"));
    }

    /// Ručni Hash uz Borrow<str> bi prekršio ugovor: tekst se hešira
    /// drugačije nego ključ, pa se ni isto napisano ime ne nađe.
    #[test]
    fn borrow_on_the_manual_key_would_break() {
        use std::collections::HashMap;
        #[derive(PartialEq, Eq)]
        struct Name(String);
        impl Hash for Name {
            fn hash<H: Hasher>(&self, state: &mut H) {
                for byte in self.0.bytes() {
                    state.write_u8(byte.to_ascii_lowercase());
                }
                state.write_u8(0xff);
            }
        }
        impl Borrow<str> for Name {
            fn borrow(&self) -> &str {
                &self.0
            }
        }
        let mut found = 0;
        for _ in 0..1_000 {
            let headers = HashMap::from([(Name("Host".to_string()), 1)]);
            found += usize::from(headers.contains_key("Host"));
        }
        assert!(found < 100, "{found}");
    }

    /// Slova van engleske abecede ostaju različita u sva tri oblika.
    #[test]
    fn only_ascii_letters_are_folded() {
        assert_ne!(normalized::Name::new("Žica"), normalized::Name::new("žica"));
        assert_eq!("Žica".to_lowercase(), "žica");
    }
}
