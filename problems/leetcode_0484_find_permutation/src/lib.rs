//! LeetCode 484: Find Permutation.
//! https://leetcode.com/problems/find-permutation/
//!
//! Tekst od slova I i D kaže da li naredni broj raste ili pada. Vrati
//! rečnički najmanji redosled brojeva od 1 do n koji mu odgovara, gde je n
//! za jedan veće od dužine teksta. Tekst ima od 1 do 10^5 slova.

pub mod all_orders;
pub mod reverse_runs;
pub mod stack;
pub mod two_passes;

pub type Solution = fn(String) -> Vec<i32>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("all_orders", all_orders::find_permutation),
    ("stack", stack::find_permutation),
    ("reverse_runs", reverse_runs::find_permutation),
    ("two_passes", two_passes::find_permutation),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(s: &str, expected: &[i32]) {
        for (name, solve) in SOLUTIONS {
            // Proba redosleda za duže tekstove traje predugo.
            if name == "all_orders" && s.len() > 7 {
                continue;
            }
            assert_eq!(solve(s.to_string()), expected, "{name}: {s:.40}");
        }
    }

    /// Najmanji po definiciji: na svako mesto redom najmanji slobodan broj
    /// iza kog ostaje dovoljno manjih za sva slova D koja slede.
    fn greedy(s: &str) -> Vec<i32> {
        let signs = s.as_bytes();
        let mut free: Vec<i32> = (1..=signs.len() as i32 + 1).collect();
        (0..=signs.len())
            .map(|i| free.remove(signs[i..].iter().take_while(|&&c| c == b'D').count()))
            .collect()
    }

    fn text(bits: usize, len: usize) -> String {
        (0..len)
            .map(|i| if bits >> i & 1 == 1 { 'D' } else { 'I' })
            .collect()
    }

    #[test]
    fn leetcode_examples() {
        check("I", &[1, 2]);
        check("DI", &[2, 1, 3]);
    }

    #[test]
    fn borders_of_a_run() {
        check("D", &[2, 1]);
        check("DDD", &[4, 3, 2, 1]);
        check("III", &[1, 2, 3, 4]);
        check("IDDI", &[1, 4, 3, 2, 5]);
        check("DDIIDI", &[3, 2, 1, 4, 6, 5, 7]);
        // Dve deonice razdvojene jednim I nemaju zajednički broj.
        check("DID", &[2, 1, 4, 3]);
    }

    /// Svi tekstovi do osam slova. Do sedam ih rešava i proba redosleda,
    /// koja je najmanja po samoj definiciji.
    #[test]
    fn every_short_text() {
        for len in 1..=8 {
            for bits in 0..1 << len {
                let s = text(bits, len);
                check(&s, &greedy(&s));
            }
        }
    }

    #[test]
    fn random_longer_texts() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        for _ in 0..3_000 {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            let s = text((state >> 8) as usize, 9 + (state % 40) as usize);
            check(&s, &greedy(&s));
        }
    }

    #[test]
    fn largest_input() {
        let n = 100_000;
        let up: Vec<i32> = (1..=n + 1).collect();
        let down: Vec<i32> = up.iter().rev().copied().collect();
        check(&"I".repeat(n as usize), &up);
        check(&"D".repeat(n as usize), &down);
        // DIDI…: parovi 2 1, 4 3, …, i poslednji broj sam.
        let pairs: Vec<i32> = up.chunks(2).flat_map(|p| p.iter().rev().copied()).collect();
        check(&"DI".repeat(n as usize / 2), &pairs);
    }
}
