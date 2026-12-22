use std::fmt;

/// Dužina po dogovoru sa čitačem: od 1 do 255.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Length(u8);

/// Nosi broj koji nije prošao, da poruka o grešci bude korisna.
#[derive(Debug, PartialEq)]
pub struct BadLength(pub usize);

impl fmt::Display for BadLength {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "dužina {} nije od 1 do 255", self.0)
    }
}

impl std::error::Error for BadLength {}

// Ne mora da uspe: dogovor je uži od tipa usize.
impl TryFrom<usize> for Length {
    type Error = BadLength;

    fn try_from(count: usize) -> Result<Self, Self::Error> {
        match u8::try_from(count) {
            // Gornju granicu zna tip u8, a za nulu zna samo dogovor.
            Ok(n) if n != 0 => Ok(Length(n)),
            _ => Err(BadLength(count)),
        }
    }
}

// Uvek uspeva: u Length je već proveren bajt.
impl From<Length> for u8 {
    fn from(length: Length) -> u8 {
        length.0
    }
}

pub fn encode(bodies: &[&str]) -> Result<Vec<u8>, BadLength> {
    let mut out = Vec::new();
    for body in bodies {
        let length = Length::try_from(body.len())?;
        out.push(u8::from(length));
        out.extend_from_slice(body.as_bytes());
    }
    out.push(0);
    Ok(out)
}
