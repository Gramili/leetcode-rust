//! Od prethodnog broja: jedna jedinica se dobije, a one na kraju nestanu.
//! Vreme O(n), bez dodatne memorije osim odgovora.

pub fn count_bits(n: i32) -> Vec<i32> {
    let mut ones = 0;
    let mut answer = Vec::with_capacity(n as usize + 1);
    // Nula nema prethodnog broja, a jedinica u njoj nema.
    answer.push(0);
    for i in 1..=n {
        // Dodavanje 1 pretvori jedinice sa kraja u nule, i prvu nulu u 1.
        // Koliko ih je nestalo, toliko nula sada stoji na kraju broja i.
        ones += 1 - i.trailing_zeros() as i32;
        answer.push(ones);
    }
    answer
}
