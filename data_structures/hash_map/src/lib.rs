//! Hash map od nule: ulančavanje, otvoreno adresiranje sa tragovima, i sa
//! vraćanjem ključeva unazad pri brisanju.

pub mod backshift;
pub mod chaining;
pub mod tombstones;

#[cfg(test)]
mod tests {
    use super::{backshift, chaining, tombstones};
    use std::collections::HashMap;

    fn next(seed: &mut u64) -> u64 {
        *seed ^= *seed << 13;
        *seed ^= *seed >> 7;
        *seed ^= *seed << 17;
        *seed
    }

    /// Isti niz operacija kroz našu tabelu i kroz `HashMap`.
    macro_rules! same_as_std {
        ($map:ty, $keys:expr, $spread:expr) => {{
            let (mut ours, mut std) = (<$map>::new(), HashMap::new());
            let mut seed = 11;
            for step in 0..200_000u64 {
                let key = next(&mut seed) % $keys * $spread;
                match next(&mut seed) % 10 {
                    0..4 => assert_eq!(ours.insert(key, step), std.insert(key, step)),
                    4..7 => assert_eq!(ours.remove(key), std.remove(&key)),
                    _ => assert_eq!(ours.get(key), std.get(&key).copied()),
                }
                assert_eq!(ours.len(), std.len());
            }
            for key in (0..$keys).map(|k| k * $spread) {
                assert_eq!(ours.get(key), std.get(&key).copied());
            }
        }};
    }

    #[test]
    fn chaining_matches_std() {
        same_as_std!(chaining::Map, 12, 1);
        same_as_std!(chaining::Map, 3_000, 1 << 20);
    }

    #[test]
    fn tombstones_match_std() {
        same_as_std!(tombstones::Map, 12, 1);
        same_as_std!(tombstones::Map, 3_000, 1 << 20);
    }

    #[test]
    fn backshift_matches_std() {
        same_as_std!(backshift::Map, 12, 1);
        same_as_std!(backshift::Map, 3_000, 1 << 20);
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        macro_rules! check {
            ($map:ty) => {{
                let mut m = <$map>::new();
                for (key, value) in [(5, 1), (18, 2), (10, 3), (31, 4)] {
                    assert_eq!(m.insert(key, value), None);
                }
                assert!(m.remove(18).is_some());
                assert_eq!(m.get(31), Some(4));
                assert_eq!(m.get(18), None);
                assert_eq!(m.len(), 3);
            }};
        }
        check!(chaining::Map);
        check!(tombstones::Map);
        check!(backshift::Map);
    }

    /// Tragovi se počiste i kad ključeva ne bude više.
    #[test]
    fn rebuild_without_growth() {
        let mut m = tombstones::Map::new();
        for key in 0..10_000 {
            m.insert(key, key);
            assert_eq!(m.remove(key), Some(key));
        }
        assert!(m.is_empty());
        assert_eq!(m.get(5), None);
    }

    /// Dva para od po osam bajtova i oznaka, zaokruženo na osam.
    #[test]
    fn slot_size() {
        assert_eq!(size_of::<Option<(u64, u64)>>(), 24);
    }

    /// Ključevi namešteni tako da svima početno mesto bude nulto.
    #[test]
    fn chosen_keys_share_one_home() {
        let multiplier = 0x9E37_79B9_7F4A_7C15u64;
        let inverse = (0..6).fold(1u64, |x, _| {
            x.wrapping_mul(2u64.wrapping_sub(multiplier.wrapping_mul(x)))
        });
        assert_eq!(multiplier.wrapping_mul(inverse), 1);
        // Proizvod je mali broj, pa su mu svi najviši bitovi nule.
        let keys: Vec<u64> = (0..1_000).map(|i: u64| i.wrapping_mul(inverse)).collect();
        assert!(keys.iter().all(|k| k.wrapping_mul(multiplier) >> 48 == 0));
    }
}
