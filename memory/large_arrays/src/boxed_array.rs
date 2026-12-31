/// Platno od 4096 × 4096 tačaka, bajt po tački: 16 MiB.
pub const SIZE: usize = 4096 * 4096;

pub fn run(color: u8) -> u32 {
    // Box vodi na heap, ali argument se pravi pre poziva.
    let canvas = Box::new([color; SIZE]);
    corners(&canvas[..])
}

/// Prva i poslednja tačka, kao dokaz da je platno celo.
fn corners(canvas: &[u8]) -> u32 {
    let last = canvas.len() - 1;
    u32::from(canvas[0]) + u32::from(canvas[last])
}
