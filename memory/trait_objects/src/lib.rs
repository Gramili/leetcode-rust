//! Box<dyn Trait>: pokazivač od dva dela, adresa podatka i adresa tabele metoda.

pub mod boxed;
pub mod mixed;
pub mod viewed;

#[cfg(test)]
mod tests {
    use super::mixed::{Area, Rect, Square};
    use super::*;
    use std::mem::{size_of, size_of_val};

    #[test]
    fn page_example() {
        assert_eq!(boxed::run(3), 9);
        assert_eq!(mixed::run(3), 9 + 6);
        assert_eq!(viewed::run(3), 9);
    }

    /// Običan Box je jedna adresa, a Box<dyn> i &dyn su dve.
    #[test]
    fn a_trait_object_is_two_addresses() {
        assert_eq!(size_of::<Box<Square>>(), 8);
        assert_eq!(size_of::<Box<dyn Area>>(), 16);
        assert_eq!(size_of::<&dyn Area>(), 16);
    }

    /// Veličina podatka se čita iz tabele, jer je tip više ne kaže.
    #[test]
    fn the_size_comes_from_the_table() {
        let shapes: [Box<dyn Area>; 2] =
            [Box::new(Square { side: 1 }), Box::new(Rect { a: 1, b: 1 })];
        assert_eq!(size_of_val(&*shapes[0]), 8);
        assert_eq!(size_of_val(&*shapes[1]), 16);
    }
}
