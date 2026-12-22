//! Prebrojavanje: pogađaj odgovor i izbroj koliko ružnih ima do njega.

/// Traži se najmanji x do kog ima bar n ružnih brojeva.
pub fn nth_ugly_number(n: i32) -> i32 {
    /// Koliko ružnih brojeva nije veće od `x`, a da se ne nabrajaju.
    fn up_to(x: u32) -> u32 {
        let mut total = 0;
        let mut fives = x; // x / 5^c
        while fives > 0 {
            let mut rest = fives; // x / 5^c / 3^b
            while rest > 0 {
                // stepeni dvojke 1, 2, 4, ... koji još staju
                total += rest.ilog2() + 1;
                rest /= 3;
            }
            fives /= 5;
        }
        total
    }

    let n = n as u32;
    // prvo udvostručavaj dok ih ne bude dovoljno
    let mut high = 1;
    while up_to(high) < n {
        high *= 2;
    }
    // odgovor je iznad prethodne granice, a nije iznad ove
    let mut low = high / 2 + 1;
    while low < high {
        let mid = low + (high - low) / 2;
        if up_to(mid) < n {
            low = mid + 1;
        } else {
            high = mid;
        }
    }
    low as i32
}
