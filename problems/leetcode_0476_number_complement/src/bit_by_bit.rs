//! Bit po bit: svaki bit zapisa se okrene i upiše na isto mesto.

/// Staje kad u broju više nema cifara, pa vodeće nule ne dira.
pub fn find_complement(num: i32) -> i32 {
    let mut rest = num;
    let mut result = 0;
    let mut place = 0;
    loop {
        // poslednja cifra ostatka, okrenuta: 1 - 0 = 1, a 1 - 1 = 0
        result |= (1 - (rest & 1)) << place;
        rest >>= 1;
        place += 1;
        // Uslov je na kraju, jer i broj 0 ima jednu cifru.
        if rest == 0 {
            return result;
        }
    }
}
