//! Nested and flat Vec: ista tabela u mnogo blokova i u jednom.
//!
//! Dva reda se ne mogu uzeti za izmenu jedan za drugim, ni kad su nizovi:
//! ```compile_fail,E0499
//! let mut table = vec![[11, 12, 13], [21, 22, 23]];
//! let a = &mut table[0];
//! let b = &mut table[1];
//! std::mem::swap(a, b);
//! ```
//! Red pogrešne širine u `Vec<[i32; 3]>` se ne prevodi:
//! ```compile_fail,E0308
//! let mut table: Vec<[i32; 3]> = Vec::new();
//! table.push([11, 12]);
//! ```

pub mod arrays;
pub mod flat;
pub mod nested;
pub mod split;
pub mod wrong_column;

/// Broji traženja memorije i tražene bajtove u svojoj niti.
#[cfg(test)]
mod counting {
    use std::alloc::{GlobalAlloc, Layout, System};
    use std::cell::Cell;

    thread_local!(static SEEN: Cell<(usize, usize)> = const { Cell::new((0, 0)) });

    struct Counting;
    unsafe impl GlobalAlloc for Counting {
        unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
            let (blocks, bytes) = SEEN.get();
            SEEN.set((blocks + 1, bytes + layout.size()));
            unsafe { System.alloc(layout) }
        }
        unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
            unsafe { System.dealloc(ptr, layout) }
        }
    }
    #[global_allocator]
    static COUNTING: Counting = Counting;

    /// Izvrši posao i vrati rezultat, broj traženja i zbir bajtova.
    pub fn count<T>(work: impl FnOnce() -> T) -> (T, usize, usize) {
        SEEN.set((0, 0));
        let out = work();
        let (blocks, bytes) = SEEN.get();
        (out, blocks, bytes)
    }
}

// Tabele u testovima su namerno `Vec`, i kad bi niz bio dovoljan.
#[cfg(test)]
#[allow(clippy::useless_vec)]
mod tests {
    use super::counting::count;
    use super::*;

    fn nested_table(rows: usize, width: usize) -> Vec<Vec<i32>> {
        let mut table = Vec::with_capacity(rows);
        for _ in 0..rows {
            table.push(vec![7; width]);
        }
        table
    }

    #[test]
    fn page_example() {
        for rows in 2..=4 {
            assert_eq!(nested::run(rows), 23);
            assert_eq!(flat::run(rows), 23);
            assert_eq!(arrays::run(rows), 23);
            assert_eq!(wrong_column::run(rows), "None Some(21)");
            assert_eq!(split::run(rows), 21);
        }
    }

    /// Blokovi i bajtovi sa slike i iz tabele u pravilima.
    #[test]
    fn blocks_and_bytes() {
        for rows in 2..=4 {
            let (_, blocks, bytes) = count(|| nested::run(rows));
            assert_eq!((blocks, bytes), (rows + 1, rows * 24 + rows * 12));
            let (_, blocks, bytes) = count(|| flat::run(rows));
            assert_eq!((blocks, bytes), (1, rows * 12));
            let (_, blocks, bytes) = count(|| arrays::run(rows));
            assert_eq!((blocks, bytes), (1, rows * 12));
        }
        let (_, blocks, bytes) = count(|| nested_table(1000, 1000));
        assert_eq!((blocks, bytes), (1001, 4_024_000));
        let (_, blocks, bytes) = count(|| nested_table(1000, 3));
        assert_eq!((blocks, bytes), (1001, 36_000));
        let (_, blocks, bytes) = count(|| vec![7i32; 1000 * 3]);
        assert_eq!((blocks, bytes), (1, 12_000));
    }

    #[test]
    fn sizes_of_one_row() {
        assert_eq!(size_of::<Vec<i32>>(), 24);
        assert_eq!(size_of::<[i32; 3]>(), 12);
    }

    /// Redovi u jednom bloku su tačno jedan iza drugog.
    #[test]
    fn rows_of_arrays_touch() {
        let table = vec![[11, 12, 13], [21, 22, 23]];
        assert_eq!(table[0].as_ptr_range().end, table[1].as_ptr());
        assert_eq!(table.as_flattened(), [11, 12, 13, 21, 22, 23]);
    }

    /// Zamenjena su dva zapisa, a brojevi su ostali na svojim adresama.
    #[test]
    fn swapping_rows_leaves_the_numbers() {
        let mut table = vec![vec![11, 12, 13], vec![21, 22, 23]];
        let before = [table[0].as_ptr(), table[1].as_ptr()];
        let (top, rest) = table.split_at_mut(1);
        std::mem::swap(&mut top[0], &mut rest[0]);
        assert_eq!(before, [table[1].as_ptr(), table[0].as_ptr()]);
        table.swap(0, 1);
        assert_eq!(before, [table[0].as_ptr(), table[1].as_ptr()]);
    }

    /// U jednom bloku se za zamenu redova prepisuju sami brojevi.
    #[test]
    fn swapping_rows_in_one_block() {
        let mut table = vec![11, 12, 13, 21, 22, 23];
        let (top, rest) = table.split_at_mut(3);
        top.swap_with_slice(&mut rest[..3]);
        assert_eq!(table, [21, 22, 23, 11, 12, 13]);
    }

    #[test]
    fn other_ways_to_two_rows() {
        let mut table = vec![vec![1], vec![2], vec![3]];
        if let Ok([a, c]) = table.get_disjoint_mut([0, 2]) {
            a[0] += c[0];
        }
        assert_eq!(table[0], [4]);
        if let [a, b, ..] = &mut table[..] {
            b[0] += a[0];
        }
        assert_eq!(table[1], [6]);
    }

    /// Redovi različite dužine: ugnježđen oblik ih prima, a drugi ne.
    #[test]
    fn rows_may_differ_only_when_nested() {
        let mut table = vec![vec![1, 2], vec![3]];
        table[1].extend([4, 5]);
        assert_eq!((table[0].len(), table[1].len()), (2, 3));
    }

    /// `vec![red; n]` pravi n posebnih redova, svaki u svom bloku.
    #[test]
    fn vec_macro_makes_separate_rows() {
        let mut table = vec![vec![0; 3]; 2];
        table[0][0] = 5;
        assert_eq!(table, [[5, 0, 0], [0, 0, 0]]);
    }
}
