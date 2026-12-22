//! TryFrom instead of as: poruke sa jednim bajtom za dužinu. `as` odseče
//! dužinu koja ne staje, `u8::try_from` je odbije, a sopstveni
//! `impl TryFrom` uz to poznaje i pravilo protokola.
//!
//! `From` postoji samo tamo gde pretvaranje uvek uspeva:
//!
//! ```
//! assert_eq!(u64::from(7_u32), 7);
//! assert_eq!(usize::from(7_u16), 7);
//! assert_eq!(f64::from(7_u32), 7.0);
//! ```
//!
//! ```compile_fail,E0277
//! let short = u8::from(300_usize);
//! ```
//!
//! Ni `usize::from(u32)` ne postoji, jer `usize` može da ima 16 bita:
//!
//! ```compile_fail,E0277
//! let place = usize::from(7_u32);
//! ```
//!
//! ```compile_fail,E0277
//! let wide = u64::from(7_usize);
//! ```
//!
//! `u64` u `f64` nije uvek tačno, pa nema `From`:
//!
//! ```compile_fail,E0277
//! let x = f64::from(7_u64);
//! ```
//!
//! A iz `f64` u ceo broj nema ni `TryFrom`:
//!
//! ```compile_fail,E0277
//! let n = i32::try_from(2.5_f64);
//! ```
//!
//! Ko napiše `From`, već ima i `TryFrom`, pa drugi `impl` smeta:
//!
//! ```compile_fail,E0119
//! struct Length(u8);
//! impl From<u8> for Length {
//!     fn from(n: u8) -> Self {
//!         Length(n)
//!     }
//! }
//! impl TryFrom<u8> for Length {
//!     type Error = ();
//!     fn try_from(n: u8) -> Result<Self, ()> {
//!         Ok(Length(n))
//!     }
//! }
//! ```
//!
//! Van modula se `Length` ne pravi mimo provere:
//!
//! ```compile_fail,E0603
//! let length = pat_try_from_conversion::own_type::Length(0);
//! ```

pub mod own_type;
pub mod with_as;
pub mod with_try_from;

#[cfg(test)]
mod tests {
    use super::own_type::{BadLength, Length};
    use super::{own_type, with_as, with_try_from};
    use std::num::NonZeroU8;

    /// Poruke zadatih dužina: prva od slova a, druga od slova b...
    fn bodies(lengths: &[usize]) -> Vec<String> {
        let letters = ["a", "b", "c", "d"];
        let pairs = lengths.iter().zip(letters);
        pairs.map(|(&n, letter)| letter.repeat(n)).collect()
    }

    fn refs(bodies: &[String]) -> Vec<&str> {
        bodies.iter().map(String::as_str).collect()
    }

    fn read(stream: &[u8]) -> Vec<usize> {
        with_as::decode(stream).iter().map(|b| b.len()).collect()
    }

    #[test]
    fn page_example() {
        let all = bodies(&[5, 300, 8]);
        let stream = with_as::encode(&refs(&all));
        // Druga poruka ima dužinu 44, pa se njen tekst čita kao dužina.
        assert_eq!(read(&stream), [5, 44, 98, 98, 67]);
        assert_eq!(
            with_try_from::encode(&refs(&all)).unwrap_err().to_string(),
            "out of range integral type conversion attempted"
        );
        assert_eq!(own_type::encode(&refs(&all)), Err(BadLength(300)));
        assert_eq!(BadLength(300).to_string(), "dužina 300 nije od 1 do 255");
    }

    /// 256 se odseče na nulu, a nula znači kraj: nestane sve.
    #[test]
    fn exactly_256_ends_the_stream() {
        let all = bodies(&[256, 7]);
        assert!(read(&with_as::encode(&refs(&all))).is_empty());
        assert!(with_try_from::encode(&refs(&all)).is_err());
    }

    /// Nula staje u u8, pa je u8::try_from propusti; dogovor je zabranjuje.
    #[test]
    fn zero_fits_the_type_but_not_the_protocol() {
        let all = bodies(&[5, 0, 8]);
        let stream = with_try_from::encode(&refs(&all)).unwrap();
        assert_eq!(read(&stream), [5]);
        assert_eq!(own_type::encode(&refs(&all)), Err(BadLength(0)));
    }

    /// Za svaku dužinu: ono što Length primi, čitač vrati isto.
    #[test]
    fn accepted_lengths_come_back() {
        for n in 0..=600 {
            let all = bodies(&[n, 3]);
            let made = own_type::encode(&refs(&all));
            assert_eq!(made.is_ok(), (1..=255).contains(&n));
            if let Ok(stream) = made {
                assert_eq!(read(&stream), [n, 3]);
                assert_eq!(stream, with_as::encode(&refs(&all)));
            }
        }
    }

    /// Dužina je u bajtovima, a ne u slovima.
    #[test]
    fn length_counts_bytes() {
        let text = "č".repeat(200);
        assert_eq!((text.chars().count(), text.len()), (200, 400));
        assert_eq!(own_type::encode(&[&text]), Err(BadLength(400)));
    }

    #[test]
    fn what_as_does() {
        assert_eq!(300_usize as u8, 44);
        assert_eq!(-1_i32 as usize, usize::MAX);
        assert_eq!(3_000_000_000_u32 as i32, -1_294_967_296);
        assert_eq!((3.9_f64 as i32, -3.9_f64 as i32), (3, -3));
        assert_eq!((-1.0_f64 as u8, 1e20_f64 as i32), (0, i32::MAX));
        assert_eq!(std::hint::black_box(f64::NAN) as i32, 0);
        let big = (1_u64 << 53) + 1;
        assert_eq!(big as f64 as u64, big - 1);
        assert_eq!(16_777_217_i32 as f32, 16_777_216.0);
    }

    /// Kad se niži bitovi traže namerno, `as` je tačan zapis.
    #[test]
    fn as_on_purpose() {
        let hash = 0x1234_5678_u32;
        assert_eq!(hash as u8, 0x78);
        assert_eq!(hash.to_le_bytes()[0], hash as u8);
        enum Level {
            Low = 1,
            High = 9,
        }
        assert_eq!((Level::Low as u8, Level::High as u8), (1, 9));
        assert_eq!(('A' as u32, 97_u8 as char), (65, 'a'));
        const fn wide(n: u32) -> u64 {
            n as u64
        }
        const WIDE: u64 = wide(7);
        assert_eq!(WIDE, 7);
    }

    /// Provera pre `as`, kakvu f64 traži jer nema TryFrom.
    #[test]
    fn float_needs_a_hand_written_check() {
        fn whole(x: f64) -> Option<i32> {
            let range = f64::from(i32::MIN)..=f64::from(i32::MAX);
            (x.fract() == 0.0 && range.contains(&x)).then_some(x as i32)
        }
        assert_eq!(whole(2147483647.0), Some(i32::MAX));
        assert_eq!(whole(2147483648.0), None);
        assert_eq!((whole(2.5), whole(-7.0)), (None, Some(-7)));
        assert_eq!((whole(f64::NAN), whole(f64::INFINITY)), (None, None));
        // Za i64 ista provera propušta jedan broj previše.
        assert_eq!(i64::MAX as f64, 9_223_372_036_854_775_808.0);
    }

    #[test]
    #[allow(clippy::unnecessary_fallible_conversions)]
    fn standard_conversions() {
        assert_eq!(NonZeroU8::new(0), None);
        assert!(NonZeroU8::try_from(0_u8).is_err());
        assert_eq!(char::from_u32(0xD800), None);
        assert!(u8::try_from('č').is_err());
        // From daje i Into i TryFrom, čija greška nema nijednu vrednost.
        let wide: Result<u32, std::convert::Infallible> = 7_u8.try_into();
        assert_eq!(wide, Ok(7));
        fn byte(n: impl TryInto<Length>) -> Option<u8> {
            n.try_into().ok().map(u8::from)
        }
        let ready = Length::try_from(9).unwrap();
        assert_eq!((byte(9), byte(ready), byte(0)), (Some(9), Some(9), None));
        assert_eq!(Length::try_from(9).map(u8::from), Ok(9));
    }
}
