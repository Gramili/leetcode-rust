//! LeetCode 146: LRU Cache. https://leetcode.com/problems/lru-cache/
//!
//! Napravi keš ograničene veličine `capacity` sa `get(key)` (vrednost ili
//! −1) i `put(key, value)`. Kad je pun, `put` novog ključa izbacuje ključ
//! koji je najdavnije korišćen. Obe operacije treba da budu O(1) u proseku.
//!
//! Ovo je zadatak sa klasom: svako rešenje je struktura `LRUCache`, kakvu
//! LeetCode traži, a `SOLUTIONS` za svaku daje funkciju koja izvršava ceo
//! spisak naredbi, kao što to radi LeetCode.

pub mod arena_list;
pub mod btree_stamps;
pub mod deque_lazy;
pub mod linear_vec;

/// Jedna naredba posle konstruktora.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Get(i32),
    Put(i32, i32),
}

/// Pravi keš kapaciteta `capacity`, izvrši sve naredbe i vrati rezultate
/// svih `get` poziva, redom.
pub type Runner = fn(i32, &[Op]) -> Vec<i32>;

/// Isti kod za svako rešenje: strukture se zovu isto, a razlikuju se modulom.
macro_rules! runner {
    ($module:ident) => {
        |capacity: i32, ops: &[Op]| -> Vec<i32> {
            let mut cache = $module::LRUCache::new(capacity);
            let mut out = Vec::new();
            for &op in ops {
                match op {
                    Op::Get(key) => out.push(cache.get(key)),
                    Op::Put(key, value) => cache.put(key, value),
                }
            }
            out
        }
    };
}

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Runner); 4] = [
    ("linear_vec", runner!(linear_vec)),
    ("btree_stamps", runner!(btree_stamps)),
    ("deque_lazy", runner!(deque_lazy)),
    ("arena_list", runner!(arena_list)),
];

/// Prevodi LeetCode zapis (`["LRUCache","put","get"]`, `[[2],[1,1],[1]]`)
/// u kapacitet i naredbe.
pub fn from_leetcode(names: &[&str], args: &[&[i32]]) -> (i32, Vec<Op>) {
    assert_eq!(names[0], "LRUCache");
    let ops = names[1..]
        .iter()
        .zip(&args[1..])
        .map(|(name, a)| match *name {
            "get" => Op::Get(a[0]),
            "put" => Op::Put(a[0], a[1]),
            other => panic!("nepoznata naredba {other}"),
        })
        .collect();
    (args[0][0], ops)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Prost i očigledno tačan keš: svaki ključ pamti kada je korišćen.
    fn reference(capacity: i32, ops: &[Op]) -> Vec<i32> {
        let mut entries: Vec<(i32, i32, usize)> = Vec::new();
        let mut out = Vec::new();
        for (time, &op) in ops.iter().enumerate() {
            match op {
                Op::Get(key) => match entries.iter_mut().find(|e| e.0 == key) {
                    Some(e) => {
                        e.2 = time;
                        out.push(e.1);
                    }
                    None => out.push(-1),
                },
                Op::Put(key, value) => {
                    if let Some(e) = entries.iter_mut().find(|e| e.0 == key) {
                        *e = (key, value, time);
                        continue;
                    }
                    if entries.len() == capacity as usize {
                        let oldest = (0..entries.len()).min_by_key(|&i| entries[i].2).unwrap();
                        entries.remove(oldest);
                    }
                    entries.push((key, value, time));
                }
            }
        }
        out
    }

    fn check(capacity: i32, ops: &[Op], expected: &[i32]) {
        for (name, run) in SOLUTIONS {
            assert_eq!(
                run(capacity, ops),
                expected,
                "{name}: cap={capacity} {ops:?}"
            );
        }
    }

    #[test]
    fn leetcode_example() {
        let (capacity, ops) = from_leetcode(
            &[
                "LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get",
            ],
            &[
                &[2],
                &[1, 1],
                &[2, 2],
                &[1],
                &[3, 3],
                &[2],
                &[4, 4],
                &[1],
                &[3],
                &[4],
            ],
        );
        // LeetCode izlaz bez null vrednosti za konstruktor i put.
        check(capacity, &ops, &[1, -1, -1, 3, 4]);
    }

    #[test]
    fn capacity_one() {
        use Op::*;
        check(
            1,
            &[Put(2, 1), Get(2), Put(3, 2), Get(2), Get(3)],
            &[1, -1, 2],
        );
    }

    #[test]
    fn updating_existing_key_does_not_evict() {
        use Op::*;
        let ops = [Put(1, 1), Put(2, 2), Put(1, 10), Get(1), Get(2)];
        check(2, &ops, &[10, 2]);
        // A ponovni put osveži ključ, pa izbačen bude onaj drugi.
        let ops = [Put(1, 1), Put(2, 2), Put(1, 5), Put(3, 3), Get(1), Get(2)];
        check(2, &ops, &[5, -1]);
    }

    #[test]
    fn get_refreshes_recency() {
        use Op::*;
        let ops = [
            Put(1, 1),
            Put(2, 2),
            Get(1),
            Put(3, 3),
            Get(1),
            Get(2),
            Get(3),
        ];
        check(2, &ops, &[1, 1, -1, 3]);
    }

    #[test]
    fn miss_does_not_refresh() {
        use Op::*;
        let ops = [Put(1, 1), Put(2, 2), Get(7), Put(3, 3), Get(1), Get(2)];
        check(2, &ops, &[-1, -1, 2]);
    }

    #[test]
    fn zero_key_and_value_limits() {
        use Op::*;
        let ops = [Put(0, 0), Put(10_000, 100_000), Get(0), Get(10_000)];
        check(2, &ops, &[0, 100_000]);
    }

    /// Kolo ključeva za jedan duže od keša: svaki get promaši.
    #[test]
    fn cyclic_scan_always_misses() {
        let ops: Vec<Op> = (0..300)
            .flat_map(|i| [Op::Get(i % 11), Op::Put(i % 11, i)])
            .collect();
        let expected = vec![-1; 300];
        check(10, &ops, &expected);
    }

    fn random_ops(seed: u64, len: usize, keys: u64) -> Vec<Op> {
        let mut s = seed;
        let mut next = move || {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            s
        };
        (0..len)
            .map(|_| {
                let r = next();
                let key = (r % keys) as i32;
                if r >> 40 & 1 == 0 {
                    Op::Get(key)
                } else {
                    Op::Put(key, (r >> 20) as i32 % 100_001)
                }
            })
            .collect()
    }

    #[test]
    fn random_against_reference() {
        for seed in 1..400u64 {
            let capacity = 1 + (seed % 7) as i32;
            let ops = random_ops(seed * 7919, 60, 2 + seed % 12);
            check(capacity, &ops, &reference(capacity, &ops));
        }
    }

    /// Najveća ograničenja: kapacitet 3.000, 200.000 naredbi, ključevi do 10⁴.
    /// Spori uzor proverava početak, a ceo spisak rešenja porede međusobno.
    #[test]
    fn largest_inputs() {
        let ops = random_ops(12345, 200_000, 10_001);
        let head = &ops[..20_000];
        check(3000, head, &reference(3000, head));
        let expected = arena_list_run(&ops);
        check(3000, &ops, &expected);
    }

    fn arena_list_run(ops: &[Op]) -> Vec<i32> {
        SOLUTIONS.iter().find(|s| s.0 == "arena_list").unwrap().1(3000, ops)
    }
}
