//! Pet zamena: polovine, pa bajtovi, četvorke, parovi i susedni bitovi.

/// Posle zamene blokova od k bitova svaki blok je na svom konačnom mestu,
/// a samo je unutar njega redosled još stari.
pub fn reverse_bits(n: i32) -> i32 {
    // bez znaka, da pomeranje udesno dopisuje nule, a ne znak
    let mut x = n as u32;
    // leva i desna polovina: rotacija za pola dužine ih zameni bez maske
    x = x.rotate_left(16);
    // maska ima jedinice na desnom bloku svakog para blokova:
    // levi blok siđe pa se odseče, desni se odseče pa popne
    x = ((x >> 8) & 0x00FF_00FF) | ((x & 0x00FF_00FF) << 8);
    x = ((x >> 4) & 0x0F0F_0F0F) | ((x & 0x0F0F_0F0F) << 4);
    // 3 je 0011, a 5 je 0101
    x = ((x >> 2) & 0x3333_3333) | ((x & 0x3333_3333) << 2);
    x = ((x >> 1) & 0x5555_5555) | ((x & 0x5555_5555) << 1);
    x as i32
}
