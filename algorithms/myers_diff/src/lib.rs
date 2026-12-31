//! Najkraći spisak izmena između dva teksta, red po red: tabela najdužeg
//! zajedničkog podniza, Majersov postupak i isti postupak sa oba kraja.
//!
//! Izmena je par: `(Some(x), Some(y))` čuva red, `(Some(x), None)` briše
//! red x starog teksta, a `(None, Some(y))` umeće red y novog.

pub mod lcs_table;
pub mod myers_linear;
pub mod myers_trace;

pub type Edit = (Option<usize>, Option<usize>);
pub type Differ = fn(&[&str], &[&str]) -> Vec<Edit>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Differ); 3] = [
    ("lcs_table", lcs_table::diff),
    ("myers_trace", myers_trace::diff),
    ("myers_linear", myers_linear::diff),
];

/// Broj brisanja i umetanja.
pub fn cost(script: &[Edit]) -> usize {
    script
        .iter()
        .filter(|(x, y)| x.is_none() || y.is_none())
        .count()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Referenca: dužina najdužeg zajedničkog podniza, rekurzija po
    /// definiciji sa pamćenjem u mapi.
    fn common(old: &[&str], new: &[&str]) -> usize {
        fn go(
            old: &[&str],
            new: &[&str],
            seen: &mut std::collections::HashMap<(usize, usize), usize>,
        ) -> usize {
            let (Some((a, rest)), Some((b, tail))) = (old.split_first(), new.split_first()) else {
                return 0;
            };
            let key = (old.len(), new.len());
            if let Some(&known) = seen.get(&key) {
                return known;
            }
            let mut best = go(rest, new, seen).max(go(old, tail, seen));
            if a == b {
                best = best.max(1 + go(rest, tail, seen));
            }
            seen.insert(key, best);
            best
        }
        go(old, new, &mut std::collections::HashMap::new())
    }

    /// Spisak je ispravan ako redom troši oba teksta, a sačuvani su isti.
    fn assert_valid(name: &str, old: &[&str], new: &[&str], script: &[Edit]) {
        let xs: Vec<usize> = script.iter().filter_map(|e| e.0).collect();
        let ys: Vec<usize> = script.iter().filter_map(|e| e.1).collect();
        assert!(xs.into_iter().eq(0..old.len()), "{name}: {old:?} {new:?}");
        assert!(ys.into_iter().eq(0..new.len()), "{name}: {old:?} {new:?}");
        for edit in script {
            match *edit {
                (Some(x), Some(y)) => assert_eq!(old[x], new[y], "{name}"),
                (None, None) => panic!("{name}: prazna izmena"),
                _ => {}
            }
        }
    }

    fn check(old: &[&str], new: &[&str]) {
        let least = old.len() + new.len() - 2 * common(old, new);
        for (name, diff) in SOLUTIONS {
            let script = diff(old, new);
            assert_valid(name, old, new, &script);
            assert_eq!(cost(&script), least, "{name}: {old:?} {new:?}");
        }
    }

    fn random(mut seed: u64) -> impl FnMut(usize) -> usize {
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    fn split(text: &str) -> Vec<&str> {
        text.split_whitespace().collect()
    }

    #[test]
    fn page_example() {
        let old = split("brašno jaja mleko so ulje");
        let new = split("jaja mleko kvasac so ulje šećer");
        check(&old, &new);
        for (name, diff) in SOLUTIONS {
            assert_eq!(cost(&diff(&old, &new)), 3, "{name}");
        }
    }

    #[test]
    fn edges() {
        check(&[], &[]);
        check(&["a"], &[]);
        check(&[], &["a", "b"]);
        check(&["a"], &["a"]);
        check(&["a"], &["b"]);
        check(&["a"; 9], &["a"; 4]);
        check(&["a", "b", "c"], &["c", "b", "a"]);
        check(&["", "x", ""], &["", ""]); // prazan red je red kao i svaki
        let (old, new) = (split("a b c d e f"), split("u v w x y z"));
        check(&old, &new);
    }

    /// Svi parovi tekstova do 6 redova od a i b.
    #[test]
    fn all_short_inputs() {
        let texts: Vec<Vec<&str>> = (0..=6_u32)
            .flat_map(|n| {
                (0..1_u32 << n).map(move |bits| {
                    (0..n)
                        .map(|k| if bits >> k & 1 == 1 { "b" } else { "a" })
                        .collect()
                })
            })
            .collect();
        for old in &texts {
            for new in &texts {
                check(old, new);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        let letters = ["a", "b", "c", "d", "e", "f", "g", "h"];
        for round in 0..3000 {
            let kinds = 1 + round % 8;
            let mut make =
                |n: usize| -> Vec<&str> { (0..n).map(|_| letters[below(kinds)]).collect() };
            let old = make(round % 41);
            let new = make((round * 7) % 37);
            check(&old, &new);
        }
    }

    /// Dugački tekstovi: dva postupka međusobno, i sa malo i sa mnogo izmena.
    #[test]
    fn long_texts() {
        let mut below = random(7);
        let lines: Vec<String> = (0..1_500).map(|i| format!("red {}", i % 400)).collect();
        let old: Vec<&str> = lines.iter().map(String::as_str).collect();
        for every in [2, 10, 400] {
            let mut new = old.clone();
            for _ in 0..old.len() / every {
                let at = below(new.len());
                if below(2) == 0 {
                    new.remove(at);
                } else {
                    new.insert(at, "nov");
                }
            }
            let expected = cost(&lcs_table::diff(&old, &new));
            for (name, diff) in SOLUTIONS {
                let script = diff(&old, &new);
                assert_valid(name, &old, &new, &script);
                assert_eq!(cost(&script), expected, "{name}, svaki {every}.");
            }
        }
    }

    /// Pohlepno iz teksta: svaki stari red uzme prvi isti u ostatku novog.
    #[test]
    fn first_match_is_not_shortest() {
        let old = split("so jaja mleko ulje");
        let new = split("jaja mleko ulje so");
        let (mut kept, mut from) = (0, 0);
        for line in &old {
            if let Some(at) = new[from..].iter().position(|l| l == line) {
                kept += 1;
                from += at + 1;
            }
        }
        assert_eq!(old.len() + new.len() - 2 * kept, 6);
        assert_eq!(cost(&myers_linear::diff(&old, &new)), 2);
    }
}
