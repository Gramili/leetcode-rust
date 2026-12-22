//! LeetCode 277: Find the Celebrity (premium).
//! https://leetcode.com/problems/find-the-celebrity/
//!
//! Na zabavi je n osoba, od 0 do n − 1. Slavna je ona koju znaju svi
//! ostali, a ona ne zna nikoga. Jedino dozvoljeno pitanje je `knows(a, b)`:
//! da li a zna b. Vrati broj slavne osobe, ili -1 ako je nema. Od 2 do 100
//! osoba; dodatno pitanje traži najviše 3n poziva.
//!
//! Na LeetCode-u `knows` daje sam sajt; ovde stiže kao zatvorenje, a
//! odgovore zna `Party`, koja i broji pozive.

pub mod brute_force;
pub mod eliminate_then_verify;
pub mod score_table;
pub mod tournament;

use std::cell::Cell;
use std::hint::spin_loop;

/// Zabava: ko koga zna, i koliko je pitanja postavljeno.
pub struct Party {
    n: usize,
    /// Red a, kolona b: da li a zna b.
    table: Vec<bool>,
    calls: Cell<usize>,
    /// Koliko praznih koraka traje jedno pitanje; 0 je običan niz.
    pub work: u32,
}

impl Party {
    pub fn new(n: usize, mut knows: impl FnMut(usize, usize) -> bool) -> Self {
        let table = (0..n * n)
            .map(|i| i / n == i % n || knows(i / n, i % n))
            .collect();
        Party {
            n,
            table,
            calls: Cell::new(0),
            work: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.n
    }

    pub fn is_empty(&self) -> bool {
        self.n == 0
    }

    pub fn knows(&self, a: i32, b: i32) -> bool {
        self.calls.set(self.calls.get() + 1);
        for _ in 0..self.work {
            spin_loop();
        }
        self.table[a as usize * self.n + b as usize]
    }

    /// Koliko je pitanja bilo od prošlog čitanja.
    pub fn take_calls(&self) -> usize {
        self.calls.take()
    }
}

pub type Runner = fn(&Party) -> i32;

/// Isti omotač za svako rešenje: pitanje zabavi postaje zatvorenje.
macro_rules! runner {
    ($module:ident) => {
        |party: &Party| $module::find_celebrity(party.len() as i32, |a, b| party.knows(a, b))
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("brute_force", runner!(brute_force)),
    ("score_table", runner!(score_table)),
    ("eliminate_then_verify", runner!(eliminate_then_verify)),
    ("tournament", runner!(tournament)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Najviše poziva koje rešenje sme da napravi.
    fn limit(name: &str, n: usize) -> usize {
        match name {
            "brute_force" => 2 * n * (n - 1),
            "score_table" => n * (n - 1),
            "eliminate_then_verify" => 3 * (n - 1),
            _ => 3 * (n - 1) - n.ilog2() as usize,
        }
    }

    fn check(party: &Party, expected: i32) {
        for (name, solve) in SOLUTIONS {
            party.take_calls();
            assert_eq!(solve(party), expected, "{name}: {:?}", party.table);
            let calls = party.take_calls();
            assert!(calls <= limit(name, party.n), "{name}: {calls} poziva");
        }
    }

    fn from_rows(rows: &[&[u8]]) -> Party {
        Party::new(rows.len(), |a, b| rows[a][b] == 1)
    }

    /// Po definiciji, pravo iz tabele.
    fn by_definition(party: &Party) -> i32 {
        let n = party.n;
        let famous = |c: usize| {
            (0..n).all(|x| x == c || (party.table[x * n + c] && !party.table[c * n + x]))
        };
        (0..n).find(|&c| famous(c)).map_or(-1, |c| c as i32)
    }

    #[test]
    fn leetcode_examples() {
        check(&from_rows(&[&[1, 1, 0], &[0, 1, 0], &[1, 1, 1]]), 1);
        check(&from_rows(&[&[1, 0, 1], &[1, 1, 0], &[0, 1, 1]]), -1);
    }

    #[test]
    fn two_people() {
        check(&from_rows(&[&[1, 1], &[0, 1]]), 1);
        check(&from_rows(&[&[1, 0], &[1, 1]]), 0);
        check(&from_rows(&[&[1, 1], &[1, 1]]), -1);
        check(&from_rows(&[&[1, 0], &[0, 1]]), -1);
    }

    #[test]
    fn strangers_and_friends() {
        for n in 2..40 {
            check(&Party::new(n, |_, _| false), -1);
            check(&Party::new(n, |_, _| true), -1);
        }
    }

    /// Kandidat preživi izbacivanje, a obori ga tek provera.
    #[test]
    fn almost_famous() {
        for n in 3..30 {
            for c in 0..n {
                for other in (0..n).filter(|&x| x != c) {
                    // neko ga ne zna
                    check(&Party::new(n, |a, b| b == c && a != other), -1);
                    // on zna nekoga
                    check(&Party::new(n, |a, b| b == c || (a == c && b == other)), -1);
                }
            }
        }
    }

    /// Svaka tabela za 2, 3 i 4 osobe.
    #[test]
    fn every_small_party() {
        for n in 2..=4_usize {
            for bits in 0..1_u32 << (n * n) {
                // dijagonala se ne pita, pa je dovoljan jedan njen oblik
                if (0..n).all(|i| bits >> (i * n + i) & 1 == 1) {
                    let party = Party::new(n, |a, b| bits >> (a * n + b) & 1 == 1);
                    check(&party, by_definition(&party));
                }
            }
        }
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for round in 0..3_000 {
            let n = 2 + below(if round % 100 == 0 { 99 } else { 20 });
            // u dve trećine slučajeva slavna osoba postoji
            let famous = below(n + n / 2);
            let density = 1 + below(9);
            let party = Party::new(n, |a, b| {
                b == famous || (a != famous && below(10) < density)
            });
            check(&party, by_definition(&party));
        }
    }

    /// Najgori brojevi poziva, tačno: oni stoje na stranici.
    #[test]
    fn exact_worst_calls() {
        let calls = |name: &str, party: &Party| {
            let (_, solve) = SOLUTIONS.into_iter().find(|s| s.0 == name).unwrap();
            party.take_calls();
            solve(party);
            party.take_calls()
        };
        for n in 2..=100_usize {
            // svako zna sve posle sebe; slavna je poslednja osoba
            let chain = Party::new(n, |a, b| a < b);
            assert_eq!(calls("brute_force", &chain), n * n - 1);
            assert_eq!(calls("score_table", &chain), n * (n - 1));
            assert_eq!(calls("eliminate_then_verify", &chain), 3 * (n - 1));

            // turnir: najgore mesto slavne osobe dostiže granicu, i nijedno
            // je ne prelazi
            let worst = (0..n)
                .map(|c| calls("tournament", &Party::new(n, |a, b| b == c && a != c)))
                .max();
            assert_eq!(worst, Some(limit("tournament", n)));

            // slavna je prva: izbacivanje je već sve pitalo u jednom smeru
            let first = Party::new(n, |_, b| b == 0);
            assert_eq!(calls("eliminate_then_verify", &first), 2 * (n - 1));
        }
    }
}
