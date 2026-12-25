//! LeetCode 332: Reconstruct Itinerary.
//! https://leetcode.com/problems/reconstruct-itinerary/
//!
//! Od karata (polazak, dolazak) sastavi put koji kreće sa JFK i svaku kartu
//! troši tačno jednom. Ako ih ima više, vrati onaj koji je prvi po abecedi.
//! Karata je od 1 do 300, oznake imaju tri velika slova, a put postoji.

pub mod backtracking;
pub mod hierholzer;
pub mod look_ahead;

pub type Solution = fn(Vec<Vec<String>>) -> Vec<String>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("backtracking", backtracking::find_itinerary),
    ("look_ahead", look_ahead::find_itinerary),
    ("hierholzer", hierholzer::find_itinerary),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn tickets(pairs: &[(&str, &str)]) -> Vec<Vec<String>> {
        pairs
            .iter()
            .map(|(a, b)| vec![a.to_string(), b.to_string()])
            .collect()
    }

    /// Karte se pišu kao „JFK-MUC MUC-LHR“, a put kao „JFK MUC LHR“.
    fn check(text: &str, expected: &str) {
        let pairs: Vec<(&str, &str)> = text
            .split_whitespace()
            .map(|t| t.split_once('-').unwrap())
            .collect();
        let expected: Vec<&str> = expected.split_whitespace().collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tickets(&pairs)), expected, "{name}: {text}");
        }
    }

    /// Uzor: svi redosledi karata koji se nadovezuju, pa najmanji od njih.
    fn smallest(pairs: &[(&str, &str)]) -> Vec<String> {
        fn all(
            pairs: &[(&str, &str)],
            used: u32,
            route: &mut Vec<String>,
            out: &mut Vec<Vec<String>>,
        ) {
            if used.count_ones() as usize == pairs.len() {
                out.push(route.clone());
            }
            for (i, (from, to)) in pairs.iter().enumerate() {
                if used >> i & 1 == 0 && route.last().unwrap() == from {
                    route.push(to.to_string());
                    all(pairs, used | 1 << i, route, out);
                    route.pop();
                }
            }
        }
        let mut out = Vec::new();
        all(pairs, 0, &mut vec!["JFK".to_string()], &mut out);
        out.into_iter().min().unwrap()
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % limit as u64) as usize
        }
    }

    fn code(i: usize) -> String {
        let letter = |k: usize| char::from(b'A' + (k % 26) as u8);
        [letter(i / 676), letter(i / 26), letter(i)]
            .iter()
            .collect()
    }

    /// Slučajan put od `n` letova preko `cities` aerodroma, izmešanih karata.
    fn trail(n: usize, cities: usize, random: &mut Random) -> Vec<(String, String)> {
        let mut names: Vec<String> = (1..cities).map(|i| code(i * 677 % 17_576)).collect();
        names.push("JFK".to_string());
        let mut at = cities - 1;
        let mut out = Vec::new();
        for _ in 0..n {
            let mut to = random.below(cities - 1);
            to += usize::from(to >= at);
            out.push((names[at].clone(), names[to].clone()));
            at = to;
        }
        for i in (1..n).rev() {
            out.swap(i, random.below(i + 1));
        }
        out
    }

    fn borrowed(pairs: &[(String, String)]) -> Vec<(&str, &str)> {
        pairs
            .iter()
            .map(|(a, b)| (a.as_str(), b.as_str()))
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("MUC-LHR JFK-MUC SFO-SJC LHR-SFO", "JFK MUC LHR SFO SJC");
        check(
            "JFK-SFO JFK-ATL SFO-ATL ATL-JFK ATL-SFO",
            "JFK ATL JFK SFO ATL SFO",
        );
    }

    #[test]
    fn small_and_tricky() {
        check("JFK-ANU", "JFK ANU");
        // najmanja karta vodi u ćorsokak
        check("JFK-KUL JFK-NRT NRT-JFK", "JFK NRT JFK KUL");
        // početni primer sa stranice
        check(
            "JFK-ATL ATL-BEG BEG-ATL ATL-CDG CDG-ATL JFK-SFO SFO-JFK",
            "JFK SFO JFK ATL BEG ATL CDG ATL",
        );
        // ista karta dvaput
        check("JFK-ATL ATL-JFK JFK-ATL ATL-JFK", "JFK ATL JFK ATL JFK");
        check(
            "JFK-AAA JFK-AAA AAA-JFK JFK-BBB BBB-JFK",
            "JFK AAA JFK BBB JFK AAA",
        );
        // krug koji se zakači tek na daljem mestu
        check(
            "JFK-BBB BBB-CCC CCC-DDD DDD-CCC CCC-BBB BBB-AAA",
            "JFK BBB CCC DDD CCC BBB AAA",
        );
    }

    #[test]
    fn random_against_all_routes() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..5_000 {
            let (n, cities) = (1 + random.below(9), 2 + random.below(4));
            let pairs = trail(n, cities, &mut random);
            let pairs = borrowed(&pairs);
            let expected = smallest(&pairs);
            for (name, solve) in SOLUTIONS {
                assert_eq!(solve(tickets(&pairs)), expected, "{name}: {pairs:?}");
            }
        }
    }

    /// Bez isprobavanja, koje na ovolikim ulazima može da ne stigne do kraja.
    #[test]
    fn largest() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for cities in [2, 3, 10, 60, 300] {
            for _ in 0..20 {
                let pairs = trail(300, cities, &mut random);
                let pairs = borrowed(&pairs);
                let route = hierholzer::find_itinerary(tickets(&pairs));
                assert_eq!(route, look_ahead::find_itinerary(tickets(&pairs)));
                // svaka karta tačno jednom
                let mut flown: Vec<_> = route.windows(2).map(|w| (&*w[0], &*w[1])).collect();
                let mut given = pairs.clone();
                flown.sort_unstable();
                given.sort_unstable();
                assert_eq!(flown, given);
                assert_eq!(route[0], "JFK");
            }
        }
    }

    /// 300 letova bez izbora: najdublja rekurzija kod isprobavanja.
    #[test]
    fn longest_chain() {
        let mut names = vec!["JFK".to_string()];
        names.extend((0..300).map(|i| code(i * 7)));
        let pairs: Vec<(&str, &str)> = names.windows(2).map(|w| (&*w[0], &*w[1])).collect();
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(tickets(&pairs)), names, "{name}");
        }
    }
}
