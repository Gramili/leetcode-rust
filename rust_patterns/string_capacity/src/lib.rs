//! Reserve String capacity: sklapanje reda od reči. Nov tekst u svakom
//! krugu, dopisivanje na kraj, i dopisivanje u unapred zauzeto mesto.

pub mod with_format;
pub mod with_push;
pub mod with_reserve;

#[cfg(test)]
mod tests {
    use super::{with_format, with_push, with_reserve};

    #[test]
    fn page_example() {
        let words = ["zora", "reka", "most", "ulica", "grad", "more"];
        let expected = "zora,reka,most,ulica,grad,more,";
        assert_eq!(with_format::line(&words), expected);
        assert_eq!(with_push::line(&words), expected);
        assert_eq!(with_reserve::line(&words), expected);
    }

    /// Pravilo rasta sa stranice: bar dvostruko, bar 8, i bar koliko treba.
    #[test]
    fn growth_rule() {
        for width in [1, 3, 8, 20, 100] {
            let word = "x".repeat(width);
            let (mut line, mut expected) = (String::new(), 0_usize);
            for _ in 0..300 {
                for piece in [word.as_str(), ","] {
                    let need = line.len() + piece.len();
                    if need > expected {
                        expected = need.max(expected * 2).max(8);
                    }
                    line.push_str(piece);
                    assert_eq!(line.capacity(), expected);
                }
            }
        }
    }

    /// Unapred zauzeto mesto je tačno, pa se nikad ne seli.
    #[test]
    fn reserved_is_exact() {
        for count in [0, 1, 7, 500] {
            let words = vec!["reka"; count];
            let line = with_reserve::line(&words);
            assert_eq!(line.len(), 5 * count);
            assert_eq!(line.capacity(), line.len());
        }
    }

    #[test]
    fn all_agree() {
        for count in 0..40 {
            let owned: Vec<String> = (0..count).map(|i| "ž".repeat(i % 7)).collect();
            let words: Vec<&str> = owned.iter().map(String::as_str).collect();
            let expected = with_push::line(&words);
            assert_eq!(with_format::line(&words), expected);
            assert_eq!(with_reserve::line(&words), expected);
        }
    }
}
