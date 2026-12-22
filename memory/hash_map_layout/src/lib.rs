//! HashMap in memory: šta je na stack-u, šta u tabeli, a šta van nje.
//!
//! Pogled iz `get` ne sme da dočeka izmenu mape:
//! ```compile_fail,E0502
//! use std::collections::HashMap;
//! let mut map = HashMap::from([(String::from("ana"), 3)]);
//! let first = map.get("ana");
//! map.insert(String::from("nov"), 3);
//! println!("{first:?}");
//! ```
//! Isto važi i dok traje obilazak:
//! ```compile_fail,E0502
//! use std::collections::HashMap;
//! let mut map = HashMap::from([(String::from("ana"), 3)]);
//! for key in map.keys() {
//!     map.insert(key.clone() + "!", 1);
//! }
//! ```
//! Kad se broj odmah prepiše, pogleda više nema:
//! ```
//! use std::collections::HashMap;
//! let mut map = HashMap::from([(String::from("ana"), 3)]);
//! let first = map.get("ana").copied();
//! map.insert(String::from("nov"), 3);
//! assert_eq!(first, Some(3));
//! ```

pub mod building;
pub mod growing;
pub mod same_key;

/// Beleži svako traženje i oslobađanje memorije u niti koja to uključi.
#[cfg(test)]
mod counting {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    /// Traženo puta, oslobođeno puta, veličina poslednjeg traženog.
    type Counts = (usize, usize, usize);
    thread_local!(static SEEN: Cell<Counts> = const { Cell::new((0, 0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (a, f, _) = SEEN.get();
            SEEN.set((a + 1, f, layout.size()));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            let (a, f, last) = SEEN.get();
            SEEN.set((a, f + 1, last));
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati njegov rezultat i brojeve za njega.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, Counts) {
        SEEN.set((0, 0, 0));
        let out = work();
        (out, SEEN.get())
    }
}

#[cfg(test)]
mod tests {
    use super::counting::count;
    use super::*;
    use std::collections::HashMap;
    use std::hash::RandomState;

    const THREE: [&str; 3] = ["ana", "ivo", "eva"];

    fn filled(words: &[&str]) -> HashMap<String, usize> {
        let mut map = HashMap::new();
        for w in words {
            map.insert(w.to_string(), w.len());
        }
        map
    }

    #[test]
    fn page_example() {
        assert_eq!(building::run(&THREE), 3);
        assert_eq!(growing::run(&THREE), "3 7 true false");
        assert_eq!(growing::run(&THREE[..2]), "3 3 true true");
        assert_eq!(same_key::run(&THREE), "3 7 Some(3)");
        assert_eq!(same_key::run(&THREE[..2]), "3 3 Some(3)");
    }

    /// Na stack-u je uvek isto, ma koliki bili ključ i vrednost.
    #[test]
    fn the_map_itself_is_48_bytes() {
        assert_eq!(size_of::<HashMap<String, usize>>(), 48);
        assert_eq!(size_of::<HashMap<u8, [u64; 100]>>(), 48);
        assert_eq!(size_of::<RandomState>(), 16);
        assert_eq!(size_of::<(String, usize)>(), 32);
        assert_eq!(size_of::<(&str, usize)>(), 24);
    }

    /// Šest reči od kojih se mapa sastoji. Raspored je unutrašnja stvar
    /// biblioteke; test čuva sliku za ovu verziju Rusta.
    fn parts(map: &HashMap<String, usize>) -> [usize; 6] {
        // Veličine su jednake (test iznad), i sve su obični brojevi ili
        // pokazivač, pa je čitanje bajtova dozvoljeno.
        unsafe { std::mem::transmute_copy(map) }
    }

    #[test]
    fn parts_in_the_order_of_this_library() {
        let empty = filled(&[]);
        assert_eq!(parts(&empty)[1..4], [0, 0, 0]);
        for n in 1..=3 {
            let map = filled(&THREE[..n]);
            let [_, mask, growth_left, items, ..] = parts(&map);
            assert_eq!((mask, growth_left, items), (3, 3 - n, n));
            assert_eq!(map.capacity(), growth_left + items);
        }
    }

    /// Prazne mape dele iste bajtove iz programa, 16 puta FF.
    #[test]
    fn an_empty_map_points_to_static_bytes() {
        let ((a, b), (asked, ..)) = count(|| (filled(&[]), filled(&[])));
        assert_eq!(asked, 0);
        assert_eq!(parts(&a)[0], parts(&b)[0]);
        let ctrl = parts(&a)[0] as *const u8;
        assert_eq!(unsafe { *ctrl.cast::<[u8; 16]>() }, [0xFF; 16]);
    }

    /// Kontrolni bajtovi: FF za prazno, a ispod 80 za zauzeto. Parovi su
    /// u istom bloku, ispred njih.
    #[test]
    fn pairs_stand_before_the_control_bytes() {
        let map = filled(&THREE);
        let start = parts(&map)[0];
        let ctrl = unsafe { *(start as *const [u8; 4]) };
        assert_eq!(ctrl.iter().filter(|&&b| b == 0xFF).count(), 1);
        assert_eq!(ctrl.iter().filter(|&&b| b < 0x80).count(), 3);
        for value in map.values() {
            let at = value as *const usize as usize;
            assert!((start - 4 * 32..start).contains(&at));
        }
    }

    /// Prvo se traže slova ključa, a tek `insert` traži tabelu.
    #[test]
    fn sizes_of_the_table() {
        let mut map = HashMap::new();
        let mut seen = Vec::with_capacity(4);
        for i in 0..8usize {
            let key = i.to_string();
            let (_, (asked, freed, size)) = count(|| map.insert(key, i));
            if asked > 0 {
                seen.push((map.len(), asked, freed, size, map.capacity()));
            }
        }
        // Parovi, kontrolni bajtovi i još 16 na kraju.
        assert_eq!(4 * 32 + 4 + 16, 148);
        assert_eq!(8 * 32 + 8 + 16, 280);
        assert_eq!(16 * 32 + 16 + 16, 544);
        assert_eq!(
            seen,
            [(1, 1, 0, 148, 3), (4, 1, 1, 280, 7), (8, 1, 1, 544, 14)]
        );
    }

    /// Slova za svaki ključ i jedna tabela; na kraju se sve vrati.
    #[test]
    fn as_many_blocks_as_on_the_picture() {
        let (map, (asked, freed, _)) = count(|| filled(&THREE));
        assert_eq!((asked, freed), (4, 0));
        let (copy, (asked, freed, _)) = count(|| map.clone());
        assert_eq!((asked, freed), (4, 0));
        let (_, (asked, freed, _)) = count(|| drop(copy));
        assert_eq!((asked, freed), (0, 4));
    }

    /// Ključ koji je tek pogled nema svoja slova: traži se samo tabela.
    #[test]
    fn borrowed_keys_need_only_the_table() {
        let (map, (asked, _, size)) = count(|| {
            let mut map = HashMap::new();
            for w in THREE {
                map.insert(w, w.len());
            }
            map
        });
        assert_eq!(map["ana"], 3);
        assert_eq!((asked, size), (1, (4 * 24usize).next_multiple_of(16) + 20));
    }

    /// U mapi ostaje stari ključ, a novi se odmah pušta.
    #[test]
    fn insert_keeps_the_old_key() {
        let mut map = filled(&THREE[..2]);
        let address =
            |map: &HashMap<String, usize>| map.get_key_value("ana").map(|(k, _)| k.as_ptr());
        let before = address(&map);
        let again = String::from("ana");
        let (old, (asked, freed, _)) = count(|| map.insert(again, 9));
        assert_eq!((old, asked, freed), (Some(3), 0, 1));
        assert_eq!(address(&map), before);
    }

    /// Puna tabela raste i kad `insert` samo menja vrednost, a `get_mut`
    /// i `entry` je ne diraju.
    #[test]
    fn only_insert_grows_for_an_old_key() {
        let mut map = filled(&THREE);
        if let Some(n) = map.get_mut("ana") {
            *n += 1;
        }
        *map.entry("ana".to_string()).or_insert(0) += 1;
        assert_eq!((map["ana"], map.capacity()), (5, 3));
        map.insert("ana".to_string(), 9);
        assert_eq!((map.len(), map.capacity()), (3, 7));
    }

    #[test]
    fn removing_does_not_shrink() {
        let mut map = filled(&THREE);
        map.insert("nov".into(), 3);
        map.clear();
        assert_eq!(map.capacity(), 7);
        map.shrink_to_fit();
        assert_eq!(map.capacity(), 0);
    }

    /// Sa mestom traženim unapred, četvrti ključ ne seli ništa.
    #[test]
    fn room_in_advance_keeps_the_table() {
        let mut map: HashMap<String, usize> = HashMap::with_capacity(4);
        assert_eq!(map.capacity(), 7);
        let table = parts(&map)[0];
        for w in ["ana", "ivo", "eva", "nov"] {
            map.insert(w.into(), w.len());
        }
        assert_eq!(parts(&map)[0], table);
    }
}
