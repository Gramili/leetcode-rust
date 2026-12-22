//! Entry API instead of double lookup: rampa garaže. Isti prolazak znači ulaz
//! ili izlaz, zavisno od toga da li je tablica već u mapi.

pub mod with_contains;
pub mod with_entry;
pub mod with_remove;

/// Ista tri načina kad mapa čuva `String`, a tablica stiže kao `&str`.
/// Za stranicu (odeljak o ključu u vlasništvu), testove i merenje.
pub mod owned {
    use std::collections::HashMap;
    use std::collections::hash_map::Entry;
    use std::hash::BuildHasher;

    pub fn contains<S: BuildHasher>(
        inside: &mut HashMap<String, u32, S>,
        plate: &str,
        hour: u32,
    ) -> Option<u32> {
        if !inside.contains_key(plate) {
            inside.insert(plate.to_string(), hour);
            return None;
        }
        let since = inside[plate];
        inside.remove(plate);
        Some(hour - since)
    }

    pub fn remove<S: BuildHasher>(
        inside: &mut HashMap<String, u32, S>,
        plate: &str,
        hour: u32,
    ) -> Option<u32> {
        if let Some(since) = inside.remove(plate) {
            return Some(hour - since);
        }
        inside.insert(plate.to_string(), hour);
        None
    }

    /// Kopija ključa nastaje pre nego što se zna da li je potrebna.
    pub fn entry<S: BuildHasher>(
        inside: &mut HashMap<String, u32, S>,
        plate: &str,
        hour: u32,
    ) -> Option<u32> {
        match inside.entry(plate.to_string()) {
            Entry::Vacant(place) => {
                place.insert(hour);
                None
            }
            Entry::Occupied(place) => Some(hour - place.remove()),
        }
    }

    /// Brojač dolazaka: kopija ključa pri svakom pozivu.
    pub fn count_entry<S: BuildHasher>(visits: &mut HashMap<String, u32, S>, plate: &str) {
        *visits.entry(plate.to_string()).or_insert(0) += 1;
    }

    /// Kopija samo za ključ koji je zaista nov.
    pub fn count_get_mut<S: BuildHasher>(visits: &mut HashMap<String, u32, S>, plate: &str) {
        match visits.get_mut(plate) {
            Some(count) => *count += 1,
            None => {
                visits.insert(plate.to_string(), 1);
            }
        }
    }
}

/// Ključ se predaje u vlasništvo, pa posle poziva više nije dostupan:
///
/// ```compile_fail,E0382
/// use std::collections::HashMap;
/// let mut inside: HashMap<String, u32> = HashMap::new();
/// let plate = String::from("BG12");
/// inside.entry(plate).or_insert(8);
/// println!("{plate}");
/// ```
///
/// Dok mesto postoji, mapa je pozajmljena za izmenu:
///
/// ```compile_fail,E0502
/// use std::collections::HashMap;
/// let mut inside: HashMap<&str, usize> = HashMap::new();
/// inside.entry("BG12").or_insert(inside.len());
/// ```
///
/// Vraćena pozajmica iz prve grane smeta upisu u drugoj; `entry` to nema:
///
/// ```compile_fail,E0499
/// use std::collections::HashMap;
/// fn slot<'m>(map: &'m mut HashMap<u32, u32>, key: u32) -> &'m mut u32 {
///     if let Some(old) = map.get_mut(&key) {
///         return old;
///     }
///     map.insert(key, 0);
///     map.get_mut(&key).unwrap()
/// }
/// ```
///
/// ```
/// use std::collections::HashMap;
/// fn slot(map: &mut HashMap<u32, u32>, key: u32) -> &mut u32 {
///     map.entry(key).or_insert(0)
/// }
/// *slot(&mut HashMap::new(), 7) += 1;
/// ```
///
/// Prazno mesto nema šta da izbriše:
///
/// ```compile_fail,E0599
/// use std::collections::{HashMap, hash_map::Entry};
/// let mut inside: HashMap<&str, u32> = HashMap::new();
/// if let Entry::Vacant(place) = inside.entry("BG12") {
///     place.remove();
/// }
/// ```
pub struct Doctests;

#[cfg(test)]
mod tests {
    use super::{owned, with_contains, with_entry, with_remove};
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;
    use std::collections::{BTreeMap, HashMap};
    use std::hash::{BuildHasher, DefaultHasher};

    thread_local! {
        static HASHES: Cell<u32> = const { Cell::new(0) };
        static ALLOCS: Cell<u32> = const { Cell::new(0) };
    }

    /// Svako traženje u mapi počinje pravljenjem heša, pa se on i broji.
    #[derive(Clone, Default)]
    struct Counting;
    impl BuildHasher for Counting {
        type Hasher = DefaultHasher;
        fn build_hasher(&self) -> DefaultHasher {
            HASHES.set(HASHES.get() + 1);
            DefaultHasher::new()
        }
    }

    /// Broji zauzimanja memorije u svojoj niti; testovi idu uporedo.
    struct CountingAlloc;
    unsafe impl GlobalAlloc for CountingAlloc {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let _ = ALLOCS.try_with(|n| n.set(n.get() + 1));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, place: *mut u8, layout: Layout) {
            unsafe { System.dealloc(place, layout) }
        }
    }
    #[global_allocator]
    static ALLOC: CountingAlloc = CountingAlloc;

    fn during<T>(
        counter: &'static std::thread::LocalKey<Cell<u32>>,
        work: impl FnOnce() -> T,
    ) -> (T, u32) {
        let before = counter.get();
        let result = work();
        (result, counter.get() - before)
    }

    const DAY: [(&str, u32); 5] = [
        ("BG12", 8),
        ("NS7", 9),
        ("BG12", 11),
        ("KG3", 12),
        ("NS7", 14),
    ];

    type Pass<S> = for<'m, 'a> fn(&'m mut HashMap<&'a str, u32, S>, &'a str, u32) -> Option<u32>;

    fn ways<S: BuildHasher>() -> [Pass<S>; 3] {
        [
            with_contains::pass::<S>,
            with_remove::pass::<S>,
            with_entry::pass::<S>,
        ]
    }

    #[test]
    fn page_example() {
        for pass in ways() {
            let mut inside = HashMap::new();
            let paid: Vec<_> = DAY.iter().map(|&(p, h)| pass(&mut inside, p, h)).collect();
            assert_eq!(paid, [None, None, Some(3), None, Some(5)]);
            assert_eq!(inside, HashMap::from([("KG3", 12)]));
        }
    }

    /// Brojevi sa stranice: ulaz i izlaz traže ključ 2 i 3, 2 i 1, 1 i 1 put.
    #[test]
    fn lookups_per_pass() {
        let expected = [(2, 3), (2, 1), (1, 1)];
        for (pass, (enter, leave)) in ways::<Counting>().into_iter().zip(expected) {
            let mut inside = HashMap::with_capacity_and_hasher(16, Counting);
            // Neko je već unutra: prazna mapa ume da odgovori i bez heša.
            inside.insert("NI1", 1);
            assert_eq!(
                during(&HASHES, || pass(&mut inside, "BG12", 8)),
                (None, enter)
            );
            assert_eq!(
                during(&HASHES, || pass(&mut inside, "BG12", 11)),
                (Some(3), leave)
            );
        }
    }

    /// Ceo dan sa stranice: 12, 8 i 5 traženja.
    #[test]
    fn lookups_per_day() {
        for (pass, total) in ways::<Counting>().into_iter().zip([12, 8, 5]) {
            let mut inside = HashMap::with_capacity_and_hasher(16, Counting);
            inside.insert("NI1", 1);
            let ((), hashes) = during(&HASHES, || {
                for (plate, hour) in DAY {
                    pass(&mut inside, plate, hour);
                }
            });
            assert_eq!(hashes, total);
        }
    }

    #[test]
    fn empty_map_answers_without_hash() {
        let inside: HashMap<&str, u32, Counting> = HashMap::with_capacity_and_hasher(16, Counting);
        assert_eq!(during(&HASHES, || inside.contains_key("BG12")), (false, 0));
    }

    /// Ključ u vlasništvu: `entry` pravi kopiju i pri izlasku, ostali ne.
    #[test]
    fn copies_of_owned_key() {
        type Owned = fn(&mut HashMap<String, u32>, &str, u32) -> Option<u32>;
        let copies: [(Owned, u32, u32); 3] = [
            (owned::contains, 1, 0),
            (owned::remove, 1, 0),
            (owned::entry, 1, 1),
        ];
        for (pass, enter, leave) in copies {
            let mut inside = HashMap::with_capacity(16);
            assert_eq!(
                during(&ALLOCS, || pass(&mut inside, "BG12", 8)),
                (None, enter)
            );
            assert_eq!(
                during(&ALLOCS, || pass(&mut inside, "BG12", 11)),
                (Some(3), leave)
            );
        }
        // Pogled kao ključ: nijedna kopija.
        for pass in ways() {
            let mut inside = HashMap::with_capacity(16);
            assert_eq!(during(&ALLOCS, || pass(&mut inside, "BG12", 8)).1, 0);
            assert_eq!(during(&ALLOCS, || pass(&mut inside, "BG12", 11)).1, 0);
        }
    }

    /// Brojač: sto dolazaka istog vozila su 100 kopija prema jednoj.
    #[test]
    fn copies_when_key_is_known() {
        let mut visits: HashMap<String, u32> = HashMap::with_capacity(16);
        let count = |f: fn(&mut HashMap<String, u32>, &str), map: &mut HashMap<String, u32>| {
            during(&ALLOCS, || (0..100).for_each(|_| f(map, "BG12"))).1
        };
        assert_eq!(count(owned::count_entry, &mut visits), 100);
        assert_eq!(count(owned::count_get_mut, &mut visits), 0);
        visits.clear();
        assert_eq!(count(owned::count_get_mut, &mut visits), 1);
        assert_eq!(visits["BG12"], 100);
    }

    /// Lanac sa stranice: broj dolazaka i sat prvog, jednim traženjem.
    #[test]
    fn chain_modifies_or_inserts() {
        let mut visits = HashMap::with_capacity_and_hasher(16, Counting);
        let ((), hashes) = during(&HASHES, || {
            for (plate, hour) in DAY {
                visits
                    .entry(plate)
                    .and_modify(|(count, _)| *count += 1)
                    .or_insert_with(|| (1, hour));
            }
        });
        assert_eq!(hashes, 5);
        assert_eq!(visits["BG12"], (2, 8));
        assert_eq!(visits["KG3"], (1, 12));
    }

    /// `or_insert(f())` računa uvek, `or_insert_with(f)` samo za prazno mesto.
    #[test]
    fn argument_is_eager_closure_is_lazy() {
        let calls = Cell::new(0);
        let make = || {
            calls.set(calls.get() + 1);
            0
        };
        let mut map = HashMap::from([("BG12", 7)]);
        map.entry("BG12").or_insert(make());
        assert_eq!(calls.get(), 1);
        map.entry("BG12").or_insert_with(make);
        assert_eq!(calls.get(), 1);
        map.entry("NS7").or_insert_with(make);
        assert_eq!(calls.get(), 2);
    }

    /// Zamka: početna vrednost koja nije neutralna za izmenu.
    #[test]
    fn zero_is_wrong_start_for_min() {
        let mut first = HashMap::new();
        let mut wrong = HashMap::new();
        for (plate, hour) in DAY {
            let old = wrong.entry(plate).or_insert(0);
            *old = hour.min(*old);
            first
                .entry(plate)
                .and_modify(|old| *old = hour.min(*old))
                .or_insert(hour);
        }
        assert_eq!((wrong["BG12"], first["BG12"]), (0, 8));
    }

    /// Upit kroz `entry` ostavlja trag, a `get` ne.
    #[test]
    fn asking_with_entry_inserts() {
        let mut map: HashMap<&str, u32> = HashMap::new();
        assert_eq!(map.get("BG12").copied().unwrap_or(0), 0);
        assert_eq!(map.len(), 0);
        assert_eq!(*map.entry("BG12").or_insert(0), 0);
        assert_eq!(map.len(), 1);
    }

    #[test]
    fn btree_map_has_the_same_entry() {
        let mut map = BTreeMap::new();
        for (plate, _) in DAY {
            *map.entry(plate).or_insert(0) += 1;
        }
        assert_eq!(map, BTreeMap::from([("BG12", 2), ("KG3", 1), ("NS7", 2)]));
    }

    #[test]
    fn all_agree() {
        let plates: Vec<String> = (0..20).map(|i| format!("P{i}")).collect();
        let mut maps = [HashMap::new(), HashMap::new(), HashMap::new()];
        let mut texts = [HashMap::new(), HashMap::new(), HashMap::new()];
        let mut seed = 7_u64;
        for hour in 0..5000 {
            seed = seed * 48271 % 2147483647;
            let plate = plates[seed as usize % plates.len()].as_str();
            let paid: Vec<_> = (0..3)
                .map(|i| ways()[i](&mut maps[i], plate, hour))
                .collect();
            assert!(paid.iter().all(|p| *p == paid[0]));
            assert_eq!(owned::contains(&mut texts[0], plate, hour), paid[0]);
            assert_eq!(owned::remove(&mut texts[1], plate, hour), paid[0]);
            assert_eq!(owned::entry(&mut texts[2], plate, hour), paid[0]);
        }
        assert_eq!(maps[0], maps[1]);
        assert_eq!(maps[0], maps[2]);
    }
}
