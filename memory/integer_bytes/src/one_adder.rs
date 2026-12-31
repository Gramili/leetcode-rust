/// Isto sabiranje bitova, za broj bez znaka i za broj sa znakom.
pub fn run(n: u8) -> String {
    let a = 254_u8;
    let b = a as i8;
    let x = a.wrapping_add(n);
    let y = b.wrapping_add(n as i8);
    // Granica za i8 je na drugom mestu: posle 127 dolazi -128.
    let (z, over) = 126_i8.overflowing_add(n as i8);
    format!("{x} {y} {z} {over}")
}
