//! Jedan red tabele: najmanji zbir do svakog polja u sadašnjem redu.
//! Vreme O(m · n), memorija O(n). Ovo je izabrano rešenje.

pub fn min_path_sum(grid: Vec<Vec<i32>>) -> i32 {
    // "Nemoguće" za red iznad tabele. Samo iznad starta stoji 0, da bi
    // put imao odakle da uđe u tabelu.
    let mut best = vec![i32::MAX; grid[0].len()];
    best[0] = 0;

    for line in &grid {
        // Levo od prve kolone nema polja, pa se odatle ne može doći.
        let mut left = i32::MAX;
        for (col, &cost) in line.iter().enumerate() {
            // Manji od dva suseda, pa cena polja. U best[col] je još zbir
            // iz gornjeg reda. Bar jedan sused uvek postoji, zato se cena
            // nikad ne dodaje na i32::MAX.
            left = left.min(best[col]) + cost;
            // Broj iz gornjeg reda je iskorišćen i sme da se prepiše.
            best[col] = left;
        }
    }

    best[best.len() - 1]
}
