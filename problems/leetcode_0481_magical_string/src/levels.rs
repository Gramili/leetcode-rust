//! Bez teksta: dužine grupa daje ista takva stepenica iznad, u dva broja.

/// Bit i oba broja opisuje i-tu stepenicu, dakle jednog čitaoca teksta.
pub fn magical_string(n: i32) -> i32 {
    // bit 1: stepenica je u grupi dvojki; bit 0: u grupi jedinica
    let mut twos = u64::MAX;
    // bit 1: u toj grupi ima još jedna neizdata cifra
    let mut more = u64::MAX;
    // „122“ je već napisano, a svaka stepenica stoji ispred druge dvojke
    let (mut written, mut ones, mut digit) = (3, 1, 1);
    while written < n {
        // niže stepenice, sve do prve koja još ima šta da izda
        let empty = (more - 1) & !more;
        // svaka od njih je završila grupu, pa prelazi na drugu cifru
        twos ^= empty;
        // prva puna izda svoju cifru
        more &= more - 1;
        // dužinu nove grupe kaže cifra iznad: kod dvojke ostaje još jedna
        more |= (twos >> 1) & empty;

        // cifra najniže stepenice je dužina sledeće grupe u tekstu
        let length = 1 + (twos & 1) as i32;
        written += length;
        if digit == 1 {
            ones += length;
        }
        digit = 3 - digit;
    }
    // poslednja grupa je prešla granicu; ako je od jedinica, jedna je višak
    if written > n && digit == 2 {
        ones -= 1;
    }
    ones
}
