//! Look up by &str: cenovnik je `HashMap<String, u32>`, a porudžbina jedan
//! tekst. Za traženje nije potreban nov `String`, jer `String` ume da se
//! pozajmi kao `str` (trait `Borrow`).
//!
//! Svoj tip ključa to ne ume dok se ne napiše `impl Borrow<str>`:
//!
//! ```compile_fail,E0308
//! use std::collections::HashMap;
//! #[derive(PartialEq, Eq, Hash)]
//! struct Item(String);
//! let prices: HashMap<Item, u32> = HashMap::new();
//! prices.get("hleb");
//! ```
//!
//! Pogled na pogled nije isto što i pogled:
//!
//! ```compile_fail,E0277
//! use std::collections::HashMap;
//! let prices: HashMap<String, u32> = HashMap::new();
//! for name in &["hleb", "sir"] {
//!     prices.get(&name);
//! }
//! ```
//!
//! Par tekstova nema šta da pozajmi:
//!
//! ```compile_fail,E0308
//! use std::collections::HashMap;
//! let prices: HashMap<(String, String), u32> = HashMap::new();
//! prices.get(&("Niš", "hleb"));
//! ```
//!
//! Upis i dalje traži vlasnika:
//!
//! ```compile_fail,E0308
//! let mut prices = std::collections::HashMap::<String, u32>::new();
//! prices.insert("hleb", 90);
//! ```
//!
//! `contains` na nizu ne ide preko `Borrow`:
//!
//! ```compile_fail,E0308
//! let names: Vec<String> = Vec::new();
//! names.contains("hleb");
//! ```

pub mod by_str;
pub mod by_string;
pub mod own_key;

#[cfg(test)]
mod tests {
    use super::own_key::Item;
    use super::*;
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::borrow::{Borrow, Cow};
    use std::cell::Cell;
    use std::collections::{BTreeMap, HashMap, HashSet};
    use std::hash::{BuildHasher, RandomState};
    use std::path::{Path, PathBuf};
    use std::rc::Rc;

    thread_local! { static ASKED: Cell<usize> = const { Cell::new(0) }; }

    /// Broji zahteve za memoriju, za svaku nit posebno.
    struct Counting;

    // SAFETY: sve radi System; ovde se samo broji.
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ASKED.try_with(|a| a.set(a.get() + 1));
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            // SAFETY: isti uslovi kao za ovu funkciju.
            unsafe { System.dealloc(ptr, layout) }
        }
    }

    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Rezultat, i koliko je puta tražena memorija dok je nastajao.
    fn asked<T>(work: impl FnOnce() -> T) -> (T, usize) {
        let before = ASKED.get();
        let made = work();
        (made, ASKED.get() - before)
    }

    const LIST: [(&str, u32); 3] = [("hleb", 90), ("mleko", 140), ("sir", 620)];

    fn by_text() -> HashMap<String, u32> {
        LIST.map(|(name, price)| (name.to_string(), price)).into()
    }

    fn by_item() -> HashMap<Item, u32> {
        LIST.map(|(name, price)| (Item(name.into()), price)).into()
    }

    #[test]
    fn page_example() {
        let order = "mleko, hleb, sir, kafa, hleb";
        assert_eq!(by_string::total(&by_text(), order), (940, 1));
        assert_eq!(by_str::total(&by_text(), order), (940, 1));
        assert_eq!(own_key::total(&by_item(), order), (940, 1));
    }

    /// Brojač sa slike: po jedan zahtev za svako traženje, prema nijednom.
    #[test]
    fn requests_on_the_picture() {
        let (texts, items) = (by_text(), by_item());
        for order in ["sir", "mleko, hleb, sir, kafa, hleb", "a, b, c, d, e, f"] {
            let n = order.split(',').count();
            assert_eq!(asked(|| by_string::total(&texts, order)).1, n);
            assert_eq!(asked(|| by_str::total(&texts, order)).1, 0);
            assert_eq!(asked(|| own_key::total(&items, order)).1, 0);
        }
    }

    /// Isto obećanje daju i drugi parovi iz standardne biblioteke.
    #[test]
    fn other_pairs_from_std() {
        let paths = HashSet::from([PathBuf::from("a/b")]);
        assert!(paths.contains(Path::new("a/b")));
        let bytes = HashSet::from([vec![1_u8, 2]]);
        assert!(bytes.contains(&[1_u8, 2][..]));
        let shared: HashSet<Rc<str>> = HashSet::from([Rc::from("sir")]);
        assert!(shared.contains("sir"));
        let mixed = HashSet::from([Cow::Borrowed("sir"), Cow::Owned("so".into())]);
        assert!(mixed.contains("so"));
        let views = HashSet::from(["sir"]);
        assert!(views.contains(String::from("sir").as_str()));
        let sorted = BTreeMap::from([(String::from("sir"), 1)]);
        assert_eq!(sorted.get("sir"), Some(&1));
        let mut map = by_text();
        assert!(map.contains_key("sir"));
        *map.get_mut("sir").unwrap() += 1;
        assert_eq!(map["sir"], 621);
        assert_eq!(map.remove("sir"), Some(621));
    }

    /// Obećanje iz own_key: isti heš za ključ i za njegov tekst.
    #[test]
    fn key_and_text_hash_alike() {
        let state = RandomState::new();
        for text in ["", "sir", "čaj", "mleko u prahu"] {
            let item = Item(text.into());
            assert_eq!(state.hash_one(&item), state.hash_one(text));
        }
    }

    #[derive(PartialEq, Eq, Hash)]
    struct Packed {
        name: String,
        pieces: u32,
    }

    impl Borrow<str> for Packed {
        fn borrow(&self) -> &str {
            &self.name
        }
    }

    /// Dodato polje ulazi u izveden heš, pa obećanje tiho prestane da važi.
    /// Svaka mapa ima svoj slučajan heš, pa se ponekad ipak pogodi.
    #[test]
    fn second_field_breaks_the_promise() {
        let state = RandomState::new();
        let item = Packed {
            name: "sir".into(),
            pieces: 6,
        };
        assert_ne!(state.hash_one(&item), state.hash_one("sir"));
        let found = (0..2000)
            .filter(|_| {
                let key = Packed {
                    name: "sir".into(),
                    pieces: 6,
                };
                HashMap::from([(key, 620)]).contains_key("sir")
            })
            .count();
        assert!(found < 200, "nađeno {found} od 2000");
    }

    /// Par: spoljna mapa po gradu, unutrašnja po nazivu, i bez zahteva.
    #[test]
    fn nested_maps_replace_a_pair() {
        let cities = HashMap::from([(String::from("Niš"), by_text())]);
        let find = |city: &str, name: &str| cities.get(city)?.get(name).copied();
        let (price, times) = asked(|| find("Niš", "hleb"));
        assert_eq!((price, times), (Some(90), 0));
        assert_eq!(find("Niš", "kafa"), None);
        assert_eq!(find("Bor", "hleb"), None);
    }

    /// Kad traženi tip ne postoji u ključu, pomaže poređenje rukom.
    #[test]
    fn vec_of_strings_needs_any() {
        let names = LIST.map(|(name, _)| name.to_string());
        assert!(names.iter().any(|name| name == "sir"));
    }

    #[test]
    fn many_orders_agree() {
        let names = ["hleb", "sir", "kafa", "čaj", "mleko", "Sir"];
        for a in names {
            for b in names {
                let order = format!("{a}, {b},{a}");
                let expected = by_str::total(&by_text(), &order);
                assert_eq!(by_string::total(&by_text(), &order), expected);
                assert_eq!(own_key::total(&by_item(), &order), expected);
            }
        }
    }
}
