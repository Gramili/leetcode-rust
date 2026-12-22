//! LeetCode 271: Encode and Decode Strings (premium).
//! https://leetcode.com/problems/encode-and-decode-strings/
//!
//! Napiši `encode`, koja od spiska tekstova pravi jedan, i `decode`, koja
//! iz njega vraća isti spisak. Tekstova je od 1 do 200, svaki ima od 0 do
//! 200 znakova, a znak je bilo koji od 256 iz proširene ASCII tabele.
//! Dodatno se pita: može li da radi za svaki skup znakova?
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `Codec`, a
//! `SOLUTIONS` za svaku daje obe funkcije.

pub mod escaping;
pub mod foreign_separator;
pub mod length_prefix;

pub type Encode = fn(Vec<String>) -> String;
pub type Decode = fn(String) -> Vec<String>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se
/// modulom. Za svaki poziv se pravi nov `Codec`, kao na dva računara.
macro_rules! codec {
    ($module:ident) => {
        (
            stringify!($module),
            |strs| $module::Codec::new().encode(strs),
            |s| $module::Codec::new().decode(s),
        )
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Encode, Decode); 3] = [
    codec!(foreign_separator),
    codec!(escaping),
    codec!(length_prefix),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(strs: &[&str]) {
        let strs: Vec<String> = strs.iter().map(|s| s.to_string()).collect();
        for (name, encode, decode) in SOLUTIONS {
            let message = encode(strs.clone());
            assert_eq!(decode(message.clone()), strs, "{name}: {message:?}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check(&["Hello", "World"]);
        check(&[""]);
    }

    /// Poruke sa stranice, znak po znak.
    #[test]
    fn exact_messages() {
        let strs = || ["2#ab", "", "c/;"].map(String::from).to_vec();
        let messages = SOLUTIONS.map(|(_, encode, _)| encode(strs()));
        assert_eq!(messages[0], "2#ab\u{100}\u{100}c/;");
        assert_eq!(messages[1], "2#ab/;/;c//;/;");
        assert_eq!(messages[2], "4#2#ab0#3#c/;");
    }

    #[test]
    fn empty_texts() {
        check(&["", ""]);
        check(&["", "", "a", "", ""]);
        check(&[""; 200]);
    }

    /// Tekstovi koji liče na oznake samih rešenja.
    #[test]
    fn looks_like_markup() {
        check(&["#", "5#", "3#abc", "#3"]);
        check(&["/", ";", "/;", "//", "//;", ";/"]);
        check(&["/", "/", ""]);
        check(&["12", "34"]);
    }

    /// Dužina u bajtovima i dužina u znakovima nisu isto.
    #[test]
    fn two_byte_characters() {
        check(&["café", "ÿ", "é#é/é"]);
        let codec = length_prefix::Codec::new();
        assert_eq!(codec.encode(vec!["café".into()]), "5#café");
    }

    #[test]
    fn every_character_at_the_limits() {
        // svih 256 znakova, u 200 tekstova od po 200
        let text = |k: u32| (0..200).map(|i| char::from((i + k) as u8)).collect();
        let strs: Vec<String> = (0..200).map(text).collect();
        for (name, encode, decode) in SOLUTIONS {
            assert_eq!(decode(encode(strs.clone())), strs, "{name}");
        }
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
        // malo znakova, i to baš onih od kojih su oznake
        let letters: Vec<char> = "/;#0123aé\u{ff}".chars().collect();
        for _ in 0..20_000 {
            let strs: Vec<String> = (0..1 + below(6))
                .map(|_| {
                    (0..below(8))
                        .map(|_| letters[below(letters.len() as u64) as usize])
                        .collect()
                })
                .collect();
            for (name, encode, decode) in SOLUTIONS {
                let message = encode(strs.clone());
                assert_eq!(decode(message), strs, "{name}");
            }
        }
    }

    /// Dodatno pitanje: znakovi van zadatka. Dva rešenja rade i tada, a
    /// ono sa posebnim znakom ne, ako se baš on nađe u tekstu.
    #[test]
    fn any_characters() {
        let strs = vec!["日本#".to_string(), "\u{100}/".into(), "🦀;".into()];
        for (name, encode, decode) in SOLUTIONS {
            let same = decode(encode(strs.clone())) == strs;
            assert_eq!(same, name != "foreign_separator", "{name}");
        }
    }

    /// Prazan spisak zadatak ne daje; razdvajač ga meša sa `[""]`.
    #[test]
    fn empty_list() {
        for (name, encode, decode) in SOLUTIONS {
            let back = decode(encode(Vec::new())).len();
            let expected = usize::from(name == "foreign_separator");
            assert_eq!(back, expected, "{name}");
        }
    }
}
