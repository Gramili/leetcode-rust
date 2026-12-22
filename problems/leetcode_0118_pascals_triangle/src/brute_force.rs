//! Gruba sila: svaki broj se računa rekurzijom, od vrha trougla naniže.
//! Vreme O(2ⁿ), memorija O(n) za rekurziju, ne računajući sam odgovor.

pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {
    /// Broj na mestu `col` u redu `row`; i redovi i mesta kreću od nule.
    fn value(row: i32, col: i32) -> i32 {
        // Ivice trougla su uvek jedinice. Tu se rekurzija zaustavlja.
        if col == 0 || col == row {
            return 1;
        }
        // Zbir dva broja iz reda iznad. Oba se računaju od početka, iako
        // su već ranije izračunata za prethodni red odgovora.
        let left = value(row - 1, col - 1);
        let right = value(row - 1, col);
        left + right
    }

    (0..num_rows)
        // Red broj `row` ima mesta od 0 do `row`, dakle row + 1 broj.
        .map(|row| (0..=row).map(|col| value(row, col)).collect())
        .collect()
}
