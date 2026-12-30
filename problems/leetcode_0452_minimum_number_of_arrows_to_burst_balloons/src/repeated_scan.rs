//! Bez uređivanja: strela u najraniji kraj, izbaci pogođene, pa ponovo.
//! Vreme O(k · n) za k strela, memorija O(n).

pub fn find_min_arrow_shots(points: Vec<Vec<i32>>) -> i32 {
    let mut left: Vec<(i32, i32)> = points.iter().map(|v| (v[0], v[1])).collect();
    let mut arrows = 0;
    // Najraniji kraj među preostalima; kad ih nema, nema ni kraja.
    while let Some(shot) = left.iter().map(|span| span.1).min() {
        arrows += 1;
        // Niko se ne završava pre strele, pa o pogotku odlučuje samo
        // početak: ostaju oni koji počinju tek posle nje.
        left.retain(|&(start, _)| start > shot);
    }
    arrows
}
