//! LeetCode 358: Rearrange String k Distance Apart.
//! https://leetcode.com/problems/rearrange-string-k-distance-apart/
//!
//! Premesti slova teksta tako da između dva ista bude razmak bar k, dakle
//! da se njihova mesta razlikuju bar za k. Ako ne može, vrati prazan tekst.
//! Do 3 * 10^5 malih engleskih slova, a k je od 0 do dužine teksta.

pub mod best_letter;
pub mod blocks;
pub mod heap_queue;

pub type Solution = fn(String, i32) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("best_letter", best_letter::rearrange_string),
    ("heap_queue", heap_queue::rearrange_string),
    ("blocks", blocks::rearrange_string),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn sorted(s: &str) -> Vec<u8> {
        let mut bytes = s.as_bytes().to_vec();
        bytes.sort_unstable();
        bytes
    }

    /// Ispravnih odgovora ima više, pa se proverava osobina, a ne tekst.
    fn check(s: &str, k: i32, possible: bool) {
        for (name, solve) in SOLUTIONS {
            let answer = solve(s.to_string(), k);
            if !possible {
                assert_eq!(answer, "", "{name}: {s:?}, k = {k}");
                continue;
            }
            assert_eq!(sorted(&answer), sorted(s), "{name}: {s:?}, k = {k}");
            let mut last = [None; 26];
            for (i, b) in answer.bytes().enumerate() {
                let before = last[(b - b'a') as usize].replace(i);
                assert!(
                    before.is_none_or(|j| i - j >= k as usize),
                    "{name}: {s:?}, k = {k}, a vraća {answer:?}"
                );
            }
        }
    }

    /// Uzor: isproba svaki redosled, mesto po mesto.
    fn possible(left: &mut [usize], placed: &mut Vec<usize>, k: usize) -> bool {
        if left.iter().all(|&x| x == 0) {
            return true;
        }
        let from = (placed.len() + 1).saturating_sub(k);
        for c in 0..left.len() {
            if left[c] == 0 || placed[from.min(placed.len())..].contains(&c) {
                continue;
            }
            left[c] -= 1;
            placed.push(c);
            let found = possible(left, placed, k);
            placed.pop();
            left[c] += 1;
            if found {
                return true;
            }
        }
        false
    }

    #[test]
    fn leetcode_examples() {
        check("aabbcc", 3, true);
        check("aaabc", 3, false);
        check("aaadbbcc", 2, true);
    }

    #[test]
    fn small_k_and_borders() {
        for k in 0..=1 {
            check("aaaa", k, true);
            check("abacabaaaa", k, true);
        }
        check("a", 0, true);
        check("a", 1, true);
        check("aa", 2, false);
        check("abc", 3, true);
        check("abca", 3, true);
        check("abca", 4, false);
        check("aab", 2, true);
    }

    /// Svaki raspored brojeva pojavljivanja do deset slova i svako k.
    #[test]
    fn all_small() {
        fn walk(left: usize, most: usize, counts: &mut Vec<usize>, tried: &mut usize) {
            if !counts.is_empty() {
                let n: usize = counts.iter().sum();
                // isto slovo je najčešće, a u tekstu je na kraju
                let s: String = (b'a'..=b'z')
                    .zip(counts.iter().rev())
                    .flat_map(|(c, &times)| std::iter::repeat_n(c as char, times))
                    .collect();
                for k in 0..=n {
                    let ok = possible(&mut counts.clone(), &mut Vec::new(), k);
                    check(&s, k as i32, ok);
                    *tried += 1;
                }
            }
            for times in 1..=left.min(most) {
                counts.push(times);
                walk(left - times, times, counts, tried);
                counts.pop();
            }
        }
        let mut tried = 0;
        walk(10, 10, &mut Vec::new(), &mut tried);
        assert!(tried > 1_000);
    }

    /// Uslov sa stranice, na dužim tekstovima; k oko granice.
    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        };
        for _ in 0..20_000 {
            let (n, kinds) = (1 + below(60), 1 + below(26));
            let s: String = (0..n)
                .map(|_| (b'a' + below(kinds).min(below(kinds)) as u8) as char)
                .collect();
            let mut count = [0; 26];
            s.bytes().for_each(|b| count[(b - b'a') as usize] += 1);
            let most = *count.iter().max().unwrap();
            let tops = count.iter().filter(|&&c| c == most).count();
            let limit = if most == 1 {
                n
            } else {
                (n - tops) / (most - 1)
            };
            for k in [limit.saturating_sub(1), limit, limit + 1, below(n + 1)] {
                if k <= n {
                    check(&s, k as i32, k <= limit || k == 0);
                }
            }
        }
    }

    #[test]
    fn longest() {
        let n = 300_000;
        check(&"a".repeat(n), 1, true);
        check(&"a".repeat(n), n as i32, false);
        let alphabet: String = ('a'..='z').cycle().take(n).collect();
        check(&alphabet, 26, true);
        check(&alphabet, 27, false);
        check(&("a".repeat(n / 2) + &"b".repeat(n / 2)), 2, true);
    }
}
