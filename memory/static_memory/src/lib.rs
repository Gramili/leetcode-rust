//! Static memory: slova i brojači koji su deo samog programa.

pub mod copied;
pub mod counter;
pub mod literal;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(literal::run(3), "gla");
        assert_eq!(copied::run(3), "gla!");
        assert_eq!(counter::run(3), 3);
    }

    /// Dva pogleda na isti tekst imaju istu adresu.
    #[test]
    fn copying_a_slice_copies_the_address() {
        let word = "glasno";
        let same = word;
        assert_eq!(word.as_ptr(), same.as_ptr());
        let copy = word.to_string();
        assert_ne!(word.as_ptr(), copy.as_ptr());
    }

    /// Kopija ima tačno toliko mesta, a `push` je seli.
    #[test]
    fn push_after_copy() {
        for n in 1..=6 {
            let mut s = "glasno"[..n].to_string();
            assert_eq!(s.capacity(), n);
            s.push('!');
            assert_eq!(s.capacity(), (2 * n).max(8));
        }
    }
}
