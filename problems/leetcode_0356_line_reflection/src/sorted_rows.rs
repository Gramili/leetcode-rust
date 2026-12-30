//! Uređivanje po visini, pa po x: u svakom redu se porede krajevi.

/// Tačke iste visine moraju da budu simetrične same za sebe.
pub fn is_reflected(points: Vec<Vec<i32>>) -> bool {
    let left = points.iter().map(|p| p[0]).min().unwrap_or(0);
    let right = points.iter().map(|p| p[0]).max().unwrap_or(0);
    // x se meri od najlevlje tačke, pa par od d jeste width - d
    let width = (right - left) as u32;
    // gore y, dole x: poređenje brojeva je poređenje po redu, pa po x
    let mut keys: Vec<i64> = points
        .iter()
        .map(|p| i64::from(p[1]) << 32 | i64::from(p[0] - left))
        .collect();
    keys.sort_unstable();
    // ponovljene tačke su sada susedne
    keys.dedup();
    // red iste visine je neprekidan deo niza
    keys.chunk_by(|a, b| a >> 32 == b >> 32).all(|row| {
        // najlevlja može da bude par samo najdešnjoj, i tako ka sredini
        let half = row.len().div_ceil(2);
        let mut pairs = row.iter().zip(row.iter().rev()).take(half);
        // donja 32 bita su x; sredina neparnog reda se poredi sama sa sobom
        pairs.all(|(&l, &r)| l as u32 + r as u32 == width)
    })
}
