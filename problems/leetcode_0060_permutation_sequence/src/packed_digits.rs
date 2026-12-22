//! Preskakanje blokova, a preostale cifre su u jednom broju, po 4 bita.
//! Vreme O(n), dodatna memorija O(1).

pub fn get_permutation(n: i32, k: i32) -> String {
    let n = n as u32;
    // Svaka heksadecimalna cifra je jedna preostala cifra. Najmanja je
    // na najnižem mestu. Višak iznad n se nikad ne pročita.
    let mut rest = 0x9_8765_4321_u64;
    let mut order = String::with_capacity(n as usize);

    let mut skip = k as u32 - 1;
    let mut block: u32 = (1..=n).product();

    for count in (1..=n).rev() {
        block /= count;
        // Mesto cifre, pretvoreno u broj bitova.
        let shift = 4 * (skip / block);
        skip %= block;

        // Pročitaj četiri bita sa tog mesta.
        let digit = (rest >> shift & 0xF) as u8;
        order.push(char::from(b'0' + digit));

        // Sve iznad se spusti za jedno mesto, a sve ispod ostaje.
        let below = (1 << shift) - 1;
        rest = (rest >> 4 & !below) | (rest & below);
    }

    order
}
