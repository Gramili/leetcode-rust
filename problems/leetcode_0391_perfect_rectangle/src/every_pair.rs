//! Zbir površina, i provera svakog para na preklapanje.

/// Vreme O(n²), dodatna memorija O(1).
pub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {
    // Najmanji pravougaonik koji obuhvata sve: [levo, dole, desno, gore].
    let mut outer = [i32::MAX, i32::MAX, i32::MIN, i32::MIN];
    let mut total = 0;
    for r in &rectangles {
        outer = [
            outer[0].min(r[0]),
            outer[1].min(r[1]),
            outer[2].max(r[2]),
            outer[3].max(r[3]),
        ];
        // Jedna površina ume da bude 4 · 10^10, a i32 staje do 2 · 10^9.
        total += i64::from(r[2] - r[0]) * i64::from(r[3] - r[1]);
    }
    let (width, height) = (outer[2] - outer[0], outer[3] - outer[1]);
    let whole = i64::from(width) * i64::from(height);
    if total != whole {
        return false;
    }
    let overlap = |a: &[i32], b: &[i32]| {
        // Zajednički deo mora da postoji na obe ose. Stroga nejednakost:
        // zajednička ivica nije preklapanje.
        a[0].max(b[0]) < a[2].min(b[2]) && a[1].max(b[1]) < a[3].min(b[3])
    };
    let mut pairs = rectangles.iter().enumerate();
    pairs.all(|(i, a)| !rectangles[..i].iter().any(|b| overlap(a, b)))
}
