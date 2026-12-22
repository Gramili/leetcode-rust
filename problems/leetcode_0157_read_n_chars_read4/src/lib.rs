//! LeetCode 157: Read N Characters Given Read4 (premium).
//! https://leetcode.com/problems/read-n-characters-given-read4/
//!
//! Fajl se čita samo kroz `read4`, koji upiše do 4 sledeća znaka u
//! bafer od 4 mesta i vrati koliko ih je upisao (0 do 4; manje od 4 znači
//! kraj fajla). Napiši `read(buf, n)`: upiši prvih najviše n znakova
//! fajla u `buf` i vrati koliko je upisano. Poziva se jednom.
//!
//! Zadatak je zaključan i nema Rust verziju na LeetCode-u, pa je potpis
//! ovde slobodan prevod: `read4` stiže kao zatvorenje, a izvor teksta je
//! `Reader4`, koji odgovara klasi koju LeetCode daje u drugim jezicima.

pub mod buffer_and_copy;
pub mod direct_into_buf;
pub mod read_all_then_copy;

/// Fajl iz koga se čita; `read4` je jedini način da se do teksta dođe.
pub struct Reader4<'a> {
    file: &'a [u8],
    pos: usize,
    /// Koliko puta je `read4` pozvan.
    pub calls: usize,
}

impl<'a> Reader4<'a> {
    pub fn new(file: &'a [u8]) -> Self {
        Reader4 {
            file,
            pos: 0,
            calls: 0,
        }
    }

    /// Upiše do 4 sledeća znaka u `buf4` i vrati koliko ih je bilo.
    pub fn read4(&mut self, buf4: &mut [u8; 4]) -> usize {
        let count = (self.file.len() - self.pos).min(4);
        buf4[..count].copy_from_slice(&self.file[self.pos..self.pos + count]);
        self.pos += count;
        self.calls += 1;
        count
    }

    /// Koliko je znakova fajla do sada pročitano.
    pub fn consumed(&self) -> usize {
        self.pos
    }
}

/// Jedan poziv `read` nad zadatim izvorom; `buf` ima bar n mesta.
pub type Runner = fn(&mut Reader4<'_>, &mut [u8], usize) -> usize;

/// Isti omotač za svako rešenje: `read4` izvora postaje zatvorenje.
macro_rules! runner {
    ($module:ident) => {
        |src: &mut Reader4<'_>, buf: &mut [u8], n: usize| -> usize {
            $module::read(|buf4: &mut [u8; 4]| src.read4(buf4), buf, n)
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 3] = [
    ("read_all_then_copy", runner!(read_all_then_copy)),
    ("buffer_and_copy", runner!(buffer_and_copy)),
    ("direct_into_buf", runner!(direct_into_buf)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Proverava odgovor, sadržaj i da `buf` iza odgovora nije dirnut.
    fn check(file: &str, n: usize) {
        let expected = n.min(file.len());
        for (name, run) in SOLUTIONS {
            let mut src = Reader4::new(file.as_bytes());
            let mut buf = vec![b'#'; n + 3];
            let got = run(&mut src, &mut buf, n);
            assert_eq!(got, expected, "{name}: {file:?} n={n}");
            assert_eq!(&buf[..got], &file.as_bytes()[..got], "{name}: sadržaj");
            assert!(buf[n..].iter().all(|&b| b == b'#'), "{name}: pisao iza n");
            if name != "read_all_then_copy" {
                // Najviše jedan read4 više nego što je potrebno za n znakova.
                assert!(src.calls <= n / 4 + 1, "{name}: {} poziva", src.calls);
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check("abc", 4);
        check("abcde", 5);
        check("abcdABCD1234", 12);
        check("leetcode", 5);
    }

    #[test]
    fn edges() {
        check("", 1);
        check("a", 1);
        check("abcd", 4);
        check("abcd", 3);
        check("abcdefgh", 4);
        check("abcdefgh", 1000);
    }

    #[test]
    fn every_length_pair() {
        let text = "abcdefghijklmnopqrstuvwxyz0123456789";
        for len in 0..=text.len() {
            for n in 1..=40 {
                check(&text[..len], n);
            }
        }
    }

    #[test]
    fn largest_inputs() {
        let file: String = (0..500).map(|i| (b'a' + (i % 26) as u8) as char).collect();
        for n in [1, 499, 500, 501, 1000] {
            check(&file, n);
        }
    }
}
