//! Pattern binding modes: isti obrazac nad vrednošću, `&` i `&mut`.
//!
//! Kroz pogled se tekst ne može odneti, ni kad se do njega dođe zvezdicom:
//! ```compile_fail,E0507
//! fn label(order: &Option<(String, u32)>) -> String {
//!     match *order {
//!         Some((name, _)) => name,
//!         None => String::new(),
//!     }
//! }
//! ```
//! Broj koji je postao pogled ne može da se uveća bez zvezdice:
//! ```compile_fail,E0368
//! let mut order = Some((String::from("a"), 2_u32));
//! if let Some((_, count)) = &mut order {
//!     count += 1;
//! }
//! ```
//! Posle obrasca koji je odneo tekst, cela vrednost više ne važi:
//! ```compile_fail,E0382
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((name, _)) = order {
//!     drop(name);
//! }
//! println!("{order:?}");
//! ```
//! `&count` traži pogled, a na tom mestu stoji običan broj:
//! ```compile_fail,E0308
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((name, &count)) = &order {
//!     println!("{name} {count}");
//! }
//! ```
//!
//! # Razlika između izdanja
//!
//! U izdanju 2021 `mut` tiho pretvori pogled u kopiju, pa se original
//! ne promeni:
//! ```edition2021
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((name, mut count)) = &order {
//!     count += 1;
//!     assert_eq!((name.as_str(), count), ("a", 3));
//! }
//! assert_eq!(order, Some((String::from("a"), 2)));
//! ```
//! U izdanju 2024 isti red se ne prevodi (greška nema broj):
//! ```compile_fail,edition2024
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((name, mut count)) = &order {
//!     count += 1;
//!     assert_eq!((name.as_str(), count), ("a", 3));
//! }
//! ```
//! Isto važi za suvišno `ref`:
//! ```edition2021
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((ref name, _)) = &order {
//!     assert_eq!(name, "a");
//! }
//! ```
//! ```compile_fail,edition2024
//! let order = Some((String::from("a"), 2_u32));
//! if let Some((ref name, _)) = &order {
//!     assert_eq!(name, "a");
//! }
//! ```
//! I za `&` unutar obrasca koji je već prošao kroz pogled:
//! ```edition2021
//! let two = 2;
//! if let Some(&count) = &Some(&two) {
//!     assert_eq!(count, 2);
//! }
//! ```
//! ```compile_fail,edition2024
//! let two = 2;
//! if let Some(&count) = &Some(&two) {
//!     assert_eq!(count, 2);
//! }
//! ```
//! Potpuno ispisan obrazac prolazi u oba:
//! ```edition2021
//! let order = Some((String::from("a"), 2_u32));
//! if let &Some((ref name, mut count)) = &order {
//!     count += 1;
//!     assert_eq!((name.as_str(), count), ("a", 3));
//! }
//! ```
//! ```edition2024
//! let order = Some((String::from("a"), 2_u32));
//! if let &Some((ref name, mut count)) = &order {
//!     count += 1;
//!     assert_eq!((name.as_str(), count), ("a", 3));
//! }
//! ```

pub mod by_mut;
pub mod by_shared;
pub mod by_value;
pub mod written_out;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(by_value::run("hvala"), "hvala x2");
        assert_eq!(by_shared::run("hvala"), "7 Some((\"hvala\", 2))");
        assert_eq!(by_mut::run("hvala"), "Some((\"hvala!\", 3))");
        assert_eq!(written_out::run("hvala"), "hvala x3, Some((\"hvala\", 2))");
    }

    fn order() -> Option<(String, u32)> {
        Some((String::from("hvala"), 2))
    }

    /// Ime tipa kako ga vidi prevodilac.
    fn type_of<T>(_: &T) -> &'static str {
        std::any::type_name::<T>()
    }

    /// Isti obrazac, tri tipa za svako ime.
    #[test]
    fn one_pattern_three_types() {
        let mut order = order();
        if let Some((name, count)) = &order {
            assert_eq!(type_of(&name), "&alloc::string::String");
            assert_eq!(type_of(&count), "&u32");
        }
        if let Some((name, count)) = &mut order {
            assert_eq!(type_of(&name), "&mut alloc::string::String");
            assert_eq!(type_of(&count), "&mut u32");
        }
        if let Some((name, count)) = order {
            assert_eq!(type_of(&name), "alloc::string::String");
            assert_eq!(type_of(&count), "u32");
        }
    }

    /// Pogled vodi na polje u samoj vrednosti, a premeštanje čuva slova.
    #[test]
    fn where_the_names_point() {
        let order = order();
        let Some(pair) = &order else { panic!() };
        let letters = pair.0.as_ptr();
        if let Some((name, count)) = &order {
            assert!(std::ptr::eq(name, &pair.0));
            assert!(std::ptr::eq(count, &pair.1));
        }
        if let Some((name, _)) = order {
            assert_eq!(name.as_ptr(), letters);
        }
    }

    /// `&` pa `&mut` u istom putu: deljeni pogled pobeđuje.
    #[test]
    fn shared_wins_over_mutable() {
        let mut number = 1;
        let inner = Some(&mut number);
        if let Some(n) = &inner {
            // Kroz jedan & se dobija & na ono što je unutra.
            assert_eq!(type_of(&n), "&&mut i32");
        }
        if let Some([a, _]) = &Some(&mut [1, 2]) {
            assert_eq!(type_of(&a), "&i32");
        }
    }

    /// Uslov uz granu samo gleda. Tekst odlazi tek kad uslov prođe.
    #[test]
    fn a_failed_guard_takes_nothing() {
        let order = order();
        let long = match order {
            Some((name, _)) if name.len() > 10 => name,
            Some((name, count)) => format!("{name}{count}"),
            None => String::new(),
        };
        assert_eq!(long, "hvala2");
    }

    /// Obrazac bez ijednog imena za tekst ne odnosi ništa.
    #[test]
    fn copying_only_the_number_keeps_the_whole() {
        let order = order();
        if let Some((_, count)) = order {
            assert_eq!(count, 2);
        }
        assert_eq!(order, self::order());
    }

    /// Isto pravilo u parametru zatvorenja i u petlji.
    #[test]
    fn the_rule_is_not_only_for_match() {
        let pairs = [(String::from("a"), 1), (String::from("bb"), 2)];
        for (name, count) in &pairs {
            assert_eq!(name.len(), *count);
        }
        let sum: usize = pairs.iter().map(|(name, n)| name.len() * n).sum();
        assert_eq!(sum, 5);
    }

    /// Kapacitet posle `push`, kao na slici.
    #[test]
    fn push_makes_room() {
        for n in 1..=8 {
            let mut order = Some(("a".repeat(n), 2));
            if let Some((name, _)) = &mut order {
                assert_eq!(name.capacity(), n);
                name.push('!');
                assert_eq!(name.capacity(), (2 * n).max(8));
            }
        }
    }
}
