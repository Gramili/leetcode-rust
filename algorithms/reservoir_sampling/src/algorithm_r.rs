//! Algoritam R: rezervoar od k mesta, i jedno bacanje za svaki element.
//! Jedan prolaz, O(k) memorije, dužina toka ne mora da se zna.

pub fn sample<T>(
    stream: impl Iterator<Item = T>,
    k: usize,
    mut next: impl FnMut() -> u64,
) -> Vec<T> {
    // Kad se tok jednom završi, fuse garantuje da neće nastaviti.
    let mut stream = stream.fuse();
    // Prvih k ulazi bez bacanja.
    let mut kept: Vec<T> = stream.by_ref().take(k).collect();
    // Koliko ih je stiglo, zajedno sa trenutnim.
    let mut seen = k as u64;
    for x in stream {
        seen += 1;
        // Bacanje bira jedno od seen mesta, a samo k njih postoji.
        let j = below(seen, &mut next);
        if j < k as u64 {
            // Šansa k / seen; stari sa tog mesta nestaje zauvek.
            kept[j as usize] = x;
        }
    }
    kept
}

/// Ceo broj od 0 do n - 1, svaki sa tačno istom šansom.
fn below(n: u64, next: &mut impl FnMut() -> u64) -> u64 {
    loop {
        // Gornja 64 bita proizvoda su već broj manji od n.
        let wide = next() as u128 * n as u128;
        let low = wide as u64;
        // Višak koji ne može ravno da se podeli na n baca se ponovo.
        if low >= n || low >= n.wrapping_neg() % n {
            return (wide >> 64) as u64;
        }
    }
}
