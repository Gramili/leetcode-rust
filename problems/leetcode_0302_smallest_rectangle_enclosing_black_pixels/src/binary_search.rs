//! Binarna pretraga po redovima i kolonama: crno je povezano, pa redovi sa
//! crnim poljem idu jedan za drugim, bez rupe. Isto važi za kolone.
//! Vreme O(m log n + n log m); memorija O(1).

pub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {
    // Prvo mesto u [low, high) za koje uslov važi, ili high kad ga nema.
    // Uslov sme da se promeni samo jednom, od netačnog ka tačnom.
    fn first(mut low: usize, mut high: usize, holds: impl Fn(usize) -> bool) -> usize {
        while low < high {
            let middle = low + (high - low) / 2;
            if holds(middle) {
                high = middle;
            } else {
                low = middle + 1;
            }
        }
        low
    }

    let (x, y) = (x as usize, y as usize);
    let row_has = |r: usize| image[r].contains(&'1');
    // Iznad reda x: prvo prazni redovi, pa oni sa crnim.
    let top = first(0, x, row_has);
    // Ispod je obrnuto, pa se traži prvi prazan.
    let bottom = first(x + 1, image.len(), |r| !row_has(r));
    // Van nađenih redova je sve belo, pa se kolone gledaju samo u njima.
    let band = &image[top..bottom];
    let col_has = |c: usize| band.iter().any(|row| row[c] == '1');
    let left = first(0, y, col_has);
    let right = first(y + 1, image[0].len(), |c| !col_has(c));
    // bottom i right su prvi prazni, pa ovde nema plus jedan.
    ((bottom - top) * (right - left)) as i32
}
