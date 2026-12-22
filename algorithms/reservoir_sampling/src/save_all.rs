//! Sačuvaj ceo tok, pa izvuci k elemenata kao karte iz špila.
//! Jednostavno i tačno, ali memorija raste sa dužinom toka.

pub fn sample<T>(
    stream: impl Iterator<Item = T>,
    k: usize,
    mut next: impl FnMut() -> u64,
) -> Vec<T> {
    // Dužina se sazna tek ovde, kad je ceo tok već u memoriji.
    let mut all: Vec<T> = stream.collect();
    let k = k.min(all.len());
    for i in 0..k {
        // Ravnopravno među onima koji još nisu izvučeni.
        let rest = (all.len() - i) as u64;
        let j = i + below(rest, &mut next) as usize;
        // Izvučeni ide napred, pa ne može da bude izvučen dvaput.
        all.swap(i, j);
    }
    all.truncate(k);
    all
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
