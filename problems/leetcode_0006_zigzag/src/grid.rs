//! Matrica: upiši slova u tabelu kao na crtežu, pa čitaj po redovima.
//! Za k redova i n slova vreme je O(k · n), a memorija isto O(k · n).

pub fn convert(s: String, num_rows: i32) -> String {
    let rows = num_rows as usize;
    let bytes = s.as_bytes();

    // Sa jednim redom nema spuštanja ni penjanja. Ako redova ima bar
    // koliko i slova, svako je samo u svom redu. Tekst se ne menja.
    if rows == 1 || rows >= bytes.len() {
        return s;
    }

    // Jedno spuštanje i penjanje obuhvata 2k - 2 slova i k - 1 kolona.
    // div_ceil zaokružuje naviše, pa i započet krug dobija svoje kolone.
    let cycle = 2 * rows - 2;
    let cols = bytes.len().div_ceil(cycle) * (rows - 1);

    // Nula označava prazno polje; u tekstu iz zadatka se ne pojavljuje.
    let mut grid = vec![vec![0_u8; cols]; rows];

    let (mut row, mut col) = (0, 0);
    for (i, &byte) in bytes.iter().enumerate() {
        grid[row][col] = byte;
        if i % cycle < rows - 1 {
            // Prvih k - 1 koraka kruga: pravo nadole, u istoj koloni.
            row += 1;
        } else {
            // Ostatak kruga: jedno polje gore i jedno udesno.
            row -= 1;
            col += 1;
        }
    }

    // Čitanje red po red. Većina polja je prazna i samo se preskače.
    let mut result = String::with_capacity(bytes.len());
    for line in &grid {
        for &byte in line.iter().filter(|&&byte| byte != 0) {
            result.push(byte as char);
        }
    }
    result
}
