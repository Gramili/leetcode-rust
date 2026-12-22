//! Jedan red tabele: prepreka upisuje nulu, ostala polja sabiraju.
//! Vreme O(m · n), memorija O(n). Ovo je izabrano rešenje.

pub fn unique_paths_with_obstacles(grid: Vec<Vec<i32>>) -> i32 {
    // Red iznad tabele: samo jedan put, i to onaj koji ulazi u start.
    let mut ways = vec![0_i32; grid[0].len()];
    ways[0] = 1;

    for line in &grid {
        // Broj puteva do levog suseda. Levo od prve kolone nema ničega.
        let mut left = 0_i32;
        for (above, &cell) in ways.iter_mut().zip(line) {
            // Odozgo plus sleva. Polje iz kog se ne može do cilja ume da
            // ima ogroman broj, ali on ne ulazi u odgovor, pa sme da se
            // prelije.
            let sum = above.wrapping_add(left);
            // Prepreka briše zbir. Za cell = 1 je maska 0, a za cell = 0
            // je -1, dakle same jedinice. Ovo je "if" bez grananja, jer
            // procesor ne može da pogodi gde su prepreke.
            left = sum & (cell - 1);
            // Broj iz gornjeg reda više ne treba nikome.
            *above = left;
        }
    }

    ways[ways.len() - 1]
}
