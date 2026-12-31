/// Dužina poruke ide na mrežu, a druga strana je čita.
pub fn run(n: u32) -> String {
    let len = 256 + n;
    // Najniži bajt prvi, kao u memoriji ovog procesora.
    let little = len.to_le_bytes();
    // Najviši bajt prvi, kao što piše u opisu poruke.
    let big = len.to_be_bytes();
    let good = u32::from_be_bytes(big);
    // Zaboravljen red bajtova.
    let bad = u32::from_le_bytes(big);
    format!("{} {good} {bad}", little[0])
}
