//! Algoritam L: umesto bacanja za svaki element, jedno bacanje kaže koliko
//! njih redom preskočiti. Uzorak je jednako pošten kao kod Algoritma R.

pub fn sample<T>(
    stream: impl Iterator<Item = T>,
    k: usize,
    mut next: impl FnMut() -> u64,
) -> Vec<T> {
    let mut stream = stream.fuse();
    let mut kept: Vec<T> = stream.by_ref().take(k).collect();
    // Tok kraći od k je ceo u uzorku; za k = 0 nema šta da se bira.
    if k == 0 || kept.len() < k {
        return kept;
    }
    // Zamišljeni ključevi: svaki element ima slučajan broj iz (0, 1), a
    // čuva se k najmanjih. Prag w je najveći među sačuvanima.
    let mut w = largest_of(k, &mut next);
    loop {
        // Svaki sledeći ulazi sa šansom w, pa je broj promašaja pre
        // prvog pogotka geometrijski: (1 - w)^s pada ispod bacanja.
        let skip = (unit(&mut next).ln() / (-w).ln_1p()) as usize;
        // Preskočeni se ne bacaju, a tok koji ume ih i ne čita.
        let Some(x) = stream.nth(skip) else {
            return kept;
        };
        // Izbačeni je nosio najveći ključ, a on je na slučajnom mestu.
        kept[below(k as u64, &mut next) as usize] = x;
        // Svih k ključeva je sada ispod starog praga, pa prag pada.
        w *= largest_of(k, &mut next);
    }
}

/// Najveći od k slučajnih brojeva iz (0, 1), iz samo jednog bacanja.
fn largest_of(k: usize, next: &mut impl FnMut() -> u64) -> f64 {
    unit(next).powf(1.0 / k as f64)
}

/// Razlomak iz (0, 1]. Nula je isključena, jer nema logaritam.
fn unit(next: &mut impl FnMut() -> u64) -> f64 {
    ((next() >> 11) + 1) as f64 / (1u64 << 53) as f64
}

/// Ceo broj od 0 do n - 1, svaki sa tačno istom šansom.
fn below(n: u64, next: &mut impl FnMut() -> u64) -> u64 {
    loop {
        let wide = next() as u128 * n as u128;
        let low = wide as u64;
        if low >= n || low >= n.wrapping_neg() % n {
            return (wide >> 64) as u64;
        }
    }
}
