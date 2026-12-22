//! Po jedan tekst za svaki red: slovo dodaj na kraj reda u kom se nalaziš.
//! Vreme O(n), dodatna memorija O(n).

pub fn convert(s: String, num_rows: i32) -> String {
    let rows = num_rows as usize;

    // Bez ovoga bi za jedan red prvi korak nadole izašao iz niza.
    if rows == 1 || rows >= s.len() {
        return s;
    }

    // Kolone nas ne zanimaju: unutar reda su slova već u pravom redosledu.
    let mut lines = vec![String::new(); rows];

    let mut row = 0;
    let mut down = false; // na prvom slovu se odmah obrne u true
    for letter in s.chars() {
        lines[row].push(letter);

        // Na gornjoj i donjoj ivici se menja smer.
        if row == 0 || row == rows - 1 {
            down = !down;
        }
        // Smer je već ispravljen, pa row ne može da izađe iz opsega.
        if down { row += 1 } else { row -= 1 }
    }

    // Spoji redove odozgo nadole u jedan tekst.
    lines.concat()
}
