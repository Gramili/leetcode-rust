//! Skini gornji red, okreni ostatak ulevo, pa ponovi.
//! Vreme O(m · n · min(m, n)), dodatna memorija O(m · n).

pub fn spiral_order(mut matrix: Vec<Vec<i32>>) -> Vec<i32> {
    let mut order = Vec::new();

    while !matrix.is_empty() {
        // Gornji red je uvek sledeći deo spirale.
        order.extend(matrix.remove(0));

        // Posle poslednjeg reda nema kolona, pa će i nova tabela
        // biti prazna i petlja staje.
        let cols = matrix.first().map_or(0, Vec::len);

        // Okretanje ulevo: poslednja kolona postaje gornji red,
        // pretposlednja drugi, i tako redom.
        matrix = (0..cols)
            .rev()
            .map(|col| matrix.iter().map(|row| row[col]).collect())
            .collect();
    }

    order
}
