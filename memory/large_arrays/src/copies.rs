/// Manje platno, 2048 × 1536: 3 MiB. Jedno staje na stack.
pub const SIZE: usize = 2048 * 1536;

pub fn run(color: u8) -> u32 {
    let canvas = [color; SIZE];
    // Niz ide po vrednosti: poziv dobija svoj primerak.
    let framed = with_frame(canvas);
    corners(framed)
}

/// Boji prvu tačku i vraća celo platno.
fn with_frame(mut canvas: [u8; SIZE]) -> [u8; SIZE] {
    canvas[0] = 0;
    canvas
}

fn corners(canvas: [u8; SIZE]) -> u32 {
    u32::from(canvas[0]) + u32::from(canvas[SIZE - 1])
}
