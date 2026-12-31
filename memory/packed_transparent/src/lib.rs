//! repr(packed) and repr(transparent): zapis bez praznih bajtova i
//! omotač koji je u memoriji isto što i ono u njemu.
//!
//! Metoda koja prima `&self` pravi pogled, i kad se `&` ne vidi:
//! ```compile_fail,E0793
//! #[repr(C, packed)]
//! struct Row { kind: u8, amount: u32 }
//! let row = Row { kind: 1, amount: 500 };
//! let text = row.amount.to_string();
//! ```
//! Isto i `assert_eq!`:
//! ```compile_fail,E0793
//! #[repr(C, packed)]
//! struct Row { kind: u8, amount: u32 }
//! let row = Row { kind: 1, amount: 500 };
//! assert_eq!(row.amount, 500);
//! ```
//! I stariji put do adrese polja ide kroz pogled:
//! ```compile_fail,E0793
//! #[repr(C, packed)]
//! struct Row { kind: u8, amount: u32 }
//! let mut row = Row { kind: 1, amount: 500 };
//! let at = &mut row.amount as *mut u32;
//! ```
//! Poređenje, računanje i metoda koja prima `self` rade sa kopijom:
//! ```
//! #[repr(C, packed)]
//! struct Row { kind: u8, amount: u32 }
//! let mut row = Row { kind: 1, amount: 500 };
//! row.amount += 1;
//! assert!(row.amount == 501 && row.amount.max(900) == 900);
//! assert_eq!({ row.amount }.to_string(), "501");
//! ```
//! `derive` radi kad su polja `Copy`, a sa `String`-om ne:
//! ```
//! #[repr(C, packed)]
//! #[derive(Debug, Clone, Copy, PartialEq)]
//! struct Row { kind: u8, amount: u32 }
//! let row = Row { kind: 1, amount: 500 };
//! assert_eq!(format!("{row:?}"), "Row { kind: 1, amount: 500 }");
//! ```
//! ```compile_fail,E0507
//! #[repr(C, packed)]
//! #[derive(Debug)]
//! struct Row { kind: u8, name: String }
//! ```
//! `packed` i `align` ne idu zajedno:
//! ```compile_fail,E0587
//! #[repr(packed, align(8))]
//! struct Row { kind: u8, amount: u32 }
//! ```
//! `transparent` dozvoljava samo jedno polje koje zauzima mesto:
//! ```compile_fail,E0690
//! #[repr(transparent)]
//! struct Cents { amount: u32, kind: u8 }
//! ```

pub mod from_bytes;
pub mod packed_copy;
pub mod raw_pointer;
pub mod transparent;

#[cfg(test)]
mod tests {
    use super::*;
    use std::marker::PhantomData;
    use std::mem::{align_of, offset_of, size_of};

    #[test]
    fn page_example() {
        let nums = [500, 120, 70];
        assert_eq!(packed_copy::run(&nums), "690 15");
        assert_eq!(raw_pointer::run(&nums), "500 501");
        assert_eq!(from_bytes::run(&nums), "500 15 24");
        assert_eq!(transparent::run(&nums), "690 true");
    }

    /// Tabela sa stranice: veličina, poravnanje i mesto iznosa.
    #[test]
    #[allow(dead_code)]
    fn sizes_in_the_table() {
        use packed_copy::Row as Packed;
        #[repr(C)]
        struct InC {
            kind: u8,
            amount: u32,
        }
        #[repr(C, packed(2))]
        struct ByTwo {
            kind: u8,
            amount: u32,
        }
        macro_rules! layout {
            ($t:ty) => {
                (size_of::<$t>(), align_of::<$t>(), offset_of!($t, amount))
            };
        }
        assert_eq!(layout!(Packed), (5, 1, 1));
        assert_eq!(layout!(ByTwo), (6, 2, 2));
        assert_eq!(layout!(InC), (8, 4, 4));
    }

    /// Nije obećano: ovaj prevodilac iznos stavlja ispred vrste.
    #[test]
    fn order_chosen_by_this_compiler() {
        use from_bytes::Row;
        assert_eq!((size_of::<Row>(), align_of::<Row>()), (8, 4));
        assert_eq!(offset_of!(Row, amount), 0);
        assert_eq!(offset_of!(Row, kind), 4);
    }

    /// Prazni bajtovi unutar polja ostaju: packed važi za jedan nivo.
    #[test]
    #[allow(dead_code)]
    fn packed_does_not_reach_inside_a_field() {
        #[repr(C)]
        struct Inner {
            kind: u8,
            amount: u32,
        }
        #[repr(C, packed)]
        struct Outer {
            flag: u8,
            inner: Inner,
        }
        assert_eq!((size_of::<Outer>(), offset_of!(Outer, inner)), (9, 1));
    }

    /// Oznaka tipa ne zauzima ništa, pa sme uz jedino pravo polje.
    #[test]
    #[allow(dead_code)]
    fn transparent_allows_a_marker() {
        #[repr(transparent)]
        struct Tagged<T>(u32, PhantomData<T>);
        assert_eq!(size_of::<Tagged<String>>(), 4);
        assert_eq!(align_of::<Tagged<String>>(), align_of::<u32>());
        assert_eq!(size_of::<transparent::Cents>(), 4);
    }

    #[test]
    fn wrapping_keeps_every_value() {
        for n in 0..50u32 {
            let own: Vec<u32> = (0..n).map(|i| i * 7).collect();
            let cents = transparent::wrap(&own);
            assert_eq!(cents.len(), own.len());
            assert!(cents.iter().zip(&own).all(|(c, x)| c.0 == *x));
        }
    }
}
