/// Platno od 4096 × 4096 tačaka, bajt po tački: 16 MiB.
pub const SIZE: usize = 4096 * 4096;

pub fn run(color: u8) -> u32 {
    // Prvo se traži mesto na heap-u, pa se tek tamo puni.
    let canvas = vec![color; SIZE].into_boxed_slice();
    corners(&canvas)
}

/// Prva i poslednja tačka, kao dokaz da je platno celo.
fn corners(canvas: &[u8]) -> u32 {
    let last = canvas.len() - 1;
    u32::from(canvas[0]) + u32::from(canvas[last])
}
