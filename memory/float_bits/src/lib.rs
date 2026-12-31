//! Floats in memory: znak, izložilac i značajni deo, i šta iz toga sledi.
//!
//! Pomeranje bitova ne postoji nad decimalnim brojem:
//! ```compile_fail,E0369
//! let x = -1.5_f32;
//! let sign = x >> 31;
//! ```

pub mod gap;
pub mod nan;
pub mod parts;
pub mod tenths;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(parts::run(3), "-1.5 * 2^0");
        assert_eq!(tenths::run(3), "0.30000000000000004 false 1");
        assert_eq!(gap::run(3), "2 16777216 16777220");
        assert_eq!(nan::run(3), "false true true 3");
    }

    /// Isti spisak stoji u `valid` stranice.
    #[test]
    fn answers_on_the_page() {
        let parts = [
            "-1 * 2^-1",
            "-1 * 2^0",
            "-1.5 * 2^0",
            "-1 * 2^1",
            "-1.25 * 2^1",
            "-1.5 * 2^1",
            "-1.75 * 2^1",
            "-1 * 2^2",
        ];
        let tenths = [
            "0.1 true 0",
            "0.2 true 0",
            "0.30000000000000004 false 1",
            "0.4 true 0",
            "0.5 true 0",
            "0.6 true 0",
            "0.7 true 0",
            "0.7999999999999999 false 1",
        ];
        let once = [0, 2, 4, 4, 4, 6, 8, 8];
        for (i, n) in (1..=8).enumerate() {
            assert_eq!(parts::run(n), parts[i]);
            assert_eq!(tenths::run(n), tenths[i]);
            let big = 16_777_216 + once[i];
            assert_eq!(gap::run(n), format!("2 16777216 {big}"));
            assert_eq!(nan::run(n), format!("false true true {n}"));
        }
    }

    /// Tri dela, sastavljena nazad, daju isti broj.
    #[test]
    fn the_parts_make_the_number() {
        for n in 1..=1000u32 {
            let text = parts::run(n);
            let (size, power) = text.split_once(" * 2^").unwrap();
            let size: f32 = size.parse().unwrap();
            assert!((1.0..2.0).contains(&size.abs()));
            let back = size * 2f32.powi(power.parse().unwrap());
            assert_eq!(back, n as f32 / -2.0);
        }
    }

    /// U memoriji je prvi bajt najnižih osam bitova (little endian).
    #[test]
    #[cfg(target_endian = "little")]
    fn bytes_in_memory() {
        assert_eq!((-1.5f32).to_bits(), 0xbfc0_0000);
        assert_eq!((-1.5f32).to_ne_bytes(), [0, 0, 0xc0, 0xbf]);
        assert_eq!((0.1f64 + 0.2).to_ne_bytes()[0], 0x34);
        assert_eq!(0.3f64.to_ne_bytes()[0], 0x33);
        assert_eq!((size_of::<f32>(), size_of::<f64>()), (4, 8));
    }

    /// Za koliko desetina se zbir poklopi, a za koliko ne.
    #[test]
    fn sometimes_equal() {
        let equal: Vec<u32> = (1..=8)
            .filter(|&n| tenths::run(n).ends_with("true 0"))
            .collect();
        assert_eq!(equal, [1, 2, 4, 5, 6, 7]);
    }

    /// Tačne vrednosti iz teksta, bez skraćivanja.
    #[test]
    fn what_is_really_stored() {
        let exact = "0.1000000000000000055511151231257827021181583404541015625";
        assert_eq!(format!("{:.55}", 0.1f64), exact);
        assert!(format!("{:.20}", 0.3f64).starts_with("0.29999999999999998"));
        assert_ne!(f64::from(0.1f32), 0.1);
    }

    /// Razmak do sledećeg broja raste sa brojem.
    #[test]
    fn the_gap_grows() {
        let gap = |x: f32| x.next_up() - x;
        assert_eq!(gap(1.0), f32::EPSILON);
        assert_eq!(gap(8_388_608.0), 1.0);
        assert_eq!(gap(16_777_216.0), 2.0);
        assert_eq!(16_777_216.0_f32.next_up().to_bits(), 0x4b80_0001);
        assert_eq!(gap(1e9), 64.0);
        let big = 9_007_199_254_740_992.0_f64;
        assert_eq!(big.next_up() - big, 2.0);
    }

    /// Posebne vrednosti: izložilac od samih jedinica ili samih nula.
    #[test]
    fn special_values() {
        assert_eq!(f32::INFINITY.to_bits(), 0x7f80_0000);
        assert_eq!(f32::NAN.to_bits() & 0x7f80_0000, 0x7f80_0000);
        assert_ne!(f32::NAN.to_bits() & 0x7f_ffff, 0);
        assert!(f32::from_bits(0x7f80_0001).is_nan());
        assert_eq!((-0.0f32).to_bits(), 0x8000_0000);
        assert_eq!(-0.0f32, 0.0);
        // Izložilac 0: jedinica ispred zareza se ne podrazumeva.
        let tiny = f32::from_bits(1);
        assert!(tiny > 0.0 && tiny.is_subnormal());
    }

    /// `as` menja vrednost u ceo broj, a `to_bits` samo čita iste bitove.
    #[test]
    fn cast_is_not_to_bits() {
        assert_eq!(1.5f32 as u32, 1);
        assert_eq!(1.5f32.to_bits(), 0x3fc0_0000);
        assert_eq!(f32::from_bits(0x3fc0_0000), 1.5);
    }
}
