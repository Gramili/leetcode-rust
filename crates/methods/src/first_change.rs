//! Prvi broj od koga skupa provera odgovara „da“, uz što manje provera.

use std::ops::RangeInclusive;

/// Najmanji broj iz opsega za koji `check` vraća `true`, ili `None` kad takvog
/// nema. Kad jednom postane `true`, mora tako i da ostane do kraja opsega.
/// Isti broj se nikad ne proverava dvaput.
pub fn first_true(range: RangeInclusive<u64>, mut check: impl FnMut(u64) -> bool) -> Option<u64> {
    let (mut low, mut high) = range.into_inner();
    let mut found = None;
    while low <= high {
        // Ne (low + high) / 2: zbir ume da pređe najveći broj.
        let middle = low + (high - low) / 2;
        if check(middle) {
            found = Some(middle);
            if middle == low {
                break;
            }
            high = middle - 1;
        } else {
            if middle == high {
                break;
            }
            low = middle + 1;
        }
    }
    found
}

/// Isto, kad gornja granica nije poznata ili je odgovor verovatno blizu `start`:
/// korak se udvostručuje dok `check` ne odgovori „da“, pa se polovi samo
/// poslednji skok. `None` tek kad ni najveći `u64` ne prolazi, a do tada se
/// proveravaju i ogromne vrednosti.
pub fn first_true_from(start: u64, mut check: impl FnMut(u64) -> bool) -> Option<u64> {
    let (mut low, mut probe, mut step) = (start, start, 1u64);
    while !check(probe) {
        low = probe.checked_add(1)?;
        probe = probe.saturating_add(step);
        step = step.saturating_mul(2);
    }
    if probe == low {
        return Some(probe);
    }
    first_true(low..=probe - 1, check).or(Some(probe))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn agrees_with_asking_one_by_one() {
        for low in 0..12u64 {
            for high in low..40 {
                for change in 0..42 {
                    let slow = (low..=high).find(|&v| v >= change);
                    let mut asked = Vec::new();
                    let fast = first_true(low..=high, |v| {
                        assert!((low..=high).contains(&v));
                        asked.push(v);
                        v >= change
                    });
                    assert_eq!(fast, slow);
                    let count = asked.len();
                    asked.sort_unstable();
                    asked.dedup();
                    assert_eq!(asked.len(), count, "ista provera dvaput");
                }
            }
            for change in 0..200 {
                let found = first_true_from(low, |v| v >= change);
                assert_eq!(found, Some(change.max(low)));
            }
        }
    }

    #[test]
    fn counts_the_checks() {
        // Najviše log₂ n provera; skokovi najviše oko dvaput toliko.
        for change in [1, 2, 77, 500_000, 999_999, 1_000_000] {
            let (mut halving, mut leaping) = (0, 0);
            let a = first_true(1..=1_000_000, |v| {
                halving += 1;
                v >= change
            });
            let b = first_true_from(1, |v| {
                leaping += 1;
                v >= change
            });
            assert_eq!((a, b), (Some(change), Some(change)));
            assert!(halving <= 20 && leaping <= 41, "{halving} {leaping}");
        }
    }

    #[test]
    fn survives_the_edges() {
        assert_eq!(first_true(0..=u64::MAX, |v| v == u64::MAX), Some(u64::MAX));
        assert_eq!(first_true(0..=u64::MAX, |_| true), Some(0));
        assert_eq!(first_true(0..=u64::MAX, |_| false), None);
        assert_eq!(first_true(RangeInclusive::new(5, 4), |_| true), None);
        assert_eq!(first_true_from(u64::MAX, |_| true), Some(u64::MAX));
        assert_eq!(first_true_from(3, |_| false), None);
        assert_eq!(first_true_from(0, |v| v == u64::MAX), Some(u64::MAX));
    }

    #[test]
    fn misses_when_the_answer_flips_back() {
        // Ispravno od 40 do 59, pa opet neispravno: uslov nije ispunjen.
        let check = |v| (40..60).contains(&v);
        assert_eq!(first_true(0..=1000, check), None);
        assert_eq!((0..=1000).find(|&v| check(v)), Some(40));
    }
}
