/// Kako se od n dobije -n, bit po bit.
pub fn run(n: u8) -> String {
    // Za mali broj oba tipa imaju iste bitove.
    let x = n as i8;
    let flipped = !x;
    let minus = flipped + 1;
    // Isti bajt, pročitan kao broj bez znaka.
    let plain = minus as u8;
    format!("{minus} {plain} {plain:08b}")
}
