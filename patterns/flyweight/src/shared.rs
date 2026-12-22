use std::collections::HashMap;
use std::mem::{size_of, size_of_val};
use std::rc::Rc;

/// Flyweight: ono što je isto za svaku pojavu slova, pa se deli.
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

/// FlyweightFactory: pamti šta je već nacrtano.
#[derive(Default)]
pub struct GlyphFactory {
    made: HashMap<char, Rc<Glyph>>,
}

impl GlyphFactory {
    pub fn get(&mut self, letter: char) -> Rc<Glyph> {
        let shared = self
            .made
            .entry(letter)
            // Izvršava se samo kad slova još nema u mapi.
            .or_insert_with(|| Rc::new(rasterize(letter)));
        // Nov vlasnik iste slike: kopira se pokazivač.
        Rc::clone(shared)
    }

    pub fn made(&self) -> usize {
        self.made.len()
    }
}

/// Spoljno stanje: samo ono po čemu se dve pojave slova razlikuju.
pub struct Placed {
    pub glyph: Rc<Glyph>,
    pub x: u16,
}

pub fn typeset(text: &str, factory: &mut GlyphFactory) -> Vec<Placed> {
    let mut placed = Vec::new();
    for (column, letter) in text.chars().enumerate() {
        if letter == ' ' {
            continue;
        }
        let x = column as u16 * 16;
        let glyph = factory.get(letter);
        placed.push(Placed { glyph, x });
    }
    placed
}

/// Slike i slova na strani. Mapa i brojači vlasnika nisu uračunati.
pub fn bytes(placed: &[Placed], factory: &GlyphFactory) -> usize {
    size_of_val(placed) + factory.made() * size_of::<Glyph>()
}
