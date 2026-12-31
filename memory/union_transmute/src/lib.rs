//! Unions and transmute: isti bajtovi pod drugim tipom, i kada to ne sme.
//!
//! Polje unije ne sme da bude vrednost koju neko mora da oslobodi:
//! ```compile_fail,E0740
//! union Value {
//!     num: u64,
//!     text: String,
//! }
//! ```
//!
//! Čitanje polja traži `unsafe`, a upis ne:
//! ```compile_fail,E0133
//! union Cell {
//!     num: u32,
//!     byte: u8,
//! }
//! let mut cell = Cell { num: 1000 };
//! cell.byte = 3;
//! let num = cell.num;
//! ```

pub mod bad_level;
pub mod checked_level;
pub mod one_place;
pub mod same_bytes;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::{ManuallyDrop, transmute};

    /// Brojevi na slici važe kad je najniži bajt prvi.
    #[test]
    #[cfg(target_endian = "little")]
    fn page_example() {
        assert_eq!(one_place::run(3), "4 771");
        assert_eq!(same_bytes::run(3), "259 259");
        assert_eq!(checked_level::run(3), "Ok(Mid) Err(3)");
        for n in 3..=9u8 {
            let num = 768 + u32::from(n);
            assert_eq!(one_place::run(n), format!("4 {num}"));
            let num = 256 + u32::from(n);
            assert_eq!(same_bytes::run(n), format!("{num} {num}"));
            assert_eq!(checked_level::run(n), format!("Ok(Mid) Err({n})"));
        }
    }

    /// Svih 256 bajtova: tačno tri su `Level`.
    #[test]
    fn only_three_bytes_are_levels() {
        use checked_level::Level;
        let good: Vec<u8> = (0..=255).filter(|&b| Level::try_from(b).is_ok()).collect();
        assert_eq!(good, [0, 1, 2]);
        for b in good {
            assert_eq!(Level::try_from(b).unwrap() as u8, b);
        }
    }

    /// Prvi neiskorišćen bajt prevodilac uzme za `None`. Nije obećano za
    /// `Level`: ako padne posle nadogradnje, treba ispraviti tekst.
    #[test]
    fn none_is_the_first_unused_byte() {
        use checked_level::Level;
        assert_eq!(size_of::<Option<Level>>(), 1);
        // SAFETY: jedan upisan bajt, a svaki u8 je ispravan.
        let byte = unsafe { transmute::<Option<Level>, u8>(None) };
        assert_eq!(byte, 3);
        // SAFETY: isto.
        let byte = unsafe { transmute::<Option<bool>, u8>(None) };
        assert_eq!(byte, 2);
    }

    /// Unija je velika kao najveće polje, a enum ima i oznaku.
    #[test]
    fn sizes() {
        #[allow(dead_code)]
        enum Tagged {
            Num(u32),
            Byte(u8),
        }
        assert_eq!(
            (size_of::<one_place::Cell>(), align_of::<one_place::Cell>()),
            (4, 4)
        );
        assert_eq!(size_of::<Tagged>(), 8);
        assert_eq!(size_of::<Result<checked_level::Level, u8>>(), 2);
    }

    /// Popravka za petu scenu: enum, ili polje koje se samo ne oslobađa.
    #[test]
    fn text_in_a_union_must_be_dropped_by_hand() {
        union Value {
            num: u64,
            text: ManuallyDrop<String>,
        }
        let mut value = Value {
            text: ManuallyDrop::new(String::from("Ana")),
        };
        // SAFETY: upisan je tekst, i posle ovoga se više ne čita.
        unsafe { ManuallyDrop::drop(&mut value.text) };
        value.num = 7;
        // SAFETY: sada je upisan broj.
        assert_eq!(unsafe { value.num }, 7);
        assert_eq!(size_of::<Value>(), size_of::<String>());
    }

    /// Bezbedne zamene iz tabele.
    #[test]
    fn safe_replacements() {
        assert_eq!(f32::from_bits(1.5_f32.to_bits()), 1.5);
        assert_eq!(char::from_u32(0xD800), None);
        assert_eq!(char::from_u32(0x10D), Some('č'));
        assert!(std::str::from_utf8(&std::hint::black_box([0xFF])).is_err());
    }
}
