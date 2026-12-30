//! Brojevi iste dužine se preskaču cela grupa odjednom, a u poslednjoj
//! grupi mesto daje jedno deljenje: O(log n) vremena, O(1) memorije.

pub fn find_nth_digit(n: i32) -> i32 {
    // Grupa od devet cifara ima 8.100.000.000 cifara, pa i32 nije dovoljan.
    let mut left = i64::from(n);
    // Prvi broj u grupi i broj njegovih cifara.
    let (mut first, mut length) = (1_i64, 1_i64);
    // Brojeva sa toliko cifara ima 9 * first: 9, 90, 900...
    while left > 9 * first * length {
        left -= 9 * first * length;
        first *= 10;
        length += 1;
    }
    // Od nule, da deljenje pogodi i poslednju cifru svakog broja.
    let place = left - 1;
    let number = first + place / length;
    let digit = place % length;
    // Skini sve što je iza tražene cifre, pa uzmi poslednju.
    (number / 10_i64.pow((length - 1 - digit) as u32) % 10) as i32
}
