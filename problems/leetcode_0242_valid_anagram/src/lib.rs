//! LeetCode 242: Valid Anagram.
//! https://leetcode.com/problems/valid-anagram/
//!
//! Da li se druga reč dobija premeštanjem slova prve. Reči imaju od 1 do
//! 5 * 10^4 malih engleskih slova. Dopuna: šta ako su dozvoljeni Unicode
//! znaci? Na to odgovara `hash_map`.

pub mod cross_out;
pub mod hash_map;
pub mod letter_counts;
pub mod sorting;

pub type Solution = fn(String, String) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("cross_out", cross_out::is_anagram),
    ("sorting", sorting::is_anagram),
    ("hash_map", hash_map::is_anagram),
    ("letter_counts", letter_counts::is_anagram),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, t: &str, expected: bool) {
        for (name, solve) in SOLUTIONS {
            let got = solve(s.to_string(), t.to_string());
            assert_eq!(got, expected, "{name}: {s} {t}");
        }
    }

    /// Uzor: svako slovo prebrojano posebno, u obe reči.
    fn expected(s: &str, t: &str) -> bool {
        ('a'..='z').all(|c| s.matches(c).count() == t.matches(c).count())
    }

    #[test]
    fn leetcode_examples() {
        check("anagram", "nagaram", true);
        check("rat", "car", false);
    }

    #[test]
    fn borders() {
        check("a", "a", true);
        check("a", "b", false);
        check("a", "aa", false);
        check("ab", "a", false);
        check("az", "za", true);
    }

    /// Reči koje prevare skup slova, zbir kodova i XOR.
    #[test]
    fn tempting_shortcuts() {
        check("aab", "abb", false);
        check("ad", "bc", false);
        check("aa", "bb", false);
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
        let mut found = [0; 2];
        for _ in 0..30_000 {
            let (n, letters) = (1 + below(9), 1 + below(26));
            let mut word = || -> Vec<u8> { (0..n).map(|_| b'a' + below(letters) as u8).collect() };
            let (s, mut t) = (word(), word());
            if below(2) == 0 {
                t.clone_from(&s);
                for i in (1..n).rev() {
                    t.swap(i, below(i + 1));
                }
                if below(2) == 0 {
                    t[below(n)] = b'a' + below(letters) as u8;
                }
            }
            let (s, t) = (String::from_utf8(s).unwrap(), String::from_utf8(t).unwrap());
            let answer = expected(&s, &t);
            found[usize::from(answer)] += 1;
            check(&s, &t, answer);
        }
        assert!(found[0] > 5_000 && found[1] > 5_000, "{found:?}");
    }

    #[test]
    fn longest() {
        let n = 50_000;
        let s: String = (0..n).map(|i| if i < n / 2 { 'a' } else { 'b' }).collect();
        let t: String = s.chars().rev().collect();
        check(&s, &t, true);
        // gruba sila je ovde spora, pa je u ostalim slučajevima izostavljena
        for (name, solve) in &SOLUTIONS[1..] {
            let other = format!("{}c", &t[1..]);
            assert!(!solve(s.clone(), other), "{name}");
            assert!(solve("z".repeat(n), "z".repeat(n)), "{name}");
        }
    }

    /// Dopuna iz zadatka: mapa broji znakove, a ne bajtove.
    #[test]
    fn unicode() {
        let same = |s: &str, t: &str| hash_map::is_anagram(s.to_string(), t.to_string());
        assert!(same("šešir", "riše\u{161}"));
        assert!(same("日本", "本日"));
        assert!(!same("čas", "sac"));
        // iste dužine u bajtovima, a različitog broja znakova
        assert!(!same("éa", "abc"));
        assert!(!same("abc", "éa"));

        // isti bajtovi, drugačije upareni u znakove
        let bytes = |w: &str| {
            let mut b = w.as_bytes().to_vec();
            b.sort_unstable();
            b
        };
        assert_eq!(bytes("čš"), bytes("ġō"));
        assert!(!same("čš", "ġō"));
        assert!(sorting::is_anagram("čš".into(), "ġō".into()));

        // isto slovo zapisano na dva načina ostaje različito
        assert!(!same("\u{161}", "s\u{30C}"));
        // spojena oznaka se odvoji od svog slova: š + a i s + ǎ
        assert!(same("s\u{30C}a", "sa\u{30C}"));
    }
}
