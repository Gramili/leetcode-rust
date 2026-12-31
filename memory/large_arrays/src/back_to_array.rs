/// Platno od 4096 × 4096 tačaka, bajt po tački: 16 MiB.
pub const SIZE: usize = 4096 * 4096;

pub fn run(color: u8) -> u32 {
    let slice = vec![color; SIZE].into_boxed_slice();
    // Proverava se samo dužina; nijedan bajt se ne prepisuje.
    let canvas: Box<[u8; SIZE]> = slice.try_into().expect("ima ih SIZE");
    corners(&canvas)
}

/// Dužina je u tipu, pa je pogled samo adresa.
fn corners(canvas: &[u8; SIZE]) -> u32 {
    u32::from(canvas[0]) + u32::from(canvas[SIZE - 1])
}
