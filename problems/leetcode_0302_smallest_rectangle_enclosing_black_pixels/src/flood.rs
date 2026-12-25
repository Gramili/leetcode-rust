//! Obilazak oblasti: od datog crnog polja preko suseda do svih ostalih.
//! Vreme O(m · n) u najgorem slučaju; memorija O(m · n).

/// Bela polja daleko od oblasti se nikad ne pročitaju.
pub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {
    let mut image = image;
    let (rows, cols) = (image.len(), image[0].len());
    let (x, y) = (x as usize, y as usize);
    let (mut top, mut bottom, mut left, mut right) = (x, x, y, y);
    // Posećeno polje se prebriše u belo, pa ne treba posebna tabela.
    image[x][y] = '0';
    let mut stack = vec![(x, y)];
    while let Some((r, c)) = stack.pop() {
        top = top.min(r);
        bottom = bottom.max(r);
        left = left.min(c);
        right = right.max(c);
        // Za red ili kolonu -1 wrapping_sub daje ogroman broj, a njega
        // odbija ista provera koja odbija i prelazak preko kraja.
        for (r, c) in [
            (r.wrapping_sub(1), c),
            (r + 1, c),
            (r, c.wrapping_sub(1)),
            (r, c + 1),
        ] {
            if r < rows && c < cols && image[r][c] == '1' {
                // Prebriše se pre stavljanja na stek, da ne uđe dvaput.
                image[r][c] = '0';
                stack.push((r, c));
            }
        }
    }
    ((bottom - top + 1) * (right - left + 1)) as i32
}
