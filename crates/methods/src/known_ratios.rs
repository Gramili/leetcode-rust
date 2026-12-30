//! Odnosi među jedinicama kad su poznati samo neki: 1 kutija = 12 komada,
//! 1 paleta = 40 kutija, pa koliko je komada na paleti.

use std::borrow::Borrow;
use std::collections::HashMap;
use std::hash::Hash;

/// Zašto odnos nije prihvaćen. Ranije upisani odnosi ostaju kakvi su bili.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Rejected {
    /// Odnos mora da bude konačan i veći od nule.
    Invalid,
    /// Iz ranijih odnosa sledi ovaj broj, a ne zadati.
    Conflict(f64),
}

/// Union-Find sa odnosima na vezama. Upis i pitanje su O(log n).
pub struct Ratios<K> {
    index: HashMap<K, usize>,
    /// (roditelj, koliko roditelja staje u ovu jedinicu). Koren je sam sebi
    /// roditelj, sa odnosom 1.
    above: Vec<(usize, f64)>,
    size: Vec<usize>,
    tolerance: f64,
}

impl<K: Hash + Eq> Ratios<K> {
    /// `tolerance` je dozvoljena relativna razlika kad se isti odnos dobije
    /// na dva načina, npr. 1e-9 za jedinice mere, a više za zaokružene kurseve.
    pub fn new(tolerance: f64) -> Self {
        Self {
            index: HashMap::new(),
            above: Vec::new(),
            size: Vec::new(),
            tolerance,
        }
    }

    /// Upisuje da je 1 `a` = `ratio` puta `b`.
    pub fn relate(&mut self, a: K, b: K, ratio: f64) -> Result<(), Rejected> {
        if !(ratio.is_finite() && ratio > 0.0) {
            return Err(Rejected::Invalid);
        }
        let (a, b) = (self.place(a), self.place(b));
        let ((root_a, a_in_root), (root_b, b_in_root)) = (self.root(a), self.root(b));
        if root_a == root_b {
            let known = a_in_root / b_in_root;
            let close = (known - ratio).abs() <= self.tolerance * known;
            return if close {
                Ok(())
            } else {
                Err(Rejected::Conflict(known))
            };
        }
        // Koliko korena b staje u koren a.
        let between = ratio * b_in_root / a_in_root;
        // Manja grupa ide pod veću, pa put do korena ostaje O(log n).
        let (child, parent, ratio) = if self.size[root_a] <= self.size[root_b] {
            (root_a, root_b, between)
        } else {
            (root_b, root_a, 1.0 / between)
        };
        self.above[child] = (parent, ratio);
        self.size[parent] += self.size[child];
        Ok(())
    }

    /// Koliko `b` staje u 1 `a`. `None` ako je neka jedinica nepoznata, ili
    /// ih ne povezuje nijedan niz odnosa.
    pub fn ratio<Q>(&self, a: &Q, b: &Q) -> Option<f64>
    where
        K: Borrow<Q>,
        Q: Hash + Eq + ?Sized,
    {
        let (root_a, a_in_root) = self.root(*self.index.get(a)?);
        let (root_b, b_in_root) = self.root(*self.index.get(b)?);
        (root_a == root_b).then(|| a_in_root / b_in_root)
    }

    fn place(&mut self, name: K) -> usize {
        let next = self.above.len();
        let place = *self.index.entry(name).or_insert(next);
        if place == next {
            self.above.push((next, 1.0));
            self.size.push(1);
        }
        place
    }

    /// Koren grupe, i koliko korena staje u jedinicu `at`.
    fn root(&self, mut at: usize) -> (usize, f64) {
        let mut ratio = 1.0;
        while self.above[at].0 != at {
            ratio *= self.above[at].1;
            at = self.above[at].0;
        }
        (at, ratio)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn near(a: f64, b: f64) -> bool {
        (a - b).abs() <= 1e-9 * b.abs()
    }

    #[test]
    fn boxes_and_pallets() {
        let mut units = Ratios::new(1e-9);
        units.relate("kutija", "komad", 12.0).unwrap();
        units.relate("paleta", "kutija", 40.0).unwrap();
        units.relate("tona", "kilogram", 1000.0).unwrap();
        assert!(near(units.ratio("paleta", "komad").unwrap(), 480.0));
        assert!(near(units.ratio("komad", "paleta").unwrap(), 1.0 / 480.0));
        assert_eq!(units.ratio("paleta", "tona"), None);
        assert_eq!(units.ratio("litar", "litar"), None);

        assert_eq!(units.relate("paleta", "komad", 480.0), Ok(()));
        let Err(Rejected::Conflict(known)) = units.relate("paleta", "komad", 500.0) else {
            panic!("protivrečan odnos je prihvaćen");
        };
        assert!(near(known, 480.0));
        assert!(near(units.ratio("paleta", "komad").unwrap(), 480.0));
        assert!(units.relate("komad", "komad", 2.0).is_err());
        for bad in [0.0, -1.0, f64::NAN, f64::INFINITY] {
            assert_eq!(units.relate("a", "b", bad), Err(Rejected::Invalid));
        }
        assert_eq!(units.ratio("a", "a"), None);
    }

    /// Svaka jedinica ima skrivenu vrednost, pa se svaki odgovor zna unapred.
    #[test]
    fn matches_hidden_values_and_problem_399() {
        let mut seed = 88_172_645_463_325_252u64;
        let mut below = |n: usize| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        };
        for _ in 0..200 {
            let n = 2 + below(12);
            let value: Vec<f64> = (0..n).map(|_| 0.5 + below(100) as f64 / 10.0).collect();
            let mut units = Ratios::new(1e-9);
            let (mut equations, mut values) = (Vec::new(), Vec::new());
            for _ in 0..below(n + 3) {
                let (a, b) = (below(n), below(n));
                units
                    .relate(a.to_string(), b.to_string(), value[a] / value[b])
                    .unwrap();
                equations.push(vec![a.to_string(), b.to_string()]);
                values.push(value[a] / value[b]);
            }
            if equations.is_empty() {
                continue;
            }
            let queries: Vec<Vec<String>> = (0..n * n)
                .map(|i| vec![(i / n).to_string(), (i % n).to_string()])
                .collect();
            let ours: Vec<f64> = queries
                .iter()
                .map(|q| units.ratio(q[0].as_str(), q[1].as_str()).unwrap_or(-1.0))
                .collect();
            for (i, &answer) in ours.iter().enumerate() {
                assert!(answer == -1.0 || near(answer, value[i / n] / value[i % n]));
            }
            for (name, solve) in leetcode_0399_evaluate_division::SOLUTIONS {
                let theirs = solve(equations.clone(), values.clone(), queries.clone());
                assert!(ours.iter().zip(theirs).all(|(&a, b)| near(a, b)), "{name}");
            }
        }
    }
}
