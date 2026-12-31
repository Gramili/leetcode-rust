//! Peekable instead of a flag: rastavljanje uslova za pretragu na delove.
//! `take_while` pojede znak koji zaustavi čitanje, zastavica ga čuva ručno,
//! a `Peekable` ga ostavi na mestu.
//!
//! Pogled na sledeći znak je pozajmica, pa ne sme da dočeka `next`:
//!
//! ```compile_fail,E0499
//! let mut chars = "a>=1".chars().peekable();
//! let seen = chars.peek();
//! chars.next();
//! println!("{seen:?}");
//! ```

pub mod one_too_many;
pub mod peeking;
pub mod with_flag;

#[cfg(test)]
mod tests {
    use super::*;
    use std::iter::Peekable;
    use std::str::Chars;

    /// Isto nad isečcima: delovi su pogledi u tekst, bez ijedne kopije.
    fn slices(mut rest: &str) -> Vec<&str> {
        let mut out = Vec::new();
        loop {
            rest = rest.trim_start();
            let Some(c) = rest.chars().next() else {
                return out;
            };
            let end = if c.is_ascii_alphanumeric() {
                rest.find(|x: char| !x.is_ascii_alphanumeric())
                    .unwrap_or(rest.len())
            } else if rest.starts_with("<=") || rest.starts_with(">=") {
                2
            } else {
                c.len_utf8()
            };
            let (token, after) = rest.split_at(end);
            out.push(token);
            rest = after;
        }
    }

    #[test]
    fn page_example() {
        let text = "cena>=100 kol<5";
        let want = ["cena", ">=", "100", "kol", "<", "5"];
        assert_eq!(peeking::tokens(text), want);
        assert_eq!(with_flag::tokens(text), want);
        assert_eq!(slices(text), want);
        // Iz „bar 100“ je nastalo „tačno 100“, a znaka < više nema.
        let eaten = ["cena", "=", "100", "kol", "5"];
        assert_eq!(one_too_many::tokens(text), eaten);
    }

    /// Sa razmakom iza svakog dela pojede se baš razmak, pa sve radi.
    #[test]
    fn spaces_hide_the_bug() {
        let text = "cena >= 100 kol < 5";
        assert_eq!(one_too_many::tokens(text), peeking::tokens(text));
        assert_eq!(peeking::tokens("cena>=100 kol<5"), peeking::tokens(text));
    }

    #[test]
    fn edges() {
        for tokens in [peeking::tokens, with_flag::tokens, one_too_many::tokens] {
            assert!(tokens("").is_empty());
            assert!(tokens("   ").is_empty());
            assert_eq!(tokens("a"), ["a"]);
            assert_eq!(tokens(">"), [">"]);
            assert_eq!(tokens(">="), [">="]);
        }
        for tokens in [peeking::tokens, with_flag::tokens] {
            assert_eq!(tokens("a<"), ["a", "<"]);
            assert_eq!(tokens(">=="), [">=", "="]);
            assert_eq!(tokens("<>"), ["<", ">"]);
            assert_eq!(tokens("(a)"), ["(", "a", ")"]);
            assert_eq!(tokens("č<š"), ["č", "<", "š"]);
        }
    }

    #[test]
    fn many_texts_agree() {
        const SIGNS: [char; 9] = ['a', 'b', '1', '0', ' ', '<', '>', '=', '('];
        let mut seed = 1_u32;
        for round in 0..5000 {
            let text: String = (0..round % 14)
                .map(|_| {
                    seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
                    SIGNS[(seed >> 16) as usize % SIGNS.len()]
                })
                .collect();
            let want = slices(&text);
            assert_eq!(peeking::tokens(&text), want, "{text}");
            assert_eq!(with_flag::tokens(&text), want, "{text}");
        }
    }

    /// Čita cifre, a izvor dobija od pozivaoca.
    fn number_own(chars: &mut Chars) -> String {
        // Nov omotač: ono što on pogleda nestane zajedno sa njim.
        let mut chars = chars.peekable();
        std::iter::from_fn(|| chars.next_if(char::is_ascii_digit)).collect()
    }

    fn number_shared(chars: &mut Peekable<Chars>) -> String {
        std::iter::from_fn(|| chars.next_if(char::is_ascii_digit)).collect()
    }

    /// Slika „Struktura“: omotač napravljen u pomoćnoj funkciji.
    #[test]
    fn wrapper_must_be_shared() {
        let mut chars = "12<5".chars();
        assert_eq!(number_own(&mut chars), "12");
        assert_eq!(chars.as_str(), "5");
        let mut chars = "12<5".chars().peekable();
        assert_eq!(number_shared(&mut chars), "12");
        assert_eq!(chars.collect::<String>(), "<5");
    }

    /// Broj sa decimalama: tačka je njegova samo ako je iza nje cifra.
    fn decimal(chars: &mut Peekable<Chars>) -> String {
        let mut token = number_shared(chars);
        let mut ahead = chars.clone();
        if ahead.next() == Some('.') && ahead.next().is_some_and(|x| x.is_ascii_digit()) {
            token.extend(chars.next());
            token.push_str(&number_shared(chars));
        }
        token
    }

    /// Slika „Rešenje“: za 1.5 i 1..5 jedan pogled nije dovoljan.
    #[test]
    fn two_ahead() {
        for (text, token, left) in [("1.5", "1.5", ""), ("1..5", "1", "..5"), ("1.", "1", ".")] {
            let mut chars = text.chars().peekable();
            assert_eq!(decimal(&mut chars), token);
            assert_eq!(chars.collect::<String>(), left);
        }
    }

    /// Radi i kad znaci stižu jedan po jedan, a ne iz gotovog teksta.
    #[test]
    fn any_source() {
        let mut asked = 0;
        let source = ['7', '8', ';', '9'].into_iter().inspect(|_| asked += 1);
        let mut chars = source.peekable();
        let mut word = String::new();
        while let Some(x) = chars.next_if(char::is_ascii_digit) {
            word.push(x);
        }
        drop(chars);
        // Pročitano je tačno do znaka koji čeka, a devetka nije dirana.
        assert_eq!((word.as_str(), asked), ("78", 3));
    }
}
