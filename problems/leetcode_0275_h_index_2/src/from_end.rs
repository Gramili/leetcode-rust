//! Od najcitiranijeg unazad, dok rad ima više citata nego što ih je pre
//! njega izbrojano.
//! Vreme O(n) u najgorem slučaju; memorija O(1).

pub fn h_index(citations: Vec<i32>) -> i32 {
    let mut h = 0;
    // Red je rastući, pa su najcitiraniji na kraju.
    for &c in citations.iter().rev() {
        if c <= h {
            break;
        }
        h += 1;
    }
    h
}
