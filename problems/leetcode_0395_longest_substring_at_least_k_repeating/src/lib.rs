//! LeetCode 395: Longest Substring with At Least K Repeating Characters.
//! https://leetcode.com/problems/longest-substring-with-at-least-k-repeating-characters/
//!
//! Vrati dužinu najduže podniske u kojoj se svako slovo koje se u njoj
//! uopšte javlja, javlja bar `k` puta. Tekst ima od 1 do 10⁴ malih
//! engleskih slova, a `k` je od 1 do 10⁵. Kad takve nema, odgovor je 0.

pub mod brute_force;
pub mod split;
pub mod window_per_count;

pub type Solution = fn(String, i32) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("brute_force", brute_force::longest_substring),
    ("split", split::longest_substring),
    ("window_per_count", window_per_count::longest_substring),
];

/// Tekst koji `split` seče po jednu vrstu slova odjednom, a svaki put ostane
/// skoro ceo: `aaa…a b c b d c e d …`, uz `k` = 2. U celom tekstu je retko
/// samo poslednje slovo; kad se tu preseče, retko postaje pretposlednje.
pub fn ladder(n: usize, kinds: u8) -> String {
    let mut tail = Vec::new();
    for letter in 1..kinds {
        tail.push(b'a' + letter);
        if letter > 1 {
            tail.push(b'a' + letter - 1);
        }
    }
    let mut text = vec![b'a'; n - tail.len()];
    text.extend(tail);
    String::from_utf8(text).expect("samo mala slova")
}

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, k: i32, expected: i32) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), k);
            assert_eq!(got, expected, "{name}: {s:.40?}, k = {k}");
        }
    }

    /// Po definiciji: svaka podniska, uređena, u grupama istih slova.
    fn by_definition(s: &[u8], k: usize) -> i32 {
        let mut best = 0;
        for from in 0..s.len() {
            for to in from + 1..=s.len() {
                let mut part = s[from..to].to_vec();
                part.sort_unstable();
                if part.chunk_by(|a, b| a == b).all(|same| same.len() >= k) {
                    best = best.max(to - from);
                }
            }
        }
        best as i32
    }

    #[test]
    fn leetcode_examples() {
        check("aaabb", 3, 3);
        check("ababbc", 2, 5);
    }

    #[test]
    fn borders() {
        check("a", 1, 1);
        check("a", 2, 0);
        check("abc", 1, 3);
        check("abc", 2, 0);
        check("aaa", 3, 3);
        check("aaa", 4, 0);
        check("aabb", 100_000, 0);
    }

    /// Slova ima dovoljno u celom tekstu, ali ne i u komadu posle sečenja.
    #[test]
    fn enough_only_in_the_whole() {
        check("aabcabb", 3, 0);
        check("bbaaacbd", 3, 3);
        check("abacabadabacaba", 4, 0);
        check("weitong", 2, 0);
    }

    /// Neispravan deo se produžavanjem popravi, pa opet pokvari.
    #[test]
    fn validity_comes_and_goes() {
        check("aabbc", 2, 4);
        check("abab", 2, 4);
        check("abcabcd", 2, 6);
    }

    struct Random(u64);
    impl Random {
        fn below(&mut self, limit: u64) -> u64 {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 11) % limit
        }
        /// Slova nejednake učestalosti: neka su česta, a neka retka.
        fn text(&mut self, n: usize, kinds: u64) -> String {
            (0..n)
                .map(|_| {
                    let top = 1 + self.below(kinds);
                    char::from(b'a' + self.below(top) as u8)
                })
                .collect()
        }
    }

    #[test]
    fn random_against_definition() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..6_000 {
            let s = random.text(1 + round % 28, 1 + random.0 % 7);
            let k = 1 + random.below(6) as usize;
            check(&s, k as i32, by_definition(s.as_bytes(), k));
        }
    }

    /// Najveće ograničenje, 10⁴ slova, i sva tri rešenja.
    #[test]
    fn largest_inputs() {
        let n = 10_000;
        check(&"a".repeat(n), 10_000, 10_000);
        check(&"a".repeat(n), 10_001, 0);
        let round: String = (0..n).map(|i| char::from(b'a' + (i % 26) as u8)).collect();
        // 10.000 = 26 · 384 + 16: prvih 16 slova ima 385, ostala 384
        check(&round, 384, 10_000);
        check(&round, 385, 0);
        let mut random = Random(42);
        for (kinds, k) in [(26, 2), (26, 150), (26, 400)] {
            let s = random.text(n, kinds);
            let expected = brute_force::longest_substring(s.clone(), k);
            check(&s, k, expected);
        }
    }

    /// Lestvica stvarno spušta deljenje kroz svih 26 nivoa.
    #[test]
    fn ladder_reaches_full_depth() {
        fn depth(part: &[u8], k: usize) -> usize {
            if part.len() < k {
                return 0;
            }
            let count = |x: &u8| part.iter().filter(|y| *y == x).count();
            if part.iter().all(|x| count(x) >= k) {
                return 1;
            }
            let pieces = part.split(|x| count(x) < k);
            1 + pieces.map(|p| depth(p, k)).max().unwrap_or(0)
        }
        for kinds in 1..=26 {
            let s = ladder(100, kinds);
            assert_eq!(depth(s.as_bytes(), 2), usize::from(kinds));
        }
        let s = ladder(10_000, 26);
        // Rep ima 24 para i jedno prvo slovo, dakle 49 slova.
        check(&s, 2, 10_000 - 49);
    }
}
