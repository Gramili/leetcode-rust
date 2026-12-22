//! Jedan red tabele: u svako polje se stiže odozgo ili sleva.
//! Vreme O(m · n), memorija O(n).

pub fn unique_paths(m: i32, n: i32) -> i32 {
    // Broj puteva do svakog polja u gornjem redu: samo pravo udesno.
    let mut ways = vec![1; n as usize];

    for _ in 1..m {
        // Prva kolona ostaje 1, jer se do nje stiže samo pravo nadole.
        for col in 1..ways.len() {
            // Pre upisa je u ways[col] još broj iz gornjeg reda, a levi
            // sused je već prepisan brojem iz sadašnjeg reda. Tako jedan
            // red zamenjuje celu tabelu.
            ways[col] += ways[col - 1];
        }
    }

    // Poslednje polje je cilj. n je bar 1, pa red nikad nije prazan.
    ways[ways.len() - 1]
}
