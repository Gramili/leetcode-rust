//! Računanje indeksa: odmah čitaj slova redom kojim idu u rezultat.
//! Vreme O(n), dodatna memorija O(1) bez rezultata. Izabrano rešenje.

pub fn convert(s: String, num_rows: i32) -> String {
    let rows = num_rows as usize;
    let bytes = s.as_bytes();
    let n = bytes.len();

    // Za k = 1 bi korak bio 2 - 2 = 0, a step_by(0) prekida program.
    // Za k >= n je rezultat isti kao ulaz, pa nema šta da se računa.
    if rows == 1 || rows >= n {
        return s;
    }

    // Posle 2k - 2 slova putanja je opet u prvom redu i sve se ponavlja.
    let cycle = 2 * rows - 2;
    let mut result = String::with_capacity(n);

    for row in 0..rows {
        // Slova iz ovog reda na putu nadole: row, row + cycle, ...
        for down in (row..n).step_by(cycle) {
            result.push(bytes[down] as char);

            // Isti red na putu nagore. Do dna ima k - 1 - row koraka i
            // isto toliko nazad, ukupno cycle - 2 * row.
            let up = down + cycle - 2 * row;

            // U prvom i poslednjem redu se put samo okreće, pa tu nema
            // drugog slova. Poslednji krug može i da bude nepotpun.
            if row > 0 && row < rows - 1 && up < n {
                result.push(bytes[up] as char);
            }
        }
    }
    result
}
