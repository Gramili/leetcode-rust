//! LeetCode 399: Evaluate Division.
//! https://leetcode.com/problems/evaluate-division/
//!
//! Poznato je nekoliko količnika, `a / b = 2`, a za svako pitanje `c / d`
//! treba izračunati vrednost, ili vratiti -1 kad se ne može odrediti (ime
//! nije ni u jednoj jednačini, ili ga ništa ne povezuje sa drugim).
//! Jednačina i pitanja je od 1 do 20, vrednosti su veće od 0 i najviše 20,
//! imena imaju od 1 do 5 malih slova ili cifara, a jednačine se ne
//! protivreče.

pub mod all_pairs;
pub mod one_unit;
pub mod union_find;
pub mod walk;

pub type Solver = fn(Vec<Vec<String>>, Vec<f64>, Vec<Vec<String>>) -> Vec<f64>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 4] = [
    ("walk", walk::calc_equation),
    ("all_pairs", all_pairs::calc_equation),
    ("one_unit", one_unit::calc_equation),
    ("union_find", union_find::calc_equation),
];

#[cfg(test)]
mod tests {
    use super::*;

    type Equation<'a> = (&'a str, &'a str, f64);

    fn owned(a: &str, b: &str) -> Vec<String> {
        vec![a.to_string(), b.to_string()]
    }

    /// Decimalni brojevi se ne porede sa `==`: dozvoljena je mala razlika,
    /// u odnosu na veličinu broja.
    fn close(got: f64, expected: f64) -> bool {
        (got - expected).abs() <= 1e-12 * expected.abs()
    }

    fn check(equations: &[Equation], queries: &[Equation]) {
        let pairs: Vec<_> = equations.iter().map(|e| owned(e.0, e.1)).collect();
        let values: Vec<f64> = equations.iter().map(|e| e.2).collect();
        let asked: Vec<_> = queries.iter().map(|q| owned(q.0, q.1)).collect();
        for (name, solve) in SOLUTIONS {
            let got = solve(pairs.clone(), values.clone(), asked.clone());
            assert_eq!(got.len(), queries.len(), "{name}");
            for (got, q) in got.iter().zip(queries) {
                assert!(close(*got, q.2), "{name}: {q:?}, a dobijeno {got}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check(
            &[("a", "b", 2.0), ("b", "c", 3.0)],
            &[
                ("a", "c", 6.0),
                ("b", "a", 0.5),
                ("a", "e", -1.0),
                ("a", "a", 1.0),
                ("x", "x", -1.0),
            ],
        );
        check(
            &[("a", "b", 1.5), ("b", "c", 2.5), ("bc", "cd", 5.0)],
            &[
                ("a", "c", 3.75),
                ("c", "b", 0.4),
                ("bc", "cd", 5.0),
                ("cd", "bc", 0.2),
            ],
        );
        check(
            &[("a", "b", 0.5)],
            &[
                ("a", "b", 0.5),
                ("b", "a", 2.0),
                ("a", "c", -1.0),
                ("x", "y", -1.0),
            ],
        );
    }

    #[test]
    fn small_and_tricky() {
        // Početni primer sa stranice: dve grupe, i nepoznato ime.
        check(
            &[
                ("a", "b", 2.0),
                ("b", "c", 3.0),
                ("d", "c", 4.0),
                ("x", "y", 5.0),
            ],
            &[
                ("a", "d", 1.5),
                ("c", "a", 1.0 / 6.0),
                ("b", "b", 1.0),
                ("a", "x", -1.0),
                ("z", "z", -1.0),
                ("a", "z", -1.0),
            ],
        );
        // Isto ime sa obe strane i u jednačini.
        check(
            &[("a", "a", 1.0), ("b", "a", 4.0)],
            &[("a", "a", 1.0), ("b", "b", 1.0), ("a", "b", 0.25)],
        );
        // Ista jednačina dvaput, jednom naopako, i krug koji se slaže.
        check(
            &[
                ("a", "b", 2.0),
                ("b", "a", 0.5),
                ("b", "c", 4.0),
                ("a", "c", 8.0),
            ],
            &[("c", "a", 0.125), ("a", "c", 8.0)],
        );
        // Dve gotove grupe spojene tek na kraju, preko sredina.
        check(
            &[
                ("a", "b", 2.0),
                ("b", "c", 5.0),
                ("p", "q", 4.0),
                ("q", "r", 0.5),
                ("b", "q", 10.0),
            ],
            &[("a", "r", 10.0), ("r", "c", 1.0), ("p", "a", 0.2)],
        );
    }

    /// Lanac od 20 jednačina sa najvećom vrednošću: 20^20 je oko 10^26.
    #[test]
    fn longest_chain_allowed() {
        let names: Vec<String> = (0..=20).map(|i| format!("v{i}")).collect();
        let chain: Vec<Equation> = names
            .windows(2)
            .map(|w| (w[0].as_str(), w[1].as_str(), 20.0))
            .collect();
        let queries = [
            ("v0", "v20", 20_f64.powi(20)),
            ("v20", "v0", 20_f64.powi(-20)),
            ("v7", "v7", 1.0),
        ];
        check(&chain, &queries);
        let mut back = chain.clone();
        back.reverse();
        check(&back, &queries);
    }

    /// Tvrdnje sa stranice o zaokruživanju.
    #[test]
    fn rounding_depends_on_order() {
        assert_eq!((0.1 * 0.2) * 0.3, 0.006000000000000001);
        assert_eq!(0.1 * (0.2 * 0.3), 0.006);
        assert_eq!(49.0 * (1.0 / 49.0), 0.9999999999999999);
        // Ime sa samim sobom je tačno 1, bez zaokruživanja.
        let pairs = vec![owned("a", "b"), owned("b", "c")];
        for (name, solve) in SOLUTIONS {
            let got = solve(pairs.clone(), vec![0.1, 0.7], vec![owned("c", "c")]);
            assert_eq!(got, [1.0], "{name}");
        }
    }

    /// Imena imaju skrivene vrednosti, a jednačine su njihovi količnici, pa
    /// se odgovor zna bez ijednog rešenja. Ko je sa kim, računa se grubo.
    #[test]
    fn random_groups() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        for round in 0..3_000 {
            let count = 1 + below(if round < 20 { 120 } else { 24 });
            let names: Vec<String> = (0..count).map(|i| format!("n{i}")).collect();
            let hidden: Vec<f64> = (0..count).map(|_| 1.0 + below(400) as f64 / 20.0).collect();
            let mut group: Vec<usize> = (0..count).collect();
            let mut used = vec![false; count];
            let mut equations = Vec::new();
            for _ in 0..1 + below(count + 4) {
                let (a, b) = (below(count), below(count));
                (used[a], used[b]) = (true, true);
                let (old, new) = (group[a], group[b]);
                for g in &mut group {
                    if *g == old {
                        *g = new;
                    }
                }
                let value = hidden[a] / hidden[b];
                equations.push((names[a].as_str(), names[b].as_str(), value));
            }
            let mut queries = Vec::new();
            for _ in 0..40 {
                let (a, b) = (below(count), below(count));
                let known = used[a] && used[b] && group[a] == group[b];
                let expected = if known { hidden[a] / hidden[b] } else { -1.0 };
                queries.push((names[a].as_str(), names[b].as_str(), expected));
            }
            check(&equations, &queries);
        }
    }

    /// Preko granice zadatka: lanac od 100.000 jednačina. Nijedan obilazak
    /// nije rekurzivan. Tabela svih parova je za ovo prevelika.
    #[test]
    fn far_longer_chain() {
        let count = 100_000;
        let pairs: Vec<_> = (0..count)
            .map(|i| owned(&i.to_string(), &(i + 1).to_string()))
            .collect();
        let values: Vec<f64> = (0..count)
            .map(|i| if i % 2 == 0 { 4.0 } else { 0.25 })
            .collect();
        let queries = vec![owned("0", "99999"), owned("100000", "1")];
        for (name, solve) in SOLUTIONS {
            if name != "all_pairs" {
                let got = solve(pairs.clone(), values.clone(), queries.clone());
                assert_eq!(got, [4.0, 4.0], "{name}");
            }
        }
    }
}
