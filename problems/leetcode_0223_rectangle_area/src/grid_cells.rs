//! Ivice oba pravougaonika seku ravan na najviše devet polja. Svako je ili
//! celo pokriveno ili celo prazno, pa se sabiraju pokrivena. Vreme O(1),
//! memorija O(1); za k pravougaonika isti postupak je O(k³).

pub fn compute_area(
    ax1: i32,
    ay1: i32,
    ax2: i32,
    ay2: i32,
    bx1: i32,
    by1: i32,
    bx2: i32,
    by2: i32,
) -> i32 {
    let rectangles = [[ax1, ay1, ax2, ay2], [bx1, by1, bx2, by2]];
    let mut xs = [ax1, ax2, bx1, bx2];
    let mut ys = [ay1, ay2, by1, by2];
    xs.sort_unstable();
    ys.sort_unstable();

    let mut total = 0;
    // Dve susedne ivice po x i dve po y zatvaraju jedno polje.
    for x in xs.windows(2) {
        for y in ys.windows(2) {
            // Kroz polje ne prolazi nijedna ivica, pa je ono ili celo u
            // pravougaoniku ili celo van njega.
            let covered = rectangles.iter().any(|&[left, bottom, right, top]| {
                left <= x[0] && x[1] <= right && bottom <= y[0] && y[1] <= top
            });
            // Pokriveno jednom ili dvaput, sabira se jednom. Kad se dve
            // ivice poklope, polje je širine 0 i ne dodaje ništa.
            if covered {
                total += (x[1] - x[0]) * (y[1] - y[0]);
            }
        }
    }
    total
}
