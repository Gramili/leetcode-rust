//! Postavi sva pitanja, i za svaku osobu vodi jedan broj.

/// Uvek tačno n(n − 1) poziva, i jedan niz od n brojeva.
pub fn find_celebrity(n: i32, knows: impl Fn(i32, i32) -> bool) -> i32 {
    let mut score = vec![0; n as usize];
    for a in 0..n {
        for b in 0..n {
            if a != b && knows(a, b) {
                // Poznavati nekoga kvari rezultat, biti poznat ga diže.
                score[a as usize] -= 1;
                score[b as usize] += 1;
            }
        }
    }
    // Pun rezultat, n − 1, ima samo onaj koga znaju svi, a ne zna nikoga.
    let found = score.iter().position(|&s| s == n - 1);
    found.map_or(-1, |i| i as i32)
}
