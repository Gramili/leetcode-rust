//! Zbir površina i parnost temena: neparna smeju da budu samo četiri ugla.

/// Vreme O(n log n), dodatna memorija O(n).
pub fn is_rectangle_cover(rectangles: Vec<Vec<i32>>) -> bool {
    // Teme kao jedan broj: x u gornjoj polovini, y se doda. Dva različita
    // temena daju različite brojeve i kad su koordinate negativne.
    let point = |x: i32, y: i32| (i64::from(x) << 32) + i64::from(y);

    // Najmanji pravougaonik koji obuhvata sve: levo, dole, desno, gore.
    let (mut l, mut b) = (i32::MAX, i32::MAX);
    let (mut r, mut t) = (i32::MIN, i32::MIN);
    let mut total = 0;
    let mut corners = Vec::with_capacity(4 * rectangles.len());
    for tile in &rectangles {
        let (x1, y1, x2, y2) = (tile[0], tile[1], tile[2], tile[3]);
        (l, b) = (l.min(x1), b.min(y1));
        (r, t) = (r.max(x2), t.max(y2));
        // Jedna površina ume da bude 4 · 10^10, a i32 staje do 2 · 10^9.
        total += i64::from(x2 - x1) * i64::from(y2 - y1);
        corners.extend([point(x1, y1), point(x1, y2)]);
        corners.extend([point(x2, y1), point(x2, y2)]);
    }
    if total != i64::from(r - l) * i64::from(t - b) {
        return false;
    }

    // Posle uređivanja ista temena stoje jedno do drugog.
    corners.sort_unstable();
    let odd = corners
        .chunk_by(|p, q| p == q)
        .filter(|same| same.len() % 2 == 1)
        .map(|same| same[0]);
    // Neparna moraju da budu baš četiri spoljna ugla, istim redom.
    odd.eq([point(l, b), point(l, t), point(r, b), point(r, t)])
}
