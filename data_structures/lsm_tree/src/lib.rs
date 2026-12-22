//! LSM tree od nule, u memoriji: dnevnik, uređeni delovi bez spajanja, i
//! delovi koji se spajaju, sa Bloom filterom ispred svakog. Delovi „na disku“
//! su nizovi koji se posle pravljenja ne menjaju; pravih fajlova nema.

pub mod append_log;
pub mod lsm;
pub mod runs;

#[cfg(test)]
mod tests {
    use super::{append_log, lsm, runs};
    use std::collections::BTreeMap;

    fn next(seed: &mut u64) -> u64 {
        *seed ^= *seed << 13;
        *seed ^= *seed >> 7;
        *seed ^= *seed << 17;
        *seed
    }

    /// Isti niz operacija kroz našu strukturu i kroz `BTreeMap`.
    macro_rules! same_as_std {
        ($store:expr, $keys:expr, $steps:expr, $check:expr) => {{
            let (mut ours, mut std) = ($store, BTreeMap::new());
            let mut seed = 11;
            for step in 0..$steps {
                let key = next(&mut seed) % $keys;
                match next(&mut seed) % 10 {
                    0..5 => {
                        ours.insert(key, step);
                        std.insert(key, step);
                    }
                    5..8 => {
                        ours.remove(key);
                        std.remove(&key);
                    }
                    _ => {}
                }
                let other = next(&mut seed) % $keys;
                assert_eq!(ours.get(other), std.get(&other).copied());
                $check(&ours);
            }
            for key in 0..$keys {
                assert_eq!(ours.get(key), std.get(&key).copied());
            }
        }};
    }

    /// Svaki stariji deo je bar dvaput veći od sledećeg novijeg.
    fn halving(store: &lsm::Store) {
        assert!(store.sizes().windows(2).all(|w| w[0] >= 2 * w[1]));
    }

    #[test]
    fn same_as_btree_map() {
        for keys in [6, 40, 5_000] {
            same_as_std!(append_log::Store::default(), keys, 4_000, |_: &_| ());
            for limit in [1, 3, 64] {
                same_as_std!(runs::Store::new(limit), keys, 4_000, |_: &_| ());
                same_as_std!(lsm::Store::new(limit), keys, 30_000, halving);
            }
        }
    }

    /// Početni primer sa stranice: ključ dobija redni broj operacije.
    #[test]
    fn page_example() {
        const OPS: [i64; 9] = [40, 10, 30, 20, 50, 60, 10, -30, 70];
        macro_rules! fill {
            ($store:expr) => {{
                let mut store = $store;
                for (i, op) in OPS.into_iter().enumerate() {
                    match u64::try_from(op) {
                        Ok(key) => store.insert(key, i as u64 + 1),
                        Err(_) => store.remove(op.unsigned_abs()),
                    }
                }
                store
            }};
        }
        let log = fill!(append_log::Store::default());
        let runs = fill!(runs::Store::new(3));
        let lsm = fill!(lsm::Store::new(3));
        assert_eq!(
            [40, 30, 45].map(|k| log.find(k)),
            [(Some(1), 9), (None, 2), (None, 9)]
        );
        assert_eq!(
            [40, 30, 45].map(|k| runs.find(k)),
            [(Some(1), 3), (None, 1), (None, 3)]
        );
        assert_eq!(
            [40, 30, 45].map(|k| lsm.find(k)),
            [(Some(1), 1), (None, 1), (None, 0)]
        );
        assert_eq!((runs.sizes(), runs.written()), (vec![3, 3, 3], 9));
        assert_eq!((lsm.sizes(), lsm.written()), (vec![6, 3], 15));
    }

    /// Oznaka bačena pre dna: obrisan ključ se vrati iz najstarijeg dela.
    #[test]
    fn dropping_a_mark_early_revives_the_key() {
        let (bottom, middle, top) = ([(30, Some(1))], [(50, Some(2))], [(30, None)]);
        let wrong = lsm::merge(&middle, &top, true);
        assert_eq!(wrong, [(50, Some(2))]);
        assert_eq!(
            lsm::merge(&bottom, &wrong, true),
            [(30, Some(1)), (50, Some(2))]
        );
        let right = lsm::merge(&middle, &top, false);
        assert_eq!(right, [(30, None), (50, Some(2))]);
        assert_eq!(lsm::merge(&bottom, &right, true), [(50, Some(2))]);
    }

    /// Bez spajanja broj delova raste sa n, a sa spajanjem sa log n.
    #[test]
    fn number_of_parts() {
        let (mut plain, mut merged) = (runs::Store::new(100), lsm::Store::new(100));
        for key in 0..100_000 {
            plain.insert(key, key);
            merged.insert(key, key);
            halving(&merged);
        }
        assert_eq!(plain.sizes().len(), 1_000);
        assert_eq!(merged.sizes().len(), 6);
        assert_eq!(plain.written(), 100_000);
        // Svaki zapis je u proseku prepisan nekoliko puta, a ne hiljadu.
        assert!(merged.written() < 10 * 100_000, "{}", merged.written());
    }

    /// Filter skoro uvek uštedi pretragu dela u kome ključa nema.
    #[test]
    fn filter_skips_parts() {
        let mut store = lsm::Store::new(100);
        for key in 0..100_000 {
            store.insert(key * 2, key);
        }
        let looked: usize = (0..100_000).map(|k| store.find(2 * k + 1).1).sum();
        assert!(looked < 6 * 2_000, "{looked}");
        assert!((0..100_000).all(|k| store.get(2 * k) == Some(k)));
    }

    /// Sve obrisano: posle spajanja do dna ne ostaje ništa.
    #[test]
    fn everything_deleted() {
        let mut store = lsm::Store::new(4);
        (0..4).for_each(|k| store.insert(k, k));
        (0..4).for_each(|k| store.remove(k));
        assert!(store.sizes().is_empty());
    }
}
