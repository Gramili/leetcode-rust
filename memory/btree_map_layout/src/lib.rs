//! BTreeMap in memory: do jedanaest ključeva u jednom bloku, i šta biva sa dvanaestim.
//!
//! Vrednost sme da se menja u mestu, a ključ ne:
//! ```compile_fail,E0594
//! let mut map = std::collections::BTreeMap::from([(1, 10)]);
//! for (key, value) in map.iter_mut() {
//!     *value += 1;
//!     *key += 50;
//! }
//! ```
//! Ključ se menja tako što se par izvadi i vrati pod novim ključem:
//! ```
//! let mut map = std::collections::BTreeMap::from([(1, 10), (2, 20)]);
//! if let Some(value) = map.remove(&1) {
//!     map.insert(51, value);
//! }
//! assert_eq!(map.into_iter().collect::<Vec<_>>(), [(2, 20), (51, 10)]);
//! ```

pub mod big_values;
pub mod lookup;
pub mod merging;
pub mod splitting;

/// Brojevi `1..=11` i raspored čvorova su iz koda biblioteke uz Rust 1.91. Dokumentacija ih ne
/// obećava, pa testovi ovde čuvaju sliku sa stranice, a ne pravilo.
#[cfg(test)]
mod tests {
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::collections::BTreeMap;

    /// Traženo puta, oslobođeno puta, traženo bajtova.
    type Counts = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Counts> = const { Cell::new((0, 0, 0)) });

    struct Counting;
    // SAFETY: sve se predaje sistemskom alokatoru; brojač ne traži memoriju.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (a, f, b) = SEEN.get();
            SEEN.set((a + 1, f, b + layout.size()));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            let (a, f, b) = SEEN.get();
            SEEN.set((a, f + 1, b));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    fn counted<T>(work: impl FnOnce() -> T) -> (T, Counts) {
        let before = SEEN.get();
        let out = work();
        let after = SEEN.get();
        (
            out,
            (after.0 - before.0, after.1 - before.1, after.2 - before.2),
        )
    }

    /// Ključevi po čvorovima, redom obilaska: susedi u istom nizu su na razmaku jednog ključa.
    fn nodes(map: &BTreeMap<i32, i32>) -> Vec<Vec<i32>> {
        let mut out: Vec<Vec<i32>> = Vec::new();
        let mut last = 0;
        for key in map.keys() {
            let place = std::ptr::from_ref(key).addr();
            match out.last_mut() {
                Some(node) if place == last + size_of::<i32>() => node.push(*key),
                _ => out.push(vec![*key]),
            }
            last = place;
        }
        out
    }

    fn range(from: i32, to: i32) -> Vec<i32> {
        (from..=to).collect()
    }

    #[test]
    fn page_example() {
        for n in 12..=18 {
            assert_eq!(splitting::run(n), 10 * n);
            assert_eq!(lookup::run(n), 90);
            assert_eq!(merging::run(n), (12..=n).sum::<i32>() * 10);
            assert_eq!(big_values::run(n), 1032);
        }
    }

    /// Jedanaest ključeva deli jedan blok, a dvanaesti traži još dva.
    #[test]
    fn the_twelfth_key_splits() {
        assert_eq!(size_of::<BTreeMap<i32, i32>>(), 24);
        let (mut map, new) = counted(BTreeMap::new);
        assert_eq!(new, (0, 0, 0));
        let (_, first) = counted(|| map.insert(1, 10));
        assert_eq!(first, (1, 0, 104));
        for key in 2..=11 {
            assert_eq!(counted(|| map.insert(key, key * 10)).1, (0, 0, 0));
        }
        assert_eq!(nodes(&map), [range(1, 11)]);
        let (_, twelfth) = counted(|| map.insert(12, 120));
        assert_eq!(twelfth, (2, 0, 104 + 200));
        assert_eq!(nodes(&map), [range(1, 6), vec![7], range(8, 12)]);
        for key in 13..=18 {
            assert_eq!(counted(|| map.insert(key, key * 10)).1, (0, 0, 0));
        }
        assert_eq!(nodes(&map), [range(1, 6), vec![7], range(8, 18)]);
        assert_eq!(counted(|| map.insert(19, 190)).1, (1, 0, 104));
    }

    /// Kad desni list padne ispod pet ključeva, tri bloka postanu jedan.
    #[test]
    fn eleven_keys_merge_back() {
        let mut map: BTreeMap<i32, i32> = BTreeMap::new();
        for key in 1..=18 {
            map.insert(key, key * 10);
        }
        while map.len() > 12 {
            assert_eq!(counted(|| map.pop_last()).1, (0, 0, 0));
        }
        assert_eq!(nodes(&map), [range(1, 6), vec![7], range(8, 12)]);
        assert_eq!(counted(|| map.pop_last()).1, (0, 2, 0));
        assert_eq!(nodes(&map), [range(1, 11)]);
    }

    /// Kad levi sused ima viška, ne spaja se nego se jedan ključ pozajmi preko korena.
    #[test]
    fn a_full_neighbour_lends_a_key() {
        let mut map: BTreeMap<i32, i32> = BTreeMap::new();
        for key in 1..=18 {
            map.insert(key, key * 10);
        }
        assert_eq!(counted(|| (map.remove(&1), map.remove(&2))).1, (0, 0, 0));
        assert_eq!(nodes(&map), [range(3, 7), vec![8], range(9, 18)]);
    }

    /// Čvor ima mesta za jedanaest vrednosti, i kad je u njemu samo jedna.
    #[test]
    fn one_big_value_reserves_eleven() {
        let mut plain = BTreeMap::new();
        let (_, big) = counted(|| plain.insert(1, [0u8; 1024]));
        assert_eq!(big, (1, 0, 11320));
        let mut boxed = BTreeMap::new();
        let (_, two) = counted(|| boxed.insert(1, Box::new([0u8; 1024])));
        assert_eq!(two, (2, 0, 1024 + 144));
    }

    /// Najviše i najmanje nivoa za milion ključeva, iz pravila o 5 do 11 ključeva po čvoru.
    #[test]
    fn levels_for_a_million() {
        let n = 1_000_000u64;
        // Najređe: koren sa jednim ključem, svi ispod sa po pet.
        let most = (1..).take_while(|&l| 2 * 6u64.pow(l - 1) - 1 <= n).count();
        // Najgušće: svi čvorovi puni.
        let least = (1..).find(|&l| 12u64.pow(l) > n);
        let binary = (1..).find(|&l| 2u64.pow(l) > n);
        assert_eq!((least, most, binary), (Some(6), 8, Some(20)));
    }
}
