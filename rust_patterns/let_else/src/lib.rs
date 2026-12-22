//! Let-else and guard clauses: isplata sa računa iz jednog reda teksta.
//! Četiri provere: ugnežđene, izravnate ranim izlazom, i sa razlogom u Err.

pub mod guards;
pub mod nested;
pub mod with_result;

/// Blok iza `else` mora da napusti to mesto:
///
/// ```compile_fail,E0308
/// fn length(word: Option<&str>) -> usize {
///     let Some(word) = word else {
///         println!("nema reči");
///     };
///     word.len()
/// }
/// ```
///
/// Greška iz `Err` se u `else` ne vidi, jer obrazac `Ok(n)` nju ne imenuje:
///
/// ```compile_fail,E0425
/// fn amount(text: &str) -> u32 {
///     let Ok(n) = text.parse::<u32>() else {
///         panic!("{e}");
///     };
///     n
/// }
/// ```
///
/// Promenljiva iz `if let` posle bloka ne postoji:
///
/// ```compile_fail,E0425
/// fn length(word: Option<&str>) -> usize {
///     if let Some(text) = word {
///         println!("{text}");
///     }
///     text.len()
/// }
/// ```
pub struct Doctests;

#[cfg(test)]
mod tests {
    use super::with_result::{Why, withdraw};
    use super::{guards, nested};
    use std::num::IntErrorKind;

    const ACCOUNTS: [(&str, u32); 3] = [("ana", 900), ("iva", 120), ("vuk", 0)];

    /// Ista rečenica kao kod prva dva rešenja.
    fn sentence(line: &str) -> String {
        match withdraw(&ACCOUNTS, line) {
            Ok(rest) => format!("{}: ostaje {rest}", line.split_whitespace().next().unwrap()),
            Err(Why::Format) => "piši: ime iznos".to_string(),
            Err(Why::Unknown) => "nepoznat račun".to_string(),
            Err(Why::Amount(_)) => "iznos nije ispravan".to_string(),
            Err(Why::Balance) => "nema dovoljno".to_string(),
        }
    }

    #[test]
    fn page_example() {
        let cases = [
            ("ana 250", "ana: ostaje 650"),
            ("ana 25O", "iznos nije ispravan"),
            ("ana 5000000000", "iznos nije ispravan"),
            ("mira 50", "nepoznat račun"),
            ("iva 500", "nema dovoljno"),
            ("iva 120", "iva: ostaje 0"),
            ("ana", "piši: ime iznos"),
            ("", "piši: ime iznos"),
            ("ana 2 5", "piši: ime iznos"),
            // Prva provera koja ne prođe daje odgovor.
            ("mira x", "nepoznat račun"),
        ];
        for (line, expected) in cases {
            assert_eq!(nested::withdraw(&ACCOUNTS, line), expected);
            assert_eq!(guards::withdraw(&ACCOUNTS, line), expected);
            assert_eq!(sentence(line), expected);
        }
    }

    /// Ono što se kod `let Ok(..) else` gubi: dva različita razloga.
    #[test]
    fn reason_survives_in_result() {
        let message = |line| match withdraw(&ACCOUNTS, line) {
            Err(Why::Amount(e)) => (*e.kind(), e.to_string()),
            other => panic!("{other:?}"),
        };
        let (kind, text) = message("ana 25O");
        assert_eq!(kind, IntErrorKind::InvalidDigit);
        assert_eq!(text, "invalid digit found in string");
        let (kind, text) = message("ana 5000000000");
        assert_eq!(kind, IntErrorKind::PosOverflow);
        assert_eq!(text, "number too large to fit in target type");
        // Tačno ono što piše na slici.
        assert_eq!(
            format!("{:?}", withdraw(&ACCOUNTS, "ana 5000000000")),
            "Err(Amount(ParseIntError { kind: PosOverflow }))"
        );
    }

    /// Koliko redova deli uslov od njegovog odgovora; brojevi sa stranice.
    #[test]
    fn distance_from_check_to_answer() {
        let checks = ["let [name, amount]", "let Some(", "let Ok(", "if amount "];
        let answers = ["\"piši", "\"nepoznat", "\"iznos", "\"nema"];
        let distances = |text: &str| -> Vec<usize> {
            let at = |what: &str| text.lines().position(|l| l.contains(what)).unwrap();
            (0..4).map(|i| at(answers[i]) - at(checks[i])).collect()
        };
        assert_eq!(distances(include_str!("nested.rs")), [16, 12, 8, 4]);
        assert_eq!(distances(include_str!("guards.rs")), [1, 1, 1, 1]);
    }

    /// Dubina glavnog posla u razmacima: četiri nivoa prema nijednom.
    #[test]
    fn depth_of_the_real_work() {
        let depth = |text: &str| {
            let line = text.lines().find(|l| l.contains("ostaje")).unwrap();
            (line.len() - line.trim_start().len()) / 4 - 1
        };
        assert_eq!(depth(include_str!("nested.rs")), 4);
        assert_eq!(depth(include_str!("guards.rs")), 0);
    }

    /// U petlji `else` sme da bude i `continue` ili `break`.
    #[test]
    fn other_ways_out() {
        let sum = |stop: bool| {
            let mut sum = 0;
            for text in ["4", "x", "7"] {
                let Ok(n) = text.parse::<i32>() else {
                    if stop {
                        break;
                    }
                    continue;
                };
                sum += n;
            }
            sum
        };
        assert_eq!((sum(false), sum(true)), (11, 4));
        // I funkcija koja se nikad ne vraća.
        fn stop(why: &str) -> ! {
            panic!("{why}")
        }
        let read = |text: &str| {
            let Ok(n) = text.parse::<i32>() else {
                stop("nije broj")
            };
            n
        };
        assert_eq!(read("5"), 5);
        assert!(std::panic::catch_unwind(|| read("x")).is_err());
    }

    #[test]
    fn all_agree() {
        for name in ["ana", "iva", "vuk", "x", ""] {
            for amount in [
                "0",
                "120",
                "121",
                "900",
                "901",
                "-1",
                "+5",
                "4294967296",
                "",
                "1 2",
            ] {
                let line = format!("{name} {amount}");
                let expected = nested::withdraw(&ACCOUNTS, &line);
                assert_eq!(guards::withdraw(&ACCOUNTS, &line), expected, "{line}");
                assert_eq!(sentence(&line), expected, "{line}");
            }
        }
    }
}
