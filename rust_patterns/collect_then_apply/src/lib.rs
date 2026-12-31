//! Collect changes, then apply: runda u kojoj sve figure udaraju
//! istovremeno. Izmena usput, kopija cele table, i spisak udaraca.
//!
//! Mapa ne može da se menja dok se kroz nju prolazi:
//!
//! ```compile_fail,E0502
//! use std::collections::BTreeMap;
//! let mut life = BTreeMap::from([("ana", 6), ("boba", 4)]);
//! for (name, _) in &life {
//!     life.remove(name);
//! }
//! ```
//!
//! Ni kad petlja već daje pravo izmene:
//!
//! ```compile_fail,E0499
//! use std::collections::BTreeMap;
//! let mut life = BTreeMap::from([("ana", 6), ("boba", 4)]);
//! for (_, own) in life.iter_mut() {
//!     *life.get_mut("boba").unwrap() -= 1;
//!     *own += 1;
//! }
//! ```
//!
//! Spisak koji samo pokazuje u mapu produži pozajmicu i na drugi prolaz:
//!
//! ```compile_fail,E0502
//! use std::collections::BTreeMap;
//! let mut target = BTreeMap::from([
//!     ("ana".to_string(), "boba".to_string()),
//!     ("boba".to_string(), "ana".to_string()),
//! ]);
//! let hits: Vec<&String> = target.values().collect();
//! for name in hits {
//!     target.remove(name);
//! }
//! ```
//!
//! Isto sa spiskom koji je vlasnik svojih imena:
//!
//! ```
//! use std::collections::BTreeMap;
//! let mut target = BTreeMap::from([
//!     ("ana".to_string(), "boba".to_string()),
//!     ("boba".to_string(), "ana".to_string()),
//! ]);
//! let hits: Vec<String> = target.values().cloned().collect();
//! for name in &hits {
//!     target.remove(name);
//! }
//! assert!(target.is_empty());
//! ```

pub mod by_keys;
pub mod collected;
pub mod snapshot;

#[cfg(test)]
mod tests {
    use super::{by_keys, collected, snapshot};

    type Row = (&'static str, u32, Option<(&'static str, u32)>);

    const PAGE: [Row; 4] = [
        ("ana", 6, Some(("boba", 4))),
        ("boba", 4, Some(("ana", 5))),
        ("ceca", 5, Some(("boba", 3))),
        ("dule", 7, None),
    ];

    macro_rules! run {
        ($m:ident, $rows:expr) => {{
            let mut board = $m::Board::new();
            for (name, life, hit) in $rows {
                let hit = hit.map(|(target, power)| $m::Hit {
                    target: target.to_string(),
                    power,
                });
                board.insert(name.to_string(), $m::Unit { life: *life, hit });
            }
            let missed = $m::round(&mut board);
            let left = board.iter().map(|(name, u)| format!("{name} {}", u.life));
            (left.collect::<Vec<_>>().join(", "), missed)
        }};
    }

    #[test]
    fn page_example() {
        let rows = &PAGE;
        let expected = ("ana 1, ceca 5, dule 7".to_string(), 1);
        assert_eq!(run!(collected, rows), expected);
        assert_eq!(run!(snapshot, rows), expected);
        // Boba ispadne pre nego što stigne na red.
        let early = ("ana 6, ceca 5, dule 7".to_string(), 1);
        assert_eq!(run!(by_keys, rows), early);
    }

    #[test]
    fn both_fall() {
        let rows = &[("ana", 3, Some(("boba", 9))), ("boba", 3, Some(("ana", 9)))];
        assert_eq!(run!(collected, rows), (String::new(), 0));
        assert_eq!(run!(snapshot, rows), (String::new(), 0));
        assert_eq!(run!(by_keys, rows), ("ana 3".to_string(), 0));
    }

    /// Spisak i kopija daju isto na svakoj tabli.
    #[test]
    fn same_on_many_inputs() {
        let names = ["ana", "boba", "ceca", "dule", "ema"];
        let mut seed = 7u32;
        let mut next = |n: u32| {
            seed = seed.wrapping_mul(1_103_515_245).wrapping_add(12_345);
            (seed >> 16) % n
        };
        let mut different = 0;
        for _ in 0..500 {
            let count = 1 + next(5) as usize;
            let mut rows: Vec<Row> = Vec::new();
            for name in &names[..count] {
                let life = 1 + next(9);
                let hit = (next(4) > 0).then(|| (names[next(5) as usize], 1 + next(9)));
                rows.push((*name, life, hit));
            }
            let rows = &rows;
            assert_eq!(run!(collected, rows), run!(snapshot, rows));
            different += u32::from(run!(by_keys, rows) != run!(collected, rows));
        }
        assert!(different > 100, "{different}");
    }

    /// Red primene ne menja ko ostaje, ali menja broj udaraca u prazno.
    #[test]
    fn order_of_applying() {
        let round = |first: u32, second: u32| {
            let rows = &[
                ("ana", 9, Some(("ceca", first))),
                ("boba", 9, Some(("ceca", second))),
                ("ceca", 4, None),
            ];
            run!(collected, rows)
        };
        let left = "ana 9, boba 9".to_string();
        assert_eq!(round(4, 3), (left.clone(), 1));
        assert_eq!(round(3, 4), (left, 0));
        let apply = |order: [u32; 3]| order.iter().fold(9u32, |life, p| life - p);
        assert_eq!(apply([4, 3, 1]), apply([1, 3, 4]));
        // Upisana nova vrednost, izračunata iz stare: poslednja pobedi.
        let (first, second) = (4u32.saturating_sub(4), 4u32.saturating_sub(3));
        let mut life = 4;
        for new in [first, second] {
            assert_ne!(life, new);
            life = new;
        }
        assert_eq!(life, 1);
    }

    /// Dodavanje usput: petlja po indeksu obradi i ono što je sama dodala.
    #[test]
    fn index_loop_sees_new_items() {
        let mut waves = vec![3];
        let mut i = 0;
        while i < waves.len() {
            if waves[i] > 1 {
                waves.push(waves[i] - 1);
            }
            i += 1;
        }
        assert_eq!(waves, [3, 2, 1]);
        // Skupljeno pa dodato: jedan krug, jedan nov element.
        let mut waves = vec![3];
        let new: Vec<i32> = waves.iter().filter(|w| **w > 1).map(|w| w - 1).collect();
        waves.extend(new);
        assert_eq!(waves, [3, 2]);
    }
}
