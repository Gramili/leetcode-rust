//! Struct layout and padding: gde je koje polje i zašto između njih ima praznih bajtova.

pub mod as_written;
pub mod by_size;
pub mod rust_order;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::{align_of, offset_of, size_of};

    #[test]
    fn page_example() {
        assert_eq!(as_written::run(3), 72);
        assert_eq!(by_size::run(3), 48);
        assert_eq!(rust_order::run(3), 48);
    }

    /// Mesta polja sa slike. Za `repr(C)` su propisana.
    #[test]
    fn offsets_with_repr_c() {
        use as_written::Item as A;
        use by_size::Item as B;
        assert_eq!(offset_of!(A, on), 0);
        assert_eq!(offset_of!(A, id), 8);
        assert_eq!(offset_of!(A, lv), 16);
        assert_eq!((size_of::<A>(), align_of::<A>()), (24, 8));
        assert_eq!(offset_of!(B, id), 0);
        assert_eq!(offset_of!(B, on), 8);
        assert_eq!(offset_of!(B, lv), 9);
        assert_eq!(size_of::<B>(), 16);
    }

    /// Ovo nije obećano: prevodilac sme da promeni raspored. Ako test
    /// padne posle nadogradnje, treba ispraviti sliku, a ne kod.
    #[test]
    fn offsets_chosen_by_this_compiler() {
        use rust_order::Item as R;
        assert_eq!(offset_of!(R, id), 0);
        assert_eq!(offset_of!(R, lv), 8);
        assert_eq!(offset_of!(R, on), 9);
        assert_eq!(size_of::<R>(), 16);
    }

    #[test]
    fn packed_has_no_gaps() {
        #[repr(C, packed)]
        #[allow(dead_code)]
        struct P {
            on: bool,
            id: u64,
            lv: u8,
        }
        assert_eq!((size_of::<P>(), align_of::<P>()), (10, 1));
        assert_eq!((offset_of!(P, id), offset_of!(P, lv)), (1, 9));
    }
}
