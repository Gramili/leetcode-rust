//! Ceo prolaz: pregledaju se sva polja i pamte se četiri krajnja mesta.
//! Vreme O(m · n); memorija O(1).

/// Dato crno polje se i ne koristi, pa povezanost nije ni potrebna.
pub fn min_area(image: Vec<Vec<char>>, x: i32, y: i32) -> i32 {
    // Pravougaonik od jednog polja, koje je sigurno crno.
    let (mut top, mut bottom) = (x as usize, x as usize);
    let (mut left, mut right) = (y as usize, y as usize);
    for (r, row) in image.iter().enumerate() {
        for (c, &pixel) in row.iter().enumerate() {
            if pixel == '1' {
                // Svako crno polje može da pomeri bilo koju stranicu.
                top = top.min(r);
                bottom = bottom.max(r);
                left = left.min(c);
                right = right.max(c);
            }
        }
    }
    // Obe krajnje linije pripadaju pravougaoniku, otuda plus jedan.
    ((bottom - top + 1) * (right - left + 1)) as i32
}
