//! Gruba sila: na svakom polju probaj oba smera i saberi.
//! Vreme O(2ᵐ⁺ⁿ), memorija O(m + n) za rekurziju.

pub fn unique_paths(m: i32, n: i32) -> i32 {
    /// Broj puteva kroz tabelu sa `rows` redova i `cols` kolona.
    fn paths(rows: i32, cols: i32) -> i32 {
        // Jedan red ili jedna kolona: samo pravo, pa je put jedan.
        if rows == 1 || cols == 1 {
            return 1;
        }
        // Posle koraka nadole ostaje tabela sa jednim redom manje, a posle
        // koraka udesno sa jednom kolonom manje. Putevi iz te dve grupe se
        // razlikuju već u prvom koraku, pa se ništa ne broji dvaput.
        let down = paths(rows - 1, cols);
        let right = paths(rows, cols - 1);
        down + right
    }

    paths(m, n)
}
