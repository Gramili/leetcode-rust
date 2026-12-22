//! for loop: v, &v and &mut v: ko je vlasnik elemenata u petlji.

pub mod consuming;
pub mod mutable;
pub mod shared;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(shared::run(&["ana", "marko"]), "8 2");
        assert_eq!(mutable::run(&["ana", "ivo"]), "ana! ivo!");
        assert_eq!(consuming::run(&["ana", "marko", "iva"]), "marko");
        assert_eq!(consuming::run(&["ana", "ivo"]), "ana");
    }

    /// `push` u pun tekst ga seli na mesto za bar 8 bajtova.
    #[test]
    fn push_grows_a_full_string() {
        for n in 1..=6 {
            let mut w = "a".repeat(n);
            w.push('!');
            assert_eq!(w.capacity(), (2 * n).max(8));
        }
    }

    /// Sačuvana reč nije prepisana: adresa slova je ista.
    #[test]
    fn a_kept_word_is_not_copied() {
        let v = vec![String::from("ana")];
        let before = v[0].as_ptr();
        let kept = v.into_iter().next().unwrap();
        assert_eq!(kept.as_ptr(), before);
    }
}
