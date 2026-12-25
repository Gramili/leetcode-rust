//! Chars in UTF-8: isti znak kao `char` od četiri bajta i kao jedan do četiri bajta u tekstu.
//!
//! Tekst nema mesto po rednom broju:
//! ```compile_fail,E0277
//! let s = String::from("čaša");
//! let first = s[0];
//! ```

pub mod cutting;
pub mod letters;
pub mod one_letter;
pub mod prefix;

#[cfg(test)]
mod tests {
    use super::*;

    const WORDS: [&str; 5] = ["čaša", "šest", "€50", "žućkas", "čćšđž€"];

    #[test]
    fn page_example() {
        assert_eq!(one_letter::run("čaša"), "269 2");
        assert_eq!(one_letter::run("€50"), "8364 3");
        assert_eq!(prefix::run("čaša"), "ča");
        assert_eq!(prefix::run("€50"), "€5");
        assert_eq!(letters::run("čaša"), "ašač");
        assert_eq!(letters::run("€50"), "05€");
    }

    #[test]
    #[should_panic(expected = "byte index 1 is not a char boundary")]
    fn first_byte_is_half_a_letter() {
        cutting::run("čaša");
    }

    /// Bajtovi sa slike: u tekstu, i u `char`-u na ovom računaru.
    #[test]
    fn bytes_on_the_picture() {
        assert_eq!("č".as_bytes(), [0xc4, 0x8d]);
        assert_eq!("š".as_bytes(), [0xc5, 0xa1]);
        assert_eq!("€".as_bytes(), [0xe2, 0x82, 0xac]);
        assert_eq!(u32::from('č'), 0x10d);
        if cfg!(target_endian = "little") {
            assert_eq!(u32::from('č').to_ne_bytes(), [0x0d, 1, 0, 0]);
        }
        assert_eq!(size_of::<char>(), 4);
        assert_eq!(size_of::<Option<char>>(), 4);
    }

    /// Koliko bajtova zauzima koji opseg.
    #[test]
    fn one_to_four_bytes() {
        let edges = ['\0', '\u{7f}', '\u{80}', '\u{7ff}', '\u{800}'];
        assert_eq!(edges.map(char::len_utf8), [1, 1, 2, 2, 3]);
        let edges = ['\u{ffff}', '\u{10000}', char::MAX];
        assert_eq!(edges.map(char::len_utf8), [3, 4, 4]);
        assert_eq!('🦀'.len_utf8(), 4);
    }

    /// Granica je svaki bajt koji ne počinje bitovima 10.
    #[test]
    fn a_boundary_is_visible_in_one_byte() {
        for s in WORDS {
            for (i, b) in s.bytes().enumerate() {
                assert_eq!(s.is_char_boundary(i), b & 0xc0 != 0x80);
            }
            assert!(s.is_char_boundary(s.len()));
        }
    }

    /// Prvi bajt kaže koliko ih ukupno ima.
    #[test]
    fn the_first_byte_tells_the_length() {
        for c in WORDS.iter().flat_map(|s| s.chars()) {
            let first = c.to_string().as_bytes()[0];
            let ones = first.leading_ones() as usize;
            assert_eq!(ones.max(1), c.len_utf8());
        }
    }

    #[test]
    fn four_bytes_for_every_char() {
        for s in WORDS {
            let n = s.chars().count();
            let mut v: Vec<char> = Vec::with_capacity(n);
            v.extend(s.chars());
            assert_eq!(v.capacity(), n);
            assert_eq!(size_of_val(&v[..]), 4 * n);
        }
        assert_eq!(("čaša".len(), 4 * "čaša".chars().count()), (6, 16));
    }

    /// `collect` ne zna broj znakova unapred, pa uzme i više mesta.
    #[test]
    fn collect_takes_more_room() {
        let v: Vec<char> = "abcde".chars().collect();
        assert_eq!((v.len(), v.capacity()), (5, 8));
    }

    /// Bez međukoraka: isto okretanje, bez `Vec<char>`.
    #[test]
    fn reversing_without_a_vec() {
        for s in WORDS {
            let back: String = s.chars().rev().collect();
            assert_eq!(back, letters::run(s));
        }
    }

    /// Isto slovo u dva zapisa: jedan znak, ili slovo pa kvačica.
    #[test]
    fn one_letter_two_chars() {
        let (whole, pair) = ("\u{10d}", "c\u{30c}");
        assert_eq!((whole.chars().count(), whole.len()), (1, 2));
        assert_eq!((pair.chars().count(), pair.len()), (2, 3));
        assert_ne!(whole, pair);
        assert_eq!(letters::run("ac\u{30c}"), "\u{30c}ca");
    }

    /// Prvi bajt sam, pročitan kao znak, daje sasvim drugo slovo.
    #[test]
    fn a_lone_byte_is_another_letter() {
        assert_eq!(char::from("č".as_bytes()[0]), 'Ä');
        assert_eq!(char::from("€".as_bytes()[0]), 'â');
        assert!(std::str::from_utf8(&"č".as_bytes()[..1]).is_err());
    }

    #[test]
    fn asking_instead_of_panicking() {
        let s = "čaša";
        assert_eq!(s.get(..1), None);
        assert_eq!(s.get(..2), Some("č"));
        assert_eq!(s.char_indices().nth(2), Some((3, 'š')));
    }
}
