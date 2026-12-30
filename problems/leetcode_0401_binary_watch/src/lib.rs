//! LeetCode 401: Binary Watch.
//! https://leetcode.com/problems/binary-watch/
//!
//! Sat ima četiri lampice za sate (8, 4, 2, 1) i šest za minute (32 do 1).
//! Za zadat broj upaljenih lampica, od 0 do 10, vrati sva moguća vremena.
//! Sat se piše bez vodeće nule, a minuti sa dve cifre. Redosled je proizvoljan.

pub mod all_times;
pub mod choose_lamps;
pub mod exact_masks;

pub type Solution = fn(i32) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("all_times", all_times::read_binary_watch),
    ("choose_lamps", choose_lamps::read_binary_watch),
    ("exact_masks", exact_masks::read_binary_watch),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled je proizvoljan, pa se porede uređeni spiskovi.
    fn check(turned_on: i32, expected: &[String]) {
        let mut expected = expected.to_vec();
        expected.sort();
        for (name, solve) in SOLUTIONS {
            let mut times = solve(turned_on);
            times.sort();
            assert_eq!(times, expected, "{name}: {turned_on}");
        }
    }

    fn texts(times: &[&str]) -> Vec<String> {
        times.iter().map(|t| t.to_string()).collect()
    }

    /// Uzor bez brojanja bitova: lampice se skidaju od najveće vrednosti.
    fn lamps(mut value: u32) -> i32 {
        let mut lit = 0;
        for lamp in [32, 16, 8, 4, 2, 1] {
            if value >= lamp {
                value -= lamp;
                lit += 1;
            }
        }
        lit
    }

    #[test]
    fn leetcode_examples() {
        check(
            1,
            &texts(&[
                "0:01", "0:02", "0:04", "0:08", "0:16", "0:32", "1:00", "2:00", "4:00", "8:00",
            ]),
        );
        check(9, &[]);
    }

    /// Ulaza ima samo jedanaest, pa se proverava svaki.
    #[test]
    fn every_input() {
        let mut total = 0;
        for turned_on in 0..=10 {
            let mut expected = Vec::new();
            for time in 0..720 {
                let (hour, minute) = (time / 60, time % 60);
                if lamps(hour) + lamps(minute) == turned_on {
                    let zero = if minute < 10 { "0" } else { "" };
                    expected.push(format!("{hour}:{zero}{minute}"));
                }
            }
            total += expected.len();
            check(turned_on, &expected);
        }
        // svako vreme pripada tačno jednom broju lampica
        assert_eq!(total, 720);
    }

    #[test]
    fn borders() {
        check(0, &texts(&["0:00"]));
        // najviše tri lampice za sat i pet za minute
        check(
            8,
            &texts(&[
                "7:31", "7:47", "7:55", "7:59", "11:31", "11:47", "11:55", "11:59",
            ]),
        );
        check(10, &[]);
    }

    /// Brojevi koji se pominju u tekstu stranice.
    #[test]
    fn counts_on_the_page() {
        let counts = [1, 10, 44, 112, 181, 190, 126, 48, 8, 0, 0];
        for (turned_on, count) in (0..).zip(counts) {
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(turned_on).len(), count, "{name}: {turned_on}");
            }
        }
    }
}
