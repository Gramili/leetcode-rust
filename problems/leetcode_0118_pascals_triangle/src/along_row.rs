//! Niz red množenjem: sledeći broj u redu je prethodni puta razlomak.
//! Vreme O(n²), memorija O(1), ne računajući sam odgovor.

pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {
    let mut rows = Vec::with_capacity(num_rows as usize);

    for n in 0..num_rows {
        // Svaki red počinje jedinicom i ne gleda red iznad sebe.
        let mut row = Vec::with_capacity(n as usize + 1);
        let mut value = 1;
        row.push(value);

        for k in 1..=n {
            // C(n, k) = C(n, k - 1) · (n - k + 1) / k. Za 30 redova je
            // najveći proizvod 1 163 381 400, pa još staje u i32.
            value = value * (n - k + 1) / k;
            row.push(value);
        }
        rows.push(row);
    }

    rows
}
