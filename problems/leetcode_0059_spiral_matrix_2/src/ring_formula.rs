//! Broj u svakom polju se izračuna iz reda i kolone, bez hodanja.
//! Vreme O(n²), dodatna memorija O(1).

pub fn generate_matrix(n: i32) -> Vec<Vec<i32>> {
    let value = |row: i32, col: i32| {
        // Koliko je polje udaljeno od najbliže ivice.
        let ring = row.min(col).min(n - 1 - row).min(n - 1 - col);
        // Koliko je brojeva potrošeno na spoljne prstenove.
        let outside = 4 * ring * (n - ring);
        // Udaljenost od gornjeg levog ugla prstena, po redu i koloni.
        let away = (row - ring) + (col - ring);

        if row <= col {
            // Gornja i desna stranica: broj raste sa udaljenošću.
            outside + away + 1
        } else {
            // Donja i leva: isti put, meren od kraja prstena.
            let around = 4 * (n - 1 - 2 * ring);
            outside + around - away + 1
        }
    };

    (0..n)
        .map(|row| (0..n).map(|col| value(row, col)).collect())
        .collect()
}
