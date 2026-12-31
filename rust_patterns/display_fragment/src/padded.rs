use std::fmt::{self, Display, Write};
use std::io::Write as _;
use std::str;

struct Money(u32);

impl Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // Najduži iznos, 42949672.95, ima 11 bajtova.
        let mut place = [0_u8; 11];
        let mut free = &mut place[..];
        let (whole, rest) = (self.0 / 100, self.0 % 100);
        write!(free, "{whole}.{rest:02}").map_err(|_| fmt::Error)?;
        // Upis pomera početak slobodnog dela, pa je ostatak upisan.
        let used = 11 - free.len();
        let text = str::from_utf8(&place[..used]);
        // Dužina je sada poznata, pa praznine mogu da se dodaju.
        f.pad(text.map_err(|_| fmt::Error)?)
    }
}

/// Iznos u dinarima, od broja para. Još nije tekst, nego uputstvo.
pub fn money(para: u32) -> impl Display {
    Money(para)
}

struct Row<'a> {
    name: &'a str,
    para: u32,
}

impl Display for Row<'_> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{:<8}{:>9}", self.name, money(self.para))
    }
}

/// Red računa: naziv levo, iznos desno.
pub fn row<'a>(name: &'a str, para: u32) -> impl Display + 'a {
    Row { name, para }
}

pub fn receipt(items: &[(&str, u32)], out: &mut String) -> fmt::Result {
    for (name, para) in items {
        writeln!(out, "{}", row(name, *para))?;
    }
    Ok(())
}
