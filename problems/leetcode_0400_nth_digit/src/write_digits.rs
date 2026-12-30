//! Brojevi se „pišu“ redom, a od n se oduzima dužina svakog, dok se ne
//! stigne do broja u kom je tražena cifra: O(n) vremena.

pub fn find_nth_digit(n: i32) -> i32 {
    // Koja je tražena cifra po redu, brojeći od trenutnog broja.
    let mut left = n as u32;
    let mut number = 1_u32;
    loop {
        let length = number.ilog10() + 1;
        if left <= length {
            // Iza tražene cifre je u broju još length - left cifara.
            return (number / 10_u32.pow(length - left) % 10) as i32;
        }
        left -= length;
        number += 1;
    }
}
