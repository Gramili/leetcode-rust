//! Svi prenosi unapred: grupe od 1, 2, 4, 8 i 16 mesta, bez ijednog skoka.

/// Pet koraka za svaki par brojeva, koliko god daleko prenos putovao.
pub fn get_sum(a: i32, b: i32) -> i32 {
    // make: sa ovog mesta sigurno izlazi prenos (obe cifre su 1)
    let mut make = a & b;
    // pass: mesto prenos propušta dalje (tačno jedna cifra je 1)
    let mut pass = a ^ b;
    for reach in [1, 2, 4, 8, 16] {
        // prenos izlazi i kad ga desna grupa napravi, a leva propusti
        make |= pass & (make << reach);
        // duža grupa propušta samo ako propuštaju obe njene polovine
        pass &= pass << reach;
    }
    // prenos sa mesta p se dodaje na mestu p + 1
    a ^ b ^ (make << 1)
}
