//! Interpreter (GoF, Behavioral): pravilo popusta zadato tekstom, nad
//! rečima koje za kupca važe ili ne. Čitanjem sleva nadesno, stablom
//! izraza, i računanjem tokom čitanja.

pub mod direct;
pub mod scan;
pub mod tree;

#[cfg(test)]
mod tests {
    use super::{direct, scan, tree};

    const RULE: &str = "vip ili novi i kupon";

    /// Primer sa stranice: prvom kupcu popust pripada, a čitanje
    /// sleva nadesno mu ga uskrati.
    #[test]
    fn page_example() {
        let people: [&[&str]; 3] = [&["vip"], &["novi", "kupon"], &["novi"]];
        let expr = tree::parse(RULE).unwrap();
        assert_eq!(people.map(|p| expr.eval(p)), [true, true, false]);
        assert_eq!(
            people.map(|p| direct::matches(RULE, p)),
            [Some(true), Some(true), Some(false)]
        );
        assert_eq!(
            people.map(|p| scan::matches(RULE, p)),
            [Some(false), Some(true), Some(false)]
        );
    }

    #[test]
    fn show_reveals_the_grouping() {
        let show = |rule| tree::parse(rule).map(|e| e.show());
        assert_eq!(show(RULE).as_deref(), Some("(vip ili (novi i kupon))"));
        assert_eq!(
            show("(vip ili novi) i kupon").as_deref(),
            Some("((vip ili novi) i kupon)")
        );
        assert_eq!(show("ne a i b").as_deref(), Some("(ne a i b)"));
        assert_eq!(show("ne (a i b)").as_deref(), Some("ne (a i b)"));
    }

    #[test]
    fn parentheses() {
        let rule = "(vip ili novi) i kupon";
        assert!(!tree::parse(rule).unwrap().eval(&["vip"]));
        assert_eq!(direct::matches(rule, &["vip"]), Some(false));
        assert_eq!(scan::matches(rule, &["vip"]), None);
    }

    #[test]
    fn broken_rules_are_rejected() {
        for rule in ["", "i", "a i", "a b", "(a", "a)", "ne", "a ili ili b", "()"] {
            assert_eq!(tree::parse(rule), None, "{rule}");
            assert_eq!(direct::matches(rule, &["a"]), None, "{rule}");
        }
        // Čitanje sleva nadesno ni ne primeti da pravilo nije ispravno.
        assert_eq!(scan::matches("a i", &["a"]), Some(true));
        assert_eq!(scan::matches("a b", &["b"]), Some(true));
    }

    /// Sva pravila od tri reči, sa svim kupcima, protiv operatora Rusta.
    #[test]
    fn agrees_with_rust_operators() {
        for code in 0..32u32 {
            let bit = |i: u32| code >> i & 1 == 1;
            let (x, y) = (
                if bit(0) { "ili" } else { "i" },
                if bit(1) { "ili" } else { "i" },
            );
            let no = |i| if bit(i) { "ne " } else { "" };
            let rule = format!("{}a {x} {}b {y} {}c", no(2), no(3), no(4));
            for who in 0..8u32 {
                let has = |i: u32| who >> i & 1 == 1;
                let facts: Vec<&str> = ["a", "b", "c"]
                    .into_iter()
                    .zip(0..)
                    .filter(|&(_, i)| has(i))
                    .map(|p| p.0)
                    .collect();
                let (a, b, c) = (has(0) != bit(2), has(1) != bit(3), has(2) != bit(4));
                let want = match (bit(0), bit(1)) {
                    (false, false) => a && b && c,
                    (false, true) => a && b || c,
                    (true, false) => a || b && c,
                    (true, true) => a || b || c,
                };
                assert_eq!(tree::parse(&rule).unwrap().eval(&facts), want, "{rule}");
                assert_eq!(direct::matches(&rule, &facts), Some(want), "{rule}");
            }
        }
    }
}
