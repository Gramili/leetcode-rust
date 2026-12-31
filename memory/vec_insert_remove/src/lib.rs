//! Vec insert and remove: ko se pomera unutar bloka kad se element doda ili izbaci iz sredine.
//!
//! Zapamćeno mesto prevodilac ne prati, a zapamćen pogled prati:
//! ```compile_fail,E0502
//! let mut v = vec![10, 20, 30, 40, 50];
//! let x = &v[3];
//! v.remove(1);
//! assert_eq!(*x, 40);
//! ```
//!
//! Umetanje više elemenata odjednom, i zamena izvađenih novima:
//! ```
//! let mut v = vec![10, 20, 30, 40, 50];
//! v.splice(1..1, [1, 2]);
//! assert_eq!(v, [10, 1, 2, 20, 30, 40, 50]);
//! let out: Vec<i32> = v.splice(1..3, [7]).collect();
//! assert_eq!((out, v), (vec![1, 2], vec![10, 7, 20, 30, 40, 50]));
//! ```

pub mod drained;
pub mod inserted;
pub mod removed;
pub mod swapped;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(inserted::run(1), "[10, 5, 20, 30, 40, 50] true");
        assert_eq!(removed::run(1), "20 50");
        assert_eq!(swapped::run(1), "20 [10, 50, 30, 40]");
        assert_eq!(drained::run(1), "Some(20) [10, 40, 50]");
    }

    /// Zapamćeno mesto 3 posle svakog od ovih brisanja pokazuje na 50, a ne na 40.
    #[test]
    fn a_remembered_place_goes_stale() {
        for at in 0..=3 {
            assert_eq!(removed::run(at), format!("{} 50", 10 * (at + 1)));
        }
    }

    /// Ni jedna od ove četiri radnje ne traži nov blok i ne menja kapacitet.
    #[test]
    fn the_block_stays() {
        let mut v = Vec::with_capacity(8);
        v.extend([10, 20, 30, 40, 50]);
        let (at, cap) = (v.as_ptr(), v.capacity());
        v.insert(1, 5);
        v.remove(0);
        v.swap_remove(1);
        v.drain(0..2);
        assert_eq!(v, [30, 40]);
        assert_eq!((v.as_ptr(), v.capacity()), (at, cap));
    }

    /// U pun niz `insert` prvo mora da nađe veći blok, kao `push`.
    #[test]
    fn insert_into_a_full_vec_grows() {
        let mut v = vec![10, 20, 30, 40, 50];
        assert_eq!(v.capacity(), 5);
        v.insert(1, 5);
        assert_eq!((v.len(), v.capacity()), (6, 10));
    }

    /// Koliko je elemenata promenilo mesto, za hiljadu različitih brojeva.
    #[test]
    fn moves_by_rule() {
        fn moved(work: impl FnOnce(&mut Vec<usize>)) -> usize {
            let mut v: Vec<usize> = (0..1000).collect();
            work(&mut v);
            v.iter()
                .enumerate()
                .filter(|&(i, &x)| x < 1000 && x != i)
                .count()
        }
        assert_eq!(moved(|v| v.insert(0, 1000)), 1000);
        assert_eq!(
            moved(|v| {
                let _ = v.remove(0);
            }),
            999
        );
        assert_eq!(
            moved(|v| {
                let _ = v.swap_remove(0);
            }),
            1
        );
        assert_eq!(moved(|v| drop(v.drain(..10))), 990);
        assert_eq!(
            moved(|v| {
                let _ = v.pop();
            }),
            0
        );
        // Deset puta remove(0): svaki poziv pomera sve preostale.
        assert_eq!((0..10).map(|k| 999 - k).sum::<usize>(), 9945);
    }

    /// Kod tekstova se pomeraju adresa, dužina i kapacitet, a slova stoje.
    #[test]
    fn letters_do_not_move() {
        let mut v = vec![String::from("a"), String::from("b"), String::from("c")];
        let letters = v[2].as_ptr();
        v.remove(0);
        assert_eq!((v[1].as_str(), v[1].as_ptr()), ("c", letters));
        assert_eq!(size_of::<String>(), 24);
    }

    /// Dok vađenje traje, dužina niza je već spuštena na početak opsega. Vidi se kad se
    /// iterator zaboravi umesto da nestane. Dokumentacija ne obećava koliko tada ostane.
    #[test]
    fn drain_lowers_the_length_first() {
        for at in 0..=3 {
            let mut v = vec![10, 20, 30, 40, 50];
            std::mem::forget(v.drain(at..at + 2));
            assert_eq!(v.len(), at);
        }
    }

    /// Mesto za `insert` sme da bude i kraj niza, a za `remove` ne sme.
    #[test]
    fn insert_at_the_end_is_push() {
        let mut v = vec![10, 20];
        v.insert(2, 30);
        assert_eq!(v, [10, 20, 30]);
    }

    #[test]
    #[should_panic(expected = "removal index (is 2) should be < len (is 2)")]
    fn remove_past_the_end_panics() {
        vec![10, 20].remove(2);
    }

    #[test]
    #[should_panic(expected = "insertion index (is 3) should be <= len (is 2)")]
    fn insert_past_the_end_panics() {
        vec![10, 20].insert(3, 30);
    }
}
