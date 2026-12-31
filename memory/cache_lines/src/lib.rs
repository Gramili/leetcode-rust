//! Cache lines: ista tabela pročitana po redovima i po kolonama.

pub mod by_columns;
pub mod by_rows;
pub mod column_totals;
pub mod first_column;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn page_example() {
        assert_eq!(by_rows::run(3), 78);
        assert_eq!(by_columns::run(3), 78);
        assert_eq!(first_column::run(3), 15);
        assert_eq!(column_totals::run(3), 24);
    }

    /// Red je cela linija: 64 bajta, na adresi deljivoj sa 64.
    #[test]
    fn a_row_is_one_line() {
        use by_rows::Row;
        assert_eq!((size_of::<Row>(), align_of::<Row>()), (64, 64));
        assert_eq!((size_of::<u128>(), align_of::<u128>()), (16, 16));
        for rows in 2..=4 {
            let table = by_rows::build(rows);
            assert_eq!(table.capacity(), rows);
            for (i, row) in table.iter().enumerate() {
                let start = table.as_ptr() as usize;
                let at = std::ptr::from_ref(row) as usize;
                assert_eq!((at % 64, at - start), (0, 64 * i));
            }
        }
    }

    /// Običan `Vec<u128>` obećava samo poravnanje na 16, pa red od
    /// četiri broja sme da se prostire preko dve linije.
    #[test]
    fn an_unaligned_row_touches_two_lines() {
        let lines = |start: usize| (start % 64 + 64).div_ceil(64);
        assert_eq!(lines(0), 1);
        assert_eq!([16, 32, 48].map(lines), [2, 2, 2]);
    }

    /// Model sa slike: keš prima `room` linija, a kad je pun, izlazi
    /// ona koja najduže nije čitana. Vraća broj čekanja na RAM.
    fn waits(reads: impl Iterator<Item = usize>, room: usize) -> usize {
        let mut cache: Vec<usize> = Vec::new();
        let mut waits = 0;
        for line in reads {
            if let Some(i) = cache.iter().position(|&x| x == line) {
                cache.remove(i);
            } else {
                waits += 1;
                if cache.len() == room {
                    cache.remove(0);
                }
            }
            cache.push(line);
        }
        waits
    }

    fn rows_first(n: usize) -> impl Iterator<Item = usize> {
        (0..n).flat_map(|r| [r; 4])
    }

    fn columns_first(n: usize) -> impl Iterator<Item = usize> {
        (0..4).flat_map(move |_| 0..n)
    }

    /// Brojevi čekanja sa slike i iz tabele u pravilima.
    #[test]
    fn waits_on_the_picture() {
        for n in 2..=4 {
            assert_eq!(waits(rows_first(n), 2), n);
            assert_eq!(waits(0..n, 2), n);
        }
        assert_eq!(waits(columns_first(2), 2), 2);
        assert_eq!(waits(columns_first(3), 2), 12);
        assert_eq!(waits(columns_first(4), 2), 16);
    }

    /// Isto sa kešom od 512 linija, koliko staje u 32 KiB.
    #[test]
    fn waits_with_a_real_size() {
        assert_eq!(32 * 1024 / 64, 512);
        assert_eq!(waits(columns_first(512), 512), 512);
        assert_eq!(waits(columns_first(513), 512), 4 * 513);
        assert_eq!(waits(rows_first(513), 512), 513);
    }

    /// Sve funkcije nad istom tabelom daju isto što i računanje napamet.
    #[test]
    fn same_sums() {
        for rows in 0..50 {
            let n = rows as u128;
            let all = 2 * n * (4 * n + 1);
            assert_eq!(by_rows::run(rows), all);
            assert_eq!(by_columns::run(rows), all);
            assert_eq!(first_column::run(rows), n * (2 * n + 1) - 2 * n);
            assert_eq!(column_totals::run(rows), 2 * n * (n + 1));
        }
    }
}
