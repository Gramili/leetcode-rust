//! Shared and exclusive borrows: pokazivač na tuđu vrednost, i dokle važi.

// `&String` je namerno: na slici pokazuje na promenljivu, a ne na slova.
#[allow(clippy::ptr_arg)]
pub mod shared;

pub mod exclusive;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(shared::run("hvala"), "hvala 5");
        assert_eq!(exclusive::run("hvala"), "hvala!");
    }

    /// Pozajmica pokazuje na promenljivu, i nema svoju memoriju na heap-u.
    #[test]
    fn a_borrow_points_at_the_variable() {
        let s = String::from("hvala");
        let first = &s;
        assert!(std::ptr::eq(first, &s));
        assert_eq!(size_of::<&String>(), size_of::<usize>());
    }

    /// Kapacitet je dovoljan, pa `push` ne seli tekst.
    #[test]
    fn no_move_when_there_is_room() {
        let mut s = String::with_capacity(6);
        s.push_str("hvala");
        let before = s.as_ptr();
        s.push('!');
        assert_eq!(s.as_ptr(), before);
        assert_eq!(s.capacity(), 6);
    }
}
