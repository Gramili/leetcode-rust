/// Dodaje 1 broju iza kog f32 više nema svaki ceo broj.
pub fn run(n: u32) -> String {
    let big = 16_777_216.0_f32;
    // Razmak do prvog sledećeg broja koji f32 ima.
    let gap = big.next_up() - big;
    let mut slow = big;
    for _ in 0..n {
        slow += 1.0;
    }
    // Isto toliko, ali dodato odjednom.
    let once = big + n as f32;
    format!("{gap} {slow} {once}")
}
