//! Iz reda iznad: svaki unutrašnji broj je zbir dva susedna iznad njega.
//! Vreme O(n²), memorija O(1), ne računajući sam odgovor. Ovo je izabrano
//! rešenje.

pub fn generate(num_rows: i32) -> Vec<Vec<i32>> {
    let num_rows = num_rows as usize;
    let mut rows: Vec<Vec<i32>> = Vec::with_capacity(num_rows);

    // Vrh trougla. Zadatak traži bar jedan red.
    rows.push(vec![1]);

    for n in 1..num_rows {
        // Red iznad je već gotov deo odgovora, pa se samo čita.
        let above = &rows[n - 1];

        // Dužina se zna unapred: jedan broj više nego u redu iznad.
        let mut row = Vec::with_capacity(n + 1);
        row.push(1);
        // Red od n brojeva ima n - 1 susednih parova. Svaki par daje jedan
        // unutrašnji broj.
        row.extend(above.windows(2).map(|pair| pair[0] + pair[1]));
        row.push(1);

        rows.push(row);
    }

    rows
}
