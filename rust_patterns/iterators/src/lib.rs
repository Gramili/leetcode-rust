//! Iterators instead of index loop: najveći porast između susednih merenja,
//! petljom po indeksu, prozorima i jednim prolazom kroz tok.

pub mod indices;
pub mod stream;
pub mod windows;

#[cfg(test)]
mod tests {
    use super::{indices, stream, windows};

    #[test]
    fn page_example() {
        let v = [12, 15, 14, 21, 20, 24];
        assert_eq!(indices::max_jump(&v), Some(7));
        assert_eq!(windows::max_jump(&v), Some(7));
        assert_eq!(stream::max_jump(v), Some(7));
    }

    /// Prazan niz: 0 - 1 nema u `usize`, pa petlja po indeksu padne.
    #[test]
    #[should_panic]
    fn indices_panic_on_empty() {
        indices::max_jump(&[]);
    }

    #[test]
    fn iterators_survive_short_input() {
        for v in [&[][..], &[5]] {
            assert_eq!(windows::max_jump(v), None);
            assert_eq!(stream::max_jump(v.iter().copied()), None);
        }
    }

    /// Najveći porast sme da bude i negativan: tada sve pada.
    #[test]
    fn all_falling() {
        assert_eq!(windows::max_jump(&[9, 5, 4]), Some(-1));
    }

    /// Tok čita jedno po jedno i radi i kad spiska u memoriji nema.
    #[test]
    fn stream_reads_lines() {
        let text = "3\n10\n8\n";
        let numbers = text.lines().filter_map(|line| line.parse().ok());
        assert_eq!(stream::max_jump(numbers), Some(7));
    }

    #[test]
    fn all_agree() {
        for n in 1..60_i64 {
            let v: Vec<i64> = (0..n).map(|k| (k * k * 37 + n) % 101).collect();
            let expected = indices::max_jump(&v);
            assert_eq!(windows::max_jump(&v), expected);
            assert_eq!(stream::max_jump(v.iter().copied()), expected);
        }
    }
}
