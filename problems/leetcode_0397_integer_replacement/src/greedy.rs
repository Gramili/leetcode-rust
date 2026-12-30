//! Pohlepni izbor po poslednja dva bita: 01 ide naniže, 11 naviše, a samo
//! 3 je izuzetak. O(log n) vremena, O(1) memorije.

pub fn integer_replacement(n: i32) -> i32 {
    // Bez znaka staje i najveći i32 uvećan za jedan, a to je 2^31.
    let mut n = n as u32;
    let mut steps = 0;
    while n != 1 {
        if n & 1 == 0 {
            // Koliko nula na kraju, toliko polovljenja zaredom.
            let zeros = n.trailing_zeros();
            n >>= zeros;
            steps += zeros;
        } else if n & 3 == 1 || n == 3 {
            // Posle ovog koraka na kraju su bar dve nule, ili je n bilo 3.
            n -= 1;
            steps += 1;
        } else {
            // Kraj je 11: jedinica više pravi bar dve nule.
            n += 1;
            steps += 1;
        }
    }
    steps as i32
}
