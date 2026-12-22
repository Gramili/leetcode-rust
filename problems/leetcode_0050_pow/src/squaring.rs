//! Brzo stepenovanje: kvadrati x, x², x⁴, x⁸ i bitovi izložioca.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn my_pow(x: f64, n: i32) -> f64 {
    // Bez znaka, da bi stao i izložilac i32::MIN.
    let mut rest = n.unsigned_abs();
    let mut square = x;
    let mut result = 1.0;

    while rest > 0 {
        // Najniži bit kaže da li ovaj kvadrat ulazi u proizvod. Množi se
        // uvek, makar jedinicom: tako procesor ne mora da pogađa bitove.
        let factor = [1.0, square][(rest & 1) as usize];
        result *= factor;

        // Sledeći bit vredi dvostruko više, pa se i stepen kvadrira.
        square *= square;
        rest >>= 1;
    }

    // Recipročna vrednost na kraju: zaokružuje se samo jednom.
    if n < 0 { 1.0 / result } else { result }
}
