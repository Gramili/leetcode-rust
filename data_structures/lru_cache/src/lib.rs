//! LRU cache od nule: niz uređen po upotrebi, mapa sa rednim brojem
//! upotrebe, i mapa sa dvostruko povezanom listom.

pub mod linked;
pub mod recency_vec;
pub mod stamps;

#[cfg(test)]
mod tests {
    use super::{linked, recency_vec, stamps};
    use std::collections::VecDeque;

    fn next(seed: &mut u64) -> u64 {
        *seed ^= *seed << 13;
        *seed ^= *seed >> 7;
        *seed ^= *seed << 17;
        *seed
    }

    /// Najprostiji tačan oblik: red parova, najnoviji je na početku.
    struct Model(VecDeque<(u64, u64)>, usize);

    impl Model {
        fn get(&mut self, key: u64) -> Option<u64> {
            let at = self.0.iter().position(|e| e.0 == key)?;
            let entry = self.0.remove(at)?;
            self.0.push_front(entry);
            Some(entry.1)
        }
        fn put(&mut self, key: u64, value: u64) -> Option<(u64, u64)> {
            if self.get(key).is_some() {
                self.0[0].1 = value;
                return None;
            }
            self.0.push_front((key, value));
            if self.0.len() > self.1 {
                self.0.pop_back()
            } else {
                None
            }
        }
    }

    macro_rules! same_as_model {
        ($cache:ty, $capacity:expr, $keys:expr, $steps:expr) => {{
            let mut ours = <$cache>::new($capacity);
            let mut model = Model(VecDeque::new(), $capacity);
            let mut seed = 7;
            for step in 0..$steps {
                let key = next(&mut seed) % $keys;
                if next(&mut seed) % 2 == 0 {
                    assert_eq!(ours.get(key), model.get(key));
                } else {
                    assert_eq!(ours.put(key, step), model.put(key, step));
                }
                assert_eq!(ours.len(), model.0.len());
                assert!(ours.len() <= $capacity);
                // Ceo redosled, a ne samo odgovor.
                if step % 64 == 0 || $capacity < 8 {
                    let keys = model.0.iter().rev().map(|e| e.0);
                    assert!(ours.keys().into_iter().eq(keys));
                }
            }
        }};
    }

    macro_rules! all_sizes {
        ($name:ident, $cache:ty) => {
            #[test]
            fn $name() {
                same_as_model!($cache, 1, 3, 20_000);
                same_as_model!($cache, 2, 5, 20_000);
                same_as_model!($cache, 5, 8, 50_000);
                same_as_model!($cache, 100, 160, 100_000);
                // Keš u koji stane sve nikad ništa ne izbaci.
                same_as_model!($cache, 50, 50, 20_000);
            }
        };
    }
    all_sizes!(recency_vec_matches, recency_vec::Cache);
    all_sizes!(stamps_match, stamps::Cache);
    all_sizes!(linked_matches, linked::Cache);

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        macro_rules! check {
            ($cache:ty) => {{
                let mut c = <$cache>::new(3);
                assert_eq!(c.put(1, 10), None);
                assert_eq!(c.put(2, 20), None);
                assert_eq!(c.put(3, 30), None);
                assert_eq!(c.get(1), Some(10));
                // Ključ 1 je upravo čitan, pa ispada 2, a ne on.
                assert_eq!(c.put(4, 40), Some((2, 20)));
                assert_eq!(c.get(2), None);
                assert_eq!(c.keys(), [3, 1, 4]);
            }};
        }
        check!(recency_vec::Cache);
        check!(stamps::Cache);
        check!(linked::Cache);
    }

    /// Brojevi iz odeljka o memoriji.
    #[test]
    fn node_size() {
        assert_eq!(size_of::<(u64, u64)>(), 16);
        assert_eq!(size_of::<(u64, u64, u32, u32)>(), 24);
        assert_eq!(size_of::<(u64, u32)>(), 16);
    }
}
