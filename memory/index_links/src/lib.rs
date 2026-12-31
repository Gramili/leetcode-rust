//! Indices instead of pointers: isto stablo sa adresama od 8 bajtova, sa
//! mestima u nizu od 8, i sa mestima od 4 bajta.

pub mod boxed;
pub mod nonzero;
pub mod small_index;
pub mod wide_index;

#[cfg(test)]
mod tests {
    use super::*;
    use std::mem::offset_of;
    use std::num::NonZeroU32;

    const KEYS: [u32; 5] = [50, 20, 80, 10, 30];

    fn all(keys: &[u32]) -> [usize; 4] {
        [
            boxed::run(keys),
            wide_index::run(keys),
            small_index::run(keys),
            nonzero::run(keys),
        ]
    }

    #[test]
    fn page_example() {
        assert_eq!(all(&KEYS), [11; 4]);
        assert_eq!(all(&[]), [0; 4]);
        assert_eq!(all(&[7]), [1; 4]);
        assert_eq!(all(&[1, 2, 3, 4, 5]), [15; 4]);
    }

    /// Izmešani ključevi 0..n, uvek isti za isto n.
    fn shuffled(n: u32) -> Vec<u32> {
        let mut keys: Vec<u32> = (0..n).collect();
        let mut seed = 0x2545_F491_4F6C_DD1D_u64;
        for i in (1..keys.len()).rev() {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            keys.swap(i, (seed >> 20) as usize % (i + 1));
        }
        keys
    }

    /// Svaki ključ se nalazi istim brojem poseta u sva četiri oblika.
    #[test]
    fn all_trees_are_the_same_tree() {
        for n in [2, 10, 300, 5000] {
            let keys = shuffled(n);
            let (mut a, mut b, mut c, mut d) = (None, vec![], vec![], vec![]);
            for &key in &keys {
                boxed::insert(&mut a, key);
                wide_index::insert(&mut b, key);
                small_index::insert(&mut c, key);
                nonzero::insert(&mut d, key);
            }
            // I ključ koga nema (n) prolazi isti put.
            for key in 0..=n {
                let steps = boxed::find(&a, key);
                assert_eq!(wide_index::find(&b, key), steps);
                assert_eq!(small_index::find(&c, key), steps);
                assert_eq!(nonzero::find(&d, key), steps);
            }
        }
    }

    #[allow(dead_code)]
    struct With<Link> {
        key: u32,
        left: Link,
        right: Link,
    }

    #[test]
    fn node_sizes() {
        assert_eq!(size_of::<boxed::Node>(), 24);
        assert_eq!(size_of::<wide_index::Node>(), 24);
        assert_eq!(size_of::<small_index::Node>(), 12);
        assert_eq!(size_of::<nonzero::Node>(), 12);
        // Zamke: Option oko običnog broja traži svoje mesto.
        assert_eq!(size_of::<With<Option<u32>>>(), 20);
        assert_eq!(size_of::<With<Option<usize>>>(), 40);
        // Ni manji ključ ne pomaže dok su veze od 8 bajtova.
        assert_eq!(size_of::<(u8, usize, usize)>(), 24);
        assert_eq!(size_of::<Option<Box<u8>>>(), 8);
        assert_eq!(size_of::<Option<NonZeroU32>>(), 4);
    }

    /// Mesta polja sa trake bajtova u četvrtom programu.
    #[test]
    fn offsets_on_the_picture() {
        use {boxed::Node as B, nonzero::Node as Z};
        type O = With<Option<u32>>;
        let boxed = [
            offset_of!(B, left),
            offset_of!(B, right),
            offset_of!(B, key),
        ];
        assert_eq!(boxed, [0, 8, 16]);
        let option = [
            offset_of!(O, left),
            offset_of!(O, right),
            offset_of!(O, key),
        ];
        assert_eq!(option, [0, 8, 16]);
        let nonzero = [
            offset_of!(Z, key),
            offset_of!(Z, left),
            offset_of!(Z, right),
        ];
        assert_eq!(nonzero, [0, 4, 8]);
    }

    /// Prazna veza je u memoriji nula; to dokumentacija obećava.
    #[test]
    fn none_is_zero() {
        // SAFETY: isto su veliki, a svaki niz bitova je ispravan u32.
        let raw = |link: nonzero::Link| unsafe { std::mem::transmute::<_, u32>(link) };
        assert_eq!((raw(None), raw(NonZeroU32::new(4))), (0, 4));
    }

    /// Koje linije od 64 bajta zauzima čvor `i`, kad su čvorovi na jednakom
    /// razmaku od početka linije.
    fn lines(i: usize, step: usize, size: usize) -> std::ops::RangeInclusive<usize> {
        i * step / 64..=(i * step + size - 1) / 64
    }

    #[test]
    fn lines_on_the_picture() {
        let count = |step, size| 1 + lines(4, step, size).last().unwrap();
        assert_eq!([count(32, 24), count(24, 24), count(12, 12)], [3, 2, 1]);
        // Treći čvor od 24 bajta leži preko dve linije.
        assert_eq!(lines(2, 24, 24), 0..=1);
    }

    #[test]
    fn the_block_on_the_picture() {
        let mut tree = Vec::with_capacity(5);
        KEYS.iter().for_each(|&k| small_index::insert(&mut tree, k));
        assert_eq!((tree.capacity(), size_of_val(&tree[..])), (5, 60));
        const X: u32 = small_index::NONE;
        let cells: Vec<u32> = tree.iter().flat_map(|n| [n.key, n.left, n.right]).collect();
        let picture = [50, 1, 2, 20, 3, 4, 80, X, X, 10, X, X, 30, X, X];
        assert_eq!(cells, picture);
        let mut wide = Vec::with_capacity(5);
        KEYS.iter().for_each(|&k| wide_index::insert(&mut wide, k));
        assert_eq!((wide.capacity(), size_of_val(&wide[..])), (5, 120));
    }

    /// Blokovi od 24 bajta traženi redom: alokator na ovom računaru ih daje
    /// na razmaku od 32, a kad je posle svakog tražen i blok od 40, kao u
    /// merenju „rasuto“, na 80. Neki par sme da odstupi, zbog ranije
    /// oslobođenih.
    #[test]
    #[cfg(all(target_os = "linux", target_env = "gnu", target_pointer_width = "64"))]
    fn a_boxed_node_takes_32_bytes() {
        fn close<T>(gap: usize, other: impl Fn() -> T) -> usize {
            let node = |key| {
                Box::new(boxed::Node {
                    key,
                    left: None,
                    right: None,
                })
            };
            let nodes: Vec<_> = (0..1000).map(|key| (node(key), other())).collect();
            let at = |i: usize| &raw const *nodes[i].0 as usize;
            (1..1000)
                .filter(|&i| at(i).wrapping_sub(at(i - 1)) == gap)
                .count()
        }
        assert!(close(32, || ()) > 900);
        assert!(close(80, || Box::new([0_u32; 10])) > 900);
    }

    /// `as u32` tiho odseče preveliko mesto, a `try_from` ga odbije.
    #[test]
    fn too_many_for_u32() {
        let place = (1_u64 << 32) + 7;
        assert_eq!(place as u32, 7);
        assert!(u32::try_from(place).is_err());
    }

    /// Premeštanje celog niza ne dira veze.
    #[test]
    fn a_copy_of_the_block_is_a_working_tree() {
        let mut tree = Vec::new();
        KEYS.iter().for_each(|&k| nonzero::insert(&mut tree, k));
        let moved: Vec<nonzero::Node> = tree.into_iter().rev().rev().collect();
        assert!(KEYS.iter().all(|&k| nonzero::find(&moved, k) > 0));
        assert_eq!(nonzero::find(&moved, 30), 3);
    }
}
