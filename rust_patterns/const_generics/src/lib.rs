//! Const generics for sizes: množenje tabela kojima se veličine ne slažu.
//! Bez provere, sa proverom dok program radi, i sa veličinama u tipu.
//!
//! Količine 2×3 puta cene 2×2: `Matrix<2, 3>` traži `Matrix<3, _>`.
//!
//! ```compile_fail,E0308
//! use pat_const_generics::typed::Matrix;
//! let orders = Matrix([[2, 1, 0], [0, 3, 1]]);
//! let prices = Matrix([[10, 12], [5, 4]]);
//! orders.mul(&prices);
//! ```
//!
//! Isti poziv sa cenama 3×2 prolazi, i rezultat ima tip 2×2:
//!
//! ```
//! use pat_const_generics::typed::Matrix;
//! let orders = Matrix([[2, 1, 0], [0, 3, 1]]);
//! let prices = Matrix([[10, 12], [5, 4], [8, 9]]);
//! let bill: Matrix<2, 2> = orders.mul(&prices);
//! assert_eq!(bill, Matrix([[25, 28], [23, 21]]));
//! ```
//!
//! Zamenjeni činioci se ovde uhvate tek po tipu rezultata, 3×3:
//!
//! ```compile_fail,E0308
//! use pat_const_generics::typed::Matrix;
//! let orders = Matrix([[2, 1, 0], [0, 3, 1]]);
//! let prices = Matrix([[10, 12], [5, 4], [8, 9]]);
//! let bill: Matrix<2, 2> = prices.mul(&orders);
//! ```
//!
//! Redovi nejednake dužine nisu niz:
//!
//! ```compile_fail,E0308
//! use pat_const_generics::typed::Matrix;
//! let orders = Matrix([[2, 1, 0], [0, 3]]);
//! ```
//!
//! Veličina iz promenljive ne može u tip:
//!
//! ```compile_fail,E0435
//! use pat_const_generics::typed::Matrix;
//! let n = std::env::args().count();
//! let table: Matrix<n, 2> = Matrix([[0; 2]; n]);
//! ```
//!
//! Račun sa parametrom u tipu stabilan Rust ne dozvoljava:
//!
//! ```compile_fail
//! fn grow<const N: usize>(row: [i64; N]) -> [i64; { N + 1 }] {
//!     let mut out = [0; N + 1];
//!     out[..N].copy_from_slice(&row);
//!     out
//! }
//! ```
//!
//! Tabele različitih veličina su različiti tipovi, pa ne idu u isti niz:
//!
//! ```compile_fail,E0308
//! use pat_const_generics::typed::Matrix;
//! let all = vec![Matrix([[1, 2]]), Matrix([[1], [2]])];
//! ```

pub mod checked;
pub mod typed;
pub mod unchecked;

#[cfg(test)]
mod tests {
    use super::{checked, typed, unchecked};
    use std::panic::catch_unwind;

    fn plain(rows: usize, cols: usize, data: &[i64]) -> unchecked::Matrix {
        let data = data.to_vec();
        unchecked::Matrix { rows, cols, data }
    }

    fn safe(rows: usize, cols: usize, data: &[i64]) -> checked::Matrix {
        checked::Matrix::new(rows, cols, data.to_vec()).unwrap()
    }

    /// Cenovnik ima red viška: bez provere izađe broj, i to pogrešan.
    #[test]
    fn page_example() {
        let orders = [2, 1, 0, 3];
        let prices = [15, 14, 10, 12, 5, 4];
        let bill = plain(2, 2, &orders).mul(&plain(3, 2, &prices));
        assert_eq!(bill.data, [40, 40, 30, 36]);
        let error = safe(2, 2, &orders).mul(&safe(3, 2, &prices));
        let error = error.unwrap_err();
        assert_eq!(error, checked::SizeError { cols: 2, rows: 3 });
        assert_eq!(error.to_string(), "kolona je 2, a redova 3");
    }

    /// Kad redova nedostaje, isti kod padne.
    #[test]
    fn missing_row_panics() {
        let work = || plain(2, 3, &[2, 1, 0, 0, 3, 1]).mul(&plain(2, 2, &[1; 4]));
        assert!(catch_unwind(work).is_err());
    }

    #[test]
    fn all_agree_when_sizes_fit() {
        let (a, b) = ([2, 1, 0, 0, 3, 1], [10, 12, 5, 4, 8, 9]);
        let want = [25, 28, 23, 21];
        assert_eq!(plain(2, 3, &a).mul(&plain(3, 2, &b)).data, want);
        let product = safe(2, 3, &a).mul(&safe(3, 2, &b)).unwrap();
        assert_eq!(product.data(), want);
        let a = typed::Matrix([[2, 1, 0], [0, 3, 1]]);
        let b = typed::Matrix([[10, 12], [5, 4], [8, 9]]);
        assert_eq!(a.mul(&b).0.concat(), want);
        // Jedinična tabela ništa ne menja.
        assert_eq!(b.mul(&typed::Matrix([[1, 0], [0, 1]])), b);
    }

    /// Ulaz sa strane prolazi proveru jednom, na granici.
    #[test]
    fn from_rows_checks_at_the_edge() {
        let rows = vec![vec![1, 2], vec![3, 4], vec![5, 6]];
        assert!(typed::Matrix::<3, 2>::from_rows(&rows).is_some());
        assert!(typed::Matrix::<2, 2>::from_rows(&rows).is_none());
        assert!(typed::Matrix::<3, 3>::from_rows(&rows).is_none());
        assert!(typed::Matrix::<2, 2>::from_rows(&[vec![1, 2], vec![3]]).is_none());
    }

    /// Kvadratne tabele: zamenu činilaca ne vidi ni tip.
    #[test]
    fn square_swap_is_not_caught() {
        let a = typed::Matrix([[2, 1], [0, 3]]);
        let b = typed::Matrix([[10, 12], [5, 4]]);
        assert_ne!(a.mul(&b), b.mul(&a));
    }

    /// Veličina je samo u tipu: tabela zauzima tačno svoje brojeve.
    #[test]
    fn size_costs_nothing_in_memory() {
        assert_eq!(size_of::<typed::Matrix<2, 3>>(), 6 * 8);
        assert_eq!(size_of::<typed::Matrix<100, 100>>(), 80_000);
        // Dve veličine i Vec, bez samih brojeva.
        assert_eq!(size_of::<checked::Matrix>(), 5 * size_of::<usize>());
    }

    #[test]
    fn new_rejects_wrong_count() {
        assert!(checked::Matrix::new(2, 2, vec![1, 2, 3]).is_none());
        assert!(checked::Matrix::new(usize::MAX, 2, vec![]).is_none());
    }

    /// Ključ tačne dužine iz isečka: ista provera na granici, iz std.
    #[test]
    fn key_length() {
        fn first(key: &[u8; 16]) -> u8 {
            key[0]
        }
        let input = vec![7u8; 16];
        let key: &[u8; 16] = input.as_slice().try_into().unwrap();
        assert_eq!(first(key), 7);
        assert!(<&[u8; 16]>::try_from(&input[..15]).is_err());
    }
}
