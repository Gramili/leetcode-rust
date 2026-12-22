//! Simulacija: saberi cifre, pa opet, dok ne ostane jedna.

/// Tačno ono što piše u zadatku.
pub fn add_digits(num: i32) -> i32 {
    let mut num = num;
    while num > 9 {
        let mut sum = 0;
        while num > 0 {
            sum += num % 10; // poslednja cifra
            num /= 10; // i broj bez nje
        }
        // zbir je mnogo manji od broja, pa krugova ima najviše tri
        num = sum;
    }
    num
}
