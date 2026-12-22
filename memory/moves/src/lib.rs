//! Move, clone and copy: šta se od `String`-a prepisuje, a šta ostaje.

pub mod cloning;
pub mod copying;
pub mod moving;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(moving::run("hvala"), "hvala!");
        assert_eq!(cloning::run("hvala"), "hvala hvala?");
        assert_eq!(copying::run("hvala"), "5 6");
    }

    /// Posle premeštanja je adresa slova ista, a posle kopiranja nova.
    #[test]
    fn a_move_keeps_the_address() {
        let a = String::from("hvala");
        let before = a.as_ptr();
        let b = a;
        assert_eq!(b.as_ptr(), before);
        let c = b.clone();
        assert_ne!(c.as_ptr(), before);
    }

    /// Ono što je na stack-u: adresa, dužina i kapacitet.
    #[test]
    #[cfg(target_pointer_width = "64")]
    fn a_string_is_three_words() {
        assert_eq!(size_of::<String>(), 24);
        assert_eq!(String::from("hvala").capacity(), 5);
        assert_eq!(String::from("hvala").clone().capacity(), 5);
    }

    /// Dvostruko mesto, a najmanje 8 bajtova.
    #[test]
    fn push_after_clone() {
        for n in 1..=8 {
            let mut b = "a".repeat(n).clone();
            assert_eq!(b.capacity(), n);
            b.push('?');
            assert_eq!(b.capacity(), (2 * n).max(8));
        }
    }
}
