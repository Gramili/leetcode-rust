//! LeetCode 158: Read N Characters Given read4 II - Call Multiple Times
//! (premium). https://leetcode.com/problems/read-n-characters-given-read4-ii-call-multiple-times/
//!
//! Isto kao 157: fajl se čita samo kroz `read4`, koji upiše do 4 sledeća
//! znaka i vrati koliko ih je bilo. Ali `read(buf, n)` se sada poziva više
//! puta zaredom, i svaki poziv nastavlja tamo gde je prethodni stao. Ono
//! što je read4 doneo, a poziv nije predao, ne sme da se izgubi.
//!
//! Zadatak je zaključan i nema Rust verziju na LeetCode-u. Ovde je svako
//! rešenje struktura `Reader` koja drži `read4` (zatvorenje) i stanje
//! između poziva; izvor teksta je `Reader4`, kao u 157.

pub mod deque_bytes;
pub mod direct_with_leftover;
pub mod leftover_array;
pub mod read_all_upfront;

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
}

/// Napravi `Reader` nad izvorom i pozovi `read` za svako n iz `queries`.
/// Pročitano ide u `out` jedno za drugim, a broj znakova svakog poziva u
/// `counts`. `out` mora da ima bar zbir svih n mesta.
pub type Runner = fn(&mut Reader4<'_>, &[usize], &mut [u8], &mut Vec<usize>);

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |src: &mut Reader4<'_>, queries: &[usize], out: &mut [u8], counts: &mut Vec<usize>| {
            let mut reader = $module::Reader::new(|buf4: &mut [u8; 4]| src.read4(buf4));
            let mut at = 0;
            for &n in queries {
                let got = reader.read(&mut out[at..], n);
                counts.push(got);
                at += got;
            }
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("read_all_upfront", runner!(read_all_upfront)),
    ("deque_bytes", runner!(deque_bytes)),
    ("leftover_array", runner!(leftover_array)),
    ("direct_with_leftover", runner!(direct_with_leftover)),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Svaki poziv mora da vrati min(n, koliko je ostalo), a sve pročitano
    /// redom mora da bude početak fajla.
    fn check(file: &str, queries: &[usize]) {
        let mut left = file.len();
        let expected: Vec<usize> = queries
            .iter()
            .map(|&n| {
                let got = n.min(left);
                left -= got;
                got
            })
            .collect();
        let read: usize = expected.iter().sum();
        let room: usize = queries.iter().sum();
        for (name, run) in SOLUTIONS {
            let mut src = Reader4::new(file.as_bytes());
            let mut out = vec![b'#'; room + 3];
            let mut counts = Vec::new();
            run(&mut src, queries, &mut out, &mut counts);
            assert_eq!(counts, expected, "{name}: {file:?} {queries:?}");
            assert_eq!(&out[..read], &file.as_bytes()[..read], "{name}: sadržaj");
            if name != "read_all_upfront" {
                // read4 se ne zove više nego što treba: najviše jednom po
                // četiri znaka, plus po jednom za svaki poziv.
                assert!(src.calls <= read / 4 + queries.len() + 1, "{name}");
            }
        }
    }

    #[test]
    fn leetcode_examples() {
        check("abc", &[1, 2, 1]);
        check("abc", &[4, 1]);
    }

    #[test]
    fn leftover_crosses_calls() {
        check("abcdefgh", &[1, 1, 1, 1, 1, 1, 1, 1, 1]);
        check("abcdefghij", &[3, 3, 3, 3]);
        check("abcdefghijk", &[5, 2, 6]);
        check("abcd", &[2, 0, 2, 1]);
    }

    #[test]
    fn empty_file() {
        check("", &[1, 4, 7]);
    }

    #[test]
    fn every_split() {
        let text = "abcdefghijklmnopq";
        for len in 0..=text.len() {
            for a in 1..=9 {
                for b in 1..=9 {
                    check(&text[..len], &[a, b, 3, a + b]);
                }
            }
        }
    }

    #[test]
    fn largest_inputs() {
        let file: String = (0..500).map(|i| (b'a' + (i % 26) as u8) as char).collect();
        check(&file, &[500; 10]);
        check(&file, &[1, 499, 7, 500]);
        check(&file, &[49; 10]);
    }

    #[test]
    fn random_queries() {
        let file: String = (0..120).map(|i| (b'a' + (i % 26) as u8) as char).collect();
        let mut state = 0x9E37_79B9_7F4A_7C15_u64;
        for _ in 0..300 {
            let queries: Vec<usize> = (0..10)
                .map(|_| {
                    state ^= state << 13;
                    state ^= state >> 7;
                    state ^= state << 17;
                    1 + (state % 23) as usize
                })
                .collect();
            let len = (state >> 30) as usize % 121;
            check(&file[..len], &queries);
        }
    }
}
