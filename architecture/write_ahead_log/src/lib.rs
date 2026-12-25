//! Write-ahead log: prenos menja dva broja na disku, a pad može da dođe između
//! njih. Upis pravo u podatke, ceo nov primerak pa zamena, i dnevnik u koji
//! izmena ide pre podataka, sa kontrolnim zbirom i oporavkom.

pub mod copy_swap;
pub mod in_place;
pub mod wal;

#[cfg(test)]
mod tests {
    use super::{copy_swap, in_place, wal};

    const START: [u32; 4] = [1000, 500, 200, 50];
    /// Prenosi sa stranice: (sa računa, na račun, iznos), od nule.
    const MOVES: [(usize, usize, u32); 3] = [(0, 1, 300), (1, 2, 100), (3, 0, 50)];

    fn in_place(cells: &[u32]) -> in_place::Bank {
        in_place::Bank {
            cells: cells.to_vec(),
            power: Default::default(),
        }
    }

    fn copy_swap(cells: &[u32]) -> copy_swap::Bank {
        copy_swap::Bank {
            copies: [cells.to_vec(), vec![0; cells.len()]],
            current: 0,
            power: Default::default(),
        }
    }

    fn wal(cells: &[u32]) -> wal::Bank {
        wal::Bank {
            cells: cells.to_vec(),
            log: vec![0; 2 * wal::RECORD],
            round: 1,
            used: 0,
            power: Default::default(),
        }
    }

    /// Stanje posle prvih `n` prenosa bez ijednog pada.
    fn after(n: usize) -> Vec<u32> {
        let mut cells = START.to_vec();
        for (from, to, sum) in &MOVES[..n] {
            cells[*from] -= sum;
            cells[*to] += sum;
        }
        cells
    }

    /// Primer sa stranice: pad usred podataka kod prenosa 2, i pad usred
    /// zapisa u dnevnik kod prenosa 3.
    #[test]
    fn page_example() {
        let mut a = in_place(&START);
        let mut b = copy_swap(&START);
        let mut c = wal(&START);
        for (i, (from, to, sum)) in MOVES.into_iter().enumerate() {
            if i == 1 {
                a.power.left = Some(1);
                b.power.left = Some(1);
                c.power.left = Some(wal::RECORD as u32 + 1);
            }
            if i == 2 {
                c.power.left = Some(3);
            }
            assert_eq!(a.transfer(from, to, sum).is_err(), i == 1);
            assert_eq!(b.transfer(from, to, sum).is_err(), i == 1);
            assert_eq!(c.transfer(from, to, sum).is_err(), i > 0);
            if i > 0 {
                c.recover().unwrap();
            }
        }
        assert_eq!(a.cells, [750, 700, 200, 0]);
        assert_eq!(b.cells(), [750, 800, 200, 0]);
        assert_eq!(c.cells, [700, 700, 300, 50]);
        assert_eq!(START.iter().sum::<u32>(), 1750);
        assert_eq!(a.cells.iter().sum::<u32>(), 1650);
        assert_eq!(b.cells().iter().sum::<u32>(), 1750);
        assert_eq!(c.cells.iter().sum::<u32>(), 1750);
        let written = [&a.power.written, &b.power.written, &c.power.written];
        assert_eq!(written, [&5, &11, &22]);
    }

    /// Pad pre svakog pojedinačnog upisa, i pad pre svakog upisa u samom
    /// oporavku: stanje je uvek ono posle celog broja prenosa.
    #[test]
    fn wal_survives_a_crash_anywhere() {
        for stop in 0..30 {
            for again in 0..12 {
                let mut bank = wal(&START);
                bank.power.left = Some(stop);
                let mut done = 0;
                for (from, to, sum) in MOVES {
                    if bank.transfer(from, to, sum).is_err() {
                        break;
                    }
                    done += 1;
                }
                bank.power.left = Some(again);
                while bank.recover().is_err() {}
                let next = after((done + 1).min(MOVES.len()));
                assert!(bank.cells == after(done) || bank.cells == next);
                // Drugi oporavak ne menja ništa.
                let cells = bank.cells.clone();
                bank.power.left = None;
                bank.recover().unwrap();
                assert_eq!(bank.cells, cells);
            }
        }
    }

    #[test]
    fn copy_survives_a_crash_anywhere() {
        for stop in 0..20 {
            let mut bank = copy_swap(&START);
            bank.power.left = Some(stop);
            let mut done = 0;
            for (from, to, sum) in MOVES {
                if bank.transfer(from, to, sum).is_err() {
                    break;
                }
                done += 1;
            }
            assert_eq!(bank.cells(), after(done));
        }
    }

    /// Koliko brojeva se upiše po prenosu; ove brojke stoje na stranici.
    #[test]
    fn words_written_per_transfer() {
        for n in [4, 1000] {
            let cells = vec![100; n];
            let (mut a, mut b, mut c) = (in_place(&cells), copy_swap(&cells), wal(&cells));
            a.transfer(0, 1, 5).unwrap();
            b.transfer(0, 1, 5).unwrap();
            c.transfer(0, 1, 5).unwrap();
            assert_eq!(a.power.written, 2);
            assert_eq!(b.power.written, n as u32 + 1);
            assert_eq!(c.power.written, 7);
            // Treći prenos ne staje u dnevnik, pa pre njega ide checkpoint.
            c.transfer(0, 1, 5).unwrap();
            c.transfer(0, 1, 5).unwrap();
            assert_eq!(c.power.written, 3 * 7 + 1);
            assert_eq!(c.round, 2);
        }
    }

    /// Zapis iz prošlog kruga fizički stoji u dnevniku, ali se ne vraća.
    #[test]
    fn old_records_do_not_come_back() {
        let mut bank = wal(&START);
        for (from, to, sum) in MOVES {
            bank.transfer(from, to, sum).unwrap();
        }
        // Prvo mesto je pregaženo trećim prenosom, a na drugom je i dalje stari.
        assert_eq!(bank.log[5..9], [1, 700, 2, 300]);
        bank.transfer(1, 0, 10).unwrap();
        bank.checkpoint().unwrap();
        bank.transfer(0, 1, 1).unwrap();
        let cells = bank.cells.clone();
        bank.recover().unwrap();
        assert_eq!(bank.cells, cells);
    }

    /// Figura u „Dublje“: zapis „dodaj 300“ se pri ponovljenom oporavku sabere
    /// dvaput, a zapis „postavi na 800“ ne.
    #[test]
    fn differences_do_not_survive_repeating() {
        let (mut add, mut set) = (500, 500);
        for _ in 0..2 {
            add += 300;
            assert_eq!(
                std::mem::replace(&mut set, 800),
                if add == 800 { 500 } else { 800 }
            );
        }
        assert_eq!((add, set), (1100, 800));
    }
}
