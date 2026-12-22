//! Sva mesta (u bajtovima) na kojima se reč javlja u tekstu, i ona koja se
//! preklapaju: naivno, Knut-Moris-Prat i Z-funkcija. Prazna reč nema
//! pojavljivanja.

pub mod kmp;
pub mod naive;
pub mod z_function;

pub type Finder = fn(&str, &str) -> Vec<usize>;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Finder); 3] = [
    ("naive", naive::find_all),
    ("kmp", kmp::find_all),
    ("z_function", z_function::find_all),
];

#[cfg(test)]
mod tests {
    use super::*;

    /// Referenca: definicija, preko poređenja isečaka.
    fn by_definition(text: &str, word: &str) -> Vec<usize> {
        if word.is_empty() {
            return Vec::new();
        }
        (0..text.len())
            .filter(|&i| text.as_bytes()[i..].starts_with(word.as_bytes()))
            .collect()
    }

    fn check(text: &str, word: &str) {
        let expected = by_definition(text, word);
        for (name, find) in SOLUTIONS {
            assert_eq!(find(text, word), expected, "{name}: {text:?} {word:?}");
        }
    }

    /// Pogrešna verzija iz teksta: posle promašaja (i posle pogotka) sve
    /// ispočetka, ali bez vraćanja u tekstu.
    fn reset_to_zero(text: &str, word: &str) -> Vec<usize> {
        let word = word.as_bytes();
        let (mut found, mut matched) = (Vec::new(), 0);
        for (i, byte) in text.bytes().enumerate() {
            if word[matched] != byte {
                matched = 0;
            }
            if word[matched] == byte {
                matched += 1;
            }
            if matched == word.len() {
                found.push(i + 1 - matched);
                matched = 0;
            }
        }
        found
    }

    /// Poređenja u drugoj fazi KMP-a, istim koracima kao `advance`.
    fn kmp_comparisons(text: &str, word: &str) -> usize {
        let word = word.as_bytes();
        let border = kmp::borders(word);
        let (mut len, mut count) = (0, 0);
        for byte in text.bytes() {
            loop {
                count += 1;
                if word[len] == byte {
                    len += 1;
                    break;
                }
                if len == 0 {
                    break;
                }
                len = border[len - 1];
            }
            if len == word.len() {
                len = border[len - 1];
            }
        }
        count
    }

    fn random(mut seed: u64) -> impl FnMut(usize) -> usize {
        move |n| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            (seed % n as u64) as usize
        }
    }

    #[test]
    fn page_example() {
        let (text, word) = ("abababacababaca", "ababaca");
        check(text, word);
        assert_eq!(kmp::find_all(text, word), [2, 8]);
        assert_eq!(kmp::borders(word.as_bytes()), [0, 0, 1, 2, 3, 0, 1]);
    }

    /// Skok na nulu umesto na sledeći kraći početak gubi pogodak.
    #[test]
    fn reset_to_zero_misses() {
        assert_eq!(reset_to_zero("abababacababaca", "ababaca"), [8]);
        assert_eq!(reset_to_zero("aab", "ab"), [1]);
        assert_eq!(reset_to_zero("aaab", "aab"), []);
        assert_eq!(kmp::find_all("aaab", "aab"), [1]);
    }

    #[test]
    fn edges() {
        check("", "");
        check("", "a");
        check("abc", "");
        check("abc", "abcab"); // reč duža od teksta
        check("abc", "abc");
        check("aaaaaaaa", "aaa"); // pogodak na svakom mestu
        assert_eq!(kmp::find_all("aaaa", "aa"), [0, 1, 2]);
        check("aaaacaaaab", "aaaab");
        // Biblioteka praznu reč nalazi svuda, a preklapanja ne vraća.
        assert_eq!("abc".find(""), Some(0));
        assert_eq!("šu".match_indices("").count(), 3);
        assert_eq!("aaaa".match_indices("aa").count(), 2);
    }

    /// Mesta su bajtovi, i uvek padaju na početak slova.
    #[test]
    fn utf8_positions() {
        let (text, word) = ("šamažaba", "žaba");
        check(text, word);
        assert_eq!(kmp::find_all(text, word), [5]);
        assert_eq!(text.chars().position(|c| c == 'ž'), Some(4));
        // š i ž imaju isti prvi bajt, pa delimično poklapanje postoji.
        assert_eq!(("š".as_bytes()[0], "ž".as_bytes()[0]), (0xC5, 0xC5));
        for (text, word) in [("žšžšžš", "žšž"), ("ččć", "čć"), ("日本日本", "本日")]
        {
            check(text, word);
            for at in kmp::find_all(text, word) {
                assert_eq!(&text[at..at + word.len()], word);
            }
        }
    }

    /// Svi tekstovi do 10 slova i sve reči do 5 slova od a i b.
    #[test]
    fn all_short_inputs() {
        let words = |longest: u32| {
            (0..=longest).flat_map(|n| {
                (0..1u32 << n).map(move |bits| {
                    (0..n)
                        .map(|k| if bits >> k & 1 == 1 { 'b' } else { 'a' })
                        .collect::<String>()
                })
            })
        };
        for text in words(10) {
            for word in words(5) {
                check(&text, &word);
            }
        }
    }

    #[test]
    fn random_inputs() {
        let mut below = random(0x9E37_79B9_7F4A_7C15);
        for round in 0..3000 {
            let letters = 1 + round % 4;
            let n = 1 + below(300);
            let text: String = (0..n)
                .map(|_| ["a", "b", "č", "d"][below(letters)])
                .collect();
            // Pola reči je isečak teksta, da pogodaka zaista bude.
            let m = 1 + below(30);
            let word: String = if round % 2 == 0 {
                let from = below(n);
                text.chars().skip(from).take(m).collect()
            } else {
                (0..m)
                    .map(|_| ["a", "b", "č", "d"][below(letters)])
                    .collect()
            };
            check(&text, &word);
            assert_eq!(
                kmp::find_all(&text, &word).first().copied(),
                text.find(&word)
            );
        }
    }

    /// Tabela protiv definicije: najduži početak koji je i kraj.
    #[test]
    fn borders_by_definition() {
        let mut below = random(7);
        for _ in 0..500 {
            let word: Vec<u8> = (0..1 + below(20)).map(|_| b'a' + below(2) as u8).collect();
            for (k, &border) in kmp::borders(&word).iter().enumerate() {
                let part = &word[..=k];
                let longest = (0..=k).rev().find(|&l| part.ends_with(&part[..l]));
                assert_eq!(Some(border), longest);
            }
        }
    }

    /// Najviše dva poređenja po slovu teksta, i kad jedno slovo izazove
    /// pad za padom. Naivno na istom ulazu radi m po mestu.
    #[test]
    fn at_most_two_comparisons_per_letter() {
        let word = "a".repeat(99) + "b";
        let text = ("a".repeat(99) + "c").repeat(50);
        let count = kmp_comparisons(&text, &word);
        assert!(count <= 2 * text.len(), "{count}");
        assert!(count > text.len() * 19 / 10, "{count}");
        check(&text, &word);

        let text = "a".repeat(5000);
        assert!(kmp_comparisons(&text, &word) <= 2 * text.len());
    }
}
