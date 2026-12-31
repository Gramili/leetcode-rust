//! Numbers in bytes: negativni brojevi, red bajtova, i šta `as` odbaci.
//!
//! Broj bez znaka nema svoj minus:
//! ```compile_fail,E0600
//! let right = 3_u32;
//! let left = -right;
//! ```

pub mod byte_order;
pub mod cut;
pub mod negative;
pub mod one_adder;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(negative::run(3), "-3 253 11111101");
        assert_eq!(one_adder::run(3), "1 1 -127 true");
        assert_eq!(byte_order::run(3), "3 259 50397184");
        assert_eq!(cut::run(3), "194 194 -62 false");
    }

    /// Isti spisak stoji u `valid` stranice.
    #[test]
    fn answers_on_the_page() {
        let bits = [
            "11111111", "11111110", "11111101", "11111100", "11111011", "11111010", "11111001",
            "11111000",
        ];
        let adder = [
            "255 -1 127 false",
            "0 0 -128 true",
            "1 1 -127 true",
            "2 2 -126 true",
            "3 3 -125 true",
            "4 4 -124 true",
            "5 5 -123 true",
            "6 6 -122 true",
        ];
        let bad = [
            16842752, 33619968, 50397184, 67174400, 83951616, 100728832, 117506048, 134283264,
        ];
        let cut = [
            "150 150 -106 true",
            "44 44 44 false",
            "194 194 -62 false",
            "88 88 88 false",
            "238 238 -18 false",
            "132 132 -124 false",
            "26 26 26 false",
            "176 176 -80 false",
        ];
        for i in 0..8 {
            let n = i as u8 + 1;
            let want = format!("-{n} {} {}", 256 - i32::from(n), bits[i]);
            assert_eq!(negative::run(n), want);
            assert_eq!(one_adder::run(n), adder[i]);
            let want = format!("{n} {} {}", 256 + i32::from(n), bad[i]);
            assert_eq!(byte_order::run(n.into()), want);
            assert_eq!(cut::run(n.into()), cut[i]);
        }
    }

    /// „Obrni sve bitove i dodaj 1“ važi za svaki `i8`, i za -128.
    #[test]
    fn flip_and_add_one() {
        for x in i8::MIN..=i8::MAX {
            assert_eq!((!x).wrapping_add(1), x.wrapping_neg());
        }
        assert_eq!(i8::MIN.wrapping_neg(), i8::MIN);
        assert_eq!(i8::MIN.checked_neg(), None);
        assert_eq!(i8::MIN.checked_abs(), None);
        assert_eq!(i8::MIN.unsigned_abs(), 128);
        assert_eq!((-1_i8) as u8, 255);
    }

    /// Prvo mesto sleva vredi -128, a ostala kao kod broja bez znaka.
    #[test]
    fn the_first_bit_weighs_minus_128() {
        for x in i8::MIN..=i8::MAX {
            let bits = x as u8;
            let rest: i32 = (0..7).map(|k| i32::from(bits >> k & 1) << k).sum();
            assert_eq!(rest - 128 * i32::from(bits >> 7), i32::from(x));
        }
    }

    /// Sabiranje i množenje daju iste bitove za oba tipa.
    #[test]
    fn same_bits_for_both_types() {
        for a in 0..=255u8 {
            for b in 0..=255u8 {
                let (x, y) = (a as i8, b as i8);
                assert_eq!(a.wrapping_add(b), x.wrapping_add(y) as u8);
                assert_eq!(a.wrapping_sub(b), x.wrapping_sub(y) as u8);
                assert_eq!(a.wrapping_mul(b), x.wrapping_mul(y) as u8);
            }
        }
        // Deljenje, poređenje i pomeranje udesno nisu isti.
        assert_eq!((254_u8 / 2, -2_i8 / 2), (127, -1));
        let (a, b) = (std::hint::black_box(254_u8), std::hint::black_box(-2_i8));
        assert!(a > 1 && b < 1);
        assert_eq!((254_u8 >> 1, -2_i8 >> 1), (127, -1));
    }

    /// Na ovom procesoru je u memoriji najniži bajt prvi.
    #[test]
    #[cfg(target_endian = "little")]
    fn order_in_memory() {
        assert_eq!(259_u32.to_ne_bytes(), [3, 1, 0, 0]);
        assert_eq!(259_u32.to_be_bytes(), [0, 0, 1, 3]);
        assert_eq!(259_u32.swap_bytes(), 50_397_184);
        assert_eq!((-3_i32).to_le_bytes(), [253, 255, 255, 255]);
    }

    /// Sa najvišim bajtom napred, red bajtova je i red brojeva.
    #[test]
    fn big_endian_sorts_like_numbers() {
        let numbers = [0_u32, 1, 255, 256, 259, 65_536, u32::MAX];
        assert!(numbers.map(u32::to_be_bytes).is_sorted());
        assert!(!numbers.map(u32::to_le_bytes).is_sorted());
    }

    /// `as` od decimalnog broja staje na granici, ne odbacuje bitove.
    #[test]
    fn floats_stop_at_the_limit() {
        assert_eq!((450.0_f32 as u8, -5.0_f32 as u8), (255, 0));
        assert_eq!(std::hint::black_box(f32::NAN) as u8, 0);
        assert_eq!(
            (3_u32.wrapping_neg(), 0_u32.checked_signed_diff(3)),
            (4_294_967_293, Some(-3))
        );
        assert_eq!(10_u32.checked_add_signed(-3), Some(7));
        assert_eq!(2_u32.checked_add_signed(-3), None);
    }
}
