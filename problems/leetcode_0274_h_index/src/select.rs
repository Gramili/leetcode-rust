//! Polovljenje bez uređivanja: srednji rad dođe na svoje mesto, pa se dalje
//! gleda samo jedna strana.
//! Vreme O(n); memorija O(1).

pub fn h_index(mut citations: Vec<i32>) -> i32 {
    // Radovi iz `rest` još nisu odlučeni, a h radova pre njih jeste.
    let mut rest = citations.as_mut_slice();
    let mut h = 0;
    while !rest.is_empty() {
        let middle = rest.len() / 2;
        // Levo ostaju radovi sa bar toliko citata, desno sa najviše toliko.
        let (more, &mut c, fewer) = rest.select_nth_unstable_by(middle, |a, b| b.cmp(a));
        if c as usize > h + middle {
            // Važi za srednji, pa i za sve levo od njega.
            h += middle + 1;
            rest = fewer;
        } else {
            // Ne važi za srednji, pa ne važi ni desno od njega.
            rest = more;
        }
    }
    h as i32
}
