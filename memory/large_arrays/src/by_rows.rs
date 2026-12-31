pub const SIDE: usize = 4096;

pub fn run(color: u8) -> u32 {
    // Na stack-u nastaje samo jedan red, uzorak od 4 KiB.
    let canvas = vec![[color; SIDE]; SIDE];
    corners(&canvas)
}

/// Prva i poslednja tačka, kao dokaz da je platno celo.
fn corners(canvas: &[[u8; SIDE]]) -> u32 {
    let last = canvas.len() - 1;
    u32::from(canvas[0][0]) + u32::from(canvas[last][SIDE - 1])
}
