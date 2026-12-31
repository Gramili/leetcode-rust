#[derive(Debug, Clone, Copy, PartialEq)]
#[repr(u8)]
pub enum Level {
    Low = 0,
    Mid = 1,
    High = 2,
}

impl TryFrom<u8> for Level {
    type Error = u8;

    fn try_from(byte: u8) -> Result<Self, u8> {
        match byte {
            0 => Ok(Level::Low),
            1 => Ok(Level::Mid),
            2 => Ok(Level::High),
            // Nepoznat bajt se vraća onome ko je pitao.
            other => Err(other),
        }
    }
}

pub fn run(n: u8) -> String {
    let known = Level::try_from(1);
    let unknown = Level::try_from(n);
    format!("{known:?} {unknown:?}")
}
