//! LeetCode 420: Strong Password Checker.
//! https://leetcode.com/problems/strong-password-checker/
//!
//! Koliko je najmanje poteza (ubaci, obriši ili zameni jedan znak) potrebno
//! da lozinka postane jaka: od 6 do 20 znakova, bar jedno malo slovo, veliko
//! slovo i cifra, i nigde tri ista znaka zaredom. Ulaz ima od 1 do 50
//! znakova: slova, cifre, tačku i uzvičnik. Rešenja rade i za prazan ulaz.

pub mod remainders;
pub mod run_heap;
pub mod state_search;

pub type Solution = fn(String) -> i32;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 3] = [
    ("state_search", state_search::strong_password_checker),
    ("run_heap", run_heap::strong_password_checker),
    ("remainders", remainders::strong_password_checker),
];

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{HashMap, VecDeque};

    struct Random(u64);

    impl Random {
        fn below(&mut self, limit: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            (self.0 >> 20) as usize % limit
        }

        /// Nizovi istog znaka, svaki dužine od 1 do `longest`.
        fn password(&mut self, n: usize, longest: usize, signs: &[u8]) -> String {
            let mut text = String::new();
            while text.len() < n {
                let sign = char::from(signs[self.below(signs.len())]);
                for _ in 0..(1 + self.below(longest)).min(n - text.len()) {
                    text.push(sign);
                }
            }
            text
        }
    }

    fn check(password: &str, expected: i32) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(
                solve(password.to_string()),
                expected,
                "{name}: {password:?}"
            );
        }
    }

    fn is_strong(text: &[u8]) -> bool {
        (6..=20).contains(&text.len())
            && text.iter().any(u8::is_ascii_lowercase)
            && text.iter().any(u8::is_ascii_uppercase)
            && text.iter().any(u8::is_ascii_digit)
            && !text.windows(3).any(|w| w[0] == w[1] && w[1] == w[2])
    }

    /// Uzor za sve dužine, bez ijednog zaključka iz rešenja: najmanja cena
    /// pretvaranja lozinke u bilo koju jaku, kao kod edit distance. Jaka se
    /// piše znak po znak, a pamte se njena dužina, vrste koje ima, poslednji
    /// znak i da li je ponovljen.
    ///
    /// Po tri znaka od svake vrste su dovoljna: ubačenom smetaju najviše
    /// levi i desni sused, pa treći uvek prolazi.
    fn by_table(password: &str) -> i32 {
        const LENS: usize = 21;
        const BIG: i32 = 1_000;
        let fresh = b"abcABC012";
        let mut signs = fresh.to_vec();
        signs.extend(password.bytes());
        signs.sort_unstable();
        signs.dedup();
        let kind = |c: u8| match c {
            b'a'..=b'z' => 1,
            b'A'..=b'Z' => 2,
            b'0'..=b'9' => 4,
            _ => 0,
        };
        // mesto u tabeli: dužina, vrste, poslednji znak (0 je „nema ga“),
        // i da li je ponovljen
        let width = 8 * (signs.len() + 1) * 2;
        // znak broj s na kraj jake lozinke, ako sme
        let push = |place: usize, s: usize| {
            let (len, rest) = (place / width, place % width);
            let (kinds, last) = (rest / (width / 8), rest % (width / 8));
            let same = last / 2 == s + 1;
            let allowed = len + 1 < LENS && !(same && last % 2 == 1);
            allowed.then(|| {
                let kinds = kinds | kind(signs[s]);
                (len + 1) * width + kinds * (width / 8) + (s + 1) * 2 + usize::from(same)
            })
        };
        let new: Vec<usize> = (0..signs.len())
            .filter(|&s| fresh.contains(&signs[s]))
            .collect();
        // ubacivanje uvek povećava mesto, pa je jedan prolaz dovoljan
        let insert = |table: &mut [i32]| {
            for place in 0..table.len() {
                let cost = table[place];
                for &s in new.iter().filter(|_| cost < BIG) {
                    if let Some(to) = push(place, s) {
                        table[to] = table[to].min(cost + 1);
                    }
                }
            }
        };
        let mut table = vec![BIG; LENS * width];
        table[0] = 0;
        insert(&mut table);
        for sign in password.bytes() {
            let same = signs.iter().position(|&c| c == sign).unwrap();
            let mut next: Vec<i32> = table.iter().map(|c| c + 1).collect(); // obriši
            for (place, &cost) in table.iter().enumerate().filter(|(_, c)| **c < BIG) {
                for &s in new.iter().chain([&same]) {
                    if let Some(to) = push(place, s) {
                        next[to] = next[to].min(cost + i32::from(s != same));
                    }
                }
            }
            insert(&mut next);
            table = next;
        }
        let strong = (6 * width..table.len()).filter(|p| p % width / (width / 8) == 7);
        strong.map(|place| table[place]).min().unwrap()
    }

    #[test]
    fn leetcode_examples() {
        check("a", 5);
        check("aA1", 3);
        check("1337C0d3", 0);
    }

    #[test]
    fn short() {
        check("", 6);
        check("aaaaa", 2);
        check("aaa", 3);
        check("aaaA1", 1);
        check("....", 3);
        check("aaa11", 1);
        check("...!!", 3);
    }

    /// Tačno 6 i tačno 20 znakova, i po jedan preko i ispod.
    #[test]
    fn borders() {
        check("aB3aB", 1);
        check("aB3aB3", 0);
        check("aaaaaa", 2);
        check("......", 3);
        check("aB3aB3aB3aB3aB3aB3aB", 0);
        check("aaaaaaaaaaaaaaaaaaaa", 6);
        check("aB3aB3aB3aB3aB3aB3aB3", 1);
        check("aaaaaaaaaaaaaaaaaaaaa", 7);
        check("aaaB1aaaB1aaaB1aaaB1a", 4);
    }

    #[test]
    fn long_runs() {
        // 30 brisanja, pa ostane 20 istih znakova i 6 zamena
        check(&"a".repeat(50), 36);
        check(&".".repeat(50), 36);
        // deset nizova od pet: posle 30 brisanja ne ostaje nijedan
        check(&"aaaaaBBBBB".repeat(5), 31);
        // bez dugih nizova: samo višak
        check(&"aB3xY".repeat(10), 30);
        // ostaci 2, 1 i 0; brisanje od najdužeg bi dalo 5
        check("aaaaa1111bbbxyzxyzxyzxy", 4);
        // brisanja ima više nego što nizovi mogu da uštede
        check(&format!("aaaBBB111{}", "xY".repeat(20)), 29);
    }

    #[test]
    fn against_table() {
        let mut random = Random(0x9E37_79B9_7F4A_7C15);
        // Po dužini, da svaka od 0 do 50 dođe na red.
        for n in 0..=50 {
            for (longest, signs) in [(7, "aA0."), (4, "ab1!"), (9, "aB")] {
                let password = random.password(n, longest, signs.as_bytes());
                let expected = by_table(&password);
                for (name, solve) in &SOLUTIONS[usize::from(n > 32)..] {
                    assert_eq!(solve(password.clone()), expected, "{name}: {password}");
                }
            }
        }
    }

    /// Mnogo ulaza: rešenja međusobno, a tabela je proverena iznad. Pretraga
    /// stanja je za dugačke nizove spora, pa dobija kraće lozinke.
    #[test]
    fn against_each_other() {
        let mut random = Random(0x2545_F491_4F6C_DD1D);
        for round in 0..40_000 {
            let (n, longest) = (random.below(51), 1 + random.below(12));
            let signs = [&b"a"[..], b"aB", b"ab1", b"aB1.", b"aBcD12.!"][random.below(5)];
            let password = random.password(n, longest, signs);
            let expected = remainders::strong_password_checker(password.clone());
            let heap = run_heap::strong_password_checker(password.clone());
            assert_eq!(heap, expected, "{password}");
            if n <= 28 && round % 8 == 0 {
                check(&password, expected);
            }
        }
    }

    /// Prava pretraga u širinu nad samim tekstovima, od svih jakih lozinki
    /// unazad: potez i njegov obrnut potez koštaju isto. Azbuka ima četiri
    /// znaka, a tekst najviše osam, pa ih je 87.381.
    #[test]
    fn every_text_up_to_eight() {
        const SIGNS: &[u8] = b"abA0";
        const LONGEST: usize = 8;
        let mut texts = vec![Vec::new()];
        let mut from = 0;
        while texts[from].len() < LONGEST {
            for &c in SIGNS {
                let mut next = texts[from].clone();
                next.push(c);
                texts.push(next);
            }
            from += 1;
        }
        let mut steps: HashMap<Vec<u8>, i32> = HashMap::new();
        let mut queue = VecDeque::new();
        for text in texts.iter().filter(|t| is_strong(t)) {
            steps.insert(text.clone(), 0);
            queue.push_back(text.clone());
        }
        while let Some(text) = queue.pop_front() {
            let step = steps[&text] + 1;
            let mut near = Vec::new();
            for i in 0..=text.len() {
                for &c in SIGNS {
                    if text.len() < LONGEST {
                        let mut t = text.clone();
                        t.insert(i, c);
                        near.push(t);
                    }
                    if i < text.len() {
                        let mut t = text.clone();
                        t[i] = c;
                        near.push(t);
                    }
                }
                if i < text.len() {
                    let mut t = text.clone();
                    t.remove(i);
                    near.push(t);
                }
            }
            for t in near {
                if !steps.contains_key(&t) {
                    steps.insert(t.clone(), step);
                    queue.push_back(t);
                }
            }
        }
        assert_eq!(steps.len(), 87_381);
        for (text, step) in steps {
            check(std::str::from_utf8(&text).unwrap(), step);
        }
    }
}
