//! LeetCode 471: Encode String with Shortest Length.
//! https://leetcode.com/problems/encode-string-with-shortest-length/
//!
//! Tekst od malih slova zapiši što kraće, uz pravilo da `k[zapis]` znači
//! k puta zaredom ono što zapis u zagradi daje. Zagrade smeju da budu
//! ugnježđene. Tekst ima od 1 do 150 slova, a više najkraćih zapisa je
//! ravnopravno.

pub mod all_splits;
pub mod divisors;
pub mod doubled;
pub mod first_piece;

pub type Solution = fn(String) -> String;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("all_splits", all_splits::encode),
    ("divisors", divisors::encode),
    ("doubled", doubled::encode),
    ("first_piece", first_piece::encode),
];

/// Tekst iz zapisa; `None` kad zapis nije ispravan. Za testove i merenje.
pub fn decode(code: &str) -> Option<String> {
    let mut open: Vec<(usize, String)> = Vec::new();
    let (mut text, mut count) = (String::new(), String::new());
    for c in code.chars() {
        match c {
            '0'..='9' => count.push(c),
            '[' => {
                let times = count.parse().ok().filter(|&k| k > 0)?;
                open.push((times, std::mem::take(&mut text)));
                count.clear();
            }
            _ if !count.is_empty() => return None,
            ']' if text.is_empty() => return None,
            ']' => {
                let (times, before) = open.pop()?;
                text = before + &text.repeat(times);
            }
            'a'..='z' => text.push(c),
            _ => return None,
        }
    }
    (open.is_empty() && count.is_empty()).then_some(text)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Zapis svakog rešenja vraća početni tekst i ima istu dužinu.
    fn check_with(solutions: &[(&str, Solution)], s: &str) -> usize {
        let codes: Vec<String> = solutions.iter().map(|(_, f)| f(s.to_string())).collect();
        for ((name, _), code) in solutions.iter().zip(&codes) {
            assert_eq!(decode(code).as_deref(), Some(s), "{name}: {s} -> {code}");
            assert_eq!(code.len(), codes[0].len(), "{name}: {s} -> {codes:?}");
        }
        codes[0].len()
    }

    fn check(s: &str, expected: &str) {
        assert_eq!(decode(expected).as_deref(), Some(s));
        // Rekurzija bez pamćenja stiže samo do desetak slova.
        let from = usize::from(s.len() > 9);
        assert_eq!(check_with(&SOLUTIONS[from..], s), expected.len(), "{s}");
    }

    #[test]
    fn leetcode_examples() {
        check("aaa", "aaa");
        check("aaaaa", "5[a]");
        check("aaaaaaaaaa", "10[a]");
        check("aabcaabcd", "2[aabc]d");
        check("abbbabbbcabbbabbbc", "2[2[abbb]c]");
    }

    #[test]
    fn small_cases() {
        check("a", "a");
        check("aaaa", "aaaa");
        check("abab", "abab");
        check("ababab", "3[ab]");
        check("abcabc", "abcabc");
        check("abcdabcd", "2[abcd]");
        check("abcdefgh", "abcdefgh");
    }

    /// Ponavljanje počinje usred teksta, pa sam ceo tekst nije dovoljan.
    #[test]
    fn repeat_inside() {
        check("xaaaaay", "x5[a]y");
        check("aaaaabbbbb", "5[a]5[b]");
        check("abcababababab", "abc5[ab]");
    }

    /// Kraće je od oba načina da se bira samo jedno: ceo ili podela.
    #[test]
    fn nested() {
        let unit = format!("{}b", "a".repeat(9));
        check(&unit.repeat(3), "3[9[a]b]");
        let twice = format!("{}c", unit.repeat(3));
        check(&twice.repeat(4), "4[3[9[a]b]c]");
    }

    /// Najveća dužina, i brojevi od dve i tri cifre.
    #[test]
    fn largest() {
        check(&"a".repeat(99), "99[a]");
        check(&"a".repeat(100), "100[a]");
        check(&"a".repeat(150), "150[a]");
        check(&"ab".repeat(75), "75[ab]");
        let plain: String = ('a'..='z').cycle().take(149).collect();
        assert_eq!(check_with(&SOLUTIONS[1..], &plain), 149 - 104 + 3);
        check(&format!("{}z", "a".repeat(149)), "149[a]z");
    }

    fn random(seed: u64) -> impl FnMut(usize) -> usize {
        let mut state = seed;
        move |limit| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) as usize % limit
        }
    }

    /// Svi tekstovi od dva slova do devet mesta, protiv svih podela.
    #[test]
    fn every_short_text() {
        for n in 1..=9 {
            for bits in 0..1_u32 << (n - 1) {
                let s: String = (0..n)
                    .map(|i| if bits >> i & 1 == 1 { 'b' } else { 'a' })
                    .collect();
                check_with(&SOLUTIONS, &s);
            }
        }
    }

    /// Tekst sastavljen od ugnježđenih ponavljanja, do 150 slova.
    fn layered(below: &mut impl FnMut(usize) -> usize) -> String {
        let mut s = String::new();
        for _ in 0..1 + below(5) {
            for _ in 0..below(4) {
                s.push((b'a' + below(3) as u8) as char);
            }
            s = s.repeat(1 + below(4));
            s.truncate(140);
        }
        // Rez na slučajnom mestu: jedinica tada počinje usred ponavljanja.
        let from = below(s.len() / 3 + 1);
        format!("{}{}", &s[from..], ["", "a", "bc"][below(3)])
    }

    #[test]
    fn random_long_texts() {
        let mut below = random(0x2545_F491_4F6C_DD1D);
        for _ in 0..100 {
            let s = layered(&mut below);
            if !s.is_empty() {
                check_with(&SOLUTIONS[1..], &s);
            }
        }
    }

    /// Da li bi sama najmanja jedinica bila dovoljna? Na svim tekstovima
    /// od dva slova do 14 mesta, i na slojevitim, jeste. To je proba, a ne
    /// dokaz, pa rešenja ipak gledaju i njene umnoške.
    #[test]
    fn least_unit_was_enough_everywhere() {
        fn length(s: &str) -> usize {
            let n = s.len();
            let mut best = vec![vec![0; n + 1]; n + 1];
            for len in 1..=n {
                for from in 0..=n - len {
                    let (to, part) = (from + len, &s[from..from + len]);
                    let cuts = (from + 1..to).map(|cut| best[from][cut] + best[cut][to]);
                    let mut least = cuts.min().unwrap_or(1);
                    let unit = (1..=len / 2)
                        .find(|u| len.is_multiple_of(*u) && part[*u..] == part[..len - u]);
                    if let Some(u) = unit {
                        least = least.min((len / u).to_string().len() + 2 + best[from][from + u]);
                    }
                    best[from][to] = least;
                }
            }
            best[0][n]
        }
        for n in 1..=14 {
            for bits in 0..1_u32 << (n - 1) {
                let s: String = (0..n)
                    .map(|i| if bits >> i & 1 == 1 { 'b' } else { 'a' })
                    .collect();
                assert_eq!(length(&s), first_piece::encode(s.clone()).len(), "{s}");
            }
        }
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        for _ in 0..400 {
            let s = layered(&mut below);
            assert_eq!(length(&s), first_piece::encode(s.clone()).len(), "{s}");
        }
    }
}
