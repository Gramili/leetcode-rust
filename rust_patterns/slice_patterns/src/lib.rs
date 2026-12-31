//! Slice patterns instead of indexing: red izveštaja za putni nalog sa
//! proizvoljno mnogo mesta. Čitanje po indeksu, prvi i poslednji kao
//! `Option`, i obrazac nad isečkom.
//!
//! Izostavljen prazan nalog, pa izostavljeno jedno mesto:
//!
//! ```compile_fail,E0004
//! fn ends(stops: &[u32]) -> u32 {
//!     match stops {
//!         [only] => *only,
//!         [from, .., to] => from + to,
//!     }
//! }
//! ```
//!
//! ```compile_fail,E0004
//! fn ends(stops: &[u32]) -> u32 {
//!     match stops {
//!         [] => 0,
//!         [from, .., to] => from + to,
//!     }
//! }
//! ```
//!
//! Šira grana ispred uže: uža je nedostižna, i to je upozorenje.
//!
//! ```compile_fail
//! #![deny(unreachable_patterns)]
//! fn ends(stops: &[u32]) -> u32 {
//!     match stops {
//!         [] => 0,
//!         [only] => *only,
//!         [from, .., to] => from + to,
//!         [from, to] => from * to,
//!     }
//! }
//! ```
//!
//! `Vec` nije isečak:
//!
//! ```compile_fail,E0529
//! let stops = vec![1, 2, 3];
//! if let [from, ..] = stops {}
//! ```
//!
//! Dužina niza je u tipu, pa pogrešan broj imena ne prolazi, a za tačan ne
//! treba `else`:
//!
//! ```compile_fail,E0527
//! let [a, b] = [1, 2, 3];
//! ```
//!
//! Dve pozajmice za izmenu preko indeksa:
//!
//! ```compile_fail,E0499
//! fn add_ends(v: &mut [u32]) {
//!     let first = &mut v[0];
//!     let last = &mut v[1];
//!     *first += *last;
//!     *last = 0;
//! }
//! ```
//!
//! Dva puta `..` u istom obrascu:
//!
//! ```compile_fail
//! fn found(stops: &[&str]) -> bool {
//!     matches!(stops, [.., "Niš", ..])
//! }
//! ```

pub mod first_last;
pub mod indexing;
pub mod patterns;

#[cfg(test)]
mod tests {
    use super::{first_last, indexing, patterns};
    use std::panic::catch_unwind;

    fn message(stops: &[&str]) -> String {
        let error = catch_unwind(|| indexing::describe(stops)).unwrap_err();
        error.downcast_ref::<String>().unwrap().clone()
    }

    fn page_orders() -> Vec<Vec<&'static str>> {
        vec![
            vec!["Beograd", "Čačak", "Niš"],
            vec!["Zrenjanin"],
            vec![],
            vec!["Subotica", "Novi Sad"],
        ]
    }

    #[test]
    fn page_example() {
        let orders = page_orders();
        // Ceo izveštaj propadne, i redovi koji su bili gotovi.
        assert!(catch_unwind(|| indexing::report(&orders)).is_err());
        assert_eq!(
            first_last::report(&orders),
            [
                "Beograd → Niš, preko: Čačak",
                "Zrenjanin → Zrenjanin",
                "nema vožnje",
                "Subotica → Novi Sad",
            ]
        );
        assert_eq!(
            patterns::report(&orders),
            [
                "Beograd → Niš, preko: Čačak",
                "Zrenjanin, rad u mestu",
                "nema vožnje",
                "Subotica → Novi Sad",
            ]
        );
    }

    /// Poruke sa slike: prazan nalog i jedno mesto padnu na raznim redovima.
    #[test]
    fn what_the_panic_says() {
        assert_eq!(
            message(&[]),
            "index out of bounds: the len is 0 but the index is 0"
        );
        assert_eq!(
            message(&["Zrenjanin"]),
            "slice index starts at 1 but ends at 0"
        );
    }

    /// Od dva mesta naviše sva tri rešenja daju isto, i isto kao provera
    /// dužine sa indeksima, koja je tačna za svaku dužinu.
    #[test]
    fn same_answer_when_there_is_a_trip() {
        fn by_length(s: &[&str]) -> String {
            match s.len() {
                0 => "nema vožnje".to_string(),
                1 => format!("{}, rad u mestu", s[0]),
                2 => format!("{} → {}", s[0], s[1]),
                n => format!("{} → {}, preko: {}", s[0], s[n - 1], s[1..n - 1].join(", ")),
            }
        }
        let all = ["Subotica", "Novi Sad", "Beograd", "Čačak", "Niš", "Vranje"];
        for from in 0..all.len() {
            for to in from..=all.len() {
                let stops = &all[from..to];
                let expected = by_length(stops);
                assert_eq!(patterns::describe(stops), expected);
                if stops.len() >= 2 {
                    assert_eq!(indexing::describe(stops), expected);
                    assert_eq!(first_last::describe(stops), expected);
                }
            }
        }
    }

    /// `via @ ..` je pogled na isti niz, a ne kopija.
    #[test]
    fn rest_is_a_view() {
        let stops = ["Beograd", "Čačak", "Kraljevo", "Niš"];
        let [_, via @ .., _] = &stops[..] else {
            panic!("ima četiri mesta");
        };
        assert_eq!(via.as_ptr(), &raw const stops[1]);
        assert_eq!(via.len(), 2);
    }

    /// Imena dobijaju ono što ulaz dozvoljava.
    #[test]
    fn what_the_names_hold() {
        let mut seats = vec![5, 0, 0, 2];
        // Pozajmica za izmenu: oba kraja odjednom.
        if let [first, .., last] = seats.as_mut_slice() {
            *first += *last;
            *last = 0;
        }
        assert_eq!(seats, [7, 0, 0, 0]);
        // Niz po vrednosti: imena su vlasnici, i `else` ne treba.
        let [day, hour] = [String::from("sreda"), String::from("8")];
        assert_eq!(day + " " + &hour, "sreda 8");
        // Ostatak niza je opet niz, sa dužinom u tipu.
        let [_, rest @ ..] = [1, 2, 3, 4];
        let rest: [i32; 3] = rest;
        assert_eq!(rest, [2, 3, 4]);
    }

    /// Vrednost na mestu i ime za ostatak u istom obrascu.
    #[test]
    fn values_inside_the_pattern() {
        let kind = |stops: &[&str]| match stops {
            [from, .., to] if from == to => "kružna",
            ["Beograd", ..] => "iz sedišta",
            _ => "ostalo",
        };
        assert_eq!(kind(&["Niš", "Vranje", "Niš"]), "kružna");
        assert_eq!(kind(&["Beograd", "Niš"]), "iz sedišta");
        assert_eq!(kind(&["Beograd"]), "iz sedišta");
        assert_eq!(kind(&["Niš", "Beograd"]), "ostalo");
        assert_eq!(kind(&[]), "ostalo");
    }

    /// Funkcije koje rade isto za jedan kraj, i prozori za sve susede.
    #[test]
    fn ready_made_relatives() {
        let km = [0, 90, 240];
        assert_eq!(km.split_first(), Some((&0, &[90, 240][..])));
        assert_eq!(km.split_last(), Some((&240, &[0, 90][..])));
        assert_eq!(km.first_chunk::<2>(), Some(&[0, 90]));
        let legs: Vec<i32> = km
            .windows(2)
            .map(|pair| match pair {
                [a, b] => b - a,
                _ => unreachable!("windows(2) daje parove"),
            })
            .collect();
        assert_eq!(legs, [90, 150]);
    }
}
