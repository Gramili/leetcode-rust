//! Cache levels: isti obilazak nad podacima koji staju u L1, u L2, u L3
//! ili samo u RAM.

pub mod in_order;
pub mod in_parts;
pub mod links_only;
pub mod random_ring;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        for n in [2, 4, 6, 8] {
            assert_eq!(random_ring::run(n), n * (n - 1));
            assert_eq!(in_order::run(n), n * (n - 1));
            assert_eq!(links_only::run(n), n * (n - 1));
            // Posle dva koraka od i ostane 9i + 4.
            let n = n as u64;
            assert_eq!(in_parts::run(n as usize), 9 * n * (n - 1) / 2 + 4 * n);
        }
    }

    #[test]
    fn one_slot_is_one_line() {
        use in_parts::Item;
        use random_ring::Slot;
        assert_eq!((size_of::<Slot>(), align_of::<Slot>()), (64, 64));
        assert_eq!((size_of::<Item>(), align_of::<Item>()), (64, 64));
        let ring = random_ring::build(8);
        assert_eq!(ring.capacity(), 8);
        assert_eq!(ring.as_ptr() as usize % 64, 0);
        let links = links_only::build(8);
        assert_eq!((links.capacity(), size_of_val(&links[..])), (8, 32));
    }

    /// Redom kojim se članovi posećuju u jednom krugu.
    fn tour(ring: &[usize]) -> Vec<usize> {
        let next = |&at: &usize| Some(ring[at]);
        std::iter::successors(Some(0), next)
            .take(ring.len())
            .collect()
    }

    fn links(n: usize) -> Vec<usize> {
        random_ring::build(n).iter().map(|s| s.next).collect()
    }

    /// Mešanje daje jedan krug kroz sve članove, a ne više manjih.
    #[test]
    fn one_ring_through_everyone() {
        for n in (2..200).chain([1000, 4096]) {
            let ring = links(n);
            let mut seen = tour(&ring);
            seen.sort_unstable();
            assert!(seen.into_iter().eq(0..n), "{n}");
            let packed = links_only::build(n);
            assert!(packed.iter().map(|&x| x as usize).eq(ring), "{n}");
        }
    }

    /// Red sa slike, za najveći ulaz.
    #[test]
    fn the_ring_on_the_picture() {
        assert_eq!(links(8), RING_OF_EIGHT);
    }

    const RING_OF_EIGHT: [usize; 8] = [2, 0, 5, 7, 6, 4, 3, 1];

    /// Model sa slike: nivo se određuje po tome koliko je drugih linija
    /// čitano od poslednjeg puta. L1 prima 2, L2 4, L3 6 linija.
    fn levels(reads: impl Iterator<Item = usize>) -> [usize; 4] {
        let mut recent: Vec<usize> = Vec::new();
        let mut found = [0; 4];
        for line in reads {
            let at = recent.iter().rev().position(|&x| x == line);
            let level = match at {
                Some(0..2) => 0,
                Some(2..4) => 1,
                Some(4..6) => 2,
                _ => 3,
            };
            found[level] += 1;
            recent.retain(|&x| x != line);
            recent.push(line);
        }
        found
    }

    #[test]
    fn levels_on_the_picture() {
        let ring = |n: usize| {
            let once = tour(&links(n));
            levels(once.clone().into_iter().chain(once))
        };
        assert_eq!(ring(2), [2, 0, 0, 2]);
        assert_eq!(ring(4), [0, 4, 0, 4]);
        assert_eq!(ring(6), [0, 0, 6, 6]);
        assert_eq!(ring(8), [0, 0, 0, 16]);
        // Samo veze: osam po 4 bajta je pola jedne linije.
        assert_eq!(levels([0; 16].into_iter()), [15, 0, 0, 1]);
        // Po dva člana, dva koraka: drugi korak je uvek u L1.
        let parts = (0..4).flat_map(|p| [2 * p, 2 * p + 1, 2 * p, 2 * p + 1]);
        assert_eq!(levels(parts), [8, 0, 0, 8]);
    }

    /// Koliko linija staje u keš ovog računara.
    #[test]
    fn lines_per_level() {
        let lines = |kib: usize| kib * 1024 / 64;
        assert_eq!([32, 256, 12288].map(lines), [512, 4096, 196_608]);
    }

    /// Podela ne menja rezultat, kakva god bila.
    #[test]
    fn parts_do_not_change_the_result() {
        for n in [1, 7, 100] {
            for size in [1, 2, 3, 64, 1000] {
                let mut parts = in_parts::build(n);
                let mut whole = in_parts::build(n);
                in_parts::process(&mut parts, size, 5);
                in_parts::process(&mut whole, n, 5);
                let values = |t: &[in_parts::Item]| t.iter().map(|x| x.value).collect::<Vec<_>>();
                assert_eq!(values(&parts), values(&whole));
            }
        }
    }
}
