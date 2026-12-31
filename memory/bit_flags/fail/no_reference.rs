use std::ops::Index;

/// Prava u bajtu, a da se piše flags[n], kao kod niza.
pub struct Flags(u8);

impl Index<u32> for Flags {
    type Output = bool;

    fn index(&self, n: u32) -> &bool {
        let on = self.0 & (1 << n) != 0;
        &on
    }
}

pub fn run(n: u32) -> String {
    let flags = Flags(0b0000_0001);
    let answer = flags[n];
    format!("{answer}")
}
