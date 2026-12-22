use std::mem::size_of_val;

/// Slika jednog slova: 16 × 16 piksela, po bajt za nijansu sive.
pub struct Glyph {
    pub letter: char,
    pub pixels: [u8; 256],
}

/// Zamena za pravo crtanje iz fonta, koje je skupo i spaja krive.
fn rasterize(letter: char) -> Glyph {
    let shade = (u32::from(letter) % 256) as u8;
    let pixels = [shade; 256];
    Glyph { letter, pixels }
}

/// Slovo na strani: svoja slika i svoje mesto u redu.
pub struct Placed {
    pub glyph: Glyph,
    pub x: u16,
}

pub fn typeset(text: &str) -> Vec<Placed> {
    let mut placed = Vec::new();
    for (column, letter) in text.chars().enumerate() {
        // Razmak samo pomera mesto, slike nema.
        if letter == ' ' {
            continue;
        }
        // Red na strani je kratak, pa mesto staje u `u16`.
        let x = column as u16 * 16;
        // Crta se iznova, i kad je isto slovo već nacrtano.
        let glyph = rasterize(letter);
        placed.push(Placed { glyph, x });
    }
    placed
}

pub fn bytes(placed: &[Placed]) -> usize {
    size_of_val(placed)
}
