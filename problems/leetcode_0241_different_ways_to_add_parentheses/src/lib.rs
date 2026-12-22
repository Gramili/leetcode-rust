//! LeetCode 241: Different Ways to Add Parentheses.
//! https://leetcode.com/problems/different-ways-to-add-parentheses/
//!
//! Izraz sa brojevima i znacima `+`, `-` i `*`: vrati vrednosti za sve
//! načine da se postave zagrade, bilo kojim redom. Izraz ima do 20 znakova,
//! a brojevi su od 0 do 99.

pub mod ranges;
pub mod shift_reduce;
pub mod split_recursion;
pub mod value_counts;

pub type Solution = fn(String) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("split_recursion", split_recursion::diff_ways_to_compute),
    ("shift_reduce", shift_reduce::diff_ways_to_compute),
    ("ranges", ranges::diff_ways_to_compute),
    ("value_counts", value_counts::diff_ways_to_compute),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Redosled nije bitan, a broj ponavljanja jeste.
    fn sorted(mut values: Vec<i32>) -> Vec<i32> {
        values.sort_unstable();
        values
    }

    fn check(expression: &str, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            let got = sorted(solve(expression.to_string()));
            assert_eq!(got, sorted(expected.to_vec()), "{name}: {expression}");
        }
    }

    /// Uzor koji ne deli izraz: u svakom koraku izračuna bilo koji znak, u
    /// i128, i pamti same zagrade, da bi isti raspored brojao samo jednom.
    /// `None` znači da neki odgovor ne staje u i32.
    fn expected(expression: &str) -> Option<Vec<i32>> {
        fn reduce(parts: &[(String, i128)], signs: &[u8], out: &mut Vec<(String, i128)>) {
            if signs.is_empty() {
                out.push(parts[0].clone());
            }
            for (i, &sign) in signs.iter().enumerate() {
                let ((ta, a), (tb, b)) = (&parts[i], &parts[i + 1]);
                let value = match sign {
                    b'+' => a + b,
                    b'-' => a - b,
                    _ => a * b,
                };
                let (mut parts, mut signs) = (parts.to_vec(), signs.to_vec());
                parts[i] = (format!("({ta}{}{tb})", char::from(sign)), value);
                parts.remove(i + 1);
                signs.remove(i);
                reduce(&parts, &signs, out);
            }
        }
        let signs: Vec<u8> = expression.bytes().filter(|b| !b.is_ascii_digit()).collect();
        let parts: Vec<_> = expression
            .split(['+', '-', '*'])
            .map(|n| (n.to_string(), n.parse().unwrap()))
            .collect();
        let mut out = Vec::new();
        reduce(&parts, &signs, &mut out);
        out.sort();
        out.dedup();
        out.into_iter()
            .map(|(_, v)| i32::try_from(v).ok())
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("2-1-1", &[0, 2]);
        check("2*3-4*5", &[-34, -14, -10, -10, 10]);
    }

    #[test]
    fn borders() {
        check("0", &[0]);
        check("99", &[99]);
        check("11", &[11]);
        check("0-99", &[-99]);
        check("7*0", &[0]);
        check("1+1+1+1", &[4; 5]);
    }

    /// Odgovor staje u i32, a međurezultat 99^5 ne staje.
    #[test]
    fn intermediate_overflow() {
        let all = expected("0*99*99*99*99*99").unwrap();
        assert_eq!(all, [0; 42]);
        check("0*99*99*99*99*99", &all);
    }

    #[test]
    fn random() {
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        let mut below = |limit: u64| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (state >> 20) % limit
        };
        let mut tried = 0;
        while tried < 1_500 {
            let top = [2, 10, 100][below(3) as usize];
            let mut text = below(top).to_string();
            for _ in 0..below(6) {
                text.push(['+', '-', '*'][below(3) as usize]);
                text += &below(top).to_string();
            }
            if text.len() <= 20
                && let Some(all) = expected(&text)
            {
                check(&text, &all);
                tried += 1;
            }
        }
    }

    /// Deset brojeva je najviše što staje u 20 znakova: 4862 načina.
    #[test]
    fn longest() {
        for text in [
            "1+1+1+1+1+1+1+1+1+1",
            "9-8*7-6+5*4-3*2-1+10",
            "2*3-4*5-6*7-8*9-1*2",
        ] {
            let first = sorted(split_recursion::diff_ways_to_compute(text.to_string()));
            assert_eq!(first.len(), 4862);
            check(text, &first);
        }
        check("1+1+1+1+1+1+1+1+1+1", &[10; 4862]);
    }
}
