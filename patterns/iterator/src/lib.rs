//! Iterator (GoF, Behavioral): pesme raspoređene po diskovima, sa praznim
//! diskom u sredini. Isti zahtev sa ručnim indeksima, sa sopstvenim
//! iteratorom i sa gotovim adapterima.

pub mod adapters;
pub mod indexes;
pub mod iterator;

#[cfg(test)]
mod tests {
    use super::{adapters, indexes, iterator};
    use std::cell::Cell;

    /// Diskovi iz minuta; ime pesme je slovo po redu.
    const NAMES: [&str; 8] = ["a", "b", "c", "d", "e", "f", "g", "h"];
    macro_rules! disks {
        ($of:ident, $minutes:expr) => {{
            let mut names = NAMES.iter();
            let minutes: Vec<Vec<u32>> = $minutes;
            let song = |minutes| $of::Song {
                name: names.next().unwrap(),
                minutes,
            };
            let mut song = song;
            minutes
                .into_iter()
                .map(|disk| disk.into_iter().map(&mut song).collect::<Vec<_>>())
                .collect::<Vec<_>>()
        }};
    }

    fn page() -> Vec<Vec<u32>> {
        vec![vec![3, 5], vec![], vec![4, 2, 6]]
    }

    /// Primer sa stranice: prazan disk ručnim indeksima izgleda kao kraj.
    #[test]
    fn page_example() {
        assert_eq!(indexes::pick(&disks!(indexes, page()), 3, 2), ["b"]);
        let album = iterator::Album::new(disks!(iterator, page()));
        assert_eq!(iterator::pick(&album, 3, 2), ["b", "c"]);
        assert_eq!(adapters::pick(&disks!(adapters, page()), 3, 2), ["b", "c"]);
        // Prvi klijent je kod sva tri tačan, pa se greška ne vidi po zbiru.
        assert_eq!(indexes::total(&disks!(indexes, page())), 20);
        assert_eq!(iterator::total(&album), 20);
        assert_eq!(adapters::total(&disks!(adapters, page())), 20);
    }

    /// Svi rasporedi do tri pesme na tri diska, protiv običnog spiska.
    #[test]
    fn all_shapes() {
        for code in 0..64usize {
            let sizes = [code % 4, code / 4 % 4, code / 16 % 4];
            if sizes.iter().sum::<usize>() > 8 {
                continue;
            }
            let mut m = 0;
            let shape: Vec<Vec<u32>> = sizes
                .map(|k| {
                    (0..k)
                        .map(|_| {
                            m += 3;
                            m % 7
                        })
                        .collect()
                })
                .to_vec();
            let flat: Vec<u32> = shape.concat();
            for (min, n) in [(0, 1), (2, 2), (4, 8), (0, 0)] {
                let want: Vec<&str> = flat
                    .iter()
                    .zip(NAMES)
                    .filter(|p| *p.0 > min)
                    .map(|p| p.1)
                    .take(n)
                    .collect();
                let album = iterator::Album::new(disks!(iterator, shape.clone()));
                assert_eq!(iterator::pick(&album, min, n), want);
                assert_eq!(
                    adapters::pick(&disks!(adapters, shape.clone()), min, n),
                    want
                );
                if !sizes.contains(&0) {
                    assert_eq!(indexes::pick(&disks!(indexes, shape.clone()), min, n), want);
                }
            }
        }
    }

    /// Sopstveni iterator dobija sve adaptere; dva obilaska ne smetaju jedan drugom.
    #[test]
    fn own_iterator_gets_adapters() {
        let album = iterator::Album::new(disks!(iterator, page()));
        assert_eq!(album.iter().count(), 5);
        assert_eq!(album.iter().map(|s| s.minutes).max(), Some(6));
        let (mut a, mut b) = (album.iter(), album.iter());
        a.next();
        a.next();
        assert_eq!(a.next().map(|s| s.name), Some("c"));
        assert_eq!(b.next().map(|s| s.name), Some("a"));
    }

    /// Lenjost: bez `collect` se ništa ne pogleda, a sa `take(2)` tačno tri pesme.
    #[test]
    fn lazy() {
        let disks = disks!(adapters, page());
        let seen = Cell::new(0);
        let plan = adapters::songs(&disks)
            .inspect(|_| seen.set(seen.get() + 1))
            .filter(|s| s.minutes > 3)
            .take(2);
        assert_eq!(seen.get(), 0);
        assert_eq!(plan.count(), 2);
        assert_eq!(seen.get(), 3);
    }

    /// `flatten` nad nizom ume i unazad, što `impl Iterator` sakriva.
    #[test]
    fn flatten_goes_backwards() {
        let disks = disks!(adapters, page());
        let last: Vec<_> = disks
            .iter()
            .flatten()
            .rev()
            .map(|s| s.name)
            .take(2)
            .collect();
        assert_eq!(last, ["e", "d"]);
    }
}
