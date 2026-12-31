//! False sharing: dva brojača koja niko ne deli, u liniji koju dele svi.

pub mod apart;
pub mod local;
pub mod reader;
pub mod same_line;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::offset_of;

    #[test]
    fn page_example() {
        assert_eq!(same_line::run(3), 6);
        assert_eq!(apart::run(3), 6);
        assert_eq!(local::run(3), 6);
        assert_eq!(reader::run(3), 18);
    }

    /// Raspored sa slike: jedna linija od 64 bajta, ili dve.
    #[test]
    fn where_the_counters_are() {
        use {apart::Counters as Two, reader::Shared, same_line::Counters as One};
        assert_eq!((size_of::<One>(), align_of::<One>()), (64, 64));
        assert_eq!((size_of::<Shared>(), align_of::<Shared>()), (64, 64));
        assert_eq!((size_of::<Two>(), align_of::<Two>()), (128, 64));
        assert_eq!(size_of::<local::Counters>(), 64);

        let line = |at: usize| at / 64;
        let one = Box::new(One::default());
        let first = std::ptr::from_ref(&one.first) as usize;
        let second = std::ptr::from_ref(&one.second) as usize;
        assert_eq!(line(first), line(second));
        assert_eq!(first.abs_diff(second), 8);
        let two = Box::new(Two::default());
        let first = std::ptr::from_ref(&two.first) as usize;
        let second = std::ptr::from_ref(&two.second) as usize;
        assert_eq!(line(first).abs_diff(line(second)), 1);
        assert_eq!(offset_of!(apart::Own, 0), 0);
    }

    /// `Vec` brojača: 8 u liniji, a poravnat tip uzima po celu liniju.
    #[test]
    fn a_vec_of_counters() {
        use std::sync::atomic::AtomicU64;
        assert_eq!(64 / size_of::<AtomicU64>(), 8);
        assert_eq!(size_of::<apart::Own>(), 64);
        let v: Vec<apart::Own> = (0..4).map(|_| apart::Own::default()).collect();
        for (i, one) in v.iter().enumerate() {
            let start = v.as_ptr() as usize;
            let at = std::ptr::from_ref(one) as usize;
            assert_eq!((at % 64, at - start), (0, 64 * i));
        }
    }

    /// Model sa slike: linija je kod onoga ko ju je poslednji tražio, a
    /// niti se smenjuju. Vraća broj prelazaka linije. Glavna nit (0) je
    /// brojače napravila, pa su na početku sve linije kod nje.
    fn moves(touches: impl Iterator<Item = (usize, usize)>) -> usize {
        let mut at = [0; 2];
        let step = |(thread, line): (usize, usize)| {
            let moved = at[line] != thread;
            at[line] = thread;
            usize::from(moved)
        };
        touches.map(step).sum()
    }

    #[test]
    fn moves_on_the_picture() {
        for rounds in 2..=4 {
            let turns = || (0..2 * rounds).map(|i| i % 2);
            assert_eq!(moves(turns().map(|t| (t, 0))), 2 * rounds - 1);
            assert_eq!(moves(turns().map(|t| (t, t))), 1);
            assert_eq!(moves([(0, 0), (1, 0)].into_iter()), 1);
        }
    }

    /// Raspored u memoriji ne menja rezultat, samo brzinu.
    #[test]
    fn same_sums() {
        for rounds in (0..50).chain([10_000]) {
            assert_eq!(same_line::run(rounds), 2 * rounds);
            assert_eq!(apart::run(rounds), 2 * rounds);
            assert_eq!(local::run(rounds), 2 * rounds);
            assert_eq!(reader::run(rounds), 6 * rounds);
        }
    }
}
